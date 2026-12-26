import type { ReactNode } from "react";

// Set this to the public repo URL once it exists; the GitHub link is hidden
// until then so the live site never shows a dead link.
const GITHUB_URL: string | null = "https://github.com/kaylieniv5-coder/market-dashboard";

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      className="mx-4 mb-4 flex scroll-mt-4 flex-col rounded-sm border border-zinc-800 bg-zinc-900 sm:mx-6"
    >
      <header className="flex items-center gap-2 border-b border-zinc-800 bg-black/20 px-3 py-1.5">
        <span className="h-4 w-[3px] shrink-0 bg-amber-500" aria-hidden />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{title}</h2>
      </header>
      <div className="px-3 py-3 text-sm leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="border-b border-zinc-800/60 py-2.5 last:border-b-0">
      <span className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-100">{label}</span>
      <span className="mt-0.5 block text-sm text-zinc-400">{children}</span>
    </li>
  );
}

export default function About() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 pt-5">
      <div className="mx-4 mb-4 sm:mx-6">
        <div className="border-b-2 border-amber-500 pb-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-500">
            About This Project
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">Market Dashboard</h1>
        </div>
        <div className="h-px bg-zinc-800" />
      </div>

      <Section title="What It Is">
        <p>
          Market Dashboard brings live prices, charts, headlines and a daily written recap of equities,
          rates, commodities, currencies and crypto into one place. It&apos;s built to make following the
          markets a daily habit. That makes it useful for anyone learning how markets work, including
          students preparing for Wall Street roles.
        </p>
      </Section>

      <Section title="How It Works">
        <ul>
          <Item label="Live Quotes">
            Prices come from four data providers (Finnhub, Twelve Data, FRED and CoinGecko). Each asset
            class refreshes on its own schedule. Crypto updates about every 45 seconds, currencies every 5
            minutes, Treasury yields every 10 minutes, and the Fed Funds Rate daily. Equities, oil, gold and
            currencies only update while their markets are open.
          </Item>
          <Item label="Charts">Click any quote to open an interactive TradingView chart.</Item>
          <Item label="Market News">
            Headlines from CNBC, MarketWatch, Yahoo Finance and CoinDesk, refreshed every 3 hours and sorted
            by asset class. Every headline links to the original article.
          </Item>
          <Item label="Market Journal">
            Once a day, the day&apos;s market data and headlines are sent to Claude, Anthropic&apos;s AI model,
            which writes what moved in each asset class and why. Entries are saved so past days stay
            browsable.
          </Item>
        </ul>
      </Section>

      <Section id="design-decisions" title="Design Decisions">
        <ul>
          <Item label="The journal runs on a fixed budget">
            Each journal entry is a paid AI request, and the project has a capped monthly budget. The entry
            is written once per day no matter how many people visit, and every other visit reads the saved
            copy. If an entry can&apos;t be written, for example because the monthly cap has been reached,
            the app waits an hour before trying again instead of retrying on every visit.
          </Item>
          <Item label="Always something to read">
            If today&apos;s entry isn&apos;t available, the journal shows the most recent saved entry and
            labels its date. This is intentional, not an error.
          </Item>
          <Item label="Refresh only when it matters">
            Polling stops when a market is closed (weekends, holidays, overnight) and while the tab is in
            the background, so the app doesn&apos;t spend its limited free API calls on prices nobody is
            watching or that can&apos;t change.
          </Item>
          <Item label="Link out, don't republish">
            News and journal links always point to the original publisher. The journal can only cite
            headlines the app actually fetched, and any link the AI invents is filtered out.
          </Item>
        </ul>
      </Section>

      <Section title="Tech Used">
        <ul>
          <Item label="Website">
            Next.js, React and TypeScript, styled with Tailwind CSS. The server side runs as API routes
            that fetch, combine and cache data so the browser never touches API keys.
          </Item>
          <Item label="Market Data">
            Finnhub, Twelve Data, FRED (the Federal Reserve&apos;s economic data) and CoinGecko, plus RSS
            feeds for news.
          </Item>
          <Item label="AI">
            Anthropic&apos;s Claude API, returning structured JSON so every journal entry has the same
            sections.
          </Item>
          <Item label="Storage & Hosting">
            Upstash Redis saves journal entries and enforces the once-a-day limit. The site is hosted on
            Vercel, and charts are embedded from TradingView.
          </Item>
        </ul>
        {GITHUB_URL ? (
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-sm border border-amber-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-amber-500 transition-colors hover:bg-amber-500 hover:text-zinc-950"
          >
            View the code on GitHub
          </a>
        ) : null}
      </Section>
    </div>
  );
}
