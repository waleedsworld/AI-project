# Income Intensifier — The Concept Vault

<p>
  <img alt="Status: concept archive" src="https://img.shields.io/badge/status-concept%20archive-6d5efc" />
  <img alt="Site: accessible & zero-dep" src="https://img.shields.io/badge/site-accessible%20%C2%B7%20zero--dep-23d5ab" />
  <img alt="Tests: 75 passing" src="https://img.shields.io/badge/tests-75%20passing-2ea44f" />
  <img alt="Build: 0 deps · 0 web fonts" src="https://img.shields.io/badge/build-0%20deps%20%C2%B7%2028KB-informational" />
  <img alt="License: personal concept work" src="https://img.shields.io/badge/license-personal%20concept%20work-yellow" />
</p>

> Before there was a single line of code, there was a pitch, a script, and a stack of napkin-math. This repo is that napkin — cleaned up, typed out, and now **playable**.

**Income Intensifier** is an AI-powered e-commerce concept: type a prompt, and it goes trend-hunting, sizes up the competition, predicts a smart price, and spins up an AI-generated storefront — all metered by a **DSM Coins** credit economy. Think "passive income, but the AI does the heavy lifting."

This started life as a pure pitch archive. It still is one — but the napkin math has grown legs: an **interactive cost planner**, an **accessible landing site**, a **terminal reader**, and a **test suite** that keeps the economics honest.

---

## See it in action

The pricing story is no longer a static table — it's a live **DSM Coins Cost Planner**. Pick a plan, model your month, and watch the total (and the coin breakdown) recompute in real time.

![Income Intensifier — the interactive DSM Coins Cost Planner recomputing plan cost, credit offsets and coin top-ups live](docs/media/demo.gif)

<table>
  <tr>
    <td width="50%"><img alt="Concept vault landing — light theme" src="docs/media/screenshot-desktop-light.png" /><br/><em align="center">The flagship landing — light</em></td>
    <td width="50%"><img alt="Concept vault landing — dark theme" src="docs/media/screenshot-desktop-dark.png" /><br/><em>…and dark. One toggle, no flash of the wrong theme.</em></td>
  </tr>
</table>

<p align="center"><img alt="Concept vault landing on mobile" src="docs/media/screenshot-mobile.png" width="300" /><br/><em>Fully responsive, down to the last napkin corner.</em></p>

**Live demo:** _deploying soon_ — a one-page overview will land at `waleedsworld.github.io/AI-project/`.

---

## What's new (and worth a click)

This release turns a folder of Markdown into something you can actually *use*:

| # | Feature | Where | What it does |
|---|---------|-------|--------------|
| 🧮 | **DSM Coins Cost Planner** | [`app/`](app/) | Pick a plan, model AI actions, get plan allowances + credit offsets + coin top-ups + the real monthly total. Shareable by URL — send a quote as a link. |
| 💸 | **Budget Planner** | [`tools/dsm-coins-planner.html`](tools/dsm-coins-planner.html) | A "work backwards from a budget" companion: how much can this month of AI actually buy? |
| 🖥️ | **Accessible flagship site** | [`index.html`](index.html) | Zero-dependency, zero-web-font landing. Skip-link, real focus states, `prefers-color-scheme` + a persisted theme toggle. Fully readable with JS off. |
| 🎨 | **Premium concept site** | [`site/`](site/) | A richer editorial take with its own in-page DSM Coins calculator and design system. |
| 🧪 | **A/B hero variants** | [`site/variant-landing.html`](site/variant-landing.html) | Two hero framings — a terminal card (A) and a coin-ledger card (B). Flip with `?variant=b`. |
| 📖 | **Terminal doc reader** | [`cli/`](cli/) | `npm run read` — a robust, dependency-free reader that re-wraps on resize, respects `NO_COLOR`, degrades cleanly when piped, and never throws a raw stack trace. |
| ✅ | **Economy test suite + CI** | [`src/`](src/), [`tests/`](tests/) | The DSM Coins rules and pitch numbers are encoded and guarded by 75 tests, run on every push. |
| 🔎 | **SEO / OG / JSON-LD** | root | Open Graph + Twitter cards, structured data, favicons, `sitemap.xml`, and a Pages deploy workflow for when the link goes live. |

