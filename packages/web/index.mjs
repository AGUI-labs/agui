// @agui/web: mount a compiled AGUI artifact into the DOM.
//   import { mount, minimalUi } from "@agui/web";
//   const app = await mount(el, artifact, minimalUi);   // artifact: object or JSON text from `agui build --strip`
import "./src/impl-minimal.js";
import "./src/impl-solidui.js";

/** Components for registry `minimal-ui` / `solidui` (plain DOM). Other registries bring their own object. */
export const minimalUi = globalThis.AguiWebMinimalUi;
export const solidUi = globalThis.AguiWebSolidUi;
export { mount, createQueryCache } from "./mount.mjs";
export { coerce, payloadFor, planFor, plansFor, resolveExport } from "./src/mapping.js";
