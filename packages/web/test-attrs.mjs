// node packages/web/test-attrs.mjs : the browser host's attribute rule gives the same answers as the Rust one (tests/attrs-cases.json).
import fs from "node:fs";
import { attrAllowed, isDataOrAria, styleProblem } from "./src/attrs.js";
const cases = JSON.parse(fs.readFileSync(new URL("../../tests/attrs-cases.json", import.meta.url), "utf8"));
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
for (const [n, want] of cases.attrs) ok(attrAllowed(n, n === "style" ? "color: red" : "x") === want, `attribute ${n}: want ${want}`);
for (const [s, want] of cases.styles) ok((styleProblem(s) === null) === want, `style ${s}: want ${want}`);
ok(!attrAllowed("style", { bind: "x" }) && !attrAllowed("style", 5), "a style that is not a string is refused");
ok(attrAllowed("style", "color: red") && !attrAllowed("style", "position: fixed"), "style goes through the style rule");
for (const u of ["javascript:alert(1)", " JavaScript:x", "java\nscript:x", "data:text/html,x", "vbscript:x"]) ok(!attrAllowed("href", u) && !attrAllowed("src", u), `address ${u} is refused`);
for (const u of ["https://a.com/x", "/a:b", "#top", "mailto:a@b.c", "tel:+911", "page?x=a:b", ""]) ok(attrAllowed("href", u), `address ${u} is allowed`);
ok(attrAllowed("src", "data:image/png;base64,x") && !attrAllowed("href", "data:image/svg+xml,x"), "a data: picture is a src, never a link");
ok(isDataOrAria("data-x") && !isDataOrAria("data-"), "data-/aria- names");
// the copy inside host.js (a classic script cannot import) must be the same text
const host = fs.readFileSync(new URL("./src/host.js", import.meta.url), "utf8");
const copy = host.slice(host.indexOf("// <attrs>"), host.indexOf("// </attrs>")).split("\n").slice(1).map((l) => l.replace(/^ {2}/, "")).join("\n").trim();
const src = fs.readFileSync(new URL("./src/attrs.js", import.meta.url), "utf8").split("\n").slice(2).join("\n").replace(/export (const|function)/g, "$1").trim();
ok(copy === src, "host.js carries an exact copy of attrs.js (run the copy step again if you changed it)");
console.log(fails ? `${fails} FAILED` : `all ok (${cases.attrs.length + cases.styles.length} shared cases)`); process.exit(fails ? 1 : 0);
