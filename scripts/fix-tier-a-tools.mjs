import fs from 'node:fs';
import path from 'node:path';

const TOOLS_DIR = path.join(process.cwd(), 'src/content/tools');

function loadTool(slug) {
  const p = path.join(TOOLS_DIR, `${slug}.json`);
  return { path: p, data: JSON.parse(fs.readFileSync(p, 'utf8')) };
}

function saveTool(item) {
  fs.writeFileSync(item.path, JSON.stringify(item.data, null, 2) + '\n');
  console.log(`Updated ${item.data.id}`);
}

function addAriaLabel(html, idOrSnippet, label) {
  const esc = idOrSnippet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(<(?:input|select)[^>]*${esc}[^>]*?)(\\/?>)`, 'i');
  return html.replace(re, (m, pre, end) => {
    if (/aria-label=/i.test(pre)) return m;
    return `${pre} aria-label="${label}"${end}`;
  });
}

function guardFullscreenCalls(script) {
  return script
    .replace(
      /document\.documentElement\.requestFullscreen\(\)/g,
      'document.documentElement.requestFullscreen?.().catch?.(() => {})'
    )
    .replace(
      /document\.exitFullscreen\(\)/g,
      '(document.fullscreenElement && document.exitFullscreen?.().catch?.(() => {}))'
    );
}

// 1. visual_acuity_snellen
{
  const item = loadTool('visual_acuity_snellen');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  // Fix YMYL phrasing & invisible slider styling & aria-labels
  html = html.replace(
    'To render medically accurate letters, we must calculate your screen\'s',
    'To render geometrically scaled optotype letters, we must calculate your screen\'s'
  );
  html = html.replace(
    'Clinical Snellen\n                                Chart',
    'Calibrated Snellen\n                                Chart'
  );
  html = html.replace(
    'Analyze Prescription',
    'View Acuity Summary'
  );
  html = html.replace(
    'Clinical Log',
    'Session Acuity Log'
  );
  html = html.replace(
    '<input type="range" id="cal-slider" min="150" max="800" value="350" oninput="updateCardSize()">',
    '<input type="range" id="cal-slider" min="150" max="800" value="350" oninput="updateCardSize()" class="w-full h-2.5 bg-slate-200 rounded-lg accent-teal-600 cursor-pointer" aria-label="Credit card width calibration slider">'
  );
  html = addAriaLabel(html, 'id="distance-select"', 'Viewing distance');
  html = addAriaLabel(html, 'id="custom-distance"', 'Custom viewing distance in meters');
  html = addAriaLabel(html, 'id="eye-select"', 'Eye tested');
  html = addAriaLabel(html, 'id="chart-select"', 'Optotype chart style');
  html = addAriaLabel(html, 'id="duo-select"', 'Duochrome color background mode');
  html = addAriaLabel(html, 'id="contrast-select"', 'Optotype contrast level');
  html = addAriaLabel(html, 'id="mirror-select"', 'Mirror mode');

  // Add Recalibrate button next to Shuffle if not already present
  if (!html.includes('onclick="recalibrateCard()"')) {
    html = html.replace(
      '<button onclick="randomizeChart()"',
      '<button onclick="recalibrateCard()" class="bg-slate-100 text-slate-700 border border-slate-200 font-black py-3 px-5 rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-200 transition shrink-0">Recalibrate</button>\n                                    <button onclick="randomizeChart()"'
    );
  }

  // Restore clean non-diagnostic Acuity Summary Modal (#rx-modal) inside toolHtml
  if (!html.includes('id="rx-modal"')) {
    const modalHtml = `
<div id="rx-modal" class="hidden fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="rx-modal-title">
  <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
    <div class="flex items-center justify-between border-b border-slate-100 pb-4">
      <div>
        <h3 id="rx-modal-title" class="text-xl font-black text-slate-900">Informational Acuity Summary</h3>
        <p class="text-xs text-slate-500 mt-0.5">Self-recorded optotype thresholds (not a clinical prescription)</p>
      </div>
      <button type="button" onclick="closeRxModal()" aria-label="Close summary modal" class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs">Close</button>
    </div>
    <div id="rx-results-container" class="space-y-3"></div>
    <p class="text-[11px] leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
      <strong>Screening Notice:</strong> Screen acuity thresholds cannot determine eyeglass prescriptions or diagnose refractive error. Schedule a comprehensive exam with a licensed optometrist or ophthalmologist for clinical testing.
    </p>
  </div>
</div>`;
    html = html.replace(/<\/section>\s*$/, `${modalHtml}\n</section>`);
  }

  // Replace analyzePrescription() with safe, non-diagnostic Snellen/Metric/LogMAR summary
  js = js.replace(
    /function analyzePrescription\(\) \{[\s\S]*?function closeRxModal\(\) \{[\s\S]*?\n\s*\}/,
    `function analyzePrescription() {
            const modal = document.getElementById('rx-modal');
            const container = document.getElementById('rx-results-container');
            if (!modal || !container) return;
            container.innerHTML = '';

            if (!examResults.OU && !examResults.OD && !examResults.OS) {
                container.innerHTML = '<div class="p-6 bg-slate-100 rounded-2xl text-center text-slate-600 text-sm font-semibold">No acuity rows logged yet. Click the smallest readable row on the chart to log your threshold first.</div>';
                modal.classList.remove('hidden');
                return;
            }

            ['OD', 'OS', 'OU'].forEach(eye => {
                if (examResults[eye]) {
                    const denom = Number(examResults[eye]);
                    const metricDenom = ((denom / 20) * 6).toFixed(1).replace(/\\.0$/, '');
                    const logMar = Math.log10(denom / 20).toFixed(2);
                    const summaryNote = denom <= 20
                        ? 'Resolved the 20/20 (6/6) standard reference angular threshold at your calibrated distance.'
                        : 'Smallest logged line is larger than the 20/20 reference threshold. Recheck calibration/lighting or bring these notes to an optometrist.';
                    const color = denom <= 20 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800';
                    const eyeTitle = eye === 'OD' ? 'Right Eye (OD)' : (eye === 'OS' ? 'Left Eye (OS)' : 'Both Eyes (OU)');

                    container.innerHTML += \`
                        <div class="p-4 rounded-2xl border \${color} space-y-2">
                            <div class="flex justify-between items-center">
                                <h4 class="font-black text-sm uppercase tracking-wide">\${eyeTitle}</h4>
                                <span class="font-mono font-bold text-base">20/\${denom} • 6/\${metricDenom}</span>
                            </div>
                            <div class="text-xs font-mono text-slate-600">Equivalent LogMAR: \${Number(logMar) >= 0 ? '+' : ''}\${logMar}</div>
                            <p class="text-xs leading-relaxed opacity-90">\${summaryNote}</p>
                        </div>
                    \`;
                }
            });

            modal.classList.remove('hidden');
        }

        function closeRxModal() {
            const modal = document.getElementById('rx-modal');
            if (modal) modal.classList.add('hidden');
        }

        function recalibrateCard() {
            document.getElementById('calibration-step')?.classList.remove('hidden');
            document.getElementById('test-controls')?.classList.add('hidden');
            document.getElementById('chart-view')?.classList.add('hidden');
            document.getElementById('session-log')?.classList.add('hidden');
            updateCardSize();
        }`
  );

  // Guard finishCalibration() and all missing optional gamification/tutorial/exam-overlay/confetti DOM references
  js = js.replace(
    /function finishCalibration\(\) \{[\s\S]*?\n\s*\}/,
    `function finishCalibration() {
            const cardBox = document.getElementById('card-box');
            const sliderVal = parseInt(document.getElementById('cal-slider')?.value || '350', 10);
            const pixelWidth = parseInt(cardBox?.style.width || '', 10) || sliderVal || 350;
            pixelsPerMm = pixelWidth / CARD_WIDTH_MM;
            document.getElementById('calibration-step')?.classList.add('hidden');
            document.getElementById('gamification-header')?.classList.remove('hidden');
            document.getElementById('test-controls')?.classList.remove('hidden');
            document.getElementById('chart-view')?.classList.remove('hidden');
            document.getElementById('session-log')?.classList.remove('hidden');
            renderChart();
            const cardEl = document.querySelector('.tool-card');
            if (cardEl) window.scrollTo({ top: Math.max(0, cardEl.offsetTop - 50), behavior: 'smooth' });
        }`
  );

  // Null-guard optional stripped elements in visual_acuity_snellen toolScript
  js = js
    .replace(/document\.getElementById\('gamification-header'\)\./g, "document.getElementById('gamification-header')?.")
    .replace(/document\.getElementById\('exam-overlay'\)\./g, "document.getElementById('exam-overlay')?.")
    .replace(/document\.getElementById\('xp-bar'\)\.style/g, "if (document.getElementById('xp-bar')) document.getElementById('xp-bar').style")
    .replace(/document\.getElementById\('xp-text'\)\.innerText/g, "if (document.getElementById('xp-text')) document.getElementById('xp-text').innerText")
    .replace(/document\.getElementById\('level-display'\)\.innerText/g, "if (document.getElementById('level-display')) document.getElementById('level-display').innerText")
    .replace(/document\.getElementById\('tutorial-card'\)\./g, "document.getElementById('tutorial-card')?.")
    .replace(/document\.getElementById\('tour-title'\)\.innerText/g, "if (document.getElementById('tour-title')) document.getElementById('tour-title').innerText")
    .replace(/document\.getElementById\('tour-desc'\)\.innerText/g, "if (document.getElementById('tour-desc')) document.getElementById('tour-desc').innerText")
    .replace(/document\.getElementById\('tour-step'\)\.innerText/g, "if (document.getElementById('tour-step')) document.getElementById('tour-step').innerText");

  // Guard triggerConfetti if #confetti doesn't exist
  js = js.replace(
    /const canvas = document\.getElementById\('confetti'\);\s*const ctx = canvas\.getContext\('2d'\);/,
    "const canvas = document.getElementById('confetti'); if (!canvas) return; const ctx = canvas.getContext('2d');"
  );

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 2. astigmatism_fan_chart
{
  const item = loadTool('astigmatism_fan_chart');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="thickness-slider"', 'Radial line thickness');
  html = addAriaLabel(html, 'id="confidence-slider"', 'Perceived line contrast confidence');
  html = addAriaLabel(html, 'oninput="updateBlurIntensity(this.value)"', 'Astigmatism blur simulation intensity');

  // Guard #blur-filter-val, #tutorial-dimmer, #hint-container
  js = js
    .replace(
      /const filter = document\.getElementById\('blur-filter-val'\);/,
      "const filter = document.getElementById('blur-filter-val'); if (!filter) return;"
    )
    .replace(
      /const dimmer = document\.getElementById\('tutorial-dimmer'\);/g,
      "const dimmer = document.getElementById('tutorial-dimmer'); if (!dimmer) return;"
    )
    .replace(
      /const container = document\.getElementById\('hint-container'\);/,
      "const container = document.getElementById('hint-container'); if (!container) return;"
    );

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 3. oled_burnin_protector
{
  const item = loadTool('oled_burnin_protector');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="ire-slider"', 'Grayscale IRE luminance percentage');
  if (!html.includes('id="test-overlay"')) {
    html += '\n<div id="test-overlay" onclick="handleOverlayClick()"><div id="overlay-hint">Tap to Cycle • ESC to Exit</div></div>';
  }
  js = guardFullscreenCalls(js);

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 4. oled_burn_in_fixer
{
  const item = loadTool('oled_burn_in_fixer');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="duration"', 'Scrubber session duration in minutes');
  if (!html.includes('id="scrubber-overlay"')) {
    html += '\n<div id="scrubber-overlay" onclick="stopScrubber()"><canvas id="noise-canvas"></canvas><div id="scrubber-hud">Time Remaining: <span id="time-left">00:00</span> • Tap to Stop</div></div>';
  }
  js = guardFullscreenCalls(js);

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 5. dead_pixel_check
{
  const item = loadTool('dead_pixel_check');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  if (!html.includes('id="diagnostic-layer"')) {
    html += `
<div id="diagnostic-layer" onclick="nextColor()">
  <div id="test-hud">
    <span id="color-name" class="font-black uppercase tracking-widest">White</span>
    <span class="text-slate-300 text-[10px] font-bold uppercase border-l border-slate-500 pl-4 ml-2">Click to Cycle • ESC to Exit</span>
  </div>
  <div id="fixer-overlay" class="hidden absolute inset-0 flex items-center justify-center pointer-events-none">
    <div class="bg-black/80 text-white p-6 rounded-xl text-center">
      <h3 class="font-bold text-red-500 animate-pulse" id="fixer-active">FIXER ACTIVE</h3>
      <p class="text-xs">Rapid strobing in progress.</p>
    </div>
  </div>
</div>
<div id="completion-modal" class="fixed inset-0 z-[10000] hidden items-center justify-center bg-black/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
    <div class="text-center">
      <h3 class="text-2xl font-black text-slate-900 mb-2" id="diagnostic-complete">Diagnostic Complete</h3>
      <p class="text-slate-500 text-sm mb-6">You cycled through the full primary spectrum. Did you spot any stuck or dead pixels?</p>
      <div class="flex gap-3 justify-center">
        <button type="button" onclick="closeModal()" class="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition text-sm">Close</button>
        <button type="button" onclick="closeModal(); startTest();" class="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm">Restart Test</button>
      </div>
    </div>
  </div>
</div>`;
  }
  js = guardFullscreenCalls(js);

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 6. dead_pixel_strobe
{
  const item = loadTool('dead_pixel_strobe');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="strobe-speed"', 'Strobe frequency speed');
  html = addAriaLabel(html, 'id="box-size"', 'Strobe patch size in pixels');
  html = addAriaLabel(html, 'id="audio-toggle"', 'Enable audio feedback tones');
  if (!html.includes('id="full-screen-layer"')) {
    html += '\n<div id="full-screen-layer" onclick="exitFullScreen()"></div>\n<div id="strobe-box"></div>';
  }
  js = guardFullscreenCalls(js);

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 7. monitor_backlight_bleed
{
  const item = loadTool('monitor_backlight_bleed');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  if (!html.includes('id="test-overlay"')) {
    html += '\n<div id="test-overlay" onclick="toggleHud()"><div id="local-dimming-box"></div><div id="overlay-hud">Tap to Toggle HUD • ESC to Exit</div></div>';
  }
  js = guardFullscreenCalls(js);

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 8. haptic_rhythm_designer
{
  const item = loadTool('haptic_rhythm_designer');
  let js = item.data.toolScript;

  js = js
    .replace(
      /document\.getElementById\('spec-vib-api'\)\.innerHTML\s*=/g,
      "if (document.getElementById('spec-vib-api')) document.getElementById('spec-vib-api').innerHTML ="
    )
    .replace(
      /document\.getElementById\('spec-gamepad-api'\)\.innerHTML\s*=/g,
      "if (document.getElementById('spec-gamepad-api')) document.getElementById('spec-gamepad-api').innerHTML ="
    )
    .replace(
      /deviceStatus\.innerHTML\s*=/g,
      'if (deviceStatus) deviceStatus.innerHTML ='
    )
    .replace(
      /deviceStatus\.innerText\s*=/g,
      'if (deviceStatus) deviceStatus.innerText ='
    );

  item.data.toolScript = js;
  saveTool(item);
}

// 9. cpr_metronome_bpm
{
  const item = loadTool('cpr_metronome_bpm');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="practice-toggle"', 'Toggle interactive tap practice mode');
  js = js
    .replace(
      /document\.getElementById\('connection-status'\)\.innerText\s*=/g,
      "if (document.getElementById('connection-status')) document.getElementById('connection-status').innerText ="
    )
    .replace(
      /document\.getElementById\('tutorial-overlay'\)\./g,
      "document.getElementById('tutorial-overlay')?."
    )
    .replace(
      /document\.getElementById\('tut-title'\)\.innerText\s*=/g,
      "if (document.getElementById('tut-title')) document.getElementById('tut-title').innerText ="
    )
    .replace(
      /document\.getElementById\('tut-desc'\)\.innerText\s*=/g,
      "if (document.getElementById('tut-desc')) document.getElementById('tut-desc').innerText ="
    )
    .replace(
      /document\.getElementById\('tut-step'\)\.innerText\s*=/g,
      "if (document.getElementById('tut-step')) document.getElementById('tut-step').innerText ="
    )
    .replace(
      /const spotlight = document\.getElementById\('tutorial-spotlight'\);\s*const card = document\.getElementById\('tutorial-card'\);/,
      "const spotlight = document.getElementById('tutorial-spotlight'); const card = document.getElementById('tutorial-card'); if (!spotlight || !card) return;"
    );

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 10. pupillary_distance_cam
{
  const item = loadTool('pupillary_distance_cam');
  let html = item.data.toolHtml;
  let js = item.data.toolScript;

  html = addAriaLabel(html, 'id="lang-selector"', 'Interface language');
  html = addAriaLabel(html, 'id="distance-slider"', 'Reading distance for near PD conversion');
  // Define safe changeLanguage handler if missing so inline onchange never throws ReferenceError
  if (!/function\s+changeLanguage\b|window\.changeLanguage\s*=/.test(js)) {
    js = `function changeLanguage(lang) { try { document.documentElement.setAttribute('data-pd-lang', lang || 'en'); } catch (e) {} }\n` + js;
  }

  item.data.toolHtml = html;
  item.data.toolScript = js;
  saveTool(item);
}

// 11. ble_rssi_meter
{
  const item = loadTool('ble_rssi_meter');
  let js = item.data.toolScript;

  js = js
    .replace(/document\.getElementById\('tour-overlay'\)\./g, "document.getElementById('tour-overlay')?.")
    .replace(
      /const tooltip = document\.getElementById\('tour-tooltip'\);/,
      "const tooltip = document.getElementById('tour-tooltip'); if (!tooltip) return;"
    )
    .replace(/document\.getElementById\('tour-title'\)\.innerText\s*=/g, "if (document.getElementById('tour-title')) document.getElementById('tour-title').innerText =")
    .replace(/document\.getElementById\('tour-desc'\)\.innerText\s*=/g, "if (document.getElementById('tour-desc')) document.getElementById('tour-desc').innerText =")
    .replace(/document\.getElementById\('tour-step-count'\)\.innerText\s*=/g, "if (document.getElementById('tour-step-count')) document.getElementById('tour-step-count').innerText =")
    .replace(/document\.getElementById\('tour-tooltip'\)\./g, "document.getElementById('tour-tooltip')?.");

  item.data.toolScript = js;
  saveTool(item);
}

// 12. monitor_refresh_tester
{
  const item = loadTool('monitor_refresh_tester');
  let js = item.data.toolScript;

  js = js
    .replace(/document\.getElementById\('side-hz'\)\.innerText\s*=/g, "if (document.getElementById('side-hz')) document.getElementById('side-hz').innerText =")
    .replace(/document\.getElementById\('side-vsync'\)\.innerText\s*=/g, "if (document.getElementById('side-vsync')) document.getElementById('side-vsync').innerText =");

  item.data.toolScript = js;
  saveTool(item);
}

// 13. gamepad_snapback_diagnostic
{
  const item = loadTool('gamepad_snapback_diagnostic');
  let js = item.data.toolScript;

  js = js
    .replace(/document\.getElementById\('timestamp-disp'\)\.innerText\s*=/g, "if (document.getElementById('timestamp-disp')) document.getElementById('timestamp-disp').innerText =")
    .replace(/document\.getElementById\('poll-rate-disp'\)\.innerText\s*=/g, "if (document.getElementById('poll-rate-disp')) document.getElementById('poll-rate-disp').innerText =")
    .replace(/deviceStatus\.innerText\s*=/g, 'if (deviceStatus) deviceStatus.innerText =')
    .replace(/deviceStatus\.innerHTML\s*=/g, 'if (deviceStatus) deviceStatus.innerHTML =')
    .replace(/gamepadIdShort\.innerText\s*=/g, 'if (gamepadIdShort) gamepadIdShort.innerText =');

  item.data.toolScript = js;
  saveTool(item);
}

// 14. near_vision_jaeger_chart
{
  const item = loadTool('near_vision_jaeger_chart');
  item.data.toolHtml = addAriaLabel(item.data.toolHtml, 'id="jg-slider"', 'Reference card width calibration slider');
  saveTool(item);
}
