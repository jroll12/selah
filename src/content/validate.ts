import { buildGeometry, regionContains } from '../geometry/build.ts';
import { topmostRegionAt } from '../geometry/hitTest.ts';
import { parsePathRings } from '../geometry/polygon.ts';
import type { PassageV2 } from './schema.ts';

const LIMITS = {
  paletteMin: 60,
  paletteMax: 80,
  regionsMin: 250,
  regionsMax: 500,
} as const;

const HEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Validates one passage. Returns a list of human-readable errors; empty means valid.
 * Used by scripts/validate-content.ts (CI) and by the Jest suite.
 */
export function validatePassage(input: unknown): string[] {
  const errors: string[] = [];
  const p = input as Partial<PassageV2>;
  if (!p || typeof p !== 'object') return ['Passage is not an object'];

  if (p.schema !== 2) errors.push(`schema must be 2, got ${String(p.schema)}`);
  for (const key of ['id', 'title', 'reference', 'translation', 'translationName'] as const) {
    if (typeof p[key] !== 'string' || p[key].length === 0) errors.push(`${key} must be a non-empty string`);
  }
  if (!Array.isArray(p.tags)) errors.push('tags must be an array');
  if (
    !Array.isArray(p.size) ||
    p.size.length !== 2 ||
    !(p.size[0] > 0) ||
    !(p.size[1] > 0)
  ) {
    errors.push('size must be [width, height] with positive numbers');
  }

  // Palette
  const palette = Array.isArray(p.palette) ? p.palette : [];
  if (!Array.isArray(p.palette)) errors.push('palette must be an array');
  if (palette.length < LIMITS.paletteMin || palette.length > LIMITS.paletteMax) {
    errors.push(`palette has ${palette.length} colors, expected ${LIMITS.paletteMin} to ${LIMITS.paletteMax}`);
  }
  const paletteNs = new Set<number>();
  palette.forEach((c, i) => {
    if (c.n !== i + 1) errors.push(`palette[${i}].n is ${c.n}, expected ${i + 1}`);
    if (!HEX.test(c.hex)) errors.push(`palette[${i}].hex "${c.hex}" is not #RRGGBB`);
    paletteNs.add(c.n);
  });

  // Regions
  const regions = Array.isArray(p.regions) ? p.regions : [];
  if (!Array.isArray(p.regions)) errors.push('regions must be an array');
  if (regions.length < LIMITS.regionsMin || regions.length > LIMITS.regionsMax) {
    errors.push(`there are ${regions.length} regions, expected ${LIMITS.regionsMin} to ${LIMITS.regionsMax}`);
  }
  const used = new Set<number>();
  const ids = new Set<string>();
  let pathsOk = true;
  regions.forEach((r, i) => {
    if (ids.has(r.id)) errors.push(`region ${i} has duplicate id "${r.id}"`);
    ids.add(r.id);
    if (!paletteNs.has(r.n)) errors.push(`region ${r.id} uses number ${r.n}, which is not in the palette`);
    used.add(r.n);
    if (!(r.r > 0)) errors.push(`region ${r.id} has radius ${r.r}, expected > 0`);
    try {
      parsePathRings(r.d);
    } catch (e) {
      pathsOk = false;
      errors.push(`region ${r.id} path: ${(e as Error).message}`);
    }
  });
  for (const n of paletteNs) {
    if (!used.has(n)) errors.push(`palette color ${n} is not used by any region`);
  }

  // Labels inside their regions
  if (pathsOk && regions.length > 0 && Array.isArray(p.size)) {
    const g = buildGeometry(p as PassageV2);
    regions.forEach((r, i) => {
      const [x, y] = r.label;
      if (!regionContains(g, i, x, y)) {
        errors.push(`region ${r.id} label (${x}, ${y}) is not inside its region`);
        return;
      }
      // Taps go to the topmost region (later in the list). A label under another region can
      // never be tapped, so an island must be listed after the area that surrounds it.
      const top = topmostRegionAt(g, x, y);
      if (top !== i) {
        errors.push(
          `region ${r.id} label (${x}, ${y}) is covered by region ${regions[top]!.id}, which is listed after it. List the inner region after the one around it`,
        );
      }
    });
  }

  // Sets
  const sets = Array.isArray(p.sets) ? p.sets : [];
  if (sets.length === 0) errors.push('sets must have at least one set');
  let prev = 0;
  sets.forEach((s, i) => {
    if (!(s.unlockAtPercent > prev)) {
      errors.push(`sets[${i}].unlockAtPercent ${s.unlockAtPercent} must be greater than ${prev}`);
    }
    if (s.unlockAtPercent > 100) errors.push(`sets[${i}].unlockAtPercent is over 100`);
    prev = s.unlockAtPercent;
    if (!Array.isArray(s.verses) || s.verses.length === 0) errors.push(`sets[${i}] has no verses`);
  });
  const last = sets[sets.length - 1];
  if (last && last.unlockAtPercent !== 100) errors.push(`the last set unlocks at ${last.unlockAtPercent}, expected 100`);

  return errors;
}
