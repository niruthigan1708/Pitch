import type { CatalogItem } from '../../item';
import {
  addBlockedMessage,
  addPlayer,
  checkCanAdd,
  countryCount,
  initialMyXiState,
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
  };
}

function xiOf(players: XiPlayer[]): MyXiState {
  return players.reduce(addPlayer, initialMyXiState);
}

const players = (count: number, nationality = 'India', from = 0) =>
  Array.from({ length: count }, (_, i) =>
    player(`${nationality}-${from + i}`, nationality),
  );

describe('nationality', () => {
  const base: CatalogItem = {
    id: '1',
    kind: 'player',
    title: 'Kusal Mendis',
    subtitle: 'Batsman · Sri Lanka',
    description: '',
    facts: [],
    baseRating: 3,
  };

  it('reads nationality from facts, then from the subtitle', () => {
    expect(nationalityOf(base)).toBe('Sri Lanka');
    expect(
      nationalityOf({
        ...base,
        facts: [{ label: 'Nationality', value: 'New Zealand' }],
      }),
    ).toBe('New Zealand');
    expect(nationalityOf({ ...base, subtitle: 'Batsman' })).toBe('');
  });

  it('builds a pick from a list item or a full item', () => {
    expect(toXiPlayer(base)).toEqual({
      id: '1',
      title: 'Kusal Mendis',
      subtitle: 'Batsman · Sri Lanka',
      nationality: 'Sri Lanka',
    });
  });

  it('counts distinct countries, ignoring unknown ones', () => {
    const xi = xiOf([
      player('a', 'Sri Lanka'),
      player('b', 'sri lanka'),
      player('c', 'India'),
      player('d', ''),
    ]);
    expect(countryCount(xi)).toBe(2);
  });
});

describe('picking the XI', () => {
  it('allows players from any country, with no overseas limit', () => {
    const xi = xiOf([
      ...players(5, 'Sri Lanka'),
      ...players(3, 'Australia'),
      ...players(3, 'England'),
    ]);
    expect(xi.players).toHaveLength(XI_SIZE);
  });

  it('adds players up to 11 and then refuses', () => {
    const full = xiOf(players(XI_SIZE));
    const extra = player('extra');
    expect(checkCanAdd(full, extra)).toEqual({ ok: false, reason: 'full' });
    expect(addPlayer(full, extra)).toBe(full);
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

    const full = xiOf([...players(6, 'Sri Lanka'), ...players(5, 'India')]);
    const noCaptain = summarizeXi(full);
    expect(noCaptain).toMatchObject({
      count: 11,
      countries: 2,
      complete: false,
    });
    expect(noCaptain.status).toBe('Choose a captain to complete your XI.');

    const done = summarizeXi(setCaptain(full, 'Sri Lanka-0'));
    expect(done.complete).toBe(true);
    expect(done.status).toBe('Your XI is complete.');

    expect(summarizeXi(setCaptain(xiOf(players(10)), 'India-0')).status).toBe(
      'Pick 1 more player.',
    );
  });
});

describe('restoring a saved XI', () => {
  it('restores a valid save', () => {
    const saved = setCaptain(
      xiOf([player('a'), player('b', 'Sri Lanka')]),
      'b',
    );
    expect(rehydrateMyXi(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it('falls back to an empty XI for invalid data', () => {
    for (const raw of [null, 'xi', 42, {}, { players: 'nope' }]) {
      expect(rehydrateMyXi(raw)).toEqual(initialMyXiState);
    }
  });

  it('drops the old overseas flag from earlier saves', () => {
    const old = {
      players: [{ ...player('a', 'Sri Lanka'), overseas: true }],
      captainId: 'a',
    };
    expect(rehydrateMyXi(old)).toEqual({
      players: [player('a', 'Sri Lanka')],
      captainId: 'a',
    });
  });

  it('re-applies the 11-player limit to a tampered save', () => {
    const tampered = {
      players: [
        ...players(14, 'Sri Lanka'),
        player('Sri Lanka-0', 'Sri Lanka'), // duplicate
        { id: '', title: 'bad' },
      ],
      captainId: 'not-in-xi',
    };
    const xi = rehydrateMyXi(tampered);
    expect(xi.players).toHaveLength(XI_SIZE);
    expect(new Set(xi.players.map(p => p.id)).size).toBe(XI_SIZE);
    expect(xi.captainId).toBeNull();
  });
});
