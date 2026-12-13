import { loadPassage } from '../content/load';
import {
  buildSections,
  cardAria,
  cardState,
  heroAria,
  heroCta,
  heroMeta,
  summarizePassage,
  type LibraryEntry,
} from '../features/library/sections';
import { emptyProgress, type PassageProgress } from '../store/progress';
import { readPsalm23, squaresPassage } from '../test-utils/helpers';

const lp = loadPassage(readPsalm23());
const total = lp.geometry.count;

function progress(order: number[], extra: Partial<PassageProgress> = {}): PassageProgress {
  return { ...emptyProgress(lp), order, ...extra };
}

function fake(id: string, tags: string[], over: Partial<LibraryEntry['item']> = {}): LibraryEntry {
  return {
    lp,
    filled: new Uint8Array(0),
    item: {
      id,
      title: id,
      reference: id,
      tags,
      estimatedMinutes: 5,
      total: 10,
      filledCount: 0,
      percent: 0,
      started: false,
      completed: false,
      lastFillAt: 0,
      ...over,
    },
  };
}

describe('summarizePassage', () => {
  it('shows a fresh passage as not started', () => {
    const { item } = summarizePassage(lp, undefined);
    expect(item).toMatchObject({
      total,
      filledCount: 0,
      percent: 0,
      started: false,
      completed: false,
    });
  });

  it('derives progress from the saved fill order', () => {
    const { item, filled } = summarizePassage(lp, progress([0, 1, 2, 3]));
    expect(item.filledCount).toBe(4);
    expect(item.started).toBe(true);
    expect(item.completed).toBe(false);
    expect(filled[0]).toBe(1);
    expect(filled[10]).toBe(0);
  });

  it('ignores saved progress whose contentKey does not match', () => {
    const { item } = summarizePassage(lp, progress([0, 1, 2], { contentKey: 'stale' }));
    expect(item.filledCount).toBe(0);
    expect(item.started).toBe(false);
  });

  it('is completed when completedAt is set', () => {
    const { item } = summarizePassage(lp, progress([0], { completedAt: 123 }));
    expect(item.completed).toBe(true);
  });

  it('is completed when every region is filled', () => {
    const all = Array.from({ length: total }, (_, i) => i);
    const { item } = summarizePassage(lp, progress(all));
    expect(item.completed).toBe(true);
    expect(item.percent).toBe(100);
  });

  it('works for a small synthetic passage', () => {
    const small = loadPassage(squaresPassage({ colors: 2, regions: 4 }));
    const { item } = summarizePassage(small, undefined);
    expect(item.total).toBe(4);
  });
});

describe('hero copy', () => {
  it('reads Start, Continue and View', () => {
    expect(heroCta(fake('a', []).item)).toBe('Start');
    expect(heroCta(fake('a', [], { started: true, filledCount: 3 }).item)).toBe('Continue');
    expect(heroCta(fake('a', [], { completed: true }).item)).toBe('View');
  });

  it('uses the prototype meta lines', () => {
    const fresh = summarizePassage(lp, undefined).item;
    expect(heroMeta(fresh)).toBe(`${total} areas, about 15 minutes`);
    const going = summarizePassage(lp, progress([0, 1, 2])).item;
    expect(heroMeta(going)).toBe(`3 of ${total} areas colored`);
    expect(heroMeta({ ...going, completed: true })).toBe('Completed');
  });

  it('builds the hero label', () => {
    const going = summarizePassage(lp, progress([0, 1, 2])).item;
    expect(heroAria(going)).toBe(
      `Today's drawing, Psalm 23, 3 of ${total} areas colored. Continue`,
    );
    expect(heroAria(fake('x', [], { title: 'Psalm 1' }).item)).toBe(
      "Today's drawing, Psalm 1, not started. Start",
    );
  });

  it('gives small cards a text state', () => {
    expect(cardState(fake('a', []).item)).toBe('Not started');
    expect(cardState(fake('a', [], { started: true, percent: 40 }).item)).toBe('40% colored');
    expect(cardState(fake('a', [], { completed: true }).item)).toBe('Completed');
    expect(cardAria(fake('a', [], { completed: true }).item)).toBe('a, Completed');
  });
});

describe('buildSections', () => {
  it('a fresh install with only Psalm 23 shows just the hero', () => {
    const s = buildSections([summarizePassage(lp, undefined)]);
    expect(s.hero?.item.id).toBe('psalm-23');
    expect(s.popular).toEqual([]);
    expect(s.newest).toEqual([]);
    expect(s.completed).toEqual([]);
  });

  it('picks the first passage not completed as the hero', () => {
    const a = fake('a', ['today'], { completed: true });
    const b = fake('b', ['popular']);
    const c = fake('c', ['popular', 'new']);
    const s = buildSections([a, b, c]);
    expect(s.hero).toBe(b);
    expect(s.completed).toEqual([a]);
    // The hero is not repeated in Popular or New.
    expect(s.popular).toEqual([c]);
    expect(s.newest).toEqual([c]);
  });

  it('keeps completed passages out of Popular and New', () => {
    const a = fake('a', []);
    const b = fake('b', ['popular', 'new'], { completed: true });
    const s = buildSections([a, b]);
    expect(s.popular).toEqual([]);
    expect(s.newest).toEqual([]);
    expect(s.completed).toEqual([b]);
  });

  it('shows the first passage as the hero, with View, when every passage is completed', () => {
    const a = fake('a', [], { completed: true });
    const b = fake('b', [], { completed: true });
    const s = buildSections([a, b]);
    expect(s.hero).toBe(a);
    expect(heroCta(s.hero!.item)).toBe('View');
    expect(s.completed).toEqual([a, b]);
  });

  it('handles no passages', () => {
    const s = buildSections([]);
    expect(s).toEqual({ hero: null, seasonal: [], popular: [], newest: [], completed: [] });
  });

  it('makes the most recently colored unfinished passage the hero', () => {
    const a = fake('a', ['popular']);
    const b = fake('b', ['new'], { started: true, filledCount: 3, lastFillAt: 100 });
    const c = fake('c', ['new'], { started: true, filledCount: 9, lastFillAt: 200 });
    const done = fake('d', ['new'], { completed: true, started: true, lastFillAt: 300 });
    const s = buildSections([a, b, c, done]);
    expect(s.hero).toBe(c);
    expect(s.newest).toEqual([b]);
    expect(s.popular).toEqual([a]);
  });

  it('shows a Christmas row in November and December only, without repeats', () => {
    const a = fake('a', ['popular']);
    const xmas = fake('luke', ['new', 'christmas']);
    const other = fake('o', ['new']);
    const dec = buildSections([a, xmas, other], new Date(2026, 11, 13));
    expect(dec.seasonal).toEqual([{ title: 'Christmas', entries: [xmas] }]);
    expect(dec.newest).toEqual([other]);
    const july = buildSections([a, xmas, other], new Date(2026, 6, 1));
    expect(july.seasonal).toEqual([]);
    expect(july.newest).toEqual([xmas, other]);
  });
});

describe('percent text', () => {
  it('never shows 0% once an area is colored', () => {
    expect(cardState(fake('a', [], { started: true, filledCount: 1, percent: 0 }).item)).toBe(
      '<1% colored',
    );
    expect(cardAria(fake('a', [], { started: true, filledCount: 1, percent: 0 }).item)).toBe(
      'a, less than 1 percent colored',
    );
  });
});
