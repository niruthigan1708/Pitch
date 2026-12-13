import { createSlicePersister } from '../../../app/persistence';
import {
  PERSISTED_SLICE_REVIVERS,
  PERSISTED_SLICES,
  setupStore,
  type RootState,
} from '../../../app/store';
import { XI_SIZE, type XiPlayer } from '../../../domain/myXi/myXi';
import type { KeyValueStorage } from '../../../shared/utils/storage';
import {
  myXiReducer,
  selectIsInXi,
  selectMyXi,
  selectXiSummary,
  xiCaptainSet,
  xiPlayerAdded,
  xiPlayerRemoved,
} from '../myXiSlice';

function player(id: string, nationality = 'India'): XiPlayer {
  return {
    id,
    title: `Player ${id}`,
    subtitle: '',
    nationality,
  };
}

describe('myXi slice', () => {
  it('accepts any country and ignores a 12th player', () => {
    let state = myXiReducer(undefined, { type: 'init' });
    for (let i = 0; i < XI_SIZE + 1; i++) {
      state = myXiReducer(state, xiPlayerAdded(player(String(i), 'Sri Lanka')));
    }
    expect(state.players).toHaveLength(XI_SIZE);
    expect(state.players[XI_SIZE - 1].id).toBe(String(XI_SIZE - 1));
  });

  it('adds, sets captain and removes', () => {
    let state = myXiReducer(undefined, xiPlayerAdded(player('a')));
    state = myXiReducer(state, xiCaptainSet('a'));
    expect(state.captainId).toBe('a');
    state = myXiReducer(state, xiPlayerRemoved('a'));
    expect(state).toEqual({
      players: [],
      captainId: null,
      viceCaptainId: null,
    });
  });

  it('is remembered after a full restart', () => {
    const data = new Map<string, string>();
    const storage: KeyValueStorage = {
      getString: key => data.get(key),
      set: (key, value) => {
        data.set(key, value);
      },
      remove: key => {
        data.delete(key);
      },
    };
    const launch = () => {
      const persister = createSlicePersister<RootState>(
        storage,
        PERSISTED_SLICES,
        PERSISTED_SLICE_REVIVERS,
      );
      const store = setupStore(persister.load());
      return { store, detach: persister.attach(store) };
    };

    const first = launch();
    first.store.dispatch(xiPlayerAdded(player('a')));
    first.store.dispatch(xiPlayerAdded(player('b', 'England')));
    first.store.dispatch(xiCaptainSet('b'));
    first.detach();

    const second = launch();
    const state = second.store.getState();
    expect(selectMyXi(state).captainId).toBe('b');
    expect(selectIsInXi(state, 'a')).toBe(true);
    expect(selectXiSummary(state)).toMatchObject({ count: 2, countries: 2 });
    second.detach();

    // Corrupt data falls back to an empty XI instead of crashing.
    data.set('pitch:slice:myXi', 'not json');
    const third = launch();
    expect(selectMyXi(third.store.getState()).players).toEqual([]);
    third.detach();
  });
});
