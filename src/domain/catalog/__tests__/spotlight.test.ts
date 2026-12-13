import type { CatalogItem, ItemKind } from '../../item';
import {
  localDayNumber,
  pickSpotlight,
  relatedToFavourites,
} from '../spotlight';

function item(
  id: string,
  kind: ItemKind = 'player',
  extra: Partial<CatalogItem> = {},
): CatalogItem {
  return {
    id,
    kind,
    title: `Item ${id}`,
    subtitle: '',
    description: '',
    facts: [],
    baseRating: 4,
    imageUrl: `https://img/${id}.png`,
    ...extra,
  };
}

const pool = [item('g1', 'ground'), item('p1'), item('p2'), item('p3')];

/** The first date from 1 Dec 2026 whose day number gives `day % 3 === rest`. */
function dayWithRest(rest: number): Date {
  const date = new Date(2026, 11, 1);
  while (localDayNumber(date) % 3 !== rest) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

describe('localDayNumber', () => {
  it('counts whole local days and ignores the time of day', () => {
    expect(localDayNumber(new Date(1970, 0, 1, 0, 0))).toBe(0);
    expect(localDayNumber(new Date(1970, 0, 2, 23, 59))).toBe(1);
  });

  it('keeps counting across month ends instead of resetting', () => {
    const dec31 = localDayNumber(new Date(2026, 11, 31));
    expect(localDayNumber(new Date(2027, 0, 1))).toBe(dec31 + 1);
  });
});

describe('pickSpotlight', () => {
  it('moves to the next candidate each day', () => {
    const a = pool.indexOf(pickSpotlight(pool, new Date(2026, 11, 13))!);
    const b = pool.indexOf(pickSpotlight(pool, new Date(2026, 11, 14))!);
    expect(b).toBe((a + 1) % pool.length);
  });

  it('does not repeat on the same day of the next month', () => {
    // 31 days apart; 31 % 4 !== 0 so the pick must differ.
    expect(pickSpotlight(pool, new Date(2026, 11, 13))).not.toBe(
      pickSpotlight(pool, new Date(2027, 0, 13)),
    );
  });

  it('skips players already in the XI', () => {
    const excludedPlayerIds = new Set(['p1', 'p2']);
    for (let day = 1; day <= 10; day += 1) {
      const pick = pickSpotlight(pool, new Date(2026, 11, day), {
        excludedPlayerIds,
      });
      expect(['g1', 'p3']).toContain(pick?.id);
    }
  });

  it('never skips a ground that shares an ID with an XI player', () => {
    const onlyGround = [item('g1', 'ground')];
    const pick = pickSpotlight(onlyGround, new Date(), {
      excludedPlayerIds: new Set(['g1']),
    });
    expect(pick?.id).toBe('g1');
  });

  it('skips items the user already saved', () => {
    for (let day = 1; day <= 10; day += 1) {
      const pick = pickSpotlight(pool, new Date(2026, 11, day), {
        favourites: [{ kind: 'player', id: 'p1' }],
      });
      expect(pick?.id).not.toBe('p1');
    }
  });

  it('ignores low-rated items and items without a photo', () => {
    const mixed = [
      item('low', 'player', { baseRating: 3 }),
      item('nophoto', 'player', { imageUrl: undefined }),
      item('ok'),
    ];
    expect(pickSpotlight(mixed, new Date(2026, 11, 13))?.id).toBe('ok');
  });

  it('falls back to eligible items when every one is excluded', () => {
    const players = [item('p1'), item('p2')];
    const pick = pickSpotlight(players, new Date(), {
      excludedPlayerIds: new Set(['p1', 'p2']),
    });
    expect(['p1', 'p2']).toContain(pick?.id);
  });

  it('falls back to the first item when nothing is eligible', () => {
    const weak = [
      item('a', 'ground', { baseRating: 2 }),
      item('b', 'player', { baseRating: 1 }),
    ];
    expect(pickSpotlight(weak, new Date())?.id).toBe('a');
    expect(pickSpotlight([], new Date())).toBeUndefined();
  });

  describe('with favourites', () => {
    const csk = item('t1', 'team', { venueId: 'g-chepauk' });
    const big = [
      item('g-chepauk', 'ground'),
      item('g-other', 'ground'),
      item('dhoni', 'player', { teamId: 't1' }),
      item('jadeja', 'player', { teamId: 't1' }),
      item('kohli', 'player', { teamId: 't2' }),
      item('rahul', 'player', { teamId: 't3' }),
    ];
    const favTeam = {
      favourites: [{ kind: 'team' as const, id: 't1' }],
      teams: [csk],
    };

    it('picks a related item on two days out of three', () => {
      for (const rest of [0, 1]) {
        const pick = pickSpotlight(big, dayWithRest(rest), favTeam);
        expect(['g-chepauk', 'dhoni', 'jadeja']).toContain(pick?.id);
      }
    });

    it('uses teammates of a favourite player', () => {
      const pick = pickSpotlight(big, dayWithRest(0), {
        favourites: [{ kind: 'player', id: 'dhoni' }],
      });
      expect(pick?.id).toBe('jadeja');
    });

    it('picks from everything on the variety day', () => {
      const picks = new Set<string | undefined>();
      const date = dayWithRest(2);
      for (let i = 0; i < 12; i += 1) {
        picks.add(pickSpotlight(big, date, favTeam)?.id);
        date.setDate(date.getDate() + 3);
      }
      expect(picks.has('kohli') || picks.has('rahul')).toBe(true);
    });
  });
});

describe('relatedToFavourites', () => {
  it("finds favourite teams' players and home grounds", () => {
    const teams = [item('t1', 'team', { venueId: 'v1' })];
    const items = [
      item('v1', 'ground'),
      item('v2', 'ground'),
      item('a', 'player', { teamId: 't1' }),
      item('b', 'player', { teamId: 't2' }),
    ];
    const ids = relatedToFavourites(
      items,
      [{ kind: 'team', id: 't1' }],
      teams,
    ).map(i => i.id);
    expect(ids).toEqual(['v1', 'a']);
  });

  it('returns nothing without favourites', () => {
    expect(relatedToFavourites(pool, [])).toEqual([]);
  });
});
