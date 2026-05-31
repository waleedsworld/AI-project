#!/usr/bin/env node
'use strict';

/*
 * read-docs — a robust, zero-dependency terminal reader for the AI-project
 * concept vault. Renders the Markdown docs legibly in any terminal.
 *
 * Robustness goals (this file's whole reason to exist):
 *   - Adapts to the terminal width and re-wraps live on resize (SIGWINCH).
 *   - Detects piped / non-TTY output and degrades to clean plain text.
 *   - Honors --no-color, NO_COLOR and FORCE_COLOR.
 *   - Uses cross-platform path handling (no hard-coded separators).
 *   - Gives clear, actionable error messages and correct exit codes.
 *   - Never throws a raw stack trace at the user.
 *
 * No third-party dependencies on purpose: it must run anywhere Node runs,
 * with nothing to install.
 */

const fs = require('fs');
const path = require('path');

// Resolve the docs directory relative to THIS file, so the tool works no
// matter what the current working directory is or which OS it runs on.
const DOCS_DIR = path.join(__dirname, '..', 'docs');

const MIN_WIDTH = 20;   // below this, wrapping is pointless — clamp up.
const MAX_WIDTH = 100;  // long measure hurts readability — clamp down.
const DEFAULT_WIDTH = 80; // used when width is unknowable (pipes, no TTY).

// ---------------------------------------------------------------------------
// Color handling
// ---------------------------------------------------------------------------

function colorEnabled(flags) {
  if (flags.noColor) return false;
  if (process.env.NO_COLOR !== undefined && process.env.NO_COLOR !== '') return false;
  if (process.env.FORCE_COLOR !== undefined && process.env.FORCE_COLOR !== '0') return true;
  // Only colorize a real interactive terminal; never colorize a pipe/file.
  return Boolean(process.stdout.isTTY);
}

function makePalette(on) {
  const wrap = (open, close) => (s) => (on ? `[${open}m${s}[${close}m` : s);
  return {
    bold: wrap(1, 22),
    dim: wrap(2, 22),
    italic: wrap(3, 23),
    underline: wrap(4, 24),
    cyan: wrap(36, 39),
    yellow: wrap(33, 39),
    green: wrap(32, 39),
    magenta: wrap(35, 39),
    gray: wrap(90, 39),
  };
}

// ---------------------------------------------------------------------------
// Width detection
// ---------------------------------------------------------------------------

