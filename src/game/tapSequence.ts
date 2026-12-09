/**
 * Double tap without delaying single taps: every tap acts at once. A tap that follows the
 * previous one within 250ms and 24pt may be the second half of a double tap. The screen then
 * checks it landed on the same area: if so it does not fill, it toggles zoom and reverts a
 * color switch made by the first tap. On a neighboring area it is an ordinary tap.
 */
const DOUBLE_TAP = { maxMs: 250, maxDistPt: 24 } as const;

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
