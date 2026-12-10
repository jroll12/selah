import { buildGeometry, regionContains, regionDistance } from '../geometry/build';
import { parsePathRings } from '../geometry/polygon';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PassageV2 } from '../content/schema';
import { readPsalm23 } from '../test-utils/helpers';

describe('parsePathRings', () => {
  it('parses an M L Z polygon', () => {
    expect(parsePathRings('M0 0 L10 0 L10 10 Z')).toEqual([[0, 0, 10, 0, 10, 10]]);
  });
  it('parses decimals and negatives', () => {
    expect(parsePathRings('M-1.5 2 L3.25 -4 L0 0 Z')).toEqual([[-1.5, 2, 3.25, -4, 0, 0]]);
  });
  it('rejects open paths and curves', () => {
    expect(() => parsePathRings('M0 0 L1 0 L1 1')).toThrow(/not closed/);
    expect(() => parsePathRings('M0 0 Q1 1 2 2 Z')).toThrow();
  });
});

describe('buildGeometry on Psalm 23', () => {
  const passage = readPsalm23();
  const g = buildGeometry(passage);

  it('keeps every region in array order', () => {
    expect(g.count).toBe(371);
    expect(g.n[0]).toBe(passage.regions[0]!.n);
  });

  it('puts every label inside its region', () => {
    for (let i = 0; i < g.count; i++) {
      expect(regionContains(g, i, g.labelX[i]!, g.labelY[i]!)).toBe(true);
    }
  });

  it('measures distance to a region as zero inside and positive outside', () => {
    expect(regionDistance(g, 0, g.labelX[0]!, g.labelY[0]!)).toBe(0);
    expect(regionDistance(g, 0, -100, -100)).toBeGreaterThan(100);
  });

  it('parses the passage JSON and builds geometry in under 150ms', () => {
    const raw = readFileSync(join(__dirname, '../../content/psalm-23.json'), 'utf8');
    buildGeometry(JSON.parse(raw) as PassageV2); // warm up the JIT
    const t0 = performance.now();
    buildGeometry(JSON.parse(raw) as PassageV2);
    expect(performance.now() - t0).toBeLessThan(150);
  });
});
