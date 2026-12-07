import { createSlicePersister } from '../../../app/persistence';
import {
  PERSISTED_SLICE_REVIVERS,
  PERSISTED_SLICES,
  setupStore,
  type RootState,
} from '../../../app/store';
import {
  favouriteKey,
  initialFavouritesState,
  type FavouritesState,
} from '../../../domain/favourites/favourites';
import type { ItemSummary } from '../../../domain/item';
import type { KeyValueStorage } from '../../../shared/utils/storage';
import {
  addFavourite,
  favouritesReducer,
  refreshFavourite,
  removeFavourite,
  selectFavourites,
  selectIsFavourite,
  toggleFavourite,
} from '../favouritesSlice';

const rahane: ItemSummary = {
  id: '34170751',
  kind: 'player',
  title: 'Ajinkya Rahane',
  subtitle: 'Batsman · India',
  imageUrl: 'https://example.com/rahane.jpg',
};
const mumbai: ItemSummary = {
  id: '135795',
  kind: 'team',
  title: 'Mumbai Indians',
  subtitle: 'MI · Wankhede Stadium',
};

function reduce(
  actions: Parameters<typeof favouritesReducer>[1][],
  state: FavouritesState = initialFavouritesState,
) {
  return actions.reduce(favouritesReducer, state);
}

describe('favourites reducer', () => {
  it('adds a favourite keyed by kind + id, newest first', () => {
    const state = reduce([
      addFavourite(rahane, 1),
      addFavourite(mumbai, 2),
    ]);
    expect(state.order).toEqual([
      favouriteKey('team', '135795'),
      favouriteKey('player', '34170751'),
    ]);
    expect(state.byKey['player:34170751']).toMatchObject({
      title: 'Ajinkya Rahane',
      subtitle: 'Batsman · India',
      imageUrl: 'https://example.com/rahane.jpg',
      kind: 'player',
      addedAt: 1,
    });
  });

  it('never adds the same item twice', () => {
    const state = reduce([
      addFavourite(rahane, 1),
      addFavourite(rahane, 2),
      addFavourite({ ...rahane, title: 'Renamed' }, 3),
    ]);
    expect(state.order).toHaveLength(1);
    expect(Object.keys(state.byKey)).toHaveLength(1);
    // The first add wins; a duplicate add changes nothing.
    expect(state.byKey['player:34170751']?.addedAt).toBe(1);
  });

  it('treats the same ID of a different kind as a different favourite', () => {
    const state = reduce([
      addFavourite({ ...mumbai, id: '1', kind: 'team' }, 1),
      addFavourite({ ...mumbai, id: '1', kind: 'ground' }, 2),
    ]);
    expect(state.order).toEqual(['ground:1', 'team:1']);
  });

  it('removes a favourite and ignores unknown removals', () => {
    const added = reduce([addFavourite(rahane, 1), addFavourite(mumbai, 2)]);
    const removed = reduce(
      [removeFavourite({ kind: 'player', id: '34170751' })],
      added,
    );
    expect(removed.order).toEqual(['team:135795']);
    expect(removed.byKey['player:34170751']).toBeUndefined();

    const unchanged = reduce(
      [removeFavourite({ kind: 'ground', id: 'nope' })],
      removed,
    );
    expect(unchanged).toBe(removed);
  });

  it('toggles on and off', () => {
    const on = reduce([toggleFavourite(rahane, 1)]);
    expect(on.order).toEqual(['player:34170751']);
    const off = reduce([toggleFavourite(rahane, 2)], on);
    expect(off).toEqual(initialFavouritesState);
  });

  it('refreshes saved card data without changing order or addedAt', () => {
    const state = reduce([
      addFavourite(rahane, 1),
      addFavourite(mumbai, 2),
      refreshFavourite({ ...rahane, title: 'A. Rahane', imageUrl: undefined }),
      refreshFavourite({ ...rahane, id: 'not-saved' }),
    ]);
    expect(state.byKey['player:34170751']).toMatchObject({
      title: 'A. Rahane',
      imageUrl: 'https://example.com/rahane.jpg',
      addedAt: 1,
    });
    expect(state.order).toEqual(['team:135795', 'player:34170751']);
    expect(state.byKey['player:not-saved']).toBeUndefined();
  });
});

describe('favourites selectors', () => {
  it('lists favourites newest first and answers isFavourite', () => {
    const favourites = reduce([
      addFavourite(rahane, 1),
      addFavourite(mumbai, 2),
    ]);
    const state = { favourites };
    expect(selectFavourites(state).map(f => f.title)).toEqual([
      'Mumbai Indians',
      'Ajinkya Rahane',
    ]);
    expect(selectIsFavourite(state, 'player', '34170751')).toBe(true);
    expect(selectIsFavourite(state, 'ground', '34170751')).toBe(false);
  });
});

describe('favourites persistence (app restart)', () => {
  function memoryStorage(): KeyValueStorage {
    const data = new Map<string, string>();
    return {
      getString: key => data.get(key),
      set: (key, value) => {
        data.set(key, value);
      },
      remove: key => {
        data.delete(key);
      },
    };
  }

  /** Builds a store the way the app does on launch. */
  function launch(storage: KeyValueStorage) {
    const persister = createSlicePersister<RootState>(
      storage,
      PERSISTED_SLICES,
      PERSISTED_SLICE_REVIVERS,
    );
    const store = setupStore(persister.load());
    const detach = persister.attach(store);
    return { store, detach };
  }

  it('favourites survive a full restart', () => {
    const storage = memoryStorage();

    const first = launch(storage);
    first.store.dispatch(addFavourite(rahane, 1));
    first.store.dispatch(addFavourite(mumbai, 2));
    first.store.dispatch(removeFavourite({ kind: 'team', id: '135795' }));
    first.detach();

    // New store, same storage: like closing and reopening the app.
    const second = launch(storage);
    expect(selectFavourites(second.store.getState())).toEqual([
      {
        key: 'player:34170751',
        id: '34170751',
        kind: 'player',
        title: 'Ajinkya Rahane',
        subtitle: 'Batsman · India',
        imageUrl: 'https://example.com/rahane.jpg',
        addedAt: 1,
      },
    ]);
    second.detach();
  });

  it('starts with no favourites when the saved data is corrupt', () => {
    const storage = memoryStorage();
    storage.set('pitch:slice:favourites', JSON.stringify({ byKey: 'oops' }));
    const { store, detach } = launch(storage);
    expect(store.getState().favourites).toEqual(initialFavouritesState);
    detach();
  });
});
