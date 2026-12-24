import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const toolsDir = path.join(rootDir, 'src/content/tools');
const recipesDir = path.join(__dirname, 'recipes');

const ISLANDS = {
  amsler_grid_macular: 'src/tools/amsler_grid_macular',
  docker_compose_linter: 'src/tools/docker_compose_linter',
  airdrop_web_universal: 'src/tools/airdrop_web_universal',
};

const HARDWARE_APIS = new Set([
  'camera', 'microphone', 'bluetooth', 'nfc', 'webgpu', 'gamepad', 'vibration',
  'deviceMotion', 'serial', 'usb', 'webhid', 'geolocation',
]);

const ACTION_WORDS = /(run|start|begin|calculate|compute|generate|test|scan|measure|analy|detect|play|launch|mix|convert|record|check|evaluate|build|simulate|render|draw|submit|decode|encode|export|create|lint|validate|parse|format|solve|compare|find|pick|roll|show|preview|reveal|results)\b/i;
const NEGATIVE_WORDS = /(reset|clear|copy|share|download|stop|cancel|close|dismiss|help|faq|privacy|settings|fullscreen|toggle|bookmark|support|remove|delete|back|undo|redo|upload|tab|hide|tutorial|night|overlay)\b/i;

function collectSource(dir) {
  if (!fs.existsSync(dir)) return '';
  let out = '';
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out += collectSource(full);
    else if (/\.(tsx?|jsx?|astro|html)$/.test(entry.name)) out += '\n' + fs.readFileSync(full, 'utf8');
  }
  return out;
}

