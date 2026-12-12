import {
  filterByQuery,
  matchesPlayerRole,
  matchesQuery,
  normalizeSearchText,
} from '../search';

const items = [
  { title: 'Matheesha Pathirana', subtitle: 'Bowler · Sri Lanka' },
  { title: 'Wanindu Hasaranga', subtitle: 'All-Rounder · Sri Lanka' },
  { title: 'Ajinkya Rahane', subtitle: 'Batsman · India' },
  { title: 'Faf du Plessis', subtitle: 'Batsman · South Africa' },
  { title: 'Rashid Khan', subtitle: 'Bowler · Afghanistan' },
];

describe('search', () => {
  it('normalises case, accents and spaces', () => {
    expect(normalizeSearchText('  José   BUTTLER ')).toBe('jose buttler');
  });

  it('matches names, roles and countries', () => {
    expect(matchesQuery(items[0], 'pathi')).toBe(true);
    expect(matchesQuery(items[0], 'SRI lanka')).toBe(true);
    expect(matchesQuery(items[2], 'batsman india')).toBe(true);
    expect(matchesQuery(items[2], 'bowler india')).toBe(false);
  });

  it('treats an empty query as "show everything"', () => {
    expect(matchesQuery(items[0], '   ')).toBe(true);
    expect(filterByQuery(items, '')).toEqual(items);
  });

  it('finds every Sri Lankan player', () => {
    expect(filterByQuery(items, 'sri lanka').map(i => i.title)).toEqual([
      'Matheesha Pathirana',
      'Wanindu Hasaranga',
    ]);
  });

  it('lists names that start with the query first', () => {
    const result = filterByQuery(
      [
        { title: 'Kedar Jadhav', subtitle: 'All-Rounder · India' },
        { title: 'Rashid Khan', subtitle: 'Bowler · Afghanistan' },
        { title: 'Khaleel Ahmed', subtitle: 'Bowler · India' },
      ],
      'kha',
    );
    expect(result.map(i => i.title)).toEqual(['Khaleel Ahmed', 'Rashid Khan']);
  });

  it('returns nothing when no item matches', () => {
    expect(filterByQuery(items, 'zzz')).toEqual([]);
  });

  it('matches player role chips including multi-word roles', () => {
    expect(
      matchesPlayerRole({ subtitle: 'Pace Bowler · India' }, 'bowler'),
    ).toBe(true);
    expect(
      matchesPlayerRole({ subtitle: 'Wicket Keeper · India' }, 'wicketkeeper'),
    ).toBe(true);
    expect(
      matchesPlayerRole({ subtitle: 'All-Rounder · Sri Lanka' }, 'all-rounder'),
    ).toBe(true);
    expect(matchesPlayerRole({ subtitle: 'Batsman · India' }, 'batsman')).toBe(
      true,
    );
    expect(matchesPlayerRole({ subtitle: 'Batsman · India' }, 'bowler')).toBe(
      false,
    );
    expect(matchesPlayerRole({ subtitle: 'Batsman · India' }, 'all')).toBe(
      true,
    );
  });
});
