import { ENV_SCRUBBER_PRESETS } from '@tools/env_secret_scrubber/presets';
import { MCP_CONVERTER_PRESETS } from '@tools/mcp_config_converter/pairs';
import { SMD_DECODER_PRESETS } from '@tools/smd_resistor_capacitor_decoder/presets';
import { TOUCHSCREEN_PRESETS } from '@tools/touchscreen_deadzone_ghost_test/presets';
import { BT_LATENCY_PRESETS } from '@tools/bluetooth_audio_latency_test/presets';
import { GAMEPAD_CIRCULARITY_PRESETS } from '@tools/gamepad_drift_circularity_tester/presets';
import { IEM_DIAGNOSTIC_PRESETS } from '@tools/earphone_iem_diagnostic_suite/presets';
import { HALL_EFFECT_SOCD_PRESETS } from '@tools/hall_effect_socd_tester/presets';
import { CSV_CLEANER_PRESETS } from '@tools/csv_data_cleaner_suite/presets';
import { BANK_CONVERTER_PRESETS } from '@tools/bank_statement_qbo_ofx_converter/presets';
import { GS1_SUITE_PRESETS } from '@tools/gs1_digital_link_suite/presets';
import { I18N_SUITE_PRESETS } from '@tools/i18n_localization_fixer_suite/presets';
import { ECOMMERCE_FEED_PRESETS } from '@tools/ecommerce_feed_validator_suite/presets';
import { SUBTITLE_QC_PRESETS } from '@tools/subtitle_caption_qc_suite/presets';
import { EMAIL_DMARC_PRESETS } from '@tools/email_dmarc_header_analyzer/presets';
import { WEBHOOK_SUITE_PRESETS } from '@tools/webhook_hmac_schema_suite/presets';
import { AI_CLEANER_PRESETS } from '@tools/ai_text_prompt_cleaner_suite/presets';
import { UTM_GA4_PRESETS } from '@tools/utm_ga4_campaign_suite/presets';

export interface PresetConfig {
  toolId:
    | 'ble_rssi_meter'
    | 'resistor_camera_id'
    | 'llm_vram_calculator'
    | 'ppi_viewing_distance_calc'
    | 'env_secret_scrubber'
    | 'mcp_config_converter'
    | 'smd_resistor_capacitor_decoder'
    | 'touchscreen_deadzone_ghost_test'
    | 'bluetooth_audio_latency_test'
    | 'gamepad_drift_circularity_tester'
    | 'earphone_iem_diagnostic_suite'
    | 'hall_effect_socd_tester'
    | 'csv_data_cleaner_suite'
    | 'bank_statement_qbo_ofx_converter'
    | 'gs1_digital_link_suite'
    | 'i18n_localization_fixer_suite'
    | 'ecommerce_feed_validator_suite'
    | 'subtitle_caption_qc_suite'
    | 'email_dmarc_header_analyzer'
    | 'webhook_hmac_schema_suite'
    | 'ai_text_prompt_cleaner_suite'
    | 'utm_ga4_campaign_suite';
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  queryParams: Record<string, string | number>;
  howTo: Array<{ name: string; text: string }>;
  faq: Array<{ q: string; a: string }>;
  articleHtml: string;
  noindex?: boolean;
  schemaMode?: 'full' | 'breadcrumb-only';
}

function makeRssiTable(deviceName: string, txPowerDbm: number, note: string): string {
  const levels = [
    { rssi: -45, zone: 'Hot / Immediate Proximity', n25: 0.28, n30: 0.34 },
    { rssi: -55, zone: 'Desk / Arm Reach', n25: 0.69, n30: 0.74 },
    { rssi: -65, zone: 'Same Room', n25: 1.74, n30: 1.58 },
    { rssi: -75, zone: 'Adjacent Wall / Cushion', n25: 4.37, n30: 3.41 },
    { rssi: -85, zone: 'Weak Edge / Obstructed', n25: 10.96, n30: 7.36 },
    { rssi: -90, zone: 'Packet Drop Threshold', n25: 17.38, n30: 10.79 },
  ];
  const rows = levels
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-mono font-bold text-slate-900">${r.rssi} dBm</td>
      <td class="px-5 py-3 font-semibold text-slate-800">${r.zone}</td>
      <td class="px-5 py-3 font-mono">${(Math.pow(10, (txPowerDbm - r.rssi) / 25)).toFixed(2)} m</td>
      <td class="px-5 py-3 font-mono">${(Math.pow(10, (txPowerDbm - r.rssi) / 30)).toFixed(2)} m</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-4">
  <h2>${deviceName}: Calibrated RSSI dBm-to-Distance Profile (${txPowerDbm} dBm @ 1m)</h2>
  <p>${note}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${deviceName} RSSI proximity benchmark table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Measured RSSI</th>
          <th class="px-5 py-3">Proximity Zone</th>
          <th class="px-5 py-3">Est. Distance (Open Room, n=2.5)</th>
          <th class="px-5 py-3">Est. Distance (Walls/Cushions, n=3.0)</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        ${rows}
      </tbody>
    </table>
  </div>
</section>`;
}

function makeResistorTable(
  ohmLabel: string,
  b4: string,
  b5: string,
  useCases: Array<{ supply: string; application: string; current: string; note: string }>
): string {
  const rows = useCases
    .map(
      (u) => `<tr>
      <td class="px-5 py-3 font-mono font-bold text-slate-900">${u.supply}</td>
      <td class="px-5 py-3 font-semibold text-slate-800">${u.application}</td>
      <td class="px-5 py-3 font-mono">${u.current}</td>
      <td class="px-5 py-3 text-slate-600">${u.note}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-4">
  <h2>${ohmLabel} Resistor Color Band Reference (4-Band &amp; 5-Band)</h2>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ohmLabel} resistor color code table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Package Series</th>
          <th class="px-5 py-3">Exact Band Sequence</th>
          <th class="px-5 py-3">Standard Tolerance</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">4-Band Carbon / Metal Film</td>
          <td class="px-5 py-3 font-mono font-bold">${b4}</td>
          <td class="px-5 py-3">+/-5% (Gold) or +/-1% (Brown)</td>
        </tr>
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">5-Band Precision Metal Film</td>
          <td class="px-5 py-3 font-mono font-bold">${b5}</td>
          <td class="px-5 py-3">+/-1% (Brown) or +/-0.5% (Green)</td>
        </tr>
      </tbody>
    </table>
  </div>
  <h3>Common Circuit Calculations for ${ohmLabel} Resistors</h3>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ohmLabel} circuit load table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Rail Voltage</th>
          <th class="px-5 py-3">Typical Role</th>
          <th class="px-5 py-3">Expected Current / Limit</th>
          <th class="px-5 py-3">Design Note</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        ${rows}
      </tbody>
    </table>
  </div>
