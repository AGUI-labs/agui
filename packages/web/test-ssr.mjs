// Server rendering must match the browser. For each document: `agui ssr` makes HTML, the real host mounts the same artifact
// in headless Chrome, and both DOMs must be equal (after the same normalisation of form state and style text).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const agui = path.join(root, "target/release/agui");
const manifest = path.join(root, "registry/minimal-ui/manifest.json");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-ssr-test-"));
const c = (name, props, children, on) => ({ kind: "component", name, ...(props ? { props } : {}), ...(children ? { children } : {}), ...(on ? { on } : {}) });

// every Native component, with props that change the DOM
const sink = (state = {}) => ({ specVersion: "1", state, root: c("Stack", { direction: "column", gap: "md" }, [
  c("Heading", { content: "Title", level: 1 }), c("Text", { content: "Hello <b>& \"world\"</b>", size: "sm" }), c("Badge", { label: "new", tone: "success" }), c("Divider"),
  c("Row", { gap: "sm" }, [c("Button", { label: "Go", variant: "primary" }), c("Button", { label: "Off", disabled: true })]),
  c("Grid", { columns: 3, gap: "sm" }, [c("Text", { content: "a" }), c("Text", { content: "b" })]),
  c("Card", { title: "Card", variant: "elevated" }, [c("Text", { content: "inside" })]),
  c("Input", { label: "Name", placeholder: "Type", value: "Ada \"L\"" }), c("Input", { label: "Pass", kind: "password", disabled: true }),
  c("Checkbox", { label: "Agree", checked: true }), c("Switch", { label: "On", checked: false, disabled: true }),
  c("Select", { label: "Pick", options: ["a", "b", "c"], value: "b" }), c("Select", { label: "None", options: ["a"], placeholder: "Choose" }),
  c("DatePicker", { label: "Day", value: "2026-12-17" }), c("DatePicker", { label: "Month", mode: "month", value: "2026-12-01" }), c("TimePicker", { label: "At", value: "09:30:15" }),
  c("Progress", { label: "Load", value: 42.4, variant: "success" }), c("Progress", { label: "Wait", indeterminate: true }),
  c("Spinner", { size: 24 }), c("Skeleton", { lines: 2 }),
  c("Avatar", { name: "ada lovelace x", shape: "circle" }), c("Avatar", { name: "Pic", src: "/assets/a.png" }),
  c("Image", { src: "/assets/hero.svg", alt: "hero", caption: "A <hero>", aspectRatio: "16/9", zoomable: true }),
  c("EmptyState", { title: "Nothing", message: "Add one" }), c("StatusDot", { status: "running", label: "Up", size: 10 }), c("Copyable", { value: "npm i agui", display: "install" }),
  c("Tooltip", { title: "tip", placement: "top" }, [c("Text", { content: "hover" })]),
  c("Modal", { open: true, title: "Sure?", placement: "center" }, [c("Text", { content: "body" })]),
  c("Accordion", { title: "More", open: true }, [c("Text", { content: "details" })]),
  c("Tabs", { tabs: ["One", "Two"], value: "Two" }), c("MultiSelect", { options: ["x", "y", "z"], value: "y, z", placeholder: "Pick" }),
  c("Table", { caption: "T", columns: [{ key: "n", label: "Name" }, { key: "q", label: "Qty", align: "right" }], rows: [{ n: "<i>pen</i>", q: 3 }, { n: "ink", q: 10 }] }),
  c("Text", { content: { fn: "concat", args: ["n = ", { bind: "state.n" }] } }),
]) });
const docs = { "all components": sink({ n: { type: "number", initial: 7 } }) };
for (const e of ["counter", "greeting", "signup", "todos", "resource"]) docs[e] = JSON.parse(fs.readFileSync(path.join(root, "spec/examples", e + ".json"), "utf8"));

docs["hydrate form"] = { specVersion: "1", state: { name: { type: "string", initial: "" }, n: { type: "number", initial: 0 }, on: { type: "boolean", initial: false } }, root: c("Stack", { direction: "column" }, [
  c("Input", { label: "Name", value: { bind: "state.name" } }, null, { change: [{ action: "state.set", target: "name", value: { bind: "event.value" } }] }),
  c("Checkbox", { label: "Agree", checked: { bind: "state.on" } }, null, { change: [{ action: "state.set", target: "on", value: { bind: "event.checked" } }] }),
  c("Text", { content: { fn: "concat", args: ["Hi ", { bind: "state.name" }, " #", { bind: "state.n" }] } }),
  c("Button", { label: "Add" }, null, { press: [{ action: "state.update", target: "n", op: "inc" }] })]) };
