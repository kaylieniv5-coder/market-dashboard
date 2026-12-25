import { getEasternTimeParts } from "../quotes/etClock";
import type { JournalEntry } from "./types";

// Cache-once-daily is a hard rule (CLAUDE.md: "quiz generated once per day
// regardless of traffic ... No agent should ever trigger a second [Claude
// generation] in the same day") — the Journal follows the same guarantee.
// Keyed by the Eastern-time trading date so the cache rolls over exactly
// when the rest of the dashboard's "today" does.
let cachedDate: string | null = null;
let cachedEntry: JournalEntry | null = null;
let pendingGeneration: Promise<JournalEntry | null> | null = null;

// After a failed generation (no credits, API error, refusal, bad output),
// don't call Claude again on every page view: wait an hour first. Some
// failures are still billed, so retrying per-visit could burn the monthly
// spend cap. Visitors see the latest saved entry in the meantime.
const FAILURE_COOLDOWN_MS = 60 * 60_000;
let lastFailureAt = 0;

export function todaysDateKey(now: Date = new Date()): string {
  const { year, month, day } = getEasternTimeParts(now);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getCachedEntry(dateKey: string): JournalEntry | null {
  return cachedDate === dateKey ? cachedEntry : null;
}

export function setCachedEntry(dateKey: string, entry: JournalEntry): void {
  cachedDate = dateKey;
  cachedEntry = entry;
}

/**
 * Coalesces concurrent requests during the same generation into a single
 * in-flight Claude call — without this, two requests landing on a cold
 * cache in the same instant would both trigger generation.
 */
export function getOrStartGeneration(
  dateKey: string,
  generate: () => Promise<JournalEntry | null>
): Promise<JournalEntry | null> {
  const cached = getCachedEntry(dateKey);
  if (cached) return Promise.resolve(cached);
  if (pendingGeneration) return pendingGeneration;
  if (Date.now() - lastFailureAt < FAILURE_COOLDOWN_MS) return Promise.resolve(null);

  pendingGeneration = generate()
    .then((entry) => {
      if (entry) setCachedEntry(dateKey, entry);
      else lastFailureAt = Date.now();
      return entry;
    })
    .catch((err) => {
      lastFailureAt = Date.now();
      throw err;
    })
    .finally(() => {
      pendingGeneration = null;
    });
  return pendingGeneration;
}
