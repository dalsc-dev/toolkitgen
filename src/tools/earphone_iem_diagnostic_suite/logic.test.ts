import { describe, expect, it } from 'vitest';
import {
  clampSafeDb,
  dbToLinear,
  DEFAULT_SAFE_DB,
  evaluateBalanceOffset,
  logSweepFrequency,
  MAX_SAFE_DB,
  RAMP_DURATION_SEC,
} from './logic';

describe('earphone_iem_diagnostic_suite logic', () => {
  it('enforces hard -6 dB output safety ceiling and safe -18 dB default', () => {
    expect(DEFAULT_SAFE_DB).toBe(-18);
    expect(MAX_SAFE_DB).toBe(-6);
    expect(RAMP_DURATION_SEC).toBeGreaterThanOrEqual(0.015);
    expect(RAMP_DURATION_SEC).toBeLessThanOrEqual(0.025);

    expect(clampSafeDb(0)).toBe(-6);
    expect(clampSafeDb(12)).toBe(-6);
    expect(clampSafeDb(-18)).toBe(-18);
    expect(clampSafeDb(-80)).toBe(-48);

    // -6 dB linear <= 0.502, -18 dB linear ~ 0.1259
    expect(dbToLinear(6)).toBeCloseTo(0.5012, 3);
    expect(dbToLinear(-18)).toBeCloseTo(0.1259, 3);
  });

  it('computes accurate 20 Hz - 20 kHz logarithmic sweep frequencies', () => {
    expect(logSweepFrequency(0)).toBe(20);
    expect(logSweepFrequency(1)).toBe(20000);
    // Midpoint of log10(20) to log10(20000) is sqrt(20 * 20000) = 632 Hz
    expect(logSweepFrequency(0.5)).toBe(632);
  });

  it('evaluates L/R channel balance offsets cleanly', () => {
    expect(evaluateBalanceOffset(0).status).toBe('balanced');
    expect(evaluateBalanceOffset(0.15).status).toBe('slight');
    expect(evaluateBalanceOffset(-0.4).status).toBe('imbalanced');
  });
});
