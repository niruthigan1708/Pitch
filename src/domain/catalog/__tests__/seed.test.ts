import { formatIsoDate, formatThousands, joinParts } from '../formatters';
import {
  findSeedItem,
  SEED_GROUNDS,
  SEED_PLAYERS,
  SEED_TEAMS,
  seedSquad,
} from '../seed';

describe('bundled seed data', () => {
  it('has 10 teams, every team has seed players, and 10 grounds', () => {
    expect(SEED_TEAMS).toHaveLength(10);
    expect(SEED_GROUNDS).toHaveLength(10);
    // 30 squad entries were fetched; coaching staff are filtered out.
    expect(SEED_PLAYERS.length).toBeGreaterThanOrEqual(20);
    expect(SEED_PLAYERS.length).toBeLessThanOrEqual(30);
    for (const team of SEED_TEAMS) {
      expect(seedSquad(team.id).length).toBeGreaterThan(0);
    }
  });

  it('links every team to one of the seed grounds', () => {
    const groundIds = new Set(SEED_GROUNDS.map(ground => ground.id));
    for (const team of SEED_TEAMS) {
      expect(team.venueId && groundIds.has(team.venueId)).toBe(true);
    }
  });

  it('stores only https image URLs and gives every item an app-assigned rating', () => {
    for (const item of [...SEED_TEAMS, ...SEED_PLAYERS, ...SEED_GROUNDS]) {
      expect(item.imageUrl).toMatch(/^https:\/\//);
      expect(item.baseRating).toBeGreaterThanOrEqual(1);
      expect(item.baseRating).toBeLessThanOrEqual(5);
    }
  });

  it('finds seed items by kind and ID', () => {
    expect(findSeedItem('ground', '25883')?.title).toBe('Eden Gardens');
    expect(findSeedItem('team', '135800')?.title).toBe('Chennai Super Kings');
    expect(findSeedItem('player', 'nope')).toBeUndefined();
  });
});

describe('formatters', () => {
  it('formats ISO dates and rejects invalid ones', () => {
    expect(formatIsoDate('1988-06-06')).toBe('6 Jun 1988');
    expect(formatIsoDate('1988-13-01')).toBeUndefined();
    expect(formatIsoDate('June 1988')).toBeUndefined();
    expect(formatIsoDate(undefined)).toBeUndefined();
  });

  it('adds thousands separators and joins non-empty parts', () => {
    expect(formatThousands(132000)).toBe('132,000');
    expect(formatThousands(950)).toBe('950');
    expect(joinParts(['Batsman', undefined, 'India'])).toBe('Batsman · India');
  });
});
