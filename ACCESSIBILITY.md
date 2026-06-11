# Accessibility & Performance Notes

This concept vault now ships as a small, static, **zero-dependency** website
(`index.html` + `assets/`). Accessibility and performance were the design
constraints, not an afterthought. This doc records the decisions so they survive.

## Run it

```bash
npm run dev       # serves the repo on http://localhost:8532 (pure Node, no installs)
npm run build     # emits dist/ — lightly minified, deploy-ready (CF Pages / any static host)
npm run preview   # serves the built dist/
```

There is nothing to `npm install`: the dev server, build step, and site have
**no runtime and no build dependencies**. That is the performance thesis, made
literal.

## Performance

- **Zero dependencies, zero web fonts.** No framework, no bundler, no CDN, no
  network font fetch. Fonts use refined system stacks (an editorial serif for
  display, mono for accents), so first paint needs only local resources.
- **Critical payload ≈ 24 KB uncompressed** (HTML + CSS + JS combined), and far
  less over gzip/brotli.
- **No render-blocking JavaScript.** `app.js` is `defer`-loaded and is strictly
  progressive enhancement — the page is fully readable and navigable with JS
  disabled or failed.
- **No layout thrash.** Reveal animations are GPU-friendly (`opacity`/`transform`
  only) and driven by a single `IntersectionObserver` that unobserves each
  element after it fires.
- **Anti-FOUC theme.** A tiny inline script applies the saved theme before first
  paint so there is no light/dark flash.

## Accessibility

- **Semantic landmarks:** `header[role=banner]`, `nav[aria-label]`, `main`,
  `footer[role=contentinfo]`, plus sectioning `article`/`section` with
  `aria-labelledby`. One `<h1>`; heading levels never skip.
- **Skip link** is the first focusable element and jumps to `#main`.
- **Keyboard first:** visible `:focus-visible` rings everywhere; the wide pricing
  table is a focusable, labelled scroll region (`role=region`, `tabindex=0`) so
  keyboard users can pan it.
- **`prefers-reduced-motion: reduce`** disables all reveal transitions, smooth
  scroll, and micro-interactions.
- **`prefers-color-scheme`** drives the default theme; a toggle
  (`aria-pressed`, dynamic `aria-label`) lets users override it, persisted in
  `localStorage`.
- **`forced-colors` (Windows High Contrast)** is handled so focus and key UI stay
  visible.
- **Data tables** use `<caption>`, `scope="col"`/`scope="row"`, and a
  visually-hidden caption for screen-reader context.
- Decorative elements (grain texture, numerals, icons) are `aria-hidden`.

## Verified

Rendered on Chromium (Playwright `chromium_headless_shell-1228`) at desktop
(1280w), mobile (390w), and in both light and dark themes. Confirmed: JS
enhancement applies, reveals fire, landmarks/ARIA/table scopes are present, the
no-JS fallback shows all content, and the dev server rejects path traversal.
