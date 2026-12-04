/** The three kinds of cricket items PITCH can discover. */
export type ItemKind = 'player' | 'team' | 'ground';

export const ITEM_KINDS: readonly ItemKind[] = ['player', 'team', 'ground'];

export interface ItemFact {
  label: string;
  value: string;
}

/**
 * The app's own item shape. Screens only ever see this type,
 * never raw API responses.
 */
export interface CatalogItem {
  id: string;
  kind: ItemKind;
  title: string;
  /** Short status line shown on cards, e.g. "Batsman · India". */
  subtitle: string;
  /** Longer text for cards (truncated) and Details. May be empty. */
  description: string;
  imageUrl?: string;
  /** Labelled facts for the Details screen. */
  facts: ItemFact[];
  /**
   * APP-ASSIGNED starting rating (1-5). It does NOT come from the API and is
   * not a factual statistic. Stage 6 blends it with the user's own stars.
   */
  baseRating: number;
  /** For players: the IPL squad they were loaded from. */
  teamId?: string;
  /** For teams: their home ground's venue ID. */
  venueId?: string;
}
