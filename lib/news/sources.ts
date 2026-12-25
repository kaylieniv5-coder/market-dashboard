export interface NewsSource {
  name: string;
  feedUrl: string;
}

// OUTLINE.md names CNBC/Reuters/MarketWatch/CoinDesk. Reuters retired its
// public RSS feeds in 2020 (every reuters.com/feeds.reuters.com URL tested
// during this build returned 401/timeout) — Yahoo Finance substitutes as a
// comparably broad, reputable market-news feed.
export const NEWS_SOURCES: NewsSource[] = [
  { name: "CNBC", feedUrl: "https://www.cnbc.com/id/100003114/device/rss/rss.html" },
  { name: "MarketWatch", feedUrl: "https://feeds.content.dowjones.io/public/rss/mw_topstories" },
  { name: "CoinDesk", feedUrl: "https://www.coindesk.com/arc/outboundfeeds/rss/" },
  { name: "Yahoo Finance", feedUrl: "https://finance.yahoo.com/news/rssindex" },
];
