import { Art, Rt } from "./types";

const ROWS = 3333; // root + 3 nodes per row = 10,000 nodes
function makeArtifact(): Art {
  const n = 1 + ROWS * 3;
  const kinds = new Uint8Array(n), parents = new Int32Array(n), tags = new Uint8Array(n), sigs = new Int32Array(n).fill(-1);
  const init = new Uint32Array(ROWS);
  for (let r = 0; r < ROWS; r++) {
    const d = 1 + r * 3, s = d + 1, t = d + 2;
    kinds[d] = 0; tags[d] = 0; parents[d] = 0;
    kinds[s] = 0; tags[s] = 1; parents[s] = d;
    kinds[t] = 1; parents[t] = s; sigs[t] = r; init[r] = r;
  }
  return { kinds, parents, tags, sigs, init };
}
const med = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const p95 = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length * 0.95)]; };
const gc = () => (window as any).gc?.();
const heap = () => (performance as any).memory.usedJSHeapSize as number;

async function main() {
  const q = new URLSearchParams(location.search);
  const v = q.get("v")!, mode = q.get("mode")!;
  const t0 = performance.now();
  const mod = await import(`./${v}.js`);
  const rt: Rt = await mod.create();
  const startup = performance.now() - t0;
  if (mode === "startup") { (window as any).__result = { startup }; return; }

  const root = document.getElementById("root")!;
  const art = makeArtifact();
  const check = (sig: number, expect: number) => {
    const got = root.children[sig].firstElementChild!.textContent;
    if (got !== String(expect)) throw new Error(`verify failed sig ${sig}: ${got} != ${expect}`);
  };

  // warmup
  for (let i = 0; i < 3; i++) { rt.mount(root, art); rt.unmount(); root.replaceChildren(); }

  const mountSync: number[] = [], mountLayout: number[] = [];
  for (let i = 0; i < 25; i++) {
    let t = performance.now(); rt.mount(root, art); mountSync.push(performance.now() - t);
    check(5, 5);
    rt.unmount(); root.replaceChildren();
    t = performance.now(); rt.mount(root, art); void (root as HTMLElement).offsetHeight; mountLayout.push(performance.now() - t);
    rt.unmount(); root.replaceChildren();
  }

  // memory: heap delta around one mount
  gc(); const h0 = heap();
  rt.mount(root, art);
  const h1 = heap();
  const heapDelta = h1 - h0;

  // single update (event -> DOM patch), mounted tree
  const N = 20000, trials: number[] = [];
  for (let tr = 0; tr < 7; tr++) {
    const t = performance.now();
    for (let k = 0; k < N; k++) rt.set((k * 7919) % ROWS, 100000 + k);
    trials.push(((performance.now() - t) / N) * 1000); // microseconds
  }
  check(((N - 1) * 7919) % ROWS, 100000 + N - 1);

  // burst: 1000 signals, one flush
  const burst: number[] = [];
  for (let i = 0; i < 40; i++) {
    const t = performance.now(); rt.burst(0, 1000, 500000 + i * 1000); burst.push(performance.now() - t);
  }
  check(999, 500000 + 39 * 1000 + 999);
  check(0, 500000 + 39 * 1000);

  // burst + layout
  const burstLayout: number[] = [];
  for (let i = 0; i < 40; i++) {
    const t = performance.now(); rt.burst(0, 1000, 900000 + i * 1000); void (root as HTMLElement).offsetHeight; burstLayout.push(performance.now() - t);
  }
  const wasm = rt.wasmBytes();
  (window as any).__result = {
    startup,
    mountSyncMs: { median: med(mountSync), p95: p95(mountSync) },
    mountLayoutMs: { median: med(mountLayout), p95: p95(mountLayout) },
    singleUpdateUs: { median: med(trials), min: Math.min(...trials) },
    burst1kMs: { median: med(burst), p95: p95(burst) },
    burst1kLayoutMs: { median: med(burstLayout), p95: p95(burstLayout) },
    jsHeapDeltaAfterMountBytes: heapDelta,
    wasmLinearMemoryBytes: wasm,
  };
}
main().catch((e) => { (window as any).__result = { error: String(e && e.stack || e) }; });
