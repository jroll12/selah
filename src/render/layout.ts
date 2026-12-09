import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * Layout contract between the coloring screen and the verse sheet (push-up layout).
 *
 * The drawing screen owns both shared values and provides them through PlayLayoutContext.
 * - The sheet writes `sheetHeight` (its visible height above the bottom of the screen,
 *   animated, 0 when hidden).
 * - The drawing screen writes `chromeBottom`: the height of the bottom chrome under the art
 *   (status line, palette strip and bottom safe area).
 *
 * The open sheet covers the bottom chrome. The art area shrinks by
 * max(0, sheetHeight - chromeBottom), so the sheet never covers the art.
 * The floating Passage button sits just above `chromeBottom`.
 */
export interface PlayLayout {
  /** Visible sheet height in points, 0 when hidden. Written by the sheet. */
  sheetHeight: SharedValue<number>;
  /** Height of the status line, palette strip and bottom inset. Written by the drawing screen. */
  chromeBottom: SharedValue<number>;
}

export const PlayLayoutContext = createContext<PlayLayout | null>(null);

export function usePlayLayout(): PlayLayout {
  const value = useContext(PlayLayoutContext);
  if (!value) throw new Error('usePlayLayout must be used inside PlayLayoutContext');
  return value;
}

/** How far the art area must shrink for a given sheet height. */
export function artInset(sheetHeight: number, chromeBottom: number): number {
  'worklet';
  return Math.max(0, sheetHeight - chromeBottom);
}
