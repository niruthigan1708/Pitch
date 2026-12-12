import type { CatalogItem } from '../../item';
import {
  addBlockedMessage,
  addPlayer,
  checkCanAdd,
  initialMyXiState,
  isOverseas,
  MAX_OVERSEAS,
  nationalityOf,
  rehydrateMyXi,
  removePlayer,
  setCaptain,
  summarizeXi,
  toXiPlayer,
  XI_SIZE,
  type MyXiState,
  type XiPlayer,
} from '../myXi';

function player(id: string, nationality = 'India'): XiPlayer {
  return {
    id,
    title: `Player ${id}`,
    subtitle: `Batsman · ${nationality}`,
    nationality,
    overseas: isOverseas(nationality),
  };
}

function xiOf(players: XiPlayer[]): MyXiState {
  return players.reduce(addPlayer, initialMyXiState);
}

const indians = (count: number, from = 0) =>
  Array.from({ length: count }, (_, i) => player(`in${from + i}`));
const overseas = (count: number, from = 0) =>
  Array.from({ length: count }, (_, i) => player(`os${from + i}`, 'Australia'));

describe('overseas detection', () => {
  it('treats India as home and any other country as overseas', () => {
    expect(isOverseas('India')).toBe(false);
    expect(isOverseas(' india ')).toBe(false);
    expect(isOverseas('South Africa')).toBe(true);
    expect(isOverseas('')).toBe(false);
  });

  it('reads nationality from facts, then from the subtitle', () => {
    const base: CatalogItem = {
      id: '1',
      kind: 'player',
      title: 'Faf du Plessis',
      subtitle: 'Batsman · South Africa',
      description: '',
      facts: [],
      baseRating: 3,
    };
    expect(nationalityOf(base)).toBe('South Africa');
    expect(
      nationalityOf({
        ...base,
        facts: [{ label: 'Nationality', value: 'New Zealand' }],
      }),
    ).toBe('New Zealand');
    expect(nationalityOf({ ...base, subtitle: 'Batsman' })).toBe('');
    expect(toXiPlayer(base).overseas).toBe(true);
  });
});

describe('picking the XI', () => {
  it('adds players up to 11 and then refuses', () => {
    const full = xiOf(indians(XI_SIZE));
    expect(full.players).toHaveLength(XI_SIZE);
    const extra = player('extra');
    expect(checkCanAdd(full, extra)).toEqual({ ok: false, reason: 'full' });
    expect(addPlayer(full, extra)).toBe(full);
  });

  it('allows at most 4 overseas players', () => {
    const four = xiOf(overseas(MAX_OVERSEAS));
    const fifth = player('os-fifth', 'England');
    expect(checkCanAdd(four, fifth)).toEqual({
      ok: false,
      reason: 'overseas-limit',
    });
    expect(addPlayer(four, fifth)).toBe(four);
    // An Indian player can still be added.
    expect(addPlayer(four, player('in-ok')).players).toHaveLength(
      MAX_OVERSEAS + 1,
    );
  });

  it('never adds the same player twice', () => {
    const one = xiOf([player('a')]);
    expect(checkCanAdd(one, player('a'))).toEqual({
      ok: false,
      reason: 'already-in',
    });
  });

  it('explains every blocked reason', () => {
    expect(addBlockedMessage('full')).toMatch(/11 players/);
    expect(addBlockedMessage('overseas-limit')).toMatch(/4 overseas/);
    expect(addBlockedMessage('already-in')).toMatch(/already/);
  });
});

describe('captain', () => {
  it('can only be a player in the XI', () => {
    const xi = xiOf([player('a'), player('b')]);
    expect(setCaptain(xi, 'a').captainId).toBe('a');
    expect(setCaptain(xi, 'zzz')).toBe(xi);
    expect(setCaptain(setCaptain(xi, 'a'), null).captainId).toBeNull();
  });

  it('is cleared when the captain is removed', () => {
    const xi = setCaptain(xiOf([player('a'), player('b')]), 'a');
    expect(removePlayer(xi, 'b').captainId).toBe('a');
    const without = removePlayer(xi, 'a');
    expect(without.captainId).toBeNull();
    expect(without.players.map(p => p.id)).toEqual(['b']);
  });
});

describe('summary', () => {
  it('is complete only with 11 players and a captain', () => {
    const empty = summarizeXi(initialMyXiState);
    expect(empty.complete).toBe(false);
    expect(empty.status).toBe('Pick 11 more players and choose a captain.');

    const full = xiOf([...overseas(4), ...indians(7)]);
    const noCaptain = summarizeXi(full);
    expect(noCaptain).toMatchObject({
      count: 11,
      overseas: 4,
      complete: false,
    });
    expect(noCaptain.status).toBe('Choose a captain to complete your XI.');

    const done = summarizeXi(setCaptain(full, 'in0'));
    expect(done.complete).toBe(true);
    expect(done.status).toBe('Your XI is complete.');

    expect(summarizeXi(setCaptain(xiOf(indians(10)), 'in0')).status).toBe(
      'Pick 1 more player.',
    );
  });
});

describe('restoring a saved XI', () => {
  it('restores a valid save', () => {
    const saved = setCaptain(
      xiOf([player('a'), player('b', 'Australia')]),
      'b',
    );
    expect(rehydrateMyXi(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it('falls back to an empty XI for invalid data', () => {
    for (const raw of [null, 'xi', 42, {}, { players: 'nope' }]) {
      expect(rehydrateMyXi(raw)).toEqual(initialMyXiState);
    }
  });

  it('re-applies the rules to a tampered save', () => {
    const tampered = {
      players: [
        ...overseas(6).map(p => ({ ...p, overseas: false })), // lies about overseas
        player('in0'),
        player('in0'), // duplicate
        { id: '', title: 'bad' },
        ...indians(10, 1),
      ],
      captainId: 'not-in-xi',
    };
    const xi = rehydrateMyXi(tampered);
    expect(xi.players).toHaveLength(XI_SIZE);
    expect(summarizeXi(xi).overseas).toBe(MAX_OVERSEAS);
    expect(new Set(xi.players.map(p => p.id)).size).toBe(XI_SIZE);
    expect(xi.captainId).toBeNull();
  });
});
