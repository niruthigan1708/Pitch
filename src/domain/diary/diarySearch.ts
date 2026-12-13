import { normalizeSearchText } from '../catalog/search';
import type { ItemKind } from '../item';
import type { DiaryEntry } from './diary';
import { monthTitle } from './diaryDate';

/**
 * Search and filters for the all-entries Diary screen. Pure, so it is unit
 * tested. Entries are joined with the favourite they belong to, so the
 * search can match the player, team or ground name as well as the text.
 */

export interface DiaryListItem {
  entry: DiaryEntry;
  /** The favourite's name, e.g. "Chennai Super Kings". */
  title: string;
  kind: ItemKind;
  imageUrl?: string;
}

export type DiaryKindFilter = 'all' | ItemKind;

/** "2026-12" or 'all'. */
export type DiaryMonthFilter = 'all' | string;

export interface DiaryFilters {
  query: string;
  kind: DiaryKindFilter;
  month: DiaryMonthFilter;
}

export const NO_DIARY_FILTERS: DiaryFilters = {
  query: '',
  kind: 'all',
  month: 'all',
};

export function hasDiaryFilters(filters: DiaryFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.kind !== 'all' ||
    filters.month !== 'all'
  );
}

/** "2026-12-13" → "2026-12". */
export function monthKey(day: string): string {
  return day.slice(0, 7);
}

/** "2026-12" → "December 2026". */
export function monthKeyLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return monthTitle({ year, month: month - 1 });
}

/** Newest date first; the most recently written first on the same day. */
export function sortDiaryItems(
  items: readonly DiaryListItem[],
): DiaryListItem[] {
  return [...items].sort(
    (a, b) =>
      b.entry.date.localeCompare(a.entry.date) ||
      b.entry.updatedAt - a.entry.updatedAt,
  );
}

/** Months that have entries, newest first, as "YYYY-MM" keys. */
export function diaryMonths(items: readonly DiaryListItem[]): string[] {
  return [...new Set(items.map(item => monthKey(item.entry.date)))].sort(
    (a, b) => b.localeCompare(a),
  );
}

/**
 * Every word of the query must appear in the entry text or the favourite's
 * name (case and accents ignored), and the kind and month must match.
 */
export function filterDiaryItems(
  items: readonly DiaryListItem[],
  filters: DiaryFilters,
): DiaryListItem[] {
  const words = normalizeSearchText(filters.query).split(' ').filter(Boolean);
  return sortDiaryItems(items).filter(item => {
    if (filters.kind !== 'all' && item.kind !== filters.kind) {
      return false;
    }
    if (
      filters.month !== 'all' &&
      monthKey(item.entry.date) !== filters.month
    ) {
      return false;
    }
    if (words.length === 0) {
      return true;
    }
    const haystack = normalizeSearchText(`${item.title} ${item.entry.text}`);
    return words.every(word => haystack.includes(word));
  });
}
