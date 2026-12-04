import { configureStore } from '@reduxjs/toolkit';
import type { AuthUser } from '../../../domain/auth/user';
import { authApi } from '../api/authApi';
import {
  authReducer,
  initialAuthState,
  restoreSession,
  signIn,
  signOut,
} from '../authSlice';
import { loadSession } from '../services/secureSession';

const user: AuthUser = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};

describe('auth reducer', () => {
  it('starts in the restoring state with no user', () => {
    expect(authReducer(undefined, { type: '@@init' })).toEqual({
      status: 'restoring',
      user: null,
    });
  });

  it('restores a saved user, or signs out when there is none', () => {
    const restored = authReducer(
      initialAuthState,
      restoreSession.fulfilled(user, 'req'),
    );
    expect(restored).toEqual({ status: 'signedIn', user });

    const empty = authReducer(
      initialAuthState,
      restoreSession.fulfilled(null, 'req'),
    );
    expect(empty).toEqual({ status: 'signedOut', user: null });

    const failed = authReducer(
      initialAuthState,
      restoreSession.rejected(new Error('keychain'), 'req'),
    );
    expect(failed.status).toBe('signedOut');
  });

  it('clears the user on sign out, even if clearing storage failed', () => {
    const signedIn = { status: 'signedIn' as const, user };
    expect(authReducer(signedIn, signOut.fulfilled(undefined, 'req'))).toEqual({
      status: 'signedOut',
      user: null,
    });
    expect(
      authReducer(signedIn, signOut.rejected(new Error('x'), 'req')),
    ).toEqual({ status: 'signedOut', user: null });
  });
});

describe('auth session flow (Keychain mocked)', () => {
  function makeStore() {
    return configureStore({
      reducer: { auth: authReducer, [authApi.reducerPath]: authApi.reducer },
      middleware: getDefault => getDefault().concat(authApi.middleware),
    });
  }

  it('signIn stores the session securely; signOut removes it', async () => {
    const store = makeStore();
    await store.dispatch(
      signIn({ accessToken: 'token', refreshToken: 'refresh', user }),
    );
    expect(store.getState().auth).toEqual({ status: 'signedIn', user });
    expect((await loadSession())?.accessToken).toBe('token');

    await store.dispatch(signOut());
    expect(store.getState().auth).toEqual({ status: 'signedOut', user: null });
    expect(await loadSession()).toBeNull();
  });
});
