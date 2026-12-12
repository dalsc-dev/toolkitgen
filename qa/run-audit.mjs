import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { RECIPES, runGenericRecipe } from './recipes.mjs';

const AxeBuilder = await import('@axe-core/playwright').then((m) => m.default).catch(() => null);

const ROOT = process.cwd();
const QA_DIR = path.join(ROOT, 'qa');
const SHOTS_DIR = path.join(QA_DIR, 'screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const BASE_URL = process.env.QA_BASE_URL || 'http://localhost:3000';
const EXEC_PATH =
  process.env.PLAYWRIGHT_CHROME_PATH ||
  (fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
    ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
    : undefined);

const args = process.argv.slice(2);
const batchArg = args.find((a) => a.startsWith('--batch='))?.split('=')[1] || 'tierA';
const slugsArg = args.find((a) => a.startsWith('--slugs='))?.split('=')[1];
const offsetArg = Number(args.find((a) => a.startsWith('--offset='))?.split('=')[1] || 0);
const limitArg = Number(args.find((a) => a.startsWith('--limit='))?.split('=')[1] || 20);
const concurrencyArg = Math.max(1, Number(args.find((a) => a.startsWith('--concurrency='))?.split('=')[1] || 4));

const manifest = JSON.parse(fs.readFileSync(path.join(QA_DIR, 'manifest.json'), 'utf8'));

let targets = [];
if (slugsArg) {
  const wanted = new Set(slugsArg.split(',').map((s) => s.trim()).filter(Boolean));
  targets = manifest.filter((m) => wanted.has(m.slug));
} else if (batchArg === 'tierA') {
  targets = manifest.filter((m) => m.tier === 'A');
} else if (batchArg === 'all') {
  targets = manifest;
} else if (batchArg === 'remaining') {
  targets = manifest.filter((m) => m.tier !== 'A');
} else {
  targets = manifest.slice(offsetArg, offsetArg + limitArg);
}

console.log(`Running Playwright QA audit on ${targets.length} tools (batch=${batchArg}, concurrency=${concurrencyArg}, base=${BASE_URL})...`);

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1366, height: 768 },
];

function csvEscape(v) {
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function auditToolViewport(browser, tool, vp) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();

  // Block dialogs cleanly so alert()/prompt() never hang headless verification, but record them!
  const dialogs = [];
  page.on('dialog', async (d) => {
    dialogs.push(`${d.type()}: ${d.message().slice(0, 80)}`);
    await d.dismiss().catch(() => {});
  });

  // Inject CLS observer before page load
  await page.addInitScript(() => {
    window.__qaCls = 0;
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__qaCls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
  });

  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/WebSocket|vite|hmr/i.test(txt)) consoleErrors.push(txt);
    }
  });
  page.on('response', (res) => {
    const status = res.status();
    const url = res.url();
    if (status >= 400 && url.startsWith(BASE_URL)) {
      failedRequests.push(`${status} ${url.replace(BASE_URL, '')}`);
    }
  });

  const url = `${BASE_URL}/tool/${tool.slug}`;
  const t0 = Date.now();
  let httpStatus = 0;
  try {
    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
    httpStatus = resp ? resp.status() : 0;
  } catch {
    try {
      const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      httpStatus = resp ? resp.status() : 0;
    } catch (e) {
      pageErrors.push(`NAV_ERROR: ${e.message}`);
    }
  }
  const loadMs = Date.now() - t0;

  // Layout, SEO, visual health checks BEFORE interaction
  const domMetrics = await page.evaluate(() => {
    const stage = document.getElementById('tool-app-stage');
    const stageRect = stage ? stage.getBoundingClientRect() : null;
    const h1Count = document.querySelectorAll('h1').length;
    const title = document.title || '';
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
    const jsonLdCount = document.querySelectorAll('script[type="application/ld+json"]').length;
    const horizOverflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const brokenImages = [...document.querySelectorAll('img')].filter(
      (img) => img.complete && img.naturalWidth === 0
    ).length;
    const errorFallbackVisible = !document.getElementById('tool-error-fallback')?.classList.contains('hidden');
    const adSlotsInStage = stage ? stage.querySelectorAll('.ad-container, ins.adsbygoogle').length : 0;
    const totalAdSlots = document.querySelectorAll('.ad-container, ins.adsbygoogle').length;

    return {
      stageHeight: stageRect ? Math.round(stageRect.height) : 0,
      h1Count,
      hasTitle: title.length > 5,
      hasDesc: desc.length > 20,
      hasCanonical: canonical.startsWith('https://toolkitgen.com/tool/'),
      jsonLdCount,
      horizOverflow,
      brokenImages,
      errorFallbackVisible,
      adSlotsInStage,
      totalAdSlots,
      cls: Number((window.__qaCls || 0).toFixed(4)),
    };
  });

  // Axe-core accessibility check (when @axe-core/playwright is installed)
  let axeSerious = 0;
  let axeCritical = 0;
  let axeSummary = [];
  if (vp.name === 'mobile' && AxeBuilder) {
    try {
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .disableRules(['color-contrast']) // tracked separately or keep serious structural issues sharp
        .analyze();
      for (const v of axe.violations) {
        if (v.impact === 'critical') axeCritical++;
        else if (v.impact === 'serious') axeSerious++;
        if (v.impact === 'critical' || v.impact === 'serious') {
          axeSummary.push(`${v.impact}:${v.id}(${v.nodes.length})`);
        }
      }
    } catch (e) {
      axeSummary.push(`axe_err:${e.message.slice(0, 60)}`);
    }
  }

  // Run interactive recipe
  const recipe = RECIPES[tool.slug] || runGenericRecipe;
  let interaction = { ok: true, reason: '' };
  try {
    interaction = await recipe(page);
  } catch (e) {
    interaction = { ok: false, reason: `RECIPE_EXCEPTION: ${e.message.slice(0, 120)}` };
  }

  // Re-check horizontal overflow after interaction
  const postOverflow = await page.evaluate(() =>
    Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  );
  domMetrics.horizOverflow = Math.max(domMetrics.horizOverflow, postOverflow);

  const hasCrash = pageErrors.length > 0 || consoleErrors.length > 0 || httpStatus !== 200 || domMetrics.errorFallbackVisible;
  const hasVisualOrRecipeFail = !interaction.ok || domMetrics.stageHeight < 60 || domMetrics.brokenImages > 0;
  const hasLayoutOrA11yFail = domMetrics.horizOverflow > 4 || domMetrics.cls >= 0.1 || axeCritical > 0;

  let shotFile = '';
  if (hasCrash || hasVisualOrRecipeFail || hasLayoutOrA11yFail) {
    shotFile = `qa/screenshots/${tool.slug}-${vp.name}.png`;
    await page.screenshot({ path: path.join(ROOT, shotFile), fullPage: false }).catch(() => {});
  }

  await context.close();

  return {
    viewport: vp.name,
    httpStatus,
    loadMs,
    domMetrics,
    pageErrors,
    consoleErrors,
    failedRequests,
    dialogs,
    interaction,
    axeCritical,
    axeSerious,
    axeSummary,
    shotFile,
  };
}

