import { buildGeometry } from '../geometry/build';
import {
  applyFill,
  deriveProgress,
  nextSelectedColor,
  percentFilled,
  percentText,
  percentWords,
  unfinishedColors,
} from '../game/progress';
import { fillsToUnlock, lockedSetText, regionsUntilUnlock, unlockedSetCount } from '../game/unlock';
import { hintZoom, pickHintRegion } from '../game/hint';
import { numberStyle } from '../game/numberStyle';
import { replayCount } from '../game/replay';
import {
  colorDoneMessage,
  filledAnnouncement,
  firstFillMessage,
  puzzleSummary,
  wrongColorMessage,
} from '../game/copy';
import { buildShareText, canShare, defaultShareInclude, hasAnyReflection } from '../game/shareText';
import { contentKey } from '../content/contentKey';
import { sortPassages } from '../content/order';
import { readPsalm23, squaresPassage } from '../test-utils/helpers';

const psalm = readPsalm23();
const g = buildGeometry(psalm);

describe('unlock thresholds on Psalm 23 (371 regions)', () => {
  it('unlocks six one-verse sets at 19, 90, 160, 231, 301 and 371 fills', () => {
    expect(psalm.sets.map((s) => fillsToUnlock(s, 371))).toEqual([19, 90, 160, 231, 301, 371]);
    expect(unlockedSetCount(psalm.sets, 18, 371)).toBe(0);
    expect(unlockedSetCount(psalm.sets, 19, 371)).toBe(1);
    expect(unlockedSetCount(psalm.sets, 89, 371)).toBe(1);
    expect(unlockedSetCount(psalm.sets, 90, 371)).toBe(2);
    expect(unlockedSetCount(psalm.sets, 370, 371)).toBe(5);
    expect(unlockedSetCount(psalm.sets, 371, 371)).toBe(6);
  });

  it('counts regions left to unlock', () => {
    expect(regionsUntilUnlock(psalm.sets, 3, 200, 371)).toBe(31);
    expect(regionsUntilUnlock(psalm.sets, 0, 200, 371)).toBe(0);
    expect(lockedSetText(1)).toBe('Color 1 more area to unlock');
    expect(lockedSetText(42)).toBe('Color 42 more areas to unlock');
  });
});

describe('progress', () => {
  it('derives filled state from the fill order and ignores duplicates', () => {
    const p = deriveProgress(g, [0, 5, 5, 9]);
    expect(p.filledCount).toBe(3);
    expect(p.filled[5]).toBe(1);
    const total = Array.from(p.remaining).reduce((a, b) => a + b, 0);
    expect(total).toBe(368);
  });

  it('applies a fill without mutating the previous state', () => {
    const p = deriveProgress(g, []);
    const q = applyFill(g, p, 3);
    expect(p.filled[3]).toBe(0);
    expect(q.filled[3]).toBe(1);
    expect(q.remaining[g.n[3]!]).toBe(p.remaining[g.n[3]!]! - 1);
    expect(applyFill(g, q, 3)).toBe(q);
  });

  it('rounds the percent down so 100 only shows when complete', () => {
    expect(percentFilled(370, 371)).toBe(99);
    expect(percentFilled(371, 371)).toBe(100);
    expect(percentFilled(0, 371)).toBe(0);
    expect(percentText(0, 371)).toBe('0%');
    expect(percentText(1, 371)).toBe('<1%');
    expect(percentText(4, 371)).toBe('1%');
    expect(percentWords(1, 371)).toBe('less than 1 percent');
  });

  it('keeps the color, then advances to the next higher unfinished number, wrapping', () => {
    const ns = [1, 2, 3, 4];
    expect(nextSelectedColor(ns, Uint16Array.from([0, 1, 0, 1, 1]), 1)).toBe(1);
    expect(nextSelectedColor(ns, Uint16Array.from([0, 0, 0, 1, 1]), 1)).toBe(3);
    expect(nextSelectedColor(ns, Uint16Array.from([0, 1, 0, 0, 0]), 4)).toBe(1);
    expect(nextSelectedColor(ns, Uint16Array.from([0, 0, 0, 0, 0]), 2)).toBeNull();
    expect(unfinishedColors(ns, Uint16Array.from([0, 1, 0, 2, 0]))).toEqual([1, 3]);
  });
});

