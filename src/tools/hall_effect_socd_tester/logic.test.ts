import { describe, it, expect } from 'vitest';
import {
  classifySocd,
  computeStrafeStats,
  computeRapidTriggerCycle,
  normalizeSide,
  type SocdKeyEvent,
} from './logic';

describe('hall_effect_socd_tester logic', () => {
  it('maps A/D and ArrowLeft/ArrowRight correctly', () => {
    expect(normalizeSide('KeyA')).toBe('left');
    expect(normalizeSide('ArrowLeft')).toBe('left');
    expect(normalizeSide('KeyD')).toBe('right');
    expect(normalizeSide('ArrowRight')).toBe('right');
    expect(normalizeSide('KeyW')).toBeNull();
  });

  it('detects Last-Input Priority (Snap Tap / SOCD) when firmware releases held key within <= 12 ms', () => {
    const events: SocdKeyEvent[] = [
      { type: 'keydown', side: 'left', t: 100 },
      { type: 'keyup', side: 'left', t: 200 },
      { type: 'keydown', side: 'right', t: 201 },
      { type: 'keyup', side: 'right', t: 320 },
    ];
    const res = classifySocd(events);
    expect(res.mode).toBe('last-input-priority');
    expect(res.cancelLatencyMs).toBeLessThanOrEqual(2);
    expect(res.opposingPairsObserved).toBe(1);
  });

  it('detects Neutral Cancellation when both keys cancel within <= 12 ms', () => {
    const events: SocdKeyEvent[] = [
      { type: 'keydown', side: 'left', t: 100 },
      { type: 'keydown', side: 'right', t: 200 },
      { type: 'keyup', side: 'left', t: 202 },
      { type: 'keyup', side: 'right', t: 203 },
    ];
    const res = classifySocd(events);
    expect(res.mode).toBe('neutral-cancel');
    expect(res.opposingPairsObserved).toBe(1);
  });

  it('detects Standard Both-Held when opposing keys remain pressed > 12 ms', () => {
    const events: SocdKeyEvent[] = [
      { type: 'keydown', side: 'left', t: 100 },
      { type: 'keydown', side: 'right', t: 180 },
      { type: 'keyup', side: 'left', t: 250 },
      { type: 'keyup', side: 'right', t: 310 },
    ];
    const res = classifySocd(events);
    expect(res.mode).toBe('standard-both-held');
    expect(res.cancelLatencyMs).toBeNull();
  });

  it('computes 10-strafe overlap, dead-gap, mean, median, and consistency score', () => {
    const strafes = [4, -6, 8, 2, -3, 12, -10, 5, 0, -2];
    const stats = computeStrafeStats(strafes);
    expect(stats.count).toBe(10);
    expect(stats.meanMs).toBe(1);
    expect(stats.medianMs).toBe(1);
    expect(stats.overlapCount).toBe(5);
    expect(stats.gapCount).toBe(4);
    expect(stats.perfectCount).toBe(9);
    expect(stats.consistencyScore).toBeGreaterThanOrEqual(80);
  });

  it('computes fastest and average rapid-trigger press-release-press cycles', () => {
    const seq: Array<{ type: 'keydown' | 'keyup'; t: number }> = [
      { type: 'keydown', t: 100 },
      { type: 'keyup', t: 125 },
      { type: 'keydown', t: 148 }, // 48 ms cycle
      { type: 'keyup', t: 175 },
      { type: 'keydown', t: 208 }, // 60 ms cycle
      { type: 'keyup', t: 240 },
    ];
    const rt = computeRapidTriggerCycle(seq);
    expect(rt.cycles).toEqual([48, 60]);
    expect(rt.fastestMs).toBe(48);
    expect(rt.averageMs).toBe(54);
  });
});
