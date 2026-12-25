// class and style on a component (host.js dress), and the editor's styleOf / under (devtools.js), in Chrome, with no server.
// The functions are taken out of the source text. Run: node packages/web/test-dress.mjs   (AGUI_NM=<tools/node_modules> elsewhere)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), nm = process.env.AGUI_NM || path.join(here, "../../tools/node_modules");
const { default: puppeteer } = await import(pathToFileURL(path.join(nm, "puppeteer-core/lib/esm/puppeteer/puppeteer-core.js")).href);
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const host = fs.readFileSync(path.join(here, "src/host.js"), "utf8"), dev = fs.readFileSync(path.join(here, "src/devtools.js"), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return s.slice(i, j); };
const dress = cut(host, "function dress(", "/** Every component an artifact");
const styleOf = cut(dev, "const styleOf =", "const THEME_COLORS"), under = cut(dev, "const DISABLED", "const editing_page") + cut(dev, "function under(", "function nodeAt(");
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, protocolTimeout: 4000 });
/** runs `body` in a new page; body has dress, styleOf, under, tick, h; "HANGS" when the page stops answering */
async function t(body) {
  const p = await browser.newPage(); await p.setContent("<!doctype html><body></body>");
  try {
    return await p.evaluate(new Function(`return (async () => { ${dress}; ${styleOf}; ${under};
      const tick = () => new Promise((r) => setTimeout(r, 10));
      const h = (html) => { const d = document.createElement("div"); d.innerHTML = html; document.body.append(d); return d.firstElementChild; };
      ${body} })()`));
  } catch (e) { return /timed out/i.test(e.message) ? "HANGS" : "THROWS " + e.message.split("\n")[0]; } finally { p.close().catch(() => {}); }
}
const eq = async (m, body, want) => { const got = await t(body); ok(JSON.stringify(got) === JSON.stringify(want), m + (JSON.stringify(got) === JSON.stringify(want) ? "" : `: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)); };
const DC = `<div style="display: contents">`;
const kick = `e.className = "again"; await tick(); await tick();`;

await eq("class and agui-own on the element itself", `const e = h('<b class="x"></b>'); dress(e, undefined, " a  b\\n", ""); return e.className;`, "x agui-own a b");
await eq("style only: no agui-own", `const e = h("<b></b>"); dress(e, undefined, "", "color: red"); return [e.className, e.style.color];`, ["", "red"]);
await eq("through display: contents wrappers, the first element with a box", `const e = h('${DC}${DC}<b></b></div></div>'); dress(e, undefined, "a", ""); return [e.className, e.querySelector("b").className];`, ["", "agui-own a"]);
await eq("the place of the children is never dressed", `const e = h('${DC}<i class="m"></i></div>'); dress(e, e.firstChild, "a", ""); return e.innerHTML;`, '<i class="m"></i>');
await eq("a class the component writes over comes back", `const e = h("<b></b>"); dress(e, undefined, "a", "color: red"); ${kick} return e.className;`, "again agui-own a");
await eq("a style the component writes over comes back, its others stay", `const e = h("<b></b>"); dress(e, undefined, "", "color: red"); e.setAttribute("style", "width: 5px"); await tick(); return [e.style.color, e.style.width];`, ["red", "5px"]);
await eq("a new element is dressed, the old one let go", `const e = h('${DC}<b></b></div>'); dress(e, undefined, "a", "color: red"); const old = e.firstChild, n = document.createElement("i"); e.replaceChildren(n); await tick(); old.className = ""; await tick(); return [n.className, n.style.color, old.className];`, ["agui-own a", "red", ""]);
await eq("an element that comes later", `const e = h('${DC}</div>'); dress(e, undefined, "a", ""); e.append(document.createElement("i")); await tick(); return e.firstChild.className;`, "agui-own a");
await eq("a new element inside an inner wrapper", `const e = h('${DC}${DC}<b></b></div></div>'); dress(e, undefined, "a", ""); e.firstChild.replaceChildren(document.createElement("i")); await tick(); return e.querySelector("i").className;`, "agui-own a");
await eq("stopped: nothing is put back", `const e = h("<b></b>"); dress(e, undefined, "a", "color: red")(); e.className = "x"; e.style.color = ""; await tick(); return [e.className, e.style.color];`, ["x", ""]);
await eq("!important", `const e = h("<b></b>"); dress(e, undefined, "", "color: red !important; width: 3px!important"); return [e.style.getPropertyPriority("color"), e.style.getPropertyPriority("width"), e.style.color];`, ["important", "important", "red"]);
await eq("!IMPORTANT (CSS has no case; the compiler takes it)", `const e = h("<b></b>"); dress(e, undefined, "", "color: red !IMPORTANT"); return [e.style.color, e.style.getPropertyPriority("color")];`, ["red", "important"]);
await eq("! important, with a space (CSS allows it)", `const e = h("<b></b>"); dress(e, undefined, "", "color: red ! important"); return [e.style.color, e.style.getPropertyPriority("color")];`, ["red", "important"]);
await eq("important wins over a later plain one, as in CSS", `const e = h("<b></b>"); dress(e, undefined, "", "color: red !important; color: blue"); return e.style.color;`, "red");
await eq("var() with a fallback, custom properties, capitals", `const e = h("<b></b>"); dress(e, undefined, "", "color: var(--no, rgb(1, 2, 3)); --my-X: 4px; WIDTH: 5px"); return [getComputedStyle(e).color, e.style.getPropertyValue("--my-X"), e.style.width];`, ["rgb(1, 2, 3)", "4px", "5px"]);
await eq("comments, empty declarations, a value that is not CSS", `const e = h("<b></b>"); dress(e, undefined, "", "/* a; b: c */ color: red;; ; width: nope; /* x */height: 2px"); ${kick} return e.getAttribute("style");`, "color: red; height: 2px;");
await eq("a semicolon in a string value", `const e = h("<b></b>"); dress(e, undefined, "", 'font-family: "a;b:c", serif; color: red'); const d = h("<b></b>"); d.setAttribute("style", 'font-family: "a;b:c", serif; color: red'); return e.style.cssText === d.style.cssText || e.style.cssText;`, true);
for (const css of ["padding: 8px; padding-left: 20px", "background: red; background-color: blue", "border: 1px solid red; border-color: blue", "margin: 0; margin-top: 4px", "color: red; color: blue", "border-radius: 4px; border-top-left-radius: 0"]) {
  await eq(`put on: ${css}`, `const e = h("<b></b>"), d = h("<b></b>"); d.setAttribute("style", ${JSON.stringify(css)}); dress(e, undefined, "", ${JSON.stringify(css)}); return e.getAttribute("style") === d.style.cssText;`, true);
  await eq(`the component changes its class with ${css}`, `const e = h("<b></b>"), d = h("<b></b>"); d.setAttribute("style", ${JSON.stringify(css)}); dress(e, undefined, "", ${JSON.stringify(css)}); ${kick} return e.style.cssText === d.style.cssText;`, true);
}
await eq("styleOf", `return [styleOf("a: b; c:d ;; e: url(x:y)"), styleOf(null), styleOf(""), styleOf("--x: 1")];`, [[["a", "b"], ["c", "d"], ["e", "url(x:y)"]], [], [], [["--x", "1"]]]);
await eq("styleOf: a comment before a property does not hide it", `return styleOf("/* note */ color: red").find(([k]) => k === "color")?.[1] ?? "not found";`, "red");
const UI = `document.body.innerHTML = '<div id="w" style="position:fixed;left:0;top:0;width:300px;height:100px"><button id="a" disabled style="position:absolute;left:10px;top:10px;width:80px;height:30px">A</button><button id="b" style="position:absolute;left:110px;top:10px;width:80px;height:30px">B</button><i id="c" aria-disabled="true" style="position:absolute;left:210px;top:10px;width:40px;height:30px"></i><button id="hid" disabled style="display:none">H</button></div>'; const w = document.getElementById("w"), at = (x, y, t = w) => under({ target: t, clientX: x, clientY: y })?.id;`;
await eq("under: disabled controls by place, others by target", `${UI} return [at(20, 20), at(5, 5), at(220, 20), at(120, 20, document.getElementById("b")), at(0, 0)];`, ["a", "w", "c", "b", "w"]);
await eq("under: a target that is no element", `return under({ target: document, clientX: 0, clientY: 0 }) === document && under({ target: null }) === null;`, true);
await eq("under: a layer drawn over a disabled button is the one clicked", `document.body.innerHTML = '<div id="r"><button id="x" disabled style="position:fixed;left:0;top:0;width:90px;height:40px">x</button><div id="m" style="position:fixed;left:0;top:0;width:200px;height:200px;background:#fff"></div></div>'; const t = document.elementFromPoint(20, 20); return under({ target: t, clientX: 20, clientY: 20 }).id;`, "m");
await browser.close();
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
