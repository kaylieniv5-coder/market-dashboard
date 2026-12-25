import type { Instrument } from "../types";
import type { RawQuoteMap } from "./types";

interface FinnhubQuote {
  c?: number; // current price
  d?: number; // change
  dp?: number; // percent change
  error?: string;
}

/**
 * Plain US-listed stock/ETF quotes via Finnhub's free tier.
 * Used only for the ETF proxies (SPY/QQQ/DIA/USO) that stand in for
 * instruments (S&P 500, Nasdaq, Dow, WTI) whose real index/commodity data
 * needs a paid plan on every free-tier provider checked. Requires
 * FINNHUB_API_KEY. Finnhub's free quote endpoint has no multi-symbol batch
 * mode, so each symbol is a separate request, run in parallel.
 */
export async function fetchFinnhubQuotes(
  instruments: Instrument[]
): Promise<RawQuoteMap> {
  const result: RawQuoteMap = new Map();
  if (instruments.length === 0) return result;

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    console.warn("[finnhub] FINNHUB_API_KEY not set — skipping fetch");
    return result;
  }

  await Promise.all(
    instruments.map(async (instrument) => {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(
        instrument.providerSymbol
      )}&token=${apiKey}`;

      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error(`Finnhub responded ${res.status}`);
        const data: FinnhubQuote = await res.json();

        // Finnhub returns c:0 (and no error) for symbols it can't actually
        // price on the current plan — treat a zero price as no data.
        if (data.error || !data.c) return;

        result.set(instrument.symbol, {
          price: data.c,
          change: data.d ?? 0,
          changePercent: data.dp ?? 0,
        });
      } catch (err) {
        console.error(`[finnhub] fetch failed for ${instrument.providerSymbol}:`, err);
      }
    })
  );

  return result;
}
