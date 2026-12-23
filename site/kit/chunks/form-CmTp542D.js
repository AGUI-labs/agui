import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { D as t, M as n, N as r, R as i, T as a, c as o, d as s, l as c, o as l, u, y as d } from "./web-eTrTSiU0.js";
import { t as f } from "./cn-BcNrc0lC.js";
import { Input as p } from "./inputField-Bx2M-hHy.js";
// node_modules/valibot/dist/index.mjs
var m = /* @__PURE__ */ e({
	BASE64_REGEX: () => we,
	BIC_REGEX: () => Te,
	CUID2_REGEX: () => Ee,
	DECIMAL_REGEX: () => De,
	DIGITS_REGEX: () => Oe,
	DOMAIN_REGEX: () => ke,
	EMAIL_REGEX: () => Ae,
	EMOJI_REGEX: () => je,
	HEXADECIMAL_REGEX: () => Me,
	HEX_COLOR_REGEX: () => Ne,
	IMEI_REGEX: () => Pe,
	IPV4_REGEX: () => Fe,
	IPV6_REGEX: () => Ie,
	IP_REGEX: () => Le,
	ISO_DATE_REGEX: () => Re,
	ISO_DATE_TIME_REGEX: () => ze,
	ISO_DATE_TIME_SECOND_REGEX: () => Be,
	ISO_TIMESTAMP_REGEX: () => Ue,
	ISO_TIME_REGEX: () => Ve,
	ISO_TIME_SECOND_REGEX: () => He,
	ISO_WEEK_REGEX: () => We,
	ISRC_REGEX: () => Ke,
	JWS_COMPACT_REGEX: () => Ge,
	KSUID_REGEX: () => qe,
	MAC48_REGEX: () => Je,
	MAC64_REGEX: () => Ye,
	MAC_REGEX: () => Xe,
	NANO_ID_REGEX: () => Ze,
	OCTAL_REGEX: () => Qe,
	RFC_EMAIL_REGEX: () => $e,
	SLUG_REGEX: () => et,
	ULID_REGEX: () => tt,
	UUID_REGEX: () => nt,
	ValiError: () => F,
	_addIssue: () => x,
	_cloneDataset: () => S,
	_formatCase: () => C,
	_getByteCount: () => w,
	_getCodePointCount: () => T,
	_getGraphemeCount: () => E,
	_getLastMetadata: () => D,
	_getWordCount: () => k,
	_isLuhnAlgo: () => me,
	_isSameValueZero: () => A,
	_isValidObjectKey: () => j,
	_isValueMatch: () => M,
	_joinExpects: () => N,
	_standardSchema: () => P,
	_stringify: () => b,
	any: () => oi,
	args: () => xe,
	argsAsync: () => Se,
	array: () => si,
	arrayAsync: () => ci,
	assert: () => Wr,
	awaitAsync: () => Ce,
	base64: () => rt,
	bic: () => it,
	bigint: () => li,
	blob: () => ui,
	boolean: () => di,
	brand: () => at,
	bytes: () => ot,
	cache: () => Kr,
	cacheAsync: () => qr,
	check: () => st,
	checkAsync: () => ct,
	checkItems: () => lt,
	checkItemsAsync: () => ut,
	codePoints: () => dt,
	config: () => Jr,
	creditCard: () => ht,
	cuid2: () => gt,
	custom: () => fi,
	customAsync: () => pi,
	date: () => mi,
	decimal: () => _t,
	deleteGlobalConfig: () => ne,
	deleteGlobalMessage: () => ae,
	deleteSchemaMessage: () => ce,
	deleteSpecificMessage: () => de,
	description: () => vt,
	digits: () => yt,
	domain: () => bt,
	email: () => xt,
	emoji: () => St,
	empty: () => Ct,
	endsWith: () => wt,
	entries: () => Tt,
	entriesFromList: () => he,
	entriesFromObjects: () => ge,
	enum: () => H,
	enum_: () => H,
	everyItem: () => Et,
	exactOptional: () => hi,
	exactOptionalAsync: () => gi,
	examples: () => Dt,
	excludes: () => Ot,
	fallback: () => Yr,
	fallbackAsync: () => Xr,
	file: () => _i,
	filterItems: () => kt,
	findItem: () => At,
	finite: () => jt,
	flatten: () => Zr,
	flavor: () => Mt,
	forward: () => Qr,
	forwardAsync: () => $r,
	function: () => U,
	function_: () => U,
	getDefault: () => R,
	getDefaults: () => ei,
	getDefaultsAsync: () => z,
	getDescription: () => ti,
	getDotPath: () => _e,
	getExamples: () => ni,
	getFallback: () => L,
	getFallbacks: () => B,
	getFallbacksAsync: () => V,
	getGlobalConfig: () => g,
	getGlobalMessage: () => ie,
	getMetadata: () => ri,
	getSchemaMessage: () => se,
	getSpecificMessage: () => ue,
	getTitle: () => ii,
	graphemes: () => Nt,
	gtValue: () => Pt,
	guard: () => Ft,
	hash: () => Lt,
	hexColor: () => zt,
	hexadecimal: () => Rt,
	imei: () => Bt,
	includes: () => Vt,
	instance: () => vi,
	integer: () => Ht,
	intersect: () => yi,
	intersectAsync: () => bi,
	ip: () => Ut,
	ipv4: () => Wt,
	ipv6: () => Gt,
	is: () => ai,
	isOfKind: () => ve,
	isOfType: () => ye,
	isValiError: () => be,
	isbn: () => Zt,
	isoDate: () => $t,
	isoDateTime: () => en,
	isoDateTimeSecond: () => tn,
	isoTime: () => nn,
	isoTimeSecond: () => rn,
	isoTimestamp: () => an,
	isoWeek: () => on,
	isrc: () => Qt,
	jwsCompact: () => sn,
	keyof: () => ga,
	ksuid: () => cn,
	lazy: () => xi,
	lazyAsync: () => Si,
	length: () => ln,
	literal: () => Ci,
	looseObject: () => wi,
	looseObjectAsync: () => Ti,
	looseTuple: () => Ei,
	looseTupleAsync: () => Di,
	ltValue: () => un,
	mac: () => dn,
	mac48: () => fn,
	mac64: () => pn,
	map: () => Oi,
	mapAsync: () => ki,
	mapItems: () => mn,
	maxBytes: () => hn,
	maxCodePoints: () => gn,
	maxEntries: () => _n,
	maxGraphemes: () => vn,
	maxLength: () => yn,
	maxSize: () => bn,
	maxValue: () => xn,
	maxWords: () => Sn,
	message: () => _a,
	metadata: () => Cn,
	mimeType: () => wn,
	minBytes: () => Tn,
	minCodePoints: () => En,
	minEntries: () => Dn,
	minGraphemes: () => On,
	minLength: () => kn,
	minSize: () => An,
	minValue: () => jn,
	minWords: () => Mn,
	multipleOf: () => Nn,
	nan: () => Ai,
	nanoid: () => Pn,
	never: () => ji,
	nonEmpty: () => Fn,
	nonNullable: () => Mi,
	nonNullableAsync: () => Ni,
	nonNullish: () => Pi,
	nonNullishAsync: () => Fi,
	nonOptional: () => G,
	nonOptionalAsync: () => K,
	nonTrimmed: () => In,
	normalize: () => Ln,
	notBytes: () => Rn,
	notCodePoints: () => zn,
	notEntries: () => Bn,
	notGraphemes: () => Vn,
	notLength: () => Hn,
	notSize: () => Un,
	notValue: () => Wn,
	notValues: () => Gn,
	notWords: () => Kn,
	null: () => q,
	null_: () => q,
	nullable: () => Ii,
	nullableAsync: () => Li,
	nullish: () => Ri,
	nullishAsync: () => zi,
	number: () => Bi,
	object: () => Vi,
	objectAsync: () => Hi,
	objectWithRest: () => Ui,
	objectWithRestAsync: () => Wi,
	octal: () => qn,
	omit: () => va,
	optional: () => J,
	optionalAsync: () => Gi,
	parse: () => ya,
	parseAsync: () => ba,
	parseBoolean: () => Xn,
	parseJson: () => Zn,
	parser: () => xa,
	parserAsync: () => Sa,
	partial: () => Ca,
	partialAsync: () => wa,
	partialCheck: () => $n,
	partialCheckAsync: () => er,
	pick: () => Ta,
	picklist: () => Ki,
	pipe: () => Ea,
	pipeAsync: () => Da,
	promise: () => qi,
	rawCheck: () => tr,
	rawCheckAsync: () => nr,
	rawTransform: () => rr,
	rawTransformAsync: () => ir,
	readonly: () => ar,
	record: () => Ji,
	recordAsync: () => Yi,
	reduceItems: () => or,
	regex: () => sr,
	required: () => Oa,
	requiredAsync: () => ka,
	returns: () => cr,
	returnsAsync: () => lr,
	rfcEmail: () => ur,
	safeInteger: () => dr,
	safeParse: () => Aa,
	safeParseAsync: () => ja,
	safeParser: () => Ma,
	safeParserAsync: () => Na,
	set: () => Xi,
	setAsync: () => Zi,
	setGlobalConfig: () => te,
	setGlobalMessage: () => re,
	setSchemaMessage: () => oe,
	setSpecificMessage: () => le,
	size: () => fr,
	slug: () => pr,
	someItem: () => mr,
	sortItems: () => hr,
	startsWith: () => gr,
	strictObject: () => Qi,
	strictObjectAsync: () => $i,
	strictTuple: () => ea,
	strictTupleAsync: () => ta,
	string: () => na,
	stringifyJson: () => _r,
	summarize: () => Pa,
	symbol: () => ra,
	title: () => vr,
	toBigint: () => yr,
	toBoolean: () => br,
	toCamelCase: () => xr,
	toDate: () => Sr,
	toKebabCase: () => Cr,
	toLowerCase: () => wr,
	toMaxValue: () => Tr,
	toMinValue: () => Er,
	toNumber: () => Dr,
	toPascalCase: () => Or,
	toSnakeCase: () => kr,
	toString: () => Ar,
	toUpperCase: () => jr,
	transform: () => Mr,
	transformAsync: () => Nr,
	trim: () => Pr,
	trimEnd: () => Fr,
	trimStart: () => Lr,
	trimmed: () => Ir,
	tuple: () => ia,
	tupleAsync: () => aa,
	tupleWithRest: () => oa,
	tupleWithRestAsync: () => sa,
	ulid: () => Rr,
	undefined: () => ca,
	undefined_: () => ca,
	undefinedable: () => la,
	undefinedableAsync: () => ua,
	union: () => da,
	unionAsync: () => fa,
	unknown: () => pa,
	unwrap: () => Fa,
	url: () => zr,
	uuid: () => Br,
	value: () => Vr,
	values: () => Hr,
	variant: () => ma,
	variantAsync: () => ha,
	void: () => X,
	void_: () => X,
	words: () => Ur
}), h, ee = {
	lang: void 0,
	message: void 0,
	abortEarly: void 0,
	abortPipeEarly: void 0
};
function te(e) {
	h = {
		...h,
		...e
	};
}
/* @__NO_SIDE_EFFECTS__ */
function g(e) {
	return !e && !h ? ee : {
		lang: e?.lang ?? h?.lang,
		message: e?.message,
		abortEarly: e?.abortEarly ?? h?.abortEarly,
		abortPipeEarly: e?.abortPipeEarly ?? h?.abortPipeEarly
	};
}
function ne() {
	h = void 0;
}
var _;
function re(e, t) {
	_ ||= /* @__PURE__ */ new Map(), _.set(t, e);
}
/* @__NO_SIDE_EFFECTS__ */
function ie(e) {
	return _?.get(e);
}
function ae(e) {
	_?.delete(e);
}
var v;
function oe(e, t) {
	v ||= /* @__PURE__ */ new Map(), v.set(t, e);
}
/* @__NO_SIDE_EFFECTS__ */
function se(e) {
	return v?.get(e);
}
function ce(e) {
	v?.delete(e);
}
var y;
function le(e, t, n) {
	y ||= /* @__PURE__ */ new Map(), y.get(e) || y.set(e, /* @__PURE__ */ new Map()), y.get(e).set(n, t);
}
/* @__NO_SIDE_EFFECTS__ */
function ue(e, t) {
	return y?.get(e)?.get(t);
}
function de(e, t) {
	y?.get(e)?.delete(t);
}
/* @__NO_SIDE_EFFECTS__ */
function b(e) {
	let t = typeof e;
	return t === "string" ? `"${e}"` : t === "number" || t === "bigint" || t === "boolean" ? `${e}` : t === "object" || t === "function" ? (e && Object.getPrototypeOf(e)?.constructor?.name) ?? "null" : t;
}
function x(e, t, n, r, i) {
	let a = i && "input" in i ? i.input : n.value, o = i?.expected ?? e.expects ?? null, s = i?.received ?? /* @__PURE__ */ b(a), c = {
		kind: e.kind,
		type: e.type,
		input: a,
		expected: o,
		received: s,
		message: `Invalid ${t}: ${o ? `Expected ${o} but r` : "R"}eceived ${s}`,
		requirement: e.requirement,
		path: i?.path,
		issues: i?.issues,
		lang: r.lang,
		abortEarly: r.abortEarly,
		abortPipeEarly: r.abortPipeEarly
	}, l = e.kind === "schema", u = i?.message ?? e.message ?? /* @__PURE__ */ ue(e.reference, c.lang) ?? (l ? /* @__PURE__ */ se(c.lang) : null) ?? r.message ?? /* @__PURE__ */ ie(c.lang);
	u !== void 0 && (c.message = typeof u == "function" ? u(c) : u), l && (n.typed = !1), n.issues ? n.issues.push(c) : n.issues = [c];
}
/* @__NO_SIDE_EFFECTS__ */
function S(e) {
	return {
		typed: e.typed,
		value: e.value,
		issues: e.issues?.map((e) => ({
			...e,
			path: e.path && [...e.path]
		}))
	};
}
/* @__NO_SIDE_EFFECTS__ */
function C(e, t, n, r) {
	let i = "", a = !0, o = 0, s = 0, c = 0, l = 0, u = (s) => {
		if (s > o) {
			let c = e.slice(o, s).toLowerCase();
			if (a ? n : r) {
				let e = c.charCodeAt(0);
				if (e >= 97 && e <= 122) c = String.fromCharCode(e - 32) + c.slice(1);
				else {
					let t = e >= 55296 && e <= 56319 ? 2 : 1;
					c = c.slice(0, t).toUpperCase() + c.slice(t);
				}
			}
			i += a ? c : t + c, a = !1;
		}
	};
	for (let t = 0; t < e.length; t++) {
		let n = e.charCodeAt(t), r, i = 1;
		if (n === 32 || n === 9 || n === 10 || n === 11 || n === 12 || n === 13 || n === 45 || n === 95) u(t), o = t + 1, r = 0;
		else if (n < 128) r = n >= 65 && n <= 90 ? 1 : n >= 97 && n <= 122 ? 2 : 3;
		else {
			let n = String.fromCodePoint(e.codePointAt(t));
			i = n.length;
			let a = n.toLowerCase();
			r = a === n.toUpperCase() ? 3 : n === a ? 2 : 1;
		}
		r === 1 && (s === 2 || s === 3) && t > o ? (u(t), o = t) : r === 2 && s === 1 && c === 1 && l > o && (u(l), o = l), c = s, s = r, l = t, t += i - 1;
	}
	return u(e.length), i;
}
var fe;
/* @__NO_SIDE_EFFECTS__ */
function w(e) {
	return fe ||= new TextEncoder(), fe.encode(e).length;
}
/* @__NO_SIDE_EFFECTS__ */
function T(e) {
	let t = e.length, n = e.length - 1;
	for (let r = 0; r < n;) e.codePointAt(r) <= 65535 ? r++ : (r += 2, t--);
	return t;
}
var pe;
/* @__NO_SIDE_EFFECTS__ */
function E(e) {
	pe ||= new Intl.Segmenter();
	let t = pe.segment(e), n = 0;
	for (let e of t) n++;
	return n;
}
/* @__NO_SIDE_EFFECTS__ */
function D(e, t) {
	if ("pipe" in e) {
		let n = [];
		for (let r = e.pipe.length - 1; r >= 0; r--) {
			let i = e.pipe[r];
			if (i.kind === "schema" && "pipe" in i) n.push(i);
			else if (i.kind === "metadata" && i.type === t) return i[t];
		}
		for (let e of n) {
			let n = /* @__PURE__ */ D(e, t);
			if (n !== void 0) return n;
		}
	}
}
var O;
/* @__NO_SIDE_EFFECTS__ */
function k(e, t) {
	O ||= /* @__PURE__ */ new Map();
	let n = String(e), r = O.get(n);
	r || (r = new Intl.Segmenter(e, { granularity: "word" }), O.set(n, r));
	let i = r.segment(t), a = 0;
	for (let e of i) e.isWordLike && a++;
	return a;
}
/* @__NO_SIDE_EFFECTS__ */
function me(e) {
	let t = e.length, n = 1, r = 0;
	for (; t;) {
		let i = e.charCodeAt(--t);
		if (i >= 48 && i <= 57) {
			let e = i - 48;
			n ^= 1, r += n ? e > 4 ? e * 2 - 9 : e * 2 : e;
		}
	}
	return r % 10 == 0;
}
/* @__NO_SIDE_EFFECTS__ */
function A(e, t) {
	return e === t || Number.isNaN(e) && Number.isNaN(t);
}
/* @__NO_SIDE_EFFECTS__ */
function j(e, t) {
	return Object.prototype.hasOwnProperty.call(e, t) && t !== "__proto__" && t !== "prototype" && t !== "constructor";
}
/* @__NO_SIDE_EFFECTS__ */
function M(e, t) {
	return Number.isNaN(e) && Number.isNaN(t) || e <= t && e >= t;
}
/* @__NO_SIDE_EFFECTS__ */
function N(e, t) {
	let n = [...new Set(e)];
	return n.length > 1 ? `(${n.join(` ${t} `)})` : n[0] ?? "never";
}
function P(e) {
	return e["~standard"] = {
		version: 1,
		vendor: "valibot",
		validate: (t) => e["~run"]({ value: t }, /* @__PURE__ */ g())
	}, e;
}
/* @__NO_SIDE_EFFECTS__ */
function he(e, t) {
	let n = {};
	for (let r of e) n[r] = t;
	return n;
}
/* @__NO_SIDE_EFFECTS__ */
function ge(e) {
	let t = {};
	for (let n of e) Object.assign(t, n.entries);
	return t;
}
/* @__NO_SIDE_EFFECTS__ */
function _e(e) {
	if (e.path) {
		let t = "", n = "";
		for (let r of e.path) if (typeof r.key == "string" || typeof r.key == "number") t += `${n}${r.key}`, n = ".";
		else return null;
		return t;
	}
	return null;
}
/* @__NO_SIDE_EFFECTS__ */
function ve(e, t) {
	return t.kind === e;
}
/* @__NO_SIDE_EFFECTS__ */
function ye(e, t) {
	return t.type === e;
}
var F = class extends Error {
	constructor(e) {
		super(e[0].message), this.name = "ValiError", this.issues = e;
	}
};
/* @__NO_SIDE_EFFECTS__ */
function be(e) {
	return e instanceof F;
}
/* @__NO_SIDE_EFFECTS__ */
function xe(e) {
	return {
		kind: "transformation",
		type: "args",
		reference: xe,
		async: !1,
		schema: e,
		"~run"(e, t) {
			let n = e.value;
			return e.value = (...e) => {
				let r = this.schema["~run"]({ value: e }, t);
				if (r.issues) throw new F(r.issues);
				return n(...r.value);
			}, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Se(e) {
	return {
		kind: "transformation",
		type: "args",
		reference: Se,
		async: !1,
		schema: e,
		"~run"(t, n) {
			let r = t.value;
			return t.value = async (...t) => {
				let i = await e["~run"]({ value: t }, n);
				if (i.issues) throw new F(i.issues);
				return r(...i.value);
			}, t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ce() {
	return {
		kind: "transformation",
		type: "await",
		reference: Ce,
		async: !0,
		async "~run"(e) {
			return e.value = await e.value, e;
		}
	};
}
var we = /^(?:[\da-zA-Z+/][\da-zA-Z+/][\da-zA-Z+/][\da-zA-Z+/])*(?:[\da-zA-Z+/]{2}==|[\da-zA-Z+/]{3}=)?$/u, Te = /^[A-Z]{6}(?!00)[\dA-Z]{2}(?:[\dA-Z]{3})?$/u, Ee = /^[a-z][\da-z]*$/u, De = /^[+-]?(?:\d*\.)?\d+$/u, Oe = /^\d+$/u, ke = /^(?=.{1,253}$)(?:(?![Xx][Nn]--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/u, Ae = /^[\w+-]+(?:\.[\w+-]+)*@[\da-zA-Z]+(?:[.-][\da-zA-Z]+)*\.[a-zA-Z]{2,}$/u, je = /^(?:[\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0061}-\u{E007A}]{2}[\u{E0030}-\u{E0039}\u{E0061}-\u{E007A}]{1,3}\u{E007F}|(?:\p{Emoji}\uFE0F\u20E3?|\p{Emoji_Modifier_Base}\p{Emoji_Modifier}?|(?![\p{Emoji_Modifier_Base}\u{1F1E6}-\u{1F1FF}])\p{Emoji_Presentation})(?:\u200D(?:\p{Emoji}\uFE0F\u20E3?|\p{Emoji_Modifier_Base}\p{Emoji_Modifier}?|(?![\p{Emoji_Modifier_Base}\u{1F1E6}-\u{1F1FF}])\p{Emoji_Presentation}))*)+$/u, Me = /^(?:0[hHxX])?[\da-fA-F]+$/u, Ne = /^#(?:[\da-fA-F]{3,4}|[\da-fA-F]{6}|[\da-fA-F]{8})$/u, Pe = /^\d{15}$|^\d{2}-\d{6}-\d{6}-\d$/u, Fe = /^(?:(?:[1-9]|1\d|2[0-4])?\d|25[0-5])(?:\.(?:(?:[1-9]|1\d|2[0-4])?\d|25[0-5])){3}$/u, Ie = /^(?:(?:[\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}|(?:[\da-fA-F]{1,4}:){1,7}:|(?:[\da-fA-F]{1,4}:){1,6}:[\da-fA-F]{1,4}|(?:[\da-fA-F]{1,4}:){1,5}(?::[\da-fA-F]{1,4}){1,2}|(?:[\da-fA-F]{1,4}:){1,4}(?::[\da-fA-F]{1,4}){1,3}|(?:[\da-fA-F]{1,4}:){1,3}(?::[\da-fA-F]{1,4}){1,4}|(?:[\da-fA-F]{1,4}:){1,2}(?::[\da-fA-F]{1,4}){1,5}|[\da-fA-F]{1,4}:(?::[\da-fA-F]{1,4}){1,6}|:(?:(?::[\da-fA-F]{1,4}){1,7}|:)|[fF][eE]80:(?::[\da-fA-F]{0,4}){0,4}%[\da-zA-Z]+|::(?:[fF]{4}(?::0{1,4})?:)?(?:(?:25[0-5]|(?:2[0-4]|1?\d)?\d)\.){3}(?:25[0-5]|(?:2[0-4]|1?\d)?\d)|(?:[\da-fA-F]{1,4}:){1,4}:(?:(?:25[0-5]|(?:2[0-4]|1?\d)?\d)\.){3}(?:25[0-5]|(?:2[0-4]|1?\d)?\d))$/u, Le = /^(?:(?:[1-9]|1\d|2[0-4])?\d|25[0-5])(?:\.(?:(?:[1-9]|1\d|2[0-4])?\d|25[0-5])){3}$|^(?:(?:[\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}|(?:[\da-fA-F]{1,4}:){1,7}:|(?:[\da-fA-F]{1,4}:){1,6}:[\da-fA-F]{1,4}|(?:[\da-fA-F]{1,4}:){1,5}(?::[\da-fA-F]{1,4}){1,2}|(?:[\da-fA-F]{1,4}:){1,4}(?::[\da-fA-F]{1,4}){1,3}|(?:[\da-fA-F]{1,4}:){1,3}(?::[\da-fA-F]{1,4}){1,4}|(?:[\da-fA-F]{1,4}:){1,2}(?::[\da-fA-F]{1,4}){1,5}|[\da-fA-F]{1,4}:(?::[\da-fA-F]{1,4}){1,6}|:(?:(?::[\da-fA-F]{1,4}){1,7}|:)|[fF][eE]80:(?::[\da-fA-F]{0,4}){0,4}%[\da-zA-Z]+|::(?:[fF]{4}(?::0{1,4})?:)?(?:(?:25[0-5]|(?:2[0-4]|1?\d)?\d)\.){3}(?:25[0-5]|(?:2[0-4]|1?\d)?\d)|(?:[\da-fA-F]{1,4}:){1,4}:(?:(?:25[0-5]|(?:2[0-4]|1?\d)?\d)\.){3}(?:25[0-5]|(?:2[0-4]|1?\d)?\d))$/u, Re = /^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])$/u, ze = /^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3]):[0-5]\d$/u, Be = /^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3])(?::[0-5]\d){2}$/u, Ve = /^(?:0\d|1\d|2[0-3]):[0-5]\d$/u, He = /^(?:0\d|1\d|2[0-3])(?::[0-5]\d){2}$/u, Ue = /^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3])(?::[0-5]\d){2}(?:\.\d{1,9})?(?:Z| ?[+-](?:0\d|1\d|2[0-3])(?::?[0-5]\d)?)$/u, We = /^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/u, Ge = /^(?:[\w-]{2,3}|(?:[\w-][\w-][\w-][\w-])+(?:[\w-]{2,3})?)\.(?:[\w-]{2,3}|(?:[\w-][\w-][\w-][\w-])+(?:[\w-]{2,3})?)?\.(?:[\w-]{2,3}|(?:[\w-][\w-][\w-][\w-])+(?:[\w-]{2,3})?)?$/u, Ke = /^(?:[A-Z]{2}[A-Z\d]{3}\d{7}|[A-Z]{2}-[A-Z\d]{3}-\d{2}-\d{5})$/u, qe = /^[a-zA-Z0-9]{27}$/u, Je = /^(?:[\da-fA-F]{2}:){5}[\da-fA-F]{2}$|^(?:[\da-fA-F]{2}-){5}[\da-fA-F]{2}$|^(?:[\da-fA-F]{4}\.){2}[\da-fA-F]{4}$/u, Ye = /^(?:[\da-fA-F]{2}:){7}[\da-fA-F]{2}$|^(?:[\da-fA-F]{2}-){7}[\da-fA-F]{2}$|^(?:[\da-fA-F]{4}\.){3}[\da-fA-F]{4}$|^(?:[\da-fA-F]{4}:){3}[\da-fA-F]{4}$/u, Xe = /^(?:[\da-fA-F]{2}:){5}[\da-fA-F]{2}$|^(?:[\da-fA-F]{2}-){5}[\da-fA-F]{2}$|^(?:[\da-fA-F]{4}\.){2}[\da-fA-F]{4}$|^(?:[\da-fA-F]{2}:){7}[\da-fA-F]{2}$|^(?:[\da-fA-F]{2}-){7}[\da-fA-F]{2}$|^(?:[\da-fA-F]{4}\.){3}[\da-fA-F]{4}$|^(?:[\da-fA-F]{4}:){3}[\da-fA-F]{4}$/u, Ze = /^[\w-]+$/u, Qe = /^(?:0[oO])?[0-7]+$/u, $e = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/, et = /^[\da-z]+(?:[-_][\da-z]+)*$/u, tt = /^[0-7][\da-hjkmnp-tv-zA-HJKMNP-TV-Z]{25}$/u, nt = /^(?:[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}|0{8}-0{4}-0{4}-0{4}-0{12}|f{8}-f{4}-f{4}-f{4}-f{12})$/iu;
/* @__NO_SIDE_EFFECTS__ */
function rt(e) {
	return {
		kind: "validation",
		type: "base64",
		reference: rt,
		async: !1,
		expects: null,
		requirement: we,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "Base64", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function it(e) {
	return {
		kind: "validation",
		type: "bic",
		reference: it,
		async: !1,
		expects: null,
		requirement: Te,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "BIC", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function at(e) {
	return {
		kind: "transformation",
		type: "brand",
		reference: at,
		async: !1,
		name: e,
		"~run"(e) {
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ot(e, t) {
	return {
		kind: "validation",
		type: "bytes",
		reference: ot,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ w(e.value);
				n !== this.requirement && x(this, "bytes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function st(e, t) {
	return {
		kind: "validation",
		type: "check",
		reference: st,
		async: !1,
		expects: null,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "input", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ct(e, t) {
	return {
		kind: "validation",
		type: "check",
		reference: ct,
		async: !0,
		expects: null,
		requirement: e,
		message: t,
		async "~run"(e, t) {
			return e.typed && !await this.requirement(e.value) && x(this, "input", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function lt(e, t) {
	return {
		kind: "validation",
		type: "check_items",
		reference: lt,
		async: !1,
		expects: null,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) for (let n = 0; n < e.value.length; n++) {
				let r = e.value[n];
				if (!this.requirement(r, n, e.value) && (x(this, "item", e, t, {
					input: r,
					path: [{
						type: "array",
						origin: "value",
						input: e.value,
						key: n,
						value: r
					}]
				}), t.abortEarly)) break;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ut(e, t) {
	return {
		kind: "validation",
		type: "check_items",
		reference: ut,
		async: !0,
		expects: null,
		requirement: e,
		message: t,
		async "~run"(e, t) {
			if (e.typed) {
				let n = await Promise.all(e.value.map(this.requirement));
				for (let r = 0; r < e.value.length; r++) if (!n[r]) {
					let n = e.value[r];
					if (x(this, "item", e, t, {
						input: n,
						path: [{
							type: "array",
							origin: "value",
							input: e.value,
							key: r,
							value: n
						}]
					}), t.abortEarly) break;
				}
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function dt(e, t) {
	return {
		kind: "validation",
		type: "code_points",
		reference: dt,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ T(e.value);
				n !== this.requirement && x(this, "code points", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
var ft = /^(?:\d{13,19}|\d{4}(?: \d{3,6}){2,4}|\d{4}(?:-\d{3,6}){2,4})$/u, pt = /[- ]/gu, mt = [
	/^3[47]\d{13}$/u,
	/^3(?:0[0-5]|[68]\d)\d{11,13}$/u,
	/^6(?:011|4[4-9]\d|5\d{2})\d{12,15}$/u,
	/^(?:2131|1800|35\d{3})\d{11}$/u,
	/^(?:5[1-5]\d{2}|222\d|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)\d{12}$/u,
	/^(?:6[27]\d{14,17}|81\d{14,17})$/u,
	/^4\d{12}(?:\d{3,6})?$/u
];
/* @__NO_SIDE_EFFECTS__ */
function ht(e) {
	return {
		kind: "validation",
		type: "credit_card",
		reference: ht,
		async: !1,
		expects: null,
		requirement(e) {
			let t;
			return ft.test(e) && (t = e.replace(pt, "")) && mt.some((e) => e.test(t)) && /* @__PURE__ */ me(t);
		},
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "credit card", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function gt(e) {
	return {
		kind: "validation",
		type: "cuid2",
		reference: gt,
		async: !1,
		expects: null,
		requirement: Ee,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "Cuid2", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function _t(e) {
	return {
		kind: "validation",
		type: "decimal",
		reference: _t,
		async: !1,
		expects: null,
		requirement: De,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "decimal", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function vt(e) {
	return {
		kind: "metadata",
		type: "description",
		reference: vt,
		description: e
	};
}
/* @__NO_SIDE_EFFECTS__ */
function yt(e) {
	return {
		kind: "validation",
		type: "digits",
		reference: yt,
		async: !1,
		expects: null,
		requirement: Oe,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "digits", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function bt(e) {
	return {
		kind: "validation",
		type: "domain",
		reference: bt,
		expects: null,
		async: !1,
		requirement: ke,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "domain", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function xt(e) {
	return {
		kind: "validation",
		type: "email",
		reference: xt,
		expects: null,
		async: !1,
		requirement: Ae,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "email", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function St(e) {
	return {
		kind: "validation",
		type: "emoji",
		reference: St,
		async: !1,
		expects: null,
		requirement: je,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "emoji", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ct(e) {
	return {
		kind: "validation",
		type: "empty",
		reference: Ct,
		async: !1,
		expects: "0",
		message: e,
		"~run"(e, t) {
			return e.typed && e.value.length > 0 && x(this, "length", e, t, { received: `${e.value.length}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function wt(e, t) {
	return {
		kind: "validation",
		type: "ends_with",
		reference: wt,
		async: !1,
		expects: `"${e}"`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !e.value.endsWith(this.requirement) && x(this, "end", e, t, { received: `"${e.value.slice(-this.requirement.length)}"` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Tt(e, t) {
	return {
		kind: "validation",
		type: "entries",
		reference: Tt,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (!e.typed) return e;
			let n = Object.keys(e.value).length;
			return e.typed && n !== this.requirement && x(this, "entries", e, t, { received: `${n}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Et(e, t) {
	return {
		kind: "validation",
		type: "every_item",
		reference: Et,
		async: !1,
		expects: null,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !e.value.every(this.requirement) && x(this, "item", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Dt(e) {
	return {
		kind: "metadata",
		type: "examples",
		reference: Dt,
		examples: e
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ot(e, t) {
	let n = /* @__PURE__ */ b(e);
	return {
		kind: "validation",
		type: "excludes",
		reference: Ot,
		async: !1,
		expects: `!${n}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.includes(this.requirement) && x(this, "content", e, t, { received: n }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function kt(e) {
	return {
		kind: "transformation",
		type: "filter_items",
		reference: kt,
		async: !1,
		operation: e,
		"~run"(e) {
			return e.value = e.value.filter(this.operation), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function At(e) {
	return {
		kind: "transformation",
		type: "find_item",
		reference: At,
		async: !1,
		operation: e,
		"~run"(e) {
			return e.value = e.value.find(this.operation), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function jt(e) {
	return {
		kind: "validation",
		type: "finite",
		reference: jt,
		async: !1,
		expects: null,
		requirement: Number.isFinite,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "finite", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Mt(e) {
	return {
		kind: "transformation",
		type: "flavor",
		reference: Mt,
		async: !1,
		name: e,
		"~run"(e) {
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Nt(e, t) {
	return {
		kind: "validation",
		type: "graphemes",
		reference: Nt,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ E(e.value);
				n !== this.requirement && x(this, "graphemes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Pt(e, t) {
	return {
		kind: "validation",
		type: "gt_value",
		reference: Pt,
		async: !1,
		expects: `>${e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !(e.value > this.requirement) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ft(e, t) {
	return {
		kind: "transformation",
		type: "guard",
		reference: Ft,
		async: !1,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && (x(this, "input", e, t), e.typed = !1), e;
		}
	};
}
var It = {
	md4: 32,
	md5: 32,
	sha1: 40,
	sha256: 64,
	sha384: 96,
	sha512: 128,
	ripemd128: 32,
	ripemd160: 40,
	tiger128: 32,
	tiger160: 40,
	tiger192: 48,
	crc32: 8,
	crc32b: 8,
	adler32: 8
};
/* @__NO_SIDE_EFFECTS__ */
function Lt(e, t) {
	return {
		kind: "validation",
		type: "hash",
		reference: Lt,
		expects: null,
		async: !1,
		requirement: RegExp(e.map((e) => `^[a-fA-F0-9]{${It[e]}}$`).join("|"), "u"),
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "hash", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Rt(e) {
	return {
		kind: "validation",
		type: "hexadecimal",
		reference: Rt,
		async: !1,
		expects: null,
		requirement: Me,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "hexadecimal", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function zt(e) {
	return {
		kind: "validation",
		type: "hex_color",
		reference: zt,
		async: !1,
		expects: null,
		requirement: Ne,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "hex color", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Bt(e) {
	return {
		kind: "validation",
		type: "imei",
		reference: Bt,
		async: !1,
		expects: null,
		requirement(e) {
			return Pe.test(e) && /* @__PURE__ */ me(e);
		},
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "IMEI", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Vt(e, t) {
	let n = /* @__PURE__ */ b(e);
	return {
		kind: "validation",
		type: "includes",
		reference: Vt,
		async: !1,
		expects: n,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !e.value.includes(this.requirement) && x(this, "content", e, t, { received: `!${n}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ht(e) {
	return {
		kind: "validation",
		type: "integer",
		reference: Ht,
		async: !1,
		expects: null,
		requirement: Number.isInteger,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "integer", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ut(e) {
	return {
		kind: "validation",
		type: "ip",
		reference: Ut,
		async: !1,
		expects: null,
		requirement: Le,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "IP", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Wt(e) {
	return {
		kind: "validation",
		type: "ipv4",
		reference: Wt,
		async: !1,
		expects: null,
		requirement: Fe,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "IPv4", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Gt(e) {
	return {
		kind: "validation",
		type: "ipv6",
		reference: Gt,
		async: !1,
		expects: null,
		requirement: Ie,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "IPv6", e, t), e;
		}
	};
}
function Kt(e) {
	let t = 0;
	for (let n = 0; n < 10; n++) {
		let r = e.charCodeAt(n);
		if (r === 88) t += 10 * (10 - n);
		else if (r >= 48 && r <= 57) t += (r - 48) * (10 - n);
		else return !1;
	}
	return t % 11 == 0;
}
function qt(e) {
	let t = 0;
	for (let n = 0; n < 13; n++) {
		let r = e.charCodeAt(n);
		if (r < 48 || r > 57) return !1;
		t += (r - 48) * (n % 2 == 0 ? 1 : 3);
	}
	return t % 10 == 0;
}
var Jt = /[- ]/gu, Yt = /^\d{9}[\dX]$/u, Xt = /^97[89]\d{10}$/u;
/* @__NO_SIDE_EFFECTS__ */
function Zt(e) {
	return {
		kind: "validation",
		type: "isbn",
		reference: Zt,
		async: !1,
		expects: null,
		requirement(e) {
			let t = e.replace(Jt, "");
			return Yt.test(t) ? Kt(t) : Xt.test(t) ? qt(t) : !1;
		},
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "ISBN", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Qt(e) {
	return {
		kind: "validation",
		type: "isrc",
		reference: Qt,
		async: !1,
		expects: null,
		requirement: Ke,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "ISRC", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function $t(e) {
	return {
		kind: "validation",
		type: "iso_date",
		reference: $t,
		async: !1,
		expects: null,
		requirement: Re,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "date", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function en(e) {
	return {
		kind: "validation",
		type: "iso_date_time",
		reference: en,
		async: !1,
		expects: null,
		requirement: ze,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "date-time", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function tn(e) {
	return {
		kind: "validation",
		type: "iso_date_time_second",
		reference: tn,
		async: !1,
		expects: null,
		requirement: Be,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "date-time-second", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function nn(e) {
	return {
		kind: "validation",
		type: "iso_time",
		reference: nn,
		async: !1,
		expects: null,
		requirement: Ve,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "time", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function rn(e) {
	return {
		kind: "validation",
		type: "iso_time_second",
		reference: rn,
		async: !1,
		expects: null,
		requirement: He,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "time-second", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function an(e) {
	return {
		kind: "validation",
		type: "iso_timestamp",
		reference: an,
		async: !1,
		expects: null,
		requirement: Ue,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "timestamp", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function on(e) {
	return {
		kind: "validation",
		type: "iso_week",
		reference: on,
		async: !1,
		expects: null,
		requirement: We,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "week", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function sn(e) {
	return {
		kind: "validation",
		type: "jws_compact",
		reference: sn,
		async: !1,
		expects: null,
		requirement: Ge,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "JWS compact", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function cn(e) {
	return {
		kind: "validation",
		type: "ksuid",
		reference: cn,
		async: !1,
		expects: null,
		requirement: qe,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "KSUID", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ln(e, t) {
	return {
		kind: "validation",
		type: "length",
		reference: ln,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.length !== this.requirement && x(this, "length", e, t, { received: `${e.value.length}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function un(e, t) {
	return {
		kind: "validation",
		type: "lt_value",
		reference: un,
		async: !1,
		expects: `<${e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !(e.value < this.requirement) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function dn(e) {
	return {
		kind: "validation",
		type: "mac",
		reference: dn,
		async: !1,
		expects: null,
		requirement: Xe,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "MAC", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function fn(e) {
	return {
		kind: "validation",
		type: "mac48",
		reference: fn,
		async: !1,
		expects: null,
		requirement: Je,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "48-bit MAC", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function pn(e) {
	return {
		kind: "validation",
		type: "mac64",
		reference: pn,
		async: !1,
		expects: null,
		requirement: Ye,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "64-bit MAC", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function mn(e) {
	return {
		kind: "transformation",
		type: "map_items",
		reference: mn,
		async: !1,
		operation: e,
		"~run"(e) {
			return e.value = e.value.map(this.operation), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function hn(e, t) {
	return {
		kind: "validation",
		type: "max_bytes",
		reference: hn,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ w(e.value);
				n > this.requirement && x(this, "bytes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function gn(e, t) {
	return {
		kind: "validation",
		type: "max_code_points",
		reference: gn,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ T(e.value);
				n > this.requirement && x(this, "code points", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function _n(e, t) {
	return {
		kind: "validation",
		type: "max_entries",
		reference: _n,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (!e.typed) return e;
			let n = Object.keys(e.value).length;
			return e.typed && n > this.requirement && x(this, "entries", e, t, { received: `${n}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function vn(e, t) {
	return {
		kind: "validation",
		type: "max_graphemes",
		reference: vn,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ E(e.value);
				n > this.requirement && x(this, "graphemes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function yn(e, t) {
	return {
		kind: "validation",
		type: "max_length",
		reference: yn,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.length > this.requirement && x(this, "length", e, t, { received: `${e.value.length}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function bn(e, t) {
	return {
		kind: "validation",
		type: "max_size",
		reference: bn,
		async: !1,
		expects: `<=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.size > this.requirement && x(this, "size", e, t, { received: `${e.value.size}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function xn(e, t) {
	return {
		kind: "validation",
		type: "max_value",
		reference: xn,
		async: !1,
		expects: `<=${e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !(e.value <= this.requirement) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Sn(e, t, n) {
	return {
		kind: "validation",
		type: "max_words",
		reference: Sn,
		async: !1,
		expects: `<=${t}`,
		locales: e,
		requirement: t,
		message: n,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ k(this.locales, e.value);
				n > this.requirement && x(this, "words", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Cn(e) {
	return {
		kind: "metadata",
		type: "metadata",
		reference: Cn,
		metadata: e
	};
}
/* @__NO_SIDE_EFFECTS__ */
function wn(e, t) {
	return {
		kind: "validation",
		type: "mime_type",
		reference: wn,
		async: !1,
		expects: /* @__PURE__ */ N(e.map((e) => `"${e}"`), "|"),
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement.includes(e.value.type) && x(this, "MIME type", e, t, { received: `"${e.value.type}"` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Tn(e, t) {
	return {
		kind: "validation",
		type: "min_bytes",
		reference: Tn,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ w(e.value);
				n < this.requirement && x(this, "bytes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function En(e, t) {
	return {
		kind: "validation",
		type: "min_code_points",
		reference: En,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ T(e.value);
				n < this.requirement && x(this, "code points", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Dn(e, t) {
	return {
		kind: "validation",
		type: "min_entries",
		reference: Dn,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (!e.typed) return e;
			let n = Object.keys(e.value).length;
			return e.typed && n < this.requirement && x(this, "entries", e, t, { received: `${n}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function On(e, t) {
	return {
		kind: "validation",
		type: "min_graphemes",
		reference: On,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ E(e.value);
				n < this.requirement && x(this, "graphemes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function kn(e, t) {
	return {
		kind: "validation",
		type: "min_length",
		reference: kn,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.length < this.requirement && x(this, "length", e, t, { received: `${e.value.length}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function An(e, t) {
	return {
		kind: "validation",
		type: "min_size",
		reference: An,
		async: !1,
		expects: `>=${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.size < this.requirement && x(this, "size", e, t, { received: `${e.value.size}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function jn(e, t) {
	return {
		kind: "validation",
		type: "min_value",
		reference: jn,
		async: !1,
		expects: `>=${e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !(e.value >= this.requirement) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Mn(e, t, n) {
	return {
		kind: "validation",
		type: "min_words",
		reference: Mn,
		async: !1,
		expects: `>=${t}`,
		locales: e,
		requirement: t,
		message: n,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ k(this.locales, e.value);
				n < this.requirement && x(this, "words", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Nn(e, t) {
	return {
		kind: "validation",
		type: "multiple_of",
		reference: Nn,
		async: !1,
		expects: `%${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value % this.requirement != 0 && x(this, "multiple", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Pn(e) {
	return {
		kind: "validation",
		type: "nanoid",
		reference: Pn,
		async: !1,
		expects: null,
		requirement: Ze,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "Nano ID", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Fn(e) {
	return {
		kind: "validation",
		type: "non_empty",
		reference: Fn,
		async: !1,
		expects: "!0",
		message: e,
		"~run"(e, t) {
			return e.typed && e.value.length === 0 && x(this, "length", e, t, { received: "0" }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function In(e) {
	return {
		kind: "validation",
		type: "non_trimmed",
		reference: In,
		async: !1,
		expects: null,
		message: e,
		"~run"(e, t) {
			return e.typed && e.value === e.value.trim() && x(this, "whitespace", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ln(e) {
	return {
		kind: "transformation",
		type: "normalize",
		reference: Ln,
		async: !1,
		form: e,
		"~run"(e) {
			return e.value = e.value.normalize(this.form), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Rn(e, t) {
	return {
		kind: "validation",
		type: "not_bytes",
		reference: Rn,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ w(e.value);
				n === this.requirement && x(this, "bytes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function zn(e, t) {
	return {
		kind: "validation",
		type: "not_code_points",
		reference: zn,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ T(e.value);
				n === this.requirement && x(this, "code points", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Bn(e, t) {
	return {
		kind: "validation",
		type: "not_entries",
		reference: Bn,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (!e.typed) return e;
			let n = Object.keys(e.value).length;
			return e.typed && n === this.requirement && x(this, "entries", e, t, { received: `${n}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Vn(e, t) {
	return {
		kind: "validation",
		type: "not_graphemes",
		reference: Vn,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ E(e.value);
				n === this.requirement && x(this, "graphemes", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Hn(e, t) {
	return {
		kind: "validation",
		type: "not_length",
		reference: Hn,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.length === this.requirement && x(this, "length", e, t, { received: `${e.value.length}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Un(e, t) {
	return {
		kind: "validation",
		type: "not_size",
		reference: Un,
		async: !1,
		expects: `!${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.size === this.requirement && x(this, "size", e, t, { received: `${e.value.size}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Wn(e, t) {
	return {
		kind: "validation",
		type: "not_value",
		reference: Wn,
		async: !1,
		expects: e instanceof Date ? `!${e.toJSON()}` : `!${/* @__PURE__ */ b(e)}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && /* @__PURE__ */ M(this.requirement, e.value) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Gn(e, t) {
	return {
		kind: "validation",
		type: "not_values",
		reference: Gn,
		async: !1,
		expects: `!${/* @__PURE__ */ N(e.map((e) => e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)), "|")}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && this.requirement.some((t) => /* @__PURE__ */ M(t, e.value)) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Kn(e, t, n) {
	return {
		kind: "validation",
		type: "not_words",
		reference: Kn,
		async: !1,
		expects: `!${t}`,
		locales: e,
		requirement: t,
		message: n,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ k(this.locales, e.value);
				n === this.requirement && x(this, "words", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function qn(e) {
	return {
		kind: "validation",
		type: "octal",
		reference: qn,
		async: !1,
		expects: null,
		requirement: Qe,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "octal", e, t), e;
		}
	};
}
var Jn = [
	!0,
	1,
	"true",
	"1",
	"yes",
	"y",
	"on",
	"enabled"
], Yn = [
	!1,
	0,
	"false",
	"0",
	"no",
	"n",
	"off",
	"disabled"
];
/* @__NO_SIDE_EFFECTS__ */
function Xn(e, t) {
	let n = (e) => typeof e == "string" ? e.toLowerCase() : e, r = e?.truthy ?? Jn, i = e?.falsy ?? Yn, a = e?.truthy ? e.truthy.map(n) : Jn, o = e?.falsy ? e.falsy.map(n) : Yn;
	return {
		kind: "transformation",
		type: "parse_boolean",
		reference: Xn,
		expects: /* @__PURE__ */ N([...r, ...i].map(b), "|"),
		config: e,
		message: t,
		async: !1,
		"~run"(e, t) {
			let r = n(e.value);
			return a.includes(r) ? e.value = !0 : o.includes(r) ? e.value = !1 : (x(this, "boolean", e, t), e.typed = !1), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Zn(e, t) {
	return {
		kind: "transformation",
		type: "parse_json",
		reference: Zn,
		config: e,
		message: t,
		async: !1,
		"~run"(e, t) {
			try {
				e.value = JSON.parse(e.value, this.config?.reviver);
			} catch (n) {
				if (n instanceof Error) x(this, "JSON", e, t, { received: `"${n.message}"` }), e.typed = !1;
				else throw n;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Qn(e, t) {
	if (e.issues) for (let n of t) for (let t of e.issues) {
		let e = !1, r = Math.min(n.length, t.path?.length ?? 0);
		for (let i = 0; i < r; i++) if (n[i] !== t.path[i].key && (n[i] !== "$" || t.path[i].type !== "array")) {
			e = !0;
			break;
		}
		if (!e) return !1;
	}
	return !0;
}
/* @__NO_SIDE_EFFECTS__ */
function $n(e, t, n) {
	return {
		kind: "validation",
		type: "partial_check",
		reference: $n,
		async: !1,
		expects: null,
		paths: e,
		requirement: t,
		message: n,
		"~run"(t, n) {
			return (t.typed || /* @__PURE__ */ Qn(t, e)) && !this.requirement(t.value) && x(this, "input", t, n), t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function er(e, t, n) {
	return {
		kind: "validation",
		type: "partial_check",
		reference: er,
		async: !0,
		expects: null,
		paths: e,
		requirement: t,
		message: n,
		async "~run"(t, n) {
			return (t.typed || /* @__PURE__ */ Qn(t, e)) && !await this.requirement(t.value) && x(this, "input", t, n), t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function tr(e) {
	return {
		kind: "validation",
		type: "raw_check",
		reference: tr,
		async: !1,
		expects: null,
		"~run"(t, n) {
			return e({
				dataset: t,
				config: n,
				addIssue: (e) => x(this, e?.label ?? "input", t, n, e)
			}), t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function nr(e) {
	return {
		kind: "validation",
		type: "raw_check",
		reference: nr,
		async: !0,
		expects: null,
		async "~run"(t, n) {
			return await e({
				dataset: t,
				config: n,
				addIssue: (e) => x(this, e?.label ?? "input", t, n, e)
			}), t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function rr(e) {
	return {
		kind: "transformation",
		type: "raw_transform",
		reference: rr,
		async: !1,
		"~run"(t, n) {
			let r = e({
				dataset: t,
				config: n,
				addIssue: (e) => x(this, e?.label ?? "input", t, n, e),
				NEVER: null
			});
			return t.issues ? t.typed = !1 : t.value = r, t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ir(e) {
	return {
		kind: "transformation",
		type: "raw_transform",
		reference: ir,
		async: !0,
		async "~run"(t, n) {
			let r = await e({
				dataset: t,
				config: n,
				addIssue: (e) => x(this, e?.label ?? "input", t, n, e),
				NEVER: null
			});
			return t.issues ? t.typed = !1 : t.value = r, t;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ar() {
	return {
		kind: "transformation",
		type: "readonly",
		reference: ar,
		async: !1,
		"~run"(e) {
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function or(e, t) {
	return {
		kind: "transformation",
		type: "reduce_items",
		reference: or,
		async: !1,
		operation: e,
		initial: t,
		"~run"(e) {
			return e.value = e.value.reduce(this.operation, this.initial), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function sr(e, t) {
	return {
		kind: "validation",
		type: "regex",
		reference: sr,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "format", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function cr(e) {
	return {
		kind: "transformation",
		type: "returns",
		reference: cr,
		async: !1,
		schema: e,
		"~run"(e, t) {
			let n = e.value;
			return e.value = (...e) => {
				let r = this.schema["~run"]({ value: n(...e) }, t);
				if (r.issues) throw new F(r.issues);
				return r.value;
			}, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function lr(e) {
	return {
		kind: "transformation",
		type: "returns",
		reference: lr,
		async: !1,
		schema: e,
		"~run"(e, t) {
			let n = e.value;
			return e.value = async (...e) => {
				let r = await this.schema["~run"]({ value: await n(...e) }, t);
				if (r.issues) throw new F(r.issues);
				return r.value;
			}, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function ur(e) {
	return {
		kind: "validation",
		type: "rfc_email",
		reference: ur,
		expects: null,
		async: !1,
		requirement: $e,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "email", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function dr(e) {
	return {
		kind: "validation",
		type: "safe_integer",
		reference: dr,
		async: !1,
		expects: null,
		requirement: Number.isSafeInteger,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "safe integer", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function fr(e, t) {
	return {
		kind: "validation",
		type: "size",
		reference: fr,
		async: !1,
		expects: `${e}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && e.value.size !== this.requirement && x(this, "size", e, t, { received: `${e.value.size}` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function pr(e) {
	return {
		kind: "validation",
		type: "slug",
		reference: pr,
		async: !1,
		expects: null,
		requirement: et,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "slug", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function mr(e, t) {
	return {
		kind: "validation",
		type: "some_item",
		reference: mr,
		async: !1,
		expects: null,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !e.value.some(this.requirement) && x(this, "item", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function hr(e) {
	return {
		kind: "transformation",
		type: "sort_items",
		reference: hr,
		async: !1,
		operation: e,
		"~run"(e) {
			return e.value = e.value.sort(this.operation), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function gr(e, t) {
	return {
		kind: "validation",
		type: "starts_with",
		reference: gr,
		async: !1,
		expects: `"${e}"`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !e.value.startsWith(this.requirement) && x(this, "start", e, t, { received: `"${e.value.slice(0, this.requirement.length)}"` }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function _r(e, t) {
	return {
		kind: "transformation",
		type: "stringify_json",
		reference: _r,
		message: t,
		config: e,
		async: !1,
		"~run"(e, t) {
			try {
				let n = JSON.stringify(e.value, this.config?.replacer, this.config?.space);
				n === void 0 ? (x(this, "JSON", e, t), e.typed = !1) : e.value = n;
			} catch (n) {
				if (n instanceof Error) x(this, "JSON", e, t, { received: `"${n.message}"` }), e.typed = !1;
				else throw n;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function vr(e) {
	return {
		kind: "metadata",
		type: "title",
		reference: vr,
		title: e
	};
}
/* @__NO_SIDE_EFFECTS__ */
function yr(e) {
	return {
		kind: "transformation",
		type: "to_bigint",
		reference: yr,
		async: !1,
		message: e,
		"~run"(e, t) {
			try {
				e.value = BigInt(e.value);
			} catch {
				x(this, "bigint", e, t), e.typed = !1;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function br() {
	return {
		kind: "transformation",
		type: "to_boolean",
		reference: br,
		async: !1,
		"~run"(e) {
			return e.value = !!e.value, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function xr() {
	return {
		kind: "transformation",
		type: "to_camel_case",
		reference: xr,
		async: !1,
		"~run"(e) {
			return e.value = /* @__PURE__ */ C(e.value, "", !1, !0), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Sr(e) {
	return {
		kind: "transformation",
		type: "to_date",
		reference: Sr,
		async: !1,
		message: e,
		"~run"(e, t) {
			try {
				e.value = new Date(e.value), isNaN(e.value) && (x(this, "date", e, t, { received: "\"Invalid Date\"" }), e.typed = !1);
			} catch {
				x(this, "date", e, t), e.typed = !1;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Cr() {
	return {
		kind: "transformation",
		type: "to_kebab_case",
		reference: Cr,
		async: !1,
		"~run"(e) {
			return e.value = /* @__PURE__ */ C(e.value, "-", !1, !1), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function wr() {
	return {
		kind: "transformation",
		type: "to_lower_case",
		reference: wr,
		async: !1,
		"~run"(e) {
			return e.value = e.value.toLowerCase(), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Tr(e) {
	return {
		kind: "transformation",
		type: "to_max_value",
		reference: Tr,
		async: !1,
		requirement: e,
		"~run"(e) {
			return e.value = e.value > this.requirement ? this.requirement : e.value, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Er(e) {
	return {
		kind: "transformation",
		type: "to_min_value",
		reference: Er,
		async: !1,
		requirement: e,
		"~run"(e) {
			return e.value = e.value < this.requirement ? this.requirement : e.value, e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Dr(e) {
	return {
		kind: "transformation",
		type: "to_number",
		reference: Dr,
		async: !1,
		message: e,
		"~run"(e, t) {
			try {
				e.value = Number(e.value), isNaN(e.value) && (x(this, "number", e, t), e.typed = !1);
			} catch {
				x(this, "number", e, t), e.typed = !1;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Or() {
	return {
		kind: "transformation",
		type: "to_pascal_case",
		reference: Or,
		async: !1,
		"~run"(e) {
			return e.value = /* @__PURE__ */ C(e.value, "", !0, !0), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function kr() {
	return {
		kind: "transformation",
		type: "to_snake_case",
		reference: kr,
		async: !1,
		"~run"(e) {
			return e.value = /* @__PURE__ */ C(e.value, "_", !1, !1), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ar(e) {
	return {
		kind: "transformation",
		type: "to_string",
		reference: Ar,
		async: !1,
		message: e,
		"~run"(e, t) {
			try {
				e.value = String(e.value);
			} catch {
				x(this, "string", e, t), e.typed = !1;
			}
			return e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function jr() {
	return {
		kind: "transformation",
		type: "to_upper_case",
		reference: jr,
		async: !1,
		"~run"(e) {
			return e.value = e.value.toUpperCase(), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Mr(e) {
	return {
		kind: "transformation",
		type: "transform",
		reference: Mr,
		async: !1,
		operation: e,
		"~run"(e) {
			return e.value = this.operation(e.value), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Nr(e) {
	return {
		kind: "transformation",
		type: "transform",
		reference: Nr,
		async: !0,
		operation: e,
		async "~run"(e) {
			return e.value = await this.operation(e.value), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Pr() {
	return {
		kind: "transformation",
		type: "trim",
		reference: Pr,
		async: !1,
		"~run"(e) {
			return e.value = e.value.trim(), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Fr() {
	return {
		kind: "transformation",
		type: "trim_end",
		reference: Fr,
		async: !1,
		"~run"(e) {
			return e.value = e.value.trimEnd(), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ir(e) {
	return {
		kind: "validation",
		type: "trimmed",
		reference: Ir,
		async: !1,
		expects: null,
		message: e,
		"~run"(e, t) {
			return e.typed && e.value !== e.value.trim() && x(this, "whitespace", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Lr() {
	return {
		kind: "transformation",
		type: "trim_start",
		reference: Lr,
		async: !1,
		"~run"(e) {
			return e.value = e.value.trimStart(), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Rr(e) {
	return {
		kind: "validation",
		type: "ulid",
		reference: Rr,
		async: !1,
		expects: null,
		requirement: tt,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "ULID", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function zr(e) {
	return {
		kind: "validation",
		type: "url",
		reference: zr,
		async: !1,
		expects: null,
		requirement(e) {
			try {
				return URL.canParse ? URL.canParse(e) : (new URL(e), !0);
			} catch {
				return !1;
			}
		},
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement(e.value) && x(this, "URL", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Br(e) {
	return {
		kind: "validation",
		type: "uuid",
		reference: Br,
		async: !1,
		expects: null,
		requirement: nt,
		message: e,
		"~run"(e, t) {
			return e.typed && !this.requirement.test(e.value) && x(this, "UUID", e, t), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Vr(e, t) {
	return {
		kind: "validation",
		type: "value",
		reference: Vr,
		async: !1,
		expects: e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e),
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !/* @__PURE__ */ M(this.requirement, e.value) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Hr(e, t) {
	return {
		kind: "validation",
		type: "values",
		reference: Hr,
		async: !1,
		expects: `${/* @__PURE__ */ N(e.map((e) => e instanceof Date ? e.toJSON() : /* @__PURE__ */ b(e)), "|")}`,
		requirement: e,
		message: t,
		"~run"(e, t) {
			return e.typed && !this.requirement.some((t) => /* @__PURE__ */ M(t, e.value)) && x(this, "value", e, t, { received: e.value instanceof Date ? e.value.toJSON() : /* @__PURE__ */ b(e.value) }), e;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ur(e, t, n) {
	return {
		kind: "validation",
		type: "words",
		reference: Ur,
		async: !1,
		expects: `${t}`,
		locales: e,
		requirement: t,
		message: n,
		"~run"(e, t) {
			if (e.typed) {
				let n = /* @__PURE__ */ k(this.locales, e.value);
				n !== this.requirement && x(this, "words", e, t, { received: `${n}` });
			}
			return e;
		}
	};
}
var I = { abortEarly: !0 };
function Wr(e, t) {
	let n = e["~run"]({ value: t }, I).issues;
	if (n) throw new F(n);
}
var Gr = class {
	constructor(e) {
		this.refCount = 0, this.maxSize = e?.maxSize ?? 1e3, this.maxAge = e?.maxAge ?? Infinity, this.hasMaxAge = isFinite(this.maxAge);
	}
	stringify(e) {
		let t = typeof e;
		if (t === "string") return JSON.stringify(e);
		if (t === "number" || t === "boolean") return `${e}`;
		if (t === "bigint") return `${e}n`;
		if (t === "object" || t === "function") {
			if (e) {
				this.refIds ??= /* @__PURE__ */ new WeakMap();
				let t = this.refIds.get(e);
				return t || (t = ++this.refCount, this.refIds.set(e, t)), `#${t}`;
			}
			return "null";
		}
		return t;
	}
	key(e, t = {}) {
		return `${this.stringify(e)}|${this.stringify(t.lang)}|${this.stringify(t.message)}|${this.stringify(t.abortEarly)}|${this.stringify(t.abortPipeEarly)}`;
	}
	get(e) {
		if (!this.store) return;
		let t = this.store.get(e);
		if (t) {
			if (this.hasMaxAge && Date.now() - t[1] > this.maxAge) this.store.delete(e);
			else return this.store.delete(e), this.store.set(e, t), t[0];
		}
	}
	set(e, t) {
		this.store ??= /* @__PURE__ */ new Map(), this.store.delete(e);
		let n = this.hasMaxAge ? Date.now() : 0;
		this.store.set(e, [t, n]), this.store.size > this.maxSize && this.store.delete(this.store.keys().next().value);
	}
	clear() {
		this.store?.clear();
	}
};
/* @__NO_SIDE_EFFECTS__ */
function Kr(e, t) {
	return P({
		...e,
		cacheConfig: t,
		cache: new Gr(t),
		"~run"(t, n) {
			let r = this.cache.key(t.value, n), i = this.cache.get(r);
			return i || this.cache.set(r, i = e["~run"](t, n)), /* @__PURE__ */ S(i);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function qr(e, t) {
	let n;
	return P({
		...e,
		async: !0,
		cacheConfig: t,
		cache: new Gr(t),
		async "~run"(t, r) {
			let i = this.cache.key(t.value, r), a = this.cache.get(i);
			if (a) return /* @__PURE__ */ S(a);
			let o = n?.get(i);
			o || (n ??= /* @__PURE__ */ new Map(), o = Promise.resolve(e["~run"](t, r)), n.set(i, o));
			try {
				let e = await o;
				return this.cache.set(i, e), /* @__PURE__ */ S(e);
			} finally {
				n?.delete(i);
			}
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Jr(e, t) {
	return P({
		...e,
		"~run"(n, r) {
			return e["~run"](n, {
				...r,
				...t
			});
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function L(e, t, n) {
	return typeof e.fallback == "function" ? e.fallback(t, n) : e.fallback;
}
/* @__NO_SIDE_EFFECTS__ */
function Yr(e, t) {
	return P({
		...e,
		fallback: t,
		"~run"(t, n) {
			let r = e["~run"](t, n);
			return r.issues ? {
				typed: !0,
				value: /* @__PURE__ */ L(this, r, n)
			} : r;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Xr(e, t) {
	return P({
		...e,
		fallback: t,
		async: !0,
		async "~run"(t, n) {
			let r = await e["~run"](t, n);
			return r.issues ? {
				typed: !0,
				value: await /* @__PURE__ */ L(this, r, n)
			} : r;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Zr(e) {
	let t = {};
	for (let n of e) if (n.path) {
		let e = /* @__PURE__ */ _e(n);
		e === null ? t.other ? t.other.push(n.message) : t.other = [n.message] : (t.nested ||= {}, Object.prototype.hasOwnProperty.call(t.nested, e) ? t.nested[e].push(n.message) : t.nested[e] = [n.message]);
	} else t.root ? t.root.push(n.message) : t.root = [n.message];
	return t;
}
/* @__NO_SIDE_EFFECTS__ */
function Qr(e, t) {
	return {
		...e,
		"~run"(n, r) {
			let i = n.issues && [...n.issues];
			if (n = e["~run"](n, r), n.issues) {
				for (let e of n.issues) if (!i?.includes(e)) {
					let r = n.value;
					for (let n of t) {
						let t = r[n], i = {
							type: "unknown",
							origin: "value",
							input: r,
							key: n,
							value: t
						};
						if (e.path ? e.path.push(i) : e.path = [i], !t) break;
						r = t;
					}
				}
			}
			return n;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function $r(e, t) {
	return {
		...e,
		async: !0,
		async "~run"(n, r) {
			let i = n.issues && [...n.issues];
			if (n = await e["~run"](n, r), n.issues) {
				for (let e of n.issues) if (!i?.includes(e)) {
					let r = n.value;
					for (let n of t) {
						let t = r[n], i = {
							type: "unknown",
							origin: "value",
							input: r,
							key: n,
							value: t
						};
						if (e.path ? e.path.push(i) : e.path = [i], !t) break;
						r = t;
					}
				}
			}
			return n;
		}
	};
}
/* @__NO_SIDE_EFFECTS__ */
function R(e, t, n) {
	return typeof e.default == "function" ? e.default(t, n) : e.default;
}
/* @__NO_SIDE_EFFECTS__ */
function ei(e) {
	if ("entries" in e) {
		let t = {};
		for (let n in e.entries) t[n] = /* @__PURE__ */ ei(e.entries[n]);
		return t;
	}
	return "items" in e ? e.items.map(ei) : /* @__PURE__ */ R(e);
}
/* @__NO_SIDE_EFFECTS__ */
async function z(e) {
	return "entries" in e ? Object.fromEntries(await Promise.all(Object.entries(e.entries).map(async ([e, t]) => [e, await /* @__PURE__ */ z(t)]))) : "items" in e ? Promise.all(e.items.map(z)) : /* @__PURE__ */ R(e);
}
/* @__NO_SIDE_EFFECTS__ */
function ti(e) {
	return /* @__PURE__ */ D(e, "description");
}
/* @__NO_SIDE_EFFECTS__ */
function ni(e) {
	let t = [];
	function n(e) {
		if ("pipe" in e) {
			for (let r of e.pipe) if (r.kind === "schema" && "pipe" in r) n(r);
			else if (r.kind === "metadata" && r.type === "examples") for (let e of r.examples) t.push(e);
		}
	}
	return n(e), t;
}
/* @__NO_SIDE_EFFECTS__ */
function B(e) {
	if ("entries" in e) {
		let t = {};
		for (let n in e.entries) t[n] = /* @__PURE__ */ B(e.entries[n]);
		return t;
	}
	return "items" in e ? e.items.map(B) : /* @__PURE__ */ L(e);
}
/* @__NO_SIDE_EFFECTS__ */
async function V(e) {
	return "entries" in e ? Object.fromEntries(await Promise.all(Object.entries(e.entries).map(async ([e, t]) => [e, await /* @__PURE__ */ V(t)]))) : "items" in e ? Promise.all(e.items.map(V)) : /* @__PURE__ */ L(e);
}
/* @__NO_SIDE_EFFECTS__ */
function ri(e) {
	let t = {};
	function n(e) {
		if ("pipe" in e) for (let r of e.pipe) r.kind === "schema" && "pipe" in r ? n(r) : r.kind === "metadata" && r.type === "metadata" && Object.assign(t, r.metadata);
	}
	return n(e), t;
}
/* @__NO_SIDE_EFFECTS__ */
function ii(e) {
	return /* @__PURE__ */ D(e, "title");
}
/* @__NO_SIDE_EFFECTS__ */
function ai(e, t) {
	return !e["~run"]({ value: t }, I).issues;
}
/* @__NO_SIDE_EFFECTS__ */
function oi() {
	return P({
		kind: "schema",
		type: "any",
		reference: oi,
		expects: "any",
		async: !1,
		"~run"(e) {
			return e.typed = !0, e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function si(e, t) {
	return P({
		kind: "schema",
		type: "array",
		reference: si,
		expects: "Array",
		async: !1,
		item: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				for (let r = 0; r < n.length; r++) {
					let i = n[r], a = this.item["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ci(e, t) {
	return P({
		kind: "schema",
		type: "array",
		reference: ci,
		expects: "Array",
		async: !0,
		item: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				let r = await Promise.all(n.map((e) => this.item["~run"]({ value: e }, t)));
				for (let i = 0; i < r.length; i++) {
					let a = r[i];
					if (a.issues) {
						let r = {
							type: "array",
							origin: "value",
							input: n,
							key: i,
							value: n[i]
						};
						for (let t of a.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function li(e) {
	return P({
		kind: "schema",
		type: "bigint",
		reference: li,
		expects: "bigint",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "bigint" ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ui(e) {
	return P({
		kind: "schema",
		type: "blob",
		reference: ui,
		expects: "Blob",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value instanceof Blob ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function di(e) {
	return P({
		kind: "schema",
		type: "boolean",
		reference: di,
		expects: "boolean",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "boolean" ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function fi(e, t) {
	return P({
		kind: "schema",
		type: "custom",
		reference: fi,
		expects: "unknown",
		async: !1,
		check: e,
		message: t,
		"~run"(e, t) {
			return this.check(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function pi(e, t) {
	return P({
		kind: "schema",
		type: "custom",
		reference: pi,
		expects: "unknown",
		async: !0,
		check: e,
		message: t,
		async "~run"(e, t) {
			return await this.check(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function mi(e) {
	return P({
		kind: "schema",
		type: "date",
		reference: mi,
		expects: "Date",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value instanceof Date ? isNaN(e.value) ? x(this, "type", e, t, { received: "\"Invalid Date\"" }) : e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function H(e, t) {
	let n = [];
	for (let t in e) `${+t}` === t && typeof e[t] == "string" && Object.is(e[e[t]], +t) || n.push(e[t]);
	return P({
		kind: "schema",
		type: "enum",
		reference: H,
		expects: /* @__PURE__ */ N(n.map(b), "|"),
		async: !1,
		enum: e,
		options: n,
		message: t,
		"~run"(e, t) {
			return this.options.includes(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function hi(e, t) {
	return P({
		kind: "schema",
		type: "exact_optional",
		reference: hi,
		expects: e.expects,
		async: !1,
		wrapped: e,
		default: t,
		"~run"(e, t) {
			return this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function gi(e, t) {
	return P({
		kind: "schema",
		type: "exact_optional",
		reference: gi,
		expects: e.expects,
		async: !0,
		wrapped: e,
		default: t,
		async "~run"(e, t) {
			return this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _i(e) {
	return P({
		kind: "schema",
		type: "file",
		reference: _i,
		expects: "File",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value instanceof File ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function U(e) {
	return P({
		kind: "schema",
		type: "function",
		reference: U,
		expects: "Function",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "function" ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function vi(e, t) {
	return P({
		kind: "schema",
		type: "instance",
		reference: vi,
		expects: e.name,
		async: !1,
		class: e,
		message: t,
		"~run"(e, t) {
			return e.value instanceof this.class ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function W(e, t) {
	if (typeof e == typeof t) {
		if (/* @__PURE__ */ A(e, t) || e instanceof Date && t instanceof Date && /* @__PURE__ */ A(+e, +t)) return { value: e };
		if (e && t && e.constructor === Object && t.constructor === Object) {
			let n = {
				...e,
				...t
			};
			for (let r in t) if (Object.prototype.hasOwnProperty.call(e, r) && Object.prototype.hasOwnProperty.call(t, r)) {
				let i = /* @__PURE__ */ W(e[r], t[r]);
				if (i.issue) return i;
				n[r] = i.value;
			}
			return { value: n };
		}
		if (Array.isArray(e) && Array.isArray(t) && e.length === t.length) {
			let n = [...e];
			for (let r = 0; r < e.length; r++) {
				let i = /* @__PURE__ */ W(e[r], t[r]);
				if (i.issue) return i;
				n[r] = i.value;
			}
			return { value: n };
		}
	}
	return { issue: !0 };
}
/* @__NO_SIDE_EFFECTS__ */
function yi(e, t) {
	return P({
		kind: "schema",
		type: "intersect",
		reference: yi,
		expects: /* @__PURE__ */ N(e.map((e) => e.expects), "&"),
		async: !1,
		options: e,
		message: t,
		"~run"(e, t) {
			if (this.options.length) {
				let n = e.value, r;
				e.typed = !0;
				for (let i of this.options) {
					let a = i["~run"]({ value: n }, t);
					if (a.issues) {
						if (e.issues) for (let t of a.issues) e.issues.push(t);
						else e.issues = a.issues;
						if (t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.typed && (r ? r.push(a.value) : r = [a.value]);
				}
				if (e.typed) {
					e.value = r[0];
					for (let n = 1; n < r.length; n++) {
						let i = /* @__PURE__ */ W(e.value, r[n]);
						if (i.issue) {
							x(this, "type", e, t, { received: "unknown" });
							break;
						}
						e.value = i.value;
					}
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function bi(e, t) {
	return P({
		kind: "schema",
		type: "intersect",
		reference: bi,
		expects: /* @__PURE__ */ N(e.map((e) => e.expects), "&"),
		async: !0,
		options: e,
		message: t,
		async "~run"(e, t) {
			if (this.options.length) {
				let n = e.value, r;
				e.typed = !0;
				let i = await Promise.all(this.options.map((e) => e["~run"]({ value: n }, t)));
				for (let n of i) {
					if (n.issues) {
						if (e.issues) for (let t of n.issues) e.issues.push(t);
						else e.issues = n.issues;
						if (t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					n.typed || (e.typed = !1), e.typed && (r ? r.push(n.value) : r = [n.value]);
				}
				if (e.typed) {
					e.value = r[0];
					for (let n = 1; n < r.length; n++) {
						let i = /* @__PURE__ */ W(e.value, r[n]);
						if (i.issue) {
							x(this, "type", e, t, { received: "unknown" });
							break;
						}
						e.value = i.value;
					}
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function xi(e) {
	return P({
		kind: "schema",
		type: "lazy",
		reference: xi,
		expects: "unknown",
		async: !1,
		getter: e,
		"~run"(e, t) {
			return this.getter(e.value)["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Si(e) {
	return P({
		kind: "schema",
		type: "lazy",
		reference: Si,
		expects: "unknown",
		async: !0,
		getter: e,
		async "~run"(e, t) {
			return (await this.getter(e.value))["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ci(e, t) {
	return P({
		kind: "schema",
		type: "literal",
		reference: Ci,
		expects: /* @__PURE__ */ b(e),
		async: !1,
		literal: e,
		message: t,
		"~run"(e, t) {
			return /* @__PURE__ */ A(e.value, this.literal) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function wi(e, t) {
	return P({
		kind: "schema",
		type: "loose_object",
		reference: wi,
		expects: "Object",
		async: !1,
		entries: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				for (let r in this.entries) {
					let i = this.entries[r], a = r in n;
					if (a || (i.type === "exact_optional" || i.type === "optional" || i.type === "nullish") && i.default !== void 0) {
						let o = a ? n[r] : /* @__PURE__ */ R(i), s = i["~run"]({ value: o }, t);
						if (s.issues) {
							let i = {
								type: "object",
								origin: "value",
								input: n,
								key: r,
								value: o
							};
							for (let t of s.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
							if (e.issues ||= s.issues, t.abortEarly) {
								e.typed = !1;
								break;
							}
						}
						s.typed || (e.typed = !1), e.value[r] = s.value;
					} else if (i.fallback !== void 0) e.value[r] = /* @__PURE__ */ L(i);
					else if (i.type !== "exact_optional" && i.type !== "optional" && i.type !== "nullish" && (x(this, "key", e, t, {
						input: void 0,
						expected: `"${r}"`,
						path: [{
							type: "object",
							origin: "key",
							input: n,
							key: r,
							value: n[r]
						}]
					}), t.abortEarly)) break;
				}
				if (!e.issues || !t.abortEarly) for (let t in n) /* @__PURE__ */ j(n, t) && !Object.prototype.hasOwnProperty.call(this.entries, t) && (e.value[t] = n[t]);
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ti(e, t) {
	return P({
		kind: "schema",
		type: "loose_object",
		reference: Ti,
		expects: "Object",
		async: !0,
		entries: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				let r = await Promise.all(Object.entries(this.entries).map(async ([e, r]) => {
					let i = e in n;
					if (i || (r.type === "exact_optional" || r.type === "optional" || r.type === "nullish") && r.default !== void 0) {
						let a = i ? n[e] : await /* @__PURE__ */ R(r);
						return [
							e,
							a,
							r,
							await r["~run"]({ value: a }, t)
						];
					}
					return [
						e,
						n[e],
						r,
						null
					];
				}));
				for (let [i, a, o, s] of r) if (s) {
					if (s.issues) {
						let r = {
							type: "object",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					s.typed || (e.typed = !1), e.value[i] = s.value;
				} else if (o.fallback !== void 0) e.value[i] = await /* @__PURE__ */ L(o);
				else if (o.type !== "exact_optional" && o.type !== "optional" && o.type !== "nullish" && (x(this, "key", e, t, {
					input: void 0,
					expected: `"${i}"`,
					path: [{
						type: "object",
						origin: "key",
						input: n,
						key: i,
						value: a
					}]
				}), t.abortEarly)) break;
				if (!e.issues || !t.abortEarly) for (let t in n) /* @__PURE__ */ j(n, t) && !Object.prototype.hasOwnProperty.call(this.entries, t) && (e.value[t] = n[t]);
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ei(e, t) {
	return P({
		kind: "schema",
		type: "loose_tuple",
		reference: Ei,
		expects: "Array",
		async: !1,
		items: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				for (let r = 0; r < this.items.length; r++) {
					let i = n[r], a = this.items[r]["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
				if (!e.issues || !t.abortEarly) for (let t = this.items.length; t < n.length; t++) e.value.push(n[t]);
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Di(e, t) {
	return P({
		kind: "schema",
		type: "loose_tuple",
		reference: Di,
		expects: "Array",
		async: !0,
		items: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				let r = await Promise.all(this.items.map(async (e, r) => {
					let i = n[r];
					return [
						r,
						i,
						await e["~run"]({ value: i }, t)
					];
				}));
				for (let [i, a, o] of r) {
					if (o.issues) {
						let r = {
							type: "array",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value.push(o.value);
				}
				if (!e.issues || !t.abortEarly) for (let t = this.items.length; t < n.length; t++) e.value.push(n[t]);
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Oi(e, t, n) {
	return P({
		kind: "schema",
		type: "map",
		reference: Oi,
		expects: "Map",
		async: !1,
		key: e,
		value: t,
		message: n,
		"~run"(e, t) {
			let n = e.value;
			if (n instanceof Map) {
				e.typed = !0, e.value = /* @__PURE__ */ new Map();
				for (let [r, i] of n) {
					let a = this.key["~run"]({ value: r }, t);
					if (a.issues) {
						let o = {
							type: "map",
							origin: "key",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					let o = this.value["~run"]({ value: i }, t);
					if (o.issues) {
						let a = {
							type: "map",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of o.issues) t.path ? t.path.unshift(a) : t.path = [a], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed && o.typed || (e.typed = !1), e.value.set(a.value, o.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ki(e, t, n) {
	return P({
		kind: "schema",
		type: "map",
		reference: ki,
		expects: "Map",
		async: !0,
		key: e,
		value: t,
		message: n,
		async "~run"(e, t) {
			let n = e.value;
			if (n instanceof Map) {
				e.typed = !0, e.value = /* @__PURE__ */ new Map();
				let r = await Promise.all([...n].map(([e, n]) => Promise.all([
					e,
					n,
					this.key["~run"]({ value: e }, t),
					this.value["~run"]({ value: n }, t)
				])));
				for (let [i, a, o, s] of r) {
					if (o.issues) {
						let r = {
							type: "map",
							origin: "key",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					if (s.issues) {
						let r = {
							type: "map",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed && s.typed || (e.typed = !1), e.value.set(o.value, s.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ai(e) {
	return P({
		kind: "schema",
		type: "nan",
		reference: Ai,
		expects: "NaN",
		async: !1,
		message: e,
		"~run"(e, t) {
			return Number.isNaN(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ji(e) {
	return P({
		kind: "schema",
		type: "never",
		reference: ji,
		expects: "never",
		async: !1,
		message: e,
		"~run"(e, t) {
			return x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Mi(e, t) {
	return P({
		kind: "schema",
		type: "non_nullable",
		reference: Mi,
		expects: "!null",
		async: !1,
		wrapped: e,
		message: t,
		"~run"(e, t) {
			return e.value !== null && (e = this.wrapped["~run"](e, t)), e.value === null && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ni(e, t) {
	return P({
		kind: "schema",
		type: "non_nullable",
		reference: Ni,
		expects: "!null",
		async: !0,
		wrapped: e,
		message: t,
		async "~run"(e, t) {
			return e.value !== null && (e = await this.wrapped["~run"](e, t)), e.value === null && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Pi(e, t) {
	return P({
		kind: "schema",
		type: "non_nullish",
		reference: Pi,
		expects: "(!null & !undefined)",
		async: !1,
		wrapped: e,
		message: t,
		"~run"(e, t) {
			return e.value !== null && e.value !== void 0 && (e = this.wrapped["~run"](e, t)), (e.value === null || e.value === void 0) && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Fi(e, t) {
	return P({
		kind: "schema",
		type: "non_nullish",
		reference: Fi,
		expects: "(!null & !undefined)",
		async: !0,
		wrapped: e,
		message: t,
		async "~run"(e, t) {
			return e.value !== null && e.value !== void 0 && (e = await this.wrapped["~run"](e, t)), (e.value === null || e.value === void 0) && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function G(e, t) {
	return P({
		kind: "schema",
		type: "non_optional",
		reference: G,
		expects: "!undefined",
		async: !1,
		wrapped: e,
		message: t,
		"~run"(e, t) {
			return e.value !== void 0 && (e = this.wrapped["~run"](e, t)), e.value === void 0 && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function K(e, t) {
	return P({
		kind: "schema",
		type: "non_optional",
		reference: K,
		expects: "!undefined",
		async: !0,
		wrapped: e,
		message: t,
		async "~run"(e, t) {
			return e.value !== void 0 && (e = await this.wrapped["~run"](e, t)), e.value === void 0 && x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function q(e) {
	return P({
		kind: "schema",
		type: "null",
		reference: q,
		expects: "null",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value === null ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ii(e, t) {
	return P({
		kind: "schema",
		type: "nullable",
		reference: Ii,
		expects: `(${e.expects} | null)`,
		async: !1,
		wrapped: e,
		default: t,
		"~run"(e, t) {
			return e.value === null && (this.default !== void 0 && (e.value = /* @__PURE__ */ R(this, e, t)), e.value === null) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Li(e, t) {
	return P({
		kind: "schema",
		type: "nullable",
		reference: Li,
		expects: `(${e.expects} | null)`,
		async: !0,
		wrapped: e,
		default: t,
		async "~run"(e, t) {
			return e.value === null && (this.default !== void 0 && (e.value = await /* @__PURE__ */ R(this, e, t)), e.value === null) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ri(e, t) {
	return P({
		kind: "schema",
		type: "nullish",
		reference: Ri,
		expects: `(${e.expects} | null | undefined)`,
		async: !1,
		wrapped: e,
		default: t,
		"~run"(e, t) {
			return (e.value === null || e.value === void 0) && (this.default !== void 0 && (e.value = /* @__PURE__ */ R(this, e, t)), e.value === null || e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function zi(e, t) {
	return P({
		kind: "schema",
		type: "nullish",
		reference: zi,
		expects: `(${e.expects} | null | undefined)`,
		async: !0,
		wrapped: e,
		default: t,
		async "~run"(e, t) {
			return (e.value === null || e.value === void 0) && (this.default !== void 0 && (e.value = await /* @__PURE__ */ R(this, e, t)), e.value === null || e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Bi(e) {
	return P({
		kind: "schema",
		type: "number",
		reference: Bi,
		expects: "number",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "number" && !isNaN(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Vi(e, t) {
	return P({
		kind: "schema",
		type: "object",
		reference: Vi,
		expects: "Object",
		async: !1,
		entries: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				for (let r in this.entries) {
					let i = this.entries[r], a = r in n;
					if (a || (i.type === "exact_optional" || i.type === "optional" || i.type === "nullish") && i.default !== void 0) {
						let o = a ? n[r] : /* @__PURE__ */ R(i), s = i["~run"]({ value: o }, t);
						if (s.issues) {
							let i = {
								type: "object",
								origin: "value",
								input: n,
								key: r,
								value: o
							};
							for (let t of s.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
							if (e.issues ||= s.issues, t.abortEarly) {
								e.typed = !1;
								break;
							}
						}
						s.typed || (e.typed = !1), e.value[r] = s.value;
					} else if (i.fallback !== void 0) e.value[r] = /* @__PURE__ */ L(i);
					else if (i.type !== "exact_optional" && i.type !== "optional" && i.type !== "nullish" && (x(this, "key", e, t, {
						input: void 0,
						expected: `"${r}"`,
						path: [{
							type: "object",
							origin: "key",
							input: n,
							key: r,
							value: n[r]
						}]
					}), t.abortEarly)) break;
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Hi(e, t) {
	return P({
		kind: "schema",
		type: "object",
		reference: Hi,
		expects: "Object",
		async: !0,
		entries: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				let r = await Promise.all(Object.entries(this.entries).map(async ([e, r]) => {
					let i = e in n;
					if (i || (r.type === "exact_optional" || r.type === "optional" || r.type === "nullish") && r.default !== void 0) {
						let a = i ? n[e] : await /* @__PURE__ */ R(r);
						return [
							e,
							a,
							r,
							await r["~run"]({ value: a }, t)
						];
					}
					return [
						e,
						n[e],
						r,
						null
					];
				}));
				for (let [i, a, o, s] of r) if (s) {
					if (s.issues) {
						let r = {
							type: "object",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					s.typed || (e.typed = !1), e.value[i] = s.value;
				} else if (o.fallback !== void 0) e.value[i] = await /* @__PURE__ */ L(o);
				else if (o.type !== "exact_optional" && o.type !== "optional" && o.type !== "nullish" && (x(this, "key", e, t, {
					input: void 0,
					expected: `"${i}"`,
					path: [{
						type: "object",
						origin: "key",
						input: n,
						key: i,
						value: a
					}]
				}), t.abortEarly)) break;
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ui(e, t, n) {
	return P({
		kind: "schema",
		type: "object_with_rest",
		reference: Ui,
		expects: "Object",
		async: !1,
		entries: e,
		rest: t,
		message: n,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				for (let r in this.entries) {
					let i = this.entries[r], a = r in n;
					if (a || (i.type === "exact_optional" || i.type === "optional" || i.type === "nullish") && i.default !== void 0) {
						let o = a ? n[r] : /* @__PURE__ */ R(i), s = i["~run"]({ value: o }, t);
						if (s.issues) {
							let i = {
								type: "object",
								origin: "value",
								input: n,
								key: r,
								value: o
							};
							for (let t of s.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
							if (e.issues ||= s.issues, t.abortEarly) {
								e.typed = !1;
								break;
							}
						}
						s.typed || (e.typed = !1), e.value[r] = s.value;
					} else if (i.fallback !== void 0) e.value[r] = /* @__PURE__ */ L(i);
					else if (i.type !== "exact_optional" && i.type !== "optional" && i.type !== "nullish" && (x(this, "key", e, t, {
						input: void 0,
						expected: `"${r}"`,
						path: [{
							type: "object",
							origin: "key",
							input: n,
							key: r,
							value: n[r]
						}]
					}), t.abortEarly)) break;
				}
				if (!e.issues || !t.abortEarly) {
					for (let r in n) if (/* @__PURE__ */ j(n, r) && !Object.prototype.hasOwnProperty.call(this.entries, r)) {
						let i = this.rest["~run"]({ value: n[r] }, t);
						if (i.issues) {
							let a = {
								type: "object",
								origin: "value",
								input: n,
								key: r,
								value: n[r]
							};
							for (let t of i.issues) t.path ? t.path.unshift(a) : t.path = [a], e.issues?.push(t);
							if (e.issues ||= i.issues, t.abortEarly) {
								e.typed = !1;
								break;
							}
						}
						i.typed || (e.typed = !1), e.value[r] = i.value;
					}
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Wi(e, t, n) {
	return P({
		kind: "schema",
		type: "object_with_rest",
		reference: Wi,
		expects: "Object",
		async: !0,
		entries: e,
		rest: t,
		message: n,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				let [r, i] = await Promise.all([Promise.all(Object.entries(this.entries).map(async ([e, r]) => {
					let i = e in n;
					if (i || (r.type === "exact_optional" || r.type === "optional" || r.type === "nullish") && r.default !== void 0) {
						let a = i ? n[e] : await /* @__PURE__ */ R(r);
						return [
							e,
							a,
							r,
							await r["~run"]({ value: a }, t)
						];
					}
					return [
						e,
						n[e],
						r,
						null
					];
				})), Promise.all(Object.entries(n).filter(([e]) => /* @__PURE__ */ j(n, e) && !Object.prototype.hasOwnProperty.call(this.entries, e)).map(async ([e, n]) => [
					e,
					n,
					await this.rest["~run"]({ value: n }, t)
				]))]);
				for (let [i, a, o, s] of r) if (s) {
					if (s.issues) {
						let r = {
							type: "object",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					s.typed || (e.typed = !1), e.value[i] = s.value;
				} else if (o.fallback !== void 0) e.value[i] = await /* @__PURE__ */ L(o);
				else if (o.type !== "exact_optional" && o.type !== "optional" && o.type !== "nullish" && (x(this, "key", e, t, {
					input: void 0,
					expected: `"${i}"`,
					path: [{
						type: "object",
						origin: "key",
						input: n,
						key: i,
						value: a
					}]
				}), t.abortEarly)) break;
				if (!e.issues || !t.abortEarly) for (let [r, a, o] of i) {
					if (o.issues) {
						let i = {
							type: "object",
							origin: "value",
							input: n,
							key: r,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value[r] = o.value;
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function J(e, t) {
	return P({
		kind: "schema",
		type: "optional",
		reference: J,
		expects: `(${e.expects} | undefined)`,
		async: !1,
		wrapped: e,
		default: t,
		"~run"(e, t) {
			return e.value === void 0 && (this.default !== void 0 && (e.value = /* @__PURE__ */ R(this, e, t)), e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Gi(e, t) {
	return P({
		kind: "schema",
		type: "optional",
		reference: Gi,
		expects: `(${e.expects} | undefined)`,
		async: !0,
		wrapped: e,
		default: t,
		async "~run"(e, t) {
			return e.value === void 0 && (this.default !== void 0 && (e.value = await /* @__PURE__ */ R(this, e, t)), e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ki(e, t) {
	return P({
		kind: "schema",
		type: "picklist",
		reference: Ki,
		expects: /* @__PURE__ */ N(e.map(b), "|"),
		async: !1,
		options: e,
		message: t,
		"~run"(e, t) {
			return this.options.includes(e.value) ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function qi(e) {
	return P({
		kind: "schema",
		type: "promise",
		reference: qi,
		expects: "Promise",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value instanceof Promise ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ji(e, t, n) {
	return P({
		kind: "schema",
		type: "record",
		reference: Ji,
		expects: "Object",
		async: !1,
		key: e,
		value: t,
		message: n,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				for (let r in n) if (/* @__PURE__ */ j(n, r)) {
					let i = n[r], a = this.key["~run"]({ value: r }, t);
					if (a.issues) {
						let o = {
							type: "object",
							origin: "key",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					let o = this.value["~run"]({ value: i }, t);
					if (o.issues) {
						let a = {
							type: "object",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of o.issues) t.path ? t.path.unshift(a) : t.path = [a], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed && o.typed || (e.typed = !1), a.typed && (e.value[a.value] = o.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Yi(e, t, n) {
	return P({
		kind: "schema",
		type: "record",
		reference: Yi,
		expects: "Object",
		async: !0,
		key: e,
		value: t,
		message: n,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				let r = await Promise.all(Object.entries(n).filter(([e]) => /* @__PURE__ */ j(n, e)).map(([e, n]) => Promise.all([
					e,
					n,
					this.key["~run"]({ value: e }, t),
					this.value["~run"]({ value: n }, t)
				])));
				for (let [i, a, o, s] of r) {
					if (o.issues) {
						let r = {
							type: "object",
							origin: "key",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					if (s.issues) {
						let r = {
							type: "object",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed && s.typed || (e.typed = !1), o.typed && (e.value[o.value] = s.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Xi(e, t) {
	return P({
		kind: "schema",
		type: "set",
		reference: Xi,
		expects: "Set",
		async: !1,
		value: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (n instanceof Set) {
				e.typed = !0, e.value = /* @__PURE__ */ new Set();
				for (let r of n) {
					let i = this.value["~run"]({ value: r }, t);
					if (i.issues) {
						let a = {
							type: "set",
							origin: "value",
							input: n,
							key: null,
							value: r
						};
						for (let t of i.issues) t.path ? t.path.unshift(a) : t.path = [a], e.issues?.push(t);
						if (e.issues ||= i.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					i.typed || (e.typed = !1), e.value.add(i.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Zi(e, t) {
	return P({
		kind: "schema",
		type: "set",
		reference: Zi,
		expects: "Set",
		async: !0,
		value: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (n instanceof Set) {
				e.typed = !0, e.value = /* @__PURE__ */ new Set();
				let r = await Promise.all([...n].map(async (e) => [e, await this.value["~run"]({ value: e }, t)]));
				for (let [i, a] of r) {
					if (a.issues) {
						let r = {
							type: "set",
							origin: "value",
							input: n,
							key: null,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.add(a.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Qi(e, t) {
	return P({
		kind: "schema",
		type: "strict_object",
		reference: Qi,
		expects: "Object",
		async: !1,
		entries: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				for (let r in this.entries) {
					let i = this.entries[r], a = r in n;
					if (a || (i.type === "exact_optional" || i.type === "optional" || i.type === "nullish") && i.default !== void 0) {
						let o = a ? n[r] : /* @__PURE__ */ R(i), s = i["~run"]({ value: o }, t);
						if (s.issues) {
							let i = {
								type: "object",
								origin: "value",
								input: n,
								key: r,
								value: o
							};
							for (let t of s.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
							if (e.issues ||= s.issues, t.abortEarly) {
								e.typed = !1;
								break;
							}
						}
						s.typed || (e.typed = !1), e.value[r] = s.value;
					} else if (i.fallback !== void 0) e.value[r] = /* @__PURE__ */ L(i);
					else if (i.type !== "exact_optional" && i.type !== "optional" && i.type !== "nullish" && (x(this, "key", e, t, {
						input: void 0,
						expected: `"${r}"`,
						path: [{
							type: "object",
							origin: "key",
							input: n,
							key: r,
							value: n[r]
						}]
					}), t.abortEarly)) break;
				}
				if (!e.issues || !t.abortEarly) {
					for (let r in n) if (!Object.prototype.hasOwnProperty.call(this.entries, r)) {
						x(this, "key", e, t, {
							input: r,
							expected: "never",
							path: [{
								type: "object",
								origin: "key",
								input: n,
								key: r,
								value: n[r]
							}]
						});
						break;
					}
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function $i(e, t) {
	return P({
		kind: "schema",
		type: "strict_object",
		reference: $i,
		expects: "Object",
		async: !0,
		entries: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				e.typed = !0, e.value = {};
				let r = await Promise.all(Object.entries(this.entries).map(async ([e, r]) => {
					let i = e in n;
					if (i || (r.type === "exact_optional" || r.type === "optional" || r.type === "nullish") && r.default !== void 0) {
						let a = i ? n[e] : await /* @__PURE__ */ R(r);
						return [
							e,
							a,
							r,
							await r["~run"]({ value: a }, t)
						];
					}
					return [
						e,
						n[e],
						r,
						null
					];
				}));
				for (let [i, a, o, s] of r) if (s) {
					if (s.issues) {
						let r = {
							type: "object",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of s.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= s.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					s.typed || (e.typed = !1), e.value[i] = s.value;
				} else if (o.fallback !== void 0) e.value[i] = await /* @__PURE__ */ L(o);
				else if (o.type !== "exact_optional" && o.type !== "optional" && o.type !== "nullish" && (x(this, "key", e, t, {
					input: void 0,
					expected: `"${i}"`,
					path: [{
						type: "object",
						origin: "key",
						input: n,
						key: i,
						value: a
					}]
				}), t.abortEarly)) break;
				if (!e.issues || !t.abortEarly) {
					for (let r in n) if (!Object.prototype.hasOwnProperty.call(this.entries, r)) {
						x(this, "key", e, t, {
							input: r,
							expected: "never",
							path: [{
								type: "object",
								origin: "key",
								input: n,
								key: r,
								value: n[r]
							}]
						});
						break;
					}
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ea(e, t) {
	return P({
		kind: "schema",
		type: "strict_tuple",
		reference: ea,
		expects: "Array",
		async: !1,
		items: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				for (let r = 0; r < this.items.length; r++) {
					let i = n[r], a = this.items[r]["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
				!(e.issues && t.abortEarly) && this.items.length < n.length && x(this, "type", e, t, {
					input: n[this.items.length],
					expected: "never",
					path: [{
						type: "array",
						origin: "value",
						input: n,
						key: this.items.length,
						value: n[this.items.length]
					}]
				});
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ta(e, t) {
	return P({
		kind: "schema",
		type: "strict_tuple",
		reference: ta,
		expects: "Array",
		async: !0,
		items: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				let r = await Promise.all(this.items.map(async (e, r) => {
					let i = n[r];
					return [
						r,
						i,
						await e["~run"]({ value: i }, t)
					];
				}));
				for (let [i, a, o] of r) {
					if (o.issues) {
						let r = {
							type: "array",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value.push(o.value);
				}
				!(e.issues && t.abortEarly) && this.items.length < n.length && x(this, "type", e, t, {
					input: n[this.items.length],
					expected: "never",
					path: [{
						type: "array",
						origin: "value",
						input: n,
						key: this.items.length,
						value: n[this.items.length]
					}]
				});
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function na(e) {
	return P({
		kind: "schema",
		type: "string",
		reference: na,
		expects: "string",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "string" ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ra(e) {
	return P({
		kind: "schema",
		type: "symbol",
		reference: ra,
		expects: "symbol",
		async: !1,
		message: e,
		"~run"(e, t) {
			return typeof e.value == "symbol" ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ia(e, t) {
	return P({
		kind: "schema",
		type: "tuple",
		reference: ia,
		expects: "Array",
		async: !1,
		items: e,
		message: t,
		"~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				for (let r = 0; r < this.items.length; r++) {
					let i = n[r], a = this.items[r]["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function aa(e, t) {
	return P({
		kind: "schema",
		type: "tuple",
		reference: aa,
		expects: "Array",
		async: !0,
		items: e,
		message: t,
		async "~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				let r = await Promise.all(this.items.map(async (e, r) => {
					let i = n[r];
					return [
						r,
						i,
						await e["~run"]({ value: i }, t)
					];
				}));
				for (let [i, a, o] of r) {
					if (o.issues) {
						let r = {
							type: "array",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value.push(o.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function oa(e, t, n) {
	return P({
		kind: "schema",
		type: "tuple_with_rest",
		reference: oa,
		expects: "Array",
		async: !1,
		items: e,
		rest: t,
		message: n,
		"~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				for (let r = 0; r < this.items.length; r++) {
					let i = n[r], a = this.items[r]["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
				if (!e.issues || !t.abortEarly) for (let r = this.items.length; r < n.length; r++) {
					let i = n[r], a = this.rest["~run"]({ value: i }, t);
					if (a.issues) {
						let o = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: i
						};
						for (let t of a.issues) t.path ? t.path.unshift(o) : t.path = [o], e.issues?.push(t);
						if (e.issues ||= a.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					a.typed || (e.typed = !1), e.value.push(a.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function sa(e, t, n) {
	return P({
		kind: "schema",
		type: "tuple_with_rest",
		reference: sa,
		expects: "Array",
		async: !0,
		items: e,
		rest: t,
		message: n,
		async "~run"(e, t) {
			let n = e.value;
			if (Array.isArray(n)) {
				e.typed = !0, e.value = [];
				let [r, i] = await Promise.all([Promise.all(this.items.map(async (e, r) => {
					let i = n[r];
					return [
						r,
						i,
						await e["~run"]({ value: i }, t)
					];
				})), Promise.all(n.slice(this.items.length).map(async (e, n) => [
					n + this.items.length,
					e,
					await this.rest["~run"]({ value: e }, t)
				]))]);
				for (let [i, a, o] of r) {
					if (o.issues) {
						let r = {
							type: "array",
							origin: "value",
							input: n,
							key: i,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(r) : t.path = [r], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value.push(o.value);
				}
				if (!e.issues || !t.abortEarly) for (let [r, a, o] of i) {
					if (o.issues) {
						let i = {
							type: "array",
							origin: "value",
							input: n,
							key: r,
							value: a
						};
						for (let t of o.issues) t.path ? t.path.unshift(i) : t.path = [i], e.issues?.push(t);
						if (e.issues ||= o.issues, t.abortEarly) {
							e.typed = !1;
							break;
						}
					}
					o.typed || (e.typed = !1), e.value.push(o.value);
				}
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ca(e) {
	return P({
		kind: "schema",
		type: "undefined",
		reference: ca,
		expects: "undefined",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value === void 0 ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function la(e, t) {
	return P({
		kind: "schema",
		type: "undefinedable",
		reference: la,
		expects: `(${e.expects} | undefined)`,
		async: !1,
		wrapped: e,
		default: t,
		"~run"(e, t) {
			return e.value === void 0 && (this.default !== void 0 && (e.value = /* @__PURE__ */ R(this, e, t)), e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ua(e, t) {
	return P({
		kind: "schema",
		type: "undefinedable",
		reference: ua,
		expects: `(${e.expects} | undefined)`,
		async: !0,
		wrapped: e,
		default: t,
		async "~run"(e, t) {
			return e.value === void 0 && (this.default !== void 0 && (e.value = await /* @__PURE__ */ R(this, e, t)), e.value === void 0) ? (e.typed = !0, e) : this.wrapped["~run"](e, t);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Y(e) {
	let t;
	if (e) for (let n of e) if (t) for (let e of n.issues) t.push(e);
	else t = n.issues;
	return t;
}
/* @__NO_SIDE_EFFECTS__ */
function da(e, t) {
	return P({
		kind: "schema",
		type: "union",
		reference: da,
		expects: /* @__PURE__ */ N(e.map((e) => e.expects), "|"),
		async: !1,
		options: e,
		message: t,
		"~run"(e, t) {
			let n, r, i;
			for (let a of this.options) {
				let o = a["~run"]({ value: e.value }, t);
				if (o.typed) {
					if (o.issues) r ? r.push(o) : r = [o];
					else {
						n = o;
						break;
					}
				} else i ? i.push(o) : i = [o];
			}
			if (n) return n;
			if (r) {
				if (r.length === 1) return r[0];
				x(this, "type", e, t, { issues: /* @__PURE__ */ Y(r) }), e.typed = !0;
			} else if (i?.length === 1) return i[0];
			else x(this, "type", e, t, { issues: /* @__PURE__ */ Y(i) });
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function fa(e, t) {
	return P({
		kind: "schema",
		type: "union",
		reference: fa,
		expects: /* @__PURE__ */ N(e.map((e) => e.expects), "|"),
		async: !0,
		options: e,
		message: t,
		async "~run"(e, t) {
			let n, r, i;
			for (let a of this.options) {
				let o = await a["~run"]({ value: e.value }, t);
				if (o.typed) {
					if (o.issues) r ? r.push(o) : r = [o];
					else {
						n = o;
						break;
					}
				} else i ? i.push(o) : i = [o];
			}
			if (n) return n;
			if (r) {
				if (r.length === 1) return r[0];
				x(this, "type", e, t, { issues: /* @__PURE__ */ Y(r) }), e.typed = !0;
			} else if (i?.length === 1) return i[0];
			else x(this, "type", e, t, { issues: /* @__PURE__ */ Y(i) });
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function pa() {
	return P({
		kind: "schema",
		type: "unknown",
		reference: pa,
		expects: "unknown",
		async: !1,
		"~run"(e) {
			return e.typed = !0, e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ma(e, t, n) {
	return P({
		kind: "schema",
		type: "variant",
		reference: ma,
		expects: "Object",
		async: !1,
		key: e,
		options: t,
		message: n,
		"~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				let r, i = 0, a = this.key, o = [], s = (e, c) => {
					for (let l of e.options) {
						if (l.type === "variant") s(l, new Set(c).add(l.key));
						else {
							let e = !0, s = 0;
							for (let t of c) {
								let r = l.entries[t];
								if (t in n ? r["~run"]({
									typed: !1,
									value: n[t]
								}, I).issues : r.type !== "exact_optional" && r.type !== "optional" && r.type !== "nullish") {
									e = !1, a !== t && (i < s || i === s && t in n && !(a in n)) && (i = s, a = t, o = []), a === t && o.push(l.entries[t].expects);
									break;
								}
								s++;
							}
							if (e) {
								let e = l["~run"]({ value: n }, t);
								(!r || !r.typed && e.typed) && (r = e);
							}
						}
						if (r && !r.issues) break;
					}
				};
				if (s(this, /* @__PURE__ */ new Set([this.key])), r) return r;
				x(this, "type", e, t, {
					input: n[a],
					expected: /* @__PURE__ */ N(o, "|"),
					path: [{
						type: "object",
						origin: "value",
						input: n,
						key: a,
						value: n[a]
					}]
				});
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ha(e, t, n) {
	return P({
		kind: "schema",
		type: "variant",
		reference: ha,
		expects: "Object",
		async: !0,
		key: e,
		options: t,
		message: n,
		async "~run"(e, t) {
			let n = e.value;
			if (n && typeof n == "object") {
				let r, i = 0, a = this.key, o = [], s = async (e, c) => {
					for (let l of e.options) {
						if (l.type === "variant") await s(l, new Set(c).add(l.key));
						else {
							let e = !0, s = 0;
							for (let t of c) {
								let r = l.entries[t];
								if (t in n ? (await r["~run"]({
									typed: !1,
									value: n[t]
								}, I)).issues : r.type !== "exact_optional" && r.type !== "optional" && r.type !== "nullish") {
									e = !1, a !== t && (i < s || i === s && t in n && !(a in n)) && (i = s, a = t, o = []), a === t && o.push(l.entries[t].expects);
									break;
								}
								s++;
							}
							if (e) {
								let e = await l["~run"]({ value: n }, t);
								(!r || !r.typed && e.typed) && (r = e);
							}
						}
						if (r && !r.issues) break;
					}
				};
				if (await s(this, /* @__PURE__ */ new Set([this.key])), r) return r;
				x(this, "type", e, t, {
					input: n[a],
					expected: /* @__PURE__ */ N(o, "|"),
					path: [{
						type: "object",
						origin: "value",
						input: n,
						key: a,
						value: n[a]
					}]
				});
			} else x(this, "type", e, t);
			return e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function X(e) {
	return P({
		kind: "schema",
		type: "void",
		reference: X,
		expects: "void",
		async: !1,
		message: e,
		"~run"(e, t) {
			return e.value === void 0 ? e.typed = !0 : x(this, "type", e, t), e;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ga(e, t) {
	return /* @__PURE__ */ Ki(Object.keys(e.entries), t);
}
/* @__NO_SIDE_EFFECTS__ */
function _a(e, t) {
	return P({
		...e,
		"~run"(n, r) {
			return e["~run"](n, {
				...r,
				message: t
			});
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function va(e, t) {
	let n = { ...e.entries };
	for (let e of t) delete n[e];
	return P({
		...e,
		entries: n
	});
}
function ya(e, t, n) {
	let r = e["~run"]({ value: t }, /* @__PURE__ */ g(n));
	if (r.issues) throw new F(r.issues);
	return r.value;
}
async function ba(e, t, n) {
	let r = await e["~run"]({ value: t }, /* @__PURE__ */ g(n));
	if (r.issues) throw new F(r.issues);
	return r.value;
}
/* @__NO_SIDE_EFFECTS__ */
function xa(e, t) {
	let n = (n) => ya(e, n, t);
	return n.schema = e, n.config = t, n;
}
/* @__NO_SIDE_EFFECTS__ */
function Sa(e, t) {
	let n = (n) => ba(e, n, t);
	return n.schema = e, n.config = t, n;
}
/* @__NO_SIDE_EFFECTS__ */
function Ca(e, t) {
	let n = {};
	for (let r in e.entries) n[r] = !t || t.includes(r) ? /* @__PURE__ */ J(e.entries[r]) : e.entries[r];
	return P({
		...e,
		entries: n
	});
}
/* @__NO_SIDE_EFFECTS__ */
function wa(e, t) {
	let n = {};
	for (let r in e.entries) n[r] = !t || t.includes(r) ? /* @__PURE__ */ Gi(e.entries[r]) : e.entries[r];
	return P({
		...e,
		entries: n
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ta(e, t) {
	let n = {};
	for (let r of t) n[r] = e.entries[r];
	return P({
		...e,
		entries: n
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Ea(...e) {
	return P({
		...e[0],
		pipe: e,
		"~run"(t, n) {
			for (let r of e) if (r.kind !== "metadata") {
				if (t.issues && (r.kind === "schema" || r.kind === "transformation")) {
					t.typed = !1;
					break;
				}
				t.issues && (n.abortEarly || n.abortPipeEarly) || (t = r["~run"](t, n));
			}
			return t;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Da(...e) {
	return P({
		...e[0],
		pipe: e,
		async: !0,
		async "~run"(t, n) {
			for (let r of e) if (r.kind !== "metadata") {
				if (t.issues && (r.kind === "schema" || r.kind === "transformation")) {
					t.typed = !1;
					break;
				}
				t.issues && (n.abortEarly || n.abortPipeEarly) || (t = await r["~run"](t, n));
			}
			return t;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Oa(e, t, n) {
	let r = Array.isArray(t) ? t : void 0, i = Array.isArray(t) ? n : t, a = {};
	for (let t in e.entries) a[t] = !r || r.includes(t) ? /* @__PURE__ */ G(e.entries[t], i) : e.entries[t];
	return P({
		...e,
		entries: a
	});
}
/* @__NO_SIDE_EFFECTS__ */
function ka(e, t, n) {
	let r = Array.isArray(t) ? t : void 0, i = Array.isArray(t) ? n : t, a = {};
	for (let t in e.entries) a[t] = !r || r.includes(t) ? /* @__PURE__ */ K(e.entries[t], i) : e.entries[t];
	return P({
		...e,
		entries: a
	});
}
/* @__NO_SIDE_EFFECTS__ */
function Aa(e, t, n) {
	let r = e["~run"]({ value: t }, /* @__PURE__ */ g(n));
	return {
		typed: r.typed,
		success: !r.issues,
		output: r.value,
		issues: r.issues
	};
}
/* @__NO_SIDE_EFFECTS__ */
async function ja(e, t, n) {
	let r = await e["~run"]({ value: t }, /* @__PURE__ */ g(n));
	return {
		typed: r.typed,
		success: !r.issues,
		output: r.value,
		issues: r.issues
	};
}
/* @__NO_SIDE_EFFECTS__ */
function Ma(e, t) {
	let n = (n) => /* @__PURE__ */ Aa(e, n, t);
	return n.schema = e, n.config = t, n;
}
/* @__NO_SIDE_EFFECTS__ */
function Na(e, t) {
	let n = (n) => /* @__PURE__ */ ja(e, n, t);
	return n.schema = e, n.config = t, n;
}
/* @__NO_SIDE_EFFECTS__ */
function Pa(e) {
	let t = "";
	for (let n of e) {
		t && (t += "\n"), t += `× ${n.message}`;
		let e = /* @__PURE__ */ _e(n);
		e && (t += `\n  → at ${e}`);
	}
	return t;
}
/* @__NO_SIDE_EFFECTS__ */
function Fa(e) {
	return e.wrapped;
}
// src/components/_common/form/index.tsx
var Ia = /* @__PURE__ */ d("<form novalidate>"), La = /* @__PURE__ */ d("<span class=\"ml-0.5 text-danger-subtle-text\">*"), Ra = /* @__PURE__ */ d("<p class=\"text-[11px] text-text-tertiary\">"), za = /* @__PURE__ */ d("<div><!><!><!><!>"), Ba = /* @__PURE__ */ d("<span class=\"text-xs font-medium text-text-secondary\"><!><!>");
function Z(e) {
	if (Array.isArray(e)) return e.map((e) => Z(e));
	if (e && typeof e == "object" && !(e instanceof Date)) {
		let t = {};
		for (let [n, r] of Object.entries(e)) t[n] = Z(r);
		return t;
	}
	return e;
}
function Q(e) {
	return e.map(String).join(".");
}
function Va(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Ha(e, t, n) {
	if (t.length === 0) return;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) {
		let n = t[e];
		(r[n] == null || typeof r[n] != "object") && (r[n] = typeof t[e + 1] == "number" ? [] : {}), r = r[n];
	}
	r[t[t.length - 1]] = n;
}
function Ua(e) {
	let t = Z(e.initialInput), [i, a] = r(Z(t)), [o, s] = n({}), [c, l] = n({}), [u, d] = n({}), [f, p] = n(!1), [m, h] = n(!1);
	return {
		schema: e.schema,
		initialInput: t,
		validateOn: e.validateOn ?? "input",
		values: i,
		setValues: (e) => a(e),
		errors: o,
		setErrorsMap: s,
		touched: c,
		setTouchedMap: l,
		dirty: u,
		setDirtyMap: d,
		isSubmitting: f,
		setIsSubmitting: p,
		isSubmitted: m,
		setIsSubmitted: h
	};
}
async function $(e) {
	let t = i(e.values), n = await /* @__PURE__ */ ja(e.schema, t);
	if (n.success) return e.setErrorsMap({}), {
		success: !0,
		output: n.output
	};
	let r = {};
	for (let e of n.issues) {
		let t = e.path && e.path.length > 0 ? e.path.map((e) => String(e.key)).join(".") : "_form";
		r[t] ? r[t].push(e.message) : r[t] = [e.message];
	}
	return e.setErrorsMap(r), { success: !1 };
}
function Wa(e, t) {
	let n = Q(t.path);
	e.setValues((e) => {
		Ha(e, t.path, t.input);
	}), e.setDirtyMap({
		...e.dirty(),
		[n]: !0
	}), (e.validateOn === "input" || e.touched()[n] || e.isSubmitted()) && $(e);
}
function Ga(e, t) {
	return Va(e.values, t.path);
}
function Ka(e, t) {
	if (t?.path) return e.errors()[Q(t.path)] ?? null;
	let n = Object.values(e.errors()).flat();
	return n.length > 0 ? n : null;
}
function qa(e) {
	let t = Z(e.initialInput);
	e.setValues((e) => {
		for (let t of Object.keys(e)) delete e[t];
		for (let [n, r] of Object.entries(t)) e[n] = r;
	}), e.setErrorsMap({}), e.setTouchedMap({}), e.setDirtyMap({}), e.setIsSubmitted(!1);
}
function Ja(e) {
	let t = async (t) => {
		t.preventDefault(), e.of.setIsSubmitted(!0), e.of.setIsSubmitting(!0);
		try {
			let n = await $(e.of);
			n.success && n.output !== void 0 && await e.onSubmit(n.output, t);
		} finally {
			e.of.setIsSubmitting(!1);
		}
	};
	var n = Ia();
	return n.addEventListener("submit", t), c(n, () => e.children), o(() => s(e.class), (e, t) => {
		l(n, e, t);
	}), n;
}
function Ya(e) {
	return t(Ja, {
		get of() {
			return e.of;
		},
		get onSubmit() {
			return e.onSubmit;
		},
		get class() {
			return f("flex flex-col gap-4", e.class);
		},
		get children() {
			return e.children;
		}
	});
}
function Xa(e) {
	let t = () => Q(e.path), n = {
		get input() {
			return Va(e.of.values, e.path);
		},
		get errors() {
			return e.of.errors()[t()] ?? null;
		},
		get isTouched() {
			return !!e.of.touched()[t()];
		},
		get isDirty() {
			return !!e.of.dirty()[t()];
		},
		props: {
			get name() {
				return t();
			},
			onInput: (t) => {
				Wa(e.of, {
					path: e.path,
					input: t.currentTarget.value
				});
			},
			onBlur: () => {
				let n = t();
				e.of.setTouchedMap({
					...e.of.touched(),
					[n]: !0
				}), (e.of.validateOn === "blur" || e.of.validateOn === "input" || e.of.isSubmitted()) && $(e.of);
			}
		}
	};
	return u(() => e.children(n));
}
function Za(e) {
	return t(Xa, {
		get of() {
			return e.of;
		},
		get path() {
			return e.path;
		},
		children: (n) => {
			let r = () => n.errors?.[0] ?? "", i = () => r().length > 0, o = () => Q(e.path);
			return t(p.Container, {
				get class() {
					return f("flex flex-col gap-1.5", e.class);
				},
				get children() {
					return [
						t(a, {
							get when() {
								return e.label;
							},
							get children() {
								return t(p.Label, {
									get for() {
										return o();
									},
									get children() {
										return [u(() => e.label), t(a, {
											get when() {
												return e.required;
											},
											get children() {
												return La();
											}
										})];
									}
								});
							}
						}),
						t(p.Field, {
							get id() {
								return o();
							},
							get name() {
								return n.props.name;
							},
							get onInput() {
								return n.props.onInput;
							},
							get onBlur() {
								return n.props.onBlur;
							},
							get type() {
								return e.type ?? "text";
							},
							get value() {
								return n.input ?? "";
							},
							get placeholder() {
								return e.placeholder;
							},
							get disabled() {
								return e.disabled;
							},
							get "aria-invalid"() {
								return i() ? "true" : "false";
							},
							get class() {
								return f(i() && "border-danger-500 focus:border-danger-500", e.inputClass);
							}
						}),
						t(a, {
							get when() {
								return u(() => !!e.description)() ? !i() : e.description;
							},
							get children() {
								var t = Ra();
								return c(t, () => e.description), t;
							}
						}),
						t(a, {
							get when() {
								return i();
							},
							get children() {
								return t(p.Error, { get children() {
									return r();
								} });
							}
						})
					];
				}
			});
		}
	});
}
function Qa(e) {
	return t(Xa, {
		get of() {
			return e.of;
		},
		get path() {
			return e.path;
		},
		children: (n) => {
			let r = () => n.errors?.[0] ?? "", i = () => r().length > 0, a = () => Q(e.path), d = {
				value: () => n.input,
				setValue: (t) => {
					e.of.setTouchedMap({
						...e.of.touched(),
						[a()]: !0
					}), Wa(e.of, {
						path: e.path,
						input: t
					});
				},
				errors: () => n.errors,
				firstError: r,
				hasError: i,
				isTouched: () => n.isTouched,
				isDirty: () => n.isDirty
			};
			var m = za(), h = m.firstChild, ee = h.nextSibling, te = ee.nextSibling, g = te.nextSibling;
			return c(m, (() => {
				var t = u(() => !!e.label);
				return () => t() ? (() => {
					var t = Ba(), n = t.firstChild, r = n.nextSibling;
					return c(t, () => e.label, n), c(t, (() => {
						var t = u(() => !!e.required);
						return () => t() ? La() : void 0;
					})(), r), t;
				})() : void 0;
			})(), h), c(m, () => e.children(d), ee), c(m, (() => {
				var t = u(() => !(!e.description || i()));
				return () => t() ? (() => {
					var t = Ra();
					return c(t, () => e.description), t;
				})() : void 0;
			})(), te), c(m, (() => {
				var e = u(() => !!i());
				return () => e() ? t(p.Error, { get children() {
					return r();
				} }) : void 0;
			})(), g), o(() => s(f("flex flex-col gap-1.5", e.class)), (e, t) => {
				l(m, e, t);
			}), m;
		}
	});
}
export { Xa as Field, Ja as Form, Qa as ValidatedCustomField, Za as ValidatedField, Ya as ValidatedForm, Ua as createForm, Ka as getErrors, Ga as getInput, qa as reset, Wa as setInput, m as v, $ as validate };
