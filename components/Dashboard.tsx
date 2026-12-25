"use client";

import { useState } from "react";
import {
  ASSET_CLASS_LABELS,
  ASSET_CLASS_ORDER,
  INSTRUMENTS,
  PROXY_TICKER_BY_SYMBOL,
} from "@/lib/instruments";
import type { MarketStatusByGroup, Quote } from "@/lib/quotes/types";
import { usePollGroupQuotes } from "@/lib/quotes/usePollGroupQuotes";
import { AssetClassCard } from "./AssetClassCard";
import { ChartModal } from "./ChartModal";
import { DashboardHeader } from "./DashboardHeader";

const FORMAT_BY_SYMBOL = new Map(INSTRUMENTS.map((i) => [i.symbol, i.format]));

export function Dashboard() {
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

  // Each poll group has its own independent timer/cadence/gate — see
  // lib/quotes/pollGroups.ts — instead of one shared interval for everything.
  const crypto = usePollGroupQuotes("crypto");
  const fx = usePollGroupQuotes("fx");
  const equities = usePollGroupQuotes("equities");
  const goldSession = usePollGroupQuotes("goldSession");
  const oilEquityHours = usePollGroupQuotes("oilEquityHours");
  const treasuryYields = usePollGroupQuotes("treasuryYields");
  const fedFunds = usePollGroupQuotes("fedFunds");

  const groups = [crypto, fx, equities, goldSession, oilEquityHours, treasuryYields, fedFunds];

  const allQuotes: Quote[] = groups.flatMap((g) => g.quotes);
  const marketStatus: MarketStatusByGroup = Object.assign({}, ...groups.map((g) => g.marketStatus));
  const hasAnyData = allQuotes.length > 0;
  const hasAnyError = groups.some((g) => g.error);

  const lastUpdated = allQuotes.reduce<string | null>((latest, q) => {
    if (!q.lastUpdated) return latest;
    if (!latest || q.lastUpdated > latest) return q.lastUpdated;
    return latest;
  }, null);

  const quotesByClass = new Map(
    ASSET_CLASS_ORDER.map((assetClass) => [
      assetClass,
      allQuotes.filter((q) => q.assetClass === assetClass),
    ])
  );

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950">
      <DashboardHeader marketStatus={marketStatus} lastUpdated={lastUpdated} />

      {!hasAnyData && hasAnyError ? (
        <p className="px-4 py-4 text-sm text-red-400 sm:px-6">
          Couldn&apos;t load market data. Retrying automatically.
        </p>
      ) : null}

      <main className="grid flex-1 grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {ASSET_CLASS_ORDER.map((assetClass) => (
          <AssetClassCard
            key={assetClass}
            title={ASSET_CLASS_LABELS[assetClass]}
            quotes={quotesByClass.get(assetClass) ?? []}
            marketStatus={marketStatus}
            instrumentFormat={(symbol) => FORMAT_BY_SYMBOL.get(symbol) ?? "price"}
            badgeFor={(symbol) => {
              if (assetClass === "crypto") return "24/7";
              const ticker = PROXY_TICKER_BY_SYMBOL.get(symbol);
              return ticker ? `${ticker} ETF` : undefined;
            }}
            onSelectQuote={setSelectedQuote}
          />
        ))}
      </main>

      <ChartModal quote={selectedQuote} onClose={() => setSelectedQuote(null)} />
    </div>
  );
}
