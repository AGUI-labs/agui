---
title: Introduction
description: What Luna is, why it exists and what you can do with it, in five minutes.
group: Start here
order: 1
---

# Introduction

Luna is a way for **AI agents to build user interfaces without writing code**. The agent writes a small JSON document that says what the screen shows and what happens when someone clicks. A strict checker (the compiler) tells the agent exactly what is wrong. A fast engine (the runtime) runs the result in the browser, using your own components.

Think of an order form at a restaurant. The customer cannot invent dishes. They tick items from a printed menu. The kitchen checks the form and says "line 3: we do not have *Buton*, did you mean *Button*?". Luna is that form, the menu and the kitchen.

## Why not just let the AI write React?

| When an AI writes framework code | When an AI writes Luna |
|---|---|
| It must choose a framework, and each has its own rules | It never chooses. The framework is **your** choice, made once |
| The code can do anything a web page can do | The document can only do what Luna allows: no scripts, no cookies, no outside servers unless you allow them |
| Errors are written for humans | Every error says **where** (a JSON path) and **how to fix it** (a hint) |
| Hard to check before running | Checked before anything runs, in milliseconds |

## A first look

This is a complete Luna document: a counter. Edit it: click the buttons, then change one `"Button"` to `"Buton"` and read the error.

```luna-live title=counter rows=30
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Counter" },
    "children": [
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Count: ", { "bind": "state.count" }] } } },
      { "kind": "component", "name": "Row", "children": [
        { "kind": "component", "name": "Button", "props": { "label": "Add", "variant": "primary" },
          "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } },
        { "kind": "component", "name": "Button", "props": { "label": "Reset", "variant": "secondary" },
          "on": { "press": [{ "action": "state.set", "target": "count", "value": 0 }] } }
      ] }
    ]
  }
}
```

There is no JavaScript in it. `state` remembers a number. `Text` shows it. The buttons change it. Everything on the right was checked by the real compiler (the Rust code behind the `luna` command, compiled to wasm) and runs on the real runtime, in your browser, right now.

## The parts

1. **The document**: what the AI writes. JSON.
2. **The registry**: the menu of components the AI may use (Button, Card, Table...). Your team owns it.
3. **The compiler**: checks the document against the registry and explains every mistake.
4. **The runtime**: keeps the state and works out what to change when something happens.
5. **The components**: the real buttons and cards, written in any framework. Luna does not care which.

## Where to go next

- **[Get started](/luna-docs/getting-started)**: install Luna, check a document, run one in a page.
- **[How it works](/luna-docs/concepts)**: every part explained from zero.
- **Tutorials**: [your first UI](/luna-docs/tutorial-first-ui), [state](/luna-docs/tutorial-state), [functions](/luna-docs/tutorial-functions), [lists](/luna-docs/tutorial-lists), [API calls](/luna-docs/tutorial-api), [your own components](/luna-docs/tutorial-components).
- **[All components](/luna-docs/components)**: JSON, live preview, props and events for each of the 24.
- **[Playground](#/playground)**: write Luna and watch it run.
- **[Using Luna with an AI agent](/luna-docs/ai-agents)**: the skill, the MCP server and the fix loop.
