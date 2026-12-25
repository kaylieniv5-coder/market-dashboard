"use client";

import { useEffect } from "react";
import type { Quote } from "@/lib/quotes/types";
import { TradingViewWidget } from "./TradingViewWidget";

export function ChartModal({
  quote,
  onClose,
}: {
  quote: Quote | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!quote) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quote, onClose]);

  if (!quote) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-4xl flex-col rounded-sm border border-zinc-800 bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-zinc-800 bg-black/20 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-4 w-[3px] shrink-0 bg-amber-500" aria-hidden />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-100">
              {quote.label}
            </h2>
            <span className="font-mono text-xs text-zinc-500">{quote.tradingViewSymbol}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chart"
            className="rounded-[3px] border border-zinc-700 px-2 py-1 text-xs text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
          >
            Close
          </button>
        </header>
        <div className="min-h-0 flex-1 p-2">
          <TradingViewWidget symbol={quote.tradingViewSymbol} />
        </div>
      </div>
    </div>
  );
}
