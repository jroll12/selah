import type { PassageV2, Verse } from '../../content/schema';

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Every verse of every set, in verse order. Printing the finished art shows the whole passage. */
export function allVerses(passage: Pick<PassageV2, 'sets'>): Verse[] {
  const seen = new Set<number>();
  const verses: Verse[] = [];
  for (const set of passage.sets) {
    for (const v of set.verses) {
      if (seen.has(v.n)) continue;
      seen.add(v.n);
      verses.push(v);
    }
  }
  return verses.sort((a, b) => a.n - b.n);
}

export interface PrintInput {
  title: string;
  reference: string;
  translationName: string;
  verses: readonly Verse[];
  /** data: URI of the finished art as a PNG. */
  imageSrc: string;
}

/**
 * One-page HTML for expo-print: the art, the title and reference, every verse with its number,
 * and the translation name. Self contained (inline CSS, embedded image) so it prints the same
 * on iOS, Android and in a web print frame.
 */
export function buildPrintHtml(input: PrintInput): string {
  const verses = input.verses
    .map((v) => `<p class="v"><span class="n">${v.n}</span> ${escapeHtml(v.text)}</p>`)
    .join('\n');
  const title = escapeHtml(input.title);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  @page { margin: 14mm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Georgia, 'Times New Roman', serif; color: #141a2b; }
  .page { page-break-inside: avoid; }
  h1 { font-size: 24pt; margin: 0 0 2pt; text-align: center; }
  .ref { font-family: Helvetica, Arial, sans-serif; font-size: 11pt; color: #566078; text-align: center; margin: 0 0 10pt; }
  .art { display: block; margin: 0 auto 12pt; max-width: 100%; max-height: 120mm; border: 0.5pt solid #e4dccb; }
  .v { font-size: 12pt; line-height: 1.45; margin: 0 0 5pt; }
  .n { font-family: Helvetica, Arial, sans-serif; font-size: 8pt; font-weight: bold; color: #566078; vertical-align: super; }
  .tr { font-family: Helvetica, Arial, sans-serif; font-size: 9pt; color: #566078; margin: 10pt 0 0; text-align: center; }
</style>
</head>
<body>
<div class="page">
<h1>${title}</h1>
<p class="ref">${escapeHtml(input.reference)}</p>
<img class="art" alt="${title}, finished drawing" src="${input.imageSrc}">
${verses}
<p class="tr">${escapeHtml(input.translationName)}</p>
</div>
</body>
</html>`;
}
