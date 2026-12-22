// The solidui registry straight from the library's own manifest (AGUI_SOLIDUI_MANIFEST): a rebuilt manifest shows on the next call
// without restarting the server, a missing source falls back to the vendor copy and says so, and agui_check uses the live manifest.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let bad = 0;
const ok = (name: string, cond: boolean, extra = "") => { if (!cond) bad++; console.log(`${cond ? "ok  " : "FAIL"} ${name} ${extra}`); };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agui-mcp-live-"));
const live = path.join(dir, "manifest.json");
const base = JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/manifest.json"), "utf8"));
const withThing = (name: string) => ({ ...base, version: "9.9.9", components: { ...base.components, [name]: { semantics: `A ${name} that only the live manifest has.`, props: { label: { type: "string", required: true } }, children: { allow: "none" }, events: {} } } });
fs.writeFileSync(live, JSON.stringify(withThing("LiveOne")));

// a JSON-RPC answer as the server sent it: the checks read into it freely
type Answer = any;
function server(env: Record<string, string>) {
  const p = spawn("node", [path.join(here, "server.ts")], { stdio: ["pipe", "pipe", "inherit"], env: { ...process.env, ...env } });
  const rl = readline.createInterface({ input: p.stdout }), waiting = new Map<number, (m: Answer) => void>(); let n = 0;
  rl.on("line", (l) => { const m = JSON.parse(l); waiting.get(m.id)?.(m); });
  const rpc = (method: string, params?: unknown): Promise<Answer> => new Promise((res) => { const id = ++n; waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); });
  const call = async (name: string, args: Record<string, unknown>): Promise<string> => (await rpc("tools/call", { name, arguments: args })).result.content[0].text;
  return { p, rpc, call };
}
const s = server({ AGUI_SOLIDUI_MANIFEST: live });
await s.rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "0" } });
let t = await s.call("agui_component", { registry: "solidui", name: "LiveOne" });
ok("a component only in the live manifest is found", /REGISTRY solidui@9\.9\.9 \[read now from /.test(t) && /only the live manifest has/.test(t), t.split("\n")[0]);
const doc = (name: string) => JSON.stringify({ specVersion: "1", root: { kind: "component", name, props: { label: "x" } } });
let r = JSON.parse(await s.call("agui_check", { registry: "solidui", document: doc("LiveOne") }));
ok("agui_check validates against the live manifest", r.ok === true, JSON.stringify(r).slice(0, 120));
fs.writeFileSync(live, JSON.stringify(withThing("LiveTwo")));
t = await s.call("agui_component", { registry: "solidui", name: "LiveTwo" });
ok("a rebuilt manifest shows on the next call, no restart", /LiveTwo/.test(t) && !/isError/.test(t));
t = await s.call("agui_component", { registry: "solidui", name: "LiveOne" });
ok("what was removed from the live manifest is gone", /no component 'LiveOne'/.test(t));
t = await s.call("agui_components", { registry: "solidui", index: true });
ok("the index says where it came from", /\[read now from .*manifest\.json\]/.test(t));
t = await s.call("agui_component", { registry: "minimal-ui", name: "Button" });
ok("another registry is not affected", /bundled copy/.test(t));
fs.rmSync(live);
t = await s.call("agui_component", { registry: "solidui", name: "Button" });
ok("a missing source falls back to the vendor copy and says so", /\[vendor copy \(the live source could not be used/.test(t) && /Button/.test(t), t.split("\n")[0]);
s.p.kill();
const l = server({ AGUI_SOLIDUI_MANIFEST: "https://127.0.0.1:9/agui/manifest.json" });
await l.rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "0" } });
t = await l.call("agui_component", { registry: "solidui", name: "Button" });
ok("an https link that cannot be reached falls back to the vendor copy", /\[vendor copy \(the live source could not be used/.test(t) && /Button/.test(t), t.split("\n")[0]);
l.p.kill();
// a real https link: a local TLS server with a throwaway certificate (the test turns certificate checking off for this one child only)
import https from "node:https";
import { execFileSync } from "node:child_process";
{
  const key = path.join(dir, "k.pem"), crt = path.join(dir, "c.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", crt, "-days", "1", "-subj", "/CN=localhost"], { stdio: "ignore" });
  let hits = 0, body = JSON.stringify(withThing("FromTheLink"));
  const srv = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(crt) }, (req, res) => { hits++; res.writeHead(200, { "content-type": "application/json" }).end(body); }).listen(0);
  const h = server({ AGUI_SOLIDUI_MANIFEST: `https://localhost:${(srv.address() as import("node:net").AddressInfo).port}/agui/manifest.json`, NODE_TLS_REJECT_UNAUTHORIZED: "0", AGUI_SOLIDUI_TTL_MS: "400" });
  await h.rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "0" } });
  t = await h.call("agui_component", { registry: "solidui", name: "FromTheLink" });
  ok("a manifest from an https link is read", /\[fetched from localhost:\d+ at /.test(t) && /only the live manifest has/.test(t), t.split("\n")[0]);
  await h.call("agui_component", { registry: "solidui", name: "FromTheLink" });
  ok("a second call inside the time limit does not fetch again", hits === 1, `fetches: ${hits}`);
  body = JSON.stringify(withThing("FromTheLinkTwo"));
  await new Promise((r) => setTimeout(r, 600));
  t = await h.call("agui_component", { registry: "solidui", name: "FromTheLinkTwo" });
  ok("after the time limit the link is read again and the change shows", /FromTheLinkTwo/.test(t) && hits === 2, `fetches: ${hits}`);
  body = "not json";
  await new Promise((r) => setTimeout(r, 600));
  t = await h.call("agui_component", { registry: "solidui", name: "Button" });
  ok("a link that answers with something that is not a manifest falls back", /\[vendor copy \(/.test(t), t.split("\n")[0]);
  h.p.kill(); srv.close();
}
const plain = server({});
await plain.rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "0" } });
t = await plain.call("agui_component", { registry: "solidui", name: "Button" });
ok("without the setting nothing changes: the pinned copy answers", /\[bundled copy\]/.test(t));
plain.p.kill();
fs.rmSync(dir, { recursive: true, force: true });
console.log(bad ? `${bad} failed` : "all ok");
process.exit(bad ? 1 : 0);
