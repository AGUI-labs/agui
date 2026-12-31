---
title: Use AGUI with an AI agent
description: Connect Claude, ChatGPT or a local model (Ollama, LM Studio) so it writes AGUI and fixes its own mistakes.
group: For AI agents
order: 10
---

# Use AGUI with an AI agent

An agent needs only two things to build UI with AGUI:

## What you will learn

1. Give an agent the language (the skill) and the compiler's answer (the fix loop).
2. Pick the route that fits your agent: shell, MCP, hosted model, local model or your own code.
3. Keep the agent inside your limits.


1. **To know the language**: the guide (`skills/agui/SKILL.md`) and the list of components in your registry.
2. **To get the compiler's answer**: after it writes a document, it runs the check, reads the errors, and fixes them. This is the **fix loop**.

How you give it those two things depends on the agent. All routes use the same compiler, so the results are the same.

| Your agent | Route | Setup |
|---|---|---|
| **Claude Code, Codex, Cursor, Gemini CLI** | The skill, the CLI and the MCP server | `agui init`, then open the folder |
| **Claude Desktop, other MCP clients** | The MCP server | One config entry |
| **ChatGPT, OpenAI API, Gemini API, any hosted model** | The loop script (or paste the guide) | An API key |
| **Local model** (Ollama, LM Studio, llama.cpp, vLLM) | The loop script | The local server's address |
| **Your own agent code** | Call `agui check - --json` | Any language that can run a program |

