import { art, themes, type ThemeName } from '../theme/tokens';
import { contrastRatio, inkOn } from '../theme/contrast';
import { readPsalm23 } from '../test-utils/helpers';

const AA_TEXT = 4.5;
const AA_GRAPHIC = 3;

describe.each(['dark', 'light'] as ThemeName[])('%s theme contrast', (name) => {
  const t = themes[name];
  it.each([
    ['text on bg', t.text, t.bg],
    ['text on surface', t.text, t.surface],
    ['muted on bg', t.muted, t.bg],
    ['muted on surface', t.muted, t.surface],
    ['onPrimary on primary', t.onPrimary, t.primary],
    ['softText on soft', t.softText, t.soft],
  ])('%s meets 4.5:1', (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('primary is visible against bg as a control color (3:1)', () => {
    expect(contrastRatio(t.primary, t.bg)).toBeGreaterThanOrEqual(AA_GRAPHIC);
  });
});

describe('art card contrast (same in both themes)', () => {
  it('number ink meets 4.5:1 on paper and on the matching tint', () => {
    expect(contrastRatio(art.numberInk, art.paper)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(art.numberInk, art.matchTint)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('region outline and hint ring edge meet 3:1 on paper', () => {
    expect(contrastRatio(art.outline, art.paper)).toBeGreaterThanOrEqual(AA_GRAPHIC);
    expect(contrastRatio(art.hintEdge, art.paper)).toBeGreaterThanOrEqual(AA_GRAPHIC);
  });

  it('every palette color gets swatch ink that meets 4.5:1', () => {
    for (const c of readPsalm23().palette) {
      expect(contrastRatio(inkOn(c.hex), c.hex)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });
});
