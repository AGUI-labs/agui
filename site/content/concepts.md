---
title: How AGUI works
description: One request, followed from the person's prompt to a click on the screen, with every part explained where it appears.
group: Start here
order: 3
---

# How AGUI works

This page follows **one request** from start to finish: *"a pricing card with a Choose button"*. Each part of AGUI is explained at the moment it shows up.

## The old flow: JSON only

Before 0.3.0 the agent wrote JSON for everything. To change one label it wrote the whole page again:

```agui-flow before
```

## The new flow: TextDSL

Now the agent writes [TextDSL](reference-text.md), a short text with one line per component, and AGUI makes the JSON from it. For a new page it writes the whole page (`agui_dsl`). For a change it reads the page and sends only the lines that differ (`agui_edit`). The file you keep is JSON, as before:

```agui-flow now
```

Everything after the compiler is the same in both flows. The old flow still works: an agent without the `agui` tools writes JSON. [Benchmarks](#/benchmarks) shows what the new one saves.

The agent never picks a framework. It writes against a registry, the compiler says what is wrong, and the host decides which components draw the result.

## What you will learn

1. What a **registry** is and why the agent needs one.
2. What the agent **writes**, and what its parts mean.
3. How the **compiler** answers when something is wrong.
4. What the **runtime** and the **host** do on the page.
5. How a **click** is handled.

## Step 1: Define the registry

The agent cannot use a component that does not exist, so the first thing you give it is a **registry**: a JSON file listing every component it may use, with each setting (*prop*), event and rule about children. It contains no code. A trimmed entry looks like this:

```json
"Button": {
  "semantics": "A clickable button. Use it for the main action of a card or form.",
  "props": {
    "label":   { "type": "string", "required": true, "description": "Text on the button." },
    "variant": { "type": "string", "enum": ["primary", "secondary"], "default": "primary", "description": "How prominent it looks." }
  },
  "events": { "press": { "description": "Fired when the button is pressed." } },
  "children": { "allow": "none" }
}
```

The `semantics` line is for the agent: it says what the component is for. The compiler uses the rest to check. When the compiler later accepts a document, the artifact records the exact registry version, as a hash, that it was checked against.

## Step 2: The agent writes a document

The agent receives the person's request, the registry, and a short instruction file called the [skill](agent-skill.md). It answers with a document. This is its JSON, the form your project keeps:

```agui-live title=pricing rows=26
{
  "specVersion": "1",
  "state": { "picked": { "type": "string", "initial": "nothing yet" } },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Pro plan" },
    "children": [
      { "kind": "component", "name": "Text", "props": { "text": "$9 per month" } },
      { "kind": "component", "name": "Button", "props": { "label": "Choose", "variant": "primary" },
        "on": { "press": [{ "action": "state.set", "target": "picked", "value": "Pro" }] } },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["You picked: ", { "bind": "state.picked" }] } } }
    ]
  }
}
```

A document has four parts:

| Part | What it is |
|---|---|
| **`specVersion`** | The version of the AGUI format. |
| **`state`** | What the screen remembers. Every name used later must be declared here with a type: `string`, `number`, `boolean` or `array`. |
| **`resources`** | Optional. Data fetched from an API. |
| **`root`** | The screen: a tree of nodes. |

A node has a `kind`:

| kind | What it is |
|---|---|
| `component` | A component from the registry (`name`, `props`, `children`, `on`). |
| `element` | A plain HTML tag from a short allowed list (`tag`). |
| `text` | A piece of text. |
| `fragment` | A group of nodes with no wrapper of its own. |
| `each` | Repeats its children for every item of an array state. |

A prop can be a plain value (`"label": "Choose"`), a **binding** to state (`{ "bind": "state.picked" }`), or an **expression** (`{ "fn": "concat", "args": [...] }`). The `on` field connects an event to a list of **actions**.

There are no loops, no `if` statements, no variables and no callbacks. That is on purpose: a document with no code cannot do anything you did not allow, and it always finishes.

## Step 3: The compiler checks it

The compiler is the strict part. It checks the document against the registry. If the agent had written `"Buton"`, this comes back:

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/1/name
  = did you mean "Button"?
```

Every error has a **code** (`UI2001`), a **place** (a JSON path) and usually a **hint**. The agent reads it, fixes the document and tries again. This is the **fix loop**. It repeats until the document is valid.

The same check runs when the agent writes TextDSL. There the answer names the line of the TextDSL, and a change that adds a mistake is not saved.

When the document is valid, the compiler writes an **artifact**: the same document, flattened and fingerprinted with a hash. Valid means:

- every component exists and every prop has the right type,
- every binding names declared state,
- every action is one AGUI knows, and every URL is allowed,
- the size limits hold (depth 64, 100,000 nodes).

The runtime relies on that and does not check again.

## Step 4: The runtime and the host draw it

The **runtime** runs the artifact. It is Rust compiled to WebAssembly (about 114 KB gzipped). It owns the state and works out what must change. It knows nothing about buttons or colours. It only says things like *"create a Button with this label"* and *"set this text"*.

The **host** is the thin layer that listens. It turns those instructions into real elements. The host picks the real component for each name:

- AGUI contains no buttons. The registry says a `Button` exists. Your host supplies the one that draws it.
- The same document can run on plain DOM, on solidUI, or on your own React or Solid components. The agent never sees which.
- See [Components: use and create](tutorial-components.md).

## Step 5: A click

When the person presses **Choose**:

1. The host tells the runtime: *the `press` event happened on this button*.
2. The runtime runs the actions the document listed: `state.set picked = "Pro"`.
3. It sees which texts depend on `picked` and tells the host to change only those.
4. The host updates the text. Nothing else is touched.

Nothing was sent to a server, and no agent code ran. If the document had a `resource`, the runtime would fetch it, but only from hosts you allowed.

## Words used on this page

**Registry**, **document**, **artifact**, **runtime**, **host**, **binding**, **action**: all are defined in the [glossary](glossary.md).

## Next

- [Your first UI](tutorial-first-ui.md) builds a document step by step.
- [Registries](registries.md) shows how to turn your own component library into a registry.
- [Safety](safety.md) lists what a document can and cannot do.
