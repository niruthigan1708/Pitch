import type { ItemSummary } from '../item';

/**
 * Text search over list items. Pure, so it is unit tested.
 * Matches the name and the subtitle (role and country for players, short name
 * and ground for teams, city for grounds), so "sri lanka" finds Sri Lankan
 * players and "bowler" finds bowlers.
 */

/** Lower case, accents removed, spaces collapsed. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every word of the query must appear somewhere in the name or subtitle. */
export function matchesQuery(
  item: Pick<ItemSummary, 'title' | 'subtitle'>,
  query: string,
): boolean {
  const words = normalizeSearchText(query).split(' ').filter(Boolean);
  if (words.length === 0) {
    return true;
  }
  const haystack = normalizeSearchText(`${item.title} ${item.subtitle}`);
  return words.every(word => haystack.includes(word));
}

/** Items matching the query, names that start with it first. */
export function filterByQuery<
  T extends Pick<ItemSummary, 'title' | 'subtitle'>,
>(items: readonly T[], query: string): T[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) {
    return [...items];
  }
  const matches = items.filter(item => matchesQuery(item, normalized));
  const startsWith = (item: T) =>
    normalizeSearchText(item.title).startsWith(normalized) ? 0 : 1;
  // Array.prototype.sort is stable, so the original order is kept within groups.
  return matches.sort((a, b) => startsWith(a) - startsWith(b));
}
