import type { CatalogItem } from '../../item';
import {
  pickDetailFallback,
  resolveItemDetail,
  type DetailFallbackSources,
} from '../detailFallback';
import type { CacheEntry, RemoteResult } from '../fallback';

const HOUR = 60 * 60 * 1000;
const NOW = 100 * HOUR;

function item(title: string): CatalogItem {
  return {
    id: '34170751',
    kind: 'player',
    title,
    subtitle: 'Batsman · India',
    description: '',
    facts: [],
    baseRating: 3,
  };
}

const live = item('From lookupplayer');
const listed = item('From cached squad list');
const seeded = item('From seed');
const favourite = item('From saved favourite');

function setup(options: {
  cache?: CacheEntry<CatalogItem | null> | null;
  remote?: RemoteResult<CatalogItem | null>;
  sources?: Partial<DetailFallbackSources>;
}) {
  const writes: CacheEntry<CatalogItem | null>[] = [];
  const fetchRemote = jest.fn(
    async () => options.remote ?? { ok: true as const, data: live },
  );
  const promise = resolveItemDetail({
    now: NOW,
    maxAgeMs: 24 * HOUR,
    readCache: () => options.cache ?? null,
    writeCache: entry => writes.push(entry),
    fetchRemote,
    findListed: options.sources?.findListed ?? (() => undefined),
    findSeed: options.sources?.findSeed ?? (() => undefined),
    findFavourite: options.sources?.findFavourite,
  });
  return { promise, writes, fetchRemote };
}

const RATE_LIMITED = { ok: false as const, reason: 'rate-limited' as const };

describe('pickDetailFallback', () => {
  it('prefers the cached list item, then seed, then the favourite', () => {
    expect(
      pickDetailFallback({
        findListed: () => listed,
        findSeed: () => seeded,
        findFavourite: () => favourite,
      }),
    ).toEqual({ item: listed, origin: 'stale-cache' });

    expect(
      pickDetailFallback({
        findListed: () => undefined,
        findSeed: () => seeded,
        findFavourite: () => favourite,
      }),
    ).toEqual({ item: seeded, origin: 'seed' });

    expect(
      pickDetailFallback({
        findListed: () => null,
        findSeed: () => undefined,
        findFavourite: () => favourite,
      }),
    ).toEqual({ item: favourite, origin: 'stale-cache' });
  });

  it('returns null when nothing has the item', () => {
    expect(
      pickDetailFallback({
        findListed: () => undefined,
        findSeed: () => undefined,
      }),
    ).toBeNull();
  });
});

describe('resolveItemDetail', () => {
  it('uses the lookup result and saves it', async () => {
    const { promise, writes } = setup({});
    await expect(promise).resolves.toEqual({
      ok: true,
      value: { data: live, origin: 'network' },
    });
    expect(writes).toEqual([{ savedAt: NOW, data: live }]);
  });

  it('uses a fresh saved lookup without calling the API', async () => {
    const { promise, fetchRemote } = setup({
      cache: { savedAt: NOW - HOUR, data: live },
    });
    const result = await promise;
    expect(result.ok && result.value.origin).toBe('cache');
    expect(fetchRemote).not.toHaveBeenCalled();
  });

  it('on a 429, shows the cached list item instead of an error', async () => {
    const { promise, writes } = setup({
      remote: RATE_LIMITED,
      sources: { findListed: () => listed, findSeed: () => seeded },
    });
    await expect(promise).resolves.toEqual({
      ok: true,
      value: { data: listed, origin: 'stale-cache', reason: 'rate-limited' },
    });
    expect(writes).toEqual([]);
  });

  it('on a 429 with no cached list, falls back to the seed item', async () => {
    const { promise } = setup({
      remote: RATE_LIMITED,
      sources: { findSeed: () => seeded },
    });
    await expect(promise).resolves.toEqual({
      ok: true,
      value: { data: seeded, origin: 'seed', reason: 'rate-limited' },
    });
  });

  it('offline with only a saved favourite still shows the item', async () => {
    const { promise } = setup({
      remote: { ok: false, reason: 'offline' },
      sources: { findFavourite: () => favourite },
    });
    await expect(promise).resolves.toEqual({
      ok: true,
      value: { data: favourite, origin: 'stale-cache', reason: 'offline' },
    });
  });

  it('prefers an older saved lookup over list and seed data', async () => {
    const { promise } = setup({
      cache: { savedAt: NOW - 48 * HOUR, data: live },
      remote: RATE_LIMITED,
      sources: { findListed: () => listed, findSeed: () => seeded },
    });
    const result = await promise;
    expect(result.ok && result.value.data).toBe(live);
    expect(result.ok && result.value.origin).toBe('stale-cache');
  });

  it('treats a lookup with no record as a failure and falls back', async () => {
    const { promise, writes } = setup({
      remote: { ok: true, data: null },
      sources: { findSeed: () => seeded },
    });
    await expect(promise).resolves.toEqual({
      ok: true,
      value: { data: seeded, origin: 'seed', reason: 'bad-response' },
    });
    expect(writes).toEqual([]);
  });

  it('reports the failure only when no source has the item', async () => {
    const { promise } = setup({ remote: RATE_LIMITED });
    await expect(promise).resolves.toEqual({
      ok: false,
      reason: 'rate-limited',
    });
  });
});
