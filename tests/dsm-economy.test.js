// describe/it/expect are provided as globals (vitest.config.js -> test.globals)
const {
  UNLIMITED,
  MIN_PURCHASE_USD,
  USD_PER_COIN,
  COIN_COSTS,
  TIERS,
  coinsToUsd,
  usdToCoins,
  costOfAction,
  costOfBasket,
  canAfford,
  tierAllows,
} = require('../src/dsm-economy');

describe('DSM Coins purchase rate (doc: Page 15)', () => {
  it('prices a coin at $0.50 ($5 = 10 coins)', () => {
    expect(USD_PER_COIN).toBe(0.5);
    expect(MIN_PURCHASE_USD).toBe(5);
  });

  it('converts coins to USD', () => {
    expect(coinsToUsd(10)).toBe(5);
    expect(coinsToUsd(60)).toBe(30);
    expect(coinsToUsd(0)).toBe(0);
  });

  it('converts USD to coins', () => {
    expect(usdToCoins(5)).toBe(10);
    expect(usdToCoins(50)).toBe(100);
    expect(usdToCoins(0)).toBe(0);
  });

  it('coinsToUsd and usdToCoins round-trip', () => {
    for (const coins of [10, 20, 100, 240]) {
      expect(usdToCoins(coinsToUsd(coins))).toBe(coins);
    }
  });

  it('rejects a purchase below the $5 minimum', () => {
    expect(() => usdToCoins(4.99)).toThrow(RangeError);
    expect(() => usdToCoins(1)).toThrow(/minimum/);
  });

  it('rejects invalid inputs', () => {
    expect(() => coinsToUsd(-1)).toThrow(TypeError);
    expect(() => usdToCoins('5')).toThrow(TypeError);
  });
});

describe('per-action coin costs (doc: Pages 16-24)', () => {
  const expected = {
    trendAnalyzerRun: 60,
    competitorAnalysis: 1,
    pricePredictorExtraCycle: 2,
    extraWebsite: 20,
    passiveSeo: 90,
    oneTimeSeoRefine: 10,
    emailMarketing: 90,
    callMarketing: 2,
    smsMarketing: 0.5,
  };

  it('matches every documented price exactly', () => {
    expect(COIN_COSTS).toEqual(expected);
  });

  it('costOfAction returns the unit price for a single action', () => {
    expect(costOfAction('trendAnalyzerRun')).toBe(60);
    expect(costOfAction('smsMarketing')).toBe(0.5);
  });

  it('costOfAction scales by quantity', () => {
    expect(costOfAction('callMarketing', 5)).toBe(10);
    expect(costOfAction('smsMarketing', 4)).toBe(2);
  });

  it('rejects unknown actions and bad quantities', () => {
    expect(() => costOfAction('teleport')).toThrow(/unknown action/);
    expect(() => costOfAction('passiveSeo', 0)).toThrow(TypeError);
    expect(() => costOfAction('passiveSeo', 1.5)).toThrow(TypeError);
  });
});

describe('costOfBasket', () => {
  it('sums a mixed basket', () => {
    const basket = [
      { action: 'trendAnalyzerRun' }, // 60
      { action: 'competitorAnalysis', quantity: 3 }, // 3
      { action: 'extraWebsite', quantity: 2 }, // 40
      { action: 'smsMarketing', quantity: 10 }, // 5
    ];
    expect(costOfBasket(basket)).toBe(108);
  });

  it('an empty basket costs nothing', () => {
    expect(costOfBasket([])).toBe(0);
  });

  it('rejects non-array input', () => {
    expect(() => costOfBasket('nope')).toThrow(TypeError);
  });
});

describe('canAfford', () => {
  const basket = [{ action: 'passiveSeo' }, { action: 'oneTimeSeoRefine' }]; // 100

  it('is true when the balance covers the basket', () => {
    expect(canAfford(100, basket)).toBe(true);
    expect(canAfford(150, basket)).toBe(true);
  });

  it('is false when the balance falls short', () => {
    expect(canAfford(99, basket)).toBe(false);
  });
});

describe('subscription tiers (doc: Pages 11-13)', () => {
  it('prices the paid tiers as documented', () => {
    expect(TIERS.basic.priceUsd).toBe(0);
    expect(TIERS.pro.priceUsd).toBe(130);
    expect(TIERS.unlimited.priceUsd).toBe(500);
  });

  it('matches the Basic Free quota table', () => {
    expect(TIERS.basic).toMatchObject({
      products: 10,
      websites: 1,
      seo: 'none',
      aiCredits: 1,
    });
  });

  it('matches the Pro quota table', () => {
    expect(TIERS.pro).toMatchObject({
      products: 100,
      websites: 5,
      seo: 'one-time',
      pricePrediction: 50,
      aiCredits: 50,
    });
  });

  it('models the Unlimited tier with Infinity', () => {
    expect(TIERS.unlimited.products).toBe(UNLIMITED);
    expect(TIERS.unlimited.websites).toBe(UNLIMITED);
    expect(TIERS.unlimited.aiCredits).toBe(UNLIMITED);
  });

  it('tiers are ordered by ascending price and quota', () => {
    expect(TIERS.basic.priceUsd).toBeLessThan(TIERS.pro.priceUsd);
    expect(TIERS.pro.priceUsd).toBeLessThan(TIERS.unlimited.priceUsd);
    expect(TIERS.basic.products).toBeLessThan(TIERS.pro.products);
    expect(TIERS.pro.products).toBeLessThan(TIERS.unlimited.products);
  });
});

describe('tierAllows', () => {
  it('enforces Basic Free quotas', () => {
    expect(tierAllows('basic', 'products', 10)).toBe(true);
    expect(tierAllows('basic', 'products', 11)).toBe(false);
    expect(tierAllows('basic', 'websites', 1)).toBe(true);
    expect(tierAllows('basic', 'websites', 2)).toBe(false);
  });

  it('enforces Pro quotas', () => {
    expect(tierAllows('pro', 'products', 100)).toBe(true);
    expect(tierAllows('pro', 'products', 101)).toBe(false);
    expect(tierAllows('pro', 'aiCredits', 50)).toBe(true);
  });

  it('Unlimited covers any request', () => {
    expect(tierAllows('unlimited', 'products', 1_000_000)).toBe(true);
    expect(tierAllows('unlimited', 'websites', 9999)).toBe(true);
  });

  it('rejects unknown tiers and non-countable features', () => {
    expect(() => tierAllows('gold', 'products', 1)).toThrow(/unknown tier/);
    expect(() => tierAllows('basic', 'seo', 1)).toThrow(/not a countable/);
  });
});
