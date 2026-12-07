import type { CatalogItem } from '../../../domain/item';
import type { KeyValueStorage } from '../../../shared/utils/storage';
import {
  CATALOG_CACHE_PREFIX,
  cacheKeys,
  createCatalogCache,
} from '../api/catalogCache';

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getString: key => data.get(key),
    set: (key, value) => {
      data.set(key, value);
    },
    remove: key => {
      data.delete(key);
    },
  };
}

const team: CatalogItem = {
  id: '135794',
  kind: 'team',
  title: 'Kolkata Knight Riders',
  subtitle: 'KKR · Eden Gardens',
  description: '',
  facts: [
    { label: 'Home ground', value: 'Eden Gardens' },
    { label: 'City', value: 'Kolkata' },
  ],
  baseRating: 4,
  venueId: '25883',
};

const player: CatalogItem = {
  id: '34170000',
  kind: 'player',
  title: 'Andre Russell',
  subtitle: 'All-Rounder',
  description: '',
  facts: [],
  baseRating: 3,
  teamId: '135794',
};

describe('catalog cache', () => {
  it('round-trips entries and drops corrupt ones', () => {
    const storage = memoryStorage();
    const cache = createCatalogCache(storage);
    cache.write(cacheKeys.teams, { savedAt: 5, data: [team] });
    expect(cache.read<CatalogItem[]>(cacheKeys.teams)).toEqual({
      savedAt: 5,
      data: [team],
    });

    storage.set(`${CATALOG_CACHE_PREFIX}teams`, '{oops');
    expect(cache.read(cacheKeys.teams)).toBeNull();
    expect(storage.data.has(`${CATALOG_CACHE_PREFIX}teams`)).toBe(false);
  });

  it('finds an item in cached lists when a details lookup is rate-limited', () => {
    const cache = createCatalogCache(memoryStorage());
    cache.write(cacheKeys.teams, { savedAt: 1, data: [team] });
    cache.write(cacheKeys.squad(team.id), { savedAt: 1, data: [player] });

    expect(cache.findInLists('team', team.id)?.title).toBe(
      'Kolkata Knight Riders',
    );
    expect(cache.findInLists('player', player.id)?.title).toBe('Andre Russell');
    // Grounds fall back to a stub built from the home team's record.
    expect(cache.findInLists('ground', '25883')?.title).toBe('Eden Gardens');
    expect(cache.findInLists('player', 'missing')).toBeUndefined();
  });
});
