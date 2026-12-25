# Agent & Skill Network — Outline Spec

Planning doc for the `.claude/agents/`, `.claude/skills/`, and `.claude/hooks/` you'll add to this repo. Based on the actual phases in `OUTLINE.md` and the existing `AGENTS.md` setup. Nothing here is built yet — this is the map before the territory.

**A note on scope before you read further:** this list is inventory to draw from when the rule-of-three fires, not a backlog to work through. Realistically you'll build 3-4 of these for real. Don't feel behind for not building all of them — most of what's below is meant to sit unused until a real, repeated pattern shows up.

## Build triggers: when a workflow actually earns an agent

This is the discipline that matters most, and it's backed by Anthropic's own engineering guidance, not just intuition:

- **The rule of three.** If you ask Claude (in plain conversation) to do the same delegated task with the same instructions three times, that's the signal to write it down as a subagent. Before the third repeat, it's cheaper to just ask conversationally than to write and maintain a spec file.
- **The context-pollution test.** Even on the first occurrence, delegate if the task would dump a pile of logs, search results, or file contents into your main conversation that you'll never reference again — a subagent does that digging in its own context and hands back only the summary. This is the actual justification for `api-integration-manager`: pinging APIs and parsing their responses is exactly the kind of noise you don't want in your main thread.
- **The cost test.** Anthropic's own numbers: a single agent call runs about 4x the tokens of a normal chat turn, and a multi-agent (orchestrator + subagents) setup runs about 15x. That's fine for a task where being right is worth it — it's wasteful for something you could've just typed. Most of what's in this spec should stay single-agent, single-purpose; you don't need an orchestrator swarm for a personal dashboard project.
- **Narrow beats broad.** A "do everything" agent gets routed to badly because its description matches everything and nothing — this is why the spec below gives each agent one job and a job-shaped name (`ui-checker`, not `helper` or `qa-agent`).
- **Allowlist tools, don't denylist.** When you do write an agent file, give it only the tools it needs (e.g., `content-editor` gets Read/Edit, not Bash). A new tool added to your toolkit later shouldn't silently land in a reviewer agent's hands.
- **Route by model cost.** Mechanical, low-judgment checks are good candidates for a cheaper model; anything requiring real judgment calls (`refactor-optimizer`, `content-editor`) should get your best model. Set this in the agent's frontmatter once you're writing the files.
- **Eval small, early.** Once an agent exists, run it against ~15-20 real cases before trusting it unattended — early on, a single prompt tweak can be the difference between it working a third of the time and most of the time, so it's worth iterating before wiring it into any automated flow.
- **Deterministic checks are hooks, not agents.** If a rule can be checked with a script — no reasoning required, just a pass/fail condition — it's a hook, not an agent. An agent can talk itself into skipping a check; a hook can't be argued with. This is why `deploy-readiness-checker` and the quiz/summary cache-once rule moved out of the agent list below and into hooks.

Net effect on the plan below: don't pre-build these agents. Keep working conversationally, and only turn a repeated ask into a real `.claude/agents/*.md` file once it's hit you three times or is clearly polluting your main context. The "Suggested build order" section already sequences this by project phase — this section is the trigger for jumping the queue when a pattern shows up earlier than expected.

## Four primitives, four jobs

Before assigning your ideas to files, know which tool each one actually is. Mixing these up is the most common failure mode:

| Primitive | What it is | Use for |
|---|---|---|
| **CLAUDE.md / AGENTS.md rules** | Always-loaded text, read every session | Non-negotiable constraints Claude must never forget (attribution requirements, cost limits, content rules) |
| **Skill** (`skills/*/SKILL.md`) | Reference knowledge, pulled in on trigger, no independent context window | "How do I do X in this repo" — API shapes, embed patterns, classification rules |
| **Subagent** (`agents/*.md`) | Autonomous worker, own context + tool access, delegated a self-contained job | "Go check/build/review Y and report back" — visual checks, audits, integration work |
| **Hook** | Deterministic script that runs on tool events (pre/post edit, pre-commit, pre-deploy) | Rules that must be *enforced*, not just remembered — Claude can forget a written rule, a hook can't be talked out of blocking |

Your instinct that hard rules need real enforcement, not just an agent reminding itself, is right — but a subagent isn't the strongest place for that, since an agent is still just Claude reasoning, which can drift. Put hard rules in AGENTS.md so they're loaded every turn, and back the truly non-negotiable ones (never commit an API key, never trigger a second quiz generation same day, never reproduce full article text) with a hook that blocks the action outright.

## Hard rules — now in AGENTS.md

These already live in `AGENTS.md` under `## Hard Rules`, pulled from OUTLINE.md. The agents and hooks below assume that section already exists and is loaded every session:

- Never reproduce article text — link out only, summaries are teasers, not replacements.
- Prediction markets are finance/economics only — exclude politics, sports, entertainment.
- TradingView attribution div is required on every chart embed, `allow_symbol_change` stays false.
- Claude API calls are cache-once: summaries cached per-article, quiz generated once per day regardless of traffic.
- No API keys or secrets committed — env vars only.
- Auto-refresh intervals are fixed per category (quotes: crypto ~45s, fx/equities 60s, commodities ~90s, treasury yields 10min, Fed Funds Rate 24h — equities/WTI gated to NYSE hours+holidays, Gold gated to its futures session; news 3h, predictions 5min) — don't let an agent "optimize" these without asking.

## Recommended hooks

Deterministic checks — enforce, don't just remember:

