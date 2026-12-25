import { getEasternTimeParts } from "./etClock";

/**
 * Algorithmic NYSE full-day holiday calendar so it stays correct in future
 * years without manual updates. Covers the 10 standard NYSE closures with
 * weekend-observed shifting. Does NOT model early-close half days (day
 * before Thanksgiving, Christmas Eve, July 3rd in some years) — out of
 * scope, only full closures were requested.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function dateKey(utcMs: number): string {
  const d = new Date(utcMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Anonymous Gregorian / Meeus-Jones-Butcher algorithm for Easter Sunday. */
function computeEasterSundayUTC(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

/** nth (1-indexed) occurrence of `weekday` (0=Sun..6=Sat) in a given month. */
function nthWeekdayOfMonth(year: number, monthIdx0: number, weekday: number, n: number): number {
  const firstOfMonth = Date.UTC(year, monthIdx0, 1);
  const firstWeekday = new Date(firstOfMonth).getUTCDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  const day = 1 + offset + (n - 1) * 7;
  return Date.UTC(year, monthIdx0, day);
}

/** Last occurrence of `weekday` (0=Sun..6=Sat) in a given month. */
function lastWeekdayOfMonth(year: number, monthIdx0: number, weekday: number): number {
  const lastOfMonth = Date.UTC(year, monthIdx0 + 1, 0);
  const lastWeekday = new Date(lastOfMonth).getUTCDay();
  const offset = (lastWeekday - weekday + 7) % 7;
  return lastOfMonth - offset * MS_PER_DAY;
}

/** Fixed-date holiday, shifted Sat->observed Fri, Sun->observed Mon. */
function observedFixedDate(year: number, monthIdx0: number, day: number): number {
  const raw = Date.UTC(year, monthIdx0, day);
  const weekday = new Date(raw).getUTCDay();
  if (weekday === 6) return raw - MS_PER_DAY; // Saturday -> observed Friday
  if (weekday === 0) return raw + MS_PER_DAY; // Sunday -> observed Monday
  return raw;
}

const holidaySetsByYear = new Map<number, Set<string>>();

function getNyseHolidayDatesForYear(year: number): Set<string> {
  const cached = holidaySetsByYear.get(year);
  if (cached) return cached;

  const easter = computeEasterSundayUTC(year);
  const goodFriday = easter - 2 * MS_PER_DAY;

  const dates = [
    observedFixedDate(year, 0, 1), // New Year's Day
    nthWeekdayOfMonth(year, 0, 1, 3), // MLK Day - 3rd Monday of January
    nthWeekdayOfMonth(year, 1, 1, 3), // Presidents Day - 3rd Monday of February
    goodFriday,
    lastWeekdayOfMonth(year, 4, 1), // Memorial Day - last Monday of May
    observedFixedDate(year, 5, 19), // Juneteenth
    observedFixedDate(year, 6, 4), // Independence Day
    nthWeekdayOfMonth(year, 8, 1, 1), // Labor Day - 1st Monday of September
    nthWeekdayOfMonth(year, 10, 4, 4), // Thanksgiving - 4th Thursday of November
    observedFixedDate(year, 11, 25), // Christmas
  ];

  const set = new Set(dates.map(dateKey));
  holidaySetsByYear.set(year, set);
  return set;
}

export function isNyseHoliday(date: Date): boolean {
  const { year, month, day } = getEasternTimeParts(date);
  const key = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  // Check the surrounding years defensively — cheap, and guards the rare
  // edge case around New Year's observed-date shifting across a year boundary.
  return (
    getNyseHolidayDatesForYear(year - 1).has(key) ||
    getNyseHolidayDatesForYear(year).has(key) ||
    getNyseHolidayDatesForYear(year + 1).has(key)
  );
}
