import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let target = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        if (fs.existsSync(target + '.html')) target += '.html';
        else if (fs.existsSync(path.join(target, 'index.html'))) target = path.join(target, 'index.html');
      }
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function runToolCheck(browser, baseUrl, slug, opts) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const processingRequests = [];
  let recording = false;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('request', (req) => {
    if (recording) processingRequests.push(`${req.method()} ${req.url()}`);
  });

  // Block external third-party scripts (GA4/AdSense) so test stays deterministic & local
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
      route.continue();
    } else {
      route.abort();
    }
  });

  await page.addInitScript(() => {
    window.__clsValue = 0;
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__clsValue += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
  });

  await page.goto(`${baseUrl}/tool/${slug}`, { waitUntil: 'networkidle' });
  await page.waitForSelector(opts.readySelector, { timeout: 10000 });
  // Scroll tool stage into view so client:visible hydrates before going offline
  await page.locator('#tool-app-stage').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const island = document.querySelector('#tool-app-stage astro-island');
    return !island || !island.hasAttribute('ssr');
  }, { timeout: 10000 });
  await page.waitForTimeout(150);

  // Schema check: no FAQPage, has BreadcrumbList
  const schemaCheck = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
    const raw = scripts.map((s) => s.textContent || '').join('\n');
    return {
      hasFaqSchema: raw.includes('"FAQPage"'),
      hasBreadcrumb: raw.includes('"BreadcrumbList"'),
    };
  });

  // Ad distance check: no ad inside #tool-app-stage
  const adCheck = await page.evaluate(() => {
    const stage = document.getElementById('tool-app-stage');
    const adsInsideStage = stage ? stage.querySelectorAll('.ad-slot, ins.adsbygoogle').length : 0;
    const stageRect = stage ? stage.getBoundingClientRect() : null;
    let minAdDistance = Infinity;
    document.querySelectorAll('.ad-slot').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (stageRect && r.height > 0) {
        const dist = Math.max(0, r.top - stageRect.bottom, stageRect.top - r.bottom);
        if (dist < minAdDistance) minAdDistance = dist;
      }
    });
    return { adsInsideStage, minAdDistance };
  });

  // Support card must be hidden on first page view
  const supportHiddenPv1 = await page.evaluate(() => {
    const box = document.querySelector('.tg-support-post-result');
    return !box || box.classList.contains('hidden');
  });

  // Start request interception + go offline to verify offline processing
  recording = true;
  await context.setOffline(true);
  await opts.interact(page);
  await page.waitForTimeout(250);
  recording = false;

  const cls = await page.evaluate(() => Number((window.__clsValue || 0).toFixed(4)));
  await context.close();

  const failures = [];
  if (processingRequests.length > 0) failures.push(`Network requests during processing: ${processingRequests.join(', ')}`);
  if (consoleErrors.length > 0) failures.push(`Console errors: ${consoleErrors.join('; ')}`);
  if (pageErrors.length > 0) failures.push(`Page errors: ${pageErrors.join('; ')}`);
  if (schemaCheck.hasFaqSchema) failures.push('Unexpected FAQPage schema present');
  if (!schemaCheck.hasBreadcrumb) failures.push('Missing BreadcrumbList schema');
  if (adCheck.adsInsideStage > 0) failures.push(`Found ${adCheck.adsInsideStage} ad slots inside #tool-app-stage`);
  if (!supportHiddenPv1) failures.push('Support prompt visible on first page view');
  if (cls > 0.05) failures.push(`High CLS: ${cls}`);

  return {
    slug,
    pass: failures.length === 0,
    processingRequests: processingRequests.length,
    cls,
    adDistancePx: Number.isFinite(adCheck.minAdDistance) ? Math.round(adCheck.minAdDistance) : 'none',
    schemaOk: !schemaCheck.hasFaqSchema && schemaCheck.hasBreadcrumb,
    failures,
  };
}

