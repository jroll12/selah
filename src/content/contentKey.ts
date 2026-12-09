import type { PassageV2 } from './schema';

/**
 * Fingerprint of the parts of a passage that progress depends on (region order and numbers).
 * If the art is regenerated, the key changes and that passage's progress resets instead of
 * pointing at the wrong regions.
 */
export function contentKey(p: PassageV2): string {
  let h = 0x811c9dc5;
  const mix = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  };
  for (const r of p.regions) mix(`${r.id}:${r.n};`);
  return `${p.regions.length}:${h.toString(16)}`;
}
