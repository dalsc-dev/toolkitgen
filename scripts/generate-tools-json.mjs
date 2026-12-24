import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const contentToolsDir = path.join(rootDir, 'src', 'content', 'tools');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');

const I18N_SET = new Set([
  'ble_rssi_meter', 'sensor_dust_visualizer', 'resistor_camera_id', 'webcam_heart_rate_ppg',
  'vibration_motor_test', 'stroboscope_tachometer', 'visual_acuity_snellen', 'spatial_audio_seal_tester',
  'gpu_thermal_throttling_test', 'oled_burn_in_fixer', 'oled_burnin_protector', 'flicker_fusion_threshold',
  'mandi_chest_lucky_picker', 'touchpad_gesture_heatmap', 'mic_spectrum_analyzer'
]);
const LANGS = ['es', 'pt', 'de', 'fr', 'ja', 'ko'];

const RAO_SCHEMAS = {
  ble_rssi_meter: {
    presets: ['airpods', 'sony-earbuds', 'fitbit', 'tile', 'ble-beacon'],
    queryParams: { preset: 'string', tx: 'number (dBm @ 1m)', n: 'number (path-loss exponent 2.0-4.0)' },
    inputSchema: { rssi: { type: 'number', unit: 'dBm', range: [-100, -20] }, tx: { type: 'number', default: -59 }, n: { type: 'number', default: 2.5 } },
    outputSchema: { rssiDbm: 'number', estimatedMeters: 'number', proximityZone: 'string' },
    toolkitApiMethods: ['applyPreset(key)', 'calculate({ rssi, tx, n })', 'getState()'],
  },
  resistor_camera_id: {
    presets: ['220-ohm', '330-ohm', '1k-ohm', '4-7k-ohm', '10k-ohm'],
    queryParams: { preset: 'string', mode: '4 | 5', b1: 'integer 0-9', b2: 'integer 0-9', b3: 'integer 0-9', mul: 'number', tol: 'number' },
    inputSchema: { mode: '4 | 5', b1: '0-9', b2: '0-9', b3: '0-9', mul: 'multiplier', tol: 'tolerance %' },
    outputSchema: { resistance: 'string (Ohms/kOhms/MOhms)', tolerance: 'string' },
    toolkitApiMethods: ['applyPreset(key)', 'calculate({ mode, b1, b2, b3, mul, tol })', 'getState()'],
  },
  llm_vram_calculator: {
    presets: ['llama-16gb', 'llama-24gb', 'qwen-16gb', 'qwen-24gb', 'deepseek-24gb', 'deepseek-mac'],
    queryParams: { preset: 'string', model: 'string', quant: 'fp16|q8_0|q6_k|q5_k_m|q4_k_m|q3_k_s|iq2_xs', context: 'integer tokens', kv: 'fp16|fp8' },
    inputSchema: { model: 'string', quant: 'string', contextTokens: 'integer (2048-131072)', kvPrecision: 'fp16 | fp8' },
    outputSchema: { totalVram: 'string GiB', weightsVram: 'string GiB', kvVram: 'string GiB', macFit: 'string' },
    toolkitApiMethods: ['applyPreset(key)', 'calculate(params)', 'getState()'],
  },
  ppi_viewing_distance_calc: {
    presets: ['24-1080p', '27-1440p', '27-4k', '32-4k', '34-uwqhd'],
    queryParams: { preset: 'string', w: 'integer px', h: 'integer px', d: 'number inches' },
    inputSchema: { widthPx: 'integer', heightPx: 'integer', diagonalInches: 'number' },
    outputSchema: { ppi: 'number', retinaDistanceCm: 'string', dotPitchMm: 'string', recommendedScale: 'string' },
    toolkitApiMethods: ['applyPreset(key)', 'calculate({ w, h, d })', 'getState()'],
  },
  visual_acuity_snellen: {
    presets: [],
    queryParams: { d: 'distance meters (1.5 | 3 | 6)', eye: 'OU | OD | OS' },
    inputSchema: { distanceMeters: 'number', denominator: 'number (10-200)' },
    outputSchema: { snellen: 'string', optotypeHeightMm: 'number', logMAR: 'number' },
    toolkitApiMethods: ['calculate({ distanceMeters, denominator })', 'getState()'],
  },
  screen_pixel_ruler: {
    presets: [],
    queryParams: {},
    inputSchema: { roiDrag: 'pointer delta CSS px', cardCalibrationPx: 'number (85.60 mm ref)' },
    outputSchema: { widthPx: 'string', heightPx: 'string', diagonalPx: 'string', ppi: 'string' },
    toolkitApiMethods: ['getState()'],
  },
  wrist_watch_visualizer: {
    presets: [],
    queryParams: {},
    inputSchema: { caseMm: 'number (36-49)', wristCircumference: 'number' },
    outputSchema: { caseSize: 'string', lugToLug: 'string', wristWidth: 'string', verdict: 'string' },
    toolkitApiMethods: ['calculate({ caseMm })', 'getState()'],
  },
};

console.log('Generating machine-readable tools.json manifest for AI agents...');

if (!fs.existsSync(contentToolsDir)) {
  console.error(`Error: Directory not found at ${contentToolsDir}`);
  process.exit(1);
}

const files = fs.readdirSync(contentToolsDir).filter(f => f.endsWith('.json'));
const tools = [];

for (const file of files) {
  const filePath = path.join(contentToolsDir, file);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const tool = JSON.parse(raw);
    if (tool.noindex) continue;
    const rao = RAO_SCHEMAS[tool.id];
    tools.push({
      id: tool.id,
      name: tool.name,
      title: tool.title,
      description: tool.description,
      category: tool.category,
      url: `https://toolkitgen.com/tool/${tool.id}`,
      supportedLanguages: I18N_SET.has(tool.id) ? ['en', ...LANGS] : ['en'],
      ...(rao ? {
        presets: rao.presets.map((p) => ({
          key: p,
          url: `https://toolkitgen.com/preset/${tool.id}/${p}`,
          queryUrl: `https://toolkitgen.com/tool/${tool.id}?preset=${p}`,
        })),
        queryParams: rao.queryParams,
        inputSchema: rao.inputSchema,
        outputSchema: rao.outputSchema,
        toolkitApiMethods: rao.toolkitApiMethods,
      } : {}),
      tags: Array.isArray(tool.tags) ? tool.tags : [],
      features: Array.isArray(tool.features) ? tool.features : [],
      howTo: Array.isArray(tool.howTo) ? tool.howTo : [],
      faq: Array.isArray(tool.faq) ? tool.faq : [],
      clientSideOnly: true,
      noServerUploads: true,
    });
  } catch (err) {
    console.error(`Error processing ${file}:`, err.message);
  }
}

tools.sort((a, b) => a.id.localeCompare(b.id));

const manifest = {
  $schema: 'https://toolkitgen.com/schemas/tools-v2.json',
  name: 'ToolkitGen Machine-Readable Tools Registry',
  version: '2.1.0',
  description: 'Structured index of client-side web utilities, calculators, programmatic presets, multilingual routes, and window.ToolkitAPI contracts for autonomous LLM agents.',
  homepage: 'https://toolkitgen.com',
  totalTools: tools.length,
  generatedAt: new Date().toISOString(),
  tools,
};

const jsonStr = JSON.stringify(manifest, null, 2);

fs.writeFileSync(path.join(publicDir, 'tools.json'), jsonStr + '\n', 'utf8');
console.log(`Saved public/tools.json (${tools.length} tools registered).`);

if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'tools.json'), jsonStr + '\n', 'utf8');
  console.log('Synchronized tools.json into dist/.');
}
