import { combineReducers } from '@reduxjs/toolkit';

/**
 * Feature reducers are registered here as each feature is built
 * (auth, cricket API, favourites, diary, ratings, settings).
 * `bootstrap` is a no-op placeholder so the store is valid before then.
 */
const bootstrap = (state: { ready: boolean } = { ready: true }) => state;

export const rootReducer = combineReducers({
  bootstrap,
});

export type RootState = ReturnType<typeof rootReducer>;
