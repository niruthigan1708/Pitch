/* eslint-env jest */
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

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
