// The AI playground: unit tests for the loop and providers (no network, no DOM), then the real page in headless Chrome with the
// model replaced by canned answers: a wrong document first, then a right one, so the fix loop and the preview are exercised.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LEVELS, PROVIDERS, compactRegistry, describeErrors, extractJson, generate, hasEffort, makeAsk, systemPrompt } from "./src/ai-llm.js";
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}${JSON.stringify(a) === JSON.stringify(b) ? "" : `  got ${JSON.stringify(a)}`}`);

// ---- extractJson
eq(extractJson('{"a":1}'), '{"a":1}', "extractJson: plain JSON");
eq(extractJson('Here you go:\n```json\n{"a":{"b":2}}\n```\nEnjoy'), '{"a":{"b":2}}', "extractJson: fenced, with talk around it");
eq(extractJson("Sure! {\"a\":1} hope it helps"), '{"a":1}', "extractJson: sentence around it");
eq(extractJson("no json here"), null, "extractJson: nothing to find");
eq(extractJson(undefined), null, "extractJson: undefined");

// ---- registry text and system prompt
const manifest = JSON.parse(fs.readFileSync(path.join(here, "data/manifest.json"), "utf8"));
const reg = compactRegistry(manifest);
ok(reg.includes("- Button:") && reg.includes("variant:default|primary"), "compactRegistry lists components with enum props");
ok(/label\*:string/.test(reg), "compactRegistry marks required props with *");
ok(reg.includes("columns*:array of {key*:string, label*:string, align:left|right}") && reg.includes("rows*:array of {any key: scalar value}"), "compactRegistry shows what an array item looks like (Table columns are {key,label} objects, not strings)");
ok(reg.includes("options*:array of string") && reg.includes("tabs*:array of string"), "compactRegistry: arrays of plain strings stay simple");
ok(/- Checkbox:.*events: change\(checked:boolean\)/.test(reg) && /- Input:.*change\(value:string\)/.test(reg), "compactRegistry lists each event with its payload fields (a Checkbox change carries checked, not value)");
ok(reg.split("\n").length === Object.keys(manifest.components).length, "compactRegistry: one line per component");
const sys = systemPrompt("# Skill text", manifest, "solidui");
ok(sys.startsWith("# Skill text") && sys.includes('"registry": "solidui"') && sys.includes("- Card:"), "systemPrompt has the skill, the registry id and the components");

// ---- describeErrors
const txt = describeErrors({ diagnostics: [{ code: "UI2001", severity: "error", message: "Unknown component 'Texxt'", pointer: "/root", hint: { didYouMean: "Text" } }, { code: "UI3010", severity: "warning", message: "w", pointer: "/x" }] });
ok(txt.includes("UI2001 at /root") && txt.includes("did you mean Text") && !txt.includes("UI3010"), "describeErrors: errors only, with hints");

// ---- the fix loop
const goodReport = { ok: true, diagnostics: [], artifact: {} };
const badReport = { ok: false, diagnostics: [{ code: "UI2001", severity: "error", message: "Unknown component 'Texxt'", pointer: "/root", hint: { didYouMean: "Text" } }] };
{
  const seen = [];
  const answers = ['```json\n{"bad":1}\n```', '{"good":1}'];
  const r = await generate({ prompt: "a card", ask: async (m) => { seen.push(m.map((x) => x.role + ":" + x.content)); return answers.shift(); }, compile: async (d) => (d.includes("good") ? goodReport : badReport) });
  ok(r.ok && r.attempts === 2 && r.doc === '{"good":1}', "loop: fixes a wrong first answer");
  ok(seen[1].length === 3 && seen[1][2].includes("UI2001"), "loop: the second ask contains the compiler errors");
  ok(r.steps.length === 2 && r.steps[0].ok === false && r.steps[1].ok === true, "loop: steps record each attempt");
}
{
  let asks = 0;
  const r = await generate({ prompt: "x", maxFixes: 2, ask: async () => { asks++; return '{"bad":1}'; }, compile: async () => badReport });
  ok(!r.ok && asks === 3 && r.attempts === 3 && r.doc === '{"bad":1}', "loop: stops after maxFixes and still returns the last document");
}
{
  const answers = ["I cannot do that", '{"good":1}'];
  const r = await generate({ prompt: "x", ask: async () => answers.shift(), compile: async () => goodReport });
  ok(r.ok && r.attempts === 2 && r.steps[0].text.includes("did not answer with JSON"), "loop: an answer with no JSON is asked again");
}
{
  const r = await generate({ prompt: "x", ask: async () => '{"a":', compile: async () => goodReport, maxFixes: 0 });
  ok(!r.ok, "loop: JSON that does not parse is a failure, not a crash");
}
{
  let first;
  await generate({ prompt: "make the button red", current: '{"x":1}', ask: async (m) => { first = m[0].content; return "{}"; }, compile: async () => goodReport });
  ok(first.includes('{"x":1}') && first.includes("make the button red"), "refine: the current document is sent with the change");
}

// ---- platforms and their models
eq(Object.keys(PROVIDERS), ["anthropic", "openai", "gemini", "ollama"], "platforms: Claude, OpenAI, Gemini, Ollama");
ok(Object.values(PROVIDERS).every((p) => p.models.length >= 2 && p.models.every((x) => x.id && x.label)), "every platform has models with an id and a label");
ok(hasEffort("openai", "gpt-5") && hasEffort("openai", "gpt-5-mini") && !hasEffort("openai", "gpt-4.1") && !hasEffort("anthropic", "claude-sonnet-5-5"), "reasoning effort is sent only for GPT-5 models");
eq(Object.entries(LEVELS).map(([k, v]) => [k, v.fixes]), [["low", 1], ["medium", 3], ["high", 5]], "levels: low 1, medium 3, high 5 automatic fixes");

// ---- providers (fake fetch)
{
  let seen;
  const mk = (model, effort) => makeAsk({ provider: "openai", model, key: "sk-oa", system: "SYS", effort, fetchImpl: async (url, init) => { seen = { url, init, body: JSON.parse(init.body) }; return { ok: true, json: async () => ({ choices: [{ message: { content: "yo" } }] }) }; } });
  eq(await mk("gpt-5", "high")([{ role: "user", content: "hi" }]), "yo", "openai: returns the text");
  ok(seen.url === "https://api.openai.com/v1/chat/completions" && seen.init.headers.authorization === "Bearer sk-oa" && !seen.init.body.includes("sk-oa"), "openai: own host, key as a bearer header, never in the body");
  ok(seen.body.messages[0].role === "system" && seen.body.messages[0].content === "SYS" && seen.body.response_format.type === "json_object", "openai: system message first, JSON output");
  ok(seen.body.reasoning_effort === "high", "openai: gpt-5 gets the chosen effort");
  await mk("gpt-4.1", "high")([]);
  ok(!("reasoning_effort" in seen.body), "openai: a model without effort does not get it (the API would refuse)");
  const bad = makeAsk({ provider: "openai", model: "gpt-5", key: "k", system: "", fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({ error: { message: "Incorrect API key provided" } }) }) });
  let msg; try { await bad([]); } catch (e) { msg = e.message; }
  eq(msg, "Incorrect API key provided", "openai: the API's error message is shown");
  const refused = makeAsk({ provider: "openai", model: "gpt-5", key: "k", system: "", fetchImpl: async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: null, refusal: "no" } }] }) }) });
  msg = ""; try { await refused([]); } catch (e) { msg = e.message; }
  ok(msg.includes("refused"), "openai: a refusal is explained");
}
{
  let seen;
  const ask = makeAsk({ provider: "gemini", model: "gemini-2.5-flash", key: "AIza-test", system: "SYS", fetchImpl: async (url, init) => { seen = { url, init, body: JSON.parse(init.body) }; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "he" }, { text: "llo" }] } }] }) }; } });
  eq(await ask([{ role: "user", content: "hi" }, { role: "assistant", content: "yo" }, { role: "user", content: "again" }]), "hello", "gemini: joins the text parts");
  ok(seen.url === "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" && !seen.url.includes("AIza"), "gemini: own host, the key is not in the URL");
  ok(seen.init.headers["x-goog-api-key"] === "AIza-test" && !seen.init.body.includes("AIza-test"), "gemini: key in a header, never in the body");
  eq(seen.body.contents.map((c) => c.role), ["user", "model", "user"], "gemini: assistant turns are sent as role model");
  ok(seen.body.systemInstruction.parts[0].text === "SYS" && seen.body.generationConfig.responseMimeType === "application/json", "gemini: system instruction and JSON output");
  const bad = makeAsk({ provider: "gemini", model: "m", key: "k", system: "", fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({ error: { message: "API key not valid" } }) }) });
  let msg; try { await bad([]); } catch (e) { msg = e.message; }
  eq(msg, "API key not valid", "gemini: the API's error message is shown");
  const blocked = makeAsk({ provider: "gemini", model: "m", key: "k", system: "", fetchImpl: async () => ({ ok: true, json: async () => ({ promptFeedback: { blockReason: "SAFETY" } }) }) });
  msg = ""; try { await blocked([]); } catch (e) { msg = e.message; }
  ok(msg.includes("blocked") && msg.includes("SAFETY"), "gemini: a blocked prompt is explained, not an empty answer");
}
{
  let seen;
  const ask = makeAsk({ provider: "anthropic", model: "m1", key: "sk-test", system: "SYS", fetchImpl: async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ content: [{ type: "text", text: "hello" }] }) }; } });
  eq(await ask([{ role: "user", content: "hi" }]), "hello", "anthropic: returns the text");
  const body = JSON.parse(seen.init.body);
  ok(seen.url === "https://api.anthropic.com/v1/messages" && seen.init.headers["x-api-key"] === "sk-test" && seen.init.headers["anthropic-dangerous-direct-browser-access"] === "true", "anthropic: own host, key in header");
  ok(body.model === "m1" && body.system === "SYS" && body.messages[0].content === "hi" && !seen.init.body.includes("sk-test"), "anthropic: body has model, system, messages and never the key");
  const bad = makeAsk({ provider: "anthropic", model: "m", key: "k", system: "", fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({ error: { message: "invalid x-api-key" } }) }) });
  let msg; try { await bad([]); } catch (e) { msg = e.message; }
  eq(msg, "invalid x-api-key", "anthropic: the API's error message is shown");
}
{
  let seen;
  const ask = makeAsk({ provider: "ollama", model: "llama3.1", system: "SYS", fetchImpl: async (url, init) => { seen = { url, body: JSON.parse(init.body) }; return { ok: true, json: async () => ({ message: { content: "hey" } }) }; } });
  eq(await ask([{ role: "user", content: "hi" }]), "hey", "ollama: returns the text");
  ok(seen.url === "http://localhost:11434/api/chat" && seen.body.messages[0].role === "system" && seen.body.stream === false, "ollama: local host, system message first, no streaming");
}


// ---- the real page in Chrome, with the model replaced by canned answers
import { execFileSync } from "node:child_process";
import puppeteer from "../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
execFileSync("node", [path.join(here, "build.mjs")], { stdio: "ignore" });
const dist = path.join(here, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".md": "text/markdown", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const f = path.join(dist, decodeURIComponent(req.url.split("?")[0]));
  const file = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, "index.html") : f;
  if (!file.startsWith(dist) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
}).listen(0);
const BAD = { specVersion: "1", meta: { registry: "solidui" }, root: { kind: "component", name: "Texxt", props: { text: "Hi" } } };
const GOOD = { specVersion: "1", meta: { registry: "solidui" }, state: { n: { type: "number", initial: 0 } }, root: { kind: "component", name: "Card", props: { title: "Generated card" }, children: [
  { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["Count: ", { bind: "state.n" }] } } },
  { kind: "component", name: "Button", props: { label: "Add" }, on: { press: [{ action: "state.update", target: "n", op: "inc" }] } }] } };
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); await page.setViewport({ width: 1300, height: 1100 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  let alwaysBad = false; const calls = []; const answers = ["```json\n" + JSON.stringify(BAD) + "\n```", JSON.stringify(GOOD), JSON.stringify({ ...GOOD, root: { ...GOOD.root, props: { title: "Refined card" } } })];
  let keyLeaks = []; const gcalls = [], ocalls = [];
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const h = r.headers();
    if ((h["x-api-key"] && !r.url().startsWith("https://api.anthropic.com/")) || (h["x-goog-api-key"] && !r.url().startsWith("https://generativelanguage.googleapis.com/")) || (h["authorization"] && /^Bearer sk-openai/.test(h["authorization"]) && !r.url().startsWith("https://api.openai.com/"))) keyLeaks.push(r.url());
    if (r.url().startsWith("https://api.anthropic.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      calls.push({ url: r.url(), key: h["x-api-key"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ content: [{ type: "text", text: alwaysBad ? JSON.stringify(BAD) : answers.shift() }] }) });
    }
    if (r.url().startsWith("https://generativelanguage.googleapis.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      gcalls.push({ url: r.url(), key: h["x-goog-api-key"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(GOOD) }] } }] }) });
    }
    if (r.url().startsWith("https://api.openai.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      ocalls.push({ url: r.url(), auth: h["authorization"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(GOOD) } }] }) });
    }
    r.continue();
  });
  await page.goto(`http://localhost:${server.address().port}/#/ai`, { waitUntil: "networkidle0" });
  await page.waitForSelector("#ai-host .ai-comp textarea");
  const vis = (sel) => page.$eval(sel, (e) => !e.closest("[hidden]") && !e.hidden && e.offsetParent !== null).catch(() => false);
  const tabsNow = () => page.$$eval(".ai-tabs button", (b) => b.map((x) => x.textContent + (x.classList.contains("on") ? "*" : "")));
  eq(await tabsNow(), ["Prompt*", "JSON", "Preview"], "three tabs on top: Prompt, JSON, Preview, starting on Prompt");
  // the composer: platform and model dropdowns, send button
  eq(await page.$$eval(".ai-prov option", (o) => o.map((x) => x.textContent)), ["Claude", "OpenAI", "Gemini", "Ollama (local)"], "platform dropdown: Claude, OpenAI, Gemini, Ollama");
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), ["Claude Sonnet 5.5", "Claude Opus 5.5", "Claude Haiku 5.5", "Custom…"], "model dropdown follows the platform");
  eq(await page.$$eval(".ai-level option", (o) => o.map((x) => x.textContent)), ["Level Low", "Level Medium", "Level High"], "Level dropdown: Low, Medium, High");