describe('hint', () => {
  it('picks the unfilled region of the selected color closest to the view center', () => {
    const p = deriveProgress(g, []);
    const n = psalm.regions[0]!.n;
    const [x, y] = psalm.regions[0]!.label;
    expect(pickHintRegion(g, p.filled, p.remaining, n, x, y)).toEqual({ region: 0, n });
  });

  it('falls back to the nearest unfinished color by number', () => {
    const sq = buildGeometry(squaresPassage({ colors: 4, regions: 8 }));
    let p = deriveProgress(sq, []);
    for (const i of sq.byColor.get(2)!) p = applyFill(sq, p, i);
    const hint = pickHintRegion(sq, p.filled, p.remaining, 2, 0, 0);
    expect(hint?.n).toBe(1);
  });

  it('returns null when everything is filled', () => {
    const sq = buildGeometry(squaresPassage({ colors: 2, regions: 4 }));
    const p = deriveProgress(sq, [0, 1, 2, 3]);
    expect(pickHintRegion(sq, p.filled, p.remaining, 1, 0, 0)).toBeNull();
  });

  it('zooms enough to read the hinted number', () => {
    expect(hintZoom(4, 0.3)).toBeCloseTo(8, 0);
    expect(hintZoom(39, 0.3)).toBe(3);
  });
});

describe('numberStyle', () => {
  it('hides numbers under 6pt and fades them in to 8pt', () => {
    expect(numberStyle(10, 0.5).visible).toBe(false); // 5pt
    expect(numberStyle(12, 0.5).visible).toBe(true); // 6pt
    expect(numberStyle(14, 0.5).opacity).toBeCloseTo(0.5); // 7pt
    expect(numberStyle(16, 0.5).opacity).toBe(1); // 8pt
  });

  it('sizes numbers with clamp(r on screen × 1.1, 9, 22)', () => {
    expect(numberStyle(6, 1).fontSize).toBe(9);
    expect(numberStyle(15, 1).fontSize).toBeCloseTo(16.5);
    expect(numberStyle(39, 1).fontSize).toBe(22);
  });
});

describe('replay', () => {
  it('reveals all regions by the end', () => {
    expect(replayCount(371, 0)).toBe(0);
    expect(replayCount(371, 5000)).toBe(371);
    expect(replayCount(371, 9000)).toBe(371);
    const mid = replayCount(371, 2500);
    expect(mid).toBeGreaterThan(150);
    expect(mid).toBeLessThan(220);
  });
});

describe('copy', () => {
  it('matches the specified wording', () => {
    expect(wrongColorMessage(34)).toBe('That is a 34. Color 34 is selected, tap again to fill.');
    expect(puzzleSummary('Psalm 23', 34, 12, 6)).toBe(
      'Psalm 23, 34 percent colored, color 12 selected, 6 areas left in this color',
    );
    expect(puzzleSummary('Psalm 23', 100, null, 0)).toBe('Psalm 23, 100 percent colored, complete');
    expect(puzzleSummary('Psalm 23', 'less than 1 percent', 1, 4)).toBe(
      'Psalm 23, less than 1 percent colored, color 1 selected, 4 areas left in this color',
    );
    expect(firstFillMessage(3, 5)).toBe('Colored. 5 areas of color 3 to go.');
    expect(firstFillMessage(3, 1)).toBe('Colored. 1 area of color 3 to go.');
    expect(firstFillMessage(3, 0)).toBe('Colored. Color 3 is finished.');
    expect(colorDoneMessage(7)).toBe('Color 7 is finished.');
    expect(filledAnnouncement(5, 0)).toMatch(/finished/);
  });
});

describe('share text', () => {
  const r = { observe: ' He leads me. ', apply: 'Rest today.', pray: 'Thank You.' };

  it('leaves Pray off by default and includes the reference', () => {
    const include = defaultShareInclude(r);
    expect(include).toEqual({ observe: true, apply: true, pray: false });
    expect(buildShareText('Psalm 23', 'BSB', r, include)).toBe(
      'Psalm 23 (BSB)\n\nObserve\nHe leads me.\n\nApply\nRest today.',
    );
  });

  it('never includes empty sections', () => {
    const empty = { observe: 'x', apply: '  ', pray: '' };
    expect(defaultShareInclude(empty)).toEqual({ observe: true, apply: false, pray: false });
    expect(
      buildShareText('Psalm 23', 'BSB', empty, { observe: true, apply: true, pray: true }),
    ).toBe('Psalm 23 (BSB)\n\nObserve\nx');
    expect(
      canShare({ observe: '', apply: '', pray: '' }, { observe: true, apply: true, pray: true }),
    ).toBe(false);
    expect(hasAnyReflection({ observe: '', apply: '', pray: ' ' })).toBe(false);
  });
});

describe('content helpers', () => {
  it('changes the content key when regions change', () => {
    const a = readPsalm23();
    const b = readPsalm23();
    expect(contentKey(a)).toBe(contentKey(b));
    b.regions[0]!.n = b.regions[0]!.n === 1 ? 2 : 1;
    expect(contentKey(a)).not.toBe(contentKey(b));
  });

  it('orders passages tagged today first, then by file name', () => {
    const mk = (file: string, tags: string[]) => ({ file, passage: { ...psalm, id: file, tags } });
    const sorted = sortPassages([mk('b', []), mk('c', ['today']), mk('a', [])]);
    expect(sorted.map((e) => e.file)).toEqual(['c', 'a', 'b']);
  });
});
