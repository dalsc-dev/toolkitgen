export const ISO_CARD_WIDTH_MM = 85.6;
export const MM_PER_PT = 25.4 / 72; // 0.352778 mm per typographic point

export interface JaegerLevel {
  code: string;
  snellenNear: string;
  letterHeightMm: number;
  pointSize: number;
  label: string;
}

export const JAEGER_LEVELS: JaegerLevel[] = [
  { code: 'J1', snellenNear: '20/20', letterHeightMm: 0.52, pointSize: 3.5, label: 'Fine Print / Stock Tables' },
  { code: 'J2', snellenNear: '20/25', letterHeightMm: 0.65, pointSize: 4.5, label: 'Prescription Labels' },
  { code: 'J3', snellenNear: '20/30', letterHeightMm: 0.80, pointSize: 5.5, label: 'Pocket Paperback Print' },
  { code: 'J5', snellenNear: '20/40', letterHeightMm: 1.05, pointSize: 7.0, label: 'Standard Newspaper Column' },
  { code: 'J7', snellenNear: '20/50', letterHeightMm: 1.35, pointSize: 9.0, label: 'Standard Book & Magazine' },
  { code: 'J10', snellenNear: '20/70', letterHeightMm: 1.85, pointSize: 12.0, label: 'Large Print Reading' },
];

export function pxPerMmFromCardWidth(cardWidthPx: number): number {
  const clamped = Math.max(120, Math.min(800, cardWidthPx));
  return clamped / ISO_CARD_WIDTH_MM;
}

export function fontSizePxForJaeger(pointSize: number, pxPerMm: number): number {
  return Math.max(5, Number((pointSize * MM_PER_PT * pxPerMm).toFixed(2)));
}
