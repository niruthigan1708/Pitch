/**
 * Calendar days for diary entries ("the day this happened"), kept as local
 * "YYYY-MM-DD" strings so they never shift with time zones. Pure and tested.
 */

/** A local calendar day, e.g. "2026-12-13". Compares correctly as a string. */
export type IsoDay = string;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Monday-first, as used in Sri Lanka, India and the UK. */
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (value: number) => String(value).padStart(2, '0');

function makeDay(year: number, month: number, day: number): IsoDay {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

/** The local calendar day of a timestamp. */
export function toIsoDay(epochMs: number): IsoDay {
  const date = new Date(epochMs);
  return makeDay(date.getFullYear(), date.getMonth(), date.getDate());
}

/** A chosen day, but never later than today (diary entries are about the past). */
export function clampToToday(day: IsoDay, now: number): IsoDay {
  const today = toIsoDay(now);
  return isIsoDay(day) && day <= today ? day : today;
}

/** True only for a real date written as YYYY-MM-DD (rejects 2026-02-30). */
export function isIsoDay(value: unknown): value is IsoDay {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/** "2026-12-13" → "13 Dec 2026". */
export function formatDay(day: IsoDay): string {
  const [year, month, date] = day.split('-').map(Number);
  return `${date} ${MONTHS[month - 1]} ${year}`;
}

export interface MonthRef {
  year: number;
  /** 0 = January. */
  month: number;
}

export function monthOf(day: IsoDay): MonthRef {
  const [year, month] = day.split('-').map(Number);
  return { year, month: month - 1 };
}

export function shiftMonth(ref: MonthRef, delta: number): MonthRef {
  const index = ref.year * 12 + ref.month + delta;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

/** Negative when a is earlier, 0 when equal. */
export function compareMonths(a: MonthRef, b: MonthRef): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/** "December 2026". */
export function monthTitle(ref: MonthRef): string {
  return `${MONTH_NAMES[ref.month]} ${ref.year}`;
}

/**
 * The month as weeks of 7 cells, Monday first. Cells outside the month are
 * null, so every week lines up under the weekday labels.
 */
export function monthGrid(ref: MonthRef): (IsoDay | null)[][] {
  const daysInMonth = new Date(ref.year, ref.month + 1, 0).getDate();
  // getDay(): 0 = Sunday. Shift so Monday is 0.
  const leading = (new Date(ref.year, ref.month, 1).getDay() + 6) % 7;
  const cells: (IsoDay | null)[] = Array(leading).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(makeDay(ref.year, ref.month, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks: (IsoDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
