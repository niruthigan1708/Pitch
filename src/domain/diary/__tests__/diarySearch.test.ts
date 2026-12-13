import type { FavouriteKey } from '../../favourites/favourites';
import type { ItemKind } from '../../item';
import {
  diaryMonths,
  filterDiaryItems,
  hasDiaryFilters,
  monthKeyLabel,
  NO_DIARY_FILTERS,
  type DiaryListItem,
} from '../diarySearch';

function item(
  id: string,
  title: string,
  kind: ItemKind,
  date: string,
  text: string,
  updatedAt = 0,
): DiaryListItem {
  return {
    entry: {
      id,
      itemKey: `${kind}:${id}` as FavouriteKey,
      text,
      date,
      createdAt: updatedAt,
      updatedAt,
    },
    title,
    kind,
  };
}

const items = [
  item('1', 'Chennai Super Kings', 'team', '2026-12-13', 'Happy place'),
  item('2', 'Ajinkya Rahane', 'player', '2026-12-12', 'Saw him as captain'),
  item('3', 'Eden Gardens', 'ground', '2026-11-02', 'Huge crowd, great noise'),
  item('4', 'José Buttler', 'player', '2026-11-20', 'Brilliant hundred'),
];

const ids = (list: DiaryListItem[]) => list.map(i => i.entry.id);

describe('filterDiaryItems', () => {
  it('returns everything newest first without filters', () => {
    expect(ids(filterDiaryItems(items, NO_DIARY_FILTERS))).toEqual([
      '1',
      '2',
      '4',
      '3',
    ]);
  });

  it('puts the most recently written first on the same day', () => {
    const sameDay = [
      item('a', 'A', 'player', '2026-12-01', 'x', 1),
      item('b', 'B', 'player', '2026-12-01', 'y', 2),
    ];
    expect(ids(filterDiaryItems(sameDay, NO_DIARY_FILTERS))).toEqual([
      'b',
      'a',
    ]);
  });

  it('searches the entry text and the favourite name', () => {
    const search = (query: string) =>
      ids(filterDiaryItems(items, { ...NO_DIARY_FILTERS, query }));
    expect(search('crowd')).toEqual(['3']);
    expect(search('rahane')).toEqual(['2']);
    expect(search('  CHENNAI   happy ')).toEqual(['1']);
    expect(search('jose')).toEqual(['4']); // accents ignored
    expect(search('chennai crowd')).toEqual([]); // every word must match
  });

  it('filters by kind and month', () => {
    expect(
      ids(filterDiaryItems(items, { ...NO_DIARY_FILTERS, kind: 'player' })),
    ).toEqual(['2', '4']);
    expect(
      ids(filterDiaryItems(items, { ...NO_DIARY_FILTERS, month: '2026-11' })),
    ).toEqual(['4', '3']);
    expect(
      ids(
        filterDiaryItems(items, {
          query: 'brilliant',
          kind: 'player',
          month: '2026-11',
        }),
      ),
    ).toEqual(['4']);
  });
});

describe('diaryMonths', () => {
  it('lists months with entries once, newest first', () => {
    expect(diaryMonths(items)).toEqual(['2026-12', '2026-11']);
    expect(diaryMonths([])).toEqual([]);
  });

  it('labels a month key', () => {
    expect(monthKeyLabel('2026-12')).toBe('December 2026');
    expect(monthKeyLabel('2027-01')).toBe('January 2027');
  });
});

describe('hasDiaryFilters', () => {
  it('is false only when nothing is set', () => {
    expect(hasDiaryFilters(NO_DIARY_FILTERS)).toBe(false);
    expect(hasDiaryFilters({ ...NO_DIARY_FILTERS, query: '  ' })).toBe(false);
    expect(hasDiaryFilters({ ...NO_DIARY_FILTERS, query: 'x' })).toBe(true);
    expect(hasDiaryFilters({ ...NO_DIARY_FILTERS, kind: 'team' })).toBe(true);
    expect(hasDiaryFilters({ ...NO_DIARY_FILTERS, month: '2026-12' })).toBe(
      true,
    );
  });
});
