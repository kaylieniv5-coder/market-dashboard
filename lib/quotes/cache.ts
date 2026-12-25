import type { RawQuote } from "./providers/types";
import type { PollGroup } from "./types";
import { POLL_GROUP_CONFIG } from "./pollGroups";

interface CacheEntry {
  price?: number;
  change?: number;
  changePercent?: number;
  sparkline: number[];
  lastUpdated?: string;
  /** "ok" if the most recent fetch cycle succeeded for this symbol. */
  status: "ok" | "unavailable";
}

const SPARKLINE_MAX_POINTS = 30;

// Module-scope store: persists across requests within the same warm
// serverless instance, which is what gives us the per-pollGroup cache
// without a DB (per OUTLINE.md's "None for v1 — in-memory/server cache"
// decision). Each pollGroup has its own TTL (see pollGroups.ts) instead of
// one shared TTL for everything.
const store = new Map<string, CacheEntry>();
const lastRefreshByGroup = new Map<PollGroup, number>();

export function isStale(pollGroup: PollGroup, now: number = Date.now()): boolean {
  const last = lastRefreshByGroup.get(pollGroup) ?? 0;
  return now - last >= POLL_GROUP_CONFIG[pollGroup].intervalMs;
}

export function hasRefreshed(pollGroup: PollGroup): boolean {
  return lastRefreshByGroup.has(pollGroup);
}

export function markRefreshed(pollGroup: PollGroup, now: number = Date.now()): void {
  lastRefreshByGroup.set(pollGroup, now);
}

export function recordSuccess(symbol: string, raw: RawQuote, nowIso: string): void {
  const prev = store.get(symbol);
  const priorSparkline = prev?.sparkline ?? [];
  // A brand-new sparkline is anchored at the previous close (price - change)
  // rather than starting from whatever price happened to be live on this
  // process's first poll — otherwise the line's slope reflects only the
  // few minutes since the last server restart, which can easily point the
  // opposite direction from the day's % change (measured vs. previous close).
  // Anchoring here guarantees the line's start-to-end slope always agrees
  // with the sign of changePercent, since both derive from the same `change`.
  const sparkline =
    priorSparkline.length > 0
      ? [...priorSparkline, raw.price].slice(-SPARKLINE_MAX_POINTS)
      : [raw.price - raw.change, raw.price];
  store.set(symbol, {
    price: raw.price,
    change: raw.change,
    changePercent: raw.changePercent,
    sparkline,
    lastUpdated: nowIso,
    status: "ok",
  });
}

export function recordFailure(symbol: string): void {
  const prev = store.get(symbol);
  store.set(symbol, {
    price: prev?.price,
    change: prev?.change,
    changePercent: prev?.changePercent,
    sparkline: prev?.sparkline ?? [],
    lastUpdated: prev?.lastUpdated,
    status: "unavailable",
  });
}

export function getEntry(symbol: string): CacheEntry | undefined {
  return store.get(symbol);
}
