import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  addPlayer,
  initialMyXiState,
  isInXi,
  removePlayer,
  setCaptain,
  summarizeXi,
  type MyXiState,
  type XiPlayer,
} from '../../domain/myXi/myXi';

/**
 * My XI. The rules live in domain/myXi; this slice only applies them.
 * Saved to MMKV by the slice persister (see app/store.ts).
 */
const myXiSlice = createSlice({
  name: 'myXi',
  initialState: initialMyXiState,
  reducers: {
    /** Ignored when the XI is full or the overseas limit is reached. */
    xiPlayerAdded: (state, action: PayloadAction<XiPlayer>) =>
      addPlayer(state, action.payload),
    xiPlayerRemoved: (state, action: PayloadAction<string>) =>
      removePlayer(state, action.payload),
    /** null clears the captain. */
    xiCaptainSet: (state, action: PayloadAction<string | null>) =>
      setCaptain(state, action.payload),
  },
});

export const { xiPlayerAdded, xiPlayerRemoved, xiCaptainSet } =
  myXiSlice.actions;
export const myXiReducer = myXiSlice.reducer;

interface WithMyXi {
  myXi: MyXiState;
}

export const selectMyXi = (state: WithMyXi) => state.myXi;

export const selectIsInXi = (state: WithMyXi, playerId: string) =>
  isInXi(state.myXi, playerId);

/** Memoised, so components only re-render when the XI changes. */
export const selectXiSummary = createSelector([selectMyXi], summarizeXi);
