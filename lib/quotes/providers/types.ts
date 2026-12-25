export interface RawQuote {
  price: number;
  change: number;
  changePercent: number;
}

/** Keyed by our internal instrument `symbol`, not the provider's own symbol. */
export type RawQuoteMap = Map<string, RawQuote>;
