// node examples/web-app/build.mjs  ->  examples/web-app/dist
// 1. copy assets with a content hash in the name   2. point documents at the hashed names
// 3. `agui build --strip` each document against the registry   4. copy the AGUI host + wasm   5. write screens.json
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, "../..");
const src = join(here, "src"), dist = join(here, "dist"), agui = join(root, "target/release/agui");
const registry = join(root, "registry/minimal-ui/manifest.json");
const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 8);

rmSync(dist, { recursive: true, force: true });
for (const d of ["assets", "screens", "agui"]) mkdirSync(join(dist, d), { recursive: true });

// assets: hero.svg -> assets/hero.<hash>.svg
const assetMap = {};
for (const f of readdirSync(join(src, "assets"))) {
  const buf = readFileSync(join(src, "assets", f)), { name, ext } = parse(f), out = `${name}.${hash(buf)}${ext}`;
  writeFileSync(join(dist, "assets", out), buf); assetMap["/assets/" + f] = "/assets/" + out;
}

// screens: rewrite asset paths, compile, write with a hash
const routes = {}, tmp = join(here, ".tmp"); mkdirSync(tmp, { recursive: true });
for (const f of readdirSync(join(src, "screens"))) {
  let text = readFileSync(join(src, "screens", f), "utf8");
  for (const [from, to] of Object.entries(assetMap)) text = text.replaceAll(from, to);
  const doc = join(tmp, f), art = join(tmp, f.replace(".json", ".artifact.json"));
  writeFileSync(doc, text);
  execFileSync(agui, ["build", doc, "--registry", registry, "--strip", "-o", art], { stdio: "inherit" });
  const buf = readFileSync(art), { name } = parse(f), out = `screens/${name}.${hash(buf)}.json`;
  writeFileSync(join(dist, out), buf); routes[name === "home" ? "/" : "/" + name] = out;
}
rmSync(tmp, { recursive: true });
writeFileSync(join(dist, "screens.json"), JSON.stringify(routes, null, 2));

// host: the AGUI runtime for the browser (JS glue + wasm), unchanged
const web = join(root, "packages/web");
for (const f of ["index.mjs", "mount.mjs"]) cpSync(join(web, f), join(dist, "agui", f));
cpSync(join(web, "src"), join(dist, "agui/src"), { recursive: true });
// the runtime, and in full/ the one a screen with `matches` loads
cpSync(join(web, "pkg-esm"), join(dist, "agui/pkg-esm"), { recursive: true, filter: (f) => !f.endsWith(".d.ts") });

cpSync(join(src, "index.html"), join(dist, "index.html"));
cpSync(join(src, "main.mjs"), join(dist, "main.mjs"));
console.log("built", dist);
