import { contrastRatio } from '../contrast';
import {
  createTheme,
  darkColors,
  darkTheme,
  lightColors,
  lightTheme,
  minTouchTarget,
  type ColorPalette,
} from '../theme';

describe('theme tokens', () => {
  it('meets the 48dp minimum touch target', () => {
    expect(minTouchTarget).toBeGreaterThanOrEqual(48);
    expect(lightTheme.minTouchTarget).toBe(minTouchTarget);
  });

  it('builds a theme from any palette so a dark palette can be swapped in', () => {
    const dark = createTheme({ ...lightColors, background: '#000000' }, true);
    expect(dark.dark).toBe(true);
    expect(dark.colors.background).toBe('#000000');
    expect(dark.spacing).toBe(lightTheme.spacing);
  });
});

describe('palette contrast (WCAG)', () => {
  // [foreground, background, minimum]: 4.5 for body text, 3 for icons and large text.
  const pairs: [keyof ColorPalette, keyof ColorPalette, number][] = [
    ['textPrimary', 'background', 4.5],
    ['textPrimary', 'surface', 4.5],
    ['textSecondary', 'surface', 4.5],
    ['textSecondary', 'background', 4.5],
    ['textMuted', 'surface', 4.5],
    ['textMuted', 'surfaceMuted', 3],
    ['primary', 'surface', 4.5],
    ['primary', 'background', 4.5],
    ['onPrimary', 'primary', 4.5],
    ['onPrimary', 'danger', 4.5],
    ['danger', 'background', 4.5],
    ['danger', 'dangerSurface', 4.5],
    ['warning', 'warningSurface', 4.5],
    ['info', 'infoSurface', 4.5],
    ['success', 'successSurface', 4.5],
    ['favourite', 'favouriteSurface', 3],
    ['favourite', 'surface', 3],
    ['tabInactive', 'surface', 3],
    ['onHero', 'hero', 4.5],
    ['onHeroMuted', 'hero', 4.5],
    ['onHighlight', 'highlight', 4.5],
    ['highlight', 'hero', 3],
  ];

  for (const [name, palette] of [
    ['light', lightColors],
    ['dark', darkColors],
  ] as const) {
    it.each(pairs)(`${name}: %s on %s is at least %d:1`, (fg, bg, min) => {
      expect(contrastRatio(palette[fg], palette[bg])).toBeGreaterThanOrEqual(
        min,
      );
    });
  }

  it('dark and light palettes define the same colour roles', () => {
    expect(Object.keys(darkColors).sort()).toEqual(
      Object.keys(lightColors).sort(),
    );
    expect(darkTheme.dark).toBe(true);
    expect(lightTheme.dark).toBe(false);
  });
});
