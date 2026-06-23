/*
 * Tests for the DSM Coins pricing engine. Run with: node app/pricing.test.mjs
 * Pure Node, no dependencies. Exits non-zero on any failure.
 */
import { estimate, USD_PER_COIN } from './pricing.js';

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = Math.abs(got - want) < 1e-9;
  if (ok) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.error(`  FAIL ${name} — got ${got}, want ${want}`); }
}

// Coin economics: $5 / 10 coins.
eq('usd per coin = 0.50', USD_PER_COIN, 0.5);

// Free plan, one Trend Analyzer run (60 coins). No allowance → buy 60 coins =
// 6 bundles = $30. Plus $0 plan.
{
  const r = estimate('free', { trendAnalyzer: 1 });
  eq('free/trend gross coins', r.grossCoins, 60);
  eq('free/trend bundles', r.bundles, 6);
  eq('free/trend total $', r.totalCost, 30);
}

// Free plan, SMS marketing 200 msgs @ 0.5 = 100 coins = 10 bundles = $50.
{
  const r = estimate('free', { smsMarketing: 200 });
  eq('free/sms gross coins', r.grossCoins, 100);
  eq('free/sms total $', r.totalCost, 50);
}

// Pro plan credit allowance (50) offsets a single Trend Analyzer run (60):
// 60 - 50 = 10 billable → 1 bundle = $5. Total = $130 + $5 = $135.
{
  const r = estimate('pro', { trendAnalyzer: 1 });
  eq('pro/trend credits applied', r.creditsApplied, 50);
  eq('pro/trend coins to buy', r.coinsToBuy, 10);
  eq('pro/trend total $', r.totalCost, 135);
}

// Pro includes 5 websites: 5 extra-website requests are fully covered (0 coins).
{
  const r = estimate('pro', { extraWebsite: 5 });
  eq('pro/5 sites gross billable coins', r.grossCoins, 0);
  eq('pro/5 sites total $', r.totalCost, 130);
}

// Pro with 7 websites: 5 free, 2 billable @ 20 = 40 coins, minus 50 credit
// pool → 0 to buy. Still $130.
{
  const r = estimate('pro', { extraWebsite: 7 });
  eq('pro/7 sites billable coins', r.grossCoins, 40);
  eq('pro/7 sites credits applied', r.creditsApplied, 40);
  eq('pro/7 sites total $', r.totalCost, 130);
}

// Pro one-time SEO refine is included (1): 0 billable.
{
  const r = estimate('pro', { oneTimeSeo: 1 });
  eq('pro/1 seo refine billable', r.grossCoins, 0);
}

// Unlimited: everything free regardless of usage. Total = $500.
{
  const r = estimate('unlimited', { trendAnalyzer: 100, smsMarketing: 9999, emailMarketing: 50 });
  eq('unlimited gross billable', r.grossCoins, 0);
  eq('unlimited total $', r.totalCost, 500);
}

// Rounding: fractional SMS coins settle cleanly. 3 SMS = 1.5 coins → 1 bundle.
{
  const r = estimate('free', { smsMarketing: 3 });
  eq('free/3 sms gross coins', r.grossCoins, 1.5);
  eq('free/3 sms bundles', r.bundles, 1);
  eq('free/3 sms total $', r.totalCost, 5);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
