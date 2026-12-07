import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  favouriteKey,
  initialFavouritesState,
  toFavourite,
  type Favourite,
  type FavouritesState,
} from '../../domain/favourites/favourites';
import type { ItemKind, ItemSummary } from '../../domain/item';

/**
 * Favourites, keyed by kind + id. Saved to MMKV by the slice persister
 * (see app/store.ts) and checked by rehydrateFavourites on launch.
 */

interface ItemRef {
  kind: ItemKind;
  id: string;
}

function add(state: FavouritesState, favourite: Favourite) {
  if (state.byKey[favourite.key]) {
    return; // already a favourite: never duplicate
  }
  state.byKey[favourite.key] = favourite;
  state.order.unshift(favourite.key);
}

function remove(state: FavouritesState, { kind, id }: ItemRef) {
  const key = favouriteKey(kind, id);
  if (!state.byKey[key]) {
    return;
  }
  delete state.byKey[key];
  state.order = state.order.filter(existing => existing !== key);
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    addFavourite: {
      reducer: (state, action: PayloadAction<Favourite>) => {
        add(state, action.payload);
      },
      prepare: (item: ItemSummary, addedAt: number = Date.now()) => ({
        payload: toFavourite(item, addedAt),
      }),
    },
    removeFavourite: (state, action: PayloadAction<ItemRef>) => {
      remove(state, action.payload);
    },
    /** Used by the heart buttons on cards and on Details. */
    toggleFavourite: {
      reducer: (state, action: PayloadAction<Favourite>) => {
        if (state.byKey[action.payload.key]) {
          remove(state, action.payload);
        } else {
          add(state, action.payload);
        }
      },
      prepare: (item: ItemSummary, addedAt: number = Date.now()) => ({
        payload: toFavourite(item, addedAt),
      }),
    },
    /**
     * Refreshes a saved favourite's title, subtitle and image from newer data
     * (e.g. Details loaded from the API). Does nothing for non-favourites, and
     * keeps the original addedAt so the list order does not change.
     */
    refreshFavourite: (state, action: PayloadAction<ItemSummary>) => {
      const { kind, id, title, subtitle, imageUrl } = action.payload;
      const existing = state.byKey[favouriteKey(kind, id)];
      if (!existing) {
        return;
      }
      existing.title = title;
      existing.subtitle = subtitle;
      if (imageUrl) {
        existing.imageUrl = imageUrl;
      }
    },
  },
});

export const {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  refreshFavourite,
} = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

// Selectors -----------------------------------------------------------------

interface WithFavourites {
  favourites: FavouritesState;
}

const selectFavouritesState = (state: WithFavourites) => state.favourites;

/** All favourites, newest first. */
export const selectFavourites = createSelector(
  [selectFavouritesState],
  favourites =>
    favourites.order
      .map(key => favourites.byKey[key])
      .filter((favourite): favourite is Favourite => !!favourite),
);

export const selectIsFavourite = (
  state: WithFavourites,
  kind: ItemKind,
  id: string,
): boolean => !!state.favourites.byKey[favouriteKey(kind, id)];
