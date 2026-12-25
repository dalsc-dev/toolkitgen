import type { PresetConfig } from '@lib/presets';

interface SmdPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  code: string;
  mode: 'resistor' | 'capacitor';
  exactValue: string;
  circuitRole: string;
  toleranceNote: string;
  rows: Array<{ code: string; value: string; notation: string; useCase: string }>;
}

function buildSmdPresetArticle(spec: SmdPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-mono font-bold text-slate-900">${r.code}</td>
      <td class="px-5 py-3 font-mono text-emerald-800 font-bold">${r.value}</td>
      <td class="px-5 py-3 text-slate-700">${r.notation}</td>
      <td class="px-5 py-3 text-slate-600">${r.useCase}</td>
    </tr>`
    )
    .join('\n');

  return `<section class="space-y-6">
  <h2>${spec.name}: Exact Value (${spec.exactValue}) &amp; Circuit Role</h2>
  <p>${spec.circuitRole}</p>
  <p><strong>Tolerance &amp; verification note:</strong> ${spec.toleranceNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} reference table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Marking Code</th>
          <th class="px-5 py-3">Decoded Value</th>
          <th class="px-5 py-3">Standard / Series</th>
          <th class="px-5 py-3">Typical PCB Role</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <p>Decoding through-hole axial resistors with colored bands instead of SMD chips? Open our companion <a href="/tool/resistor_camera_id">Resistor Color Code Camera Scanner</a>.</p>
</section>`;
}

const SPECS: SmdPresetSpec[] = [
  {
    preset: '103-smd-resistor',
    label: '103 (10 kΩ)',
    name: '103 SMD Resistor Code (10 kΩ)',
    title: '103 SMD Resistor Value (10 kΩ) | Toolkit Gen',
    description: 'Decode the 103 SMD resistor marking (10 x 10^3 = 10 kΩ), tolerance grades, equivalent 4-digit (1002) and EIA-96 (01C) codes, and pull-up circuit roles.',
    quickAnswer: 'An SMD resistor marked 103 equals 10 kΩ (10,000 Ohms): the first two digits (10) multiplied by 10^3 (1,000). The same 10 kΩ value appears as 1002 in 4-digit 1% notation and 01C in EIA-96 0603 notation.',
    code: '103',
    mode: 'resistor',
    exactValue: '10 kΩ (10,000 Ω)',
    circuitRole: '10 kΩ is the most common pull-up/pull-down value on microcontroller GPIO pins, reset lines, MOSFET gate bleeders, and thermistor voltage dividers.',
    toleranceNote: '3-digit 103 chips are typically ±5% E24 thick-film resistors (9.5 kΩ to 10.5 kΩ). For ±1% precision dividers, manufacturers print 1002 (4-digit) or 01C (EIA-96).',
    rows: [
      { code: '103', value: '10 kΩ', notation: '3-digit (±5%)', useCase: 'GPIO pull-up / pull-down, MOSFET gate bleed' },
      { code: '1002', value: '10 kΩ', notation: '4-digit (±1%)', useCase: 'Op-amp feedback & ADC divider networks' },
      { code: '01C', value: '10 kΩ', notation: 'EIA-96 (±1%)', useCase: 'Compact 0603 1% precision boards' },
      { code: '102', value: '1 kΩ', notation: '3-digit (±5%)', useCase: 'LED current limiting & base drive' },
    ],
  },
  {
    preset: '472-smd-resistor',
    label: '472 (4.7 kΩ)',
    name: '472 SMD Resistor Code (4.7 kΩ)',
    title: '472 SMD Resistor Value (4.7 kΩ) | Toolkit Gen',
    description: 'Decode the 472 SMD resistor marking (47 x 10^2 = 4.7 kΩ), I2C bus pull-up usage, 4-digit 4701 equivalent, and tolerance range.',
    quickAnswer: 'An SMD resistor marked 472 equals 4.7 kΩ (4,700 Ohms): 47 multiplied by 10^2 (100). It is widely used for 3.3V and 5V I2C SDA/SCL pull-up resistors and 1-Wire sensor buses.',
    code: '472',
    mode: 'resistor',
    exactValue: '4.7 kΩ (4,700 Ω)',
    circuitRole: '4.7 kΩ balances rise time and low sink current on 100 kHz / 400 kHz I2C buses, DS18B20 1-Wire sensors, and BJT base biasing circuits.',
    toleranceNote: 'Standard 472 markings indicate ±5% tolerance (4.465 kΩ to 4.935 kΩ). Precision ±1% equivalents use 4701 (4-digit) or 65B (4.64 kΩ) / 66B (4.75 kΩ) in E96.',
    rows: [
      { code: '472', value: '4.7 kΩ', notation: '3-digit (±5%)', useCase: 'I2C SDA/SCL & 1-Wire pull-up resistors' },
      { code: '4701', value: '4.7 kΩ', notation: '4-digit (±1%)', useCase: 'Tighter bias networks' },
      { code: '471', value: '470 Ω', notation: '3-digit (±5%)', useCase: '5V indicator LED current limit' },
      { code: '473', value: '47 kΩ', notation: '3-digit (±5%)', useCase: 'Audio input biasing & soft pull-down' },
    ],
  },
  {
    preset: '102-smd-resistor',
    label: '102 (1 kΩ)',
    name: '102 SMD Resistor Code (1 kΩ)',
    title: '102 SMD Resistor Value (1 kΩ) | Toolkit Gen',
    description: 'Decode the 102 SMD resistor marking (10 x 10^2 = 1 kΩ), LED current limiting, 1001 and 01B equivalents, and power dissipation notes.',
    quickAnswer: 'An SMD resistor marked 102 equals 1 kΩ (1,000 Ohms): 10 multiplied by 10^2 (100). Its ±1% precision counterparts are marked 1001 (4-digit) or 01B (EIA-96).',
    code: '102',
    mode: 'resistor',
    exactValue: '1 kΩ (1,000 Ω)',
    circuitRole: '1 kΩ is standard for 3.3V–12V indicator LED current limiting, UART series protection, and transistor base current limiting.',
    toleranceNote: 'At 5V across a 1 kΩ resistor, dissipation is 25 mW—well within 0603 (100 mW) and 0805 (125 mW) ratings, though 12V draws 144 mW and requires 0805/1206.',
    rows: [
      { code: '102', value: '1 kΩ', notation: '3-digit (±5%)', useCase: 'Indicator LEDs & series signal damping' },
      { code: '1001', value: '1 kΩ', notation: '4-digit (±1%)', useCase: 'Reference gain & divider legs' },
      { code: '01B', value: '1 kΩ', notation: 'EIA-96 (±1%)', useCase: 'Compact 0603 ±1% boards' },
      { code: '101', value: '100 Ω', notation: '3-digit (±5%)', useCase: 'Gate series damping & RC snubbers' },
    ],
  },
  {
    preset: '01c-eia-96-resistor',
    label: '01C (EIA-96 10 kΩ)',
    name: '01C EIA-96 SMD Resistor (10 kΩ 1%)',
    title: '01C EIA-96 SMD Resistor (10 kΩ) | Toolkit Gen',
    description: 'Decode the 01C EIA-96 SMD resistor code (01 = 100, C = x100 -> 10 kΩ ±1%) with full EIA-96 multiplier letter reference table.',
    quickAnswer: 'In the EIA-96 system for ±1% 0603 resistors, 01C decodes to 10 kΩ: code 01 maps to base value 100, and multiplier letter C multiplies by 100 (100 x 100 = 10,000 Ω).',
    code: '01C',
    mode: 'resistor',
    exactValue: '10 kΩ ±1% (E96)',
    circuitRole: 'EIA-96 markings appear on compact 0603 (±1%) resistors where four digits (1002) are too wide to print legibly. Common in precision buck feedback dividers and instrumentation amplifiers.',
    toleranceNote: 'EIA-96 always denotes ±1% E96 series parts. Watch out for visually similar codes rotated 180 degrees—always verify orientation with a multimeter if unsure.',
    rows: [
      { code: '01A', value: '100 Ω', notation: 'EIA-96 (100 x 1)', useCase: 'Current sense / line termination' },
      { code: '01B / 01H', value: '1 kΩ', notation: 'EIA-96 (100 x 10)', useCase: 'Precision bias & gain stages' },
      { code: '01C', value: '10 kΩ', notation: 'EIA-96 (100 x 100)', useCase: 'ADC dividers & precision pull-ups' },
      { code: '01D', value: '100 kΩ', notation: 'EIA-96 (100 x 1,000)', useCase: 'High-impedance feedback & RC timers' },
    ],
  },
  {
    preset: '104-ceramic-capacitor',
    label: '104 Cap (100 nF)',
    name: '104 Ceramic Capacitor Code (100 nF / 0.1 µF)',
    title: '104 Ceramic Capacitor (100 nF) | Toolkit Gen',
    description: 'Decode ceramic capacitor code 104 (100,000 pF = 100 nF = 0.1 µF), tolerance letters (K/Z/M), and IC power-rail decoupling usage.',
    quickAnswer: 'A ceramic capacitor marked 104 equals 100,000 pF, which is 100 nF or 0.1 µF (10 x 10^4 pF). It is the standard local decoupling capacitor placed next to digital IC power pins.',
    code: '104',
    mode: 'capacitor',
    exactValue: '100 nF (0.1 µF / 100,000 pF)',
    circuitRole: '100 nF (0.1 µF) capacitors bypass high-frequency switching noise directly across VCC and GND pins on microcontrollers, op-amps, and logic ICs.',
    toleranceNote: 'Suffix K indicates ±10% (typically X7R dielectric), M is ±20%, and Z is +80%/-20% (Y5V/Z5U, which loses significant capacitance under DC bias).',
    rows: [
      { code: '104', value: '100 nF (0.1 µF)', notation: '10 x 10^4 pF', useCase: 'IC VCC-GND high-frequency decoupling' },
      { code: '104K', value: '100 nF ±10%', notation: 'X7R / X5R', useCase: 'General decoupling & timing filters' },
      { code: '103', value: '10 nF (0.01 µF)', notation: '10 x 10^3 pF', useCase: 'RF bypass & ADC input filtering' },
      { code: '474', value: '470 nF (0.47 µF)', notation: '47 x 10^4 pF', useCase: 'Regulator stability & audio coupling' },
    ],
  },
  {
    preset: '103-ceramic-capacitor',
    label: '103 Cap (10 nF)',
    name: '103 Ceramic Capacitor Code (10 nF / 0.01 µF)',
    title: '103 Ceramic Capacitor (10 nF) | Toolkit Gen',
    description: 'Decode ceramic capacitor code 103 (10,000 pF = 10 nF = 0.01 µF), RF bypass and RC filter roles, and tolerance suffix meanings.',
    quickAnswer: 'A ceramic capacitor marked 103 equals 10,000 pF, which is 10 nF or 0.01 µF (10 x 10^3 pF). It is commonly used for RF decoupling, 555 timer control-voltage pins, and RC low-pass filters.',
    code: '103',
    mode: 'capacitor',
    exactValue: '10 nF (0.01 µF / 10,000 pF)',
    circuitRole: '10 nF provides lower self-resonant impedance at higher frequencies than 100 nF, making it ideal for parallel RF bypass, ADC sample-and-hold filtering, and 555 pin-5 stabilization.',
    toleranceNote: 'C0G/NP0 10 nF caps offer ±5% (J) stability with near-zero temperature drift; X7R parts typically carry ±10% (K). Note that 103 on a resistor means 10 kΩ, not 10 nF.',
    rows: [
      { code: '103', value: '10 nF (0.01 µF)', notation: '10 x 10^3 pF', useCase: 'RF bypass, 555 pin-5, RC filtering' },
      { code: '102', value: '1 nF (0.001 µF)', notation: '10 x 10^2 pF', useCase: 'High-frequency EMI filtering' },
      { code: '104', value: '100 nF (0.1 µF)', notation: '10 x 10^4 pF', useCase: 'Standard digital IC decoupling' },
      { code: '223', value: '22 nF (0.022 µF)', notation: '22 x 10^3 pF', useCase: 'Audio tone control & crossover' },
    ],
  },
];

export const SMD_DECODER_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'smd_resistor_capacitor_decoder',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset, mode: spec.mode, code: spec.code },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: `Confirm the ${spec.code} marking`,
      text: `The decoder opens preloaded with ${spec.code} (${spec.exactValue}). Edit the input box to test nearby values or tolerance suffixes.`,
    },
    {
      name: 'Use the Macro Camera Magnifier for tiny chips',
      text: 'Switch to the Macro Camera Magnifier tab and enable Freeze Frame + High-Contrast Filter if the silkscreen marking on an 0402/0603 part is hard to read.',
    },
    {
      name: 'Export or share the decoded result',
      text: 'Click Export Result Card (PNG) or Copy Shareable Link to attach the verified value to repair notes or schematics.',
    },
  ],
  faq: [],
  articleHtml: buildSmdPresetArticle(spec),
}));
