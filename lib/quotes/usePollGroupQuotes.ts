"use client";

import { useEffect, useState } from "react";
import { POLL_GROUP_CONFIG } from "./pollGroups";
import type { MarketStatusByGroup, PollGroup, Quote, QuotesResponse } from "./types";

/**
 * One pollGroup, one independent timer. Reused once per group in Dashboard
 * instead of one shared interval driving everything. Before each tick,
 * checks the group's own gate (if any) client-side — pure Intl-based, safe
 * in the browser — and skips the network call entirely while closed,
 * keeping the last fetched quotes in state rather than blanking them out.
 */
export function usePollGroupQuotes(pollGroup: PollGroup): {
  quotes: Quote[];
  marketStatus: MarketStatusByGroup;
  error: boolean;
} {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [marketStatus, setMarketStatus] = useState<MarketStatusByGroup>({});
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let hasFetchedOnce = false;
    let lastFetchedAt = 0;
    const config = POLL_GROUP_CONFIG[pollGroup];

    async function tick() {
      // Don't poll from a hidden tab (another tab focused, window minimized):
      // a forgotten open tab would otherwise spend API credits all day.
      // The first tick on mount still runs so the page isn't left empty.
      if (hasFetchedOnce && document.hidden) return;
      // The gate skips *polling* while closed so we don't hammer a market
      // that isn't moving, but the very first tick on mount always fetches
      // — otherwise landing on the page while gated closed leaves `quotes`
      // empty forever (stuck "Loading…") instead of showing cached data.
      if (hasFetchedOnce && config.gate && config.gate() === "CLOSED") return;
      hasFetchedOnce = true;
      lastFetchedAt = Date.now();

      try {
        const res = await fetch(`/api/quotes?pollGroups=${pollGroup}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const json: QuotesResponse = await res.json();
        if (cancelled) return;
        setQuotes(json.quotes);
        setMarketStatus(json.marketStatus);
        setError(false);
      } catch (err) {
        console.error(`[usePollGroupQuotes:${pollGroup}] failed to load quotes:`, err);
        if (!cancelled) setError(true);
      }
    }

    // Coming back to the tab: catch up right away if a refresh was due while
    // hidden, instead of showing stale prices until the next interval fires.
    function onVisibilityChange() {
      if (!document.hidden && Date.now() - lastFetchedAt >= config.intervalMs) tick();
    }

    tick();
    const id = setInterval(tick, config.intervalMs);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [pollGroup]);

  return { quotes, marketStatus, error };
}
