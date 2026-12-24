import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const screensDir = path.join(__dirname, 'screens');
const resultsDir = path.join(__dirname, 'results');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
const recipes = JSON.parse(fs.readFileSync(path.join(__dirname, 'recipes/index.json'), 'utf8'));
const recipeMap = Object.fromEntries(recipes.map((r) => [r.slug, r]));

const AXE_PATH =
  process.env.AXE_PATH ||
  '/var/folders/cg/_0d1yft52n36fngf6ytkygqr0000gn/T/opencode/qa-tools/node_modules/axe-core/axe.min.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
}
function flag(name) {
  return args.includes(`--${name}`);
}

const batch = Number(arg('batch', '0'));
const batchSize = Number(arg('batch-size', '20'));
const limit = Number(arg('limit', '0'));
const onlySlug = arg('slug', '');
const onlyTier = arg('tier', '');
const doAxe = !flag('no-axe');
const doScreens = !flag('no-screens');
const mobileOnly = flag('mobile-only');

let tools = manifest.tools;
if (onlySlug) tools = tools.filter((t) => t.slug === onlySlug);
if (onlyTier) tools = tools.filter((t) => t.tier === onlyTier);
if (batch > 0) tools = tools.slice((batch - 1) * batchSize, batch * batchSize);
if (limit > 0) tools = tools.slice(0, limit);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

function makeWav() {
  const sampleRate = 8000;
  const seconds = 0.35;
  const samples = Math.floor(sampleRate * seconds);
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples; i += 1) {
    const value = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.15 * 32767;
    buffer.writeInt16LE(Math.round(value), 44 + i * 2);
  }
  return buffer;
}

function filePayload(accept = '') {
  const a = String(accept).toLowerCase();
  if (/audio|\.mp3|\.wav|\.m4a|\.ogg|\.flac/.test(a)) {
    return { name: 'qa-test.wav', mimeType: 'audio/wav', buffer: makeWav() };
  }
  if (/\.csv|text\/csv/.test(a)) {
    return { name: 'qa-test.csv', mimeType: 'text/csv', buffer: Buffer.from('name,score\nAda,98\nGrace,95\n') };
  }
  if (/\.har/.test(a)) {
    return {
      name: 'qa-test.har',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ log: { version: '1.2', creator: { name: 'qa' }, entries: [] } })),
    };
  }
  if (/\.json|application\/json/.test(a)) {
    return { name: 'qa-test.json', mimeType: 'application/json', buffer: Buffer.from('{"test":true}') };
  }
  if (/\.txt|text\/plain/.test(a)) {
    return { name: 'qa-test.txt', mimeType: 'text/plain', buffer: Buffer.from('sample 123\n') };
  }
  return { name: 'qa-test.png', mimeType: 'image/png', buffer: TINY_PNG };
}

function hash(value) {
  return crypto.createHash('sha1').update(String(value || '')).digest('hex').slice(0, 12);
}

async function routeLocal(context) {
  await context.route('**/*', async (route) => {
    const request = route.request();
    const rawUrl = request.url();
    let url;
    try {
      url = new URL(rawUrl);
    } catch {
      return route.abort();
    }

    if (url.hostname !== 'localhost') {
      if (/googlesyndication|googletagmanager|google-analytics|doubleclick|adtrafficquality|googleadservices/i.test(url.hostname + url.pathname)) {
        return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* blocked in QA */' });
      }
      return route.continue();
    }

    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    let filePath = path.join(distDir, pathname);
    if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) filePath = `${filePath}.html`;
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const contentType = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      return route.fulfill({ status: 200, contentType, body: fs.readFileSync(filePath) });
    }
    return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' });
  });
}

function perfInit() {
  const state = { lcp: 0, cls: 0, tbt: 0, longTasks: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.lcp = Math.max(state.lcp, entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) state.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        state.longTasks += 1;
        state.tbt += Math.max(0, entry.duration - 50);
      }
    }).observe({ type: 'longtask', buffered: true });
  } catch {}
  window.__qaPerf = state;
}

