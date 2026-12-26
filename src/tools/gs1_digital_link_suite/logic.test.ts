import { describe, it, expect } from 'vitest';
import {
  computeGs1CheckDigit,
  validateGtin,
  convertToGtin14,
  buildGs1DigitalLinkUri,
  decodeGs1DigitalLinkUri,
  calculateQrPrintDimensions,
} from './logic';
import { encodeQrMatrix, renderQrSvg } from './qr';

describe('gs1_digital_link_suite logic & QR encoder', () => {
  it('validates GTIN-8, GTIN-12 (UPC-A), GTIN-13 (EAN-13), and GTIN-14 check digits', () => {
    expect(computeGs1CheckDigit('03600029145')).toBe(2);
    expect(validateGtin('036000291452').valid).toBe(true); // UPC-A
    expect(validateGtin('9506000134352').valid).toBe(true); // EAN-13
    expect(validateGtin('9506000134359').valid).toBe(false);
    expect(validateGtin('9506000134359').corrected).toBe('9506000134352');
    expect(validateGtin('96385074').valid).toBe(true); // GTIN-8
  });

  it('converts UPC-A/EAN-13 to GTIN-14 with packaging indicator digit', () => {
    const gtin14 = convertToGtin14('036000291452', 1);
    expect(gtin14.length).toBe(14);
    expect(gtin14.startsWith('10')).toBe(true);
    expect(validateGtin(gtin14).valid).toBe(true);
  });

  it('builds and decodes GS1 Digital Link URIs with AI 01, 10, 21, 11, 17', () => {
    const built = buildGs1DigitalLinkUri({
      domain: 'https://id.gs1.org',
      gtin: '9506000134352',
      batchLot: 'LOT2026A',
      serial: 'SN0042',
      prodDate: '260401',
      expiryDate: '271231',
    });
    expect(built.uri).toBe('https://id.gs1.org/01/09506000134352/10/LOT2026A/21/SN0042?11=260401&17=271231');

    const decoded = decodeGs1DigitalLinkUri(built.uri);
    expect(decoded.valid).toBe(true);
    expect(decoded.gtin14).toBe('09506000134352');
    expect(decoded.batchLot).toBe('LOT2026A');
    expect(decoded.serial).toBe('SN0042');
    expect(decoded.expiryDate).toBe('271231');
  });

  it('encodes a valid QR matrix and SVG with 4-module quiet zone for GS1 URIs', () => {
    const uri = 'https://id.gs1.org/01/09506000134352/10/LOT2026A?17=271231';
    const mat = encodeQrMatrix(uri);
    expect(mat.size).toBeGreaterThanOrEqual(29);
    // Top-left 7x7 finder pattern corner must be dark
    expect(mat.modules[0][0]).toBe(true);
    expect(mat.modules[3][3]).toBe(true);
    expect(mat.modules[1][1]).toBe(false);

    const { svg } = renderQrSvg(uri, 4);
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox="0 0');
    expect(svg).toContain('<rect ');
  });

  it('computes barcode print size and mandatory 4X quiet zone', () => {
    const dim = calculateQrPrintDimensions(0.4, 33);
    expect(dim.symbolWidthMm).toBe(13.2);
    expect(dim.quietZoneEachSideMm).toBe(1.6);
    expect(dim.totalWidthWithQuietZoneMm).toBe(16.4);
  });
});