async function main() {
  const targets = process.argv.slice(2);
  const slugs = targets.length ? targets : ['env_secret_scrubber'];

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ headless: true });

  const results = [];
  try {
    for (const slug of slugs) {
      if (slug === 'env_secret_scrubber') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="env-scrubber-root"]',
            interact: async (page) => {
              await page.fill(
                '#env-scrubber-input',
                'OPENAI_API_KEY=sk-proj-OfflineTestKey1234567890abcdef\nDB=postgres://u:Pass99@10.0.0.5:5432/app'
              );
              const out = await page.inputValue('#env-scrubber-output');
              if (!out.includes('<OPENAI_KEY_1>') || !out.includes('<DB_URL_1>')) {
                throw new Error('Offline scrub output did not contain expected placeholders');
              }
              await page.click('button[role="tab"]:nth-of-type(2)');
              await page.waitForSelector('[data-testid="scrub-diff-list"]');
            },
          })
        );
      } else if (slug === 'mcp_config_converter') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="mcp-converter-root"]',
            interact: async (page) => {
              await page.selectOption('#mcp-target-select', 'codex');
              const out = await page.inputValue('#mcp-output-area');
              if (!out.includes('[mcp_servers.')) {
                throw new Error('Offline MCP conversion to Codex TOML failed');
              }
            },
          })
        );
      } else if (slug === 'smd_resistor_capacitor_decoder') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="smd-decoder-root"]',
            interact: async (page) => {
              await page.fill('#smd-resistor-input', '01C');
              const txt = await page.textContent('[data-testid="smd-resistor-output"]');
              if (!txt || !txt.includes('10 kΩ')) {
                throw new Error('Offline SMD decode 01C failed');
              }
              await page.click('button[role="tab"]:nth-of-type(2)');
              await page.fill('#smd-cap-input', '104');
              const capTxt = await page.textContent('[data-testid="smd-cap-output"]');
              if (!capTxt || !capTxt.includes('100 nF')) {
                throw new Error('Offline capacitor decode 104 failed');
              }
            },
          })
        );
      } else if (slug === 'touchscreen_deadzone_ghost_test') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="touchscreen-test-root"]',
            interact: async (page) => {
              await page.click('#btn-launch-touch-grid');
              await page.waitForSelector('[data-testid="fullscreen-touch-grid"]');
              // Verify zero ads inside fullscreen overlay
              const adsInFs = await page.evaluate(() => {
                const fs = document.querySelector('[data-testid="fullscreen-touch-grid"]');
                return fs ? fs.querySelectorAll('.ad-slot, ins.adsbygoogle').length : 0;
              });
              if (adsInFs > 0) throw new Error('Ad found inside fullscreen touch grid');
              await page.click('#btn-exit-touch-grid');
              await page.waitForSelector('[data-testid="touchscreen-summary"]');
            },
          })
        );
      } else if (slug === 'bluetooth_audio_latency_test') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="bt-latency-root"]',
            interact: async (page) => {
              await page.locator('#bt-offset-slider').fill('185');
              const readout = await page.textContent('[data-testid="bt-offset-readout"]');
              if (!readout || !readout.includes('185')) {
                throw new Error('Offline Bluetooth latency slider update failed');
              }
              const verdict = await page.textContent('[data-testid="bt-latency-verdict"]');
              if (!verdict || !verdict.includes('185 ms')) {
                throw new Error('Offline Bluetooth latency verdict update failed');
              }
            },
          })
        );
      } else if (slug === 'gamepad_drift_circularity_tester') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="gamepad-circularity-root"]',
            interact: async (page) => {
              await page.click('#btn-gp-demo');
              const metrics = await page.textContent('[data-testid="gamepad-metrics"]');
              if (!metrics || !metrics.includes('Sectors: 36/36')) {
                throw new Error('Offline Gamepad demo trace failed');
              }
            },
          })
        );
      } else if (slug === 'earphone_iem_diagnostic_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="iem-suite-root"]',
            interact: async (page) => {
              await page.click('button[role="tab"]:nth-of-type(5)');
              await page.click('#btn-iem-mark-issue');
              const marked = await page.textContent('[data-testid="iem-marked-list"]');
              if (!marked || !marked.includes('Hz')) {
                throw new Error('Offline IEM sweep issue marker failed');
              }
              await page.click('#btn-iem-stop-all');
            },
          })
        );
      } else if (slug === 'hall_effect_socd_tester') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="socd-tester-root"]',
            interact: async (page) => {
              await page.click('#socd-demo-btn');
              const mode = await page.textContent('#socd-mode-readout');
              if (!mode || !mode.includes('Last-Input Priority')) {
                throw new Error('Offline SOCD demo run failed');
              }
              const strafe = await page.textContent('#strafe-mean-readout');
              if (!strafe || !strafe.includes('ms')) {
                throw new Error('Offline SOCD strafe readout failed');
              }
            },
          })
        );
      } else if (slug === 'csv_data_cleaner_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="csv-cleaner-root"]',
            interact: async (page) => {
              const stats = await page.textContent('[data-testid="csv-stats"]');
              if (!stats || !stats.includes('Clean Rows')) {
                throw new Error('Offline CSV cleaner stats missing');
              }
            },
          })
        );
      } else if (slug === 'bank_statement_qbo_ofx_converter') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="bank-converter-root"]',
            interact: async (page) => {
              const status = await page.textContent('[data-testid="bank-recon-status"]');
              if (!status || !status.includes('Reconciled')) {
                throw new Error('Offline Bank converter reconciliation status missing');
              }
            },
          })
        );
      } else if (slug === 'gs1_digital_link_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="gs1-suite-root"]',
            interact: async (page) => {
              const uri = await page.textContent('[data-testid="gs1-uri-output"]');
              if (!uri || !uri.includes('/01/09506000134352')) {
                throw new Error('Offline GS1 Digital Link URI missing');
              }
            },
          })
        );
      } else if (slug === 'i18n_localization_fixer_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="i18n-suite-root"]',
            interact: async (page) => {
              await page.locator('button', { hasText: '2. Missing Keys & Placeholders' }).click();
              const stats = await page.textContent('[data-testid="i18n-audit-stats"]');
              if (!stats || !stats.includes('Placeholder Errors')) {
                throw new Error('Offline i18n audit stats missing');
              }
            },
          })
        );
      } else if (slug === 'ecommerce_feed_validator_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="feed-suite-root"]',
            interact: async (page) => {
              const stats = await page.textContent('[data-testid="feed-audit-stats"]');
              if (!stats || !stats.includes('GMC Errors')) {
                throw new Error('Offline GMC feed audit stats missing');
              }
            },
          })
        );
      } else if (slug === 'subtitle_caption_qc_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="subtitle-qc-root"]',
            interact: async (page) => {
              await page.locator('button', { hasText: '3. Line-Length & CPS QC' }).click();
              const stats = await page.textContent('[data-testid="subtitle-qc-stats"]');
              if (!stats || !stats.includes('QC issue(s) flagged')) {
                throw new Error('Offline subtitle QC stats missing');
              }
            },
          })
        );
      } else if (slug === 'email_dmarc_header_analyzer') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="email-dmarc-root"]',
            interact: async (page) => {
              const stats = await page.textContent('[data-testid="dmarc-summary-stats"]');
              if (!stats || !stats.includes('Aligned Pass Rate')) {
                throw new Error('Offline DMARC summary stats missing');
              }
            },
          })
        );
      } else if (slug === 'webhook_hmac_schema_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="webhook-suite-root"]',
            interact: async (page) => {
              await page.waitForSelector('[data-testid="hmac-output-box"]');
              const out = await page.textContent('[data-testid="hmac-output-box"]');
              if (!out || !out.includes('Expected Signature')) {
                throw new Error('Offline WebCrypto HMAC output missing');
              }
            },
          })
        );
      } else if (slug === 'ai_text_prompt_cleaner_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="ai-cleaner-root"]',
            interact: async (page) => {
              const out = await page.textContent('[data-testid="ai-docs-output"]');
              if (!out || !out.includes('Executive Summary')) {
                throw new Error('Offline AI docs output missing');
              }
            },
          })
        );
      } else if (slug === 'utm_ga4_campaign_suite') {
        results.push(
          await runToolCheck(browser, baseUrl, slug, {
            readySelector: '[data-testid="utm-ga4-root"]',
            interact: async (page) => {
              const list = await page.textContent('[data-testid="utm-results-list"]');
              if (!list || !list.includes('utm_source=linkedin')) {
                throw new Error('Offline bulk UTM output missing');
              }
            },
          })
        );
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(JSON.stringify(results, null, 2));
  if (results.some((r) => !r.pass)) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
