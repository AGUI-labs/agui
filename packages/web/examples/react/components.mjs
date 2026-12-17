// Three ordinary React components. They know nothing about Luna except the props the registry gives them.
import { createElement as h } from "react";
import { Slot } from "./reactHost.mjs";

export const components = {
  Stack: ({ direction = "column", gap = "md", slot }) =>
    h("div", { style: { display: "flex", flexDirection: direction, gap: { sm: 4, md: 12, lg: 24 }[gap] } }, h(Slot, { node: slot })),
  Text: ({ content }) => h("p", { style: { margin: 0 } }, String(content ?? "")),
  Button: ({ label, disabled, emit }) => h("button", { type: "button", disabled: !!disabled, onClick: () => emit("press") }, String(label ?? "")),
};
