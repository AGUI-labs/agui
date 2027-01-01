export type Ctx = { props: Record<string, unknown>; emit(event: string, payload?: Record<string, unknown>): /* false when the document does not handle the event */ unknown };
export type Component = { el: Node; mount?: Node; set?(name: string, value: unknown): void; dispose?(): void };
export type Implementation = Record<string, (ctx: Ctx) => Component> & {
  /** optional, not enumerable: load the code of these components before a page that uses them is drawn (mount calls it) */
  load?(names: Iterable<string>): Promise<void>;
  /** optional, not enumerable: called when a page that is on the screen already is drawn again (takeOver); the answer ends the drawing and is there when all it needs has loaded */
  first?(): () => Promise<void>;
};
export interface MountOptions { /** the runtime's wasm (pkg-esm/agui_runtime_bg.wasm) from somewhere else. An artifact with `matches` still loads its own, pkg-esm/full */ wasm?: BufferSource | URL | Response; onNavigate?(to: string): void; /** theme.toggle: switch dark and light yourself (default: data-theme and the dark class on <html>, kept in localStorage "agui-theme") */ onTheme?(): void; fetch?: typeof fetch; /** send cookies with mutations (default: no) */ credentials?: boolean; /** ask before a mutation is sent; return false to cancel (e.g. confirm every DELETE) */ confirm?(method: string, url: string): boolean | Promise<boolean>; /** the root holds HTML from `agui ssr`: replace it with the live UI */ replace?: boolean; /** one cache of resource answers shared by several mounts (createQueryCache()): a page opened again shows its data at once */ queryCache?: QueryCache; /** like replace, but keeps what the user typed or toggled and replays clicks recorded by early.js */ hydrate?: boolean; /** like hydrate, for a page that shows the server HTML: the live UI is drawn out of sight, in a copy of the root, which then takes the root's place (it is `root` of the answer) */ takeOver?: boolean }
/** Resource answers by URL, kept between mounts. `log` takes listeners that see every fetch, answer, cache hit and mutation. */
export type QueryCache = { entries: Map<string, { body: string | null; at: number; used: number; flight?: Promise<[boolean, string]> }>; mounts: Set<(path: string) => void>; log: Set<(event: Record<string, unknown>) => void>; recent: { t: number; e: Record<string, unknown> }[] };
export function createQueryCache(): QueryCache;
export const minimalUi: Implementation;
export const solidUi: Implementation;
export function mount(root: Element, artifact: object | string, implementation: Implementation, opts?: MountOptions): Promise<{ root: Element; dispose(): void; state(name: string): unknown }>;
export { coerce, payloadFor, planFor, plansFor, resolveExport, type Plan } from "./src/mapping.js";
