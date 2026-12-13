import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  entriesForItem,
  initialDiaryState,
  type DiaryEntry,
  type DiaryState,
} from '../../domain/diary/diary';
import type { DiaryListItem } from '../../domain/diary/diarySearch';
import type {
  FavouriteKey,
  FavouritesState,
} from '../../domain/favourites/favourites';

/**
 * Diary entries, saved to MMKV by the slice persister (see app/store.ts).
 * Reducers only change state; photo files are handled in diaryThunks.ts.
 */
const diarySlice = createSlice({
  name: 'diary',
  initialState: initialDiaryState,
  reducers: {
    /** Adds a new entry or replaces an existing one with the same id. */
    entrySaved: (state, action: PayloadAction<DiaryEntry>) => {
      state.byId[action.payload.id] = action.payload;
    },
    entriesDeleted: (state, action: PayloadAction<readonly string[]>) => {
      for (const id of action.payload) {
        delete state.byId[id];
      }
    },
  },
});

export const { entrySaved, entriesDeleted } = diarySlice.actions;
export const diaryReducer = diarySlice.reducer;

// Selectors -----------------------------------------------------------------

interface WithDiary {
  diary: DiaryState;
}

const selectDiaryState = (state: WithDiary) => state.diary;

/** Memoised per item key: entries newest first. */
export const makeSelectEntriesForItem = () =>
  createSelector(
    [selectDiaryState, (_state: WithDiary, itemKey: FavouriteKey) => itemKey],
    (diary, itemKey) => entriesForItem(diary, itemKey),
  );

export const selectDiaryEntry = (
  state: WithDiary,
  id: string | undefined,
): DiaryEntry | undefined => (id ? state.diary.byId[id] : undefined);

export const selectEntryCountForItem = (
  state: WithDiary,
  itemKey: FavouriteKey,
): number =>
  Object.values(state.diary.byId).filter(entry => entry.itemKey === itemKey)
    .length;

/** Latest diary entries across all favourites, newest date first. */
export const selectRecentDiaryEntries = createSelector(
  [selectDiaryState],
  diary =>
    Object.values(diary.byId)
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt)
      .slice(0, 5),
);

interface WithDiaryAndFavourites extends WithDiary {
  favourites: FavouritesState;
}

/**
 * Every entry joined with the favourite it is about, for the Diary screen.
 * Entries are deleted with their favourite, so a missing favourite is only
 * possible mid-update; such entries are skipped.
 */
export const selectDiaryListItems = createSelector(
  [selectDiaryState, (state: WithDiaryAndFavourites) => state.favourites.byKey],
  (diary, favouritesByKey): DiaryListItem[] =>
    Object.values(diary.byId).flatMap(entry => {
      const favourite = favouritesByKey[entry.itemKey];
      return favourite
        ? [
            {
              entry,
              title: favourite.title,
              kind: favourite.kind,
              ...(favourite.imageUrl ? { imageUrl: favourite.imageUrl } : {}),
            },
          ]
        : [];
    }),
);
