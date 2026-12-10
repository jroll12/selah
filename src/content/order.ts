import type { PassageV2 } from './schema';

export interface PassageEntry {
  /** File name without extension, used for stable ordering. */
  file: string;
  passage: PassageV2;
}

/** Library order: passages tagged "today" first, then by file name. */
export function sortPassages(entries: PassageEntry[]): PassageEntry[] {
  return [...entries].sort((a, b) => {
    const ta = a.passage.tags.includes('today') ? 0 : 1;
    const tb = b.passage.tags.includes('today') ? 0 : 1;
    if (ta !== tb) return ta - tb;
    return a.file.localeCompare(b.file);
  });
}
