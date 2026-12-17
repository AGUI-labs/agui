# JSON-Driven UI Runtime: Implementation Architecture

> **Superseded in parts (17 December 2026).** This file describes the TypeScript-runtime design. Decided since: compiler **and runtime are Rust**, one core with thin SDKs; the web renderer is a **command buffer** (u32 ops + interned strings) applied by a DOM host; registries are **direct pinned links**, framework-neutral. For what exists now read the "Abhi asal mein kya hai" box at the top of `docs/architecture.html` and `README.md`. Sections 1-4 and 6-8 below still describe the intent; sections on the TS runtime (5, signals, scheduler) do not match the code.


Ye document `JSON_UI_Runtime_Product_Architecture_v0.2.pdf` ka concrete implementation version hai. PDF mein *kya* aur *kyun* hai. Yahan *kaise* hai: packages, data contracts, interfaces aur build order.

---

## 1. System view

```
                    ┌──────────────────────────────────────────────┐
                    │  AI Layer (optional, probabilistic)          │
                    │  intent → plan → JSON → fix errors → patch   │
                    └───────┬───────────────────────────▲──────────┘
                            │ UI Spec (JSON)            │ structured diagnostics
                            ▼                           │
 Developer JSON ──►  ┌─────────────────────────────────────────────┐
                     │  COMPILER (Rust, deterministic, pure)       │
                     │  parse → AST → resolve → validate →         │
                     │  normalize(IR) → optimize → emit            │
                     └───────┬───────────────────▲─────────────────┘
                             │                   │ metadata (pinned, cached)
                             │            ┌──────┴────────┐
                             │            │ REGISTRY      │ manifests + schemas
                             │            │ (metadata)    │ + impl packages
                             │            └──────┬────────┘
                             ▼ Compiled Artifact │ impl packages (verified)
                     ┌─────────────────────────────────────────────┐
                     │  RUNTIME (TS, client-side)                  │
                     │  runtime tree · signals · scheduler ·       │
                     │  events/actions · resources · patch API     │
                     └───────┬─────────────────────────────────────┘
                             │ RenderOps (create/set/insert/move/remove)
                             ▼
                     ┌─────────────────────────────────────────────┐
                     │  RENDERER (DOM adapter; native later)       │
                     └─────────────────────────────────────────────┘
```

**Boundary rules (inhe todna nahi hai):**

| Rule | Why |
|---|---|
| Compiler kabhi AI, network ya clock ko call nahi karta | Determinism: same input + same registry version se same artifact |
| Runtime kabhi compile ya validate nahi karta (sirf patch-time checks) | Hot path chhota rehta hai |
| Renderer sirf `RenderOps` leta hai, signals ya AST nahi | Native renderers baad mein plug ho sakte hain |
| AI sirf Operations API se runtime ko chhoota hai | Runtime internals safe rehte hain |
| Registry metadata aur implementation alag packages hain | Compiler ko code nahi chahiye, renderer ko schema nahi |

---

## 2. Repo layout (monorepo)

```
json-ui-runtime/
├── spec/                       # Phase 0: single source of truth
│   ├── ui-spec.schema.json     # JSON Schema for UI documents
│   ├── registry-manifest.schema.json
│   ├── artifact.schema.json
│   ├── diagnostics.md          # error codes + format
│   └── CHANGELOG.md            # specVersion history
│
├── crates/                     # Rust
│   ├── ui-ast/                 # types: Node, Props, Binding, ActionRef, NodeId
│   ├── ui-registry-model/      # types: Manifest, ComponentContract, PropSchema
│   ├── ui-compiler/            # pipeline (see §4)
│   ├── ui-compiler-wasm/       # wasm-bindgen wrapper (browser/local mode)
│   ├── ui-compiler-cli/        # `uic build|check|inspect`
│   └── registry-service/       # HTTP: serve manifests, versions, integrity hashes
│
├── packages/                   # TypeScript
│   ├── signals/                # zero-DOM reactive core
│   ├── runtime/                # tree, scheduler, events, resources, patch engine
│   ├── renderer-dom/           # RenderOps → DOM
│   ├── renderer-api/           # Renderer interface (shared with native later)
│   ├── registry-web-base/      # built-in components (Box, Text, Button, Card…)
│   ├── ai-ops/                 # Operations API + tool definitions for the LLM
│   └── ai-agent/               # prompts, loop: generate → compile → fix (optional)
│
├── examples/
├── bench/                      # mount / update / list / memory vs React & Solid
└── tests/
    ├── conformance/            # spec-level fixtures: input.json → expected artifact/diags
    └── e2e/
```

