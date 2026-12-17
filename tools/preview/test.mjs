#!/usr/bin/env node
// Drives the preview in headless Chrome: click, type, assert, screenshot.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "tools/preview/out");
fs.mkdirSync(outDir, { recursive: true });
for (const n of ["counter", "greeting", "signup"]) {
  const r = spawnSync("node", [path.join(root, "tools/preview/preview.mjs"), path.join(root, `spec/examples/${n}.json`), path.join(outDir, `${n}.html`)], { stdio: "inherit" });
  if (r.status) process.exit(r.status);
}
{
  const r = spawnSync("node", [path.join(root, "tools/preview/preview.mjs"), path.join(root, "spec/examples/solidui-form.json"), path.join(outDir, "solidui-form.html"), "--registry", path.join(root, "registry/solidui/manifest.json")], { stdio: "inherit" });
  if (r.status) process.exit(r.status);
}
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let failed = 0;
const check = (name, ok, got) => { if (!ok) failed++; console.log(ok ? "ok  " : "FAIL", name, ok ? "" : `(got ${JSON.stringify(got)})`); };
try {
  let page = await browser.newPage();
  await page.setViewport({ width: 700, height: 360 });
  await page.goto("file://" + path.join(outDir, "counter.html"));
  const num = () => page.$eval(".text.size-lg", (e) => e.textContent);
  check("counter starts at 0", (await num()) === "0", await num());
  for (let i = 0; i < 3; i++) await page.click(".btn");
  check("counter shows 3 after three clicks", (await num()) === "3", await num());
  await page.screenshot({ path: path.join(outDir, "counter.png") });
  page = await browser.newPage();
  await page.setViewport({ width: 700, height: 360 });
  await page.goto("file://" + path.join(outDir, "greeting.html"));
  await page.type(".input", "Asha");
  const h = await page.$eval(".heading", (e) => e.textContent);
  check("heading follows typed name (event.value)", h === "Asha", h);
  await page.screenshot({ path: path.join(outDir, "greeting.png") });
  // P0: visible, expressions, disabled
  page = await browser.newPage();
  await page.setViewport({ width: 700, height: 460 });
  await page.goto("file://" + path.join(outDir, "signup.html"));
  const texts = () => page.$$eval(".text", (es) => es.map((e) => e.textContent));
  const btns = () => page.$$eval(".btn", (es) => es.map((e) => [e.textContent, e.disabled]));
  check("hello hidden while name is empty", !(await texts()).some((t) => t.startsWith("Hello")), await texts());
  check("details hidden at start", !(await texts()).includes("Delivery in 3 to 5 days."), await texts());
  check("Less disabled at qty 1", (await btns()).find((b) => b[0] === "Less")[1] === true, await btns());
  await page.type(".input", "Asha");
  check("hello appears with typed name", (await texts()).includes("Hello, Asha"), await texts());
  await page.evaluate(() => [...document.querySelectorAll(".btn")].find((b) => b.textContent === "More").click());
  check("qty expression updates to 2", (await texts()).includes("Quantity: 2"), await texts());
  check("Less enabled at qty 2", (await btns()).find((b) => b[0] === "Less")[1] === false, await btns());
  await page.evaluate(() => [...document.querySelectorAll(".btn")].find((b) => b.textContent === "Toggle details").click());
  check("details visible after toggle", (await texts()).includes("Delivery in 3 to 5 days."), await texts());
  await page.evaluate(() => [...document.querySelectorAll(".btn")].find((b) => b.textContent === "Toggle details").click());
  check("details hidden again after second toggle", !(await texts()).includes("Delivery in 3 to 5 days."), await texts());
  await page.screenshot({ path: path.join(outDir, "signup.png") });
  // solidui registry: input, select, checkbox, disabled expression, modal bound to state
  page = await browser.newPage();
  await page.setViewport({ width: 700, height: 600 });
  await page.goto("file://" + path.join(outDir, "solidui-form.html"));
  const create = () => page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Create"));
  const createDisabled = () => page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Create").disabled);
  const dialogShown = () => page.evaluate(() => { const d = document.querySelector("[role=dialog]"); return !!d && d.parentElement.style.display !== "none"; });
  check("solidui: Create disabled at start", (await createDisabled()) === true);
  check("solidui: modal hidden at start", (await dialogShown()) === false);
  await page.type("input.input[type=text], input.input:not([type])", "Asha");
  await page.select("select", "Pro");
  check("solidui: still disabled until terms ticked", (await createDisabled()) === true);
  await page.click("input[type=checkbox]");
  check("solidui: enabled once name + terms", (await createDisabled()) === false);
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Create").click());
  check("solidui: modal opens", (await dialogShown()) === true);
  check("solidui: modal shows expression text", (await page.evaluate(() => document.querySelector("[role=dialog]").innerText)).includes("Welcome, Asha"));
  await page.screenshot({ path: path.join(outDir, "solidui-form.png") });
} finally { await browser.close(); }
process.exit(failed ? 1 : 0);
