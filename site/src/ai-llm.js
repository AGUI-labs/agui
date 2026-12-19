// The AI playground's brain, with no DOM: build the prompt, call a model, pull the JSON out of its answer, check it with the
// AGUI compiler and, when the compiler says no, give the model the errors and ask again. Everything that touches the outside
// (the model call, the compiler) is passed in, so it can be tested without either.

/** The registry as short text the model can read: each component with its props, events and children rule. */
export function compactRegistry(manifest) {
  const m = typeof manifest === "string" ? JSON.parse(manifest) : manifest;
  // what an item of an array looks like, so a model writes columns as {key,label} objects and not as plain strings
  const shape = (it) => {
    if (it == null) return "any";
    if (typeof it === "string") return it;
    if (it.fields) return `{${Object.entries(it.fields).map(([k, f]) => `${k}${f.required ? "*" : ""}:${f.enum ? f.enum.join("|") : f.type === "array" ? `array of ${shape(f.items)}` : f.type}`).join(", ")}}`;
    if (it.type === "object") return it.values ? `{any key: ${it.values} value}` : "object";
    return it.type || "any";
  };
  const type = (p) => (p.enum ? p.enum.join("|") : p.type === "array" ? `array of ${shape(p.items)}` : p.type);
  const prop = ([n, p]) => `${n}${p.required ? "*" : ""}:${type(p)}${p.default !== undefined ? `=${JSON.stringify(p.default)}` : ""}`;
  return Object.entries(m.components).filter(([, c]) => !c.deprecated).map(([name, c]) => {
    const props = Object.entries(c.props || {}).map(prop).join(", ");
    // an event's payload says which fields an action may read from it: a Checkbox's change carries checked, not value
    const events = Object.entries(c.events || {}).map(([n, e]) => `${n}(${Object.entries(e.payload || {}).map(([k, t]) => `${k}:${typeof t === "string" ? t : t?.type ?? "any"}`).join(", ")})`).join(", ");
    const kids = c.children?.allow === "none" ? "no children" : "children ok";
    return `- ${name}: ${c.semantics} props: ${props || "none"}. ${events ? `events: ${events}. ` : ""}${kids}.`;
  }).join("\n");
}

/** The classes an element may use, grouped by prefix so 400 names fit in a few lines: `bg: danger primary ...` means bg-danger, bg-primary. */
export function classVocabulary(manifest) {
  const m = typeof manifest === "string" ? JSON.parse(manifest) : manifest;
  const list = m?.styles?.classes || [];
  if (!list.length) return "";
  const groups = new Map();
  for (const c of list) {
    const i = c.lastIndexOf(":") + 1, j = c.indexOf("-", i);
    const key = j < 0 ? "" : c.slice(0, j), rest = j < 0 ? c : c.slice(j + 1);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(rest);
  }
  const lines = [...groups].map(([k, v]) => (k ? `${k}-{${v.join(",")}}` : v.join(" ")));
  return `\n\n# Classes for an element's "class"\nAn element (not a component) may carry "class": a string of space separated names from this list, and nothing else (the page has CSS for exactly these; any other name is UI2016). Who decides the look: if the user states a choice (an exact colour such as red or #dc2626, a gradient, a size, a shadow, a radius), do exactly that, in an element's \"style\" (hex or rgb() colours, linear-gradient(...); it overrides the classes). If the user states no choice, use these classes so the page follows the theme. Classes for layout and spacing can be mixed with a style. Hover: only the hover: classes below exist; a hover colour the user names that none of them matches cannot be written, so use the nearest hover: class. A group such as bg-{danger,primary} means bg-danger and bg-primary.\n${lines.join("\n")}`;
}