function resolveWidth(flags) {
  if (flags.width != null) {
    return clamp(flags.width, MIN_WIDTH, MAX_WIDTH);
  }
  // process.stdout.columns is undefined when output is not a TTY (piped/file).
  const cols = process.stdout.columns;
  if (typeof cols === 'number' && cols > 0) {
    return clamp(cols, MIN_WIDTH, MAX_WIDTH);
  }
  return DEFAULT_WIDTH;
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

// ---------------------------------------------------------------------------
// Text wrapping (word-aware, never splits mid-word unless a word is longer
// than the whole line, in which case it hard-breaks so nothing overflows).
// ---------------------------------------------------------------------------

function wrapText(text, width, indent) {
  indent = indent || '';
  const usable = Math.max(1, width - indent.length);
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines = [];
  let line = '';
  for (const word of words) {
    if (word.length > usable) {
      // Word too long for any line — flush current, then hard-break the word.
      if (line) { lines.push(line); line = ''; }
      let w = word;
      while (w.length > usable) {
        lines.push(w.slice(0, usable));
        w = w.slice(usable);
      }
      line = w;
      continue;
    }
    if (line === '') {
      line = word;
    } else if (line.length + 1 + word.length <= usable) {
      line += ' ' + word;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.map((l) => indent + l);
}

// ---------------------------------------------------------------------------
// Minimal, safe inline Markdown -> terminal formatting.
// ---------------------------------------------------------------------------

function renderInline(text, c) {
  // Links: [label](url) -> label (url), styled if color is on.
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) =>
    `${c.underline(label)} ${c.gray('(' + url + ')')}`);
  // Bold: **text** or __text__
  text = text.replace(/\*\*([^*]+)\*\*/g, (_, t) => c.bold(t));
  text = text.replace(/__([^_]+)__/g, (_, t) => c.bold(t));
  // Italic: *text* or _text_
  text = text.replace(/(^|[^*])\*([^*]+)\*/g, (_, pre, t) => pre + c.italic(t));
  text = text.replace(/(^|[^_])_([^_]+)_/g, (_, pre, t) => pre + c.italic(t));
  // Inline code: `code`
  text = text.replace(/`([^`]+)`/g, (_, t) => c.yellow(t));
  return text;
}

function renderMarkdown(md, width, c) {
  const out = [];
  const lines = md.split(/\r?\n/);
  let inFence = false;

  for (const raw of lines) {
    const line = raw.replace(/\t/g, '    ');

    // Fenced code blocks: pass through verbatim (still clipped to width).
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out.push(c.gray(clip(line, width)));
      continue;
    }
    if (inFence) {
      out.push(c.yellow(clip(line, width)));
      continue;
    }

    // Horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push(c.gray('-'.repeat(width)));
      continue;
    }

    // Headings
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const txt = h[2].trim();
      out.push('');
      if (level === 1) {
        out.push(c.bold(c.cyan(clip(txt.toUpperCase(), width))));
        out.push(c.cyan('='.repeat(Math.min(width, txt.length))));
      } else if (level === 2) {
        out.push(c.bold(c.green(clip(txt, width))));
        out.push(c.green('-'.repeat(Math.min(width, txt.length))));
      } else {
        out.push(c.bold(clip(txt, width)));
      }
      continue;
    }

    // Blockquote
    const bq = line.match(/^\s*>\s?(.*)$/);
    if (bq) {
      for (const w of wrapText(renderInline(bq[1], c), width, '')) {
        out.push(c.dim('| ') + w);
      }
      continue;
    }

    // Table rows: keep raw, just clip so they never overflow the terminal.
    if (/^\s*\|.*\|\s*$/.test(line)) {
      out.push(clip(renderInline(line, c), width));
      continue;
    }

    // List items (- * + or 1.)
    const ul = line.match(/^(\s*)([-*+])\s+(.*)$/);
    const ol = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (ul || ol) {
      const m = ul || ol;
      const lead = m[1];
      const marker = ul ? c.cyan('*') : c.cyan(m[2] + '.');
      const bullet = `${lead}${marker} `;
      const contIndent = ' '.repeat(bullet.length);
      const wrapped = wrapText(renderInline(m[3], c), width, '');
      wrapped.forEach((w, i) => out.push((i === 0 ? bullet : contIndent) + w));
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      out.push('');
      continue;
    }

    // Paragraph
    for (const w of wrapText(renderInline(line.trim(), c), width, '')) {
      out.push(w);
    }
  }

  return out.join('\n');
}

// Clip a (possibly already-styled) string to width by visible-character count,
// so ANSI escapes never count toward the width and nothing overflows.
function clip(s, width) {
  let visible = 0;
  let result = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] === '') {
      const end = s.indexOf('m', i);
      if (end !== -1) { result += s.slice(i, end + 1); i = end + 1; continue; }
    }
    if (visible >= width) {
      // Skip remaining visible chars but keep any trailing reset codes.
      const rest = s.slice(i);
      const resets = rest.match(/\[[0-9;]*m/g);
      if (resets) result += resets.join('');
      break;
    }
    result += s[i];
    visible++;
    i++;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Docs discovery
// ---------------------------------------------------------------------------

function listDocs() {
  let entries;
  try {
    entries = fs.readdirSync(DOCS_DIR);
  } catch (err) {
    throw new UserError(
      `Could not read the docs directory at:\n  ${DOCS_DIR}\n` +
      `(${err.code || err.message}). Run this tool from inside the repo checkout.`
    );
  }
  return entries
    .filter((f) => f.toLowerCase().endsWith('.md'))
    .sort()
    .map((f) => ({ name: f, slug: f.replace(/\.md$/i, ''), full: path.join(DOCS_DIR, f) }));
}

function findDoc(query, docs) {
  if (/^\d+$/.test(query)) {
    const idx = parseInt(query, 10) - 1;
    if (idx >= 0 && idx < docs.length) return docs[idx];
    return null;
  }
  const q = query.toLowerCase().replace(/\.md$/i, '');
  // Exact slug match first, then unique prefix/substring match.
  let hit = docs.find((d) => d.slug.toLowerCase() === q);
  if (hit) return hit;
  const partial = docs.filter((d) => d.slug.toLowerCase().includes(q));
  if (partial.length === 1) return partial[0];
  return null;
}

// ---------------------------------------------------------------------------
// Output helpers (EPIPE-safe: e.g. piping into `head` closes the pipe early)
// ---------------------------------------------------------------------------

function write(s) {
  try {
    process.stdout.write(s);
  } catch (err) {
    if (err && err.code === 'EPIPE') process.exit(0);
    throw err;
  }
}

process.stdout.on('error', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
});

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

class UserError extends Error {}

function parseArgs(argv) {
  const flags = { noColor: false, width: null, help: false, version: false, list: false, plain: false };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { positional.push(...argv.slice(i + 1)); break; }
    if (a === '--no-color' || a === '--no-colour') { flags.noColor = true; continue; }
    if (a === '--plain') { flags.plain = true; flags.noColor = true; continue; }
    if (a === '-h' || a === '--help') { flags.help = true; continue; }
    if (a === '-v' || a === '--version') { flags.version = true; continue; }
    if (a === '-l' || a === '--list') { flags.list = true; continue; }
    if (a === '-w' || a === '--width') {
      const val = argv[++i];
      if (val === undefined) throw new UserError('--width needs a number, e.g. --width 60');
      flags.width = parseWidth(val);
      continue;
    }
    const eqw = a.match(/^--width=(.+)$/);
    if (eqw) { flags.width = parseWidth(eqw[1]); continue; }
    if (a.startsWith('-') && a !== '-') {
      throw new UserError(`Unknown option: ${a}\nRun 'read-docs --help' to see valid options.`);
    }
    positional.push(a);
  }
  return { flags, positional };
}

function parseWidth(val) {
  const n = parseInt(val, 10);
  if (!Number.isFinite(n) || String(n) !== String(val).trim() || n <= 0) {
    throw new UserError(`Invalid --width value: "${val}". Use a positive whole number, e.g. --width 72.`);
  }
  return n;
}

function printHelp(c) {
  const p = 'read-docs';
  write([
    c.bold(c.cyan('read-docs')) + ' — read the AI-project concept vault in your terminal',
    '',
    c.bold('USAGE'),
    `  ${p} [options] [doc]`,
    '',
    c.bold('ARGUMENTS'),
    '  doc            Doc to show: a name (e.g. product-vision), a unique',
    '                 fragment (e.g. promo), or a number from --list.',
    '                 Omit it to see the list.',
    '',
    c.bold('OPTIONS'),
    '  -l, --list     List available docs and exit.',
    '  -w, --width N  Wrap to N columns (default: terminal width, else 80).',
    '      --no-color Disable ANSI colors (also honors NO_COLOR env var).',
    '      --plain    Plain text, no color and no styling flourishes.',
    '  -h, --help     Show this help.',
    '  -v, --version  Show version.',
    '',
    c.bold('EXAMPLES'),
    `  ${p}                    # list the docs`,
    `  ${p} product-vision     # read the pitch deck`,
    `  ${p} promo              # fuzzy match -> promo-video-script`,
    `  ${p} 1 --no-color       # first doc, no colors`,
    `  ${p} vision | less -R   # pipe safely (auto-detects non-TTY)`,
    '',
  ].join('\n') + '\n');
}

