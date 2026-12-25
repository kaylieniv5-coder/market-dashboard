import type { AssetClass } from "../quotes/types";

// Ordered — first matching class wins, so more specific keyword sets should
// come before broad ones. Acceptable-imperfect per OUTLINE.md's v1 note.
const KEYWORDS: { assetClass: AssetClass; patterns: RegExp[] }[] = [
  {
    assetClass: "crypto",
    patterns: [/\bbitcoin\b/i, /\bbtc\b/i, /\bethereum\b/i, /\beth\b/i, /\bcrypto/i, /\bsolana\b/i, /\bxrp\b/i, /\bdogecoin\b/i, /\bcardano\b/i, /\bstablecoin/i],
  },
  {
    assetClass: "fixedIncome",
    patterns: [/\btreasur(y|ies)\b/i, /\byield/i, /\bfed(eral reserve)?\b/i, /\brate cut/i, /\brate hike/i, /\binterest rate/i, /\bbond market\b/i, /\bfomc\b/i, /\bpowell\b/i],
  },
  {
    assetClass: "commodities",
    patterns: [/\bgold\b/i, /\bwti\b/i, /\bcrude oil\b/i, /\boil price/i, /\bopec\b/i, /\bsilver\b/i, /\bcommodit(y|ies)\b/i],
  },
  {
    assetClass: "currencies",
    patterns: [/\bdollar\b/i, /\beuro\b/i, /\byen\b/i, /\bforex\b/i, /\bcurrency\b/i, /\bexchange rate/i, /\bfx market\b/i],
  },
  {
    assetClass: "equities",
    patterns: [/\bs&p ?500\b/i, /\bnasdaq\b/i, /\bdow jones\b/i, /\bstock(s)?\b/i, /\bearnings\b/i, /\bshares\b/i, /\bequit(y|ies)\b/i, /\bipo\b/i],
  },
];

export function classifyHeadline(title: string): AssetClass | "general" {
  for (const { assetClass, patterns } of KEYWORDS) {
    if (patterns.some((pattern) => pattern.test(title))) return assetClass;
  }
  return "general";
}
