// Zero-dependency static file server.
// Usage: node scripts/serve.mjs [rootDir] [port]
// Defaults: serves the repo root on port 8532.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(process.argv[2] || ".");
const PORT = Number(process.argv[3] || process.env.PORT || 8532);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

async function resolvePath(urlPath) {
  // Strip query/hash, decode, and prevent path traversal outside ROOT.
  const clean = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  let target = normalize(join(ROOT, clean));
  if (target !== ROOT && !target.startsWith(ROOT + sep)) return null; // traversal guard
  try {
    const s = await stat(target);
    if (s.isDirectory()) target = join(target, "index.html");
    return target;
  } catch {
    return target; // let the read fail into a 404
  }
}

const server = createServer(async (req, res) => {
  const filePath = await resolvePath(req.url || "/");
  if (!filePath) {
    res.writeHead(403).end("403 Forbidden");
    return;
  }
  try {
    const data = await readFile(filePath);
    const type = TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "content-type": type,
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
    });
    res.end(data);
  } catch {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end("<h1>404 — not found</h1>");
  }
});

server.listen(PORT, () => {
  console.log(`Serving ${ROOT} → http://localhost:${PORT}`);
});
