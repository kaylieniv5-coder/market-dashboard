"use client";

import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "@/lib/news/types";
import { ASSET_CLASS_LABELS, ASSET_CLASS_ORDER } from "@/lib/instruments";
import { NewsRow } from "./NewsRow";

type FetchState = "loading" | "ready" | "error";
type Tab = "all" | (typeof ASSET_CLASS_ORDER)[number];

const TABS: Tab[] = ["all", ...ASSET_CLASS_ORDER];
const TAB_LABELS: Record<Tab, string> = { all: "All", ...ASSET_CLASS_LABELS };

// Fetches the full (already RSS-fetched + classified + 3h-cached) list once
// and filters client-side on tab switch — one network round trip, instant
// tab changes, and no risk of re-triggering the server's refresh cadence.
export function NewsTabs({ fullPage = false }: { fullPage?: boolean }) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [state, setState] = useState<FetchState>("loading");
  const [activeTab, setActiveTab] = useState<Tab>("all");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/news", { cache: "no-store" })
      .then((res) => res.json())
      .then((json: { items: NewsItem[] }) => {
        if (cancelled) return;
        setItems(json.items ?? []);
        setState("ready");
      })
      .catch((err) => {
        console.error("[NewsTabs] failed to load:", err);
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (activeTab === "all" ? items : items.filter((item) => item.assetClass === activeTab)),
    [items, activeTab]
  );

  return (
    <section className="mx-4 mb-4 flex flex-col rounded-sm border border-zinc-800 bg-zinc-900 sm:mx-6">
      {/* On its own page the page masthead already says "Market News". */}
      {!fullPage ? (
        <header className="flex items-center gap-2 border-b border-zinc-800 bg-black/20 px-3 py-1.5">
          <span className="h-4 w-[3px] shrink-0 bg-amber-500" aria-hidden />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Market News</h2>
        </header>
      ) : null}

      <nav className="flex flex-wrap items-center gap-1 border-b border-zinc-800 px-2">
        {TABS.map((tab) => {
          const active = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                active
                  ? "border-amber-500 text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {TAB_LABELS[tab]}
            </button>
          );
        })}
      </nav>

      <div className={`flex flex-col px-3 ${fullPage ? "" : "max-h-[420px] overflow-y-auto"}`}>
        {state === "loading" ? (
          <p className="py-4 text-xs text-zinc-600">Loading…</p>
        ) : state === "error" ? (
          <p className="py-4 text-xs text-zinc-600">Couldn&apos;t load news. Retrying automatically.</p>
        ) : filtered.length === 0 ? (
          <p className="py-4 text-xs text-zinc-600">No headlines available for this category.</p>
        ) : (
          filtered.map((item) => <NewsRow key={item.id} item={item} showBadge={activeTab === "all"} />)
        )}
      </div>
    </section>
  );
}
