import { Platform } from 'react-native';

/** Key events from react-native-web (DOM keyboard events). Native never calls these. */
interface KeyEvent {
  key?: string;
  currentTarget?: unknown;
  preventDefault?(): void;
}

interface DomLike {
  closest?(selector: string): DomLike | null;
  querySelector?(selector: string): DomLike | null;
  focus?(): void;
}

/**
 * Keyboard support for a web tablist, following the ARIA tabs pattern: one Tab stop (the
 * selected tab), arrow keys move between tabs, Home and End jump to the ends, Space and Enter
 * select. Returns the web-only props for one tab; spread them on its Pressable. On native it
 * returns nothing.
 *
 * keys: the enabled tab keys in order. self: this tab's key. select(key) selects that tab;
 * focus then moves to it.
 */
export function tabKeyProps<K extends string | number>(
  keys: readonly K[],
  self: K,
  isTabStop: boolean,
  select: (key: K) => void,
): Record<string, unknown> {
  if (Platform.OS !== 'web') return {};
  return {
    tabIndex: isTabStop ? 0 : -1,
    dataSet: { tabkey: String(self) },
    onKeyDown: (e: KeyEvent) => {
      const i = keys.indexOf(self);
      let next: K | undefined;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = keys[(i + 1) % keys.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
        next = keys[(i - 1 + keys.length) % keys.length];
      else if (e.key === 'Home') next = keys[0];
      else if (e.key === 'End') next = keys[keys.length - 1];
      else if (e.key === ' ' || e.key === 'Spacebar') next = self;
      if (next === undefined) return;
      e.preventDefault?.();
      select(next);
      const list = (e.currentTarget as DomLike | undefined)?.closest?.('[role="tablist"]');
      list?.querySelector?.(`[data-tabkey="${String(next)}"]`)?.focus?.();
    },
  };
}
