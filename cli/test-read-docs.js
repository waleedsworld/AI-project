#!/usr/bin/env node
'use strict';

/*
 * Zero-dependency test suite for read-docs. Exercises the robustness
 * behaviors: non-TTY plain output, --no-color, narrow-width wrapping with no
 * overflow, fuzzy/number lookup, error handling + exit codes, and EPIPE.
 */

const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');
const path = require('path');

const CLI = path.join(__dirname, 'read-docs.js');
const ANSI = /\[[0-9;]*m/;

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok  - ' + name);
  } catch (err) {
    console.error('  FAIL - ' + name + '\n        ' + err.message);
    process.exitCode = 1;
  }
}

function run(args, opts) {
  opts = opts || {};
  const res = spawnSync(process.execPath, [CLI].concat(args), {
    encoding: 'utf8',
    env: Object.assign({}, process.env, opts.env || {}),
    input: opts.input,
  });
  return res;
}

// --- non-TTY output is plain (no ANSI), since spawnSync stdout is a pipe ---
test('piped output contains no ANSI color codes', () => {
  const { stdout, status } = run(['product-vision']);
  assert.strictEqual(status, 0, 'exit 0');
  assert.ok(!ANSI.test(stdout), 'stdout should have no ANSI escapes when piped');
  assert.ok(/PRODUCT VISION/.test(stdout), 'heading rendered');
});

// --- --no-color forces plain even if colors were somehow on ---
test('--no-color yields no ANSI', () => {
  const { stdout } = run(['product-vision', '--no-color'], { env: { FORCE_COLOR: '1' } });
  assert.ok(!ANSI.test(stdout), 'no ANSI with --no-color even with FORCE_COLOR=1');
});

// --- NO_COLOR env is honored ---
test('NO_COLOR env disables color', () => {
  const { stdout } = run(['product-vision'], { env: { NO_COLOR: '1', FORCE_COLOR: '1' } });
  assert.ok(!ANSI.test(stdout), 'NO_COLOR wins');
});

// --- narrow width never overflows ---
test('--width 30 never exceeds 30 visible columns', () => {
  const { stdout } = run(['product-vision', '--width', '30', '--no-color']);
  for (const line of stdout.split('\n')) {
    const visible = line.replace(new RegExp(ANSI.source, 'g'), '');
    assert.ok(visible.length <= 30, `line "${visible}" (${visible.length}) exceeds 30`);
  }
});

// --- extreme narrow width still works (clamped, no crash, no overflow) ---
test('--width 1 clamps and does not crash or overflow badly', () => {
  const { stdout, status } = run(['promo', '--width', '1', '--no-color']);
  assert.strictEqual(status, 0);
  // clamped to MIN_WIDTH (20)
  for (const line of stdout.split('\n')) {
    assert.ok(line.replace(new RegExp(ANSI.source, 'g'), '').length <= 20);
  }
});

// --- fuzzy match: unique substring resolves ---
test('fuzzy "promo" resolves to promo-video-script', () => {
  const { stdout, status } = run(['promo', '--no-color']);
  assert.strictEqual(status, 0);
  assert.ok(/TRAILER|SCRIPT|Video|trailer|script/i.test(stdout), 'promo doc content present');
});

// --- number selection works ---
test('numeric selector "1" reads the first doc', () => {
  const list = run(['--list', '--no-color']).stdout;
  assert.ok(/1\s+\S+/.test(list), 'list shows numbered entries');
  const { status } = run(['1', '--no-color']);
  assert.strictEqual(status, 0);
});

// --- no args lists docs ---
test('no args prints the doc list', () => {
  const { stdout, status } = run(['--no-color']);
  assert.strictEqual(status, 0);
  assert.ok(/Available docs/.test(stdout));
});

// --- unknown doc -> exit 1 with helpful message on stderr ---
test('unknown doc exits 1 with guidance', () => {
  const { status, stderr } = run(['does-not-exist', '--no-color']);
  assert.strictEqual(status, 1);
  assert.ok(/No doc matches/.test(stderr), 'error message');
  assert.ok(/Available docs/.test(stderr), 'lists alternatives');
});

// --- unknown flag -> exit 2 ---
test('unknown option exits 2', () => {
  const { status, stderr } = run(['--frobnicate']);
  assert.strictEqual(status, 2);
  assert.ok(/Unknown option/.test(stderr));
});

// --- invalid width -> exit 2 with message ---
test('invalid --width exits 2', () => {
  const { status, stderr } = run(['--width', 'abc']);
  assert.strictEqual(status, 2);
  assert.ok(/Invalid --width/.test(stderr));
});

// --- help and version ---
test('--help prints usage and exits 0', () => {
  const { stdout, status } = run(['--help', '--no-color']);
  assert.strictEqual(status, 0);
  assert.ok(/USAGE/.test(stdout) && /OPTIONS/.test(stdout));
});
test('--version prints a version', () => {
  const { stdout, status } = run(['--version']);
  assert.strictEqual(status, 0);
  assert.ok(/\d+\.\d+\.\d+/.test(stdout.trim()));
});

// --- EPIPE: piping into a reader that closes early must not crash ---
test('EPIPE via head closes cleanly (no crash output)', () => {
  const res = spawnSync('sh', ['-c', `"${process.execPath}" "${CLI}" product-vision --no-color | head -n 2`], {
    encoding: 'utf8',
  });
  assert.strictEqual(res.status, 0, 'pipeline exits 0');
  assert.ok(!/EPIPE|Error:/.test(res.stderr || ''), 'no error leaked: ' + res.stderr);
});

// --- width flag equals form ---
test('--width=40 form works', () => {
  const { stdout, status } = run(['product-vision', '--width=40', '--no-color']);
  assert.strictEqual(status, 0);
  for (const line of stdout.split('\n')) {
    assert.ok(line.length <= 40);
  }
});

console.log('\n' + passed + ' checks passed' + (process.exitCode ? ' (with failures)' : ''));
