import type { KeyValueStorage } from '../shared/utils/storage';

const KEY_PREFIX = 'pitch:slice:';

interface PersistableStore<S> {
  getState(): S;
  subscribe(listener: () => void): () => void;
}

/**
 * Small MMKV-backed persister for selected Redux slices.
 *
 * - `load()` reads the saved slices to use as `preloadedState`.
 * - `attach(store)` writes a slice back to storage whenever its reference
 *   changes (Redux slices are immutable, so a reference check is enough).
 * - `revivers` (optional) check each restored slice, so old or corrupt saved
 *   data is repaired instead of reaching the reducers.
 */
export type SliceRevivers<S> = { [K in keyof S]?: (raw: unknown) => S[K] };

export function createSlicePersister<S extends object>(
  storage: KeyValueStorage,
  sliceKeys: readonly (keyof S & string)[],
  revivers: SliceRevivers<S> = {},
) {
  function load(): Partial<S> {
    const restored: Partial<S> = {};
    for (const key of sliceKeys) {
      const raw = storage.getString(KEY_PREFIX + key);
      if (raw === undefined) {
        continue;
      }
      try {
        const parsed: unknown = JSON.parse(raw);
        const revive = revivers[key];
        restored[key] = revive ? revive(parsed) : (parsed as S[typeof key]);
      } catch {
        // Corrupt or outdated data: drop it and fall back to the initial state.
        storage.remove(KEY_PREFIX + key);
      }
    }
    return restored;
  }

  function attach(store: PersistableStore<S>): () => void {
    const previous = new Map<string, unknown>();
    const initial = store.getState();
    for (const key of sliceKeys) {
      previous.set(key, initial[key]);
    }

    return store.subscribe(() => {
      const state = store.getState();
      for (const key of sliceKeys) {
        const value = state[key];
        if (previous.get(key) !== value) {
          previous.set(key, value);
          storage.set(KEY_PREFIX + key, JSON.stringify(value));
        }
      }
    });
  }

  return { load, attach };
}
