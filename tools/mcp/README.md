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

`node tools/mcp/test.mjs` speaks the protocol to the server (15 checks). Tried once with a real client (the Claude CLI via `--mcp-config`): it connected, called the three tools in order and produced a valid document (see `eval/README.md`).
