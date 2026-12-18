---
title: Introduction
description: What AGUI is, in one minute: an AI answers with a screen you can click, and a checker makes sure it is safe.
group: Start here
order: 1
---

# Introduction

AGUI lets an **AI agent answer with an interface instead of a paragraph**: a form to fill in, a card to tap, a table to sort. The agent does not write code. It writes a small **JSON document** that says what is on the screen and what happens when someone clicks. A checker tells the agent exactly what is wrong, and your own components draw the result.

Here is a complete AGUI document: a counter. Click the buttons. Then change one `"Button"` to `"Buton"` and read the error.

```agui-live title=counter rows=30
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

There is no JavaScript in it. `state` remembers a number, `Text` shows it, and the buttons change it. The real compiler checked it and the real runtime is running it, in your browser, right now.

## How AGUI works, in four steps

1. **You publish a registry**: a JSON list of the components an agent may use (`Button`, `Card`, `Table`...), with their settings. It contains no code.
2. **The agent writes a document** using only those components.
3. **The compiler checks it.** Every mistake comes back with *where* it is and *how to fix it*, so the agent corrects itself.
4. **Your app draws it.** A small runtime keeps the state and tells your components what to change.

The [full walkthrough](/agui-docs/concepts) follows one request through all four.

## Why not let the AI write React?

| When an AI writes framework code | When an AI writes AGUI |
|---|---|
| It has to pick a framework, and each has its own rules | It never picks. The framework is your choice, made once |
| The code can do anything a web page can do | The document can only do what AGUI allows: no scripts, no cookies, no outside servers unless you allow them |
| Errors are written for people | Every error says **where** (a JSON path) and **how to fix it** (a hint) |
| Hard to check before running | Checked before anything runs, in milliseconds |

Not sure AGUI is the right tool? [When to use AGUI](/agui-docs/when-to-use) compares it with A2UI, json-render, MCP Apps and the Vercel AI SDK.

## What you will find in these docs

- **[Get started](/agui-docs/getting-started)** gets a document checked and running in about ten minutes.
- **[How AGUI works](/agui-docs/concepts)** explains each part with one example from start to finish.
- **Tutorials** build up one idea at a time: [your first UI](/agui-docs/tutorial-first-ui), [state](/agui-docs/tutorial-state), [functions](/agui-docs/tutorial-functions), [lists](/agui-docs/tutorial-lists), [API calls](/agui-docs/tutorial-api).
- **[Use AGUI with an AI agent](/agui-docs/ai-agents)** shows how to give a model the registry and the skill.
- **[Components](/agui-docs/components)** lists every component with its JSON, a live preview, props and events.
- **[Playground](#/playground)** and **[AI Playground](#/ai)** let you try it without installing anything.

New words are explained in the [glossary](/agui-docs/glossary).
