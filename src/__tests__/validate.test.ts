import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validatePassage } from '../content/validate';
import type { PassageV2 } from '../content/schema';
import { readPsalm23 } from '../test-utils/helpers';

const contentDir = join(__dirname, '../../content');

describe('content validator', () => {
  it.each(readdirSync(contentDir).filter((f) => f.endsWith('.json')))('%s is valid', (file) => {
    const errors = validatePassage(JSON.parse(readFileSync(join(contentDir, file), 'utf8')));
    expect(errors).toEqual([]);
  });

  const base = () => readPsalm23();
  const failsWith = (p: PassageV2, pattern: RegExp) => {
    const errors = validatePassage(p);
    expect(errors.some((e) => pattern.test(e))).toBe(true);
  };

  it('fails when the palette has fewer than 60 colors', () => {
    const p = base();
    p.palette = p.palette.slice(0, 59);
    failsWith(p, /palette has 59 colors/);
  });

  it('fails when the palette has more than 80 colors', () => {
    const p = base();
    p.palette = Array.from({ length: 81 }, (_, i) => ({ n: i + 1, hex: '#123456' }));
    failsWith(p, /palette has 81 colors/);
  });

  it('fails when there are fewer than 250 regions', () => {
    const p = base();
    p.regions = p.regions.slice(0, 249);
    failsWith(p, /there are 249 regions/);
  });

  it('fails when a region number is not in the palette', () => {
    const p = base();
    p.regions[0]!.n = 99;
    failsWith(p, /uses number 99, which is not in the palette/);
  });

  it('fails when a palette color is unused', () => {
    const p = base();
    const n = p.regions[0]!.n;
    p.regions.forEach((r) => {
      if (r.n === n) r.n = n === 1 ? 2 : 1;
    });
    failsWith(p, new RegExp(`palette color ${n} is not used`));
  });

  it('fails when a region is listed before the region that covers its label', () => {
    // Put region 5 (color 54 in Psalm 23) back after the island it surrounds, in the wrong order.
    const p = base();
    const r = p.regions;
    const island = r.findIndex((x) => x.id === 'r0');
    const outer = r.findIndex((x) => x.id === 'r5');
    expect(island).toBeGreaterThan(outer); // the shipped content has them in the right order
    const [moved] = r.splice(island, 1);
    r.splice(0, 0, moved!);
    failsWith(p, /region r0 label .* is covered by region r5, which is listed after it/);
  });

  it('fails when a label is outside its region', () => {
    const p = base();
    p.regions[5]!.label = [-10, -10];
    failsWith(p, /label \(-10, -10\) is not inside its region/);
  });

  it('fails when set percents do not go up', () => {
    const p = base();
    p.sets[1]!.unlockAtPercent = 5;
    failsWith(p, /must be greater than 12/);
  });

  it('fails when the last set is not at 100', () => {
    const p = base();
    p.sets[p.sets.length - 1]!.unlockAtPercent = 95;
    failsWith(p, /last set unlocks at 95, expected 100/);
  });

  it('fails when a path uses unsupported commands', () => {
    const p = base();
    p.regions[3]!.d = 'M0 0 C1 1 2 2 3 3 Z';
    failsWith(p, /path:/);
  });
});
