#!/usr/bin/env node
/**
 * ToolkitGen Autonomous SEO / AEO / GEO & AdSense Revenue Scoring Engine
 * Implements Phase 0 (Cost Control), Phase 1 (Deterministic Math Scoring),
 * Phase 2 (Tier A/B/C/D Classification + Safety Guards), and Parameterized Neon Postgres SQL.
 *
 * Usage:
 *   node scripts/seo-revenue-engine.mjs --catalog-audit
 *   node scripts/seo-revenue-engine.mjs --ga4 ga4_export.csv [--gsc gsc_export.csv] [--sql-out neon_scores.sql]
 */
import fs from 'node:fs';
import path from 'node:path';

const WINDOW_DAYS = 345;
const MAX_REWRITES_PER_RUN = 40;
const COOLDOWN_DAYS = 60;
const TOOLS_DIR = path.resolve(process.cwd(), 'src/content/tools');

const HIGH_INTENT_RE = /vision|optometry|health|biometric|wellness|biofeedback|medical|finance|crypto|security/i;
const MED_INTENT_RE = /developer|data|productivity|utility|system|network|camera|sensor|audio|storage/i;

function intentProxy(category) {
  if (HIGH_INTENT_RE.test(category || '')) return 1.0;
  if (MED_INTENT_RE.test(category || '')) return 0.6;
  return 0.25;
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

function loadCsv(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? '';
    });
    return row;
  });
}

function toNum(v) {
  const cleaned = String(v ?? '').replace(/[$,%\s,]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function extractSlug(pagePath) {
  const m = String(pagePath || '').match(/\/tool\/([a-z0-9_-]+)/i);
  return m ? m[1].toLowerCase() : null;
}

/** Phase 0: Load lightweight metadata only (never bulk-load toolHtml/toolScript into prompts). */
function loadCatalogMetadata() {
  const files = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.json'));
  const map = new Map();
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(path.join(TOOLS_DIR, f), 'utf8'));
    const text = [
      d.quickAnswer || '',
      d.articleHtml || '',
      ...(d.howTo || []).map((s) => `${s.name} ${s.text}`),
      ...(d.faq || []).map((q) => `${q.q} ${q.a}`),
    ]
      .join(' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const wordCount = text ? text.split(' ').length : 0;
    map.set(d.id, {
      slug: d.id,
      category: d.category || 'Uncategorized',
      wordCount,
      updatedAt: d.dateModified || d.datePublished || null,
      optimizedAt: d.optimizedAt || null,
      status: d.status || 'published',
      faqCount: Array.isArray(d.faq) ? d.faq.length : 0,
      howToCount: Array.isArray(d.howTo) ? d.howTo.length : 0,
    });
  }
  return map;
}

function minMaxNorm(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max === min) {
    return values.map(() => 0);
  }
  return values.map((v) => (v - min) / (max - min));
}

function buildParameterizedNeonSql(rows) {
  const lines = [
    '-- Parameterized Neon Postgres DDL + Batched Upsert (Zero SELECT *)',
    'CREATE TABLE IF NOT EXISTS tool_scores (',
    '  slug TEXT PRIMARY KEY,',
    '  category TEXT NOT NULL,',
    '  views INTEGER NOT NULL,',
    '  revenue NUMERIC(12,4) NOT NULL,',
    '  rpm NUMERIC(10,4) NOT NULL,',
    '  engagement_sec NUMERIC(10,2) NOT NULL,',
    '  reach_per_day NUMERIC(10,4) NOT NULL,',
    '  rev_share NUMERIC(8,6) NOT NULL,',
    '  trend NUMERIC(8,4) NOT NULL,',
    '  intent_value NUMERIC(4,2) NOT NULL,',
    '  score NUMERIC(8,6) NOT NULL,',
    '  tier CHAR(1) NOT NULL,',
    '  action TEXT NOT NULL,',
    '  scored_at TIMESTAMPTZ NOT NULL DEFAULT NOW()',
    ');',
    '',
    '-- Use parameterized batches of 10 rows per query via pg / @neondatabase/serverless:',
    '-- INSERT INTO tool_scores (slug, category, views, revenue, rpm, engagement_sec, reach_per_day, rev_share, trend, intent_value, score, tier, action, scored_at)',
    '-- VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW()) ...',
    '-- ON CONFLICT (slug) DO UPDATE SET',
    '--   views = EXCLUDED.views, revenue = EXCLUDED.revenue, rpm = EXCLUDED.rpm,',
    '--   engagement_sec = EXCLUDED.engagement_sec, reach_per_day = EXCLUDED.reach_per_day,',
    '--   rev_share = EXCLUDED.rev_share, trend = EXCLUDED.trend, intent_value = EXCLUDED.intent_value,',
    '--   score = EXCLUDED.score, tier = EXCLUDED.tier, action = EXCLUDED.action, scored_at = NOW();',
  ];

  const batches = [];
  for (let i = 0; i < rows.length; i += 10) {
    batches.push(rows.slice(i, i + 10));
  }
  lines.push(`-- Total rows: ${rows.length} across ${batches.length} batches of <=10`);
  return { sqlTemplate: lines.join('\n'), batches };
}