/** Words people use for a component, from each component's `synonyms`: "box" and "section" may point at several, and the model picks the one that fits. */
export function synonymList(manifest) {
  const m = typeof manifest === "string" ? JSON.parse(manifest) : manifest;
  const byWord = new Map();
  for (const [name, c] of Object.entries(m.components)) {
    if (c.deprecated) continue;
    for (const w of c.synonyms || []) { const k = w.trim().toLowerCase(); if (!byWord.has(k)) byWord.set(k, []); byWord.get(k).push(name); }
  }
  if (!byWord.size) return "";
  const lines = [...byWord].sort(([a], [b]) => a.localeCompare(b)).map(([w, names]) => `${w} = ${names.join(" or ")}`);
  return `\n\n# Other words people use\nThe user may say one of these words instead of a component name. Several components for one word means: pick the one that fits what they describe.\n${lines.join("; ")}`;
}

export function systemPrompt(skill, manifest, registryId) {
  return `${skill}

# This task
Write the UI the user describes as ONE AGUI JSON document for the registry "${registryId}". Set "meta": {"registry": "${registryId}"}.
Reply with the JSON document only: no markdown fences, no commentary. Use only these components (* = required prop, then type or allowed values, =default):

${compactRegistry(manifest)}${synonymList(manifest)}${classVocabulary(manifest)}`;
}

/** The JSON object in a model answer, even if it wrapped it in a fence or added a sentence around it. */
export function extractJson(text) {
  const t = String(text ?? "").trim();
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : t;
  const a = body.indexOf("{"), b = body.lastIndexOf("}");
  if (a < 0 || b < a) return null;
  return body.slice(a, b + 1);
}

/** Compiler errors as the short text a model fixes things from. */
export function describeErrors(report) {
  if (report.error) return report.error;
  return report.diagnostics.filter((d) => d.severity === "error" || d.severity === undefined || d.severity === "Error").map((d) => {
    const h = d.hint || {};
    const bits = [`${d.code} at ${d.pointer || "(document)"}: ${d.message}`];
    if (h.didYouMean) bits.push(`did you mean ${h.didYouMean}`);
    const list = h.allowed || h.available; if (Array.isArray(list)) bits.push(`allowed: ${list.join(", ")}`);
    return bits.join("; ");
  }).join("\n");
}

/**
 * Asks for a document and fixes it until the compiler accepts it, at most `maxFixes` more times.
 * @param {{prompt:string, current?:string, ask:(messages:{role:string,content:string}[])=>Promise<string>, compile:(doc:string)=>Promise<object>, maxFixes?:number, onStep?:(s:object)=>void}} o
 * @returns {Promise<{ok:boolean, doc:string|null, report:object|null, attempts:number, steps:object[]}>}
 */
export async function generate({ prompt, current, ask, compile, maxFixes = 3, onStep = () => {} }) {
  const messages = [];
  if (current) {
    messages.push({ role: "user", content: `Here is the current document:\n${current}\n\nChange it as follows and reply with the whole new document: ${prompt}` });
  } else messages.push({ role: "user", content: prompt });
  const steps = [];
  const step = (s) => { steps.push(s); onStep(s); };
  let last = { doc: null, report: null };
  for (let attempt = 1; attempt <= 1 + maxFixes; attempt++) {
    const text = await ask(messages);
    const doc = extractJson(text);
    messages.push({ role: "assistant", content: text });
    if (doc == null) {
      step({ attempt, ok: false, text: "The model did not answer with JSON." });
      messages.push({ role: "user", content: "That was not a JSON document. Reply with ONE AGUI JSON document only." });
      continue;
    }
    let report;
    try { JSON.parse(doc); report = await compile(doc); } catch (e) { report = { ok: false, error: String(e.message || e), diagnostics: [] }; }
    last = { doc, report };
    if (report.ok) { step({ attempt, ok: true, text: attempt === 1 ? "Valid on the first try." : `Valid after ${attempt - 1} fix${attempt > 2 ? "es" : ""}.` }); return { ok: true, doc, report, attempts: attempt, steps }; }
    const why = describeErrors(report);
    step({ attempt, ok: false, text: why });
    messages.push({ role: "user", content: `The AGUI compiler rejected that document:\n${why}\n\nFix every error and reply with the whole corrected document, JSON only.` });
  }
  return { ok: false, doc: last.doc, report: last.report, attempts: 1 + maxFixes, steps };
}