`spec/` aur `tests/conformance/` Rust aur TS dono ke liye common hain. Compiler aur runtime ke beech contract JSON Schema se enforce hota hai, shared code se nahi.

---

## 3. Core data contracts

### 3.1 UI Spec (authoring format)

```jsonc
{
  "specVersion": "1",
  "meta": { "title": "Analytics", "registry": "https://reg.example/minimal-ui@1.2.0" },
  "state": { "count": { "type": "number", "initial": 0 } },
  "resources": { "stats": { "handler": "http.get", "args": { "url": "/api/stats" } } },
  "root": {
    "kind": "component", "key": "card-1", "name": "Card",
    "props": { "variant": "elevated" },
    "children": [
      { "kind": "text", "value": { "bind": "state.count" } },
      { "kind": "component", "name": "Button",
        "props": { "label": "Add" },
        "on": { "press": [ { "action": "state.update", "target": "count", "op": "inc" } ] } }
    ]
  }
}
```

- Node kinds: `element | text | component | fragment`. Plus control nodes `if`, `for`, `match` (Phase 6).
- Bindings: `{ "bind": "<path>" }` ya `{ "expr": <typed expr tree> }`. Expression strings eval nahi hote. Ye ek chhota typed AST hai: `add`, `eq`, `not`, `get`, `concat`.
- Actions allowlisted names hain (`state.set`, `state.update`, `nav.go`, `resource.refetch`). Inme arbitrary code nahi hota.
- Har node ki `key` stable honi chahiye. Agar nahi di to compiler deterministic key assign karta hai (path hash).

### 3.2 Registry manifest (metadata only)

```jsonc
{
  "id": "minimal-ui", "version": "1.2.0",
  "compat": { "spec": "^1", "runtime": "^0.2" },
  "integrity": "sha384-…",
  "implementation": { "web": { "url": "…/web.js", "integrity": "sha384-…" } },
  "components": {
    "Card": {
      "semantics": "Groups related content",
      "props": { "variant": { "enum": ["flat","elevated"], "default": "flat" } },
      "children": { "allow": "any" },
      "events": {},
      "a11y": { "role": "group" },
      "platforms": ["web","android","ios"]
    }
  },
  "tokens": { "radius.md": "8px" }
}
```

### 3.3 Compiled artifact (compiler ka output)

```jsonc
{
  "artifactVersion": "1",
  "pins": { "spec": "1.0.0", "compiler": "0.3.1", "registry": { "minimal-ui": "1.2.0#sha384…" } },
  "strings": ["Analytics", "elevated", …],         // string table
  "nodes": [ /* flat array, parent/child by index */ ],
  "static": [ /* subtree ids that never change → create once */ ],
  "bindings": [ { "node": 4, "slot": "text", "deps": ["count"] } ],
  "handlers": [ { "node": 7, "event": "press", "actions": [ … ] } ],
  "resources": [ … ],
  "sourceMap": { … }       // node index → JSON pointer, for diagnostics
}
```

MVP mein ye **inspectable JSON** hai. Binary format tab aayega jab profiling mein zaroorat dikhe.

### 3.4 Diagnostics (compiler aur runtime dono yahi format emit karte hain)

```jsonc
{ "code": "UI2004", "severity": "error",
  "message": "Prop 'varient' is not defined on Card",
  "pointer": "/root/props/varient",
  "hint": { "didYouMean": "variant", "allowed": ["flat","elevated"] } }
```

Code ranges: `UI1xxx` parse, `UI2xxx` registry/props, `UI3xxx` semantic (bindings, keys, cycles), `UI4xxx` limits/security, `UI5xxx` runtime-patch. Ye format AI feedback loop ka input hai, isliye machine-readable (`hint`) hona zaroori hai.

### 3.5 Patch / Operations (runtime ke liye)

```jsonc
{ "txn": "t-91", "baseVersion": 14, "scope": "page:dashboard",
  "ops": [
    { "op": "insert_node", "parent": "card-1", "position": 2, "node": { … } },
    { "op": "update_props", "node": "btn-3", "patch": { "label": "Save" } }
  ] }
```

Runtime pehle patch ko compiler ke validator se guzarta hai (wasm ya local), phir atomically apply karta hai. Agar `baseVersion` purana hai ya koi op fail hota hai, to poora txn rollback ho jaata hai.

---

## 4. Compiler (Rust): `ui-compiler`

