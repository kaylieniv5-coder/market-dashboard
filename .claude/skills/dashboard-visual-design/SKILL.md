---
name: dashboard-visual-design
description: Visual taste rules for building the market dashboard UI. Pull this in any time you're writing or reviewing component/layout code (Tailwind classes, colors, typography, spacing, cards, charts) so the dashboard reads as a real financial terminal, not a generic AI-generated SaaS template.
---

# Dashboard Visual Design

Reference for how this dashboard should *look and feel*, based on OUTLINE.md's UI/Style section: dark theme, dense but clean financial-terminal feel, beginner-friendly. This doc exists so every UI-writing session defaults to the same taste instead of drifting toward generic template patterns.

## The target feel

Think financial terminal, not marketing site. Data-dense, quietly confident, numbers-first. The audience is a student learning markets for the first time, so labels stay in plain English (OUTLINE.md already covers this) — but the *visual* language should still read as a serious tool, not a consumer app pitching itself.

Useful mental references (as a feel, not something to copy pixel-for-pixel): the density and monospace numerals of a trading terminal, the dark-background restraint of TradingView's own chart UI, the tight grid alignment of a real quote board. The tell that separates these from a generic dashboard is restraint — one accent color doing real work, not five decorative ones.

## Anti-patterns: the "AI-generated" look to avoid

These are the default patterns that show up when a UI is built with no explicit taste direction — avoid them here:

- **Purple-to-blue gradient anything.** No gradient hero sections, no gradient buttons, no gradient text. This dashboard has no hero section at all — the user lands directly on data.
- **`rounded-2xl shadow-lg` on every card.** Default Tailwind card styling (large radius + soft drop shadow + white/gray-50 background) is the single most recognizable "AI-generated" tell. Use smaller, consistent radii (or none) and flat or near-flat surfaces instead of floating shadow cards.
- **Decorative icons and emoji.** No emoji in the UI. Icons only where they carry real information (e.g. a platform badge), never as decoration next to headings.
- **Default blue-500 as the only accent.** Pick a deliberate accent color (see palette below) instead of leaving Tailwind's default blue as the interactive color.
- **Loose, padded-out spacing.** Generic templates default to generous whitespace and centered content with a max-width container and lots of breathing room. This dashboard should feel dense — more like a spreadsheet or quote board than a landing page.
- **Proportional numerals.** Default sans-serif fonts render numbers at variable width, which makes price columns visually ragged. Never use default numeral rendering for prices/percentages/timestamps.
- **Glassmorphism / blur / translucent panels.** Skip backdrop-blur and semi-transparent panel effects entirely.

## Concrete rules to follow instead

- **Numeric data is monospace/tabular.** Every price, change %, yield, timestamp, and volume figure uses `font-mono` (or Tailwind's `tabular-nums`) so columns of numbers align vertically. This is non-negotiable — it's the single biggest terminal-vs-template signal.
- **A small, deliberate palette.** Dark background (near-black, not pure `#000`), one accent color for interactive/highlighted elements, plus the semantic green/red pair for price movement. Pick exact hex values once and reuse them everywhere — don't let green/red drift between components.
- **Right-align numeric columns**, left-align labels. Card and table layouts should form a clean vertical rhythm where every price lines up.
- **Flat surfaces over floating cards.** Use subtle border or background-shade differences (e.g. `bg-zinc-900` panel on `bg-zinc-950` page) instead of drop shadows to separate sections.
- **Consistent spacing scale.** Pick a tight scale (e.g. 4/8/12/16px) and stick to it — don't let padding vary card to card.
- **Sparklines stay minimal.** Thin single-color line, no fill (or a very subtle fill), no axis labels, no gridlines. It should read as a glance-able trend, not a full chart (that's what Phase 2's TradingView modal is for).
- **Typography hierarchy through size/weight, not color.** Use 2–3 font sizes and weights max per card (e.g. small uppercase label, larger tabular price, small colored change figure). Avoid using many different text colors to create hierarchy.
- **Badges (OPEN/CLOSED, Kalshi/Polymarket, 24/7 crypto) are small, flat, text-forward.** No pill-shaped gradient badges — a small bordered or filled rectangle with tight padding and a short label.

## Before calling UI work done

Quick self-check against this doc:

- Are all numbers (price, %, timestamp) in a monospace/tabular font?
- Is there exactly one accent color, plus the green/red movement pair — nothing else?
- Any gradients, drop shadows, or emoji anywhere? Remove them.
- Do the price/data columns actually align vertically when you look at the page?
- Does it look dense and information-forward, or does it have the loose spacing of a landing page?

If `dashboard-visual-checker` (the screenshot-based review agent) exists by the time you're checking this, it should verify these same points against a live screenshot rather than just reading code.
