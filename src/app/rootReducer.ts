import { combineReducers } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import { authReducer } from '../features/auth/authSlice';

/** Feature reducers are registered here as each feature is built. */
export const rootReducer = combineReducers({
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
