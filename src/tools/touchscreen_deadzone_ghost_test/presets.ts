import type { PresetConfig } from '@lib/presets';

interface TouchPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  mode: 'grid' | 'ghost';
  checklistNote: string;
  rows: Array<{ symptom: string; likelyCause: string; testMode: string; nextStep: string }>;
}

function buildTouchPresetArticle(spec: TouchPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-semibold text-slate-900">${r.symptom}</td>
      <td class="px-5 py-3 text-slate-700">${r.likelyCause}</td>
      <td class="px-5 py-3 font-mono text-xs text-emerald-800">${r.testMode}</td>
      <td class="px-5 py-3 text-slate-600">${r.nextStep}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${spec.name}: Inspection Checklist &amp; Symptom Matrix</h2>
  <p>${spec.checklistNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} digitizer symptom table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Observed Symptom</th>
          <th class="px-5 py-3">Common Cause (Heuristic)</th>
          <th class="px-5 py-3">Recommended Mode</th>
          <th class="px-5 py-3">Verification Step</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <p>Checking display pixels or laptop trackpad tracking too? Pair with <a href="/tool/dead_pixel_check">Dead Pixel Check</a> and <a href="/tool/touchpad_gesture_heatmap">Touchpad Gesture Heatmap</a>.</p>
</section>`;
}

const SPECS: TouchPresetSpec[] = [
  {
    preset: 'ghost-touch-logger',
    label: 'Ghost Touch Logger',
    name: '30-Second Ghost Touch Test & Coordinate Logger',
    title: 'Ghost Touch Test & Coordinate Logger | Toolkit Gen',
    description: 'Leave your phone untouched for 30 seconds to log phantom ghost-touch coordinates, timestamps, and hotspot zones locally in your browser.',
    quickAnswer: 'Set your phone flat and run the 30-second Idle Ghost-Touch Logger to record exact (x, y) coordinates and timestamps of phantom screen taps. Test both plugged in and unplugged to separate noisy charger interference from digitizer hardware faults.',
    mode: 'ghost',
    checklistNote: 'Unshielded USB chargers can inject 50/60 Hz switching noise into capacitive touch controllers, mimicking digitizer failure. Run one 30-second pass on battery and a second pass while charging to isolate the trigger.',
    rows: [
      { symptom: 'Random taps only while charging', likelyCause: 'Noisy third-party USB power adapter EMI', testMode: '30s Idle Logger', nextStep: 'Re-test unplugged on battery' },
      { symptom: 'Repeated taps in one corner', likelyCause: 'Lifting glass protector or localized digitizer fault', testMode: '30s Idle Logger', nextStep: 'Remove protector, clean glass, re-test' },
      { symptom: 'Vertical strip of phantom inputs', likelyCause: 'Damaged display flex cable or water ingress', testMode: 'Grid + Idle Logger', nextStep: 'Export PNG report for warranty/repair' },
    ],
  },
  {
    preset: 'multi-touch-finger-count',
    label: 'Multi-Touch Counter',
    name: 'Multi-Touch Finger Count & Pinch Tester',
    title: 'Multi-Touch Finger Count Test | Toolkit Gen',
    description: 'Check how many simultaneous touch points (2, 5, or 10 fingers) your phone or tablet digitizer registers without ghosting or dropped pointers.',
    quickAnswer: 'Place multiple fingers on the fullscreen grid simultaneously to measure live and peak multi-touch finger count. Most modern smartphones support 5 to 10 simultaneous touch points; aftermarket screens sometimes drop below 3-5 points.',
    mode: 'grid',
    checklistNote: 'Disable 3-finger screenshot gestures in Android/iOS settings before testing 5- or 10-finger simultaneous tracking, as OS gesture interceptors can cancel pointer events mid-test.',
    rows: [
      { symptom: 'Drops to 2 fingers max', likelyCause: 'Low-cost aftermarket replacement digitizer', testMode: 'Fullscreen Grid', nextStep: 'Compare against OEM 5-10 point spec' },
      { symptom: '3 fingers trigger screenshot', likelyCause: 'OS 3-finger swipe gesture enabled', testMode: 'Fullscreen Grid', nextStep: 'Temporarily disable OS gesture shortcut' },
      { symptom: 'Crossed axes when pinching', likelyCause: 'Capacitive row/column crosstalk', testMode: 'Fullscreen Grid', nextStep: 'Test slow diagonal 2-finger pinch' },
    ],
  },
  {
    preset: 'iphone-screen-replacement-check',
    label: 'iPhone Repair Check',
    name: 'iPhone Screen Replacement Touch & Ghost Check',
    title: 'iPhone Screen Replacement Touch Test | Toolkit Gen',
    description: 'Verify a newly replaced iPhone screen for dead zones, edge sensitivity, multi-touch count, and idle ghost touches before your repair warranty expires.',
    quickAnswer: 'After an iPhone display replacement, swipe every cell on the fullscreen dead-zone grid and run the 30-second idle ghost-touch logger while charging and on battery. Export the PNG report if you need proof for a repair-shop warranty claim.',
    mode: 'grid',
    checklistNote: 'Aftermarket LCD/OLED assemblies on iPhones occasionally show reduced sensitivity near the top notch/Dynamic Island, bottom home bar, or keyboard edges. Verify all four corners before leaving the repair window.',
    rows: [
      { symptom: 'Missed letters on keyboard edges (Q/P)', likelyCause: 'Poor adhesive seating or edge digitizer dead band', testMode: 'Fullscreen Grid', nextStep: 'Check Edge Coverage % readout' },
      { symptom: 'Ghost swipes on lock screen', likelyCause: 'Loose digitizer flex or aftermarket IC noise', testMode: '30s Idle Logger', nextStep: 'Export PNG report for warranty exchange' },
      { symptom: 'Lag while scrolling or gaming', likelyCause: 'Lower touch sampling rate panel', testMode: 'Fullscreen Grid', nextStep: 'Test fast diagonal swipes across grid' },
    ],
  },
  {
    preset: 'android-dead-zone-grid',
    label: 'Android Dead-Zone Grid',
    name: 'Android Touchscreen Dead-Zone Grid Test',
    title: 'Android Touchscreen Dead-Zone Test | Toolkit Gen',
    description: 'Swipe across a fullscreen 160-cell touch grid on Android with pull-to-refresh disabled to pinpoint unresponsive columns, rows, or corners.',
    quickAnswer: 'Launch the fullscreen 10x16 dead-zone grid with touch-action and overscroll disabled to test every region of an Android touchscreen without triggering browser pull-to-refresh. Unlit cells highlight unresponsive digitizer rows or columns.',
    mode: 'grid',
    checklistNote: 'Curved-edge Android displays often suffer from accidental palm rejection or dead zones along the left and right waterfall edges. Swipe vertically down both outermost columns to confirm edge coverage.',
    rows: [
      { symptom: 'Full vertical or horizontal unlit strip', likelyCause: 'Broken capacitive ITO trace or connector pin', testMode: 'Fullscreen Grid', nextStep: 'Export PNG showing unlit row/column' },
      { symptom: 'Outer 2mm triggers system Back', likelyCause: 'Android edge gesture navigation', testMode: 'Fullscreen Grid', nextStep: 'Start swipe 5mm inward toward the edge' },
      { symptom: 'Intermittent dead spots under glass', likelyCause: 'Air gap under UV/tempered screen protector', testMode: 'Fullscreen Grid', nextStep: 'Enable Touch Sensitivity or remove film' },
    ],
  },
  {
    preset: 'tablet-edge-touch-test',
    label: 'Tablet Edge & Corner Test',
    name: 'Tablet Edge & Multi-Touch Digitizer Test',
    title: 'Tablet Edge & Multi-Touch Test | Toolkit Gen',
    description: 'Test iPad and Android tablet screens for corner dead zones, split-screen edge tracking, palm rejection quirks, and idle ghost inputs.',
    quickAnswer: 'Large tablet digitizers are prone to corner dead bands and edge-bezel drops after drops or case pressure. Swipe every perimeter cell in the fullscreen grid and verify 5-to-10-finger multi-touch tracking in landscape and portrait.',
    mode: 'grid',
    checklistNote: 'Tight magnetic folio cases or bent aluminum frames can put uneven pressure on a tablet digitizer edge, causing localized dead zones or phantom taps. Test once with the case on and once removed.',
    rows: [
      { symptom: 'Corner cells stay unlit in case', likelyCause: 'Magnetic or tight bezel pressure on glass', testMode: 'Fullscreen Grid', nextStep: 'Remove case and re-test perimeter' },
      { symptom: 'Dead band down middle of tablet', likelyCause: 'Internal split-digitizer controller fault', testMode: 'Fullscreen Grid', nextStep: 'Swipe slow horizontal lines across seam' },
      { symptom: 'Phantom taps near charging port', likelyCause: 'High-wattage USB-C PD charger ground noise', testMode: '30s Idle Logger', nextStep: 'Compare plugged-in vs battery pass' },
    ],
  },
];

export const TOUCHSCREEN_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'touchscreen_deadzone_ghost_test',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset, mode: spec.mode },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: spec.mode === 'ghost' ? 'Set the device flat and start the 30s logger' : 'Launch the Fullscreen Dead-Zone Grid',
      text: spec.mode === 'ghost'
        ? 'Lift your hands during the 3-second countdown and let the passive surface record any phantom coordinates for 30 seconds.'
        : 'Swipe slowly across every row, column, and corner cell until coverage approaches 100%, then tap Exit & View Summary.',
    },
    {
      name: 'Compare plugged-in vs battery behavior',
      text: 'If phantom touches appear, unplug the charger and re-test to rule out power-adapter electrical interference.',
    },
    {
      name: 'Export PNG report for warranty or repair',
      text: 'Click Export Report (PNG) outside fullscreen to save coverage, peak multi-touch count, and ghost-touch hotspot data.',
    },
  ],
  faq: [],
  articleHtml: buildTouchPresetArticle(spec),
}));
