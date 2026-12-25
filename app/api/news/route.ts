import { NextResponse } from "next/server";
import { getNews } from "@/lib/news/getNews";
import { NEWS_REFRESH_INTERVAL_MS } from "@/lib/news/cache";
import type { AssetClass } from "@/lib/quotes/types";

const VALID_ASSET_CLASSES: (AssetClass | "general")[] = [
  "equities",
  "fixedIncome",
  "commodities",
  "currencies",
  "crypto",
  "general",
];

// GET /api/news — today's headlines, RSS-sourced and keyword-classified.
// Optional ?assetClass= filter. Refresh cadence is fixed at 3h (hard rule,
// see lib/news/cache.ts) — this route just serves whatever's cached.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("assetClass");
  const assetClass = VALID_ASSET_CLASSES.includes(raw as AssetClass | "general")
    ? (raw as AssetClass | "general")
    : undefined;

  const items = await getNews({ assetClass });

  return NextResponse.json(
    { items },
    {
      headers: {
        "Cache-Control": `public, max-age=0, s-maxage=${Math.round(
          NEWS_REFRESH_INTERVAL_MS / 1000
        )}, stale-while-revalidate=60`,
      },
    }
  );
}
