import { NextResponse } from "next/server";
import { getJournal, type JournalResult } from "@/lib/journal/getJournal";

// GET /api/journal — today's Market Journal entry, generated once daily
// (hard rule — see lib/journal/cache.ts) and served from cache thereafter.
// If today's can't be generated, returns the latest saved entry with
// isFallback: true so the page can label it instead of showing an error.
export async function GET() {
  let result: JournalResult;
  try {
    result = await getJournal();
  } catch (err) {
    // Store unreachable (bad Upstash URL, network down). Degrade to "not
    // available" rather than a bodyless 500; getJournal throws before
    // generating, so this never triggers an unpersisted Claude call.
    console.error("[api/journal] failed:", err);
    return NextResponse.json(
      { entry: null, isFallback: false },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Today's entry is stable for the day; a missing or fallback entry gets a
  // short cache so today's shows up soon after it's generated.
  const cacheControl =
    result.entry && !result.isFallback
      ? "public, max-age=0, s-maxage=3600, stale-while-revalidate=300"
      : "public, max-age=0, s-maxage=300, stale-while-revalidate=60";

  return NextResponse.json(result, { headers: { "Cache-Control": cacheControl } });
}
