import { mount } from "/index.mjs";
import { fromReact } from "./reactHost.mjs";
import { components } from "./components.mjs";

const artifact = await (await fetch("/examples/react/dist/counter.artifact.json")).text();
window.app = await mount(document.getElementById("app"), artifact, fromReact(components));
window.ready = true;
