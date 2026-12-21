# AGUI as an MCP server

For agents that cannot run the `agui` CLI (Claude Desktop, Cursor, chat apps). An agent with a shell does not need this: `skills/agui/SKILL.md` plus `agui check - --json` does the same job.

```sh
cargo build --release
claude mcp add agui -- node /absolute/path/to/agui/tools/mcp/server.mjs     # Claude Code
```

Other clients: command `node`, args `["/absolute/path/to/agui/tools/mcp/server.mjs"]`.

| Tool | What it gives the agent |
|---|---|
| `agui_language` | the guide to writing AGUI (`skills/agui/SKILL.md`) |
| `agui_components` `{registry?}` | components, props, events, children rules of a bundled registry (`solidui`, `minimal-ui`) |
| `agui_check` `{document, registry?}` | the `agui check --json` report: `ok`, counts, `diagnostics` with JSON Pointer and `didYouMean` / `allowed` hints. Call until `ok` is true |

Host policy: the server passes its environment to the compiler, so `AGUI_ALLOW_HOSTS=api.example.com,*.example.org` (or `AGUI_DENY_EXTERNAL=1`) makes `agui_check` report UI4006 for any other server, and the agent fixes it. Set it to what your host allows; unset means any https host.

Safety: the document goes to the compiler on stdin (nothing is written, nothing runs); documents over 200,000 characters are refused; only the bundled registries are accepted unless `AGUI_MCP_ALLOW_LINKS=1`, which also lets the CLI fetch an https manifest link (pins honoured). `AGUI_BIN` overrides the binary path.

**The solidUI registry straight from solidUI.** By default the `solidui` registry is the pinned copy in `vendor/solidui/`. Set `AGUI_SOLIDUI_MANIFEST` to the library's own built manifest and the server reads that instead, so the agent sees a new component as soon as solidUI rebuilds its manifest:

```sh
AGUI_SOLIDUI_MANIFEST=/path/to/solidUI/public/agui/manifest.json claude mcp add agui -- node /absolute/path/to/agui/tools/mcp/server.mjs
```

The same with solidUI's live deploy: `AGUI_SOLIDUI_MANIFEST=https://solid-ui-eta.vercel.app/agui/manifest.json` (checked: it serves the 86-component manifest, and `agui_component` and `agui_check` work from it; a new component shows there after solidUI is deployed). A path is read on every call (no restart). An `https://` link is fetched (https only, 8 MB at most) and kept for 30 seconds (`AGUI_SOLIDUI_TTL_MS`). If the source cannot be read or is not a manifest, the vendor copy answers, and every answer says which one it was: `REGISTRY solidui@0.7.0 [read now from ...]`, `[fetched from host at ...]` or `[vendor copy (the live source could not be used: ...)]`. In solidUI, `bun run agui:watch` rebuilds that manifest whenever a component or the registry source is saved; in this repo `node tools/pull-solidui.mjs --watch` pulls it into `vendor/` and rebuilds the kit when it changes. `node tools/mcp/test-live.mjs` tests all of this (a real local https server included).

`node tools/mcp/test.mjs` speaks the protocol to the server (15 checks). Tried once with a real client (the Claude CLI via `--mcp-config`): it connected, called the three tools in order and produced a valid document (see `eval/README.md`).
