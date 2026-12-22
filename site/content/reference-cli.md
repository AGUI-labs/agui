---
title: CLI reference
description: The agui command: check, build and registry check, with every flag.
group: Reference
order: 24
---

# CLI reference


## What you will learn

- Find every flag of `agui check`, `agui build` and `agui registry check`.

```
agui check <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--deny-external] [--json]
agui build <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--strip] [--pretty] -o <artifact.json>
agui registry check <manifest | link> [--examples <file.json>] [--offline] [--json]
agui ssr <artifact.json | -> [-o <out.html>] [--json]
agui init <folder>
agui dev [--once]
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

`agui init <folder>` writes a starter project (`ui.json`, `agui.json`, `registry/manifest.json`, `README.md`) and refuses a folder that already has an `agui.json` or `ui.json`. `agui dev`, run inside such a folder, reads `agui.json` (`document`, `registry`, `out`, `allowHosts`), builds the artifact, and builds again each time the document is saved; `--once` builds once and exits (1 on errors).

`agui ssr` runs a built artifact once and writes its first screen as HTML, for server rendering. It supports the Native kit (registry `minimal-ui`); an artifact for another registry is refused with a message. Nothing is fetched: a resource that starts on mount shows its loading state, and the CLI lists it on stderr (or under `pending` with `--json`). See [Run AGUI in your own app](#/tutorial-embed).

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
| `node tools/agent-loop.mjs "prompt"` | Prompt to checked document with any OpenAI-compatible model |
| `node tools/mcp/server.mjs` | MCP server for Claude Desktop, Cursor and others |
| `node tools/studio/server.mjs` | Local prompt-to-preview Studio (uses the `claude` CLI) |
| `node packages/web/test.mjs` | Browser tests of the runtime (needs Chrome) |

## Next

[Get started](/agui-docs/getting-started) uses the commands step by step. [Error codes](/agui-docs/reference-diagnostics) explains what they print.
