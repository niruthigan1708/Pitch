import type { CatalogItem, ItemKind } from '../item';
import { mapList, mapPlayer, mapTeam, mapVenue } from './mappers';
import seedJson from './seed/sportsDbSeed.json';
import type { RawPlayer, RawTeam, RawVenue } from './sportsDbTypes';

/**
 * Bundled fallback data, used only when the API and the on-device cache
 * cannot provide data (offline, rate-limited, first launch without network).
 *
 * sportsDbSeed.json holds real TheSportsDB responses (trimmed), fetched on
 * 2026-12-04 with the free key: 10 IPL teams, 3 squad members per team and
 * the 10 home grounds. Only image URLs are stored, no image files.
 * Seed records go through the same mappers as live data.
 */
export const SEED_TEAMS: readonly CatalogItem[] = mapList<RawTeam>(
  seedJson.teams,
  mapTeam,
);

export const SEED_PLAYERS: readonly CatalogItem[] = mapList<RawPlayer>(
  seedJson.players,
  raw => mapPlayer(raw),
);

export const SEED_GROUNDS: readonly CatalogItem[] = mapList<RawVenue>(
  seedJson.venues,
  mapVenue,
);

export function seedSquad(teamId: string): CatalogItem[] {
  return SEED_PLAYERS.filter(player => player.teamId === teamId);
}

export function findSeedItem(
  kind: ItemKind,
  id: string,
): CatalogItem | undefined {
  const list =
    kind === 'player'
      ? SEED_PLAYERS
      : kind === 'team'
      ? SEED_TEAMS
      : SEED_GROUNDS;
  return list.find(item => item.id === id);
}
