import { createMMKV } from 'react-native-mmkv';

/**
 * Minimal key-value contract used by the persistence layer.
 * Keeping it as an interface lets tests inject an in-memory implementation.
 * NOTE: never store auth tokens here; tokens belong in the Keychain/Keystore.
 */
export interface KeyValueStorage {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): void;
}

const mmkv = createMMKV({ id: 'pitch-storage' });

export const appStorage: KeyValueStorage = {
  getString: key => mmkv.getString(key),
  set: (key, value) => mmkv.set(key, value),
  remove: key => {
    mmkv.remove(key);
  },
};
