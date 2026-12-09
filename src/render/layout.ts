import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * Layout contract between the coloring canvas and the verse sheet (push-up layout).
 * The sheet writes its visible height; the art area shrinks by that much, so the sheet
 * never covers the art.
 */
export interface PlayLayout {
  /** Visible sheet height in points, 0 when hidden. Animated by the sheet. */
  sheetHeight: SharedValue<number>;
}

export const PlayLayoutContext = createContext<PlayLayout | null>(null);

export function usePlayLayout(): PlayLayout {
  const value = useContext(PlayLayoutContext);
  if (!value) throw new Error('usePlayLayout must be used inside PlayLayoutContext');
  return value;
}
