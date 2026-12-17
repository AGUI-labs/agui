---
title: How Luna works
description: Every part of Luna explained from zero, with the path a document takes from the AI to the screen.
group: Start here
order: 3
---

# How Luna works

## From prompt to UI

The agent never picks a framework. It writes Luna JSON against a registry; the compiler tells it what is wrong; the host decides which components draw the result.

```luna-flow
```

## The path of a document

1. **A person asks** an AI agent for a UI: "a login form with a Remember me switch".
2. **The agent writes a Luna document**: JSON that names components, state and actions.
3. **The compiler checks it** against a **registry**. If something is wrong it returns precise errors, and the agent fixes them. This repeats until the document is valid.
4. **The compiler writes an artifact**: the validated document, flattened and fingerprinted with a hash so it cannot change by accident.
5. **The runtime runs the artifact** in the browser. It owns the state and decides what to update when state changes.
6. **Your components draw it**: the runtime tells a *host* "create a Button with this label", and the host makes a real button.

## The five words you need

| Word | Meaning |
|---|---|
| **Document** | The JSON the AI writes. It has `specVersion`, optional `state` and `resources`, and a `root` node. |
| **Registry** | The list of components the AI may use, with each prop, event and children rule. It is a JSON file (the *manifest*) that contains no code. |
| **Artifact** | A document the compiler accepted, in the form the runtime reads. |
| **Runtime** | The engine: state, bindings, actions. Written in Rust and compiled to WebAssembly (about 112 KB gzipped). |
| **Host** | The thin layer that turns the runtime's instructions into real elements (DOM, React, Solid...). |

## The parts of a document

```json
{
  "specVersion": "1",
  "state":     { "name": { "type": "string", "initial": "" } },
  "resources": { },
  "root":      { "kind": "component", "name": "Card", "children": [ ] }
}
```

- **`state`** is what the UI remembers. Every name used in a binding must be declared here with a type: `string`, `number`, `boolean` or `array`.
- **`root`** is a tree of nodes. A node has a `kind`:

| kind | What it is |
|---|---|
| `component` | A component from the registry (`name`, `props`, `children`, `on`) |
| `element` | A plain HTML tag from a short allowed list (`tag`) |
| `text` | A piece of text |
| `fragment` | A group of nodes with no wrapper element of its own |
| `each` | Repeat children for every item of an array state |

- **`props`** are the settings of a component. A prop can be a plain value (`"label": "Save"`), a **binding** to state (`{ "bind": "state.name" }`) or an **expression** (`{ "fn": "concat", "args": [...] }`).
- **`on`** connects an event (like `press`) to a list of **actions** (like `state.update`).
- **`visible`** shows or hides a node.

There are no loops, no `if` statements, no variables and no callbacks. That is on purpose: a document with no code cannot do anything you did not allow, and it always finishes.

## Where the components come from

Luna does not contain buttons. The registry says a `Button` exists and what it accepts. A **host** supplies the real component that draws it. The same document can run on plain DOM, on React or on Solid by switching the host. The AI never sees the framework. See [Components: use and create](/luna-docs/tutorial-components).

## What the compiler promises

If `luna check` says a document is valid, then every component exists, every prop has the right type, every binding refers to declared state, every action is one Luna knows, every URL is allowed, and the size limits hold (depth 64, 100,000 nodes). The runtime relies on that and does not re-check.
