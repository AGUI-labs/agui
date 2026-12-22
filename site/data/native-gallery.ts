// One example document per component of the `minimal-ui` ("native", plain DOM) registry. Checked by `node site/build.ts`.
import fs from "node:fs";
type Node = Record<string, unknown>;
const c = (name: string, props?: Record<string, unknown> | null, children?: Node[] | null, extra: Record<string, unknown> = {}): Node => ({ kind: "component", name, ...(props ? { props } : {}), ...(children ? { children } : {}), ...extra });
const doc = (root: Node, state?: Record<string, unknown>) => JSON.stringify({ specVersion: "1", ...(state ? { state } : {}), root }, null, 2);
const text = (content: unknown, size?: string) => c("Text", { content, ...(size ? { size } : {}) });

/** One gallery entry: the component, its group, a sentence about it and an example document (JSON text). */
export type GalleryItem = { name: string; group: string; about: string; code: string };
export const NATIVE: { registry: string; groups: string[]; items: GalleryItem[] } = {
  registry: "minimal-ui",
  groups: ["Layout", "Text and media", "Inputs", "Feedback", "Data"],
  items: [
    { name: "Stack", group: "Layout", about: "Lays out its children in a row or a column with even spacing.",
      code: doc(c("Stack", { direction: "column", gap: "md" }, [text("First"), text("Second"), c("Stack", { direction: "row", gap: "sm" }, [c("Badge", { label: "A" }), c("Badge", { label: "B" }), c("Badge", { label: "C" })])])) },
    { name: "Grid", group: "Layout", about: "Places its children in equal-width columns.",
      code: doc(c("Grid", { columns: 3, gap: "md" }, ["One", "Two", "Three"].map((t) => c("Card", { title: t }, [text("Content")])))) },
    { name: "Card", group: "Layout", about: "Groups related content in a bordered surface.",
      code: doc(c("Stack", { gap: "md" }, [c("Card", { title: "Flat card", variant: "flat" }, [text("A bordered surface.")]), c("Card", { title: "Elevated card", variant: "elevated" }, [text("The same surface with a shadow.")])])) },
    { name: "Divider", group: "Layout", about: "A thin line that separates two groups of content.",
      code: doc(c("Stack", { gap: "md" }, [text("Above the line"), c("Divider"), text("Below the line")])) },
    { name: "Heading", group: "Text and media", about: "A section or page title. Level 1 once per view, then 2 and 3.",
      code: doc(c("Stack", { gap: "sm" }, [c("Heading", { content: "Page title", level: 1 }), c("Heading", { content: "Section", level: 2 }), c("Heading", { content: "Subsection", level: 3 })])) },
    { name: "Text", group: "Text and media", about: "A run of text for labels, values and paragraphs.",
      code: doc(c("Stack", { gap: "sm" }, [text("Large text", "lg"), text("Normal text, the default size.", "md"), text("Small, muted text for hints.", "sm")])) },
    { name: "Badge", group: "Text and media", about: "A small label that shows a status or category.",
      code: doc(c("Stack", { direction: "row", gap: "sm" }, ["neutral", "success", "warning", "danger"].map((tone) => c("Badge", { label: tone, tone })))) },
    { name: "Button", group: "Inputs", about: "Triggers an action when pressed.",
      code: doc(c("Stack", { gap: "md" }, [c("Text", { content: { fn: "concat", args: ["Pressed ", { bind: "state.n" }, " times"] } }),
        c("Stack", { direction: "row", gap: "sm" }, [c("Button", { label: "Add", variant: "primary" }, null, { on: { press: [{ action: "state.update", target: "n", op: "inc" }] } }),
          c("Button", { label: "Reset", variant: "secondary" }, null, { on: { press: [{ action: "state.set", target: "n", value: 0 }] } }),
          c("Button", { label: "Disabled", disabled: true })])]), { n: { type: "number", initial: 0 } }) },
    { name: "Input", group: "Inputs", about: "A single-line text field with a label.",
      code: doc(c("Stack", { gap: "sm" }, [c("Input", { label: "Your name", placeholder: "Type here", value: { bind: "state.name" } }, null, { on: { change: [{ action: "state.set", target: "name", value: { bind: "event.value" } }] } }),
        c("Text", { content: { fn: "concat", args: ["Hello, ", { bind: "state.name" }] } })]), { name: { type: "string", initial: "" } }) },
    { name: "Table", group: "Data", about: "A grid of rows and columns for comparing records.",
      code: doc(c("Table", { caption: "Team", columns: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "seats", label: "Seats", align: "right" }],
        rows: [{ name: "Asha", role: "Admin", seats: 3 }, { name: "Dev", role: "Editor", seats: 1 }, { name: "Sam", role: "Viewer", seats: 0 }] })) },
  ],
};

// The rest of the set reuse the solidUI examples (same props), with the text components' `text` prop renamed to `content`.
const MORE = ["Row", "Accordion", "Avatar", "Image", "EmptyState", "Checkbox", "Switch", "Select", "DatePicker", "Progress", "Spinner", "Skeleton", "Tooltip", "Modal", "Tabs", "StatusDot", "Copyable", "MultiSelect", "TimePicker"];
const solid: { items: GalleryItem[] } = JSON.parse(fs.readFileSync(new URL("./gallery.json", import.meta.url), "utf8"));
const fix = (n: any): any => { if (n && typeof n === "object") { if ((n.name === "Text" || n.name === "Heading") && n.props && "text" in n.props) { n.props = { content: n.props.text, ...Object.fromEntries(Object.entries(n.props).filter(([k]) => k !== "text")) }; } for (const v of Object.values(n)) fix(v); } return n; };
// every name in MORE is in solidUI's gallery (site/build.ts fails if one is not)
for (const name of MORE) { const it = solid.items.find((x) => x.name === name)!; NATIVE.items.push({ ...it, code: JSON.stringify(fix(JSON.parse(it.code)), null, 2) }); }
