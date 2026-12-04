import { combineReducers } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import { authReducer } from '../features/auth/authSlice';
import { sportsDbApi } from '../features/discover/api/sportsDbApi';

/** Feature reducers are registered here as each feature is built. */
export const rootReducer = combineReducers({
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
  [sportsDbApi.reducerPath]: sportsDbApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