async function readOutput(page, selector) {
  return page.evaluate((sel) => {
    const stage = document.querySelector('#tool-app-stage');
    const scan = (el) => {
      if (!el) return '';
      if (el.tagName === 'CANVAS') {
        try {
          return el.toDataURL().slice(0, 4000);
        } catch {
          return 'canvas';
        }
      }
      if ('value' in el && el.value != null && el.value !== '') return String(el.value);
      return (el.innerText || el.textContent || '').slice(0, 4000);
    };
    let value = '';
    if (sel) {
      try {
        value = scan(document.querySelector(sel));
      } catch {}
    }
    if (value) return value;
    if (!stage) return '';
    const text = (stage.innerText || '').slice(0, 1200);
    const canvases = [...stage.querySelectorAll('canvas')]
      .slice(0, 3)
      .map((c) => {
        try {
          return c.toDataURL().slice(-120);
        } catch {
          return 'canvas';
        }
      })
      .join('');
    return `${text}|${stage.innerHTML.length}|${canvases}`;
  }, selector);
}

async function dismissOverlay(page) {
  const candidates = page.locator('#start-overlay:visible, [id*="overlay"]:visible, .fixed.inset-0:visible');
  const count = await candidates.count().catch(() => 0);
  for (let i = 0; i < count; i += 1) {
    const overlay = candidates.nth(i);
    const button = overlay.locator('button:visible').first();
    if (await button.count().catch(() => 0)) {
      const label = (await button.innerText().catch(() => '')).toLowerCase();
      if (/start|begin|continue|got it|enter|proceed|scan|test/.test(label)) {
        await button.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(300);
        return;
      }
    }
  }
}

async function dismissConsent(page) {
  const banner = page.locator('#consent-banner:visible').first();
  if (!(await banner.count().catch(() => 0))) return;
  const buttons = banner.locator('button');
  const count = await buttons.count().catch(() => 0);
  for (let i = 0; i < count; i += 1) {
    const button = buttons.nth(i);
    const label = (await button.innerText().catch(() => '')).toLowerCase();
    if (/accept|agree|necessary|essential|got it|^ok$/.test(label)) {
      await button.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(200);
      return;
    }
  }
}

async function runSteps(page, recipe) {
  await page.$eval('#tool-app-stage', (el) => {
    el.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  }).catch(() => {});
  await page.waitForTimeout(700);
  await dismissConsent(page);
  await dismissOverlay(page);
  await dismissOverlay(page);
  for (const step of recipe.steps || []) {
    if (step.type === 'fill') {
      const isRange = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return el && el.type === 'range';
      }, step.selector).catch(() => false);
      if (isRange) {
        await page.$eval(
          step.selector,
          (el, value) => {
            el.value = value;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          },
          step.value
        );
      } else {
        await page.fill(step.selector, String(step.value), { timeout: 4000 });
      }
    } else if (step.type === 'check') {
      await page.check(step.selector, { timeout: 4000 });
    } else if (step.type === 'select') {
      await page.selectOption(step.selector, String(step.value), { timeout: 4000 });
    } else if (step.type === 'file') {
      await page.setInputFiles(step.selector, filePayload(step.accept), { timeout: 4000 });
    } else if (step.type === 'click') {
      if (step.selector) {
        const locator = page.locator(step.selector).first();
        await locator.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
        await locator.click({ timeout: 4000 });
      }
    }
  }
}

async function axeScan(page) {
  if (!doAxe || !fs.existsSync(AXE_PATH)) return { skipped: true, serious: 0, critical: 0, violations: [] };
  try {
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(async () => {
      if (!window.axe) return null;
      return window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
    });
    if (!result) return { skipped: true, serious: 0, critical: 0, violations: [] };
    const bad = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    return {
      skipped: false,
      serious: bad.filter((v) => v.impact === 'serious').length,
      critical: bad.filter((v) => v.impact === 'critical').length,
      violations: bad.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, details: v.nodes.slice(0, 10).map((n) => ({ target: n.target, html: n.html?.slice(0, 240), summary: n.failureSummary?.slice(0, 240) })) })),
    };
  } catch (error) {
    return { skipped: true, error: String(error.message).slice(0, 200), serious: 0, critical: 0, violations: [] };
  }
}

