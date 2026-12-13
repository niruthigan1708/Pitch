import type { CatalogItem, ItemKind } from '../../item';
import { localDayNumber, pickSpotlight } from '../spotlight';

function item(
  id: string,
  kind: ItemKind = 'player',
  baseRating = 4,
  imageUrl: string | undefined = `https://img/${id}.png`,
): CatalogItem {
  return {
    id,
    kind,
    title: `Item ${id}`,
    subtitle: '',
    description: '',
    facts: [],
    baseRating,
    ...(imageUrl ? { imageUrl } : {}),
  };
}

const pool = [item('g1', 'ground'), item('p1'), item('p2'), item('p3')];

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
    const today = new Date(2026, 11, 13);
    const tomorrow = new Date(2026, 11, 14);
    const a = pool.indexOf(pickSpotlight(pool, today)!);
    const b = pool.indexOf(pickSpotlight(pool, tomorrow)!);
    expect(b).toBe((a + 1) % pool.length);
  });

  it('does not repeat on the same day of the next month', () => {
    // 31 days apart; 31 % 4 !== 0 so the pick must differ.
    expect(pickSpotlight(pool, new Date(2026, 11, 13))).not.toBe(
      pickSpotlight(pool, new Date(2027, 0, 13)),
    );
  });

  it('skips players already in the XI', () => {
    const inXi = new Set(['p1', 'p2']);
    for (let day = 1; day <= 10; day += 1) {
      const pick = pickSpotlight(pool, new Date(2026, 11, day), inXi);
      expect(['g1', 'p3']).toContain(pick?.id);
    }
  });

  it('never skips grounds or teams that share an ID with an XI player', () => {
    const onlyGround = [item('g1', 'ground')];
    expect(pickSpotlight(onlyGround, new Date(), new Set(['g1']))?.id).toBe(
      'g1',
    );
  });

  it('ignores low-rated items and items without a photo', () => {
    const mixed = [
      item('low', 'player', 3),
      item('nophoto', 'player', 5, ''),
      item('ok'),
    ];
    expect(pickSpotlight(mixed, new Date(2026, 11, 13))?.id).toBe('ok');
  });

  it('falls back to eligible items when every one is in the XI', () => {
    const players = [item('p1'), item('p2')];
    const pick = pickSpotlight(players, new Date(), new Set(['p1', 'p2']));
    expect(['p1', 'p2']).toContain(pick?.id);
  });

  it('falls back to the first item when nothing is eligible', () => {
    const weak = [item('a', 'ground', 2), item('b', 'player', 1)];
    expect(pickSpotlight(weak, new Date())?.id).toBe('a');
    expect(pickSpotlight([], new Date())).toBeUndefined();
  });
});