</section>`;
}

function makeLlmTable(
  heading: string,
  summary: string,
  configs: Array<{ variant: string; weights: string; kv8k: string; kv32k: string; target16: string; target24: string; mac: string }>
): string {
  const rows = configs
    .map(
      (c) => `<tr>
      <td class="px-5 py-3 font-bold text-slate-900">${c.variant}</td>
      <td class="px-5 py-3 font-mono">${c.weights}</td>
      <td class="px-5 py-3 font-mono">${c.kv8k}</td>
      <td class="px-5 py-3 font-mono">${c.kv32k}</td>
      <td class="px-5 py-3 font-semibold">${c.target16}</td>
      <td class="px-5 py-3 font-semibold">${c.target24}</td>
      <td class="px-5 py-3 text-slate-700">${c.mac}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-4">
  <h2>${heading}</h2>
  <p>${summary}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${heading} memory benchmark table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Quantization / Setup</th>
          <th class="px-5 py-3">Weights VRAM</th>
          <th class="px-5 py-3">Total @ 8k Ctx</th>
          <th class="px-5 py-3">Total @ 32k Ctx</th>
          <th class="px-5 py-3">16 GB GPU</th>
          <th class="px-5 py-3">24 GB GPU</th>
          <th class="px-5 py-3">Apple Unified Memory</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        ${rows}
      </tbody>
    </table>
  </div>
