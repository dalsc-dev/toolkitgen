export type SocdMode = 'last-input-priority' | 'neutral-cancel' | 'standard-both-held' | 'insufficient-data';

export interface SocdKeyEvent {
  type: 'keydown' | 'keyup';
  side: 'left' | 'right';
  t: number; // high-resolution timestamp in ms
}

export interface SocdClassification {
  mode: SocdMode;
  label: string;
  summary: string;
  cancelLatencyMs: number | null;
  opposingPairsObserved: number;
}

export interface StrafeStats {
  count: number;
  meanMs: number;
  medianMs: number;
  minMs: number;
  maxMs: number;
  overlapCount: number;
  gapCount: number;
  perfectCount: number; // within +/- 10 ms
  consistencyScore: number; // 0..100
  verdict: string;
}

export interface RapidTriggerStats {
  cycles: number[];
  fastestMs: number | null;
  averageMs: number | null;
  verdict: string;
}

export function normalizeSide(code: string): 'left' | 'right' | null {
  if (code === 'KeyA' || code === 'ArrowLeft') return 'left';
  if (code === 'KeyD' || code === 'ArrowRight') return 'right';
  return null;
}

/**
 * Classifies SOCD (Simultaneous Opposing Cardinal Directions) firmware behavior
 * from a stream of non-repeat keydown/keyup events for left/right strafe keys.
 *
 * - Last-Input Priority (Snap Tap / Rappy Snappy): when Side A is held and Side B
 *   is pressed, firmware automatically releases Side A within <= 12 ms (before or
 *   immediately after Side B keydown) while Side B stays active.
 * - Neutral Cancellation: when opposing keys overlap, both sides are released within
 *   <= 12 ms of the opposing press.
 * - Standard Both-Held: both sides remain simultaneously active for > 12 ms.
 */
export function classifySocd(events: SocdKeyEvent[]): SocdClassification {
  if (!events || events.length < 2) {
    return {
      mode: 'insufficient-data',
      label: 'Waiting for Opposing Input',
      summary: 'Hold A (or Left Arrow) and press D (or Right Arrow) while keeping the first key pressed.',
      cancelLatencyMs: null,
      opposingPairsObserved: 0,
    };
  }

  const sorted = [...events].sort((a, b) => a.t - b.t);
  let leftDownAt: number | null = null;
  let rightDownAt: number | null = null;
  let lastRelease: { side: 'left' | 'right'; t: number } | null = null;

  let lipMatches = 0;
  let neutralMatches = 0;
  let bothHeldMatches = 0;
  const cancelLatencies: number[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const ev = sorted[i];
    const opp: 'left' | 'right' = ev.side === 'left' ? 'right' : 'left';

    if (ev.type === 'keydown') {
      const oppDownAt = opp === 'left' ? leftDownAt : rightDownAt;

      // Case 1: Firmware released the opposing key right BEFORE emitting this keydown (0..12 ms prior)
      if (oppDownAt === null && lastRelease && lastRelease.side === opp) {
        const preDelta = ev.t - lastRelease.t;
        if (preDelta >= 0 && preDelta <= 12) {
          // Check if the new key itself is also immediately released (neutral cancel)
          const selfRelease = sorted.slice(i + 1).find((n) => n.type === 'keyup' && n.side === ev.side);
          if (selfRelease && selfRelease.t - ev.t <= 12) {
            neutralMatches++;
          } else {
            lipMatches++;
            cancelLatencies.push(Number(preDelta.toFixed(2)));
          }
        }
      }

      // Case 2: Opposing key is currently held when this keydown arrives
      if (oppDownAt !== null) {
        const oppRelease = sorted.slice(i + 1).find((n) => n.type === 'keyup' && n.side === opp);
        const selfRelease = sorted.slice(i + 1).find((n) => n.type === 'keyup' && n.side === ev.side);
        const oppCancelDelta = oppRelease ? oppRelease.t - ev.t : Infinity;
        const selfCancelDelta = selfRelease ? selfRelease.t - ev.t : Infinity;

        if (oppCancelDelta <= 12 && selfCancelDelta <= 12) {
          neutralMatches++;
          cancelLatencies.push(Number(Math.max(0, oppCancelDelta).toFixed(2)));
        } else if (oppCancelDelta <= 12) {
          lipMatches++;
          cancelLatencies.push(Number(Math.max(0, oppCancelDelta).toFixed(2)));
        } else {
          bothHeldMatches++;
        }
      }

      if (ev.side === 'left') leftDownAt = ev.t;
      else rightDownAt = ev.t;
    } else {
      if (ev.side === 'left') leftDownAt = null;
      else rightDownAt = null;
      lastRelease = { side: ev.side, t: ev.t };
    }
  }

  const totalPairs = lipMatches + neutralMatches + bothHeldMatches;
  if (totalPairs === 0) {
    return {
      mode: 'insufficient-data',
      label: 'No Overlap Detected Yet',
      summary: 'Press the opposite direction key before releasing the first key to detect firmware SOCD.',
      cancelLatencyMs: null,
      opposingPairsObserved: 0,
    };
  }

  const avgCancel =
    cancelLatencies.length > 0
      ? Number((cancelLatencies.reduce((a, b) => a + b, 0) / cancelLatencies.length).toFixed(2))
      : null;

  if (lipMatches >= neutralMatches && lipMatches >= bothHeldMatches && lipMatches > 0) {
    return {
      mode: 'last-input-priority',
      label: 'Last-Input Priority (Snap Tap / SOCD)',
      summary:
        'Firmware automatically released the held key within <= 12 ms of the opposing press. Note: Valve CS2 official servers restrict hardware SOCD automation.',
      cancelLatencyMs: avgCancel,
      opposingPairsObserved: totalPairs,
    };
  }

  if (neutralMatches >= bothHeldMatches && neutralMatches > 0) {
    return {
      mode: 'neutral-cancel',
      label: 'Neutral Cancellation (SOCD Neutral)',
      summary:
        'Both opposing directions cancelled within <= 12 ms when pressed together, returning a neutral (zero-movement) state.',
      cancelLatencyMs: avgCancel,
      opposingPairsObserved: totalPairs,
    };
  }

  return {
    mode: 'standard-both-held',
    label: 'Standard Both-Held (No Auto-Cancel)',
    summary:
      'Both opposing keys stayed simultaneously held without firmware auto-release. Standard competitive behavior allowed on all servers.',
    cancelLatencyMs: null,
    opposingPairsObserved: totalPairs,
  };
}

