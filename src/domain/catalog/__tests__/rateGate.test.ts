import { createRateGate, pageSlice } from '../rateGate';

function fakeClock() {
  let time = 0;
  const sleeps: number[] = [];
  return {
    now: () => time,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      time += ms;
    },
    advance: (ms: number) => {
      time += ms;
    },
    sleeps,
  };
}

describe('createRateGate', () => {
  it('spaces consecutive requests by the minimum gap', async () => {
    const clock = fakeClock();
    const gate = createRateGate({
      minGapMs: 1500,
      cooldownMs: 60000,
      ...clock,
    });
    expect(await gate.acquire()).toBe(true);
    expect(await gate.acquire()).toBe(true);
    expect(await gate.acquire()).toBe(true);
    expect(clock.sleeps).toEqual([1500, 1500]);
  });

  it('refuses requests during the cooldown after a 429, then recovers', async () => {
    const clock = fakeClock();
    const gate = createRateGate({ minGapMs: 0, cooldownMs: 60000, ...clock });
    gate.reportRateLimited();
    expect(gate.isCoolingDown()).toBe(true);
    expect(await gate.acquire()).toBe(false);
    clock.advance(60000);
    expect(await gate.acquire()).toBe(true);
  });
});

describe('pageSlice', () => {
  it('returns batches and whether more remain', () => {
    const teams = ['a', 'b', 'c', 'd', 'e'];
    expect(pageSlice(teams, 0, 2)).toEqual({
      slice: ['a', 'b'],
      hasMore: true,
    });
    expect(pageSlice(teams, 2, 2)).toEqual({ slice: ['e'], hasMore: false });
    expect(pageSlice(teams, 3, 2)).toEqual({ slice: [], hasMore: false });
  });
});
