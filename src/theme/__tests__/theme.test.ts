import { createTheme, lightColors, lightTheme, minTouchTarget } from '../theme';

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
