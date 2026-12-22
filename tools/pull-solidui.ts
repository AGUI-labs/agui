#!/usr/bin/env node
// node tools/pull-solidui.ts [--from ../solidUI]     pull solidUI's registry and components into this repo, then check they agree
// node tools/pull-solidui.ts --check                 only check (no solidUI checkout needed); verify-all runs this
// node tools/pull-solidui.ts --watch                 pull once, then pull again whenever solidUI's built manifest changes (run `bun run agui:watch` in solidUI so it is rebuilt on save)
//
// A registry has two halves that must move together:
//   metadata        vendor/solidui/manifest.json   what each component is, its props and events (compiler and AI read this)
//   implementation  site/kit/agui-kit.js + .css    the real components that draw it (the browser runs this)
// Pull = regenerate solidUI's manifest, copy it to vendor/, rebuild the kit, refresh the site data (tools/sync-site.ts does all of that),
// then check the two halves describe the same components, and write vendor/solidui/pull.json (which solidUI commit, which hashes).
// If the manifest names a component the kit cannot draw ("No implementation for X"), or the other way round, this fails.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const from = path.resolve(process.argv.includes("--from") ? process.argv[process.argv.indexOf("--from") + 1] : path.join(root, "../solidUI"));
const sha = (f: string) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
if (process.argv.includes("--watch")) {
  // each pull is a fresh run of this script; a rebuilt manifest with the same content (the pull itself rebuilds it) is not a change
  const me = fileURLToPath(import.meta.url), args = process.argv.slice(2).filter((a) => a !== "--watch");
  const manifest = path.join(from, "public/agui/manifest.json");
  const pull = () => { const r = spawnSync("node", [me, ...args], { stdio: "inherit" }); console.log(r.status ? `[${new Date().toLocaleTimeString()}] pull FAILED (exit ${r.status}); waiting for the next change` : `[${new Date().toLocaleTimeString()}] pulled`); };
  const pulled = () => { try { return JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/pull.json"), "utf8")).manifestSha256; } catch { return ""; } };
  pull();
  console.log(`watching ${manifest}; Ctrl-C stops`);
  let timer: ReturnType<typeof setTimeout> | undefined;
  fs.watch(path.dirname(manifest), (_e, file) => {
    if (file !== "manifest.json") return;
    clearTimeout(timer);
    timer = setTimeout(() => { try { if (sha(manifest) !== pulled()) pull(); } catch { /* being rewritten: the next event comes */ } }, 1500);
  });
  await new Promise(() => {});
}
const git = (...a: string[]): string | null => { const r = spawnSync("git", a, { cwd: from, encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };

if (!check) {
  if (!fs.existsSync(path.join(from, "src/agui"))) { console.error(`not a solidUI checkout: ${from}`); process.exit(1); }
  const r = spawnSync("node", [path.join(root, "tools/sync-site.ts"), "--from", from], { stdio: "inherit" });
  if (r.status) { console.error("sync-site failed, nothing was checked"); process.exit(r.status); }
}

const vendorManifest = path.join(root, "vendor/solidui/manifest.json");
const manifest = JSON.parse(fs.readFileSync(vendorManifest, "utf8"));
const names = Object.keys(manifest.components);
const kitFile = path.join(root, "site/kit/agui-kit.js");
const kit = Object.keys((await import(pathToFileURL(kitFile).href)).solidKit || {});

ok(sha(vendorManifest) === sha(path.join(root, "site/data/manifest.json")), "site/data/manifest.json is the vendored manifest");
if (!check && fs.existsSync(path.join(from, "public/agui/manifest.json"))) ok(sha(vendorManifest) === sha(path.join(from, "public/agui/manifest.json")), "the vendored manifest is solidUI's current public/agui/manifest.json");
const missing = names.filter((n) => !kit.includes(n)), extra = kit.filter((n) => !manifest.components[n]);
ok(missing.length === 0, `every manifest component has an implementation in the kit${missing.length ? ": missing " + missing.join(", ") : ` (${names.length} of ${names.length})`}`);
ok(extra.length === 0, `the kit draws nothing the manifest does not describe${extra.length ? ": " + extra.join(", ") : ""}`);

const pullFile = path.join(root, "vendor/solidui/pull.json");
if (!check && !fails) {
  const info = { registry: manifest.id, manifestVersion: manifest.version, components: names.length, manifestSha256: sha(vendorManifest), kitSha256: sha(kitFile), solidUI: { commit: git("rev-parse", "HEAD"), uncommittedChanges: (git("status", "--porcelain") || "").length > 0 } };
  fs.writeFileSync(pullFile, JSON.stringify(info, null, 2) + "\n");
  console.log(`wrote vendor/solidui/pull.json (solidUI ${info.solidUI.commit?.slice(0, 10)}${info.solidUI.uncommittedChanges ? ", with uncommitted changes" : ""})`);
}
if (fs.existsSync(pullFile)) {
  const info = JSON.parse(fs.readFileSync(pullFile, "utf8"));
  ok(info.manifestSha256 === sha(vendorManifest), "pull.json matches the vendored manifest (it has not been edited or replaced by hand)");
  ok(info.kitSha256 === sha(kitFile), "pull.json matches the kit in site/kit (the kit and the manifest came from one pull)");
} else if (check) ok(false, "vendor/solidui/pull.json is missing: run node tools/pull-solidui.ts once");
console.log(fails ? `${fails} failed` : "all ok");
process.exit(fails ? 1 : 0);
