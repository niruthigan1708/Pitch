/**
 * PITCH design tokens: the single source of truth for colours, spacing,
 * typography, radius and touch targets.
 *
 * Colours live in a palette object typed by `ColorPalette`, so a dark palette
 * can be added later and passed to `createTheme` without touching screens.
 */

export interface ColorPalette {
  primary: string;
  /** Subtle tinted fill for active pills, icon badges and selected chips. */
  primarySoft: string;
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
  primary: '#047857',
  primarySoft: '#E6F6F0',
  onPrimary: '#FFFFFF',
  accent: '#DC2626',
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEEF2',
  border: '#E2E5EA',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  danger: '#B91C1C',
  dangerSurface: '#FEE2E2',
  success: '#047857',
  successSurface: '#DCFCE7',
  info: '#1D4ED8',
  infoSurface: '#DBEAFE',
  warning: '#92400E',
  warningSurface: '#FEF3C7',
  favourite: '#E11D48',
  favouriteSurface: '#FFE4E6',
  tabInactive: '#6B7280',
  hero: '#111827',
  heroRaised: '#1F2937',
  onHero: '#FFFFFF',
  onHeroMuted: '#CBD5E1',
  highlight: '#F59E0B',
  onHighlight: '#111827',
  pitchStrip: '#DFC78C',
  shadow: '#0F172A',
  backdrop: 'rgba(17, 24, 39, 0.55)',
};

/**
 * Dark palette: same roles as the light one. Primary turns bright emerald so
 * it stays readable as text on dark surfaces, with dark text on top of it.
 * Contrast pairs are checked in theme.test.ts.
 */
export const darkColors: ColorPalette = {
  primary: '#34D399',
  primarySoft: '#102A22',
  onPrimary: '#052E1E',
  accent: '#FB7185',
  background: '#0B0C0E',
  surface: '#14161A',
  surfaceMuted: '#1E2128',
  border: '#2A2E37',
  textPrimary: '#F3F4F6',
  textSecondary: '#B0B6C2',
  textMuted: '#8B92A1',
  danger: '#FCA5A5',
  dangerSurface: '#381B1E',
  success: '#6EE7B7',
  successSurface: '#0F2D21',
  info: '#93C5FD',
  infoSurface: '#17253D',
  warning: '#FCD34D',
  warningSurface: '#34260D',
  favourite: '#FB7185',
  favouriteSurface: '#3B1923',
  tabInactive: '#8B92A1',
  hero: '#111318',
  heroRaised: '#1F242D',
  onHero: '#F9FAFB',
  onHeroMuted: '#B0B6C2',
  highlight: '#FBBF24',
  onHighlight: '#111827',
  pitchStrip: '#CCB378',
  shadow: '#000000',
  backdrop: 'rgba(0, 0, 0, 0.7)',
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
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    letterSpacing: 2.5,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  button: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  /** Small all-caps label above headings. */
  overline: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 1.4,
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  raised: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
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
