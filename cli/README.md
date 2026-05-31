# read-docs — robust terminal reader for the concept vault

A tiny, **zero-dependency** CLI that renders the Markdown docs in `docs/`
legibly in any terminal. Nothing to install — it uses only the Node standard
library.

```bash
# from the repo root
node cli/read-docs.js                 # list the docs
node cli/read-docs.js product-vision  # read the pitch deck
node cli/read-docs.js promo           # fuzzy match -> promo-video-script
node cli/read-docs.js 1               # pick by number (from --list)

# or, if you like:
npm run read -- product-vision
```

## Why it exists

It is deliberately hardened for real-world terminal conditions:

- **Adapts to terminal width** — wraps to `process.stdout.columns`, clamped to a
  readable range, with a sane 80-col fallback when the width is unknown.
- **Pipe / non-TTY aware** — piping into `less`, `head`, or a file produces
  clean plain text with **no ANSI escapes**. `… | head -n 5` won't crash (EPIPE
  is handled).
- **`--no-color` / `NO_COLOR` / `FORCE_COLOR`** all respected.
- **Cross-platform paths** — resolves `docs/` relative to the script via
  `path.join`, so it works from any working directory and on Windows.
- **Clear errors, correct exit codes** — unknown doc → `1`, bad flags → `2`,
  and never a raw stack trace.

## Options

| Option | Effect |
|--------|--------|
| `-l, --list` | List available docs. |
| `-w, --width N` | Wrap to N columns (default: terminal width, else 80). |
| `--no-color` | Disable ANSI colors. |
| `--plain` | Plain text, no color or styling. |
| `-h, --help` | Show help. |
| `-v, --version` | Show version. |

## Tests

```bash
npm test        # or: node cli/test-read-docs.js
```

The suite covers non-TTY plain output, color toggles, narrow-width wrapping
(no overflow), fuzzy/number lookup, error paths + exit codes, and EPIPE.
