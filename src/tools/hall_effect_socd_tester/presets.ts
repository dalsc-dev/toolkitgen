import type { PresetConfig } from '../../lib/presets';

function makeTable(ariaLabel: string, heading: string, intro: string, headers: string[], rows: string[][]): string {
  const ths = headers.map((h) => `<th class="px-5 py-3">${h}</th>`).join('');
  const trs = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => `<td class="px-5 py-3 ${i === 0 ? 'font-semibold text-slate-900' : ''}">${cell}</td>`)
          .join('')}</tr>`
    )
    .join('\n');

  return `<section class="space-y-4">
  <h2>${heading}</h2>
  <p>${intro}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ariaLabel}">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>${ths}</tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        ${trs}
      </tbody>
    </table>
  </div>
</section>`;
}

export const HALL_EFFECT_SOCD_PRESETS: PresetConfig[] = [
  {
    toolId: 'hall_effect_socd_tester',
    preset: 'snap-tap-socd-test',
    label: 'Snap Tap / SOCD',
    name: 'Snap Tap & SOCD Keyboard Test',
    title: 'Snap Tap & SOCD Keyboard Test | Toolkit Gen',
    description:
      'Detect whether your keyboard uses Last-Input Priority (Snap Tap), Neutral Cancellation, or standard both-held SOCD in your browser.',
    quickAnswer:
      'Snap Tap (Last-Input Priority SOCD) automatically releases the earlier opposing movement key when you press the opposite direction. Hold A and press D in this browser tester: if A releases within 12 ms of D pressing, hardware Last-Input Priority is active.',
    queryParams: { preset: 'snap-tap-socd-test', tab: 'socd' },
    howTo: [
      { name: 'Start keyboard capture', text: 'Click Start Keyboard Test to record non-repeat keydown and keyup timestamps locally.' },
      { name: 'Hold A and press D simultaneously', text: 'Keep A (or Left Arrow) held down while tapping and holding D (or Right Arrow).' },
      { name: 'Read the SOCD classification', text: 'Check whether firmware auto-releases A within 12 ms (Last-Input Priority) or keeps both held.' },
    ],
    faq: [
      {
        q: 'How does the browser detect Snap Tap or SOCD?',
        a: 'It measures the millisecond gap between pressing the opposite key and any automatic keyup emitted for the held key. An automatic release within 12 ms indicates firmware Last-Input Priority.',
      },
    ],
    articleHtml: makeTable(
      'SOCD firmware resolution modes comparison table',
      'SOCD Firmware Resolution Modes Compared',
      'Hardware keyboards and leverless controllers resolve simultaneous left + right inputs in three distinct ways. Use the table below to interpret your live capture result.',
      ['SOCD Mode', 'Event Signature', 'Competitive Status', 'Typical Firmware'],
      [
        ['Last-Input Priority (Snap Tap)', 'Held key releases within <= 12 ms of opposite press', 'Restricted on Valve CS2 official servers', 'Razer Snap Tap, Wooting Snappy Tappy'],
        ['Neutral Cancellation', 'Both opposing keys release within <= 12 ms', 'Tournament standard for fighting games', 'Hitbox / Leverless fightsticks'],
        ['Standard Both-Held', 'Both keys remain held > 12 ms simultaneously', 'Allowed on all FPS & esports servers', 'Standard mechanical & unconfigured HE'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'hall_effect_socd_tester',
    preset: 'cs2-socd-check-online',
    label: 'CS2 SOCD Check',
    name: 'CS2 SOCD & Snap Tap Verification Check',
    title: 'CS2 SOCD & Snap Tap Check Online | Toolkit Gen',
    description:
      'Verify that Snap Tap / Snappy Tappy SOCD automation is disabled before queuing Counter-Strike 2 official matchmaking servers.',
    quickAnswer:
      'Valve official Counter-Strike 2 servers kick players when hardware SOCD automation (Snap Tap or Snappy Tappy) is detected. Run this quick A + D overlap check: a safe CS2 configuration reports Standard Both-Held with both keys remaining active simultaneously.',
    queryParams: { preset: 'cs2-socd-check-online', tab: 'socd' },
    howTo: [
      { name: 'Disable SOCD in keyboard software', text: 'Turn off Snap Tap, Snappy Tappy, or Rapid Tap in your keyboard utility or onboard profile.' },
      { name: 'Run an A + D simultaneous hold', text: 'Click Start Keyboard Test, hold A, and press D together for half a second.' },
      { name: 'Verify Standard Both-Held verdict', text: 'Confirm the status card reads Standard Both-Held (No Auto-Cancel) before queuing CS2.' },
    ],
    faq: [
      {
        q: 'Is Rapid Trigger allowed in Counter-Strike 2?',
        a: 'Yes. Valve specifically restricted automated multi-key SOCD cancellation (Snap Tap / null binds), while standard single-key Rapid Trigger actuation remains permitted.',
      },
    ],
    articleHtml: makeTable(
      'CS2 matchmaking input compliance reference table',
      'CS2 Matchmaking Input Compliance Reference',
      'Check how common Hall-Effect keyboard features map to Counter-Strike 2 official matchmaking rules before entering a Premier or Competitive match.',
      ['Feature', 'CS2 Official Server Status', 'What This Browser Tester Shows'],
      [
        ['Hardware SOCD / Snap Tap', 'Not permitted (kick risk on Valve servers)', 'Last-Input Priority (<= 12 ms auto-release)'],
        ['Rapid Trigger (Analog Reset)', 'Permitted on official servers', 'Fast single-key repeat cycle (<= 55 ms)'],
        ['Manual Counter-Strafing', 'Permitted (standard player skill)', 'Standard Both-Held + natural overlap/gap ms'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'hall_effect_socd_tester',
    preset: 'rapid-trigger-reset-test',
    label: 'Rapid Trigger',
    name: 'Rapid Trigger Keyboard Reset Speed Test',
    title: 'Rapid Trigger Keyboard Reset Test | Toolkit Gen',
    description:
      'Measure your Hall-Effect keyboard press-release-press cycle speed in milliseconds using high-resolution browser timestamps.',
    quickAnswer:
      'Rapid Trigger dynamically resets a Hall-Effect switch as soon as the stem moves upward by 0.1 mm to 0.2 mm instead of waiting for a fixed reset point. Tap A or D repeatedly here to benchmark your fastest press-release-press cycle time in milliseconds.',
    queryParams: { preset: 'rapid-trigger-reset-test', tab: 'rapid' },
    howTo: [
      { name: 'Open the Rapid-Trigger tab', text: 'Click Start Keyboard Test and confirm the Rapid-Trigger Repeat Speed tab is selected.' },
      { name: 'Feather-tap A or D 10 times', text: 'Hover near actuation and tap repeatedly without bottoming out to test upward reset cadence.' },
      { name: 'Compare fastest and average cycle ms', text: 'Hall-Effect boards tuned to 0.1 mm - 0.2 mm typically achieve 35 - 55 ms fastest cycles.' },
    ],
    faq: [
      {
        q: 'Can a browser read my exact 0.1 mm actuation depth?',
        a: 'No. Browser KeyboardEvent APIs only receive digital keydown and keyup timestamps with OS/browser polling granularity; they cannot read raw analog millimeter travel.',
      },
    ],
    articleHtml: makeTable(
      'Rapid trigger cycle benchmarks table',
      'Typical Press-Release-Press Cycle Benchmarks',
      'Compare your measured browser reset cadence against typical Hall-Effect, optical, and standard mechanical switch timings.',
      ['Switch Configuration', 'Typical Fastest Cycle', 'Reset Mechanism'],
      [
        ['Hall-Effect (0.1 mm Rapid Trigger)', '35 - 55 ms', 'Dynamic upward travel reset'],
        ['Optical / Speed Mechanical (1.0 mm)', '65 - 95 ms', 'Fixed shallow reset point'],
        ['Standard Mechanical (2.0 mm)', '95 - 140 ms', 'Fixed hysteresis reset point'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'hall_effect_socd_tester',
    preset: 'counter-strafe-overlap-ms',
    label: 'Strafe Overlap',
    name: 'Counter-Strafe Overlap & Dead-Gap Timer',
    title: 'Counter-Strafe Overlap Timer (ms) | Toolkit Gen',
    description:
      'Measure A and D counter-strafe overlap (+ms) and dead-gap (-ms) across 10 transitions with mean, median, and consistency score.',
    quickAnswer:
      'A clean FPS counter-strafe minimizes both key overlap (+ms, where A and D are held together) and dead-gap (-ms, where neither key is pressed). Alternate A and D 10 times here to measure your mean handoff, median timing, and 0 - 100 consistency score.',
    queryParams: { preset: 'counter-strafe-overlap-ms', tab: 'strafe' },
    howTo: [
      { name: 'Select Counter-Strafe Overlap (10x)', text: 'Click Start Keyboard Test and focus on the 10-strafe transition tracker.' },
      { name: 'Alternate A and D 10 times', text: 'Perform natural left-to-right and right-to-left counter-strafes at match speed.' },
      { name: 'Tune toward +/- 10 ms handoff', text: 'Positive values indicate overlap (lift earlier); negative values indicate dead-gap (press opposite earlier).' },
    ],
    faq: [
      {
        q: 'What does a negative millisecond value mean in the strafe timer?',
        a: 'A negative value (-ms) is a dead-gap: you released the first direction key before pressing the opposite key, leaving a brief unpressed coasting window.',
      },
    ],
    articleHtml: makeTable(
      'Counter-strafe handoff timing thresholds table',
      'Counter-Strafe Handoff Timing Thresholds',
      'Use signed A <-> D handoff timings to identify whether your muscle memory leans toward early overlap or early release.',
      ['Signed Transition', 'In-Game Movement Effect', 'Training Adjustment'],
      [
        ['-10 ms to +10 ms', 'Crisp deceleration with minimal momentum loss', 'Competitive target window'],
        ['+15 ms to +60 ms', 'Overlap bias: opposing inputs stall velocity briefly', 'Lift the first key slightly earlier'],
        ['-15 ms to -60 ms', 'Dead-gap bias: brief unpressed coasting drift', 'Press the opposite key slightly earlier'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'hall_effect_socd_tester',
    preset: 'wooting-hall-effect-test',
    label: 'Wooting / HE',
    name: 'Wooting & Hall-Effect Keyboard Verification',
    title: 'Wooting & Hall-Effect Keyboard Test | Toolkit Gen',
    description:
      'Test Wooting 60HE/80HE, Razer Huntsman V3 Pro, and DrunkDeer Hall-Effect keyboards for Rapid Trigger and SOCD behavior locally.',
    quickAnswer:
      'Hall-Effect keyboards such as Wooting 60HE/80HE and Razer Huntsman V3 Pro expose digital keydown and keyup events to browsers. Use this tester to confirm whether SOCD is active on your current onboard profile and benchmark your Rapid Trigger reset cadence.',
    queryParams: { preset: 'wooting-hall-effect-test', tab: 'socd' },
    howTo: [
      { name: 'Activate your target onboard profile', text: 'Switch to the keyboard profile (e.g., Wootility Tachyon or tournament profile) you want to verify.' },
      { name: 'Test SOCD and Rapid Trigger', text: 'Check A + D simultaneous hold behavior and rapid-tap cadence in the live stage.' },
      { name: 'Export a PNG comparison card', text: 'Download the PNG Result Card to compare profiles or document tournament compliance.' },
    ],
    faq: [
      {
        q: 'Does this tester need Wootility or Razer Synapse installed?',
        a: 'No. It runs 100% locally in your browser using standard KeyboardEvent APIs with zero installs and zero network requests.',
      },
    ],
    articleHtml: makeTable(
      'Popular Hall-Effect keyboard firmware names table',
      'Popular Hall-Effect Keyboard Firmware Feature Names',
      'Different magnetic-switch keyboard vendors use distinct names for SOCD and Rapid Trigger settings. Use this reference to locate the toggle in your configurator.',
      ['Brand / Model', 'SOCD Feature Name', 'Rapid Trigger Configurator'],
      [
        ['Wooting 60HE / 80HE', 'Snappy Tappy (Rappy Snappy)', 'Wootility web configurator'],
        ['Razer Huntsman V3 Pro', 'Snap Tap', 'Razer Synapse / Fn + Left Shift'],
        ['SteelSeries Apex Pro', 'Protection Mode / Rapid Tap', 'SteelSeries GG'],
        ['DrunkDeer / Keychron HE', 'Last Win (SOCD)', 'Web driver / Launcher'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
