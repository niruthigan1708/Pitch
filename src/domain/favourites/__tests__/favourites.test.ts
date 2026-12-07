import type { CatalogItem } from '../../item';
import {
  countByKind,
  favouriteKey,
  favouriteToCatalogItem,
  filterFavourites,
  initialFavouritesState,
  parseFavouriteKey,
  rehydrateFavourites,
  toFavourite,
} from '../favourites';

const player: CatalogItem = {
  id: '34170751',
  kind: 'player',
  title: 'Ajinkya Rahane',
  subtitle: 'Batsman · India',
  description: 'A long biography that should not be stored.',
  imageUrl: 'https://example.com/rahane.jpg',
  facts: [{ label: 'Role', value: 'Batsman' }],
  baseRating: 3.5,
  teamId: '135800',
};

describe('favouriteKey', () => {
  it('builds "kind:id" keys', () => {
    expect(favouriteKey('player', '34170751')).toBe('player:34170751');
    expect(favouriteKey('ground', '21084')).toBe('ground:21084');
  });

  it('keeps the same ID apart across kinds', () => {
    expect(favouriteKey('team', '1')).not.toBe(favouriteKey('ground', '1'));
  });

  it('is reversed by parseFavouriteKey', () => {
    expect(parseFavouriteKey(favouriteKey('team', '135795'))).toEqual({
      kind: 'team',
      id: '135795',
    });
  });

  it('rejects keys that are not valid', () => {
    expect(parseFavouriteKey('coach:1')).toBeNull();
    expect(parseFavouriteKey('player:')).toBeNull();
    expect(parseFavouriteKey(':1')).toBeNull();
    expect(parseFavouriteKey('player')).toBeNull();
  });
});

describe('toFavourite', () => {
  it('stores only what the Favourites list needs', () => {
    expect(toFavourite(player, 1000)).toEqual({
      key: 'player:34170751',
      id: '34170751',
      kind: 'player',
      title: 'Ajinkya Rahane',
      subtitle: 'Batsman · India',
      imageUrl: 'https://example.com/rahane.jpg',
      addedAt: 1000,
    });
  });

  it('omits a missing image instead of saving undefined', () => {
    const favourite = toFavourite({ ...player, imageUrl: undefined }, 1);
    expect('imageUrl' in favourite).toBe(false);
  });
});

describe('rehydrateFavourites', () => {
  it('restores a valid saved state unchanged', () => {
    const a = toFavourite(player, 2);
    const b = toFavourite(
      { id: '21084', kind: 'ground', title: 'Wankhede Stadium', subtitle: '' },
      1,
    );
    const saved = { byKey: { [a.key]: a, [b.key]: b }, order: [a.key, b.key] };
    expect(rehydrateFavourites(JSON.parse(JSON.stringify(saved)))).toEqual(
      saved,
    );
  });

  it('returns an empty state for missing or corrupt data', () => {
    expect(rehydrateFavourites(undefined)).toEqual(initialFavouritesState);
    expect(rehydrateFavourites('oops')).toEqual(initialFavouritesState);
    expect(rehydrateFavourites({ byKey: null })).toEqual(
      initialFavouritesState,
    );
  });

  it('drops bad entries, fixes keys and removes duplicate order entries', () => {
    const good = toFavourite(player, 5);
    const restored = rehydrateFavourites({
      byKey: {
        // Stored under a wrong key: rebuilt from kind + id.
        'wrong-key': { ...good, key: 'wrong-key' },
        bad1: { id: '9', kind: 'coach', title: 'Not an item' },
        bad2: { id: '', kind: 'team', title: 'No id' },
        bad3: 42,
      },
      order: [good.key, good.key, 'team:missing', 7],
    });
    expect(restored.order).toEqual([good.key]);
    expect(Object.keys(restored.byKey)).toEqual([good.key]);
    expect(restored.byKey[good.key]?.title).toBe('Ajinkya Rahane');
  });

  it('adds entries missing from order, newest first', () => {
    const older = toFavourite({ ...player, id: '1' }, 1);
    const newer = toFavourite({ ...player, id: '2' }, 2);
    const restored = rehydrateFavourites({
      byKey: { [older.key]: older, [newer.key]: newer },
      order: [],
    });
    expect(restored.order).toEqual([newer.key, older.key]);
  });
});

describe('filters and fallback item', () => {
  const favourites = [
    toFavourite(player, 3),
    toFavourite({ ...player, id: '2', kind: 'team', title: 'MI' }, 2),
    toFavourite({ ...player, id: '3', kind: 'team', title: 'CSK' }, 1),
  ];

  it('filters by kind and keeps order', () => {
    expect(filterFavourites(favourites, 'all')).toHaveLength(3);
    expect(filterFavourites(favourites, 'team').map(f => f.title)).toEqual([
      'MI',
      'CSK',
    ]);
    expect(filterFavourites(favourites, 'ground')).toEqual([]);
  });

  it('counts each kind', () => {
    expect(countByKind(favourites)).toEqual({
      all: 3,
      player: 1,
      team: 2,
      ground: 0,
    });
  });

  it('turns a favourite into a minimal CatalogItem for Details', () => {
    const item = favouriteToCatalogItem(favourites[0]!);
    expect(item).toMatchObject({
      id: '34170751',
      kind: 'player',
      title: 'Ajinkya Rahane',
      description: '',
      facts: [],
    });
  });
});
