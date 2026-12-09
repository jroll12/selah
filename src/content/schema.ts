/**
 * Puzzle schema v2. One JSON file per passage in content/.
 * Adding a passage is a data change only.
 */
export interface PaletteColor {
  /** Palette number, 1 to N. */
  n: number;
  hex: string;
}

export interface Region {
  id: string;
  /** Palette number this region is colored with. */
  n: number;
  /** Closed SVG path in puzzle units. The pipeline emits M, L and Z only. */
  d: string;
  /** Where the number is drawn. Always inside the region. */
  label: [number, number];
  /** Radius of the largest circle that fits in the region, in puzzle units. */
  r: number;
}

export interface Verse {
  n: number;
  text: string;
}

export interface VerseSet {
  /** Share of regions (0 to 100) that must be filled to unlock this set. */
  unlockAtPercent: number;
  verses: Verse[];
}

export interface PassageV2 {
  schema: 2;
  id: string;
  title: string;
  reference: string;
  translation: string;
  translationName: string;
  tags: string[];
  estimatedMinutes: number;
  /** [width, height] of the puzzle coordinate space. */
  size: [number, number];
  palette: PaletteColor[];
  /** Stored largest first. Draw in order, hit-test in reverse. */
  regions: Region[];
  /** The last set always unlocks at 100. */
  sets: VerseSet[];
  art?: { source: string; generator: string };
}