```
&str ─► parse ─► ast ─► resolve ─► validate ─► lower(IR) ─► optimize ─► emit ─► Artifact
          │                 │           │                      │
          └──── Diagnostics (collect-all, never panic) ◄───────┘
```

| Pass | Module | Kaam |
|---|---|---|
| parse | `parse.rs` | `serde_json` + span tracking (JSON pointer ↔ byte offset), `specVersion` gate |
| resolve | `resolve.rs` | Registry manifest load (pinned, trait `RegistryProvider`), component → contract |
| validate | `validate/{props,children,events,bindings,keys,limits}.rs` | Contract checks, duplicate keys, binding cycles, depth/node limits, URL allowlist |
| lower | `lower.rs` | Defaults inline karna, fragments flatten karna, keys assign karna, string interning, flat node table |
| optimize | `opt/{static_hoist,dead_branch,const_fold}.rs` | Static subtrees mark karna, constant bindings fold karna, unreachable `if` branches hatana |
| emit | `emit.rs` | Pins + artifact serialize karna, deterministic ordering, content hash |

Design choices:
- `RegistryProvider` ek trait hai (`fs`, `http+cache`, `in-memory`). Isse compiler testable aur offline-capable rehta hai.
- Passes pure functions hain: `fn(Input, &Ctx) -> (Output, Vec<Diagnostic>)`.
- Error aane par bhi compile chalta rehta hai taaki AI ko ek hi baar mein saare errors mil jaayein.
- Ek `Compiler::compile_incremental(artifact, patch)` baad mein add hoga (Phase 8). MVP mein full recompile hota hai.

---

## 5. Runtime (TypeScript)

### 5.1 `signals`
`signal<T>()`, `computed()`, `effect()`, `batch()`, `untracked()`, `onCleanup()`, `createRoot()` (owner/disposal tree). Isme DOM ka koi import nahi hai. Cycle detection aur max-iteration guard pehle din se rahega.

### 5.2 `runtime`

```
Artifact ─► Instantiator ─► RuntimeTree ──► RenderOps ─► Renderer
                │               ▲
                │               └── PatchEngine ◄── Operations API (AI/app)
                ├─► BindingGraph (signal ↔ node slot)
                ├─► EventRouter ──► ActionRegistry (allowlisted handlers)
                └─► ResourceManager (state machine + cache + cancel)
```

| Module | Responsibility |
|---|---|
| `tree/` | `RuntimeNode { id, key, kind, comp, props, children, parent, rendererHandle, owner }`, `Map<key, node>` index |
| `instantiate/` | Artifact ko tree mein convert karta hai. `static` subtrees ek hi baar mount hote hain |
| `bindings/` | Har binding ek `effect` hai jo ek hi slot ko patch karta hai. Isme VDOM nahi hai |
| `structural/` | `if`/`for` ke liye keyed reconcile (insert/move/remove) sirf list level par |
| `scheduler/` | Microtask batching, priority (input > update > resource), error boundary |
| `events/` | Ek delegated listener. `press → actions[]` allowlist se resolve hota hai |
| `actions/` | `state.*`, `nav.go`, `resource.*`. Plugins sirf registry se capability le kar register hote hain |
| `resources/` | `idle→pending→success|error|cancelled`, `AbortController`, request-id stale guard, cache/retry/timeout |
| `patch/` | Txn apply, version check, rollback log, patch ke baad diagnostics `UI5xxx` |
| `limits/` | Node count, depth, updates/sec, concurrent resources |

### 5.3 Renderer interface (`renderer-api`)

```ts
interface Renderer<H> {
  createElement(tag: string, ns?: string): H;
  createText(value: string): H;
  setProp(h: H, name: string, value: unknown): void;
  setText(h: H, value: string): void;
  insert(parent: H, child: H, before: H | null): void;
  move(parent: H, child: H, before: H | null): void;
  remove(h: H): void;
  listen(h: H, event: string, cb: (e: UIEvent) => void): Unlisten;
}
```

`renderer-dom` ise DOM par implement karta hai. Isme `textContent`/`setAttribute` use hote hain, `innerHTML` kabhi nahi. Component implementations (registry impl packages) is interface ke upar chalte hain. Native renderers baad mein yahi interface bridge ke through implement karenge.

---

## 6. AI layer (`ai-ops`, `ai-agent`)

```
User intent
   │
   ▼
agent loop ──► discover_components ──► get_component_schema
   │                                         │
   │         ┌───────────────────────────────┘
   ▼         ▼
 generate UI Spec ──► validate_ui_spec ──► [diagnostics?] ──yes──► revise (max N)
                                              │ no
                                              ▼
                                      commit → runtime → inspect_ui_tree
```

