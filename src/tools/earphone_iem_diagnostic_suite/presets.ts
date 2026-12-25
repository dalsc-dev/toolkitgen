import type { PresetConfig } from '@lib/presets';

interface IemPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  tab: 'lr' | 'balance' | 'phase' | 'bass' | 'sweep';
  guideNote: string;
  rows: Array<{ check: string; normal: string; anomaly: string; fix: string }>;
}

function buildIemPresetArticle(spec: IemPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-semibold text-slate-900">${r.check}</td>
      <td class="px-5 py-3 text-emerald-800 font-semibold">${r.normal}</td>
      <td class="px-5 py-3 text-rose-800">${r.anomaly}</td>
      <td class="px-5 py-3 text-slate-600">${r.fix}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${spec.name}: Diagnostic Reference &amp; Troubleshooting</h2>
  <p>${spec.guideNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} reference table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Acoustic Check</th>
          <th class="px-5 py-3">Expected Result</th>
          <th class="px-5 py-3">Fault Symptom</th>
          <th class="px-5 py-3">First Check</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <p>Testing wireless earbud delay or speaker moisture too? Pair with <a href="/tool/bluetooth_audio_latency_test">Bluetooth Audio Latency Test</a>, <a href="/tool/spatial_audio_seal_tester">Spatial Audio Seal Tester</a>, and <a href="/tool/speaker_water_eject_test">Speaker Water Eject Test</a>.</p>
</section>`;
}

const IEM_ROWS = [
  { check: 'L / C / R Channel ID', normal: 'Isolated Left, Center, Right cues', anomaly: 'Swapped sides or mono mix', fix: 'Check 2-pin/MMCX labels & USB-C dongle' },
  { check: 'L/R Balance (Pink Noise)', normal: 'Centered within ±0.08 pan (~1 dB)', anomaly: 'Image pulls > 2 dB to one ear', fix: 'Clean wax mesh or swap ear tips' },
  { check: 'Polarity / Phase (220 Hz)', normal: 'In-Phase tight center; Inverted diffuse', anomaly: 'Inverted sounds tighter than In-Phase', fix: 'Flip one 2-pin IEM connector 180 deg' },
  { check: 'Sub-Bass Pulses (30-80 Hz)', normal: 'Clean smooth low-end rumble', anomaly: 'Metallic buzz or crinkle', fix: 'Check hair on diaphragm or driver flex' },
];

const SPECS: IemPresetSpec[] = [
  {
    preset: 'left-right-earphone-test',
    label: 'Left / Right ID',
    name: 'Left & Right Earphone Channel Test Online',
    title: 'Left & Right Earphone Test Online | Toolkit Gen',
    description: 'Verify Left, Center, and Right audio channels on earphones, IEMs, and headphones with click-free ramped tones and a hard -6 dB limiter.',
    quickAnswer: 'Tap Play LEFT, CENTER, or RIGHT to confirm stereo separation on wired IEMs, Bluetooth earbuds, or USB-C DAC dongles. Catches reversed 2-pin cables, mono adapters, and OS accessibility mono-audio settings immediately.',
    tab: 'lr',
    guideNote: 'If both ears play during the Left-only test, check that Mono Audio is turned off in iOS/Android/Windows accessibility settings before blaming your cable or DAC.',
    rows: IEM_ROWS,
  },
  {
    preset: 'iem-phase-polarity-check',
    label: 'IEM Phase / Polarity',
    name: 'IEM Phase & Reversed 2-Pin Polarity Test',
    title: 'IEM Phase & Polarity Test Online | Toolkit Gen',
    description: 'Detect reversed 2-pin or MMCX IEM cable polarity using instant In-Phase vs Inverted-Phase 220 Hz comparison with click-free ramping.',
    quickAnswer: 'Compare In-Phase against Inverted-Polarity 220 Hz tones to catch reversed 2-pin IEM cables. Properly wired drivers lock solidly in the center when In-Phase and sound hollow when Inverted; if reversed, flip one 2-pin plug 180 degrees.',
    tab: 'phase',
    guideNote: 'Detachable 0.78mm 2-pin IEM cables without recessed guides are easy to plug in backwards on one side, which cancels sub-bass and collapses center vocals.',
    rows: IEM_ROWS,
  },
  {
    preset: 'earbud-bass-rattle-test',
    label: 'Sub-Bass Rattle',
    name: 'Earbud & IEM Sub-Bass Rattle & Driver Flex Test',
    title: 'Earbud Bass Rattle & Flex Test | Toolkit Gen',
    description: 'Test dynamic and planar drivers at 80, 60, 40, and 30 Hz with click-free ramped bursts and a -6 dB safety limiter to spot buzzing or hair rattle.',
    quickAnswer: 'Fire short ramped 80, 60, 40, and 30 Hz sub-bass pulses under a hard -6 dB safety limiter to expose buzzing, hair-on-diaphragm rattle, or loose voice-coil resonance in earbuds and headphones.',
    tab: 'bass',
    guideNote: 'Buzzing isolated to 40-80 Hz in one earcup is frequently caused by a trapped hair touching the driver film or a loose acoustic mesh rather than a blown coil.',
    rows: IEM_ROWS,
  },
  {
    preset: 'headphone-channel-balance-test',
    label: 'L/R Channel Balance',
    name: 'Headphone & IEM L/R Channel Balance Test',
    title: 'Headphone Channel Balance Test | Toolkit Gen',
    description: 'Measure left-to-right loudness imbalance on earbuds and headphones using centered pink noise and a 500 Hz reference tone.',
    quickAnswer: 'Play centered pink noise or a 500 Hz tone and nudge the balance slider until the image sits dead center. Offsets beyond ~2 dB commonly trace to clogged IEM nozzle filters, uneven ear-tip seal, or driver mismatch.',
    tab: 'balance',
    guideNote: 'Before returning an IEM for channel imbalance, swap the left and right cable ends (or flip left/right ear tips) to verify whether the quieter side follows the shell or the cable.',
    rows: IEM_ROWS,
  },
  {
    preset: '20hz-20khz-driver-sweep',
    label: '20Hz-20kHz Sweep',
    name: '20 Hz – 20 kHz Logarithmic Driver Sweep & Logger',
    title: '20Hz-20kHz Headphone Driver Sweep | Toolkit Gen',
    description: 'Run a 14-second 20 Hz to 20 kHz logarithmic headphone sweep with a Mark Issue button to log exact rattle, resonance, or dropout frequencies.',
    quickAnswer: 'Run a smooth 14-second logarithmic sweep from 20 Hz to 20 kHz under a -6 dB limiter and tap Mark Issue whenever you hear buzzing, L/R image shift, or harsh resonance to log the exact frequency in Hz.',
    tab: 'sweep',
    guideNote: 'Slight center-image wandering above 6 kHz is often normal ear-canal asymmetry; sharp buzzing or sudden channel dropouts below 4 kHz usually indicate driver or filter issues.',
    rows: IEM_ROWS,
  },
];

export const IEM_DIAGNOSTIC_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'earphone_iem_diagnostic_suite',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset, tab: spec.tab },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: 'Set a comfortable volume (-18 dB default)',
      text: 'The suite starts at -18 dB with a hard -6 dB limiter and 18 ms click-free ramping to protect sensitive IEMs.',
    },
    {
      name: `Run the ${spec.label} check`,
      text: 'Tap a test control to start local WebAudio playback; use Stop All Audio at any time to silence output smoothly.',
    },
    {
      name: 'Mark sweep anomalies and export PNG',
      text: 'Log any rattle frequencies during the 20 Hz-20 kHz sweep and export a PNG summary card for warranty checks.',
    },
  ],
  faq: [],
  articleHtml: buildIemPresetArticle(spec),
}));
