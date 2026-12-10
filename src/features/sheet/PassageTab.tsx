import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import type { LoadedPassage } from '@/content/load';
import type { Verse } from '@/content/schema';
import { regionsUntilUnlock } from '@/game/unlock';
import { LockedSet } from './LockedSet';
import { VerseText } from './VerseText';

/**
 * Every unlocked verse as plain text with verse numbers only. No set headers.
 * Locked sets follow as skeleton lines with the areas left to unlock each.
 */
export function PassageTab({
  lp,
  filledCount,
  unlockedCount,
}: {
  lp: LoadedPassage;
  filledCount: number;
  unlockedCount: number;
}) {
  const sets = lp.passage.sets;
  const verses = useMemo<Verse[]>(
    () => sets.slice(0, unlockedCount).flatMap((s) => s.verses),
    [sets, unlockedCount],
  );
  const locked = sets.slice(unlockedCount).map((_, i) => unlockedCount + i);
  return (
    <View style={styles.list}>
      {verses.length > 0 && <VerseText verses={verses} />}
      {locked.map((index) => (
        <LockedSet
          key={index}
          remaining={regionsUntilUnlock(sets, index, filledCount, lp.geometry.count)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 20 },
});
