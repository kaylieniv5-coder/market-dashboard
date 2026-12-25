import { getEasternTimeParts } from "./etClock";
import { isNyseHoliday } from "./nyseHolidays";

/**
 * NYSE regular-hours check (9:30am-4:00pm ET, Mon-Fri), excluding the
 * algorithmic NYSE holiday calendar in nyseHolidays.ts.
 */
export function computeEquitiesMarketStatus(now: Date = new Date()): "OPEN" | "CLOSED" {
  const { weekday, hour, minute } = getEasternTimeParts(now);

  if (weekday === "Sat" || weekday === "Sun") return "CLOSED";
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return "CLOSED";
  if (isNyseHoliday(now)) return "CLOSED";

  const minutesSinceMidnight = hour * 60 + minute;
  const openAt = 9 * 60 + 30;
  const closeAt = 16 * 60;

  return minutesSinceMidnight >= openAt && minutesSinceMidnight < closeAt
    ? "OPEN"
    : "CLOSED";
}
