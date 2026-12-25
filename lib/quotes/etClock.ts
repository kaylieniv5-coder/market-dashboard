/**
 * Shared Eastern-Time parsing, used by every market-hours/holiday gate.
 * Works identically in server and browser JS (Intl is universal), so gate
 * functions built on this can run client-side too, with no round trip.
 */
export interface EasternTimeParts {
  weekday: "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
  hour: number;
  minute: number;
  year: number;
  month: number; // 1-12
  day: number;
}

const FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hourCycle: "h23",
  weekday: "short",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
});

export function getEasternTimeParts(now: Date): EasternTimeParts {
  const parts = FORMATTER.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;

  return {
    weekday: get("weekday") as EasternTimeParts["weekday"],
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
  };
}
