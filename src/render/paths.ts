import { Skia, type SkPath } from '@shopify/react-native-skia';
import type { LoadedPassage } from '../content/load';

const cache = new Map<string, { source: LoadedPassage; paths: SkPath[] }>();

/** Skia paths for every region, parsed once per passage with MakeFromSVGString and cached. */
export function getRegionPaths(lp: LoadedPassage): SkPath[] {
  const hit = cache.get(lp.passage.id);
  if (hit && hit.source === lp) return hit.paths;
  const paths = lp.passage.regions.map((r) => {
    const p = Skia.Path.MakeFromSVGString(r.d);
    if (!p) throw new Error(`Region ${r.id} has an invalid path`);
    return p;
  });
  cache.set(lp.passage.id, { source: lp, paths });
  return paths;
}