- `ai-ops` PDF §16 ke 9 operations ko typed tool definitions mein expose karta hai. Har call mein `scope`, `baseVersion` aur auth token hota hai.
- `ai-agent` alag package hai. Compiler aur runtime isse depend nahi karte. Ise hata do to bhi product chalta hai.
- `inspect_ui_tree` redacted snapshot deta hai (ids, kinds, props allowed by scope), raw state nahi.

---

## 7. Security model

| Surface | Control |
|---|---|
| JSON input | Max bytes, depth, node count compile-time par (`UI4xxx`) aur runtime patch-time par |
| Tags / props / events | Registry contract se allowlist. Jo list mein nahi hai wo reject hota hai |
| Expressions | Typed expr AST. Isme `eval` ya `Function` nahi hai |
| Strings | Hamesha text nodes banenge. `href`/`src` ke liye scheme allowlist (`https`, `mailto`, relative) |
| Registry fetch | Version pin + SRI hash + signature (optional). Hash match na ho to load nahi hota |
| Impl packages | Trust level `builtin | verified | untrusted`. Untrusted wale sandboxed iframe/worker mein chalenge (post-MVP) |
| Resources | Handler allowlist + permission manifest (network origins, storage) |
| AI patches | Scope-limited, version-checked, transactional, rate-limited |

---

## 8. Testing & benchmarks

- **Conformance suite** (`tests/conformance`): `input.json + registry.json → expected artifact | diagnostics`. Rust aur TS dono isse pass karte hain.
- **Property tests**: random valid specs → compile → instantiate → render, aur invariants check karna (no dangling nodes, cleanup complete).
- **Patch fuzzing**: random op sequences, rollback correctness.
- **Golden diagnostics**: AI feedback loop ke liye error messages stable rehne chahiye.
- **Bench** (PDF §12 ka plan): mount 1k/10k nodes, single-signal update (DOM nodes touched), list reorder, memory, bundle size. React aur Solid ke saath same machine par compare hoga. Jab tak numbers nahi aate, "faster" claim nahi karenge.

---

## 9. Build order (MVP → PDF roadmap se mapped)

| Step | Deliverable | Done when |
|---|---|---|
| 0 | `spec/` schemas, diagnostics codes, 20 conformance fixtures | Schemas Rust aur TS dono mein validate hote hain |
| 1 | `ui-ast` + `parse` + `renderer-dom` + static mount | Hello-world JSON DOM mein render hota hai |
| 2 | Registry manifest + `resolve` + `validate/props,children` | Galat prop par `UI2004` hint ke saath aata hai |
| 3 | `lower` + `emit` + artifact schema + CLI `uic build` | Same input par byte-identical artifact |
| 4 | Runtime tree + stable keys + disposal | Mount/unmount par leak nahi |
| 5 | `signals` + bindings + scheduler | Counter demo mein sirf 1 text node patch hota hai |
| 6 | Events + actions allowlist | Button se state update, arbitrary code zero |
| 7 | `if`/`for` keyed structural ops | List reorder mein minimal moves |
| 8 | Resources state machine | Stale response test pass |
| 9 | Patch engine + Operations API (bina AI ke) | Txn rollback tests pass |
| 10 | `ai-agent` loop | Prompt → valid UI, ≤3 revise rounds |
| 11 | Wasm compiler, bench, hardening | Local compile mode aur benchmark report |

**MVP boundary = steps 0–6.** Step 7 ke baad ka kaam MVP ke bahar hai.

---

## 10. Open decisions (aage badhne se pehle tay karne hain)

1. **Expression language**: sirf `bind` (path) rakhein, ya typed `expr` tree bhi ho? MVP mein sirf `bind` recommend karta hoon.
2. **State ownership**: state spec ke andar declare ho, ya host app inject kare? Meri recommendation: spec mein declare ho aur host `externalState` bhi inject kar sake.
3. **Compiler hosting**: server-first (PDF §14) ya wasm-first? Recommendation: CLI aur wasm pehle, kyunki isse offline aur test dono aasan hote hain. Server compiler baad mein ek thin wrapper hoga.
4. **Registry impl loading**: ESM dynamic import (simple) ya sandboxed (safe)? MVP mein sirf `builtin` aur `verified` trust levels rakho.
5. **Key stability for AI**: auto-generated keys patch ke baad badal sakte hain. Kya AI ko key explicitly dene ko force karein? Recommendation: haan, validator warning de.
