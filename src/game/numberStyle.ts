/** Number rendering rules on the canvas, in screen points. */
export const NUMBERS = {
  hideBelowRadiusPt: 6,
  fullOpacityAtRadiusPt: 8,
  minFontPt: 9,
  maxFontPt: 22,
  fontPerRadius: 1.1,
} as const;

export interface NumberStyle {
  visible: boolean;
  opacity: number;
  fontSize: number;
}

/**
 * r is the region's inner radius in puzzle units; scale is screen points per puzzle unit.
 * Size is clamp(r on screen × 1.1, 9, 22). Hidden under 6pt, fades in up to 8pt.
 */
export function numberStyle(r: number, scale: number): NumberStyle {
  'worklet';
  const rs = r * scale;
  const visible = rs >= NUMBERS.hideBelowRadiusPt;
  const span = NUMBERS.fullOpacityAtRadiusPt - NUMBERS.hideBelowRadiusPt;
  const opacity = visible ? Math.min(1, (rs - NUMBERS.hideBelowRadiusPt) / span) : 0;
  const fontSize = Math.min(
    NUMBERS.maxFontPt,
    Math.max(NUMBERS.minFontPt, rs * NUMBERS.fontPerRadius),
  );
  return { visible, opacity, fontSize };
}
