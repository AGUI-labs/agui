#!/usr/bin/env node
// node tools/preview/make.mjs <artifact.json> <out.html>
// Writes one self-contained HTML file (artifact + renderer + css) you can open directly or screenshot.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const [artifactPath, out] = process.argv.slice(2);
if (!artifactPath || !out) { console.error("usage: make.mjs <artifact.json> <out.html>"); process.exit(2); }
const art = fs.readFileSync(artifactPath, "utf8").replace(/</g, "\\u003c");
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Luna preview</title><style>${fs.readFileSync(path.join(here, "style.css"), "utf8")}</style></head>
<body><div id="luna-root"></div><div id="luna-status">luna preview</div>
<script>window.__LUNA_ARTIFACT__ = ${art};</script>
<script>${fs.readFileSync(path.join(here, "render.js"), "utf8")}</script></body></html>
`;
fs.writeFileSync(out, html);
