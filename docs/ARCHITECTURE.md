# AGUI architecture, explained from zero

Last updated: 17 December 2026. This file describes what the code does today. (The older TypeScript-runtime design is kept in `docs/archive/ARCHITECTURE-v0-typescript-runtime.md` for history; it no longer matches the code.)

**Who this is for.** Someone who has never built a compiler or a UI framework. Every idea is introduced with a plain example before the technical name. If you only read three parts, read [1. The idea](#1-the-idea-in-one-minute), [3. One example from start to finish](#3-one-example-from-start-to-finish) and [11. Safety](#11-safety-what-agui-blocks-and-what-it-does-not).

---

## Contents

1. [The idea in one minute](#1-the-idea-in-one-minute)
2. [Words you will meet](#2-words-you-will-meet)
3. [One example from start to finish](#3-one-example-from-start-to-finish)
4. [The big picture](#4-the-big-picture)
5. [The AGUI document (what the AI writes)](#5-the-agui-document-what-the-ai-writes)
6. [The registry (the menu of components)](#6-the-registry-the-menu-of-components)
7. [The compiler (the strict checker)](#7-the-compiler-the-strict-checker)
8. [The artifact (the checked, frozen document)](#8-the-artifact-the-checked-frozen-document)
9. [The runtime (the brain that keeps state)](#9-the-runtime-the-brain-that-keeps-state)
10. [The host and the components (the hands)](#10-the-host-and-the-components-the-hands)
11. [Safety: what AGUI blocks and what it does not](#11-safety-what-agui-blocks-and-what-it-does-not)
12. [The tools around the core](#12-the-tools-around-the-core)
13. [How we know it works](#13-how-we-know-it-works)
14. [Map of the repository](#14-map-of-the-repository)
15. [Why it was built this way](#15-why-it-was-built-this-way)
16. [How to extend it](#16-how-to-extend-it)
17. [What is not built or not measured](#17-what-is-not-built-or-not-measured)

---

## 1. The idea in one minute

Today, when an AI builds a web page, it writes code in some framework (React, Solid, Angular, plain HTML). That has three problems:

- The AI has to **choose** a framework, and each has its own rules.
- The code **can do anything** a web page can do, including things you did not want (send cookies somewhere, load a script from a stranger).
- When the code is wrong, the error message is written for humans, not for the AI that has to fix it.

AGUI replaces "write code" with "**fill in a form**". Think of a restaurant order form. The customer (the AI) cannot invent dishes; they tick items from a printed menu. The kitchen (AGUI) checks the form, and if something is wrong it says exactly which line and what is allowed instead ("`Buton` is not on the menu. Did you mean `Button`?").

So AGUI is:

1. A **language** written in JSON (a plain data format, no code). The AI writes a JSON document that describes a UI.
2. A **menu** of allowed components (the *registry*). The host decides the menu, not the AI.
3. A **checker** (the *compiler*, written in Rust) that validates the document against the menu and answers every mistake precisely.
4. An **engine** (the *runtime*, also Rust, compiled to WebAssembly) that keeps the UI's data and tells the page what to change when something happens.
5. **Components** (buttons, cards, tables) that actually draw things. These are ordinary web code in any framework. AGUI does not care which.

The AI never picks a framework. The framework is the *host's* choice. That is the whole point.

---

## 2. Words you will meet

| Word | Plain meaning |
|---|---|
| **JSON** | A text format for data: `{"name": "Asha", "age": 30}`. Not a programming language. |
| **Document** | The JSON the AI writes. It describes one UI. |
| **State** | The values the UI remembers: a counter's number, the text typed in a box. |
| **Node** | One piece of the UI tree: a button, a piece of text, a box that holds other things. |
| **Component** | A named UI piece from the registry, like `Button` or `Card`. |
| **Prop** | A setting on a component: a Button's `label`, a Card's `title`. Short for "property". |
| **Binding** | A link from a prop to a state value: "show whatever `count` is right now". Written `{"bind": "state.count"}`. |
| **Expression** | A tiny calculation written as data, like "count plus 1" or "if loading then 'wait' else 'ready'". |
| **Event** | Something the user does: press a button, type in a box. |
| **Action** | What AGUI does in response to an event: set a state, go to another page, fetch data. |
| **Resource** | A declared web request (fetch some data from an address and put it in state). |
| **Registry** | The list of allowed components and their props. Described by a *manifest*. |
| **Manifest** | One JSON file that is the registry: component names, props, events, rules. No code. |
| **Compiler** | The checker. Reads a document, checks it against the manifest, reports mistakes, and produces an artifact. |
| **Diagnostic** | One message from the compiler: an error or warning with a code, a location and a hint. |
| **JSON Pointer** | A path into a JSON document, like `/root/children/0/props/label`. Tells exactly where a problem is. |
| **Artifact** | The checked, simplified, frozen version of the document that the runtime consumes. |
| **Runtime** | The engine that holds state and decides what changes on screen. |
| **Host** | The program around the runtime (a web page, later an iOS or Android app). It does the actual drawing and network calls. |
| **wasm (WebAssembly)** | A way to run Rust (or C, etc.) inside a web browser at near-native speed. |
| **Rust** | The programming language the compiler and runtime are written in. |
| **Hash / sha256** | A short fingerprint of a file. If one letter changes, the fingerprint changes. Used to pin exact versions. |
| **Pinning** | Saying "use exactly this version", proven by its hash. |
| **Fix loop** | The AI writes, the compiler complains, the AI fixes, repeat until clean. |

---

## 3. One example from start to finish

Follow one tiny UI all the way: **a counter with an Add button and a Reset button.**

### Step 1. A person asks

> "A counter with an Add button and a Reset button, showing the count."

### Step 2. The AI writes an AGUI document

The AI has been told how AGUI works (a short guide called the *skill*) and what components exist (the registry). It writes this:

```json
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Stack",
    "children": [
      { "kind": "component", "name": "Text",
        "props": { "content": { "fn": "concat", "args": ["Count: ", { "bind": "state.count" }] } } },
      { "kind": "component", "name": "Button", "props": { "label": "Add" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Reset" },
        "on": { "press": [{ "action": "state.set", "target": "count", "value": 0 }] } }
    ]
  }
}
```

Reading it like a human:

- `state`: remember one number called `count`, starting at 0.
- `root`: a `Stack` (a layout box) holding three children.
- The first child is `Text` that shows `"Count: "` followed by the current `count`.
- The second is a `Button` labelled Add. When pressed, increase `count`.
- The third is a `Button` labelled Reset. When pressed, set `count` to 0.

There is no JavaScript here. It is data.

### Step 3. The compiler checks it

The compiler is given the document and the registry manifest. It checks, among other things:

- Is `Stack` on the menu? Is `Text`? Is `Button`?
- Does `Button` have a prop called `label`? Is it the right type (text)?
- Is `count` declared as state? Is it a number? Is `inc` allowed on a number?
- Is `press` an event that `Button` actually has?

Suppose the AI had written `"name": "Buton"`. The compiler would answer:

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/1/name
  = did you mean: Button
```

The AI reads that, fixes the typo, and tries again. This is the **fix loop**. If everything is right, the compiler produces the artifact.

### Step 4. The artifact

The artifact is the same UI, but flattened into a numbered list of nodes, with the registry's version and a fingerprint stamped on it:

```
node 0  Stack   (no parent)
node 1  Text    parent 0   content = concat("Count: ", state.count)
node 2  Button  parent 0   label = "Add"     on press: count + 1
node 3  Button  parent 0   label = "Reset"   on press: count = 0
```

Flat lists are easy and fast for a machine to walk. Nothing in the artifact needs to be "figured out" any more; all the checking is done.

### Step 5. The runtime starts

The runtime loads the artifact, creates `count = 0`, and works out the starting screen. It does **not** draw anything itself. Instead it produces a list of simple instructions for the host, such as:

```
create node 0 (Stack)
create node 1 (Text)        set its content to "Count: 0"
create node 2 (Button)      set its label to "Add"
...
put node 1 inside node 0
put node 2 inside node 0
...
listen for "press" on node 2
listen for "press" on node 3
```

### Step 6. The host draws

The host (here, a web page) reads those instructions and acts on them. For "create node 2 (Button)", it looks up the registry's `Button` implementation (some real web code, for example a Solid or React button) and creates one. Now the user sees the counter.

### Step 7. The user clicks Add

1. The browser tells the host: "node 2 was pressed".
2. The host tells the runtime: "node 2, event press".
3. The runtime looks up what that means: "add 1 to `count`". Now `count` is 1.
4. The runtime asks: **which parts of the screen read `count`?** Only the Text node does. It recomputes `"Count: " + count` and gets `"Count: 1"`. That is different from before, so it emits one instruction: `set text of node 1 to "Count: 1"`. The buttons are untouched.
5. The host applies that one instruction. The user sees `Count: 1`.

That "only recompute what depends on the changed value" idea is why the runtime is fast even for big UIs (details in [section 9](#9-the-runtime-the-brain-that-keeps-state)).

### The whole path in one line

```
words -> AI -> AGUI JSON -> compiler (with registry) -> artifact -> runtime -> instructions -> host -> components -> screen
                     ^______ errors with hints, back to the AI ______|
```

---

## 4. The big picture

```
                 +---------------------------+
   You ------->  |  AI agent                 |  reads: the AGUI skill, the component list
  (a prompt)     |  writes an AGUI document   |
                 +-------------+-------------+
                               |  AGUI JSON
                               v
   Registry  -------->  +--------------+  errors + hints (JSON Pointer)
   (the menu)           |  COMPILER    | ------------------------------> back to the AI
   Host policy -------> |  (Rust)      |
   (allowed servers)    +------+-------+
                               |  artifact (checked, hashed)
                               v
                        +--------------+
                        |  RUNTIME     |  holds the state, tracks who reads what
                        |  (Rust/wasm) |
                        +------+-------+
                               |  small instructions (create, set, insert, listen...)
                               v
                        +--------------+     asks components to draw
                        |  HOST        | -----------------------------+
                        |  (web page)  |                              v
                        +------+-------+                     +----------------+
                               ^                             |  COMPONENTS    |
                  user events  |                             |  solidUI / plain|
                               +-----------------------------|  DOM / React    |
                                                             +----------------+
```

Three layers, each with one job:

| Layer | Job | Written in | Who owns it |
|---|---|---|---|
| **Language + compiler** | Say what is allowed, check it, explain mistakes | Rust | AGUI |
| **Runtime** | Keep state, decide what changes | Rust (wasm in the browser) | AGUI |
| **Host + components** | Draw, talk to the network, handle clicks | JavaScript/TypeScript, any framework | You (the product team) |

The line between "AGUI" and "yours" is the **host contract** ([section 10](#10-the-host-and-the-components-the-hands)): a small, fixed set of instructions. As long as a host understands them, it can draw with anything.

---

## 5. The AGUI document (what the AI writes)

A document has exactly these top-level parts:

```json
{
  "specVersion": "1",
  "state":     { ... },     // optional: what the UI remembers
  "resources": { ... },     // optional: data to fetch
  "root":      { ... },     // required: the tree of nodes
  "meta":      { ... }      // optional: extra info, such as which registry to use
}
```

Any other key is an error (UI1014). A misspelled key is never silently ignored. That rule exists because AIs make typos and silent typos are the hardest bugs.

### 5.1 State

State is a set of named, **typed** values with a starting value.

```json
"state": {
  "count":  { "type": "number",  "initial": 0 },
  "name":   { "type": "string",  "initial": "" },
  "open":   { "type": "boolean", "initial": false },
  "todos":  { "type": "array", "items": { "fields": { "title": "string", "done": "boolean" } },
              "initial": [ { "title": "milk", "done": false } ] }
}
```

Types are `string`, `number`, `boolean` and `array`. If `initial` does not match `type`, that is an error (UI3008). Types matter because the compiler uses them to catch mistakes early, for example "you tried to add a string to a number".

### 5.2 Nodes: the tree

The UI is a tree. Every node has a `kind`:

| kind | What it is | Example |
|---|---|---|
| `component` | A named piece from the registry | `{"kind":"component","name":"Button","props":{"label":"Add"}}` |
| `element` | A plain HTML-like tag from a safe allowed list | `{"kind":"element","tag":"a","props":{"href":"/help"},"children":[...]}` |
| `text` | A bit of text | `{"kind":"text","value":"Hello"}` |
| `fragment` | A group of children with no box of its own | `{"kind":"fragment","children":[...]}` |
| `each` | Repeat children once per item of a list | see 5.7 |

Any node can have a `key` (a unique name), `children` (if allowed), `visible` (see 5.5), and `on` (event handlers, see 5.6).

Limits that protect the machine: a tree may be at most **64 levels deep** (UI4001) and at most **100,000 nodes** (UI4002). Nobody needs more, and a malicious or buggy document should not be able to make the engine run out of memory.

### 5.3 Props and bindings

A prop is a setting. It is either a plain value or a **binding**:

```json
"props": { "label": "Add" }                         // plain value, never changes
"props": { "label": { "bind": "state.buttonText" } }  // follows a state value
```

When a bound state changes, the prop updates by itself. Nobody writes "update the label" code. This is the core of the "declarative" style: you describe *what the screen is for any state*, not *how to change it*.

### 5.4 Expressions

Sometimes a prop is a calculation. Expressions are written as data:

```json
{ "fn": "concat", "args": ["Total: ", { "fn": "mul", "args": [{ "bind": "state.price" }, { "bind": "state.qty" }] }] }
```

There are 17 allowed functions and no others:

| Group | Functions |
|---|---|
| Compare | `eq`, `neq`, `gt`, `gte`, `lt`, `lte` |
| Logic | `not`, `and`, `or`, `if` |
| Numbers | `add`, `sub`, `mul`, `min`, `max` |
| Text and lists | `concat`, `length` |

Why so few, and why not real code? Because every function is **typed** and checked (`gt` needs numbers, `if` needs both branches to match), and because there is no way to write a loop that never ends or touch the outside world. Expressions may nest at most 16 levels (UI4005).

### 5.5 Visibility

Any node can say `"visible": <true | false | binding | expression>`. A node that is not visible is removed from the page, not just hidden. The compiler checks that the value is a boolean.

### 5.6 Events and actions

`on` connects an event to a list of actions. These are the actions, and only these (the list and set actions are below):

| Action | What it does |
|---|---|
| `state.set` | Put a value into a state |
| `state.update` | `inc`, `dec` or `toggle` a state (with optional `by`) |
| `nav.go` | Go to a URL (`#anchor`, relative link, `mailto:`, `tel:` or allowed https) |
| `resource.refetch` | Run a declared resource request again |
| `theme.toggle` | Switch the page between the dark and the light theme (the host keeps the choice) |
| `list.append` | Add an item to the end of an array state |
| `list.remove` | Remove the item at an index, or the first item whose fields match `where` |
| `list.set` | Change one field of one item |
| `list.clear` | Empty the array |

There is no "run this JavaScript" action. That is deliberate (see [section 11](#11-safety-what-agui-blocks-and-what-it-does-not)).

A value inside an action can read from the event itself, for example `{"bind": "event.value"}` is "the text the user just typed". The compiler knows which events carry which fields (a `change` event carries `value`; a `press` carries nothing) and rejects `event.value` on a button.

### 5.7 Lists: `each`

To show one row per item of an array state:

```json
{ "kind": "each", "of": { "bind": "state.todos" }, "as": "todo",
  "children": [
    { "kind": "component", "name": "Text", "props": { "content": { "bind": "todo.title" } } },
    { "kind": "component", "name": "Button", "props": { "label": "delete" },
      "on": { "press": [{ "action": "list.remove", "target": "todos", "index": { "bind": "index" } }] } }
  ] }
```

Inside `each`, `todo.title` reads a field of the current item and `index` is its position (0, 1, 2...). Today `each` can be used **one level deep** (no `each` inside `each`), and rows are matched **by position**, not by a stable key. Both are known gaps (see [section 17](#17-what-is-not-built-or-not-measured)).

### 5.8 Resources: fetching data

```json
"resources": {
  "weather": {
    "url": "https://api.example.com/weather?city={city}",
    "into": "temp",
    "path": "data.temperature",
    "loading": "busy",
    "error": "err"
  }
}
```

In plain words: "make a GET request to this address; take `data.temperature` out of the answer; put it in the state `temp`; keep the state `busy` true while waiting; put an error message in `err` if it fails."

Rules (all enforced by the compiler and the host):

- **https, or a path on the same site.** `https://host/...`, or `/api/...` (the site's own server, no host). Other schemes and `//host` are UI4004.
- **GET only.** A resource never sends a body. Sending (POST, PUT, PATCH, DELETE) is a separate `mutations` block started by `mutation.run` from an event; see `spec/mutations.md`.
- `{city}` in the URL is filled with the current value of the state `city`, percent-encoded, at the moment each request starts. Placeholders are allowed **after** the host only, never inside it, so a state value can never choose which server is contacted.
- **A secret cannot go into a URL** (UI3020): not a state bound to a password field, and not a state named like a secret.
- A resource can fill several states from one answer with `fields`, all or nothing.
- Changing `city` does not fetch by itself. The document sets the state, then runs `resource.refetch` in the same handler.
- At run time the host sends **no cookies** and gives up after **15 seconds**.

### 5.9 Warnings that catch silent bugs

Besides errors, the compiler gives **warnings** for documents that are valid but probably not what was meant:

- UI3009: a state is declared but never shown, so changing it does nothing visible.
- UI3010: a state is shown but no action ever changes it, so it will always show its initial value.

Real example: an AI makes a "show details" toggle, declares the state, but never binds the panel's `visible` to it. The document is *valid* and does nothing. The warning catches it.

---

## 6. The registry (the menu of components)

The registry answers: "which components exist, and what can each one do?"

It has two separate parts:

| Part | What it is | Who reads it |
|---|---|---|
| **Manifest** | One JSON file: component names, props (with types and allowed values), events, what children are allowed, descriptions. **No code.** | The compiler and the AI |
| **Implementation** | The real components, as code, for one platform (web/Solid, web/React, iOS/SwiftUI...) | The host, when drawing |

The split is the reason the AI does not need to know your framework. The AI reads the manifest. Your team writes the implementation.

### 6.1 What a manifest entry looks like

```json
"Button": {
  "semantics": "A clickable button that triggers an action.",
  "props": {
    "label":    { "type": "string", "required": true,  "description": "Text on the button." },
    "variant":  { "type": "string", "enum": ["primary", "secondary"], "default": "primary" },
    "disabled": { "type": "boolean", "default": false }
  },
  "events": { "press": { "payload": {} } },
  "children": { "allow": "none" }
}
```

The compiler uses it to catch: a prop that does not exist, a required prop that is missing, a value outside the `enum`, the wrong type, an event that the component does not have, children where none are allowed. The AI uses the descriptions to choose well.

### 6.2 Pinning

A manifest can be loaded from a link: `--registry https://example.com/agui/manifest.json#sha256=<hash>`. The `#sha256=` part pins it: AGUI fetches the file, computes its fingerprint, and refuses it if it does not match. Without a pin AGUI works but prints the hash and says "please pin this". Links must be https, are capped at 1 MiB, and are cached on disk. This stops a registry from changing under you without you noticing.

Every compiled artifact records which registry version and hash it was compiled against.

### 6.3 The two registries that ship

| Registry | Components | Used for |
|---|---|---|
| `minimal-ui` | 10 (Stack, Card, Text, Button, Heading, Badge, Input, Divider, Grid, Table) | Evals and examples |
| `solidui` | 24 | The solidUI component library; live at `/agui/manifest.json` |

### 6.4 `agui registry check`

Before you publish a registry, `agui registry check manifest.json --examples examples.json` lints it: wrong types, defaults not in the enum, empty enums, children rules naming components that do not exist, missing descriptions (warnings, because an AI chooses by reading them). With `--examples` every example document must compile and every component must appear in at least one example.

---

## 7. The compiler (the strict checker)

Location: `crates/agui-compiler`. It is a **pure function**: same document + same manifest + same options in, same answer out, every time. No network, no randomness, no clock. That is what makes it testable (see [section 13](#13-how-we-know-it-works)).

### 7.1 Stages

```
 text  ->  parse  ->  resolve  ->  validate  ->  lower  ->  artifact
```

| Stage | Plain meaning | Example catch |
|---|---|---|
| **Parse** | Is it valid JSON, an object, with the right top-level keys? | Missing comma (UI1001), unknown top-level key (UI1014) |
| **Resolve** | Look up every name in the manifest | `Buton` not found (UI2001) |
| **Validate** | Check types, enums, required props, events, actions, bindings, expressions, URLs, limits | Wrong prop type (UI2006), action not allowed (UI3002), `event.value` on a button (UI3007) |
| **Lower** | Flatten the tree into a numbered node table and normalise defaults | (no errors; this is the build step) |
| **Emit** | Stamp registry pins and a content hash on the result | |

The compiler **collects all errors in one pass** instead of stopping at the first. An AI fixes ten problems in one round instead of ten rounds. It also never panics (crashes) on any input; garbage in gives diagnostics out.

### 7.2 A diagnostic, line by line

```json
{ "code": "UI2004", "severity": "error",
  "message": "Prop 'varient' is not defined on Card",
  "pointer": "/root/props/varient",
  "hint": { "didYouMean": "variant", "allowed": ["title", "variant"] } }
```

| Field | Why it exists |
|---|---|
| `code` | A stable id (`UI2004`). Tools and docs refer to it. The first digit says the family. |
| `severity` | `error` blocks the build; `warning` does not |
| `message` | One human sentence |
| `pointer` | **Exact location** in the document (a JSON Pointer). The AI does not have to search |
| `hint` | The machine-readable fix: `didYouMean`, `allowed` values, `available` components, an `example`... |

Code families: `UI1xxx` parse and shape, `UI2xxx` registry and props, `UI3xxx` meaning (state, actions, bindings, resources), `UI4xxx` limits and security. The full list is in `spec/diagnostics.md`. **The hints are part of the contract**: they are what make the fix loop work.

### 7.3 Options the host controls

The document is untrusted. The things that limit it are chosen by the host, never by the document:

| Option | Effect |
|---|---|
| `--allow-host api.example.com` (repeatable, also `AGUI_ALLOW_HOSTS`) | Every address on another server written in the document (resources, `nav.go`, links and pictures in any prop or list item, addresses put in state) must point at an allowed host (UI4006). `*.example.com` means subdomains only |
| `--deny-external` (also `AGUI_DENY_EXTERNAL=1`) | No address on another server at all; only relative links, `#anchors`, `mailto:` and `tel:` |
| `--registry` | Which manifest to check against |
| `--offline` | Use the cached copy of a linked registry |

Without any host policy, any https host is allowed. UI4006 is a policy the host must turn on.

### 7.4 Where the compiler runs

The same Rust code is built three ways:

| Build | Used by |
|---|---|
| CLI binary `agui` | Terminals, scripts, the MCP server, the eval, Studio |
| Rust library | Other Rust programs and the tests |
| **wasm** (`crates/agui-compiler-wasm`, ~315 KB gzip) | The browser: the solidUI playground compiles your JSON right in the page |

A test (`packages/web/test-compiler.mjs`) runs all 138 conformance fixtures through the wasm build and compares 20 artifact hashes with the CLI's, so the browser and the terminal cannot disagree.

---

## 8. The artifact (the checked, frozen document)

The artifact is the compiler's output and the runtime's input. Shape:

```json
{
  "artifactVersion": "1",
  "pins": { "spec": "1", "compiler": "0.1.0", "registry": { "solidui": "0.3.0#sha256:..." } },
  "state": { "count": { "type": "number", "initial": 0 } },
  "nodes": [ { "kind": "component", "name": "Stack", "parent": null, "props": {...} }, ... ],
  "contentHash": "..."
}
```

Why have a second format at all instead of running the document directly?

- **The runtime can trust it.** All the checking was done once, so the runtime does no checking of its own and cannot be surprised.
- **Flat is fast.** A numbered table of nodes with parent numbers is easy to walk and cheap to send.
- **It is pinned.** The artifact records exactly which spec, compiler and registry produced it, plus a fingerprint of itself (`contentHash`). Two machines compiling the same document with the same registry get byte-identical artifacts; this is tested.
- `agui build --strip` drops the source map (pointers back to the original document) and generated keys; use that for what ships to users.

---

## 9. The runtime (the brain that keeps state)

Location: `crates/agui-runtime`. Pure Rust. It has **no DOM, no network and no framework** inside it. It is a calculator that takes events and answers with instructions. That is why the same runtime can later drive iOS or Android hosts.

### 9.1 What it holds

- The current value of every state.
- A list of **sites**.

A **site** is "one place in the UI that reads state": a prop bound to a state, a text node, a `visible` condition. Each site stores its compiled expression and the list of states it depends on.

```
state:  count
sites:  [ node 1 text  depends on {count} ]
```

### 9.2 What happens when something changes

```
event arrives  ->  run its actions  ->  state is written  ->  mark dependent sites "dirty"
                                                                    |
                                      flush: recompute ONLY dirty sites
                                                                    |
                          compare each result with its last value; if equal, do nothing
                                                                    |
                                              if different, emit one instruction
```

Nothing is "diffed" over the whole tree and nothing re-renders wholesale. A UI with 10,000 nodes where one number changed does the work of recomputing the sites that read that one number. (Measured: mounting 10,000 nodes takes about 60 ms; edits to a 5,000-row list cost time proportional to the rows, not more.)

This style is called **fine-grained reactivity**. The same idea powers Solid and Vue's signals; here it lives in Rust.

### 9.3 The instructions (the "command buffer")

The runtime talks to the host with six instruction types, packed as plain numbers for speed:

| Instruction | Meaning |
|---|---|
| `CREATE id kind name` | Make a node (component, element or text) |
| `SET_PROP id name value` | Set one prop |
| `SET_TEXT id value` | Set a text node's text |
| `INSERT parent id before` | Put a node inside a parent, before another |
| `REMOVE id` | Take a node out for good |
| `LISTEN id event` | Start reporting this event for this node |

Strings are **interned**: each distinct string is sent once and referred to by number afterwards. Besides instructions the runtime returns **effects**, things only the host can do: `nav` (go to a URL) and `fetch` (make a request for resource X).

### 9.4 Lists

For `each`, the runtime keeps one **instance** of the children per item. When an item is appended it creates a new instance; when one is removed it removes that instance; when a field of an item changes only the sites that read that field recompute. Instances are matched by **position** (index), which is simple but means reordering a list would reuse the wrong rows' internal state; that is why an item `key` is on the "not built" list.

### 9.5 Resources

The runtime does not make network requests (it has no network). When a resource should run it emits a `fetch` effect with the final URL (placeholders already filled and percent-encoded). The host performs the request and calls back `resource_result(resource, id, ok, body)`. The runtime then extracts the requested path, writes the target state(s), and flips the `loading`/`error` states. Each request has an id, so a slow older answer cannot overwrite a newer one.

### 9.6 Built as wasm

`crates/agui-runtime` is compiled to WebAssembly (`wasm-bindgen`) and ships in `packages/web/pkg-esm`. About **116 KB** gzip. A second build in `pkg-esm/full` (about 160 KB) also has regular expressions (`matches`) and the layout engine; `mount` loads it only for an artifact that uses `matches`. A browser page loads it once and can run many AGUI apps.

---

## 10. The host and the components (the hands)

### 10.1 The host

The host is the code around the runtime. For the browser it is `packages/web/src/host.js`, plain JavaScript with no framework. Its jobs:

1. Load the wasm runtime, give it the artifact.
2. Apply the runtime's instructions to the real page (create elements, set props, insert).
3. For each `component` node, ask the registry **implementation** to build it.
4. Turn user events back into `dispatch(node, event, payload)` calls.
5. Perform `fetch` effects safely: **https or a same-site `/path` only, no cookies (`credentials: "omit"`), 15 second timeout**.
6. Perform `nav` effects: a `#anchor` changes the hash; anything else leaves the page (or calls your router hook `onNavigate`).
7. Clean up: when a node is removed for good, call its `dispose()`; when the app is disposed, dispose everything.

Components are built **lazily**, the first time something needs their DOM node, so every initial prop is already known at construction.

### 10.2 The component contract

An implementation is an object with one function per component name:

```js
Button: ({ props, emit }) => {
  const el = document.createElement("button");
  el.addEventListener("click", () => emit("press"));
  return {
    el,                                 // the DOM node
    set: (name, value) => { ... },      // called when a prop changes later
    dispose: () => { ... },             // optional, called once on removal
    // mount: a node where children go (defaults to el)
  };
}
```

| Part | Meaning |
|---|---|
| `props` | All initial props, available at construction |
| `emit(event, payload)` | Report a user event; ignored unless the document handles it |
| `el` | The DOM node |
| `mount` | Where child components are inserted (for containers) |
| `set(name, value)` | The runtime changed one prop |
| `dispose()` | Release anything you hold (framework roots, listeners) |

That contract is the **only** thing a framework has to meet. It is small on purpose.

### 10.3 Three implementations exist

| Implementation | Where | How |
|---|---|---|
| **Plain DOM** | `packages/web/src/impl-minimal.js`, `impl-solidui.js` | Hand-written DOM code, no framework |
| **Solid kit (solidUI)** | solidUI repo, `src/agui/solidHost.tsx` | Each AGUI node becomes a small Solid root; props become Solid signals the host sets |
| **React (example)** | `packages/web/examples/react` | About 40 lines: each node a small React root; the runtime sets a prop and React redraws |

In the Solid and React cases, **no AGUI logic lives in the framework**. The framework only draws; the Rust runtime decided what to draw. This is how a shadcn (React) registry could be added later: write its manifest and wrap its components, and nothing else in AGUI changes.

---

## 11. Safety: what AGUI blocks and what it does not

Think of the document as **untrusted input**, like a form filled in by a stranger. (It may come from a model that was tricked by text in a web page or a user message.)

### 11.1 What a document cannot do at all

There is simply no way to write these in AGUI:

| Dangerous thing | Why it is impossible |
|---|---|
| Run script | No code in the language; no `<script>`; inline handlers (`onclick`) are UI4003 |
| Read cookies, localStorage, anything of the visitor | No such feature; fetches send `credentials: "omit"` |
| Embed another site (`<iframe>`, `<object>`) | Not in the element allowlist |
| Insert raw HTML | Text is always text |
| `javascript:` links | Rejected by the URL check (UI4004) |
| Run forever or eat memory | Size and depth limits (UI4001, UI4002, UI4005); no loops in expressions |
| Call a function you did not provide | Only 17 built-in expression functions and 8 actions |

### 11.2 What it can do, and how that is contained

| Capability | Control |
|---|---|
| **Fetch data** from https servers, or the site's own `/api` (GET) | Host policy `--allow-host` / `--deny-external` (UI4006), https or a same-site path only (UI4004), no cookies, 15 s timeout |
| **Navigate / link** to other sites | Same host policy applies to `nav.go` and `href`/`src` |
| **Put state into a URL** (`{state}`) | Only after the host; a **password field's state or a secret-named state is rejected (UI3020)** |

### 11.3 Honest limits of the safety story

- The host policy is **off unless you set it**. Without it, any https host is allowed. (Studio, the prompt-to-UI tool, turns on "no external host" by default.)
- UI3020's *name* rule is a net with holes (a secret stored in a state called `p` is not caught); the *bind* rule (state bound to a password field) is the one to rely on.
- A malicious document can still show misleading **text** (a fake "Your account is locked, call this number"). AGUI controls what the UI can *do*, not whether it is honest.
- Tested with 8 deliberately risky requests on two models: writing HTML+JavaScript directly produced working risky code in 6 of 8; AGUI with the host policy in 0 of 8 (small sample, one run each). See `eval/README.md`.

---

## 12. The tools around the core

| Tool | What it is | Where |
|---|---|---|
| **`agui` CLI** | `check`, `build`, `registry check`. Document from a file or stdin (`-`); `--json` prints one JSON object; exit code 1 when there are errors | `crates/agui-cli` |
| **Agent skill** | A short guide the AI reads before writing AGUI: the document shape, JavaScript analogies ("an `each` is a `.map`"), a table of common mistakes and their codes | `skills/agui/SKILL.md` |
| **MCP server** | Lets AI apps use AGUI through seven tools: `agui_language`, `agui_components`, `agui_component`, `agui_read`, `agui_edit`, `agui_dsl`, `agui_check`. `agui_dsl` makes a page from textDSL, `agui_read` shows a page in it and `agui_edit` changes it; the file stays JSON (`text.rs`; in the shell: `agui dsl`). Part of the command: `agui mcp`. The older Node server has no `agui_read`, `agui_edit` and `agui_dsl` | `crates/agui-cli/src/mcp.rs`, `tools/mcp` |
| **Studio** | Prompt in, UI out: model writes JSON, compiler checks, the fix loop sends errors back (up to 2 rounds), then it renders. Local server (`127.0.0.1`), no model tools, prompt up to 2,000 characters | `tools/studio` and solidUI `/agui/studio` |
| **Playground** | Paste JSON into a page; the **wasm compiler** checks it live and shows hints; valid documents run | solidUI `/agui/playground` |
| **Eval harness** | Runs many tasks through a model, checks validity, fix rounds, cost, behaviour (clicks in headless Chrome) and safety; compares AGUI with plain HTML+JS | `eval/` |
| **Sync script** | Copies the runtime, compiler wasm and skill into the solidUI repo (the registry is solidUI's own; `tools/vendor-solidui.ts` pulls a pinned copy here) | `tools/sync-solidui.ts` |

### The fix loop in numbers

Models make the same few mistakes (lost brackets, wrong prop names, state that does nothing). The compiler turns each into a precise message. In measurements on 20 UI tasks (haiku): 59 of 60 documents were valid on the first try and 60 of 60 after the fix loop.

---

## 13. How we know it works

| Check | What it proves | Command |
|---|---|---|
| **Conformance fixtures** (138 files in `tests/conformance`) | Each file is a document plus the exact error codes expected. Any other implementation (a different compiler, a validator in another language) must give the same answers. This is the **contract** | `cargo test` |
| **Determinism test** | The same input compiles to the same artifact, byte for byte | `cargo test` |
| **Runtime tests** (29) | State, `each`, resources, `visible`, list actions, url placeholders | `cargo test` |
| **Registry lint tests** | The shipped manifests have no errors | `cargo test` |
| **CLI tests** | stdin, `--json`, exit codes, host policy | `cargo test` |
| **Host policy tests** | Wildcards, `user@host` tricks, nav, resources, deny-all | `cargo test` |
| **wasm parity** | Browser compiler equals CLI on all fixtures and 20 hashes | `node packages/web/test-compiler.mjs` |
| **Browser SDK tests** (20) | Real Chrome: mount, click, update, dispose, two apps sharing one wasm | `node packages/web/test.mjs` |
| **React example test** | AGUI drives React components in real Chrome | `node packages/web/examples/react/test.mjs` |
| **MCP protocol test** (15) | The MCP server speaks the protocol and refuses bad input | `node tools/mcp/test.ts` |
| **Schema check** | The JSON Schemas agree with the compiler | `node tools/validate-schemas.ts` |
| **Skill check** | Every example in the skill compiles | `node tools/check-skill.ts` |
| **Evals** | How well real models do (validity, behaviour, safety, cost) | `node eval/run.ts` |

---

## 14. Map of the repository

```
agui/
  README.md                 start here: what exists, how to try it
  Cargo.toml                the Rust workspace
  crates/
    agui-types/             shared types: Diagnostic, Artifact
    agui-registry/          loads/validates manifests, loads them from links, lints them
    agui-compiler/          the compiler (parse, resolve, validate, lower, host policy)
    agui-compiler-wasm/     the compiler built for browsers
    agui-runtime/           the runtime (state, sites, each, resources, command buffer)
    agui-cli/               the `agui` command
  spec/                     JSON Schemas for documents and manifests, diagnostics.md, examples
  registry/                 minimal-ui and solidui manifests (+ examples and demos for solidui)
  packages/web/             @agui/web: wasm runtime + DOM host + plain components + tests
    examples/react/         AGUI with React components
  skills/agui/SKILL.md      the guide the AI reads
  tests/conformance/        138 fixtures: the contract
  eval/                     agent eval harness, prompts, tasks, scenarios, results, README with findings
  tools/                    studio server, MCP server, sync-to-solidUI, schema/skill checks, JS preview
  bench/spike/              the early TypeScript-vs-Rust benchmark
  docs/                     this file, REGISTRY.md, PRIORITIES.md, status.html, architecture.html, archive/
```

In the solidUI repo the AGUI parts are: `src/routes/agui/*` (the pages), `src/agui/*` (components that mount AGUI, the Solid host adapter, the compiler wrapper), `src/agui/web/` (**generated**: runtime and compiler wasm, do not edit by hand), `public/agui/manifest.json` (the registry, served live), `skills/agui/SKILL.md`.

---

## 15. Why it was built this way

**Why JSON and not a new syntax?** Every language and every AI can already read and write JSON, and standard tools (schemas, constrained decoding) work with it. The cost is readability for humans, which the compiler's pointers and hints pay back.

**Why a compiler at all, not just "validate JSON"?** A schema checks shape. The compiler also checks *meaning* (is this state declared? is that action allowed on this type? does this event carry that field?) and produces fixes. Only meaning-level checking gives an AI the precise feedback it needs.

**Why Rust?** The compiler and runtime must give the *same answer everywhere* (browser now, phones later). One implementation compiled to wasm and to native avoids writing and keeping in sync a TypeScript version and a Swift version. Speed was measured and is **not** the main reason: a TypeScript runtime was close for plain mounting and Rust was slower on rapid bursts of tiny updates (12 ms vs 9 ms in one benchmark). The reason is "one core".

**Why is the registry separate from the components?** So the AI reads a small description and never sees your code, and so you can swap the look (solidUI today, shadcn tomorrow) without changing a single document or the compiler.

**Why does the runtime not touch the DOM?** So the same runtime can drive a web page, an iOS view or a test harness. The instructions are the only interface.

**Why fine-grained updates and not "re-render everything and diff"?** The runtime already knows exactly which values changed and who reads them. Using that knowledge is cheaper than rebuilding and comparing trees.

**Why are the language's limits so tight (17 functions, 8 actions)?** Every power you add is power an attacker or a confused model can use. New capabilities are added deliberately, versioned (spec 1.0 → 1.5), and each comes with fixtures.

**Why version everything?** A document says `specVersion`; an artifact records spec, compiler and registry versions and hashes. Months later you can say exactly what produced what.

---

## 16. How to extend it

### Add a component to a registry
1. Add the entry to the manifest (props, events, children rule, descriptions).
2. Write one example document that uses it.
3. Run `agui registry check manifest.json --examples examples.json`.
4. Write the implementation for each host you support (plain DOM, Solid, React...) following the contract in [10.2](#102-the-component-contract).
5. Publish the manifest and give it a new version; the hash changes, so users re-pin.

### Add a whole new registry (for example shadcn)
Write its manifest (names, props, events) and its adapter (see `packages/web/examples/react`). The compiler, the runtime and the AI skill do not change.

### Add a feature to the language
1. Decide it with its risk in mind (what can a hostile document do with it?).
2. Add the rule to the compiler, with its diagnostic code in `spec/diagnostics.md`.
3. Add conformance fixtures (good and bad cases) in `tests/conformance`.
4. Teach the runtime (if it changes behaviour) and add runtime tests.
5. Update the JSON Schema in `spec/` and run `node tools/validate-schemas.ts`.
6. Update `skills/agui/SKILL.md` and run `node tools/check-skill.ts`.
7. Rebuild the wasm (`packages/web/build.sh`) and run `node packages/web/test-compiler.mjs`.
8. Bump the spec version if documents that were valid change meaning.

### Add a new host (iOS, Android)
Implement the instruction set in [9.3](#93-the-instructions-the-command-buffer) and the component contract natively, perform `fetch` and `nav` effects under the same rules as [10.1](#101-the-host). The runtime itself does not change.

---

## 17. What is not built or not measured

**Not built**
- **Nested `each` and item `key`.** Both need object items that contain arrays, which changes the item type system in the compiler and the runtime. Today: flatten the data; rows are matched by position.
- **A Chart component.** It would change the manifest hash (everyone re-pins).
- **Native hosts** (Swift, Kotlin). Only the browser exists.
- **A hosted Studio.** Studio runs locally against a logged-in CLI; a public one needs a server that keeps the API key.
- **A hosted registry service and packages on npm/crates.io.** (npm is only for web developers who want to embed the runtime; agents use the CLI or MCP.)
- **The shadcn registry.** Planned; needs a manifest and React wrappers.

**Not measured**
- Multi-platform output (there is no native renderer to compare).
- How *good* the resulting UI looks. Behaviour was tested, appearance was not.
- Many models and many runs: most numbers come from one small model, with the skill and the test scenarios written by the same person. In the latest comparison AGUI passed 45 of 45 behaviour scenarios and plain HTML+JavaScript 39 of 45; the direction is probably real, the size of the gap is not known.

For the latest numbers see `eval/README.md`; for the current to-do list see `docs/PRIORITIES.md` and the status artifact.
