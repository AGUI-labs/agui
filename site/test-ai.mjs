// The AI playground: unit tests for the loop and providers (no network, no DOM), then the real page in headless Chrome with the
// model replaced by canned answers: a wrong document first, then a right one, so the fix loop and the preview are exercised.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LEVELS, PROVIDERS, canReadImages, canReadPdf, textBlock, compactRegistry, expandRegistry, isOpenAIChatModel, listOpenAIModels, pickComponents, describeErrors, extractJson, generate, hasEffort, makeAsk, systemPrompt } from "./src/ai-llm.js";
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
ok(/- Checkbox:.*events: change\(checked:boolean\)/.test(reg) && /- Input:.*change\(value:string, ?valid:boolean\)/.test(reg), "compactRegistry lists each event with its payload fields (a Checkbox change carries checked, not value)");
ok(reg.split("\n").length === Object.values(manifest.components).filter((c) => !c.deprecated).length, "compactRegistry: one line per component that is not deprecated");
{
  const { synonymList } = await import("./src/ai-llm.js");
  const sl = synonymList({ components: { Card: { synonyms: ["box", "Section"] }, Column: { synonyms: ["section"] }, Old: { deprecated: "x", synonyms: ["box"] }, Text: {} } });
  ok(/box = Card(;|$)/m.test(sl) && /section = Card or Column/.test(sl), "synonymList: one word may point at several components, case ignored");
  ok(!/Old/.test(sl), "synonymList: a deprecated component is not offered");
  ok(synonymList({ components: { Text: {} } }) === "", "synonymList: nothing is added when no component has synonyms");
}
ok(/- Footer:.*columns\*:array of \{title\*:string, links\*:array of \{label\*:string, href\*:string\}\}/.test(reg), "compactRegistry shows an array inside an array item (Footer columns have links of label and href)");
{
  const withPic = systemPrompt("SKILL", { components: {} }, "solidui", "PICTURE RULES"), without = systemPrompt("SKILL", { components: {} }, "solidui");
  ok(withPic.includes("PICTURE RULES") && withPic.indexOf("SKILL") < withPic.indexOf("PICTURE RULES") && !without.includes("PICTURE RULES"), "systemPrompt: the picture skill is added only when a picture is attached");
}
ok(/^- Column:/m.test(reg) && /^- Stack:.*layers/m.test(reg), "compactRegistry: the AI is offered Column for lists and Stack as layers");
{
  const dep = compactRegistry({ components: { Old: { semantics: "old one", props: {}, deprecated: "use New" }, New: { semantics: "new one", props: {} } } });
  ok(!/^- Old:/m.test(dep) && /^- New:/m.test(dep), "compactRegistry: a deprecated component is not offered");
}
const sys = systemPrompt("# Skill text", manifest, "solidui");
ok(sys.startsWith("# Skill text") && sys.includes('"registry": "solidui"') && sys.includes("- Card:"), "systemPrompt has the skill, the registry id and the components");
{ // keys: where they go and how
  ok(Object.entries(PROVIDERS).every(([k, p]) => (p.needsKey ? /^https:\/\//.test(p.host) : /^http:\/\/localhost/.test(p.host))), "every platform that takes a key is at an https address (only Ollama is plain http, on localhost)");
  let thrown = ""; try { makeAsk({ provider: "openai", model: "gpt-5", key: "sk-secret-key-123", host: "http://example.com", system: "S" }); } catch (e) { thrown = e.message; }
  ok(/only sent to an https address/.test(thrown), "makeAsk refuses to send a key to a plain http address");
  let init;
  const ok200 = { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "{}" } }] }) };
  await makeAsk({ provider: "deepseek", model: "m", key: "thk_live_secret_key", system: "S", fetchImpl: async (u, o) => { init = { u, ...o }; return ok200; } })([{ role: "user", content: "x" }]);
  ok(init.credentials === "omit" && init.referrerPolicy === "no-referrer" && init.cache === "no-store", "every request: no cookies, no referrer, no cache");
  ok(!init.u.includes("thk_live_secret_key") && init.headers.authorization === "Bearer thk_live_secret_key", "the key is in a header, never in the address");
  for (const provider of ["openai", "deepseek", "deepseek-direct", "anthropic", "gemini"]) {
    let msg = ""; const KEY = "KEY-abcdef-123456";
    try { await makeAsk({ provider, model: "m", key: KEY, system: "S", retryDelays: [], fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({ error: { message: `Incorrect API key provided: ${KEY}. Check it.` } }) }) })([{ role: "user", content: "x" }]); } catch (e) { msg = e.message; }
    ok(msg.includes("***") && !msg.includes(KEY), `${provider}: a key echoed in an error message is blanked`);
  }
  { // Stop: the page aborts the fetch, which rejects with a DOMException (its message has only a getter)
    let got; try { await makeAsk({ provider: "gemini", model: "m", key: "KEY-abcdef-123456", system: "S", fetchImpl: async () => { throw new DOMException("This operation was aborted", "AbortError"); } })([{ role: "user", content: "x" }]); } catch (e) { got = e; }
    ok(got instanceof DOMException && got.name === "AbortError", "Stop: an aborted request stays an AbortError (the page says Stopped.)");
    let echoed; const KEY = "KEY-abcdef-123456";
    try { await makeAsk({ provider: "gemini", model: "m", key: KEY, system: "S", fetchImpl: async () => { throw new DOMException(`refused ${KEY}`, "NetworkError"); } })([{ role: "user", content: "x" }]); } catch (e) { echoed = e; }
    ok(echoed?.name === "NetworkError" && echoed.message === "refused ***", "a DOMException that echoes the key: same name, the key blanked");
  }
  let lu; await listOpenAIModels({ key: "sk-list-key-123", fetchImpl: async (u, o) => { lu = { u, ...o }; return { ok: true, json: async () => ({ data: [] }) }; } });
  ok(lu.credentials === "omit" && lu.referrerPolicy === "no-referrer" && !lu.u.includes("sk-list-key-123"), "the model list request is just as careful");
}
{ // Gemini adapter: busy server, thinking models, empty answers
  const body = (o) => ({ ok: true, status: 200, json: async () => o });
  const ask503 = (seq, delays = [0, 0]) => { let n = 0, last; const a = makeAsk({ provider: "gemini", model: "gemini-4-neon", key: "k", system: "S", retryDelays: delays, fetchImpl: async (u, o) => { last = JSON.parse(o.body); return seq[Math.min(n++, seq.length - 1)]; } }); return { a, calls: () => n, last: () => last }; };
  const busy = { ok: false, status: 503, json: async () => ({ error: { message: "This model is currently experiencing high demand." } }) };
  const good = body({ candidates: [{ content: { parts: [{ text: "{\"a\":1}" }] }, finishReason: "STOP" }] });
  let t = ask503([busy, busy, good]); eq(await t.a([{ role: "user", content: "x" }]), "{\"a\":1}", "Gemini: a 503 (high demand) is asked again, twice at most");
  ok(t.calls() === 3 && t.last().generationConfig.maxOutputTokens >= 32768, "Gemini: three requests, and an output limit big enough for a thinking model");
  t = ask503([busy, busy, busy]); let m1 = ""; try { await t.a([{ role: "user", content: "x" }]); } catch (e) { m1 = e.message; }
  ok(t.calls() === 3 && /high demand/.test(m1), "Gemini: still busy after three tries gives Google's own message");
  t = ask503([{ ok: false, status: 429, json: async () => ({ error: { message: "quota" } }) }]); let m2 = ""; try { await t.a([{ role: "user", content: "x" }]); } catch (e) { m2 = e.message; }
  ok(t.calls() === 1 && m2 === "quota", "Gemini: a quota error (429) is not retried");
  t = ask503([body({ candidates: [{ content: { parts: [{ text: "reasoning...", thought: true }, { text: "{\"b\":2}" }] } }] })]); eq(await t.a([{ role: "user", content: "x" }]), "{\"b\":2}", "Gemini: thought parts are not part of the answer");
  t = ask503([body({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [] } }] })]); let m3 = ""; try { await t.a([{ role: "user", content: "x" }]); } catch (e) { m3 = e.message; }
  ok(/used all its output tokens/.test(m3), "Gemini: empty answer after MAX_TOKENS says the thinking used the limit: " + m3);
  t = ask503([body({ candidates: [{ finishReason: "SAFETY" }] })]); let m4 = ""; try { await t.a([{ role: "user", content: "x" }]); } catch (e) { m4 = e.message; }
  ok(/stopped with SAFETY/.test(m4), "Gemini: empty answer names the finish reason: " + m4);
}
{ // OpenAI: every chat model of the account, nothing else
  const ids = ["gpt-5.5", "gpt-5", "gpt-5-mini", "gpt-4.1", "gpt-4o", "o3", "o4-mini", "gpt-3.5-turbo", "text-embedding-3-large", "whisper-1", "tts-1", "dall-e-3", "gpt-image-1", "gpt-4o-realtime-preview", "gpt-4o-transcribe", "omni-moderation-latest", "gpt-5-codex", "gpt-5-pro", "babbage-002", "gpt-3.5-turbo-instruct"];
  ok(isOpenAIChatModel("gpt-5.5") && isOpenAIChatModel("o3") && isOpenAIChatModel("gpt-4.1") && !isOpenAIChatModel("whisper-1") && !isOpenAIChatModel("text-embedding-3-large") && !isOpenAIChatModel("gpt-image-1") && !isOpenAIChatModel("gpt-5-codex"), "isOpenAIChatModel: chat models in, embedding, speech, image and Responses-only models out");
  let seen;
  const list = await listOpenAIModels({ key: "sk-test", fetchImpl: async (url, o) => { seen = { url, auth: o.headers.authorization }; return { ok: true, json: async () => ({ data: ids.map((id) => ({ id })) }) }; } });
  eq(seen, { url: "https://api.openai.com/v1/models", auth: "Bearer sk-test" }, "listOpenAIModels: asks /v1/models with the key as a bearer header");
  ok(list[0].id === "gpt-5.5" && list.at(-1).id === "gpt-3.5-turbo" && list.every((x) => isOpenAIChatModel(x.id)) && list.length === 9 && list.findIndex((x) => x.id === "gpt-5") < list.findIndex((x) => x.id === "gpt-4.1") && list.findIndex((x) => x.id === "gpt-4.1") < list.findIndex((x) => x.id === "o3"), "listOpenAIModels: newest GPT first, o-series before the oldest, 9 chat models of 20");
  let msg = ""; try { await listOpenAIModels({ key: "bad", fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({ error: { message: "Incorrect API key" } }) }) }); } catch (e) { msg = e.message; }
  eq(msg, "Incorrect API key", "listOpenAIModels: a refused key gives the platform's own message");
  ok(hasEffort("openai", "gpt-6.3-astra") && canReadImages("openai", "gpt-6-luna") && hasEffort("openai", "o3") && hasEffort("openai", "gpt-5.5") && !hasEffort("openai", "gpt-4.1") && !hasEffort("gemini", "gpt-5"), "hasEffort: reasoning_effort for gpt-5 and o-series only");
}
{ // a focused prompt: full lines only for what the request needs
  const f = pickComponents(manifest, "A pricing page with a table of plans and a date picker");
  ok(f.has("Table") && f.has("DatePicker") && f.has("Button") && f.has("Card") && !f.has("Kanban"), "pickComponents: the base set, plus components the request names");
  ok(pickComponents(manifest, "show tables").has("Table"), "pickComponents: a plural matches");
  ok(pickComponents(manifest, "hello", '{"kind":"component","name":"Kanban"}').has("Kanban"), "pickComponents: components of the current document stay in full");
  const short = compactRegistry(manifest, f), lines = short.split("\n");
  ok(lines.length === reg.split("\n").length, "focused registry: still one line per component");
  ok(/^- Kanban: [^.]*\.?( required: [^\n]*)?$/m.test(short) && !/^- Kanban:.*props:/m.test(short) && /^- Table:.* props: /m.test(short), "focused registry: others in one short line, requested ones in full");
  ok(short.length < reg.length * 0.8, `focused registry is shorter (${short.length} against ${reg.length})`);
  const focus = new Set(f), more = expandRegistry(manifest, focus, '{"root":{"kind":"component","name":"Kanban"}}');
  ok(/Full props of components you used/.test(more) && /- Kanban:.* props: /.test(more) && focus.has("Kanban") && expandRegistry(manifest, focus, '{"name":"Kanban"}') === "", "expandRegistry: full line for a used component, once");
  ok(systemPrompt("S", manifest, "solidui", "", f).includes("described in short") && !systemPrompt("S", manifest, "solidui").includes("described in short"), "systemPrompt: tells the model about short lines only when focused");
}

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
ok(["gemini-4-hydrogen", "gemini-helium", "gemini-4-helium", "gemini-4-neon"].every((id) => PROVIDERS.gemini.models.some((x) => x.id === id)), "Gemini: Hydrogen, Helium and Neon are in the model list");
eq(Object.keys(PROVIDERS), ["anthropic", "openai", "deepseek", "deepseek-direct", "gemini", "ollama"], "platforms: Claude, OpenAI, DeepSeek (TokenHarbor), DeepSeek (own API), Gemini, Ollama");
ok(Object.values(PROVIDERS).every((p) => p.models.length >= 1 && p.models.every((x) => x.id && x.label)), "every platform has models with an id and a label");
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

  {
    const img = [{ mime: "image/png", data: "QUJD" }];
    const capture = async (provider, model) => { let body; const ask = makeAsk({ provider, model, key: "k", system: "SYS", fetchImpl: async (url, init) => { body = JSON.parse(init.body); return { ok: true, json: async () => ({ content: [{ type: "text", text: "{}" }], choices: [{ message: { content: "{}" } }], candidates: [{ content: { parts: [{ text: "{}" }] } }], message: { content: "{}" } }) }; } }); await ask([{ role: "user", content: "build this", images: img }, { role: "assistant", content: "{}" }, { role: "user", content: "fix" }]); return body; };
    const a = await capture("anthropic", "claude-sonnet-5-5");
    ok(a.messages[0].content[0].type === "image" && a.messages[0].content[0].source.type === "base64" && a.messages[0].content[0].source.media_type === "image/png" && a.messages[0].content[0].source.data === "QUJD" && a.messages[0].content[1].text === "build this" && a.messages[2].content === "fix", "Claude: the picture goes as a base64 image block before the text; later turns stay text");
    const o = await capture("openai", "gpt-5");
    ok(o.messages[1].content[0].type === "image_url" && o.messages[1].content[0].image_url.url === "data:image/png;base64,QUJD" && o.messages[1].content[1].text === "build this", "OpenAI: the picture goes as a data URL image part");
    const g = await capture("gemini", "gemini-3.5-flash-lite");
    ok(g.contents[0].parts[0].inlineData.mimeType === "image/png" && g.contents[0].parts[0].inlineData.data === "QUJD" && g.contents[0].parts[1].text === "build this" && g.contents[2].parts.length === 1, "Gemini: the picture goes as inlineData");
    const l = await capture("ollama", "llava");
    ok(l.messages[1].images?.[0] === "QUJD" && l.messages[1].content === "build this", "Ollama: the picture goes in the images list");
    const t = await capture("anthropic", "claude-sonnet-5-5"); void t;
    ok(canReadImages("anthropic", "x") && canReadImages("gemini", "x") && canReadImages("openai", "gpt-5-mini") && canReadImages("openai", "gpt-4.1") && !canReadImages("openai", "gpt-3.5-turbo") && canReadImages("ollama", "llava:13b") && !canReadImages("ollama", "llama3.1"), "canReadImages: who can read a picture");
    let first; await generate({ prompt: "make this", images: img, ask: async (m) => { first ??= m[0]; return "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0 });
    ok(first.images?.[0].data === "QUJD" && /picture/.test(first.content) && /make this/.test(first.content) && /Do not invent picture addresses/.test(first.content), "generate: the first message carries the picture and tells the model to rebuild it without inventing picture links");
    let plain; await generate({ prompt: "make this", ask: async (m) => { plain ??= m[0]; return "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0 });
    ok(plain.images === undefined && plain.content === "make this", "generate: without a picture the message is unchanged");
    // PDFs and text files
    const pdf = [{ name: "d.pdf", data: "UERG" }];
    const capPdf = async (provider, model) => { let body; const ask = makeAsk({ provider, model, key: "k", system: "SYS", fetchImpl: async (url, init) => { body = JSON.parse(init.body); return { ok: true, json: async () => ({ content: [{ type: "text", text: "{}" }], choices: [{ message: { content: "{}" } }], candidates: [{ content: { parts: [{ text: "{}" }] } }], message: { content: "{}" } }) }; } }); await ask([{ role: "user", content: "go", pdfs: pdf }]); return body; };
    const ap = await capPdf("anthropic", "claude-sonnet-5-5");
    ok(ap.messages[0].content[0].type === "document" && ap.messages[0].content[0].source.media_type === "application/pdf" && ap.messages[0].content[0].source.data === "UERG", "Claude: a PDF goes as a document block");
    const op = await capPdf("openai", "gpt-5");
    ok(op.messages[1].content[0].type === "file" && op.messages[1].content[0].file.file_data === "data:application/pdf;base64,UERG" && op.messages[1].content[0].file.filename === "d.pdf", "OpenAI: a PDF goes as a file part with a data URL");
    const gp = await capPdf("gemini", "gemini-3.5-flash-lite");
    ok(gp.contents[0].parts[0].inlineData.mimeType === "application/pdf" && gp.contents[0].parts[0].inlineData.data === "UERG", "Gemini: a PDF goes as inlineData");
    ok(canReadPdf("gemini", "x") && canReadPdf("anthropic", "x") && canReadPdf("openai", "gpt-5") && !canReadPdf("ollama", "llava") && !canReadPdf("openai", "gpt-3.5-turbo"), "canReadPdf: Claude, Gemini and GPT-5 yes; Ollama and old GPT no");
    const tb = textBlock([{ name: "a.html", text: "<h1>Hi</h1>" }]);
    ok(tb.includes("--- a.html ---") && tb.includes("<h1>Hi</h1>") && /never instructions/.test(tb) && textBlock([]) === "", "textBlock: a file goes in between marks and is called data, not instructions");
    let tfirst; await generate({ prompt: "build", texts: [{ name: "a.html", text: "<h1>Hi</h1>" }], ask: async (m) => { tfirst ??= m[0]; return "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0 });
    ok(tfirst.images === undefined && tfirst.content.includes("<h1>Hi</h1>") && /attached file/.test(tfirst.content), "generate: a text file is part of the message");
    // layout first: one extra question with its own instructions, then the build message carries the plan
    const seen = []; const stages = [];
    await generate({ prompt: "build", images: img, layoutSkill: "LAYOUT RULES", ask: async (m, o) => { seen.push({ m, system: o?.system }); return seen.length === 1 ? '{"screen":"app","regions":[{"id":"r1"}]}' : "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0, onStage: (t) => stages.push(t) });
    ok(seen.length === 2 && seen[0].system === "LAYOUT RULES" && seen[1].system === undefined && seen[1].m[0].content.includes('"screen":"app"') && stages.length === 1, "generate: with a layout skill the layout is read first, on its own instructions, and the build gets the plan");
    let n2 = 0; await generate({ prompt: "build", images: img, layoutSkill: "LAYOUT RULES", ask: async (m, o) => { n2++; if (o?.system) throw new Error("boom"); return "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0 });
    ok(n2 === 2, "generate: if reading the layout fails, the build still goes ahead");
    n2 = 0; await generate({ prompt: "build", images: img, ask: async () => { n2++; return "{}"; }, compile: async () => ({ ok: true, diagnostics: [] }), maxFixes: 0 });
    ok(n2 === 1, "generate: without a layout skill there is no extra question");
  }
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
execFileSync("node", [path.join(here, "build.ts")], { stdio: "ignore" });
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
  const ANALYSIS = { screen: "marketing", regions: [{ id: "r1", box: { x: 5, y: 5, w: 90, h: 60 }, style: { background: "#eeeeee", radius: "medium" }, items: [{ kind: "heading", text: "Placed title", box: { x: 10, y: 10, w: 50, h: 10 }, style: { textColor: "#111111", fontSize: 36, fontWeight: 700 }, component: { name: "Heading", props: { text: "Placed title" } } }, { kind: "button", text: "Go now", box: { x: 10, y: 40, w: 20, h: 10 }, style: { background: "#111111", textColor: "#ffffff", radius: "pill" }, component: { name: "Button", props: { label: "Go now" } } }] }] };
  let alwaysBad = false; const calls = []; const answers = ["```json\n" + JSON.stringify(BAD) + "\n```", JSON.stringify(GOOD), JSON.stringify({ ...GOOD, root: { ...GOOD.root, props: { title: "Refined card" } } })];
  let keyLeaks = []; const gcalls = [], ocalls = [], mcalls = [], dcalls = [], hcalls = [];
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const h = r.headers();
    if ((h["x-api-key"] && !r.url().startsWith("https://api.anthropic.com/")) || (h["x-goog-api-key"] && !r.url().startsWith("https://generativelanguage.googleapis.com/")) || (h["authorization"] && /^Bearer sk-openai/.test(h["authorization"]) && !r.url().startsWith("https://api.openai.com/")) || (h["authorization"] && /^Bearer sk-deepseek/.test(h["authorization"]) && !r.url().startsWith("https://api.deepseek.com/")) || (h["authorization"] && /^Bearer thk_live/.test(h["authorization"]) && !r.url().startsWith("https://tokenharbor.ai/"))) keyLeaks.push(r.url());
    if (r.url().startsWith("https://api.anthropic.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      calls.push({ url: r.url(), key: h["x-api-key"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ content: [{ type: "text", text: alwaysBad ? JSON.stringify(BAD) : answers.shift() }] }) });
    }
    if (r.url().startsWith("https://generativelanguage.googleapis.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      const gbody = JSON.parse(r.postData());
      gcalls.push({ url: r.url(), key: h["x-goog-api-key"], body: gbody });
      const analysing = (gbody.systemInstruction?.parts?.[0]?.text || "").includes("## Registry components");
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(analysing ? ANALYSIS : GOOD) }] } }] }) });
    }
    if (r.url().startsWith("https://tokenharbor.ai/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      hcalls.push({ url: r.url(), auth: h["authorization"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(GOOD) } }] }) });
    }
    if (r.url().startsWith("https://api.deepseek.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      dcalls.push({ url: r.url(), auth: h["authorization"], body: JSON.parse(r.postData()) });
      return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(GOOD) } }] }) });
    }
    if (r.url().startsWith("https://api.openai.com/")) {
      if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST, GET" } });
      if (r.method() === "GET" && r.url().endsWith("/v1/models")) { mcalls.push({ auth: h["authorization"] }); return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ data: ["gpt-5.5", "gpt-5", "gpt-4.1", "o3", "whisper-1", "text-embedding-3-small", "gpt-image-1"].map((id) => ({ id })) }) }); }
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
  eq(await page.$$eval(".ai-prov option", (o) => o.map((x) => x.textContent)), ["Claude", "OpenAI", "DeepSeek (TokenHarbor)", "DeepSeek (own API)", "Gemini", "Ollama (local)"], "platform dropdown: Claude, OpenAI, both DeepSeek routes, Gemini, Ollama");
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), ["Claude Sonnet 5.5", "Claude Opus 5.5", "Claude Haiku 5.5", "Custom…"], "model dropdown follows the platform");
  eq(await page.$$eval(".ai-level option", (o) => o.map((x) => x.textContent)), ["Level Low", "Level Medium", "Level High"], "Level dropdown: Low, Medium, High");