// ---- model providers ----
const m = (id, label) => ({ id, label });
export const PROVIDERS = {
  anthropic: { label: "Claude", vendor: "Anthropic", needsKey: true, host: "https://api.anthropic.com", keyHint: "sk-ant-...",
    models: [m("claude-sonnet-5-5", "Claude Sonnet 5.5"), m("claude-opus-5-5", "Claude Opus 5.5"), m("claude-haiku-5-5", "Claude Haiku 5.5")] },
  openai: { label: "OpenAI", vendor: "OpenAI", needsKey: true, host: "https://api.openai.com", keyHint: "sk-...",
    models: [m("gpt-5", "GPT-5"), m("gpt-5-mini", "GPT-5 mini"), m("gpt-4.1", "GPT-4.1")] },
  gemini: { label: "Gemini", vendor: "Google", needsKey: true, host: "https://generativelanguage.googleapis.com", keyHint: "AIza...",
    models: [m("gemini-3.5-flash-lite", "Gemini 3.5 Flash Lite"), m("gemini-2.5-flash", "Gemini 2.5 Flash"), m("gemini-2.5-pro", "Gemini 2.5 Pro")] },
  ollama: { label: "Ollama (local)", vendor: "your machine", needsKey: false, host: "http://localhost:11434",
    models: [m("llama3.1", "Llama 3.1"), m("qwen2.5-coder", "Qwen 2.5 Coder")] },
};
/** Reasoning effort is a setting only for the models that have it (OpenAI's GPT-5 family). */
export const hasEffort = (provider, model) => provider === "openai" && /^gpt-5/.test(model);
/** Level: how hard to try. It sets how many automatic fixes the loop may ask for, and GPT-5's reasoning effort. */
export const LEVELS = { low: { label: "Low", fixes: 1 }, medium: { label: "Medium", fixes: 3 }, high: { label: "High", fixes: 5 } };

/** One function per provider: (messages) -> the model's text. The key goes only to that provider's own host, in a header. */
export function makeAsk({ provider, model, key, host, system, effort, fetchImpl = fetch, signal }) {
  const base = (host || PROVIDERS[provider].host).replace(/\/$/, "");
  if (provider === "anthropic") {
    return async (messages) => {
      const r = await fetchImpl(`${base}/v1/messages`, {
        method: "POST", signal,
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model, max_tokens: 4096, system, messages }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error?.message || `Anthropic answered ${r.status}`);
      return (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    };
  }
  if (provider === "openai") {
    return async (messages) => {
      const r = await fetchImpl(`${base}/v1/chat/completions`, {
        method: "POST", signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model, response_format: { type: "json_object" },
          ...(hasEffort(provider, model) && effort ? { reasoning_effort: effort } : {}),
          messages: [{ role: "system", content: system }, ...messages],
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error?.message || `OpenAI answered ${r.status}`);
      const text = j.choices?.[0]?.message?.content;
      if (!text) throw new Error(j.choices?.[0]?.message?.refusal ? `OpenAI refused: ${j.choices[0].message.refusal}` : "OpenAI returned no text");
      return text;
    };
  }
  if (provider === "gemini") {
    // the key goes in a header, never in the URL, so it cannot end up in logs or the address bar
    return async (messages) => {
      const r = await fetchImpl(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST", signal,
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 8192 },
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error?.message || `Gemini answered ${r.status}`);
      const text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
      if (!text) throw new Error(j.promptFeedback?.blockReason ? `Gemini blocked the prompt (${j.promptFeedback.blockReason})` : "Gemini returned no text");
      return text;
    };
  }
  if (provider === "ollama") {
    return async (messages) => {
      const r = await fetchImpl(`${base}/api/chat`, {
        method: "POST", signal, headers: { "content-type": "application/json" },
        body: JSON.stringify({ model, stream: false, messages: [{ role: "system", content: system }, ...messages] }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Ollama answered ${r.status}`);
      return j.message?.content ?? "";
    };
  }
  throw new Error(`unknown provider ${provider}`);
}
