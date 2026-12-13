import type { PassageGeometry } from '../geometry/build';

/**
 * In-memory view of a passage's progress, derived from the persisted fill order.
 * The fill order is the only source of truth; this is rebuilt on load and
 * updated with applyFill.
 */
export interface DerivedProgress {
  /** 1 when region i is filled. */
  filled: Uint8Array;
  filledCount: number;
  /** Unfilled regions per palette number, indexed by n. */
  remaining: Uint16Array;
}

export function deriveProgress(g: PassageGeometry, order: readonly number[]): DerivedProgress {
  const filled = new Uint8Array(g.count);
  let filledCount = 0;
  for (const i of order) {
    if (i >= 0 && i < g.count && !filled[i]) {
      filled[i] = 1;
      filledCount++;
    }
  }
  const maxN = g.paletteNs[g.paletteNs.length - 1] ?? 0;
  const remaining = new Uint16Array(maxN + 1);
  for (let i = 0; i < g.count; i++) if (!filled[i]) remaining[g.n[i]!]!++;
  return { filled, filledCount, remaining };
}

/** Returns a new DerivedProgress with region i filled. No-op copy if it was already filled. */
export function applyFill(g: PassageGeometry, p: DerivedProgress, i: number): DerivedProgress {
  if (p.filled[i]) return p;
  const filled = p.filled.slice();
  filled[i] = 1;
  const remaining = p.remaining.slice();
  remaining[g.n[i]!]!--;
  return { filled, filledCount: p.filledCount + 1, remaining };
}

/** Percent of regions filled, rounded down so 100 only shows when complete. */
export function percentFilled(filledCount: number, total: number): number {
  if (total <= 0) return 0;
  return Math.floor((filledCount * 100) / total);
}

/** Percent for display. After the first fill it never shows 0%: under 1% reads "<1%". */
export function percentText(filledCount: number, total: number): string {
  const pct = percentFilled(filledCount, total);
  return pct === 0 && filledCount > 0 ? '<1%' : `${pct}%`;
}

/** percentText for screen readers, e.g. "less than 1 percent" or "34 percent". */
export function percentWords(filledCount: number, total: number): string {
  const pct = percentFilled(filledCount, total);
  return pct === 0 && filledCount > 0 ? 'less than 1 percent' : `${pct} percent`;
}

/**
 * Selection after a fill: keep the current color while it has unfilled regions,
 * otherwise move to the next higher unfinished number, wrapping to the lowest.
 * Returns null when everything is filled.
 */
export function nextSelectedColor(
  paletteNs: readonly number[],
  remaining: Uint16Array,
  current: number,
): number | null {
  if ((remaining[current] ?? 0) > 0) return current;
  const higher = paletteNs.find((n) => n > current && (remaining[n] ?? 0) > 0);
  if (higher !== undefined) return higher;
  const any = paletteNs.find((n) => (remaining[n] ?? 0) > 0);
  return any ?? null;
}

/** Palette numbers that still have unfilled regions, in number order (the palette strip). */
export function unfinishedColors(paletteNs: readonly number[], remaining: Uint16Array): number[] {
  return paletteNs.filter((n) => (remaining[n] ?? 0) > 0);
}
