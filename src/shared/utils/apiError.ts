/**
 * Turns RTK Query / thunk / JS errors into a message a user can act on.
 * Pure: safe to unit test without React Native.
 */
const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function getErrorMessage(
  error: unknown,
  fallback: string = DEFAULT_MESSAGE,
): string {
  if (!isRecord(error)) {
    return fallback;
  }

  if ('status' in error) {
    const { status, data } = error;
    if (status === 'FETCH_ERROR') {
      return 'No internet connection. Check your network and try again.';
    }
    if (status === 'TIMEOUT_ERROR') {
      return 'The request timed out. Please try again.';
    }
    if (isRecord(data) && typeof data.message === 'string' && data.message) {
      return data.message;
    }
    if (typeof status === 'number' && status >= 500) {
      return 'The server is having trouble. Please try again later.';
    }
    return fallback;
  }

  if (typeof error.message === 'string' && error.message) {
    return error.message;
  }
  return fallback;
}
