export type SmdNotation = '3-digit' | '4-digit' | 'eia-96' | 'r-notation' | 'jumper';

export interface SmdDecodeResult {
  ok: boolean;
  input: string;
  normalized: string;
  ohms?: number;
  formatted?: string;
  notation?: SmdNotation;
  tolerance?: string;
  breakdown?: string;
  error?: string;
}

export interface CapDecodeResult {
  ok: boolean;
  input: string;
  normalized: string;
  picofarads?: number;
  nanofarads?: number;
  microfarads?: number;
  formatted?: string;
  tolerance?: string;
  voltage?: string;
  breakdown?: string;
  error?: string;
}

/** Complete EIA-96 1% E96 standard base values indexed 01..96 (array index 0..95). */
export const EIA96_VALUES: readonly number[] = [
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130,
  133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174,
  178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232,
  237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309,
  316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412,
  422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549,
  562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732,
  750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976,
];

/** Complete EIA-96 multiplier letter table. */
export const EIA96_MULTIPLIERS: Record<string, number> = {
  Z: 0.001,
  Y: 0.01,
  R: 0.01,
  X: 0.1,
  S: 0.1,
  A: 1,
  B: 10,
  H: 10,
  C: 100,
  D: 1000,
  E: 10000,
  F: 100000,
};

const CAP_TOLERANCE_CODES: Record<string, string> = {
  B: '±0.1 pF',
  C: '±0.25 pF',
  D: '±0.5 pF',
  F: '±1%',
  G: '±2%',
  J: '±5%',
  K: '±10%',
  M: '±20%',
  Z: '+80% / -20%',
};

const CAP_VOLTAGE_CODES: Record<string, string> = {
  '0G': '4 V',
  '0J': '6.3 V',
  '1A': '10 V',
  '1C': '16 V',
  '1E': '25 V',
  '1V': '35 V',
  '1H': '50 V',
  '2A': '100 V',
  '2D': '200 V',
  '2E': '250 V',
  '2G': '400 V',
  '2J': '630 V',
};

function trimFloat(n: number, maxDecimals = 4): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Number(n.toFixed(maxDecimals));
  return String(rounded);
}

export function formatOhms(ohms: number): string {
  if (ohms === 0) return '0 Ω (Jumper)';
  if (ohms >= 1_000_000) return `${trimFloat(ohms / 1_000_000, 3)} MΩ`;
  if (ohms >= 1_000) return `${trimFloat(ohms / 1_000, 3)} kΩ`;
  return `${trimFloat(ohms, 4)} Ω`;
}

export function formatCapacitance(pf: number): string {
  if (pf >= 1_000_000) return `${trimFloat(pf / 1_000_000, 4)} µF`;
  if (pf >= 1_000) return `${trimFloat(pf / 1_000, 4)} nF (${trimFloat(pf / 1_000_000, 4)} µF)`;
  return `${trimFloat(pf, 3)} pF`;
}

export function decodeSmd(rawCode: string): SmdDecodeResult {
  const input = String(rawCode ?? '');
  const code = input.trim().toUpperCase().replace(/\s+/g, '');

  if (!code) {
    return { ok: false, input, normalized: code, error: 'Enter an SMD resistor marking (e.g., 103, 4R7, 01C, 1002).' };
  }

  // Zero-ohm jumper: 0, 00, 000, 0000
  if (/^0{1,4}$/.test(code)) {
    return {
      ok: true,
      input,
      normalized: code,
      ohms: 0,
      formatted: '0 Ω (Jumper)',
      notation: 'jumper',
      tolerance: 'Typically <50 mΩ',
      breakdown: `${code} = Zero-ohm jumper link used for PCB trace bridging or configuration strapping.`,
    };
  }

  // EIA-96: 2 digits (01..96) + 1 multiplier letter
  const eiaMatch = code.match(/^(\d{2})([ZYRXSABHCDEF])$/);
  if (eiaMatch) {
    const idx = parseInt(eiaMatch[1], 10);
    const multLetter = eiaMatch[2];
    if (idx < 1 || idx > 96) {
      return {
        ok: false,
        input,
        normalized: code,
        error: `EIA-96 index "${eiaMatch[1]}" is out of range (valid: 01 to 96).`,
      };
    }
    const base = EIA96_VALUES[idx - 1];
    const mult = EIA96_MULTIPLIERS[multLetter];
    const ohms = Number((base * mult).toPrecision(6));
    return {
      ok: true,
      input,
      normalized: code,
      ohms,
      formatted: formatOhms(ohms),
      notation: 'eia-96',
      tolerance: '±1% (E96 standard)',
      breakdown: `EIA-96 code ${eiaMatch[1]} (${base}) x ${multLetter} (${mult}) = ${formatOhms(ohms)}`,
    };
  }

  // R / K / M decimal notation (e.g., 4R7, R10, 0R22, 2K2, 1M5)
  const rMatch = code.match(/^(\d*)([RKM])(\d+)$/);
  if (rMatch && (rMatch[1].length > 0 || rMatch[3].length > 0)) {
    const unitScale = rMatch[2] === 'M' ? 1_000_000 : rMatch[2] === 'K' ? 1_000 : 1;
    const numStr = `${rMatch[1] || '0'}.${rMatch[3]}`;
    const ohms = Number((parseFloat(numStr) * unitScale).toPrecision(6));
    return {
      ok: true,
      input,
      normalized: code,
      ohms,
      formatted: formatOhms(ohms),
      notation: 'r-notation',
      tolerance: '±1% or ±5% (check part datasheet)',
      breakdown: `${rMatch[2]} marks the decimal point (${numStr} x ${unitScale}) = ${formatOhms(ohms)}`,
    };
  }

  // 3-digit standard SMD (e.g., 103 -> 10 * 10^3)
  if (/^\d{3}$/.test(code)) {
    const sig = parseInt(code.slice(0, 2), 10);
    const exp = parseInt(code[2], 10);
    const ohms = sig * Math.pow(10, exp);
    return {
      ok: true,
      input,
      normalized: code,
      ohms,
      formatted: formatOhms(ohms),
      notation: '3-digit',
      tolerance: '±5% (typical E24)',
      breakdown: `${sig} x 10^${exp} = ${formatOhms(ohms)}`,
    };
  }

  // 4-digit precision SMD (e.g., 1002 -> 100 * 10^2)
  if (/^\d{4}$/.test(code)) {
    const sig = parseInt(code.slice(0, 3), 10);
    const exp = parseInt(code[3], 10);
    const ohms = sig * Math.pow(10, exp);
    return {
      ok: true,
      input,
      normalized: code,
      ohms,
      formatted: formatOhms(ohms),
      notation: '4-digit',
      tolerance: '±1% (typical E96)',
      breakdown: `${sig} x 10^${exp} = ${formatOhms(ohms)}`,
    };
  }

  return {
    ok: false,
    input,
    normalized: code,
    error: `Unrecognized SMD resistor code "${code}". Supported: 3-digit (103), 4-digit (1002), R-notation (4R7), jumper (000), and EIA-96 (01C).`,
  };
}

