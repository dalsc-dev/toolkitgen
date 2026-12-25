export interface GhostTouchEvent {
  x: number;
  y: number;
  normX: number;
  normY: number;
  timestampMs: number;
  pointerType: string;
}

export interface GhostTouchSummary {
  totalEvents: number;
  durationSec: number;
  eventsPerMinute: number;
  hotspotZone: string;
  severity: 'clean' | 'minor' | 'frequent';
  verdict: string;
}

export interface GridCoverage {
  cols: number;
  rows: number;
  touchedCount: number;
  totalCells: number;
  percent: number;
  edgeTouchedPercent: number;
}

export function getCellIndex(
  x: number,
  y: number,
  width: number,
  height: number,
  cols: number,
  rows: number
): number {
  if (width <= 0 || height <= 0 || cols <= 0 || rows <= 0) return -1;
  const cx = Math.min(cols - 1, Math.max(0, Math.floor((x / width) * cols)));
  const cy = Math.min(rows - 1, Math.max(0, Math.floor((y / height) * rows)));
  return cy * cols + cx;
}

export function computeGridCoverage(
  touched: Set<number>,
  cols: number,
  rows: number
): GridCoverage {
  const totalCells = Math.max(1, cols * rows);
  let touchedCount = 0;
  let edgeTotal = 0;
  let edgeTouched = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const isTouched = touched.has(idx);
      if (isTouched) touchedCount += 1;
      const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      if (isEdge) {
        edgeTotal += 1;
        if (isTouched) edgeTouched += 1;
      }
    }
  }

  return {
    cols,
    rows,
    touchedCount,
    totalCells,
    percent: Number(((touchedCount / totalCells) * 100).toFixed(1)),
    edgeTouchedPercent: edgeTotal > 0 ? Number(((edgeTouched / edgeTotal) * 100).toFixed(1)) : 0,
  };
}

export function classifyZone(normX: number, normY: number): string {
  const h = normX < 0.33 ? 'Left' : normX > 0.67 ? 'Right' : 'Center';
  const v = normY < 0.33 ? 'Top' : normY > 0.67 ? 'Bottom' : 'Middle';
  if (h === 'Center' && v === 'Middle') return 'Center';
  return `${v}-${h}`;
}

export function summarizeGhostSession(
  events: GhostTouchEvent[],
  durationSec: number
): GhostTouchSummary {
  const safeDuration = Math.max(1, durationSec);
  const totalEvents = events.length;
  const eventsPerMinute = Number(((totalEvents / safeDuration) * 60).toFixed(1));

  if (totalEvents === 0) {
    return {
      totalEvents: 0,
      durationSec: safeDuration,
      eventsPerMinute: 0,
      hotspotZone: 'None',
      severity: 'clean',
      verdict: 'No phantom touches logged during the idle window. Repeat while charging if intermittent ghost touches occur.',
    };
  }

  const zoneCounts = new Map<string, number>();
  for (const ev of events) {
    const z = classifyZone(ev.normX, ev.normY);
    zoneCounts.set(z, (zoneCounts.get(z) ?? 0) + 1);
  }
  let hotspotZone = 'Center';
  let best = 0;
  for (const [z, count] of zoneCounts.entries()) {
    if (count > best) {
      best = count;
      hotspotZone = z;
    }
  }

  if (totalEvents <= 3) {
    return {
      totalEvents,
      durationSec: safeDuration,
      eventsPerMinute,
      hotspotZone,
      severity: 'minor',
      verdict: `Logged ${totalEvents} idle touch event(s) near ${hotspotZone} (heuristic). Clean the glass, remove thick screen protectors, and re-test unplugged before assuming digitizer failure.`,
    };
  }

  return {
    totalEvents,
    durationSec: safeDuration,
    eventsPerMinute,
    hotspotZone,
    severity: 'frequent',
    verdict: `Logged ${totalEvents} phantom touch events (${eventsPerMinute}/min) clustered near ${hotspotZone} (heuristic). Common causes include noisy third-party chargers, moisture under protectors, or a failing digitizer flex.`,
  };
}
