import { createSlicePersister } from '../../../app/persistence';
import {
  PERSISTED_SLICE_REVIVERS,
  PERSISTED_SLICES,
  setupStore,
  type RootState,
} from '../../../app/store';
import {
  initialPreferencesState,
  rehydratePreferences,
  toggleThemeMode,
} from '../../../domain/preferences/preferences';
import type { KeyValueStorage } from '../../../shared/utils/storage';
import {
  preferencesReducer,
  selectThemeMode,
  themeModeSet,
  themeModeToggled,
} from '../preferencesSlice';

describe('theme preference', () => {
  it('defaults to light', () => {
    expect(initialPreferencesState.themeMode).toBe('light');
    expect(preferencesReducer(undefined, { type: 'init' }).themeMode).toBe(
      'light',
    );
  });

  it('toggles between light and dark', () => {
    expect(toggleThemeMode('light')).toBe('dark');
    expect(toggleThemeMode('dark')).toBe('light');
    const dark = preferencesReducer(undefined, themeModeToggled());
    expect(dark.themeMode).toBe('dark');
    expect(preferencesReducer(dark, themeModeToggled()).themeMode).toBe(
      'light',
    );
    expect(preferencesReducer(dark, themeModeSet('light')).themeMode).toBe(
      'light',
    );
  });

  it('restores a saved choice', () => {
    expect(rehydratePreferences({ themeMode: 'dark' })).toEqual({
      themeMode: 'dark',
    });
  });

  it('falls back to the default for invalid saved values', () => {
    for (const raw of [
      null,
      'dark',
      42,
      {},
      { themeMode: 'blue' },
      { themeMode: 1 },
    ]) {
      expect(rehydratePreferences(raw)).toEqual(initialPreferencesState);
    }
  });

  it('is remembered after a full restart', () => {
    const data = new Map<string, string>();
    const storage: KeyValueStorage = {
      getString: key => data.get(key),
      set: (key, value) => {
        data.set(key, value);
      },
      remove: key => {
        data.delete(key);
      },
    };
    const launch = () => {
      const persister = createSlicePersister<RootState>(
        storage,
        PERSISTED_SLICES,
        PERSISTED_SLICE_REVIVERS,
      );
      const store = setupStore(persister.load());
      return { store, detach: persister.attach(store) };
    };

    const first = launch();
    first.store.dispatch(themeModeToggled());
    first.detach();

    const second = launch();
    expect(selectThemeMode(second.store.getState())).toBe('dark');
    second.detach();

    // A corrupt saved value falls back to light instead of crashing.
    data.set('pitch:slice:preferences', '{"themeMode":"purple"}');
    const third = launch();
    expect(selectThemeMode(third.store.getState())).toBe('light');
    third.detach();
  });
});
