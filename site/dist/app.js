// Luna docs site: hash routes, live examples (real compiler + real runtime, both wasm), playground. No framework, no build step for this file.
import { mount, solidUi } from "./vendor/web/index.mjs";
import initCompiler, { check } from "./vendor/web/compiler-esm/luna_compiler_wasm.js";

const SITE = window.SITE; // { lives: [{code,title,mock,rows}], samples: [{name,code}], mocks: {name: {url: {delayMs, body}}} }
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// ---- compiler ----
let compilerReady, manifestText;
function ready() {
  compilerReady ??= (async () => { await initCompiler(); manifestText = await (await fetch("manifest.json")).text(); })();
  return compilerReady;
}
async function compile(doc) { await ready(); return JSON.parse(check(doc, manifestText, true)); }

// ---- fake servers for API examples ----
function mockFetch(table) {
  return (input) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const m = table[url];
    return new Promise((res) => setTimeout(() => res(m ? new Response(JSON.stringify(m.body), { status: 200 }) : new Response("not found", { status: 404 })), m?.delayMs ?? 0));
  };
}
const ALL_MOCKS = Object.assign({}, ...Object.values(SITE.mocks));

// ---- one editable example ----
function buildLive(host, { code, title, mock, tall }) {
  host.className = "live";
  host.innerHTML = "";
  const bar = el("div", "bar"); bar.append(el("span", "", `${title || "example"}.json`));
  const btns = el("span"); const reset = el("button", "", "Reset"), copy = el("button", "", "Copy"); btns.append(reset, copy); bar.append(btns);
  const grid = el("div", "grid2"); const ta = el("textarea"); ta.value = code; ta.spellcheck = false; ta.setAttribute("aria-label", "Luna JSON");
  ta.rows = Math.min(40, Math.max(8, code.split("\n").length + 1));
  const out = el("div", "out"); out.setAttribute("aria-live", "polite"); grid.append(ta, out); host.append(bar, grid);
  let app, run = 0, timer;
  const table = mock && SITE.mocks[mock] ? SITE.mocks[mock] : ALL_MOCKS;
  async function go(src) {
    const mine = ++run;
    let r;
    try { r = await compile(src); } catch (e) { if (mine === run) out.replaceChildren(el("div", "diag", "The compiler could not load: " + e.message)); return; }
    if (mine !== run) return;
    app?.dispose?.(); app = undefined; out.replaceChildren();
    if (r.error) { out.append(el("div", "diag", r.error)); return; }
    out.append(el("div", "verdict " + (r.ok ? "ok" : "bad"), (r.ok ? "Valid" : `${r.errors} error(s)`) + (r.warnings ? `, ${r.warnings} warning(s)` : "")));
    for (const d of r.diagnostics) {
      const b = el("div", "diag"); const c = el("div"); c.append(el("span", "c", d.code + " "), document.createTextNode(d.message)); b.append(c, el("div", "p", d.pointer || "(document)"));
      const h = d.hint ?? {}; if (h.didYouMean) b.append(el("div", "", "Did you mean " + h.didYouMean + "?"));
      const list = h.allowed ?? h.available; if (Array.isArray(list)) b.append(el("div", "p", "Allowed: " + list.join(", ")));
      out.append(b);
    }
    if (r.ok && r.artifact) {
      const pv = el("div", "preview luna-wasm" + (tall ? " tall" : "")); out.append(pv);
      try { app = await mount(pv, r.artifact, solidUi, { fetch: mockFetch(table) }); } catch (e) { pv.textContent = "Could not run: " + e.message; }
    }
  }
  ta.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => go(ta.value), 220); });
  reset.onclick = () => { ta.value = code; go(code); };
  copy.onclick = async () => { try { await navigator.clipboard.writeText(ta.value); copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1400); } catch { copy.textContent = "Copy failed"; } };
  go(code);
}

// lazy: start when an example is near the viewport
const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); hydrate(e.target); } }), { rootMargin: "400px" }) : null;
function hydrate(host) { const o = SITE.lives[+host.dataset.live]; buildLive(host, o); }
document.querySelectorAll("[data-live]").forEach((h) => { h.style.minHeight = "200px"; io ? io.observe(h) : hydrate(h); });

// ---- playground ----
const pg = $("#pg-host");
function loadSample(i) { const s = SITE.samples[i]; const host = el("div"); pg.replaceChildren(host); buildLive(host, { code: s.code, title: s.name.replace(/\W+/g, "-").toLowerCase(), tall: true }); }
const sel = $("#pg-select");
SITE.samples.forEach((s, i) => sel.append(new Option(s.name, i)));
sel.onchange = () => loadSample(+sel.value);
let pgStarted = false;

// ---- routing ----
const links = [...document.querySelectorAll("#nav a")];
const order = links.map((a) => a.dataset.v);
function route() {
  let v = location.hash.replace(/^#\/?/, "") || "introduction";
  if (!document.querySelector(`[data-page="${v}"]`)) v = "notfound";
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("on", p.dataset.page === v));
  links.forEach((a) => a.classList.toggle("on", a.dataset.v === v));
  const i = order.indexOf(v), pv = order[i - 1], nx = order[i + 1], t = (x) => links.find((a) => a.dataset.v === x).textContent;
  const pn = $("#pn"); pn.replaceChildren();
  if (i >= 0) {
    const mk = (x, lab, cls) => { const a = el("a", cls, lab); a.href = "#/" + x; return a; };
    pn.append(pv ? mk(pv, "← " + t(pv)) : el("span"), nx ? mk(nx, t(nx) + " →") : el("span"));
  }
  $("#nav").classList.remove("open");
  window.scrollTo(0, 0);
  document.title = (v === "notfound" ? "Not found" : t(v)) + " | Luna";
  if (v === "playground" && !pgStarted) { pgStarted = true; loadSample(0); }
}
addEventListener("hashchange", route);
route();

// ---- chrome ----
$("#menu").onclick = () => $("#nav").classList.toggle("open");
const root = document.documentElement;
const saved = (() => { try { return localStorage.getItem("luna-theme"); } catch { return null; } })();
root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
$("#theme").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("luna-theme", root.dataset.theme); } catch {} };
document.addEventListener("click", async (e) => {
  const b = e.target.closest(".cp"); if (!b) return;
  try { await navigator.clipboard.writeText(b.parentElement.querySelector("pre").textContent); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1400); } catch { b.textContent = "Copy failed"; }
});
