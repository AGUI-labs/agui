// The part of @agui/web a page needs when it brings its own components: mount and createQueryCache, without the plain DOM kits
// (index.mjs is this and the kits). The pages `agui` makes for solidUI load this file.
import "./src/host.js";
import init, { AguiRuntime } from "./pkg-esm/agui_runtime.js";

const wasmUrl = new URL("./pkg-esm/agui_runtime_bg.wasm", import.meta.url);
/** Each runtime starts once per page: the small one, and the full one for an artifact with `matches` (regular expressions). */
let small, full;
const startSmall = (/** @type {BufferSource|URL|Response|undefined} */ w) => (small ??= init({ module_or_path: w ?? wasmUrl }).then(() => AguiRuntime));
const startFull = () => (full ??= import("./pkg-esm/full/agui_runtime.js").then(async (m) => { await m.default(); return m.AguiRuntime; }));
const needsFull = (/** @type {string} */ text) => /"fn"\s*:\s*"matches"/.test(text);

/**
 * @param {Element} root where the UI goes
 * @param {object|string} artifact compiled artifact
 * @param {import("./index.d.ts").Implementation} implementation
 * @param {import("./index.d.ts").MountOptions} [opts]
 * @returns {Promise<{dispose():void}>}
 */
export function mount(root, artifact, implementation, opts = {}) {
  const text = typeof artifact === "string" ? artifact : JSON.stringify(artifact);
  // a runtime given by the caller (opts.wasm) is the small one; an artifact that needs more still gets the full one
  return (needsFull(text) ? startFull() : startSmall(opts.wasm)).then((/** @type {any} */ Runtime) => globalThis.AguiWeb.mountWith({ init: async () => {}, AguiRuntime: Runtime }, root, text, implementation, opts));
}
/** A cache of resource answers to share between mounts (pass it as opts.queryCache): pages opened again show their data at once. */
export const createQueryCache = () => globalThis.AguiWeb.createQueryCache();
