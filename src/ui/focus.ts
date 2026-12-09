import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type View } from 'react-native';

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

/**
 * Focuses the returned ref shortly after `visible` turns true, for modal headings.
 * On close, the web Modal returns focus to the trigger by itself; native platforms restore it
 * to the element that opened the modal.
 */
export function useFocusOnOpen(visible: boolean): RefObject<ComponentRef<typeof View> | null> {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => focusRef(ref), 120);
    return () => clearTimeout(t);
  }, [visible]);
  return ref;
}
