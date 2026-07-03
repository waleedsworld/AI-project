# Income Intensifier — Concept Vault (site)

A zero-dependency static site that presents the concept vault as a premium pitch page:
the 30-second idea, the intelligence pipeline, the subscription tiers, an interactive
**DSM Coins** cost calculator, the launch-trailer timeline, and the motion-graphics playbook.

Everything lives in three files — `index.html`, `styles.css`, `app.js` — plus fonts from
Google Fonts. There is no build step.

## Run it

```bash
# from this folder
python3 -m http.server 5173      # then open http://localhost:5173
# or
npm run dev                      # uses `npx serve`
```

## Design notes

- **Aesthetic:** editorial-luxury dark — warm near-black, gold "money" accent, mint "AI"
  accent. Fraunces display serif, Newsreader body, IBM Plex Mono for data.
- **Atmosphere:** grain overlay + drifting gradient glows.
- **Motion:** staggered hero reveal, scroll-triggered section reveals, count-up stats,
  animated pipeline glyphs (sparkline draw, growing bars, spinning dial), a flipping coin.
- **Interactive:** the DSM Coins calculator (`app.js`) totals coins and dollars live at the
  documented rate of 10 coins per $5 (50¢/coin). Illustrative concept pricing only.
- **Accessibility:** honors `prefers-reduced-motion`; keyboard-focusable controls with ARIA labels.
