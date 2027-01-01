// @agui/web/early: record clicks and typing that happen on server-rendered HTML before the wasm has loaded.
// Put it inline in the page, right after the server HTML. mount(..., { hydrate: true }) replays what was recorded.
//   right after <div id="app">…server HTML…</div>, in a script element: AguiEarly(document.getElementById("app"))
//   (no closing script tag may stand in this file, also not in a comment: it would end the element it is pasted into)
(function (g) {
  g.AguiEarly = function (root) {
    const q = (root.__aguiEarly = []);
    const path = (n) => { const p = []; for (; n && n !== root; n = n.parentNode) p.unshift([...n.parentNode.childNodes].indexOf(n)); return p; };
    const rec = (e) => {
      if (q.length > 200 || !root.contains(e.target)) return;
      const t = e.target, last = q[q.length - 1], press = e.type === "click" && t.closest && t.closest("button,a,label,summary,input,select,[role=button]"), v = e.type === "click" ? undefined : t.type === "checkbox" ? t.checked : t.value;
      // the button itself, not the icon in it that was hit
      if (press) root.contains(press) && q.push({ type: "click", path: path(press) });
      // a word is one entry, not one for each letter
      else if (e.type === "input" && last && last.type === "input" && last.at === t) last.value = v;
      else if (e.type !== "click") q.push({ type: e.type, path: path(t), value: v, at: t });
    };
    for (const t of ["click", "input", "change"]) root.addEventListener(t, rec, true);
    root.__aguiEarlyStop = () => { for (const t of ["click", "input", "change"]) root.removeEventListener(t, rec, true); };
  };
})(window);