const browser = await chromium.launch({
  headless: true,
  ...(EXEC_PATH ? { executablePath: EXEC_PATH } : {}),
});

const rows = new Array(targets.length);
let nextIdx = 0;

async function auditSingleTool(tool) {
  const mobile = await auditToolViewport(browser, tool, VIEWPORTS[0]);
  const desktop = await auditToolViewport(browser, tool, VIEWPORTS[1]);

  const allPageErrors = [...new Set([...mobile.pageErrors, ...desktop.pageErrors])];
  const allConsoleErrors = [...new Set([...mobile.consoleErrors, ...desktop.consoleErrors])];
  const allFailedReqs = [...new Set([...mobile.failedRequests, ...desktop.failedRequests])];
  const allDialogs = [...new Set([...mobile.dialogs, ...desktop.dialogs])];

  let status = 'PASS';
  const issues = [];

  if (allPageErrors.length > 0 || mobile.httpStatus !== 200 || desktop.httpStatus !== 200) {
    status = 'BROKEN_CRASH';
    issues.push(...allPageErrors.map((e) => `JS_CRASH: ${e}`));
  }
  if (!mobile.interaction.ok || !desktop.interaction.ok) {
    if (status === 'PASS') status = 'BROKEN_UI';
    const r = !desktop.interaction.ok ? desktop.interaction.reason : mobile.interaction.reason;
    if (r) issues.push(`UI/INTERACTION: ${r}`);
  }
  if (allConsoleErrors.length > 0) {
    if (status === 'PASS') status = 'BROKEN_CRASH';
    issues.push(...allConsoleErrors.map((e) => `CONSOLE_ERR: ${e.slice(0, 100)}`));
  }
  if (allFailedReqs.length > 0) {
    if (status === 'PASS') status = 'BROKEN_UI';
    issues.push(`FAILED_ASSETS: ${allFailedReqs.join('; ')}`);
  }
  if (mobile.domMetrics.horizOverflow > 4 || desktop.domMetrics.horizOverflow > 4) {
    if (status === 'PASS') status = 'A11Y_OR_OVERFLOW';
    issues.push(`OVERFLOW: mobile=${mobile.domMetrics.horizOverflow}px desktop=${desktop.domMetrics.horizOverflow}px`);
  }
  if (mobile.domMetrics.cls >= 0.1 || desktop.domMetrics.cls >= 0.1) {
    if (status === 'PASS') status = 'A11Y_OR_OVERFLOW';
    issues.push(`HIGH_CLS: mobile=${mobile.domMetrics.cls} desktop=${desktop.domMetrics.cls}`);
  }
  if (mobile.axeCritical > 0) {
    if (status === 'PASS') status = 'A11Y_OR_OVERFLOW';
    issues.push(`AXE_CRITICAL(${mobile.axeCritical}): ${mobile.axeSummary.join(', ')}`);
  }
  if (mobile.domMetrics.h1Count !== 1) {
    issues.push(`H1_COUNT=${mobile.domMetrics.h1Count}`);
  }
  if (allDialogs.length > 0) {
    issues.push(`ALERT_DIALOG: ${allDialogs[0]}`);
  }
  if (tool.staticAudit.unguardedMissingIds.length > 0 && status === 'PASS') {
    status = 'BROKEN_LATENT_DOM';
    issues.push(`MISSING_DOM_IDS: ${tool.staticAudit.unguardedMissingIds.join(', ')}`);
  }
  if (status === 'PASS' && (mobile.interaction.hardwareDependent || desktop.interaction.hardwareDependent)) {
    status = 'PASS_HARDWARE_MOCKED';
  }

  if (status !== 'PASS' && status !== 'PASS_HARDWARE_MOCKED') {
    console.log(`[${status}] ${tool.slug} -> ${issues.join(' | ').slice(0, 180)}`);
  }

  return {
    slug: tool.slug,
    tier: tool.tier,
    category: tool.category,
    status,
    mobileLoadMs: mobile.loadMs,
    desktopLoadMs: desktop.loadMs,
    mobileOverflowPx: mobile.domMetrics.horizOverflow,
    desktopOverflowPx: desktop.domMetrics.horizOverflow,
    mobileCls: mobile.domMetrics.cls,
    h1Count: mobile.domMetrics.h1Count,
    axeCritical: mobile.axeCritical,
    axeSerious: mobile.axeSerious,
    axeSummary: mobile.axeSummary.join('; '),
    pageErrors: allPageErrors.join(' | '),
    missingDomIds: tool.staticAudit.missingIds.join('; '),
    policyFlags: tool.staticAudit.policyFlagCount,
    issues: issues.join(' || '),
    screenshots: [mobile.shotFile, desktop.shotFile].filter(Boolean).join('; '),
  };
}

