import { NextResponse } from "next/server";
import { getQuotes } from "@/lib/quotes/getQuotes";
import { POLL_GROUP_CONFIG, POLL_GROUP_ORDER } from "@/lib/quotes/pollGroups";
import type { PollGroup } from "@/lib/quotes/types";

// GET /api/quotes — optionally filtered by ?pollGroups=a,b,c (comma-separated
// PollGroup values). Unknown values are dropped; an absent/empty/all-unknown
// param falls back to every instrument (back-compat with a bare GET).
// Each pollGroup has its own cadence/gate (see lib/quotes/pollGroups.ts) —
// all provider calls (Twelve Data, FRED, CoinGecko, Finnhub) happen here,
// server-side; API keys never reach the browser.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("pollGroups");
  const requested = raw
    ?.split(",")
    .map((s) => s.trim())
    .filter((s): s is PollGroup => POLL_GROUP_ORDER.includes(s as PollGroup));
  const pollGroups = requested && requested.length > 0 ? requested : undefined;

  const data = await getQuotes({ pollGroups });

  const groupsForCacheHeader = pollGroups ?? POLL_GROUP_ORDER;
  const sMaxAge = Math.round(
    Math.min(...groupsForCacheHeader.map((g) => POLL_GROUP_CONFIG[g].intervalMs)) / 1000
  );

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": `public, max-age=0, s-maxage=${sMaxAge}, stale-while-revalidate=30`,
    },
  });
}
