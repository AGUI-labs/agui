---
title: Connect an external registry
description: Point Luna at a registry published as a link, pin it by hash, work offline, and use it with the browser, agents and your own components.
group: Tutorials
order: 12
---

# Connect an external registry

A registry is the menu of components an agent may use. You can keep it in a file next to your project, or **publish it as a link** so every team and every agent reads the same one. Luna accepts both.

## What you will learn

1. Use a registry from a link, and pin it with a hash.
2. Work offline and let a document name its registry.
3. Write your own registry and use it with the browser compiler and agents.


## 1. Use a registry from a link

Put `manifest.json` on any static host (your site, GitHub Pages, a CDN). Then:

```sh
luna check doc.json --registry https://your.site/luna/manifest.json
```

```
note: registry link is not pinned; add #sha256=1158db4e0dc1... to pin it
ok: no errors (0 warning(s))
```

Only `https://` links are accepted. `http://` is allowed for `localhost` only, so you can test. A manifest is capped at 1 MiB and the download gives up after 10 seconds.

## 2. Pin it with a hash

The note above printed the file's SHA-256. Add it to the link after `#sha256=`:

```sh
luna check doc.json --registry "https://your.site/luna/manifest.json#sha256=1158db4e0dc13921f5573c092d92a589cb9cd70b1d7581c7b2e2945b42aa068e"
```

Now Luna refuses any other version of the file. If the host changes the manifest, you get:

```
luna: integrity check failed for https://your.site/luna/manifest.json:
expected sha256 deadbeef, got 1158db4e... Refusing to use it.
```

The exit code is 2. Pinning matters for agents: the components an agent sees cannot change under it. To change a registry, publish a new file, test it, and change the hash in your links.

## 3. Offline and cache

Every successful download is cached in `~/.cache/luna/registries/` (or `$XDG_CACHE_HOME`). If the network is down, Luna warns and uses the cached copy. To never touch the network, add `--offline`:

```sh
luna check doc.json --registry https://your.site/luna/manifest.json --offline
```

## 4. Let the document name its registry

Instead of a flag, a document can carry its registry in `meta.registry`, a file path or a link:

```json
{
  "specVersion": "1",
  "meta": { "registry": "https://your.site/luna/manifest.json#sha256=1158db4e..." },
  "root": { "kind": "component", "name": "Text", "props": { "text": "Hello" } }
}
```

`luna check doc.json` then needs no `--registry`. The flag wins when both are given.

## 5. Write your own registry

The rules are numbered in `spec/registry-rules.md`: what a manifest must contain, the names every library should share (`label`, `value`, `press`, `change`), and which tool enforces each rule. `skills/luna-registry/SKILL.md` is the same thing written for a model, so an AI can write the manifest for any UI library in this one format.

```sh
luna registry check my-ui/manifest.json --examples my-ui/examples.json
```

`registry check` reports wrong types, bad defaults, enums that do not match, and children rules naming unknown components. With `--examples` every example must compile and every component must appear in at least one example. A registry that passes is something an agent can rely on. The manifest format and the rules that make one good for agents are in [Components: use and create](#/tutorial-components).

## 6. The browser compiler takes a manifest too

The compiler that runs in this page is the same code as the CLI. You pass it the manifest text:

```js
import init, { check } from "./vendor/web/compiler-esm/luna_compiler_wasm.js";
await init();
const manifest = await (await fetch("https://your.site/luna/manifest.json")).text();
const report = JSON.parse(check(documentText, manifest, true));   // report.ok, report.diagnostics, report.artifact
```

The report's `registry` field says which `id`, `version` and `hash` the document was checked against.

## 7. Agents with an external registry

| Route | How to point it at your registry |
|---|---|
| **CLI and your own agent code** | Pass `--registry <link>` (or set `meta.registry`). Pin it. |
| **MCP server** | It serves the bundled registries only. To allow links, start it with `LUNA_MCP_ALLOW_LINKS=1`; pins are honoured. |
| **Loop script** (`tools/agent-loop.mjs`) | It reads `registry/<name>/manifest.json`: put your registry in a folder there and set `LUNA_REGISTRY=<name>`. |

Whichever way the agent gets the registry, the rule is the same: it can only use components in that file, and the compiler checks every document against it.

## 8. Draw the components

A manifest is only the description. To **show** the UI you also need an implementation for each component, in any framework. Mount your document with your own set:

```js
import { mount } from "./vendor/web/index.mjs";
import { myComponents } from "./my-ui.js";      // { Button: ({props, emit}) => ({el, set}), ... }
await mount(document.getElementById("app"), artifact, myComponents);
```

How to write one: [Components: use and create](#/tutorial-components) and [Run Luna in your own app](#/tutorial-embed). The repository has a complete React example (`packages/web/examples/react`).

## Next

[Use Luna with solidUI](/luna-docs/solidui) shows one registry from end to end. [Use Luna with an AI agent](/luna-docs/ai-agents) shows how an agent reads it.
