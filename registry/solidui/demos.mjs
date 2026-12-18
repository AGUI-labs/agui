// Demos for solidUI's /agui/lists page: each, list actions and resources, running on the Rust runtime.
// demos-build.mjs compiles each against manifest.json. The page injects a fake `fetch` for these URLs (see MOCKS).
const c = (name, props, children, extra = {}) => ({ kind: "component", name, ...(props ? { props } : {}), ...extra, ...(children ? { children } : {}) });
const bind = (k) => ({ bind: k });
const st = (k) => ({ bind: `state.${k}` });
const fn = (name, ...args) => ({ fn: name, args });
const act = (action, rest) => ({ action, ...rest });
const empty = (k) => fn("eq", fn("length", st(k)), 0);

export const MOCKS = {
  "https://api.example.com/weather": { delayMs: 700, body: { city: "Pune", main: { tempC: 31 } } },
  "https://api.example.com/users?role=admin": { delayMs: 500, body: { users: [{ name: "Asha", email: "asha@example.com" }, { name: "Dev", email: "dev@example.com" }] } },
  "https://api.example.com/users?role=guest": { delayMs: 500, body: { users: [{ name: "Sam", email: "sam@example.com" }] } },
  "https://api.example.com/prices": { delayMs: 900, body: { items: [{ name: "Tea", price: 120 }, { name: "Coffee", price: 340 }, { name: "Cocoa", price: 210 }] } },
};

