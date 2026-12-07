import { getBaseRating } from '../catalog/baseRatings';
import {
  ITEM_KINDS,
  type CatalogItem,
  type ItemKind,
  type ItemSummary,
} from '../item';

/**
 * Favourites domain logic. Pure: no Redux, storage or React here, so it is
 * easy to unit test. The Redux slice and the persister build on these helpers.
 */

/** "player:34170751". IDs are only unique within a kind, so the kind is part of the key. */
export type FavouriteKey = `${ItemKind}:${string}`;

export function favouriteKey(kind: ItemKind, id: string): FavouriteKey {
  return `${kind}:${id}`;
}

export function isItemKind(value: unknown): value is ItemKind {
  return (
    typeof value === 'string' && (ITEM_KINDS as readonly string[]).includes(value)
  );
}

/** Reverses favouriteKey. Returns null for anything that is not a valid key. */
export function parseFavouriteKey(
  key: string,
): { kind: ItemKind; id: string } | null {
  const separator = key.indexOf(':');
  if (separator <= 0) {
    return null;
  }
  const kind = key.slice(0, separator);
  const id = key.slice(separator + 1);
  return isItemKind(kind) && id.length > 0 ? { kind, id } : null;
}

/**
 * What is saved for each favourite: enough to draw the Favourites list
 * offline, without the API, cache or seed data.
 */
export interface Favourite {
  key: FavouriteKey;
  id: string;
  kind: ItemKind;
  title: string;
  subtitle: string;
  imageUrl?: string;
  /** Epoch ms; the Favourites list shows the newest first. */
  addedAt: number;
}

export interface FavouritesState {
  byKey: Record<string, Favourite>;
  /** Keys, newest first. Always matches byKey exactly. */
  order: FavouriteKey[];
}

export const initialFavouritesState: FavouritesState = { byKey: {}, order: [] };

/** Copies only the fields a favourite needs (never facts or long descriptions). */
export function toFavourite(item: ItemSummary, addedAt: number): Favourite {
  return {
    key: favouriteKey(item.kind, item.id),
    id: item.id,
    kind: item.kind,
    title: item.title,
    subtitle: item.subtitle,
    ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
    addedAt,
  };
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Validates one stored favourite; returns null when it cannot be used. */
export function sanitizeFavourite(raw: unknown): Favourite | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const entry = raw as Record<string, unknown>;
  if (
    !isItemKind(entry.kind) ||
    !nonEmptyString(entry.id) ||
    !nonEmptyString(entry.title)
  ) {
    return null;
  }
  const addedAt =
    typeof entry.addedAt === 'number' && Number.isFinite(entry.addedAt)
      ? entry.addedAt
      : 0;
  return {
    key: favouriteKey(entry.kind, entry.id),
    id: entry.id,
    kind: entry.kind,
    title: entry.title,
    subtitle: typeof entry.subtitle === 'string' ? entry.subtitle : '',
    ...(nonEmptyString(entry.imageUrl) ? { imageUrl: entry.imageUrl } : {}),
    addedAt,
  };
}

/**
 * Rebuilds a valid FavouritesState from whatever was read from storage.
 * Bad entries are dropped, duplicates removed, and `order` is rebuilt so it
 * always matches `byKey`. Never throws: corrupt data just means fewer favourites.
 */
export function rehydrateFavourites(raw: unknown): FavouritesState {
  if (typeof raw !== 'object' || raw === null) {
    return initialFavouritesState;
  }
  const { byKey, order } = raw as Record<string, unknown>;
  if (typeof byKey !== 'object' || byKey === null) {
    return initialFavouritesState;
  }

  const valid = new Map<FavouriteKey, Favourite>();
  for (const entry of Object.values(byKey)) {
    const favourite = sanitizeFavourite(entry);
    if (favourite) {
      valid.set(favourite.key, favourite);
    }
  }

  const nextOrder: FavouriteKey[] = [];
  const placed = new Set<FavouriteKey>();
  if (Array.isArray(order)) {
    for (const key of order) {
      if (typeof key === 'string' && valid.has(key as FavouriteKey)) {
        const typedKey = key as FavouriteKey;
        if (!placed.has(typedKey)) {
          placed.add(typedKey);
          nextOrder.push(typedKey);
        }
      }
    }
  }
  // Entries missing from `order` go after the others, newest first.
  const missing = [...valid.values()]
    .filter(favourite => !placed.has(favourite.key))
    .sort((a, b) => b.addedAt - a.addedAt)
    .map(favourite => favourite.key);

  const nextByKey: Record<string, Favourite> = {};
  for (const [key, favourite] of valid) {
    nextByKey[key] = favourite;
  }
  return { byKey: nextByKey, order: [...nextOrder, ...missing] };
}

export function findFavourite(
  state: FavouritesState | undefined,
  kind: ItemKind,
  id: string,
): Favourite | undefined {
  return state?.byKey[favouriteKey(kind, id)];
}

/**
 * A minimal CatalogItem built from a saved favourite. Last resort for
 * Details when the API, cache and seed all have nothing for this item.
 */
export function favouriteToCatalogItem(favourite: Favourite): CatalogItem {
  return {
    id: favourite.id,
    kind: favourite.kind,
    title: favourite.title,
    subtitle: favourite.subtitle,
    description: '',
    imageUrl: favourite.imageUrl,
    facts: [],
    baseRating: getBaseRating(favourite.kind, favourite.id),
  };
}

/** Favourites tab filter: everything, or one kind. */
export type FavouriteFilter = 'all' | ItemKind;

export function filterFavourites(
  favourites: readonly Favourite[],
  filter: FavouriteFilter,
): Favourite[] {
  return filter === 'all'
    ? [...favourites]
    : favourites.filter(favourite => favourite.kind === filter);
}

export function countByKind(
  favourites: readonly Favourite[],
): Record<FavouriteFilter, number> {
  const counts: Record<FavouriteFilter, number> = {
    all: favourites.length,
    player: 0,
    team: 0,
    ground: 0,
  };
  for (const favourite of favourites) {
    counts[favourite.kind] += 1;
  }
  return counts;
}
