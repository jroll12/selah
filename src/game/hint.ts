import type { PassageGeometry } from '../geometry/build';

export interface HintTarget {
  region: number;
  n: number;
}

/** How long the gold ring shows, in milliseconds. */
export const HINT_MS = 2200;

/**
 * "Show me one number": the unfilled region of the selected color closest to the
 * current view center (so the camera moves least). If the selected color has none
 * left, use the nearest unfinished color by number (lower number wins a tie).
 */
export function pickHintRegion(
  g: PassageGeometry,
  filled: Uint8Array,
  remaining: Uint16Array,
  selected: number,
  centerX: number,
  centerY: number,
): HintTarget | null {
  let color = selected;
  if (!((remaining[color] ?? 0) > 0)) {
    let best: number | null = null;
    for (const n of g.paletteNs) {
      if (!((remaining[n] ?? 0) > 0)) continue;
      if (best === null || Math.abs(n - selected) < Math.abs(best - selected)) best = n;
    }
    if (best === null) return null;
    color = best;
  }
  const list = g.byColor.get(color);
  if (!list) return null;
  let region = -1;
  let bestD = Infinity;
  for (let k = 0; k < list.length; k++) {
    const i = list[k]!;
    if (filled[i]) continue;
    const dx = g.labelX[i]! - centerX;
    const dy = g.labelY[i]! - centerY;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      region = i;
    }
  }
  return region >= 0 ? { region, n: color } : null;
}

/** Zoom used to frame a hinted region: its number should be clearly readable (about 14pt radius). */
export function hintZoom(r: number, fitScale: number): number {
  if (fitScale <= 0) return 3;
  return Math.min(8, Math.max(3, 14 / (r * fitScale)));
}
