import { getErrorMessage } from '../apiError';

describe('getErrorMessage', () => {
  it('uses the server message when there is one', () => {
    expect(
      getErrorMessage({
        status: 400,
        data: { message: 'Invalid credentials' },
      }),
    ).toBe('Invalid credentials');
  });

  it('explains network failures and timeouts', () => {
    expect(getErrorMessage({ status: 'FETCH_ERROR', error: 'x' })).toMatch(
      /No internet connection/,
    );
    expect(getErrorMessage({ status: 'TIMEOUT_ERROR', error: 'x' })).toMatch(
      /timed out/,
    );
  });

  it('falls back sensibly for server errors and unknown values', () => {
    expect(getErrorMessage({ status: 503, data: null })).toMatch(
      /server is having trouble/,
    );
    expect(getErrorMessage(new Error('Keychain locked'))).toBe(
      'Keychain locked',
    );
    expect(getErrorMessage(undefined, 'Fallback')).toBe('Fallback');
  });
});