export const demos = [
  {
    name: "Todo list", about: "Array state + each. Add appends, the checkbox sets one field of one item, Remove deletes by position.",
    doc: {
      specVersion: "1",
      state: {
        todos: { type: "array", items: { fields: { title: "string", done: "boolean" } }, initial: [{ title: "Write the spec", done: true }, { title: "Ship the runtime", done: false }] },
        draft: { type: "string", initial: "" },
      },
      root: c("Card", { title: "Todos", subtitle: "AGUI on the Rust runtime" }, [
        c("Row", null, [
          c("Input", { label: "New todo", placeholder: "What needs doing?", value: st("draft") }, null, { on: { change: [act("state.set", { target: "draft", value: bind("event.value") })] } }),
          c("Button", { label: "Add", variant: "primary", disabled: fn("eq", fn("length", st("draft")), 0) }, null, {
            on: { press: [act("list.append", { target: "todos", value: { title: st("draft"), done: false } }), act("state.set", { target: "draft", value: "" })] },
          }),
        ]),
        { kind: "each", of: st("todos"), as: "todo", children: [
          c("Row", null, [
            c("Checkbox", { label: bind("todo.title"), checked: bind("todo.done") }, null, { on: { change: [act("list.set", { target: "todos", index: bind("index"), field: "done", value: bind("event.checked") })] } }),
            c("Button", { label: "Remove", variant: "ghost", size: "sm" }, null, { on: { press: [act("list.remove", { target: "todos", index: bind("index") })] } }),
          ]),
        ] },
        c("Text", { text: "Nothing to do." }, null, { visible: empty("todos") }),
        c("Row", null, [c("Text", { text: fn("concat", fn("length", st("todos")), " items") }), c("Button", { label: "Clear all", variant: "ghost", size: "sm", disabled: empty("todos") }, null, { on: { press: [act("list.clear", { target: "todos" })] } })]),
      ]),
    },
  },
  {
    name: "Tags", about: "A list of plain strings: the item is bound as `tag` itself, with `index` for its position.",
    doc: {
      specVersion: "1",
      state: { tags: { type: "array", items: "string", initial: ["design", "code"] }, draft: { type: "string", initial: "" } },
      root: c("Stack", { gap: "md" }, [
        c("Row", null, [
          { kind: "each", of: st("tags"), as: "tag", children: [c("Badge", { label: fn("concat", bind("index"), ": ", bind("tag")) })] },
        ]),
        c("Row", null, [
          c("Input", { label: "Tag", value: st("draft") }, null, { on: { change: [act("state.set", { target: "draft", value: bind("event.value") })] } }),
          c("Button", { label: "Add tag", disabled: fn("eq", fn("length", st("draft")), 0) }, null, { on: { press: [act("list.append", { target: "tags", value: st("draft") }), act("state.set", { target: "draft", value: "" })] } }),
          c("Button", { label: "Remove first", variant: "secondary", disabled: empty("tags") }, null, { on: { press: [act("list.remove", { target: "tags", index: 0 })] } }),
        ]),
      ]),
    },
  },
  {
    name: "Prices (resource into a list)", about: "resources: fetches JSON when the page opens (here a fake https URL answers after 0.9 s). The answer fills an array state; loading and error are states you show with visible.",
    doc: {
      specVersion: "1",
      state: {
        prices: { type: "array", items: { fields: { name: "string", price: "number" } }, initial: [] },
        busy: { type: "boolean", initial: false },
        err: { type: "string", initial: "" },
      },
      resources: { prices: { url: "https://api.example.com/prices", into: "prices", path: "items", loading: "busy", error: "err" } },
      root: c("Card", { title: "Prices" }, [
        c("Row", null, [c("Spinner", null, null, { visible: st("busy") }), c("Text", { text: "Loading prices..." }, null, { visible: st("busy") })]),
        c("Text", { text: st("err") }, null, { visible: fn("gt", fn("length", st("err")), 0) }),
        { kind: "each", of: st("prices"), as: "p", children: [c("Row", null, [c("Text", { text: bind("p.name") }), c("Badge", { label: fn("concat", "₹", bind("p.price")) })])] },
        c("Button", { label: "Reload", variant: "secondary", disabled: st("busy") }, null, { on: { press: [act("resource.refetch", { resource: "prices" })] } }),
      ]),
    },
  },
  {
    name: "Filter by role (url placeholder)", about: "The url has {role}: the state's value goes into the request when it starts, URL-encoded. Changing the select does not fetch by itself: the same handler sets the state and refetches.",
    doc: {
      specVersion: "1",
      state: {
        role: { type: "string", initial: "admin" },
        users: { type: "array", items: { fields: { name: "string", email: "string" } }, initial: [] },
        busy: { type: "boolean", initial: false },
        err: { type: "string", initial: "" },
      },
      resources: { users: { url: "https://api.example.com/users?role={role}", into: "users", path: "users", loading: "busy", error: "err" } },
      root: c("Card", { title: "Users" }, [
        c("Select", { label: "Role", options: ["admin", "guest"], value: st("role") }, null, {
          on: { change: [act("state.set", { target: "role", value: bind("event.value") }), act("resource.refetch", { resource: "users" })] },
        }),
        c("Text", { text: "Loading..." }, null, { visible: st("busy") }),
        c("Text", { text: st("err") }, null, { visible: fn("gt", fn("length", st("err")), 0) }),
        { kind: "each", of: st("users"), as: "u", children: [c("Row", null, [c("Text", { text: bind("u.name") }), c("Badge", { label: bind("u.email") })])] },
      ]),
    },
  },
  {
    name: "Weather (one answer, several states)", about: "resources.fields: one request fills several states, all or nothing. Do not declare two resources for the same URL.",
    doc: {
      specVersion: "1",
      state: { city: { type: "string", initial: "-" }, temp: { type: "number", initial: 0 }, busy: { type: "boolean", initial: false }, err: { type: "string", initial: "" } },
      resources: { weather: { url: "https://api.example.com/weather", fields: { city: "city", temp: "main.tempC" }, loading: "busy", error: "err" } },
      root: c("Card", { title: "Weather" }, [
        c("Heading", { text: st("city"), level: 3 }),
        c("Text", { text: fn("concat", st("temp"), " °C") }, null, { visible: fn("not", st("busy")) }),
        c("Text", { text: "Loading..." }, null, { visible: st("busy") }),
        c("Text", { text: st("err") }, null, { visible: fn("gt", fn("length", st("err")), 0) }),
        c("Button", { label: "Reload", variant: "secondary" }, null, { on: { press: [act("resource.refetch", { resource: "weather" })] } }),
      ]),
    },
  },
];
