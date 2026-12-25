import type { Instrument } from "../types";
import type { RawQuoteMap } from "./types";

interface FredObservation {
  date: string;
  value: string;
}

interface FredResponse {
  observations?: FredObservation[];
}

/**
 * Treasury yield quotes via the FRED API (free, requires an API key).
 * FRED has no multi-series quote endpoint, so each series is fetched
 * individually and in parallel. Yields are daily, not intraday, so
 * "change" here is versus the prior published business day.
 */
export async function fetchFredQuotes(
  instruments: Instrument[]
): Promise<RawQuoteMap> {
  const result: RawQuoteMap = new Map();
  if (instruments.length === 0) return result;

  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    console.warn("[fred] FRED_API_KEY not set — skipping fetch");
    return result;
  }

  await Promise.all(
    instruments.map(async (instrument) => {
      const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${encodeURIComponent(
        instrument.providerSymbol
      )}&api_key=${apiKey}&file_type=json&sort_order=desc&limit=5`;

      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error(`FRED responded ${res.status}`);
        const data: FredResponse = await res.json();

        const observations = (data.observations ?? []).filter(
          (o) => o.value !== "."
        );
        const latest = observations[0];
        const previous = observations[1];
        if (!latest) return;

        const price = Number(latest.value);
        if (!Number.isFinite(price)) return;

        const previousValue = previous ? Number(previous.value) : NaN;
        const change = Number.isFinite(previousValue) ? price - previousValue : 0;
        const changePercent =
          Number.isFinite(previousValue) && previousValue !== 0
            ? (change / previousValue) * 100
            : 0;

        result.set(instrument.symbol, { price, change, changePercent });
      } catch (err) {
        console.error(`[fred] fetch failed for ${instrument.providerSymbol}:`, err);
      }
    })
  );

  return result;
}
