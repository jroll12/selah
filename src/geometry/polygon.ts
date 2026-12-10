/**
 * Polygon geometry for puzzle regions. Pure TypeScript so it runs in Jest,
 * in Node (content validator) and as Reanimated worklets.
 */

/** Parses a path made of M, L and Z commands into rings of flat [x0, y0, x1, y1, ...]. */
export function parsePathRings(d: string): number[][] {
  const rings: number[][] = [];
  let current: number[] | null = null;
  const re = /([MLZmlz])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/g;
  let cmd = '';
  let pending: number | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d)) !== null) {
    if (m[1]) {
      if (pending !== null) throw new Error(`Odd coordinate count in path near "${m[0]}"`);
      cmd = m[1];
      if (cmd === 'M' || cmd === 'm') {
        current = [];
        rings.push(current);
      } else if (cmd === 'Z' || cmd === 'z') {
        current = null;
      } else if (cmd === 'l') {
        throw new Error('Relative path commands are not supported');
      }
      if (cmd === 'm') throw new Error('Relative path commands are not supported');
      continue;
    }
    const v = Number(m[2]);
    if (!current || (cmd !== 'M' && cmd !== 'L')) {
      throw new Error(`Coordinate outside an M or L command in path`);
    }
    if (pending === null) {
      pending = v;
    } else {
      current.push(pending, v);
      pending = null;
    }
  }
  if (pending !== null) throw new Error('Odd coordinate count in path');
  const leftover = d
    .replace(re, '')
    .trim()
    .replace(/[\s,]+/g, '');
  if (leftover.length > 0) throw new Error(`Unsupported path content: "${leftover.slice(0, 12)}"`);
  if (!/[Zz]\s*$/.test(d.trim())) throw new Error('Path is not closed with Z');
  for (const ring of rings) {
    if (ring.length < 6) throw new Error('Ring has fewer than 3 points');
  }
  if (rings.length === 0) throw new Error('Empty path');
  return rings;
}

/** Even-odd point in polygon over one flat ring. */
export function pointInRing(
  pts: ArrayLike<number>,
  start: number,
  end: number,
  x: number,
  y: number,
): boolean {
  'worklet';
  let inside = false;
  const count = (end - start) / 2;
  for (let i = 0, j = count - 1; i < count; j = i++) {
    const xi = pts[start + i * 2]!;
    const yi = pts[start + i * 2 + 1]!;
    const xj = pts[start + j * 2]!;
    const yj = pts[start + j * 2 + 1]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Squared distance from a point to the edges of one flat ring. */
export function distSqToRing(
  pts: ArrayLike<number>,
  start: number,
  end: number,
  x: number,
  y: number,
): number {
  'worklet';
  let best = Infinity;
  const count = (end - start) / 2;
  for (let i = 0, j = count - 1; i < count; j = i++) {
    const ax = pts[start + j * 2]!;
    const ay = pts[start + j * 2 + 1]!;
    const bx = pts[start + i * 2]!;
    const by = pts[start + i * 2 + 1]!;
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy;
    let t = len > 0 ? ((x - ax) * dx + (y - ay) * dy) / len : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + t * dx - x;
    const py = ay + t * dy - y;
    const dsq = px * px + py * py;
    if (dsq < best) best = dsq;
  }
  return best;
}
