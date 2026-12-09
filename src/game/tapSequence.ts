/**
 * Double tap without delaying single taps: every tap acts at once. A tap that follows the
 * previous one within 250ms and 24pt is the second half of a double tap: it does not fill,
 * it toggles zoom, and it reverts a color switch made by the first tap.
 */
export const DOUBLE_TAP = { maxMs: 250, maxDistPt: 24 } as const;

export interface TapStamp {
  t: number;
  x: number;
  y: number;
}

export function isSecondTap(prev: TapStamp | null, now: TapStamp): boolean {
  if (!prev) return false;
  const dt = now.t - prev.t;
  const dx = now.x - prev.x;
  const dy = now.y - prev.y;
  return dt >= 0 && dt <= DOUBLE_TAP.maxMs && dx * dx + dy * dy <= DOUBLE_TAP.maxDistPt ** 2;
}
