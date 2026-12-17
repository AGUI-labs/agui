// Variant A: runtime written in TypeScript, talks to the DOM directly.
import { Art, Rt, TAGS } from "./types";

export async function create(): Promise<Rt> {
  let nodes: Node[] = [];
  let vals: Uint32Array;
  let bind: Int32Array;
  let flag: Uint8Array;
  let dirty: number[] = [];

  function flush() {
    for (let k = 0; k < dirty.length; k++) {
      const s = dirty[k];
      flag[s] = 0;
      nodes[bind[s]].nodeValue = String(vals[s]);
    }
    dirty.length = 0;
  }
  return {
    mount(root, art: Art) {
      const n = art.kinds.length;
      nodes = new Array(n);
      nodes[0] = root;
      bind = new Int32Array(art.init.length).fill(-1);
      vals = art.init.slice();
      flag = new Uint8Array(art.init.length);
      dirty = [];
      for (let i = 1; i < n; i++) {
        let node: Node;
        if (art.kinds[i] === 0) node = document.createElement(TAGS[art.tags[i]]);
        else { const s = art.sigs[i]; bind[s] = i; node = document.createTextNode(String(art.init[s])); }
        nodes[art.parents[i]].appendChild(node);
        nodes[i] = node;
      }
    },
    unmount() { nodes = []; },
    set(i, v) {
      vals[i] = v;
      if (!flag[i]) { flag[i] = 1; dirty.push(i); }
      flush();
    },
    burst(first, count, base) {
      for (let k = 0; k < count; k++) {
        const s = first + k;
        vals[s] = base + k;
        if (!flag[s]) { flag[s] = 1; dirty.push(s); }
      }
      flush();
    },
    wasmBytes: () => 0,
  };
}
