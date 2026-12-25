import { XMLParser } from "fast-xml-parser";
import type { NewsSource } from "./sources";
import type { NewsItem } from "./types";
import { classifyHeadline } from "./classify";

// htmlEntities: true — RSS titles commonly carry numeric/named entities
// (&#x2019;, &mdash;, ...) beyond the 5 bare XML entities the default
// decodes; without it those render as literal escape codes in the UI.
const parser = new XMLParser({ ignoreAttributes: true, htmlEntities: true });

interface RawRssItem {
  title?: string;
  link?: string;
  pubDate?: string;
  guid?: string | { "#text"?: string };
}

function textOf(value: string | { "#text"?: string } | undefined): string {
  if (typeof value === "string") return value;
  return value?.["#text"] ?? "";
}

async function fetchSource(source: NewsSource): Promise<NewsItem[]> {
  const res = await fetch(source.feedUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; MarketDashboard/1.0)" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${source.name} responded ${res.status}`);

  const xml = await res.text();
  const parsed = parser.parse(xml);
  const rawItems: RawRssItem[] = parsed?.rss?.channel?.item ?? [];
  const items = Array.isArray(rawItems) ? rawItems : [rawItems];

  return items
    .filter((item) => item.title && item.link)
    .map((item) => {
      const title = String(item.title).trim();
      const link = String(item.link).trim();
      const publishedAt = item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString();
      return {
        id: textOf(item.guid) || link,
        title,
        source: source.name,
        url: link,
        assetClass: classifyHeadline(title),
        publishedAt,
        summary: null,
      };
    });
}

/**
 * One try/catch per source — a dead or slow feed drops out of the result
 * silently rather than sinking the whole batch (same resilience pattern as
 * the quotes providers).
 */
export async function fetchAllSources(sources: NewsSource[]): Promise<NewsItem[]> {
  const results = await Promise.all(
    sources.map(async (source) => {
      try {
        return await fetchSource(source);
      } catch (err) {
        console.error(`[news:${source.name}] fetch failed:`, err);
        return [];
      }
    })
  );
  return results.flat();
}