async function layoutChecks(page, isMobile) {
  return page.evaluate((mobile) => {
    const stage = document.querySelector('#tool-app-stage');
    const header = document.querySelector('#app-header');
    const style = (el) => {
      const s = getComputedStyle(el);
      return { fontSize: parseFloat(s.fontSize) || 0 };
    };
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    let smallTap = 0;
    const tapSelectors = 'button, a, select, input[type="checkbox"], input[type="radio"], input[type="range"]';
    for (const el of document.querySelectorAll(tapSelectors)) {
      const rect = el.getBoundingClientRect();
      const visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight * 3;
      if (!visible) continue;
      if (rect.width < 44 || rect.height < 44) smallTap += 1;
    }
    let smallText = 0;
    if (stage) {
      const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      let node;
      while ((node = walker.nextNode())) {
        const text = (node.textContent || '').trim();
        if (!text) continue;
        const parent = node.parentElement;
        if (!parent || seen.has(parent)) continue;
        seen.add(parent);
        const rect = parent.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (style(parent).fontSize < 16) smallText += 1;
      }
    }
    const stageRect = stage?.getBoundingClientRect();
    const headerRect = header?.getBoundingClientRect();
    const overlapsHeader = Boolean(
      stageRect && headerRect && stageRect.top < headerRect.bottom && stageRect.bottom > headerRect.top
    );
    return { overflow, smallTap, smallText, overlapsHeader, mobile };
  }, isMobile);
}

async function testViewport(browser, context, tool, recipe, viewportName, width, height) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  let sawAdOrAnalyticsFailure = false;

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/INFO:|TensorFlow Lite|XNNPACK|MediaPipe|Download the React DevTools/i.test(text)) {
      return;
    }
    if (/googlesyndication|googletagmanager|google-analytics|doubleclick|adtrafficquality|googleadservices|ERR_BLOCKED/i.test(text)) {
      sawAdOrAnalyticsFailure = true;
      return;
    }
    consoleErrors.push(text.slice(0, 300));
  });
  page.on('pageerror', (err) => pageErrors.push(String(err.message).slice(0, 300)));
  page.on('requestfailed', (req) => {
    const url = req.url();
    if (/googlesyndication|googletagmanager|google-analytics|doubleclick|adtrafficquality|googleadservices/i.test(url)) {
      sawAdOrAnalyticsFailure = true;
      return;
    }
    failedRequests.push(`${req.method()} ${url} :: ${req.failure()?.errorText || 'failed'}`.slice(0, 300));
  });

  const result = {
    viewport: viewportName,
    load: false,
    h1: false,
    stage: false,
    blank: true,
    consoleErrors,
    pageErrors,
    failedRequests,
    axe: null,
    layout: null,
    perf: null,
    interaction: { attempted: false, ok: null, error: null, changed: null },
    screenshot: null,
  };

  try {
    await page.addInitScript(perfInit);
    await page.setViewportSize({ width, height });
    const response = await page.goto(`http://localhost:4173/tool/${tool.slug}`, {
      waitUntil: 'domcontentloaded',
      timeout: 15000,
    });
    result.load = Boolean(response && response.status() === 200);
    await page.waitForSelector('h1', { state: 'visible', timeout: 3000 }).catch(() => {});
    result.h1 = await page.locator('h1').first().isVisible().catch(() => false);
    result.stageCount = await page.locator('#tool-app-stage').count().catch(() => 0);
    result.stage = await page.locator('#tool-app-stage').first().isVisible().catch(() => false);
    result.stageDebug = await page.evaluate(() => {
      const s = document.querySelector('#tool-app-stage');
      if (!s) return 'missing';
      const c = getComputedStyle(s);
      const r = s.getBoundingClientRect();
      return { display: c.display, visibility: c.visibility, opacity: c.opacity, width: r.width, height: r.height };
    }).catch(() => null);
    await page.waitForTimeout(400);

    result.blank = await page.evaluate(() => {
      const stage = document.querySelector('#tool-app-stage');
      if (!stage) return true;
      const text = (stage.innerText || '').trim();
      const controls = stage.querySelectorAll('input, button, select, textarea, canvas, img, svg').length;
      return text.length < 10 && controls < 2;
    });

    result.layout = await layoutChecks(page, viewportName === 'mobile');

    if (doScreens) {
      const file = path.join(screensDir, `${tool.slug}-${viewportName}.png`);
      await page.screenshot({ path: file, fullPage: false });
      result.screenshot = path.relative(rootDir, file);
    }

    if (recipe.status === 'READY') {
      result.interaction.attempted = true;
      const before = await readOutput(page, recipe.output);
      try {
        await runSteps(page, recipe);
        await page.waitForTimeout(recipe.waitMs || 700);
        const after = await readOutput(page, recipe.output);
        result.interaction.ok = true;
        result.interaction.changed = before === after ? (String(before).length < 40 ? null : false) : true;
        result.interaction.beforeHash = hash(before);
        result.interaction.afterHash = hash(after);
      } catch (error) {
        result.interaction.ok = false;
        result.interaction.error = String(error.message).split('\n')[0].slice(0, 300);
      }
    }

    result.axe = viewportName === 'mobile' ? await axeScan(page) : null;

    result.perf = await page.evaluate(() => {
      const p = window.__qaPerf || {};
      const nav = performance.getEntriesByType('navigation')[0];
      return {
        lcp: Math.round(p.lcp || 0),
        cls: Math.round((p.cls || 0) * 1000) / 1000,
        tbtProxy: Math.round(p.tbt || 0),
        longTasks: p.longTasks || 0,
        domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      };
    });
  } catch (error) {
    result.error = String(error.message).split('\n')[0].slice(0, 300);
  } finally {
    await page.close();
  }
  return result;
}

