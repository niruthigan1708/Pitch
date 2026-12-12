import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../../app/rootReducer';
import {
  newDiaryEntryId,
  photosToDeleteAfterSave,
  planFavouriteRemoval,
  type DiaryEntry,
} from '../../domain/diary/diary';
import { clampToToday, type IsoDay } from '../../domain/diary/diaryDate';
import type { FavouriteKey } from '../../domain/favourites/favourites';
import type { ItemKind } from '../../domain/item';
import { removeFavourite } from '../favourites/favouritesSlice';
import { entriesDeleted, entrySaved } from './diarySlice';
import { deletePhotos, savePhoto } from './services/photoStorage';

const createAppThunk = createAsyncThunk.withTypes<{ state: RootState }>();

export type PhotoChange =
  | { type: 'keep' }
  | { type: 'remove' }
  /** A photo just picked from the camera or gallery (temporary URI). */
  | { type: 'replace'; sourceUri: string };

export interface SaveDiaryEntryArgs {
  itemKey: FavouriteKey;
  /** Set when editing an existing entry. */
  entryId?: string;
  text: string;
  /** The day the entry is about. */
  date: IsoDay;
  photoChange: PhotoChange;
}

/**
 * Saves an entry. A new photo is copied into app storage first, so a failed
 * copy changes nothing. The old photo file is deleted only after the entry
 * no longer uses it (replaced or removed).
 */
export const saveDiaryEntry = createAppThunk(
  'diary/saveEntry',
  async (args: SaveDiaryEntryArgs, { getState, dispatch }) => {
    const now = Date.now();
    const existing = args.entryId
      ? getState().diary.byId[args.entryId]
      : undefined;
    if (args.entryId && !existing) {
      throw new Error('This entry no longer exists.');
    }
    const id = existing?.id ?? newDiaryEntryId(now);

    let photo: string | undefined;
    switch (args.photoChange.type) {
      case 'keep':
        photo = existing?.photo;
        break;
      case 'remove':
        photo = undefined;
        break;
      case 'replace':
        photo = await savePhoto(
          args.photoChange.sourceUri,
          `${id}-${now.toString(36)}`,
        );
        break;
    }

    const entry: DiaryEntry = {
      id,
      itemKey: args.itemKey,
      text: args.text.trim(),
      ...(photo ? { photo } : {}),
      // Never in the future: the calendar blocks it, and this guards the data.
      date: clampToToday(args.date, now),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    dispatch(entrySaved(entry));
    await deletePhotos(photosToDeleteAfterSave(existing?.photo, photo));
    return entry;
  },
);

/** Deletes one entry and its photo file. */
export const deleteDiaryEntry = createAppThunk(
  'diary/deleteEntry',
  async (id: string, { getState, dispatch }) => {
    const entry = getState().diary.byId[id];
    dispatch(entriesDeleted([id]));
    if (entry?.photo) {
      await deletePhotos([entry.photo]);
    }
  },
);

/**
 * Removes a favourite together with its diary entries and their photos.
 * The caller confirms with the user first when planFavouriteRemoval says so.
 */
export const removeFavouriteWithDiary = createAppThunk(
  'favourites/removeWithDiary',
  async (
    { kind, id }: { kind: ItemKind; id: string },
    { getState, dispatch },
  ) => {
    const plan = planFavouriteRemoval(getState().diary, kind, id);
    dispatch(removeFavourite({ kind, id }));
    if (plan.entryIds.length > 0) {
      dispatch(entriesDeleted(plan.entryIds));
    }
    await deletePhotos(plan.photos);
  },
);
