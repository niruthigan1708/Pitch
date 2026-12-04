import * as Keychain from 'react-native-keychain';
import {
  parseStoredSession,
  type AuthSession,
} from '../../../domain/auth/user';

/**
 * Session storage in the iOS Keychain / Android Keystore.
 * Tokens are never written to AsyncStorage or MMKV.
 */
const SERVICE = 'com.pitch.session';
const ACCOUNT = 'pitch-session';

export async function saveSession(session: AuthSession): Promise<void> {
  const result = await Keychain.setGenericPassword(
    ACCOUNT,
    JSON.stringify(session),
    {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );
  if (result === false) {
    throw new Error('Could not save your session securely. Please try again.');
  }
}

export async function loadSession(): Promise<AuthSession | null> {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  if (credentials === false) {
    return null;
  }
  const session = parseStoredSession(credentials.password);
  if (session === null) {
    // Corrupt or outdated entry: remove it so the user can sign in again.
    await clearSession();
  }
  return session;
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
