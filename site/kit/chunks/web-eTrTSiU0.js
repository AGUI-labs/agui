// node_modules/@solidjs/signals/dist/prod/core/error.js
var e = class extends Error {
	constructor(e) {
		let t = Error, n = t.stackTraceLimit;
		n && (t.stackTraceLimit = 0), super(), n && (t.stackTraceLimit = n), this.source = e;
	}
}, t = class extends Error {
	constructor(e, t) {
		try {
			var n = String(t instanceof Error ? t.message : t);
		} catch {}
		super(n, { cause: t }), this.source = e;
	}
};
function n(e) {
	return e instanceof t ? e.cause : e;
}
var r = class extends Error {
	constructor() {
		super("");
	}
}, i = class extends Error {
	constructor() {
		super("");
	}
}, a = 1024, o = 2048, s = 4096, c = 8192, l = 16384, u = 32768, d = 1 << 17, f = 1 << 18, p = 1 << 19, m = 1 << 22, h = 1 << 23, g = 1 << 20, _ = 1024, ee = 4096, te = 1 << 18, ne = 1 << 21, re = 16384, ie = 1 << 22, ae = 1 << 23, v = {}, oe = typeof Proxy == "function", y = {}, se = Symbol("refresh"), ce = Set;
// node_modules/@solidjs/signals/dist/prod/core/owner.js
function le(e) {
	let t = e.pe;
	for (; t;) t.R |= 32, le(t), t = t.Ge;
}
function ue(e) {
	e.l &= -33, un(e);
}
var de;
function fe(e) {
	try {
		e();
	} catch (e) {
		de ||= [e], O();
	}
}
function pe(e) {
	let t = de;
	if (de = void 0, t && !e) throw t[0];
}
function me(e, t = !1, n) {
	let r = e.R;
	if (r & 64) return;
	t && (n || e.T === null || e.T.me === null && e.T.Le === null || me(e, !1, !0), e.R = r | 64, e.X && (gn(e), (e.m & 1 && e.T?.Re != null || r & 2048 || Nt.length) && O()));
	let i = n ? e.T.me : e.pe;
	for (n ? e.T.me = null : e.pe = null; i;) i.l &= -33, Xt(i, E), sn(i), i.Me = i, me(i, !0), i = i.Ge;
	if (n || (e.be = 0), t && !n && !(r & 32) && e._parent !== null && !(e._parent.R & 64)) {
		let t = e.Me, n = e.Ge;
		t === null ? e._parent.pe = n : t.Ge = n, n !== null && (n.Me = t), e.Me = null;
	}
	if (ge(e, n), t && e.ze) {
		let t = e.ze;
		e.ze = void 0, fe(t);
	}
}
function he(e, t) {
	let n = e.pe;
	t.Me = null, t.Ge = n, n !== null && (n.Me = t), e.pe = t;
}
function ge(e, t) {
	let n = t ? e.T.Le : e.ke;
	if (n) {
		if (t ? e.T.Le = null : e.ke = null, Array.isArray(n)) for (let e = n.length - 1; e >= 0; e--) fe(n[e]);
		else fe(n);
	}
}
function _e(e, t) {
	for (; e.l & 4 && e._parent;) e = e._parent;
	if (e.id != null) return be(e.id, t ? e.be++ : e.be);
	throw Error();
}
function ve(e) {
	return _e(e, !0);
}
function ye(e, t, n) {
	return e?.id ?? (t ? n?.id : n?.id == null ? void 0 : ve(n));
}
function be(e, t) {
	let n = t.toString(36), r = n.length - 1;
	return e + (r ? String.fromCharCode(64 + r) : "") + n;
}
function b() {
	return j ? M : null;
}
function x() {
	return M;
}
function xe(e, t = M) {
	return t && (t.ke ? Array.isArray(t.ke) ? t.ke.push(e) : t.ke = [t.ke, e] : t.ke = e), e;
}
function Se(e) {
	return !!(e.R & 64);
}
function Ce(e = !0) {
	me(this, e), de && !A.Y && pe();
}
function we(e) {
	let t = M, n = e?.transparent ?? !1, r = {
		id: ye(e, n, t),
		l: n ? 4 : 0,
		R: 0,
		Qe: !0,
		Ke: t?.Qe ? t.Ke : t,
		pe: null,
		Ge: null,
		Me: null,
		ke: null,
		A: t?.A || y,
		be: 0,
		T: null,
		_parent: t,
		dispose: Ce
	};
	return t && he(t, r), r;
}
function Te(e, t) {
	let n = we(t);
	return L(n, () => e(Ce.bind(n, !0)));
}
// node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var Ee = null, De = null, Oe = null, ke = null, Ae = null, je = null, Me = null, Ne = null, Pe = null, Fe = null, Ie = null, Le = null;
function Re(e, t, n, r, i) {
	Ne = e, Pe = t, Fe = n, Ie = r, Le = i;
}
var ze = null, Be = null;
function Ve(e, t) {
	ze = e, Be = t;
}
var He = null, Ue = null, We = null, Ge = null, Ke = null, qe = null, Je = void 0, Ye = [];
function Xe(e, t = null) {
	let n = {
		ln: [],
		rn: [[], []],
		fn: [],
		eo: null,
		_parent: t,
		P: e,
		Pe: null,
		tt: 0,
		nt: !1,
		nn: null,
		Ue: !1,
		un: !1,
		I: null
	};
	return e || Ye.push(n), n;
}
var S = null;
function Ze(e) {
	S = e;
}
var C = null, Qe = null;
function $e(e, t) {
	if (A.Y && !t || C !== null) return tt(e);
	Qe === null ? Qe = T(e) : nt(T(e), Qe), O();
}
function w(e) {
	return e.T.Re = T(e.T.Re);
}
function et(e) {
	return e = T(e), Ye.indexOf(e) === -1 ? null : e;
}
function T(e) {
	for (; e.eo !== null;) e = e.eo;
	return e;
}
function tt(e) {
	let t = C;
	t === null ? C = e === null ? Xe(!1) : T(e) : e !== null && nt(T(e), t), A.Y || O();
}
function nt(e, t) {
	e = T(e), t = T(t), e === t || e.P || t.P || (e.eo = t, t.tt += e.tt, t.nt ||= e.nt, Mt(t.ln, e.ln), Mt(t.rn[0], e.rn[0]), Mt(t.rn[1], e.rn[1]), Mt(t.fn, e.fn), e.I !== null && Mt(t.I ??= [], e.I), Ye.splice(Ye.indexOf(e), 1));
}
function rt(e) {
	let t = it;
	it ??= e;
	let n = e.tt !== 0 || ot(e.ln, e) || !!Ae?.(e);
	return it = t, n;
}
var it = null;
function at(e, t) {
	let n = e.T?.se;
	if (n === void 0) return !0;
	for (let e of n) {
		let n = e.T?.Re;
		if (n == null || T(n) === t) return !0;
	}
	return !1;
}
function ot(e, t, n = !1) {
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (!(!(i.m & 1) || i.R & 64 || i.l & 8192 || i.T.Re !== null && w(i) !== t || n && !at(i, t))) {
			if (i.i === 1) {
				if (st(i, it ?? t)) return !0;
			} else for (let e = i.o; e !== null; e = e.t) {
				let n = e.u;
				if ((n.i === 1 && n.m & 1 || n.R & 2048 || n.l & 16384 && n.m === 1) && (e.Ne === n.de || n.T?.U != null) && !(n.R & 64) && st(n, it ?? t)) return !0;
			}
		}
	}
	return !1;
}
function st(e, t) {
	return !Fe?.(e) && !(e.R & 32 && ct(e, t));
}
function ct(e, t) {
	for (; e?.R & 32;) e = e._parent;
	return e?.l & 256 && e.T?.Re != null && w(e) === T(t);
}
var lt = [];
function ut(e) {
	lt.push(e);
}
var dt = [];
function ft(e) {
	Xt(e, E), e.R &= -4, dt.push(e);
}
function pt(e, t) {
	e.l |= 256, mt(e, t);
}
function mt(e, t) {
	let n = N(e);
	n.Re !== t && (n.Re = t, t.ln.push(e));
}
function ht(e, t) {
	for (let n = e.pe; n !== null; n = n.Ge) n.T?.Re?.P || (n.X !== void 0 && (n.l & 256 || pt(n, t), n.l |= g), ht(n, t));
}
function gt(e, t, n) {
	for (let r = e.pe; r !== null; r = r.Ge) (r.l & 2304) == 256 && w(r) !== t && n(r), gt(r, t, n);
}
function _t(e) {
	e.T.Re = null, e.l &= -257;
}
var E = {
	et: Array(2e3).fill(void 0),
	p: !1,
	Fe: 0,
	Et: 0
}, D = 0, vt = !1, yt = !1, bt = !1, xt = 0, St = 0, Ct = 0;
function wt(e) {
	Ct = e;
}
function O() {
	yt ? Ot() : vt || (vt = !0, !xt && !A.Y && queueMicrotask(Wt));
}
var Tt = Symbol.for("solid-js/root-error-hook"), Et = "[REACTIVITY_HALTED]";
function Dt(e) {
	if (yt) return;
	yt = !0, pe(!0);
	let t = Et, n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(t) : console.error(t, e), n && n(e);
}
function Ot() {
	bt || (bt = !0, console.error(Et));
}
var k = class e {
	rn = [[], []];
	Y = !1;
	flush() {
		if (!this.Y) {
			this.Y = !0, ur(), S = null, Qe = null;
			try {
				fn(), $t(E, e._e), this.settle(), D++, vt = E.Et >= E.Fe || Nt.length !== 0, this.run(1), this.run(2);
			} finally {
				this.Y = !1, Qe = null;
			}
		}
	}
	settle() {
		Oe?.() && $t(E, e._e);
		let t = C;
		C = null, De?.(t);
		let n = t !== null && !t.P ? T(t) : null;
		if (n !== null) {
			let e = Nt.length;
			for (let t = 0; t < e; t++) {
				let e = Nt[t];
				if (!(e.l & 2304) && (e.T === null || e.T.Re === null || !e.T.Re.P)) {
					if (e.ue === v && e.m & 4 && e.i !== 1) continue;
					if (e.ue !== v && !(e.m & 5) && e.T?.me == null && e.T?.Le == null && !e.T?.Te && yr(e, e.le, e.ue)) {
						e.ue = v, e.l &= -129;
						continue;
					}
					pt(e, n);
				}
				e.l & 128 && ht(e, n);
			}
			Nt.length = 0, ze?.(n), dt.splice(0);
		} else {
			Ut();
			for (let e = 0; e < lt.length; e++) {
				let t = lt[e];
				t.T?.U == null && !t.Ae && on(t);
			}
		}
		lt.length &&= 0;
		let r = this.rn;
		this.rn = [[], []];
		for (let e = Ye.length - 1; e >= 0; e--) {
			let t = Ye[e];
			rt(t) || (Ye.splice(e, 1), ke?.(t), At(t), e = Ye.length);
		}
		Be?.();
		let i = n && et(n);
		He?.(i);
		let a = i !== null;
		for (let e = 0; e < 2; e++) a && Mt(i.rn[e], r[e]), this.rn[e] = a || this.rn[e].length ? [].concat(a ? [] : r[e], this.rn[e]) : r[e];
		if (dt.length !== 0) {
			let e = dt.splice(0).sort((e, t) => e.he - t.he);
			for (let t = 0; t < e.length; t++) e[t].R & 64 || In(e[t]);
		}
		Ie?.();
	}
	run(e) {
		let t = this.rn[e - 1];
		t.length && (this.rn[e - 1] = [], Gt(t, e));
	}
	enqueue(e, t, n = S) {
		e && (n?.P ? n : this).rn[e - 1].push(t), O();
	}
	notify(e, t, n, r) {
		return Ne?.(e, n & t, r) ? !0 : t & 1 ? (n & 1 && S === null && tt(null), !0) : !1;
	}
};
function kt(e) {
	let t;
	for (let n = 0; n < e.fn.length; n++) {
		let r = e.fn[n], i = r.T?.U?.source;
		if (!(r.R & 64 || r.m & 2 && (r.i || !(r.l & 8388608)) && i !== r && (i?.m ?? 2) & 2) && r.R & 2048) {
			t = 1, e.P || (r.R &= ~o), r.Ae = !1;
			for (let e = r.pe; e !== null; e = e.Ge) e.i && (e.Ae = !1);
			je?.(r), Kt(r);
		}
	}
	return e.fn.length = 0, t;
}
function At(e) {
	let t = kt(e);
	for (let t = 0; t < e.ln.length; t++) {
		let n = e.ln[t];
		n.T.Re !== null && w(n) === e && (n.T.Re = null, Ht(n));
	}
	C === e && (C = null), t ? A.rn[1].push(() => jt(e)) : jt(e);
}
function jt(e) {
	for (let t = 0; t < 2; t++) Mt(A.rn[t], e.rn[t]), e.rn[t] = [];
}
function Mt(e, t) {
	for (let n = 0; n < t.length; n++) e.push(t[n]);
}
var Nt = [];
function Pt(e, t) {
	t.fn.push(e), e.R |= o;
}
function Ft(e) {
	Nt.push(e), A.Y || ar();
}
var It = 0;
function Lt() {
	It++;
}
function Rt(e) {
	e.we = It;
	let t = !!(e.l & 512) && e.T?.De !== void 0;
	for (let n = e.o; n !== null; n = n.t) {
		let r = n.u;
		r.R & 4 && n.Ne === r.de && (n !== r._ || !e.X) && (r.R |= s), t && r.l & 8 ? r.R |= 256 : (Kt(r), r.R & 8388608 && Qt(r._parent, 1));
	}
}
function zt(e) {
	e.Ae = !0, A.enqueue(e.i, e.W ??= k.q.bind(null, e));
}
function Bt(e) {
	return e.ue !== v && (e.le = e.ue, e.ue = v);
}
function Vt(e) {
	return !(e.m & 4) && !!e.T?.Ee && !e.T.Ve && (e.ue = v, !0);
}
function Ht(e) {
	if (!e.X) {
		e.l &= -385, Bt(e);
		return;
	}
	let t = !!(e.m & 1) && (e.ue === v || Vt(e)), n = e.l & ne;
	if (!t && e.T && (e.T.Te = null), e.l = t ? e.l & -1048833 | _ : e.l & -3147137, n) {
		let t = e.ue;
		e.ue = v, e.ie = D + 1, Nn(e, 2, t);
	} else Bt(e) && (e.m &= -5, e.T != null && (e.T.Ve = !1, e.T.je = v), e.i && e.i !== 3 && zt(e));
	e.Ie = !1, e.R &= ~a, e.T?.U ?? on(e), e.m & 1 || (e.m &= -5), t || e.T == null || e.T.me === null && e.T.Le === null || k.Ce(e, !1, !0);
}
function Ut() {
	for (let e = 0; e < Nt.length; e++) {
		let t = Nt[e];
		t.l & 2304 || Ht(t);
	}
	Nt.length = 0;
}
var A = new k();
function Wt(e) {
	if (St > 0) return e ? e() : void 0;
	if (e) {
		xt++;
		try {
			return e();
		} finally {
			try {
				Wt();
			} finally {
				xt--;
			}
		}
	}
	if (!A.Y && !yt) {
		for (; vt;) A.flush();
		pe();
	}
}
function Gt(e, t) {
	for (let n = 0; n < e.length; n++) e[n](t);
}
// node_modules/@solidjs/signals/dist/prod/core/heap.js
function Kt(e) {
	E.Fe > e.he && (E.Fe = e.he), Jt(e, E);
}
function qt(e, t) {
	let n = (e._parent?.Qe ? e._parent.Ke?.he : e._parent?.he) ?? -1;
	n >= e.he && (e.he = n + 1);
	let r = e.he, i = t.et[r];
	if (i === void 0) t.et[r] = e;
	else {
		let t = i.We;
		t.ve = e, e.We = t, i.We = e;
	}
	r > t.Et && (t.Et = r);
}
function Jt(e, t) {
	let n = e.R;
	n & 12 || (n & 1 ? e.R = n & -4 | 10 : (e.R = n | 8, t.p && Qt(e)), n & 16 || qt(e, t));
}
function Yt(e, t) {
	let n = e.R;
	n & 28 || (e.R = n | 16, qt(e, t));
}
function Xt(e, t) {
	let n = e.R;
	if (!(n & 24)) return;
	e.R = n & -25;
	let r = e.he;
	if (e.We === e) t.et[r] = void 0;
	else {
		let n = e.ve, i = t.et[r], a = n ?? i;
		e === i ? t.et[r] = n : e.We.ve = n, a.We = e.We;
	}
	e.We = e, e.ve = void 0;
}
function Zt(e) {
	if (!e.p) {
		e.p = !0;
		for (let t = 0; t <= e.Et; t++) for (let n = e.et[t]; n !== void 0; n = n.ve) n.R & 8 && Qt(n);
	}
}
function Qt(e, t = 2) {
	let n = e.R;
	if (!((n & 3) >= t)) {
		e.R = n & -4 | t;
		for (let t = e.o; t !== null; t = t.t) Qt(t.u, 1);
	}
}
function $t(e, t) {
	for (e.p = !1, e.Fe = 0; e.Fe <= e.Et; e.Fe++) {
		let n = e.et[e.Fe];
		for (; n !== void 0;) n.R & 8 ? t(n) : en(n, e), n = e.et[e.Fe];
	}
	e.Et = 0;
}
function en(e, t) {
	Xt(e, t);
	let n = e.he;
	for (let t = e.C; t; t = t.G) {
		let e = t.S;
		e.X && e.he >= n && (n = e.he + 1);
	}
	if (e.he !== n) {
		e.he = n, tn(e, n);
		for (let n = e.o; n !== null; n = n.t) n.u !== e._parent && Yt(n.u, t);
	}
}
function tn(e, t) {
	for (let n = e.pe; n; n = n.Ge) if (n.Qe) tn(n, t);
	else if (n.he <= t) {
		let e = n.R & 24;
		Xt(n, E), n.he = t + 1, e && (e & 8 ? Jt : Yt)(n, E), tn(n, t + 1);
	}
}
// node_modules/@solidjs/signals/dist/prod/core/graph.js
var nn;
function rn(e) {
	nn = e;
}
function an(e) {
	let t = e.S, n = e.G, r = e.t, i = e.en;
	return r === null ? t.Ze = i : r.en = i, i === null ? (t.o = r, r === null && (t.l & 4096 ? nn(t) : t.T?.Ye && fe(t.T.Ye), t.X && t.l & 32 && !(t.R & 32) && !(t.m & 1) && (cn ? cn.push(t) : un(t)))) : i.t = r, n;
}
function on(e) {
	let t = e._, n = t === null ? e.C : t.G;
	if (n !== null) {
		do
			n = an(n);
		while (n !== null);
		t === null ? e.C = null : t.G = null;
	}
}
function sn(e) {
	e.C && (e._ = null, on(e));
}
var cn = null, ln = (e) => cn = e;
function un(e) {
	Xt(e, E), sn(e), me(e, !0);
}
var dn = new ce();
function fn() {
	if (dn.size !== 0) {
		for (let e of dn) !e.o && e.l & 32 && !(e.m & 1) && !(e.R & 96) && un(e);
		dn.clear();
	}
}
function pn(e, t) {
	let n = t._;
	if (n !== null && n.S === e) return;
	let r = null, i = t.R & 4;
	if (i && (r = n === null ? t.C : n.G, r !== null && r.S === e)) {
		r.Ne = t.de, t._ = r;
		return;
	}
	let a = e.Ze;
	if (a !== null && a.u === t && (!i || a.Ne === t.de)) return;
	let o = t._ = e.Ze = {
		S: e,
		u: t,
		G: r,
		en: a,
		t: null,
		Ne: t.de
	};
	n === null ? t.C = o : n.G = o, a === null ? e.o = o : a.t = o, Lt();
}
// node_modules/@solidjs/signals/dist/prod/core/async.js
function mn(e, t) {
	return !e.T?.se?.has(t) && ((N(e).se ??= new ce()).add(t), !0);
}
function hn(e, t) {
	let n = e.T?.se;
	return n?.delete(t) ? (n.size || (e.T.se = void 0), !0) : !1;
}
function gn(e) {
	e.T !== null && (e.T.Ee = null);
}
function _n(e) {
	e.T !== null && (e.T.se = void 0);
}
function vn(e, t) {
	for (let n = e.C; n; n = n.G) {
		let e = n.S;
		if (e === t || e.T?.se?.has(t)) return !0;
	}
	return !1;
}
function yn(e, t) {
	N(e).fe = !0, t.source && mn(e, t.source), e.m & 2 || bn(e, t.source, t);
}
function bn(t, n, r) {
	if (!n) {
		t.T !== null && (t.T.U = null);
		return;
	}
	let i = r instanceof e && r.source === n ? r : t.T?.U;
	N(t).U = i instanceof e && i.source === n ? i : new e(n);
}
function xn(e, t) {
	for (let n = e.o; n !== null; n = n.t) t(n.u, n);
}
function Sn(e, t) {
	let n = new ce(), r = (e) => {
		let i = n.has(e);
		t(e, i) !== !1 && !i && (n.add(e), xn(e, r));
	};
	xn(e, r);
}
function Cn(e) {
	e.X && e.l & 32 && !e.o && !(e.R & 32) && !(e.m & 1) && (e.R & 8 ? e.R |= m : un(e));
}
function wn(e) {
	let t;
	if (Sn(e, (e, n) => {
		!n && !e.o && e.l & 32 && (t ??= []).push(e);
	}), t) for (let e of t) Cn(e);
}
function Tn(e, n, r) {
	return !(e.l & 256 || r && e.R & 16384 && A.Y && !e.rr) || S ? !1 : (_n(e), e.T && (e.T.fe = !1), (e.m &= 6) & 2 || bn(e), e.ue = n instanceof t ? n : new t(e, n), e.l |= 128 | ne, Dn(e), O(), !0);
}
function En(e, t) {
	let n = !1;
	Sn(e, (e, r) => {
		!r && e.T?.U === t && (Kt(e), n = !0);
	}), n && O();
}
function Dn(e, t = e) {
	hn(e, t);
	let n = !1, r;
	if (Sn(e, (i, a) => {
		if (a || t !== e && vn(i, t) || !hn(i, t)) return !1;
		i.ie = D;
		let o = i.T?.se?.values().next().value, s = i.m & 2;
		o ? s || bn(i, o) : (i.m &= -2, s || bn(i), i.l & 256 && tt(w(i)), i.T?.fe ? (Kt(i), n = !0) : ze && i.rr?.st(), i.T !== null && (i.T.fe = !1), !i.o && i.l & 32 && (r ??= []).push(i), Ge?.(i, e));
	}), r) for (let e of r) Cn(e);
	n && O();
}
function On(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
function kn(e) {
	let t = e.T?.Se;
	t != null && (e.T.Se = null, t());
}
function An(t, n, r, i) {
	let a = !1, o = !1;
	if (typeof n == "object" && n && P(() => {
		a = n[Symbol.asyncIterator], o = !a && On(n);
	}), !o && !a) return t.T !== null && (t.T.Ee = null), t.Ie = !1, n;
	N(t).Ee = n, t.T.ce = Ct || 2147483647, t.T.se = void 0;
	let s, c = (r) => {
		if (t.T?.Ee !== n) return;
		let a = r instanceof e;
		a && t.Ie ? (gn(t), yn(t, r), t.ie = D) : ((a || !Tn(t, r)) && (Nn(t, a ? 1 : 2, r), a || me(t, !1, !0)), a && Dn(t), t.ie = D, a || wn(t), i?.(r, a));
	}, l = (e, i) => {
		if (t.T?.Ee !== n || t.R & 2) return;
		let a = We && Nt.some((e) => e.ue !== v), o = t.m & 4;
		if (Mn(t), r) {
			try {
				r(e);
			} catch (e) {
				c(e);
				return;
			}
			t.l & 256 || (t.T.Te = null, t.l &= ~_), o && Mn(t, !0);
		} else I(t, () => e);
		t.ue === v && (t.Ie = !1, on(t)), Dn(t), O(), (i || !a) && Wt(), i?.();
	}, u = () => t.l & 32 && !t.o && !(t.m & 1) ? (un(t), !0) : !1, d = (e, r) => {
		let i = e[Symbol.asyncIterator](), a = !1, o = !1, d = !r, f = () => {
			if (!o) {
				o = !0;
				try {
					let e = i.return?.();
					On(e) && e.then(void 0, () => {});
				} catch {}
			}
		};
		xe(f, r), N(t).Se = f;
		let p = () => {
			try {
				u() || m();
			} catch (e) {
				c(e);
			}
		}, m = () => {
			let e, r, f = !1, h = !1, g = !0, _ = i.next();
			if ((On(_) ? _ : { then: (e) => void e(_) }).then((r) => {
				if (g && d) e = r, f = !0, r.done && (o = !0);
				else if (t.T?.Ee !== n) return;
				else r.done ? (o = !0, a ? (O(), Wt()) : l(void 0), u()) : (a = !0, l(r.value, p));
			}, (e) => {
				g && d ? (r = e, h = !0) : t.T?.Ee === n && (o = !0, c(e), u());
			}), g = !1, h) {
				if (o = !0, c(r), d) throw r;
				return !0;
			}
			return f && !e.done ? (s = e.value, a = !0, m()) : f && e.done;
		}, h = m();
		return d = !1, a || h;
	}, f = null, p = (e, t) => {
		let n = !1;
		if (typeof e == "object" && e && P(() => {
			n = e[Symbol.asyncIterator];
		}), !n) return !1;
		s = void 0;
		let r = d(e, t);
		return t || (f = r), !0;
	};
	if (o) {
		let e = !1, r = !1, i, a = !0;
		if (n.then((r) => {
			if (a) s = r, e = !0;
			else {
				try {
					if (t.T?.Ee === n && !(t.R & 64) && p(r, t)) return;
					l(r);
				} catch (e) {
					c(e);
				}
				u();
			}
		}, (e) => {
			a ? (i = e, r = !0) : (c(e), u());
		}), a = !1, r) throw c(i), i;
		e ? p(s) || (t.Ie = !1) : f = !1;
	}
	if (a && p(n), f !== null) {
		if (!f) {
			if (t.Ie) return t.le;
			throw new e(M);
		}
		t.Ie = !1;
	}
	return s;
}
function jn(e, t = !1) {
	e.T?.se && _n(e), e.T?.fe && (e.T.fe = !1), e.m = t ? 0 : e.m & 4, e.T?.U && bn(e);
	let n = qn(e);
	n && n.call(e);
}
function Mn(e, t = !1) {
	let n = e.T?.se;
	n && (n.delete(e), n.size) ? (e.T.fe = !1, t && (e.m = 1), bn(e, n.values().next().value)) : jn(e, t);
}
function Nn(n, r, i) {
	r === 2 && !(i instanceof t) && !(i instanceof e) && (i = new t(n, i));
	let a = r === 1 && i instanceof e && i.source;
	a ? (n.m & 2 && (n.T.Te = n.T.U), mn(n, a)) : _n(n), n.m = r | (r === 2 ? n.m & 12 ? 8 : 0 : r === 1 && n.m & 8 ? 4 : n.m & 4), a ? bn(n, a, i) : N(n).U = i;
	let o = qn(n);
	o ? o.call(n) : Pn(n, r, i);
}
function Pn(t, n, r) {
	let i = n === 1 && r instanceof e && r.source;
	xn(t, (e, a) => {
		e.ie = D, e.l & 16384 || n === 1 && a.Ne !== e.de ? (n !== 1 && hn(e, t) && Dn(e, t), Kt(e), O()) : i && e.T?.se?.has(i) ? S === null && (e.l & 2304) == 256 && A.Y && !Pe?.(e, i.ie === D) && tt(w(e)) : (i || n !== 1 && (e.T?.U !== r || e.T?.se)) && (Ft(e), n !== 1 || (e.l & 2304) != 256 || e.i || tt(w(e)), Nn(e, n, r), e.rr?.st(n, r));
	});
}
k._e = (e) => {
	e.i === 3 ? (Xt(e, E), e.Ae = !0, A.enqueue(2, e.Z)) : e.R & 32 && !(e.R & 65536) ? ft(e) : In(e);
}, k.Ce = me;
var j = !1, M = null, Fn;
function In(t, n = !1) {
	Lt();
	let r = t.i, i, a = S, u = Ee && (Fn = n && (a || Fn)), h = t.l & ne;
	if (!n) {
		if (Xt(t, E), t.T !== null && (t.T.Ee = null, kn(t)), t.l & 256) {
			let e = w(t);
			e.P || t.l & 524288 || (t.l & 8421376 ? e !== C && !(t.m & 4 || t.l & 1048576) && (t.ue !== v && Rt(t), t.ue = v, t.l &= -257) : $e(e, Pe?.(t, t.m & 4)));
		}
		if (r === 3 || t.l & 128) {
			let e = cn;
			ln(i = []), me(t), ln(e);
		} else (t.pe !== null || t.ke !== null) && Un(t);
		t.l & 2097152 && (t.ue = v, t.l ^= ne);
	}
	let g = t.m & 4, _ = t.m & 2 && t.T?.U, ee = !!(t.m & 1) && t.T?.se, te = t.T?.se?.has(t), re = !1, ie = !!(t.R & 8192) && !((t.m & 1 || t.ue !== v && !(t.R & 1024)) && t.T !== null && !t.T.Ve), ae = M;
	M = t, t._ = null, t.de++;
	let oe = t.R & m;
	t.R = 4 | t.R & (32 | c), t.ie = D;
	let y = t.ue === v ? t.le : t.ue, se = t.he, ce = !1, le = !1, ue = j;
	j = !0;
	try {
		if (t.l & 64) y = t.X(y), t.T !== null && (t.T.Ee = null), t.Ie = !1;
		else {
			let e = t.T?.Ee, n = t.X(y), r = typeof n == "object" && !!n, i = t.T?.Ee !== e;
			y = i || !r ? n : An(t, n), !i && !r && (t.T !== null && (t.T.Ee = null), t.Ie = !1);
		}
		t.m === 0 && t.T === null || jn(t, n);
	} catch (n) {
		let r = n instanceof e;
		if (r && t.Ie) yn(t, n);
		else if ((r || !(re = Tn(t, n, !0))) && (r && (N(t).fe = !0), Nn(t, r ? 1 : 2, n), r && te && !t.T?.Ee && Dn(t)), (r || re) && ee) for (let e of ee) e !== t && !(t.T?.se?.has(e) && (e.m & 1 || vn(t, e))) && Dn(t, e);
	} finally {
		if (j = ue, ce = (t.R & s) !== 0, le = !!(t.R & (u ? a || r || !(t.m & 1) ? 128 | l : 0 : 128)), t.R = t.R & (96 | o | l | d | f | p) | (n ? t.R & 256 : 0), M = ae, i) for (let e of i) Cn(e);
		t.T !== null && (t.T.Ve = ie && !!(t.m & 1));
	}
	if (t.R & 64) {
		sn(t), gn(t);
		return;
	}
	let de = !!t.T?.U || re;
	if (!de) {
		let e = t.ue === v, i = e ? t.le : t.ue, a = C ?? Qe, o = e && g && !r || !!t.T?.Te || !!(_ && a) || !!h || !yr(t, i, y);
		if (r && o && !(t.R & 262144 && !t.Ae && Object.is(t.ge, y)) && e && (t.Ae = !t.T?.U, n || A.enqueue(r, t.W ??= k.q.bind(null, t), null)), !de) {
			if (o) (n ? !(a !== null && (le || Hn(ae)?.R & 128)) : r && t.ue === v) ? t.le = y : (t.ue = y, _ && (t.T.Te = _), n && (pt(t, a), t.m |= 4, Pe?.(t, !u && C))), t.o !== null && Rt(t);
			else if (t.he != se) for (let e = t.o; e !== null; e = e.t) Yt(e.u, E);
		}
		if (!o && !t.T?.U && (_ && En(t, _), ee)) for (let e of ee) e !== t && Dn(t, e);
		te && !(t.m & 5) && Dn(t);
	}
	if (n && le && t.m & 1) {
		let e = C ?? Qe;
		e && !e.P && (r && Pe?.(t) === 2 || pt(t, e));
	}
	t.T?.U || t.ue !== v || r && t.Ae || (n || r === 3 ? on(t) : ut(t)), (t.ue !== v || t.T !== null && (t.T.me !== null || t.T.Le !== null) || t.m & 5 && (!n || t.m & 1)) && (t.l |= 128, Ft(t)), ce && (Kt(t), O()), oe && Cn(t);
}
function Ln(e) {
	if (!(e.R & 68)) {
		if (e.R & 1) for (let t = e.C; t; t = t.G) {
			let n = t.S;
			if (n.X && Ln(n), e.R & 2) break;
		}
		(e.R & 2 || e.T?.U && e.ie < D && !e.T?.Ee) && In(e), e.R &= 376 | a | o | l | d | f | p;
	}
}
function Rn(e, t) {
	let n = t?.transparent ?? !1, r = typeof t == "object" && !!t && "loadingValue" in t, i = {
		id: ye(t, n, M),
		l: (n ? 4 : 0) | !!t?.ownedWrite | (!M || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.ae ? 2 : 0) | (t?.xe ?? 0),
		ye: t?.equals ?? Zn,
		ke: null,
		A: M?.A ?? y,
		be: 0,
		X: e,
		le: r ? t.loadingValue : void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: M,
		Ge: null,
		Me: null,
		pe: null,
		R: t?.lazy ? 512 : 0,
		m: r ? 0 : 4,
		ie: D,
		ue: v,
		we: -1,
		Ie: r,
		T: null
	};
	return t?.unobserved && (N(i).Ye = t.unobserved), Yn(i, t), i;
}
function N(e) {
	return e.T ??= {
		Ee: null,
		Se: null,
		U: void 0,
		fe: void 0,
		se: void 0,
		Ye: void 0,
		De: void 0,
		me: null,
		Le: null,
		Re: null,
		Ve: !1,
		je: v,
		Be: -1,
		ce: 0,
		Ue: !1,
		I: 0,
		Te: null
	};
}
function zn(e, t) {
	e.R |= 128, (t.m & 4 || e.i !== 1) && $e(w(t), !e.i && e.m & 4 || Pe?.(e));
}
function Bn(e, t) {
	let n = Ue && e.l & 32768, r = Ee && S !== null;
	if (!(n && qe(e, t)) && !((!r || e.m & 4 && t.m & 1) && !n && (!(e.l & 1 << 23) || t.l & 1024))) {
		let i = w(t);
		if (r && S.over && T(S.over) === i && !n) return !1;
		if (!(!r && i === C && !n || Vn(e, i))) return Pt(e, i), (r || n) && Me(e, t), !0;
	}
	return zn(e, t), !1;
}
function Vn(e, t) {
	return (e.m & 4 || e.l & 1048576) && e.l & 256 && w(e) === t;
}
function Hn(e) {
	return e !== null && e.Qe ? e.Ke : e;
}
function Un(e) {
	le(e);
	let t = N(e);
	t.Le = e.ke, t.me = e.pe, e.ke = null, e.pe = null, e.be = 0;
}
function Wn(e, t, n, r, i) {
	let a = i?.transparent ?? !1, o = {
		id: ye(i, a, M),
		l: r << 23 | (a ? 4 : 0) | !!i?.ownedWrite | (i?.sync ? 64 : 0) | (i?.xe ?? 0),
		ye: !1,
		ke: null,
		A: M?.A ?? y,
		be: 0,
		X: e,
		le: void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: M,
		Ge: null,
		Me: null,
		pe: null,
		R: 512,
		m: 4,
		ie: D,
		ue: v,
		we: -1,
		Ie: !1,
		Ae: !1,
		ge: void 0,
		qe: t,
		Je: n,
		ze: void 0,
		i: r,
		T: null
	};
	return i?.unobserved && (N(o).Ye = i.unobserved), Yn(o, Jn), o;
}
var Gn = null;
function Kn(e) {
	Gn = e;
}
function qn(e) {
	return e.i ? Gn : null;
}
var Jn = { lazy: !0 };
function Yn(e, t) {
	e.We = e;
	let n = M?.Qe ? M.Ke : M;
	M && he(M, e), n && (e.he = n.he + 1), Je?.(e), !t?.lazy && In(e, !0);
}
function Xn(e, t) {
	let n = {
		ye: t?.equals ?? Zn,
		l: +!!t?.ownedWrite | (t?.ae ? 2 : 0),
		le: e,
		o: null,
		Ze: null,
		ie: D,
		ue: v,
		we: -1,
		T: null
	};
	return t?.unobserved && (N(n).Ye = t.unobserved), n;
}
function Zn(e, t) {
	return e === t;
}
function Qn(e, t, n, r, i) {
	return {
		ye: t,
		l: 1 | ee,
		le: e,
		o: null,
		Ze: null,
		ie: D,
		ue: v,
		we: -1,
		T: null,
		O: n,
		Xe: r,
		acc: i,
		px: void 0,
		pxv: void 0
	};
}
var $n = null;
function P(e, t) {
	let n = j;
	j = !1;
	try {
		return e();
	} finally {
		j = n;
	}
}
var er = 0;
function tr(e) {
	er++;
	try {
		P(e);
	} finally {
		er--;
	}
}
function nr(e, t) {
	if (e.R & 512) e.R &= -513, In(e, !0);
	else if (e.R & 64 && e.l & 32) {
		let t = e._parent;
		if (t !== null) {
			if (t.R & 64) {
				e.l &= -33;
				return;
			}
			e.R & 32 || he(t, e);
		}
		In(e, !0);
	}
}
function rr(e, t) {
	return !t || e.ue === v || t.l & 16;
}
var ir = !1;
function ar() {
	ir = !0;
}
function or(e) {
	return A.Y || e.ue === v || e.l & 4194304 ? v : e.l & 256 ? e.T.Be === D ? e.T.je : v : e.le;
}
function sr(e) {
	let t = e.T;
	t.Be !== D && (t.je = e.ue, t.Be = D, ir = !0);
}
var cr = [];
function lr(e) {
	return e.R |= s, !0;
}
function ur() {
	if (ir = !1, cr.length !== 0) {
		for (let e of cr) e.l &= ~ie;
		cr.length = 0;
	}
}
function dr(e, t) {
	e.he >= E.Fe || e.R & 1 ? (Qt(t), Zt(E), Ln(e)) : t.l & 65536 && Ln(e);
	let n = e.he;
	e._parent === t ? e.R |= h : n >= t.he && tn(t, t.he = n + 1);
}
function fr() {
	return M.R & o;
}
function F(e) {
	let t = M;
	if (t?.Qe && (t = t.Ke), $n !== null) return $n(e, t);
	if (typeof e.X == "function" && nr(e), !e.X && e.T?.De === void 0 && (!ir || e.ue === v) && !(e.l & 2048)) return t && (j && pn(e, t), e.l & 256 && !(t.l & 16) && Bn(t, e)) || !t || e.ue === v || t.l & 16 || e.ue === e.le && Object.is(e.ue, e.le) ? e.le : (hr(t), e.ue);
	let n = !1;
	if (t && (j && (pn(e, t), e.X && dr(e, t)), e.l & 256 && !(e.l & 2048) && !(t.l & 16) && (e.m & 4 ? zn(t, e) : n = Bn(t, e))), e.m & 1 && !n) {
		if (t) {
			if (!(t.l & 16) || e.m & 4) throw !j && e !== t && pn(e, t), e.T?.U;
		} else if (e.m & 4) throw e.T?.U;
	}
	if (e.X && e.m & 2) {
		if (j && e.ie < D && !(e.R & 32)) return In(e), F(e);
		throw !n && e.l & 2097152 && mr(e, t), e.T?.U;
	}
	(n || !t) && pr(e);
	let r = mr(e, n ? null : t);
	return !t && typeof e.X == "function" && e.l & 32 && !(e.m & 1) && !e.o && (dn.add(e), O()), r;
}
function pr(e) {
	if (e.T?.Te) throw e.T.Te;
}
function mr(t, n) {
	if (t.ue !== v && t.m & 4 && (!n || n.l & 16)) {
		if (er > 0) {
			let e = Hn(M);
			if (e && t.l & 256 && Vn(e, w(t))) return t.ue;
		}
		throw new e(null);
	}
	let r = n && ir ? or(t) : v;
	if (r !== v) return lr(n), r;
	if (rr(t, n)) return t.le;
	if (hr(n, t), t.l & 2097152) throw t.ue;
	return t.ue;
}
function hr(e, t) {
	t?.m & 4 || (e.R |= l);
}
function gr(e, t) {
	return C === null || Vn(e, C) || (t?.l & 2304) == 256 ? !1 : (Pt(e, C), !0);
}
function _r(e) {
	A.Y || e.l & 4194304 || (e.l |= ie, cr.push(e));
}
var vr = null;
function yr(t, n, r) {
	if (t.ye === Zn) return n === r;
	try {
		return t.ye && t.ye(n, r);
	} catch (n) {
		if (!(n instanceof e)) return Nn(t, 2, n), !0;
	}
}
function I(e, t) {
	vr !== null && vr(e);
	let n = e.ue === v ? e.le : e.ue;
	if (typeof t == "function" && (t = t(n)), e.l & 256 && tt(w(e)), !(e.m & 4 || e.T?.Te || !yr(e, n, t))) return t;
	let r = e.ue !== v;
	return r ? e.l & 256 && !A.Y && sr(e) : Ft(e), e.ue = t, M !== null && _r(e), e.X !== void 0 && (e.ie = D), r && e.we === It || (Rt(e), O()), t;
}
function br(e, t) {
	let n = e.l & 256 && !(e.R & 1024) && w(e) !== C;
	if (n && typeof t == "function") {
		let n = t(e.le);
		t = () => n;
	}
	return e.m & 2 && (e.T.Te = e.T.U, Nn(e, 0)), t = I(e, t), e.l &= ~ne, n ? (e.R = e.R & -2 | 2, Jt(e, E), O()) : e.ue !== v && (e.R |= a), t;
}
function L(e, t) {
	let n = M, r = j;
	M = e, j = !1;
	try {
		return t();
	} finally {
		M = n, j = r;
	}
}
function xr(e, t = !0) {
	try {
		return e();
	} finally {}
}
// node_modules/@solidjs/signals/dist/prod/core/identities.js
var Sr = null;
// node_modules/@solidjs/signals/dist/prod/core/context.js
function Cr(e, t = x()) {
	let n;
	if (t && (n = t.A[e.id]), n === void 0 && (n = e.defaultValue), n === void 0) throw new i();
	return n;
}
function wr(e, t, n = x()) {
	if (!n) throw new r();
	n.A = {
		...n.A,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}
// node_modules/@solidjs/signals/dist/prod/core/effect.js
function Tr(e, t, n, r) {
	let i = Wn(e, t, n, r?.user ? 2 : 1, r);
	In(i, !0), r?.defer ? Bt(i) : i.ue === v && (i.T?.Re?.P || i.i === 2 || r?.schedule ? A.enqueue(i.i, Or.bind(null, i), i.T?.Re) : Or(i, 0));
}
function Er() {
	let e = this.m, t = this.T?.U;
	if (e & 2) {
		if (A.notify(this, 1, 0), this.i === 2) {
			this.m & 2 && zt(this);
			return;
		}
		Dr(this, n(t));
	} else this.i === 2 ? e & 1 && this.Ae && !t?.source?.T?.Ve && (N(this).fe = !(this.Ae = !1)) : this.i === 1 && A.notify(this, 3, e, t);
}
function Dr(e, t, n) {
	if (!A.notify(e, 2, 2)) throw Dt(t), t;
}
function Or(e, r) {
	if (!e.Ae || e.R & 64 || r && Le?.(e) || r && Ke?.(e)) return;
	if (e.m & 2 && e.i === 2) {
		let t = n(e.T?.U);
		e.ge = e.le, e.Ae = !1;
		try {
			e.Je ? e.Je(t, () => {
				let t = e.ze;
				e.ze = void 0, t?.();
			}) : console.error(t);
		} catch (t) {
			Dr(e, t);
		}
		return;
	}
	let i = e.T?.U == null, a = e.ze;
	e.ze = void 0;
	try {
		a?.(), e.ze = e.qe(e.le, e.ge);
	} catch (n) {
		N(e).U = new t(e, n), e.m |= 2, Dr(e, n);
	} finally {
		e.ge = e.le, e.Ae = !1, i && on(e);
	}
}
k.q = Or;
function kr(e, t) {
	let n = !1, r, i = () => {
		if (!a.Ae || a.R & 64 || Le?.(a)) return;
		let e = It;
		n = !1;
		try {
			a.Ae = !1, In(a);
		} finally {}
		for (let t = a.C; t !== null; t = t.G) {
			let o = t.S;
			if (o.ue !== v && !(o.l & 2048) && (o.ue !== o.le || !Object.is(o.ue, o.le))) {
				if (o.l & 256) n || (n = !0, w(o).rn[1].push(r ||= () => {
					n && (a.Ae = !0, i());
				}));
				else if (o.we <= e || o.X) {
					Kt(a), O();
					break;
				}
			}
		}
	}, a = Rn(() => {
		let t = a.ze;
		a.ze = void 0, t?.();
		let n = xr(e);
		a.ze = n;
	}, {
		...t,
		lazy: !0
	});
	a.ze = void 0, a.l = a.l & -33 | 16, a.Ae = !0, a.i = 3, a.Z = i, Kt(a), O();
}
Kn(Er);
// node_modules/@solidjs/signals/dist/prod/core/error-hooks.js
var Ar = /* @__PURE__ */ new WeakSet();
function jr(e) {
	for (let t = e; t; t = t._parent) {
		let e = t[Tt];
		if (e !== void 0) return e;
	}
}
function Mr(e) {
	let t = [];
	for (let n = e; n; n = n._parent) {
		let e = n._name;
		typeof e == "string" && e.length && t.push(e);
	}
	return t.length ? t.reverse() : void 0;
}
function Nr(e, t, n) {
	if (e !== null && (typeof e == "object" || typeof e == "function")) {
		if (Ar.has(e)) return;
		Ar.add(e);
	}
	let r = jr(t);
	if (r === void 0) return;
	let i = {}, a = Mr(t), o = Mr(n) ?? a;
	o !== void 0 && (i.ownerPath = o), a !== void 0 && (i.boundaryPath = a);
	try {
		r(e, i);
	} catch (e) {
		console.error(e);
	}
}
// node_modules/@solidjs/signals/dist/prod/store/types.js
var Pr = Symbol(0), Fr = Symbol(0), R = Symbol(0), z = Symbol(0), B = Symbol(0), Ir = /* @__PURE__ */ new WeakSet(), Lr = !1;
function Rr(e) {
	return Lr && Ir.has(e);
}
function zr(e) {
	if (V(e)) {
		if (e[R] !== void 0) return;
		Lr = !0, Ir.add(e);
	}
}
function Br(e) {
	if (Array.isArray(e)) for (let t = 0, n = e.length; t < n; t++) zr(e[t]);
	else for (let t in e) zr(e[t]);
}
var Vr = Object.prototype, Hr = /* @__PURE__ */ new WeakMap();
function V(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return !1;
	let t = Object.getPrototypeOf(e);
	if (t === Vr || t === null || Array.isArray(e)) return !0;
	let n = Hr.get(t);
	return n === void 0 && (n = Object.prototype.toString.call(e) === "[object Object]" && (typeof Node > "u" || !(e instanceof Node)), Hr.set(t, n)), n;
}
function Ur(e) {
	return Reflect.ownKeys(e).filter((t) => Object.prototype.propertyIsEnumerable.call(e, t));
}
var H = !1;
function Wr(e) {
	H = e;
}
var Gr = null;
function Kr(e) {
	Gr = e;
}
// node_modules/@solidjs/signals/dist/prod/signals.js
function qr(e) {
	return xe(e);
}
function U(e) {
	let t = F.bind(null, e);
	return t[se] = e, t;
}
function Jr(e, t) {
	if (typeof e == "function") {
		let n = Rn(e, t);
		return n.l &= -33, [U(n), br.bind(null, n)];
	}
	let n = Xn(e, t);
	return Sr !== null && Sr(n), [U(n), I.bind(null, n)];
}
function Yr(e, t) {
	return U(Rn(e, t));
}
function Xr(e, t, n) {
	Tr(e, t.effect || t, t.error, {
		user: !0,
		...n
	});
}
function Zr(e, t, n) {
	Tr(e, t, void 0, n);
}
function Qr(e) {
	let t = x();
	t && !(t.l & 16) ? kr(() => P(e), void 0) : A.enqueue(2, function t() {
		if (E.Et >= E.Fe) return A.enqueue(2, t);
		e();
	});
}
// node_modules/@solidjs/signals/dist/prod/map.js
function $r(e, t, n) {
	let r = typeof n?.keyed == "function" ? n.keyed : void 0, i = t.length > 1, a = t, o = {
		H: we(),
		it: 0,
		st: e,
		ot: [],
		ft: a,
		ht: [],
		ln: [],
		Xe: r,
		ct: r || n?.keyed === !1 ? [] : void 0,
		lt: i && n?.keyed !== !1 ? [] : void 0,
		ut: n?.keyed === !1,
		L: n?.fallback
	}, s = Rn(oi.bind(o), void 0);
	return s.l &= -33, U(s);
}
var ei = { ownedWrite: !0 };
function ti(e, t, n, r) {
	let i = e.ot, a = e.it - 1, o = [], s = [], c = [], l = 256, u = r, d = r;
	for (; u <= a && d <= n - 1;) {
		let e = i[u], r = t[d];
		if (e === r) {
			let e = u;
			do
				d++;
			while (++u <= a && d < n && i[u] === t[d]);
			c.push(e, d - u + e, u - e);
			continue;
		}
		let f = -1, p = Math.min(32 - o.length, a - u, l);
		for (let e = 1; e <= p; e++) if (i[u + e] === r) {
			f = e;
			break;
		}
		l -= f === -1 ? p : f;
		let m = -1;
		p = Math.min(32 - s.length, n - 1 - d, l);
		for (let n = 1; n <= p; n++) if (t[d + n] === e) {
			m = n;
			break;
		}
		if (l -= m === -1 ? p : m, f !== -1 && (m === -1 || f <= m)) for (; f-- > 0;) o.push(u++);
		else if (m !== -1) for (; m-- > 0;) s.push(d++);
		else {
			if (l <= 0 || o.length === 32 || s.length === 32) return !1;
			o.push(u++), s.push(d++);
		}
	}
	for (; u <= a; u++) {
		if (o.length === 32) return !1;
		o.push(u);
	}
	for (; d <= n - 1; d++) {
		if (s.length === 32) return !1;
		s.push(d);
	}
	return ni(e, t, n, r, o, s, c);
}
function ni(e, t, n, r, i, a, o) {
	let s = e.ot, c, l, u;
	if (a.length !== 0) for (u = Array(i.length), l = 0; l < a.length; l++) {
		let e = -1;
		for (c = 0; c < i.length; c++) if (!u[c] && s[i[c]] === t[a[l]]) {
			e = c;
			break;
		}
		if (e === -1) return !1;
		u[e] = !0, a[l] = a[l] << 6 | e;
	}
	for (c = 0; c < i.length; c++) {
		let e = s[i[c]];
		if (e === void 0) return !1;
		for (l = r - 1; (l = s.indexOf(e, l + 1)) !== -1;) if (!i.includes(l)) return !1;
	}
	let d = e.ht, f = e.ln, p = d.slice(0, n), m = f.slice(0, n);
	for (let e = 0; e < o.length; e += 3) {
		let t = o[e], n = o[e + 1];
		if (t !== n) for (let r = 0; r < o[e + 2]; r++) p[n + r] = d[t + r], m[n + r] = f[t + r];
	}
	for (l = 0; l < a.length; l++) {
		let e = a[l] >> 6, t = i[a[l] & 63];
		p[e] = d[t], m[e] = f[t];
	}
	for (e.ht = p, e.ln = m, e.it = n, e.ot = t, c = 0; c < i.length; c++) u !== void 0 && u[c] || f[i[c]].dispose();
	return !0;
}
function ri(e, t, n, r, i, a, o, s, c) {
	let l = e.Xe, u = e.ot, d = e.ln, f = [], p = n;
	for (let m = n; m <= i; p++, m++) {
		let i = l ? l(t[m]) : t[m];
		for (; p <= r && (l ? l(u[p]) : u[p]) !== i;) f.push(d[p++]);
		if (p > r) return o.fill(void 0), null;
		a[m] = e.ht[p], o[m - n] = d[p], s && (s[m - n] = e.ct[p]), c && (c[m - n] = e.lt[p]);
	}
	for (; p <= r; p++) f.push(d[p]);
	return f;
}
function ii(e, t, n, r, i, a, o, s, c) {
	let l = e.ln, u = e.ct, d = e.lt, f = e.it, p = n - f, m, h;
	if (p > 0) for (l.length = n, u && (u.length = n), d && (d.length = n), m = f - 1, h = n - 1; m > i; m--, h--) l[h] = l[m], u && (u[h] = u[m]), d && (d[h] = d[m]);
	else if (p < 0) {
		for (m = i + 1, h = a + 1; m < f; m++, h++) l[h] = l[m], u && (u[h] = u[m]), d && (d[h] = d[m]);
		l.length = n, u && (u.length = n), d && (d.length = n);
	}
	for (h = r; h <= a; h++) l[h] = o[h - r], u && ai(u[h] = s[h - r], t[h]), d && I(d[h] = c[h - r], h);
	for (h = a + 1; h < n; h++) u && ai(u[h], t[h]), d && p !== 0 && I(d[h], h);
}
var ai = (e, t) => e.le === t && e.ue === v || I(e, t);
function oi() {
	this.H.Ke = x();
	let e = this.st() || [];
	e[Pr], e = Gr?.(e[R]) ?? e;
	let t = e.length;
	return L(this.H, si.bind(this, e, t)), this.ht;
}
function si(e, t) {
	let n = e.slice(0), r, i, a, o, s, c = this.ct ? this.ut ? () => (o[a] = Xn(n[i], ei), this.ft(U(o[a]), i)) : () => (o[a] = Xn(n[i], ei), s && (s[a] = Xn(i, ei)), this.ft(U(o[a]), s ? U(s[a]) : void 0)) : this.lt ? () => {
		let e = n[i];
		return s[a] = Xn(i, ei), this.ft(e, U(s[a]));
	} : () => {
		let e = n[i];
		return this.ft(e);
	};
	if (t === 0) this.it !== 0 && (this.H.dispose(!1), this.ln = [], this.ot = [], this.ht = [], this.it = 0, this.ct &&= [], this.lt &&= []), this.L && !this.ht.length && (this.ln[0]?.dispose(), this.ht[0] = L(this.ln[0] = we(), this.L));
	else if (this.it === 0) {
		let e = Array(t), l = Array(t);
		o = this.ct && Array(t), s = this.lt && Array(t);
		try {
			for (i = 0; i < t; i++) a = i, e[i] = L(l[i] = we(), c);
		} catch (e) {
			for (r = 0; r <= i; r++) l[r]?.dispose();
			throw e;
		}
		this.ln[0] && this.ln[0].dispose(), this.ht = e, this.ln = l, o && (this.ct = o), s && (this.lt = s), this.ot = n, this.it = t;
	} else {
		let e, l, u, d, f, p, m, h, g;
		for (e = 0, l = Math.min(this.it, t); e < l && (this.ot[e] === n[e] || this.ct && di(this.Xe, this.ot[e], n[e])); e++) this.ct && ai(this.ct[e], n[e]);
		for (l = this.it - 1, u = t - 1; l >= e && u >= e && (this.ot[l] === n[u] || this.ct && di(this.Xe, this.ot[l], n[u])); l--, u--);
		if (e === t && this.it === t) {
			this.ot = n;
			return;
		}
		if (t <= this.it && l - e > 64 && this.ct === void 0 && this.lt === void 0) {
			let r = e + (u - e >> 1), i = n[r], a = Math.min(l, r + 32), o = Math.max(e, r - 32);
			for (; o <= a && this.ot[o] !== i;) o++;
			if (o <= a && ti(this, n, t, e)) return;
		}
		let _ = t - this.it, ee = u - e + 1, te = Array(t), ne = Array(ee);
		o = this.ct ? Array(ee) : void 0, s = this.lt ? Array(ee) : void 0;
		let re = _ < 0 ? ri(this, n, e, l, u, te, ne, o, s) : null;
		if (re !== null) re.length !== 0 && (h = re);
		else {
			for (p = /* @__PURE__ */ new Map(), m = Array(ee), i = u; i >= e; i--) d = n[i], f = this.Xe ? this.Xe(d) : d, r = p.get(f), m[i - e] = r === void 0 ? -1 : r, p.set(f, i);
			for (r = e; r <= l; r++) d = this.ot[r], f = this.Xe ? this.Xe(d) : d, i = p.get(f), i !== void 0 && i !== -1 ? (te[i] = this.ht[r], ne[i - e] = this.ln[r], o && (o[i - e] = this.ct[r]), s && (s[i - e] = this.lt[r]), i = m[i - e], p.set(f, i)) : (h ??= []).push(this.ln[r]);
			try {
				for (i = e; i <= u; i++) ne[i - e] === void 0 && ((g ??= []).push(ne[i - e] = we()), a = i - e, te[i] = L(ne[i - e], c));
			} catch (e) {
				if (g) for (r = 0; r < g.length; r++) g[r].dispose();
				throw e;
			}
		}
		for (r = 0; r < e; r++) te[r] = this.ht[r];
		for (i = u + 1; i < t; i++) te[i] = this.ht[i - _];
		if (ii(this, n, t, e, l, u, ne, o, s), this.ht = te, this.it = t, this.ot = n, h) for (r = 0; r < h.length; r++) h[r].dispose();
	}
}
function ci(e, t, n) {
	let r = t, i = {
		H: we(),
		it: 0,
		wt: 0,
		dt: e,
		ft: r,
		ln: [],
		ht: [],
		Ot: n?.from,
		L: n?.fallback
	}, a = Rn(li.bind(i));
	return a.l &= -33, U(a);
}
function li() {
	this.H.Ke = x();
	let e = this.dt(), t = this.Ot?.() || 0;
	return L(this.H, ui.bind(this, e, t)), this.ht;
}
function ui(e, t) {
	if (e === 0) {
		this.it !== 0 && (this.H.dispose(!1), this.ln = [], this.ht = [], this.it = 0, this.wt = 0), this.L && !this.ht.length && (this.ln[0]?.dispose(), this.ht[0] = L(this.ln[0] = we(), this.L));
		return;
	}
	let n = t + e, r = this.wt + this.it, i = Math.max(t, this.wt), a = Math.min(n, r), o = Array(e), s = Array(e);
	for (let e = i; e < a; e++) s[e - t] = this.ln[e - this.wt], o[e - t] = this.ht[e - this.wt];
	try {
		for (let e = t; e < n; e++) e >= i && e < a || (o[e - t] = L(s[e - t] = we(), () => this.ft(e)));
	} catch (e) {
		for (let e = t; e < n; e++) (e < i || e >= a) && s[e - t] && s[e - t].dispose();
		throw e;
	}
	if (this.it === 0) this.ln[0]?.dispose();
	else for (let e = this.wt; e < r; e++) (e < t || e >= n) && this.ln[e - this.wt].dispose();
	this.ht = o, this.ln = s, this.wt = t, this.it = e;
}
function di(e, t, n) {
	return !e || e(t) === e(n);
}
// node_modules/@solidjs/signals/dist/prod/store/target.js
var W = Symbol(0), fi = /* @__PURE__ */ new WeakMap();
function pi(e, t) {
	(t.rr?.map ?? fi).set(e, t);
}
function mi(e) {
	return e[W] !== void 0;
}
function G(e, t) {
	let n = e[W];
	return n !== void 0 && n.rr === t ? n : (t?.map ?? fi).get(e);
}
function hi(e) {
	let t = e;
	for (; t && !t.d;) t.d = !0, t = t.u;
}
// node_modules/@solidjs/signals/dist/prod/store/hooks.js
var K = null, gi = null, _i = Symbol(0);
function vi(e, t, n, r) {
	this.v = e, this.ch = e[R] !== void 0, this.pb = null, this.n = null, this.h = null, this.k = null, this.dk = null, this.u = t, this.pk = n, this.px = null, this.d = !1, this.a = !1, this.sc = 0, this.kc = 0, this.nc = 0, this.rr = r, this.o = r !== null && r.opt === !0, this.s = !1, this.ovl = !1, this.del = null, this.wk = null;
}
function yi(e, t, n, r = t?.rr ?? null) {
	let i = new vi(e, t, n, r);
	return i.px = new Proxy(Array.isArray(e) ? [] : {}, i), pi(e, i), i;
}
function q(e, t = null, n = null, r = t?.rr ?? null) {
	if (Lr && Rr(e)) return e;
	let i = G(e, r);
	if (i !== void 0) return i.px;
	let a = e[R];
	return a?.px === e && (r === null || a.rr === r) ? e : yi(e, t, n, r).px;
}
function J(e) {
	if (typeof e != "object" || !e) return e;
	let t = e[R];
	return t !== void 0 && (t.px === e || G(e, t.rr) === t) && t.v !== void 0 ? (t.ovl && Qi(t), t.pb ?? t.v) : e;
}
var bi = function(e, t) {
	return Zn(e, t) || Ci(this.O, e, t);
};
function xi(e, t) {
	return e === t || e !== e && t !== t;
}
var Si = function(e, t) {
	return e === t;
};
function Ci(e, t, n) {
	if (typeof t != "object" || !t || typeof n != "object" || !n) return !1;
	let r = G(t, e.rr);
	return r !== void 0 && r === G(n, e.rr);
}
var wi = /* @__PURE__ */ new Set();
function Ti(e) {
	let t = e.O, n = e.Xe;
	if (n === Pr) t.k === e && (t.k = null);
	else if (n === Fr) return;
	else n === _i ? t.dk === e && (t.dk = null) : t.n?.[n] === e ? (delete t.n[n], t.nc--) : t.h?.[n] === e && delete t.h[n];
	t.rr !== null && t.nc === 0 && t.k === null && t.dk === null && (t.h === null || Reflect.ownKeys(t.h).length === 0) && t.rr.live.delete(t);
}
function Ei(e, t, n) {
	e.rr !== null && e.rr.live.add(e), hi(e), gi !== null && gi.ro(e, t, n);
}
var Di = (e) => e.ue !== v || e.l & 2048 || e.O.k?.l & 256;
rn((e) => {
	Di(e) ? wi.add(e) : Ti(e);
});
function Oi(e, t, n, r) {
	if (t.ye && t.ye(t.le, n)) return;
	Ft(t), t.ue = n;
	let i = e.k;
	if (i !== null) {
		if (i.l & 256 && Ba(e, r)) {
			let e = w(i);
			(!(i.l & 2048) || e.folded) && pt(t, T(e._parent ?? e));
		}
		i.l & 4194304 && _r(t);
	}
}
function ki(e, t, n = -1) {
	let r = e.n ??= Object.create(null), i = r[t];
	if (i === void 0) {
		let a = e.pb, o = i = Qn(La(e)[t], bi, e, t, n === -1 ? Vi(a ?? e.v, t) : n === 1);
		a !== null && !o.acc && Oi(e, o, e.del?.has(t) ? void 0 : a[t], t), r[t] = i, e.nc++, Ei(e, o, t);
	}
	return i;
}
function Ai(e, t) {
	let n = e.h ??= Object.create(null), r = n[t];
	if (r === void 0) {
		let i = r = Qn(t in La(e), Zn, e, t, !1), a = e.pb;
		a !== null && Oi(e, i, t in a && !e.del?.has(t), t), n[t] = r, Ei(e, i, t);
	}
	return r;
}
function ji(e) {
	let t = e.k;
	return t === null && (t = e.k = Qn(e.v, Si, e, Pr, !1), Ei(e, t, Pr), e.pb !== null && !pa && (t.le = da(e), t.ue = e.pb, Ft(t))), t;
}
function Mi(e, t) {
	if (e.k === null && S === null && (M === null || A.Y) && !Ni(e)) return;
	let n = ji(e);
	n.ue === v && Ft(n), n.ue = t, M !== null && _r(n), e.rr !== null && !X && Qa(e, n);
}
function Ni(e) {
	let t = e.rr?.node;
	return t != null && !X && !!(t.l & 256);
}
var Pi = (e) => {
	for (let t = 0; t < aa.length; t++) {
		let n = aa[t];
		n.k === null && n.pb !== null && pt(ji(n), e);
	}
	K?.park(e);
};
function Fi(e, t) {
	(e.l & 10240) == 10240 ? I(e, t) : (e.l & 256 && tt(w(e)), Rt(e), O());
}
var Y = Object.prototype.hasOwnProperty, Ii = Object.getPrototypeOf, Li = Object.setPrototypeOf, Ri = Object.prototype.__lookupGetter__, zi = Object.prototype.__lookupSetter__, Bi = Object.prototype.propertyIsEnumerable;
function Vi(e, t) {
	return Y.call(e, t) && (Ri.call(e, t) !== void 0 || zi.call(e, t) !== void 0);
}
function Hi(e, t) {
	if (t.sc || Gi(t), t.sc === 2) {
		let n = { ...e };
		return n[W] = t, n;
	}
	let n;
	if (!t.a && t.kc <= e.length + 1 && Ii(e) === Array.prototype) n = e.slice();
	else {
		let r = Object.getOwnPropertyDescriptors(e);
		for (let n of Reflect.ownKeys(r)) {
			let i = r[n];
			n === "length" && Array.isArray(e) || (i.configurable = !0, !i.get && !i.set ? i.writable = !0 : t.a = !0);
		}
		n = Object.defineProperties(Array.isArray(e) ? Li([], Ii(e)) : Object.create(Ii(e)), r);
	}
	return n[W] = t, n;
}
function Ui(e, t) {
	let n = Object.create(null);
	for (let t of Reflect.ownKeys(e)) n[t] = e[t];
	return Li(n, Object.prototype), n[W] = t, n;
}
function Wi(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(t, n);
	r.get || r.set || !r.enumerable || !r.writable || !r.configurable ? Object.defineProperty(e, n, r) : e[n] = r.value;
}
function Gi(e) {
	let t = e.v, n = Reflect.ownKeys(t), r = Ii(t) === Object.prototype;
	for (let i of n) {
		if (Vi(t, i)) {
			e.a = !0, r = !1;
			break;
		}
		r && !Bi.call(t, i) && (r = !1);
	}
	return e.sc = r ? 2 : 1, e.kc = n.length, !e.a;
}
var Ki = 32, qi = 1024, Ji = 16, Yi = /* @__PURE__ */ new Set(), Xi = (e) => {
	let t = Ii(e);
	return t === Object.prototype || t === Array.prototype || t === null;
};
function Zi(e, t) {
	if (e.kc > qi) return !1;
	if (e.del?.size) return !0;
	let n = e.wk;
	if (n !== null && n !== Yi && n.u === void 0 && n.size <= Ji) return !1;
	let r = e.v, i = 0;
	for (let e of Reflect.ownKeys(t)) if (!Y.call(r, e) && ++i > Ji) return !0;
	return !1;
}
function Qi(e) {
	let t = e.pb;
	if (!e.ovl) return t;
	let n = ra(e, e.sc === 2 ? Ui(e.v, e) : Hi(e.v, e), t);
	return e.pb = n, e.k?.ue === t && (e.k.ue = n), n;
}
function $i(t) {
	let n = t.pb;
	if (K !== null && t.o && X && !Na.has(t)) return t.pb = K.draft(t);
	if (n !== null && !mi(n)) {
		n = t.pb = Hi(n, t);
		let e = t.k;
		e !== null && !(e.l & 256) && (e.ue = n);
	} else if (n === null) {
		let r = t.v;
		if (pa || ua(t), !t.ch && !Array.isArray(r) && (t.sc === 0 ? Gi(t) : !t.a) && t.kc > Ki && mi(r)) n = t.pb = Object.create(r), t.ovl = !0;
		else try {
			n = t.pb = Hi(r, t);
		} catch (t) {
			if (!(t instanceof e)) throw t;
			return {};
		}
		pa || Mi(t, n);
	}
	return n;
}
function ea(e) {
	if (mi(e.v)) return;
	let t = e.v;
	if (e.v = Hi(t, e), e.ch = !1, e.u) {
		ea(e.u);
		let n = e.u.v, r = ta(e, t);
		n[r] === t && (n[r] = e.v);
	}
}
function ta(e, t) {
	let n = e.pk, r = e.u.v;
	if (r[n] === t || r[n] === e.v || !Array.isArray(r)) return n;
	let i = r.indexOf(t);
	return i === -1 ? n : (e.pk = i, i);
}
function na(e, t) {
	ea(e), ra(e, e.v, t);
}
function ra(e, t, n) {
	for (let r of Reflect.ownKeys(n)) e.sc === 2 ? t[r] = n[r] : Wi(t, n, r);
	if (e.del !== null) {
		for (let n of e.del) delete t[n];
		e.kc -= e.del.size, e.del = null;
	}
	return e.ovl = !1, t;
}
function ia(e, t, n = !0) {
	pa || ua(e);
	let r;
	e.pb === null ? r = e.v : (e.ovl && Qi(e), r = e.pb), pa ? (e.pb = null, e.k !== null && (e.k.le = t)) : (e.pb = t, Mi(e, t)), e.v = t, e.ch = t[R] !== void 0, e.ovl = !1, e.del = null, e.sc = 0, e.a = !1, e.wk = null, t[W]?.rr === e.rr ? t[W] = e : pi(t, e), K !== null && e.o && K.judge(e, t), n && r !== t && Aa(e, r, t);
}
var aa = [], oa = [], sa = [], ca = [], la = null;
function ua(e) {
	e.pb === null && (O(), la !== null && la.set(e, aa.length), aa.push(e), oa.push(e.v));
}
function da(e) {
	if (la === null) {
		la = /* @__PURE__ */ new Map();
		for (let e = 0; e < aa.length; e++) la.set(aa[e], e);
	}
	let t = la.get(e);
	return t === void 0 ? e.v : oa[t];
}
function fa() {
	if (aa.length !== 0) {
		let e = aa, t = oa;
		aa = sa, oa = ca, sa = e, ca = t, la = null;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (r.pb === null) continue;
			let i = r.k;
			i !== null && i.ue !== v ? (aa.push(r), oa.push(t[n])) : ha(r, t[n]);
		}
		e.length = 0, t.length = 0;
	}
	if (wi.size !== 0) for (let e of wi) e.o === null && !Di(e) && (wi.delete(e), Ti(e));
}
k.k = (e) => !!((e.O?.rr)?.node?.m & 1), Ve(Pi, () => {
	fa(), K?.sweep();
}), k.so = ki, k.fo = V;
var pa = !1;
function ma(e) {
	let t = pa;
	pa = !0;
	try {
		e();
	} finally {
		pa = t;
	}
}
function ha(e, t) {
	{
		let n = e.k, r = e.pb;
		if (r !== null) {
			if (r !== e.v) {
				if (e.ovl && (e.v !== t || !Zi(e, r) && n?.T?.De !== t)) na(e, r);
				else if (e.v !== t) {
					ea(e);
					let n = e.v, i = e.wk;
					if (i !== null && i !== Yi) for (let e = i; e !== void 0; e = e.u) for (let t of e) Y.call(r, t) ? Wi(n, r, t) : delete n[t];
					else {
						for (let e of Reflect.ownKeys(r)) e !== W && Wi(n, r, e);
						for (let e of Reflect.ownKeys(t)) e !== W && !Y.call(r, e) && delete n[e];
					}
				} else e.v = e.ovl ? Qi(e) : r, e.ch = e.v[R] !== void 0;
			}
			e.pb = null, e.wk = null;
		}
		if (n !== null && (n.o === null ? e.k = null : n.le = e.v), e.v !== t && e.u) {
			let n = ta(e, t);
			e.u.v[n] === t && (ea(e.u), e.u.v[n] = e.v);
		}
	}
}
var ga = !1, X = !1;
function _a() {
	return X;
}
function va(e, t, n) {
	if (e.rr === null || !X) return !1;
	if (t !== void 0) return (t.l & 262400) == 256 && w(t) !== C;
	let r = e.k;
	return r !== null && !!(r.l & 256) && w(r) !== C && Ba(e, n);
}
function ya(e) {
	let t = e.pb;
	if (t === null) return;
	if (K !== null && e.o) {
		if (X) {
			e.pb = null, e.wk = null, e.pb = K.writes(e, t);
			return;
		}
		K.pair(e, t), K.judge(e, t);
	}
	let n = e.v, r = e.n, i = e.wk, a = i === Yi || e.a === !0 || !Xi(e.ovl ? e.v : t) ? null : i;
	if (e.rr !== null && !ga && a !== null) {
		for (let t of a) if (va(e, r?.[t], t)) {
			ga = !0;
			break;
		}
	}
	if (r !== null) {
		let i = a ?? Reflect.ownKeys(r);
		for (let a of i) {
			let i = r[a];
			if (i === void 0) continue;
			let o = !1;
			if (i.acc === !0 || (o = Y.call(t, a)) && Ri.call(t, a) !== void 0) {
				i.acc = Vi(t, a);
				let e = Object.getOwnPropertyDescriptor(n, a), r = Object.getOwnPropertyDescriptor(t, a);
				if (!r || r.get || r.set) {
					(e?.get !== r?.get || e?.set !== r?.set || e?.value !== r?.value) && I(i, () => xa);
					continue;
				}
				(e?.get || e?.set || !Zn(e?.value, r.value)) && I(i, () => r.value);
				continue;
			}
			let s = o || !(e.del?.has(a) || a === "__proto__") ? t[a] : void 0;
			K !== null && e.o && K.covers(e, a, !1) ? ba(i, s) : (I(i, () => s), e.rr !== null && (X ? i.l |= te : (i.l &= ~te, Qa(e, i))));
		}
	}
	let o = e.h;
	if (o !== null) {
		let n = a ?? Reflect.ownKeys(o);
		for (let r of n) {
			let n = o[r];
			if (n !== void 0) {
				if (K !== null && e.o && K.covers(e, r, !0)) {
					ba(n, r in t && !e.del?.has(r));
					continue;
				}
				I(n, r in t && !e.del?.has(r)), e.rr !== null && !X && Qa(e, n);
			}
		}
	}
	let s = e.k;
	if (s !== null && (s.o !== null || s.l & 2048)) {
		let r;
		if (e.ovl) {
			if (r = !!e.del?.size, !r) {
				for (let e of Reflect.ownKeys(t)) if (!Y.call(n, e)) {
					r = !0;
					break;
				}
			}
		} else r = Array.isArray(t) && Array.isArray(n) ? Ca(n, t) : wa(n, t);
		r && Fi(s, t);
	}
}
function ba(e, t) {
	e.le = t, e.ue !== v && (e.ue = t);
}
var xa = Symbol();
function Sa(e, t) {
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	let n = G(e, null);
	return n !== void 0 && n === G(t, null);
}
function Ca(e, t) {
	if (e.length !== t.length) return !0;
	for (let n = 0; n < t.length; n++) {
		let r = e[n], i = t[n];
		if (!Zn(r, i) && !Sa(r, i)) return !0;
	}
	return !1;
}
function wa(e, t) {
	let n = Reflect.ownKeys(t);
	if (Reflect.ownKeys(e).length - +mi(e) != n.length - +mi(t)) return !0;
	for (let t of n) if (t !== W && !(t in e)) return !0;
	return !1;
}
function Ta(e, t) {
	let n = e.O;
	K !== null && n.o && K.covers(n, e.Xe, n.h?.[e.Xe] === e) ? ba(e, typeof t == "function" ? t() : t) : (I(e, t), S !== null && !X && e.O.rr !== null && Qa(e.O, e));
}
function Ea(e, t, n, r, i = !0) {
	if (e.acc === !0 || i && Y.call(r, t) && Ri.call(r, t) !== void 0) {
		e.acc = Vi(r, t);
		let i = Object.getOwnPropertyDescriptor(n, t), a = Object.getOwnPropertyDescriptor(r, t);
		if (!a || a.get || a.set) {
			(i?.get !== a?.get || i?.set !== a?.set || i?.value !== a?.value) && Ta(e, () => xa);
			return;
		}
		let o = i?.value, s = a?.value;
		(i?.get || i?.set || !Zn(o, s) && !Sa(o, s)) && Ta(e, typeof s == "function" ? () => s : s);
	} else {
		let i = n[t], a = r[t];
		(n[R] || !Zn(i, a) && !Sa(i, a)) && Ta(e, typeof a == "function" ? () => a : a);
	}
}
function Da(e) {
	return e.acc === !0;
}
function Oa(e, t, n, r, i, a) {
	e.acc === !0 ? Ea(e, t, i, a, !1) : !Zn(n, r) && !Sa(n, r) && Ta(e, typeof r == "function" ? () => r : r);
}
function ka(e, t, n) {
	let r = e.h, i = t[R];
	if (r !== null) for (let e of Reflect.ownKeys(r)) (i || e in t != e in n) && Ta(r[e], e in n);
	let a = e.k;
	a !== null && (a.o !== null || a.l & 2048) && (i || (Array.isArray(n) && Array.isArray(t) ? Ca(t, n) : wa(t, n))) && Fi(a, n);
}
function Aa(e, t, n) {
	let r = e.n;
	if (r !== null) for (let e of Reflect.ownKeys(r)) Ea(r[e], e, t, n);
	ka(e, t, n);
}
var ja = 0, Ma = null, Na = /* @__PURE__ */ new Set();
function Pa(e) {
	if (e.rr !== null) return e.rr;
	let t = e;
	for (; t.u !== null;) t = t.u;
	return t;
}
function Z(e) {
	return Ma !== null && Ma.has(Pa(e));
}
function Fa(e, t, n) {
	return typeof n == "object" && n && n[R] !== void 0 ? Ia(e, q(n, e, t)) : n;
}
function Ia(e, t) {
	if (Ma !== null && Z(e)) {
		let e = t?.[R];
		e?.v !== void 0 && Ma.add(Pa(e));
	}
	return t;
}
function La(e) {
	let t = e.k;
	return t === null ? e.pb === null ? e.v : da(e) : t.ue === v ? e.v : t.le;
}
function Ra() {
	let e = M;
	return e === null ? null : (e.Qe && (e = e.Ke ?? null), e === null || e.l & 16 ? null : e);
}
function za(e, t, n = !1) {
	if (K !== null && X && e.o && !Na.has(e) && Z(e)) {
		let t = $i(e);
		return Na.add(e), t;
	}
	let r = e.pb;
	if (r === null) return e.v;
	if (Z(e) || H) {
		if (H && !X) {
			let n = t === void 0 ? void 0 : e.n?.[t];
			if (n !== void 0) (n.l & 2304) == 256 && $e(w(n));
			else {
				let n = e.k;
				n !== null && (n.l & 2304) == 256 && (t === void 0 || Ba(e, t)) && $e(w(n));
			}
		}
		return r;
	}
	let i = e.k;
	if (t !== void 0) {
		let n = e.n?.[t];
		if (n?.l & 2048 && i?.T?.Re !== (n.T.Re || 0)) return La(e);
	}
	let a = i !== null && !!(i.l & 256);
	if (a && t !== void 0 && !Ba(e, t, n)) return r;
	let o = Ra();
	if (o === null) return b() !== null || Ga(e) ? r : $n === null || !a && t !== void 0 && !Ka(e, t, n) ? a ? i.le : e.v : i === null ? La(e) : F(i);
	if (!a) {
		if (o.R & 16384 && !(o.l & 32784)) return r;
		if (t !== void 0 && !Ka(e, t, n)) return La(e);
		if (i === null) return o.l & 32768 && gr(o) ? La(e) : (hr(o), r);
	}
	return P(() => F(i));
}
function Ba(e, t, n = !0) {
	return qa(e, e.k.le, e.k.ue, t, n) && !Wa(e, t);
}
var Va = /* @__PURE__ */ new WeakMap();
function Ha(e) {
	let t = Va.get(e);
	return t === void 0 && Va.set(e, t = new Set(Object.values(e))), t;
}
function Ua(e, t, n) {
	return typeof e == "object" && !!e && typeof t == "object" && !!t && (n === null || xi(n(e), n(t)));
}
function Wa(e, t) {
	let n = e.k, r = n.le, i = r[t], a = n.ue[t], o = Array.isArray(r) ? e.rr?.key : null;
	if (e.s || o === void 0 || !Ua(i, a, o) || !V(i) || !V(a) || Array.isArray(i) !== Array.isArray(a) || G(i, e.rr) !== void 0 || G(a, e.rr) !== void 0 || Ha(r).has(a) || Ha(n.ue).has(i)) return !1;
	let s = q(i, e, t)[R];
	return s?.v === i && (ia(s, a, !1), pt(ji(s), w(n)), !0);
}
function Ga(e) {
	return e.rr !== null && M === null && !(e.k?.l & 256);
}
function Ka(e, t, n = !0) {
	return qa(e, La(e), e.pb, t, n);
}
function qa(e, t, n, r, i) {
	if (e.ch || n[R] !== void 0 || Ii(n) !== Ii(t) || !Xi(t)) return !0;
	if (e.del?.has(r)) return r in t;
	let a = Y.call(n, r) || e.ovl && Y.call(e.v, r);
	if (a !== Y.call(t, r)) return !0;
	if (!a) return !1;
	if ((i || e.a) && (Vi(t, r) || Vi(n, r) || Bi.call(t, r) !== Bi.call(n, r))) return !0;
	let o = n[r], s = t[r];
	return !Zn(s, o) && !Ci(e, s, o);
}
function Ja(e, t, n) {
	let r;
	return e.ue !== v && !(e.l & 256) && n.rr !== null && (M === null || n.rr.node?.m & 4) ? (M !== null && j && pn(e, M), r = e.ue) : r = F(e), r === xa ? t : r;
}
function Ya(e, t, n, r, i, a = -1) {
	let o = e.ch && r === e.v, s = n;
	if (!Z(e) && !H && (i === void 0 && b() !== null && (i = ki(e, t, a)), i !== void 0)) {
		let t = Ja(i, n, e);
		o ? i.le = n : s = t;
	}
	if (e.s) return Fa(e, t, s);
	if (e.ch && !o && typeof s == "object" && s && s[R]?.px !== s && (s = $a(e, t, s)), i !== void 0) {
		if (i.pxv === s && s !== void 0) return Ia(e, i.px);
		if (!V(s)) return s;
		let n = q(s, e, t);
		return i.px = n, i.pxv = s, Ia(e, n);
	}
	return V(s) ? Ia(e, q(s, e, t)) : s;
}
function Xa(e, t) {
	for (let n = t.o; n !== null; n = n.t) if (n.u === e) return !0;
	return !1;
}
function Za(e) {
	let t = e.rr.node;
	if (!(t === null || H || Z(e))) {
		if (t.m & 3 || t.l & 2097152) {
			if ($n === null && t.m & 1 && K?.stands(e)) return;
			let n = M;
			if (n !== null && n.i === 1 && t.m & 1 && t.l & 256 && C !== w(t) && !Xa(n, t)) return;
			n?.C !== void 0 && t.l & 2097152 && pn(t, n), F(t);
		} else {
			let e = M;
			e?.Qe && (e = e.Ke), e && dr(t, e), P(() => F(t));
		}
	}
}
function Qa(e, t, n = S) {
	let r = e.rr?.node;
	r != null && r.l & 256 && t.ue !== v && !(t.l & 2304) && (pt(t, w(r)), t.T.Ve = r.T.Ve);
}
function $a(e, t, n) {
	let r = e.v[R];
	if (r.ch) {
		let e = $a(r, t, n);
		return e === n ? n : q(e, r, t);
	}
	let i = G(n, r.rr);
	return i === void 0 ? (r.v[t] === n || r.pb?.[t] === n) && V(n) ? q(n, r, t) : n : i.px;
}
function eo(e) {
	if (!Z(e) && !H && b() !== null) {
		let t = F(ji(e));
		if (K !== null && e.o) {
			let t = K.frame(e);
			if (t !== v) return t;
		}
		return t;
	}
	let t = za(e);
	return to(e) ? K.view(e, t) : t;
}
function to(e) {
	return K !== null && e.o && !Z(e) && !H;
}
var no = /* @__PURE__ */ new Set([
	"__proto__",
	"prototype",
	"constructor"
]);
function ro(e, t) {
	let n = e.wk;
	Na.has(e) || (Na.add(e), n !== null && n !== Yi && (n = /* @__PURE__ */ new Set(), n.u = e.wk, e.wk = n)), n !== Yi && (e.wk ??= /* @__PURE__ */ new Set()).add(t);
}
vi.prototype = {
	get(e, t, n) {
		let r = this;
		if (typeof t != "string") {
			if (t === R) return r;
			if (t === z) return n;
			if (t === W || t === B) return;
			if (t === se) return r.rr?.node ?? void 0;
			if (t === Pr) {
				if (r.rr !== null && Za(r), !Z(r) && b() !== null) {
					F(ji(r));
					let e = za(r);
					e[R] !== void 0 && e[Pr];
				}
				return;
			}
		}
		if ($n !== null && gi !== null && b() === null && gi.io(r, t), r.rr !== null && Za(r), K !== null && r.o && !H) {
			if (Z(r)) K.drafted(r, t);
			else {
				let e = K.read(r, t);
				if (e !== v) return e;
			}
		}
		let i = r.n?.[t];
		if (Ma === null && !H) {
			let e = i;
			if (e !== void 0 && e.acc !== !0 && !r.ch) {
				let n = Ja(e, void 0, r);
				if (typeof n != "object" || !n) return n;
				if (r.s) return Fa(r, t, n);
				if (e.pxv === n) return e.px;
				if (V(n)) {
					let i = q(n, r, t);
					return e.px = i, e.pxv = n, i;
				}
				return n;
			}
		}
		let a = za(r, t);
		if (a === r.pb && r.del?.has(t)) {
			!Z(r) && b() !== null && F(ki(r, t));
			return;
		}
		let o = -1;
		{
			let e;
			if (i === void 0 ? !Z(r) && b() !== null ? (e = Vi(a, t), a === (r.pb ?? r.v) && (o = +!!e)) : e = !1 : e = i.acc === !0, e) {
				!Z(r) && b() !== null && F(i ?? ki(r, t, o));
				let e = Reflect.get(a, t, n);
				return r.s ? Fa(r, t, e) : V(e) ? Ia(r, q(e, r, t)) : e;
			}
		}
		let s = r.ovl && a === r.pb;
		if ((t === "constructor" ? H || Z(r) : t === "__proto__" || t === "prototype") && !Y.call(a, t) && !(s && Y.call(r.v, t))) return;
		let c = a[t];
		if (c === void 0 && !Y.call(a, t) && !(s && Y.call(r.v, t))) {
			if (c = Reflect.get(a, t, n), typeof c == "function") return c;
			if (r.ch && a === r.v) return Ya(r, t, c, a, i, o);
			if (c === void 0 && !Z(r)) {
				b() !== null && ki(r, t, o);
				let e = r.n?.[t];
				if (e) {
					let n = Ja(e, void 0, r);
					return r.s ? Fa(r, t, n) : V(n) ? Ia(r, q(n, r, t)) : n;
				}
			}
			return r.s ? Fa(r, t, c) : V(c) ? Ia(r, q(c, r, t)) : c;
		}
		return typeof c == "function" && !Y.call(a, t) && !(s && Y.call(r.v, t)) ? c : Ya(r, t, c, a, i, o);
	},
	has(e, t) {
		let n = this;
		if (t === R || t === z || t === Pr) return !0;
		if (t === W || t === B) return !1;
		if ($n !== null && gi !== null && b() === null && gi.io(n, t), n.rr !== null && Za(n), K !== null && n.o && !H && Z(n) && K.drafted(n, t, !0), to(n)) {
			let e = K.has(n, t);
			if (e !== void 0) return e;
		}
		let r = za(n, t);
		if (!Z(n) && !H && b() !== null) {
			let e = Ai(n, t), i = F(e);
			if (!n.ch || r !== n.v) return !!i;
			let a = t in r;
			return e.le = a, a;
		}
		return t in r && !(r === n.pb && n.del?.has(t));
	},
	ownKeys() {
		let e = this;
		return $n !== null && gi !== null && b() === null && gi.io(e, void 0), e.rr !== null && Za(e), K !== null && e.o && !H && Z(e) && K.drafted(e, void 0, !0), so(e, eo(e));
	},
	getOwnPropertyDescriptor(e, t) {
		let n = this;
		if (t === W || t === B) return;
		let r = b();
		$n !== null && gi !== null && r === null && gi.io(n, t), n.rr !== null && Za(n);
		let i = r !== null && !Z(n) && !H, a = i && io(n, r);
		if (!a && to(n)) {
			let r = K.descriptor(n, t, Array.isArray(e));
			if (r !== void 0) return r === null ? void 0 : r;
		}
		let o;
		if (a) o = eo(n);
		else if (i) {
			let e = F(Ai(n, t));
			if (o = za(n, t, !0), !e && (!n.ch || !(t in o))) return;
		} else o = za(n, t, !0);
		let s;
		if (s ??= co(n, o, t), s !== void 0) return t === "length" && Array.isArray(e) || (s.configurable = !0), s;
	},
	set(e, t, n) {
		let r = this, i = Z(r);
		if (!i && !H || t === "__proto__") return !0;
		let a = r.s || r.rr && n?.[R]?.rr !== r.rr ? n : J(n), o = $i(r);
		X && r.k?.l & 256 && wi.add(ki(r, t)), Array.isArray(o) ? (ro(r, t), t === "length" ? r.wk = Yi : ro(r, "length")) : (ro(r, t), t in o || r.kc++);
		let s = no.has(t);
		return s || r.ovl && r.sc !== 2 && !Y.call(o, t) ? Object.defineProperty(o, t, {
			value: a,
			writable: !0,
			enumerable: !0,
			configurable: !0
		}) : o[t] = a, r.del?.delete(t), s || (r.s && typeof a == "object" && a && zr(a), i || ya(r)), !0;
	},
	defineProperty(e, t, n) {
		let r = this, i = Z(r);
		if (!i && !H || t === "__proto__") return !0;
		(n.get || n.set) && (r.a = !0), "value" in n && (n = {
			...n,
			value: J(n.value)
		});
		let a = $i(r);
		return (r.a || !(n.enumerable && n.writable && n.configurable)) && (r.sc = 1), ro(r, t), Object.defineProperty(a, t, n), r.del?.delete(t), i || ya(r), !0;
	},
	deleteProperty(e, t) {
		let n = this, r = Z(n);
		if (!r && !H) return !0;
		let i = $i(n);
		ro(n, t);
		let a = n.ovl && Y.call(n.v, t);
		return Y.call(i, t) && (delete i[t], a || n.kc--), a && (n.del ??= /* @__PURE__ */ new Set()).add(t), r || ya(n), !0;
	},
	getPrototypeOf() {
		return Ii(this.v);
	},
	preventExtensions: () => !1,
	setPrototypeOf: () => !1
};
function io(e, t) {
	let n = e.k;
	if (n === null) return !1;
	let r = n.Ze;
	return r !== null && r.u === t && (!(t.R & 4) || r.Ne === t.de);
}
function ao(e, t, n = !0) {
	vr !== null && vr(e);
	let r = e[R], i = Ma;
	Ma = /* @__PURE__ */ new Set(), Ma.add(Pa(r));
	let a = X;
	X = n, ja === 0 && Na.size && Na.clear(), ja++;
	let o;
	try {
		o = t(e), K !== null && n && r.o && !H && o !== void 0 && o !== e && V(o) && (K.reconcile(e, J(o), r.rr?.key ?? null), o = void 0);
	} finally {
		if (ja--, Ma = i, ja === 0 && Na.size) {
			let e = [...Na];
			Na.clear();
			for (let t of e) ya(t);
			if (pa) for (let t of e) t.pb !== null && ha(t, t.v);
		}
		X = a;
	}
	if (o !== void 0 && o !== e && V(o) && ia(r, J(o)), n && ga) {
		ga = !1;
		let e = r.rr.node;
		e.R & 2 || (e.R = e.R & -2 | 2, Jt(e, E), O());
	}
}
function oo(e, t) {
	let n = t?.shallow === !0, r = q(e);
	return Sr !== null && Sr(r[R]), n && (r[R].s = !0, Br(e)), [r, (e) => ao(r, e)];
}
Kr((e) => {
	if (e?.s && !(e.ch || e.a || Ma || H || e.rr?.opt)) return e.rr && Za(e), za(e);
});
function so(e, t) {
	let n;
	if (e.ovl && t === e.pb) {
		n = Reflect.ownKeys(e.v);
		let r = e.del;
		r?.size && (n = n.filter((e) => !r.has(e)));
		for (let r of Reflect.ownKeys(t)) Y.call(e.v, r) || n.push(r);
	} else n = Reflect.ownKeys(t);
	for (let e = n.length - 1; e >= 0 && typeof n[e] == "symbol"; e--) if (n[e] === W) {
		n.splice(e, 1);
		break;
	}
	return n;
}
function co(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(t, n);
	if (e.ovl && t === e.pb) {
		if (e.del?.has(n)) return;
		r === void 0 && (r = Object.getOwnPropertyDescriptor(e.v, n));
	}
	return r;
}
function lo(e) {
	let t = e?.[R];
	return fo(e, /* @__PURE__ */ new Map(), t?.rr ?? null);
}
function uo(e) {
	let t = e.v, n = e.pb;
	if (n !== null) {
		let r = e.k;
		Z(e) || H || r === null || !(r.l & 256) ? t = n : Ra() !== null && (t = P(() => F(r))), t === n && (t = Qi(e));
	}
	return to(e) ? K.view(e, t) : t;
}
function fo(e, t, n) {
	if (typeof e != "object" || !e) return e;
	let r = e;
	for (let e = !0;; e = !1) {
		let t = r?.[R]?.v !== void 0, i = t ? r[R] : void 0;
		if (i === void 0 && n !== null && (i = G(r, n)), i === void 0 && (i = G(r, null)), i === void 0) break;
		if (e && !t && n !== null && i.rr !== n) {
			let e = n.map.get(i.px);
			e !== void 0 && (i = e);
		}
		i.rr !== null && (n = i.rr);
		let a = uo(i);
		if (a === r) break;
		r = a;
	}
	if (!V(r)) return r;
	let i = t.get(r);
	return i === void 0 ? po(r, t, n, null, null) : i;
}
function po(e, t, n, r, i) {
	if (mi(e)) {
		let a = Array.isArray(e), o = a ? [] : Object.create(Ii(e));
		t.set(e, o);
		for (let s of Reflect.ownKeys(e)) {
			if (a && s === "length" || s === W) continue;
			let c = Object.getOwnPropertyDescriptor(e, s), l = c.value, u = typeof l == "object" && !!l;
			if (typeof s == "symbol" && !c.enumerable) {
				i && u && i(r, l, s, !0);
				continue;
			}
			if (c.get || c.set) {
				r && (r.a = !0), Object.defineProperty(o, s, c);
				continue;
			}
			let d = u ? i ? i(r, l, s) : fo(l, t, n) : l;
			c.enumerable && c.writable && c.configurable ? o[s] = d : Object.defineProperty(o, s, {
				...c,
				value: d
			});
		}
		return a && o.length !== e.length && (o.length = e.length), o;
	}
	t.set(e, e);
	let a = null;
	for (let o of Reflect.ownKeys(e)) {
		let s = Object.getOwnPropertyDescriptor(e, o);
		if (!s) continue;
		if (s.get || s.set) {
			r && (r.a = !0);
			continue;
		}
		let c = s.value;
		if (typeof c != "object" || !c) continue;
		let l = i ? i(r, c, o) : fo(c, t, n);
		l !== c && (a === null && (a = Array.isArray(e) ? [...e] : Object.create(Ii(e), Object.getOwnPropertyDescriptors(e)), t.set(e, a)), a[o] = l);
	}
	return a ?? e;
}
// node_modules/@solidjs/signals/dist/prod/store/reconcile.js
function mo(e, t, n, r = !1) {
	if (t == null) throw Error("");
	let i = t[R];
	if (i?.px !== t) throw Error("");
	let a = n === null ? null : typeof n == "string" ? (e) => e?.[n] : n;
	if (K !== null && i.o && _a()) {
		K.reconcile(t, J(e), a);
		return;
	}
	if (r && e !== t && e?.[R] !== void 0) {
		if ((i.pb ?? i.v) === e) return;
		ia(i, e);
		return;
	}
	let o = J(e);
	if (a) {
		let e = i.pb ?? i.v, t = a(e);
		if (t !== void 0 && !xi(a(o), t)) {
			if (!r) throw Error("");
			mi(e) ? delete e[W] : (i.rr?.map ?? fi).delete(e), ia(i, o);
			return;
		}
	}
	ho(i, o, a, r);
}
function ho(e, t, n, r = !1) {
	let i = e.ovl ? Qi(e) : e.pb ?? e.v;
	if (t === i && !mi(i)) return;
	let a = K !== null && e.o ? (K.pair(e, t, !0), K.view(e, i)) : i, o = Array.isArray(t), s = e.s === !0;
	if (ia(e, t, !1), s && Br(t), e.dk, Array.isArray(a) !== o || i[R]) {
		Aa(e, i, t);
		return;
	}
	if (o) {
		let o = e.n, c = 0;
		if (n && !s) {
			let s = a.length, l = t.length, u = 0;
			for (let d = Math.min(s, l); u < d; u++) {
				let s = t[u], l = a[u];
				if (l !== s && !Ua(l, s, n)) break;
				if (typeof s == "object" && s && (l !== s || mi(s)) && _o(J(l), s, n, r, e, u), o !== null) {
					let e = o[u];
					e !== void 0 && (c++, Oa(e, u, i[u], s, i, t));
				}
			}
			let d = u, f = null;
			for (; u < t.length; u++) {
				let s = t[u];
				if (typeof s == "object" && s) {
					let t = n(s), i;
					if (t !== void 0) {
						if (f === null) {
							f = /* @__PURE__ */ new Map();
							for (let e = d; e < a.length; e++) {
								let t = J(a[e]);
								if (typeof t == "object" && t) {
									let r = n(t);
									if (r === void 0) continue;
									let i = f.get(r);
									i === void 0 ? f.set(r, e) : Array.isArray(i) ? i.push(e) : f.set(r, [i, e]);
								}
							}
						}
						let e = f.get(t);
						e === void 0 ? i = void 0 : Array.isArray(e) ? (i = J(a[e.shift()]), e.length === 1 && f.set(t, e[0])) : (i = J(a[e]), f.delete(t));
					} else i = J(a[u]);
					_o(i, s, n, r, e, u);
				}
				if (o !== null) {
					let e = o[u];
					e !== void 0 && (c++, Ea(e, u, i, t, !1));
				}
			}
		} else {
			let l = Math.min(a.length, t.length), u = t.length;
			for (let d = 0; d < u; d++) {
				let u = t[d];
				if (!s && d < l && typeof u == "object" && u && _o(J(a[d]), u, n, r, e, d), o !== null) {
					let e = o[d];
					e !== void 0 && (c++, Ea(e, d, i, t, !1));
				}
			}
		}
		if (o !== null && c < e.nc) for (let e of Reflect.ownKeys(o)) {
			let n = typeof e == "string" ? +e : NaN;
			n >= 0 && n < t.length || Ea(o[e], e, i, t, !1);
		}
		ka(e, i, t);
		return;
	}
	let c = e.n, l = 0;
	for (let o in t) {
		let u = t[o], d = i[o], f = typeof u == "object" && !!u;
		if (d === u && (!f || !mi(u)) && (c === null || c[o] === void 0 || !Da(c[o]))) c?.[o] !== void 0 && l++;
		else if (f && !s && _o(J(a[o]), u, n, r, e, o), c !== null) {
			let e = c[o];
			e !== void 0 && (l++, Oa(e, o, d, u, i, t));
		}
	}
	let u = Object.getOwnPropertySymbols(t);
	for (let a = 0; a < u.length; a++) {
		let o = u[a];
		if (o === W) continue;
		let d = t[o];
		if (!s && typeof d == "object" && d && _o(J(i[o]), d, n, r, e, o), c !== null) {
			let e = c[o];
			e !== void 0 && (l++, Oa(e, o, i[o], d, i, t));
		}
	}
	if (c !== null && l < e.nc) for (let e of Reflect.ownKeys(c)) go.call(t, e) || Ea(c[e], e, i, e === "__proto__" ? Object.create(null) : t, !1);
	ka(e, i, t);
}
var go = Object.prototype.hasOwnProperty;
function _o(e, t, n, r, i, a) {
	if (typeof e != "object" || !e) return;
	let o = i.rr;
	t = J(t);
	let s = G(e, o), c = G(t, o);
	if (s !== void 0 && s.pk !== a && (s.pk != a && i.v[s.pk] === s.v ? s = void 0 : s.u === i && (s.pk = a)), c !== void 0 && c !== s) {
		if (c.v === t) {
			c.u === i && (c.pk = a);
			return;
		}
		(o?.map ?? fi).delete(t);
	}
	if (s !== void 0 && V(t) && !(Lr && Rr(t)) && Array.isArray(e) === Array.isArray(t)) {
		if (typeof a != "number" && n) {
			let r = n(e), i = n(t);
			if (r !== void 0 && i !== void 0 && !xi(r, i)) return;
		}
		(r || n === null || s.d) && ho(s, t, n, r);
	}
}
// node_modules/@solidjs/signals/dist/prod/store/projection.js
function vo(e, t, n, r, i, a) {
	let o = (e) => {
		if (!t()) return !0;
		Wr(!0);
		let r = Ct;
		a !== void 0 && wt(a());
		try {
			n ? n(e) : e();
		} finally {
			Wr(!1), wt(r);
		}
		return i && i(), !0;
	}, s = (e) => {
		Wr(!0);
		try {
			return e();
		} finally {
			Wr(!1);
		}
	}, c = new Proxy(Array.isArray(e) ? [] : {}, {
		get(o, c) {
			let l = s(() => e[c]);
			return !r && typeof l == "object" && l && c !== R ? vo(l, t, n, !1, i, a) : l;
		},
		has: (t, n) => s(() => n in e),
		set: (t, n, r) => o(() => {
			e[n] = r;
		}),
		deleteProperty: (t, n) => o(() => {
			delete e[n];
		}),
		ownKeys: () => s(() => Reflect.ownKeys(e)),
		getPrototypeOf: () => Ii(e),
		getOwnPropertyDescriptor(t, n) {
			let r = s(() => Reflect.getOwnPropertyDescriptor(e, n));
			return r && (r.configurable = !0), r;
		},
		defineProperty: (t, n, r) => o(() => {
			Reflect.defineProperty(e, n, r);
		})
	}), l = e[R];
	return l !== void 0 && pi(c, l), c;
}
function yo(e, t) {
	return t ? Array.isArray(e) ? e.slice() : { ...e } : JSON.parse(JSON.stringify(e));
}
function bo(t) {
	let n = t.node, r = new e(n);
	t.Tt = !0;
	let i = K?.ask(t);
	wo(t, (e) => {
		e.o === null || i?.(e) || (mn(e, n), Pn(e, 1, r));
	});
}
function xo(e, t) {
	wo(e, (e) => {
		e.o !== null && xn(e, (e) => {
			e.m & 2 && e.T.U === t || Kt(e);
		});
	}), O();
}
function So(e) {
	if (!e.Tt) return;
	e.Tt = !1;
	let t = e.node;
	wo(e, (e) => {
		e.o !== null && Dn(e, t);
	}), Rt(t);
}
function Co(e, t) {
	e & 1 ? bo(this) : e ? e & 2 && xo(this, t) : So(this);
}
function wo(e, t) {
	for (let n of e.live) {
		let e = n.n;
		if (e !== null) for (let n of Reflect.ownKeys(e)) t(e[n]);
		let r = n.h;
		if (r !== null) for (let e of Reflect.ownKeys(r)) t(r[e]);
		n.k !== null && t(n.k), n.dk !== null && t(n.dk);
	}
}
function To(t, n, r, i, a) {
	let o = x(), s = t[R], c = s.rr, l = c.run = (c.run || 0) + 1, u, d = o.Ie ? yo(s.v, s.s) : null, f = () => Ct || (o.T !== null && o.T.Ee !== null ? o.T.ce : 0), p = vo(t, () => c.run === l && !Se(o), a, s.s, () => {
		!(o.m & 1) && !o.Ie && O();
	}, f), m = l === 1, h = () => ao(p, (e) => {
		u = n(d ?? e);
		let a = (n, a = 1) => {
			if (d && (n === void 0 || n === d) && (n = yo(d, s.s)), n !== e && n !== void 0) {
				let e = () => {
					let e = Ct;
					wt(f());
					try {
						ao(t, (e) => mo(n, e, r, !0), !1);
					} finally {
						wt(e);
					}
				};
				i ? i(e, n) : e();
			}
			m && o.m & 4 || So(c), a && Rt(o);
		}, l = An(o, u, a, (e, t) => {
			m && o.m & 4 || (t ? bo(c) : xo(c, e));
		});
		o.Ie || a(l, o.m & 3);
	}, !1);
	try {
		m ? ma(h) : h();
	} catch (t) {
		throw m || (t instanceof e ? bo(c) : xo(c, t)), t;
	}
	return o.m & 1 && o.T.Ee !== null && !o.Ie && !m && bo(c), o;
}
function Eo(e, t, n, r) {
	t ||= {};
	let i = n?.key === void 0 ? "id" : n.key, a = {
		map: /* @__PURE__ */ new WeakMap(),
		node: null,
		live: /* @__PURE__ */ new Set(),
		st: Co,
		It: !!n?.shallow,
		opt: r,
		key: typeof i == "function" ? i : i === null ? null : (e) => V(e) ? e[i] : void 0
	}, o = q(t, null, null, a);
	a.It && (o[R].s = !0, Br(t));
	let s;
	if (n?.seedLoadingValue && (s = { loadingValue: void 0 }), e) {
		let t = Rn(() => {
			a.node ||= x(), To(o, e, i);
		}, s);
		t.l &= -33, a.node = t, t.rr = a;
	}
	return o;
}
function Do(e, t, n) {
	let r = Eo(e, t, n);
	return [r, (e) => ao(r, e)];
}
// node_modules/@solidjs/signals/dist/prod/store/index.js
function Oo(e, t, n) {
	return typeof e == "function" ? Do(e, t, n) : oo(e, t);
}
function ko(e) {
	return lo(e);
}
// node_modules/@solidjs/signals/dist/prod/flatten.js
function Ao(e, t) {
	if (typeof e == "function" && !e.length) {
		if (t?.doNotUnwrap) return e;
		do
			e = e();
		while (typeof e == "function" && !e.length);
	}
	if (!t?.skipNonRendered || e != null && e !== !0 && e !== !1 && e !== "") {
		if (Array.isArray(e)) {
			let n = [];
			return jo(e, n, t) ? () => {
				let e = [];
				return jo(n, e, {
					...t,
					doNotUnwrap: !1
				}), e;
			} : n;
		}
		return e;
	}
}
function jo(t, n = [], r) {
	let i = null, a = !1;
	for (let o = 0; o < t.length; o++) try {
		let e = t[o];
		if (typeof e == "function" && !e.length) {
			if (r?.doNotUnwrap) {
				n.push(e), a = !0;
				continue;
			}
			do
				e = e();
			while (typeof e == "function" && !e.length);
		}
		Array.isArray(e) ? a = jo(e, n, r) || a : r?.skipNonRendered && (e == null || e === !0 || e === !1 || e === "") || n.push(e);
	} catch (t) {
		if (!(t instanceof e)) throw t;
		i = t;
	}
	if (i) throw i;
	return a;
}
// node_modules/@solidjs/signals/dist/prod/boundaries.js
var Mo = Symbol(""), No = Symbol(""), Po = null, Fo = /* @__PURE__ */ new Set(), Io = (e) => e.A[Mo], Lo = (e) => !!e && (e.i === 2 && e.L || Lo(e._parent)), Ro = (e) => e.i === 2 || !e.D || e.h || Lo(e._parent), zo = (e) => !!e && (e.i & 1 ? Ro(e) : zo(e._parent)), Bo = (e, t) => e.i | 1 | (Lo(e._parent) && t.A?.[Mo] === e ? 2 : 0);
function Vo(e, t, n = t) {
	e.F.set(t, n), Fo.add(e);
}
function Ho(e, t, r, i = t) {
	if (e.i === 2) {
		r ??= t.T?.U, i = r?.source ?? t, i.R & 64 && (i = t);
		let a = n(r);
		I(e.U, a), Nr(a, e.H, i);
	} else e.D = !1;
	Vo(e, t, i), e.h && Uo(e), e.L || Wo(e);
}
function Uo(e) {
	e.D = !1, e.P = e.B;
	let t = e.j;
	!e.P && t.l & 256 && w(t) !== C && _t(t);
}
function Wo(e) {
	e.j !== null && !(e.j.R & 96) && (Kt(e.j), O());
}
function Go(e, t, n) {
	if (t === 0) {
		if (Fo.size) for (let t = Io(e); t; t = t._parent) !(t.F.get(e)?.m & Bo(t, e)) && t.F.delete(e) && !Qo(t, 0) && t.L && Wo(t);
		return !1;
	}
	for (let r = Io(e); r; r = r._parent) if (!(r.i & t)) r.L && r.i > t && Vo(r, e);
	else {
		if (Ro(r)) return Ho(r, e, n), !r.h || 2;
		Vo(r, e);
	}
	return !1;
}
function Ko(e) {
	for (let t = Io(e); t; t = t._parent) if (t.i & 1 && Ro(t)) return t.h;
}
function qo(e, t) {
	for (let t = Io(e); t; t = t._parent) if (t.L) return t;
	let n, r = e.o;
	if (t || e.l & 16384) for (t ||= /* @__PURE__ */ new Set(), n = e.i != 1; r && (n = t.size == t.add(r.u).size || qo(r.u, t));) r = r.t;
	return n;
}
function Jo(e) {
	let t = qo(e);
	return t !== void 0 && ((t.M ??= /* @__PURE__ */ new Set()).add(e), !0);
}
function Yo(e) {
	if (e.M !== null) {
		for (let t of e.M) {
			let e = t.i;
			A.enqueue(e === 3 ? 2 : e, e === 3 ? t.Z : t.W ??= k.q.bind(null, t));
		}
		e.M = null;
	}
}
function Xo(e, t, n) {
	if (!(n.m & 3 || t.m & 2)) {
		for (let n = Io(t); n && n !== e; n = n._parent) if (n.i & 1 && Ro(n)) return !(n.j.l & 256);
	}
	return !1;
}
function Zo(e, t, n) {
	for (let r = e.C, i; r; r = r.G) if ((i = r.S) === t || (n ||= /* @__PURE__ */ new Set()).size < n.add(i).size && Zo(i, t, n)) return 1;
}
function Qo(e, t) {
	let n = e.i | 1;
	for (let [r, i] of e.F) {
		if (!((r.R | i.R) & 64)) {
			let a = Bo(e, r);
			if ((r.m & a || i.m & a && Zo(r, i)) && !(n & 2 && Xo(e, r, i)) || n & 2 && i.l & 2097152 || r.l & 32768 && r.R & 8) {
				if (t === 0) break;
				continue;
			}
			if ((i !== e.K || e.h) && (i.l & 2304) == 256) {
				if (!t || !e.D) continue;
				tt(w(i));
			}
		}
		e.F.delete(r);
	}
	return e.F.size;
}
function $o() {
	for (let e of Fo) {
		let t = e.j.R;
		if (t & 64) {
			Fo.delete(e);
			continue;
		}
		if (t & 32) continue;
		if (!e.D) {
			for (let [t] of e.F) for (let n of t.m & 1 ? t.T?.se || [] : [t]) if (!(n.l & 256)) for (let r = n.C; r; r = r.G) {
				let i = r.S;
				i.l & 256 && (n === t || !w(i).tt) && Vo(e, i);
			}
		}
		Qo(e);
		let n = e.j;
		e.i & 1 && !e.D && n.l & 256 && [...e.F].every(([, e]) => !(e.m & 1) && e.l & 256 && w(e) === w(n)) && (e.F.clear(), e.D = !0), e.h = !1, e.F.size === 0 && (Fo.delete(e), e.L && Wo(e));
	}
}
function es(e) {
	if (!e.D) {
		e.L && e.P === null && e.B === null && S !== null && (e.B = S, Uo(e), Wo(e));
		return;
	}
	e.h = !0, e.j.l &= ~ae;
	let t = S;
	t === null && A.Y && x().l & 32768 && (tt(null), t = k.J(C)), e.B = t, Fo.add(e);
	let n = e.F.size;
	gt(e.H, C, (t) => Vo(e, t));
	for (let [t] of e.F) if (e.F.size !== n || t.m & 1 && !(t.R & 64)) {
		for (let t = e._parent; t !== null; t = t._parent) if (t.i & 1) for (let [n] of e.F) t.F.delete(n);
		Uo(e), Wo(e);
		return;
	}
}
function ts(e) {
	for (let t of new Set(e.F.values())) t.X !== void 0 && !(t.R & 64) && In(t);
	O();
}
function ns(t, n, r, i) {
	let a = we(), o = {
		i: t,
		_parent: Io(a) ?? null,
		H: a,
		K: null,
		j: null,
		F: /* @__PURE__ */ new Map(),
		D: t === 2,
		h: !1,
		B: null,
		P: null,
		L: !1,
		M: null,
		v: null,
		$: !1,
		ee: !1,
		U: t === 2 ? Xn(void 0, is) : null,
		ne: r,
		re: null
	};
	if (t === 1 && a.A[No], x() && xe(() => {
		Fo.delete(o);
	}), i) {
		let t = !1;
		L(a, () => Rn(() => {
			try {
				i();
			} catch (t) {
				if (!(t instanceof e)) {
					if (!A.notify(x(), 2, 2, t)) throw Dt(t), t;
					return;
				}
			}
			t ? es(o) : t = !0;
		})).l |= re;
	}
	let s = {
		...a.A,
		[Mo]: o
	};
	Po !== null && (s[No] = null), a.A = s;
	let c = L(a, () => {
		let e = Rn(n);
		return Rn(() => Ao(F(e)));
	});
	o.K = c;
	let l = Rn(() => {
		let n = x();
		if (!o.h && !(n.l & 256) && (n.l |= ae), o.$ && (pn(c, n), o.$)) {
			if (o.ee) {
				o.L = !0;
				return;
			}
			return rs(o);
		}
		let r = c.m & 3;
		if (r !== 0) {
			if (pn(c, n), r & t) {
				if (Ro(o)) return Ho(o, c, void 0), rs(o);
				Vo(o, c);
			}
			if (t === 2 && o.L && !zo(o)) return rs(o);
			throw c.T.U;
		}
		if (Ro(o) && (o.F.size !== 0 && n.m & 4 && !(n.l & 256) || Qo(o, !0) !== 0)) return rs(o);
		let i;
		try {
			i = F(c);
		} catch (n) {
			if (n instanceof e ? t === 1 : t === 2) {
				if (Ro(o)) return Ho(o, c, n), rs(o);
				Vo(o, c);
			}
			throw n;
		}
		if (Ro(o) && (c.m & t & 1 && Ho(o, c), o.F.size !== 0)) return rs(o);
		o.D = !0, o.L, o.L = !1;
		let a = o.re, s = () => {
			!o.L && o.re === a && (a.m & 2 && O(), ue(a), o.re = null);
		};
		return a !== null && (o.j.le === a.le ? A.enqueue(1, s) : s()), Yo(o), i;
	}, { ae: !0 });
	return l.l |= re, c.l |= ae, o.j = l, U(l);
}
function rs(e) {
	let t = x();
	e.P !== null && (Ze(e.P), t.R |= d, e.P = null), e.L, e.L = !0, e.re === null && (e.re = L(t._parent, () => Rn(() => e.ne(e), {
		id: t.id,
		lazy: 1
	})));
	let n = S, r = t.R, i = F(e.re);
	return Ze(n), t.R ^= (t.R ^ r) & (u | d), i;
}
var is = {
	ownedWrite: !0,
	ae: !0
};
function as(e, t, n) {
	return ns(1, e, () => t(), n?.on);
}
function os(e, t) {
	return ns(2, e, (e) => t(U(e.U), () => ts(e)));
}
Re(Go, (e, t) => !t && (e.m & 4 ? Go(e, 1) : Ko(e)), qo, $o, Jo);
// node_modules/@solidjs/signals/dist/prod/store/utils.js
function ss() {
	return !0;
}
var cs = Object.freeze({});
function ls(e, t) {
	return t === 3 ? (e = e()) || cs : e;
}
var us = class {
	source;
	kind;
	hidden;
	table = 0;
	keys = void 0;
	descs = void 0;
	constructor(e, t, n) {
		this.source = e, this.kind = t, this.hidden = n;
	}
};
function Q(e, t) {
	let n = e.hidden;
	return typeof n == "function" ? n(t) : n.includes(t);
}
function ds(e, t) {
	if (typeof e != "function" && typeof t != "function") {
		let n = e.slice();
		for (let e = 0; e < t.length; e++) n.push(t[e]);
		return n;
	}
	return (n) => (typeof e == "function" ? e(n) : e.includes(n)) || (typeof t == "function" ? t(n) : t.includes(n));
}
function fs(e) {
	return ls(e.source, e.kind);
}
function ps(e) {
	return e[B];
}
function ms(e, t) {
	if (t === 0) return Object.keys(e);
	if (t === 2 || e[z] === e) {
		let t = e[R];
		return (t?.px === e ? t : Reflect).ownKeys(e);
	}
	return Object.keys(e);
}
function hs(e, t) {
	if (t === 1) {
		if (e.kind === 4) return Ws(e.source, !1, e);
		let t = ms(fs(e), e.kind), n = [];
		for (let r = 0; r < t.length; r++) Q(e, t[r]) || n.push(t[r]);
		return n;
	}
	return ms(ls(e, t), t);
}
function gs(e, t, n) {
	return t === 1 ? Q(e, n) ? !1 : e.kind === 4 ? Hs(e.source, n) : n in fs(e) : n in ls(e, t);
}
function _s(e, t, n) {
	return t === 1 ? Q(e, n) ? void 0 : e.kind === 4 ? Vs(e.source, n) : fs(e)[n] : ls(e, t)[n];
}
function vs(e, t) {
	return t === 0 ? !0 : t === 1 ? e.kind === 0 || e.kind === 4 && ys(e.source) : !1;
}
function ys(e) {
	let t = e.sources, n = e.kinds;
	for (let e = 0; e < t.length; e++) if (!vs(t[e], n[e])) return !1;
	return !0;
}
function bs(e) {
	if (!(z in e)) return !0;
	let t = ps(e);
	return t instanceof ws ? ys(t) : t !== void 0 && vs(t, 1);
}
function xs(e, t = !0) {
	return {
		configurable: !0,
		enumerable: t,
		get: e,
		set: ss
	};
}
function Ss(e, t, n, r = !1) {
	if (t === 1) return Q(e, n) ? void 0 : Ss(e.source, e.kind, n, r);
	if (t === 4) return Us(e, n);
	if (t === 3) return r || n in ls(e, t) ? xs(() => ls(e, t)[n]) : void 0;
	if (t === 2) return ps(e) === void 0 ? r || n in e ? xs(() => e[n]) : void 0 : Reflect.getOwnPropertyDescriptor(e, n);
	let i = Reflect.getOwnPropertyDescriptor(e, n);
	if (i !== void 0) return i.get !== void 0 || i.set !== void 0 ? xs(() => e[n], i.enumerable) : i.configurable ? i : {
		configurable: !0,
		enumerable: i.enumerable,
		writable: !0,
		value: i.value
	};
}
function Cs(e, t) {
	{
		if (e.kind === 4) return qs(e.source, e);
		let t = Ur(fs(e)), n = [];
		for (let r = 0; r < t.length; r++) Q(e, t[r]) || n.push(t[r]);
		return n;
	}
}
var ws = class {
	sources;
	kinds;
	table = 0;
	keys = void 0;
	descs = void 0;
	constructor(e, t) {
		this.sources = e, this.kinds = t;
	}
};
function Ts(e) {
	return e && z in e ? e[B] : void 0;
}
function Es(e) {
	if (!e || !(z in e)) return;
	let t = ps(e);
	return t instanceof us ? js(t) : t === void 0 ? void 0 : Ds(t);
}
function Ds(e) {
	let t = e.table;
	if (typeof t != "object") {
		let n = e.sources, r = e.kinds;
		for (let t = 0; t < n.length; t++) if (!vs(n[t], r[t])) {
			e.table = null;
			return;
		}
		t = /* @__PURE__ */ new Map(), Os(t, e, void 0), e.table = t;
	}
	return t === null ? void 0 : t;
}
function Os(e, t, n) {
	let r = t.sources, i = t.kinds;
	for (let t = 0; t < r.length; t++) {
		let a = r[t];
		if (i[t] === 1) {
			if (a.kind === 4) {
				n === void 0 ? n = [a] : n.push(a), Os(e, a.source, n), n.pop();
				continue;
			}
			let t = a.source, r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				let o = r[i];
				!Q(a, o) && !ks(n, o) && As(e, o, t);
			}
		} else {
			let t = Reflect.ownKeys(a);
			for (let r = 0; r < t.length; r++) {
				let i = t[r];
				ks(n, i) || As(e, i, a);
			}
		}
	}
}
function ks(e, t) {
	if (e !== void 0) {
		for (let n = e.length - 1; n >= 0; n--) if (Q(e[n], t)) return !0;
	}
	return !1;
}
function As(e, t, n) {
	e.has(t) && e.delete(t), e.set(t, n);
}
function js(e) {
	let t = e.table;
	if (typeof t != "object") {
		let n = e.source;
		if (e.kind === 4) {
			if (!ys(n)) {
				e.table = null;
				return;
			}
			t = /* @__PURE__ */ new Map(), Os(t, n, [e]);
		} else if (e.kind === 0) {
			t = /* @__PURE__ */ new Map();
			let r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				let a = r[i];
				Q(e, a) || t.set(a, n);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = t;
	}
	return t === null ? void 0 : t;
}
var Ms = Object.prototype.propertyIsEnumerable;
function Ns(e, t) {
	let n = e.keys;
	if (n === void 0) {
		n = e.keys = [];
		for (let [e, r] of t) Ms.call(r, e) && n.push(e);
	}
	return n;
}
function Ps(e, t, n) {
	let r = t.get(n);
	if (r === void 0) return;
	let i = e.descs;
	i === void 0 && (i = e.descs = /* @__PURE__ */ new Map());
	let a = i.get(n);
	return a === void 0 ? (a = Ss(r, 0, n), a === void 0 ? void 0 : (i.set(n, a), a)) : a.get === void 0 ? {
		configurable: !0,
		enumerable: a.enumerable,
		writable: a.writable,
		value: r[n]
	} : a;
}
var Fs = 16;
function Is(e) {
	let t = e.table;
	if (typeof t == "object") return t === null ? void 0 : t;
	if (t + 1 < Fs) e.table = t + 1;
	else return Ds(e);
}
function Ls(e) {
	let t = e.table;
	if (typeof t == "object") return t === null ? void 0 : t;
	if (t + 1 < Fs) e.table = t + 1;
	else return js(e);
}
function Rs(e) {
	let t = e.table;
	return typeof t == "object" && t ? t : void 0;
}
var zs = Symbol();
function Bs(e, t) {
	let n = Rs(e);
	if (n !== void 0) {
		let e = n.get(t);
		return e === void 0 ? zs : e[t];
	}
	let r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		let n = i[e];
		if (n === 0) {
			let n = r[e];
			if (t in n) return n[t];
		} else if (n === 1) {
			let n = r[e];
			if (Q(n, t)) continue;
			if (n.kind === 4) {
				let e = Bs(n.source, t);
				if (e !== zs) return e;
				continue;
			}
			let i = fs(n);
			if (t in i) return i[t];
		} else {
			let i = ls(r[e], n);
			if (t in i) return i[t];
		}
	}
	return zs;
}
function Vs(e, t) {
	let n = Bs(e, t);
	return n === zs ? void 0 : n;
}
function Hs(e, t) {
	let n = Rs(e);
	if (n !== void 0) return n.has(t);
	let r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (gs(r[e], i[e], t)) return !0;
	return !1;
}
function Us(e, t) {
	let n = Rs(e);
	if (n !== void 0) return Ps(e, n, t);
	let r = e.sources, i = e.kinds;
	for (let n = r.length - 1; n >= 0; n--) if (gs(r[n], i[n], t)) return Ss(r[n], i[n], t, !0) ?? xs(() => Vs(e, t));
}
function Ws(e, t, n) {
	let r = [];
	return Gs(e, n === void 0 ? void 0 : [n], t, r, null), r;
}
function Gs(e, t, n, r, i) {
	let a = e.sources, o = e.kinds;
	for (let e = 0; e < a.length; e++) {
		let s = a[e], c = o[e], l;
		if (c === 1) {
			if (s.kind === 4) {
				t === void 0 ? t = [s] : t.push(s), Gs(s.source, t, n, r, i), t.pop();
				continue;
			}
			l = s, c = s.kind, s = s.source;
		}
		s = ls(s, c);
		let u = n ? Ur(s) : ms(s, c);
		for (let e = 0; e < u.length; e++) {
			let n = u[e];
			l !== void 0 && Q(l, n) || ks(t, n) || Ks(r, i, n, s);
		}
	}
}
function Ks(e, t, n, r) {
	let i = e.indexOf(n);
	i !== -1 && (e.splice(i, 1), t !== null && t.splice(i, 1)), e.push(n), t !== null && t.push(r);
}
function qs(e, t) {
	let n = Ds(e);
	if (n === void 0) return Ws(e, !0, t);
	let r = Ns(e, n);
	if (t === void 0) return r;
	let i = [];
	for (let e = 0; e < r.length; e++) Q(t, r[e]) || i.push(r[e]);
	return i;
}
var Js = {
	get(e, t, n) {
		if (typeof t == "symbol") {
			if (t === z) return n;
			if (t === B) return e;
			if (t === R) return;
		}
		let r = e.table, i;
		if (typeof r != "object") {
			if (r + 1 < Fs) {
				e.table = r + 1;
				let n = e.sources, i = e.kinds;
				for (let r = n.length - 1; r >= 0; r--) {
					if (i[r] !== 0) return Vs(e, t);
					let a = n[r][t];
					if (a !== void 0 || t in n[r]) return a;
				}
				return;
			}
			if (i = Ds(e), i === void 0) return Vs(e, t);
		} else if (r === null) return Vs(e, t);
		else i = r;
		let a = i.get(t);
		return a === void 0 ? void 0 : a[t];
	},
	has(e, t) {
		if (t === z) return !0;
		if (t === R || t === B) return !1;
		let n = Is(e);
		return n === void 0 ? Hs(e, t) : n.has(t);
	},
	set: ss,
	deleteProperty: ss,
	getOwnPropertyDescriptor(e, t) {
		if (t === z || t === R || t === B) return;
		let n = Is(e);
		return n === void 0 ? Us(e, t) : Ps(e, n, t);
	},
	ownKeys(e) {
		return qs(e);
	}
}, Ys = {
	get(e, t, n) {
		if (t === z) return n;
		if (t === B) return e;
		if (t !== R) {
			if (e.kind === 4) {
				let n = Ls(e);
				if (n !== void 0) {
					let e = n.get(t);
					return e === void 0 ? void 0 : e[t];
				}
				return Q(e, t) ? void 0 : Vs(e.source, t);
			}
			if (!Q(e, t)) return fs(e)[t];
		}
	},
	has(e, t) {
		if (t === z) return !0;
		if (t === R || t === B) return !1;
		if (e.kind === 4) {
			let n = Ls(e);
			return n === void 0 ? !Q(e, t) && Hs(e.source, t) : n.has(t);
		}
		return !Q(e, t) && t in fs(e);
	},
	set: ss,
	deleteProperty: ss,
	getOwnPropertyDescriptor(e, t) {
		if (t !== z && t !== R && t !== B) {
			if (e.kind === 4) {
				let n = Ls(e);
				if (n !== void 0) return Ps(e, n, t);
			}
			return Ss(e, 1, t);
		}
	},
	ownKeys(e) {
		if (e.kind === 4) {
			let t = js(e);
			return t === void 0 ? Cs(e) : Ns(e, t);
		}
		let t = Reflect.ownKeys(fs(e)), n = [];
		for (let r = 0; r < t.length; r++) Q(e, t[r]) || n.push(t[r]);
		return n;
	}
};
function Xs(...e) {
	if (e.length === 1 && typeof e[0] != "function") return e[0];
	let t = Array(e.length), n = Array(e.length), r = 0, i, a = 0;
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s) {
			if (a++, i = s, typeof s == "function") t[r] = Yr(s), n[r++] = 3;
			else if (z in s) {
				let e = ps(s);
				if (e instanceof ws) for (let i = 0; i < e.sources.length; i++) t[r] = e.sources[i], n[r++] = e.kinds[i];
				else e === void 0 ? (t[r] = s, n[r++] = 2) : (t[r] = e, n[r++] = 1);
			} else t[r] = s, n[r++] = 0;
		}
	}
	if (r !== t.length && (t.length = r, n.length = r), oe) return a === 1 && typeof i != "function" ? i : new Proxy(new ws(t, n), Js);
	let o = Object.create(null), s = !1, c = t.length - 1;
	for (let e = c; e >= 0; e--) {
		let n = t[e];
		if (!n) {
			e === c && c--;
			continue;
		}
		let r = Object.getOwnPropertyNames(n);
		for (let t = r.length - 1; t >= 0; t--) {
			let i = r[t];
			if (i !== "__proto__" && i !== "constructor" && !o[i]) {
				s ||= e !== c;
				let t = Object.getOwnPropertyDescriptor(n, i);
				o[i] = t.get ? {
					enumerable: !0,
					configurable: !0,
					get: t.get.bind(n)
				} : t;
			}
		}
	}
	if (!s) return t[c];
	let l = {}, u = Object.keys(o);
	for (let e = u.length - 1; e >= 0; e--) {
		let t = u[e], n = o[t];
		n.get ? Object.defineProperty(l, t, n) : l[t] = n.value;
	}
	return l;
}
function Zs(e, ...t) {
	let n = t.length === 1 && typeof t[0] == "function" ? t[0] : t;
	if (oe) {
		let t = e, r = 0;
		if (typeof e == "function") r = 3;
		else if (z in e) {
			r = 2;
			let i = ps(e);
			i instanceof us ? (t = i.source, r = i.kind, n = ds(i.hidden, n)) : i !== void 0 && (t = i, r = 4);
		}
		return new Proxy(new us(t, r, n), Ys);
	}
	let r = {}, i = Object.getOwnPropertyNames(e), a = typeof n == "function" ? n : n.length > 4 && i.length > n.length ? ((e) => (t) => e.has(t))(new Set(n)) : (e) => n.includes(e);
	for (let t of i) if (!a(t)) {
		let n = Object.getOwnPropertyDescriptor(e, t);
		!n.get && !n.set && n.enumerable && n.writable && n.configurable ? r[t] = n.value : n.get || n.set ? Object.defineProperty(r, t, {
			enumerable: n.enumerable,
			configurable: !0,
			get: n.get && n.get.bind(e),
			set: n.set && n.set.bind(e)
		}) : Object.defineProperty(r, t, n);
	}
	return r;
}
// node_modules/solid-js/dist/solid.js
var Qs = !1;
function $s(e, t) {
	let n = Symbol(t && t.name || "");
	function r(e) {
		let t = e.value, n = Yr((n) => (n || wr(r, t), e.children), { lazy: !0 });
		return Yr((e) => (e || wr(r, t), Ao(n())), {
			lazy: !0,
			sync: !0
		});
	}
	return r.id = n, r.defaultValue = e, r;
}
function ec(e) {
	return Cr(e);
}
function tc(e) {
	let t = Yr(e, { lazy: !0 }), n = Yr(() => Ao(t()), {
		lazy: !0,
		sync: !0
	});
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var nc = {
	hydrating: !1,
	registry: void 0,
	done: !1
}, rc, ic = (...e) => Yr(...e), ac = Jr, oc = (...e) => os(...e), sc = (...e) => typeof e[0] == "function" && nc.hydrating ? rc(Oo, e[0], e[1] ?? {}, e[2]) : Oo(...e), cc = Te, lc = Zr, uc = (...e) => Xr(...e), dc = (e, t, n) => as(e, t, n);
function fc(e, t, n, r) {
	return P(() => e(t || {}));
}
var pc = 0;
function mc() {
	return nc.hydrating ? nc.getNextContextId() : `cl-${pc++}`;
}
var hc = /*#__PURE__*/ Symbol.for("solid.component-binding"), gc = /*#__PURE__*/ Symbol("solid.dynamic-flight");
function _c(e) {
	return e?.[hc] || void 0;
}
function vc(e, t, n) {
	if (t?.static) return yc(P(e), n);
	let r = /* @__PURE__ */ new Set(), i, a, o = (e, t) => {
		let n = _c(e);
		if (!n) return e;
		i = n.address;
		let o = _c(t);
		if (o && o.component === n.component) {
			for (let e of r) e(n.address);
			return a = t, t;
		}
		return e;
	}, s = (e, t) => {
		if (t === a && (a = void 0, e === t)) return !0;
		let n = _c(e), o = _c(t);
		if (!n || !o || n.component !== o.component) return e === t;
		if (i === void 0) return n.address === o.address;
		if (o.address !== i) {
			i = o.address;
			for (let e of r) e(o.address);
		}
		return !0;
	}, c = ic((t) => {
		let n = e();
		return !n || typeof n.then != "function" ? o(n, t) : { [gc]: n };
	}, {
		lazy: !0,
		equals: s
	});
	return (e) => {
		if (nc.hydrating) try {
			P(c);
		} catch {}
		let t = 0, a = ic((e) => {
			let n = c();
			if (!n || !n[gc]) return o(n, e);
			let r = n[gc], i = ++t;
			return { then: (n, a) => r.then((r) => {
				let a = i === t ? o(r, e) : r;
				return n ? n(a) : a;
			}, a) };
		}, { equals: s });
		return ic(() => {
			let t = a();
			switch (typeof t) {
				case "function": {
					let n = _c(t);
					if (n) {
						let [t, a] = ac(i ??= n.address, { ownedWrite: !0 });
						return r.add(a), qr(() => r.delete(a)), P(() => n.component(e, t));
					}
					return P(() => t(e));
				}
				case "string": return n ? n(t, e) : void 0;
			}
		});
	};
}
function yc(e, t) {
	if (typeof e == "function") {
		let t = _c(e);
		if (t) {
			let e = () => t.address;
			return (n) => P(() => t.component(n, e));
		}
		return (t) => P(() => e(t));
	}
	return typeof e == "string" && t ? (n) => t(e, n) : () => void 0;
}
var bc = (e) => {
	throw `Stale read from <${e}>.`;
};
function xc(e) {
	let t = "fallback" in e ? {
		keyed: e.keyed,
		fallback: () => e.fallback
	} : { keyed: e.keyed }, n = x(), r, i = () => L(n, () => $r(() => e.each, e.children, t));
	return nc.hydrating && (r = i()), () => (r ??= i())();
}
function Sc(e) {
	let t = "fallback" in e ? { fallback: () => e.fallback } : {};
	return t.from = () => e.from, ci(() => e.count, (t, n = e.children) => typeof n == "function" ? n(t) : n, t);
}
function Cc(e) {
	let t = e.keyed, n = Yr(() => e.when, void 0), r = t ? n : Yr(n, {
		equals: (e, t) => !e == !t,
		sync: !0
	});
	return Yr(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? P(t ? () => a(i) : () => a(() => (r() || bc("Show"), n())), Qs) : a;
		}
		return e.fallback;
	}, { sync: !0 });
}
function wc(e) {
	return oc(() => e.children, (t, n) => {
		let r = e.fallback;
		return typeof r == "function" ? r(t, n) : r;
	});
}
function Tc(e) {
	return dc(() => e.children, () => e.fallback, "on" in e ? { on: () => e.on } : void 0);
}
// node_modules/solid-js/dist/internal.js
var Ec = fr, Dc = vc, $ = nc, Oc = {
	INPUT: {
		value: 1,
		defaultValue: 2,
		checked: 1,
		defaultChecked: 2
	},
	SELECT: { value: 1 },
	OPTION: {
		value: 1,
		selected: 1,
		defaultSelected: 2
	},
	TEXTAREA: {
		value: 1,
		defaultValue: 2
	},
	VIDEO: {
		muted: 1,
		defaultMuted: 2
	},
	AUDIO: {
		muted: 1,
		defaultMuted: 2
	}
}, kc = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Ac = /*#__PURE__*/ Symbol("slot"), jc = /*#__PURE__*/ Symbol("index"), Mc = /*#__PURE__*/ Symbol("host"), Nc = /*#__PURE__*/ new Set([
	"beforeinput",
	"click",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
]), Pc = /*#__PURE__*/ new Set(/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animate.animateColor.animateMotion.animateTransform.circle.clipPath.color-profile.cursor.defs.desc.ellipse.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feDropShadow.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.filter.font.font-face.font-face-format.font-face-name.font-face-src.font-face-uri.foreignObject.g.glyph.glyphRef.hkern.image.line.linearGradient.marker.mask.metadata.missing-glyph.mpath.path.pattern.polygon.polyline.radialGradient.rect.set.stop.svg.switch.symbol.text.textPath.tref.tspan.use.view.vkern".split(".")), Fc = /*#__PURE__*/ new Set(/* @__PURE__ */ "annotation.annotation-xml.maction.math.menclose.merror.mfenced.mfrac.mi.mmultiscripts.mn.mo.mover.mpadded.mphantom.mprescripts.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msubsup.msup.mtable.mtd.mtext.mtr.munder.munderover.semantics".split(".")), Ic = {
	svg: "http://www.w3.org/2000/svg",
	mathml: "http://www.w3.org/1998/Math/MathML",
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, Lc = {
	transparent: !0,
	sync: !0
}, Rc = { sync: !0 };
function zc(e, t, n) {
	lc(e, t, n ? {
		sync: !0,
		...n,
		transparent: !n.scope
	} : Lc);
}
function Bc(e) {
	return ic(() => e(), Rc);
}
function Vc(e, t, n, r) {
	let i = n.length, a = t.length, o = i, s = 0, c = 0, l, u, d, f;
	for (; s < a && t[s] === n[c];) s++, c++;
	if (s === a && c === o) return;
	let p = e.moveBefore && e.isConnected, m = r || e, h = (t, n) => {
		p && t.isConnected ? e.moveBefore(t, n) : e.insertBefore(t, n), (r || t[Ac]) && (t[Ac] = m);
	};
	if (!a) {
		for (let e of n) h(e, r);
		return;
	}
	let g = (t) => t && t.parentNode === e && (!(t = t[Ac]) || t === m), _ = (t) => {
		for (; t < i && !g(n[t]);) t++;
		return n[t] || (u && u.parentNode !== e ? r || null : u);
	};
	for (u = g(f = t[a - 1]) ? f.nextSibling : r || null; s < a || c < o;) if (t[s] === n[c]) s++, c++;
	else {
		for (; a > s && o > c && t[a - 1] === n[o - 1];) a--, o--;
		if (a === s) for (f = _(o); c < o;) h(n[c++], f);
		else if (!g(f = t[s])) s++;
		else if (n[c] === t[a - 1] && (f === n[o - 1] || !l && f === n[c + 1] && t[s + 1] === n[c + 2])) do
			h(t[--a], f), c++;
		while (s < a - 1 && c < o && f === n[o - 1] && n[c] === t[a - 1]);
		else if (c < o && f === n[o - 1] && t[s + 1] !== n[o - 2] && g(n[c]) && g(t[a - 1])) h(f, _(o)), s++, o--;
		else {
			if (!l) for (l = 1, d = c; d < o;) n[d][jc] = d++;
			if ((d = f[jc]) >= 0 && n[d] === f) {
				if (c < d && d < o) {
					let i = s, l = 1;
					for (; ++i < a && i < o && t[i] === n[d + l];) l++;
					if (l > d - c) for (; c < d;) h(n[c++], f);
					else {
						let t = n[c++];
						s++, p ? h(t, f) : e.replaceChild(t, f), (r || t[Ac]) && (t[Ac] = m);
					}
				} else s++;
			} else f.remove(), s++;
		}
	}
}
var Hc = "_$$", Uc = "_$SOLID_EVENT_OWNER", Wc = Symbol(), Gc = Object.prototype.hasOwnProperty, Kc = {}, qc = /* @__PURE__ */ new Set(), Jc = /* @__PURE__ */ new Map();
function Yc(e, t, n, r = {}) {
	let i;
	$c(t);
	try {
		cc((a) => {
			i = a, r.onError && (x()[Tt] = r.onError);
			let o = e();
			t === document ? zc(() => Ao(o), () => {}) : Fl(t, () => o, t.firstChild ? null : void 0, n, {
				...r.insertOptions,
				schedule: !0
			});
		}, { id: r.renderId }), Wt();
	} catch (e) {
		throw i && i(), el(t), e;
	}
	return () => {
		i(), el(t), t.textContent = "";
	};
}
function Xc(e, t, n) {
	let r = document.createElement("template");
	r.innerHTML = e;
	let i = r.content.firstChild;
	return n === 2 ? i.firstChild : i;
}
function Zc(e, t) {
	let n;
	return (r) => (n ||= Xc(e, r, t), t === 1 ? document.importNode(n, !0) : n.cloneNode(!0));
}
function Qc(e) {
	for (let t of e) qc.has(t) || (qc.add(t), Jc.forEach((e, n) => rl(t, n, e)));
}
function $c(e) {
	let t = tl(e, e);
	t && (t.roots = (t.roots || 0) + 1);
}
function el(e) {
	let t = Jc.get(e);
	t && (t.roots > 1 ? t.roots-- : delete t.roots), nl(e, e);
}
function tl(e, t = e) {
	if (!e || !t) return;
	let n = Jc.get(e);
	return n || Jc.set(e, n = {
		owners: /* @__PURE__ */ new Map(),
		handlers: /* @__PURE__ */ new Map()
	}), n.owners.set(t, (n.owners.get(t) || 0) + 1), qc.forEach((t) => rl(t, e, n)), n;
}
function nl(e, t = e) {
	let n = Jc.get(e);
	if (!n) return;
	let r = n.owners.get(t);
	r > 1 ? n.owners.set(t, r - 1) : n.owners.delete(t), n.owners.size || (n.handlers.forEach((t, n) => e.removeEventListener(n, t)), Jc.delete(e));
}
function rl(e, t, n) {
	if (n.handlers.has(e)) return;
	let r = (e) => Gl(e, t, n);
	n.handlers.set(e, r), t.addEventListener(e, r);
}
function il(e) {
	for (; e;) {
		if (Jc.get(e)?.roots) return e;
		e = al(e);
	}
}
var al = (e) => e._$host || e.parentNode || e.host;
function ol(e, t) {
	let n = 0;
	for (; e;) {
		if (t.owners.has(e)) return {
			owner: e,
			distance: n
		};
		n++, e = al(e);
	}
}
function sl(e, t, n) {
	if (zl(e)) return;
	let r = e.nodeName;
	t === "value" && r === "SELECT" ? Jl(e, n) : (t === "value" || t === "defaultValue") && (r === "INPUT" || r === "TEXTAREA") ? n == null && /^(checkbox|radio)$/.test(e.type) ? e.removeAttribute("value") : e[t] = n ?? "" : e[t] = n, dl(e, t);
}
var cl = null, ll = [];
function ul(e, t) {
	for (let n = 0; n < e.length; n++) e[n](t);
}
function dl(e, t) {
	cl !== null && e._$claimed && ll.some((e) => e.includes(t.slice(t.indexOf(":") + 1))) && ul(cl, e);
}
function fl(e, t) {
	return cl !== null && !e._$claimed && (e._$claimed = !0, t === void 0 ? ul(cl, e) : L(t, () => ul(cl, e))), e;
}
function pl(e, t, n) {
	if (zl(e)) return;
	let r = t === "multiple" && e.localName === "select";
	if (n == null || n === !1) e.removeAttribute(t);
	else if (e.setAttribute(t, n === !0 ? "" : n), r && !e._$multiple) {
		let t = e.options;
		for (let e = 0; e < t.length; e++) t[e].defaultSelected && (t[e].selected = !0);
	}
	r && (e._$multiple = !0), dl(e, t);
}
function ml(e, t, n, r) {
	zl(e) || (r == null || r === !1 ? e.removeAttributeNS(t, n.indexOf(":") > -1 ? n.split(":").pop() : n) : e.setAttributeNS(t, n, r === !0 ? "" : r), dl(e, n));
}
function hl(e, t, n) {
	if (typeof t == "number" && (t = "" + t), typeof n == "number" && (n = "" + n), zl(e)) {
		e._$classes = t && typeof t == "object" ? Vl(t) : void 0;
		return;
	}
	if (t == null || t === !1) {
		(n || e._$classes) && (e.removeAttribute("class"), e._$classes = void 0);
		return;
	}
	if (typeof t == "string") {
		e._$classes &&= void 0, t !== n && e.setAttribute("class", t);
		return;
	}
	let r;
	typeof n == "string" ? (r = {}, e.removeAttribute("class")) : r = e._$classes || Vl(n || {}), t = Vl(t);
	let i = Object.keys(t), a = Object.keys(r), o, s;
	for (o = 0, s = a.length; o < s; o++) {
		let n = a[o];
		n && n !== "undefined" && !t[n] && e.classList.remove(n);
	}
	for (o = 0, s = i.length; o < s; o++) {
		let n = i[o], a = !!t[n];
		n && n !== "undefined" && r[n] !== a && a && e.classList.add(n);
	}
	e._$classes = t;
}
function gl(e, t, n, r) {
	if (r) {
		let r = Hc + t, i;
		Array.isArray(n) ? (i = n[1], e[r] = n[0]) : e[r] = n, e[`${r}Data`] = i;
	} else {
		if (Array.isArray(n)) {
			let r = n[0], i = (t) => r.call(e, n[1], t);
			return i[Wc] = n, e.addEventListener(t, i), i;
		}
		return e.addEventListener(t, n, typeof n != "function" && n), n;
	}
}
function _l(e, t, n) {
	if (zl(e)) return;
	if (!t) {
		(n || e._$styles) && (pl(e, "style"), e._$styles = void 0);
		return;
	}
	let r = e.style;
	if (typeof t == "string") return e._$styles = void 0, r.cssText = t;
	typeof n == "string" && (r.cssText = "", n = void 0);
	let i = e._$styles;
	i ||= e._$styles = n ? { ...n } : {};
	let a, o;
	for (o in i) Gc.call(t, o) && t[o] != null || (r.removeProperty(o), delete i[o]);
	for (o in t) Gc.call(t, o) && (a = t[o], a != null && a !== i[o] && (r.setProperty(o, a), i[o] = a));
}
function vl(e) {
	if (typeof e != "object" || !e) return e;
	if (Array.isArray(e)) return e.map(vl);
	if (e[z] !== e) return e;
	let t = Reflect.ownKeys(e), n = {};
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		typeof i == "string" && (n[i] = e[i]);
	}
	return n;
}
function yl(e, t, n) {
	zl(e) || (n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n));
}
function bl(e, t, n, r, i, a) {
	let o = {}, s = cl !== null && (e.localName === "a" || e.localName === "form") ? x() : void 0, c = 0, l = (t) => {
		let n = t.ref;
		n !== o.ref && (typeof n == "function" || Array.isArray(n)) && kl(() => n, e), Ul = c, Il(e, t, !0, o, !0), Ul = 0, s !== void 0 && fl(e, s);
	}, u = (e) => () => {
		let t = e();
		return c = Ec(), t;
	};
	if (Array.isArray(t)) return zc(u(() => Tl({}, t, void 0, r)), l), !n && !(r !== void 0 && r("children")) && Fl(e, () => {
		for (let e = t.length - 1; e >= 0; e--) {
			let n = Sl(t[e]);
			if (n && Cl(n, "children")) return wl(n, "children");
		}
	}), o;
	if (zc(u(() => {
		let e = Sl(t), n = {}, i = Es(e);
		if (i !== void 0) return xl(n, i, r);
		if (e) {
			let t = Ts(e);
			t instanceof us ? Dl(n, t, 1, r) : t === void 0 ? Dl(n, e, z in e ? 2 : 0, r) : Tl(n, t.sources, t.kinds, r);
		}
		return n;
	}), l), !n && !(r !== void 0 && r("children"))) {
		if (typeof t != "function" && t != null && bs(t)) {
			let n = Object.getOwnPropertyDescriptor(t, "children");
			n !== void 0 && (n.get === void 0 ? Fl(e, n.value) : Fl(e, () => t.children));
		} else Fl(e, () => {
			let e = Sl(t);
			return e && Cl(e, "children") ? wl(e, "children") : void 0;
		});
	}
	return o;
}
function xl(e, t, n) {
	for (let [r, i] of t) {
		if (typeof r != "string" || r === "children" || n !== void 0 && n(r)) continue;
		let t = i[r];
		e[r] = r === "style" || r === "class" ? vl(t) : t;
	}
	return e;
}
function Sl(e) {
	return typeof e == "function" ? e() : e;
}
function Cl(e, t) {
	let n = Ts(e);
	return n instanceof us ? gs(n, 1, t) : t in e;
}
function wl(e, t) {
	let n = Ts(e);
	return n instanceof us ? _s(n, 1, t) : e[t];
}
function Tl(e, t, n, r) {
	let i = [], a = [];
	for (let e = 0; e < t.length; e++) El(i, a, t[e], n === void 0 ? 3 : n[e]);
	for (let t = 0; t < i.length; t++) Dl(e, i[t], a[t], r, i, a, t + 1);
	return e;
}
function El(e, t, n, r) {
	if (r !== 3) {
		e.push(n), t.push(r);
		return;
	}
	if (n = Sl(n), !n) return;
	let i = Ts(n);
	if (i instanceof us) e.push(i), t.push(1);
	else if (i !== void 0) {
		let n = i.sources, r = i.kinds;
		for (let i = 0; i < n.length; i++) El(e, t, n[i], r[i]);
	} else e.push(n), t.push(z in n ? 2 : 0);
}
function Dl(e, t, n, r, i, a, o) {
	let s = hs(t, n);
	outer: for (let c = 0; c < s.length; c++) {
		let l = s[c];
		if (typeof l != "string" || l === "children" || r !== void 0 && r(l)) continue;
		if (i !== void 0) {
			for (let e = o; e < i.length; e++) if (gs(i[e], a[e], l)) continue outer;
		}
		let u = _s(t, n, l);
		e[l] = l === "style" || l === "class" ? vl(u) : u;
	}
}
function Ol(e, t) {
	Array.isArray(e) ? e.flat(Infinity).forEach((e) => e && e(t)) : e(t);
}
function kl(e, t) {
	let n = P(e);
	tr(() => Ol(n, t));
}
var Al = { scope: !0 }, jl = null, Ml = null, Nl = null;
function Pl() {
	Nl = Ql;
}
function Fl(e, t, n, r, i) {
	let a = n !== void 0;
	if (a && !r && (r = []), jl !== null && (r = jl.claimInitial(e, a, r)), typeof t != "function" && (t = Xl(t, r, a, !0), typeof t != "function")) {
		Kl(e, t, r, n), Nl !== null && i && i.host && Nl(t, i.host);
		return;
	}
	if (a && r.length === 0) {
		let t = document.createTextNode("");
		e.insertBefore(t, n), r = [t];
	}
	let o = !1;
	zc(() => {
		jl !== null && (r = jl.reclaimRegion(r, e, n));
		let s = Xl(t(), r, a, !0), c = o;
		return o = !0, typeof s == "function" ? (zc(() => (jl !== null && (r = jl.reclaimRegion(r, e, n)), Xl(s, r, a)), (t) => {
			r = Kl(e, t, r, n), Nl !== null && i && i.host && Nl(r, i.host);
		}, c && !(i && i.schedule) ? {
			...i,
			schedule: !0
		} : i), Kc) : s;
	}, (t) => {
		t !== Kc && (r = Kl(e, t, r, n), Nl !== null && i && i.host && Nl(r, i.host));
	}, t.$s ? i ? {
		...i,
		scope: !0
	} : Al : i);
}
function Il(e, t, n, r = {}, i = !1) {
	let a = e.nodeName;
	t ||= {};
	for (let n in r) if (!(n in t)) {
		if (n === "children") continue;
		r[n] = Wl(e, n, null, r[n], i, a);
	}
	for (let o in t) o === "children" ? n || Kl(e, Xl(t.children, void 0, !1)) : r[o] = Wl(e, o, t[o], r[o], i, a);
}
function Ll(e) {
	let t = $.hydrating && nu(), n = zl() && $.registry.get(t);
	if (!n) {
		if (!e) throw Error(`Hydration Mismatch. Unable to find DOM nodes for hydration key: ${t}`);
		return e(!0);
	}
	return $.completed && $.completed.add(n), $.registry.delete(t), n;
}
function Rl() {
	$.events && !$.events.queued && (queueMicrotask(() => {
		let { completed: e, events: t } = $;
		if (t) {
			for (t.queued = !1; t.length;) {
				let [n, r] = t[0];
				if (!e.has(n)) return;
				t.shift();
				let i, a, o, s;
				for (let [e, t] of Jc) {
					if (!t.handlers.has(r.type)) continue;
					let n = ol(r.target, t);
					n && (i ? (s ||= [{
						container: i,
						state: a,
						distance: o
					}], s.push({
						container: e,
						state: t,
						distance: n.distance
					})) : (i = e, a = t, o = n.distance));
				}
				if (s) {
					s.sort((e, t) => e.distance - t.distance);
					for (let e = 0; e < s.length; e++) Gl(r, s[e].container, s[e].state);
				} else i && Gl(r, i, a);
				Wt();
			}
			$.done && ($.events = _$HY.events = null, $.completed = _$HY.completed = null);
		}
	}), $.events.queued = !0);
}
function zl(e) {
	return !$.hydrating || $.isClaiming && !$.isClaiming() ? !1 : !e || e.isConnected ? !0 : Bl !== null && Bl.claimed(e);
}
var Bl = null;
function Vl(e) {
	if (Array.isArray(e)) {
		let t = {};
		Hl(e, t), e = t;
	}
	if (e && typeof e == "object") {
		let t = {}, n = Object.keys(e);
		for (let r = 0, i = n.length; r < i; r++) {
			let i = n[r];
			if (!e[i]) continue;
			let a = i.trim().split(/\s+/);
			for (let e = 0, n = a.length; e < n; e++) a[e] && (t[a[e]] = !0);
		}
		return t;
	}
	return e;
}
function Hl(e, t) {
	for (let n = 0, r = e.length; n < r; n++) {
		let r = e[n];
		Array.isArray(r) ? Hl(r, t) : typeof r == "object" && r ? Object.assign(t, r) : typeof r != "boolean" && (r || r === 0) && (t[r] = !0);
	}
}
var Ul = 0;
function Wl(e, t, n, r, i, a) {
	if (t === "style") return _l(e, n, r), n;
	if (t === "class") return hl(e, n, r), n;
	if (n === r && (Ul || Oc[a]?.[t] !== 1)) return r;
	if (t === "ref") return !i && n && kl(() => n, e), n;
	let o, s = t.indexOf(":") > -1;
	if (!s && t.startsWith("on") && (o = t.charCodeAt(2)) > 64 && o < 91) {
		let i = t.slice(2).toLowerCase(), a = Nc.has(i);
		if (!a && r) {
			if (Array.isArray(n) && typeof r == "function" && r[Wc] === n) return r;
			e.removeEventListener(i, r, typeof r != "function" && r);
		}
		if (a || n) {
			let t = gl(e, i, n, a);
			if (a && Qc([i]), !a) return t;
		}
	} else if (s && t.slice(0, 5) === "prop:" || kc.has(t) || Oc[a]?.[t]) {
		if (s) t = t.slice(5);
		else if (zl(e)) return n;
		t === "value" && a === "SELECT" ? Jl(e, n) : (t === "value" || t === "defaultValue") && (a === "INPUT" || a === "TEXTAREA") ? n == null && /^(checkbox|radio)$/.test(e.type) ? e.removeAttribute("value") : e[t] = n ?? "" : e[t] = n, dl(e, t);
	} else {
		let r = s && Ic[t.split(":")[0]];
		r ? ml(e, r, t, n) : pl(e, t, n);
	}
	return n;
}
function Gl(e, t, n) {
	if (jl !== null && jl.dedupEvent(e)) return;
	let r = e[Uc], i;
	if (r) {
		if (r === !0 || r === t || !t.contains(r)) return;
		i = r;
	}
	let a = n.owners.size === 1 && n.owners.has(t) ? t : ol(e.target, n)?.owner;
	if (!a || a === i) return;
	e[Uc] = a;
	let o = i || e.target, s = Hc + e.type, c = (t, n) => Object.defineProperty(e, t, {
		configurable: !0,
		value: n
	}), l = () => {
		let t = o[s];
		if (t && !o.disabled) {
			c("currentTarget", o);
			let n = o[`${s}Data`];
			if (n === void 0 ? typeof t == "function" ? t.call(o, e) : t.handleEvent(e) : t.call(o, n, e), e.cancelBubble) return;
		}
		return o.host && typeof o.host != "string" && !o.host._$host && o.contains(e.target) && c("target", o.host), !0;
	}, u = () => o === a || o.parentNode === a, d = () => {
		for (; o && l() && !u();) o = al(o);
	};
	if (i) i === e.target && (o = al(i)), o && o !== a && d();
	else if (e.composedPath) {
		let t = e.composedPath();
		if (t.length) {
			c("target", t[0]);
			for (let e = 0; e < t.length && (o = t[e], l()); e++) {
				if (o._$host) {
					o = o._$host, d();
					break;
				}
				if (u()) break;
			}
		} else d();
	} else d();
	delete e.target, delete e.currentTarget;
}
function Kl(e, t, n, r) {
	if (jl !== null && zl(e)) {
		if (t && t !== n) {
			let e = Array.isArray(t);
			for (let r of e ? t : [t]) if (r && r.nodeType) {
				if (!zl(r)) return n;
			} else if (e && (typeof r == "string" || typeof r == "number")) return n;
		}
		return t;
	}
	if (t === n) return t;
	if (jl !== null && $.hydrating && t && t.length !== 0) {
		let r = [].concat(n ?? []);
		if ([].concat(t).every((t) => (t === r[0] && r.shift(), t?.parentNode === e)) && !r.length) return t;
	}
	let i = typeof t;
	if (i === "string" || i === "number") {
		let r = typeof n;
		r === "string" || r === "number" ? e.firstChild.data = t : $l(e, n) ? e.textContent = t : (eu(e, n), e.insertBefore(document.createTextNode(t), e.firstChild));
	} else if (t === void 0) tu(e, n, r);
	else if (t.nodeType) Array.isArray(n) ? tu(e, n, r ?? null, t) : n != null && n.nodeType ? n.parentNode === e ? e.replaceChild(t, n) : e.appendChild(t) : n != null && e.firstChild ? e.replaceChild(t, e.firstChild) : e.appendChild(t), (r || t[Ac]) && (t[Ac] = r || e);
	else if (Array.isArray(t)) {
		let i = Array.isArray(n);
		for (let e = 0, r = t.length; e < r; e++) {
			let r = t[e], a = typeof r;
			if (a === "string" || a === "number") {
				let a = i ? n[e] : void 0;
				if (a && a.nodeType === 3) {
					let n = a._$d;
					n !== r && (n !== void 0 || a.data !== "" + r) && (a.data = a._$d = r), t[e] = a;
				} else t[e] = document.createTextNode(r);
			}
		}
		t.length === 0 ? tu(e, n, r) : i ? Vc(e, n, t, r) : (n != null && tu(e, n), Vc(e, [], t));
	}
	return Ml && Ml(e), t;
}
function ql(e) {
	(e = e.currentTarget || e)._$v = null, e.removeEventListener("change", ql, !0);
}
function Jl(e, t) {
	let n = e._$v && e._$v.map;
	if (t != null && t.map ? n || e.addEventListener("change", ql, !0) : n && e.removeEventListener("change", ql, !0), t == null) return e._$v = null, queueMicrotask(() => e.value = t) || (e.value = t);
	e._$v = t, (Ml ||= Yl)(e), queueMicrotask(() => Ml(e));
}
function Yl(e) {
	e && e._$v == null && (e = e.parentNode);
	let t = e && e._$v;
	if (t != null) {
		if (t.map) {
			let n = [...e.options];
			for (let e = 0; e < n.length; e++) n[e].selected = t.some((t) => t == n[e].value);
			t.every((e) => n.some((t) => t.value == e)) && ql(e);
		} else e.value = t, e.selectedIndex > -1 && e.value == t && (e._$v = null);
	}
}
function Xl(e, t, n, r) {
	if (e = Ao(e, {
		skipNonRendered: !0,
		doNotUnwrap: r
	}), r && typeof e == "function") return e;
	if (n && !Array.isArray(e) && (e = [e ?? ""]), jl !== null && $.hydrating && Array.isArray(e)) for (let n = 0, r = e.length; n < r; n++) {
		let r = e[n], i = t && t[n], a = typeof r;
		(a === "string" || a === "number") && i && i.nodeType === 3 && zl(i) && (e[n] = i);
	}
	return e;
}
function Zl() {
	return this[Mc]();
}
function Ql(e, t) {
	if (Array.isArray(e)) for (let n = 0, r = e.length; n < r; n++) Ql(e[n], t);
	else e && e.nodeType && e[Mc] !== t && (e[Mc] = t, Object.defineProperty(e, "_$host", {
		get: Zl,
		configurable: !0
	}));
}
function $l(e, t) {
	if (t == null) return !0;
	if (Array.isArray(t)) return t.length ? e.firstChild === t[0] && e.lastChild === t[t.length - 1] : e.firstChild === null;
	if (t === "") return e.firstChild === null;
	if (t.nodeType) return e.firstChild === t && e.lastChild === t;
	let n = e.firstChild;
	return n !== null && n.nodeType === 3 && e.lastChild === n;
}
function eu(e, t) {
	if (Array.isArray(t)) for (let n = 0; n < t.length; n++) {
		let r = t[n];
		r.parentNode === e && r.remove();
	}
	else if (t.nodeType) t.parentNode === e && t.remove();
	else {
		let t = e.firstChild;
		t && t.nodeType === 3 && t.remove();
	}
}
function tu(e, t, n, r) {
	if (n === void 0) return $l(e, t) ? e.textContent = "" : eu(e, t);
	if (t.length) {
		let i = !1;
		for (let a = t.length - 1; a >= 0; a--) {
			let o = t[a];
			if (r !== o) {
				let t = o[Ac], s = o.parentNode === e && (!t || t === (n || e));
				r && !i && !a ? s ? e.replaceChild(r, o) : e.insertBefore(r, n) : s && o.remove();
			} else i = !0;
		}
	} else r && e.insertBefore(r, n);
	r && (n || r[Ac]) && (r[Ac] = n || e);
}
function nu() {
	return $.getNextContextId();
}
function ru(e) {
	return L(we(), () => iu(e));
}
function iu(e) {
	let t = document.createTextNode(""), n = document.createTextNode(""), r = document.createTextNode(""), i = () => e.mount || document.body, a = ic(() => [n, e.children], {
		ssrSource: "client",
		loadingValue: void 0
	});
	return lc(() => [
		i(),
		a(),
		x()
	], ([, e, a]) => {
		let o = P(i);
		o.appendChild(r);
		let s = L(a, () => cc((n) => (Pl(), Fl(o, e, r, void 0, { host: () => t.parentNode }), n)));
		return () => {
			s();
			let e = n;
			for (; e;) {
				let t = e.nextSibling;
				if (o.removeChild(e), e === r) break;
				e = t;
			}
		};
	}, {
		schedule: !0,
		ssrSource: "client"
	}), uc(i, () => {
		let e = P(i), n = il(t);
		if (n && !n.contains(e)) return tl(e, n), () => nl(e, n);
	}, { ssrSource: "client" }), $.hydrating ? ic(() => t, {
		ssrSource: "client",
		loadingValue: void 0
	}) : t;
}
function au(e, t) {
	return Dc(e, t, ou);
}
function ou(e, t) {
	let n = $.hydrating, r = () => cu(e, P(() => t.is), P(() => t.xmlns)), i = n ? Ll(r) : r();
	return bl(i, t), n && Rl(), i;
}
function su(e) {
	return fc(au(() => e.component), Zs(e, "component"));
}
function cu(e, t = void 0, n = void 0) {
	return n ? document.createElementNS(n, e, { is: t }) : Pc.has(e) ? document.createElementNS(Ic.svg, e) : Fc.has(e) ? document.createElementNS(Ic.mathml, e) : document.createElement(e, { is: t });
}
export { ic as A, Qr as B, Tc as C, fc as D, tc as E, ec as F, x as H, Xs as I, Zs as L, ac as M, sc as N, $s as O, mc as P, ko as R, xc as S, Cc as T, P as V, bl as _, fl as a, Ec as b, zc as c, vl as d, kl as f, yl as g, sl as h, Ol as i, cc as j, uc as k, Fl as l, pl as m, ru as n, hl as o, Yc as p, gl as r, Qc as s, su as t, Bc as u, _l as v, Sc as w, wc as x, Zc as y, qr as z };
