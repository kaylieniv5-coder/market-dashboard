import { getEasternTimeParts } from "./etClock";

/**
 * Commodities futures session gate (Gold only — WTI is gated by NYSE hours
 * instead, since its actual data source is the USO ETF proxy). Closed only
 * during the weekend gap, Fri 5pm ET - Sun 6pm ET. No daily maintenance-break
 * precision and no holiday calendar — not required for this gate.
 */
export function computeCommoditiesFuturesStatus(now: Date = new Date()): "OPEN" | "CLOSED" {
  const { weekday, hour, minute } = getEasternTimeParts(now);
  const minutesSinceMidnight = hour * 60 + minute;

  if (weekday === "Sat") return "CLOSED";
  if (weekday === "Sun") return minutesSinceMidnight >= 18 * 60 ? "OPEN" : "CLOSED";
  if (weekday === "Fri") return minutesSinceMidnight < 17 * 60 ? "OPEN" : "CLOSED";
  return "OPEN";
}
