import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage } from './storage';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface SettingsState {
  theme: ThemePreference;
  /** Happy Color style static tint on unfilled regions of the selected color. ON by default. */
  showMatching: boolean;
  /** The first-run status line hides after the first fill ever. */
  hasFilledOnce: boolean;
  setTheme(theme: ThemePreference): void;
  setShowMatching(on: boolean): void;
  markFilledOnce(): void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      showMatching: true,
      hasFilledOnce: false,
      setTheme: (theme) => set({ theme }),
      setShowMatching: (showMatching) => set({ showMatching }),
      markFilledOnce: () => set({ hasFilledOnce: true }),
    }),
    {
      name: 'selah.settings',
      version: 1,
      storage,
      partialize: (s) => ({
        theme: s.theme,
        showMatching: s.showMatching,
        hasFilledOnce: s.hasFilledOnce,
      }),
    },
  ),
);
