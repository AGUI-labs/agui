#!/usr/bin/env node
// Serves site/dist locally:  node site/serve.ts [port]   then open http://localhost:4300
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const port = Number(process.argv[2] || process.env.PORT || 4300);
const mime: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
if (!fs.existsSync(dist)) { console.error("no site/dist yet: run  node site/build.ts"); process.exit(1); }
http.createServer((req, res) => {
  let f = path.join(dist, decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
  if (!f.startsWith(dist)) return res.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) return res.writeHead(404, { "content-type": mime[".html"] }).end(fs.readFileSync(path.join(dist, "404.html")));
  res.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`AGUI docs: http://localhost:${port}`));
