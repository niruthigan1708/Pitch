/**
 * Source order for catalog data. Pure: storage, network and clock are injected.
 *
 *   1. Fresh cache (saved from the API less than maxAge ago) → no network call.
 *      Skipped when the user asks to refresh.
 *   2. API.
 *   3. If the API fails: the last cached API data, however old.
 *   4. If there is no cache: bundled seed data.
 */

export type DataOrigin = 'network' | 'cache' | 'stale-cache' | 'seed';

export type FallbackReason =
  | 'offline'
  | 'rate-limited'
  | 'server-error'
  | 'bad-response';

export interface CacheEntry<T> {
  savedAt: number;
  data: T;
}

export type RemoteResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: FallbackReason };

export interface Sourced<T> {
  data: T;
  origin: DataOrigin;
  /** Set when the data is a fallback (stale cache or seed). */
  reason?: FallbackReason;
  /** When the data was saved from the API (cache origins only). */
  savedAt?: number;
}

export type ResolveResult<T> =
  | { ok: true; value: Sourced<T> }
  | { ok: false; reason: FallbackReason };

export interface ResolveOptions<T> {
  now: number;
  maxAgeMs: number;
  readCache: () => CacheEntry<T> | null;
  writeCache: (entry: CacheEntry<T>) => void;
  fetchRemote: () => Promise<RemoteResult<T>>;
  fallback?: () => T | null | undefined;
  /** Data that fails this check (e.g. an empty list) counts as a bad response. */
  isUsable?: (data: T) => boolean;
  /** Pull to refresh: go to the API even when the cache is fresh. */
  skipFreshCache?: boolean;
}

export function isFresh(
  entry: CacheEntry<unknown>,
  now: number,
  maxAgeMs: number,
): boolean {
  return entry.savedAt <= now && now - entry.savedAt < maxAgeMs;
}

export async function resolveWithFallback<T>(
  options: ResolveOptions<T>,
): Promise<ResolveResult<T>> {
  const usable = options.isUsable ?? (() => true);
  const cached = options.readCache();

  if (
    !options.skipFreshCache &&
    cached &&
    usable(cached.data) &&
    isFresh(cached, options.now, options.maxAgeMs)
  ) {
    return {
      ok: true,
      value: { data: cached.data, origin: 'cache', savedAt: cached.savedAt },
    };
  }

  let reason: FallbackReason;
  try {
    const remote = await options.fetchRemote();
    if (remote.ok && usable(remote.data)) {
      options.writeCache({ savedAt: options.now, data: remote.data });
      return { ok: true, value: { data: remote.data, origin: 'network' } };
    }
    reason = remote.ok ? 'bad-response' : remote.reason;
  } catch {
    reason = 'bad-response';
  }

  if (cached && usable(cached.data)) {
    return {
      ok: true,
      value: {
        data: cached.data,
        origin: 'stale-cache',
        reason,
        savedAt: cached.savedAt,
      },
    };
  }

  const seed = options.fallback?.();
  if (seed !== null && seed !== undefined && usable(seed)) {
    return { ok: true, value: { data: seed, origin: 'seed', reason } };
  }

  return { ok: false, reason };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Classifies an RTK Query fetchBaseQuery error. */
export function classifyFetchFailure(error: unknown): FallbackReason {
  if (!isRecord(error)) {
    return 'bad-response';
  }
  const { status, originalStatus } = error;
  if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
    return 'offline';
  }
  // A 429 from Cloudflare is HTML, which fetchBaseQuery reports as a
  // PARSING_ERROR with originalStatus 429.
  const httpStatus =
    typeof status === 'number'
      ? status
      : typeof originalStatus === 'number'
      ? originalStatus
      : undefined;
  if (httpStatus === 429) {
    return 'rate-limited';
  }
  if (httpStatus !== undefined && httpStatus >= 500) {
    return 'server-error';
  }
  return 'bad-response';
}

const ORIGIN_RANK: Record<DataOrigin, number> = {
  network: 0,
  cache: 1,
  'stale-cache': 2,
  seed: 3,
};

/** Combines origins from several sources, keeping the "worst" one for the notice. */
export function worstOrigin(
  sources: readonly Pick<Sourced<unknown>, 'origin' | 'reason'>[],
): Pick<Sourced<unknown>, 'origin' | 'reason'> {
  let worst: Pick<Sourced<unknown>, 'origin' | 'reason'> = {
    origin: 'network',
  };
  for (const source of sources) {
    if (ORIGIN_RANK[source.origin] > ORIGIN_RANK[worst.origin]) {
      worst = { origin: source.origin, reason: source.reason };
    } else if (!worst.reason && source.reason) {
      worst = { ...worst, reason: source.reason };
    }
  }
  return worst;
}

/** True when the UI should show the "showing saved data" notice. */
export function isFallbackOrigin(origin: DataOrigin | undefined): boolean {
  return origin === 'stale-cache' || origin === 'seed';
}

export function fallbackMessage(reason: FallbackReason | undefined): string {
  switch (reason) {
    case 'offline':
      return "You're offline. Showing saved data.";
    case 'rate-limited':
      return 'TheSportsDB is busy right now. Showing saved data.';
    case 'server-error':
      return 'TheSportsDB is having trouble. Showing saved data.';
    default:
      return "Couldn't load the latest data. Showing saved data.";
  }
}

export function failureMessage(reason: FallbackReason | undefined): string {
  switch (reason) {
    case 'offline':
      return "You're offline and there is no saved data yet.";
    case 'rate-limited':
      return 'TheSportsDB is busy right now. Please try again in a minute.';
    default:
      return "Couldn't load cricket data. Please try again.";
  }
}
