"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { JournalEntry } from "@/lib/journal/types";
import { groupEntriesByWeek } from "@/lib/journal/dateGrouping";
import { formatFullDate } from "@/lib/journal/dateGrouping";
import { JournalEntryCard } from "./JournalEntryCard";
import { WeekAccordion } from "./WeekAccordion";

type FetchState = "loading" | "ready" | "unavailable";

export function JournalPage() {
  const [today, setToday] = useState<JournalEntry | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [history, setHistory] = useState<JournalEntry[]>([]);
  const [state, setState] = useState<FetchState>("loading");
  const [todayOpen, setTodayOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Never throw on a bad response; fall back to empty data so a store
    // outage shows "not available" instead of a runtime error.
    const safeJson = <T,>(res: Response, fallback: T): Promise<T> =>
      res.json().then((json: T) => (res.ok ? json : fallback), () => fallback);

    Promise.all([
      fetch("/api/journal", { cache: "no-store" }).then((res) =>
        safeJson<{ entry: JournalEntry | null; isFallback?: boolean }>(res, { entry: null })
      ),
      fetch("/api/journal/history", { cache: "no-store" }).then((res) =>
        safeJson<{ entries: JournalEntry[] }>(res, { entries: [] })
      ),
    ])
      .then(([journalJson, historyJson]) => {
        if (cancelled) return;
        setToday(journalJson.entry);
        setIsFallback(journalJson.isFallback === true);
        setHistory(historyJson.entries ?? []);
        setState(journalJson.entry ? "ready" : "unavailable");
      })
      .catch((err) => {
        console.error("[JournalPage] failed to load:", err);
        if (!cancelled) setState("unavailable");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Today's card is pinned separately at the top — drop it from history so
  // it doesn't also show up inside the current week's accordion.
  const pastEntries = today ? history.filter((entry) => entry.date !== today.date) : history;
  const weeks = groupEntriesByWeek(pastEntries);

  return (
    <section className="mx-4 mb-4 flex flex-col rounded-sm border border-zinc-800 bg-zinc-900 sm:mx-6">
      <header className="flex items-center gap-2 border-b border-zinc-800 bg-black/20 px-3 py-1.5">
        <span className="h-4 w-[3px] shrink-0 bg-amber-500" aria-hidden />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {isFallback ? "Latest Entry" : "Today\u2019s Entry"}
        </h2>
      </header>

      {state === "ready" && today && isFallback ? (
        <p className="border-b border-zinc-800/60 px-3 py-2 text-xs text-zinc-500">
          Today&apos;s entry hasn&apos;t been generated yet. Showing the most recent entry from{" "}
          <span className="font-mono text-zinc-400">{formatFullDate(today.date)}</span>.{" "}
          <Link href="/about#design-decisions" className="text-amber-500 hover:text-amber-400">
            Why?
          </Link>
        </p>
      ) : null}

      {state === "loading" ? (
        <p className="px-3 py-4 text-xs text-zinc-600">Loading…</p>
      ) : state === "unavailable" || !today ? (
        <p className="px-3 py-4 text-xs text-zinc-600">Market Journal not available today.</p>
      ) : (
        <div className="border-b border-zinc-800/60">
          <button
            type="button"
            onClick={() => setTodayOpen((open) => !open)}
            className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-zinc-800/30"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-base font-semibold italic text-zinc-100">
                {formatFullDate(today.date)}
              </span>
              {!todayOpen ? (
                <p className="mt-0.5 truncate text-xs text-zinc-400">{today.marketSummary}</p>
              ) : null}
            </span>
            <span className="mt-1 shrink-0 font-mono text-[10px] text-zinc-600">
              {todayOpen ? "▲" : "▼"}
            </span>
          </button>
          {todayOpen ? <JournalEntryCard entry={today} /> : null}
        </div>
      )}

      <WeekAccordion weeks={weeks} />
    </section>
  );
}
