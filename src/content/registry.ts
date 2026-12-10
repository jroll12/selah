import { sortPassages, type PassageEntry } from './order';
import type { PassageV2 } from './schema';

/**
 * Every top-level JSON file in content/ is a passage. Dropping a new file there adds it,
 * with no code change. Subfolders (previews, source) are not scanned.
 */
const ctx = require.context('../../content', false, /\.json$/);

const entries: PassageEntry[] = sortPassages(
  ctx.keys().map((key) => ({
    file: key.replace(/^\.\//, '').replace(/\.json$/, ''),
    passage: ctx(key) as PassageV2,
  })),
);

export const passages: readonly PassageV2[] = entries.map((e) => e.passage);

const byId = new Map(passages.map((p) => [p.id, p]));

export function getPassageData(id: string): PassageV2 | undefined {
  return byId.get(id);
}
