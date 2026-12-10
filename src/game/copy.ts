/** User-facing strings that logic depends on. Kept in one place for tests and review. */

export const FIRST_RUN_STATUS =
  'Pick a color below, then tap its number on the picture. Pinch to zoom.';

export function wrongColorMessage(n: number): string {
  return `That is a ${n}. Color ${n} is selected, tap again to fill.`;
}

/** Screen reader summary of the puzzle canvas. */
export function puzzleSummary(
  title: string,
  percent: number,
  selected: number | null,
  remainingInSelected: number,
): string {
  const base = `${title}, ${percent} percent colored`;
  if (selected === null) return `${base}, complete`;
  const areas = `${remainingInSelected} ${remainingInSelected === 1 ? 'area' : 'areas'} left in this color`;
  return `${base}, color ${selected} selected, ${areas}`;
}

export function filledAnnouncement(n: number, remainingInColor: number): string {
  if (remainingInColor === 0) return `Filled an area with color ${n}. Color ${n} is finished.`;
  return `Filled an area with color ${n}. ${remainingInColor} left in this color.`;
}

export const REPLAY_STATUS = 'Replaying your drawing. Tap the picture to skip.';

/** Screen reader line after "Show me one number". */
export function hintAnnouncement(n: number): string {
  return `Color ${n}. A gold ring marks one area to fill.`;
}