ok((await page.$eval(".ai-level", (e) => e.value)) === "medium" && (await vis(".ai-level")), "Level is visible for every model, default Medium");
const dock = await page.$eval(".ai-dock", (e) => { const r = e.getBoundingClientRect(); return { bottom: r.bottom, vh: innerHeight }; });
ok(dock.bottom > dock.vh - 60 && dock.bottom <= dock.vh + 1, `the prompt box sits at the bottom of the screen (bottom ${Math.round(dock.bottom)} of ${dock.vh})`);
  // example prompts modal
  const modalOpen = () => page.$eval(".ai-modal", (e) => !e.hidden);
  ok(!(await modalOpen()), "the example prompts modal starts closed");
  await page.click(".ai-lib"); ok(await modalOpen(), "the list icon next to the eye opens the example prompts");
  eq((await page.$$(".ai-mitem")).length, 10, "there are 10 example prompts");
  const third = await page.$$eval(".ai-mitem", (n) => n[2].textContent);
  await page.keyboard.press("Escape"); ok(!(await modalOpen()), "Escape closes the modal");
  await page.click(".ai-lib"); await page.evaluate(() => document.querySelectorAll(".ai-mitem")[2].click());
  ok(!(await modalOpen()) && (await page.$eval("#ai-host textarea", (e) => e.value)) === third, "clicking an example closes the modal and puts it in the prompt box");
  await page.$eval("#ai-host textarea", (e) => { e.value = ""; });
  // no key: a clear message, the settings open, nothing is sent
  await page.type("#ai-host textarea", "a counter card");
  await page.click(".ai-send");
  ok((await page.$eval("#ai-host textarea", (e) => e.value)) === "a counter card", "no key: the text stays in the box, it was not sent");
  ok((await page.evaluate(() => [...document.querySelectorAll(".ai-status")].at(-1).textContent)).includes("API key") && calls.length === 0 && (await vis('.ai-settings input[type=password]')), "no key: asks for it, opens Settings, sends nothing");
  ok(!(await vis(".ai-user")), "no key: no chat turn was created for a prompt that was not sent");
  // header eye icon shows and hides the settings; the key can be revealed
  await page.click(".ai-eye:not(.ai-lib)"); ok(!(await vis(".ai-settings")), "the eye icon at the top right hides the settings");
  await page.click(".ai-eye:not(.ai-lib)"); ok(await vis(".ai-settings"), "the eye icon shows them again");
  ok((await page.$eval('.ai-settings .ai-keybox input', (e) => e.type)) === "password", "the key is hidden as dots by default");
  await page.type('.ai-settings input[type=password]', "sk-ant-test-123");
  await page.click(".ai-reveal"); ok((await page.$eval('.ai-keybox input', (e) => e.type + ":" + e.value)) === "text:sk-ant-test-123", "the reveal button shows the key");
  await page.click(".ai-reveal"); ok((await page.$eval('.ai-keybox input', (e) => e.type)) === "password", "and hides it again");
  await page.keyboard.press("Tab");
  await page.focus("#ai-host textarea");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok"), { timeout: 30000 });
  ok(calls.length === 2, `the model was asked twice: a wrong answer, then a fix (${calls.length})`);
  ok(calls[0].key === "sk-ant-test-123" && calls[0].url === "https://api.anthropic.com/v1/messages" && calls[0].body.model === "claude-sonnet-5-5", "the key and the chosen model go to api.anthropic.com");
  ok(calls[0].body.system.includes("Writing Luna") && calls[0].body.system.includes("- Card:"), "the request carries the skill and the registry components");
  const second = calls[1].body.messages.at(-1).content;
  ok(second.includes("UI2001") && second.includes("Texxt"), "the retry contains the real compiler error");
  ok(keyLeaks.length === 0 && !JSON.stringify(calls.map((c) => c.body)).includes("sk-ant-test-123"), "the key is never sent anywhere else or in a body");
  ok((await tabsNow())[2] === "Preview*", "after a valid result the Preview tab opens");
  const fh = await page.$("#ai-host iframe"); const frame = await fh.contentFrame();
  await frame.waitForFunction(() => document.body.textContent.includes("Generated card"), { timeout: 20000 });
  ok((await page.$eval("#ai-host iframe", (f) => f.getBoundingClientRect().height)) > 100, "the preview has a real height");
  await frame.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Add").click());
  await frame.waitForFunction(() => document.body.textContent.includes("Count: 1"), { timeout: 5000 });
  ok(true, "the generated UI is interactive");
  await page.click(".ai-tabs button:nth-child(2)");
  ok(await vis(".ai-comp textarea"), "the prompt box stays at the bottom on the JSON tab too");
  const code = await page.$eval(".ai-code", (e) => e.textContent);
  ok(code.includes("Generated card") && code.includes('"specVersion"') && !(await vis("#ai-host iframe")), "the JSON tab shows the valid document and hides the preview");
  await page.click(".ai-tabs button:nth-child(1)");
  ok((await page.$eval(".ai-comp textarea", (e) => e.value)) === "", "after sending, the prompt box is empty");
  ok(!(await vis(".ai-chips")), "the example prompts go away once the conversation starts");
  eq(await page.$$eval(".ai-user", (n) => n.map((x) => x.textContent)), ["a counter card"], "the Prompt tab shows what you asked, as a message");
  ok(!(await page.$eval(".ai-log", (d) => d.open)), "after a success the compiler errors are folded away behind Details");
  ok((await page.$eval(".ai-log summary", (s) => s.textContent)) === "Details: 2 attempts", "the fold says how many attempts it took");
  const steps = await page.$$eval(".ai-step", (n) => n.map((x) => x.className));
  ok(steps.length === 2 && steps[0].includes("bad") && steps[1].includes("ok"), "the log on the Prompt tab shows attempt 1 failed and attempt 2 passed");
  // refine: the current document goes along with the change
  await page.type("#ai-host textarea", "rename the title to Refined card");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector(".ai-code")?.textContent.includes("Refined card"), { timeout: 30000 });
  ok(calls.length === 3 && calls[2].body.messages[0].content.includes("Generated card") && calls[2].body.messages[0].content.includes("rename the title"), "refine: the current document and the change are sent");
  // solidUI | Native: each library has its own JSON and preview; switching shows the other without asking the model again
  answers.push(JSON.stringify({ specVersion: "1", meta: { registry: "minimal-ui" }, root: { kind: "component", name: "Card", props: { title: "Native card" }, children: [{ kind: "component", name: "Text", props: { content: "Made with Native" } }] } }));
  await page.click(".ai-tabs button:nth-child(1)");
  ok(!(await vis(".ai-regseg")), "the solidUI | Native switch is not on the Prompt tab");
  await page.click(".ai-tabs button:nth-child(2)"); ok(await vis(".ai-regseg"), "it shows on the JSON tab"); await page.click(".ai-tabs button:nth-child(3)"); ok(await vis(".ai-regseg"), "and on the Preview tab"); await page.click(".ai-tabs button:nth-child(1)");
  eq(await page.$$eval(".ai-regseg .pgchip", (b) => b.map((x) => x.textContent + (x.classList.contains("on") ? "*" : ""))), ["solidUI*", "Native", "Luna UI"], "next to the tabs: a library switch (solidUI | Native | Luna UI), solidUI chosen");
  await page.click(".ai-tabs button:nth-child(2)");
  await page.click(".ai-regseg .pgchip:nth-child(2)");
  ok((await page.$eval(".ai-code .ai-offer", (e) => e.textContent)).includes("Generate with Native"), "Native has nothing yet: the JSON tab offers to write the same prompt with Native");
  await page.click(".ai-tabs button:nth-child(3)");
  ok(await vis(".pg-pvbody .ai-offer button") && !(await vis("#ai-host iframe")), "and so does the Preview tab");
  await page.click(".pg-pvbody .ai-offer button");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && document.querySelector(".ai-regseg .on")?.textContent === "Native", { timeout: 30000 });
  ok(calls.length === 4 && calls[3].body.system.includes("minimal-ui") && calls[3].body.messages[0].content.includes("a counter card") === false, "the model was asked again for Native with the Native components (not with the solidUI document)");
  await page.click(".ai-tabs button:nth-child(2)");
  ok((await page.$eval(".ai-code", (e) => e.textContent)).includes("Native card") && (await page.$eval(".ai-code", (e) => e.textContent)).includes("minimal-ui"), "the JSON tab shows the Native document");
  await page.click(".ai-regseg .pgchip:nth-child(1)");
  ok((await page.$eval(".ai-code", (e) => e.textContent)).includes("Refined card") && calls.length === 4, "back to solidUI: its own document is still there and nothing was asked");
  await page.click(".ai-tabs button:nth-child(3)");
  await (await (await page.$("#ai-host iframe")).contentFrame()).waitForFunction(() => document.body.textContent.includes("Refined card"), { timeout: 20000 });
  ok(true, "and its preview is the solidUI one");
  // Luna UI: Native's primitives plus composites; the document may use PricingCard, the compiler expands it, the Native kit draws it
  answers.push(JSON.stringify({ specVersion: "1", meta: { registry: "luna-ui" }, root: { kind: "component", name: "PricingCard", props: { plan: "Starter plan", price: "$5", cta: "Pick it" }, children: [{ kind: "component", name: "Text", props: { content: "5 seats" } }] } }));
  eq(await page.$$eval(".ai-regseg .pgchip", (b) => b.map((x) => x.textContent)), ["solidUI", "Native", "Luna UI"], "three libraries: solidUI, Native, Luna UI");
  await page.click(".ai-tabs button:nth-child(2)");
  await page.click(".ai-regseg .pgchip:nth-child(3)");
  await page.click(".ai-code .ai-offer button");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && document.querySelector(".ai-regseg .on")?.textContent === "Luna UI", { timeout: 30000 });
  ok(calls.length === 5 && calls[4].body.system.includes("- PricingCard:") && calls[4].body.system.includes('registry "luna-ui"'), "Luna UI: the model is told about the composites (PricingCard) and the registry id luna-ui");
  const lf = await (await page.$("#ai-host iframe")).contentFrame();
  await lf.waitForFunction(() => document.body.textContent.includes("Starter plan") && document.body.textContent.includes("5 seats") && document.body.textContent.includes("Pick it"), { timeout: 20000 });
  ok(true, "the composite is drawn by the Native kit: card title, price, children and button");
  await page.click(".ai-tabs button:nth-child(2)"); await page.click(".ai-regseg .pgchip:nth-child(1)");
  // Shift+Enter is a new line, not a send
  await page.click(".ai-tabs button:nth-child(1)");
  await page.type("#ai-host textarea", "a"); await page.keyboard.down("Shift"); await page.keyboard.press("Enter"); await page.keyboard.up("Shift"); await page.type("#ai-host textarea", "b");
  ok((await page.$eval("#ai-host textarea", (e) => e.value)) === "a\nb" && calls.length === 5, "Shift+Enter makes a new line and sends nothing");
  await page.$eval("#ai-host textarea", (e) => { e.value = ""; });
  // OpenAI: models, effort for GPT-5, request shape
  await page.select(".ai-prov", "openai");
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), ["GPT-5", "GPT-5 mini", "GPT-4.1", "Custom…"], "OpenAI: its own models");
  ok(await vis(".ai-level"), "OpenAI: Level is still there");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.value)) === "", "switching platform empties the key box: the Claude key is not carried over");
  await page.select(".ai-model", "gpt-4.1"); ok(await vis(".ai-level"), "OpenAI GPT-4.1: Level stays");
  await page.select(".ai-model", "gpt-5"); await page.select(".ai-level", "high");
  await page.type('.ai-settings input[type=password]', "sk-openai-test");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.textContent.startsWith("Valid") && [...document.querySelectorAll(".ai-status")].at(-1).classList.contains("ok") , { timeout: 30000 });
  ok(ocalls.length === 1 && ocalls[0].auth === "Bearer sk-openai-test" && ocalls[0].body.model === "gpt-5" && ocalls[0].body.reasoning_effort === "high", "OpenAI: Bearer key, model and effort in the request");
  // Gemini: placeholder and default model, request to Google with the key in a header
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "gemini");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.placeholder)) === "AIza..." && (await page.$eval(".ai-mchip", (e) => e.textContent)) === "gemini-2.5-flash", "Gemini: placeholder and default model switch with the platform");
  await page.type('.ai-settings input[type=password]', "AIza-test-456");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && [...document.querySelectorAll(".ai-status")].at(-1).textContent.startsWith("Valid"), { timeout: 30000 });
  ok(gcalls.length === 1 && gcalls[0].key === "AIza-test-456" && gcalls[0].url.includes("gemini-2.5-flash:generateContent") && !gcalls[0].url.includes("AIza"), "Gemini: one request to Google, key in the header only");
  ok(keyLeaks.length === 0 && calls.length === 5, "no key reached a platform it does not belong to");
  // Level sets how many automatic fixes the loop may ask for: low 1, high 5 (so 2 and 6 requests when the model never gets it right)
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "anthropic");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.value)) === "sk-ant-test-123", "switching back restores the Claude key for this tab");
  alwaysBad = true;
  for (const [lv, asks] of [["low", 2], ["high", 6]]) {
    const before = calls.length;
    await page.select(".ai-level", lv);
    await page.$eval("#ai-host textarea", (e) => { e.value = ""; });
    await page.type("#ai-host textarea", "never valid"); await page.keyboard.press("Enter");
    await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("bad") && /could not produce/.test([...document.querySelectorAll(".ai-status")].at(-1).textContent), { timeout: 60000 });
    ok(calls.length - before === asks, `Level ${lv}: ${asks} requests when the model never gets it right (${calls.length - before})`);
  }
  alwaysBad = false;
  // custom model name
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "ollama");
  await page.select(".ai-model", "__custom");
  await page.type(".ai-settings input[placeholder='model name']", "mistral");
  ok((await page.$eval(".ai-mchip", (e) => e.textContent)) === "mistral", "Custom model: the chip shows the typed name");
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
} finally { await browser.close(); server.close(); }

console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
