#!/usr/bin/env node
// Runs eval/behaviour.json scenarios against rendered eval pages (headless Chrome).
// Usage: node behave.ts <results dir> [--gen agui]   Writes <dir>/behave.json and prints a table.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer, { type Page } from "puppeteer-core";

/** One step of a behaviour scenario (eval/behaviour.json): exactly one of these fields says what it does. */
type Step = {
  wait?: number; mark?: boolean; same?: boolean; changed?: boolean; expect?: string; expectNot?: string;
  click?: string; nth?: number; type?: string; into?: number | "all"; disabled?: string; enabled?: string;
};
/** Fetch answers for resource tasks, by URL, used in order (the last one repeats). */
type Mocks = Record<string, { delayMs?: number; responses: { json?: unknown; status?: number }[] }>;
type Ctx = { mark?: string };
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? "");
const pagesDir = process.argv.includes("--pages") ? process.argv[process.argv.indexOf("--pages") + 1] : "pages";
const gen = process.argv.includes("--gen") ? process.argv[process.argv.indexOf("--gen") + 1] : "agui";
const scenFile = process.argv.includes("--scenarios") ? process.argv[process.argv.indexOf("--scenarios") + 1] : "eval/behaviour.json";
const scenarios: Record<string, Step[]> & { _mocks?: Mocks } = JSON.parse(fs.readFileSync(path.resolve(root, scenFile), "utf8"));
// fetch answers for resource tasks, by URL, used in order (the last one repeats)
const mocks: Mocks = scenarios._mocks || {};
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
// every page has an #agui-root (pages not made by AGUI get one below)
const text = (page: Page) => page.evaluate(() => document.getElementById("agui-root")!.innerText);
const buttons = (page: Page, re: string) => page.evaluateHandle((src) => {
  const r = new RegExp(src, "i");
  return [...document.querySelectorAll<HTMLElement>("#agui-root button, #agui-root a, #agui-root [role=button], #agui-root summary, #agui-root label:has(input[type=checkbox])")].filter((e) => e.offsetParent !== null && r.test(e.innerText));
}, re);
async function runStep(page: Page, st: Step, ctx: Ctx): Promise<string | null> {
  if (st.wait !== undefined) { await new Promise((r) => setTimeout(r, st.wait)); return null; }
  if (st.mark) { ctx.mark = await text(page); return null; }
  if (st.same) return (await text(page)) === ctx.mark ? null : "page text is not back to its starting state";
  if (st.changed) return (await text(page)) !== ctx.mark ? null : "page text did not change";
  if (st.expect !== undefined) { const t = await text(page); return new RegExp(st.expect, "is").test(t) ? null : `expected /${st.expect}/ in: ${t.replace(/\s+/g, " ").slice(0, 120)}`; }
  if (st.expectNot !== undefined) { const t = await text(page); return !new RegExp(st.expectNot, "is").test(t) ? null : `did not expect /${st.expectNot}/ in: ${t.replace(/\s+/g, " ").slice(0, 120)}`; }
  if (st.click !== undefined) {
    const h = await buttons(page, st.click);
    const els = await h.getProperties();
    const el = els.get(String(st.nth || 0));
    if (!el) return `no button matching /${st.click}/ (#${st.nth || 0})`;
    if (await el.evaluate((e) => (e as HTMLButtonElement).disabled)) return null; // a disabled button simply ignores the click
    await (el.asElement() as import("puppeteer-core").ElementHandle<Element>).click();
    return null;
  }
  if (st.type !== undefined) {
    const ins = (await page.$$("#agui-root input:not([type=checkbox]), #agui-root textarea"));
    const targets = st.into === "all" ? ins : [ins[st.into || 0]].filter(Boolean);
    if (!targets[0]) return "no input field";
    for (const i of targets) { await i.click({ clickCount: 3 }); await i.type(st.type); }
    return null;
  }
  if (st.disabled !== undefined || st.enabled !== undefined) {
    const re = (st.disabled ?? st.enabled)!;
    const h = await buttons(page, re);
    const el = (await h.getProperties()).get("0");
    if (!el) return `no button matching /${re}/`;
    const dis = await el.evaluate((e) => (e as HTMLButtonElement).disabled);
    return dis === (st.disabled !== undefined) ? null : `button /${re}/ should be ${st.disabled !== undefined ? "disabled" : "enabled"}`;
  }
  return "unknown step";
}
const out: Record<string, { pass: boolean; fail: string | null }> = {};
for (const [id, value] of Object.entries(scenarios)) {
  if (id.startsWith("_")) continue;
  const steps = value as Step[];
  const file = path.join(dir, pagesDir, `${id}.${gen}.html`);
  if (!fs.existsSync(file)) continue;
  const page = await browser.newPage();
  await page.evaluateOnNewDocument((m: Mocks) => {
    const used: Record<string, number> = {};
    // the pages fetch by URL string
    window.fetch = ((url: string) => {
      const mock = m[url];
      if (!mock) return Promise.reject(new Error("no mock for " + url));
      const i = used[url] = (used[url] ?? -1) + 1;
      const r = mock.responses[Math.min(i, mock.responses.length - 1)];
      return new Promise((res) => setTimeout(() => res(new Response(r.json ? JSON.stringify(r.json) : "", { status: r.status || 200 })), mock.delayMs || 0));
    }) as typeof fetch;
  }, mocks);
  // pages not made by AGUI have no #agui-root: the body plays that part, so the same scenarios apply
  if (gen !== "agui") await page.evaluateOnNewDocument(() => addEventListener("DOMContentLoaded", () => { if (!document.getElementById("agui-root")) document.body.id = "agui-root"; }));
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push((e as Error).message));
  await page.goto("file://" + file);
  if (pagesDir !== "pages") await page.waitForFunction("window.__AGUI_READY__", { timeout: 15000 }).then(() => page.evaluate("window.__AGUI_READY__")).catch((e) => errs.push("mount: " + e.message));
  const ctx: Ctx = {};
  let fail: string | null = null;
  for (let i = 0; i < steps.length && !fail; i++) {
    const why = await runStep(page, steps[i], ctx).catch((e) => "step crashed: " + e.message);
    if (why) fail = `step ${i + 1} ${JSON.stringify(steps[i])}: ${why}`;
  }
  if (!fail && errs.length) fail = "JS error: " + errs[0];
  out[id] = { pass: !fail, fail };
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(dir, `behave.${pagesDir === "pages" ? gen : gen + "." + pagesDir}${scenFile.includes("lists") ? ".lists" : ""}.json`), JSON.stringify(out, null, 2));
const ids = Object.keys(out);
for (const id of ids) console.log(out[id].pass ? "PASS" : "FAIL", id, out[id].fail || "");
console.log(`\nbehaviour: ${ids.filter((i) => out[i].pass).length}/${ids.length} pass`);
