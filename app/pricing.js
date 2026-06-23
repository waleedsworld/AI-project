/*
 * Income Intensifier — DSM Coins pricing engine.
 *
 * A single source of truth for the credit economy described in
 * docs/product-vision.md (slides 11-24). Pure functions, no DOM, so the
 * same math powers the browser calculator AND the Node test suite.
 *
 * Standard ES module — imported by the browser calculator via
 * <script type="module"> and by the Node test suite via dynamic import.
 * No build step, no dependencies.
 */

// --- Constants pulled straight from the pitch deck ---------------------------

// Slide 15: minimum purchase of $5 buys 10 DSM Coins.
const COIN_BUNDLE = Object.freeze({ dollars: 5, coins: 10 });
const USD_PER_COIN = COIN_BUNDLE.dollars / COIN_BUNDLE.coins; // $0.50

// Slides 16-24: what each action costs, in DSM Coins.
const ACTION_CATALOG = Object.freeze({
  trendAnalyzer: { label: 'Trend Analyzer run', coins: 60, unit: 'run' },
  competitorAnalysis: { label: 'Competitor Analysis', coins: 1, unit: 'run' },
  pricePredictor: { label: 'Price Predictor (extra cycle)', coins: 2, unit: 'cycle' },
  extraWebsite: { label: 'Extra website', coins: 20, unit: 'site' },
  passiveSeo: { label: 'Passive SEO', coins: 90, unit: 'pass' },
  oneTimeSeo: { label: 'One-Time SEO Refine', coins: 10, unit: 'refine' },
  emailMarketing: { label: 'Email Marketing campaign', coins: 90, unit: 'campaign' },
  callMarketing: { label: 'Call Marketing', coins: 2, unit: 'call' },
  smsMarketing: { label: 'SMS Marketing', coins: 0.5, unit: 'SMS' },
});

// Slides 11-13: subscription plans and the allowances that offset coin spend.
//   creditAllowance  — free DSM Coins granted per cycle (Pro's "50 AI Credits").
//   includedWebsites — websites bundled with the plan (extra sites cost coins).
//   freeOneTimeSeo   — Pro bundles one One-Time SEO Refine at no coin cost.
//   unlimited        — Unlimited plan: every action is free, top-up never needed.
const PLANS = Object.freeze({
  free: {
    id: 'free', label: 'Basic (Free)', price: 0,
    creditAllowance: 0, includedWebsites: 1, freeOneTimeSeo: 0, unlimited: false,
  },
  pro: {
    id: 'pro', label: 'Pro', price: 130,
    creditAllowance: 50, includedWebsites: 5, freeOneTimeSeo: 1, unlimited: false,
  },
  unlimited: {
    id: 'unlimited', label: 'Unlimited', price: 500,
    creditAllowance: 0, includedWebsites: Infinity, freeOneTimeSeo: Infinity, unlimited: true,
  },
});

// --- Core math ---------------------------------------------------------------

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Given a plan id and a usage map ({ actionKey: quantity }), return a full
 * cost breakdown: gross coins, plan-covered coins, coins that must be bought,
 * the $5/10-coin bundles needed, and the grand total in USD.
 */
function estimate(planId, usage = {}) {
  const plan = PLANS[planId];
  if (!plan) throw new Error(`Unknown plan: ${planId}`);

  const lineItems = [];
  let grossCoins = 0;

  for (const [key, spec] of Object.entries(ACTION_CATALOG)) {
    const qty = Math.max(0, Number(usage[key]) || 0);
    if (qty === 0) continue;

    let coins = round2(qty * spec.coins);
    let covered = 0;
    let note = '';

    // Plan-level waivers before we ever touch the credit pool.
    if (plan.unlimited) {
      covered = coins;
      note = 'Included with Unlimited';
    } else if (key === 'extraWebsite' && plan.includedWebsites > 0) {
      const freeSites = Math.min(qty, plan.includedWebsites);
      covered = round2(freeSites * spec.coins);
      if (freeSites > 0) note = `${freeSites} of ${qty} sites in plan`;
    } else if (key === 'oneTimeSeo' && plan.freeOneTimeSeo > 0) {
      const freeRefines = Math.min(qty, plan.freeOneTimeSeo);
      covered = round2(freeRefines * spec.coins);
      if (freeRefines > 0) note = `${freeRefines} refine included`;
    }

    const billable = round2(coins - covered);
    grossCoins += billable;
    lineItems.push({
      key, label: spec.label, unit: spec.unit,
      qty, unitCoins: spec.coins, coins, covered, billable, note,
    });
  }

  grossCoins = round2(grossCoins);

  // Apply the per-cycle credit allowance (Pro's 50 AI Credits) as a discount
  // pool spread across whatever billable coins remain.
  const creditsApplied = Math.min(plan.creditAllowance, grossCoins);
  const coinsToBuy = round2(grossCoins - creditsApplied);

  // Coins are only sold in whole 10-coin ($5) bundles.
  const bundles = Math.ceil(coinsToBuy / COIN_BUNDLE.coins);
  const coinsPurchased = bundles * COIN_BUNDLE.coins;
  const topUpCost = round2(bundles * COIN_BUNDLE.dollars);
  const totalCost = round2(plan.price + topUpCost);

  return {
    plan,
    lineItems,
    grossCoins,
    creditAllowance: plan.creditAllowance,
    creditsApplied,
    coinsToBuy,
    bundles,
    coinsPurchased,
    leftoverCoins: round2(coinsPurchased - coinsToBuy),
    usdPerCoin: USD_PER_COIN,
    topUpCost,
    planPrice: plan.price,
    totalCost,
  };
}

const API = { PLANS, ACTION_CATALOG, COIN_BUNDLE, USD_PER_COIN, estimate, round2 };

export { PLANS, ACTION_CATALOG, COIN_BUNDLE, USD_PER_COIN, estimate, round2 };
export default API;
