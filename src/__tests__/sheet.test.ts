import {
  clampPage,
  effectiveTab,
  floatingLabel,
  hasUnread,
  isTallTab,
  MIN_ART_HEIGHT,
  MIN_SHEET_HEIGHT,
  newestSetIndex,
  primaryAction,
  shownSetIndex,
  sheetHeightFor,
  stepText,
} from '../game/sheet';

describe('primaryAction', () => {
  it('is Keep coloring, guarded, on every tab before completion', () => {
    for (const tab of ['latest', 'passage', 'reflect'] as const) {
      expect(primaryAction(tab, false)).toEqual({
        kind: 'hide',
        label: 'Keep coloring',
        guarded: true,
      });
    }
  });

  it('walks Latest, Passage, Reflect after completion and never says Keep coloring', () => {
    expect(primaryAction('latest', true)).toMatchObject({
      label: 'Read the full passage',
      kind: 'tab',
      tab: 'passage',
    });
    expect(primaryAction('passage', true)).toMatchObject({
      label: 'Continue to Reflect',
      kind: 'tab',
      tab: 'reflect',
    });
    expect(primaryAction('reflect', true)).toEqual({ kind: 'hide', label: 'Done', guarded: false });
  });
});

describe('tabs and height', () => {
  it('falls back from Reflect when not complete', () => {
    expect(effectiveTab('reflect', false)).toBe('latest');
    expect(effectiveTab('reflect', true)).toBe('reflect');
    expect(effectiveTab('passage', false)).toBe('passage');
  });

  it('is tall for Reflect and for Passage after completion only', () => {
    expect(isTallTab('reflect', true)).toBe(true);
    expect(isTallTab('passage', true)).toBe(true);
    expect(isTallTab('passage', false)).toBe(false);
    expect(isTallTab('latest', true)).toBe(false);
    expect(isTallTab('reflect', false)).toBe(false);
  });

  it('uses about 60 and 78 percent of the window', () => {
    expect(sheetHeightFor(800, 100, false)).toBe(480);
    expect(sheetHeightFor(800, 0, true)).toBe(624);
  });

  it('leaves the art at least 160pt', () => {
    const h = sheetHeightFor(600, 120, true);
    expect(600 - 120 - h).toBeGreaterThanOrEqual(MIN_ART_HEIGHT);
    expect(h).toBe(320);
  });

  it('never drops under the minimum on tiny windows', () => {
    expect(sheetHeightFor(400, 120, false)).toBe(MIN_SHEET_HEIGHT);
  });
});

describe('unread state', () => {
  it('is unread when an unlocked set is above the seen index', () => {
    expect(hasUnread(-1, 0)).toBe(false);
    expect(hasUnread(-1, 1)).toBe(true);
    expect(hasUnread(0, 1)).toBe(false);
    expect(hasUnread(0, 2)).toBe(true);
    expect(hasUnread(2, 3)).toBe(false);
  });

  it('labels the floating button', () => {
    expect(floatingLabel(false)).toEqual({ text: 'Passage', meter: null, a11y: 'Open passage' });
    expect(floatingLabel(true)).toEqual({
      text: 'New verses',
      meter: null,
      a11y: 'Open passage, new verses',
    });
  });

  it('shows how far the next verse is while nothing is unread', () => {
    expect(floatingLabel(false, 12)).toEqual({
      text: 'Passage',
      meter: 'Next verse in 12 areas',
      a11y: 'Open passage. Next verse in 12 areas',
    });
    expect(floatingLabel(false, 1).meter).toBe('Next verse in 1 area');
    // Unread verses win: the meter waits until they are seen.
    expect(floatingLabel(true, 12).meter).toBeNull();
  });
});

describe('pages', () => {
  it('finds the newest unlocked set', () => {
    expect(newestSetIndex(0)).toBe(0);
    expect(newestSetIndex(3)).toBe(2);
  });

  it('clamps the page', () => {
    expect(clampPage(-1, 3)).toBe(0);
    expect(clampPage(5, 3)).toBe(2);
    expect(clampPage(1, 0)).toBe(0);
  });

  it('reports which sets are shown', () => {
    expect(shownSetIndex('latest', 1, 2, 3)).toBe(1);
    expect(shownSetIndex('latest', 2, 2, 3)).toBe(-1);
    expect(shownSetIndex('latest', 0, 0, 3)).toBe(-1);
    expect(shownSetIndex('passage', 0, 2, 3)).toBe(1);
    expect(shownSetIndex('reflect', 0, 3, 3)).toBe(-1);
  });

  it('writes the step text', () => {
    expect(stepText(1, 3)).toBe('Set 2 of 3');
  });
});
