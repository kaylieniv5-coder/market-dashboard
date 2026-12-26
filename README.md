# Market Dashboard

A live, cross-asset market monitor with a daily AI-written market journal, built to make following the markets a daily habit. It's useful for anyone learning how markets work, including students preparing for Wall Street roles.

**Live site:** https://market-dashboard-uyxi.vercel.app

## Features

- **Live quotes across five asset classes:** equities (S&P 500, Nasdaq, Dow, Russell 2000), rates (Treasury yields and the Fed Funds Rate), commodities (gold, WTI crude), FX majors, and crypto. Each group refreshes on its own schedule, equities, oil, gold and currencies only poll while their markets are open, and polling pauses when the tab is in the background.
- **Interactive charts:** click any quote to open a TradingView chart.
- **Market News tab:** headlines from CNBC, MarketWatch, Yahoo Finance and CoinDesk, sorted by asset class. Headlines link out to the original articles. Nothing is republished.
- **Market Journal tab:** a daily write-up of what moved in each asset class and why. Details below.

## About the Market Journal

Every day, the journal sends that day's market data and headlines to Claude (Anthropic's AI model). Claude writes a short summary for each asset class, the day's main themes, and one key takeaway. Entries are saved, so past days stay browsable by week.

**What you might see:** if today's entry hasn't been written yet, the page shows the most recent saved entry with a note giving its date. **This is intentional, not a bug.** Each entry is a paid API call, and the project runs on a fixed monthly budget, so I designed the feature to stay cheap and to degrade gracefully:

- **One generation per day, no matter how many people visit.** The first request each day creates the entry. Every later request is served from a cache and from Redis, so traffic never multiplies the cost.
- **No retry storms.** If generation fails (for example, the monthly spending cap is reached or the API returns an error), the app waits an hour before trying again instead of calling the API on every page view.
- **Always something to read.** Visitors see the latest saved entry instead of an error or an empty page.
- **Grounded links.** The journal can only link to headlines the app actually fetched. Any URL the model makes up is filtered out.

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Market data:** Finnhub, Twelve Data, FRED, CoinGecko
- **News:** RSS feeds
- **AI:** Anthropic Claude API, with structured JSON output
- **Storage:** Upstash Redis (journal history and the once-per-day guarantee)
- **Charts:** TradingView widgets
- **Hosting:** Vercel

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Create a `.env.local` file with your own keys (it's gitignored, so keys never get committed):

```
FINNHUB_API_KEY=
TWELVE_DATA_API_KEY=
FRED_API_KEY=
ANTHROPIC_API_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Crypto quotes work without any key. Without `ANTHROPIC_API_KEY` or the Upstash keys, the rest of the dashboard still runs and the journal shows as unavailable.
