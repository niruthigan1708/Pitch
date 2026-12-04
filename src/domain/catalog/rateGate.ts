/**
 * Client-side protection for TheSportsDB's free-tier rate limit.
 *
 * - Requests are spaced at least `minGapMs` apart (queued in order).
 * - After a 429, all requests are refused for `cooldownMs`, so the app falls
 *   back to saved data instead of hammering the API.
 *
 * Pure: the clock and sleep are injected, so it is unit-testable.
 */
export interface RateGateOptions {
  minGapMs: number;
  cooldownMs: number;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
}

export interface RateGate {
  /** Waits for a slot. Resolves false if the gate is cooling down after a 429. */
  acquire(): Promise<boolean>;
  /** Call after a 429 response. */
  reportRateLimited(): void;
  isCoolingDown(): boolean;
}

export function createRateGate(options: RateGateOptions): RateGate {
  let nextSlotAt = 0;
  let cooldownUntil = 0;

  const isCoolingDown = () => options.now() < cooldownUntil;

  return {
    async acquire() {
      if (isCoolingDown()) {
        return false;
      }
      const now = options.now();
      const slot = Math.max(now, nextSlotAt);
      nextSlotAt = slot + options.minGapMs;
      if (slot > now) {
        await options.sleep(slot - now);
      }
      return !isCoolingDown();
    },
    reportRateLimited() {
      cooldownUntil = options.now() + options.cooldownMs;
    },
    isCoolingDown,
  };
}

/** Returns the item IDs in page `page` when loading `pageSize` at a time. */
export function pageSlice<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): { slice: T[]; hasMore: boolean } {
  const start = page * pageSize;
  return {
    slice: items.slice(start, start + pageSize),
    hasMore: start + pageSize < items.length,
  };
}
