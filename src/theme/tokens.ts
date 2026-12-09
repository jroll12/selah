/** Evensong design tokens. Source: PROMPT.md theme section and design/StyleC*.dc.html. */

export interface ThemeColors {
  bg: string;
  surface: string;
  line: string;
  text: string;
  muted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  soft: string;
  softText: string;
}

export type ThemeName = 'dark' | 'light';

export const themes: Record<ThemeName, ThemeColors> = {
  dark: {
    bg: '#121826',
    surface: '#1B2336',
    line: '#2B3650',
    text: '#F3EEE3',
    muted: '#A6AEC0',
    primary: '#E9B949',
    onPrimary: '#121826',
    accent: '#7FA6F5',
    // Not given in the prompt for dark. Taken from StyleC dark, checked by the contrast test.
    soft: '#2A3350',
    softText: '#E9B949',
  },
  light: {
    bg: '#FFFFFF',
    surface: '#F7F2E8',
    line: '#E4DCCB',
    text: '#141A2B',
    muted: '#566078',
    primary: '#1F2D52',
    onPrimary: '#FFFFFF',
    accent: '#E9B949',
    soft: '#FBEBC0',
    softText: '#6B4A00',
  },
};

/**
 * The art card is always paper white and the art palette is the same in both themes.
 * Number ink uses the light-theme muted color in both themes: dark muted on paper is 2.2:1.
 */
export const art = {
  paper: '#FBF9F4',
  outline: '#8A909C',
  numberInk: '#566078',
  matchTint: '#E6E4DE',
  hintRing: '#E9B949',
  hintEdge: '#1F2D52',
  cardBorder: '#E4DCCB',
} as const;

export const radii = { md: 14, lg: 22, pill: 999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const fonts = {
  serif: 'Newsreader_400Regular',
  serifItalic: 'Newsreader_400Regular_Italic',
  serifSemibold: 'Newsreader_600SemiBold',
  ui: 'InstrumentSans_400Regular',
  uiMedium: 'InstrumentSans_500Medium',
  uiSemibold: 'InstrumentSans_600SemiBold',
  uiBold: 'InstrumentSans_700Bold',
} as const;

/** Base type sizes in points. Secondary text never goes under 13pt (usability report). */
export const type = {
  wordmark: 34,
  title: 26,
  heading: 20,
  verse: 19,
  body: 16,
  label: 15,
  small: 13,
} as const;

/** Palette swatch geometry. */
export const swatch = { size: 52, selectedSize: 60, ring: 3 } as const;

/** Minimum touch target. */
export const hitSlop = 44;
