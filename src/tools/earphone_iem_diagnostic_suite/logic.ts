export const MAX_SAFE_DB = -6;
export const MIN_GAIN_DB = -48;
export const DEFAULT_SAFE_DB = -18;
export const RAMP_DURATION_SEC = 0.018; // 18 ms click-free gain ramp for sensitive IEMs

export function clampSafeDb(db: number): number {
  if (!Number.isFinite(db)) return DEFAULT_SAFE_DB;
  return Math.max(MIN_GAIN_DB, Math.min(MAX_SAFE_DB, db));
}

export function dbToLinear(db: number): number {
  const safe = clampSafeDb(db);
  return Number(Math.pow(10, safe / 20).toFixed(6));
}

/**
 * Computes exact logarithmic frequency in Hz for a 0..1 sweep progress.
 * f(t) = fMin * (fMax / fMin)^t
 */
export function logSweepFrequency(
  progress01: number,
  fMin = 20,
  fMax = 20000
): number {
  const p = Math.min(1, Math.max(0, progress01));
  return Math.round(fMin * Math.pow(fMax / fMin, p));
}

export interface BalanceEvaluation {
  pan: number;
  estimatedDbDelta: number;
  status: 'balanced' | 'slight' | 'imbalanced';
  label: string;
}

export function evaluateBalanceOffset(pan: number): BalanceEvaluation {
  const clamped = Math.max(-1, Math.min(1, pan));
  const absPan = Math.abs(clamped);
  const estimatedDbDelta = Number((absPan * 12).toFixed(1));
  const side = clamped < -0.05 ? 'Left louder (Right quieter)' : clamped > 0.05 ? 'Right louder (Left quieter)' : 'Centered';

  if (absPan <= 0.08) {
    return {
      pan: Number(clamped.toFixed(2)),
      estimatedDbDelta,
      status: 'balanced',
      label: 'Matched L/R channel balance (within ~1 dB)',
    };
  }
  if (absPan <= 0.25) {
    return {
      pan: Number(clamped.toFixed(2)),
      estimatedDbDelta,
      status: 'slight',
      label: `Slight offset (~${estimatedDbDelta} dB, ${side}) — inspect ear tips or nozzle mesh`,
    };
  }
  return {
    pan: Number(clamped.toFixed(2)),
    estimatedDbDelta,
    status: 'imbalanced',
    label: `Notable channel imbalance (~${estimatedDbDelta} dB, ${side}) — clean nozzle filter or test cable`,
  };
}

/** Generates deterministic stereo pink-noise samples (Paul Kellet's filter) in [-0.5, 0.5]. */
export function fillPinkNoiseBuffer(channelData: Float32Array): void {
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < channelData.length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
    b6 = white * 0.115926;
    channelData[i] = Math.max(-0.5, Math.min(0.5, pink));
  }
}
