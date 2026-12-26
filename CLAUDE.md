@AGENTS.md

## Hard Rules

- Never reproduce article text — link out only, summaries are teasers, not replacements.
- Prediction markets are finance/economics only — exclude politics, sports, entertainment (Kalshi/Polymarket phases).
- TradingView attribution div is required on every chart embed, `allow_symbol_change` stays false.
- Claude API calls are cache-once: summaries cached per-article, quiz generated once per day regardless of traffic. No agent should ever trigger a second quiz generation in the same day.
- No API keys or secrets committed — env vars only.
- Auto-refresh intervals are fixed per category (quotes: crypto ~45s, equities 60s, fx 5min, commodities ~90s, treasury yields 10min, Fed Funds Rate 24h — equities/WTI gated to NYSE hours+holidays, Gold gated to its futures session, FX gated to its weekday session; all quote polling pauses in hidden browser tabs; news 3h, predictions 5min) — don't let an agent "optimize" these without asking.
