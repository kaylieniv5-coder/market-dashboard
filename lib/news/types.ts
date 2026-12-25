import type { AssetClass } from "../quotes/types";

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  assetClass: AssetClass | "general";
  publishedAt: string;
  summary: string | null;
}
