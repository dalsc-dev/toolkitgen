import { describe, expect, it } from 'vitest';
import {
  classifyZone,
  computeGridCoverage,
  getCellIndex,
  summarizeGhostSession,
  type GhostTouchEvent,
} from './logic';

describe('touchscreen_deadzone_ghost_test logic', () => {
  it('maps coordinates to clamped grid indices accurately', () => {
    expect(getCellIndex(0, 0, 400, 800, 10, 16)).toBe(0);
    expect(getCellIndex(399, 799, 400, 800, 10, 16)).toBe(159);
    expect(getCellIndex(-50, -20, 400, 800, 10, 16)).toBe(0);
    expect(getCellIndex(999, 999, 400, 800, 10, 16)).toBe(159);
  });

  it('computes total and edge grid coverage accurately', () => {
    const touched = new Set<number>([0, 1, 2, 3, 4, 5]);
    const cov = computeGridCoverage(touched, 4, 4);
    expect(cov.totalCells).toBe(16);
    expect(cov.touchedCount).toBe(6);
    expect(cov.percent).toBe(37.5);
    // 4x4 grid has 12 edge cells; indices 0,1,2,3,4 are edge (5/12 = 41.7%)
    expect(cov.edgeTouchedPercent).toBe(41.7);
  });

  it('reports clean verdict when zero ghost touches occur', () => {
    const summary = summarizeGhostSession([], 30);
    expect(summary.totalEvents).toBe(0);
    expect(summary.severity).toBe('clean');
    expect(summary.hotspotZone).toBe('None');
  });

  it('clusters frequent ghost touch events and reports hotspot zone and rate', () => {
    const events: GhostTouchEvent[] = [
      { x: 350, y: 40, normX: 0.9, normY: 0.05, timestampMs: 2100, pointerType: 'touch' },
      { x: 345, y: 45, normX: 0.88, normY: 0.06, timestampMs: 4200, pointerType: 'touch' },
      { x: 348, y: 42, normX: 0.89, normY: 0.05, timestampMs: 7900, pointerType: 'touch' },
      { x: 340, y: 50, normX: 0.87, normY: 0.07, timestampMs: 11200, pointerType: 'touch' },
      { x: 180, y: 400, normX: 0.5, normY: 0.5, timestampMs: 15000, pointerType: 'touch' },
    ];
    const summary = summarizeGhostSession(events, 30);
    expect(summary.totalEvents).toBe(5);
    expect(summary.eventsPerMinute).toBe(10);
    expect(summary.hotspotZone).toBe('Top-Right');
    expect(summary.severity).toBe('frequent');
    expect(classifyZone(0.5, 0.5)).toBe('Center');
  });
});
