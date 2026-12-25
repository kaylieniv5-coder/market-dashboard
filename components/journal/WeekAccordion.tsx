"use client";

import { useState } from "react";
import type { JournalWeek } from "@/lib/journal/dateGrouping";
import { formatFullDate, isCurrentWeek } from "@/lib/journal/dateGrouping";
import { JournalEntryCard } from "./JournalEntryCard";

export function WeekAccordion({ weeks }: { weeks: JournalWeek[] }) {
  const [openWeeks, setOpenWeeks] = useState<Set<string>>(
    () => new Set(weeks.filter((w) => isCurrentWeek(w.weekStart)).map((w) => w.weekStart))
  );
  const [openDays, setOpenDays] = useState<Set<string>>(new Set());

  if (weeks.length === 0) return null;

  const toggleWeek = (weekStart: string) => {
    setOpenWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekStart)) next.delete(weekStart);
      else next.add(weekStart);
      return next;
    });
  };

  const toggleDay = (date: string) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-2 border-t border-zinc-800/60 px-3 py-3">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Archive</span>
      <div className="flex flex-col gap-1.5">
        {weeks.map((week) => {
          const weekOpen = openWeeks.has(week.weekStart);
          return (
            <div key={week.weekStart} className="border border-zinc-800">
              <button
                type="button"
                onClick={() => toggleWeek(week.weekStart)}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-left transition-colors hover:bg-zinc-800/40"
              >
                <span className="font-serif text-sm font-semibold text-zinc-200">{week.label}</span>
                <span className="font-mono text-[10px] text-zinc-600">
                  {week.entries.length} {week.entries.length === 1 ? "entry" : "entries"} {weekOpen ? "▲" : "▼"}
                </span>
              </button>

              {weekOpen ? (
                <div className="flex flex-col border-t border-zinc-800/60">
                  {week.entries.map((entry) => {
                    const dayOpen = openDays.has(entry.date);
                    return (
                      <div key={entry.date} className="border-b border-zinc-800/40 last:border-b-0">
                        <button
                          type="button"
                          onClick={() => toggleDay(entry.date)}
                          className="flex w-full items-start justify-between gap-3 px-2.5 py-1.5 text-left transition-colors hover:bg-zinc-800/30"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block font-serif text-sm font-semibold italic text-zinc-300">
                              {formatFullDate(entry.date)}
                            </span>
                            {!dayOpen ? (
                              <p className="mt-0.5 truncate text-xs text-zinc-400">{entry.marketSummary}</p>
                            ) : null}
                          </span>
                          <span className="mt-1 shrink-0 font-mono text-[10px] text-zinc-600">
                            {dayOpen ? "▲" : "▼"}
                          </span>
                        </button>
                        {dayOpen ? <JournalEntryCard entry={entry} /> : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
