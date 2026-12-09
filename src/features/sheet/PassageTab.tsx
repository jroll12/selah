import { useMemo } from 'react';
import type { LoadedPassage } from '@/content/load';
import type { Verse } from '@/content/schema';
import { VerseText } from './VerseText';

/** Every unlocked verse as plain text with verse numbers only. No set headers. */
export function PassageTab({ lp, unlockedCount }: { lp: LoadedPassage; unlockedCount: number }) {
  const verses = useMemo<Verse[]>(
    () => lp.passage.sets.slice(0, unlockedCount).flatMap((s) => s.verses),
    [lp, unlockedCount],
  );
  return <VerseText verses={verses} />;
}
