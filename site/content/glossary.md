---
title: Glossary
description: Every AGUI word in one place, in alphabetical order, each with a short definition.
group: Reference
order: 26
---

# Glossary

The words AGUI uses, in alphabetical order. Each entry says what the word means and where to read more.

## A

**Action**: One step that runs when an event happens, for example `state.set` or `list.append`. AGUI has a fixed list of actions, so a document cannot run anything else. See the [actions reference](reference-actions.md).

**Adapter**: The code that draws one registry component with one UI library, for example AGUI's `Button` with solidUI's `Button`. A mapping table in the registry can describe simple ones, so no code is needed for them. See [Registries](registries.md).

**Agent**: The AI (or program around it) that writes AGUI documents.

**Artifact**: A document the compiler accepted, flattened and fingerprinted with a hash. The runtime runs artifacts, never raw documents.

## B

**Binding**: A value that follows state, written `{ "bind": "state.name" }`. When the state changes, everything bound to it updates.

## C

**Compiler**: The checker. It reads a document and a registry, reports every mistake with a code, a place and a hint, and writes an artifact when there are none. Written in Rust, available as the `agui` command and as wasm.

**Component**: A building block a registry lists, such as `Button` or `Card`. The registry says what it accepts. A host draws it.

**Composite component**: A component written in JSON from other components, with no code. The compiler expands it, so the runtime sees only the parts it is made of. See [Registries](registries.md).

## D

**Diagnostic**: One error or warning from the compiler. It has a code such as `UI2001`, a JSON path and often a hint. See [error codes](reference-diagnostics.md).

**Document**: The JSON an agent writes: `specVersion`, optional `state` and `resources`, and a `root` node. See [How AGUI works](concepts.md).

## E

**Element**: A node that is a plain HTML tag from a short allowed list, such as `div` or `button`. It may carry presentation and accessibility attributes (`class`, `style`, `data-*`, `aria-*`) but never script handlers.

**Event**: Something the person does to a component, such as `press` or `change`. The `on` field turns it into actions.

**Expression**: A small calculation inside a prop, written `{ "fn": "concat", "args": [...] }`. AGUI has a fixed set of functions and no loops. See the [expressions reference](reference-expressions.md).

## F

**Fix loop**: The agent writes a document, the compiler answers with errors, the agent corrects it, and this repeats until the document is valid.

## H

**Hash pin**: A registry version written with its fingerprint, `version#sha256:...`. If the registry changes by even one character, the hash changes and the pin no longer matches.

**Host**: The thin layer that turns the runtime's instructions ("create a Button") into real elements in DOM, React, Solid or anything else.

## M

**Manifest**: The JSON file that holds a registry. It lists components, props, events and children rules, and contains no code.

## P

**Prop**: One setting of a component, such as the `label` of a `Button`. The registry gives each prop a type and may list the allowed values.

## R

**Registry**: The list of components an agent may use. Published as a manifest, optionally from a link and pinned by a hash.

**Resource**: Data fetched from an API and kept by the runtime. A document may only fetch from hosts you allow. See [API calls](tutorial-api.md).

**Runtime**: The engine that runs an artifact: state, bindings and actions. Rust compiled to WebAssembly. It knows nothing about buttons or colours.

## S

**Skill**: A short instruction file that teaches an agent to write AGUI. See the [agent skill](agent-skill.md).

**State**: What the screen remembers, declared at the top of a document with a name and a type (`string`, `number`, `boolean` or `array`).

## T

**Text form**: A page written as short lines, for AI agents that read and change it. Also called text DSL. The file stays JSON. See [Text form](reference-text.md).

**Token**: A named design value from a theme, such as `color.danger`. A registry can list tokens and let a prop accept only those names, so a hex colour is an error.

## V

**Visible**: A field that shows or hides a node depending on state. See [Show and hide](tutorial-visibility.md).
