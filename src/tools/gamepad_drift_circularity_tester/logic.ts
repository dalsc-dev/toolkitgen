export interface StickSample {
  x: number;
  y: number;
}

export interface DriftEvaluation {
  x: number;
  y: number;
  magnitude: number;
  percent: number;
  status: 'pass' | 'warn' | 'fail';
  label: string;
}

export interface CircularityResult {
  avgErrorPercent: number;
  maxOvershootPercent: number;
  sectorsCovered: number;
  totalSectors: number;
  verdict: string;
}

export interface PollingStats {
  hz: number;
  avgIntervalMs: number;
  jitterMs: number;
  sampleCount: number;
}

export function evaluateDrift(x: number, y: number): DriftEvaluation {
  const magnitude = Math.hypot(x, y);
  const percent = Number((magnitude * 100).toFixed(2));

  if (percent <= 3.0) {
    return {
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      magnitude: Number(magnitude.toFixed(4)),
      percent,
      status: 'pass',
      label: 'Stable Center (<= 3% deadzone)',
    };
  }
  if (percent <= 7.0) {
    return {
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      magnitude: Number(magnitude.toFixed(4)),
      percent,
      status: 'warn',
      label: 'Mild Resting Offset (3-7% — raise game deadzone)',
    };
  }
  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    magnitude: Number(magnitude.toFixed(4)),
    percent,
    status: 'fail',
    label: 'Noticeable Stick Drift (> 7% resting offset)',
  };
}

/**
 * Computes outer-rim circularity error % across 36 angular sectors (10 deg each).
 * Only samples near the outer rim (r >= 0.75) are counted.
 * For each covered sector, takes the maximum reached radius and measures |r - 1|.
 */
export function computeCircularityError(samples: StickSample[]): CircularityResult {
  const TOTAL_SECTORS = 36;
  const sectorMaxR = new Array<number>(TOTAL_SECTORS).fill(0);

  for (const s of samples) {
    const r = Math.hypot(s.x, s.y);
    if (r < 0.75) continue;
    let angle = Math.atan2(s.y, s.x);
    if (angle < 0) angle += Math.PI * 2;
    const idx = Math.min(TOTAL_SECTORS - 1, Math.floor((angle / (Math.PI * 2)) * TOTAL_SECTORS));
    if (r > sectorMaxR[idx]) sectorMaxR[idx] = r;
  }

  let covered = 0;
  let errorSum = 0;
  let maxOvershoot = 0;

  for (let i = 0; i < TOTAL_SECTORS; i++) {
    const r = sectorMaxR[i];
    if (r > 0) {
      covered += 1;
      errorSum += Math.abs(r - 1.0);
      if (r - 1.0 > maxOvershoot) maxOvershoot = r - 1.0;
    }
  }

  if (covered === 0) {
    return {
      avgErrorPercent: 0,
      maxOvershootPercent: 0,
      sectorsCovered: 0,
      totalSectors: TOTAL_SECTORS,
      verdict: 'Rotate stick slowly around the full outer rim to measure circularity error.',
    };
  }

  const avgErrorPercent = Number(((errorSum / covered) * 100).toFixed(2));
  const maxOvershootPercent = Number((maxOvershoot * 100).toFixed(2));

  let verdict = 'Tight circular outer gate (< 5% avg error — ideal for precision aiming).';
  if (avgErrorPercent >= 10) {
    verdict = 'Square-gated or wide diagonal overshoot (>= 10% error — common on raw/uncalibrated sticks).';
  } else if (avgErrorPercent >= 5) {
    verdict = 'Standard factory circularity (5–10% avg error — normal for stock console controllers).';
  }

  return {
    avgErrorPercent,
    maxOvershootPercent,
    sectorsCovered: covered,
    totalSectors: TOTAL_SECTORS,
    verdict,
  };
}

export function evaluateSnapback(peakOppositeMagnitude: number): {
  percent: number;
  detected: boolean;
  label: string;
} {
  const percent = Number((peakOppositeMagnitude * 100).toFixed(1));
  if (peakOppositeMagnitude > 0.12) {
    return {
      percent,
      detected: true,
      label: `Snapback spike detected (${percent}% opposite overshoot)`,
    };
  }
  return {
    percent,
    detected: false,
    label: `Clean return to center (${percent}% overshoot)`,
  };
}

export function computePollingStats(timestampsMs: number[]): PollingStats {
  if (timestampsMs.length < 2) {
    return { hz: 0, avgIntervalMs: 0, jitterMs: 0, sampleCount: timestampsMs.length };
  }
  const intervals: number[] = [];
  for (let i = 1; i < timestampsMs.length; i++) {
    const dt = timestampsMs[i] - timestampsMs[i - 1];
    if (dt > 0.05 && dt < 250) intervals.push(dt);
  }
  if (!intervals.length) {
    return { hz: 0, avgIntervalMs: 0, jitterMs: 0, sampleCount: 0 };
  }
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervals.length;
  const jitter = Math.sqrt(variance);
  return {
    hz: Math.round(1000 / mean),
    avgIntervalMs: Number(mean.toFixed(2)),
    jitterMs: Number(jitter.toFixed(2)),
    sampleCount: intervals.length,
  };
}
