export type Plan =
  | { ok: true; name: string; module: string; export: string; props: { agui: string; to: string; type: string }[]; childrenFrom: string | null; fixed: Record<string, unknown>; events: { agui: string; callback: string; fields: string[] }[] }
  | { ok: false; name: string; custom?: boolean; reason: string };
export function coerce(type: string, v: unknown): unknown;
export function planFor(name: string, comp: unknown, entry: unknown): Plan;
export function plansFor(manifest: { components: Record<string, unknown>; implementations?: Record<string, any> }, target: string): Record<string, Plan>;
export function payloadFor(fields: string[], args: unknown[]): Record<string, unknown> | undefined;
export function resolveExport(mod: unknown, path: string): unknown;
