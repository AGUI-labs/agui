// @agui/web/early: record clicks and typing that happen on server-rendered HTML before the wasm has loaded.
// Put it inline in the page, right after the server HTML. mount(..., { hydrate: true }) replays what was recorded.
//   right after <div id="app">…server HTML…</div>, in a script element: AguiEarly(document.getElementById("app"))
//   (no closing script tag may stand in this file, also not in a comment: it would end the element it is pasted into)
(function (g) {
  g.AguiEarly = function (root) {
    const q = (root.__aguiEarly = []);
    const path = (n) => { const p = []; for (; n && n !== root; n = n.parentNode) p.unshift([...n.parentNode.childNodes].indexOf(n)); return p; };
    const rec = (e) => {
      if (q.length > 50 || !root.contains(e.target)) return;
      const t = e.target, v = e.type === "click" ? undefined : t.type === "checkbox" ? t.checked : t.value;
      if (e.type === "click" && t.closest && t.closest("button,a,label,summary,input,select")) q.push({ type: "click", path: path(t) });
      else if (e.type !== "click") q.push({ type: e.type, path: path(t), value: v });
    };
    for (const t of ["click", "input", "change"]) root.addEventListener(t, rec, true);
    root.__aguiEarlyStop = () => { for (const t of ["click", "input", "change"]) root.removeEventListener(t, rec, true); };
  };
})(window);
