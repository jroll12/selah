import { buildGeometry, type PassageGeometry } from '../geometry/build';
import { contentKey } from './contentKey';
import type { PassageV2 } from './schema';

export interface LoadedPassage {
  passage: PassageV2;
  geometry: PassageGeometry;
  key: string;
  /** Palette hex by number, for fast lookup while drawing. */
  colors: Map<number, string>;
}

const cache = new Map<string, LoadedPassage>();

/** Builds geometry once per passage and caches it. Never call buildGeometry on render. */
export function loadPassage(passage: PassageV2): LoadedPassage {
  const hit = cache.get(passage.id);
  if (hit && hit.passage === passage) return hit;
  const loaded: LoadedPassage = {
    passage,
    geometry: buildGeometry(passage),
    key: contentKey(passage),
    colors: new Map(passage.palette.map((c) => [c.n, c.hex])),
  };
  cache.set(passage.id, loaded);
  return loaded;
}
