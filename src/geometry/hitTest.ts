import { bboxDistSq, regionContains, regionDistance, type PassageGeometry } from './build';

/** Forgiving-tap rules, in screen points. */
export const TAP = {
  /** A tap this close to a tiny region of the selected color fills it. */
  forgiveDistancePt: 10,
  /** A region counts as tiny when its on-screen inner radius is under this. */
  tinyRadiusPt: 8,
} as const;

export type TapResult =
  | { kind: 'fill'; region: number }
  | { kind: 'select'; region: number; n: number }
  | { kind: 'none' };

/** Topmost region under the point. Regions are stored largest first, so search in reverse. */
export function topmostRegionAt(g: PassageGeometry, x: number, y: number): number {
  for (let i = g.count - 1; i >= 0; i--) {
    if (regionContains(g, i, x, y)) return i;
  }
  return -1;
}

/**
 * Resolves a tap at puzzle point (x, y) with the given screen scale (points per puzzle unit).
 * Order matters:
 * 1. The topmost region is unfilled and the selected color: fill it.
 * 2. A tiny unfilled region of the selected color is within 10pt: fill the nearest.
 *    This runs before step 3 so a large neighbor cannot block a tiny region.
 * 3. The topmost region is unfilled and another color: select that color.
 * 4. Otherwise nothing.
 */
export function resolveTap(
  g: PassageGeometry,
  filled: Uint8Array,
  selected: number,
  x: number,
  y: number,
  scale: number,
): TapResult {
  const top = topmostRegionAt(g, x, y);
  if (top >= 0 && !filled[top] && g.n[top] === selected) return { kind: 'fill', region: top };

  const tolerance = TAP.forgiveDistancePt / scale;
  const tinyR = TAP.tinyRadiusPt / scale;
  const candidates = g.byColor.get(selected);
  if (candidates) {
    let best = -1;
    let bestDist = Infinity;
    const tolSq = tolerance * tolerance;
    for (let k = 0; k < candidates.length; k++) {
      const i = candidates[k]!;
      if (filled[i] || g.r[i]! >= tinyR) continue;
      if (bboxDistSq(g, i, x, y) > tolSq) continue;
      const d = regionDistance(g, i, x, y);
      if (d <= tolerance && d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best >= 0) return { kind: 'fill', region: best };
  }

  if (top >= 0 && !filled[top]) return { kind: 'select', region: top, n: g.n[top]! };
  return { kind: 'none' };
}
