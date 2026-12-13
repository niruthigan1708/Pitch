import type { CatalogItem, ItemKind } from '../../../domain/item';
import type { CacheEntry } from '../../../domain/catalog/fallback';
import { groundStubFromTeam } from '../../../domain/catalog/mappers';
import { SEED_TEAMS } from '../../../domain/catalog/seed';
import {
  appStorage,
  type KeyValueStorage,
} from '../../../shared/utils/storage';

/**
 * On-device cache of API results (MMKV), so lists survive restarts and the
 * app does not re-hit TheSportsDB on every launch. Bump the version when the
 * CatalogItem shape changes so old entries are ignored.
 * v2: teams gained `bannerUrl`.
 */
export const CATALOG_CACHE_PREFIX = 'pitch:catalog:v2:';
const PREFIX = CATALOG_CACHE_PREFIX;

export const cacheKeys = {
  teams: 'teams',
  matches: 'matches',
  matchDetail: (id: string) => `match:${id}`,
  squad: (teamId: string) => `squad:${teamId}`,
  detail: (kind: ItemKind, id: string) => `detail:${kind}:${id}`,
};

export function createCatalogCache(storage: KeyValueStorage) {
  function read<T>(key: string): CacheEntry<T> | null {
    const raw = storage.getString(PREFIX + key);
    if (!raw) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'savedAt' in parsed &&
        typeof parsed.savedAt === 'number' &&
        'data' in parsed
      ) {
        return parsed as CacheEntry<T>;
      }
    } catch {
      // fall through: corrupt entry
    }
    storage.remove(PREFIX + key);
    return null;
  }

  function write<T>(key: string, entry: CacheEntry<T>): void {
    storage.set(PREFIX + key, JSON.stringify(entry));
  }

  /** Finds an item in any cached list (used when a details lookup fails). */
  function findInLists(kind: ItemKind, id: string): CatalogItem | undefined {
    const teams = read<CatalogItem[]>(cacheKeys.teams)?.data;
    if (kind === 'team') {
      return teams?.find(team => team.id === id);
    }
    const knownTeams = teams ?? SEED_TEAMS;
    if (kind === 'player') {
      for (const team of knownTeams) {
        const squad = read<CatalogItem[]>(cacheKeys.squad(team.id))?.data;
        const player = squad?.find(item => item.id === id);
        if (player) {
          return player;
        }
      }
      return undefined;
    }
    const homeTeam = knownTeams.find(team => team.venueId === id);
    return homeTeam ? groundStubFromTeam(homeTeam) ?? undefined : undefined;
  }

  return { read, write, findInLists };
}

export const catalogCache = createCatalogCache(appStorage);
