---
title: Text form
description: A page as short text, for AI agents that read and change it. The file stays JSON.
group: Reference
order: 26
---

# Text form

The **text form** (also called text DSL) is a second way to write the same AGUI document: one line per component, children indented under their parent. It exists for AI agents. A page in text takes about 60% fewer tokens than its JSON file, so an agent reads and changes it faster and for less money.

You do not have to learn it. Your files are JSON, and the text is never saved.

| | JSON | Text |
|---|---|---|
| **Where it is** | In `src/pages/*.json`, in git, in the screen editor | Only between AGUI and the AI agent |
| **New page** | Yes | No, agents write JSON |
| **Change to a page** | Works too | Yes, with `agui_read` and `agui_edit` |
| **Who checks it** | The compiler | The same compiler |

New pages are written as JSON because small models made fewer mistakes with it in our tests.

## One page, both ways

As text:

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

```agui-live title=text-form rows=30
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

A new project has no text anywhere, and you do nothing to turn it on:

1. `agui init my-app` makes the first pages as JSON files, and sets up the tools for your AI agent.
2. You ask for a new page: *"Make a pricing page."* The agent writes it as JSON in `src/pages/pricing.json`, checks it and mends its mistakes.
3. You ask for a change: *"Make the Pro plan 12 dollars."* Now the file is there, so the agent reads it as text and sends only that change.

The pages `agui init` made are files already, so a change to one of them goes the short way from the first day. `agui_read` and `agui_edit` cannot make a new file: for a page that does not exist they answer `cannot read`.

## Who turns one into the other

AGUI does, never the AI. `agui_read` makes the text from the JSON file, and `agui_edit` makes JSON from the text again. The agent learns the text from a short guide that comes with the first page it reads in a session, so there is no skill to install. An agent without the MCP server works on the JSON file, as before.

## How a change works

You ask: *"Call the button Add one."*

1. The agent calls `agui_read` with `file: "src/pages/counter.json"` and gets the text above, with the guide when it is the first page of the session.
2. It calls `agui_edit` with only the piece that changes:

```json
{
  "file": "src/pages/counter.json",
  "changes": [{ "old": "label=Add", "new": "label=\"Add one\"" }]
}
```

3. AGUI puts the change in the text, turns it into a document and compiles it.
4. If the change adds no mistake, the JSON file is saved. Only what differs changes in it, so the git diff is one line.

`old` must be in the page's text exactly once. For a larger change the agent can send `text`, the whole page as text, in place of `changes`. The tools are part of the [MCP server](ai-agents.md#claude-desktop-cursor-and-other-mcp-clients), which `agui init` sets up.

## How the text is written

| Text | Meaning | In JSON |
|---|---|---|
| `spec 1` | The version of the language | `"specVersion": "1"` |
| `state count: number = 0` | A state, its type and first value | `"state": { "count": ... }` |
| `state todos: array of {id: string, text: string} = []` | A list of objects | `"type": "array"` with its fields |
| `resource users url="/api/users" into=rows auto=true` | A request to a server | `"resources": { "users": ... }` |
| `Button label=Add` | A component and its props | `"kind": "component"` |
| `main`, `h1` | An HTML element (small letters) | `"kind": "element"` |
| `text "Hello"` | A piece of text in an element | A text node |
| `fragment` | A group without an element of its own | `"kind": "fragment"` |
| `each todo in $todos` | Its children, once per item | `"kind": "each"` |
| `on press: state.set target=count value=0` | What an event does; join actions with `;` | `"on": { "press": [...] }` |
| `if $open` at the end of a line | Shown only when it is true | `"visible"` |

Values:

| Text | Meaning |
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

- Only pages in the project's `src/` folder can be read or changed this way.
- An unquoted value loses a comma at its end: `text=Hello,` becomes `Hello`. Put such text in quotes.
- In a project made before 0.3.0 the agent may ask before it uses these tools, because the project's settings do not name them yet.
- There is no command that turns a file into text; the tools of `agui mcp` do it.

## Next

[Use AGUI with an AI agent](ai-agents.md) sets up your agent. [Document format](reference-document.md) lists every field of the JSON.
