import type { NewsItem } from "./types";

// News refresh cadence is a hard rule (3h) — see CLAUDE.md. Module-scope
// store, same pattern as lib/quotes/cache.ts.
const REFRESH_INTERVAL_MS = 3 * 60 * 60_000;

let store: NewsItem[] = [];
let lastRefreshedAt = 0;

export function isStale(now: number = Date.now()): boolean {
  return now - lastRefreshedAt >= REFRESH_INTERVAL_MS;
}

export function markRefreshed(items: NewsItem[], now: number = Date.now()): void {
  store = items;
  lastRefreshedAt = now;
}

export function getStore(): NewsItem[] {
  return store;
}

export const NEWS_REFRESH_INTERVAL_MS = REFRESH_INTERVAL_MS;
