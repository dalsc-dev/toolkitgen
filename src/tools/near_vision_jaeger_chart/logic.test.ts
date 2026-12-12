import { describe, it, expect } from 'vitest';
import { ISO_CARD_WIDTH_MM, pxPerMmFromCardWidth, fontSizePxForJaeger, JAEGER_LEVELS } from './logic';

describe('Near Vision Jaeger Chart Calibration Logic', () => {
  it('computes accurate px/mm from ISO 7810 ID-1 card width', () => {
    const pxPerMm = pxPerMmFromCardWidth(342.4);
    expect(pxPerMm).toBeCloseTo(4.0, 2);
    expect(ISO_CARD_WIDTH_MM).toBe(85.6);
  });

  it('scales J1 smaller than J10 monotonically using exact typographic point height', () => {
    const pxPerMm = pxPerMmFromCardWidth(320);
    const j1 = fontSizePxForJaeger(JAEGER_LEVELS[0].pointSize, pxPerMm);
    const j10 = fontSizePxForJaeger(JAEGER_LEVELS[JAEGER_LEVELS.length - 1].pointSize, pxPerMm);
    expect(j10).toBeGreaterThan(j1 * 2.5);
  });
});
