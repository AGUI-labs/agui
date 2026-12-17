export interface Art { kinds: Uint8Array; parents: Int32Array; tags: Uint8Array; sigs: Int32Array; init: Uint32Array }
export interface Rt {
  mount(root: Element, art: Art): void;
  unmount(): void;
  set(i: number, v: number): void;
  burst(first: number, count: number, base: number): void;
  wasmBytes(): number;
}
export const TAGS = ["div", "span"];
