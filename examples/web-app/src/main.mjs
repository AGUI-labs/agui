// The only JavaScript of the app: pick a screen, fetch its artifact, hand it to the Luna host.
import { mount, minimalUi } from "./luna/index.mjs";

const routes = await (await fetch("./screens.json")).json();   // { "/": "screens/home.<hash>.json", ... }
const root = document.getElementById("app");
let current;

async function show(path) {
  const file = routes[path] ?? routes["/"];
  const artifact = await (await fetch("./" + file)).json();
  current?.dispose();
  current = await mount(root, artifact, minimalUi, {
    onNavigate: (to) => { history.pushState({}, "", to); show(to); },
  });
}
addEventListener("popstate", () => show(location.pathname));
show(location.pathname);