function runCatalogAudit(catalog) {
  const catStats = {};
  for (const item of catalog.values()) {
    const c = (catStats[item.category] ||= { count: 0, intent: intentProxy(item.category), minWords: Infinity, sumWords: 0 });
    c.count++;
    c.minWords = Math.min(c.minWords, item.wordCount);
    c.sumWords += item.wordCount;
  }
  console.log(`Catalog metadata loaded: ${catalog.size} tools (lightweight scan, no bulk content loaded).`);
  console.log('\nCategory | Tools | Intent Proxy | Avg Words | Min Words');
  console.log('--- | ---: | ---: | ---: | ---:');
  Object.entries(catStats)
    .sort((a, b) => b[1].count - a[1].count)
    .forEach(([cat, s]) => {
      console.log(`${cat} | ${s.count} | ${s.intent.toFixed(2)} | ${Math.round(s.sumWords / s.count)} | ${s.minWords}`);
    });
}

function runScoring(ga4Path, gscPath, sqlOut) {
  const catalog = loadCatalogMetadata();
  const ga4Rows = loadCsv(ga4Path);
  const gscBySlug = new Map();

  if (gscPath) {
    for (const r of loadCsv(gscPath)) {
      const slug = extractSlug(r.page || r['top pages'] || r.url);
      if (!slug) continue;
      const cur = gscBySlug.get(slug) || { clicks: 0, impressions: 0 };
      cur.clicks += toNum(r.clicks);
      cur.impressions += toNum(r.impressions);
      gscBySlug.set(slug, cur);
    }
  }

  const agg = new Map();
  const anomalies = [];

  for (const r of ga4Rows) {
    const slug = extractSlug(r['page path'] || r['page path and screen class'] || r.page || r.path);
    if (!slug) continue;
    const views = toNum(r.views || r['screen page views']);
    const revenue = toNum(r.revenue || r['total revenue'] || r['total ad revenue']);
    const eng = toNum(
      r['average online active user engagement time'] ||
      r['avg engagement time'] ||
      r['average engagement time per active user'] ||
      r.engagement
    );
    const trend = toNum(r.trend || 0);

    if (revenue > 0 && views === 0) {
      anomalies.push(`INCONSISTENT DATA: ${slug} has revenue=${revenue} with views=0 (flagged, excluded from guessing).`);
      continue;
    }
    if (views < 0 || revenue < 0) {
      anomalies.push(`NEGATIVE METRIC: ${slug} has views=${views}, revenue=${revenue} (flagged).`);
      continue;
    }

    const prev = agg.get(slug) || { views: 0, revenue: 0, engWeighted: 0, trend: 0 };
    prev.views += views;
    prev.revenue += revenue;
    prev.engWeighted += eng * Math.max(1, views);
    prev.trend = trend;
    agg.set(slug, prev);
  }

  // Merge catalog slugs so 0-view tools are evaluated too
  const allSlugs = new Set([...catalog.keys(), ...agg.keys()]);
  let totalRevenue = 0;
  for (const v of agg.values()) totalRevenue += v.revenue;

  const records = [];
  for (const slug of allSlugs) {
    const meta = catalog.get(slug);
    const ga = agg.get(slug) || { views: 0, revenue: 0, engWeighted: 0, trend: 0 };
    const gsc = gscBySlug.get(slug) || { clicks: 0, impressions: 0 };
    const engagement = ga.views > 0 ? ga.engWeighted / ga.views : 0;
    const rpm = ga.views > 0 ? (ga.revenue / ga.views) * 1000 : 0;
    const reach = ga.views / WINDOW_DAYS;
    const revShare = totalRevenue > 0 ? ga.revenue / totalRevenue : 0;
    const category = meta ? meta.category : 'Unknown (Not in local catalog)';
    const intentValue = intentProxy(category);

    records.push({
      slug,
      inCatalog: Boolean(meta),
      category,
      wordCount: meta ? meta.wordCount : 0,
      optimizedAt: meta ? meta.optimizedAt : null,
      views: Math.round(ga.views),
      revenue: ga.revenue,
      rpm,
      engagement,
      reach,
      revShare,
      trend: ga.trend,
      intentValue,
      impressions: gsc.impressions,
    });
  }

  const nRev = minMaxNorm(records.map((r) => r.revenue));
  const nRpm = minMaxNorm(records.map((r) => r.rpm));
  const nViews = minMaxNorm(records.map((r) => r.views));
  const nEng = minMaxNorm(records.map((r) => r.engagement));
  const nTrend = minMaxNorm(records.map((r) => r.trend));

  records.forEach((r, i) => {
    r.score =
      0.40 * nRev[i] +
      0.20 * nRpm[i] +
      0.15 * nViews[i] +
      0.10 * nEng[i] +
      0.10 * nTrend[i] +
      0.05 * r.intentValue;
  });

  records.sort((a, b) => b.score - a.score);
  const top20Slugs = new Set(records.slice(0, 20).map((r) => r.slug));

  const nowMs = Date.now();
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  const tierDProposals = [];
  let scheduledRewrites = 0;

  for (const r of records) {
    const cooledDown =
      r.optimizedAt &&
      (nowMs - new Date(r.optimizedAt).getTime()) / 86400000 < COOLDOWN_DAYS &&
      Math.abs(r.trend) < 0.3;

    if (top20Slugs.has(r.slug) || (r.rpm >= 2.0 && r.views >= 300)) {
      r.tier = 'A';
      r.reason = `score=${r.score.toFixed(3)}, views=${r.views}, rpm=$${r.rpm.toFixed(2)}, rev=$${r.revenue.toFixed(2)}`;
      r.action = cooledDown
        ? 'SKIP (optimized within 60d, <30% delta)'
        : scheduledRewrites < MAX_REWRITES_PER_RUN
          ? (scheduledRewrites++, 'SCALE: 1200-1800w deep upgrade + FAQ + HowTo + 2-3 ads')
          : 'DEFER (40-tool run budget reached)';
    } else if ((r.views >= 100 && r.rpm < 1.0) || (r.engagement < 30 && r.views >= 300)) {
      r.tier = 'B';
      r.reason = `views=${r.views}, rpm=$${r.rpm.toFixed(2)}, eng=${r.engagement.toFixed(1)}s`;
      r.action = cooledDown
        ? 'SKIP (optimized within 60d)'
        : scheduledRewrites < MAX_REWRITES_PER_RUN
          ? (scheduledRewrites++, 'IMPROVE: 600-900w upgrade + fix intent & ad placement + FAQ')
          : 'DEFER (40-tool run budget reached)';
    } else if (r.views < 10 && r.revenue === 0 && r.impressions === 0) {
      r.tier = 'D';
      r.reason = `views=${r.views} in ${WINDOW_DAYS}d, rev=$0, gsc_impressions=0`;
      r.action = 'AWAIT APPROVAL: (a) Merge + 301 to nearest stronger sibling, (b) 301 to category hub, or (c) noindex';
      tierDProposals.push(r);
    } else {
      r.tier = 'C';
      r.reason = `views=${r.views}, rev=$${r.revenue.toFixed(2)}, rpm=$${r.rpm.toFixed(2)}`;
      r.action = r.revenue > 0.5 ? 'MAINTAIN (protected rev > $0.50): light meta/FAQ polish, max 1 ad' : 'MAINTAIN: light meta/FAQ polish, max 1 ad';
    }
    counts[r.tier]++;
  }

  if (anomalies.length > 0) {
    console.log('## DATA ANOMALIES FLAGGED');
    anomalies.forEach((a) => console.log(`- ${a}`));
    console.log('');
  }

  console.log('## 1. TOP 30 BIGGEST MOVERS');
  console.log('slug | tier | views | revenue | rpm | engagement_s | score | action');
  console.log('--- | --- | ---: | ---: | ---: | ---: | ---: | ---');
  records.slice(0, 30).forEach((r) => {
    console.log(
      `${r.slug} | ${r.tier} | ${r.views} | $${r.revenue.toFixed(2)} | $${r.rpm.toFixed(2)} | ${r.engagement.toFixed(1)} | ${r.score.toFixed(4)} | ${r.action}`
    );
  });

  console.log('\n## 2. TIER COUNTS & TIER D PROPOSALS (AWAITING APPROVAL)');
  console.log(`Tier A (Scale): ${counts.A} | Tier B (Improve): ${counts.B} | Tier C (Maintain): ${counts.C} | Tier D (Retire): ${counts.D}`);
  console.log('\nslug | tier | reason | action');
  console.log('--- | --- | --- | ---');
  tierDProposals.forEach((r) => {
    console.log(`${r.slug} | D | ${r.reason} | ${r.action}`);
  });

  const { sqlTemplate } = buildParameterizedNeonSql(records);
  if (sqlOut) {
    fs.writeFileSync(sqlOut, sqlTemplate + '\n');
    console.log(`\nParameterized Neon SQL written to ${sqlOut}`);
  }
}

const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : null;
};

if (args.includes('--catalog-audit') || !getArg('--ga4')) {
  runCatalogAudit(loadCatalogMetadata());
  if (!getArg('--ga4')) {
    console.log('\nProvide --ga4 <path/to/ga4.csv> (and optional --gsc <path/to/gsc.csv>) to run Phase 1-2 scoring.');
  }
} else {
  runScoring(getArg('--ga4'), getArg('--gsc'), getArg('--sql-out'));
}
