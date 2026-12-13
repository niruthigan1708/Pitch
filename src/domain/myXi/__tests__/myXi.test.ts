import type { CatalogItem } from '../../item';
import {
  addBlockedMessage,
  addPlayer,
  checkCanAdd,
  checkCanSwap,
  countryCount,
  initialMyXiState,
  movePlayer,
  nationalityOf,
  rehydrateMyXi,
  removePlayer,
  formatXiForShare,
  setCaptain,
  setViceCaptain,
  summarizeXi,
  swapPlayer,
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

describe('reordering', () => {
  const ids = (state: MyXiState) => state.players.map(p => p.id);
  const xi = xiOf([player('a'), player('b'), player('c')]);

  it('moves a player up, down or to any position', () => {
    expect(ids(movePlayer(xi, 'c', 1))).toEqual(['a', 'c', 'b']);
    expect(ids(movePlayer(xi, 'a', 1))).toEqual(['b', 'a', 'c']);
    expect(ids(movePlayer(xi, 'c', 0))).toEqual(['c', 'a', 'b']);
  });

  it('does nothing past the ends or for unknown players', () => {
    expect(movePlayer(xi, 'a', -1)).toBe(xi);
    expect(movePlayer(xi, 'c', 5)).toBe(xi);
    expect(movePlayer(xi, 'zzz', 0)).toBe(xi);
  });

  it('keeps the captain when reordering', () => {
    const captained = setCaptain(xi, 'b');
    expect(movePlayer(captained, 'b', 0).captainId).toBe('b');
  });
});

describe('swapping', () => {
  const xi = setCaptain(xiOf([player('a'), player('b'), player('c')]), 'c');

  it('puts the new player in the same position', () => {
    const swapped = swapPlayer(xi, 'b', player('new', 'Sri Lanka'));
    expect(swapped.players.map(p => p.id)).toEqual(['a', 'new', 'c']);
    expect(swapped.captainId).toBe('c');
  });

  it('clears the captaincy when the captain is swapped out', () => {
    expect(swapPlayer(xi, 'c', player('new')).captainId).toBeNull();
  });

  it('refuses players already in the XI and unknown slots', () => {
    expect(checkCanSwap(xi, 'a', player('b'))).toEqual({
      ok: false,
      reason: 'already-in',
    });
    expect(checkCanSwap(xi, 'zzz', player('new'))).toEqual({
      ok: false,
      reason: 'not-in-xi',
    });
    expect(swapPlayer(xi, 'a', player('b'))).toBe(xi);
  });

  it('works on a full XI, because the count does not change', () => {
    const full = xiOf(players(XI_SIZE));
    const swapped = swapPlayer(full, 'India-0', player('new'));
    expect(swapped.players).toHaveLength(XI_SIZE);
    expect(swapped.players[0].id).toBe('new');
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
      viceCaptainId: null,
    };
    expect(rehydrateMyXi(old)).toEqual({
      players: [player('a', 'Sri Lanka')],
      captainId: 'a',
      viceCaptainId: null,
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

describe('vice-captain', () => {
  const xi = xiOf([player('a'), player('b'), player('c')]);

  it('can only be a player in the XI', () => {
    expect(setViceCaptain(xi, 'b').viceCaptainId).toBe('b');
    expect(setViceCaptain(xi, 'zzz')).toBe(xi);
    expect(setViceCaptain(setViceCaptain(xi, 'b'), null).viceCaptainId).toBe(
      null,
    );
  });

  it('is never the same player as the captain', () => {
    const both = setViceCaptain(setCaptain(xi, 'a'), 'b');
    expect(both).toMatchObject({ captainId: 'a', viceCaptainId: 'b' });
    // Promoting the vice-captain clears the vice-captaincy.
    expect(setCaptain(both, 'b')).toMatchObject({
      captainId: 'b',
      viceCaptainId: null,
    });
    // Making the captain vice-captain clears the captaincy.
    expect(setViceCaptain(both, 'a')).toMatchObject({
      captainId: null,
      viceCaptainId: 'a',
    });
  });

  it('is cleared when removed or swapped out, and kept on reorder', () => {
    const vc = setViceCaptain(xi, 'b');
    expect(removePlayer(vc, 'b').viceCaptainId).toBeNull();
    expect(removePlayer(vc, 'a').viceCaptainId).toBe('b');
    expect(swapPlayer(vc, 'b', player('new')).viceCaptainId).toBeNull();
    expect(movePlayer(vc, 'b', 0).viceCaptainId).toBe('b');
  });

  it('is restored from a save, and loses to the captain on a clash', () => {
    const saved = setViceCaptain(setCaptain(xi, 'a'), 'c');
    expect(rehydrateMyXi(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    const clash = { ...saved, viceCaptainId: 'a' };
    expect(rehydrateMyXi(clash)).toMatchObject({
      captainId: 'a',
      viceCaptainId: null,
    });
    expect(
      rehydrateMyXi({ ...saved, viceCaptainId: 'zzz' }).viceCaptainId,
    ).toBe(null);
  });
});

describe('sharing', () => {
  it('lists the XI in order with captain and vice-captain marks', () => {
    const xi = setViceCaptain(
      setCaptain(
        xiOf([player('a'), player('b', 'Sri Lanka'), player('c')]),
        'b',
      ),
      'c',
    );
    expect(formatXiForShare(xi)).toBe(
      [
        'My PITCH XI',
        '',
        '1. Player a · Batsman · India',
        '2. Player b (c) · Batsman · Sri Lanka',
        '3. Player c (vc) · Batsman · India',
        '',
        'Picked on PITCH',
      ].join('\n'),
    );
  });
});