async function worker() {
  while (true) {
    const idx = nextIdx++;
    if (idx >= targets.length) break;
    rows[idx] = await auditSingleTool(targets[idx]);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrencyArg, targets.length) }, () => worker()));

await browser.close();

// Write qa/report.csv
const csvHeader = [
  'slug',
  'tier',
  'category',
  'status',
  'mobile_load_ms',
  'desktop_load_ms',
  'mobile_overflow_px',
  'desktop_overflow_px',
  'mobile_cls',
  'h1_count',
  'axe_critical',
  'axe_serious',
  'axe_summary',
  'page_errors',
  'missing_dom_ids',
  'policy_flags',
  'issues',
  'screenshots',
];
const csvLines = [
  csvHeader.join(','),
  ...rows.map((r) =>
    [
      r.slug,
      r.tier,
      r.category,
      r.status,
      r.mobileLoadMs,
      r.desktopLoadMs,
      r.mobileOverflowPx,
      r.desktopOverflowPx,
      r.mobileCls,
      r.h1Count,
      r.axeCritical,
      r.axeSerious,
      r.axeSummary,
      r.pageErrors,
      r.missingDomIds,
      r.policyFlags,
      r.issues,
      r.screenshots,
    ]
      .map(csvEscape)
      .join(',')
  ),
];
fs.writeFileSync(path.join(QA_DIR, 'report.csv'), csvLines.join('\n') + '\n');

// Summarize counts per status
const statusCounts = {};
for (const r of rows) statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;

const md = [
  `# ToolkitGen QA Audit Report (${batchArg} — ${rows.length} Tools)`,
  ``,
  `Generated: ${new Date().toISOString()}`,
  ``,
  `## Status Summary`,
  ``,
  `| Status | Count |`,
  `| --- | ---: |`,
  ...Object.entries(statusCounts).map(([k, v]) => `| ${k} | ${v} |`),
  ``,
  `## Detailed Results`,
  ``,
  `| Slug | Status | Mobile Overflow | CLS | Axe Crit/Ser | Issues |`,
  `| --- | --- | ---: | ---: | --- | --- |`,
  ...rows.map(
    (r) =>
      `| \`${r.slug}\` | **${r.status}** | ${r.mobileOverflowPx}px | ${r.mobileCls} | ${r.axeCritical}/${r.axeSerious} | ${r.issues || 'None'} |`
  ),
  ``,
].join('\n');

fs.writeFileSync(path.join(QA_DIR, 'report.md'), md);
console.log('\nStatus counts:', statusCounts);
console.log('Wrote qa/report.csv and qa/report.md');
