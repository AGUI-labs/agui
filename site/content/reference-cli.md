---
title: CLI reference
description: The agui command: check, build, registry check, and dev, test and build in a project, with every flag.
group: Reference
order: 24
---

# CLI reference


## What you will learn

- Find every flag of `agui check`, `agui build` and `agui registry check`.
- Run a project in dev mode (local server and port), test it, and build it for production.

```
agui check <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--deny-external] [--json]
agui build <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--strip] [--pretty] -o <artifact.json>
agui registry check <manifest | link> [--examples <file.json>] [--offline] [--json]
agui ssr <artifact.json | -> [-o <out.html>] [--json]
agui init <folder>
agui dev [--port <n>] [--host <address>] [--once]    (in a project folder)
agui test                                             (in a project folder)
agui build                                            (in a project folder, no document path)
```

The exit code is 1 when there are errors, 0 otherwise.

| Flag | Meaning |
|---|---|
| `-` instead of a file | Read the document from stdin (for scripts and agents) |
| `--registry` | A manifest file or an `https://` link. Add `#sha256=<hex>` to a link to pin it. Without it the document's `meta.registry` is used |
| `--offline` | Use the cached copy of a linked registry, never the network |
| `--allow-host` | A server the document may contact. Repeat it, or use `*.example.com`. Also read from `AGUI_ALLOW_HOSTS` (comma separated) |
| `--deny-external` | No absolute https URL at all. Also `AGUI_DENY_EXTERNAL=1` |
| `--json` | One JSON object on stdout: `ok`, `errors`, `warnings`, `specVersion`, `registry {id, version, hash}`, `diagnostics[]` |
| `--strip` | (build) drop the source map and generated keys: use it for what ships to the runtime |
| `--pretty` | (build) indented artifact |
| `--examples` | (registry check) every example must compile and every component must be used by one |

## A project: dev, test and build

`agui init <folder>` writes a starter project (`ui.json`, `agui.json`, `registry/manifest.json`, `README.md`) and refuses a folder that already has an `agui.json` or `ui.json`. Inside that folder, three commands read `agui.json` (`document`, `registry`, `out`, `allowHosts`):

| Mode | Command | What it does |
|---|---|---|
| Dev | `agui dev` | Builds the artifact, starts a local server at `http://localhost:4400` that shows the screen, and builds again each time the document (or a local registry file) is saved. The open page updates by itself. Errors show in the terminal and over the page, which keeps the last version that worked |
| Test | `agui test` | The document must compile with no errors **and no warnings**, and the runtime must build its first screen (with the Native kit it is also rendered to HTML; a new project uses solidUI, which is run but not rendered here). Exit code 1 if not, for CI |
| Build | `agui build` | Writes the site to the artifact's folder (`dist/`): `index.html`, the stripped artifact and `agui/` (the runtime, its wasm, the solidUI components and the Native kit's styles) and `fonts/`. Any static host can serve it |
| MCP | `agui mcp` | AGUI as an MCP server on stdio, for Claude Code, Cursor, Gemini CLI and other MCP clients: `agui_language`, `agui_components`, `agui_component`, `agui_check`. Uses the registry of the nearest `agui.json` (solidUI outside a project). `agui init` writes the configs that start it |

Options of `agui dev`:

| Option | Meaning |
|---|---|
| (none) | Port 4400 on `localhost` only. If it is taken, the next free port (up to 4419), with a note: `port 4400 is in use, using 4401` |
| `--port <n>` | Exactly this port; if it is taken, `agui dev` stops with a message (exit code 2) |
| `--host 0.0.0.0` | Also open the server to other devices on the network; a `Network:` line shows the address. `--host` takes an IP address |
| `--once` | Build once and exit (1 on errors), no server |

The dev server answers only the page, the artifact, the runtime files and `/__agui/status` (which the page asks every 0.4 seconds): no other file of the folder is served, and only `GET` and `HEAD` are answered. It is a tool for your own computer; for production use `agui build`. The page has components for the registries `minimal-ui` (styled) and `solidui` (without solidUI's styles); for another registry, show the artifact in your own app.

## Server rendering

`agui ssr` runs a built artifact once and writes its first screen as HTML, for server rendering. It supports the Native kit (registry `minimal-ui`); an artifact for another registry is refused with a message. Nothing is fetched: a resource that starts on mount shows its loading state, and the CLI lists it on stderr (or under `pending` with `--json`). See [Run AGUI in your own app](tutorial-embed.md).

## The JSON report

```json
{
  "ok": false, "errors": 1, "warnings": 0, "specVersion": "1",
  "registry": { "id": "solidui", "version": "0.3.0", "hash": "..." },
  "diagnostics": [
    { "code": "UI2001", "severity": "error", "message": "Component 'Buton' is not in registry 'solidui'",
      "pointer": "/root/children/1/name", "hint": { "didYouMean": "Button", "available": ["Accordion", "..."] } }
  ]
}
```

`pointer` is a JSON Pointer (RFC 6901) to the exact place. `hint` may carry `didYouMean`, `allowed`, `expected`, `fix` or `example`.

## Other tools in the repository

| Tool | What it does |
|---|---|
| `node tools/agent-loop.ts "prompt"` | Prompt to checked document with any OpenAI-compatible model |
| `node tools/mcp/server.ts` | MCP server for Claude Desktop, Cursor and others |
| `node tools/studio/server.ts` | Local prompt-to-preview Studio (uses the `claude` CLI) |
| `node packages/web/test.mjs` | Browser tests of the runtime (needs Chrome) |

## Next

[Get started](getting-started.md) uses the commands step by step. [Error codes](reference-diagnostics.md) explains what they print.
