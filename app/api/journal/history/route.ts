import { NextResponse } from "next/server";
import { listEntries } from "@/lib/journal/store";

// GET /api/journal/history — every persisted Journal entry, newest first.
// Returns an empty list (not an error) when no datastore is configured.
export async function GET() {
  let entries;
  try {
    entries = await listEntries();
  } catch (err) {
    console.error("[api/journal/history] failed:", err);
    return NextResponse.json(
      { entries: [] },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { entries },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=300" } }
  );
}
