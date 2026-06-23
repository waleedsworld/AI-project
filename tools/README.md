# Tools

Small, self-contained utilities that make the concept docs *interactive* — no build step, no dependencies. Open the file in a browser (or serve the repo folder) and go.

## DSM Coins Budget Planner — [`dsm-coins-planner.html`](./dsm-coins-planner.html)

The pitch deck (`docs/product-vision.md`, slides 11–24) lists what every AI action costs in **DSM Coins** and what each subscription tier includes — but stops short of answering the question a prospective user actually asks: *what will my month cost?*

This planner turns those tables into a live calculator:

- **Dial in your month.** Steppers for every metered action — Trend Analyzer (60◈), Competitor Analysis (1◈), Price Predictor (2◈), extra websites (20◈), Passive/One-Time SEO, and Email/Call/SMS marketing.
- **See it in coins *and* dollars.** Totals update instantly at the deck's rate of **10 coins = $5** ($0.50/coin), rounded up to the 10-coin purchase packs the deck specifies.
- **Where the coins go.** A stacked bar breaks your spend down by service.
- **Smart tier recommendation.** Compares your metered spend against the flat **Free / Pro ($130) / Unlimited ($500)** tiers and flags the one that actually costs less — Free + pay-as-you-go coins stays cheapest until metering crosses the Pro fee.
- **Copy summary** drops a plain-text breakdown onto your clipboard for a proposal or note.

### Run it

```bash
# from the repo root
python3 -m http.server 8000
# then open http://localhost:8000/tools/dsm-coins-planner.html
```

Or just double-click the `.html` file — it's one self-contained page, works fully offline.

> Figures are illustrative and pulled directly from the concept deck; this is a planning aid, not a billing system.