export function decodeCap(rawCode: string): CapDecodeResult {
  const input = String(rawCode ?? '');
  const clean = input.trim().toUpperCase().replace(/\s+/g, '');

  if (!clean) {
    return { ok: false, input, normalized: clean, error: 'Enter a ceramic capacitor code (e.g., 104, 103K, 474, 4R7).' };
  }

  // Optional 2-char EIA voltage prefix (e.g., 1H104K -> voltage 50V + 104K)
  let voltage: string | undefined;
  let rest = clean;
  const voltPrefix = rest.slice(0, 2);
  if (rest.length >= 5 && CAP_VOLTAGE_CODES[voltPrefix]) {
    voltage = `${CAP_VOLTAGE_CODES[voltPrefix]} (${voltPrefix})`;
    rest = rest.slice(2);
  }

  // Optional trailing tolerance letter
  let tolerance: string | undefined;
  const lastChar = rest[rest.length - 1];
  if (rest.length >= 4 && CAP_TOLERANCE_CODES[lastChar]) {
    tolerance = `${CAP_TOLERANCE_CODES[lastChar]} (${lastChar})`;
    rest = rest.slice(0, -1);
  }

  // R-notation in pF (e.g., 4R7 -> 4.7 pF)
  const rMatch = rest.match(/^(\d*)R(\d+)$/);
  if (rMatch) {
    const pf = parseFloat(`${rMatch[1] || '0'}.${rMatch[2]}`);
    return {
      ok: true,
      input,
      normalized: clean,
      picofarads: pf,
      nanofarads: Number((pf / 1000).toPrecision(6)),
      microfarads: Number((pf / 1_000_000).toPrecision(6)),
      formatted: formatCapacitance(pf),
      tolerance: tolerance || 'Check dielectric (C0G/NP0 common for <100 pF)',
      voltage,
      breakdown: `${rest} = ${pf} pF (R indicates decimal point in picofarads)`,
    };
  }

  // 3-digit EIA capacitor code (e.g., 104 -> 10 * 10^4 pF = 100 nF = 0.1 uF)
  if (/^\d{3}$/.test(rest)) {
    const sig = parseInt(rest.slice(0, 2), 10);
    const exp = parseInt(rest[2], 10);
    if (exp === 8 || exp === 9) {
      const mult = exp === 8 ? 0.01 : 0.1;
      const pf = Number((sig * mult).toPrecision(6));
      return {
        ok: true,
        input,
        normalized: clean,
        picofarads: pf,
        nanofarads: Number((pf / 1000).toPrecision(6)),
        microfarads: Number((pf / 1_000_000).toPrecision(6)),
        formatted: formatCapacitance(pf),
        tolerance: tolerance || '±5% to ±10% typical',
        voltage,
        breakdown: `${sig} x ${mult} pF = ${pf} pF`,
      };
    }
    const pf = sig * Math.pow(10, exp);
    const nf = Number((pf / 1000).toPrecision(6));
    const uf = Number((pf / 1_000_000).toPrecision(6));
    return {
      ok: true,
      input,
      normalized: clean,
      picofarads: pf,
      nanofarads: nf,
      microfarads: uf,
      formatted: formatCapacitance(pf),
      tolerance: tolerance || '±10% (X7R/X5R) or ±5% (C0G) typical',
      voltage,
      breakdown: `${sig} x 10^${exp} pF = ${pf.toLocaleString('en-US')} pF = ${trimFloat(nf, 4)} nF = ${trimFloat(uf, 4)} µF`,
    };
  }

  return {
    ok: false,
    input,
    normalized: clean,
    error: `Unrecognized capacitor code "${clean}". Supported: 3-digit (104, 103, 474), optional tolerance (104K), voltage prefix (1H104K), or R-notation (4R7).`,
  };
}
