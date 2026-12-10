import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PassageV2 } from '../content/schema';

export function readPsalm23(): PassageV2 {
  return JSON.parse(
    readFileSync(join(__dirname, '../../content/psalm-23.json'), 'utf8'),
  ) as PassageV2;
}

/** A small valid-shaped passage built from squares, for focused tests. */
export function squaresPassage(opts: {
  colors: number;
  regions: number;
  size?: number;
}): PassageV2 {
  const size = opts.size ?? 20;
  const perRow = Math.ceil(Math.sqrt(opts.regions));
  const regions = Array.from({ length: opts.regions }, (_, i) => {
    const x = (i % perRow) * size;
    const y = Math.floor(i / perRow) * size;
    return {
      id: `r${i}`,
      n: (i % opts.colors) + 1,
      d: `M${x} ${y} L${x + size} ${y} L${x + size} ${y + size} L${x} ${y + size} Z`,
      label: [x + size / 2, y + size / 2] as [number, number],
      r: size / 2,
    };
  });
  return {
    schema: 2,
    id: 'squares',
    title: 'Squares',
    reference: 'Test 1',
    translation: 'BSB',
    translationName: 'Berean Standard Bible',
    tags: [],
    estimatedMinutes: 1,
    size: [perRow * size, perRow * size],
    palette: Array.from({ length: opts.colors }, (_, i) => ({ n: i + 1, hex: '#336699' })),
    regions,
    sets: [
      { unlockAtPercent: 50, verses: [{ n: 1, text: 'One' }] },
      { unlockAtPercent: 100, verses: [{ n: 2, text: 'Two' }] },
    ],
  };
}
