# Luna as an MCP server

For agents that cannot run the `luna` CLI (Claude Desktop, Cursor, chat apps). An agent with a shell does not need this: `skills/luna/SKILL.md` plus `luna check - --json` does the same job.

```sh
cargo build --release
claude mcp add luna -- node /absolute/path/to/luna/tools/mcp/server.mjs     # Claude Code
```

Other clients: command `node`, args `["/absolute/path/to/luna/tools/mcp/server.mjs"]`.

| Tool | What it gives the agent |
|---|---|
| `luna_language` | the guide to writing Luna (`skills/luna/SKILL.md`) |
| `luna_components` `{registry?}` | components, props, events, children rules of a bundled registry (`solidui`, `minimal-ui`) |
| `luna_check` `{document, registry?}` | the `luna check --json` report: `ok`, counts, `diagnostics` with JSON Pointer and `didYouMean` / `allowed` hints. Call until `ok` is true |

Host policy: the server passes its environment to the compiler, so `LUNA_ALLOW_HOSTS=api.example.com,*.example.org` (or `LUNA_DENY_EXTERNAL=1`) makes `luna_check` report UI4006 for any other server, and the agent fixes it. Set it to what your host allows; unset means any https host.

Safety: the document goes to the compiler on stdin (nothing is written, nothing runs); documents over 200,000 characters are refused; only the bundled registries are accepted unless `LUNA_MCP_ALLOW_LINKS=1`, which also lets the CLI fetch an https manifest link (pins honoured). `LUNA_BIN` overrides the binary path.

`node tools/mcp/test.mjs` speaks the protocol to the server (15 checks). Tried once with a real client (the Claude CLI via `--mcp-config`): it connected, called the three tools in order and produced a valid document (see `eval/README.md`).
