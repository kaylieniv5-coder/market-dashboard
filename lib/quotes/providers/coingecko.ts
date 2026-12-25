import type { Instrument } from "../types";
import type { RawQuoteMap } from "./types";

/**
 * Crypto quotes via CoinGecko's free public API — no API key required.
 * Server-side only; never imported from a client component.
 */
export async function fetchCoinGeckoQuotes(
  instruments: Instrument[]
): Promise<RawQuoteMap> {
  const result: RawQuoteMap = new Map();
  if (instruments.length === 0) return result;

  const ids = instruments.map((i) => i.providerSymbol).join(",");
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(
    ids
  )}&vs_currencies=usd&include_24hr_change=true`;

  let data: Record<string, { usd: number; usd_24h_change: number }>;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`CoinGecko responded ${res.status}`);
    data = await res.json();
  } catch (err) {
    console.error("[coingecko] fetch failed:", err);
    return result;
  }

  for (const instrument of instruments) {
    const entry = data[instrument.providerSymbol];
    if (!entry || typeof entry.usd !== "number") continue;

    const price = entry.usd;
    const changePercent = entry.usd_24h_change ?? 0;
    const change = (price * changePercent) / 100;

    result.set(instrument.symbol, { price, change, changePercent });
  }

  return result;
}