Every route needs the `agui` command: [install it](getting-started.md#step-1-install) first.

## Claude Code, Codex, Cursor and Gemini CLI

In a project made with `agui init` there is nothing to set up: the skill is already in `.agents/skills/agui/`, where Codex, Cursor and Gemini CLI look for it, `.claude/skills/agui/` leads Claude Code to it, and `CLAUDE.md` and `AGENTS.md` tell the agent to check every change. Open the folder and ask for a UI.

To use AGUI in any other folder, copy the skill from a copy of the [AGUI repository](https://github.com/Frame-Square/agui), so your agent finds it everywhere. For Claude Code:

```sh
mkdir -p ~/.claude/skills/agui
cp skills/agui/*.md ~/.claude/skills/agui/
```

For Codex, Gemini CLI and Cursor, copy the same files to `~/.agents/skills/agui/`.

Put the `agui` binary on your `PATH`. Then in Claude Code: *"Build a settings page as AGUI JSON for the solidui registry and check it with agui."* It writes the document, runs `agui check doc.json --registry ...`, reads the diagnostics and repairs them without your help.

## Claude Desktop, Cursor and other MCP clients

Some apps cannot run commands. They can talk to an **MCP server**, a small program that offers tools. The `agui` command is one: `agui mcp` offers seven tools, `agui_language` (the guide), `agui_components` (the design system: every component in a short form, or `index: true` for names only), `agui_component` (one or more components in full), `agui_dsl` (makes a new page from [TextDSL](reference-text.md)), `agui_read` and `agui_edit` (a page in TextDSL, and small changes to it; the file stays JSON, only what differs changes, and a change that adds a mistake is not written) and `agui_check` (the compiler; give it the JSON text, or `file: "src/pages/about.json"`; a page is checked with the layout, the shared components, state and APIs, and its links). It uses the registry of the nearest `agui.json`, and solidUI's outside a project.

**In a project made with `agui init` it is already set up:** `.mcp.json` (Claude Code), `.cursor/mcp.json` (Cursor), `.gemini/settings.json` (Gemini CLI) and `.codex/config.toml` (Codex, in a project you trust) start `agui mcp`, and `.claude/settings.json` lets Claude Code use its tools without asking, except `agui_dsl` and `agui_edit`, which write files. Open the folder in the app; nothing else to do.

### Make and change pages in TextDSL

JSON is long to write. With these tools your agent writes [TextDSL](reference-text.md) instead, one line per component, and AGUI makes the JSON file:

```text
each todo in $todos
  Box align=center direction=row gap=sm justify=between
    Checkbox checked=$todo.done label=$todo.title
      on change: list.set field=done index=$index target=todos value=$event.checked
    Button label=Remove variant=ghost
      on press: list.remove index=$index target=todos
```

- **A new page:** the agent writes the page and gives it to `agui_dsl` with a file name, like `src/pages/todos.json`.
- **A change:** `agui_read` shows the page like this. The agent sends only the piece that changes, for example `label=Remove` becomes `label=Delete`, and `agui_edit` puts it in the file.

What you can rely on:

- **The file stays JSON.** TextDSL is never saved. Only what differs changes in the file, so your formatting and your git diff stay small.
- **It is checked first.** A page or a change with a mistake is not written, and the answer names the line.
- **Only the project's `src/` folder** can be written, read or changed this way, and `agui_dsl` never writes over a page.

You do not have to do anything to use this: ask for a page or a change. An agent with a shell and no MCP tools uses `agui dsl`. [Benchmark: JSON against TextDSL](reference-text.md#benchmark-json-against-textdsl) compares it with JSON.

### Add it by hand

Outside a project made with `agui init`, Claude Code:

```sh
claude mcp add agui -- agui mcp
```

Claude Desktop, Cursor and others: add a server to the client's MCP settings (the file is usually called `claude_desktop_config.json` or `mcp.json`):

```json
{
  "mcpServers": {
    "agui": { "command": "agui", "args": ["mcp"] }
  }
}
```

Restart the app. Ask: *"Use the agui tools to build a pricing table."* The agent calls `agui_language`, looks at the components, writes the table in TextDSL, and gives it to `agui_dsl`, until there are no mistakes. (Outside a project the JSON comes back.) It needs only the `agui` command on your `PATH`. (The older Node server, `tools/mcp/server.ts` in the repository, still works and can also read a live solidUI manifest; see its README.)

## ChatGPT and other hosted models

ChatGPT in the browser cannot run your `agui` program, so there are two honest options.

**Option A: the loop script (recommended).** `tools/agent-loop.ts` calls any model through the common "chat completions" protocol and runs the fix loop for you. It uses your own API key:

```sh
export AGUI_LLM_URL=https://api.openai.com/v1
export AGUI_LLM_MODEL=gpt-4o-mini
export AGUI_LLM_KEY=sk-...your key...
node tools/agent-loop.ts "a login form with email and password" -o login.json
```

It was tested against a fake server that answers like OpenAI (a wrong answer, then a right one), not yet against a live OpenAI or Ollama endpoint, so report anything odd. It prints one line per round (`round 0: 1 error(s): UI2001`, `round 1: valid`) and writes the checked document. The same script works with OpenRouter, Together, Groq and every other service that copies the OpenAI protocol: change `AGUI_LLM_URL` and `AGUI_LLM_MODEL`.

**Option B: paste by hand.** Paste `skills/agui/SKILL.md` and the component list into the chat, ask for the UI, paste the answer into the [playground](#/playground), and paste any error back to the chat. It works, it is just slower.

> Newer ChatGPT plans can attach MCP servers, but only ones reachable over the internet. The AGUI MCP server runs on your own machine (stdio), so for ChatGPT use the loop script. Check your plan's current options.

## A local model (Ollama, LM Studio, llama.cpp)

Local servers copy the same protocol, so the same script works. No key, no internet, nothing leaves your computer.

```sh
# Ollama (https://ollama.com): download a model once, then it listens on port 11434
ollama pull llama3.1
export AGUI_LLM_URL=http://localhost:11434/v1
export AGUI_LLM_MODEL=llama3.1
node tools/agent-loop.ts "a todo list with add and remove" -o todo.json
```

For LM Studio use `http://localhost:1234/v1` and the model name shown in its server tab. For `llama.cpp` use `http://localhost:8080/v1`.

> **Be honest about small models.** The compiler cannot make a weak model smart; it makes its mistakes cheap. Small local models usually need two or three fix rounds (`AGUI_MAX_FIX=4` allows more) and sometimes cannot finish a big screen. Start with simple prompts and a 7B+ model. AGUI still guarantees that a document that passes is valid, whoever wrote it.

## Your own agent code

The whole interface is a program that reads a document and prints a report:

```sh
printf '%s' "$DOC" | agui check - --registry vendor/solidui/manifest.json --json
```

The exit code is 0 when valid and 1 when not. The JSON on stdout has `ok`, `errors`, `warnings` and `diagnostics`; each diagnostic has `code`, `message`, `pointer` (a JSON Pointer) and sometimes `hint` (`didYouMean`, `allowed`). Send the diagnostics back to your model as the next message. That is the entire fix loop (the loop script is 60 lines; read it).

## Keep the agent inside your limits

An agent can ask for an API call. Tell the compiler which servers are allowed, and every other one becomes an error the agent must remove:

```sh
AGUI_ALLOW_HOSTS=api.example.com,*.example.org node tools/agent-loop.ts "weather for Pune"
AGUI_DENY_EXTERNAL=1 node tools/agent-loop.ts "a form"        # no external server at all
```

This works for the CLI, the MCP server and the loop script, because they all call the same compiler. See [Safety](safety.md).

## Next

Try the same loop without installing anything in the [AI Playground](#/ai). The [agent skill](agent-skill.md) is the exact text an agent reads.
