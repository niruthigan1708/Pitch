import { z } from 'zod';
import {
  favouriteKey,
  parseFavouriteKey,
  type FavouriteKey,
} from '../favourites/favourites';
import type { ItemKind } from '../item';
import { isIsoDay, toIsoDay, type IsoDay } from './diaryDate';

/**
 * Diary entries about favourites. Pure: no Redux, files or React here.
 * Photos are stored as paths relative to the app's document folder, because
 * the absolute folder path can change between installs (iOS).
 */

export interface DiaryEntry {
  id: string;
  /** The favourite this entry belongs to ("player:34170751"). */
  itemKey: FavouriteKey;
  text: string;
  /** Relative photo path, e.g. "diary-photos/abc.jpg". */
  photo?: string;
  /** The day the entry is about (chosen by the user), e.g. "2026-12-13". */
  date: IsoDay;
  createdAt: number;
  updatedAt: number;
}

export interface DiaryState {
  byId: Record<string, DiaryEntry>;
}

export const initialDiaryState: DiaryState = { byId: {} };

// Validation --------------------------------------------------------------

export const DIARY_TEXT_MAX = 2000;

export const diaryEntrySchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Write something before saving')
    .max(DIARY_TEXT_MAX, `Keep it under ${DIARY_TEXT_MAX} characters`),
});

export type DiaryEntryValues = z.infer<typeof diaryEntrySchema>;

// IDs ---------------------------------------------------------------------

/** Unique enough for one device: time plus randomness. Inputs injected for tests. */
export function newDiaryEntryId(
  now: number,
  random: () => number = Math.random,
): string {
  return `${now.toString(36)}-${random().toString(36).slice(2, 10)}`;
}

// Queries -----------------------------------------------------------------

/** Entries for one item, latest date first (newest written first on a tie). */
export function entriesForItem(
  state: DiaryState,
  itemKey: FavouriteKey,
): DiaryEntry[] {
  return Object.values(state.byId)
    .filter(entry => entry.itemKey === itemKey)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

// Cascades ----------------------------------------------------------------

export interface FavouriteRemovalPlan {
  /** Entries to delete along with the favourite. */
  entryIds: string[];
  /** Photo files to delete from storage. */
  photos: string[];
  /** True when there is diary data, so the user must confirm first. */
  needsConfirmation: boolean;
}

/** What removing a favourite also removes: its diary entries and their photos. */
export function planFavouriteRemoval(
  state: DiaryState,
  kind: ItemKind,
  id: string,
): FavouriteRemovalPlan {
  const entries = entriesForItem(state, favouriteKey(kind, id));
  return {
    entryIds: entries.map(entry => entry.id),
    photos: entries
      .map(entry => entry.photo)
      .filter((photo): photo is string => !!photo),
    needsConfirmation: entries.length > 0,
  };
}

/**
 * Photo files that are no longer used after an entry is saved: the old photo
 * when it was replaced or removed. Never the photo that is being kept.
 */
export function photosToDeleteAfterSave(
  previous: string | undefined,
  next: string | undefined,
): string[] {
  return previous && previous !== next ? [previous] : [];
}

// Persistence -------------------------------------------------------------

function sanitizeEntry(raw: unknown): DiaryEntry | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const entry = raw as Record<string, unknown>;
  if (
    typeof entry.id !== 'string' ||
    entry.id.length === 0 ||
    typeof entry.itemKey !== 'string' ||
    !parseFavouriteKey(entry.itemKey) ||
    typeof entry.text !== 'string' ||
    entry.text.trim().length === 0
  ) {
    return null;
  }
  const createdAt =
    typeof entry.createdAt === 'number' && Number.isFinite(entry.createdAt)
      ? entry.createdAt
      : 0;
  const updatedAt =
    typeof entry.updatedAt === 'number' && Number.isFinite(entry.updatedAt)
      ? entry.updatedAt
      : createdAt;
  return {
    id: entry.id,
    itemKey: entry.itemKey as FavouriteKey,
    text: entry.text,
    ...(typeof entry.photo === 'string' && entry.photo.length > 0
      ? { photo: entry.photo }
      : {}),
    // Entries saved before dates could be chosen use the day they were written.
    date: isIsoDay(entry.date) ? entry.date : toIsoDay(createdAt),
    createdAt,
    updatedAt,
  };
}

/** Rebuilds a valid DiaryState from storage. Bad entries are dropped; never throws. */
export function rehydrateDiary(raw: unknown): DiaryState {
  if (typeof raw !== 'object' || raw === null) {
    return initialDiaryState;
  }
  const { byId } = raw as Record<string, unknown>;
  if (typeof byId !== 'object' || byId === null) {
    return initialDiaryState;
  }
  const next: Record<string, DiaryEntry> = {};
  for (const value of Object.values(byId)) {
    const entry = sanitizeEntry(value);
    if (entry) {
      next[entry.id] = entry;
    }
  }
  return { byId: next };
}

// Display -----------------------------------------------------------------

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** 1765540800000 → "12 Dec 2026, 14:05" in the device's time zone. */
export function formatEntryDate(epochMs: number): string {
  const date = new Date(epochMs);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${
    MONTHS[date.getMonth()]
  } ${date.getFullYear()}, ${hours}:${minutes}`;
}
