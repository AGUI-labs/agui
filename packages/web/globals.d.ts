// Types of the globals the classic scripts share (for the type check only; nothing here is shipped as code).
// host.js sets window.AguiWeb, impl-minimal.js and impl-solidui.js set the component sets; wasm_bindgen is the no-modules wasm glue.
import type { Implementation, MountOptions, QueryCache } from "./index.d.ts";

/** The runtime class from wasm, as far as the host uses it. */
export interface AguiRuntimeLike {
  mount(): Uint32Array;
  free(): void;
  [method: string]: any;
}
export interface RuntimeApi {
  init(wasm?: unknown): Promise<unknown>;
  readonly AguiRuntime: (new (...args: any[]) => AguiRuntimeLike) & { open(artifactJson: Uint8Array): AguiRuntimeLike };
}
export interface MountedApp {
  /** Where the UI is: the root given to mount, or with takeOver the element that took its place. */
  root: Element;
  dispatch(id: number, event: string, payload?: Record<string, unknown>): void;
  /** The current value of a state, or undefined when the document has none. */
  state(name: string): unknown;
  dispose(): void;
}
export interface AguiWebApi {
  mount(root: Element, artifact: object | string, implementation: Implementation, opts?: MountOptions): Promise<MountedApp>;
  mountWith(api: RuntimeApi, root: Element, artifact: object | string, implementation: Implementation, opts?: MountOptions): Promise<MountedApp>;
  createQueryCache(): QueryCache;
}

declare global {
  var AguiWeb: AguiWebApi;
  var AguiWebMinimalUi: Implementation;
  var AguiWebSolidUi: Implementation;
  var wasm_bindgen: ((opts: { module_or_path: unknown }) => Promise<unknown>) & { AguiRuntime: RuntimeApi["AguiRuntime"] };
}
