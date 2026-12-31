---
title: Roadmap
description: What AGUI can do today and what is planned next, kept separate so you know which is which.
group: Reference
order: 27
---

# Roadmap

This page lists what works today and what is planned. Plans can change, and the list on the right of each section is not a promise.

## Registries and design systems

**Available today**

- Registries as JSON manifests, from a link, pinned by a hash.
- Build a manifest from a component library: from a Custom Elements Manifest, a TypeScript catalog, or with a model's help. The result is always checked.
- A mapping table that draws many components with no adapter code.
- Composite components written in JSON, expanded by the compiler.
- Design tokens read from a Tailwind theme, so a prop can accept only theme names.

**On the roadmap**

- More components of the solidUI library in its registry (compound parts such as drawers and steppers need their own contracts).
- A registry for a React design system.

## Writing and checking

**Available today**

- The compiler, with stable error codes, JSON paths and hints, as a command and as wasm.
- Safe `element` nodes: presentation and accessibility attributes, with checked `style`.
- The AI Playground, which runs the fix loop with your own key.
- The agent skill and an MCP server, with tools that make, read and change a page in [TextDSL](reference-text.md).

**On the roadmap**

- Results from real model runs across prompts, so the effect of changes can be measured.

## Running

**Available today**

- A Rust runtime in about 116 KB (gzipped) with state, bindings, lists and API resources.
- Server-side rendering of the first screen with the Native kit.
- Hosts for plain DOM and solidUI.

**On the roadmap**

- A message protocol: create a screen, send updates piece by piece, and send user actions back to the agent.
- Hosts for other platforms.
- Kit support for token props such as `color`.

## Get involved

AGUI is developed in the open. Try the [AI Playground](#/ai), write a registry for your own components, and send what breaks.
