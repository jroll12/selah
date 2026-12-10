/** The completion replay refills regions in the user's own order over about 5 seconds. */
export const REPLAY_MS = 5000;

/** How many regions are shown at elapsed time t. Eases in so the first fills are visible. */
export function replayCount(total: number, elapsedMs: number, durationMs = REPLAY_MS): number {
  'worklet';
  if (total <= 0) return 0;
  const t = Math.min(1, Math.max(0, elapsedMs / durationMs));
  const eased = t * t * (3 - 2 * t);
  return Math.min(total, Math.round(eased * total));
}
