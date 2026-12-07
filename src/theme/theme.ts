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
}

export const lightColors: ColorPalette = {
  primary: '#1B5E20',
  onPrimary: '#FFFFFF',
  accent: '#C62828',
  background: '#F6F7F4',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEFE8',
  border: '#D5D9D0',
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
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  subtitle: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  button: { fontSize: 16, lineHeight: 20, fontWeight: '600' },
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

export interface Theme {
  dark: boolean;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  iconSize: typeof iconSize;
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
    minTouchTarget,
  };
}

export const lightTheme: Theme = createTheme(lightColors);
