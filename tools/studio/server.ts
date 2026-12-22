#!/usr/bin/env node
// node tools/studio/server.ts [--port 8787] [--model sonnet]
// Local server for solidUI's /agui/studio: POST /generate {prompt, registry?} streams NDJSON events (see generate.ts).
// Dev only: it listens on 127.0.0.1, accepts requests from localhost pages only, and the model runs with no tools.
import http from "node:http";
import { generate } from "./generate.ts";

const arg = (n: string, d: string): string => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const PORT = Number(arg("--port", "8787")), MODEL = arg("--model", "sonnet");
const REGISTRIES = ["solidui", "minimal-ui"];
const localOrigin = (o: string | undefined) => /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(o || "");
let busy = 0; // each request starts a model process: keep it to a few at once

http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && !localOrigin(origin)) { res.writeHead(403).end("origin not allowed"); return; }
  const cors = origin ? { "access-control-allow-origin": origin, vary: "origin" } : {};
  if (req.method === "OPTIONS") { res.writeHead(204, { ...cors, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type" }).end(); return; }
  if (req.method === "GET" && req.url === "/health") { res.writeHead(200, { ...cors, "content-type": "application/json" }).end(JSON.stringify({ ok: true, model: MODEL, registries: REGISTRIES })); return; }
  if (req.method !== "POST" || req.url !== "/generate") { res.writeHead(404, cors).end(); return; }
  let body = "";
  for await (const chunk of req) { body += chunk; if (body.length > 20000) { res.writeHead(413, cors).end(); return; } }
  let j;
  try { j = JSON.parse(body); } catch { res.writeHead(400, cors).end("bad JSON"); return; }
  const prompt = typeof j.prompt === "string" ? j.prompt.trim() : "";
  const reg = j.registry ?? "solidui";
  if (!prompt || prompt.length > 2000 || !REGISTRIES.includes(reg)) { res.writeHead(400, cors).end("prompt (1-2000 chars) and a known registry are required"); return; }
  if (busy >= 3) { res.writeHead(429, cors).end("busy"); return; }
  busy++;
  res.writeHead(200, { ...cors, "content-type": "application/x-ndjson", "cache-control": "no-store" });
  const ac = new AbortController();
  res.on("close", () => ac.abort());
  try {
    for await (const ev of generate({ prompt, reg, model: MODEL, signal: ac.signal })) res.write(JSON.stringify(ev) + "\n");
  } catch (e) {
    res.write(JSON.stringify({ type: "done", ok: false, error: String((e as Error)?.message || e) }) + "\n");
  } finally { busy--; res.end(); }
}).listen(PORT, "127.0.0.1", () => console.log(`agui studio server on http://127.0.0.1:${PORT} (model ${MODEL})`));
