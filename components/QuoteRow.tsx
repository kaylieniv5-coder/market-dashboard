"use client";

import { useEffect, useRef, useState } from "react";
import type { Instrument, Quote } from "@/lib/quotes/types";
import { formatChangeLine, formatPrice, formatTimestamp } from "@/lib/format";
import { COLOR_NEGATIVE, COLOR_NEUTRAL, COLOR_POSITIVE } from "@/lib/theme";
import { Sparkline } from "./Sparkline";

const FLASH_MS = 900;

// Badges are either "24/7" (crypto) or "{TICKER} ETF" (proxy instruments) —
// bold the "ETF" part so it's never mistaken for the real index/commodity.
function etfBadgeMatch(badge: string): { ticker: string } | null {
  const match = badge.match(/^(.*)\sETF$/);
  return match ? { ticker: match[1] } : null;
}

export function QuoteRow({
  quote,
  format,
  badge,
  gateStatus,
  onSelect,
}: {
  quote: Quote;
  format: Instrument["format"];
  badge?: string;
  /** Market-hours/session gate for this row's pollGroup, if any. */
  gateStatus?: "OPEN" | "CLOSED";
  /** Opens the TradingView chart modal for this instrument. */
  onSelect?: () => void;
}) {
  const hasPrice = quote.price !== null;
  const changePercent = quote.changePercent ?? 0;
  const isPositive = hasPrice && changePercent > 0;
  const isNegative = hasPrice && changePercent < 0;

  const colorClass = isPositive
    ? "text-emerald-400"
    : isNegative
      ? "text-red-400"
      : "text-zinc-500";

  // The sparkline's color is derived from its OWN first-to-last slope, not
  // from changePercent — this guarantees the line's color always agrees
  // with its own visible shape. Deriving it from changePercent instead can
  // still disagree near a zero crossing (e.g. a symbol up 0.03% on the day
  // whose last few ticks happen to dip), since the sparkline's anchor point
  // is fixed at first fetch while changePercent keeps recomputing live.
  const sparklineTrend =
    quote.sparkline.length > 1 ? quote.sparkline[quote.sparkline.length - 1] - quote.sparkline[0] : 0;
  const sparklineColor =
    sparklineTrend > 0 ? COLOR_POSITIVE : sparklineTrend < 0 ? COLOR_NEGATIVE : COLOR_NEUTRAL;

  // Flash the row briefly on a live price tick — the one detail that reads
  // as "this is actually streaming" rather than a static mock.
  const previousPrice = useRef<number | null>(quote.price);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    const prev = previousPrice.current;
    if (quote.price !== null && prev !== null && quote.price !== prev) {
      setFlash(quote.price > prev ? "up" : "down");
      const id = setTimeout(() => setFlash(null), FLASH_MS);
      previousPrice.current = quote.price;
      return () => clearTimeout(id);
    }
    previousPrice.current = quote.price;
  }, [quote.price]);

  return (
    <div
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      className={`flex items-center justify-between gap-3 border-b border-zinc-800/60 -mx-3 px-3 py-1.5 last:border-b-0 transition-colors duration-700 ${
        onSelect ? "cursor-pointer hover:bg-zinc-800/40" : ""
      } ${
        flash === "up"
          ? "bg-emerald-500/10"
          : flash === "down"
            ? "bg-red-500/10"
            : "bg-transparent"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm leading-tight text-zinc-200">{quote.label}</span>
          {badge ? (
            <span className="shrink-0 rounded-[3px] border border-zinc-700 px-1 py-px font-mono text-[10px] font-medium leading-none tracking-wide text-zinc-500">
              {etfBadgeMatch(badge) ? (
                <>
                  {etfBadgeMatch(badge)!.ticker} <span className="font-bold">ETF</span>
                </>
              ) : (
                badge
              )}
            </span>
          ) : null}
        </div>
        {quote.status === "unavailable" ? (
          <p className="text-[11px] text-zinc-600">data unavailable</p>
        ) : gateStatus === "CLOSED" ? (
          <p className="text-[11px] text-zinc-600">
            Market closed
            {quote.lastUpdated ? ` · as of ${formatTimestamp(quote.lastUpdated)}` : ""}
          </p>
        ) : null}
      </div>

      <Sparkline values={quote.sparkline} color={sparklineColor} />

      <div className="flex w-[118px] shrink-0 flex-col items-end font-mono tabular-nums">
        <span className="text-sm text-zinc-100">
          {hasPrice ? formatPrice(quote.price as number, format) : "—"}
        </span>
        <span className={`flex items-center gap-1 text-xs ${hasPrice ? colorClass : "text-zinc-600"}`}>
          {hasPrice ? (
            <>
              <span aria-hidden className="text-[9px] leading-none">
                {isPositive ? "▲" : isNegative ? "▼" : "▬"}
              </span>
              {formatChangeLine(quote.change ?? 0, changePercent, format)}
            </>
          ) : (
            "—"
          )}
        </span>
      </div>
    </div>
  );
}
