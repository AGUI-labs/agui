// The project's own server, plain Node (no packages): the API under /api, and the built site (dist/) for every other address.
//   npm run dev     this server and agui dev together; agui dev sends /api to it (agui.json "proxy")
//   npm run build   agui build writes dist/
//   npm start       this server alone: the API and dist/ on http://localhost:8787 (PORT to change it)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8787);
const DIST = path.resolve("dist");

// The data. It lives in memory: restart the server and it starts again. Swap it for a database when you need one.
const users = [
  { id: 1, name: "Ada Lovelace", email: "ada@example.com" },
  { id: 2, name: "Alan Turing", email: "alan@example.com" },
  { id: 3, name: "Grace Hopper", email: "grace@example.com" },
];
let nextId = 4;

// The API: "METHOD /path" -> (request body) => [status, JSON answer]. Add a route here, then call it from src/api/.
const routes = {
  "GET /api/users": () => [200, users],
  "POST /api/users": (body) => {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 100) return [400, { error: "name: give 1 to 100 characters" }];
    const user = { id: nextId++, name, email: name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "") + "@example.com" };
    users.push(user);
    return [201, user];
  },
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".wasm": "application/wasm", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };

const send = (res, status, type, body) => { res.writeHead(status, { "content-type": type, "cache-control": "no-store" }); res.end(body); };
const json = (res, status, value) => send(res, status, "application/json", JSON.stringify(value));

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const parts = [];
    req.on("data", (c) => { size += c.length; if (size > 1 << 20) { reject(new Error("body too large")); req.destroy(); } else parts.push(c); });
    req.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
    req.on("error", reject);
  });
}

// A file of dist/ for an address; an address without a file extension is a page (dist/<route>/index.html, else dist/index.html).
function siteFile(urlPath) {
  const rel = decodeURIComponent(urlPath).replace(/^\/+/, "");
  const file = path.resolve(DIST, rel);
  if (!file.startsWith(DIST)) return null;
  if (path.extname(rel)) return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
  const page = path.join(file, "index.html");
  return fs.existsSync(page) ? page : path.join(DIST, "index.html");
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      const route = routes[`${req.method} ${url.pathname}`];
      if (!route) return json(res, 404, { error: `no route ${req.method} ${url.pathname}` });
      const text = req.method === "GET" || req.method === "HEAD" ? "" : await readBody(req);
      let body = null;
      if (text) { try { body = JSON.parse(text); } catch { return json(res, 400, { error: "the body is not JSON" }); } }
      const [status, value] = await route(body, url);
      return json(res, status, value);
    }
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "text/plain", "only GET and HEAD");
    const file = siteFile(url.pathname);
    if (!file || !fs.existsSync(file)) return send(res, 404, "text/plain", fs.existsSync(DIST) ? "not found" : "no dist/ yet: run npm run build (or use npm run dev while you work)");
    send(res, 200, TYPES[path.extname(file)] || "application/octet-stream", fs.readFileSync(file));
  } catch (e) {
    json(res, 500, { error: String(e.message || e) });
  }
}).listen(PORT, () => console.log(`  API and site on http://localhost:${PORT}/  (the API: http://localhost:${PORT}/api/users)`));