</section>`;
}

function makePpiTable(
  specTitle: string,
  w: number,
  h: number,
  diag: number
): string {
  const ppi = Math.hypot(w, h) / diag;
  const pitch = 25.4 / ppi;
  const retinaIn = 3437.75 / ppi;
  const retinaCm = retinaIn * 2.54;
  const wIn = w / ppi;
  const hIn = h / ppi;
  return `<section class="space-y-4">
  <h2>${specTitle}: Exact PPI, Dot Pitch &amp; Scaling Matrix</h2>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${specTitle} display metrics table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Optical Metric</th>
          <th class="px-5 py-3">Calculated Value</th>
          <th class="px-5 py-3">Practical Desk Interpretation</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">Native Resolution &amp; Diagonal</td>
          <td class="px-5 py-3 font-mono">${w} x ${h} @ ${diag}"</td>
          <td class="px-5 py-3">${((w * h) / 1e6).toFixed(2)} Megapixels total panel area</td>
        </tr>
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">Pixel Density (PPI)</td>
          <td class="px-5 py-3 font-mono font-bold text-slate-900">${ppi.toFixed(2)} PPI</td>
          <td class="px-5 py-3">Subpixel dot pitch: ${pitch.toFixed(4)} mm</td>
        </tr>
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">20/20 Retina Blending Distance</td>
          <td class="px-5 py-3 font-mono font-bold text-emerald-700">${retinaCm.toFixed(1)} cm (${retinaIn.toFixed(1)}")</td>
          <td class="px-5 py-3">Minimum distance where 1-arcminute pixels fuse seamlessly</td>
        </tr>
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">Physical Panel Canvas</td>
          <td class="px-5 py-3 font-mono">${wIn.toFixed(1)}" x ${hIn.toFixed(1)}"</td>
          <td class="px-5 py-3">${(wIn * 2.54).toFixed(1)} cm x ${(hIn * 2.54).toFixed(1)} cm active display area</td>
        </tr>
        <tr>
          <td class="px-5 py-3 font-bold text-slate-900">Recommended OS UI Scaling</td>
          <td class="px-5 py-3 font-mono">${ppi >= 200 ? '200%' : ppi >= 145 ? '150%' : ppi >= 120 ? '125%' : '100%'}</td>
          <td class="px-5 py-3">Balances crisp font kerning with native workspace density</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>`;
}

export const TOOL_PRESETS: PresetConfig[] = [
  // ble_rssi_meter (5 presets)
  {
    toolId: 'ble_rssi_meter',
    preset: 'airpods',
    label: 'Apple AirPods',
    name: 'Bluetooth RSSI Finder for AirPods',
    title: 'Bluetooth RSSI Finder for AirPods | Toolkit Gen',
    description: 'Track Apple AirPods or AirPods Pro BLE advertising signal strength in dBm using Chrome Web Bluetooth when the charging case is open or buds remain awake.',
    quickAnswer: 'This AirPods Bluetooth RSSI preset configures the beacon tracker for -59 dBm 1-meter reference power. Open Chrome or Edge, pair your active AirPods or AirPods Pro advertising packet, and follow rising dBm readings toward -45 dBm to locate misplaced earbuds indoors.',
    queryParams: { preset: 'airpods', tx: -59, n: 2.5, label: 'Apple AirPods / Pro' },
    howTo: [
      { name: 'Confirm earbuds are outside a closed metal-lined pocket', text: 'AirPods stop broadcasting BLE beacons once placed inside a closed charging case; tracking works while buds remain loose or inside an open lid.' },
      { name: 'Open in Chrome or Edge with Bluetooth enabled', text: 'Select Scan Protocol to inspect nearby broadcasting Bluetooth Low Energy peripherals visible to your computer or Android phone.' },
      { name: 'Track rising negative dBm values carefully', text: 'Watch RSSI rise from -85 dBm toward -50 dBm while rotating slowly in 90-degree increments to clear body absorption.' }
    ],
    faq: [
      { q: 'Can Bluetooth RSSI find AirPods inside a closed charging case?', a: 'No. Standard AirPods stop BLE advertising shortly after the case lid shuts. Web Bluetooth RSSI works when loose earbuds still have charge or when an open lid broadcasts.' },
      { q: 'Why does the AirPods BLE name sometimes appear masked?', a: 'Apple randomizes rotating BLE identity keys; connecting while within the same room or testing battery level helps distinguish your headset.' }
    ],
    articleHtml: makeRssiTable('Apple AirPods / AirPods Pro', -59, 'AirPods transmit Class-1/2 BLE advertising frames around -59 dBm calibrated at 1 meter when awake and un-docked. Couch cushions typically add 8-14 dB attenuation beyond free-space loss.')
  },
  {
    toolId: 'ble_rssi_meter',
    preset: 'sony-earbuds',
    label: 'Sony WF Earbuds',
    name: 'Bluetooth RSSI Finder for Sony Earbuds',
    title: 'Bluetooth RSSI Finder for Sony Earbuds | Toolkit Gen',
    description: 'Locate misplaced Sony WF-1000XM4, WF-1000XM5, or LinkBuds headphones with live Web Bluetooth RSSI dBm tracking in Chrome or Edge.',
    quickAnswer: 'This Sony Earbuds Bluetooth RSSI preset tunes baseline distance estimation for -61 dBm 1-meter transmit strength. Use Chrome or Edge to scan active BLE advertising frames, toggle Geiger audio ticks, and narrow down loose earbuds inside rooms, bags, or under furniture.',
    queryParams: { preset: 'sony-earbuds', tx: -61, n: 2.5, label: 'Sony WF / LinkBuds' },
    howTo: [
      { name: 'Select Scan in a Chromium browser', text: 'Ensure Bluetooth is enabled on your desktop or Android handset and click Scan in the radar stage.' },
      { name: 'Enable Geiger Audio feedback while walking', text: 'Toggle audio beeps so you can listen for faster pulse intervals without staring at your screen.' }
    ],
    faq: [
      { q: 'Which Sony earbuds support Web Bluetooth discovery?', a: 'Sony WF-1000XM3, XM4, XM5, WH headphones powered on, and LinkBuds advertise BLE GATT services when powered out of sleep mode.' }
    ],
    articleHtml: makeRssiTable('Sony WF-1000XM / LinkBuds', -61, 'Sony wireless earbuds typically calibrate near -61 dBm at 1 meter over 2.4 GHz BLE. Soft textiles and backpacks attenuate signals by roughly 6-10 dB compared to open air.')
  },
  {
    toolId: 'ble_rssi_meter',
    preset: 'fitbit',
    label: 'Fitbit Tracker',
    name: 'Bluetooth RSSI Tracker for Fitbit',
    title: 'Bluetooth RSSI Tracker for Fitbit | Toolkit Gen',
    description: 'Find a lost Fitbit Charge, Inspire, Versa, or Pixel Watch in Chrome or Edge by monitoring continuous BLE RSSI signal strength in dBm.',
    quickAnswer: 'This Fitbit RSSI preset targets always-on wearable BLE sync beacons calibrated near -63 dBm at 1 meter. Because fitness trackers broadcast background sync advertisements even when dropped between cushions, live dBm tracking in Chrome locates powered trackers within Bluetooth range.',
    queryParams: { preset: 'fitbit', tx: -63, n: 2.8, label: 'Fitbit / Fitness Band' },
    howTo: [
      { name: 'Pause phone background sync temporarily', text: 'If the Fitbit already locked to a single phone link, close the mobile companion app so its peripheral BLE advertising resumes.' },
      { name: 'Walk slowly between rooms', text: 'Watch Peak RSSI Hold until readings jump past -65 dBm (same room) and -48 dBm (within arm reach).' }
    ],
    faq: [
      { q: 'Why do Fitbit trackers remain discoverable longer than earbuds?', a: 'Dedicated wrist trackers periodically emit low-power GATT sync advertisements as long as battery charge remains above critical shutoff.' }
    ],
    articleHtml: makeRssiTable('Fitbit Charge / Versa / Inspire', -63, 'Compact wrist wearables employ smaller PCB ceramic antennas yielding slightly lower reference TX power (~ -63 dBm at 1m), making 360-degree orientation sweeps valuable when pinpointing behind beds or laundry.')
  },
  {
    toolId: 'ble_rssi_meter',
    preset: 'tile',
    label: 'Tile Tracker',
    name: 'Bluetooth RSSI Locator for Tile Tags',
    title: 'Bluetooth RSSI Locator for Tile Tags | Toolkit Gen',
    description: 'Track Tile Mate, Tile Slim, and Tile Pro BLE beacon signal strength locally using Web Bluetooth RSSI in Chrome or Edge.',
    quickAnswer: 'This Tile Tracker RSSI preset models proximity using a -58 dBm 1-meter beacon baseline tailored for Tile Mate, Slim, and Pro key finders. Scan nearby BLE packets in Chrome and follow signal bars toward -45 dBm to isolate keys, wallets, or backpacks.',
    queryParams: { preset: 'tile', tx: -58, n: 2.6, label: 'Tile Mate / Pro Beacon' },
    howTo: [
      { name: 'Open Chrome near the last known room', text: 'Stand near doorways first to detect -80 to -70 dBm edge packets across open sightlines.' },
      { name: 'Inspect walls vs drawers using Peak RSSI', text: 'Compare readings across opposite corners of a room so multipath wall reflections do not mislead your path.' }
    ],
    faq: [
      { q: 'Can this locate Tile tags behind plaster or concrete walls?', a: 'Dense concrete and metallic foil drop 2.4 GHz RSSI by 12-20 dB; check near open doorways where signals diffract clearly.' }
    ],
    articleHtml: makeRssiTable('Tile Mate / Tile Pro Beacon', -58, 'Tile tags advertise at predictable intervals tuned for reliable coin-cell longevity, maintaining ~ -58 dBm at 1 meter in unobstructed indoor rooms.')
  },
  {
    toolId: 'ble_rssi_meter',
    preset: 'ble-beacon',
    label: 'iBeacon / Eddystone',
    name: 'iBeacon & Eddystone BLE Signal Meter',
    title: 'iBeacon & Eddystone BLE Signal Meter | Toolkit Gen',
    description: 'Measure raw RSSI dBm attenuation, test path-loss exponents, and inspect GATT characteristics for iBeacon and Eddystone hardware in Chromium.',
    quickAnswer: 'This iBeacon and Eddystone RSSI preset uses the industry-standard -59 dBm 1-meter TX reference for ESP32, nRF52, and TI CC26xx BLE hardware debugging. Verify advertising range, antenna radiation patterns, and RSSI variance inside your browser without vendor apps.',
    queryParams: { preset: 'ble-beacon', tx: -59, n: 2.0, label: 'iBeacon / Eddystone Tag' },
    howTo: [
      { name: 'Position antenna at 1 meter line-of-sight baseline', text: 'Verify free-space TX Power calibration (~ -59 dBm) away from metallic workbench tops.' },
      { name: 'Benchmark multipath variance', text: 'Observe 10-second rolling Peak vs Current RSSI spread to size indoor Kalman smoothing filters.' }
    ],
    faq: [
      { q: 'What path-loss exponent n should I use for office or warehouse testing?', a: 'Use n = 2.0 for open line-of-sight benches, n = 2.5-3.0 for drywalled rooms, and n = 3.5+ for cluttered industrial racks.' }
    ],
    articleHtml: makeRssiTable('iBeacon / Eddystone Hardware Beacon', -59, 'Reference 0 dBm TX output on Nordic nRF52840 / ESP32-C3 chips generally measures -55 to -62 dBm at 1 meter depending on enclosure detuning.')
  },

  // resistor_camera_id (5 presets)
  {
    toolId: 'resistor_camera_id',
    preset: '220-ohm',
    label: '220 Ohm',
    name: '220 Ohm Resistor Color Code & Scanner',
    title: '220 Ohm Resistor Color Code & Scanner | Toolkit Gen',
    description: 'Verify 220 ohm 4-band (Red-Red-Brown) and 5-band (Red-Red-Black-Black) color codes, LED current limits, and camera stripe orientation locally.',
    quickAnswer: 'A 220 ohm resistor uses Red-Red-Brown (2-2-x10) in 4-band coding or Red-Red-Black-Black (2-2-0-x1) in 5-band precision coding. This preset opens the interactive resistor decoder and macro camera magnifier pre-loaded to 220 ohms for instant bench verification.',
    queryParams: { preset: '220-ohm', mode: 4, b1: 2, b2: 2, b3: 0, mul: 10, tol: 5 },
    howTo: [
      { name: 'Check stripe colors from left to tolerance gap', text: 'For 4-band 220 ohm parts, read Red, Red, Brown before the spaced Gold (+/-5%) band.' },
      { name: 'Verify 5-band metal film parts visually', text: 'Blue-body 1% metal film 220 ohm parts show Red, Red, Black, Black, Brown (with 5-band toggle selected).' }
    ],
    faq: [
      { q: 'Why are 220 ohm resistors common for 5V Arduino and ESP32 LEDs?', a: 'With a 2.0V red LED on a 5V pin, (5V - 2V) / 220 ohm limits LED current to ~13.6 mA, well below a 20 mA GPIO pin ceiling.' }
    ],
    articleHtml: makeResistorTable('220 Ohm', 'Red - Red - Brown - Gold (2 2 x10 +/-5%)', 'Red - Red - Black - Black - Brown (2 2 0 x1 +/-1%)', [
      { supply: '5.0V (Arduino Uno)', application: 'Standard Red LED (Vf 2.0V)', current: '13.6 mA (68 mW max)', note: 'Quarter-watt (0.25W) rating safe with 3.6x headroom' },
      { supply: '3.3V (ESP32 / Pico)', application: 'Green / White LED (Vf 2.8V)', current: '2.3 mA', note: 'Visible indicator glow without overloading weak pins' },
      { supply: '5.0V High-Speed', application: 'MOSFET Gate Stopper / Series Termination', current: 'Peak damping', note: 'Suppresses ringing on short prototype jumper leads' }
    ])
  },
  {
    toolId: 'resistor_camera_id',
    preset: '330-ohm',
    label: '330 Ohm',
    name: '330 Ohm Resistor Color Code & Scanner',
    title: '330 Ohm Resistor Color Code & Scanner | Toolkit Gen',
    description: 'Decode 330 ohm 4-band (Orange-Orange-Brown) and 5-band (Orange-Orange-Black-Black) resistor bands and inspect small axial leads with camera zoom.',
    quickAnswer: 'A 330 ohm resistor carries Orange-Orange-Brown (3-3-x10) bands in standard 4-band tolerance or Orange-Orange-Black-Black (3-3-0-x1) in 5-band coding. Use the macro camera viewer below to avoid confusing orange with red or brown on blue metal-film bodies.',
    queryParams: { preset: '330-ohm', mode: 4, b1: 3, b2: 3, b3: 0, mul: 10, tol: 5 },
    howTo: [
      { name: 'Distinguish Orange from Red under bright neutral light', text: 'Blue-body precision resistors make Orange bands look darker; switch Start Camera on 2x zoom over white paper.' }
    ],
    faq: [
      { q: 'When should I choose 330 ohm instead of 220 ohm for an LED?', a: 'Choose 330 ohm on 3.3V-5V microcontrollers with strict 12 mA total port current limits, or when dimming high-efficiency modern LEDs.' }
    ],
    articleHtml: makeResistorTable('330 Ohm', 'Orange - Orange - Brown - Gold (3 3 x10 +/-5%)', 'Orange - Orange - Black - Black - Brown (3 3 0 x1 +/-1%)', [
      { supply: '5.0V GPIO', application: 'Indicator LED (Vf 2.0V)', current: '9.1 mA (27 mW)', note: 'Low-heat standard indicator brightness' },
      { supply: '3.3V GPIO', application: 'Yellow / Red LED (Vf 1.9V)', current: '4.2 mA', note: 'Safe for low-current STM32 and RP2040 pins' },
      { supply: '5V Serial Data', application: 'WS2812B NeoPixel Data Line Series', current: 'Signal damping', note: 'Classic datasheet protection against reflection spikes' }
    ])
  },
  {
    toolId: 'resistor_camera_id',
    preset: '1k-ohm',
    label: '1k Ohm',
    name: '1k Ohm Resistor Color Code & Scanner',
    title: '1k Ohm Resistor Color Code & Scanner | Toolkit Gen',
    description: 'Check 1k ohm (1,000 ohm) 4-band Brown-Black-Red and 5-band Brown-Black-Black-Brown color stripes with live macro camera magnification.',
    quickAnswer: 'A 1k ohm (1,000 ohm) resistor encodes Brown-Black-Red (1-0-x100) in 4-band color format or Brown-Black-Black-Brown (1-0-0-x10) in 5-band metal film parts. This preset configures the live resistor decoder directly to 1k ohms for instant bench lookup.',
    queryParams: { preset: '1k-ohm', mode: 4, b1: 1, b2: 0, b3: 0, mul: 100, tol: 5 },
    howTo: [
      { name: 'Watch out for 4-band 100 ohm vs 5-band 1k ohm confusion', text: 'Note that Brown-Black-Black-Brown on a 4-band resistor is 10 ohms, whereas on a 5-band resistor it equals 1k ohms (100 x 10).' }
    ],
    faq: [
      { q: 'Why does Brown-Black-Red mean 1k and Brown-Black-Black-Brown also mean 1k?', a: 'In 4-band parts the 3rd band is the x100 multiplier (10 x 100 = 1,000). In 5-band parts the 3rd band is digit 0 and the 4th band is x10 (100 x 10 = 1,000).' }
    ],
    articleHtml: makeResistorTable('1k Ohm (1,000 Ohm)', 'Brown - Black - Red - Gold (1 0 x100 +/-5%)', 'Brown - Black - Black - Brown - Brown (1 0 0 x10 +/-1%)', [
      { supply: '5V Logic', application: 'NPN BJT Base Current Drive (2N2222)', current: '~4.3 mA base', note: 'Saturates small relays cleanly up to 40 mA load' },
      { supply: 'UART TX/RX', application: 'Current-Limiting Serial Protection', current: '3.3-5 mA max clamp', note: 'Prevents parasitic powering during board brownout' },
      { supply: 'Optocoupler', application: 'PC817 Input LED (5V Signal)', current: '~3.8 mA', note: 'Clean galvanic isolation threshold' }
    ])
  },
  {
    toolId: 'resistor_camera_id',
    preset: '4-7k-ohm',
    label: '4.7k Ohm',
    name: '4.7k Ohm Resistor Color Code & Scanner',
    title: '4.7k Ohm Resistor Color Code & Scanner | Toolkit Gen',
    description: 'Identify 4.7k ohm (Yellow-Violet-Red / Yellow-Violet-Black-Brown) pull-up resistors for I2C buses and 1-Wire sensors interactively.',
    quickAnswer: 'A 4.7k ohm resistor displays Yellow-Violet-Red (4-7-x100) in 4-band format or Yellow-Violet-Black-Brown (4-7-0-x10) in 5-band precision series. Widely used as standard I2C SDA/SCL and DS18B20 1-Wire pull-ups, this preset pre-configures the decoder immediately.',
    queryParams: { preset: '4-7k-ohm', mode: 4, b1: 4, b2: 7, b3: 0, mul: 100, tol: 5 },
    howTo: [
      { name: 'Inspect Yellow vs Orange under warm indoor LEDs', text: 'Warm 2700K desk bulbs can wash out Yellow bands; set the macro camera to 2x on white matte paper for crisp contrast.' }
    ],
    faq: [
      { q: 'Why are 4.7k ohm resistors standard for I2C and DS18B20 buses?', a: 'At 3.3V-5V, 4.7k delivers ~0.7-1.06 mA pull-up current, achieving fast rising edges across 100 kHz-400 kHz buses without draining battery sensors.' }
    ],
    articleHtml: makeResistorTable('4.7k Ohm (4,700 Ohm)', 'Yellow - Violet - Red - Gold (4 7 x100 +/-5%)', 'Yellow - Violet - Black - Brown - Brown (4 7 0 x10 +/-1%)', [
      { supply: '3.3V I2C Bus', application: 'SDA / SCL Open-Drain Pull-Up', current: '0.70 mA sink', note: 'Ideal up to 400 kHz Fast-Mode short PCB traces' },
      { supply: '5.0V 1-Wire', application: 'DS18B20 Temperature Sensor Data', current: '1.06 mA sink', note: 'Official Maxim/ADI datasheet pull-up standard' },
      { supply: '3.3V Logic', application: 'Strong Pull-Down / Noise Immunity', current: '0.70 mA', note: 'Reliable default state in EMI-heavy harnesses' }
    ])
  },
  {
    toolId: 'resistor_camera_id',
    preset: '10k-ohm',
    label: '10k Ohm',
    name: '10k Ohm Resistor Color Code & Scanner',
    title: '10k Ohm Resistor Color Code & Scanner | Toolkit Gen',
    description: 'Verify 10k ohm Brown-Black-Orange (4-band) and Brown-Black-Black-Red (5-band) resistor color rings and pull-up divider specs.',
    quickAnswer: 'A 10k ohm resistor decodes as Brown-Black-Orange (1-0-x1k) in 4-band format or Brown-Black-Black-Red (1-0-0-x100) in 5-band coding. Essential for button pull-ups, reset pins, and NTC thermistor dividers, this preset locks the live decoder to 10k ohms.',
    queryParams: { preset: '10k-ohm', mode: 4, b1: 1, b2: 0, b3: 0, mul: 1000, tol: 5 },
    howTo: [
      { name: 'Check multiplier Orange vs Red carefully', text: 'Brown-Black-Red is 1k ohm while Brown-Black-Orange is 10k ohm — double-check the 3rd band under camera magnification.' }
    ],
    faq: [
      { q: 'What is the difference between 10k ohm 4-band and 5-band stripes?', a: 'A 4-band 10k resistor uses Orange (x1,000) in band 3, whereas a 5-band 10k uses Black (0) in band 3 and Red (x100) in band 4.' }
    ],
    articleHtml: makeResistorTable('10k Ohm (10,000 Ohm)', 'Brown - Black - Orange - Gold (1 0 x1k +/-5%)', 'Brown - Black - Black - Red - Brown (1 0 0 x100 +/-1%)', [
      { supply: '3.3V / 5V MCU', application: 'RESET Pin / Tactile Button Pull-Up', current: '0.33-0.50 mA', note: 'Standard low-power pull-up for clean high logic level' },
      { supply: 'NTC Thermistor', application: 'Matched 10k @ 25C Voltage Divider', current: '<0.25 mA self-heat', note: 'Direct linearization reference for 3D printers & BMS' },
      { supply: 'Op-Amp Gain', application: 'Feedback / Input Bias Network', current: 'Microamp class', note: 'Low thermal Johnson noise paired with +/-1% film' }
    ])
  },

  // llm_vram_calculator (6 presets)
  {
    toolId: 'llm_vram_calculator',
    preset: 'llama-16gb',
    label: 'Llama 3 8B (16GB GPU)',
    name: 'Llama 3 8B VRAM Sizing for 16GB GPUs',
    title: 'Llama 3 8B VRAM Sizing for 16GB GPUs | Toolkit Gen',
    description: 'Calculate exact Llama 3 / 3.1 8B VRAM usage across Q4_K_M, Q8_0, and FP16 on 16GB GPUs and Apple Silicon Macs with KV cache breakdown.',
    quickAnswer: 'Meta Llama 3.1 8B consumes ~6.2 GiB in Q4_K_M and ~10.1 GiB in Q8_0 at 8k context, fitting effortlessly on a 16GB GPU with plenty of headroom for 32k-64k KV cache. This preset loads Llama 3 8B into the interactive calculator.',
    queryParams: { preset: 'llama-16gb', model: 'llama3_8b', quant: 'q8_0', context: 16384, kv: 'fp16' },
    howTo: [
      { name: 'Compare Q8_0 vs Q4_K_M headroom on 16GB GPUs', text: 'Watch how switching Q4_K_M to near-lossless Q8_0 fits completely inside 16GB VRAM alongside 16k-32k context.' },
      { name: 'Enable FP8 KV Cache for long documents', text: 'Toggle FP8 KV Cache to halve attention cache growth past 32k tokens.' }
    ],
    faq: [
      { q: 'Should I run Llama 3.1 8B at Q8_0 or Q4_K_M on an RTX 4060 Ti 16GB?', a: 'At 16k or 32k context, Q8_0 (~10-12 GiB) fits completely in 16GB VRAM and gives near-FP16 reasoning quality.' }
    ],
    articleHtml: makeLlmTable('Llama 3.1 8B Memory Sizing (16GB / 24GB / Mac)', 'Llama 3 8B uses 32 layers and 8 GQA KV heads (4x smaller KV cache than standard MHA).', [
      { variant: 'Q4_K_M (4.5 bpw)', weights: '4.2 GiB', kv8k: '6.2 GiB', kv32k: '9.2 GiB', target16: 'Yes (Full GPU)', target24: 'Yes (Full GPU)', mac: '16GB+ Mac' },
      { variant: 'Q8_0 (8.5 bpw)', weights: '8.0 GiB', kv8k: '10.1 GiB', kv32k: '13.1 GiB', target16: 'Yes (Full GPU)', target24: 'Yes (Full GPU)', mac: '16GB-24GB Mac' },
      { variant: 'FP16 (16 bpw)', weights: '15.0 GiB', kv8k: '17.4 GiB', kv32k: '20.4 GiB', target16: 'CPU Spill (Weights Tight)', target24: 'Yes (Full GPU)', mac: '24GB-36GB Mac' }
    ])
  },
  {
    toolId: 'llm_vram_calculator',
    preset: 'llama-24gb',
    label: 'Llama 3 70B (24GB/Mac)',
    name: 'Llama 3 70B VRAM Guide (24GB & Mac)',
    title: 'Llama 3 70B VRAM Guide (24GB & Mac) | Toolkit Gen',
    description: 'Plan Llama 3 70B quantization (IQ2_XS, Q4_K_M, Q8_0) across single/dual 24GB RTX 4090 GPUs and 48GB-128GB Apple Silicon Unified Memory.',
    quickAnswer: 'Llama 3 70B requires ~37 GiB for Q4_K_M weights alone, making a 64GB Mac Unified Memory system or dual 24GB GPUs (48 GB VRAM total) ideal for Q4_K_M. Single 24GB GPUs must drop to IQ2_XS or offload layers to system RAM.',
    queryParams: { preset: 'llama-24gb', model: 'llama3_70b', quant: 'q4_k_m', context: 8192, kv: 'fp8' },
    howTo: [
      { name: 'Inspect Q4_K_M layer offload limits', text: 'Check the Hybrid Layer Offload Estimate panel below to see how many of 80 layers fit on a 16-24GB discrete GPU.' }
    ],
    faq: [
      { q: 'Can a single 24GB RTX 3090 or 4090 run Llama 3 70B comfortably?', a: 'Pure Q4_K_M (~42 GiB total) exceeds 24GB VRAM, causing slow PCIe RAM offloading; dual 24GB GPUs or a 64GB-96GB MacBook/Mac Studio handles Q4_K_M smoothly.' }
    ],
    articleHtml: makeLlmTable('Llama 3 70B VRAM Matrix (24GB Discrete vs Mac Unified)', 'Dense 70B architectures benefit hugely from Apple Unified Memory pools or NVLink/PCIe multi-GPU splitting.', [
      { variant: 'IQ2_XS (2.31 bpw)', weights: '19.0 GiB', kv8k: '22.3 GiB', kv32k: '28.3 GiB', target16: 'Offload ~65%', target24: 'Yes @ 8k (Tight)', mac: '36GB Mac' },
      { variant: 'Q4_K_M (4.5 bpw)', weights: '37.0 GiB', kv8k: '41.5 GiB', kv32k: '47.5 GiB', target16: 'Needs 2-3x GPU', target24: 'Dual 24GB GPUs', mac: '64GB Mac Max/Ultra' },
      { variant: 'Q8_0 (8.5 bpw)', weights: '69.9 GiB', kv8k: '75.8 GiB', kv32k: '81.8 GiB', target16: 'Not Feasible', target24: 'Quad 24GB GPUs', mac: '96GB-128GB Ultra' }
    ])
  },
  {
    toolId: 'llm_vram_calculator',
    preset: 'qwen-16gb',
    label: 'Qwen 2.5 14B (16GB)',
    name: 'Qwen 2.5 14B VRAM Guide (16GB GPU)',
    title: 'Qwen 2.5 14B VRAM Guide (16GB GPU) | Toolkit Gen',
    description: 'Size Qwen 2.5 14B GGUF weights and KV cache across Q4_K_M, Q5_K_M, and Q8_0 for 16GB graphics cards and 24GB Apple Silicon machines.',
    quickAnswer: 'Qwen 2.5 14B in Q4_K_M requires ~10.4 GiB total VRAM at 8k context (weights ~7.7 GiB plus KV cache), fitting natively on 16GB RTX cards up to ~32k context while Q8_0 needs ~17.3 GiB (24GB GPU or Mac).',
    queryParams: { preset: 'qwen-16gb', model: 'qwen25_14b', quant: 'q4_k_m', context: 16384, kv: 'fp16' },
    howTo: [
      { name: 'Tune context slider between 8k and 32k', text: 'Verify that FP8 KV caching frees ~1.8 GiB on 16GB GPUs when running Q5_K_M or long coding prompts.' }
    ],
    faq: [
      { q: 'Does Qwen 2.5 14B fit in 16GB VRAM at Q5_K_M?', a: 'Yes, Q5_K_M uses ~9.4 GiB for weights plus ~2.5-4.5 GiB for 16k context, comfortably inside 16GB.' }
    ],
    articleHtml: makeLlmTable('Qwen 2.5 14B GPU & Mac Unified Sizing', 'With 48 layers and 8 GQA KV heads, Qwen 2.5 14B is one of the strongest coding models for single 16GB GPUs.', [
      { variant: 'Q4_K_M (4.5 bpw)', weights: '7.7 GiB', kv8k: '10.4 GiB', kv32k: '15.1 GiB', target16: 'Yes (to 32k)', target24: 'Yes (64k+)', mac: '16GB-24GB Mac' },
      { variant: 'Q5_K_M (5.5 bpw)', weights: '9.4 GiB', kv8k: '12.2 GiB', kv32k: '16.9 GiB', target16: 'Yes (to 16k)', target24: 'Yes (Full)', mac: '24GB Mac' },
      { variant: 'Q8_0 (8.5 bpw)', weights: '14.5 GiB', kv8k: '17.3 GiB', kv32k: '22.0 GiB', target16: 'Layer Spill', target24: 'Yes (to 32k)', mac: '24GB-36GB Mac' }
    ])
  },
  {
    toolId: 'llm_vram_calculator',
    preset: 'qwen-24gb',
    label: 'Qwen 72B / 32B (24GB/Mac)',
    name: 'Qwen 2.5 32B & 72B VRAM Sizing Guide',
    title: 'Qwen 2.5 32B & 72B VRAM Sizing Guide | Toolkit Gen',
    description: 'Check memory budgets for Qwen 2.5 32B and 72B on 24GB GPUs, dual-GPU rigs, and 36GB-128GB Apple Silicon Unified Memory systems.',
    quickAnswer: 'Qwen 2.5 72B demands ~38.0 GiB at Q4_K_M (64GB+ Mac or dual 24GB GPUs), whereas a single 24GB RTX 3090 or 4090 cleanly hosts Qwen 32B Q4_K_M (~21.6 GiB @ 8k) or Qwen 72B IQ2_XS (~19.6 GiB weights).',
    queryParams: { preset: 'qwen-24gb', model: 'qwen25_72b', quant: 'q4_k_m', context: 8192, kv: 'fp8' },
    howTo: [
      { name: 'Compare Qwen 72B vs Custom 32B parameters', text: 'Switch to Custom 32B (64 layers, 8 KV heads) if you want zero PCIe offload on a single 24GB card.' }
    ],
    faq: [
      { q: 'How much Apple Unified Memory is needed for Qwen 2.5 72B Q4_K_M?', a: 'Choose a 64GB Mac Max/Ultra for 8k-32k prompts, because macOS wires ~75% of RAM to Metal GPU buffers by default.' }
    ],
    articleHtml: makeLlmTable('Qwen 2.5 32B & 72B Hardware Tiers', 'Comparing 32B class single-24GB GPU fit against 72B dual-GPU / Apple Studio Unified Memory.', [
      { variant: 'Qwen 32B Q4_K_M', weights: '16.8 GiB', kv8k: '21.6 GiB', kv32k: '28.5 GiB', target16: 'Offload ~75%', target24: 'Yes (8k-16k)', mac: '36GB Mac' },
      { variant: 'Qwen 72B Q4_K_M', weights: '38.0 GiB', kv8k: '42.6 GiB', kv32k: '48.7 GiB', target16: '2-3 GPUs', target24: 'Dual 24GB GPUs', mac: '64GB Mac' },
      { variant: 'Qwen 72B Q8_0', weights: '71.9 GiB', kv8k: '77.9 GiB', kv32k: '84.0 GiB', target16: 'Server Node', target24: '4x 24GB GPUs', mac: '96GB-128GB Mac' }
    ])
  },
  {
    toolId: 'llm_vram_calculator',
    preset: 'deepseek-24gb',
    label: 'DeepSeek 33B (24GB)',
    name: 'DeepSeek 33B / R1 VRAM Guide (24GB GPU)',
    title: 'DeepSeek 33B / R1 VRAM Guide (24GB GPU) | Toolkit Gen',
    description: 'Calculate DeepSeek 33B and R1-Distill 32B GGUF weights, FP8 KV cache savings, and layer offload limits on 16GB/24GB GPUs and Macs.',
    quickAnswer: 'DeepSeek 33B (and 32B R1 distills) need ~17.4 GiB for Q4_K_M weights (~22.1 GiB at 8k context), letting a 24GB RTX 3090 or 4090 keep 100% of layers resident on GPU while 16GB GPUs retain roughly 70% of layers.',
    queryParams: { preset: 'deepseek-24gb', model: 'deepseek_coder_33b', quant: 'q4_k_m', context: 8192, kv: 'fp8' },
    howTo: [
      { name: 'Leave 1.5-2.0 GiB overhead on 24GB desktop GPUs', text: 'Keep Q4_K_M + 8k context under 22.5 GiB if your display runs off the same RTX card.' }
    ],
    faq: [
      { q: 'Does FP8 KV cache help DeepSeek reasoning chains on 24GB VRAM?', a: 'Yes — reasoning models emit long chains-of-thought; FP8 KV compression prevents early spilling as context crosses 16k tokens.' }
    ],
    articleHtml: makeLlmTable('DeepSeek 33B / 32B Reasoning VRAM Matrix', 'DeepSeek 32B/33B distills represent the optimal quality-per-gigabyte tier on 24GB enthusiast GPUs and 36GB Macs.', [
      { variant: 'Q3_K_S (3.44 bpw)', weights: '13.3 GiB', kv8k: '17.6 GiB', kv32k: '23.0 GiB', target16: 'Offload ~90%', target24: 'Yes (to 32k)', mac: '24GB-36GB Mac' },
      { variant: 'Q4_K_M (4.5 bpw)', weights: '17.4 GiB', kv8k: '22.1 GiB', kv32k: '27.5 GiB', target16: 'Offload ~72%', target24: 'Yes (8k-16k)', mac: '36GB Mac' },
      { variant: 'Q8_0 (8.5 bpw)', weights: '32.8 GiB', kv8k: '38.2 GiB', kv32k: '43.6 GiB', target16: 'RAM Offload', target24: 'Dual 24GB GPUs', mac: '48GB-64GB Mac' }
    ])
  },
  {
    toolId: 'llm_vram_calculator',
    preset: 'deepseek-mac',
    label: 'DeepSeek 70B (Mac/Dual)',
    name: 'DeepSeek R1 70B VRAM Guide for Mac',
    title: 'DeepSeek R1 70B VRAM Guide for Mac | Toolkit Gen',
    description: 'Model DeepSeek R1-Distill 70B memory sizing across 48GB, 64GB, 96GB, and 128GB Apple Silicon Unified Memory and multi-GPU workstations.',
    quickAnswer: 'DeepSeek R1-Distill 70B inherits Llama-3 70B GQA layer sizing (~36.7 GiB weights in Q4_K_M), running best on 64GB+ Apple Silicon Unified Memory or dual 24GB GPUs with FP8 KV compression enabled for long thinking traces.',
    queryParams: { preset: 'deepseek-mac', model: 'custom', b: 70.6, layers: 80, kvHeads: 8, quant: 'q4_k_m', context: 16384, kv: 'fp8' },
    howTo: [
      { name: 'Check Metal wired-memory limit on macOS', text: 'On 64GB Macs, ensure total VRAM demand stays below ~52 GiB (or tune iogpu.wired_limit_mb cautiously) so macOS keeps smooth responsiveness.' }
    ],
    faq: [
      { q: 'Why does DeepSeek R1 70B need higher context VRAM headroom?', a: 'DeepSeek R1 outputs 2,000-8,000 thinking tokens per query, quickly expanding runtime KV cache past standard chat prompt budgets.' }
    ],
    articleHtml: makeLlmTable('DeepSeek R1 70B Apple Unified & Multi-GPU Guide', 'Sized with Custom 70.6B / 80 Layers / 8 GQA KV Heads for long Chain-of-Thought generation.', [
      { variant: 'IQ2_XS (2.31 bpw)', weights: '19.0 GiB', kv8k: '22.3 GiB', kv32k: '25.8 GiB', target16: 'Offload ~65%', target24: 'Yes @ 8k', mac: '36GB Mac' },
      { variant: 'Q4_K_M (4.5 bpw)', weights: '37.0 GiB', kv8k: '41.5 GiB', kv32k: '45.0 GiB', target16: 'Not Fit', target24: 'Dual 24GB GPUs', mac: '64GB Mac Max/Ultra' },
      { variant: 'Q6_K (6.56 bpw)', weights: '53.9 GiB', kv8k: '59.0 GiB', kv32k: '62.6 GiB', target16: 'Not Fit', target24: 'Triple 24GB GPUs', mac: '96GB-128GB Mac' }
    ])
  },

  // ppi_viewing_distance_calc (5 presets)
  {
    toolId: 'ppi_viewing_distance_calc',
    preset: '24-1080p',
    label: '24" 1080p',
    name: '24-Inch 1080p Monitor PPI & Distance',
    title: '24-Inch 1080p Monitor PPI & Distance | Toolkit Gen',
    description: 'Check exact PPI (91.79), 0.2767 mm dot pitch, 20/20 Retina viewing distance (95 cm), and recommended 100% UI scaling for 24-inch 1080p monitors.',
    quickAnswer: 'A 24-inch 1920x1080 (Full HD) display delivers 91.79 PPI with a 0.2767 mm pixel pitch and a 20/20 Retina blending threshold of 95.1 cm (37.5 inches). It runs sharply at native 100% OS scaling without fractional downsampling overhead.',
    queryParams: { preset: '24-1080p', w: 1920, h: 1080, d: 24 },
    howTo: [
      { name: 'Compare Retina threshold against your desk depth', text: 'At typical 60-75 cm seating, text edges benefit from ClearType or anti-aliasing because pixels sit inside the 95 cm arcminute threshold.' }
    ],
    faq: [
      { q: 'Is 100% Windows/macOS scaling optimal for 24-inch 1080p?', a: 'Yes — ~92 PPI closely matches the classic 96 DPI desktop standard, making 100% integer scaling crisp for spreadsheets and competitive gaming.' }
    ],
    articleHtml: makePpiTable('24-Inch 1080p Full HD Display', 1920, 1080, 24)
  },
  {
    toolId: 'ppi_viewing_distance_calc',
    preset: '27-1440p',
    label: '27" 1440p',
    name: '27-Inch 1440p Monitor PPI & Distance',
    title: '27-Inch 1440p Monitor PPI & Distance | Toolkit Gen',
    description: 'Calculate 27-inch 2560x1440 QHD PPI (108.79), 0.2335 mm pixel pitch, 80.3 cm Retina distance, and optimal desktop scaling locally.',
    quickAnswer: 'A 27-inch 2560x1440 (QHD) monitor achieves 108.79 PPI with a 0.2335 mm pixel pitch and blends individual pixels cleanly past 80.3 cm (31.6 inches). It represents the desktop sweet spot for sharp 100% native UI layout without heavy GPU 4K rendering loads.',
    queryParams: { preset: '27-1440p', w: 2560, h: 1440, d: 27 },
    howTo: [
      { name: 'Position monitor 75-85 cm from your eyes', text: 'Setting your display stand back slightly brings a 27-inch 1440p monitor right into its 80 cm optical acuity blend zone.' }
    ],
    faq: [
      { q: 'Why do macOS users notice font softness on 27-inch 1440p vs Windows?', a: 'macOS dropped subpixel font smoothing for non-Retina (<180 PPI) panels, making 1440p at 27 inches crisp on Windows 100% while macOS favors 4K/5K HiDPI.' }
    ],
    articleHtml: makePpiTable('27-Inch 1440p QHD Monitor', 2560, 1440, 27)
  },
  {
    toolId: 'ppi_viewing_distance_calc',
    preset: '27-4k',
    label: '27" 4K',
    name: '27-Inch 4K Monitor PPI & Retina Distance',
    title: '27-Inch 4K Monitor PPI & Retina Distance | Toolkit Gen',
    description: 'Inspect 27-inch 3840x2160 4K UHD pixel density (163.18 PPI), 53.5 cm close Retina blending distance, and 150%-200% HiDPI scaling tradeoffs.',
    quickAnswer: 'A 27-inch 3840x2160 (4K UHD) display packs 163.18 PPI with a fine 0.1557 mm dot pitch, reaching full 20/20 Retina invisibility at just 53.5 cm (21.1 inches). Windows looks crispest at 150% scaling while macOS commonly pairs 1440p LoDPI logical HiDPI space.',
    queryParams: { preset: '27-4k', w: 3840, h: 2160, d: 27 },
    howTo: [
      { name: 'Pair 150% Windows scaling or 2560x1440 HiDPI on Mac', text: 'Check how 150% Windows scaling yields clean 2560x1440 logical screen real estate with ultra-crisp vector text.' }
    ],
    faq: [
      { q: 'Is 27-inch 4K truly Retina at desk distance?', a: 'Yes — its 53.5 cm Retina threshold is closer than normal 65-75 cm seating, so pixels disappear completely to 20/20 vision.' }
    ],
    articleHtml: makePpiTable('27-Inch 4K UHD Monitor', 3840, 2160, 27)
  },
  {
    toolId: 'ppi_viewing_distance_calc',
    preset: '32-4k',
    label: '32" 4K',
    name: '32-Inch 4K Monitor PPI & Distance',
    title: '32-Inch 4K Monitor PPI & Distance | Toolkit Gen',
    description: 'Calculate 32-inch 4K UHD PPI (137.68), 0.1845 mm pitch, 63.4 cm Retina blending distance, and ergonomic coding workspace scaling.',
    quickAnswer: 'A 32-inch 3840x2160 (4K UHD) monitor computes to 137.68 PPI with a 0.1845 mm pitch and hits 20/20 Retina blending at 63.4 cm (25.0 inches). It lets power users comfortably run 125% or 150% scaling across huge multi-pane coding workspaces.',
    queryParams: { preset: '32-4k', w: 3840, h: 2160, d: 32 },
    howTo: [
      { name: 'Compare 125% vs 150% UI density', text: 'Try 125% on Windows for maximum timeline/IDE columns, or 150% for effortless long-session reading comfort.' }
    ],
    faq: [
      { q: 'Do 32-inch 4K QD-OLED monitors show text fringing?', a: 'At 137.7 PPI sitting 65-75 cm away, minor triangular/vertical subpixel tinting fades noticeably below earlier 34-inch 110 PPI ultrawide OLEDs.' }
    ],
    articleHtml: makePpiTable('32-Inch 4K UHD Productivity Display', 3840, 2160, 32)
  },
  {
    toolId: 'ppi_viewing_distance_calc',
    preset: '34-uwqhd',
    label: '34" UWQHD',
    name: '34-Inch Ultrawide 1440p PPI & Distance',
    title: '34-Inch Ultrawide 1440p PPI & Distance | Toolkit Gen',
    description: 'Calculate 34-inch 3440x1440 UWQHD ultrawide PPI (109.68), 0.2316 mm dot pitch, physical panel width, and 79.6 cm viewing distance.',
    quickAnswer: 'A 34-inch 3440x1440 (21:9 UWQHD) monitor delivers 109.68 PPI—virtually identical pixel density to a 27-inch 1440p screen, stretched wider to ~79.5 cm panel width. Pixels blend past 79.6 cm (31.3 inches) at zero-scaling 100% UI clarity.',
    queryParams: { preset: '34-uwqhd', w: 3440, h: 1440, d: 34 },
    howTo: [
      { name: 'Check curved desk placement (~75-85 cm)', text: 'Sitting ~80 cm from the center keeps side edges equidistant and minimizes head panning across 79.5 cm width.' }
    ],
    faq: [
      { q: 'Why does a 34-inch 3440x1440 monitor match a 27-inch 1440p vertical height?', a: 'Because 3440x1440 expands 2560x1440 horizontally to 21:9, keeping identical 1440 vertical pixels and ~109 PPI across the same physical height (~33.5 cm).' }
    ],
    articleHtml: makePpiTable('34-Inch 21:9 UWQHD Ultrawide Monitor', 3440, 1440, 34)
  },
  ...ENV_SCRUBBER_PRESETS,
  ...MCP_CONVERTER_PRESETS,
  ...SMD_DECODER_PRESETS,
  ...TOUCHSCREEN_PRESETS,
  ...BT_LATENCY_PRESETS,
  ...GAMEPAD_CIRCULARITY_PRESETS,
  ...IEM_DIAGNOSTIC_PRESETS,
  ...HALL_EFFECT_SOCD_PRESETS,
  ...CSV_CLEANER_PRESETS,
  ...BANK_CONVERTER_PRESETS,
  ...GS1_SUITE_PRESETS,
  ...I18N_SUITE_PRESETS,
  ...ECOMMERCE_FEED_PRESETS,
  ...SUBTITLE_QC_PRESETS,
  ...EMAIL_DMARC_PRESETS,
  ...WEBHOOK_SUITE_PRESETS,
  ...AI_CLEANER_PRESETS,
  ...UTM_GA4_PRESETS,
];

export function getPresetConfig(toolId: string, presetSlug: string): PresetConfig | undefined {
  return TOOL_PRESETS.find((p) => p.toolId === toolId && p.preset === presetSlug);
}

export function getPresetLinks(toolId: string, activePreset?: string) {
  const list = TOOL_PRESETS.filter((p) => p.toolId === toolId && !p.noindex);
  if (!list.length) return [];
  return [
    { href: `/tool/${toolId}`, label: 'Default', active: !activePreset },
    ...list.map((p) => ({
      href: `/preset/${toolId}/${p.preset}`,
      label: p.label,
      active: activePreset === p.preset,
    })),
  ];
}
