#!/usr/bin/env node
// Smoke-interacts with every rendered eval page: clicks every enabled button, types into every input,
// and reports JS errors plus whether the visible text changed. Usage: node smoke.ts <results dir>
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
const dir = path.resolve(process.argv[2]);
const pages = fs.readdirSync(path.join(dir, "pages")).filter((f) => f.endsWith(".html")).sort();
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let errors = 0, inert = 0;
for (const f of pages) {
  const page = await browser.newPage();
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String((e as Error).message)));
  await page.goto("file://" + path.join(dir, "pages", f));
  const snap = () => page.evaluate(() => document.getElementById("agui-root")!.innerText);
  const before = await snap();
  const nBtn = (await page.$$(".btn, button")).length;
  for (let i = 0; i < nBtn; i++) {
    const bs = await page.$$(".btn, button");
    if (bs[i] && !(await bs[i].evaluate((b) => (b as HTMLButtonElement).disabled))) await bs[i].click().catch((e) => errs.push("click: " + e.message));
  }
  for (const i of await page.$$("input")) await i.type("ab1").catch(() => {});
  const after = await snap();
  const changed = before !== after;
  if (errs.length) errors++;
  if (!changed && (nBtn || (await page.$$("input")).length)) inert++;
  console.log(`${errs.length ? "ERR " : "ok  "} ${changed ? "reacts" : "STATIC"} ${f.replace(".html", "")}${errs.length ? "  " + errs[0] : ""}`);
  await page.close();
}
await browser.close();
console.log(`\n${pages.length} pages, ${errors} with JS errors, ${inert} interactive-but-unchanged`);
