import type { JournalEntry } from "./types";

export interface JournalWeek {
  weekStart: string;
  label: string;
  entries: JournalEntry[];
}

// entry.date is a plain "YYYY-MM-DD" trading date — anchoring at noon avoids
// the classic new Date("YYYY-MM-DD") UTC-midnight day-shift bug when the
// viewer's timezone is behind UTC.
function toAnchoredDate(dateStr: string): Date {
  return new Date(`${dateStr}T12:00:00`);
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

export function formatFullDate(dateStr: string): string {
  return toAnchoredDate(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getWeekStartKey(dateStr: string): string {
  const date = toAnchoredDate(dateStr);
  const day = date.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  return toDateKey(monday);
}

function formatWeekLabel(weekStartKey: string): string {
  const label = toAnchoredDate(weekStartKey).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  return `Week of ${label}`;
}

/** Groups already-sorted (newest-first) entries into Monday-start weeks, newest week first. */
export function groupEntriesByWeek(entries: JournalEntry[]): JournalWeek[] {
  const weeks = new Map<string, JournalEntry[]>();

  for (const entry of entries) {
    const weekStart = getWeekStartKey(entry.date);
    const bucket = weeks.get(weekStart) ?? [];
    bucket.push(entry);
    weeks.set(weekStart, bucket);
  }

  return Array.from(weeks.entries())
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([weekStart, weekEntries]) => ({
      weekStart,
      label: formatWeekLabel(weekStart),
      entries: weekEntries,
    }));
}

export function isCurrentWeek(weekStart: string): boolean {
  return getWeekStartKey(toDateKey(new Date())) === weekStart;
}
