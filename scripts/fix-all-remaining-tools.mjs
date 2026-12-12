import fs from 'node:fs';
import path from 'node:path';

const TOOLS_DIR = path.join(process.cwd(), 'src/content/tools');
const files = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.json')).sort();

// Hidden read-only status/sidebar compatibility elements stripped during migration
const HIDDEN_STATUS_SINK_MAP = {
  spatial_audio_seal_tester: ['status-dot', 'status-text'],
  webgpu_vram_thermal_check: ['gpu-status-indicator', 'gpu-status-text'],
  device_motion_logger: ['scan-status', 'poll-rate', 'sensor-light', 'sensor-text'],
  game_ping_stability_test: ['packets-sent', 'region-disp'],
  nfc_data_ghost_eraser: ['api-status-text', 'api-dot'],
  web_serial_terminal: ['side-status'],
  ai_face_age_scanner: ['faceapi-status', 'tracking-status', 'points-val'],
  ig_follower_insights: ['engine-state-text', 'engine-state-indicator'],
  jwt_debugger_offline: ['side-size', 'side-alg'],
  blue_light_visualizer: ['perm-warning'],
  keyboard_chatter_detector: ['status-dot', 'status-text'],
  mouse_dpi_deviation_analyzer: ['aside-engine-status'],
  sensor_dust_visualizer: ['health-score-display', 'health-score-text', 'sidebar-health-widget'],
  ssd_speed_benchmark: ['quota-total-val', 'quota-free-val', 'api-status-badge', 'engine-status-val'],
  touchpad_gesture_heatmap: ['rate-display', 'pointer-type-display'],
  usb_c_pd_negotiator_sniffer: ['serial-indicator', 'serial-text'],
  web_bluetooth_scan: ['signal-pulse'],
  webgpu_compute_flops_benchmark: ['aside-adapter-status'],
  mandi_chest_lucky_picker: ['count-val', 'status-val'],
  black_scholes_heatmap: ['dynamic-tip'],
};

// YMYL tools needing visible non-diagnostic informational disclaimer in articleHtml
const YMYL_DISCLAIMER_SLUGS = new Set([
  'blue_light_visualizer',
  'color_blindness_sim',
  'eye_dominance_test',
  'iv_drip_rate_tapper',
  'pwm_flicker_eye_health_scanner',
]);

const YMYL_BANNER_VISION = `<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">\n  <strong>Informational Screening Notice:</strong> This browser utility is for educational self-checks and visual awareness only. It is not a medical or clinical diagnosis and does not replace a comprehensive eye examination by a licensed optometrist or ophthalmologist.\n</div>\n\n`;
const YMYL_BANNER_WELLNESS = `<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">\n  <strong>Educational Reference Notice:</strong> This browser calculator is for educational study and training reference only. It is not a certified medical device and is not intended to diagnose, treat, or replace clinical supervision or institutional dosing protocols.\n</div>\n\n`;

