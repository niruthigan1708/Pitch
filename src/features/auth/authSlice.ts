import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AuthSession, AuthUser } from '../../domain/auth/user';
import { authApi } from './api/authApi';
import {
  clearSession,
  loadSession,
  saveSession,
} from './services/secureSession';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

export const initialAuthState: AuthState = {
  status: 'restoring',
  user: null,
};

/** On launch: read the Keychain and restore the user if a session exists. */
export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async () => {
    const session = await loadSession();
    return session?.user ?? null;
  },
);

/** After a successful login: store tokens securely, then mark signed in. */
export const signIn = createAsyncThunk(
  'auth/signIn',
  async (session: AuthSession) => {
    await saveSession(session);
    return session.user;
  },
);

/** Clear the Keychain and any cached API data. */
export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_: void, { dispatch }) => {
    try {
      await clearSession();
    } finally {
      dispatch(authApi.util.resetApiState());
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'signedIn' : 'signedOut';
      })
      .addCase(restoreSession.rejected, state => {
        state.user = null;
        state.status = 'signedOut';
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'signedIn';
      })
      // Always end the local session, even if clearing the Keychain failed.
      .addCase(signOut.fulfilled, () => ({
        ...initialAuthState,
        status: 'signedOut',
      }))
      .addCase(signOut.rejected, () => ({
        ...initialAuthState,
        status: 'signedOut',
      }));
  },
});

export const authReducer = authSlice.reducer;

export const selectAuthStatus = (state: { auth: AuthState }) =>
  state.auth.status;
export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.user;
