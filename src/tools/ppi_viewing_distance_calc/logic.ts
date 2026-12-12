export interface DisplayMetrics {
  ppi: number;
  pixelPitchMm: number;
  megapixels: number;
  widthInches: number;
  heightInches: number;
  retinaDistanceInches: number;
  retinaDistanceCm: number;
  recommendedScalePct: number;
}

export function calculateDisplayMetrics(widthPx: number, heightPx: number, diagonalInches: number): DisplayMetrics {
  const w = Math.max(1, widthPx);
  const h = Math.max(1, heightPx);
  const d = Math.max(0.5, diagonalInches);

  const diagPx = Math.hypot(w, h);
  const ppi = diagPx / d;
  const pixelPitchMm = 25.4 / ppi;
  const megapixels = (w * h) / 1_000_000;
  const widthInches = w / ppi;
  const heightInches = h / ppi;

  // Snellen 20/20 acuity resolves 1 arcminute (1/60 deg): d = 1 / (2 * PPI * tan(0.5 arcmin)) ≈ 3437.75 / PPI
  const retinaDistanceInches = 3437.75 / ppi;
  const retinaDistanceCm = retinaDistanceInches * 2.54;

  // Approximate desktop OS scaling target (~110 effective PPI baseline)
  let recommendedScalePct = 100;
  if (ppi >= 200) recommendedScalePct = 200;
  else if (ppi >= 175) recommendedScalePct = 175;
  else if (ppi >= 145) recommendedScalePct = 150;
  else if (ppi >= 120) recommendedScalePct = 125;

  return {
    ppi: Number(ppi.toFixed(2)),
    pixelPitchMm: Number(pixelPitchMm.toFixed(4)),
    megapixels: Number(megapixels.toFixed(2)),
    widthInches: Number(widthInches.toFixed(2)),
    heightInches: Number(heightInches.toFixed(2)),
    retinaDistanceInches: Number(retinaDistanceInches.toFixed(1)),
    retinaDistanceCm: Number(retinaDistanceCm.toFixed(1)),
    recommendedScalePct,
  };
}
