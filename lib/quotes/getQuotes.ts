import { INSTRUMENTS } from "../instruments";
import { fetchCoinGeckoQuotes } from "./providers/coingecko";
import { fetchTwelveDataQuotes } from "./providers/twelveData";
import { fetchFredQuotes } from "./providers/fred";
import { fetchFinnhubQuotes } from "./providers/finnhub";
import type { RawQuoteMap } from "./providers/types";
import {
  getEntry,
  hasRefreshed,
  isStale,
  markRefreshed,
  recordFailure,
  recordSuccess,
} from "./cache";
import { POLL_GROUP_CONFIG, POLL_GROUP_ORDER } from "./pollGroups";
import type { Instrument, MarketStatusByGroup, PollGroup, Quote, QuotesResponse } from "./types";

const PROVIDER_FETCHERS: Record<Instrument["provider"], (instruments: Instrument[]) => Promise<RawQuoteMap>> = {
  coingecko: fetchCoinGeckoQuotes,
  twelveData: fetchTwelveDataQuotes,
  fred: fetchFredQuotes,
  finnhub: fetchFinnhubQuotes,
};

// Each pollGroup maps to exactly one provider, so refreshing a group is a
// simple fetch-and-record — no cross-provider merge needed.
async function refreshPollGroup(pollGroup: PollGroup): Promise<void> {
  const instruments = INSTRUMENTS.filter((i) => i.pollGroup === pollGroup);
  if (instruments.length === 0) return;

  const fetcher = PROVIDER_FETCHERS[instruments[0].provider];
  const results = await fetcher(instruments);
  const nowIso = new Date().toISOString();

  for (const instrument of instruments) {
    const raw = results.get(instrument.symbol);
    if (raw) {
      recordSuccess(instrument.symbol, raw, nowIso);
    } else {
      recordFailure(instrument.symbol);
    }
  }

  markRefreshed(pollGroup);
}

export async function getQuotes(options?: { pollGroups?: PollGroup[] }): Promise<QuotesResponse> {
  const targetGroups =
    options?.pollGroups && options.pollGroups.length > 0 ? options.pollGroups : POLL_GROUP_ORDER;

  // A gated-closed group is never refreshed (and isStale/markRefreshed are
  // never touched for it) — so the instant the gate reopens, the next
  // request sees it as stale and refetches immediately rather than waiting
  // out a leftover interval. Exception: a group that has NEVER refreshed
  // (cold server start outside market hours) gets exactly one seed fetch
  // even while gated closed — otherwise it shows "unavailable" forever
  // instead of the last real price, until the market happens to reopen.
  const refreshes = targetGroups
    .filter((group) => {
      const gate = POLL_GROUP_CONFIG[group].gate;
      if (gate && gate() === "CLOSED") return !hasRefreshed(group);
      return isStale(group);
    })
    .map((group) => refreshPollGroup(group));
  await Promise.all(refreshes);

  const targetSet = new Set(targetGroups);
  const quotes: Quote[] = INSTRUMENTS.filter((instrument) => targetSet.has(instrument.pollGroup)).map(
    (instrument) => {
      const entry = getEntry(instrument.symbol);
      return {
        symbol: instrument.symbol,
        label: instrument.label,
        assetClass: instrument.assetClass,
        tier: instrument.tier,
        tradingViewSymbol: instrument.tradingViewSymbol,
        pollGroup: instrument.pollGroup,
        price: entry?.price ?? null,
        change: entry?.change ?? null,
        changePercent: entry?.changePercent ?? null,
        sparkline: entry?.sparkline ?? [],
        lastUpdated: entry?.lastUpdated ?? null,
        status: entry?.status ?? "unavailable",
      };
    }
  );

  // Computed for every gated group regardless of the requested filter — it's
  // a free Intl check, no network — so every response is self-describing.
  const marketStatus: MarketStatusByGroup = {};
  for (const group of POLL_GROUP_ORDER) {
    const gate = POLL_GROUP_CONFIG[group].gate;
    if (gate) marketStatus[group] = gate();
  }

  return {
    marketStatus,
    lastUpdated: new Date().toISOString(),
    quotes,
  };
}
