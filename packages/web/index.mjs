// @luna/web: mount a compiled Luna artifact into the DOM.
//   import { mount, minimalUi } from "@luna/web";
//   const app = await mount(el, artifact, minimalUi);   // artifact: object or JSON text from `luna build --strip`
import "./src/host.js";
import "./src/impl-minimal.js";
import "./src/impl-solidui.js";
import init, { LunaRuntime } from "./pkg-esm/luna_runtime.js";

const wasmUrl = new URL("./pkg-esm/luna_runtime_bg.wasm", import.meta.url);
const api = { init: (w) => init({ module_or_path: w ?? wasmUrl }), LunaRuntime };
let started;

/** Components for registry `minimal-ui` / `solidui` (plain DOM). Other registries bring their own object. */
export const minimalUi = globalThis.LunaWebMinimalUi;
export const solidUi = globalThis.LunaWebSolidUi;

/**
 * @param {Element} root where the UI goes
 * @param {object|string} artifact compiled artifact
 * @param {Record<string, (ctx:{props:object, emit:(event:string, payload?:object)=>void}) => {el:Node, mount?:Node, set?:(name:string, value:any)=>void}>} implementation
 * @param {{wasm?: BufferSource|URL|Response, onNavigate?:(to:string)=>void, fetch?:typeof fetch}} [opts]
 * @returns {Promise<{dispose():void}>}
 */
export function mount(root, artifact, implementation, opts = {}) {
  started ??= api.init(opts.wasm); // wasm is fetched and compiled once per page
  return started.then(() => globalThis.LunaWeb.mountWith({ init: async () => {}, LunaRuntime }, root, artifact, implementation, opts));
}
export { coerce, payloadFor, planFor, plansFor, resolveExport } from "./src/mapping.js";
