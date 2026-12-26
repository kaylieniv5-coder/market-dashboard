import { getEasternTimeParts } from "./etClock";

/**
 * Spot FX session gate. The interbank FX market trades around the clock on
 * weekdays and is closed only for the weekend gap, Fri 5pm ET - Sun 5pm ET.
 * Gating it saves Twelve Data's free-tier daily credits (800/day) on the
 * ~48 hours a week when FX prices don't move. No holiday calendar: FX has
 * no single exchange-wide holiday schedule.
 */
export function computeFxMarketStatus(now: Date = new Date()): "OPEN" | "CLOSED" {
  const { weekday, hour, minute } = getEasternTimeParts(now);
  const minutesSinceMidnight = hour * 60 + minute;

  if (weekday === "Sat") return "CLOSED";
  if (weekday === "Sun") return minutesSinceMidnight >= 17 * 60 ? "OPEN" : "CLOSED";
  if (weekday === "Fri") return minutesSinceMidnight < 17 * 60 ? "OPEN" : "CLOSED";
  return "OPEN";
}
