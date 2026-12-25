import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const redirectsPath = path.join(rootDir, 'public', '_redirects');

const SITE = 'https://toolkitgen.com';
const MAX_TITLE_LEN = 60;
const MAX_IMAGE_BYTES = 200 * 1024;
const ALLOWED_NOINDEX_ROUTES = new Set([
  '/404',
  '/thanks',
  '/tool/compute_pressure_monitor',
  '/tool/dark_pattern_simulator',
  '/tool/ig_follower_insights',
  '/tool/iv_drip_rate_tapper',
  '/tool/life_stats_dashboard',
  '/tool/logic_gate_simulator',
  '/tool/nfc_data_ghost_eraser',
  '/tool/voice_controlled_platformer',
]);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function fileToRoute(absPath) {
  const rel = path.relative(distDir, absPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'/index.html'.length);
  if (rel.endsWith('.html')) return '/' + rel.slice(0, -'.html'.length);
  return '/' + rel;
}

function extractLocs(xml) {
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
}

function main() {
  console.log('Running Phase A SEO, Link, Redirect, Sitemap & Asset Gate (qa/linkcheck.mjs)...');
  if (!fs.existsSync(distDir)) {
    console.error('FAILURE: dist/ directory not found. Run astro build first.');
    process.exit(1);
  }

  const allDistFiles = walk(distDir);
  const htmlFiles = allDistFiles.filter((f) => f.endsWith('.html'));
  const validRoutes = new Set(allDistFiles.map(fileToRoute));
  const htmlRouteMap = new Map(htmlFiles.map((f) => [fileToRoute(f), f]));

  const errors = [];

  // 1. Validate public/_redirects: Cloudflare Workers Static Assets compliance + zero broken targets + zero chains
  const redirectRules = new Map();
  const CF_VALID_STATUS = new Set(['200', '301', '302', '303', '307', '308']);
  const CF_SPLAT_RE = /\*/;
  const CF_PLACEHOLDER_RE = /:[A-Za-z]\w*/;
  let cfStaticCount = 0;
  let cfDynamicCount = 0;
  let cfCanCreateStatic = true;

  if (fs.existsSync(redirectsPath)) {
    const lines = fs.readFileSync(redirectsPath, 'utf8').split('\n');
    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) return;
      const parts = line.split(/\s+/);
      if (parts.length < 2 || parts.length > 3) {
        errors.push(`Invalid _redirects token count at line ${idx + 1}: "${line}"`);
        return;
      }
      const [src, dst, status = '302'] = parts;
      if (!src.startsWith('/')) {
        errors.push(`Cloudflare _redirects requires relative source URL starting with "/" at line ${idx + 1}: ${src}`);
      }
      if (!CF_VALID_STATUS.has(status)) {
        errors.push(`Invalid Cloudflare _redirects status code at line ${idx + 1}: got "${status}" (allowed: 200, 301, 302, 303, 307, 308)`);
      }
      if (redirectRules.has(src)) {
        errors.push(`Duplicate _redirects source path at line ${idx + 1}: ${src}`);
      }
      if (cfCanCreateStatic && !CF_SPLAT_RE.test(src) && !CF_PLACEHOLDER_RE.test(src)) {
        cfStaticCount += 1;
      } else {
        cfCanCreateStatic = false;
        cfDynamicCount += 1;
      }
      redirectRules.set(src, { dst, line: idx + 1 });
      if (dst.startsWith('https://') || dst.includes(':splat')) {
        return;
      }
      const cleanDst = dst.split('#')[0].split('?')[0].replace(/\/$/, '') || '/';
      if (!validRoutes.has(cleanDst)) {
        errors.push(`Broken redirect target at _redirects:${idx + 1}: ${src} -> ${dst}`);
      }
    });
    if (cfStaticCount > 2000) {
      errors.push(`Cloudflare _redirects static rule limit (2000) exceeded: ${cfStaticCount}`);
    }
    if (cfDynamicCount > 100) {
      errors.push(`Cloudflare _redirects dynamic rule limit (100) exceeded: ${cfDynamicCount} (move all exact static rules above the first * or :placeholder rule)`);
    }
    for (const [src, info] of redirectRules.entries()) {
      const cleanDst = info.dst.split('#')[0].split('?')[0];
      if (redirectRules.has(cleanDst)) {
        errors.push(`Redirect chain at _redirects:${info.line}: ${src} -> ${info.dst} -> ${redirectRules.get(cleanDst).dst}`);
      }
    }
  }

  // 2. Inspect every built HTML page
  const indexableRoutes = new Set();
  for (const [route, absFile] of htmlRouteMap.entries()) {
    // Skip third-party domain ownership verification token files (disallowed in robots.txt)
    if (route.startsWith('/mywot') || route.startsWith('/google')) {
      continue;
    }

    const html = fs.readFileSync(absFile, 'utf8');
    const isNoindex = /<meta\s+name=["']robots["'][^>]*noindex/i.test(html);

    if (isNoindex) {
      if (!ALLOWED_NOINDEX_ROUTES.has(route) && !route.startsWith('/preset/mcp_config_converter/')) {
        errors.push(`Unexpected noindex on route: ${route}`);
      }
    } else {
      indexableRoutes.add(route);
    }

    // Canonical check (must point to self and never to a redirect)
    const canonMatch = html.match(/<link\s+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    if (!isNoindex) {
      if (!canonMatch) {
        errors.push(`Missing canonical tag on ${route}`);
      } else {
        const expected = route === '/' ? SITE : `${SITE}${route}`;
        if (canonMatch[1] !== expected) {
          errors.push(`Canonical mismatch on ${route}: got ${canonMatch[1]}, expected ${expected}`);
        }
        const canonPath = new URL(canonMatch[1]).pathname;
        if (redirectRules.has(canonPath)) {
          errors.push(`Canonical points to redirect on ${route}: ${canonMatch[1]}`);
        }
      }
    }

    // Title length <= 60 chars on indexable pages
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    if (!isNoindex && titleMatch) {
      const decodedTitle = titleMatch[1]
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"');
      if (decodedTitle.length > MAX_TITLE_LEN) {
        errors.push(`Title > ${MAX_TITLE_LEN} chars (${decodedTitle.length}) on ${route}: "${decodedTitle}"`);
      }
    }

    // dateModified in JSON-LD on every indexable page
    if (!isNoindex) {
      const ldMatches = Array.from(html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi));
      const hasDateModified = ldMatches.some((m) => m[1].includes('"dateModified"'));
      if (!hasDateModified) {
        errors.push(`Missing JSON-LD dateModified on ${route}`);
      }
    }

    // Local image src check (<img src="/...">)
    for (const m of html.matchAll(/<img\b[^>]*\bsrc=["'](\/[^"'#?]+)(?:[?#][^"']*)?["']/gi)) {
      const imgRel = m[1].slice(1);
      if (!fs.existsSync(path.join(distDir, imgRel))) {
        errors.push(`Broken local image on ${route}: ${m[1]}`);
      }
    }

    // Internal links check (<a href="/...">)
    for (const m of html.matchAll(/<a\b[^>]*\bhref=["'](\/[^"'#?]*)(?:[?#][^"']*)?["']/gi)) {
      const rawTarget = m[1];
      const cleanTarget = rawTarget.replace(/\/$/, '') || '/';
      if (cleanTarget.startsWith('/assets/') || cleanTarget.startsWith('/_astro/')) {
        const assetFile = path.join(distDir, cleanTarget.slice(1));
        if (!fs.existsSync(assetFile)) {
          errors.push(`Broken asset link on ${route}: ${rawTarget}`);
        }
        continue;
      }
      if (!validRoutes.has(cleanTarget)) {
        errors.push(`Broken internal link on ${route}: ${rawTarget}`);
      } else if (redirectRules.has(cleanTarget)) {
        errors.push(`Internal link points to redirect on ${route}: ${rawTarget} -> ${redirectRules.get(cleanTarget).dst}`);
      }
    }
  }

  // 3. Validate sitemaps: single index, zero duplicates across child sitemaps, all 200 + indexable
  const sitemapIndexFile = path.join(distDir, 'sitemap-index.xml');
  if (!fs.existsSync(sitemapIndexFile)) {
    errors.push('Missing dist/sitemap-index.xml');
  } else {
    if (fs.existsSync(path.join(distDir, 'sitemap.xml'))) {
      errors.push('Duplicate dist/sitemap.xml exists alongside dist/sitemap-index.xml');
    }
    const childUrls = extractLocs(fs.readFileSync(sitemapIndexFile, 'utf8'));
    const seenSitemapUrls = new Map();
    for (const smUrl of childUrls) {
      const smName = path.basename(new URL(smUrl).pathname);
      const smFile = path.join(distDir, smName);
      if (!fs.existsSync(smFile)) {
        errors.push(`Sitemap index references missing file: ${smName}`);
        continue;
      }
      const locs = extractLocs(fs.readFileSync(smFile, 'utf8'));
      for (const loc of locs) {
        if (seenSitemapUrls.has(loc)) {
          errors.push(`Duplicate sitemap URL ${loc} in both ${seenSitemapUrls.get(loc)} and ${smName}`);
        } else {
          seenSitemapUrls.set(loc, smName);
        }
        const pathname = new URL(loc).pathname.replace(/\/$/, '') || '/';
        if (!indexableRoutes.has(pathname)) {
          errors.push(`Sitemap ${smName} includes non-200 or non-indexable URL: ${loc}`);
        }
      }
    }
    console.log(`Verified ${childUrls.length} child sitemaps containing ${seenSitemapUrls.size} unique canonical URLs.`);
  }

  // 4. Image size gate (no image > 200 KB in dist/assets)
  const imageExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);
  for (const f of walk(path.join(distDir, 'assets'))) {
    const ext = path.extname(f).toLowerCase();
    if (imageExts.has(ext)) {
      const size = fs.statSync(f).size;
      if (size > MAX_IMAGE_BYTES) {
        errors.push(`Image > 200KB (${Math.round(size / 1024)}KB): ${path.relative(rootDir, f)}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`FAILURE: qa/linkcheck.mjs found ${errors.length} issue(s):`);
    for (const err of errors.slice(0, 50)) {
      console.error(`  - ${err}`);
    }
    if (errors.length > 50) {
      console.error(`  ... and ${errors.length - 50} more.`);
    }
    process.exit(1);
  }

  console.log(
    `qa/linkcheck.mjs PASSED: ${htmlRouteMap.size} HTML pages, ${indexableRoutes.size} indexable pages, ${redirectRules.size} single-hop redirects, 0 broken links, 0 duplicate sitemap URLs, 0 oversized images.`
  );
}

main();
