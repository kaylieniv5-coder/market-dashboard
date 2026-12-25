import Anthropic from "@anthropic-ai/sdk";
import type { Quote } from "../quotes/types";
import type { NewsItem } from "../news/types";
import { buildJournalPrompt } from "./buildPrompt";
import type { JournalEntry } from "./types";

const JOURNAL_SCHEMA = {
  type: "object",
  properties: {
    equities: { type: "string", description: "What moved in equities today and why, 1-3 sentences." },
    fixedIncome: { type: "string", description: "What moved in fixed income today and why, 1-3 sentences." },
    commodities: { type: "string", description: "What moved in commodities today and why, 1-3 sentences." },
    currencies: { type: "string", description: "What moved in currencies today and why, 1-3 sentences." },
    crypto: { type: "string", description: "What moved in crypto today and why, 1-3 sentences." },
    marketSummary: { type: "string", description: "Short synthesis connecting moves across all five asset classes." },
    themes: {
      type: "array",
      items: { type: "string" },
      description: "2-4 cross-cutting drivers (inflation, Fed expectations, growth, tariffs, geopolitics, earnings, risk sentiment).",
    },
    topNews: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: { type: "string" },
          source: { type: "string" },
        },
        required: ["title", "url", "source"],
        additionalProperties: false,
      },
      description: "The most important headlines from the provided list, verbatim title/url/source — do not invent items.",
    },
    interviewTakeaway: { type: "string", description: "One concise, ready-to-discuss market development for today." },
  },
  required: [
    "equities",
    "fixedIncome",
    "commodities",
    "currencies",
    "crypto",
    "marketSummary",
    "themes",
    "topNews",
    "interviewTakeaway",
  ],
  additionalProperties: false,
} as const;

type GeneratedJournal = Omit<JournalEntry, "date">;

export async function generateJournal(quotes: Quote[], news: NewsItem[]): Promise<GeneratedJournal | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn("[journal] ANTHROPIC_API_KEY not set — skipping generation");
    return null;
  }

  const { system, user } = buildJournalPrompt(quotes, news);
  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 8192,
      system,
      output_config: { format: { type: "json_schema", schema: JOURNAL_SCHEMA } },
      messages: [{ role: "user", content: user }],
    });

    if (response.stop_reason === "refusal") {
      console.error("[journal] generation refused by safety classifiers");
      return null;
    }

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") return null;

    const parsed = JSON.parse(textBlock.text) as GeneratedJournal;

    // Never link out to a URL the model invented — keep topNews grounded to
    // headlines we actually fetched (hard rule: link out only, never fabricate).
    const knownUrls = new Set(news.map((item) => item.url));
    parsed.topNews = parsed.topNews.filter((item) => knownUrls.has(item.url));

    return parsed;
  } catch (err) {
    console.error("[journal] generation failed:", err);
    return null;
  }
}
