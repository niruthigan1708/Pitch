import type { CatalogItem } from '../item';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days since 1970-01-01 for the local calendar date of `date`. */
export function localDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY,
  );
}

/**
 * Picks the Home "Spotlight" item for a given day.
 *
 * Only well-rated items with a photo are eligible, and players already in the
 * user's XI are skipped so the spotlight surfaces someone new. The pick moves
 * by one each calendar day (full date, so it never repeats month to month).
 */
export function pickSpotlight(
  pool: readonly CatalogItem[],
  date: Date,
  excludedPlayerIds: ReadonlySet<string> = new Set(),
): CatalogItem | undefined {
  const eligible = pool.filter(item => item.baseRating >= 4 && !!item.imageUrl);
  const fresh = eligible.filter(
    item => !(item.kind === 'player' && excludedPlayerIds.has(item.id)),
  );
  const candidates = fresh.length > 0 ? fresh : eligible;
  if (candidates.length === 0) {
    return pool[0];
  }
  return candidates[localDayNumber(date) % candidates.length];
}
