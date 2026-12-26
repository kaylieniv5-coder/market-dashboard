import { formatTimestamp } from "@/lib/format";
import type { MarketStatusByGroup } from "@/lib/quotes/types";

function StatusBadge({ label, status }: { label: string; status: "OPEN" | "CLOSED" | undefined }) {
  if (!status) return null;
  return (
    <span
      title={`${label} ${status === "OPEN" ? "market open" : "market closed"}`}
      className={`rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        status === "OPEN"
          ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
          : "border-zinc-700 bg-zinc-800/60 text-zinc-500"
      }`}
    >
      {label} {status}
    </span>
  );
}

export function DashboardHeader({
  marketStatus,
  lastUpdated,
}: {
  marketStatus: MarketStatusByGroup;
  lastUpdated: string | null;
}) {
  const timestamp = (
    <div className="flex items-center justify-end gap-2">
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
      </span>
      <p className="whitespace-nowrap font-mono text-xs tabular-nums text-zinc-500">
        {lastUpdated ? `Last updated ${formatTimestamp(lastUpdated)}` : "Loading…"}
      </p>
    </div>
  );

  return (
    <>
      <div className="h-[2px] bg-amber-500/80" />
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-zinc-800 bg-zinc-950 px-4 py-3 sm:px-6">
        {/* Invisible twin of the timestamp column — forces the two flanking
            grid tracks to the same width so the title lands at true center
            instead of drifting toward whichever side has less content. */}
        <div aria-hidden className="invisible">
          {timestamp}
        </div>
        <div className="flex items-center justify-center gap-3">
          <span className="h-4 w-[3px] shrink-0 bg-amber-500" aria-hidden />
          <h1 className="whitespace-nowrap text-base font-bold uppercase tracking-wide text-zinc-100">
            Market Dashboard
          </h1>
          {/* Two distinct gates a viewer cares about at a glance. No third
              badge for oilEquityHours — it always mirrors `equities` (same
              gate function), so a second identical pill would just confuse. */}
          <StatusBadge label="NYSE" status={marketStatus.equities} />
          <StatusBadge label="Commodities" status={marketStatus.goldSession} />
          <StatusBadge label="FX" status={marketStatus.fx} />
        </div>
        {timestamp}
      </header>
    </>
  );
}