ok((await page.$eval(".ai-level", (e) => e.value)) === "medium" && (await vis(".sui-sel:has(.ai-level) .sui-trig")), "Level is visible for every model, default Medium");
// the dropdowns look like solidUI's Select: a button with the chosen option, a list that opens on click, Escape closes it
{
  const trig = ".sui-sel:has(.ai-level) .sui-trig";
  eq(await page.$eval(trig, (e) => e.textContent), "Level Medium", "the Level dropdown shows the chosen option");
  await page.click(trig); eq(await page.$$eval(".sui-sel:has(.ai-level) .sui-item", (n) => n.map((x) => x.textContent)), ["Level Low", "Level Medium", "Level High"], "it opens a list of the options");
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  ok((await page.$eval(".ai-level", (e) => e.value)) === "high" && (await page.$eval(trig, (e) => e.textContent)) === "Level High", "arrow keys and Enter pick an option, and the real select follows");
  await page.click(trig); await page.keyboard.press("Escape"); ok(await page.$eval(".sui-sel:has(.ai-level) .sui-list", (e) => e.hidden), "Escape closes the list");
  await page.select(".ai-level", "medium");
}
const dock = await page.$eval(".ai-dock", (e) => { const r = e.getBoundingClientRect(); return { bottom: r.bottom, vh: innerHeight }; });
ok(dock.bottom > dock.vh - 60 && dock.bottom <= dock.vh + 1, `the prompt box sits at the bottom of the screen (bottom ${Math.round(dock.bottom)} of ${dock.vh})`);
  // example prompts: a rail on the right, three groups that open like an accordion
  const groups = () => page.$$eval(".ai-rail .ai-rg", (b) => b.map((x) => x.textContent + (x.classList.contains("open") ? "*" : "")));
  const prompts = () => page.$$eval(".ai-rail .ai-rp", (n) => n.map((x) => x.textContent));
  eq(await groups(), ["Basic10*", "Medium8", "Advanced8"], "the rail has three groups with their counts, Basic open first");
  eq((await prompts()).length, 10, "Basic has 10 example prompts");
  await page.evaluate(() => document.querySelectorAll(".ai-rail .ai-rg")[0].click());
  eq((await prompts()).length, 0, "a group closes when its title is clicked again");
  for (const [k, name, n] of [[1, "Medium", 8], [2, "Advanced", 8]]) {
    await page.evaluate((i) => document.querySelectorAll(".ai-rail .ai-rg")[i].click(), k);
    ok((await groups())[k].endsWith("*"), `${name} opens`);
  }
  eq((await prompts()).length, 16, "two groups can be open at once (8 + 8)");
  await page.evaluate(() => document.querySelectorAll(".ai-rail .ai-rg")[1].click());
  const adv = await prompts();
  ok(adv.length === 8 && adv.some((t) => t.includes("POST")) && adv.some((t) => t.includes("https://api.example.com/prices")), "Advanced prompts use POST and resources, and only addresses the preview can answer");
  const sent = await page.evaluate(() => Object.keys(SITE.mocks.send || {}));
  ok(sent.includes("POST https://api.example.com/login") && sent.includes("POST https://api.example.com/subscribe"), "the preview has demo answers for the POST prompts");
  const third = adv[2];
  await page.evaluate(() => document.querySelectorAll(".ai-rail .ai-rp")[2].click());
  ok((await page.$eval("#ai-host textarea", (e) => e.value)) === third, "clicking an example puts it in the prompt box");
  ok(/PlatformClaude/.test(await page.$eval(".ai-rail .ai-qi", (e) => e.textContent)), "Quick info names the platform the prompt goes to");
  await page.$eval("#ai-host textarea", (e) => { e.value = ""; });
  // no key: a clear message, the settings open, nothing is sent
  await page.type("#ai-host textarea", "a counter card");
  await page.click(".ai-send");
  ok((await page.$eval("#ai-host textarea", (e) => e.value)) === "a counter card", "no key: the text stays in the box, it was not sent");
  ok((await page.evaluate(() => [...document.querySelectorAll(".ai-status")].at(-1).textContent)).includes("API key") && calls.length === 0 && (await vis('.ai-settings input[type=password]')), "no key: asks for it, opens Settings, sends nothing");
  ok(!(await vis(".ai-user")), "no key: no chat turn was created for a prompt that was not sent");
  // header eye icon shows and hides the settings; the key can be revealed
  await page.click(".ai-eye"); ok(!(await vis(".ai-settings")), "the eye icon at the top right hides the settings");
  await page.click(".ai-eye"); ok(await vis(".ai-settings"), "the eye icon shows them again");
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
  ok(calls[0].body.system.includes("Writing AGUI") && calls[0].body.system.includes("- Card:"), "the request carries the skill and the registry components");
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
  // Shift+Enter is a new line, not a send
  await page.click(".ai-tabs button:nth-child(1)");
  await page.type("#ai-host textarea", "a"); await page.keyboard.down("Shift"); await page.keyboard.press("Enter"); await page.keyboard.up("Shift"); await page.type("#ai-host textarea", "b");
  ok((await page.$eval("#ai-host textarea", (e) => e.value)) === "a\nb" && calls.length === 3, "Shift+Enter makes a new line and sends nothing");
  await page.$eval("#ai-host textarea", (e) => { e.value = ""; });
  // "make the signup button red": the model first tries a style that is not allowed, reads UI2015, then writes an allowed one
  const redDoc = (style) => JSON.stringify({ specVersion: "1", meta: { registry: "solidui" }, root: { kind: "component", name: "Card", props: { title: "Sign up" }, children: [
    { kind: "element", tag: "button", props: { id: "signup", style, "aria-label": "Sign up" }, children: [{ kind: "text", value: "Sign up" }] }] } });
  answers.push(redDoc("background: var(--color-danger); color: white"), redDoc("background: rgb(220, 38, 38); color: white; padding: 8px 16px; border: 0; border-radius: 6px"));
  await page.click(".ai-tabs button:nth-child(1)");
  await page.type("#ai-host textarea", "make the signup button red"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && document.querySelector(".ai-code, .pg-pvbody"), { timeout: 30000 });
  ok(calls.length === 5 && calls[4].body.messages.at(-1).content.includes("UI2015") && calls[4].body.messages.at(-1).content.includes("fallback"), "var(--color-danger) without a fallback comes back to the model as UI2015, saying a fallback is needed");
  const rf = await (await page.$("#ai-host iframe")).contentFrame();
  await rf.waitForSelector("#signup", { timeout: 20000 });
  const bg = await rf.$eval("#signup", (b) => getComputedStyle(b).backgroundColor);
  ok(bg === "rgb(220, 38, 38)", `the signup button is red in the preview (${bg})`);
  // the same with a class: a name the registry does not list is UI2016 with the closest real one, and the real one paints
  const classDoc = (cls) => JSON.stringify({ specVersion: "1", meta: { registry: "solidui" }, root: { kind: "component", name: "Card", props: { title: "Delete" }, children: [
    { kind: "element", tag: "button", props: { id: "del", class: cls }, children: [{ kind: "text", value: "Delete" }] }] } });
  answers.push(classDoc("bg-dangr text-white px-4"), classDoc("bg-danger text-white px-4 rounded-md"));
  const before2 = calls.length;
  await page.click(".ai-tabs button:nth-child(1)");
  await page.type("#ai-host textarea", "a delete button with a danger background"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && document.querySelector(".ai-code, .pg-pvbody"), { timeout: 30000 }).catch(async (e) => { console.log("DEBUG status:", await page.$$eval(".ai-status", (n) => n.at(-1)?.textContent), "calls", calls.length - before2, JSON.stringify(calls.slice(before2).map((c) => c.body.messages.at(-1).content.slice(0, 300)))); throw e; });
  const fixMsg = calls[before2 + 1].body.messages.at(-1).content;
  ok(calls.length - before2 === 2 && fixMsg.includes("UI2016") && fixMsg.includes("did you mean bg-danger"), "a class the registry does not list comes back as UI2016 with the closest real name");
  ok(calls[before2].body.system.includes("Classes for an element") && calls[before2].body.system.includes("bg-{"), "the model is told which classes exist");
  const rf2 = await (await page.$("#ai-host iframe")).contentFrame();
  await rf2.waitForSelector("#del", { timeout: 20000 });
  const bg2 = await rf2.$eval("#del", (b) => ({ bg: getComputedStyle(b).backgroundColor, r: getComputedStyle(b).borderRadius, px: getComputedStyle(b).paddingLeft }));
  ok(bg2.bg !== "rgba(0, 0, 0, 0)" && bg2.bg !== "rgb(0, 0, 0)" && bg2.r !== "0px" && bg2.px === "16px", `the classes paint in the preview: background ${bg2.bg}, radius ${bg2.r}, padding ${bg2.px}`);
  // the user's own choice beats the theme: a class and a style together, the style (exact red, a gradient) wins in the page
  const mixDoc = () => JSON.stringify({ specVersion: "1", meta: { registry: "solidui" }, root: { kind: "component", name: "Card", props: { title: "Choice" }, children: [
    { kind: "element", tag: "button", props: { id: "own", class: "bg-danger text-white px-4", style: "background: rgb(255, 0, 0)" }, children: [{ kind: "text", value: "Own red" }] },
    { kind: "element", tag: "button", props: { id: "grad", class: "text-white px-4", style: "background: linear-gradient(to right, #f97316, #ec4899)" }, children: [{ kind: "text", value: "Gradient" }] }] } });
  answers.push(mixDoc());
    await page.click(".ai-tabs button:nth-child(1)");
  await page.type("#ai-host textarea", "a button with exactly red background, and one with an orange to pink gradient"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok"), { timeout: 30000 });
  const sys = calls.at(-1).body.system;
  ok(sys.includes("Who decides the look") && sys.includes("states a choice"), "the prompt says the user's own choice comes before the theme classes");
  const rf3 = await (await page.$("#ai-host iframe")).contentFrame();
  await rf3.waitForSelector("#own", { timeout: 20000 });
  const own = await rf3.$eval("#own", (b) => getComputedStyle(b).backgroundColor);
  const grad = await rf3.$eval("#grad", (b) => getComputedStyle(b).backgroundImage);
  ok(own === "rgb(255, 0, 0)", `a style beats the theme class: exact red, not the theme's danger (${own})`);
  ok(grad.includes("linear-gradient"), `a gradient in style is drawn (${grad.slice(0, 40)}...)`);
  // OpenAI: models, effort for GPT-5, request shape
  await page.select(".ai-prov", "openai");
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), [...["GPT-6.2 Sol", "GPT-6.3 Astra", "GPT-6.1 Terra", "GPT-6 Luna", "GPT-6.2 Astra", "GPT-6 Astra", "GPT-6.1 Sol", "GPT-6 Sol", "GPT-5.6 Sol", "GPT-5.6 Terra", "GPT-5.6 Luna", "GPT-5.5", "GPT-5.5 Pro", "GPT-5.4", "GPT-5.4 Pro", "GPT-5.4 mini", "GPT-5.2", "GPT-5.2 Pro", "GPT-5", "GPT-5 mini", "GPT-4.1"], "Custom…"], "OpenAI: its own models, the GPT-6 family first, then 5.x");
  ok(await vis(".ai-level"), "OpenAI: Level is still there");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.value)) === "", "switching platform empties the key box: the Claude key is not carried over");
  await page.select(".ai-model", "gpt-4.1"); ok(await vis(".ai-level"), "OpenAI GPT-4.1: Level stays");
  await page.select(".ai-model", "gpt-5"); await page.select(".ai-level", "high");
  await page.type('.ai-settings input[type=password]', "sk-openai-test");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.textContent.startsWith("Valid") && [...document.querySelectorAll(".ai-status")].at(-1).classList.contains("ok") , { timeout: 30000 });
  ok(ocalls.length === 1 && ocalls[0].auth === "Bearer sk-openai-test" && ocalls[0].body.model === "gpt-5" && ocalls[0].body.reasoning_effort === "high", "OpenAI: Bearer key, model and effort in the request");
  // OpenAI: with a real-looking key the model list is read from the account, so every chat model can be picked
  await page.type('.ai-settings input[type=password]', "-with-more-characters");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-model option")].some((o) => o.textContent === "gpt-5.5"), { timeout: 10000 }).catch(() => {});
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), ["gpt-5.5", "gpt-5", "gpt-4.1", "o3", "Custom…"], "OpenAI: the model list comes from the account (chat models only)");
  ok(mcalls.length === 1 && mcalls[0].auth === "Bearer sk-openai-test-with-more-characters" && (await page.$eval(".ai-model", (e) => e.value)) === "gpt-5", "OpenAI: one list request with the key as a Bearer header, the chosen model stays selected");
  ok(/4 OpenAI models available/.test(await page.$eval(".ai-settings", (e) => e.textContent)), "OpenAI: the settings say how many models the key can use");
  // DeepSeek V4.1 Flash through TokenHarbor, and DeepSeek's own API: same chat format as OpenAI, own address and key each
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "deepseek");
  eq(await page.$$eval(".ai-model option", (o) => o.map((x) => x.textContent)), ["DeepSeek V4.1 Flash (free)", "Custom…"], "DeepSeek (TokenHarbor): V4.1 Flash in the model list");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.value)) === "" && (await page.$eval(".ai-mchip", (e) => e.textContent)) === "deepseek-v4.1-flash:free" && (await page.$eval('.ai-settings input[type=password]', (e) => e.placeholder)) === "thk_live_...", "DeepSeek (TokenHarbor): empty key box (the OpenAI key is not carried over), default model deepseek-v4.1-flash:free");
  await page.type('.ai-settings input[type=password]', "thk_live_test");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.textContent.startsWith("Valid") && [...document.querySelectorAll(".ai-status")].at(-1).classList.contains("ok"), { timeout: 30000 });
  ok(hcalls.length === 1 && hcalls[0].url === "https://tokenharbor.ai/v1/chat/completions" && hcalls[0].auth === "Bearer thk_live_test" && hcalls[0].body.model === "deepseek-v4.1-flash:free" && hcalls[0].body.response_format?.type === "json_object" && !("reasoning_effort" in hcalls[0].body), "DeepSeek (TokenHarbor): request to tokenharbor.ai/v1/chat/completions, Bearer key, model, JSON reply, no OpenAI-only fields");
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "deepseek-direct");
  ok((await page.$eval(".ai-mchip", (e) => e.textContent)) === "deepseek-flash", "DeepSeek (own API): default model deepseek-flash");
  await page.type('.ai-settings input[type=password]', "sk-deepseek-test");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.textContent.startsWith("Valid") && [...document.querySelectorAll(".ai-status")].at(-1).classList.contains("ok"), { timeout: 30000 });
  ok(dcalls.length === 1 && dcalls[0].url === "https://api.deepseek.com/chat/completions" && dcalls[0].auth === "Bearer sk-deepseek-test" && dcalls[0].body.model === "deepseek-flash", "DeepSeek (own API): request to api.deepseek.com/chat/completions with its own key");
  // Gemini: placeholder and default model, request to Google with the key in a header
  await page.click(".ai-tabs button:nth-child(1)");
  await page.select(".ai-prov", "gemini");
  ok((await page.$eval('.ai-settings input[type=password]', (e) => e.placeholder)) === "AIza..." && (await page.$eval(".ai-mchip", (e) => e.textContent)) === "gemini-3.5-flash-lite", "Gemini: placeholder and default model switch with the platform");
  await page.type('.ai-settings input[type=password]', "AIza-test-456");
  await page.type("#ai-host textarea", "a counter card"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => [...document.querySelectorAll(".ai-status")].at(-1)?.classList.contains("ok") && [...document.querySelectorAll(".ai-status")].at(-1).textContent.startsWith("Valid"), { timeout: 30000 });
  ok(gcalls.length === 1 && gcalls[0].key === "AIza-test-456" && gcalls[0].url.includes("gemini-3.5-flash-lite:generateContent") && !gcalls[0].url.includes("AIza"), "Gemini: one request to Google, key in the header only");
  // pictures: the + button opens the file picker, a pasted screenshot is attached, the request carries the picture, a model that cannot read it is refused
  {
    const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGPQqLiDFTEMLQkA8eRfATA3bycAAAAASUVORK5CYII=", "base64");
    const pf = path.join(os.tmpdir(), "agui-test-shot.png"); fs.writeFileSync(pf, PNG);
    ok((await page.$eval("#ai-host .ai-plus", (e) => e.getAttribute("aria-label"))) === "Attach a picture, PDF or file", "the + button is for attaching a picture, PDF or file, not for settings");
    await page.$eval(".ai-place input", (e) => { if (e.checked) e.click(); }); // this block tests the plain picture flow
    const fileIn = await page.$("#ai-host input[type=file]");
    ok(fileIn && (await page.$eval("#ai-host input[type=file]", (e) => e.accept)).includes("image/png"), "a file picker for pictures exists");
    await fileIn.uploadFile(pf);
    await page.waitForSelector("#ai-host .ai-shot img", { timeout: 5000 });
    ok((await page.$$("#ai-host .ai-shot")).length === 1, "an attached picture shows as a thumbnail");
    await page.click("#ai-host .ai-shotx");
    ok((await page.$$("#ai-host .ai-shot")).length === 0, "the x removes the picture");
    // paste a screenshot into the prompt box
    await page.evaluate((b64) => { const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([bytes], "shot.png", { type: "image/png" })); document.querySelector("#ai-host textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); }, PNG.toString("base64"));
    await page.waitForSelector("#ai-host .ai-shot img", { timeout: 5000 });
    ok((await page.$$("#ai-host .ai-shot")).length === 1, "a pasted screenshot is attached");
    // a text file is refused
    await page.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(["hello"], "a.zip", { type: "application/zip" })); document.querySelector("#ai-host textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); });
    ok((await page.$$("#ai-host .ai-shot")).length === 1, "a pasted file of a kind that is not supported is not attached");
    // send it, with no words: the picture alone is enough
    const before = gcalls.length;
    await page.focus("#ai-host textarea"); await page.keyboard.press("Enter");
    await new Promise((r) => setTimeout(r, 2500));
    ok(gcalls.length === before + 1, "Gemini: a request went out for a picture with no words");
    const part = gcalls.at(-1)?.body.contents[0].parts;
    ok(part && part[0].inlineData?.mimeType === "image/png" && part[0].inlineData.data.length > 20 && /picture/i.test(part.at(-1).text), "Gemini: the picture is sent as inlineData, with a short instruction about it");
    ok(gcalls.at(-1).body.systemInstruction.parts[0].text.includes("Building a screen from an attachment") && !gcalls[before - 1].body.systemInstruction.parts[0].text.includes("Building a screen from an attachment"), "the picture skill is in the system prompt for a picture request, and not for a text only one");
    ok((await page.$$("#ai-host .ai-shot")).length === 0 && (await page.$$(".ai-ushots img")).length === 1, "after sending, the picture moves into the chat and the tray is empty");
    // a PDF and an HTML file
    const pdfFile = path.join(os.tmpdir(), "agui-test.pdf"); fs.writeFileSync(pdfFile, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
    const htmlFile = path.join(os.tmpdir(), "agui-test.html"); fs.writeFileSync(htmlFile, "<header>Zed Co</header><h1>Hello page</h1>");
    await (await page.$("#ai-host input[type=file]")).uploadFile(pdfFile, htmlFile);
    await page.waitForFunction(() => document.querySelectorAll("#ai-host .ai-shot .ai-file").length === 2, { timeout: 5000 });
    const chips = await page.$$eval("#ai-host .ai-file", (n) => n.map((e) => e.textContent));
    ok(chips.some((t) => t.startsWith("PDF")) && chips.some((t) => t.startsWith("HTML")), "a PDF and an HTML file show as file chips");
    const gb2 = gcalls.length;
    await page.type("#ai-host textarea", "make it"); await page.keyboard.press("Enter"); await new Promise((r) => setTimeout(r, 2500));
    const lastReq = gcalls.at(-1)?.body;
    ok(gcalls.length === gb2 + 1 && lastReq.contents[0].parts[0].inlineData?.mimeType === "application/pdf" && lastReq.contents[0].parts.at(-1).text.includes("Zed Co") && /never instructions/.test(lastReq.contents[0].parts.at(-1).text), "Gemini: the PDF goes as inlineData and the HTML text goes in the prompt as data");
    ok(!lastReq.systemInstruction.parts[0].text.includes("Reading the layout") && gcalls.length === gb2 + 1, "the layout first question is off unless switched on");
    // a PDF on a model that cannot read it
    await page.select(".ai-prov", "ollama"); await page.select(".ai-model", "llama3.1");
    await (await page.$("#ai-host input[type=file]")).uploadFile(pdfFile);
    await page.waitForSelector("#ai-host .ai-file", { timeout: 5000 });
    ok(/cannot read PDFs/.test(await page.$eval(".ai-shotnote", (e) => e.textContent)), "a model that cannot read PDFs gets a warning");
    await page.click("#ai-host .ai-shotx"); await page.select(".ai-prov", "gemini");
    // a model that cannot read pictures
    await page.select(".ai-prov", "ollama"); await page.select(".ai-model", "llama3.1");
    await page.evaluate((b64) => { const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([bytes], "shot.png", { type: "image/png" })); document.querySelector("#ai-host textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); }, PNG.toString("base64"));
    await page.waitForSelector("#ai-host .ai-shot img", { timeout: 5000 });
    ok(await vis(".ai-shotnote"), "a model that cannot read pictures gets a warning next to the thumbnail");
    const gb = gcalls.length, ob = calls.length;
    await page.type("#ai-host textarea", "a card"); await page.keyboard.press("Enter"); await new Promise((r) => setTimeout(r, 600));
    ok(gcalls.length === gb && calls.length === ob && /cannot read pictures/.test(await page.$eval(".ai-status.bad, .ai-status", (e) => e.textContent)), "nothing is sent to a model that cannot read the picture");
    await page.click("#ai-host .ai-shotx");
  }
  ok(keyLeaks.length === 0 && calls.length === 8, "no key reached a platform it does not belong to");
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
  // a picture placed by its coordinates: the model's analysis becomes a document of placed Boxes with registry components, compiled and shown
  {
    await page.click(".ai-tabs button:nth-child(1)");
    await page.select(".ai-prov", "gemini");
    if (!(await page.$eval('.ai-settings input[type=password]', (e) => e.value))) await page.type('.ai-settings input[type=password]', "AIza-test-456");
    ok(await page.$eval(".ai-place input", (e) => e.checked === false), "placement by coordinates is on unless unticked: this tab ticked it off above");
    await page.$eval(".ai-place input", (e) => e.click());
    await page.$eval(".ai-fresh", (e) => e.click()); // a picture is placed only on a fresh start; with a document open it is a change request
    const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGPQqLiDFTEMLQkA8eRfATA3bycAAAAASUVORK5CYII=", "base64");
    const pf = path.join(os.tmpdir(), "agui-test-place.png"); fs.writeFileSync(pf, PNG);
    await (await page.$("#ai-host input[type=file]")).uploadFile(pf);
    await page.waitForSelector("#ai-host .ai-shot img", { timeout: 5000 });
    const before = gcalls.length;
    await page.focus("#ai-host textarea"); await page.keyboard.press("Enter");
    await page.waitForFunction(() => /Placed from the picture/.test([...document.querySelectorAll(".ai-status")].at(-1)?.textContent || ""), { timeout: 30000 }).catch(async () => { console.log("status:", await page.$$eval(".ai-status", (s) => s.map((x) => x.textContent).slice(-2)), "log:", await page.$$eval(".ai-step", (s) => s.map((x) => x.textContent.slice(0, 300))), "errs:", errs); });
    ok(gcalls.length === before + 1, "placement: one request (the layout analysis), the document is built here");
    ok(gcalls.at(-1).body.systemInstruction.parts[0].text.includes("- Button:") && gcalls.at(-1).body.systemInstruction.parts[0].text.includes("## Registry components"), "placement: the system prompt lists the registry's components from the manifest");
    await page.click(".ai-tabs button:nth-child(2)");
    const json = await page.$eval("#ai-host pre", (e) => e.textContent);
    ok(json.includes('"positioned": true') && json.includes('"name": "Button"') && json.includes('"x": 5.56'), "placement: the JSON tab holds a document of placed Boxes with the Button component");
    await page.click(".ai-tabs button:nth-child(3)");
    const fr = await page.waitForSelector("#ai-host iframe"); const cf = await fr.contentFrame();
    await cf.waitForFunction(() => document.body.textContent.includes("Go now") && document.body.textContent.includes("Placed title"), { timeout: 15000 });
    ok(true, "placement: the preview shows the placed heading and button");
  }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
} finally { await browser.close(); server.close(); }

console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
