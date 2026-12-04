/* eslint-env jest */
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// In-memory Keychain, keyed by service.
jest.mock('react-native-keychain', () => {
  const entries = new Map();
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
    },
    setGenericPassword: jest.fn(async (username, password, options = {}) => {
      entries.set(options.service ?? 'default', { username, password });
      return { service: options.service ?? 'default', storage: 'mock' };
    }),
    getGenericPassword: jest.fn(async (options = {}) => {
      const entry = entries.get(options.service ?? 'default');
      return entry ? { ...entry, service: options.service } : false;
    }),
    resetGenericPassword: jest.fn(async (options = {}) =>
      entries.delete(options.service ?? 'default'),
    ),
  };
});

// In-memory MMKV so tests never touch the native Nitro module.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const data = new Map();
    return {
      set: (key, value) => data.set(key, value),
      getString: key => {
        const value = data.get(key);
        return typeof value === 'string' ? value : undefined;
      },
      remove: key => data.delete(key),
      clearAll: () => data.clear(),
      getAllKeys: () => Array.from(data.keys()),
    };
  },
}));
