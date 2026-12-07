import type { CatalogItem } from '../item';
import {
  resolveWithFallback,
  type DataOrigin,
  type ResolveOptions,
  type ResolveResult,
} from './fallback';

/**
 * Details by ID, with a fallback chain so a rate-limited (429) or failed
 * lookup still shows the item instead of an error. Pure: every source is
 * injected.
 *
 *   1. Fresh saved lookup (less than maxAge old) → no network call.
 *   2. lookupplayer / lookupteam / lookupvenue.
 *   3. Older saved lookup for the same ID.
 *   4. The same ID in a cached list (Home already loaded it).
 *   5. The same ID in the bundled seed data.
 *   6. The saved favourite (title, subtitle and image only).
 */

export interface DetailFallbackSources {
  findListed: () => CatalogItem | null | undefined;
  findSeed: () => CatalogItem | null | undefined;
  findFavourite?: () => CatalogItem | null | undefined;
}

export interface DetailFallbackPick {
  item: CatalogItem;
  /** stale-cache for saved data (list or favourite), seed for bundled data. */
  origin: Extract<DataOrigin, 'stale-cache' | 'seed'>;
}

/** Steps 4 to 6: the first source that has the item wins. */
export function pickDetailFallback(
  sources: DetailFallbackSources,
): DetailFallbackPick | null {
  const listed = sources.findListed();
  if (listed) {
    return { item: listed, origin: 'stale-cache' };
  }
  const seed = sources.findSeed();
  if (seed) {
    return { item: seed, origin: 'seed' };
  }
  const favourite = sources.findFavourite?.();
  if (favourite) {
    return { item: favourite, origin: 'stale-cache' };
  }
  return null;
}

export type ResolveDetailOptions = Omit<
  ResolveOptions<CatalogItem | null>,
  'fallback' | 'isUsable'
> &
  DetailFallbackSources;

export async function resolveItemDetail(
  options: ResolveDetailOptions,
): Promise<ResolveResult<CatalogItem | null>> {
  const { findListed, findSeed, findFavourite, ...resolveOptions } = options;
  let picked: DetailFallbackPick | null = null;

  const result = await resolveWithFallback<CatalogItem | null>({
    ...resolveOptions,
    // A lookup that returns no record counts as a bad response.
    isUsable: item => item !== null,
    fallback: () => {
      picked = pickDetailFallback({ findListed, findSeed, findFavourite });
      return picked?.item ?? null;
    },
  });

  // resolveWithFallback labels every fallback "seed"; report saved list or
  // favourite data as saved data instead.
  const used = picked as DetailFallbackPick | null;
  if (result.ok && result.value.origin === 'seed' && used) {
    return { ok: true, value: { ...result.value, origin: used.origin } };
  }
  return result;
}
