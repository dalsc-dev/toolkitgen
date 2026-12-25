export interface LatencyVerdict {
  ms: number;
  tier: 'gaming-low' | 'casual-low' | 'standard-bt' | 'high-lag';
  label: string;
  gamingFit: string;
  videoFit: string;
  summary: string;
}

export interface TapStats {
  count: number;
  meanMs: number;
  medianMs: number;
  jitterStdDevMs: number;
  minMs: number;
  maxMs: number;
}

/**
 * Given a WebAudio beat scheduled at audioBeatTimeMs and a user-calibrated
 * positive latency offsetMs (e.g. +180 ms for lagging Bluetooth headphones),
 * returns the visual flash timestamp so the flash is delayed by +offsetMs
 * (equivalently, audio fires offsetMs ahead of the visual flash).
 */
export function computeVisualFlashTimeMs(audioBeatTimeMs: number, offsetMs: number): number {
  return audioBeatTimeMs + offsetMs;
}

/**
 * Normalizes a tap delta relative to a repeating beat period (e.g. 1000 ms)
 * into [-periodMs * 0.25, periodMs * 0.75) so Bluetooth latencies up to 750 ms
 * are never wrapped into negative values.
 */
export function normalizeTapOffsetMs(tapTimeMs: number, beatOriginMs: number, periodMs: number): number {
  const raw = ((tapTimeMs - beatOriginMs) % periodMs + periodMs) % periodMs;
  if (raw > periodMs * 0.75) {
    return raw - periodMs;
  }
  return raw;
}

export function computeTapStats(samplesMs: number[]): TapStats {
  if (!samplesMs.length) {
    return { count: 0, meanMs: 0, medianMs: 0, jitterStdDevMs: 0, minMs: 0, maxMs: 0 };
  }
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const variance = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / count;
  const stdDev = Math.sqrt(variance);

  return {
    count,
    meanMs: Math.round(mean),
    medianMs: Math.round(median),
    jitterStdDevMs: Number(stdDev.toFixed(1)),
    minMs: Math.round(sorted[0]),
    maxMs: Math.round(sorted[count - 1]),
  };
}

export function evaluateLatency(rawMs: number): LatencyVerdict {
  const ms = Math.round(rawMs);

  if (ms <= 45) {
    return {
      ms,
      tier: 'gaming-low',
      label: 'Ultra-Low Latency (Wired / 2.4 GHz / LC3 / aptX LL)',
      gamingFit: 'Suitable for competitive FPS and rhythm games',
      videoFit: 'Imperceptible A/V lip-sync delay',
      summary: `~${ms} ms is near-wired latency. Suitable for competitive FPS gaming, rhythm titles, and live monitoring (±15-25 ms manual margin).`,
    };
  }

  if (ms <= 100) {
    return {
      ms,
      tier: 'casual-low',
      label: 'Low-Latency Wireless (Gaming Mode / aptX Adaptive)',
      gamingFit: 'Good for casual gaming; slight cue delay in strict rhythm games',
      videoFit: 'Lip-sync looks tight in movies and calls',
      summary: `~${ms} ms is strong for wireless audio. Works well for video calls, streaming, and most games (±15-25 ms manual margin).`,
    };
  }

  if (ms <= 180) {
    return {
      ms,
      tier: 'standard-bt',
      label: 'Standard Bluetooth Audio (AAC / aptX / LDAC)',
      gamingFit: 'Noticeable shot-to-sound delay in fast FPS or rhythm games',
      videoFit: 'Good in video apps that apply automatic lip-sync compensation',
      summary: `~${ms} ms is typical for AirPods (AAC) and standard Bluetooth headphones. Video players compensate automatically, but interactive games will feel delayed.`,
    };
  }

  return {
    ms,
    tier: 'high-lag',
    label: 'High Wireless Delay (SBC / Heavy DSP / TV Re-Encoding)',
    gamingFit: 'Not recommended for real-time gaming',
    videoFit: 'Visible lip-sync drift unless player/TV audio delay is adjusted',
    summary: `~${ms} ms indicates heavy Bluetooth buffering (often SBC or TV ARC/optical DSP). Enable Low-Latency / Game Mode or adjust your TV audio sync slider.`,
  };
}
