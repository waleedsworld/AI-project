/**
 * dsm-economy.js
 *
 * A faithful, machine-checkable encoding of the "Income Intensifier" concept's
 * business rules as documented in docs/product-vision.md.
 *
 * This module is the single source of truth for:
 *   - the DSM Coins credit economy (purchase rate + per-action pricing), and
 *   - the subscription tiers (Basic Free / Pro / Unlimited).
 *
 * It exists so the numbers that live in the pitch deck can be exercised by a
 * real test suite instead of only living in prose. If the docs change, these
 * constants (and the tests that guard them) should change in lockstep.
 *
 * Nothing here talks to a network, a database, or the outside world — every
 * function is pure, which is exactly what makes the concept unit-testable.
 */

const UNLIMITED = Infinity;

/**
 * DSM Coins purchase rate.
 * Doc — Page 15: "a minimum purchase of $5, providing you with 10 DSM Coins".
 */
const MIN_PURCHASE_USD = 5;
const COINS_PER_MIN_PURCHASE = 10;
const USD_PER_COIN = MIN_PURCHASE_USD / COINS_PER_MIN_PURCHASE; // $0.50

/**
 * Per-action coin costs.
 * Doc — Pages 16-24. Keys are the canonical action ids used by the platform.
 */
const COIN_COSTS = Object.freeze({
  trendAnalyzerRun: 60, // Page 16
  competitorAnalysis: 1, // Page 17
  pricePredictorExtraCycle: 2, // Page 18
  extraWebsite: 20, // Page 19
  passiveSeo: 90, // Page 20
  oneTimeSeoRefine: 10, // Page 21
  emailMarketing: 90, // Page 22
  callMarketing: 2, // Page 23 (per call)
  smsMarketing: 0.5, // Page 24 (per SMS)
});

/**
 * Subscription tiers.
 * Doc — Pages 11-13. `UNLIMITED` (Infinity) models the "Unlimited" cells.
 */
const TIERS = Object.freeze({
  basic: Object.freeze({
    id: 'basic',
    name: 'Basic Free',
    priceUsd: 0,
    products: 10,
    websites: 1,
    seo: 'none',
    pricePrediction: 'limited',
    aiCredits: 1,
  }),
  pro: Object.freeze({
    id: 'pro',
    name: 'Pro',
    priceUsd: 130,
    products: 100,
    websites: 5,
    seo: 'one-time',
    pricePrediction: 50,
    aiCredits: 50,
  }),
  unlimited: Object.freeze({
    id: 'unlimited',
    name: 'Unlimited',
    priceUsd: 500,
    products: UNLIMITED,
    websites: UNLIMITED,
    seo: 'unlimited',
    pricePrediction: UNLIMITED,
    aiCredits: UNLIMITED,
  }),
});

/** Convert a number of DSM Coins to their USD value. */
function coinsToUsd(coins) {
  assertNonNegativeNumber(coins, 'coins');
  return round2(coins * USD_PER_COIN);
}

/**
 * Convert a USD spend to the number of DSM Coins it buys.
 * Enforces the documented $5 minimum purchase (Page 15).
 */
function usdToCoins(usd) {
  assertNonNegativeNumber(usd, 'usd');
  if (usd > 0 && usd < MIN_PURCHASE_USD) {
    throw new RangeError(
      `minimum DSM Coins purchase is $${MIN_PURCHASE_USD} (got $${usd})`
    );
  }
  return round2(usd / USD_PER_COIN);
}

/** Coin cost of a single action, optionally repeated `quantity` times. */
function costOfAction(action, quantity = 1) {
  if (!(action in COIN_COSTS)) {
    throw new Error(`unknown action: ${action}`);
  }
  assertPositiveInteger(quantity, 'quantity');
  return round2(COIN_COSTS[action] * quantity);
}

/**
 * Total coin cost of a basket of actions.
 * `actions` is an array of { action, quantity? } items.
 */
function costOfBasket(actions) {
  if (!Array.isArray(actions)) {
    throw new TypeError('actions must be an array');
  }
  return round2(
    actions.reduce(
      (sum, item) => sum + costOfAction(item.action, item.quantity ?? 1),
      0
    )
  );
}

/** Can `balance` coins cover the given basket of actions? */
function canAfford(balance, actions) {
  assertNonNegativeNumber(balance, 'balance');
  return balance >= costOfBasket(actions);
}

/**
 * Whether a tier's quota covers `requested` of a countable feature
 * ('products' | 'websites' | 'aiCredits'). Unlimited always covers.
 */
function tierAllows(tierId, feature, requested) {
  const tier = TIERS[tierId];
  if (!tier) throw new Error(`unknown tier: ${tierId}`);
  const quota = tier[feature];
  if (typeof quota !== 'number') {
    throw new Error(`feature ${feature} is not a countable quota on ${tierId}`);
  }
  assertNonNegativeNumber(requested, 'requested');
  return requested <= quota;
}

// --- internal helpers -------------------------------------------------------

function round2(n) {
  return Math.round(n * 100) / 100;
}

function assertNonNegativeNumber(n, label) {
  if (typeof n !== 'number' || Number.isNaN(n) || n < 0) {
    throw new TypeError(`${label} must be a non-negative number`);
  }
}

function assertPositiveInteger(n, label) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new TypeError(`${label} must be a positive integer`);
  }
}

module.exports = {
  UNLIMITED,
  MIN_PURCHASE_USD,
  COINS_PER_MIN_PURCHASE,
  USD_PER_COIN,
  COIN_COSTS,
  TIERS,
  coinsToUsd,
  usdToCoins,
  costOfAction,
  costOfBasket,
  canAfford,
  tierAllows,
};
