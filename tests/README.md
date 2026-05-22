# Tests

Even though this is a concept vault (docs, not an app), the numbers in the pitch
are real business rules — so they get real tests.

## What's covered

| Suite | Guards |
|-------|--------|
| [`dsm-economy.test.js`](./dsm-economy.test.js) | The DSM Coins credit economy and subscription tiers, encoded in [`src/dsm-economy.js`](../src/dsm-economy.js): coin↔USD conversion, the $5 minimum purchase, every per-action price, basket totals, affordability checks, and per-tier quotas. |
| [`docs-integrity.test.js`](./docs-integrity.test.js) | The docs themselves: all 24 pitch slides present and in order, README links resolve, promo-script scene timings form a gapless 0:00→2:30 timeline, and the prices/coin costs printed in the docs stay in sync with the encoded economy. |

`src/dsm-economy.js` is the single source of truth for the concept's economics —
if a price changes in `docs/product-vision.md`, these tests will flag the drift.

## Running

```bash
npm install
npm test          # one-shot run (vitest run)
npm run test:watch
npm run coverage
```

CI runs the same suite on Node 18 and 20 via
[`.github/workflows/tests.yml`](../.github/workflows/tests.yml) on every push and PR.
