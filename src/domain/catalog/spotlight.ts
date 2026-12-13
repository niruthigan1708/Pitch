import type { CatalogItem, ItemKind } from '../item';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days since 1970-01-01 for the local calendar date of `date`. */
export function localDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY,
  );
}

export interface SpotlightContext {
  /** Players already in the user's XI; never spotlighted when avoidable. */
  excludedPlayerIds?: ReadonlySet<string>;
  /** The user's favourites; the spotlight leans towards related items. */
  favourites?: readonly { kind: ItemKind; id: string }[];
  /** All teams, used to find the home grounds of favourite teams. */
  teams?: readonly CatalogItem[];
}

/** Every third day the spotlight ignores favourites, to keep some variety. */
const VARIETY_EVERY = 3;

/**
 * Items connected to the user's favourites: players from favourite teams
 * (or teammates of favourite players), and home grounds of favourite teams.
 */
export function relatedToFavourites(
  pool: readonly CatalogItem[],
  favourites: readonly { kind: ItemKind; id: string }[],
  teams: readonly CatalogItem[] = [],
): CatalogItem[] {
  const teamIds = new Set<string>();
  for (const fav of favourites) {
    if (fav.kind === 'team') {
      teamIds.add(fav.id);
    } else if (fav.kind === 'player') {
      const teamId = pool.find(
        item => item.kind === 'player' && item.id === fav.id,
      )?.teamId;
      if (teamId) {
        teamIds.add(teamId);
      }
    }
  }
  const venueIds = new Set(
    teams
      .filter(team => teamIds.has(team.id) && team.venueId)
      .map(team => team.venueId as string),
  );
  return pool.filter(item =>
    item.kind === 'player'
      ? !!item.teamId && teamIds.has(item.teamId)
      : item.kind === 'ground' && venueIds.has(item.id),
  );
}

/**
 * Picks the Home "Spotlight" item for a given day.
 *
 * Only well-rated items with a photo are eligible. Players already in the
 * XI and items already saved as favourites are skipped so the spotlight
 * surfaces something new. On most days the pick comes from items related to
 * the user's favourites; every third day, and when nothing is related, it
 * comes from everything. The pick moves on by one each calendar day.
 */
export function pickSpotlight(
  pool: readonly CatalogItem[],
  /** A date, or a day number from localDayNumber. */
  date: Date | number,
  context: SpotlightContext = {},
): CatalogItem | undefined {
  const {
    excludedPlayerIds = new Set(),
    favourites = [],
    teams = [],
  } = context;
  const favouriteKeys = new Set(favourites.map(f => `${f.kind}:${f.id}`));

  const eligible = pool.filter(item => item.baseRating >= 4 && !!item.imageUrl);
  const fresh = eligible.filter(
    item =>
      !(item.kind === 'player' && excludedPlayerIds.has(item.id)) &&
      !favouriteKeys.has(`${item.kind}:${item.id}`),
  );
  const candidates = fresh.length > 0 ? fresh : eligible;
  if (candidates.length === 0) {
    return pool[0];
  }

  const day = typeof date === 'number' ? date : localDayNumber(date);
  // Look up teams in the full pool: favourite players are not candidates.
  const candidateSet = new Set(candidates);
  const related = relatedToFavourites(pool, favourites, teams).filter(item =>
    candidateSet.has(item),
  );
  if (related.length > 0 && day % VARIETY_EVERY !== VARIETY_EVERY - 1) {
    return related[day % related.length];
  }
  return candidates[day % candidates.length];
}
