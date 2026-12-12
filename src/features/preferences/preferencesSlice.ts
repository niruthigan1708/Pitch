import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  initialPreferencesState,
  toggleThemeMode,
  type PreferencesState,
  type ThemeMode,
} from '../../domain/preferences/preferences';

/** Saved to MMKV by the slice persister (see app/store.ts). */
const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: initialPreferencesState,
  reducers: {
    themeModeToggled: state => {
      state.themeMode = toggleThemeMode(state.themeMode);
    },
    themeModeSet: (state, action: PayloadAction<ThemeMode>) => {
      state.themeMode = action.payload;
    },
  },
});

export const { themeModeToggled, themeModeSet } = preferencesSlice.actions;
export const preferencesReducer = preferencesSlice.reducer;

export const selectThemeMode = (state: { preferences: PreferencesState }) =>
  state.preferences.themeMode;
