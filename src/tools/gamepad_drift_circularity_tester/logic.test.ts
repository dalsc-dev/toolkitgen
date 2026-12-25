import { describe, expect, it } from 'vitest';
import {
  computeCircularityError,
  computePollingStats,
  evaluateDrift,
  evaluateSnapback,
  type StickSample,
} from './logic';

describe('gamepad_drift_circularity_tester logic', () => {
  it('evaluates resting drift thresholds (pass <= 3%, warn 3-7%, fail > 7%)', () => {
    expect(evaluateDrift(0.01, -0.01).status).toBe('pass');
    expect(evaluateDrift(0.05, 0.0).status).toBe('warn');
    expect(evaluateDrift(0.12, 0.04).status).toBe('fail');
  });

  it('computes 0% circularity error on a perfect unit circle and ~11% on a square gate', () => {
    const circle: StickSample[] = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      circle.push({ x: Math.cos(rad), y: Math.sin(rad) });
    }
    const perfect = computeCircularityError(circle);
    expect(perfect.sectorsCovered).toBe(36);
    expect(perfect.avgErrorPercent).toBe(0);

    // Square gate: corners reach (1,1) => radius 1.414
    const square: StickSample[] = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const scale = 1 / Math.max(Math.abs(c), Math.abs(s));
      square.push({ x: c * scale, y: s * scale });
    }
    const sqRes = computeCircularityError(square);
    expect(sqRes.sectorsCovered).toBe(36);
    expect(sqRes.avgErrorPercent).toBeGreaterThan(9);
    expect(sqRes.maxOvershootPercent).toBeGreaterThan(35);
  });

  it('detects snapback spikes above 12% opposite overshoot', () => {
    expect(evaluateSnapback(0.04).detected).toBe(false);
    expect(evaluateSnapback(0.22).detected).toBe(true);
  });

  it('computes accurate polling rate Hz and jitter from packet timestamps', () => {
    const ts1000 = Array.from({ length: 101 }, (_, i) => i * 1.0);
    const s1000 = computePollingStats(ts1000);
    expect(s1000.hz).toBe(1000);
    expect(s1000.avgIntervalMs).toBe(1);
    expect(s1000.jitterMs).toBe(0);

    const ts250 = Array.from({ length: 51 }, (_, i) => i * 4.0);
    expect(computePollingStats(ts250).hz).toBe(250);
  });
});
