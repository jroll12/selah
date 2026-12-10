import type { LoadedPassage } from '../../content/load';
import { deriveProgress, percentFilled } from '../../game/progress';
import type { PassageProgress } from '../../store/progress';

/** One passage as the Library sees it: identity plus progress. Pure data, no rendering. */
export interface LibraryItem {
  id: string;
  title: string;
  reference: string;
  tags: readonly string[];
  estimatedMinutes: number;
  /** Total regions in the puzzle. */
  total: number;
  filledCount: number;
  /** Percent of regions filled, rounded down. */
  percent: number;
  started: boolean;
  completed: boolean;
}

export interface LibraryEntry {
  item: LibraryItem;
  lp: LoadedPassage;
  /** 1 when region i is filled. The Thumbnail draws the user's actual fills from this. */
  filled: Uint8Array;
}

/**
 * Builds the Library view of one passage. Saved progress only counts when its contentKey
 * matches the loaded art; otherwise the passage shows as not started.
 */
export function summarizePassage(
  lp: LoadedPassage,
  saved: PassageProgress | undefined,
): LibraryEntry {
  const valid = saved && saved.contentKey === lp.key ? saved : undefined;
  const derived = deriveProgress(lp.geometry, valid?.order ?? []);
  const total = lp.geometry.count;
  const completed =
    (valid?.completedAt ?? null) !== null || (total > 0 && derived.filledCount >= total);
  const p = lp.passage;
  return {
    item: {
      id: p.id,
      title: p.title,
      reference: p.reference,
      tags: p.tags,
      estimatedMinutes: p.estimatedMinutes,
      total,
      filledCount: derived.filledCount,
      percent: percentFilled(derived.filledCount, total),
      started: derived.filledCount > 0,
      completed,
    },
    lp,
    filled: derived.filled,
  };
}

export interface LibrarySections {
  /**
   * First passage (registry order) that is not completed. When every passage is done, the
   * first one, so the card can offer "View". Null only when there are no passages.
   */
  hero: LibraryEntry | null;
  popular: LibraryEntry[];
  newest: LibraryEntry[];
  completed: LibraryEntry[];
}

/**
 * Splits entries (already in registry order) into the hero and the three rows.
 * Popular and New skip the hero and skip completed passages, which live in Completed.
 * Empty rows are left empty; the screen hides them.
 */
export function buildSections(entries: readonly LibraryEntry[]): LibrarySections {
  const hero = entries.find((e) => !e.item.completed) ?? entries[0] ?? null;
  const open = (e: LibraryEntry) => e !== hero && !e.item.completed;
  return {
    hero,
    popular: entries.filter((e) => open(e) && e.item.tags.includes('popular')),
    newest: entries.filter((e) => open(e) && e.item.tags.includes('new')),
    completed: entries.filter((e) => e.item.completed),
  };
}

export function heroCta(item: LibraryItem): 'Start' | 'Continue' | 'View' {
  if (item.completed) return 'View';
  return item.started ? 'Continue' : 'Start';
}

/** Meta line under the hero title. */
export function heroMeta(item: LibraryItem): string {
  if (item.completed) return 'Completed';
  if (item.started) return `${item.filledCount} of ${item.total} areas colored`;
  return `${item.total} areas, about ${item.estimatedMinutes} minutes`;
}

/** Screen reader label for the whole hero card. */
export function heroAria(item: LibraryItem): string {
  const state = item.completed
    ? 'completed'
    : item.started
      ? `${item.filledCount} of ${item.total} areas colored`
      : 'not started';
  return `Today's drawing, ${item.title}, ${state}. ${heroCta(item)}`;
}

/** Short state text on a small card. Always text, never color alone. */
export function cardState(item: LibraryItem): string {
  if (item.completed) return 'Completed';
  if (item.started) return `${item.percent}% colored`;
  return 'Not started';
}

export function cardAria(item: LibraryItem): string {
  return `${item.title}, ${cardState(item)}`;
}
