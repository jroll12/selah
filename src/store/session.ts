import { create } from 'zustand';

/**
 * Memory-only UI state for the open drawing. Shared contract between the coloring
 * screen, the verse sheet and the completion flow. Reset when a drawing opens.
 */
export type SheetTab = 'latest' | 'passage' | 'reflect';
export type ModalName = 'none' | 'complete' | 'share';

/** "Keep coloring" ignores taps for this long after the sheet opens by itself. */
export const SHEET_GUARD_MS = 700;

export interface SessionState {
  sheetOpen: boolean;
  tab: SheetTab;
  /** Set index shown on the Latest tab. */
  page: number;
  /** Time of the last automatic open, for the 700ms guard. 0 when opened by the user. */
  autoOpenedAt: number;
  modal: ModalName;
  /** Coach line text (wrong-color message). null shows the default status line rules. */
  coach: string | null;
  /** Region ringed by the hint, or null. */
  hintRegion: number | null;
  replaying: boolean;

  openSheet(tab: SheetTab, page?: number, auto?: boolean): void;
  hideSheet(): void;
  setTab(tab: SheetTab): void;
  setPage(page: number): void;
  setModal(modal: ModalName): void;
  setCoach(coach: string | null): void;
  setHint(region: number | null): void;
  setReplaying(on: boolean): void;
  reset(): void;
}

const initial = {
  sheetOpen: false,
  tab: 'latest' as SheetTab,
  page: 0,
  autoOpenedAt: 0,
  modal: 'none' as ModalName,
  coach: null,
  hintRegion: null,
  replaying: false,
};

export const useSession = create<SessionState>()((set) => ({
  ...initial,
  openSheet: (tab, page, auto = false) =>
    set((s) => ({
      sheetOpen: true,
      tab,
      page: page ?? s.page,
      autoOpenedAt: auto ? Date.now() : 0,
    })),
  hideSheet: () => set({ sheetOpen: false }),
  setTab: (tab) => set({ tab }),
  setPage: (page) => set({ page }),
  setModal: (modal) => set({ modal }),
  setCoach: (coach) => set({ coach }),
  setHint: (hintRegion) => set({ hintRegion }),
  setReplaying: (replaying) => set({ replaying }),
  reset: () => set(initial),
}));

/** True while "Keep coloring" should ignore taps. */
export function isGuarded(autoOpenedAt: number, now = Date.now()): boolean {
  return autoOpenedAt > 0 && now - autoOpenedAt < SHEET_GUARD_MS;
}