const arts = {}; let fails = 0;
const ok = (cond, m) => { console.log((cond ? "ok   " : "FAIL ") + m); if (!cond) fails++; };
for (const [name, doc] of Object.entries(docs)) {
  const f = path.join(tmp, name.replace(/\W/g, "_") + ".json");
  fs.writeFileSync(f, JSON.stringify(doc));
  const b = spawnSync(agui, ["build", f, "--registry", manifest, "-o", f + ".art"], { encoding: "utf8" });
  if (b.status) { ok(false, `${name}: build failed\n${b.stdout}${b.stderr}`); continue; }
  const s = spawnSync(agui, ["ssr", f + ".art"], { encoding: "utf8" });
  ok(s.status === 0 && s.stdout.length > 0, `${name}: agui ssr wrote HTML`);
  arts[name] = { art: fs.readFileSync(f + ".art", "utf8"), html: s.stdout.replace(/\n$/, "") };
}
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<div id="ssr"></div><div id="live"></div>`);
  const f = path.join(here, u);
  if (!f.startsWith(here) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.addScriptTag({ type: "module", content: `import { mount, minimalUi } from "/index.mjs"; window.mountLive = (el, art, replace, hydrate) => mount(el, art, minimalUi, { replace, hydrate, fetch: () => new Promise(() => {}) });` });
  await page.waitForFunction("window.mountLive");
  for (const [name, { art, html }] of Object.entries(arts)) {
    const r = await page.evaluate(async (art, html) => {
      const ssr = document.getElementById("ssr"), live = document.getElementById("live");
      ssr.innerHTML = html; live.textContent = "";
      await window.mountLive(live, art);
      // form state lives in properties on the live DOM; write it to attributes. Style text is serialised differently.
      const norm = (el) => {
        for (const n of el.querySelectorAll("*")) {
          if (n.tagName === "INPUT") { if (n.type === "checkbox") n.toggleAttribute("checked", n.checked); else if (n.value) n.setAttribute("value", n.value); else n.removeAttribute("value"); }
          if (n.tagName === "OPTION") n.toggleAttribute("selected", n.selected);
          if (n.hasAttribute("style")) n.setAttribute("style", n.style.cssText);
        }
        return el.innerHTML;
      };
      norm(ssr); norm(live);
      // canonical text: attributes sorted, so only real differences show
      const canon = (n) => n.nodeType === 3 ? n.nodeValue : `<${n.localName}${[...n.attributes].map((x) => ` ${x.name}="${x.value}"`).sort().join("")}>${[...n.childNodes].map(canon).join("")}</${n.localName}>`;
      const a = [...ssr.childNodes].map(canon).join(""), b = [...live.childNodes].map(canon).join("");
      return { same: a === b, ssr: a, live: b };
    }, art, html);
    ok(r.same, `${name}: server HTML equals the browser DOM`);
    if (!r.same) {
      let i = 0; while (r.ssr[i] === r.live[i]) i++;
      console.log("  first difference at", i, "\n  ssr :", r.ssr.slice(Math.max(0, i - 80), i + 120), "\n  live:", r.live.slice(Math.max(0, i - 80), i + 120));
    }
  }
  // replace: the server HTML is swapped for the live UI in one step
  const swap = await page.evaluate(async (art, html) => {
    const el = document.getElementById("live"); el.innerHTML = html;
    const before = el.children.length;
    const app = await window.mountLive(el, art, true);
    const stale = el.children.length; // server HTML still there before mount resolves? (it is replaced inside mount)
    return { before, after: el.children.length, doubled: el.querySelectorAll(".btn").length };
  }, arts["counter"].art, arts["counter"].html);
  ok(swap.before > 0 && swap.after === swap.before && swap.doubled === 1, `replace: server HTML swapped, not doubled (${JSON.stringify(swap)})`);
  // hydration: the user acts on the server HTML before the wasm is ready; nothing may be lost
  ok(!/<\/script/i.test(fs.readFileSync(path.join(here, "early.js"), "utf8")), "early.js can be pasted into a script element");
  await page.addScriptTag({ path: path.join(here, "early.js") });
  const f = arts["hydrate form"];
  const h = await page.evaluate(async (art, html) => {
    const el = document.getElementById("live"); el.innerHTML = html;
    AguiEarly(el);
    const input = el.querySelector("input.input"), box = el.querySelector("input[type=checkbox]"), btn = el.querySelector("button.btn");
    input.focus(); input.value = "Ada"; input.setSelectionRange(1, 2); input.dispatchEvent(new Event("input", { bubbles: true }));
    box.click(); btn.click(); btn.click();
    const staleInput = input;
    const app = await window.mountLive(el, art, false, true);
    const now = el.querySelector("input.input");
    return { value: now.value, focused: document.activeElement === now, sel: [now.selectionStart, now.selectionEnd], checked: el.querySelector("input[type=checkbox]").checked,
      text: el.querySelector("p.text").textContent, replaced: now !== staleInput, kids: el.children.length, btns: el.querySelectorAll(".btn").length };
  }, f.art, f.html);
  ok(h.value === "Ada", `hydrate: typed text kept (${h.value})`);
  ok(h.focused && h.sel[0] === 1 && h.sel[1] === 2, `hydrate: focus and selection kept (${h.focused} ${h.sel})`);
  ok(h.checked === true, "hydrate: checkbox toggled before mount stays toggled");
  ok(h.text === "Hi Ada #2", `hydrate: typing and two early clicks reach the state (${h.text})`);
  ok(h.kids === 1 && h.btns === 1, "hydrate: one live UI, nothing doubled");
  // a click after hydration works like any other
  await page.click("#live button.btn");
  ok((await page.$eval("#live p.text", (e) => e.textContent)) === "Hi Ada #3", "hydrate: later clicks work");
  // a server HTML that does not match the artifact must not crash or replay onto the wrong nodes
  const bad = await page.evaluate(async (art, html) => {
    const el = document.getElementById("live"); el.innerHTML = "<div><button>other</button></div>";
    AguiEarly(el); el.querySelector("button").click();
    await window.mountLive(el, art, false, true);
    return { text: el.querySelector("p.text").textContent };
  }, f.art, f.html);
  ok(bad.text === "Hi  #0", `hydrate: mismatched server HTML is replaced, early events are dropped (${bad.text})`);
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
