// node tools/test-bench.mjs : the benchmark's counting is right. A stub model stands in for the provider: no network, no key.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { makeAsk } from "../site/src/ai-llm.js";
import { cliCompile, runBench, summarize, table } from "./bench-model.mjs";
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const manifest = path.join(root, "registry/solidui/manifest.json");
const GOOD = JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Text", props: { text: "hi" } } });
const BAD = JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Texxt", props: { text: "hi" } } });
const reply = (text) => ({ ok: true, json: async () => ({ content: [{ type: "text", text }] }) });

// the script: prompt "a" right at once, "b" wrong then right, "c" never right, "d" the provider fails
let calls = 0;
const plan = { a: [GOOD], b: [BAD, GOOD], c: [BAD, BAD, BAD, BAD], d: null };
const counters = {};
const fetchImpl = async (url, init) => {
  calls++;
  const msgs = JSON.parse(init.body).messages, first = msgs[0].content;
  const id = first.trim();
  const list = plan[id];
  if (list === null) return { ok: false, status: 500, json: async () => ({ error: { message: "boom" } }) };
  counters[id] = (counters[id] || 0);
  return reply(list[Math.min(counters[id]++, list.length - 1)]);
};
const ask = makeAsk({ provider: "anthropic", model: "stub", key: "k", system: "S", fetchImpl });
const prompts = ["a", "b", "c", "d"].map((x) => ({ id: x, prompt: x }));
const { rows, summary } = await runBench({ ask, compile: cliCompile(manifest), prompts, fixes: 3 });
const by = Object.fromEntries(rows.map((r) => [r.id, r]));
ok(by.a.firstTry && by.a.ok && by.a.attempts === 1, "a: valid on the first try");
ok(!by.b.firstTry && by.b.ok && by.b.attempts === 2 && by.b.codes.includes("UI2001"), "b: valid after one fix, and the error code it met is recorded");
ok(!by.c.ok && by.c.attempts === 4, "c: never valid, used all 4 attempts");
ok(by.d.error && /boom/.test(by.d.error), "d: a provider failure is a 'could not ask', not a wrong answer");
ok(summary.prompts === 4 && summary.answered === 3 && summary.failedToAsk === 1, "summary counts the prompts that could not be asked separately");
ok(Math.abs(summary.firstTryValid - 1 / 3) < 1e-9 && Math.abs(summary.validAfterFixes - 2 / 3) < 1e-9, "rates are over the answered prompts (1/3 first try, 2/3 after fixes)");
ok(Math.abs(summary.meanAttempts - (1 + 2 + 4) / 3) < 1e-9, "mean attempts");
ok(summary.errorCodes.UI2001 === 2, "error codes are counted once per prompt");
ok(table(rows, summary).includes("first try valid: 33%"), "the table prints the summary line");
ok(summarize([]).firstTryValid === 0, "no prompts: no division by zero");
// the real prompt list and the CLI refuse bad use
const list = JSON.parse(fs.readFileSync(path.join(root, "tools/bench-prompts.json"), "utf8"));
ok(list.length >= 20 && new Set(list.map((p) => p.id)).size === list.length && list.every((p) => p.id && p.prompt), `the prompt list has ${list.length} prompts with unique ids`);
const noKey = spawnSync("node", [path.join(root, "tools/bench-model.mjs"), "--provider", "anthropic", "--model", "m"], { encoding: "utf8", env: { ...process.env, AGUI_BENCH_KEY: "" } });
ok(noKey.status === 2 && /AGUI_BENCH_KEY/.test(noKey.stderr), "a provider that needs a key refuses to start without AGUI_BENCH_KEY");
const noArg = spawnSync("node", [path.join(root, "tools/bench-model.mjs")], { encoding: "utf8" });
ok(noArg.status === 2 && /usage/.test(noArg.stderr), "no arguments: usage");
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
