import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { loadPassage } from '@/content/load';
import { passages } from '@/content/registry';
import { useProgress } from '@/store/progress';
import { buildSections, summarizePassage, type LibrarySections } from './sections';

/**
 * Library data derived from persisted progress. It only follows the store while the Library
 * is focused, so fills made in the drawing screen do not re-derive thumbnails underneath it.
 */
export function useLibrary(): LibrarySections {
  const [byPassage, setByPassage] = useState(() => useProgress.getState().byPassage);

  useFocusEffect(
    useCallback(() => {
      setByPassage(useProgress.getState().byPassage);
      return useProgress.subscribe((s) => setByPassage(s.byPassage));
    }, []),
  );

  return useMemo(
    () => buildSections(passages.map((p) => summarizePassage(loadPassage(p), byPassage[p.id]))),
    [byPassage],
  );
}
