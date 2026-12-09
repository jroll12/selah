import type { LoadedPassage } from '@/content/load';

/**
 * M2 contract (workstream b owns this file). The verse sheet plus the floating
 * "Passage" / "New verses" button. Mounted once by the drawing screen as an absolute
 * overlay that fills the screen; it must use pointerEvents="box-none" so the canvas and
 * palette stay usable while the sheet is hidden.
 *
 * Reads and writes:
 * - useSession: sheetOpen, tab, page, autoOpenedAt (openSheet, hideSheet, setTab, setPage),
 *   setModal('share') from Reflect's "Share my reflection".
 * - useProgress: seenSetIndex (markSetsSeen), reflection (setReflection).
 * - usePlayLayout(): writes sheetHeight, reads chromeBottom to place the floating button.
 *
 * The drawing screen opens it automatically with openSheet('latest', setIndex, true) when a
 * set unlocks, and the completion modal opens it with openSheet('passage').
 */
export interface PassageSheetProps {
  lp: LoadedPassage;
  /** Regions filled so far. Unlocked sets derive from this. */
  filledCount: number;
  /** The drawing is complete: Reflect unlocks, "Keep coloring" never shows. */
  complete: boolean;
}

export function PassageSheet(_props: PassageSheetProps) {
  return null;
}
