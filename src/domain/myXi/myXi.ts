import type { CatalogItem } from '../item';

/**
 * My XI domain logic: pick 11 players, at most 4 overseas, one captain.
 * Pure: no Redux, storage or React, so every rule is unit tested.
 */

export const XI_SIZE = 11;
export const MAX_OVERSEAS = 4;
/** IPL rules: players from any other country count as overseas. */
export const HOME_NATIONALITY = 'India';

/** What is saved for each pick: enough to draw the XI offline. */
export interface XiPlayer {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  /** Empty when the data has no nationality. */
  nationality: string;
  overseas: boolean;
}

export interface MyXiState {
  /** In the order they were picked. */
  players: XiPlayer[];
  captainId: string | null;
}

export const initialMyXiState: MyXiState = { players: [], captainId: null };

/** Unknown nationality is not counted as overseas. */
export function isOverseas(nationality: string): boolean {
  const value = nationality.trim().toLowerCase();
  return value.length > 0 && value !== HOME_NATIONALITY.toLowerCase();
}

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

export function toXiPlayer(item: CatalogItem): XiPlayer {
  const nationality = nationalityOf(item);
  return {
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
    nationality,
    overseas: isOverseas(nationality),
  };
}

export function isInXi(state: MyXiState, playerId: string): boolean {
  return state.players.some(player => player.id === playerId);
}

export function overseasCount(state: MyXiState): number {
  return state.players.filter(player => player.overseas).length;
}

export type AddCheck =
  | { ok: true }
  | { ok: false; reason: 'already-in' | 'full' | 'overseas-limit' };

/** Whether a player can be added, and why not. */
export function checkCanAdd(state: MyXiState, player: XiPlayer): AddCheck {
  if (isInXi(state, player.id)) {
    return { ok: false, reason: 'already-in' };
  }
  if (state.players.length >= XI_SIZE) {
    return { ok: false, reason: 'full' };
  }
  if (player.overseas && overseasCount(state) >= MAX_OVERSEAS) {
    return { ok: false, reason: 'overseas-limit' };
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
    case 'overseas-limit':
      return `Your XI already has ${MAX_OVERSEAS} overseas players, the most allowed. Remove one to add another.`;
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
  };
}

/** Only a player in the XI can be captain. Pass null to clear. */
export function setCaptain(
  state: MyXiState,
  playerId: string | null,
): MyXiState {
  if (playerId !== null && !isInXi(state, playerId)) {
    return state;
  }
  return { ...state, captainId: playerId };
}

export interface XiSummary {
  count: number;
  overseas: number;
  hasCaptain: boolean;
  complete: boolean;
  /** Next step for the user, or a "ready" message. */
  status: string;
}

export function summarizeXi(state: MyXiState): XiSummary {
  const count = state.players.length;
  const overseas = overseasCount(state);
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
  return { count, overseas, hasCaptain, complete, status };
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
  const nationality =
    typeof entry.nationality === 'string' ? entry.nationality : '';
  return {
    id: entry.id,
    title: entry.title,
    subtitle: typeof entry.subtitle === 'string' ? entry.subtitle : '',
    ...(nonEmptyString(entry.imageUrl) ? { imageUrl: entry.imageUrl } : {}),
    nationality,
    // Recomputed, so saved data can never break the overseas rule's input.
    overseas: isOverseas(nationality),
  };
}

/**
 * Rebuilds a valid XI from whatever was read from storage. Bad entries and
 * duplicates are dropped, and the rules (11 players, 4 overseas) are applied
 * again in order, so a tampered or old save can never exceed them.
 */
export function rehydrateMyXi(raw: unknown): MyXiState {
  if (typeof raw !== 'object' || raw === null) {
    return initialMyXiState;
  }
  const { players, captainId } = raw as Record<string, unknown>;
  let state = initialMyXiState;
  if (Array.isArray(players)) {
    for (const entry of players) {
      const player = sanitizeXiPlayer(entry);
      if (player) {
        state = addPlayer(state, player);
      }
    }
  }
  return nonEmptyString(captainId) ? setCaptain(state, captainId) : state;
}
