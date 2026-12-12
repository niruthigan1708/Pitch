import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import { rehydrateDiary } from '../domain/diary/diary';
import { rehydrateFavourites } from '../domain/favourites/favourites';
import { rehydrateMyXi } from '../domain/myXi/myXi';
import { rehydratePreferences } from '../domain/preferences/preferences';
import { sportsDbApi } from '../features/discover/api/sportsDbApi';
import { appStorage } from '../shared/utils/storage';
import { createSlicePersister, type SliceRevivers } from './persistence';
import { rootReducer, type RootState } from './rootReducer';

/** Slices saved to MMKV and restored on launch (e.g. favourites, diary). */
export const PERSISTED_SLICES: readonly (keyof RootState)[] = [
  'favourites',
  'diary',
  'preferences',
  'myXi',
];

/** Checks each restored slice so bad saved data cannot break the reducers. */
export const PERSISTED_SLICE_REVIVERS: SliceRevivers<RootState> = {
  favourites: rehydrateFavourites,
  diary: rehydrateDiary,
  preferences: rehydratePreferences,
  myXi: rehydrateMyXi,
};

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(authApi.middleware, sportsDbApi.middleware),
  });
}

const persister = createSlicePersister<RootState>(
  appStorage,
  PERSISTED_SLICES,
  PERSISTED_SLICE_REVIVERS,
);

export const store = setupStore(persister.load());
persister.attach(store);

export type { RootState };
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
