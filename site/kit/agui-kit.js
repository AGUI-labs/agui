import { D as e, I as t, M as n, p as r, t as i } from "./chunks/web-xPzp5dZ2.js";
import { n as a } from "./chunks/components-shared-D21q572W.js";
import { n as o } from "./chunks/lazy-part-CUHL0Zh9.js";
import { t as s } from "./chunks/first-drawing-B-zcfgEu.js";
// \0virtual:agui-kit-index
var c = {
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
			file: "basic",
			mods: []
		},
		Stack: {
			file: "basic",
			mods: []
		},
		Row: {
			file: "basic",
			mods: []
		},
		Grid: {
			file: "basic",
			mods: []
		},
		Card: {
			file: "basic",
			mods: ["card"]
		},
		Heading: {
			file: "basic",
			mods: ["button", "card"]
		},
		Text: {
			file: "basic",
			mods: []
		},
		Badge: {
			file: "basic",
			mods: ["pills"]
		},
		Divider: {
			file: "basic",
			mods: []
		},
		Button: {
			file: "basic",
			mods: ["button"]
		},
		Progress: {
			file: "basic",
			mods: ["progress"]
		},
		Accordion: {
			file: "basic",
			mods: ["accordion"]
		},
		Image: {
			file: "basic",
			mods: ["image"]
		},
		Spinner: {
			file: "basic",
			mods: ["spinner"]
		},
		EmptyState: {
			file: "basic",
			mods: ["emptyState"]
		},
		Table: {
			file: "basic",
			mods: []
		},
		Tooltip: {
			file: "basic",
			mods: ["tooltip"]
		},
		Label: {
			file: "basic",
			mods: ["label"]
		},
		ContextMenu: {
			file: "basic",
			mods: ["contextMenu"]
		},
		Footer: {
			file: "basic",
			mods: ["footer"]
		},
		Popover: {
			file: "basic",
			mods: ["popover"]
		},
		Breadcrumb: {
			file: "basic",
			mods: ["fileTree"]
		},
		FileTree: {
			file: "basic",
			mods: ["fileTree"]
		},
		StatusDot: {
			file: "basic",
			mods: ["statusDot"]
		},
		Copyable: {
			file: "basic",
			mods: ["copyable"]
		},
		Input: {
			file: "forms",
			mods: []
		},
		Checkbox: {
			file: "forms",
			mods: []
		},
		Switch: {
			file: "forms",
			mods: ["switch"]
		},
		Select: {
			file: "forms",
			mods: []
		},
		DatePicker: {
			file: "forms",
			mods: ["datePicker"]
		},
		MultiSelect: {
			file: "forms",
			mods: ["multiSelect"]
		},
		TimePicker: {
			file: "forms",
			mods: ["timePicker"]
		},
		Modal: {
			file: "overlays",
			mods: []
		},
		Drawer: {
			file: "overlays",
			mods: []
		},
		Dropdown: {
			file: "overlays",
			mods: []
		},
		BottomSheet: {
			file: "overlays",
			mods: []
		},
		Skeleton: {
			file: "core",
			mods: []
		},
		Avatar: {
			file: "core",
			mods: []
		},
		Stepper: {
			file: "core",
			mods: []
		},
		Tabs: {
			file: "core",
			mods: []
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
function l(e, t) {
	if (t != null) {
		if (e === "boolean") return t === !0;
		if (e === "number") {
			let e = Number(t);
			return Number.isFinite(e) ? e : void 0;
		}
		return e === "string" ? String(t) : t;
	}
}
function u(e, t) {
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
function d(e, t) {
	return String(t).split(".").reduce((e, t) => e == null ? e : e[t], e);
}
// src/agui/mapped-core.tsx
var f = {
	dismiss: ["open", !1],
	close: ["open", !1],
	approve: ["state", "approved"],
	deny: ["state", "denied"]
}, p = { dismiss: "items" };
function m(n, r, o) {
	let s = n && d(n, r.export);
	if (!s) throw Error(`${r.name}: '${r.export}' not found in ${r.module}`);
	return (n) => {
		let c = { ...r.fixed }, d = (e) => r.props.map((e) => e.agui).find((t) => e.fields.includes(t) || f[e.agui]?.[0] === t || p[e.agui] === t), m = new Map(r.events.flatMap((e) => d(e) ?? []).map((e) => [e, a(n, e)]));
		for (let e of r.props) Object.defineProperty(c, e.to, {
			enumerable: !0,
			get: () => l(e.type, m.has(e.agui) ? m.get(e.agui).value() : n.p(e.agui))
		});
		for (let e of r.events) c[e.callback] = (...t) => {
			let r = u(e.fields, t), i = d(e);
			if (i && i === p[e.agui]) {
				let t = m.get(i), n = t.value();
				t.send(e.agui, r, Array.isArray(n) ? n.filter((e) => String(e?.id) !== String(r?.id)) : n, !0);
			} else i ? m.get(i).send(e.agui, r, r && i in r ? r[i] : f[e.agui][1]) : n.emit(e.agui, r);
		};
		if (r.childrenFrom) {
			let e = r.childrenFrom;
			Object.defineProperty(c, "children", {
				enumerable: !0,
				get: () => l("string", n.p(e)) ?? ""
			});
		} else o && Object.defineProperty(c, "children", {
			enumerable: !0,
			get: () => n.children
		});
		return e(i, t({ component: s }, c));
	};
}
// src/agui/solidAdapt.tsx
function h(e) {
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
var g = /* #__PURE__ */ Object.assign({
	"../components/_common/a11y/index.tsx": () => import("./chunks/a11y-BGmHL-dD.js"),
	"../components/_common/accordion/index.tsx": () => import("./chunks/accordion-C8RnJypQ.js"),
	"../components/_common/activity/index.tsx": () => import("./chunks/activity-BUcf9FSj.js"),
	"../components/_common/ai/index.tsx": () => import("./chunks/ai-DIwwpLlE.js"),
	"../components/_common/avatar/index.tsx": () => import("./chunks/avatar-jSq86YL6.js"),
	"../components/_common/bottomActionBar/index.tsx": () => import("./chunks/bottomActionBar-CWU-XVEe.js"),
	"../components/_common/bottomNavbar/index.tsx": () => import("./chunks/bottomNavbar-BWMd9svd.js"),
	"../components/_common/bottomSheet/index.tsx": () => import("./chunks/bottomSheet-Wlkr1Sjp.js"),
	"../components/_common/breadcrumb/index.tsx": () => import("./chunks/breadcrumb-Dubip3vF.js"),
	"../components/_common/button/index.tsx": () => import("./chunks/button-DuqsAUog.js").then((e) => e.n),
	"../components/_common/canvas/index.tsx": () => import("./chunks/canvas-BpijOWMp.js"),
	"../components/_common/card/index.tsx": () => import("./chunks/card-CGppq6iw.js"),
	"../components/_common/carousel/index.tsx": () => import("./chunks/carousel-sAZ1UxoE.js"),
	"../components/_common/checkbox/index.tsx": () => import("./chunks/checkbox-DUKeLiY4.js"),
	"../components/_common/codeBlock/index.tsx": () => import("./chunks/codeBlock-CadbSSzl.js"),
	"../components/_common/container/index.tsx": () => import("./chunks/container-B6h9lntf.js").then((e) => e.n),
	"../components/_common/contextMenu/index.tsx": () => import("./chunks/contextMenu-C8XHB6A9.js"),
	"../components/_common/copyable/index.tsx": () => import("./chunks/copyable-eM3gYncC.js"),
	"../components/_common/datePicker/index.tsx": () => import("./chunks/datePicker-COB8rxrl.js"),
	"../components/_common/diffViewer/index.tsx": () => import("./chunks/diffViewer-BFNY_PPD.js"),
	"../components/_common/draggable/index.tsx": () => import("./chunks/draggable-C6VbTHu_.js"),
	"../components/_common/drawer/index.tsx": () => import("./chunks/drawer-DQd43YAp.js"),
	"../components/_common/dropdown/index.tsx": () => import("./chunks/dropdown-DSq0fLIq.js"),
	"../components/_common/emptyState/index.tsx": () => import("./chunks/emptyState-BQLQRMAe.js"),
	"../components/_common/errorBoundary/index.tsx": () => import("./chunks/errorBoundary-DhysswDX.js"),
	"../components/_common/expand/index.tsx": () => import("./chunks/expand-B0QX8vaX.js"),
	"../components/_common/fileTree/index.tsx": () => import("./chunks/fileTree-DZwSnNfI.js"),
	"../components/_common/footer/index.tsx": () => import("./chunks/footer-lyUflHkg.js"),
	"../components/_common/form/index.tsx": () => import("./chunks/form-DGP7AENH.js"),
	"../components/_common/highlighter/index.tsx": () => import("./chunks/highlighter-DS3iBCaN.js"),
	"../components/_common/horizontalSlider/index.tsx": () => import("./chunks/horizontalSlider-D-rgT9Hy.js").then((e) => e.n),
	"../components/_common/image/index.tsx": () => import("./chunks/image-DGSXxesT.js"),
	"../components/_common/inlineCitation/index.tsx": () => import("./chunks/inlineCitation-C8Rux_BG.js"),
	"../components/_common/inputField/index.tsx": () => import("./chunks/inputField-BbNrrMUl.js"),
	"../components/_common/kanban/index.tsx": () => import("./chunks/kanban-Ft_7RSBs.js"),
	"../components/_common/label/index.tsx": () => import("./chunks/label-fh0mu44y.js"),
	"../components/_common/loader/index.tsx": () => import("./chunks/loader-DtfHiBvf.js"),
	"../components/_common/modal/index.ts": () => import("./chunks/modal-Bl55o9px.js"),
	"../components/_common/motion/index.tsx": () => import("./chunks/motion-BgAdn4Wk.js"),
	"../components/_common/multiSelect/index.tsx": () => import("./chunks/multiSelect-CyH74snk.js"),
	"../components/_common/otpInput/index.tsx": () => import("./chunks/otpInput-B3Lc3xUm.js"),
	"../components/_common/pills/index.tsx": () => import("./chunks/pills-ClMNN3xG.js"),
	"../components/_common/popover/index.tsx": () => import("./chunks/popover-zKDf7L63.js"),
	"../components/_common/progress/index.tsx": () => import("./chunks/progress-BGp-KMUc.js"),
	"../components/_common/promptInput/index.tsx": () => import("./chunks/promptInput-UNyx4WBR.js"),
	"../components/_common/resizable/index.tsx": () => import("./chunks/resizable-C6YMEJxZ.js"),
	"../components/_common/select/index.tsx": () => import("./chunks/select-DOdDY5Tf.js"),
	"../components/_common/sidebar/index.tsx": () => import("./chunks/sidebar-BRXNccEP.js"),
	"../components/_common/sidebarPanel/index.tsx": () => import("./chunks/sidebarPanel-C_ddsjeu.js"),
	"../components/_common/signature/index.tsx": () => import("./chunks/signature-sJtQMLoq.js"),
	"../components/_common/skeleton/index.tsx": () => import("./chunks/skeleton-CP9r_O8j.js"),
	"../components/_common/slot/index.tsx": () => import("./chunks/slot-A9IvYNMv.js"),
	"../components/_common/sooner/index.tsx": () => import("./chunks/sooner-CjJB6mAu.js").then((e) => e.n),
	"../components/_common/spinner/index.tsx": () => import("./chunks/spinner-8zcdaqez.js").then((e) => e.n),
	"../components/_common/statusDot/index.tsx": () => import("./chunks/statusDot-Cvr354Y4.js"),
	"../components/_common/stepper/index.tsx": () => import("./chunks/stepper-V1I87Afd.js"),
	"../components/_common/stickyNotes/index.tsx": () => import("./chunks/stickyNotes-BHJCfWV_.js"),
	"../components/_common/switch/index.tsx": () => import("./chunks/switch-B0Td8bIc.js"),
	"../components/_common/table/index.tsx": () => import("./chunks/table-dKNy1C3K.js"),
	"../components/_common/tabs/index.tsx": () => import("./chunks/tabs-D31BuL-t.js"),
	"../components/_common/text/index.tsx": () => import("./chunks/text-DczgOXvS.js"),
	"../components/_common/textEditor/index.tsx": () => import("./chunks/textEditor-CJ0VdCtk.js"),
	"../components/_common/timePicker/index.tsx": () => import("./chunks/timePicker-DE1SDzk1.js"),
	"../components/_common/tooltip/index.tsx": () => import("./chunks/tooltip-BjE19o6v.js"),
	"../components/_common/unicodeSpinner/index.tsx": () => import("./chunks/unicodeSpinner-D6SAXOR-.js"),
	"../components/_common/uploadMedia/index.tsx": () => import("./chunks/uploadMedia-CqdP_WFS.js"),
	"../components/_common/videoPlayer/index.tsx": () => import("./chunks/videoPlayer-BjCeHcmK.js"),
	"../components/_common/virtualizedTable/index.tsx": () => import("./chunks/virtualizedTable-CO5AxOPr.js"),
	"../components/_common/voiceRecorder/index.tsx": () => import("./chunks/voiceRecorder-BhUGHIiK.js"),
	"../components/_common/wasm/index.tsx": () => import("./chunks/wasm-DTNucn-y.js"),
	"../components/_common/webgpu/index.tsx": () => import("./chunks/webgpu-Bq3CQKz6.js")
}), _ = {
	basic: () => import("./chunks/components-basic-Bi7CQ7Ca.js").then((e) => e.BASIC),
	forms: () => import("./chunks/components-forms-D4jjnPzr.js").then((e) => e.FORMS),
	overlays: () => import("./chunks/components-overlays-C9m4hkYB.js").then((e) => e.OVERLAYS),
	core: () => import("./chunks/components-core-FfvZh7n7.js").then((e) => e.CORE),
	extra: () => import("./chunks/components-extra-CkzHXWcx.js").then((e) => e.EXTRA),
	landing: () => import("./chunks/components-landing-CcvGhV-b.js").then((e) => e.LANDING)
}, v = c.plans, y = c.hand, b = (e) => g[`../components/_common/${e}/index.tsx`] ? `../components/_common/${e}/index.tsx` : `../components/_common/${e}/index.ts`, x = /* @__PURE__ */ new Map();
async function S(e) {
	let t = [...new Set(e)].filter((e) => !x.has(e) && (e in y || e in v)), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = [];
	for (let e of t) if (e in y) {
		let { file: t, mods: r } = y[e];
		n.has(t) || n.set(t, _[t]());
		for (let e of r) g[b(e)] && i.push(o(e, g[b(e)]));
	} else {
		let t = `../${v[e].plan.module}/index.tsx`;
		if (!g[t]) throw Error(`${e}: no library module ${v[e].plan.module}`);
		r.has(t) || r.set(t, g[t]());
	}
	await Promise.all(i);
	let [a, s] = await Promise.all([Promise.all([...n].map(async ([e, t]) => [e, await t])), Promise.all([...r].map(async ([e, t]) => [e, await t]))]), c = Object.fromEntries(a), l = Object.fromEntries(s);
	for (let e of t) if (!x.has(e)) {
		if (e in y) {
			let t = c[y[e].file]?.[e];
			if (!t) throw Error(`${e}: not in the hand-written file '${y[e].file}'`);
			x.set(e, h(t));
		} else {
			let { plan: t, children: n } = v[e];
			x.set(e, h(m(l[`../${t.module}/index.tsx`], t, n)));
		}
	}
}
var C = /* @__PURE__ */ new Set([...Object.keys(v), ...Object.keys(y)]), w = Object.fromEntries([...C].sort().map((e) => [e, (t) => {
	let n = x.get(e);
	if (!n) throw Error(`solidKit: ${e} is not loaded yet; await solidKit.load([...names]) first (the AGUI host does)`);
	return n(t);
}]));
Object.defineProperty(w, "load", {
	value: S,
	enumerable: !1
}), Object.defineProperty(w, "first", {
	value: s,
	enumerable: !1
});
export { w as solidKit };
