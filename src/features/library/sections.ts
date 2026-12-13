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
  /** When the last area was filled, in ms since epoch; 0 when unknown or never. */
  lastFillAt: number;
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
      lastFillAt: valid?.lastFillAt ?? 0,
    },
    lp,
    filled: derived.filled,
  };
}

/**
 * Seasonal rows, shown above Popular during their months (1 = January). A passage joins a row
 * through its content tag; no schema change.
 */
export const SEASONS: readonly { tag: string; title: string; months: readonly number[] }[] = [
  { tag: 'christmas', title: 'Christmas', months: [11, 12] },
];

export interface SeasonRow {
  title: string;
  entries: LibraryEntry[];
}

export interface LibrarySections {
  /**
   * The unfinished passage filled most recently. With none started, the first passage
   * (registry order) not completed. When every passage is done, the first one, so the card
   * can offer "View". Null only when there are no passages.
   */
  hero: LibraryEntry | null;
  /** In-season rows with at least one entry. */
  seasonal: SeasonRow[];
  popular: LibraryEntry[];
  newest: LibraryEntry[];
  completed: LibraryEntry[];
}

function pickHero(entries: readonly LibraryEntry[]): LibraryEntry | null {
  let recent: LibraryEntry | null = null;
  for (const e of entries) {
    if (e.item.completed || !e.item.started) continue;
    if (!recent || e.item.lastFillAt > recent.item.lastFillAt) recent = e;
  }
  return recent ?? entries.find((e) => !e.item.completed) ?? entries[0] ?? null;
}

/**
 * Splits entries (already in registry order) into the hero and the rows. Seasonal rows, then
 * Popular and New, skip the hero and completed passages, which live in Completed. A passage in
 * a seasonal row is not repeated in Popular or New. Empty rows are left out or left empty.
 */
export function buildSections(
  entries: readonly LibraryEntry[],
  now: Date = new Date(),
): LibrarySections {
  const hero = pickHero(entries);
  const open = (e: LibraryEntry) => e !== hero && !e.item.completed;
  const month = now.getMonth() + 1;
  const inSeason = new Set<LibraryEntry>();
  const seasonal: SeasonRow[] = [];
  for (const season of SEASONS) {
    if (!season.months.includes(month)) continue;
    const rows = entries.filter((e) => open(e) && e.item.tags.includes(season.tag));
    rows.forEach((e) => inSeason.add(e));
    if (rows.length > 0) seasonal.push({ title: season.title, entries: rows });
  }
  const rest = (e: LibraryEntry) => open(e) && !inSeason.has(e);
  return {
    hero,
    seasonal,
    popular: entries.filter((e) => rest(e) && e.item.tags.includes('popular')),
    newest: entries.filter((e) => rest(e) && e.item.tags.includes('new')),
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
  if (item.started) return item.percent === 0 ? '<1% colored' : `${item.percent}% colored`;
  return 'Not started';
}

export function cardAria(item: LibraryItem): string {
  const state =
    item.started && !item.completed && item.percent === 0
      ? 'less than 1 percent colored'
      : cardState(item);
  return `${item.title}, ${state}`;
}
