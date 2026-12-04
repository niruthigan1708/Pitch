import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import { sportsDbApi } from '../features/discover/api/sportsDbApi';
import { appStorage } from '../shared/utils/storage';
import { createSlicePersister } from './persistence';
import { rootReducer, type RootState } from './rootReducer';

/** Slices saved to MMKV and restored on launch (e.g. favourites, diary). */
const PERSISTED_SLICES: readonly (keyof RootState)[] = [];

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(authApi.middleware, sportsDbApi.middleware),
  });
}

const persister = createSlicePersister<RootState>(appStorage, PERSISTED_SLICES);

export const store = setupStore(persister.load());
persister.attach(store);

export type { RootState };
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
