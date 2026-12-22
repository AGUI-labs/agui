// Tiny syntax highlighter shared by the build (static code blocks) and the browser (editors). Colours come from solidUI's --syntax-* tokens.
const esc = (/** @type {string} */ s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/**
 * The code as HTML, with token spans for the language's colours.
 * @param {string} code
 * @param {string} [lang] json/agui (the default), sh, js/tsx/html; anything else is only escaped
 * @returns {string}
 */
export function highlight(code, lang = "") {
  if (lang === "json" || lang === "agui" || lang === "") {
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],:])/g;
    // AGUI-aware colours: structure keys, block keys, logic keys, and what a string value means (component, reference, function, action, type)
    const STRUCT = new Set(["kind", "name", "specVersion"]), BLOCK = new Set(["root", "state", "props", "children", "on", "visible", "resources", "each", "components", "meta", "registry"]);
    const LOGIC = new Set(["bind", "fn", "args", "action", "target", "op", "as", "into", "path", "fields", "url", "loading", "error", "auto", "resource", "by", "to", "index", "template"]);
    let out = "", last = 0, m, lastKey = "";
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      if (m[1]) {
        const raw = m[1].slice(1, -1);
        if (m[2]) { lastKey = raw; const cls = STRUCT.has(raw) ? "tk-struct" : BLOCK.has(raw) ? "tk-block" : LOGIC.has(raw) ? "tk-logic" : "tk-key"; out += `<span class="${cls}">${esc(m[1])}</span><span class="tk-p">${m[2]}</span>`; }
        else {
          let cls = "tk-str";
          if (lastKey === "name") cls = "tk-comp"; else if (lastKey === "kind") cls = "tk-struct-v"; else if (lastKey === "fn") cls = "tk-fnv"; else if (lastKey === "action") cls = "tk-act"; else if (lastKey === "type") cls = "tk-type";
          else if (/^(state|event|item|resource|index)(\.|$)/.test(raw) || lastKey === "bind") cls = "tk-ref";
          out += `<span class="${cls}">${esc(m[1])}</span>`; lastKey = "";
        }
      }
      else if (m[3]) out += `<span class="tk-bool">${m[3]}</span>`;
      else if (m[4]) out += `<span class="tk-num">${m[4]}</span>`;
      else out += `<span class="tk-p">${esc(m[5])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  if (lang === "sh" || lang === "bash" || lang === "shell") {
    return code.split("\n").map((l) => (/^\s*#/.test(l) ? `<span class="tk-c">${esc(l)}</span>` : esc(l).replace(/(\s#\s.*)$/, '<span class="tk-c">$1</span>').replace(/^(\s*)(\$ )?(agui|node|cargo|cd|git|export|cp|mkdir|ollama|rustup|claude|printf|echo|cat|sed)\b/, '$1$2<span class="tk-fn">$3</span>').replace(/(--[a-z-]+)/g, '<span class="tk-attr">$1</span>'))).join("\n");
  }
  if (lang === "js" || lang === "javascript" || lang === "tsx" || lang === "html") {
    return esc(code).replace(/(\/\/.*)$/gm, '<span class="tk-c">$1</span>').replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`]*`)/g, '<span class="tk-str">$1</span>').replace(/\b(import|from|export|const|let|await|async|return|new|function|if|else|for|of)\b/g, '<span class="tk-kw">$1</span>');
  }
  return esc(code);
}
