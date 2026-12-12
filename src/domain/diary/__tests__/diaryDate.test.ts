import {
  clampToToday,
  compareMonths,
  formatDay,
  isIsoDay,
  monthGrid,
  monthOf,
  monthTitle,
  shiftMonth,
  toIsoDay,
} from '../diaryDate';

describe('diary dates', () => {
  it('turns a timestamp into its local calendar day', () => {
    expect(toIsoDay(new Date(2026, 11, 13, 23, 59).getTime())).toBe(
      '2026-12-13',
    );
    expect(toIsoDay(new Date(2026, 0, 5, 0, 1).getTime())).toBe('2026-01-05');
  });

  it('accepts only real YYYY-MM-DD dates', () => {
    expect(isIsoDay('2026-12-13')).toBe(true);
    expect(isIsoDay('2028-02-29')).toBe(true); // leap year
    expect(isIsoDay('2026-02-29')).toBe(false);
    expect(isIsoDay('2026-13-01')).toBe(false);
    expect(isIsoDay('13/12/2026')).toBe(false);
    expect(isIsoDay(20261213)).toBe(false);
  });

  it('never allows a day after today', () => {
    const now = new Date(2026, 11, 13, 10).getTime();
    expect(clampToToday('2026-12-01', now)).toBe('2026-12-01');
    expect(clampToToday('2026-12-13', now)).toBe('2026-12-13');
    expect(clampToToday('2026-12-14', now)).toBe('2026-12-13');
    expect(clampToToday('not a day', now)).toBe('2026-12-13');
  });

  it('formats a day for display', () => {
    expect(formatDay('2026-12-13')).toBe('13 Dec 2026');
    expect(formatDay('2027-01-02')).toBe('2 Jan 2027');
  });

  it('moves between months across years', () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({
      year: 2027,
      month: 0,
    });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({
      year: 2025,
      month: 11,
    });
    expect(monthTitle(monthOf('2026-12-13'))).toBe('December 2026');
    expect(
      compareMonths({ year: 2026, month: 11 }, { year: 2027, month: 0 }),
    ).toBeLessThan(0);
  });

  it('lays out a month Monday-first with blank padding', () => {
    // 1 December 2026 is a Tuesday.
    const weeks = monthGrid({ year: 2026, month: 11 });
    expect(weeks[0]).toEqual([
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(weeks.every(week => week.length === 7)).toBe(true);
    const days = weeks.flat().filter(Boolean);
    expect(days).toHaveLength(31);
    expect(days[30]).toBe('2026-12-31');
  });
});
