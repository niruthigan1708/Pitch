/**
 * PITCH design tokens: the single source of truth for colours, spacing,
 * typography, radius and touch targets.
 *
 * Colours live in a palette object typed by `ColorPalette`, so a dark palette
 * can be added later and passed to `createTheme` without touching screens.
 */

export interface ColorPalette {
  primary: string;
  onPrimary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  danger: string;
  dangerSurface: string;
  success: string;
  successSurface: string;
  info: string;
  infoSurface: string;
  warning: string;
  warningSurface: string;
  favourite: string;
  /** Background of an active (favourited) heart button. */
  favouriteSurface: string;
  tabInactive: string;
  /** Brand band behind headers, the Home hero and the Login hero. */
  hero: string;
  /** The logo tile, one step lighter so it stands out on the hero band. */
  heroRaised: string;
  onHero: string;
  /** Secondary text on the hero band. */
  onHeroMuted: string;
  /** Gold accent (the ball in the logo, captain badge, highlights). */
  highlight: string;
  onHighlight: string;
  /** The pitch strip in the logo. */
  pitchStrip: string;
  shadow: string;
  /** Dimmed layer behind dialogs and sheets. */
  backdrop: string;
}

export const lightColors: ColorPalette = {
  primary: '#166534',
  onPrimary: '#FFFFFF',
  accent: '#C62828',
  background: '#F2F5F0',
  surface: '#FFFFFF',
  surfaceMuted: '#E6EDE4',
  border: '#D8E0D4',
  textPrimary: '#1A1C19',
  textSecondary: '#44483F',
  textMuted: '#72776C',
  danger: '#B3261E',
  dangerSurface: '#FCE8E6',
  success: '#2E7D32',
  successSurface: '#E6F4EA',
  info: '#1E5BA8',
  infoSurface: '#E8F0FB',
  warning: '#8A5300',
  warningSurface: '#FFF3DC',
  favourite: '#D32F2F',
  favouriteSurface: '#FDECEC',
  tabInactive: '#72776C',
  hero: '#0B3D22',
  heroRaised: '#17603A',
  onHero: '#FFFFFF',
  onHeroMuted: '#C9E4D2',
  highlight: '#F4B400',
  onHighlight: '#1A1C19',
  pitchStrip: '#D9C38C',
  shadow: '#0B1F14',
  backdrop: 'rgba(0, 0, 0, 0.45)',
};

/**
 * Dark palette: same roles as the light one. Primary turns light green so it
 * stays readable as text on dark surfaces, with dark text on top of it.
 * Contrast pairs are checked in theme.test.ts.
 */
export const darkColors: ColorPalette = {
  primary: '#8FD694',
  onPrimary: '#0B2810',
  accent: '#FF8A80',
  background: '#121411',
  surface: '#1C1F1B',
  surfaceMuted: '#2A2E28',
  border: '#3C4139',
  textPrimary: '#E3E4DD',
  textSecondary: '#C4C8BC',
  textMuted: '#A1A699',
  danger: '#F2B8B5',
  dangerSurface: '#3B1B19',
  success: '#9AD7A3',
  successSurface: '#16301D',
  info: '#A8C7FA',
  infoSurface: '#1A2B45',
  warning: '#F5C26B',
  warningSurface: '#3A2C10',
  favourite: '#FF8A80',
  favouriteSurface: '#3D1C1A',
  tabInactive: '#A1A699',
  hero: '#0E2E1C',
  heroRaised: '#22573A',
  onHero: '#F1F5EE',
  onHeroMuted: '#B9D3C1',
  highlight: '#F5C542',
  onHighlight: '#1A1400',
  pitchStrip: '#C9B27A',
  shadow: '#000000',
  backdrop: 'rgba(0, 0, 0, 0.6)',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800' },
  subtitle: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  button: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  /** Small all-caps label above headings. */
  overline: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Minimum touch target (48dp Android / covers 44pt iOS). */
export const minTouchTarget = 48;

export const iconSize = {
  sm: 16,
  md: 22,
  lg: 28,
  xl: 48,
} as const;

/** Soft card shadow; the colour comes from the palette. */
export const elevation = {
  card: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  raised: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 8,
  },
} as const;

export interface Theme {
  dark: boolean;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  iconSize: typeof iconSize;
  elevation: typeof elevation;
  minTouchTarget: number;
}

export function createTheme(colors: ColorPalette, dark = false): Theme {
  return {
    dark,
    colors,
    spacing,
    radius,
    typography,
    iconSize,
    elevation,
    minTouchTarget,
  };
}

export const lightTheme: Theme = createTheme(lightColors);
export const darkTheme: Theme = createTheme(darkColors, true);