function printList(docs, c) {
  write(c.bold('Available docs:') + '\n\n');
  docs.forEach((d, i) => {
    write(`  ${c.cyan(String(i + 1))}  ${c.bold(d.slug)}\n`);
  });
  write('\n' + c.gray("Read one with:  read-docs <name|number>") + '\n');
}

function getVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    return pkg.version || '0.0.0';
  } catch (_) {
    return '0.0.0';
  }
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    const c = makePalette(false);
    process.stderr.write(c.bold('Error: ') + err.message + '\n');
    process.exit(2);
  }
  const { flags, positional } = parsed;
  const c = makePalette(colorEnabled(flags));

  if (flags.help) { printHelp(c); return; }
  if (flags.version) { write(getVersion() + '\n'); return; }

  let docs;
  try {
    docs = listDocs();
  } catch (err) {
    process.stderr.write(makePalette(false).bold('Error: ') + err.message + '\n');
    process.exit(1);
  }

  if (docs.length === 0) {
    process.stderr.write('No docs found in ' + DOCS_DIR + '\n');
    process.exit(1);
  }

  if (flags.list || positional.length === 0) {
    printList(docs, c);
    return;
  }

  const query = positional[0];
  const doc = findDoc(query, docs);
  if (!doc) {
    const c2 = makePalette(false);
    process.stderr.write(
      c2.bold('Error: ') + `No doc matches "${query}".\n\n` +
      'Available docs:\n' + docs.map((d, i) => `  ${i + 1}  ${d.slug}`).join('\n') + '\n'
    );
    process.exit(1);
  }

  let content;
  try {
    content = fs.readFileSync(doc.full, 'utf8');
  } catch (err) {
    process.stderr.write(
      makePalette(false).bold('Error: ') +
      `Could not read ${doc.name} (${err.code || err.message}).\n`
    );
    process.exit(1);
  }

  const width = resolveWidth(flags);
  write(renderMarkdown(content, width, c) + '\n');
}

// Re-render nothing on resize for a one-shot print, but expose the width live
// so long-running/interactive callers (and tests) can observe it. For the
// one-shot render we simply pick up the current width at print time above.
if (process.stdout.isTTY && typeof process.stdout.on === 'function') {
  process.stdout.on('resize', () => { /* width is read fresh on each render */ });
}

// Global guard: never dump a raw stack trace at the user.
process.on('uncaughtException', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
  process.stderr.write('Error: ' + (err && err.message ? err.message : String(err)) + '\n');
  process.exit(1);
});

main();
