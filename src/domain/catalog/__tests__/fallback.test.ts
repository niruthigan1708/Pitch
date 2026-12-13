import {
  classifyFetchFailure,
  fallbackMessage,
  resolveWithFallback,
  worstOrigin,
  type CacheEntry,
  type RemoteResult,
} from '../fallback';

const HOUR = 60 * 60 * 1000;
const NOW = 100 * HOUR;

function setup(options: {
  cache?: CacheEntry<string[]> | null;
  skipFreshCache?: boolean;
  remote?: RemoteResult<string[]> | Error;
  seed?: string[] | null;
}) {
  const writes: CacheEntry<string[]>[] = [];
  const fetchRemote = jest.fn(async () => {
    if (options.remote instanceof Error) {
      throw options.remote;
    }
    return options.remote ?? { ok: true as const, data: ['live'] };
  });
  const promise = resolveWithFallback<string[]>({
    now: NOW,
    maxAgeMs: 24 * HOUR,
    readCache: () => options.cache ?? null,
    writeCache: entry => writes.push(entry),
    fetchRemote,
    fallback: () => options.seed ?? null,
    isUsable: data => data.length > 0,
    skipFreshCache: options.skipFreshCache,
  });
  return { promise, writes, fetchRemote };
}

describe('resolveWithFallback (API → cache → seed)', () => {
  it('uses fresh cached API data without calling the API', async () => {
    const { promise, fetchRemote } = setup({
      cache: { savedAt: NOW - HOUR, data: ['cached'] },
    });
    expect(await promise).toEqual({
      ok: true,
      value: { data: ['cached'], origin: 'cache', savedAt: NOW - HOUR },
    });
    expect(fetchRemote).not.toHaveBeenCalled();
  });

  it('calls the API despite a fresh cache when refreshing', async () => {
    const { promise, fetchRemote, writes } = setup({
      cache: { savedAt: NOW - HOUR, data: ['cached'] },
      skipFreshCache: true,
    });
    expect(await promise).toEqual({
      ok: true,
      value: { data: ['live'], origin: 'network' },
    });
    expect(fetchRemote).toHaveBeenCalledTimes(1);
    expect(writes).toEqual([{ savedAt: NOW, data: ['live'] }]);
  });

  it('keeps the fresh cache when a refresh fails', async () => {
    const { promise } = setup({
      cache: { savedAt: NOW - HOUR, data: ['cached'] },
      remote: { ok: false, reason: 'offline' },
      skipFreshCache: true,
    });
    expect(await promise).toEqual({
      ok: true,
      value: {
        data: ['cached'],
        origin: 'stale-cache',
        reason: 'offline',
        savedAt: NOW - HOUR,
      },
    });
  });

  it('calls the API when the cache is stale, and saves the result', async () => {
    const { promise, writes } = setup({
      cache: { savedAt: NOW - 25 * HOUR, data: ['old'] },
    });
    expect(await promise).toEqual({
      ok: true,
      value: { data: ['live'], origin: 'network' },
    });
    expect(writes).toEqual([{ savedAt: NOW, data: ['live'] }]);
  });

  it('falls back to stale cache when rate-limited', async () => {
    const { promise, writes } = setup({
      cache: { savedAt: NOW - 30 * HOUR, data: ['old'] },
      remote: { ok: false, reason: 'rate-limited' },
      seed: ['seed'],
    });
    expect(await promise).toEqual({
      ok: true,
      value: {
        data: ['old'],
        origin: 'stale-cache',
        reason: 'rate-limited',
        savedAt: NOW - 30 * HOUR,
      },
    });
    expect(writes).toEqual([]);
  });

  it('falls back to seed when offline with no cache', async () => {
    const { promise } = setup({
      remote: { ok: false, reason: 'offline' },
      seed: ['seed'],
    });
    expect(await promise).toEqual({
      ok: true,
      value: { data: ['seed'], origin: 'seed', reason: 'offline' },
    });
  });

  it('treats an empty or throwing response as a bad response', async () => {
    const empty = setup({ remote: { ok: true, data: [] }, seed: ['seed'] });
    expect(await empty.promise).toMatchObject({
      value: { origin: 'seed', reason: 'bad-response' },
    });
    const thrown = setup({ remote: new Error('boom'), seed: null });
    expect(await thrown.promise).toEqual({ ok: false, reason: 'bad-response' });
  });
});

describe('classifyFetchFailure', () => {
  it('detects offline, rate limits (JSON or HTML 429) and server errors', () => {
    expect(classifyFetchFailure({ status: 'FETCH_ERROR', error: 'x' })).toBe(
      'offline',
    );
    expect(classifyFetchFailure({ status: 'TIMEOUT_ERROR', error: 'x' })).toBe(
      'offline',
    );
    expect(classifyFetchFailure({ status: 429, data: null })).toBe(
      'rate-limited',
    );
    expect(
      classifyFetchFailure({
        status: 'PARSING_ERROR',
        originalStatus: 429,
        data: '<html>',
        error: 'x',
      }),
    ).toBe('rate-limited');
    expect(classifyFetchFailure({ status: 503, data: null })).toBe(
      'server-error',
    );
    expect(classifyFetchFailure({ status: 404, data: null })).toBe(
      'bad-response',
    );
    expect(classifyFetchFailure(undefined)).toBe('bad-response');
  });
});

describe('worstOrigin and messages', () => {
  it('reports the most degraded source so the notice is shown', () => {
    expect(
      worstOrigin([
        { origin: 'network' },
        { origin: 'seed', reason: 'rate-limited' },
        { origin: 'cache' },
      ]),
    ).toEqual({ origin: 'seed', reason: 'rate-limited' });
    expect(worstOrigin([])).toEqual({ origin: 'network' });
  });

  it('explains why saved data is shown', () => {
    expect(fallbackMessage('rate-limited')).toMatch(/busy/);
    expect(fallbackMessage('offline')).toMatch(/offline/);
  });
});
