import { configureStore, createSlice } from '@reduxjs/toolkit';
import type { KeyValueStorage } from '../../shared/utils/storage';
import { createSlicePersister } from '../persistence';

function createMemoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  const storage: KeyValueStorage = {
    getString: key => data.get(key),
    set: jest.fn((key: string, value: string) => {
      data.set(key, value);
    }),
    remove: key => {
      data.delete(key);
    },
  };
  return { storage, data };
}

const counter = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: state => {
      state.value += 1;
    },
  },
});
const other = createSlice({
  name: 'other',
  initialState: { value: 0 },
  reducers: {
    bump: state => {
      state.value += 1;
    },
  },
});

function buildStore() {
  return configureStore({
    reducer: { counter: counter.reducer, other: other.reducer },
  });
}
type State = ReturnType<ReturnType<typeof buildStore>['getState']>;

describe('createSlicePersister', () => {
  it('restores saved slices and ignores missing ones', () => {
    const { storage } = createMemoryStorage({
      'pitch:slice:counter': JSON.stringify({ value: 7 }),
    });
    const persister = createSlicePersister<State>(storage, ['counter']);

    expect(persister.load()).toEqual({ counter: { value: 7 } });
  });

  it('drops corrupt JSON instead of crashing', () => {
    const { storage, data } = createMemoryStorage({
      'pitch:slice:counter': '{not json',
    });
    const persister = createSlicePersister<State>(storage, ['counter']);

    expect(persister.load()).toEqual({});
    expect(data.has('pitch:slice:counter')).toBe(false);
  });

  it('writes only persisted slices, and only when they change', () => {
    const { storage, data } = createMemoryStorage();
    const persister = createSlicePersister<State>(storage, ['counter']);
    const store = buildStore();
    const unsubscribe = persister.attach(store);

    store.dispatch(other.actions.bump());
    expect(storage.set).not.toHaveBeenCalled();

    store.dispatch(counter.actions.increment());
    expect(storage.set).toHaveBeenCalledTimes(1);
    expect(JSON.parse(data.get('pitch:slice:counter') ?? '')).toEqual({
      value: 1,
    });

    unsubscribe();
    store.dispatch(counter.actions.increment());
    expect(storage.set).toHaveBeenCalledTimes(1);
  });
});
