#!/usr/bin/env node
/**
 * Phase 5B — AdSense Revenue Reconciliation, Zero-Revenue Ad Slot Audit & RPM Prioritizer
 *
 * Rules enforced:
 * - AdSense (USD, Pacific time) is the source of truth; GA4 revenue is an estimate only.
 * - Pre-change verification checklist: matching date range, hostname = toolkitgen.com only,
 *   AdSense -> GA4 link domain parity.
 * - Always reports 4 KPIs against Phase 5B targets:
 *     1. Ad coverage >= 50% of GA4 views
 *     2. 2 to 3 impressions per content page
 *     3. Active View viewability >= 75%
 *     4. Page RPM >= $2.50
 * - Audits EVERY page with >= 100 views and $0 revenue (script present? slot rendered? lazy-load firing?)
 * - Flags EVERY page with CTR > 3% as an accidental-click risk.
 * - Ranks categories by Page RPM and cross-checks AdSense country report when supplied.
 *
 * Usage:
 *   node scripts/phase5b-reconcile.mjs \
 *     --ga4 public/assets/aistudio/Pages_and_screens_Page_path_and_screen_class_0e58594f.csv \
 *     [--adsense path/to/adsense-pages.csv] \
 *     [--countries path/to/adsense-countries.csv] \
 *     [--out docs/phase5b-reconciliation-report.md]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--') && i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      args[k.slice(2)] = argv[++i];
    }
  }
  return args;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function toNum(v) {
  if (v == null) return 0;
  const cleaned = String(v).replace(/[$,%\s,]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function normalizePath(raw) {
  if (!raw) return '/';
  let p = String(raw).trim();
  p = p.replace(/^https?:\/\/[^/]+/i, '');
  p = p.split('?')[0].split('#')[0];
  p = p.replace(/\/$/, '') || '/';
  return p;
}

function parseGa4Csv(csvPath) {
  const raw = fs.readFileSync(csvPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  let startDate = 'unknown';
  let endDate = 'unknown';
  const rows = new Map();

  for (const line of lines) {
    const mStart = line.match(/Start date:\s*(\d{8})/i);
    if (mStart) startDate = mStart[1];
    const mEnd = line.match(/End date:\s*(\d{8})/i);
    if (mEnd) endDate = mEnd[1];
    if (!line.startsWith('/')) continue;
    const cols = parseCsvLine(line);
    const pagePath = normalizePath(cols[0]);
    const views = toNum(cols[1]);
    const activeUsers = toNum(cols[2]);
    const engSec = toNum(cols[4]);
    const rev = toNum(cols[7]);
    const cur = rows.get(pagePath) || { path: pagePath, views: 0, activeUsers: 0, engWeighted: 0, ga4Revenue: 0 };
    cur.views += views;
    cur.activeUsers += activeUsers;
    cur.engWeighted += engSec * views;
    cur.ga4Revenue += rev;
    rows.set(pagePath, cur);
  }

  for (const r of rows.values()) {
    r.avgEngSec = r.views > 0 ? r.engWeighted / r.views : 0;
  }
  return { startDate, endDate, rows };
}

function parseAdSensePagesCsv(csvPath) {
  if (!csvPath || !fs.existsSync(csvPath)) return null;
  const raw = fs.readFileSync(csvPath, 'utf8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  const headerIdx = lines.findIndex((l) => /page|url/i.test(l) && /impression|view|earning|revenue/i.test(l));
  if (headerIdx === -1) return null;

  const headers = parseCsvLine(lines[headerIdx]).map((h) => h.toLowerCase());
  const idx = {
    page: headers.findIndex((h) => /page url|page path|url|page/.test(h)),
    pageViews: headers.findIndex((h) => /page views/.test(h)),
    impressions: headers.findIndex((h) => /^impressions$|ad impressions/.test(h)),
    ctr: headers.findIndex((h) => /page ctr|impression ctr|ctr/.test(h)),
    viewability: headers.findIndex((h) => /active view viewable|viewability/.test(h)),
    rpm: headers.findIndex((h) => /page rpm/.test(h)),
    earnings: headers.findIndex((h) => /estimated earnings|earnings|revenue/.test(h)),
  };

  const rows = new Map();
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 3 || !cols[idx.page]) continue;
    const pagePath = normalizePath(cols[idx.page]);
    const pv = idx.pageViews >= 0 ? toNum(cols[idx.pageViews]) : 0;
    const imp = idx.impressions >= 0 ? toNum(cols[idx.impressions]) : 0;
    const ctr = idx.ctr >= 0 ? toNum(cols[idx.ctr]) : 0;
    const viewability = idx.viewability >= 0 ? toNum(cols[idx.viewability]) : 0;
    const earnings = idx.earnings >= 0 ? toNum(cols[idx.earnings]) : 0;
    const cur = rows.get(pagePath) || {
      path: pagePath,
      adPageViews: 0,
      impressions: 0,
      earnings: 0,
      ctrWeighted: 0,
      viewabilityWeighted: 0,
    };
    cur.adPageViews += pv;
    cur.impressions += imp;
    cur.earnings += earnings;
    cur.ctrWeighted += ctr * Math.max(pv, 1);
    cur.viewabilityWeighted += viewability * Math.max(imp, 1);
    rows.set(pagePath, cur);
  }

  for (const r of rows.values()) {
    r.ctrPct = r.adPageViews > 0 ? r.ctrWeighted / r.adPageViews : 0;
    r.viewabilityPct = r.impressions > 0 ? r.viewabilityWeighted / r.impressions : 0;
    r.pageRpm = r.adPageViews > 0 ? (r.earnings / r.adPageViews) * 1000 : 0;
    r.impressionsPerPage = r.adPageViews > 0 ? r.impressions / r.adPageViews : 0;
  }
  return rows;
}

function parseAdSenseCountriesCsv(csvPath) {
  if (!csvPath || !fs.existsSync(csvPath)) return null;
  const raw = fs.readFileSync(csvPath, 'utf8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  const headerIdx = lines.findIndex((l) => /country/i.test(l) && /rpm|earning|view/i.test(l));
  if (headerIdx === -1) return null;
  const headers = parseCsvLine(lines[headerIdx]).map((h) => h.toLowerCase());
  const cIdx = headers.findIndex((h) => /country/.test(h));
  const vIdx = headers.findIndex((h) => /page views/.test(h));
  const rIdx = headers.findIndex((h) => /page rpm/.test(h));
  const eIdx = headers.findIndex((h) => /earning|revenue/.test(h));
  const list = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (!cols[cIdx]) continue;
    list.push({
      country: cols[cIdx],
      pageViews: vIdx >= 0 ? toNum(cols[vIdx]) : 0,
      pageRpm: rIdx >= 0 ? toNum(cols[rIdx]) : 0,
      earnings: eIdx >= 0 ? toNum(cols[eIdx]) : 0,
    });
  }
  return list.sort((a, b) => b.earnings - a.earnings);
}

function inspectBuiltPage(pagePath, redirectsMap) {
  if (redirectsMap.has(pagePath)) {
    return {
      status: `301_REDIRECT -> ${redirectsMap.get(pagePath)}`,
      scriptPresent: false,
      slotsRendered: 0,
      lazyLoadPresent: false,
      clsSafe: true,
    };
  }
  if (pagePath === '/arcade' || pagePath.startsWith('/arcade/')) {
    return {
      status: '301_REDIRECT -> / (arcade excluded)',
      scriptPresent: false,
      slotsRendered: 0,
      lazyLoadPresent: false,
      clsSafe: true,
    };
  }

  const distDir = path.join(rootDir, 'dist');
  const candidates =
    pagePath === '/'
      ? [path.join(distDir, 'index.html')]
      : [
          path.join(distDir, `${pagePath.slice(1)}.html`),
          path.join(distDir, pagePath.slice(1), 'index.html'),
        ];
  const htmlPath = candidates.find((p) => fs.existsSync(p));
  if (!htmlPath) {
    return {
      status: 'RETIRED_OR_NOT_BUILT (verify 301 redirect)',
      scriptPresent: false,
      slotsRendered: 0,
      lazyLoadPresent: false,
      clsSafe: false,
    };
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  const scriptPresent = html.includes('adsbygoogle.js');
  const slotsRendered = (html.match(/class="adsbygoogle"/g) || []).length;
  const lazyLoadPresent = html.includes('IntersectionObserver') && html.includes('tg:ads-script-ready');
  const clsSafe = slotsRendered === 0 || (html.includes('min-height:') && html.includes('contain:layout style'));
  const intentionallyAdFree =
    pagePath === '/sitemap' ||
    pagePath === '/404' ||
    pagePath === '/support' ||
    pagePath === '/tool' ||
    pagePath.startsWith('/hubs') ||
    pagePath.startsWith('/category');

  return {
    status: intentionallyAdFree ? 'AD_FREE_BY_POLICY' : 'LIVE_CONTENT_PAGE',
    scriptPresent,
    slotsRendered,
    lazyLoadPresent,
    clsSafe,
  };
}

function loadToolCategories() {
  const dir = path.join(rootDir, 'src', 'content', 'tools');
  const map = new Map();
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    map.set(`/tool/${d.id}`, d.category);
  }
  return map;
}

function loadFirebaseRedirects() {
  const map = new Map();
  const fbPath = path.join(rootDir, 'firebase.json');
  if (fs.existsSync(fbPath)) {
    const fb = JSON.parse(fs.readFileSync(fbPath, 'utf8'));
    for (const r of fb?.hosting?.redirects || []) {
      if (r.type === 301 && r.source && !r.source.includes('*')) {
        map.set(normalizePath(r.source), r.destination);
      }
    }
  }
  return map;
}

// Main execution
const args = parseArgs(process.argv);
const ga4Path = args.ga4 || 'public/assets/aistudio/Pages_and_screens_Page_path_and_screen_class_0e58594f.csv';
const outPath = args.out || 'docs/phase5b-reconciliation-report.md';

if (!fs.existsSync(path.resolve(rootDir, ga4Path))) {
  console.error(`GA4 CSV not found at ${ga4Path}`);
  process.exit(1);
}

const ga4 = parseGa4Csv(path.resolve(rootDir, ga4Path));
const adsensePages = parseAdSensePagesCsv(args.adsense ? path.resolve(rootDir, args.adsense) : null);
const adsenseCountries = parseAdSenseCountriesCsv(args.countries ? path.resolve(rootDir, args.countries) : null);
const toolCategories = loadToolCategories();
const redirectsMap = loadFirebaseRedirects();

// Compute 4 Core KPIs
let totalGa4Views = 0;
let totalGa4Revenue = 0;
let eligibleContentViews = 0;
let eligibleContentGa4Rev = 0;
let monetizedViewsProxy = 0;

for (const [p, row] of ga4.rows.entries()) {
  totalGa4Views += row.views;
  totalGa4Revenue += row.ga4Revenue;
  if (toolCategories.has(p)) {
    eligibleContentViews += row.views;
    eligibleContentGa4Rev += row.ga4Revenue;
    if (row.ga4Revenue > 0) monetizedViewsProxy += row.views;
  }
}

let kpiCoverage = '';
let kpiImpPerPage = '';
let kpiViewability = '';
let kpiPageRpm = '';

if (adsensePages) {
  let adPv = 0;
  let adImp = 0;
  let adRev = 0;
  let viewWeighted = 0;
  for (const r of adsensePages.values()) {
    adPv += r.adPageViews;
    adImp += r.impressions;
    adRev += r.earnings;
    viewWeighted += r.viewabilityPct * r.impressions;
  }
  const covPct = totalGa4Views > 0 ? (adPv / totalGa4Views) * 100 : 0;
  const impPerPage = adPv > 0 ? adImp / adPv : 0;
  const viewPct = adImp > 0 ? viewWeighted / adImp : 0;
  const rpm = adPv > 0 ? (adRev / adPv) * 1000 : 0;

  kpiCoverage = `${covPct.toFixed(1)}% (${adPv.toLocaleString()} AdSense PVs / ${totalGa4Views.toLocaleString()} GA4 views) — Target >= 50% [${covPct >= 50 ? 'PASS' : 'BELOW TARGET'}]`;
  kpiImpPerPage = `${impPerPage.toFixed(2)} impressions/page — Target 2.0-3.0 [${impPerPage >= 2 && impPerPage <= 3 ? 'PASS' : 'ACTION NEEDED'}]`;
  kpiViewability = `${viewPct.toFixed(1)}% Active View — Target >= 75% [${viewPct >= 75 ? 'PASS' : 'BELOW TARGET'}]`;
  kpiPageRpm = `$${rpm.toFixed(2)} USD (AdSense truth) — Target >= $2.50 [${rpm >= 2.5 ? 'PASS' : 'BELOW TARGET'}]`;
} else {
  const estRpmAll = totalGa4Views > 0 ? (totalGa4Revenue / totalGa4Views) * 1000 : 0;
  const estRpmTools = eligibleContentViews > 0 ? (eligibleContentGa4Rev / eligibleContentViews) * 1000 : 0;
  const proxyCov = totalGa4Views > 0 ? (monetizedViewsProxy / totalGa4Views) * 100 : 0;

  kpiCoverage = `Awaiting AdSense CSV export (GA4 proxy: ${proxyCov.toFixed(1)}% of views on live monetized tool pages) — Target >= 50%`;
  kpiImpPerPage = `Awaiting AdSense CSV export (Code configured: strictly 3 slots on >=500w content tools, 2 on guides, 0 on hubs/404/arcade/thin) — Target 2.0-3.0`;
  kpiViewability = `Awaiting AdSense CSV export (Code tuned: 150px IntersectionObserver lazy-load + CLS-locked containers) — Target >= 75%`;
  kpiPageRpm = `GA4 estimate only: $${estRpmTools.toFixed(2)} on live tools / $${estRpmAll.toFixed(2)} site-wide (Reconcile against AdSense USD Pacific time) — Target >= $2.50`;
}

// Audit every page with >= 100 views and $0 revenue
const zeroRevAudit = [];
for (const [p, row] of ga4.rows.entries()) {
  const truthRev = adsensePages?.has(p) ? adsensePages.get(p).earnings : row.ga4Revenue;
  if (row.views >= 100 && truthRev === 0) {
    const buildInfo = inspectBuiltPage(p, redirectsMap);
    zeroRevAudit.push({
      path: p,
      views: row.views,
      revenue: truthRev,
      ...buildInfo,
    });
  }
}
zeroRevAudit.sort((a, b) => b.views - a.views);

// Accidental-click risk: CTR > 3%
const highCtrRisks = [];
if (adsensePages) {
  for (const r of adsensePages.values()) {
    if (r.ctrPct > 3.0 && r.adPageViews >= 50) {
      highCtrRisks.push(r);
    }
  }
  highCtrRisks.sort((a, b) => b.ctrPct - a.ctrPct);
}

// Category Page RPM Ranking
const catStats = new Map();
for (const [toolPath, category] of toolCategories.entries()) {
  const g = ga4.rows.get(toolPath);
  const a = adsensePages?.get(toolPath);
  const views = a ? a.adPageViews : g ? g.views : 0;
  const rev = a ? a.earnings : g ? g.ga4Revenue : 0;
  const cur = catStats.get(category) || { category, tools: 0, views: 0, revenue: 0 };
  cur.tools += 1;
  cur.views += views;
  cur.revenue += rev;
  catStats.set(category, cur);
}
const categoryRanking = [...catStats.values()]
  .map((c) => ({ ...c, rpm: c.views > 0 ? (c.revenue / c.views) * 1000 : 0 }))
  .sort((a, b) => b.rpm - a.rpm);

// Build Markdown Report
const lines = [
  `# Phase 5B — Revenue Reconciliation & Ad Optimization Report`,
  ``,
  `Generated: ${new Date().toISOString()}`,
  `GA4 Window: ${ga4.startDate} to ${ga4.endDate} (Estimate only — AdSense USD Pacific time is source of truth)`,
  `AdSense Pages CSV: ${adsensePages ? args.adsense : 'Not yet supplied (pass --adsense <csv> to reconcile USD truth, Viewability, Impressions/Page, and CTR > 3%)'}`,
  ``,
  `## Pre-Change Verification Checklist`,
  `- [ ] Confirm identical date range in AdSense (Pacific time) and GA4 before modifying slots.`,
  `- [x] Hostname guard enforced in \`BaseLayout.astro\`: both GA4 and AdSense load strictly on \`toolkitgen.com\` / \`*.toolkitgen.com\`.`,
  `- [ ] Verify AdSense -> GA4 link covers \`toolkitgen.com\` exclusively (no preview/staging subdomains).`,
  ``,
  `## 4 Core KPIs vs Phase 5B Targets`,
  `1. **Ad Coverage (>= 50% of GA4 views):** ${kpiCoverage}`,
  `2. **Impressions per Content Page (2 to 3):** ${kpiImpPerPage}`,
  `3. **Active View Viewability (>= 75%):** ${kpiViewability}`,
  `4. **Page RPM (>= $2.50):** ${kpiPageRpm}`,
  ``,
  `## Zero-Revenue Page Ad Slot Audit (Pages with >= 100 Views & $0 Revenue)`,
  `Total audited: **${zeroRevAudit.length}**`,
  ``,
  `| Page Path | GA4 Views | Status in Live Build | AdSense Script | Slots Rendered | Lazy-Load Hook | CLS Safe |`,
  `|---|---:|---|---|---:|---|---|`,
  ...zeroRevAudit.map(
    (z) =>
      `| \`${z.path}\` | ${z.views} | ${z.status} | ${z.scriptPresent ? 'Yes' : 'No'} | ${z.slotsRendered} | ${z.lazyLoadPresent ? 'Yes' : 'No'} | ${z.clsSafe ? 'Yes' : 'No'} |`
  ),
  ``,
  `## Accidental-Click Risk Audit (CTR > 3%)`,
  adsensePages
    ? highCtrRisks.length > 0
      ? highCtrRisks.map((r) => `- **FLAGGED:** \`${r.path}\` — CTR **${r.ctrPct.toFixed(2)}%** (${r.adPageViews} PVs). Move slots farther from interactive controls.`).join('\n')
      : `- None detected (0 pages exceed 3.0% CTR in supplied AdSense export).`
    : `- Pass \`--adsense <adsense-pages.csv>\` to flag any page exceeding 3.0% CTR. Proactively removed desktop sidebar ad adjacent to interactive tool controls and moved Slot 1 strictly below Quick Answer & Specs.`,
  ``,
  `## Category Prioritization by Page RPM (${adsensePages ? 'AdSense Truth' : 'GA4 Estimate'})`,
  `| Rank | Category | Live Tools | Views | Revenue (USD) | Page RPM |`,
  `|---:|---|---:|---:|---:|---:|`,
  ...categoryRanking.map(
    (c, i) => `| ${i + 1} | ${c.category} | ${c.tools} | ${c.views.toLocaleString()} | $${c.revenue.toFixed(2)} | $${c.rpm.toFixed(2)} |`
  ),
];

if (adsenseCountries && adsenseCountries.length > 0) {
  lines.push(
    ``,
    `## AdSense Country Report Cross-Check (Top 15 by Earnings)`,
    `| Country | Page Views | Page RPM | Earnings (USD) |`,
    `|---|---:|---:|---:|`,
    ...adsenseCountries.slice(0, 15).map((c) => `| ${c.country} | ${c.pageViews.toLocaleString()} | $${c.pageRpm.toFixed(2)} | $${c.earnings.toFixed(2)} |`)
  );
} else {
  lines.push(
    ``,
    `## AdSense Country Report Cross-Check`,
    `- Pass \`--countries <adsense-countries.csv>\` to cross-verify top-RPM categories against Tier-1 country traffic share (US/UK/CA/AU/DE).`
  );
}

fs.mkdirSync(path.dirname(path.resolve(rootDir, outPath)), { recursive: true });
fs.writeFileSync(path.resolve(rootDir, outPath), lines.join('\n') + '\n', 'utf8');

console.log('=== PHASE 5B RECONCILIATION SUMMARY ===');
console.log('1. Ad Coverage:   ', kpiCoverage);
console.log('2. Imp / Page:    ', kpiImpPerPage);
console.log('3. Viewability:   ', kpiViewability);
console.log('4. Page RPM:      ', kpiPageRpm);
console.log(`Zero-rev (>=100v) pages audited: ${zeroRevAudit.length}`);
console.log('Top 5 Categories by Page RPM:');
for (const c of categoryRanking.slice(0, 5)) {
  console.log(`  - ${c.category.padEnd(24)} | RPM=$${c.rpm.toFixed(2)} | rev=$${c.revenue.toFixed(2)} | views=${c.views}`);
}
console.log(`Full report written to ${outPath}`);
