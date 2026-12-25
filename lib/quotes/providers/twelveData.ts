import type { Instrument } from "../types";
import type { RawQuoteMap } from "./types";

interface TwelveDataQuote {
  symbol?: string;
  close?: string;
  change?: string;
  percent_change?: string;
  code?: number;
  message?: string;
}

/**
 * A single retry on 429 with a short delay. Gold and FX now poll on
 * independent cadences (see pollGroups.ts) rather than sharing one batched
 * request, which raises the chance of a transient rate-limit hit under
 * bursty conditions (multiple tabs, dev-mode remounts, a cold process
 * catching up on several groups at once) — worth a retry since the free
 * tier's window is only 1 minute wide.
 */
const RATE_LIMIT_BACKOFFS_MS = [1500, 4000];

async function fetchWithRateLimitRetry(
  url: string
): Promise<Record<string, TwelveDataQuote> | TwelveDataQuote> {
  for (let attempt = 0; attempt <= RATE_LIMIT_BACKOFFS_MS.length; attempt++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (res.ok) return res.json();
    if (res.status === 429 && attempt < RATE_LIMIT_BACKOFFS_MS.length) {
      const retryAfterSec = Number(res.headers.get("retry-after"));
      const delay = Number.isFinite(retryAfterSec) && retryAfterSec > 0
        ? retryAfterSec * 1000
        : RATE_LIMIT_BACKOFFS_MS[attempt];
      await new Promise((resolve) => setTimeout(resolve, delay));
      continue;
    }
    throw new Error(`Twelve Data responded ${res.status}`);
  }
  throw new Error("Twelve Data responded 429 (retries exhausted)");
}

/**
 * Equities/commodities/FX quotes via Twelve Data's free tier.
 * Requires TWELVE_DATA_API_KEY (server env var only — never sent to the browser).
 * Batches every symbol sharing a pollGroup into a single request to stay
 * well inside the free-tier rate limit (8 req/min, 800/day).
 */
export async function fetchTwelveDataQuotes(
  instruments: Instrument[]
): Promise<RawQuoteMap> {
  const result: RawQuoteMap = new Map();
  if (instruments.length === 0) return result;

  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    console.warn("[twelveData] TWELVE_DATA_API_KEY not set — skipping fetch");
    return result;
  }

  const providerToSymbol = new Map(
    instruments.map((i) => [i.providerSymbol, i.symbol])
  );
  const symbolParam = instruments.map((i) => i.providerSymbol).join(",");
  const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(
    symbolParam
  )}&apikey=${apiKey}`;

  let data: Record<string, TwelveDataQuote> | TwelveDataQuote;
  try {
    data = await fetchWithRateLimitRetry(url);
  } catch (err) {
    console.error("[twelveData] fetch failed:", err);
    return result;
  }

  // A single-symbol request returns a flat object; multi-symbol returns one
  // keyed by symbol. Normalize to a list of quote entries either way.
  const entries: TwelveDataQuote[] =
    instruments.length === 1
      ? [data as TwelveDataQuote]
      : Object.values(data as Record<string, TwelveDataQuote>);

  for (const entry of entries) {
    if (!entry || entry.code || !entry.symbol) continue;
    const symbol = providerToSymbol.get(entry.symbol);
    if (!symbol) continue;

    const price = Number(entry.close);
    const change = Number(entry.change);
    const changePercent = Number(entry.percent_change);
    if (!Number.isFinite(price)) continue;

    result.set(symbol, {
      price,
      change: Number.isFinite(change) ? change : 0,
      changePercent: Number.isFinite(changePercent) ? changePercent : 0,
    });
  }

  return result;
}
