import { NEWS_SOURCES } from "./sources";
import { fetchAllSources } from "./rss";
import { isStale, markRefreshed, getStore } from "./cache";
import type { NewsItem } from "./types";
import type { AssetClass } from "../quotes/types";

async function refreshIfStale(): Promise<void> {
  if (!isStale()) return;
  const items = await fetchAllSources(NEWS_SOURCES);
  const deduped = Array.from(new Map(items.map((item) => [item.id, item])).values()).sort(
    (a, b) => (a.publishedAt < b.publishedAt ? 1 : -1)
  );
  markRefreshed(deduped);
}

export async function getNews(options?: { assetClass?: AssetClass | "general" }): Promise<NewsItem[]> {
  await refreshIfStale();
  const items = getStore();
  if (!options?.assetClass) return items;
  return items.filter((item) => item.assetClass === options.assetClass);
}
