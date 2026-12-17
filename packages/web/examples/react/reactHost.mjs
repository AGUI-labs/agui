// An adapter from React components to Luna's web host contract (see ../../src/host.js).
//
//   const impl = fromReact({ Text: (p) => <span>{p.content}</span>, ... });
//   await mount(root, artifact, impl);
//
// A React component receives the Luna props as its props, plus `emit` (report an event: emit("press")) and `slot`, a DOM node it
// should attach where its children go (use `<Slot node={slot} />`). Luna decides what changes; React only draws. Each Luna node is
// its own small React root, re-rendered when the runtime sets a prop. Nothing about Luna state or expressions lives in React.
import { createElement as h, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

/** Where a container's children go: Luna puts the child components' DOM nodes into `node`. */
export function Slot({ node }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.appendChild(node);
    return () => node.remove();
  }, [node]);
  return h("div", { ref, style: { display: "contents" } });
}

export function fromReact(components) {
  return Object.fromEntries(
    Object.entries(components).map(([name, Component]) => [
      name,
      ({ props, emit }) => {
        const latest = { ...props };
        const el = document.createElement("div");
        el.style.display = "contents";
        const slot = document.createElement("div");
        slot.style.display = "contents";
        const root = createRoot(el);
        const draw = () => flushSync(() => root.render(h(Component, { ...latest, emit, slot })));
        draw();
        return {
          el,
          mount: slot,
          set: (prop, value) => { latest[prop] = value; draw(); },
          dispose: () => root.unmount(),
        };
      },
    ]),
  );
}
