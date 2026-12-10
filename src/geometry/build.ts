import type { PassageV2 } from '../content/schema.ts';
import { distSqToRing, parsePathRings, pointInRing } from './polygon.ts';

/**
 * Flattened, typed-array geometry for one passage. Built once at load,
 * never persisted and never rebuilt on render.
 */
export interface PassageGeometry {
  count: number;
  width: number;
  height: number;
  /** All ring points, x and y interleaved. */
  pts: Float32Array;
  /** Start offset into pts for each ring, plus a final end offset. */
  ringStart: Uint32Array;
  /** First ring index for each region, plus a final end index. */
  regionRing: Uint32Array;
  /** minX, minY, maxX, maxY per region. */
  bbox: Float32Array;
  labelX: Float32Array;
  labelY: Float32Array;
  r: Float32Array;
  /** Palette number per region. */
  n: Uint16Array;
  /** Region indexes per palette number, in array order. */
  byColor: Map<number, Uint16Array>;
  /** Palette numbers in ascending order. */
  paletteNs: number[];
}

export function buildGeometry(passage: PassageV2): PassageGeometry {
  const count = passage.regions.length;
  const ringsPerRegion: number[][][] = passage.regions.map((r) => parsePathRings(r.d));
  let ringTotal = 0;
  let ptTotal = 0;
  for (const rings of ringsPerRegion) {
    ringTotal += rings.length;
    for (const ring of rings) ptTotal += ring.length;
  }
  const pts = new Float32Array(ptTotal);
  const ringStart = new Uint32Array(ringTotal + 1);
  const regionRing = new Uint32Array(count + 1);
  const bbox = new Float32Array(count * 4);
  const labelX = new Float32Array(count);
  const labelY = new Float32Array(count);
  const r = new Float32Array(count);
  const n = new Uint16Array(count);
  const colorLists = new Map<number, number[]>();

  let ringIdx = 0;
  let ptIdx = 0;
  for (let i = 0; i < count; i++) {
    const region = passage.regions[i]!;
    regionRing[i] = ringIdx;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const ring of ringsPerRegion[i]!) {
      ringStart[ringIdx++] = ptIdx;
      for (let k = 0; k < ring.length; k += 2) {
        const x = ring[k]!;
        const y = ring[k + 1]!;
        pts[ptIdx++] = x;
        pts[ptIdx++] = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    bbox[i * 4] = minX;
    bbox[i * 4 + 1] = minY;
    bbox[i * 4 + 2] = maxX;
    bbox[i * 4 + 3] = maxY;
    labelX[i] = region.label[0];
    labelY[i] = region.label[1];
    r[i] = region.r;
    n[i] = region.n;
    const list = colorLists.get(region.n);
    if (list) list.push(i);
    else colorLists.set(region.n, [i]);
  }
  ringStart[ringIdx] = ptIdx;
  regionRing[count] = ringIdx;

  const byColor = new Map<number, Uint16Array>();
  for (const [k, list] of colorLists) byColor.set(k, Uint16Array.from(list));
  const paletteNs = passage.palette.map((p) => p.n).sort((a, b) => a - b);

  return {
    count,
    width: passage.size[0],
    height: passage.size[1],
    pts,
    ringStart,
    regionRing,
    bbox,
    labelX,
    labelY,
    r,
    n,
    byColor,
    paletteNs,
  };
}

/** True when the point (puzzle units) is inside region i (even-odd over its rings). */
export function regionContains(g: PassageGeometry, i: number, x: number, y: number): boolean {
  const b = i * 4;
  if (x < g.bbox[b]! || y < g.bbox[b + 1]! || x > g.bbox[b + 2]! || y > g.bbox[b + 3]!)
    return false;
  let inside = false;
  for (let ring = g.regionRing[i]!; ring < g.regionRing[i + 1]!; ring++) {
    if (pointInRing(g.pts, g.ringStart[ring]!, g.ringStart[ring + 1]!, x, y)) inside = !inside;
  }
  return inside;
}

/** Distance (puzzle units) from a point to region i. Zero when inside. */
export function regionDistance(g: PassageGeometry, i: number, x: number, y: number): number {
  if (regionContains(g, i, x, y)) return 0;
  let best = Infinity;
  for (let ring = g.regionRing[i]!; ring < g.regionRing[i + 1]!; ring++) {
    const d = distSqToRing(g.pts, g.ringStart[ring]!, g.ringStart[ring + 1]!, x, y);
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/** Squared distance from a point to the region's bounding box. Zero inside the box. */
export function bboxDistSq(g: PassageGeometry, i: number, x: number, y: number): number {
  const b = i * 4;
  const dx = Math.max(g.bbox[b]! - x, 0, x - g.bbox[b + 2]!);
  const dy = Math.max(g.bbox[b + 1]! - y, 0, y - g.bbox[b + 3]!);
  return dx * dx + dy * dy;
}