function boolishDifferent(before, after) {
  if (!before && after) return true;
  if (before === after) return false;
  return true;
}

function decide(tool, recipe, mobile, desktop) {
  const views = [mobile, desktop].filter(Boolean);
  const loadFail = views.some((v) => !v.load || !v.h1 || !v.stage || v.blank || v.error);
  if (loadFail) return 'BROKEN';
  const pageError = views.some((v) => v.pageErrors.length > 0);
  const consoleError = views.some((v) =>
    v.consoleErrors.some((e) => !/Failed to load resource|net::ERR|Load failed/i.test(e))
  );
  const localFailed = views.some((v) => v.failedRequests.some((r) => r.includes('http://localhost:4173')));
  const externalFailed = views.some((v) => v.failedRequests.some((r) => !r.includes('http://localhost:4173')));
  if (pageError || localFailed) return 'BROKEN';
  if (externalFailed) return 'DEGRADED';
  if (consoleError) return 'BROKEN';
  if (recipe.status === 'UNKNOWN') return recipe.hardware ? 'WORKING_NEEDS_HARDWARE' : 'UNKNOWN';
  const axeBad = views.some((v) => v.axe && (v.axe.serious > 0 || v.axe.critical > 0));
  const overflow = views.some((v) => v.layout?.overflow);
  const interactFail = views.some((v) => v.interaction.attempted && v.interaction.ok === false);
  const unchanged = views.some((v) => v.interaction.attempted && v.interaction.ok === true && v.interaction.changed === false);
  if (recipe.hardware && (interactFail || unchanged)) return 'WORKING_NEEDS_HARDWARE';
  if (axeBad || overflow || interactFail || unchanged) return 'DEGRADED';
  return 'WORKING';
}

async function main() {
  fs.mkdirSync(screensDir, { recursive: true });
  fs.mkdirSync(resultsDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--autoplay-policy=no-user-gesture-required',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-features=WebGPU',
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    permissions: ['camera', 'microphone', 'clipboard-read', 'clipboard-write', 'geolocation'],
    baseURL: 'http://localhost:4173',
  });
  await routeLocal(context);

  const out = [];
  let index = 0;
  for (const tool of tools) {
    index += 1;
    const recipe = recipeMap[tool.slug] || { slug: tool.slug, status: 'UNKNOWN', steps: [], hardware: false };
    const mobile = await testViewport(browser, context, tool, recipe, 'mobile', 390, 844);
    const desktop = mobileOnly ? null : await testViewport(browser, context, tool, recipe, 'desktop', 1366, 768);
    const status = decide(tool, recipe, mobile, desktop);
    const row = {
      slug: tool.slug,
      tier: tool.tier,
      category: tool.category,
      title: tool.title,
      route: tool.route,
      recipeStatus: recipe.status,
      hardware: recipe.hardware,
      needsNetwork: tool.needsNetwork,
      browserApis: tool.browserApis,
      status,
      mobile,
      desktop,
    };
    out.push(row);
    const lcp = mobile.perf?.lcp ?? '';
    const cls = mobile.perf?.cls ?? '';
    const axe = mobile.axe && !mobile.axe.skipped ? `${mobile.axe.critical}/${mobile.axe.serious}` : 'n/a';
    console.log(
      `[${index}/${tools.length}] ${status.padEnd(22)} ${tool.slug} | LCP ${lcp} CLS ${cls} | axe c/s ${axe}`
    );
  }

  const batchName = onlySlug ? `slug-${onlySlug}` : batch > 0 ? `batch-${batch}` : `all-${Date.now()}`;
  const outFile = path.join(resultsDir, `${batchName}.json`);
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
  const counts = out.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  console.log(`\nResults: ${outFile}`);
  console.log('Status counts:', counts);

  await context.close();
  await browser.close();
}

main().catch((error) => {
  console.error('Fatal QA error:', error);
  process.exit(1);
});
