// One small, working Luna document per solidui component. gallery.mjs compiles each against manifest.json
// (an example that stops compiling fails the build) and writes the gallery solidUI shows at /luna.
const c = (name, props, children, extra = {}) => ({ kind: "component", name, ...(props ? { props } : {}), ...extra, ...(children ? { children } : {}) });
const set = (target, value) => ({ action: "state.set", target, value });
const doc = (state, root) => ({ specVersion: "1", ...(state ? { state } : {}), root });
const T = (text) => c("Text", { text });
const str = (initial = "") => ({ type: "string", initial });
const bool = (initial = false) => ({ type: "boolean", initial });
const num = (initial = 0) => ({ type: "number", initial });
const bind = (k) => ({ bind: `state.${k}` });
const fn = (name, ...args) => ({ fn: name, args });

export const groups = ["Layout", "Text and media", "Inputs", "Feedback", "Data", "AI"];

export const examples = [
  { name: "Stack", group: "Layout", about: "Vertical layout. The default container.", doc: doc(null, c("Stack", { gap: "md" }, [T("First"), T("Second"), T("Third")])) },
  { name: "Row", group: "Layout", about: "Horizontal layout.", doc: doc(null, c("Row", { gap: "md" }, [c("Badge", { label: "One" }), c("Badge", { label: "Two" }), c("Badge", { label: "Three" })])) },
  { name: "Grid", group: "Layout", about: "Equal columns (1 to 4).", doc: doc(null, c("Grid", { columns: 2, gap: "md" }, [c("Card", { title: "A" }, [T("Alpha")]), c("Card", { title: "B" }, [T("Beta")]), c("Card", { title: "C" }, [T("Gamma")]), c("Card", { title: "D" }, [T("Delta")])])) },
  { name: "Card", group: "Layout", about: "A titled container.", doc: doc(null, c("Card", { title: "Plan", subtitle: "Billing" }, [T("You are on the Pro plan."), c("Button", { label: "Manage", variant: "secondary" })])) },
  { name: "Divider", group: "Layout", about: "A thin separator line.", doc: doc(null, c("Stack", null, [T("Above"), c("Divider"), T("Below")])) },
  {
    name: "Accordion", group: "Layout", about: "A section that opens and closes. Content stays in the page.",
    doc: doc(null, c("Stack", null, [c("Accordion", { title: "What is Luna?", open: true }, [T("A JSON UI language that AI agents write and a compiler checks.")]), c("Accordion", { title: "Who renders it?" }, [T("A runtime with a component implementation, such as this kit.")])])),
  },
  { name: "Heading", group: "Text and media", about: "Level 1 to 3.", doc: doc(null, c("Stack", null, [c("Heading", { text: "Level 1", level: 1 }), c("Heading", { text: "Level 2", level: 2 }), c("Heading", { text: "Level 3", level: 3 })])) },
  { name: "Text", group: "Text and media", about: "A paragraph. The text can be a binding or an expression.", doc: doc({ name: str("Asha") }, c("Stack", null, [c("Input", { label: "Name", value: bind("name") }, null, { on: { change: [set("name", { bind: "event.value" })] } }), c("Text", { text: fn("concat", "Hello, ", bind("name"), "!") })])) },
  { name: "Badge", group: "Text and media", about: "A short label.", doc: doc(null, c("Row", null, [c("Badge", { label: "New" }), c("Badge", { label: "Beta" })])) },
  { name: "Avatar", group: "Text and media", about: "Initials from a name, or a picture.", doc: doc(null, c("Row", null, [c("Avatar", { name: "Asha Rao" }), c("Avatar", { name: "Dev Patel", shape: "rounded" }), c("Avatar", { name: "Sam Lee", shape: "square" })])) },
  { name: "Image", group: "Text and media", about: "https image with required alt text.", doc: doc(null, c("Image", { src: "https://picsum.photos/seed/luna/640/360", alt: "A random landscape", caption: "A picture from picsum.photos", aspectRatio: "16/9" })) },
  { name: "EmptyState", group: "Text and media", about: "Shown when there is nothing to list.", doc: doc(null, c("EmptyState", { title: "No results", message: "Try a different search." })) },
  {
    name: "Button", group: "Inputs", about: "Fires press. Props can depend on state: disabled here is an expression.",
    doc: doc({ n: num(0) }, c("Stack", null, [
      c("Row", null, [
        c("Button", { label: "Add", variant: "primary" }, null, { on: { press: [{ action: "state.update", target: "n", op: "inc" }] } }),
        c("Button", { label: "Reset", variant: "secondary", disabled: fn("eq", bind("n"), 0) }, null, { on: { press: [set("n", 0)] } }),
      ]),
      T(fn("concat", "Clicked ", bind("n"), " times")),
    ])),
  },
  { name: "Input", group: "Inputs", about: "Text field. change carries event.value.", doc: doc({ q: str("") }, c("Stack", null, [c("Input", { label: "Search", placeholder: "Type here", value: bind("q") }, null, { on: { change: [set("q", { bind: "event.value" })] } }), T(fn("concat", "Characters: ", fn("length", bind("q"))))])) },
  { name: "Checkbox", group: "Inputs", about: "change carries event.checked.", doc: doc({ ok: bool(false) }, c("Stack", null, [c("Checkbox", { label: "I agree", checked: bind("ok") }, null, { on: { change: [set("ok", { bind: "event.checked" })] } }), c("Button", { label: "Continue", variant: "primary", disabled: fn("not", bind("ok")) })])) },
  { name: "Switch", group: "Inputs", about: "An on/off toggle.", doc: doc({ on: bool(true) }, c("Stack", null, [c("Switch", { label: "Notifications", checked: bind("on") }, null, { on: { change: [set("on", { bind: "event.checked" })] } }), T(fn("if", bind("on"), "You will get emails.", "Emails are off."))])) },
  { name: "Select", group: "Inputs", about: "Pick one of a list of strings.", doc: doc({ plan: str("Free") }, c("Stack", null, [c("Select", { label: "Plan", options: ["Free", "Pro", "Team"], value: bind("plan") }, null, { on: { change: [set("plan", { bind: "event.value" })] } }), T(fn("concat", "Selected: ", bind("plan")))])) },
  { name: "DatePicker", group: "Inputs", about: "mode single (a day) or month.", doc: doc({ day: str("2026-12-17") }, c("Stack", null, [c("DatePicker", { label: "Start date", value: bind("day") }, null, { on: { change: [set("day", { bind: "event.value" })] } }), T(fn("concat", "Starts: ", bind("day")))])) },
  { name: "Progress", group: "Feedback", about: "0 to 100, or indeterminate.", doc: doc({ p: num(40) }, c("Stack", null, [c("Progress", { label: "Upload", value: bind("p"), variant: "success" }), c("Button", { label: "+20", variant: "secondary", disabled: fn("gte", bind("p"), 100) }, null, { on: { press: [set("p", fn("min", fn("add", bind("p"), 20), 100))] } })])) },
  { name: "Spinner", group: "Feedback", about: "A loading indicator.", doc: doc(null, c("Row", null, [c("Spinner", { size: 16 }), c("Spinner", { size: 24 })])) },
  { name: "Skeleton", group: "Feedback", about: "Placeholder lines. Pair with visible to swap for content.", doc: doc({ loaded: bool(false) }, c("Stack", null, [c("Skeleton", { lines: 3 }, null, { visible: fn("not", bind("loaded")) }), c("Text", { text: "Content is here." }, null, { visible: bind("loaded") }), c("Button", { label: "Toggle loaded", variant: "secondary" }, null, { on: { press: [{ action: "state.update", target: "loaded", op: "toggle" }] } })])) },
  { name: "Tooltip", group: "Feedback", about: "Wraps one element and shows a hint on hover or focus.", doc: doc(null, c("Tooltip", { title: "Opens the settings", placement: "top" }, [c("Button", { label: "Settings", variant: "secondary" })])) },
  {
    name: "Modal", group: "Feedback", about: "Controlled by state. close fires on Escape or the backdrop.",
    doc: doc({ open: bool(false) }, c("Stack", null, [
      c("Button", { label: "Open dialog", variant: "primary" }, null, { on: { press: [set("open", true)] } }),
      c("Modal", { open: bind("open"), title: "Are you sure?" }, [T("This changes your settings."), c("Button", { label: "Close", variant: "secondary" }, null, { on: { press: [set("open", false)] } })], { on: { close: [set("open", false)] } }),
    ])),
  },
  {
    name: "Table", group: "Data", about: "columns and rows are literal arrays checked against the manifest.",
    doc: doc(null, c("Table", {
      caption: "Team",
      columns: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "seats", label: "Seats", align: "right" }],
      rows: [{ name: "Asha", role: "Admin", seats: 3 }, { name: "Dev", role: "Editor", seats: 1 }, { name: "Sam", role: "Viewer", seats: 0 }],
    })),
  },
  { name: "Tabs", group: "Layout", about: "Tab labels; show matching content with visible.", doc: doc({ tab: str("Overview") }, c("Stack", null, [c("Tabs", { tabs: ["Overview", "Usage", "Billing"], value: bind("tab") }, null, { on: { change: [set("tab", { bind: "event.value" })] } }), c("Text", { text: "A summary of the project." }, null, { visible: fn("eq", bind("tab"), "Overview") }), c("Text", { text: "Seats and API calls this month." }, null, { visible: fn("eq", bind("tab"), "Usage") }), c("Text", { text: "Invoices and the payment method." }, null, { visible: fn("eq", bind("tab"), "Billing") })])) },
  { name: "StatusDot", group: "Text and media", about: "A coloured dot for a state, with an optional label.", doc: doc(null, c("Stack", null, [c("StatusDot", { status: "running", label: "Running" }), c("StatusDot", { status: "paused", label: "Paused" }), c("StatusDot", { status: "dead", label: "Failed" })])) },
  { name: "Copyable", group: "Text and media", about: "Shows text with a copy button.", doc: doc(null, c("Copyable", { value: "sk_live_4f9a2c81d7", display: "sk_live_4f9a…" })) },
  { name: "MultiSelect", group: "Inputs", about: "Several options at once; value is the chosen options joined with commas.", doc: doc({ tags: str("Design,Code") }, c("Stack", null, [c("MultiSelect", { options: ["Design", "Code", "Docs", "Support"], value: bind("tags"), placeholder: "Pick teams" }, null, { on: { change: [set("tags", { bind: "event.value" })] } }), T(fn("concat", "Chosen: ", bind("tags")))])) },
  { name: "TimePicker", group: "Inputs", about: "A time as HH:MM.", doc: doc({ at: str("09:30") }, c("Stack", null, [c("TimePicker", { label: "Meeting at", value: bind("at") }, null, { on: { change: [set("at", { bind: "event.value" })] } }), T(fn("concat", "Starts at ", bind("at")))])) },
  // AI: pieces of a chat or agent screen
  { name: "AIMessage", group: "AI", about: "One chat message. Fires regenerate.", doc: doc({ n: num(0) }, c("Stack", null, [c("AIMessage", { role: "user", content: "How do I add a Luna button?" }), c("AIMessage", { role: "assistant", content: "Use a component node named Button with a label." }, null, { on: { regenerate: [set("n", fn("add", bind("n"), 1))] } }), T(fn("concat", "Regenerated: ", bind("n")))])) },
  { name: "AIThinking", group: "AI", about: "The steps the assistant went through.", doc: doc(null, c("AIThinking", { title: "Analyzed 3 files", durationLabel: "1.4s", steps: ["Checked the manifest", "Compared the props", "Wrote the document"] })) },
  { name: "AIToolCall", group: "AI", about: "One tool the assistant ran.", doc: doc(null, c("Stack", null, [c("AIToolCall", { toolName: "run_command", status: "success", durationMs: 214, args: "oxlint src", result: "0 errors" }), c("AIToolCall", { toolName: "fetch", status: "running" })])) },
  { name: "AIContext", group: "AI", about: "How much of the context window is used.", doc: doc(null, c("AIContext", { usedTokens: 42000, maxTokens: 200000, inputTokens: 30000, outputTokens: 12000, modelName: "claude" })) },
  { name: "AIConfirmation", group: "AI", about: "Approve or deny an action. Fires approve and deny.", doc: doc({ state: str("pending") }, c("Stack", null, [c("AIConfirmation", { title: "Run production build?", description: "Executes vite build in the workspace.", command: "vite build", state: bind("state") }, null, { on: { approve: [set("state", "approved")], deny: [set("state", "denied")] } }), T(fn("concat", "Decision: ", bind("state")))])) },
  { name: "AIPlan", group: "AI", about: "The steps the assistant plans to take.", doc: doc(null, c("AIPlan", { title: "Plan", steps: [{ title: "Analyze the codebase", status: "done" }, { title: "Generate components", status: "in_progress", description: "Writing the manifest" }, { title: "Run the tests", status: "pending" }] })) },
  { name: "AISuggestions", group: "AI", about: "Starter prompts. Fires select with the prompt.", doc: doc({ picked: str("nothing yet") }, c("Stack", null, [c("AISuggestions", { items: [{ label: "Explain signals", prompt: "Explain Solid 2.0 signals" }, { label: "Add a table", prompt: "Add a table of users" }] }, null, { on: { select: [set("picked", { bind: "event.prompt" })] } }), T(fn("concat", "Picked: ", bind("picked")))])) },
  { name: "AISources", group: "AI", about: "The sources an answer is based on.", doc: doc(null, c("AISources", { sources: [{ title: "Luna docs", url: "https://example.com/docs", domain: "example.com", snippet: "A JSON UI language." }, { title: "Registry rules", url: "https://example.com/rules" }], defaultOpen: true })) },
  { name: "AIModelSelector", group: "AI", about: "Pick a model. Fires change.", doc: doc({ model: str("a") }, c("Stack", null, [c("AIModelSelector", { models: [{ id: "a", name: "Model A", provider: "Acme", contextWindow: "200K" }, { id: "b", name: "Model B", provider: "Acme", contextWindow: "1M", badge: "New" }], value: bind("model") }, null, { on: { change: [set("model", { bind: "event.value" })] } }), T(fn("concat", "Using: ", bind("model")))])) },
  { name: "OTPInput", group: "Inputs", about: "A one-time code. Fires complete when the last box is filled.", doc: doc({ code: str("") }, c("Stack", null, [c("OTPInput", { length: 6 }, null, { on: { complete: [set("code", { bind: "event.value" })] } }), T(fn("concat", "Code: ", bind("code")))])) },
  { name: "SolidLoader", group: "Feedback", about: "A loading animation with a label.", doc: doc(null, c("SolidLoader", { size: 48, label: "Loading" })) },
  { name: "VideoPlayer", group: "Text and media", about: "A video with controls.", doc: doc(null, c("VideoPlayer", { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", title: "A flower opening" })) },
  { name: "Activity", group: "Data", about: "A feed of recent events. Fires reply and dismiss.", doc: doc({ last: str("-") }, c("Stack", null, [c("Activity", { items: [{ id: "1", type: "comment", author: "John Traveller", timestamp: "2 min ago", description: "commented on your video", unread: true, message: "Great work!", showActions: true }, { id: "2", type: "add", author: "Asha Rao", timestamp: "1 hour ago", description: "joined the team" }], replyLabel: "Reply", dismissLabel: "Dismiss" }, null, { on: { reply: [set("last", fn("concat", "reply ", { bind: "event.id" }))], dismiss: [set("last", fn("concat", "dismiss ", { bind: "event.id" }))] } }), T(fn("concat", "Last: ", bind("last")))])) },
  { name: "UnicodeSpinner", group: "Feedback", about: "A small text spinner with a label.", doc: doc(null, c("UnicodeSpinner", { name: "braille", label: "Thinking...", shimmerLabel: true })) },
  { name: "Drawer", group: "Layout", about: "A panel that slides in. Fires close when dismissed.", doc: doc({ open: bool(false) }, c("Stack", null, [c("Button", { label: "Open panel" }, null, { on: { press: [set("open", true)] } }), c("Drawer", { open: bind("open"), title: "Details", side: "right" }, [T("Anything can go inside.")], { on: { close: [set("open", false)] } })])) },
  { name: "Popover", group: "Layout", about: "A small floating panel opened by a button.", doc: doc(null, c("Popover", { label: "More info" }, [T("Short extra details here.")])) },
  { name: "Breadcrumb", group: "Data", about: "The path to the current page.", doc: doc(null, c("Breadcrumb", { items: [{ label: "Home", href: "#" }, { label: "Settings", href: "#" }, { label: "Profile" }] })) },
  { name: "FileTree", group: "Data", about: "Folders and files. Fires select with the id.", doc: doc({ picked: str("nothing") }, c("Stack", null, [c("FileTree", { nodes: [{ id: "src", name: "src", type: "folder" }, { id: "main", name: "main.rs", type: "file", parent: "src" }, { id: "lib", name: "lib.rs", type: "file", parent: "src" }, { id: "readme", name: "README.md", type: "file" }] }, null, { on: { select: [set("picked", { bind: "event.id" })] } }), T(fn("concat", "Picked: ", bind("picked")))])) },
];
