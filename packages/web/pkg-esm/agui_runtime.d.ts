/* tslint:disable */
/* eslint-disable */

export class AguiRuntime {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Run the handler of `event` on `node` and return the ops for what changed.
     */
    dispatch(node: number, event: string, payload_json: string): Uint32Array;
    /**
     * Ops that build the initial UI.
     */
    mount(): Uint32Array;
    /**
     * The host's answer to a mutate effect. `ok` false: the request failed or the status was not 2xx; `text` is the error text or the body.
     */
    mutation_result(mutation: string, id: number, ok: boolean, text: string): Uint32Array;
    constructor(artifact_json: string);
    /**
     * The host's answer to a fetch effect. Returns the ops for what changed.
     */
    resource_result(resource: string, id: number, ok: boolean, body: string): Uint32Array;
    /**
     * Things the host must do, as JSON: [["nav", "/x"], ["fetch", "name", "https://...", "3"], ["mutate", "name", "POST", "https://...", "{json body}", "4"]].
     */
    take_effects(): string;
    /**
     * `[[id, text], ...]`: array texts whose slot was reused. Apply as `strings[id] = text` after take_strings, before the ops.
     */
    take_reused(): string;
    /**
     * Strings interned since the last call, as a JSON array. Call after every mount/dispatch, before applying the ops.
     */
    take_strings(): string;
}

/**
 * The layout engine for hosts: tree JSON, viewport, measurements JSON in; resolved rectangles and diagnostics JSON out.
 */
export function layout_solve(tree: string, width: number, height: number, measures: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_aguiruntime_free: (a: number, b: number) => void;
    readonly aguiruntime_dispatch: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly aguiruntime_mount: (a: number, b: number) => void;
    readonly aguiruntime_mutation_result: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => void;
    readonly aguiruntime_new: (a: number, b: number, c: number) => void;
    readonly aguiruntime_resource_result: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => void;
    readonly aguiruntime_take_effects: (a: number, b: number) => void;
    readonly aguiruntime_take_reused: (a: number, b: number) => void;
    readonly aguiruntime_take_strings: (a: number, b: number) => void;
    readonly layout_solve: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export4: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
