// node packages/web/test-mapping.mjs : the framework-free half of the generic adapter.
import { coerce, payloadFor, planFor, plansFor, resolveExport } from "./src/mapping.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
let fails = 0;
const ok = (c, m) => { if (c) console.log("ok  ", m); else { fails++; console.log("FAIL", m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + (JSON.stringify(a) === JSON.stringify(b) ? "" : `  got ${JSON.stringify(a)}`));

const comp = { props: { label: { type: "string" }, variant: { type: "string" }, size: { type: "number" }, disabled: { type: "boolean" }, note: { type: "string" } }, events: { press: { payload: {} }, change: { payload: { value: "string" } } } };
const entry = { import: "components/_common/button", export: "Button", props: { label: "$children", variant: "kind", size: "size", disabled: "isDisabled", note: "$none" }, events: { press: "onClick", change: "onChange" }, fixed: { showOnHover: false } };
const p = planFor("Button", comp, entry);
ok(p.ok && p.module === "components/_common/button" && p.export === "Button", "a plan names the module and export");
eq(p.props.map((x) => `${x.luna}>${x.to}:${x.type}`), ["variant>kind:string", "size>size:number", "disabled>isDisabled:boolean"], "props are renamed; $children and $none are not props");
ok(p.childrenFrom === "label", "$children says which Luna prop becomes the text child");
eq(p.events, [{ luna: "press", callback: "onClick", fields: [] }, { luna: "change", callback: "onChange", fields: ["value"] }], "events carry their callback and payload fields");
eq(p.fixed, { showOnHover: false }, "fixed library props are carried");
ok(planFor("B", comp, { ...entry, export: undefined }).export === "B", "no export named: the component's own name");

ok(planFor("X", comp, undefined).reason === "no mapping" && !planFor("X", comp, undefined).ok, "no mapping: not generic");
ok(planFor("X", comp, { adapter: "custom" }).custom === true, "adapter: custom is left to the hand-written adapter");
ok(/import/.test(planFor("X", comp, { props: {} }).reason), "no import: it says what is missing");
ok(/\$class/.test(planFor("X", comp, { import: "a", props: { variant: "$class" } }).reason), "$class is refused: a class table is library-specific");
ok(!planFor("X", undefined, entry).ok, "a mapping for a component that is not in the manifest is refused");

eq([coerce("boolean", undefined), coerce("boolean", true), coerce("boolean", "yes"), coerce("number", "7"), coerce("number", "x"), coerce("string", 4), coerce("array", [1])], [undefined, true, false, 7, undefined, "4", [1]], "coerce follows the manifest type; unset stays unset so the library default applies");
eq(payloadFor([], ["x"]), undefined, "no declared field: no payload");
eq(payloadFor(["value"], ["hi"]), { value: "hi" }, "one field: the first argument");
eq(payloadFor(["checked"], [{ target: { checked: true }, currentTarget: { checked: true }, type: "change" }]), { checked: true }, "one field and a DOM event: that field of its target");
eq(payloadFor(["a", "b"], [{ a: 1, b: "x", c: 2 }]), { a: 1, b: "x" }, "several fields: read from an object argument, nothing extra");
eq([resolveExport({ Skeleton: { Text: 5 } }, "Skeleton.Text"), resolveExport({ default: 9 }, "default"), resolveExport({}, "Nope.Deep")], [5, 9, undefined], "export paths: dotted, default, and a missing one is undefined");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
ok(JSON.stringify(payloadFor(["prompt"], [{ label: "L", prompt: "P" }])) === '{"prompt":"P"}', "payloadFor: one field of an object argument (a suggestion item) is that field of it");
ok(JSON.stringify(payloadFor(["value"], ["gpt"])) === '{"value":"gpt"}', "payloadFor: a plain argument is still the value");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "registry/solidui/manifest.json"), "utf8"));
const plans = plansFor(manifest, "web/solid");
ok(Object.keys(plans).length === Object.keys(manifest.components).length && plans.Tabs.custom && plans.MultiSelect.custom, "plansFor covers every component of the real solidUI manifest; custom ones are marked");
console.log(`     ${Object.values(plans).filter((x) => x.ok).length} of ${Object.keys(plans).length} solidUI components are generic today: ${Object.values(plans).filter((x) => !x.ok).length} are not`);
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
