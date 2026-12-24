import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const toolsDir = path.join(rootDir, 'src/content/tools');
const outDir = __dirname;

export const TIER_A = [
  'airdrop_web_universal',
  'breathing_coherence_trainer',
  'bulk_certificate_generator',
  'flow_state_dashboard',
  'keyboard_chatter_detector',
  'mouse_dpi_deviation_analyzer',
  'password_strength_visual_analyzer',
  'prompt_template_builder',
  'ssd_speed_benchmark',
  'webcam_hardware_fps_test',
  'webgpu_compute_flops_benchmark',
  'wiki_speed_racer',
  'docker_compose_linter',
  'amsler_grid_macular',
  'black_scholes_heatmap',
  'voice_pitch_monitor',
  'sqlite_wasm_explorer',
  'cpr_metronome_bpm',
  'seizure_flash_check',
  'iv_drip_rate_tapper',
];

const ISLANDS = {
  amsler_grid_macular: 'src/tools/amsler_grid_macular',
  docker_compose_linter: 'src/tools/docker_compose_linter',
  airdrop_web_universal: 'src/tools/airdrop_web_universal',
};

const API_PATTERNS = {
  camera: /getUserMedia\s*\([^)]*video|getVideoTracks|srcObject\s*=|video:\s*true|MediaStreamTrack/i,
  microphone: /getUserMedia\s*\([^)]*audio|getAudioTracks|audio:\s*true|mediaDevices\.getUserMedia/i,
  audioContext: /AudioContext|webkitAudioContext|OfflineAudioContext/i,
  bluetooth: /navigator\.bluetooth|\.bluetooth\.requestDevice|requestDevice\s*\(/i,
  nfc: /NDEFReader|navigator\.nfc/i,
  webgpu: /navigator\.gpu|requestAdapter\s*\(|GPUDevice/i,
  webgl: /getContext\s*\(\s*['"]webgl2?['"]/i,
  gamepad: /getGamepads\s*\(|gamepadconnected/i,
  vibration: /navigator\.vibrate\s*\(/i,
  deviceMotion: /DeviceMotionEvent|DeviceOrientationEvent|addEventListener\s*\(\s*['"]devicemotion['"]/i,
  clipboard: /navigator\.clipboard|ClipboardItem/i,
  fileSystem: /showOpenFilePicker|showSaveFilePicker|showDirectoryPicker|navigator\.storage|getDirectory\s*\(/i,
  notifications: /Notification\.requestPermission|new Notification\s*\(/i,
  geolocation: /navigator\.geolocation|getCurrentPosition\s*\(|watchPosition\s*\(/i,
  serial: /navigator\.serial|\.serial\.requestPort/i,
  usb: /navigator\.usb/i,
  webhid: /navigator\.hid/i,
  webSocket: /new WebSocket\s*\(/i,
  worker: /new Worker\s*\(/i,
  canvas: /<canvas|getContext\s*\(\s*['"]2d['"]/i,
};

const CATEGORY_HUB = (category) =>
  String(category || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function stripHtml(value) {
  return String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(tool) {
  const chunks = [
    stripHtml(tool.articleHtml),
    stripHtml(tool.quickAnswer),
    ...(tool.features || []).map((x) => String(x)),
    ...(tool.howTo || []).flatMap((x) => [x.name, x.text]),
    ...(tool.faq || []).flatMap((x) => [x.q, x.a]),
  ];
  return chunks.join(' ').match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length || 0;
}

function collectIslandSource(dir) {
  if (!fs.existsSync(dir)) return '';
  let out = '';
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out += collectIslandSource(full);
    else if (/\.(tsx?|jsx?|astro|html|css)$/.test(entry.name)) out += fs.readFileSync(full, 'utf8');
  }
  return out;
}

function detectApis(source) {
  return Object.entries(API_PATTERNS)
    .filter(([, regex]) => regex.test(source))
    .map(([name]) => name)
    .sort();
}

function assignTier(tool, apis, words) {
  if (TIER_A.includes(tool.id)) return 'A';
  const hardware = apis.some((a) =>
    ['camera', 'microphone', 'audioContext', 'bluetooth', 'nfc', 'webgpu', 'gamepad', 'deviceMotion', 'serial', 'usb', 'webhid'].includes(a)
  );
  const safety = ['Vision / Optometry', 'Wellness / Biofeedback', 'Health & Biometrics'].includes(tool.category);
  const canonical = [
    'Audio / Sound',
    'Display / Screen',
    'Hardware / Diagnostics',
    'Vision / Optometry',
    'Wellness / Biofeedback',
    'Gaming / Input',
    'Developer / Data',
    'Crypto / Security',
  ].includes(tool.category);
  if (hardware || safety || words >= 1200 || canonical) return 'B';
  return 'C';
}

const tools = fs
  .readdirSync(toolsDir)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => {
    const fullPath = path.join(toolsDir, file);
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const islandDir = ISLANDS[data.id]
      ? path.join(rootDir, ISLANDS[data.id])
      : null;
    const source = [
      data.toolHtml || '',
      data.toolScript || '',
      islandDir ? collectIslandSource(islandDir) : '',
    ].join('\n');
    const apis = detectApis(source);
    const words = wordCount(data);
    const externalScripts = Array.isArray(data.externalScripts) ? data.externalScripts : [];
    return {
      slug: data.id,
      title: data.name || data.title || data.id,
      seoTitle: data.title || '',
      category: data.category || '',
      categoryHub: CATEGORY_HUB(data.category),
      file: path.relative(rootDir, fullPath),
      tier: assignTier(data, apis, words),
      render: islandDir ? 'preact-island' : 'json-html',
      browserApis: apis,
      needsNetwork: externalScripts.length > 0,
      externalScripts,
      wordCount: words,
      featured: Boolean(data.featured),
      medicalOrSafety:
        ['Vision / Optometry', 'Wellness / Biofeedback', 'Health / Biometrics'].includes(data.category) ||
        /seizure|flicker|cpr|iv_drip|audiogram|hearing|heart|pupil|amsler|tinnitus|blood|apnea/i.test(data.id),
      relatedCount: Array.isArray(data.related) ? data.related.length : 0,
      dateModified: data.dateModified || '',
      route: `/tool/${data.id}`,
      hubRoute: `/category/${CATEGORY_HUB(data.category)}`,
      sitemap: true,
      searchIndexed: true,
    };
  });

const tierCounts = tools.reduce((acc, tool) => {
  acc[tool.tier] = (acc[tool.tier] || 0) + 1;
  return acc;
}, {});

const categoryCounts = tools.reduce((acc, tool) => {
  acc[tool.category] = (acc[tool.category] || 0) + 1;
  return acc;
}, {});

const manifest = {
  generatedAt: new Date().toISOString(),
  site: 'https://toolkitgen.com',
  totalTools: tools.length,
  tierCounts,
  categoryCounts,
  apiCounts: tools.reduce((acc, tool) => {
    for (const api of tool.browserApis) acc[api] = (acc[api] || 0) + 1;
    return acc;
  }, {}),
  tools,
};

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`Manifest written: ${tools.length} tools`);
console.log('Tiers:', tierCounts);
console.log(
  'Network-dependent:',
  tools.filter((t) => t.needsNetwork).length,
  '| Hardware/permission:',
  tools.filter((t) => t.browserApis.some((a) => !['canvas', 'clipboard', 'webSocket', 'worker'].includes(a))).length
);
