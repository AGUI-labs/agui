// The plain-DOM component sets on edge values, in headless Chrome: a prop set to null must not throw, and a Select draws its
// placeholder whatever order its props arrive in, keeping what the user chose.
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
import type { Implementation } from "./index.d.ts";
/** The page's window once both component sets are loaded (the callbacks below run in the page). */
type PageWindow = Window & { AguiWebMinimalUi: Implementation; AguiWebSolidUi: Implementation; __ev?: unknown };
type SetName = "AguiWebMinimalUi" | "AguiWebSolidUi";
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let failed = 0;
const ok = (c: boolean, m: string) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) failed++; };
const p = await b.newPage();
const errs: string[] = [];
p.on("pageerror", (e) => errs.push((e as Error).message));
await p.setContent("<!doctype html><body></body>");
await p.addScriptTag({ path: path.join(here, "src/impl-minimal.js") });
await p.addScriptTag({ path: path.join(here, "src/impl-solidui.js") });

// run one component in the page: build it with `props`, then apply `later` one by one through set(); report or throw
const run = (set: SetName, name: string, props: Record<string, unknown>, later: [string, unknown][] = []): Promise<{ ok: boolean; error?: string }> => p.evaluate((set, name, props, later) => {
  const w = window as unknown as PageWindow;
  try {
    const c = w[set][name]({ props, emit: (ev, pl) => (w.__ev = [ev, pl]) });
    document.body.replaceChildren(c.el);
    for (const [k, v] of later) c.set!(k, v);
    return { ok: true };
  } catch (e) { return { ok: false, error: String(e) }; }
}, set, name, props, later);

for (const set of ["AguiWebMinimalUi", "AguiWebSolidUi"] as const) {
  let r = await run(set, "Table", { columns: null, rows: null });
  ok(r.ok, `${set} Table: columns and rows null at start: ${r.error || "no error"}`);
  r = await run(set, "Table", { columns: [{ key: "a", label: "A" }], rows: [{ a: 1 }] }, [["rows", null], ["columns", null]]);
  ok(r.ok, `${set} Table: columns and rows set to null later: ${r.error || "no error"}`);
  r = await run(set, "Table", { columns: [{ key: "a", label: "A" }], rows: [{ a: "x" }, { a: "y" }] });
  ok(r.ok && (await p.$$eval("tbody tr", (t) => t.length)) === 2, `${set} Table: rows still render`);
}

let r = await run("AguiWebSolidUi", "Select", { options: null, placeholder: "Pick" });
ok(r.ok, `solidui Select: options null: ${r.error || "no error"}`);
const opts = () => p.$$eval("select option", (o) => o.map((x) => x.textContent));
r = await run("AguiWebSolidUi", "Select", { options: ["A", "B"], placeholder: "Pick one" });
ok((await opts()).join(",") === "Pick one,A,B", "solidui Select: placeholder after options is drawn: " + (await opts()).join(","));
r = await run("AguiWebSolidUi", "Select", { placeholder: "Pick one", options: ["A", "B"] });
ok((await opts()).join(",") === "Pick one,A,B", "solidui Select: placeholder before options is drawn");
r = await run("AguiWebSolidUi", "Select", { placeholder: "Pick" });
ok((await opts()).join(",") === "Pick", "solidui Select: placeholder with no options yet");
r = await run("AguiWebSolidUi", "Select", { options: ["A", "B"], placeholder: "Pick" });
await p.select("select", "B");
ok(JSON.stringify(await p.evaluate(() => (window as unknown as PageWindow).__ev)) === JSON.stringify(["change", { value: "B" }]), "solidui Select: choosing emits change");
// one Select kept mounted: the user chooses B, then the placeholder and the options change through set()
const kept = await p.evaluate(() => { const c = (window as unknown as PageWindow).AguiWebSolidUi.Select({ props: { options: ["A", "B"], placeholder: "Pick" }, emit: () => {} }); document.body.replaceChildren(c.el);
  const s = document.querySelector("select")!; s.value = "B"; s.dispatchEvent(new Event("change"));
  c.set!("placeholder", "Choose"); const afterPh = s.value; c.set!("options", ["A", "B", "C"]); return [afterPh, s.value, s.options[0].textContent]; });
ok(kept[0] === "B" && kept[1] === "B" && kept[2] === "Choose", "solidui Select: the chosen value survives a new placeholder and new options: " + kept.join(","));
ok(errs.length === 0, "no page errors " + errs.join(" | "));
await b.close();
console.log(failed ? failed + " FAILED" : "all ok");
process.exit(failed ? 1 : 0);
