import {
  artFileName,
  EXPORT_SCALE,
  exportSize,
  pngDataUri,
} from '../features/completion/exportSpec';
import { allVerses, buildPrintHtml, escapeHtml } from '../features/completion/printHtml';
import {
  SHARE_SECTIONS,
  sectionChecked,
  sectionEnabled,
  toggleInclude,
} from '../features/completion/shareInclude';
import { defaultShareInclude } from '../game/shareText';
import { readPsalm23 } from '../test-utils/helpers';

const psalm = readPsalm23();

describe('export spec', () => {
  it('renders the Save PNG at 2x the puzzle size', () => {
    expect(EXPORT_SCALE).toBe(2);
    expect(exportSize(psalm.size)).toEqual({ width: 2400, height: 2000 });
    expect(exportSize(psalm.size, 1)).toEqual({ width: 1200, height: 1000 });
  });

  it('names the file after the passage', () => {
    expect(artFileName('psalm-23')).toBe('selah-psalm-23.png');
  });

  it('wraps base64 as a data URI', () => {
    expect(pngDataUri('AAAA')).toBe('data:image/png;base64,AAAA');
  });
});

describe('print html', () => {
  it('lists every verse in order with its number', () => {
    const verses = allVerses(psalm);
    const expected = psalm.sets.flatMap((s) => s.verses).length;
    expect(verses).toHaveLength(expected);
    expect(verses.map((v) => v.n)).toEqual([...verses.map((v) => v.n)].sort((a, b) => a - b));
  });

  it('includes the art, title, reference, verses and translation name', () => {
    const html = buildPrintHtml({
      title: psalm.title,
      reference: psalm.reference,
      translationName: psalm.translationName,
      verses: allVerses(psalm),
      imageSrc: pngDataUri('AAAA'),
    });
    expect(html).toContain('<img');
    expect(html).toContain('data:image/png;base64,AAAA');
    expect(html).toContain(`<h1>${psalm.title}</h1>`);
    expect(html).toContain(psalm.translationName);
    for (const v of allVerses(psalm)) {
      expect(html).toContain(`<span class="n">${v.n}</span>`);
      expect(html).toContain(escapeHtml(v.text));
    }
  });

  it('escapes markup in text', () => {
    expect(escapeHtml(`<b>"Tom" & 'Jo'</b>`)).toBe(
      '&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jo&#39;&lt;/b&gt;',
    );
    const html = buildPrintHtml({
      title: '<x>',
      reference: 'r',
      translationName: 't',
      verses: [{ n: 1, text: '<script>alert(1)</script>' }],
      imageSrc: pngDataUri(''),
    });
    expect(html).not.toContain('<script>');
  });

  it('merges duplicate verse numbers across sets', () => {
    const verses = allVerses({
      sets: [
        { unlockAtPercent: 50, verses: [{ n: 2, text: 'b' }] },
        {
          unlockAtPercent: 100,
          verses: [
            { n: 1, text: 'a' },
            { n: 2, text: 'b2' },
          ],
        },
      ],
    });
    expect(verses).toEqual([
      { n: 1, text: 'a' },
      { n: 2, text: 'b' },
    ]);
  });
});

describe('share include', () => {
  const r = { observe: 'saw', apply: '', pray: 'amen' };

  it('lists Observe, Apply and Pray', () => {
    expect(SHARE_SECTIONS.map((s) => s.label)).toEqual(['Observe', 'Apply', 'Pray']);
  });

  it('disables empty sections', () => {
    expect(sectionEnabled(r, 'observe')).toBe(true);
    expect(sectionEnabled(r, 'apply')).toBe(false);
  });

  it('starts with Pray off and empty sections off', () => {
    const inc = defaultShareInclude(r);
    expect(inc).toEqual({ observe: true, apply: false, pray: false });
    expect(sectionChecked(inc, r, 'pray')).toBe(false);
  });

  it('toggles a written section and ignores an empty one', () => {
    const inc = defaultShareInclude(r);
    const withPray = toggleInclude(inc, r, 'pray');
    expect(withPray.pray).toBe(true);
    expect(toggleInclude(withPray, r, 'pray').pray).toBe(false);
    expect(toggleInclude(inc, r, 'apply')).toBe(inc);
  });
});
