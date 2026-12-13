/** User-facing strings that logic depends on. Kept in one place for tests and review. */

export const FIRST_RUN_STATUS =
  'Pick a color below, then tap its number on the picture. Pinch to zoom.';

export function wrongColorMessage(n: number): string {
  return `That is a ${n}. Color ${n} is selected, tap again to fill.`;
}

/** Screen reader summary of the puzzle canvas. */
export function puzzleSummary(
  title: string,
  percent: number | string,
  selected: number | null,
  remainingInSelected: number,
): string {
  const words = typeof percent === 'number' ? `${percent} percent` : percent;
  const base = `${title}, ${words} colored`;
  if (selected === null) return `${base}, complete`;
  const areas = `${remainingInSelected} ${remainingInSelected === 1 ? 'area' : 'areas'} left in this color`;
  return `${base}, color ${selected} selected, ${areas}`;
}

export function filledAnnouncement(n: number, remainingInColor: number): string {
  if (remainingInColor === 0) return `Filled an area with color ${n}. Color ${n} is finished.`;
  return `Filled an area with color ${n}. ${remainingInColor} left in this color.`;
}

/** Shown once, after the very first fill, so the first success is not missed. */
export function firstFillMessage(n: number, remainingInColor: number): string {
  if (remainingInColor === 0) return `Colored. Color ${n} is finished.`;
  const areas = `${remainingInColor} ${remainingInColor === 1 ? 'area' : 'areas'}`;
  return `Colored. ${areas} of color ${n} to go.`;
}

/** Shown when the last area of a color is filled, as the swatch leaves the tray. */
export function colorDoneMessage(n: number): string {
  return `Color ${n} is finished.`;
}

export const REPLAY_STATUS = 'Replaying your drawing.';

/** Screen reader line after "Show me one number". */
export function hintAnnouncement(n: number): string {
  return `Color ${n}. A gold ring marks one area to fill.`;
}
