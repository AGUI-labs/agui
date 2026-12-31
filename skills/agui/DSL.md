# textDSL

textDSL is the same document as the JSON, written as short text: about a quarter of the output. You write the text, agui turns it into JSON, checks it and saves the file. The project holds only JSON: never save the text, and never turn it into JSON yourself.

## Make a page, change a page

| | MCP tools | Shell |
|---|---|---|
| New page | `agui_dsl` with `text` and `file: "src/pages/pricing.json"` | `agui dsl - -o src/pages/pricing.json` with the text on stdin |
| See a page | `agui_read` with `file` | `agui dsl src/pages/pricing.json` |
| Change a page | `agui_edit` with `file` and `changes: [{old, new}]`: only the lines that differ | the changed text to `agui dsl - -o src/pages/pricing.json` |

An error names the line, and nothing is written: mend that line and send it again. A link must lead to a page that is there (or to the new page itself): for two new pages that link to each other, make the first without its link and add it after the second. A page with the fields the text has no word for (`mutations`, `components`) takes them as `@mutations {...}` and `@components {...}` lines at the top, in the JSON's own shape.

## How it is written

One item per line, children indented by 2 spaces under their parent:
spec 1
state count: number = 0
state todos: array of {text: string, done: boolean} = [{text: "Buy milk", done: false}]
state user: object of {name: string} = {name: ""}
state people: array of {id: number, name: string} = []
resource users url="/api/users" into=people auto=true
Column gap=lg
  Heading text="Shop" level=1
  Button label="Add" disabled=eq($count, 5)
    on press: state.update target=count op=inc; nav.go to="/"
  Text text=concat("Items: ", $count) if gt($count, 0)
  each todo in $todos
    Text text=$todo.text
- A capital name is a component, a small one an html tag; "text <value>" is a text node; "fragment" groups.
- $name is { "bind": "state.name" }; inside each, $todo.text and $index; in a handler $event.value.
- name(arg, arg) is an expression ({ "fn": name, "args": [...] }); there are no operators.
- "if <condition>" at the end of a line is visible. @key=x, @frame=... are the node's own fields (not props).
- Text with spaces or symbols is in quotes; lists and objects: ["a", "b"], [{id: a, label: "First"}].
- An action has no "if": to switch a button off write disabled=lte($qty, 1); for two behaviours write two buttons, one with if $liked and one with if not($liked).
- op is inc, dec or toggle. loading= and error= of a resource name states you declared (state busy: boolean = false, state problem: string = "").

## A page of a site

```text
spec 1
meta {title: "Tasks | My site", description: "What is still to do."}
state draft: string = ""
state tasks: array of {title: string, done: boolean} = []
Layout
  Column gap=md
    Heading level=1 text=Tasks
    Row gap=sm
      Input label="New task" value=$draft
        on change: state.set target=draft value=$event.value
      Button label=Add disabled=eq($draft, "")
        on press: list.append target=tasks value={title: $draft, done: false}; state.set target=draft value=""
    each task in $tasks
      Row gap=sm
        Checkbox label=$task.title checked=$task.done
          on change: list.set target=tasks index=$index field=done value=$event.checked
        Button label=Remove variant=ghost
          on press: list.remove target=tasks index=$index
    Text text="Nothing to do yet." if eq(length($tasks), 0)
```

`Layout` is the frame of a project made with `agui init`; without one, leave it out.
