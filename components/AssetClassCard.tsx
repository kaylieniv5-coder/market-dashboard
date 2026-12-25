import type { Instrument, MarketStatusByGroup, Quote } from "@/lib/quotes/types";
import { QuoteRow } from "./QuoteRow";

export function AssetClassCard({
  title,
  quotes,
  marketStatus,
  instrumentFormat,
  badgeFor,
  onSelectQuote,
}: {
  title: string;
  quotes: Quote[];
  marketStatus?: MarketStatusByGroup;
  instrumentFormat: (symbol: string) => Instrument["format"];
  badgeFor?: (symbol: string) => string | undefined;
  onSelectQuote?: (quote: Quote) => void;
}) {
  return (
    <section className="flex flex-col rounded-sm border border-zinc-800 bg-zinc-900">
      <header className="border-b border-zinc-800 bg-black/20 px-3 py-1.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {title}
        </h2>
      </header>
      <div className="flex flex-col px-3">
        {quotes.length === 0 ? (
          <p className="py-4 text-xs text-zinc-600">Loading…</p>
        ) : (
          quotes.map((quote) => (
            <QuoteRow
              key={quote.symbol}
              quote={quote}
              format={instrumentFormat(quote.symbol)}
              badge={badgeFor?.(quote.symbol)}
              gateStatus={marketStatus?.[quote.pollGroup]}
              onSelect={onSelectQuote ? () => onSelectQuote(quote) : undefined}
            />
          ))
        )}
      </div>
    </section>
  );
}
