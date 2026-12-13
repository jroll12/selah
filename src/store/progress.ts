import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LoadedPassage } from '../content/load';
import { fitViewport, type Viewport } from '../geometry/viewport';
import {
  applyFill,
  deriveProgress,
  nextSelectedColor,
  type DerivedProgress,
} from '../game/progress';
import { unlockedSetCount } from '../game/unlock';
import type { Reflection } from '../game/shareText';
import { storage } from './storage';

/** Persisted per passage. The fill order is the single source of truth for fills. */
export interface PassageProgress {
  /** contentKey of the passage this progress belongs to. On mismatch the passage resets. */
  contentKey: string;
  /** Region indexes in the order they were filled. Drives the completion replay. */
  order: number[];
  /** Selected palette number. */
  selected: number;
  viewport: Viewport;
  /** Highest set index the user has seen in the sheet; -1 when none. */
  seenSetIndex: number;
  completedAt: number | null;
  completionSeen: boolean;
  /** When the last area was filled. Optional: progress saved before it existed has none. */
  lastFillAt?: number;
  reflection: Reflection & { applyOpen: boolean; prayOpen: boolean };
}

export interface FillResult {
  /** False when the region was already filled (nothing changed). */
  changed: boolean;
  /** The color of the filled region has no unfilled regions left. */
  colorDone: boolean;
  /** Selection after the fill; null when the drawing is complete. */
  selected: number | null;
  /** Index of a set that unlocked with this fill, or null. */
  unlockedSet: number | null;
  /** This fill completed the drawing. */
  completed: boolean;
}

export interface ProgressState {
  byPassage: Record<string, PassageProgress>;
  /** In-memory derived state per passage id. Not persisted. */
  derived: Record<string, DerivedProgress>;

  /** Creates progress for the passage, or resets it if its content changed. Builds derived state. */
  ensure(lp: LoadedPassage): void;
  fill(lp: LoadedPassage, region: number): FillResult;
  select(id: string, n: number): void;
  setViewport(id: string, v: Viewport): void;
  markSetsSeen(id: string, index: number): void;
  markCompletionSeen(id: string): void;
  setReflection(id: string, patch: Partial<PassageProgress['reflection']>): void;
  /** Dev menu only: fill everything except the last k regions, in a plausible order. */
  devFillAllBut(lp: LoadedPassage, k: number): void;
  /** Dev menu only. */
  devReset(lp: LoadedPassage): void;
}

export function emptyProgress(lp: LoadedPassage): PassageProgress {
  return {
    contentKey: lp.key,
    order: [],
    selected: lp.geometry.paletteNs[0] ?? 1,
    viewport: fitViewport({ width: lp.geometry.width, height: lp.geometry.height }),
    seenSetIndex: -1,
    completedAt: null,
    completionSeen: false,
    reflection: { observe: '', apply: '', pray: '', applyOpen: false, prayOpen: false },
  };
}

function patch(
  state: ProgressState,
  id: string,
  update: (p: PassageProgress) => Partial<PassageProgress>,
): Pick<ProgressState, 'byPassage'> | ProgressState {
  const current = state.byPassage[id];
  if (!current) return state;
  return { byPassage: { ...state.byPassage, [id]: { ...current, ...update(current) } } };
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      byPassage: {},
      derived: {},

      ensure(lp) {
        const id = lp.passage.id;
        const existing = get().byPassage[id];
        // New art resets the fills, but the user's own Reflect writing is kept.
        const progress =
          existing && existing.contentKey === lp.key
            ? existing
            : existing
              ? { ...emptyProgress(lp), reflection: existing.reflection }
              : emptyProgress(lp);
        const derived = get().derived[id];
        if (progress === existing && derived) return;
        set((s) => ({
          byPassage: { ...s.byPassage, [id]: progress },
          derived: { ...s.derived, [id]: deriveProgress(lp.geometry, progress.order) },
        }));
      },

      fill(lp, region) {
        const id = lp.passage.id;
        get().ensure(lp);
        const progress = get().byPassage[id]!;
        const before = get().derived[id]!;
        const none: FillResult = {
          changed: false,
          colorDone: false,
          selected: progress.selected,
          unlockedSet: null,
          completed: false,
        };
        if (region < 0 || region >= lp.geometry.count || before.filled[region]) return none;

        const after = applyFill(lp.geometry, before, region);
        const total = lp.geometry.count;
        const n = lp.geometry.n[region]!;
        const colorDone = after.remaining[n] === 0;
        const selected = nextSelectedColor(
          lp.geometry.paletteNs,
          after.remaining,
          progress.selected,
        );
        const setsBefore = unlockedSetCount(lp.passage.sets, before.filledCount, total);
        const setsAfter = unlockedSetCount(lp.passage.sets, after.filledCount, total);
        const completed = after.filledCount === total;

        set((s) => ({
          derived: { ...s.derived, [id]: after },
          byPassage: {
            ...s.byPassage,
            [id]: {
              ...progress,
              order: [...progress.order, region],
              lastFillAt: Date.now(),
              selected: selected ?? progress.selected,
              completedAt: completed ? Date.now() : progress.completedAt,
            },
          },
        }));

        return {
          changed: true,
          colorDone,
          selected,
          unlockedSet: setsAfter > setsBefore ? setsAfter - 1 : null,
          completed,
        };
      },

      select(id, n) {
        set((s) => patch(s, id, () => ({ selected: n })));
      },

      setViewport(id, v) {
        set((s) => patch(s, id, () => ({ viewport: v })));
      },

      markSetsSeen(id, index) {
        set((s) => patch(s, id, (p) => ({ seenSetIndex: Math.max(p.seenSetIndex, index) })));
      },

      markCompletionSeen(id) {
        set((s) => patch(s, id, () => ({ completionSeen: true })));
      },

      setReflection(id, update) {
        set((s) => patch(s, id, (p) => ({ reflection: { ...p.reflection, ...update } })));
      },

      devFillAllBut(lp, k) {
        get().ensure(lp);
        const id = lp.passage.id;
        const progress = get().byPassage[id]!;
        const derived = get().derived[id]!;
        const order = [...progress.order];
        const left: number[] = [];
        for (let i = 0; i < lp.geometry.count; i++) if (!derived.filled[i]) left.push(i);
        // Fill by color so the replay looks like a real session; keep the last k unfilled.
        left.sort((a, b) => lp.geometry.n[a]! - lp.geometry.n[b]! || a - b);
        const keep = Math.max(0, Math.min(k, left.length));
        order.push(...left.slice(0, left.length - keep));
        const next = deriveProgress(lp.geometry, order);
        const selected = nextSelectedColor(
          lp.geometry.paletteNs,
          next.remaining,
          progress.selected,
        );
        const sets = unlockedSetCount(lp.passage.sets, next.filledCount, lp.geometry.count);
        set((s) => ({
          derived: { ...s.derived, [id]: next },
          byPassage: {
            ...s.byPassage,
            [id]: {
              ...progress,
              order,
              selected: selected ?? progress.selected,
              seenSetIndex: Math.min(progress.seenSetIndex, sets - 1),
            },
          },
        }));
      },

      devReset(lp) {
        const fresh = emptyProgress(lp);
        set((s) => ({
          byPassage: { ...s.byPassage, [lp.passage.id]: fresh },
          derived: { ...s.derived, [lp.passage.id]: deriveProgress(lp.geometry, []) },
        }));
      },
    }),
    {
      name: 'selah.progress',
      version: 1,
      storage,
      partialize: (s) => ({ byPassage: s.byPassage }),
    },
  ),
);
