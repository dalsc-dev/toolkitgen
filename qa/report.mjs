import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resultsDir = path.join(__dirname, 'results');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));

const batchFiles = fs.readdirSync(resultsDir).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
const rows = [];
const batchMtime = Math.max(...batchFiles.map((f) => fs.statSync(path.join(resultsDir, f)).mtimeMs));

for (const file of batchFiles) {
  rows.push(...JSON.parse(fs.readFileSync(path.join(resultsDir, file), 'utf8')));
}

const bySlug = new Map(rows.map((r) => [r.slug, r]));
for (const file of fs.readdirSync(resultsDir)) {
  if (!/^slug-.+\.json$/.test(file)) continue;
  const full = path.join(resultsDir, file);
  if (fs.statSync(full).mtimeMs <= batchMtime) continue;
  for (const result of JSON.parse(fs.readFileSync(full, 'utf8'))) bySlug.set(result.slug, result);
}

const order = ['WORKING', 'WORKING_NEEDS_HARDWARE', 'DEGRADED', 'UNKNOWN', 'BROKEN'];
const summary = Object.fromEntries(order.map((s) => [s, 0]));
const reasonCounts = {};
const axeCounts = {};
let axeNodes = 0;

function viewReasons(result) {
  const reasons = new Set();
  for (const view of [result.mobile, result.desktop]) {
    if (!view) continue;
    const axe = view.axe || {};
    if (axe.serious || axe.critical) {
      reasons.add('axe');
      for (const v of axe.violations || []) {
        axeCounts[v.id] = (axeCounts[v.id] || 0) + (v.nodes || 0);
        axeNodes += v.nodes || 0;
      }
    }
    if (view.layout?.overflow) reasons.add('overflow');
    if (view.consoleErrors?.length || view.pageErrors?.length) reasons.add('console');
    if (view.failedRequests?.length) reasons.add('external');
    const interaction = view.interaction || {};
    if (interaction.attempted && !interaction.ok) reasons.add('interact-fail');
    if (interaction.attempted && !interaction.changed) reasons.add('unchanged');
  }
  return [...reasons].sort();
}

for (const tool of manifest.tools) {
  const result = bySlug.get(tool.slug);
  if (!result) continue;
  summary[result.status] = (summary[result.status] || 0) + 1;
  const reasons = viewReasons(result);
  for (const reason of reasons) reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
  result._reasons = reasons;
}

const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const csvLines = ['slug,status,tier,hardware,reasons,mobile_lcp_ms,mobile_cls,mobile_axe_serious,mobile_axe_critical,mobile_axe_nodes,interaction_ok,interaction_changed'];
for (const tool of manifest.tools) {
  const result = bySlug.get(tool.slug);
  if (!result) continue;
  const mobile = result.mobile || {};
  const interaction = mobile.interaction || {};
  const axe = mobile.axe || {};
  const axeNodesForView = (axe.violations || []).reduce((sum, v) => sum + (v.nodes || 0), 0);
  csvLines.push([
    result.slug,
    result.status,
    result.tier,
    result.hardware,
    result._reasons.join('|'),
    mobile.perf?.lcp ?? '',
    mobile.perf?.cls ?? '',
    axe.serious ?? '',
    axe.critical ?? '',
    axeNodesForView,
    interaction.ok ?? '',
    interaction.changed ?? '',
  ].map(csvEscape).join(','));
}

const lines = [];
lines.push('# Toolkit Gen QA Report', '');
lines.push(`Generated: ${new Date().toISOString()}`, '');
lines.push('## Summary', '');
lines.push(`- Tools: **${summary.WORKING + summary.WORKING_NEEDS_HARDWARE + summary.DEGRADED + summary.UNKNOWN + summary.BROKEN}**`);
for (const status of order) lines.push(`- ${status}: **${summary[status] || 0}**`);
lines.push(`- Axe serious/critical nodes: **${axeNodes}**`, '');
lines.push('## Degraded Reasons', '');
for (const [reason, count] of Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])) {
  lines.push(`- ${reason}: **${count}** tools`);
}
if (Object.keys(axeCounts).length) {
  lines.push('', '## Axe Rules', '');
  for (const [rule, count] of Object.entries(axeCounts).sort((a, b) => b[1] - a[1])) {
    lines.push(`- ${rule}: **${count}** nodes`);
  }
}
lines.push('', '## Remaining Degraded Tools', '');
for (const tool of manifest.tools) {
  const result = bySlug.get(tool.slug);
  if (!result || result.status !== 'DEGRADED') continue;
  lines.push(`- \`${result.slug}\` — ${result._reasons.join(', ')}`);
}
lines.push('', '## All Tools', '');
lines.push('| Tool | Status | Reasons | Axe nodes | Interaction |');
lines.push('| --- | --- | --- | --- | --- |');
for (const tool of manifest.tools) {
  const result = bySlug.get(tool.slug);
  if (!result) continue;
  const mobile = result.mobile || {};
  const interaction = mobile.interaction || {};
  const axe = mobile.axe || {};
  const nodes = (axe.violations || []).reduce((sum, v) => sum + (v.nodes || 0), 0);
  lines.push(`| \`${result.slug}\` | ${result.status} | ${result._reasons.join(', ') || '-'} | ${nodes} | ${interaction.attempted ? (interaction.ok ? (interaction.changed ? 'changed' : 'unchanged') : 'failed') : 'n/a'} |`);
}

fs.writeFileSync(path.join(__dirname, 'report.csv'), csvLines.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'report.md'), lines.join('\n') + '\n');
console.log(`Wrote qa/report.md and qa/report.csv for ${bySlug.size} tools`);
console.log(summary);
