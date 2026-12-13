import type { SheetTab } from '../store/session';

/** Share of the window height used by the sheet. */
const SHEET_NORMAL_RATIO = 0.6;
const SHEET_TALL_RATIO = 0.78;
/** The art keeps at least this much height above the sheet. */
export const MIN_ART_HEIGHT = 160;
/** Never go below this, so the primary button and a few lines always fit. */
export const MIN_SHEET_HEIGHT = 260;

/** Reflect is locked until the drawing is complete. A stale 'reflect' tab falls back to Latest. */
export function effectiveTab(tab: SheetTab, complete: boolean): SheetTab {
  return tab === 'reflect' && !complete ? 'latest' : tab;
}

/** Reflect, and the Passage tab after completion, use the taller sheet. */
export function isTallTab(tab: SheetTab, complete: boolean): boolean {
  const t = effectiveTab(tab, complete);
  return t === 'reflect' || (t === 'passage' && complete);
}

/**
 * Visible sheet height in points.
 * @param windowHeight full window height
 * @param reservedTop height above the art card that is never available (safe area and header)
 * @param tall use the tall ratio
 */
export function sheetHeightFor(windowHeight: number, reservedTop: number, tall: boolean): number {
  const wanted = windowHeight * (tall ? SHEET_TALL_RATIO : SHEET_NORMAL_RATIO);
  const maxAllowed = windowHeight - reservedTop - MIN_ART_HEIGHT;
  return Math.round(Math.max(MIN_SHEET_HEIGHT, Math.min(wanted, maxAllowed)));
}

export type PrimaryAction =
  | { kind: 'hide'; label: 'Keep coloring'; guarded: true }
  | { kind: 'hide'; label: 'Done'; guarded: false }
  | { kind: 'tab'; label: 'Read the full passage'; tab: 'passage'; guarded: false }
  | { kind: 'tab'; label: 'Continue to Reflect'; tab: 'reflect'; guarded: false };

/**
 * The primary button. Before completion it is always "Keep coloring" (guarded for 700ms after an
 * automatic open). After completion it walks Latest, Passage, Reflect, and never says "Keep coloring".
 */
export function primaryAction(tab: SheetTab, complete: boolean): PrimaryAction {
  if (!complete) return { kind: 'hide', label: 'Keep coloring', guarded: true };
  const t = effectiveTab(tab, complete);
  if (t === 'latest') {
    return { kind: 'tab', label: 'Read the full passage', tab: 'passage', guarded: false };
  }
  if (t === 'passage') {
    return { kind: 'tab', label: 'Continue to Reflect', tab: 'reflect', guarded: false };
  }
  return { kind: 'hide', label: 'Done', guarded: false };
}

/** Index of the newest unlocked set, or 0 when none is unlocked yet. */
export function newestSetIndex(unlockedCount: number): number {
  return Math.max(0, unlockedCount - 1);
}

/** True when an unlocked set has not been shown yet. seenSetIndex is -1 when none was seen. */
export function hasUnread(seenSetIndex: number, unlockedCount: number): boolean {
  return unlockedCount - 1 > seenSetIndex;
}

/**
 * Words on the floating button. untilNext is the number of areas before the next verse
 * unlocks (0 when every verse is out); it shows as a second line while nothing is unread.
 */
export function floatingLabel(
  unread: boolean,
  untilNext = 0,
): { text: string; meter: string | null; a11y: string } {
  if (unread) return { text: 'New verses', meter: null, a11y: 'Open passage, new verses' };
  if (untilNext <= 0) return { text: 'Passage', meter: null, a11y: 'Open passage' };
  const meter = `Next verse in ${untilNext} ${untilNext === 1 ? 'area' : 'areas'}`;
  return { text: 'Passage', meter, a11y: `Open passage. ${meter}` };
}

/** Keeps the Latest page inside the set list. */
export function clampPage(page: number, setCount: number): number {
  return Math.max(0, Math.min(page, Math.max(0, setCount - 1)));
}

/**
 * Highest set index the sheet is showing right now, or -1 when it shows none.
 * Latest shows one page; Passage shows every unlocked set; Reflect shows none.
 */
export function shownSetIndex(
  tab: SheetTab,
  page: number,
  unlockedCount: number,
  setCount: number,
): number {
  if (unlockedCount <= 0) return -1;
  if (tab === 'latest') {
    const p = clampPage(page, setCount);
    return p < unlockedCount ? p : -1;
  }
  if (tab === 'passage') return unlockedCount - 1;
  return -1;
}

export function stepText(page: number, setCount: number): string {
  return `Set ${page + 1} of ${setCount}`;
}
