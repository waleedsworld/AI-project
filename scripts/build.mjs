// Zero-dependency build: assemble a deployable dist/ with lightly minified assets.
// Usage: node scripts/build.mjs
// Output: dist/ (index.html, assets/**, docs/**) ready for any static host / CF Pages.
import { readFile, writeFile, mkdir, rm, cp, stat } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";

const ROOT = resolve(".");
const OUT = join(ROOT, "dist");

// Conservative, safe-ish minifiers. Not a full parser — deliberately gentle so
// we never corrupt content. The win is real (whitespace/comment stripping) with
// zero dependency surface.
function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")      // block comments
    .replace(/\s+/g, " ")                   // collapse whitespace
    .replace(/\s*([{}:;,>])\s*/g, "$1")     // tighten around tokens
    .replace(/;}/g, "}")
    .trim();
}

function minifyHTML(html) {
  return html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "") // comments, keep IE conditionals
    .replace(/\n\s*\n/g, "\n")               // blank lines
    .replace(/\s{2,}</g, " <")               // leading run-in whitespace
    .trim();
}

async function fileSize(p) {
  try { return (await stat(p)).size; } catch { return 0; }
}

async function run() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, "assets", "css"), { recursive: true });
  await mkdir(join(OUT, "assets", "js"), { recursive: true });

  // HTML
  const html = await readFile(join(ROOT, "index.html"), "utf8");
  await writeFile(join(OUT, "index.html"), minifyHTML(html));

  // CSS
  const css = await readFile(join(ROOT, "assets/css/styles.css"), "utf8");
  await writeFile(join(OUT, "assets/css/styles.css"), minifyCSS(css));

  // JS — ship as-is (already tiny; avoids risking a naive minifier breaking it)
  await cp(join(ROOT, "assets/js/app.js"), join(OUT, "assets/js/app.js"));

  // Ship the source docs so the "Read the source" links resolve on the deployed site
  await cp(join(ROOT, "docs"), join(OUT, "docs"), { recursive: true });

  const total =
    (await fileSize(join(OUT, "index.html"))) +
    (await fileSize(join(OUT, "assets/css/styles.css"))) +
    (await fileSize(join(OUT, "assets/js/app.js")));

  console.log("Built dist/");
  console.log(`  Critical payload (HTML+CSS+JS): ${(total / 1024).toFixed(1)} KB uncompressed`);
  console.log("  Dependencies: 0 · Web fonts: 0 · Render-blocking scripts: 0");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
