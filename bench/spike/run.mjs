import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import puppeteer from "puppeteer-core";

const dist = path.resolve("dist");
const mime = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  const f = path.join(dist, u.pathname === "/" ? "index.html" : u.pathname);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, {
    "content-type": mime[path.extname(f)] || "application/octet-stream",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-embedder-policy": "require-corp",
    "cache-control": "public, max-age=3600",
  });
  fs.createReadStream(f).pipe(res);
}).listen(0);
await new Promise((r) => server.once("listening", r));
const base = `http://localhost:${server.address().port}`;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--js-flags=--expose-gc", "--enable-precise-memory-info", "--no-first-run", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"],
});
const ver = await browser.version();

async function load(v, mode, cacheOff) {
  const page = await browser.newPage();
  await page.setCacheEnabled(!cacheOff);
  await page.goto(`${base}/?v=${v}&mode=${mode}`, { waitUntil: "load" });
  await page.waitForFunction("window.__result", { timeout: 120000 });
  const r = await page.evaluate("window.__result");
  await page.close();
  if (r.error) throw new Error(v + ": " + r.error);
  return r;
}
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const variants = ["a", "b", "c"];
const out = { chrome: ver, startup: {}, suite: {}, sizes: {} };

// prime the HTTP cache once for the "warm" runs
for (const v of variants) await load(v, "startup", false);
for (const v of variants) {
  out.startup[v] = { cold: [], warm: [] };
}
for (let i = 0; i < 15; i++) for (const v of variants) {
  out.startup[v].cold.push((await load(v, "startup", true)).startup);
  out.startup[v].warm.push((await load(v, "startup", false)).startup);
}
const RUNS = 5;
for (const v of variants) out.suite[v] = [];
for (let i = 0; i < RUNS; i++) for (const v of variants) out.suite[v].push(await load(v, "suite", true));
await browser.close(); server.close();

for (const [v, files] of Object.entries({ a: ["a.js"], b: ["b.js", "b.wasm"], c: ["c.js", "c.wasm"] })) {
  let raw = 0, gz = 0, br = 0;
  for (const f of files) {
    const buf = fs.readFileSync(path.join(dist, f));
    raw += buf.length; gz += zlib.gzipSync(buf, { level: 9 }).length;
    br += zlib.brotliCompressSync(buf).length;
  }
  out.sizes[v] = { raw, gzip: gz, brotli: br };
}
fs.writeFileSync("results.json", JSON.stringify(out, null, 1));

const m = (v, f) => med(out.suite[v].map(f));
const rows = [
  ["Download raw (KB)", (v) => (out.sizes[v].raw / 1024).toFixed(1)],
  ["Download gzip (KB)", (v) => (out.sizes[v].gzip / 1024).toFixed(1)],
  ["Download brotli (KB)", (v) => (out.sizes[v].brotli / 1024).toFixed(1)],
  ["Startup cold cache, median (ms)", (v) => med(out.startup[v].cold).toFixed(1)],
  ["Startup warm cache, median (ms)", (v) => med(out.startup[v].warm).toFixed(1)],
  ["Mount 10k nodes, script only (ms)", (v) => m(v, (r) => r.mountSyncMs.median).toFixed(2)],
  ["Mount 10k nodes, +forced layout (ms)", (v) => m(v, (r) => r.mountLayoutMs.median).toFixed(2)],
  ["Single update event->DOM (us)", (v) => m(v, (r) => r.singleUpdateUs.median).toFixed(2)],
  ["Burst 1k signals, one flush (ms)", (v) => m(v, (r) => r.burst1kMs.median).toFixed(3)],
  ["Burst 1k signals, +layout (ms)", (v) => m(v, (r) => r.burst1kLayoutMs.median).toFixed(3)],
  ["JS heap delta after mount (KB)", (v) => (m(v, (r) => r.jsHeapDeltaAfterMountBytes) / 1024).toFixed(0)],
  ["WASM linear memory (KB)", (v) => (m(v, (r) => r.wasmLinearMemoryBytes) / 1024).toFixed(0)],
];
console.log(ver, "|", process.platform, process.arch);
console.log("metric".padEnd(40), "A TS".padStart(10), "B Rust+web-sys".padStart(16), "C Rust+batched".padStart(16));
for (const [name, f] of rows) console.log(name.padEnd(40), f("a").padStart(10), f("b").padStart(16), f("c").padStart(16));
