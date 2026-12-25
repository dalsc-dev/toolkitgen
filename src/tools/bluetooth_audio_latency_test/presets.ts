import type { PresetConfig } from '@lib/presets';

interface BtPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  offsetMs: number;
  codecNote: string;
  rows: Array<{ codec: string; typicalMs: string; gaming: string; notes: string }>;
}

function buildBtPresetArticle(spec: BtPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-mono font-bold text-slate-900">${r.codec}</td>
      <td class="px-5 py-3 font-mono text-emerald-800 font-bold">${r.typicalMs}</td>
      <td class="px-5 py-3 text-slate-700">${r.gaming}</td>
      <td class="px-5 py-3 text-slate-600">${r.notes}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${spec.name}: Codec Latency Benchmark Table</h2>
  <p>${spec.codecNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} codec latency table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Codec / Link</th>
          <th class="px-5 py-3">Typical End-to-End Delay</th>
          <th class="px-5 py-3">Gaming Suitability</th>
          <th class="px-5 py-3">Platform Notes</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <p>Checking Bluetooth signal strength or earbud ear-tip seal too? Pair with <a href="/tool/ble_rssi_meter">Bluetooth RSSI Signal Strength &amp; Beacon Tracker</a>, <a href="/tool/spatial_audio_seal_tester">Spatial Audio Seal Tester</a>, and <a href="/tool/mic_latency_loopback">Mic Latency Loopback</a>.</p>
</section>`;
}

const CODEC_ROWS_BASE = [
  { codec: 'Wired / 2.4 GHz Dongle', typicalMs: '10-30 ms', gaming: 'Excellent (FPS & rhythm)', notes: 'Baseline reference with minimal buffering' },
  { codec: 'LE Audio (LC3)', typicalMs: '20-45 ms', gaming: 'Very Good', notes: 'Bluetooth 5.2+ low-latency unicast mode' },
  { codec: 'aptX Low Latency (LL)', typicalMs: '32-45 ms', gaming: 'Very Good', notes: 'Requires aptX LL transmitter + receiver' },
  { codec: 'aptX / aptX Adaptive', typicalMs: '60-130 ms', gaming: 'Fair to Good (Low-Latency mode)', notes: 'Dynamic bitrate scales with RF congestion' },
  { codec: 'AAC (AirPods / iOS)', typicalMs: '120-180 ms', gaming: 'Casual only', notes: 'Video apps auto-compensate; games do not' },
  { codec: 'SBC / LDAC (High Bitrate)', typicalMs: '170-260 ms', gaming: 'High lag', notes: 'Largest jitter buffer for RF stability' },
];

const SPECS: BtPresetSpec[] = [
  {
    preset: 'airpods-aac-latency',
    label: 'AirPods (AAC)',
    name: 'AirPods & AAC Bluetooth Audio Latency Test',
    title: 'AirPods Bluetooth Latency Test (ms) | Toolkit Gen',
    description: 'Measure real-world AirPods, AirPods Pro, and AirPods Max AAC audio delay in milliseconds using a WebAudio visual-sync slider and tap-to-beat test.',
    quickAnswer: 'Apple AirPods over AAC typically measure 120 to 180 ms of audio latency on iOS and macOS (and often 180 to 230 ms on Windows). Preloaded at +140 ms so you can fine-tune the exact offset where the visual flash and beep align.',
    offsetMs: 140,
    codecNote: 'Streaming apps like YouTube and Netflix delay video frames to mask AAC latency, which is why movies look synced while live games or drum apps feel noticeably delayed on AirPods.',
    rows: CODEC_ROWS_BASE,
  },
  {
    preset: 'gaming-earbuds-low-latency',
    label: 'Gaming Earbuds',
    name: 'Gaming Earbuds Low-Latency Mode Test (ms)',
    title: 'Gaming Earbuds Latency Test (ms) | Toolkit Gen',
    description: 'Verify whether your gaming earbuds Low-Latency or Game Mode actually drops wireless delay below 60 ms with an interactive A/V sync test.',
    quickAnswer: 'True low-latency gaming earbuds using a 2.4 GHz USB-C dongle or Bluetooth Game Mode target 25 to 65 ms of audio delay. Preloaded at +45 ms so you can compare Normal Mode vs Game Mode back-to-back.',
    offsetMs: 45,
    codecNote: 'Toggle your earbuds between Normal Mode and Game Mode while running the 1 Hz pulse to verify whether the claimed 40-60 ms spec holds up on your phone or PC.',
    rows: CODEC_ROWS_BASE,
  },
  {
    preset: 'sbc-vs-aptx-ll-delay',
    label: 'SBC vs aptX LL',
    name: 'SBC vs aptX Low Latency Audio Delay Test',
    title: 'SBC vs aptX LL Latency Test (ms) | Toolkit Gen',
    description: 'Compare standard Bluetooth SBC delay (170-240 ms) against aptX and aptX Low Latency (35-45 ms) in your browser using a calibrated A/V sync test.',
    quickAnswer: 'Standard Bluetooth SBC typically introduces 170 to 240 ms of audio lag, whereas aptX Low Latency drops delay to roughly 32 to 45 ms. Preloaded at +190 ms to quickly dial in classic SBC headphones.',
    offsetMs: 190,
    codecNote: 'On Windows and older Android devices, Bluetooth headphones often silently fall back to SBC even if the box lists aptX. Measuring above 170 ms is a strong clue your host fell back to SBC.',
    rows: CODEC_ROWS_BASE,
  },
  {
    preset: 'le-audio-lc3-sync',
    label: 'LE Audio (LC3)',
    name: 'Bluetooth LE Audio (LC3) Latency Test',
    title: 'Bluetooth LE Audio LC3 Latency Test | Toolkit Gen',
    description: 'Test Bluetooth 5.3/5.4 LE Audio LC3 unicast latency (typically 20-45 ms) against classic Bluetooth A2DP using a browser A/V sync meter.',
    quickAnswer: 'Bluetooth LE Audio with the LC3 codec reduces frame intervals to 7.5 or 10 ms, bringing end-to-end wireless audio latency down to roughly 20 to 45 ms. Preloaded at +35 ms to check whether LE Audio is actively negotiated.',
    offsetMs: 35,
    codecNote: 'Both your source device OS and earbuds must have LE Audio enabled in Bluetooth settings; otherwise the link falls back to classic A2DP (120-200 ms).',
    rows: CODEC_ROWS_BASE,
  },
  {
    preset: 'soundbar-tv-lipsync',
    label: 'Soundbar / TV Lip-Sync',
    name: 'Soundbar & TV A/V Lip-Sync Delay Test',
    title: 'Soundbar & TV Lip-Sync Delay Test | Toolkit Gen',
    description: 'Measure HDMI ARC, eARC, optical, or Bluetooth soundbar audio-video lip-sync delay in milliseconds to calibrate your TV audio delay slider.',
    quickAnswer: 'Soundbars connected over HDMI ARC, optical, or Bluetooth commonly add 60 to 180 ms of DSP processing lag. Preloaded at +110 ms so you can read the exact millisecond offset to enter into your TV or AVR lip-sync menu.',
    offsetMs: 110,
    codecNote: 'If audio arrives behind the flash (+ms), increase your TV video delay or switch the TV audio output from Dolby Digital transcoding to PCM/Passthrough to cut DSP buffering.',
    rows: CODEC_ROWS_BASE,
  },
];

export const BT_LATENCY_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'bluetooth_audio_latency_test',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset, offset: spec.offsetMs },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: 'Connect your headphones or soundbar and tap Start',
      text: 'Tap Start Audio Sync Pulse to begin the local 1 Hz WebAudio click and visual beat flash.',
    },
    {
      name: 'Slide the positive offset until beep and flash align',
      text: `The slider starts at +${spec.offsetMs} ms. Adjust in 5 ms steps until the visual BEAT flash matches the moment you hear the click.`,
    },
    {
      name: 'Cross-check with Tap-to-Beat and export PNG',
      text: 'Switch to Tap-to-Beat for a 10-tap mean and jitter estimate, then export your result card as a PNG.',
    },
  ],
  faq: [],
  articleHtml: buildBtPresetArticle(spec),
}));
