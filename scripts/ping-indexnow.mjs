import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const statePath = path.join(rootDir, 'growth', 'indexnow-state.json');

const HOST = 'toolkitgen.com';
const KEY = '4675079345370949indexnowkey2026';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const BATCH_SIZE = 500;

function extractLocs(xml) {
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
}

function urlToDistHtml(urlStr) {
  const u = new URL(urlStr);
  const p = u.pathname.replace(/\/$/, '');
  if (!p) return path.join(distDir, 'index.html');
  const fileCandidate = path.join(distDir, `${p.slice(1)}.html`);
  if (fs.existsSync(fileCandidate)) return fileCandidate;
  const dirCandidate = path.join(distDir, p.slice(1), 'index.html');
  if (fs.existsSync(dirCandidate)) return dirCandidate;
  return null;
}

function hashFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return 'missing';
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 16);
}

async function pingIndexNow() {
  const dryRun = process.argv.includes('--dry-run');
  const forceAll = process.argv.includes('--all');
  console.log(`Running IndexNow Post-Deploy Submitter (${dryRun ? 'DRY RUN' : 'LIVE'})...`);

  const sitemapIndexFile = path.join(distDir, 'sitemap-index.xml');
  if (!fs.existsSync(sitemapIndexFile)) {
    console.error('dist/sitemap-index.xml not found. Run `npm run build` first.');
    process.exit(1);
  }

  const childSitemaps = extractLocs(fs.readFileSync(sitemapIndexFile, 'utf8'));
  const allUrls = new Set();
  for (const smUrl of childSitemaps) {
    const fileName = path.basename(new URL(smUrl).pathname);
    const localFile = path.join(distDir, fileName);
    if (!fs.existsSync(localFile)) continue;
    for (const loc of extractLocs(fs.readFileSync(localFile, 'utf8'))) {
      allUrls.add(loc);
    }
  }

  let prevState = { submitted: {} };
  if (fs.existsSync(statePath)) {
    try {
      prevState = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    } catch {
      prevState = { submitted: {} };
    }
  }

  const currentHashes = {};
  const changedUrls = [];
  for (const url of Array.from(allUrls).sort()) {
    const h = hashFile(urlToDistHtml(url));
    currentHashes[url] = h;
    if (forceAll || prevState.submitted?.[url] !== h) {
      changedUrls.push(url);
    }
  }

  console.log(`Total canonical sitemap URLs: ${allUrls.size}; changed/new URLs: ${changedUrls.length}`);

  if (changedUrls.length === 0) {
    console.log('All canonical URLs are already up to date with IndexNow.');
    return;
  }

  if (dryRun) {
    console.log('Dry-run sample URLs:', changedUrls.slice(0, 10));
    return;
  }

  let allSucceeded = true;
  for (let i = 0; i < changedUrls.length; i += BATCH_SIZE) {
    const batch = changedUrls.slice(i, i + BATCH_SIZE);
    const payload = {
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: batch,
    };
    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });
      console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} URLs) -> HTTP ${res.status}`);
      if (res.status < 200 || res.status >= 300) {
        allSucceeded = false;
      }
    } catch (err) {
      console.log(`IndexNow request failed (offline or sandbox): ${err.message}`);
      allSucceeded = false;
    }
  }

  if (allSucceeded) {
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(
      statePath,
      JSON.stringify({ lastSubmittedAt: new Date().toISOString(), submitted: currentHashes }, null, 2)
    );
    console.log(`Updated ${path.relative(rootDir, statePath)} (${allUrls.size} URLs tracked).`);
  }
}

pingIndexNow();
