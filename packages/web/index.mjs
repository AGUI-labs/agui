// @agui/web: mount a compiled AGUI artifact into the DOM.
//   import { mount, minimalUi } from "@agui/web";
//   const app = await mount(el, artifact, minimalUi);   // artifact: object or JSON text from `agui build --strip`
import "./src/host.js";
import "./src/impl-minimal.js";
import "./src/impl-solidui.js";
import init, { AguiRuntime } from "./pkg-esm/agui_runtime.js";

const wasmUrl = new URL("./pkg-esm/agui_runtime_bg.wasm", import.meta.url);
const api = { init: (w) => init({ module_or_path: w ?? wasmUrl }), AguiRuntime };
let started;

/** Components for registry `minimal-ui` / `solidui` (plain DOM). Other registries bring their own object. */
export const minimalUi = globalThis.AguiWebMinimalUi;
export const solidUi = globalThis.AguiWebSolidUi;

/**
 * @param {Element} root where the UI goes
 * @param {object|string} artifact compiled artifact
 * @param {Record<string, (ctx:{props:object, emit:(event:string, payload?:object)=>void}) => {el:Node, mount?:Node, set?:(name:string, value:any)=>void}>} implementation
 * @param {{wasm?: BufferSource|URL|Response, onNavigate?:(to:string)=>void, fetch?:typeof fetch}} [opts]
 * @returns {Promise<{dispose():void}>}
 */
export function mount(root, artifact, implementation, opts = {}) {
  started ??= api.init(opts.wasm); // wasm is fetched and compiled once per page
  return started.then(() => globalThis.AguiWeb.mountWith({ init: async () => {}, AguiRuntime }, root, artifact, implementation, opts));
}
export { coerce, payloadFor, planFor, plansFor, resolveExport } from "./src/mapping.js";
