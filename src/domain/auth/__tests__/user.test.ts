import { displayName, mapLoginResponse, parseStoredSession } from '../user';

const loginResponse = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: '',
  accessToken: 'access',
  refreshToken: 'refresh',
};

describe('auth user helpers', () => {
  it('maps the DummyJSON login response to a session', () => {
    const session = mapLoginResponse(loginResponse);
    expect(session).toEqual({
      accessToken: 'access',
      refreshToken: 'refresh',
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
        image: undefined,
      },
    });
  });

  it('builds a display name and falls back to the username', () => {
    expect(displayName(loginResponse)).toBe('Emily Johnson');
    expect(
      displayName({ firstName: ' ', lastName: '', username: 'emilys' }),
    ).toBe('emilys');
  });

  it('parses a stored session and rejects corrupt data', () => {
    const stored = JSON.stringify(mapLoginResponse(loginResponse));
    expect(parseStoredSession(stored)?.user.username).toBe('emilys');
    expect(parseStoredSession('{broken')).toBeNull();
    expect(parseStoredSession(JSON.stringify({ accessToken: '' }))).toBeNull();
  });
});
