// npm run dev: the project's server (server/index.mjs) and agui dev, side by side. Ctrl-C stops both.
import { spawn } from "node:child_process";

const shell = process.platform === "win32";
const run = (cmd, args) => spawn(cmd, args, { stdio: "inherit", shell });
const procs = [run("node", ["--watch", "server/index.mjs"]), run("agui", ["dev", ...process.argv.slice(2)])];
const stop = () => { for (const p of procs) p.kill(); process.exit(); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const p of procs) p.on("exit", (code) => { if (code) { console.error(`a process stopped (code ${code}): stopping the others`); stop(); } });
