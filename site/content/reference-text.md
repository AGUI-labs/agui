---
title: TextDSL
description: The short text AI agents write pages in. AGUI makes the JSON file from it.
group: Reference
order: 26
---

# TextDSL

**TextDSL** is a second way to write the same AGUI document: one line per component, children indented under their parent. It exists for AI agents. An agent writes far fewer tokens this way than in JSON, so it answers sooner and costs less ([measured](#/benchmarks)).

You do not have to learn it. Your files are JSON, and TextDSL is never saved.

| | JSON | TextDSL |
|---|---|---|
| **Where it is** | In `src/pages/*.json`, in git, in the screen editor | Only between AGUI and the AI agent |
| **New page** | Works too | Yes, with `agui_dsl` |
| **Change to a page** | Works too | Yes, with `agui_read` and `agui_edit` |
| **Who checks it** | The compiler | The same compiler |

## One page, both ways

In TextDSL:

```text
spec 1
state count: number = 0
Column gap=sm
  Heading level=2 text="My counter"
  Text text=concat("Clicked ", $count, " times")
  Button disabled=eq($count, 5) label=Add
    on press: state.update op=inc target=count
  Text text="That is enough" if eq($count, 5)
```

The same page in its file:

```agui-live title=textdsl rows=30
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Column", "props": { "gap": "sm" },
    "children": [
      { "kind": "component", "name": "Heading", "props": { "level": 2, "text": "My counter" } },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Clicked ", { "bind": "state.count" }, " times"] } } },
      { "kind": "component", "name": "Button",
        "props": { "label": "Add", "disabled": { "fn": "eq", "args": [{ "bind": "state.count" }, 5] } },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } },
      { "kind": "component", "name": "Text", "props": { "text": "That is enough" },
        "visible": { "fn": "eq", "args": [{ "bind": "state.count" }, 5] } }
    ]
  }
}
```

## The first time

A new project has no TextDSL anywhere, and you do nothing to turn it on:

1. `agui init my-app` makes the first pages as JSON files, and sets up the skill and the tools for your AI agent.
2. You ask for a new page: *"Make a pricing page."* The agent writes it in TextDSL and hands it to `agui_dsl`. AGUI makes the JSON, checks it, and saves it as `src/pages/pricing.json`. With a mistake nothing is saved: the agent gets the line and tries again.
3. You ask for a change: *"Make the Pro plan 12 dollars."* Now the file is there, so the agent reads it with `agui_read` and sends only that change with `agui_edit`.

`agui_dsl` makes new files only, so it can never write over a page. For a page that does not exist, `agui_read` and `agui_edit` answer that `agui_dsl` makes it.

## Benchmark: JSON against TextDSL

The same model got the same task and the same list of components, and answered once in JSON and once in TextDSL (31 December 2026, two small Gemini models together, retries counted).

| Average for one page | New page: JSON | New page: TextDSL | Change: JSON | Change: TextDSL |
|---|---|---|---|---|
| Output tokens | 761 | **214** (−72%) | 1,558 | **102** (−93%) |
| Input tokens | **8,868** | 9,593 (+8%) | 8,537 | **8,033** (−6%) |
| Seconds | 4.0 | **2.7** (−33%) | 2.8 | **1.2** (−59%) |
| Cost of 1,000 | $3.92 | **$3.00** (−23%) | $5.13 | **$2.34** (−54%) |
| Accepted on the first try | **68 of 90** | 67 of 90 | **30 of 30** | 29 of 30 |
| Accepted in the end | **90 of 90** | 89 of 90 | 30 of 30 | 30 of 30 |

TextDSL is faster and cheaper, because the model writes less. It does not make the model more correct: about as many pages are right on the first try, one page never compiled, and one change went to the wrong place. For a change the JSON side writes the whole page again; an agent that edits the JSON file with its own editor writes less, so there the gap is smaller. One of the two models was measured only in part.

[Benchmarks](#/benchmarks) has the charts, each model alone, and the command to run it yourself.

## Who turns one into the other

AGUI does, never the AI, so it costs no tokens. The agent learns TextDSL from the skill `DSL.md`, which `agui init` puts next to the AGUI skill, and from `agui_language`.

An agent that can run commands but has no MCP tools uses the same thing in the shell:

```sh
agui dsl page.txt -o src/pages/pricing.json   # TextDSL to a page of the project, once it compiles
agui dsl src/pages/pricing.json               # a page as TextDSL
```

With `-` in place of `page.txt` it reads what is piped in. An agent with neither works on the JSON files, as before.

## How a change works

You ask: *"Call the button Add one."*

1. The agent calls `agui_read` with `file: "src/pages/counter.json"` and gets the TextDSL above.
2. It calls `agui_edit` with only the piece that changes:

```json
{
  "file": "src/pages/counter.json",
  "changes": [{ "old": "label=Add", "new": "label=\"Add one\"" }]
}
```

3. AGUI puts the change in, turns the page into a document and compiles it.
4. If the change adds no mistake, the JSON file is saved. Only what differs changes in it, so the git diff is one line.

`old` must be in the page's TextDSL exactly once. For a larger change the agent can send `text`, the whole page in TextDSL, in place of `changes`. The tools are part of the [MCP server](ai-agents.md#claude-desktop-cursor-and-other-mcp-clients), which `agui init` sets up.

## How it is written

| TextDSL | Meaning | In JSON |
|---|---|---|
| `spec 1` | The version of the language | `"specVersion": "1"` |
| `state count: number = 0` | A state, its type and first value | `"state": { "count": ... }` |
| `state todos: array of {id: string, text: string} = []` | A list of objects | `"type": "array"` with its fields |
| `resource users url="/api/users" into=rows auto=true` | A request to a server | `"resources": { "users": ... }` |
| `Button label=Add` | A component and its props | `"kind": "component"` |
| `main`, `h1` | An HTML element (small letters) | `"kind": "element"` |
| `text "Hello"` | A piece of text in an element | A text node |
| `fragment` | A group without an element of its own | `"kind": "fragment"` |
| `meta {title: "Pricing"}` | The page's title and description | `"meta"` |
| `each todo in $todos` | Its children, once per item | `"kind": "each"` |
| `on press: state.set target=count value=0` | What an event does; join actions with `;` | `"on": { "press": [...] }` |
| `if $open` at the end of a line | Shown only when it is true | `"visible"` |

Values:

| TextDSL | Meaning |
|---|---|
| `Add`, `5`, `true` | One word, a number, yes or no |
| `"Add one"` | Text with spaces or symbols, in quotes |
| `$count` | The state `count` |
| `$todo.text`, `$index` | The item and its place, inside an `each` |
| `$event.value` | What the event carries, in an action |
| `concat("Hi ", $name)`, `gt($count, 0)` | A [function](reference-expressions.md). There are no operators such as `+` or `>` |
| `["a", "b"]`, `[{id: a, label: "First"}]` | Lists and objects |

## When something is wrong

Nothing is written, and the answer names the line:

```text
the compiler refused it, nothing was changed:
- error UI2004 line 4 (Heading level=2 colour=red text="My counter"): Prop 'colour' is not defined on Heading {"allowed":["level","text"]}
```

The reader accepts small slips where the meaning is clear, such as text without quotes (`title=Order summary`). What could mean two things is an error that says how to write it. A page that had mistakes before can be mended step by step: a change is saved when it leaves fewer mistakes than before.

## Limits

- Only pages in the project's `src/` folder can be made, read or changed this way. `layout.json` and the files in `src/components/`, `src/state/` and `src/api/` are no pages: agents write those as JSON.
- An action has no condition of its own. `if` shows or hides a component; to switch a button off write `disabled=lte($qty, 1)`.
- An unquoted value loses a comma at its end: `text=Hello,` becomes `Hello`. Put such text in quotes.
- Claude Code asks before it uses `agui_dsl` and `agui_edit`, because they write files. In a project made with an older version the notes for agents do not name the new tools yet, but `agui_language` explains TextDSL there too.
- The loop script and the AI Playground still ask the model for JSON.

## Next

[Use AGUI with an AI agent](ai-agents.md) sets up your agent. [Document format](reference-document.md) lists every field of the JSON.
