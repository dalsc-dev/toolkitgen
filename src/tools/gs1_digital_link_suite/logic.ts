export interface GtinValidationResult {
  raw: string;
  digits: string;
  format: 'GTIN-8' | 'GTIN-12 (UPC-A)' | 'GTIN-13 (EAN-13)' | 'GTIN-14' | 'INVALID_LENGTH';
  valid: boolean;
  actualCheckDigit: number | null;
  expectedCheckDigit: number | null;
  corrected: string | null;
  gtin14: string | null;
}

export interface Gs1LinkParams {
  domain: string; // e.g. 'https://id.gs1.org'
  gtin: string;
  batchLot?: string; // AI 10
  serial?: string; // AI 21
  prodDate?: string; // AI 11 (YYMMDD)
  expiryDate?: string; // AI 17 (YYMMDD)
}

export interface Gs1DecodeResult {
  valid: boolean;
  domain: string;
  gtin14: string | null;
  gtinValid: boolean;
  batchLot: string | null;
  serial: string | null;
  prodDate: string | null;
  expiryDate: string | null;
  errors: string[];
}

export interface PrintSizeResult {
  xDimensionMm: number;
  modules: number;
  symbolWidthMm: number;
  quietZoneEachSideMm: number;
  totalWidthWithQuietZoneMm: number;
  recommendedMinDpi: number;
}

/**
 * GS1 Modulo-10 Check Digit:
 * Starting from the rightmost payload digit, alternate weights 3, 1, 3, 1...
 */
export function computeGs1CheckDigit(payloadDigits: string): number {
  const clean = payloadDigits.replace(/\D/g, '');
  let sum = 0;
  for (let i = clean.length - 1, pos = 0; i >= 0; i--, pos++) {
    const d = Number(clean[i]);
    sum += pos % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10;
}

export function validateGtin(input: string): GtinValidationResult {
  const digits = (input || '').replace(/\D/g, '');
  const formats: Record<number, GtinValidationResult['format']> = {
    8: 'GTIN-8',
    12: 'GTIN-12 (UPC-A)',
    13: 'GTIN-13 (EAN-13)',
    14: 'GTIN-14',
  };
  const format = formats[digits.length] || 'INVALID_LENGTH';
  if (format === 'INVALID_LENGTH') {
    return {
      raw: input,
      digits,
      format,
      valid: false,
      actualCheckDigit: null,
      expectedCheckDigit: null,
      corrected: null,
      gtin14: null,
    };
  }

  const payload = digits.slice(0, -1);
  const actualCheckDigit = Number(digits[digits.length - 1]);
  const expectedCheckDigit = computeGs1CheckDigit(payload);
  const corrected = `${payload}${expectedCheckDigit}`;
  const gtin14 = corrected.padStart(14, '0');

  return {
    raw: input,
    digits,
    format,
    valid: actualCheckDigit === expectedCheckDigit,
    actualCheckDigit,
    expectedCheckDigit,
    corrected,
    gtin14,
  };
}

export function convertToGtin14(input: string, indicatorDigit = 0): string {
  const val = validateGtin(input);
  if (!val.corrected) throw new Error('Enter a valid 8, 12, 13, or 14 digit GTIN/UPC/EAN.');
  const ind = Math.max(0, Math.min(8, Math.floor(indicatorDigit)));
  const core12 = val.corrected.slice(0, -1).padStart(12, '0').slice(-12);
  const payload13 = `${ind}${core12}`;
  const cd = computeGs1CheckDigit(payload13);
  return `${payload13}${cd}`;
}

export function buildGs1DigitalLinkUri(params: Gs1LinkParams): { uri: string; gtin14: string; elementString: string } {
  const val = validateGtin(params.gtin);
  if (!val.gtin14) throw new Error('Valid GTIN-8/12/13/14 is required.');
  const base = (params.domain || 'https://id.gs1.org').replace(/\/+$/, '');
  let path = `/01/${val.gtin14}`;
  let elementString = `(01)${val.gtin14}`;

  if (params.batchLot && params.batchLot.trim()) {
    const lot = params.batchLot.trim();
    path += `/10/${encodeURIComponent(lot)}`;
    elementString += `(10)${lot}`;
  }
  if (params.serial && params.serial.trim()) {
    const sn = params.serial.trim();
    path += `/21/${encodeURIComponent(sn)}`;
    elementString += `(21)${sn}`;
  }

  const queryParts: string[] = [];
  if (params.prodDate && /^\d{6}$/.test(params.prodDate.trim())) {
    queryParts.push(`11=${params.prodDate.trim()}`);
    elementString += `(11)${params.prodDate.trim()}`;
  }
  if (params.expiryDate && /^\d{6}$/.test(params.expiryDate.trim())) {
    queryParts.push(`17=${params.expiryDate.trim()}`);
    elementString += `(17)${params.expiryDate.trim()}`;
  }

  const uri = `${base}${path}${queryParts.length ? `?${queryParts.join('&')}` : ''}`;
  return { uri, gtin14: val.gtin14, elementString };
}

export function decodeGs1DigitalLinkUri(uriInput: string): Gs1DecodeResult {
  const errors: string[] = [];
  try {
    const u = new URL(uriInput.trim());
    const segs = u.pathname.split('/').filter(Boolean);
    let gtin14: string | null = null;
    let batchLot: string | null = null;
    let serial: string | null = null;

    for (let i = 0; i < segs.length - 1; i += 2) {
      const ai = segs[i];
      const val = decodeURIComponent(segs[i + 1]);
      if (ai === '01') gtin14 = val;
      else if (ai === '10') batchLot = val;
      else if (ai === '21') serial = val;
    }

    const prodDate = u.searchParams.get('11');
    const expiryDate = u.searchParams.get('17');

    let gtinValid = false;
    if (!gtin14) {
      errors.push('Missing primary key /01/{GTIN} in path.');
    } else {
      const check = validateGtin(gtin14);
      gtinValid = check.valid;
      if (!gtinValid) errors.push(`Invalid GTIN check digit (expected ${check.expectedCheckDigit}).`);
    }
    if (prodDate && !/^\d{6}$/.test(prodDate)) errors.push('AI (11) production date must be YYMMDD.');
    if (expiryDate && !/^\d{6}$/.test(expiryDate)) errors.push('AI (17) expiry date must be YYMMDD.');

    return {
      valid: errors.length === 0 && Boolean(gtin14),
      domain: u.origin,
      gtin14,
      gtinValid,
      batchLot,
      serial,
      prodDate,
      expiryDate,
      errors,
    };
  } catch {
    return {
      valid: false,
      domain: '',
      gtin14: null,
      gtinValid: false,
      batchLot: null,
      serial: null,
      prodDate: null,
      expiryDate: null,
      errors: ['Invalid URL syntax. Include https:// prefix.'],
    };
  }
}

export function calculateQrPrintDimensions(xDimensionMm: number, modules: number): PrintSizeResult {
  const x = Math.max(0.25, xDimensionMm);
  const symbolWidthMm = Number((x * modules).toFixed(2));
  const quietZoneEachSideMm = Number((x * 4).toFixed(2));
  const totalWidthWithQuietZoneMm = Number((symbolWidthMm + quietZoneEachSideMm * 2).toFixed(2));
  const recommendedMinDpi = x < 0.35 ? 600 : 300;
  return {
    xDimensionMm: x,
    modules,
    symbolWidthMm,
    quietZoneEachSideMm,
    totalWidthWithQuietZoneMm,
    recommendedMinDpi,
  };
}
