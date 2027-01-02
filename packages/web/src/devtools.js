// AGUI developer tools, in `agui dev` only (a built site never has them): a toolbar at the bottom left, and one window per tool.
//   Errors              the compiler's messages when a save has errors (the page keeps its last good version)
//   Server calls        every resource and mutation: request, answer, time, size, what the cache did; the cache itself
//   Reactivity graph    what writes each state (events, resources, mutations) and what reads it (components, props); click a
//                       state to see and change its value
//   Components          the tree the page drew; hover a row to find it on the page, click it for its props
//   Events              what the person did: component, event, payload
//   Edit                change the page on the screen: select a part, change its props or text, add, move, duplicate or
//                       delete parts; every change is written to the project's JSON files (src/), checked by
//                       the compiler first (the server side is crates/agui-cli/src/edit.rs)
// It reads the page through `app.debug` (packages/web/src/host.js). Everything it shows is set as text, never as HTML.
//
//   attach({ getApp: () => app })  ->  { errors(text | null) }                 agui dev: every tool
//   attach({ getApp, editOnly: true, token: "session", reload })                agui start --edit: only Edit, for a person
//                                                                                who logged in; `reload` shows the page again

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
::selection { background: rgba(155, 130, 255, .45); color: #fff; } /* the violet of the AGUI mark, not the page's own */
[hidden] { display: none !important; } /* the window and the outline are display: flex/block, which would beat the attribute */
.bar { position: fixed; left: 12px; bottom: 12px; z-index: 2147483647; display: flex; align-items: center; gap: 2px; padding: 5px 6px;
  border-radius: 8px; background: #1f2125; border: 1px solid #34373d; box-shadow: 0 6px 24px rgba(0,0,0,.35); font: 12px/1 ui-sans-serif, system-ui, sans-serif; }
.ic { position: relative; width: 34px; height: 30px; display: grid; place-items: center; border-radius: 5px; border: 1.5px solid transparent;
  background: none; color: #a9adb6; cursor: pointer; padding: 0; }
.ic:hover { color: #fff; background: #2b2e33; }
.ic.on { color: #fff; border-color: #5b8def; background: #23272e; }
.ic svg { width: 17px; height: 17px; }
.ic .b { position: absolute; top: 1px; right: 1px; min-width: 15px; height: 15px; padding: 0 4px; border-radius: 4px; background: #3a3e45; color: #e5e7eb; font: 600 9px/15px ui-sans-serif, system-ui, sans-serif; }
.ic .b.bad { background: #dc2626; color: #fff; }
.ic .b.busy { background: #d97706; color: #fff; }
.sep { width: 1px; height: 18px; background: #3a3e45; margin: 0 6px; }
.ver { display: flex; align-items: center; gap: 7px; padding: 0 6px 0 2px; }
.ver svg { width: 20px; height: 20px; }
.ver.btnish { border: 0; background: none; cursor: pointer; padding: 4px 6px; border-radius: 5px; }
.ver.btnish:hover { background: #2b2e33; }
.ic.x { width: 26px; margin-left: 2px; }
.ic.x svg { width: 14px; height: 14px; }
.ver .v { white-space: nowrap; color: #8b9099; font: 500 11px/1 ui-monospace, Menlo, monospace; }
.win { position: fixed; left: 12px; bottom: 56px; z-index: 2147483646; width: min(920px, calc(100vw - 24px)); height: min(560px, calc(100vh - 80px));
  display: flex; flex-direction: column; border-radius: 6px; overflow: hidden; background: #26282c; color: #e3e5e8; border: 1px solid #34373d;
  box-shadow: 0 18px 50px rgba(0,0,0,.45); font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
.win.big { width: calc(100vw - 24px); height: calc(100vh - 80px); }
.head { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #1f2125; border-bottom: 1px solid #34373d; flex: none; }
.head .title { display: flex; align-items: center; gap: 8px; font: 500 13px/1 ui-sans-serif, system-ui, sans-serif; color: #f3f4f6; white-space: nowrap; }
.head .title svg { width: 15px; height: 15px; color: #8fb3ff; }
.head input { flex: 1; max-width: 300px; padding: 6px 10px; border-radius: 4px; border: 1px solid #3a3e45; background: #2b2e33; color: #eee; font: 12px ui-sans-serif, system-ui, sans-serif; outline: none; }
.head input:focus { border-color: #5b8def; }
.grow { flex: 1; }
.muted { color: #8b9099; }
.pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 4px; background: #2f3238; color: #d1d5db; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; }
.pill i { width: 7px; height: 7px; border-radius: 2px; display: inline-block; }
.btn { padding: 5px 9px; border-radius: 4px; border: 1px solid #3a3e45; background: #2b2e33; color: #e5e7eb; font: 500 11px/1 ui-sans-serif, system-ui, sans-serif; cursor: pointer; }
.btn:hover { border-color: #5b8def; }
.forms { display: flex; flex: none; } .forms .btn { border-radius: 0; } .forms .btn:first-child { border-radius: 4px 0 0 4px; } .forms .btn:last-child { border-radius: 0 4px 4px 0; margin-left: -1px; }
.forms .btn.on { background: #e5e7eb; border-color: #e5e7eb; color: #17181b; }
.src { margin: 0; padding: 12px 14px; font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; tab-size: 2; color: #e5e7eb; background: none; max-height: none; overflow: visible; width: max-content; }
.head .file { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; } .head .size { white-space: nowrap; }
@media (max-width: 700px) { .head:has(.forms) { flex-wrap: wrap; } .head .file { order: 1; flex: 1 1 40%; } .head .size, .head .copy { order: 1; } .ver .v { display: none; } }
@media (max-width: 370px) { .ic { width: 30px; } .sep { margin: 0 2px; } .head:has(.forms) .title { font-size: 0; gap: 0; } }
.btn svg { width: 14px; height: 14px; display: block; }
.body { flex: 1; min-height: 0; display: flex; }
.list { width: 36%; min-width: 260px; overflow: auto; border-right: 1px solid #34373d; background: #222428; }
.detail { flex: 1; overflow: auto; padding: 12px 14px; min-width: 0; }
.scroll { flex: 1; overflow: auto; min-width: 0; position: relative; }
.empty { height: 100%; display: grid; place-items: center; color: #8b9099; padding: 16px; text-align: center; }
.item { padding: 7px 12px; border-bottom: 1px solid #2d3035; cursor: pointer; }
.item:hover, .item.sel { background: #2c3036; }
.item .l1 { display: flex; gap: 8px; align-items: center; white-space: nowrap; overflow: hidden; }
.item .l2 { color: #8b9099; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.m { font-weight: 700; color: #93c5fd; }
.ok { color: #86efac; } .no { color: #fca5a5; } .mid { color: #fcd34d; }
.k { color: #c4b5fd; }
pre { margin: 6px 0 12px; padding: 8px 10px; border-radius: 4px; background: #1c1e21; white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow: auto; }
h4 { margin: 10px 0 4px; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; color: #8b9099; text-transform: uppercase; letter-spacing: .04em; }
.err { padding: 12px 14px; white-space: pre-wrap; overflow-wrap: anywhere; color: #ffd7d7; overflow: auto; flex: 1; }
.tree .row { display: flex; align-items: center; gap: 6px; padding: 3px 8px; white-space: nowrap; cursor: default; }
.tree .row:hover, .tree .row.sel { background: #2c3036; }
.tree .tw { width: 12px; color: #8b9099; cursor: pointer; text-align: center; }
.tree .dot { width: 7px; height: 7px; border-radius: 2px; background: #5b8def; flex: none; }
.tree .dot.el { background: #6b7280; }
.tree .nm { font-weight: 700; color: #e5e7eb; }
.tree .nm.el { font-weight: 400; color: #9ca3af; }
.tree .hint { color: #8b9099; overflow: hidden; text-overflow: ellipsis; }
.graph { position: relative; display: grid; grid-template-columns: repeat(3, minmax(170px, 1fr)); gap: 64px; padding: 14px 16px; min-height: 100%; min-width: 640px; }
.graph svg { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
.col h4 { margin: 0 0 8px; }
.gn { position: relative; margin-bottom: 8px; padding: 6px 9px; border-radius: 4px; background: #1e2023; border: 1px solid #34373d; border-left: 3px solid #888; cursor: pointer; }
.gn:hover { border-color: #5b8def; }
.gn.sel { border-color: #5b8def; background: #232a38; }
.gn.dim { opacity: .3; }
.gn .a { font-weight: 700; color: #f3f4f6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gn .b { color: #8b9099; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-state { border-left-color: #5b8def; } .c-res { border-left-color: #a78bfa; } .c-ev { border-left-color: #4ade80; } .c-rd { border-left-color: #f59e0b; }
textarea { width: 100%; min-height: 90px; background: #1c1e21; color: #eee; border: 1px solid #3a3e45; border-radius: 4px; font: inherit; padding: 8px; }
.note { position: absolute; left: 12px; bottom: 10px; padding: 6px 10px; border-radius: 4px; background: #1f2125; border: 1px solid #34373d; color: #9ca3af; }
.win.side { left: auto; right: 0; top: 0; bottom: 0; width: var(--dock); height: auto; }
.sl { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #9b82ff; border-radius: 3px; }
/* its name, the handle to drag it by, and the button that removes it, on the page itself */
.sl .tag { position: absolute; left: -2px; top: -26px; display: flex; align-items: center; height: 24px; background: #9b82ff; color: #1b1530; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; border-radius: 3px; white-space: nowrap; pointer-events: auto; overflow: hidden; }
.sl .tag.in { top: 0; left: 0; }
.sl .grip { display: flex; align-items: center; gap: 5px; height: 100%; padding: 0 8px 0 5px; }
.sl .grip.can { cursor: grab; touch-action: none; }
.sl .grip svg, .sl .bin svg { width: 14px; height: 14px; }
.sl .grip:not(.can) svg { display: none; }
.sl .bin { display: grid; place-items: center; width: 26px; height: 100%; padding: 0; border: 0; border-left: 1px solid rgba(27,21,48,.3); background: none; color: inherit; cursor: pointer; }
.sl .bin:hover, .sl .bin:focus-visible { background: #dc2626; color: #fff; outline: none; }
/* while a part is dragged: the tools step back, a line shows where it goes, and a label at the pointer says it in words */
:host([dragging]) .bar { opacity: .12; pointer-events: none; }
/* (under the picture that goes with the mouse) */
:host([dragging]) .sl { background: rgba(155,130,255,.18); border-style: dashed; z-index: 2147483639; }
:host([dragging]) .sl .tag { display: none; }
.dl { position: fixed; z-index: 2147483646; pointer-events: none; border-radius: 3px; background: #9b82ff; box-shadow: 0 0 0 1px #fff; transition: left .16s ease-out, top .16s ease-out, width .16s ease-out, height .16s ease-out; }
@media (prefers-reduced-motion: reduce) { .dl { transition: none; } }
.dl.into { background: rgba(155,130,255,.16); box-shadow: none; outline: 2px dashed #9b82ff; outline-offset: -2px; }
.dt { position: fixed; z-index: 2147483647; pointer-events: none; max-width: 300px; padding: 5px 8px; border-radius: 4px; background: #1f2125; border: 1px solid #9b82ff; color: #f3f4f6; font: 600 11px/1.35 ui-sans-serif, system-ui, sans-serif; box-shadow: 0 6px 18px rgba(0,0,0,.35); }
.dt.bad { border-color: #ef4444; color: #fca5a5; }
.inl { position: fixed; z-index: 2147483647; display: flex; gap: 4px; padding: 4px; border-radius: 5px; background: #1f2125; border: 1px solid #9b82ff; box-shadow: 0 8px 24px rgba(0,0,0,.4); }
.inl input { min-width: 220px; padding: 5px 8px; border-radius: 4px; border: 1px solid #3a3e45; background: #2b2e33; color: #eee; font: 13px ui-sans-serif, system-ui, sans-serif; outline: none; }
/* ---- the Edit panel: the colours of the other tools, darker fields, few words; it has the right side of the window for itself (see dock) ---- */
.win.side { border-width: 0 0 0 1px; border-radius: 0; box-shadow: none; font: 13px/1.4 ui-sans-serif, system-ui, sans-serif; color-scheme: dark; }
.side .head { gap: 2px; padding: 8px 10px 6px 14px; border: 0; background: none; }
.side ::placeholder { color: #9ca1ab; opacity: 1; }
.side .muted, .side .empty { color: #a9adb6; }
.side svg { width: 16px; height: 16px; display: block; flex: none; }
.side button { font: 500 12px/1.2 ui-sans-serif, system-ui, sans-serif; color: inherit; cursor: pointer; }
.side button[disabled] { opacity: .38; cursor: default; }
.side button:focus-visible, .side select:focus-visible, .side .sw:focus-within { outline: 2px solid #9b82ff; outline-offset: 1px; }
.side .ttl { font-size: 14px; font-weight: 600; }
.tabs { container-type: inline-size; flex: none; display: flex; gap: 2px; margin: 0 12px 10px; padding: 3px; border-radius: 10px; background: #2f3238; }
.tabs button { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; gap: 5px; height: 28px; padding: 0 6px; border: 0; border-radius: 7px; background: none; color: #b6bac2; white-space: nowrap; }
.tabs button:hover { color: #f3f4f6; }
@container (max-width: 284px) { .tabs svg { display: none; } }
.tabs button[aria-selected=true] { background: #464a52; color: #f3f4f6; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.14); }
.ib { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 7px; background: none; color: #b6bac2; }
.side .ib { color: #b6bac2; }
.ib:hover:not([disabled]) { background: #33363c; color: #f3f4f6; }
.ed { flex: 1; min-height: 0; overflow: auto; padding: 14px 14px 20px; }
.ed.room { padding-bottom: 64px; }
.ed.t-insert { display: flex; flex-direction: column; overflow: hidden; padding-bottom: 0; }
.ed .nm { font: 600 15px/1.3 ui-sans-serif, system-ui, sans-serif; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.crumbs { display: flex; flex-wrap: wrap; align-items: center; margin: 2px 0 0 -4px; color: #8b9099; }
.crumbs button { padding: 2px 4px; border: 0; border-radius: 4px; background: none; color: #a9adb6; font-size: 11px; font-weight: 400; }
.crumbs button:hover { color: #f3f4f6; background: #33363c; }
.crumbs svg { width: 10px; height: 10px; transform: rotate(-90deg); }
.ed .hint { display: grid; justify-items: center; gap: 6px; padding: 56px 16px; text-align: center; color: #a9adb6; }
.ed .hint b { color: #f3f4f6; font-size: 14px; font-weight: 600; }
.ed .hint svg { width: 26px; height: 26px; margin-bottom: 6px; color: #9b82ff; }
.tools { display: flex; margin: 12px 0 2px; border: 1px solid #3f434a; border-radius: 10px; overflow: hidden; }
.tools button { flex: 1; display: grid; place-items: center; align-content: center; gap: 3px; height: 46px; padding: 0; border: 0; border-left: 1px solid #3f434a; background: none; color: #d1d5db; }
.tools span { font-size: 11px; font-weight: 400; }
.tools button:first-child { border-left: 0; }
.tools button:hover:not([disabled]) { background: #33363c; }
.tools button:focus-visible { outline-offset: -2px; border-radius: 9px; }
.tools button[data-act=remove]:hover:not([disabled]) { background: #452528; color: #fca5a5; }
.sec { margin: 0 -14px; padding: 0 14px; border-top: 1px solid #34373d; }
.sec.one { margin-top: 12px; }
.tools + .sec, .say + .sec { margin-top: 12px; }
.side .st0 { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 13px 0; border: 0; background: none; font-size: 13px; font-weight: 600; text-align: left; }
.st0 svg { width: 14px; height: 14px; color: #a9adb6; transition: transform .12s; }
.st0[aria-expanded=false] svg { transform: rotate(-90deg); }
.st0 .muted { font-weight: 400; font-size: 12px; }
.sb { padding: 0 0 14px; }
.f { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 8px 10px; align-items: center; }
.f label { color: #a9adb6; font-size: 12px; line-height: 1.25; overflow-wrap: anywhere; }
.f label.req::after { content: " *"; color: #fca5a5; }
/* a field: grey, with no border; what is inside it (a swatch, a unit) has no box of its own */
.fl, .f > input, .f > select, .f > textarea, .ed > textarea, .sb textarea, .find { width: 100%; min-width: 0; min-height: 32px; border: 1px solid transparent; border-radius: 8px; background-color: #1c1e21; color: #f3f4f6; font: 13px/1.4 ui-sans-serif, system-ui, sans-serif; outline: none; }
.f > input, .f > select { padding: 0 9px; }
.f > textarea, .ed > textarea, .sb textarea { display: block; padding: 8px 9px; resize: vertical; min-height: 64px; }
.fl:hover, .f > input:hover, .f > select:hover, .ed textarea:hover { background-color: #202226; }
.fl:focus-within, .f > input:focus, .f > select:focus, .ed textarea:focus, .find:focus-within { border-color: #9b82ff; background-color: #1c1e21; }
.fl { display: flex; align-items: center; }
.fl > input, .fl > select:not(.pre), .find input { flex: 1; width: 100%; min-width: 0; height: 30px; padding: 0 0 0 9px; border: 0; background-color: transparent; color: inherit; font: inherit; outline: none; }
.fl > select:focus-visible { outline: none; }
.side select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a9adb6' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-size: 12px; background-position: right 9px center; text-overflow: ellipsis; cursor: pointer; }
.side .f > select, .side .fl > select:not(.pre) { padding-right: 26px; }
.side .unset, .side .fl > select.unset { color: #a9adb6; }
.fl .u { color: #a9adb6; font-size: 11px; }
.fl .pre { flex: none; width: 28px; height: 30px; padding: 0; border: 0; border-radius: 8px; background-color: transparent; color: transparent; }
.fl .pre option { color: #f3f4f6; }
.sw { position: relative; flex: none; width: 20px; height: 20px; margin-left: 7px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); overflow: hidden; }
.sw.no { background: linear-gradient(135deg, #fff 46%, #dc2626 46% 54%, #fff 54%); }
.sw input { position: absolute; inset: -4px; width: 40px; height: 40px; padding: 0; border: 0; opacity: 0; cursor: pointer; }
.bound { min-height: 32px; padding: 7px 9px; border-radius: 8px; background: #35304f; color: #c4b5fd; font: 12px/1.4 ui-monospace, Menlo, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.seg { display: flex; gap: 2px; padding: 3px; border-radius: 9px; background: #1c1e21; }
.seg button { flex: 1; display: grid; place-items: center; min-width: 0; min-height: 26px; padding: 0 6px; border: 0; border-radius: 6px; background: none; color: #b6bac2; }
.seg button:hover:not([disabled]) { color: #f3f4f6; }
.seg button.on { background: #464a52; color: #f3f4f6; box-shadow: 0 1px 2px rgba(0,0,0,.16); }
.side .btn { min-height: 32px; padding: 0 12px; border: 0; border-radius: 8px; background: #33363c; color: #f3f4f6; }
.side .btn:hover:not([disabled]) { background: #3d4148; }
.btn.pri, .side .btn.pri { background: #6d5bd0; border-color: #6d5bd0; color: #fff; }
.btn.pri:hover, .side .btn.pri:hover:not([disabled]) { background: #5d4bc0; }
.btn[disabled] { opacity: .45; cursor: default; }
.side .wide { display: block; width: 100%; margin-top: 10px; }
.side .more { margin-top: 10px; padding: 4px 0; border: 0; background: none; color: #c4b5fd; }
.side .more:hover { text-decoration: underline; }
.acts { display: flex; gap: 6px; margin-top: 10px; }
.acts .btn { flex: 1; min-width: 0; padding: 7px 8px; }
.say { margin-top: 12px; padding: 9px 11px; border-radius: 9px; background: #35304f; color: #d3c8ff; font-size: 12px; }
.say.warn { background: #40351a; color: #fcd34d; }
.say .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.say .btn { flex: none; min-height: 26px; background: #464a52; }
/* what a save said: a small pill over the panel's end; a refused one is a box under it, to read */
/* what the option under the pointer does: always the same height, so nothing jumps */
.help { flex: none; height: 58px; overflow: hidden; padding: 8px 14px; border-top: 1px solid #34373d; background: #1f2125; color: #c5c9d1; font-size: 12px; line-height: 1.35; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.help ~ .foot:not(.in) { bottom: 68px; }
.say div { margin-top: 3px; }
.foot { position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 3; display: grid; justify-items: center; gap: 6px; pointer-events: none; }
.foot.in { position: static; flex: none; justify-items: stretch; max-height: 45%; overflow: auto; padding: 10px 12px 12px; border-top: 1px solid #34373d; pointer-events: auto; }
.foot .tip { max-width: 100%; padding: 7px 12px; border-radius: 12px; background: #464a52; color: #fff; font-size: 12px; line-height: 1.35; overflow-wrap: anywhere; box-shadow: 0 4px 14px rgba(0,0,0,.2); }
.foot .tip.good { background: #166534; animation: gone .3s forwards; }
.f[inert] { opacity: .5; }
@keyframes gone { to { opacity: 0; } }
.foot summary { cursor: pointer; font: 500 12px/1.4 ui-sans-serif, system-ui, sans-serif; }
.foot details[open] summary { margin-bottom: 6px; }
.foot .tip.warn { background: #40351a; color: #fcd34d; box-shadow: 0 0 0 1px #6b561f, 0 4px 14px rgba(0,0,0,.12); }
.foot .tip.bad { background: #452528; color: #fecaca; box-shadow: none; border-radius: 9px; }
.foot .tip.st.bad { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.foot .tip.st.bad .ib { width: 20px; height: 20px; color: inherit; flex: none; }
.foot .rep { white-space: pre-wrap; font: 11px/1.45 ui-monospace, Menlo, monospace; }
.th { display: grid; gap: 8px; }
.th h5 { margin: 12px 0 0; font: 600 13px/1.3 ui-sans-serif, system-ui, sans-serif; }
.hd { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 1px 8px; margin-top: 14px; }
.hd:first-child { margin-top: 0; }
.th .hd h5 { margin: 0; }
.hd span { color: #c4b5fd; font-size: 12px; }
.hd p { grid-column: 1 / -1; margin: 0; color: #a9adb6; font-size: 12px; line-height: 1.35; }
.own-c { display: grid; justify-items: start; gap: 9px; padding: 10px 12px; border-radius: 10px; background: #40351a; color: #fcd34d; font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; }
.own-d { box-sizing: border-box; padding: 10px 12px; border-radius: 10px; background: #1f3a2c; color: #bbf7d0; font-size: 12px; }
.side .own-c button { padding: 6px 11px; border: 0; border-radius: 8px; background: #fcd34d; color: #27200c; font-size: 12px; font-weight: 600; }
.side .own-c button:hover:not([disabled]) { background: #fde68a; }
.themes { display: grid; grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); gap: 8px; }
.side .pz { display: grid; justify-items: center; gap: 6px; padding: 6px 4px 7px; border: 0; border-radius: 10px; background: #33363c; color: #d1d5db; font-size: 11px; }
.side .pz:hover:not([disabled]) { background: #3d4148; }
.side .pz.on { background: #35304f; color: #d3c8ff; box-shadow: inset 0 0 0 2px #9b82ff; }
.pz > i { display: grid; place-items: center; width: calc(100% - 4px); height: 30px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
.pz > i > i { width: 14px; height: 14px; border-radius: 50%; }
.dots { display: grid; grid-template-columns: repeat(10, 24px); justify-content: space-between; row-gap: 9px; }
.dot { width: 24px; height: 24px; padding: 0; border: 0; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
.side .dot.on { outline: 2px solid #9b82ff; outline-offset: 2px; }
.side .dot.own { display: grid; place-items: center; background: #33363c; color: #b6bac2; }
.dots .sw { width: 24px; height: 24px; margin: 0; border-radius: 8px; background: conic-gradient(#ef4444, #eab308, #22c55e, #06b6d4, #6366f1, #d946ef, #ef4444); }
.dots .sw.on { outline: 2px solid #9b82ff; outline-offset: 2px; }
.pal { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.find { display: flex; align-items: center; flex: none; padding-left: 9px; color: #a9adb6; }
.find input { color: #f3f4f6; }
.pal .to { margin: 10px 0 0; font-size: 12px; color: #a9adb6; }
.pal .seg { margin-top: 8px; flex: none; }
.pal .items { flex: 1; min-height: 0; overflow: auto; margin: 8px -14px 0; padding: 0 14px 20px; border-top: 1px solid #34373d; }
.ed.room .items { padding-bottom: 64px; }
.pal h5 { margin: 14px 0 4px; color: #a9adb6; font: 600 11px/1.3 ui-sans-serif, system-ui, sans-serif; }
.pal .row { display: flex; align-items: center; margin: 0 -6px; border-radius: 8px; }
.pal .row:hover, .pal .it.open .row { background: #33363c; }
.pal .nmb { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 6px; border: 0; border-radius: 8px; background: none; text-align: left; }
.pal .nmb svg { color: #a9adb6; }
.pal .it b { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.side .plus { flex: none; margin-right: 3px; }
.side .plus:hover:not([disabled]) { background: #6d5bd0; color: #fff; }
.pal .ref { padding: 8px 2px 14px; color: #d1d5db; font-size: 12px; line-height: 1.5; }
.pal .ref h5 { margin: 12px 0 2px; color: #f3f4f6; }
.pal .ref .pr { padding: 4px 0; overflow-wrap: anywhere; }
.pal .ref .pr b { font-size: 12px; font-weight: 600; white-space: normal; }
.pal .ref .pr i { margin-left: 6px; color: #c4b5fd; font: 11px ui-monospace, Menlo, monospace; }
.pal .ref .pr div { color: #a9adb6; font-size: 11px; }
/* the edge between the page and the panel: drag it to give one of them more room */
.rz { position: fixed; z-index: 2147483647; top: 0; bottom: 0; right: calc(var(--dock) - 6px); width: 12px; cursor: col-resize; touch-action: none; outline: none; }
.rz::before { content: ""; position: absolute; left: 5px; top: 0; bottom: 0; width: 2px; background: transparent; }
.rz:hover::before, .rz:focus-visible::before, .rz.on::before { background: #9b82ff; }
.rz i { position: absolute; left: 0; top: calc(50% - 14px); display: grid; place-items: center; width: 12px; height: 28px; border: 1px solid #4b5058; border-radius: 4px; background: #33363c; color: #b6bac2; }
.rz:hover i, .rz:focus-visible i, .rz.on i { border-color: #9b82ff; color: #fff; }
.rz svg { width: 12px; height: 14px; }
@media (max-width: 700px) { .rz { display: none; } }
/* what is inside a part, and the items of a prop that is a list */
.ins { display: grid; gap: 2px; }
.side .kid, .side .lih { display: flex; align-items: center; gap: 9px; min-width: 0; height: 32px; padding: 0 8px; border: 0; border-radius: 8px; background: none; text-align: left; }
.side .kid:hover:not([disabled]) { background: #33363c; }
.kid svg { color: #a9adb6; }
.kid b { flex: none; font-weight: 500; }
.kid span, .lih span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kid span { color: #a9adb6; font-weight: 400; }
.adds { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-top: 8px; }
.side .adds button { display: grid; justify-items: center; gap: 5px; padding: 8px 2px 7px; border: 0; border-radius: 8px; background: #33363c; font-size: 11px; }
.side .adds button:hover:not([disabled]) { background: #3d4148; }
.li { grid-column: 1 / -1; display: grid; gap: 4px; min-width: 0; }
.li > label { margin-bottom: 2px; }
.lit { border-radius: 8px; background: #2f3238; min-width: 0; }
.lit.flat { background: none; }
.lir { display: flex; align-items: center; min-width: 0; }
.side .lih { flex: 1; }
.lih svg { width: 13px; height: 13px; color: #a9adb6; }
.lih[aria-expanded=false] svg { transform: rotate(-90deg); }
.lir .ib { flex: none; width: 24px; }
.lir .ib svg { width: 14px; height: 14px; }
.lir > input { flex: 1; min-width: 0; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 8px; background: #1c1e21; color: #f3f4f6; font: inherit; outline: none; }
.lir > input:focus { border-color: #9b82ff; }
.lir > textarea { flex: 1; min-width: 0; min-height: 64px; padding: 8px 9px; border: 1px solid transparent; border-radius: 8px; background: #1c1e21; color: #f3f4f6; resize: vertical; outline: none; }
.lir > textarea:focus { border-color: #9b82ff; }
.lit > .f { padding: 4px 8px 10px; }
.side .li > .btn { justify-self: start; margin-top: 2px; }
/* a phone: the panel is the lower half, the page stays in reach above it, the toolbar below */
@media (max-width: 700px) { :host([dragging]) .win { opacity: .12; pointer-events: none; }
  .win.side { left: 8px; right: 8px; top: auto; bottom: 66px; width: auto; height: 44vh; border-width: 1px; border-radius: 10px; box-shadow: 0 16px 44px rgba(0,0,0,.4); } .win.side.big { height: 80vh; } .side .hint { padding: 20px 16px; } }
.hl { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #5b8def; background: rgba(91,141,239,.12); border-radius: 3px; }
.hl span { position: absolute; left: -2px; top: -20px; padding: 2px 6px; background: #5b8def; color: #fff; font: 600 11px/1.3 ui-sans-serif, system-ui, sans-serif; border-radius: 3px; white-space: nowrap; }
table { width: 100%; border-collapse: collapse; }
td, th { text-align: left; padding: 6px 12px; border-bottom: 1px solid #2d3035; vertical-align: top; }
th { position: sticky; top: 0; background: #26282c; color: #8b9099; font-weight: 500; }
`;

const ICONS = {
  // our own drawings, one idea each
  errors: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>', // a stop sign: something did not compile
  server: '<path d="M7 20V5M3.5 8.5 7 5l3.5 3.5"/><path d="M17 4v15M13.5 15.5 17 19l3.5-3.5"/>', // a request goes up, its answer comes down
  graph: '<rect x="2" y="3" width="5" height="5" rx="1"/><rect x="2" y="16" width="5" height="5" rx="1"/><circle cx="12" cy="12" r="2.8"/><rect x="17" y="3" width="5" height="5" rx="1"/><rect x="17" y="16" width="5" height="5" rx="1"/><path d="M7 6.5l2.8 3.6M7 17.5l2.8-3.6M14.2 10.1 17 6.5M14.2 13.9 17 17.5"/>', // writes -> a state -> reads
  source: '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5"/>', // angle brackets: the page's own file
  tree: '<rect x="3" y="3.5" width="18" height="17" rx="1.5"/><rect x="7" y="8" width="10" height="4" rx="1"/><path d="M7 16h6"/>', // a component holding others
  events: '<path d="M5 3.5 18.5 10l-5.8 1.7L10 17.5 5 3.5z"/><path d="m13 12 5 5"/>', // a pointer: what the person did
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>', // a pencil: change the page
  grip: '<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke-width="3"/>', // six dots: hold here and drag
  bin: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  // the Edit panel
  design: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>', // two sliders
  insert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  theme: '<path d="M12 3.5c3.6 4.1 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.4-6.1 6-10.2z"/>', // a drop of colour
  ai: '<path d="M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9L11 4zM19 16v5M16.5 18.5h5"/>',
  undo: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.5 5.5 0 0 1 0 11h-3"/>',
  out: '<path d="M14 4H6v16h8M10 12h11M17.5 8.5 21 12l-3.5 3.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="m6 9 6 6 6-6"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  left: '<path d="M4 6h16M4 12h10M4 18h13"/>', center: '<path d="M4 6h16M7 12h10M5.5 18h13"/>', right: '<path d="M4 6h16M10 12h10M7 18h13"/>',
  // what a component is, in the list of components
  own: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9"/>', box: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
  text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>', field: '<rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M7 10.5v3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 21h4"/>', table: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 10h17M3.5 14.5h17M10 5v14"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-4.5 3 2.5 3-3 4 4"/>',
  press: '<path d="M12 17H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2"/><path d="m13 12 8 3-3.5 1.5L16 20l-3-8z"/>',
  chart: '<path d="M4 4v16h16M8 15l4-5 3 3 5-6"/>', play: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="m10.5 9 4.5 3-4.5 3V9z"/>',
  date: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>', check: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/>',
  choose: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="m13.5 11 2 2 2-2M7 12h3"/>', chat: '<path d="M4 5h16v11h-9l-4 4v-4H4V5z"/>',
  max: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
/** the AGUI mark (docs/assets/agui-mark-dark.svg): the A with its violet tick */
const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none"><defs><mask id="agui-dt-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="#fff"/><path d="M60 111 L92 140 L172 63" stroke="#000" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><path d="M27 172 L95 24 L164 172" stroke="#F4F2F7" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" mask="url(#agui-dt-cut)"/><path d="M60 111 L92 140 L172 63" stroke="#9B82FF" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function logo() { const t = document.createElement("template"); t.innerHTML = LOGO; return /** @type {Node} */ (t.content.firstChild); } // fixed markup from this file
/** @param {keyof typeof ICONS} n */
function icon(n) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
  s.innerHTML = ICONS[n]; // fixed markup from this file, never page data
  return s;
}
/** @param {string} tag @param {Record<string, any>} [attrs] @param {(Node | string | null | undefined | false)[]} [kids] */
function h(tag, attrs = {}, kids = []) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(typeof c === "string" ? document.createTextNode(c) : c);
  return el;
}
const json = (/** @type {unknown} */ v, /** @type {number} */ indent = 0) => { try { return JSON.stringify(v, null, indent) ?? String(v); } catch { return String(v); } };
const pretty = (/** @type {string} */ text) => { try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; } };
const short = (/** @type {string} */ s, n = 120) => (s.length > n ? s.slice(0, n) + "…" : s);
const clock = (/** @type {number} */ t) => new Date(t).toLocaleTimeString([], { hour12: false }) + "." + String(t % 1000).padStart(3, "0");
const age = (/** @type {number} */ ms) => (ms < 1000 ? "just now" : ms < 60000 ? Math.round(ms / 1000) + "s ago" : Math.round(ms / 60000) + "m ago");

/** @param {{ getApp: () => any, editOnly?: boolean, token?: string, reload?: () => Promise<unknown> }} o */
export function attach(o) {
  const hostEl = document.createElement("agui-devtools");
  const shadow = hostEl.attachShadow({ mode: "open" });
  const style = document.createElement("style"); style.textContent = CSS;
  shadow.append(style);
  document.documentElement.append(hostEl);

  const KEY = "agui-devtools";
  /** @type {{ open: string | null, big: boolean, hidden: boolean, side: number, form?: string }} side: the width of the Edit panel; form: how Page source shows the page */
  let ui = { open: null, big: false, hidden: false, side: 328 };
  try { Object.assign(ui, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* start closed */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ui)); } catch { /* no storage */ } };

  /** a request and its answer, as one call @type {{ t: number, kind: string, name: string, method: string, url: string, done: boolean, ok?: boolean, ms?: number, size?: number, body?: string, answer?: string, error?: string, cache?: string }[]} */
  let calls = [];
  /** @type {{ t: number, e: Record<string, any> }[]} */
  let events = [];
  /** @type {string | null} */ let errorText = null;
  /** @type {string} */ let version = "";
  /** @type {any} */ let app = null;
  let unsub = () => {};
  let selCall = -1, filter = "", editing = false, editError = "";
  /** @type {string | null} */ let selState = null;
  /** @type {number | null} */ let selNode = null;
  /** collapsed tree rows, by live node id @type {Set<number>} */
  const closed = new Set();

  // the screen editor: on when its tool is open; the page's own clicks then select parts instead
  const TOKEN = o.token || /** @type {HTMLMetaElement | null} */ (document.querySelector('meta[name="agui-edit"]'))?.content || "";
  // tab: what the panel shows; open: which sections of Design are; first: the props shown before "More" (they keep their place
  // while the part is selected); looks: the style values being saved, shown before the file has them
  // sel: the source pointer of the selected part; occ: which of the parts with that pointer (the 3rd card of a list), so the
  // outline stays on the one clicked; design: changes to a part that repeats (a component's template, a list's item) are on
  /** @type {{ nodeWhy: { at: string, why: string } | null, sel: string | null, occ: number, design: boolean, where: Record<string, any>, info: any, node: any, busy: string, msg: string, kind: string, report: string, adding: string | null, q: string, ref: string, palTop: number, tab: "design" | "insert" | "theme", open: Record<string, boolean>, more: boolean, first: { key: string, names: Set<string> } | null, looks: { at: string, page: string, k: string, v: string, done: boolean }[], wrong: { at: string, k: string, v: string, msg: string } | null, json: boolean, item: Record<string, number>, draft: string | null, saved: number, moving: boolean }} */
  const ed = { nodeWhy: null, sel: null, occ: 0, design: false, where: {}, info: null, node: null, busy: "", msg: "", kind: "", report: "", adding: null, q: "", ref: "", palTop: 0, tab: "design", open: { inside: true, content: true, text: true, layout: true, fill: true, border: true, advanced: false }, more: false, first: null, looks: [], wrong: null, json: false, item: {}, draft: null, saved: 0, moving: false };
  const DISABLED = ':disabled, [aria-disabled="true"]';
  const editing_page = () => ui.open === "edit" && !ui.hidden && !!TOKEN;

  const passThrough = h("style", {}, ['#app button:disabled, #app input:disabled, #app select:disabled, #app textarea:disabled { pointer-events: none !important; }']);
  // while the panel is open the page is that much narrower: the panel is beside it, never over it (on a phone it is the lower half).
  // solidUI's own layers over the page (a dialog, a drawer, the bar at the bottom) keep to the page too
  const docked = h("style", {}, ["@media (min-width: 701px) { html { max-width: calc(100% - var(--agui-dock)) !important; margin-right: var(--agui-dock) !important; } .fixed:is(.inset-0, .inset-x-0, .right-0) { right: var(--agui-dock) !important; } .fixed.left-1\\/2 { left: calc((100% - var(--agui-dock)) / 2) !important; } } @media (max-width: 700px) { html { padding-bottom: calc(44vh + 74px) !important; } .fixed:is(.inset-0, .inset-y-0, .bottom-0) { bottom: calc(44vh + 74px) !important; } .fixed.inset-y-0 { height: auto !important; } .fixed [role=dialog], .fixed[role=dialog]:not(.inset-0) { max-height: calc(56vh - 90px) !important; overflow: auto !important; } }"]);
  let dockedAt = "";
  // (the page keeps 320px at least)
  const SIDE = 328, sideMax = () => Math.max(280, Math.min(900, innerWidth - 320)), sideNow = () => Math.round(Math.max(280, Math.min(sideMax(), Number(ui.side) || SIDE)));
  const rz = h("div", { class: "rz", hidden: true, role: "separator", tabindex: "0", "aria-orientation": "vertical", "aria-label": "Width of the Edit panel", "aria-valuemin": "280", title: "Drag to resize (double-click: as it was)" }, [h("i", {}, [icon("grip")])]);
  const widen = (/** @type {number} */ px) => { ui.side = Math.max(280, Math.min(sideMax(), px)); dock(); placeSel(); };
  rz.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault(); rz.setPointerCapture(e.pointerId); rz.classList.add("on");
    const from = e.clientX, was = sideNow();
    const go = (/** @type {PointerEvent} */ m) => widen(was + from - m.clientX);
    const end = () => { rz.removeEventListener("pointermove", go); rz.removeEventListener("lostpointercapture", end); rz.classList.remove("on"); save(); later(); };
    rz.addEventListener("pointermove", go); rz.addEventListener("lostpointercapture", end);
  });
  rz.addEventListener("dblclick", () => { widen(SIDE); save(); later(); });
  rz.addEventListener("keydown", (e) => { const by = e.key === "ArrowLeft" ? 16 : e.key === "ArrowRight" ? -16 : 0; if (by) { e.preventDefault(); widen(sideNow() + by); save(); } });
  function dock() {
    const w = editing_page() ? `${sideNow()}px` : "";
    rz.hidden = !w; rz.setAttribute("aria-valuenow", String(sideNow())); rz.setAttribute("aria-valuemax", String(sideMax()));
    if (w === dockedAt) return;
    dockedAt = w; hostEl.style.setProperty("--dock", w);
    if (w) { docked.textContent = (docked.textContent || "").replace(/^(:root \{.*?\} )?/, `:root { --agui-dock: ${w}; } `); document.head.append(docked); } else docked.remove();
    dispatchEvent(new Event("resize")); // what measures the page itself (a chart, a carousel) does it again
  }
  const hl = h("div", { class: "hl", hidden: true }, [h("span")]);
  const slName = h("span"), slGrip = h("div", { class: "grip" }, [icon("grip"), slName]), slBin = h("button", { class: "bin", title: "Remove it from the page (Delete key)", "aria-label": "Remove", onclick: () => { if (!ed.busy) act({ op: "delete" }); } }, [icon("bin")]);
  const slTag = h("div", { class: "tag" }, [slGrip, slBin]), sl = h("div", { class: "sl", hidden: true }, [slTag]);
  const dropLine = h("div", { class: "dl", hidden: true }), dropText = h("div", { class: "dt", hidden: true });
  const bar = h("div", { class: "bar" });
  const win = h("div", { class: "win", hidden: true });
  shadow.append(hl, sl, dropLine, dropText, win, rz, bar);

  if (!o.editOnly) fetch("/__agui/status").then((r) => r.json()).then((s) => { version = s.agui || ""; draw(); }, () => {});

  /** @param {Record<string, any>} e */
  function record(e, t = Date.now()) {
    if (e.kind === "fetch") { if (!e.shared) calls.unshift({ t, kind: "resource", name: e.resource, method: "GET", url: e.url, done: false }); }
    else if (e.kind === "answer") {
      const c = calls.find((x) => x.kind === "resource" && x.url === e.url && !x.done);
      if (c) Object.assign(c, { done: true, ok: e.ok, ms: e.ms, size: e.size, answer: e.answer, error: e.error });
    } else if (e.kind === "cache") calls.unshift({ t, kind: "cache", name: e.resource, method: "GET", url: e.url, done: true, ok: true, cache: e.fresh ? "fresh in the cache: no request" : "shown from the cache, fetched again behind it" });
    else if (e.kind === "mutation") calls.unshift({ t, kind: "mutation", name: e.mutation, method: e.method, url: e.url, done: true, ok: e.ok, ms: e.ms, body: e.body, answer: e.answer, error: e.error });
    else if (e.kind === "event") events.unshift({ t, e });
    calls = calls.slice(0, 300); events = events.slice(0, 300);
  }
  function bind() {
    if (pageChanged()) draw();
    const a = o.getApp();
    if (a === app) return;
    unsub(); app = a; selNode = null; editing = false;
    unsub = a?.debug ? a.debug.on((/** @type {Record<string, any>} */ e) => { record(e); if (e.kind === "render" && (editing || editing_page())) { if (editing_page()) placeSel(); return; } later(); }) : () => {};
    if (!calls.length && a?.debug?.cache?.recent) for (const x of a.debug.cache.recent) record(x.e, x.t);
    // a change was saved and the page came back: show the node as it is now
    if (ed.sel && editing_page()) loadNode(ed.sel, true);
    draw();
  }
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  setInterval(bind, 400);
  // Esc closes the open tool (not while typing in the page)
  addEventListener("keydown", (e) => {
    const t = e.composedPath()[0];
    const typing = t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
    if (e.key === "Escape" && (press || drag)) {
      e.preventDefault(); const was = before; stopDrag();
      if (was && was.sel !== ed.sel) { select(was.sel, was.occ); ed.design = was.design; }
      return;
    }
    // (while the page is edited, wherever the focus is: a dialog opened to edit it has it, and must not close itself)
    if (e.key === "Escape" && ui.open && (editing_page() || t === document.body || shadow.contains(/** @type {Node} */ (t)))) {
      if (editing_page() && !shadow.contains(/** @type {Node} */ (t))) e.stopImmediatePropagation();
      if (inline) { closeInline(); return; }
      // a field with something typed: Esc gives its old value back, nothing is saved
      const f = fieldOn();
      if (editing_page() && f && typing_in) { f.value = f.defaultValue; typing_in = false; f.blur(); return; }
      if (editing_page() && ed.sel) { ed.sel = null; ed.node = null; ed.adding = null; draw(); return; }
      ui.open = null; editing = false; save(); draw(); return;
    }
    if (!editing_page() || typing) return;
    // the editor's keys: Delete removes the selected part, Cmd/Ctrl+Z undoes the last change
    // (not when the last thing used was a text field: a Backspace meant for the text must never remove the part)
    if ((e.key === "Delete" || e.key === "Backspace") && ed.sel) {
      if (field_last) return;
      e.preventDefault();
      if (repeats(ed.node) && !ed.design) { ed.msg = "This part repeats: removing it removes it from every copy. Press the button that changes all of them first."; ed.kind = "warn"; draw(); }
      else act({ op: "delete" });
    }
    else if (e.key.toLowerCase() === "z" && (e.metaKey || e.ctrlKey) && !e.shiftKey) { e.preventDefault(); undo(); }
  }, true);

  /** @returns {DOMRect | null} */
  function rectOf(/** @type {Node | undefined} */ el) {
    if (!el || !(el instanceof Element || el instanceof Text)) return null;
    // (a wrapper with no box of its own: the one element in it, not what that one hides, like the next slides of a carousel)
    if (el instanceof Element && el.childNodes.length === 1 && el.firstElementChild && getComputedStyle(el).display === "contents") return rectOf(el.firstElementChild);
    const range = document.createRange(); range.selectNodeContents(el);
    const r = el instanceof Element && getComputedStyle(el).display !== "contents" ? el.getBoundingClientRect() : range.getBoundingClientRect();
    return r.width || r.height ? r : null;
  }
  function highlight(/** @type {any} */ n) {
    const r = n && rectOf(n.el);
    if (!r) { hl.hidden = true; return; }
    Object.assign(hl.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    /** @type {HTMLElement} */ (hl.firstChild).textContent = n.name || "text";
    hl.hidden = false;
  }

  // ---- the windows ----
  /** @param {keyof typeof ICONS} ic @param {string} title @param {(Node | null | false)[]} extra @param {Node} body */
  function frame(ic, title, extra, body) {
    win.className = "win" + (ui.big ? " big" : ""); delete win.dataset.source;
    win.replaceChildren(
      h("div", { class: "head" }, [h("span", { class: "title" }, [icon(ic), title]), ...extra, h("span", { class: "grow" }),
        h("button", { class: "btn", title: ui.big ? "Smaller" : "Bigger", onclick: () => { ui.big = !ui.big; save(); draw(); } }, [icon("max")]),
        h("button", { class: "btn", title: "Close", onclick: () => { ui.open = null; save(); draw(); } }, [icon("close")])]),
      body);
  }
  const search = (/** @type {string} */ placeholder) => {
    const i = /** @type {HTMLInputElement} */ (h("input", { placeholder, value: filter }));
    i.addEventListener("input", () => { filter = i.value; draw(); const again = /** @type {HTMLInputElement | null} */ (shadow.querySelector(".head input")); again?.focus(); again?.setSelectionRange(filter.length, filter.length); });
    return i;
  };

  function errorsWin() {
    frame("errors", "Errors", [], errorText ? h("div", { class: "err" }, [errorText]) : h("div", { class: "empty" }, ["No errors: every page compiles."]));
  }

  function serverWin() {
    const cache = app?.debug?.cache;
    const shown = calls.filter((c) => !filter || (c.name + " " + c.url).toLowerCase().includes(filter.toLowerCase()));
    const list = h("div", { class: "list" }, shown.length ? shown.map((c, i) => h("div", { class: "item" + (i === selCall ? " sel" : ""), onclick: () => { selCall = i; draw(); } }, [
      h("div", { class: "l1" }, [h("span", { class: "m" }, [c.method]), h("span", {}, [short(c.url, 60)])]),
      h("div", { class: "l2" }, [h("span", { class: !c.done ? "mid" : c.kind === "cache" ? "mid" : c.ok ? "ok" : "no" }, [!c.done ? "on its way" : c.kind === "cache" ? "cache" : c.ok ? "ok" : "failed"]),
        `  ${c.kind} ${c.name}` + (c.ms !== undefined ? `  ${c.ms} ms` : "") + "  " + clock(c.t)]),
    ])) : [h("div", { class: "empty" }, ["No server calls yet. A resource is fetched when its page opens, a mutation when a button runs it."])]);
    const c = shown[selCall];
    const detail = h("div", { class: "detail" }, c ? [
      h("div", { class: "l1" }, [h("span", { class: "m" }, [c.method]), " ", c.url]),
      h("h4", {}, ["What"]), h("div", {}, [`${c.kind} "${c.name}"` + (c.cache ? ": " + c.cache : c.done ? (c.ok ? `: answered in ${c.ms} ms` + (c.size !== undefined ? `, ${c.size} bytes` : "") : ": failed") : ": on its way")]),
      c.kind === "mutation" && c.ok ? h("div", { class: "muted" }, ["The answers under its path are old now: those on screen were fetched again."]) : null,
      c.body ? h("h4", {}, ["Request body"]) : null, c.body ? h("pre", {}, [pretty(c.body)]) : null,
      c.error ? h("h4", {}, ["Error"]) : null, c.error ? h("pre", { class: "no" }, [c.error]) : null,
      c.answer ? h("h4", {}, ["Answer"]) : null, c.answer ? h("pre", {}, [pretty(c.answer)]) : null,
    ] : [
      h("h4", {}, [`Cache: ${cache ? cache.entries.size : 0} answer(s)`]),
      ...(cache ? [...cache.entries.entries()].map(([url, e]) => h("div", { style: "margin:6px 0" }, [h("div", {}, [url]), h("div", { class: "muted" }, [e.flight ? "loading…" : e.body === null ? "no answer" : `${e.at === 0 ? "made old by a mutation" : "answered " + age(Date.now() - e.at)}, ${e.body.length} bytes`])])) : []),
      cache && cache.entries.size ? h("button", { class: "btn", onclick: () => { cache.entries.clear(); draw(); } }, ["Empty the cache"]) : null,
      h("div", { class: "muted", style: "margin-top:14px" }, ["Select a call to see its request and answer."]),
    ]);
    frame("server", "Server calls", [search("Filter by name or URL"), calls.length ? h("button", { class: "btn", onclick: () => { calls = []; selCall = -1; draw(); } }, ["Clear"]) : null], h("div", { class: "body" }, [list, detail]));
  }

  /** what writes and reads each state: events, resources and mutations write; component props, texts and conditions read */
  function graphData() {
    const art = app?.debug?.artifact || {};
    const states = Object.keys(art.state || {});
    /** @type {{ id: string, cls: string, a: string, b: string, to: string[] }[]} */
    const writers = [];
    const targets = (/** @type {any[]} */ acts, /** @type {string[]} */ out = []) => {
      for (const a of acts || []) {
        if (typeof a?.target === "string") out.push(a.target);
        if (a?.action === "mutation.run" && art.mutations?.[a.mutation]) out.push("mutation:" + a.mutation);
        if (a?.action === "resource.refetch") out.push("resource:" + a.resource);
      }
      return out;
    };
    (art.nodes || []).forEach((/** @type {any} */ n, /** @type {number} */ i) => {
      for (const [ev, acts] of Object.entries(n.on || {})) {
        const to = targets(/** @type {any[]} */ (acts));
        if (to.length) writers.push({ id: `ev:${i}:${ev}`, cls: "c-ev", a: `${n.name || n.tag || "node"}.${ev}`, b: "event", to });
      }
    });
    const fields = (/** @type {any} */ r) => [r.into, ...Object.keys(r.fields || {}), r.loading, r.error].filter((x) => typeof x === "string");
    for (const [name, r] of Object.entries(art.resources || {})) writers.push({ id: "resource:" + name, cls: "c-res", a: name, b: "resource GET " + short(String(/** @type {any} */ (r).url), 40), to: fields(r) });
    for (const [name, m] of Object.entries(art.mutations || {})) writers.push({ id: "mutation:" + name, cls: "c-res", a: name, b: `mutation ${/** @type {any} */ (m).method} ` + short(String(/** @type {any} */ (m).url), 36), to: [...fields(m), ...targets(/** @type {any} */ (m).then)] });
    // readers, one per artifact node and what it drives (a list's copies count once)
    const tree = app?.debug?.tree?.() || [];
    /** @type {Map<number, string>} */ const nameOf = new Map();
    const walk = (/** @type {any} */ n, /** @type {string} */ owner) => { const me = n.kind === "component" ? n.name : n.kind === "element" ? owner + " <" + n.name + ">" : owner; nameOf.set(n.id, me); for (const k of n.kids) walk(k, n.kind === "component" ? n.name : owner); };
    for (const n of tree) walk(n, "page");
    /** @type {Map<string, { id: string, cls: string, a: string, b: string, from: Set<string>, n: number }>} */
    const readers = new Map();
    for (const r of app?.debug?.reads?.() || []) {
      const id = `rd:${r.src}:${r.what}`;
      const x = readers.get(id) || { id, cls: "c-rd", a: (nameOf.get(r.node) || art.nodes?.[r.src]?.name || "<" + (art.nodes?.[r.src]?.tag || "node") + ">") + (r.shown ? "" : " (hidden)"), b: r.what === "text" ? "text" : r.what === "visible" ? "shown when" : r.what === "each" ? "list of" : "prop " + r.what, from: new Set(), n: 0 };
      x.from.add(r.state); x.n++; readers.set(id, x);
    }
    return { states, writers, readers: [...readers.values()] };
  }

  function graphWin() {
    const { states, writers, readers } = graphData();
    const f = filter.toLowerCase();
    const match = (/** @type {string} */ s) => !f || s.toLowerCase().includes(f);
    // a state shows when it, or something that writes or reads it, matches the filter
    const keep = new Set(states.filter((s) => match(s) || writers.some((w) => w.to.includes(s) && match(w.a)) || readers.some((r) => r.from.has(s) && match(r.a))));
    const ws = writers.filter((w) => w.to.some((s) => keep.has(s)) || (w.to.some((s) => s.startsWith("mutation:") || s.startsWith("resource:")) && match(w.a)));
    const rs = readers.filter((r) => [...r.from].some((s) => keep.has(s)));
    const touches = (/** @type {string} */ s) => !selState || s === selState;
    const graph = h("div", { class: "graph" });
    const node = (/** @type {string} */ id, /** @type {string} */ cls, /** @type {string} */ a, /** @type {string} */ b, /** @type {boolean} */ lit, /** @type {(() => void) | undefined} */ click) =>
      h("div", { class: `gn ${cls}` + (selState && !lit ? " dim" : "") + (id === "st:" + selState ? " sel" : ""), "data-id": id, onclick: click }, [h("div", { class: "a" }, [a]), h("div", { class: "b" }, [b])]);
    const col = (/** @type {string} */ title, /** @type {Node[]} */ kids) => h("div", { class: "col" }, [h("h4", {}, [title]), ...kids]);
    const stateVal = (/** @type {string} */ s) => short(json(app.state(s)), 46);
    graph.append(
      col("Writes", ws.map((w) => node(w.id, w.cls, w.a, w.b, w.to.some(touches) && (!selState || w.to.includes(selState)), undefined))),
      col("State", [...keep].map((s) => node("st:" + s, "c-state", s, stateVal(s), true, () => { selState = selState === s ? null : s; editing = false; editError = ""; draw(); }))),
      col("Reads", rs.map((r) => node(r.id, r.cls, r.a + (r.n > 1 ? ` ×${r.n}` : ""), r.b, !selState || r.from.has(selState), undefined))),
    );
    let edges = 0;
    const scroll = h("div", { class: "scroll" }, [graph]);
    const side = selState ? h("div", { class: "detail", style: "flex:none;width:300px;border-left:1px solid #34373d" }, [
      h("div", { class: "k" }, [selState]), h("div", { class: "muted" }, [(app.debug.artifact.state[selState]?.type || "string") + " state"]),
      h("h4", {}, ["Value"]),
      editing ? h("textarea", { id: "edit" }, [json(app.state(selState), 2)]) : h("pre", { style: "cursor:text", title: "Click to change", onclick: () => { editing = true; draw(); } }, [json(app.state(selState), 2)]),
      editing ? h("div", { style: "display:flex;gap:6px;align-items:center" }, [
        h("button", { class: "btn", onclick: () => { const v = /** @type {HTMLTextAreaElement} */ (shadow.getElementById("edit")).value; const err = app.debug.setState(selState, v); editError = err || ""; if (!err) editing = false; draw(); } }, ["Set"]),
        h("button", { class: "btn", onclick: () => { editing = false; editError = ""; draw(); } }, ["Cancel"]),
      ]) : h("div", { class: "muted" }, ["Click the value to change it."]),
      editError ? h("pre", { class: "no" }, [editError]) : null,
      h("h4", {}, ["Written by"]), ...ws.filter((w) => w.to.includes(/** @type {string} */ (selState))).map((w) => h("div", {}, [w.a, h("span", { class: "muted" }, ["  " + w.b])])),
      h("h4", {}, ["Read by"]), ...rs.filter((r) => r.from.has(/** @type {string} */ (selState))).map((r) => h("div", {}, [r.a, h("span", { class: "muted" }, ["  " + r.b])])),
    ]) : null;
    const count = h("span", { class: "muted" });
    frame("graph", "Reactivity graph", [search("Filter by state, component or event"),
      h("span", { class: "pill" }, [h("i", { style: "background:#5b8def" }), "State"]), h("span", { class: "pill" }, [h("i", { style: "background:#a78bfa" }), "Server"]),
      h("span", { class: "pill" }, [h("i", { style: "background:#4ade80" }), "Events"]), h("span", { class: "pill" }, [h("i", { style: "background:#f59e0b" }), "Render"]), count],
      h("div", { class: "body" }, [states.length ? scroll : h("div", { class: "empty" }, ["This page has no state."]), side]));
    // the lines, once the boxes have their places
    requestAnimationFrame(() => {
      const box = graph.getBoundingClientRect();
      const at = (/** @type {string} */ id, /** @type {"l" | "r"} */ side) => { const el = graph.querySelector(`[data-id="${CSS_escape(id)}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return { x: (side === "l" ? r.left : r.right) - box.left, y: r.top + r.height / 2 - box.top }; };
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", String(graph.scrollWidth)); svg.setAttribute("height", String(graph.scrollHeight));
      const line = (/** @type {any} */ a, /** @type {any} */ b, /** @type {string} */ color, /** @type {boolean} */ lit) => {
        if (!a || !b) return;
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path"), mx = (a.x + b.x) / 2;
        p.setAttribute("d", `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`); p.setAttribute("fill", "none"); p.setAttribute("stroke", color);
        p.setAttribute("stroke-width", lit ? "1.6" : "1"); p.setAttribute("opacity", lit ? ".85" : ".18"); svg.append(p); edges++;
      };
      for (const w of ws) for (const s of w.to) if (keep.has(s)) line(at(w.id, "r"), at("st:" + s, "l"), w.cls === "c-ev" ? "#4ade80" : "#a78bfa", !selState || s === selState);
      for (const r of rs) for (const s of r.from) if (keep.has(s)) line(at("st:" + s, "r"), at(r.id, "l"), "#f59e0b", !selState || s === selState);
      graph.prepend(svg);
      count.textContent = `${ws.length + keep.size + rs.length} nodes / ${edges} edges`;
    });
  }

  function componentsWin() {
    const tree = app?.debug?.tree?.() || [];
    const f = filter.toLowerCase();
    let total = 0, shownCount = 0;
    /** @type {Map<number, any>} */ const byId = new Map();
    const hasMatch = (/** @type {any} */ n) => { const self = n.kind !== "text" && (n.name.toLowerCase().includes(f) || json(n.props).toLowerCase().includes(f)); return self || n.kids.some(hasMatch); };
    const rows = h("div", { class: "tree", onmouseleave: () => highlight(null) });
    const walk = (/** @type {any} */ n, /** @type {number} */ depth) => {
      if (n.kind === "text") return;
      byId.set(n.id, n); total++;
      if (f && !hasMatch(n)) return;
      shownCount++;
      const kids = n.kids.filter((/** @type {any} */ k) => k.kind !== "text");
      const isOpen = !closed.has(n.id) || !!f;
      const txt = n.kids.filter((/** @type {any} */ k) => k.kind === "text").map((/** @type {any} */ k) => String(k.text ?? "")).join("").trim();
      const hint = n.kind === "component" ? (n.props.label ?? n.props.text ?? n.props.title ?? n.props.brand ?? "") : txt;
      const comp = n.kind === "component";
      rows.append(h("div", { class: "row" + (selNode === n.id ? " sel" : ""), style: `padding-left:${8 + depth * 16}px`, onmouseenter: () => highlight(n), onclick: () => { selNode = selNode === n.id ? null : n.id; draw(); } }, [
        h("span", { class: "tw", onclick: (/** @type {Event} */ e) => { e.stopPropagation(); if (closed.has(n.id)) closed.delete(n.id); else closed.add(n.id); draw(); } }, [kids.length ? (isOpen ? "⌄" : "›") : ""]),
        h("span", { class: "dot" + (comp ? "" : " el") }),
        h("span", { class: "nm" + (comp ? "" : " el") }, [`<${n.name}>`]),
        hint !== "" ? h("span", { class: "hint" }, [short(String(hint), 70)]) : null,
      ]));
      if (isOpen) for (const k of kids) walk(k, depth + 1);
      else for (const k of kids) countAll(k);
    };
    const countAll = (/** @type {any} */ n) => { if (n.kind === "text") return; byId.set(n.id, n); total++; n.kids.forEach(countAll); };
    for (const n of tree) walk(n, 0);
    const sel = selNode !== null ? byId.get(selNode) : null;
    const all = (/** @type {boolean} */ open) => { closed.clear(); if (!open) for (const id of byId.keys()) closed.add(id); draw(); };
    frame("tree", "Components", [search("Filter by component, prop or text"), h("span", { class: "muted" }, [`${shownCount} of ${total}`]),
      h("button", { class: "btn", title: "Open all", onclick: () => all(true) }, ["Open all"]), h("button", { class: "btn", title: "Close all", onclick: () => all(false) }, ["Close all"])],
      h("div", { class: "body" }, [h("div", { class: "scroll" }, [tree.length ? rows : h("div", { class: "empty" }, ["Nothing drawn yet."])]),
        sel ? h("div", { class: "detail", style: "flex:none;width:320px;border-left:1px solid #34373d" }, [h("div", { class: "k" }, [`<${sel.name}>`]), h("div", { class: "muted" }, [sel.kind]), h("h4", {}, ["Props"]), h("pre", {}, [json(sel.props, 2)])]) : null]));
  }

  function eventsWin() {
    const shown = events.filter(({ e }) => !filter || (e.component + " " + e.event + " " + json(e.payload)).toLowerCase().includes(filter.toLowerCase()));
    frame("events", "Events", [search("Filter by component or event"), events.length ? h("button", { class: "btn", onclick: () => { events = []; draw(); } }, ["Clear"]) : null],
      shown.length ? h("div", { class: "scroll" }, [h("table", {}, [h("tr", {}, [h("th", {}, ["time"]), h("th", {}, ["component"]), h("th", {}, ["event"]), h("th", {}, ["payload"])]),
        ...shown.map(({ t, e }) => h("tr", {}, [h("td", { class: "muted" }, [clock(t)]), h("td", { class: "k" }, [e.component]), h("td", {}, [e.event]), h("td", {}, [short(json(e.payload), 300)])]))])])
        : h("div", { class: "empty" }, ["No events yet. Click, type or change something on the page."]));
  }

  // the file of the page on the screen, as it is (JSON) or in TextDSL, the short form AI agents write and read
  /** @type {{ at: string, file: string, json: string, dsl: string, why: string, error: string } | null} */
  let source = null;
  let asked = 0;
  async function loadSource() {
    const at = location.pathname, turn = ++asked;
    const r = await call({ path: at }, "/__agui/source");
    if (turn !== asked) return; // a later page or save asked again
    source = { at, file: r.file || "", json: r.json || "", dsl: r.dsl || "", why: r.why || "", error: r.ok ? "" : r.error };
    if (ui.open === "source") draw();
  }
  /** the page's file may be another one now */
  const staleSource = () => { if (ui.open === "source") loadSource(); else source = null; };
  function sourceWin() {
    if (source?.at !== location.pathname) { source = { at: location.pathname, file: "", json: "", dsl: "", why: "", error: "" }; loadSource(); }
    const s = /** @type {NonNullable<typeof source>} */ (source), form = ui.form === "dsl" ? "dsl" : "json", text = s[form];
    const tab = (/** @type {"json" | "dsl"} */ id, /** @type {string} */ name) => h("button", { class: "btn" + (form === id ? " on" : ""), role: "tab", "data-form": id, "aria-selected": form === id ? "true" : "false", tabindex: form === id ? "0" : "-1",
      onclick: () => { ui.form = id; save(); draw(); /** @type {HTMLElement | null} */ (win.querySelector(`[data-form="${id}"]`))?.focus(); } }, [name]);
    const copy = h("button", { class: "btn copy", onclick: async () => {
      let done = true;
      try { await navigator.clipboard.writeText(text); } catch { done = false; const r = document.createRange(); r.selectNodeContents(/** @type {Node} */ (win.querySelector(".src"))); getSelection()?.removeAllRanges(); getSelection()?.addRange(r); }
      copy.textContent = done ? "Copied" : "Selected: press Ctrl or Cmd + C"; setTimeout(() => { copy.textContent = "Copy"; }, 1600);
    } }, ["Copy"]);
    const tabs = h("div", { class: "forms", role: "tablist", "aria-label": "Show the page as", onkeydown: (/** @type {KeyboardEvent} */ e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); /** @type {HTMLElement | null} */ (win.querySelector(`[data-form="${form === "json" ? "dsl" : "json"}"]`))?.click(); } } }, [tab("json", "JSON"), tab("dsl", "TextDSL")]);
    const note = s.error || (form === "dsl" && s.why) || (!s.file ? "Reading the page's file…" : text.trim() ? "" : "The file is empty.");
    // the same text again: the window stays as it is, with what is selected in it
    const same = JSON.stringify([s.file, form, text, note, ui.big]);
    if (win.dataset.source === same) return;
    frame("source", "Page source", [tabs, h("span", { class: "muted file" }, [s.file]), text ? h("span", { class: "muted size" }, [`${[...text].length.toLocaleString("en")} characters`]) : null, text ? copy : null],
      note ? h("div", { class: "empty" }, [note]) : h("div", { class: "scroll", tabindex: "0", role: "tabpanel", "aria-label": form === "dsl" ? "The page in TextDSL" : "The page's JSON" }, [h("pre", { class: "src" }, [text])]));
    win.dataset.source = same;
  }

  // ---- the screen editor ----
  /** the live nodes of the page with their source pointers, and a way from a DOM node to its live node */
  function live() {
    const art = app?.debug?.artifact;
    /** @type {Map<Node, any>} */ const byEl = new Map();
    /** @type {any[]} */ const all = [];
    const walk = (/** @type {any} */ n, /** @type {any} */ parent) => {
      n.parent = parent; n.source = art?.nodes?.[n.src]?.source || "";
      all.push(n); if (n.el && !byEl.has(n.el)) byEl.set(n.el, n);
      for (const k of n.kids) walk(k, n);
    };
    for (const n of app?.debug?.tree?.() || []) walk(n, null);
    return { byEl, all };
  }
  /** the live node of a source pointer (the occ-th one: a list shows the same part once per item): the node itself, else the
   * root of a component's template */
  function findLive(/** @type {string} */ src, occ = 0) {
    const { all } = live();
    const exact = all.filter((n) => n.source === src && n.el);
    if (exact.length) return exact[occ] || exact[0];
    const roots = all.filter((n) => n.source.startsWith(src + "/~") && n.el && !n.parent?.source.startsWith(src + "/~"));
    return roots[occ] || roots[0] || null;
  }
  /** which of the parts with its source pointer a live node is */
  function occOf(/** @type {any} */ n) {
    return Math.max(0, live().all.filter((x) => x.source === n.source && x.el).findIndex((x) => x.id === n.id));
  }
  const copies = (/** @type {string} */ src) => live().all.filter((x) => x.source === src && x.el).length;
  // ---- typing in the panel ----
  /** a text field of the panel has something typed that is not saved yet; one was the last thing used */
  let typing_in = false, field_last = false, waiting = false;
  /** the mouse is down on the tools, or a list of choices is open: they are not drawn again until it is done, so the click
   *  lands on the button that was pressed (saving a field draws the panel, and the press would be lost with the old button) */
  let held = false, choosing = false;
  const flush = () => { if (waiting) { waiting = false; later(); } };
  // (a popover opened to edit it closes at any press outside it, one on the panel too: it is opened again)
  const release = () => { if (held) { held = false; flush(); if (opened.size) bringOut(); } };
  const textField = (/** @type {unknown} */ t) => (t instanceof HTMLInputElement && t.type !== "color") || t instanceof HTMLTextAreaElement;
  const fieldOn = () => { const f = shadow.activeElement; return textField(f) && f?.closest(".ed") ? /** @type {HTMLInputElement} */ (f) : null; };
  win.addEventListener("focusin", (e) => { if (textField(e.target)) field_last = true; });
  /** a dialog opened to edit it takes the focus each time the page is drawn: the field in use has it back (a few times at most) */
  let taken = 0, takenAt = 0;
  shadow.addEventListener("focusout", (ev) => {
    const e = /** @type {FocusEvent} */ (ev), f = /** @type {any} */ (e.target), to = /** @type {Node | null} */ (e.relatedTarget);
    if (!opened.size || !editing_page() || !to || to === hostEl || shadow.contains(to)) return;
    if (Date.now() - takenAt > 1000) { taken = 0; takenAt = Date.now(); }
    if (++taken > 6) return;
    const typing = typing_in, a = f.selectionStart ?? null, b = f.selectionEnd ?? null;
    queueMicrotask(() => { if (!f.isConnected) return; f.focus({ preventScroll: true }); try { if (a !== null) f.setSelectionRange(a, b); } catch { /* a number has no caret */ } if (typing && textField(f)) typing_in = true; });
  }, true);
  win.addEventListener("input", (e) => { if (textField(e.target)) typing_in = true; });
  win.addEventListener("change", (e) => { typing_in = false; if (e.target instanceof HTMLSelectElement) choosing = false; }, true);
  win.addEventListener("focusout", (e) => { typing_in = false; if (e.target instanceof HTMLSelectElement) choosing = false; flush(); });
  addEventListener("pointerdown", (e) => {
    choosing = false; held = ours(e) && editing_page(); if (held && e.composedPath()[0] instanceof HTMLSelectElement) choosing = true;
    // a text open on the page is saved before the tools do anything else
    if (held && inline && !e.composedPath().includes(inline)) saveInline?.();
  }, true);
  for (const up of ["pointerup", "pointercancel"]) addEventListener(up, () => setTimeout(release), true);
  addEventListener("blur", release);
  // (a scrollbar gives no pointerup)
  addEventListener("pointermove", (e) => { if (held && !e.buttons) release(); }, true);
  shadow.addEventListener("click", (e) => { release(); const t = /** @type {Element} */ (e.target); if (!textField(t)) field_last = !!t.closest?.(".ed") && !t.closest("button"); }, true);
  // (so Backspace after a click beside a field, or on one that is off while parts move, never removes the part)
  /** what was typed is saved (its change event), in the part it was typed for, before another part is selected */
  const commit = () => { fieldOn()?.blur(); saveInline?.(); };
  /** the item of a list the selected part shows (the 3rd product): the state, its place, its id and its value now */
  function itemOf(/** @type {any} */ a) {
    const r = a?.repeat, m = r && /^state\.([A-Za-z_$][\w$]*)$/.exec(r.of || "");
    if (!m) return null;
    // up to the part the list repeats: the last one still inside it
    let n = findLive(ed.sel || "", ed.occ);
    while (n?.parent && n.parent.source.startsWith(r.at + "/")) n = n.parent;
    if (!n) return null;
    const items = o.getApp() === app ? app?.state?.(m[1]) : null;
    if (!Array.isArray(items)) return null;
    let index = live().all.filter((x) => x.source === n.source && x.el).findIndex((x) => x.id === n.id);
    const id = n.props?.id;
    if (id !== undefined) { const j = items.findIndex((x) => x && x.id === id); if (j >= 0) index = j; }
    const value = items[index];
    if (!value || typeof value !== "object") return null;
    // which of the items just like it, and how many there are: with no id, nothing else tells them apart
    const same = items.map((_, i) => i).filter((i) => JSON.stringify(items[i]) === JSON.stringify(value)), twin = [same.indexOf(index), same.length];
    if (!ed.where[m[1]]) { ed.where[m[1]] = { checking: true }; call({ op: "item", route: route(), list: m[1], check: true }).then((w) => { ed.where[m[1]] = w; draw(); }); }
    return { list: m[1], as: r.as, index, id: value.id, value, twin, route: route(), where: ed.where[m[1]] };
  }
  /** a change shows on every copy: a part of a component's template, or a part a list repeats */
  const repeats = (/** @type {any} */ a) => !!(a && (a.templateOf || a.repeat));
  const instanceRepeats = (/** @type {any} */ a) => !!(a?.repeat && a.instance && a.instance.startsWith(a.repeat.at + "/"));
  /** where a value shown from a binding is changed: one item of the list, the component's prop on this page, or nowhere here */
  function targetOf(/** @type {any} */ b, /** @type {any} */ a, /** @type {any} */ item) {
    if (!b || typeof b !== "object" || typeof b.bind !== "string") return null;
    const path = b.bind;
    if (item?.as && path.startsWith(item.as + ".")) { const f = path.slice(item.as.length + 1); if (!f.includes(".")) return { kind: "item", field: f, value: item.value[f] }; }
    if (path.startsWith("props.") && a.instance && a.inst) {
      const k = path.slice(6), ip = a.inst.props?.[k];
      if (ip && typeof ip === "object") return targetOf(ip, a, item);
      return instanceRepeats(a) ? { kind: "shared" } : { kind: "set", at: a.instance, path: "props/" + k, value: ip };
    }
    return { kind: "state", bind: path };
  }
  const typed = (/** @type {any} */ was, /** @type {string} */ v) => typeof was === "number" && v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : typeof was === "boolean" ? v === "true" : v;
  /** a change to one item of a list (the one product) */
  const setItem = (/** @type {any} */ item, /** @type {string} */ field, /** @type {any} */ value) => act({ op: "item", list: item.list, index: item.index, id: item.id ?? null, route: item.route, was: item.value, twin: item.twin, field, value });
  /** What is under the pointer. A disabled control takes no clicks (the browser, or its own pointer-events: none, gives them to
   *  what is behind it, or to nobody): it is found by its place, so it can be selected too */
  function under(/** @type {MouseEvent} */ e) {
    const t = e.target;
    if (!(t instanceof Element)) return t;
    const at = [...t.querySelectorAll(DISABLED)].filter((x) => { const r = x.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    return at.pop() || t;
  }
  /** the live node under a DOM node of the page */
  function nodeAt(/** @type {EventTarget | null} */ t) {
    const { byEl } = live();
    for (let el = /** @type {Node | null} */ (t); el; el = el.parentNode) { const n = byEl.get(el); if (n && n.kind !== "text") return n; }
    return null;
  }
  const OVER = ["Modal", "Drawer", "BottomSheet"];
  /** a part of the page as it was compiled and the ones around it, the nearest first; also the ones that do not show now
   *  @param {string | null} at @returns {any[]} */
  function around(at) {
    const all = app?.debug?.artifact?.nodes || [], out = [];
    let i = at ? all.findIndex((/** @type {any} */ n) => n.source === at) : -1;
    if (i < 0 && at) i = all.findIndex((/** @type {any} */ n) => n.source?.startsWith(at + "/~"));
    for (; i >= 0 && all[i]; i = all[i].parent ?? -1) out.push(all[i]);
    return out;
  }
  /** what was opened to show the part selected in it, and how it is closed again @type {Map<unknown, () => void>} */
  const opened = new Map();
  let letting = false;
  /** @type {string | null} */ let scrollTo_ = null;
  /** the selected part is inside something closed (an accordion, a popover, a dialog a state opens): it is opened on the page
   *  while it is selected. Nothing is saved */
  function bringOut() {
    // (the page is being drawn again: when the new one is there)
    if (o.getApp() !== app) return;
    const up = editing_page() && ed.sel ? around(ed.sel) : [], want = new Set(), el = up.length ? findLive(ed.sel || "", ed.occ)?.el : null;
    // chosen by its name in the panel: the page goes to it
    if (scrollTo_ && up.length && scrollTo_ === ed.sel) {
      const at = up.map((n) => rectOf(findLive(n.source)?.el)).find((r) => r), d = !at ? 0 : at.top < 40 ? at.top - 80 : at.top > innerHeight - 80 ? at.top - innerHeight / 3 : 0;
      if (d) scrollBy({ top: d, behavior: "instant" });
      scrollTo_ = null;
    }
    for (const n of up) {
      const st = OVER.includes(n.name) && /^state\.([A-Za-z_$][\w$]*)$/.exec(n.props?.open?.bind || "")?.[1];
      if (st) {
        const now = app?.state?.(st);
        if (now === false || opened.has(st)) want.add(st);
        if (now === false) { opened.set(st, () => { if (app?.state?.(st) === true) app.debug.setState(st, "false"); }); app.debug.setState(st, "true"); }
      } else if (n.name === "Popover") {
        const key = "popover " + n.source, press = () => /** @type {HTMLElement | null} */ (findLive(n.source)?.el?.querySelector?.("button[aria-expanded]"));
        want.add(key);
        const tap = (/** @type {string} */ is) => { const b = press(); if (b?.getAttribute("aria-expanded") !== is) return; letting = true; try { b.click(); } finally { letting = false; } };
        opened.set(key, () => tap("true")); tap("false");
      }
    }
    const own = up[0]?.name === "Accordion" && el instanceof Element ? el.querySelector("details") : null;
    const unfold = (/** @type {HTMLDetailsElement} */ d) => { if (!d.open) { d.open = true; opened.set(d, () => { d.open = false; }); } want.add(d); };
    if (own) unfold(own);
    for (let d = (el instanceof Element ? el : el?.parentElement)?.closest("details"); d; d = d.parentElement?.closest("details")) unfold(d);
    for (const [k, close] of [...opened]) if (!want.has(k)) { opened.delete(k); close(); }
  }
  const label = (/** @type {any} */ n) => n.source.endsWith("/~Box") ? "Box" : n.name || "text";
  function placeSel() {
    const n = ed.sel ? findLive(ed.sel, ed.occ) : null;
    const r = n && rectOf(n.el);
    if (!r || !editing_page()) { sl.hidden = true; return; }
    Object.assign(sl.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    slName.textContent = ed.node?.node ? (ed.node.node.name || ed.node.node.tag || ed.node.node.kind) : label(n);
    // above the part, inside it where there is no room above
    slTag.classList.toggle("in", r.top < 28);
    // (and in view while a tall part is scrolled past the top, or a wide one past the left)
    slTag.style.top = r.top < 28 ? Math.max(0, Math.min(-r.top, r.height - 28)) + "px" : ""; slTag.style.left = r.left < 0 ? Math.min(-r.left, Math.max(0, r.width - 80)) + "px" : "";
    const can = !!ed.node?.inList, own = !repeats(ed.node) || ed.design;
    // (a part of a component on the page: the component is dragged)
    // not for one item of a list, nor for a part of the layout
    const moves = own ? can : !(ed.node?.instance ? instanceRepeats(ed.node) : ed.node?.repeat) && !/^\/root($|\/~)/.test(ed.node?.instance || "/root");
    slGrip.classList.toggle("can", moves); slGrip.title = moves ? "Hold and drag it to another place" : "";
    slBin.hidden = !(can && own);
    sl.hidden = false;
  }
  addEventListener("scroll", () => { if (editing_page()) placeSel(); }, true);
  addEventListener("resize", () => { if (editing_page()) { dock(); placeSel(); } });
  // (a picture that came later makes its part taller; its load event does not reach the window)
  document.addEventListener("load", (e) => { if (e.target instanceof Element && editing_page()) placeSel(); }, true);

  async function call(/** @type {Record<string, any>} */ body, path = "/__agui/edit") {
    try {
      const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json", "x-agui-edit": TOKEN }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
      if (r.status === 403 && !o.editOnly) return { ok: false, error: "agui dev was started again after this page was opened: reload the page" };
      return await r.json();
    } catch (e) { return { ok: false, error: "the dev server did not answer: " + String(e) }; }
  }
  const route = () => location.pathname.replace(/\/+$/, "") || "/";
  async function loadInfo() { if (!ed.info) { ed.info = await call({}, "/__agui/editor"); draw(); } }
  /** the project's files may have changed by hand: the Theme tab shows them as they are now */
  const readTheme = () => inTurn(async () => {
    if (!ed.info || ed.tab !== "theme") return;
    const a = await call({}, "/__agui/editor");
    if (!a.ok || !ed.info || json([a.own, a.theme]) === json([ed.info.own, ed.info.theme])) return;
    pageMode ||= themeNow().mode || "dark";
    ed.info.own = a.own; ed.info.theme = a.theme; draw();
  });
  /** the values being saved, and those saved that the part shown was read without @type {{ at: string, page: string, path: string, value: any, done: boolean }[]} */
  let given = [];
  /** a copy with one value changed, at its path (slides/2/title); null takes it out @returns {any} */
  function setIn(/** @type {any} */ v, /** @type {string[]} */ [k, ...rest], /** @type {any} */ x) {
    /** @type {any} */ const out = Array.isArray(v) ? [...v] : { ...v };
    if (rest.length) out[k] = setIn(out[k] ?? {}, rest, x); else if (x === null) delete out[k]; else out[k] = x;
    return out;
  }
  /** a part with them in it: a field drawn again shows what was given, not what it was before */
  function withGiven(/** @type {any} */ n, /** @type {string | null} */ at) {
    for (const x of given) {
      if (x.at !== at || x.page !== route()) continue;
      if (x.path === "value") n = { ...n, value: x.value };
      else if (x.path.startsWith("props/")) n = { ...n, props: setIn(n.props || {}, x.path.slice(6).split("/"), x.value) };
    }
    return n;
  }
  async function loadNode(/** @type {string} */ src, quiet = false) {
    const known = ed.looks.filter((x) => x.done && x.at === src), seen = given.filter((x) => x.done), a = await call({ op: "node", route: route(), at: src });
    // a part of a component's template: the component on the page too, whose props the template shows ({"bind": "props.title"})
    if (a.ok && a.instance) { const i = await call({ op: "node", route: route(), at: a.instance }); if (i.ok) a.inst = i.node; }
    if (ed.sel !== src) return;
    if (a.ok) { ed.node = a; ed.sel = a.at; ed.looks = ed.looks.filter((x) => !known.includes(x)); given = given.filter((x) => !seen.includes(x)); } else if (quiet) { ed.node = null; ed.sel = null; } else { ed.node = null; ed.msg = a.error; ed.kind = "bad"; ed.nodeWhy = { at: src, why: a.error }; }
    draw(); placeSel();
  }
  function select(/** @type {string | null} */ src, occ = 0) {
    helpText = "";
    pageChanged(); commit();
    hl.hidden = true; field_last = false;
    ed.sel = src; ed.occ = occ; ed.design = false; ed.node = null; ed.adding = null; ed.more = ed.json = false; ed.item = {}; ed.first = null; ed.draft = null; ed.msg = ""; ed.report = "";
    if (src) loadNode(src);
    draw(); placeSel();
  }
  // every change waits for the ones before it, so each is saved, in the order they were given, and none is built on an old file
  /** @type {Promise<unknown>} */ let turn = Promise.resolve();
  let queued_n = 0, moves = 0;
  /** every change that moved parts: the part it was about, where that is now (null: not known), and, when only what is inside
   *  one part changed, that part @type {{ from: string | null, to: string | null, only?: string }[]} */
  const shifts = [];
  /** how many of them the fields of the panel know (as it was last drawn): a field being typed in is not drawn again */
  let drawn = 0;
  /** where a part named before those changes is now; null: it cannot be told @param {string} at @param {number} since */
  function follow(at, since) {
    for (const x of shifts.slice(since)) {
      if (x.only && !at.startsWith(x.only + "/")) continue;
      if (x.from !== at || !x.to) return null;
      at = x.to;
    }
    return at;
  }
  /** while parts are moved, and in agui dev a moment after the answer, a part of the page still has the place it had before */
  let shiftedAt = 0, shiftedApp = /** @type {any} */ (null);
  function shift(/** @type {{ from: string | null, to: string | null, only?: string }} */ x) { shifts.push(x); shiftedAt = Date.now(); shiftedApp = o.getApp(); }
  const pageOld = () => moves > 0 || (!!ed.busy && ed.moving) || (!o.reload && Date.now() - shiftedAt < 800 && o.getApp() === shiftedApp);
  /** what was clicked on the page, when the page is up to date: the same part, wherever it is by then (what has its place now
   *  may be another one). When it cannot be told, nothing is selected @param {MouseEvent} e @param {(el: EventTarget | null) => void} go */
  async function whenFresh(e, go) {
    bind();
    const el = under(e);
    if (!pageOld()) { go(el); return; }
    const html = /** @type {Element | null} */ (nodeAt(el)?.el instanceof Element ? nodeAt(el).el : null)?.outerHTML, on = route();
    const alike = () => [...live().byEl.keys()].filter((x) => x instanceof Element && x.isConnected && x.outerHTML === html);
    // (one of two just alike cannot be told from the other afterwards)
    const one = alike().length === 1;
    // (nothing is selected meanwhile: a Delete pressed now is not for the part before)
    if (ed.sel) select(null);
    while (pageOld()) await new Promise((r) => setTimeout(r, 20));
    bind();
    if (!editing_page() || route() !== on || !html) return;
    const same = alike();
    if (one && same.length === 1) { go(same[0]); return; }
    select(null); ed.msg = "The page was changing: click the part again."; ed.kind = "warn"; draw();
  }
  /** a value that was refused while others waited: they do not hide it @type {{ msg: string, report: string, kind: string } | null} */
  let refused = null;
  /** @template T @param {() => Promise<T>} go @returns {Promise<T>} */
  function inTurn(go) {
    queued_n++;
    const mine = turn.then(go).finally(() => { if (!--queued_n) refused = null; });
    turn = mine.catch(() => {});
    return mine;
  }
  const saved = () => turn;
  /** the page as it is now (only `agui start --edit`: agui dev shows it by itself) @param {any} a the answer to the change @returns {Promise<string>} what to add to the message */
  async function showPage(a) {
    if (!o.reload) return "";
    if (a.notBuilt) return ` But the site could not be built again, so visitors do not see it yet: ${String(a.notBuilt).split("\n")[0]}`;
    try { await o.reload(); bind(); return ""; } catch { return " Reload the page to see it."; }
  }
  /** another page is open: a pointer of the page before names a different part here, so nothing is selected @returns {boolean} */
  let onPage = route();
  function pageChanged() {
    if (route() === onPage) return false;
    onPage = route();
    // what was typed is saved first: in its own part, on the page that was left (every field knows both)
    commit(); typing_in = choosing = false; closeInline(); stopDrag();
    ed.sel = ed.node = ed.adding = ed.draft = ed.first = null; ed.design = ed.json = ed.more = false; ed.msg = ed.report = ""; ed.where = {};
    hl.hidden = sl.hidden = true;
    return true;
  }
  /** what is selected, kept with a change that moves, adds or removes parts: undoing it selects this again */
  const selNow = () => ({ route: route(), at: ed.sel, occ: ed.occ, design: ed.design });
  /** a change: sent, checked by the compiler, written; the page comes back with it (live reload). A value that depends on the
   *  ones before it is a function, called when it is its turn @returns {Promise<boolean>} saved or not */
  async function act(/** @type {Record<string, any>} */ body, /** @type {string} */ doing = "Saving…", /** @type {Parameters<typeof glide>[0]} */ held = null) {
    const value = body.op === "set" || body.op === "item", from = ed.sel, sel = selNow();
    // a value of a page that was left is saved there (body.route); anything else is about a part that is not here any more
    const on = body.route || route();
    if (pageChanged() && !body.route) { draw(); return false; }
    // (a value is for the part its field was drawn for, or its text was opened on)
    const { since = value && body.at ? drawn : shifts.length, ...rest } = body; body = rest;
    if (value) {
      const { show = body.value, ...plain } = body; body = plain;
      const x = body.op === "set" && body.at && typeof show !== "function" ? { at: body.at, page: on, path: String(body.path), value: show, done: false } : null;
      if (x) given.push(x);
      return inTurn(() => send(body, doing, true, from, sel, on, since, x));
    }
    // (a second press while parts are being moved meant the same one)
    if (moves) return false;
    moves++;
    return inTurn(() => { land = glide(held); return send(body, doing, false, from, sel, on, since); }).finally(() => { moves--; land = null; });
  }
  /** says to the parts that wait to move (see glide) how the change went @type {ReturnType<typeof glide> | null} */
  let land = null;
  async function send(/** @type {Record<string, any>} */ body, /** @type {string} */ doing, /** @type {boolean} */ value, /** @type {string | null} */ from, /** @type {any} */ sel, /** @type {string} */ on, /** @type {number} */ since, /** @type {{ at: string, done: boolean } | null} */ x = null) {
    const ok = await sent(body, doing, value, from, sel, on, since, x);
    if (!ok && x) { given = given.filter((y) => y !== x); draw(); }
    return ok;
  }
  async function sent(/** @type {Record<string, any>} */ body, /** @type {string} */ doing, /** @type {boolean} */ value, /** @type {string | null} */ from, /** @type {any} */ sel, /** @type {string} */ on, /** @type {number} */ since, /** @type {{ at: string, done: boolean } | null} */ x) {
    if (!body.route && on !== route()) return false;
    // parts were moved while this waited: the part it is for is followed, or it says so (never given to the part there now)
    const target = body.op === "item" ? null : body.at ?? from;
    if (target && target !== "/root") {
      const to = follow(target, since);
      if (!to) {
        ed.msg = "The page changed before this was saved: please do it again."; ed.kind = "warn"; ed.report = "";
        if (queued_n > 1) refused = { msg: ed.msg, report: "", kind: "warn" };
        draw(); return false;
      }
      if (to !== target) body = { ...body, at: to };
    }
    ed.moving = !value; ed.busy = doing; ed.msg = ""; ed.report = "";
    // not at once: this runs inside a field's change event, before the next field has the focus
    later();
    /** @type {any} */ let a, more = "";
    try {
      if (typeof body.value === "function") body = { ...body, value: await body.value(body.at) };
      if (typeof body.node === "function") body = { ...body, node: await body.node(body.at) };
      a = await call({ route: on, at: from, ...(value ? {} : { sel }), ...body });
    } catch (e) { a = { ok: false, error: e instanceof Error ? e.message : String(e) }; }
    if (!value) land?.(!!a.ok, a.at, body.op === "insert" || body.op === "duplicate");
    if (a.ok) more = await showPage(a);
    // (together with the part selected below: what is drawn before this still has the old places)
    if (a.ok && !value) {
      const at = body.at ?? from;
      shift({ from: at, to: ["move", "place", "replace"].includes(body.op) ? a.at : body.op === "duplicate" || (body.op === "insert" && body.where !== "before") ? at : null });
    }
    ed.busy = "";
    // (it may have moved: shown where it is now, till it is read again)
    if (a.ok && x) { x.done = true; x.at = body.at; }
    if (a.ok) {
      ed.saved++; if (!value) ed.adding = null; ed.json = false; ed.draft = null;
      // the new part is shown, to fill it in
      if (body.op === "insert" && ed.tab === "insert") ed.tab = "design";
      ed.msg = `Saved in ${a.file}.${more}`; ed.kind = a.notBuilt ? "warn" : "good";
      // the panel keeps showing the part until it is read again (no flash): the same part for a change made elsewhere (an
      // item of a list, the component's prop on the page), else the part where it is now (moved, added)
      // (or another part was selected while it was saved)
      const keep = body.op === "item" || from !== ed.sel || (body.at && body.at !== ed.sel && body.op !== "insert");
      // removed: nothing is selected, so pressing Delete once more does not take the part around it too
      if (pageChanged() || route() !== on) { /* another page is open now */ }
      else if (body.op === "delete") { const m = ed.msg; select(null); ed.msg = `${m} Undo brings the part back.`; }
      else if (keep) setTimeout(() => ed.sel && loadNode(ed.sel, true), 500);
      else if (a.at) { if (a.at !== ed.sel) { ed.sel = a.at; ed.adding = null; } loadNode(a.at, true); }
      else if (a.at === undefined) setTimeout(() => ed.sel && loadNode(ed.sel, true), 500);
      else select(null);
      if (refused) { ed.msg = refused.msg; ed.report = refused.report; ed.kind = refused.kind; }
    } else {
      failed(a);
      if (queued_n > 1 && ed.kind === "bad") refused = { msg: ed.msg, report: ed.report, kind: ed.kind };
    }
    draw();
    return !!a.ok;
  }
  /** a change that was refused: the first reason in the message itself: it stays in view, the whole report may not */
  function failed(/** @type {any} */ a) {
    const why = /error\[\w+\]: (.*)/.exec(a.report || ""), hint = /did you mean [^\n]*/i.exec(a.report || "")?.[0];
    ed.msg = (a.error || "refused") + (why ? ": " + why[1] : "") + (hint && !why?.[1].includes(hint) ? ". " + hint[0].toUpperCase() + hint.slice(1) : ""); ed.report = a.report || "";
    // (nothing is wrong: it is the first or the last one)
    ed.kind = /already at that end/.test(ed.msg) ? "warn" : "bad"; if (ed.kind === "warn") ed.msg = "It is already at that end.";
  }
  const undo = () => inTurn(async () => {
    pageChanged();
    noteDone = 0; ed.busy = "Undoing…"; ed.moving = true; draw();
    const back = glide(), a = await call({ op: "undo" });
    back(!!a.ok);
    const more = a.ok ? await showPage(a) : "";
    if (a.ok && a.sel) shift({ from: null, to: null });
    if (a.ok && a.page) showTheme(a);
    if (a.ok && ed.info && "own" in a) ed.info.own = a.own;
    // (a value given next is for the part as the file has it now)
    if (a.ok && !a.sel && ed.sel) await loadNode(ed.sel, true);
    ed.busy = ""; ed.msg = a.ok ? `Undone in ${a.file}.${more}` : a.error; ed.kind = a.notBuilt ? "warn" : a.ok ? "good" : "bad"; ed.report = "";
    if (a.ok && a.sel) {
      // parts were moved, added or removed: what was selected before that change is selected again, not what has its place now
      const [m, k] = [ed.msg, ed.kind], here = a.sel.route === route() && a.sel.at;
      select(here || null, here ? a.sel.occ : 0); ed.design = !!(here && a.sel.design); ed.msg = m; ed.kind = k;
    }
    else if (a.ok && ed.sel) setTimeout(() => ed.sel && loadNode(ed.sel, true), 600);
    draw();
  });

  // the page's own clicks select instead while the editor is on (the tools themselves still work)
  const ours = (/** @type {Event} */ e) => e.composedPath().includes(hostEl);
  // (before the listeners below, which stop the page's events: a dragged part is let go)
  addEventListener("pointerdown", () => { lost = ""; }, true); // (the person went on: the focus is not brought back)
  addEventListener("pointerup", () => { press = null; if (drag) drop(); }, true);
  for (const type of ["click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointerup", "submit", "auxclick"]) {
    addEventListener(type, (e) => {
      if (!editing_page() || ours(e) || letting) return;
      e.preventDefault(); e.stopImmediatePropagation();
      // (a finger scrolls the page: there the handle of the selected part drags)
      if (type === "pointerdown") { const p = /** @type {PointerEvent} */ (e); if (!pageOld() && p.button === 0 && p.pointerType !== "touch") hold(p, nodeAt(under(p))); }
      if (type === "pointerdown") swallow = false;
      if (type === "click" && swallow) { swallow = false; return; }
      if (type === "click") whenFresh(/** @type {MouseEvent} */ (e), (el) => { const n = nodeAt(el); if (n) { if (ed.tab === "theme") ed.tab = "design"; select(n.source, occOf(n)); } });
      if (type === "dblclick") whenFresh(/** @type {MouseEvent} */ (e), inlineEdit);
    }, true);
  }
  addEventListener("mousemove", (e) => {
    if (!editing_page()) return;
    if (ours(e) || drag) { hl.hidden = true; return; }
    const n = nodeAt(under(e));
    // the selected part has its own outline
    if (!n || (ed.sel && findLive(ed.sel, ed.occ)?.el === n.el)) { hl.hidden = true; return; }
    highlight({ ...n, name: label(n) });
  }, true);

  // ---- moving smoothly: the page is drawn again after a change, and each part goes from its old place to the new one ----
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, EASE = "cubic-bezier(.2, .8, .2, 1)";
  /** the element whose box is seen (a wrapper with "display: contents" has none; its one element has) @returns {HTMLElement | null} */
  const boxOf = (/** @type {any} */ el) => { if (el instanceof Text && el.parentNode?.childNodes.length === 1) el = el.parentNode; while (el instanceof Element && getComputedStyle(el).display === "contents") el = el.childNodes.length === 1 ? el.firstElementChild : null; return el instanceof HTMLElement ? el : null; };
  /** the same part looks the same before and after (the ids a component gives itself are new each time) */
  const lookOf = (/** @type {Element} */ el) => el.outerHTML.replace(/ (id|for|name|aria-[a-z]+)="[^"]*"/g, "");
  /** the page, and what is open beside it (a dialog is no part of #app) @returns {[Element[], Element[]]} */
  const places = () => { const app = document.getElementById("app"); return [app ? [app] : [], [...document.body.children].filter((el) => el !== app && !el.matches("script, style, [data-agui-lift]"))]; };
  /** the parts in these that are near the window @returns {{ el: HTMLElement, box: HTMLElement | null, r: DOMRect | null }[]} */
  function partsIn(/** @type {Iterable<Element>} */ ups, /** @type {{ n: number }} */ left) {
    const all = [];
    for (const up of ups) for (const el of up.children) {
      if (!(el instanceof HTMLElement) || --left.n < 0) continue;
      const box = boxOf(el), r = box && box.getBoundingClientRect();
      if (!r || (r.bottom >= -innerHeight && r.top <= innerHeight * 2)) all.push({ el, box, r });
    }
    return all;
  }
  /** which part was which, of parts that look the same: in their order, and when there are more now or fewer, the way that moves
   *  them least (one that was made the same as the others does not come from the place of another)
   *  @template {{ r: DOMRect }} A @template {{ r: DOMRect }} B @param {A[]} old @param {B[]} now @param {number} dy @returns {[A, B][]} */
  function pairs(old, now, dy) {
    const n = old.length, m = now.length;
    if (n === m || !n || !m || n * m > 40000) return old.slice(0, m).map((x, i) => [x, now[i]]);
    if (n > m) return pairs(now, old, -dy).map(([x, y]) => [y, x]);
    // cost[i][j]: the first i old ones, placed among the first j
    const far = (/** @type {number} */ i, /** @type {number} */ j) => Math.hypot(old[i].r.left - now[j].r.left, old[i].r.top - dy - now[j].r.top);
    const cost = [new Array(m + 1).fill(0)];
    for (let i = 1; i <= n; i++) { cost.push(new Array(m + 1).fill(Infinity)); for (let j = i; j <= m; j++) cost[i][j] = Math.min(cost[i][j - 1], cost[i - 1][j - 1] + far(i - 1, j - 1)); }
    /** @type {[A, B][]} */ const out = [];
    for (let i = n, j = m; i; j--) if (cost[i][j] !== cost[i][j - 1]) out.push([old[--i], now[j - 1]]);
    return out;
  }
  /** a part before the change, and the part it was in (kept here: when the page is drawn again it is taken apart)
   *  @typedef {{ r: DOMRect, up: Old | null }} Old */
  let gliding = 0;
  /** where every part is now. The answer is called with what happened (saved or not, the part that is new or was moved): when the
   *  page is there again, all go to their places. `from` is the picture of a dragged part: it lands from there */
  function glide(/** @type {{ el: Element | null, rect: () => { left: number, top: number, s: number }, done: () => void } | null} */ from = null) {
    if (!from && (calm() || !editing_page())) return () => {};
    const app0 = o.getApp(), scroll = scrollY, turn = ++gliding, on = route();
    const held = from && boxOf(from.el);
    /** the parts of the page, and of what is open beside it */
    const was = places().map((ups) => {
      /** @type {Map<string, Old[]>} */ const all = new Map(), left = { n: 3000 };
      const walk = (/** @type {Element[]} */ ups, /** @type {Old | null} */ up = null) => { for (const { el, box, r } of partsIn(ups, left)) {
        if (held && box === held) continue;
        let me = up;
        if (r && (r.width || r.height)) { const k = lookOf(el), same = all.get(k); me = { r, up }; if (same) same.push(me); else all.set(k, [me]); }
        // (a wrapper with no box: what is in it)
        walk([el], me);
      } };
      walk(ups); return all;
    });
    const seenIn = (/** @type {Element[]} */ ups) => partsIn(ups, { n: 3000 }).filter((x) => x.r && (x.r.width || x.r.height)).length, open = seenIn(places()[1]);
    /** @type {{ ok: boolean, at: string | null, fresh: boolean } | null} */ let said = null;
    // as long as a change may take (see call); once it is saved the page is there soon, or it does not come
    let until = performance.now() + 35000, shown = 0;
    const landed = () => { from?.done(); from = null; };
    /** the parts in one of the two places go from where they were to where they are */
    const go = (/** @type {Element[]} */ ups, /** @type {Map<string, Old[]>} */ before) => {
      // a dialog that is just opening: the places its parts will have when it is open (it is put back before anything is drawn)
      const opening = document.getAnimations().flatMap((a) => {
        const on = a.effect instanceof KeyframeEffect ? a.effect.target : null, end = a.playbackRate < 0 ? 0 : a.effect?.getComputedTiming().endTime, now = a.currentTime;
        return a.playState === "running" && on && ups.some((u) => u.contains(on)) && typeof end === "number" && isFinite(end) && now !== null ? [{ a, end, now }] : [];
      });
      for (const { a, end } of opening) a.currentTime = end;
      const own = said?.at ? boxOf(findLive(said.at)?.el) : null, dy = scrollY - scroll, left = { n: 3000 };
      /** @type {[HTMLElement, Keyframe[], CompositeOperation][]} */ const moves = [];
      // the biggest first, whole: what was in a part that is found again is not taken for a part of another that looks the same
      /** @type {Map<number, Map<string, { el: HTMLElement, box: HTMLElement, r: DOMRect }[]>>} */ const todo = new Map();
      /** @type {Set<Old>} */ const found = new Set();
      const free = (/** @type {Old | null} */ x) => { for (; x; x = x.up) if (found.has(x)) return false; return true; };
      const add = (/** @type {Element[]} */ ups) => { for (const { el, box, r } of partsIn(ups, left)) {
        if (!box || !r || !(r.width || r.height)) add([el]);
        else if (box === own && (from || said?.fresh)) {
          if (from) { const g = from.rect(); moves.push([box, [{ translate: `${g.left - r.left - r.width * (1 - g.s) / 2}px ${g.top - r.top - r.height * (1 - g.s) / 2}px`, scale: g.s }, { translate: "0px 0px", scale: 1 }], "add"]); landed(); }
          else moves.push([box, [{ scale: .96 }, { scale: 1 }], "add"], [box, [{ opacity: 0, offset: 0 }], "replace"]);
        } else {
          const k = lookOf(el), size = todo.get(k.length) || new Map(), same = size.get(k);
          if (same) same.push({ el, box, r }); else size.set(k, [{ el, box, r }]);
          todo.set(k.length, size);
        }
      } };
      add(ups);
      while (todo.size) {
        let most = 0; for (const n of todo.keys()) if (n > most) most = n;
        const size = /** @type {NonNullable<ReturnType<typeof todo.get>>} */ (todo.get(most)); todo.delete(most);
        for (const [k, now] of size) {
          now.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1);
          const same = new Set(now);
          for (const [old, x] of pairs((before.get(k) || []).filter(free), now, dy)) {
            found.add(old); same.delete(x);
            const dx = old.r.left - x.r.left, up = old.r.top - dy - x.r.top;
            if (Math.abs(dx) > .5 || Math.abs(up) > .5) moves.push([x.box, [{ translate: `${dx}px ${up}px` }, { translate: "0px 0px" }], "add"]);
          }
          // (one that is new or was changed: what is in it)
          add([...same].map((x) => x.el));
        }
      }
      for (const { a, now } of opening) a.currentTime = now;
      // (measured first, all of them, then moved. Added to a move the part has of its own)
      for (const [box, frames, composite] of moves) box.animate(frames, { duration: 260, easing: EASE, composite });
      follow_sel(600);
    };
    const look = () => {
      if (turn !== gliding || (said && !said.ok) || performance.now() > until || route() !== on || !editing_page()) { if (!said || said.ok) landed(); return; }
      const now = o.getApp();
      if (!now || now === app0) { requestAnimationFrame(look); return; }
      if (calm()) { landed(); follow_sel(600); return; }
      const [page, beside] = places();
      if (!shown) { shown = performance.now(); bind(); go(page, was[0]); }
      // a dialog that was open is opened again a moment after the page is there
      if (was[1].size) {
        // (a message in a corner of the page is there too: it is not the dialog)
        bind(); const own = said?.at ? boxOf(findLive(said.at)?.el) : null;
        if (seenIn(beside) >= open || (own && beside.some((el) => el.contains(own)))) go(beside, was[1]);
        else if (performance.now() - shown < 500) { requestAnimationFrame(look); return; }
      }
      landed();
    };
    requestAnimationFrame(look);
    return (/** @type {boolean} */ ok, /** @type {string | null} */ at = null, fresh = false) => { said = { ok, at, fresh }; until = Math.min(until, performance.now() + 5000); };
  }
  /** the outline goes along while things move */
  function follow_sel(/** @type {number} */ ms) {
    const end = performance.now() + ms, step = () => { if (editing_page()) placeSel(); if (performance.now() < end) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /** the picture of the part under the mouse @type {{ rect: () => { left: number, top: number, s: number }, to: (x: number, y: number, s?: number) => void, home: () => void, remove: () => void, point: (x: number, y: number) => void } | null} */
  let ghost = null;
  /** what is lifted: it stays in its place, faint @type {Animation | null} */
  let faint = null;
  /** a picture of the part that goes with the mouse. It is a copy with the same elements around it (they have no box), so the
   *  page's CSS draws it as it is; it is no part of the page: it takes no clicks, and no reader sees it */
  function lift(/** @type {Element} */ el, /** @type {number} */ px, /** @type {number} */ py) {
    ghost?.remove(); ghost = null;
    const box = boxOf(el), r = box?.getBoundingClientRect();
    if (!box || !r || !r.width || !r.height) return;
    const small = box.getElementsByTagName("*").length < 3000, copy = /** @type {HTMLElement} */ (box.cloneNode(small));
    const had = [box, ...box.querySelectorAll("*")];
    if (small) [copy, ...copy.querySelectorAll("*")].forEach((c, i) => {
      const was = had[i];
      // (a second radio button of the same name would take the choice from the first)
      for (const a of ["name", "autofocus", "id"]) if (a !== "id" || c !== copy) c.removeAttribute(a);
      if (c instanceof HTMLCanvasElement && c.width && c.height) { try { c.getContext("2d")?.drawImage(/** @type {HTMLCanvasElement} */ (was), 0, 0); } catch { /* stays empty */ } }
      if (c instanceof HTMLSelectElement) c.selectedIndex = /** @type {HTMLSelectElement} */ (was).selectedIndex;
    });
    // what would load or start again is an empty box of its size
    [...copy.querySelectorAll("iframe, video, audio, object, embed, script")].forEach((c) => { const d = h("div", { class: c.getAttribute("class") || null, style: c.getAttribute("style") || null }); c.replaceWith(d); });
    const cs = getComputedStyle(box);
    for (const [k, v] of Object.entries({ margin: "0", width: r.width + "px", height: r.height + "px", "min-width": "0", "max-width": "none", "min-height": "0", "max-height": "none", position: "relative", inset: "auto", transform: "none", translate: "none", "box-sizing": "border-box", opacity: "1" })) copy.style.setProperty(k, v, "important");
    /** @type {HTMLElement} */ let inner = copy, paper = cs.backgroundColor;
    for (let up = box.parentElement; up && up !== document.documentElement; up = up.parentElement) {
      if (/^(transparent|rgba\(.*, 0\))$/.test(paper)) paper = getComputedStyle(up).backgroundColor;
      if (up === document.body) continue;
      const shell = /** @type {HTMLElement} */ (up.cloneNode(false)); shell.style.setProperty("display", "contents", "important"); shell.append(inner); inner = shell;
    }
    const s = Math.max(.15, Math.min(1, 520 / r.width, 280 / r.height));
    const g = h("div", { "data-agui-lift": "", "aria-hidden": "true", inert: "" }, [h("style", {}, ["[data-agui-lift], [data-agui-lift] * { pointer-events: none !important; animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; }"]), inner]);
    Object.assign(g.style, { position: "fixed", left: "0", top: "0", width: r.width + "px", height: r.height + "px", zIndex: "2147483640", transformOrigin: "0 0", background: paper, borderRadius: cs.borderRadius, opacity: ".94", outline: `${1.5 / s}px solid #9b82ff`, boxShadow: "0 14px 34px rgba(0,0,0,.4)", willChange: "transform" });
    document.body.append(g);
    faint?.cancel(); faint = box.animate([{ opacity: .3 }], { duration: 140, fill: "forwards", easing: "ease-out" });
    // held where it was taken
    const fx = Math.max(0, Math.min(1, (px - r.left) / r.width)), fy = Math.max(0, Math.min(1, (py - r.top) / r.height));
    const at = { left: r.left, top: r.top, s: 1 }, to = { ...at };
    let last = performance.now(), going = 0, homing = false;
    const show = () => { g.style.transform = `translate(${at.left}px, ${at.top}px) scale(${at.s})`; };
    const mine = {
      rect: () => ({ ...at }),
      to: (/** @type {number} */ x, /** @type {number} */ y, z = to.s) => { to.left = x; to.top = y; to.s = z; },
      point: (/** @type {number} */ x, /** @type {number} */ y) => mine.to(x - fx * r.width * s, y - fy * r.height * s, s),
      home: () => { homing = true; if (!box.isConnected || calm()) mine.remove(); },
      remove: () => { cancelAnimationFrame(going); g.remove(); if (ghost === mine) { ghost = null; faint?.cancel(); faint = null; } },
    };
    const step = (/** @type {number} */ now) => {
      const k = calm() ? 1 : 1 - Math.exp(-(now - last) / 50); last = now;
      if (homing) { if (!box.isConnected) { mine.remove(); return; } const q = box.getBoundingClientRect(); mine.to(q.left, q.top, 1); }
      for (const n of /** @type {("left" | "top" | "s")[]} */ (["left", "top", "s"])) at[n] += (to[n] - at[n]) * k;
      show();
      if (homing && Math.abs(to.left - at.left) + Math.abs(to.top - at.top) < 2 && Math.abs(1 - at.s) < .02) { mine.remove(); return; }
      going = requestAnimationFrame(step);
    };
    show(); going = requestAnimationFrame(step);
    ghost = mine;
  }
  /** the parts beside the line make room for what is dropped there: how far each one stands aside @type {Map<HTMLElement, { d: number[], move: Animation }>} */
  const aside = new Map();
  const ROOM = 10;
  let gap = { across: false, line: 0 };
  function makeRoom(/** @type {any} */ over, across = false, line = 0) {
    /** @type {Map<HTMLElement, number[]>} */ const want = new Map();
    let el = over && boxOf(over.n.el);
    while (el?.parentElement && el.parentElement.childElementCount === 1 && getComputedStyle(el.parentElement).display === "contents") el = el.parentElement;
    const up = el?.parentElement;
    if (up && !calm()) for (const k of [...up.children].slice(0, 200)) {
      const b = boxOf(k), c = b && getComputedStyle(b);
      if (!b || !c || /fixed|absolute|sticky/.test(c.position) || (!aside.has(b) && c.translate !== "none")) continue;
      const q = still(b); if (!q) continue;
      const side = (across ? q.left + q.width / 2 : q.top + q.height / 2) < line ? -ROOM : ROOM;
      // (of a grid with more lines, the ones on this line)
      if (across && (q.bottom < over.r.top + 1 || q.top > over.r.bottom - 1)) continue;
      want.set(b, across ? [side, 0] : [0, side]);
    }
    gap = { across, line };
    /** from where it is now, also in the middle of a move */
    const go = (/** @type {HTMLElement} */ b, /** @type {number[]} */ d, stays = true) => {
      const now = getComputedStyle(b).translate; aside.get(b)?.move.cancel();
      return b.animate([{ translate: now === "none" ? "0px 0px" : now }, { translate: `${d[0]}px ${d[1]}px` }], { duration: 170, easing: "ease-out", fill: stays ? "forwards" : "none" });
    };
    let moved = false;
    for (const b of [...aside.keys()]) if (!want.has(b)) { if (b.isConnected) go(b, [0, 0], false); aside.delete(b); moved = true; }
    for (const [b, d] of want) { const had = aside.get(b)?.d; if (!had || had[0] !== d[0] || had[1] !== d[1]) { aside.set(b, { d, move: go(b, d) }); moved = true; } }
    // (one run of it, and only when something moves: this is called at every move of the mouse)
    if (moved) follow_sel(450);
  }
  /** the place of a part as if nothing stood aside: what the mouse is over must not change by the room that was made */
  function still(/** @type {any} */ el) {
    const r = rectOf(el);
    if (!r || !aside.size) return r;
    let x = 0, y = 0;
    for (let e = /** @type {Element | null} */ (boxOf(el) || (el instanceof Element ? el : el.parentElement)); e; e = e.parentElement) if (aside.has(/** @type {HTMLElement} */ (e))) { const t = getComputedStyle(e).translate.split(" ").map(parseFloat); x += t[0] || 0; y += t[1] || 0; }
    return new DOMRect(r.left - x, r.top - y, r.width, r.height);
  }
  /** what is at a place of the page, as if nothing stood aside, and the place on the screen it has now */
  function hitAt(/** @type {number} */ x, /** @type {number} */ y) {
    if (aside.size && document.elementFromPoint(x, y) !== hostEl) {
      const by = ((gap.across ? x : y) < gap.line ? -1 : 1) * ROOM, x2 = gap.across ? x + by : x, y2 = gap.across ? y : y + by, hit = document.elementFromPoint(x2, y2);
      if (hit && [...aside.keys()].some((b) => b.contains(hit))) return { hit, x: x2, y: y2 };
    }
    return { hit: document.elementFromPoint(x, y), x, y };
  }

  // ---- drag a part to another place ----
  /** the mouse is down on a part: it is dragged when the mouse moves @type {{ x: number, y: number, src: string, occ: number } | null} */
  let press = null;
  /** at: the part that moves; to: where it may go, by source pointer (the server says); over: where it goes when let go here
   *  @type {{ at: string, name: string, el: Element | null, to: Map<string, any> | null, x: number, y: number, over: any, route: string, version: string, around: string, design: boolean, why: string } | null} */
  let drag = null;
  /** the click that ends a drag selects nothing; what was selected before it comes back with Esc */
  let swallow = false, scrolling = 0;
  /** @type {{ sel: string | null, occ: number, design: boolean } | null} */ let before = null;
  const grabbing = h("style", {}, ["* { cursor: grabbing !important; user-select: none !important; }"]);
  function hold(/** @type {PointerEvent} */ e, /** @type {any} */ n) {
    if (!n || drag) return;
    // the part under the mouse, as a click selects it (what is around it is dragged by its handle)
    const mine = ed.sel && findLive(ed.sel, ed.occ)?.el === n.el;
    press = mine ? { x: e.clientX, y: e.clientY, src: ed.sel || "", occ: ed.occ } : { x: e.clientX, y: e.clientY, src: n.source, occ: occOf(n) };
  }
  slGrip.addEventListener("pointerdown", (e) => { if (e.button === 0 && ed.sel && slGrip.classList.contains("can")) { e.preventDefault(); press = { x: e.clientX, y: e.clientY, src: ed.sel, occ: ed.occ }; } });
  // the browser's own dragging of a picture or a link
  addEventListener("dragstart", (e) => { if (editing_page() && !ours(e)) e.preventDefault(); }, true);
  addEventListener("pointermove", (e) => {
    if (!press && !drag) return;
    if (!e.buttons || !editing_page()) { stopDrag(); return; }
    if (press) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return; startDrag(press); press = null; }
    if (drag) { drag.x = e.clientX; drag.y = e.clientY; showDrop(); }
  }, true);
  addEventListener("pointercancel", () => stopDrag(), true);
  addEventListener("blur", () => stopDrag());

  /** `stay`: the picture and the room stay till the part is in its new place */
  function stopDrag(stay = false) {
    press = null;
    if (!drag) return;
    drag = before = null; cancelAnimationFrame(scrolling);
    if (!stay) { ghost?.home(); makeRoom(null); }
    hostEl.removeAttribute("dragging"); grabbing.remove(); dropLine.hidden = dropText.hidden = true;
    if (ed.sel && !ed.node) loadNode(ed.sel, true);
    placeSel(); later();
  }
  async function startDrag(/** @type {{ x: number, y: number, src: string, occ: number }} */ p) {
    // what was typed is saved first
    commit(); hl.hidden = true; if (ed.tab === "theme") ed.tab = "design";
    const design = ed.design && p.src === ed.sel;
    /** @type {NonNullable<typeof drag>} */
    const d = { at: "", name: "", el: null, to: null, x: 0, y: 0, over: null, route: route(), version: "", around: "", design, why: "" };
    drag = d; swallow = true; before = { sel: ed.sel, occ: ed.occ, design: ed.design }; hostEl.setAttribute("dragging", ""); document.head.append(grabbing);
    scrolling = requestAnimationFrame(scrollNear);
    await saved();
    const a = await call({ op: "places", route: d.route, at: p.src, design });
    if (drag !== d) return;
    if (!a.ok) { d.why = a.error; d.around = a.around || ""; showDrop(); return; }
    // which copy of the component the part is in, when the page shows it more than once
    let n = findLive(p.src, p.occ);
    while (n && n.source !== a.at && n.source !== a.at + "/~Box" && n.parent?.source.startsWith(a.at)) n = n.parent;
    n = n && n.source.startsWith(a.at) ? n : findLive(a.at);
    d.at = a.at; d.version = a.version; d.el = n?.el || null; d.name = a.name || "part";
    d.to = new Map(a.to.map((/** @type {any} */ t) => [t.at, t]));
    if (ed.sel !== a.at) { ed.sel = a.at; ed.occ = n ? occOf(n) : 0; ed.design = design; ed.node = null; ed.adding = null; ed.json = false; ed.draft = null; }
    if (d.el) lift(d.el, p.x, p.y);
    ed.msg = ed.report = ""; placeSel(); showDrop();
  }
  /** the target a live node is (a component is found by the root of its template too) */
  const targetAt = (/** @type {any} */ n) => { const to = drag?.to, i = n.source.lastIndexOf("/~"); return to?.get(n.source) || (i > 0 && !n.source.slice(i + 2).includes("/") && to?.get(n.source.slice(0, i))) || null; };
  /** how the parts around it lie: side by side or under each other, and whether the next one comes first (right to left, reversed) */
  function flow(/** @type {Element} */ el) {
    const r = el.getBoundingClientRect();
    for (const [o, next] of /** @type {[Element | null, boolean][]} */ ([[el.nextElementSibling, true], [el.previousElementSibling, false]])) {
      const q = o && o.getBoundingClientRect();
      if (!q || !q.width || !q.height || (drag?.el === o && o?.parentElement?.childElementCount !== 2)) continue;
      const same = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > Math.min(r.height, q.height) / 2, side = q.left >= r.right - 1 || q.right <= r.left + 1;
      if (same && side) return { across: true, back: q.left < r.left === next };
      if (q.top >= r.bottom - 1 || q.bottom <= r.top + 1) {
        const c = el.parentElement && getComputedStyle(el.parentElement);
        // the last one of a line of a grid that wraps: its line is what counts
        if (c && (c.display.includes("grid") || (c.display.includes("flex") && c.flexWrap !== "nowrap" && c.flexDirection.startsWith("row")))) continue;
        return { across: false, back: q.top < r.top === next };
      }
    }
    const c = el.parentElement && getComputedStyle(el.parentElement);
    const across = !!c && c.display.includes("flex") && c.flexDirection.startsWith("row");
    return { across, back: across && c?.direction === "rtl" };
  }
  /** where the part goes when it is let go at x, y: the part it goes to, the side of it, and the line that shows it */
  function dropAt(/** @type {number} */ x, /** @type {number} */ y) {
    const d = drag;
    if (!d?.to) return null;
    const { hit, x: hx, y: hy } = hitAt(x, y);
    if (!hit || hit === hostEl || d.el?.contains(hit)) return null;
    let n = nodeAt(under(/** @type {any} */ ({ target: hit, clientX: hx, clientY: hy })));
    while (n && !targetAt(n)) n = n.parent;
    if (!n) return null;
    let t = targetAt(n), r = still(n.el);
    if (!r) return null;
    const side = (/** @type {any} */ n, /** @type {string} */ where) => ({ n, t: targetAt(n), where, r: /** @type {DOMRect} */ (still(n.el)) });
    const first = (/** @type {boolean} */ start, /** @type {boolean} */ back) => (start !== back ? "before" : "after");
    // at the very edge of parts that end together (a section and its last part): the outer one, so everything can be reached
    if (n.el instanceof Element) {
      let best = null;
      for (let o = n; o; o = o.parent) {
        const u = targetAt(o), q = u?.list && o.el instanceof Element && still(o.el);
        // (a dialog lies over the page: the mouse is in it, not at the edge of the part of the page that has it)
        if (!q || q.height < 24 || x < q.left - 1 || x > q.right + 1 || y < q.top - 1 || y > q.bottom + 1) continue;
        const f = flow(o.el);
        if (!f.across && (y > q.bottom - 7 || y < q.top + 7)) best = side(o, first(y < q.top + 7, f.back));
      }
      if (best) return best;
    }
    // a part around it that is almost the same place (a section with one slide in it): the outer one is meant
    const outer = () => {
      let far = n;
      for (let o = n.parent; o; o = o.parent) {
        const u = targetAt(o), q = u && o.el instanceof Element && still(o.el);
        if (!q || u === targetAt(far)) continue;
        if (q.height > r.height * 1.25 || Math.abs(q.top - r.top) > 40) break;
        // (not the track of a carousel, nor one of its slides: what is around them)
        if (u.list && q.width <= r.width * 1.1 && !flow(o.el).across) far = o;
      }
      return far;
    };
    const kids = () => {
      // the parts right inside it: the nearest one
      let near = null, far = Infinity;
      for (const k of live().all) {
        if (!k.el || !(k.el instanceof Element) || k.el === d.el || !targetAt(k)?.list || targetAt(k) === t) continue;
        const at = targetAt(k).at;
        if (!at.startsWith(t.at + "/children/") || at.slice(t.at.length + 10).includes("/") || !(n.el instanceof Element ? n.el.contains(k.el) : true)) continue;
        const q = still(k.el); if (!q) continue;
        const dist = Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom));
        if (dist < far) { far = dist; near = k; }
      }
      if (!near) return side(n, "inside");
      const q = /** @type {DOMRect} */ (still(near.el)), f = flow(near.el);
      return side(near, first(f.across ? x < q.left + q.width / 2 : y < q.top + q.height / 2, f.back));
    };
    // (a component that shows no children would swallow the part)
    const c = componentsOf()[t.name], into = t.into && (!t.component || (c ? c.children?.allow !== "none" : t.name === "Box" || t.kids));
    if (!t.list) return into ? kids() : null;
    const f = flow(n.el), px = (x - r.left) / r.width, py = (y - r.top) / r.height;
    if (f.across) return into && px > .25 && px < .75 ? kids() : side(n, first(px < .5, f.back));
    const edge = Math.min(80, r.width * .25);
    if (t.side && r.width >= 40 && !(into && r.height > 240 && py < .1)) {
      if (x < r.left + edge) return side(outer(), "left");
      if (x > r.right - edge) return side(outer(), "right");
    }
    const band = Math.min(40, r.height * .25);
    if (into && y > r.top + band && y < r.bottom - band) return kids();
    return side(py < .3 || py > .7 ? outer() : n, first(py < .5, f.back));
  }
  /** it is there already: next to itself */
  function same(/** @type {any} */ o) {
    const m = /^(.*\/children)\/(\d+)$/, a = m.exec(drag?.at || ""), b = m.exec(o.t.at);
    if (o.where === "inside") return !!a && a[1] === o.t.at + "/children";
    return !!a && !!b && a[1] === b[1] && ((o.where === "before" && +b[2] === +a[2] + 1) || (o.where === "after" && +b[2] === +a[2] - 1));
  }
  function showDrop() {
    const d = drag;
    if (!d) return;
    let o = d.why ? null : dropAt(d.x, d.y);
    if (o && same(o)) o = null;
    d.over = o;
    ghost?.point(d.x, d.y);
    if (!o) makeRoom(null);
    if (o) {
      const r = o.r, f = o.where === "before" || o.where === "after" ? flow(o.n.el) : null;
      const start = o.where === "left" || (f && (o.where === "before") !== f.back), across = o.where === "left" || o.where === "right" || f?.across;
      const box = o.where === "inside" ? [r.left, r.top, r.width, r.height] : across ? [(start ? r.left : r.right) - 2, r.top, 4, r.height] : [r.left, (start ? r.top : r.bottom) - 2, r.width, 4];
      if (f) makeRoom(o, !!f.across, f.across ? (start ? r.left : r.right) : (start ? r.top : r.bottom)); else makeRoom(null);
      // (a line that was not there comes where it is, it does not fly in)
      dropLine.style.transition = dropLine.hidden ? "none" : "";
      Object.assign(dropLine.style, { left: box[0] + "px", top: box[1] + "px", width: box[2] + "px", height: box[3] + "px" });
      dropLine.className = "dl" + (o.where === "inside" ? " into" : "");
      const words = o.where === "inside" ? "inside" : across ? (start ? "left of" : "right of") : start ? "above" : "below";
      dropText.textContent = `${d.name}: ${words} ${o.t.name}`;
    } else dropText.textContent = d.why || (d.to ? `${d.name}: move it to a line` : "…");
    dropLine.hidden = !o; dropText.className = "dt" + (d.why ? " bad" : ""); dropText.hidden = false;
    const w = dropText.offsetWidth, t = dropText.offsetHeight;
    Object.assign(dropText.style, { left: Math.max(4, Math.min(d.x + 14, innerWidth - w - 8)) + "px", top: Math.max(4, Math.min(d.y + 16, innerHeight - t - 8)) + "px" });
  }
  /** near the top or the bottom of the window the page scrolls, or the box under the pointer that scrolls by itself */
  function scrollNear() {
    if (!drag) return;
    const { x, y } = drag, by = y < 60 ? -Math.ceil((60 - y) / 4) : y > innerHeight - 60 ? Math.ceil((y - innerHeight + 60) / 4) : 0;
    if (by && (x || y)) {
      /** @type {Element | null} */ let box = document.elementFromPoint(x, Math.max(1, Math.min(innerHeight - 2, y)));
      const root = document.scrollingElement || document.documentElement;
      while (box && box !== root && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      (box || root).scrollBy({ top: by, behavior: "instant" });
      placeSel(); showDrop();
    }
    scrolling = requestAnimationFrame(scrollNear);
  }
  function drop() {
    const d = /** @type {NonNullable<typeof drag>} */ (drag), o = d.over, goes = !d.why && !!o && d.route === route() && !moves, held = goes ? ghost : null, line = dropLine.getBoundingClientRect();
    // it waits at the line, and lands from there
    if (held) held.to(line.left, line.top);
    stopDrag(goes);
    if (d.why) {
      // one item of a list: the list is what can be moved, so it is selected, with its handle
      if (d.around) select(d.around);
      ed.msg = d.why + (d.around ? ". The part around the whole list is selected now: drag it by its handle (the six dots)." : ""); ed.kind = "warn"; draw(); return;
    }
    if (!goes) return;
    act({ op: "place", at: d.at, version: d.version, to: o.t.at, where: o.where, small: Math.max(o.r.width, d.el?.getBoundingClientRect().width || 0) < 240 }, "Moving…", held && { el: d.el, rect: held.rect, done: () => { held.remove(); makeRoom(null); } }).then((ok) => { if (!ok) { held?.home(); makeRoom(null); } });
  }

  // double-click a text: change it where it is
  /** @type {HTMLElement | null} */ let inline = null;
  /** @type {(() => void) | null} */ let saveInline = null;
  function closeInline() { inline?.remove(); inline = saveInline = null; }
  async function inlineEdit(/** @type {EventTarget | null} */ target) {
    closeInline();
    const n = nodeAt(target), since = shifts.length;
    if (!n) return;
    const shown = (/** @type {any} */ x) => String(x.el?.textContent ?? "").trim();
    // a text of its own (kind text) under the element clicked, else a component's string prop that is the text shown
    const textKid = n.kids.find((/** @type {any} */ k) => k.kind === "text" && String(k.text ?? "").trim() && k.source);
    const src = textKid ? textKid.source : n.source;
    ed.sel = src; ed.occ = occOf(textKid || n); ed.design = false; ed.msg = ""; ed.report = "";
    const a = await call({ op: "node", route: route(), at: src });
    if (!a.ok) { ed.msg = a.error; ed.kind = "bad"; draw(); return; }
    if (a.instance) { const i = await call({ op: "node", route: route(), at: a.instance }); if (i.ok) a.inst = i.node; }
    ed.node = a; ed.sel = a.at; draw(); placeSel();
    // where the text shown is changed: the text itself, a prop, the component's prop on this page, or one item of a list
    const item = itemOf(a), locked = repeats(a) && !ed.design, X = a.templateOf || a.node.name || a.node.tag || "part";
    /** @type {any} */ let t = null;
    const text = shown(n);
    if (a.node.kind === "text") {
      t = typeof a.node.value === "string" ? (locked ? { kind: "shared" } : { kind: "set", path: "value", value: a.node.value }) : targetOf(a.node.value, a, item);
    } else {
      const props = a.node.props || {};
      const lit = Object.entries(props).find(([, v]) => typeof v === "string" && v.trim() === text) || ["text", "label", "title", "content"].map((k) => [k, props[k]]).find(([, v]) => typeof v === "string");
      if (lit) t = locked ? { kind: "shared" } : { kind: "set", path: "props/" + lit[0], value: lit[1] };
      else {
        const all = Object.values(props).map((v) => targetOf(v, a, item)).filter(Boolean);
        const can = all.filter((x) => x && (x.kind === "item" || x.kind === "set"));
        t = can.find((x) => String(x?.value ?? "").trim() === text) || can[0] || all[0] || null;
      }
    }
    if (t?.kind === "item" && item?.where && item.where.ok === false) t = { kind: "server", error: item.where.error };
    const why = !t ? "No text to change here: select it and use the form." : t.kind === "shared" ? `This text is the same on every ${X}. To change it on all of them, press "Change every ${X}".` : t.kind === "state" ? `This text comes from state ({${t.bind}}): it changes while the page runs, not here.` : t.kind === "server" ? t.error : null;
    if (why) { ed.msg = why; ed.kind = "warn"; draw(); return; }
    // (the field on the page has one line: it would join them)
    if (String(t.value ?? "").includes("\n")) { ed.msg = "This text has several lines: change it here in the panel."; ed.kind = "warn"; draw(); return; }
    const value = t.value === undefined || t.value === null ? "" : String(t.value);
    const r = rectOf(n.el) || { left: 20, top: 20, height: 20 };
    const input = /** @type {HTMLInputElement} */ (h("input", { value })), page = route();
    const done = () => {
      const v = input.value; closeInline();
      if (v === value) return;
      if (t.kind === "item") setItem(item, t.field, typed(t.value, v));
      else act({ op: "set", path: t.path, value: typed(t.value, v), at: t.at || a.at, route: page, since });
    };
    input.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") done(); if (e.key === "Escape") closeInline(); });
    inline = h("div", { class: "inl", style: `left:${Math.max(8, r.left)}px;top:${Math.max(8, r.top + r.height + 6)}px` }, [input, h("button", { class: "btn pri", onclick: done }, ["Save"])]);
    shadow.append(inline);
    saveInline = done;
    input.focus(); input.select();
  }

  /** a new node of a component, with what it must have (required props) */
  function newNode(/** @type {string} */ name) {
    if (name === "#text") return { kind: "text", value: "New text" };
    const reg = ed.info?.registry?.components || {}, c = reg[name] || {};
    /** @type {Record<string, any>} */ const props = {};
    for (const [k, p] of Object.entries(c.props || {})) {
      const q = /** @type {any} */ (p);
      if (!q.required || q.default !== undefined) continue;
      // an address: AGUI's own logo for a picture (always there), a file to put in public/ for a video
      props[k] = q.enum ? q.enum[0] : k === "src" ? (name === "VideoPlayer" ? "/video.mp4" : "/agui/logo.png") : q.type === "number" ? 0 : q.type === "boolean" ? false : q.type === "array" ? [] : q.type === "object" ? {} : ["label", "text", "title"].includes(k) ? name : "New " + k;
    }
    // panes to put things in: with none, there is nothing to see or to select
    const pane = (/** @type {string} */ t) => ({ kind: "component", name: "Box", props: { padding: "md" }, children: [reg.Text ? { kind: "component", name: "Text", props: { text: t } } : { kind: "text", value: t }] });
    return { kind: "component", name, ...(Object.keys(props).length ? { props } : {}), ...(name === "ResizableSplit" && reg.Box ? { children: [pane("One"), pane("Two")] } : {}) };
  }

  /** a prop's name in words: textSize -> Text size */
  const words = (/** @type {string} */ k) => { const w = k.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[-_]+/g, " ").trim().toLowerCase().replace(/\bcolor\b/, "colour"); return w ? w[0].toUpperCase() + w.slice(1) : k; };
  /** the names people know, for the props whose own name is a word of code */
  const NAMES = /** @type {Record<string, string>} */ ({
    href: "Link", src: "File or address", alt: "Picture in words", variant: "Look", disabled: "Switched off", placeholder: "Hint when empty", inputType: "Kind of input", durationMs: "Time (ms)", sticky: "Stay on top", themeToggle: "Dark/light button",
    primaryLabel: "Main button", primaryHref: "Main button link", secondaryLabel: "Second button", secondaryHref: "Second button link", actionLabel: "Button", actionHref: "Button link", aspectRatio: "Shape",
    ctaLabel: "Button", ctaHref: "Button link", intervalMs: "Time for each (ms)", defaultIndex: "Opens at number",
  }), BOX_NAMES = /** @type {Record<string, string>} */ ({
    direction: "Parts go", wrap: "Go to a new line", gap: "Space between", align: "Line up", justify: "Spread out", columns: "Columns", grow: "Fill free space", padding: "Space inside", paddingX: "Inside, left and right", paddingY: "Inside, top and bottom", margin: "Space outside", marginX: "Outside, left and right", marginY: "Outside, top and bottom",
    maxWidth: "Largest width", minWidth: "Smallest width", minHeight: "Smallest height", radius: "Corners", weight: "Boldness", textAlign: "Align", backgroundImage: "Picture behind", color: "Colour", nowrap: "Keep on one line",
    skewX: "Slant sideways", skewY: "Slant up or down", rotate: "Tilt", opacity: "Solid (0 to 1)", overflow: "What does not fit", span: "Columns it takes", rowSpan: "Rows it takes", gradientFrom: "Blend from", gradientVia: "Blend through", gradientTo: "Blend to", gradientAngle: "Blend direction", accent: "Colour of buttons inside", onAccent: "Text on those buttons",
    x: "From the left (%)", y: "From the top (%)", right: "From the right (%)", bottom: "From the bottom (%)", w: "Width (%)", h: "Height (%)", z: "In front (0 to 100)", centerX: "Centre, sideways", centerY: "Centre, up and down", aspect: "Fixed shape", ratio: "Width divided by height", textScale: "Text grows with it (%)", backdropBlur: "Blur behind it", positioned: "Place parts freely", photoCols: "Photo colours in a row",
  }), VALUES = /** @type {Record<string, string>} */ ({ xs: "Extra small", sm: "Small", md: "Medium", lg: "Large", xl: "Extra large", "2xl": "Huge", "3xl": "Huge 2", "4xl": "Huge 3", "5xl": "Huge 4", "6xl": "Huge 5", "7xl": "Huge 6", vcutTop: "V cut at the top", vcutBottom: "V cut at the bottom", center: "Centre", between: "To the edges", around: "Evenly", extrabold: "Extra bold", hidden: "Cut off" });
  const nameOf = (/** @type {string} */ k, /** @type {any} */ spec) => (spec.box ? BOX_NAMES[k] : spec.keep ? "" : NAMES[k]) || words(k);
  /** a value of a list to choose from, in words */
  const valueOf = (/** @type {string} */ k, /** @type {any} */ x) => x === true ? "Yes" : x === false ? "No" : k === "direction" && x === "column" ? "Top to bottom" : k === "direction" && x === "row" ? "Side by side" : VALUES[x] || (/^[a-z][a-zA-Z-]*$/.test(String(x)) ? words(String(x)) : String(x));
  /** the colours of a Box: the theme's (they change with it), and two that stay */
  const COLOURS = /** @type {[string, string][]} */ ([["Page", "base"], ["Panel", "surface"], ["Panel, stronger", "surface2"], ["Panel, strongest", "surface3"], ["Text", "text"], ["Text, softer", "textMuted"], ["Border", "border"], ["Brand", "brand"], ["Brand, soft", "brandSoft"], ["Text on brand", "onBrand"], ["Red", "danger"], ["Green", "success"], ["Orange", "warning"], ["Blue", "info"], ["Dark", "dark"], ["Text on dark", "onDark"], ["White", "#ffffff"], ["Black", "#000000"], ["See-through", "transparent"]]);
  /** a component's name in words: CallToAction -> Call to action, OTPInput -> OTP input */
  const partName = (/** @type {string} */ k) => { const w = k.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(" "); return w.map((x, i) => i && !/^[A-Z]{2,}$/.test(x) ? x.toLowerCase() : x).join(" "); };
  /** what the registry says of a prop, without what is only for the one who writes the JSON */
  const plain = (/** @type {unknown} */ d) => String(d || "").split(/(?<=\.)\s+/).filter((x) => !/^Theme names|\b(bind|bound|state|registry|manifest)\b|[{}#]/i.test(x)).slice(0, 2).join(" ");
  /** the line at the panel's end: what the control under the pointer, or with the focus, does */
  let helpText = "";
  const helpNow = () => helpText || (ed.tab === "insert" ? "Point at a component to see what it is for. Press + to add it." : ed.tab === "theme" ? "Changes here are for every page of the site." : ed.tab === "design" && ed.sel ? "Point at an option to see what it does." : "");
  const help = (/** @type {Event} */ e) => { const t = /** @type {Element} */ (e.target).closest?.("[data-help]")?.getAttribute("data-help"), box = win.querySelector(".help"); if (!box || (!t && !/** @type {Element} */ (e.target).closest?.(".ed"))) return; helpText = t || ""; const now = helpNow(); if (box.textContent !== now) box.textContent = now; };
  win.addEventListener("pointerover", help); win.addEventListener("focusin", help);
  /** a small button with only a picture @param {keyof typeof ICONS} ic @param {string} title @param {Record<string, any>} attrs */
  const iconBtn = (ic, title, attrs) => h("button", { class: "ib", title, "aria-label": title, ...attrs }, [icon(ic)]);
  /** one prop's field: a control that fits its type; a value from state shows as it is (change it in the JSON) @returns {Node[]} */
  function field(/** @type {string} */ k, /** @type {any} */ spec, /** @type {any} */ v, /** @type {((x: any) => void) | null} */ onset = null, path = "props/" + k) {
    const parts = control(k, spec, v, onset, path), live = v !== null && typeof v === "object" && !Array.isArray(v) && (v.bind || v.fn || v.expr);
    const say = live ? "This changes by itself while the page runs, so it is not typed here." : plain(spec.description);
    if (say) for (const x of parts) if (x instanceof HTMLElement && !x.classList.contains("li")) x.dataset.help = `${nameOf(k, spec)}: ${say}`;
    return parts;
  }
  /** @returns {Node[]} */
  function control(/** @type {string} */ k, /** @type {any} */ spec, /** @type {any} */ v, /** @type {((x: any) => void) | null} */ onset, /** @type {string} */ path) {
    // the part it is a field of, not the one selected by the time it is saved
    const at = ed.sel, page = route(), set = onset || ((/** @type {any} */ x) => act({ op: "set", at, route: page, path, value: x }));
    const name = nameOf(k, spec), id = { "data-prop": path.startsWith("props/") ? path.slice(6) : k, "aria-label": name };
    const lab = h("label", { class: spec.required ? "req" : "", title: k + (spec.description ? ": " + spec.description : "") + (spec.default !== undefined ? ` (default ${json(spec.default)})` : "") }, [name]);
    // shown from a prop of the component this is part of: change that prop, on the page
    const via = typeof v?.bind === "string" && v.bind.startsWith("props.") && ed.node?.instance ? v.bind.slice(6) : null;
    if (via && typeof (ed.node.inst?.props?.[via] ?? "") === "string") {
      const inp = /** @type {HTMLInputElement} */ (h("input", { ...id, value: ed.node.inst?.props?.[via] ?? "", title: `${ed.node.templateOf}'s ${via}, on this page` }));
      const inst = ed.node.instance, given = ed.node.inst?.props?.[via], save = (/** @type {string} */ x) => act({ op: "set", at: inst, route: page, path: "props/" + via, value: x });
      inp.addEventListener("change", () => save(inp.value));
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
      return [h("label", { title: `${k}, from ${ed.node.templateOf}'s ${via}, on this page` }, [name]), manyLines(k, given) ? linesField({ ...id, title: inp.title }, given, save) : inp];
    }
    if (v !== undefined && v !== null && typeof v === "object" && !Array.isArray(v) && (v.bind || v.fn || v.expr)) return [lab, h("div", { class: "bound", "data-prop": k, title: "It changes while the page runs: " + json(v) }, [v.bind ? "{" + v.bind + "}" : "ƒ " + (v.fn || "expression")])];
    if (spec.enum || spec.type === "boolean") {
      const opts = spec.enum || [true, false], say = (/** @type {any} */ x) => valueOf(k, x);
      const known = v === undefined || v === null || opts.some((/** @type {any} */ x) => json(x) === json(v));
      const sel = /** @type {HTMLSelectElement} */ (h("select", { ...id, class: v === undefined ? "unset" : "" }, [h("option", { value: "" }, [spec.default !== undefined ? `${say(spec.default)} (default)` : "Default"]), ...opts.map((/** @type {any} */ x) => h("option", { value: json(x), selected: v !== undefined && json(v) === json(x) }, [say(x)])), known ? null : h("option", { value: json(v), selected: true }, [String(v)])]));
      sel.addEventListener("change", () => set(sel.value === "" ? null : JSON.parse(sel.value)));
      return [lab, sel];
    }
    const of = spec.type === "array" ? itemSpec(k, spec, v) : null;
    if (of) return [listField(lab, name, of, v || [], path)];
    if (spec.type === "array" || spec.type === "object") {
      const ta = /** @type {HTMLTextAreaElement} */ (h("textarea", { ...id, rows: 3 }, [v === undefined ? "" : json(v, 2)]));
      ta.addEventListener("change", () => { if (!ta.value.trim()) return set(null); try { set(JSON.parse(ta.value)); } catch { ed.msg = `${k}: not JSON`; ed.kind = "bad"; draw(); } });
      return [lab, ta];
    }
    if (spec.color) {
      // a colour of a Box: one of the theme's by its name, or any colour, with the colour itself beside it
      const known = !v || COLOURS.some(([, x]) => x === v);
      const sel = /** @type {HTMLSelectElement} */ (h("select", { ...id, class: v ? "" : "unset" }, [h("option", { value: "" }, ["Default"]), ...COLOURS.map(([say, x]) => h("option", { value: x, selected: x === v }, [say])), known ? null : h("option", { value: v, selected: true }, [String(v).replace(/^#/, "").toUpperCase()])]));
      sel.addEventListener("change", () => set(sel.value || null));
      const pick = /** @type {HTMLInputElement} */ (h("input", { type: "color", "data-pick": k, "aria-label": `${name}: any colour`, title: "Any colour", value: /^#[0-9a-f]{6}$/i.test(v || "") ? v : "#888888" }));
      pick.addEventListener("change", () => set(pick.value));
      const css = !v ? "" : CSS_ok("background", v) ? v : `var(--agui-${v}, var(--color-${v}-600, transparent))`, sw = h("span", { class: "sw" + (v ? "" : " no") }, [pick]);
      if (css) sw.style.background = css;
      return [lab, h("div", { class: "fl" }, [sw, sel])];
    }
    if (spec.type !== "number" && manyLines(k, v)) return [lab, linesField({ ...id, placeholder: spec.required ? "" : "Not set" }, v, (x) => set(x === "" && !spec.required && !spec.keep ? null : x))];
    const inp = /** @type {HTMLInputElement} */ (h("input", { ...id, type: spec.type === "number" ? "number" : "text", value: v === undefined ? "" : String(v), placeholder: spec.default !== undefined ? String(spec.default) : spec.required ? "" : "Not set" }));
    inp.addEventListener("change", () => {
      // not a number (the browser gives "" for it), or a number of an item left empty: nothing is saved
      if (spec.type === "number" && (inp.validity.badInput || (inp.value === "" && (spec.keep || spec.required)))) { inp.value = inp.defaultValue; ed.msg = `${name} needs a number.`; ed.kind = "bad"; later(); return; }
      set(inp.value === "" && !spec.required && !spec.keep ? null : spec.type === "number" ? Number(inp.value) : inp.value);
    });
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
    return [lab, inp];
  }

  /** code, and any text with more lines: a field of one line would join them */
  const manyLines = (/** @type {string} */ k, /** @type {unknown} */ v) => /^(code|diff)$/.test(k) || (typeof v === "string" && v.includes("\n"));
  /** the field for it: Enter makes a line, leaving it saves @param {Record<string, any>} attrs @param {unknown} v @param {(x: string) => void} save */
  function linesField(attrs, v, save) {
    const text = String(v ?? ""), ta = /** @type {HTMLTextAreaElement} */ (h("textarea", { ...attrs, rows: Math.min(14, Math.max(4, text.split("\n").length + 1)), wrap: "off", spellcheck: "false", style: "font:12px/1.5 ui-monospace,Menlo,monospace" }));
    // (also what Esc goes back to)
    ta.value = ta.defaultValue = text;
    ta.addEventListener("change", () => save(ta.value));
    return ta;
  }

  /** what the items of a prop that is a list are: "string", "number" or their fields; null: not known, it is shown as JSON
   *  @returns {string | Record<string, any> | null} */
  function itemSpec(/** @type {string} */ k, /** @type {any} */ spec, /** @type {any} */ v) {
    const i = spec.items, list = Array.isArray(v) ? v : [];
    if (v !== undefined && v !== null && !Array.isArray(v)) return null;
    if (i === "string" || i === "number") return list.every((x) => typeof x === i) ? i : null;
    // (a field may be only its type, "number": then it is needed)
    if (i?.fields) return list.every((x) => x && typeof x === "object" && !Array.isArray(x)) ? Object.fromEntries(Object.entries(i.fields).map(([f, t]) => [f, typeof t === "string" ? { type: t, required: true } : t])) : null;
    // rows with any keys: those of the columns beside them, else those the rows have
    if (list.length && list.every((x) => typeof x === "string")) return "string";
    if (list.some((x) => !x || typeof x !== "object" || Array.isArray(x) || x.bind || Object.values(x).some((y) => y && typeof y === "object"))) return null;
    const cols = ed.node?.node ? withGiven(ed.node.node, ed.sel).props?.columns : null;
    const keys = [...new Set([...(k === "rows" && Array.isArray(cols) ? cols.map((/** @type {any} */ c) => c?.key).filter((/** @type {any} */ x) => typeof x === "string" && x && !x.includes("/")) : []), ...list.flatMap((x) => Object.keys(x))])];
    const type = (/** @type {string} */ key) => { const t = typeof list.find((x) => x[key] !== undefined && x[key] !== null)?.[key]; return t === "number" || t === "boolean" ? t : "string"; };
    return keys.length ? Object.fromEntries(keys.map((key) => [key, { type: type(key), keep: type(key) === "number" }])) : null;
  }
  /** a new item: what it needs, and something to read in it */
  function newItem(/** @type {string | Record<string, any>} */ of, /** @type {any[]} */ list) {
    if (of === "string") return `New ${list.length + 1}`;
    if (of === "number") return 0;
    /** @type {Record<string, any>} */ const out = {}, all = Object.entries(of), some = all.some(([, s]) => s.required), first = ["title", "label", "name", "text"].find((k) => all.some(([x]) => x === k)) || all.find(([, s]) => s.type === "string" && !s.enum)?.[0];
    for (const [k, s] of all) {
      if (some ? !s.required : k !== first) continue;
      if (k === "id" || k === "key") { let n = list.length + 1; while (list.some((x) => x?.[k] === `item${n}`)) n++; out[k] = `item${n}`; }
      else out[k] = s.enum ? s.enum[0] : s.type === "number" ? 0 : s.type === "boolean" ? false : s.type === "array" ? [] : s.type === "object" ? {} : /^(href|to|url)$/.test(k) ? "/" : "New " + words(k).toLowerCase();
    }
    return out;
  }
  /** a prop that is a list (slides, tabs, links): its items, each opened to change it, moved, removed; and one more
   *  @param {Node} lab @param {string} name @param {string | Record<string, any>} of @param {any[]} list @param {string} path @returns {Node} */
  function listField(lab, name, of, list, path) {
    const at = ed.sel, page = route(), id = path.slice(6), set = (/** @type {string} */ p, /** @type {any} */ x) => act({ op: "set", at, route: page, path: p, value: x });
    const inside = (/** @type {any} */ n) => { const l = path.split("/").reduce((v, k) => v?.[k], n); return Array.isArray(l) ? [...l] : []; };
    const like = (/** @type {any} */ x) => JSON.stringify(x, (_, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
    /** the whole list is changed: shown at once, and made from what the file has when it is saved (an Undo or a refused value may
     *  have come before it). `i`: the item it is about, found again there @param {(list: any[], i: number) => void} go */
    const all = (go, i = -1) => {
      commit();
      const seen = inside(withGiven(ed.node?.node, at)), show = [...seen], x = like(seen[i]);
      go(show, i);
      act({ op: "set", at, route: page, path, show, value: async (/** @type {string} */ now) => {
        const a = await call({ op: "node", route: page, at: now });
        if (!a.ok) throw new Error(a.error);
        const list = inside(a.node), is = i < 0 || like(list[i]) === x ? i : list.findIndex((y) => like(y) === x), k = is < 0 && list.length === seen.length ? i : is;
        if (i >= 0 && (k < 0 || k >= list.length)) throw new Error("The list changed before this was saved: please do it again.");
        go(list, k); return list;
      } });
    };
    const tools = (/** @type {number} */ i) => {
      const move = (/** @type {number} */ by) => { all((l, k) => { if (k + by >= 0 && k + by < l.length) [l[k], l[k + by]] = [l[k + by], l[k]]; }, i); if (ed.item[path] === i) ed.item[path] = i + by; else if (ed.item[path] === i + by) ed.item[path] = i; };
      return [iconBtn("up", "Move up", { "data-act": `${id}/${i}/up`, disabled: !i, onclick: () => move(-1) }), iconBtn("down", "Move down", { "data-act": `${id}/${i}/down`, disabled: i === list.length - 1, onclick: () => move(1) }),
        iconBtn("close", "Remove", { "data-act": `${id}/${i}/remove`, onclick: () => { all((l, k) => { l.splice(k, 1); }, i); if (ed.item[path] === i) delete ed.item[path]; else if (ed.item[path] > i) ed.item[path]--; } })];
    };
    // what is read first, the id last
    const order = ["title", "label", "name", "text", "content"], place = (/** @type {string} */ k) => k === "id" ? 9 : (order.indexOf(k) + 1 || 8);
    const rows = list.map((x, i) => {
      if (typeof of === "string") {
        const inp = /** @type {HTMLInputElement} */ (h("input", { type: of === "number" ? "number" : "text", "data-prop": `${id}/${i}`, "aria-label": `${name} ${i + 1}`, value: String(x) }));
        inp.addEventListener("change", () => { if (of === "number" && (inp.value === "" || inp.validity.badInput)) { inp.value = inp.defaultValue; ed.msg = `${name} needs a number.`; ed.kind = "bad"; later(); return; } set(`${path}/${i}`, of === "number" ? Number(inp.value) : inp.value); });
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
        return h("div", { class: "lit flat" }, [h("div", { class: "lir" }, [manyLines("", x) ? linesField({ "data-prop": `${id}/${i}`, "aria-label": `${name} ${i + 1}` }, x, (y) => set(`${path}/${i}`, y)) : inp, ...tools(i)])]);
      }
      const open = ed.item[path] === i, say = ["title", "label", "name", "text", "content", "author"].map((k) => x[k]).concat(Object.values(x)).find((v) => typeof v === "string" && v) || `${name} ${i + 1}`;
      return h("div", { class: "lit" }, [
        h("div", { class: "lir" }, [h("button", { class: "lih", "data-act": `${id}/${i}`, "aria-expanded": open ? "true" : "false", onclick: () => { commit(); if (open) delete ed.item[path]; else ed.item[path] = i; draw(); } }, [icon("chev"), h("span", {}, [short(say, 60)])]), ...tools(i)]),
        open ? h("div", { class: "f" }, Object.entries(of).sort(([a], [b]) => place(a) - place(b)).flatMap(([k, s]) => field(k, s, x[k], (v) => { if (v !== null) set(`${path}/${i}/${k}`, v); else all((l, j) => { l[j] = setIn(l[j], [k], null); }, i); }, `${path}/${i}/${k}`))) : null,
      ]);
    });
    return h("div", { class: "li", "data-list": id }, [lab, ...rows, h("button", { class: "btn", "data-act": `${id}/add`, onclick: () => { if (typeof of !== "string") ed.item[path] = list.length; all((l) => { l.push(newItem(of, l)); }); } }, ["+ Add"])]);
  }
  /** can other parts go inside it? */
  const holds = (/** @type {any} */ n) => n.kind === "each" || n.kind === "component" ? (componentsOf()[n.name] ? componentsOf()[n.name].children?.allow !== "none" : Array.isArray(n.children)) : n.kind === "element" && !/^(img|input|br|hr|source|track|wbr|col|area|embed|textarea|select|iframe|video|audio|canvas|svg)$/.test(n.tag);
  /** what is inside the selected part: each one a press away (also when the page does not show it now), and the ones to add */
  function insideSection(/** @type {any} */ n) {
    const at = ed.sel || "", reg = componentsOf(), kids = Array.isArray(n.children) ? n.children : [], can = !ed.busy, group = (/** @type {string} */ k) => reg[k]?.group || "Other";
    const say = (/** @type {any} */ c) => { const v = c.kind === "text" ? c.value : c.kind === "each" ? c.of : ["title", "label", "text", "name", "alt", "src"].map((k) => c.props?.[k]).find((x) => x !== undefined && x !== "") ?? (c.children || []).find((/** @type {any} */ x) => x.kind === "text")?.value; return v === undefined ? "" : typeof v === "string" ? short(v, 60) : v?.bind ? `{${v.bind}}` : ""; };
    const add = (/** @type {string} */ k) => act({ op: "insert", at, where: "inside", node: newNode(k) });
    const quick = /** @type {[string, string, keyof typeof ICONS][]} */ ([["Text", reg.Text ? "Text" : "#text", "text"], ["Image", "Image", "image"], ["Video", "VideoPlayer", "play"], ["Button", "Button", "press"]]).filter(([, k]) => k === "#text" || reg[k]);
    return section("inside", kids.length ? `What is inside (${kids.length})` : "What is inside", [
      kids.length ? h("div", { class: "ins" }, kids.map((/** @type {any} */ c, /** @type {number} */ i) => h("button", { class: "kid", "data-kid": String(i), disabled: !can || c.kind === "slot", title: c.kind === "slot" ? "What the page puts here" : "Select it", onclick: (/** @type {MouseEvent} */ e) => { scrollTo_ = `${at}/children/${i}`; select(scrollTo_); byKeys(e); } }, [icon(c.kind === "text" ? "text" : c.kind === "component" ? pictureOf(c.name, group(c.name)) : "box"), h("b", {}, [c.kind === "text" ? "Text" : c.name || (c.tag ? `<${c.tag}>` : c.kind)]), h("span", {}, [say(c)])])))
        : h("div", { class: "muted", style: "font-size:12px" }, ["Nothing yet. Add:"]),
      h("div", { class: "adds" }, [...quick.map(([name, k, ic]) => h("button", { "data-add": k, title: `Add ${name.toLowerCase()} inside`, disabled: !can, onclick: () => add(k) }, [icon(ic), name])),
        h("button", { "data-add": "more", title: "Add any other component inside", disabled: !can, onclick: () => { ed.q = ""; listStart(); setTab("insert"); ed.adding = "inside"; draw(); } }, [icon("plus"), "More"])]),
    ]);
  }

  /** a prop of a Box that takes a colour */
  const isColour = (/** @type {string} */ k, /** @type {any} */ spec) => spec.type === "string" && (/^(color|background)$|Color$|^(textG|g)radient(From|Via|To)$|^(on)?accent$/i).test(k);
  /** the order of the fields: what is read first on the page comes first, and a button's words before its link */
  const FIRST = ["title", "name", "label", "text", "heading", "subtitle", "description", "badge"];
  const rankOf = (/** @type {string} */ k) => { const i = FIRST.indexOf(k); return i >= 0 ? i : /^primary/.test(k) ? 10 : /^(secondary|action)/.test(k) ? 11 : k === "id" ? 12 : 9; };
  const readFirst = (/** @type {string} */ x, /** @type {string} */ y) => rankOf(x) - rankOf(y) || Number(/(Href|^href)$/.test(x)) - Number(/(Href|^href)$/.test(y));
  /** the fields of one item of a list (the one product), each changed alone */
  function itemSection(/** @type {any} */ item) {
    const w = item.where, place = `${item.list}[${item.index}]`, ok = w?.ok;
    const sec = (/** @type {Node[]} */ kids) => [h("div", { class: "sec one", "data-item": place, "data-saved-in": ok ? w.file : null, title: ok ? `Only this item changes. Saved in ${w.file}${w.where === "data" ? " (the data API)" : ""}` : null }, [
      h("div", { class: "st0" }, [h("span", {}, ["This item ", h("span", { class: "muted" }, [place])])]), h("div", { class: "sb" }, kids)])];
    if (!w || w.checking) return sec([h("div", { class: "muted" }, ["Looking for where it is kept…"])]);
    const fields = Object.entries(item.value).filter(([, v]) => v === null || ["string", "number", "boolean"].includes(typeof v)).sort(([x], [y]) => readFirst(x, y));
    if (!ok) return sec([h("div", { class: "say warn", style: "margin:0 0 10px" }, [w.error]), h("div", { class: "f" }, fields.flatMap(([k, v]) => [h("label", { title: k }, [words(k)]), h("div", { class: "bound", "data-prop": k, title: "from the server" }, [String(v)])]))]);
    return sec([h("div", { class: "f" }, fields.flatMap(([k, v]) => field(k, { type: typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : "string", keep: true }, v, (x) => setItem(item, k, x))))]);
  }
  /** the props written on this one use of a component (not its design) */
  function instanceSection(/** @type {any} */ a) {
    const props = Object.entries(a.inst.props || {}).filter(([, v]) => ["string", "number", "boolean"].includes(typeof v)).sort(([x], [y]) => readFirst(x, y));
    if (!props.length) return [];
    return [h("div", { class: "sec one" }, [h("div", { class: "st0" }, [`This ${a.templateOf}`]), h("div", { class: "sb" }, [h("div", { class: "f" }, props.flatMap(([k, v]) => field(k, { type: typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : "string", keep: true }, v, ((page) => (/** @type {any} */ x) => act({ op: "set", at: a.instance, route: page, path: "props/" + k, value: x }))(route()))))])])];
  }

  // ---- the look of one part: its `style` (these controls) and its `class` (Tailwind's, or the project's own) ----
  /** "a: b; c: d" -> [[a, b], [c, d]] */
  const styleOf = (/** @type {unknown} */ s) => (String(s ?? "").replace(/\/\*[\s\S]*?\*\//g, "").match(/(?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])+/g) || []).map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(":"); return /** @type {[string, string]} */ ([d.slice(0, i).trim(), d.slice(i + 1).trim()]); });
  const THEME_COLORS = [["Brand", "brand", "#6d5bd0"], ["Text", "text", "#f4f4f5"], ["Quiet text", "textMuted", "#a1a1aa"], ["Page background", "base", "#0c0c0c"], ["Card", "surface", "#141414"], ["Card, stronger", "surface2", "#1c1c1c"], ["Red", "danger", "#dc2626"], ["Green", "success", "#16a34a"], ["Amber", "warning", "#d97706"], ["Blue", "info", "#2563eb"]].map(([name, v, d]) => [name, `var(--agui-${v}, ${d})`]);
  const px = (/** @type {number[]} */ ...n) => n.map((x) => [String(x), x + "px"]);
  /** the section, the name, the CSS property, how it is shown (a colour, a size in px with ready ones, icons, a list), its values
   *  @type {[string, string, string, "color" | "px" | "icons" | "list", string[][]][]} */
  const LOOKS = [
    ["text", "Text size", "font-size", "px", px(12, 14, 16, 18, 20, 24, 30, 36, 48, 60)], ["text", "Boldness", "font-weight", "list", [["Normal", "400"], ["Medium", "500"], ["Semibold", "600"], ["Bold", "700"], ["Extra bold", "800"]]],
    ["text", "Align", "text-align", "icons", [["Left", "left"], ["Centre", "center"], ["Right", "right"]]], ["text", "Colour", "color", "color", THEME_COLORS],
    ["layout", "Width", "width", "list", [["Full", "100%"], ["Half", "50%"], ["As its content", "fit-content"]]], ["layout", "Space inside", "padding", "px", px(0, 4, 8, 12, 16, 24, 32, 48)], ["layout", "Space outside", "margin", "px", px(0, 4, 8, 12, 16, 24, 32, 48)],
    ["fill", "Background", "background", "color", THEME_COLORS],
    ["border", "Corners", "border-radius", "px", [["Square (0)", "0px"], ["Small (4)", "4px"], ["Medium (8)", "8px"], ["Large (16)", "16px"], ["Pill", "9999px"]]],
    ["border", "Border", "border", "list", [["None", "none"], ["Thin", "1px solid var(--agui-border, #3a3e45)"], ["Brand", "2px solid var(--agui-brand, #6d5bd0)"]]],
    ["border", "Shadow", "box-shadow", "list", [["None", "none"], ["Small", "0 1px 3px rgba(0, 0, 0, 0.3)"], ["Medium", "0 6px 16px rgba(0, 0, 0, 0.3)"], ["Large", "0 16px 40px rgba(0, 0, 0, 0.4)"]]],
  ];
  const LOOK_HELP = /** @type {Record<string, string>} */ ({
    "font-size": "How big the text is, in pixels.", "font-weight": "How thick the letters are.", "text-align": "Where the text stands: left, centre or right.", color: "The colour of the text. Brand, Text and Card follow the theme.",
    width: "How much of the space beside it this part takes.", padding: "Empty space between the edge of this part and what is in it (padding).", margin: "Empty space around this part, between it and its neighbours (margin).", background: "The colour behind this part.",
    "border-radius": "How round the corners are.", border: "A line around this part.", "box-shadow": "A shadow under this part, so it seems to float.",
  });
  /** a Box has its look in props of its own: they are shown in the same sections */
  const BOX = /** @type {Record<string, string>} */ (Object.fromEntries(Object.entries({
    text: ["textSize", "weight", "textAlign", "color", "font"], layout: ["direction", "columns", "gap", "align", "justify", "padding", "margin", "width", "maxWidth", "height"],
    fill: ["background", "backgroundImage"], border: ["radius", "border", "borderColor", "shadow"],
  }).flatMap(([sec, ks]) => ks.map((k) => [k, sec]))));
  /** the fields of a part's style and class, by section, or why it has none @returns {Record<string, Node[]> & { why?: string }} */
  function styleFields(/** @type {any} */ n) {
    /** @type {any} */ const out = {};
    const c = componentsOf()[n.name];
    if (n.kind === "component") {
      if (n.name === "Box" || !c) return out;
      if (["Modal", "Drawer", "BottomSheet", "Toast"].includes(n.name)) return { ...out, why: `${n.name} opens over the page: style the parts inside it, or change the theme.` };
      if (c.file) return { ...out, why: `To style ${n.name}, click a part inside it.` };
    } else if (n.kind !== "element") return out;
    const at = ed.sel || "", page = route();
    /** a value in a style: where it was; a new one before its own parts (padding before padding-left), so they keep their say */
    const put1 = (/** @type {string} */ css, /** @type {string[]} */ [k, v]) => {
      const was = styleOf(css), i = was.findIndex(([x]) => x === k), part = was.findIndex(([x]) => x.startsWith(k + "-")), next = was.filter(([x]) => x !== k);
      if (v) next.splice(i >= 0 ? i : part >= 0 ? part : next.length, 0, [k, v]);
      return next.map(([a, b]) => `${a}: ${b}`).join("; ");
    };
    // (values being saved are not in the part yet)
    const now = () => styleOf(ed.looks.filter((x) => x.at === at && x.page === page).reduce((css, x) => put1(css, [x.k, x.v]), String(n.props?.style ?? ""))), get = (/** @type {string} */ k) => now().filter(([x]) => x === k).at(-1)?.[1] ?? "";
    const put = async (/** @type {string} */ k, /** @type {string} */ v) => {
      if (v && !CSS_ok(k, v)) {
        ed.msg = `"${v}" is not a value for this.` + (LOOKS.some((l) => l[2] === k && l[3] === "px") ? " Try 16, 8 16 or 2rem." : ""); ed.kind = "bad";
        // what was typed stays, to fix it (drawn after this event: the next field has the focus by then)
        ed.wrong = { at, k, v, msg: ed.msg }; later(); return;
      }
      const look = { at, page, k, v, done: false }; ed.looks.push(look);
      // put in the style the file has when it is its turn: nothing saved before it is lost
      look.done = await act({ op: "set", at, route: page, path: "props/style", value: async (/** @type {string} */ to) => {
        const a = await call({ op: "node", route: page, at: to });
        if (!a.ok) throw new Error(a.error);
        return put1(String(a.node.props?.style ?? ""), [k, v]) || null;
      } });
      if (!look.done) { ed.looks = ed.looks.filter((x) => x !== look); draw(); }
    };
    const takes = n.kind === "component" ? textLooks(findLive(at, ed.occ)?.el) : null;
    for (const [sec, title, k, how, opts] of LOOKS) {
      if (sec === "text" && !get(k) && ((takes && !takes.has(k)) || (k === "text-align" && c?.props?.align))) continue; // (it has an Align of its own)
      const v = get(k), known = !v || opts.some(([, x]) => x === v), id = { "data-style": k, "aria-label": title };
      /** @type {Node} */ let control;
      if (how === "px") {
        const num = /^(-?[\d.]+)px$/.exec(v);
        const inp = /** @type {HTMLInputElement} */ (h("input", { ...id, value: ed.wrong?.at === at && ed.wrong.k === k && ed.wrong.msg === ed.msg ? ed.wrong.v : num ? num[1] : v, placeholder: "Default", title: v || "Default", inputmode: "decimal" }));
        inp.addEventListener("change", () => { const t = inp.value.trim(), each = t.split(/,?\s+/); put(k, each.every((x) => /^-?(\d+\.?\d*|\.\d+)(px)?$/.test(x)) ? each.map((x) => x.endsWith("px") ? x : x + "px").join(" ") : t); });
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
        const pre = /** @type {HTMLSelectElement} */ (h("select", { class: "pre", "data-pre": k, "aria-label": `${title}: ready sizes`, title: "Ready sizes" }, [h("option", { value: "" }, ["Default"]), ...opts.map(([name, x]) => h("option", { value: x, selected: x === v }, [name])), known ? null : h("option", { value: v, selected: true }, [num ? num[1] : v])]));
        pre.addEventListener("change", () => put(k, pre.value));
        control = h("div", { class: "fl" }, [inp, num || !v ? h("span", { class: "u" }, ["PX"]) : null, pre]);
      } else if (how === "icons") {
        // (the value itself is in a field of its own, the icons write to it)
        const val = /** @type {HTMLInputElement} */ (h("input", { ...id, type: "hidden", value: v }));
        val.addEventListener("change", () => put(k, val.value));
        control = h("div", { class: "seg", role: "group", "aria-label": title }, [val, ...opts.map(([name, x]) => h("button", { class: x === v ? "on" : "", "data-icon": `${k}:${x}`, title: x === v ? name + " (press to take it away)" : name, "aria-label": name, "aria-pressed": x === v ? "true" : "false", onclick: () => put(k, x === v ? "" : x) }, [icon(/** @type {"left" | "center" | "right"} */ (x))])), known ? null : h("button", { class: "on", title: "Press to take it away", onclick: () => put(k, "") }, [v])]);
      } else {
        const sel = /** @type {HTMLSelectElement} */ (h("select", { ...id, class: v ? "" : "unset" }, [h("option", { value: "" }, ["Default"]), ...opts.map(([name, x]) => h("option", { value: x, selected: x === v }, [name])), known ? null : h("option", { value: v, selected: true }, [/^#[0-9a-f]{3,8}$/i.test(v) ? v.slice(1).toUpperCase() : v])]));
        sel.addEventListener("change", () => put(k, sel.value));
        if (how === "color") {
          const pick = /** @type {HTMLInputElement} */ (h("input", { type: "color", "data-pick": k, "aria-label": `${title}: any colour`, title: "Any colour", value: /^#[0-9a-f]{6}$/i.test(v) ? v : "#888888" }));
          pick.addEventListener("change", () => put(k, pick.value));
          const sw = h("span", { class: "sw" + (v ? "" : " no") }, [pick]);
          if (v) sw.style.background = v;
          control = h("div", { class: "fl" }, [sw, sel]);
        } else control = sel;
      }
      const say = `${title}: ${LOOK_HELP[k]}`;
      if (control instanceof HTMLElement) control.dataset.help = say;
      (out[sec] ||= []).push(h("label", { title: k, "data-help": say }, [title]), control);
    }
    const cls = n.props?.class, tw = /** @type {HTMLInputElement} */ (h("input", { "data-style": "class", "aria-label": "Classes", value: typeof cls === "string" ? cls : "", placeholder: "rounded-full shadow-lg" }));
    tw.addEventListener("change", () => act({ op: "set", at, route: page, path: "props/class", value: tw.value.trim() || null }));
    tw.addEventListener("keydown", (e) => { if (e.key === "Enter") tw.blur(); });
    out.advanced = [h("label", { title: "Any Tailwind class, or one from src/styles.css. Style wins over a class.", "data-help": "CSS classes: any Tailwind class, or one from src/styles.css." }, ["CSS classes"]), cls !== undefined && typeof cls !== "string" ? h("div", { class: "bound", title: json(cls) }, ["ƒ expression"]) : tw];
    const raw = /** @type {HTMLInputElement} */ (h("input", { "data-prop": "style", "aria-label": "Style (CSS)", value: typeof n.props?.style === "string" ? n.props.style : "", placeholder: "display: flex; gap: 8px" }));
    raw.addEventListener("change", () => act({ op: "set", at, route: page, path: "props/style", value: raw.value.trim() || null }));
    raw.addEventListener("keydown", (e) => { if (e.key === "Enter") raw.blur(); });
    out.advanced.push(h("label", { title: "The style of this part, as CSS: what the sections above set, and anything else" }, ["CSS"]), raw);
    return out;
  }

  /** the text looks that change something in this component: many set the size, weight or colour of their words themselves, and a
   *  field that says "Saved" and changes nothing only confuses. Tried on the page itself, and taken back before it is painted.
   *  @type {WeakMap<Element, { size: number, takes: Set<string> }>} */
  const taking = new WeakMap();
  function textLooks(/** @type {Element | undefined} */ el) {
    // (taken off the page while it is made again: it has no style to read)
    if (!(el instanceof HTMLElement) || !el.isConnected) return null;
    // (measured again when something was put in it since, like the items of a list)
    const size = el.querySelectorAll("*").length * 1e6 + (el.textContent || "").length, had = taking.get(el);
    if (had?.size === size) return had.takes;
    // (a wrapper with no box of its own: the style is on what is in it)
    const tops = /** @type {HTMLElement[]} */ ([el]); while (tops.length === 1 && getComputedStyle(tops[0]).display === "contents" && tops[0].children.length) tops.splice(0, 1, .../** @type {any} */ (tops[0].children));
    if (!tops.every((x) => x instanceof HTMLElement)) return null;
    const worded = [el, ...el.querySelectorAll("*")].filter((x) => /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName) || [...x.childNodes].some((c) => c.nodeType === 3 && c.nodeValue?.trim())).slice(0, 200);
    const tried = /** @type {const} */ ({ "font-size": "77px", "font-weight": "350", color: "rgb(1, 2, 3)" }), keys = /** @type {(keyof typeof tried)[]} */ (Object.keys(tried)), was = tops.map((x) => x.getAttribute("style")), still = document.createElement("style");
    still.textContent = "* { transition: none !important; }"; document.head.append(still);
    /** @type {Set<string>} */ let takes;
    try {
      for (const x of tops) for (const k of keys) x.style.setProperty(k, tried[k]);
      takes = new Set(/** @type {string[]} */ (keys.filter((k) => worded.some((x) => getComputedStyle(x).getPropertyValue(k) === tried[k]))));
      // (align: do the words move? in a box as wide as its words there is nowhere to go)
      tops.forEach((x, i) => { const w = was[i]; if (w === null) x.removeAttribute("style"); else x.setAttribute("style", w); });
      const lines = worded.slice(0, 60).flatMap((x) => [...x.childNodes].filter((c) => c.nodeType === 3 && c.nodeValue?.trim())), range = document.createRange();
      const lefts = (/** @type {string} */ to) => { for (const x of tops) x.style.setProperty("text-align", to); return lines.map((c) => { range.selectNodeContents(c); return range.getBoundingClientRect().left; }); };
      const a = lefts("left"), b = lefts("right");
      if (a.some((x, i) => Math.abs(x - b[i]) > 1)) takes.add("text-align");
    } finally {
      tops.forEach((x, i) => { const w = was[i]; if (w === null) x.removeAttribute("style"); else x.setAttribute("style", w); });
      if (worded.length) void getComputedStyle(worded[0]).color; // (back as it was before transitions are on again)
      still.remove();
    }
    taking.set(el, { size, takes });
    return takes;
  }

  // ---- the look of the whole site: agui.json "theme" ----
  /** the theme's mode the page was made with, or shown last (the one in the file may be newer) */
  let pageMode = (() => { try { return localStorage.getItem("agui-theme") ? "" : document.documentElement.dataset.theme || ""; } catch { return ""; } })();
  /** what the page puts on itself for a theme, with no reload */
  function showTheme(/** @type {any} */ a) {
    const root = document.documentElement, was = pageMode || themeNow().mode || "dark";
    pageMode = a.page.mode;
    if (ed.info) ed.info.theme = a.theme;
    root.dataset.preset = a.page.preset;
    // the mode changes only when the theme's own mode did: else the page stays as the person's sun/moon button left it
    if (a.page.mode !== was) {
      root.dataset.theme = a.page.mode; root.classList.toggle("dark", a.page.mode === "dark"); root.style.colorScheme = a.page.mode;
      try { localStorage.removeItem("agui-theme"); } catch { /* storage off */ }
    }
    let el = document.getElementById("agui-theme");
    if (!el) { el = document.createElement("style"); el.id = "agui-theme"; document.head.append(el); }
    el.textContent = a.page.css;
  }
  /** @returns {Record<string, string>} */
  const themeNow = () => { const t = ed.info?.theme; return typeof t === "string" ? { preset: t } : { ...(t || {}) }; };
  /** the note's height after its button was pressed: it keeps its place, so a second click does not land on the theme that would move up there */
  let noteDone = 0;
  const setTheme = (/** @type {string} */ k, /** @type {string | null} */ v) => inTurn(async () => {
    noteDone = 0;
    ed.moving = false; ed.busy = "Saving…"; ed.msg = ""; ed.report = ""; draw();
    // (agui.json may have been changed by hand: only this one choice changes in it)
    const file = await call({}, "/__agui/editor");
    if (file.ok && ed.info) { pageMode ||= themeNow().mode || "dark"; ed.info.theme = file.theme; }
    const t = themeNow();
    if (v === null) delete t[k]; else t[k] = v;
    const keys = Object.keys(t);
    const a = await call({ op: "theme", theme: !keys.length ? null : keys.length === 1 && t.preset ? t.preset : t });
    if (a.ok) { showTheme(a); ed.saved++; if (ed.info) ed.info.own = a.own; }
    ed.busy = ""; ed.msg = a.ok ? (a.own ? `Saved in agui.json, but the colours in ${a.own.file} cover it.` : "Saved in agui.json: the whole site has this look.") : a.error; ed.kind = a.ok ? (a.own ? "warn" : "good") : "bad";
    draw();
  });
  /** the app's own CSS sets the theme's colours itself, so no theme shows: takes those lines out of it (Undo puts them back) */
  const useThemeColors = () => inTurn(async () => {
    const tall = /** @type {HTMLElement | null} */ (win.querySelector(".own-c"))?.offsetHeight || 0;
    ed.moving = false; ed.busy = "Saving…"; ed.msg = ""; ed.report = ""; pageChanged(); draw();
    const a = await call({ op: "themeColors" });
    const more = a.ok ? await showPage(a) : "";
    if (a.ok) { ed.saved++; if (ed.info) ed.info.own = a.own; }
    ed.busy = ""; ed.msg = !a.ok ? a.error : a.colors.length ? `The theme's colours show now. Undo puts yours back in ${a.file}.${more}` : `Nothing to change: ${a.file} has no such colours now.`; ed.kind = a.ok ? "good" : "bad";
    if (a.ok) noteDone = tall;
    draw();
  });
  function themeTab() {
    const all = ed.info?.themes;
    if (!all) return [h("div", { class: "muted" }, [ed.info ? "The themes could not be read." : "Reading…"])];
    const t = themeNow(), light = document.documentElement.dataset.theme === "light", off = !!ed.busy;
    const seg = (/** @type {string} */ k, /** @type {[string, string | null][]} */ opts) => h("div", { class: "seg", "data-help": k === "mode" ? "Dark or light: what a visitor sees first." : "Corners: how round buttons, cards and fields are." }, opts.map(([name, v]) => h("button", { class: (t[k] ?? null) === v ? "on" : "", "data-theme-set": `${k}:${v ?? ""}`, "aria-pressed": (t[k] ?? null) === v ? "true" : "false", disabled: off, onclick: () => setTheme(k, v) }, [name])));
    const dots = (/** @type {string} */ k, /** @type {{ name: string, color: string }[]} */ list) => list.map((c) => h("button", { class: "dot" + (t[k] === c.name ? " on" : ""), style: `background:${c.color}`, title: words(c.name), "aria-label": words(c.name), "aria-pressed": t[k] === c.name ? "true" : "false", "data-theme-set": `${k}:${c.name}`, disabled: off, onclick: () => setTheme(k, c.name) }));
    /** a heading, what is chosen, and what it changes */
    const head = (/** @type {string} */ name, /** @type {string} */ now, /** @type {string} */ about) => h("div", { class: "hd" }, [h("h5", {}, [name]), h("span", {}, [now]), h("p", {}, [about])]);
    const none = (/** @type {string} */ k) => h("button", { class: "dot own" + (t[k] ? "" : " on"), "data-theme-set": k + ":", disabled: off, title: "The theme's own", "aria-label": "The theme's own", "aria-pressed": t[k] ? "false" : "true", onclick: () => setTheme(k, null) }, [icon("theme")]);
    const own = (t.brand || "").startsWith("#"), light0 = t.mode === "light", custom = /** @type {HTMLInputElement} */ (h("input", { type: "color", disabled: off, "aria-label": "Brand: any colour", title: "Any colour", value: own ? t.brand : "#888888" }));
    custom.addEventListener("change", () => setTheme("brand", custom.value));
    const mine = ed.info.own;
    return [h("div", { class: "th" }, [
      mine ? h("div", { class: "own-c", role: "note" }, [
        h("span", { title: mine.colors.join(", ") }, [`This app sets its own colours in ${mine.file}. They cover the theme's, so a theme you pick does not show.`]),
        h("button", { "data-act": "theme-colors", disabled: off, title: `Takes these out of ${mine.file}: ${mine.colors.join(", ")}`, onclick: useThemeColors }, ["Use the theme's colours"]),
      ]) : noteDone ? h("div", { class: "own-d", style: `min-height:${noteDone}px` }, ["The theme's colours show now."]) : null,
      head("Theme", words(t.preset || "ink"), "The colours of every page. Saved in agui.json."),
      h("div", { class: "themes", "data-help": "Theme: the colours of every page." }, all.presets.map((/** @type {any} */ p) => { const on = (t.preset || "ink") === p.name, [brand, panel] = light ? p.light : p.dark; return h("button", { class: "pz" + (on ? " on" : ""), "aria-pressed": on ? "true" : "false", "data-theme-set": "preset:" + p.name, disabled: off, onclick: () => setTheme("preset", p.name === "ink" ? null : p.name) }, [h("i", { style: `background:${panel}` }, [h("i", { style: `background:${brand}` })]), words(p.name)]); })),
      head("Dark or light", light0 ? "Light" : "Dark", "What a visitor sees first."), seg("mode", [["Dark", null], ["Light", "light"]]),
      head("Brand colour", t.brand ? (own ? t.brand : words(t.brand)) : "Theme's own", "Main buttons, links and highlights."), h("div", { class: "dots", "data-help": "Brand colour: main buttons, links and highlights." }, [none("brand"), ...dots("brand", all.brands), h("span", { class: "sw" + (own ? " on" : ""), title: "Any colour" }, [custom])]),
      head("Greys", t.gray ? words(t.gray) : "Theme's own", "Backgrounds, borders and text. Each has a slight tint."), h("div", { class: "dots", "data-help": "Greys: backgrounds, borders and text. Each has a slight tint." }, [none("gray"), ...dots("gray", all.grays)]),
      head("Corners", "", "Of buttons, cards and fields."), seg("corners", [["Theme's own", null], ["Square", "square"], ["Round", "round"]]),
    ])];
  }

  /** where a new component goes: next to or inside the selected part, after the component it is a part of (its own design
   *  stays as it is), or at the end of the page. `null`: nowhere, with `why` */
  function placeFor(/** @type {any} */ a, /** @type {boolean} */ locked) {
    // (a part that cannot be read, of a page written in Markdown: why)
    if (!a) return ed.sel ? { why: ed.nodeWhy?.at === ed.sel ? ed.nodeWhy.why : "Reading the selected part…" } : { at: "/root", places: ["inside"], where: "inside", text: "at the end of the page" };
    if (locked) {
      if (a.templateOf && !instanceRepeats(a)) return { at: a.instance, places: ["after"], where: "after", text: `after this ${a.templateOf}` };
      return { why: `This part repeats: to add to it, press "Change every ${a.templateOf || a.node?.name || a.node?.tag || "item"}" in Design first.` };
    }
    const n = a.node, places = [...(a.inList ? ["before", "after"] : []), ...(n.kind !== "text" && componentsOf()[n.name]?.children?.allow !== "none" ? ["inside"] : [])];
    if (!places.length) return { why: "Nothing can be added next to this part or inside it. Select the part around it." };
    const where = ed.adding && places.includes(ed.adding) ? ed.adding : a.inList ? "after" : places[0];
    return { at: ed.sel, places, where, text: `${where} the selected ${n.name || (n.tag ? "<" + n.tag + ">" : n.kind)}` };
  }
  const componentsOf = () => /** @type {Record<string, any>} */ (ed.info?.registry?.components || {});
  /** the list of components from its start (it is another list now) */
  function listStart() { ed.palTop = 0; const l = win.querySelector(".pal .items"); if (l) l.scrollTop = 0; }
  /** every component, in its group, with its reference (what it is for, its props and events) and a button that adds it */
  function palette(/** @type {any} */ a, /** @type {boolean} */ locked) {
    const reg = componentsOf(), q = ed.q.trim().toLowerCase(), place = placeFor(a, locked);
    const about = (/** @type {string} */ k) => k === "#text" ? "Words on their own, with no component." : String(reg[k]?.semantics || reg[k]?.description || "");
    const add = (/** @type {string} */ k) => { if (place.at) act({ op: "insert", at: place.at, where: place.where, node: newNode(k) }); };
    // a name that starts with the words first, then a name that has them, then what a component is for and its other names
    const rank = (/** @type {string} */ k) => { const l = k === "#text" ? "text (plain)" : k.toLowerCase(), w = q.replace(/\s+/g, ""); return !q ? 0 : l.startsWith(q) || (w && l.startsWith(w)) ? (k === "#text" ? 1 : 0) : l.includes(q) || (w && l.includes(w)) ? 1 : (reg[k]?.synonyms || []).some((/** @type {string} */ w) => w.includes(q)) ? 2 : about(k).toLowerCase().includes(q) ? 3 : 9; };
    const group = (/** @type {string} */ k) => k === "#text" ? "Text and media" : reg[k]?.group || "Other";
    const names = ["#text", ...Object.keys(reg).sort()].filter((k) => rank(k) < 9).sort((x, y) => rank(x) - rank(y));
    const qi = /** @type {HTMLInputElement} */ (h("input", { placeholder: "Find a component", "aria-label": "Find a component", value: ed.q }));
    qi.addEventListener("input", () => { const from = qi.selectionStart, to = qi.selectionEnd; ed.q = qi.value; listStart(); typing_in = false; draw(); const again = /** @type {HTMLInputElement | null} */ (shadow.querySelector(".pal input")); again?.focus(); again?.setSelectionRange(from, to); });
    const type = (/** @type {any} */ p) => p.enum ? p.enum.map(String).join(" | ") : p.type || "any";
    const reference = (/** @type {string} */ k) => {
      const c = reg[k] || {}, props = Object.entries(c.props || {}), events = Object.entries(c.events || {});
      return h("div", { class: "ref" }, [
        h("div", { class: "what" }, [about(k)]),
        h("button", { class: "btn pri wide", disabled: !place.at || !!ed.busy, title: place.why || `Add it ${place.text}`, onclick: () => add(k) }, [place.at ? `Add ${place.text}` : "Add"]),
        c.synonyms?.length ? h("div", { class: "muted" }, [`Also called: ${c.synonyms.join(", ")}`]) : null,
        k === "#text" ? null : h("div", { class: "muted" }, [c.children?.allow === "none" ? "Holds no other parts." : "Other parts can go inside it."]),
        props.length ? h("h5", {}, ["Its options (* needed)"]) : null,
        ...props.map(([n, p]) => h("div", { class: "pr" }, [h("b", {}, [n + (p.required ? " *" : "")]), h("i", {}, [type(p) + (p.default !== undefined && p.default !== "" ? `, default ${json(p.default)}` : "")]), p.description ? h("div", {}, [p.description]) : null])),
        events.length ? h("h5", {}, ["Events"]) : null,
        ...events.map(([n, e]) => h("div", { class: "pr" }, [h("b", {}, [n]), e?.description ? h("div", {}, [e.description]) : null])),
      ]);
    };
    const row = (/** @type {string} */ k) => h("div", { class: "it" + (ed.ref === k ? " open" : ""), "data-name": k, "data-help": plain(about(k)) || null }, [
      h("div", { class: "row" }, [
        h("button", { class: "nmb", "aria-expanded": ed.ref === k ? "true" : "false", title: about(k) || "What it is for, its props and events", onclick: () => { ed.ref = ed.ref === k ? "" : k; draw(); if (ed.ref) reveal(".pal .it.open"); } }, [icon(pictureOf(k, group(k))), h("b", {}, [k === "#text" ? "Text (plain)" : reg[k]?.file ? k : partName(k)])]),
        iconBtn("plus", place.why || `Add it ${place.text}`, { class: "ib plus", disabled: !place.at || !!ed.busy, "aria-label": `Add ${k === "#text" ? "plain text" : k}`, onclick: () => add(k) }),
      ]),
      ed.ref === k ? reference(k) : null,
    ]);
    // found by words: the best first; else by group, the project's own components first
    /** @type {any[]} */ let rows;
    if (q) rows = names.map(row);
    else {
      const order = ["Your components", "Layout", "Text and media", "Inputs", "Feedback", "Data", "AI"];
      const at = (/** @type {string} */ g) => { const i = order.indexOf(g); return i < 0 ? order.length : i; };
      const groups = [...new Set(names.map(group))].sort((x, y) => at(x) - at(y) || x.localeCompare(y));
      rows = groups.flatMap((g) => { const of = names.filter((k) => group(k) === g); return [h("h5", { title: `${of.length} components` }, [g]), ...of.map(row)]; });
    }
    const items = h("div", { class: "items" }, rows.length ? rows : [h("div", { class: "muted" }, ["No component for these words."])]);
    return h("div", { class: "pal" }, [
      h("div", { class: "find" }, [icon("find"), qi]),
      h("div", { class: "to" }, [place.why || `It goes ${place.text}.`]),
      // (always there for a selected part, also with one place or while it is read, so the list below does not move under the mouse)
      ed.sel ? h("div", { class: "seg" }, ["before", "after", "inside"].map((w) => h("button", { class: place.where === w ? "on" : "", "data-where": w, "aria-pressed": place.where === w ? "true" : "false", disabled: !place.places?.includes(w), onclick: () => { ed.adding = w; draw(); } }, [w[0].toUpperCase() + w.slice(1)]))) : null,
      items,
    ]);
  }
  /** the picture beside a component's name: by what its name says, else by its group @returns {keyof typeof ICONS} */
  function pictureOf(/** @type {string} */ k, /** @type {string} */ group) {
    if (group === "Your components") return "own";
    for (const [re, ic] of /** @type {[RegExp, keyof typeof ICONS][]} */ ([[/video|audio|player/i, "play"], [/chat|message|prompt/i, "chat"], [/image|avatar|gallery|carousel|hero|logo/i, "image"], [/button|calltoaction|link/i, "press"], [/Chart|^Stats?([A-Z]|$)|Progress|Metric/, "chart"], [/date|time|calendar/i, "date"], [/check|switch|radio|toggle/i, "check"], [/select|menu|combobox/i, "choose"], [/table|grid/i, "table"], [/^#?text$|heading|badge|markdown|code|quote/i, "text"]])) if (re.test(k)) return ic;
    return /** @type {Record<string, keyof typeof ICONS>} */ ({ "Text and media": "text", Inputs: "field", Feedback: "bell", Data: "table", AI: "ai" })[group] || "box";
  }

  const TABS = /** @type {["design" | "insert" | "theme", string, keyof typeof ICONS][]} */ ([["design", "Design", "design"], ["insert", "Add", "insert"], ["theme", "Theme", "theme"]]);
  function setTab(/** @type {"design" | "insert" | "theme"} */ t) {
    // what was typed is saved first
    commit(); typing_in = false;
    if (ed.tab !== t) { ed.tab = t; const b = win.querySelector(".ed"); if (b) b.scrollTop = 0; if (t === "theme") readTheme(); noteDone = 0; }
    draw();
  }
  /** what was just opened comes into view: its end, or its start when it is taller than the panel @param {string} find */
  function reveal(find) {
    requestAnimationFrame(() => {
      const el = win.querySelector(find), box = el?.closest(".items, .ed");
      if (!el || !box) return;
      const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), over = a.bottom + 12 - b.bottom;
      if (over > 0) box.scrollTop += Math.min(over, a.top - b.top - 8);
    });
  }
  /** a part of the Design tab that opens and closes @param {string} id @param {string} title @param {(Node | null)[]} kids */
  function section(id, title, kids) {
    if (!kids.length) return null;
    const open = !!ed.open[id];
    return h("div", { class: "sec" }, [h("button", { class: "st0", "data-section": id, "aria-expanded": open ? "true" : "false", onclick: () => { commit(); ed.open[id] = !open; draw(); if (!open) reveal(`.sec:has(> [data-section="${id}"])`); } }, [title, icon("chev")]), open ? h("div", { class: "sb" }, kids) : null]);
  }
  /** the selected part: its name, what can be done with it, its fields @returns {(Node | null)[]} */
  function designTab() {
    const reg = componentsOf(), read = ed.node, a = read && { ...read, node: withGiven(read.node, ed.sel), inst: read.inst && withGiven(read.inst, read.instance) }, n = a?.node;
    if (!ed.sel) return [h("div", { class: "hint", title: o.editOnly ? "A change is checked first, then saved, and every visitor sees it." : "Every change is written to your files in src/. The compiler checks it first. Delete removes the selected part, Cmd/Ctrl+Z undoes, Esc lets go of it." }, [icon("events"), h("b", {}, ["Click a part of the page"]), h("span", {}, ["Drag it to move it."]), h("span", {}, ["Double-click a text to change it."]), ed.info?.ok ? h("button", { class: "btn", style: "margin-top:10px", "data-act": "all-parts", title: "Also the ones that do not show now, like a closed dialog", onclick: (/** @type {MouseEvent} */ e) => { select("/root"); byKeys(e); } }, ["List all parts"]) : null])];
    if (!a) return [h("div", { class: "muted" }, [ed.msg ? "" : "Reading…"])];
    const name = n.kind === "component" ? n.name : n.kind === "element" ? "<" + n.tag + ">" : n.kind === "text" ? "Text" : n.kind;
    const inWords = n.kind !== "element" ? name : /^h[1-6]$/.test(n.tag) ? "Heading" : /** @type {Record<string, string>} */ ({ p: "Paragraph", span: "Text", a: "Link", img: "Picture", button: "Button", ul: "List", ol: "List", li: "List item", div: "Group", section: "Section", nav: "Menu", input: "Input", label: "Label", video: "Video" })[n.tag] || name;
    const crumbs = [], can = !ed.busy, X = a.templateOf || name;
    for (let p = findLive(ed.sel, ed.occ)?.parent; p; p = p.parent) if (p.kind !== "text" && p.source) crumbs.unshift(p);
    // (not on the page now, like what is inside a closed dialog: what is around it is known from the file)
    if (!crumbs.length) {
      let near = around(ed.sel).slice(1);
      // (just added: the page does not have it yet, but it has what it was put in. Shown at once, or this line would come a
      // moment later and push the fields down, under the mouse)
      if (!around(ed.sel).length) for (let at = ed.sel; at && !near.length;) { at = at.slice(0, at.lastIndexOf("/")); near = around(at); }
      crumbs.push(...near.reverse());
    }
    /** @type {(Node | null)[]} */ const kids = [h("div", { class: "nm", title: (n.kind === "element" ? name + " in " : "") + a.file }, [inWords]),
      crumbs.length ? h("div", { class: "crumbs", "data-help": "The parts around this one, the outer first. Press one to select it." }, crumbs.slice(-3).flatMap((p, i) => [i ? icon("chev") : null, h("button", { title: `Select the ${label(p)} around it`, onclick: () => select(p.source, occOf(p)) }, [label(p)])])) : null];
    if (repeats(a) && !ed.design) {
      // a part that repeats: what changes only this one first (this item of the list, this component's props on the page);
      // its design (the same for all) behind a button
      const item = itemOf(a), count = copies(ed.sel) || copies(a.instance || "") || 1;
      kids.push(h("div", { class: "say", title: a.repeat ? `The list ${a.repeat.of} shows it once per item, all with the same design.` : `Its design is the same on every ${a.templateOf}.` }, [h("b", {}, [a.repeat ? `One of ${count} in a list` : `Part of ${a.templateOf}`]), item?.where?.ok || (!item && a.templateOf && !instanceRepeats(a) && a.inst) ? h("div", {}, ["What you change here changes only this one."]) : null]));
      if (item) kids.push(...itemSection(item));
      else if (a.templateOf && !instanceRepeats(a) && a.inst) kids.push(...instanceSection(a));
      kids.push(h("div", { class: "acts" }, [
        a.instance && a.templateOf ? h("button", { class: "btn", "data-act": "select-owner", title: `Select the ${a.templateOf} this part belongs to`, onclick: () => { const i = findLive(ed.sel || "", ed.occ); let p = i; while (p && p.source !== a.instance) p = p.parent; select(a.instance, p ? occOf(p) : 0); } }, [`Select ${a.templateOf}`]) : null,
        h("button", { class: "btn", "data-act": "design", title: a.repeat && !a.templateOf ? `Change the design of all ${count}: every ${X} in the list` : `Change the design of every ${X}: add, move, remove or change its parts`, onclick: () => { commit(); ed.design = true; draw(); } }, [a.repeat && !a.templateOf ? `Change all ${count}` : a.templateOf === "Layout" ? "Change the layout" : `Change every ${X}`]),
      ]));
      return kids;
    }
    if (repeats(a)) kids.push(h("div", { class: "say warn" }, [h("div", { class: "row" }, [h("span", {}, [a.repeat && !a.templateOf ? "Changing all of them in the list" : `Changing the design of every ${X}`]), h("button", { class: "btn", "data-act": "design-done", onclick: () => { commit(); ed.design = false; draw(); } }, ["Done"])])]));
    const fixed = "It is the whole page or a component's root: it cannot move, be copied or removed here";
    const tool = (/** @type {keyof typeof ICONS} */ ic, /** @type {string} */ id, /** @type {string} */ title, /** @type {() => void} */ go, free = false) => h("button", { "data-act": id, title: free || a.inList ? title : fixed, "aria-label": title, "data-help": free || a.inList ? title + "." : fixed + ".", disabled: !can || !(free || a.inList), onclick: go }, [icon(ic), h("span", {}, [{ up: "Up", down: "Down", copy: "Copy", remove: "Delete", add: "Add" }[id] || id])]);
    kids.push(h("div", { class: "tools" }, [
      tool("up", "up", "Move it up", () => act({ op: "move", dir: "up" })), tool("down", "down", "Move it down", () => act({ op: "move", dir: "down" })),
      tool("copy", "copy", "Make a copy of it", () => act({ op: "duplicate" })), tool("bin", "remove", "Remove it (Delete key)", () => act({ op: "delete" })),
      tool("plus", "add", "Add a component next to it or inside it", () => { ed.adding = null; ed.q = ""; listStart(); setTab("insert"); }, true),
    ]));
    const shut = OVER.includes(n.name) && !n.props?.open;
    if (shut) kids.push(h("div", { class: "say" }, ["Closed: it does not show on the page. Its Open says when it does (Yes, or a state)."]));
    if (holds(n)) kids.push(insideSection(n));
    const rows = (/** @type {Node[] | undefined} */ f) => f?.length ? [h("div", { class: "f" }, f)] : [], look = styleFields(n);
    /** @type {(Node | null)[]} */ const last = []; // (a Box's looks come before its many other props)
    // the fields: the component's props from the registry (those it has first), a text's value, an element's attributes
    if (n.kind === "text") kids.push(section("content", "Content", rows(field("value", { type: "string", required: true }, n.value, ((at, page) => (/** @type {any} */ x) => act({ op: "set", at, route: page, path: "value", value: x }))(ed.sel, route())))));
    else if (n.kind === "component" && reg[n.name]) {
      const all = Object.entries(reg[n.name].props || {}), box = n.name === "Box", key = ed.sel + " " + n.name;
      if (box) for (const [k, sec] of Object.entries(BOX)) { const spec = reg.Box.props[k]; if (spec) (/** @type {any} */ (look)[sec] ||= []).push(...field(k, { ...spec, box: true, color: isColour(k, spec) }, n.props?.[k])); }
      const specs = all.filter(([k]) => !box || !BOX[k]).sort(([x], [y]) => box ? 0 : readFirst(x, y));
      if (ed.first?.key !== key) ed.first = { key, names: new Set(specs.filter(([k, s]) => n.props?.[k] !== undefined || s.required || (!box && ["label", "title", "text", "variant", "size"].includes(k))).map(([k]) => k)) };
      const names = ed.first.names, top = specs.filter(([k]) => names.has(k)), rest = specs.filter((x) => !top.includes(x));
      // (the dark/light button of a top bar does its work only when its event is connected too)
      const toggle = !reg[n.name].events?.theme ? null : ((at, page) => (/** @type {any} */ v) => v === true && !n.on?.theme ? act({ op: "replace", at, route: page, node: async (/** @type {string} */ to) => { const a = await call({ op: "node", route: page, at: to }); if (!a.ok) throw new Error(a.error); return { ...a.node, props: { ...a.node.props, themeToggle: true }, on: { theme: [{ action: "theme.toggle" }], ...a.node.on } }; } }) : act({ op: "set", at, route: page, path: "props/themeToggle", value: v }))(ed.sel, route());
      const show = (/** @type {typeof specs} */ list) => list.flatMap(([k, spec]) => field(k, { ...spec, box, color: box && isColour(k, spec) }, n.props?.[k], k === "themeToggle" ? toggle : null));
      (box ? last : kids).push(section("content", box ? "More for this box" : "Content", specs.length ? [...rows([...show(top), ...(ed.more ? show(rest) : [])]), rest.length ? h("button", { class: "more", "data-act": "more", "aria-expanded": ed.more ? "true" : "false", onclick: () => { commit(); ed.more = !ed.more; draw(); } }, [ed.more ? "Fewer options" : `More options (${rest.length})`]) : null] : []));
    } else if (n.kind === "element") {
      const attrs = Object.entries(n.props || {}).filter(([k]) => k !== "style" && k !== "class");
      kids.push(section("content", "Content", rows(attrs.flatMap(([k, v]) => field(k, { type: typeof v === "number" ? "number" : "string" }, v)))));
    }
    if (look.why) kids.push(h("div", { class: "sec" }, [h("div", { class: "muted", style: "padding:12px 0;font-size:12px" }, [look.why])]));
    kids.push(section("text", "Text", rows(look.text)), section("layout", "Size and space", rows(look.layout)), section("fill", "Background", rows(look.fill)), section("border", "Corners, border, shadow", rows(look.border)), ...last);
    // its classes, and the node as JSON, for what the form does not cover (events, visible, children)
    /** @type {(Node | null)[]} */ const more = [...rows(look.advanced), h("button", { class: "more", "data-act": "json", "aria-expanded": ed.json ? "true" : "false", onclick: () => { ed.json = !ed.json; draw(); if (ed.json) reveal(".jsn"); } }, [ed.json ? "Hide JSON" : "Edit as JSON"])];
    if (ed.json) {
      // what was typed stays after a refused save, to fix it
      const ta = /** @type {HTMLTextAreaElement} */ (h("textarea", { rows: 12, id: "ed-json", "aria-label": "JSON", style: "margin-top:6px;font:12px/1.5 ui-monospace,Menlo,monospace" }, [ed.draft ?? json(n, 2)]));
      ta.addEventListener("input", () => { ed.draft = ta.value; });
      more.push(h("div", { class: "jsn" }, [ta, h("button", { class: "btn pri wide", "data-act": "save-json", disabled: !can, onclick: () => { try { act({ op: "replace", node: JSON.parse(ta.value) }); } catch (e) { ed.msg = "This is not valid JSON: " + (e instanceof Error ? e.message : String(e)); ed.kind = "bad"; draw(); } } }, ["Save JSON"])]));
    }
    kids.push(section("advanced", "For developers", more));
    return kids;
  }
  /** since when the message is there: a good one fades after a while */
  const said = { msg: "", at: 0 };
  function editWin() {
    if (!ed.info) loadInfo();
    if (!ed.msg) said.at = 0; else if (!said.at || said.msg !== ed.msg) { said.at = Date.now(); said.msg = ed.msg; }
    const bad = ed.kind === "bad" && !!ed.msg && !ed.busy, foot = [
      ed.busy ? h("div", { class: "tip st", role: "status" }, [ed.busy]) : ed.msg ? h("div", { class: "tip st " + ed.kind, role: "status", style: ed.kind === "good" ? `animation-delay:${4000 - (Date.now() - said.at)}ms` : null }, [h("span", {}, [ed.msg]), bad ? iconBtn("close", "Dismiss", { onclick: () => { ed.msg = ed.report = ""; draw(); } }) : null]) : null,
      ed.report ? h("details", { class: "tip bad rep" }, [h("summary", {}, ["Details"]), ed.report.replace(/^(\s*= allowed: .{0,160}).*$/gm, "$1 …")]) : null,
    ].filter((x) => x);
    const logout = async () => { await fetch("/__agui/logout", { method: "POST", headers: { "x-agui-edit": "1" } }); location.reload(); };
    const locked = repeats(ed.node) && !ed.design;
    const kids = ed.tab === "insert" ? [ed.info?.ok ? palette(ed.node, locked) : h("div", { class: "muted" }, [ed.info?.error || "Reading…"])] : ed.tab === "theme" ? themeTab() : designTab();
    const wide = sideNow() >= Math.min(480, sideMax());
    win.className = "win side" + (ui.big ? " big" : "");
    win.replaceChildren(
      h("div", { class: "head" }, [
        h("b", { class: "ttl" }, ["Edit"]), h("span", { class: "grow" }),
        iconBtn("undo", "Undo the last change (Cmd/Ctrl+Z)", { "data-act": "undo", disabled: !!ed.busy, onclick: undo }),
        o.editOnly ? iconBtn("out", "Log out", { "data-act": "logout", onclick: logout }) : null,
        iconBtn("max", (innerWidth > 700 ? wide : ui.big) ? "Smaller" : "Bigger", { onclick: () => { if (innerWidth > 700) ui.side = wide ? SIDE : 480; else ui.big = !ui.big; save(); draw(); } }),
        iconBtn("close", "Close", { onclick: () => { ui.open = null; save(); draw(); } })]),
      h("div", { class: "tabs", role: "tablist", "aria-label": "Edit" }, TABS.map(([id, name, ic]) => h("button", { role: "tab", "data-tab": id, "aria-selected": ed.tab === id ? "true" : "false", onclick: () => { helpText = ""; setTab(id); } }, [icon(ic), name]))),
      h("div", { class: `ed t-${ed.tab}` + (foot.length && !bad && !ed.report ? " room" : ""), role: "tabpanel" }, kids),
      helpNow() ? h("div", { class: "help" }, [helpNow()]) : "",
      ...(foot.length ? [h("div", { class: "foot" + (bad || ed.report ? " in" : "") }, foot)] : []));
    placeSel();
  }

  const TOOLS = /** @type {[keyof typeof ICONS, string][]} */ (o.editOnly ? [["edit", "Edit the page"]] : [...(TOKEN ? [["edit", "Edit the page"]] : []), ["errors", "Errors"], ["server", "Server calls"], ["graph", "Reactivity graph"], ["tree", "Components"], ["events", "Events"], ...(TOKEN ? [["source", "Page source"]] : [])]);
  // the tool that was open last time may not be here now (agui start --edit has only Edit, on the same address)
  if (!TOOLS.some(([id]) => id === ui.open)) ui.open = null;
  /** pressed with the keyboard, and what was pressed is gone now: the focus stays in the panel, at its open tab */
  const byKeys = (/** @type {MouseEvent} */ e) => { if (e.detail === 0) /** @type {HTMLElement | null} */ (win.querySelector('.tabs [aria-selected="true"]'))?.focus({ preventScroll: true }); };
  /** the control that had the focus and cannot have it now */
  let lost = "";
  function draw() {
    if (ui.open === "edit" && !TOKEN) ui.open = null;
    // while something is typed in the panel it is not drawn again: the text, the cursor and the focus stay
    if (editing_page() && ((typing_in && fieldOn()) || held || choosing)) { waiting = true; return; }
    const on = /** @type {any} */ (shadow.activeElement), f = editing_page() && on?.matches(".ed input, .ed textarea, .ed select") ? on : null, fields = () => [...win.querySelectorAll(".ed input, .ed textarea, .ed select")];
    // the same control again: by its name, else by its place
    const key = editing_page() && win.contains(on) ? ["data-prop", "data-style", "data-pre", "data-pick", "data-tab", "data-section", "data-act", "data-kid", "data-add", "data-icon"].find((k) => on.hasAttribute(k)) : null, find = key ? `[${key}="${CSS_escape(on.getAttribute(key))}"]` : on ? "" : lost;
    lost = "";
    const nth = f && !find ? fields().indexOf(/** @type {any} */ (f)) : -1, caret = f?.selectionStart ?? null, end = f?.selectionEnd ?? caret, was = ed.sel;
    drawNow();
    // a field that only had the focus has it again
    if ((find || nth >= 0) && (was === ed.sel || /data-(tab|act)/.test(find))) { const g = /** @type {any} */ (find ? win.querySelector(find) : fields()[nth]);
      // (a button that waits for its own change has it when that is done)
      if (g?.disabled) lost = find;
      else if (g && (!on || g.localName === on.localName)) { g.focus({ preventScroll: true }); try { if (caret !== null) g.setSelectionRange(caret, end); } catch { /* a number has no caret */ } } }
  }
  function drawNow() {
    drawTools(); bringOut(); placeSel();
  }
  function drawTools() {
    pageChanged(); drawn = shifts.length; dock();
    if (!editing_page()) { sl.hidden = true; closeInline(); }
    // while the page is edited, a click on a disabled control goes to what is behind it, never lost (see under)
    if (editing_page() !== !!passThrough.parentNode) { if (editing_page()) document.head.append(passThrough); else passThrough.remove(); }
    const busy = calls.some((c) => !c.done);
    const badge = (/** @type {string} */ t) => t === "errors" && errorText ? h("span", { class: "b bad" }, ["1"]) : t === "server" && busy ? h("span", { class: "b busy" }, ["…"]) : null;
    if (ui.hidden) {
      // put away: only the AGUI mark stays, and it brings the toolbar back
      bar.replaceChildren(h("button", { class: "ver btnish", title: "Show the AGUI developer tools", onclick: () => { ui.hidden = false; save(); draw(); } }, [logo(), errorText ? h("span", { class: "no" }, ["1 error"]) : null]));
      win.hidden = true; hl.hidden = true;
      return;
    }
    bar.replaceChildren(
      ...TOOLS.map(([id, title]) => h("button", { class: "ic" + (ui.open === id ? " on" : ""), title, onclick: (/** @type {MouseEvent} */ e) => { ui.open = ui.open === id ? null : id; filter = ""; editing = false; source = null; save(); draw(); if (id === "edit" && editing_page()) byKeys(e); } }, [icon(id), badge(id)])),
      h("span", { class: "sep" }), h("span", { class: "ver", title: "AGUI" + (version ? " " + version : "") }, [logo(), version ? h("span", { class: "v" }, ["v" + version]) : null]),
      h("button", { class: "ic x", title: "Hide the toolbar", onclick: () => { ui.hidden = true; ui.open = null; save(); draw(); } }, [icon("close")]));
    win.hidden = !ui.open;
    if (!ui.open) { hl.hidden = true; return; }
    const scroller = win.querySelector(".scroll, .list, .ed");
    const keep = scroller ? scroller.scrollTop : 0;
    // the list of components is where it is now (its scroll event comes later), and has that place again at once: a press
    // between the two would land on the component of another row
    const list = win.querySelector(".pal .items");
    if (list) ed.palTop = list.scrollTop;
    if (ui.open === "edit" && TOKEN) editWin(); else if (ui.open === "errors") errorsWin(); else if (ui.open === "server") serverWin(); else if (ui.open === "graph") graphWin(); else if (ui.open === "tree") componentsWin(); else if (ui.open === "source" && TOKEN) sourceWin(); else eventsWin();
    const again = win.querySelector(".scroll, .list, .ed");
    if (again) again.scrollTop = keep;
    const listAgain = win.querySelector(".pal .items");
    if (listAgain) listAgain.scrollTop = ed.palTop;
    // while parts move, are added or removed, a field could end up belonging to another part: no typing until it is done
    if (ui.open === "edit" && ed.busy && ed.moving) for (const f of win.querySelectorAll(".f")) /** @type {HTMLElement} */ (f).inert = true;
    if (editing) /** @type {HTMLTextAreaElement | null} */ (shadow.getElementById("edit"))?.focus();
  }

  bind();
  draw();
  return {
    /** (agui dev) the page was made again from the files */
    changed() { readTheme(); staleSource(); },
    /** the compiler's report when a save has errors, or null when it is good again @param {string | null} text */
    errors(text) {
      const had = errorText;
      errorText = text;
      if (text && text !== had) { ui.open = "errors"; ui.hidden = false; }
      else if (!text && had && ui.open === "errors") ui.open = null;
      if (text) staleSource();
      draw();
    },
  };
}

/** CSS.escape where it exists (a data-id holds ':' and other signs) @param {string} s */
function CSS_escape(s) { return typeof globalThis.CSS?.escape === "function" ? globalThis.CSS.escape(s) : s.replace(/["\\]/g, "\\$&"); }
/** a value this property takes (an unknown word would be written and do nothing) @param {string} k @param {string} v */
function CSS_ok(k, v) { return typeof globalThis.CSS?.supports !== "function" || globalThis.CSS.supports(k, v); }
