import { NextResponse } from "next/server";
import { pingStore } from "@/lib/journal/store";

// GET /api/keepalive: called once a day by a Vercel Cron Job (vercel.json)
// so the free Upstash database always sees activity and is never archived
// for inactivity. Read-only: it never generates a journal entry or calls
// Claude, so it costs nothing.
//
// Vercel sends `Authorization: Bearer $CRON_SECRET` on cron requests when a
// CRON_SECRET env var is set. When it's set, anyone else gets a 401, so the
// endpoint can't be spammed to burn Redis's free monthly command quota.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const entries = await pingStore();
    return NextResponse.json(
      { ok: true, storeConfigured: entries !== null, entries },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/keepalive] store ping failed:", err);
    return NextResponse.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
