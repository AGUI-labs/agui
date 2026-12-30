import { D as e, I as t, M as n, p as r, t as i } from "./chunks/web-eTrTSiU0.js";
import { n as a } from "./chunks/lazy-part-E9PuX6qS.js";
// \0virtual:agui-kit-index
var o = {
	plans: {
		Button: {
			plan: {
				ok: !0,
				name: "Button",
				module: "components/_common/button",
				export: "Button",
				props: [
					{
						agui: "variant",
						to: "variant",
						type: "string"
					},
					{
						agui: "size",
						to: "size",
						type: "string"
					},
					{
						agui: "disabled",
						to: "disabled",
						type: "boolean"
					},
					{
						agui: "loading",
						to: "loading",
						type: "boolean"
					}
				],
				childrenFrom: "label",
				fixed: {},
				events: []
			},
			children: !1
		},
		Spinner: {
			plan: {
				ok: !0,
				name: "Spinner",
				module: "components/_common/spinner",
				export: "Spinner",
				props: [{
					agui: "size",
					to: "size",
					type: "number"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		Skeleton: {
			plan: {
				ok: !0,
				name: "Skeleton",
				module: "components/_common/skeleton",
				export: "Skeleton.Text",
				props: [{
					agui: "lines",
					to: "lines",
					type: "number"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		EmptyState: {
			plan: {
				ok: !0,
				name: "EmptyState",
				module: "components/_common/emptyState",
				export: "EmptyState",
				props: [{
					agui: "title",
					to: "title",
					type: "string"
				}, {
					agui: "message",
					to: "description",
					type: "string"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		Copyable: {
			plan: {
				ok: !0,
				name: "Copyable",
				module: "components/_common/copyable",
				export: "Copyable",
				props: [{
					agui: "value",
					to: "value",
					type: "string"
				}, {
					agui: "display",
					to: "display",
					type: "string"
				}],
				childrenFrom: null,
				fixed: {
					showOnHover: !1,
					iconPosition: "end"
				},
				events: []
			},
			children: !1
		},
		CodeBlock: {
			plan: {
				ok: !0,
				name: "CodeBlock",
				module: "components/_common/codeBlock",
				export: "CodeBlock",
				props: [
					{
						agui: "code",
						to: "code",
						type: "string"
					},
					{
						agui: "language",
						to: "language",
						type: "string"
					},
					{
						agui: "title",
						to: "title",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AIMessage: {
			plan: {
				ok: !0,
				name: "AIMessage",
				module: "components/_common/ai",
				export: "AIMessage",
				props: [
					{
						agui: "role",
						to: "role",
						type: "string"
					},
					{
						agui: "content",
						to: "content",
						type: "string"
					},
					{
						agui: "streaming",
						to: "streaming",
						type: "boolean"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "regenerate",
					callback: "onRegenerate",
					fields: []
				}]
			},
			children: !1
		},
		AIThinking: {
			plan: {
				ok: !0,
				name: "AIThinking",
				module: "components/_common/ai",
				export: "AIThinking",
				props: [
					{
						agui: "title",
						to: "title",
						type: "string"
					},
					{
						agui: "durationLabel",
						to: "durationLabel",
						type: "string"
					},
					{
						agui: "streaming",
						to: "streaming",
						type: "boolean"
					},
					{
						agui: "steps",
						to: "steps",
						type: "array"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AIToolCall: {
			plan: {
				ok: !0,
				name: "AIToolCall",
				module: "components/_common/ai",
				export: "AIToolCall",
				props: [
					{
						agui: "toolName",
						to: "toolName",
						type: "string"
					},
					{
						agui: "status",
						to: "status",
						type: "string"
					},
					{
						agui: "durationMs",
						to: "durationMs",
						type: "number"
					},
					{
						agui: "args",
						to: "args",
						type: "string"
					},
					{
						agui: "result",
						to: "result",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AIContext: {
			plan: {
				ok: !0,
				name: "AIContext",
				module: "components/_common/ai",
				export: "AIContext",
				props: [
					{
						agui: "usedTokens",
						to: "usedTokens",
						type: "number"
					},
					{
						agui: "maxTokens",
						to: "maxTokens",
						type: "number"
					},
					{
						agui: "inputTokens",
						to: "inputTokens",
						type: "number"
					},
					{
						agui: "outputTokens",
						to: "outputTokens",
						type: "number"
					},
					{
						agui: "cachedTokens",
						to: "cachedTokens",
						type: "number"
					},
					{
						agui: "modelName",
						to: "modelName",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AIConfirmation: {
			plan: {
				ok: !0,
				name: "AIConfirmation",
				module: "components/_common/ai",
				export: "AIConfirmation",
				props: [
					{
						agui: "title",
						to: "title",
						type: "string"
					},
					{
						agui: "description",
						to: "description",
						type: "string"
					},
					{
						agui: "command",
						to: "command",
						type: "string"
					},
					{
						agui: "state",
						to: "state",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "approve",
					callback: "onApprove",
					fields: []
				}, {
					agui: "deny",
					callback: "onDeny",
					fields: []
				}]
			},
			children: !1
		},
		AIPlan: {
			plan: {
				ok: !0,
				name: "AIPlan",
				module: "components/_common/ai",
				export: "AIPlan",
				props: [{
					agui: "title",
					to: "title",
					type: "string"
				}, {
					agui: "steps",
					to: "steps",
					type: "array"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AISuggestions: {
			plan: {
				ok: !0,
				name: "AISuggestions",
				module: "components/_common/ai",
				export: "AISuggestions",
				props: [{
					agui: "items",
					to: "items",
					type: "array"
				}],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "select",
					callback: "onSelect",
					fields: ["prompt"]
				}]
			},
			children: !1
		},
		AISources: {
			plan: {
				ok: !0,
				name: "AISources",
				module: "components/_common/ai",
				export: "AISources",
				props: [{
					agui: "sources",
					to: "sources",
					type: "array"
				}, {
					agui: "defaultOpen",
					to: "defaultOpen",
					type: "boolean"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		AIModelSelector: {
			plan: {
				ok: !0,
				name: "AIModelSelector",
				module: "components/_common/ai",
				export: "AIModelSelector",
				props: [{
					agui: "models",
					to: "models",
					type: "array"
				}, {
					agui: "value",
					to: "value",
					type: "string"
				}],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "change",
					callback: "onChange",
					fields: ["value"]
				}]
			},
			children: !1
		},
		OTPInput: {
			plan: {
				ok: !0,
				name: "OTPInput",
				module: "components/_common/otpInput",
				export: "OTPInput",
				props: [
					{
						agui: "length",
						to: "length",
						type: "number"
					},
					{
						agui: "value",
						to: "initialValue",
						type: "string"
					},
					{
						agui: "mode",
						to: "mode",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "complete",
					callback: "onComplete",
					fields: ["value"]
				}]
			},
			children: !1
		},
		SolidLoader: {
			plan: {
				ok: !0,
				name: "SolidLoader",
				module: "components/_common/loader",
				export: "SolidLoader",
				props: [{
					agui: "size",
					to: "size",
					type: "number"
				}, {
					agui: "label",
					to: "label",
					type: "string"
				}],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		VideoPlayer: {
			plan: {
				ok: !0,
				name: "VideoPlayer",
				module: "components/_common/videoPlayer",
				export: "VideoPlayer",
				props: [
					{
						agui: "src",
						to: "src",
						type: "string"
					},
					{
						agui: "poster",
						to: "poster",
						type: "string"
					},
					{
						agui: "title",
						to: "title",
						type: "string"
					},
					{
						agui: "muted",
						to: "muted",
						type: "boolean"
					},
					{
						agui: "loop",
						to: "loop",
						type: "boolean"
					},
					{
						agui: "autoPlay",
						to: "autoPlay",
						type: "boolean"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		Activity: {
			plan: {
				ok: !0,
				name: "Activity",
				module: "components/_common/activity",
				export: "Activity",
				props: [
					{
						agui: "items",
						to: "items",
						type: "array"
					},
					{
						agui: "replyLabel",
						to: "replyLabel",
						type: "string"
					},
					{
						agui: "dismissLabel",
						to: "dismissLabel",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "reply",
					callback: "onReply",
					fields: ["id"]
				}, {
					agui: "dismiss",
					callback: "onDismiss",
					fields: ["id"]
				}]
			},
			children: !1
		},
		UnicodeSpinner: {
			plan: {
				ok: !0,
				name: "UnicodeSpinner",
				module: "components/_common/unicodeSpinner",
				export: "UnicodeSpinner",
				props: [
					{
						agui: "name",
						to: "name",
						type: "string"
					},
					{
						agui: "label",
						to: "label",
						type: "string"
					},
					{
						agui: "shimmerLabel",
						to: "shimmerLabel",
						type: "boolean"
					},
					{
						agui: "size",
						to: "size",
						type: "number"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		BottomActionBar: {
			plan: {
				ok: !0,
				name: "BottomActionBar",
				module: "components/_common/bottomActionBar",
				export: "BottomActionBar",
				props: [{
					agui: "open",
					to: "open",
					type: "boolean"
				}, {
					agui: "floating",
					to: "floating",
					type: "boolean"
				}],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "dismiss",
					callback: "onDismiss",
					fields: []
				}]
			},
			children: !0
		},
		Draggable: {
			plan: {
				ok: !0,
				name: "Draggable",
				module: "components/_common/draggable",
				export: "Draggable",
				props: [
					{
						agui: "axis",
						to: "axis",
						type: "string"
					},
					{
						agui: "grid",
						to: "grid",
						type: "number"
					},
					{
						agui: "disabled",
						to: "disabled",
						type: "boolean"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "dragStart",
					callback: "onDragStart",
					fields: ["x", "y"]
				}, {
					agui: "dragEnd",
					callback: "onDragEnd",
					fields: ["x", "y"]
				}]
			},
			children: !0
		},
		StickyNotes: {
			plan: {
				ok: !0,
				name: "StickyNotes",
				module: "components/_common/stickyNotes",
				export: "StickyNotes",
				props: [
					{
						agui: "notes",
						to: "notes",
						type: "array"
					},
					{
						agui: "addOnClick",
						to: "addOnClick",
						type: "boolean"
					},
					{
						agui: "showToolbar",
						to: "showToolbar",
						type: "boolean"
					},
					{
						agui: "defaultAuthor",
						to: "defaultAuthor",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [
					{
						agui: "addNote",
						callback: "onAddNote",
						fields: [
							"id",
							"x",
							"y",
							"content"
						]
					},
					{
						agui: "deleteNote",
						callback: "onDeleteNote",
						fields: ["id"]
					},
					{
						agui: "toggleResolve",
						callback: "onToggleResolve",
						fields: ["id"]
					}
				]
			},
			children: !0
		},
		AIArtifact: {
			plan: {
				ok: !0,
				name: "AIArtifact",
				module: "components/_common/ai",
				export: "AIArtifact",
				props: [
					{
						agui: "title",
						to: "title",
						type: "string"
					},
					{
						agui: "subtitle",
						to: "subtitle",
						type: "string"
					},
					{
						agui: "language",
						to: "language",
						type: "string"
					},
					{
						agui: "code",
						to: "code",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: []
			},
			children: !1
		},
		Signature: {
			plan: {
				ok: !0,
				name: "Signature",
				module: "components/_common/signature",
				export: "Signature",
				props: [
					{
						agui: "title",
						to: "title",
						type: "string"
					},
					{
						agui: "description",
						to: "description",
						type: "string"
					},
					{
						agui: "agreementText",
						to: "agreementText",
						type: "string"
					},
					{
						agui: "validationMessage",
						to: "validationMessage",
						type: "string"
					},
					{
						agui: "submitLabel",
						to: "submitLabel",
						type: "string"
					},
					{
						agui: "cancelLabel",
						to: "cancelLabel",
						type: "string"
					}
				],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "sign",
					callback: "onSign",
					fields: ["dataUrl", "agreed"]
				}, {
					agui: "cancel",
					callback: "onCancel",
					fields: []
				}]
			},
			children: !1
		},
		VoiceRecorder: {
			plan: {
				ok: !0,
				name: "VoiceRecorder",
				module: "components/_common/voiceRecorder",
				export: "VoiceRecorder",
				props: [],
				childrenFrom: null,
				fixed: {},
				events: [
					{
						agui: "start",
						callback: "onStart",
						fields: []
					},
					{
						agui: "pause",
						callback: "onPause",
						fields: ["elapsedMs"]
					},
					{
						agui: "stop",
						callback: "onStop",
						fields: ["elapsedMs"]
					}
				]
			},
			children: !1
		},
		TextEditor: {
			plan: {
				ok: !0,
				name: "TextEditor",
				module: "components/_common/textEditor",
				export: "TextEditor",
				props: [{
					agui: "placeholder",
					to: "placeholder",
					type: "string"
				}, {
					agui: "disabled",
					to: "disabled",
					type: "boolean"
				}],
				childrenFrom: null,
				fixed: {},
				events: [{
					agui: "send",
					callback: "onSend",
					fields: ["text"]
				}, {
					agui: "change",
					callback: "onChange",
					fields: ["text"]
				}]
			},
			children: !1
		}
	},
	hand: {
		Column: {
			file: "core",
			mods: []
		},
		Stack: {
			file: "core",
			mods: []
		},
		Row: {
			file: "core",
			mods: []
		},
		Grid: {
			file: "core",
			mods: []
		},
		Card: {
			file: "core",
			mods: ["card"]
		},
		Heading: {
			file: "core",
			mods: []
		},
		Text: {
			file: "core",
			mods: []
		},
		Badge: {
			file: "core",
			mods: ["pills"]
		},
		Divider: {
			file: "core",
			mods: []
		},
		Button: {
			file: "core",
			mods: ["button"]
		},
		Input: {
			file: "core",
			mods: ["label"]
		},
		Checkbox: {
			file: "core",
			mods: []
		},
		Switch: {
			file: "core",
			mods: ["switch"]
		},
		Progress: {
			file: "core",
			mods: ["progress"]
		},
		Accordion: {
			file: "core",
			mods: ["accordion"]
		},
		Image: {
			file: "core",
			mods: ["image"]
		},
		Spinner: {
			file: "core",
			mods: ["spinner"]
		},
		EmptyState: {
			file: "core",
			mods: ["emptyState"]
		},
		Table: {
			file: "core",
			mods: []
		},
		Skeleton: {
			file: "core",
			mods: []
		},
		Avatar: {
			file: "core",
			mods: ["image"]
		},
		Tooltip: {
			file: "core",
			mods: ["tooltip"]
		},
		Modal: {
			file: "core",
			mods: []
		},
		Select: {
			file: "core",
			mods: []
		},
		DatePicker: {
			file: "core",
			mods: ["datePicker"]
		},
		Drawer: {
			file: "core",
			mods: []
		},
		Label: {
			file: "core",
			mods: ["label"]
		},
		Dropdown: {
			file: "core",
			mods: []
		},
		ContextMenu: {
			file: "core",
			mods: ["contextMenu"]
		},
		BottomSheet: {
			file: "core",
			mods: []
		},
		Stepper: {
			file: "core",
			mods: []
		},
		Footer: {
			file: "core",
			mods: ["footer"]
		},
		Popover: {
			file: "core",
			mods: ["popover"]
		},
		Breadcrumb: {
			file: "core",
			mods: ["fileTree"]
		},
		FileTree: {
			file: "core",
			mods: ["fileTree"]
		},
		Tabs: {
			file: "core",
			mods: []
		},
		MultiSelect: {
			file: "core",
			mods: ["multiSelect"]
		},
		TimePicker: {
			file: "core",
			mods: ["timePicker"]
		},
		StatusDot: {
			file: "core",
			mods: ["statusDot"]
		},
		Copyable: {
			file: "core",
			mods: ["copyable"]
		},
		Sidebar: {
			file: "extra",
			mods: ["tooltip"]
		},
		SidebarPanel: {
			file: "extra",
			mods: ["sidebarPanel"]
		},
		SidebarListItem: {
			file: "extra",
			mods: ["sidebarPanel"]
		},
		SidebarEmptyState: {
			file: "extra",
			mods: []
		},
		Pills: {
			file: "extra",
			mods: ["pills"]
		},
		InlineCitation: {
			file: "extra",
			mods: ["inlineCitation"]
		},
		DiffViewer: {
			file: "extra",
			mods: ["diffViewer"]
		},
		ResizableSplit: {
			file: "extra",
			mods: ["resizable"]
		},
		Carousel: {
			file: "extra",
			mods: ["carousel"]
		},
		BottomNavbar: {
			file: "extra",
			mods: ["bottomNavbar"]
		},
		VirtualizedTable: {
			file: "extra",
			mods: ["virtualizedTable"]
		},
		Kanban: {
			file: "extra",
			mods: ["kanban"]
		},
		Highlighter: {
			file: "extra",
			mods: ["highlighter"]
		},
		PromptInput: {
			file: "extra",
			mods: ["promptInput"]
		},
		Canvas: {
			file: "extra",
			mods: ["canvas"]
		},
		Toast: {
			file: "extra",
			mods: []
		},
		HorizontalSlider: {
			file: "extra",
			mods: []
		},
		FileUpload: {
			file: "extra",
			mods: ["uploadMedia"]
		},
		Navbar: {
			file: "landing",
			mods: []
		},
		Hero: {
			file: "landing",
			mods: []
		},
		Section: {
			file: "landing",
			mods: []
		},
		Feature: {
			file: "landing",
			mods: []
		},
		PricingPlan: {
			file: "landing",
			mods: []
		},
		Testimonial: {
			file: "landing",
			mods: []
		},
		CallToAction: {
			file: "landing",
			mods: []
		}
	}
};
// src/agui/web/src/mapping.js
function s(e, t) {
	if (t != null) {
		if (e === "boolean") return t === !0;
		if (e === "number") {
			let e = Number(t);
			return Number.isFinite(e) ? e : void 0;
		}
		return e === "string" ? String(t) : t;
	}
}
function c(e, t) {
	if (!e.length) return;
	let n = t[0], r = n && typeof n == "object" && "target" in n && "type" in n;
	if (e.length === 1) {
		let t = e[0];
		return n && typeof n == "object" && !r && !Array.isArray(n) && t in n ? { [t]: n[t] } : { [t]: r ? n.currentTarget?.[t] ?? n.target?.[t] : n };
	}
	let i = {};
	for (let t of e) i[t] = n?.[t];
	return i;
}
function l(e, t) {
	return String(t).split(".").reduce((e, t) => e == null ? e : e[t], e);
}
// src/agui/mapped-core.tsx
function u(n, r, a) {
	let o = n && l(n, r.export);
	if (!o) throw Error(`${r.name}: '${r.export}' not found in ${r.module}`);
	return (n) => {
		let l = { ...r.fixed };
		for (let e of r.props) Object.defineProperty(l, e.to, {
			enumerable: !0,
			get: () => s(e.type, n.p(e.agui))
		});
		for (let e of r.events) l[e.callback] = (...t) => n.emit(e.agui, c(e.fields, t));
		if (r.childrenFrom) {
			let e = r.childrenFrom;
			Object.defineProperty(l, "children", {
				enumerable: !0,
				get: () => s("string", n.p(e)) ?? ""
			});
		} else a && Object.defineProperty(l, "children", {
			enumerable: !0,
			get: () => n.children
		});
		return e(i, t({ component: o }, l));
	};
}
// src/agui/solidAdapt.tsx
function d(e) {
	return (t) => {
		let i = { ...t.props }, a = /* @__PURE__ */ new Map(), o = (e) => {
			let t = a.get(e);
			return t || (t = n(i[e]), a.set(e, t)), t[0]();
		}, s = document.createElement("div");
		s.style.display = "contents";
		let c = document.createElement("div");
		c.style.display = "contents";
		let l = [], [u, d] = n([]), f = new MutationObserver((e) => {
			for (let t of e) if (t.target === c) for (let e of t.addedNodes) l.includes(e) || l.push(e);
			let t = l.filter((e) => e.parentNode !== null);
			(t.length !== l.length || e.some((e) => e.target === c && e.addedNodes.length)) && (l = t, d(() => l.slice()));
		});
		f.observe(c, { childList: !0 }), f.observe(s, {
			childList: !0,
			subtree: !0
		});
		let p = r(() => e({
			p: o,
			emit: t.emit,
			children: c,
			get parts() {
				return u();
			}
		}), s);
		return {
			el: s,
			mount: c,
			set: (e, t) => {
				i[e] = t, a.get(e)?.[1](() => t);
			},
			dispose: () => {
				f.disconnect(), p();
			}
		};
	};
}
// src/agui/kit-lazy.ts
var f = /* #__PURE__ */ Object.assign({
	"../components/_common/a11y/index.tsx": () => import("./chunks/a11y-itUv9I5s.js"),
	"../components/_common/accordion/index.tsx": () => import("./chunks/accordion-aP5GJUWG.js"),
	"../components/_common/activity/index.tsx": () => import("./chunks/activity-B6cDN_ln.js"),
	"../components/_common/ai/index.tsx": () => import("./chunks/ai-Cc-yw7ug.js"),
	"../components/_common/avatar/index.tsx": () => import("./chunks/avatar-DeK891jd.js"),
	"../components/_common/bottomActionBar/index.tsx": () => import("./chunks/bottomActionBar-Cu6sM1_b.js"),
	"../components/_common/bottomNavbar/index.tsx": () => import("./chunks/bottomNavbar-_PXRihdn.js"),
	"../components/_common/bottomSheet/index.tsx": () => import("./chunks/bottomSheet-BBR6M6wv.js"),
	"../components/_common/breadcrumb/index.tsx": () => import("./chunks/breadcrumb-Br8GYwLn.js"),
	"../components/_common/button/index.tsx": () => import("./chunks/button-rFkBUlHj.js").then((e) => e.n),
	"../components/_common/canvas/index.tsx": () => import("./chunks/canvas-XK6fYznW.js"),
	"../components/_common/card/index.tsx": () => import("./chunks/card-Butu04L6.js"),
	"../components/_common/carousel/index.tsx": () => import("./chunks/carousel-re9aiusd.js"),
	"../components/_common/checkbox/index.tsx": () => import("./chunks/checkbox-BxByhahE.js"),
	"../components/_common/codeBlock/index.tsx": () => import("./chunks/codeBlock-DCoe9tEa.js"),
	"../components/_common/container/index.tsx": () => import("./chunks/container-0pAwwl-a.js").then((e) => e.n),
	"../components/_common/contextMenu/index.tsx": () => import("./chunks/contextMenu-DMppjDzw.js"),
	"../components/_common/copyable/index.tsx": () => import("./chunks/copyable-BvIoymZu.js"),
	"../components/_common/datePicker/index.tsx": () => import("./chunks/datePicker-DwRJIFeq.js"),
	"../components/_common/diffViewer/index.tsx": () => import("./chunks/diffViewer-CMtM0RXz.js"),
	"../components/_common/draggable/index.tsx": () => import("./chunks/draggable-E8rxBtxi.js"),
	"../components/_common/drawer/index.tsx": () => import("./chunks/drawer-DhoykPUk.js"),
	"../components/_common/dropdown/index.tsx": () => import("./chunks/dropdown-DubXm0uD.js"),
	"../components/_common/emptyState/index.tsx": () => import("./chunks/emptyState-agr0Rg5_.js"),
	"../components/_common/errorBoundary/index.tsx": () => import("./chunks/errorBoundary-C6ykUN8Y.js"),
	"../components/_common/expand/index.tsx": () => import("./chunks/expand-BmncpQk2.js"),
	"../components/_common/fileTree/index.tsx": () => import("./chunks/fileTree-4cauJhMV.js"),
	"../components/_common/footer/index.tsx": () => import("./chunks/footer-99oCq7CJ.js"),
	"../components/_common/form/index.tsx": () => import("./chunks/form-BIlgnfMr.js"),
	"../components/_common/highlighter/index.tsx": () => import("./chunks/highlighter-BfYbtC48.js"),
	"../components/_common/horizontalSlider/index.tsx": () => import("./chunks/horizontalSlider-BLMMOiFF.js").then((e) => e.n),
	"../components/_common/image/index.tsx": () => import("./chunks/image-KEra9HAF.js"),
	"../components/_common/inlineCitation/index.tsx": () => import("./chunks/inlineCitation-BMA0d82k.js"),
	"../components/_common/inputField/index.tsx": () => import("./chunks/inputField-Bx2M-hHy.js"),
	"../components/_common/kanban/index.tsx": () => import("./chunks/kanban-CBzF3wo3.js"),
	"../components/_common/label/index.tsx": () => import("./chunks/label-CcrpoIDe.js"),
	"../components/_common/loader/index.tsx": () => import("./chunks/loader-BU60DLGu.js"),
	"../components/_common/modal/index.ts": () => import("./chunks/modal-DF0dhHin.js"),
	"../components/_common/motion/index.tsx": () => import("./chunks/motion-CZqzEhzE.js"),
	"../components/_common/multiSelect/index.tsx": () => import("./chunks/multiSelect-CeZtYFl6.js"),
	"../components/_common/otpInput/index.tsx": () => import("./chunks/otpInput-LlTuafUJ.js"),
	"../components/_common/pills/index.tsx": () => import("./chunks/pills-D-UxX9Pu.js"),
	"../components/_common/popover/index.tsx": () => import("./chunks/popover-CaC-xJw7.js"),
	"../components/_common/progress/index.tsx": () => import("./chunks/progress-CbLpIXKa.js"),
	"../components/_common/promptInput/index.tsx": () => import("./chunks/promptInput-vE3vyi7C.js"),
	"../components/_common/resizable/index.tsx": () => import("./chunks/resizable-Chqt-_5I.js"),
	"../components/_common/select/index.tsx": () => import("./chunks/select-COSAq5Lr.js"),
	"../components/_common/sidebar/index.tsx": () => import("./chunks/sidebar-CJ094xVE.js"),
	"../components/_common/sidebarPanel/index.tsx": () => import("./chunks/sidebarPanel-BWFQqk6J.js"),
	"../components/_common/signature/index.tsx": () => import("./chunks/signature-DJLpOPVu.js"),
	"../components/_common/skeleton/index.tsx": () => import("./chunks/skeleton-DsPzOwhe.js"),
	"../components/_common/slot/index.tsx": () => import("./chunks/slot-Dz7m-5bG.js"),
	"../components/_common/sooner/index.tsx": () => import("./chunks/sooner-B43gyWSe.js").then((e) => e.n),
	"../components/_common/spinner/index.tsx": () => import("./chunks/spinner-Ctsl44Ge.js").then((e) => e.n),
	"../components/_common/statusDot/index.tsx": () => import("./chunks/statusDot-BYayfF_p.js"),
	"../components/_common/stepper/index.tsx": () => import("./chunks/stepper-DKmgwx_q.js"),
	"../components/_common/stickyNotes/index.tsx": () => import("./chunks/stickyNotes-CJ52M3Y7.js"),
	"../components/_common/switch/index.tsx": () => import("./chunks/switch-D1tHz3fS.js"),
	"../components/_common/table/index.tsx": () => import("./chunks/table-B0HGF1F0.js"),
	"../components/_common/tabs/index.tsx": () => import("./chunks/tabs-BOwDxtVj.js"),
	"../components/_common/text/index.tsx": () => import("./chunks/text-Cp6whIF5.js"),
	"../components/_common/textEditor/index.tsx": () => import("./chunks/textEditor-DuzvG4P6.js"),
	"../components/_common/timePicker/index.tsx": () => import("./chunks/timePicker-CyoskBG-.js"),
	"../components/_common/tooltip/index.tsx": () => import("./chunks/tooltip-BHwP5aUE.js"),
	"../components/_common/unicodeSpinner/index.tsx": () => import("./chunks/unicodeSpinner-C85gne9e.js"),
	"../components/_common/uploadMedia/index.tsx": () => import("./chunks/uploadMedia-CjEj4r7I.js"),
	"../components/_common/videoPlayer/index.tsx": () => import("./chunks/videoPlayer-B195gPzC.js"),
	"../components/_common/virtualizedTable/index.tsx": () => import("./chunks/virtualizedTable-Yolifl4h.js"),
	"../components/_common/voiceRecorder/index.tsx": () => import("./chunks/voiceRecorder-CZjvxtNy.js"),
	"../components/_common/wasm/index.tsx": () => import("./chunks/wasm-DygEtGtB.js"),
	"../components/_common/webgpu/index.tsx": () => import("./chunks/webgpu-Dma7V2Mt.js")
}), p = {
	core: () => import("./chunks/components-core-CDXC1Znr.js").then((e) => e.CORE),
	extra: () => import("./chunks/components-extra-DJvDeXK6.js").then((e) => e.EXTRA),
	landing: () => import("./chunks/components-landing-Dq_onzSu.js").then((e) => e.LANDING)
}, m = o.plans, h = o.hand, g = (e) => f[`../components/_common/${e}/index.tsx`] ? `../components/_common/${e}/index.tsx` : `../components/_common/${e}/index.ts`, _ = /* @__PURE__ */ new Map();
async function v(e) {
	let t = [...new Set(e)].filter((e) => !_.has(e) && (e in h || e in m)), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = [];
	for (let e of t) if (e in h) {
		let { file: t, mods: r } = h[e];
		n.has(t) || n.set(t, p[t]());
		for (let e of r) f[g(e)] && i.push(a(e, f[g(e)]));
	} else {
		let t = `../${m[e].plan.module}/index.tsx`;
		if (!f[t]) throw Error(`${e}: no library module ${m[e].plan.module}`);
		r.has(t) || r.set(t, f[t]());
	}
	await Promise.all(i);
	let [o, s] = await Promise.all([Promise.all([...n].map(async ([e, t]) => [e, await t])), Promise.all([...r].map(async ([e, t]) => [e, await t]))]), c = Object.fromEntries(o), l = Object.fromEntries(s);
	for (let e of t) if (!_.has(e)) {
		if (e in h) {
			let t = c[h[e].file]?.[e];
			if (!t) throw Error(`${e}: not in the hand-written file '${h[e].file}'`);
			_.set(e, d(t));
		} else {
			let { plan: t, children: n } = m[e];
			_.set(e, d(u(l[`../${t.module}/index.tsx`], t, n)));
		}
	}
}
var y = /* @__PURE__ */ new Set([...Object.keys(m), ...Object.keys(h)]), b = Object.fromEntries([...y].sort().map((e) => [e, (t) => {
	let n = _.get(e);
	if (!n) throw Error(`solidKit: ${e} is not loaded yet; await solidKit.load([...names]) first (the AGUI host does)`);
	return n(t);
}]));
Object.defineProperty(b, "load", {
	value: v,
	enumerable: !1
});
export { b as solidKit };
