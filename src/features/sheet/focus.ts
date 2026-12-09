import type { RefObject } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform } from 'react-native';

/**
 * Moves screen reader focus to a mounted element. Native: setAccessibilityFocus on the node
 * handle. Web: element.focus() (the element needs a tabIndex, or to be natively focusable).
 */
export function focusRef(ref: RefObject<unknown>): void {
  const node = ref.current;
  if (!node) return;
  if (Platform.OS === 'web') {
    const el = node as { focus?: () => void };
    el.focus?.();
    return;
  }
  const tag = findNodeHandle(node as Parameters<typeof findNodeHandle>[0]);
  if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
}
