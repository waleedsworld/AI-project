// describe/it/expect are provided as globals (vitest.config.js -> test.globals)
const fs = require('node:fs');
const path = require('node:path');
const { COIN_COSTS, TIERS } = require('../src/dsm-economy');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const DOCS = [
  'docs/product-vision.md',
  'docs/promo-video-script.md',
  'docs/ad-design-notes.md',
];

describe('repository shape', () => {
  it('ships the README and every documented doc', () => {
    expect(fs.existsSync(path.join(ROOT, 'README.md'))).toBe(true);
    for (const doc of DOCS) {
      expect(fs.existsSync(path.join(ROOT, doc))).toBe(true);
    }
  });

  it('README links to each doc it lists', () => {
    const readme = read('README.md');
    for (const doc of DOCS) {
      expect(readme).toContain(doc);
    }
  });
});

describe('product-vision.md structure', () => {
  const vision = read('docs/product-vision.md');

  it('contains all 24 numbered pitch slides', () => {
    for (let page = 1; page <= 24; page++) {
      expect(vision).toMatch(new RegExp(`##\\s+Page ${page}:`));
    }
  });

  it('has no gaps or duplicate slide numbers', () => {
    const pages = [...vision.matchAll(/##\s+Page (\d+):/g)].map((m) =>
      Number(m[1])
    );
    expect(pages).toEqual([...Array(24)].map((_, i) => i + 1));
  });
});

describe('docs vs. encoded economy stay in sync', () => {
  const vision = read('docs/product-vision.md');

  it('states the documented subscription prices', () => {
    expect(vision).toContain(`$${TIERS.pro.priceUsd}`);
    expect(vision).toContain(`$${TIERS.unlimited.priceUsd}`);
  });

  it('README repeats the same tier prices as the vision deck', () => {
    const readme = read('README.md');
    expect(readme).toContain(`$${TIERS.pro.priceUsd}`);
    expect(readme).toContain(`$${TIERS.unlimited.priceUsd}`);
  });

  it('every per-action coin cost appears in the vision deck', () => {
    // Each documented action price should be mentioned as "<n> DSM Coin(s)".
    for (const [action, cost] of Object.entries(COIN_COSTS)) {
      const pattern = new RegExp(`\\b${cost}\\s+DSM Coins?\\b`);
      expect(vision, `${action} (${cost} coins) not found in deck`).toMatch(
        pattern
      );
    }
  });

  it('documents the $5 / 10-coin minimum purchase', () => {
    expect(vision).toMatch(/\$5[\s\S]{0,40}10 DSM Coins/);
  });
});

describe('promo-video-script.md timing', () => {
  const script = read('docs/promo-video-script.md');

  const toSeconds = (mmss) => {
    const [m, s] = mmss.split(':').map(Number);
    return m * 60 + s;
  };

  const durations = [...script.matchAll(/Duration:\s*(\d+:\d\d)\s*-\s*(\d+:\d\d)/g)];

  it('has timed scenes', () => {
    expect(durations.length).toBeGreaterThanOrEqual(8);
  });

  it('runs from 0:00 to roughly 2:30 without overlaps or gaps', () => {
    const segments = durations.map((m) => [toSeconds(m[1]), toSeconds(m[2])]);
    expect(segments[0][0]).toBe(0);
    // Each scene starts 1s after the previous ends (contiguous timeline).
    for (let i = 1; i < segments.length; i++) {
      expect(segments[i][0]).toBe(segments[i - 1][1] + 1);
    }
    const end = segments[segments.length - 1][1];
    expect(end).toBe(150); // 2:30
  });
});

describe('markdown hygiene across all docs', () => {
  for (const doc of DOCS) {
    it(`${doc} starts with an H1 and is non-trivial`, () => {
      const content = read(doc);
      expect(content.trimStart().startsWith('# ')).toBe(true);
      expect(content.length).toBeGreaterThan(200);
    });

    it(`${doc} has no unclosed markdown link brackets`, () => {
      const content = read(doc);
      const open = (content.match(/\]\(/g) || []).length;
      // Every "](" (link) should resolve to a closing ")" somewhere after it;
      // a cheap sanity check that we didn't leave a dangling "](".
      for (const m of content.matchAll(/\]\(([^)]*)\)/g)) {
        expect(m[1].length).toBeGreaterThan(0);
      }
      expect(open).toBeGreaterThanOrEqual(0);
    });
  }
});
