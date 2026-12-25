import type { PresetConfig } from '@lib/presets';

interface GpPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  guideNote: string;
  rows: Array<{ metric: string; healthy: string; warn: string; fail: string }>;
}

function buildGpPresetArticle(spec: GpPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-semibold text-slate-900">${r.metric}</td>
      <td class="px-5 py-3 font-mono text-emerald-800 font-bold">${r.healthy}</td>
      <td class="px-5 py-3 font-mono text-amber-800">${r.warn}</td>
      <td class="px-5 py-3 font-mono text-rose-800">${r.fail}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${spec.name}: Benchmark Thresholds &amp; Calibration Guide</h2>
  <p>${spec.guideNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} benchmark table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Controller Metric</th>
          <th class="px-5 py-3">Healthy / Tight</th>
          <th class="px-5 py-3">Borderline</th>
          <th class="px-5 py-3">Needs Calibration / Repair</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <p>Also testing mouse polling rate or mobile touchscreens? Pair with <a href="/tool/mouse_polling_rate_hz">Mouse Polling Rate Tester</a>, <a href="/tool/touchscreen_deadzone_ghost_test">Touchscreen Dead-Zone &amp; Ghost Touch Test</a>, and <a href="/tool/gamepad_drift_visualizer">Gamepad Drift Visualizer</a>.</p>
</section>`;
}

const DEFAULT_ROWS = [
  { metric: 'Resting Center Drift', healthy: '<= 3.0%', warn: '3.1% - 7.0%', fail: '> 7.0% offset' },
  { metric: 'Outer-Rim Circularity Error', healthy: '< 5.0% avg', warn: '5.0% - 10.0%', fail: '> 10.0% (square gate)' },
  { metric: 'Return-to-Center Snapback', healthy: '<= 12% overshoot', warn: '12% - 20%', fail: '> 20% false flick' },
  { metric: 'Analog Trigger Range (L2/R2)', healthy: '0.00 to 1.00 smooth', warn: 'Stops at 0.90-0.98', fail: 'Stuck > 0.05 or < 0.85' },
];

const SPECS: GpPresetSpec[] = [
  {
    preset: 'ps5-dualsense-drift-test',
    label: 'PS5 DualSense',
    name: 'PS5 DualSense Circularity, Drift & Trigger Test',
    title: 'PS5 DualSense Circularity & Drift Test | Toolkit Gen',
    description: 'Check PS5 DualSense and DualSense Edge outer-rim circularity %, resting drift, adaptive L2/R2 trigger linearity, and 250-1000 Hz USB polling.',
    quickAnswer: 'Connect your PS5 DualSense over USB-C or Bluetooth to measure outer-rim circularity error (typically 7-9% stock), resting deadzone drift, smooth 0.00-1.00 L2/R2 trigger travel, and USB polling rate via optional WebHID.',
    guideNote: 'Sony DualSense controllers poll at ~250 Hz over USB by default (up to ~500-800 Hz over Bluetooth or 1000 Hz when overclocked on PC). Standard Chromium Gamepad API caps around display refresh or ~250 Hz; use WebHID mode in Chrome/Edge to see raw packet rates.',
    rows: DEFAULT_ROWS,
  },
  {
    preset: 'xbox-controller-trigger-test',
    label: 'Xbox Series Trigger & Stick',
    name: 'Xbox Controller Trigger Linearity & Circularity Test',
    title: 'Xbox Controller Trigger & Stick Test | Toolkit Gen',
    description: 'Test Xbox Series X|S and Elite Series 2 analog LT/RT trigger linearity (0.00-1.00), stick circularity %, and dual-motor rumble locally.',
    quickAnswer: 'Verify Xbox Series X|S and Elite Series 2 LT/RT Hall-effect triggers ramp smoothly from 0.00 to 1.00 without dead spots, check stick circularity %, and test dual-motor rumble directly in your browser.',
    guideNote: 'If an Xbox trigger stops at 0.85 or never returns to 0.00, check physical trigger-lock switches on Elite controllers before assuming a worn spring or magnet.',
    rows: DEFAULT_ROWS,
  },
  {
    preset: 'tmr-hall-effect-circularity-test',
    label: 'TMR / Hall-Effect',
    name: 'TMR & Hall-Effect Joystick Circularity Error Test',
    title: 'TMR & Hall-Effect Circularity Test | Toolkit Gen',
    description: 'Measure outer-rim circularity error % and zero-deadzone resting stability on TMR and Hall-Effect aftermarket or pro controllers.',
    quickAnswer: 'Rotate TMR or Hall-Effect joysticks slowly around the full outer rim to measure radial circularity error across 36 angular sectors. Browser APIs measure physical output behavior and cannot detect internal sensor chemistry directly.',
    guideNote: 'Factory-calibrated TMR and Hall-Effect modules typically achieve 0.5-3.0% circularity error in circular mode, whereas switching a controller firmware to Raw Mode intentionally shows ~10-12% diagonal overshoot.',
    rows: DEFAULT_ROWS,
  },
  {
    preset: 'joycon-stick-drift-check',
    label: 'Switch Joy-Con',
    name: 'Nintendo Switch Joy-Con Drift & Circularity Check',
    title: 'Switch Joy-Con Drift & Circularity Test | Toolkit Gen',
    description: 'Pair Nintendo Switch Joy-Con or Pro Controller via Bluetooth to measure resting stick drift %, outer-rim range, and snapback overshoot.',
    quickAnswer: 'Pair your Nintendo Switch Joy-Con or Pro Controller over Bluetooth to inspect hands-off center drift %, check whether full-tilt axes still reach 1.00 on all 36 rim sectors, and export a PNG warranty report.',
    guideNote: 'Worn Joy-Con carbon pads often fail to return below 5% resting drift or stop reaching 0.90+ on one cardinal direction before full drift sets in.',
    rows: DEFAULT_ROWS,
  },
  {
    preset: '1000hz-controller-polling-test',
    label: '1000Hz WebHID Polling',
    name: '1000Hz–8000Hz Controller Polling Rate Test (WebHID)',
    title: '1000Hz Controller Polling Rate Test | Toolkit Gen',
    description: 'Measure true 500 Hz, 1000 Hz, and 8000 Hz wired controller polling rates and packet jitter using WebHID in Chrome/Edge.',
    quickAnswer: 'Standard browser Gamepad APIs cap polling around ~250 Hz or display refresh. Click Connect WebHID in Chrome/Edge to read raw HID input reports and verify true 500 Hz, 1000 Hz, or higher controller polling rates with jitter.',
    guideNote: 'High-Hz polling requires a wired USB connection or a dedicated 2.4 GHz low-latency dongle; standard Bluetooth Classic typically caps between 125 Hz and 500 Hz with higher packet jitter.',
    rows: [
      { metric: 'Standard Gamepad API', healthy: '125-250 Hz', warn: '60 Hz (frame-locked)', fail: '< 50 Hz stutter' },
      { metric: 'WebHID Wired Pro Controller', healthy: '500-1000 Hz (1-2 ms)', warn: '250 Hz (4 ms)', fail: 'Jitter > 2 ms' },
      { metric: 'WebHID Ultra-Polling (2K-8K)', healthy: '2000-8000 Hz', warn: 'USB hub drops', fail: 'Unstable interval spikes' },
      { metric: 'Resting Center Drift', healthy: '<= 3.0%', warn: '3.1% - 7.0%', fail: '> 7.0% offset' },
    ],
  },
  {
    preset: 'pc-gamepad-rumble-test',
    label: 'Dual-Motor Rumble',
    name: 'PC Gamepad Dual-Motor Rumble & Trigger Test',
    title: 'PC Gamepad Rumble & Trigger Test | Toolkit Gen',
    description: 'Trigger dual-motor vibrationActuator rumble pulses and inspect analog triggers and joystick circularity on PC controllers in your browser.',
    quickAnswer: 'Click Test Dual-Motor Rumble to fire a 450 ms strong/weak actuator test pulse via the W3C Gamepad vibrationActuator API while checking analog trigger linearity and outer-rim circularity.',
    guideNote: 'Dual-motor rumble works in desktop Chromium browsers (Chrome, Edge) for XInput, Xbox, and DualSense controllers; Safari does not currently expose vibrationActuator.',
    rows: DEFAULT_ROWS,
  },
];

export const GAMEPAD_CIRCULARITY_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'gamepad_drift_circularity_tester',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: 'Connect your controller and wake the Gamepad API',
      text: 'Plug in via USB or pair via Bluetooth, then press any button so the browser exposes the controller.',
    },
    {
      name: 'Check resting drift, then trace the outer rim',
      text: 'Leave sticks untouched to read center drift %, then rotate both sticks slowly around the full outer ring for 36-sector circularity %.',
    },
    {
      name: 'Verify triggers, rumble, and optional WebHID Hz',
      text: 'Squeeze L2/R2 smoothly from 0.00 to 1.00, test dual-motor rumble, and optionally connect WebHID in Chrome/Edge for 1000 Hz+ polling.',
    },
  ],
  faq: [],
  articleHtml: buildGpPresetArticle(spec),
}));
