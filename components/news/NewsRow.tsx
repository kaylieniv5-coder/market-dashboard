import type { NewsItem } from "@/lib/news/types";
import { ASSET_CLASS_LABELS } from "@/lib/instruments";
import { formatRelativeTime } from "@/lib/format";

// Title + source + link only — never article text, per the hard rule
// (CLAUDE.md: "Never reproduce article text — link out only").
export function NewsRow({ item, showBadge }: { item: NewsItem; showBadge?: boolean }) {
  const badgeLabel = item.assetClass === "general" ? "General" : ASSET_CLASS_LABELS[item.assetClass];

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="-mx-3 flex items-baseline justify-between gap-3 border-b border-zinc-800/60 px-3 py-2 last:border-b-0 transition-colors hover:bg-zinc-800/40"
    >
      <span className="min-w-0 flex-1 text-sm leading-snug text-zinc-300">
        {item.title}
        {showBadge ? (
          <span className="ml-1.5 rounded-[3px] border border-zinc-700 px-1 py-px align-middle font-mono text-[9px] font-medium uppercase leading-none tracking-wide text-zinc-500">
            {badgeLabel}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 whitespace-nowrap font-mono text-[10px] tabular-nums text-zinc-600">
        {item.source} · {formatRelativeTime(item.publishedAt)}
      </span>
    </a>
  );
}
