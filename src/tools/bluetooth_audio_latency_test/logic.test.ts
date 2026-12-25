import { describe, expect, it } from 'vitest';
import {
  computeTapStats,
  computeVisualFlashTimeMs,
  evaluateLatency,
  normalizeTapOffsetMs,
} from './logic';

describe('bluetooth_audio_latency_test logic', () => {
  it('delays visual flash by positive offsetMs so lagging Bluetooth audio aligns at true positive latency', () => {
    // Audio click fires at 1000ms; headset lags +180ms (heard at 1180ms).
    // Visual flash at offset +180ms fires at 1180ms -> exact alignment!
    expect(computeVisualFlashTimeMs(1000, 180)).toBe(1180);
    expect(computeVisualFlashTimeMs(1000, 0)).toBe(1000);
    expect(computeVisualFlashTimeMs(1000, -30)).toBe(970);
  });

  it('normalizes tap offsets relative to a 1000ms beat period without wrapping 150-350ms lags negative', () => {
    expect(normalizeTapOffsetMs(1180, 1000, 1000)).toBe(180);
    expect(normalizeTapOffsetMs(2350, 1000, 1000)).toBe(350);
    expect(normalizeTapOffsetMs(1960, 1000, 1000)).toBe(-40);
  });

  it('computes accurate mean, median, and jitter std-dev over 10 taps', () => {
    const samples = [140, 150, 145, 160, 155, 150, 148, 152, 145, 155];
    const stats = computeTapStats(samples);
    expect(stats.count).toBe(10);
    expect(stats.meanMs).toBe(150);
    expect(stats.medianMs).toBe(150);
    expect(stats.minMs).toBe(140);
    expect(stats.maxMs).toBe(160);
    expect(stats.jitterStdDevMs).toBeGreaterThan(4);
    expect(stats.jitterStdDevMs).toBeLessThan(7);
  });

  it('classifies latency verdicts across wired, gaming-mode, standard BT, and high-lag tiers', () => {
    expect(evaluateLatency(35).tier).toBe('gaming-low');
    expect(evaluateLatency(75).tier).toBe('casual-low');
    expect(evaluateLatency(145).tier).toBe('standard-bt');
    expect(evaluateLatency(240).tier).toBe('high-lag');
  });
});
