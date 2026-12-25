import type { Quote } from "../quotes/types";
import type { NewsItem } from "../news/types";
import { ASSET_CLASS_LABELS, ASSET_CLASS_ORDER } from "../instruments";

const SYSTEM_PROMPT = `You are a markets analyst writing the daily "Market Journal" entry for a cross-asset market dashboard. Readers follow the markets daily and range from people just learning how markets work to those preparing for careers in finance.

Ground every claim in the data and headlines provided below — never invent a price move, a news event, or a causal explanation that isn't stated. Frame themes as "what the day's news attributed the move to," not as your own independent market judgment; if the news doesn't explain a move, say the move is unexplained rather than speculating.

Write in plain, clear English that someone could easily explain out loud to another person. No article text is ever reproduced verbatim from headlines; write original sentences.`;

function formatQuotesByClass(quotes: Quote[]): string {
  return ASSET_CLASS_ORDER.map((assetClass) => {
    const rows = quotes
      .filter((q) => q.assetClass === assetClass && q.price !== null)
      .map((q) => `  - ${q.label}: ${q.price} (${q.changePercent && q.changePercent > 0 ? "+" : ""}${q.changePercent?.toFixed(2)}%)`)
      .join("\n");
    return `${ASSET_CLASS_LABELS[assetClass]}:\n${rows || "  (no data available)"}`;
  }).join("\n\n");
}

function formatNews(news: NewsItem[]): string {
  if (news.length === 0) return "(no headlines available today)";
  return news
    .slice(0, 25)
    // URL must be included: generateJournal drops any topNews link not in
    // this list, so without it every topNews item was filtered out.
    .map((item) => `  - [${item.source}] ${item.title} (${item.assetClass}) ${item.url}`)
    .join("\n");
}

export function buildJournalPrompt(quotes: Quote[], news: NewsItem[]): { system: string; user: string } {
  const user = `Today's market data:\n\n${formatQuotesByClass(quotes)}\n\nToday's headlines:\n${formatNews(
    news
  )}\n\nWrite today's Market Journal entry.`;

  return { system: SYSTEM_PROMPT, user };
}
