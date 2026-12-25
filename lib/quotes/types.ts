export type AssetClass =
  | "equities"
  | "fixedIncome"
  | "commodities"
  | "currencies"
  | "crypto";

export type QuoteProvider = "coingecko" | "twelveData" | "fred" | "finnhub";

/**
 * Scheduling/gating axis, orthogonal to assetClass (which drives layout)
 * and provider (which drives the upstream API). Finer-grained than
 * assetClass because fixedIncome splits into two cadences (treasury yields
 * vs. Fed Funds Rate) and commodities splits into two gates (Gold's futures
 * session vs. WTI's NYSE-hours-only ETF proxy).
 */
export type PollGroup =
  | "crypto"
  | "fx"
  | "equities"
  | "goldSession"
  | "oilEquityHours"
  | "treasuryYields"
  | "fedFunds";

/** Market-hours/session status per gated poll group. Ungated groups (crypto, fx, treasuryYields, fedFunds) never appear here. */
export type MarketStatusByGroup = Partial<Record<PollGroup, "OPEN" | "CLOSED">>;

export interface Instrument {
  symbol: string;
  label: string;
  assetClass: AssetClass;
  tier: "headline";
  tradingViewSymbol: string;
  provider: QuoteProvider;
  /** Symbol as understood by the upstream provider's API. */
  providerSymbol: string;
  /** How to render the price: index points, currency, yield %, or crypto USD. */
  /** "micro" is for sub-$1 assets (e.g. DOGE) where 2 decimals rounds away the price. */
  format: "index" | "price" | "yield" | "fx" | "micro";
  pollGroup: PollGroup;
}

export interface Quote {
  symbol: string;
  label: string;
  assetClass: AssetClass;
  tier: "headline";
  tradingViewSymbol: string;
  pollGroup: PollGroup;
  /** null only when no successful fetch has ever landed for this symbol. */
  price: number | null;
  change: number | null;
  changePercent: number | null;
  sparkline: number[];
  lastUpdated: string | null;
  /** "ok" when this cycle's fetch succeeded, "unavailable" when serving stale/no data. */
  status: "ok" | "unavailable";
}

export interface QuotesResponse {
  marketStatus: MarketStatusByGroup;
  lastUpdated: string;
  quotes: Quote[];
}