function humanizeId(raw, fallback) {
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/^(ft|har|cap|zfs|jg|pd|rx|cal|btn|sel|chk|input|inp|opt)-?/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim();
  if (!cleaned) return fallback;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function fixAccessibilityInToolHtml(html, toolName) {
  // Collect all <label for="..."> IDs already present
  const labeledIds = new Set([...html.matchAll(/<label[^>]*\bfor=["']([^"']+)["']/gi)].map((m) => m[1]));

  // 1. Ensure every <input> (except hidden/button/submit/reset) has an accessible name
  html = html.replace(/<input\b([^>]*?)(\/?)>/gi, (full, attrs, selfClose) => {
    if (/\btype=["'](hidden|button|submit|reset)["']/i.test(attrs)) return full;
    if (/\b(aria-label|aria-labelledby|title)=/i.test(attrs)) return full;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    if (idMatch && labeledIds.has(idMatch[1])) return full;
    const phMatch = attrs.match(/\bplaceholder=["']([^"']+)["']/i);
    const nameMatch = attrs.match(/\bname=["']([^"']+)["']/i);
    const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
    const label = phMatch
      ? phMatch[1].replace(/"/g, '').slice(0, 80)
      : humanizeId(idMatch?.[1] || nameMatch?.[1], `${toolName} ${typeMatch?.[1] || 'input'}`);
    return `<input${attrs} aria-label="${label}"${selfClose}>`;
  });

  // 2. Ensure every <select> has an accessible name
  html = html.replace(/<select\b([^>]*?)>/gi, (full, attrs) => {
    if (/\b(aria-label|aria-labelledby|title)=/i.test(attrs)) return full;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    if (idMatch && labeledIds.has(idMatch[1])) return full;
    const nameMatch = attrs.match(/\bname=["']([^"']+)["']/i);
    const label = humanizeId(idMatch?.[1] || nameMatch?.[1], `${toolName} option selector`);
    return `<select${attrs} aria-label="${label}">`;
  });

  // 3. Ensure every <textarea> has an accessible name
  html = html.replace(/<textarea\b([^>]*?)>/gi, (full, attrs) => {
    if (/\b(aria-label|aria-labelledby|title)=/i.test(attrs)) return full;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    if (idMatch && labeledIds.has(idMatch[1])) return full;
    const phMatch = attrs.match(/\bplaceholder=["']([^"']+)["']/i);
    const label = phMatch
      ? phMatch[1].replace(/"/g, '').slice(0, 80)
      : humanizeId(idMatch?.[1], `${toolName} text input`);
    return `<textarea${attrs} aria-label="${label}">`;
  });

  // 4. Ensure icon-only <button> elements (no text inside after stripping tags) have aria-label
  html = html.replace(/<button\b([^>]*?)>([\s\S]*?)<\/button>/gi, (full, attrs, inner) => {
    if (/\b(aria-label|aria-labelledby|title)=/i.test(attrs)) return full;
    const textOnly = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (textOnly.length > 0) return full;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    const onclickMatch = attrs.match(/\bonclick=["']([a-zA-Z0-9_]+)/i);
    const label = humanizeId(idMatch?.[1] || onclickMatch?.[1], `${toolName} action button`);
    return `<button${attrs} aria-label="${label}">${inner}</button>`;
  });

  // 5. Remove prohibited aria-label on plain non-interactive <div>/<p>/<span> without role (fixes mandi_chest_lucky_picker)
  html = html.replace(/<(div|span|p)\b([^>]*?)\s+aria-label=["'][^"']*["']([^>]*?)>/gi, (full, tag, before, after) => {
    if (/\brole=/i.test(before + after)) return full;
    return `<${tag}${before}${after}>`;
  });

  return html;
}

let updatedCount = 0;

for (const file of files) {
  const p = path.join(TOOLS_DIR, file);
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const slug = d.id;
  const origHtml = d.toolHtml || '';
  const origScript = d.toolScript || '';
  const origArticle = d.articleHtml || '';

  let html = origHtml;
  let js = origScript;
  let article = origArticle;

  // 1. Strip duplicate id="tool-app-stage" inside toolHtml (ToolLayout.astro already owns #tool-app-stage)
  if (/id=["']tool-app-stage["']/.test(html)) {
    html = html.replace(/\s*id=["']tool-app-stage["']/g, ' data-tool-inner-stage="true"');
  }

  // 2. Restore functional stripped overlays & modals
  if (slug === 'stroboscope_tachometer' && !html.includes('id="strobe-overlay"')) {
    html += '\n<div id="strobe-overlay" onclick="toggleStrobe()"></div>';
  }
  if (slug === 'mandi_chest_lucky_picker' && !html.includes('id="winner-modal"')) {
    html += `
<div id="winner-modal" class="fixed inset-0 bg-amber-950/80 backdrop-blur-md z-50 hidden flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 w-full h-full">
  <div class="receipt-card w-full max-w-sm transform scale-95 transition-transform duration-300 mx-auto text-center" id="receipt-content">
    <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-gradient-to-br from-amber-300 to-amber-600 rounded-full flex items-center justify-center border-4 border-amber-100 shadow-lg text-white">
      <svg class="w-12 h-12" id="modal-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
    </div>
    <p class="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">Selected Winner</p>
    <h3 id="winner-name" class="text-2xl font-black text-slate-900 mb-1">Winner</h3>
    <p id="winner-role" class="text-xs font-semibold text-slate-500 mb-4">Official Draw Result</p>
    <div class="flex justify-between text-[11px] font-mono text-slate-400 border-t border-b border-slate-100 py-2 mb-5">
      <span id="receipt-date"></span>
      <span id="receipt-time"></span>
    </div>
    <button type="button" onclick="closeModal()" class="w-full py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs uppercase tracking-widest transition">Close</button>
  </div>
</div>`;
  }
  if (slug === 'black_scholes_heatmap' && !html.includes('id="sim-modal"')) {
    html += `
<div id="sim-modal" class="fixed inset-0 z-[9999] hidden items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4" style="display:none">
  <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-100 pb-3">
      <h3 class="text-lg font-black text-slate-900">Scenario Simulation</h3>
      <button type="button" onclick="document.getElementById('sim-modal').style.display='none'" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700">Close</button>
    </div>
    <div id="sim-content" class="text-sm text-slate-700"></div>
  </div>
</div>`;
  }
  if (slug === 'ai_face_age_scanner' && !html.includes('id="share-modal"')) {
    html += `
<div id="share-modal" class="fixed inset-0 z-[9999] hidden items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4" style="display:none">
  <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-center">
    <h3 class="text-lg font-black text-slate-900">Snapshot Preview</h3>
    <img id="share-image" alt="Analysis snapshot preview" class="w-full rounded-2xl border border-slate-200" />
    <button type="button" onclick="closeShareModal()" class="px-5 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl">Close</button>
  </div>
</div>`;
  }

  // 3. Add hidden read-only compatibility sink for stripped sidebar status elements
  if (HIDDEN_STATUS_SINK_MAP[slug]) {
    const missingForSink = HIDDEN_STATUS_SINK_MAP[slug].filter((id) => !html.includes(`id="${id}"`) && !html.includes(`id='${id}'`));
    if (missingForSink.length > 0) {
      const spans = missingForSink.map((id) => `<span id="${id}"></span>`).join('');
      html += `\n<div class="hidden" aria-hidden="true">${spans}</div>`;
    }
  }

  // 4. Null-guard stripped tutorial/tour overlays so they never crash on click or load
  if (slug === 'device_motion_logger') {
    js = js
      .replace(/setTimeout\(\(\) => document\.getElementById\('tour-overlay'\)\.style\.opacity = '1', 10\);/g, "setTimeout(() => { const _to = document.getElementById('tour-overlay'); if (_to) _to.style.opacity = '1'; }, 10);")
      .replace(/document\.getElementById\('tour-overlay'\)\.style\.(\w+)\s*=\s*([^;]+);/g, "{ const _to = document.getElementById('tour-overlay'); if (_to) _to.style.$1 = $2; }");
  }
  if (slug === 'web_serial_terminal') {
    js = js.replace(/document\.getElementById\('tour-overlay'\)\.style\.(\w+)\s*=\s*([^;]+);/g, "{ const _to = document.getElementById('tour-overlay'); if (_to) _to.style.$1 = $2; }");
  }
  if (slug === 'mic_latency_loopback') {
    js = js
      .replace(
        /const tooltip = document\.getElementById\('tutorial-tooltip'\);/,
        "const tooltip = document.getElementById('tutorial-tooltip'); if (!tooltip) return;"
      )
      .replace(/document\.getElementById\('tut-title'\)\.innerText/g, "if (document.getElementById('tut-title')) document.getElementById('tut-title').innerText")
      .replace(/document\.getElementById\('tut-text'\)\.innerText/g, "if (document.getElementById('tut-text')) document.getElementById('tut-text').innerText")
      .replace(/document\.getElementById\('tut-step'\)\.innerText/g, "if (document.getElementById('tut-step')) document.getElementById('tut-step').innerText")
      .replace(/document\.getElementById\('tutorial-tooltip'\)\./g, "document.getElementById('tutorial-tooltip')?.");
  }
  if (slug === 'black_scholes_heatmap') {
    js = js
      .replace(/document\.getElementById\('tour-layer'\)\./g, "document.getElementById('tour-layer')?.")
      .replace(
        /const layer = document\.getElementById\('tour-layer'\);/,
        "const layer = document.getElementById('tour-layer'); if (!layer) return;"
      );
  }

  // 5. Fix uncaught promise rejections on camera / clipboard calls
  if (slug === 'resistor_camera_id') {
    js = js.replace(
      /stream = await navigator\.mediaDevices\.getUserMedia\(\{\s*video: true\s*\}\);/,
      `try { stream = await navigator.mediaDevices.getUserMedia({ video: true }); } catch (camErr) { console.warn('Camera unavailable:', camErr.message); return; }`
    );
  }
  if (slug === 'screen_gpu_capability_report' || slug === 'zfs_raid_calculator') {
    js = js.replace(
      /navigator\.clipboard\.writeText\(([^)]+)\)\.then\(\(\) => \{/g,
      'navigator.clipboard?.writeText($1)?.catch?.(() => {})?.then?.(() => {'
    );
  }

  // Soften console.error for expected hardware-not-found camera/mic catch blocks (keep UI message intact)
  if (/getUserMedia/.test(js)) {
    js = js.replace(/console\.error\(([^)]*(?:Camera|Mic|Microphone|Audio|Hardware|err|error|e)[^)]*)\)/gi, 'console.warn($1)');
  }

  // 6. Accessibility pass across toolHtml (aria-labels for unlabelled inputs/selects/icon buttons)
  html = fixAccessibilityInToolHtml(html, d.name || slug);

  // 7. Add non-diagnostic YMYL notice to the 5 Vision/Wellness tools flagged in policy-flags.csv
  if (YMYL_DISCLAIMER_SLUGS.has(slug) && !/not a (medical|clinical|certified medical)|not intended to diagnose/i.test(article)) {
    const banner = d.category === 'Wellness / Biofeedback' ? YMYL_BANNER_WELLNESS : YMYL_BANNER_VISION;
    article = banner + article;
  }

  // Verify JS syntax for non-module scripts before writing!
  const isModule = /^\s*import\b/m.test(js);
  if (js && !isModule) {
    try {
      new Function(js);
    } catch (e) {
      throw new Error(`JS syntax error introduced in ${slug}: ${e.message}`);
    }
  }

  if (html !== origHtml || js !== origScript || article !== origArticle) {
    d.toolHtml = html;
    d.toolScript = js;
    d.articleHtml = article;
    fs.writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
    updatedCount++;
  }
}

console.log(`Successfully updated ${updatedCount} tool JSON files with 0 syntax errors!`);
