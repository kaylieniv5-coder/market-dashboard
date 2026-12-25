import type { JournalEntry } from "@/lib/journal/types";
import { ASSET_CLASS_LABELS, ASSET_CLASS_ORDER } from "@/lib/instruments";

export function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  const narrativeByClass: Record<(typeof ASSET_CLASS_ORDER)[number], string> = {
    equities: entry.equities,
    fixedIncome: entry.fixedIncome,
    commodities: entry.commodities,
    currencies: entry.currencies,
    crypto: entry.crypto,
  };

  return (
    <div className="flex flex-col gap-5 px-3 py-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ASSET_CLASS_ORDER.map((assetClass) => (
          <div key={assetClass} className="flex flex-col gap-1">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              <span className="h-1 w-1 shrink-0 bg-amber-500" aria-hidden />
              {ASSET_CLASS_LABELS[assetClass]}
            </span>
            <p className="text-xs leading-relaxed text-zinc-300">{narrativeByClass[assetClass]}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1 border-t border-zinc-800/60 pt-4">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Market Summary
        </span>
        <p className="font-serif text-sm leading-relaxed text-zinc-200">{entry.marketSummary}</p>
      </div>

      {entry.themes.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.themes.map((theme) => (
            <span
              key={theme}
              className="border border-zinc-700 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tracking-wide text-zinc-400"
            >
              {theme}
            </span>
          ))}
        </div>
      ) : null}

      {entry.topNews.length > 0 ? (
        <div className="flex flex-col gap-1.5 border-t border-zinc-800/60 pt-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Top News
          </span>
          <ol className="flex flex-col gap-1.5">
            {entry.topNews.map((item, index) => (
              <li key={item.url} className="flex items-baseline gap-2 text-xs">
                <span className="shrink-0 font-mono text-[10px] text-amber-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-300 hover:text-amber-400"
                  >
                    {item.title}
                  </a>
                  <span className="ml-1.5 font-mono text-[10px] text-zinc-600">{item.source}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="flex flex-col gap-1 border-l-2 border-amber-500 pl-3">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500">
          Key Takeaway
        </span>
        <p className="font-serif text-sm italic leading-relaxed text-zinc-200">
          <span className="mr-0.5 text-amber-500">&ldquo;</span>
          {entry.interviewTakeaway}
          <span className="text-amber-500">&rdquo;</span>
        </p>
      </div>
    </div>
  );
}
