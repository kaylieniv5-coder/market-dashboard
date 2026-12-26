<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This project uses a Next.js version that differs from your training data — APIs,
conventions, and file structure may not match what you expect. Before writing or
editing any of the following, read the matching guide in `node_modules/next/dist/docs/`:

- Creating or editing API routes → read the routing/API guide first
- Data fetching in server or client components → read the data-fetching guide first
- Any file under `app/` or `pages/` → confirm which router this project uses before assuming

Do not guess based on prior Next.js knowledge. If `node_modules/next/dist/docs/` doesn't
cover something, say so explicitly rather than falling back to older conventions.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:hard-rules -->
## Hard Rules

Pulled from OUTLINE.md — non-negotiable, must never drift:

- Never reproduce article text — link out only, summaries are teasers, not replacements.
- Prediction markets are finance/economics only — exclude politics, sports, entertainment.
- TradingView attribution div is required on every chart embed, `allow_symbol_change` stays false.
- Claude API calls are cache-once: summaries cached per-article, quiz generated once per day
  regardless of traffic. Never trigger a second quiz generation in the same day.
- No API keys or secrets committed — env vars only.
- Auto-refresh intervals are fixed per category (quotes: crypto ~45s, equities 60s,
  fx 5min, commodities ~90s, treasury yields 10min, Fed Funds Rate 24h — equities/WTI gated to
  NYSE hours+holidays, Gold gated to its futures session, FX gated to its weekday session;
  all quote polling pauses in hidden browser tabs; news 3h, predictions 5min) —
  don't "optimize" these without asking.
<!-- END:hard-rules -->
