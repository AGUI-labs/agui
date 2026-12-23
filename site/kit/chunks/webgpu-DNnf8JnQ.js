import { B as e, D as t, M as n, P as r, S as i, V as a, b as o, c as s, d as c, f as l, g as u, k as d, l as f, m as p, o as m, s as h, u as g, y as _, z as v } from "./web-eTrTSiU0.js";
import { t as y } from "./cn-BcNrc0lC.js";
import { t as b } from "./button-DAVRUlz5.js";
// src/reactive/createRealtime.ts
function x(t = {}) {
	let i = `solid_${r()}`, a = t.channelName ?? "solidui-realtime", [o, s] = n("connecting"), [c, l] = n(12), [u, d] = n(0), [f, p] = n(t.url ? "websocket" : "broadcast-channel"), m = /* @__PURE__ */ new Set(), h, g, _, v, y = !1, b = (e) => {
		for (let t of m) t(e);
	}, x = () => {
		_ && clearTimeout(_), v && clearInterval(v), h?.close(), h = void 0, g?.close(), g = void 0;
	}, S = () => {
		if (y = !1, x(), t.url && typeof WebSocket < "u") {
			p("websocket"), s("connecting");
			let e = new WebSocket(t.url);
			h = e, e.onopen = () => {
				s("connected"), l(14), v = setInterval(() => {
					l(8 + Math.round(Math.random() * 14));
				}, 3e3);
			}, e.onmessage = (e) => {
				try {
					let t = JSON.parse(String(e.data));
					b(t);
				} catch {}
			}, e.onclose = () => {
				y ? s("disconnected") : (s("reconnecting"), d((e) => e + 1), _ = setTimeout(S, t.reconnectDelayMs ?? 1200));
			};
		} else p("broadcast-channel"), typeof BroadcastChannel < "u" && (g = new BroadcastChannel(a), g.onmessage = (e) => {
			e.data && typeof e.data == "object" && b(e.data);
		}), s("connected"), l(4), v = setInterval(() => {
			l(2 + Math.round(Math.random() * 6));
		}, 3e3);
	};
	return e(() => (t.autoConnect !== !1 && S(), () => {
		y = !0, x();
	})), {
		clientId: i,
		status: o,
		latencyMs: c,
		reconnectCount: u,
		transportMode: f,
		connect: S,
		disconnect: () => {
			y = !0, x(), s("disconnected");
		},
		emit: (e) => {
			if (o() !== "connected") return;
			let t = {
				...e,
				senderId: i,
				ts: Date.now()
			};
			h && h.readyState === WebSocket.OPEN ? h.send(JSON.stringify(t)) : g && g.postMessage(t), b(t);
		},
		subscribe: (e) => (m.add(e), () => m.delete(e))
	};
}
function S(t, r, i) {
	let a = i?.clientId ?? "local", o = r.color ?? "#10b981", [s, c] = n([{
		id: a,
		name: r.name,
		color: o,
		x: 48,
		y: 52
	}, {
		id: "peer-bot",
		name: "Edge Worker",
		color: "#3b82f6",
		x: 72,
		y: 36
	}]), [l, u] = n([{
		id: "m0",
		author: "Edge Worker",
		text: `Joined #${t} (gap-free SSR handoff)`,
		ts: Date.now()
	}]);
	return e(() => {
		if (i) return i.subscribe((e) => {
			if (e.type !== "room" || e.topic !== t || e.senderId === i.clientId) return;
			let n = e.payload;
			n.kind === "cursor" ? c((e) => e.some((e) => e.id === n.member.id) ? e.map((e) => e.id === n.member.id ? n.member : e) : [...e, n.member]) : n.kind === "chat" && u((e) => [...e.slice(-19), n.message]);
		});
	}), {
		members: s,
		messages: l,
		updateCursor: (e, n) => {
			let s = {
				id: a,
				name: r.name,
				color: o,
				x: e,
				y: n
			};
			c((e) => e.map((e) => e.id === a ? s : e)), i?.emit({
				type: "room",
				topic: t,
				seq: Date.now(),
				payload: {
					kind: "cursor",
					member: s
				}
			});
		},
		sendMessage: (e) => {
			let n = e.trim();
			if (!n) return;
			let a = {
				id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
				author: r.name,
				text: n,
				ts: Date.now()
			};
			u((e) => [...e.slice(-19), a]), i?.emit({
				type: "room",
				topic: t,
				seq: Date.now(),
				payload: {
					kind: "chat",
					message: a
				}
			});
		}
	};
}
function C(t) {
	let [r, i] = n([]);
	return e(() => {
		if (t) return t.subscribe((e) => {
			if (e.type === "stream" && e.topic.startsWith("bus:") && e.senderId !== t.clientId) {
				let t = e.topic.slice(4);
				i((n) => [{
					channel: t,
					payload: String(e.payload),
					ts: e.ts
				}, ...n].slice(0, 12));
			}
		});
	}), {
		events: r,
		publish: (e, n) => {
			i((t) => [{
				channel: e,
				payload: n,
				ts: Date.now()
			}, ...t].slice(0, 12)), t?.emit({
				type: "stream",
				topic: `bus:${e}`,
				seq: Date.now(),
				payload: n
			});
		}
	};
}
// src/reactive/createWebGPU.ts
function w() {
	return typeof navigator < "u" && "gpu" in navigator && !!navigator.gpu;
}
function T(t = {}) {
	let [r, i] = n(!1), [a, o] = n(null), [s, c] = n(null), [l, u] = n(!1), [d, f] = n(null), p = 0, m = () => {
		let e = w();
		if (i(e), !e) {
			c(null), o(null), u(!1);
			return;
		}
		let n = ++p;
		u(!0), f(null), (async () => {
			try {
				let e = await navigator.gpu.requestAdapter({ powerPreference: t.powerPreference });
				if (!e) throw Error("No GPUAdapter available (navigator.gpu.requestAdapter() returned null).");
				if (n !== p) return;
				o(e);
				let r = await e.requestDevice({
					requiredFeatures: t.requiredFeatures,
					requiredLimits: t.requiredLimits
				});
				if (n !== p) return;
				c(r), r.lost.then((e) => {
					n === p && (c(null), f(/* @__PURE__ */ Error(`WebGPU device was lost: ${e.message || e.reason}`)));
				});
			} catch (e) {
				if (n !== p) return;
				o(null), c(null), f(e instanceof Error ? e : Error(String(e)));
			} finally {
				n === p && u(!1);
			}
		})();
	};
	return e(m), v(() => {
		s()?.destroy();
	}), {
		supported: r,
		adapter: a,
		device: s,
		loading: l,
		error: d,
		reload: m
	};
}
// src/components/_common/webgpu/shader.ts
var E = "\nstruct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\nstruct VertexOutput {\n  @builtin(position) position: vec4<f32>,\n  @location(0) color: vec3<f32>,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {\n  var positions = array<vec2<f32>, 3>(\n    vec2<f32>(0.0, 0.62),\n    vec2<f32>(-0.62, -0.5),\n    vec2<f32>(0.62, -0.5)\n  );\n  var colors = array<vec3<f32>, 3>(\n    vec3<f32>(0.976, 0.616, 0.051),\n    vec3<f32>(0.129, 0.827, 0.937),\n    vec3<f32>(0.608, 0.333, 0.949)\n  );\n\n  let angle = uniforms.time * 0.6;\n  let c = cos(angle);\n  let s = sin(angle);\n  let p = positions[vertexIndex];\n  let rotated = vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);\n\n  var out: VertexOutput;\n  out.position = vec4<f32>(rotated, 0.0, 1.0);\n  out.color = colors[vertexIndex];\n  return out;\n}\n\n@fragment\nfn fs_main(in: VertexOutput) -> @location(0) vec4<f32> {\n  return vec4<f32>(in.color, 1.0);\n}\n", D = "\nstruct VSOut {\n  @builtin(position) position: vec4<f32>,\n  @location(0) uv: vec2<f32>,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) vertexIndex: u32) -> VSOut {\n  var positions = array<vec2<f32>, 6>(\n    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),\n    vec2<f32>(-1.0, 1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)\n  );\n  var out: VSOut;\n  let p = positions[vertexIndex];\n  out.position = vec4<f32>(p, 0.0, 1.0);\n  out.uv = p * 0.5 + vec2<f32>(0.5, 0.5);\n  return out;\n}\n", O = "struct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\n@fragment\nfn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {\n  let wave = 0.5 + 0.5 * sin(uniforms.time * 2.0 + uv.x * 10.0);\n  return vec4<f32>(uv.x, uv.y, wave, 1.0);\n}", k = "\nstruct Particle {\n  pos: vec2<f32>,\n  vel: vec2<f32>,\n};\n\nstruct Particles {\n  data: array<Particle>,\n};\n\nstruct SimParams {\n  dt: f32,\n  time: f32,\n};\n\n@group(0) @binding(0) var<storage, read_write> particles: Particles;\n@group(0) @binding(1) var<uniform> params: SimParams;\n\n@compute @workgroup_size(64)\nfn cs_main(@builtin(global_invocation_id) gid: vec3<u32>) {\n  let i = gid.x;\n  if (i >= arrayLength(&particles.data)) {\n    return;\n  }\n  var p = particles.data[i];\n  p.pos = p.pos + p.vel * params.dt;\n\n  if (p.pos.x > 1.0) { p.pos.x = -1.0; }\n  if (p.pos.x < -1.0) { p.pos.x = 1.0; }\n  if (p.pos.y > 1.0) { p.pos.y = -1.0; }\n  if (p.pos.y < -1.0) { p.pos.y = 1.0; }\n\n  particles.data[i] = p;\n}\n", A = "\nstruct Particle {\n  pos: vec2<f32>,\n  vel: vec2<f32>,\n};\n\nstruct Particles {\n  data: array<Particle>,\n};\n\n@group(0) @binding(0) var<storage, read> particles: Particles;\n\nstruct VSOut {\n  @builtin(position) position: vec4<f32>,\n  @location(0) speed: f32,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) vertexIndex: u32) -> VSOut {\n  let p = particles.data[vertexIndex];\n  var out: VSOut;\n  out.position = vec4<f32>(p.pos, 0.0, 1.0);\n  out.speed = length(p.vel);\n  return out;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4<f32> {\n  let c = clamp(in.speed * 2.2, 0.2, 1.0);\n  return vec4<f32>(0.9 * c, 0.5 + 0.3 * c, 1.0 - 0.4 * c, 1.0);\n}\n", j = "\nstruct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\nstruct VSOut {\n  @builtin(position) position: vec4<f32>,\n  @location(0) height: f32,\n};\n\n@vertex\nfn vs_main(@location(0) xz: vec2<f32>) -> VSOut {\n  let y = sin(uniforms.time * 1.4 + xz.x * 3.0) * 0.18\n    + sin(uniforms.time * 0.9 + xz.y * 2.2) * 0.12;\n\n  var out: VSOut;\n  let projectedY = xz.y * 0.5 + y;\n  out.position = vec4<f32>(xz.x * 0.85, projectedY * 0.85, 0.0, 1.0);\n  out.height = y;\n  return out;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4<f32> {\n  let c = clamp(in.height * 3.0 + 0.5, 0.0, 1.0);\n  return vec4<f32>(0.2 + 0.6 * c, 0.6 + 0.3 * c, 0.9, 1.0);\n}\n", M = "struct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\n@fragment\nfn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {\n  let t = uniforms.time;\n  let x = uv.x * 8.0;\n  let y = uv.y * 8.0;\n  let v = sin(x + t) + sin(y + t * 1.3) + sin((x + y) * 0.5 + t * 0.7)\n    + sin(sqrt(x * x + y * y) + t * 1.7);\n\n  let r = 0.5 + 0.5 * sin(v);\n  let g = 0.5 + 0.5 * sin(v + 2.094395);\n  let b = 0.5 + 0.5 * sin(v + 4.18879);\n  return vec4<f32>(r, g, b, 1.0);\n}", N = /* @__PURE__ */ _("<div>"), P = /* @__PURE__ */ _("<canvas class=\"block h-auto w-full\">"), F = /* @__PURE__ */ _("<div class=\"flex min-h-[160px] items-center justify-center p-4 text-center text-xs text-text-tertiary\">"), I = /* @__PURE__ */ _("<div><div class=\"overflow-hidden rounded-lg border border-border bg-bg-surface lg:w-1/2\"></div><div class=\"flex flex-1 flex-col gap-2\"><textarea rows=12 spellcheck=false class=\"w-full flex-1 resize-none rounded-md border border-border bg-bg-surface-2 p-2 font-mono text-[11px] text-text-primary outline-none focus:border-border-strong\"></textarea><div class=\"flex flex-wrap items-center gap-2\"><!><!>"), L = /* @__PURE__ */ _("<div class=\"flex min-h-[200px] items-center justify-center p-4 text-center text-xs text-text-tertiary\">"), ee = /* @__PURE__ */ _("<span class=\"text-[11px] text-danger-subtle-text\">"), R = /* @__PURE__ */ _("<div><div class=\"flex flex-wrap items-center gap-2\"><span class=\"text-[11px] font-medium text-text-secondary\">Room: <code class=\"font-mono text-text-primary\"></code></span><div class=\"flex -space-x-1.5\"></div><span class=\"text-[11px] text-text-tertiary\"> connected</span></div><div class=\"flex flex-col gap-3 lg:flex-row\"><div class=\"overflow-hidden rounded-lg border border-border bg-bg-surface lg:w-1/2\"></div><div class=\"flex flex-1 flex-col gap-2\"><textarea rows=12 spellcheck=false class=\"w-full flex-1 resize-none rounded-md border border-border bg-bg-surface-2 p-2 font-mono text-[11px] text-text-primary outline-none focus:border-border-strong\"></textarea><div class=\"flex flex-wrap items-center gap-2\"><!><!>"), z = /* @__PURE__ */ _("<span class=\"flex h-5 w-5 items-center justify-center rounded-full border border-bg-surface text-[9px] font-semibold text-white\">");
function B(e) {
	let t = T({ get powerPreference() {
		return e.powerPreference;
	} }), [r, i] = n(), [o, u] = n(null), [h, _] = n("bgra8unorm");
	d(() => [t.device(), r()], ([e, t]) => {
		if (!e || !t) return;
		let n = t.getContext("webgpu");
		if (!n) return;
		let r = navigator.gpu.getPreferredCanvasFormat();
		n.configure({
			device: e,
			format: r,
			alphaMode: "premultiplied"
		}), _(r), u(n);
	}), d(() => [
		t.device(),
		o(),
		r()
	], ([t, n, r]) => {
		if (!t || !n || !r || !e.onFrame) return;
		let i = performance.now(), o, s = () => {
			e.onFrame?.({
				device: t,
				context: n,
				format: a(() => h()),
				canvas: r,
				time: (performance.now() - i) / 1e3
			}), o = requestAnimationFrame(s);
		};
		return o = requestAnimationFrame(s), () => cancelAnimationFrame(o);
	}), v(() => u(null));
	var b = N();
	return f(b, (() => {
		var n = g(() => !(!t.supported() || t.error() || t.loading()));
		return () => n() ? (() => {
			var t = P();
			return l(() => i, t), s(() => ({
				e: e.width ?? 480,
				t: e.height ?? 270
			}), ({ e, t: n }, r) => {
				e !== r?.e && p(t, "width", e), n !== r?.t && p(t, "height", n);
			}), t;
		})() : g(() => !!e.fallback)() ? e.fallback(t) : (() => {
			var e = F();
			return f(e, (() => {
				var e = g(() => !t.supported());
				return () => e() ? "WebGPU is not supported in this browser (see webgpu.org for current browser support)." : g(() => !!t.error())() ? t.error().message : "Requesting GPU adapter…";
			})()), e;
		})();
	})()), s(() => c(y("relative overflow-hidden rounded-lg border border-border bg-bg-surface", e.class)), (e, t) => {
		m(b, e, t);
	}), b;
}
function V(e, t) {
	let n = e.createShaderModule({ code: E }), r = e.createBuffer({
		size: 16,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), i = e.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX,
		buffer: { type: "uniform" }
	}] }), a = e.createBindGroup({
		layout: i,
		entries: [{
			binding: 0,
			resource: { buffer: r }
		}]
	});
	return {
		device: e,
		pipeline: e.createRenderPipeline({
			layout: e.createPipelineLayout({ bindGroupLayouts: [i] }),
			vertex: {
				module: n,
				entryPoint: "vs_main"
			},
			fragment: {
				module: n,
				entryPoint: "fs_main",
				targets: [{ format: t }]
			},
			primitive: { topology: "triangle-list" }
		}),
		bindGroup: a,
		uniformBuffer: r
	};
}
function te(e) {
	let n;
	return t(B, {
		get width() {
			return e.width;
		},
		get height() {
			return e.height;
		},
		get class() {
			return e.class;
		},
		onFrame: ({ device: e, context: t, format: r, time: i }) => {
			n && n.device === e || (n = V(e, r));
			let { pipeline: a, bindGroup: o, uniformBuffer: s } = n;
			e.queue.writeBuffer(s, 0, new Float32Array([i]));
			let c = e.createCommandEncoder(), l = c.beginRenderPass({ colorAttachments: [{
				view: t.getCurrentTexture().createView(),
				clearValue: {
					r: .07,
					g: .06,
					b: .055,
					a: 1
				},
				loadOp: "clear",
				storeOp: "store"
			}] });
			l.setPipeline(a), l.setBindGroup(0, o), l.draw(3), l.end(), e.queue.submit([c.finish()]);
		}
	});
}
function ne(e, t, n) {
	let r = new Float32Array(n * 4);
	for (let e = 0; e < n; e++) r[e * 4 + 0] = Math.random() * 2 - 1, r[e * 4 + 1] = Math.random() * 2 - 1, r[e * 4 + 2] = (Math.random() - .5) * .3, r[e * 4 + 3] = (Math.random() - .5) * .3;
	let i = e.createBuffer({
		size: r.byteLength,
		usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
		mappedAtCreation: !0
	});
	new Float32Array(i.getMappedRange()).set(r), i.unmap();
	let a = e.createBuffer({
		size: 16,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), o = e.createShaderModule({ code: k }), s = e.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.COMPUTE,
		buffer: { type: "storage" }
	}, {
		binding: 1,
		visibility: GPUShaderStage.COMPUTE,
		buffer: { type: "uniform" }
	}] }), c = e.createBindGroup({
		layout: s,
		entries: [{
			binding: 0,
			resource: { buffer: i }
		}, {
			binding: 1,
			resource: { buffer: a }
		}]
	}), l = e.createComputePipeline({
		layout: e.createPipelineLayout({ bindGroupLayouts: [s] }),
		compute: {
			module: o,
			entryPoint: "cs_main"
		}
	}), u = e.createShaderModule({ code: A }), d = e.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX,
		buffer: { type: "read-only-storage" }
	}] }), f = e.createBindGroup({
		layout: d,
		entries: [{
			binding: 0,
			resource: { buffer: i }
		}]
	});
	return {
		device: e,
		computePipeline: l,
		renderPipeline: e.createRenderPipeline({
			layout: e.createPipelineLayout({ bindGroupLayouts: [d] }),
			vertex: {
				module: u,
				entryPoint: "vs_main"
			},
			fragment: {
				module: u,
				entryPoint: "fs_main",
				targets: [{ format: t }]
			},
			primitive: { topology: "point-list" }
		}),
		computeBindGroup: c,
		renderBindGroup: f,
		paramsBuffer: a,
		particleCount: n
	};
}
function H(e) {
	let n, r = 0;
	return t(B, {
		get width() {
			return e.width;
		},
		get height() {
			return e.height;
		},
		get class() {
			return e.class;
		},
		onFrame: ({ device: t, context: i, format: a, time: o }) => {
			n && n.device === t || (n = ne(t, a, e.particleCount ?? 2e3), r = o);
			let s = Math.min(o - r, .05);
			r = o, t.queue.writeBuffer(n.paramsBuffer, 0, new Float32Array([s, o]));
			let c = t.createCommandEncoder(), l = c.beginComputePass();
			l.setPipeline(n.computePipeline), l.setBindGroup(0, n.computeBindGroup), l.dispatchWorkgroups(Math.ceil(n.particleCount / 64)), l.end();
			let u = c.beginRenderPass({ colorAttachments: [{
				view: i.getCurrentTexture().createView(),
				clearValue: {
					r: .04,
					g: .04,
					b: .07,
					a: 1
				},
				loadOp: "clear",
				storeOp: "store"
			}] });
			u.setPipeline(n.renderPipeline), u.setBindGroup(0, n.renderBindGroup), u.draw(n.particleCount), u.end(), t.queue.submit([c.finish()]);
		}
	});
}
function U(e) {
	let t = [];
	for (let n = 0; n <= e; n++) {
		let r = n / e * 2 - 1;
		t.push(-1, r, 1, r), t.push(r, -1, r, 1);
	}
	return new Float32Array(t);
}
function W(e, t, n) {
	let r = U(n), i = e.createBuffer({
		size: r.byteLength,
		usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
		mappedAtCreation: !0
	});
	new Float32Array(i.getMappedRange()).set(r), i.unmap();
	let a = e.createBuffer({
		size: 16,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), o = e.createShaderModule({ code: j }), s = e.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX,
		buffer: { type: "uniform" }
	}] }), c = e.createBindGroup({
		layout: s,
		entries: [{
			binding: 0,
			resource: { buffer: a }
		}]
	});
	return {
		device: e,
		pipeline: e.createRenderPipeline({
			layout: e.createPipelineLayout({ bindGroupLayouts: [s] }),
			vertex: {
				module: o,
				entryPoint: "vs_main",
				buffers: [{
					arrayStride: 8,
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x2"
					}]
				}]
			},
			fragment: {
				module: o,
				entryPoint: "fs_main",
				targets: [{ format: t }]
			},
			primitive: { topology: "line-list" }
		}),
		bindGroup: c,
		uniformBuffer: a,
		vertexBuffer: i,
		vertexCount: r.length / 2
	};
}
function G(e) {
	let n;
	return t(B, {
		get width() {
			return e.width;
		},
		get height() {
			return e.height;
		},
		get class() {
			return e.class;
		},
		onFrame: ({ device: t, context: r, format: i, time: a }) => {
			n && n.device === t || (n = W(t, i, e.divisions ?? 24));
			let { pipeline: o, bindGroup: s, uniformBuffer: c, vertexBuffer: l, vertexCount: u } = n;
			t.queue.writeBuffer(c, 0, new Float32Array([a]));
			let d = t.createCommandEncoder(), f = d.beginRenderPass({ colorAttachments: [{
				view: r.getCurrentTexture().createView(),
				clearValue: {
					r: .05,
					g: .05,
					b: .08,
					a: 1
				},
				loadOp: "clear",
				storeOp: "store"
			}] });
			f.setPipeline(o), f.setBindGroup(0, s), f.setVertexBuffer(0, l), f.draw(u), f.end(), t.queue.submit([d.finish()]);
		}
	});
}
async function K(e, t, n) {
	e.pushErrorScope("validation");
	let r = e.createShaderModule({ code: `${D}\n${n}` }), i = e.createBuffer({
		size: 16,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), a = e.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.FRAGMENT,
		buffer: { type: "uniform" }
	}] }), o = e.createBindGroup({
		layout: a,
		entries: [{
			binding: 0,
			resource: { buffer: i }
		}]
	}), s = e.createRenderPipeline({
		layout: e.createPipelineLayout({ bindGroupLayouts: [a] }),
		vertex: {
			module: r,
			entryPoint: "vs_main"
		},
		fragment: {
			module: r,
			entryPoint: "fs_main",
			targets: [{ format: t }]
		},
		primitive: { topology: "triangle-list" }
	}), c = await e.popErrorScope();
	if (c) throw Error(c.message);
	return {
		device: e,
		pipeline: s,
		bindGroup: o,
		uniformBuffer: i
	};
}
function q(e) {
	let r = T(), [i, u] = n(), [h, _] = n(null), [v, x] = n("bgra8unorm"), [S, C] = n(e.defaultFragmentCode ?? "struct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\n@fragment\nfn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {\n  let wave = 0.5 + 0.5 * sin(uniforms.time * 2.0 + uv.x * 10.0);\n  return vec4<f32>(uv.x, uv.y, wave, 1.0);\n}"), [w, E] = n(null), [D, O] = n(!1), [k, A] = n(null);
	d(() => [r.device(), i()], ([e, t]) => {
		if (!e || !t) return;
		let n = t.getContext("webgpu");
		if (!n) return;
		let r = navigator.gpu.getPreferredCanvasFormat();
		n.configure({
			device: e,
			format: r,
			alphaMode: "premultiplied"
		}), x(r), _(n);
	});
	let j = async (e) => {
		let t = a(() => r.device());
		if (t) {
			O(!0), A(null);
			try {
				E(await K(t, a(() => v()), e));
			} catch (e) {
				A(e instanceof Error ? e.message : String(e));
			} finally {
				O(!1);
			}
		}
	};
	d(() => [r.device(), h()], ([e, t]) => {
		e && t && !a(() => w()) && j(a(() => S()));
	}), d(() => [r.device(), h()], ([e, t]) => {
		if (!e || !t) return;
		let n = performance.now(), r, i = () => {
			let o = a(() => w());
			if (o && o.device === e) {
				let r = (performance.now() - n) / 1e3;
				e.queue.writeBuffer(o.uniformBuffer, 0, new Float32Array([r]));
				let i = e.createCommandEncoder(), a = i.beginRenderPass({ colorAttachments: [{
					view: t.getCurrentTexture().createView(),
					clearValue: {
						r: 0,
						g: 0,
						b: 0,
						a: 1
					},
					loadOp: "clear",
					storeOp: "store"
				}] });
				a.setPipeline(o.pipeline), a.setBindGroup(0, o.bindGroup), a.draw(6), a.end(), e.queue.submit([i.finish()]);
			}
			r = requestAnimationFrame(i);
		};
		return r = requestAnimationFrame(i), () => cancelAnimationFrame(r);
	});
	var M = I(), N = M.firstChild, F = N.nextSibling.firstChild, R = F.nextSibling, z = R.firstChild, B = z.nextSibling;
	return f(N, (() => {
		var t = g(() => !(!r.supported() || r.error()));
		return () => t() ? (() => {
			var t = P();
			return l(() => u, t), s(() => ({
				e: e.width ?? 420,
				t: e.height ?? 260
			}), ({ e, t: n }, r) => {
				e !== r?.e && p(t, "width", e), n !== r?.t && p(t, "height", n);
			}), t;
		})() : (() => {
			var e = L();
			return f(e, () => r.error()?.message ?? "WebGPU is not supported in this browser."), e;
		})();
	})()), F._$$input = (e) => C(e.currentTarget.value), f(R, t(b, {
		variant: "primary",
		size: "sm",
		get loading() {
			return D();
		},
		onClick: () => j(S()),
		children: "Run Shader"
	}), z), f(R, (() => {
		var e = g(() => !!k());
		return () => e() ? (() => {
			var e = ee();
			return f(e, k), e;
		})() : void 0;
	})(), B), s(() => ({
		e: c(y("flex flex-col gap-3 lg:flex-row", e.class)),
		t: S(),
		a: o()
	}), ({ e, t, a: n }, r) => {
		m(M, e, r?.e), t === r?.t && n || (F.value = t ?? "");
	}), M;
}
function J(e) {
	let r = a(() => e.roomId) ?? "solidui-webgpu-shader-room", h = x({ channelName: `solidui-${r}` }), _ = S(r, { name: a(() => e.selfName) ?? `Guest-${h.clientId.slice(-6)}` }, h), v = C(h), w = T(), [E, D] = n(), [O, k] = n(null), [A, j] = n("bgra8unorm"), M = a(() => e.defaultFragmentCode) ?? "struct Uniforms {\n  time: f32,\n};\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\n@fragment\nfn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {\n  let wave = 0.5 + 0.5 * sin(uniforms.time * 2.0 + uv.x * 10.0);\n  return vec4<f32>(uv.x, uv.y, wave, 1.0);\n}", [N, F] = n(M), [I, B] = n(M), [V, te] = n(null), [ne, H] = n(!1), [U, W] = n(null);
	d(() => [w.device(), E()], ([e, t]) => {
		if (!e || !t) return;
		let n = t.getContext("webgpu");
		if (!n) return;
		let r = navigator.gpu.getPreferredCanvasFormat();
		n.configure({
			device: e,
			format: r,
			alphaMode: "premultiplied"
		}), j(r), k(n);
	});
	let G = async (e) => {
		let t = a(() => w.device());
		if (t) {
			H(!0), W(null);
			try {
				te(await K(t, a(() => A()), e));
			} catch (e) {
				W(e instanceof Error ? e.message : String(e));
			} finally {
				H(!1);
			}
		}
	};
	d(() => [w.device(), O()], ([e, t]) => {
		e && t && !a(() => V()) && G(a(() => I()));
	}), d(() => v.events(), (e) => {
		let t = e[0];
		t && t.channel === "shader-code" && t.payload !== a(() => I()) && (B(t.payload), F(t.payload), G(t.payload));
	});
	let q = () => {
		let e = N();
		B(e), v.publish("shader-code", e), G(e);
	};
	d(() => [w.device(), O()], ([e, t]) => {
		if (!e || !t) return;
		let n = performance.now(), r, i = () => {
			let o = a(() => V());
			if (o && o.device === e) {
				let r = (performance.now() - n) / 1e3;
				e.queue.writeBuffer(o.uniformBuffer, 0, new Float32Array([r]));
				let i = e.createCommandEncoder(), a = i.beginRenderPass({ colorAttachments: [{
					view: t.getCurrentTexture().createView(),
					clearValue: {
						r: 0,
						g: 0,
						b: 0,
						a: 1
					},
					loadOp: "clear",
					storeOp: "store"
				}] });
				a.setPipeline(o.pipeline), a.setBindGroup(0, o.bindGroup), a.draw(6), a.end(), e.queue.submit([i.finish()]);
			}
			r = requestAnimationFrame(i);
		};
		return r = requestAnimationFrame(i), () => cancelAnimationFrame(r);
	});
	var J = R(), Y = J.firstChild, X = Y.firstChild, re = X.firstChild.nextSibling, Z = X.nextSibling, ie = Z.nextSibling, ae = ie.firstChild, oe = Y.nextSibling.firstChild, Q = oe.nextSibling.firstChild, $ = Q.nextSibling, se = $.firstChild, ce = se.nextSibling;
	return f(re, r), f(Z, t(i, {
		get each() {
			return _.members();
		},
		children: (e) => (() => {
			var t = z();
			return f(t, () => e.name.slice(0, 1).toUpperCase()), s(() => ({
				e: e.name,
				t: e.color
			}), ({ e, t: n }, r) => {
				e !== r?.e && p(t, "title", e), n !== r?.t && u(t, "background-color", n);
			}), t;
		})()
	})), f(ie, () => _.members().length, ae), f(oe, (() => {
		var t = g(() => !(!w.supported() || w.error()));
		return () => t() ? (() => {
			var t = P();
			return l(() => D, t), s(() => ({
				e: e.width ?? 420,
				t: e.height ?? 260
			}), ({ e, t: n }, r) => {
				e !== r?.e && p(t, "width", e), n !== r?.t && p(t, "height", n);
			}), t;
		})() : (() => {
			var e = L();
			return f(e, () => w.error()?.message ?? "WebGPU is not supported in this browser."), e;
		})();
	})()), Q._$$input = (e) => F(e.currentTarget.value), f($, t(b, {
		variant: "primary",
		size: "sm",
		get loading() {
			return ne();
		},
		onClick: q,
		children: "Run & Share"
	}), se), f($, (() => {
		var e = g(() => !!U());
		return () => e() ? (() => {
			var e = ee();
			return f(e, U), e;
		})() : void 0;
	})(), ce), s(() => ({
		e: c(y("flex flex-col gap-3", e.class)),
		t: N(),
		a: o()
	}), ({ e, t, a: n }, r) => {
		m(J, e, r?.e), t === r?.t && n || (Q.value = t ?? "");
	}), J;
}
h(["input"]);
export { O as DEFAULT_PLAYGROUND_FRAGMENT_WGSL, D as FULLSCREEN_QUAD_VERTEX_WGSL, E as GRADIENT_TRIANGLE_WGSL, k as PARTICLE_COMPUTE_WGSL, A as PARTICLE_RENDER_WGSL, M as PLASMA_PLAYGROUND_FRAGMENT_WGSL, j as WAVE_GRID_WGSL, J as WebGpuCollabShaderRoom, te as WebGpuGradientTriangle, H as WebGpuParticleField, q as WebGpuShaderPlayground, B as WebGpuStage, G as WebGpuWaveGrid, T as createWebGPU };
