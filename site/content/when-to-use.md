---
title: When to use AGUI
description: When AGUI is a good fit, when another tool is better, and how it compares with A2UI, json-render, MCP Apps and the Vercel AI SDK.
group: Start here
order: 4
---

# When to use AGUI

AGUI is a **JSON format for UI, plus a compiler that checks it**. An AI agent writes a document, the compiler says what is wrong until it is valid, and your own components draw it. No code from the agent ever runs.

## When should I use AGUI?

AGUI is a good fit when:

- an **AI agent or a user-facing assistant should build screens**, and you want every screen checked before anyone sees it,
- you need the agent to use **your design system**, and only that,
- the agent's output is **untrusted**, so it must not be able to run scripts, set cookies or call servers you did not allow,
- you want **clear errors the model can fix by itself**: a JSON path and a hint, in the same format every time.

The trade-off: the agent can only build what your registry lists. If a component is not in the registry, the agent cannot make it. You decide the menu, and AGUI enforces it.

## When is something else better?

- **You want the agent to ship a whole custom web app**, with its own code and styling. AGUI is the opposite: no code, only your components.
- **You need a UI streamed in small pieces over a live connection.** AGUI checks one whole document today. A message protocol with streaming and updates is on the [roadmap](/agui-docs/roadmap).
- **You need native mobile screens now.** AGUI draws on the web today. Its runtime is Rust compiled to WebAssembly, so other hosts are possible, but none are built yet.

## How does AGUI compare?

These are the tools people most often compare. The first four columns are summarised from the projects' own public documentation. Check their sites for the current details, because these projects change.

| | A2UI | MCP Apps | Vercel AI SDK (generative UI) | json-render | AGUI |
|---|---|---|---|---|---|
| **What the agent sends** | Layout data: components from your catalog, plus data | A link to a pre-built HTML app | Tool calls whose results your code renders | A JSON spec built from components in your catalog | A JSON document: component tree, state and actions |
| **Who renders it** | Your app, with native components | The host, in a sandboxed iframe or webview | Your React (or Vue, Svelte, Angular) code | json-render renderers | Your host (plain DOM, solidUI, your own components) on a Rust runtime |
| **Platforms** | React, Angular, Lit, Flutter, SwiftUI, Jetpack Compose | Web, in MCP Apps hosts | JavaScript web frameworks | React, Vue, Svelte, Solid, React Native, and PDF, email and video | Web today |
| **Runs third-party code** | No | Yes, sandboxed | No (your own code) | No | No |
| **Matches your design system** | Exactly, through your catalog | No, the server owns the look | Yes, in your own components | Yes, through your catalog | Yes, through your registry |
| **Open protocol** | Yes (Apache 2.0, versioned spec) | Yes (MCP extension) | Library, not a wire protocol | Library, not a wire protocol | Open format and spec in the repository; not a streaming wire protocol yet |
| **Checks the output** | Compiler validates against the catalog | Not applicable | Depends on your code | Catalog schema | Compiler with error codes, JSON paths and hints, and a fix loop |

## How is AGUI different from A2UI?

Both let an agent describe a UI as data that a client draws with its own components, and neither lets the agent run code.

- **A2UI is a message protocol.** The agent creates a surface and then sends updates piece by piece, and user actions go back to the agent. It has renderers for six platforms.
- **AGUI is a checked document.** The agent writes one complete JSON document. The compiler's error codes and hints are built for a model to fix its own output, and the registry is pinned by a hash so a document always runs against the version it was checked with.

AGUI does not stream or send actions back to the agent yet, and it has fewer renderers. A2UI is the better choice if you need those today.

## How is AGUI different from json-render?

json-render also builds UI from JSON against a developer-defined catalog, with many renderers. AGUI puts its weight on a separate compiler with stable error codes and hints, hash-pinned registries, and one runtime shared by every host. json-render has the wider set of output targets today.

## Can I start without deciding?

Yes. The [playground](#/playground) needs nothing installed, and [Get started](/agui-docs/getting-started) takes about ten minutes. An AGUI document is plain JSON, so nothing you write there is locked in.

## Next

- [Get started](/agui-docs/getting-started)
- [How AGUI works](/agui-docs/concepts)
- [Safety](/agui-docs/safety): exactly what a document can and cannot do
