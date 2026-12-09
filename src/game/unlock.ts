import type { VerseSet } from '../content/schema';

/** Fills needed to unlock a set, using integer math: filled × 100 ≥ percent × total. */
export function fillsToUnlock(set: VerseSet, total: number): number {
  return Math.ceil((set.unlockAtPercent * total) / 100);
}

/** Number of sets unlocked at this fill count (sets are in ascending order). */
export function unlockedSetCount(
  sets: readonly VerseSet[],
  filledCount: number,
  total: number,
): number {
  let count = 0;
  for (const s of sets) {
    if (filledCount * 100 >= s.unlockAtPercent * total) count++;
    else break;
  }
  return count;
}

/** Regions still to color before the set at index unlocks. 0 when unlocked. */
export function regionsUntilUnlock(
  sets: readonly VerseSet[],
  index: number,
  filledCount: number,
  total: number,
): number {
  const set = sets[index];
  if (!set) return 0;
  return Math.max(0, fillsToUnlock(set, total) - filledCount);
}

export function lockedSetText(remaining: number): string {
  return `Color ${remaining} more ${remaining === 1 ? 'area' : 'areas'} to unlock`;
}