/**
 * Computes counter-strafe transition statistics from signed transition values (ms).
 * Positive (+ms): overlap (opposite key pressed BEFORE releasing first key).
 * Negative (-ms): dead gap (first key released BEFORE pressing opposite key).
 * Zero (0 ms): exact frame handoff.
 */
export function computeStrafeStats(transitionsMs: number[]): StrafeStats {
  if (!transitionsMs || transitionsMs.length === 0) {
    return {
      count: 0,
      meanMs: 0,
      medianMs: 0,
      minMs: 0,
      maxMs: 0,
      overlapCount: 0,
      gapCount: 0,
      perfectCount: 0,
      consistencyScore: 0,
      verdict: 'Run 10 A <-> D counter-strafes to calculate overlap, dead-gap, and consistency.',
    };
  }

  const count = transitionsMs.length;
  const sorted = [...transitionsMs].sort((a, b) => a - b);
  const sum = transitionsMs.reduce((acc, v) => acc + v, 0);
  const meanMs = Number((sum / count).toFixed(1));
  const mid = Math.floor(count / 2);
  const medianRaw = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const medianMs = Number(medianRaw.toFixed(1));
  const minMs = Number(sorted[0].toFixed(1));
  const maxMs = Number(sorted[count - 1].toFixed(1));

  let overlapCount = 0;
  let gapCount = 0;
  let perfectCount = 0;
  for (const v of transitionsMs) {
    if (Math.abs(v) <= 10) perfectCount++;
    if (v > 0) overlapCount++;
    else if (v < 0) gapCount++;
  }

  const meanAbs = transitionsMs.reduce((acc, v) => acc + Math.abs(v), 0) / count;
  const variance = transitionsMs.reduce((acc, v) => acc + Math.pow(v - meanMs, 2), 0) / count;
  const stdDev = Math.sqrt(variance);
  const rawScore = 100 - meanAbs * 1.1 - stdDev * 0.8;
  const consistencyScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  let verdict = 'Needs rhythm practice: large overlap or dead-gap between strafes.';
  if (meanAbs <= 12 && stdDev <= 15) {
    verdict = 'Tight competitive counter-strafe handoff (within ~12 ms average window).';
  } else if (meanMs > 15) {
    verdict = 'Heavy overlap bias: you press the next direction early before lifting the first key.';
  } else if (meanMs < -15) {
    verdict = 'Dead-gap bias: you lift the first key early, leaving a brief unpressed coasting gap.';
  } else {
    verdict = 'Solid strafe timing with moderate variance across transitions.';
  }

  return {
    count,
    meanMs,
    medianMs,
    minMs,
    maxMs,
    overlapCount,
    gapCount,
    perfectCount,
    consistencyScore,
    verdict,
  };
}

/**
 * Computes rapid-trigger press -> release -> re-press cycle times in ms
 * from an array of keydown/keyup events for a single key.
 */
export function computeRapidTriggerCycle(
  events: Array<{ type: 'keydown' | 'keyup'; t: number }>
): RapidTriggerStats {
  if (!events || events.length < 3) {
    return {
      cycles: [],
      fastestMs: null,
      averageMs: null,
      verdict: 'Tap the same key repeatedly to measure press-release-press reset cycle time.',
    };
  }

  const sorted = [...events].sort((a, b) => a.t - b.t);
  const cycles: number[] = [];
  let lastDown: number | null = null;
  let sawUpSinceDown = false;

  for (const ev of sorted) {
    if (ev.type === 'keydown') {
      if (lastDown !== null && sawUpSinceDown) {
        const dt = ev.t - lastDown;
        if (dt > 0 && dt < 2000) {
          cycles.push(Number(dt.toFixed(1)));
        }
      }
      lastDown = ev.t;
      sawUpSinceDown = false;
    } else if (ev.type === 'keyup' && lastDown !== null) {
      sawUpSinceDown = true;
    }
  }

  if (cycles.length === 0) {
    return {
      cycles: [],
      fastestMs: null,
      averageMs: null,
      verdict: 'Complete at least one press-release-press cycle to record rapid-trigger speed.',
    };
  }

  const fastestMs = Number(Math.min(...cycles).toFixed(1));
  const averageMs = Number((cycles.reduce((a, b) => a + b, 0) / cycles.length).toFixed(1));

  let verdict = 'Standard mechanical repeat cycle (> 95 ms).';
  if (fastestMs <= 55) {
    verdict = 'Ultra-fast Hall-Effect / Rapid-Trigger reset cadence (<= 55 ms cycle).';
  } else if (fastestMs <= 95) {
    verdict = 'Fast low-actuation repeat cadence (56 - 95 ms cycle).';
  }

  return { cycles, fastestMs, averageMs, verdict };
}