function textOf(tag) {
  return tag.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buttonsFrom(html) {
  const out = [];
  const re = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  let match;
  while ((match = re.exec(html))) {
    const attrs = match[1];
    const id = attrs.match(/\bid\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const onclick = attrs.match(/\bonclick\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const text = textOf(match[2]).slice(0, 80);
    if (!id && !onclick && !text) continue;
    out.push({ id, onclick, text });
  }
  return out;
}

function inputsFrom(html) {
  const out = [];
  const re = /<input\b([^>]*)>/gi;
  let match;
  while ((match = re.exec(html))) {
    const attrs = match[1];
    const id = attrs.match(/\bid\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    if (!id) continue;
    const type = (attrs.match(/\btype\s*=\s*(["'])([\s\S]*?)\1/i)?.[2] || 'text').toLowerCase();
    const value = attrs.match(/\bvalue\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const min = attrs.match(/\bmin\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const max = attrs.match(/\bmax\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const placeholder = attrs.match(/\bplaceholder\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const onchange = attrs.match(/\bonchange\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const accept = attrs.match(/\baccept\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    out.push({ id, type, value, min, max, placeholder, onchange, accept });
  }
  return out;
}

function textareasFrom(html) {
  const out = [];
  const re = /<textarea\b([^>]*)>/gi;
  let match;
  while ((match = re.exec(html))) {
    const id = match[1].match(/\bid\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    if (id) out.push({ id });
  }
  return out;
}

function selectsFrom(html) {
  const out = [];
  const re = /<select\b([^>]*)>([\s\S]*?)<\/select>/gi;
  let match;
  while ((match = re.exec(html))) {
    const id = match[1].match(/\bid\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    const options = [...match[2].matchAll(/<option\b[^>]*value\s*=\s*(["'])([\s\S]*?)\1/gi)].map((m) => m[2]);
    if (id && options.length) out.push({ id, options });
  }
  return out;
}

function outputFrom(html) {
  const ids = [...html.matchAll(/\bid\s*=\s*(["'])([\s\S]*?)\1/gi)].map((m) => m[2]);
  const canvas = ids.find((id) => /canvas|chart|graph|plot|preview|viewer/i.test(id));
  const preferred = ids.filter((id) =>
    /(result|output|readout|score|total|answer|value|status|bpm|rate|calc|metric|verdict|level|amount|summary)/i.test(id) &&
    !/(input|slider|range|toggle|btn|button|tab|select|label|title|desc|help|modal|container|section|card|box)/i.test(id)
  );
  if (preferred.length) return `#${preferred[0]}`;
  if (canvas) return `#${canvas}`;
  return null;
}

function selectorFor(button) {
  if (button.id) return `#${button.id}`;
  if (button.onclick) return `button[onclick="${button.onclick.replace(/"/g, '\\"')}"]`;
  const clean = (button.text || '').replace(/"/g, '\\"').slice(0, 40).trim();
  if (clean) return `button:has-text("${clean}")`;
  return null;
}

function pickButton(buttons, html) {
  const scored = buttons
    .map((b) => {
      const label = `${b.text} ${b.id || ''} ${b.onclick || ''}`;
      let score = 0;
      if (ACTION_WORDS.test(label)) score += 3;
      if (NEGATIVE_WORDS.test(label)) score -= 5;
      if (b.id) score += 1;
      if (b.onclick) score += 1;
      if (b.onclick && /file-input|upload|loadLocalImage|handleFile|loadDemo/.test(b.onclick)) score -= 4;
      return { ...b, score };
    })
    .sort((a, b) => b.score - a.score);
  return scored.find((b) => b.score > 0) || null;
}

function numericSample(input) {
  const min = input.min != null ? Number(input.min) : NaN;
  const max = input.max != null ? Number(input.max) : NaN;
  if (Number.isFinite(min) && Number.isFinite(max)) return String(Math.round((min + max) / 2));
  if (Number.isFinite(min)) return String(min + 10);
  if (Number.isFinite(max)) return String(Math.max(0, Math.round(max / 2)));
  return '10';
}

function fillStep(input) {
  if (input.type === 'file') return { type: 'file', selector: `#${input.id}` };
  if (input.type === 'checkbox') return { type: 'check', selector: `#${input.id}` };
  if (input.type === 'color') return { type: 'fill', selector: `#${input.id}`, value: '#3366cc' };
  if (input.type === 'range' || input.type === 'number') {
    return { type: 'fill', selector: `#${input.id}`, value: numericSample(input) };
  }
  if (input.type === 'date') return { type: 'fill', selector: `#${input.id}`, value: '2026-01-15' };
  if (input.type === 'time') return { type: 'fill', selector: `#${input.id}`, value: '12:30' };
  return { type: 'fill', selector: `#${input.id}`, value: 'sample 123' };
}

function fileProcessesImmediately(input, script) {
  if (!input.onchange) return false;
  const fn = input.onchange.match(/([A-Za-z0-9_$]+)\s*\(/)?.[1];
  if (!fn) return false;
  if (/upload|image|photo|scan|analy|detect|process|preview|import/i.test(fn)) return true;
  if (/select|buffer|store|choose|pick/i.test(fn)) return false;
  const start = script.search(new RegExp(`(?:function\\s+${fn}\\b|(?:window\\.)?${fn}\\s*=\\s*(?:async\\s*)?function)`));
  if (start < 0) return false;
  const body = script.slice(start, start + 2500);
  return /FileReader|createImageBitmap|new Image|URL\.createObjectURL|analy|process|scan|detect|model|predict|decode|readAs|arrayBuffer|\.text\(\)|drawImage|exif/i.test(body);
}


const CUSTOM_STEPS = {
  astigmatism_fan_chart: [
    { type: 'click', selector: '#fanChart', text: 'Select a fan line' },
  ],
};

function buildSteps(html, script, output, slug) {
  const buttons = buttonsFrom(html);
  const inputs = inputsFrom(html);
  const textareas = textareasFrom(html);
  const selects = selectsFrom(html);
  const button = pickButton(buttons, html);
  const steps = [...(CUSTOM_STEPS[slug] || [])];

  const fileInputs = inputs.filter((i) => i.type === 'file');
  const processingFile = fileInputs.find((i) => fileProcessesImmediately(i, script));
  const fileInput = processingFile || fileInputs[0];
  const fills = inputs.filter((i) => i.type !== 'file' && i.type !== 'hidden');
  const text = textareas[0];
  const select = selects[0];

  const buttonIsFileProxy =
    button?.onclick && /file-input|upload|loadLocalImage|handleFile|\.click\(\)/.test(button.onclick);

  if (processingFile) {
    steps.push({ type: 'file', selector: `#${processingFile.id}`, accept: processingFile.accept || '' });
  } else if (buttonIsFileProxy && fileInput) {
    steps.push({ type: 'file', selector: `#${fileInput.id}`, accept: fileInput.accept || '' });
  } else {
    if (fileInput && !button) steps.push({ type: 'file', selector: `#${fileInput.id}`, accept: fileInput.accept || '' });
    if (text) steps.push({ type: 'fill', selector: `#${text.id}`, value: 'sample 123' });
    for (const input of fills.slice(0, 2)) steps.push(fillStep(input));
    if (select) steps.push({ type: 'select', selector: `#${select.id}`, value: select.options[1] || select.options[0] });
    if (fileInput && button) steps.push({ type: 'file', selector: `#${fileInput.id}`, accept: fileInput.accept || '' });
    if (button) steps.push({ type: 'click', selector: selectorFor(button), text: button.text });
  }

  if (!steps.length) return { steps, status: 'UNKNOWN', note: 'No inferable primary control in toolHtml/island source.' };
  if (steps.some((s) => s.type === 'click' && !s.selector)) {
    return { steps, status: 'UNKNOWN', note: 'Primary button has no stable selector.' };
  }
  return { steps, status: 'READY', note: '' };
}

function buildRecipe(tool) {
  const islandDir = ISLANDS[tool.id] ? path.join(rootDir, ISLANDS[tool.id]) : null;
  const islandSource = islandDir ? collectSource(islandDir) : '';
  const html = [tool.toolHtml || '', islandSource].join('\n');
  const script = [tool.toolScript || '', islandSource].join('\n');
  const output = outputFrom(html);
  const { steps, status, note } = buildSteps(html, script, output, tool.id);
  const sourceHardware = /getUserMedia|mediaDevices|navigator\.bluetooth|navigator\.serial|navigator\.usb|getGamepads|DeviceMotionEvent|DeviceOrientationEvent|navigator\.geolocation|NDEFReader|navigator\.gpu|\.requestDevice\(|\.requestPort\(/i.test(html + '\n' + script);
  const hardware = (tool.browserApis || []).some((api) => HARDWARE_APIS.has(api)) || sourceHardware;

  return {
    slug: tool.id,
    tier: tool.tier,
    status,
    hardware,
    browserApis: tool.browserApis || [],
    steps,
    output,
    waitMs: steps.some((s) => s.type === 'file') ? 2500 : hardware ? 1500 : 900,
    note,
  };
}

fs.mkdirSync(recipesDir, { recursive: true });
const tools = fs
  .readdirSync(toolsDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(toolsDir, f), 'utf8')));

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
const tierMap = Object.fromEntries(manifest.tools.map((t) => [t.slug, t]));

const recipes = tools.map((tool) => buildRecipe({ ...tool, tier: tierMap[tool.id]?.tier || 'C' }));

for (const recipe of recipes) {
  fs.writeFileSync(
    path.join(recipesDir, `${recipe.slug}.ts`),
    `export default ${JSON.stringify(recipe, null, 2)} as const;\n`
  );
}
fs.writeFileSync(path.join(recipesDir, 'index.json'), JSON.stringify(recipes, null, 2) + '\n');

const stats = recipes.reduce((acc, r) => {
  acc[r.status] = (acc[r.status] || 0) + 1;
  if (r.hardware) acc.hardware = (acc.hardware || 0) + 1;
  if (r.output) acc.withOutput = (acc.withOutput || 0) + 1;
  if (r.steps.length > 1) acc.multiStep = (acc.multiStep || 0) + 1;
  return acc;
}, {});

console.log(`Recipes written: ${recipes.length}`);
console.log(stats);
console.log('UNKNOWN:', recipes.filter((r) => r.status === 'UNKNOWN').map((r) => r.slug).join(', '));
