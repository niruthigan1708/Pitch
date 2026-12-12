/**
 * App preferences saved on the device. Pure: the Redux slice and the
 * persister build on these helpers.
 */

export type ThemeMode = 'light' | 'dark';

export interface PreferencesState {
  themeMode: ThemeMode;
}

/** The app starts in the light theme until the user picks dark. */
export const initialPreferencesState: PreferencesState = { themeMode: 'light' };

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
  return mode === 'dark' ? 'light' : 'dark';
}

/** Restores saved preferences; anything invalid falls back to the default. */
export function rehydratePreferences(raw: unknown): PreferencesState {
  if (typeof raw !== 'object' || raw === null) {
    return initialPreferencesState;
  }
  const { themeMode } = raw as Record<string, unknown>;
  return {
    themeMode: isThemeMode(themeMode)
      ? themeMode
      : initialPreferencesState.themeMode,
  };
}