| Hook | Job | Fires on |
|---|---|---|
| `no-secrets-commit` | Blocks any commit/edit that introduces a literal API key or secret outside env vars | Pre-commit / pre-edit |
| `cache-once-guard` | Blocks a second quiz generation or duplicate per-article summary call within the same day | Before any Claude API call for quiz/summary |
| `deploy-readiness-check` | Confirms required env vars are set and build passes before a deploy proceeds | Pre-deploy |

These replace what were previously drafted as agents (`deploy-readiness-checker`, part of `quiz-journal-generator`) — the checks themselves are pass/fail, not judgment calls, so a script enforces them more reliably than an agent remembering to.

## Recommended agents

| Agent | Job | Tools it needs | When it runs |
|---|---|---|---|
| `ui-checker` | Loads localhost:3000, screenshots it, checks layout/responsiveness/color-coding/OPEN-CLOSED badge, and (once Phase 2 exists) chart modals/embeds/sparklines against spec | browser/screenshot tool | After UI or chart changes, before you call a phase "done" |
| `api-integration-manager` | Owns the external data layer — price feed, RSS parsing, Kalshi/Polymarket, rate limits, error handling | Read/Edit/Bash, web fetch | When wiring or debugging any Phase 1/3/4 data source |
| `connection-health-monitor` | Pings each data source, flags dead/expired/rate-limited connections, checks last-updated timestamps aren't stale | Bash, web fetch | On demand, or wire to a scheduled task once deployed. Consider a plain script instead of a full agent here — this is a threshold check, not a judgment call. Only worth agent-izing if the "is this actually a problem" decision turns out to need real reasoning. |
| `claude-md-sync-auditor` | Diffs current app behavior against AGENTS.md/OUTLINE.md, flags drift, proposes doc updates when scope changes | Read, Grep | Before merging any phase, or when OUTLINE.md changes |
| `content-editor` | News/quiz/journal copy — headline formatting, summary tone, checks the "teaser never replaces article" rule | Read/Edit | Phases 4/5/6/8 content work |
| `refactor-optimizer` | Perf/bundle-size/re-render review — the "make it better" one. Best run periodically, not continuously | Read/Edit, Bash | Post-MVP polish pass, not before Phase 1 ships |
| `journal-generator` | Writes the daily Market Journal entry and weekly/monthly rollups from quote + news data. Cache-once enforcement is handled by the `cache-once-guard` hook, not this agent — this agent just does the writing | Read/Edit | Phase 3 work |

`ui-checker` merges what were previously two separate agents (`dashboard-visual-checker` and `chart-graphics-specialist`) — for a solo project, both jobs are "load the rendered app and compare against spec," and splitting them just duplicates context-loading. If chart-specific bugs turn out to need meaningfully different handling once Phase 2 is underway, split it back out then.

## Recommended skills

Skills are cheaper to build than agents (no tool orchestration, just reference docs) and some of your files are already halfway there:

- `market-data-sources` — Pick and document the price API you're using (Twelve Data / Finnhub / etc.), its rate limits, response shape, and fallback behavior. Worth deciding before Phase 1 coding starts.
- `tradingview-embed` — Formalize the symbol table and embed template into a proper skill so any agent touching charts pulls the same source instead of re-deriving it.
- `rss-news-classification` — The keyword-matching rules from Phase 4 (bitcoin/ETH → Crypto, treasury/yield/fed → Fixed Income, etc.), with a note that this is a placeholder for AI classification later.
- `claude-api-caching-pattern` — The cache-once pattern used by both Phase 5 (summaries) and Phase 8 (quiz), written once so both features implement it the same way instead of two divergent caching bugs. Pairs with the `cache-once-guard` hook — the skill documents the pattern, the hook enforces it.
- `prediction-market-filtering` — Finance-only filter rules for Kalshi/Polymarket, shared by Phase 3 (dashboard panel) and Phase 7 (journal review) so the exclusion list doesn't fork.

## Suggested build order

1. Hard rules already in AGENTS.md — done, costs nothing, prevents drift from day one.
2. Ship Phase 1–2 with no agents or hooks at all. There's nothing to check, monitor, or audit yet.
3. Add `no-secrets-commit` hook as soon as you start committing — cheap insurance, no reason to delay.
4. Add `market-data-sources` and `tradingview-embed` skills as you build those integrations — write them as you learn the API, not before.
5. Add `api-integration-manager` once real network calls exist. Consider `connection-health-monitor` as a plain script at this point, not an agent.
6. Add `ui-checker` once there's a UI worth screenshotting.
7. Add `journal-generator` and `cache-once-guard` hook together when you start Phase 3 — the agent writes, the hook guards against double-generation.
8. Add `claude-md-sync-auditor` once OUTLINE.md phases start shipping out of order or scope creeps — this is a mid-project tool, not a day-one one.
9. Add `content-editor`, `refactor-optimizer`, `deploy-readiness-check` hook last. They're polish/safety tools; building them before Phase 1 exists gives them nothing to act on.

## File layout

```
.claude/
  agents/
    ui-checker.md
    api-integration-manager.md
    connection-health-monitor.md
    claude-md-sync-auditor.md
    content-editor.md
    refactor-optimizer.md
    journal-generator.md
  skills/
    market-data-sources/SKILL.md
    tradingview-embed/SKILL.md
    rss-news-classification/SKILL.md
    claude-api-caching-pattern/SKILL.md
    prediction-market-filtering/SKILL.md
  hooks/
    no-secrets-commit.*
    cache-once-guard.*
    deploy-readiness-check.*
```

Each agent file needs YAML frontmatter (`name`, `description`, `tools`, optionally `model`) followed by its system prompt in the body. Each skill needs frontmatter (`name`, `description`) followed by the reference content. Hooks are plain scripts wired to tool/git events per your Claude Code hook config. Happy to draft the actual files for any of these once you're ready — just say which one first.
