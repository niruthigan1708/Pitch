import type { CatalogItem } from '../item';

/**
 * My XI domain logic: pick 11 players from any team or country, and a captain.
 * Pure: no Redux, storage or React, so every rule is unit tested.
 */

export const XI_SIZE = 11;

/** What is saved for each pick: enough to draw the XI offline. */
export interface XiPlayer {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  /** Empty when the data has no nationality. Shown only, never a rule. */
  nationality: string;
}

export interface MyXiState {
  /** In the order they were picked. */
  players: XiPlayer[];
  captainId: string | null;
  /** Never the same player as the captain. */
  viceCaptainId: string | null;
}

export const initialMyXiState: MyXiState = {
  players: [],
  captainId: null,
  viceCaptainId: null,
};

/**
 * Nationality from the "Nationality" fact, or else from the subtitle
 * ("Batsman · India"), which is how player cards show it.
 */
export function nationalityOf(
  item: Pick<CatalogItem, 'subtitle'> & Partial<Pick<CatalogItem, 'facts'>>,
): string {
  const fact = item.facts?.find(entry => entry.label === 'Nationality');
  if (fact?.value.trim()) {
    return fact.value.trim();
  }
  const parts = item.subtitle.split('·').map(part => part.trim());
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

/** Works with a full CatalogItem (Details) or a list card item (picker). */
export function toXiPlayer(
  item: Pick<CatalogItem, 'id' | 'title' | 'subtitle' | 'imageUrl'> &
    Partial<Pick<CatalogItem, 'facts'>>,
): XiPlayer {
  return {
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
    nationality: nationalityOf(item),
  };
}

export function isInXi(state: MyXiState, playerId: string): boolean {
  return state.players.some(player => player.id === playerId);
}

/** How many different countries the XI has players from. */
export function countryCount(state: MyXiState): number {
  return new Set(
    state.players
      .map(player => player.nationality.trim().toLowerCase())
      .filter(Boolean),
  ).size;
}

export type AddCheck =
  | { ok: true }
  | { ok: false; reason: 'already-in' | 'full' };

/** Whether a player can be added, and why not. */
export function checkCanAdd(state: MyXiState, player: XiPlayer): AddCheck {
  if (isInXi(state, player.id)) {
    return { ok: false, reason: 'already-in' };
  }
  if (state.players.length >= XI_SIZE) {
    return { ok: false, reason: 'full' };
  }
  return { ok: true };
}

export function addBlockedMessage(
  reason: Exclude<AddCheck, { ok: true }>['reason'],
): string {
  switch (reason) {
    case 'already-in':
      return 'This player is already in your XI.';
    case 'full':
      return `Your XI already has ${XI_SIZE} players. Remove one to make room.`;
  }
}

/** Returns the same state when the player cannot be added. */
export function addPlayer(state: MyXiState, player: XiPlayer): MyXiState {
  if (!checkCanAdd(state, player).ok) {
    return state;
  }
  return { ...state, players: [...state.players, player] };
}

/** Removing the captain also clears the captaincy. */
export function removePlayer(state: MyXiState, playerId: string): MyXiState {
  if (!isInXi(state, playerId)) {
    return state;
  }
  return {
    players: state.players.filter(player => player.id !== playerId),
    captainId: state.captainId === playerId ? null : state.captainId,
    viceCaptainId:
      state.viceCaptainId === playerId ? null : state.viceCaptainId,
  };
}

/**
 * Moves a player to a new position (0 = top). The index is clamped to the
 * list, so "move up" on the first player changes nothing.
 */
export function movePlayer(
  state: MyXiState,
  playerId: string,
  toIndex: number,
): MyXiState {
  const from = state.players.findIndex(player => player.id === playerId);
  if (from === -1) {
    return state;
  }
  const to = Math.max(0, Math.min(state.players.length - 1, toIndex));
  if (to === from) {
    return state;
  }
  const players = [...state.players];
  const [moved] = players.splice(from, 1);
  players.splice(to, 0, moved);
  return { ...state, players };
}

export type SwapCheck =
  | { ok: true }
  | { ok: false; reason: 'not-in-xi' | 'already-in' };

export function checkCanSwap(
  state: MyXiState,
  outId: string,
  incoming: XiPlayer,
): SwapCheck {
  if (!isInXi(state, outId)) {
    return { ok: false, reason: 'not-in-xi' };
  }
  if (isInXi(state, incoming.id)) {
    return { ok: false, reason: 'already-in' };
  }
  return { ok: true };
}

/**
 * Swaps a player out for one who is not in the XI. The new player takes the
 * same position. If the player swapped out was captain, the captaincy is
 * cleared so the user chooses the new captain on purpose.
 */
export function swapPlayer(
  state: MyXiState,
  outId: string,
  incoming: XiPlayer,
): MyXiState {
  if (!checkCanSwap(state, outId, incoming).ok) {
    return state;
  }
  return {
    players: state.players.map(player =>
      player.id === outId ? incoming : player,
    ),
    captainId: state.captainId === outId ? null : state.captainId,
    viceCaptainId: state.viceCaptainId === outId ? null : state.viceCaptainId,
  };
}

/**
 * Only a player in the XI can be captain. Pass null to clear. Making the
 * vice-captain captain clears the vice-captaincy.
 */
export function setCaptain(
  state: MyXiState,
  playerId: string | null,
): MyXiState {
  if (playerId !== null && !isInXi(state, playerId)) {
    return state;
  }
  return {
    ...state,
    captainId: playerId,
    viceCaptainId:
      playerId !== null && state.viceCaptainId === playerId
        ? null
        : state.viceCaptainId,
  };
}

/**
 * Only a player in the XI can be vice-captain. Pass null to clear. Making
 * the captain vice-captain clears the captaincy.
 */
export function setViceCaptain(
  state: MyXiState,
  playerId: string | null,
): MyXiState {
  if (playerId !== null && !isInXi(state, playerId)) {
    return state;
  }
  return {
    ...state,
    viceCaptainId: playerId,
    captainId:
      playerId !== null && state.captainId === playerId
        ? null
        : state.captainId,
  };
}

/** Plain-text team sheet for sharing, in batting order. */
export function formatXiForShare(state: MyXiState): string {
  const lines = state.players.map((player, index) => {
    const mark =
      player.id === state.captainId
        ? ' (c)'
        : player.id === state.viceCaptainId
        ? ' (vc)'
        : '';
    const role = player.subtitle ? ` · ${player.subtitle}` : '';
    return `${index + 1}. ${player.title}${mark}${role}`;
  });
  return ['My PITCH XI', '', ...lines, '', 'Picked on PITCH'].join('\n');
}

export interface XiSummary {
  count: number;
  countries: number;
  hasCaptain: boolean;
  complete: boolean;
  /** Next step for the user, or a "ready" message. */
  status: string;
}

export function summarizeXi(state: MyXiState): XiSummary {
  const count = state.players.length;
  const countries = countryCount(state);
  const hasCaptain = state.captainId !== null && isInXi(state, state.captainId);
  const complete = count === XI_SIZE && hasCaptain;
  const remaining = XI_SIZE - count;
  let status: string;
  if (complete) {
    status = 'Your XI is complete.';
  } else if (remaining > 0) {
    status = `Pick ${remaining} more ${remaining === 1 ? 'player' : 'players'}${
      hasCaptain ? '.' : ' and choose a captain.'
    }`;
  } else {
    status = 'Choose a captain to complete your XI.';
  }
  return { count, countries, hasCaptain, complete, status };
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeXiPlayer(raw: unknown): XiPlayer | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const entry = raw as Record<string, unknown>;
  if (!nonEmptyString(entry.id) || !nonEmptyString(entry.title)) {
    return null;
  }
  return {
    id: entry.id,
    title: entry.title,
    subtitle: typeof entry.subtitle === 'string' ? entry.subtitle : '',
    ...(nonEmptyString(entry.imageUrl) ? { imageUrl: entry.imageUrl } : {}),
    nationality: typeof entry.nationality === 'string' ? entry.nationality : '',
  };
}

/**
 * Rebuilds a valid XI from whatever was read from storage. Bad entries and
 * duplicates are dropped, and the 11-player limit is applied again in order,
 * so a tampered or old save can never exceed it. Fields from older versions
 * (such as the removed overseas flag) are ignored.
 */
export function rehydrateMyXi(raw: unknown): MyXiState {
  if (typeof raw !== 'object' || raw === null) {
    return initialMyXiState;
  }
  const { players, captainId, viceCaptainId } = raw as Record<string, unknown>;
  let state = initialMyXiState;
  if (Array.isArray(players)) {
    for (const entry of players) {
      const player = sanitizeXiPlayer(entry);
      if (player) {
        state = addPlayer(state, player);
      }
    }
  }
  // Vice-captain first, so a save where both point at one player keeps the
  // captaincy (setCaptain clears a matching vice-captain).
  if (nonEmptyString(viceCaptainId)) {
    state = setViceCaptain(state, viceCaptainId);
  }
  if (nonEmptyString(captainId)) {
    state = setCaptain(state, captainId);
  }
  return state;
}
