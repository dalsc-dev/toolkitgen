import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function main() {
  console.log('Running External Reference & Zero-.html-Link Gate (scripts/check-external-refs.mjs)...');
  const htmlFiles = walk(distDir);
  const errors = [];
  let checkedRefSections = 0;
  let checkedRefLinks = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(distDir, file);
    const html = fs.readFileSync(file, 'utf8');

    // 1. Verify zero internal .html links in dist
    for (const m of html.matchAll(/<a\b[^>]*\bhref=["'](\/[^"'#?]*\.html)(?:[?#][^"']*)?["']/gi)) {
      errors.push(`Internal .html link in ${rel}: ${m[1]}`);
    }

    // 2. Verify every link inside #tool-technical-references uses https:// + rel="noopener noreferrer"
    const secMatch = html.match(/<section\b[^>]*id=["']tool-technical-references["'][^>]*>([\s\S]*?)<\/section>/i);
    if (secMatch) {
      checkedRefSections += 1;
      const body = secMatch[1];
      for (const aMatch of body.matchAll(/<a\b([^>]*)>/gi)) {
        checkedRefLinks += 1;
        const attrs = aMatch[1];
        const hrefM = attrs.match(/\bhref=["']([^"']+)["']/i);
        const relM = attrs.match(/\brel=["']([^"']+)["']/i);
        if (!hrefM || !hrefM[1].startsWith('https://')) {
          errors.push(`Non-HTTPS external reference in ${rel}: ${hrefM ? hrefM[1] : 'missing href'}`);
        } else {
          try {
            new URL(hrefM[1]);
          } catch {
            errors.push(`Invalid external reference URL in ${rel}: ${hrefM[1]}`);
          }
        }
        const relVal = (relM ? relM[1] : '').toLowerCase();
        if (!relVal.includes('noopener') || !relVal.includes('noreferrer')) {
          errors.push(`Missing rel="noopener noreferrer" in ${rel}: ${hrefM ? hrefM[1] : ''}`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error(`FAILURE: check-external-refs.mjs found ${errors.length} issue(s):`);
    for (const e of errors.slice(0, 30)) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(
    `check-external-refs.mjs PASSED: ${checkedRefSections} reference sections, ${checkedRefLinks} HTTPS rel="noopener noreferrer" links, 0 internal .html links across ${htmlFiles.length} HTML pages.`
  );
}

main();
