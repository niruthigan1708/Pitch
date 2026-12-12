import { combineReducers } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import { authReducer } from '../features/auth/authSlice';
import { diaryReducer } from '../features/diary/diarySlice';
import { sportsDbApi } from '../features/discover/api/sportsDbApi';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { myXiReducer } from '../features/myXi/myXiSlice';
import { preferencesReducer } from '../features/preferences/preferencesSlice';

/** Feature reducers are registered here as each feature is built. */
export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  diary: diaryReducer,
  preferences: preferencesReducer,
  myXi: myXiReducer,
  [authApi.reducerPath]: authApi.reducer,
  [sportsDbApi.reducerPath]: sportsDbApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
