import { describe, it, expect } from 'vitest';
import { calculateDisplayMetrics } from './logic';

describe('PPI & Retina Viewing Distance Calculator', () => {
  it('calculates exact metrics for a 27-inch 4K monitor', () => {
    const m = calculateDisplayMetrics(3840, 2160, 27);
    expect(m.ppi).toBeCloseTo(163.18, 1);
    expect(m.pixelPitchMm).toBeCloseTo(0.1557, 3);
    expect(m.megapixels).toBeCloseTo(8.29, 2);
    expect(m.retinaDistanceInches).toBeCloseTo(21.1, 1);
    expect(m.recommendedScalePct).toBe(150);
  });

  it('calculates exact metrics for a 27-inch 1440p monitor', () => {
    const m = calculateDisplayMetrics(2560, 1440, 27);
    expect(m.ppi).toBeCloseTo(108.79, 1);
    expect(m.retinaDistanceInches).toBeCloseTo(31.6, 1);
    expect(m.recommendedScalePct).toBe(100);
  });
});