---

## The idea in 30 seconds

1. **It all starts with a prompt.** You type what you want to sell.
2. **Trend Analyzer** scours social media (YouTube, TikTok, comments and all) to find what's hot.
3. **Competitor Analysis** maps your real rivals — routing around the Amazon-sized giants.
4. **Price Predictor** turns that data into a smart price point.
5. **AI-generated storefront** picks the layout, colors, and SEO — Shopify or hand-coded (HTML/CSS/JS/React).
6. **DSM Coins** meter the fancy stuff (extra sites, SEO passes, marketing blasts) so you only pay for what you use.

Free to start, **`$130`** Pro, **`$500`** Unlimited — coins sell in `$5` / 10-coin bundles (`$0.50` each). The full breakdown lives in the [product vision](docs/product-vision.md).

---

## Quick start

No global installs to read it. No dependencies to run the sites.

```bash
git clone https://github.com/waleedsworld/AI-project.git
cd AI-project
```

**Read the pitch in your terminal** (pretty, wrapped, colorized):

```bash
npm run read              # lists the docs
npm run read product      # open the pitch deck (fuzzy match works)
npm run read 1            # …or by number
# prefer plain cat? that still works: cat docs/product-vision.md
```

**Play with the cost planner** (any static server, zero build):

```bash
python3 -m http.server 8632
# then open http://localhost:8632/app/   (or /site/ , /tools/dsm-coins-planner.html)
```

**Serve the flagship accessible site**, and build the tiny static bundle:

```bash
npm run dev               # http://localhost:5173 (or the next free port)
npm run build             # → dist/  (≈28 KB critical payload, 0 deps, 0 web fonts)
```

---

## What's inside

| Doc | What it is | Read it if you want… |
|-----|------------|----------------------|
| [`docs/product-vision.md`](docs/product-vision.md) | A 24-slide pitch deck as presenter notes — first prompt to subscription tiers to the DSM Coins pricing table | …the full product story and the economics behind it |
| [`docs/promo-video-script.md`](docs/promo-video-script.md) | A scene-by-scene, timed (~2:30) launch-trailer narration script | …to hear how the pitch *sounds* out loud |
| [`docs/ad-design-notes.md`](docs/ad-design-notes.md) | A motion-graphics playbook — the visual principles the ads should follow | …to see how the story becomes something people *watch* |

Read them in that order — strategy → sound → screen — and the whole story lands.

---

## The math is tested (because a pitch that can't add up won't add up)

The prose is opinion; the numbers are rules — so they're checked. The DSM Coins economy and subscription tiers are encoded in [`src/dsm-economy.js`](src/dsm-economy.js) (mirrored by the planner's own [`app/pricing.js`](app/pricing.js)), and guarded by a test suite that also verifies the docs stay internally consistent.

```bash
npm install && npm test   # Vitest: DSM economy + docs-integrity
npm run test:pricing      # the cost-planner engine (pure Node, no deps)
npm run test:cli          # the terminal reader's robustness behaviors
```

CI runs the suite on every push via [`.github/workflows/tests.yml`](.github/workflows/tests.yml). Accessibility notes live in [`ACCESSIBILITY.md`](ACCESSIBILITY.md).

---

## Status

An early-stage **concept archive** with working, self-contained companions — the seed documents behind an AI-commerce idea, plus tools to poke at its economics. Kept here as a record of the product thinking. The hosted overview is *deploying soon*; when it's live, the link lands right here.

## License

Personal concept work by Waleed Ajmal. Ideas are free to browse — please don't lift the whole pitch wholesale. 🙂
