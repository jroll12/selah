import { buildGeometry } from '../geometry/build';
import { resolveTap, topmostRegionAt } from '../geometry/hitTest';
import type { PassageV2, Region } from '../content/schema';
import { readPsalm23, squaresPassage } from '../test-utils/helpers';

function square(id: string, n: number, x: number, y: number, s: number): Region {
  return {
    id,
    n,
    d: `M${x} ${y} L${x + s} ${y} L${x + s} ${y + s} L${x} ${y + s} Z`,
    label: [x + s / 2, y + s / 2],
    r: s / 2,
  };
}

function custom(regions: Region[]): PassageV2 {
  return { ...squaresPassage({ colors: 2, regions: 1 }), size: [200, 200], regions };
}

describe('resolveTap', () => {
  it('fills the tapped region when it is the selected color', () => {
    const g = buildGeometry(squaresPassage({ colors: 2, regions: 4 }));
    const filled = new Uint8Array(g.count);
    expect(resolveTap(g, filled, 1, 5, 5, 1)).toEqual({ kind: 'fill', region: 0 });
  });

  it('selects the color of a region with another number', () => {
    const g = buildGeometry(squaresPassage({ colors: 2, regions: 4 }));
    const filled = new Uint8Array(g.count);
    expect(resolveTap(g, filled, 1, 25, 5, 1)).toEqual({ kind: 'select', region: 1, n: 2 });
  });

  it('ignores a filled region', () => {
    const g = buildGeometry(squaresPassage({ colors: 2, regions: 4 }));
    const filled = new Uint8Array(g.count);
    filled[1] = 1;
    expect(resolveTap(g, filled, 1, 25, 5, 1)).toEqual({ kind: 'none' });
  });

  it('hit-tests in reverse order so a small region on top of a large one wins', () => {
    const g = buildGeometry(custom([square('big', 1, 0, 0, 100), square('small', 2, 40, 40, 10)]));
    expect(topmostRegionAt(g, 45, 45)).toBe(1);
    expect(topmostRegionAt(g, 10, 10)).toBe(0);
  });

  it('fills a tiny selected region near the tap before selecting the big neighbor', () => {
    const g = buildGeometry(custom([square('big', 1, 0, 0, 100), square('tiny', 2, 100, 50, 4)]));
    const filled = new Uint8Array(g.count);
    // Tap lands inside the big region, 3 units from the tiny one. Scale 1: tiny r is 2pt, tolerance 10pt.
    expect(resolveTap(g, filled, 2, 97, 52, 1)).toEqual({ kind: 'fill', region: 1 });
  });

  it('does not forgive taps further than 10pt on screen', () => {
    const g = buildGeometry(custom([square('big', 1, 0, 0, 100), square('tiny', 2, 100, 50, 4)]));
    const filled = new Uint8Array(g.count);
    // 12 units away at scale 1 is 12pt.
    expect(resolveTap(g, filled, 2, 88, 52, 1)).toEqual({ kind: 'select', region: 0, n: 1 });
    // At scale 0.5 the same 12 units is only 6pt, so it is forgiven.
    expect(resolveTap(g, filled, 2, 88, 52, 0.5)).toEqual({ kind: 'fill', region: 1 });
  });

  it('does not forgive regions that are not tiny on screen', () => {
    const g = buildGeometry(custom([square('big', 1, 0, 0, 100), square('mid', 2, 100, 50, 20)]));
    const filled = new Uint8Array(g.count);
    // mid has r = 10 units; at scale 1 that is 10pt, not under 8pt.
    expect(resolveTap(g, filled, 2, 97, 55, 1)).toEqual({ kind: 'select', region: 0, n: 1 });
  });

  it('resolves taps on real Psalm 23 regions at fit scale', () => {
    const p = readPsalm23();
    const g = buildGeometry(p);
    const filled = new Uint8Array(g.count);
    const i = 10;
    const n = p.regions[i]!.n;
    const [x, y] = p.regions[i]!.label;
    expect(resolveTap(g, filled, n, x, y, 0.3)).toEqual({ kind: 'fill', region: i });
  });

  it('runs a worst-case tap on Psalm 23 in under 2ms', () => {
    const g = buildGeometry(readPsalm23());
    const filled = new Uint8Array(g.count);
    resolveTap(g, filled, 1, 600, 500, 0.3);
    const t0 = performance.now();
    for (let k = 0; k < 20; k++) resolveTap(g, filled, (k % 71) + 1, 37 * k, 29 * k, 0.3);
    expect((performance.now() - t0) / 20).toBeLessThan(2);
  });
});
