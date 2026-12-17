// \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
}, n = class extends Error {
	constructor(e) {
		let t = Error, n = t.stackTraceLimit;
		n && (t.stackTraceLimit = 0), super(), n && (t.stackTraceLimit = n), this.source = e;
	}
}, r = class extends Error {
	constructor(e, t) {
		try {
			var n = String(t instanceof Error ? t.message : t);
		} catch {}
		super(n, { cause: t }), this.source = e;
	}
};
function i(e) {
	return e instanceof r ? e.cause : e;
}
var a = class extends Error {
	constructor() {
		super("");
	}
}, o = class extends Error {
	constructor() {
		super("");
	}
}, s = 1024, c = 2048, l = 4096, u = 8192, d = 16384, f = 1 << 17, p = 1 << 18, m = 1 << 19, h = 1 << 22, g = 1 << 23, _ = 1 << 20, v = 1024, y = 4096, b = 1 << 18, x = 1 << 21, S = 1 << 22, C = {}, w = typeof Proxy == "function", T = {}, E = Symbol("refresh"), D = Set;
// node_modules/@solidjs/signals/dist/prod/core/owner.js
function ee(e) {
	let t = e.pe;
	for (; t;) t.R |= 32, ee(t), t = t.Ge;
}
var te;
function ne(e) {
	try {
		e();
	} catch (e) {
		te ||= [e], ht();
	}
}
function re(e) {
	let t = te;
	if (te = void 0, t && !e) throw t[0];
}
function O(e, t = !1, n) {
	let r = e.R;
	if (r & 64) return;
	t && (n || e.T === null || e.T.me === null && e.T.Le === null || O(e, !1, !0), e.R = r | 64, e.X && (cn(e), (e.m & 1 && e.T?.Re != null || r & 2048 || Tt.length) && ht()));
	let i = n ? e.T.me : e.pe;
	for (n ? e.T.me = null : e.pe = null; i;) i.l &= -33, Ht(i, ot), Qt(i), i.Me = i, O(i, !0), i = i.Ge;
	if (n || (e.be = 0), t && !n && !(r & 32) && e._parent !== null && !(e._parent.R & 64)) {
		let t = e.Me, n = e.Ge;
		t === null ? e._parent.pe = n : t.Ge = n, n !== null && (n.Me = t), e.Me = null;
	}
	if (ae(e, n), t && e.ze) {
		let t = e.ze;
		e.ze = void 0, ne(t);
	}
}
function ie(e, t) {
	let n = e.pe;
	t.Me = null, t.Ge = n, n !== null && (n.Me = t), e.pe = t;
}
function ae(e, t) {
	let n = t ? e.T.Le : e.ke;
	if (n) {
		if (t ? e.T.Le = null : e.ke = null, Array.isArray(n)) for (let e = n.length - 1; e >= 0; e--) ne(n[e]);
		else ne(n);
	}
}
function oe(e, t) {
	for (; e.l & 4 && e._parent;) e = e._parent;
	if (e.id != null) return ce(e.id, t ? e.be++ : e.be);
	throw Error();
}
function k(e) {
	return oe(e, !0);
}
function se(e, t, n) {
	return e?.id ?? (t ? n?.id : n?.id == null ? void 0 : k(n));
}
function ce(e, t) {
	let n = t.toString(36), r = n.length - 1;
	return e + (r ? String.fromCharCode(64 + r) : "") + n;
}
function A() {
	return Dn ? N : null;
}
function j() {
	return N;
}
function le(e, t = N) {
	return t && (t.ke ? Array.isArray(t.ke) ? t.ke.push(e) : t.ke = [t.ke, e] : t.ke = e), e;
}
function ue(e) {
	return !!(e.R & 64);
}
function de(e = !0) {
	O(this, e), te && !M.Y && re();
}
function fe(e) {
	let t = N, n = e?.transparent ?? !1, r = {
		id: se(e, n, t),
		l: n ? 4 : 0,
		R: 0,
		Qe: !0,
		Ke: t?.Qe ? t.Ke : t,
		pe: null,
		Ge: null,
		Me: null,
		ke: null,
		A: t?.A || T,
		be: 0,
		T: null,
		_parent: t,
		dispose: de
	};
	return t && ie(t, r), r;
}
function pe(e, t) {
	let n = fe(t);
	return _r(n, () => e(de.bind(n, !0)));
}
// node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var me = null, he = null, ge = null, _e = null, ve = null, ye = null, be = null, xe = null, Se = null, Ce = null, we = null, Te = null, Ee = null, De = null;
function Oe(e, t) {
	Ee = e, De = t;
}
var ke = null, Ae = null, je = null, Me = null, Ne = null, Pe = null, Fe = void 0, Ie = [];
function Le(e, t = null) {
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
	return e || Ie.push(n), n;
}
var Re = null, ze = null, Be = null;
function Ve(e, t) {
	if (M.Y && !t || ze !== null) return Ge(e);
	Be === null ? Be = We(e) : Ke(We(e), Be), ht();
}
function He(e) {
	return e.T.Re = We(e.T.Re);
}
function Ue(e) {
	return e = We(e), Ie.indexOf(e) === -1 ? null : e;
}
function We(e) {
	for (; e.eo !== null;) e = e.eo;
	return e;
}
function Ge(e) {
	let t = ze;
	t === null ? ze = e === null ? Le(!1) : We(e) : e !== null && Ke(We(e), t), M.Y || ht();
}
function Ke(e, t) {
	e = We(e), t = We(t), e === t || e.P || t.P || (e.eo = t, t.tt += e.tt, t.nt ||= e.nt, wt(t.ln, e.ln), wt(t.rn[0], e.rn[0]), wt(t.rn[1], e.rn[1]), wt(t.fn, e.fn), e.I !== null && wt(t.I ??= [], e.I), Ie.splice(Ie.indexOf(e), 1));
}
function qe(e) {
	let t = Je;
	Je ??= e;
	let n = e.tt !== 0 || Xe(e.ln, e) || !!ve?.(e);
	return Je = t, n;
}
var Je = null;
function Ye(e, t) {
	let n = e.T?.se;
	if (n === void 0) return !0;
	for (let e of n) {
		let n = e.T?.Re;
		if (n == null || We(n) === t) return !0;
	}
	return !1;
}
function Xe(e, t, n = !1) {
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (!(!(i.m & 1) || i.R & 64 || i.l & 8192 || i.T.Re !== null && He(i) !== t || n && !Ye(i, t))) {
			if (i.i === 1) {
				if (Ze(i, Je ?? t)) return !0;
			} else for (let e = i.o; e !== null; e = e.t) {
				let n = e.u;
				if ((n.i === 1 && n.m & 1 || n.R & 2048 || n.l & 16384 && n.m === 1) && (e.Ne === n.de || n.T?.U != null) && !(n.R & 64) && Ze(n, Je ?? t)) return !0;
			}
		}
	}
	return !1;
}
function Ze(e, t) {
	return !Ce?.(e) && !(e.R & 32 && Qe(e, t));
}
function Qe(e, t) {
	for (; e?.R & 32;) e = e._parent;
	return e?.l & 256 && e.T?.Re != null && He(e) === We(t);
}
var $e = [];
function et(e) {
	$e.push(e);
}
var tt = [];
function nt(e) {
	Ht(e, ot), e.R &= -4, tt.push(e);
}
function rt(e, t) {
	e.l |= 256, it(e, t);
}
function it(e, t) {
	let n = Mn(e);
	n.Re !== t && (n.Re = t, t.ln.push(e));
}
function at(e, t) {
	for (let n = e.pe; n !== null; n = n.Ge) n.T?.Re?.P || (n.X !== void 0 && (n.l & 256 || rt(n, t), n.l |= _), at(n, t));
}
var ot = {
	et: Array(2e3).fill(void 0),
	p: !1,
	Fe: 0,
	Et: 0
}, st = 0, ct = !1, lt = !1, ut = !1, dt = 0, ft = 0, pt = 0;
function mt(e) {
	pt = e;
}
function ht() {
	lt ? yt() : ct || (ct = !0, !dt && !M.Y && queueMicrotask(It));
}
var gt = Symbol.for("solid-js/root-error-hook"), _t = "[REACTIVITY_HALTED]";
function vt(e) {
	if (lt) return;
	lt = !0, re(!0);
	let t = _t, n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(t) : console.error(t, e), n && n(e);
}
function yt() {
	ut || (ut = !0, console.error(_t));
}
var bt = class e {
	rn = [[], []];
	Y = !1;
	flush() {
		if (!this.Y) {
			this.Y = !0, ir(), Re = null, Be = null;
			try {
				rn(), Gt(ot, e._e), this.settle(), st++, ct = ot.Et >= ot.Fe || Tt.length !== 0, this.run(1), this.run(2);
			} finally {
				this.Y = !1, Be = null;
			}
		}
	}
	settle() {
		ge?.() && Gt(ot, e._e);
		let t = ze;
		ze = null, he?.(t);
		let n = t !== null && !t.P ? We(t) : null;
		if (n !== null) {
			let e = Tt.length;
			for (let t = 0; t < e; t++) {
				let e = Tt[t];
				if (!(e.l & 2304) && (e.T === null || e.T.Re === null || !e.T.Re.P)) {
					if (e.ue === C && e.m & 4 && e.i !== 1) continue;
					if (e.ue !== C && !(e.m & 5) && e.T?.me == null && e.T?.Le == null && !e.T?.Te && mr(e, e.le, e.ue)) {
						e.ue = C, e.l &= -129;
						continue;
					}
					rt(e, n);
				}
				e.l & 128 && at(e, n);
			}
			Tt.length = 0, Ee?.(n), tt.splice(0);
		} else {
			Ft();
			for (let e = 0; e < $e.length; e++) {
				let t = $e[e];
				t.T?.U == null && !t.Ae && Zt(t);
			}
		}
		$e.length &&= 0;
		let r = this.rn;
		this.rn = [[], []];
		for (let e = Ie.length - 1; e >= 0; e--) {
			let t = Ie[e];
			qe(t) || (Ie.splice(e, 1), _e?.(t), St(t), e = Ie.length);
		}
		De?.();
		let i = n && Ue(n);
		ke?.(i);
		let a = i !== null;
		for (let e = 0; e < 2; e++) a && wt(i.rn[e], r[e]), this.rn[e] = a || this.rn[e].length ? [].concat(a ? [] : r[e], this.rn[e]) : r[e];
		if (tt.length !== 0) {
			let e = tt.splice(0).sort((e, t) => e.he - t.he);
			for (let t = 0; t < e.length; t++) e[t].R & 64 || kn(e[t]);
		}
		we?.();
	}
	run(e) {
		let t = this.rn[e - 1];
		t.length && (this.rn[e - 1] = [], Lt(t, e));
	}
	enqueue(e, t, n = Re) {
		e && (n?.P ? n : this).rn[e - 1].push(t), ht();
	}
	notify(e, t, n, r) {
		return xe?.(e, n & t, r) ? !0 : t & 1 ? (n & 1 && Re === null && Ge(null), !0) : !1;
	}
};
function xt(e) {
	let t;
	for (let n = 0; n < e.fn.length; n++) {
		let r = e.fn[n], i = r.T?.U?.source;
		if (!(r.R & 64 || r.m & 2 && (r.i || !(r.l & 8388608)) && i !== r && (i?.m ?? 2) & 2) && r.R & 2048) {
			t = 1, e.P || (r.R &= ~c), r.Ae = !1;
			for (let e = r.pe; e !== null; e = e.Ge) e.i && (e.Ae = !1);
			ye?.(r), Rt(r);
		}
	}
	return e.fn.length = 0, t;
}
function St(e) {
	let t = xt(e);
	for (let t = 0; t < e.ln.length; t++) {
		let n = e.ln[t];
		n.T.Re !== null && He(n) === e && (n.T.Re = null, Pt(n));
	}
	ze === e && (ze = null), t ? M.rn[1].push(() => Ct(e)) : Ct(e);
}
function Ct(e) {
	for (let t = 0; t < 2; t++) wt(M.rn[t], e.rn[t]), e.rn[t] = [];
}
function wt(e, t) {
	for (let n = 0; n < t.length; n++) e.push(t[n]);
}
var Tt = [];
function Et(e, t) {
	t.fn.push(e), e.R |= c;
}
function Dt(e) {
	Tt.push(e), M.Y || $n();
}
var Ot = 0;
function kt() {
	Ot++;
}
function At(e) {
	e.we = Ot;
	let t = !!(e.l & 512) && e.T?.De !== void 0;
	for (let n = e.o; n !== null; n = n.t) {
		let r = n.u;
		r.R & 4 && n.Ne === r.de && (n !== r._ || !e.X) && (r.R |= l), t && r.l & 8 ? r.R |= 256 : (Rt(r), r.R & 8388608 && Wt(r._parent, 1));
	}
}
function jt(e) {
	e.Ae = !0, M.enqueue(e.i, e.W ??= bt.q.bind(null, e));
}
function Mt(e) {
	return e.ue !== C && (e.le = e.ue, e.ue = C);
}
function Nt(e) {
	return !(e.m & 4) && !!e.T?.Ee && !e.T.Ve && (e.ue = C, !0);
}
function Pt(e) {
	if (!e.X) {
		e.l &= -385, Mt(e);
		return;
	}
	let t = !!(e.m & 1) && (e.ue === C || Nt(e)), n = e.l & x;
	if (!t && e.T && (e.T.Te = null), e.l = t ? e.l & -1048833 | v : e.l & -3147137, n) {
		let t = e.ue;
		e.ue = C, e.ie = st + 1, Tn(e, 2, t);
	} else Mt(e) && (e.m &= -5, e.T != null && (e.T.Ve = !1, e.T.je = C), e.i && e.i !== 3 && jt(e));
	e.Ie = !1, e.R &= ~s, e.T?.U ?? Zt(e), e.m & 1 || (e.m &= -5), t || e.T == null || e.T.me === null && e.T.Le === null || bt.Ce(e, !1, !0);
}
function Ft() {
	for (let e = 0; e < Tt.length; e++) {
		let t = Tt[e];
		t.l & 2304 || Pt(t);
	}
	Tt.length = 0;
}
var M = new bt();
function It(e) {
	if (ft > 0) return e ? e() : void 0;
	if (e) {
		dt++;
		try {
			return e();
		} finally {
			try {
				It();
			} finally {
				dt--;
			}
		}
	}
	if (!M.Y && !lt) {
		for (; ct;) M.flush();
		re();
	}
}
function Lt(e, t) {
	for (let n = 0; n < e.length; n++) e[n](t);
}
// node_modules/@solidjs/signals/dist/prod/core/heap.js
function Rt(e) {
	ot.Fe > e.he && (ot.Fe = e.he), Bt(e, ot);
}
function zt(e, t) {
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
function Bt(e, t) {
	let n = e.R;
	n & 12 || (n & 1 ? e.R = n & -4 | 10 : (e.R = n | 8, t.p && Wt(e)), n & 16 || zt(e, t));
}
function Vt(e, t) {
	let n = e.R;
	n & 28 || (e.R = n | 16, zt(e, t));
}
function Ht(e, t) {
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
function Ut(e) {
	if (!e.p) {
		e.p = !0;
		for (let t = 0; t <= e.Et; t++) for (let n = e.et[t]; n !== void 0; n = n.ve) n.R & 8 && Wt(n);
	}
}
function Wt(e, t = 2) {
	let n = e.R;
	if (!((n & 3) >= t)) {
		e.R = n & -4 | t;
		for (let t = e.o; t !== null; t = t.t) Wt(t.u, 1);
	}
}
function Gt(e, t) {
	for (e.p = !1, e.Fe = 0; e.Fe <= e.Et; e.Fe++) {
		let n = e.et[e.Fe];
		for (; n !== void 0;) n.R & 8 ? t(n) : Kt(n, e), n = e.et[e.Fe];
	}
	e.Et = 0;
}
function Kt(e, t) {
	Ht(e, t);
	let n = e.he;
	for (let t = e.C; t; t = t.G) {
		let e = t.S;
		e.X && e.he >= n && (n = e.he + 1);
	}
	if (e.he !== n) {
		e.he = n, qt(e, n);
		for (let n = e.o; n !== null; n = n.t) n.u !== e._parent && Vt(n.u, t);
	}
}
function qt(e, t) {
	for (let n = e.pe; n; n = n.Ge) if (n.Qe) qt(n, t);
	else if (n.he <= t) {
		let e = n.R & 24;
		Ht(n, ot), n.he = t + 1, e && (e & 8 ? Bt : Vt)(n, ot), qt(n, t + 1);
	}
}
// node_modules/@solidjs/signals/dist/prod/core/graph.js
var Jt;
function Yt(e) {
	Jt = e;
}
function Xt(e) {
	let t = e.S, n = e.G, r = e.t, i = e.en;
	return r === null ? t.Ze = i : r.en = i, i === null ? (t.o = r, r === null && (t.l & 4096 ? Jt(t) : t.T?.Ye && ne(t.T.Ye), t.X && t.l & 32 && !(t.R & 32) && !(t.m & 1) && ($t ? $t.push(t) : tn(t)))) : i.t = r, n;
}
function Zt(e) {
	let t = e._, n = t === null ? e.C : t.G;
	if (n !== null) {
		do
			n = Xt(n);
		while (n !== null);
		t === null ? e.C = null : t.G = null;
	}
}
function Qt(e) {
	e.C && (e._ = null, Zt(e));
}
var $t = null, en = (e) => $t = e;
function tn(e) {
	Ht(e, ot), Qt(e), O(e, !0);
}
var nn = new D();
function rn() {
	if (nn.size !== 0) {
		for (let e of nn) !e.o && e.l & 32 && !(e.m & 1) && !(e.R & 96) && tn(e);
		nn.clear();
	}
}
function an(e, t) {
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
	n === null ? t.C = o : n.G = o, a === null ? e.o = o : a.t = o, kt();
}
// node_modules/@solidjs/signals/dist/prod/core/async.js
function on(e, t) {
	return !e.T?.se?.has(t) && ((Mn(e).se ??= new D()).add(t), !0);
}
function sn(e, t) {
	let n = e.T?.se;
	return n?.delete(t) ? (n.size || (e.T.se = void 0), !0) : !1;
}
function cn(e) {
	e.T !== null && (e.T.Ee = null);
}
function ln(e) {
	e.T !== null && (e.T.se = void 0);
}
function un(e, t) {
	for (let n = e.C; n; n = n.G) {
		let e = n.S;
		if (e === t || e.T?.se?.has(t)) return !0;
	}
	return !1;
}
function dn(e, t) {
	Mn(e).fe = !0, t.source && on(e, t.source), e.m & 2 || fn(e, t.source, t);
}
function fn(e, t, r) {
	if (!t) {
		e.T !== null && (e.T.U = null);
		return;
	}
	let i = r instanceof n && r.source === t ? r : e.T?.U;
	Mn(e).U = i instanceof n && i.source === t ? i : new n(t);
}
function pn(e, t) {
	for (let n = e.o; n !== null; n = n.t) t(n.u, n);
}
function mn(e, t) {
	let n = new D(), r = (e) => {
		let i = n.has(e);
		t(e, i) !== !1 && !i && (n.add(e), pn(e, r));
	};
	pn(e, r);
}
function hn(e) {
	e.X && e.l & 32 && !e.o && !(e.R & 32) && !(e.m & 1) && (e.R & 8 ? e.R |= h : tn(e));
}
function gn(e) {
	let t;
	if (mn(e, (e, n) => {
		!n && !e.o && e.l & 32 && (t ??= []).push(e);
	}), t) for (let e of t) hn(e);
}
function _n(e, t, n) {
	return !(e.l & 256 || n && e.R & 16384 && M.Y && !e.rr) || Re ? !1 : (ln(e), e.T && (e.T.fe = !1), (e.m &= 6) & 2 || fn(e), e.ue = t instanceof r ? t : new r(e, t), e.l |= 128 | x, yn(e), ht(), !0);
}
function vn(e, t) {
	let n = !1;
	mn(e, (e, r) => {
		!r && e.T?.U === t && (Rt(e), n = !0);
	}), n && ht();
}
function yn(e, t = e) {
	sn(e, t);
	let n = !1, r;
	if (mn(e, (i, a) => {
		if (a || t !== e && un(i, t) || !sn(i, t)) return !1;
		i.ie = st;
		let o = i.T?.se?.values().next().value, s = i.m & 2;
		o ? s || fn(i, o) : (i.m &= -2, s || fn(i), i.l & 256 && Ge(He(i)), i.T?.fe ? (Rt(i), n = !0) : Ee && i.rr?.st(), i.T !== null && (i.T.fe = !1), !i.o && i.l & 32 && (r ??= []).push(i), Me?.(i, e));
	}), r) for (let e of r) hn(e);
	n && ht();
}
function bn(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
function xn(e) {
	let t = e.T?.Se;
	t != null && (e.T.Se = null, t());
}
function Sn(e, t, r, i) {
	let a = !1, o = !1;
	if (typeof t == "object" && t && qn(() => {
		a = t[Symbol.asyncIterator], o = !a && bn(t);
	}), !o && !a) return e.T !== null && (e.T.Ee = null), e.Ie = !1, t;
	Mn(e).Ee = t, e.T.ce = pt || 2147483647, e.T.se = void 0;
	let s, c = (r) => {
		if (e.T?.Ee !== t) return;
		let a = r instanceof n;
		a && e.Ie ? (cn(e), dn(e, r), e.ie = st) : ((a || !_n(e, r)) && (Tn(e, a ? 1 : 2, r), a || O(e, !1, !0)), a && yn(e), e.ie = st, a || gn(e), i?.(r, a));
	}, l = (n, i) => {
		if (e.T?.Ee !== t || e.R & 2) return;
		let a = je && Tt.some((e) => e.ue !== C), o = e.m & 4;
		if (wn(e), r) {
			try {
				r(n);
			} catch (e) {
				c(e);
				return;
			}
			e.l & 256 || (e.T.Te = null, e.l &= ~v), o && wn(e, !0);
		} else hr(e, () => n);
		e.ue === C && (e.Ie = !1, Zt(e)), yn(e), ht(), (i || !a) && It(), i?.();
	}, u = () => e.l & 32 && !e.o && !(e.m & 1) ? (tn(e), !0) : !1, d = (n, r) => {
		let i = n[Symbol.asyncIterator](), a = !1, o = !1, d = !r, f = () => {
			if (!o) {
				o = !0;
				try {
					let e = i.return?.();
					bn(e) && e.then(void 0, () => {});
				} catch {}
			}
		};
		le(f, r), Mn(e).Se = f;
		let p = () => {
			try {
				u() || m();
			} catch (e) {
				c(e);
			}
		}, m = () => {
			let n, r, f = !1, h = !1, g = !0, _ = i.next();
			if ((bn(_) ? _ : { then: (e) => void e(_) }).then((r) => {
				if (g && d) n = r, f = !0, r.done && (o = !0);
				else if (e.T?.Ee !== t) return;
				else r.done ? (o = !0, a ? (ht(), It()) : l(void 0), u()) : (a = !0, l(r.value, p));
			}, (n) => {
				g && d ? (r = n, h = !0) : e.T?.Ee === t && (o = !0, c(n), u());
			}), g = !1, h) {
				if (o = !0, c(r), d) throw r;
				return !0;
			}
			return f && !n.done ? (s = n.value, a = !0, m()) : f && n.done;
		}, h = m();
		return d = !1, a || h;
	}, f = null, p = (e, t) => {
		let n = !1;
		if (typeof e == "object" && e && qn(() => {
			n = e[Symbol.asyncIterator];
		}), !n) return !1;
		s = void 0;
		let r = d(e, t);
		return t || (f = r), !0;
	};
	if (o) {
		let n = !1, r = !1, i, a = !0;
		if (t.then((r) => {
			if (a) s = r, n = !0;
			else {
				try {
					if (e.T?.Ee === t && !(e.R & 64) && p(r, e)) return;
					l(r);
				} catch (e) {
					c(e);
				}
				u();
			}
		}, (e) => {
			a ? (i = e, r = !0) : (c(e), u());
		}), a = !1, r) throw c(i), i;
		n ? p(s) || (e.Ie = !1) : f = !1;
	}
	if (a && p(t), f !== null) {
		if (!f) {
			if (e.Ie) return e.le;
			throw new n(N);
		}
		e.Ie = !1;
	}
	return s;
}
function Cn(e, t = !1) {
	e.T?.se && ln(e), e.T?.fe && (e.T.fe = !1), e.m = t ? 0 : e.m & 4, e.T?.U && fn(e);
	let n = Vn(e);
	n && n.call(e);
}
function wn(e, t = !1) {
	let n = e.T?.se;
	n && (n.delete(e), n.size) ? (e.T.fe = !1, t && (e.m = 1), fn(e, n.values().next().value)) : Cn(e, t);
}
function Tn(e, t, i) {
	t === 2 && !(i instanceof r) && !(i instanceof n) && (i = new r(e, i));
	let a = t === 1 && i instanceof n && i.source;
	a ? (e.m & 2 && (e.T.Te = e.T.U), on(e, a)) : ln(e), e.m = t | (t === 2 ? e.m & 12 ? 8 : 0 : t === 1 && e.m & 8 ? 4 : e.m & 4), a ? fn(e, a, i) : Mn(e).U = i;
	let o = Vn(e);
	o ? o.call(e) : En(e, t, i);
}
function En(e, t, r) {
	let i = t === 1 && r instanceof n && r.source;
	pn(e, (n, a) => {
		n.ie = st, n.l & 16384 || t === 1 && a.Ne !== n.de ? (t !== 1 && sn(n, e) && yn(n, e), Rt(n), ht()) : i && n.T?.se?.has(i) ? Re === null && (n.l & 2304) == 256 && M.Y && !Se?.(n, i.ie === st) && Ge(He(n)) : (i || t !== 1 && (n.T?.U !== r || n.T?.se)) && (Dt(n), t !== 1 || (n.l & 2304) != 256 || n.i || Ge(He(n)), Tn(n, t, r), n.rr?.st(t, r));
	});
}
bt._e = (e) => {
	e.i === 3 ? (Ht(e, ot), e.Ae = !0, M.enqueue(2, e.Z)) : e.R & 32 && !(e.R & 65536) ? nt(e) : kn(e);
}, bt.Ce = O;
var Dn = !1, N = null, On;
function kn(e, t = !1) {
	kt();
	let r = e.i, i, a = Re, o = me && (On = t && (a || On)), s = e.l & x;
	if (!t) {
		if (Ht(e, ot), e.T !== null && (e.T.Ee = null, xn(e)), e.l & 256) {
			let t = He(e);
			t.P || e.l & 524288 || (e.l & 8421376 ? t !== ze && !(e.m & 4 || e.l & 1048576) && (e.ue !== C && At(e), e.ue = C, e.l &= -257) : Ve(t, Se?.(e, e.m & 4)));
		}
		if (r === 3 || e.l & 128) {
			let t = $t;
			en(i = []), O(e), en(t);
		} else (e.pe !== null || e.ke !== null) && Ln(e);
		e.l & 2097152 && (e.ue = C, e.l ^= x);
	}
	let g = e.m & 4, _ = e.m & 2 && e.T?.U, v = !!(e.m & 1) && e.T?.se, y = e.T?.se?.has(e), b = !1, S = !!(e.R & 8192) && !((e.m & 1 || e.ue !== C && !(e.R & 1024)) && e.T !== null && !e.T.Ve), w = N;
	N = e, e._ = null, e.de++;
	let T = e.R & h;
	e.R = 4 | e.R & (32 | u), e.ie = st;
	let E = e.ue === C ? e.le : e.ue, D = e.he, ee = !1, te = !1, ne = Dn;
	Dn = !0;
	try {
		if (e.l & 64) E = e.X(E), e.T !== null && (e.T.Ee = null), e.Ie = !1;
		else {
			let t = e.T?.Ee, n = e.X(E), r = typeof n == "object" && !!n, i = e.T?.Ee !== t;
			E = i || !r ? n : Sn(e, n), !i && !r && (e.T !== null && (e.T.Ee = null), e.Ie = !1);
		}
		e.m === 0 && e.T === null || Cn(e, t);
	} catch (t) {
		let r = t instanceof n;
		if (r && e.Ie) dn(e, t);
		else if ((r || !(b = _n(e, t, !0))) && (r && (Mn(e).fe = !0), Tn(e, r ? 1 : 2, t), r && y && !e.T?.Ee && yn(e)), (r || b) && v) for (let t of v) t !== e && !(e.T?.se?.has(t) && (t.m & 1 || un(e, t))) && yn(e, t);
	} finally {
		if (Dn = ne, ee = (e.R & l) !== 0, te = !!(e.R & (o ? a || r || !(e.m & 1) ? 128 | d : 0 : 128)), e.R = e.R & (96 | c | d | f | p | m) | (t ? e.R & 256 : 0), N = w, i) for (let e of i) hn(e);
		e.T !== null && (e.T.Ve = S && !!(e.m & 1));
	}
	if (e.R & 64) {
		Qt(e), cn(e);
		return;
	}
	let re = !!e.T?.U || b;
	if (!re) {
		let n = e.ue === C, i = n ? e.le : e.ue, a = ze ?? Be, c = n && g && !r || !!e.T?.Te || !!(_ && a) || !!s || !mr(e, i, E);
		if (r && c && !(e.R & 262144 && !e.Ae && Object.is(e.ge, E)) && n && (e.Ae = !e.T?.U, t || M.enqueue(r, e.W ??= bt.q.bind(null, e), null)), !re) {
			if (c) (t ? !(a !== null && (te || In(w)?.R & 128)) : r && e.ue === C) ? e.le = E : (e.ue = E, _ && (e.T.Te = _), t && (rt(e, a), e.m |= 4, Se?.(e, !o && ze))), e.o !== null && At(e);
			else if (e.he != D) for (let t = e.o; t !== null; t = t.t) Vt(t.u, ot);
		}
		if (!c && !e.T?.U && (_ && vn(e, _), v)) for (let t of v) t !== e && yn(e, t);
		y && !(e.m & 5) && yn(e);
	}
	if (t && te && e.m & 1) {
		let t = ze ?? Be;
		t && !t.P && (r && Se?.(e) === 2 || rt(e, t));
	}
	e.T?.U || e.ue !== C || r && e.Ae || (t || r === 3 ? Zt(e) : et(e)), (e.ue !== C || e.T !== null && (e.T.me !== null || e.T.Le !== null) || e.m & 5 && (!t || e.m & 1)) && (e.l |= 128, Dt(e)), ee && (Rt(e), ht()), T && hn(e);
}
function An(e) {
	if (!(e.R & 68)) {
		if (e.R & 1) for (let t = e.C; t; t = t.G) {
			let n = t.S;
			if (n.X && An(n), e.R & 2) break;
		}
		(e.R & 2 || e.T?.U && e.ie < st && !e.T?.Ee) && kn(e), e.R &= 376 | s | c | d | f | p | m;
	}
}
function jn(e, t) {
	let n = t?.transparent ?? !1, r = typeof t == "object" && !!t && "loadingValue" in t, i = {
		id: se(t, n, N),
		l: (n ? 4 : 0) | !!t?.ownedWrite | (!N || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.ae ? 2 : 0) | (t?.xe ?? 0),
		ye: t?.equals ?? Wn,
		ke: null,
		A: N?.A ?? T,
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
		_parent: N,
		Ge: null,
		Me: null,
		pe: null,
		R: t?.lazy ? 512 : 0,
		m: r ? 0 : 4,
		ie: st,
		ue: C,
		we: -1,
		Ie: r,
		T: null
	};
	return t?.unobserved && (Mn(i).Ye = t.unobserved), Hn(i, t), i;
}
function Mn(e) {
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
		je: C,
		Be: -1,
		ce: 0,
		Ue: !1,
		I: 0,
		Te: null
	};
}
function Nn(e, t) {
	e.R |= 128, (t.m & 4 || e.i !== 1) && Ve(He(t), !e.i && e.m & 4 || Se?.(e));
}
function Pn(e, t) {
	let n = Ae && e.l & 32768, r = me && Re !== null;
	if (!(n && Pe(e, t)) && !((!r || e.m & 4 && t.m & 1) && !n && (!(e.l & 1 << 23) || t.l & 1024))) {
		let i = He(t);
		if (r && Re.over && We(Re.over) === i && !n) return !1;
		if (!(!r && i === ze && !n || Fn(e, i))) return Et(e, i), (r || n) && be(e, t), !0;
	}
	return Nn(e, t), !1;
}
function Fn(e, t) {
	return (e.m & 4 || e.l & 1048576) && e.l & 256 && He(e) === t;
}
function In(e) {
	return e !== null && e.Qe ? e.Ke : e;
}
function Ln(e) {
	ee(e);
	let t = Mn(e);
	t.Le = e.ke, t.me = e.pe, e.ke = null, e.pe = null, e.be = 0;
}
function Rn(e, t, n, r, i) {
	let a = i?.transparent ?? !1, o = {
		id: se(i, a, N),
		l: r << 23 | (a ? 4 : 0) | !!i?.ownedWrite | (i?.sync ? 64 : 0) | (i?.xe ?? 0),
		ye: !1,
		ke: null,
		A: N?.A ?? T,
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
		_parent: N,
		Ge: null,
		Me: null,
		pe: null,
		R: 512,
		m: 4,
		ie: st,
		ue: C,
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
	return i?.unobserved && (Mn(o).Ye = i.unobserved), Hn(o, eee), o;
}
var zn = null;
function Bn(e) {
	zn = e;
}
function Vn(e) {
	return e.i ? zn : null;
}
var eee = { lazy: !0 };
function Hn(e, t) {
	e.We = e;
	let n = N?.Qe ? N.Ke : N;
	N && ie(N, e), n && (e.he = n.he + 1), Fe?.(e), !t?.lazy && kn(e, !0);
}
function Un(e, t) {
	let n = {
		ye: t?.equals ?? Wn,
		l: +!!t?.ownedWrite | (t?.ae ? 2 : 0),
		le: e,
		o: null,
		Ze: null,
		ie: st,
		ue: C,
		we: -1,
		T: null
	};
	return t?.unobserved && (Mn(n).Ye = t.unobserved), n;
}
function Wn(e, t) {
	return e === t;
}
function Gn(e, t, n, r, i) {
	return {
		ye: t,
		l: 1 | y,
		le: e,
		o: null,
		Ze: null,
		ie: st,
		ue: C,
		we: -1,
		T: null,
		O: n,
		Xe: r,
		acc: i,
		px: void 0,
		pxv: void 0
	};
}
var Kn = null;
function qn(e, t) {
	let n = Dn;
	Dn = !1;
	try {
		return e();
	} finally {
		Dn = n;
	}
}
var Jn = 0;
function Yn(e) {
	Jn++;
	try {
		qn(e);
	} finally {
		Jn--;
	}
}
function Xn(e, t) {
	if (e.R & 512) e.R &= -513, kn(e, !0);
	else if (e.R & 64 && e.l & 32) {
		let t = e._parent;
		if (t !== null) {
			if (t.R & 64) {
				e.l &= -33;
				return;
			}
			e.R & 32 || ie(t, e);
		}
		kn(e, !0);
	}
}
function Zn(e, t) {
	return !t || e.ue === C || t.l & 16;
}
var Qn = !1;
function $n() {
	Qn = !0;
}
function er(e) {
	return M.Y || e.ue === C || e.l & 4194304 ? C : e.l & 256 ? e.T.Be === st ? e.T.je : C : e.le;
}
function tr(e) {
	let t = e.T;
	t.Be !== st && (t.je = e.ue, t.Be = st, Qn = !0);
}
var nr = [];
function rr(e) {
	return e.R |= l, !0;
}
function ir() {
	if (Qn = !1, nr.length !== 0) {
		for (let e of nr) e.l &= ~S;
		nr.length = 0;
	}
}
function ar(e, t) {
	e.he >= ot.Fe || e.R & 1 ? (Wt(t), Ut(ot), An(e)) : t.l & 65536 && An(e);
	let n = e.he;
	e._parent === t ? e.R |= g : n >= t.he && qt(t, t.he = n + 1);
}
function or() {
	return N.R & c;
}
function sr(e) {
	let t = N;
	if (t?.Qe && (t = t.Ke), Kn !== null) return Kn(e, t);
	if (typeof e.X == "function" && Xn(e), !e.X && e.T?.De === void 0 && (!Qn || e.ue === C) && !(e.l & 2048)) return t && (Dn && an(e, t), e.l & 256 && !(t.l & 16) && Pn(t, e)) || !t || e.ue === C || t.l & 16 || e.ue === e.le && Object.is(e.ue, e.le) ? e.le : (ur(t), e.ue);
	let n = !1;
	if (t && (Dn && (an(e, t), e.X && ar(e, t)), e.l & 256 && !(e.l & 2048) && !(t.l & 16) && (e.m & 4 ? Nn(t, e) : n = Pn(t, e))), e.m & 1 && !n) {
		if (t) {
			if (!(t.l & 16) || e.m & 4) throw !Dn && e !== t && an(e, t), e.T?.U;
		} else if (e.m & 4) throw e.T?.U;
	}
	if (e.X && e.m & 2) {
		if (Dn && e.ie < st && !(e.R & 32)) return kn(e), sr(e);
		throw !n && e.l & 2097152 && lr(e, t), e.T?.U;
	}
	(n || !t) && cr(e);
	let r = lr(e, n ? null : t);
	return !t && typeof e.X == "function" && e.l & 32 && !(e.m & 1) && !e.o && (nn.add(e), ht()), r;
}
function cr(e) {
	if (e.T?.Te) throw e.T.Te;
}
function lr(e, t) {
	if (e.ue !== C && e.m & 4 && (!t || t.l & 16)) {
		if (Jn > 0) {
			let t = In(N);
			if (t && e.l & 256 && Fn(t, He(e))) return e.ue;
		}
		throw new n(null);
	}
	let r = t && Qn ? er(e) : C;
	if (r !== C) return rr(t), r;
	if (Zn(e, t)) return e.le;
	if (ur(t, e), e.l & 2097152) throw e.ue;
	return e.ue;
}
function ur(e, t) {
	t?.m & 4 || (e.R |= d);
}
function dr(e, t) {
	return ze === null || Fn(e, ze) || (t?.l & 2304) == 256 ? !1 : (Et(e, ze), !0);
}
function fr(e) {
	M.Y || e.l & 4194304 || (e.l |= S, nr.push(e));
}
var pr = null;
function mr(e, t, r) {
	if (e.ye === Wn) return t === r;
	try {
		return e.ye && e.ye(t, r);
	} catch (t) {
		if (!(t instanceof n)) return Tn(e, 2, t), !0;
	}
}
function hr(e, t) {
	pr !== null && pr(e);
	let n = e.ue === C ? e.le : e.ue;
	if (typeof t == "function" && (t = t(n)), e.l & 256 && Ge(He(e)), !(e.m & 4 || e.T?.Te || !mr(e, n, t))) return t;
	let r = e.ue !== C;
	return r ? e.l & 256 && !M.Y && tr(e) : Dt(e), e.ue = t, N !== null && fr(e), e.X !== void 0 && (e.ie = st), r && e.we === Ot || (At(e), ht()), t;
}
function gr(e, t) {
	let n = e.l & 256 && !(e.R & 1024) && He(e) !== ze;
	if (n && typeof t == "function") {
		let n = t(e.le);
		t = () => n;
	}
	return e.m & 2 && (e.T.Te = e.T.U, Tn(e, 0)), t = hr(e, t), e.l &= ~x, n ? (e.R = e.R & -2 | 2, Bt(e, ot), ht()) : e.ue !== C && (e.R |= s), t;
}
function _r(e, t) {
	let n = N, r = Dn;
	N = e, Dn = !1;
	try {
		return t();
	} finally {
		N = n, Dn = r;
	}
}
function vr(e, t = !0) {
	try {
		return e();
	} finally {}
}
// node_modules/@solidjs/signals/dist/prod/core/identities.js
var yr = null;
// node_modules/@solidjs/signals/dist/prod/core/context.js
function br(e, t = j()) {
	let n;
	if (t && (n = t.A[e.id]), n === void 0 && (n = e.defaultValue), n === void 0) throw new o();
	return n;
}
function xr(e, t, n = j()) {
	if (!n) throw new a();
	n.A = {
		...n.A,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}
// node_modules/@solidjs/signals/dist/prod/core/effect.js
function Sr(e, t, n, r) {
	let i = Rn(e, t, n, r?.user ? 2 : 1, r);
	kn(i, !0), r?.defer ? Mt(i) : i.ue === C && (i.T?.Re?.P || i.i === 2 || r?.schedule ? M.enqueue(i.i, Tr.bind(null, i), i.T?.Re) : Tr(i, 0));
}
function Cr() {
	let e = this.m, t = this.T?.U;
	if (e & 2) {
		if (M.notify(this, 1, 0), this.i === 2) {
			this.m & 2 && jt(this);
			return;
		}
		wr(this, i(t));
	} else this.i === 2 ? e & 1 && this.Ae && !t?.source?.T?.Ve && (Mn(this).fe = !(this.Ae = !1)) : this.i === 1 && M.notify(this, 3, e, t);
}
function wr(e, t, n) {
	if (!M.notify(e, 2, 2)) throw vt(t), t;
}
function Tr(e, t) {
	if (!e.Ae || e.R & 64 || t && Te?.(e) || t && Ne?.(e)) return;
	if (e.m & 2 && e.i === 2) {
		let t = i(e.T?.U);
		e.ge = e.le, e.Ae = !1;
		try {
			e.Je ? e.Je(t, () => {
				let t = e.ze;
				e.ze = void 0, t?.();
			}) : console.error(t);
		} catch (t) {
			wr(e, t);
		}
		return;
	}
	let n = e.T?.U == null, a = e.ze;
	e.ze = void 0;
	try {
		a?.(), e.ze = e.qe(e.le, e.ge);
	} catch (t) {
		Mn(e).U = new r(e, t), e.m |= 2, wr(e, t);
	} finally {
		e.ge = e.le, e.Ae = !1, n && Zt(e);
	}
}
bt.q = Tr;
function Er(e, t) {
	let n = !1, r, i = () => {
		if (!a.Ae || a.R & 64 || Te?.(a)) return;
		let e = Ot;
		n = !1;
		try {
			a.Ae = !1, kn(a);
		} finally {}
		for (let t = a.C; t !== null; t = t.G) {
			let o = t.S;
			if (o.ue !== C && !(o.l & 2048) && (o.ue !== o.le || !Object.is(o.ue, o.le))) {
				if (o.l & 256) n || (n = !0, He(o).rn[1].push(r ||= () => {
					n && (a.Ae = !0, i());
				}));
				else if (o.we <= e || o.X) {
					Rt(a), ht();
					break;
				}
			}
		}
	}, a = jn(() => {
		let t = a.ze;
		a.ze = void 0, t?.();
		let n = vr(e);
		a.ze = n;
	}, {
		...t,
		lazy: !0
	});
	a.ze = void 0, a.l = a.l & -33 | 16, a.Ae = !0, a.i = 3, a.Z = i, Rt(a), ht();
}
Bn(Cr);
// node_modules/@solidjs/signals/dist/prod/store/types.js
var Dr = Symbol(0), Or = Symbol(0), P = Symbol(0), kr = Symbol(0), Ar = Symbol(0), jr = /* @__PURE__ */ new WeakSet(), Mr = !1;
function Nr(e) {
	return Mr && jr.has(e);
}
function Pr(e) {
	if (Rr(e)) {
		if (e[P] !== void 0) return;
		Mr = !0, jr.add(e);
	}
}
function Fr(e) {
	if (Array.isArray(e)) for (let t = 0, n = e.length; t < n; t++) Pr(e[t]);
	else for (let t in e) Pr(e[t]);
}
var Ir = Object.prototype, Lr = /* @__PURE__ */ new WeakMap();
function Rr(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return !1;
	let t = Object.getPrototypeOf(e);
	if (t === Ir || t === null || Array.isArray(e)) return !0;
	let n = Lr.get(t);
	return n === void 0 && (n = Object.prototype.toString.call(e) === "[object Object]" && (typeof Node > "u" || !(e instanceof Node)), Lr.set(t, n)), n;
}
function zr(e) {
	return Reflect.ownKeys(e).filter((t) => Object.prototype.propertyIsEnumerable.call(e, t));
}
var Br = !1;
function Vr(e) {
	Br = e;
}
var Hr = null;
function Ur(e) {
	Hr = e;
}
// node_modules/@solidjs/signals/dist/prod/signals.js
function Wr(e) {
	return le(e);
}
function Gr(e) {
	let t = sr.bind(null, e);
	return t[E] = e, t;
}
function Kr(e, t) {
	if (typeof e == "function") {
		let n = jn(e, t);
		return n.l &= -33, [Gr(n), gr.bind(null, n)];
	}
	let n = Un(e, t);
	return yr !== null && yr(n), [Gr(n), hr.bind(null, n)];
}
function qr(e, t) {
	return Gr(jn(e, t));
}
function Jr(e, t, n) {
	Sr(e, t.effect || t, t.error, {
		user: !0,
		...n
	});
}
function Yr(e, t, n) {
	Sr(e, t, void 0, n);
}
function Xr(e) {
	let t = j();
	t && !(t.l & 16) ? Er(() => qn(e), void 0) : M.enqueue(2, function t() {
		if (ot.Et >= ot.Fe) return M.enqueue(2, t);
		e();
	});
}
// node_modules/@solidjs/signals/dist/prod/map.js
function Zr(e, t, n) {
	let r = typeof n?.keyed == "function" ? n.keyed : void 0, i = t.length > 1, a = t, o = {
		H: fe(),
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
	}, s = jn(ri.bind(o), void 0);
	return s.l &= -33, Gr(s);
}
var Qr = { ownedWrite: !0 };
function tee(e, t, n, r) {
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
	return $r(e, t, n, r, o, s, c);
}
function $r(e, t, n, r, i, a, o) {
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
function ei(e, t, n, r, i, a, o, s, c) {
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
function ti(e, t, n, r, i, a, o, s, c) {
	let l = e.ln, u = e.ct, d = e.lt, f = e.it, p = n - f, m, h;
	if (p > 0) for (l.length = n, u && (u.length = n), d && (d.length = n), m = f - 1, h = n - 1; m > i; m--, h--) l[h] = l[m], u && (u[h] = u[m]), d && (d[h] = d[m]);
	else if (p < 0) {
		for (m = i + 1, h = a + 1; m < f; m++, h++) l[h] = l[m], u && (u[h] = u[m]), d && (d[h] = d[m]);
		l.length = n, u && (u.length = n), d && (d.length = n);
	}
	for (h = r; h <= a; h++) l[h] = o[h - r], u && ni(u[h] = s[h - r], t[h]), d && hr(d[h] = c[h - r], h);
	for (h = a + 1; h < n; h++) u && ni(u[h], t[h]), d && p !== 0 && hr(d[h], h);
}
var ni = (e, t) => e.le === t && e.ue === C || hr(e, t);
function ri() {
	this.H.Ke = j();
	let e = this.st() || [];
	e[Dr], e = Hr?.(e[P]) ?? e;
	let t = e.length;
	return _r(this.H, ii.bind(this, e, t)), this.ht;
}
function ii(e, t) {
	let n = e.slice(0), r, i, a, o, s, c = this.ct ? this.ut ? () => (o[a] = Un(n[i], Qr), this.ft(Gr(o[a]), i)) : () => (o[a] = Un(n[i], Qr), s && (s[a] = Un(i, Qr)), this.ft(Gr(o[a]), s ? Gr(s[a]) : void 0)) : this.lt ? () => {
		let e = n[i];
		return s[a] = Un(i, Qr), this.ft(e, Gr(s[a]));
	} : () => {
		let e = n[i];
		return this.ft(e);
	};
	if (t === 0) this.it !== 0 && (this.H.dispose(!1), this.ln = [], this.ot = [], this.ht = [], this.it = 0, this.ct &&= [], this.lt &&= []), this.L && !this.ht.length && (this.ln[0]?.dispose(), this.ht[0] = _r(this.ln[0] = fe(), this.L));
	else if (this.it === 0) {
		let e = Array(t), l = Array(t);
		o = this.ct && Array(t), s = this.lt && Array(t);
		try {
			for (i = 0; i < t; i++) a = i, e[i] = _r(l[i] = fe(), c);
		} catch (e) {
			for (r = 0; r <= i; r++) l[r]?.dispose();
			throw e;
		}
		this.ln[0] && this.ln[0].dispose(), this.ht = e, this.ln = l, o && (this.ct = o), s && (this.lt = s), this.ot = n, this.it = t;
	} else {
		let e, l, u, d, f, p, m, h, g;
		for (e = 0, l = Math.min(this.it, t); e < l && (this.ot[e] === n[e] || this.ct && ai(this.Xe, this.ot[e], n[e])); e++) this.ct && ni(this.ct[e], n[e]);
		for (l = this.it - 1, u = t - 1; l >= e && u >= e && (this.ot[l] === n[u] || this.ct && ai(this.Xe, this.ot[l], n[u])); l--, u--);
		if (e === t && this.it === t) {
			this.ot = n;
			return;
		}
		if (t <= this.it && l - e > 64 && this.ct === void 0 && this.lt === void 0) {
			let r = e + (u - e >> 1), i = n[r], a = Math.min(l, r + 32), o = Math.max(e, r - 32);
			for (; o <= a && this.ot[o] !== i;) o++;
			if (o <= a && tee(this, n, t, e)) return;
		}
		let _ = t - this.it, v = u - e + 1, y = Array(t), b = Array(v);
		o = this.ct ? Array(v) : void 0, s = this.lt ? Array(v) : void 0;
		let x = _ < 0 ? ei(this, n, e, l, u, y, b, o, s) : null;
		if (x !== null) x.length !== 0 && (h = x);
		else {
			for (p = /* @__PURE__ */ new Map(), m = Array(v), i = u; i >= e; i--) d = n[i], f = this.Xe ? this.Xe(d) : d, r = p.get(f), m[i - e] = r === void 0 ? -1 : r, p.set(f, i);
			for (r = e; r <= l; r++) d = this.ot[r], f = this.Xe ? this.Xe(d) : d, i = p.get(f), i !== void 0 && i !== -1 ? (y[i] = this.ht[r], b[i - e] = this.ln[r], o && (o[i - e] = this.ct[r]), s && (s[i - e] = this.lt[r]), i = m[i - e], p.set(f, i)) : (h ??= []).push(this.ln[r]);
			try {
				for (i = e; i <= u; i++) b[i - e] === void 0 && ((g ??= []).push(b[i - e] = fe()), a = i - e, y[i] = _r(b[i - e], c));
			} catch (e) {
				if (g) for (r = 0; r < g.length; r++) g[r].dispose();
				throw e;
			}
		}
		for (r = 0; r < e; r++) y[r] = this.ht[r];
		for (i = u + 1; i < t; i++) y[i] = this.ht[i - _];
		if (ti(this, n, t, e, l, u, b, o, s), this.ht = y, this.it = t, this.ot = n, h) for (r = 0; r < h.length; r++) h[r].dispose();
	}
}
function ai(e, t, n) {
	return !e || e(t) === e(n);
}
// node_modules/@solidjs/signals/dist/prod/store/target.js
var oi = Symbol(0), si = /* @__PURE__ */ new WeakMap();
function ci(e, t) {
	(t.rr?.map ?? si).set(e, t);
}
function li(e) {
	return e[oi] !== void 0;
}
function ui(e, t) {
	let n = e[oi];
	return n !== void 0 && n.rr === t ? n : (t?.map ?? si).get(e);
}
function di(e) {
	let t = e;
	for (; t && !t.d;) t.d = !0, t = t.u;
}
// node_modules/@solidjs/signals/dist/prod/store/hooks.js
var F = null, fi = null, pi = Symbol(0);
function mi(e, t, n, r) {
	this.v = e, this.ch = e[P] !== void 0, this.pb = null, this.n = null, this.h = null, this.k = null, this.dk = null, this.u = t, this.pk = n, this.px = null, this.d = !1, this.a = !1, this.sc = 0, this.kc = 0, this.nc = 0, this.rr = r, this.o = r !== null && r.opt === !0, this.s = !1, this.ovl = !1, this.del = null, this.wk = null;
}
function hi(e, t, n, r = t?.rr ?? null) {
	let i = new mi(e, t, n, r);
	return i.px = new Proxy(Array.isArray(e) ? [] : {}, i), ci(e, i), i;
}
function gi(e, t = null, n = null, r = t?.rr ?? null) {
	if (Mr && Nr(e)) return e;
	let i = ui(e, r);
	if (i !== void 0) return i.px;
	let a = e[P];
	return a?.px === e && (r === null || a.rr === r) ? e : hi(e, t, n, r).px;
}
function _i(e) {
	if (typeof e != "object" || !e) return e;
	let t = e[P];
	return t !== void 0 && (t.px === e || ui(e, t.rr) === t) && t.v !== void 0 ? (t.ovl && Zi(t), t.pb ?? t.v) : e;
}
var vi = function(e, t) {
	return Wn(e, t) || xi(this.O, e, t);
};
function yi(e, t) {
	return e === t || e !== e && t !== t;
}
var bi = function(e, t) {
	return e === t;
};
function xi(e, t, n) {
	if (typeof t != "object" || !t || typeof n != "object" || !n) return !1;
	let r = ui(t, e.rr);
	return r !== void 0 && r === ui(n, e.rr);
}
var Si = /* @__PURE__ */ new Set();
function Ci(e) {
	let t = e.O, n = e.Xe;
	if (n === Dr) t.k === e && (t.k = null);
	else if (n === Or) return;
	else n === pi ? t.dk === e && (t.dk = null) : t.n?.[n] === e ? (delete t.n[n], t.nc--) : t.h?.[n] === e && delete t.h[n];
	t.rr !== null && t.nc === 0 && t.k === null && t.dk === null && (t.h === null || Reflect.ownKeys(t.h).length === 0) && t.rr.live.delete(t);
}
function wi(e, t, n) {
	e.rr !== null && e.rr.live.add(e), di(e), fi !== null && fi.ro(e, t, n);
}
var Ti = (e) => e.ue !== C || e.l & 2048 || e.O.k?.l & 256;
Yt((e) => {
	Ti(e) ? Si.add(e) : Ci(e);
});
function Ei(e, t, n, r) {
	if (t.ye && t.ye(t.le, n)) return;
	Dt(t), t.ue = n;
	let i = e.k;
	if (i !== null) {
		if (i.l & 256 && Va(e, r)) {
			let e = He(i);
			(!(i.l & 2048) || e.folded) && rt(t, We(e._parent ?? e));
		}
		i.l & 4194304 && fr(t);
	}
}
function Di(e, t, n = -1) {
	let r = e.n ??= Object.create(null), i = r[t];
	if (i === void 0) {
		let a = e.pb, o = i = Gn(Ra(e)[t], vi, e, t, n === -1 ? Bi(a ?? e.v, t) : n === 1);
		a !== null && !o.acc && Ei(e, o, e.del?.has(t) ? void 0 : a[t], t), r[t] = i, e.nc++, wi(e, o, t);
	}
	return i;
}
function Oi(e, t) {
	let n = e.h ??= Object.create(null), r = n[t];
	if (r === void 0) {
		let i = r = Gn(t in Ra(e), Wn, e, t, !1), a = e.pb;
		a !== null && Ei(e, i, t in a && !e.del?.has(t), t), n[t] = r, wi(e, i, t);
	}
	return r;
}
function ki(e) {
	let t = e.k;
	return t === null && (t = e.k = Gn(e.v, bi, e, Dr, !1), wi(e, t, Dr), e.pb !== null && !fa && (t.le = ua(e), t.ue = e.pb, Dt(t))), t;
}
function Ai(e, t) {
	if (e.k === null && Re === null && (N === null || M.Y) && !ji(e)) return;
	let n = ki(e);
	n.ue === C && Dt(n), n.ue = t, N !== null && fr(n), e.rr !== null && !ga && $a(e, n);
}
function ji(e) {
	let t = e.rr?.node;
	return t != null && !ga && !!(t.l & 256);
}
var Mi = (e) => {
	for (let t = 0; t < ia.length; t++) {
		let n = ia[t];
		n.k === null && n.pb !== null && rt(ki(n), e);
	}
	F?.park(e);
};
function Ni(e, t) {
	(e.l & 10240) == 10240 ? hr(e, t) : (e.l & 256 && Ge(He(e)), At(e), ht());
}
var Pi = Object.prototype.hasOwnProperty, Fi = Object.getPrototypeOf, Ii = Object.setPrototypeOf, Li = Object.prototype.__lookupGetter__, Ri = Object.prototype.__lookupSetter__, zi = Object.prototype.propertyIsEnumerable;
function Bi(e, t) {
	return Pi.call(e, t) && (Li.call(e, t) !== void 0 || Ri.call(e, t) !== void 0);
}
function Vi(e, t) {
	if (t.sc || Wi(t), t.sc === 2) {
		let n = { ...e };
		return n[oi] = t, n;
	}
	let n;
	if (!t.a && t.kc <= e.length + 1 && Fi(e) === Array.prototype) n = e.slice();
	else {
		let r = Object.getOwnPropertyDescriptors(e);
		for (let n of Reflect.ownKeys(r)) {
			let i = r[n];
			n === "length" && Array.isArray(e) || (i.configurable = !0, !i.get && !i.set ? i.writable = !0 : t.a = !0);
		}
		n = Object.defineProperties(Array.isArray(e) ? Ii([], Fi(e)) : Object.create(Fi(e)), r);
	}
	return n[oi] = t, n;
}
function Hi(e, t) {
	let n = Object.create(null);
	for (let t of Reflect.ownKeys(e)) n[t] = e[t];
	return Ii(n, Object.prototype), n[oi] = t, n;
}
function Ui(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(t, n);
	r.get || r.set || !r.enumerable || !r.writable || !r.configurable ? Object.defineProperty(e, n, r) : e[n] = r.value;
}
function Wi(e) {
	let t = e.v, n = Reflect.ownKeys(t), r = Fi(t) === Object.prototype;
	for (let i of n) {
		if (Bi(t, i)) {
			e.a = !0, r = !1;
			break;
		}
		r && !zi.call(t, i) && (r = !1);
	}
	return e.sc = r ? 2 : 1, e.kc = n.length, !e.a;
}
var Gi = 32, Ki = 1024, qi = 16, Ji = /* @__PURE__ */ new Set(), Yi = (e) => {
	let t = Fi(e);
	return t === Object.prototype || t === Array.prototype || t === null;
};
function Xi(e, t) {
	if (e.kc > Ki) return !1;
	if (e.del?.size) return !0;
	let n = e.wk;
	if (n !== null && n !== Ji && n.u === void 0 && n.size <= qi) return !1;
	let r = e.v, i = 0;
	for (let e of Reflect.ownKeys(t)) if (!Pi.call(r, e) && ++i > qi) return !0;
	return !1;
}
function Zi(e) {
	let t = e.pb;
	if (!e.ovl) return t;
	let n = na(e, e.sc === 2 ? Hi(e.v, e) : Vi(e.v, e), t);
	return e.pb = n, e.k?.ue === t && (e.k.ue = n), n;
}
function Qi(e) {
	let t = e.pb;
	if (F !== null && e.o && ga && !Na.has(e)) return e.pb = F.draft(e);
	if (t !== null && !li(t)) {
		t = e.pb = Vi(t, e);
		let n = e.k;
		n !== null && !(n.l & 256) && (n.ue = t);
	} else if (t === null) {
		let r = e.v;
		if (fa || la(e), !e.ch && !Array.isArray(r) && (e.sc === 0 ? Wi(e) : !e.a) && e.kc > Gi && li(r)) t = e.pb = Object.create(r), e.ovl = !0;
		else try {
			t = e.pb = Vi(r, e);
		} catch (e) {
			if (!(e instanceof n)) throw e;
			return {};
		}
		fa || Ai(e, t);
	}
	return t;
}
function $i(e) {
	if (li(e.v)) return;
	let t = e.v;
	if (e.v = Vi(t, e), e.ch = !1, e.u) {
		$i(e.u);
		let n = e.u.v, r = ea(e, t);
		n[r] === t && (n[r] = e.v);
	}
}
function ea(e, t) {
	let n = e.pk, r = e.u.v;
	if (r[n] === t || r[n] === e.v || !Array.isArray(r)) return n;
	let i = r.indexOf(t);
	return i === -1 ? n : (e.pk = i, i);
}
function ta(e, t) {
	$i(e), na(e, e.v, t);
}
function na(e, t, n) {
	for (let r of Reflect.ownKeys(n)) e.sc === 2 ? t[r] = n[r] : Ui(t, n, r);
	if (e.del !== null) {
		for (let n of e.del) delete t[n];
		e.kc -= e.del.size, e.del = null;
	}
	return e.ovl = !1, t;
}
function ra(e, t, n = !0) {
	fa || la(e);
	let r;
	e.pb === null ? r = e.v : (e.ovl && Zi(e), r = e.pb), fa ? (e.pb = null, e.k !== null && (e.k.le = t)) : (e.pb = t, Ai(e, t)), e.v = t, e.ch = t[P] !== void 0, e.ovl = !1, e.del = null, e.sc = 0, e.a = !1, e.wk = null, t[oi]?.rr === e.rr ? t[oi] = e : ci(t, e), F !== null && e.o && F.judge(e, t), n && r !== t && Aa(e, r, t);
}
var ia = [], aa = [], oa = [], sa = [], ca = null;
function la(e) {
	e.pb === null && (ht(), ca !== null && ca.set(e, ia.length), ia.push(e), aa.push(e.v));
}
function ua(e) {
	if (ca === null) {
		ca = /* @__PURE__ */ new Map();
		for (let e = 0; e < ia.length; e++) ca.set(ia[e], e);
	}
	let t = ca.get(e);
	return t === void 0 ? e.v : aa[t];
}
function da() {
	if (ia.length !== 0) {
		let e = ia, t = aa;
		ia = oa, aa = sa, oa = e, sa = t, ca = null;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (r.pb === null) continue;
			let i = r.k;
			i !== null && i.ue !== C ? (ia.push(r), aa.push(t[n])) : ma(r, t[n]);
		}
		e.length = 0, t.length = 0;
	}
	if (Si.size !== 0) for (let e of Si) e.o === null && !Ti(e) && (Si.delete(e), Ci(e));
}
bt.k = (e) => !!((e.O?.rr)?.node?.m & 1), Oe(Mi, () => {
	da(), F?.sweep();
}), bt.so = Di, bt.fo = Rr;
var fa = !1;
function pa(e) {
	let t = fa;
	fa = !0;
	try {
		e();
	} finally {
		fa = t;
	}
}
function ma(e, t) {
	{
		let n = e.k, r = e.pb;
		if (r !== null) {
			if (r !== e.v) {
				if (e.ovl && (e.v !== t || !Xi(e, r) && n?.T?.De !== t)) ta(e, r);
				else if (e.v !== t) {
					$i(e);
					let n = e.v, i = e.wk;
					if (i !== null && i !== Ji) for (let e = i; e !== void 0; e = e.u) for (let t of e) Pi.call(r, t) ? Ui(n, r, t) : delete n[t];
					else {
						for (let e of Reflect.ownKeys(r)) e !== oi && Ui(n, r, e);
						for (let e of Reflect.ownKeys(t)) e !== oi && !Pi.call(r, e) && delete n[e];
					}
				} else e.v = e.ovl ? Zi(e) : r, e.ch = e.v[P] !== void 0;
			}
			e.pb = null, e.wk = null;
		}
		if (n !== null && (n.o === null ? e.k = null : n.le = e.v), e.v !== t && e.u) {
			let n = ea(e, t);
			e.u.v[n] === t && ($i(e.u), e.u.v[n] = e.v);
		}
	}
}
var ha = !1, ga = !1;
function _a() {
	return ga;
}
function va(e, t, n) {
	if (e.rr === null || !ga) return !1;
	if (t !== void 0) return (t.l & 262400) == 256 && He(t) !== ze;
	let r = e.k;
	return r !== null && !!(r.l & 256) && He(r) !== ze && Va(e, n);
}
function ya(e) {
	let t = e.pb;
	if (t === null) return;
	if (F !== null && e.o) {
		if (ga) {
			e.pb = null, e.wk = null, e.pb = F.writes(e, t);
			return;
		}
		F.pair(e, t), F.judge(e, t);
	}
	let n = e.v, r = e.n, i = e.wk, a = i === Ji || e.a === !0 || !Yi(e.ovl ? e.v : t) ? null : i;
	if (e.rr !== null && !ha && a !== null) {
		for (let t of a) if (va(e, r?.[t], t)) {
			ha = !0;
			break;
		}
	}
	if (r !== null) {
		let i = a ?? Reflect.ownKeys(r);
		for (let a of i) {
			let i = r[a];
			if (i === void 0) continue;
			let o = !1;
			if (i.acc === !0 || (o = Pi.call(t, a)) && Li.call(t, a) !== void 0) {
				i.acc = Bi(t, a);
				let e = Object.getOwnPropertyDescriptor(n, a), r = Object.getOwnPropertyDescriptor(t, a);
				if (!r || r.get || r.set) {
					(e?.get !== r?.get || e?.set !== r?.set || e?.value !== r?.value) && hr(i, () => xa);
					continue;
				}
				(e?.get || e?.set || !Wn(e?.value, r.value)) && hr(i, () => r.value);
				continue;
			}
			let s = o || !(e.del?.has(a) || a === "__proto__") ? t[a] : void 0;
			F !== null && e.o && F.covers(e, a, !1) ? ba(i, s) : (hr(i, () => s), e.rr !== null && (ga ? i.l |= b : (i.l &= ~b, $a(e, i))));
		}
	}
	let o = e.h;
	if (o !== null) {
		let n = a ?? Reflect.ownKeys(o);
		for (let r of n) {
			let n = o[r];
			if (n !== void 0) {
				if (F !== null && e.o && F.covers(e, r, !0)) {
					ba(n, r in t && !e.del?.has(r));
					continue;
				}
				hr(n, r in t && !e.del?.has(r)), e.rr !== null && !ga && $a(e, n);
			}
		}
	}
	let s = e.k;
	if (s !== null && (s.o !== null || s.l & 2048)) {
		let r;
		if (e.ovl) {
			if (r = !!e.del?.size, !r) {
				for (let e of Reflect.ownKeys(t)) if (!Pi.call(n, e)) {
					r = !0;
					break;
				}
			}
		} else r = Array.isArray(t) && Array.isArray(n) ? Ca(n, t) : wa(n, t);
		r && Ni(s, t);
	}
}
function ba(e, t) {
	e.le = t, e.ue !== C && (e.ue = t);
}
var xa = Symbol();
function Sa(e, t) {
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	let n = ui(e, null);
	return n !== void 0 && n === ui(t, null);
}
function Ca(e, t) {
	if (e.length !== t.length) return !0;
	for (let n = 0; n < t.length; n++) {
		let r = e[n], i = t[n];
		if (!Wn(r, i) && !Sa(r, i)) return !0;
	}
	return !1;
}
function wa(e, t) {
	let n = Reflect.ownKeys(t);
	if (Reflect.ownKeys(e).length - +li(e) != n.length - +li(t)) return !0;
	for (let t of n) if (t !== oi && !(t in e)) return !0;
	return !1;
}
function Ta(e, t) {
	let n = e.O;
	F !== null && n.o && F.covers(n, e.Xe, n.h?.[e.Xe] === e) ? ba(e, typeof t == "function" ? t() : t) : (hr(e, t), Re !== null && !ga && e.O.rr !== null && $a(e.O, e));
}
function Ea(e, t, n, r, i = !0) {
	if (e.acc === !0 || i && Pi.call(r, t) && Li.call(r, t) !== void 0) {
		e.acc = Bi(r, t);
		let i = Object.getOwnPropertyDescriptor(n, t), a = Object.getOwnPropertyDescriptor(r, t);
		if (!a || a.get || a.set) {
			(i?.get !== a?.get || i?.set !== a?.set || i?.value !== a?.value) && Ta(e, () => xa);
			return;
		}
		let o = i?.value, s = a?.value;
		(i?.get || i?.set || !Wn(o, s) && !Sa(o, s)) && Ta(e, typeof s == "function" ? () => s : s);
	} else {
		let i = n[t], a = r[t];
		(n[P] || !Wn(i, a) && !Sa(i, a)) && Ta(e, typeof a == "function" ? () => a : a);
	}
}
function Da(e) {
	return e.acc === !0;
}
function Oa(e, t, n, r, i, a) {
	e.acc === !0 ? Ea(e, t, i, a, !1) : !Wn(n, r) && !Sa(n, r) && Ta(e, typeof r == "function" ? () => r : r);
}
function ka(e, t, n) {
	let r = e.h, i = t[P];
	if (r !== null) for (let e of Reflect.ownKeys(r)) (i || e in t != e in n) && Ta(r[e], e in n);
	let a = e.k;
	a !== null && (a.o !== null || a.l & 2048) && (i || (Array.isArray(n) && Array.isArray(t) ? Ca(t, n) : wa(t, n))) && Ni(a, n);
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
function Fa(e) {
	return Ma !== null && Ma.has(Pa(e));
}
function Ia(e, t, n) {
	return typeof n == "object" && n && n[P] !== void 0 ? La(e, gi(n, e, t)) : n;
}
function La(e, t) {
	if (Ma !== null && Fa(e)) {
		let e = t?.[P];
		e?.v !== void 0 && Ma.add(Pa(e));
	}
	return t;
}
function Ra(e) {
	let t = e.k;
	return t === null ? e.pb === null ? e.v : ua(e) : t.ue === C ? e.v : t.le;
}
function za() {
	let e = N;
	return e === null ? null : (e.Qe && (e = e.Ke ?? null), e === null || e.l & 16 ? null : e);
}
function Ba(e, t, n = !1) {
	if (F !== null && ga && e.o && !Na.has(e) && Fa(e)) {
		let t = Qi(e);
		return Na.add(e), t;
	}
	let r = e.pb;
	if (r === null) return e.v;
	if (Fa(e) || Br) {
		if (Br && !ga) {
			let n = t === void 0 ? void 0 : e.n?.[t];
			if (n !== void 0) (n.l & 2304) == 256 && Ve(He(n));
			else {
				let n = e.k;
				n !== null && (n.l & 2304) == 256 && (t === void 0 || Va(e, t)) && Ve(He(n));
			}
		}
		return r;
	}
	let i = e.k;
	if (t !== void 0) {
		let n = e.n?.[t];
		if (n?.l & 2048 && i?.T?.Re !== (n.T.Re || 0)) return Ra(e);
	}
	let a = i !== null && !!(i.l & 256);
	if (a && t !== void 0 && !Va(e, t, n)) return r;
	let o = za();
	if (o === null) return A() !== null || Ka(e) ? r : Kn === null || !a && t !== void 0 && !qa(e, t, n) ? a ? i.le : e.v : i === null ? Ra(e) : sr(i);
	if (!a) {
		if (o.R & 16384 && !(o.l & 32784)) return r;
		if (t !== void 0 && !qa(e, t, n)) return Ra(e);
		if (i === null) return o.l & 32768 && dr(o) ? Ra(e) : (ur(o), r);
	}
	return qn(() => sr(i));
}
function Va(e, t, n = !0) {
	return Ja(e, e.k.le, e.k.ue, t, n) && !Ga(e, t);
}
var Ha = /* @__PURE__ */ new WeakMap();
function Ua(e) {
	let t = Ha.get(e);
	return t === void 0 && Ha.set(e, t = new Set(Object.values(e))), t;
}
function Wa(e, t, n) {
	return typeof e == "object" && !!e && typeof t == "object" && !!t && (n === null || yi(n(e), n(t)));
}
function Ga(e, t) {
	let n = e.k, r = n.le, i = r[t], a = n.ue[t], o = Array.isArray(r) ? e.rr?.key : null;
	if (e.s || o === void 0 || !Wa(i, a, o) || !Rr(i) || !Rr(a) || Array.isArray(i) !== Array.isArray(a) || ui(i, e.rr) !== void 0 || ui(a, e.rr) !== void 0 || Ua(r).has(a) || Ua(n.ue).has(i)) return !1;
	let s = gi(i, e, t)[P];
	return s?.v === i && (ra(s, a, !1), rt(ki(s), He(n)), !0);
}
function Ka(e) {
	return e.rr !== null && N === null && !(e.k?.l & 256);
}
function qa(e, t, n = !0) {
	return Ja(e, Ra(e), e.pb, t, n);
}
function Ja(e, t, n, r, i) {
	if (e.ch || n[P] !== void 0 || Fi(n) !== Fi(t) || !Yi(t)) return !0;
	if (e.del?.has(r)) return r in t;
	let a = Pi.call(n, r) || e.ovl && Pi.call(e.v, r);
	if (a !== Pi.call(t, r)) return !0;
	if (!a) return !1;
	if ((i || e.a) && (Bi(t, r) || Bi(n, r) || zi.call(t, r) !== zi.call(n, r))) return !0;
	let o = n[r], s = t[r];
	return !Wn(s, o) && !xi(e, s, o);
}
function Ya(e, t, n) {
	let r;
	return e.ue !== C && !(e.l & 256) && n.rr !== null && (N === null || n.rr.node?.m & 4) ? (N !== null && Dn && an(e, N), r = e.ue) : r = sr(e), r === xa ? t : r;
}
function Xa(e, t, n, r, i, a = -1) {
	let o = e.ch && r === e.v, s = n;
	if (!Fa(e) && !Br && (i === void 0 && A() !== null && (i = Di(e, t, a)), i !== void 0)) {
		let t = Ya(i, n, e);
		o ? i.le = n : s = t;
	}
	if (e.s) return Ia(e, t, s);
	if (e.ch && !o && typeof s == "object" && s && s[P]?.px !== s && (s = eo(e, t, s)), i !== void 0) {
		if (i.pxv === s && s !== void 0) return La(e, i.px);
		if (!Rr(s)) return s;
		let n = gi(s, e, t);
		return i.px = n, i.pxv = s, La(e, n);
	}
	return Rr(s) ? La(e, gi(s, e, t)) : s;
}
function Za(e, t) {
	for (let n = t.o; n !== null; n = n.t) if (n.u === e) return !0;
	return !1;
}
function Qa(e) {
	let t = e.rr.node;
	if (!(t === null || Br || Fa(e))) {
		if (t.m & 3 || t.l & 2097152) {
			if (Kn === null && t.m & 1 && F?.stands(e)) return;
			let n = N;
			if (n !== null && n.i === 1 && t.m & 1 && t.l & 256 && ze !== He(t) && !Za(n, t)) return;
			n?.C !== void 0 && t.l & 2097152 && an(t, n), sr(t);
		} else {
			let e = N;
			e?.Qe && (e = e.Ke), e && ar(t, e), qn(() => sr(t));
		}
	}
}
function $a(e, t, n = Re) {
	let r = e.rr?.node;
	r != null && r.l & 256 && t.ue !== C && !(t.l & 2304) && (rt(t, He(r)), t.T.Ve = r.T.Ve);
}
function eo(e, t, n) {
	let r = e.v[P];
	if (r.ch) {
		let e = eo(r, t, n);
		return e === n ? n : gi(e, r, t);
	}
	let i = ui(n, r.rr);
	return i === void 0 ? (r.v[t] === n || r.pb?.[t] === n) && Rr(n) ? gi(n, r, t) : n : i.px;
}
function to(e) {
	if (!Fa(e) && !Br && A() !== null) {
		let t = sr(ki(e));
		if (F !== null && e.o) {
			let t = F.frame(e);
			if (t !== C) return t;
		}
		return t;
	}
	let t = Ba(e);
	return no(e) ? F.view(e, t) : t;
}
function no(e) {
	return F !== null && e.o && !Fa(e) && !Br;
}
var ro = /* @__PURE__ */ new Set([
	"__proto__",
	"prototype",
	"constructor"
]);
function io(e, t) {
	let n = e.wk;
	Na.has(e) || (Na.add(e), n !== null && n !== Ji && (n = /* @__PURE__ */ new Set(), n.u = e.wk, e.wk = n)), n !== Ji && (e.wk ??= /* @__PURE__ */ new Set()).add(t);
}
mi.prototype = {
	get(e, t, n) {
		let r = this;
		if (typeof t != "string") {
			if (t === P) return r;
			if (t === kr) return n;
			if (t === oi || t === Ar) return;
			if (t === E) return r.rr?.node ?? void 0;
			if (t === Dr) {
				if (r.rr !== null && Qa(r), !Fa(r) && A() !== null) {
					sr(ki(r));
					let e = Ba(r);
					e[P] !== void 0 && e[Dr];
				}
				return;
			}
		}
		if (Kn !== null && fi !== null && A() === null && fi.io(r, t), r.rr !== null && Qa(r), F !== null && r.o && !Br) {
			if (Fa(r)) F.drafted(r, t);
			else {
				let e = F.read(r, t);
				if (e !== C) return e;
			}
		}
		let i = r.n?.[t];
		if (Ma === null && !Br) {
			let e = i;
			if (e !== void 0 && e.acc !== !0 && !r.ch) {
				let n = Ya(e, void 0, r);
				if (typeof n != "object" || !n) return n;
				if (r.s) return Ia(r, t, n);
				if (e.pxv === n) return e.px;
				if (Rr(n)) {
					let i = gi(n, r, t);
					return e.px = i, e.pxv = n, i;
				}
				return n;
			}
		}
		let a = Ba(r, t);
		if (a === r.pb && r.del?.has(t)) {
			!Fa(r) && A() !== null && sr(Di(r, t));
			return;
		}
		let o = -1;
		{
			let e;
			if (i === void 0 ? !Fa(r) && A() !== null ? (e = Bi(a, t), a === (r.pb ?? r.v) && (o = +!!e)) : e = !1 : e = i.acc === !0, e) {
				!Fa(r) && A() !== null && sr(i ?? Di(r, t, o));
				let e = Reflect.get(a, t, n);
				return r.s ? Ia(r, t, e) : Rr(e) ? La(r, gi(e, r, t)) : e;
			}
		}
		let s = r.ovl && a === r.pb;
		if ((t === "constructor" ? Br || Fa(r) : t === "__proto__" || t === "prototype") && !Pi.call(a, t) && !(s && Pi.call(r.v, t))) return;
		let c = a[t];
		if (c === void 0 && !Pi.call(a, t) && !(s && Pi.call(r.v, t))) {
			if (c = Reflect.get(a, t, n), typeof c == "function") return c;
			if (r.ch && a === r.v) return Xa(r, t, c, a, i, o);
			if (c === void 0 && !Fa(r)) {
				A() !== null && Di(r, t, o);
				let e = r.n?.[t];
				if (e) {
					let n = Ya(e, void 0, r);
					return r.s ? Ia(r, t, n) : Rr(n) ? La(r, gi(n, r, t)) : n;
				}
			}
			return r.s ? Ia(r, t, c) : Rr(c) ? La(r, gi(c, r, t)) : c;
		}
		return typeof c == "function" && !Pi.call(a, t) && !(s && Pi.call(r.v, t)) ? c : Xa(r, t, c, a, i, o);
	},
	has(e, t) {
		let n = this;
		if (t === P || t === kr || t === Dr) return !0;
		if (t === oi || t === Ar) return !1;
		if (Kn !== null && fi !== null && A() === null && fi.io(n, t), n.rr !== null && Qa(n), F !== null && n.o && !Br && Fa(n) && F.drafted(n, t, !0), no(n)) {
			let e = F.has(n, t);
			if (e !== void 0) return e;
		}
		let r = Ba(n, t);
		if (!Fa(n) && !Br && A() !== null) {
			let e = Oi(n, t), i = sr(e);
			if (!n.ch || r !== n.v) return !!i;
			let a = t in r;
			return e.le = a, a;
		}
		return t in r && !(r === n.pb && n.del?.has(t));
	},
	ownKeys() {
		let e = this;
		return Kn !== null && fi !== null && A() === null && fi.io(e, void 0), e.rr !== null && Qa(e), F !== null && e.o && !Br && Fa(e) && F.drafted(e, void 0, !0), co(e, to(e));
	},
	getOwnPropertyDescriptor(e, t) {
		let n = this;
		if (t === oi || t === Ar) return;
		let r = A();
		Kn !== null && fi !== null && r === null && fi.io(n, t), n.rr !== null && Qa(n);
		let i = r !== null && !Fa(n) && !Br, a = i && ao(n, r);
		if (!a && no(n)) {
			let r = F.descriptor(n, t, Array.isArray(e));
			if (r !== void 0) return r === null ? void 0 : r;
		}
		let o;
		if (a) o = to(n);
		else if (i) {
			let e = sr(Oi(n, t));
			if (o = Ba(n, t, !0), !e && (!n.ch || !(t in o))) return;
		} else o = Ba(n, t, !0);
		let s;
		if (s ??= lo(n, o, t), s !== void 0) return t === "length" && Array.isArray(e) || (s.configurable = !0), s;
	},
	set(e, t, n) {
		let r = this, i = Fa(r);
		if (!i && !Br || t === "__proto__") return !0;
		let a = r.s || r.rr && n?.[P]?.rr !== r.rr ? n : _i(n), o = Qi(r);
		ga && r.k?.l & 256 && Si.add(Di(r, t)), Array.isArray(o) ? (io(r, t), t === "length" ? r.wk = Ji : io(r, "length")) : (io(r, t), t in o || r.kc++);
		let s = ro.has(t);
		return s || r.ovl && r.sc !== 2 && !Pi.call(o, t) ? Object.defineProperty(o, t, {
			value: a,
			writable: !0,
			enumerable: !0,
			configurable: !0
		}) : o[t] = a, r.del?.delete(t), s || (r.s && typeof a == "object" && a && Pr(a), i || ya(r)), !0;
	},
	defineProperty(e, t, n) {
		let r = this, i = Fa(r);
		if (!i && !Br || t === "__proto__") return !0;
		(n.get || n.set) && (r.a = !0), "value" in n && (n = {
			...n,
			value: _i(n.value)
		});
		let a = Qi(r);
		return (r.a || !(n.enumerable && n.writable && n.configurable)) && (r.sc = 1), io(r, t), Object.defineProperty(a, t, n), r.del?.delete(t), i || ya(r), !0;
	},
	deleteProperty(e, t) {
		let n = this, r = Fa(n);
		if (!r && !Br) return !0;
		let i = Qi(n);
		io(n, t);
		let a = n.ovl && Pi.call(n.v, t);
		return Pi.call(i, t) && (delete i[t], a || n.kc--), a && (n.del ??= /* @__PURE__ */ new Set()).add(t), r || ya(n), !0;
	},
	getPrototypeOf() {
		return Fi(this.v);
	},
	preventExtensions: () => !1,
	setPrototypeOf: () => !1
};
function ao(e, t) {
	let n = e.k;
	if (n === null) return !1;
	let r = n.Ze;
	return r !== null && r.u === t && (!(t.R & 4) || r.Ne === t.de);
}
function oo(e, t, n = !0) {
	pr !== null && pr(e);
	let r = e[P], i = Ma;
	Ma = /* @__PURE__ */ new Set(), Ma.add(Pa(r));
	let a = ga;
	ga = n, ja === 0 && Na.size && Na.clear(), ja++;
	let o;
	try {
		o = t(e), F !== null && n && r.o && !Br && o !== void 0 && o !== e && Rr(o) && (F.reconcile(e, _i(o), r.rr?.key ?? null), o = void 0);
	} finally {
		if (ja--, Ma = i, ja === 0 && Na.size) {
			let e = [...Na];
			Na.clear();
			for (let t of e) ya(t);
			if (fa) for (let t of e) t.pb !== null && ma(t, t.v);
		}
		ga = a;
	}
	if (o !== void 0 && o !== e && Rr(o) && ra(r, _i(o)), n && ha) {
		ha = !1;
		let e = r.rr.node;
		e.R & 2 || (e.R = e.R & -2 | 2, Bt(e, ot), ht());
	}
}
function so(e, t) {
	let n = t?.shallow === !0, r = gi(e);
	return yr !== null && yr(r[P]), n && (r[P].s = !0, Fr(e)), [r, (e) => oo(r, e)];
}
Ur((e) => {
	if (e?.s && !(e.ch || e.a || Ma || Br || e.rr?.opt)) return e.rr && Qa(e), Ba(e);
});
function co(e, t) {
	let n;
	if (e.ovl && t === e.pb) {
		n = Reflect.ownKeys(e.v);
		let r = e.del;
		r?.size && (n = n.filter((e) => !r.has(e)));
		for (let r of Reflect.ownKeys(t)) Pi.call(e.v, r) || n.push(r);
	} else n = Reflect.ownKeys(t);
	for (let e = n.length - 1; e >= 0 && typeof n[e] == "symbol"; e--) if (n[e] === oi) {
		n.splice(e, 1);
		break;
	}
	return n;
}
function lo(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(t, n);
	if (e.ovl && t === e.pb) {
		if (e.del?.has(n)) return;
		r === void 0 && (r = Object.getOwnPropertyDescriptor(e.v, n));
	}
	return r;
}
// node_modules/@solidjs/signals/dist/prod/store/reconcile.js
function uo(e, t, n, r = !1) {
	if (t == null) throw Error("");
	let i = t[P];
	if (i?.px !== t) throw Error("");
	let a = n === null ? null : typeof n == "string" ? (e) => e?.[n] : n;
	if (F !== null && i.o && _a()) {
		F.reconcile(t, _i(e), a);
		return;
	}
	if (r && e !== t && e?.[P] !== void 0) {
		if ((i.pb ?? i.v) === e) return;
		ra(i, e);
		return;
	}
	let o = _i(e);
	if (a) {
		let e = i.pb ?? i.v, t = a(e);
		if (t !== void 0 && !yi(a(o), t)) {
			if (!r) throw Error("");
			li(e) ? delete e[oi] : (i.rr?.map ?? si).delete(e), ra(i, o);
			return;
		}
	}
	fo(i, o, a, r);
}
function fo(e, t, n, r = !1) {
	let i = e.ovl ? Zi(e) : e.pb ?? e.v;
	if (t === i && !li(i)) return;
	let a = F !== null && e.o ? (F.pair(e, t, !0), F.view(e, i)) : i, o = Array.isArray(t), s = e.s === !0;
	if (ra(e, t, !1), s && Fr(t), e.dk, Array.isArray(a) !== o || i[P]) {
		Aa(e, i, t);
		return;
	}
	if (o) {
		let o = e.n, c = 0;
		if (n && !s) {
			let s = a.length, l = t.length, u = 0;
			for (let d = Math.min(s, l); u < d; u++) {
				let s = t[u], l = a[u];
				if (l !== s && !Wa(l, s, n)) break;
				if (typeof s == "object" && s && (l !== s || li(s)) && mo(_i(l), s, n, r, e, u), o !== null) {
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
								let t = _i(a[e]);
								if (typeof t == "object" && t) {
									let r = n(t);
									if (r === void 0) continue;
									let i = f.get(r);
									i === void 0 ? f.set(r, e) : Array.isArray(i) ? i.push(e) : f.set(r, [i, e]);
								}
							}
						}
						let e = f.get(t);
						e === void 0 ? i = void 0 : Array.isArray(e) ? (i = _i(a[e.shift()]), e.length === 1 && f.set(t, e[0])) : (i = _i(a[e]), f.delete(t));
					} else i = _i(a[u]);
					mo(i, s, n, r, e, u);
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
				if (!s && d < l && typeof u == "object" && u && mo(_i(a[d]), u, n, r, e, d), o !== null) {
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
		if (d === u && (!f || !li(u)) && (c === null || c[o] === void 0 || !Da(c[o]))) c?.[o] !== void 0 && l++;
		else if (f && !s && mo(_i(a[o]), u, n, r, e, o), c !== null) {
			let e = c[o];
			e !== void 0 && (l++, Oa(e, o, d, u, i, t));
		}
	}
	let u = Object.getOwnPropertySymbols(t);
	for (let a = 0; a < u.length; a++) {
		let o = u[a];
		if (o === oi) continue;
		let d = t[o];
		if (!s && typeof d == "object" && d && mo(_i(i[o]), d, n, r, e, o), c !== null) {
			let e = c[o];
			e !== void 0 && (l++, Oa(e, o, i[o], d, i, t));
		}
	}
	if (c !== null && l < e.nc) for (let e of Reflect.ownKeys(c)) po.call(t, e) || Ea(c[e], e, i, e === "__proto__" ? Object.create(null) : t, !1);
	ka(e, i, t);
}
var po = Object.prototype.hasOwnProperty;
function mo(e, t, n, r, i, a) {
	if (typeof e != "object" || !e) return;
	let o = i.rr;
	t = _i(t);
	let s = ui(e, o), c = ui(t, o);
	if (s !== void 0 && s.pk !== a && (s.pk != a && i.v[s.pk] === s.v ? s = void 0 : s.u === i && (s.pk = a)), c !== void 0 && c !== s) {
		if (c.v === t) {
			c.u === i && (c.pk = a);
			return;
		}
		(o?.map ?? si).delete(t);
	}
	if (s !== void 0 && Rr(t) && !(Mr && Nr(t)) && Array.isArray(e) === Array.isArray(t)) {
		if (typeof a != "number" && n) {
			let r = n(e), i = n(t);
			if (r !== void 0 && i !== void 0 && !yi(r, i)) return;
		}
		(r || n === null || s.d) && fo(s, t, n, r);
	}
}
// node_modules/@solidjs/signals/dist/prod/store/projection.js
function ho(e, t, n, r, i, a) {
	let o = (e) => {
		if (!t()) return !0;
		Vr(!0);
		let r = pt;
		a !== void 0 && mt(a());
		try {
			n ? n(e) : e();
		} finally {
			Vr(!1), mt(r);
		}
		return i && i(), !0;
	}, s = (e) => {
		Vr(!0);
		try {
			return e();
		} finally {
			Vr(!1);
		}
	}, c = new Proxy(Array.isArray(e) ? [] : {}, {
		get(o, c) {
			let l = s(() => e[c]);
			return !r && typeof l == "object" && l && c !== P ? ho(l, t, n, !1, i, a) : l;
		},
		has: (t, n) => s(() => n in e),
		set: (t, n, r) => o(() => {
			e[n] = r;
		}),
		deleteProperty: (t, n) => o(() => {
			delete e[n];
		}),
		ownKeys: () => s(() => Reflect.ownKeys(e)),
		getPrototypeOf: () => Fi(e),
		getOwnPropertyDescriptor(t, n) {
			let r = s(() => Reflect.getOwnPropertyDescriptor(e, n));
			return r && (r.configurable = !0), r;
		},
		defineProperty: (t, n, r) => o(() => {
			Reflect.defineProperty(e, n, r);
		})
	}), l = e[P];
	return l !== void 0 && ci(c, l), c;
}
function go(e, t) {
	return t ? Array.isArray(e) ? e.slice() : { ...e } : JSON.parse(JSON.stringify(e));
}
function _o(e) {
	let t = e.node, r = new n(t);
	e.Tt = !0;
	let i = F?.ask(e);
	xo(e, (e) => {
		e.o === null || i?.(e) || (on(e, t), En(e, 1, r));
	});
}
function vo(e, t) {
	xo(e, (e) => {
		e.o !== null && pn(e, (e) => {
			e.m & 2 && e.T.U === t || Rt(e);
		});
	}), ht();
}
function yo(e) {
	if (!e.Tt) return;
	e.Tt = !1;
	let t = e.node;
	xo(e, (e) => {
		e.o !== null && yn(e, t);
	}), At(t);
}
function bo(e, t) {
	e & 1 ? _o(this) : e ? e & 2 && vo(this, t) : yo(this);
}
function xo(e, t) {
	for (let n of e.live) {
		let e = n.n;
		if (e !== null) for (let n of Reflect.ownKeys(e)) t(e[n]);
		let r = n.h;
		if (r !== null) for (let e of Reflect.ownKeys(r)) t(r[e]);
		n.k !== null && t(n.k), n.dk !== null && t(n.dk);
	}
}
function So(e, t, r, i, a) {
	let o = j(), s = e[P], c = s.rr, l = c.run = (c.run || 0) + 1, u, d = o.Ie ? go(s.v, s.s) : null, f = () => pt || (o.T !== null && o.T.Ee !== null ? o.T.ce : 0), p = ho(e, () => c.run === l && !ue(o), a, s.s, () => {
		!(o.m & 1) && !o.Ie && ht();
	}, f), m = l === 1, h = () => oo(p, (n) => {
		u = t(d ?? n);
		let a = (t, a = 1) => {
			if (d && (t === void 0 || t === d) && (t = go(d, s.s)), t !== n && t !== void 0) {
				let n = () => {
					let n = pt;
					mt(f());
					try {
						oo(e, (e) => uo(t, e, r, !0), !1);
					} finally {
						mt(n);
					}
				};
				i ? i(n, t) : n();
			}
			m && o.m & 4 || yo(c), a && At(o);
		}, l = Sn(o, u, a, (e, t) => {
			m && o.m & 4 || (t ? _o(c) : vo(c, e));
		});
		o.Ie || a(l, o.m & 3);
	}, !1);
	try {
		m ? pa(h) : h();
	} catch (e) {
		throw m || (e instanceof n ? _o(c) : vo(c, e)), e;
	}
	return o.m & 1 && o.T.Ee !== null && !o.Ie && !m && _o(c), o;
}
function Co(e, t, n, r) {
	t ||= {};
	let i = n?.key === void 0 ? "id" : n.key, a = {
		map: /* @__PURE__ */ new WeakMap(),
		node: null,
		live: /* @__PURE__ */ new Set(),
		st: bo,
		It: !!n?.shallow,
		opt: r,
		key: typeof i == "function" ? i : i === null ? null : (e) => Rr(e) ? e[i] : void 0
	}, o = gi(t, null, null, a);
	a.It && (o[P].s = !0, Fr(t));
	let s;
	if (n?.seedLoadingValue && (s = { loadingValue: void 0 }), e) {
		let t = jn(() => {
			a.node ||= j(), So(o, e, i);
		}, s);
		t.l &= -33, a.node = t, t.rr = a;
	}
	return o;
}
function wo(e, t, n) {
	let r = Co(e, t, n);
	return [r, (e) => oo(r, e)];
}
// node_modules/@solidjs/signals/dist/prod/store/index.js
function To(e, t, n) {
	return typeof e == "function" ? wo(e, t, n) : so(e, t);
}
// node_modules/@solidjs/signals/dist/prod/flatten.js
function Eo(e, t) {
	if (typeof e == "function" && !e.length) {
		if (t?.doNotUnwrap) return e;
		do
			e = e();
		while (typeof e == "function" && !e.length);
	}
	if (!t?.skipNonRendered || e != null && e !== !0 && e !== !1 && e !== "") {
		if (Array.isArray(e)) {
			let n = [];
			return Do(e, n, t) ? () => {
				let e = [];
				return Do(n, e, {
					...t,
					doNotUnwrap: !1
				}), e;
			} : n;
		}
		return e;
	}
}
function Do(e, t = [], r) {
	let i = null, a = !1;
	for (let o = 0; o < e.length; o++) try {
		let n = e[o];
		if (typeof n == "function" && !n.length) {
			if (r?.doNotUnwrap) {
				t.push(n), a = !0;
				continue;
			}
			do
				n = n();
			while (typeof n == "function" && !n.length);
		}
		Array.isArray(n) ? a = Do(n, t, r) || a : r?.skipNonRendered && (n == null || n === !0 || n === !1 || n === "") || t.push(n);
	} catch (e) {
		if (!(e instanceof n)) throw e;
		i = e;
	}
	if (i) throw i;
	return a;
}
// node_modules/@solidjs/signals/dist/prod/store/utils.js
function Oo() {
	return !0;
}
var ko = Object.freeze({});
function Ao(e, t) {
	return t === 3 ? (e = e()) || ko : e;
}
var jo = class {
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
function Mo(e, t) {
	let n = e.hidden;
	return typeof n == "function" ? n(t) : n.includes(t);
}
function No(e, t) {
	if (typeof e != "function" && typeof t != "function") {
		let n = e.slice();
		for (let e = 0; e < t.length; e++) n.push(t[e]);
		return n;
	}
	return (n) => (typeof e == "function" ? e(n) : e.includes(n)) || (typeof t == "function" ? t(n) : t.includes(n));
}
function Po(e) {
	return Ao(e.source, e.kind);
}
function Fo(e) {
	return e[Ar];
}
function Io(e, t) {
	if (t === 0) return Object.keys(e);
	if (t === 2 || e[kr] === e) {
		let t = e[P];
		return (t?.px === e ? t : Reflect).ownKeys(e);
	}
	return Object.keys(e);
}
function Lo(e, t) {
	if (t === 1) {
		if (e.kind === 4) return fs(e.source, !1, e);
		let t = Io(Po(e), e.kind), n = [];
		for (let r = 0; r < t.length; r++) Mo(e, t[r]) || n.push(t[r]);
		return n;
	}
	return Io(Ao(e, t), t);
}
function Ro(e, t, n) {
	return t === 1 ? Mo(e, n) ? !1 : e.kind === 4 ? us(e.source, n) : n in Po(e) : n in Ao(e, t);
}
function zo(e, t, n) {
	return t === 1 ? Mo(e, n) ? void 0 : e.kind === 4 ? ls(e.source, n) : Po(e)[n] : Ao(e, t)[n];
}
function Bo(e, t) {
	return t === 0 ? !0 : t === 1 ? e.kind === 0 || e.kind === 4 && Vo(e.source) : !1;
}
function Vo(e) {
	let t = e.sources, n = e.kinds;
	for (let e = 0; e < t.length; e++) if (!Bo(t[e], n[e])) return !1;
	return !0;
}
function Ho(e) {
	if (!(kr in e)) return !0;
	let t = Fo(e);
	return t instanceof Ko ? Vo(t) : t !== void 0 && Bo(t, 1);
}
function Uo(e, t = !0) {
	return {
		configurable: !0,
		enumerable: t,
		get: e,
		set: Oo
	};
}
function Wo(e, t, n, r = !1) {
	if (t === 1) return Mo(e, n) ? void 0 : Wo(e.source, e.kind, n, r);
	if (t === 4) return ds(e, n);
	if (t === 3) return r || n in Ao(e, t) ? Uo(() => Ao(e, t)[n]) : void 0;
	if (t === 2) return Fo(e) === void 0 ? r || n in e ? Uo(() => e[n]) : void 0 : Reflect.getOwnPropertyDescriptor(e, n);
	let i = Reflect.getOwnPropertyDescriptor(e, n);
	if (i !== void 0) return i.get !== void 0 || i.set !== void 0 ? Uo(() => e[n], i.enumerable) : i.configurable ? i : {
		configurable: !0,
		enumerable: i.enumerable,
		writable: !0,
		value: i.value
	};
}
function Go(e, t) {
	{
		if (e.kind === 4) return hs(e.source, e);
		let t = zr(Po(e)), n = [];
		for (let r = 0; r < t.length; r++) Mo(e, t[r]) || n.push(t[r]);
		return n;
	}
}
var Ko = class {
	sources;
	kinds;
	table = 0;
	keys = void 0;
	descs = void 0;
	constructor(e, t) {
		this.sources = e, this.kinds = t;
	}
};
function qo(e) {
	return e && kr in e ? e[Ar] : void 0;
}
function Jo(e) {
	if (!e || !(kr in e)) return;
	let t = Fo(e);
	return t instanceof jo ? $o(t) : t === void 0 ? void 0 : Yo(t);
}
function Yo(e) {
	let t = e.table;
	if (typeof t != "object") {
		let n = e.sources, r = e.kinds;
		for (let t = 0; t < n.length; t++) if (!Bo(n[t], r[t])) {
			e.table = null;
			return;
		}
		t = /* @__PURE__ */ new Map(), Xo(t, e, void 0), e.table = t;
	}
	return t === null ? void 0 : t;
}
function Xo(e, t, n) {
	let r = t.sources, i = t.kinds;
	for (let t = 0; t < r.length; t++) {
		let a = r[t];
		if (i[t] === 1) {
			if (a.kind === 4) {
				n === void 0 ? n = [a] : n.push(a), Xo(e, a.source, n), n.pop();
				continue;
			}
			let t = a.source, r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				let o = r[i];
				!Mo(a, o) && !Zo(n, o) && Qo(e, o, t);
			}
		} else {
			let t = Reflect.ownKeys(a);
			for (let r = 0; r < t.length; r++) {
				let i = t[r];
				Zo(n, i) || Qo(e, i, a);
			}
		}
	}
}
function Zo(e, t) {
	if (e !== void 0) {
		for (let n = e.length - 1; n >= 0; n--) if (Mo(e[n], t)) return !0;
	}
	return !1;
}
function Qo(e, t, n) {
	e.has(t) && e.delete(t), e.set(t, n);
}
function $o(e) {
	let t = e.table;
	if (typeof t != "object") {
		let n = e.source;
		if (e.kind === 4) {
			if (!Vo(n)) {
				e.table = null;
				return;
			}
			t = /* @__PURE__ */ new Map(), Xo(t, n, [e]);
		} else if (e.kind === 0) {
			t = /* @__PURE__ */ new Map();
			let r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				let a = r[i];
				Mo(e, a) || t.set(a, n);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = t;
	}
	return t === null ? void 0 : t;
}
var es = Object.prototype.propertyIsEnumerable;
function ts(e, t) {
	let n = e.keys;
	if (n === void 0) {
		n = e.keys = [];
		for (let [e, r] of t) es.call(r, e) && n.push(e);
	}
	return n;
}
function ns(e, t, n) {
	let r = t.get(n);
	if (r === void 0) return;
	let i = e.descs;
	i === void 0 && (i = e.descs = /* @__PURE__ */ new Map());
	let a = i.get(n);
	return a === void 0 ? (a = Wo(r, 0, n), a === void 0 ? void 0 : (i.set(n, a), a)) : a.get === void 0 ? {
		configurable: !0,
		enumerable: a.enumerable,
		writable: a.writable,
		value: r[n]
	} : a;
}
var rs = 16;
function is(e) {
	let t = e.table;
	if (typeof t == "object") return t === null ? void 0 : t;
	if (t + 1 < rs) e.table = t + 1;
	else return Yo(e);
}
function as(e) {
	let t = e.table;
	if (typeof t == "object") return t === null ? void 0 : t;
	if (t + 1 < rs) e.table = t + 1;
	else return $o(e);
}
function os(e) {
	let t = e.table;
	return typeof t == "object" && t ? t : void 0;
}
var ss = Symbol();
function cs(e, t) {
	let n = os(e);
	if (n !== void 0) {
		let e = n.get(t);
		return e === void 0 ? ss : e[t];
	}
	let r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		let n = i[e];
		if (n === 0) {
			let n = r[e];
			if (t in n) return n[t];
		} else if (n === 1) {
			let n = r[e];
			if (Mo(n, t)) continue;
			if (n.kind === 4) {
				let e = cs(n.source, t);
				if (e !== ss) return e;
				continue;
			}
			let i = Po(n);
			if (t in i) return i[t];
		} else {
			let i = Ao(r[e], n);
			if (t in i) return i[t];
		}
	}
	return ss;
}
function ls(e, t) {
	let n = cs(e, t);
	return n === ss ? void 0 : n;
}
function us(e, t) {
	let n = os(e);
	if (n !== void 0) return n.has(t);
	let r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (Ro(r[e], i[e], t)) return !0;
	return !1;
}
function ds(e, t) {
	let n = os(e);
	if (n !== void 0) return ns(e, n, t);
	let r = e.sources, i = e.kinds;
	for (let n = r.length - 1; n >= 0; n--) if (Ro(r[n], i[n], t)) return Wo(r[n], i[n], t, !0) ?? Uo(() => ls(e, t));
}
function fs(e, t, n) {
	let r = [];
	return ps(e, n === void 0 ? void 0 : [n], t, r, null), r;
}
function ps(e, t, n, r, i) {
	let a = e.sources, o = e.kinds;
	for (let e = 0; e < a.length; e++) {
		let s = a[e], c = o[e], l;
		if (c === 1) {
			if (s.kind === 4) {
				t === void 0 ? t = [s] : t.push(s), ps(s.source, t, n, r, i), t.pop();
				continue;
			}
			l = s, c = s.kind, s = s.source;
		}
		s = Ao(s, c);
		let u = n ? zr(s) : Io(s, c);
		for (let e = 0; e < u.length; e++) {
			let n = u[e];
			l !== void 0 && Mo(l, n) || Zo(t, n) || ms(r, i, n, s);
		}
	}
}
function ms(e, t, n, r) {
	let i = e.indexOf(n);
	i !== -1 && (e.splice(i, 1), t !== null && t.splice(i, 1)), e.push(n), t !== null && t.push(r);
}
function hs(e, t) {
	let n = Yo(e);
	if (n === void 0) return fs(e, !0, t);
	let r = ts(e, n);
	if (t === void 0) return r;
	let i = [];
	for (let e = 0; e < r.length; e++) Mo(t, r[e]) || i.push(r[e]);
	return i;
}
var gs = {
	get(e, t, n) {
		if (typeof t == "symbol") {
			if (t === kr) return n;
			if (t === Ar) return e;
			if (t === P) return;
		}
		let r = e.table, i;
		if (typeof r != "object") {
			if (r + 1 < rs) {
				e.table = r + 1;
				let n = e.sources, i = e.kinds;
				for (let r = n.length - 1; r >= 0; r--) {
					if (i[r] !== 0) return ls(e, t);
					let a = n[r][t];
					if (a !== void 0 || t in n[r]) return a;
				}
				return;
			}
			if (i = Yo(e), i === void 0) return ls(e, t);
		} else if (r === null) return ls(e, t);
		else i = r;
		let a = i.get(t);
		return a === void 0 ? void 0 : a[t];
	},
	has(e, t) {
		if (t === kr) return !0;
		if (t === P || t === Ar) return !1;
		let n = is(e);
		return n === void 0 ? us(e, t) : n.has(t);
	},
	set: Oo,
	deleteProperty: Oo,
	getOwnPropertyDescriptor(e, t) {
		if (t === kr || t === P || t === Ar) return;
		let n = is(e);
		return n === void 0 ? ds(e, t) : ns(e, n, t);
	},
	ownKeys(e) {
		return hs(e);
	}
}, _s = {
	get(e, t, n) {
		if (t === kr) return n;
		if (t === Ar) return e;
		if (t !== P) {
			if (e.kind === 4) {
				let n = as(e);
				if (n !== void 0) {
					let e = n.get(t);
					return e === void 0 ? void 0 : e[t];
				}
				return Mo(e, t) ? void 0 : ls(e.source, t);
			}
			if (!Mo(e, t)) return Po(e)[t];
		}
	},
	has(e, t) {
		if (t === kr) return !0;
		if (t === P || t === Ar) return !1;
		if (e.kind === 4) {
			let n = as(e);
			return n === void 0 ? !Mo(e, t) && us(e.source, t) : n.has(t);
		}
		return !Mo(e, t) && t in Po(e);
	},
	set: Oo,
	deleteProperty: Oo,
	getOwnPropertyDescriptor(e, t) {
		if (t !== kr && t !== P && t !== Ar) {
			if (e.kind === 4) {
				let n = as(e);
				if (n !== void 0) return ns(e, n, t);
			}
			return Wo(e, 1, t);
		}
	},
	ownKeys(e) {
		if (e.kind === 4) {
			let t = $o(e);
			return t === void 0 ? Go(e) : ts(e, t);
		}
		let t = Reflect.ownKeys(Po(e)), n = [];
		for (let r = 0; r < t.length; r++) Mo(e, t[r]) || n.push(t[r]);
		return n;
	}
};
function vs(...e) {
	if (e.length === 1 && typeof e[0] != "function") return e[0];
	let t = Array(e.length), n = Array(e.length), r = 0, i, a = 0;
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s) {
			if (a++, i = s, typeof s == "function") t[r] = qr(s), n[r++] = 3;
			else if (kr in s) {
				let e = Fo(s);
				if (e instanceof Ko) for (let i = 0; i < e.sources.length; i++) t[r] = e.sources[i], n[r++] = e.kinds[i];
				else e === void 0 ? (t[r] = s, n[r++] = 2) : (t[r] = e, n[r++] = 1);
			} else t[r] = s, n[r++] = 0;
		}
	}
	if (r !== t.length && (t.length = r, n.length = r), w) return a === 1 && typeof i != "function" ? i : new Proxy(new Ko(t, n), gs);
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
function I(e, ...t) {
	let n = t.length === 1 && typeof t[0] == "function" ? t[0] : t;
	if (w) {
		let t = e, r = 0;
		if (typeof e == "function") r = 3;
		else if (kr in e) {
			r = 2;
			let i = Fo(e);
			i instanceof jo ? (t = i.source, r = i.kind, n = No(i.hidden, n)) : i !== void 0 && (t = i, r = 4);
		}
		return new Proxy(new jo(t, r, n), _s);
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
var ys = !1;
function bs(e, t) {
	let n = Symbol(t && t.name || "");
	function r(e) {
		let t = e.value, n = qr((n) => (n || xr(r, t), e.children), { lazy: !0 });
		return qr((e) => (e || xr(r, t), Eo(n())), {
			lazy: !0,
			sync: !0
		});
	}
	return r.id = n, r.defaultValue = e, r;
}
function xs(e) {
	return br(e);
}
var Ss = {
	hydrating: !1,
	registry: void 0,
	done: !1
}, Cs, L = (...e) => qr(...e), R = Kr, ws = (...e) => typeof e[0] == "function" && Ss.hydrating ? Cs(To, e[0], e[1] ?? {}, e[2]) : To(...e), Ts = pe, Es = Yr, Ds = (...e) => Jr(...e);
function z(e, t, n, r) {
	return qn(() => e(t || {}));
}
var Os = 0;
function ks() {
	return Ss.hydrating ? Ss.getNextContextId() : `cl-${Os++}`;
}
var As = /*#__PURE__*/ Symbol.for("solid.component-binding"), js = /*#__PURE__*/ Symbol("solid.dynamic-flight");
function Ms(e) {
	return e?.[As] || void 0;
}
function Ns(e, t, n) {
	if (t?.static) return Ps(qn(e), n);
	let r = /* @__PURE__ */ new Set(), i, a, o = (e, t) => {
		let n = Ms(e);
		if (!n) return e;
		i = n.address;
		let o = Ms(t);
		if (o && o.component === n.component) {
			for (let e of r) e(n.address);
			return a = t, t;
		}
		return e;
	}, s = (e, t) => {
		if (t === a && (a = void 0, e === t)) return !0;
		let n = Ms(e), o = Ms(t);
		if (!n || !o || n.component !== o.component) return e === t;
		if (i === void 0) return n.address === o.address;
		if (o.address !== i) {
			i = o.address;
			for (let e of r) e(o.address);
		}
		return !0;
	}, c = L((t) => {
		let n = e();
		return !n || typeof n.then != "function" ? o(n, t) : { [js]: n };
	}, {
		lazy: !0,
		equals: s
	});
	return (e) => {
		if (Ss.hydrating) try {
			qn(c);
		} catch {}
		let t = 0, a = L((e) => {
			let n = c();
			if (!n || !n[js]) return o(n, e);
			let r = n[js], i = ++t;
			return { then: (n, a) => r.then((r) => {
				let a = i === t ? o(r, e) : r;
				return n ? n(a) : a;
			}, a) };
		}, { equals: s });
		return L(() => {
			let t = a();
			switch (typeof t) {
				case "function": {
					let n = Ms(t);
					if (n) {
						let [t, a] = R(i ??= n.address, { ownedWrite: !0 });
						return r.add(a), Wr(() => r.delete(a)), qn(() => n.component(e, t));
					}
					return qn(() => t(e));
				}
				case "string": return n ? n(t, e) : void 0;
			}
		});
	};
}
function Ps(e, t) {
	if (typeof e == "function") {
		let t = Ms(e);
		if (t) {
			let e = () => t.address;
			return (n) => qn(() => t.component(n, e));
		}
		return (t) => qn(() => e(t));
	}
	return typeof e == "string" && t ? (n) => t(e, n) : () => void 0;
}
var Fs = (e) => {
	throw `Stale read from <${e}>.`;
};
function Is(e) {
	let t = "fallback" in e ? {
		keyed: e.keyed,
		fallback: () => e.fallback
	} : { keyed: e.keyed }, n = j(), r, i = () => _r(n, () => Zr(() => e.each, e.children, t));
	return Ss.hydrating && (r = i()), () => (r ??= i())();
}
function Ls(e) {
	let t = e.keyed, n = qr(() => e.when, void 0), r = t ? n : qr(n, {
		equals: (e, t) => !e == !t,
		sync: !0
	});
	return qr(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? qn(t ? () => a(i) : () => a(() => (r() || Fs("Show"), n())), ys) : a;
		}
		return e.fallback;
	}, { sync: !0 });
}
// node_modules/solid-js/dist/internal.js
var Rs = or, zs = Ns, Bs = Ss, Vs = {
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
}, Hs = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Us = /*#__PURE__*/ Symbol("slot"), Ws = /*#__PURE__*/ Symbol("index"), Gs = /*#__PURE__*/ Symbol("host"), Ks = /*#__PURE__*/ new Set([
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
]), qs = /*#__PURE__*/ new Set(/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animate.animateColor.animateMotion.animateTransform.circle.clipPath.color-profile.cursor.defs.desc.ellipse.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feDropShadow.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.filter.font.font-face.font-face-format.font-face-name.font-face-src.font-face-uri.foreignObject.g.glyph.glyphRef.hkern.image.line.linearGradient.marker.mask.metadata.missing-glyph.mpath.path.pattern.polygon.polyline.radialGradient.rect.set.stop.svg.switch.symbol.text.textPath.tref.tspan.use.view.vkern".split(".")), Js = /*#__PURE__*/ new Set(/* @__PURE__ */ "annotation.annotation-xml.maction.math.menclose.merror.mfenced.mfrac.mi.mmultiscripts.mn.mo.mover.mpadded.mphantom.mprescripts.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msubsup.msup.mtable.mtd.mtext.mtr.munder.munderover.semantics".split(".")), Ys = {
	svg: "http://www.w3.org/2000/svg",
	mathml: "http://www.w3.org/1998/Math/MathML",
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, nee = {
	transparent: !0,
	sync: !0
}, ree = { sync: !0 };
function B(e, t, n) {
	Es(e, t, n ? {
		sync: !0,
		...n,
		transparent: !n.scope
	} : nee);
}
function V(e) {
	return L(() => e(), ree);
}
function Xs(e, t, n, r) {
	let i = n.length, a = t.length, o = i, s = 0, c = 0, l, u, d, f;
	for (; s < a && t[s] === n[c];) s++, c++;
	if (s === a && c === o) return;
	let p = e.moveBefore && e.isConnected, m = r || e, h = (t, n) => {
		p && t.isConnected ? e.moveBefore(t, n) : e.insertBefore(t, n), (r || t[Us]) && (t[Us] = m);
	};
	if (!a) {
		for (let e of n) h(e, r);
		return;
	}
	let g = (t) => t && t.parentNode === e && (!(t = t[Us]) || t === m), _ = (t) => {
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
			if (!l) for (l = 1, d = c; d < o;) n[d][Ws] = d++;
			if ((d = f[Ws]) >= 0 && n[d] === f) {
				if (c < d && d < o) {
					let i = s, l = 1;
					for (; ++i < a && i < o && t[i] === n[d + l];) l++;
					if (l > d - c) for (; c < d;) h(n[c++], f);
					else {
						let t = n[c++];
						s++, p ? h(t, f) : e.replaceChild(t, f), (r || t[Us]) && (t[Us] = m);
					}
				} else s++;
			} else f.remove(), s++;
		}
	}
}
var Zs = "_$$", Qs = "_$SOLID_EVENT_OWNER", $s = Symbol(), ec = Object.prototype.hasOwnProperty, tc = {}, nc = /* @__PURE__ */ new Set(), rc = /* @__PURE__ */ new Map();
function ic(e, t, n, r = {}) {
	let i;
	sc(t);
	try {
		Ts((a) => {
			i = a, r.onError && (j()[gt] = r.onError);
			let o = e();
			t === document ? B(() => Eo(o), () => {}) : K(t, () => o, t.firstChild ? null : void 0, n, {
				...r.insertOptions,
				schedule: !0
			});
		}, { id: r.renderId }), It();
	} catch (e) {
		throw i && i(), cc(t), e;
	}
	return () => {
		i(), cc(t), t.textContent = "";
	};
}
function ac(e, t, n) {
	let r = document.createElement("template");
	r.innerHTML = e;
	let i = r.content.firstChild;
	return n === 2 ? i.firstChild : i;
}
function H(e, t) {
	let n;
	return (r) => (n ||= ac(e, r, t), t === 1 ? document.importNode(n, !0) : n.cloneNode(!0));
}
function oc(e) {
	for (let t of e) nc.has(t) || (nc.add(t), rc.forEach((e, n) => dc(t, n, e)));
}
function sc(e) {
	let t = lc(e, e);
	t && (t.roots = (t.roots || 0) + 1);
}
function cc(e) {
	let t = rc.get(e);
	t && (t.roots > 1 ? t.roots-- : delete t.roots), uc(e, e);
}
function lc(e, t = e) {
	if (!e || !t) return;
	let n = rc.get(e);
	return n || rc.set(e, n = {
		owners: /* @__PURE__ */ new Map(),
		handlers: /* @__PURE__ */ new Map()
	}), n.owners.set(t, (n.owners.get(t) || 0) + 1), nc.forEach((t) => dc(t, e, n)), n;
}
function uc(e, t = e) {
	let n = rc.get(e);
	if (!n) return;
	let r = n.owners.get(t);
	r > 1 ? n.owners.set(t, r - 1) : n.owners.delete(t), n.owners.size || (n.handlers.forEach((t, n) => e.removeEventListener(n, t)), rc.delete(e));
}
function dc(e, t, n) {
	if (n.handlers.has(e)) return;
	let r = (e) => Jc(e, t, n);
	n.handlers.set(e, r), t.addEventListener(e, r);
}
function fc(e) {
	for (; e;) {
		if (rc.get(e)?.roots) return e;
		e = pc(e);
	}
}
var pc = (e) => e._$host || e.parentNode || e.host;
function mc(e, t) {
	let n = 0;
	for (; e;) {
		if (t.owners.has(e)) return {
			owner: e,
			distance: n
		};
		n++, e = pc(e);
	}
}
var hc = null, gc = [];
function _c(e, t) {
	for (let n = 0; n < e.length; n++) e[n](t);
}
function vc(e, t) {
	hc !== null && e._$claimed && gc.some((e) => e.includes(t.slice(t.indexOf(":") + 1))) && _c(hc, e);
}
function yc(e, t) {
	return hc !== null && !e._$claimed && (e._$claimed = !0, t === void 0 ? _c(hc, e) : _r(t, () => _c(hc, e))), e;
}
function U(e, t, n) {
	if (Hc(e)) return;
	let r = t === "multiple" && e.localName === "select";
	if (n == null || n === !1) e.removeAttribute(t);
	else if (e.setAttribute(t, n === !0 ? "" : n), r && !e._$multiple) {
		let t = e.options;
		for (let e = 0; e < t.length; e++) t[e].defaultSelected && (t[e].selected = !0);
	}
	r && (e._$multiple = !0), vc(e, t);
}
function bc(e, t, n, r) {
	Hc(e) || (r == null || r === !1 ? e.removeAttributeNS(t, n.indexOf(":") > -1 ? n.split(":").pop() : n) : e.setAttributeNS(t, n, r === !0 ? "" : r), vc(e, n));
}
function W(e, t, n) {
	if (typeof t == "number" && (t = "" + t), typeof n == "number" && (n = "" + n), Hc(e)) {
		e._$classes = t && typeof t == "object" ? Wc(t) : void 0;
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
	typeof n == "string" ? (r = {}, e.removeAttribute("class")) : r = e._$classes || Wc(n || {}), t = Wc(t);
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
function xc(e, t, n, r) {
	if (r) {
		let r = Zs + t, i;
		Array.isArray(n) ? (i = n[1], e[r] = n[0]) : e[r] = n, e[`${r}Data`] = i;
	} else {
		if (Array.isArray(n)) {
			let r = n[0], i = (t) => r.call(e, n[1], t);
			return i[$s] = n, e.addEventListener(t, i), i;
		}
		return e.addEventListener(t, n, typeof n != "function" && n), n;
	}
}
function Sc(e, t, n) {
	if (Hc(e)) return;
	if (!t) {
		(n || e._$styles) && (U(e, "style"), e._$styles = void 0);
		return;
	}
	let r = e.style;
	if (typeof t == "string") return e._$styles = void 0, r.cssText = t;
	typeof n == "string" && (r.cssText = "", n = void 0);
	let i = e._$styles;
	i ||= e._$styles = n ? { ...n } : {};
	let a, o;
	for (o in i) ec.call(t, o) && t[o] != null || (r.removeProperty(o), delete i[o]);
	for (o in t) ec.call(t, o) && (a = t[o], a != null && a !== i[o] && (r.setProperty(o, a), i[o] = a));
}
function G(e) {
	if (typeof e != "object" || !e) return e;
	if (Array.isArray(e)) return e.map(G);
	if (e[kr] !== e) return e;
	let t = Reflect.ownKeys(e), n = {};
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		typeof i == "string" && (n[i] = e[i]);
	}
	return n;
}
function Cc(e, t, n) {
	Hc(e) || (n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n));
}
function wc(e, t, n, r, i, a) {
	let o = {}, s = hc !== null && (e.localName === "a" || e.localName === "form") ? j() : void 0, c = 0, l = (t) => {
		let n = t.ref;
		n !== o.ref && (typeof n == "function" || Array.isArray(n)) && Nc(() => n, e), Kc = c, zc(e, t, !0, o, !0), Kc = 0, s !== void 0 && yc(e, s);
	}, u = (e) => () => {
		let t = e();
		return c = Rs(), t;
	};
	if (Array.isArray(t)) return B(u(() => kc({}, t, void 0, r)), l), !n && !(r !== void 0 && r("children")) && K(e, () => {
		for (let e = t.length - 1; e >= 0; e--) {
			let n = Ec(t[e]);
			if (n && Dc(n, "children")) return Oc(n, "children");
		}
	}), o;
	if (B(u(() => {
		let e = Ec(t), n = {}, i = Jo(e);
		if (i !== void 0) return Tc(n, i, r);
		if (e) {
			let t = qo(e);
			t instanceof jo ? jc(n, t, 1, r) : t === void 0 ? jc(n, e, kr in e ? 2 : 0, r) : kc(n, t.sources, t.kinds, r);
		}
		return n;
	}), l), !n && !(r !== void 0 && r("children"))) {
		if (typeof t != "function" && t != null && Ho(t)) {
			let n = Object.getOwnPropertyDescriptor(t, "children");
			n !== void 0 && (n.get === void 0 ? K(e, n.value) : K(e, () => t.children));
		} else K(e, () => {
			let e = Ec(t);
			return e && Dc(e, "children") ? Oc(e, "children") : void 0;
		});
	}
	return o;
}
function Tc(e, t, n) {
	for (let [r, i] of t) {
		if (typeof r != "string" || r === "children" || n !== void 0 && n(r)) continue;
		let t = i[r];
		e[r] = r === "style" || r === "class" ? G(t) : t;
	}
	return e;
}
function Ec(e) {
	return typeof e == "function" ? e() : e;
}
function Dc(e, t) {
	let n = qo(e);
	return n instanceof jo ? Ro(n, 1, t) : t in e;
}
function Oc(e, t) {
	let n = qo(e);
	return n instanceof jo ? zo(n, 1, t) : e[t];
}
function kc(e, t, n, r) {
	let i = [], a = [];
	for (let e = 0; e < t.length; e++) Ac(i, a, t[e], n === void 0 ? 3 : n[e]);
	for (let t = 0; t < i.length; t++) jc(e, i[t], a[t], r, i, a, t + 1);
	return e;
}
function Ac(e, t, n, r) {
	if (r !== 3) {
		e.push(n), t.push(r);
		return;
	}
	if (n = Ec(n), !n) return;
	let i = qo(n);
	if (i instanceof jo) e.push(i), t.push(1);
	else if (i !== void 0) {
		let n = i.sources, r = i.kinds;
		for (let i = 0; i < n.length; i++) Ac(e, t, n[i], r[i]);
	} else e.push(n), t.push(kr in n ? 2 : 0);
}
function jc(e, t, n, r, i, a, o) {
	let s = Lo(t, n);
	outer: for (let c = 0; c < s.length; c++) {
		let l = s[c];
		if (typeof l != "string" || l === "children" || r !== void 0 && r(l)) continue;
		if (i !== void 0) {
			for (let e = o; e < i.length; e++) if (Ro(i[e], a[e], l)) continue outer;
		}
		let u = zo(t, n, l);
		e[l] = l === "style" || l === "class" ? G(u) : u;
	}
}
function Mc(e, t) {
	Array.isArray(e) ? e.flat(Infinity).forEach((e) => e && e(t)) : e(t);
}
function Nc(e, t) {
	let n = qn(e);
	Yn(() => Mc(n, t));
}
var Pc = { scope: !0 }, Fc = null, Ic = null, Lc = null;
function Rc() {
	Lc = tl;
}
function K(e, t, n, r, i) {
	let a = n !== void 0;
	if (a && !r && (r = []), Fc !== null && (r = Fc.claimInitial(e, a, r)), typeof t != "function" && (t = $c(t, r, a, !0), typeof t != "function")) {
		Yc(e, t, r, n), Lc !== null && i && i.host && Lc(t, i.host);
		return;
	}
	if (a && r.length === 0) {
		let t = document.createTextNode("");
		e.insertBefore(t, n), r = [t];
	}
	let o = !1;
	B(() => {
		Fc !== null && (r = Fc.reclaimRegion(r, e, n));
		let s = $c(t(), r, a, !0), c = o;
		return o = !0, typeof s == "function" ? (B(() => (Fc !== null && (r = Fc.reclaimRegion(r, e, n)), $c(s, r, a)), (t) => {
			r = Yc(e, t, r, n), Lc !== null && i && i.host && Lc(r, i.host);
		}, c && !(i && i.schedule) ? {
			...i,
			schedule: !0
		} : i), tc) : s;
	}, (t) => {
		t !== tc && (r = Yc(e, t, r, n), Lc !== null && i && i.host && Lc(r, i.host));
	}, t.$s ? i ? {
		...i,
		scope: !0
	} : Pc : i);
}
function zc(e, t, n, r = {}, i = !1) {
	let a = e.nodeName;
	t ||= {};
	for (let n in r) if (!(n in t)) {
		if (n === "children") continue;
		r[n] = qc(e, n, null, r[n], i, a);
	}
	for (let o in t) o === "children" ? n || Yc(e, $c(t.children, void 0, !1)) : r[o] = qc(e, o, t[o], r[o], i, a);
}
function Bc(e) {
	let t = Bs.hydrating && al(), n = Hc() && Bs.registry.get(t);
	if (!n) {
		if (!e) throw Error(`Hydration Mismatch. Unable to find DOM nodes for hydration key: ${t}`);
		return e(!0);
	}
	return Bs.completed && Bs.completed.add(n), Bs.registry.delete(t), n;
}
function Vc() {
	Bs.events && !Bs.events.queued && (queueMicrotask(() => {
		let { completed: e, events: t } = Bs;
		if (t) {
			for (t.queued = !1; t.length;) {
				let [n, r] = t[0];
				if (!e.has(n)) return;
				t.shift();
				let i, a, o, s;
				for (let [e, t] of rc) {
					if (!t.handlers.has(r.type)) continue;
					let n = mc(r.target, t);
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
					for (let e = 0; e < s.length; e++) Jc(r, s[e].container, s[e].state);
				} else i && Jc(r, i, a);
				It();
			}
			Bs.done && (Bs.events = _$HY.events = null, Bs.completed = _$HY.completed = null);
		}
	}), Bs.events.queued = !0);
}
function Hc(e) {
	return !Bs.hydrating || Bs.isClaiming && !Bs.isClaiming() ? !1 : !e || e.isConnected ? !0 : Uc !== null && Uc.claimed(e);
}
var Uc = null;
function Wc(e) {
	if (Array.isArray(e)) {
		let t = {};
		Gc(e, t), e = t;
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
function Gc(e, t) {
	for (let n = 0, r = e.length; n < r; n++) {
		let r = e[n];
		Array.isArray(r) ? Gc(r, t) : typeof r == "object" && r ? Object.assign(t, r) : typeof r != "boolean" && (r || r === 0) && (t[r] = !0);
	}
}
var Kc = 0;
function qc(e, t, n, r, i, a) {
	if (t === "style") return Sc(e, n, r), n;
	if (t === "class") return W(e, n, r), n;
	if (n === r && (Kc || Vs[a]?.[t] !== 1)) return r;
	if (t === "ref") return !i && n && Nc(() => n, e), n;
	let o, s = t.indexOf(":") > -1;
	if (!s && t.startsWith("on") && (o = t.charCodeAt(2)) > 64 && o < 91) {
		let i = t.slice(2).toLowerCase(), a = Ks.has(i);
		if (!a && r) {
			if (Array.isArray(n) && typeof r == "function" && r[$s] === n) return r;
			e.removeEventListener(i, r, typeof r != "function" && r);
		}
		if (a || n) {
			let t = xc(e, i, n, a);
			if (a && oc([i]), !a) return t;
		}
	} else if (s && t.slice(0, 5) === "prop:" || Hs.has(t) || Vs[a]?.[t]) {
		if (s) t = t.slice(5);
		else if (Hc(e)) return n;
		t === "value" && a === "SELECT" ? Zc(e, n) : (t === "value" || t === "defaultValue") && (a === "INPUT" || a === "TEXTAREA") ? n == null && /^(checkbox|radio)$/.test(e.type) ? e.removeAttribute("value") : e[t] = n ?? "" : e[t] = n, vc(e, t);
	} else {
		let r = s && Ys[t.split(":")[0]];
		r ? bc(e, r, t, n) : U(e, t, n);
	}
	return n;
}
function Jc(e, t, n) {
	if (Fc !== null && Fc.dedupEvent(e)) return;
	let r = e[Qs], i;
	if (r) {
		if (r === !0 || r === t || !t.contains(r)) return;
		i = r;
	}
	let a = n.owners.size === 1 && n.owners.has(t) ? t : mc(e.target, n)?.owner;
	if (!a || a === i) return;
	e[Qs] = a;
	let o = i || e.target, s = Zs + e.type, c = (t, n) => Object.defineProperty(e, t, {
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
		for (; o && l() && !u();) o = pc(o);
	};
	if (i) i === e.target && (o = pc(i)), o && o !== a && d();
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
function Yc(e, t, n, r) {
	if (Fc !== null && Hc(e)) {
		if (t && t !== n) {
			let e = Array.isArray(t);
			for (let r of e ? t : [t]) if (r && r.nodeType) {
				if (!Hc(r)) return n;
			} else if (e && (typeof r == "string" || typeof r == "number")) return n;
		}
		return t;
	}
	if (t === n) return t;
	if (Fc !== null && Bs.hydrating && t && t.length !== 0) {
		let r = [].concat(n ?? []);
		if ([].concat(t).every((t) => (t === r[0] && r.shift(), t?.parentNode === e)) && !r.length) return t;
	}
	let i = typeof t;
	if (i === "string" || i === "number") {
		let r = typeof n;
		r === "string" || r === "number" ? e.firstChild.data = t : nl(e, n) ? e.textContent = t : (rl(e, n), e.insertBefore(document.createTextNode(t), e.firstChild));
	} else if (t === void 0) il(e, n, r);
	else if (t.nodeType) Array.isArray(n) ? il(e, n, r ?? null, t) : n != null && n.nodeType ? n.parentNode === e ? e.replaceChild(t, n) : e.appendChild(t) : n != null && e.firstChild ? e.replaceChild(t, e.firstChild) : e.appendChild(t), (r || t[Us]) && (t[Us] = r || e);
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
		t.length === 0 ? il(e, n, r) : i ? Xs(e, n, t, r) : (n != null && il(e, n), Xs(e, [], t));
	}
	return Ic && Ic(e), t;
}
function Xc(e) {
	(e = e.currentTarget || e)._$v = null, e.removeEventListener("change", Xc, !0);
}
function Zc(e, t) {
	let n = e._$v && e._$v.map;
	if (t != null && t.map ? n || e.addEventListener("change", Xc, !0) : n && e.removeEventListener("change", Xc, !0), t == null) return e._$v = null, queueMicrotask(() => e.value = t) || (e.value = t);
	e._$v = t, (Ic ||= Qc)(e), queueMicrotask(() => Ic(e));
}
function Qc(e) {
	e && e._$v == null && (e = e.parentNode);
	let t = e && e._$v;
	if (t != null) {
		if (t.map) {
			let n = [...e.options];
			for (let e = 0; e < n.length; e++) n[e].selected = t.some((t) => t == n[e].value);
			t.every((e) => n.some((t) => t.value == e)) && Xc(e);
		} else e.value = t, e.selectedIndex > -1 && e.value == t && (e._$v = null);
	}
}
function $c(e, t, n, r) {
	if (e = Eo(e, {
		skipNonRendered: !0,
		doNotUnwrap: r
	}), r && typeof e == "function") return e;
	if (n && !Array.isArray(e) && (e = [e ?? ""]), Fc !== null && Bs.hydrating && Array.isArray(e)) for (let n = 0, r = e.length; n < r; n++) {
		let r = e[n], i = t && t[n], a = typeof r;
		(a === "string" || a === "number") && i && i.nodeType === 3 && Hc(i) && (e[n] = i);
	}
	return e;
}
function el() {
	return this[Gs]();
}
function tl(e, t) {
	if (Array.isArray(e)) for (let n = 0, r = e.length; n < r; n++) tl(e[n], t);
	else e && e.nodeType && e[Gs] !== t && (e[Gs] = t, Object.defineProperty(e, "_$host", {
		get: el,
		configurable: !0
	}));
}
function nl(e, t) {
	if (t == null) return !0;
	if (Array.isArray(t)) return t.length ? e.firstChild === t[0] && e.lastChild === t[t.length - 1] : e.firstChild === null;
	if (t === "") return e.firstChild === null;
	if (t.nodeType) return e.firstChild === t && e.lastChild === t;
	let n = e.firstChild;
	return n !== null && n.nodeType === 3 && e.lastChild === n;
}
function rl(e, t) {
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
function il(e, t, n, r) {
	if (n === void 0) return nl(e, t) ? e.textContent = "" : rl(e, t);
	if (t.length) {
		let i = !1;
		for (let a = t.length - 1; a >= 0; a--) {
			let o = t[a];
			if (r !== o) {
				let t = o[Us], s = o.parentNode === e && (!t || t === (n || e));
				r && !i && !a ? s ? e.replaceChild(r, o) : e.insertBefore(r, n) : s && o.remove();
			} else i = !0;
		}
	} else r && e.insertBefore(r, n);
	r && (n || r[Us]) && (r[Us] = n || e);
}
function al() {
	return Bs.getNextContextId();
}
function ol(e) {
	return _r(fe(), () => sl(e));
}
function sl(e) {
	let t = document.createTextNode(""), n = document.createTextNode(""), r = document.createTextNode(""), i = () => e.mount || document.body, a = L(() => [n, e.children], {
		ssrSource: "client",
		loadingValue: void 0
	});
	return Es(() => [
		i(),
		a(),
		j()
	], ([, e, a]) => {
		let o = qn(i);
		o.appendChild(r);
		let s = _r(a, () => Ts((n) => (Rc(), K(o, e, r, void 0, { host: () => t.parentNode }), n)));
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
	}), Ds(i, () => {
		let e = qn(i), n = fc(t);
		if (n && !n.contains(e)) return lc(e, n), () => uc(e, n);
	}, { ssrSource: "client" }), Bs.hydrating ? L(() => t, {
		ssrSource: "client",
		loadingValue: void 0
	}) : t;
}
function cl(e, t) {
	return zs(e, t, ll);
}
function ll(e, t) {
	let n = Bs.hydrating, r = () => dl(e, qn(() => t.is), qn(() => t.xmlns)), i = n ? Bc(r) : r();
	return wc(i, t), n && Vc(), i;
}
function ul(e) {
	return z(cl(() => e.component), I(e, "component"));
}
function dl(e, t = void 0, n = void 0) {
	return n ? document.createElementNS(n, e, { is: t }) : qs.has(e) ? document.createElementNS(Ys.svg, e) : Js.has(e) ? document.createElementNS(Ys.mathml, e) : document.createElement(e, { is: t });
}
// node_modules/clsx/dist/clsx.mjs
function fl(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = fl(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function pl() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = fl(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var ml = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, hl = (e, t) => ({
	classGroupId: e,
	validator: t
}), gl = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), _l = "-", vl = [], yl = "arbitrary..", bl = (e) => {
	let t = Cl(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return Sl(e);
			let n = e.split(_l);
			return xl(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? ml(i, t) : t : i || vl;
			}
			return n[e] || vl;
		}
	};
}, xl = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = xl(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(_l) : e.slice(t).join(_l), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, Sl = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? yl + r : void 0;
})(), Cl = (e) => {
	let { theme: t, classGroups: n } = e;
	return wl(n, t);
}, wl = (e, t) => {
	let n = gl();
	for (let r in e) {
		let i = e[r];
		Tl(i, n, r, t);
	}
	return n;
}, Tl = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) {
		let i = e[a];
		El(i, t, n, r);
	}
}, El = (e, t, n, r) => {
	typeof e == "string" ? Dl(e, t, n) : typeof e == "function" ? Ol(e, t, n, r) : kl(e, t, n, r);
}, Dl = (e, t, n) => {
	let r = e === "" ? t : Al(t, e);
	r.classGroupId = n;
}, Ol = (e, t, n, r) => {
	jl(e) ? Tl(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(hl(n, e)));
}, kl = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		Tl(o, Al(t, a), n, r);
	}
}, Al = (e, t) => {
	let n = e, r = t.split(_l), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = gl(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, jl = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Ml = (e) => {
	if (e < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let t = 0, n = Object.create(null), r = Object.create(null), i = (i, a) => {
		n[i] = a, t++, t > e && (t = 0, r = n, n = Object.create(null));
	};
	return {
		get(e) {
			let t = n[e];
			if (t !== void 0) return t;
			if ((t = r[e]) !== void 0) return i(e, t), t;
		},
		set(e, t) {
			e in n ? n[e] = t : i(e, t);
		}
	};
}, Nl = "!", Pl = ":", Fl = [], Il = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), Ll = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === Pl) {
					t.push(e.slice(i, s)), i = s + 1;
					continue;
				}
				if (c === "/") {
					a = s;
					continue;
				}
			}
			if (c === "[") n++;
			else if (c === "]") n--;
			else if (c === "(") r++;
			else if (c === ")") r--;
			else if (c === "\\") s++;
			else if (c === "\"" || c === "'") for (; ++s < o;) {
				let t = e[s];
				if (t === "\\") s++;
				else if (t === c) break;
			}
		}
		let s = t.length === 0 ? e : e.slice(i), c = s, l = !1;
		s.endsWith(Nl) ? (c = s.slice(0, -1), l = !0) : s.startsWith(Nl) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(Nl) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return Il(t, l, c, d);
	};
	if (t) {
		let e = t + Pl, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : Il(Fl, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, Rl = (e) => {
	let t = /* @__PURE__ */ new Map();
	return e.orderSensitiveModifiers.forEach((e, n) => {
		t.set(e, 1e6 + n);
	}), (e) => {
		let n = [], r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = a[0] === "[", s = t.has(a);
			o || s ? (r.length > 0 && (r.sort(), n.push(...r), r = []), n.push(a)) : r.push(a);
		}
		return r.length > 0 && (r.sort(), n.push(...r)), n;
	};
}, zl = (e) => ({
	cache: Ml(e.cacheSize),
	parseClassName: Ll(e),
	sortModifiers: Rl(e),
	postfixLookupClassGroupIds: Bl(e),
	...bl(e)
}), Bl = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, Vl = /\s+/, Hl = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(Vl), l = "";
	for (let e = c.length - 1; e >= 0; --e) {
		let t = c[e], { isExternal: u, modifiers: d, hasImportantModifier: f, baseClassName: p, maybePostfixModifierPosition: m } = n(t);
		if (u) {
			l = t + (l.length > 0 ? " " + l : l);
			continue;
		}
		let h = !!m, g;
		if (h) {
			g = r(p.substring(0, m));
			let e = g && o[g] ? r(p) : void 0;
			e && e !== g && (g = e, h = !1);
		} else g = r(p);
		if (!g) {
			if (!h || (g = r(p), !g)) {
				l = t + (l.length > 0 ? " " + l : l);
				continue;
			}
			h = !1;
		}
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + Nl : _, y = v + g;
		if (s.indexOf(y) > -1) continue;
		s.push(y);
		let b = i(g, h);
		for (let e = 0; e < b.length; ++e) {
			let t = b[e];
			s.push(v + t);
		}
		l = t + (l.length > 0 ? " " + l : l);
	}
	return l;
}, Ul = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = Wl(n)) && (i && (i += " "), i += r);
	return i;
}, Wl = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = Wl(e[r])) && (n && (n += " "), n += t);
	return n;
}, Gl = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = zl(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = Hl(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(Ul(...e));
}, Kl = [], ql = (e) => {
	let t = (t) => t[e] || Kl;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, Jl = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Yl = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Xl = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Zl = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Ql = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, $l = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, eu = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, tu = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, nu = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, ru = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, iu = (e) => Xl.test(e), q = (e) => !!e && !Number.isNaN(Number(e)), au = (e) => !!e && Number.isInteger(Number(e)), ou = (e) => e.endsWith("%") && q(e.slice(0, -1)), su = (e) => Zl.test(e), cu = () => !0, lu = (e) => (Ql.test(e) || $l.test(e)) && !eu.test(e), uu = (e) => tu.test(e) && !eu.test(e), du = () => !1, fu = (e) => nu.test(e), pu = (e) => ru.test(e), mu = (e) => !J(e) && !Y(e), hu = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), gu = (e) => Nu(e, Lu, du), J = (e) => Jl.test(e), _u = (e) => Nu(e, Ru, lu), vu = (e) => Nu(e, zu, uu), yu = (e) => Nu(e, Bu, q), bu = (e) => Nu(e, Hu, cu), xu = (e) => Nu(e, Vu, du), Su = (e) => Nu(e, Fu, du), Cu = (e) => Nu(e, Iu, pu), wu = (e) => Nu(e, Uu, fu), Y = (e) => Yl.test(e), Tu = (e) => Pu(e, Ru), Eu = (e) => Pu(e, zu, !0), Du = (e) => Pu(e, Vu), Ou = (e) => Pu(e, Fu), ku = (e) => Pu(e, Lu), Au = (e) => Pu(e, Iu), ju = (e) => Pu(e, Uu, !0), Mu = (e) => Pu(e, Hu, !0), Nu = (e, t, n) => {
	let r = Jl.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, Pu = (e, t, n = !1) => {
	let r = Yl.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, Fu = (e) => e === "position" || e === "percentage", Iu = (e) => e === "image" || e === "url", Lu = (e) => e === "length" || e === "size" || e === "bg-size", Ru = (e) => e === "length", zu = (e) => e !== "color", Bu = (e) => e === "number", Vu = (e) => e === "family-name", Hu = (e) => e === "number" || e === "weight", Uu = (e) => e === "shadow", Wu = /*#__PURE__*/ Gl(() => {
	let e = ql("color"), t = ql("font"), n = ql("text"), r = ql("font-weight"), i = ql("tracking"), a = ql("leading"), o = ql("breakpoint"), s = ql("container"), c = ql("spacing"), l = ql("radius"), u = ql("shadow"), d = ql("inset-shadow"), f = ql("text-shadow"), p = ql("drop-shadow"), m = ql("blur"), h = ql("perspective"), g = ql("aspect"), _ = ql("ease"), v = ql("animate"), y = () => [
		"auto",
		"avoid",
		"all",
		"avoid-page",
		"page",
		"left",
		"right",
		"column"
	], b = () => [
		"center",
		"top",
		"bottom",
		"left",
		"right",
		"top-left",
		"left-top",
		"top-right",
		"right-top",
		"bottom-right",
		"right-bottom",
		"bottom-left",
		"left-bottom"
	], x = () => [
		...b(),
		Y,
		J
	], S = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	], C = () => [
		"auto",
		"contain",
		"none"
	], w = () => [
		Y,
		J,
		c
	], T = () => [
		iu,
		"full",
		"auto",
		...w()
	], E = () => [
		au,
		"none",
		"subgrid",
		Y,
		J
	], D = () => [
		"auto",
		{ span: [
			"full",
			au,
			Y,
			J
		] },
		au,
		Y,
		J
	], ee = () => [
		au,
		"auto",
		Y,
		J
	], te = () => [
		"auto",
		"min",
		"max",
		"fr",
		q,
		Y,
		J
	], ne = () => [
		"start",
		"end",
		"center",
		"between",
		"around",
		"evenly",
		"stretch",
		"baseline",
		"center-safe",
		"end-safe"
	], re = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], O = () => ["auto", ...w()], ie = () => [
		iu,
		"auto",
		"full",
		"dvw",
		"dvh",
		"lvw",
		"lvh",
		"svw",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], ae = () => [
		s,
		iu,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], oe = () => [
		iu,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], k = () => [
		e,
		Y,
		J
	], se = () => [
		...b(),
		Ou,
		Su,
		{ position: [Y, J] }
	], ce = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], A = () => [
		"auto",
		"cover",
		"contain",
		ku,
		gu,
		{ size: [Y, J] }
	], j = () => [
		ou,
		Tu,
		_u
	], le = () => [
		"",
		"none",
		"full",
		l,
		Y,
		J
	], ue = () => [
		"",
		q,
		Tu,
		_u
	], de = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], fe = () => [
		"normal",
		"multiply",
		"screen",
		"overlay",
		"darken",
		"lighten",
		"color-dodge",
		"color-burn",
		"hard-light",
		"soft-light",
		"difference",
		"exclusion",
		"hue",
		"saturation",
		"color",
		"luminosity"
	], pe = () => [
		q,
		ou,
		Eu,
		vu
	], me = () => [
		"",
		"none",
		m,
		Y,
		J
	], he = () => [
		"none",
		q,
		Y,
		J
	], ge = () => [
		"none",
		q,
		Y,
		J
	], _e = () => [
		q,
		Y,
		J
	], ve = () => [
		iu,
		"full",
		...w()
	];
	return {
		cacheSize: 500,
		theme: {
			animate: [
				"spin",
				"ping",
				"pulse",
				"bounce"
			],
			aspect: ["video"],
			blur: [su],
			breakpoint: [su],
			color: [cu],
			container: [su],
			"drop-shadow": [su],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [mu],
			"font-weight": [
				"thin",
				"extralight",
				"light",
				"normal",
				"medium",
				"semibold",
				"bold",
				"extrabold",
				"black"
			],
			"inset-shadow": [su],
			leading: [
				"none",
				"tight",
				"snug",
				"normal",
				"relaxed",
				"loose"
			],
			perspective: [
				"dramatic",
				"near",
				"normal",
				"midrange",
				"distant",
				"none"
			],
			radius: [su],
			shadow: [su],
			spacing: ["px", q],
			text: [su],
			"text-shadow": [su],
			tracking: [
				"tighter",
				"tight",
				"normal",
				"wide",
				"wider",
				"widest"
			]
		},
		classGroups: {
			aspect: [{ aspect: [
				"auto",
				"square",
				iu,
				J,
				Y,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				Y,
				J
			] }],
			"container-named": [hu],
			columns: [{ columns: [
				q,
				"auto",
				J,
				Y,
				s
			] }],
			"break-after": [{ "break-after": y() }],
			"break-before": [{ "break-before": y() }],
			"break-inside": [{ "break-inside": [
				"auto",
				"avoid",
				"avoid-page",
				"avoid-column"
			] }],
			"box-decoration": [{ "box-decoration": ["slice", "clone"] }],
			box: [{ box: ["border", "content"] }],
			display: [
				"block",
				"inline-block",
				"inline",
				"flex",
				"inline-flex",
				"table",
				"inline-table",
				"table-caption",
				"table-cell",
				"table-column",
				"table-column-group",
				"table-footer-group",
				"table-header-group",
				"table-row-group",
				"table-row",
				"flow-root",
				"grid",
				"inline-grid",
				"contents",
				"list-item",
				"hidden"
			],
			sr: ["sr-only"],
			"not-sr": ["not-sr-only"],
			float: [{ float: [
				"right",
				"left",
				"none",
				"start",
				"end"
			] }],
			clear: [{ clear: [
				"left",
				"right",
				"both",
				"none",
				"start",
				"end"
			] }],
			isolation: ["isolate", "isolation-auto"],
			contain: [{ contain: [
				"none",
				"content",
				"strict",
				Y,
				J
			] }],
			"contain-size": [{ contain: ["size", "inline-size"] }],
			"contain-layout": ["contain-layout"],
			"contain-paint": ["contain-paint"],
			"contain-style": ["contain-style"],
			"object-fit": [{ object: [
				"contain",
				"cover",
				"fill",
				"none",
				"scale-down"
			] }],
			"object-position": [{ object: x() }],
			overflow: [{ overflow: S() }],
			"overflow-x": [{ "overflow-x": S() }],
			"overflow-y": [{ "overflow-y": S() }],
			overscroll: [{ overscroll: C() }],
			"overscroll-x": [{ "overscroll-x": C() }],
			"overscroll-y": [{ "overscroll-y": C() }],
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			inset: [{ inset: T() }],
			"inset-x": [{ "inset-x": T() }],
			"inset-y": [{ "inset-y": T() }],
			start: [{
				"inset-s": T(),
				start: T()
			}],
			end: [{
				"inset-e": T(),
				end: T()
			}],
			"inset-bs": [{ "inset-bs": T() }],
			"inset-be": [{ "inset-be": T() }],
			top: [{ top: T() }],
			right: [{ right: T() }],
			bottom: [{ bottom: T() }],
			left: [{ left: T() }],
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			z: [{ z: [
				au,
				"auto",
				Y,
				J
			] }],
			basis: [{ basis: [
				iu,
				"full",
				"auto",
				s,
				...w()
			] }],
			"flex-direction": [{ flex: [
				"row",
				"row-reverse",
				"col",
				"col-reverse"
			] }],
			"flex-wrap": [{ flex: [
				"nowrap",
				"wrap",
				"wrap-reverse"
			] }],
			flex: [{ flex: [
				q,
				iu,
				"auto",
				"initial",
				"none",
				Y,
				J
			] }],
			grow: [{ grow: [
				"",
				q,
				Y,
				J
			] }],
			shrink: [{ shrink: [
				"",
				q,
				Y,
				J
			] }],
			order: [{ order: [
				au,
				"first",
				"last",
				"none",
				Y,
				J
			] }],
			"grid-cols": [{ "grid-cols": E() }],
			"col-start-end": [{ col: D() }],
			"col-start": [{ "col-start": ee() }],
			"col-end": [{ "col-end": ee() }],
			"grid-rows": [{ "grid-rows": E() }],
			"row-start-end": [{ row: D() }],
			"row-start": [{ "row-start": ee() }],
			"row-end": [{ "row-end": ee() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": te() }],
			"auto-rows": [{ "auto-rows": te() }],
			gap: [{ gap: w() }],
			"gap-x": [{ "gap-x": w() }],
			"gap-y": [{ "gap-y": w() }],
			"justify-content": [{ justify: [...ne(), "normal"] }],
			"justify-items": [{ "justify-items": [...re(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...re()] }],
			"align-content": [{ content: ["normal", ...ne()] }],
			"align-items": [{ items: [...re(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...re(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": ne() }],
			"place-items": [{ "place-items": [...re(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...re()] }],
			p: [{ p: w() }],
			px: [{ px: w() }],
			py: [{ py: w() }],
			ps: [{ ps: w() }],
			pe: [{ pe: w() }],
			pbs: [{ pbs: w() }],
			pbe: [{ pbe: w() }],
			pt: [{ pt: w() }],
			pr: [{ pr: w() }],
			pb: [{ pb: w() }],
			pl: [{ pl: w() }],
			m: [{ m: O() }],
			mx: [{ mx: O() }],
			my: [{ my: O() }],
			ms: [{ ms: O() }],
			me: [{ me: O() }],
			mbs: [{ mbs: O() }],
			mbe: [{ mbe: O() }],
			mt: [{ mt: O() }],
			mr: [{ mr: O() }],
			mb: [{ mb: O() }],
			ml: [{ ml: O() }],
			"space-x": [{ "space-x": w() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": w() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: ie() }],
			"inline-size": [{ inline: ["auto", ...ae()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...ae()] }],
			"max-inline-size": [{ "max-inline": ["none", ...ae()] }],
			"block-size": [{ block: ["auto", ...oe()] }],
			"min-block-size": [{ "min-block": ["auto", ...oe()] }],
			"max-block-size": [{ "max-block": ["none", ...oe()] }],
			w: [{ w: [
				s,
				"screen",
				...ie()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...ie()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...ie()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...ie()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...ie()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...ie()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				Tu,
				_u
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				Mu,
				bu
			] }],
			"font-stretch": [{ "font-stretch": [
				"ultra-condensed",
				"extra-condensed",
				"condensed",
				"semi-condensed",
				"normal",
				"semi-expanded",
				"expanded",
				"extra-expanded",
				"ultra-expanded",
				ou,
				Y,
				J
			] }],
			"font-family": [{ font: [
				Du,
				xu,
				t
			] }],
			"font-features": [{ "font-features": [Y, J] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				Y,
				J
			] }],
			"line-clamp": [{ "line-clamp": [
				q,
				"none",
				Y,
				J
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				Y,
				J
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				Y,
				J
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: k() }],
			"text-color": [{ text: k() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...de(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				q,
				"from-font",
				"auto",
				Tu,
				Ou,
				_u
			] }],
			"text-decoration-color": [{ decoration: k() }],
			"underline-offset": [{ "underline-offset": [
				q,
				"auto",
				Y,
				J
			] }],
			"text-transform": [
				"uppercase",
				"lowercase",
				"capitalize",
				"normal-case"
			],
			"text-overflow": ["text-ellipsis", "text-clip"],
			truncate: ["truncate"],
			"text-wrap": [{ text: [
				"wrap",
				"nowrap",
				"balance",
				"pretty"
			] }],
			indent: [{ indent: w() }],
			"tab-size": [{ tab: [
				au,
				Y,
				J
			] }],
			"vertical-align": [{ align: [
				"baseline",
				"top",
				"middle",
				"bottom",
				"text-top",
				"text-bottom",
				"sub",
				"super",
				Y,
				J
			] }],
			whitespace: [{ whitespace: [
				"normal",
				"nowrap",
				"pre",
				"pre-line",
				"pre-wrap",
				"break-spaces"
			] }],
			break: [{ break: [
				"normal",
				"words",
				"all",
				"keep"
			] }],
			wrap: [{ wrap: [
				"break-word",
				"anywhere",
				"normal"
			] }],
			hyphens: [{ hyphens: [
				"none",
				"manual",
				"auto"
			] }],
			content: [{ content: [
				"none",
				Y,
				J
			] }],
			"bg-attachment": [{ bg: [
				"fixed",
				"local",
				"scroll"
			] }],
			"bg-clip": [{ "bg-clip": [
				"border",
				"padding",
				"content",
				"text"
			] }],
			"bg-origin": [{ "bg-origin": [
				"border",
				"padding",
				"content"
			] }],
			"bg-position": [{ bg: se() }],
			"bg-repeat": [{ bg: ce() }],
			"bg-size": [{ bg: A() }],
			"bg-image": [{ bg: [
				"none",
				{
					linear: [
						{ to: [
							"t",
							"tr",
							"r",
							"br",
							"b",
							"bl",
							"l",
							"tl"
						] },
						au,
						Y,
						J
					],
					radial: [
						"",
						Y,
						J
					],
					conic: [
						"",
						au,
						Y,
						J
					]
				},
				Au,
				Cu
			] }],
			"bg-color": [{ bg: k() }],
			"gradient-from-pos": [{ from: j() }],
			"gradient-via-pos": [{ via: j() }],
			"gradient-to-pos": [{ to: j() }],
			"gradient-from": [{ from: k() }],
			"gradient-via": [{ via: k() }],
			"gradient-to": [{ to: k() }],
			rounded: [{ rounded: le() }],
			"rounded-s": [{ "rounded-s": le() }],
			"rounded-e": [{ "rounded-e": le() }],
			"rounded-t": [{ "rounded-t": le() }],
			"rounded-r": [{ "rounded-r": le() }],
			"rounded-b": [{ "rounded-b": le() }],
			"rounded-l": [{ "rounded-l": le() }],
			"rounded-ss": [{ "rounded-ss": le() }],
			"rounded-se": [{ "rounded-se": le() }],
			"rounded-ee": [{ "rounded-ee": le() }],
			"rounded-es": [{ "rounded-es": le() }],
			"rounded-tl": [{ "rounded-tl": le() }],
			"rounded-tr": [{ "rounded-tr": le() }],
			"rounded-br": [{ "rounded-br": le() }],
			"rounded-bl": [{ "rounded-bl": le() }],
			"border-w": [{ border: ue() }],
			"border-w-x": [{ "border-x": ue() }],
			"border-w-y": [{ "border-y": ue() }],
			"border-w-s": [{ "border-s": ue() }],
			"border-w-e": [{ "border-e": ue() }],
			"border-w-bs": [{ "border-bs": ue() }],
			"border-w-be": [{ "border-be": ue() }],
			"border-w-t": [{ "border-t": ue() }],
			"border-w-r": [{ "border-r": ue() }],
			"border-w-b": [{ "border-b": ue() }],
			"border-w-l": [{ "border-l": ue() }],
			"divide-x": [{ "divide-x": ue() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": ue() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...de(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...de(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: k() }],
			"border-color-x": [{ "border-x": k() }],
			"border-color-y": [{ "border-y": k() }],
			"border-color-s": [{ "border-s": k() }],
			"border-color-e": [{ "border-e": k() }],
			"border-color-bs": [{ "border-bs": k() }],
			"border-color-be": [{ "border-be": k() }],
			"border-color-t": [{ "border-t": k() }],
			"border-color-r": [{ "border-r": k() }],
			"border-color-b": [{ "border-b": k() }],
			"border-color-l": [{ "border-l": k() }],
			"divide-color": [{ divide: k() }],
			"outline-style": [{ outline: [
				...de(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				q,
				Y,
				J
			] }],
			"outline-w": [{ outline: [
				"",
				q,
				Tu,
				_u
			] }],
			"outline-color": [{ outline: k() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				ju,
				wu
			] }],
			"shadow-color": [{ shadow: k() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				ju,
				wu
			] }],
			"inset-shadow-color": [{ "inset-shadow": k() }],
			"ring-w": [{ ring: ue() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: k() }],
			"ring-offset-w": [{ "ring-offset": [q, _u] }],
			"ring-offset-color": [{ "ring-offset": k() }],
			"inset-ring-w": [{ "inset-ring": ue() }],
			"inset-ring-color": [{ "inset-ring": k() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				ju,
				wu
			] }],
			"text-shadow-color": [{ "text-shadow": k() }],
			opacity: [{ opacity: [
				q,
				Y,
				J
			] }],
			"mix-blend": [{ "mix-blend": [
				...fe(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": fe() }],
			"mask-clip": [{ "mask-clip": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }, "mask-no-clip"],
			"mask-composite": [{ mask: [
				"add",
				"subtract",
				"intersect",
				"exclude"
			] }],
			"mask-image-linear-pos": [{ "mask-linear": [
				q,
				Y,
				J
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": pe() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": pe() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": k() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": k() }],
			"mask-image-t-from-pos": [{ "mask-t-from": pe() }],
			"mask-image-t-to-pos": [{ "mask-t-to": pe() }],
			"mask-image-t-from-color": [{ "mask-t-from": k() }],
			"mask-image-t-to-color": [{ "mask-t-to": k() }],
			"mask-image-r-from-pos": [{ "mask-r-from": pe() }],
			"mask-image-r-to-pos": [{ "mask-r-to": pe() }],
			"mask-image-r-from-color": [{ "mask-r-from": k() }],
			"mask-image-r-to-color": [{ "mask-r-to": k() }],
			"mask-image-b-from-pos": [{ "mask-b-from": pe() }],
			"mask-image-b-to-pos": [{ "mask-b-to": pe() }],
			"mask-image-b-from-color": [{ "mask-b-from": k() }],
			"mask-image-b-to-color": [{ "mask-b-to": k() }],
			"mask-image-l-from-pos": [{ "mask-l-from": pe() }],
			"mask-image-l-to-pos": [{ "mask-l-to": pe() }],
			"mask-image-l-from-color": [{ "mask-l-from": k() }],
			"mask-image-l-to-color": [{ "mask-l-to": k() }],
			"mask-image-x-from-pos": [{ "mask-x-from": pe() }],
			"mask-image-x-to-pos": [{ "mask-x-to": pe() }],
			"mask-image-x-from-color": [{ "mask-x-from": k() }],
			"mask-image-x-to-color": [{ "mask-x-to": k() }],
			"mask-image-y-from-pos": [{ "mask-y-from": pe() }],
			"mask-image-y-to-pos": [{ "mask-y-to": pe() }],
			"mask-image-y-from-color": [{ "mask-y-from": k() }],
			"mask-image-y-to-color": [{ "mask-y-to": k() }],
			"mask-image-radial": [{ "mask-radial": [Y, J] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": pe() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": pe() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": k() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": k() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				q,
				Y,
				J
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": pe() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": pe() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": k() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": k() }],
			"mask-mode": [{ mask: [
				"alpha",
				"luminance",
				"match"
			] }],
			"mask-origin": [{ "mask-origin": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }],
			"mask-position": [{ mask: se() }],
			"mask-repeat": [{ mask: ce() }],
			"mask-size": [{ mask: A() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				Y,
				J
			] }],
			filter: [{ filter: [
				"",
				"none",
				Y,
				J
			] }],
			blur: [{ blur: me() }],
			brightness: [{ brightness: [
				q,
				Y,
				J
			] }],
			contrast: [{ contrast: [
				q,
				Y,
				J
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				ju,
				wu
			] }],
			"drop-shadow-color": [{ "drop-shadow": k() }],
			grayscale: [{ grayscale: [
				"",
				q,
				Y,
				J
			] }],
			"hue-rotate": [{ "hue-rotate": [
				q,
				Y,
				J
			] }],
			invert: [{ invert: [
				"",
				q,
				Y,
				J
			] }],
			saturate: [{ saturate: [
				q,
				Y,
				J
			] }],
			sepia: [{ sepia: [
				"",
				q,
				Y,
				J
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				Y,
				J
			] }],
			"backdrop-blur": [{ "backdrop-blur": me() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				q,
				Y,
				J
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				q,
				Y,
				J
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				q,
				Y,
				J
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				q,
				Y,
				J
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				q,
				Y,
				J
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				q,
				Y,
				J
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				q,
				Y,
				J
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				q,
				Y,
				J
			] }],
			"border-collapse": [{ border: ["collapse", "separate"] }],
			"border-spacing": [{ "border-spacing": w() }],
			"border-spacing-x": [{ "border-spacing-x": w() }],
			"border-spacing-y": [{ "border-spacing-y": w() }],
			"table-layout": [{ table: ["auto", "fixed"] }],
			caption: [{ caption: ["top", "bottom"] }],
			transition: [{ transition: [
				"",
				"all",
				"colors",
				"opacity",
				"shadow",
				"transform",
				"none",
				Y,
				J
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				q,
				"initial",
				Y,
				J
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				Y,
				J
			] }],
			delay: [{ delay: [
				q,
				Y,
				J
			] }],
			animate: [{ animate: [
				"none",
				v,
				Y,
				J
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				Y,
				J
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: he() }],
			"rotate-x": [{ "rotate-x": he() }],
			"rotate-y": [{ "rotate-y": he() }],
			"rotate-z": [{ "rotate-z": he() }],
			scale: [{ scale: ge() }],
			"scale-x": [{ "scale-x": ge() }],
			"scale-y": [{ "scale-y": ge() }],
			"scale-z": [{ "scale-z": ge() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: _e() }],
			"skew-x": [{ "skew-x": _e() }],
			"skew-y": [{ "skew-y": _e() }],
			transform: [{ transform: [
				Y,
				J,
				"",
				"none",
				"gpu",
				"cpu"
			] }],
			"transform-origin": [{ origin: x() }],
			"transform-style": [{ transform: ["3d", "flat"] }],
			"transform-box": [{ transform: [
				"content",
				"border",
				"fill",
				"stroke",
				"view"
			] }],
			translate: [{ translate: ve() }],
			"translate-x": [{ "translate-x": ve() }],
			"translate-y": [{ "translate-y": ve() }],
			"translate-z": [{ "translate-z": ve() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				au,
				Y,
				J
			] }],
			accent: [{ accent: k() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: k() }],
			"color-scheme": [{ scheme: [
				"normal",
				"dark",
				"light",
				"light-dark",
				"only-dark",
				"only-light"
			] }],
			cursor: [{ cursor: [
				"auto",
				"default",
				"pointer",
				"wait",
				"text",
				"move",
				"help",
				"not-allowed",
				"none",
				"context-menu",
				"progress",
				"cell",
				"crosshair",
				"vertical-text",
				"alias",
				"copy",
				"no-drop",
				"grab",
				"grabbing",
				"all-scroll",
				"col-resize",
				"row-resize",
				"n-resize",
				"e-resize",
				"s-resize",
				"w-resize",
				"ne-resize",
				"nw-resize",
				"se-resize",
				"sw-resize",
				"ew-resize",
				"ns-resize",
				"nesw-resize",
				"nwse-resize",
				"zoom-in",
				"zoom-out",
				Y,
				J
			] }],
			"field-sizing": [{ "field-sizing": ["fixed", "content"] }],
			"pointer-events": [{ "pointer-events": ["auto", "none"] }],
			resize: [{ resize: [
				"none",
				"",
				"y",
				"x"
			] }],
			"scroll-behavior": [{ scroll: ["auto", "smooth"] }],
			"scrollbar-thumb-color": [{ "scrollbar-thumb": k() }],
			"scrollbar-track-color": [{ "scrollbar-track": k() }],
			"scrollbar-gutter": [{ "scrollbar-gutter": [
				"auto",
				"stable",
				"both"
			] }],
			"scrollbar-w": [{ scrollbar: [
				"auto",
				"thin",
				"none"
			] }],
			"scroll-m": [{ "scroll-m": w() }],
			"scroll-mx": [{ "scroll-mx": w() }],
			"scroll-my": [{ "scroll-my": w() }],
			"scroll-ms": [{ "scroll-ms": w() }],
			"scroll-me": [{ "scroll-me": w() }],
			"scroll-mbs": [{ "scroll-mbs": w() }],
			"scroll-mbe": [{ "scroll-mbe": w() }],
			"scroll-mt": [{ "scroll-mt": w() }],
			"scroll-mr": [{ "scroll-mr": w() }],
			"scroll-mb": [{ "scroll-mb": w() }],
			"scroll-ml": [{ "scroll-ml": w() }],
			"scroll-p": [{ "scroll-p": w() }],
			"scroll-px": [{ "scroll-px": w() }],
			"scroll-py": [{ "scroll-py": w() }],
			"scroll-ps": [{ "scroll-ps": w() }],
			"scroll-pe": [{ "scroll-pe": w() }],
			"scroll-pbs": [{ "scroll-pbs": w() }],
			"scroll-pbe": [{ "scroll-pbe": w() }],
			"scroll-pt": [{ "scroll-pt": w() }],
			"scroll-pr": [{ "scroll-pr": w() }],
			"scroll-pb": [{ "scroll-pb": w() }],
			"scroll-pl": [{ "scroll-pl": w() }],
			"snap-align": [{ snap: [
				"start",
				"end",
				"center",
				"align-none"
			] }],
			"snap-stop": [{ snap: ["normal", "always"] }],
			"snap-type": [{ snap: [
				"none",
				"x",
				"y",
				"both"
			] }],
			"snap-strictness": [{ snap: ["mandatory", "proximity"] }],
			touch: [{ touch: [
				"auto",
				"none",
				"manipulation"
			] }],
			"touch-x": [{ "touch-pan": [
				"x",
				"left",
				"right"
			] }],
			"touch-y": [{ "touch-pan": [
				"y",
				"up",
				"down"
			] }],
			"touch-pz": ["touch-pinch-zoom"],
			select: [{ select: [
				"none",
				"text",
				"all",
				"auto"
			] }],
			"will-change": [{ "will-change": [
				"auto",
				"scroll",
				"contents",
				"transform",
				Y,
				J
			] }],
			fill: [{ fill: ["none", ...k()] }],
			"stroke-w": [{ stroke: [
				q,
				Tu,
				_u,
				yu
			] }],
			stroke: [{ stroke: ["none", ...k()] }],
			"forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
		},
		conflictingClassGroups: {
			"container-named": ["container-type"],
			overflow: ["overflow-x", "overflow-y"],
			overscroll: ["overscroll-x", "overscroll-y"],
			inset: [
				"inset-x",
				"inset-y",
				"inset-bs",
				"inset-be",
				"start",
				"end",
				"top",
				"right",
				"bottom",
				"left"
			],
			"inset-x": [
				"start",
				"end",
				"right",
				"left"
			],
			"inset-y": [
				"inset-bs",
				"inset-be",
				"top",
				"bottom"
			],
			flex: [
				"basis",
				"grow",
				"shrink"
			],
			gap: ["gap-x", "gap-y"],
			"place-content": ["align-content", "justify-content"],
			"place-items": ["align-items", "justify-items"],
			"place-self": ["align-self", "justify-self"],
			p: [
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl"
			],
			px: [
				"ps",
				"pe",
				"pr",
				"pl"
			],
			py: [
				"pbs",
				"pbe",
				"pt",
				"pb"
			],
			m: [
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml"
			],
			mx: [
				"ms",
				"me",
				"mr",
				"ml"
			],
			my: [
				"mbs",
				"mbe",
				"mt",
				"mb"
			],
			size: ["w", "h"],
			"font-size": ["leading"],
			"fvn-normal": [
				"fvn-ordinal",
				"fvn-slashed-zero",
				"fvn-figure",
				"fvn-spacing",
				"fvn-fraction"
			],
			"fvn-ordinal": ["fvn-normal"],
			"fvn-slashed-zero": ["fvn-normal"],
			"fvn-figure": ["fvn-normal"],
			"fvn-spacing": ["fvn-normal"],
			"fvn-fraction": ["fvn-normal"],
			"line-clamp": ["display", "overflow"],
			truncate: [
				"text-overflow",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			sr: /* @__PURE__ */ "not-sr.position.size.w.h.p.px.py.ps.pe.pbs.pbe.pt.pr.pb.pl.m.mx.my.ms.me.mbs.mbe.mt.mr.mb.ml.overflow.overflow-x.overflow-y.whitespace".split("."),
			"not-sr": ["sr"],
			rounded: [
				"rounded-s",
				"rounded-e",
				"rounded-t",
				"rounded-r",
				"rounded-b",
				"rounded-l",
				"rounded-ss",
				"rounded-se",
				"rounded-ee",
				"rounded-es",
				"rounded-tl",
				"rounded-tr",
				"rounded-br",
				"rounded-bl"
			],
			"rounded-s": ["rounded-ss", "rounded-es"],
			"rounded-e": ["rounded-se", "rounded-ee"],
			"rounded-t": ["rounded-tl", "rounded-tr"],
			"rounded-r": ["rounded-tr", "rounded-br"],
			"rounded-b": ["rounded-br", "rounded-bl"],
			"rounded-l": ["rounded-tl", "rounded-bl"],
			"border-spacing": ["border-spacing-x", "border-spacing-y"],
			"border-w": [
				"border-w-x",
				"border-w-y",
				"border-w-s",
				"border-w-e",
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-r",
				"border-w-b",
				"border-w-l"
			],
			"border-w-x": [
				"border-w-s",
				"border-w-e",
				"border-w-r",
				"border-w-l"
			],
			"border-w-y": [
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-b"
			],
			"border-color": [
				"border-color-x",
				"border-color-y",
				"border-color-s",
				"border-color-e",
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-r",
				"border-color-b",
				"border-color-l"
			],
			"border-color-x": [
				"border-color-s",
				"border-color-e",
				"border-color-r",
				"border-color-l"
			],
			"border-color-y": [
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-b"
			],
			"mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
			"mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
			"mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
			"mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
			"mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
			"mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
			"mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
			"mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
			translate: [
				"translate-x",
				"translate-y",
				"translate-none"
			],
			"translate-none": [
				"translate",
				"translate-x",
				"translate-y",
				"translate-z",
				"translate-3d"
			],
			"translate-x": ["translate-none"],
			"translate-y": ["translate-none"],
			"translate-z": ["translate-none"],
			"translate-3d": ["translate-none"],
			"scroll-m": [
				"scroll-mx",
				"scroll-my",
				"scroll-ms",
				"scroll-me",
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mr",
				"scroll-mb",
				"scroll-ml"
			],
			"scroll-mx": [
				"scroll-ms",
				"scroll-me",
				"scroll-mr",
				"scroll-ml"
			],
			"scroll-my": [
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mb"
			],
			"scroll-p": [
				"scroll-px",
				"scroll-py",
				"scroll-ps",
				"scroll-pe",
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pr",
				"scroll-pb",
				"scroll-pl"
			],
			"scroll-px": [
				"scroll-ps",
				"scroll-pe",
				"scroll-pr",
				"scroll-pl"
			],
			"scroll-py": [
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pb"
			],
			contain: [
				"contain-size",
				"contain-layout",
				"contain-paint",
				"contain-style"
			],
			"contain-size": ["contain"],
			"contain-layout": ["contain"],
			"contain-paint": ["contain"],
			"contain-style": ["contain"],
			touch: [
				"touch-x",
				"touch-y",
				"touch-pz"
			],
			"touch-x": ["touch"],
			"touch-y": ["touch"],
			"touch-pz": ["touch"]
		},
		conflictingClassGroupModifiers: { "font-size": ["leading"] },
		postfixLookupClassGroups: ["container-type"],
		orderSensitiveModifiers: [
			"*",
			"**",
			"after",
			"backdrop",
			"before",
			"details-content",
			"file",
			"first-letter",
			"first-line",
			"marker",
			"placeholder",
			"selection"
		]
	};
}), X = (...e) => Wu(pl(e)), Gu = class {
	constructor(e) {
		this.stop = () => {
			for (let e of this.animations) e.stop();
		};
		let t = /* @__PURE__ */ new Set();
		for (let n of e) n && t.add(n.grouped || n);
		this.animations = [...t];
	}
	get finished() {
		return Promise.all(this.animations.map((e) => e.finished));
	}
	getAll(e) {
		return this.animations[0][e];
	}
	attachTimeline(e) {
		let t = this.animations.map((t) => t.attachTimeline(e));
		return () => {
			t.forEach((e, t) => {
				e && e(), this.animations[t].stop();
			});
		};
	}
	get time() {
		return this.getAll("time");
	}
	set time(e) {
		for (let t of this.animations) t.time = e;
	}
	get speed() {
		return this.getAll("speed");
	}
	set speed(e) {
		for (let t of this.animations) t.speed = e;
	}
	get state() {
		return this.getAll("state");
	}
	get startTime() {
		return this.getAll("startTime");
	}
	get duration() {
		return Ku(this.animations, "duration");
	}
	get iterationDuration() {
		return Ku(this.animations, "iterationDuration");
	}
	play() {
		for (let e of this.animations) e.play();
	}
	pause() {
		for (let e of this.animations) e.pause();
	}
	cancel() {
		for (let e of this.animations) e.cancel();
	}
	complete() {
		for (let e of this.animations) e.complete();
	}
};
function Ku(e, t) {
	let n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r][t];
		i !== null && i > n && (n = i);
	}
	return n;
}
// node_modules/motion-dom/dist/es/animation/GroupAnimationWithThen.mjs
var qu = class extends Gu {
	then(e, t) {
		return this.finished.finally(e).then(() => {});
	}
};
// node_modules/motion-utils/dist/es/array.mjs
function Ju(e, t) {
	e.indexOf(t) === -1 && e.push(t);
}
function Yu(e, t) {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}
// node_modules/motion-utils/dist/es/clamp.mjs
var Xu = (e, t, n) => n > t ? t : n < e ? e : n, Zu = {}, Qu = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(e), $u = (e) => typeof e == "object" && !!e, ed = (e) => /^0[^.\s]+$/u.test(e);
// node_modules/motion-utils/dist/es/memo.mjs
/*#__NO_SIDE_EFFECTS__*/
function td(e) {
	let t;
	return () => (t === void 0 && (t = e()), t);
}
// node_modules/motion-utils/dist/es/noop.mjs
var nd = /* @__NO_SIDE_EFFECTS__ */ (e) => e, rd = (...e) => e.reduce((e, t) => (n) => t(e(n))), id = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
	let r = t - e;
	return r ? (n - e) / r : 1;
}, ad = class {
	constructor() {
		this.subscriptions = [];
	}
	add(e) {
		return Ju(this.subscriptions, e), () => this.remove(e);
	}
	remove(e) {
		Yu(this.subscriptions, e);
	}
	notify(e, t, n) {
		let r = this.subscriptions.length;
		if (r) {
			if (r === 1) this.subscriptions[0](e, t, n);
			else for (let i = 0; i < r; i++) {
				let r = this.subscriptions[i];
				r && r(e, t, n);
			}
		}
	}
	getSize() {
		return this.subscriptions.length;
	}
	clear() {
		this.subscriptions.length = 0;
	}
}, od = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, sd = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, cd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? 1e3 / t * e : 0, ld = (e, t, n) => {
	let r = t - e;
	return ((n - e) % r + r) % r + e;
}, ud = (e, t, n) => e * (3 * (1 - e) * ((1 - e) * t + e * n) + e * e);
/*#__NO_SIDE_EFFECTS__*/
function dd(e, t, n, r) {
	return e === t && n === r ? nd : (i) => {
		let a = 0, o = 1, s = i;
		for (let t = 0;; t++) {
			s >= a && s <= o || (s = (a + o) / 2);
			let r = ud(s, e, n) - i;
			if (r * r < 1e-28 || t === 40) break;
			r > 0 ? o = s : a = s, s -= r * 1e-7 / (ud(s + 1e-7, e, n) - i - r);
		}
		return ud(s, t, r);
	};
}
// node_modules/motion-utils/dist/es/easing/modifiers/mirror.mjs
var fd = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= .5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, pd = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), md = /*@__PURE__*/ dd(.33, 1.53, .69, .99), hd = /*@__PURE__*/ pd(md), gd = /*@__PURE__*/ fd(hd), _d = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? .5 * hd(e) : .5 * (2 - 2 ** (-10 * (e - 1))), vd = (e) => 1 - Math.sin(Math.acos(e)), yd = /* @__PURE__ */ pd(vd), bd = /* @__PURE__ */ fd(vd), xd = /*@__PURE__*/ dd(.42, 0, 1, 1), Sd = /*@__PURE__*/ dd(0, 0, .58, 1), Cd = /*@__PURE__*/ dd(.42, 0, .58, 1), wd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// node_modules/motion-utils/dist/es/easing/utils/get-easing-for-segment.mjs
/*#__NO_SIDE_EFFECTS__*/
function Td(e, t) {
	return /* @__PURE__ */ wd(e) ? e[ld(0, e.length, t)] : e;
}
// node_modules/motion-utils/dist/es/easing/utils/is-bezier-definition.mjs
var Ed = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Dd = {
	linear: nd,
	easeIn: xd,
	easeInOut: Cd,
	easeOut: Sd,
	circIn: vd,
	circInOut: bd,
	circOut: yd,
	backIn: hd,
	backInOut: gd,
	backOut: md,
	anticipate: _d
}, Od = (e) => typeof e == "string", kd = (e) => {
	if (/* @__PURE__ */ Ed(e)) {
		let [t, n, r, i] = e;
		return /* @__PURE__ */ dd(t, n, r, i);
	}
	return Od(e) ? Dd[e] : e;
}, Ad = {
	delta: 0,
	timestamp: 0,
	isProcessing: !1
}, jd;
function Md() {
	jd = void 0;
}
var Z = {
	now: () => (jd === void 0 && Z.set(Ad.isProcessing || Zu.useManualTiming ? Ad.timestamp : performance.now()), jd),
	set: (e) => {
		jd = e, queueMicrotask(Md);
	}
}, Nd = (e) => e.startsWith("--");
// node_modules/motion-dom/dist/es/effects/style/output.mjs
function Pd(e, t, n) {
	Nd(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
var Fd = (e, t, n) => e.animate(t, n), Id = (e, t, n) => new Animation(new KeyframeEffect(e, t, n));
// node_modules/motion-dom/dist/es/animation/keyframes/get-final.mjs
function Ld(e, { repeat: t, repeatType: n = "loop" }, r, i = 1) {
	let a, o, s = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n !== null && (s++ || (a = n), o = n);
	}
	let c = i < 0 || t && n !== "loop" && t % 2 == 1 ? 0 : s - 1;
	return !c || r === void 0 ? c ? o : a : r;
}
// node_modules/motion-dom/dist/es/animation/waapi/utils/linear.mjs
var Rd = (e, t, n = 10) => {
	let r = "", i = Math.max(Math.round(t / n), 2);
	for (let t = 0; t < i; t++) r += Math.round(e(t / (i - 1)) * 1e4) / 1e4 + ", ";
	return `linear(${r.substring(0, r.length - 2)})`;
}, zd = 2e4;
function Bd(e, t = 50, n = zd, r) {
	let i = 0, a = e.next(i);
	for (r?.push(a.value); !a.done && i < n;) i += t, a = e.next(i), r?.push(a.value);
	return i >= n ? Infinity : i;
}
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
function Vd(e, t = 100, n) {
	let { keyframes: r, velocity: i } = e, a = r && r[r.length - 1] - r[0], o = n({
		...e,
		velocity: i && a ? i * t / a : i,
		keyframes: [0, t]
	}), s = Math.min(Bd(o), zd);
	return {
		type: "keyframes",
		ease: (e) => o.next(s * e).value / t,
		duration: /* @__PURE__ */ sd(s)
	};
}
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
var Hd = 100, Ud = 10, Wd = 1, Gd = 800, Kd = .3, qd = .3, Jd = .01, Yd = 2, Xd = .005, Zd = .5, Qd = .01, $d = 10, ef = .05, tf = (e) => e < 0 ? 1 / Math.max(1 + e, ef) : Math.max(1 - e, ef);
function nf(e, t) {
	if (!(e > 1)) return 1;
	let n = Math.sqrt(e * e - 1), r = e - n, i = e + n, a = 2 * n * Math.exp(-t) * (1 + t);
	return of((e) => i * Math.exp(-r * e) - r * Math.exp(-i * e) - a, (e) => Math.exp(-i * e) - Math.exp(-r * e), t) / t;
}
function rf(e, t) {
	return e * Math.sqrt(1 - t * t);
}
var af = 12;
function of(e, t, n) {
	let r = n;
	for (let n = 1; n < af; n++) r -= e(r) / t(r);
	return r;
}
var sf = .001;
function cf({ duration: e = Gd, bounce: t = Kd }) {
	let n, r, i = tf(t);
	e = Xu(Qd, $d, /* @__PURE__ */ sd(e)), i < 1 ? (n = (t) => {
		let n = t * i, r = n * e, a = rf(t, i), o = Math.exp(-r);
		return sf - n / a * o;
	}, r = (t) => {
		let r = t * i * e, a = i * i * t * t * e, o = Math.exp(-r), s = rf(t * t, i);
		return (-n(t) + sf > 0 ? -1 : 1) * -a * o / s;
	}) : (n = (t) => -.001 + Math.exp(-t * e) * (t * e + 1), r = (t) => Math.exp(-t * e) * (-t * (e * e)));
	let a = 5 / e, o = of(n, r, a), s = o * nf(i, o * e), c = s * s;
	return {
		stiffness: c,
		damping: i * 2 * Math.sqrt(c),
		duration: /* @__PURE__ */ od(e)
	};
}
var lf = (e, t) => (t ? e >= 0 : e > 0) && e < Infinity;
function uf(e, t) {
	if (lf(e, t)) return e;
}
function df(e) {
	let t = uf(e.stiffness), n = uf(e.damping, !0), r = uf(e.mass), i = {
		...e,
		stiffness: t ?? Hd,
		damping: n ?? Ud,
		mass: r ?? Wd,
		isResolvedFromDuration: !1,
		isTimeDefined: (t ?? n ?? r) === void 0 && (e.duration !== void 0 || e.bounce !== void 0)
	};
	if (i.isTimeDefined) {
		if (e.visualDuration) {
			let t = tf(e.bounce || 0), n = 2 * Math.PI / (e.visualDuration * 1.2) * nf(t, 2 * Math.PI / 1.2);
			i.stiffness = n * n, i.damping = 2 * t * Math.sqrt(i.stiffness);
		} else Object.assign(i, cf(i)), i.isResolvedFromDuration = !0;
		lf(i.stiffness) && lf(i.damping, !0) || (i.stiffness = Hd, i.damping = Ud);
	}
	return i;
}
function ff(e = qd, t = Kd) {
	let n = typeof e == "object" ? e : {
		visualDuration: e,
		keyframes: [0, 1],
		bounce: t
	}, r = n.keyframes[0], i = n.keyframes[n.keyframes.length - 1], a = {
		done: !1,
		value: r
	}, { stiffness: o, damping: s, mass: c, duration: l, isResolvedFromDuration: u, isTimeDefined: d } = df(n), f = (e) => u ? 0 : -/* @__PURE__ */ sd(e), p = s / (2 * Math.sqrt(o * c)), m = /* @__PURE__ */ sd(Math.sqrt(o / c)), h = p * m, g = {
		target: i,
		delta: i - r,
		velocity: f(n.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	}, _ = () => {
		let e = Math.abs(g.delta) < 5;
		g.restSpeed = n.restSpeed || (e ? Jd : Yd), g.restDelta = n.restDelta || (e ? Xd : Zd);
	};
	_();
	let v, y, b;
	if (p < 1) {
		let e = rf(m, p), t = {
			A: 0,
			sinC: 0,
			cosC: 0,
			t: -1,
			env: 0,
			sin: 0,
			cos: 0
		};
		b = () => {
			t.A = (g.velocity + h * g.delta) / e, t.sinC = h * t.A + g.delta * e, t.cosC = h * g.delta - t.A * e;
		};
		let n = (n) => {
			n !== t.t && (t.t = n, t.env = Math.exp(-h * n), t.sin = Math.sin(e * n), t.cos = Math.cos(e * n));
		};
		v = (e) => (n(e), g.target - t.env * (t.A * t.sin + g.delta * t.cos)), y = (e) => (n(e), t.env * (t.sinC * t.sin + t.cosC * t.cos));
	} else if (p === 1) {
		let e = { C: 0 };
		b = () => {
			e.C = g.velocity + m * g.delta;
		}, v = (t) => g.target - Math.exp(-m * t) * (g.delta + e.C * t), y = (t) => Math.exp(-m * t) * (m * e.C * t - g.velocity);
	} else {
		let e = m * Math.sqrt(p * p - 1), t = h - e, n = h + e, r = e < 1 || d ? Infinity : 300 / e, i = (e, t) => Math.exp(t > r ? (h - e) * r - h * t : -e * t), a = {
			S: 0,
			F: 0
		};
		b = () => {
			let t = (g.velocity + h * g.delta) / e;
			a.S = (g.delta + t) / 2, a.F = (g.delta - t) / 2;
		}, v = (e) => g.target - a.S * i(t, e) - a.F * i(n, e), y = (e) => t * a.S * i(t, e) + n * a.F * i(n, e);
	}
	b();
	let x = u && l || null, S = {
		calculatedDuration: x,
		retarget: (e, t) => {
			g.target = e[e.length - 1], g.delta = g.target - e[0], g.velocity = f(t), n.restSpeed && n.restDelta || _(), S.calculatedDuration = x, a.done = !1, b();
		},
		velocity: (e) => /* @__PURE__ */ od(y(e)),
		next: (e) => {
			let t = v(e);
			if (u) a.done = e >= l;
			else {
				let n = /* @__PURE__ */ od(y(e));
				a.done = Math.abs(n) <= g.restSpeed && Math.abs(g.target - t) <= g.restDelta;
			}
			return a.value = a.done ? g.target : t, a;
		},
		toString: () => {
			let e = Math.min(Bd(S), zd), t = Rd((t) => S.next(e * t).value, e, 30);
			return e + "ms " + t;
		}
	};
	return S;
}
var pf = /* @__PURE__ */ Object.assign(ff, { applyToOptions: (e) => {
	let t = Vd(e, 100, ff);
	return e.ease = t.ease, e.duration = /* @__PURE__ */ od(t.duration), e.type = "keyframes", e;
} });
// node_modules/motion-dom/dist/es/animation/generators/inertia.mjs
function mf({ keyframes: e, velocity: t = 0, power: n = .8, timeConstant: r = 325, bounceDamping: i = 10, bounceStiffness: a = 500, modifyTarget: o, min: s, max: c, restDelta: l = .5, restSpeed: u }) {
	let d = e[0], f = {
		done: !1,
		value: d
	}, p = (e) => e < s || e > c, m = (e) => s === void 0 ? c : c === void 0 || Math.abs(s - e) < Math.abs(c - e) ? s : c, h = n * t, g = d + h, _ = o ? o(g) : g;
	_ !== g && (h = _ - d);
	let v = (e) => -h * Math.exp(-e / r), y = (e) => {
		let t = v(e);
		f.done = Math.abs(t) <= l, f.value = f.done ? _ : e ? _ + t : d;
	}, b, x, S = (e) => {
		p(f.value) && (b = e, x = pf({
			keyframes: [f.value, m(f.value)],
			velocity: -v(e) / r * 1e3,
			damping: i,
			stiffness: a,
			restDelta: l,
			restSpeed: u
		}));
	};
	return S(0), {
		calculatedDuration: null,
		next: (e) => {
			let t = !1;
			return !x && b === void 0 && (t = !0, y(e), S(e)), b !== void 0 && e >= b ? x.next(e - b) : (!t && y(e), f);
		}
	};
}
// node_modules/motion-dom/dist/es/frameloop/order.mjs
var hf = [
	"setup",
	"read",
	"resolveKeyframes",
	"preUpdate",
	"update",
	"preRender",
	"render",
	"postRender"
];
// node_modules/motion-dom/dist/es/frameloop/render-step.mjs
function gf(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = !1, i = !1, a, o = /* @__PURE__ */ new Set(), s;
	function c(t) {
		o.has(t) && (n.add(t), e()), (a = t)(s);
	}
	let l = {
		schedule: (e, i = !1, s = !1) => {
			let c = s && r, l = c ? t : n;
			return i && o.add(e), c && e !== a && l.delete(e), l.add(e), e;
		},
		cancel: (e) => {
			n.delete(e), o.delete(e);
		},
		process: (e) => {
			if (s = e, r) {
				i = !0;
				return;
			}
			r = !0;
			let o = t;
			t = n, n = o, t.forEach(c), t.clear(), a = void 0, r = !1, i && (i = !1, l.process(e));
		}
	};
	return l;
}
// node_modules/motion-dom/dist/es/frameloop/batcher.mjs
var _f = 40;
function vf(e, t, n = {
	delta: 0,
	timestamp: 0,
	isProcessing: !1
}) {
	let r = !1, i = !0, a = () => r = !0, o = {}, s = {};
	for (let e of hf) {
		let t = o[e] = gf(a);
		s[e] = (e, n = !1, i = !1) => (r || _(), t.schedule(e, n, i));
	}
	let { setup: c, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: p, render: m, postRender: h } = o, g = () => {
		let a = Zu.useManualTiming, o = a ? n.timestamp : performance.now();
		r = !1, a || (n.delta = i ? 1e3 / 60 : Math.max(Math.min(o - n.timestamp, _f), 1)), n.timestamp = o, n.isProcessing = !0, c.process(n), l.process(n), u.process(n), d.process(n), f.process(n), p.process(n), m.process(n), h.process(n), n.isProcessing = !1, r && t && (i = !1, e(g));
	}, _ = () => {
		r = !0, i = !0, n.isProcessing || e(g);
	};
	return {
		schedule: s,
		cancel: (e) => {
			for (let t = 0; t < hf.length; t++) o[hf[t]].cancel(e);
		},
		state: n,
		steps: o
	};
}
// node_modules/motion-dom/dist/es/frameloop/frame.mjs
var yf = /* @__PURE__ */ vf(typeof requestAnimationFrame < "u" ? requestAnimationFrame : nd, !0, Ad), bf = yf.schedule, xf = yf.cancel, Sf = (e) => {
	let t = ({ timestamp: t }) => e(t);
	return {
		start: (e = !0) => bf.update(t, e),
		stop: () => xf(t),
		now: () => Ad.isProcessing ? Ad.timestamp : Z.now()
	};
}, Cf = (e) => Math.round(e * 1e5) / 1e5, wf = /*@__PURE__*/ ((e) => (t) => typeof t == "string" && t.startsWith(e))("var(--"), Tf = (e) => wf(e) ? Ef.test(e.split("/*")[0].trim()) : !1, Ef = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Df(e) {
	return typeof e == "string" && e.split("/*")[0].includes("var(--");
}
// node_modules/motion-dom/dist/es/value/types/numbers/index.mjs
var Of = (e) => typeof e == "number", kf = {
	test: Of,
	parse: parseFloat,
	transform: (e) => e
}, Af = {
	test: Of,
	parse: parseFloat,
	transform: (e) => Xu(0, 1, e)
}, jf = {
	test: Of,
	parse: parseFloat,
	transform: (e) => e,
	default: 1
}, Mf = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu, Nf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu, Pf = (e, t) => (n) => !!(typeof n == "string" && Nf.test(n) && n.startsWith(e) || t && n != null && Object.prototype.hasOwnProperty.call(n, t)), Ff = (e, t, n) => (r) => {
	if (typeof r != "string") return r;
	let [i, a, o, s] = r.match(Mf);
	return {
		[e]: parseFloat(i),
		[t]: parseFloat(a),
		[n]: parseFloat(o),
		alpha: s === void 0 ? 1 : parseFloat(s)
	};
}, If = {
	test: (e) => typeof e == "number",
	parse: parseFloat,
	transform: (e) => Math.round(Xu(0, 255, e))
}, Lf = ({ red: e, green: t, blue: n, alpha: r = 1 }) => "rgba(" + If.transform(e) + ", " + If.transform(t) + ", " + If.transform(n) + ", " + Cf(Af.transform(r)) + ")", Rf = {
	test: /*@__PURE__*/ Pf("rgb", "red"),
	parse: /*@__PURE__*/ Ff("red", "green", "blue"),
	transform: Lf
}, zf = (e, t, n) => {
	let r = e.substring(1 + t * n, 1 + (t + 1) * n);
	return n > 1 ? r : r + r;
};
function Bf(e) {
	let t = e.length > 5 ? 2 : 1, n = zf(e, 3, t);
	return {
		red: parseInt(zf(e, 0, t), 16),
		green: parseInt(zf(e, 1, t), 16),
		blue: parseInt(zf(e, 2, t), 16),
		alpha: n ? parseInt(n, 16) / 255 : 1
	};
}
var Vf = {
	test: /*@__PURE__*/ Pf("#"),
	parse: Bf,
	transform: Lf
}, Hf = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
	test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
	parse: parseFloat,
	transform: (t) => `${t}${e}`
}), Uf = /*@__PURE__*/ Hf("deg"), Wf = /*@__PURE__*/ Hf("%"), Q = /*@__PURE__*/ Hf("px"), Gf = /*@__PURE__*/ Hf("vh"), Kf = /*@__PURE__*/ Hf("vw"), qf = {
	...Wf,
	parse: (e) => Wf.parse(e) / 100,
	transform: (e) => Wf.transform(e * 100)
}, Jf = {
	test: /*@__PURE__*/ Pf("hsl", "hue"),
	parse: /*@__PURE__*/ Ff("hue", "saturation", "lightness"),
	transform: ({ hue: e, saturation: t, lightness: n, alpha: r = 1 }) => "hsla(" + Math.round(e) + ", " + Wf.transform(Cf(t)) + ", " + Wf.transform(Cf(n)) + ", " + Cf(Af.transform(r)) + ")"
}, Yf = {
	test: (e) => Rf.test(e) || Vf.test(e) || Jf.test(e),
	parse: (e) => Rf.test(e) ? Rf.parse(e) : Jf.test(e) ? Jf.parse(e) : Vf.parse(e),
	transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Rf.transform(e) : Jf.transform(e),
	getAnimatableNone: (e) => {
		let t = Yf.parse(e);
		return t.alpha = 0, Yf.transform(t);
	}
}, Xf = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/, Zf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i;
function Qf(e) {
	return isNaN(e) && typeof e == "string" && ap(e);
}
var $f = "number", ep = "color", tp = "var", np = "var(", rp = "${}", ip = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu;
function ap(e) {
	let t = e.toString();
	return Xf.test(t) || Zf.test(t);
}
function op(e) {
	let t = e.toString(), n = [], r = {
		color: [],
		number: [],
		var: []
	}, i = [], a = 0;
	return {
		values: n,
		split: t.replace(ip, (e) => (Yf.test(e) ? (r.color.push(a), i.push(ep), n.push(Yf.parse(e))) : e.startsWith(np) ? (r.var.push(a), i.push(tp), n.push(e)) : (r.number.push(a), i.push($f), n.push(parseFloat(e))), ++a, rp)).split(rp),
		indexes: r,
		types: i
	};
}
function sp(e) {
	return op(e).values;
}
function cp({ split: e, types: t }) {
	let n = e.length;
	return (r) => {
		let i = "";
		for (let a = 0; a < n; a++) if (i += e[a], r[a] !== void 0) {
			let e = t[a];
			i += e === $f ? Cf(r[a]) : e === ep ? Yf.transform(r[a]) : r[a];
		}
		return i;
	};
}
function lp(e) {
	return cp(op(e));
}
var up = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Yf.test(e) ? Yf.getAnimatableNone(e) : e;
function dp(e) {
	let t = op(e);
	return cp(t)(t.values.map((e, n) => up(e, t.split[n])));
}
var fp = {
	test: Qf,
	parse: sp,
	createTransformer: lp,
	getAnimatableNone: dp
};
// node_modules/motion-dom/dist/es/value/types/color/hsla-to-rgba.mjs
function pp(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function mp({ hue: e, saturation: t, lightness: n, alpha: r }) {
	e /= 360, t /= 100, n /= 100;
	let i = 0, a = 0, o = 0;
	if (!t) i = a = o = n;
	else {
		let r = n < .5 ? n * (1 + t) : n + t - n * t, s = 2 * n - r;
		i = pp(s, r, e + 1 / 3), a = pp(s, r, e), o = pp(s, r, e - 1 / 3);
	}
	return {
		red: Math.round(i * 255),
		green: Math.round(a * 255),
		blue: Math.round(o * 255),
		alpha: r
	};
}
// node_modules/motion-dom/dist/es/utils/mix/immediate.mjs
function hp(e, t) {
	return (n) => n > 0 ? t : e;
}
// node_modules/motion-dom/dist/es/utils/mix/number.mjs
var gp = (e, t, n) => e + (t - e) * n, _p = (e, t, n) => {
	let r = e * e, i = n * (t * t - r) + r;
	return i < 0 ? 0 : Math.sqrt(i);
}, vp = [
	Vf,
	Rf,
	Jf
], yp = (e) => vp.find((t) => t.test(e));
function bp(e) {
	let t = yp(e);
	if (!t) return !1;
	let n = t.parse(e);
	return t === Jf && (n = mp(n)), n;
}
var xp = (e, t) => {
	let n = bp(e), r = bp(t);
	if (!n || !r) return hp(e, t);
	let i = { ...n };
	return (e) => (i.red = _p(n.red, r.red, e), i.green = _p(n.green, r.green, e), i.blue = _p(n.blue, r.blue, e), i.alpha = gp(n.alpha, r.alpha, e), Rf.transform(i));
}, Sp = /* @__PURE__ */ new Set(["none", "hidden"]);
function Cp(e, t) {
	return Sp.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
// node_modules/motion-dom/dist/es/utils/mix/complex.mjs
function wp(e, t) {
	return (n) => gp(e, t, n);
}
function Tp(e) {
	return typeof e == "number" ? wp : typeof e == "string" ? Tf(e) ? hp : Yf.test(e) ? xp : kp : Array.isArray(e) ? Ep : typeof e == "object" ? Yf.test(e) ? xp : Dp : hp;
}
function Ep(e, t) {
	let n = [...e], r = n.length, i = e.map((e, n) => Tp(e)(e, t[n]));
	return (e) => {
		for (let t = 0; t < r; t++) n[t] = i[t](e);
		return n;
	};
}
function Dp(e, t) {
	let n = {
		...e,
		...t
	}, r = {};
	for (let i in n) e[i] !== void 0 && t[i] !== void 0 && (r[i] = Tp(e[i])(e[i], t[i]));
	return (e) => {
		for (let t in r) n[t] = r[t](e);
		return n;
	};
}
function Op(e, t) {
	let n = [], r = {
		color: 0,
		var: 0,
		number: 0
	};
	for (let i = 0; i < t.values.length; i++) {
		let a = t.types[i], o = e.indexes[a][r[a]], s = e.values[o] ?? 0;
		n[i] = s, r[a]++;
	}
	return n;
}
var kp = (e, t) => {
	let n = op(e), r = op(t);
	return n.indexes.var.length === r.indexes.var.length && n.indexes.color.length === r.indexes.color.length && n.indexes.number.length >= r.indexes.number.length ? Sp.has(e) && !r.values.length || Sp.has(t) && !n.values.length ? Cp(e, t) : rd(Ep(Op(n, r), r.values), cp(r)) : hp(e, t);
}, Ap = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function jp(e, t) {
	let n = Ap.exec(e);
	if (!n) return;
	let r = Ap.exec(t);
	if (!r || n[2] !== r[2]) return;
	let i = n[2], a = parseFloat(n[1]), o = parseFloat(r[1]);
	return (e) => Cf(gp(a, o, e)) + i;
}
function Mp(e, t, n) {
	if (typeof e == "number" && typeof t == "number" && typeof n == "number") return gp(e, t, n);
	if (typeof e == "string" && typeof t == "string") {
		let n = jp(e, t);
		if (n) return n;
	}
	return Tp(e)(e, t);
}
// node_modules/motion-dom/dist/es/utils/interpolate.mjs
function Np(e, t, n) {
	let r = [], i = Zu.mix || Mp, a = e.length - 1;
	for (let o = 0; o < a; o++) {
		let a = n?.(e[o], e[o + 1]) || i(e[o], e[o + 1]);
		t && (a = rd(Array.isArray(t) ? t[o] || nd : t, a)), r.push(a);
	}
	return r;
}
function Pp(e, t, { clamp: n = !0, ease: r, mixer: i } = {}) {
	let a = e.length;
	if (a === 1) return () => t[0];
	if (a === 2 && t[0] === t[1]) return () => t[1];
	let o = e[0] === e[1];
	e[0] > e[a - 1] && (e = [...e].reverse(), t = [...t].reverse());
	let s = Np(t, r, i), c = s.length, l = (n) => {
		if (o && n < e[0]) return t[0];
		let r = 0;
		if (c > 1) for (; r < e.length - 2 && !(n < e[r + 1]); r++);
		let i = /* @__PURE__ */ id(e[r], e[r + 1], n);
		return s[r](i);
	};
	return n ? (t) => l(Xu(e[0], e[a - 1], t)) : l;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/default.mjs
function Fp(e) {
	let t = [0], n = e.length - 1;
	for (let e = 1; e <= n; e++) t.push(e / n);
	return t;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/time.mjs
function Ip(e, t) {
	return e.map((e) => e * t);
}
// node_modules/motion-dom/dist/es/animation/generators/keyframes.mjs
function Lp(e, t) {
	return e.map(() => t || Cd).splice(0, e.length - 1);
}
function Rp({ duration: e = 300, keyframes: t, times: n, ease: r = "easeInOut", mixer: i }) {
	let a = typeof t[0] == "number" ? void 0 : i, o = /* @__PURE__ */ wd(r) ? r.map(kd) : kd(r) || Cd, s = {
		done: !1,
		value: t[0]
	}, c = -1;
	if (!a) {
		for (let e = 1; e < t.length; e++) if (t[e] !== t[e - 1]) {
			if (c >= 0) {
				c = -2;
				break;
			}
			c = e - 1;
		}
	}
	let l = n && n.length === t.length ? n : Fp(t);
	if (c >= 0) {
		let n = l[c] * e, r = l[c + 1] * e, i = t[c], a = t[c + 1], u = Array.isArray(o) ? o[c] : o, d = (Zu.mix || Mp)(i, a), f = t.length - 2;
		return {
			calculatedDuration: e,
			next: (t) => (s.value = c && t < n ? d(0) : c < f && (t >= r || !e) ? typeof a == "number" ? a : d(1) : d(u(t >= r || !e ? 1 : t <= n ? 0 : (t - n) / (r - n))), s.done = t >= e, s)
		};
	}
	let u = Pp(Ip(l, e), t, {
		ease: Array.isArray(o) ? o : Lp(t, o),
		mixer: a
	});
	return {
		calculatedDuration: e,
		next: (t) => (s.value = u(t), s.done = t >= e, s)
	};
}
// node_modules/motion-dom/dist/es/animation/utils/replace-transition-type.mjs
var zp = {
	decay: mf,
	inertia: mf,
	tween: Rp,
	keyframes: Rp,
	spring: pf
};
function Bp(e) {
	typeof e.type == "string" && (e.type = zp[e.type]);
}
// node_modules/motion-dom/dist/es/animation/track.mjs
function Vp(e) {
	let { options: t } = e;
	Bp(t);
	let { type: n, repeat: r = 0, repeatDelay: i = 0, repeatType: a, velocity: o = 0 } = t, { keyframes: s } = t, c = n || Rp;
	if (e.mixKeyframes = void 0, c !== Rp && typeof s[0] != "number") {
		let n = t.mixer?.(s[0], s[1]) || Mp(s[0], s[1]);
		e.mixKeyframes = (e) => n(e / 100), s = [0, 100];
	}
	let l = c(s === t.keyframes ? t : {
		...t,
		keyframes: s
	});
	a === "mirror" && (e.mirroredGenerator = c({
		...t,
		keyframes: [...s].reverse(),
		velocity: -o
	})), l.calculatedDuration === null && (l.calculatedDuration = Bd(l));
	let { calculatedDuration: u } = l;
	e.calculatedDuration = u, e.resolvedDuration = u + i, e.totalDuration = e.resolvedDuration * (r + 1) - i, e.generator = l;
}
function Hp(e, t, n) {
	let { generator: r, totalDuration: i, mixKeyframes: a, mirroredGenerator: o, resolvedDuration: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d } = e.options;
	if (n) {
		let t = e.delayState ||= {
			done: !1,
			value: void 0
		};
		return t.value = c[0], t;
	}
	let f = t, p = r;
	if (l) {
		let e = Math.min(t, i) / s, n = Math.floor(e), r = e % 1;
		!r && e >= 1 && (r = 1), r === 1 && n--, n = Math.min(n, l + 1), n % 2 && (u === "reverse" ? (r = 1 - r, d && (r -= d / s)) : u === "mirror" && (p = o)), f = Xu(0, 1, r) * s;
	}
	let m = p.next(f);
	return a && (m.value = a(m.value)), m;
}
// node_modules/motion-dom/dist/es/animation/utils/resolve-start-time.mjs
var Up = 40, Wp = (e, t) => t - e > Up && !Zu.useManualTiming ? t : e;
// node_modules/motion-dom/dist/es/animation/utils/notify-inspector.mjs
function Gp(e, t) {
	return {
		kind: e,
		animation: t,
		timestamp: Z.now(),
		frameTimestamp: Ad.timestamp,
		frameIsProcessing: Ad.isProcessing
	};
}
function Kp(e, t, n) {
	let r = globalThis.__MOTION_INSPECT__;
	if (r) try {
		r({
			...Gp("animation-start", e),
			options: n ? {
				...t,
				...n
			} : t
		});
	} catch {}
}
// node_modules/motion-dom/dist/es/animation/utils/WithPromise.mjs
var qp = class {
	constructor() {
		this.isResolved = !1;
	}
	get finished() {
		return this._finished ||= this.isResolved ? Promise.resolve() : new Promise((e) => {
			this._resolve = e;
		});
	}
	updateFinished() {
		this._finished = this._resolve = void 0, this.isResolved = !1;
	}
	notifyFinished() {
		this.isResolved = !0, this._resolve?.();
	}
	then(e, t) {
		return this.finished.then(e, t);
	}
}, Jp = (e, t) => t && typeof e == "number" ? t.transform(e) : e, Yp = {
	test: (e) => typeof e == "number",
	parse: parseFloat,
	transform: Math.round
}, Xp = {
	rotate: Uf,
	pathRotation: Uf,
	rotateX: Uf,
	rotateY: Uf,
	rotateZ: Uf,
	scale: jf,
	scaleX: jf,
	scaleY: jf,
	scaleZ: jf,
	skew: Uf,
	skewX: Uf,
	skewY: Uf,
	distance: Q,
	translateX: Q,
	translateY: Q,
	translateZ: Q,
	x: Q,
	y: Q,
	z: Q,
	perspective: Q,
	transformPerspective: Q,
	opacity: Af,
	originX: qf,
	originY: qf,
	originZ: Q
}, Zp = /* @__PURE__ */ Object.assign({
	borderWidth: Q,
	borderTopWidth: Q,
	borderRightWidth: Q,
	borderBottomWidth: Q,
	borderLeftWidth: Q,
	borderRadius: Q,
	borderTopLeftRadius: Q,
	borderTopRightRadius: Q,
	borderBottomRightRadius: Q,
	borderBottomLeftRadius: Q,
	width: Q,
	maxWidth: Q,
	height: Q,
	maxHeight: Q,
	top: Q,
	right: Q,
	bottom: Q,
	left: Q,
	inset: Q,
	insetBlock: Q,
	insetBlockStart: Q,
	insetBlockEnd: Q,
	insetInline: Q,
	insetInlineStart: Q,
	insetInlineEnd: Q,
	padding: Q,
	paddingTop: Q,
	paddingRight: Q,
	paddingBottom: Q,
	paddingLeft: Q,
	paddingBlock: Q,
	paddingBlockStart: Q,
	paddingBlockEnd: Q,
	paddingInline: Q,
	paddingInlineStart: Q,
	paddingInlineEnd: Q,
	margin: Q,
	marginTop: Q,
	marginRight: Q,
	marginBottom: Q,
	marginLeft: Q,
	marginBlock: Q,
	marginBlockStart: Q,
	marginBlockEnd: Q,
	marginInline: Q,
	marginInlineStart: Q,
	marginInlineEnd: Q,
	fontSize: Q,
	backgroundPositionX: Q,
	backgroundPositionY: Q
}, Xp, {
	zIndex: Yp,
	fillOpacity: Af,
	strokeOpacity: Af,
	numOctaves: Yp
}), Qp = [
	"transformPerspective",
	"x",
	"y",
	"z",
	"translateX",
	"translateY",
	"translateZ",
	"scale",
	"scaleX",
	"scaleY",
	"scaleZ",
	"rotate",
	"rotateX",
	"rotateY",
	"rotateZ",
	"skew",
	"skewX",
	"skewY"
], $p = /* @__PURE__ */ new Set([...Qp, "pathRotation"]), em = {
	x: "translateX",
	y: "translateY",
	z: "translateZ",
	transformPerspective: "perspective"
}, tm = {}, nm = (e, t, n = Jp(t, Xp[e])) => (tm[e] || (tm[e] = (em[e] || e) + "(")) + n + ")", rm = (e, t) => (typeof t == "number" ? t : parseFloat(t)) === +!!e.startsWith("scale");
function im(e, t, n, r = Qp) {
	let i = "";
	for (let a = 0; a < r.length; a++) {
		let o = r[a], s = e[o];
		if (s === void 0) continue;
		let c = n && (t[o] = Jp(s, Zp[o]));
		rm(o, s) || (i += (i && " ") + nm(o, s, c || void 0));
	}
	let a = e.pathRotation;
	return a && (i += (i && " ") + nm("rotate", a)), n ? n(t, i) : i || "none";
}
// node_modules/motion-dom/dist/es/animation/waapi/easing/cubic-bezier.mjs
var am = ([e, t, n, r]) => `cubic-bezier(${e}, ${t}, ${n}, ${r})`, om = {
	linear: "linear",
	ease: "ease",
	easeIn: "ease-in",
	easeOut: "ease-out",
	easeInOut: "ease-in-out",
	circIn: /*@__PURE__*/ am([
		0,
		.65,
		.55,
		1
	]),
	circOut: /*@__PURE__*/ am([
		.55,
		0,
		1,
		.45
	]),
	backIn: /*@__PURE__*/ am([
		.31,
		.01,
		.66,
		-.59
	]),
	backOut: /*@__PURE__*/ am([
		.33,
		1.53,
		.69,
		.99
	])
}, sm = /* @__PURE__ */ new Set([
	"opacity",
	"clipPath",
	"filter",
	"transform"
]), cm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, lm = (e) => e.some((e) => typeof e == "string" && cm.test(e)), um = ({ mixer: e, keyframes: t }) => e && typeof t[0] != "number" && t.some((n, r) => r && e(t[r - 1], n)), dm = /* @__PURE__ */ new Set([
	"color",
	"backgroundColor",
	"outlineColor",
	"fill",
	"stroke",
	"borderColor",
	"borderTopColor",
	"borderRightColor",
	"borderBottomColor",
	"borderLeftColor"
]), fm = () => !Zu.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function pm(e, t) {
	let { onUpdate: n, transformTemplate: r } = e.motionValue.owner.getProps();
	return !n && !e.hasOnUpdate && (!t || !r) && e.type !== "inertia" && !um(e);
}
function mm(e) {
	let { motionValue: t, name: n, repeatDelay: r, repeatType: i, damping: a, keyframes: o } = e, s = !!(n && sm.has(n));
	if (!s && !(n && dm.has(n))) return !1;
	let c = t?.owner?.current;
	return !(c instanceof HTMLElement) && !(c instanceof SVGElement) ? !1 : fm() && (s || lm(o)) && !r && i !== "mirror" && a !== 0 && pm(e, n === "transform");
}
// node_modules/motion-dom/dist/es/utils/supports/flags.mjs
var hm = {};
// node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function gm(e, t) {
	let n = /* @__PURE__ */ td(e);
	return () => hm[t] ?? n();
}
// node_modules/motion-dom/dist/es/utils/supports/linear-easing.mjs
var _m = /*@__PURE__*/ gm(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
}, "linearEasing"), vm = /* @__PURE__ */ new WeakMap(), ym = {}, bm = /* @__PURE__ */ new Set(), xm = (e, t) => {
	t ? bm.add(e) : bm.delete(e), bm.size;
}, Sm = /* @__PURE__ */ new Map(), Cm = /* @__PURE__ */ new Map(), wm = (e) => e.size >= 6, Tm = () => wm(Cm) || wm(Sm), Em = /* @__PURE__ */ new Set(), Dm = 1e3 / 60, Om = Dm, km = 0, Am = 0, jm = 0, Mm = 0, Nm = 0, Pm = 0, Fm = 0, Im, Lm = () => Mm = performance.now(), Rm = 4, zm = () => {
	let e = performance.now();
	if (!jm || e - Mm > 500) return Fm = 0;
	Pm += Math.max(e - Fm - Rm - 1, 0), Fm = e, setTimeout(zm, Rm);
}, Bm = {
	computer: 2e3,
	touch: 100,
	max: 500
}, Vm, Hm = () => typeof matchMedia < "u" && (Vm ||= matchMedia("(pointer:coarse)")).matches, Um = (e) => Math.max(Cm.size, Sm.size) > e, Wm = () => Um(Hm() ? Bm.touch : Bm.computer), Gm = (e) => Om > Dm * e && km > (Um(Bm.max) && Hm() ? Um(Bm.max * 2) ? Infinity : Dm : Math.max(Dm, Am) / 4), Km = !1, qm = 0, Jm = 0, Ym = 30, Xm = (e) => e.schedule(!0), Zm = (e) => {
	Km = e, qm = 12, Jm = 0, e ? (Em.forEach(Xm), Em.clear()) : bm.forEach(eh);
}, Qm = () => {
	let { timestamp: e } = Ad;
	if (jm && e - jm < 500 && (Om += (Math.min(e - jm, 100) - Om) * .1, km += (Math.max(Pm - Nm, 0) - km) * .1, Am += (Nm - Am) * .1, Dm = Math.max(4, Math.min(Dm, Om))), jm = e, Pm = 0, Nm = (Mm = performance.now()) - e, !Im && typeof MessageChannel < "u" && typeof requestAnimationFrame < "u") {
		let e = new MessageChannel();
		Im = e.port2, e.port1.onmessage = () => {
			Nm += performance.now() - Mm, requestAnimationFrame(Lm);
		};
	}
	Fm || (Fm = Mm, setTimeout(zm, Rm)), Im?.postMessage(0), qm && --qm || (Km ? Gm(1.1) ? Jm = 0 : ++Jm >= Ym && (Ym *= 2, Zm(!1)) : Gm(1.25) ? Zm(!0) : bm.forEach(eh));
}, $m = (e) => !!(ym.mark = rh) && Tm() && !Km && Wm() && !!Em.add(e), eh = (e) => e.isScrolling || $m(e) && e.demote(!0), th = (e) => Em.delete(e), nh = () => {
	Sm = Cm, Cm = /* @__PURE__ */ new Map(), Sm.forEach((e, t) => e?.animation?.state === "running" && Cm.set(t, e)), Tm() && Wm() ? Qm() : (Zm(!0), Km = !1, qm = jm = km = Am = 0, Om = Dm = 1e3 / 60, Ym = 30), Sm.size ? bf.postRender(nh) : jm = 0;
}, rh = (e, t) => {
	Cm.has(e) ? t && Cm.set(e, t) : (Cm.size || bf.postRender(nh), Cm.set(e, t));
}, ih = {}, ah = 50, oh = /* @__PURE__ */ new Map(), sh = (e, t, n) => {
	e = Math.ceil(e);
	let r = oh.get(e);
	if (!r) {
		let n = r = /* @__PURE__ */ new Set();
		oh.set(e, r), setTimeout(() => {
			oh.delete(e), n.forEach((e) => e());
		}, e - t);
	}
	return r.add(n), () => r.delete(n);
}, ch = 16, lh = 100, uh = /* @__PURE__ */ new WeakMap(), dh = (e, t) => {
	let n = uh.get(e);
	return n?.[0] !== t && uh.set(e, n = [t, Rd(e, t + 1, 1)]), n[1];
}, fh = (e, t) => {
	if (/* @__PURE__ */ Ed(e)) return am(e);
	let n = typeof e == "string" && om[e];
	return n && n[0] !== "c" ? n : dh(kd(e), t);
}, ph = (e, t) => e - t, mh = (e) => e.motionValue.owner, hh = (e) => vm.get(e), gh = ({ state: e }) => e === "idle" || e === "finished", _h = (e) => !e.scrollTimeline && (e.parent.holdTime !== null || !e.speed), vh = (e) => e.startTime + ((e.options.delay || 0) + e.totalDuration) / e.speed, yh = (e, t) => {
	let n = e.getValue(t);
	return n ? n.get() : e.latestValues?.[t];
}, bh = (e) => {
	let t = "";
	for (let n in e) t += nm(n, e[n]) + " ";
	return t || "none";
}, xh = (e, t, n) => !!((e !== "pathRotation" && $p.has(e) || n && e !== "transform" && sm.has(e)) && t?.owner?.current instanceof HTMLElement && fm() && _m());
function Sh(e) {
	let t = mh(e);
	return (yh(t, "transform") || "none") === "none" && !yh(t, "pathRotation") && !t.projection?.isProjecting() && pm(e, !0);
}
function Ch(e, t) {
	let { startTime: n, calculatedDuration: r, resolvedDuration: i, totalDuration: a, options: o } = e, { speed: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d, type: f, delay: p } = o, m = Xu(2, ah, Math.ceil(r / 10)), { ease: h, times: g } = o, _ = g || Fp(c), v;
	if (!(i < Infinity) || !s || u === "mirror" || t && l || _.length !== c.length || _[0] || _[_.length - 1] !== 1 || _.some((e, t) => t && e <= _[t - 1])) return;
	if (f === Rp) h ??= "easeInOut", v = _.slice(1).map((e, t) => fh(/* @__PURE__ */ wd(h) ? h[t] || "linear" : h, m));
	else {
		let t = parseFloat(c[0]), n = parseFloat(c[1]) - t;
		if (!(Math.abs(n) > 0)) return;
		_ = [0, 1], v = [Rd((i) => (parseFloat(e.sampleTime(p + i * r, !0)) - t) / n, m + 1, 1)];
	}
	let y = c, b = n + p / s, x = l ? i : a, S = l + 1, C = u === "reverse", w = () => {
		_.unshift(0), y = [y[0], ...y], v.unshift("linear");
	};
	if (t) {
		if (p) {
			let e = a / (p + a);
			_ = _.map((t) => 1 - e + t * e), w();
		}
		b = x = 0, S = s = 1;
	} else if (l && d) {
		let e = r / i, t = C ? (1 - e) / 2 : 0;
		_ = [..._.map((n) => t + n * e), 1], y = [...y, y[y.length - 1]], v.push("linear"), C && (w(), b -= t * i / s), S -= 1 - e - t;
	}
	return [
		b,
		x,
		S,
		l && C ? "alternate" : "normal",
		s,
		_,
		y,
		v
	];
}
var wh, Th = 100, Eh = (e) => {
	wh || queueMicrotask(() => {
		let e = wh;
		wh = void 0, e.forEach((e) => e());
	}), (wh ||= []).push(e);
};
function Dh(e) {
	let t = mh(e.options), n = hh(t.current) || Oh(t);
	return n.tracks.add(e), n;
}
function Oh(e) {
	let t = e.current, n = /* @__PURE__ */ new Set(), r = {}, i = [], a = [], o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c, l = () => ce(!0), u = (e) => {
		clearTimeout(c), e === void 0 || (c = setTimeout(l, e));
	}, d, f, p, m = 0, h = 0, g = !1, _ = !1, v, y = !1, b = !1, x = !1, S = !1, C = !1, w = -Infinity, T = (e) => {
		for (let t of n) if (t.name === e) return !0;
	}, E = () => {
		let n = {}, r;
		for (let t of Qp) {
			let i = yh(e, t);
			i !== void 0 && (r = n[t] = i);
		}
		o.forEach((n) => {
			let r = yh(e, n);
			r !== void 0 && Pd(t, n, r);
		}), r !== void 0 && Pd(t, "transform", im(n, {}));
	}, D = (e = !0) => {
		e && E(), clearTimeout(c), v?.(), d = void 0, f && (f.onfinish = f.oncancel = null, f.cancel(), f = p = void 0, j.isScrolling = !1, xm(j, !1));
	}, ee = (t) => {
		let s = {};
		r = {}, a = [];
		for (let e of n) {
			let { name: n } = e;
			s[n] = e, $p.has(n) || (a.push(n), o.add(n), _h(e) && (r[n] = e.sampleAt(t)));
		}
		return i = Qp.filter((n) => {
			let i = s[n];
			if (i && !_h(i)) return !0;
			let a = r[n] = i ? i.sampleAt(t) : yh(e, n);
			return a !== void 0 && !rm(n, a);
		}), s;
	}, te = () => {
		let e = i.length ? { transform: [] } : {};
		for (let t of a) e[t] = [];
		return e;
	}, ne = (e, n) => {
		let r = Id(t, e, n);
		return r.oncancel = () => f === r && A(), f || xm(j, !0), f = r;
	}, re = (e, t) => {
		let n = {}, o, s = !1, c = [], l = i.concat(a), u = {};
		for (let r of l) {
			let i = e[r];
			if (!i || _h(i)) continue;
			let a = Ch(i, t);
			if (!a) return;
			n[r] = a;
			let { curve: o } = i.options;
			o && !(u[o]?.[1] >= a[1]) && (u[o] = a);
		}
		for (let t in n) {
			let r = n[t], i = u[e[t].options.curve];
			if (i && (r[1] = i[1], r[7] = i[7]), o) {
				if (r[2] !== o[2] || r[3] !== o[3] || r[4] !== o[4]) return;
				s ||= Math.abs(r[0] - o[0]) > 1 || Math.abs(r[1] - o[1]) > 1;
			}
			o ||= r;
		}
		if (!o) return null;
		let { 0: d, 1: f, 2: p, 3: m, 4: h } = o, g = Object.values(n);
		if (s) {
			if (p !== 1 || !(h > 0)) return;
			d = Math.min(...g.map((e) => e[0])), f = Math.max(...g.map(([e, t]) => (e - d) * h + t));
			let e = d;
			for (let [t, n] of [...g].sort((e, t) => e[0] - t[0])) {
				if (t > e + 1) return;
				e = Math.max(e, t + n / h);
			}
			for (let e of g) {
				let t = (e[0] - d) * h;
				e[5] = e[5].map((n) => (t + n * e[1]) / f);
			}
		}
		for (let e of g) for (let t of e[5]) c.includes(t) || c.push(t);
		if (c.sort(ph), g.every((e) => e[5].length === c.length)) {
			let e = [], t = te(), i = !0;
			for (let a = 0; a < c.length; a++) {
				let o = {}, s;
				for (let e of l) {
					let c = n[e], l = c ? c[6][a] : r[e];
					c && l !== c[6][a + 1] && (s && s !== c[7][a] && (i = !1), s = c[7][a]), t[e] ? t[e].push(l) : o[e] = l;
				}
				t.transform?.push(bh(o)), a < c.length - 1 && e.push(s || "linear");
			}
			if (i) return [
				d,
				f,
				p,
				m,
				h,
				c,
				t,
				e
			];
		}
		let _ = p === 1 && !t, v = (e) => d + e * f / h, b = (e, t) => {
			let n = e.length - 1, r = e.indexOf(t);
			return r >= 0 || t > e[n] ? r >= 0 ? r : n : e.findIndex((e) => e > t) - 1;
		}, x = (e, t) => t >= 0 && t < e.length - 1 && e[t] !== e[t + 1], S = c.slice(1).map((e, r) => {
			let i = "linear", a, o = !0;
			for (let s in n) {
				let { 5: l, 6: u, 7: d } = n[s], f = b(l, c[r]);
				if (!x(u, f)) continue;
				let p = d[f];
				((l[f] !== c[r] || l[f + 1] !== e) && (t || p !== "linear") || a && a !== p) && (o = !1), i = a = p;
			}
			if (o) return i;
		}), C = 0;
		if (S.forEach((e, t) => e === void 0 && (C += c[t + 1] - c[t])), C && !_) return;
		let w = Math.max(32 * h / f, 2 * C / ah), T = [], E = [], D = te(), ee = (t, i, a) => {
			let o = {};
			for (let s of l) {
				let l = r[s];
				if (n[s]) {
					let { 5: r, 6: o } = n[s], u = b(r, c[i]);
					if (l = o[Math.max(u, 0)], x(o, u) && (a || r[u] !== t)) {
						let n = l;
						if (l = e[s].sampleAt(v(t)), typeof l != typeof n) return !0;
					}
				}
				D[s] ? D[s].push(l) : o[s] = l;
			}
			D.transform?.push(bh(o)), T.push(t);
		};
		for (let e = 0; e < c.length; e++) {
			if (ee(c[e], e)) return;
			if (e < S.length) {
				let t = S[e];
				if (t === void 0) {
					for (let t = c[e] + w; t < c[e + 1] - w / 2; t += w) if (E.push("linear"), ee(t, e, !0)) return;
				}
				E.push(t || "linear");
			}
		}
		return y = s, [
			d,
			f,
			p,
			m,
			h,
			T,
			D,
			E
		];
	}, O = (e, t) => {
		let o = Infinity, s = [], c = [];
		for (let e of n) {
			if (e.speed < 0) return;
			_h(e) || (c.push(e), o = Math.min(o, vh(e)));
		}
		if (!(o < Infinity)) return;
		let l = o - t, u = Math.max(ch, l / ah);
		for (let e = t; e < o; e += u) s.push(e);
		s.push(o);
		for (let e of c) {
			let { startTime: n, speed: r, resolvedDuration: i, options: a } = e, { delay: c, repeat: l, repeatType: u } = a;
			if (!l || u !== "loop") continue;
			let d = n + c / r, f = i / r;
			for (let e = d + f * Math.ceil((t - d) / f); e < o; e += f) e > t && s.push(e, e + .01);
		}
		s.sort(ph);
		let d = (t, n) => {
			let i = e[t];
			return i && !_h(i) ? i.sampleAt(n) : r[t];
		}, f = te();
		for (let e of s) {
			let t = {};
			for (let n of i) t[n] = d(n, e);
			f.transform?.push(bh(t));
			for (let t of a) f[t].push(d(t, e));
		}
		return [
			t,
			l,
			1,
			"normal",
			1,
			s.map((e) => (e - t) / l),
			f
		];
	}, ie = (e) => {
		x = !1, s.clear();
		for (let t of n) s.set(t, [
			t.at(e),
			t.speed,
			_h(t)
		]);
		let t = ee(e);
		y = !1;
		let r = re(t);
		if (r === void 0 && (r = O(t, e)), D(!1), r === null) return E(), !0;
		if (!r) return;
		let [i, a, o, c, f, p, g, _] = r, v = 0;
		if (o === 1 && f > 0) {
			let t = Object.values(g), r = (e) => t.map((t) => t[e]) + "", o = 0, s = p.length - 1;
			for (; o < s && r(o + 1) === r(o);) o++;
			for (; s > o && r(s - 1) === r(s);) s--;
			if (o < s) {
				let t = p[o], r = p[s] - t;
				i += t * a / f, v = (1 - p[s]) * a, a *= r, p = p.slice(o, s + 1).map((e) => (e - t) / r);
				for (let e in g) g[e] = g[e].slice(o, s + 1);
				_ &&= _.slice(o, s);
				let c = Math.floor((i - Th) / Th) * Th - e;
				if (c > 0) return n.forEach((e) => e.sync()), u(d = c), !0;
			}
		}
		let b = null, S = !1;
		for (let e in g) {
			let t = g[e];
			t.some((e) => e !== t[0]) ? (b ||= {})[e] = t : S = !0;
		}
		S && E(), b && p.length > 2 && (b.offset = p, _?.some((e) => e !== "linear") && (b.easing = _)), m = i - e, h = a * o + v;
		let C = ne(b, {
			duration: a,
			iterations: o,
			direction: c,
			endDelay: v,
			easing: p.length > 2 ? "linear" : _?.[0] || "linear",
			fill: "both"
		});
		return f !== 1 && (C.playbackRate = f), C.startTime = Z.now() + m, o < Infinity && (C.onfinish = l), !0;
	}, ae = (e) => {
		s.clear();
		let t = re(ee(Z.now()), !0);
		if (D(!1), !t) return t === null ? E() : A(!0);
		let n = t[6];
		n.offset = t[5], n.easing = t[7];
		let r = ne(n, {
			duration: 1e3,
			fill: "both"
		});
		r.timeline = e.timeline, e.onAttach ? e.onAttach(r) : r.play(), p = r, j.isScrolling = !0, th(j);
	}, oe = () => !n.size && (S = !0, th(j), hh(t) === j && vm.delete(t), j.isJS || D(), !0), k = () => {
		let t = Z.now();
		if (j.isJS || (j.isFinishing = !0, n.forEach((n) => {
			if (n.state !== "running" || n.scrollTimeline) return;
			let { speed: i } = n;
			(i > 0 ? vh(n) <= t + 1 : i < 0 && n.at(t) <= 1) && (n.complete(), r[n.name] = yh(e, n.name), s.has(n) || (g = !0));
		}), j.isFinishing = !1), _ = !1, S || (n.forEach((e) => gh(e) && n.delete(e)), oe())) return;
		let i = !1;
		for (let e of n) {
			let { scrollTimeline: t } = e;
			if (!e.canAccelerate || i !== !1 && t !== i) return A(!0);
			i = t;
		}
		if (!i && $m(j)) return A(!0);
		j.isJS && (j.isJS = !1, g = !0);
		let a = g, o = C, c = b && f;
		if (g = C = b = !1, i) return ae(i);
		if (x ||= !!c, !c && (a || x || !ih.retime?.(n, s, f, d, m, h, u, t, o))) {
			if (o) {
				if (t - w < lh) return A();
				w = t;
			}
			if (!ie(t)) return A(!0);
		} else if (d !== void 0 && !o) return;
		se(t), n.forEach((e) => _h(e) && e.sync());
	}, se = (e) => {
		if (v?.(), !f || !y) return;
		let t = Infinity, r = 0;
		for (let i of n) {
			if (_h(i) || i.speed <= 0) continue;
			let n = vh(i);
			n > e + 1 && (t = Math.min(t, n)), r = Math.max(r, n);
		}
		t < r - 1 && (v = sh(t, e, () => {
			let e = _;
			ce(!1), b = !e;
		}));
	}, ce = (e, t) => {
		S || (b = !1, g ||= e, C ||= !!t, _ || (_ = !0, Ad.isProcessing ? bf.render(k, !1, !0) : Eh(k)));
	}, A = (e) => {
		if (!(j.isJS || S)) return n.forEach((t) => {
			t.isAccelerated() && t.sync(), e || (t.canAccelerate = !1);
		}), j.isJS = !0, s.clear(), D(), n.forEach((e) => gh(e) || e.parent.js?.start()), n.forEach((e) => e.scrollTimeline && e.observe()), !0;
	}, j = {
		tracks: n,
		isJS: !1,
		isFinishing: !1,
		schedule: ce,
		demote: A,
		scrollTime(e) {
			let t = !j.isJS && p?.effect?.getComputedTiming().progress;
			return typeof t == "number" ? t * e.iterationDuration * 1e3 : void 0;
		},
		release(e) {
			gh(e) && n.delete(e), oe() || ce(!0);
		},
		check() {
			if (!j.isJS) {
				for (let t in r) if (yh(e, t) !== r[t] && !T(t)) return ce(!0, !0);
			}
		}
	};
	return vm.set(t, j), j;
}
// node_modules/motion-dom/dist/es/animation/MultiValueAnimation.mjs
var kh = class extends qp {
	constructor(e, t, n, r, i) {
		super(), this.parent = e, this.options = t, this.value = n, this.plan = r, this.onDone = i, this.name = t.name, this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0, this.stop = () => Nh(this);
	}
	update(e) {
		this.value.set(e), this.plan.transition.onUpdate?.(e);
	}
	init() {
		this.resolver = void 0, this.isStopped || (this.isReady = !0, this.isTransform && (this.canAccelerate = Sh(this.options)), Vp(this), this.parent.onTrackReady(this), this.isTransform && this.parent.state === "running" && Ah(this));
	}
	at(e) {
		return (this.scrollTimeline && this.group?.scrollTime(this)) ?? Uh(this.parent, this, Ih(this.parent, e));
	}
	sampleAt(e, t) {
		return this.sampleTime(this.at(e), t);
	}
	sampleTime(e, t, n) {
		this.generator || Vp(this);
		let { options: r, totalDuration: i } = this;
		return e -= r.delay || 0, !n && e >= i && r.type !== mf ? Ld(r.keyframes, r, t ? void 0 : r.finalKeyframe) : Hp(this, Math.max(e, 0), e < 0).value;
	}
	isAccelerated() {
		let { group: e } = this;
		return e && !e.isJS && this.canAccelerate && !this.isDone && e.tracks.has(this);
	}
	demote() {
		let { parent: e } = this;
		this.native && (Gh(e, this), this.generator || Vp(this), e.state === "running" && e.driver?.start());
	}
	schedule() {
		let { parent: e, pooled: t } = this;
		if (!(this.native || this.isDone || this.isStopped || e.isStopped || e.isCancelled || e.unfollow || !t)) try {
			let n = Rh(this, ...t);
			n.playbackRate = e.playbackSpeed, zh(e, n);
		} catch {}
	}
	sync() {
		let e = Z.now(), t = this.sampleAt(e, !0);
		this.value.setWithVelocity(this.parent.holdTime === null ? this.sampleAt(e - 10, !0) : t, t, 10);
	}
	get grouped() {
		return this.parent;
	}
	liveValue() {
		return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(Z.now()) : void 0;
	}
	get state() {
		return this.isDone ? "finished" : this.isStopped ? "idle" : this.parent.state;
	}
	get startTime() {
		return this.parent.startTime;
	}
	get speed() {
		return this.parent.playbackSpeed;
	}
	set speed(e) {
		this.parent.speed = e;
	}
	complete() {
		this.isDone || (this.update(this.options.type === mf ? this.sampleAt(Z.now()) : Mh(this)), jh(this));
	}
};
function Ah(e) {
	Bh(e.parent, Z.now());
	let t = e.group = Dh(e);
	t.isJS || t.schedule(!1);
}
function jh(e) {
	let { parent: t, group: n } = e;
	e.isDone || t.numDone++, e.isDone = !0, e.notifyFinished(), e.onDone(), e.pooled && th(e), e.plan.transition.onComplete?.(), n && !n.isFinishing && n.release(e), (e.native || n) && Kh(t);
}
function Mh(e) {
	let { options: t } = e;
	return Ld(t.keyframes, t, t.finalKeyframe, e.parent.playbackSpeed);
}
function Nh(e) {
	e.isStopped || (e.parent.state === "idle" || e.options.onStop?.(), e.isStopped = !0, e.resolver?.cancel(), Xh(e), tg(e.parent, e));
}
var Ph = {}, Fh = class extends qp {
	constructor(e) {
		super(), this.state = "idle", this.playbackSpeed = 1, this.tracks = [], this.startTime = this.holdTime = null, this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0, this.options = { driver: e }, this.stop = () => this.stopAnimation();
	}
	updateTime(e) {
		this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
	}
	add(e, t, n, r) {
		let i = new kh(this, e, t, n, r);
		return this.tracks.push(i), this.numPending++, i;
	}
	onTrackReady(e, t = e) {
		Kp(t, e.options), this.numPending--, this.js?.start();
		let { calculatedDuration: n, totalDuration: r, options: i } = e;
		n > this.calculatedDuration && (this.calculatedDuration = n);
		let a = r + (i.delay || 0);
		a > this.totalDuration && (this.totalDuration = a);
	}
	start() {
		qh(this), this.options.autoplay === !1 ? Jh(this) : Yh(this, !1, !0), Vh(this, (e) => zh(this, e));
	}
	pool(e, t, n) {
		if (e.name === "transform" && !n[0].pseudoElement && (e.pooled = [t, n], $m(e))) return e.init();
		let r = Rh(e, t, n), { duration: i, iterations: a } = n[0];
		e.calculatedDuration = e.resolvedDuration = i, e.totalDuration = i * a, e.isReady = !0, e.resolver = void 0, this.onTrackReady(e), zh(this, r);
	}
	get js() {
		return this.isOffloaded ? this.driver : void 0;
	}
	tick(e) {
		if (this.startTime === null) return;
		Bh(this, e);
		let { playbackSpeed: t, holdTime: n, totalDuration: r, tracks: i } = this;
		t && (this.startTime = Math.min(this.startTime, t > 0 ? e : e - r / t)), this.updateTime(e);
		let a = this.currentTime, o = t >= 0, s = n === null, c = this.state === "finished" && s, l = this.state === "running" && s, u = Wh(this), d = this.numPending, f = 0, p = !1;
		for (let e = 0; e < i.length; e++) {
			let t = i[e];
			if (t.isDone || t.isStopped || !t.isReady) continue;
			let { options: n } = t, r = n.delay || 0, s = t.totalDuration, m = Uh(this, t, a, u) - (o ? r : -r), h = o ? m < 0 : m > s, g = c ? s : Math.max(m, 0);
			if (p || (p = !0, this.currentTime = g), t.native || !c && !this.isCancelling && t.isAccelerated()) {
				d++, f++;
				continue;
			}
			if (h && !c && t.value.get?.() === n.keyframes[0] && !t.plan.transition.onUpdate && !t.value.passiveEffect) {
				d++;
				continue;
			}
			let _ = Hp(t, g, h), { value: v } = _, y = !h && (o ? t.calculatedDuration < Infinity ? g >= s : _.done : g <= 0), b = c || l && y;
			b && n.type !== mf && (v = Mh(t)), t.update(v), b ? jh(t) : d++;
		}
		this.numOut &&= (this.tracks = i.filter((e) => !e.isStopped), 0), this.isOffloaded = d > 0 && d === f, !d && (l || c) && this.finish();
	}
	finish() {
		$h(this, "finished"), Kh(this);
	}
	stopAnimation() {
		for (let e of this.tracks) e.isStopped || eg(this, e);
		this.isStopped = !0, Zh(this), this.state !== "idle" && ($h(this), Lh(this, "onStop")), Qh(this);
	}
};
function Ih(e, t) {
	return e.holdTime ?? Math.round((t - e.startTime) * e.playbackSpeed * 1e4) / 1e4;
}
function Lh(e, t) {
	for (let n of e.tracks) n.isStopped || n.options[t]?.();
}
function Rh(e, t, [n, r]) {
	let { name: i, keyframes: a, times: o, delay: s } = e.options, c = { [i]: a };
	o && (c.offset = o), r && (c.easing = r);
	let l = Fd(t, c, {
		...n,
		delay: s
	});
	return ig(e.native = l, e), l;
}
function zh(e, t) {
	if (e.isCancelled) return t.cancel();
	e.startTime !== null && (e.state === "paused" ? (t.pause(), t.currentTime = e.holdTime ?? 0) : (t.startTime = Bh(e, Z.now()), e.holdTime === null || (t.currentTime = e.holdTime)));
}
function Bh(e, t) {
	return e.startTime === e.pendingStartTime && (e.startTime = Wp(e.startTime, t)), e.pendingStartTime = void 0, e.startTime;
}
function Vh(e, t, n) {
	for (let r of e.tracks) {
		let { native: e } = r;
		e && !r.isStopped && (n || !r.isScrolling) && t(e, r);
	}
}
var Hh = (e, t) => e.sampleTime(e.at(t), !1, !0);
function Uh(e, { calculatedDuration: t, options: n }, r, i = Wh(e)) {
	return i ? r * (t + (n.delay || 0)) / i : r;
}
function Wh(e) {
	return e.unfollow && /* @__PURE__ */ od(e.iterationDuration);
}
function Gh(e, t) {
	let n = t.native, r = t.options.pseudoElement;
	if (t.native = void 0, ig(n), !t.isDone && e.startTime !== null) {
		let n = Z.now(), i = e.playbackSpeed, a = e.state === "running" && i ? 10 : 0, o = Hh(t, n);
		r || rg(t, o), t.value.setWithVelocity(Hh(t, n - a * Math.sign(i)), o, a / Math.abs(i || 1));
	}
	r || n.cancel();
}
function Kh(e) {
	e.numDone < e.tracks.length - e.numOut || (e.startTime !== null && (e.currentTime = e.playbackSpeed < 0 ? 0 : e.totalDuration, $h(e, "finished")), e.isInterrupted || e.notifyFinished());
}
function qh(e) {
	let { driver: t = Sf, startTime: n } = e.options;
	e.driver ||= t((t) => {
		e.tick(t), e.isOffloaded && e.driver?.stop();
	}), Lh(e, "onPlay");
	let r = e.driver.now();
	e.state === "finished" ? (e.updateFinished(), e.startTime = r + (e.playbackSpeed < 0 ? e.calculatedDuration : 0)) : e.holdTime === null ? e.startTime ||= n ?? (e.pendingStartTime = r) : e.startTime = r - e.holdTime / (e.playbackSpeed || 1), e.holdTime = null, e.state = "running", e.driver.start();
}
function Jh(e) {
	e.state = "paused", e.updateTime(Z.now()), e.holdTime = e.currentTime;
}
function Yh(e, t, n) {
	for (let r of e.tracks) {
		let { group: e } = r;
		!r.isTransform || !r.isReady || r.isStopped || r.isDone || r.scrollTimeline || (n ? Ah(r) : e && !e.isJS && e.schedule(!1, t));
	}
}
function Xh(e) {
	let { value: t } = e;
	t.animation === e && (t.animation = void 0);
}
function Zh(e) {
	e.tracks.forEach(Xh);
}
function Qh(e) {
	for (let t of e.tracks) t.group?.release(t);
}
function $h(e, t = "idle") {
	e.state = t, e.driver?.stop(), e.driver = void 0, e.startTime = e.holdTime = null;
}
function eg(e, t) {
	if (t.pooled && th(t), t.native) Gh(e, t);
	else if (t.isAccelerated()) t.sync();
	else {
		let n = Z.now();
		t.isReady && !t.isDone && e.startTime !== null && t.value.updatedAt !== n && (t.value.updatedAt = n, t.update(Hh(t, n)));
	}
}
function tg(e, t) {
	eg(e, t), t.group?.release(t), t.isReady || e.numPending--, t.isDone && (t.isDone = !1, e.numDone--), e.isInterrupted = !0, e.numOut++, e.numOut === e.tracks.length && $h(e);
}
function ng() {
	let e = this.track, t = Mh(e);
	ig(this), e.options.pseudoElement || (e.update(t), rg(e, t), this.cancel()), jh(e);
}
var rg = (e, t) => {
	let n = e.value.owner.current;
	n && Pd(n, e.name, t);
};
function ig(e, t) {
	let n = e.track;
	n?.pooled && xm(n, !1), t?.pooled && xm(t, !0), e.track = t, e.onfinish = t ? ng : null;
}
// node_modules/motion-dom/dist/es/utils/supports/scroll-timeline.mjs
var ag = /* @__PURE__ */ gm(() => window.ScrollTimeline !== void 0, "scrollTimeline"), og = (e) => e * 180 / Math.PI, sg = (e) => lg(og(Math.atan2(e[1], e[0]))), cg = {
	x: 4,
	y: 5,
	translateX: 4,
	translateY: 5,
	scaleX: 0,
	scaleY: 3,
	scaleZ: () => 1,
	scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
	rotate: sg,
	rotateZ: sg,
	skewX: (e) => og(Math.atan(e[1])),
	skewY: (e) => og(Math.atan(e[2])),
	skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, lg = (e) => (e %= 360, e < 0 && (e += 360), e), ug = sg, dg = (e) => Math.hypot(e[0], e[1]), fg = (e) => Math.hypot(e[4], e[5]), pg = {
	x: 12,
	y: 13,
	z: 14,
	translateX: 12,
	translateY: 13,
	translateZ: 14,
	scaleX: dg,
	scaleY: fg,
	scaleZ: (e) => Math.hypot(e[8], e[9], e[10]),
	scale: (e) => (dg(e) + fg(e)) / 2,
	rotateX: (e) => lg(og(Math.atan2(e[6], e[5]))),
	rotateY: (e) => lg(og(Math.atan2(-e[2], e[0]))),
	rotateZ: ug,
	rotate: ug,
	skewX: (e) => og(Math.atan(e[4])),
	skewY: (e) => og(Math.atan(e[1])),
	skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function mg(e) {
	return +!!e.includes("scale");
}
function hg(e, t) {
	if (!e || e === "none") return mg(t);
	let n = e.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
	if (!n) return mg(t);
	let r = (n[1] ? pg : cg)[t], i = n[2].split(",").map((e) => parseFloat(e));
	return typeof r == "function" ? r(i) : i[r];
}
var gg = !1, _g, vg;
function yg(e) {
	gg = !0;
	try {
		e();
	} finally {
		gg = !1, _g = vg = void 0;
	}
}
var bg = (e, t) => (gg && e === _g || (_g = e, vg = getComputedStyle(e).transform || "none"), hg(vg, t)), xg = /* @__PURE__ */ new Set([
	"brightness",
	"contrast",
	"saturate",
	"opacity"
]);
function Sg(e) {
	let [t, n] = e.slice(0, -1).split("(");
	if (t === "drop-shadow") return e;
	let [r] = n.match(Mf) || [];
	if (!r) return e;
	let i = n.replace(r, ""), a = +!!xg.has(t);
	return r !== n && (a *= 100), t + "(" + a + i + ")";
}
var Cg = /\b([a-z-]*)\(.*?\)/gu, wg = /* @__PURE__ */ Object.assign({}, fp, { getAnimatableNone: (e) => {
	let t = e.match(Cg);
	return t ? t.map(Sg).join(" ") : e;
} }), Tg = /* @__PURE__ */ Object.assign({}, fp, { getAnimatableNone: (e) => {
	let t = fp.parse(e);
	return fp.createTransformer(e)(t.map((e) => typeof e == "number" ? 0 : typeof e == "object" ? {
		...e,
		alpha: 1
	} : e));
} }), Eg, Dg, Og;
function kg(e, t) {
	return e === Eg && t === Dg || (Og = (e === "filter" || e === "WebkitFilter" ? wg : e === "mask" || e === "WebkitMask" ? Tg : fp).getAnimatableNone(t), Eg = e, Dg = t), Og;
}
// node_modules/motion-dom/dist/es/animation/keyframes/utils/fill-wildcards.mjs
function Ag(e) {
	for (let t = 1; t < e.length; t++) e[t] ?? (e[t] = e[t - 1]);
}
// node_modules/motion-dom/dist/es/animation/keyframes/utils/unit-conversion.mjs
var jg = (e) => e === kf || e === Q, Mg = /* @__PURE__ */ new Set([
	"x",
	"y",
	"z"
]), Ng = /* @__PURE__ */ Qp.filter((e) => !Mg.has(e));
function Pg(e) {
	let t = [];
	return Ng.forEach((n) => {
		let r = e.getValue(n);
		if (r !== void 0) {
			let e = r.get(), i = mg(n);
			if (e === i) return;
			t.push([n, e]), r.set(i);
		}
	}), t;
}
var Fg = /* @__PURE__ */ new Set(["bottom", "right"]);
function Ig(e, t, n, r, i, a) {
	let o = parseFloat(e);
	if (!isNaN(o)) return o;
	let { min: s, max: c } = t()[n], l = c - s;
	return a === "border-box" ? l : l - parseFloat(r) - parseFloat(i);
}
var Lg = ({ transform: e }) => hg(e, "x"), Rg = ({ transform: e }) => hg(e, "y"), zg = {
	width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: r }, i) => Ig(e, i, "x", t, n, r),
	height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: r }, i) => Ig(e, i, "y", t, n, r),
	top: ({ top: e }) => parseFloat(e),
	left: ({ left: e }) => parseFloat(e),
	bottom: ({ top: e }, t) => {
		let { y: n } = t();
		return parseFloat(e) + (n.max - n.min);
	},
	right: ({ left: e }, t) => {
		let { x: n } = t();
		return parseFloat(e) + (n.max - n.min);
	},
	x: Lg,
	y: Rg,
	translateX: Lg,
	translateY: Rg
}, Bg = /* @__PURE__ */ new Set(), Vg = !1, Hg = !1, Ug = !1;
function Wg() {
	if (Hg) {
		let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		Bg.forEach((r) => {
			r.needsMeasurement && (e.push(r), t.add(r.element), Fg.has(r.name) && n.add(r.element));
		});
		let r = /* @__PURE__ */ new Map();
		n.forEach((e) => {
			let t = Pg(e);
			t.length && (r.set(e, t), e.render());
		}), e.forEach((e) => e.measureInitialState()), t.forEach((e) => {
			e.render();
			let t = r.get(e);
			t && t.forEach(([t, n]) => {
				e.getValue(t)?.set(n);
			});
		}), e.forEach((e) => e.measureEndState()), e.forEach((e) => {
			e.suspendedScrollY !== void 0 && window.scrollTo(0, e.suspendedScrollY);
		});
	}
	Hg = !1, Vg = !1, Bg.forEach((e) => e.complete(Ug)), Bg.clear();
}
function Gg() {
	yg(() => Bg.forEach((e) => {
		e.readKeyframes(), e.needsMeasurement && (Hg = !0);
	}));
}
function Kg() {
	Ug = !0, Gg(), Wg(), Ug = !1;
}
function qg(e, t, n) {
	if (typeof e == "string") {
		if (Qu(e) || ed(e)) return parseFloat(e);
		if (!fp.test(e) && fp.test(n)) return kg(t, n);
	}
	return e ?? void 0;
}
function Jg(e, t, n, r) {
	e.setCurrent(t), r && n?.latestValues && (n.latestValues[r] = t);
}
var Yg = class {
	constructor(e, t, n, r, i, a = !1) {
		this.state = "pending", this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = n, this.motionValue = r, this.element = i, this.isAsync = a;
	}
	scheduleResolve() {
		this.state = "scheduled", this.isAsync ? (Bg.add(this), Vg || (Vg = !0, bf.read(Gg), bf.resolveKeyframes(Wg))) : (this.readKeyframes(), this.complete());
	}
	readKeyframes() {
		let { unresolvedKeyframes: e, name: t, element: n, motionValue: r } = this;
		if (e[0] === null) {
			let i = r?.get(), a = e[e.length - 1];
			if (i !== void 0) e[0] = i;
			else if (n && t) {
				let r = qg(n.readValue(t, a), t, a);
				r !== void 0 && (e[0] = r);
			}
			if (e[0] === void 0 && (e[0] = a), r && i === void 0) {
				let i = e[0];
				e.some((e) => e !== null && e !== i) ? Jg(r, i, n, t) : r.set(i);
			}
		}
		Ag(e);
	}
	measureInitialState() {}
	measureEndState() {}
	complete(e = !1) {
		this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), Bg.delete(this);
	}
	cancel() {
		this.state === "scheduled" && (Bg.delete(this), this.state = "pending");
	}
	resume() {
		this.state === "pending" && this.scheduleResolve();
	}
};
// node_modules/motion-dom/dist/es/animation/animate/attach-timeline.mjs
function Xg(e, t) {
	e.numPending && Kg();
	let n = t.timeline && ag(), r = !1;
	for (let i of e.tracks) {
		let { options: e } = i;
		if (i.isStopped) continue;
		n && i.schedule();
		let { native: a } = i;
		i.plan.base.allowFlatten && (a ? a.effect?.updateTiming({ easing: "linear" }) : (e.type = "keyframes", e.ease = "linear", e.duration = i.plan.base.duration, i.isReady && Vp(i))), a && n && (ig(a), a.timeline = t.timeline, i.isScrolling = !0, t.onAttach?.(a)), i.isTransform && (n && i.canAccelerate ? i.scrollTimeline = t : i.observe(), i.group?.schedule(!0)), !i.isScrolling && !i.scrollTimeline && (r = !0);
	}
	return r && e.follow(t), () => e.unfollow?.();
}
var Zg = () => {
	Ph.attach = Xg;
}, Qg = (e, t, n, r, i, a, o, s, c) => {
	let l, u = 0, d;
	for (let r of e) {
		d = r;
		let e = t.get(r);
		if (!e) return !1;
		let [i, a, o] = e, c = r.at(s), f = _h(r);
		if (o) {
			if (f && (c === i || !n)) continue;
			return !1;
		}
		let p = (c - i) / a, m = f ? 0 : r.speed / a;
		if (l === void 0) l = p, u = m;
		else if (Math.abs(p - l) > 1 || m !== u) return !1;
	}
	if (r !== void 0) {
		if (l === void 0 || c && u) return !1;
		if (o(), u < 0) o(d.at(s) / -d.speed + 16);
		else if (u) {
			let e = (r - l) / u;
			if (e < 1) return !1;
			o(e);
		}
		return !0;
	}
	if (l === void 0 || !n) return !0;
	let f = l - i;
	return f < 0 && (c || i <= 0) || f >= a ? !1 : (u ? n.updatePlaybackRate && n.playState === "running" && Math.abs(Number(n.currentTime) - f) < 20 ? n.playbackRate !== u && n.updatePlaybackRate(u) : (n.playbackRate !== u && (n.playbackRate = u), n.startTime = s - f / u) : (n.startTime = null, n.currentTime = f), !0);
};
// node_modules/motion-dom/dist/es/animation/playback.mjs
function $g(e) {
	for (let t of e.tracks) t.isDone && (t.isDone = !1, e.numDone--, t.updateFinished());
}
function e_(e, t, n) {
	$g(e), e.state === "finished" && e.updateFinished(), e.currentTime = t;
	let { driver: r, playbackSpeed: i } = e;
	r ? (e.startTime === null || e.holdTime !== null || !i ? e.holdTime = t : e.startTime = r.now() - t / i, r.start(!1)) : (e.startTime = 0, e.state = "paused", e.holdTime = t, e.tick(t)), Vh(e, (n, r) => {
		ig(n, r), n.currentTime = t, e.holdTime === null && n.play();
	}), n && Yh(e, !0);
}
var t_ = {
	get duration() {
		return this.numPending && Kg(), /* @__PURE__ */ sd(this.calculatedDuration);
	},
	get iterationDuration() {
		this.numPending && Kg();
		let e = 0;
		for (let { calculatedDuration: t, options: n } of this.tracks) e = Math.max(e, t + (n.delay || 0));
		return /* @__PURE__ */ sd(e);
	},
	play() {
		this.isStopped || (this.state === "finished" && $g(this), this.isCancelled = !1, qh(this), Vh(this, (e, t) => {
			ig(e, t), e.play();
		}), Yh(this, !1, !0));
	},
	pause() {
		Jh(this), Vh(this, (e) => zh(this, e)), Yh(this);
	},
	complete() {
		this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null, this.js?.start(), Vh(this, (e) => e.finish());
	},
	cancel() {
		this.isCancelling = this.isCancelled = !0, this.holdTime = null, this.startTime = 0, this.tick(0), $h(this), Lh(this, "onCancel"), Zh(this), this.isCancelling = !1, Vh(this, (e) => {
			ig(e), e.cancel();
		}, !0), Qh(this);
	},
	get time() {
		return this.isOffloaded && this.tick(Z.now()), /* @__PURE__ */ sd(this.currentTime);
	},
	set time(e) {
		e_(this, /* @__PURE__ */ od(e), !0);
	},
	get speed() {
		return this.playbackSpeed;
	},
	set speed(e) {
		let t = this.playbackSpeed !== e && this.driver;
		t && this.updateTime(Z.now()), this.playbackSpeed = e, t && e_(this, this.currentTime), Vh(this, (t) => t.playbackRate = e), Yh(this);
	},
	attachTimeline(e) {
		return Ph.attach(this, e);
	},
	follow(e) {
		this.unfollow ||= (this.driver?.stop(), e.observe(this));
	}
}, n_ = {
	observe() {
		let e = this.scrollTimeline;
		this.scrollTimeline = void 0, this.canAccelerate = !1, e && this.parent.follow(e);
	},
	get duration() {
		return this.isReady || Kg(), /* @__PURE__ */ sd(this.calculatedDuration);
	},
	get iterationDuration() {
		return this.duration + /* @__PURE__ */ sd(this.options.delay || 0);
	},
	get time() {
		return this.parent.time;
	},
	set time(e) {
		this.parent.time = e;
	},
	play() {
		this.parent.play();
	},
	pause() {
		this.parent.pause();
	},
	cancel() {
		this.parent.cancel();
	},
	attachTimeline(e) {
		return this.parent.attachTimeline(e);
	}
}, r_ = (e, t) => {
	let n = Object.getOwnPropertyDescriptors(t);
	for (let e in n) n[e].enumerable = !1;
	Object.defineProperties(e, n);
}, i_, a_ = () => {
	i_ || (i_ = !0, r_(Fh.prototype, t_), r_(kh.prototype, n_), ih.retime = Qg);
};
// node_modules/motion-dom/dist/es/animation/waapi/easing/map-easing.mjs
function o_(e, t) {
	if (e) return typeof e == "function" ? _m() ? Rd(e, t) : "ease-out" : /* @__PURE__ */ Ed(e) ? am(e) : Array.isArray(e) ? e.map((e) => o_(e, t) || om.easeOut) : om[e];
}
// node_modules/motion-dom/dist/es/animation/generators/utils/is-generator.mjs
function s_(e) {
	return typeof e == "function" && "applyToOptions" in e;
}
// node_modules/motion-dom/dist/es/value/index.mjs
var c_ = 30, l_ = (e) => !isNaN(parseFloat(e)), u_ = { current: void 0 }, d_ = class {
	constructor(e, t = {}) {
		this.canTrackVelocity = null, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner;
	}
	setCurrent(e) {
		this.current = e, this.updatedAt = Z.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = l_(this.current));
	}
	setPrevFrameValue(e = this.current) {
		this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
	}
	onChange(e) {
		return this.on("change", e);
	}
	on(e, t) {
		var n;
		return e === "change" ? (this.addChangeSubscriber(t), () => this.removeChangeSubscriber(t)) : ((n = this.events ||= {})[e] || (n[e] = new ad())).add(t);
	}
	addChangeSubscriber(e) {
		var t;
		if (!this.events?.change && !this.changeSubscriber) this.changeSubscriber = e;
		else {
			let n = (t = this.events ||= {}).change || (t.change = new ad());
			this.changeSubscriber &&= (n.add(this.changeSubscriber), void 0), n.add(e);
		}
	}
	removeChangeSubscriber(e) {
		this.changeSubscriber === e ? this.changeSubscriber = void 0 : this.events?.change?.remove(e), this.stopIfUnobserved();
	}
	stopIfUnobserved() {
		bf.read(() => {
			!this.changeSubscriber && !this.events?.change?.getSize() && this.stop();
		});
	}
	clearListeners() {
		this.changeSubscriber = void 0;
		for (let e in this.events) this.events[e].clear();
	}
	attach(e, t) {
		this.passiveEffect = e, this.stopPassiveEffect = t;
	}
	set(e) {
		this.passiveEffect ? this.passiveEffect(e, this.boundUpdateAndNotify ||= (e) => this.updateAndNotify(e)) : this.updateAndNotify(e);
	}
	setWithVelocity(e, t, n) {
		this.set(t), this.prev = void 0, this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt - n;
	}
	jump(e, t = !0) {
		t && (this.updatedAt = Z.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
	}
	dirty() {
		let { current: e, changeSubscriber: t } = this;
		t ? t(e) : this.events?.change?.notify(e);
	}
	addDependent(e) {
		(this.dependents ||= /* @__PURE__ */ new Set()).add(e);
	}
	removeDependent(e) {
		this.dependents?.delete(e);
	}
	updateAndNotify(e) {
		let t = Z.now(), n = this.prev = this.current;
		if (this.updatedAt !== t && (this.prevFrameValue = n, this.prevUpdatedAt = this.updatedAt), this.current = e, this.updatedAt = t, this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = l_(e)), e !== n && (this.dirty(), this.dependents)) for (let e of this.dependents) e.dirty();
	}
	get() {
		u_.current?.push(this);
		let e = this.animation?.liveValue?.();
		return e === void 0 ? this.current : e;
	}
	getCurrent() {
		return this.current;
	}
	getPrevious() {
		return this.prev;
	}
	getVelocity() {
		let e = Z.now();
		if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > c_) return 0;
		let t = Math.min(this.updatedAt - this.prevUpdatedAt, c_), { current: n, prevFrameValue: r } = this;
		return /* @__PURE__ */ cd(typeof n == "number" && typeof r == "number" ? n - r : parseFloat(n) - parseFloat(r), t);
	}
	start(e) {
		return new Promise((t) => this.run(e, t));
	}
	run(e, t) {
		this.stop(), this.hasAnimated = !0;
		let n = !1, r;
		r = e(() => {
			n = !0, this.events?.animationComplete?.notify(), this.animation === r && (this.animation = void 0), t?.();
		}), n || (this.animation = r), this.events?.animationStart?.notify();
	}
	stop() {
		this.animation && (this.animation.stop(), this.events?.animationCancel?.notify()), this.animation = void 0;
	}
	isAnimating() {
		return !!this.animation;
	}
	destroy() {
		this.dependents?.clear(), this.events?.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect?.();
	}
};
function f_(e, t) {
	return new d_(e, t);
}
// node_modules/motion-dom/dist/es/animation/utils/is-animatable.mjs
var p_ = (e, t) => t !== "zIndex" && !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && (fp.test(e) || e === "0") && !e.startsWith("url("));
// node_modules/motion-dom/dist/es/animation/utils/can-animate.mjs
function m_(e) {
	let t = e[0];
	if (e.length === 1) return !0;
	for (let n = 0; n < e.length; n++) if (e[n] !== t) return !0;
}
function h_(e, t, n, r) {
	let i = e[0];
	if (i === null) return !1;
	if (t === "display" || t === "visibility") return !0;
	let a = e[e.length - 1], o = p_(i, t), s = p_(a, t);
	return !o || !s ? !1 : m_(e) || (n === "spring" || s_(n)) && r;
}
// node_modules/motion-dom/dist/es/animation/utils/default-transitions.mjs
var g_ = {
	type: "spring",
	stiffness: 500,
	damping: 25,
	restSpeed: 10
}, __ = (e) => ({
	type: "spring",
	stiffness: 550,
	damping: e === 0 ? 2 * Math.sqrt(550) : 30,
	restSpeed: 10
}), v_ = {
	type: "keyframes",
	duration: .8
}, y_ = {
	type: "keyframes",
	ease: [
		.25,
		.1,
		.35,
		1
	],
	duration: .3
}, b_ = (e, { keyframes: t }) => t.length > 2 ? v_ : $p.has(e) ? e.startsWith("scale") ? __(t[1]) : g_ : y_;
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
function x_(e, t) {
	if (e?.inherit && t) {
		let { inherit: n, ...r } = e;
		return {
			...t,
			...r
		};
	}
	return e;
}
// node_modules/motion-dom/dist/es/animation/utils/get-value-transition.mjs
function S_(e, t) {
	let n = e?.[t] ?? e?.default ?? e;
	return n === e ? n : x_(n, e);
}
// node_modules/motion-dom/dist/es/animation/utils/is-transition-defined.mjs
var C_ = /* @__PURE__ */ new Set([
	"when",
	"delay",
	"delayChildren",
	"staggerChildren",
	"staggerDirection",
	"repeat",
	"repeatType",
	"repeatDelay",
	"from",
	"elapsed",
	"out",
	"mixer"
]);
function w_(e) {
	for (let t in e) if (!C_.has(t)) return !0;
	return !1;
}
// node_modules/motion-dom/dist/es/animation/utils/make-animation-instant.mjs
function T_(e) {
	e.duration = 0, e.type = "keyframes";
}
// node_modules/motion-dom/dist/es/animation/utils/resolved-options.mjs
function E_(e) {
	e.autoplay ??= !0, e.delay ??= 0, e.type ??= "keyframes", e.repeat ??= 0, e.repeatDelay ??= 0, e.repeatType ??= "loop";
}
// node_modules/motion-dom/dist/es/animation/animate/multi-value.mjs
function D_(e, t) {
	if (e === t) return !0;
	let n = 0;
	for (let r in e) {
		if (r !== "delay" && r !== "times" && !O_(e[r], t[r])) return !1;
		n++;
	}
	for (let e in t) n--;
	return n === 0;
}
var O_ = (e, t) => e === t || Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => e === t[n]);
function k_(e, t, n, r) {
	let i = {
		ease: "easeOut",
		...t,
		name: e,
		element: r,
		hasOnUpdate: !!t.onUpdate
	};
	i.onUpdate = i.onComplete = i.velocity = void 0, w_(t) || Object.assign(i, b_(e, { keyframes: n })), i.duration &&= /* @__PURE__ */ od(i.duration), i.repeatDelay &&= /* @__PURE__ */ od(i.repeatDelay);
	let a = i.type === !1 || i.duration === 0 && !i.repeatDelay, o = !!(Zu.instantAnimations || Zu.skipAnimations || r?.shouldSkipAnimations || t.skipAnimations);
	return (a || o) && T_(i), i.allowFlatten = !t.type && !t.ease, E_(i), {
		transition: t,
		base: i,
		isInstant: a,
		isSkipped: o,
		isLong: n.length > 2,
		target: n[1]
	};
}
function A_(e) {
	if (!("ease" in e)) {
		let { ease: t } = e.base;
		e.ease = /* @__PURE__ */ wd(t) ? t : kd(t);
	}
	return e.ease;
}
function j_(e, t, n, r, i) {
	let a = e.plans ||= {}, o = a[t];
	return o && D_(o.transition, n) && o.isLong === r.length > 2 && (o.target === r[1] || o.target !== 0 && r[1] !== 0) && o.base.element?.shouldSkipAnimations === i?.shouldSkipAnimations || (o = a[t] = k_(t, n, r, i)), o;
}
function M_(e, t) {
	let { type: n, repeat: r = 0, repeatType: i, pseudoElement: a } = e, { duration: o = 300 } = e;
	if (s_(n)) _m() && ({duration: o, ease: t} = n.applyToOptions({ ...e }));
	else if (n !== Rp) return !1;
	let s = o_(t === "anticipate" || t === "backInOut" || t === "circInOut" ? kd(t) : t, o), c = Array.isArray(s);
	return [{
		duration: o,
		easing: c ? "linear" : s,
		fill: "both",
		iterations: r + 1,
		direction: i === "reverse" ? "alternate" : "normal",
		pseudoElement: a
	}, c ? s : void 0];
}
function N_(e, t) {
	let n = [...e];
	if (n[0] === null) {
		let e = t.get();
		n[0] = e ?? n[n.length - 1], e === void 0 && t.set(n[0]);
	}
	return Ag(n), n;
}
function P_(e, t) {
	let { keyframes: n } = e, r = Math.abs(parseFloat(n[1]) - parseFloat(n[0])) || 100, i = [
		e.stiffness,
		e.damping,
		e.mass,
		e.duration,
		e.bounce,
		e.visualDuration,
		e.restDelta,
		e.restSpeed
	] + "", a = i + r;
	if (!t[a]) {
		let n = Vd(e, r, pf);
		t[a] = {
			ease: n.ease,
			duration: /* @__PURE__ */ od(n.duration),
			type: Rp,
			curve: i
		};
	}
	Object.assign(e, t[a]);
}
function F_(e, t, n, r, i) {
	let { options: a } = e, o = (r, o) => {
		let { name: s, type: c, velocity: l, delay: u } = a, d = h_(r, s, c, l);
		if (d || ((Zu.instantAnimations || !u) && e.update(Ld(r, a, o)), r[0] = r[r.length - 1], T_(a), a.repeat = 0), a.finalKeyframe = o, a.keyframes = r, i && d && P_(a, i), d && !e.isTransform && mm(a)) {
			Bp(a);
			let { plan: r } = e, i = a.type === Rp ? r.waapi ??= M_(a, r.base.ease) : M_(a, r.base.ease);
			if (e.isStopped || t.isStopped) return;
			if (i) try {
				return t.pool(e, n.owner.current, i);
			} catch {}
		}
		e.init();
	}, s = r && (r.KeyframeResolver || Yg);
	if (s) {
		let t = new s(a.keyframes, o, a.name, n, r);
		e.resolver = t, t.scheduleResolve();
	} else o(N_(a.keyframes, n));
}
var I_ = (e, t, n, r, i, a, o, s) => (c) => {
	let l = S_(i, t) || {}, u = Array.isArray(r) ? r : [null, r], d = j_(e, t, l, u, a), { base: f } = d, p = d.isSkipped ? 0 : -((i.elapsed || 0) - /* @__PURE__ */ od(l.delay || i.delay || 0));
	if (f.from !== void 0 && (u[0] = f.from), (d.isSkipped || d.isInstant && !p) && !s && n.get() !== void 0) {
		let e = Ld(u, l);
		if (e !== void 0) {
			bf.update(() => {
				n.set(e), l.onUpdate?.(e), c(), l.onComplete?.();
			});
			return;
		}
	}
	let m = "velocity" in l ? l.velocity : n.getVelocity(), h = xh(t, n, o), g = e.animation ||= new Fh(f.driver), _ = g.options;
	f.autoplay === !1 && (_.autoplay = !1), _.startTime ??= f.startTime, (s || f.isSync) && (a = void 0);
	let v = {
		...f,
		element: a,
		ease: h ? f.ease : A_(d),
		keyframes: u,
		times: l.times,
		delay: p,
		velocity: m,
		motionValue: n
	}, { type: y } = v, b = h && (y === "spring" || y === pf) && !m && (e.springs ||= {}), x = g.add(v, n, d, c);
	return x.isTransform = h, F_(x, g, n, a, b), x;
}, L_ = (e, t, n, r = {}, i, a) => (o) => {
	let s = {}, c = I_(s, e, t, n, r, i, !1, a)(o);
	return s.animation?.start(), c;
}, R_ = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function z_(e) {
	let t = R_.exec(e);
	if (!t) return [,];
	let [, n, r, i] = t;
	return [`--${n ?? r}`, i];
}
function B_(e, t, n = 1) {
	let [r, i] = z_(e);
	if (!r) return;
	let a = window.getComputedStyle(t).getPropertyValue(r);
	if (a) {
		let e = a.trim();
		return Qu(e) ? parseFloat(e) : e;
	}
	return Tf(i) ? B_(i, t, n + 1) : i;
}
// node_modules/motion-dom/dist/es/render/utils/keys-position.mjs
var V_ = /* @__PURE__ */ new Set([
	"width",
	"height",
	"top",
	"left",
	"right",
	"bottom",
	...Qp
]), H_ = (e) => !!(e && e.getVelocity), U_ = {
	test: (e) => e === "auto",
	parse: (e) => e
}, W_ = (e) => (t) => t.test(e), G_ = [
	kf,
	Q,
	Wf,
	Uf,
	Kf,
	Gf,
	U_
], K_ = (e) => G_.find(W_(e));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/is-none.mjs
function q_(e) {
	return typeof e == "number" ? e === 0 : e === null || e === "none" || e === "0" || ed(e);
}
// node_modules/motion-dom/dist/es/animation/keyframes/utils/make-none-animatable.mjs
var J_ = /* @__PURE__ */ new Set([
	"auto",
	"none",
	"0"
]);
function Y_(e, t, n) {
	let r = 0, i;
	for (; r < e.length && !i;) {
		let t = e[r];
		typeof t == "string" && !J_.has(t) && ap(t) && (i = e[r]), r++;
	}
	if (i && n) for (let r of t) e[r] !== i && (e[r] = kg(n, i));
}
// node_modules/motion-dom/dist/es/animation/keyframes/DOMKeyframesResolver.mjs
var X_ = class extends Yg {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i, !0);
	}
	scheduleResolve() {
		if (this.canReadNow() && (this.readKeyframes(), !this.needsMeasurement)) return this.complete();
		super.scheduleResolve();
	}
	canReadNow() {
		let { unresolvedKeyframes: e, element: t, motionValue: n } = this, r = e[0] ?? n?.get();
		if (!t?.current || r === void 0) return !1;
		for (let t = 0; t < e.length; t++) if (Df(t ? e[t] : r)) return !1;
		return !0;
	}
	readKeyframes() {
		let { unresolvedKeyframes: e, element: t, name: n } = this;
		if (!t?.current) return;
		super.readKeyframes();
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (typeof r == "string" && (r = r.trim(), Tf(r))) {
				let i = B_(r, t.current);
				i !== void 0 && (e[n] = i), n === e.length - 1 && (this.finalKeyframe = r);
			}
		}
		if (this.resolveNoneKeyframes(), !V_.has(n) || e.length !== 2) return;
		let [r, i] = e;
		if (typeof r == "number" && typeof i == "number") return;
		let a = K_(r), o = K_(i);
		if (Df(r) !== Df(i) && zg[n]) this.needsMeasurement = !0;
		else if (a !== o) {
			if (jg(a) && jg(o)) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				typeof n == "string" && (e[t] = parseFloat(n));
			}
			else zg[n] && (this.needsMeasurement = !0);
		}
	}
	resolveNoneKeyframes() {
		let { unresolvedKeyframes: e, name: t } = this, n = [];
		for (let t = 0; t < e.length; t++) (e[t] === null || q_(e[t])) && n.push(t);
		n.length && Y_(e, n, t);
	}
	measure() {
		let { element: e, name: t } = this;
		return zg[t](window.getComputedStyle(e.current), () => e.measureViewportBox());
	}
	measureInitialState() {
		let { element: e, unresolvedKeyframes: t, name: n } = this;
		if (!e?.current) return;
		n === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), t[0] = this.measuredOrigin;
		let r = t[t.length - 1];
		r !== void 0 && this.motionValue?.jump(r, !1);
	}
	measureEndState() {
		let { element: e, unresolvedKeyframes: t } = this;
		if (!e?.current) return;
		this.motionValue?.jump(this.measuredOrigin, !1);
		let n = t.length - 1, r = t[n];
		t[n] = this.measure(), r !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = r), this.resolveNoneKeyframes();
	}
};
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/fill.mjs
function Z_(e, t) {
	let n = e[e.length - 1];
	for (let r = 1; r <= t; r++) {
		let i = /* @__PURE__ */ id(0, t, r);
		e.push(gp(n, 1, i));
	}
}
// node_modules/motion-dom/dist/es/animation/animate/effects.mjs
var Q_ = [];
function $_(e) {
	ev(e), Q_.unshift(e);
}
function ev(e) {
	Yu(Q_, e);
}
function tv(e) {
	return Q_.find((t) => t.test(e));
}
function nv(e, t, n = {}, r, i) {
	a_();
	let a = [], { velocity: o, path: s } = n, c = i || {}, l = n.reduceMotion ?? r?.shouldReduceMotion;
	s?.animateValues && r && (t = { ...t }, s.animateValues(e, t, n, 0, a));
	let u = !1, d = r?.current instanceof HTMLElement;
	if (d) for (let e in t) u ||= $p.has(e);
	for (let i in t) {
		if (i === "transition" || i === "transitionEnd") continue;
		let s = t[i];
		if (s === void 0) continue;
		let f = e(i), p = f.get();
		p !== void 0 && !f.isAnimating() && !Array.isArray(s) && s === p && !o ? bf.update(() => f.set(s)) : (f.run(I_(c, i, f, s, l && V_.has(i) ? { type: !1 } : n, r, u)), f.animation && a.push(f.animation), d && !($p.has(i) || sm.has(i) || i.startsWith("origin") || i.startsWith("transition")) && rh(r.current, f));
	}
	i || c.animation?.start();
	let { transitionEnd: f } = t;
	if (f) {
		let t = () => bf.update(() => {
			for (let t in f) e(t).set(f[t]);
		});
		a.length ? Promise.all(a).then(t) : t();
	}
	return a;
}
function rv(e, t, n, r, i) {
	return nv((n) => {
		let r = e.getValue(n);
		if (!r) {
			let i = t[n], a = av(i) ?? e.readValue(n, i);
			r = e.getValue(n, a);
		}
		return r;
	}, t, n, r, i);
}
var iv = (e, t, n, r, i, a) => rv(e.node(t), n, r, i, a);
function av(e) {
	let t = Array.isArray(e) ? e[0] : void 0;
	return t === null ? void 0 : t;
}
// node_modules/motion-dom/dist/es/render/store.mjs
var ov = /* @__PURE__ */ new WeakMap();
// node_modules/motion-dom/dist/es/utils/is-html-element.mjs
function sv(e) {
	return $u(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
// node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
function cv(e) {
	return $u(e) && "ownerSVGElement" in e;
}
// node_modules/motion-dom/dist/es/scope/active.mjs
var lv = {};
function uv(e) {
	return lv.current?.add(e), e;
}
var dv = (e) => lv.current ? lv.current.bind(e) : e;
// node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function fv(e, t, n) {
	if (e == null) return [];
	if (e instanceof EventTarget) return [e];
	if (typeof e == "string") {
		let r = t ? t.current : lv.current?.root || document, i = n?.[e] ?? r.querySelectorAll(e);
		return i ? Array.from(i) : [];
	}
	return Array.from(e).filter((e) => e != null);
}
// node_modules/motion-dom/dist/es/projection/geometry/models.mjs
var pv = () => ({
	min: 0,
	max: 0
}), mv = () => ({
	x: pv(),
	y: pv()
}), hv = {}, gv = /* @__PURE__ */ new Map();
function _v(e) {
	let t = gv.get(e);
	if (!t) {
		let n = {
			nodes: [],
			flush: () => {
				let { nodes: t } = n;
				n.nodes = [];
				for (let e = 0; e < t.length; e++) t[e].flush();
				n.nodes.length && e(n.flush);
			}
		};
		gv.set(e, t = n);
	}
	return t;
}
var vv = class {
	constructor(e = bf.render, t) {
		this.step = e, this.isSync = t, this.current = null, this.latestValues = {}, this.values = /* @__PURE__ */ new Map(), this.bindings = {}, this.pending = [], this.numPending = 0, this.batch = _v(e);
	}
	set(e, t, n) {
		this.unbind(e);
		let { latestValues: r, isSync: i, onChange: a } = this, o = {
			render: n,
			value: t,
			onChange: void 0
		};
		if (this.bindings[e] = o, t) {
			this.values.set(e, t);
			let s = t.get();
			s !== void 0 && (r[e] = s, n && !this.isSilent && this.schedule(n)), t.addChangeSubscriber(o.onChange = (t) => {
				i && Ad.isProcessing ? n?.(t) : (r[e] = t, a?.call(this, e), n && this.schedule(n));
			});
		} else n && this.schedule(n);
		return () => {
			this.bindings[e] === o && (this.unbind(e), this.values.delete(e));
		};
	}
	unbind(e) {
		let t = this.bindings[e];
		if (!t) return;
		let { render: n } = t;
		if (this.stop(t), n) {
			if (n.shared) this.schedule(n);
			else {
				let { pending: e } = this;
				for (let t = 0; t < this.numPending; t++) e[t] === n && (e[t] = e[--this.numPending]);
			}
		}
		this.bindings[e] = void 0;
	}
	stop({ value: e, onChange: t, stop: n }) {
		t && e.removeChangeSubscriber(t), n?.();
	}
	bindValue(e, t) {
		this.bind ? this.bind(this.current, this, e, t) : this.set(e, t);
	}
	addValue(e, t) {
		if (t === this.values.get(e)) return;
		if (this.current) return this.bindValue(e, t);
		this.unbind(e), this.values.set(e, t);
		let n = t.get();
		n !== void 0 && (this.latestValues[e] = n);
	}
	removeValue(e) {
		this.unbind(e), this.values.delete(e), delete this.latestValues[e];
	}
	getValue(e, t) {
		let n = this.values.get(e);
		return !n && t !== void 0 && (n = f_(t ?? this.getDefaultValue?.(e), { owner: this }), this.addValue(e, n)), n;
	}
	readValue(e, t) {
		return this.latestValues[e] ?? (this.current && this.read?.(this.current, e, t));
	}
	queue(e) {
		let { pending: t, numPending: n } = this;
		for (let r = 0; r < n; r++) if (t[r] === e) return;
		t[this.numPending++] = e;
	}
	requestFlush() {
		if (this.isScheduled) return;
		this.isScheduled = !0;
		let { batch: e } = this;
		e.nodes.length || this.step(e.flush, !1, !0), e.nodes.push(this);
	}
	schedule(e) {
		this.requestFlush(), this.queue(e);
	}
	flush() {
		this.isScheduled = !1, this.isAllPending && (this.isAllPending = !1, this.queueAll());
		let { pending: e, numPending: t } = this;
		this.numPending = 0;
		for (let n = 0; n < t; n++) e[n]();
	}
	queueAll(e) {
		let { bindings: t, latestValues: n } = this;
		for (let r in t) {
			let i = t[r]?.render;
			i && n[r] !== void 0 && (!e || e(r)) && this.queue(i);
		}
	}
	render() {
		this.current && (this.isAllPending = !0, this.flush());
	}
	measureViewportBox() {
		return mv();
	}
	getProps() {
		return hv;
	}
};
// node_modules/motion-dom/dist/es/effects/utils/create-effect.mjs
function yv(e, { step: t, sync: n, nodes: r, ...i } = {}) {
	let a = /* @__PURE__ */ new WeakMap(), o = (t) => {
		let n = r?.get(t);
		return n?.bind === e ? n : a.get(t);
	}, s = (s) => {
		let c = o(s);
		return c || (c = new vv(t, n), c.current = s, c.bind = e, c.read = i.read, (r && !r.has(s) ? r : a).set(s, c)), c;
	};
	return Object.assign((t, n) => {
		let r = s(t), i = [];
		for (let a in n) i.push(e(t, r, a, n[a]));
		return () => {
			for (let e of i) e();
		};
	}, i, {
		get: (e, t) => o(e)?.getValue(t),
		flush: (e) => o(e)?.flush(),
		state: o,
		node: s
	});
}
// node_modules/motion-dom/dist/es/effects/style/index.mjs
var bv = (e, t, n) => {
	let r = e.shared ||= {};
	return r[t] || (r[t] = Object.assign(n(), { shared: !0 }));
}, xv = (e, t) => Jp(e.latestValues[t], Zp[t]), Sv = {}, Cv = (e, t, n) => {
	let r = bv(t, "transform", () => {
		let n = [], r = (e) => t.values?.get(e)?.isAnimating(), i = t.scheduleRender ? void 0 : n, { style: a } = e, o = e.ownerSVGElement !== void 0 && e.tagName !== "svg", s = () => {
			vm.get(e)?.check();
			let { latestValues: c } = t;
			if (c.transform) return;
			let { transformTemplate: l } = t.getProps(), u = im(c, l ? {} : Sv, l, i), d = u === "none" && a.transform && a.transform !== "none" && n.some(r);
			a.transform = d ? "translateX(0px)" : u, d && t.schedule?.(s), o && (a.transformOrigin ||= "50% 50%", a.transformBox ||= c.transformBox || t.getProps().style?.transformBox || "fill-box");
		};
		return Object.assign(s, { keys: n });
	}), { keys: i } = r;
	return n && !i.includes(n) && i.splice(0, i.length, ...Qp.filter((e) => e === n || i.includes(e))), r;
}, wv = (e, t, n) => $p.has(n) ? Cv(e, t, n) : n.startsWith("origin") ? bv(t, "origin", () => () => {
	e.style.transformOrigin = `${xv(t, "originX") ?? "50%"} ${xv(t, "originY") ?? "50%"} ${xv(t, "originZ") ?? 0}`;
}) : Tv(e, t, n), Tv = (e, t, n) => {
	let r = sm.has(n);
	return () => {
		if (!r) {
			let r = t.values?.get(n);
			r?.isAnimating() && ym.mark?.(e, r);
		}
		Pd(e, n, xv(t, n));
	};
}, Ev = (e, t, n, r) => t.set(n, r, wv(e, t, n)), iee = (e) => sv(e) || cv(e), Dv = (e, t) => {
	if ($p.has(t)) return bg(e, t);
	let n = getComputedStyle(e), r = Nd(t) ? n.getPropertyValue(t) : n[t];
	return typeof r == "string" && r.trim() || 0;
}, Ov = /*@__PURE__*/ yv(Ev, { nodes: ov });
// node_modules/motion-dom/dist/es/render/dom/utils/camel-to-dash.mjs
function kv(e) {
	return e.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
// node_modules/motion-dom/dist/es/render/svg/utils/build-attrs.mjs
var aee = [
	"transform",
	"opacity",
	"clipPath",
	"filter",
	"offsetDistance",
	"offsetPath",
	"offsetRotate",
	"offsetAnchor"
];
// node_modules/motion-dom/dist/es/effects/attr/index.mjs
function oee(e, t) {
	if (!(t in e)) return !1;
	let n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
	return n && typeof n.set == "function";
}
var Av = (e, { latestValues: t }, n, r = n) => {
	let i = oee(e, r);
	!i && (r.startsWith("data") || r.startsWith("aria")) && (r = kv(r));
	let a = Zp[n] || Zp[r];
	return i ? () => {
		e[r] = Jp(t[n], Zp[n]);
	} : () => {
		let i = Jp(t[n], a);
		i == null ? e.removeAttribute(r) : e.setAttribute(r, String(i));
	};
}, jv = (e) => $p.has(e) || e.startsWith("origin") || Nd(e), Mv = (e, t, n) => {
	let { latestValues: r } = t;
	return n.startsWith("path") && !$p.has(n) ? n === "pathOffset" ? () => {
		e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dashoffset", `${-r.pathOffset}`);
	} : bv(t, "dash", () => () => {
		let { pathLength: t = 1, pathSpacing: n } = r;
		e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dasharray", `${t} ${n ?? 1 - Number(t)}`);
	}) : n.startsWith("attr") ? Av(e, t, n, Iv(n)) : n === "d" ? () => {
		let t = r.d?.replace(/path\(|["')]/g, "");
		t === void 0 ? e.removeAttribute(n) : e.setAttribute(n, t);
	} : (jv(n) || n in e.style && (n !== "offset" || e.tagName !== "stop") ? wv : Av)(e, t, n);
}, Nv = (e, t, n, r) => t.set(n, r, Mv(e, t, n)), Pv = (e, t) => $p.has(t) ? Zp[t]?.default || 0 : Nd(t) || aee.includes(t) ? Dv(e, t) || e.getAttribute(kv(t)) || 0 : (t = Iv(t), e.getAttribute(kv(t)) ?? e.getAttribute(t) ?? void 0), Fv = /*@__PURE__*/ yv(Nv, { nodes: ov });
function Iv(e) {
	return e.replace(/^attr([A-Z])/, (e, t) => t.toLowerCase());
}
// node_modules/motion-dom/dist/es/projection/geometry/conversion.mjs
function Lv({ top: e, left: t, right: n, bottom: r }) {
	return {
		x: {
			min: t,
			max: n
		},
		y: {
			min: e,
			max: r
		}
	};
}
function Rv(e, t) {
	if (!t) return e;
	let n = t({
		x: e.left,
		y: e.top
	}), r = t({
		x: e.right,
		y: e.bottom
	});
	return {
		top: n.y,
		left: n.x,
		bottom: r.y,
		right: r.x
	};
}
// node_modules/motion-dom/dist/es/projection/utils/measure-viewport-box.mjs
function zv(e, t) {
	return Lv(Rv(e.getBoundingClientRect(), t));
}
var Bv = (Object.assign(Ov, {
	test: iee,
	read: Dv
}), Object.assign(Fv, {
	test: cv,
	read: Pv
}), [Ov, Fv]);
function Vv() {
	return zv(this.current);
}
function Hv(e) {
	let t = Bv[+!!cv(e)], n = ov.get(e) || t.node(e);
	return n.KeyframeResolver || (n.KeyframeResolver = X_, n.measureViewportBox = Vv, n.read ||= t.read), n;
}
function Uv(e, t, n, r = Hv(e), i) {
	return lv.current?.track(e), nv((e) => r.getValue(e, null), t, n, r, i);
}
// node_modules/motion-dom/dist/es/effects/prop/index.mjs
var Wv = /*@__PURE__*/ yv((e, t, n, r) => t.set(n, r, (t = r.get()) => {
	e[n] = t;
}), {
	test: (e) => $u(e),
	read: (e, t) => {
		let n = e[t];
		return typeof n == "string" || typeof n == "number" ? n : void 0;
	},
	sync: !0
}), Gv = { current: null }, Kv = typeof window < "u";
function qv() {
	if (Kv) {
		if (window.matchMedia) {
			let e = window.matchMedia("(prefers-reduced-motion)"), t = () => Gv.current = e.matches;
			e.addEventListener("change", t), t();
		} else Gv.current = !1;
	}
}
// node_modules/motion-dom/dist/es/gestures/utils/is-primary-pointer.mjs
var Jv = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Yv = {
	x: !1,
	y: !1
};
function Xv() {
	return Yv.x || Yv.y;
}
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function Zv(e, t) {
	let n = fv(e), r = new AbortController();
	return [
		n,
		{
			passive: !0,
			...t,
			signal: r.signal
		},
		uv(() => r.abort())
	];
}
// node_modules/motion-dom/dist/es/gestures/utils/is-node-or-child.mjs
var Qv = (e, t) => t ? e === t || Qv(e, t.parentElement) : !1, $v = /* @__PURE__ */ new Set([
	"BUTTON",
	"INPUT",
	"SELECT",
	"TEXTAREA",
	"A"
]);
function ey(e) {
	return $v.has(e.tagName) || e.isContentEditable === !0;
}
// node_modules/motion-dom/dist/es/gestures/press/utils/state.mjs
var ty = /* @__PURE__ */ new WeakSet();
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
function ny(e) {
	return (t) => {
		t.key === "Enter" && e(t);
	};
}
function ry(e, t) {
	e.dispatchEvent(new PointerEvent("pointer" + t, {
		isPrimary: !0,
		bubbles: !0
	}));
}
var iy = (e, t) => {
	let n = !1, r = ny(() => {
		n || ty.has(e) || (n = !0, ry(e, "down"));
	}), i = ny(() => {
		n && (n = !1, ry(e, "up"));
	});
	e.addEventListener("keydown", r, t), e.addEventListener("keyup", i, t), e.addEventListener("blur", () => {
		e.removeEventListener("keydown", r), e.removeEventListener("keyup", i), n && ry(e, "cancel");
	}, {
		...t,
		once: !0
	});
};
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
function ay(e) {
	return Jv(e) && !Xv();
}
var oy = /* @__PURE__ */ new WeakSet(), sy = 100, cy = 8, ly = (e, t, n) => Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > n, uy = (e) => e.preventDefault();
function dy(e, t, n = {}) {
	t = dv(t);
	let [r, i, a] = Zv(e, n), o = /* @__PURE__ */ new WeakMap(), s = (e) => {
		let r = e.currentTarget;
		if (!ay(e) || oy.has(e)) return;
		n.stopPropagation && oy.add(e);
		let { count: a = 1, countTimeout: s = .3, hold: c = 0, repeat: l } = n, u = Z.now(), d = /* @__PURE__ */ od(c), f = /* @__PURE__ */ od(s), p = o.get(r);
		p?.expire(ly(p.event, e, sy)) ? p = void 0 : p && (xf(p.expire), o.delete(r));
		let m = p ? p.count + 1 : 1, h = m >= a, g = h && (c || l), _ = !c, v = 0, y;
		if (ty.add(r), p) y = p.handlers;
		else {
			let n = t(r, e);
			y = typeof n == "function" ? { onComplete: n } : n || {};
		}
		h && _ && y.onActive?.();
		let b = /* @__PURE__ */ od(l), x = d || b, S = u + x, C = !0, w = () => {
			if (i.signal.aborted) return xf(w);
			let e = Math.min(1 - (S - Z.now()) / x, 1);
			C && e < 1 && (e = 0), C = !1, y.onHold?.(e), e < 1 || (_ ? y.onRepeat?.(++v) : (_ = !0, y.onActive?.()), l ? (C = !0, S += x = b) : xf(w));
		}, T = {
			...i,
			capture: !0
		}, E = (t, n) => {
			if (Jv(t)) {
				if (window.removeEventListener("pointerup", D, T), window.removeEventListener("pointercancel", ee, T), window.removeEventListener("pointermove", te, T), r.removeEventListener("contextmenu", uy), xf(w), ty.delete(r), Xv() && (n = !1), n && !h) {
					let n = Z.now(), a = (e) => {
						let s = i.signal.aborted;
						if (s || e === !0 || Z.now() - n > f) return xf(a), o.delete(r), s || y.onComplete?.(t, { success: !1 }), !0;
					};
					o.set(r, {
						count: m,
						event: e,
						handlers: y,
						expire: a
					}), bf.update(a, !0);
				} else y.onComplete?.(t, { success: n && _ });
			}
		}, D = (e) => {
			E(e, r === window || r === document || n.useGlobalTarget || Qv(r, e.target));
		}, ee = (e) => {
			E(e, !1);
		}, te = (t) => {
			Jv(t) && ((l || !_) && ly(e, t, cy) || a > 1 && Xv()) && ee(t);
		};
		window.addEventListener("pointerup", D, T), window.addEventListener("pointercancel", ee, T), (g || a > 1) && window.addEventListener("pointermove", te, T), g && (bf.update(w, !0), r.addEventListener("contextmenu", uy, {
			...i,
			passive: !1
		}));
	};
	return r.forEach((e) => {
		(n.useGlobalTarget ? window : e).addEventListener("pointerdown", s, i), sv(e) && (e.addEventListener("focus", () => iy(e, i), i), !ey(e) && !e.hasAttribute("tabindex") && (e.tabIndex = 0));
	}), a;
}
// node_modules/motion-dom/dist/es/animation/animate/single-value.mjs
function fy(e, t, n) {
	a_();
	let r = H_(e) ? e : f_(e);
	return r.run(L_("", r, t, n)), r.animation;
}
// node_modules/framer-motion/dist/es/animation/utils/is-dom-keyframes.mjs
function py(e) {
	return typeof e == "object" && !Array.isArray(e);
}
// node_modules/framer-motion/dist/es/animation/animate/resolve-subjects.mjs
function my(e, t, n, r) {
	return e == null ? [] : typeof e == "string" && py(t) ? fv(e, n, r) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((e) => e != null) : [e];
}
// node_modules/framer-motion/dist/es/animation/sequence/utils/calc-repeat-duration.mjs
function hy(e, t, n) {
	return e * (t + 1) + n * t;
}
// node_modules/framer-motion/dist/es/animation/sequence/utils/calc-time.mjs
function gy(e, t) {
	if (t.has(e)) return t.get(e);
	let [, n, r] = e.match(/^(.+?)([+-][\d.]+)$/) || [];
	return t.has(n) ? Math.max(0, t.get(n) + parseFloat(r)) : void 0;
}
function _y(e, t, n, r) {
	return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : gy(t, r) ?? e;
}
// node_modules/framer-motion/dist/es/animation/sequence/utils/edit.mjs
function vy(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i.at > t && i.at < n && (Yu(e, i), r--);
	}
}
function yy(e, t, n, r, i, a) {
	let o = by.get(e);
	if (o === void 0) {
		o = -Infinity;
		for (let { at: t } of e) t > o && (o = t);
	}
	o > i && vy(e, i, a);
	for (let s = 0; s < t.length; s++) {
		let c = gp(i, a, r[s]);
		c > o && (o = c), e.push({
			value: t[s],
			at: c,
			easing: /* @__PURE__ */ Td(n, s)
		});
	}
	by.set(e, o);
}
var by = /* @__PURE__ */ new WeakMap();
// node_modules/framer-motion/dist/es/animation/sequence/utils/normalize-times.mjs
function xy(e, t, n = 0) {
	let r = t + 1 + t * n;
	for (let t = 0; t < e.length; t++) e[t] = e[t] / r;
}
// node_modules/framer-motion/dist/es/animation/sequence/utils/sort.mjs
function Sy(e, t) {
	return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
// node_modules/framer-motion/dist/es/animation/sequence/create.mjs
var Cy = "easeInOut", wy = 20;
function Ty(e, { defaultTransition: t = {}, ...n } = {}, r, i, a) {
	let o = t.duration || .3, s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = {}, u = /* @__PURE__ */ new Map(), d = 0, f = 0, p = 0, m = (e, n) => {
		let a = n, s = (e) => typeof e == "number" ? n + e : _y(f, e, d, u);
		for (let n = 0; n < e.length; n++) {
			let h = e[n];
			if (typeof h == "string") {
				u.set(h, f);
				continue;
			}
			if (!Array.isArray(h)) {
				let e = h.at === void 0 ? f : s(h.at);
				"sequence" in h ? (d = f = e, f = m(h.sequence, e), d = e, a = Math.max(a, f)) : u.set(h.name, e);
				continue;
			}
			let [g, _, v = {}] = h;
			v.at !== void 0 && (f = s(v.at));
			let y = 0, b = (e, n, r, a = 0, s = 0) => {
				let c = Oy(e), { delay: l = 0, times: u = Fp(c), type: d = t.type || "keyframes", repeat: m, repeatType: h, repeatDelay: g = 0, ..._ } = n, { ease: v = t.ease || "easeOut", duration: b } = n;
				r.mixer ||= n.mixer;
				let x = typeof l == "function" ? l(a, s) : l, S = c.length, C = s_(d) ? d : i?.[d || "keyframes"];
				if (S <= 2 && C) {
					let e = 100;
					if (S === 2 && jy(c)) {
						let t = c[1] - c[0];
						e = Math.abs(t);
					}
					let n = {
						...t,
						..._
					};
					b !== void 0 && (n.duration = /* @__PURE__ */ od(b));
					let r = Vd(n, e, C);
					v = r.ease, b = r.duration;
				}
				b ??= o;
				let w = f + x;
				u.length === 1 && u[0] === 0 && (u[1] = 1);
				let T = u.length - c.length;
				if (T > 0 && Z_(u, T), c.length === 1 && c.unshift(null), m && m < wy) {
					let e = b > 0 ? g / b : 0;
					b = hy(b, m, g);
					let t = [...c], n = [...u];
					v = Array.isArray(v) ? [...v] : [v];
					let r = [...v], i = h === "reverse" || h === "mirror", a = t, o = r;
					i && (a = [...t].reverse(), h === "reverse" && (o = [...r].reverse().map((e) => typeof e == "function" ? /* @__PURE__ */ pd(e) : e)));
					for (let s = 0; s < m; s++) {
						let l = i && s % 2 == 0, d = l ? a : t, f = l ? o : r, p = (s + 1) * (1 + e);
						e > 0 && (c.push(c[c.length - 1]), u.push(p), v.push("linear")), c.push(...d);
						for (let e = 0; e < d.length; e++) u.push(n[e] + p), v.push(e === 0 ? "linear" : /* @__PURE__ */ Td(f, e - 1));
					}
					xy(u, m, e);
				}
				let E = w + b;
				yy(r, c, v, u, w, E), y = Math.max(x + b, y), p = Math.max(E, p);
			};
			if (H_(g)) {
				let e = Ey(g, c);
				b(_, v, Dy("default", e));
			} else {
				let e = my(g, _, r, l), t = e.length;
				for (let n = 0; n < t; n++) {
					_ = _, v = v;
					let r = e[n], i = Ey(r, c);
					for (let e in _) b(_[e], ky(v, e), Dy(e, i), n, t);
				}
			}
			d = f, f += y, a = Math.max(a, f);
		}
		return a;
	};
	m(e, 0), a && (a.duration = p, a.labels = u);
	let { type: h, ...g } = t;
	return c.forEach((e, r) => {
		for (let i in e) {
			let a = e[i];
			a.sort(Sy);
			let o = [], c = [], l = [];
			for (let e = 0; e < a.length; e++) {
				let { at: t, value: n, easing: r } = a[e];
				o.push(n), c.push(/* @__PURE__ */ id(0, p, t)), l.push(r || "easeOut");
			}
			c[0] !== 0 && (c.unshift(0), o.unshift(o[0]), l.unshift(Cy)), c[c.length - 1] !== 1 && (c.push(1), o.push(null)), s.has(r) || s.set(r, {
				keyframes: {},
				transition: {}
			});
			let u = s.get(r);
			u.keyframes[i] = o, u.transition[i] = {
				...g,
				duration: p,
				ease: l,
				times: c,
				mixer: a.mixer || t.mixer,
				...n
			};
		}
	}), s;
}
function Ey(e, t) {
	return !t.has(e) && t.set(e, {}), t.get(e);
}
function Dy(e, t) {
	return t[e] || (t[e] = []), t[e];
}
function Oy(e) {
	return Array.isArray(e) ? e : [e];
}
function ky(e, t) {
	return e && e[t] ? {
		...e,
		...e[t]
	} : { ...e };
}
var Ay = (e) => typeof e == "number", jy = (e) => e.every(Ay);
// node_modules/framer-motion/dist/es/animation/animate/subject.mjs
function My(e, t) {
	return H_(e) || typeof e == "number" || typeof e == "string" && !py(t);
}
function Ny(e, t, n, r, i) {
	let a = [];
	if (My(e, t)) a.push(fy(e, py(t) && t.default || t, n && (n.default || n)));
	else {
		if (e == null) return a;
		let o = my(e, t, r), s = o.length, c = i || {};
		for (let e = 0; e < s; e++) {
			let r = o[e], i = typeof n?.delay == "function" ? {
				...n,
				delay: n.delay(e, s)
			} : n;
			r instanceof Element ? a.push(...Uv(r, t, i, void 0, c)) : a.push(...iv(tv(r) ?? Wv, r, t, i, void 0, c));
		}
		i || c.animation?.start();
	}
	return a;
}
// node_modules/framer-motion/dist/es/animation/animate/sequence.mjs
function Py(e, t, n, r) {
	let i = [], a = Ty(e.map((e) => {
		if (Array.isArray(e) && typeof e[0] == "function") {
			let t = e[0], n = f_(0);
			return n.on("change", t), e.length === 1 ? [n, [0, 1]] : e.length === 2 ? [
				n,
				[0, 1],
				e[1]
			] : [
				n,
				e[1],
				e[2]
			];
		}
		return e;
	}), t, n, { spring: pf }, r), o = t?.reduceMotion ?? t?.defaultTransition?.reduceMotion, s = {};
	return a.forEach(({ keyframes: e, transition: t }, n) => {
		i.push(...Ny(n, e, {
			...t,
			reduceMotion: o
		}, void 0, s));
	}), s.animation?.start(), i;
}
// node_modules/framer-motion/dist/es/animation/timeline/index.mjs
var Fy = 0;
function Iy({ repeat: e = 0, repeatDelay: t = 0, repeatType: n = "loop", delay: r = 0 }, i, a, o) {
	let s = i + t, c = o === void 0;
	if (c) {
		let t = Math.max(0, a - r);
		o = s && t > 0 ? Math.min(e, Math.ceil(t / s - 1e-9) - 1) : 0, a = Math.min(t - o * s, i);
	}
	return n !== "loop" && o % 2 && (a = i - a), [o, c ? a : r + o * s + a];
}
function Ly(e, t) {
	let n = [...e], r = typeof n[0] == "function" ? Math.max(1, n.length - 1) : 2;
	return n[r] = {
		...n[r],
		at: t
	}, n;
}
var Ry = (e, t) => t === void 0 ? e : {
	name: e,
	at: t
};
function zy(e) {
	e.pause(), e.time = 0, e.stop();
}
var By = class e {
	constructor(e = [], t = {}, n) {
		this.options = t, this.entries = [], this.repeatIndex = 0, this.prevTime = 0, this.markers = [], this.labels = /* @__PURE__ */ new Map(), this.totalDuration = 0, this.isDirty = !1, this.isDone = !1, this.isRebuilding = !1, this.playbackSpeed = 1, this.motionScope = lv.current, this.isKilled = !1, this.isWrapped = !1, this.stop = () => {
			this.flush(), this.group?.stop();
		}, a_(), this.isPaused = t.autoplay === !1, this.newFinished(), e.forEach((e) => this.add(e)), n ? (this.isDirty = !1, this.isWrapped = !0, this.group = new qu(n), this.watch()) : (this.invalidate(), this.flush());
	}
	add(t, n) {
		return t instanceof e && t.adopt(this), this.push({
			item: t,
			at: n
		});
	}
	call(e, t) {
		return this.push({
			item: e,
			at: t,
			marker: {
				name: "_m" + Fy++,
				time: 0,
				callback: e
			}
		});
	}
	addPause(e, t) {
		return this.push({
			item: t || {},
			at: e,
			marker: {
				name: "_m" + Fy++,
				time: 0,
				callback: t,
				pause: !0
			}
		});
	}
	move(e, t) {
		return this.entries.forEach((n) => {
			n.item === e && (n.at = t);
		}), this.invalidate();
	}
	remove(t) {
		return t instanceof e && (t.parent = void 0), this.entries = this.entries.filter((e) => e.item !== t), this.invalidate();
	}
	clear() {
		return this.entries = [], this.invalidate();
	}
	getLabelTime(e) {
		return this.flush(), this.labels.get(e);
	}
	seek(e) {
		return this.time = this.resolve(e), this;
	}
	playTo(e) {
		let t = this.resolve(e), n = this.iterationDuration, r = this.time, [i] = Iy(this.options, n, r), a = Iy(this.options, n, t, i)[1], o = Math.abs(this.speed);
		return this.speed = a < r ? -o : o, this.stopAt = t, this.clock || this.invalidate(), this.play(), this;
	}
	reverse() {
		return this.speed = -this.speed, this.play(), this;
	}
	get progress() {
		return this.duration ? this.time / this.duration : 0;
	}
	set progress(e) {
		this.time = e * this.duration;
	}
	get time() {
		return this.active()?.time ?? 0;
	}
	set time(e) {
		this.flush(), this.prevTime = e, this.group && (this.group.time = e), this.repeatIndex = this.currentRepeat();
	}
	get speed() {
		return this.playbackSpeed;
	}
	set speed(e) {
		this.playbackSpeed = e, this.group && (this.group.speed = e);
	}
	get duration() {
		return this.flush(), this.isWrapped ? this.group.duration : this.totalDuration;
	}
	get iterationDuration() {
		return this.flush(), this.isWrapped ? this.group.iterationDuration : this.totalDuration;
	}
	get state() {
		return this.active()?.state ?? "idle";
	}
	get startTime() {
		return this.active()?.startTime ?? null;
	}
	play() {
		this.flush(), this.isPaused = !1, this.group?.play(), this.isDone && (this.newFinished(), this.watch());
	}
	pause() {
		this.flush(), this.isPaused = !0, this.group?.pause();
	}
	cancel() {
		this.flush(), this.group?.cancel();
	}
	complete() {
		this.flush(), this.group?.complete();
	}
	attachTimeline(e) {
		return Zg(), this.flush(), this.scrollTimeline = e, this.detachScroll = this.group?.attachTimeline(e), () => {
			this.scrollTimeline = void 0, this.detachScroll?.();
		};
	}
	then(e, t) {
		return this.finished.then(e, t);
	}
	active() {
		return this.flush(), this.group?.animations.length ? this.group : void 0;
	}
	push(e) {
		return this.entries.push(e), this.invalidate();
	}
	invalidate() {
		return this.parent ? this.parent.invalidate() : this.isDirty || (this.isDirty = !0, queueMicrotask(() => this.flush())), this;
	}
	flush() {
		this.isDirty && !this.parent && !this.isKilled && this.build();
	}
	adopt(e) {
		this.group &&= (zy(this.group), void 0), this.isDirty = !1, this.parent = e;
	}
	build() {
		let e = this.isWrapped ? this.group.iterationDuration : this.totalDuration;
		this.isDirty = !1, this.isWrapped = !1;
		let t = this.group, n = 0;
		t && (this.isRebuilding = !0, this.scrollTimeline ? (this.detachScroll?.(), t.cancel()) : (n = t.animations.length ? t.time : 0, zy(t)), this.isRebuilding = !1);
		let { defaultTransition: r, onComplete: i, onUpdate: a, onRepeat: o, onReverseComplete: s, autoplay: c, scope: l, ...u } = this.options, d = {};
		l?.reduceMotion !== void 0 && (d.reduceMotion = l.reduceMotion), l?.skipAnimations !== void 0 && (d.skipAnimations = l.skipAnimations), Object.assign(d, u);
		let f = /* @__PURE__ */ new Map(), p = {}, m = lv.current;
		lv.current = this.motionScope;
		let h;
		try {
			h = Py(this.toSequence(f), {
				defaultTransition: r,
				...d
			}, l, p);
		} finally {
			lv.current = m;
		}
		let g = p.labels, _ = d.duration ?? p.duration, v = p.duration ? _ / p.duration : 1;
		if (g.forEach((e, t) => g.set(t, e * v)), this.markers = [], f.forEach((e, t) => {
			e.time = g.get(t), g.delete(t), _ = Math.max(_, e.time), this.markers.push(e);
		}), this.markers.sort((e, t) => e.time - t.time), this.labels = g, this.totalDuration = _, this.clock = this.clockAnimation = void 0, this.markers.length || this.stopAt !== void 0 || a || o) {
			let e = this.clock = f_(0);
			e.on("change", (t) => e === this.clock && this.onClock(t)), h.unshift(this.clockAnimation = fy(e, [0, _], {
				...d,
				duration: _,
				ease: "linear"
			}));
		}
		let y = this.group = new qu(h), { delay: b = 0, repeat: x = 0, repeatDelay: S = 0 } = this.options, [C, w] = Iy(this.options, e, n);
		n > b && (n = Iy(this.options, _, Math.min(w, _), C)[1]), this.isDone && n < b + (x + 1) * (_ + S) - S && this.newFinished(), this.scrollTimeline ? this.detachScroll = y.attachTimeline(this.scrollTimeline) : (y.speed = this.playbackSpeed, this.isPaused && y.pause(), n && (y.time = n)), this.repeatIndex = this.currentRepeat(), this.prevTime = n || -1, this.watch();
	}
	toSequence(t) {
		return this.entries.map(({ item: n, at: r, marker: i }) => i ? (t.set(i.name, i), Ry(i.name, r)) : n instanceof e ? {
			sequence: n.toSequence(t),
			at: r
		} : typeof n == "string" ? Ry(n, r) : r === void 0 ? n : Array.isArray(n) ? Ly(n, r) : {
			...n,
			at: r
		});
	}
	resolve(e) {
		return this.flush(), typeof e == "number" ? e : gy(e, this.labels) ?? this.time;
	}
	currentRepeat() {
		return Iy(this.options, this.totalDuration, this.clockAnimation?.time ?? 0)[0];
	}
	onClock(e) {
		let t = this.prevTime;
		if (this.prevTime = e, this.isRebuilding) return;
		let { onUpdate: n, onRepeat: r, repeatType: i = "loop" } = this.options;
		n?.(e);
		let a = this.currentRepeat(), o = a > this.repeatIndex ? 1 : -1;
		for (; a !== this.repeatIndex;) {
			let e = this.speed > 0 == (i === "loop" || !(this.repeatIndex % 2)), n = e ? this.totalDuration : 0;
			if (this.cross(t, n)) return;
			this.repeatIndex += o, r?.(), t = i === "loop" ? e ? -1 : Infinity : n;
		}
		this.cross(t, e);
	}
	cross(e, t) {
		if (e === t) return;
		let n = t > e, r = (r) => n ? r > e && r <= t : r < e && r >= t, i = n ? this.markers : [...this.markers].reverse();
		for (let e of i) if (r(e.time) && (e.callback?.(n ? 1 : -1), e.pause)) return this.pauseAt(e.time);
		if (this.stopAt !== void 0 && r(this.stopAt)) return this.pauseAt(this.stopAt), this.stopAt = void 0, !0;
	}
	pauseAt(e) {
		return this.pause(), this.time = Iy(this.options, this.totalDuration, e, this.repeatIndex)[1], !0;
	}
	watch() {
		let e = this.group;
		e.finished.then(() => {
			if (e !== this.group || this.isDone) return;
			this.isDone = !0;
			let { onComplete: t, onReverseComplete: n } = this.options, r = this.speed < 0 && n || t, i = this.resolveFinished;
			r?.(), i();
		});
	}
	newFinished() {
		this.isDone = !1, this.finished = new Promise((e) => {
			this.resolveFinished = e;
		});
		let { scope: e } = this.options, t = this.motionScope?.add(() => {
			this.isKilled = !0, this.stop();
		});
		e?.animations.push(this), this.finished.then(() => {
			t?.(), e && Yu(e.animations, this);
		});
	}
};
// node_modules/framer-motion/dist/es/animation/animate/index.mjs
function Vy(e) {
	return Array.isArray(e) && e.some((e) => Array.isArray(e) || e?.sequence);
}
function Hy(e = {}) {
	let { scope: t, reduceMotion: n, skipAnimations: r } = e;
	function i(e, i, a) {
		let o = lv.current?.transition, s = {};
		n !== void 0 && (s.reduceMotion = n), r !== void 0 && (s.skipAnimations = r);
		let c;
		if (Vy(e)) {
			let r = {
				...s,
				...i,
				scope: t
			};
			o && (r.defaultTransition = {
				...o,
				...r.defaultTransition
			}), r.reduceMotion = i?.reduceMotion ?? r.defaultTransition?.reduceMotion ?? n, c = new By(e, r);
		} else {
			let { onComplete: n, ...r } = a || {}, l = {
				...s,
				...o,
				...r
			}, { onUpdate: u } = r;
			c = new By([typeof e == "number" || typeof e == "string" && (typeof i == "string" || Array.isArray(i)) ? [
				u || (() => {}),
				Array.isArray(i) ? i : [e, i],
				{
					...l,
					onUpdate: void 0
				}
			] : [
				e,
				i,
				l
			]], {
				...s,
				onComplete: n,
				scope: t
			}, Ny(e, i, l, t));
		}
		return c;
	}
	return i;
}
var Uy = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Hy(), {
	addEffect: $_,
	removeEffect: ev
}), Wy = [
	.23,
	1,
	.32,
	1
], Gy = !1;
function Ky() {
	return typeof window > "u" || (Gy ||= (qv(), !0), !!(Gv.current || typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches));
}
function qy(e, t = () => !0) {
	if (typeof window > "u") return () => {};
	let n, r = dy(e, (e) => {
		if (!t() || Ky()) return;
		let r = performance.now();
		return n?.stop(), n = Uy(e, { scale: .94 }, {
			duration: .08,
			ease: Wy
		}), () => {
			let t = performance.now() - r;
			n?.stop(), n = t < 85 ? Uy(e, { scale: [.95, 1] }, {
				type: "spring",
				duration: .28,
				bounce: .25
			}) : Uy(e, { scale: 1 }, {
				type: "spring",
				duration: .26,
				bounce: .2
			});
		};
	});
	return () => {
		n?.stop(), r();
	};
}
function Jy() {
	let e;
	return Xr(() => {
		if (!e || typeof window > "u") return;
		let t = !1, n, r = requestAnimationFrame(() => {
			!t && e && (n = Ky() ? Uy(e, { opacity: [0, 1] }, {
				duration: .1,
				ease: Wy
			}) : Uy(e, {
				opacity: [0, 1],
				scale: [.8, 1]
			}, {
				type: "spring",
				duration: .26,
				bounce: .25
			}));
		});
		return () => {
			t = !0, cancelAnimationFrame(r), n?.stop();
		};
	}), (t) => {
		e = t;
	};
}
function Yy(e, t, n, r) {
	if (typeof window > "u") return () => {};
	let i, a, o = 0;
	e.open && r instanceof SVGElement && (r.style.transform = "rotate(180deg)");
	let s = (e) => {
		i?.stop(), i = Uy(r, { rotate: e ? 180 : 0 }, Ky() ? { duration: 0 } : {
			type: "spring",
			duration: .28,
			bounce: .2
		});
	}, c = () => {
		n.style.height = "", n.style.opacity = "", n.style.transform = "", n.style.willChange = "", n.style.contain = "";
	}, l = (t) => {
		if (!Ky()) {
			if (e.open) {
				t.preventDefault();
				let r = ++o;
				a?.stop(), s(!1);
				let i = n.getBoundingClientRect().height || n.scrollHeight;
				n.style.willChange = "height, opacity", n.style.contain = "layout style", n.style.height = `${i}px`, a = Uy(n, {
					height: "0px",
					opacity: 0
				}, {
					duration: .18,
					ease: Wy
				}), a.finished.then(() => {
					r === o && (e.open = !1, c());
				});
			} else o++;
		}
	}, u = () => {
		if (o++, s(e.open), a?.stop(), !e.open || Ky()) {
			c();
			return;
		}
		let t = n.scrollHeight;
		n.style.willChange = "height, opacity", n.style.contain = "layout style", a = Uy(n, {
			height: ["0px", `${t}px`],
			opacity: [0, 1]
		}, {
			duration: .22,
			ease: Wy
		}), a.finished.then(() => {
			e.open && c();
		});
	}, d = qy(r);
	return t.addEventListener("click", l), e.addEventListener("toggle", u), () => {
		o++, t.removeEventListener("click", l), e.removeEventListener("toggle", u), i?.stop(), a?.stop(), d();
	};
}
function Xy(e, t) {
	let n = Ky();
	return Uy(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: n ? .08 : t ? .2 : .16,
		ease: Wy
	});
}
function Zy(e, t) {
	if (Ky()) return Uy(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: .1,
		ease: Wy
	});
	e instanceof HTMLElement && (e.style.willChange = "transform, opacity");
	let n = t ? Uy(e, {
		opacity: [0, 1],
		scale: [.97, 1],
		y: [6, 0]
	}, {
		type: "spring",
		duration: .24,
		bounce: .1
	}) : Uy(e, {
		opacity: [1, 0],
		scale: [1, .97],
		y: [0, 4]
	}, {
		duration: .14,
		ease: Wy
	});
	return n.finished.then(() => {
		e instanceof HTMLElement && (e.style.willChange = "");
	}), n;
}
// src/components/_icons/chevronDown.tsx
var Qy = /* @__PURE__ */ H("<svg><path d=\"m6 9 6 6 6-6\">"), $y = (e) => {
	let t = I(e, "size", "color", "strokeWidth");
	var n = Qy();
	return wc(n, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return e.size ?? 24;
		},
		get height() {
			return e.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return e.color ?? "currentColor";
		},
		get "stroke-width"() {
			return e.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, t], !0), n;
}, eb = bs(), tb = /* @__PURE__ */ H("<div>"), nb = /* @__PURE__ */ H("<details class=\"group overflow-hidden rounded-md border border-border bg-bg-surface text-text-primary transition-[border-color,background-color] duration-[160ms] ease-[var(--ease-out)] open:border-border-strong\"><summary class=\"flex items-center justify-between gap-2 cursor-pointer px-3 py-2.5 text-[13px] font-medium select-none list-none hover:bg-bg-surface-2/70 transition-colors duration-[150ms]\"><span></span></summary><div class=overflow-hidden><div class=\"border-t border-border-subtle px-3 pb-3 pt-2 text-xs leading-relaxed text-text-secondary\">"), rb = (e) => z(eb, {
	get value() {
		return { group: e.group };
	},
	get children() {
		var t = tb();
		return K(t, () => e.children), B(() => G(X("space-y-2", e.class)), (e, n) => {
			W(t, e, n);
		}), t;
	}
});
function ib(e) {
	let t = xs(eb), n, r, i, a;
	Xr(() => {
		if (n && r && i && a) return Yy(n, r, i, a);
	});
	var o = nb(), s = o.firstChild, c = s.firstChild, l = s.nextSibling, u = l.firstChild;
	return Nc(() => (e) => n = e, o), Nc(() => (e) => r = e, s), K(c, () => e.title), K(s, z($y, {
		ref: (e) => a = e,
		size: 14,
		class: "shrink-0 text-text-tertiary transition-colors group-open:text-text-primary"
	}), null), Nc(() => (e) => i = e, l), K(u, () => e.children), B(() => ({
		e: t?.group,
		t: e.open
	}), ({ e, t }, n) => {
		e !== n?.e && U(o, "name", e), t !== n?.t && U(o, "open", t);
	}), o;
}
// src/components/_common/spinner/index.tsx
var ab = /* @__PURE__ */ H("<svg><circle class=opacity-25 cx=12 cy=12 r=10 stroke=currentColor></circle><path class=opacity-75 fill=currentColor d=\"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z\">");
function ob(e) {
	let t = I(e, "size", "class", "color", "strokeWidth");
	var n = ab(), r = n.firstChild;
	return wc(n, [{
		get class() {
			return `animate-spin ${e.class ?? "text-text-tertiary"}`;
		},
		get width() {
			return e.size ?? 13;
		},
		get height() {
			return e.size ?? 13;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get style() {
			return { color: e.color };
		}
	}, t], !0), B(() => e.strokeWidth ?? 3, (e) => {
		U(r, "stroke-width", e);
	}), n;
}
// src/components/_common/button/index.tsx
var sb = {
	default: "bg-bg-surface-2 hover:bg-bg-surface-3 text-text-primary border border-border hover:border-border-strong rounded-md font-medium",
	primary: "bg-primary-600 hover:bg-primary-500 text-white border border-primary-700/40 rounded-md font-medium",
	secondary: "bg-bg-surface-2 hover:bg-bg-surface-3 text-text-primary border border-border hover:border-border-strong rounded-md font-medium",
	success: "bg-success-subtle-bg hover:brightness-110 text-success-subtle-text border border-success-subtle-border rounded-md font-medium",
	warning: "bg-warning-subtle-bg hover:brightness-110 text-warning-subtle-text border border-warning-subtle-border rounded-md font-medium",
	info: "bg-info-subtle-bg hover:brightness-110 text-info-subtle-text border border-info-subtle-border rounded-md font-medium",
	danger: "bg-danger-subtle-bg hover:brightness-110 text-danger-subtle-text border border-danger-subtle-border rounded-md font-medium",
	ghost: "rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary font-medium",
	unstyled: ""
}, cb = {
	sm: "px-3 py-1.5 text-xs gap-1.5",
	md: "px-4 py-2 text-sm gap-2",
	icon: "p-1.5 gap-1 rounded-md",
	none: ""
}, lb = (e) => {
	let t, n = I(e, "as", "ref", "children", "class", "type", "variant", "size", "loading", "disabled"), r = () => sb[e.variant ?? "default"], i = () => cb[e.size ?? "md"], a = () => !!(e.disabled || e.loading);
	return Xr(() => {
		if (t) return qy(t, () => e.variant !== "unstyled" && !a());
	}), z(ul, vs({
		get component() {
			return e.as || "button";
		},
		ref: (n) => {
			t = n, typeof e.ref == "function" && e.ref(n);
		},
		get type() {
			return e?.type || "button";
		},
		get disabled() {
			return a();
		},
		get "aria-busy"() {
			return e.loading ? "true" : void 0;
		},
		get class() {
			return X(e.variant === "unstyled" ? "" : "inline-flex items-center justify-center outline-none cursor-pointer transition-[background-color,color,border-color,opacity] duration-[160ms] ease-[var(--ease-out)] disabled:opacity-45 disabled:pointer-events-none", r(), i(), e?.class);
		}
	}, n, { get children() {
		return [z(Ls, {
			get when() {
				return e.loading;
			},
			get children() {
				return z(ob, { size: 13 });
			}
		}), V(() => e.children)];
	} }));
}, ub = /* @__PURE__ */ H("<svg><rect width=14 height=14 x=8 y=8 rx=2 ry=2></rect><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\">"), db = (e) => {
	let t = I(e, "size", "color", "strokeWidth");
	var n = ub();
	return wc(n, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return e.size ?? 24;
		},
		get height() {
			return e.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return e.color ?? "currentColor";
		},
		get "stroke-width"() {
			return e.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, t], !0), n;
};
// src/types/index.ts
function fb(e) {
	return e;
}
// src/components/_common/tooltip/index.tsx
var pb = /* @__PURE__ */ H("<div class=tooltip-bubble>"), mb = 6;
function hb(e, t) {
	switch (t) {
		case "bottom": return {
			top: e.bottom + mb,
			left: e.left + e.width / 2,
			transform: "translateX(-50%)",
			origin: "top center"
		};
		case "left": return {
			top: e.top + e.height / 2,
			left: e.left - mb,
			transform: "translate(-100%, -50%)",
			origin: "center right"
		};
		case "right": return {
			top: e.top + e.height / 2,
			left: e.right + mb,
			transform: "translateY(-50%)",
			origin: "center left"
		};
		default: return {
			top: e.top - mb,
			left: e.left + e.width / 2,
			transform: "translate(-50%, -100%)",
			origin: "bottom center"
		};
	}
}
function gb(e) {
	let t = fb(e), n = I(t, "as", "children", "style", "title", "placement", "onMouseEnter", "onMouseLeave"), [r, i] = R(!1), [a, o] = R({
		top: 0,
		left: 0,
		transform: "",
		origin: "center left"
	}), s;
	return [z(ul, vs({
		get component() {
			return t.as || "button";
		},
		ref(e) {
			var t = s;
			typeof t == "function" || Array.isArray(t) ? Mc(t, e) : s = e;
		},
		get class() {
			return X("", t?.style);
		},
		get title() {
			return V(() => !!r())() ? void 0 : t.title;
		},
		onMouseEnter: () => {
			s && o(hb(s.getBoundingClientRect(), t.placement || "right")), i(!0);
		},
		onMouseLeave: () => i(!1)
	}, n, { get children() {
		return t.children;
	} })), V(() => V(() => !!(r() && t.title))() ? z(ol, { get children() {
		var e = pb();
		return K(e, () => t.title), B(() => ({
			e: `${a().top}px`,
			t: `${a().left}px`,
			a: a().transform,
			o: a().origin
		}), ({ e: t, t: n, a: r, o: i }, a) => {
			t !== a?.e && Cc(e, "top", t), n !== a?.t && Cc(e, "left", n), r !== a?.a && Cc(e, "transform", r), i !== a?.o && Cc(e, "transform-origin", i);
		}), e;
	} }) : void 0)];
}
// src/components/_common/sooner/store.ts
var _b = /* @__PURE__ */ new Map(), [see, vb] = ws({ sooner: [] }), yb = (e, t) => {
	let n = "sooner_" + ks(), r = e.duration ?? 5e3;
	return t && _b.set(n, t), vb((t) => {
		t.sooner.push({
			...e,
			id: n
		});
	}), setTimeout(() => bb(n), r), n;
}, bb = (e) => {
	_b.get(e)?.(), _b.delete(e), vb((t) => {
		t.sooner = t.sooner.filter((t) => t.id !== e);
	});
}, xb = async (e) => {
	if (!e) return !1;
	try {
		if (typeof navigator < "u" && navigator.clipboard?.writeText) return await navigator.clipboard.writeText(e), !0;
		if (typeof document < "u") {
			let t = document.createElement("textarea");
			t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
			let n = document.execCommand("copy");
			return t.remove(), n;
		}
		return !1;
	} catch (e) {
		return console.error("Failed to copy:", e), !1;
	}
};
// src/reactive/createClipboard.ts
function Sb(e) {
	let t = e.replace(/\s+/g, " ").trim();
	return !t || t.length > 44 ? "Copied to clipboard" : `Copied "${t}"`;
}
function Cb(e = 2e3, t) {
	let [n, r] = R(!1), i;
	return {
		copy: async (n, a, o) => {
			if (!n) return !1;
			let s = await xb(n);
			return s ? (i && clearTimeout(i), r(a ?? n), i = setTimeout(() => {
				r(!1);
			}, e), t?.showToast !== !1 && yb({
				content: o ?? (typeof t?.toastMessage == "function" ? t.toastMessage(n) : t?.toastMessage) ?? Sb(n),
				variant: "success",
				duration: t?.toastDuration ?? 2200
			})) : t?.showToast !== !1 && yb({
				content: "Failed to copy to clipboard",
				variant: "error",
				duration: 2400
			}), s;
		},
		copied: () => !!n(),
		isCopied: (e) => {
			let t = n();
			return e === void 0 ? !!t : t === e;
		}
	};
}
// src/components/_common/copyable/index.tsx
var wb = /* @__PURE__ */ H("<span>"), Tb = /* @__PURE__ */ H("<div><!><!><!>");
function Eb(e) {
	let { copy: t, copied: n } = Cb(), r = () => e.value !== void 0 && e.value !== null ? String(e.value) : "", i = () => e.display !== void 0 && e.display !== null ? String(e.display) : r(), a = () => e.title ?? r(), o = () => e.align ?? "left", s = () => e.iconPosition ?? "start", c = () => e.showOnHover ?? !0, l = (e) => {
		e.stopPropagation(), t(r());
	}, u;
	Xr(() => {
		if (u) return qy(u);
	});
	let d = () => (() => {
		var t = wb();
		return t._$$click = l, Nc(() => (e) => u = e, t), K(t, z(gb, {
			as: "span",
			get title() {
				return n() ? "copied" : "copy";
			},
			get children() {
				return z(db, {
					get size() {
						return e.iconSize ?? 14;
					},
					class: "text-text-tertiary hover:text-text-primary transition-colors"
				});
			}
		})), B(() => G(X("transition-opacity duration-150 shrink-0 cursor-pointer", c() ? n() ? "opacity-100" : "opacity-0 group-hover:opacity-100" : "opacity-100")), (e, n) => {
			W(t, e, n);
		}), t;
	})();
	var f = Tb(), p = f.firstChild, m = p.nextSibling, h = m.nextSibling;
	return f._$$click = (t) => {
		e.copyOnRowClick && l(t);
	}, K(f, z(Ls, {
		get when() {
			return s() === "start";
		},
		get children() {
			return d();
		}
	}), p), K(f, z(Ls, {
		get when() {
			return e.children;
		},
		get fallback() {
			var t = wb();
			return K(t, i), B(() => ({
				e: G(X("min-w-0", e.textClass)),
				t: a()
			}), ({ e, t: n }, r) => {
				W(t, e, r?.e), n !== r?.t && U(t, "title", n);
			}), t;
		},
		get children() {
			return e.children;
		}
	}), m), K(f, z(Ls, {
		get when() {
			return s() === "end";
		},
		get children() {
			return d();
		}
	}), h), B(() => G(X("group flex items-center gap-2 min-w-0", e.copyOnRowClick && "cursor-pointer", o() === "right" && "justify-end", e.class)), (e, t) => {
		W(f, e, t);
	}), f;
}
oc(["click"]);
// src/reactive/createFloatingPopper.ts
function Db(e, t, n = "bottom-start", r = 8) {
	let i = () => {
		let i = e(), a = t();
		if (!i || !a) return;
		let o = i.getBoundingClientRect(), s = a.getBoundingClientRect(), c = o.bottom + r, l = o.left;
		switch (n) {
			case "top":
				c = o.top - s.height - r, l = o.left + (o.width - s.width) / 2;
				break;
			case "top-start":
				c = o.top - s.height - r, l = o.left;
				break;
			case "top-end":
				c = o.top - s.height - r, l = o.right - s.width;
				break;
			case "bottom-end":
				l = o.right - s.width;
				break;
			case "bottom-start":
				l = o.left;
				break;
			case "bottom":
				l = o.left + (o.width - s.width) / 2;
				break;
			case "left":
				l = o.left - s.width - r, c = o.top;
				break;
			case "right": l = o.right + r, c = o.top;
		}
		c + s.height > window.innerHeight - 8 && (c = o.top - s.height - r), l + s.width > window.innerWidth - 8 && (l = o.right - s.width), l < 8 && (l = 8), c < 8 && (c = 8), a.style.position = "fixed", a.style.top = `${c}px`, a.style.left = `${l}px`, a.style.zIndex = "9999", a.style.visibility = "visible";
	}, a = t();
	a && (a.style.visibility = "hidden"), i();
	let o = requestAnimationFrame(() => {
		i(), requestAnimationFrame(i);
	});
	return window.addEventListener("resize", i), window.addEventListener("scroll", i, !0), () => {
		cancelAnimationFrame(o), window.removeEventListener("resize", i), window.removeEventListener("scroll", i, !0);
	};
}
// src/reactive/createOutsideClick.ts
function Ob(e, t, n, r) {
	let i = (i) => {
		if (!e()) return;
		let a = i.target, o = t(), s = n();
		s && !s.contains(a) && o && !o.contains(a) && r();
	};
	window.addEventListener("pointerdown", i), Wr(() => {
		window.removeEventListener("pointerdown", i);
	});
}
// src/components/_common/multiSelect/index.tsx
var kb = /* @__PURE__ */ H("<div><div role=combobox aria-haspopup=listbox tabindex=0><div class=\"flex min-w-0 flex-1 flex-wrap items-center gap-1.5\"></div><div class=\"flex shrink-0 items-center gap-1\"><!><!>"), Ab = /* @__PURE__ */ H("<span class=\"rounded border border-border bg-bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-secondary\">+"), jb = /* @__PURE__ */ H("<span class=\"px-0.5 text-text-tertiary\">"), Mb = /* @__PURE__ */ H("<span class=\"inline-flex items-center gap-1 rounded border border-primary-subtle-border bg-primary-subtle-bg px-2 py-0.5 text-[11px] font-medium text-primary-600 dark:text-primary-300\"><span class=\"max-w-[140px] truncate\"></span><button type=button class=\"inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm opacity-75 hover:opacity-100 cursor-pointer\">×"), Nb = /* @__PURE__ */ H("<span class=\"truncate px-0.5 font-medium text-text-primary\">"), Pb = /* @__PURE__ */ H("<button type=button aria-label=\"Clear selection\"title=\"Clear all\"class=\"inline-flex h-5 w-5 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), Fb = /* @__PURE__ */ H("<div role=listbox class=\"max-h-64 overflow-y-auto rounded-lg border border-border-strong bg-bg-surface p-1.5 text-xs text-text-primary shadow-sm\"><!><!>"), Ib = /* @__PURE__ */ H("<div class=\"sticky top-0 z-10 -mx-1.5 -mt-1.5 mb-1.5 border-b border-border-subtle bg-bg-surface p-1.5\"><input type=text aria-label=\"Filter options\"class=\"w-full rounded-md border border-border bg-bg-surface-2 px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-tertiary outline-none focus:border-primary-500\">"), Lb = /* @__PURE__ */ H("<button type=button class=\"mt-1 flex w-full items-center gap-1.5 rounded-md border border-dashed border-primary-subtle-border bg-primary-subtle-bg/60 px-2.5 py-1.5 text-left text-xs font-medium text-primary-600 dark:text-primary-300 hover:bg-primary-subtle-bg cursor-pointer\"><span>Create \"<!>\""), Rb = /* @__PURE__ */ H("<p class=\"px-3 py-3 text-center text-xs text-text-tertiary\">No matching options."), zb = /* @__PURE__ */ H("<button type=button role=option><div class=\"min-w-0 flex-1\"><div class=truncate>"), Bb = /* @__PURE__ */ H("<div class=\"px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary\">"), Vb = /* @__PURE__ */ H("<div class=\"truncate text-[11px] text-text-tertiary\">"), Hb = /* @__PURE__ */ H("<svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round class=shrink-0 aria-hidden=true><polyline points=\"20 6 9 17 4 12\">");
function Ub(e) {
	let t = () => e.mode ?? "multiple", n = () => t() === "multiple", r = () => e.searchable ?? !0, i = () => e.clearable ?? !0, a = () => !!e.creatable, o = () => e.maxVisibleTags ?? 4, [s, c] = R(e.defaultValue ?? []), [l, u] = R([]), [d, f] = R(""), [p, m] = R(!1), [h, g] = R(0), [_, v] = R(), [y, b] = R(), x, S = L(() => {
		let n = e.value === void 0 ? s() : e.value;
		return t() === "single" && n.length > 1 ? [n[0]] : n;
	}), C = L(() => {
		let t = [...e.options];
		for (let e of l()) t.some((t) => t.value === e.value) || t.push(e);
		return t;
	}), w = L(() => {
		let e = new Map(C().map((e) => [e.value, e]));
		return S().map((t) => e.get(t) ?? {
			value: t,
			label: t
		});
	}), T = L(() => {
		let e = d().trim().toLowerCase();
		return e ? C().filter((t) => t.label.toLowerCase().includes(e) || t.value.toLowerCase().includes(e) || t.group && t.group.toLowerCase().includes(e)) : C();
	}), E = L(() => {
		if (!a()) return !1;
		let e = d().trim();
		return e ? !C().some((t) => t.value.toLowerCase() === e.toLowerCase() || t.label.toLowerCase() === e.toLowerCase()) : !1;
	}), D = (t) => {
		e.value === void 0 && c(t), e.onChange?.(t);
	}, ee = (t) => {
		if (t.disabled || e.disabled) return;
		let r = S();
		if (!n()) {
			let e = r[0] === t.value ? [] : [t.value];
			D(e), f(""), m(!1);
			return;
		}
		let i = r.includes(t.value) ? r.filter((e) => e !== t.value) : [...r, t.value];
		D(i), f(""), x?.focus();
	}, te = () => {
		let e = d().trim();
		if (!e) return;
		let t = {
			value: e,
			label: e,
			group: "Custom"
		};
		u((e) => [...e, t]), ee(t);
	}, ne = (t) => {
		e.disabled || D(S().filter((e) => e !== t));
	}, re = (t) => {
		t.stopPropagation(), e.disabled || (D([]), f(""));
	};
	Ds(() => [
		p(),
		_(),
		y()
	], ([e, t, n]) => {
		if (e && t && n) return n.style.minWidth = `${Math.max(240, t.getBoundingClientRect().width)}px`, Db(() => t, () => n, "bottom-start", 6);
	}), Ds(() => p(), (e) => {
		if (!e) {
			b(void 0);
			return;
		}
		g(0), r() && requestAnimationFrame(() => x?.focus());
		let t = (e) => {
			e.key === "Escape" && m(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), Ob(p, _, y, () => m(!1));
	let O = (e) => {
		let t = T();
		if (e.key === "ArrowDown") e.preventDefault(), p() || m(!0), t.length > 0 && g((e) => (e + 1) % t.length);
		else if (e.key === "ArrowUp") e.preventDefault(), t.length > 0 && g((e) => (e - 1 + t.length) % t.length);
		else if (e.key === "Enter") {
			if (e.preventDefault(), E()) {
				te();
				return;
			}
			let n = t[h()];
			n && ee(n);
		} else if (e.key === "Backspace" && !d() && n() && S().length > 0) {
			let e = S()[S().length - 1];
			ne(e);
		}
	}, ie = L(() => w().slice(0, o())), ae = L(() => Math.max(0, w().length - o()));
	var oe = kb(), k = oe.firstChild, se = k.firstChild, ce = se.nextSibling, A = ce.firstChild, j = A.nextSibling;
	return k._$$keydown = (t) => {
		e.disabled || (t.key === "Enter" || t.key === " " || t.key === "ArrowDown") && (t.preventDefault(), p() || m(!0));
	}, k._$$click = () => {
		e.disabled || m((e) => !e);
	}, Nc(() => (e) => v(e), k), K(se, (() => {
		var t = V(() => !!n());
		return () => t() ? [
			z(Is, {
				get each() {
					return ie();
				},
				children: (e) => (() => {
					var t = Mb(), n = t.firstChild, r = n.nextSibling, i = Jy();
					return (typeof i == "function" || Array.isArray(i)) && Nc(() => i, t), K(n, () => e.label), r._$$click = (t) => {
						t.stopPropagation(), ne(e.value);
					}, B(() => `Remove ${e.label}`, (e) => {
						U(r, "aria-label", e);
					}), t;
				})()
			}),
			z(Ls, {
				get when() {
					return ae() > 0;
				},
				get children() {
					var e = Ab();
					return K(e, ae, null), e;
				}
			}),
			z(Ls, {
				get when() {
					return w().length === 0;
				},
				get children() {
					var t = jb();
					return K(t, () => e.placeholder ?? "Select options..."), t;
				}
			})
		] : z(Ls, {
			get when() {
				return w()[0];
			},
			get fallback() {
				var t = jb();
				return K(t, () => e.placeholder ?? "Select an option..."), t;
			},
			children: (e) => (() => {
				var t = Nb();
				return K(t, () => e().label), t;
			})()
		});
	})()), K(ce, (() => {
		var e = V(() => !!(i() && S().length > 0));
		return () => e() ? (() => {
			var e = Pb();
			return e._$$click = re, e;
		})() : void 0;
	})(), A), K(ce, z($y, {
		size: 13,
		get class() {
			return X("text-text-tertiary transition-transform duration-[160ms]", p() && "rotate-180");
		}
	}), j), K(oe, (() => {
		var t = V(() => !!(p() && typeof document < "u"));
		return () => t() ? z(ol, {
			get mount() {
				return document.body;
			},
			get children() {
				var t = Fb(), i = t.firstChild, a = i.nextSibling;
				return Nc(() => (e) => b(e), t), K(t, (() => {
					var t = V(() => !!r());
					return () => t() ? (() => {
						var t = Ib(), n = t.firstChild;
						return n._$$keydown = O, n._$$input = (e) => {
							f(e.currentTarget.value), g(0);
						}, Nc(() => (e) => x = e, n), B(() => ({
							e: d(),
							t: e.searchPlaceholder ?? "Search options...",
							a: Rs()
						}), ({ e, t, a: r }, i) => {
							e === i?.e && r || (n.value = e ?? ""), t !== i?.t && U(n, "placeholder", t);
						}), t;
					})() : void 0;
				})(), i), K(t, (() => {
					var e = V(() => !!(T().length > 0 || E()));
					return () => e() ? [z(Is, {
						get each() {
							return T();
						},
						children: (e, t) => {
							let n = () => S().includes(e.value), r = () => h() === t(), i = () => !!e.group && (t() === 0 || T()[t() - 1]?.group !== e.group);
							return [V(() => V(() => !!i())() ? (() => {
								var t = Bb();
								return K(t, () => e.group), t;
							})() : void 0), (() => {
								var i = zb(), a = i.firstChild, o = a.firstChild;
								return i._$$click = () => ee(e), i.addEventListener("mouseenter", () => g(t())), K(o, () => e.label), K(a, (() => {
									var t = V(() => !!e.description);
									return () => t() ? (() => {
										var t = Vb();
										return K(t, () => e.description), t;
									})() : void 0;
								})(), null), K(i, (() => {
									var e = V(() => !!n());
									return () => e() ? Hb() : void 0;
								})(), null), B(() => ({
									e: e.disabled,
									t: n() ? "true" : "false",
									a: G(X("flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors duration-[120ms]", e.disabled ? "cursor-not-allowed opacity-45" : n() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 font-medium cursor-pointer" : r() ? "bg-bg-surface-2 text-text-primary cursor-pointer" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer"))
								}), ({ e, t, a: n }, r) => {
									e !== r?.e && U(i, "disabled", e), t !== r?.t && U(i, "aria-selected", t), W(i, n, r?.a);
								}), i;
							})()];
						}
					}), z(Ls, {
						get when() {
							return E();
						},
						get children() {
							var e = Lb(), t = e.firstChild, n = t.firstChild.nextSibling;
							return e._$$click = te, K(t, () => d().trim(), n), e;
						}
					})] : Rb();
				})(), a), B(() => n() ? "true" : "false", (e) => {
					U(t, "aria-multiselectable", e);
				}), t;
			}
		}) : void 0;
	})(), null), B(() => ({
		e: G(X("relative w-full", e.class)),
		t: p() ? "true" : "false",
		a: G(X("flex min-h-[38px] w-full flex-wrap items-center justify-between gap-1.5 rounded-md border bg-bg-surface px-2.5 py-1.5 text-xs transition-colors", e.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : p() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong"))
	}), ({ e, t, a: n }, r) => {
		W(oe, e, r?.e), t !== r?.t && U(k, "aria-expanded", t), W(k, n, r?.a);
	}), oe;
}
oc([
	"click",
	"keydown",
	"input"
]);
// src/components/_common/statusDot/index.tsx
var Wb = /* @__PURE__ */ H("<span class=\"relative inline-flex\"><span class=\"relative inline-flex h-full w-full rounded-full\">"), Gb = /* @__PURE__ */ H("<span class=\"absolute inline-flex h-full w-full animate-ping rounded-full opacity-60\">"), Kb = {
	CREATED: "created",
	RUNNING: "running",
	PAUSED: "paused",
	RESTARTING: "restarting",
	REMOVING: "removing",
	EXITED: "exited",
	DEAD: "dead"
}, qb = {
	[Kb.RUNNING]: {
		label: "Running",
		tone: "success",
		pulse: !0
	},
	[Kb.CREATED]: {
		label: "Created",
		tone: "pending",
		pulse: !1
	},
	[Kb.PAUSED]: {
		label: "Paused",
		tone: "warning",
		pulse: !1
	},
	[Kb.RESTARTING]: {
		label: "Restarting",
		tone: "info",
		pulse: !0
	},
	[Kb.REMOVING]: {
		label: "Removing",
		tone: "danger",
		pulse: !0
	},
	[Kb.EXITED]: {
		label: "Exited",
		tone: "halted",
		pulse: !1
	},
	[Kb.DEAD]: {
		label: "Dead",
		tone: "danger",
		pulse: !1
	}
};
function Jb(e) {
	return {
		bg: `var(--color-${e}-subtle-bg)`,
		text: `var(--color-${e}-subtle-text)`,
		border: `var(--color-${e}-subtle-border)`,
		dot: `var(--color-${e}-500)`
	};
}
function Yb(e) {
	let t = () => qb[e.status] ?? qb[Kb.EXITED], n = () => Jb(t().tone), r = () => e.size ?? 8;
	var i = Wb(), a = i.firstChild;
	return K(i, (() => {
		var e = V(() => !!t().pulse);
		return () => e() ? (() => {
			var e = Gb();
			return B(() => n().dot, (t) => {
				Cc(e, "background-color", t);
			}), e;
		})() : void 0;
	})(), a), B(() => ({
		e: `${r()}px`,
		t: `${r()}px`,
		a: n().dot
	}), ({ e, t, a: n }, r) => {
		e !== r?.e && Cc(i, "width", e), t !== r?.t && Cc(i, "height", t), n !== r?.a && Cc(a, "background-color", n);
	}), i;
}
// src/components/_common/tabs/context.ts
var Xb = bs(), Zb = () => {
	let e = xs(Xb);
	if (!e) throw Error("Tabs component must be inside [Tabs]");
	return e;
}, Qb = /* @__PURE__ */ H("<div aria-hidden=true>"), $b = (e) => {
	let [t, n] = R(e?.defaultValue || ""), [r, i] = R([]), [a] = R(e?.orientation || "horizontal");
	return z(Xb, {
		value: {
			activeTab: t,
			setActiveTab: n,
			registerTab: (t) => {
				let a = r().length;
				return i((e) => [...e, {
					...t,
					index: a
				}]), a === 0 && !e?.defaultValue && n(t.value), a;
			},
			registerTriggerEl: (e, t) => {
				i((n) => n.map((n) => n.value === e ? {
					...n,
					el: t
				} : n));
			},
			tabs: r,
			orientation: a,
			lockedTabs: () => e?.lockedTabs ?? []
		},
		get children() {
			return e?.children;
		}
	});
}, ex = (e) => {
	let t = I(e, "children", "style", "ref", "as", "indicatorStyle"), n = Zb(), r, [i, a] = R(""), o = (e, t, n) => {
		let i = t.find((t) => t.value === e);
		if (!i?.el || !r) return;
		let o = i.el.offsetParent === r, s = o ? i.el.offsetTop : i.el.getBoundingClientRect().top - r.getBoundingClientRect().top + r.scrollTop, c = o ? i.el.offsetHeight : i.el.getBoundingClientRect().height;
		if (n === "vertical") a(`top: ${s}px; height: ${c}px; left: 0; right: 0;`);
		else {
			let e = o ? i.el.offsetLeft : i.el.getBoundingClientRect().left - r.getBoundingClientRect().left + r.scrollLeft, t = o ? i.el.offsetWidth : i.el.getBoundingClientRect().width;
			a(`left: ${e}px; width: ${t}px; top: ${s}px; height: ${c}px;`);
		}
	}, s = typeof ResizeObserver < "u" ? new ResizeObserver(() => {
		qn(() => o(n.activeTab(), n.tabs(), n.orientation()));
	}) : void 0;
	return Wr(() => s?.disconnect()), Ds(() => [
		n.activeTab(),
		n.tabs(),
		n.orientation()
	], ([e, t, n]) => {
		if (o(e, t, n), s) {
			s.disconnect(), r && s.observe(r);
			for (let e of t) e.el && s.observe(e.el);
		}
	}), z(ul, vs({
		get component() {
			return e?.as || "div";
		},
		role: "tablist",
		get "aria-orientation"() {
			return n.orientation();
		},
		ref: (t) => {
			r = t, e?.ref?.(t);
		},
		get class() {
			return X("relative flex", n.orientation() === "vertical" ? "flex-col" : "flex-row", e?.style);
		}
	}, t, { get children() {
		return [(() => {
			var t = Qb();
			return B(() => ({
				e: G(i()),
				t: G(X("absolute rounded transition-[left,top,width,height] duration-[220ms] ease-[var(--ease-in-out)] bg-primary-600 z-0 pointer-events-none", e?.indicatorStyle))
			}), ({ e, t: n }, r) => {
				Sc(t, e, r?.e), W(t, n, r?.t);
			}), t;
		})(), V(() => e?.children)];
	} }));
}, tx = (e) => {
	let t = I(e, "children", "style", "ref", "as", "value"), n = Zb(), [r, i] = R(-1), a;
	Xr(() => {
		if (i(n.registerTab({
			value: e.value,
			index: -1
		})), a) return n.registerTriggerEl(e.value, a), qy(a, () => !s());
	});
	let o = () => n.activeTab() === e.value, s = () => n.lockedTabs().includes(e.value);
	return z(ul, vs({
		get component() {
			return e?.as || "button";
		},
		ref: (t) => {
			a = t, e?.ref?.(t);
		},
		role: "tab",
		type: "button",
		get tabindex() {
			return o(), 0;
		},
		get "aria-selected"() {
			return o();
		},
		get "aria-disabled"() {
			return s();
		},
		get "data-state"() {
			return o() ? "active" : "inactive";
		},
		onClick: () => {
			s() || n.setActiveTab(e.value);
		},
		onKeyDown: (e) => {
			let t = n.tabs().length, i = n.orientation() === "vertical", a = i ? "ArrowUp" : "ArrowLeft", o = i ? "ArrowDown" : "ArrowRight";
			if (e.key === o) {
				e.preventDefault();
				let i = n.tabs()[(r() + 1) % t];
				i && !n.lockedTabs().includes(i.value) && n.setActiveTab(i.value);
			}
			if (e.key === a) {
				e.preventDefault();
				let i = n.tabs()[(r() - 1 + t) % t];
				i && !n.lockedTabs().includes(i.value) && n.setActiveTab(i.value);
			}
			if (e.key === "Home") {
				e.preventDefault();
				let t = n.tabs()[0];
				t && !n.lockedTabs().includes(t.value) && n.setActiveTab(t.value);
			}
			if (e.key === "End") {
				e.preventDefault();
				let r = n.tabs()[t - 1];
				r && !n.lockedTabs().includes(r.value) && n.setActiveTab(r.value);
			}
		},
		get class() {
			return X("relative z-10 px-3 py-1 rounded text-sm transition-colors duration-[180ms] ease-[var(--ease-out)] focus:outline-none", o() ? "text-white" : "text-text-secondary hover:text-text-primary", s() ? "opacity-40 cursor-not-allowed" : "cursor-pointer", e?.style);
		}
	}, t, { get children() {
		return e?.children;
	} }));
}, nx = /* @__PURE__ */ H("<div class=\"flex flex-col gap-2.5 text-xs text-text-primary\"><!><div><div class=\"flex flex-wrap gap-1\"><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">Now</button><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">09:00</button><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">17:30"), rx = /* @__PURE__ */ H("<div class=\"grid grid-cols-2 gap-1 rounded-md border border-border-subtle bg-bg-surface-2 p-1\"><button type=button><div class=\"text-[10px] opacity-80\">Start</div><div class=\"font-mono font-medium\"></div></button><button type=button><div class=\"text-[10px] opacity-80\">End</div><div class=\"font-mono font-medium\">"), ix = /* @__PURE__ */ H("<div class=\"flex gap-1.5\"><div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">HR</span></div><div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">MIN</span></div><!><!>"), ax = /* @__PURE__ */ H("<div class=\"flex items-center justify-center gap-2 py-2\"><div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment hour\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement hour\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-</button></div><span class=\"font-mono text-base font-bold text-text-tertiary\">:</span><div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment minute\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement minute\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-</button></div><!><!>"), ox = /* @__PURE__ */ H("<button type=button>"), sx = /* @__PURE__ */ H("<div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">SEC"), cx = /* @__PURE__ */ H("<div class=\"flex w-12 flex-col gap-1 rounded border border-border-subtle bg-bg-base p-1\">"), lx = /* @__PURE__ */ H("<span class=\"font-mono text-base font-bold text-text-tertiary\">:"), ux = /* @__PURE__ */ H("<div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment second\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement second\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-"), dx = /* @__PURE__ */ H("<div class=\"ml-1 flex flex-col gap-1\">"), fx = /* @__PURE__ */ H("<button type=button class=\"rounded bg-primary-600 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-primary-500 cursor-pointer\">Done"), px = /* @__PURE__ */ H("<div><button type=button aria-haspopup=dialog><span></span><span class=\"flex items-center gap-1\"><!><!>"), mx = /* @__PURE__ */ H("<div>"), hx = /* @__PURE__ */ H("<span role=button aria-label=\"Clear time\"class=\"inline-flex h-4 w-4 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), gx = /* @__PURE__ */ H("<div role=dialog aria-label=\"Time picker\"class=\"rounded-lg border border-border-strong bg-bg-surface p-3\">");
function _x(e) {
	return String(Math.max(0, Math.floor(e))).padStart(2, "0");
}
function vx(e, t = "24h", n = !1) {
	if (!e) return "";
	let r = n ? `:${_x(e.seconds ?? 0)}` : "";
	if (t === "24h") return `${_x(e.hours)}:${_x(e.minutes)}${r}`;
	let i = e.hours >= 12 ? "PM" : "AM";
	return `${_x(e.hours % 12 == 0 ? 12 : e.hours % 12)}:${_x(e.minutes)}${r} ${i}`;
}
function yx(e) {
	return {
		hours: (e.hours % 24 + 24) % 24,
		minutes: (e.minutes % 60 + 60) % 60,
		seconds: e.seconds === void 0 ? 0 : (e.seconds % 60 + 60) % 60
	};
}
function bx(e) {
	let t = () => e.mode ?? "single", n = () => e.format ?? "24h", r = () => e.variant ?? "columns", i = () => !!e.showSeconds, a = () => Math.max(1, e.minuteStep ?? 5), o = () => e.clearable ?? !0, [s, c] = R(e.defaultValue ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	}), [l, u] = R(e.defaultRangeValue ?? {
		start: {
			hours: 9,
			minutes: 0,
			seconds: 0
		},
		end: {
			hours: 17,
			minutes: 0,
			seconds: 0
		}
	}), [d, f] = R("start"), [p, m] = R(!1), [h, g] = R(), [_, v] = R(), y = () => e.value === void 0 ? s() : e.value, b = () => e.rangeValue === void 0 ? l() : e.rangeValue, x = L(() => t() === "range" ? (d() === "start" ? b().start : b().end) ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	} : y() ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	}), S = (n) => {
		let r = yx(n);
		if (t() === "range") {
			let t = b(), n = d() === "start" ? {
				start: r,
				end: t.end
			} : {
				start: t.start,
				end: r
			};
			e.rangeValue === void 0 && u(n), e.onRangeChange?.(n);
		} else e.value === void 0 && c(r), e.onChange?.(r);
	}, C = (n) => {
		if (n.stopPropagation(), !e.disabled) {
			if (t() === "range") {
				let t = {
					start: null,
					end: null
				};
				e.rangeValue === void 0 && u(t), e.onRangeChange?.(t);
			} else e.value === void 0 && c(null), e.onChange?.(null);
		}
	}, w = L(() => n() === "12h" ? Array.from({ length: 12 }, (e, t) => t === 0 ? 12 : t) : Array.from({ length: 24 }, (e, t) => t)), T = L(() => {
		let e = a(), t = [];
		for (let n = 0; n < 60; n += e) t.push(n);
		return t;
	}), E = L(() => {
		let e = [];
		for (let t = 0; t < 60; t += 5) e.push(t);
		return e;
	}), D = () => x().hours >= 12, ee = () => {
		let e = x().hours % 12;
		return e === 0 ? 12 : e;
	}, te = (e) => {
		let t = x();
		if (n() === "24h") {
			S({
				...t,
				hours: e
			});
			return;
		}
		let r = e % 12;
		S({
			...t,
			hours: D() ? r + 12 : r
		});
	}, ne = (e) => {
		let t = x(), n = t.hours % 12;
		S({
			...t,
			hours: e === "PM" ? n + 12 : n
		});
	}, re = (e, t) => {
		let n = x();
		e === "hours" && S({
			...n,
			hours: n.hours + t
		}), e === "minutes" && S({
			...n,
			minutes: n.minutes + t
		}), e === "seconds" && S({
			...n,
			seconds: (n.seconds ?? 0) + t
		});
	}, O = L(() => {
		if (t() === "range") {
			let e = b();
			return !e.start && !e.end ? "" : `${e.start ? vx(e.start, n(), i()) : "--:--"} → ${e.end ? vx(e.end, n(), i()) : "--:--"}`;
		}
		return vx(y(), n(), i());
	});
	Ds(() => [
		p(),
		h(),
		_()
	], ([e, t, n]) => {
		if (e && t && n) return Db(() => t, () => n, "bottom-start", 6);
	}), Ds(() => p(), (e) => {
		if (!e) {
			v(void 0);
			return;
		}
		let t = (e) => {
			e.key === "Escape" && m(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), Ob(p, h, _, () => m(!1));
	let ie = () => (() => {
		var o = nx(), s = o.firstChild, c = s.nextSibling, l = c.firstChild.firstChild, u = l.nextSibling, p = u.nextSibling;
		return K(o, (() => {
			var e = V(() => t() === "range");
			return () => e() ? (() => {
				var e = rx(), t = e.firstChild, r = t.firstChild.nextSibling, a = t.nextSibling, o = a.firstChild.nextSibling;
				return t._$$click = () => f("start"), K(r, (() => {
					var e = V(() => !!b().start);
					return () => e() ? vx(b().start, n(), i()) : "--:--";
				})()), a._$$click = () => f("end"), K(o, (() => {
					var e = V(() => !!b().end);
					return () => e() ? vx(b().end, n(), i()) : "--:--";
				})()), B(() => ({
					e: G(X("rounded px-2 py-1 text-left transition-colors cursor-pointer", d() === "start" ? "bg-primary-600 text-white" : "text-text-secondary hover:text-text-primary")),
					t: G(X("rounded px-2 py-1 text-left transition-colors cursor-pointer", d() === "end" ? "bg-primary-600 text-white" : "text-text-secondary hover:text-text-primary"))
				}), ({ e, t: n }, r) => {
					W(t, e, r?.e), W(a, n, r?.t);
				}), e;
			})() : void 0;
		})(), s), K(o, (() => {
			var e = V(() => r() === "columns");
			return () => e() ? (() => {
				var e = ix(), t = e.firstChild, r = t.nextSibling, a = r.nextSibling, o = a.nextSibling;
				return K(t, z(Is, {
					get each() {
						return w();
					},
					children: (e) => {
						let t = () => n() === "12h" ? ee() === e : x().hours === e;
						var r = ox();
						return r._$$click = () => te(e), K(r, () => _x(e)), B(() => G(X("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
							W(r, e, t);
						}), r;
					}
				}), null), K(r, z(Is, {
					get each() {
						return T();
					},
					children: (e) => {
						let t = () => x().minutes === e;
						var n = ox();
						return n._$$click = () => S({
							...x(),
							minutes: e
						}), K(n, () => _x(e)), B(() => G(X("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
							W(n, e, t);
						}), n;
					}
				}), null), K(e, (() => {
					var e = V(() => !!i());
					return () => e() ? (() => {
						var e = sx();
						return K(e, z(Is, {
							get each() {
								return E();
							},
							children: (e) => {
								let t = () => (x().seconds ?? 0) === e;
								var n = ox();
								return n._$$click = () => S({
									...x(),
									seconds: e
								}), K(n, () => _x(e)), B(() => G(X("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
									W(n, e, t);
								}), n;
							}
						}), null), e;
					})() : void 0;
				})(), a), K(e, (() => {
					var e = V(() => n() === "12h");
					return () => e() ? (() => {
						var e = cx();
						return K(e, z(Is, {
							each: ["AM", "PM"],
							children: (e) => (() => {
								var t = ox();
								return t._$$click = () => ne(e), K(t, e), B(() => G(X("rounded py-1.5 text-center font-mono text-[11px] font-medium cursor-pointer", e === "PM" === D() ? "bg-primary-600 text-white" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, n) => {
									W(t, e, n);
								}), t;
							})()
						})), e;
					})() : void 0;
				})(), o), e;
			})() : (() => {
				var e = ax(), t = e.firstChild, r = t.firstChild, o = r.nextSibling, s = o.nextSibling, c = t.nextSibling.nextSibling, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = c.nextSibling, p = f.nextSibling;
				return r._$$click = () => re("hours", 1), K(o, () => _x(n() === "12h" ? ee() : x().hours)), s._$$click = () => re("hours", -1), l._$$click = () => re("minutes", a()), K(u, () => _x(x().minutes)), d._$$click = () => re("minutes", -a()), K(e, (() => {
					var e = V(() => !!i());
					return () => e() ? [lx(), (() => {
						var e = ux(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return t._$$click = () => re("seconds", 1), K(n, () => _x(x().seconds ?? 0)), r._$$click = () => re("seconds", -1), e;
					})()] : void 0;
				})(), f), K(e, (() => {
					var e = V(() => n() === "12h");
					return () => e() ? (() => {
						var e = dx();
						return K(e, z(Is, {
							each: ["AM", "PM"],
							children: (e) => (() => {
								var t = ox();
								return t._$$click = () => ne(e), K(t, e), B(() => G(X("rounded border px-2.5 py-1.5 font-mono text-[11px] font-medium cursor-pointer", e === "PM" === D() ? "border-primary-600 bg-primary-600 text-white" : "border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary")), (e, n) => {
									W(t, e, n);
								}), t;
							})()
						})), e;
					})() : void 0;
				})(), p), e;
			})();
		})(), c), l._$$click = () => {
			let e = /* @__PURE__ */ new Date();
			S({
				hours: e.getHours(),
				minutes: e.getMinutes(),
				seconds: e.getSeconds()
			});
		}, u._$$click = () => S({
			hours: 9,
			minutes: 0,
			seconds: 0
		}), p._$$click = () => S({
			hours: 17,
			minutes: 30,
			seconds: 0
		}), K(c, (() => {
			var t = V(() => !e.inline);
			return () => t() ? (() => {
				var e = fx();
				return e._$$click = () => m(!1), e;
			})() : void 0;
		})(), null), B(() => G(X("flex items-center gap-1.5 border-t border-border-subtle pt-2", e.inline ? "justify-center" : "justify-between")), (e, t) => {
			W(c, e, t);
		}), o;
	})();
	return V(() => V(() => !e.inline)() ? (() => {
		var t = px(), n = t.firstChild, r = n.firstChild, i = r.nextSibling, a = i.firstChild, s = a.nextSibling;
		return n._$$click = () => m((e) => !e), Nc(() => (e) => g(e), n), K(r, () => O() || (e.placeholder ?? "Select time...")), K(i, (() => {
			var e = V(() => !!(o() && O()));
			return () => e() ? (() => {
				var e = hx();
				return e._$$click = C, e;
			})() : void 0;
		})(), a), K(i, z($y, {
			size: 13,
			get class() {
				return X("text-text-tertiary transition-transform", p() && "rotate-180");
			}
		}), s), K(t, (() => {
			var e = V(() => !!(p() && typeof document < "u"));
			return () => e() ? z(ol, {
				get mount() {
					return document.body;
				},
				get children() {
					var e = gx();
					return Nc(() => (e) => v(e), e), K(e, ie), e;
				}
			}) : void 0;
		})(), null), B(() => ({
			e: G(X("relative w-full", e.class)),
			t: e.disabled,
			a: p() ? "true" : "false",
			o: G(X("flex h-[38px] w-full items-center justify-between gap-2 rounded-md border bg-bg-surface px-3 text-xs transition-colors", e.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : p() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong")),
			i: G(X("font-mono", O() ? "text-text-primary" : "text-text-tertiary"))
		}), ({ e, t: i, a, o, i: s }, c) => {
			W(t, e, c?.e), i !== c?.t && U(n, "disabled", i), a !== c?.a && U(n, "aria-expanded", a), W(n, o, c?.o), W(r, s, c?.i);
		}), t;
	})() : (() => {
		var t = mx();
		return K(t, ie), B(() => G(X("w-fit rounded-lg border border-border bg-bg-surface p-3", e.class)), (e, n) => {
			W(t, e, n);
		}), t;
	})());
}
oc(["click"]);
// src/reactive/createInitials.ts
var xx = (e) => L(() => {
	let t = typeof e == "function" ? e() : e;
	if (!t) return "";
	let n = t.trim().split(/\s+/), r = "";
	return r = n.length > 1 ? (n[0]?.[0] || "").toUpperCase() + (n[1]?.[0] || "").toUpperCase() : (n[0]?.[0] || "").toUpperCase(), r;
}), Sx = (e) => {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = e.charCodeAt(n) + ((t << 4) - t);
	let n = (t & 16777215).toString(16);
	return `#${"00000".substring(0, 6 - n.length) + n}`;
}, Cx = (e) => {
	let t = e.replace("#", ""), n = parseInt(t.substring(0, 2), 16), r = parseInt(t.substring(2, 4), 16), i = parseInt(t.substring(4, 6), 16);
	return (n * 299 + r * 587 + i * 114) / 1e3;
}, wx = (e, t = "default") => {
	let n = Cx(e);
	return t === "soft-bg" ? n > 200 ? "#000000" : "#ffffff" : n < 128 ? "#ffffff" : "#000000";
}, Tx = (e = "John Doe", t) => {
	let n = L(() => Sx((typeof e == "function" ? e() : e) ?? ""));
	return [n, L(() => wx(n(), t?.mode))];
}, Ex = bs(), Dx = /* @__PURE__ */ H("<img>"), Ox = /* @__PURE__ */ H("<span>"), kx = /* @__PURE__ */ H("<div>"), Ax = {
	circle: "rounded-full",
	rounded: "rounded-lg",
	square: "rounded-none"
}, jx = () => {
	try {
		return xs(Ex);
	} catch {
		return;
	}
}, Mx = {
	Root: (e) => {
		let [t, n] = R(!1), [r, i] = R(!1);
		return z(Ex, {
			value: {
				isError: t,
				setError: n,
				hasImage: r,
				setHasImage: i,
				shape: () => e.shape ?? "circle"
			},
			get children() {
				return e.children;
			}
		});
	},
	Container: (e) => {
		let t = I(e, "children", "ref", "style", "as", "shape"), n = jx();
		return z(ul, vs({
			get component() {
				return e.as || "span";
			},
			ref(t) {
				var n = e.ref;
				typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e.ref = t;
			},
			get class() {
				return X("relative inline-flex h-8 w-8 shrink-0 items-center justify-center", Ax[e.shape ?? n?.shape() ?? "circle"], e.style);
			}
		}, t, { get children() {
			return e.children;
		} }));
	},
	Group: (e) => {
		let t = I(e, "style", "class", "children");
		var n = kx();
		return wc(n, [{
			get class() {
				return X("flex items-center -space-x-2", e.style, e.class);
			},
			role: "group"
		}, t], !0), K(n, () => e.children), n;
	},
	Image: (e) => {
		let t = I(e, "style", "src", "class"), n = jx();
		return Ds(() => e.src, (e) => {
			e && String(e).trim() ? (n?.setHasImage(!0), n?.setError(!1)) : (n?.setHasImage(!1), n?.setError(!0));
		}), V(() => V(() => !(!n?.hasImage() || n?.isError()))() ? (() => {
			var r = Dx();
			return wc(r, [{
				get class() {
					return X("h-full w-full object-cover", Ax[n?.shape() ?? "circle"], e.style, e.class);
				},
				onError: () => n?.setError(!0),
				get src() {
					return e.src;
				}
			}, t], !1), r;
		})() : void 0);
	},
	Badge: (e) => {
		let t = I(e, "style", "class");
		var n = Ox();
		return wc(n, [{
			"data-av-badge": "true",
			get class() {
				return X("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg-surface bg-success-500", e.style, e.class);
			}
		}, t], !1), n;
	},
	Fallback: (e) => {
		let t = I(e, "style", "class", "text"), n = jx(), r = () => typeof e.text == "function" ? e.text() : e.text, i = xx(r), [a, o] = Tx(r, { mode: "soft-bg" });
		return V(() => V(() => !(n?.hasImage() && !n?.isError()))() ? (() => {
			var r = kx();
			return wc(r, [{
				"data-av-badge": "true",
				get class() {
					return X("flex h-full w-full items-center justify-center text-xs font-semibold select-none", Ax[n?.shape() ?? "circle"], e.style, e.class);
				},
				get style() {
					return {
						"background-color": a(),
						color: o()
					};
				}
			}, t], !0), K(r, () => i() || "?"), r;
		})() : void 0);
	},
	GroupCount: (e) => {
		let t = I(e, "style", "class", "shape", "children");
		var n = kx();
		return wc(n, [{
			get class() {
				return X("flex h-8 w-8 items-center justify-center border border-border bg-bg-surface-2 font-mono text-[11px] font-medium text-text-secondary", Ax[e.shape ?? "circle"], e.style, e.class);
			},
			role: "group"
		}, t], !0), K(n, () => e.children), n;
	}
}, Nx = [
	["path", { d: "m14 12 4 4 4-4" }],
	["path", { d: "M18 16V7" }],
	["path", { d: "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16" }],
	["path", { d: "M3.304 13h6.392" }]
], Px = [
	["path", { d: "m14 11 4-4 4 4" }],
	["path", { d: "M18 16V7" }],
	["path", { d: "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16" }],
	["path", { d: "M3.304 13h6.392" }]
], Fx = [
	["path", { d: "m15 16 2.536-7.328a1.02 1.02 1 0 1 1.928 0L22 16" }],
	["path", { d: "M15.697 14h5.606" }],
	["path", { d: "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16" }],
	["path", { d: "M3.304 13h6.392" }]
], Ix = [["path", { d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" }]], Lx = [
	["path", { d: "M10 13H6" }],
	["path", { d: "M10 15v-4a2 2 0 0 0-4 0v4" }],
	["path", { d: "M14 14.5a.5.5 0 0 0 .5.5h1a2.5 2.5 0 0 0 2.5-2.5v-1A2.5 2.5 0 0 0 15.5 9h-1a.5.5 0 0 0-.5.5z" }],
	["rect", {
		x: "2",
		y: "5",
		width: "20",
		height: "14",
		rx: "2"
	}]
], Rx = [
	["path", { d: "M18 17.5a2.5 2.5 0 1 1-4 2.03V12" }],
	["path", { d: "M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M6 8h12" }],
	["path", { d: "M6.6 15.572A2 2 0 1 0 10 17v-5" }]
], zx = [["path", { d: "M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" }], ["path", { d: "m12 15 5 6H7Z" }]], Bx = [
	["circle", {
		cx: "12",
		cy: "13",
		r: "8"
	}],
	["path", { d: "M5 3 2 6" }],
	["path", { d: "m22 6-3-3" }],
	["path", { d: "M6.38 18.7 4 21" }],
	["path", { d: "M17.64 18.67 20 21" }],
	["path", { d: "m9 13 2 2 4-4" }]
], Vx = [
	["circle", {
		cx: "12",
		cy: "13",
		r: "8"
	}],
	["path", { d: "M5 3 2 6" }],
	["path", { d: "m22 6-3-3" }],
	["path", { d: "M6.38 18.7 4 21" }],
	["path", { d: "M17.64 18.67 20 21" }],
	["path", { d: "M9 13h6" }]
], Hx = [
	["path", { d: "M6.87 6.87a8 8 0 1 0 11.26 11.26" }],
	["path", { d: "M19.9 14.25a8 8 0 0 0-9.15-9.15" }],
	["path", { d: "m22 6-3-3" }],
	["path", { d: "M6.26 18.67 4 21" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M4 4 2 6" }]
], Ux = [
	["circle", {
		cx: "12",
		cy: "13",
		r: "8"
	}],
	["path", { d: "M5 3 2 6" }],
	["path", { d: "m22 6-3-3" }],
	["path", { d: "M6.38 18.7 4 21" }],
	["path", { d: "M17.64 18.67 20 21" }],
	["path", { d: "M12 10v6" }],
	["path", { d: "M9 13h6" }]
], Wx = [
	["circle", {
		cx: "12",
		cy: "13",
		r: "8"
	}],
	["path", { d: "M12 9v4l2 2" }],
	["path", { d: "M5 3 2 6" }],
	["path", { d: "m22 6-3-3" }],
	["path", { d: "M6.38 18.7 4 21" }],
	["path", { d: "M17.64 18.67 20 21" }]
], Gx = [
	["path", { d: "M11 21c0-2.5 2-2.5 2-5" }],
	["path", { d: "M16 21c0-2.5 2-2.5 2-5" }],
	["path", { d: "m19 8-.8 3a1.25 1.25 0 0 1-1.2 1H7a1.25 1.25 0 0 1-1.2-1L5 8" }],
	["path", { d: "M21 3a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z" }],
	["path", { d: "M6 21c0-2.5 2-2.5 2-5" }]
], Kx = [
	["path", { d: "M2 12h20" }],
	["path", { d: "M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4" }],
	["path", { d: "M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4" }],
	["path", { d: "M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1" }],
	["path", { d: "M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1" }]
], qx = [
	["path", { d: "M12 2v20" }],
	["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4" }],
	["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4" }],
	["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1" }],
	["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1" }]
], Jx = [
	["rect", {
		width: "6",
		height: "16",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "9",
		x: "14",
		y: "9",
		rx: "2"
	}],
	["path", { d: "M22 22H2" }]
], Yx = [
	["rect", {
		width: "16",
		height: "6",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["rect", {
		width: "9",
		height: "6",
		x: "9",
		y: "14",
		rx: "2"
	}],
	["path", { d: "M22 22V2" }]
], Xx = [
	["rect", {
		width: "6",
		height: "14",
		x: "4",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "14",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M17 22v-5" }],
	["path", { d: "M17 7V2" }],
	["path", { d: "M7 22v-3" }],
	["path", { d: "M7 5V2" }]
], Zx = [
	["rect", {
		width: "6",
		height: "14",
		x: "4",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "14",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M10 2v20" }],
	["path", { d: "M20 2v20" }]
], Qx = [
	["rect", {
		width: "6",
		height: "14",
		x: "4",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "14",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M4 2v20" }],
	["path", { d: "M14 2v20" }]
], $x = [
	["rect", {
		width: "6",
		height: "14",
		x: "2",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "16",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M12 2v20" }]
], eS = [
	["rect", {
		width: "6",
		height: "14",
		x: "2",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "12",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M22 2v20" }]
], tS = [
	["rect", {
		width: "6",
		height: "14",
		x: "6",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "16",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M2 2v20" }]
], nS = [
	["rect", {
		width: "6",
		height: "10",
		x: "9",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M4 22V2" }],
	["path", { d: "M20 22V2" }]
], rS = [
	["rect", {
		width: "6",
		height: "14",
		x: "3",
		y: "5",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "10",
		x: "15",
		y: "7",
		rx: "2"
	}],
	["path", { d: "M3 2v20" }],
	["path", { d: "M21 2v20" }]
], iS = [
	["rect", {
		width: "6",
		height: "16",
		x: "4",
		y: "6",
		rx: "2"
	}],
	["rect", {
		width: "6",
		height: "9",
		x: "14",
		y: "6",
		rx: "2"
	}],
	["path", { d: "M22 2H2" }]
], aS = [
	["rect", {
		width: "9",
		height: "6",
		x: "6",
		y: "14",
		rx: "2"
	}],
	["rect", {
		width: "16",
		height: "6",
		x: "6",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M2 2v20" }]
], oS = [
	["path", { d: "M22 17h-3" }],
	["path", { d: "M22 7h-5" }],
	["path", { d: "M5 17H2" }],
	["path", { d: "M7 7H2" }],
	["rect", {
		x: "5",
		y: "14",
		width: "14",
		height: "6",
		rx: "2"
	}],
	["rect", {
		x: "7",
		y: "4",
		width: "10",
		height: "6",
		rx: "2"
	}]
], sS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "14",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M2 20h20" }],
	["path", { d: "M2 10h20" }]
], cS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "14",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M2 14h20" }],
	["path", { d: "M2 4h20" }]
], lS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "16",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M2 12h20" }]
], uS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "12",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M2 22h20" }]
], dS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "16",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "6",
		rx: "2"
	}],
	["path", { d: "M2 2h20" }]
], fS = [
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "9",
		rx: "2"
	}],
	["path", { d: "M22 20H2" }],
	["path", { d: "M22 4H2" }]
], pS = [
	["rect", {
		width: "14",
		height: "6",
		x: "5",
		y: "15",
		rx: "2"
	}],
	["rect", {
		width: "10",
		height: "6",
		x: "7",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M2 21h20" }],
	["path", { d: "M2 3h20" }]
], mS = [
	["path", { d: "M10 10H6" }],
	["path", { d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" }],
	["path", { d: "M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14" }],
	["path", { d: "M8 8v4" }],
	["path", { d: "M9 18h6" }],
	["circle", {
		cx: "17",
		cy: "18",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "18",
		r: "2"
	}]
], hS = [["path", { d: "M16 12h3" }], ["path", { d: "M17.5 12a8 8 0 0 1-8 8A4.5 4.5 0 0 1 5 15.5c0-6 8-4 8-8.5a3 3 0 1 0-6 0c0 3 2.5 8.5 12 13" }]], gS = [["path", { d: "M10 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5" }], ["path", { d: "M22 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5" }]], _S = [
	["path", { d: "M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8" }],
	["path", { d: "M10 5H8a2 2 0 0 0 0 4h.68" }],
	["path", { d: "M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8" }],
	["path", { d: "M14 5h2a2 2 0 0 1 0 4h-.68" }],
	["path", { d: "M18 22H6" }],
	["path", { d: "M9 2h6" }]
], vS = [
	["path", { d: "M12 6v16" }],
	["path", { d: "m19 13 2-1a9 9 0 0 1-18 0l2 1" }],
	["path", { d: "M9 11h6" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "2"
	}]
], yS = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }], ["path", { d: "M3 11a10 10 0 0 1 10 10" }]], bS = [
	["path", { d: "M2 12 7 2" }],
	["path", { d: "m7 12 5-10" }],
	["path", { d: "m12 12 5-10" }],
	["path", { d: "m17 12 5-10" }],
	["path", { d: "M4.5 7h15" }],
	["path", { d: "M12 16v6" }]
], xS = [
	["path", { d: "M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4" }],
	["path", { d: "M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z" }],
	["path", { d: "M9 12v5" }],
	["path", { d: "M15 12v5" }],
	["path", { d: "M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1" }]
], SS = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m14.31 8 5.74 9.94" }],
	["path", { d: "M9.69 8h11.48" }],
	["path", { d: "m7.38 12 5.74-9.94" }],
	["path", { d: "M9.69 16 3.95 6.06" }],
	["path", { d: "M14.31 16H2.83" }],
	["path", { d: "m16.62 12-5.74 9.94" }]
], CS = [
	["path", { d: "M10 8h.01" }],
	["path", { d: "M13.354 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M6 8h.01" }]
], wS = [
	["path", { d: "M10 8h.01" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }],
	["path", { d: "M22 11V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9" }],
	["path", { d: "M6 8h.01" }]
], TS = [
	["path", { d: "M10 8h.01" }],
	["path", { d: "M12.5 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4.5" }],
	["path", { d: "m16.5 14.5 5 5" }],
	["path", { d: "m21.5 14.5-5 5" }],
	["path", { d: "M6 8h.01" }]
], ES = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M6 8h.01" }],
	["path", { d: "M10 8h.01" }],
	["path", { d: "M14 8h.01" }]
], DS = [
	["path", { d: "M13.354 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7" }],
	["path", { d: "M14 4v4" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M18 4v4" }],
	["path", { d: "M22 8H2" }]
], OS = [
	["path", { d: "M14 4v4" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M18 4v4" }],
	["path", { d: "M19 14v6" }],
	["path", { d: "M2 8h20" }],
	["path", { d: "M22 11V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9" }]
], kS = [
	["path", { d: "M12.5 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4.5" }],
	["path", { d: "M14 4v4" }],
	["path", { d: "m16.5 14.5 5 5" }],
	["path", { d: "M18 4v4" }],
	["path", { d: "M2 8h20" }],
	["path", { d: "m21.5 14.5-5 5" }]
], AS = [
	["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2"
	}],
	["path", { d: "M14 4v4" }],
	["path", { d: "M18 4v4" }],
	["path", { d: "M2 8h20" }]
], jS = [["path", { d: "M12 6.528V3a1 1 0 0 1 1-1" }], ["path", { d: "M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21" }]], MS = [
	["path", { d: "M12 13v8" }],
	["path", { d: "M20 8v11a2 2 0 0 1-2 2h-.343" }],
	["path", { d: "M4 8v11a2 2 0 0 0 2 2h.343" }],
	["path", { d: "m9 18 3 3 3-3" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "5",
		rx: "1"
	}]
], NS = [
	["path", { d: "M12 13v8" }],
	["path", { d: "M20 8v11a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M4 8v11a2 2 0 0 0 2 2h2" }],
	["path", { d: "m9 16 3-3 3 3" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "5",
		rx: "1"
	}]
], PS = [
	["rect", {
		width: "20",
		height: "5",
		x: "2",
		y: "3",
		rx: "1"
	}],
	["path", { d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }],
	["path", { d: "m9.5 17 5-5" }],
	["path", { d: "m9.5 12 5 5" }]
], FS = [
	["rect", {
		width: "20",
		height: "5",
		x: "2",
		y: "3",
		rx: "1"
	}],
	["path", { d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }],
	["path", { d: "M10 12h4" }]
], IS = [
	["path", { d: "M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" }],
	["path", { d: "M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" }],
	["path", { d: "M5 18v2" }],
	["path", { d: "M19 18v2" }]
], LS = [
	["path", { d: "M11 10h8" }],
	["path", { d: "M11 14h8" }],
	["path", { d: "M17 20V10a6 6 0 0 0-12 0" }]
], RS = [["path", { d: "M14 8a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h3.293a.707.707 0 0 1 .5 1.207l-6.939 6.939a1.207 1.207 0 0 1-1.708 0l-6.94-6.94a.707.707 0 0 1 .5-1.206H8a1 1 0 0 0 1-1V9a1 1 0 0 1 1-1z" }], ["path", { d: "M9 4h6" }]], zS = [["path", { d: "M9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 0 1 1h3.293a.707.707 0 0 1 .5 1.207l-7.086 7.086a1 1 0 0 1-1.414 0l-7.086-7.086a.707.707 0 0 1 .5-1.207H8a1 1 0 0 0 1-1z" }]], BS = [["path", { d: "M13 9a1 1 0 0 1-1-1V4.707a.707.707 0 0 0-1.207-.5l-6.94 6.94a1.207 1.207 0 0 0 0 1.707l6.94 6.94a.707.707 0 0 0 1.207-.5V16a1 1 0 0 1 1-1h2a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1z" }], ["path", { d: "M20 9v6" }]], VS = [["path", { d: "M10.793 19.793a.707.707 0 0 0 1.207-.5V16a1 1 0 0 1 1-1h6a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-6a1 1 0 0 1-1-1V4.707a.707.707 0 0 0-1.207-.5l-6.94 6.94a1.207 1.207 0 0 0 0 1.707z" }]], HS = [["path", { d: "M11 9a1 1 0 0 0 1-1V4.707a.707.707 0 0 1 1.207-.5l6.94 6.94a1.207 1.207 0 0 1 0 1.707l-6.94 6.94a.707.707 0 0 1-1.207-.5V16a1 1 0 0 0-1-1H9a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" }], ["path", { d: "M4 9v6" }]], US = [["path", { d: "M13.207 19.793a.707.707 0 0 1-1.207-.5V16a1 1 0 0 0-1-1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h6a1 1 0 0 0 1-1V4.707a.707.707 0 0 1 1.207-.5l6.94 6.94a1.207 1.207 0 0 1 0 1.707z" }]], WS = [["path", { d: "M14 16a1 1 0 0 0 1-1v-2a1 1 0 0 1 1-1h3.293a.707.707 0 0 0 .5-1.207l-6.939-6.939a1.207 1.207 0 0 0-1.708 0l-6.94 6.94a.707.707 0 0 0 .5 1.206H8a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1z" }], ["path", { d: "M9 20h6" }]], GS = [["path", { d: "M9 19a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-6a1 1 0 0 1 1-1h3.293a.707.707 0 0 0 .5-1.207l-7.086-7.086a1 1 0 0 0-1.414 0l-7.086 7.086a.707.707 0 0 0 .5 1.207H8a1 1 0 0 1 1 1z" }]], KS = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["rect", {
		x: "15",
		y: "4",
		width: "4",
		height: "6",
		ry: "2"
	}],
	["path", { d: "M17 20v-6h-2" }],
	["path", { d: "M15 20h4" }]
], qS = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["path", { d: "M17 10V4h-2" }],
	["path", { d: "M15 10h4" }],
	["rect", {
		x: "15",
		y: "14",
		width: "4",
		height: "6",
		ry: "2"
	}]
], JS = [
	["path", { d: "M19 3H5" }],
	["path", { d: "M12 21V7" }],
	["path", { d: "m6 15 6 6 6-6" }]
], YS = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["path", { d: "M20 8h-5" }],
	["path", { d: "M15 10V6.5a2.5 2.5 0 0 1 5 0V10" }],
	["path", { d: "M15 14h5l-5 6h5" }]
], XS = [["path", { d: "M17 7 7 17" }], ["path", { d: "M17 17H7V7" }]], ZS = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["path", { d: "M11 4h4" }],
	["path", { d: "M11 8h7" }],
	["path", { d: "M11 12h10" }]
], QS = [["path", { d: "m7 7 10 10" }], ["path", { d: "M17 7v10H7" }]], $S = [
	["path", { d: "M12 2v14" }],
	["path", { d: "m19 9-7 7-7-7" }],
	["circle", {
		cx: "12",
		cy: "21",
		r: "1"
	}]
], eC = [
	["path", { d: "M12 17V3" }],
	["path", { d: "m6 11 6 6 6-6" }],
	["path", { d: "M19 21H5" }]
], tC = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["path", { d: "m21 8-4-4-4 4" }],
	["path", { d: "M17 4v16" }]
], nC = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 20V4" }],
	["path", { d: "M11 4h10" }],
	["path", { d: "M11 8h7" }],
	["path", { d: "M11 12h4" }]
], rC = [
	["path", { d: "m3 16 4 4 4-4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M15 4h5l-5 6h5" }],
	["path", { d: "M15 20v-3.5a2.5 2.5 0 0 1 5 0V20" }],
	["path", { d: "M20 18h-5" }]
], iC = [["path", { d: "M12 5v14" }], ["path", { d: "m19 12-7 7-7-7" }]], aC = [
	["path", { d: "m9 6-6 6 6 6" }],
	["path", { d: "M3 12h14" }],
	["path", { d: "M21 19V5" }]
], oC = [
	["path", { d: "M3 19V5" }],
	["path", { d: "m13 6-6 6 6 6" }],
	["path", { d: "M7 12h14" }]
], sC = [
	["path", { d: "M8 3 4 7l4 4" }],
	["path", { d: "M4 7h16" }],
	["path", { d: "m16 21 4-4-4-4" }],
	["path", { d: "M20 17H4" }]
], cC = [["path", { d: "m12 19-7-7 7-7" }], ["path", { d: "M19 12H5" }]], lC = [
	["path", { d: "M3 5v14" }],
	["path", { d: "M21 12H7" }],
	["path", { d: "m15 18 6-6-6-6" }]
], uC = [
	["path", { d: "m16 3 4 4-4 4" }],
	["path", { d: "M20 7H4" }],
	["path", { d: "m8 21-4-4 4-4" }],
	["path", { d: "M4 17h16" }]
], dC = [
	["path", { d: "M17 12H3" }],
	["path", { d: "m11 18 6-6-6-6" }],
	["path", { d: "M21 5v14" }]
], fC = [["path", { d: "M5 12h14" }], ["path", { d: "m12 5 7 7-7 7" }]], pC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["rect", {
		x: "15",
		y: "4",
		width: "4",
		height: "6",
		ry: "2"
	}],
	["path", { d: "M17 20v-6h-2" }],
	["path", { d: "M15 20h4" }]
], mC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M17 10V4h-2" }],
	["path", { d: "M15 10h4" }],
	["rect", {
		x: "15",
		y: "14",
		width: "4",
		height: "6",
		ry: "2"
	}]
], hC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M20 8h-5" }],
	["path", { d: "M15 10V6.5a2.5 2.5 0 0 1 5 0V10" }],
	["path", { d: "M15 14h5l-5 6h5" }]
], gC = [
	["path", { d: "m21 16-4 4-4-4" }],
	["path", { d: "M17 20V4" }],
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }]
], _C = [
	["path", { d: "m5 9 7-7 7 7" }],
	["path", { d: "M12 16V2" }],
	["circle", {
		cx: "12",
		cy: "21",
		r: "1"
	}]
], vC = [
	["path", { d: "m18 9-6-6-6 6" }],
	["path", { d: "M12 3v14" }],
	["path", { d: "M5 21h14" }]
], yC = [["path", { d: "M7 17V7h10" }], ["path", { d: "M17 17 7 7" }]], bC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M11 12h4" }],
	["path", { d: "M11 16h7" }],
	["path", { d: "M11 20h10" }]
], xC = [["path", { d: "M7 7h10v10" }], ["path", { d: "M7 17 17 7" }]], SC = [
	["path", { d: "M5 3h14" }],
	["path", { d: "m18 13-6-6-6 6" }],
	["path", { d: "M12 7v14" }]
], CC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M11 12h10" }],
	["path", { d: "M11 16h7" }],
	["path", { d: "M11 20h4" }]
], wC = [
	["path", { d: "m3 8 4-4 4 4" }],
	["path", { d: "M7 4v16" }],
	["path", { d: "M15 4h5l-5 6h5" }],
	["path", { d: "M15 20v-3.5a2.5 2.5 0 0 1 5 0V20" }],
	["path", { d: "M20 18h-5" }]
], TC = [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]], EC = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M12 16v6" }],
	["path", { d: "M12 2v6" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }],
	["path", { d: "m9 19 3 3 3-3" }],
	["path", { d: "m9 5 3-3 3 3" }]
], DC = [
	["path", { d: "M12 10V8" }],
	["path", { d: "M12 16v-2" }],
	["path", { d: "M12 22v-2" }],
	["path", { d: "M12 4V2" }],
	["path", { d: "m19 15 3-3-3-3" }],
	["path", { d: "M22 12h-6" }],
	["path", { d: "m5 15-3-3 3-3" }],
	["path", { d: "M8 12H2" }]
], OC = [
	["path", { d: "M12 16v6" }],
	["path", { d: "M12 2v6" }],
	["path", { d: "m15 19-3 3-3-3" }],
	["path", { d: "m15 5-3-3-3 3" }],
	["path", { d: "M22 12H2" }]
], kC = [
	["path", { d: "M12 22V2" }],
	["path", { d: "m19 15 3-3-3-3" }],
	["path", { d: "M22 12h-6" }],
	["path", { d: "m5 15-3-3 3-3" }],
	["path", { d: "M8 12H2" }]
], AC = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M12 22v-6" }],
	["path", { d: "M12 8V2" }],
	["path", { d: "m15 19-3-3-3 3" }],
	["path", { d: "m15 5-3 3-3-3" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }]
], jC = [
	["path", { d: "M12 10V8" }],
	["path", { d: "M12 16v-2" }],
	["path", { d: "M12 22v-2" }],
	["path", { d: "M12 4V2" }],
	["path", { d: "M16 12h6" }],
	["path", { d: "m19 15-3-3 3-3" }],
	["path", { d: "M2 12h6" }],
	["path", { d: "m5 15 3-3-3-3" }]
], MC = [
	["path", { d: "M12 22v-6" }],
	["path", { d: "M12 8V2" }],
	["path", { d: "m15 19-3-3-3 3" }],
	["path", { d: "m15 5-3 3-3-3" }],
	["path", { d: "M22 12H2" }]
], NC = [
	["path", { d: "M12 22V2" }],
	["path", { d: "M16 12h6" }],
	["path", { d: "m19 15-3-3 3-3" }],
	["path", { d: "M2 12h6" }],
	["path", { d: "m5 15 3-3-3-3" }]
], PC = [
	["path", { d: "m4 6 3-3 3 3" }],
	["path", { d: "M7 17V3" }],
	["path", { d: "m14 6 3-3 3 3" }],
	["path", { d: "M17 17V3" }],
	["path", { d: "M4 21h16" }]
], FC = [
	["path", { d: "M12 5v14" }],
	["path", { d: "m18.065 8.496-12.125 7" }],
	["path", { d: "m5.94 8.504 12.125 7" }]
], IC = [
	["path", { d: "M12 2v8" }],
	["path", { d: "m14.5 15 7 4" }],
	["path", { d: "m14.5 19 7-4" }],
	["path", { d: "M18 13v8" }],
	["path", { d: "m2.5 15 7 4" }],
	["path", { d: "m2.5 19 7-4" }],
	["path", { d: "M6 13v8" }],
	["path", { d: "m8.5 4 7 4" }],
	["path", { d: "m8.5 8 7-4" }]
], LC = [["path", { d: "M12.983 21.186a1 1 0 0 1-1.966 0 10 10 0 0 0-8.203-8.203 1 1 0 0 1 0-1.966 10 10 0 0 0 8.203-8.203 1 1 0 0 1 1.966 0 10 10 0 0 0 8.203 8.203 1 1 0 0 1 0 1.966 10 10 0 0 0-8.203 8.203" }]], RC = [["circle", {
	cx: "12",
	cy: "12",
	r: "4"
}], ["path", { d: "M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" }]], zC = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["path", { d: "M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5" }],
	["path", { d: "M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5" }]
], BC = [
	["path", { d: "M10 10v11" }],
	["path", { d: "M10 3v1.35" }],
	["path", { d: "M14 14v1" }],
	["path", { d: "M14 8v.35" }],
	["path", { d: "M18 5v7.35" }],
	["path", { d: "M2 10v3" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M22 10v3" }],
	["path", { d: "M6 6v11" }]
], VC = [
	["path", { d: "M10 3v18" }],
	["path", { d: "M14 8v6.35" }],
	["path", { d: "m17 17 5 5" }],
	["path", { d: "M18 5v8.1" }],
	["path", { d: "M2 10v3" }],
	["path", { d: "M22 10v3" }],
	["path", { d: "m22 17-5 5" }],
	["path", { d: "M6 6v11" }]
], HC = [
	["path", { d: "M2 10v3" }],
	["path", { d: "M6 6v11" }],
	["path", { d: "M10 3v18" }],
	["path", { d: "M14 8v7" }],
	["path", { d: "M18 5v13" }],
	["path", { d: "M22 10v3" }]
], UC = [["path", { d: "M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2" }]], WC = [["path", { d: "M13.465 3.464a5 5 0 0 1 7.07 0 5 5 0 0 1 0 7.072c-1.204 1.203-2.38 2.89-2.614 4.577A8 8 0 1 1 8.886 6.08c1.687-.235 3.375-1.41 4.579-2.615" }], ["circle", {
	cx: "10",
	cy: "14",
	r: "3"
}]], GC = [["path", { d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" }], ["circle", {
	cx: "12",
	cy: "8",
	r: "6"
}]], KC = [["path", { d: "m14 12-8.381 8.38a1 1 0 0 1-3.001-3L11 9" }], ["path", { d: "M15 15.5a.5.5 0 0 0 .5.5A6.5 6.5 0 0 0 22 9.5a.5.5 0 0 0-.5-.5h-1.672a2 2 0 0 1-1.414-.586l-5.062-5.062a1.205 1.205 0 0 0-1.704 0L9.352 5.648a1.205 1.205 0 0 0 0 1.704l5.062 5.062A2 2 0 0 1 15 13.828z" }]], qC = [
	["path", { d: "M13.5 10.5 15 9" }],
	["path", { d: "M4 4v15a1 1 0 0 0 1 1h15" }],
	["path", { d: "M4.293 19.707 6 18" }],
	["path", { d: "m9 15 1.5-1.5" }]
], JC = [["path", { d: "M12 4v16" }], ["path", { d: "M18 20v-8a6 6 0 0 0-12 0v8" }]], YC = [
	["path", { d: "M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5" }],
	["path", { d: "M15 12h.01" }],
	["path", { d: "M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1" }],
	["path", { d: "M9 12h.01" }]
], XC = [
	["path", { d: "M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" }],
	["path", { d: "M8 10h8" }],
	["path", { d: "M8 18h8" }],
	["path", { d: "M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6" }],
	["path", { d: "M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" }]
], ZC = [["path", { d: "M2.795 16.804c-.789-.79-1.09-2.018-.442-2.928 1.933-2.713 4.414-1.05 6.145-5.378 1.868-4.67 4.608-2.366 6.592-6.107.218-.412.78-.53 1.11-.2l5.005 5.005c.789.79 1.09 2.018.442 2.928-1.933 2.713-4.414 1.05-6.145 5.378-1.868 4.67-4.608 2.366-6.591 6.107-.22.412-.78.53-1.11.2z" }], ["path", { d: "M4.5 18.5c2-5 5-2 7-7s5-2 7-7" }]], QC = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M12 7v10" }],
	["path", { d: "M15.4 10a4 4 0 1 0 0 4" }]
], $C = [["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }], ["path", { d: "m16 9-5.5 5.5L8 12" }]], ew = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" }],
	["path", { d: "M12 18V6" }]
], tw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M7 12h5" }],
	["path", { d: "M15 9.4a4 4 0 1 0 0 5.2" }]
], nw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "16",
		y2: "16"
	}]
], rw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M8 8h8" }],
	["path", { d: "M8 12h8" }],
	["path", { d: "m13 17-5-1h1a4 4 0 0 0 0-8" }]
], iw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["line", {
		x1: "12",
		x2: "12",
		y1: "16",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "8",
		y2: "8"
	}]
], aw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "m9 8 3 3v7" }],
	["path", { d: "m12 11 3-3" }],
	["path", { d: "M9 12h6" }],
	["path", { d: "M9 16h6" }]
], ow = [["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }], ["line", {
	x1: "8",
	x2: "16",
	y1: "12",
	y2: "12"
}]], sw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "M9 9h.01" }],
	["path", { d: "M15 15h.01" }]
], cw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "16"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12"
	}]
], lw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M8 12h4" }],
	["path", { d: "M10 16V9.5a2.5 2.5 0 0 1 5 0" }],
	["path", { d: "M8 16h7" }]
], uw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
	["path", { d: "M12 17h.01" }]
], dw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M9 16h5" }],
	["path", { d: "M9 12h5a2 2 0 1 0 0-4h-3v9" }]
], fw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["path", { d: "M11 17V8h4" }],
	["path", { d: "M11 12h3" }],
	["path", { d: "M9 16h4" }]
], pw = [
	["path", { d: "M11 7v10a5 5 0 0 0 5-5" }],
	["path", { d: "m15 8-6 3" }],
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }]
], mw = [
	["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }],
	["line", {
		x1: "15",
		x2: "9",
		y1: "9",
		y2: "15"
	}],
	["line", {
		x1: "9",
		x2: "15",
		y1: "9",
		y2: "15"
	}]
], hw = [["path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" }]], gw = [
	["path", { d: "M22 18H6a2 2 0 0 1-2-2V7a2 2 0 0 0-2-2" }],
	["path", { d: "M17 14V4a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v10" }],
	["rect", {
		width: "13",
		height: "8",
		x: "8",
		y: "6",
		rx: "1"
	}],
	["circle", {
		cx: "18",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "9",
		cy: "20",
		r: "2"
	}]
], _w = [
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M7.757 13.243a2 6 45 1 0 8.486-8.486 2 6 45 1 0-8.486 8.486" }],
	["circle", {
		cx: "12",
		cy: "9",
		r: "6"
	}]
], vw = [
	["path", { d: "M12 8v14" }],
	["path", { d: "M16 15v7" }],
	["path", { d: "M18 15V8A6 6 0 0 0 6 8h12" }],
	["path", { d: "M20 15v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M6 8v7" }],
	["path", { d: "M8 15v7" }]
], yw = [
	["path", { d: "M12 16v1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v1" }],
	["path", { d: "M12 6a2 2 0 0 1 2 2" }],
	["path", { d: "M18 8c0 4-3.5 8-6 8s-6-4-6-8a6 6 0 0 1 12 0" }]
], bw = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M4.929 4.929 19.07 19.071" }]], xw = [["path", { d: "M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5" }], ["path", { d: "M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11" }]], Sw = [
	["path", { d: "M10 10.01h.01" }],
	["path", { d: "M10 14.01h.01" }],
	["path", { d: "M14 10.01h.01" }],
	["path", { d: "M14 14.01h.01" }],
	["path", { d: "M18 6v12" }],
	["path", { d: "M6 6v12" }],
	["rect", {
		x: "2",
		y: "6",
		width: "20",
		height: "12",
		rx: "2"
	}]
], Cw = [["path", { d: "M6 5a2 2 0 0 1 4 0v12a4 4 0 0 0 8 0 2 2 0 0 0-4 0" }], ["path", { d: "M6 9h12" }]], ww = [
	["path", { d: "M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5" }],
	["path", { d: "m16 19 3 3 3-3" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M6 12h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], Tw = [
	["path", { d: "M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M19 22v-6" }],
	["path", { d: "m22 19-3-3-3 3" }],
	["path", { d: "M6 12h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], Ew = [
	["path", { d: "M11.748 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4.875" }],
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M6 12h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], Dw = [
	["path", { d: "M13 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5" }],
	["path", { d: "m17 17 5 5" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "m22 17-5 5" }],
	["path", { d: "M6 12h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], Ow = [
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		rx: "2"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["path", { d: "M6 12h.01M18 12h.01" }]
], kw = [
	["path", { d: "M3 5v14" }],
	["path", { d: "M8 5v14" }],
	["path", { d: "M12 5v14" }],
	["path", { d: "M17 5v14" }],
	["path", { d: "M21 5v14" }]
], Aw = [
	["path", { d: "M10.5 2a34.5 34.5 0 0 0 0 20" }],
	["path", { d: "M13.5 2a34.5 34.5 0 0 1 0 20" }],
	["path", { d: "M4.67 17h14.67" }],
	["path", { d: "M4.67 7h14.67" }],
	["path", { d: "M6.23 3.06a19 19 0 0 0 0 17.88A2 2 0 0 0 8 22h8a2 2 0 0 0 1.77-1.06 19 19 0 0 0 0-17.88A2 2 0 0 0 16 2H8a2 2 0 0 0-1.77 1.06" }]
], jw = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M2 12A10 10 0 0 0 12 2" }],
	["path", { d: "M22 12a10 10 0 0 0-10 10" }],
	["path", { d: "m11.5 8.5-2-2" }],
	["path", { d: "m14.5 17.5-2-2" }],
	["path", { d: "m17.5 14.5-2-2" }],
	["path", { d: "m8.5 11.5-2-2" }]
], Mw = [
	["path", { d: "M4 20h16" }],
	["path", { d: "m6 16 6-12 6 12" }],
	["path", { d: "M8 12h8" }]
], Nw = [
	["path", { d: "M19 4.9 5 19.1" }],
	["path", { d: "M2 12A10 10 0 0 0 12 2" }],
	["path", { d: "M22 12a10 10 0 0 0-10 10" }],
	["path", { d: "m5 4.9 14 14.2" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], Pw = [
	["path", { d: "M10 4 8 6" }],
	["path", { d: "M17 19v2" }],
	["path", { d: "M2 12h20" }],
	["path", { d: "M7 19v2" }],
	["path", { d: "M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" }]
], Fw = [
	["path", { d: "m11 7-3 5h4l-3 5" }],
	["path", { d: "M14.856 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.935" }],
	["path", { d: "M22 14v-4" }],
	["path", { d: "M5.14 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2.936" }]
], Iw = [
	["path", { d: "M10 16h.01" }],
	["path", { d: "M10 8v4" }],
	["path", { d: "M14 6h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M22 14v-4" }],
	["path", { d: "M6 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" }]
], Lw = [
	["path", { d: "M10 10v4" }],
	["path", { d: "M14 10v4" }],
	["path", { d: "M22 14v-4" }],
	["path", { d: "M6 10v4" }],
	["rect", {
		x: "2",
		y: "6",
		width: "16",
		height: "12",
		rx: "2"
	}]
], Rw = [
	["path", { d: "M22 14v-4" }],
	["path", { d: "M6 14v-4" }],
	["rect", {
		x: "2",
		y: "6",
		width: "16",
		height: "12",
		rx: "2"
	}]
], zw = [
	["path", { d: "M10 14v-4" }],
	["path", { d: "M22 14v-4" }],
	["path", { d: "M6 14v-4" }],
	["rect", {
		x: "2",
		y: "6",
		width: "16",
		height: "12",
		rx: "2"
	}]
], Bw = [
	["path", { d: "M10 9v6" }],
	["path", { d: "M12.543 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3.605" }],
	["path", { d: "M22 14v-4" }],
	["path", { d: "M7 12h6" }],
	["path", { d: "M7.606 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.606" }]
], Vw = [["path", { d: "M22 14v-4" }], ["rect", {
	x: "2",
	y: "6",
	width: "16",
	height: "12",
	rx: "2"
}]], Hw = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M19.07 4.93A10 4 135 0 0 4.93 19.07 10 4 135 0 0 19.07 4.93" }]], Uw = [
	["path", { d: "M4.5 3h15" }],
	["path", { d: "M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3" }],
	["path", { d: "M6 14h12" }]
], Ww = [
	["path", { d: "M9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22a13.96 13.96 0 0 0 9.9-4.1" }],
	["path", { d: "M10.75 5.093A6 6 0 0 1 22 8c0 2.411-.61 4.68-1.683 6.66" }],
	["path", { d: "M5.341 10.62a4 4 0 0 0 6.487 1.208M10.62 5.341a4 4 0 0 1 2.039 2.04" }],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], Gw = [["path", { d: "M10.165 6.598C9.954 7.478 9.64 8.36 9 9s-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402" }], ["path", { d: "M5.341 10.62a4 4 0 1 0 5.279-5.28" }]], Kw = [
	["path", { d: "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" }],
	["path", { d: "M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" }],
	["path", { d: "M12 4v6" }],
	["path", { d: "M2 18h20" }]
], qw = [
	["path", { d: "M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" }],
	["path", { d: "M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" }],
	["path", { d: "M3 18h18" }]
], Jw = [
	["path", { d: "M2 4v16" }],
	["path", { d: "M2 8h18a2 2 0 0 1 2 2v10" }],
	["path", { d: "M2 17h20" }],
	["path", { d: "M6 8v9" }]
], Yw = [
	["path", { d: "M11.771 6.109a2.5 2.5 0 0 1 3.12 3.12" }],
	["path", { d: "M17.852 12.185a6.5 6.5 0 0 0-9.035-9.04" }],
	["path", { d: "M18.013 18.013C15.029 20.349 10.831 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5" }],
	["path", { d: "m18.5 6 2.19 4.5a6.48 6.48 0 0 1-.139 4.393" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M6.355 6.37a7 7 0 0 0-.075.23c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c3.356 0 6.993-1.267 9.85-3.151" }]
], Xw = [
	["path", { d: "M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3" }],
	["path", { d: "m18.5 6 1.754 3.5a6.48 6.48 0 0 1-1.854 8.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5" }],
	["circle", {
		cx: "12.5",
		cy: "8.5",
		r: "2.5"
	}]
], Zw = [
	["path", { d: "M13 13v5" }],
	["path", { d: "M17 11.47V8" }],
	["path", { d: "M17 11h1a3 3 0 0 1 2.745 4.211" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3" }],
	["path", { d: "M7.536 7.535C6.766 7.649 6.154 8 5.5 8a2.5 2.5 0 0 1-1.768-4.268" }],
	["path", { d: "M8.727 3.204C9.306 2.767 9.885 2 11 2c1.56 0 2 1.5 3 1.5s1.72-.5 2.5-.5a1 1 0 1 1 0 5c-.78 0-1.5-.5-2.5-.5a3.2 3.2 0 0 0-.842.12" }],
	["path", { d: "M9 14.6V18" }]
], Qw = [
	["path", { d: "M17 11h1a3 3 0 0 1 0 6h-1" }],
	["path", { d: "M9 12v6" }],
	["path", { d: "M13 12v6" }],
	["path", { d: "M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5" }],
	["path", { d: "M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" }]
], $w = [["path", { d: "M3 16h10" }], ["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7" }]], eT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "m15 8 2 2 4-4" }],
	["path", { d: "M16.86 4.482A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" }],
	["path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673c-.531-.548-1.075-1.109-1.537-1.873" }]
], tT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "M11.68 2.009A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673c-.824-.85-1.678-1.731-2.21-3.348" }],
	["circle", {
		cx: "18",
		cy: "5",
		r: "3"
	}]
], nT = [
	["path", { d: "M18.518 17.347A7 7 0 0 1 14 19" }],
	["path", { d: "M18.8 4A11 11 0 0 1 20 9" }],
	["path", { d: "M9 9h.01" }],
	["circle", {
		cx: "20",
		cy: "16",
		r: "2"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "7"
	}],
	["rect", {
		x: "4",
		y: "16",
		width: "10",
		height: "6",
		rx: "2"
	}]
], rT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "M15 8h6" }],
	["path", { d: "M16.243 3.757A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673A9.4 9.4 0 0 1 18.667 12" }]
], iT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05" }]
], aT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "M15 8h6" }],
	["path", { d: "M18 5v6" }],
	["path", { d: "M20.002 14.464a9 9 0 0 0 .738.863A1 1 0 0 1 20 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 8.75-5.332" }]
], oT = [
	["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
	["path", { d: "M22 8c0-2.3-.8-4.3-2-6" }],
	["path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" }],
	["path", { d: "M4 2C2.8 3.7 2 5.7 2 8" }]
], sT = [["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }], ["path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" }]], cT = [
	["rect", {
		width: "13",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["path", { d: "m22 15-3-3 3-3" }],
	["rect", {
		width: "13",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}]
], lT = [
	["rect", {
		width: "7",
		height: "13",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["path", { d: "m9 22 3-3 3 3" }],
	["rect", {
		width: "7",
		height: "13",
		x: "14",
		y: "3",
		rx: "1"
	}]
], uT = [
	["rect", {
		width: "13",
		height: "7",
		x: "8",
		y: "3",
		rx: "1"
	}],
	["path", { d: "m2 9 3 3-3 3" }],
	["rect", {
		width: "13",
		height: "7",
		x: "8",
		y: "14",
		rx: "1"
	}]
], dT = [
	["rect", {
		width: "7",
		height: "13",
		x: "3",
		y: "8",
		rx: "1"
	}],
	["path", { d: "m15 2-3 3-3-3" }],
	["rect", {
		width: "7",
		height: "13",
		x: "14",
		y: "8",
		rx: "1"
	}]
], fT = [
	["path", { d: "M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1" }],
	["path", { d: "M15 14a5 5 0 0 0-7.584 2" }],
	["path", { d: "M9.964 6.825C8.019 7.977 9.5 13 8 15" }]
], pT = [
	["path", { d: "M2 14c.6.5 1.2 1 2.5 1 .633 0 1.106-.128 1.5-.32" }],
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M2 7.383C4.583 5.313 6.397 3 10 3c1.984 0 3.63 1.083 3.946 2.504.06.27-.17.496-.446.496a1 1 0 1 0 0 9c3 0 3-2 6-2 1.3 0 1.9.5 2.5 1" }]
], mT = [
	["path", { d: "M10 10h4" }],
	["path", { d: "M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3" }],
	["path", { d: "M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z" }],
	["path", { d: "M22 16H2" }],
	["path", { d: "M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z" }],
	["path", { d: "M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3" }]
], hT = [
	["circle", {
		cx: "12",
		cy: "11.9",
		r: "2"
	}],
	["path", { d: "M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6" }],
	["path", { d: "m8.9 10.1 1.4.8" }],
	["path", { d: "M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5" }],
	["path", { d: "m15.1 10.1-1.4.8" }],
	["path", { d: "M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2" }],
	["path", { d: "M12 13.9v1.6" }],
	["path", { d: "M13.5 5.4q-1.5-.3-3 0" }],
	["path", { d: "M17 16.4c.7-.7 1.2-1.6 1.5-2.5" }],
	["path", { d: "M5.5 13.9c.3.9.8 1.8 1.5 2.5" }]
], gT = [
	["path", { d: "M16 7h.01" }],
	["path", { d: "M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" }],
	["path", { d: "m20 7 2 .5-2 .5" }],
	["path", { d: "M10 18v3" }],
	["path", { d: "M14 17.75V21" }],
	["path", { d: "M7 18a6 6 0 0 0 3.84-10.61" }]
], _T = [
	["path", { d: "M12 18v4" }],
	["path", { d: "m17 18 1.956-11.468" }],
	["path", { d: "m3 8 7.82-5.615a2 2 0 0 1 2.36 0L21 8" }],
	["path", { d: "M4 18h16" }],
	["path", { d: "M7 18 5.044 6.532" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "2"
	}]
], vT = [["path", { d: "M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727" }]], yT = [["circle", {
	cx: "15",
	cy: "9",
	r: "7"
}], ["circle", {
	cx: "9",
	cy: "15",
	r: "7"
}]], bT = [
	["rect", {
		x: "14",
		y: "14",
		width: "4",
		height: "6",
		rx: "2"
	}],
	["rect", {
		x: "6",
		y: "4",
		width: "4",
		height: "6",
		rx: "2"
	}],
	["path", { d: "M6 20h4" }],
	["path", { d: "M14 10h4" }],
	["path", { d: "M6 14h2v6" }],
	["path", { d: "M14 4h2v6" }]
], xT = [
	["path", { d: "M8 14a2 2 0 0 0-1.963 1.615l-1.018 5.193A1 1 0 0 0 6 22h12a1 1 0 0 0 .981-1.192l-1.018-5.193A2 2 0 0 0 16 14z" }],
	["path", { d: "m17 2-1 12" }],
	["path", { d: "M8.006 14 7 2" }],
	["path", { d: "M7.565 8.787A5 5 0 0 0 12 8a5 5 0 0 1 4.56-.75" }],
	["path", { d: "M19 2H5a2 2 0 0 0-2 2v5a2 2 0 0 0 .688 1.5" }],
	["path", { d: "M12 18h.01" }]
], ST = [
	["path", { d: "M3 3h18" }],
	["path", { d: "M20 7H8" }],
	["path", { d: "M20 11H8" }],
	["path", { d: "M10 19h10" }],
	["path", { d: "M8 15h12" }],
	["path", { d: "M4 3v14" }],
	["circle", {
		cx: "4",
		cy: "19",
		r: "2"
	}]
], CT = [["path", { d: "M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2" }], ["rect", {
	x: "14",
	y: "2",
	width: "8",
	height: "8",
	rx: "1"
}]], wT = [
	["path", { d: "m7 7 10 10-5 5V2l5 5L7 17" }],
	["line", {
		x1: "18",
		x2: "21",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "3",
		x2: "6",
		y1: "12",
		y2: "12"
	}]
], TT = [
	["path", { d: "m17 17-5 5V12l-5 5" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M14.5 9.5 17 7l-5-5v4.5" }]
], ET = [
	["path", { d: "m7 7 10 10-5 5V2l5 5L7 17" }],
	["path", { d: "M20.83 14.83a4 4 0 0 0 0-5.66" }],
	["path", { d: "M18 12h.01" }]
], DT = [["path", { d: "m7 7 10 10-5 5V2l5 5L7 17" }]], OT = [["path", { d: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "4"
}]], kT = [
	["path", { d: "M14 4.5a1 1 0 0 1 5 0 .5.5 0 0 0 .5.5 1 1 0 0 1 0 5c-.81 0-1.8-.7-2.5 0l-1.958 1.957a.15.15 0 0 1-.252-.072l-.493-2.07a.15.15 0 0 0-.111-.112l-2.072-.494a.15.15 0 0 1-.072-.252L14 7c.7-.7 0-1.69 0-2.5" }],
	["path", { d: "m16 20-1-2" }],
	["path", { d: "m20 16-2-1" }],
	["path", { d: "m4 8 2 1" }],
	["path", { d: "m8 4 1 2" }],
	["path", { d: "M9.698 14.19a.15.15 0 0 0 .112.112l2.074.489a.15.15 0 0 1 .072.252L10 17c-.7.7 0 1.69 0 2.5a1 1 0 0 1-5 0 .495.495 0 0 0-.5-.5 1 1 0 0 1 0-5c.81 0 1.8.7 2.5 0l1.956-1.957a.15.15 0 0 1 .252.072z" }]
], AT = [
	["circle", {
		cx: "11",
		cy: "13",
		r: "9"
	}],
	["path", { d: "M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95" }],
	["path", { d: "m22 2-1.5 1.5" }]
], jT = [["path", { d: "M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" }]], MT = [
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "m8 13 4-7 4 7" }],
	["path", { d: "M9.1 11h5.7" }]
], NT = [
	["path", { d: "M12 6v7" }],
	["path", { d: "M16 8v3" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M8 8v3" }]
], PT = [["path", { d: "M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2" }], ["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]], FT = [["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }], ["path", { d: "m9 9.5 2 2 4-4" }]], IT = [
	["path", { d: "M5 7a2 2 0 0 0-2 2v11" }],
	["path", { d: "M5.803 18H5a2 2 0 0 0 0 4h9.5a.5.5 0 0 0 .5-.5V21" }],
	["path", { d: "M9 15V4a2 2 0 0 1 2-2h9.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5H11a2 2 0 0 1 0-4h10" }]
], LT = [
	["path", { d: "M12 17h1.5" }],
	["path", { d: "M12 22h1.5" }],
	["path", { d: "M12 2h1.5" }],
	["path", { d: "M17.5 22H19a1 1 0 0 0 1-1" }],
	["path", { d: "M17.5 2H19a1 1 0 0 1 1 1v1.5" }],
	["path", { d: "M20 14v3h-2.5" }],
	["path", { d: "M20 8.5V10" }],
	["path", { d: "M4 10V8.5" }],
	["path", { d: "M4 19.5V14" }],
	["path", { d: "M4 4.5A2.5 2.5 0 0 1 6.5 2H8" }],
	["path", { d: "M8 22H6.5a1 1 0 0 1 0-5H8" }]
], RT = [
	["path", { d: "M12 13V7" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "m9 10 3 3 3-3" }]
], zT = [
	["path", { d: "M12 13h.01" }],
	["path", { d: "M12 6v3" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]
], BT = [
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M8 12v-2a4 4 0 0 1 8 0v2" }],
	["circle", {
		cx: "15",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "9",
		cy: "12",
		r: "1"
	}]
], VT = [["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }], ["path", { d: "M8.62 9.8A2.25 2.25 0 1 1 12 6.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z" }]], HT = [
	["path", { d: "m20 13.7-2.1-2.1a2 2 0 0 0-2.8 0L9.7 17" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "2"
	}]
], UT = [
	["path", { d: "M13 2H6.5A2.5 2.5 0 0 0 4 4.5v15" }],
	["path", { d: "M17 2v6" }],
	["path", { d: "M17 4h2" }],
	["path", { d: "M20 15.2V21a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["circle", {
		cx: "17",
		cy: "10",
		r: "2"
	}]
], WT = [
	["path", { d: "M18 6V4a2 2 0 1 0-4 0v2" }],
	["path", { d: "M20 15v6a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H10" }],
	["rect", {
		x: "12",
		y: "6",
		width: "8",
		height: "5",
		rx: "1"
	}]
], GT = [["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }], ["path", { d: "M9 10h6" }]], KT = [
	["path", { d: "M12 5v16" }],
	["path", { d: "m16 12 2 2 4-4" }],
	["path", { d: "M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344" }]
], qT = [
	["path", { d: "M12 5v16" }],
	["path", { d: "M16 13h2" }],
	["path", { d: "M16 9h2" }],
	["path", { d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" }],
	["path", { d: "M6 13h2" }],
	["path", { d: "M6 9h2" }]
], JT = [["path", { d: "M12 5v16" }], ["path", { d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" }]], YT = [
	["path", { d: "M12 7v6" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M9 10h6" }]
], XT = [
	["path", { d: "M11 22H5.5a1 1 0 0 1 0-5h4.501" }],
	["path", { d: "m21 22-1.879-1.878" }],
	["path", { d: "M3 19.5v-15A2.5 2.5 0 0 1 5.5 2H18a1 1 0 0 1 1 1v8" }],
	["circle", {
		cx: "17",
		cy: "18",
		r: "3"
	}]
], ZT = [
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M8 11h8" }],
	["path", { d: "M8 7h6" }]
], QT = [
	["path", { d: "M10 13h4" }],
	["path", { d: "M12 6v7" }],
	["path", { d: "M16 8V6H8v2" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]
], $T = [
	["path", { d: "M12 13V7" }],
	["path", { d: "M18 2h1a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2" }],
	["path", { d: "m9 10 3-3 3 3" }],
	["path", { d: "m9 5 3-3 3 3" }]
], eE = [
	["path", { d: "M12 13V7" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "m9 10 3-3 3 3" }]
], tE = [
	["path", { d: "M15 13a3 3 0 1 0-6 0" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["circle", {
		cx: "12",
		cy: "8",
		r: "2"
	}]
], nE = [["path", { d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" }], ["path", { d: "m9 10 2 2 4-4" }]], rE = [["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]], iE = [
	["path", { d: "m14.5 7.5-5 5" }],
	["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }],
	["path", { d: "m9.5 7.5 5 5" }]
], aE = [["path", { d: "M15 10H9" }], ["path", { d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" }]], oE = [
	["path", { d: "M19 19v1a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.656 3H17a2 2 0 0 1 2 2v8.344" }]
], sE = [
	["path", { d: "M12 7v6" }],
	["path", { d: "M15 10H9" }],
	["path", { d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" }]
], cE = [
	["path", { d: "m14.5 7.5-5 5" }],
	["path", { d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" }],
	["path", { d: "m9.5 7.5 5 5" }]
], lE = [["path", { d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" }]], uE = [
	["path", { d: "M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" }],
	["path", { d: "M8 8v1" }],
	["path", { d: "M12 8v1" }],
	["path", { d: "M16 8v1" }],
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "9",
		rx: "2"
	}],
	["circle", {
		cx: "8",
		cy: "15",
		r: "2"
	}],
	["circle", {
		cx: "16",
		cy: "15",
		r: "2"
	}]
], dE = [
	["path", { d: "M12 8V4H8" }],
	["path", { d: "M15 13v2" }],
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 13.5V10a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6" }],
	["path", { d: "M9 13v2" }]
], fE = [
	["path", { d: "M12 6V2H8" }],
	["path", { d: "M15 11v2" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "M20 16a2 2 0 0 1-2 2H8.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 4 20.286V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" }],
	["path", { d: "M9 11v2" }]
], pE = [
	["path", { d: "M12 8V4H8" }],
	["path", { d: "M15 13v2" }],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 15v-5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6" }],
	["path", { d: "M22 19h-6" }],
	["path", { d: "M9 13v2" }]
], mE = [
	["path", { d: "M13.67 8H18a2 2 0 0 1 2 2v4.33" }],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 14h2" }],
	["path", { d: "M22 22 2 2" }],
	["path", { d: "M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586" }],
	["path", { d: "M9 13v2" }],
	["path", { d: "M9.67 4H12v2.33" }]
], hE = [
	["path", { d: "M12 8V4H8" }],
	["path", { d: "M15 13v2" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 12v-2a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6" }],
	["path", { d: "M22 19h-6" }],
	["path", { d: "M9 13v2" }]
], gE = [
	["path", { d: "M12 8V4H8" }],
	["rect", {
		width: "16",
		height: "12",
		x: "4",
		y: "8",
		rx: "2"
	}],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 14h2" }],
	["path", { d: "M15 13v2" }],
	["path", { d: "M9 13v2" }]
], _E = [
	["path", { d: "M12 8V4H8" }],
	["path", { d: "M15 13v1.5" }],
	["path", { d: "m18 17 4 4" }],
	["path", { d: "M2 14h2" }],
	["path", { d: "M20 13.5V10a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8" }],
	["path", { d: "m22 17-4 4" }],
	["path", { d: "M9 13v2" }]
], vE = [["path", { d: "M10 3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a6 6 0 0 0 1.2 3.6l.6.8A6 6 0 0 1 17 13v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8a6 6 0 0 1 1.2-3.6l.6-.8A6 6 0 0 0 10 5z" }], ["path", { d: "M17 13h-4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h4" }]], yE = [
	["path", { d: "M17 3h4v4" }],
	["path", { d: "M18.575 11.082a13 13 0 0 1 1.048 9.027 1.17 1.17 0 0 1-1.914.597L14 17" }],
	["path", { d: "M7 10 3.29 6.29a1.17 1.17 0 0 1 .6-1.91 13 13 0 0 1 9.03 1.05" }],
	["path", { d: "M7 14a1.7 1.7 0 0 0-1.207.5l-2.646 2.646A.5.5 0 0 0 3.5 18H5a1 1 0 0 1 1 1v1.5a.5.5 0 0 0 .854.354L9.5 18.207A1.7 1.7 0 0 0 10 17v-2a1 1 0 0 0-1-1z" }],
	["path", { d: "M9.707 14.293 21 3" }]
], bE = [
	["path", { d: "m14 12 4-9" }],
	["path", { d: "m22 5-4 7" }],
	["path", { d: "M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z" }],
	["path", { d: "M5 11.95a3.5 3.5 0 1 1 5 0" }],
	["path", { d: "M7 21h10" }]
], xE = [
	["path", { d: "M10 14h.01" }],
	["path", { d: "M11.09 6.07a8 8 0 1 0 .32 15.81" }],
	["path", { d: "M15 5c0 1.5 1 2 1 4s-2 4-2 7c0 3.057 1.11 4.945 1.633 5.666a.85.85 0 0 0 .696.334h3.257a.85.85 0 0 0 .68-.315C20.812 20.98 22 19.084 22 16c0-3-2-5-2-7s1-2.5 1-4a3 3 0 0 0-6 0" }],
	["path", { d: "M16 9h4" }],
	["path", { d: "M6 13h.01" }],
	["path", { d: "M9 10h.01" }]
], SE = [
	["path", { d: "M12 12v3" }],
	["path", { d: "M12 22v-3" }],
	["path", { d: "m18.268 18.732 1.732-1a2 2 0 0 0 1-1.733V14" }],
	["path", { d: "M20.7 7 18 8.552" }],
	["path", { d: "M21 10V8a2 2 0 0 0-1-1.73l-1.732-1" }],
	["path", { d: "M3 10V8a2 2 0 0 1 1-1.73l1.732-1" }],
	["path", { d: "M3.3 7 6 8.552" }],
	["path", { d: "m5.732 18.732-1.732-1A2 2 0 0 1 3 16v-2" }],
	["path", { d: "m9.268 20.732 1.732 1a2 2 0 0 0 2-.002l1.732-.998" }],
	["path", { d: "m9.268 3.27 1.732-1a2 2 0 0 1 2 0l1.732 1" }],
	["path", { d: "m9.468 10.54 2.533 1.462 2.533-1.463" }]
], CE = [
	["path", { d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" }],
	["path", { d: "m3.3 7 8.7 5 8.7-5" }],
	["path", { d: "M12 22V12" }]
], wE = [
	["path", { d: "M14 6h2a2 2 0 0 1 2 2v5" }],
	["path", { d: "M14.21 15.202 18 17.4V22" }],
	["path", { d: "M14.796 14.611A1.6 1.6 0 0 0 14 15.995v3.013a1.6 1.6 0 0 0 .797 1.384l2.4 1.392a1.6 1.6 0 0 0 1.606 0l2.4-1.392A1.6 1.6 0 0 0 22 19.008v-3.013a1.6 1.6 0 0 0-.796-1.384l-2.4-1.394a1.6 1.6 0 0 0-1.514-.051z" }],
	["path", { d: "m18 17.4 3.79-2.198" }],
	["path", { d: "M2.21 4.202 6 6.4V16a2 2 0 0 0 2 2h2" }],
	["path", { d: "M2.796 3.611A1.6 1.6 0 0 0 2 4.995v3.013a1.6 1.6 0 0 0 .797 1.384l2.4 1.392a1.6 1.6 0 0 0 1.606 0l2.4-1.392A1.6 1.6 0 0 0 10 8.008V4.995a1.6 1.6 0 0 0-.796-1.384l-2.4-1.394a1.6 1.6 0 0 0-1.514-.052z" }],
	["path", { d: "m6 6.4 3.79-2.198" }]
], TE = [
	["path", { d: "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z" }],
	["path", { d: "m7 16.5-4.74-2.85" }],
	["path", { d: "m7 16.5 5-3" }],
	["path", { d: "M7 16.5v5.17" }],
	["path", { d: "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z" }],
	["path", { d: "m17 16.5-5-3" }],
	["path", { d: "m17 16.5 4.74-2.85" }],
	["path", { d: "M17 16.5v5.17" }],
	["path", { d: "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z" }],
	["path", { d: "M12 8 7.26 5.15" }],
	["path", { d: "m12 8 4.74-2.85" }],
	["path", { d: "M12 13.5V8" }]
], EE = [
	["path", { d: "M12 17h3" }],
	["path", { d: "M5 7a2 2 0 0 0-2 2v2.5a5.5 5.5 0 0 0 4.1 5.32c.501.132.9.554.9 1.072V20a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2a1 1 0 0 1 .293-.707C20.293 16.293 21 14 21 12V7a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5z" }],
	["path", { d: "M7 7v4" }]
], DE = [
	["path", { d: "M15 9a1 1 0 0 0-.999-1H9.499a.5.5 0 0 0-.416.777l1.774 2.67a1 1 0 0 1 0 1.107l-1.774 2.67a.5.5 0 0 0 .416.776h4.602a.9.9 0 0 0 .9-.9" }],
	["path", { d: "M17 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" }],
	["path", { d: "M7 3H6a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1" }]
], OE = [["path", { d: "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" }], ["path", { d: "M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" }]], kE = [["path", { d: "M16 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3" }], ["path", { d: "M8 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3" }]], AE = [
	["path", { d: "M12 13h4" }],
	["path", { d: "M12 18h6a2 2 0 0 1 2 2v1" }],
	["path", { d: "M12 8h8" }],
	["path", { d: "M12 9a4.17 4.17 0 0 1-3 4" }],
	["path", { d: "M16 8V5a2 2 0 0 1 2-2" }],
	["path", { d: "M6 18a4 4 0 0 1-2-7.465" }],
	["path", { d: "M6.004 5.125a4 4 0 0 0-2.526 5.77" }],
	["path", { d: "M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518" }],
	["circle", {
		cx: "16",
		cy: "13",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "18",
		cy: "3",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "20",
		cy: "21",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "20",
		cy: "8",
		r: ".5",
		fill: "currentColor"
	}]
], jE = [
	["path", { d: "m10.852 14.772-.383.923" }],
	["path", { d: "m10.852 9.228-.383-.923" }],
	["path", { d: "m13.148 14.772.382.924" }],
	["path", { d: "m13.53 8.305-.382.923" }],
	["path", { d: "m14.772 10.852.923-.383" }],
	["path", { d: "m14.772 13.148.923.383" }],
	["path", { d: "M17.997 5.125a4 4 0 0 1 2.526 5.77" }],
	["path", { d: "M18 18a4 4 0 0 0 2-7.464" }],
	["path", { d: "M4.033 17.483A4 4 0 0 0 11.46 20c.184-.31.896-.31 1.076 0a4 4 0 0 0 7.43-2.517" }],
	["path", { d: "M6 18a4 4 0 0 1-2-7.464" }],
	["path", { d: "M6.002 5.125a4 4 0 0 0-2.525 5.77" }],
	["path", { d: "M6.293 6.294a3 3 0 0 1-.287-1.098l-.004-.07a3 3 0 0 1 5.968-.543c.05.02.057.01.059 0a3 3 0 0 1 5.968.542l-.004.071a3 3 0 0 1-.287 1.098" }],
	["path", { d: "m9.228 10.852-.923-.383" }],
	["path", { d: "m9.228 13.148-.923.383" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}]
], ME = [
	["path", { d: "M12 18v-6" }],
	["path", { d: "M12 5v1.344" }],
	["path", { d: "M17.707 6.293A3 3 0 1 0 12 5a3 3 0 0 0-4.124-2.781" }],
	["path", { d: "M17.997 5.125a4 4 0 0 1 2.526 5.77" }],
	["path", { d: "M19.644 19.644A4 4 0 0 1 12 18a4 4 0 1 1-7.967-.517" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 10.536a4 4 0 0 1 1.533 5.34" }],
	["path", { d: "M3.477 10.895a4 4 0 0 1 1.876-5.542" }],
	["path", { d: "M6 18a4 4 0 0 1-2-7.464" }],
	["path", { d: "M9 13a4.17 4.17 0 0 0 2.166-1.5 4 4 0 0 0 .138-.196" }]
], NE = [
	["path", { d: "M12 18V5" }],
	["path", { d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" }],
	["path", { d: "M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294" }],
	["path", { d: "M17.996 5.125a4 4 0 0 1 2.526 5.77" }],
	["path", { d: "M18 18a4 4 0 0 0 2-7.465" }],
	["path", { d: "M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517" }],
	["path", { d: "M6 18a4 4 0 0 1-2-7.465" }],
	["path", { d: "M6.004 5.125a4 4 0 0 0-2.526 5.77" }]
], PE = [
	["path", { d: "M16 3v2.107" }],
	["path", { d: "M17 9c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 22 17a5 5 0 0 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C13 11.5 16 9 17 9" }],
	["path", { d: "M21 8.274V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.938" }],
	["path", { d: "M3 15h5.253" }],
	["path", { d: "M3 9h8.228" }],
	["path", { d: "M8 15v6" }],
	["path", { d: "M8 3v6" }]
], FE = [
	["path", { d: "M12 9v1.258" }],
	["path", { d: "M16 3v5.46" }],
	["path", { d: "M21 9.118V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5.75" }],
	["path", { d: "M22 17.5c0 2.499-1.75 3.749-3.83 4.474a.5.5 0 0 1-.335-.005c-2.085-.72-3.835-1.97-3.835-4.47V14a.5.5 0 0 1 .5-.499c1 0 2.25-.6 3.12-1.36a.6.6 0 0 1 .76-.001c.875.765 2.12 1.36 3.12 1.36a.5.5 0 0 1 .5.5z" }],
	["path", { d: "M3 15h7" }],
	["path", { d: "M3 9h12.142" }],
	["path", { d: "M8 15v6" }],
	["path", { d: "M8 3v6" }]
], IE = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 9v6" }],
	["path", { d: "M16 15v6" }],
	["path", { d: "M16 3v6" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 15v6" }],
	["path", { d: "M8 3v6" }]
], LE = [
	["path", { d: "M10 9.728V16" }],
	["path", { d: "M14 9.728V16" }],
	["path", { d: "M18 20V4" }],
	["path", { d: "m22 11-4-4A7.5 7.5 0 0 1 6 7l-4 4" }],
	["path", { d: "M22 16H2" }],
	["path", { d: "M6 20V4" }]
], RE = [
	["path", { d: "M12 12h.01" }],
	["path", { d: "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" }],
	["path", { d: "M22 13a18.15 18.15 0 0 1-20 0" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "6",
		rx: "2"
	}]
], zE = [
	["path", { d: "M10 20v2" }],
	["path", { d: "M14 20v2" }],
	["path", { d: "M18 20v2" }],
	["path", { d: "M21 20H3" }],
	["path", { d: "M6 20v2" }],
	["path", { d: "M8 16V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12" }],
	["rect", {
		x: "4",
		y: "6",
		width: "16",
		height: "10",
		rx: "2"
	}]
], BE = [
	["path", { d: "M12 11v4" }],
	["path", { d: "M14 13h-4" }],
	["path", { d: "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" }],
	["path", { d: "M18 6v14" }],
	["path", { d: "M6 6v14" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "6",
		rx: "2"
	}]
], VE = [
	["path", { d: "M13.354 20H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3.354" }],
	["path", { d: "M16 11.354V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }]
], HE = [["path", { d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" }], ["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "6",
	rx: "2"
}]], UE = [
	["rect", {
		x: "8",
		y: "8",
		width: "8",
		height: "8",
		rx: "2"
	}],
	["path", { d: "M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" }],
	["path", { d: "M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2" }]
], WE = [
	["path", { d: "M10 13a3 3 0 0 1-2.121-5.121" }],
	["path", { d: "M15.606 14.204c-3.5 1.5-5.899 4.503-8.899 7.503A1 1 0 0 1 6 22c-2 0-4-2-4-4a1 1 0 0 1 .293-.707c1.911-1.911 3.823-3.578 5.347-5.441" }],
	["path", { d: "M16.573 14.737A4 4 0 0 1 14 11" }],
	["path", { d: "M7.14 10.907a4 4 0 1 1 2.756-7.43A4 4 0 0 1 16.7 4.48a2 2 0 0 1 2.82 2.82 4 4 0 0 1 1.002 6.805 4 4 0 1 1-7.51 1.59" }]
], GE = [
	["path", { d: "M11 2v2" }],
	["path", { d: "M12 3h-2" }],
	["path", { d: "M13.5 10.5 22 2" }],
	["path", { d: "M14.734 13.841a2 2 0 0 0-.314-2.42L12.58 9.58a2 2 0 0 0-2.421-.314l-7.657 4.461A1 1 0 0 0 2.3 15.3l6.403 6.403a1 1 0 0 0 1.571-.204z" }],
	["path", { d: "M20 15v4" }],
	["path", { d: "M22 17h-4" }],
	["path", { d: "M4 4v4" }],
	["path", { d: "m5 18 2-2" }],
	["path", { d: "M6 6H2" }],
	["path", { d: "m7.699 10.7 5.602 5.601" }]
], KE = [
	["path", { d: "M13.5 10.5 22 2" }],
	["path", { d: "M14.734 13.841a2 2 0 0 0-.314-2.42L12.58 9.58a2 2 0 0 0-2.421-.314l-7.657 4.461A1 1 0 0 0 2.3 15.3l6.403 6.403a1 1 0 0 0 1.571-.204z" }],
	["path", { d: "m5 18 2-2" }],
	["path", { d: "m7.699 10.7 5.602 5.601" }]
], qE = [
	["path", { d: "m16 22-1-4" }],
	["path", { d: "M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1" }],
	["path", { d: "M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z" }],
	["path", { d: "m8 22 1-4" }]
], JE = [
	["path", { d: "m11 10 3 3" }],
	["path", { d: "M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z" }],
	["path", { d: "M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031" }]
], YE = [
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "M18 11.204V11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6 6 0 0 0 6 6v-9" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M21.033 17.44a.65.65 0 0 1 0 1.12l-4.065 2.352a.65.65 0 0 1-.968-.56v-4.704a.65.65 0 0 1 .967-.56z" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9 7.13V6a3 3 0 0 1 6 0v1.13" }]
], XE = [
	["path", { d: "M12 20v-8" }],
	["path", { d: "M12.656 7H14a4 4 0 0 1 4 4v1.344" }],
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "M17.123 17.123A6 6 0 0 1 6 14v-3a4 4 0 0 1 1.72-3.287" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M22 13h-3.344" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9.712 4.06A3 3 0 0 1 15 6v1.13" }]
], ZE = [
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "M18 11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6 6 0 0 0 6 6v-9" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9 7.13V6a3 3 0 0 1 6 0v1.13" }],
	["rect", {
		x: "16",
		y: "15",
		width: "6",
		height: "6",
		rx: "1"
	}]
], QE = [
	["path", { d: "M7.001 15.085A1.5 1.5 0 0 1 9 16.5" }],
	["circle", {
		cx: "18.5",
		cy: "8.5",
		r: "3.5"
	}],
	["circle", {
		cx: "7.5",
		cy: "16.5",
		r: "5.5"
	}],
	["circle", {
		cx: "7.5",
		cy: "4.5",
		r: "2.5"
	}]
], $E = [
	["path", { d: "M12 11v9a6 6 0 0 1-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1.537" }],
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "m16 21 5-5" }],
	["path", { d: "m21 21-5-5" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9 7.13V6a3 3 0 0 1 6 0v1.13" }]
], eD = [
	["path", { d: "M12 20v-9" }],
	["path", { d: "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" }],
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "M21 21a4 4 0 0 0-3.81-4" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M22 13h-4" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9 7.13V6a3 3 0 1 1 6 0v1.13" }]
], tD = [
	["path", { d: "M10 12h4" }],
	["path", { d: "M10 21v-3a2 2 0 0 1 3.05-1.702" }],
	["path", { d: "M10 8h4" }],
	["path", { d: "M16 19h6" }],
	["path", { d: "M18 7h2a2 2 0 0 1 2 2v4.355" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8.535" }],
	["path", { d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7.126" }]
], nD = [
	["path", { d: "M10 12h4" }],
	["path", { d: "M10 8h4" }],
	["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" }],
	["path", { d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" }]
], rD = [
	["path", { d: "M12 10h.01" }],
	["path", { d: "M12 14h.01" }],
	["path", { d: "M12 6h.01" }],
	["path", { d: "M16 10h.01" }],
	["path", { d: "M16 14h.01" }],
	["path", { d: "M16 6h.01" }],
	["path", { d: "M8 10h.01" }],
	["path", { d: "M8 14h.01" }],
	["path", { d: "M8 6h.01" }],
	["path", { d: "M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" }],
	["rect", {
		x: "4",
		y: "2",
		width: "16",
		height: "20",
		rx: "2"
	}]
], iD = [
	["path", { d: "M4 6 2 7" }],
	["path", { d: "M10 6h4" }],
	["path", { d: "m22 7-2-1" }],
	["rect", {
		width: "16",
		height: "16",
		x: "4",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M4 11h16" }],
	["path", { d: "M8 15h.01" }],
	["path", { d: "M16 15h.01" }],
	["path", { d: "M6 19v2" }],
	["path", { d: "M18 21v-2" }]
], aD = [
	["path", { d: "M10 3h.01" }],
	["path", { d: "M14 2h.01" }],
	["path", { d: "m2 9 20-5" }],
	["path", { d: "M12 12V6.5" }],
	["rect", {
		width: "16",
		height: "10",
		x: "4",
		y: "12",
		rx: "3"
	}],
	["path", { d: "M9 12v5" }],
	["path", { d: "M15 12v5" }],
	["path", { d: "M4 17h16" }]
], oD = [
	["path", { d: "M8 6v6" }],
	["path", { d: "M15 6v6" }],
	["path", { d: "M2 12h19.6" }],
	["path", { d: "M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" }],
	["circle", {
		cx: "7",
		cy: "18",
		r: "2"
	}],
	["path", { d: "M9 18h5" }],
	["circle", {
		cx: "16",
		cy: "18",
		r: "2"
	}]
], sD = [
	["path", { d: "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" }],
	["path", { d: "M17 21v-2" }],
	["path", { d: "M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" }],
	["path", { d: "M21 21v-2" }],
	["path", { d: "M3 5V3" }],
	["path", { d: "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" }],
	["path", { d: "M7 5V3" }]
], cD = [
	["path", { d: "M16 13H3" }],
	["path", { d: "M16 17H3" }],
	["path", { d: "m7.2 7.9-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "2"
	}]
], lD = [
	["path", { d: "M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" }],
	["path", { d: "M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" }],
	["path", { d: "M2 21h20" }],
	["path", { d: "M7 8v3" }],
	["path", { d: "M12 8v3" }],
	["path", { d: "M17 8v3" }],
	["path", { d: "M7 4h.01" }],
	["path", { d: "M12 4h.01" }],
	["path", { d: "M17 4h.01" }]
], uD = [
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "6",
		y2: "6"
	}],
	["line", {
		x1: "16",
		x2: "16",
		y1: "14",
		y2: "18"
	}],
	["path", { d: "M16 10h.01" }],
	["path", { d: "M12 10h.01" }],
	["path", { d: "M8 10h.01" }],
	["path", { d: "M12 14h.01" }],
	["path", { d: "M8 14h.01" }],
	["path", { d: "M12 18h.01" }],
	["path", { d: "M8 18h.01" }]
], dD = [
	["path", { d: "M11 13h1v4" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], fD = [
	["path", { d: "m15 18 3 3v-6" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "m18 21 3-3" }],
	["path", { d: "M21 12.343V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.37" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], pD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 9H3" }],
	["path", { d: "M3 12.34V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7.35" }],
	["path", { d: "M3 18h6" }],
	["path", { d: "m6 21-3-3 3-3" }],
	["path", { d: "M8 2v3" }]
], mD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "m18 21 3-3h-6" }],
	["path", { d: "M21 12.34V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.35" }],
	["path", { d: "m21 18-3-3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], hD = [
	["path", { d: "m15 18 3-3 3 3" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M18 21v-6" }],
	["path", { d: "M21 12.343V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], gD = [
	["path", { d: "M19 3H5" }],
	["path", { d: "M21 13V5" }],
	["path", { d: "M21 5a2 2 0 0 0-2-2" }],
	["path", { d: "M3 19a2 2 0 0 0 2 2" }],
	["path", { d: "M3 5v14" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M5 21h7.5" }],
	["path", { d: "M8 2v3" }]
], _D = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "m9 15 2 2 4-4" }]
], vD = [
	["path", { d: "m11 21-3-3 3-3" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 9H3" }],
	["path", { d: "M3 11.5V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" }],
	["path", { d: "m5 21-3-3 3-3" }],
	["path", { d: "M8 2v3" }]
], yD = [
	["path", { d: "m13 21 3-3-3-3" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "m19 21 3-3-3-3" }],
	["path", { d: "M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], bD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "M17 15.5v1.7l1 .625" }],
	["path", { d: "M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935" }],
	["path", { d: "M3 9h9.873" }],
	["path", { d: "M8 2v3" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}]
], xD = [
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m15.228 19.148-.923.383" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "m16.47 14.305.382.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "m20.773 16.852.924-.383" }],
	["path", { d: "m20.773 19.148.924.383" }],
	["path", { d: "M21 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5.5" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], SD = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 13h.01" }],
	["path", { d: "M12 13h.01" }],
	["path", { d: "M16 13h.01" }],
	["path", { d: "M8 17h.01" }],
	["path", { d: "M12 17h.01" }],
	["path", { d: "M16 17h.01" }]
], CD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 15V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10v-5a1 1 0 0 1 1-1za2.4 2.4 0 0 1-.706 1.706l-3.588 3.588A2.4 2.4 0 0 1 15 21" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], wD = [
	["path", { d: "M12.127 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.125" }],
	["path", { d: "M14.62 17.8A2.25 2.25 0 1 1 18 14.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], TD = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M10 15h4" }]
], ED = [
	["path", { d: "M16 18h6" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 14V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], DD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 9h-5.5" }],
	["path", { d: "M3 9h6" }],
	["path", { d: "M3.586 3.586A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.414-.586" }],
	["path", { d: "M8.656 3H19a2 2 0 0 1 2 2v10.344" }]
], OD = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M10 15h4" }],
	["path", { d: "M12 13v4" }]
], kD = [
	["path", { d: "M16 18h6" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M19 15v6" }],
	["path", { d: "M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], AD = [
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M16 2v3" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }],
	["path", { d: "M17 13h-6" }],
	["path", { d: "M13 17H7" }],
	["path", { d: "M7 13h.01" }],
	["path", { d: "M17 17h.01" }]
], jD = [
	["path", { d: "M13 13a8 8 0 0 1 8 8" }],
	["path", { d: "M13 17a4 4 0 0 1 4 4" }],
	["path", { d: "M13 21h.01" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 12.05V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], MD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "M21 10.69V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.25" }],
	["path", { d: "m22 21-1.875-1.875" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }],
	["circle", {
		cx: "18",
		cy: "17",
		r: "3"
	}]
], ND = [
	["path", { d: "M11 10v4h4" }],
	["path", { d: "m11 14 1.535-1.605a5 5 0 0 1 8 1.5" }],
	["path", { d: "M16 2v3" }],
	["path", { d: "m21 18-1.535 1.605a5 5 0 0 1-8-1.5" }],
	["path", { d: "M21 22v-4h-4" }],
	["path", { d: "M21 8.517V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.517" }],
	["path", { d: "M3 9h4" }],
	["path", { d: "M8 2v3" }]
], PD = [
	["path", { d: "M16 2v3" }],
	["path", { d: "m17 16 5 5" }],
	["path", { d: "m17 21 5-5" }],
	["path", { d: "M21 12V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" }],
	["path", { d: "M3 9h18" }],
	["path", { d: "M8 2v3" }]
], FD = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "m14 13-4 4" }],
	["path", { d: "m10 13 4 4" }]
], ID = [
	["path", { d: "M8 2v3" }],
	["path", { d: "M16 2v3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }]
], LD = [
	["path", { d: "M12 2v2" }],
	["path", { d: "M15.726 21.01A2 2 0 0 1 14 22H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2" }],
	["path", { d: "M18 2v2" }],
	["path", { d: "M2 13h2" }],
	["path", { d: "M8 8h14" }],
	["rect", {
		x: "8",
		y: "3",
		width: "14",
		height: "14",
		rx: "2"
	}]
], RD = [
	["path", { d: "M10 10a2 2 0 1 1-2-2" }],
	["path", { d: "M10.002 4.344A6 6 0 0 1 13.659 8H20a2 2 0 0 1 2 2v4a2 2 0 0 1-.767 1.575" }],
	["path", { d: "M12 14.472V18a2 2 0 0 1-2 2H5.914a2 2 0 0 1-2-2v-3.606" }],
	["path", { d: "M12 16h4" }],
	["path", { d: "M13.123 13.123a6 6 0 1 1-8.246-8.246" }],
	["path", { d: "m2 2 20 20" }]
], zD = [
	["path", { d: "M12 14.472V18a2 2 0 0 1-2 2H5.914a2 2 0 0 1-2-2v-3.606" }],
	["path", { d: "M12 16h8a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-6.341" }],
	["circle", {
		cx: "8",
		cy: "10",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "10",
		r: "6"
	}]
], BD = [
	["path", { d: "M14.564 14.558a3 3 0 1 1-4.122-4.121" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 .819-.175" }],
	["path", { d: "M9.695 4.024A2 2 0 0 1 10.004 4h3.993a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v7.344" }]
], VD = [["path", { d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" }], ["circle", {
	cx: "12",
	cy: "13",
	r: "3"
}]], HD = [
	["path", { d: "m17 22 1.664-2.496a2 2 0 0 0 .336-1.11V5.606a2 2 0 0 0-.336-1.11L17 2" }],
	["path", { d: "M18 22H6" }],
	["path", { d: "M18 2H6" }],
	["path", { d: "M5 17h14" }],
	["path", { d: "M5 7h14" }],
	["path", { d: "m7 22-1.664-2.496A2 2 0 0 1 5 18.394V5.606a2 2 0 0 1 .336-1.11L7 2" }]
], UD = [
	["path", { d: "M21 10.5a9 2.5 0 0 1-18 0v8a9 2.5 0 0 0 18 0z" }],
	["path", { d: "M21 10.5A9 2.5 25.32 0 0 4.59 3.47 9 2.5 25.32 0 0 21 10.5" }],
	["path", { d: "M3 10.5a9 2.5 0 0 1 6.527-2.405" }],
	["path", { d: "M9 16.858a31 31 0 0 0 6 0" }]
], WD = [
	["path", { d: "m10.8 5 2.111 4.223" }],
	["path", { d: "M17.75 7 15 2.1" }],
	["path", { d: "m4.874 14.647 2.12 4.24" }],
	["path", { d: "M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2z" }],
	["path", { d: "m7.906 9.712 2.005 4.411" }]
], GD = [
	["path", { d: "M10 10v7.9" }],
	["path", { d: "M11.802 6.145a5 5 0 0 1 6.053 6.053" }],
	["path", { d: "M14 6.1v2.243" }],
	["path", { d: "m15.5 15.571-.964.964a5 5 0 0 1-7.071 0 5 5 0 0 1 0-7.07l.964-.965" }],
	["path", { d: "M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4" }]
], KD = [
	["path", { d: "M10 7v10.9" }],
	["path", { d: "M14 6.1V17" }],
	["path", { d: "M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4" }],
	["path", { d: "M16.536 7.465a5 5 0 0 0-7.072 0l-2 2a5 5 0 0 0 0 7.07 5 5 0 0 0 7.072 0l2-2a5 5 0 0 0 0-7.07" }],
	["path", { d: "M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4" }]
], qD = [["path", { d: "M12 22v-4" }], ["path", { d: "M7 12c-1.5 0-4.5 1.5-5 3 3.5 1.5 6 1 6 1-1.5 1.5-2 3.5-2 5 2.5 0 4.5-1.5 6-3 1.5 1.5 3.5 3 6 3 0-1.5-.5-3.5-2-5 0 0 2.5.5 6-1-.5-1.5-3.5-3-5-3 1.5-1 4-4 4-6-2.5 0-5.5 1.5-7 3 0-2.5-.5-5-2-7-1.5 2-2 4.5-2 7-1.5-1.5-4.5-3-7-3 0 2 2.5 5 4 6" }]], JD = [
	["path", { d: "M12 22v-4c1.5 1.5 3.5 3 6 3 0-1.5-.5-3.5-2-5" }],
	["path", { d: "M13.988 8.327C13.902 6.054 13.365 3.82 12 2a9.3 9.3 0 0 0-1.445 2.9" }],
	["path", { d: "M17.375 11.725C18.882 10.53 21 7.841 21 6c-2.324 0-5.08 1.296-6.662 2.684" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21.024 15.378A15 15 0 0 0 22 15c-.426-1.279-2.67-2.557-4.25-2.907" }],
	["path", { d: "M6.995 6.992C5.714 6.4 4.29 6 3 6c0 2 2.5 5 4 6-1.5 0-4.5 1.5-5 3 3.5 1.5 6 1 6 1-1.5 1.5-2 3.5-2 5 2.5 0 4.5-1.5 6-3" }]
], YD = [["path", { d: "M11.04 4.017a12 12 0 0 0-2.631 11.101" }], ["path", { d: "M5 16c3.298 0 6-3 10-3a8 8 0 0 1 6.81 3.799 1.33 1.33 0 0 1 .19.701.5.5 0 0 1-.5.5c-.732.001-2.04-1.004-3.5-1-3.005.008-5.197 2.982-8 3-2.761 0-5-1.79-5-4-1.5 0-2.543-.664-2.713-1.3A8.5 8.5 0 1 1 19 12.5a8.6 8.6 0 0 1-.131 1.496" }]], XD = [
	["path", { d: "M10.5 5H19a2 2 0 0 1 2 2v8.5" }],
	["path", { d: "M17 11h-.5" }],
	["path", { d: "M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M7 11h4" }],
	["path", { d: "M7 15h2.5" }]
], ZD = [["rect", {
	width: "18",
	height: "14",
	x: "3",
	y: "5",
	rx: "2",
	ry: "2"
}], ["path", { d: "M7 15h4m4 0h2M7 11h2m4 0h4" }]], QD = [
	["path", { d: "M14 13h4" }],
	["path", { d: "M16 15v-4" }],
	["path", { d: "M18 5v2" }],
	["path", { d: "M6 13h4" }],
	["path", { d: "M6 5v2" }],
	["rect", {
		x: "2",
		y: "7",
		width: "20",
		height: "12",
		rx: "2"
	}]
], $D = [
	["path", { d: "m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8" }],
	["path", { d: "M7 14h.01" }],
	["path", { d: "M17 14h.01" }],
	["rect", {
		width: "18",
		height: "8",
		x: "3",
		y: "10",
		rx: "2"
	}],
	["path", { d: "M5 18v2" }],
	["path", { d: "M19 18v2" }]
], eO = [
	["path", { d: "M10 2h4" }],
	["path", { d: "m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8" }],
	["path", { d: "M7 14h.01" }],
	["path", { d: "M17 14h.01" }],
	["rect", {
		width: "18",
		height: "8",
		x: "3",
		y: "10",
		rx: "2"
	}],
	["path", { d: "M5 18v2" }],
	["path", { d: "M19 18v2" }]
], tO = [
	["path", { d: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" }],
	["circle", {
		cx: "7",
		cy: "17",
		r: "2"
	}],
	["path", { d: "M9 17h6" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "2"
	}]
], nO = [
	["path", { d: "M18 19V9a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v8a2 2 0 0 0 2 2h2" }],
	["path", { d: "M2 9h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2" }],
	["path", { d: "M22 17v1a1 1 0 0 1-1 1H10v-9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v9" }],
	["circle", {
		cx: "8",
		cy: "19",
		r: "2"
	}]
], rO = [
	["path", { d: "M12 14v4" }],
	["path", { d: "M14.172 2a2 2 0 0 1 1.414.586l3.828 3.828A2 2 0 0 1 20 7.828V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" }],
	["path", { d: "M8 14h8" }],
	["rect", {
		x: "8",
		y: "10",
		width: "8",
		height: "8",
		rx: "2"
	}]
], iO = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }],
	["path", { d: "M7.298 17.712A1 1 0 0 1 8 16h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z" }],
	["path", { d: "M7.298 6.288A1 1 0 0 0 8 8h8a1 1 0 0 0 .703-1.712l-3.991-3.99a1 1 0 0 0-1.424-.001z" }]
], aO = [
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "M17.712 16.703A1 1 0 0 1 15.999 16V8a1 1 0 0 1 1.713-.703l3.99 3.991a1 1 0 0 1 .001 1.424z" }],
	["path", { d: "M6.288 16.703A1 1 0 0 0 8.001 16V8a1 1 0 0 0-1.713-.703l-3.99 3.991a1 1 0 0 0-.001 1.424z" }]
], oO = [
	["path", { d: "M16.703 6.288A1 1 0 0 1 16 8H8a1 1 0 0 1-.703-1.712l3.991-3.99a1 1 0 0 1 1.425-.001z" }],
	["path", { d: "M22 12H2" }],
	["path", { d: "M7.298 17.712A1 1 0 0 1 8 16h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z" }]
], sO = [
	["path", { d: "M12 2v20" }],
	["path", { d: "M17.712 16.703A1 1 0 0 1 15.999 16V8a1 1 0 0 1 1.713-.703l3.99 3.991a1 1 0 0 1 .001 1.424z" }],
	["path", { d: "M6.288 16.703A1 1 0 0 0 8.001 16V8a1 1 0 0 0-1.713-.703l-3.99 3.991a1 1 0 0 0-.001 1.424z" }]
], cO = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }],
	["path", { d: "M7.298 20.288A1 1 0 0 0 8 22h8a1 1 0 0 0 .703-1.712l-3.991-3.99a1 1 0 0 0-1.424-.001z" }],
	["path", { d: "M7.298 3.712A1 1 0 0 1 8 2h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z" }]
], lO = [
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "M20.288 16.703A1 1 0 0 0 22 16V8a1 1 0 0 0-1.712-.703l-3.99 3.991a1 1 0 0 0-.001 1.424z" }],
	["path", { d: "M3.712 16.703A1 1 0 0 1 2 16V8a1 1 0 0 1 1.712-.703l3.99 3.991a1 1 0 0 1 .001 1.424z" }]
], uO = [
	["path", { d: "M22 12H2" }],
	["path", { d: "M7.298 20.288A1 1 0 0 0 8 22h8a1 1 0 0 0 .703-1.712l-3.991-3.99a1 1 0 0 0-1.424-.001z" }],
	["path", { d: "M7.298 3.712A1 1 0 0 1 8 2h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z" }]
], dO = [
	["path", { d: "M12 2v20" }],
	["path", { d: "M20.288 16.703A1 1 0 0 0 22 16V8a1 1 0 0 0-1.712-.703l-3.99 3.991a1 1 0 0 0-.001 1.424z" }],
	["path", { d: "M3.712 16.703A1 1 0 0 1 2 16V8a1 1 0 0 1 1.712-.703l3.99 3.991a1 1 0 0 1 .001 1.424z" }]
], fO = [
	["path", { d: "M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3" }],
	["path", { d: "M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7" }],
	["path", { d: "m8 15-2.58-2.58" }]
], pO = [
	["path", { d: "M10 10H5v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" }],
	["path", { d: "M13 22v-9" }],
	["path", { d: "M13.902 8.245 16 6h-4.343" }],
	["path", { d: "M19 13.343V10a2 2 0 0 0-.539-1.367L16 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-.857.486" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M7.034 7.034 5.539 8.633A2 2 0 0 0 5 10" }]
], mO = [
	["path", { d: "M10 9v7" }],
	["path", { d: "M14 6v10" }],
	["circle", {
		cx: "17.5",
		cy: "12.5",
		r: "3.5"
	}],
	["circle", {
		cx: "6.5",
		cy: "12.5",
		r: "3.5"
	}]
], hO = [["path", { d: "M13 22V10a2 2 0 0 1 .539-1.367L16 6H8L5.539 8.633A2 2 0 0 0 5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-.539-1.367L16 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" }], ["path", { d: "M5 10h8" }]], gO = [
	["path", { d: "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16" }],
	["path", { d: "M22 9v7" }],
	["path", { d: "M3.304 13h6.392" }],
	["circle", {
		cx: "18.5",
		cy: "12.5",
		r: "3.5"
	}]
], _O = [
	["path", { d: "M15 11h4.5a1 1 0 0 1 0 5h-4a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h3a1 1 0 0 1 0 5" }],
	["path", { d: "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16" }],
	["path", { d: "M3.304 13h6.392" }]
], vO = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["circle", {
		cx: "8",
		cy: "10",
		r: "2"
	}],
	["path", { d: "M8 12h8" }],
	["circle", {
		cx: "16",
		cy: "10",
		r: "2"
	}],
	["path", { d: "m6 20 .7-2.9A1.4 1.4 0 0 1 8.1 16h7.8a1.4 1.4 0 0 1 1.4 1l.7 3" }]
], yO = [
	["path", { d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" }],
	["path", { d: "M2 12a9 9 0 0 1 8 8" }],
	["path", { d: "M2 16a5 5 0 0 1 4 4" }],
	["line", {
		x1: "2",
		x2: "2.01",
		y1: "20",
		y2: "20"
	}]
], bO = [
	["path", { d: "M10 5V3" }],
	["path", { d: "M14 5V3" }],
	["path", { d: "M15 21v-3a3 3 0 0 0-6 0v3" }],
	["path", { d: "M18 3v8" }],
	["path", { d: "M18 5H6" }],
	["path", { d: "M22 11H2" }],
	["path", { d: "M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9" }],
	["path", { d: "M6 3v8" }]
], xO = [
	["path", { d: "M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5" }],
	["path", { d: "M8 14v.5" }],
	["path", { d: "M16 14v.5" }],
	["path", { d: "M11.25 16.25h1.5L12 17z" }]
], SO = [
	["path", { d: "m12.309 6.652 4.797 2.401a1 1 0 0 1 .447 1.341l-.501 1.001.605.605h2.725a1 1 0 0 1 .894 1.447l-.724 1.448" }],
	["path", { d: "m15.166 15.166-.719 1.439a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.9 2.9 0 0 1 .873-1.037" }],
	["path", { d: "M2 19h3.76a2 2 0 0 0 1.8-1.1l1.441-2.902" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M2 21v-4" }],
	["path", { d: "M7 9h.01" }]
], CO = [
	["path", { d: "M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97" }],
	["path", { d: "M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z" }],
	["path", { d: "M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15" }],
	["path", { d: "M2 21v-4" }],
	["path", { d: "M7 9h.01" }]
], wO = [
	["path", { d: "M12 10H6" }],
	["path", { d: "m20.69 15.479 1.29 4.88a.5.5 0 0 1-.698.591l-1.843-.849a1 1 0 0 0-.879.001l-1.846.85a.5.5 0 0 1-.692-.593l1.29-4.88" }],
	["path", { d: "M22 6.675V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8" }],
	["path", { d: "M6 14h4" }],
	["circle", {
		cx: "19",
		cy: "13",
		r: "3"
	}]
], TO = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }], ["path", { d: "M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z" }]], EO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["rect", {
		x: "7",
		y: "13",
		width: "9",
		height: "4",
		rx: "1"
	}],
	["rect", {
		x: "7",
		y: "5",
		width: "12",
		height: "4",
		rx: "1"
	}]
], DO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M7 11h8" }],
	["path", { d: "M7 16h3" }],
	["path", { d: "M7 6h12" }]
], OO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M7 11h8" }],
	["path", { d: "M7 16h12" }],
	["path", { d: "M7 6h3" }]
], kO = [
	["path", { d: "M11 13v4" }],
	["path", { d: "M15 5v4" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["rect", {
		x: "7",
		y: "13",
		width: "9",
		height: "4",
		rx: "1"
	}],
	["rect", {
		x: "7",
		y: "5",
		width: "12",
		height: "4",
		rx: "1"
	}]
], AO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M7 16h8" }],
	["path", { d: "M7 11h12" }],
	["path", { d: "M7 6h3" }]
], jO = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }], ["path", { d: "M7 16c3.5 0 2.5-10 6-10s2.5 10 6 10" }]], MO = [
	["path", { d: "M9 5v4" }],
	["rect", {
		width: "4",
		height: "6",
		x: "7",
		y: "9",
		rx: "1"
	}],
	["path", { d: "M9 15v2" }],
	["path", { d: "M17 3v2" }],
	["rect", {
		width: "4",
		height: "8",
		x: "15",
		y: "5",
		rx: "1"
	}],
	["path", { d: "M17 13v3" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }]
], NO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["rect", {
		x: "15",
		y: "5",
		width: "4",
		height: "12",
		rx: "1"
	}],
	["rect", {
		x: "7",
		y: "8",
		width: "4",
		height: "9",
		rx: "1"
	}]
], PO = [
	["path", { d: "M13 17V9" }],
	["path", { d: "M18 17v-3" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M8 17V5" }]
], FO = [
	["path", { d: "M13 17V9" }],
	["path", { d: "M18 17V5" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M8 17v-3" }]
], IO = [
	["path", { d: "M11 13H7" }],
	["path", { d: "M19 9h-4" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["rect", {
		x: "15",
		y: "5",
		width: "4",
		height: "12",
		rx: "1"
	}],
	["rect", {
		x: "7",
		y: "8",
		width: "4",
		height: "9",
		rx: "1"
	}]
], LO = [
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M18 17V9" }],
	["path", { d: "M13 17V5" }],
	["path", { d: "M8 17v-3" }]
], RO = [
	["path", { d: "M10 6h8" }],
	["path", { d: "M12 16h6" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["path", { d: "M8 11h7" }]
], zO = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }], ["path", { d: "m19 9-5 5-4-4-3 3" }]], BO = [
	["path", { d: "m13.11 7.664 1.78 2.672" }],
	["path", { d: "m14.162 12.788-3.324 1.424" }],
	["path", { d: "m20 4-6.06 1.515" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["circle", {
		cx: "12",
		cy: "6",
		r: "2"
	}],
	["circle", {
		cx: "16",
		cy: "12",
		r: "2"
	}],
	["circle", {
		cx: "9",
		cy: "15",
		r: "2"
	}]
], VO = [
	["path", { d: "M5 21v-6" }],
	["path", { d: "M12 21V9" }],
	["path", { d: "M19 21V3" }]
], HO = [
	["path", { d: "M5 21V3" }],
	["path", { d: "M12 21V9" }],
	["path", { d: "M19 21v-6" }]
], UO = [
	["path", { d: "M5 21v-6" }],
	["path", { d: "M12 21V3" }],
	["path", { d: "M19 21V9" }]
], WO = [
	["path", { d: "M6 5h12" }],
	["path", { d: "M4 12h10" }],
	["path", { d: "M12 19h8" }]
], GO = [["path", { d: "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" }], ["path", { d: "M21.21 15.89A10 10 0 1 1 8 2.83" }]], KO = [
	["path", { d: "M12 16v5" }],
	["path", { d: "M16 14.639V21" }],
	["path", { d: "M20 10.656V21" }],
	["path", { d: "m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" }],
	["path", { d: "M4 18.463V21" }],
	["path", { d: "M8 14.656V21" }]
], qO = [
	["path", { d: "M13 3v18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
	["circle", {
		cx: "17.5",
		cy: "5.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "19.5",
		cy: "16.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "7.5",
		cy: "16.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}]
], JO = [
	["path", { d: "M12 2v10" }],
	["path", { d: "m16 18 3.085-8.125L12 4.103 3.473 9.442l3.196 10.554z" }],
	["path", { d: "m2 9 10 3 6 9" }],
	["path", { d: "m6 21 6-9 10-3" }]
], YO = [
	["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "18.5",
		cy: "5.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "11.5",
		cy: "11.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "7.5",
		cy: "16.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "17.5",
		cy: "14.5",
		r: ".5",
		fill: "currentColor"
	}],
	["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }]
], XO = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }], ["path", { d: "M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7" }]], ZO = [["path", { d: "M18 6 7 17l-5-5" }], ["path", { d: "m22 10-7.5 7.5L13 16" }]], QO = [
	["path", { d: "M20 4 9 15" }],
	["path", { d: "M21 19H3" }],
	["path", { d: "m9 15-5-5" }]
], $O = [["path", { d: "M20 6 9 17l-5-5" }]], ek = [
	["path", { d: "M14 11a3 3 0 0 1-6 0 5 5 0 0 1 6 0" }],
	["path", { d: "M14.292 2.436a1.55 1.55 0 0 1 1.463-.088l.278.13A10.33 10.33 0 0 1 22 11v8a2 2 0 0 1-2 2h-1.75a.28.28 0 0 1-.265-.25 2 2 0 0 0-3.97 0 .28.28 0 0 1-.265.25H4a2 2 0 0 1-2-2v-.75a.28.28 0 0 1 .25-.265 2 2 0 0 0-.046-3.975.21.21 0 0 1-.204-.214v-2.678a2 2 0 0 1 .952-1.703l6.062-3.732a.3.3 0 0 1 .27-.002A2.5 2.5 0 0 0 13 3.5l-.002-.104a.3.3 0 0 1 .122-.24z" }],
	["path", { d: "M22 11h-8" }],
	["path", { d: "M8 11H2" }]
], tk = [
	["path", { d: "M10 11v5" }],
	["path", { d: "M14 11v5" }],
	["path", { d: "M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" }],
	["path", { d: "M6 16h12" }]
], nk = [
	["path", { d: "M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3" }],
	["path", { d: "M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3" }],
	["path", { d: "M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12" }],
	["path", { d: "M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7" }]
], rk = [
	["path", { d: "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }],
	["path", { d: "M15 18c1.5-.615 3-2.461 3-4.923C18 8.769 14.5 4.462 12 2 9.5 4.462 6 8.77 6 13.077 6 15.539 7.5 17.385 9 18" }],
	["path", { d: "m16 7-2.5 2.5" }],
	["path", { d: "M9 2h6" }]
], ik = [
	["path", { d: "M4 20a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" }],
	["path", { d: "m6.7 18-1-1C4.35 15.682 3 14.09 3 12a5 5 0 0 1 4.95-5c1.584 0 2.7.455 4.05 1.818C13.35 7.455 14.466 7 16.05 7A5 5 0 0 1 21 12c0 2.082-1.359 3.673-2.7 5l-1 1" }],
	["path", { d: "M10 4h4" }],
	["path", { d: "M12 2v6.818" }]
], ak = [
	["path", { d: "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }],
	["path", { d: "M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456" }],
	["path", { d: "m15 5 1.425-1.425" }],
	["path", { d: "m17 8 1.53-1.53" }],
	["path", { d: "M9.713 12.185 7 18" }]
], ok = [
	["path", { d: "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }],
	["path", { d: "m14.5 10 1.5 8" }],
	["path", { d: "M7 10h10" }],
	["path", { d: "m8 18 1.5-8" }],
	["circle", {
		cx: "12",
		cy: "6",
		r: "4"
	}]
], sk = [
	["path", { d: "m10.68 5.499-.996 4.982a.65.65 0 0 1-1.131.295L5.885 7.663" }],
	["path", { d: "m13.32 5.5.995 4.98a.65.65 0 0 0 1.131.296l2.668-3.113" }],
	["path", { d: "M20.428 8.952 17.5 18" }],
	["path", { d: "M4 20a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" }],
	["path", { d: "M6.5 18 3.571 8.952" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "7",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "7",
		r: "2"
	}]
], ck = [
	["path", { d: "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }],
	["path", { d: "M10 2v2" }],
	["path", { d: "M14 2v2" }],
	["path", { d: "m17 18-1-9" }],
	["path", { d: "M6 2v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2" }],
	["path", { d: "M6 4h12" }],
	["path", { d: "m7 18 1-9" }]
], lk = [["path", { d: "m6 9 6 6 6-6" }]], uk = [["path", { d: "m17 18-6-6 6-6" }], ["path", { d: "M7 6v12" }]], dk = [["path", { d: "m7 18 6-6-6-6" }], ["path", { d: "M17 6v12" }]], fk = [["path", { d: "m15 18-6-6 6-6" }]], pk = [["path", { d: "m9 18 6-6-6-6" }]], mk = [["path", { d: "m18 15-6-6-6 6" }]], hk = [["path", { d: "m11 17 5-5 5 5" }], ["path", { d: "m3 7 5 5 5-5" }]], gk = [["path", { d: "m7 20 5-5 5 5" }], ["path", { d: "m7 4 5 5 5-5" }]], _k = [["path", { d: "m7 6 5 5 5-5" }], ["path", { d: "m7 13 5 5 5-5" }]], vk = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }],
	["path", { d: "m8 17 4 4 4-4" }],
	["path", { d: "m8 7 4-4 4 4" }]
], yk = [
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "m17 8 4 4-4 4" }],
	["path", { d: "m7 8-4 4 4 4" }]
], bk = [
	["path", { d: "M22 12H2" }],
	["path", { d: "m8 17 4 4 4-4" }],
	["path", { d: "m8 7 4-4 4 4" }]
], xk = [
	["path", { d: "M12 2v20" }],
	["path", { d: "m17 8 4 4-4 4" }],
	["path", { d: "m7 8-4 4 4 4" }]
], Sk = [
	["path", { d: "M12 12h.01" }],
	["path", { d: "M16 12h.01" }],
	["path", { d: "m17 7 5 5-5 5" }],
	["path", { d: "m7 7-5 5 5 5" }],
	["path", { d: "M8 12h.01" }]
], Ck = [["path", { d: "m9 7-5 5 5 5" }], ["path", { d: "m15 7 5 5-5 5" }]], wk = [["path", { d: "m11 17-5-5 5-5" }], ["path", { d: "m18 17-5-5 5-5" }]], Tk = [["path", { d: "m17 13-5-5 5-5" }], ["path", { d: "m7 21 5-5-5-5" }]], Ek = [["path", { d: "m20 17-5-5 5-5" }], ["path", { d: "m4 17 5-5-5-5" }]], Dk = [["path", { d: "m6 17 5-5-5-5" }], ["path", { d: "m13 17 5-5-5-5" }]], Ok = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "m16 21-4-4-4 4" }],
	["path", { d: "m16 3-4 4-4-4" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }]
], kk = [
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "m21 8-4 4 4 4" }],
	["path", { d: "m3 8 4 4-4 4" }]
], Ak = [
	["path", { d: "m16 21-4-4-4 4" }],
	["path", { d: "m16 3-4 4-4-4" }],
	["path", { d: "M22 12H2" }]
], jk = [
	["path", { d: "M12 2v20" }],
	["path", { d: "m21 8-4 4 4 4" }],
	["path", { d: "m3 8 4 4-4 4" }]
], Mk = [["path", { d: "m7 15 5 5 5-5" }], ["path", { d: "m7 9 5-5 5 5" }]], Nk = [["path", { d: "m17 11-5-5-5 5" }], ["path", { d: "m17 18-5-5-5 5" }]], Pk = [
	["path", { d: "M12 2v10" }],
	["path", { d: "M17 12V4.4a.4.4 0 0 0-.4-.4A1.6 1.6 0 0 1 15 2.4a.4.4 0 0 0-.4-.4H9a2 2 0 0 0-2 2v8" }],
	["path", { d: "M5 14a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1 2 2 0 0 1-.9-.203l-1.2-.594a2 2 0 0 0-1.8 0l-1.2.594a2 2 0 0 1-1.8 0l-1.2-.594a2 2 0 0 0-1.8 0l-1.2.594a2 2 0 0 1-.9.198A1 1 0 0 1 5 16z" }],
	["path", { d: "M7 16.748V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3.252" }],
	["path", { d: "M7 7h10" }]
], Fk = [
	["path", { d: "M10 9h4" }],
	["path", { d: "M12 7v5" }],
	["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9" }],
	["path", { d: "M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14" }]
], Ik = [
	["path", { d: "M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13" }],
	["path", { d: "M18 8c0-2.5-2-2.5-2-5" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866" }],
	["path", { d: "M22 8c0-2.5-2-2.5-2-5" }],
	["path", { d: "M7 12v4" }]
], Lk = [
	["path", { d: "M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14" }],
	["path", { d: "M18 8c0-2.5-2-2.5-2-5" }],
	["path", { d: "M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }],
	["path", { d: "M22 8c0-2.5-2-2.5-2-5" }],
	["path", { d: "M7 12v4" }]
], Rk = [
	["path", { d: "M14 22a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" }],
	["path", { d: "M15.03 8.44a.65.65 0 0 1 0 1.12l-4.06 2.35a.64.64 0 0 1-.97-.56v-4.7a.647.647 0 0 1 .96-.56z" }],
	["path", { d: "M2 22a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" }],
	["rect", {
		x: "2",
		y: "2",
		width: "20",
		height: "14",
		rx: "2"
	}]
], zk = [
	["path", { d: "M2 12a10 10 0 1 1 10 10" }],
	["path", { d: "m2 22 10-10" }],
	["path", { d: "M8 22H2v-6" }]
], Bk = [
	["path", { d: "M12 22a10 10 0 1 1 10-10" }],
	["path", { d: "M22 22 12 12" }],
	["path", { d: "M22 16v6h-6" }]
], Vk = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M12 8v8" }],
	["path", { d: "m8 12 4 4 4-4" }]
], Hk = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m12 8-4 4 4 4" }],
	["path", { d: "M16 12H8" }]
], Uk = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m12 16 4-4-4-4" }],
	["path", { d: "M8 12h8" }]
], Wk = [
	["path", { d: "M2 8V2h6" }],
	["path", { d: "m2 2 10 10" }],
	["path", { d: "M12 2A10 10 0 1 1 2 12" }]
], Gk = [
	["path", { d: "M22 12A10 10 0 1 1 12 2" }],
	["path", { d: "M22 2 12 12" }],
	["path", { d: "M16 2h6v6" }]
], Kk = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m16 12-4-4-4 4" }],
	["path", { d: "M12 16V8" }]
], qk = [["path", { d: "M2 13c2.5.5 5 4 5 8 0-2.16 1.813-7.536 6-11.293" }], ["circle", {
	cx: "19",
	cy: "6",
	r: "3"
}]], Jk = [["path", { d: "M21.801 10A10 10 0 1 1 17 3.335" }], ["path", { d: "m9 11 3 3L22 4" }]], Yk = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m16 9-5.5 5.5L8 12" }]], Xk = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m16 10-4 4-4-4" }]], Zk = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m14 16-4-4 4-4" }]], Qk = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m10 8 4 4-4 4" }]], $k = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m8 14 4-4 4 4" }]], eA = [
	["path", { d: "m9 14 3 3 3-3" }],
	["path", { d: "m9 8 3 3 3-3" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], tA = [
	["path", { d: "m10 9-3 3 3 3" }],
	["path", { d: "m16 9-3 3 3 3" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], nA = [
	["path", { d: "m14 15 3-3-3-3" }],
	["path", { d: "m8 15 3-3-3-3" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], rA = [
	["path", { d: "m15 10-3-3-3 3" }],
	["path", { d: "m15 16-3-3-3 3" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], iA = [
	["path", { d: "M10.1 2.182a10 10 0 0 1 3.8 0" }],
	["path", { d: "M13.9 21.818a10 10 0 0 1-3.8 0" }],
	["path", { d: "m16 9-5.5 5.5L8 12" }],
	["path", { d: "M17.609 3.721a10 10 0 0 1 2.69 2.7" }],
	["path", { d: "M2.182 13.9a10 10 0 0 1 0-3.8" }],
	["path", { d: "M20.279 17.609a10 10 0 0 1-2.7 2.69" }],
	["path", { d: "M21.818 10.1a10 10 0 0 1 0 3.8" }],
	["path", { d: "M3.721 6.391a10 10 0 0 1 2.7-2.69" }],
	["path", { d: "M6.391 20.279a10 10 0 0 1-2.69-2.7" }]
], aA = [
	["path", { d: "M10.1 2.182a10 10 0 0 1 3.8 0" }],
	["path", { d: "M13.9 21.818a10 10 0 0 1-3.8 0" }],
	["path", { d: "M17.609 3.721a10 10 0 0 1 2.69 2.7" }],
	["path", { d: "M2.182 13.9a10 10 0 0 1 0-3.8" }],
	["path", { d: "M20.279 17.609a10 10 0 0 1-2.7 2.69" }],
	["path", { d: "M21.818 10.1a10 10 0 0 1 0 3.8" }],
	["path", { d: "M3.721 6.391a10 10 0 0 1 2.7-2.69" }],
	["path", { d: "M6.391 20.279a10 10 0 0 1-2.69-2.7" }]
], oA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" }],
	["path", { d: "M12 18V6" }]
], sA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "16",
		y2: "16"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "8"
	}]
], cA = [
	["path", { d: "M10.1 2.18a9.9 9.9 0 0 1 3.8 0" }],
	["path", { d: "M17.6 3.71a10 10 0 0 1 2.69 2.7" }],
	["path", { d: "M21.82 10.1a9.9 9.9 0 0 1 0 3.8" }],
	["path", { d: "M20.29 17.6a10 10 0 0 1-2.7 2.69" }],
	["path", { d: "M13.9 21.82a9.9 9.9 0 0 1-3.8 0" }],
	["path", { d: "M6.4 20.29a10 10 0 0 1-2.69-2.7" }],
	["path", { d: "M2.18 13.9a9.9 9.9 0 0 1 0-3.8" }],
	["path", { d: "M3.71 6.4a10 10 0 0 1 2.7-2.69" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}]
], lA = [["circle", {
	cx: "12",
	cy: "12",
	r: "1"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], uA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M17 12h.01" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M7 12h.01" }]
], dA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M7 10h10" }],
	["path", { d: "M7 14h10" }]
], fA = [
	["path", { d: "M15 9.4a4 4 0 1 0 0 5.2" }],
	["path", { d: "M7 12h5" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], pA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "16",
		y2: "16"
	}]
], mA = [
	["path", { d: "M12 2a10 10 0 0 1 7.38 16.75" }],
	["path", { d: "m16 12-4-4-4 4" }],
	["path", { d: "M12 16V8" }],
	["path", { d: "M2.5 8.875a10 10 0 0 0-.5 3" }],
	["path", { d: "M2.83 16a10 10 0 0 0 2.43 3.4" }],
	["path", { d: "M4.636 5.235a10 10 0 0 1 .891-.857" }],
	["path", { d: "M8.644 21.42a10 10 0 0 0 7.631-.38" }]
], hA = [
	["path", { d: "M12 2a10 10 0 0 1 7.38 16.75" }],
	["path", { d: "m16 9-5.5 5.5L8 12" }],
	["path", { d: "M2.5 8.875a10 10 0 0 0-.5 3" }],
	["path", { d: "M2.83 16a10 10 0 0 0 2.43 3.4" }],
	["path", { d: "M4.636 5.235a10 10 0 0 1 .891-.857" }],
	["path", { d: "M8.644 21.42a10 10 0 0 0 7.631-.38" }]
], gA = [
	["path", { d: "M12 2a10 10 0 0 1 7.38 16.75" }],
	["path", { d: "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" }],
	["path", { d: "M2.5 8.875a10 10 0 0 0-.5 3" }],
	["path", { d: "M2.83 16a10 10 0 0 0 2.43 3.4" }],
	["path", { d: "M4.636 5.235a10 10 0 0 1 .891-.857" }],
	["path", { d: "M8.644 21.42a10 10 0 0 0 7.631-.38" }]
], _A = [
	["path", { d: "M12 2a10 10 0 0 1 7.38 16.75" }],
	["path", { d: "M12 8v8" }],
	["path", { d: "M16 12H8" }],
	["path", { d: "M2.5 8.875a10 10 0 0 0-.5 3" }],
	["path", { d: "M2.83 16a10 10 0 0 0 2.43 3.4" }],
	["path", { d: "M4.636 5.235a10 10 0 0 1 .891-.857" }],
	["path", { d: "M8.644 21.42a10 10 0 0 0 7.631-.38" }]
], vA = [
	["path", { d: "M15.6 2.7a10 10 0 1 0 5.7 5.7" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["path", { d: "M13.4 10.6 19 5" }]
], yA = [
	["path", { d: "M15 14H9" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m8 16 3.453-7.648a.6.6 0 0 1 1.094 0L16 16" }]
], bA = [["path", { d: "M9 12h4.846a2.24 2.24 0 0 1 1.523.586 2 2 0 0 1 .001 2.828 2.24 2.24 0 0 1-1.524.586H9.5a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H13a2 2 0 0 1 0 4" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], xA = [["path", { d: "M15 9.354a4 4 0 1 0 0 5.292" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], SA = [["path", { d: "M12 8a4 4 0 0 1 0 8H9.412A.41.41 0 0 1 9 15.588V8.412A.41.41 0 0 1 9.412 8z" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], CA = [
	["path", { d: "M15 8H9.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5H15" }],
	["path", { d: "M9 12h4" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], wA = [
	["path", { d: "M9 16V8.5a.5.5 0 0 1 .5-.5H15" }],
	["path", { d: "M9 12h4" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], TA = [["path", { d: "M12.5 12H15v2.268a.88.88 0 0 1-.263.65A4 4 0 1 1 12 8h2.5" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], EA = [
	["path", { d: "M9 16V8" }],
	["path", { d: "M15 16V8" }],
	["path", { d: "M9 12h6" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], DA = [["path", { d: "M12 16V8" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], OA = [["path", { d: "M14 8v5.5a1 1 0 0 1-5 0V13" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], kA = [
	["path", { d: "M9 16V8" }],
	["path", { d: "m11 12 4 4" }],
	["path", { d: "m15 8-6 6" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], AA = [["path", { d: "M9 8v7.5a.5.5 0 0 0 .5.5H15" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], jA = [["path", { d: "M8 16.001v-7.5a.5.5 0 0 1 .9-.3l2.7 3.599a.5.5 0 0 0 .8 0l2.7-3.6a.5.5 0 0 1 .9.3v7.501" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], MA = [["path", { d: "M9 16V8.576a.496.496 0 0 1 .937-.243l4.126 7.43A.496.496 0 0 0 15 15.52V8" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], NA = [["circle", {
	cx: "12",
	cy: "12",
	r: "4"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], PA = [
	["path", { d: "M12 12h1a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V9" }],
	["path", { d: "M15.652 21.31A10 10 0 0 1 2.691 8.348" }],
	["path", { d: "M22 22 2 2" }],
	["path", { d: "M4.929 4.929a10 10 0 0 1 16.729 4.483 10 10 0 0 1-2.588 9.658" }],
	["path", { d: "M9 14.657V16" }]
], FA = [["path", { d: "M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], IA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "m16 16-2.5-2.5" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], LA = [
	["path", { d: "m11 12 4 4" }],
	["path", { d: "M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], RA = [["path", { d: "M14.5 8H11a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4H9" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], zA = [
	["path", { d: "M12 16V8" }],
	["path", { d: "M9 8h6" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], BA = [["path", { d: "M15 8v5a3 3 0 1 1-6 0V8" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], VA = [["path", { d: "m9 8 2.525 7.66a.5.5 0 0 0 .95 0L15 8" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], HA = [["path", { d: "m16 8-1.591 7.598a.497.497 0 0 1-.97.038l-.96-3.276a.5.5 0 0 0-.959 0l-.96 3.276a.496.496 0 0 1-.969-.038L8 8" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], UA = [
	["path", { d: "m9 16 6-8" }],
	["path", { d: "m9 8 6 8" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], WA = [
	["path", { d: "m9 8 3 4 3-4" }],
	["path", { d: "M12 12v4" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], GA = [["path", { d: "M9 8h5.501a.5.5 0 0 1 .37.836L9.13 15.164A.5.5 0 0 0 9.5 16H15" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], KA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M12 12h4" }],
	["path", { d: "M12 16h4" }],
	["path", { d: "M12 8h4" }],
	["path", { d: "M8 12h.01" }],
	["path", { d: "M8 16h.01" }],
	["path", { d: "M8 8h.01" }]
], qA = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M8 12h8" }]], JA = [
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.35 2.69A10 10 0 0 1 21.3 15.65" }],
	["path", { d: "M19.08 19.08A10 10 0 1 1 4.92 4.92" }]
], YA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["line", {
		x1: "10",
		x2: "10",
		y1: "15",
		y2: "9"
	}],
	["line", {
		x1: "14",
		x2: "14",
		y1: "15",
		y2: "9"
	}]
], XA = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "M9 9h.01" }],
	["path", { d: "M15 15h.01" }]
], ZA = [
	["path", { d: "m15 17-3-3" }],
	["path", { d: "M8 10s2 1 4 1 4-1 4-1" }],
	["path", { d: "m9 17 3-3v-3" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["circle", {
		cx: "12",
		cy: "7",
		r: ".5",
		fill: "currentColor"
	}]
], QA = [
	["circle", {
		cx: "12",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "12",
		cy: "5",
		r: "2"
	}],
	["circle", {
		cx: "16",
		cy: "12",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "12",
		r: "2"
	}]
], $A = [["path", { d: "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], ej = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M8 12h8" }],
	["path", { d: "M12 8v8" }]
], tj = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M10 16V9.5a1 1 0 0 1 5 0" }],
	["path", { d: "M8 12h4" }],
	["path", { d: "M8 16h7" }]
], nj = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M12 7v4" }],
	["path", { d: "M7.998 9.003a5 5 0 1 0 8-.005" }]
], rj = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
	["path", { d: "M12 17h.01" }]
], ij = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M22 2 2 22" }]], aj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["line", {
	x1: "9",
	x2: "15",
	y1: "15",
	y2: "9"
}]], oj = [["circle", {
	cx: "12",
	cy: "12",
	r: "6"
}]], sj = [
	["path", { d: "M6 12H2" }],
	["path", { d: "M7.338 17H4" }],
	["path", { d: "M7.338 7H3.5" }],
	["circle", {
		cx: "16",
		cy: "12",
		r: "6"
	}]
], cj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M11.051 7.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.867l-1.156-1.152a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z" }]], lj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}]], uj = [
	["path", { d: "M17.925 20.056a6 6 0 0 0-11.851.001" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "4"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], dj = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" }]
], fj = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "m9 9 6 6" }]
], pj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}]], mj = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M11 9h4a2 2 0 0 0 2-2V3" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}],
	["path", { d: "M7 21v-4a2 2 0 0 1 2-2h4" }],
	["circle", {
		cx: "15",
		cy: "15",
		r: "2"
	}]
], hj = [
	["path", { d: "M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z" }],
	["path", { d: "M19.65 15.66A8 8 0 0 1 8.35 4.34" }],
	["path", { d: "m14 10-5.5 5.5" }],
	["path", { d: "M14 17.85V10H6.15" }]
], gj = [
	["path", { d: "m12.296 3.464 3.02 3.956" }],
	["path", { d: "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z" }],
	["path", { d: "M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }],
	["path", { d: "m6.18 5.276 3.1 3.899" }]
], _j = [
	["path", { d: "M10 4v16" }],
	["path", { d: "M14 4.764a3 3 0 1 1-.152 4.327A4 4 0 0 1 10 12a4 4 0 0 1 3.848 2.909A3 3 0 1 1 14 19.236" }],
	["path", { d: "M6 4v16" }]
], vj = [
	["path", { d: "M19 11h.01" }],
	["path", { d: "M19 6h.01" }],
	["path", { d: "M5 8c0-4 4-4 4-4 6 0 6 6 6 6 0 7-10 11-10 11" }],
	["circle", {
		cx: "7",
		cy: "8",
		r: "2"
	}]
], yj = [["path", { d: "M10.586 21.414a2 2 0 0 0 3.378-1.791L11.036 4.377a2 2 0 1 1 3.378 1.037C12.414 7.414 7 8 7 13a5 5 0 0 0 5 5 5 4 0 0 0 5-4 3 3 0 0 0-3-3 3 2 0 0 0-3 2" }]], bj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "m9 14 2 2 4-4" }]
], xj = [
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v2.512" }],
	["path", { d: "M17 15.5v1.7l1 .625" }],
	["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.516" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}],
	["rect", {
		x: "8",
		y: "2",
		width: "8",
		height: "4",
		rx: "1"
	}]
], Sj = [
	["path", { d: "m15 11-3 3 3 3" }],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v4" }],
	["path", { d: "M20 14h-8" }],
	["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" }],
	["rect", {
		x: "8",
		y: "2",
		width: "8",
		height: "4",
		rx: "1"
	}]
], Cj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "M12 11h4" }],
	["path", { d: "M12 16h4" }],
	["path", { d: "M8 11h.01" }],
	["path", { d: "M8 16h.01" }]
], wj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "M9 14h6" }]
], Tj = [
	["path", { d: "M12 14h8" }],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v2.37" }],
	["path", { d: "m17 17 3-3-3-3" }],
	["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.37" }],
	["rect", {
		x: "8",
		y: "2",
		width: "8",
		height: "4",
		rx: "1"
	}]
], Ej = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1"
	}],
	["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5" }],
	["path", { d: "M16 4h2a2 2 0 0 1 1.73 1" }],
	["path", { d: "M8 18h1" }],
	["path", { d: "M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }]
], Dj = [
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["path", { d: "M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["rect", {
		x: "8",
		y: "2",
		width: "8",
		height: "4",
		rx: "1"
	}]
], Oj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "M9 14h6" }],
	["path", { d: "M12 17v-6" }]
], kj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "M9 12v-1h6v1" }],
	["path", { d: "M11 17h2" }],
	["path", { d: "M12 11v6" }]
], Aj = [["rect", {
	width: "8",
	height: "4",
	x: "8",
	y: "2",
	rx: "1",
	ry: "1"
}], ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }]], jj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l2-4" }]], Mj = [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1"
	}],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "m14.5 11.5-5 5" }],
	["path", { d: "m9.5 11.5 5 5" }]
], Nj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l-4-2" }]], Pj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l-2-4" }]], Fj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6" }]], Ij = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l4-2" }]], Lj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l4 2" }]], Rj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6h4" }]], zj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l2 4" }]], Bj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v10" }]], Vj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l-2 4" }]], Hj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l-4 2" }]], Uj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6H8" }]], Wj = [
	["path", { d: "M12 6v6l2.422 1.211" }],
	["path", { d: "m18 21-3-3" }],
	["path", { d: "m21 18-3 3v-6" }],
	["path", { d: "M21.83 13.849a10 10 0 1 0-8.565 8.073" }]
], Gj = [
	["path", { d: "M12 6v6l2.229 1.114" }],
	["path", { d: "M13.265 21.92a10 10 0 1 1 8.565-8.073" }],
	["path", { d: "M15 18h6" }],
	["path", { d: "m18 15-3 3 3 3" }]
], Kj = [
	["path", { d: "M12 6v6l2.422 1.211" }],
	["path", { d: "M13.85 21.83a10 10 0 1 1 8.07-8.566" }],
	["path", { d: "m18 15 3 3-3 3" }],
	["path", { d: "M21 18h-6" }]
], qj = [
	["path", { d: "M12 6v6l2.229 1.114" }],
	["path", { d: "M18 15v6" }],
	["path", { d: "m21 18-3-3-3 3" }],
	["path", { d: "M21.92 13.265a10 10 0 1 0-8.073 8.565" }]
], Jj = [
	["path", { d: "M21.95 13a10 10 0 1 0-8.685 8.92" }],
	["path", { d: "M12 6v6l4 2" }],
	["path", { d: "m16 19 2 2 4-4" }]
], Yj = [
	["path", { d: "M12 6v6l4 2" }],
	["path", { d: "M20 12v5" }],
	["path", { d: "M20 21h.01" }],
	["path", { d: "M21.25 8.2A10 10 0 1 0 16 21.16" }]
], Xj = [
	["path", { d: "M12 2a10 10 0 0 1 7.38 16.75" }],
	["path", { d: "M12 6v6l4 2" }],
	["path", { d: "M2.5 8.875a10 10 0 0 0-.5 3" }],
	["path", { d: "M2.83 16a10 10 0 0 0 2.43 3.4" }],
	["path", { d: "M4.636 5.235a10 10 0 0 1 .891-.857" }],
	["path", { d: "M8.644 21.42a10 10 0 0 0 7.631-.38" }]
], Zj = [
	["path", { d: "M12 6v6l3.644 1.822" }],
	["path", { d: "M16 19h6" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M21.92 13.267a10 10 0 1 0-8.653 8.653" }]
], Qj = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 6v6l4 2" }]], $j = [
	["path", { d: "M10 9.17a3 3 0 1 0 0 5.66" }],
	["path", { d: "M17 9.17a3 3 0 1 0 0 5.66" }],
	["rect", {
		x: "2",
		y: "5",
		width: "20",
		height: "14",
		rx: "2"
	}]
], eM = [
	["path", { d: "M21 15.251A4.5 4.5 0 0 0 17.5 8h-1.79A7 7 0 1 0 3 13.607" }],
	["path", { d: "M7 11v4h4" }],
	["path", { d: "M8 19a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5 4.82 4.82 0 0 0-3.41 1.41L7 15" }]
], tM = [["path", { d: "m17 15-5.5 5.5L9 18" }], ["path", { d: "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327" }]], nM = [
	["path", { d: "m10.852 19.772-.383.924" }],
	["path", { d: "m13.148 14.228.383-.923" }],
	["path", { d: "M13.148 19.772a3 3 0 1 0-2.296-5.544l-.383-.923" }],
	["path", { d: "m13.53 20.696-.382-.924a3 3 0 1 1-2.296-5.544" }],
	["path", { d: "m14.772 15.852.923-.383" }],
	["path", { d: "m14.772 18.148.923.383" }],
	["path", { d: "M4.2 15.1a7 7 0 1 1 9.93-9.858A7 7 0 0 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.2" }],
	["path", { d: "m9.228 15.852-.923-.383" }],
	["path", { d: "m9.228 18.148-.923.383" }]
], rM = [
	["path", { d: "M12 21v-8" }],
	["path", { d: "M5 16.748A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742" }],
	["path", { d: "m9 18 3 3 3-3" }]
], iM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "M8 19v1" }],
	["path", { d: "M8 14v1" }],
	["path", { d: "M16 19v1" }],
	["path", { d: "M16 14v1" }],
	["path", { d: "M12 21v1" }],
	["path", { d: "M12 16v1" }]
], aM = [
	["path", { d: "M12 12v4" }],
	["path", { d: "M12 20h.01" }],
	["path", { d: "M8.128 16.949A7 7 0 1 1 15.71 8h1.79a1 1 0 0 1 0 9h-1.642" }]
], oM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "M16 17H7" }],
	["path", { d: "M17 21H9" }]
], sM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "M16 14v2" }],
	["path", { d: "M8 14v2" }],
	["path", { d: "M16 20h.01" }],
	["path", { d: "M8 20h.01" }],
	["path", { d: "M12 16v2" }],
	["path", { d: "M12 22h.01" }]
], cM = [["path", { d: "M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973" }], ["path", { d: "m13 12-3 5h4l-3 5" }]], lM = [
	["path", { d: "M11 20v2" }],
	["path", { d: "M18.376 14.512a6 6 0 0 0 3.461-4.127c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248a6 6 0 0 0-4.594 5.36" }],
	["path", { d: "M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24" }],
	["path", { d: "M7 19v2" }]
], uM = [["path", { d: "M13 16a3 3 0 0 1 0 6H7a5 5 0 1 1 4.9-6z" }], ["path", { d: "M18.376 14.512a6 6 0 0 0 3.461-4.127c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248a6 6 0 0 0-4.594 5.36" }]], dM = [
	["path", { d: "M10.94 5.274A7 7 0 0 1 15.71 10h1.79a4.5 4.5 0 0 1 4.222 6.057" }],
	["path", { d: "M18.796 18.81A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.79 5.78" }],
	["path", { d: "m2 2 20 20" }]
], fM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "m9.2 22 3-7" }],
	["path", { d: "m9 13-3 7" }],
	["path", { d: "m17 13-3 7" }]
], pM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "M16 14v6" }],
	["path", { d: "M8 14v6" }],
	["path", { d: "M12 16v6" }]
], mM = [
	["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }],
	["path", { d: "M8 15h.01" }],
	["path", { d: "M8 19h.01" }],
	["path", { d: "M12 17h.01" }],
	["path", { d: "M12 21h.01" }],
	["path", { d: "M16 15h.01" }],
	["path", { d: "M16 19h.01" }]
], hM = [
	["path", { d: "M12 2v2" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "m19.07 4.93-1.41 1.41" }],
	["path", { d: "M15.947 12.65a4 4 0 0 0-5.925-4.128" }],
	["path", { d: "M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24" }],
	["path", { d: "M11 20v2" }],
	["path", { d: "M7 19v2" }]
], gM = [
	["path", { d: "M12 2v2" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "m19.07 4.93-1.41 1.41" }],
	["path", { d: "M15.947 12.65a4 4 0 0 0-5.925-4.128" }],
	["path", { d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6" }]
], _M = [
	["path", { d: "m17 18-1.535 1.605a5 5 0 0 1-8-1.5" }],
	["path", { d: "M17 22v-4h-4" }],
	["path", { d: "M20.996 15.251A4.5 4.5 0 0 0 17.495 8h-1.79a7 7 0 1 0-12.709 5.607" }],
	["path", { d: "M7 10v4h4" }],
	["path", { d: "m7 14 1.535-1.605a5 5 0 0 1 8 1.5" }]
], vM = [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" }]], yM = [
	["path", { d: "M12 13v8" }],
	["path", { d: "M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742" }],
	["path", { d: "m9 16 3-3 3 3" }]
], bM = [["path", { d: "M17.5 12a1 1 0 1 1 0 9H9.006a7 7 0 1 1 6.702-9z" }], ["path", { d: "M21.832 9A3 3 0 0 0 19 7h-2.207a5.5 5.5 0 0 0-10.72.61" }]], xM = [
	["path", { d: "M16.17 7.83 2 22" }],
	["path", { d: "M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12" }],
	["path", { d: "m7.83 7.83 8.34 8.34" }]
], SM = [
	["path", { d: "m18 16 4-4-4-4" }],
	["path", { d: "m6 8-4 4 4 4" }],
	["path", { d: "m14.5 4-5 16" }]
], CM = [["path", { d: "M17.28 9.05a5.5 5.5 0 1 0-10.56 0A5.5 5.5 0 1 0 12 17.66a5.5 5.5 0 1 0 5.28-8.6Z" }], ["path", { d: "M12 17.66V22" }]], wM = [
	["path", { d: "M10 2v2" }],
	["path", { d: "M14 2v2" }],
	["path", { d: "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" }],
	["path", { d: "M6 2v2" }]
], TM = [["path", { d: "m16 18 6-6-6-6" }], ["path", { d: "m8 6-6 6 6 6" }]], EM = [
	["path", { d: "M11 10.27 7 3.34" }],
	["path", { d: "m11 13.73-4 6.93" }],
	["path", { d: "M12 22v-2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M14 12h8" }],
	["path", { d: "m17 20.66-1-1.73" }],
	["path", { d: "m17 3.34-1 1.73" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "m20.66 17-1.73-1" }],
	["path", { d: "m20.66 7-1.73 1" }],
	["path", { d: "m3.34 17 1.73-1" }],
	["path", { d: "m3.34 7 1.73 1" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "8"
	}]
], DM = [
	["path", { d: "M13.744 17.736a6 6 0 1 1-7.48-7.48" }],
	["path", { d: "M15 6h1v4" }],
	["path", { d: "m6.134 14.768.866-.5 2 3.464" }],
	["circle", {
		cx: "16",
		cy: "8",
		r: "6"
	}]
], OM = [
	["path", { d: "M12 3v18" }],
	["path", { d: "M3 5.536V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-.535" }],
	["path", { d: "M5 15V9" }],
	["path", { d: "M8 12H2" }]
], kM = [
	["path", { d: "M12 3v18" }],
	["path", { d: "M16 12h6" }],
	["path", { d: "M19 15V9" }],
	["path", { d: "M21 5.536V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-.535" }]
], AM = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M12 3v18" }]], jM = [
	["path", { d: "M10.6 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.6" }],
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "M15 3v7.6" }],
	["path", { d: "m15.229 16.852-.924-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "m20.773 16.852.922-.383" }],
	["path", { d: "m20.773 19.148.922.383" }],
	["path", { d: "M9 3v18" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], MM = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "M15 3v18" }]
], NM = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7.5 3v18" }],
	["path", { d: "M12 3v18" }],
	["path", { d: "M16.5 3v18" }]
], PM = [
	["path", { d: "M14 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" }],
	["path", { d: "M19 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" }],
	["path", { d: "m7 15 3 3" }],
	["path", { d: "m7 21 3-3H5a2 2 0 0 1-2-2v-2" }],
	["rect", {
		x: "14",
		y: "14",
		width: "7",
		height: "7",
		rx: "1"
	}],
	["rect", {
		x: "3",
		y: "3",
		width: "7",
		height: "7",
		rx: "1"
	}]
], FM = [["path", { d: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" }]], IM = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" }]], LM = [
	["path", { d: "M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z" }],
	["path", { d: "M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z" }],
	["path", { d: "M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z" }],
	["path", { d: "M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z" }]
], RM = [
	["path", { d: "M12 18h6" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "M8 6h1" }],
	["rect", {
		x: "2",
		y: "14",
		width: "20",
		height: "8",
		rx: "2"
	}],
	["rect", {
		x: "4",
		y: "2",
		width: "16",
		height: "12",
		rx: "2"
	}]
], zM = [
	["path", { d: "M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z" }],
	["path", { d: "M20 16a8 8 0 1 0-16 0" }],
	["path", { d: "M12 4v4" }],
	["path", { d: "M10 4h4" }]
], BM = [["path", { d: "m20.9 18.55-8-15.98a1 1 0 0 0-1.8 0l-8 15.98" }], ["ellipse", {
	cx: "12",
	cy: "19",
	rx: "9",
	ry: "3"
}]], VM = [
	["rect", {
		x: "2",
		y: "6",
		width: "20",
		height: "8",
		rx: "1"
	}],
	["path", { d: "M17 14v7" }],
	["path", { d: "M7 14v7" }],
	["path", { d: "M17 3v3" }],
	["path", { d: "M7 3v3" }],
	["path", { d: "M10 14 2.3 6.3" }],
	["path", { d: "m14 6 7.7 7.7" }],
	["path", { d: "m8 6 8 8" }]
], HM = [
	["path", { d: "M16 2v2" }],
	["path", { d: "M17.915 21a6 6 0 1 0-12 0" }],
	["path", { d: "M8 2v2" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "4"
	}],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], UM = [
	["path", { d: "M16 2v2" }],
	["path", { d: "M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" }],
	["path", { d: "M8 2v2" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], WM = [
	["path", { d: "M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z" }],
	["path", { d: "M10 21.9V14L2.1 9.1" }],
	["path", { d: "m10 14 11.9-6.9" }],
	["path", { d: "M14 19.8v-8.1" }],
	["path", { d: "M18 17.5V9.4" }]
], GM = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 18a6 6 0 0 0 0-12z" }]], KM = [
	["path", { d: "M11 17h.01" }],
	["path", { d: "M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M16 16h.01" }],
	["path", { d: "M16 3h.01" }],
	["path", { d: "M21 4h.01" }],
	["path", { d: "M21 8h.01" }],
	["path", { d: "M7 14h.01" }],
	["path", { d: "M9 8h.01" }]
], qM = [
	["path", { d: "M2 12h20" }],
	["path", { d: "M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" }],
	["path", { d: "m4 8 16-4" }],
	["path", { d: "m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" }]
], JM = [
	["path", { d: "m12 15 2 2 4-4" }],
	["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
], YM = [
	["line", {
		x1: "12",
		x2: "18",
		y1: "15",
		y2: "15"
	}],
	["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
], XM = [
	["line", {
		x1: "15",
		x2: "15",
		y1: "12",
		y2: "18"
	}],
	["line", {
		x1: "12",
		x2: "18",
		y1: "15",
		y2: "15"
	}],
	["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
], ZM = [
	["path", { d: "M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" }],
	["rect", {
		x: "8",
		y: "8",
		width: "14",
		height: "14",
		rx: "2"
	}],
	["path", { d: "m12.5 12.5 5 5" }],
	["path", { d: "m12.5 17.5 5-5" }]
], QM = [
	["line", {
		x1: "12",
		x2: "18",
		y1: "18",
		y2: "12"
	}],
	["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
], $M = [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2"
}], ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]], eN = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M9.17 14.83a4 4 0 1 0 0-5.66" }]], tN = [["path", { d: "M20 4v7a4 4 0 0 1-4 4H4" }], ["path", { d: "m9 10-5 5 5 5" }]], nN = [["path", { d: "m15 10 5 5-5 5" }], ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12" }]], rN = [["path", { d: "m14 15-5 5-5-5" }], ["path", { d: "M20 4h-7a4 4 0 0 0-4 4v12" }]], iN = [["path", { d: "M14 9 9 4 4 9" }], ["path", { d: "M20 20h-7a4 4 0 0 1-4-4V4" }]], aN = [["path", { d: "m10 15 5 5 5-5" }], ["path", { d: "M4 4h7a4 4 0 0 1 4 4v12" }]], oN = [["path", { d: "m10 9 5-5 5 5" }], ["path", { d: "M4 20h7a4 4 0 0 0 4-4V4" }]], sN = [["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }], ["path", { d: "M9 14 4 9l5-5" }]], cN = [["path", { d: "m15 14 5-5-5-5" }], ["path", { d: "M4 20v-7a4 4 0 0 1 4-4h12" }]], lN = [
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M16 9v6" }],
	["path", { d: "M17 20v2" }],
	["path", { d: "M17 2v2" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M2 17h2" }],
	["path", { d: "M2 7h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "M20 17h2" }],
	["path", { d: "M20 7h2" }],
	["path", { d: "M7 20v2" }],
	["path", { d: "M7 2v2" }],
	["path", { d: "M8 13h4" }],
	["path", { d: "M8 15v-4a2 2 0 0 1 4 0v4" }],
	["rect", {
		x: "4",
		y: "4",
		width: "16",
		height: "16",
		rx: "2"
	}]
], uN = [
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M17 20v2" }],
	["path", { d: "M17 2v2" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M2 17h2" }],
	["path", { d: "M2 7h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "M20 17h2" }],
	["path", { d: "M20 7h2" }],
	["path", { d: "M7 20v2" }],
	["path", { d: "M7 2v2" }],
	["rect", {
		x: "4",
		y: "4",
		width: "16",
		height: "16",
		rx: "2"
	}],
	["rect", {
		x: "8",
		y: "8",
		width: "8",
		height: "8",
		rx: "1"
	}]
], dN = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M10 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1" }],
	["path", { d: "M17 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1" }]
], fN = [
	["path", { d: "M12.5 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4" }],
	["path", { d: "M2 10h20" }],
	["path", { d: "M6 14h2" }],
	["path", { d: "m16 17 2 2 4-4" }]
], pN = [
	["path", { d: "M22 13V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" }],
	["path", { d: "M22 10H2" }],
	["path", { d: "M6 14h2" }],
	["path", { d: "M16 17h6" }]
], mN = [
	["path", { d: "M22 11.354V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" }],
	["path", { d: "M22 10H2" }],
	["path", { d: "M6 14h2" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }]
], hN = [
	["path", { d: "M15 16v1" }],
	["path", { d: "M16.963 7.734A1 1 0 0 0 15.999 7H8.003a1 1 0 0 0-.964.734L4.073 18.467A2 2 0 0 0 6 21h12a2 2 0 0 0 1.927-2.532z" }],
	["path", { d: "M2.678 8.5A2 2 0 0 1 2 7V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a2 2 0 0 1-.676 1.499" }],
	["path", { d: "m9 21 2-14" }]
], gN = [
	["path", { d: "M12.5 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3.5" }],
	["path", { d: "M2 10h20" }],
	["path", { d: "M6 14h2" }],
	["path", { d: "m16.5 14.5 5 5" }],
	["path", { d: "m21.5 14.5-5 5" }]
], _N = [
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "5",
		rx: "2"
	}],
	["line", {
		x1: "2",
		x2: "22",
		y1: "10",
		y2: "10"
	}],
	["path", { d: "M6 14h2" }]
], vN = [
	["path", { d: "M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487" }],
	["path", { d: "M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132" }],
	["path", { d: "M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42" }],
	["path", { d: "M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14" }],
	["path", { d: "M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676" }]
], yN = [["path", { d: "M6 2v14a2 2 0 0 0 2 2h14" }], ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2" }]], bN = [["path", { d: "M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z" }]], xN = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["line", {
		x1: "22",
		x2: "18",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "6",
		x2: "2",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "6",
		y2: "2"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "22",
		y2: "18"
	}]
], SN = [["path", { d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" }], ["path", { d: "M5 21h14" }]], CN = [
	["path", { d: "M10 22v-8" }],
	["path", { d: "M2.336 8.89 10 14l11.715-7.029" }],
	["path", { d: "M22 14a2 2 0 0 1-.971 1.715l-10 6a2 2 0 0 1-2.138-.05l-6-4A2 2 0 0 1 2 16v-6a2 2 0 0 1 .971-1.715l10-6a2 2 0 0 1 2.138.05l6 4A2 2 0 0 1 22 8z" }]
], wN = [
	["path", { d: "m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8" }],
	["path", { d: "M5 8h14" }],
	["path", { d: "M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" }],
	["path", { d: "m12 8 1-6h2" }]
], TN = [
	["path", { d: "M12 22v-9" }],
	["path", { d: "M14 4h1a3 3 0 0 1 3 3l-.004.125A4 4 0 0 1 21 11v2" }],
	["path", { d: "m15.5 22 1.5-9" }],
	["path", { d: "M21 13a1 1 0 0 1 .919 1.394l-2.74 6.394A2 2 0 0 1 17.34 22H6.659a2 2 0 0 1-1.838-1.212l-2.74-6.394A1 1 0 0 1 3 13z" }],
	["path", { d: "M3 13v-2a4 4 0 0 1 3.003-3.875L6 7a3 3 0 0 1 3-3h1" }],
	["path", { d: "M8.5 22 7 13" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "2"
	}]
], EN = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "8"
	}],
	["line", {
		x1: "3",
		x2: "6",
		y1: "3",
		y2: "6"
	}],
	["line", {
		x1: "21",
		x2: "18",
		y1: "3",
		y2: "6"
	}],
	["line", {
		x1: "3",
		x2: "6",
		y1: "21",
		y2: "18"
	}],
	["line", {
		x1: "21",
		x2: "18",
		y1: "21",
		y2: "18"
	}]
], DN = [["ellipse", {
	cx: "12",
	cy: "5",
	rx: "9",
	ry: "3"
}], ["path", { d: "M3 5v14a9 3 0 0 0 18 0V5" }]], ON = [
	["path", { d: "M11 11.31c1.17.56 1.54 1.69 3.5 1.69 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M11.75 18c.35.5 1.45 1 2.75 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["path", { d: "M2 6h4" }],
	["path", { d: "M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1L10 4a1 1 0 0 0-1-1z" }]
], kN = [
	["path", { d: "m16 19 3 3 3-3" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M21 12.536V5" }],
	["path", { d: "M3 12a9 3 0 0 0 12.182 2.806" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10.318 2.968" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], AN = [
	["path", { d: "M19 22v-6" }],
	["path", { d: "M21 12.536V5" }],
	["path", { d: "m22 19-3-3-3 3" }],
	["path", { d: "M3 12a9 3 0 0 0 11.457 2.886" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10.318 2.968" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], jN = [
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}],
	["path", { d: "M3 12a9 3 0 0 0 5 2.69" }],
	["path", { d: "M21 9.3V5" }],
	["path", { d: "M3 5v14a9 3 0 0 0 6.47 2.88" }],
	["path", { d: "M12 12v4h4" }],
	["path", { d: "M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16" }]
], MN = [
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M21 13.127V5" }],
	["path", { d: "M3 12a9 3 0 0 0 18 0" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10.318 2.968" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], NN = [
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "m20.772 16.852.924-.383" }],
	["path", { d: "m20.772 19.148.924.383" }],
	["path", { d: "M21 10.5V5" }],
	["path", { d: "M3 12a9 3 0 0 0 7.599 2.963" }],
	["path", { d: "M3 5v14a9 3 0 0 0 8.148 2.987" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], PN = [
	["path", { d: "M21 15V5" }],
	["path", { d: "M22 19h-6" }],
	["path", { d: "M3 12a9 3 0 0 0 18 0" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10.318 2.968" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], FN = [
	["path", { d: "M19 16v6" }],
	["path", { d: "M21 12.536V5" }],
	["path", { d: "M22 19h-6" }],
	["path", { d: "M3 12a9 3 0 0 0 12.182 2.806" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10.318 2.968" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], IN = [
	["path", { d: "M21 11.693V5" }],
	["path", { d: "m22 22-1.875-1.875" }],
	["path", { d: "M3 12a9 3 0 0 0 8.697 2.998" }],
	["path", { d: "M3 5v14a9 3 0 0 0 9.28 2.999" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], LN = [
	["path", { d: "m17 17 5 5" }],
	["path", { d: "M19.323 13.744A9 3 0 0 0 21 12" }],
	["path", { d: "M21 13.127V5" }],
	["path", { d: "m22 17-5 5" }],
	["path", { d: "M3 12a9 3 0 0 0 10.563 2.954" }],
	["path", { d: "M3 5v14a9 3 0 0 0 10 2.981" }],
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}]
], RN = [
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}],
	["path", { d: "M3 5v14a9 3 0 0 0 12 2.84" }],
	["path", { d: "M21 5v3" }],
	["path", { d: "m21 12-3 5h4l-3 5" }],
	["path", { d: "M3 12a9 3 0 0 0 11.59 2.87" }]
], zN = [
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3"
	}],
	["path", { d: "M3 5v14a9 3 0 0 0 18 0V5" }],
	["path", { d: "M3 12a9 3 0 0 0 18 0" }]
], BN = [
	["path", { d: "m13 21-3-3 3-3" }],
	["path", { d: "M20 18H10" }],
	["path", { d: "M3 11h.01" }],
	["rect", {
		x: "6",
		y: "3",
		width: "5",
		height: "8",
		rx: "2.5"
	}]
], VN = [
	["path", { d: "M10 18h10" }],
	["path", { d: "m17 21 3-3-3-3" }],
	["path", { d: "M3 11h.01" }],
	["rect", {
		x: "15",
		y: "3",
		width: "5",
		height: "8",
		rx: "2.5"
	}],
	["rect", {
		x: "6",
		y: "3",
		width: "5",
		height: "8",
		rx: "2.5"
	}]
], HN = [
	["path", { d: "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" }],
	["path", { d: "m12 9 6 6" }],
	["path", { d: "m18 9-6 6" }]
], UN = [
	["path", { d: "M10.162 3.167A10 10 0 0 0 2 13a2 2 0 0 0 4 0v-1a2 2 0 0 1 4 0v4a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v1a2 2 0 0 0 4-.006 10 10 0 0 0-8.161-9.826" }],
	["path", { d: "M20.804 14.869a9 9 0 0 1-17.608 0" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "2"
	}]
], WN = [
	["path", { d: "M8 12h.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 0 3.5 3.5h.5" }],
	["path", { d: "M8.5 12A3.5 3.5 0 0 0 12 8.5 3.5 3.5 0 0 1 15.5 5h.5" }],
	["rect", {
		x: "16",
		y: "16",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "16",
		y: "2",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "2",
		y: "9",
		width: "6",
		height: "6",
		rx: "1"
	}]
], GN = [
	["path", { d: "M12 8.5a3.5 3.5 0 0 0 3.5 3.5 3.5 3.5 0 0 1 3.5 3.5v.5" }],
	["path", { d: "M12 8v.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 0 5 15.5v.5" }],
	["rect", {
		x: "16",
		y: "16",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "2",
		y: "16",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "6",
		rx: "1"
	}]
], KN = [
	["path", { d: "M21 12c-2.534 0-4.058-.492-5.093-1.08-1.065-.606-1.823-1.425-2.736-2.52-.85-1.02-1.97-2.472-3.557-3.557C7.914 3.68 5.814 3 3 3a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1c1.935 0 3.023.444 3.792.97.881.602 1.512 1.4 2.537 2.63.7.84 1.548 1.827 2.691 2.718" }],
	["path", { d: "M3 16a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1c10 0 10-4 18-4a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1c-8 0-8 4-18 4" }],
	["path", { d: "M3 3h18a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-8.036" }]
], qN = [
	["circle", {
		cx: "19",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "5",
		r: "2"
	}],
	["path", { d: "M6.48 3.66a10 10 0 0 1 13.86 13.86" }],
	["path", { d: "m6.41 6.41 11.18 11.18" }],
	["path", { d: "M3.66 6.48a10 10 0 0 0 13.86 13.86" }]
], JN = [["path", { d: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z" }], ["path", { d: "M8 12h8" }]], YN = [
	["path", { d: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z" }],
	["path", { d: "M9.2 9.2h.01" }],
	["path", { d: "m14.5 9.5-5 5" }],
	["path", { d: "M14.7 14.8h.01" }]
], XN = [
	["path", { d: "M12 8v8" }],
	["path", { d: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z" }],
	["path", { d: "M8 12h8" }]
], ZN = [["path", { d: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z" }]], QN = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	ry: "2"
}], ["path", { d: "M12 12h.01" }]], $N = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M15 9h.01" }],
	["path", { d: "M9 15h.01" }]
], eP = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M16 8h.01" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M8 16h.01" }]
], tP = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M16 8h.01" }],
	["path", { d: "M8 8h.01" }],
	["path", { d: "M8 16h.01" }],
	["path", { d: "M16 16h.01" }]
], nP = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M16 8h.01" }],
	["path", { d: "M8 8h.01" }],
	["path", { d: "M8 16h.01" }],
	["path", { d: "M16 16h.01" }],
	["path", { d: "M12 12h.01" }]
], rP = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M16 8h.01" }],
	["path", { d: "M16 12h.01" }],
	["path", { d: "M16 16h.01" }],
	["path", { d: "M8 8h.01" }],
	["path", { d: "M8 12h.01" }],
	["path", { d: "M8 16h.01" }]
], iP = [
	["rect", {
		width: "12",
		height: "12",
		x: "2",
		y: "10",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "M10 14h.01" }],
	["path", { d: "M15 6h.01" }],
	["path", { d: "M18 9h.01" }]
], aP = [
	["path", { d: "M12 3v14" }],
	["path", { d: "M5 10h14" }],
	["path", { d: "M5 21h14" }]
], oP = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "M12 12h.01" }]
], sP = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M6 12c0-1.7.7-3.2 1.8-4.2" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["path", { d: "M18 12c0 1.7-.7 3.2-1.8 4.2" }]
], cP = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "5"
	}],
	["path", { d: "M12 12h.01" }]
], lP = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "2"
}]], uP = [
	["path", { d: "M2 12.167a2 2 0 0 0 .59 1.421" }],
	["path", { d: "m2.708 13.706 1.588 1.588" }],
	["path", { d: "M4.414 15.412a2 2 0 0 0 1.42.588" }],
	["path", { d: "M6 16h15a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v3" }],
	["path", { d: "M7 12h10" }]
], dP = [
	["circle", {
		cx: "12",
		cy: "6",
		r: "1"
	}],
	["line", {
		x1: "5",
		x2: "19",
		y1: "12",
		y2: "12"
	}],
	["circle", {
		cx: "12",
		cy: "18",
		r: "1"
	}]
], fP = [
	["path", { d: "M15 2c-1.35 1.5-2.092 3-2.5 4.5L14 8" }],
	["path", { d: "m17 6-2.891-2.891" }],
	["path", { d: "M2 15c3.333-3 6.667-3 10-3" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m20 9 .891.891" }],
	["path", { d: "M22 9c-1.5 1.35-3 2.092-4.5 2.5l-1-1" }],
	["path", { d: "M3.109 14.109 4 15" }],
	["path", { d: "m6.5 12.5 1 1" }],
	["path", { d: "m7 18 2.891 2.891" }],
	["path", { d: "M9 22c1.35-1.5 2.092-3 2.5-4.5L10 16" }]
], pP = [
	["path", { d: "m10 16 1.5 1.5" }],
	["path", { d: "m14 8-1.5-1.5" }],
	["path", { d: "M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" }],
	["path", { d: "m16.5 10.5 1 1" }],
	["path", { d: "m17 6-2.891-2.891" }],
	["path", { d: "M2 15c6.667-6 13.333 0 20-6" }],
	["path", { d: "m20 9 .891.891" }],
	["path", { d: "M3.109 14.109 4 15" }],
	["path", { d: "m6.5 12.5 1 1" }],
	["path", { d: "m7 18 2.891 2.891" }],
	["path", { d: "M9 22c1.798-1.998 2.518-3.995 2.807-5.993" }]
], mP = [
	["path", { d: "M2 8h20" }],
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M6 16h12" }]
], hP = [
	["path", { d: "M11.25 16.25h1.5L12 17z" }],
	["path", { d: "M16 14v.5" }],
	["path", { d: "M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309" }],
	["path", { d: "M8 14v.5" }],
	["path", { d: "M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5" }]
], gP = [
	["path", { d: "m2 9.718 8.82-6.333a2 2 0 0 1 2.36 0L22 9.718" }],
	["path", { d: "m20 8.282-1.007 10.902A2 2 0 0 1 17 21H7a2 2 0 0 1-1.992-1.816L4 8.282" }],
	["path", { d: "M8.5 9.938a7 7 0 0 1 7 0" }],
	["path", { d: "M9 21v-5a3 3 0 0 1 6 0v5" }]
], _P = [["path", { d: "M12 3v18" }], ["path", { d: "M17 5H9.5a1 1 0 0 0 0 7h5a1 1 0 0 1 0 7H6" }]], vP = [
	["path", { d: "M10 21v-3a2 2 0 0 1 4 0v3" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M18 12v9" }],
	["path", { d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1z" }],
	["path", { d: "M4 12a8 8 0 0 1 16 0" }],
	["path", { d: "M6 12v9" }]
], yP = [["path", { d: "M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "3"
}]], bP = [
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.229 16.852-.924-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.773-.383.924" }],
	["path", { d: "M19 10.35V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.697-.382-.924" }],
	["path", { d: "M2 21h8.58" }],
	["path", { d: "m20.773 16.852.922-.383" }],
	["path", { d: "m20.773 19.148.922.383" }],
	["path", { d: "M9 12h.01" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], xP = [
	["path", { d: "M19 8V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "M2 21h8" }],
	["path", { d: "M20 16v-2a2 2 0 0 0-4 0v2" }],
	["path", { d: "M9 12h.01" }],
	["rect", {
		x: "14",
		y: "16",
		width: "8",
		height: "5",
		rx: "1"
	}]
], SP = [
	["path", { d: "M18 13v3" }],
	["path", { d: "M19 9V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "M2 21h8" }],
	["path", { d: "M9 12h.01" }],
	["rect", {
		x: "14",
		y: "13",
		width: "8",
		height: "8",
		rx: "1"
	}]
], CP = [
	["path", { d: "M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "M2 21h20" }],
	["path", { d: "M9 12h.01" }]
], wP = [
	["path", { d: "M10 21H2" }],
	["path", { d: "M10 3H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "M14 12h.01" }],
	["path", { d: "M19 21V5a2 2 0 0 0-1.675-1.974l-6.163-1.013A1 1 0 0 0 10 3v18a1 1 0 0 0 1.124.992z" }],
	["path", { d: "M22 21h-3" }]
], TP = [
	["path", { d: "M12 17v-3a1 1 0 0 1 1-1h6" }],
	["path", { d: "M19 17h-9a1 1 0 0 0-1 1v3" }],
	["path", { d: "M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" }],
	["path", { d: "M19 9h-3a1 1 0 0 0-1 1v3" }],
	["path", { d: "M22 21H2" }]
], EP = [["circle", {
	cx: "12",
	cy: "12",
	r: "1"
}]], DP = [
	["path", { d: "M12 15V3" }],
	["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
	["path", { d: "m7 10 5 5 5-5" }]
], OP = [
	["path", { d: "m12.99 6.74 1.93 3.44" }],
	["path", { d: "M19.136 12a10 10 0 0 1-14.271 0" }],
	["path", { d: "m21 21-2.16-3.84" }],
	["path", { d: "m3 21 8.02-14.26" }],
	["circle", {
		cx: "12",
		cy: "5",
		r: "2"
	}]
], kP = [
	["path", { d: "M10 11h.01" }],
	["path", { d: "M14 6h.01" }],
	["path", { d: "M18 6h.01" }],
	["path", { d: "M6.5 13.1h.01" }],
	["path", { d: "M22 5c0 9-4 12-6 12s-6-3-6-12q0-3 6-3c6 0 6 1 6 3" }],
	["path", { d: "M17.4 9.9c-.8.8-2 .8-2.8 0" }],
	["path", { d: "M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7" }],
	["path", { d: "M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4" }]
], AP = [
	["path", { d: "M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z" }],
	["path", { d: "M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8" }],
	["path", { d: "M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3" }],
	["path", { d: "M18 6h4" }],
	["path", { d: "m5 10-2 8" }],
	["path", { d: "m7 18 2-8" }]
], jP = [
	["path", { d: "M10 10 7 7" }],
	["path", { d: "m10 14-3 3" }],
	["path", { d: "m14 10 3-3" }],
	["path", { d: "m14 14 3 3" }],
	["path", { d: "M14.205 4.139a4 4 0 1 1 5.439 5.863" }],
	["path", { d: "M19.637 14a4 4 0 1 1-5.432 5.868" }],
	["path", { d: "M4.367 10a4 4 0 1 1 5.438-5.862" }],
	["path", { d: "M9.795 19.862a4 4 0 1 1-5.429-5.873" }],
	["rect", {
		x: "10",
		y: "8",
		width: "4",
		height: "8",
		rx: "1"
	}]
], MP = [
	["path", { d: "M18.715 13.186C18.29 11.858 17.384 10.607 16 9.5c-2-1.6-3.5-4-4-6.5a10.7 10.7 0 0 1-.884 2.586" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.795 8.797A11 11 0 0 1 8 9.5C6 11.1 5 13 5 15a7 7 0 0 0 13.222 3.208" }]
], NP = [["path", { d: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7" }]], PP = [["path", { d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05" }], ["path", { d: "M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" }]], FP = [
	["path", { d: "m2 2 8 8" }],
	["path", { d: "m22 2-8 8" }],
	["ellipse", {
		cx: "12",
		cy: "9",
		rx: "10",
		ry: "5"
	}],
	["path", { d: "M7 13.4v7.9" }],
	["path", { d: "M12 14v8" }],
	["path", { d: "M17 13.4v7.9" }],
	["path", { d: "M2 9v8a10 5 0 0 0 20 0V9" }]
], IP = [["path", { d: "M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23" }], ["path", { d: "m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59" }]], LP = [
	["path", { d: "M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z" }],
	["path", { d: "m2.5 21.5 1.4-1.4" }],
	["path", { d: "m20.1 3.9 1.4-1.4" }],
	["path", { d: "M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z" }],
	["path", { d: "m9.6 14.4 4.8-4.8" }]
], RP = [
	["path", { d: "M6 18.5a3.5 3.5 0 1 0 7 0c0-1.57.92-2.52 2.04-3.46" }],
	["path", { d: "M6 8.5c0-.75.13-1.47.36-2.14" }],
	["path", { d: "M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76" }],
	["path", { d: "M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18" }],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], zP = [["path", { d: "M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" }], ["path", { d: "M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" }]], BP = [
	["path", { d: "M10 10v9a2 2 0 0 1-4 0v-8a5 5 0 0 1-3.75-1.693A1 1 0 0 1 2 8.646V5.354a1 1 0 0 1 .25-.661 5 5 0 0 1 1.359-1.084" }],
	["path", { d: "M14 14v5a2 2 90 0 0 4 0v-1" }],
	["path", { d: "M18 12.343V11a5 5 90 0 0 3.75-1.693 1 1 90 0 0 .25-.661V5.354a1 1 90 0 0-.25-.661A5 5 90 0 0 18 3a4 4 90 0 0-4 4v1.343" }],
	["path", { d: "m2 2 20 20" }]
], VP = [["path", { d: "M18 3a4 4 90 0 0-4 4v12a2 2 90 0 0 4 0v-8a5 5 90 0 0 3.75-1.693 1 1 90 0 0 .25-.661V5.354a1 1 90 0 0-.25-.661A5 5 90 0 0 18 3" }], ["path", { d: "M6 3a4 4 0 0 1 4 4v12a2 2 0 0 1-4 0v-8a5 5 0 0 1-3.75-1.693A1 1 0 0 1 2 8.646V5.354a1 1 0 0 1 .25-.661A5 5 0 0 1 6 3" }]], HP = [
	["path", { d: "M7 3.34V5a3 3 0 0 0 3 3" }],
	["path", { d: "M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" }],
	["path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54" }],
	["path", { d: "M12 2a10 10 0 1 0 9.54 13" }],
	["path", { d: "M20 6V4a2 2 0 1 0-4 0v2" }],
	["rect", {
		width: "8",
		height: "5",
		x: "14",
		y: "6",
		rx: "1"
	}]
], UP = [
	["path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54" }],
	["path", { d: "M7 3.34V5a3 3 0 0 0 3 3 2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17" }],
	["path", { d: "M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], WP = [["circle", {
	cx: "12",
	cy: "12",
	r: "10"
}], ["path", { d: "M12 2a7 7 0 1 0 10 10" }]], GP = [["circle", {
	cx: "11.5",
	cy: "12.5",
	r: "3.5"
}], ["path", { d: "M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8" }]], KP = [
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 14.347V14c0-6-4-12-8-12-1.078 0-2.157.436-3.157 1.19" }],
	["path", { d: "M6.206 6.21C4.871 8.4 4 11.2 4 14a8 8 0 0 0 14.568 4.568" }]
], qP = [["path", { d: "M12 2C8 2 4 8 4 14a8 8 0 0 0 16 0c0-6-4-12-8-12" }]], JP = [["path", { d: "m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18" }], ["circle", {
	cx: "9",
	cy: "18",
	r: "4"
}]], YP = [
	["path", { d: "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" }],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "19",
		r: "3"
	}]
], XP = [["path", { d: "M4 13a1 1 0 0 1-.72-1.695l7.257-7.668a2 2 0 0 1 2.926 0l7.256 7.668A1 1 0 0 1 20 13z" }], ["rect", {
	x: "3",
	y: "17",
	width: "18",
	height: "4",
	rx: "1"
}]], ZP = [
	["path", { d: "m18 10 2-2 2 2" }],
	["path", { d: "m18 14 2 2 2-2" }],
	["path", { d: "M2 19h14" }],
	["path", { d: "M4 19V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12" }],
	["path", { d: "M9 5v14" }]
], QP = [["ellipse", {
	cx: "12",
	cy: "12",
	rx: "10",
	ry: "6"
}]], $P = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "12",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "1"
	}]
], eF = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "12",
		r: "1"
	}]
], tF = [
	["path", { d: "M11 4a8 8 0 0 1 0 16H6.406A.4.4 0 0 1 6 19.594V4.406A.4.4 0 0 1 6.406 4z" }],
	["path", { d: "M4 10h17" }],
	["path", { d: "M4 14h17" }]
], nF = [
	["path", { d: "M10 3h6" }],
	["path", { d: "M13 3v4" }],
	["path", { d: "M2 10v6" }],
	["path", { d: "M2 13h4" }],
	["path", { d: "M6 16a2 2 0 0 0 2 2h1a2 2 0 0 1 1.6.8l.3.4a2 2 0 0 0 1.6.8h2.264a2 2 0 0 0 1.789-1.106l1.67-3.341a1 1 0 0 1 .895-.553H21a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-3.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 7h-4a1 1 0 0 0-.8.4l-.9 1.2a1 1 0 0 1-.8.4H7a1 1 0 0 0-1 1z" }]
], rF = [
	["path", { d: "M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" }],
	["path", { d: "M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" }],
	["line", {
		x1: "19",
		x2: "5",
		y1: "5",
		y2: "19"
	}]
], iF = [["path", { d: "M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" }], ["path", { d: "M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" }]], aF = [
	["line", {
		x1: "5",
		x2: "19",
		y1: "9",
		y2: "9"
	}],
	["line", {
		x1: "5",
		x2: "19",
		y1: "15",
		y2: "15"
	}],
	["line", {
		x1: "19",
		x2: "5",
		y1: "5",
		y2: "19"
	}]
], oF = [["line", {
	x1: "5",
	x2: "19",
	y1: "9",
	y2: "9"
}], ["line", {
	x1: "5",
	x2: "19",
	y1: "15",
	y2: "15"
}]], sF = [["path", { d: "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" }], ["path", { d: "m5.082 11.09 8.828 8.828" }]], cF = [
	["path", { d: "M10 8v1" }],
	["path", { d: "M14 8v1" }],
	["path", { d: "M18 8v1" }],
	["path", { d: "M19 17a2 2 0 0 0-1.765 1.059l-.47.882A2 2 0 0 1 15 20H9a2 2 0 0 1-1.765-1.059l-.47-.882A2 2 0 0 0 5 17H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2z" }],
	["path", { d: "M6 8v1" }]
], lF = [
	["path", { d: "M4 10h12" }],
	["path", { d: "M4 14h9" }],
	["path", { d: "M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2" }]
], uF = [
	["path", { d: "M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5" }],
	["path", { d: "M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16" }],
	["path", { d: "M2 21h13" }],
	["path", { d: "M3 7h11" }],
	["path", { d: "m9 11-2 3h3l-2 3" }]
], dF = [["path", { d: "M12 15V4" }], ["path", { d: "M12 20h.01" }]], fF = [
	["path", { d: "m15 15 6 6" }],
	["path", { d: "m15 9 6-6" }],
	["path", { d: "M21 16v5h-5" }],
	["path", { d: "M21 8V3h-5" }],
	["path", { d: "M3 16v5h5" }],
	["path", { d: "m3 21 6-6" }],
	["path", { d: "M3 8V3h5" }],
	["path", { d: "M9 9 3 3" }]
], pF = [
	["path", { d: "M15 3h6v6" }],
	["path", { d: "M10 14 21 3" }],
	["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]
], mF = [
	["path", { d: "m15 18-.722-3.25" }],
	["path", { d: "M2 8a10.645 10.645 0 0 0 20 0" }],
	["path", { d: "m20 15-1.726-2.05" }],
	["path", { d: "m4 15 1.726-2.05" }],
	["path", { d: "m9 18 .722-3.25" }]
], hF = [
	["path", { d: "M13.054 18.946a11 11 0 0 1-2.11 0" }],
	["path", { d: "M13.054 5.054a11 11 0 0 0-2.11-.001" }],
	["path", { d: "M17.072 6.274a11 11 0 0 1 1.753 1.173" }],
	["path", { d: "M18.825 16.552a11 11 0 0 1-1.753 1.174" }],
	["path", { d: "M2.514 13.303a11 11 0 0 1-.452-.954 1 1 0 0 1 0-.697 11 11 0 0 1 .45-.955" }],
	["path", { d: "M21.485 10.697a11 11 0 0 1 .453.955 1 1 0 0 1 0 .697 11 11 0 0 1-.453.954" }],
	["path", { d: "M5.173 7.448a11 11 0 0 1 1.753-1.174" }],
	["path", { d: "M6.926 17.726a11 11 0 0 1-1.753-1.174" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}]
], gF = [
	["path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" }],
	["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
	["path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" }],
	["path", { d: "m2 2 20 20" }]
], _F = [["path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "3"
}]], vF = [
	["path", { d: "M15 12v-1.584" }],
	["path", { d: "M17 10a5 5 0 0 0-3 1" }],
	["path", { d: "M7 10a5 5 0 0 1 3 1" }],
	["path", { d: "M9 12v-1.584" }],
	["path", { d: "M9 17a5 5 0 0 1 6.001 0" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], yF = [
	["path", { d: "M14 10h2" }],
	["path", { d: "M8 10h2" }],
	["path", { d: "M8 16h8" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], bF = [
	["path", { d: "M15 10V9" }],
	["path", { d: "M7.084 14.302a5.12 5.12 0 0 0 9.833 0 .24.24 0 0 0-.235-.302H7.32a.24.24 0 0 0-.235.302" }],
	["path", { d: "M9 10V9" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], xF = [
	["path", { d: "M15 10V9" }],
	["path", { d: "M8 16h8" }],
	["path", { d: "M9 10V9" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], SF = [
	["path", { d: "M15 10V9" }],
	["path", { d: "M9 10V9" }],
	["path", { d: "M9 16a5 5 0 0 1 6 0" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], CF = [
	["path", { d: "M13.267 2.08a10 10 0 1 0 8.653 8.653" }],
	["path", { d: "M15 10V9" }],
	["path", { d: "M16 5h6" }],
	["path", { d: "M16.472 15a6 6 0 0 1-8.943 0" }],
	["path", { d: "M19 2v6" }],
	["path", { d: "M9 10V9" }]
], wF = [
	["path", { d: "M15 10V9" }],
	["path", { d: "M16.472 15a6 6 0 0 1-8.943 0" }],
	["path", { d: "M9 10V9" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], TF = [
	["path", { d: "M12 16h.01" }],
	["path", { d: "M16 16h.01" }],
	["path", { d: "M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z" }],
	["path", { d: "M8 16h.01" }]
], EF = [["path", { d: "M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618z" }], ["path", { d: "M12 12v.01" }]], DF = [
	["path", { d: "M10.083 5.428 5.57 4.083a2 2 0 1 0 .001 3.834l4.512-1.345" }],
	["path", { d: "M12 8v3" }],
	["path", { d: "m13.917 5.428 4.511-1.345a2 2 0 1 1 0 3.834l-4.51-1.345" }],
	["path", { d: "M18 17v-4.006" }],
	["path", { d: "M22 11v8" }],
	["path", { d: "M22 12h-3a1 1 0 0 0-1 .994h-2.539a4 4 0 0 0-6.915-.012L7 13a5 5 0 0 0-5 5v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1a1 1 0 0 1 .995-1l1.552.018a4 4 0 0 0 6.907 0L18 17a1 1 0 0 0 1 1h3" }],
	["circle", {
		cx: "12",
		cy: "6",
		r: "2"
	}]
], OF = [
	["path", { d: "M14.086 18.412A2 2 0 0 1 12.67 19H5v-7.672a2 2 0 0 1 .586-1.414L11.75 3.75a6 6 0 1 1 8.49 8.49z" }],
	["path", { d: "M16 8 2 22" }],
	["path", { d: "M17.488 15H9" }]
], kF = [
	["path", { d: "M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z" }],
	["path", { d: "M6 8h4" }],
	["path", { d: "M6 18h4" }],
	["path", { d: "m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z" }],
	["path", { d: "M14 8h4" }],
	["path", { d: "M14 18h4" }],
	["path", { d: "m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z" }]
], AF = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["path", { d: "M12 2v4" }],
	["path", { d: "m6.8 15-3.5 2" }],
	["path", { d: "m20.7 7-3.5 2" }],
	["path", { d: "M6.8 9 3.3 7" }],
	["path", { d: "m20.7 17-3.5-2" }],
	["path", { d: "m9 22 3-8 3 8" }],
	["path", { d: "M8 22h8" }],
	["path", { d: "M18 18.7a9 9 0 1 0-12 0" }]
], jF = [
	["path", { d: "M13.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v11.5" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 12v-1" }],
	["path", { d: "M8 18v-2" }],
	["path", { d: "M8 7V6" }],
	["circle", {
		cx: "8",
		cy: "20",
		r: "2"
	}]
], MF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m8 18 4-4" }],
	["path", { d: "M8 10v8h8" }]
], NF = [
	["path", { d: "M13 22h5a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.3" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m7.69 16.479 1.29 4.88a.5.5 0 0 1-.698.591l-1.843-.849a1 1 0 0 0-.879.001l-1.846.85a.5.5 0 0 1-.692-.593l1.29-4.88" }],
	["circle", {
		cx: "6",
		cy: "14",
		r: "3"
	}]
], PF = [["path", { d: "M12 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 12 18z" }], ["path", { d: "M2 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 2 18z" }]], FF = [
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M14.692 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.804" }],
	["path", { d: "M2.264 13.752 7 16.5l4.737-2.748" }],
	["path", { d: "M2.995 13.014A2 2 0 0 0 2 14.744v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 12 18.26v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z" }],
	["path", { d: "M7 16.5V22" }]
], IF = [
	["path", { d: "M14 22h4a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v6" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M5 14a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1 1 1 0 0 1 1 1v2a1 1 0 0 0 1 1" }],
	["path", { d: "M9 22a1 1 0 0 0 1-1v-2a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-2a1 1 0 0 0-1-1" }]
], LF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1" }],
	["path", { d: "M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1" }]
], RF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 18v-2" }],
	["path", { d: "M12 18v-4" }],
	["path", { d: "M16 18v-6" }]
], zF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 18v-1" }],
	["path", { d: "M12 18v-6" }],
	["path", { d: "M16 18v-3" }]
], BF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m16 13-3.5 3.5-2-2L8 17" }]
], VF = [
	["path", { d: "M15.941 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.704l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.512" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M4.017 11.512a6 6 0 1 0 8.466 8.475" }],
	["path", { d: "M9 16a1 1 0 0 1-1-1v-4c0-.552.45-1.008.995-.917a6 6 0 0 1 4.922 4.922c.091.544-.365.995-.917.995z" }]
], HF = [
	["path", { d: "M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m14 20 2 2 4-4" }]
], UF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m9 15 2 2 4-4" }]
], WF = [
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M14.5 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v4.512" }],
	["path", { d: "M7 15.5v1.7l1 .625" }],
	["circle", {
		cx: "7",
		cy: "17",
		r: "5"
	}]
], GF = [
	["path", { d: "M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m5 16-3 3 3 3" }],
	["path", { d: "m9 22 3-3-3-3" }]
], KF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10 12.5 8 15l2 2.5" }],
	["path", { d: "m14 12.5 2 2.5-2 2.5" }]
], qF = [
	["path", { d: "M15 8a1 1 0 0 1-1-1V2a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8z" }],
	["path", { d: "M20 8v12a2 2 0 0 1-2 2h-4.182" }],
	["path", { d: "m3.305 19.53.923-.382" }],
	["path", { d: "M4 10.592V4a2 2 0 0 1 2-2h8" }],
	["path", { d: "m4.228 16.852-.924-.383" }],
	["path", { d: "m5.852 15.228-.383-.923" }],
	["path", { d: "m5.852 20.772-.383.924" }],
	["path", { d: "m8.148 15.228.383-.923" }],
	["path", { d: "m8.53 21.696-.382-.924" }],
	["path", { d: "m9.773 16.852.922-.383" }],
	["path", { d: "m9.773 19.148.922.383" }],
	["circle", {
		cx: "7",
		cy: "18",
		r: "3"
	}]
], JF = [
	["path", { d: "M12 12v8a5 2 0 0 1-10 0v-8" }],
	["path", { d: "M12 16a5 2 0 0 1-10 0" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M4 6.3V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-2.43" }],
	["ellipse", {
		cx: "7",
		cy: "12",
		rx: "5",
		ry: "2"
	}]
], YF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M9 10h6" }],
	["path", { d: "M12 13V7" }],
	["path", { d: "M9 17h6" }]
], XF = [
	["path", { d: "M4 12V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10 16h2v6" }],
	["path", { d: "M10 22h4" }],
	["rect", {
		x: "2",
		y: "16",
		width: "4",
		height: "6",
		rx: "2"
	}]
], ZF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M12 18v-6" }],
	["path", { d: "m9 15 3 3 3-3" }]
], QF = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M12 9v4" }],
	["path", { d: "M12 17h.01" }]
], $F = [
	["path", { d: "M4 6.835V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-.343" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M2 19a2 2 0 0 1 4 0v1a2 2 0 0 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 0 1-4 0v-1a2 2 0 0 1 4 0" }]
], eI = [
	["path", { d: "M13 22h5a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v7" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M3.62 18.8A2.25 2.25 0 1 1 7 15.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a1 1 0 0 1-1.507 0z" }]
], tI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["circle", {
		cx: "10",
		cy: "12",
		r: "2"
	}],
	["path", { d: "m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22" }]
], nI = [
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" }],
	["path", { d: "M4 15h8" }],
	["path", { d: "m9 18 3-3-3-3" }]
], rI = [
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M4 12v6" }],
	["path", { d: "M4 14h2" }],
	["path", { d: "M9.65 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v4" }],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2"
	}]
], iI = [
	["path", { d: "M4 9.8V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M9 17v-2a2 2 0 0 0-4 0v2" }],
	["rect", {
		width: "8",
		height: "5",
		x: "3",
		y: "17",
		rx: "1"
	}]
], aI = [
	["path", { d: "M20 14V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M14 18h6" }]
], oI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M9 15h6" }]
], sI = [
	["path", { d: "M11.65 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v10.35" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 20v-7l3 1.474" }],
	["circle", {
		cx: "6",
		cy: "20",
		r: "2"
	}]
], cI = [
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M4 9.344V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-1.821-1.172" }],
	["path", { d: "m7 12-3 3" }],
	["path", { d: "m7 18-3-3h8" }]
], lI = [
	["path", { d: "M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z" }],
	["path", { d: "M14.487 7.858A1 1 0 0 1 14 7V2" }],
	["path", { d: "M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516" }],
	["path", { d: "M8 18h1" }]
], uI = [
	["path", { d: "M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z" }]
], dI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z" }]
], fI = [
	["path", { d: "M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M14 19h6" }],
	["path", { d: "M17 16v6" }]
], pI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M9 15h6" }],
	["path", { d: "M12 18v-6" }]
], mI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
	["path", { d: "M12 17h.01" }]
], hI = [
	["path", { d: "M20 10V8a2.4 2.4 0 0 0-.706-1.704l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4.35" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M16 14a2 2 0 0 0-2 2" }],
	["path", { d: "M16 22a2 2 0 0 1-2-2" }],
	["path", { d: "M20 14a2 2 0 0 1 2 2" }],
	["path", { d: "M20 22a2 2 0 0 0 2-2" }]
], gI = [
	["path", { d: "M11.1 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.589 3.588A2.4 2.4 0 0 1 20 8v3.25" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m21 22-2.88-2.88" }],
	["circle", {
		cx: "16",
		cy: "17",
		r: "3"
	}]
], _I = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["circle", {
		cx: "11.5",
		cy: "14.5",
		r: "2.5"
	}],
	["path", { d: "M13.3 16.3 15 18" }]
], vI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 15h.01" }],
	["path", { d: "M11.5 13.5a2.5 2.5 0 0 1 0 3" }],
	["path", { d: "M15 12a5 5 0 0 1 0 6" }]
], yI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 12h8" }],
	["path", { d: "M10 11v2" }],
	["path", { d: "M8 17h8" }],
	["path", { d: "M14 16v2" }]
], bI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 13h2" }],
	["path", { d: "M14 13h2" }],
	["path", { d: "M8 17h2" }],
	["path", { d: "M14 17h2" }]
], xI = [
	["path", { d: "M11 21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1" }],
	["path", { d: "M16 16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1" }],
	["path", { d: "M21 6a2 2 0 0 0-.586-1.414l-2-2A2 2 0 0 0 17 2h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1z" }]
], SI = [
	["path", { d: "M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m10 18 3-3-3-3" }]
], CI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m8 16 2-2-2-2" }],
	["path", { d: "M12 18h4" }]
], wI = [
	["path", { d: "M10 9H8" }],
	["path", { d: "M12.536 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8" }],
	["path", { d: "M13.5 17H8" }],
	["path", { d: "M15 8a1 1 0 0 1-1-1V2a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8z" }],
	["path", { d: "M16 13H8" }],
	["path", { d: "M18 22v-4" }],
	["path", { d: "M20 20h-4" }],
	["path", { d: "M20 8v1.127" }],
	["path", { d: "M21 13v2" }],
	["path", { d: "M22 14h-2" }]
], TI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10 9H8" }],
	["path", { d: "M16 13H8" }],
	["path", { d: "M16 17H8" }]
], EI = [
	["path", { d: "M12 22h6a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v6" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M3 16v-1.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5V16" }],
	["path", { d: "M6 22h2" }],
	["path", { d: "M7 14v8" }]
], DI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M11 18h2" }],
	["path", { d: "M12 12v6" }],
	["path", { d: "M9 13v-.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v.5" }]
], OI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M12 12v6" }],
	["path", { d: "m15 15-3-3-3 3" }]
], kI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M16 22a4 4 0 0 0-8 0" }],
	["circle", {
		cx: "12",
		cy: "15",
		r: "3"
	}]
], AI = [
	["path", { d: "M4 12V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m10 17.843 3.033-1.755a.64.64 0 0 1 .967.56v4.704a.65.65 0 0 1-.967.56L10 20.157" }],
	["rect", {
		width: "7",
		height: "6",
		x: "3",
		y: "16",
		rx: "1"
	}]
], jI = [
	["path", { d: "M4 11.55V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-1.95" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M12 15a5 5 0 0 1 0 6" }],
	["path", { d: "M8 14.502a.5.5 0 0 0-.826-.381l-1.893 1.631a1 1 0 0 1-.651.243H3.5a.5.5 0 0 0-.5.501v3.006a.5.5 0 0 0 .5.501h1.129a1 1 0 0 1 .652.243l1.893 1.633a.5.5 0 0 0 .826-.38z" }]
], MI = [
	["path", { d: "M11 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m15 17 5 5" }],
	["path", { d: "m20 17-5 5" }]
], NI = [
	["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m14.5 12.5-5 5" }],
	["path", { d: "m9.5 12.5 5 5" }]
], PI = [["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }], ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }]], FI = [
	["path", { d: "M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" }],
	["path", { d: "M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" }],
	["path", { d: "M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" }]
], II = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 3v18" }],
	["path", { d: "M3 7.5h4" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M3 16.5h4" }],
	["path", { d: "M17 3v18" }],
	["path", { d: "M17 7.5h4" }],
	["path", { d: "M17 16.5h4" }]
], LI = [
	["path", { d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" }],
	["path", { d: "M14 13.12c0 2.38 0 6.38-1 8.88" }],
	["path", { d: "M17.29 21.02c.12-.6.43-2.3.5-3.02" }],
	["path", { d: "M2 12a10 10 0 0 1 18-6" }],
	["path", { d: "M2 16h.01" }],
	["path", { d: "M21.8 16c.2-2 .131-5.354 0-6" }],
	["path", { d: "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" }],
	["path", { d: "M8.65 22c.21-.66.45-1.32.57-2" }],
	["path", { d: "M9 6.8a6 6 0 0 1 9 5.2v2" }]
], RI = [
	["path", { d: "M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5" }],
	["path", { d: "M9 18h8" }],
	["path", { d: "M18 3h-3" }],
	["path", { d: "M11 3a6 6 0 0 0-6 6v11" }],
	["path", { d: "M5 13h4" }],
	["path", { d: "M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z" }]
], zI = [
	["path", { d: "M18 12.47v.03m0-.5v.47m-.475 5.056A6.7 6.7 0 0 1 15 18c-3.56 0-7.56-2.53-8.5-6 .348-1.28 1.114-2.433 2.121-3.38m3.444-2.088A8.8 8.8 0 0 1 15 6c3.56 0 6.06 2.54 7 6-.309 1.14-.786 2.177-1.413 3.058" }],
	["path", { d: "M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33m7.48-4.372A9.8 9.8 0 0 1 16 6.07m0 11.86a9.8 9.8 0 0 1-1.728-3.618" }],
	["path", { d: "m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98M8.53 3h5.27a2 2 0 0 1 1.98 1.67l.23 1.4M2 2l20 20" }]
], BI = [["path", { d: "M2 16s9-15 20-4C11 23 2 8 2 8" }]], VI = [
	["path", { d: "m17.586 11.414-5.93 5.93a1 1 0 0 1-8-8l3.137-3.137a.707.707 0 0 1 1.207.5V10" }],
	["path", { d: "M20.414 8.586 22 7" }],
	["circle", {
		cx: "19",
		cy: "10",
		r: "2"
	}]
], HI = [
	["path", { d: "M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6" }],
	["path", { d: "M18 12v.5" }],
	["path", { d: "M16 17.93a9.77 9.77 0 0 1 0-11.86" }],
	["path", { d: "M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33" }],
	["path", { d: "M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4" }],
	["path", { d: "m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98" }]
], UI = [
	["path", { d: "M4 11h1" }],
	["path", { d: "M8 15a2 2 0 0 1-4 0V3a1 1 0 0 1 1-1h.5C14 2 20 9 20 18v4" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "2"
	}]
], WI = [
	["path", { d: "M16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M4 22V4" }],
	["path", { d: "M7.656 2H8c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10.347" }]
], GI = [["path", { d: "M18 22V2.8a.8.8 0 0 0-1.17-.71L5.45 7.78a.8.8 0 0 0 0 1.44L18 15.5" }]], KI = [["path", { d: "M6 22V2.8a.8.8 0 0 1 1.17-.71l11.38 5.69a.8.8 0 0 1 0 1.44L6 15.5" }]], qI = [["path", { d: "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" }]], JI = [
	["path", { d: "M12 2c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 17 10a5 5 0 1 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C8 4.5 11 2 12 2" }],
	["path", { d: "m5 22 14-4" }],
	["path", { d: "m5 18 14 4" }]
], YI = [["path", { d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" }]], XI = [
	["path", { d: "M11.652 6H18" }],
	["path", { d: "M12 13v1" }],
	["path", { d: "M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V6" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M7.649 2H17a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8a4 4 0 0 0-.55 1.007" }]
], ZI = [
	["path", { d: "M12 13v1" }],
	["path", { d: "M17 2a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8A4 4 0 0 0 16 12v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V3a1 1 0 0 1 1-1z" }],
	["path", { d: "M6 6h12" }]
], QI = [
	["path", { d: "M10 2v2.343" }],
	["path", { d: "M14 2v6.343" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-1.755-2.96l5.227-9.563" }],
	["path", { d: "M6.453 15H15" }],
	["path", { d: "M8.5 2h7" }]
], $I = [
	["path", { d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" }],
	["path", { d: "M6.453 15h11.094" }],
	["path", { d: "M8.5 2h7" }]
], eL = [
	["path", { d: "M10 2v6.292a7 7 0 1 0 4 0V2" }],
	["path", { d: "M5 15h14" }],
	["path", { d: "M8.5 2h7" }]
], tL = [
	["path", { d: "M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" }],
	["circle", {
		cx: "12",
		cy: "8",
		r: "2"
	}],
	["path", { d: "M12 10v12" }],
	["path", { d: "M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5" }],
	["path", { d: "M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5" }]
], nL = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["path", { d: "M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5" }],
	["path", { d: "M12 7.5V9" }],
	["path", { d: "M7.5 12H9" }],
	["path", { d: "M16.5 12H15" }],
	["path", { d: "M12 16.5V15" }],
	["path", { d: "m8 8 1.88 1.88" }],
	["path", { d: "M14.12 9.88 16 8" }],
	["path", { d: "m8 16 1.88-1.88" }],
	["path", { d: "M14.12 14.12 16 16" }]
], rL = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }]
], iL = [
	["circle", {
		cx: "15",
		cy: "19",
		r: "2"
	}],
	["path", { d: "M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1" }],
	["path", { d: "M15 11v-1" }],
	["path", { d: "M15 17v-2" }]
], aL = [["path", { d: "M12 6v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834a.25.25 0 0 0 .406-.195V6" }], ["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" }]], oL = [
	["path", { d: "M17 15.5v1.7l1 .625" }],
	["path", { d: "M8.512 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.516" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}]
], sL = [["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }], ["path", { d: "M2 10h20" }]], cL = [["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }], ["path", { d: "m9 13 2 2 4-4" }]], lL = [
	["path", { d: "M10 10.5 8 13l2 2.5" }],
	["path", { d: "m14 10.5 2 2.5-2 2.5" }],
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" }]
], uL = [
	["path", { d: "M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.98a2 2 0 0 1 1.69.9l.66 1.2A2 2 0 0 0 12 6h8a2 2 0 0 1 2 2v3.3" }],
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "m20.772 16.852.924-.383" }],
	["path", { d: "m20.772 19.148.924.383" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], dL = [["path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2" }], ["circle", {
	cx: "12",
	cy: "13",
	r: "1"
}]], fL = [
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }],
	["path", { d: "M12 10v6" }],
	["path", { d: "m15 13-3 3-3-3" }]
], pL = [
	["path", { d: "M18 19a5 5 0 0 1-5-5v8" }],
	["path", { d: "M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5" }],
	["circle", {
		cx: "13",
		cy: "12",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "19",
		r: "2"
	}]
], mL = [
	["circle", {
		cx: "12",
		cy: "13",
		r: "2"
	}],
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }],
	["path", { d: "M14 13h3" }],
	["path", { d: "M7 13h3" }]
], hL = [["path", { d: "M10.638 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.417" }], ["path", { d: "M14.62 18.8A2.25 2.25 0 1 1 18 15.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z" }]], gL = [
	["path", { d: "M2 13h8" }],
	["path", { d: "M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1" }],
	["path", { d: "m7 16 3-3-3-3" }]
], _L = [
	["path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2" }],
	["path", { d: "M8 10v4" }],
	["path", { d: "M12 10v2" }],
	["path", { d: "M16 10v6" }]
], vL = [
	["path", { d: "M13 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.36" }],
	["path", { d: "M19 12v6" }],
	["path", { d: "M19 14h2" }],
	["circle", {
		cx: "19",
		cy: "20",
		r: "2"
	}]
], yL = [["path", { d: "M9 13h6" }], ["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]], bL = [
	["rect", {
		width: "8",
		height: "5",
		x: "14",
		y: "17",
		rx: "1"
	}],
	["path", { d: "M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5" }],
	["path", { d: "M20 17v-2a2 2 0 1 0-4 0v2" }]
], xL = [
	["path", { d: "M12 14v4" }],
	["path", { d: "M17 4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l.6.8a1.5 1.5 0 0 0 1.2.6z" }],
	["path", { d: "M21 20h-7" }],
	["path", { d: "M3 20h7" }],
	["circle", {
		cx: "12",
		cy: "20",
		r: "2"
	}]
], SL = [["path", { d: "m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2" }], ["circle", {
	cx: "14",
	cy: "15",
	r: "1"
}]], CL = [["path", { d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" }]], wL = [
	["path", { d: "M2 13h8" }],
	["path", { d: "M2 7.37V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-1.796-1" }],
	["path", { d: "m5 10-3 3 3 3" }]
], TL = [["path", { d: "M2 11.5V5a2 2 0 0 1 2-2h3.9c.7 0 1.3.3 1.7.9l.8 1.2c.4.6 1 .9 1.7.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5" }], ["path", { d: "M11.378 13.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }]], EL = [
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }],
	["path", { d: "M22 11.354V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9.354" }]
], DL = [
	["path", { d: "M12 10v6" }],
	["path", { d: "M9 13h6" }],
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]
], OL = [
	["path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2" }],
	["circle", {
		cx: "12",
		cy: "13",
		r: "2"
	}],
	["path", { d: "M12 15v5" }]
], kL = [
	["circle", {
		cx: "11.5",
		cy: "12.5",
		r: "2.5"
	}],
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }],
	["path", { d: "M13.3 14.3 15 16" }]
], AL = [
	["path", { d: "M10.7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4.1" }],
	["path", { d: "m21 21-1.9-1.9" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "3"
	}]
], jL = [["path", { d: "M2 9.35V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7" }], ["path", { d: "m8 16 3-3-3-3" }]], ML = [
	["path", { d: "M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v.5" }],
	["path", { d: "M12 10v4h4" }],
	["path", { d: "m12 14 1.535-1.605a5 5 0 0 1 8 1.5" }],
	["path", { d: "M22 22v-4h-4" }],
	["path", { d: "m22 18-1.535 1.605a5 5 0 0 1-8-1.5" }]
], NL = [
	["path", { d: "M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z" }],
	["path", { d: "M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z" }],
	["path", { d: "M3 5a2 2 0 0 0 2 2h3" }],
	["path", { d: "M3 3v13a2 2 0 0 0 2 2h3" }]
], PL = [
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }],
	["path", { d: "M12 10v6" }],
	["path", { d: "m9 13 3-3 3 3" }]
], FL = [
	["path", { d: "M10.254 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.255" }],
	["path", { d: "M22 22a4 4 0 0 0-8 0" }],
	["circle", {
		cx: "18",
		cy: "15",
		r: "3"
	}]
], IL = [
	["path", { d: "M5.254 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.255" }],
	["circle", {
		cx: "13",
		cy: "15",
		r: "3"
	}],
	["path", { d: "M17 22a4 4 0 0 0-8 0" }],
	["path", { d: "M22 22a4 4 0 0 0-1.76-3.314 1 1 0 0 1-.14-1.543 3 3 0 0 0-.6-4.741" }]
], LL = [
	["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }],
	["path", { d: "m9.5 10.5 5 5" }],
	["path", { d: "m14.5 10.5-5 5" }]
], RL = [["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]], zL = [["path", { d: "M20 5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l.6.8a1.5 1.5 0 0 0 1.2.6z" }], ["path", { d: "M3 8.268a2 2 0 0 0-1 1.738V19a2 2 0 0 0 2 2h11a2 2 0 0 0 1.732-1" }]], BL = [
	["path", { d: "M11 13a3 3 0 0 1 3-3h6.577c.632 0 1.107-.582.906-1.181A10 10 0 1 0 4.797 18.936 3.63 3.63 0 0 0 11 16.368z" }],
	["path", { d: "M11 14h9a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2 5 5 0 0 1-5-5v-3" }],
	["path", { d: "M22 18H10.7" }],
	["path", { d: "M7 14h.01" }]
], VL = [
	["path", { d: "m12 7.055-4.703 3.417-2.905-.944" }],
	["path", { d: "m15.651 21.312 1.051-2.84-1.795-2.471 1.797-5.53L12 7.056V4" }],
	["path", { d: "m16.702 18.472 3.026-.122" }],
	["path", { d: "m16.704 10.472 2.905-.944.819-2.915" }],
	["path", { d: "m19.609 9.528 2.376 1.877" }],
	["path", { d: "m3.573 6.612.819 2.916-2.376 1.877" }],
	["path", { d: "M7.297 10.472 9.094 16h5.813" }],
	["path", { d: "m8.35 21.312-1.052-2.84-3.026-.122" }],
	["path", { d: "m9.094 16-1.796 2.472" }],
	["path", { d: "M9.48 2.32 12 4l2.52-1.68" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], HL = [
	["path", { d: "M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0" }],
	["path", { d: "M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0" }],
	["path", { d: "M16 17h4" }],
	["path", { d: "M4 13h4" }]
], UL = [
	["path", { d: "M12 12H5a2 2 0 0 0-2 2v5" }],
	["path", { d: "M15 19h7" }],
	["path", { d: "M16 19V2" }],
	["path", { d: "M6 12V7a2 2 0 0 1 2-2h2.172a2 2 0 0 1 1.414.586l3.828 3.828A2 2 0 0 1 16 10.828" }],
	["path", { d: "M7 19h4" }],
	["circle", {
		cx: "13",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "2"
	}]
], WL = [
	["path", { d: "M4 14h6" }],
	["path", { d: "M4 2h10" }],
	["rect", {
		x: "4",
		y: "18",
		width: "16",
		height: "4",
		rx: "1"
	}],
	["rect", {
		x: "4",
		y: "6",
		width: "16",
		height: "4",
		rx: "1"
	}]
], GL = [["path", { d: "m15 17 5-5-5-5" }], ["path", { d: "M4 18v-2a4 4 0 0 1 4-4h12" }]], KL = [
	["line", {
		x1: "22",
		x2: "2",
		y1: "6",
		y2: "6"
	}],
	["line", {
		x1: "22",
		x2: "2",
		y1: "18",
		y2: "18"
	}],
	["line", {
		x1: "6",
		x2: "6",
		y1: "2",
		y2: "22"
	}],
	["line", {
		x1: "18",
		x2: "18",
		y1: "2",
		y2: "22"
	}]
], qL = [
	["path", { d: "M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5" }],
	["path", { d: "M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16" }],
	["path", { d: "M2 21h13" }],
	["path", { d: "M3 9h11" }]
], JL = [
	["path", { d: "M13.354 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14v6a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341l1.218-1.348" }],
	["path", { d: "M16 6h6" }],
	["path", { d: "M19 3v6" }]
], YL = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["rect", {
		width: "10",
		height: "8",
		x: "7",
		y: "8",
		rx: "1"
	}]
], XL = [
	["path", { d: "M12.531 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14v6a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341l.427-.473" }],
	["path", { d: "m16.5 3.5 5 5" }],
	["path", { d: "m21.5 3.5-5 5" }]
], ZL = [["path", { d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z" }]], QL = [
	["path", { d: "M16.005 15.108a5.041 6.52 28.25 0 0-8.008-6.217 5.041 6.52 28.25 0 0 8.008 6.217A11.884 7.288-60.76 0 1 4.029 7.001" }],
	["path", { d: "M17 21h.01" }],
	["path", { d: "M7 3h.01" }],
	["path", { d: "M7.997 8.891a11.885 7.288-60.756 0 1 11.977 8.107" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1",
		fill: "currentColor"
	}]
], $L = [
	["path", { d: "M2 7v10" }],
	["path", { d: "M6 5v14" }],
	["rect", {
		width: "12",
		height: "18",
		x: "10",
		y: "3",
		rx: "2"
	}]
], eR = [
	["path", { d: "M2 3v18" }],
	["rect", {
		width: "12",
		height: "18",
		x: "6",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M22 3v18" }]
], tR = [
	["rect", {
		width: "18",
		height: "14",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M4 21h1" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M14 21h1" }],
	["path", { d: "M19 21h1" }]
], nR = [
	["path", { d: "M7 2h10" }],
	["path", { d: "M5 6h14" }],
	["rect", {
		width: "18",
		height: "12",
		x: "3",
		y: "10",
		rx: "2"
	}]
], rR = [
	["path", { d: "M3 2h18" }],
	["rect", {
		width: "18",
		height: "12",
		x: "3",
		y: "6",
		rx: "2"
	}],
	["path", { d: "M3 22h18" }]
], iR = [
	["line", {
		x1: "6",
		x2: "10",
		y1: "11",
		y2: "11"
	}],
	["line", {
		x1: "8",
		x2: "8",
		y1: "9",
		y2: "13"
	}],
	["line", {
		x1: "15",
		x2: "15.01",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "18",
		x2: "18.01",
		y1: "10",
		y2: "10"
	}],
	["path", { d: "M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5" }]
], aR = [
	["path", { d: "M11.146 15.854a1.207 1.207 0 0 1 1.708 0l1.56 1.56A2 2 0 0 1 15 18.828V21a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-2.172a2 2 0 0 1 .586-1.414z" }],
	["path", { d: "M18.828 15a2 2 0 0 1-1.414-.586l-1.56-1.56a1.207 1.207 0 0 1 0-1.708l1.56-1.56A2 2 0 0 1 18.828 9H21a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1z" }],
	["path", { d: "M6.586 14.414A2 2 0 0 1 5.172 15H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h2.172a2 2 0 0 1 1.414.586l1.56 1.56a1.207 1.207 0 0 1 0 1.708z" }],
	["path", { d: "M9 3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.172a2 2 0 0 1-.586 1.414l-1.56 1.56a1.207 1.207 0 0 1-1.708 0l-1.56-1.56A2 2 0 0 1 9 5.172z" }]
], oR = [
	["line", {
		x1: "6",
		x2: "10",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "8",
		x2: "8",
		y1: "10",
		y2: "14"
	}],
	["line", {
		x1: "15",
		x2: "15.01",
		y1: "13",
		y2: "13"
	}],
	["line", {
		x1: "18",
		x2: "18.01",
		y1: "11",
		y2: "11"
	}],
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		rx: "2"
	}]
], sR = [
	["path", { d: "M2 12h2" }],
	["path", { d: "M8 12h2" }],
	["path", { d: "M14 12h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "M3 21v-3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3" }],
	["path", { d: "M3 3v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V3" }]
], cR = [["path", { d: "m12 14 4-4" }], ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0" }]], lR = [
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M21 3h-3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3" }],
	["path", { d: "M3 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3" }]
], uR = [
	["path", { d: "m14 13-8.381 8.38a1 1 0 0 1-3.001-3l8.384-8.381" }],
	["path", { d: "m16 16 6-6" }],
	["path", { d: "m21.5 10.5-8-8" }],
	["path", { d: "m8 8 6-6" }],
	["path", { d: "m8.5 7.5 8 8" }]
], dR = [
	["path", { d: "M10.5 3 8 9l4 13 4-13-2.5-6" }],
	["path", { d: "M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" }],
	["path", { d: "M2 9h20" }]
], fR = [
	["path", { d: "M10 10V3" }],
	["path", { d: "M14 10V3" }],
	["path", { d: "M19 13a7 7 0 1 0-7 7" }],
	["path", { d: "M5 20h14" }]
], pR = [
	["path", { d: "m11 2 .925 1.848" }],
	["path", { d: "M13 15h.01" }],
	["path", { d: "M13.424 7.768a2 2 0 1 1 2.808 2.808" }],
	["path", { d: "m16 21-1-2.472" }],
	["path", { d: "M16.988 16.988A12 12 0 0 1 9 20a5 5 0 0 1-2.759-9.171 8.8 8.8 0 0 0 2.307-2.28" }],
	["path", { d: "m19 2-1 1.804" }],
	["path", { d: "m2 19 2.746-1.373" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m22 16-2.474-2.13a12 12 0 0 0 1.376-3.786 6 6 0 0 0-10.313-5.151" }],
	["path", { d: "m22 5-1.804 1" }],
	["path", { d: "m3 10 2 2" }],
	["path", { d: "M9 16h.01" }],
	["path", { d: "M9 20v2" }]
], mR = [
	["path", { d: "m11 2 .925 1.848" }],
	["path", { d: "M13 15h.01" }],
	["path", { d: "m16 21-1-2.472" }],
	["path", { d: "m19 2-1 1.804" }],
	["path", { d: "m2 19 2.746-1.373" }],
	["path", { d: "m22 16-2.474-2.13" }],
	["path", { d: "m22 5-1.804 1" }],
	["path", { d: "m3 10 2 2" }],
	["path", { d: "M9 16h.01" }],
	["path", { d: "M9 20v2" }],
	["path", { d: "M9.33 7.035c-.51 1.478-1.786 2.93-3.09 3.794A5 5 0 0 0 9 20a12.1 12.1 0 0 0 11.902-9.916A6 6 0 0 0 9.33 7.035" }],
	["circle", {
		cx: "15",
		cy: "9",
		r: "2"
	}]
], hR = [
	["path", { d: "M15 10v1" }],
	["path", { d: "M7.528 20.472a1.6 1.6 0 0 1 2.277 0l1.057 1.056a1.6 1.6 0 0 0 2.276 0l1.057-1.056a1.6 1.6 0 0 1 2.277 0l1.114 1.114a1.4 1.4 0 0 0 2.414-1V10a8 8 0 0 0-16 0v10.586a1.4 1.4 0 0 0 2.414 1z" }],
	["path", { d: "M9 10v1" }]
], gR = [
	["path", { d: "M15 6a9 9 0 0 0-9 9V3" }],
	["path", { d: "M21 18h-6" }],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3"
	}]
], _R = [
	["path", { d: "M12 7v14" }],
	["path", { d: "M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" }],
	["path", { d: "M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5" }],
	["rect", {
		x: "3",
		y: "7",
		width: "18",
		height: "4",
		rx: "1"
	}]
], vR = [
	["path", { d: "M6 3v12" }],
	["path", { d: "M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6" }],
	["path", { d: "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6" }],
	["path", { d: "M15 6a9 9 0 0 0-9 9" }],
	["path", { d: "M18 15v6" }],
	["path", { d: "M21 18h-6" }]
], yR = [
	["path", { d: "M15 6a9 9 0 0 0-9 9V3" }],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3"
	}]
], bR = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["line", {
		x1: "3",
		x2: "9",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "15",
		x2: "21",
		y1: "12",
		y2: "12"
	}]
], xR = [
	["path", { d: "M12 3v6" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["path", { d: "M12 15v6" }]
], SR = [
	["circle", {
		cx: "5",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M12 6h5a2 2 0 0 1 2 2v7" }],
	["path", { d: "m15 9-3-3 3-3" }],
	["circle", {
		cx: "19",
		cy: "18",
		r: "3"
	}],
	["path", { d: "M12 18H7a2 2 0 0 1-2-2V9" }],
	["path", { d: "m9 15 3 3-3 3" }]
], CR = [
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M13 6h3a2 2 0 0 1 2 2v7" }],
	["path", { d: "M11 18H8a2 2 0 0 1-2-2V9" }]
], wR = [
	["circle", {
		cx: "12",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" }],
	["path", { d: "M12 12v3" }]
], TR = [
	["circle", {
		cx: "5",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M5 9v6" }],
	["circle", {
		cx: "5",
		cy: "18",
		r: "3"
	}],
	["path", { d: "M12 3v18" }],
	["circle", {
		cx: "19",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M16 15.7A9 9 0 0 0 19 9" }]
], ER = [
	["path", { d: "M12 6h4a2 2 0 0 1 2 2v7" }],
	["path", { d: "M6 12v9" }],
	["path", { d: "m8.5 3.5-5 5" }],
	["path", { d: "m8.5 8.5-5-5" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], DR = [
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M6 21V9a9 9 0 0 0 9 9" }]
], OR = [
	["circle", {
		cx: "5",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M5 9v12" }],
	["circle", {
		cx: "19",
		cy: "18",
		r: "3"
	}],
	["path", { d: "m15 9-3-3 3-3" }],
	["path", { d: "M12 6h5a2 2 0 0 1 2 2v7" }]
], kR = [
	["path", { d: "m15.5 3.5 5 5" }],
	["path", { d: "m15.5 8.5 5-5" }],
	["path", { d: "M18 11.62V15" }],
	["path", { d: "M6 9v12" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}]
], AR = [
	["circle", {
		cx: "5",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M5 9v12" }],
	["path", { d: "m15 9-3-3 3-3" }],
	["path", { d: "M12 6h5a2 2 0 0 1 2 2v3" }],
	["path", { d: "M19 15v6" }],
	["path", { d: "M22 18h-6" }]
], jR = [
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M6 9v12" }],
	["path", { d: "M13 6h3a2 2 0 0 1 2 2v3" }],
	["path", { d: "M18 15v6" }],
	["path", { d: "M21 18h-6" }]
], MR = [
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M18 6V5" }],
	["path", { d: "M18 11v-1" }],
	["line", {
		x1: "6",
		x2: "6",
		y1: "9",
		y2: "21"
	}]
], NR = [
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M13 6h3a2 2 0 0 1 2 2v7" }],
	["line", {
		x1: "6",
		x2: "6",
		y1: "9",
		y2: "21"
	}]
], PR = [
	["circle", {
		cx: "6",
		cy: "15",
		r: "4"
	}],
	["circle", {
		cx: "18",
		cy: "15",
		r: "4"
	}],
	["path", { d: "M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
	["path", { d: "M2.5 13 5 7c.7-1.3 1.4-2 3-2" }],
	["path", { d: "M21.5 13 19 7c-.7-1.3-1.5-2-3-2" }]
], FR = [["path", { d: "M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z" }], ["path", { d: "M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0" }]], IR = [
	["path", { d: "M12 22a14.48 14.48 0 0 1-4.008-10C7.993 9.136 9 5.258 11 2.05A10 10 0 0 0 12 22" }],
	["path", { d: "m15.172 3.172 5.656 5.656" }],
	["path", { d: "M15.86 14a14.5 14.5 0 0 1-3.859 8 10 10 0 0 0 9.949-9" }],
	["path", { d: "M2 12h10.5" }],
	["circle", {
		cx: "18",
		cy: "6",
		r: "4"
	}]
], LR = [["path", { d: "m15 6 2 2 4-4" }], ["path", { d: "M2 12h20A10 10 0 1 1 12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 4-10" }]], RR = [
	["path", { d: "M15.5 15.758A14.5 14.5 0 0 1 12.001 22 10 10 0 0 1 9.5 2.316" }],
	["path", { d: "M17 5.5v1.7l1 .625" }],
	["path", { d: "M2 12h7.5" }],
	["path", { d: "M21.678 14.5a10 10 0 0 1-9.677 7.5 14.48 14.48 0 0 1-4.009-10 16 16 0 0 1 .307-3" }],
	["circle", {
		cx: "17",
		cy: "7",
		r: "5"
	}]
], zR = [
	["path", { d: "M15.5 10 13 7.5 15.5 5" }],
	["path", { d: "M15.861 14A14.5 14.5 0 0 1 12 22a14.48 14.48 0 0 1 0-20 10 10 0 1 0 9.888 11.5" }],
	["path", { d: "M19.5 5 22 7.5 19.5 10" }],
	["path", { d: "M2 12h8.5" }]
], BR = [
	["path", { d: "M15.686 15A14.5 14.5 0 0 1 12 22a14.5 14.5 0 0 1 0-20 10 10 0 1 0 9.542 13" }],
	["path", { d: "M2 12h8.5" }],
	["path", { d: "M20 6V4a2 2 0 1 0-4 0v2" }],
	["rect", {
		width: "8",
		height: "5",
		x: "14",
		y: "6",
		rx: "1"
	}]
], VR = [
	["path", { d: "M10.114 4.462A14.5 14.5 0 0 1 12 2a10 10 0 0 1 9.313 13.643" }],
	["path", { d: "M15.557 15.556A14.5 14.5 0 0 1 12 22 10 10 0 0 1 4.929 4.929" }],
	["path", { d: "M15.892 10.234A14.5 14.5 0 0 0 12 2a10 10 0 0 0-3.643.687" }],
	["path", { d: "M17.656 12H22" }],
	["path", { d: "M19.071 19.071A10 10 0 0 1 12 22 14.5 14.5 0 0 1 8.44 8.45" }],
	["path", { d: "M2 12h10" }],
	["path", { d: "m2 2 20 20" }]
], HR = [
	["path", { d: "M15.929 10.563A14.5 14.5 0 0 1 12 22a1 1 0 0 1 0-20 15 15 0 0 1 .68.768" }],
	["path", { d: "M19 2v6" }],
	["path", { d: "M21.92 10.734A10 10 0 0 1 12 22a14.5 14.5 0 0 1 0-20 10 10 0 0 1 1.266.08" }],
	["path", { d: "M22 12H2" }],
	["path", { d: "M22 5h-6" }]
], UR = [
	["path", { d: "m16 3 5 5" }],
	["path", { d: "M2 12h20A10 10 0 1 1 12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 4-10" }],
	["path", { d: "m21 3-5 5" }]
], WR = [
	["path", { d: "M12 13V2l8 4-8 4" }],
	["path", { d: "M20.561 10.222a9 9 0 1 1-12.55-5.29" }],
	["path", { d: "M8.002 9.997a5 5 0 1 0 8.9 2.02" }]
], GR = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }],
	["path", { d: "M2 12h20" }]
], KR = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M10 16h.01" }],
	["path", { d: "M13 13h.01" }],
	["path", { d: "M14 17h.01" }],
	["path", { d: "M16 10h.01" }],
	["path", { d: "M17 14h.01" }]
], qR = [
	["path", { d: "M2 17h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H2" }],
	["path", { d: "M2 21V3" }],
	["path", { d: "M7 17v3a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-3" }],
	["circle", {
		cx: "16",
		cy: "11",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "11",
		r: "2"
	}]
], JR = [
	["path", { d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" }],
	["path", { d: "M22 10v6" }],
	["path", { d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5" }]
], YR = [
	["path", { d: "M22 5V2l-5.89 5.89" }],
	["circle", {
		cx: "16.6",
		cy: "15.89",
		r: "3"
	}],
	["circle", {
		cx: "8.11",
		cy: "7.4",
		r: "3"
	}],
	["circle", {
		cx: "12.35",
		cy: "11.65",
		r: "3"
	}],
	["circle", {
		cx: "13.91",
		cy: "5.85",
		r: "3"
	}],
	["circle", {
		cx: "18.15",
		cy: "10.09",
		r: "3"
	}],
	["circle", {
		cx: "6.56",
		cy: "13.2",
		r: "3"
	}],
	["circle", {
		cx: "10.8",
		cy: "17.44",
		r: "3"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "3"
	}]
], XR = [
	["circle", {
		cx: "12",
		cy: "7",
		r: "4"
	}],
	["circle", {
		cx: "4",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "19",
		r: "2"
	}],
	["path", { d: "M8 7a4 4 0 0 0-4 4v6" }],
	["path", { d: "M12 11v6" }],
	["path", { d: "M16 7a4 4 0 0 1 4 4v6" }]
], ZR = [
	["path", { d: "m10.628 11.163 3.744 2.674" }],
	["path", { d: "m16.895 13.21 2.21-4.42" }],
	["path", { d: "m5.163 15.372 2.674-3.744" }],
	["circle", {
		cx: "16",
		cy: "15",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "7",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "17",
		r: "2"
	}],
	["circle", {
		cx: "9",
		cy: "10",
		r: "2"
	}]
], QR = [
	["path", { d: "M17.006 19.241a8 8 0 0 1-10.011 0" }],
	["path", { d: "M19.919 14.143a8 8 0 0 0-4.971-8.583" }],
	["path", { d: "M4.081 14.143A8 8 0 0 1 9.052 5.56" }],
	["circle", {
		cx: "12",
		cy: "5.001",
		r: "3"
	}],
	["circle", {
		cx: "19",
		cy: "17",
		r: "3"
	}],
	["circle", {
		cx: "5",
		cy: "17",
		r: "3"
	}]
], $R = [
	["path", { d: "m12.342 9.316 1.764-3.527" }],
	["path", { d: "m12.59 14.545 2.35 3.759" }],
	["path", { d: "m13.982 12.332 4.03.447" }],
	["path", { d: "M5.414 17.586 8.88 14.12" }],
	["path", { d: "M9.025 9.742 5.317 5.505" }],
	["circle", {
		cx: "11",
		cy: "12",
		r: "3"
	}],
	["circle", {
		cx: "15",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "16",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "13",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "4",
		r: "2"
	}]
], ez = [["path", { d: "M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3" }], ["path", { d: "m16 19 2 2 4-4" }]], tz = [
	["path", { d: "M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3" }],
	["path", { d: "M16 19h6" }],
	["path", { d: "M19 22v-6" }]
], nz = [
	["path", { d: "M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3" }],
	["path", { d: "m16.5 16.5 5 5" }],
	["path", { d: "m16.5 21.5 5-5" }]
], rz = [
	["path", { d: "M12 3v18" }],
	["path", { d: "M3 12h18" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], iz = [
	["path", { d: "M15 3v18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M9 3v18" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], az = [
	["path", { d: "M15 9.344V3" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20.414 20.414A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .586-1.414" }],
	["path", { d: "M20.656 15H21" }],
	["path", { d: "M21 9h-6.344" }],
	["path", { d: "M3 15h12v6" }],
	["path", { d: "M3 9h6v12" }],
	["path", { d: "M8.656 3H19a2 2 0 0 1 2 2v10.343" }],
	["path", { d: "M9 3v.344" }]
], oz = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M9 3v18" }],
	["path", { d: "M15 3v18" }]
], sz = [["path", { d: "M3 9h18" }], ["path", { d: "M3 15h18" }]], cz = [["path", { d: "M9 3v18" }], ["path", { d: "M15 3v18" }]], lz = [
	["path", { d: "M3 9h18" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M9 3v18" }],
	["path", { d: "M15 3v18" }]
], uz = [
	["circle", {
		cx: "12",
		cy: "9",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "9",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "9",
		r: "1"
	}],
	["circle", {
		cx: "12",
		cy: "15",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "15",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "15",
		r: "1"
	}]
], dz = [
	["circle", {
		cx: "9",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "9",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "9",
		cy: "19",
		r: "1"
	}],
	["circle", {
		cx: "15",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "15",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "15",
		cy: "19",
		r: "1"
	}]
], fz = [
	["circle", {
		cx: "12",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "5",
		r: "1"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "1"
	}],
	["circle", {
		cx: "19",
		cy: "19",
		r: "1"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "1"
	}]
], pz = [
	["path", { d: "M10 15h4" }],
	["path", { d: "M19.424 11.095a2.5 2.5 0 0 0 .471-2.309 2 2 0 0 0 .424-3.286 2 2 0 0 0-2.143-3.322 2 2 0 0 0-.676.502 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 11l4-4" }],
	["path", { d: "M4 12.006A1 1 0 0 1 4.994 11H19a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" }],
	["path", { d: "M7 11a4 4 0 0 1-4-4V5a1 1 0 0 1 1-1h2a4 4 0 0 1 3.584 2.222" }]
], mz = [
	["path", { d: "M3 7V5c0-1.1.9-2 2-2h2" }],
	["path", { d: "M17 3h2c1.1 0 2 .9 2 2v2" }],
	["path", { d: "M21 17v2c0 1.1-.9 2-2 2h-2" }],
	["path", { d: "M7 21H5c-1.1 0-2-.9-2-2v-2" }],
	["rect", {
		width: "7",
		height: "5",
		x: "7",
		y: "7",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "5",
		x: "10",
		y: "12",
		rx: "1"
	}]
], hz = [
	["path", { d: "m12.172 11.828 4.242-4.242" }],
	["path", { d: "M16.414 7.586A2 2 0 0 0 17 6.172V5a2 2 0 0 1 1.177-1.823L20.59 2.09a1 1 0 0 1 1.32 1.32l-1.088 2.412A2 2 0 0 1 19 7h-1a2 2 0 0 0-1.586.586" }],
	["path", { d: "m6 16 2 2" }],
	["path", { d: "M8.23 9.85a3 3 0 0 1 1.28-1.454 1 1 0 0 1 1.496.815 4 4 0 0 0 3.783 3.783 1 1 0 0 1 .815 1.496 3 3 0 0 1-1.454 1.28l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z" }]
], gz = [
	["path", { d: "m11.9 12.1 4.514-4.514" }],
	["path", { d: "M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z" }],
	["path", { d: "m6 16 2 2" }],
	["path", { d: "M8.23 9.85A3 3 0 0 1 11 8a5 5 0 0 1 5 5 3 3 0 0 1-1.85 2.77l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z" }]
], _z = [["circle", {
	cx: "12",
	cy: "18",
	r: "4"
}], ["path", { d: "M16 18V2" }]], vz = [
	["path", { d: "M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856" }],
	["path", { d: "M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288" }],
	["path", { d: "M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025" }],
	["path", { d: "m8.5 16.5-1-1" }]
], yz = [
	["path", { d: "M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25" }],
	["path", { d: "M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2" }],
	["path", { d: "M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2" }],
	["path", { d: "m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2" }]
], bz = [
	["path", { d: "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9" }],
	["path", { d: "m18 15 4-4" }],
	["path", { d: "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5" }]
], xz = [
	["path", { d: "M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17" }],
	["path", { d: "m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" }],
	["path", { d: "m2 16 6 6" }],
	["circle", {
		cx: "16",
		cy: "9",
		r: "2.9"
	}],
	["circle", {
		cx: "6",
		cy: "5",
		r: "3"
	}]
], Sz = [
	["path", { d: "M12.035 17.012a3 3 0 0 0-3-3l-.311-.002a.72.72 0 0 1-.505-1.229l1.195-1.195A2 2 0 0 1 10.828 11H12a2 2 0 0 0 0-4H9.243a3 3 0 0 0-2.122.879l-2.707 2.707A4.83 4.83 0 0 0 3 14a8 8 0 0 0 8 8h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v2a2 2 0 1 0 4 0" }],
	["path", { d: "M13.888 9.662A2 2 0 0 0 17 8V5a2 2 0 1 0-4 0" }],
	["path", { d: "M9 5a2 2 0 1 0-4 0v5" }],
	["path", { d: "M9 7V4a2 2 0 1 1 4 0v3.268" }]
], Cz = [
	["path", { d: "M18 11.5V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1.4" }],
	["path", { d: "M14 10V8a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
	["path", { d: "M10 9.9V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v5" }],
	["path", { d: "M6 14a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
	["path", { d: "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0" }]
], wz = [
	["path", { d: "M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" }],
	["path", { d: "m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95" }],
	["path", { d: "m2 15 6 6" }],
	["path", { d: "m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91" }]
], Tz = [
	["path", { d: "M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14" }],
	["path", { d: "m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" }],
	["path", { d: "m2 13 6 6" }]
], Ez = [
	["path", { d: "M18 12.5V10a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1.4" }],
	["path", { d: "M14 11V9a2 2 0 1 0-4 0v2" }],
	["path", { d: "M10 10.5V5a2 2 0 1 0-4 0v9" }],
	["path", { d: "m7 15-1.76-1.76a2 2 0 0 0-2.83 2.82l3.6 3.6C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v5" }]
], Dz = [
	["path", { d: "M12 3V2" }],
	["path", { d: "m15.4 17.4 3.2-2.8a2 2 0 1 1 2.8 2.9l-3.6 3.3c-.7.8-1.7 1.2-2.8 1.2h-4c-1.1 0-2.1-.4-2.8-1.2l-1.302-1.464A1 1 0 0 0 6.151 19H5" }],
	["path", { d: "M2 14h12a2 2 0 0 1 0 4h-2" }],
	["path", { d: "M4 10h16" }],
	["path", { d: "M5 10a7 7 0 0 1 14 0" }],
	["path", { d: "M5 14v6a1 1 0 0 1-1 1H2" }]
], Oz = [
	["path", { d: "m15.614 7.108-2.115-4.53a1 1 0 0 0-1.329-.484l-2.3 1.073a1 1 0 0 0-.484 1.33l4.783 10.247a1 1 0 0 0 1.329.483l5.925-2.765a1 1 0 0 0 .483-1.329l-2.245-4.81a1 1 0 0 0-1.329-.484l-6.831 3.188" }],
	["path", { d: "M2 3.268a2 2 0 0 1 2.812.886l7 15a2 2 0 0 0 2.659.967L20 17.54" }],
	["circle", {
		cx: "10",
		cy: "20",
		r: "2"
	}]
], kz = [
	["path", { d: "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
	["path", { d: "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
	["path", { d: "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" }],
	["path", { d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" }]
], Az = [["path", { d: "M2.048 18.566A2 2 0 0 0 4 21h16a2 2 0 0 0 1.952-2.434l-2-9A2 2 0 0 0 18 8H6a2 2 0 0 0-1.952 1.566z" }], ["path", { d: "M8 11V6a4 4 0 0 1 8 0v5" }]], jz = [["path", { d: "M21 8 8 21" }], ["path", { d: "m21 15-6 6" }]], Mz = [
	["path", { d: "M12 14V4a2 2 0 0 0-4 0v3c0 1.5-1 3-1 4v1c0 1-.667 1.667-1 2l-3.5 3.5" }],
	["path", { d: "M12 4a2 2 0 0 1 4 0v3c0 1.5 1 3 1 4v1c0 1 .667 1.667 1 2l3.5 3.5" }],
	["path", { d: "m17.5 21.5-4.328-4.328A4 4 0 0 1 12 14.343a4 4 0 0 1-1.172 2.829L6.5 21.5" }],
	["path", { d: "m2 17 5 5" }],
	["path", { d: "m22 17-5 5" }]
], Nz = [
	["path", { d: "m11 17 2 2a1 1 0 1 0 3-3" }],
	["path", { d: "m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" }],
	["path", { d: "m21 3 1 11h-2" }],
	["path", { d: "M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" }],
	["path", { d: "M3 4h8" }]
], Pz = [
	["path", { d: "M10 18h.01" }],
	["path", { d: "M12 2v8" }],
	["path", { d: "m15 7-3 3-3-3" }],
	["path", { d: "M6 18h.01" }],
	["rect", {
		x: "2",
		y: "14",
		width: "20",
		height: "8",
		rx: "2"
	}]
], Fz = [
	["path", { d: "M10 18h.01" }],
	["path", { d: "M12 2v8" }],
	["rect", {
		x: "2",
		y: "14",
		width: "20",
		height: "8",
		rx: "2"
	}],
	["path", { d: "M6 18h.01" }],
	["path", { d: "m15 5-3-3-3 3" }]
], Iz = [
	["path", { d: "M10 16h.01" }],
	["path", { d: "M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }],
	["path", { d: "M21.946 12.013H2.054" }],
	["path", { d: "M6 16h.01" }]
], Lz = [
	["path", { d: "M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" }],
	["path", { d: "M14 6a6 6 0 0 1 6 6v3" }],
	["path", { d: "M4 15v-3a6 6 0 0 1 6-6" }],
	["rect", {
		x: "2",
		y: "15",
		width: "20",
		height: "4",
		rx: "1"
	}]
], Rz = [
	["line", {
		x1: "4",
		x2: "20",
		y1: "9",
		y2: "9"
	}],
	["line", {
		x1: "4",
		x2: "20",
		y1: "15",
		y2: "15"
	}],
	["line", {
		x1: "10",
		x2: "8",
		y1: "3",
		y2: "21"
	}],
	["line", {
		x1: "16",
		x2: "14",
		y1: "3",
		y2: "21"
	}]
], zz = [
	["path", { d: "m5.2 6.2 1.4 1.4" }],
	["path", { d: "M2 13h2" }],
	["path", { d: "M20 13h2" }],
	["path", { d: "m17.4 7.6 1.4-1.4" }],
	["path", { d: "M22 17H2" }],
	["path", { d: "M22 21H2" }],
	["path", { d: "M16 13a4 4 0 0 0-8 0" }],
	["path", { d: "M12 5V2.5" }]
], Bz = [
	["path", { d: "M14 18a2 2 0 0 0-4 0" }],
	["path", { d: "m19 11-2.11-6.657a2 2 0 0 0-2.752-1.148l-1.276.61A2 2 0 0 1 12 4H8.5a2 2 0 0 0-1.925 1.456L5 11" }],
	["path", { d: "M2 11h20" }],
	["circle", {
		cx: "17",
		cy: "18",
		r: "3"
	}],
	["circle", {
		cx: "7",
		cy: "18",
		r: "3"
	}]
], Vz = [
	["path", { d: "M10 12H6" }],
	["path", { d: "M10 15V9" }],
	["path", { d: "M14 14.5a.5.5 0 0 0 .5.5h1a2.5 2.5 0 0 0 2.5-2.5v-1A2.5 2.5 0 0 0 15.5 9h-1a.5.5 0 0 0-.5.5z" }],
	["path", { d: "M6 15V9" }],
	["rect", {
		x: "2",
		y: "5",
		width: "20",
		height: "14",
		rx: "2"
	}]
], Hz = [["path", { d: "M22 9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h.5a2 2 0 0 1 1.6.8l.3.4A2 2 0 0 0 7 16h10a2 2 0 0 0 1.6-.8l.3-.4a2 2 0 0 1 1.6-.8h.5a1 1 0 0 0 1-1z" }], ["path", { d: "M8 12h8" }]], Uz = [
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }],
	["path", { d: "M12 18V6" }],
	["path", { d: "m17 12 3-2v8" }]
], Wz = [
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }],
	["path", { d: "M12 18V6" }],
	["path", { d: "M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" }]
], Gz = [
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }],
	["path", { d: "M12 18V6" }],
	["path", { d: "M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2" }],
	["path", { d: "M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" }]
], Kz = [
	["path", { d: "M12 18V6" }],
	["path", { d: "M17 10v3a1 1 0 0 0 1 1h3" }],
	["path", { d: "M21 10v8" }],
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }]
], qz = [
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }],
	["path", { d: "M12 18V6" }],
	["path", { d: "M17 13v-3h4" }],
	["path", { d: "M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17" }]
], Jz = [
	["path", { d: "M4 12h8" }],
	["path", { d: "M4 18V6" }],
	["path", { d: "M12 18V6" }],
	["circle", {
		cx: "19",
		cy: "16",
		r: "2"
	}],
	["path", { d: "M20 10c-2 2-3 3.5-3 6" }]
], Yz = [
	["path", { d: "M21 14h-1.343" }],
	["path", { d: "M9.128 3.47A9 9 0 0 1 21 12v3.343" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3" }],
	["path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 2.636-6.364" }]
], Xz = [["path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" }]], Zz = [["path", { d: "M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z" }], ["path", { d: "M21 16v2a4 4 0 0 1-4 4h-5" }]], Qz = [["path", { d: "M12.409 5.824c-.702.792-1.15 1.496-1.415 2.166l2.153 2.156a.5.5 0 0 1 0 .707l-2.293 2.293a.5.5 0 0 0 0 .707L12 15" }], ["path", { d: "M13.508 20.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.677.6.6 0 0 0 .818.001A5.5 5.5 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5z" }]], $z = [["path", { d: "M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762" }]], eB = [["path", { d: "m14.876 18.99-1.368 1.323a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5a5.2 5.2 0 0 1-.244 1.572" }], ["path", { d: "M15 15h6" }]], tB = [
	["path", { d: "M10.5 4.893a5.5 5.5 0 0 1 1.091.931.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 1.872-1.002 3.356-2.187 4.655" }],
	["path", { d: "m16.967 16.967-3.459 3.346a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 2.747-4.761" }],
	["path", { d: "m2 2 20 20" }]
], nB = [
	["path", { d: "m14.479 19.374-.971.939a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5a5.2 5.2 0 0 1-.219 1.49" }],
	["path", { d: "M15 15h6" }],
	["path", { d: "M18 12v6" }]
], rB = [["path", { d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" }], ["path", { d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" }]], iB = [
	["path", { d: "m15.5 12.5 5 5" }],
	["path", { d: "m20.5 12.5-5 5" }],
	["path", { d: "M21.955 8.774a5.5 5.5 0 0 0-9.546-2.95.6.6 0 0 1-.818 0A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.508 5.332a2 2 0 0 0 2.57.352" }]
], aB = [["path", { d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" }]], oB = [
	["path", { d: "M11 8c2-3-2-3 0-6" }],
	["path", { d: "M15.5 8c2-3-2-3 0-6" }],
	["path", { d: "M6 10h.01" }],
	["path", { d: "M6 14h.01" }],
	["path", { d: "M10 16v-4" }],
	["path", { d: "M14 16v-4" }],
	["path", { d: "M18 16v-4" }],
	["path", { d: "M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3" }],
	["path", { d: "M5 20v2" }],
	["path", { d: "M19 20v2" }]
], sB = [
	["path", { d: "M11 17v4" }],
	["path", { d: "M14 3v8a2 2 0 0 0 2 2h5.865" }],
	["path", { d: "M17 17v4" }],
	["path", { d: "M18 17a4 4 0 0 0 4-4 8 6 0 0 0-8-6 6 5 0 0 0-6 5v3a2 2 0 0 0 2 2z" }],
	["path", { d: "M2 10v5" }],
	["path", { d: "M6 3h16" }],
	["path", { d: "M7 21h14" }],
	["path", { d: "M8 13H2" }]
], cB = [["path", { d: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16" }]], lB = [["path", { d: "m9 11-6 6v3h9l3-3" }], ["path", { d: "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" }]], uB = [
	["path", { d: "M13.5 10.5 2 22" }],
	["path", { d: "M16.352 11.648a1.205 1.205 0 0 1-1.704 0l-2.296-2.296a1.205 1.205 0 0 1 0-1.704l.72-.72a2 2 0 0 1 1.022-.546l.599-.12a2 2 0 0 0 1.569-1.57l.12-.598a2 2 0 0 1 .546-1.022l.72-.72a1.205 1.205 0 0 1 1.704 0l2.296 2.296a1.205 1.205 0 0 1 0 1.704l-6.02 6.02a1 1 0 1 0 3 3l.201-.201A7.4 7.4 0 0 0 21 9.93V7" }],
	["path", { d: "m6 21-3-3" }]
], dB = [
	["path", { d: "M11 4v4c0 1.1-2.025 2-4.5 2S2 9.1 2 8V4" }],
	["path", { d: "M18.21 3.106a2 2 0 0 1 3.579 1.789l-6.895 13.789A6 6 0 0 1 9.529 22H4.5a1 1 0 0 1 0-5h5.528a2 2 0 0 0 1.788-1.105z" }],
	["path", { d: "m18.59 11.295-3.578-1.789" }],
	["path", { d: "m20.79 6.895-3.578-1.789" }],
	["path", { d: "M7 17v5" }],
	["ellipse", {
		cx: "6.5",
		cy: "4",
		rx: "4.5",
		ry: "2"
	}]
], fB = [["path", { d: "M2.57 14a10 6 0 0 1 18.86 0" }], ["ellipse", {
	cx: "12",
	cy: "12",
	rx: "10",
	ry: "6"
}]], pB = [
	["path", { d: "M10.82 16.12c1.69.6 3.91.79 5.18.85.28.01.53-.09.7-.27" }],
	["path", { d: "M11.14 20.57c.52.24 2.44 1.12 4.08 1.37.46.06.86-.25.9-.71.12-1.52-.3-3.43-.5-4.28" }],
	["path", { d: "M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .7-.26" }],
	["path", { d: "M17.99 5.52a20.8 20.8 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-1.17.1-2.5.02-3.9-.25" }],
	["path", { d: "M20.57 11.14c.24.52 1.12 2.44 1.37 4.08.04.3-.08.59-.31.75" }],
	["path", { d: "M4.93 4.93a10 10 0 0 0-.67 13.4c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.85.85 0 0 0 .48-.24" }],
	["path", { d: "M5.52 17.99c1.05.95 2.91 2.42 4.5 3.15a.8.8 0 0 0 1.13-.68c.2-2.34-.33-5.3-1.57-8.28" }],
	["path", { d: "M8.35 2.68a10 10 0 0 1 9.98 1.58c.43.35.4.96-.12 1.17-1.5.6-4.3.98-6.07 1.05" }],
	["path", { d: "m2 2 20 20" }]
], mB = [
	["path", { d: "M10.82 16.12c1.69.6 3.91.79 5.18.85.55.03 1-.42.97-.97-.06-1.27-.26-3.5-.85-5.18" }],
	["path", { d: "M11.5 6.5c1.64 0 5-.38 6.71-1.07.52-.2.55-.82.12-1.17A10 10 0 0 0 4.26 18.33c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.88.88 0 0 0 .73-.74c.3-2.14-.15-3.5-.61-4.88" }],
	["path", { d: "M15.62 16.95c.2.85.62 2.76.5 4.28a.77.77 0 0 1-.9.7 16.6 16.6 0 0 1-4.08-1.36" }],
	["path", { d: "M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .96-.96 17.7 17.7 0 0 0-.9-4.87" }],
	["path", { d: "M16.94 15.62c.86.2 2.77.62 4.29.5a.77.77 0 0 0 .7-.9 16.6 16.6 0 0 0-1.36-4.08" }],
	["path", { d: "M17.99 5.52a20.8 20.8 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-2.33.2-5.3-.32-8.27-1.57" }],
	["path", { d: "M4.93 4.93 3 3a.7.7 0 0 1 0-1" }],
	["path", { d: "M9.58 12.18c1.24 2.98 1.77 5.95 1.57 8.28a.8.8 0 0 1-1.13.68 20.8 20.8 0 0 1-4.5-3.15" }]
], hB = [
	["path", { d: "M12 7v4" }],
	["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "M14 9h-4" }],
	["path", { d: "M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2" }],
	["path", { d: "M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16" }]
], gB = [
	["path", { d: "M11.5 18C10 15 9 12 9 9a3 7 0 0 1 6 0c0 3-1 6-2.5 9" }],
	["path", { d: "M15 18c3-3 5-5 5-9A8 7 0 0 0 4 9c0 4 2 6 5 9" }],
	["path", { d: "M15 18H9v3a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1z" }]
], _B = [
	["path", { d: "M10 22v-6.57" }],
	["path", { d: "M12 11h.01" }],
	["path", { d: "M12 7h.01" }],
	["path", { d: "M14 15.43V22" }],
	["path", { d: "M15 16a5 5 0 0 0-6 0" }],
	["path", { d: "M16 11h.01" }],
	["path", { d: "M16 7h.01" }],
	["path", { d: "M8 11h.01" }],
	["path", { d: "M8 7h.01" }],
	["rect", {
		x: "4",
		y: "2",
		width: "16",
		height: "20",
		rx: "2"
	}]
], vB = [
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "M17 2v4.172a2 2 0 0 1-.586 1.414l-8.828 8.828A2 2 0 0 0 7 17.828V22" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "m20.772 16.852.924-.383" }],
	["path", { d: "m20.772 19.148.924.383" }],
	["path", { d: "M5 22h6.159" }],
	["path", { d: "M5 2h14" }],
	["path", { d: "M7 2v4.172a2 2 0 0 0 .586 1.414l5.188 5.188" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], yB = [
	["path", { d: "M5 22h14" }],
	["path", { d: "M5 2h14" }],
	["path", { d: "M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" }],
	["path", { d: "M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" }]
], bB = [
	["path", { d: "M12.343 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.527l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10.001v2.354" }],
	["path", { d: "m18 15-3 3" }],
	["path", { d: "M21 18h-6l3 3" }],
	["path", { d: "M9 21v-8a1 1 0 0 1 1-.999h4a1 1 0 0 1 .857.485" }]
], xB = [
	["path", { d: "M12.353 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v2.344" }],
	["path", { d: "M14.87 12.508A1 1 0 0 0 14 12h-4a1 1 0 0 0-1 1v8" }],
	["path", { d: "m17.999 21 3-3h-6" }],
	["path", { d: "m20.999 18-3-3" }]
], SB = [
	["path", { d: "M10.584 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.527l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10.001v.583" }],
	["path", { d: "M14 12h-4a1 1 0 0 0-1 1v8" }],
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.229 16.852-.924-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.773-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.697-.382-.924" }],
	["path", { d: "m20.773 16.852.922-.383" }],
	["path", { d: "m20.773 19.148.922.383" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], CB = [
	["path", { d: "m12 16-2.766 1.76a.5.5 0 0 0-.067.793l1.625 1.464a.5.5 0 0 1-.051.784L9 22" }],
	["path", { d: "m12.961 16.32 1.215-4.534a1 1 0 0 0-.709-1.228l-1.936-.52a1 1 0 0 0-1.227.71l-1.15 4.303" }],
	["path", { d: "M17.084 17.34a2 2 0 0 1-1.158-.032" }],
	["path", { d: "m18.213 17.033 1.851-6.914a1.6 1.6 0 0 0-.232-1.331L15.657 2.68a1.6 1.6 0 0 0-2.002-.538l-6.667 3.2a1.6 1.6 0 0 0-.865 1.036L3.816 15" }],
	["path", { d: "M2 15h6.838a1 1 0 0 1 .316.051l6.772 2.257a2 2 0 0 0 1.158.033L22 16" }]
], wB = [["path", { d: "M8.62 13.8A2.25 2.25 0 1 1 12 10.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z" }], ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]], TB = [
	["path", { d: "M10 12V8.964" }],
	["path", { d: "M14 12V8.964" }],
	["path", { d: "M15 12a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a1 1 0 0 1 1-1z" }],
	["path", { d: "M8.5 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-2" }]
], EB = [
	["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }],
	["path", { d: "M12 10v6" }],
	["path", { d: "M9 13h6" }]
], DB = [
	["path", { d: "M12.35 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v2.35" }],
	["path", { d: "M14.8 12.4a1 1 0 0 0-.8-.4h-4a1 1 0 0 0-1 1v8" }],
	["path", { d: "M15 18h6" }],
	["path", { d: "M18 15v6" }]
], OB = [
	["path", { d: "M9.5 13.866a4 4 0 0 1 5 .01" }],
	["path", { d: "M12 17h.01" }],
	["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }],
	["path", { d: "M7 10.754a8 8 0 0 1 10 0" }]
], kB = [["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }], ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]], AB = [
	["path", { d: "m12.681 4.24.834-.715a1.45 1.45 0 0 1 1.88 0l5.09 4.364A1.45 1.45 0 0 1 21 9v6.546a1.45 1.45 0 0 1-1 1.381" }],
	["path", { d: "M15.485 11.889A1.45 1.45 0 0 1 16 13v6.546A1.454 1.454 0 0 1 14.546 21H4.364a1.454 1.454 0 0 1-1.454-1.454V13a1.45 1.45 0 0 1 .515-1.111l5.09-4.364a1.45 1.45 0 0 1 1.88 0z" }],
	["path", { d: "M7.41 20.546v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4" }]
], jB = [
	["path", { d: "M12 17c5 0 8-2.69 8-6H4c0 3.31 3 6 8 6m-4 4h8m-4-3v3M5.14 11a3.5 3.5 0 1 1 6.71 0" }],
	["path", { d: "M12.14 11a3.5 3.5 0 1 1 6.71 0" }],
	["path", { d: "M15.5 6.5a3.5 3.5 0 1 0-7 0" }]
], MB = [
	["path", { d: "m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11" }],
	["path", { d: "M17 7A5 5 0 0 0 7 7" }],
	["path", { d: "M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4" }]
], NB = [
	["path", { d: "M13.5 8h-3" }],
	["path", { d: "m15 2-1 2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3" }],
	["path", { d: "M16 22a4 4 0 0 0-8 0" }],
	["path", { d: "m9 2 3 6" }],
	["circle", {
		cx: "12",
		cy: "15",
		r: "3"
	}]
], PB = [
	["path", { d: "M13 19a4 4 0 0 0-8 0" }],
	["path", { d: "M16 10h2" }],
	["path", { d: "M16 14h2" }],
	["circle", {
		cx: "9",
		cy: "12",
		r: "3"
	}],
	["rect", {
		x: "2",
		y: "5",
		width: "20",
		height: "14",
		rx: "2"
	}]
], FB = [
	["path", { d: "M12 3 6.45 4.585A2 2 0 0 0 5 6.51V16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2 3 3 0 0 0-1.8-2.8L12 11l-3 1" }],
	["path", { d: "M12 2v9" }],
	["path", { d: "M12 7 9 8" }],
	["path", { d: "M16 18v4" }],
	["path", { d: "M3 22h14c2.1 0 3.9-1.1 5-2.7" }],
	["path", { d: "M8 18v4" }]
], IB = [
	["path", { d: "M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21" }],
	["path", { d: "m14 19 3 3v-5.5" }],
	["path", { d: "m17 22 3-3" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], LB = [
	["path", { d: "M16.99 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4" }],
	["path", { d: "M17.286 11.49a2 2 0 0 0-2.2.424L6 21" }],
	["path", { d: "M20.99 13v4" }],
	["path", { d: "M20.99 21H21" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], RB = [
	["path", { d: "M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" }],
	["line", {
		x1: "16",
		x2: "22",
		y1: "5",
		y2: "5"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}],
	["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]
], zB = [
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}],
	["path", { d: "M10.41 10.41a2 2 0 1 1-2.83-2.83" }],
	["line", {
		x1: "13.5",
		x2: "6",
		y1: "13.5",
		y2: "21"
	}],
	["line", {
		x1: "18",
		x2: "21",
		y1: "12",
		y2: "15"
	}],
	["path", { d: "M3.59 3.59A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59" }],
	["path", { d: "M21 15V5a2 2 0 0 0-2-2H9" }]
], BB = [
	["path", { d: "M15 15.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z" }],
	["path", { d: "M21 12.17V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" }],
	["path", { d: "m6 21 5-5" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], VB = [
	["path", { d: "M16 5h6" }],
	["path", { d: "M19 2v6" }],
	["path", { d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" }],
	["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], HB = [
	["path", { d: "M13 3h2" }],
	["path", { d: "M14 2v2" }],
	["path", { d: "M18 6h4" }],
	["path", { d: "M20 4v4" }],
	["path", { d: "M21 11.873V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }],
	["path", { d: "m6 21 9.086-9.086a2 2 0 0 1 2.828 0L21 15" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], UB = [
	["path", { d: "M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21" }],
	["path", { d: "m14 19.5 3-3 3 3" }],
	["path", { d: "M17 22v-5.5" }],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}]
], WB = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2"
	}],
	["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]
], GB = [
	["path", { d: "M16 3h5v5" }],
	["path", { d: "M17 21h2a2 2 0 0 0 2-2" }],
	["path", { d: "M21 12v3" }],
	["path", { d: "m21 3-5 5" }],
	["path", { d: "M3 7V5a2 2 0 0 1 2-2" }],
	["path", { d: "m5 21 4.144-4.144a1.21 1.21 0 0 1 1.712 0L13 19" }],
	["path", { d: "M9 3h3" }],
	["rect", {
		x: "3",
		y: "11",
		width: "10",
		height: "10",
		rx: "1"
	}]
], KB = [
	["path", { d: "m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16" }],
	["path", { d: "M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2" }],
	["circle", {
		cx: "13",
		cy: "7",
		r: "1",
		fill: "currentColor"
	}],
	["rect", {
		x: "8",
		y: "2",
		width: "14",
		height: "14",
		rx: "2"
	}]
], qB = [
	["path", { d: "M12 3v12" }],
	["path", { d: "m8 11 4 4 4-4" }],
	["path", { d: "M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4" }]
], JB = [["polyline", { points: "22 12 16 12 14 15 10 15 8 12 2 12" }], ["path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" }]], YB = [["path", { d: "M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8" }]], XB = [
	["path", { d: "m14 20-8-8h4c5.333 0 5.333-8 0-8" }],
	["path", { d: "M6 4h12" }],
	["path", { d: "M6 8h12" }]
], ZB = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M12 16v-4" }],
	["path", { d: "M12 8h.01" }]
], QB = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 7h.01" }],
	["path", { d: "M17 7h.01" }],
	["path", { d: "M7 17h.01" }],
	["path", { d: "M17 17h.01" }]
], $B = [
	["line", {
		x1: "19",
		x2: "10",
		y1: "4",
		y2: "4"
	}],
	["line", {
		x1: "14",
		x2: "5",
		y1: "20",
		y2: "20"
	}],
	["line", {
		x1: "15",
		x2: "9",
		y1: "4",
		y2: "20"
	}]
], eV = [["path", { d: "m16 14 4 4-4 4" }], ["path", { d: "M20 10a8 8 0 1 0-8 8h8" }]], tV = [["path", { d: "M4 10a8 8 0 1 1 8 8H4" }], ["path", { d: "m8 22-4-4 4-4" }]], nV = [
	["path", { d: "M12 18v2a2 2 0 0 0 2 2h6" }],
	["path", { d: "M6 11c.72.5 1.44 1 3 1 3 0 3-2 6-2 1.56 0 2.28.5 3 1" }],
	["path", { d: "M9.293 3c.453 0 .887-.18 1.207-.5s.754-.5 1.207-.5h.586c.453 0 .887.18 1.207.5s.754.5 1.207.5H16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }]
], rV = [
	["path", { d: "M11 2a3 3 0 0 0-3 3c0 2.6 4 4.4 4 7 0-2.6 4-4.4 4-7a3 3 0 0 0-3-3" }],
	["path", { d: "M12 12v10" }],
	["path", { d: "M18 10v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10" }],
	["path", { d: "M18 17h-2" }],
	["path", { d: "M18 20h3a1 1 0 0 0 1-1V9a7 7 0 0 0-7-7H9a7 7 0 0 0-7 7v10a1 1 0 0 0 1 1h3" }],
	["path", { d: "M6 17h2" }]
], iV = [
	["path", { d: "M12 12v8" }],
	["path", { d: "m6 4 6 8 6-8" }],
	["path", { d: "M8 13h8" }],
	["path", { d: "M8 17h8" }]
], aV = [
	["path", { d: "M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" }],
	["path", { d: "M6 15v-2" }],
	["path", { d: "M12 15V9" }],
	["circle", {
		cx: "12",
		cy: "6",
		r: "3"
	}]
], oV = [
	["path", { d: "M5 3v14" }],
	["path", { d: "M12 3v8" }],
	["path", { d: "M19 3v18" }]
], sV = [
	["path", { d: "M18 17a1 1 0 0 0-1 1v1a2 2 0 1 0 2-2z" }],
	["path", { d: "M20.97 3.61a.45.45 0 0 0-.58-.58C10.2 6.6 6.6 10.2 3.03 20.39a.45.45 0 0 0 .58.58C13.8 17.4 17.4 13.8 20.97 3.61" }],
	["path", { d: "m6.707 6.707 10.586 10.586" }],
	["path", { d: "M7 5a2 2 0 1 0-2 2h1a1 1 0 0 0 1-1z" }]
], cV = [
	["path", { d: "M12 8v12" }],
	["path", { d: "M6 4h12" }],
	["path", { d: "M6 8h12" }]
], lV = [["path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" }], ["circle", {
	cx: "16.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor"
}]], uV = [
	["path", { d: "m2 21 9.6-9.6" }],
	["path", { d: "m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" }],
	["circle", {
		cx: "15.5",
		cy: "7.5",
		r: "5.5"
	}]
], dV = [
	["path", { d: "M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z" }],
	["path", { d: "m14 7 3 3" }],
	["path", { d: "m9.4 10.6-6.814 6.814A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814" }]
], fV = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M6 8h4" }],
	["path", { d: "M14 8h.01" }],
	["path", { d: "M18 8h.01" }],
	["path", { d: "M2 12h20" }],
	["path", { d: "M6 12v4" }],
	["path", { d: "M10 12v4" }],
	["path", { d: "M14 12v4" }],
	["path", { d: "M18 12v4" }]
], pV = [
	["path", { d: "M20 4a2 2 0 0 1 2 2" }],
	["path", { d: "M22 6v10.41" }],
	["path", { d: "M7 16h9" }],
	["path", { d: "M9.69 4H20" }],
	["path", { d: "M14 8h.01" }],
	["path", { d: "M18 8h.01" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2" }],
	["path", { d: "M6 8h.01" }],
	["path", { d: "M8 12h.01" }]
], mV = [
	["path", { d: "M10 8h.01" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M14 8h.01" }],
	["path", { d: "M16 12h.01" }],
	["path", { d: "M18 8h.01" }],
	["path", { d: "M6 8h.01" }],
	["path", { d: "M7 16h10" }],
	["path", { d: "M8 12h.01" }],
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}]
], hV = [["path", { d: "M11.38 10 5 20" }], ["path", { d: "M19 18a2 2 0 0 1-2 2c-4.87-.003-5.052-16-10-16a2 2 0 0 0-2 2" }]], gV = [
	["path", { d: "M12 2v5" }],
	["path", { d: "M14.829 15.998a3 3 0 1 1-5.658 0" }],
	["path", { d: "M20.92 14.606A1 1 0 0 1 20 16H4a1 1 0 0 1-.92-1.394l3-7A1 1 0 0 1 7 7h10a1 1 0 0 1 .92.606z" }]
], _V = [
	["path", { d: "M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z" }],
	["path", { d: "m14.207 4.793-3.414 3.414" }],
	["path", { d: "M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" }],
	["path", { d: "m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18" }]
], vV = [
	["path", { d: "M12 10v12" }],
	["path", { d: "M17.929 7.629A1 1 0 0 1 17 9H7a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 9 2h6a1 1 0 0 1 .928.629z" }],
	["path", { d: "M9 22h6" }]
], yV = [
	["path", { d: "M19.929 18.629A1 1 0 0 1 19 20H9a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 11 13h6a1 1 0 0 1 .928.629z" }],
	["path", { d: "M6 3a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" }],
	["path", { d: "M8 6h4a2 2 0 0 1 2 2v5" }]
], bV = [
	["path", { d: "M19.929 9.629A1 1 0 0 1 19 11H9a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 11 4h6a1 1 0 0 1 .928.629z" }],
	["path", { d: "M6 15a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" }],
	["path", { d: "M8 18h4a2 2 0 0 0 2-2v-5" }]
], xV = [
	["path", { d: "M12 12v6" }],
	["path", { d: "M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z" }],
	["path", { d: "M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z" }]
], SV = [
	["path", { d: "m12 8 6-3-6-3v10" }],
	["path", { d: "m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12" }],
	["path", { d: "m6.49 12.85 11.02 6.3" }],
	["path", { d: "M17.51 12.85 6.5 19.15" }]
], CV = [
	["path", { d: "M10 18v-7" }],
	["path", { d: "M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" }],
	["path", { d: "M14 18v-7" }],
	["path", { d: "M18 18v-7" }],
	["path", { d: "M3 22h18" }],
	["path", { d: "M6 18v-7" }]
], wV = [
	["path", { d: "m5 8 6 6" }],
	["path", { d: "m4 14 6-6 2-3" }],
	["path", { d: "M2 5h12" }],
	["path", { d: "M7 2h1" }],
	["path", { d: "m22 22-5-10-5 10" }],
	["path", { d: "M14 18h6" }]
], TV = [
	["path", { d: "M2 20h20" }],
	["path", { d: "m9 10 2 2 4-4" }],
	["rect", {
		x: "3",
		y: "4",
		width: "18",
		height: "12",
		rx: "2"
	}]
], EV = [["rect", {
	width: "18",
	height: "12",
	x: "3",
	y: "4",
	rx: "2",
	ry: "2"
}], ["line", {
	x1: "2",
	x2: "22",
	y1: "20",
	y2: "20"
}]], DV = [["path", { d: "M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z" }], ["path", { d: "M20.054 15.987H3.946" }]], OV = [
	["path", { d: "m13 8 .95-.95" }],
	["path", { d: "M13.95 16.95 13 16" }],
	["path", { d: "M22 12h-9" }],
	["path", { d: "M4 12H2" }],
	["path", { d: "M4.05 16.95 5 16" }],
	["path", { d: "m5 8-.95-.95" }],
	["path", { d: "M9 12h.01" }],
	["path", { d: "M9 19v-2" }],
	["path", { d: "M9 7V5" }]
], kV = [
	["path", { d: "M7 22a5 5 0 0 1-2-4" }],
	["path", { d: "M7 16.93c.96.43 1.96.74 2.99.91" }],
	["path", { d: "M3.34 14A6.8 6.8 0 0 1 2 10c0-4.42 4.48-8 10-8s10 3.58 10 8a7.2 7.2 0 0 1-.33 2" }],
	["path", { d: "M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4" }],
	["path", { d: "M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14" }]
], AV = [
	["path", { d: "M3.704 14.467a10 8 0 1 1 3.115 2.375" }],
	["path", { d: "M7 22a5 5 0 0 1-2-3.994" }],
	["circle", {
		cx: "5",
		cy: "16",
		r: "2"
	}]
], jV = [
	["path", { d: "M12 10v10" }],
	["path", { d: "M22 10a1 1 0 0 1-.59.92l-5.077 2.308" }],
	["path", { d: "M22.017 10.005a1 1 0 0 0-.597-.916l-8.59-3.91a2 2 0 0 0-1.66.001L2.6 9.08a1 1 0 0 0-.02 1.831l5.093 2.316" }],
	["path", { d: "m9 17 3 3 3-3" }]
], MV = [
	["path", { d: "M12 14V4" }],
	["path", { d: "M7.674 10.774 2.58 13.09a1 1 0 0 0 0 1.822l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 .59-.92 1 1 0 0 0-.59-.922l-5.078-2.308" }],
	["path", { d: "m9 7 3-3 3 3" }]
], NV = [["path", { d: "M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74z" }], ["path", { d: "m20 14.285 1.5.845a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74l1.5-.845" }]], PV = [
	["path", { d: "M12 7v15" }],
	["path", { d: "M2 12a1 1 0 0 0 .58.91l5.093 2.316" }],
	["path", { d: "M22 12a1 1 0 0 1-.59.92l-5.077 2.308" }],
	["path", { d: "M8 10.37 2.6 7.91a1 1 0 0 1 0-1.831l8.57-3.9a2 2 0 0 1 1.66.001l8.59 3.91a1 1 0 0 1 0 1.831l-5.392 2.45" }],
	["path", { d: "m9 19 3 3 3-3" }]
], FV = [
	["path", { d: "M12 12V2" }],
	["path", { d: "M2 17.002a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 .59-.92" }],
	["path", { d: "M7.674 8.774 2.58 11.09a1 1 0 0 0 0 1.822l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 .59-.92 1 1 0 0 0-.59-.922l-5.078-2.308" }],
	["path", { d: "m9 5 3-3 3 3" }]
], IV = [
	["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l8.58-3.9a1 1 0 0 0 0-1.832z" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M2.003 11.995a1 1 0 0 0 .597.915l8.58 3.91a2 2 0 0 0 .83.18" }],
	["path", { d: "M2.003 16.995a1 1 0 0 0 .597.915l8.58 3.91a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l2.11-.96" }],
	["path", { d: "M22.018 12.004a1 1 0 0 1-.598.916l-.177.08" }]
], LV = [
	["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l8.58-3.9a1 1 0 0 0 0-1.831z" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }],
	["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 .825.178" }],
	["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l2.116-.962" }]
], RV = [
	["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
	["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
	["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
], zV = [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}],
	["path", { d: "M18 3v18" }],
	["path", { d: "m21 18-3 3-3-3" }]
], BV = [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "3",
		rx: "1"
	}],
	["path", { d: "M3 18h18" }],
	["path", { d: "m18 21 3-3-3-3" }]
], VV = [
	["rect", {
		width: "7",
		height: "9",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "5",
		x: "14",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "9",
		x: "14",
		y: "12",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "5",
		x: "3",
		y: "16",
		rx: "1"
	}]
], HV = [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "4",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "4",
		y: "14",
		rx: "1"
	}]
], UV = [
	["circle", {
		cx: "17.5",
		cy: "17.5",
		r: "3.5"
	}],
	["circle", {
		cx: "17.5",
		cy: "6.5",
		r: "3.5"
	}],
	["circle", {
		cx: "6.5",
		cy: "17.5",
		r: "3.5"
	}],
	["circle", {
		cx: "6.5",
		cy: "6.5",
		r: "3.5"
	}]
], WV = [
	["path", { d: "M15 18h6" }],
	["path", { d: "M18 15v6" }],
	["rect", {
		x: "14",
		y: "3",
		width: "7",
		height: "7",
		rx: "1"
	}],
	["rect", {
		x: "3",
		y: "14",
		width: "7",
		height: "7",
		rx: "1"
	}],
	["rect", {
		x: "3",
		y: "3",
		width: "7",
		height: "7",
		rx: "1"
	}]
], GV = [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "14",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}]
], KV = [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}],
	["path", { d: "M14 4h7" }],
	["path", { d: "M14 9h7" }],
	["path", { d: "M14 15h7" }],
	["path", { d: "M14 20h7" }]
], qV = [
	["rect", {
		width: "7",
		height: "18",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "14",
		rx: "1"
	}]
], JV = [
	["rect", {
		width: "18",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "14",
		rx: "1"
	}]
], YV = [
	["rect", {
		width: "18",
		height: "7",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "9",
		height: "7",
		x: "3",
		y: "14",
		rx: "1"
	}],
	["rect", {
		width: "5",
		height: "7",
		x: "16",
		y: "14",
		rx: "1"
	}]
], XV = [["path", { d: "M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22" }], ["path", { d: "M2 22 17 7" }]], ZV = [
	["path", { d: "M15 13h4a2 2 0 0 0 1.901-1.38l1.057-4.333A1 1 0 0 0 21 6H3a1 1 0 0 0-.958 1.287L3.1 11.621A2 2 0 0 0 5.001 13h4" }],
	["path", { d: "M15 22V11a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11" }],
	["path", { d: "M18 22H6" }],
	["path", { d: "M18 6V3a1 1 0 0 0-1-1h-3" }]
], QV = [["path", { d: "M7 2a1 1 0 0 0-.8 1.6 14 14 0 0 1 0 16.8A1 1 0 0 0 7 22h10a1 1 0 0 0 .8-1.6 14 14 0 0 1 0-16.8A1 1 0 0 0 17 2z" }]], $V = [["path", { d: "M13.433 2a1 1 0 0 1 .824.448 18 18 0 0 1 0 19.104 1 1 0 0 1-.824.448h-2.866a1 1 0 0 1-.824-.448 18 18 0 0 1 0-19.104A1 1 0 0 1 10.567 2z" }]], eH = [
	["path", { d: "M15.725 7.296h.01" }],
	["path", { d: "M6 12a6 6 0 0 1 6-6" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], tH = [["path", { d: "M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20" }], ["path", { d: "M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13" }]], nH = [["path", { d: "M17.117 14H6.883" }], ["path", { d: "m4 20 7.55-15.712a.5.5 0 0 1 .9 0L20 20" }]], rH = [["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]], iH = [["path", { d: "M19 6.708a8 8 0 1 0 0 10.584" }]], aH = [["path", { d: "M11 4a8 8 0 0 1 0 16H6.406A.406.406 0 0 1 6 19.594V4.406A.406.406 0 0 1 6.406 4z" }]], oH = [["path", { d: "M18 4H7a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h11" }], ["path", { d: "M6 12h8" }]], sH = [["path", { d: "M6 12h8" }], ["path", { d: "M6 20V5a1 1 0 0 1 1-1h11" }]], cH = [["path", { d: "M19 6.708a8 8 0 1 0-.526 11.126c.355-.333.526-.811.526-1.299V13a1 1 0 0 0-1-1h-4" }]], lH = [
	["path", { d: "M18 20V4" }],
	["path", { d: "M6 12h12" }],
	["path", { d: "M6 20V4" }]
], uH = [["path", { d: "M12 20V4" }]], dH = [["path", { d: "M17 4v11a5 5 0 0 1-10 0" }]], fH = [
	["path", { d: "M17 4 6 15" }],
	["path", { d: "M6 20V4" }],
	["path", { d: "m9 12 8 8" }]
], pH = [["path", { d: "M6 4v15a1 1 0 0 0 1 1h11" }]], mH = [["path", { d: "M4 20V4.253a.25.25 0 0 1 .454-.144l6.727 9.467a1 1 0 0 0 1.63 0l6.735-9.468a.25.25 0 0 1 .454.145V20" }]], hH = [["path", { d: "M6 20V4.25a.25.25 0 0 1 .455-.143l11.09 15.786a.25.25 0 0 0 .455-.144V4" }]], gH = [["circle", {
	cx: "12",
	cy: "12",
	r: "8"
}]], _H = [["path", { d: "M6 12h8a4 4 0 0 0 0-8H7a1 1 0 0 0-1 1v15" }]], vH = [["circle", {
	cx: "12",
	cy: "12",
	r: "8"
}], ["path", { d: "m20 20-5-5" }]], yH = [["path", { d: "m10 12 8 8" }], ["path", { d: "M6 12h8a4 4 0 0 0 0-8H7a1 1 0 0 0-1 1v15" }]], bH = [["path", { d: "M17 4h-7a4 4 0 0 0 0 8h4a4 4 0 0 1 0 8H6" }]], xH = [
	["path", { d: "M15 14H9" }],
	["path", { d: "M21 3v18" }],
	["path", { d: "M3 3v18" }],
	["path", { d: "m8 16 3.453-7.648a.6.6 0 0 1 1.094.001L16 16" }]
], SH = [["path", { d: "M6 4v10a6 6 0 0 0 12 0V4" }]], CH = [["path", { d: "M12 20V4" }], ["path", { d: "M5 4h14" }]], wH = [["path", { d: "m6 4 5.765 15.835a.25.25 0 0 0 .47 0L18 4" }]], TH = [["path", { d: "m21 4-4.794 15.821a.25.25 0 0 1-.471.021l-3.503-8.685a.25.25 0 0 0-.464 0l-3.503 8.685a.25.25 0 0 1-.47-.021L3 4" }]], EH = [["path", { d: "M18 4 6 20" }], ["path", { d: "m6 4 12 16" }]], DH = [["path", { d: "M12 12v8" }], ["path", { d: "m6 4 6 8 6-8" }]], OH = [["path", { d: "M6 4h11.5a.5.5 0 0 1 .387.817L6.114 19.183a.5.5 0 0 0 .387.817H18" }]], kH = [
	["path", { d: "M15 8H9" }],
	["path", { d: "M21 15.354a4 4 0 1 0 0 5.292" }],
	["path", { d: "M3 18h4a2 2 0 0 1 0 4H3.5a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H6a2 2 0 0 1 0 4" }],
	["path", { d: "m8 10 3.453-7.648a.6.6 0 0 1 1.094 0L16 10" }]
], AH = [
	["rect", {
		width: "8",
		height: "18",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["path", { d: "M7 3v18" }],
	["path", { d: "M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z" }]
], jH = [
	["path", { d: "m16 6 4 14" }],
	["path", { d: "M12 6v14" }],
	["path", { d: "M8 8v12" }],
	["path", { d: "M4 4v16" }]
], MH = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "m4.93 4.93 4.24 4.24" }],
	["path", { d: "m14.83 9.17 4.24-4.24" }],
	["path", { d: "m14.83 14.83 4.24 4.24" }],
	["path", { d: "m9.17 14.83-4.24 4.24" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}]
], NH = [
	["path", { d: "M14 12h2v8" }],
	["path", { d: "M14 20h4" }],
	["path", { d: "M6 12h4" }],
	["path", { d: "M6 20h4" }],
	["path", { d: "M8 20V8a4 4 0 0 1 7.464-2" }]
], PH = [
	["path", { d: "M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5" }],
	["path", { d: "M9 18h6" }],
	["path", { d: "M10 22h4" }]
], FH = [
	["path", { d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" }],
	["path", { d: "M9 18h6" }],
	["path", { d: "M10 22h4" }]
], IH = [
	["path", { d: "M12 3V2" }],
	["path", { d: "M16.066 16.865 7 22l2-11V6a3 3 0 0 1 6 0v5l2 11" }],
	["path", { d: "m19.792 4.5.866-.5" }],
	["path", { d: "m19.797 13.5.866.5" }],
	["path", { d: "M21 9h1" }],
	["path", { d: "M3 9H2" }],
	["path", { d: "m4.203 13.5-.866.5" }],
	["path", { d: "M4.208 4.5 3.342 4" }],
	["path", { d: "M5.5 22h13" }],
	["path", { d: "m7.932 16.875 7.377-4.178" }],
	["path", { d: "M8 11h8" }],
	["path", { d: "M8 7h8" }]
], LH = [["path", { d: "M12 3v12" }], ["circle", {
	cx: "12",
	cy: "18",
	r: "3"
}]], RH = [["path", { d: "M9 12h12" }], ["circle", {
	cx: "6",
	cy: "12",
	r: "3"
}]], zH = [["path", { d: "M3 12h12" }], ["circle", {
	cx: "18",
	cy: "12",
	r: "3"
}]], BH = [["path", { d: "M12 9v12" }], ["circle", {
	cx: "12",
	cy: "6",
	r: "3"
}]], VH = [
	["path", { d: "M15 14H9" }],
	["path", { d: "M21 21H3" }],
	["path", { d: "M21 3H3" }],
	["path", { d: "m8 16 3.453-7.648a.6.6 0 0 1 1.094.001L16 16" }]
], HH = [["path", { d: "M7 3.5c5-2 7 2.5 3 4C1.5 10 2 15 5 16c5 2 9-10 14-7s.5 13.5-4 12c-5-2.5.5-11 6-2" }]], UH = [
	["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" }],
	["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" }],
	["path", { d: "M17 20v2" }],
	["path", { d: "M2 7h2" }],
	["path", { d: "M20 17h2" }],
	["path", { d: "M7 2v2" }]
], WH = [
	["path", { d: "M11 5h2" }],
	["path", { d: "M15 12h6" }],
	["path", { d: "M19 5h2" }],
	["path", { d: "M3 12h6" }],
	["path", { d: "M3 19h18" }],
	["path", { d: "M3 5h2" }]
], GH = [["path", { d: "M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2" }]], KH = [
	["path", { d: "M9 17H7A5 5 0 0 1 7 7" }],
	["path", { d: "M15 7h2a5 5 0 0 1 4 8" }],
	["line", {
		x1: "8",
		x2: "12",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], qH = [
	["path", { d: "M9 17H7A5 5 0 0 1 7 7h2" }],
	["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2" }],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12"
	}]
], JH = [["path", { d: "M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-.72.71" }], ["path", { d: "M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l.71-.71" }]], YH = [
	["path", { d: "M11.328 5.672 12.5 4.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5l-1.172 1.172" }],
	["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" }],
	["path", { d: "M14.828 9.172 15 9" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m9 15 3-3" }]
], XH = [
	["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" }],
	["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" }],
	["path", { d: "m9 15 6-6" }]
], ZH = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M16 12H3" }],
	["path", { d: "M11 19H3" }],
	["path", { d: "m15 18 2 2 4-4" }]
], QH = [
	["path", { d: "M13 5h8" }],
	["path", { d: "M13 12h8" }],
	["path", { d: "M13 19h8" }],
	["path", { d: "m3 17 2 2 4-4" }],
	["path", { d: "m3 7 2 2 4-4" }]
], $H = [
	["path", { d: "M3 5h8" }],
	["path", { d: "M3 12h8" }],
	["path", { d: "M3 19h8" }],
	["path", { d: "m15 5 3 3 3-3" }],
	["path", { d: "m15 19 3-3 3 3" }]
], eU = [
	["path", { d: "M3 5h8" }],
	["path", { d: "M3 12h8" }],
	["path", { d: "M3 19h8" }],
	["path", { d: "m15 8 3-3 3 3" }],
	["path", { d: "m15 16 3 3 3-3" }]
], tU = [
	["path", { d: "M17 13.5v1.7l1 .625" }],
	["path", { d: "M3 12h5.341" }],
	["path", { d: "M3 19h5.462" }],
	["path", { d: "M3 5h18" }],
	["circle", {
		cx: "17",
		cy: "15",
		r: "5"
	}]
], nU = [
	["path", { d: "M10 5h11" }],
	["path", { d: "M10 12h11" }],
	["path", { d: "M10 19h11" }],
	["path", { d: "m3 10 3-3-3-3" }],
	["path", { d: "m3 20 3-3-3-3" }]
], rU = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M16 12H3" }],
	["path", { d: "M9 19H3" }],
	["path", { d: "m16 16-3 3 3 3" }],
	["path", { d: "M21 5v12a2 2 0 0 1-2 2h-6" }]
], iU = [
	["path", { d: "M12 5H2" }],
	["path", { d: "M6 12h12" }],
	["path", { d: "M9 19h6" }],
	["path", { d: "M16 5h6" }],
	["path", { d: "M19 8V2" }]
], aU = [
	["path", { d: "M2 5h20" }],
	["path", { d: "M6 12h12" }],
	["path", { d: "M9 19h6" }]
], oU = [
	["path", { d: "M21 5H11" }],
	["path", { d: "M21 12H11" }],
	["path", { d: "M21 19H11" }],
	["path", { d: "m7 8-4 4 4 4" }]
], sU = [
	["path", { d: "M21 5H11" }],
	["path", { d: "M21 12H11" }],
	["path", { d: "M21 19H11" }],
	["path", { d: "m3 8 4 4-4 4" }]
], cU = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M11 12H3" }],
	["path", { d: "M16 19H3" }],
	["path", { d: "M21 12h-6" }]
], lU = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M11 12H3" }],
	["path", { d: "M11 19H3" }],
	["path", { d: "M21 16V5" }],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3"
	}]
], uU = [
	["path", { d: "M11 5h10" }],
	["path", { d: "M11 12h10" }],
	["path", { d: "M11 19h10" }],
	["path", { d: "M4 4h1v5" }],
	["path", { d: "M4 9h2" }],
	["path", { d: "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" }]
], dU = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M11 12H3" }],
	["path", { d: "M16 19H3" }],
	["path", { d: "M18 9v6" }],
	["path", { d: "M21 12h-6" }]
], fU = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M7 12H3" }],
	["path", { d: "M7 19H3" }],
	["path", { d: "M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14" }],
	["path", { d: "M11 10v4h4" }]
], pU = [
	["path", { d: "M3 19h18" }],
	["path", { d: "M15 12H3" }],
	["path", { d: "M9 5H3" }]
], mU = [
	["path", { d: "M15 12H3" }],
	["path", { d: "M3 5h18" }],
	["path", { d: "M9 19H3" }]
], hU = [
	["path", { d: "M3 5h6" }],
	["path", { d: "M3 12h13" }],
	["path", { d: "M3 19h13" }],
	["path", { d: "m16 8-3-3 3-3" }],
	["path", { d: "M21 19V7a2 2 0 0 0-2-2h-6" }]
], gU = [
	["path", { d: "M13 5h8" }],
	["path", { d: "M13 12h8" }],
	["path", { d: "M13 19h8" }],
	["path", { d: "m3 17 2 2 4-4" }],
	["rect", {
		x: "3",
		y: "4",
		width: "6",
		height: "6",
		rx: "1"
	}]
], _U = [
	["path", { d: "M8 5h13" }],
	["path", { d: "M13 12h8" }],
	["path", { d: "M13 19h8" }],
	["path", { d: "M3 10a2 2 0 0 0 2 2h3" }],
	["path", { d: "M3 5v12a2 2 0 0 0 2 2h3" }]
], vU = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M10 12H3" }],
	["path", { d: "M10 19H3" }],
	["path", { d: "M15 12.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z" }]
], yU = [
	["path", { d: "m15 16 5 5" }],
	["path", { d: "M16 12H3" }],
	["path", { d: "M16 5H3" }],
	["path", { d: "m20 16-5 5" }],
	["path", { d: "M3 19h8.5" }]
], bU = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M11 12H3" }],
	["path", { d: "M16 19H3" }],
	["path", { d: "m15.5 9.5 5 5" }],
	["path", { d: "m20.5 9.5-5 5" }]
], xU = [
	["path", { d: "M3 5h.01" }],
	["path", { d: "M3 12h.01" }],
	["path", { d: "M3 19h.01" }],
	["path", { d: "M8 5h13" }],
	["path", { d: "M8 12h13" }],
	["path", { d: "M8 19h13" }]
], SU = [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]], CU = [
	["path", { d: "M17 3.34A5 5 0 1 1 12 12a5 5 0 1 0-5 8.66" }],
	["path", { d: "M22 12a5 5 0 0 1-10 0 5 5 0 0 0-10 0" }],
	["path", { d: "M7 3.34A5 5 0 1 1 12 12a5 5 0 1 0 5 8.66" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], wU = [
	["path", { d: "M12 2v4" }],
	["path", { d: "m16.2 7.8 2.9-2.9" }],
	["path", { d: "M18 12h4" }],
	["path", { d: "m16.2 16.2 2.9 2.9" }],
	["path", { d: "M12 18v4" }],
	["path", { d: "m4.9 19.1 2.9-2.9" }],
	["path", { d: "M2 12h4" }],
	["path", { d: "m4.9 4.9 2.9 2.9" }]
], TU = [
	["line", {
		x1: "2",
		x2: "5",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "19",
		x2: "22",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "2",
		y2: "5"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "19",
		y2: "22"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "7"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}]
], EU = [
	["path", { d: "M12 19v3" }],
	["path", { d: "M12 2v3" }],
	["path", { d: "M18.89 13.24a7 7 0 0 0-8.13-8.13" }],
	["path", { d: "M19 12h3" }],
	["path", { d: "M2 12h3" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M7.05 7.05a7 7 0 0 0 9.9 9.9" }]
], DU = [
	["line", {
		x1: "2",
		x2: "5",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "19",
		x2: "22",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "2",
		y2: "5"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "19",
		y2: "22"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "7"
	}]
], OU = [
	["circle", {
		cx: "12",
		cy: "16",
		r: "1"
	}],
	["rect", {
		width: "18",
		height: "12",
		x: "3",
		y: "10",
		rx: "2"
	}],
	["path", { d: "M7 10V7a5 5 0 0 1 9.33-2.5" }]
], kU = [
	["circle", {
		cx: "12",
		cy: "16",
		r: "1"
	}],
	["rect", {
		x: "3",
		y: "10",
		width: "18",
		height: "12",
		rx: "2"
	}],
	["path", { d: "M7 10V7a5 5 0 0 1 10 0v3" }]
], AU = [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2"
}], ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1" }]], jU = [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2"
}], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4" }]], MU = [
	["path", { d: "m10 17 5-5-5-5" }],
	["path", { d: "M15 12H3" }],
	["path", { d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" }]
], NU = [
	["path", { d: "m16 17 5-5-5-5" }],
	["path", { d: "M21 12H9" }],
	["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }]
], PU = [
	["path", { d: "M3 5h1" }],
	["path", { d: "M3 12h1" }],
	["path", { d: "M3 19h1" }],
	["path", { d: "M8 5h1" }],
	["path", { d: "M8 12h1" }],
	["path", { d: "M8 19h1" }],
	["path", { d: "M13 5h8" }],
	["path", { d: "M13 12h8" }],
	["path", { d: "M13 19h8" }]
], FU = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["path", { d: "m21 21-4.3-4.3" }],
	["path", { d: "M11 11a2 2 0 0 0 4 0 4 4 0 0 0-8 0 6 6 0 0 0 12 0" }]
], IU = [
	["path", { d: "M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2" }],
	["path", { d: "M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14" }],
	["path", { d: "M10 20h4" }],
	["circle", {
		cx: "16",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "20",
		r: "2"
	}]
], LU = [
	["path", { d: "m12 15 4 4" }],
	["path", { d: "M2.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.029-6.029a1 1 0 1 1 3 3l-6.029 6.029a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.365-6.367A1 1 0 0 0 8.716 4.282z" }],
	["path", { d: "m5 8 4 4" }]
], RU = [
	["path", { d: "M22 7.7V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.25" }],
	["path", { d: "M12 12.996a1.94 1.94 0 0 1-1.03-.296L2 7" }],
	["path", { d: "m20.69 16.479 1.29 4.88a.5.5 0 0 1-.698.591l-1.843-.849a1 1 0 0 0-.879.001l-1.846.85a.5.5 0 0 1-.692-.593l1.29-4.88" }],
	["circle", {
		cx: "19",
		cy: "14",
		r: "3"
	}]
], zU = [
	["path", { d: "M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" }],
	["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
	["path", { d: "m16 19 2 2 4-4" }]
], BU = [
	["path", { d: "M17 15.5v1.7l1 .625" }],
	["path", { d: "m22 7-2.244 1.43" }],
	["path", { d: "M22 9.516V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4.512" }],
	["path", { d: "M9.62 11.848 2 7" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}]
], VU = [
	["path", { d: "M12.674 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.675" }],
	["path", { d: "m2 7 9 5.701a2 2 0 0 0 2 0l1.084-.686" }],
	["circle", {
		cx: "19",
		cy: "7",
		r: "3"
	}]
], HU = [
	["path", { d: "M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5" }],
	["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
	["path", { d: "M20 14v4" }],
	["path", { d: "M20 22v.01" }]
], UU = [
	["path", { d: "M22 15V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" }],
	["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
	["path", { d: "M16 19h6" }]
], WU = [["path", { d: "M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z" }], ["path", { d: "m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" }]], GU = [
	["path", { d: "M15.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l3.013-3.009a1 1 0 1 0-3.004-3.004z" }],
	["path", { d: "M22 10.38V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.25" }],
	["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }]
], KU = [
	["path", { d: "M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" }],
	["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
	["path", { d: "M19 16v6" }],
	["path", { d: "M16 19h6" }]
], qU = [
	["path", { d: "M22 10.35V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12.3" }],
	["path", { d: "m22 7-8.97 5.7a2 2 0 0 1-2.06 0L2 7" }],
	["path", { d: "M20 18.5c.5-1 2-1 2-2.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1" }],
	["path", { d: "M20 22h.01" }]
], JU = [
	["path", { d: "M22 12.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h7.5" }],
	["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
	["path", { d: "M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["path", { d: "m22 22-1.5-1.5" }]
], YU = [
	["path", { d: "M21.317 14.035a.5.5 0 0 1 .649.647l-2.75 7a.5.5 0 0 1-.928.01l-1.012-2.428a1 1 0 0 0-.54-.54l-2.427-1.008a.5.5 0 0 1 .008-.927z" }],
	["path", { d: "M22 10V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.93" }],
	["path", { d: "m22 7-8.97 5.7a2 2 0 0 1-2.06 0L2 7" }]
], XU = [
	["path", { d: "M22 12.532V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.792" }],
	["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }],
	["path", { d: "m16.5 16.5 5 5" }],
	["path", { d: "m21.5 16.5-5 5" }]
], ZU = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4z" }],
	["polyline", { points: "15,9 18,9 18,11" }],
	["path", { d: "M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2" }],
	["line", {
		x1: "6",
		x2: "7",
		y1: "10",
		y2: "10"
	}]
], QU = [["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }], ["rect", {
	x: "2",
	y: "4",
	width: "20",
	height: "16",
	rx: "2"
}]], $U = [
	["path", { d: "M17 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 1-1.732" }],
	["path", { d: "m22 5.5-6.419 4.179a2 2 0 0 1-2.162 0L7 5.5" }],
	["rect", {
		x: "7",
		y: "3",
		width: "15",
		height: "12",
		rx: "2"
	}]
], eW = [["path", { d: "m17 6 3-3" }], ["path", { d: "M7 22a4 4 0 0 1-2.62-7.023A2 2 0 0 0 5 13.383V10a8 8 0 1 1 16 0A12 12 0 0 1 9 22z" }]], tW = [
	["path", { d: "m11 19-1.106-.552a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0l4.212 2.106a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619V14" }],
	["path", { d: "M15 5.764V14" }],
	["path", { d: "M21 18h-6" }],
	["path", { d: "M9 3.236v15" }]
], nW = [["path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["path", { d: "m9 10 2 2 4-4" }]], rW = [
	["path", { d: "M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .813-.728" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "m16 18 2 2 4-4" }]
], iW = [
	["path", { d: "M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832l3-2a1 1 0 0 1 1.11 0l3 2A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z" }],
	["path", { d: "M18 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 .601.2" }],
	["path", { d: "M18 22v-3" }],
	["circle", {
		cx: "10",
		cy: "10",
		r: "3"
	}]
], aW = [["path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["path", { d: "M9 10h6" }]], oW = [
	["path", { d: "M18.977 14C19.6 12.701 20 11.343 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "M16 18h6" }]
], sW = [
	["path", { d: "M12.75 7.09a3 3 0 0 1 2.16 2.16" }],
	["path", { d: "M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533" }],
	["path", { d: "M9.13 9.13a3 3 0 0 0 3.74 3.74" }]
], cW = [
	["path", { d: "M17.97 9.304A8 8 0 0 0 2 10c0 4.69 4.887 9.562 7.022 11.468" }],
	["path", { d: "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["circle", {
		cx: "10",
		cy: "10",
		r: "3"
	}]
], lW = [
	["path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }],
	["path", { d: "M12 7v6" }],
	["path", { d: "M9 10h6" }]
], uW = [
	["path", { d: "M19.914 11.105A7 7 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "M16 18h6" }],
	["path", { d: "M19 15v6" }]
], dW = [
	["path", { d: "M12.248 21.969a1 1 0 0 1-.849-.17C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0q-.001.63-.112 1.262" }],
	["path", { d: "m22 22-1.88-1.88" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], fW = [
	["path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }],
	["path", { d: "m14.5 7.5-5 5" }],
	["path", { d: "m9.5 7.5 5 5" }]
], pW = [
	["path", { d: "M19.752 11.901A7.8 7.8 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0l.09-.077" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "m21.5 15.5-5 5" }],
	["path", { d: "m21.5 20.5-5-5" }]
], mW = [["path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["circle", {
	cx: "12",
	cy: "10",
	r: "3"
}]], hW = [
	["path", { d: "M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0" }],
	["path", { d: "M4.474 15h-.197a1 1 0 0 0-.969.753l-1.097 4.35a1.5 1.5 0 0 0 1.444 1.898L20.344 22a1.5 1.5 0 0 0 1.446-1.897l-1.098-4.35a1 1 0 0 0-.969-.753h-.197" }],
	["circle", {
		cx: "12",
		cy: "8",
		r: "2"
	}]
], gW = [
	["path", { d: "m11 19-1.106-.552a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0l4.212 2.106a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619V12" }],
	["path", { d: "M15 5.764V12" }],
	["path", { d: "M18 15v6" }],
	["path", { d: "M21 18h-6" }],
	["path", { d: "M9 3.236v15" }]
], _W = [
	["path", { d: "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" }],
	["path", { d: "M15 5.764v15" }],
	["path", { d: "M9 3.236v15" }]
], vW = [["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}], ["path", { d: "M3 21h18" }]], yW = [
	["rect", {
		x: "9",
		y: "9",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["path", { d: "M21 3v18" }],
	["path", { d: "M3 3v18" }]
], bW = [["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}], ["path", { d: "M3 3v18" }]], xW = [["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}], ["path", { d: "M21 3v18" }]], SW = [["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}], ["path", { d: "M3 3h18" }]], CW = [
	["rect", {
		x: "9",
		y: "9",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["path", { d: "M3 21h18" }],
	["path", { d: "M3 3h18" }]
], wW = [
	["rect", {
		x: "9",
		y: "9",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["path", { d: "M21 6v12" }],
	["path", { d: "M3 6v12" }],
	["path", { d: "M6 21h12" }],
	["path", { d: "M6 3h12" }]
], TW = [
	["path", { d: "m14 6 4 4" }],
	["path", { d: "M17 3h4v4" }],
	["path", { d: "m21 3-7.75 7.75" }],
	["circle", {
		cx: "9",
		cy: "15",
		r: "6"
	}]
], EW = [
	["path", { d: "M16 3h5v5" }],
	["path", { d: "m21 3-6.75 6.75" }],
	["circle", {
		cx: "10",
		cy: "14",
		r: "6"
	}]
], DW = [
	["path", { d: "M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207z" }],
	["path", { d: "M12 12v10" }],
	["path", { d: "M7 22h10" }]
], OW = [
	["path", { d: "M15 3h6v6" }],
	["path", { d: "m21 3-7 7" }],
	["path", { d: "m3 21 7-7" }],
	["path", { d: "M9 21H3v-6" }]
], kW = [
	["path", { d: "M8 3H5a2 2 0 0 0-2 2v3" }],
	["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3" }],
	["path", { d: "M3 16v3a2 2 0 0 0 2 2h3" }],
	["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3" }]
], AW = [
	["path", { d: "M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" }],
	["path", { d: "M11 12 5.12 2.2" }],
	["path", { d: "m13 12 5.88-9.8" }],
	["path", { d: "M8 7h8" }],
	["circle", {
		cx: "12",
		cy: "17",
		r: "5"
	}],
	["path", { d: "M12 18v-2h-.5" }]
], jW = [
	["path", { d: "M11.636 6A13 13 0 0 0 19.4 3.2 1 1 0 0 1 21 4v11.344" }],
	["path", { d: "M14.378 14.357A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" }],
	["path", { d: "M8 8v6" }]
], MW = [
	["path", { d: "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" }],
	["path", { d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" }],
	["path", { d: "M8 6v8" }]
], NW = [
	["path", { d: "M12 12v-2" }],
	["path", { d: "M12 18v-2" }],
	["path", { d: "M16 12v-2" }],
	["path", { d: "M16 18v-2" }],
	["path", { d: "M2 11h1.5" }],
	["path", { d: "M20 18v-2" }],
	["path", { d: "M20.5 11H22" }],
	["path", { d: "M4 18v-2" }],
	["path", { d: "M8 12v-2" }],
	["path", { d: "M8 18v-2" }],
	["rect", {
		x: "2",
		y: "6",
		width: "20",
		height: "10",
		rx: "2"
	}]
], PW = [
	["path", { d: "M4 5h16" }],
	["path", { d: "M4 12h16" }],
	["path", { d: "M4 19h16" }]
], FW = [
	["path", { d: "m8 6 4-4 4 4" }],
	["path", { d: "M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22" }],
	["path", { d: "m20 22-5-5" }]
], IW = [["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }], ["path", { d: "m16 9-5.5 5.5L8 12" }]], LW = [
	["path", { d: "m10 9-3 3 3 3" }],
	["path", { d: "m14 15 3-3-3-3" }],
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }]
], cee = [
	["path", { d: "M10.1 2.182a10 10 0 0 1 3.8 0" }],
	["path", { d: "M13.9 21.818a10 10 0 0 1-3.8 0" }],
	["path", { d: "M17.609 3.72a10 10 0 0 1 2.69 2.7" }],
	["path", { d: "M2.182 13.9a10 10 0 0 1 0-3.8" }],
	["path", { d: "M20.28 17.61a10 10 0 0 1-2.7 2.69" }],
	["path", { d: "M21.818 10.1a10 10 0 0 1 0 3.8" }],
	["path", { d: "M3.721 6.391a10 10 0 0 1 2.7-2.69" }],
	["path", { d: "m6.163 21.117-2.906.85a1 1 0 0 1-1.236-1.169l.965-2.98" }],
	["path", { d: "m16 9-5.5 5.5L8 12" }]
], RW = [
	["path", { d: "M10.1 2.182a10 10 0 0 1 3.8 0" }],
	["path", { d: "M13.9 21.818a10 10 0 0 1-3.8 0" }],
	["path", { d: "M17.609 3.72a10 10 0 0 1 2.69 2.7" }],
	["path", { d: "M2.182 13.9a10 10 0 0 1 0-3.8" }],
	["path", { d: "M20.28 17.61a10 10 0 0 1-2.7 2.69" }],
	["path", { d: "M21.818 10.1a10 10 0 0 1 0 3.8" }],
	["path", { d: "M3.721 6.391a10 10 0 0 1 2.7-2.69" }],
	["path", { d: "m6.163 21.117-2.906.85a1 1 0 0 1-1.236-1.169l.965-2.98" }]
], zW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "M12 8v4" }],
	["path", { d: "M12 16h.01" }]
], BW = [["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }], ["path", { d: "M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 5.004 2.224 3 3 0 0 1-.832 2.083l-3.447 3.62a1 1 0 0 1-1.45-.001z" }]], VW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "M8 12h.01" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M16 12h.01" }]
], HW = [
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M4.93 4.929a10 10 0 0 0-1.938 11.412 2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 0 0 11.302-1.989" }],
	["path", { d: "M8.35 2.69A10 10 0 0 1 21.3 15.65" }]
], UW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "M8 12h8" }],
	["path", { d: "M12 8v8" }]
], WW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
	["path", { d: "M12 17h.01" }]
], GW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "M8 12h6a2 2 0 0 1 2 2v1" }],
	["path", { d: "m11 15-3-3 3-3" }]
], KW = [
	["path", { d: "M3.086 17.509a2 2 0 0 0-.094-1.167 10 10 0 1 1 4.777 4.719 2 2 0 0 0-1.099-.092l-3.413.998a1 1 0 0 1-1.236-1.168z" }],
	["path", { d: "M8 12h9" }],
	["path", { d: "M8 16h5" }],
	["path", { d: "M8 8h7" }]
], qW = [
	["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "m9 9 6 6" }]
], JW = [["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }]], YW = [["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.7.7 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }], ["path", { d: "m9 11 2 2 4-4" }]], XW = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "m10 8-3 3 3 3" }],
	["path", { d: "m14 14 3-3-3-3" }]
], ZW = [
	["path", { d: "M14 3h2" }],
	["path", { d: "M16 19h-2" }],
	["path", { d: "M2 12v-2" }],
	["path", { d: "M2 16v5.286a.71.71 0 0 0 1.212.502l1.149-1.149" }],
	["path", { d: "M20 19a2 2 0 0 0 2-2v-1" }],
	["path", { d: "M22 10v2" }],
	["path", { d: "M22 6V5a2 2 0 0 0-2-2" }],
	["path", { d: "M4 3a2 2 0 0 0-2 2v1" }],
	["path", { d: "M8 19h2" }],
	["path", { d: "M8 3h2" }]
], QW = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M10 15h4" }],
	["path", { d: "M10 9h4" }],
	["path", { d: "M12 7v4" }]
], $W = [["path", { d: "M12.7 3H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19H20a2 2 0 0 0 2-2v-4.7" }], ["circle", {
	cx: "19",
	cy: "6",
	r: "3"
}]], eG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M12 15h.01" }],
	["path", { d: "M12 7v4" }]
], tG = [["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }], ["path", { d: "M7.5 9.5c0 .687.265 1.383.697 1.844l3.009 3.264a1.14 1.14 0 0 0 .407.314 1 1 0 0 0 .783-.004 1.14 1.14 0 0 0 .398-.31l3.008-3.264A2.77 2.77 0 0 0 16.5 9.5 2.5 2.5 0 0 0 12 8a2.5 2.5 0 0 0-4.5 1.5" }]], nG = [
	["path", { d: "M22 8.5V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19H10" }],
	["path", { d: "M20 15v-2a2 2 0 0 0-4 0v2" }],
	["rect", {
		x: "14",
		y: "15",
		width: "8",
		height: "5",
		rx: "1"
	}]
], rG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M12 11h.01" }],
	["path", { d: "M16 11h.01" }],
	["path", { d: "M8 11h.01" }]
], iG = [
	["path", { d: "M19 19H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.7.7 0 0 1 2 21.286V5a2 2 0 0 1 1.184-1.826" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8.656 3H20a2 2 0 0 1 2 2v11.344" }]
], aG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M12 8v6" }],
	["path", { d: "M9 11h6" }]
], oG = [
	["path", { d: "M14 14a2 2 0 0 0 2-2V8h-2" }],
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M8 14a2 2 0 0 0 2-2V8H8" }]
], sG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.7.7 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M16 14v-1a2 2 0 0 0-2-2H8" }],
	["path", { d: "m11 8-3 3 3 3" }]
], cG = [
	["path", { d: "M12 3H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19H20a2 2 0 0 0 2-2v-4" }],
	["path", { d: "M16 3h6v6" }],
	["path", { d: "m16 9 6-6" }]
], lG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "M7 11h10" }],
	["path", { d: "M7 15h6" }],
	["path", { d: "M7 7h8" }]
], uG = [
	["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
	["path", { d: "m14.5 8.5-5 5" }],
	["path", { d: "m9.5 8.5 5 5" }]
], dG = [["path", { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }]], fG = [["path", { d: "M19.95 10.05a7 7 0 0 1 1.412 7.872 1 1 0 0 0-.058.787l.675 2.089a1 1 0 0 1-1.236 1.168l-2.155-.631a1 1 0 0 0-.745.06 7 7 0 0 1-7.793-1.445" }], ["path", { d: "M2.696 12.708a1 1 0 0 0-.058-.785 7 7 0 1 1 3.518 3.473 1 1 0 0 0-.744-.061l-2.155.63a1 1 0 0 1-1.236-1.167z" }]], pG = [["path", { d: "M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" }], ["path", { d: "M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" }]], mG = [
	["path", { d: "M12 11.4V9.1" }],
	["path", { d: "m12 17 6.59-6.59" }],
	["path", { d: "m15.05 5.7-.218-.691a3 3 0 0 0-5.663 0L4.418 19.695A1 1 0 0 0 5.37 21h13.253a1 1 0 0 0 .951-1.31L18.45 16.2" }],
	["circle", {
		cx: "20",
		cy: "9",
		r: "2"
	}]
], hG = [
	["path", { d: "M10 3v2.341" }],
	["path", { d: "M12 17v4" }],
	["path", { d: "M14 5v.341" }],
	["path", { d: "M18 5v13" }],
	["path", { d: "M2 10v3" }],
	["path", { d: "M22 10v3" }],
	["path", { d: "M6 6v11" }],
	["path", { d: "M9 21h6" }],
	["rect", {
		width: "4",
		height: "8",
		x: "10",
		y: "9",
		rx: "2"
	}]
], gG = [
	["path", { d: "M12 19v3" }],
	["path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33" }],
	["path", { d: "M16.95 16.95A7 7 0 0 1 5 12v-2" }],
	["path", { d: "M18.89 13.23A7 7 0 0 0 19 12v-2" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12" }]
], _G = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M18 11a6 6 0 0 0-3-5.197" }],
	["path", { d: "M2 11a10 10 0 0 1 5-8.662" }],
	["path", { d: "M22 11a10 10 0 0 0-5-8.662" }],
	["path", { d: "M6 11a6 6 0 0 1 3-5.197" }],
	["path", { d: "M9 21h6" }],
	["rect", {
		x: "10",
		y: "9",
		width: "4",
		height: "8",
		rx: "2"
	}]
], vG = [
	["path", { d: "m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12" }],
	["path", { d: "M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5" }],
	["circle", {
		cx: "16",
		cy: "7",
		r: "5"
	}]
], yG = [
	["path", { d: "M12 19v3" }],
	["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "13",
		rx: "3"
	}]
], bG = [
	["path", { d: "M10 12h4" }],
	["path", { d: "M10 17h4" }],
	["path", { d: "M10 7h4" }],
	["path", { d: "M18 12h2" }],
	["path", { d: "M18 18h2" }],
	["path", { d: "M18 6h2" }],
	["path", { d: "M4 12h2" }],
	["path", { d: "M4 18h2" }],
	["path", { d: "M4 6h2" }],
	["rect", {
		x: "6",
		y: "2",
		width: "12",
		height: "20",
		rx: "2"
	}]
], xG = [
	["path", { d: "M6 18h8" }],
	["path", { d: "M3 22h18" }],
	["path", { d: "M14 22a7 7 0 1 0 0-14h-1" }],
	["path", { d: "M9 14h2" }],
	["path", { d: "M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" }],
	["path", { d: "M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" }]
], SG = [
	["rect", {
		width: "20",
		height: "15",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["rect", {
		width: "8",
		height: "7",
		x: "6",
		y: "8",
		rx: "1"
	}],
	["path", { d: "M18 8v7" }],
	["path", { d: "M6 19v2" }],
	["path", { d: "M18 19v2" }]
], CG = [
	["path", { d: "M12 18h.01" }],
	["path", { d: "M15 2.458V5a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V2.458" }],
	["path", { d: "M16 16h.01" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M6 12h.01" }],
	["path", { d: "M8 16h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], wG = [
	["path", { d: "M12 13v8" }],
	["path", { d: "M12 3v3" }],
	["path", { d: "M18.172 6a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" }]
], TG = [
	["path", { d: "M8 2h8" }],
	["path", { d: "M9 2v1.343M15 2v2.789a4 4 0 0 0 .672 2.219l.656.984a4 4 0 0 1 .672 2.22v1.131M7.8 7.8l-.128.192A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3" }],
	["path", { d: "M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 3.435.435" }],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], EG = [
	["path", { d: "M8 2h8" }],
	["path", { d: "M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2" }],
	["path", { d: "M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" }]
], DG = [
	["path", { d: "m14 10 7-7" }],
	["path", { d: "M20 10h-6V4" }],
	["path", { d: "m3 21 7-7" }],
	["path", { d: "M4 14h6v6" }]
], OG = [
	["path", { d: "M8 3v3a2 2 0 0 1-2 2H3" }],
	["path", { d: "M21 8h-3a2 2 0 0 1-2-2V3" }],
	["path", { d: "M3 16h3a2 2 0 0 1 2 2v3" }],
	["path", { d: "M16 21v-3a2 2 0 0 1 2-2h3" }]
], kG = [["path", { d: "M5 12h14" }]], AG = [
	["path", { d: "M11 6 8 9" }],
	["path", { d: "m16 7-8 8" }],
	["rect", {
		x: "4",
		y: "2",
		width: "16",
		height: "20",
		rx: "2"
	}]
], jG = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M18 10h-2.315a1 1 0 0 0-.932.64l-.787 2.034a.5.5 0 0 1-.932 0l-2.068-5.348a.5.5 0 0 0-.932 0l-.787 2.035a1 1 0 0 1-.932.639H6" }],
	["path", { d: "M8 21h8" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "14",
		rx: "2"
	}]
], MG = [
	["path", { d: "M10 6.6 8.6 8" }],
	["path", { d: "M12 18v4" }],
	["path", { d: "M15 7.5 9.5 13" }],
	["path", { d: "M7 22h10" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "8"
	}]
], NG = [
	["path", { d: "m9 10 2 2 4-4" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }]
], PG = [
	["path", { d: "M12 17v4" }],
	["path", { d: "m14.305 7.53.923-.382" }],
	["path", { d: "m15.228 4.852-.923-.383" }],
	["path", { d: "m16.852 3.228-.383-.924" }],
	["path", { d: "m16.852 8.772-.383.923" }],
	["path", { d: "m19.148 3.228.383-.924" }],
	["path", { d: "m19.53 9.696-.382-.924" }],
	["path", { d: "m20.772 4.852.924-.383" }],
	["path", { d: "m20.772 7.148.924.383" }],
	["path", { d: "M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" }],
	["path", { d: "M8 21h8" }],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3"
	}]
], FG = [
	["path", { d: "M11 13a3 3 0 1 1 2.83-4H14a2 2 0 0 1 0 4z" }],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "14",
		rx: "2"
	}]
], IG = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M22 12.307V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8.693" }],
	["path", { d: "M8 21h8" }],
	["circle", {
		cx: "19",
		cy: "6",
		r: "3"
	}]
], LG = [
	["path", { d: "M12 13V7" }],
	["path", { d: "m15 10-3 3-3-3" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }]
], RG = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M17 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 1.184-1.826" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8 21h8" }],
	["path", { d: "M8.656 3H20a2 2 0 0 1 2 2v10a2 2 0 0 1-.293 1.042" }]
], zG = [
	["path", { d: "M10 13V7" }],
	["path", { d: "M14 13V7" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }]
], BG = [
	["path", { d: "M15.033 9.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56V7.648a.645.645 0 0 1 .967-.56z" }],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "14",
		rx: "2"
	}]
], VG = [
	["path", { d: "M10 15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" }],
	["path", { d: "M10 19H5" }],
	["path", { d: "M14 11h8" }],
	["path", { d: "M14 7h8" }],
	["path", { d: "M18 17h.01" }],
	["path", { d: "M9 19v-4" }],
	["rect", {
		x: "14",
		y: "3",
		width: "8",
		height: "18",
		rx: "1"
	}]
], HG = [
	["path", { d: "M10 14v4" }],
	["path", { d: "M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7" }],
	["path", { d: "M7 18h4" }],
	["rect", {
		x: "15",
		y: "9",
		width: "7",
		height: "12",
		rx: "2"
	}]
], UG = [
	["path", { d: "M5.5 20H8" }],
	["path", { d: "M17 9h.01" }],
	["rect", {
		width: "10",
		height: "16",
		x: "12",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4" }],
	["circle", {
		cx: "17",
		cy: "15",
		r: "1"
	}]
], WG = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "14",
		rx: "2"
	}],
	["rect", {
		x: "9",
		y: "7",
		width: "6",
		height: "6",
		rx: "1"
	}]
], GG = [
	["path", { d: "m9 10 3-3 3 3" }],
	["path", { d: "M12 13V7" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }]
], KG = [
	["path", { d: "m14.5 12.5-5-5" }],
	["path", { d: "m9.5 12.5 5-5" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }]
], qG = [
	["path", { d: "M18 5h4" }],
	["path", { d: "M20 3v4" }],
	["path", { d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" }]
], JG = [["path", { d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" }]], YG = [
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "21",
		y2: "21"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "17",
		y2: "21"
	}]
], XG = [
	["path", { d: "M10 22a3 3 0 0 1-3-3" }],
	["path", { d: "M10 22c2.761 0 5-1.79 5-4-4.42 0-4.08-5-8.5-5a4.501 4.501 0 0 0 0 9z" }],
	["path", { d: "M10 3H8" }],
	["path", { d: "M12.5 11.5 22 2" }],
	["path", { d: "M20 13v4" }],
	["path", { d: "M22 15h-4" }],
	["path", { d: "M4 5v4" }],
	["path", { d: "M6 7H2" }],
	["path", { d: "m6.98 13.02 2.665-2.664a1.21 1.21 0 0 1 1.71 0l2.29 2.288a1.21 1.21 0 0 1 0 1.712l-2.088 2.087" }],
	["path", { d: "M9 2v2" }]
], ZG = [
	["path", { d: "M10 22c2.761 0 5-1.79 5-4-4.42 0-4.08-5-8.5-5a1 1 0 1 0 0 9za3 3 0 0 1-3-3" }],
	["path", { d: "M12.5 11.5 22 2" }],
	["path", { d: "m6.98 13.02 2.665-2.664a1.21 1.21 0 0 1 1.71 0l2.29 2.288a1.21 1.21 0 0 1 0 1.712l-2.088 2.087" }]
], QG = [
	["path", { d: "m18.16 14.12-2.927-8.447A1 1 0 0 0 14.288 5H13" }],
	["path", { d: "M19 10a7 7 0 0 0-6.928 6" }],
	["path", { d: "M2 10h5.5a3 3 0 0 1 2.747 1.795l1.669 3.803A1 1 0 0 1 11.01 17H8" }],
	["circle", {
		cx: "19",
		cy: "17",
		r: "3"
	}],
	["circle", {
		cx: "5",
		cy: "17",
		r: "3"
	}]
], $G = [
	["path", { d: "M12.268 2a2 2 0 0 0 3.465 2" }],
	["path", { d: "M14 5v3" }],
	["path", { d: "M16 22v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "M21 13c-.662-1.497-1.666-2.753-2.9-3.63C16.825 8.47 15.422 8 14 8s-2.826.47-4.1 1.37C8.668 10.248 7.663 11.504 7 13z" }],
	["path", { d: "M3 9h4" }],
	["path", { d: "M7 22V6a5 5 0 0 0-2-4 5 5 0 0 0-2 4v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }]
], eK = [
	["path", { d: "m18 14-1-3" }],
	["path", { d: "m3 9 6 2a2 2 0 0 1 2-2h2a2 2 0 0 1 1.99 1.81" }],
	["path", { d: "M8 17h3a1 1 0 0 0 1-1 6 6 0 0 1 6-6 1 1 0 0 0 1-1v-.75A5 5 0 0 0 17 5" }],
	["circle", {
		cx: "19",
		cy: "17",
		r: "3"
	}],
	["circle", {
		cx: "5",
		cy: "17",
		r: "3"
	}]
], tK = [
	["path", { d: "m16 16 1.553-3.106a1 1 0 0 0-.447-1.341l-2.212-1.106a1 1 0 0 0-1.341.447l-1.193 2.387" }],
	["path", { d: "m20 3-4 8" }],
	["path", { d: "M21 21a1 1 0 0 0 .599-1.801c-1.333-.998-.992-4.21-3.599-4.199-1.271.006-1.5 1-2 1-2.5 0-3.209-4-6.5-4-5.106 0-4 5.107-7.059 7.17A1 1 0 0 0 3 21z" }],
	["path", { d: "m22 4-4-2" }]
], nK = [["path", { d: "m4.557 12.585 3.161 3.1a1 1 0 0 0 1.475-.082l1.835-2.248a1 1 0 0 1 1.49-.068l1.407 1.438a1 1 0 0 0 1.347.076l3.821-3.114" }], ["path", { d: "M9.895 2.553a1 1 0 0 0-1.777-.021l-.06.135-6 17A1 1 0 0 0 3.001 21h18a1 1 0 0 0 .941-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z" }]], rK = [["path", { d: "M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z" }]], iK = [
	["path", { d: "M12 7.318V10" }],
	["path", { d: "M5 10v5a7 7 0 0 0 14 0V9c0-3.527-2.608-6.515-6-7" }],
	["circle", {
		cx: "7",
		cy: "4",
		r: "2"
	}]
], aK = [
	["path", { d: "M12 6v.343" }],
	["path", { d: "M18.218 18.218A7 7 0 0 1 5 15V9a7 7 0 0 1 .782-3.218" }],
	["path", { d: "M19 13.343V9A7 7 0 0 0 8.56 2.902" }],
	["path", { d: "M22 22 2 2" }]
], oK = [
	["path", { d: "M12.1 6.25 4.38 3.07a1 1 0 0 0-1.3 1.31l3.17 7.71" }],
	["path", { d: "M22 2 2 22" }],
	["path", { d: "m7.9 16.1 2.17 5.28a1 1 0 0 0 1.87-.04l2.03-5.58a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8L16.1 7.9" }]
], sK = [["path", { d: "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z" }]], cK = [
	["path", { d: "M2.034 2.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.944L8.204 7.545a1 1 0 0 0-.66.66l-1.066 3.443a.5.5 0 0 1-.944.033z" }],
	["circle", {
		cx: "16",
		cy: "16",
		r: "6"
	}],
	["path", { d: "m11.8 11.8 8.4 8.4" }]
], lK = [
	["path", { d: "M14 4.1 12 6" }],
	["path", { d: "m5.1 8-2.9-.8" }],
	["path", { d: "m6 12-1.9 2" }],
	["path", { d: "M7.2 2.2 8 5.1" }],
	["path", { d: "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z" }]
], uK = [["path", { d: "M12.79 14.52a3 3 0 0 1 1.73-1.73l4.98-1.92a1 1 0 0 0-.13-1.8l-15-6a1 1 0 0 0-1.3 1.3l6 15a1 1 0 0 0 1.86-.01z" }], ["path", { d: "M13.47 13.47 21 21" }]], dK = [
	["path", { d: "M12 7.318V10" }],
	["path", { d: "M19 10v5a7 7 0 0 1-14 0V9c0-3.527 2.608-6.515 6-7" }],
	["circle", {
		cx: "17",
		cy: "4",
		r: "2"
	}]
], fK = [["rect", {
	x: "5",
	y: "2",
	width: "14",
	height: "20",
	rx: "7"
}], ["path", { d: "M12 6v4" }]], pK = [
	["path", { d: "M13.074 7.417a2.6 2.6 0 0 1 2.989.099c1.829 1.36 3.053 2.076 5.479 3.644a1 1 0 0 1 .308 1.368 11.6 11.6 0 0 1-1.617 2.05" }],
	["path", { d: "M2 12a50.5 50.5 0 0 0 10.99.99" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 11a1 1 0 0 1 1 1 51 51 0 0 1-3.734.61" }],
	["path", { d: "M7.695 7.695c-1.7 1.247-2.92 1.967-5.238 3.464a1 1 0 0 0-.307 1.369 11.6 11.6 0 0 0 14.766 4.388" }]
], mK = [["path", { d: "M2 12a50.5 50.5 0 0 0 20 0 1 1 0 0 0-1-1" }], ["path", { d: "M2.457 11.159a1 1 0 0 0-.307 1.369 11.59 11.59 0 0 0 19.7 0 1 1 0 0 0-.308-1.368c-2.426-1.568-3.65-2.284-5.479-3.644a2.6 2.6 0 0 0-3.373.208 1 1 0 0 1-1.38 0 2.62 2.62 0 0 0-3.373-.208c-1.83 1.36-3.053 2.076-5.48 3.643" }]], hK = [
	["path", { d: "M5 3v16h16" }],
	["path", { d: "m5 19 6-6" }],
	["path", { d: "m2 6 3-3 3 3" }],
	["path", { d: "m18 16 3 3-3 3" }]
], gK = [
	["path", { d: "M19 13v6h-6" }],
	["path", { d: "M5 11V5h6" }],
	["path", { d: "m5 5 14 14" }]
], _K = [
	["path", { d: "M11 19H5v-6" }],
	["path", { d: "M13 5h6v6" }],
	["path", { d: "M19 5 5 19" }]
], vK = [["path", { d: "M11 19H5v-6" }], ["path", { d: "M19 5 5 19" }]], yK = [["path", { d: "M19 13v6h-6" }], ["path", { d: "m5 5 14 14" }]], bK = [["path", { d: "m8 18 4 4 4-4" }], ["path", { d: "M12 2v20" }]], xK = [
	["path", { d: "m18 8 4 4-4 4" }],
	["path", { d: "M2 12h20" }],
	["path", { d: "m6 8-4 4 4 4" }]
], SK = [["path", { d: "m6 8-4 4 4 4" }], ["path", { d: "M2 12h20" }]], CK = [["path", { d: "m18 8 4 4-4 4" }], ["path", { d: "M2 12h20" }]], wK = [["path", { d: "M13 5h6v6" }], ["path", { d: "M19 5 5 19" }]], TK = [["path", { d: "M5 11V5h6" }], ["path", { d: "m5 5 14 14" }]], EK = [["path", { d: "m8 6 4-4 4 4" }], ["path", { d: "M12 2v20" }]], DK = [
	["path", { d: "M12 2v20" }],
	["path", { d: "m8 18 4 4 4-4" }],
	["path", { d: "m8 6 4-4 4 4" }]
], OK = [
	["path", { d: "M12 2v20" }],
	["path", { d: "m15 19-3 3-3-3" }],
	["path", { d: "m19 9 3 3-3 3" }],
	["path", { d: "M2 12h20" }],
	["path", { d: "m5 9-3 3 3 3" }],
	["path", { d: "m9 5 3-3 3 3" }]
], kK = [
	["path", { d: "m11.9 6.25 7.72-3.18a1 1 0 0 1 1.3 1.31l-3.17 7.71" }],
	["path", { d: "m16.1 16.1-2.17 5.28a1 1 0 0 1-1.87-.04l-2.03-5.58a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8L7.9 7.9" }],
	["path", { d: "m2 2 20 20" }]
], AK = [
	["path", { d: "m10.26 4.6.81-1.98a1 1 0 0 1 1.86 0l3.25 7.9" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 19.97a1 1 0 0 1-1.43.93l-5.28-2.5a3 3 0 0 0-2.58 0l-5.28 2.5a1 1 0 0 1-1.36-1.28L8.61 8.61" }]
], jK = [["path", { d: "M5.43 20.9a1 1 0 0 1-1.36-1.28l7-17a1 1 0 0 1 1.85 0l7 17a1 1 0 0 1-1.35 1.28l-5.28-2.5a3 3 0 0 0-2.58 0z" }]], MK = [["path", { d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z" }]], NK = [
	["path", { d: "m14 20-8-8h4c5.333 0 5.333-8 0-8" }],
	["path", { d: "M14 8c4.078 0 5.038 4.678 2.88 6.88" }],
	["path", { d: "M6 4h12" }]
], PK = [
	["rect", {
		x: "16",
		y: "16",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "2",
		y: "16",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "6",
		rx: "1"
	}],
	["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" }],
	["path", { d: "M12 12V8" }]
], FK = [
	["path", { d: "M15 18h-5" }],
	["path", { d: "M18 14h-8" }],
	["path", { d: "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" }],
	["rect", {
		width: "8",
		height: "4",
		x: "10",
		y: "6",
		rx: "1"
	}]
], IK = [
	["path", { d: "M6 8.32a7.43 7.43 0 0 1 0 7.36" }],
	["path", { d: "M9.46 6.21a11.76 11.76 0 0 1 0 11.58" }],
	["path", { d: "M12.91 4.1a15.91 15.91 0 0 1 .01 15.8" }],
	["path", { d: "M16.37 2a20.16 20.16 0 0 1 0 20" }]
], LK = [
	["path", { d: "M4 10h16" }],
	["path", { d: "M4 14h16" }],
	["path", { d: "M6 20V4.25a.25.25 0 0 1 .455-.143l11.09 15.786a.25.25 0 0 0 .455-.144V4" }]
], RK = [
	["path", { d: "M12 2v10" }],
	["path", { d: "m8.5 4 7 4" }],
	["path", { d: "m8.5 8 7-4" }],
	["circle", {
		cx: "12",
		cy: "17",
		r: "5"
	}]
], zK = [
	["path", { d: "M16 11.75V22" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["path", { d: "M2 6h4" }],
	["path", { d: "M20 11.75V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h5.65" }],
	["circle", {
		cx: "18",
		cy: "5",
		r: "3"
	}]
], BK = [
	["path", { d: "M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" }],
	["path", { d: "M2 6h4" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["path", { d: "M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }]
], VK = [
	["path", { d: "M2 6h4" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M15 2v20" }],
	["path", { d: "M15 7h5" }],
	["path", { d: "M15 12h5" }],
	["path", { d: "M15 17h5" }]
], HK = [
	["path", { d: "M2 6h4" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M9.5 8h5" }],
	["path", { d: "M9.5 12H16" }],
	["path", { d: "M9.5 16H14" }]
], UK = [
	["path", { d: "M2 6h4" }],
	["path", { d: "M2 10h4" }],
	["path", { d: "M2 14h4" }],
	["path", { d: "M2 18h4" }],
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M16 2v20" }]
], WK = [
	["path", { d: "M8 2v4" }],
	["path", { d: "M12 2v4" }],
	["path", { d: "M16 2v4" }],
	["path", { d: "M16 4h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M20 12v2" }],
	["path", { d: "M20 18v2a2 2 0 0 1-2 2h-1" }],
	["path", { d: "M13 22h-2" }],
	["path", { d: "M7 22H6a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M4 14v-2" }],
	["path", { d: "M4 8V6a2 2 0 0 1 2-2h2" }],
	["path", { d: "M8 10h6" }],
	["path", { d: "M8 14h8" }],
	["path", { d: "M8 18h5" }]
], GK = [
	["path", { d: "M8 2v4" }],
	["path", { d: "M12 2v4" }],
	["path", { d: "M16 2v4" }],
	["rect", {
		width: "16",
		height: "18",
		x: "4",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M8 10h6" }],
	["path", { d: "M8 14h8" }],
	["path", { d: "M8 18h5" }]
], KK = [
	["path", { d: "m10 4 2.6-1.95a.25.25 0 0 1 .4.2V10" }],
	["path", { d: "M16 14.535A4 4 0 0 1 18 14a2 2 0 0 1 0 4 2 2 0 0 1 0 4 4 4 0 0 1-2-.535" }],
	["path", { d: "M8 22H4.5a.5.5 0 0 1-.5-.5c0-2.68 4-2.932 4-5.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1" }]
], qK = [
	["path", { d: "M11.868 11.868a.88.88 0 0 1-.488.252c-1.78.28-3.54-.17-4.88-.62 0 1.272-.229 3.578-.653 5.347a10 10 0 0 1-.417 1.363c-.21.52-.82.55-1.17.12a10 10 0 0 1 .677-13.393" }],
	["path", { d: "M12.14 6.485a27.4 27.4 0 0 0 4.707-.638L20 9a7.23 7.23 0 0 1 1.706 7.05" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20.707 20.707A1 1 0 0 1 20 21h-1c-1.069 0-1.648.242-2.485.552A7.2 7.2 0 0 1 9.002 20l-3.155-3.153" }],
	["path", { d: "M8.356 2.7a10 10 0 0 1 9.974 1.56c.43.35.4.97-.12 1.17a10 10 0 0 1-1.363.417" }]
], JK = [
	["path", { d: "M16.847 5.847 20 9a7.23 7.23 0 0 1 1.551 7.516C21.241 17.352 21 17.932 21 19v1a1 1 0 0 1-1 1h-1c-1.069 0-1.648.242-2.485.552A7.2 7.2 0 0 1 9.002 20l-3.155-3.153" }],
	["path", { d: "M18.21 5.43c-1.71.69-5.07 1.07-6.71 1.07.46 1.38.91 2.74.61 4.88a.88.88 0 0 1-.73.74c-1.78.28-3.54-.17-4.88-.62 0 1.64-.38 5-1.07 6.71-.21.52-.82.55-1.17.12A10 10 0 0 1 18.33 4.26c.43.35.4.97-.12 1.17" }],
	["path", { d: "M4.93 4.93 3 3a.7.7 0 0 1 0-1" }]
], YK = [
	["path", { d: "M12 16h.01" }],
	["path", { d: "M12 8v4" }],
	["path", { d: "M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z" }]
], XK = [["path", { d: "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }], ["path", { d: "M8 12h8" }]], ZK = [
	["path", { d: "M10 15V9" }],
	["path", { d: "M14 15V9" }],
	["path", { d: "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }]
], QK = [
	["path", { d: "m15 9-6 6" }],
	["path", { d: "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }],
	["path", { d: "m9 9 6 6" }]
], $K = [["path", { d: "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }]], eq = [["path", { d: "M3 20h4.5a.5.5 0 0 0 .5-.5v-.282a.52.52 0 0 0-.247-.437 8 8 0 1 1 8.494-.001.52.52 0 0 0-.247.438v.282a.5.5 0 0 0 .5.5H21" }]], tq = [
	["path", { d: "M12 3h.01" }],
	["path", { d: "M12 9h.01" }],
	["path", { d: "M15 6h.01" }],
	["path", { d: "M18 3h.01" }],
	["path", { d: "M21 6v13a2 2 0 0 1-2 2H6" }],
	["path", { d: "M3 12h.01" }],
	["path", { d: "M3 18h.01" }],
	["path", { d: "M3 6h.01" }],
	["path", { d: "M6 15h.01" }],
	["path", { d: "M6 3h.01" }],
	["path", { d: "M6 9h.01" }],
	["path", { d: "M9 12h.01" }],
	["path", { d: "M9 6h.01" }]
], nq = [["path", { d: "M14 3h7" }], ["path", { d: "M3 3h5.28a1 1 0 0 1 .948.684l5.544 16.632a1 1 0 0 0 .949.684H21" }]], rq = [
	["path", { d: "M20.341 6.484A10 10 0 0 1 10.266 21.85" }],
	["path", { d: "M3.659 17.516A10 10 0 0 1 13.74 2.152" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["circle", {
		cx: "19",
		cy: "5",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "2"
	}]
], iq = [
	["path", { d: "M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025" }],
	["path", { d: "m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009" }],
	["path", { d: "m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027" }]
], aq = [
	["path", { d: "M12 3v6" }],
	["path", { d: "M16.76 3a2 2 0 0 1 1.8 1.1l2.23 4.479a2 2 0 0 1 .21.891V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.472a2 2 0 0 1 .211-.894L5.45 4.1A2 2 0 0 1 7.24 3z" }],
	["path", { d: "M3.054 9.013h17.893" }]
], oq = [
	["path", { d: "M12 15.343V12l8.71-5" }],
	["path", { d: "m17 22-3-3 3-3" }],
	["path", { d: "M21 15V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4" }],
	["path", { d: "M22 22v-1a2 2 0 0 0-2-2h-6" }],
	["path", { d: "M3.29 7 12 12" }],
	["path", { d: "m7.5 4.27 9 5.15" }]
], sq = [
	["path", { d: "M12 22V12" }],
	["path", { d: "m16 17 2 2 4-4" }],
	["path", { d: "M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753" }],
	["path", { d: "M3.29 7 12 12l8.71-5" }],
	["path", { d: "m7.5 4.27 8.997 5.148" }]
], cq = [
	["path", { d: "M12 22V12" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M21 13V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955" }],
	["path", { d: "M3.29 7 12 12l8.71-5" }],
	["path", { d: "m7.5 4.27 8.997 5.148" }]
], lq = [
	["path", { d: "M12 22v-9" }],
	["path", { d: "M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.66 1.66 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z" }],
	["path", { d: "M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13" }],
	["path", { d: "M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.64 1.64 0 0 0 1.63 0z" }]
], uq = [
	["path", { d: "M12 14.34V12l8.71-5" }],
	["path", { d: "M16.511 21.141a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .599.626z" }],
	["path", { d: "M21 9.114V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l5.087 2.907" }],
	["path", { d: "M3.29 7 12 12" }],
	["path", { d: "m7.5 4.27 9 5.15" }]
], dq = [
	["path", { d: "M12 22V12" }],
	["path", { d: "M16 17h6" }],
	["path", { d: "M19 14v6" }],
	["path", { d: "M21 10.535V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955" }],
	["path", { d: "M3.29 7 12 12l8.71-5" }],
	["path", { d: "m7.5 4.27 8.997 5.148" }]
], fq = [
	["path", { d: "M12 22V12l8.71-5" }],
	["path", { d: "M21 10.342V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2.33-1.332" }],
	["path", { d: "M3.29 7 12 12" }],
	["path", { d: "m7.5 4.27 9 5.15" }],
	["path", { d: "M19 18.5c.5-1 2-1 2-2.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1" }],
	["path", { d: "M19 22h.01" }]
], pq = [
	["path", { d: "M12 22V12" }],
	["path", { d: "M20.27 18.27 22 20" }],
	["path", { d: "M21 10.498V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l.98-.559" }],
	["path", { d: "M3.29 7 12 12l8.71-5" }],
	["path", { d: "m7.5 4.27 8.997 5.148" }],
	["circle", {
		cx: "18.5",
		cy: "16.5",
		r: "2.5"
	}]
], mq = [
	["path", { d: "M12 22V12" }],
	["path", { d: "m16.5 14.5 5 5" }],
	["path", { d: "m16.5 19.5 5-5" }],
	["path", { d: "M21 10.5V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l.13-.074" }],
	["path", { d: "M3.29 7 12 12l8.71-5" }],
	["path", { d: "m7.5 4.27 8.997 5.148" }]
], hq = [
	["path", { d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" }],
	["path", { d: "M12 22V12" }],
	["polyline", { points: "3.29 7 12 12 20.71 7" }],
	["path", { d: "m7.5 4.27 9 5.15" }]
], gq = [
	["path", { d: "M11 7 6 2" }],
	["path", { d: "M18.992 12H2.041" }],
	["path", { d: "M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595" }],
	["path", { d: "m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33" }]
], _q = [
	["path", { d: "M11 10v-.172a2 2 0 0 1 .586-1.414l.828-.828A2 2 0 0 0 13 6.172V3a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3.172a2 2 0 0 0 .586 1.414l.828.828A2 2 0 0 1 7 9.828V10" }],
	["path", { d: "m12 14-.81 3.242a1 1 0 0 1-.97.758H7" }],
	["path", { d: "M13 12h1" }],
	["path", { d: "M18.01 10h.01" }],
	["path", { d: "M18.01 14h.01" }],
	["path", { d: "M22.01 12h.01" }],
	["path", { d: "M22.01 16h.01" }],
	["path", { d: "M22.01 8h.01" }],
	["path", { d: "m4 14-1.845 7.379A.5.5 0 0 0 2.64 22h2.58a1 1 0 0 0 .97-.758L8 14" }],
	["rect", {
		x: "2",
		y: "10",
		width: "11",
		height: "4",
		rx: "1"
	}]
], vq = [
	["rect", {
		width: "16",
		height: "6",
		x: "2",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" }],
	["rect", {
		width: "4",
		height: "6",
		x: "8",
		y: "16",
		rx: "1"
	}]
], yq = [
	["path", { d: "M10 2v2" }],
	["path", { d: "M14 2v4" }],
	["path", { d: "M17 2a1 1 0 0 1 1 1v9H6V3a1 1 0 0 1 1-1z" }],
	["path", { d: "M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h2a1 1 0 0 1 1 1v2.9a2 2 0 1 0 4 0V17a1 1 0 0 1 1-1h2a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1" }]
], bq = [
	["path", { d: "m14.622 17.897-10.68-2.913" }],
	["path", { d: "M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" }],
	["path", { d: "M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" }]
], xq = [
	["path", { d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" }],
	["circle", {
		cx: "13.5",
		cy: "6.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "17.5",
		cy: "10.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "6.5",
		cy: "12.5",
		r: ".5",
		fill: "currentColor"
	}],
	["circle", {
		cx: "8.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}]
], Sq = [
	["path", { d: "M11.25 17.25h1.5L12 18z" }],
	["path", { d: "m15 12 2 2" }],
	["path", { d: "M17.902 6.599a8 8 0 0 0-.5-.5" }],
	["path", { d: "M2 14.5C2 19.47 6.48 22 12 22s10-2.53 10-7.5a10 10 0 0 0-1.3-4.83 4.5 4.5 0 1 0-7.05-5.5 8 8 0 0 0-3.3 0 4.5 4.5 0 1 0-7.04 5.5A10 10 0 0 0 2 14.5" }],
	["path", { d: "M6.099 6.599a8 8 0 0 1 .5-.5" }],
	["path", { d: "m9 12-2 2" }]
], Cq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 15h18" }],
	["path", { d: "m15 8-3 3-3-3" }]
], wq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M14 15h1" }],
	["path", { d: "M19 15h2" }],
	["path", { d: "M3 15h2" }],
	["path", { d: "M9 15h1" }]
], Tq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 15h18" }],
	["path", { d: "m9 10 3-3 3 3" }]
], Eq = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M3 15h18" }]], Dq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "m16 15-3-3 3-3" }]
], Oq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 14v1" }],
	["path", { d: "M9 19v2" }],
	["path", { d: "M9 3v2" }],
	["path", { d: "M9 9v1" }]
], kq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "m14 9 3 3-3 3" }]
], Aq = [
	["path", { d: "M15 10V9" }],
	["path", { d: "M15 15v-1" }],
	["path", { d: "M15 21v-2" }],
	["path", { d: "M15 5V3" }],
	["path", { d: "M9 10V9" }],
	["path", { d: "M9 15v-1" }],
	["path", { d: "M9 21v-2" }],
	["path", { d: "M9 5V3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], jq = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M9 3v18" }]], Mq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M15 3v18" }],
	["path", { d: "m8 9 3 3-3 3" }]
], Nq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M15 14v1" }],
	["path", { d: "M15 19v2" }],
	["path", { d: "M15 3v2" }],
	["path", { d: "M15 9v1" }]
], Pq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M15 3v18" }],
	["path", { d: "m10 15-3-3 3-3" }]
], Fq = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M15 3v18" }]], Iq = [
	["path", { d: "M14 15h1" }],
	["path", { d: "M14 9h1" }],
	["path", { d: "M19 15h2" }],
	["path", { d: "M19 9h2" }],
	["path", { d: "M3 15h2" }],
	["path", { d: "M3 9h2" }],
	["path", { d: "M9 15h1" }],
	["path", { d: "M9 9h1" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], Lq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "m9 16 3-3 3 3" }]
], Rq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M14 9h1" }],
	["path", { d: "M19 9h2" }],
	["path", { d: "M3 9h2" }],
	["path", { d: "M9 9h1" }]
], zq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "m15 14-3 3-3-3" }]
], Bq = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M3 9h18" }]], Vq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "M9 15h12" }]
], Hq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 15h12" }],
	["path", { d: "M15 3v18" }]
], Uq = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M9 21V9" }]
], Wq = [["path", { d: "M5.364 3.848C4 6 3 9.652 3 12.652V19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5c0-2.334-1.816-4.668-2.622-7.002" }], ["path", { d: "M7 3h11.379a2 2 0 0 1 1.789 1.106l.723 1.447A1 1 0 0 1 19.997 7h-8.525a2 2 0 0 1-1.789-1.106L8.79 4.105a2 2 0 1 0-3.579 1.789l2.261 4.522A5 5 0 0 1 8 12.652V21" }]], Gq = [["path", { d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" }]], Kq = [
	["path", { d: "M12.5 11.134 18.196 21" }],
	["path", { d: "M20.425 5.299a10 10 0 0 0-16.941 9.78c.183.563.843.774 1.355.478L20.16 6.711c.512-.296.66-.973.264-1.413" }],
	["path", { d: "M21 21H3" }]
], qq = [["path", { d: "M8 21s-4-3-4-9 4-9 4-9" }], ["path", { d: "M16 3s4 3 4 9-4 9-4 9" }]], Jq = [
	["path", { d: "M12 18h10" }],
	["path", { d: "M13.248 9.998A4.5 4.5 0 0 0 11.75 8.6V8a1 1 0 0 0-7.5 0 4.9 4.9 0 0 0 2.25 9H8" }],
	["path", { d: "m15 14-2 6" }],
	["path", { d: "m19 14 2 6" }],
	["path", { d: "M21 14h-8" }],
	["path", { d: "M8 20v-5.922a2 2 0 0 0-.586-1.414L6.5 11.75" }],
	["path", { d: "M9.205 12.795 8 14" }],
	["circle", {
		cx: "19",
		cy: "6",
		r: "2"
	}]
], Yq = [
	["path", { d: "M11 15h2" }],
	["path", { d: "M12 12v3" }],
	["path", { d: "M12 19v3" }],
	["path", { d: "M15.282 19a1 1 0 0 0 .948-.68l2.37-6.988a7 7 0 1 0-13.2 0l2.37 6.988a1 1 0 0 0 .948.68z" }],
	["path", { d: "M9 9a3 3 0 1 1 6 0" }]
], Xq = [
	["path", { d: "M10 2.015a3 3 0 0 1 .836 3.216" }],
	["path", { d: "M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2" }],
	["path", { d: "M15 2h.01" }],
	["path", { d: "M21 16h.01" }],
	["path", { d: "M22 11.764a3 3 0 0 0-4.246.247" }],
	["path", { d: "M22 7h.01" }],
	["path", { d: "M3.828 15.828 8.13 20.13" }],
	["path", { d: "m5.46 11.462 7.001 7" }],
	["path", { d: "M6 3h.01" }],
	["path", { d: "M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z" }]
], Zq = [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1"
}]], Qq = [
	["circle", {
		cx: "11",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "18",
		cy: "8",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "16",
		r: "2"
	}],
	["path", { d: "M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z" }]
], $q = [
	["rect", {
		width: "14",
		height: "20",
		x: "5",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M15 14h.01" }],
	["path", { d: "M9 6h6" }],
	["path", { d: "M9 10h6" }]
], eJ = [["path", { d: "M13 21h8" }], ["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }]], tJ = [
	["path", { d: "m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982" }],
	["path", { d: "m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353" }],
	["path", { d: "m2 2 20 20" }]
], nJ = [
	["path", { d: "m18 13-.654-4.736a4 4 0 0 0-2.756-3.266l-9.163-2.9a2 2 0 0 0-2.017.493l-.82.819a2 2 0 0 0-.492 2.017l2.9 9.163a4 4 0 0 0 3.266 2.756L13 18" }],
	["path", { d: "M18.648 12.352a1.205 1.205 0 0 1 1.704 0l1.296 1.296a1.205 1.205 0 0 1 0 1.704l-6.296 6.296a1.205 1.205 0 0 1-1.704 0l-1.296-1.296a1.205 1.205 0 0 1 0-1.704z" }],
	["path", { d: "m3 3 6.586 6.586" }],
	["circle", {
		cx: "11",
		cy: "11",
		r: "2"
	}]
], rJ = [["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }]], iJ = [
	["path", { d: "M13 21h8" }],
	["path", { d: "m15 5 4 4" }],
	["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }]
], aJ = [
	["path", { d: "m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982" }],
	["path", { d: "m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353" }],
	["path", { d: "m15 5 4 4" }],
	["path", { d: "m2 2 20 20" }]
], oJ = [
	["path", { d: "M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" }],
	["path", { d: "m8 6 2-2" }],
	["path", { d: "m18 16 2-2" }],
	["path", { d: "m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" }],
	["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }],
	["path", { d: "m15 5 4 4" }]
], sJ = [
	["path", { d: "M10 3H8" }],
	["path", { d: "m15.007 5.008 3.987 3.986" }],
	["path", { d: "M20 15v4" }],
	["path", { d: "M21.174 6.813a2.82 2.82 0 0 0-3.986-3.987L3.842 16.175a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }],
	["path", { d: "M22 17h-4" }],
	["path", { d: "M4 5v4" }],
	["path", { d: "M6 7H2" }],
	["path", { d: "M9 2v2" }]
], cJ = [["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }], ["path", { d: "m15 5 4 4" }]], lJ = [["path", { d: "M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z" }]], uJ = [
	["line", {
		x1: "19",
		x2: "5",
		y1: "5",
		y2: "19"
	}],
	["circle", {
		cx: "6.5",
		cy: "6.5",
		r: "2.5"
	}],
	["circle", {
		cx: "17.5",
		cy: "17.5",
		r: "2.5"
	}]
], dJ = [
	["path", { d: "M5 22h6.072" }],
	["path", { d: "M15 5c8-1 8.328 7.676 5 9.536" }],
	["path", { d: "M15.802 10.308C14.776 9.465 14 8.496 14 7" }],
	["path", { d: "M2 2h.01" }],
	["path", { d: "M2 7h.01" }],
	["path", { d: "M5 4.5h.01" }],
	["path", { d: "M8.127 22A8 8 0 0 1 4 15a3 3 0 0 1 .879-2.121C6.879 10.879 10 10 10 7" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "4"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "5",
		rx: "1"
	}]
], fJ = [
	["path", { d: "M12 8v6" }],
	["path", { d: "m16 21-.59-1.27A32.6 32.6 0 0 0 12 14a32.6 32.6 0 0 0-3.41 5.73L8 21" }],
	["path", { d: "M5 6s3.5 2 7 2 7-2 7-2" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], pJ = [
	["path", { d: "M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17" }],
	["circle", {
		cx: "16",
		cy: "5",
		r: "1",
		fill: "currentColor"
	}],
	["circle", {
		cx: "18.5",
		cy: "17.5",
		r: "3.5"
	}],
	["circle", {
		cx: "5.5",
		cy: "17.5",
		r: "3.5"
	}]
], mJ = [
	["path", { d: "M12 7v5.077" }],
	["path", { d: "m14 18-.097-.679A13.6 13.6 0 0 0 12 12.077a13.6 13.6 0 0 0-1.903 5.244L10 18" }],
	["path", { d: "M6.43 14.678C3.758 15.396 2 16.616 2 18c0 2.21 4.477 4 10 4s10-1.79 10-4c0-1.384-1.758-2.604-4.43-3.322" }],
	["path", { d: "M8 11s1.932-4 4-4 4 4 4 4" }],
	["circle", {
		cx: "12",
		cy: "3",
		r: "1",
		fill: "currentColor"
	}]
], hJ = [
	["path", { d: "m11 21-.578-1.734A26.6 26.6 0 0 0 8 14a26.6 26.6 0 0 0-2.422 5.266L5 21" }],
	["path", { d: "M21 12h-4" }],
	["path", { d: "M21 16h-2" }],
	["path", { d: "M21 20h-4" }],
	["path", { d: "M21 4h-4" }],
	["path", { d: "M21 8h-2" }],
	["path", { d: "M3 13s2.415-5 5-5 5 5 5 5" }],
	["path", { d: "M8 8v6" }],
	["circle", {
		cx: "8",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], gJ = [
	["path", { d: "M14 21v-3.599a2 2 0 0 0-.857-1.64l-1.886-1.314a2 2 0 0 1-.74-2.317L12 8" }],
	["path", { d: "M19 11h-2.173a1 1 0 0 1-.835-.45L14.904 8.9a2 2 0 0 0-1.67-.9H9.597a2 2 0 0 0-1.485.66L6 11" }],
	["path", { d: "M4 19h2.354a2 2 0 0 0 1.725-.988l.58-.988" }],
	["circle", {
		cx: "13",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], _J = [
	["path", { d: "M13 18h-2.959a3 3 0 0 1-2.959-2.507L6 9" }],
	["path", { d: "M17 21v-6a1 1 0 0 0-1-1h-4.153a1 1 0 0 1-.986-.836L10 8" }],
	["circle", {
		cx: "10",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], vJ = [
	["path", { d: "m11 10-4 5" }],
	["path", { d: "M2 15q2.5 2 5 0t5 0 5 0 5 0" }],
	["path", { d: "M2 20q2.5 2 5 0t5 0 5 0 5 0" }],
	["path", { d: "M6 4s.17 4.706 5 6c.978.262 2.092.617 2.745 1C16.315 12.507 17 15 17 15" }],
	["circle", {
		cx: "14.914",
		cy: "6.414",
		r: "1",
		fill: "currentColor"
	}]
], yJ = [
	["path", { d: "m12 21-1.796-5.069a2 2 0 0 0-.693-.937l-1.56-1.16a1 1 0 0 1-.4-.893L8 8" }],
	["path", { d: "m21 21-6-9h-1.392a2 2 0 0 1-1.696-.94l-1.325-2.12A2 2 0 0 0 8.893 8H7.385a2 2 0 0 0-.743.143l-1.436.575a2 2 0 0 0-1.046.962L3 12" }],
	["path", { d: "m3 21 2.035-1.645a2 2 0 0 0 .696-1.122l.384-1.733" }],
	["circle", {
		cx: "9",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], bJ = [
	["path", { d: "m15 21-1.774-4.119a2 2 0 0 0-.694-.85l-2.275-1.584a2 2 0 0 1-.74-2.317L11 8" }],
	["path", { d: "M19 21v-9" }],
	["path", { d: "m4 21 2.429-1.62a2 2 0 0 0 .788-1.031l.442-1.325" }],
	["path", { d: "m5 12 1.16-2.32a2 2 0 0 1 1.046-.962l1.436-.575A2 2 0 0 1 9.385 8h2.379a2 2 0 0 1 1.789 1.106l1.036 2.071a2 2 0 0 0 1.303 1.046L19 13" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], xJ = [
	["path", { d: "m17 21-1.774-4.119a2 2 0 0 0-.694-.85l-2.275-1.584a2 2 0 0 1-.74-2.317L13 8" }],
	["path", { d: "m6 21 2.429-1.62a2 2 0 0 0 .788-1.031l.442-1.325" }],
	["path", { d: "m7 12 1.16-2.32a2 2 0 0 1 1.046-.962l1.436-.575A2 2 0 0 1 11.385 8h2.174a2 2 0 0 1 1.897 1.367l.282.847a2 2 0 0 0 1.003 1.156L18 12" }],
	["circle", {
		cx: "14",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], SJ = [
	["path", { d: "M13.76 17.5a5 5 0 0 0-6.88-6" }],
	["path", { d: "M18 19v-5.78a1 1 0 0 0-1.196-.98L13 13" }],
	["path", { d: "M4.24 14.5a5 5 0 0 0 6.88 6" }],
	["path", { d: "m5 8 2.527-2.527a1 1 0 0 1 1.091-.215l4.802 2a.5.5 0 0 1 .215.753L11.14 11.5" }],
	["circle", {
		cx: "16",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], CJ = [
	["path", { d: "M5 13a5 5 0 0 0 8 6" }],
	["path", { d: "M9 11h4" }],
	["path", { d: "M9 8v6a1 1 0 0 0 1 1h5.256a1 1 0 0 1 .958.713l1.072 3.574a1 1 0 0 0 .958.713H19" }],
	["circle", {
		cx: "9",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], wJ = [
	["path", { d: "M12 8v6" }],
	["path", { d: "m15 21-.578-1.734A26.6 26.6 0 0 0 12 14a26.6 26.6 0 0 0-2.422 5.266L9 21" }],
	["path", { d: "M7 13s2.415-5 5-5 5 5 5 5" }],
	["circle", {
		cx: "12",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], TJ = [
	["path", { d: "m10 21-.578-1.734A26.6 26.6 0 0 0 7 14a26.6 26.6 0 0 0-2.422 5.266L4 21" }],
	["path", { d: "M17 8v6" }],
	["path", { d: "M2 13s2.415-5 5-5 5 5 5 5 2.415-5 5-5 5 5 5 5" }],
	["path", { d: "m20 21-.578-1.734A26.6 26.6 0 0 0 17 14a26.6 26.6 0 0 0-2.422 5.266L14 21" }],
	["path", { d: "M7 8v6" }],
	["circle", {
		cx: "17",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}],
	["circle", {
		cx: "7",
		cy: "4",
		r: "1",
		fill: "currentColor"
	}]
], EJ = [["path", { d: "M12 2v20" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "7"
}]], DJ = [
	["path", { d: "M13 2a9 9 0 0 1 9 9" }],
	["path", { d: "M13 6a5 5 0 0 1 5 5" }],
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]
], OJ = [
	["path", { d: "M14 6h8" }],
	["path", { d: "m18 2 4 4-4 4" }],
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]
], kJ = [
	["path", { d: "M4 12h16" }],
	["path", { d: "M4 8h16" }],
	["path", { d: "M6 20V5a1 1 0 0 1 1-1h5a6 6 0 0 1 0 12H6" }]
], AJ = [
	["path", { d: "M16 2v6h6" }],
	["path", { d: "m22 2-6 6" }],
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]
], jJ = [
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }],
	["path", { d: "M14.396 4.171h7.171" }],
	["path", { d: "M17.343 8.17h4.224" }]
], MJ = [
	["path", { d: "m16 2 6 6" }],
	["path", { d: "m22 2-6 6" }],
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]
], NJ = [
	["path", { d: "M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272" }],
	["path", { d: "M22 2 2 22" }],
	["path", { d: "M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473" }]
], PJ = [
	["path", { d: "m16 8 6-6" }],
	["path", { d: "M22 8V2h-6" }],
	["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]
], FJ = [["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }]], IJ = [
	["line", {
		x1: "9",
		x2: "9",
		y1: "4",
		y2: "20"
	}],
	["path", { d: "M4 7c0-1.7 1.3-3 3-3h13" }],
	["path", { d: "M18 20c-1.7 0-3-1.3-3-3V4" }]
], LJ = [
	["path", { d: "M10 13v4" }],
	["path", { d: "M14 13v4" }],
	["path", { d: "M18 13v4" }],
	["path", { d: "M2 13h20" }],
	["path", { d: "M22 11.5A3.5 3.5 0 0 0 18.5 8a3.52 3.52 0 0 1-3.173-2A7 7 0 0 0 2 9v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2z" }],
	["path", { d: "M6 13v4" }]
], RJ = [
	["path", { d: "m14 13-8.381 8.38a1 1 0 0 1-3.001-3L11 9.999" }],
	["path", { d: "M15.973 4.027A13 13 0 0 0 5.902 2.373c-1.398.342-1.092 2.158.277 2.601a19.9 19.9 0 0 1 5.822 3.024" }],
	["path", { d: "M16.001 11.999a19.9 19.9 0 0 1 3.024 5.824c.444 1.369 2.26 1.676 2.603.278A13 13 0 0 0 20 8.069" }],
	["path", { d: "M18.352 3.352a1.205 1.205 0 0 0-1.704 0l-5.296 5.296a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l5.296-5.296a1.205 1.205 0 0 0 0-1.704z" }]
], zJ = [["path", { d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4" }], ["rect", {
	width: "10",
	height: "7",
	x: "12",
	y: "13",
	rx: "2"
}]], BJ = [
	["path", { d: "M2 10h6V4" }],
	["path", { d: "m2 4 6 6" }],
	["path", { d: "M21 10V7a2 2 0 0 0-2-2h-7" }],
	["path", { d: "M3 14v2a2 2 0 0 0 2 2h3" }],
	["rect", {
		x: "12",
		y: "14",
		width: "10",
		height: "7",
		rx: "1"
	}]
], VJ = [
	["path", { d: "M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" }],
	["path", { d: "M16 10h.01" }],
	["path", { d: "M2 8v1a2 2 0 0 0 2 2h1" }]
], HJ = [
	["path", { d: "M14 3v11" }],
	["path", { d: "M14 9h-3a3 3 0 0 1 0-6h9" }],
	["path", { d: "M18 3v11" }],
	["path", { d: "M22 18H2l4-4" }],
	["path", { d: "m6 22-4-4" }]
], UJ = [
	["path", { d: "M10 3v11" }],
	["path", { d: "M10 9H7a1 1 0 0 1 0-6h8" }],
	["path", { d: "M14 3v11" }],
	["path", { d: "m18 14 4 4H2" }],
	["path", { d: "m22 18-4 4" }]
], WJ = [
	["path", { d: "M13 4v16" }],
	["path", { d: "M17 4v16" }],
	["path", { d: "M19 4H9.5a4.5 4.5 0 0 0 0 9H13" }]
], GJ = [
	["path", { d: "M18 11h-4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h4" }],
	["path", { d: "M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" }],
	["rect", {
		width: "16",
		height: "5",
		x: "4",
		y: "2",
		rx: "1"
	}]
], KJ = [["path", { d: "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7" }], ["path", { d: "m8.5 8.5 7 7" }]], qJ = [
	["path", { d: "M12 17v5" }],
	["path", { d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" }]
], JJ = [["path", { d: "M12 17v5" }], ["path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" }]], YJ = [
	["path", { d: "m12 14-1 1" }],
	["path", { d: "m13.75 18.25-1.25 1.42" }],
	["path", { d: "M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12" }],
	["path", { d: "M18.8 9.3a1 1 0 0 0 2.1 7.7" }],
	["path", { d: "M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z" }]
], XJ = [
	["path", { d: "m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12" }],
	["path", { d: "m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z" }],
	["path", { d: "m2 22 .414-.414" }]
], ZJ = [
	["path", { d: "M16.328 10.672 19.5 7.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5l-3.172 3.172" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M6.594 6.594 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2l-.394-1.794" }]
], QJ = [["path", { d: "M2 22h20" }], ["path", { d: "M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z" }]], $J = [["path", { d: "M2 22h20" }], ["path", { d: "M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38" }]], eY = [
	["path", { d: "M14 8.536V6a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V4a4 4 0 0 1-4 4 4 4 0 0 0-4 4 5 5 0 0 1-8-4 5 5 0 0 1 8 4c0 2 1 3 1 5" }],
	["path", { d: "m18 17-1.085 3.58A2 2 0 0 1 15 22H9.002a2 2 0 0 1-1.913-1.418L6 17" }],
	["path", { d: "M5 17h14" }]
], tY = [["path", { d: "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2" }]], nY = [
	["path", { d: "m10.215 4.56 9.79 5.71a2 2 0 0 1 .003 3.458l-.393.23" }],
	["path", { d: "m16.042 16.042-8.034 4.686A2 2 0 0 1 5 19V5" }],
	["path", { d: "m2 2 20 20" }]
], rY = [["path", { d: "M12.832 8.445a1 1 0 0 0-1.589-.098l-2.075 3.098a1 1 0 0 0 0 1.11l2 3a1 1 0 0 0 1.664 0l2-3a1 1 0 0 0 0-1.11z" }], ["rect", {
	x: "5",
	y: "2",
	width: "14",
	height: "20",
	rx: "2"
}]], iY = [["path", { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }]], aY = [
	["path", { d: "M12.65 7.65a2 2 0 0 1 2.629-1.046l5.51 2.374a2 2 0 0 1 1.046 2.628l-3.957 9.184a2 2 0 0 1-2.628 1.046l-5.51-2.374a2 2 0 0 1-1.046-2.628z" }],
	["path", { d: "M18 7.777V4a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v10a2 2 0 0 0 1.137 1.805" }],
	["path", { d: "m8 4.389-4.364.809a2 2 0 0 0-1.602 2.33l1.822 9.833a2 2 0 0 0 2.331 1.602l2.542-.47" }]
], oY = [
	["path", { d: "M9 2v6" }],
	["path", { d: "M15 2v6" }],
	["path", { d: "M12 17v5" }],
	["path", { d: "M5 8h14" }],
	["path", { d: "M6 11V8h12v3a6 6 0 1 1-12 0" }]
], sY = [
	["path", { d: "M14.832 8.445a1 1 0 0 0-1.589-.098l-2.075 3.098a1 1 0 0 0 0 1.11l2 3a1 1 0 0 0 1.664 0l2-3a1 1 0 0 0 0-1.11z" }],
	["path", { d: "m7.18 20.827-5-11a2 2 0 0 1 .993-2.647L7 5.44" }],
	["rect", {
		x: "7",
		y: "2",
		width: "14",
		height: "20",
		rx: "2"
	}]
], cY = [
	["path", { d: "M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" }],
	["path", { d: "m2 22 3-3" }],
	["path", { d: "M7.5 13.5 10 11" }],
	["path", { d: "M10.5 16.5 13 14" }],
	["path", { d: "m18 3-4 4h6l-4 4" }]
], lY = [["path", { d: "M5 12h14" }], ["path", { d: "M12 5v14" }]], uY = [
	["path", { d: "M12 22v-5" }],
	["path", { d: "M15 8V2" }],
	["path", { d: "M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z" }],
	["path", { d: "M9 8V2" }]
], dY = [
	["path", { d: "M3 2v1c0 1 2 1 2 2S3 6 3 7s2 1 2 2-2 1-2 2 2 1 2 2" }],
	["path", { d: "M18 6h.01" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "M20.83 8.83a4 4 0 0 0-5.66-5.66l-12 12a4 4 0 1 0 5.66 5.66Z" }],
	["path", { d: "M18 11.66V22a4 4 0 0 0 4-4V6" }]
], fY = [
	["path", { d: "M10 4.5V4a2 2 0 0 0-2.41-1.957" }],
	["path", { d: "M13.9 8.4a2 2 0 0 0-1.26-1.295" }],
	["path", { d: "M21.7 16.2A8 8 0 0 0 22 14v-3a2 2 0 1 0-4 0v-1a2 2 0 0 0-3.63-1.158" }],
	["path", { d: "m7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343" }],
	["path", { d: "M6 6v8" }],
	["path", { d: "m2 2 20 20" }]
], pY = [
	["path", { d: "M12 6V2h-1" }],
	["path", { d: "M9 15a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1" }],
	["path", { d: "M9 21V11a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10" }]
], mY = [
	["path", { d: "M22 14a8 8 0 0 1-8 8" }],
	["path", { d: "M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
	["path", { d: "M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1" }],
	["path", { d: "M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10" }],
	["path", { d: "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" }]
], hY = [
	["path", { d: "M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4" }],
	["path", { d: "M10 22 9 8" }],
	["path", { d: "m14 22 1-14" }],
	["path", { d: "M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z" }]
], gY = [["path", { d: "M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z" }], ["path", { d: "m22 22-5.5-5.5" }]], _Y = [["path", { d: "M17 18a2 2 0 0 1-2 2H5a3 3 0 0 0 3-3V8a4 4 0 0 1 8 0" }], ["path", { d: "M6 12h7" }]], vY = [
	["path", { d: "M18.36 6.64A9 9 0 0 1 20.77 15" }],
	["path", { d: "M6.16 6.16a9 9 0 1 0 12.68 12.68" }],
	["path", { d: "M12 2v4" }],
	["path", { d: "m2 2 20 20" }]
], yY = [["path", { d: "M12 2v10" }], ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04" }]], bY = [
	["path", { d: "M2 3h20" }],
	["path", { d: "M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" }],
	["path", { d: "m7 21 5-5 5 5" }]
], xY = [
	["path", { d: "M10 11v1" }],
	["path", { d: "M12 8h8" }],
	["path", { d: "M15 20v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" }],
	["path", { d: "M4 20h16" }],
	["path", { d: "M4 22V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v18" }],
	["path", { d: "M4 8h4" }],
	["path", { d: "M8.635 10.093A2 2 0 0 1 8 8.631V7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-.293.707l-1 1a1 1 0 0 1-1.414 0z" }]
], SY = [
	["path", { d: "M13.5 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v.5" }],
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2" }],
	["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" }]
], CY = [
	["path", { d: "M12.531 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h6.377" }],
	["path", { d: "m16.5 16.5 5 5" }],
	["path", { d: "m16.5 21.5 5-5" }],
	["path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.5" }],
	["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" }]
], wY = [
	["path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" }],
	["rect", {
		x: "6",
		y: "14",
		width: "12",
		height: "8",
		rx: "1"
	}]
], TY = [
	["path", { d: "M5 7 3 5" }],
	["path", { d: "M9 6V3" }],
	["path", { d: "m13 7 2-2" }],
	["circle", {
		cx: "9",
		cy: "13",
		r: "3"
	}],
	["path", { d: "M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17" }],
	["path", { d: "M16 16h2" }]
], EY = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M12 9v11" }],
	["path", { d: "M2 9h13a2 2 0 0 1 2 2v9" }]
], DY = [["path", { d: "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" }]], OY = [["path", { d: "M2.5 16.88a1 1 0 0 1-.32-1.43l9-13.02a1 1 0 0 1 1.64 0l9 13.01a1 1 0 0 1-.32 1.44l-8.51 4.86a2 2 0 0 1-1.98 0Z" }], ["path", { d: "M12 2v20" }]], kY = [
	["rect", {
		width: "5",
		height: "5",
		x: "3",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "5",
		height: "5",
		x: "16",
		y: "3",
		rx: "1"
	}],
	["rect", {
		width: "5",
		height: "5",
		x: "3",
		y: "16",
		rx: "1"
	}],
	["path", { d: "M21 16h-3a2 2 0 0 0-2 2v3" }],
	["path", { d: "M21 21v.01" }],
	["path", { d: "M12 7v3a2 2 0 0 1-2 2H7" }],
	["path", { d: "M3 12h.01" }],
	["path", { d: "M12 3h.01" }],
	["path", { d: "M12 16v.01" }],
	["path", { d: "M16 12h1" }],
	["path", { d: "M21 12v.01" }],
	["path", { d: "M12 21v-1" }]
], AY = [["path", { d: "M12 15c0-2.48 5-2.99 5-6.5a5 4.5 0 0 0-10 0" }], ["path", { d: "M12 20h.01" }]], jY = [["path", { d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }], ["path", { d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }]], MY = [
	["path", { d: "M13 16a3 3 0 0 1 2.24 5" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3" }],
	["path", { d: "M20 8.54V4a2 2 0 1 0-4 0v3" }],
	["path", { d: "M7.612 12.524a3 3 0 1 0-1.6 4.3" }]
], NY = [
	["path", { d: "M19.07 4.93A10 10 0 0 0 6.99 3.34" }],
	["path", { d: "M4 6h.01" }],
	["path", { d: "M2.29 9.62a10 10 0 1 0 19.02-1.27" }],
	["path", { d: "M16.24 7.76a6 6 0 1 0-8.01 8.91" }],
	["path", { d: "M12 18h.01" }],
	["path", { d: "M17.99 11.66a6 6 0 0 1-2.22 5.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}],
	["path", { d: "m13.41 10.59 5.66-5.66" }]
], PY = [
	["path", { d: "M12 12h.01" }],
	["path", { d: "M14 15.464a4 4 0 0 1-4 0l-2.472 4.282a1 1 0 0 0 .465 1.416 10 10 0 0 0 8.014 0 1 1 0 0 0 .465-1.416z" }],
	["path", { d: "M16 12a4 4 0 0 0-2-3.464l2.472-4.282a1 1 0 0 1 1.46-.305 10 10 0 0 1 4.006 6.94A1 1 0 0 1 21 12z" }],
	["path", { d: "M8 12a4 4 0 0 1 2-3.464L7.528 4.254a1 1 0 0 0-1.46-.305 10 10 0 0 0-4.006 6.94A1 1 0 0 0 3 12z" }]
], FY = [
	["path", { d: "M13.414 13.414a2 2 0 1 1-2.828-2.828" }],
	["path", { d: "M16.247 7.761a6 6 0 0 1 1.744 4.572" }],
	["path", { d: "M19.075 4.933a10 10 0 0 1 2.234 10.72" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134" }],
	["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478" }]
], IY = [["path", { d: "M3 12h3.28a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044L13.82 4.771A1 1 0 0 1 14.792 4H21" }]], LY = [
	["path", { d: "M5 16v2" }],
	["path", { d: "M19 16v2" }],
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "8",
		rx: "2"
	}],
	["path", { d: "M18 12h.01" }]
], RY = [
	["path", { d: "M4.9 16.1C1 12.2 1 5.8 4.9 1.9" }],
	["path", { d: "M7.8 4.7a6.14 6.14 0 0 0-.8 7.5" }],
	["circle", {
		cx: "12",
		cy: "9",
		r: "2"
	}],
	["path", { d: "M16.2 4.8c2 2 2.26 5.11.8 7.47" }],
	["path", { d: "M19.1 1.9a9.96 9.96 0 0 1 0 14.1" }],
	["path", { d: "M9.5 18h5" }],
	["path", { d: "m8 22 4-11 4 11" }]
], zY = [
	["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478" }],
	["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134" }],
	["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134" }],
	["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], BY = [
	["path", { d: "M20.34 17.52a10 10 0 1 0-2.82 2.82" }],
	["circle", {
		cx: "19",
		cy: "19",
		r: "2"
	}],
	["path", { d: "m13.41 13.41 4.18 4.18" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], VY = [
	["path", { d: "M22 17a10 10 0 0 0-20 0" }],
	["path", { d: "M6 17a6 6 0 0 1 12 0" }],
	["path", { d: "M10 17a2 2 0 0 1 4 0" }]
], HY = [
	["path", { d: "M13 22H4a2 2 0 0 1 0-4h12" }],
	["path", { d: "M13.236 18a3 3 0 0 0-2.2-5" }],
	["path", { d: "M16 9h.01" }],
	["path", { d: "M16.82 3.94a3 3 0 1 1 3.237 4.868l1.815 2.587a1.5 1.5 0 0 1-1.5 2.1l-2.872-.453a3 3 0 0 0-3.5 3" }],
	["path", { d: "M17 4.988a3 3 0 1 0-5.2 2.052A7 7 0 0 0 4 14.015 4 4 0 0 0 8 18" }]
], UY = [["rect", {
	width: "12",
	height: "20",
	x: "6",
	y: "2",
	rx: "2"
}], ["rect", {
	width: "20",
	height: "12",
	x: "2",
	y: "6",
	rx: "2"
}]], WY = [
	["path", { d: "M12 7v10" }],
	["path", { d: "M14.828 14.829a4 4 0 0 1-5.656 0 4 4 0 0 1 0-5.657 4 4 0 0 1 5.656 0" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }]
], GY = [
	["path", { d: "M15.828 14.829a4 4 0 0 1-5.656 0 4 4 0 0 1 0-5.657 4 4 0 0 1 5.656 0" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M8 12h5" }]
], KY = [
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M8 11h8" }],
	["path", { d: "M8 7h8" }],
	["path", { d: "M9 7a4 4 0 0 1 0 8H8l3 2" }]
], qY = [
	["path", { d: "m12 10 3-3" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M9 11h6" }],
	["path", { d: "M9 15h6" }],
	["path", { d: "m9 7 3 3v7" }]
], JY = [
	["path", { d: "M10 17V9.5a1 1 0 0 1 5 0" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M8 13h5" }],
	["path", { d: "M8 17h7" }]
], YY = [
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M8 11h5a2 2 0 0 0 0-4h-3v10" }],
	["path", { d: "M8 15h5" }]
], XY = [
	["path", { d: "M10 11h4" }],
	["path", { d: "M10 17V7h5" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }],
	["path", { d: "M8 15h5" }]
], ZY = [
	["path", { d: "M13 16H8" }],
	["path", { d: "M14 8H8" }],
	["path", { d: "M16 12H8" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }]
], QY = [
	["path", { d: "M10 7v10a5 5 0 0 0 5-5" }],
	["path", { d: "m14 8-6 3" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }]
], $Y = [
	["path", { d: "M12 17V7" }],
	["path", { d: "M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8" }],
	["path", { d: "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }]
], eX = [["path", { d: "M14 4v16H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" }], ["circle", {
	cx: "14",
	cy: "12",
	r: "8"
}]], tX = [
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		rx: "2"
	}],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M17 12h.01" }],
	["path", { d: "M7 12h.01" }]
], nX = [["path", { d: "M20 6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-1.6-.8l-1.6-2.13a1 1 0 0 0-1.6 0L9.6 17.2A2 2 0 0 1 8 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" }]], rX = [["path", { d: "M15.033 11.44a.65.65 0 0 1 0 1.12l-4.065 2.352a.65.65 0 0 1-.968-.56V9.648a.65.65 0 0 1 .967-.56z" }], ["rect", {
	x: "2",
	y: "5",
	width: "20",
	height: "14",
	rx: "2"
}]], iX = [
	["path", { d: "M12 9v6" }],
	["path", { d: "M9 12h6" }],
	["rect", {
		x: "2",
		y: "5",
		width: "20",
		height: "14",
		rx: "2"
	}]
], aX = [["rect", {
	x: "2",
	y: "5",
	width: "20",
	height: "14",
	rx: "2"
}]], oX = [["rect", {
	width: "14",
	height: "20",
	x: "5",
	y: "2",
	rx: "2"
}]], sX = [
	["rect", {
		width: "14",
		height: "20",
		x: "5",
		y: "2",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M12 15V9" }],
	["path", { d: "m15 12-3 3-3-3" }]
], cX = [
	["path", { d: "M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.79 1.79 0 0 1-.004-1.784L7.196 9.5" }],
	["path", { d: "M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.78 1.78 0 0 0 0-1.775l-1.226-2.12" }],
	["path", { d: "m14 16-3 3 3 3" }],
	["path", { d: "M8.293 13.596 7.196 9.5 3.1 10.598" }],
	["path", { d: "m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.78 1.78 0 0 1 1.546.888l3.943 6.843" }],
	["path", { d: "m13.378 9.633 4.096 1.098 1.097-4.096" }]
], lX = [["path", { d: "m15 14 5-5-5-5" }], ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" }]], uX = [
	["circle", {
		cx: "12",
		cy: "17",
		r: "1"
	}],
	["path", { d: "M21 7v6h-6" }],
	["path", { d: "M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" }]
], dX = [["path", { d: "M21 7v6h-6" }], ["path", { d: "M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" }]], fX = [
	["path", { d: "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
	["path", { d: "M3 3v5h5" }],
	["path", { d: "M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" }],
	["path", { d: "M16 16h5v5" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}]
], pX = [
	["path", { d: "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
	["path", { d: "M3 3v5h5" }],
	["path", { d: "M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" }],
	["path", { d: "M16 16h5v5" }]
], mX = [
	["path", { d: "m21 8-2.26-2.26A9.75 9.75 0 0 0 12 3c-1 0-1.97.16-2.87.47" }],
	["path", { d: "M8 16H3v5" }],
	["path", { d: "M3 12c0-2.49 1-4.74 2.64-6.36" }],
	["path", { d: "m3 16 2.26 2.26A9.75 9.75 0 0 0 12 21c2.49 0 4.74-1 6.36-2.64" }],
	["path", { d: "M21 12c0 1-.16 1.97-.47 2.87" }],
	["path", { d: "M21 3v5h-5" }],
	["path", { d: "M22 22 2 2" }]
], hX = [
	["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
	["path", { d: "M21 3v5h-5" }],
	["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
	["path", { d: "M8 16H3v5" }]
], gX = [
	["path", { d: "M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" }],
	["path", { d: "M5 10h14" }],
	["path", { d: "M15 7v6" }]
], _X = [
	["path", { d: "M17 3v10" }],
	["path", { d: "m12.67 5.5 8.66 5" }],
	["path", { d: "m12.67 10.5 8.66-5" }],
	["path", { d: "M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2z" }]
], vX = [
	["path", { d: "M4 7V4h16v3" }],
	["path", { d: "M5 20h6" }],
	["path", { d: "M13 4 8 20" }],
	["path", { d: "m15 15 5 5" }],
	["path", { d: "m20 15-5 5" }]
], yX = [
	["path", { d: "m17 2 4 4-4 4" }],
	["path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }],
	["path", { d: "m7 22-4-4 4-4" }],
	["path", { d: "M21 13v1a4 4 0 0 1-4 4H3" }],
	["path", { d: "M11 10h1v4" }]
], bX = [
	["path", { d: "m2 9 3-3 3 3" }],
	["path", { d: "M13 18H7a2 2 0 0 1-2-2V6" }],
	["path", { d: "m22 15-3 3-3-3" }],
	["path", { d: "M11 6h6a2 2 0 0 1 2 2v10" }]
], xX = [
	["path", { d: "M11.656 6H21l-4-4" }],
	["path", { d: "M17.898 17.898A4 4 0 0 1 17 18H3l4-4" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 13v1a4 4 0 0 1-.171 1.159" }],
	["path", { d: "m21 6-4 4" }],
	["path", { d: "M3 11v-1a4 4 0 0 1 3.102-3.898" }],
	["path", { d: "m7 22-4-4" }]
], SX = [
	["path", { d: "m17 2 4 4-4 4" }],
	["path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }],
	["path", { d: "m7 22-4-4 4-4" }],
	["path", { d: "M21 13v1a4 4 0 0 1-4 4H3" }]
], CX = [
	["path", { d: "M14 14a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" }],
	["path", { d: "M14 4a1 1 0 0 1 1-1" }],
	["path", { d: "M15 10a1 1 0 0 1-1-1" }],
	["path", { d: "M19 14a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" }],
	["path", { d: "M21 4a1 1 0 0 0-1-1" }],
	["path", { d: "M21 9a1 1 0 0 1-1 1" }],
	["path", { d: "m3 7 3 3 3-3" }],
	["path", { d: "M6 10V5a2 2 0 0 1 2-2h2" }],
	["rect", {
		x: "3",
		y: "14",
		width: "7",
		height: "7",
		rx: "1"
	}]
], wX = [
	["path", { d: "M14 4a1 1 0 0 1 1-1" }],
	["path", { d: "M15 10a1 1 0 0 1-1-1" }],
	["path", { d: "M21 4a1 1 0 0 0-1-1" }],
	["path", { d: "M21 9a1 1 0 0 1-1 1" }],
	["path", { d: "m3 7 3 3 3-3" }],
	["path", { d: "M6 10V5a2 2 0 0 1 2-2h2" }],
	["rect", {
		x: "3",
		y: "14",
		width: "7",
		height: "7",
		rx: "1"
	}]
], TX = [
	["path", { d: "m12 17-5-5 5-5" }],
	["path", { d: "M22 18v-2a4 4 0 0 0-4-4H7" }],
	["path", { d: "m7 17-5-5 5-5" }]
], EX = [["path", { d: "M20 18v-2a4 4 0 0 0-4-4H4" }], ["path", { d: "m9 17-5-5 5-5" }]], DX = [["path", { d: "M12 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 12 18z" }], ["path", { d: "M22 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 22 18z" }]], OX = [
	["path", { d: "M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22" }],
	["path", { d: "m12 18 2.57-3.5" }],
	["path", { d: "M6.243 9.016a7 7 0 0 1 11.507-.009" }],
	["path", { d: "M9.35 14.53 12 11.22" }],
	["path", { d: "M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z" }]
], kX = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M12 5V3" }],
	["path", { d: "M12 9v3" }],
	["path", { d: "M2.077 18.449A2 2 0 0 0 4 21h16a2 2 0 0 0 1.924-2.55l-4-14A2 2 0 0 0 16 3H8a2 2 0 0 0-1.924 1.45z" }]
], AX = [
	["path", { d: "M12 21 7.5 8.322" }],
	["path", { d: "m14 7 1.75-3.767a.5.5 0 0 1 .662-.172L20 5.005" }],
	["path", { d: "m20 8.998-3.588 1.944a.5.5 0 0 1-.662-.172L14 7H8" }],
	["path", { d: "M3.486 21h10" }],
	["path", { d: "M5 21V8.732" }],
	["circle", {
		cx: "6",
		cy: "7",
		r: "2"
	}]
], jX = [
	["path", { d: "M11 17h2" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M17 12a5 5 0 0 0-10 0" }],
	["path", { d: "M19 2v2.8" }],
	["path", { d: "M2 5h2.8" }],
	["path", { d: "M22 5h-2.8" }],
	["path", { d: "M5 2v2.8" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], MX = [
	["path", { d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" }],
	["path", { d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09" }],
	["path", { d: "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z" }],
	["path", { d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" }]
], NX = [
	["path", { d: "m15 13 3.708 7.416" }],
	["path", { d: "M3 19a15 15 0 0 0 18 0" }],
	["path", { d: "m3 2 3.21 9.633A2 2 0 0 0 8.109 13H18" }],
	["path", { d: "m9 13-3.708 7.416" }]
], PX = [
	["path", { d: "M17 10h-1a4 4 0 1 1 4-4v.534" }],
	["path", { d: "M17 6h1a4 4 0 0 1 1.42 7.74l-2.29.87a6 6 0 0 1-5.339-10.68l2.069-1.31" }],
	["path", { d: "M4.5 17c2.8-.5 4.4 0 5.5.8s1.8 2.2 2.3 3.7c-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2" }],
	["path", { d: "M9.77 12C4 15 2 22 2 22" }],
	["circle", {
		cx: "17",
		cy: "8",
		r: "2"
	}]
], FX = [
	["path", { d: "M6 19V5" }],
	["path", { d: "M10 19V6.8" }],
	["path", { d: "M14 19v-7.8" }],
	["path", { d: "M18 5v4" }],
	["path", { d: "M18 19v-6" }],
	["path", { d: "M22 19V9" }],
	["path", { d: "M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65" }]
], IX = [
	["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
	["path", { d: "M3 3v5h5" }],
	["path", { d: "M12 7v5l4 2" }]
], LX = [
	["path", { d: "m15.194 13.707 3.814 1.86-1.86 3.814" }],
	["path", { d: "M16.472 7.528A5 10 0 1 0 13 21.798" }],
	["path", { d: "M21.798 11A10 5 0 1 0 19 15.57" }]
], RX = [
	["path", { d: "M12 7v6" }],
	["path", { d: "M12 9h2" }],
	["path", { d: "M3 12a9 9 0 1 0 9-9 9.74 9.74 0 0 0-6.74 2.74L3 8" }],
	["path", { d: "M3 3v5h5" }],
	["circle", {
		cx: "12",
		cy: "15",
		r: "2"
	}]
], zX = [
	["path", { d: "M20 9V7a2 2 0 0 0-2-2h-6" }],
	["path", { d: "m15 2-3 3 3 3" }],
	["path", { d: "M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" }]
], BX = [["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }], ["path", { d: "M3 3v5h5" }]], VX = [
	["path", { d: "M12 7v5l4 2" }],
	["path", { d: "M16 8h5V3" }],
	["path", { d: "m21 8-2.3-2.3A9.7 9.7 0 0 0 12 3a9 9 0 1 0 9 9" }]
], HX = [
	["path", { d: "M12 3a9.75 9.75 0 0 1 6.74 2.74" }],
	["path", { d: "M18.74 5.74 21 8" }],
	["path", { d: "M21 8V3" }],
	["path", { d: "M7.5 19.794c-6-3.464-6-12.124 0-15.588" }],
	["path", { d: "M7.5 4.206A9 9 0 0 1 12 3" }],
	["path", { d: "M12 7v5l4 2" }],
	["path", { d: "M14 20.775A9 9 0 0 1 12 21" }],
	["path", { d: "M19 17.656a9 9 0 0 1-1.5 1.456" }],
	["path", { d: "M21 12a9 9 0 0 1-.228 2" }],
	["path", { d: "M21 8h-5" }]
], UX = [
	["path", { d: "M12 5H6a2 2 0 0 0-2 2v3" }],
	["path", { d: "m9 8 3-3-3-3" }],
	["path", { d: "M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" }]
], WX = [["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }], ["path", { d: "M21 3v5h-5" }]], GX = [
	["path", { d: "m18 22 3-3-3-3" }],
	["path", { d: "M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H21" }],
	["circle", {
		cx: "6",
		cy: "5",
		r: "3"
	}]
], KX = [
	["circle", {
		cx: "6",
		cy: "19",
		r: "3"
	}],
	["path", { d: "M9 19h8.5c.4 0 .9-.1 1.3-.2" }],
	["path", { d: "M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 15.3a3.5 3.5 0 0 0-3.3-3.3" }],
	["path", { d: "M15 5h-4.3" }],
	["circle", {
		cx: "18",
		cy: "5",
		r: "3"
	}]
], qX = [
	["path", { d: "M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15" }],
	["circle", {
		cx: "18",
		cy: "19",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "5",
		r: "3"
	}]
], JX = [
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "14",
		rx: "2"
	}],
	["path", { d: "M6.01 18H6" }],
	["path", { d: "M10.01 18H10" }],
	["path", { d: "M15 10v4" }],
	["path", { d: "M17.84 7.17a4 4 0 0 0-5.66 0" }],
	["path", { d: "M20.66 4.34a8 8 0 0 0-11.31 0" }]
], YX = [
	["path", { d: "M12 22v-6" }],
	["path", { d: "M18.464 21H19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h.535" }],
	["path", { d: "M21 12H3" }],
	["path", { d: "M9 19h6" }]
], XX = [
	["path", { d: "M12 2v6" }],
	["path", { d: "M18.464 3H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h.535" }],
	["path", { d: "M21 12H3" }],
	["path", { d: "M9 5h6" }]
], ZX = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M3 12h18" }]], QX = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M21 9H3" }],
	["path", { d: "M21 15H3" }]
], $X = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M21 7.5H3" }],
	["path", { d: "M21 12H3" }],
	["path", { d: "M21 16.5H3" }]
], eZ = [
	["path", { d: "M4 11a9 9 0 0 1 9 9" }],
	["path", { d: "M4 4a16 16 0 0 1 16 16" }],
	["circle", {
		cx: "5",
		cy: "19",
		r: "1"
	}]
], tZ = [
	["path", { d: "M15.34 2.138A15 15 0 0 0 2.138 15.34c-.357 2.94.004 4.919.805 5.717.798.8 2.778 1.162 5.718.805A15 15 0 0 0 21.862 8.661c.357-2.94-.004-4.92-.805-5.718-.798-.8-2.778-1.162-5.717-.805" }],
	["path", { d: "m10 10 4 4" }],
	["path", { d: "m13 7 4 4" }],
	["path", { d: "M17 7 7 17" }],
	["path", { d: "m7 13 4 4" }]
], nZ = [
	["path", { d: "M10 15v-3" }],
	["path", { d: "M14 15v-3" }],
	["path", { d: "M18 15v-3" }],
	["path", { d: "M2 8V4" }],
	["path", { d: "M22 6H2" }],
	["path", { d: "M22 8V4" }],
	["path", { d: "M6 15v-3" }],
	["rect", {
		x: "2",
		y: "12",
		width: "20",
		height: "8",
		rx: "2"
	}]
], rZ = [
	["path", { d: "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" }],
	["path", { d: "m14.5 12.5 2-2" }],
	["path", { d: "m11.5 9.5 2-2" }],
	["path", { d: "m8.5 6.5 2-2" }],
	["path", { d: "m17.5 15.5 2-2" }]
], iZ = [["path", { d: "M4 16h6" }], ["path", { d: "M7 20V5a1 1 0 0 1 1-1h6a4 4 0 0 1 0 8H4" }]], aZ = [
	["path", { d: "M10 2v15" }],
	["path", { d: "M7 22a4 4 0 0 1-4-4 1 1 0 0 1 1-1h16a1 1 0 0 1 1 1 4 4 0 0 1-4 4z" }],
	["path", { d: "M9.159 2.46a1 1 0 0 1 1.521-.193l9.977 8.98A1 1 0 0 1 20 13H4a1 1 0 0 1-.824-1.567z" }]
], oZ = [
	["path", { d: "M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4" }],
	["path", { d: "M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z" }],
	["path", { d: "M7 21h10" }],
	["path", { d: "M9.85 6.907A3.5 3.5 0 0 0 5.05 12" }]
], sZ = [
	["path", { d: "m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777" }],
	["path", { d: "M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25" }],
	["path", { d: "M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9" }],
	["path", { d: "m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2" }],
	["rect", {
		width: "20",
		height: "4",
		x: "2",
		y: "11",
		rx: "1"
	}]
], cZ = [
	["path", { d: "M18 12a6 6 0 0 0-6-6" }],
	["path", { d: "M2.824 10.459a8 8 0 0 0 10.717 10.717c.558-.276.623-1.012.183-1.452l-9.448-9.448c-.44-.44-1.176-.375-1.452.183" }],
	["path", { d: "M22 12A10 10 0 0 0 12 2" }],
	["path", { d: "m9 15 4-4" }]
], lZ = [
	["path", { d: "m13.5 6.5-3.148-3.148a1.205 1.205 0 0 0-1.704 0L6.352 5.648a1.205 1.205 0 0 0 0 1.704L9.5 10.5" }],
	["path", { d: "M16.5 7.5 19 5" }],
	["path", { d: "m17.5 10.5 3.148 3.148a1.205 1.205 0 0 1 0 1.704l-2.296 2.296a1.205 1.205 0 0 1-1.704 0L13.5 14.5" }],
	["path", { d: "M9 21a6 6 0 0 0-6-6" }],
	["path", { d: "M9.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l4.296-4.296a1.205 1.205 0 0 0 0-1.704l-2.296-2.296a1.205 1.205 0 0 0-1.704 0z" }]
], uZ = [
	["path", { d: "M10 2.977v13.19a2 2 0 0 1-1.23 1.846L4 19.999" }],
	["path", { d: "M14 4v9.523a1 1 0 0 0 1.371.928L19 13" }],
	["path", { d: "m19 18-5 2" }],
	["path", { d: "M19 8 4 14" }]
], dZ = [
	["path", { d: "M10 2v3a1 1 0 0 0 1 1h5" }],
	["path", { d: "M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6" }],
	["path", { d: "M18 22H4a2 2 0 0 1-2-2V6" }],
	["path", { d: "M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z" }]
], fZ = [
	["path", { d: "M12.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4v4.35" }],
	["path", { d: "m16 19 2 2 4-4" }],
	["path", { d: "M17 15.13V14a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" }],
	["path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }]
], pZ = [
	["path", { d: "M13 13H8a1 1 0 0 0-1 1v7" }],
	["path", { d: "M14 8h1" }],
	["path", { d: "M17 21v-4" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20.41 20.41A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41" }],
	["path", { d: "M9 3h6.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V15" }]
], mZ = [
	["path", { d: "M13.33 13H8a1 1 0 0 0-1 1v7" }],
	["path", { d: "M14.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004z" }],
	["path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }],
	["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4v.3" }]
], hZ = [
	["path", { d: "M12.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V12" }],
	["path", { d: "M16 13H8a1 1 0 0 0-1 1v7" }],
	["path", { d: "M19 22v-6" }],
	["path", { d: "M22 19h-6" }],
	["path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }]
], gZ = [
	["path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }],
	["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" }],
	["path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }]
], _Z = [
	["path", { d: "M5 7v11a1 1 0 0 0 1 1h11" }],
	["path", { d: "M5.293 18.707 11 13" }],
	["circle", {
		cx: "19",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "5",
		r: "2"
	}]
], vZ = [
	["path", { d: "M12 3v18" }],
	["path", { d: "m19 8 3 8a5 5 0 0 1-6 0zV7" }],
	["path", { d: "M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" }],
	["path", { d: "m5 8 3 8a5 5 0 0 1-6 0zV7" }],
	["path", { d: "M7 21h10" }]
], yZ = [
	["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
	["path", { d: "M14 15H9v-5" }],
	["path", { d: "M16 3h5v5" }],
	["path", { d: "M21 3 9 15" }]
], bZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M8 7v10" }],
	["path", { d: "M12 7v10" }],
	["path", { d: "M17 7v10" }]
], xZ = [
	["path", { d: "M12 12v5.5" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M7.264 9.252 12 12l4.737-2.748" }],
	["path", { d: "M7.995 8.514A2 2 0 0 0 7 10.244v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 17 13.76v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z" }]
], SZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["path", { d: "M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0" }]
], CZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M8 14s1.5 2 4 2 4-2 4-2" }],
	["path", { d: "M9 9h.01" }],
	["path", { d: "M15 9h.01" }]
], wZ = [
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 4.172 4.306l-3.447 3.62a1 1 0 0 1-1.449 0z" }]
], TZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M7 12h10" }]
], EZ = [
	["path", { d: "M17 12v4a1 1 0 0 1-1 1h-4" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M17 8V7" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M7 17h.01" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["rect", {
		x: "7",
		y: "7",
		width: "5",
		height: "5",
		rx: "1"
	}]
], DZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["path", { d: "m16 16-1.9-1.9" }]
], OZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["rect", {
		width: "8",
		height: "8",
		x: "8",
		y: "8",
		rx: "1"
	}]
], kZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M7 8h8" }],
	["path", { d: "M7 12h10" }],
	["path", { d: "M7 16h6" }]
], AZ = [
	["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
	["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
	["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }]
], jZ = [
	["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "M18 4.933V21" }],
	["path", { d: "m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6" }],
	["path", { d: "m6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11" }],
	["path", { d: "M6 4.933V21" }],
	["circle", {
		cx: "12",
		cy: "9",
		r: "2"
	}]
], MZ = [
	["circle", {
		cx: "6",
		cy: "6",
		r: "3"
	}],
	["path", { d: "M8.12 8.12 12 12" }],
	["path", { d: "M20 4 8.12 15.88" }],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3"
	}],
	["path", { d: "M14.8 14.8 20 20" }]
], NZ = [
	["path", { d: "M5.42 9.42 8 12" }],
	["circle", {
		cx: "4",
		cy: "8",
		r: "2"
	}],
	["path", { d: "m14 6-8.58 8.58" }],
	["circle", {
		cx: "4",
		cy: "16",
		r: "2"
	}],
	["path", { d: "M10.8 14.8 14 18" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M22 12h-2" }]
], PZ = [
	["path", { d: "M21 4h-3.5l2 11.05" }],
	["path", { d: "M6.95 17h5.142c.523 0 .95-.406 1.063-.916a6.5 6.5 0 0 1 5.345-5.009" }],
	["circle", {
		cx: "19.5",
		cy: "17.5",
		r: "2.5"
	}],
	["circle", {
		cx: "4.5",
		cy: "17.5",
		r: "2.5"
	}]
], FZ = [["path", { d: "M19 5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-5.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 20H5a2 2 0 0 1-2-2V5.286c0-.394.11-.785.36-1.09a6 6 0 0 1 9.168-.133C12.996 4.6 13.637 5 14.35 5z" }], ["path", { d: "M21 12h-7.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 12H3" }]], IZ = [
	["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3" }],
	["path", { d: "M8 21h8" }],
	["path", { d: "M12 17v4" }],
	["path", { d: "m22 3-5 5" }],
	["path", { d: "m17 3 5 5" }]
], LZ = [
	["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3" }],
	["path", { d: "M8 21h8" }],
	["path", { d: "M12 17v4" }],
	["path", { d: "m17 8 5-5" }],
	["path", { d: "M17 3h5v5" }]
], RZ = [
	["path", { d: "M10 9v10" }],
	["path", { d: "M14 13v2" }],
	["path", { d: "M16.5 10.5 5.706 21.294A2.4 2.4 0 0 1 4.002 22H2.5a.5.5 0 0 1-.5-.5v-1.502a2.4 2.4 0 0 1 .706-1.704L13.5 7.5" }],
	["path", { d: "M20.819 11.575a6 6 0 0 0 .969-5.162.6.6 0 0 0-.981-.219l-.455.454a1.2 1.2 0 0 1-1.704 0l-1.296-1.296a1.2 1.2 0 0 1 0-1.704l.454-.453a.595.595 0 0 0-.219-.98 6 6 0 0 0-5.162.967 2 2 0 0 0-.222 3.019l5.596 5.597a2 2 0 0 0 3.02-.222" }],
	["path", { d: "M6 13v8" }]
], zZ = [["path", { d: "M17 7h2.75a1 1 0 0 0 .874-.515l1.25-2.253a1 1 0 0 0-.168-1.194l-.75-.747a1 1 0 0 0-1.041-.233l-2.4 1.318A1 1 0 0 0 17 4.25zl-5 5" }], ["path", { d: "M9.648 11.351a1.2 1.2 0 0 1 1.703 0l1.295 1.297a1.2 1.2 0 0 1 0 1.704l-.312.312c-.264.264-.605.43-.94.595a2.5 2.5 0 0 0-1.135 1.136c-.166.335-.332.677-.597.94L5.623 21.38a2.1 2.1 0 0 1-3.462-2.312 2.1 2.1 0 0 1 .46-.688l4.04-4.042c.264-.265.607-.432.943-.597a2.5 2.5 0 0 0 1.136-1.137c.166-.337.333-.68.598-.945z" }]], BZ = [
	["path", { d: "M15 12h-5" }],
	["path", { d: "M15 8h-5" }],
	["path", { d: "M19 17V5a2 2 0 0 0-2-2H4" }],
	["path", { d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" }]
], VZ = [["path", { d: "M19 17V5a2 2 0 0 0-2-2H4" }], ["path", { d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" }]], HZ = [
	["path", { d: "m8 11 2 2 4-4" }],
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["path", { d: "m21 21-4.3-4.3" }]
], UZ = [
	["path", { d: "m13 13.5 2-2.5-2-2.5" }],
	["path", { d: "m21 21-4.3-4.3" }],
	["path", { d: "M9 8.5 7 11l2 2.5" }],
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}]
], WZ = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["path", { d: "m21 21-4.3-4.3" }],
	["path", { d: "M11 7v4" }],
	["path", { d: "M11 15h.01" }]
], GZ = [
	["path", { d: "M14 3h2" }],
	["path", { d: "M15 2v2" }],
	["path", { d: "M18.419 14A8 8 0 1 1 10 3.062" }],
	["path", { d: "M19 6v4" }],
	["path", { d: "m21 21-4.34-4.34" }],
	["path", { d: "M21 8h-4" }]
], KZ = [
	["path", { d: "m13.5 8.5-5 5" }],
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["path", { d: "m21 21-4.3-4.3" }]
], qZ = [
	["path", { d: "m13.5 8.5-5 5" }],
	["path", { d: "m8.5 8.5 5 5" }],
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["path", { d: "m21 21-4.3-4.3" }]
], JZ = [["path", { d: "m21 21-4.34-4.34" }], ["circle", {
	cx: "11",
	cy: "11",
	r: "8"
}]], YZ = [["path", { d: "M16 5a4 3 0 0 0-8 0c0 4 8 3 8 7a4 3 0 0 1-8 0" }], ["path", { d: "M8 19a4 3 0 0 0 8 0c0-4-8-3-8-7a4 3 0 0 1 8 0" }]], XZ = [["path", { d: "M22 12H6" }], ["path", { d: "M3.1 5.43a1 1 0 0 1 1.28-1.35l17 7a1 1 0 0 1 0 1.84l-17 7a1 1 0 0 1-1.28-1.35l2.5-5.28a3 3 0 0 0 0-2.58z" }]], ZZ = [
	["rect", {
		x: "14",
		y: "14",
		width: "8",
		height: "8",
		rx: "2"
	}],
	["rect", {
		x: "2",
		y: "2",
		width: "8",
		height: "8",
		rx: "2"
	}],
	["path", { d: "M7 14v1a2 2 0 0 0 2 2h1" }],
	["path", { d: "M14 7h1a2 2 0 0 1 2 2v1" }]
], QZ = [["path", { d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z" }], ["path", { d: "M20.7 3.3 9.34 14.66" }]], $Z = [
	["path", { d: "m16 16-4 4-4-4" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "m8 8 4-4 4 4" }]
], eQ = [
	["path", { d: "M12 3v18" }],
	["path", { d: "m16 16 4-4-4-4" }],
	["path", { d: "m8 8-4 4 4 4" }]
], tQ = [
	["path", { d: "m10.852 14.772-.383.923" }],
	["path", { d: "M13.148 14.772a3 3 0 1 0-2.296-5.544l-.383-.923" }],
	["path", { d: "m13.148 9.228.383-.923" }],
	["path", { d: "m13.53 15.696-.382-.924a3 3 0 1 1-2.296-5.544" }],
	["path", { d: "m14.772 10.852.923-.383" }],
	["path", { d: "m14.772 13.148.923.383" }],
	["path", { d: "M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5" }],
	["path", { d: "M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "M6 6h.01" }],
	["path", { d: "m9.228 10.852-.923-.383" }],
	["path", { d: "m9.228 13.148-.923.383" }]
], nQ = [
	["path", { d: "M10 16V8" }],
	["path", { d: "M14 16V8" }],
	["path", { d: "M18 16V8" }],
	["path", { d: "M6 12h.01" }],
	["path", { d: "M6 16h.01" }],
	["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2"
	}]
], rQ = [
	["path", { d: "M7 2h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5" }],
	["path", { d: "M10 10 2.5 2.5C2 2 2 2.5 2 5v3a2 2 0 0 0 2 2z" }],
	["path", { d: "M22 17v-1a2 2 0 0 0-2-2h-1" }],
	["path", { d: "M4 14a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16.5l1-.5.5.5-8-8z" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "m2 2 20 20" }]
], iQ = [
	["path", { d: "M12.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2" }],
	["path", { d: "M16 12h6" }],
	["path", { d: "M19 9v6" }],
	["path", { d: "M22 18v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h8.5" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "M6 6h.01" }]
], aQ = [
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "2",
		rx: "2",
		ry: "2"
	}],
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "14",
		rx: "2",
		ry: "2"
	}],
	["line", {
		x1: "6",
		x2: "6.01",
		y1: "6",
		y2: "6"
	}],
	["line", {
		x1: "6",
		x2: "6.01",
		y1: "18",
		y2: "18"
	}]
], oQ = [
	["path", { d: "M14 17H5" }],
	["path", { d: "M19 7h-9" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "3"
	}],
	["circle", {
		cx: "7",
		cy: "7",
		r: "3"
	}]
], sQ = [["path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }], ["circle", {
	cx: "12",
	cy: "12",
	r: "3"
}]], cQ = [
	["path", { d: "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" }],
	["rect", {
		x: "3",
		y: "14",
		width: "7",
		height: "7",
		rx: "1"
	}],
	["circle", {
		cx: "17.5",
		cy: "17.5",
		r: "3.5"
	}]
], lQ = [
	["path", { d: "M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" }],
	["path", { d: "M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2" }],
	["path", { d: "M6 6h.01" }],
	["path", { d: "M6 18h.01" }],
	["path", { d: "m13 6-4 6h6l-4 6" }]
], uQ = [
	["circle", {
		cx: "18",
		cy: "5",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "12",
		r: "3"
	}],
	["circle", {
		cx: "18",
		cy: "19",
		r: "3"
	}],
	["line", {
		x1: "8.59",
		x2: "15.42",
		y1: "13.51",
		y2: "17.49"
	}],
	["line", {
		x1: "15.41",
		x2: "8.59",
		y1: "6.51",
		y2: "10.49"
	}]
], dQ = [
	["path", { d: "M12 2v13" }],
	["path", { d: "m16 6-4-4-4 4" }],
	["path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" }]
], fQ = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["line", {
		x1: "3",
		x2: "21",
		y1: "9",
		y2: "9"
	}],
	["line", {
		x1: "3",
		x2: "21",
		y1: "15",
		y2: "15"
	}],
	["line", {
		x1: "9",
		x2: "9",
		y1: "9",
		y2: "21"
	}],
	["line", {
		x1: "15",
		x2: "15",
		y1: "9",
		y2: "21"
	}]
], pQ = [["path", { d: "M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44" }]], mQ = [
	["path", { d: "M12 12V9a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" }],
	["path", { d: "M16 20v-3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3" }],
	["path", { d: "M20 22V2" }],
	["path", { d: "M4 12h16" }],
	["path", { d: "M4 20h16" }],
	["path", { d: "M4 2v20" }],
	["path", { d: "M4 4h16" }]
], hQ = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "m4.243 5.21 14.39 12.472" }]], gQ = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "m9 12 2 2 4-4" }]], _Q = [
	["path", { d: "M11 22c-3.806-1.45-7-3.966-7-9V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v4" }],
	["path", { d: "M14.923 16.547 14 16.164" }],
	["path", { d: "m14.923 18.843-.923.383" }],
	["path", { d: "M16.547 14.923 16.164 14" }],
	["path", { d: "m16.547 20.467-.383.924" }],
	["path", { d: "m18.843 14.923.383-.923" }],
	["path", { d: "m19.225 21.391-.382-.924" }],
	["path", { d: "m20.467 16.547.923-.383" }],
	["path", { d: "m20.467 18.843.923.383" }],
	["circle", {
		cx: "17.695",
		cy: "17.695",
		r: "3"
	}]
], vQ = [
	["path", { d: "m10.929 14.467-.383.924" }],
	["path", { d: "M10.929 8.923 10.546 8" }],
	["path", { d: "M13.225 8.923 13.608 8" }],
	["path", { d: "m13.607 15.391-.382-.924" }],
	["path", { d: "m14.849 10.547.923-.383" }],
	["path", { d: "m14.849 12.843.923.383" }],
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "m9.305 10.547-.923-.383" }],
	["path", { d: "m9.305 12.843-.923.383" }],
	["circle", {
		cx: "12.077",
		cy: "11.695",
		r: "3"
	}]
], yQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "M8 12h.01" }],
	["path", { d: "M12 12h.01" }],
	["path", { d: "M16 12h.01" }]
], bQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "M12 8v4" }],
	["path", { d: "M12 16h.01" }]
], xQ = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "M12 22V2" }]], SQ = [
	["path", { d: "M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832l3-2a1 1 0 0 1 1.11 0l3 2A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z" }],
	["path", { d: "M18 22v-3" }],
	["path", { d: "M20 10.418V6a1 1 0 0 0-1-1c-2 0-4.49-1.19-6.24-2.72a1.17 1.17 0 0 0-1.52 0C9.5 3.8 7 5 5 5a1 1 0 0 0-1 1v7c0 4.602 2.67 7.1 6.037 8.603" }]
], CQ = [
	["path", { d: "M12 13v3" }],
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "2"
	}]
], wQ = [
	["path", { d: "M20 9.807V6a1 1 0 0 0-1-1c-2 0-4.49-1.19-6.24-2.72a1.17 1.17 0 0 0-1.52 0C9.5 3.8 7 5 5 5a1 1 0 0 0-1 1v7c0 3.88 2.107 6.254 5 7.796" }],
	["path", { d: "M19 17v-2a2 2 0 0 0-4 0v2" }],
	["rect", {
		x: "13",
		y: "17",
		width: "8",
		height: "5",
		rx: "1"
	}]
], TQ = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "M9 12h6" }]], EQ = [
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71" }],
	["path", { d: "M9.309 3.652A12.3 12.3 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a10 10 0 0 1-.08 1.264" }]
], DQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "M9 12h6" }],
	["path", { d: "M12 9v6" }]
], OQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
	["path", { d: "M12 17h.01" }]
], kQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "M6.376 18.91a6 6 0 0 1 11.249.003" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "4"
	}]
], AQ = [
	["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
	["path", { d: "m14.5 9.5-5 5" }],
	["path", { d: "m9.5 9.5 5 5" }]
], jQ = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]], MQ = [
	["path", { d: "M12 15v-3" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M16.5 12V9a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-13a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 1 1 1v3" }],
	["path", { d: "M19.38 19c1.076-1.815 1.636-4.89 1.628-6.008a1 1 0 0 0-1-.992H3.984a1 1 0 0 0-1 .984c-.03 1.86.97 5.621 2.826 7.776" }],
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }]
], NQ = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "8"
	}],
	["path", { d: "M12 2v7.5" }],
	["path", { d: "m19 5-5.23 5.23" }],
	["path", { d: "M22 12h-7.5" }],
	["path", { d: "m19 19-5.23-5.23" }],
	["path", { d: "M12 14.5V22" }],
	["path", { d: "M10.23 13.77 5 19" }],
	["path", { d: "M9.5 12H2" }],
	["path", { d: "M10.23 10.23 5 5" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2.5"
	}]
], PQ = [
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 9.189V13" }],
	["path", { d: "M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6" }],
	["path", { d: "M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76" }],
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }]
], FQ = [["path", { d: "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23" }]], IQ = [
	["path", { d: "M16 10a4 4 0 0 1-8 0" }],
	["path", { d: "M3.103 6.034h17.794" }],
	["path", { d: "M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" }]
], LQ = [
	["path", { d: "m15 11-1 9" }],
	["path", { d: "m19 11-4-7" }],
	["path", { d: "M2 11h20" }],
	["path", { d: "m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" }],
	["path", { d: "M4.5 15.5h15" }],
	["path", { d: "m5 11 4-7" }],
	["path", { d: "m9 11 1 9" }]
], RQ = [
	["path", { d: "M16 5h6" }],
	["path", { d: "m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" }],
	["path", { d: "M4.564 5H12" }],
	["path", { d: "M6.25 14h12.712a2 2 0 0 0 1.991-1.57l.514-3.113" }],
	["circle", {
		cx: "18",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "20",
		r: "2"
	}]
], zQ = [
	["path", { d: "M16 5h6" }],
	["path", { d: "M19 2v6" }],
	["path", { d: "m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" }],
	["path", { d: "M4.564 5H12" }],
	["path", { d: "M6.25 14h12.712a2 2 0 0 0 1.991-1.57l.172-1.041" }],
	["circle", {
		cx: "18",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "20",
		r: "2"
	}]
], BQ = [
	["path", { d: "m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" }],
	["path", { d: "M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" }],
	["circle", {
		cx: "18",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "8",
		cy: "20",
		r: "2"
	}]
], VQ = [
	["path", { d: "m4 4 2.5 2.5" }],
	["path", { d: "M13.5 6.5a4.95 4.95 0 0 0-7 7" }],
	["path", { d: "M15 5 5 15" }],
	["path", { d: "M14 17v.01" }],
	["path", { d: "M10 16v.01" }],
	["path", { d: "M13 13v.01" }],
	["path", { d: "M16 10v.01" }],
	["path", { d: "M11 20v.01" }],
	["path", { d: "M17 14v.01" }],
	["path", { d: "M20 11v.01" }]
], HQ = [
	["path", { d: "M4 13V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5" }],
	["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M10 22v-5" }],
	["path", { d: "M14 19v-2" }],
	["path", { d: "M18 20v-3" }],
	["path", { d: "M2 13h20" }],
	["path", { d: "M6 20v-3" }]
], UQ = [
	["path", { d: "M10 2a3.28 3.28 0 0 0 3.227 1.798l6.17-.561A1 1 0 1 1 19.614 8H13.5" }],
	["path", { d: "M11 20c-.5.5-1.12 1-2.5 1a1 1 0 0 1 0-5H12a7 7 0 0 0 3.283-.817" }],
	["path", { d: "M11 22c-.5-.5-1.12-1-2.5-1a6.5 6.5 0 0 1-5.63-3.25 6.44 6.44 0 0 1 5.236-9.744" }],
	["path", { d: "M18.04 12.54A7 7 0 0 0 19 9V8" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M8 16c-2 0-4.5-4-4-6" }],
	["path", { d: "M9.43 9.33A8.5 8.5 0 0 0 10 16" }]
], WQ = [
	["path", { d: "M10 2a3.28 3.28 0 0 0 3.227 1.798l6.17-.561A1 1 0 1 1 19.614 8H8.5a6.44 6.44 0 0 0-5.63 9.75A6.5 6.5 0 0 0 8.5 21c1.38 0 2-.5 2.5-1" }],
	["path", { d: "M10 8a8.5 8.5 0 0 0 0 8" }],
	["path", { d: "M11 22c-.5-.5-1.12-1-2.5-1a1 1 0 0 1 0-5H12a7 7 0 0 0 7-7V8" }],
	["path", { d: "M13 12h.01" }],
	["path", { d: "M8 16c-2 0-4.5-4-4-6" }]
], GQ = [
	["path", { d: "m15 15 6 6m-6-6v4.8m0-4.8h4.8" }],
	["path", { d: "M9 19.8V15m0 0H4.2M9 15l-6 6" }],
	["path", { d: "M15 4.2V9m0 0h4.8M15 9l6-6" }],
	["path", { d: "M9 4.2V9m0 0H4.2M9 9 3 3" }]
], KQ = [
	["path", { d: "M21.56 4.56a1.5 1.5 0 0 1 0 2.122l-.47.47a3 3 0 0 1-4.212-.03 3 3 0 0 1 0-4.243l.44-.44a1.5 1.5 0 0 1 2.121 0z" }],
	["path", { d: "M3 22a1 1 0 0 1-1-1v-3.586a1 1 0 0 1 .293-.707l3.355-3.355a1.205 1.205 0 0 1 1.704 0l3.296 3.296a1.205 1.205 0 0 1 0 1.704l-3.355 3.355a1 1 0 0 1-.707.293z" }],
	["path", { d: "m9 15 7.879-7.878" }]
], qQ = [
	["path", { d: "M12 22v-5.172a2 2 0 0 0-.586-1.414L9.5 13.5" }],
	["path", { d: "M14.5 14.5 12 17" }],
	["path", { d: "M17 8.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0z" }]
], JQ = [
	["path", { d: "m18 14 4 4-4 4" }],
	["path", { d: "m18 2 4 4-4 4" }],
	["path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" }],
	["path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2" }],
	["path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" }]
], YQ = [
	["path", { d: "m12 18-6-6-2.796 2.796a1 1 0 0 0 6 6z" }],
	["path", { d: "m19 10 2.316.772a1 1 0 0 1 .684.949v2.535a1 1 0 0 1-.713.958L12 18" }],
	["path", { d: "m3.204 14.796 6 6" }],
	["path", { d: "m6 12 2.786-9.287A1 1 0 0 1 9.744 2h2.535a1 1 0 0 1 .949.684L14 5" }],
	["path", { d: "m8 14 6-9h4a1 1 0 0 1 1 1v4l-9 6" }]
], XQ = [["path", { d: "M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2" }]], ZQ = [
	["path", { d: "M2 20h.01" }],
	["path", { d: "M7 20v-4" }],
	["path", { d: "M12 20v-8" }],
	["path", { d: "M17 20V8" }]
], QQ = [["path", { d: "M2 20h.01" }], ["path", { d: "M7 20v-4" }]], $Q = [
	["path", { d: "M2 20h.01" }],
	["path", { d: "M7 20v-4" }],
	["path", { d: "M12 20v-8" }]
], e$ = [["path", { d: "M2 20h.01" }]], t$ = [
	["path", { d: "M2 20h.01" }],
	["path", { d: "M7 20v-4" }],
	["path", { d: "M12 20v-8" }],
	["path", { d: "M17 20V8" }],
	["path", { d: "M22 4v16" }]
], n$ = [["path", { d: "m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284" }], ["path", { d: "M3 21h18" }]], r$ = [
	["path", { d: "M10 9H4L2 7l2-2h6" }],
	["path", { d: "M14 5h6l2 2-2 2h-6" }],
	["path", { d: "M10 22V4a2 2 0 1 1 4 0v18" }],
	["path", { d: "M8 22h8" }]
], i$ = [
	["path", { d: "M12 13v8" }],
	["path", { d: "M12 3v3" }],
	["path", { d: "M2.354 10.354a1.207 1.207 0 0 1 0-1.708l2.06-2.06A2 2 0 0 1 5.828 6h12.344a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H5.828a2 2 0 0 1-1.414-.586z" }]
], a$ = [
	["path", { d: "M12 12v6" }],
	["path", { d: "M12 2v1" }],
	["path", { d: "M12.707 7.05a5 5 0 0 1 4.243 4.243" }],
	["path", { d: "M17 17v1H7a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2" }],
	["path", { d: "M18.5 4.5 18 5" }],
	["path", { d: "M2 12h1" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 12h1" }],
	["path", { d: "M7 18v-6a5 5 0 0 1 1.464-3.536" }]
], o$ = [
	["path", { d: "M7 18v-6a5 5 0 1 1 10 0v6" }],
	["path", { d: "M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" }],
	["path", { d: "M21 12h1" }],
	["path", { d: "M18.5 4.5 18 5" }],
	["path", { d: "M2 12h1" }],
	["path", { d: "M12 2v1" }],
	["path", { d: "m4.929 4.929.707.707" }],
	["path", { d: "M12 12v6" }]
], s$ = [
	["path", { d: "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" }],
	["path", { d: "M21 6 9 9.5" }],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3"
	}],
	["circle", {
		cx: "6",
		cy: "19",
		r: "3"
	}]
], c$ = [
	["path", { d: "m12.5 17-.5-1-.5 1z" }],
	["path", { d: "M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z" }],
	["circle", {
		cx: "15",
		cy: "12",
		r: "1"
	}],
	["circle", {
		cx: "9",
		cy: "12",
		r: "1"
	}]
], l$ = [["path", { d: "M22 2 2 22" }]], u$ = [["path", { d: "M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14" }]], d$ = [
	["path", { d: "M10 5H3" }],
	["path", { d: "M12 19H3" }],
	["path", { d: "M14 3v4" }],
	["path", { d: "M16 17v4" }],
	["path", { d: "M21 12h-9" }],
	["path", { d: "M21 19h-5" }],
	["path", { d: "M21 5h-7" }],
	["path", { d: "M8 10v4" }],
	["path", { d: "M8 12H3" }]
], f$ = [
	["path", { d: "M10 8h4" }],
	["path", { d: "M12 21v-9" }],
	["path", { d: "M12 8V3" }],
	["path", { d: "M17 16h4" }],
	["path", { d: "M19 12V3" }],
	["path", { d: "M19 21v-5" }],
	["path", { d: "M3 14h4" }],
	["path", { d: "M5 10V3" }],
	["path", { d: "M5 21v-7" }]
], p$ = [["path", { d: "M12.667 8 10 12h4l-2.667 4" }], ["rect", {
	x: "6",
	y: "2",
	width: "12",
	height: "20",
	rx: "2",
	ry: "2"
}]], m$ = [["path", { d: "M21 4v16" }], ["path", { d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }]], h$ = [
	["rect", {
		width: "7",
		height: "12",
		x: "2",
		y: "6",
		rx: "2"
	}],
	["path", { d: "M13 8.32a7.43 7.43 0 0 1 0 7.36" }],
	["path", { d: "M16.46 6.21a11.76 11.76 0 0 1 0 11.58" }],
	["path", { d: "M19.91 4.1a15.91 15.91 0 0 1 .01 15.8" }]
], g$ = [["path", { d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }], ["path", { d: "M3 20V4" }]], _$ = [
	["path", { d: "M10 18h.01" }],
	["path", { d: "M21 22a4 4 0 0 0-8 0" }],
	["path", { d: "M9 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" }],
	["circle", {
		cx: "17",
		cy: "15",
		r: "3"
	}]
], v$ = [["rect", {
	x: "6",
	y: "2",
	width: "12",
	height: "20",
	rx: "2",
	ry: "2"
}], ["path", { d: "M12 18h.01" }]], y$ = [
	["path", { d: "M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0" }],
	["circle", {
		cx: "10",
		cy: "13",
		r: "8"
	}],
	["path", { d: "M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6" }],
	["path", { d: "m18 3 1.1 2.2" }],
	["path", { d: "m22 3-1.1 2.2" }]
], b$ = [
	["path", { d: "m10 20-1.25-2.5L6 18" }],
	["path", { d: "M10 4 8.75 6.5 6 6" }],
	["path", { d: "m14 20 1.25-2.5L18 18" }],
	["path", { d: "m14 4 1.25 2.5L18 6" }],
	["path", { d: "m17 21-3-6h-4" }],
	["path", { d: "m17 3-3 6 1.5 3" }],
	["path", { d: "M2 12h6.5L10 9" }],
	["path", { d: "m20 10-1.5 2 1.5 2" }],
	["path", { d: "M22 12h-6.5L14 15" }],
	["path", { d: "m4 10 1.5 2L4 14" }],
	["path", { d: "m7 21 3-6-1.5-3" }],
	["path", { d: "m7 3 3 6h4" }]
], x$ = [
	["path", { d: "M10.5 2v4" }],
	["path", { d: "M14 2H7a2 2 0 0 0-2 2" }],
	["path", { d: "M19.29 14.76A6.67 6.67 0 0 1 17 11a6.6 6.6 0 0 1-2.29 3.76c-1.15.92-1.71 2.04-1.71 3.19 0 2.22 1.8 4.05 4 4.05s4-1.83 4-4.05c0-1.16-.57-2.26-1.71-3.19" }],
	["path", { d: "M9.607 21H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7V7a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" }]
], S$ = [
	["path", { d: "M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" }],
	["path", { d: "M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" }],
	["path", { d: "M4 18v2" }],
	["path", { d: "M20 18v2" }],
	["path", { d: "M12 4v9" }]
], C$ = [
	["path", { d: "M11 2h2" }],
	["path", { d: "m14.28 14-4.56 8" }],
	["path", { d: "m21 22-1.558-4H4.558" }],
	["path", { d: "M3 10v2" }],
	["path", { d: "M6.245 15.04A2 2 0 0 1 8 14h12a1 1 0 0 1 .864 1.505l-3.11 5.457A2 2 0 0 1 16 22H4a1 1 0 0 1-.863-1.506z" }],
	["path", { d: "M7 2a4 4 0 0 1-4 4" }],
	["path", { d: "m8.66 7.66 1.41 1.41" }]
], w$ = [
	["path", { d: "M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62" }],
	["path", { d: "M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62" }],
	["path", { d: "M19.5 12 22 6" }],
	["path", { d: "M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z" }],
	["path", { d: "M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62" }],
	["path", { d: "M7 21h10" }]
], T$ = [["path", { d: "M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1" }]], E$ = [["path", { d: "M12 18v4" }], ["path", { d: "M2 14.499a5.5 5.5 0 0 0 9.591 3.675.6.6 0 0 1 .818.001A5.5 5.5 0 0 0 22 14.5c0-2.29-1.5-4-3-5.5l-5.492-5.312a2 2 0 0 0-3-.02L5 8.999c-1.5 1.5-3 3.2-3 5.5" }]], D$ = [["path", { d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" }]], O$ = [
	["path", { d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" }],
	["path", { d: "M20 2v4" }],
	["path", { d: "M22 4h-4" }],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2"
	}]
], k$ = [
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2"
	}],
	["path", { d: "M12 6h.01" }],
	["circle", {
		cx: "12",
		cy: "14",
		r: "4"
	}],
	["path", { d: "M12 14h.01" }]
], A$ = [
	["path", { d: "M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.8 5.8 0 0 1 .029 2.758L2 20" }],
	["path", { d: "M19.8 17.8a7.5 7.5 0 0 0 .003-10.603" }],
	["path", { d: "M17 15a3.5 3.5 0 0 0-.025-4.975" }]
], j$ = [
	["path", { d: "m6 16 6-12 6 12" }],
	["path", { d: "M8 12h8" }],
	["path", { d: "M4 21c1.1 0 1.1-1 2.3-1s1.1 1 2.3 1c1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1" }]
], M$ = [
	["path", { d: "m20 15-5.5 5.5L12 18" }],
	["path", { d: "m4 16 6-12 5.115 10.23" }],
	["path", { d: "M6 12h8" }]
], N$ = [
	["path", { d: "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" }],
	["path", { d: "M5 17A12 12 0 0 1 17 5" }],
	["circle", {
		cx: "19",
		cy: "5",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "2"
	}]
], P$ = [
	["circle", {
		cx: "19",
		cy: "5",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "2"
	}],
	["path", { d: "M5 17A12 12 0 0 1 17 5" }]
], F$ = [
	["path", { d: "M16 3h5v5" }],
	["path", { d: "M8 3H3v5" }],
	["path", { d: "M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" }],
	["path", { d: "m15 9 6-6" }]
], I$ = [["path", { d: "M17 13.44 4.442 17.082A2 2 0 0 0 4.982 21H19a2 2 0 0 0 .558-3.921l-1.115-.32A2 2 0 0 1 17 14.837V7.66" }], ["path", { d: "m7 10.56 12.558-3.642A2 2 0 0 0 19.018 3H5a2 2 0 0 0-.558 3.921l1.115.32A2 2 0 0 1 7 9.163v7.178" }]], L$ = [
	["path", { d: "m15 10.42 4.8-5.07" }],
	["path", { d: "M19 18h3" }],
	["path", { d: "M9.5 22 21.414 9.415A2 2 0 0 0 21.2 6.4l-5.61-4.208A1 1 0 0 0 14 3v2a2 2 0 0 1-1.394 1.906L8.677 8.053A1 1 0 0 0 8 9c-.155 6.393-2.082 9-4 9a2 2 0 0 0 0 4h14" }]
], R$ = [
	["path", { d: "M15.295 19.562 16 22" }],
	["path", { d: "m17 16 3.758 2.098" }],
	["path", { d: "m19 12.5 3.026-.598" }],
	["path", { d: "M7.61 6.3a3 3 0 0 0-3.92 1.3l-1.38 2.79a3 3 0 0 0 1.3 3.91l6.89 3.597a1 1 0 0 0 1.342-.447l3.106-6.211a1 1 0 0 0-.447-1.341z" }],
	["path", { d: "M8 9V2" }]
], z$ = [
	["path", { d: "m12 19 8-3" }],
	["path", { d: "M14 6h-2" }],
	["path", { d: "M18 8.172V5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.172" }],
	["path", { d: "m20 11-8 3" }],
	["path", { d: "M20 20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3z" }],
	["path", { d: "M4 10h.01" }],
	["path", { d: "M4 2h.01" }],
	["path", { d: "M4 6h.01" }],
	["path", { d: "M8 4h.01" }],
	["path", { d: "M8 8h.01" }]
], B$ = [
	["path", { d: "M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" }],
	["path", { d: "M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" }],
	["path", { d: "M5 21h14" }]
], V$ = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M17 12h-2l-2 5-2-10-2 5H7" }]], H$ = [
	["path", { d: "M12 3v10" }],
	["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" }],
	["path", { d: "m8 9 4 4 4-4" }]
], U$ = [
	["path", { d: "M12 11v10" }],
	["path", { d: "M17.67 21H19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h1.33" }],
	["path", { d: "m8 17 4 4 4-4" }]
], W$ = [
	["path", { d: "M11 7v6h6" }],
	["path", { d: "m20 4-9 9" }],
	["path", { d: "M21 8.67V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.33" }]
], G$ = [
	["path", { d: "M13 21h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6" }],
	["path", { d: "m3 21 9-9" }],
	["path", { d: "M9 21H3v-6" }]
], K$ = [
	["path", { d: "M15 15H9l6-6" }],
	["path", { d: "M9 15V9" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], q$ = [
	["path", { d: "M13 7v6H7" }],
	["path", { d: "m4 4 9 9" }],
	["path", { d: "M8.67 3H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.67" }]
], J$ = [
	["path", { d: "M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" }],
	["path", { d: "m21 21-9-9" }],
	["path", { d: "M21 15v6h-6" }]
], Y$ = [
	["path", { d: "M15 15 9 9" }],
	["path", { d: "M9 15h6V9" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], X$ = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 8v8" }],
	["path", { d: "m8 12 4 4 4-4" }]
], Z$ = [
	["path", { d: "m15 8-4 4 4 4" }],
	["path", { d: "M21 12H11" }],
	["path", { d: "M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3" }]
], Q$ = [
	["path", { d: "M13 12H3" }],
	["path", { d: "M3 17.67V19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v1.33" }],
	["path", { d: "m7 8-4 4 4 4" }]
], $$ = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "m12 8-4 4 4 4" }],
	["path", { d: "M16 12H8" }]
], e1 = [
	["path", { d: "M3 12h10" }],
	["path", { d: "M3 8V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" }],
	["path", { d: "m9 16 4-4-4-4" }]
], t1 = [
	["path", { d: "M11 12h10" }],
	["path", { d: "m17 16 4-4-4-4" }],
	["path", { d: "M21 6.33V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1.33" }]
], n1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 12h8" }],
	["path", { d: "m12 16 4-4-4-4" }]
], r1 = [
	["path", { d: "M12 21V11" }],
	["path", { d: "m16 15-4-4-4 4" }],
	["path", { d: "M8 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" }]
], i1 = [
	["path", { d: "M12 13V3" }],
	["path", { d: "m16 7-4-4-4 4" }],
	["path", { d: "M6.33 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1.33" }]
], a1 = [
	["path", { d: "M15.33 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10.33" }],
	["path", { d: "M17 11h-6v6" }],
	["path", { d: "m20 20-9-9" }]
], o1 = [
	["path", { d: "M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6" }],
	["path", { d: "m3 3 9 9" }],
	["path", { d: "M3 9V3h6" }]
], s1 = [
	["path", { d: "M15 15 9 9" }],
	["path", { d: "M9 15V9h6" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], c1 = [
	["path", { d: "M13 17v-6H7" }],
	["path", { d: "M3 15.33V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8.67" }],
	["path", { d: "m4 20 9-9" }]
], l1 = [
	["path", { d: "M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" }],
	["path", { d: "m21 3-9 9" }],
	["path", { d: "M15 3h6v6" }]
], u1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "m16 12-4-4-4 4" }],
	["path", { d: "M12 16V8" }]
], d1 = [
	["path", { d: "M15 15V9H9" }],
	["path", { d: "m9 15 6-6" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], f1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 8v8" }],
	["path", { d: "m8.5 14 7-4" }],
	["path", { d: "m8.5 10 7 4" }]
], p1 = [
	["path", { d: "M10 12H8" }],
	["path", { d: "M16 12h-2" }],
	["path", { d: "M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" }],
	["path", { d: "M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3" }],
	["path", { d: "M22 12h-2" }],
	["path", { d: "M4 12H2" }]
], m1 = [
	["path", { d: "M12 14v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8v2" }],
	["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" }],
	["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3" }]
], h1 = [
	["path", { d: "M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" }],
	["path", { d: "M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3" }],
	["path", { d: "M22 12H2" }]
], g1 = [
	["path", { d: "M12 2v20" }],
	["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" }],
	["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3" }]
], _1 = [["path", { d: "M11 3v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834a.25.25 0 0 0 .406-.195V3" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], v1 = [
	["path", { d: "M14 21h1" }],
	["path", { d: "m17 17-2.18-2.18" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M9.56 14.44 17 7" }],
	["path", { d: "M9.56 9.56 12 12" }],
	["circle", {
		cx: "8.5",
		cy: "15.5",
		r: "1.5"
	}],
	["circle", {
		cx: "8.5",
		cy: "8.5",
		r: "1.5"
	}]
], y1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 8h7" }],
	["path", { d: "M8 12h6" }],
	["path", { d: "M11 16h5" }]
], b1 = [["path", { d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344" }], ["path", { d: "m9 11 3 3L22 4" }]], x1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "m16 9-5.5 5.5L8 12" }]], S1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "m16 10-4 4-4-4" }]], C1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "m14 16-4-4 4-4" }]], w1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "m10 8 4 4-4 4" }]], T1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "m8 14 4-4 4 4" }]], E1 = [
	["path", { d: "m9 14 3 3 3-3" }],
	["path", { d: "m9 8 3 3 3-3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], D1 = [
	["path", { d: "m10 9-3 3 3 3" }],
	["path", { d: "m16 9-3 3 3 3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], O1 = [
	["path", { d: "m14 15 3-3-3-3" }],
	["path", { d: "m8 15 3-3-3-3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], k1 = [
	["path", { d: "m15 10-3-3-3 3" }],
	["path", { d: "m15 16-3-3-3 3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], A1 = [
	["path", { d: "m10 9-3 3 3 3" }],
	["path", { d: "m14 15 3-3-3-3" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], j1 = [
	["path", { d: "M10 9.5 8 12l2 2.5" }],
	["path", { d: "M14 21h1" }],
	["path", { d: "m14 9.5 2 2.5-2 2.5" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2" }],
	["path", { d: "M9 21h1" }]
], M1 = [
	["path", { d: "M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M14 21h1" }]
], N1 = [
	["path", { d: "M8 7v7" }],
	["path", { d: "M12 7v4" }],
	["path", { d: "M16 7v9" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M9 3h1" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M21 14v1" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M14 21h1" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 9v1" }]
], P1 = [
	["path", { d: "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M9 3h1" }],
	["path", { d: "M9 21h2" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M21 9v2" }],
	["path", { d: "M3 14v1" }]
], F1 = [
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M9 3h1" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M14 21h1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M21 14v1" }],
	["path", { d: "M8 12h8" }],
	["path", { d: "M12 8v8" }]
], I1 = [
	["path", { d: "M14 3h1" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "m21 21-1.875-1.875" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M9 3h1" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "3"
	}]
], L1 = [
	["path", { d: "M14 21h1" }],
	["path", { d: "M21 14v1" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M9 21h1" }]
], R1 = [
	["path", { d: "M14 3h1" }],
	["path", { d: "m16 16 5 5" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "m21 16-5 5" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M9 3h1" }]
], z1 = [
	["path", { d: "M14 21h1" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M21 14v1" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M7 12h10" }],
	["path", { d: "M7 16h6" }],
	["path", { d: "M7 8h8" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M9 3h1" }]
], B1 = [
	["path", { d: "M14 21h1" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M21 14v1" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "m9 15 6-6" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M9 3h1" }],
	["path", { d: "m9 9 6 6" }]
], V1 = [
	["path", { d: "M5 3a2 2 0 0 0-2 2" }],
	["path", { d: "M19 3a2 2 0 0 1 2 2" }],
	["path", { d: "M21 19a2 2 0 0 1-2 2" }],
	["path", { d: "M5 21a2 2 0 0 1-2-2" }],
	["path", { d: "M9 3h1" }],
	["path", { d: "M9 21h1" }],
	["path", { d: "M14 3h1" }],
	["path", { d: "M14 21h1" }],
	["path", { d: "M3 9v1" }],
	["path", { d: "M21 9v1" }],
	["path", { d: "M3 14v1" }],
	["path", { d: "M21 14v1" }]
], H1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 7H7v5" }],
	["path", { d: "M12 17h5v-5" }]
], U1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "16",
		y2: "16"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "8"
	}]
], W1 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "1"
}]], G1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 10h10" }],
	["path", { d: "M7 14h10" }]
], K1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "12"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "16",
		y2: "16"
	}]
], q1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3" }],
	["path", { d: "M9 11.2h5.7" }]
], J1 = [
	["path", { d: "M12 7v4" }],
	["path", { d: "M12.354 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7.354" }],
	["path", { d: "M15 18h6" }],
	["path", { d: "M16 7v4.536" }],
	["path", { d: "M18 21v-6" }],
	["path", { d: "M8 7v7" }]
], Y1 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 7v7" }],
	["path", { d: "M12 7v4" }],
	["path", { d: "M16 7v9" }]
], X1 = [
	["path", { d: "m8 16 3.453-7.648a.6.6 0 0 1 1.094 0L16 16" }],
	["path", { d: "M15 14H9" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], Z1 = [["path", { d: "M9 12h4.846a2.24 2.24 0 0 1 1.523.586 2 2 0 0 1 .001 2.828 2.24 2.24 0 0 1-1.524.586H9.5a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H13a2 2 0 0 1 0 4" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], Q1 = [["path", { d: "M15 9.354a4 4 0 1 0 0 5.292" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], $1 = [["path", { d: "M12 8a4 4 0 0 1 0 8H9.412A.41.41 0 0 1 9 15.588V8.412A.41.41 0 0 1 9.412 8z" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], e0 = [
	["path", { d: "M15 8H9.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5H15" }],
	["path", { d: "M9 12h4" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], t0 = [
	["path", { d: "M9 16V8.5a.5.5 0 0 1 .5-.5H15" }],
	["path", { d: "M9 12h4" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], n0 = [["path", { d: "M12.5 12H15v2.268a.88.88 0 0 1-.263.65A4 4 0 1 1 12 8h2.5" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], r0 = [
	["path", { d: "M9 16V8" }],
	["path", { d: "M15 16V8" }],
	["path", { d: "M9 12h6" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], i0 = [["path", { d: "M12 16V8" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], a0 = [["path", { d: "M14 8v5.5a1 1 0 0 1-5 0V13" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], o0 = [
	["path", { d: "M9 16V8" }],
	["path", { d: "m11 12 4 4" }],
	["path", { d: "m15 8-6 6" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], s0 = [["path", { d: "M9 8v7.5a.5.5 0 0 0 .5.5H15" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], c0 = [["path", { d: "M8 16.001v-7.5a.5.5 0 0 1 .9-.3l2.7 3.599a.5.5 0 0 0 .8 0l2.7-3.6a.5.5 0 0 1 .9.3v7.501" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], l0 = [["path", { d: "M9 16V8.576a.496.496 0 0 1 .937-.243l4.126 7.43A.496.496 0 0 0 15 15.52V8" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], u0 = [["circle", {
	cx: "12",
	cy: "12",
	r: "4"
}], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], d0 = [
	["path", { d: "M12 12h1a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V9" }],
	["path", { d: "M15.343 21H5a2 2 0 0 1-2-2V8.657" }],
	["path", { d: "M22 22 2 2" }],
	["path", { d: "M3.586 3.586A2 2 0 0 1 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-.586 1.414" }],
	["path", { d: "M9 14.657V16" }]
], f0 = [["path", { d: "M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], p0 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "m16 16-2.5-2.5" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], m0 = [["path", { d: "M14.5 8H11a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4H9" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], h0 = [
	["path", { d: "m11 12 4 4" }],
	["path", { d: "M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], g0 = [["path", { d: "M15 8v5a3 3 0 1 1-6 0V8" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], _0 = [
	["path", { d: "M12 16V8" }],
	["path", { d: "M9 8h6" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], v0 = [["path", { d: "m9 8 2.525 7.66a.5.5 0 0 0 .95 0L15 8" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], y0 = [["path", { d: "m16 8-1.591 7.598a.497.497 0 0 1-.97.038l-.96-3.276a.5.5 0 0 0-.959 0l-.96 3.276a.496.496 0 0 1-.969-.038L8 8" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], b0 = [
	["path", { d: "m9 16 6-8" }],
	["path", { d: "m9 8 6 8" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], x0 = [
	["path", { d: "m9 8 3 4 3-4" }],
	["path", { d: "M12 12v4" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], S0 = [["path", { d: "M9 8h5.501a.5.5 0 0 1 .37.836L9.13 15.164A.5.5 0 0 0 9.5 16H15" }], ["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], C0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 7v10" }],
	["path", { d: "M11 7v10" }],
	["path", { d: "m15 7 2 10" }]
], w0 = [
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M12 12h4" }],
	["path", { d: "M12 16h4" }],
	["path", { d: "M12 8h4" }],
	["path", { d: "M8 12h.01" }],
	["path", { d: "M8 16h.01" }],
	["path", { d: "M8 8h.01" }]
], T0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 8h10" }],
	["path", { d: "M7 12h10" }],
	["path", { d: "M7 16h10" }]
], E0 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["path", { d: "M8 12h8" }]], D0 = [["path", { d: "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" }], ["path", { d: "M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" }]], O0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M8 17h8" }]], k0 = [
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M17 16V8" }],
	["path", { d: "M7 16V8" }]
], A0 = [
	["path", { d: "M20.4 20.4a2 2 0 0 1-1.4.6H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41" }],
	["path", { d: "M21 15.3V5a2 2 0 0 0-2-2H8.7" }],
	["path", { d: "M22 22 2 2" }]
], j0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M7 16V8" }]], M0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M17 16V8" }]], N0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M8 7h8" }]], P0 = [
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M8 17h8" }],
	["path", { d: "M8 7h8" }]
], F0 = [
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}],
	["path", { d: "M14 17h-4" }],
	["path", { d: "M14 7h-4" }],
	["path", { d: "M17 14v-4" }],
	["path", { d: "M7 14v-4" }]
], I0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["line", {
		x1: "10",
		x2: "10",
		y1: "15",
		y2: "9"
	}],
	["line", {
		x1: "14",
		x2: "14",
		y1: "15",
		y2: "9"
	}]
], L0 = [["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }], ["path", { d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" }]], R0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "M9 9h.01" }],
	["path", { d: "M15 15h.01" }]
], z0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 7h10" }],
	["path", { d: "M10 7v10" }],
	["path", { d: "M16 17a2 2 0 0 1-2-2V7" }]
], B0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M12 12H9.5a2.5 2.5 0 0 1 0-5H17" }],
	["path", { d: "M12 7v10" }],
	["path", { d: "M16 7v10" }]
], V0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" }]], H0 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 12h8" }],
	["path", { d: "M12 8v8" }]
], U0 = [
	["path", { d: "M12 7v4" }],
	["path", { d: "M7.998 9.003a5 5 0 1 0 8-.005" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], W0 = [["path", { d: "M7 12h2l2 5 2-10h4" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], G0 = [
	["path", { d: "M12.354 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7.354" }],
	["path", { d: "M15 18h6" }],
	["path", { d: "M18 15v6" }]
], K0 = [["path", { d: "M21 11a8 8 0 0 0-8-8" }], ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }]], q0 = [
	["path", { d: "m17 17-2.18-2.18" }],
	["path", { d: "M9.56 14.44 17 7" }],
	["path", { d: "M9.56 9.56 12 12" }],
	["circle", {
		cx: "8.5",
		cy: "15.5",
		r: "1.5"
	}],
	["circle", {
		cx: "8.5",
		cy: "8.5",
		r: "1.5"
	}],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], J0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["path", { d: "M15 9a1 1 0 0 0-.999-1H9.499a.5.5 0 0 0-.416.777l1.774 2.67a1 1 0 0 1 0 1.107l-1.774 2.67a.5.5 0 0 0 .416.776h4.602a.9.9 0 0 0 .9-.9" }]], Y0 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["line", {
	x1: "9",
	x2: "15",
	y1: "15",
	y2: "9"
}]], X0 = [
	["path", { d: "M11 15H7" }],
	["path", { d: "M15.41 2.49a.6.6 0 0 1 1.18 0l.63 3.334a1.2 1.2 0 0 0 .956.955l3.334.631a.6.6 0 0 1 0 1.18l-3.334.63a1.2 1.2 0 0 0-.955.956l-.631 3.334a.6.6 0 0 1-1.18 0l-.63-3.334a1.2 1.2 0 0 0-.956-.955L10.49 8.59a.6.6 0 0 1 0-1.18l3.334-.63a1.2 1.2 0 0 0 .955-.956z" }],
	["path", { d: "M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" }],
	["path", { d: "M9 13v4" }]
], Z0 = [["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}], ["rect", {
	x: "8",
	y: "8",
	width: "8",
	height: "8",
	rx: "1"
}]], Q0 = [
	["path", { d: "M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2" }],
	["path", { d: "M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2" }],
	["rect", {
		width: "8",
		height: "8",
		x: "14",
		y: "14",
		rx: "2"
	}]
], $0 = [["path", { d: "M11.035 7.69a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.866l-1.156-1.153a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z" }], ["rect", {
	x: "3",
	y: "3",
	width: "18",
	height: "18",
	rx: "2"
}]], e2 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}], ["rect", {
	x: "9",
	y: "9",
	width: "6",
	height: "6",
	rx: "1"
}]], t2 = [
	["path", { d: "m7 11 2-2-2-2" }],
	["path", { d: "M11 13h4" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}]
], n2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 13h8" }],
	["path", { d: "M10 17h4" }]
], r2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 13h8" }],
	["path", { d: "M7 17h3" }]
], i2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 13h8" }],
	["path", { d: "M13 17h4" }]
], a2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 10h8" }],
	["path", { d: "M10 14h4" }]
], o2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 10h8" }],
	["path", { d: "M7 14h3" }]
], s2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 10h8" }],
	["path", { d: "M13 14h4" }]
], c2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M8 7h8" }],
	["path", { d: "M10 11h4" }]
], l2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 7h8" }],
	["path", { d: "M7 11h3" }]
], u2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 7h8" }],
	["path", { d: "M13 11h4" }]
], d2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 8h8" }],
	["path", { d: "M7 12h10" }],
	["path", { d: "M7 16h6" }]
], f2 = [
	["path", { d: "M18 21a6 6 0 0 0-12 0" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "4"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], p2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" }]
], m2 = [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2"
}]], h2 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2"
	}],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "m9 9 6 6" }]
], g2 = [["path", { d: "M16 12v2a2 2 0 0 1-2 2H9a1 1 0 0 0-1 1v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2" }], ["path", { d: "M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3a1 1 0 0 1-1 1h-5a2 2 0 0 0-2 2v2" }]], _2 = [
	["path", { d: "M10 22a2 2 0 0 1-2-2" }],
	["path", { d: "M14 2a2 2 0 0 1 2 2" }],
	["path", { d: "M16 22h-2" }],
	["path", { d: "M2 10V8" }],
	["path", { d: "M2 4a2 2 0 0 1 2-2" }],
	["path", { d: "M20 8a2 2 0 0 1 2 2" }],
	["path", { d: "M22 14v2" }],
	["path", { d: "M22 20a2 2 0 0 1-2 2" }],
	["path", { d: "M4 16a2 2 0 0 1-2-2" }],
	["path", { d: "M8 10a2 2 0 0 1 2-2h5a1 1 0 0 1 1 1v5a2 2 0 0 1-2 2H9a1 1 0 0 1-1-1z" }],
	["path", { d: "M8 2h2" }]
], v2 = [
	["path", { d: "M10 22a2 2 0 0 1-2-2" }],
	["path", { d: "M16 22h-2" }],
	["path", { d: "M16 4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-5a2 2 0 0 1 2-2h5a1 1 0 0 0 1-1z" }],
	["path", { d: "M20 8a2 2 0 0 1 2 2" }],
	["path", { d: "M22 14v2" }],
	["path", { d: "M22 20a2 2 0 0 1-2 2" }]
], y2 = [["path", { d: "M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3a1 1 0 0 0 1 1h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-3a1 1 0 0 0-1-1z" }]], b2 = [
	["path", { d: "M13.77 3.043a34 34 0 0 0-3.54 0" }],
	["path", { d: "M13.771 20.956a33 33 0 0 1-3.541.001" }],
	["path", { d: "M20.18 17.74c-.51 1.15-1.29 1.93-2.439 2.44" }],
	["path", { d: "M20.18 6.259c-.51-1.148-1.291-1.929-2.44-2.438" }],
	["path", { d: "M20.957 10.23a33 33 0 0 1 0 3.54" }],
	["path", { d: "M3.043 10.23a34 34 0 0 0 .001 3.541" }],
	["path", { d: "M6.26 20.179c-1.15-.508-1.93-1.29-2.44-2.438" }],
	["path", { d: "M6.26 3.82c-1.149.51-1.93 1.291-2.44 2.44" }]
], x2 = [["path", { d: "M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9" }]], S2 = [
	["path", { d: "M15.236 22a3 3 0 0 0-2.2-5" }],
	["path", { d: "M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4" }],
	["path", { d: "M18 13h.01" }],
	["path", { d: "M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10" }]
], C2 = [
	["path", { d: "M2 21h4a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1V7a1 1 0 0 1 1-1h4" }],
	["path", { d: "m3 9 6-6" }],
	["path", { d: "M7 9H3V5" }]
], w2 = [
	["path", { d: "M2 21h4a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1V7a1 1 0 0 1 1-1h4" }],
	["path", { d: "M5 3h4v4" }],
	["path", { d: "M9 3 3 9" }]
], T2 = [
	["path", { d: "M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13" }],
	["path", { d: "M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z" }],
	["path", { d: "M5 22h14" }]
], E2 = [["path", { d: "m19.06 12.501 2.78-2.707a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428.027-.014" }], ["path", { d: "m15 18 2 2 4-4" }]], D2 = [["path", { d: "M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2" }]], O2 = [["path", { d: "M15 18h6" }], ["path", { d: "M17.688 14a2.1 2.1 0 0 1 .416-.568l3.736-3.638a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428.027-.014" }]], k2 = [
	["path", { d: "m10.344 4.688 1.181-2.393a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.237 3.152" }],
	["path", { d: "m17.945 17.945.43 2.505a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a8 8 0 0 0 .4-.099" }],
	["path", { d: "m2 2 20 20" }]
], A2 = [
	["path", { d: "M11.013 18.582 6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904L20 11.5" }],
	["path", { d: "M15 18h6" }],
	["path", { d: "M18 15v6" }]
], j2 = [
	["path", { d: "m15.5 15.5 5 5" }],
	["path", { d: "m20.063 11.525 1.777-1.731a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428a2.1 2.1 0 0 1 .987-.243 2 2 0 0 1 .132.004" }],
	["path", { d: "m20.5 15.5-5 5" }]
], M2 = [["path", { d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" }]], N2 = [
	["path", { d: "M10.07 11.483 2.341 9.412" }],
	["path", { d: "M12 22v-8" }],
	["path", { d: "m13.933 11.483 7.728-2.071" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], P2 = [["path", { d: "M13.971 4.285A2 2 0 0 1 17 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }], ["path", { d: "M21 20V4" }]], F2 = [["path", { d: "M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }], ["path", { d: "M3 4v16" }]], I2 = [
	["path", { d: "M11 2v2" }],
	["path", { d: "M5 2v2" }],
	["path", { d: "M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" }],
	["path", { d: "M8 15a6 6 0 0 0 12 0v-3" }],
	["circle", {
		cx: "20",
		cy: "10",
		r: "2"
	}]
], L2 = [
	["path", { d: "M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" }],
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 13h.01" }],
	["path", { d: "M16 13h.01" }],
	["path", { d: "M10 16s.8 1 2 1c1.3 0 2-1 2-1" }]
], R2 = [
	["path", { d: "m15 19 2 2 4-4" }],
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M21 13V9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6.5" }]
], z2 = [
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M3.586 3.586A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.414-.586" }],
	["path", { d: "M8.656 3H15a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 21 9v6.344" }]
], B2 = [
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M21 14V9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.35" }],
	["path", { d: "M21 18h-6" }]
], V2 = [
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M18 15v6" }],
	["path", { d: "M21 12.356V9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.355" }],
	["path", { d: "M21 18h-6" }]
], H2 = [
	["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "m16 16 5 5" }],
	["path", { d: "M21 12V9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" }],
	["path", { d: "m21 16-5 5" }]
], U2 = [["path", { d: "M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" }], ["path", { d: "M15 3v5a1 1 0 0 0 1 1h5" }]], W2 = [
	["path", { d: "M10 8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 16 14v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" }],
	["path", { d: "M10 8v5a1 1 0 0 0 1 1h5" }],
	["path", { d: "M8 4a2 2 0 0 1 2-2h6a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 22 8v6a2 2 0 0 1-2 2" }],
	["path", { d: "M16 2v5a1 1 0 0 0 1 1h5" }]
], G2 = [
	["path", { d: "M11.264 2.205A4 4 0 0 0 6.42 4.211l-4 8a4 4 0 0 0 1.359 5.117l6 4a4 4 0 0 0 4.438 0l6-4a4 4 0 0 0 1.576-4.592l-2-6a4 4 0 0 0-2.53-2.53z" }],
	["path", { d: "M11.99 22 14 12l7.822 3.184" }],
	["path", { d: "M14 12 8.47 2.302" }]
], K2 = [
	["path", { d: "M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" }],
	["path", { d: "M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" }],
	["path", { d: "M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" }]
], q2 = [["rect", {
	width: "20",
	height: "6",
	x: "2",
	y: "4",
	rx: "2"
}], ["rect", {
	width: "20",
	height: "6",
	x: "2",
	y: "14",
	rx: "2"
}]], J2 = [["rect", {
	width: "6",
	height: "20",
	x: "4",
	y: "2",
	rx: "2"
}], ["rect", {
	width: "6",
	height: "20",
	x: "14",
	y: "2",
	rx: "2"
}]], Y2 = [
	["path", { d: "M16 4H9a3 3 0 0 0-2.83 4" }],
	["path", { d: "M14 12a4 4 0 0 1 0 8H6" }],
	["line", {
		x1: "4",
		x2: "20",
		y1: "12",
		y2: "12"
	}]
], X2 = [
	["path", { d: "M14 12h2" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M2 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "M8 12h2" }]
], Z2 = [
	["path", { d: "M13.99 12H14" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M2 4h12a8 8 0 0 1 0 16H2" }],
	["path", { d: "M8 12h2" }]
], Q2 = [
	["path", { d: "M13.99 12H14" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M2 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2" }],
	["path", { d: "M8 12h2" }]
], $2 = [
	["path", { d: "M11 21v-2.002" }],
	["path", { d: "M3 3h8.002a2.4 2.4 0 0 1 1.704.706l7.588 7.588A2.4 2.4 0 0 1 21 12.998V21" }],
	["path", { d: "M5 13H3" }],
	["path", { d: "M9 13h1a1 1 0 0 1 1 1v1" }]
], e4 = [
	["path", { d: "M11 21v-2.002" }],
	["path", { d: "M3 3h16a2 2 0 0 1 2 2v16" }],
	["path", { d: "M5 13H3" }],
	["path", { d: "M9 13h1a1 1 0 0 1 1 1v1" }]
], t4 = [
	["path", { d: "M11 21v-2.002" }],
	["path", { d: "M3 3h8a10 10 0 0 1 10 10v8" }],
	["path", { d: "M5 13H3" }],
	["path", { d: "M9 13h1a1 1 0 0 1 1 1v1" }]
], n4 = [
	["path", { d: "M3.25 3h17.5" }],
	["rect", {
		x: "3",
		y: "7",
		width: "18",
		height: "4",
		rx: "1"
	}],
	["rect", {
		x: "3",
		y: "15",
		width: "18",
		height: "6",
		rx: "1"
	}]
], r4 = [
	["path", { d: "m4 5 8 8" }],
	["path", { d: "m12 5-8 8" }],
	["path", { d: "M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07" }]
], i4 = [
	["path", { d: "M15 4H7" }],
	["path", { d: "m18 16 3 3-3 3" }],
	["path", { d: "M3 4v13a2 2 0 0 0 2 2h16" }],
	["path", { d: "M7 14h7" }],
	["path", { d: "M7 9h12" }]
], a4 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "M12 4h.01" }],
	["path", { d: "M20 12h.01" }],
	["path", { d: "M12 20h.01" }],
	["path", { d: "M4 12h.01" }],
	["path", { d: "M17.657 6.343h.01" }],
	["path", { d: "M17.657 17.657h.01" }],
	["path", { d: "M6.343 17.657h.01" }],
	["path", { d: "M6.343 6.343h.01" }]
], o4 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "M12 3v1" }],
	["path", { d: "M12 20v1" }],
	["path", { d: "M3 12h1" }],
	["path", { d: "M20 12h1" }],
	["path", { d: "m18.364 5.636-.707.707" }],
	["path", { d: "m6.343 17.657-.707.707" }],
	["path", { d: "m5.636 5.636.707.707" }],
	["path", { d: "m17.657 17.657.707.707" }]
], s4 = [
	["path", { d: "M12 2v2" }],
	["path", { d: "M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715" }],
	["path", { d: "M16 12a4 4 0 0 0-4-4" }],
	["path", { d: "m19 5-1.256 1.256" }],
	["path", { d: "M20 12h2" }]
], c4 = [
	["path", { d: "M10 21v-1" }],
	["path", { d: "M10 4V3" }],
	["path", { d: "M10 9a3 3 0 0 0 0 6" }],
	["path", { d: "m14 20 1.25-2.5L18 18" }],
	["path", { d: "m14 4 1.25 2.5L18 6" }],
	["path", { d: "m17 21-3-6 1.5-3H22" }],
	["path", { d: "m17 3-3 6 1.5 3" }],
	["path", { d: "M2 12h1" }],
	["path", { d: "m20 10-1.5 2 1.5 2" }],
	["path", { d: "m3.64 18.36.7-.7" }],
	["path", { d: "m4.34 6.34-.7-.7" }]
], l4 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "m17.66 17.66 1.41 1.41" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "m6.34 17.66-1.41 1.41" }],
	["path", { d: "m19.07 4.93-1.41 1.41" }]
], u4 = [
	["path", { d: "M12 3v6" }],
	["path", { d: "M16 17a4 4 0 0 0-8 0" }],
	["path", { d: "m19.07 9.93-1.41 1.41" }],
	["path", { d: "M2 17h2" }],
	["path", { d: "M20 17h2" }],
	["path", { d: "M22 21H2" }],
	["path", { d: "m4.93 9.93 1.41 1.41" }],
	["path", { d: "m9 6 3-3 3 3" }]
], d4 = [
	["path", { d: "M12 9V3" }],
	["path", { d: "m15 6-3 3-3-3" }],
	["path", { d: "M16 17a4 4 0 0 0-8 0" }],
	["path", { d: "m19.07 9.93-1.41 1.41" }],
	["path", { d: "M2 17h2" }],
	["path", { d: "M20 17h2" }],
	["path", { d: "M22 21H2" }],
	["path", { d: "m4.93 9.93 1.41 1.41" }]
], f4 = [
	["path", { d: "m4 19 8-8" }],
	["path", { d: "m12 19-8-8" }],
	["path", { d: "M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06" }]
], p4 = [
	["path", { d: "M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z" }],
	["path", { d: "M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7" }],
	["path", { d: "M7 17h.01" }],
	["path", { d: "m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8" }]
], m4 = [
	["path", { d: "M10 10h7" }],
	["path", { d: "M10 20V5a1 1 0 0 1 1-1h7" }],
	["path", { d: "M6 16h9" }]
], h4 = [
	["path", { d: "m11 19-6-6" }],
	["path", { d: "m5 21-2-2" }],
	["path", { d: "m8 16-4 4" }],
	["path", { d: "M9.5 17.5 20.414 6.586A2 2 0 0 0 21 5.172V3h-2.172a2 2 0 0 0-1.414.586L6.5 14.5" }]
], g4 = [
	["path", { d: "M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" }],
	["path", { d: "M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "3"
	}],
	["path", { d: "m18 22-3-3 3-3" }],
	["path", { d: "m6 2 3 3-3 3" }]
], _4 = [
	["path", { d: "m13 19 6-6" }],
	["path", { d: "M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" }],
	["path", { d: "m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586" }],
	["path", { d: "m16 16 4 4" }],
	["path", { d: "m19 21 2-2" }],
	["path", { d: "m5 14 4 4" }],
	["path", { d: "m5 21-2-2" }],
	["path", { d: "M7.5 16.5 4 20" }]
], v4 = [
	["path", { d: "m18 2 4 4" }],
	["path", { d: "m17 7 3-3" }],
	["path", { d: "M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" }],
	["path", { d: "m9 11 4 4" }],
	["path", { d: "m5 19-3 3" }],
	["path", { d: "m14 4 6 6" }]
], y4 = [
	["path", { d: "M3 9h18" }],
	["path", { d: "M9 3v18" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], b4 = [
	["path", { d: "M12 21v-6" }],
	["path", { d: "M12 9V3" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M3 9h18" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], x4 = [
	["path", { d: "M12 15V9" }],
	["path", { d: "M3 15h18" }],
	["path", { d: "M3 9h18" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}]
], S4 = [
	["path", { d: "M14 14v2" }],
	["path", { d: "M14 20v2" }],
	["path", { d: "M14 2v2" }],
	["path", { d: "M14 8v2" }],
	["path", { d: "M2 15h8" }],
	["path", { d: "M2 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H2" }],
	["path", { d: "M2 9h8" }],
	["path", { d: "M22 15h-4" }],
	["path", { d: "M22 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2" }],
	["path", { d: "M22 9h-4" }],
	["path", { d: "M5 3v18" }]
], C4 = [
	["path", { d: "M16 5H3" }],
	["path", { d: "M16 12H3" }],
	["path", { d: "M16 19H3" }],
	["path", { d: "M21 5h.01" }],
	["path", { d: "M21 12h.01" }],
	["path", { d: "M21 19h.01" }]
], w4 = [
	["path", { d: "M15 3v18" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M21 9H3" }],
	["path", { d: "M21 15H3" }]
], T4 = [
	["path", { d: "M14 10h2" }],
	["path", { d: "M15 22v-8" }],
	["path", { d: "M15 2v4" }],
	["path", { d: "M2 10h2" }],
	["path", { d: "M20 10h2" }],
	["path", { d: "M3 19h18" }],
	["path", { d: "M3 22v-6a2 2 135 0 1 2-2h14a2 2 45 0 1 2 2v6" }],
	["path", { d: "M3 2v2a2 2 45 0 0 2 2h14a2 2 135 0 0 2-2V2" }],
	["path", { d: "M8 10h2" }],
	["path", { d: "M9 22v-8" }],
	["path", { d: "M9 2v4" }]
], E4 = [
	["path", { d: "M20.925 15.271A9 9 0 0 0 6.636 4.636L4.775 6.497a6 6 0 0 0 0 8.486l.267.267a.5.5 0 0 1 0 .707l-2.416 2.416a1 1 0 1 0 3.001 3l2.42-2.422a.5.5 0 0 1 .708 0l.267.267a6 6 0 0 0 6.03 1.487" }],
	["path", { d: "M3.79 7.79 14 18" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "4"
	}]
], D4 = [
	["path", { d: "M12 3v18" }],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M3 9h18" }],
	["path", { d: "M3 15h18" }]
], O4 = [
	["path", { d: "M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-4.4" }],
	["path", { d: "M7 18h.01" }],
	["rect", {
		x: "3",
		y: "8",
		width: "8",
		height: "14",
		rx: "2"
	}]
], k4 = [["rect", {
	width: "16",
	height: "20",
	x: "4",
	y: "2",
	rx: "2",
	ry: "2"
}], ["line", {
	x1: "12",
	x2: "12.01",
	y1: "18",
	y2: "18"
}]], A4 = [
	["circle", {
		cx: "7",
		cy: "7",
		r: "5"
	}],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}],
	["path", { d: "M12 17h10" }],
	["path", { d: "m3.46 10.54 7.08-7.08" }]
], j4 = [
	["path", { d: "M16 13h6" }],
	["path", { d: "m16.5 6.5-3.914-3.914A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l1.79-1.79" }],
	["path", { d: "M19 10v6" }],
	["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}]
], M4 = [
	["path", { d: "m16.5 6.5-3.914-3.914A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.43 2.43 0 0 0 3.42 0l1.79-1.79" }],
	["path", { d: "m16.5 10.5 5 5" }],
	["path", { d: "m21.5 10.5-5 5" }],
	["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}]
], N4 = [["path", { d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" }], ["circle", {
	cx: "7.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor"
}]], P4 = [
	["path", { d: "M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z" }],
	["path", { d: "M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193" }],
	["circle", {
		cx: "10.5",
		cy: "6.5",
		r: ".5",
		fill: "currentColor"
	}]
], F4 = [["path", { d: "M4 4v16" }]], I4 = [["path", { d: "M4 4v16" }], ["path", { d: "M9 4v16" }]], L4 = [
	["path", { d: "M4 4v16" }],
	["path", { d: "M9 4v16" }],
	["path", { d: "M14 4v16" }]
], R4 = [
	["path", { d: "M4 4v16" }],
	["path", { d: "M9 4v16" }],
	["path", { d: "M14 4v16" }],
	["path", { d: "M19 4v16" }]
], z4 = [
	["path", { d: "M4 4v16" }],
	["path", { d: "M9 4v16" }],
	["path", { d: "M14 4v16" }],
	["path", { d: "M19 4v16" }],
	["path", { d: "M22 6 2 18" }]
], B4 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "6"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], V4 = [
	["path", { d: "m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44" }],
	["path", { d: "m13.56 11.747 4.332-.924" }],
	["path", { d: "m16 21-3.105-6.21" }],
	["path", { d: "M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z" }],
	["path", { d: "m6.158 8.633 1.114 4.456" }],
	["path", { d: "m8 21 3.105-6.21" }],
	["circle", {
		cx: "12",
		cy: "13",
		r: "2"
	}]
], H4 = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}],
	["path", { d: "M2 12A10 10 0 0 0 12 2" }],
	["path", { d: "M22 12a10 10 0 0 0-10 10" }]
], U4 = [
	["circle", {
		cx: "4",
		cy: "4",
		r: "2"
	}],
	["path", { d: "m14 5 3-3 3 3" }],
	["path", { d: "m14 10 3-3 3 3" }],
	["path", { d: "M17 14V2" }],
	["path", { d: "M17 14H7l-5 8h20Z" }],
	["path", { d: "M8 14v8" }],
	["path", { d: "m9 14 5 8" }]
], W4 = [
	["path", { d: "M3.5 21 14 3" }],
	["path", { d: "M20.5 21 10 3" }],
	["path", { d: "M15.5 21 12 15l-3.5 6" }],
	["path", { d: "M2 21h20" }]
], G4 = [["path", { d: "M12 19h8" }], ["path", { d: "m4 17 6-6-6-6" }]], K4 = [
	["path", { d: "M21 7 6.82 21.18a2.83 2.83 0 0 1-3.99-.01 2.83 2.83 0 0 1 0-4L17 3" }],
	["path", { d: "m16 2 6 6" }],
	["path", { d: "M12 16H4" }]
], q4 = [
	["circle", {
		cx: "17",
		cy: "4",
		r: "2"
	}],
	["path", { d: "M15.59 5.41 5.41 15.59" }],
	["circle", {
		cx: "4",
		cy: "17",
		r: "2"
	}],
	["path", { d: "M12 22s-4-9-1.5-11.5S22 12 22 12" }]
], J4 = [
	["path", { d: "M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2" }],
	["path", { d: "M8.5 2h7" }],
	["path", { d: "M14.5 16h-5" }]
], Y4 = [
	["path", { d: "M9 2v17.5A2.5 2.5 0 0 1 6.5 22 2.5 2.5 0 0 1 4 19.5V2" }],
	["path", { d: "M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5V2" }],
	["path", { d: "M3 2h7" }],
	["path", { d: "M14 2h7" }],
	["path", { d: "M9 16H4" }],
	["path", { d: "M20 16h-5" }]
], X4 = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M17 12H7" }],
	["path", { d: "M19 19H5" }]
], Z4 = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M21 12H9" }],
	["path", { d: "M21 19H7" }]
], Q4 = [
	["path", { d: "M3 5h18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M7 19h10" }]
], $4 = [
	["path", { d: "M3 5h18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M11 19h10" }]
], e3 = [
	["path", { d: "M3 5h18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M3 19h10" }]
], t3 = [
	["path", { d: "M3 5h18" }],
	["path", { d: "M3 12h18" }],
	["path", { d: "M3 19h18" }]
], n3 = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M15 12H3" }],
	["path", { d: "M17 19H3" }]
], r3 = [
	["path", { d: "M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6" }],
	["path", { d: "M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7" }],
	["path", { d: "M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1" }],
	["path", { d: "M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1" }],
	["path", { d: "M9 6v12" }]
], i3 = [
	["path", { d: "M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1" }],
	["path", { d: "M7 22h1a4 4 0 0 0 4-4" }],
	["path", { d: "M7 2h1a4 4 0 0 1 4 4" }]
], a3 = [
	["path", { d: "M15 5h6" }],
	["path", { d: "M15 12h6" }],
	["path", { d: "M3 19h18" }],
	["path", { d: "m3 12 3.553-7.724a.5.5 0 0 1 .894 0L11 12" }],
	["path", { d: "M3.92 10h6.16" }]
], o3 = [
	["path", { d: "M12 12H3" }],
	["path", { d: "M21 5H3" }],
	["path", { d: "M21.377 14.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["path", { d: "M8 19H3" }]
], s3 = [
	["path", { d: "M17 5H3" }],
	["path", { d: "M21 12H8" }],
	["path", { d: "M21 19H8" }],
	["path", { d: "M3 12v7" }]
], c3 = [
	["path", { d: "M21 5H3" }],
	["path", { d: "M10 12H3" }],
	["path", { d: "M10 19H3" }],
	["circle", {
		cx: "17",
		cy: "15",
		r: "3"
	}],
	["path", { d: "m21 19-1.9-1.9" }]
], l3 = [
	["path", { d: "m16 16-3 3 3 3" }],
	["path", { d: "M3 12h14.5a1 1 0 0 1 0 7H13" }],
	["path", { d: "M3 19h6" }],
	["path", { d: "M3 5h18" }]
], u3 = [
	["path", { d: "M2 10s3-3 3-8" }],
	["path", { d: "M22 10s-3-3-3-8" }],
	["path", { d: "M10 2c0 4.4-3.6 8-8 8" }],
	["path", { d: "M14 2c0 4.4 3.6 8 8 8" }],
	["path", { d: "M2 10s2 2 2 5" }],
	["path", { d: "M22 10s-2 2-2 5" }],
	["path", { d: "M8 15h8" }],
	["path", { d: "M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1" }],
	["path", { d: "M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1" }]
], d3 = [
	["path", { d: "m10 20-1.25-2.5L6 18" }],
	["path", { d: "M10 4 8.75 6.5 6 6" }],
	["path", { d: "M10.585 15H10" }],
	["path", { d: "M2 12h6.5L10 9" }],
	["path", { d: "M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" }],
	["path", { d: "m4 10 1.5 2L4 14" }],
	["path", { d: "m7 21 3-6-1.5-3" }],
	["path", { d: "m7 3 3 6h2" }]
], f3 = [
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 8a4 4 0 0 0-1.645 7.647" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "m6.34 17.66-1.41 1.41" }]
], p3 = [["path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0" }]], m3 = [["path", { d: "M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88" }], ["path", { d: "M17 14V2" }]], h3 = [["path", { d: "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88" }], ["path", { d: "M7 10v12" }]], g3 = [
	["path", { d: "M12 2v20" }],
	["path", { d: "m21 16-5 5" }],
	["path", { d: "m21 21-5-5" }],
	["path", { d: "M22 12H2" }],
	["path", { d: "M8 3 3 8" }],
	["path", { d: "M8 8 3 3" }],
	["circle", {
		cx: "18.5",
		cy: "5.5",
		r: "2.5"
	}],
	["circle", {
		cx: "5.5",
		cy: "18.5",
		r: "2.5"
	}]
], _3 = [["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }], ["path", { d: "m9 12 2 2 4-4" }]], v3 = [["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }], ["path", { d: "M9 12h6" }]], y3 = [
	["path", { d: "M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }],
	["path", { d: "M9 9h.01" }],
	["path", { d: "m15 9-6 6" }],
	["path", { d: "M15 15h.01" }]
], b3 = [
	["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }],
	["path", { d: "M9 12h6" }],
	["path", { d: "M12 9v6" }]
], x3 = [["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }], ["path", { d: "m9.5 14.5 5-5" }]], S3 = [
	["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }],
	["path", { d: "m9.5 14.5 5-5" }],
	["path", { d: "m9.5 9.5 5 5" }]
], C3 = [
	["path", { d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" }],
	["path", { d: "M13 5v2" }],
	["path", { d: "M13 17v2" }],
	["path", { d: "M13 11v2" }]
], w3 = [
	["path", { d: "M10.5 17h1.227a2 2 0 0 0 1.345-.52L18 12" }],
	["path", { d: "m12 13.5 3.794.506" }],
	["path", { d: "m3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8" }],
	["path", { d: "M6 10V8" }],
	["path", { d: "M6 14v1" }],
	["path", { d: "M6 19v2" }],
	["rect", {
		x: "2",
		y: "8",
		width: "20",
		height: "13",
		rx: "2"
	}]
], T3 = [
	["path", { d: "m3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8" }],
	["path", { d: "M6 10V8" }],
	["path", { d: "M6 14v1" }],
	["path", { d: "M6 19v2" }],
	["rect", {
		x: "2",
		y: "8",
		width: "20",
		height: "13",
		rx: "2"
	}]
], E3 = [
	["path", { d: "M4 12h.01" }],
	["path", { d: "M4 16h.01" }],
	["path", { d: "M4 20h.01" }],
	["path", { d: "M4 4h.01" }],
	["path", { d: "M4 8h.01" }],
	["path", { d: "M9.414 13.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 12z" }],
	["path", { d: "M9.414 21.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 20z" }],
	["path", { d: "M9.414 5.414A2 2 0 0 0 10.828 6H19a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 4z" }]
], D3 = [
	["path", { d: "M10 2h4" }],
	["path", { d: "M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7" }],
	["path", { d: "M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M12 12v-2" }]
], O3 = [
	["path", { d: "M10 2h4" }],
	["path", { d: "M12 14v-4" }],
	["path", { d: "M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6" }],
	["path", { d: "M9 17H4v5" }]
], k3 = [
	["line", {
		x1: "10",
		x2: "14",
		y1: "2",
		y2: "2"
	}],
	["line", {
		x1: "12",
		x2: "15",
		y1: "14",
		y2: "11"
	}],
	["circle", {
		cx: "12",
		cy: "14",
		r: "8"
	}]
], A3 = [["circle", {
	cx: "9",
	cy: "12",
	r: "3"
}], ["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "5",
	rx: "7"
}]], j3 = [["circle", {
	cx: "15",
	cy: "12",
	r: "3"
}], ["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "5",
	rx: "7"
}]], M3 = [["path", { d: "M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18" }], ["path", { d: "M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8" }]], N3 = [
	["path", { d: "M10 15h4" }],
	["path", { d: "m14.5 4.058.571-1.429a1 1 0 0 1 1.3-.558l5 2a1 1 0 0 1 .549.534.88.88 0 0 1 .01.765l-2.332 5.83" }],
	["path", { d: "M15.634 11a2 2 0 0 0-.186-.34l-1.17-1.757 1.31-1.656a2 2 0 0 0-2.109-3.165l-2.032.57-1.17-1.758a2 2 0 0 0-3.664 1.028l-.086 2.11-2.032.568a2 2 0 0 0-.155 3.8l1.617.6" }],
	["path", { d: "M4 12.006A1 1 0 0 1 4.994 11H19a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" }]
], P3 = [
	["path", { d: "M16 12v4" }],
	["path", { d: "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" }],
	["path", { d: "M17 6a2 2 0 0 1 1.414.586l3 3A2 2 0 0 1 22 11v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 .586-1.414l3-3A2 2 0 0 1 7 6z" }],
	["path", { d: "M2 14h20" }],
	["path", { d: "M8 12v4" }]
], F3 = [
	["path", { d: "M11 10h2" }],
	["path", { d: "M19 21V10a7 7 0 0 0-14 0v11" }],
	["path", { d: "M2 21h20" }],
	["path", { d: "M9 14h6" }]
], I3 = [
	["path", { d: "M10 3H8" }],
	["path", { d: "M14.586 11.414 22 4" }],
	["path", { d: "M15 11a8 8 0 0 1-.429.4" }],
	["path", { d: "m2 22 7-7c1.857-1.857 3.714-1.99 5.571-3.6l-1.985-1.986A2 2 0 0 1 14 6a2 2 0 0 1 2-2 2 2 0 0 1 3.262-1.552l2.152 2.138" }],
	["path", { d: "M20 15v4" }],
	["path", { d: "M22 17h-4" }],
	["path", { d: "M4 5v4" }],
	["path", { d: "M6 7H2" }],
	["path", { d: "M9 2v2" }]
], L3 = [["path", { d: "M15 11c-2 2-4 2-6 4l-7 7" }], ["path", { d: "m22 4-7.414 7.414-2-2A2 2 0 0 1 14 6c0-.512.196-1.024.586-1.414A2 2 0 0 1 16 4a2 2 0 0 1 3.262-1.552l2.152 2.138" }]], R3 = [
	["path", { d: "M21 4H3" }],
	["path", { d: "M18 8H6" }],
	["path", { d: "M19 12H9" }],
	["path", { d: "M16 16h-6" }],
	["path", { d: "M11 20H9" }]
], z3 = [["ellipse", {
	cx: "12",
	cy: "11",
	rx: "3",
	ry: "2"
}], ["ellipse", {
	cx: "12",
	cy: "12.5",
	rx: "10",
	ry: "8.5"
}]], B3 = [
	["path", { d: "M12 20v-6" }],
	["path", { d: "M19.656 14H22" }],
	["path", { d: "M2 14h12" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2" }],
	["path", { d: "M9.656 4H20a2 2 0 0 1 2 2v10.344" }]
], V3 = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M2 14h20" }],
	["path", { d: "M12 20v-6" }]
], H3 = [
	["path", { d: "M22 7h-2" }],
	["path", { d: "M6.5 3h11A2.5 2.5 0 0 1 20 5.5V20a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5.5a1 1 0 0 0-5 0V17a1 1 0 0 0 1 1h4" }],
	["path", { d: "M9 7H2" }]
], U3 = [
	["path", { d: "M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z" }],
	["path", { d: "M8 13v9" }],
	["path", { d: "M16 22v-9" }],
	["path", { d: "m9 6 1 7" }],
	["path", { d: "m15 6-1 7" }],
	["path", { d: "M12 6V2" }],
	["path", { d: "M13 2h-2" }]
], W3 = [
	["rect", {
		width: "18",
		height: "12",
		x: "3",
		y: "8",
		rx: "1"
	}],
	["path", { d: "M10 8V5c0-.6-.4-1-1-1H6a1 1 0 0 0-1 1v3" }],
	["path", { d: "M19 8V5c0-.6-.4-1-1-1h-3a1 1 0 0 0-1 1v3" }]
], G3 = [
	["path", { d: "m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20" }],
	["path", { d: "M16 18h-5" }],
	["path", { d: "M18 5a1 1 0 0 0-1 1v5.573" }],
	["path", { d: "M3 4h8.129a1 1 0 0 1 .99.863L13 11.246" }],
	["path", { d: "M4 11V4" }],
	["path", { d: "M7 15h.01" }],
	["path", { d: "M8 10.1V4" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "15",
		r: "5"
	}]
], K3 = [
	["path", { d: "M16.05 10.966a5 2.5 0 0 1-8.1 0" }],
	["path", { d: "m16.923 14.049 4.48 2.04a1 1 0 0 1 .001 1.831l-8.574 3.9a2 2 0 0 1-1.66 0l-8.574-3.91a1 1 0 0 1 0-1.83l4.484-2.04" }],
	["path", { d: "M16.949 14.14a5 2.5 0 1 1-9.9 0L10.063 3.5a2 2 0 0 1 3.874 0z" }],
	["path", { d: "M9.194 6.57a5 2.5 0 0 0 5.61 0" }]
], q3 = [
	["path", { d: "M10 11.341V10" }],
	["path", { d: "M14 13v-3" }],
	["path", { d: "M18 17V8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" }],
	["path", { d: "M22 15v1a1 1 0 0 1-1 1H10" }],
	["path", { d: "M6 11.341V10" }],
	["circle", {
		cx: "8",
		cy: "17",
		r: "2"
	}]
], J3 = [
	["path", { d: "M8 3.1V7a4 4 0 0 0 8 0V3.1" }],
	["path", { d: "m9 15-1-1" }],
	["path", { d: "m15 15 1-1" }],
	["path", { d: "M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z" }],
	["path", { d: "m8 19-2 3" }],
	["path", { d: "m16 19 2 3" }]
], Y3 = [
	["path", { d: "M2 21h20" }],
	["path", { d: "M2 3c4 0 11 0 18 7 2 2 4 7-2 7H2" }],
	["path", { d: "M2 9h3a1 1 0 0 1 0 4H2" }],
	["path", { d: "M9 4c0 4 3 7 11 7" }]
], X3 = [
	["path", { d: "M2 17 17 2" }],
	["path", { d: "m2 14 8 8" }],
	["path", { d: "m5 11 8 8" }],
	["path", { d: "m8 8 8 8" }],
	["path", { d: "m11 5 8 8" }],
	["path", { d: "m14 2 8 8" }],
	["path", { d: "M7 22 22 7" }]
], Z3 = [
	["rect", {
		width: "16",
		height: "16",
		x: "4",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M4 11h16" }],
	["path", { d: "M12 3v8" }],
	["path", { d: "m8 19-2 3" }],
	["path", { d: "m18 22-2-3" }],
	["path", { d: "M8 15h.01" }],
	["path", { d: "M16 15h.01" }]
], Q3 = [
	["path", { d: "M2 22V12a10 10 0 1 1 20 0v10" }],
	["path", { d: "M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8" }],
	["path", { d: "M10 15h.01" }],
	["path", { d: "M14 15h.01" }],
	["path", { d: "M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z" }],
	["path", { d: "m9 19-2 3" }],
	["path", { d: "m15 19 2 3" }]
], $3 = [
	["path", { d: "M12 16v6" }],
	["path", { d: "M14 20h-4" }],
	["path", { d: "M18 2h4v4" }],
	["path", { d: "m2 2 7.17 7.17" }],
	["path", { d: "M2 5.355V2h3.357" }],
	["path", { d: "m22 2-7.17 7.17" }],
	["path", { d: "M8 5 5 8" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}]
], e6 = [
	["path", { d: "M10 11v3.123" }],
	["path", { d: "M12 22c0-1.333.84-2.382 2.31-2.667 1.1-.213 2.236-.889 2.69-1.333" }],
	["path", { d: "M14 11h.01" }],
	["path", { d: "M17 22a4 4 0 0 1-.847-7.91c2.723-.587 3.621-.885 4.568-1.996a.253.253 0 0 1 .426.053c.46 1.067.853 2.459.853 4.353 0 3-2.239 5.5-5 5.5" }],
	["path", { d: "M19 6v2.483" }],
	["path", { d: "M3 6h18" }],
	["path", { d: "M8 22H7a2 2 0 0 1-2-2V6" }],
	["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
], t6 = [
	["path", { d: "M10 11v6" }],
	["path", { d: "M14 17v-3" }],
	["path", { d: "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-1.576.768" }],
	["path", { d: "M19 6v7.344" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M21 6h-9.344" }],
	["path", { d: "M3 6h3" }],
	["path", { d: "M5 6v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" }]
], n6 = [
	["path", { d: "M10 11v6" }],
	["path", { d: "M14 11v6" }],
	["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
	["path", { d: "M3 6h18" }],
	["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
], r6 = [["path", { d: "M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z" }], ["path", { d: "M12 19v3" }]], i6 = [
	["path", { d: "M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4" }],
	["path", { d: "M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3" }],
	["path", { d: "M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35" }],
	["path", { d: "M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14" }]
], a6 = [["path", { d: "m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7z" }], ["path", { d: "M12 22v-3" }]], o6 = [
	["path", { d: "M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0" }],
	["path", { d: "M7 16v6" }],
	["path", { d: "M13 19v3" }],
	["path", { d: "M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" }]
], s6 = [["path", { d: "M16 17h6v-6" }], ["path", { d: "m22 17-8.5-8.5-5 5L2 7" }]], c6 = [
	["path", { d: "M14.828 14.828 21 21" }],
	["path", { d: "M21 16v5h-5" }],
	["path", { d: "m21 3-9 9-4-4-6 6" }],
	["path", { d: "M21 8V3h-5" }]
], l6 = [["path", { d: "M16 7h6v6" }], ["path", { d: "m22 7-8.5 8.5-5-5L2 17" }]], u6 = [
	["path", { d: "M10.17 4.193a2 2 0 0 1 3.666.013" }],
	["path", { d: "M14 21h2" }],
	["path", { d: "m15.874 7.743 1 1.732" }],
	["path", { d: "m18.849 12.952 1 1.732" }],
	["path", { d: "M21.824 18.18a2 2 0 0 1-1.835 2.824" }],
	["path", { d: "M4.024 21a2 2 0 0 1-1.839-2.839" }],
	["path", { d: "m5.136 12.952-1 1.732" }],
	["path", { d: "M8 21h2" }],
	["path", { d: "m8.102 7.743-1 1.732" }]
], d6 = [
	["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
	["path", { d: "M12 9v4" }],
	["path", { d: "M12 17h.01" }]
], f6 = [["path", { d: "M22 18a2 2 0 0 1-2 2H3c-1.1 0-1.3-.6-.4-1.3L20.4 4.3c.9-.7 1.6-.4 1.6.7Z" }]], p6 = [
	["path", { d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" }],
	["path", { d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" }],
	["path", { d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" }],
	["path", { d: "M4 22h16" }],
	["path", { d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" }],
	["path", { d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" }]
], m6 = [["path", { d: "M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }]], h6 = [
	["path", { d: "M14 19V7a2 2 0 0 0-2-2H9" }],
	["path", { d: "M15 19H9" }],
	["path", { d: "M19 19h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14" }],
	["path", { d: "M2 13v5a1 1 0 0 0 1 1h2" }],
	["path", { d: "M4 3 2.15 5.15a.495.495 0 0 0 .35.86h2.15a.47.47 0 0 1 .35.86L3 9.02" }],
	["circle", {
		cx: "17",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "19",
		r: "2"
	}]
], g6 = [
	["path", { d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" }],
	["path", { d: "M15 18H9" }],
	["path", { d: "M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" }],
	["circle", {
		cx: "17",
		cy: "18",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "18",
		r: "2"
	}]
], _6 = [
	["path", { d: "M15 18v3a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-3" }],
	["path", { d: "M17 2a2 2 0 0 1 1.6 3.2A8 8 0 0 0 17 10v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6a8 8 0 0 0-1.6-4.8A2 2 0 0 1 7 2z" }],
	["path", { d: "M7 10a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" }]
], v6 = [
	["path", { d: "m14 10-8 4" }],
	["path", { d: "M14 5 6 9" }],
	["path", { d: "M18 12a8 8 0 0 1-7.003 7.937c-.547.07-.997-.385-.997-.937V4" }]
], y6 = [
	["path", { d: "m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4z" }],
	["path", { d: "M4.82 7.9 8 10" }],
	["path", { d: "M15.18 7.9 12 10" }],
	["path", { d: "M16.93 10H20a2 2 0 0 1 0 4H2" }]
], b6 = [
	["path", { d: "M10 12.01h.01" }],
	["path", { d: "M18 8v4a8 8 0 0 1-1.07 4" }],
	["circle", {
		cx: "10",
		cy: "12",
		r: "4"
	}],
	["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2"
	}]
], x6 = [
	["path", { d: "M15.033 9.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56V7.648a.645.645 0 0 1 .967-.56z" }],
	["path", { d: "M7 21h10" }],
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}]
], S6 = [["path", { d: "M7 21h10" }], ["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "3",
	rx: "2"
}]], C6 = [["path", { d: "m17 2-5 5-5-5" }], ["rect", {
	width: "20",
	height: "15",
	x: "2",
	y: "7",
	rx: "2"
}]], w6 = [["path", { d: "M14 16.5a.5.5 0 0 0 .5.5h.5a2 2 0 0 1 0 4H9a2 2 0 0 1 0-4h.5a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V8a2 2 0 0 1-4 0V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-4 0v-.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5Z" }]], T6 = [
	["path", { d: "M12 4v16" }],
	["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }],
	["path", { d: "M9 20h6" }]
], E6 = [
	["path", { d: "M12 13v7a2 2 0 0 0 4 0" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M18.656 13h2.336a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-12.07-7.51" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M5.961 5.957a10.28 10.28 0 0 0-3.922 5.769A1 1 0 0 0 3 13h10" }]
], D6 = [
	["path", { d: "M12 13v7a2 2 0 0 0 4 0" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z" }]
], O6 = [["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }], ["line", {
	x1: "4",
	x2: "20",
	y1: "20",
	y2: "20"
}]], k6 = [["path", { d: "M9 14 4 9l5-5" }], ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }]], A6 = [
	["path", { d: "M21 17a9 9 0 0 0-15-6.7L3 13" }],
	["path", { d: "M3 7v6h6" }],
	["circle", {
		cx: "12",
		cy: "17",
		r: "1"
	}]
], j6 = [["path", { d: "M3 7v6h6" }], ["path", { d: "M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" }]], M6 = [["rect", {
	x: "11",
	y: "14",
	width: "10",
	height: "7",
	rx: "2"
}], ["rect", {
	x: "3",
	y: "3",
	width: "10",
	height: "7",
	rx: "2"
}]], N6 = [
	["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3" }],
	["path", { d: "M18 12h.01" }],
	["path", { d: "M18 16h.01" }],
	["path", { d: "M22 7a1 1 0 0 0-1-1h-2a2 2 0 0 1-1.143-.359L13.143 2.36a2 2 0 0 0-2.286-.001L6.143 5.64A2 2 0 0 1 5 6H3a1 1 0 0 0-1 1v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2z" }],
	["path", { d: "M6 12h.01" }],
	["path", { d: "M6 16h.01" }],
	["circle", {
		cx: "12",
		cy: "10",
		r: "2"
	}]
], P6 = [
	["path", { d: "m19 5 3-3" }],
	["path", { d: "m2 22 3-3" }],
	["path", { d: "M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" }],
	["path", { d: "M7.5 13.5 10 11" }],
	["path", { d: "M10.5 16.5 13 14" }],
	["path", { d: "m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z" }]
], F6 = [
	["path", { d: "M12 3v12" }],
	["path", { d: "m17 8-5-5-5 5" }],
	["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }]
], I6 = [["path", { d: "M6 12h12" }], ["rect", {
	x: "2",
	y: "8",
	width: "20",
	height: "8",
	rx: "4"
}]], L6 = [
	["circle", {
		cx: "10",
		cy: "7",
		r: "1"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "1"
	}],
	["path", { d: "M4.7 19.3 19 5" }],
	["path", { d: "m21 3-3 1 2 2Z" }],
	["path", { d: "M9.26 7.68 5 12l2 5" }],
	["path", { d: "m10 14 5 2 3.5-3.5" }],
	["path", { d: "m18 12 1-1 1 1-1 1Z" }]
], R6 = [
	["path", { d: "m16 11 2 2 4-4" }],
	["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}]
], z6 = [
	["path", { d: "M10 15H6a4 4 0 0 0-4 4v2" }],
	["path", { d: "m14.305 16.53.923-.382" }],
	["path", { d: "m15.228 13.852-.923-.383" }],
	["path", { d: "m16.852 12.228-.383-.923" }],
	["path", { d: "m16.852 17.772-.383.924" }],
	["path", { d: "m19.148 12.228.383-.923" }],
	["path", { d: "m19.53 18.696-.382-.924" }],
	["path", { d: "m20.772 13.852.924-.383" }],
	["path", { d: "m20.772 16.148.924.383" }],
	["circle", {
		cx: "18",
		cy: "15",
		r: "3"
	}],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}]
], B6 = [
	["path", { d: "M15 15H9a4 4 0 0 0-4 4v2" }],
	["path", { d: "M18.988 13v4" }],
	["path", { d: "M18.988 21h.01" }],
	["circle", {
		cx: "12",
		cy: "7",
		r: "4"
	}]
], V6 = [
	["path", { d: "M17 21v-1a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v1" }],
	["path", { d: "M19 10h1a2 2 0 0 1 2 2v1" }],
	["path", { d: "M5 10H4a2 2 0 0 0-2 2v1" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "3"
	}],
	["circle", {
		cx: "18",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "6",
		cy: "4",
		r: "2"
	}]
], H6 = [
	["path", { d: "M20 11v6" }],
	["path", { d: "M20 13h2" }],
	["path", { d: "M3 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 2.072.578" }],
	["circle", {
		cx: "10",
		cy: "7",
		r: "4"
	}],
	["circle", {
		cx: "20",
		cy: "19",
		r: "2"
	}]
], U6 = [
	["path", { d: "M19 16v-2a2 2 0 0 0-4 0v2" }],
	["path", { d: "M9.5 15H7a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "10",
		cy: "7",
		r: "4"
	}],
	["rect", {
		x: "13",
		y: "16",
		width: "8",
		height: "5",
		rx: ".899"
	}]
], W6 = [
	["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "11",
		y2: "11"
	}]
], G6 = [
	["path", { d: "M11.5 15H7a4 4 0 0 0-4 4v2" }],
	["path", { d: "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["circle", {
		cx: "10",
		cy: "7",
		r: "4"
	}]
], K6 = [
	["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}],
	["line", {
		x1: "19",
		x2: "19",
		y1: "8",
		y2: "14"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "11",
		y2: "11"
	}]
], q6 = [
	["path", { d: "m19 16-3 3" }],
	["path", { d: "M2 21a8 8 0 0 1 12.664-6.5" }],
	["path", { d: "M22 19h-6l3 3" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}]
], J6 = [
	["path", { d: "M17 15.5v1.7l1 .625" }],
	["path", { d: "M2 21a8 8 0 0 1 6.898-7.924" }],
	["path", { d: "M8.987 12.897a5 5 0 1 1 6.008-4.673" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "5"
	}]
], Y6 = [
	["path", { d: "M2 21a8 8 0 0 1 13.292-6" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["path", { d: "m16 19 2 2 4-4" }]
], X6 = [
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "M2 21a8 8 0 0 1 10.434-7.62" }],
	["path", { d: "m20.772 16.852.924-.383" }],
	["path", { d: "m20.772 19.148.924.383" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], Z6 = [
	["path", { d: "M19.99 13v4" }],
	["path", { d: "M19.99 21H20" }],
	["path", { d: "M4 21a8 8 0 0 1 11.99-6.934" }],
	["circle", {
		cx: "12",
		cy: "8",
		r: "5"
	}]
], Q6 = [
	["path", { d: "M17 21a5 5 0 0 0-10 0" }],
	["path", { d: "M22 10.5a3.5 3.5 0 0 0-5.507-2.868" }],
	["path", { d: "M7.507 7.632A3.5 3.5 0 0 0 2 10.5" }],
	["circle", {
		cx: "12",
		cy: "13",
		r: "3"
	}],
	["circle", {
		cx: "18.5",
		cy: "4.5",
		r: "2.5"
	}],
	["circle", {
		cx: "5.5",
		cy: "4.5",
		r: "2.5"
	}]
], $6 = [
	["path", { d: "M19 11v6" }],
	["path", { d: "M19 13h2" }],
	["path", { d: "M2 21a8 8 0 0 1 12.868-6.349" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["circle", {
		cx: "19",
		cy: "19",
		r: "2"
	}]
], e8 = [
	["path", { d: "M2 21a8 8 0 0 1 13.292-6" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["path", { d: "M22 19h-6" }]
], t8 = [
	["path", { d: "M2 21a8 8 0 0 1 10.821-7.487" }],
	["path", { d: "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}]
], n8 = [
	["path", { d: "M2 21a8 8 0 0 1 13.292-6" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["path", { d: "M19 16v6" }],
	["path", { d: "M22 19h-6" }]
], r8 = [
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["path", { d: "M2 21a8 8 0 0 1 10.434-7.62" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}],
	["path", { d: "m22 22-1.9-1.9" }]
], i8 = [["path", { d: "M2 21a8 8 0 0 1 8-8 5 5 0 1 1 4.845-3.759" }], ["path", { d: "M22 17.5c0 2.5-1.75 3.75-3.83 4.474a.5.5 0 0 1-.335-.005C15.75 21.25 14 20 14 17.5V14a.5.5 0 0 1 .5-.499c1 0 2.25-.6 3.12-1.36a.6.6 0 0 1 .76-.001c.875.765 2.12 1.36 3.12 1.36a.5.5 0 0 1 .5.5z" }]], a8 = [
	["path", { d: "M16.051 12.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.867l-1.156-1.152a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z" }],
	["path", { d: "M2 21a8 8 0 0 1 6.778-7.905" }],
	["path", { d: "M8.927 12.885a5 5 0 1 1 6.061-4.535" }]
], o8 = [
	["path", { d: "m16.5 16.5 5 5" }],
	["path", { d: "M2 21a8 8 0 0 1 11.531-7.18" }],
	["path", { d: "m21.5 16.5-5 5" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}]
], s8 = [
	["path", { d: "M12 21a2 2.5 0 0 1 4 0" }],
	["path", { d: "M14 13.258V18.5" }],
	["path", { d: "M20 21a8 8 0 0 0-16 0" }],
	["path", { d: "M8 14.08V19" }],
	["circle", {
		cx: "12",
		cy: "8",
		r: "5"
	}]
], c8 = [["circle", {
	cx: "12",
	cy: "8",
	r: "5"
}], ["path", { d: "M20 21a8 8 0 0 0-16 0" }]], l8 = [
	["circle", {
		cx: "10",
		cy: "7",
		r: "4"
	}],
	["path", { d: "M10.3 15H7a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "3"
	}],
	["path", { d: "m21 21-1.9-1.9" }]
], u8 = [
	["path", { d: "M10 15H6a4 4 0 0 0-4 4v2" }],
	["path", { d: "M22 17.5c0 2.499-1.75 3.749-3.83 4.474a.5.5 0 0 1-.335-.005c-2.085-.72-3.835-1.97-3.835-4.47V14a.5.5 0 0 1 .5-.499c1 0 2.25-.6 3.12-1.36a.6.6 0 0 1 .76-.001c.875.765 2.12 1.36 3.12 1.36a.5.5 0 0 1 .5.5z" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}]
], d8 = [
	["path", { d: "M16.051 12.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.866l-1.156-1.153a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z" }],
	["path", { d: "M8 15H7a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "10",
		cy: "7",
		r: "4"
	}]
], f8 = [
	["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}],
	["line", {
		x1: "17",
		x2: "22",
		y1: "8",
		y2: "13"
	}],
	["line", {
		x1: "22",
		x2: "17",
		y1: "8",
		y2: "13"
	}]
], p8 = [["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }], ["circle", {
	cx: "12",
	cy: "7",
	r: "4"
}]], m8 = [
	["path", { d: "M12.925 3.047a9 9 0 0 1 7.616 6.11" }],
	["path", { d: "M13 22a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" }],
	["path", { d: "M3 12a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" }],
	["path", { d: "M3.889 15.9a9 9 0 0 0 5.247 4.632" }],
	["circle", {
		cx: "17",
		cy: "14",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "4",
		r: "2"
	}]
], h8 = [
	["path", { d: "M20.453 8.911a9 9 0 0 0-6.696-5.738" }],
	["path", { d: "M21 22a4 4 0 0 0-8 0" }],
	["path", { d: "M3 12a4 4 0 0 1 7.963-.543" }],
	["path", { d: "M3.889 15.9a9 9 0 0 0 5.247 4.632" }],
	["circle", {
		cx: "17",
		cy: "15",
		r: "3"
	}],
	["circle", {
		cx: "7",
		cy: "5",
		r: "3"
	}]
], g8 = [
	["path", { d: "M18 21a8 8 0 0 0-16 0" }],
	["circle", {
		cx: "10",
		cy: "8",
		r: "5"
	}],
	["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }]
], _8 = [
	["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
	["path", { d: "M16 3.128a4 4 0 0 1 0 7.744" }],
	["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4"
	}]
], v8 = [
	["path", { d: "m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8" }],
	["path", { d: "M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0zm0 0 7 7" }],
	["path", { d: "m2.1 21.8 6.4-6.3" }],
	["path", { d: "m19 5-7 7" }]
], y8 = [
	["path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" }],
	["path", { d: "M7 2v20" }],
	["path", { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" }]
], b8 = [
	["path", { d: "M12 2v20" }],
	["path", { d: "M2 5h20" }],
	["path", { d: "M3 3v2" }],
	["path", { d: "M7 3v2" }],
	["path", { d: "M17 3v2" }],
	["path", { d: "M21 3v2" }],
	["path", { d: "m19 5-7 7-7-7" }]
], x8 = [
	["path", { d: "M13 6v5a1 1 0 0 0 1 1h6.102a1 1 0 0 1 .712.298l.898.91a1 1 0 0 1 .288.702V17a1 1 0 0 1-1 1h-3" }],
	["path", { d: "M5 18H3a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2h12c1.1 0 2.1.8 2.4 1.8l1.176 4.2" }],
	["path", { d: "M9 18h5" }],
	["circle", {
		cx: "16",
		cy: "18",
		r: "2"
	}],
	["circle", {
		cx: "7",
		cy: "18",
		r: "2"
	}]
], S8 = [
	["path", { d: "M8 21s-4-3-4-9 4-9 4-9" }],
	["path", { d: "M16 3s4 3 4 9-4 9-4 9" }],
	["line", {
		x1: "15",
		x2: "9",
		y1: "9",
		y2: "15"
	}],
	["line", {
		x1: "9",
		x2: "15",
		y1: "9",
		y2: "15"
	}]
], C8 = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}],
	["path", { d: "m7.9 7.9 2.7 2.7" }],
	["circle", {
		cx: "16.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor"
	}],
	["path", { d: "m13.4 10.6 2.7-2.7" }],
	["circle", {
		cx: "7.5",
		cy: "16.5",
		r: ".5",
		fill: "currentColor"
	}],
	["path", { d: "m7.9 16.1 2.7-2.7" }],
	["circle", {
		cx: "16.5",
		cy: "16.5",
		r: ".5",
		fill: "currentColor"
	}],
	["path", { d: "m13.4 13.4 2.7 2.7" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2"
	}]
], w8 = [
	["path", { d: "m12.828 4.813 5.344 2.375" }],
	["path", { d: "m15.769 18.153 3.461-8.306" }],
	["path", { d: "m5.687 14.074 7.625 4.852" }],
	["path", { d: "M9.772 5.579 5.228 11.42" }],
	["circle", {
		cx: "11",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "15",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "8",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "13",
		r: "2"
	}]
], T8 = [
	["path", { d: "M17.055 4.533a24 24 0 0 0-10.11 0" }],
	["path", { d: "M19.467 17.055a24 24 0 0 0 0-10.11" }],
	["path", { d: "M4.533 6.945a24 24 0 0 0 0 10.11" }],
	["path", { d: "M6.945 19.467a24 24 0 0 0 10.11 0" }],
	["circle", {
		cx: "19",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "19",
		cy: "5",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "19",
		r: "2"
	}],
	["circle", {
		cx: "5",
		cy: "5",
		r: "2"
	}]
], E8 = [
	["path", { d: "M16 8q6 0 6-6-6 0-6 6" }],
	["path", { d: "M17.41 3.59a10 10 0 1 0 3 3" }],
	["path", { d: "M2 2a26.6 26.6 0 0 1 10 20c.9-6.82 1.5-9.5 4-14" }]
], D8 = [
	["path", { d: "M18 11c-1.5 0-2.5.5-3 2" }],
	["path", { d: "M4 6a2 2 0 0 0-2 2v4a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5V8a2 2 0 0 0-2-2h-3a8 8 0 0 0-5 2 8 8 0 0 0-5-2z" }],
	["path", { d: "M6 11c1.5 0 2.5.5 3 2" }]
], O8 = [
	["path", { d: "M10 20h4" }],
	["path", { d: "M12 16v6" }],
	["path", { d: "M17 2h4v4" }],
	["path", { d: "m21 2-5.46 5.46" }],
	["circle", {
		cx: "12",
		cy: "11",
		r: "5"
	}]
], k8 = [
	["path", { d: "M12 15v7" }],
	["path", { d: "M9 19h6" }],
	["circle", {
		cx: "12",
		cy: "9",
		r: "6"
	}]
], A8 = [
	["path", { d: "M10.657 5H14a2 2 0 0 1 2 2v3.343" }],
	["path", { d: "M16 16v1a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m2 8 2 2-2 2 2 2-2 2" }],
	["path", { d: "m22 8-2 2 2 2-2 2 2 2" }]
], j8 = [
	["path", { d: "m2 8 2 2-2 2 2 2-2 2" }],
	["path", { d: "m22 8-2 2 2 2-2 2 2 2" }],
	["rect", {
		x: "8",
		y: "5",
		width: "8",
		height: "14",
		rx: "2"
	}]
], M8 = [
	["path", { d: "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" }],
	["path", { d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" }],
	["path", { d: "m2 2 20 20" }]
], N8 = [
	["rect", {
		width: "20",
		height: "16",
		x: "2",
		y: "4",
		rx: "2"
	}],
	["path", { d: "M2 8h20" }],
	["circle", {
		cx: "8",
		cy: "14",
		r: "2"
	}],
	["path", { d: "M8 12h8" }],
	["circle", {
		cx: "16",
		cy: "14",
		r: "2"
	}]
], P8 = [["path", { d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }], ["rect", {
	x: "2",
	y: "6",
	width: "14",
	height: "12",
	rx: "2"
}]], F8 = [
	["path", { d: "M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2" }],
	["path", { d: "M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "1"
	}],
	["path", { d: "M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0" }]
], I8 = [
	["path", { d: "M10.01 10h.01" }],
	["path", { d: "M12 14.991h.01" }],
	["path", { d: "M12 22v-3" }],
	["path", { d: "M12 2v3" }],
	["path", { d: "M13 22h-2" }],
	["path", { d: "M13 2h-2" }],
	["path", { d: "m16.5 19.794-1-1.733" }],
	["path", { d: "m16.5 4.205-1 1.732" }],
	["path", { d: "M18.891 13.235a7 7 0 0 0-8.126-8.126" }],
	["path", { d: "m19.794 7.5-1.732 1" }],
	["path", { d: "M2 12h3" }],
	["path", { d: "M2 13v-2" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M22 12h-3" }],
	["path", { d: "M22 13v-2" }],
	["path", { d: "m4.206 16.5 1.732-1" }],
	["path", { d: "m4.206 7.5 1.732 1" }],
	["path", { d: "M7.05 7.05a7 7 0 0 0 9.9 9.9" }],
	["path", { d: "m7.5 19.794 1-1.733" }],
	["path", { d: "M9 12h.01" }]
], L8 = [
	["path", { d: "M12 14.991h.01" }],
	["path", { d: "M12 22v-3" }],
	["path", { d: "M12 2v3" }],
	["path", { d: "M13 22h-2" }],
	["path", { d: "M13 2h-2" }],
	["path", { d: "M13.99 10H14" }],
	["path", { d: "m16.5 19.794-1-1.733" }],
	["path", { d: "m16.5 4.205-1 1.732" }],
	["path", { d: "m19.794 16.5-1.732-1" }],
	["path", { d: "m19.794 7.5-1.732 1" }],
	["path", { d: "M2 12h3" }],
	["path", { d: "M2 13v-2" }],
	["path", { d: "M22 12h-3" }],
	["path", { d: "M22 13v-2" }],
	["path", { d: "m4.206 16.5 1.732-1" }],
	["path", { d: "m4.206 7.5 1.732 1" }],
	["path", { d: "m7.5 19.794 1-1.733" }],
	["path", { d: "m7.5 4.205 1 1.732" }],
	["path", { d: "M9 12h.01" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "7"
	}]
], R8 = [
	["circle", {
		cx: "6",
		cy: "12",
		r: "4"
	}],
	["circle", {
		cx: "18",
		cy: "12",
		r: "4"
	}],
	["line", {
		x1: "6",
		x2: "18",
		y1: "16",
		y2: "16"
	}]
], z8 = [
	["path", { d: "M12 5V2" }],
	["path", { d: "M19 3a3 3 0 0 0-2.83 2" }],
	["path", { d: "M2 22c1.817-2.18 3.378-4.49 4.551-7a24.6 24.6 0 0 0 1.794-5.316.856.856 0 0 1 1.26-.566l.88.472a3 3 0 0 0 3.03 0l.878-.47a.856.856 0 0 1 1.261.565A25 25 0 0 0 17.942 16c1.104 2.127 2.485 4.112 4.058 6" }],
	["path", { d: "M5 3a3 3 0 0 1 2.83 2" }],
	["path", { d: "M6.551 15H9a2 2 0 0 1 2 2v1a2 2 0 0 0 4 0v-1a1 1 0 0 1 1-1h1.942" }]
], B8 = [
	["path", { d: "M11 7a16 16 20 0 1 10.98 4.362" }],
	["path", { d: "M12 12a13 13 0 0 1-8.66 5" }],
	["path", { d: "M16.83 13.634a16 16 0 0 1-9.267 7.328" }],
	["path", { d: "M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10" }],
	["path", { d: "M8.17 15.366a16 16 0 0 1-1.713-11.69" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10"
	}]
], V8 = [["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }], ["path", { d: "M16 9a5 5 0 0 1 0 6" }]], H8 = [
	["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }],
	["path", { d: "M16 9a5 5 0 0 1 0 6" }],
	["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728" }]
], U8 = [
	["path", { d: "M16 9a5 5 0 0 1 .95 2.293" }],
	["path", { d: "M19.364 5.636a9 9 0 0 1 1.889 9.96" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" }],
	["path", { d: "M9.828 4.172A.686.686 0 0 1 11 4.657v.686" }]
], W8 = [
	["path", { d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" }],
	["path", { d: "m16.5 14.5 5-5" }],
	["path", { d: "m16.5 9.5 5 5" }]
], G8 = [["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }]], K8 = [
	["path", { d: "m9 12 2 2 4-4" }],
	["path", { d: "M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5z" }],
	["path", { d: "M22 19H2" }]
], q8 = [
	["path", { d: "M3 11h3.75a2 2 0 0 1 1.6.8l.45.6a4 4 0 0 0 6.4 0l.45-.6a2 2 0 0 1 1.6-.8H21" }],
	["path", { d: "M3 7h18" }],
	["rect", {
		x: "3",
		y: "3",
		width: "18",
		height: "18",
		rx: "2"
	}]
], J8 = [["path", { d: "M17 14h.01" }], ["path", { d: "M7 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14" }]], Y8 = [["path", { d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }], ["path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" }]], X8 = [
	["path", { d: "M12 17v4" }],
	["path", { d: "M8 21h8" }],
	["path", { d: "m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15" }],
	["circle", {
		cx: "8",
		cy: "9",
		r: "2"
	}],
	["rect", {
		x: "2",
		y: "3",
		width: "20",
		height: "14",
		rx: "2"
	}]
], Z8 = [
	["path", { d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" }],
	["path", { d: "m14 7 3 3" }],
	["path", { d: "M5 6v4" }],
	["path", { d: "M19 14v4" }],
	["path", { d: "M10 2v2" }],
	["path", { d: "M7 8H3" }],
	["path", { d: "M21 16h-4" }],
	["path", { d: "M11 3H9" }]
], Q8 = [
	["path", { d: "M15 4V2" }],
	["path", { d: "M15 16v-2" }],
	["path", { d: "M8 9h2" }],
	["path", { d: "M20 9h2" }],
	["path", { d: "M17.8 11.8 19 13" }],
	["path", { d: "M15 9h.01" }],
	["path", { d: "M17.8 6.2 19 5" }],
	["path", { d: "m3 21 9-9" }],
	["path", { d: "M12.2 6.2 11 5" }]
], $8 = [
	["path", { d: "M2 11V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8v3" }],
	["path", { d: "M6 11v-1a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" }],
	["path", { d: "M2 16q2.5 2 5 0t5 0 5 0 5 0" }],
	["path", { d: "M2 21q2.5 2 5 0t5 0 5 0 5 0" }]
], e5 = [
	["path", { d: "M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11" }],
	["path", { d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z" }],
	["path", { d: "M6 13h12" }],
	["path", { d: "M6 17h12" }]
], t5 = [
	["path", { d: "M3 6h3" }],
	["path", { d: "M17 6h.01" }],
	["rect", {
		width: "18",
		height: "20",
		x: "3",
		y: "2",
		rx: "2"
	}],
	["circle", {
		cx: "12",
		cy: "13",
		r: "5"
	}],
	["path", { d: "M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5" }]
], n5 = [
	["path", { d: "M12 10v2.2l1.6 1" }],
	["path", { d: "m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" }],
	["path", { d: "m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" }],
	["circle", {
		cx: "12",
		cy: "12",
		r: "6"
	}]
], r5 = [
	["path", { d: "M12 3v6l3-3" }],
	["path", { d: "M2 14c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "m9 6 3 3" }]
], i5 = [
	["path", { d: "M12 3v6" }],
	["path", { d: "M2 14c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "m9 6 3-3 3 3" }]
], a5 = [
	["path", { d: "M2 12q2.5 2 5 0t5 0 5 0 5 0" }],
	["path", { d: "M2 19q2.5 2 5 0t5 0 5 0 5 0" }],
	["path", { d: "M2 5q2.5 2 5 0t5 0 5 0 5 0" }]
], o5 = [
	["path", { d: "M19 5a2 2 0 0 0-2 2v11" }],
	["path", { d: "M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" }],
	["path", { d: "M7 13h10" }],
	["path", { d: "M7 9h10" }],
	["path", { d: "M9 5a2 2 0 0 0-2 2v11" }]
], s5 = [
	["path", { d: "M12 2q2 2.5 0 5t0 5 0 5 0 5" }],
	["path", { d: "M19 2q2 2.5 0 5t0 5 0 5 0 5" }],
	["path", { d: "M5 2q2 2.5 0 5t0 5 0 5 0 5" }]
], c5 = [
	["path", { d: "m10.586 5.414-5.172 5.172" }],
	["path", { d: "m18.586 13.414-5.172 5.172" }],
	["path", { d: "M6 12h12" }],
	["circle", {
		cx: "12",
		cy: "20",
		r: "2"
	}],
	["circle", {
		cx: "12",
		cy: "4",
		r: "2"
	}],
	["circle", {
		cx: "20",
		cy: "12",
		r: "2"
	}],
	["circle", {
		cx: "4",
		cy: "12",
		r: "2"
	}]
], l5 = [
	["path", { d: "M12 22v-4" }],
	["path", { d: "M12.754 7.096a3 3 0 0 1 2.15 2.15" }],
	["path", { d: "M12.863 12.873a3 3 0 0 1-3.736-3.735" }],
	["path", { d: "M16.566 16.57A8 8 0 0 1 5.43 5.433" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "M7 22h10" }],
	["path", { d: "M8.478 2.817a8 8 0 0 1 10.705 10.705" }]
], u5 = [
	["circle", {
		cx: "12",
		cy: "10",
		r: "8"
	}],
	["circle", {
		cx: "12",
		cy: "10",
		r: "3"
	}],
	["path", { d: "M7 22h10" }],
	["path", { d: "M12 22v-4" }]
], d5 = [
	["path", { d: "M17 17h-5c-1.09-.02-1.94.92-2.5 1.9A3 3 0 1 1 2.57 15" }],
	["path", { d: "M9 3.4a4 4 0 0 1 6.52.66" }],
	["path", { d: "m6 17 3.1-5.8a2.5 2.5 0 0 0 .057-2.05" }],
	["path", { d: "M20.3 20.3a4 4 0 0 1-2.3.7" }],
	["path", { d: "M18.6 13a4 4 0 0 1 3.357 3.414" }],
	["path", { d: "m12 6 .6 1" }],
	["path", { d: "m2 2 20 20" }]
], f5 = [
	["path", { d: "M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" }],
	["path", { d: "m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" }],
	["path", { d: "m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" }]
], p5 = [
	["path", { d: "M6.5 8a2 2 0 0 0-1.906 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8z" }],
	["path", { d: "M7.999 15a2.5 2.5 0 0 1 4 0 2.5 2.5 0 0 0 4 0" }],
	["circle", {
		cx: "12",
		cy: "5",
		r: "3"
	}]
], m5 = [["circle", {
	cx: "12",
	cy: "5",
	r: "3"
}], ["path", { d: "M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z" }]], h5 = [
	["path", { d: "m2 22 10-10" }],
	["path", { d: "m16 8-1.17 1.17" }],
	["path", { d: "M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94" }],
	["path", { d: "m8 8-.53.53a3.5 3.5 0 0 0 0 4.94L9 15l1.53-1.53c.55-.55.88-1.25.98-1.97" }],
	["path", { d: "M10.91 5.26c.15-.26.34-.51.56-.73L13 3l1.53 1.53a3.5 3.5 0 0 1 .28 4.62" }],
	["path", { d: "M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4" }],
	["path", { d: "M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0" }],
	["path", { d: "m16 16-.53.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 1.97-.98" }],
	["path", { d: "M18.74 13.09c.26-.15.51-.34.73-.56L21 11l-1.53-1.53a3.5 3.5 0 0 0-4.62-.28" }],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], g5 = [
	["path", { d: "M2 22 16 8" }],
	["path", { d: "M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94" }],
	["path", { d: "M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94" }],
	["path", { d: "M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94" }],
	["path", { d: "M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4" }],
	["path", { d: "M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0" }],
	["path", { d: "M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0" }],
	["path", { d: "M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0" }]
], _5 = [["path", { d: "M10 6v4" }], ["path", { d: "M21 6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.675A7 7 0 1 1 9 6z" }]], v5 = [
	["circle", {
		cx: "7",
		cy: "12",
		r: "3"
	}],
	["path", { d: "M10 9v6" }],
	["circle", {
		cx: "17",
		cy: "12",
		r: "3"
	}],
	["path", { d: "M14 7v8" }],
	["path", { d: "M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1" }]
], y5 = [
	["path", { d: "m14.305 19.53.923-.382" }],
	["path", { d: "m15.228 16.852-.923-.383" }],
	["path", { d: "m16.852 15.228-.383-.923" }],
	["path", { d: "m16.852 20.772-.383.924" }],
	["path", { d: "m19.148 15.228.383-.923" }],
	["path", { d: "m19.53 21.696-.382-.924" }],
	["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
	["path", { d: "m20.772 16.852.924-.383" }],
	["path", { d: "m20.772 19.148.924.383" }],
	["path", { d: "M5 12.859a10 10 0 0 1 10.18-2.342" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 1.998-1.2" }],
	["circle", {
		cx: "18",
		cy: "18",
		r: "3"
	}]
], b5 = [
	["path", { d: "M12 20h.01" }],
	["path", { d: "M5 12.859a10 10 0 0 1 14 0" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }]
], x5 = [
	["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
	["path", { d: "M20 16v-2a2 2 0 0 0-4 0v2" }],
	["path", { d: "M5 12.859a10 10 0 0 1 8.436-2.756" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 1.794-1.13" }],
	["rect", {
		x: "14",
		y: "16",
		width: "8",
		height: "5",
		rx: "1"
	}]
], S5 = [["path", { d: "M12 20h.01" }], ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }]], C5 = [
	["path", { d: "M12 20h.01" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }],
	["path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69" }],
	["path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523" }],
	["path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643" }],
	["path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764" }],
	["path", { d: "m2 2 20 20" }]
], w5 = [
	["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
	["path", { d: "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" }],
	["path", { d: "M5 12.859a10 10 0 0 1 10.5-2.222" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 3-1.406" }]
], T5 = [
	["path", { d: "M11.965 10.105v4L13.5 12.5a5 5 0 0 1 8 1.5" }],
	["path", { d: "M11.965 14.105h4" }],
	["path", { d: "M17.965 18.105h4L20.43 19.71a5 5 0 0 1-8-1.5" }],
	["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
	["path", { d: "M21.965 22.105v-4" }],
	["path", { d: "M5 12.86a10 10 0 0 1 3-2.032" }],
	["path", { d: "M8.5 16.429h.01" }]
], E5 = [["path", { d: "M12 20h.01" }]], D5 = [
	["path", { d: "M12 20h.01" }],
	["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
	["path", { d: "M5 12.859a10 10 0 0 1 14 0" }],
	["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }]
], O5 = [
	["path", { d: "M11 3v6" }],
	["path", { d: "M12.8 20.6A2 2 0 1 0 14 17H2" }],
	["path", { d: "M17.5 9a2.5 2.5 0 1 1 2 4H2" }],
	["path", { d: "m8 6 3 3 3-3" }]
], k5 = [
	["path", { d: "M11 3v6" }],
	["path", { d: "M12.8 20.6A2 2 0 1 0 14 17H2" }],
	["path", { d: "M17.5 9a2.5 2.5 0 1 1 2 4H2" }],
	["path", { d: "m8 6 3-3 3 3" }]
], A5 = [
	["path", { d: "M12.8 19.6A2 2 0 1 0 14 16H2" }],
	["path", { d: "M17.5 8a2.5 2.5 0 1 1 2 4H2" }],
	["path", { d: "M9.8 4.4A2 2 0 1 1 11 8H2" }]
], j5 = [
	["path", { d: "M8 22h8" }],
	["path", { d: "M7 10h3m7 0h-1.343" }],
	["path", { d: "M12 15v7" }],
	["path", { d: "M7.307 7.307A12.3 12.3 0 0 0 7 10a5 5 0 0 0 7.391 4.391M8.638 2.981Q8.807 2.511 9 2h6c1.5 4 2 6 2 8q-.001.613-.145 1.198" }],
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22"
	}]
], M5 = [
	["path", { d: "M8 22h8" }],
	["path", { d: "M7 10h10" }],
	["path", { d: "M12 15v7" }],
	["path", { d: "M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5" }]
], N5 = [
	["rect", {
		width: "8",
		height: "8",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M7 11v4a2 2 0 0 0 2 2h4" }],
	["rect", {
		width: "8",
		height: "8",
		x: "13",
		y: "13",
		rx: "2"
	}]
], P5 = [
	["path", { d: "m19 12-1.5 3" }],
	["path", { d: "M19.63 18.81 22 20" }],
	["path", { d: "M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z" }]
], F5 = [
	["path", { d: "M10.747 5.093a6 6 0 0 1 6.841-2.882c.438.12.54.662.219.984L14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-2.882 6.842" }],
	["path", { d: "m13.5 13.5-7.88 7.88a1 1 0 0 1-2.999-3l7.88-7.88" }],
	["path", { d: "m2 2 20 20" }]
], I5 = [["path", { d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" }]], L5 = [
	["path", { d: "M18 4H6" }],
	["path", { d: "M18 8 6 20" }],
	["path", { d: "m6 8 12 12" }]
], R5 = [["path", { d: "M18 6 6 18" }], ["path", { d: "m6 6 12 12" }]], z5 = [
	["path", { d: "M10.768 5.111 13.44 2.44a1.5 1.5 0 0 1 2.474 1.561l-1.633 4.625" }],
	["path", { d: "m18.889 13.232.672-.672A1.5 1.5 0 0 0 18.5 10h-2.844" }],
	["path", { d: "m2 2 20 20" }],
	["path", { d: "m7.94 7.94-3.5 3.499A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l5.5-5.5" }]
], B5 = [["path", { d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" }]], V5 = [["path", { d: "m2 10 2.456-3.684a.7.7 0 0 1 1.106-.013l2.39 3.413a.7.7 0 0 0 1.096-.001l2.402-3.432a.7.7 0 0 1 1.098 0l2.402 3.432a.7.7 0 0 0 1.098 0l2.389-3.413a.7.7 0 0 1 1.106.013L22 10" }], ["path", { d: "m2 18.002 2.456-3.684a.7.7 0 0 1 1.106-.013l2.39 3.413a.7.7 0 0 0 1.097 0l2.402-3.432a.7.7 0 0 1 1.098 0l2.402 3.432a.7.7 0 0 0 1.098 0l2.389-3.413a.7.7 0 0 1 1.106.013L22 18.002" }]], H5 = [["path", { d: "M12 7.5a4.5 4.5 0 1 1 5 4.5" }], ["path", { d: "M7 12a4.5 4.5 0 1 1 5-4.5V21" }]], U5 = [
	["path", { d: "M21 14.5A9 6.5 0 0 1 5.5 19" }],
	["path", { d: "M3 9.5A9 6.5 0 0 1 18.5 5" }],
	["circle", {
		cx: "17.5",
		cy: "14.5",
		r: "3.5"
	}],
	["circle", {
		cx: "6.5",
		cy: "9.5",
		r: "3.5"
	}]
], W5 = [
	["path", { d: "M11 21a3 3 0 0 0 3-3V6.5a1 1 0 0 0-7 0" }],
	["path", { d: "M7 19V6a3 3 0 0 0-3-3" }],
	["circle", {
		cx: "17",
		cy: "17",
		r: "3"
	}]
], G5 = [
	["path", { d: "M16 4.525v14.948" }],
	["path", { d: "M20 3A17 17 0 0 1 4 3" }],
	["path", { d: "M4 21a17 17 0 0 1 16 0" }],
	["path", { d: "M8 4.525v14.948" }]
], K5 = [["path", { d: "M10 16c0-4-3-4.5-3-8a5 5 0 0 1 10 0c0 3.466-3 6.196-3 10a3 3 0 0 0 6 0" }], ["circle", {
	cx: "7",
	cy: "16",
	r: "3"
}]], q5 = [["path", { d: "M3 16h6.857c.162-.012.19-.323.038-.38a6 6 0 1 1 4.212 0c-.153.057-.125.368.038.38H21" }], ["path", { d: "M3 20h18" }]], J5 = [["path", { d: "M3 10a6.06 6.06 0 0 1 9 0 6.06 6.06 0 0 0 9 0" }], ["path", { d: "M6 3v12a6 6 0 0 0 12 0V3" }]], Y5 = [
	["path", { d: "M19 21a15 15 0 0 1 0-18" }],
	["path", { d: "M20 12H4" }],
	["path", { d: "M5 3a15 15 0 0 1 0 18" }]
], X5 = [
	["path", { d: "M15 3h6v6" }],
	["path", { d: "M21 3 3 21" }],
	["path", { d: "m9 9 6 6" }]
], Z5 = [
	["path", { d: "M10 19V5.5a1 1 0 0 1 5 0V17a2 2 0 0 0 2 2h5l-3-3" }],
	["path", { d: "m22 19-3 3" }],
	["path", { d: "M5 19V5.5a1 1 0 0 1 5 0" }],
	["path", { d: "M5 5.5A2.5 2.5 0 0 0 2.5 3" }]
], Q5 = [["circle", {
	cx: "12",
	cy: "15",
	r: "6"
}], ["path", { d: "M18 3A6 6 0 0 1 6 3" }]], $5 = [
	["path", { d: "M11 5.5a1 1 0 0 1 5 0V16a5 5 0 0 0 5 5" }],
	["path", { d: "M16 11.5a1 1 0 0 1 5 0V16a5 5 0 0 1-5 5" }],
	["path", { d: "M6 19V6a3 3 0 0 0-3-3" }],
	["path", { d: "M6 5.5a1 1 0 0 1 5 0V19" }]
], e7 = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65"
	}],
	["line", {
		x1: "11",
		x2: "11",
		y1: "8",
		y2: "14"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11"
	}]
], t7 = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11"
	}]
];
Object.keys(/* @__PURE__ */ t({
	AArrowDown: () => Nx,
	AArrowUp: () => Px,
	ALargeSmall: () => Fx,
	Accessibility: () => SJ,
	Activity: () => Ix,
	ActivitySquare: () => V$,
	Ad: () => Lx,
	AirVent: () => Rx,
	Airplay: () => zx,
	AlarmCheck: () => Bx,
	AlarmClock: () => Wx,
	AlarmClockCheck: () => Bx,
	AlarmClockMinus: () => Vx,
	AlarmClockOff: () => Hx,
	AlarmClockPlus: () => Ux,
	AlarmMinus: () => Vx,
	AlarmPlus: () => Ux,
	AlarmSmoke: () => Gx,
	Album: () => _1,
	AlertCircle: () => pA,
	AlertOctagon: () => YK,
	AlertTriangle: () => d6,
	AlignCenter: () => X4,
	AlignCenterHorizontal: () => Kx,
	AlignCenterVertical: () => qx,
	AlignEndHorizontal: () => Jx,
	AlignEndVertical: () => Yx,
	AlignHorizontalDistributeCenter: () => Xx,
	AlignHorizontalDistributeEnd: () => Zx,
	AlignHorizontalDistributeStart: () => Qx,
	AlignHorizontalJustifyCenter: () => $x,
	AlignHorizontalJustifyEnd: () => eS,
	AlignHorizontalJustifyStart: () => tS,
	AlignHorizontalSpaceAround: () => nS,
	AlignHorizontalSpaceBetween: () => rS,
	AlignJustify: () => t3,
	AlignLeft: () => n3,
	AlignRight: () => Z4,
	AlignStartHorizontal: () => iS,
	AlignStartVertical: () => aS,
	AlignVerticalDistributeCenter: () => oS,
	AlignVerticalDistributeEnd: () => sS,
	AlignVerticalDistributeStart: () => cS,
	AlignVerticalJustifyCenter: () => lS,
	AlignVerticalJustifyEnd: () => uS,
	AlignVerticalJustifyStart: () => dS,
	AlignVerticalSpaceAround: () => fS,
	AlignVerticalSpaceBetween: () => pS,
	Ambulance: () => mS,
	Ampersand: () => hS,
	Ampersands: () => gS,
	Amphora: () => _S,
	Anchor: () => vS,
	Angle: () => yS,
	Angry: () => vF,
	Annoyed: () => yF,
	Antenna: () => bS,
	Anvil: () => xS,
	Aperture: () => SS,
	AppWindow: () => AS,
	AppWindowMac: () => ES,
	AppWindowMacMinus: () => CS,
	AppWindowMacPlus: () => wS,
	AppWindowMacX: () => TS,
	AppWindowMinus: () => DS,
	AppWindowPlus: () => OS,
	AppWindowX: () => kS,
	Apple: () => jS,
	Archive: () => FS,
	ArchiveArrowDown: () => MS,
	ArchiveArrowUp: () => NS,
	ArchiveRestore: () => NS,
	ArchiveX: () => PS,
	AreaChart: () => TO,
	Armchair: () => IS,
	ArmenianDram: () => LS,
	ArrowBigDown: () => zS,
	ArrowBigDownDash: () => RS,
	ArrowBigLeft: () => VS,
	ArrowBigLeftDash: () => BS,
	ArrowBigRight: () => US,
	ArrowBigRightDash: () => HS,
	ArrowBigUp: () => GS,
	ArrowBigUpDash: () => WS,
	ArrowDown: () => iC,
	ArrowDown01: () => KS,
	ArrowDown10: () => qS,
	ArrowDownAZ: () => YS,
	ArrowDownAz: () => YS,
	ArrowDownCircle: () => Vk,
	ArrowDownFromLine: () => JS,
	ArrowDownLeft: () => XS,
	ArrowDownLeftFromCircle: () => zk,
	ArrowDownLeftFromSquare: () => G$,
	ArrowDownLeftSquare: () => K$,
	ArrowDownNarrowWide: () => ZS,
	ArrowDownRight: () => QS,
	ArrowDownRightFromCircle: () => Bk,
	ArrowDownRightFromSquare: () => J$,
	ArrowDownRightSquare: () => Y$,
	ArrowDownSquare: () => X$,
	ArrowDownToDot: () => $S,
	ArrowDownToLine: () => eC,
	ArrowDownUp: () => tC,
	ArrowDownWideNarrow: () => nC,
	ArrowDownZA: () => rC,
	ArrowDownZa: () => rC,
	ArrowLeft: () => cC,
	ArrowLeftCircle: () => Hk,
	ArrowLeftFromLine: () => aC,
	ArrowLeftRight: () => sC,
	ArrowLeftSquare: () => $$,
	ArrowLeftToLine: () => oC,
	ArrowRight: () => fC,
	ArrowRightCircle: () => Uk,
	ArrowRightFromLine: () => lC,
	ArrowRightLeft: () => uC,
	ArrowRightSquare: () => n1,
	ArrowRightToLine: () => dC,
	ArrowUp: () => TC,
	ArrowUp01: () => pC,
	ArrowUp10: () => mC,
	ArrowUpAZ: () => hC,
	ArrowUpAz: () => hC,
	ArrowUpCircle: () => Kk,
	ArrowUpDown: () => gC,
	ArrowUpFromDot: () => _C,
	ArrowUpFromLine: () => vC,
	ArrowUpLeft: () => yC,
	ArrowUpLeftFromCircle: () => Wk,
	ArrowUpLeftFromSquare: () => o1,
	ArrowUpLeftSquare: () => s1,
	ArrowUpNarrowWide: () => bC,
	ArrowUpRight: () => xC,
	ArrowUpRightFromCircle: () => Gk,
	ArrowUpRightFromSquare: () => l1,
	ArrowUpRightSquare: () => d1,
	ArrowUpSquare: () => u1,
	ArrowUpToLine: () => SC,
	ArrowUpWideNarrow: () => CC,
	ArrowUpZA: () => wC,
	ArrowUpZa: () => wC,
	ArrowsFromAxisDashedHorizontal: () => EC,
	ArrowsFromAxisDashedVertical: () => DC,
	ArrowsFromAxisHorizontal: () => OC,
	ArrowsFromAxisVertical: () => kC,
	ArrowsToAxisDashedHorizontal: () => AC,
	ArrowsToAxisDashedVertical: () => jC,
	ArrowsToAxisHorizontal: () => MC,
	ArrowsToAxisVertical: () => NC,
	ArrowsUpFromLine: () => PC,
	Asterisk: () => FC,
	AsteriskSquare: () => f1,
	Asterism: () => IC,
	Astroid: () => LC,
	AtSign: () => RC,
	Atom: () => zC,
	AudioLines: () => HC,
	AudioLinesOff: () => BC,
	AudioLinesX: () => VC,
	AudioWaveform: () => UC,
	Avocado: () => WC,
	Award: () => GC,
	Axe: () => KC,
	Axis3D: () => qC,
	Axis3d: () => qC,
	AzerbaijaniManat: () => JC,
	Baby: () => YC,
	Backpack: () => XC,
	Bacon: () => ZC,
	Badge: () => hw,
	BadgeAlert: () => nw,
	BadgeCent: () => QC,
	BadgeCheck: () => $C,
	BadgeDollarSign: () => ew,
	BadgeEuro: () => tw,
	BadgeExclamationPoint: () => nw,
	BadgeHelp: () => uw,
	BadgeIndianRupee: () => rw,
	BadgeInfo: () => iw,
	BadgeJapaneseYen: () => aw,
	BadgeMinus: () => ow,
	BadgePercent: () => sw,
	BadgePlus: () => cw,
	BadgePoundSterling: () => lw,
	BadgeQuestionMark: () => uw,
	BadgeRussianRuble: () => dw,
	BadgeSwissFranc: () => fw,
	BadgeTurkishLira: () => pw,
	BadgeX: () => mw,
	BaggageClaim: () => gw,
	Balcony: () => vw,
	BallWave: () => _w,
	Balloon: () => yw,
	Ban: () => bw,
	Banana: () => xw,
	Bandage: () => Sw,
	BangladeshiTaka: () => Cw,
	Banknote: () => Ow,
	BanknoteArrowDown: () => ww,
	BanknoteArrowUp: () => Tw,
	BanknoteCheck: () => Ew,
	BanknoteX: () => Dw,
	BarChart: () => VO,
	BarChart2: () => UO,
	BarChart3: () => LO,
	BarChart4: () => FO,
	BarChartBig: () => NO,
	BarChartHorizontal: () => AO,
	BarChartHorizontalBig: () => EO,
	Barcode: () => kw,
	Barrel: () => Aw,
	Baseball: () => jw,
	Baseline: () => Mw,
	Basketball: () => Nw,
	Bath: () => Pw,
	Battery: () => Vw,
	BatteryCharging: () => Fw,
	BatteryExclamationPoint: () => Iw,
	BatteryFull: () => Lw,
	BatteryLow: () => Rw,
	BatteryMedium: () => zw,
	BatteryPlus: () => Bw,
	BatteryWarning: () => Iw,
	BeachBall: () => Hw,
	Beaker: () => Uw,
	Bean: () => Gw,
	BeanOff: () => Ww,
	Bed: () => Jw,
	BedDouble: () => Kw,
	BedSingle: () => qw,
	Beef: () => Xw,
	BeefOff: () => Yw,
	Beer: () => Qw,
	BeerOff: () => Zw,
	BelarusianRuble: () => $w,
	Bell: () => sT,
	BellCheck: () => eT,
	BellDot: () => tT,
	BellElectric: () => nT,
	BellMinus: () => rT,
	BellOff: () => iT,
	BellPlus: () => aT,
	BellRing: () => oT,
	BetweenHorizonalEnd: () => cT,
	BetweenHorizonalStart: () => uT,
	BetweenHorizontalEnd: () => cT,
	BetweenHorizontalStart: () => uT,
	BetweenVerticalEnd: () => lT,
	BetweenVerticalStart: () => dT,
	BicepsFlexed: () => fT,
	BigWave: () => pT,
	Bike: () => pJ,
	Binary: () => bT,
	Binoculars: () => mT,
	Biohazard: () => hT,
	Bird: () => gT,
	Birdhouse: () => _T,
	Bitcoin: () => vT,
	Blend: () => yT,
	Blender: () => xT,
	Blinds: () => ST,
	Blocks: () => CT,
	Bluetooth: () => DT,
	BluetoothConnected: () => wT,
	BluetoothOff: () => TT,
	BluetoothSearching: () => ET,
	Bold: () => rH,
	Bolt: () => OT,
	Bomb: () => AT,
	Bone: () => jT,
	BoneFracture: () => kT,
	Book: () => rE,
	BookA: () => MT,
	BookAlert: () => zT,
	BookAudio: () => NT,
	BookBookmark: () => PT,
	BookCheck: () => FT,
	BookCopy: () => IT,
	BookDashed: () => LT,
	BookDown: () => RT,
	BookExclamationPoint: () => zT,
	BookHeadphones: () => BT,
	BookHeart: () => VT,
	BookImage: () => HT,
	BookKey: () => UT,
	BookLock: () => WT,
	BookMarked: () => PT,
	BookMinus: () => GT,
	BookOpen: () => JT,
	BookOpenCheck: () => KT,
	BookOpenText: () => qT,
	BookPlus: () => YT,
	BookSearch: () => XT,
	BookTemplate: () => LT,
	BookText: () => ZT,
	BookType: () => QT,
	BookUp: () => eE,
	BookUp2: () => $T,
	BookUser: () => tE,
	BookX: () => iE,
	Bookmark: () => lE,
	BookmarkCheck: () => nE,
	BookmarkMinus: () => aE,
	BookmarkOff: () => oE,
	BookmarkPlus: () => sE,
	BookmarkX: () => cE,
	BoomBox: () => uE,
	Bot: () => gE,
	BotCheck: () => dE,
	BotMessageSquare: () => fE,
	BotMinus: () => pE,
	BotOff: () => mE,
	BotPlus: () => hE,
	BotX: () => _E,
	BottleWine: () => vE,
	BowArrow: () => yE,
	BowlChopsticks: () => bE,
	Bowling: () => xE,
	Box: () => CE,
	BoxDashed: () => SE,
	BoxSelect: () => V1,
	Boxes: () => TE,
	BoxesLinked: () => wE,
	BoxingGlove: () => EE,
	Braces: () => OE,
	BracesSigma: () => DE,
	Brackets: () => kE,
	Brain: () => NE,
	BrainCircuit: () => AE,
	BrainCog: () => jE,
	BrainOff: () => ME,
	BrickWall: () => IE,
	BrickWallFire: () => PE,
	BrickWallShield: () => FE,
	Bridge: () => LE,
	Briefcase: () => HE,
	BriefcaseBusiness: () => RE,
	BriefcaseConveyorBelt: () => zE,
	BriefcaseMedical: () => BE,
	BriefcasePlus: () => VE,
	BringToFront: () => UE,
	Broccoli: () => WE,
	Broom: () => KE,
	BroomSparkles: () => GE,
	Brush: () => JE,
	BrushCleaning: () => qE,
	Bubbles: () => QE,
	Bug: () => eD,
	BugOff: () => XE,
	BugPlay: () => YE,
	BugStop: () => ZE,
	BugX: () => $E,
	Building: () => rD,
	Building2: () => nD,
	BuildingComplex: () => nD,
	BuildingComplexPlus: () => tD,
	Bus: () => oD,
	BusFront: () => iD,
	Cable: () => sD,
	CableCar: () => aD,
	Cake: () => lD,
	CakeSlice: () => cD,
	Calculator: () => uD,
	Calendar: () => ID,
	Calendar1: () => dD,
	CalendarArrowDown: () => fD,
	CalendarArrowLeft: () => pD,
	CalendarArrowRight: () => mD,
	CalendarArrowUp: () => hD,
	CalendarCheck: () => _D,
	CalendarCheck2: () => gD,
	CalendarChevronsLeft: () => vD,
	CalendarChevronsRight: () => yD,
	CalendarClock: () => bD,
	CalendarCog: () => xD,
	CalendarDays: () => SD,
	CalendarFold: () => CD,
	CalendarHeart: () => wD,
	CalendarMinus: () => ED,
	CalendarMinus2: () => TD,
	CalendarOff: () => DD,
	CalendarPlus: () => kD,
	CalendarPlus2: () => OD,
	CalendarRange: () => AD,
	CalendarRss: () => jD,
	CalendarSearch: () => MD,
	CalendarSync: () => ND,
	CalendarX: () => FD,
	CalendarX2: () => PD,
	Calendars: () => LD,
	Camcorder: () => zD,
	CamcorderOff: () => RD,
	Camera: () => VD,
	CameraOff: () => BD,
	Can: () => UD,
	CanSoda: () => HD,
	CandlestickChart: () => MO,
	Candy: () => KD,
	CandyCane: () => WD,
	CandyOff: () => GD,
	Cannabis: () => qD,
	CannabisOff: () => JD,
	Cap: () => YD,
	Captions: () => ZD,
	CaptionsOff: () => XD,
	Car: () => tO,
	CarBattery: () => QD,
	CarFront: () => $D,
	CarTaxiFront: () => eO,
	Caravan: () => nO,
	CardSim: () => rO,
	CaretsFromAxisDashedHorizontal: () => iO,
	CaretsFromAxisDashedVertical: () => aO,
	CaretsFromAxisHorizontal: () => oO,
	CaretsFromAxisVertical: () => sO,
	CaretsToAxisDashedHorizontal: () => cO,
	CaretsToAxisDashedVertical: () => lO,
	CaretsToAxisHorizontal: () => uO,
	CaretsToAxisVertical: () => dO,
	Carrot: () => fO,
	Carton: () => hO,
	CartonOff: () => pO,
	CaseLower: () => mO,
	CaseSensitive: () => gO,
	CaseUpper: () => _O,
	CassetteTape: () => vO,
	Cast: () => yO,
	Castle: () => bO,
	Cat: () => xO,
	Cctv: () => CO,
	CctvOff: () => SO,
	Certificate: () => wO,
	ChartArea: () => TO,
	ChartBar: () => AO,
	ChartBarBig: () => EO,
	ChartBarDecreasing: () => DO,
	ChartBarIncreasing: () => OO,
	ChartBarStacked: () => kO,
	ChartBellCurve: () => jO,
	ChartCandlestick: () => MO,
	ChartColumn: () => LO,
	ChartColumnBig: () => NO,
	ChartColumnDecreasing: () => PO,
	ChartColumnIncreasing: () => FO,
	ChartColumnStacked: () => IO,
	ChartGantt: () => RO,
	ChartLine: () => zO,
	ChartNetwork: () => BO,
	ChartNoAxesColumn: () => UO,
	ChartNoAxesColumnDecreasing: () => HO,
	ChartNoAxesColumnIncreasing: () => VO,
	ChartNoAxesCombined: () => KO,
	ChartNoAxesGantt: () => WO,
	ChartPie: () => GO,
	ChartQuadrant: () => qO,
	ChartRadar: () => JO,
	ChartScatter: () => YO,
	ChartSpline: () => XO,
	Check: () => $O,
	CheckCheck: () => ZO,
	CheckCircle: () => Jk,
	CheckCircle2: () => Yk,
	CheckLine: () => QO,
	CheckSquare: () => b1,
	CheckSquare2: () => x1,
	Cheese: () => ek,
	ChefHat: () => tk,
	Cherry: () => nk,
	ChessBishop: () => rk,
	ChessKing: () => ik,
	ChessKnight: () => ak,
	ChessPawn: () => ok,
	ChessQueen: () => sk,
	ChessRook: () => ck,
	ChevronDown: () => lk,
	ChevronDownCircle: () => Xk,
	ChevronDownSquare: () => S1,
	ChevronFirst: () => uk,
	ChevronLast: () => dk,
	ChevronLeft: () => fk,
	ChevronLeftCircle: () => Zk,
	ChevronLeftSquare: () => C1,
	ChevronRight: () => pk,
	ChevronRightCircle: () => Qk,
	ChevronRightSquare: () => w1,
	ChevronUp: () => mk,
	ChevronUpCircle: () => $k,
	ChevronUpSquare: () => T1,
	ChevronsDown: () => _k,
	ChevronsDownUp: () => gk,
	ChevronsDownUpOffset: () => hk,
	ChevronsFromAxisDashedHorizontal: () => vk,
	ChevronsFromAxisDashedVertical: () => yk,
	ChevronsFromAxisHorizontal: () => bk,
	ChevronsFromAxisVertical: () => xk,
	ChevronsLeft: () => wk,
	ChevronsLeftRight: () => Ck,
	ChevronsLeftRightEllipsis: () => Sk,
	ChevronsRight: () => Dk,
	ChevronsRightLeft: () => Ek,
	ChevronsRightLeftOffset: () => Tk,
	ChevronsToAxisDashedHorizontal: () => Ok,
	ChevronsToAxisDashedVertical: () => kk,
	ChevronsToAxisHorizontal: () => Ak,
	ChevronsToAxisVertical: () => jk,
	ChevronsUp: () => Nk,
	ChevronsUpDown: () => Mk,
	ChocolateBar: () => Pk,
	Church: () => Fk,
	Cigarette: () => Lk,
	CigaretteOff: () => Ik,
	Cinema: () => Rk,
	Circle: () => pj,
	CircleAlert: () => pA,
	CircleArrowDown: () => Vk,
	CircleArrowDownLeftExit: () => zk,
	CircleArrowDownRightExit: () => Bk,
	CircleArrowLeft: () => Hk,
	CircleArrowOutDownLeft: () => zk,
	CircleArrowOutDownRight: () => Bk,
	CircleArrowOutUpLeft: () => Wk,
	CircleArrowOutUpRight: () => Gk,
	CircleArrowRight: () => Uk,
	CircleArrowUp: () => Kk,
	CircleArrowUpLeftExit: () => Wk,
	CircleArrowUpRightExit: () => Gk,
	CircleBounce: () => qk,
	CircleCheck: () => Yk,
	CircleCheckBig: () => Jk,
	CircleChevronDown: () => Xk,
	CircleChevronLeft: () => Zk,
	CircleChevronRight: () => Qk,
	CircleChevronUp: () => $k,
	CircleChevronsDown: () => eA,
	CircleChevronsLeft: () => tA,
	CircleChevronsRight: () => nA,
	CircleChevronsUp: () => rA,
	CircleDashed: () => aA,
	CircleDashedCheck: () => iA,
	CircleDivide: () => sA,
	CircleDollarSign: () => oA,
	CircleDot: () => lA,
	CircleDotDashed: () => cA,
	CircleEllipsis: () => uA,
	CircleEqual: () => dA,
	CircleEuro: () => fA,
	CircleExclamationPoint: () => pA,
	CircleFadingArrowUp: () => mA,
	CircleFadingCheck: () => hA,
	CircleFadingPlay: () => gA,
	CircleFadingPlus: () => _A,
	CircleGauge: () => vA,
	CircleHelp: () => rj,
	CircleLetterA: () => yA,
	CircleLetterB: () => bA,
	CircleLetterC: () => xA,
	CircleLetterD: () => SA,
	CircleLetterE: () => CA,
	CircleLetterF: () => wA,
	CircleLetterG: () => TA,
	CircleLetterH: () => EA,
	CircleLetterI: () => DA,
	CircleLetterJ: () => OA,
	CircleLetterK: () => kA,
	CircleLetterL: () => AA,
	CircleLetterM: () => jA,
	CircleLetterN: () => MA,
	CircleLetterO: () => NA,
	CircleLetterP: () => FA,
	CircleLetterPOff: () => PA,
	CircleLetterQ: () => IA,
	CircleLetterR: () => LA,
	CircleLetterS: () => RA,
	CircleLetterT: () => zA,
	CircleLetterU: () => BA,
	CircleLetterV: () => VA,
	CircleLetterW: () => HA,
	CircleLetterX: () => UA,
	CircleLetterY: () => WA,
	CircleLetterZ: () => GA,
	CircleList: () => KA,
	CircleMinus: () => qA,
	CircleOff: () => JA,
	CircleParking: () => FA,
	CircleParkingOff: () => PA,
	CirclePause: () => YA,
	CirclePercent: () => XA,
	CirclePersonArmsSpread: () => ZA,
	CirclePile: () => QA,
	CirclePlay: () => $A,
	CirclePlus: () => ej,
	CirclePoundSterling: () => tj,
	CirclePower: () => nj,
	CircleQuestionMark: () => rj,
	CircleSlash: () => aj,
	CircleSlash2: () => ij,
	CircleSlashed: () => ij,
	CircleSmall: () => oj,
	CircleSpeedLines: () => sj,
	CircleStar: () => cj,
	CircleStop: () => lj,
	CircleUser: () => dj,
	CircleUserRound: () => uj,
	CircleX: () => fj,
	CircuitBoard: () => mj,
	Citrus: () => hj,
	Clapperboard: () => gj,
	ClefAlto: () => _j,
	ClefBass: () => vj,
	ClefTreble: () => yj,
	Clipboard: () => Aj,
	ClipboardCheck: () => bj,
	ClipboardClock: () => xj,
	ClipboardCopy: () => Sj,
	ClipboardEdit: () => Dj,
	ClipboardList: () => Cj,
	ClipboardMinus: () => wj,
	ClipboardPaste: () => Tj,
	ClipboardPen: () => Dj,
	ClipboardPenLine: () => Ej,
	ClipboardPlus: () => Oj,
	ClipboardSignature: () => Ej,
	ClipboardType: () => kj,
	ClipboardX: () => Mj,
	Clock: () => Qj,
	Clock1: () => jj,
	Clock10: () => Nj,
	Clock11: () => Pj,
	Clock12: () => Fj,
	Clock2: () => Ij,
	Clock3: () => Rj,
	Clock4: () => Lj,
	Clock5: () => zj,
	Clock6: () => Bj,
	Clock7: () => Vj,
	Clock8: () => Hj,
	Clock9: () => Uj,
	ClockAlert: () => Yj,
	ClockArrowDown: () => Wj,
	ClockArrowLeft: () => Gj,
	ClockArrowRight: () => Kj,
	ClockArrowUp: () => qj,
	ClockCheck: () => Jj,
	ClockExclamationPoint: () => Yj,
	ClockFading: () => Xj,
	ClockPlus: () => Zj,
	ClosedCaption: () => $j,
	Cloud: () => vM,
	CloudAlert: () => aM,
	CloudBackup: () => eM,
	CloudCheck: () => tM,
	CloudCog: () => nM,
	CloudDownload: () => rM,
	CloudDrizzle: () => iM,
	CloudExclamationPoint: () => aM,
	CloudFog: () => oM,
	CloudHail: () => sM,
	CloudLightning: () => cM,
	CloudMoon: () => uM,
	CloudMoonRain: () => lM,
	CloudOff: () => dM,
	CloudRain: () => pM,
	CloudRainWind: () => fM,
	CloudSnow: () => mM,
	CloudSun: () => gM,
	CloudSunRain: () => hM,
	CloudSync: () => _M,
	CloudUpload: () => yM,
	Cloudy: () => bM,
	Clover: () => xM,
	Club: () => CM,
	Code: () => TM,
	Code2: () => SM,
	CodeSquare: () => A1,
	CodeXml: () => SM,
	Coffee: () => wM,
	Cog: () => EM,
	Coins: () => DM,
	Columns: () => AM,
	Columns2: () => AM,
	Columns2PlusLeft: () => OM,
	Columns2PlusRight: () => kM,
	Columns3: () => MM,
	Columns3Cog: () => jM,
	Columns4: () => NM,
	ColumnsSettings: () => jM,
	Combine: () => PM,
	Command: () => FM,
	Compass: () => IM,
	Component: () => LM,
	Computer: () => RM,
	ConciergeBell: () => zM,
	Cone: () => BM,
	Construction: () => VM,
	Contact: () => UM,
	Contact2: () => HM,
	ContactRound: () => HM,
	Container: () => WM,
	Contrast: () => GM,
	Cookie: () => KM,
	CookingPot: () => qM,
	Copy: () => $M,
	CopyCheck: () => JM,
	CopyMinus: () => YM,
	CopyPlus: () => XM,
	CopySlash: () => QM,
	CopyX: () => ZM,
	Copyleft: () => eN,
	Copyright: () => xA,
	CornerDownLeft: () => tN,
	CornerDownRight: () => nN,
	CornerLeftDown: () => rN,
	CornerLeftUp: () => iN,
	CornerRightDown: () => aN,
	CornerRightUp: () => oN,
	CornerUpLeft: () => sN,
	CornerUpRight: () => cN,
	Cpu: () => uN,
	CpuAi: () => lN,
	CreativeCommons: () => dN,
	CreditCard: () => _N,
	CreditCardCheck: () => fN,
	CreditCardMinus: () => pN,
	CreditCardPlus: () => mN,
	CreditCardReader: () => hN,
	CreditCardX: () => gN,
	Croissant: () => vN,
	Crop: () => yN,
	Cross: () => bN,
	Crosshair: () => xN,
	Crown: () => SN,
	Cuboid: () => CN,
	CupSoda: () => wN,
	Cupcake: () => TN,
	CurlyBraces: () => OE,
	Currency: () => EN,
	Cylinder: () => DN,
	Dam: () => ON,
	Database: () => zN,
	DatabaseArrowDown: () => kN,
	DatabaseArrowUp: () => AN,
	DatabaseBackup: () => jN,
	DatabaseCheck: () => MN,
	DatabaseCog: () => NN,
	DatabaseMinus: () => PN,
	DatabasePlus: () => FN,
	DatabaseSearch: () => IN,
	DatabaseX: () => LN,
	DatabaseZap: () => RN,
	DecimalsArrowLeft: () => BN,
	DecimalsArrowRight: () => VN,
	Delete: () => HN,
	Dessert: () => UN,
	DiagramFlowHorizontal: () => WN,
	DiagramFlowVertical: () => GN,
	DiagramSankey: () => KN,
	Diameter: () => qN,
	Diamond: () => ZN,
	DiamondMinus: () => JN,
	DiamondPercent: () => YN,
	DiamondPlus: () => XN,
	Dice1: () => QN,
	Dice2: () => $N,
	Dice3: () => eP,
	Dice4: () => tP,
	Dice5: () => nP,
	Dice6: () => rP,
	Dices: () => iP,
	Diff: () => aP,
	Disc: () => lP,
	Disc2: () => oP,
	Disc3: () => sP,
	DiscAlbum: () => cP,
	DisplayPort: () => uP,
	Divide: () => dP,
	DivideCircle: () => sA,
	DivideSquare: () => U1,
	Dna: () => pP,
	DnaOff: () => fP,
	Dock: () => mP,
	Dog: () => hP,
	Doghouse: () => gP,
	DollarSign: () => _P,
	Dome: () => vP,
	Donut: () => yP,
	DoorClosed: () => CP,
	DoorClosedCog: () => bP,
	DoorClosedLocked: () => xP,
	DoorClosedPackage: () => SP,
	DoorOpen: () => wP,
	DoorStairwell: () => TP,
	Dot: () => EP,
	DotSquare: () => W1,
	Download: () => DP,
	DownloadCloud: () => rM,
	DraftingCompass: () => OP,
	Drama: () => kP,
	Drill: () => AP,
	Drone: () => jP,
	Droplet: () => NP,
	DropletOff: () => MP,
	Droplets: () => PP,
	Drum: () => FP,
	Drumstick: () => IP,
	Dumbbell: () => LP,
	Ear: () => zP,
	EarOff: () => RP,
	Earbuds: () => VP,
	EarbudsOff: () => BP,
	Earth: () => UP,
	EarthLock: () => HP,
	Eclipse: () => WP,
	Edit: () => L0,
	Edit2: () => rJ,
	Edit3: () => eJ,
	Egg: () => qP,
	EggFried: () => GP,
	EggOff: () => KP,
	EighthNote: () => JP,
	EighthNotes: () => YP,
	Eject: () => XP,
	Elevator: () => ZP,
	Ellipse: () => QP,
	Ellipsis: () => eF,
	EllipsisVertical: () => $P,
	EmiratiDirham: () => tF,
	Engine: () => nF,
	Equal: () => oF,
	EqualApproximately: () => iF,
	EqualApproximatelyNot: () => rF,
	EqualNot: () => aF,
	EqualSquare: () => G1,
	Eraser: () => sF,
	EthernetPort: () => cF,
	Euro: () => lF,
	EvCharger: () => uF,
	ExclamationMark: () => dF,
	Expand: () => fF,
	ExternalLink: () => pF,
	Eye: () => _F,
	EyeClosed: () => mF,
	EyeDashed: () => hF,
	EyeOff: () => gF,
	FaceAngry: () => vF,
	FaceExpressionless: () => yF,
	FaceGrinning: () => bF,
	FaceNeutral: () => xF,
	FaceSlightlyFrowning: () => SF,
	FaceSlightlySmiling: () => wF,
	FaceSlightlySmilingPlus: () => CF,
	Factory: () => TF,
	Fan: () => EF,
	FastForward: () => PF,
	Faucet: () => DF,
	Feather: () => OF,
	Fence: () => kF,
	FerrisWheel: () => AF,
	File: () => PI,
	FileArchive: () => jF,
	FileAudio: () => $F,
	FileAudio2: () => $F,
	FileAxis3D: () => MF,
	FileAxis3d: () => MF,
	FileBadge: () => NF,
	FileBadge2: () => NF,
	FileBarChart: () => RF,
	FileBarChart2: () => zF,
	FileBox: () => FF,
	FileBraces: () => LF,
	FileBracesCorner: () => IF,
	FileChartColumn: () => zF,
	FileChartColumnIncreasing: () => RF,
	FileChartLine: () => BF,
	FileChartPie: () => VF,
	FileCheck: () => UF,
	FileCheck2: () => HF,
	FileCheckCorner: () => HF,
	FileClock: () => WF,
	FileCode: () => KF,
	FileCode2: () => GF,
	FileCodeCorner: () => GF,
	FileCog: () => qF,
	FileCog2: () => qF,
	FileDatabase: () => JF,
	FileDiff: () => YF,
	FileDigit: () => XF,
	FileDown: () => ZF,
	FileEdit: () => uI,
	FileExclamationPoint: () => QF,
	FileHeadphone: () => $F,
	FileHeart: () => eI,
	FileImage: () => tI,
	FileInput: () => nI,
	FileJson: () => LF,
	FileJson2: () => IF,
	FileKey: () => rI,
	FileKey2: () => rI,
	FileLineChart: () => BF,
	FileLock: () => iI,
	FileLock2: () => iI,
	FileMinus: () => oI,
	FileMinus2: () => aI,
	FileMinusCorner: () => aI,
	FileMusic: () => sI,
	FileOutput: () => cI,
	FilePen: () => uI,
	FilePenLine: () => lI,
	FilePieChart: () => VF,
	FilePlay: () => dI,
	FilePlus: () => pI,
	FilePlus2: () => fI,
	FilePlusCorner: () => fI,
	FileQuestion: () => mI,
	FileQuestionMark: () => mI,
	FileScan: () => hI,
	FileSearch: () => _I,
	FileSearch2: () => gI,
	FileSearchCorner: () => gI,
	FileSignal: () => vI,
	FileSignature: () => lI,
	FileSliders: () => yI,
	FileSpreadsheet: () => bI,
	FileStack: () => xI,
	FileSymlink: () => SI,
	FileTerminal: () => CI,
	FileText: () => TI,
	FileTextSparkles: () => wI,
	FileType: () => DI,
	FileType2: () => EI,
	FileTypeCorner: () => EI,
	FileUp: () => OI,
	FileUser: () => kI,
	FileVideo: () => dI,
	FileVideo2: () => AI,
	FileVideoCamera: () => AI,
	FileVolume: () => jI,
	FileVolume2: () => vI,
	FileWarning: () => QF,
	FileX: () => NI,
	FileX2: () => MI,
	FileXCorner: () => MI,
	Files: () => FI,
	Film: () => II,
	Filter: () => ZL,
	FilterX: () => XL,
	Fingerprint: () => LI,
	FingerprintPattern: () => LI,
	FireExtinguisher: () => RI,
	Fish: () => HI,
	FishOff: () => zI,
	FishSymbol: () => BI,
	FishingHook: () => VI,
	FishingRod: () => UI,
	Flag: () => qI,
	FlagOff: () => WI,
	FlagTriangleLeft: () => GI,
	FlagTriangleRight: () => KI,
	Flame: () => YI,
	FlameKindling: () => JI,
	Flashlight: () => ZI,
	FlashlightOff: () => XI,
	FlaskConical: () => $I,
	FlaskConicalOff: () => QI,
	FlaskRound: () => eL,
	FlipHorizontal: () => m1,
	FlipHorizontal2: () => cO,
	FlipVertical: () => p1,
	FlipVertical2: () => lO,
	Flower: () => nL,
	Flower2: () => tL,
	Focus: () => rL,
	FoldHorizontal: () => jC,
	FoldVertical: () => AC,
	Folder: () => RL,
	FolderArchive: () => iL,
	FolderBookmark: () => aL,
	FolderCheck: () => cL,
	FolderClock: () => oL,
	FolderClosed: () => sL,
	FolderCode: () => lL,
	FolderCog: () => uL,
	FolderCog2: () => uL,
	FolderDot: () => dL,
	FolderDown: () => fL,
	FolderEdit: () => TL,
	FolderGit: () => mL,
	FolderGit2: () => pL,
	FolderHeart: () => hL,
	FolderInput: () => gL,
	FolderKanban: () => _L,
	FolderKey: () => vL,
	FolderLock: () => bL,
	FolderMinus: () => yL,
	FolderNetwork: () => xL,
	FolderOpen: () => CL,
	FolderOpenDot: () => SL,
	FolderOutput: () => wL,
	FolderPen: () => TL,
	FolderPlus: () => DL,
	FolderPlusCorner: () => EL,
	FolderRoot: () => OL,
	FolderSearch: () => AL,
	FolderSearch2: () => kL,
	FolderSymlink: () => jL,
	FolderSync: () => ML,
	FolderTree: () => NL,
	FolderUp: () => PL,
	FolderUser: () => FL,
	FolderUsers: () => IL,
	FolderX: () => LL,
	Folders: () => zL,
	Football: () => VL,
	FootballHelmet: () => BL,
	Footprints: () => HL,
	ForkKnife: () => y8,
	ForkKnifeCrossed: () => v8,
	Forklift: () => UL,
	Form: () => WL,
	FormInput: () => tX,
	Forward: () => GL,
	Frame: () => KL,
	Frown: () => SF,
	Fuel: () => qL,
	Fullscreen: () => YL,
	FunctionSquare: () => q1,
	Funnel: () => ZL,
	FunnelPlus: () => JL,
	FunnelX: () => XL,
	Galaxy: () => QL,
	GalleryHorizontal: () => eR,
	GalleryHorizontalEnd: () => $L,
	GalleryThumbnails: () => tR,
	GalleryVertical: () => rR,
	GalleryVerticalEnd: () => nR,
	Gamepad: () => oR,
	Gamepad2: () => iR,
	GamepadDirectional: () => aR,
	GanttChart: () => WO,
	GanttChartSquare: () => y1,
	GapHorizontal: () => lR,
	GapVertical: () => sR,
	Gauge: () => cR,
	GaugeCircle: () => vA,
	Gavel: () => uR,
	Gem: () => dR,
	GeorgianLari: () => fR,
	Germ: () => mR,
	GermOff: () => pR,
	Ghost: () => hR,
	Gift: () => _R,
	GitBranch: () => yR,
	GitBranchMinus: () => gR,
	GitBranchPlus: () => vR,
	GitCommit: () => bR,
	GitCommitHorizontal: () => bR,
	GitCommitVertical: () => xR,
	GitCompare: () => CR,
	GitCompareArrows: () => SR,
	GitFork: () => wR,
	GitGraph: () => TR,
	GitMerge: () => DR,
	GitMergeConflict: () => ER,
	GitPullRequest: () => NR,
	GitPullRequestArrow: () => OR,
	GitPullRequestClosed: () => kR,
	GitPullRequestCreate: () => jR,
	GitPullRequestCreateArrow: () => AR,
	GitPullRequestDraft: () => MR,
	GlassWater: () => FR,
	Glasses: () => PR,
	Globe: () => GR,
	Globe2: () => UP,
	GlobeBan: () => IR,
	GlobeCheck: () => LR,
	GlobeClock: () => RR,
	GlobeCode: () => zR,
	GlobeLock: () => BR,
	GlobeOff: () => VR,
	GlobePlus: () => HR,
	GlobeX: () => UR,
	Goal: () => WR,
	GolfBall: () => KR,
	Gpu: () => qR,
	Grab: () => Cz,
	GraduationCap: () => JR,
	Grape: () => YR,
	GraphHub: () => XR,
	GraphPath: () => ZR,
	GraphRing: () => QR,
	GraphStar: () => $R,
	Grid: () => oz,
	Grid2X2: () => rz,
	Grid2X2Check: () => ez,
	Grid2X2Plus: () => tz,
	Grid2X2X: () => nz,
	Grid2x2: () => rz,
	Grid2x2Check: () => ez,
	Grid2x2Plus: () => tz,
	Grid2x2X: () => nz,
	Grid3X2: () => iz,
	Grid3X3: () => oz,
	Grid3X3Off: () => az,
	Grid3x2: () => iz,
	Grid3x3: () => oz,
	Grid3x3Off: () => az,
	GridLines: () => lz,
	GridLinesHorizontal: () => sz,
	GridLinesVertical: () => cz,
	Grip: () => fz,
	GripHorizontal: () => uz,
	GripVertical: () => dz,
	Groceries: () => pz,
	Group: () => mz,
	Guitar: () => gz,
	GuitarElectric: () => hz,
	HalfNote: () => _z,
	Ham: () => vz,
	Hamburger: () => yz,
	Hammer: () => bz,
	Hand: () => kz,
	HandCoins: () => xz,
	HandFist: () => Sz,
	HandGrab: () => Cz,
	HandHeart: () => wz,
	HandHelping: () => Tz,
	HandMetal: () => Ez,
	HandPlatter: () => Dz,
	HandTruck: () => Oz,
	Handbag: () => Az,
	HandleBottomRight: () => jz,
	HandsFolded: () => Mz,
	Handshake: () => Nz,
	HardDrive: () => Iz,
	HardDriveDownload: () => Pz,
	HardDriveUpload: () => Fz,
	HardHat: () => Lz,
	Hash: () => Rz,
	HatGlasses: () => Bz,
	Haze: () => zz,
	Hd: () => Vz,
	HdmiPort: () => Hz,
	Heading: () => lH,
	Heading1: () => Uz,
	Heading2: () => Wz,
	Heading3: () => Gz,
	Heading4: () => Kz,
	Heading5: () => qz,
	Heading6: () => Jz,
	HeadphoneOff: () => Yz,
	Headphones: () => Xz,
	Headset: () => Zz,
	Heart: () => aB,
	HeartCrack: () => Qz,
	HeartHandshake: () => $z,
	HeartMinus: () => eB,
	HeartOff: () => tB,
	HeartPlus: () => nB,
	HeartPulse: () => rB,
	HeartX: () => iB,
	Heater: () => oB,
	Helicopter: () => sB,
	HelpCircle: () => rj,
	HelpingHand: () => Tz,
	Hexagon: () => cB,
	Highlighter: () => lB,
	HikingStick: () => uB,
	History: () => IX,
	HockeyStick: () => dB,
	Hole: () => fB,
	Home: () => kB,
	Hop: () => mB,
	HopOff: () => pB,
	Hospital: () => hB,
	HotAirBalloon: () => gB,
	Hotel: () => _B,
	Hourglass: () => yB,
	HourglassCog: () => vB,
	House: () => kB,
	HouseArrowLeft: () => bB,
	HouseArrowRight: () => xB,
	HouseCog: () => SB,
	HouseCrackGround: () => CB,
	HouseHeart: () => wB,
	HousePlug: () => TB,
	HousePlus: () => DB,
	HousePlusCenter: () => EB,
	HouseWifi: () => OB,
	Houses: () => AB,
	IceCream: () => MB,
	IceCream2: () => jB,
	IceCreamBowl: () => jB,
	IceCreamCone: () => MB,
	IceHockey: () => dB,
	IceSkate: () => FB,
	IdCard: () => PB,
	IdCardLanyard: () => NB,
	Image: () => WB,
	ImageDown: () => IB,
	ImageExclamationPoint: () => LB,
	ImageMinus: () => RB,
	ImageOff: () => zB,
	ImagePlay: () => BB,
	ImagePlus: () => VB,
	ImageSparkles: () => HB,
	ImageUp: () => UB,
	ImageUpscale: () => GB,
	Images: () => KB,
	Import: () => qB,
	Inbox: () => JB,
	Indent: () => sU,
	IndentDecrease: () => oU,
	IndentIncrease: () => sU,
	IndianRupee: () => XB,
	Infinity: () => YB,
	Info: () => ZB,
	Inspect: () => D0,
	InspectionPanel: () => QB,
	Italic: () => $B,
	IterationCcw: () => eV,
	IterationCw: () => tV,
	IvBag: () => nV,
	Jacket: () => rV,
	JapaneseYen: () => iV,
	Joystick: () => aV,
	Kanban: () => oV,
	KanbanSquare: () => Y1,
	KanbanSquareDashed: () => N1,
	Kayak: () => sV,
	KazakhTenge: () => cV,
	Key: () => uV,
	KeyRound: () => lV,
	KeySquare: () => dV,
	Keyboard: () => mV,
	KeyboardMusic: () => fV,
	KeyboardOff: () => pV,
	Lambda: () => hV,
	Lamp: () => xV,
	LampCeiling: () => gV,
	LampDesk: () => _V,
	LampFloor: () => vV,
	LampWallDown: () => yV,
	LampWallUp: () => bV,
	LandPlot: () => SV,
	Landmark: () => CV,
	Languages: () => wV,
	Laptop: () => DV,
	Laptop2: () => EV,
	LaptopMinimal: () => EV,
	LaptopMinimalCheck: () => TV,
	Laser: () => OV,
	Lasso: () => AV,
	LassoSelect: () => kV,
	Laugh: () => bF,
	LayerArrowDown: () => jV,
	LayerArrowUp: () => MV,
	Layers: () => RV,
	Layers2: () => NV,
	Layers3: () => RV,
	LayersArrowDown: () => PV,
	LayersArrowUp: () => FV,
	LayersMinus: () => IV,
	LayersPlus: () => LV,
	Layout: () => Uq,
	LayoutArrowDown: () => zV,
	LayoutArrowRight: () => BV,
	LayoutDashboard: () => VV,
	LayoutFreeform: () => HV,
	LayoutGrid: () => GV,
	LayoutGridCircles: () => UV,
	LayoutGridPlus: () => WV,
	LayoutList: () => KV,
	LayoutPanelLeft: () => qV,
	LayoutPanelTop: () => JV,
	LayoutTemplate: () => YV,
	Leaf: () => tH,
	LeafyGreen: () => XV,
	Lectern: () => ZV,
	Lens: () => eH,
	LensConcave: () => QV,
	LensConvex: () => $V,
	LetterA: () => nH,
	LetterB: () => rH,
	LetterC: () => iH,
	LetterD: () => aH,
	LetterE: () => oH,
	LetterF: () => sH,
	LetterG: () => cH,
	LetterH: () => lH,
	LetterI: () => uH,
	LetterJ: () => dH,
	LetterK: () => fH,
	LetterL: () => pH,
	LetterM: () => mH,
	LetterN: () => hH,
	LetterO: () => gH,
	LetterP: () => _H,
	LetterQ: () => vH,
	LetterR: () => yH,
	LetterS: () => bH,
	LetterSpacing: () => xH,
	LetterT: () => CH,
	LetterText: () => a3,
	LetterU: () => SH,
	LetterV: () => wH,
	LetterW: () => TH,
	LetterX: () => EH,
	LetterY: () => DH,
	LetterZ: () => OH,
	Letters: () => kH,
	Library: () => jH,
	LibraryBig: () => AH,
	LibrarySquare: () => C0,
	LifeBuoy: () => MH,
	Ligature: () => NH,
	Lightbulb: () => FH,
	LightbulbOff: () => PH,
	Lighthouse: () => IH,
	LineChart: () => zO,
	LineDotBottomVertical: () => LH,
	LineDotLeftHorizontal: () => RH,
	LineDotRightHorizontal: () => zH,
	LineDotTopVertical: () => BH,
	LineHeight: () => VH,
	LineSquiggle: () => HH,
	LineStyle: () => WH,
	Link: () => XH,
	Link2: () => qH,
	Link2Off: () => KH,
	LinkBroken: () => UH,
	LinkHorizontal: () => qH,
	LinkHorizontalBroken: () => GH,
	LinkHorizontalOff: () => KH,
	LinkInterlocked: () => JH,
	LinkOff: () => YH,
	List: () => xU,
	ListCheck: () => ZH,
	ListChecks: () => QH,
	ListChevronsDownUp: () => $H,
	ListChevronsUpDown: () => eU,
	ListClock: () => tU,
	ListCollapse: () => nU,
	ListEnd: () => rU,
	ListFilter: () => aU,
	ListFilterPlus: () => iU,
	ListIndentDecrease: () => oU,
	ListIndentIncrease: () => sU,
	ListMinus: () => cU,
	ListMusic: () => lU,
	ListOrdered: () => uU,
	ListPlus: () => dU,
	ListRestart: () => fU,
	ListSortAscending: () => pU,
	ListSortDescending: () => mU,
	ListStart: () => hU,
	ListTodo: () => gU,
	ListTree: () => _U,
	ListVideo: () => vU,
	ListX: () => bU,
	ListXCorner: () => yU,
	Loader: () => wU,
	Loader2: () => SU,
	LoaderCircle: () => SU,
	LoaderPinwheel: () => CU,
	Locate: () => DU,
	LocateFixed: () => TU,
	LocateOff: () => EU,
	LocationEdit: () => cW,
	Lock: () => jU,
	LockKeyhole: () => kU,
	LockKeyholeOpen: () => OU,
	LockOpen: () => AU,
	LogIn: () => MU,
	LogOut: () => NU,
	Logs: () => PU,
	Lollipop: () => FU,
	Luggage: () => IU,
	MSquare: () => c0,
	Magnet: () => LU,
	Mail: () => QU,
	MailAlert: () => HU,
	MailBadge: () => RU,
	MailCheck: () => zU,
	MailClock: () => BU,
	MailDot: () => VU,
	MailExclamationPoint: () => HU,
	MailMinus: () => UU,
	MailOpen: () => WU,
	MailPen: () => GU,
	MailPlus: () => KU,
	MailQuestion: () => qU,
	MailQuestionMark: () => qU,
	MailSearch: () => JU,
	MailSend: () => YU,
	MailWarning: () => HU,
	MailX: () => XU,
	Mailbox: () => ZU,
	Mails: () => $U,
	Mango: () => eW,
	Map: () => _W,
	MapMinus: () => tW,
	MapPin: () => mW,
	MapPinCheck: () => rW,
	MapPinCheckInside: () => nW,
	MapPinHouse: () => iW,
	MapPinMinus: () => oW,
	MapPinMinusInside: () => aW,
	MapPinOff: () => sW,
	MapPinPen: () => cW,
	MapPinPlus: () => uW,
	MapPinPlusInside: () => lW,
	MapPinSearch: () => dW,
	MapPinX: () => pW,
	MapPinXInside: () => fW,
	MapPinned: () => hW,
	MapPlus: () => gW,
	Margin: () => wW,
	MarginBottom: () => vW,
	MarginHorizontal: () => yW,
	MarginLeft: () => bW,
	MarginRight: () => xW,
	MarginTop: () => SW,
	MarginVertical: () => CW,
	Mars: () => EW,
	MarsStroke: () => TW,
	Martini: () => DW,
	Maximize: () => kW,
	Maximize2: () => OW,
	Medal: () => AW,
	Megaphone: () => MW,
	MegaphoneOff: () => jW,
	Meh: () => xF,
	MemoryStick: () => NW,
	Menu: () => PW,
	MenuSquare: () => T0,
	Merge: () => FW,
	MessageCircle: () => JW,
	MessageCircleAlert: () => zW,
	MessageCircleCheck: () => IW,
	MessageCircleCode: () => LW,
	MessageCircleDashed: () => RW,
	MessageCircleDashedCheck: () => cee,
	MessageCircleExclamationPoint: () => zW,
	MessageCircleHeart: () => BW,
	MessageCircleMore: () => VW,
	MessageCircleOff: () => HW,
	MessageCirclePlus: () => UW,
	MessageCircleQuestion: () => WW,
	MessageCircleQuestionMark: () => WW,
	MessageCircleReply: () => GW,
	MessageCircleText: () => KW,
	MessageCircleWarning: () => zW,
	MessageCircleX: () => qW,
	MessageSquare: () => dG,
	MessageSquareAlert: () => eG,
	MessageSquareCheck: () => YW,
	MessageSquareCode: () => XW,
	MessageSquareDashed: () => ZW,
	MessageSquareDiff: () => QW,
	MessageSquareDot: () => $W,
	MessageSquareExclamationPoint: () => eG,
	MessageSquareHeart: () => tG,
	MessageSquareLock: () => nG,
	MessageSquareMore: () => rG,
	MessageSquareOff: () => iG,
	MessageSquarePlus: () => aG,
	MessageSquareQuote: () => oG,
	MessageSquareReply: () => sG,
	MessageSquareShare: () => cG,
	MessageSquareText: () => lG,
	MessageSquareWarning: () => eG,
	MessageSquareX: () => uG,
	MessagesCircle: () => fG,
	MessagesSquare: () => pG,
	Metronome: () => mG,
	Mic: () => yG,
	Mic2: () => vG,
	MicAudioLines: () => hG,
	MicOff: () => gG,
	MicSignal: () => _G,
	MicVocal: () => vG,
	Microchip: () => bG,
	Microscope: () => xG,
	Microwave: () => SG,
	MidiPort: () => CG,
	Milestone: () => wG,
	Milk: () => EG,
	MilkOff: () => TG,
	Minimize: () => OG,
	Minimize2: () => DG,
	Minus: () => kG,
	MinusCircle: () => qA,
	MinusSquare: () => E0,
	MirrorRectangular: () => AG,
	MirrorRound: () => MG,
	Monitor: () => YG,
	MonitorActivity: () => jG,
	MonitorCheck: () => NG,
	MonitorCloud: () => FG,
	MonitorCog: () => PG,
	MonitorDot: () => IG,
	MonitorDown: () => LG,
	MonitorOff: () => RG,
	MonitorPause: () => zG,
	MonitorPc: () => VG,
	MonitorPlay: () => BG,
	MonitorSmartphone: () => HG,
	MonitorSpeaker: () => UG,
	MonitorStop: () => WG,
	MonitorUp: () => GG,
	MonitorX: () => KG,
	Moon: () => JG,
	MoonStar: () => qG,
	Mop: () => ZG,
	MopSparkles: () => XG,
	Moped: () => QG,
	MoreHorizontal: () => eF,
	MoreVertical: () => $P,
	Mosque: () => $G,
	Motorbike: () => eK,
	MoundShovel: () => tK,
	Mountain: () => rK,
	MountainSnow: () => nK,
	Mouse: () => fK,
	MouseLeft: () => iK,
	MouseOff: () => aK,
	MousePointer: () => uK,
	MousePointer2: () => sK,
	MousePointer2Off: () => oK,
	MousePointerBan: () => cK,
	MousePointerClick: () => lK,
	MousePointerSquareDashed: () => P1,
	MouseRight: () => dK,
	Mouth: () => mK,
	MouthOff: () => pK,
	Move: () => OK,
	Move3D: () => hK,
	Move3d: () => hK,
	MoveDiagonal: () => _K,
	MoveDiagonal2: () => gK,
	MoveDown: () => bK,
	MoveDownLeft: () => vK,
	MoveDownRight: () => yK,
	MoveHorizontal: () => xK,
	MoveLeft: () => SK,
	MoveRight: () => CK,
	MoveUp: () => EK,
	MoveUpLeft: () => TK,
	MoveUpRight: () => wK,
	MoveVertical: () => DK,
	Music: () => YP,
	Music2: () => JP,
	Music3: () => _z,
	Music4: () => s$,
	Navigation: () => MK,
	Navigation2: () => jK,
	Navigation2Off: () => AK,
	NavigationOff: () => kK,
	NavigationVertical: () => jK,
	NavigationVerticalOff: () => AK,
	NepaliRupee: () => NK,
	Network: () => PK,
	Newspaper: () => FK,
	Nfc: () => IK,
	NigerianNaira: () => LK,
	NonBinary: () => RK,
	Notebook: () => UK,
	NotebookDot: () => zK,
	NotebookPen: () => BK,
	NotebookTabs: () => VK,
	NotebookText: () => HK,
	NotepadText: () => GK,
	NotepadTextDashed: () => WK,
	Numbers: () => KK,
	Nut: () => JK,
	NutOff: () => qK,
	Octagon: () => $K,
	OctagonAlert: () => YK,
	OctagonExclamationPoint: () => YK,
	OctagonMinus: () => XK,
	OctagonPause: () => ZK,
	OctagonX: () => QK,
	Omega: () => eq,
	Opacity: () => tq,
	Option: () => nq,
	Orbit: () => rq,
	Origami: () => iq,
	Outdent: () => oU,
	Package: () => hq,
	Package2: () => aq,
	PackageArrowBendUpLeft: () => oq,
	PackageCheck: () => sq,
	PackageMinus: () => cq,
	PackageOpen: () => lq,
	PackagePen: () => uq,
	PackagePlus: () => dq,
	PackageQuestionMark: () => fq,
	PackageSearch: () => pq,
	PackageX: () => mq,
	PaintBucket: () => gq,
	PaintGun: () => _q,
	PaintRoller: () => vq,
	Paintbrush: () => bq,
	Paintbrush2: () => yq,
	PaintbrushVertical: () => yq,
	Palette: () => xq,
	Palmtree: () => i6,
	Panda: () => Sq,
	PanelBottom: () => Eq,
	PanelBottomClose: () => Cq,
	PanelBottomDashed: () => wq,
	PanelBottomInactive: () => wq,
	PanelBottomOpen: () => Tq,
	PanelLeft: () => jq,
	PanelLeftClose: () => Dq,
	PanelLeftDashed: () => Oq,
	PanelLeftInactive: () => Oq,
	PanelLeftOpen: () => kq,
	PanelLeftRightDashed: () => Aq,
	PanelRight: () => Fq,
	PanelRightClose: () => Mq,
	PanelRightDashed: () => Nq,
	PanelRightInactive: () => Nq,
	PanelRightOpen: () => Pq,
	PanelTop: () => Bq,
	PanelTopBottomDashed: () => Iq,
	PanelTopClose: () => Lq,
	PanelTopDashed: () => Rq,
	PanelTopInactive: () => Rq,
	PanelTopOpen: () => zq,
	PanelsLeftBottom: () => Vq,
	PanelsLeftRight: () => MM,
	PanelsRightBottom: () => Hq,
	PanelsTopBottom: () => QX,
	PanelsTopLeft: () => Uq,
	PaperBag: () => Wq,
	Paperclip: () => Gq,
	Parasol: () => Kq,
	Parentheses: () => qq,
	Park: () => Jq,
	ParkingCircle: () => FA,
	ParkingCircleOff: () => PA,
	ParkingMeter: () => Yq,
	ParkingSquare: () => f0,
	ParkingSquareOff: () => d0,
	PartyPopper: () => Xq,
	Pause: () => Zq,
	PauseCircle: () => YA,
	PauseOctagon: () => ZK,
	PawPrint: () => Qq,
	PcCase: () => $q,
	Pen: () => rJ,
	PenBox: () => L0,
	PenLine: () => eJ,
	PenOff: () => tJ,
	PenSquare: () => L0,
	PenTool: () => nJ,
	Pencil: () => cJ,
	PencilLine: () => iJ,
	PencilOff: () => aJ,
	PencilRuler: () => oJ,
	PencilSparkles: () => sJ,
	Pentagon: () => lJ,
	Percent: () => uJ,
	PercentCircle: () => XA,
	PercentDiamond: () => YN,
	PercentSquare: () => R0,
	PerfumeBottle: () => dJ,
	Person: () => wJ,
	PersonArmsSpread: () => fJ,
	PersonCycling: () => pJ,
	PersonEllipse: () => mJ,
	PersonHeight: () => hJ,
	PersonRunning: () => gJ,
	PersonSitting: () => _J,
	PersonStanding: () => fJ,
	PersonSwimming: () => vJ,
	PersonWalking: () => xJ,
	PersonWalkingCane: () => yJ,
	PersonWalkingStick: () => bJ,
	PersonWheelchair: () => CJ,
	PersonWheelchairMobility: () => SJ,
	PersonsHoldingHands: () => TJ,
	Phi: () => EJ,
	PhilippinePeso: () => kJ,
	Phone: () => FJ,
	PhoneCall: () => DJ,
	PhoneForwarded: () => OJ,
	PhoneIncoming: () => AJ,
	PhoneLog: () => jJ,
	PhoneMissed: () => MJ,
	PhoneOff: () => NJ,
	PhoneOutgoing: () => PJ,
	Pi: () => IJ,
	PiSquare: () => z0,
	Piano: () => LJ,
	Pickaxe: () => RJ,
	PictureInPicture: () => BJ,
	PictureInPicture2: () => zJ,
	PieChart: () => GO,
	PiggyBank: () => VJ,
	Pilcrow: () => WJ,
	PilcrowLeft: () => HJ,
	PilcrowRight: () => UJ,
	PilcrowSquare: () => B0,
	Pill: () => KJ,
	PillBottle: () => GJ,
	Pin: () => JJ,
	PinOff: () => qJ,
	Pipette: () => XJ,
	Pizza: () => YJ,
	Plane: () => tY,
	PlaneLanding: () => $J,
	PlaneOff: () => ZJ,
	PlaneTakeoff: () => QJ,
	PlantPot: () => eY,
	Play: () => iY,
	PlayCircle: () => $A,
	PlayOff: () => nY,
	PlaySquare: () => V0,
	PlayingCard: () => rY,
	PlayingCards: () => sY,
	PlayingCardsFan: () => aY,
	Plug: () => uY,
	Plug2: () => oY,
	PlugZap: () => cY,
	PlugZap2: () => cY,
	Plus: () => lY,
	PlusCircle: () => ej,
	PlusSquare: () => H0,
	PocketKnife: () => dY,
	Podcast: () => _G,
	Podium: () => pY,
	Pointer: () => mY,
	PointerOff: () => fY,
	Popcorn: () => hY,
	Popsicle: () => gY,
	PoundSterling: () => _Y,
	Power: () => yY,
	PowerCircle: () => nj,
	PowerOff: () => vY,
	PowerSquare: () => U0,
	Presentation: () => bY,
	Printer: () => wY,
	Printer3D: () => xY,
	Printer3d: () => xY,
	PrinterCheck: () => SY,
	PrinterX: () => CY,
	Projector: () => TY,
	Proportions: () => EY,
	Puzzle: () => DY,
	Pyramid: () => OY,
	QrCode: () => kY,
	QuestionMark: () => AY,
	Quote: () => jY,
	Rabbit: () => MY,
	Radar: () => NY,
	Radiation: () => PY,
	Radical: () => IY,
	Radio: () => zY,
	RadioOff: () => FY,
	RadioReceiver: () => LY,
	RadioTower: () => RY,
	Radius: () => BY,
	Rainbow: () => VY,
	Rat: () => HY,
	Ratio: () => UY,
	Receipt: () => $Y,
	ReceiptCent: () => WY,
	ReceiptEuro: () => GY,
	ReceiptIndianRupee: () => KY,
	ReceiptJapaneseYen: () => qY,
	ReceiptPoundSterling: () => JY,
	ReceiptRussianRuble: () => YY,
	ReceiptSwissFranc: () => XY,
	ReceiptText: () => ZY,
	ReceiptTurkishLira: () => QY,
	RectangleCircle: () => eX,
	RectangleEllipsis: () => tX,
	RectangleGoggles: () => nX,
	RectangleHorizontal: () => aX,
	RectangleHorizontalPlay: () => rX,
	RectangleHorizontalPlus: () => iX,
	RectangleLandscapePlay: () => rX,
	RectangleVertical: () => oX,
	RectangleVerticalArrowDown: () => sX,
	Recycle: () => cX,
	Redo: () => dX,
	Redo2: () => lX,
	RedoDot: () => uX,
	RefreshCcw: () => pX,
	RefreshCcwDot: () => fX,
	RefreshCw: () => hX,
	RefreshCwOff: () => mX,
	Refrigerator: () => gX,
	Regex: () => _X,
	RemoveFormatting: () => vX,
	Repeat: () => SX,
	Repeat1: () => yX,
	Repeat2: () => bX,
	RepeatOff: () => xX,
	Replace: () => wX,
	ReplaceAll: () => CX,
	Reply: () => EX,
	ReplyAll: () => TX,
	Rewind: () => DX,
	Ribbon: () => OX,
	Road: () => kX,
	RobotArm: () => AX,
	RobotVacuum: () => jX,
	Rocket: () => MX,
	RockingChair: () => NX,
	RollerCoaster: () => FX,
	Rose: () => PX,
	Rotate3D: () => LX,
	Rotate3d: () => LX,
	RotateCcw: () => BX,
	RotateCcwClock: () => IX,
	RotateCcwKey: () => RX,
	RotateCcwSquare: () => zX,
	RotateCw: () => WX,
	RotateCwClock: () => VX,
	RotateCwFadingClock: () => HX,
	RotateCwSquare: () => UX,
	Route: () => qX,
	RouteArrowRight: () => GX,
	RouteOff: () => KX,
	Router: () => JX,
	Rows: () => ZX,
	Rows2: () => ZX,
	Rows2PlusBottom: () => YX,
	Rows2PlusTop: () => XX,
	Rows3: () => QX,
	Rows4: () => $X,
	Rss: () => eZ,
	RugbyBall: () => tZ,
	Ruler: () => rZ,
	RulerDimensionLine: () => nZ,
	RussianRuble: () => iZ,
	Sailboat: () => aZ,
	Salad: () => oZ,
	Sandwich: () => sZ,
	Satellite: () => lZ,
	SatelliteDish: () => cZ,
	SaudiRiyal: () => uZ,
	Save: () => gZ,
	SaveAll: () => dZ,
	SaveCheck: () => fZ,
	SaveOff: () => pZ,
	SavePen: () => mZ,
	SavePlus: () => hZ,
	Scale: () => vZ,
	Scale3D: () => _Z,
	Scale3d: () => _Z,
	Scaling: () => yZ,
	Scan: () => AZ,
	ScanBarcode: () => bZ,
	ScanBox: () => xZ,
	ScanEye: () => SZ,
	ScanFace: () => CZ,
	ScanHeart: () => wZ,
	ScanLine: () => TZ,
	ScanQrCode: () => EZ,
	ScanSearch: () => DZ,
	ScanSquare: () => OZ,
	ScanText: () => kZ,
	ScatterChart: () => YO,
	School: () => jZ,
	School2: () => N6,
	Scissors: () => MZ,
	ScissorsLineDashed: () => NZ,
	ScissorsSquare: () => q0,
	ScissorsSquareDashedBottom: () => v1,
	Scooter: () => PZ,
	ScratchBlocks: () => FZ,
	ScreenShare: () => LZ,
	ScreenShareOff: () => IZ,
	Screw: () => RZ,
	Screwdriver: () => zZ,
	Scroll: () => VZ,
	ScrollText: () => BZ,
	Search: () => JZ,
	SearchAlert: () => WZ,
	SearchCheck: () => HZ,
	SearchCode: () => UZ,
	SearchExclamationPoint: () => WZ,
	SearchSlash: () => KZ,
	SearchSparkles: () => GZ,
	SearchX: () => qZ,
	Section: () => YZ,
	Send: () => QZ,
	SendHorizonal: () => XZ,
	SendHorizontal: () => XZ,
	SendToBack: () => ZZ,
	SeparatorHorizontal: () => $Z,
	SeparatorVertical: () => eQ,
	Server: () => aQ,
	ServerCog: () => tQ,
	ServerCrash: () => lQ,
	ServerNas: () => nQ,
	ServerOff: () => rQ,
	ServerPlus: () => iQ,
	Settings: () => sQ,
	Settings2: () => oQ,
	Shapes: () => cQ,
	Share: () => dQ,
	Share2: () => uQ,
	Sheet: () => fQ,
	Shell: () => pQ,
	ShelvingUnit: () => mQ,
	Shield: () => jQ,
	ShieldAlert: () => bQ,
	ShieldBan: () => hQ,
	ShieldCheck: () => gQ,
	ShieldClose: () => AQ,
	ShieldCog: () => vQ,
	ShieldCogCorner: () => _Q,
	ShieldEllipsis: () => yQ,
	ShieldExclamationPoint: () => bQ,
	ShieldHalf: () => xQ,
	ShieldHouse: () => SQ,
	ShieldKeyhole: () => CQ,
	ShieldLock: () => wQ,
	ShieldMinus: () => TQ,
	ShieldOff: () => EQ,
	ShieldPlus: () => DQ,
	ShieldQuestion: () => OQ,
	ShieldQuestionMark: () => OQ,
	ShieldUser: () => kQ,
	ShieldX: () => AQ,
	Ship: () => PQ,
	ShipCargo: () => MQ,
	ShipWheel: () => NQ,
	Shirt: () => FQ,
	ShoppingBag: () => IQ,
	ShoppingBasket: () => LQ,
	ShoppingCart: () => BQ,
	ShoppingCartMinus: () => RQ,
	ShoppingCartPlus: () => zQ,
	Shovel: () => KQ,
	ShowerHead: () => VQ,
	Shredder: () => HQ,
	Shrimp: () => WQ,
	ShrimpOff: () => UQ,
	Shrink: () => GQ,
	Shrub: () => qQ,
	Shuffle: () => JQ,
	Shuttlecock: () => YQ,
	Sidebar: () => jq,
	SidebarClose: () => Dq,
	SidebarOpen: () => kq,
	Sigma: () => XQ,
	SigmaSquare: () => J0,
	Signal: () => t$,
	SignalHigh: () => ZQ,
	SignalLow: () => QQ,
	SignalMedium: () => $Q,
	SignalZero: () => e$,
	Signature: () => n$,
	Signpost: () => i$,
	SignpostBig: () => r$,
	Siren: () => o$,
	SirenOff: () => a$,
	SixteenthNotes: () => s$,
	SkipBack: () => g$,
	SkipForward: () => m$,
	Skull: () => c$,
	Slash: () => l$,
	SlashSquare: () => Y0,
	Slice: () => u$,
	Sliders: () => f$,
	SlidersHorizontal: () => d$,
	SlidersVertical: () => f$,
	Smartphone: () => v$,
	SmartphoneCharging: () => p$,
	SmartphoneNfc: () => h$,
	SmartphoneUserRound: () => _$,
	Smile: () => wF,
	SmilePlus: () => CF,
	Snail: () => y$,
	Snowflake: () => b$,
	SoapDispenserDroplet: () => x$,
	Sofa: () => S$,
	SolarPanel: () => C$,
	SortAsc: () => bC,
	SortDesc: () => nC,
	Soup: () => w$,
	Space: () => T$,
	Spade: () => E$,
	Sparkle: () => D$,
	Sparkles: () => O$,
	Speaker: () => k$,
	Speech: () => A$,
	SpellCheck: () => M$,
	SpellCheck2: () => j$,
	Spline: () => P$,
	SplinePointer: () => N$,
	Split: () => F$,
	SplitSquareHorizontal: () => g1,
	SplitSquareVertical: () => h1,
	Spool: () => I$,
	SportShoe: () => L$,
	Spotlight: () => R$,
	SprayCan: () => z$,
	Sprout: () => B$,
	Square: () => m2,
	SquareActivity: () => V$,
	SquareArrowDown: () => X$,
	SquareArrowDownEnter: () => H$,
	SquareArrowDownExit: () => U$,
	SquareArrowDownLeft: () => K$,
	SquareArrowDownLeftEnter: () => W$,
	SquareArrowDownLeftExit: () => G$,
	SquareArrowDownRight: () => Y$,
	SquareArrowDownRightEnter: () => q$,
	SquareArrowDownRightExit: () => J$,
	SquareArrowLeft: () => $$,
	SquareArrowLeftEnter: () => Z$,
	SquareArrowLeftExit: () => Q$,
	SquareArrowOutDownLeft: () => G$,
	SquareArrowOutDownRight: () => J$,
	SquareArrowOutUpLeft: () => o1,
	SquareArrowOutUpRight: () => l1,
	SquareArrowRight: () => n1,
	SquareArrowRightEnter: () => e1,
	SquareArrowRightExit: () => t1,
	SquareArrowUp: () => u1,
	SquareArrowUpEnter: () => r1,
	SquareArrowUpExit: () => i1,
	SquareArrowUpLeft: () => s1,
	SquareArrowUpLeftEnter: () => a1,
	SquareArrowUpLeftExit: () => o1,
	SquareArrowUpRight: () => d1,
	SquareArrowUpRightEnter: () => c1,
	SquareArrowUpRightExit: () => l1,
	SquareAsterisk: () => f1,
	SquareAxisDashedHorizontal: () => p1,
	SquareAxisDashedVertical: () => m1,
	SquareAxisHorizontal: () => h1,
	SquareAxisVertical: () => g1,
	SquareBookmark: () => _1,
	SquareBottomDashedScissors: () => v1,
	SquareCenterlineDashedHorizontal: () => m1,
	SquareCenterlineDashedVertical: () => p1,
	SquareChartGantt: () => y1,
	SquareCheck: () => x1,
	SquareCheckBig: () => b1,
	SquareChevronDown: () => S1,
	SquareChevronLeft: () => C1,
	SquareChevronRight: () => w1,
	SquareChevronUp: () => T1,
	SquareChevronsDown: () => E1,
	SquareChevronsLeft: () => D1,
	SquareChevronsRight: () => O1,
	SquareChevronsUp: () => k1,
	SquareCode: () => A1,
	SquareDashed: () => V1,
	SquareDashedBottom: () => M1,
	SquareDashedBottomCode: () => j1,
	SquareDashedKanban: () => N1,
	SquareDashedMousePointer: () => P1,
	SquareDashedPlus: () => F1,
	SquareDashedSearch: () => I1,
	SquareDashedText: () => z1,
	SquareDashedTopSolid: () => L1,
	SquareDashedX: () => B1,
	SquareDashedXCorner: () => R1,
	SquareDimensions: () => H1,
	SquareDivide: () => U1,
	SquareDot: () => W1,
	SquareEqual: () => G1,
	SquareExclamationPoint: () => K1,
	SquareFunction: () => q1,
	SquareGanttChart: () => y1,
	SquareKanban: () => Y1,
	SquareKanbanPlus: () => J1,
	SquareLetterA: () => X1,
	SquareLetterB: () => Z1,
	SquareLetterC: () => Q1,
	SquareLetterD: () => $1,
	SquareLetterE: () => e0,
	SquareLetterF: () => t0,
	SquareLetterG: () => n0,
	SquareLetterH: () => r0,
	SquareLetterI: () => i0,
	SquareLetterJ: () => a0,
	SquareLetterK: () => o0,
	SquareLetterL: () => s0,
	SquareLetterM: () => c0,
	SquareLetterN: () => l0,
	SquareLetterO: () => u0,
	SquareLetterP: () => f0,
	SquareLetterPOff: () => d0,
	SquareLetterQ: () => p0,
	SquareLetterR: () => h0,
	SquareLetterS: () => m0,
	SquareLetterT: () => _0,
	SquareLetterU: () => g0,
	SquareLetterV: () => v0,
	SquareLetterW: () => y0,
	SquareLetterX: () => b0,
	SquareLetterY: () => x0,
	SquareLetterZ: () => S0,
	SquareLibrary: () => C0,
	SquareList: () => w0,
	SquareM: () => c0,
	SquareMenu: () => T0,
	SquareMinus: () => E0,
	SquareMousePointer: () => D0,
	SquareOff: () => A0,
	SquarePadding: () => F0,
	SquarePaddingBottom: () => O0,
	SquarePaddingHorizontal: () => k0,
	SquarePaddingLeft: () => j0,
	SquarePaddingRight: () => M0,
	SquarePaddingTop: () => N0,
	SquarePaddingVertical: () => P0,
	SquareParking: () => f0,
	SquareParkingOff: () => d0,
	SquarePause: () => I0,
	SquarePen: () => L0,
	SquarePercent: () => R0,
	SquarePi: () => z0,
	SquarePilcrow: () => B0,
	SquarePlay: () => V0,
	SquarePlus: () => H0,
	SquarePlusCorner: () => G0,
	SquarePower: () => U0,
	SquareRadical: () => W0,
	SquareRoundCorner: () => K0,
	SquareScissors: () => q0,
	SquareSigma: () => J0,
	SquareSlash: () => Y0,
	SquareSparkles: () => X0,
	SquareSplitHorizontal: () => g1,
	SquareSplitVertical: () => h1,
	SquareSquare: () => Z0,
	SquareStack: () => Q0,
	SquareStar: () => $0,
	SquareStop: () => e2,
	SquareTerminal: () => t2,
	SquareText: () => d2,
	SquareTextAlignBottomCenter: () => n2,
	SquareTextAlignBottomLeft: () => r2,
	SquareTextAlignBottomRight: () => i2,
	SquareTextAlignMiddleCenter: () => a2,
	SquareTextAlignMiddleLeft: () => o2,
	SquareTextAlignMiddleRight: () => s2,
	SquareTextAlignTopCenter: () => c2,
	SquareTextAlignTopLeft: () => l2,
	SquareTextAlignTopRight: () => u2,
	SquareUser: () => p2,
	SquareUserRound: () => f2,
	SquareX: () => h2,
	SquaresExclude: () => g2,
	SquaresIntersect: () => _2,
	SquaresSubtract: () => v2,
	SquaresUnite: () => y2,
	Squircle: () => x2,
	SquircleDashed: () => b2,
	Squirrel: () => S2,
	StairsArrowDownLeft: () => C2,
	StairsArrowUpRight: () => w2,
	Stamp: () => T2,
	Star: () => M2,
	StarCheck: () => E2,
	StarHalf: () => D2,
	StarMinus: () => O2,
	StarOff: () => k2,
	StarPlus: () => A2,
	StarX: () => j2,
	Stars: () => O$,
	SteeringWheel: () => N2,
	StepBack: () => P2,
	StepForward: () => F2,
	Stethoscope: () => I2,
	Sticker: () => L2,
	StickyNote: () => U2,
	StickyNoteCheck: () => R2,
	StickyNoteMinus: () => B2,
	StickyNoteOff: () => z2,
	StickyNotePlus: () => V2,
	StickyNoteX: () => H2,
	StickyNotes: () => W2,
	Stone: () => G2,
	StopCircle: () => lj,
	Store: () => K2,
	StretchHorizontal: () => q2,
	StretchVertical: () => J2,
	Strikethrough: () => Y2,
	StrokeLineCapButt: () => X2,
	StrokeLineCapRound: () => Z2,
	StrokeLineCapSquare: () => Q2,
	StrokeLineJoinBevel: () => $2,
	StrokeLineJoinMiter: () => e4,
	StrokeLineJoinRound: () => t4,
	StrokeWidth: () => n4,
	Subscript: () => r4,
	Subtitles: () => ZD,
	Summary: () => i4,
	Sun: () => l4,
	SunDim: () => a4,
	SunMedium: () => o4,
	SunMoon: () => s4,
	SunSnow: () => c4,
	Sunrise: () => u4,
	Sunset: () => d4,
	Superscript: () => f4,
	SwatchBook: () => p4,
	SwissFranc: () => m4,
	SwitchCamera: () => g4,
	Sword: () => h4,
	Swords: () => _4,
	Syringe: () => v4,
	Table: () => D4,
	Table2: () => y4,
	TableCellsMerge: () => b4,
	TableCellsSplit: () => x4,
	TableColumnsSplit: () => S4,
	TableConfig: () => jM,
	TableOfContents: () => C4,
	TableProperties: () => w4,
	TableRowsSplit: () => T4,
	TableTennis: () => E4,
	Tablet: () => k4,
	TabletSmartphone: () => O4,
	Tablets: () => A4,
	Tag: () => N4,
	TagPlus: () => j4,
	TagX: () => M4,
	Tags: () => P4,
	Tally1: () => F4,
	Tally2: () => I4,
	Tally3: () => L4,
	Tally4: () => R4,
	Tally5: () => z4,
	Tangent: () => q4,
	Target: () => B4,
	Telescope: () => V4,
	TennisBall: () => H4,
	Tent: () => W4,
	TentTree: () => U4,
	Terminal: () => G4,
	TerminalSquare: () => t2,
	TestTube: () => J4,
	TestTube2: () => K4,
	TestTubeDiagonal: () => K4,
	TestTubes: () => Y4,
	Text: () => n3,
	TextAlignCenter: () => X4,
	TextAlignEnd: () => Z4,
	TextAlignJustify: () => t3,
	TextAlignJustifyCenter: () => Q4,
	TextAlignJustifyEnd: () => $4,
	TextAlignJustifyStart: () => e3,
	TextAlignStart: () => n3,
	TextCursor: () => i3,
	TextCursorInput: () => r3,
	TextInitial: () => a3,
	TextPen: () => o3,
	TextQuote: () => s3,
	TextSearch: () => c3,
	TextSelect: () => z1,
	TextSelection: () => z1,
	TextWrap: () => l3,
	Theater: () => u3,
	Thermometer: () => p3,
	ThermometerSnowflake: () => d3,
	ThermometerSun: () => f3,
	ThumbsDown: () => m3,
	ThumbsUp: () => h3,
	TicTacToe: () => g3,
	Ticket: () => C3,
	TicketCheck: () => _3,
	TicketMinus: () => v3,
	TicketPercent: () => y3,
	TicketPlus: () => b3,
	TicketSlash: () => x3,
	TicketX: () => S3,
	Tickets: () => T3,
	TicketsPlane: () => w3,
	Timeline: () => E3,
	Timer: () => k3,
	TimerOff: () => D3,
	TimerReset: () => O3,
	ToggleLeft: () => A3,
	ToggleRight: () => j3,
	Toilet: () => M3,
	Tombstone: () => F3,
	ToolCase: () => N3,
	Toolbox: () => P3,
	Toothbrush: () => L3,
	ToothbrushSparkles: () => I3,
	Tornado: () => R3,
	Torus: () => z3,
	Touchpad: () => V3,
	TouchpadOff: () => B3,
	TowelRack: () => H3,
	TowerControl: () => U3,
	ToyBrick: () => W3,
	Tractor: () => G3,
	TrafficCone: () => K3,
	Trailer: () => q3,
	Train: () => Z3,
	TrainFront: () => J3,
	TrainFrontTunnel: () => Q3,
	TrainHighSpeed: () => Y3,
	TrainTrack: () => X3,
	TramFront: () => Z3,
	Transgender: () => $3,
	Trash: () => n6,
	Trash2: () => n6,
	TrashLeaf: () => e6,
	TrashOff: () => t6,
	TreeDeciduous: () => r6,
	TreePalm: () => i6,
	TreePine: () => a6,
	Trees: () => o6,
	TrendingDown: () => s6,
	TrendingUp: () => l6,
	TrendingUpDown: () => c6,
	Triangle: () => m6,
	TriangleAlert: () => d6,
	TriangleDashed: () => u6,
	TriangleExclamationPoint: () => d6,
	TriangleRight: () => f6,
	TrianglesCenterlineDashedHorizontal: () => cO,
	TrianglesCenterlineDashedVertical: () => lO,
	Trophy: () => p6,
	Truck: () => g6,
	TruckElectric: () => h6,
	TubeLotion: () => _6,
	TurkishLira: () => v6,
	Turntable: () => b6,
	Turtle: () => y6,
	Tv: () => C6,
	Tv2: () => S6,
	TvMinimal: () => S6,
	TvMinimalPlay: () => x6,
	Type: () => T6,
	TypeOutline: () => w6,
	Umbrella: () => D6,
	UmbrellaOff: () => E6,
	Underline: () => O6,
	Undo: () => j6,
	Undo2: () => k6,
	UndoDot: () => A6,
	UnfoldHorizontal: () => DC,
	UnfoldVertical: () => EC,
	Ungroup: () => M6,
	University: () => N6,
	Unlink: () => UH,
	Unlink2: () => GH,
	Unlock: () => AU,
	UnlockKeyhole: () => OU,
	Unplug: () => P6,
	Upload: () => F6,
	UploadCloud: () => yM,
	Usb: () => L6,
	UsbCPort: () => I6,
	User: () => p8,
	User2: () => c8,
	UserCheck: () => R6,
	UserCheck2: () => Y6,
	UserCircle: () => dj,
	UserCircle2: () => uj,
	UserCog: () => z6,
	UserCog2: () => X6,
	UserExclamationPoint: () => B6,
	UserGroup: () => V6,
	UserKey: () => H6,
	UserLock: () => U6,
	UserMinus: () => W6,
	UserMinus2: () => e8,
	UserPen: () => G6,
	UserPlus: () => K6,
	UserPlus2: () => n8,
	UserRound: () => c8,
	UserRoundArrowLeft: () => q6,
	UserRoundCheck: () => Y6,
	UserRoundClock: () => J6,
	UserRoundCog: () => X6,
	UserRoundExclamationPoint: () => Z6,
	UserRoundGroup: () => Q6,
	UserRoundKey: () => $6,
	UserRoundMinus: () => e8,
	UserRoundPen: () => t8,
	UserRoundPlus: () => n8,
	UserRoundSearch: () => r8,
	UserRoundShield: () => i8,
	UserRoundStar: () => a8,
	UserRoundStethoscope: () => s8,
	UserRoundX: () => o8,
	UserSearch: () => l8,
	UserShield: () => u8,
	UserSquare: () => p2,
	UserSquare2: () => f2,
	UserStar: () => d8,
	UserX: () => f8,
	UserX2: () => o8,
	Users: () => _8,
	Users2: () => g8,
	UsersCollaboration: () => m8,
	UsersRound: () => g8,
	UsersRoundCollaboration: () => h8,
	Utensils: () => y8,
	UtensilsCrossed: () => v8,
	UtilityPole: () => b8,
	Van: () => x8,
	Variable: () => S8,
	Vault: () => C8,
	VectorPolygon: () => w8,
	VectorSquare: () => T8,
	Vegan: () => E8,
	VenetianMask: () => D8,
	Venus: () => k8,
	VenusAndMars: () => O8,
	Verified: () => $C,
	Vibrate: () => j8,
	VibrateOff: () => A8,
	Video: () => P8,
	VideoOff: () => M8,
	Videotape: () => N8,
	View: () => F8,
	Virus: () => L8,
	VirusOff: () => I8,
	Voicemail: () => R8,
	Volcano: () => z8,
	Volleyball: () => B8,
	Volume: () => G8,
	Volume1: () => V8,
	Volume2: () => H8,
	VolumeOff: () => U8,
	VolumeX: () => W8,
	Vote: () => K8,
	Wallet: () => Y8,
	Wallet2: () => J8,
	WalletCards: () => q8,
	WalletMinimal: () => J8,
	Wallpaper: () => X8,
	Wand: () => Q8,
	Wand2: () => Z8,
	WandSparkles: () => Z8,
	Warehouse: () => e5,
	WarehouseWaves: () => $8,
	WashingMachine: () => t5,
	Watch: () => n5,
	Waves: () => a5,
	WavesArrowDown: () => r5,
	WavesArrowUp: () => i5,
	WavesHorizontal: () => a5,
	WavesLadder: () => o5,
	WavesVertical: () => s5,
	Waypoints: () => c5,
	Webcam: () => u5,
	WebcamOff: () => l5,
	Webhook: () => f5,
	WebhookOff: () => d5,
	Weight: () => m5,
	WeightTilde: () => p5,
	Wheat: () => g5,
	WheatOff: () => h5,
	Whistle: () => _5,
	WholeWord: () => v5,
	Wifi: () => D5,
	WifiCog: () => y5,
	WifiHigh: () => b5,
	WifiLock: () => x5,
	WifiLow: () => S5,
	WifiOff: () => C5,
	WifiPen: () => w5,
	WifiSync: () => T5,
	WifiZero: () => E5,
	Wind: () => A5,
	WindArrowDown: () => O5,
	WindArrowUp: () => k5,
	Wine: () => M5,
	WineOff: () => j5,
	Workflow: () => N5,
	Worm: () => P5,
	WrapText: () => l3,
	Wrench: () => I5,
	WrenchOff: () => F5,
	X: () => R5,
	XCircle: () => fj,
	XLineTop: () => L5,
	XOctagon: () => QK,
	XSquare: () => h2,
	Zap: () => B5,
	ZapOff: () => z5,
	ZodiacAquarius: () => V5,
	ZodiacAries: () => H5,
	ZodiacCancer: () => U5,
	ZodiacCapricorn: () => W5,
	ZodiacGemini: () => G5,
	ZodiacLeo: () => K5,
	ZodiacLibra: () => q5,
	ZodiacOphiuchus: () => J5,
	ZodiacPisces: () => Y5,
	ZodiacSagittarius: () => X5,
	ZodiacScorpio: () => Z5,
	ZodiacTaurus: () => Q5,
	ZodiacVirgo: () => $5,
	ZoomIn: () => e7,
	ZoomOut: () => t7
}));
// src/components/_common/card/index.tsx
var n7 = /* @__PURE__ */ H("<div>"), r7 = (e) => {
	var t = n7();
	return K(t, () => e?.children), B(() => G(X("rounded-md border border-border-subtle bg-bg-surface-2 text-text-primary", e?.style)), (e, n) => {
		W(t, e, n);
	}), t;
};
oc(["click"]);
// src/components/_icons/chevronLeft.tsx
var i7 = /* @__PURE__ */ H("<svg><path d=\"m15 18-6-6 6-6\">"), a7 = (e) => {
	let t = I(e, "size", "color", "strokeWidth");
	var n = i7();
	return wc(n, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return e.size ?? 24;
		},
		get height() {
			return e.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return e.color ?? "currentColor";
		},
		get "stroke-width"() {
			return e.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, t], !0), n;
}, o7 = /* @__PURE__ */ H("<svg><path d=\"m9 18 6-6-6-6\">"), s7 = (e) => {
	let t = I(e, "size", "color", "strokeWidth");
	var n = o7();
	return wc(n, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return e.size ?? 24;
		},
		get height() {
			return e.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return e.color ?? "currentColor";
		},
		get "stroke-width"() {
			return e.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, t], !0), n;
};
// src/components/_common/datePicker/utils.ts
function c7(e) {
	return new Date(e.getFullYear(), e.getMonth(), e.getDate());
}
function l7(e, t) {
	return e.getFullYear() === t.getFullYear() && e.getMonth() === t.getMonth() && e.getDate() === t.getDate();
}
function u7(e, t) {
	return c7(e).getTime() < c7(t).getTime();
}
function d7(e, t) {
	return c7(e).getTime() > c7(t).getTime();
}
function f7(e) {
	let t = e.getFullYear(), n = e.getMonth(), r = new Date(t, n, 1).getDay(), i = new Date(t, n + 1, 0).getDate(), a = [];
	for (let e = 0; e < r; e++) a.push(null);
	for (let e = 1; e <= i; e++) a.push(new Date(t, n, e));
	for (; a.length % 7 != 0;) a.push(null);
	return a;
}
// src/components/_common/datePicker/index.tsx
var p7 = /* @__PURE__ */ H("<div class=\"flex flex-col gap-3 text-xs text-text-primary sm:flex-row sm:items-stretch\"><div class=w-[264px]></div><!>"), m7 = /* @__PURE__ */ H("<div class=\"flex flex-row flex-wrap gap-1 border-b border-border-subtle pb-2 sm:w-32 sm:shrink-0 sm:flex-col sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3\"><span class=\"hidden px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary sm:block\">Quick Select"), h7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Last 7 days"), g7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Last 30 days"), _7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">This month"), v7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Today"), y7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Tomorrow"), b7 = /* @__PURE__ */ H("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">In 7 days"), x7 = /* @__PURE__ */ H("<div class=\"mb-2.5 flex items-center justify-between\"><button type=button aria-label=\"Previous year\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\"></button><span class=\"font-mono text-xs font-semibold text-text-primary\"></span><button type=button aria-label=\"Next year\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">"), S7 = /* @__PURE__ */ H("<div class=\"grid grid-cols-3 gap-1.5\">"), C7 = /* @__PURE__ */ H("<div class=\"mb-2.5 flex items-center justify-between\"><button type=button aria-label=\"Previous month\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\"></button><span class=\"font-medium text-text-primary\"></span><button type=button aria-label=\"Next month\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">"), w7 = /* @__PURE__ */ H("<div class=\"mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-text-tertiary\">"), T7 = /* @__PURE__ */ H("<div role=grid class=\"grid grid-cols-7 gap-1\">"), E7 = /* @__PURE__ */ H("<button type=button>"), D7 = /* @__PURE__ */ H("<span class=\"flex h-7 w-full items-center justify-center\">"), O7 = /* @__PURE__ */ H("<span class=\"w-full aspect-square\"aria-hidden=true>"), k7 = /* @__PURE__ */ H("<button type=button role=gridcell>"), A7 = /* @__PURE__ */ H("<div class=\"border-t border-border-subtle pt-3 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0\">"), j7 = /* @__PURE__ */ H("<div><button type=button aria-haspopup=dialog><span></span><span class=\"flex shrink-0 items-center gap-1\"><!><!>"), M7 = /* @__PURE__ */ H("<div>"), N7 = /* @__PURE__ */ H("<span role=button aria-label=\"Clear date\"class=\"inline-flex h-4 w-4 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), P7 = /* @__PURE__ */ H("<div role=dialog aria-label=\"Date picker\"class=\"rounded-lg border border-border-strong bg-bg-surface p-3\">"), F7 = [
	"Su",
	"Mo",
	"Tu",
	"We",
	"Th",
	"Fr",
	"Sa"
], I7 = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
function L7(e) {
	return e.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
function R7(e, t) {
	let n = new Date(e);
	return n.setDate(n.getDate() + t), n;
}
function z7(e) {
	let t = () => e.mode ?? "single", n = () => e.timeFormat ?? "24h", r = () => e.clearable ?? !0, [i, a] = R(e.defaultValue ?? null), [o, s] = R(e.defaultRangeValue ?? {
		start: null,
		end: null
	}), [c, l] = R(e.defaultMultipleValue ?? []), [u, d] = R(null), [f, p] = R(!1), [m, h] = R(), [g, _] = R(), v = () => e.value === void 0 ? i() : e.value, y = () => e.rangeValue === void 0 ? o() : e.rangeValue, b = () => e.multipleValue === void 0 ? c() : e.multipleValue, [x, S] = R(() => {
		let e = v() ?? y().start ?? b()[0] ?? /* @__PURE__ */ new Date();
		return new Date(e.getFullYear(), e.getMonth(), 1);
	}), C = (t) => {
		e.value === void 0 && a(t), e.onChange?.(t);
	}, w = (t) => {
		e.rangeValue === void 0 && s(t), e.onRangeChange?.(t);
	}, T = (t) => {
		e.multipleValue === void 0 && l(t), e.onMultipleChange?.(t);
	}, E = (t) => !!(e.minDate && u7(t, e.minDate) || e.maxDate && d7(t, e.maxDate)), D = (n) => {
		if (E(n)) return;
		let r = t();
		if (r === "single") C(n), e.inline || p(!1);
		else if (r === "datetime") {
			let e = v(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), e ? e.getHours() : 9, e ? e.getMinutes() : 0, e ? e.getSeconds() : 0);
			C(t);
		} else if (r === "multiple") {
			let e = b(), t = e.some((e) => l7(e, n)) ? e.filter((e) => !l7(e, n)) : [...e, n];
			T(t);
		} else if (r === "range") {
			let t = y();
			if (!t.start || t.start && t.end) {
				w({
					start: n,
					end: null
				});
				return;
			}
			u7(n, t.start) ? w({
				start: n,
				end: t.start
			}) : w({
				start: t.start,
				end: n
			}), e.inline || p(!1);
		}
	}, ee = (e) => {
		if (!e) return;
		let t = v() ?? /* @__PURE__ */ new Date();
		C(new Date(t.getFullYear(), t.getMonth(), t.getDate(), e.hours, e.minutes, e.seconds ?? 0));
	}, te = L(() => {
		let e = v();
		return e ? {
			hours: e.getHours(),
			minutes: e.getMinutes(),
			seconds: e.getSeconds()
		} : {
			hours: 9,
			minutes: 0,
			seconds: 0
		};
	}), ne = (n) => {
		n.stopPropagation(), e.disabled || (t() === "range" ? w({
			start: null,
			end: null
		}) : t() === "multiple" ? T([]) : C(null));
	}, re = L(() => {
		let e = t();
		if (e === "single") {
			let e = v();
			return e ? L7(e) : "";
		}
		if (e === "month") {
			let e = v();
			return e ? e.toLocaleDateString(void 0, {
				month: "long",
				year: "numeric"
			}) : "";
		}
		if (e === "datetime") {
			let e = v();
			if (!e) return "";
			let t = vx({
				hours: e.getHours(),
				minutes: e.getMinutes(),
				seconds: e.getSeconds()
			}, n(), !1);
			return `${L7(e)} · ${t}`;
		}
		if (e === "range") {
			let e = y();
			return !e.start && !e.end ? "" : `${e.start ? L7(e.start) : "Start"} → ${e.end ? L7(e.end) : "End"}`;
		}
		let r = b();
		return r.length === 0 ? "" : r.length <= 2 ? r.map(L7).join(", ") : `${r.length} dates selected`;
	}), O = (e) => {
		let n = t();
		if (n === "single" || n === "datetime") {
			let t = v();
			return t ? l7(e, t) : !1;
		}
		if (n === "multiple") return b().some((t) => l7(t, e));
		if (n === "range") {
			let t = y();
			return !!(t.start && l7(e, t.start) || t.end && l7(e, t.end));
		}
		return !1;
	}, ie = (e) => {
		if (t() !== "range") return !1;
		let n = y(), r = n.start, i = n.end ?? u();
		if (!r || !i) return !1;
		let a = u7(r, i) ? r : i, o = u7(r, i) ? i : r;
		return d7(e, a) && u7(e, o);
	}, ae = L(() => f7(x())), oe = () => c7(/* @__PURE__ */ new Date());
	Ds(() => [
		f(),
		m(),
		g()
	], ([e, t, n]) => {
		if (e && t && n) return Db(() => t, () => n, "bottom-start", 6);
	}), Ds(() => f(), (e) => {
		if (!e) {
			_(void 0);
			return;
		}
		let t = (e) => {
			e.key === "Escape" && p(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), Ob(f, m, g, () => p(!1));
	let k = () => (() => {
		var r = p7(), i = r.firstChild, a = i.nextSibling;
		return K(r, (() => {
			var n = V(() => !(!e.presets || t() !== "single" && t() !== "range" && t() !== "datetime"));
			return () => n() ? (() => {
				var e = m7();
				return K(e, (() => {
					var e = V(() => t() === "range");
					return () => e() ? [
						(() => {
							var e = h7();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								w({
									start: R7(e, -6),
									end: e
								});
							}, e;
						})(),
						(() => {
							var e = g7();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								w({
									start: R7(e, -29),
									end: e
								});
							}, e;
						})(),
						(() => {
							var e = _7();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								w({
									start: new Date(e.getFullYear(), e.getMonth(), 1),
									end: new Date(e.getFullYear(), e.getMonth() + 1, 0)
								});
							}, e;
						})()
					] : [
						(() => {
							var e = v7();
							return e._$$click = () => D(/* @__PURE__ */ new Date()), e;
						})(),
						(() => {
							var e = y7();
							return e._$$click = () => D(R7(/* @__PURE__ */ new Date(), 1)), e;
						})(),
						(() => {
							var e = b7();
							return e._$$click = () => D(R7(/* @__PURE__ */ new Date(), 7)), e;
						})()
					];
				})(), null), e;
			})() : void 0;
		})(), i), K(i, (() => {
			var n = V(() => t() === "month");
			return () => n() ? [(() => {
				var e = x7(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
				return t._$$click = () => S((e) => new Date(e.getFullYear() - 1, e.getMonth(), 1)), K(t, z(a7, { size: 14 })), K(n, () => x().getFullYear()), r._$$click = () => S((e) => new Date(e.getFullYear() + 1, e.getMonth(), 1)), K(r, z(s7, { size: 14 })), e;
			})(), (() => {
				var t = S7();
				return K(t, z(Is, {
					each: I7,
					children: (t, n) => {
						let r = () => {
							let e = v();
							return !!(e && e.getFullYear() === x().getFullYear() && e.getMonth() === n());
						};
						var i = E7();
						return i._$$click = () => {
							C(new Date(x().getFullYear(), n(), 1)), e.inline || p(!1);
						}, K(i, t), B(() => G(X("rounded-md border px-2 py-2 text-xs font-medium transition-colors cursor-pointer", r() ? "border-primary-600 bg-primary-600 text-white" : "border-border-subtle bg-bg-surface-2/60 text-text-secondary hover:border-border hover:text-text-primary")), (e, t) => {
							W(i, e, t);
						}), i;
					}
				})), t;
			})()] : [
				(() => {
					var e = C7(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
					return t._$$click = () => S((e) => new Date(e.getFullYear(), e.getMonth() - 1, 1)), K(t, z(a7, { size: 14 })), K(n, () => x().toLocaleDateString(void 0, {
						month: "long",
						year: "numeric"
					})), r._$$click = () => S((e) => new Date(e.getFullYear(), e.getMonth() + 1, 1)), K(r, z(s7, { size: 14 })), e;
				})(),
				(() => {
					var e = w7();
					return K(e, z(Is, {
						each: F7,
						children: (e) => (() => {
							var t = D7();
							return K(t, e), t;
						})()
					})), e;
				})(),
				(() => {
					var e = T7();
					return K(e, z(Is, {
						get each() {
							return ae();
						},
						children: (e) => z(Ls, {
							when: e,
							get fallback() {
								return O7();
							},
							children: (e) => {
								let n = () => O(e()), r = () => ie(e()), i = () => l7(e(), oe()), a = () => E(e());
								var o = k7();
								return o._$$click = () => D(e()), o.addEventListener("mouseleave", () => t() === "range" && d(null)), o.addEventListener("mouseenter", () => t() === "range" && d(e())), K(o, () => e().getDate()), B(() => ({
									e: a(),
									t: n() ? "true" : "false",
									a: G(X("flex w-full aspect-square items-center justify-center rounded-md text-xs tabular-nums transition-colors duration-[110ms]", a() ? "cursor-not-allowed text-text-disabled" : n() ? "bg-primary-600 text-white font-semibold hover:bg-primary-500 cursor-pointer" : r() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 cursor-pointer" : i() ? "border border-primary-subtle-border text-primary-600 dark:text-primary-300 font-medium hover:bg-bg-surface-2 cursor-pointer" : "text-text-primary hover:bg-bg-surface-2 cursor-pointer"))
								}), ({ e, t, a: n }, r) => {
									e !== r?.e && U(o, "disabled", e), t !== r?.t && U(o, "aria-selected", t), W(o, n, r?.a);
								}), o;
							}
						})
					})), e;
				})()
			];
		})()), K(r, (() => {
			var e = V(() => t() === "datetime");
			return () => e() ? (() => {
				var e = A7();
				return K(e, z(bx, {
					inline: !0,
					get format() {
						return n();
					},
					get value() {
						return te();
					},
					onChange: ee,
					class: "border-0 p-0"
				})), e;
			})() : void 0;
		})(), a), r;
	})();
	return V(() => V(() => !e.inline)() ? (() => {
		var t = j7(), n = t.firstChild, i = n.firstChild, a = i.nextSibling, o = a.firstChild, s = o.nextSibling;
		return n._$$click = () => p((e) => !e), Nc(() => (e) => h(e), n), K(i, () => re() || (e.placeholder ?? "Select date...")), K(a, (() => {
			var e = V(() => !!(r() && re()));
			return () => e() ? (() => {
				var e = N7();
				return e._$$click = ne, e;
			})() : void 0;
		})(), o), K(a, z($y, {
			size: 13,
			get class() {
				return X("text-text-tertiary transition-transform", f() && "rotate-180");
			}
		}), s), K(t, (() => {
			var e = V(() => !!(f() && typeof document < "u"));
			return () => e() ? z(ol, {
				get mount() {
					return document.body;
				},
				get children() {
					var e = P7();
					return Nc(() => (e) => _(e), e), K(e, k), e;
				}
			}) : void 0;
		})(), null), B(() => ({
			e: G(X("relative w-full", e.class)),
			t: e.disabled,
			a: f() ? "true" : "false",
			o: G(X("flex min-h-[38px] w-full items-center justify-between gap-2 rounded-md border bg-bg-surface px-3 py-1.5 text-xs transition-colors", e.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : f() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong")),
			i: G(X("truncate", re() ? "text-text-primary" : "text-text-tertiary"))
		}), ({ e, t: r, a, o, i: s }, c) => {
			W(t, e, c?.e), r !== c?.t && U(n, "disabled", r), a !== c?.a && U(n, "aria-expanded", a), W(n, o, c?.o), W(i, s, c?.i);
		}), t;
	})() : (() => {
		var t = M7();
		return K(t, k), B(() => G(X("w-fit rounded-lg border border-border bg-bg-surface p-3", e.class)), (e, n) => {
			W(t, e, n);
		}), t;
	})());
}
oc(["click"]);
// src/components/_common/emptyState/index.tsx
var B7 = /* @__PURE__ */ H("<div><p class=\"text-sm font-semibold text-text-primary\"></p><!><!>"), V7 = /* @__PURE__ */ H("<p class=\"max-w-sm text-xs leading-relaxed text-text-secondary\">");
function H7(e) {
	let t = I(e, "title", "description", "class", "children");
	var n = B7(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
	return wc(n, [{ get class() {
		return X("flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-bg-surface/60 px-6 py-8 text-center", e.class);
	} }, t], !0), K(r, () => e.title), K(n, (() => {
		var t = V(() => !!e.description);
		return () => t() ? (() => {
			var t = V7();
			return K(t, () => e.description), t;
		})() : void 0;
	})(), i), K(n, () => e.children, a), n;
}
// src/components/_common/image/index.tsx
var U7 = /* @__PURE__ */ H("<figcaption>"), W7 = /* @__PURE__ */ H("<figure><div><!><!><!><!></div><!><!>"), G7 = /* @__PURE__ */ H("<div class=\"skeleton-shimmer absolute inset-0 z-10\"aria-hidden=true>"), K7 = /* @__PURE__ */ H("<img>", 1), q7 = /* @__PURE__ */ H("<div class=\"flex min-h-[120px] h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-text-tertiary\"><svg width=24 height=24 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><rect width=18 height=18 x=3 y=3 rx=2 ry=2></rect><circle cx=9 cy=9 r=2></circle><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path></svg><span class=\"text-xs font-medium text-text-secondary\">"), J7 = /* @__PURE__ */ H("<div class=\"pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5\">"), Y7 = /* @__PURE__ */ H("<span aria-hidden=true class=\"pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-bg-surface/85 text-text-primary opacity-0 backdrop-blur-sm transition-opacity duration-[150ms] group-hover:opacity-100\"><svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><circle cx=11 cy=11 r=8></circle><path d=\"m21 21-4.3-4.3\"></path><path d=\"M11 8v6\"></path><path d=\"M8 11h6\">"), X7 = /* @__PURE__ */ H("<div role=dialog aria-modal=true class=\"fixed inset-0 z-[110] flex flex-col items-center justify-center gap-3 bg-black/80 p-6 backdrop-blur-sm\"><button type=button aria-label=\"Close zoomed image\"class=\"absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-bg-surface text-text-primary hover:bg-bg-surface-2 cursor-pointer\"><svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round aria-hidden=true><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button><img class=\"max-h-[82vh] max-w-[90vw] rounded-lg border border-border object-contain\">"), Z7 = /* @__PURE__ */ H("<p class=\"max-w-xl text-center text-xs text-white/85\">"), Q7 = {
	auto: "",
	"1/1": "aspect-square",
	"4/3": "aspect-[4/3]",
	"16/9": "aspect-video",
	"21/9": "aspect-[21/9]",
	"3/4": "aspect-[3/4]"
}, $7 = {
	cover: "object-cover",
	contain: "object-contain",
	fill: "object-fill",
	none: "object-none",
	"scale-down": "object-scale-down"
}, e9 = {
	none: "rounded-none",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	full: "rounded-full"
}, t9 = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
function n9(e) {
	var t = U7();
	return K(t, () => e.children), B(() => G(X("mt-2 text-xs leading-relaxed text-text-secondary", t9[e.align ?? "left"], e.class)), (e, n) => {
		W(t, e, n);
	}), t;
}
function r9(e) {
	let t = I(e, "src", "alt", "fallbackSrc", "fallback", "caption", "captionAlign", "aspectRatio", "fit", "radius", "zoomable", "showSkeleton", "overlay", "figureClass", "frameClass", "captionClass", "class", "onLoadStatusChange", "onLoad", "onError"), [n, r] = R("loading"), [i, a] = R(e.src), [o, s] = R(!1), c, l, u = (t) => {
		r(t), e.onLoadStatusChange?.(t);
	};
	Ds(() => e.src, (e) => {
		a(e), u("loading");
	}), Xr(() => {
		c && c.complete && c.naturalWidth > 0 && u("loaded");
	}), Ds(() => o(), (e) => {
		if (!e || typeof document > "u") return;
		let t = (e) => {
			e.key === "Escape" && s(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), Ds(() => !!(e.zoomable && n() === "loaded" && l), (e) => {
		if (e && l) return qy(l);
	});
	let d = () => e9[e.radius ?? "lg"];
	var f = W7(), p = f.firstChild, m = p.firstChild, h = m.nextSibling, g = h.nextSibling, _ = g.nextSibling, v = p.nextSibling, y = v.nextSibling;
	p._$$keydown = (t) => {
		e.zoomable && n() === "loaded" && (t.key === "Enter" || t.key === " ") && (t.preventDefault(), s(!0));
	}, p._$$click = () => {
		e.zoomable && n() === "loaded" && s(!0);
	};
	var b = l;
	return typeof b == "function" || Array.isArray(b) ? Nc(() => b, p) : l = p, K(p, (() => {
		var t = V(() => !!((e.showSkeleton ?? !0) && n() === "loading"));
		return () => t() ? G7() : void 0;
	})(), m), K(p, (() => {
		var r = V(() => n() !== "error");
		return () => r() ? (() => {
			var r = K7();
			wc(r, [{
				get src() {
					return i();
				},
				get alt() {
					return e.alt;
				},
				get loading() {
					return e.loading ?? "lazy";
				},
				get decoding() {
					return e.decoding ?? "async";
				},
				onLoad: (t) => {
					u("loaded"), typeof e.onLoad == "function" && e.onLoad(t);
				},
				onError: (t) => {
					e.fallbackSrc && i() !== e.fallbackSrc ? a(e.fallbackSrc) : (u("error"), typeof e.onError == "function" && e.onError(t));
				},
				get class() {
					return X("block h-full w-full transition-[opacity,transform] duration-[280ms] ease-[var(--ease-out)]", $7[e.fit ?? "cover"], n() === "loaded" ? "opacity-100 scale-100" : "opacity-0 scale-[1.01]", e.zoomable && n() === "loaded" ? "group-hover:scale-[1.02]" : "", e.class);
				}
			}, t], !1);
			var o = c;
			return typeof o == "function" || Array.isArray(o) ? Nc(() => o, r) : c = r, r;
		})() : z(Ls, {
			get when() {
				return !e.fallback;
			},
			get fallback() {
				return e.fallback;
			},
			get children() {
				var t = q7(), n = t.firstChild.nextSibling;
				return K(n, () => e.alt || "Image unavailable"), t;
			}
		});
	})(), h), K(p, (() => {
		var t = V(() => !!e.overlay);
		return () => t() ? (() => {
			var t = J7();
			return K(t, () => e.overlay), t;
		})() : void 0;
	})(), g), K(p, (() => {
		var t = V(() => !!(e.zoomable && n() === "loaded"));
		return () => t() ? Y7() : void 0;
	})(), _), K(f, (() => {
		var t = V(() => !!e.caption);
		return () => t() ? z(n9, {
			get align() {
				return e.captionAlign;
			},
			get class() {
				return e.captionClass;
			},
			get children() {
				return e.caption;
			}
		}) : void 0;
	})(), v), K(f, (() => {
		var t = V(() => !!(o() && typeof document < "u"));
		return () => t() ? z(ol, {
			get mount() {
				return document.body;
			},
			get children() {
				var t = X7(), n = t.firstChild, r = n.nextSibling;
				return t._$$click = () => s(!1), n._$$click = () => s(!1), r._$$click = (e) => e.stopPropagation(), K(t, (() => {
					var t = V(() => !!e.caption);
					return () => t() ? (() => {
						var t = Z7();
						return K(t, () => e.caption), t;
					})() : void 0;
				})(), null), B(() => ({
					e: e.alt,
					t: i(),
					a: e.alt
				}), ({ e, t: n, a: i }, a) => {
					e !== a?.e && U(t, "aria-label", e), n !== a?.t && U(r, "src", n), i !== a?.a && U(r, "alt", i);
				}), t;
			}
		}) : void 0;
	})(), y), B(() => ({
		e: G(X("m-0 flex flex-col", e.figureClass)),
		t: e.zoomable ? "button" : void 0,
		a: e.zoomable ? 0 : void 0,
		o: e.zoomable ? `Zoom ${e.alt}` : void 0,
		i: G(X("group relative overflow-hidden border border-border bg-bg-surface-2", Q7[e.aspectRatio ?? "auto"], d(), e.zoomable && n() === "loaded" ? "cursor-zoom-in" : "", e.frameClass))
	}), ({ e, t, a: n, o: r, i }, a) => {
		W(f, e, a?.e), t !== a?.t && U(p, "role", t), n !== a?.a && U(p, "tabindex", n), r !== a?.o && U(p, "aria-label", r), W(p, i, a?.i);
	}), f;
}
oc(["click", "keydown"]);
// src/utils/formErrors.ts
var i9 = "mt-1 text-xs font-medium text-danger-subtle-text", a9 = (e) => V(() => e.children), o9 = (e) => z(ul, vs({
	get component() {
		return e.as || "input";
	},
	ref(t) {
		var n = e.ref;
		typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e.ref = t;
	},
	get class() {
		return X("w-full rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-primary-500", e.style, e.class);
	}
}, I(e, "as", "ref", "children", "style", "class"), { get children() {
	return e.children;
} })), s9 = (e) => z(ul, vs({
	get component() {
		return e.as || "label";
	},
	ref(t) {
		var n = e.ref;
		typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e.ref = t;
	},
	get class() {
		return X("text-xs font-medium text-text-secondary", e.style, e.class);
	}
}, I(e, "as", "children", "ref", "style", "class"), { get children() {
	return e.children;
} })), c9 = (e) => z(ul, vs({
	ref(t) {
		var n = e.ref;
		typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e.ref = t;
	},
	get component() {
		return e.as || "p";
	},
	get class() {
		return X(i9, e.style, e.class);
	},
	"data-form-error": ""
}, I(e, "children", "as", "style", "ref", "class"), { get children() {
	return e.children;
} })), l9 = (e) => z(ul, vs({
	ref(t) {
		var n = e.ref;
		typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e.ref = t;
	},
	get component() {
		return e.as || "div";
	},
	get class() {
		return X(e.style, e.class);
	}
}, I(e, "children", "as", "style", "ref", "class"), { get children() {
	return e.children;
} })), u9 = {
	Root: a9,
	Field: o9,
	Label: s9,
	Error: c9,
	Icon: l9,
	Container: l9
}, d9 = "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
function f9(e) {
	return Array.from(e.querySelectorAll(d9)).filter((e) => e.offsetParent !== null);
}
function p9(e, t, n) {
	Ds(() => [t(), e()], ([e, t]) => {
		if (!e || !t || typeof document > "u") return;
		let r = document.activeElement ?? void 0;
		if (!t.contains(document.activeElement)) {
			let [e] = f9(t);
			e ? e.focus({ preventScroll: !0 }) : (t.setAttribute("tabindex", "-1"), t.focus({ preventScroll: !0 }));
		}
		let i = (e) => {
			if (e.key !== "Tab") return;
			let n = f9(t);
			if (n.length === 0) {
				e.preventDefault();
				return;
			}
			let r = n[0], i = n[n.length - 1];
			e.shiftKey && document.activeElement === r ? (e.preventDefault(), i.focus()) : !e.shiftKey && document.activeElement === i && (e.preventDefault(), r.focus());
		};
		return t.addEventListener("keydown", i), () => {
			t.removeEventListener("keydown", i), (qn(() => n?.()) ?? r)?.focus?.({ preventScroll: !0 });
		};
	});
}
// src/utils/createLocalId.ts
var m9 = 0;
function h9() {
	return `${Date.now().toString(36)}${(m9++).toString(36)}`;
}
// src/components/_common/container/index.tsx
var g9 = (e) => z(ul, vs({
	get class() {
		return X("", e?.style, e?.class);
	},
	ref(t) {
		var n = e?.ref;
		typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e && (e.ref = t);
	},
	get component() {
		return e?.as || "div";
	}
}, I(e, "ref", "as", "children", "style", "class"), { get children() {
	return e?.children;
} })), _9 = bs(), v9 = () => {
	let e = xs(_9);
	if (!e) throw Error("Modal component must be inside [Modal.Root]");
	return e;
}, y9 = /* @__PURE__ */ H("<div data-animated class=\"fixed inset-0 z-50 bg-black/55 will-change-[opacity]\"aria-hidden=true style=opacity:0>"), b9 = /* @__PURE__ */ H("<div>"), x9 = {
	Root: (e) => {
		let [t, n] = R(!1), [r, i] = R(), [a, o] = R(), [s, c] = R(), l = () => e.open ?? t(), u = () => p(!l()), d = () => p(!0), f = () => p(!1), p = (t) => {
			e.onOpenChange ? e.onOpenChange(t) : n(t);
		};
		return Ds(() => l(), (e) => {
			if (!e) return;
			let t = (e) => {
				e.key === "Escape" && f();
			};
			return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
		}), z(_9, {
			value: {
				isOpen: l,
				toggle: u,
				open: d,
				close: f,
				setTrigger: i,
				setContent: o,
				trigger: r,
				content: a,
				titleId: s,
				setTitleId: c
			},
			get children() {
				return e?.children;
			}
		});
	},
	Trigger: (e) => {
		let t = I(e, "as", "children", "ref", "style", "class"), n = v9(), r;
		return Xr(() => {
			if (r) return qy(r);
		}), z(ul, vs({
			get component() {
				return e?.as || "button";
			},
			get class() {
				return X("", e?.style, e?.class);
			},
			ref: (t) => {
				r = t, e?.ref?.(t), n?.setTrigger(t);
			},
			get onClick() {
				return n?.open;
			}
		}, t, { get children() {
			return e?.children;
		} }));
	},
	Body: (e) => {
		let t = I(e, "as", "children", "ref", "style", "class", "placement"), n = v9(), [r, i] = R(!1), [a, o] = R(), [s, c] = R(), l = () => {
			switch (e.placement ?? "center") {
				case "top": return "items-start justify-center pt-10";
				case "bottom": return "items-end justify-center pb-6";
				case "top-right": return "items-start justify-end pt-6 pr-6";
				default: return "items-center justify-center";
			}
		};
		return Ds(() => n.isOpen(), (e) => {
			if (e) {
				i(!0);
				return;
			}
			let t = setTimeout(() => {
				i(!1), o(void 0), c(void 0);
			}, 180);
			return () => clearTimeout(t);
		}), Ds(() => [
			r(),
			n.isOpen(),
			a(),
			s()
		], ([e, t, n, r]) => {
			if (!e || !r) return;
			let i = n ? Xy(n, t) : void 0, a = Zy(r, t);
			return () => {
				i?.stop(), a.stop();
			};
		}), p9(s, () => r() && n.isOpen(), n.trigger), V(() => V(() => !!r())() ? z(ol, { get children() {
			return [(() => {
				var e = y9();
				return e._$$click = () => n.close(), Nc(() => (e) => o(e), e), e;
			})(), (() => {
				var r = b9();
				return K(r, z(ul, vs({
					get component() {
						return e?.as || "div";
					},
					role: "dialog",
					"aria-modal": "true",
					get "aria-labelledby"() {
						return n.titleId?.();
					},
					"data-animated": !0,
					get "data-visible"() {
						return n.isOpen() ? "true" : "false";
					},
					get class() {
						return X("pointer-events-auto max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-sm bg-bg-surface text-text-primary p-2 will-change-[transform,opacity]", e?.style, e?.class);
					},
					style: { opacity: 0 },
					ref: (t) => {
						c(t), e?.ref?.(t), n.setContent(t);
					}
				}, t, { get children() {
					return e?.children;
				} }))), B(() => G(X("pointer-events-none fixed inset-0 z-50 flex p-4", l())), (e, t) => {
					W(r, e, t);
				}), r;
			})()];
		} }) : void 0);
	},
	Header: g9,
	Footer: g9,
	Content: g9,
	Title: (e) => {
		let t = I(e, "as", "children", "ref", "style", "class"), n = v9(), r = t.id ?? `modal-title-${h9()}`;
		return Xr(() => {
			n.setTitleId(r);
		}), z(ul, vs({
			get component() {
				return e?.as || "span";
			},
			id: r,
			ref(t) {
				var n = e?.ref;
				typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e && (e.ref = t);
			},
			get class() {
				return X("", e?.style, e?.class);
			}
		}, t, { get children() {
			return e?.children;
		} }));
	},
	Subtitle: (e) => z(ul, vs({
		get component() {
			return e?.as || "p";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e && (e.ref = t);
		},
		get class() {
			return X("", e?.style, e?.class);
		}
	}, I(e, "as", "children", "ref", "style", "class"), { get children() {
		return e?.children;
	} })),
	ActionBtn: (e) => z(ul, vs({
		get component() {
			return e?.as || "button";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e && (e.ref = t);
		},
		get class() {
			return X("", e?.style, e?.class);
		}
	}, I(e, "as", "children", "ref", "style", "class"), { get children() {
		return e?.children;
	} })),
	Close: (e) => {
		let t = I(e, "as", "children", "ref", "style", "class"), n = v9(), r;
		return Xr(() => {
			if (r) return qy(r);
		}), z(ul, vs({
			get component() {
				return e?.as || "button";
			},
			ref: (t) => {
				r = t, e?.ref?.(t);
			},
			get class() {
				return X("", e?.style, e?.class);
			},
			get onClick() {
				return n?.close;
			}
		}, t, { get children() {
			return e?.children;
		} }));
	}
};
oc(["click"]);
// src/components/_common/pills/index.tsx
var S9 = /* @__PURE__ */ H("<div>"), C9 = /* @__PURE__ */ H("<span>"), w9 = (e) => {
	var t = S9();
	return K(t, () => e?.children), B(() => G(X("flex flex-wrap items-center gap-1", e?.style)), (e, n) => {
		W(t, e, n);
	}), t;
}, T9 = (e) => {
	let t = I(e, "title", "style"), [n] = Tx(() => e.title || "");
	var r = C9();
	return wc(r, [t, {
		get style() {
			return {
				"background-color": n() + "28",
				padding: "2px 8px",
				"border-width": "1px",
				"border-color": n() + "66",
				"border-radius": "9999px",
				"margin-right": "5px",
				"font-size": "11px",
				"line-height": "1.2"
			};
		},
		get class() {
			return X("inline-flex items-center text-text-primary", e?.style);
		}
	}], !0), K(r, () => e.title), r;
}, E9 = /* @__PURE__ */ H("<div><div role=progressbar aria-valuemin=0><div>"), D9 = /* @__PURE__ */ H("<div class=\"flex items-center justify-between gap-2 text-xs\"><!><!>"), O9 = /* @__PURE__ */ H("<span class=\"font-medium text-text-primary truncate\">"), k9 = /* @__PURE__ */ H("<span>"), A9 = /* @__PURE__ */ H("<span class=\"font-mono text-[11px] tabular-nums text-text-secondary shrink-0\">"), j9 = {
	xs: "h-1",
	sm: "h-1.5",
	md: "h-2.5",
	lg: "h-3.5"
}, M9 = {
	primary: "bg-primary-600",
	success: "bg-success-500",
	warning: "bg-warning-500",
	danger: "bg-danger-500",
	info: "bg-info-500"
};
function N9(e) {
	let t = () => e.max && e.max > 0 ? e.max : 100, n = () => Math.min(t(), Math.max(0, e.value ?? 0)), r = () => Math.round(n() / t() * 100), i = () => e.indeterminate ? "Loading..." : e.formatValue ? e.formatValue(n(), t()) : `${r()}%`;
	var a = E9(), o = a.firstChild, s = o.firstChild;
	return K(a, (() => {
		var t = V(() => !!(e.label || e.showValue));
		return () => t() ? (() => {
			var t = D9(), n = t.firstChild, r = n.nextSibling;
			return K(t, (() => {
				var t = V(() => !!e.label);
				return () => t() ? (() => {
					var t = O9();
					return K(t, () => e.label), t;
				})() : k9();
			})(), n), K(t, (() => {
				var t = V(() => !!e.showValue);
				return () => t() ? (() => {
					var e = A9();
					return K(e, i), e;
				})() : void 0;
			})(), r), t;
		})() : void 0;
	})(), o), B(() => ({
		e: G(X("flex w-full flex-col gap-1.5", e.class)),
		t: e["aria-label"] ?? e.label ?? "Progress",
		a: t(),
		o: e.indeterminate ? void 0 : n(),
		i: G(X("relative w-full overflow-hidden rounded-full bg-bg-surface-2 border border-border-subtle", j9[e.size ?? "md"], e.trackClass)),
		n: G(e.indeterminate ? void 0 : { width: `${r()}%` }),
		s: G(X("h-full rounded-full transition-[width,background-color] duration-[320ms] ease-[var(--ease-out)]", M9[e.variant ?? "primary"], e.indeterminate ? "progress-indeterminate w-2/5" : "", e.striped ? "progress-striped" : "", e.fillClass))
	}), ({ e, t, a: n, o: r, i, n: c, s: l }, u) => {
		W(a, e, u?.e), t !== u?.t && U(o, "aria-label", t), n !== u?.a && U(o, "aria-valuemax", n), r !== u?.o && U(o, "aria-valuenow", r), W(o, i, u?.i), Sc(s, c, u?.n), W(s, l, u?.s);
	}), a;
}
// src/components/_common/select/context.ts
var P9 = bs(), F9 = () => {
	let e = xs(P9);
	if (!e) throw Error("Select component must be inside [Select]");
	return e;
}, I9 = /* @__PURE__ */ H("<span class=\"bg-bg-surface-3 border border-border shrink-0 text-text-primary px-2 py-0.5 rounded text-xs flex items-center gap-2\"><!><!>"), L9 = (e) => {
	let [t, n] = R(!1), [r, i] = R([]), [a, o] = R(-1), [s, c] = R([]), l = () => e.isMultiple ?? !1, u = () => e.selectedColor ?? "bg-primary-600", [d, f] = R(), [p, m] = R(), h = () => n(!0), g = () => n(!1), _ = () => n((e) => !e), v = (e) => {
		i([e]);
	}, y = (t) => {
		i((e) => l() ? e.find((e) => e.key === t.key) ? e.filter((e) => e.key !== t.key) : [...e, t] : e[0]?.value === t.value ? [] : [t]), e?.onValueChange?.(t);
	}, b = (e) => (c((t) => t.some((t) => t.key === e.key) ? t : [...t, e]), s().findIndex((t) => t.key === e.key)), x = (e, t) => {
		let n = t?.length ? t : s();
		if (!n.length) return;
		let r = (e) => n.find((t) => t.value === e || t.key === e || t.value.toLowerCase() === e.toLowerCase());
		if (l()) {
			let t = (Array.isArray(e) ? e : e ? [e] : []).map((e) => r(String(e))).filter((e) => !!e);
			i(t);
			return;
		}
		let a = Array.isArray(e) ? e[0] : e;
		if (!a) {
			i([]);
			return;
		}
		let o = r(String(a));
		i(o ? [o] : []);
	};
	return Ds(() => [e.options, e.value], ([e, t]) => {
		e?.length && c(e), x(t, e);
	}), Ds(() => [t(), e.value], ([e, t]) => {
		e && x(t);
	}), Ds(() => t(), (e) => {
		if (!e) return;
		let t = (e) => {
			e.key === "Escape" && g();
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), Ob(t, d, p, g), z(P9, {
		value: {
			isOpen: t,
			isMulti: l,
			values: r,
			highlighted: a,
			items: s,
			selectedColor: u,
			open: h,
			close: g,
			toggle: _,
			setValue: v,
			toggleValue: y,
			setHighlighted: o,
			registerItem: b,
			trigger: d,
			content: p,
			setTrigger: f,
			setContent: m
		},
		get children() {
			return e.children;
		}
	});
}, R9 = (e) => {
	let t = I(e, "as", "ref", "style", "children"), { setTrigger: n, isOpen: r, toggle: i } = F9(), a;
	return Xr(() => {
		if (a) return n(a), qy(a);
	}), z(ul, vs({
		get component() {
			return e?.as || "button";
		},
		ref: (t) => {
			a = t, e?.ref?.(t);
		},
		type: "button",
		role: "combobox",
		get "aria-expanded"() {
			return !!r();
		},
		"aria-autocomplete": "none",
		get "data-state"() {
			return r() ? "open" : "closed";
		},
		onClick: i,
		get class() {
			return X("flex items-center justify-between cursor-pointer px-1 rounded text-sm w-full outline-none", e?.style);
		}
	}, t, { get children() {
		return e?.children;
	} }));
}, z9 = (e) => {
	let t = I(e, "children", "style", "ref", "as"), n = F9();
	return Ds(() => [
		n.isOpen(),
		n.trigger(),
		n.content()
	], ([e, t, n]) => {
		if (e && t && n) return Db(() => t, () => n, "bottom-start", 8);
	}), Ds(() => n.isOpen(), (e) => {
		e || n.setContent(void 0);
	}), V(() => V(() => !!(n.isOpen() && typeof document < "u"))() ? z(ol, {
		get mount() {
			return document.body;
		},
		get children() {
			return z(ul, vs({
				role: "listbox",
				get "aria-multiselectable"() {
					return n.isMulti();
				},
				"aria-labelledby": "listbox-label",
				tabindex: "0",
				get component() {
					return e?.as || "div";
				},
				get class() {
					return X("p-1.5 bg-bg-surface text-text-primary border border-border-strong w-fit rounded-md", e?.style);
				},
				ref: (t) => {
					n.setContent(t), e?.ref?.(t);
				}
			}, t, { get children() {
				return e?.children;
			} }));
		}
	}) : void 0);
}, B9 = (e) => {
	let t = I(e, "children", "ref", "style", "as", "item"), n = F9(), [r, i] = R(-1), a;
	Xr(() => {
		if (i(n.registerItem(e.item)), a) return qy(a);
	});
	let o = () => n.values().some((t) => t.value === e?.item?.value), s = () => n.highlighted() === r();
	return z(ul, vs({
		onKeyDown: (e) => {
			let t = n.items().length;
			if (e.key === "ArrowDown" && (e.preventDefault(), n.setHighlighted((e) => (e + 1) % t)), e.key === "ArrowUp" && (e.preventDefault(), n.setHighlighted((e) => (e - 1 + t) % t)), e.key === "Enter") {
				let e = n.items()[n.highlighted()];
				e && n.toggleValue(e);
			}
			e.key === "Escape" && n.close();
		},
		onClick: () => {
			n.toggleValue(e.item), n.isMulti() || n.close();
		},
		onMouseEnter: () => n.setHighlighted(r()),
		get "aria-selected"() {
			return o();
		},
		get "aria-expanded"() {
			return n.isOpen();
		},
		role: "option",
		"data-variant": "default",
		"data-orientation": "vertical",
		tabindex: 0,
		"aria-haspopup": "menu",
		get component() {
			return e?.as || "option";
		},
		ref: (t) => {
			a = t, e?.ref?.(t);
		},
		get class() {
			return X("my-0.5 cursor-pointer px-2.5 py-1.5 rounded text-sm w-auto whitespace-nowrap text-left transition-colors", o() ? `${n.selectedColor()} text-white` : "text-text-primary hover:bg-bg-surface-2 focus:bg-bg-surface-2", s() && !o() ? "bg-bg-surface-2" : "", e?.style);
		}
	}, t, { get children() {
		return e?.children;
	} }));
}, V9 = (e) => {
	let t = F9(), n = () => t?.values().length ? t.isMulti() ? z(Is, {
		get each() {
			return t.values();
		},
		children: (e) => (() => {
			var n = I9(), r = n.firstChild, i = r.nextSibling;
			return K(n, () => e.value, r), K(n, z(lb, {
				variant: "unstyled",
				size: "none",
				class: "cursor-pointer text-text-tertiary hover:text-text-primary",
				onClick: (n) => {
					n.stopPropagation(), t.toggleValue(e);
				},
				children: "✕"
			}), i), n;
		})()
	}) : t?.values()[0].value : null;
	return z(ul, {
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? Mc(n, t) : e && (e.ref = t);
		},
		get class() {
			return X(`${t?.values()?.length > 0 ? "text-text-primary" : "text-text-tertiary"}`, e?.style);
		},
		get children() {
			return V(() => !!n())() ? n() : e?.children;
		}
	});
}, H9 = /* @__PURE__ */ H("<div aria-busy=true role=status>"), U9 = /* @__PURE__ */ H("<div>"), W9 = (e) => {
	var t = H9();
	return K(t, () => e.children), B(() => ({
		e: G(e.class),
		t: G(e.style),
		a: e["aria-label"] ?? "Loading"
	}), ({ e, t: n, a: r }, i) => {
		W(t, e, i?.e), Sc(t, n, i?.t), r !== i?.a && U(t, "aria-label", r);
	}), t;
}, G9 = (e) => {
	var t = U9();
	return B(() => ({
		e: G(X("skeleton-shimmer rounded", e.class)),
		t: G(e.style)
	}), ({ e, t: n }, r) => {
		W(t, e, r?.e), Sc(t, n, r?.t);
	}), t;
}, K9 = (e) => {
	let t = () => e.size ?? "h-10 w-10";
	var n = U9();
	return B(() => ({
		e: G(X("skeleton-shimmer shrink-0 rounded-full", t(), e.class)),
		t: G(e.style)
	}), ({ e, t }, r) => {
		W(n, e, r?.e), Sc(n, t, r?.t);
	}), n;
}, q9 = {
	full: "w-full",
	"3/4": "w-3/4",
	"2/3": "w-2/3",
	"1/2": "w-1/2",
	"1/3": "w-1/3",
	"1/4": "w-1/4"
}, lee = {
	Root: W9,
	Box: G9,
	Circle: K9,
	Text: (e) => {
		let t = () => e.lines ?? 1, n = () => q9[e.width ?? "full"];
		var r = U9();
		return K(r, z(Is, {
			get each() {
				return Array.from({ length: t() });
			},
			children: (r, i) => (() => {
				var r = U9();
				return B(() => G(X("skeleton-shimmer h-3 rounded", i() === t() - 1 && t() > 1 ? "w-2/3" : n(), e.lineClass)), (e, t) => {
					W(r, e, t);
				}), r;
			})()
		})), B(() => ({
			e: G(X("flex flex-col gap-2", e.class)),
			t: G(e.style)
		}), ({ e, t }, n) => {
			W(r, e, n?.e), Sc(r, t, n?.t);
		}), r;
	},
	Pill: (e) => {
		var t = U9();
		return B(() => ({
			e: G(X("skeleton-shimmer h-6 rounded-full", e.width ?? "w-20", e.class)),
			t: G(e.style)
		}), ({ e, t: n }, r) => {
			W(t, e, r?.e), Sc(t, n, r?.t);
		}), t;
	}
}, uee = {
	TEXT: "text",
	PASSWORD: "password",
	FILE: "file",
	HIDDEN: "hidden",
	RADIO: "radio",
	DATE: "date",
	CHECKBOX: "checkbox",
	COLOR: "color",
	EMAIL: "email",
	WEEK: "week",
	URL: "url",
	TIME: "time",
	TEL: "tel",
	SUBMIT: "submit",
	SEARCH: "search",
	RESET: "reset",
	RANGE: "range",
	NUMBER: "number",
	MONTH: "month",
	IMAGE: "image",
	DATETIME_LOCAL: "datetime-local",
	BUTTON: "button"
}, dee = bs(), fee = /* @__PURE__ */ H("<label class=\"relative inline-block w-10 h-6 cursor-pointer rounded\"><input class=\"sr-only peer\">"), pee = /* @__PURE__ */ H("<div class=\"w-full h-full bg-bg-surface-3 border border-border transition-colors duration-[180ms] ease-[var(--ease-out)] peer-checked:bg-primary-600 peer-checked:border-primary-600 rounded\">"), mee = /* @__PURE__ */ H("<div class=\"absolute top-1 left-1 w-4 h-4 bg-white transition-transform duration-[180ms] ease-[var(--ease-out)] peer-checked:translate-x-4 shadow-sm rounded-xs\">"), hee = (e) => {
	let [t, n] = R(e?.defaultChecked ?? !1), r = () => e.isDisabled === !0, i = () => e.checked !== void 0, a = () => i() ? e.checked : t(), o = () => {
		if (r()) return;
		let t = !a();
		i() || n(t), e.onCheckedChange?.(t);
	}, s;
	return Xr(() => {
		if (s) return qy(s, () => !r());
	}), z(dee, {
		value: {
			checked: a,
			toggle: o
		},
		get children() {
			var t = fee(), n = t.firstChild;
			return Nc(() => (e) => s = e, t), n.addEventListener("change", o), K(t, () => e?.children ?? [pee(), mee()], null), B(() => ({
				e: uee.CHECKBOX,
				t: a(),
				a: r(),
				o: Rs()
			}), ({ e, t, a: r, o: i }, a) => {
				e !== a?.e && U(n, "type", e), t === a?.t && i || (n.checked = t), r !== a?.a && U(n, "disabled", r);
			}), t;
		}
	});
}, J9 = /* @__PURE__ */ H("<div>"), gee = /* @__PURE__ */ H("<h3 class=\"mb-1 text-sm font-semibold text-text-primary\">"), _ee = /* @__PURE__ */ H("<p class=\"mb-3 text-xs text-text-secondary\">"), Y9 = /* @__PURE__ */ H("<div class=space-y-3>"), vee = /* @__PURE__ */ H("<p class=\"text-xs leading-relaxed text-text-secondary\">"), yee = /* @__PURE__ */ H("<hr class=border-border>"), X9 = /* @__PURE__ */ H("<div class=\"flex flex-col gap-1\"><!><!>"), bee = /* @__PURE__ */ H("<label class=\"flex items-center gap-2 text-xs text-text-primary\"><input type=checkbox class=\"size-4 accent-primary-600\">"), xee = /* @__PURE__ */ H("<div class=\"flex items-center justify-between gap-3\"><span class=\"text-xs font-medium text-text-primary\">"), See = /* @__PURE__ */ H("<div class=space-y-1><!><!>"), Cee = /* @__PURE__ */ H("<div class=\"flex items-center justify-between text-xs\"><span class=text-text-secondary></span><span class=\"font-mono text-text-primary\">%"), wee = /* @__PURE__ */ H("<table class=\"w-full border-collapse text-xs text-text-primary\"><thead><tr class=\"border-b border-border\"></tr></thead><tbody>"), Tee = /* @__PURE__ */ H("<caption class=\"mb-2 text-left text-sm font-semibold\">"), Eee = /* @__PURE__ */ H("<th>"), Dee = /* @__PURE__ */ H("<tr class=\"border-b border-border-subtle\">"), Oee = /* @__PURE__ */ H("<td>"), kee = /* @__PURE__ */ H("<h3 class=\"mb-3 text-sm font-semibold text-text-primary\">"), Z9 = /* @__PURE__ */ H("<span class=\"text-xs font-medium text-text-primary\">"), Aee = /* @__PURE__ */ H("<span class=\"inline-flex items-center gap-2\"><!><!>"), jee = /* @__PURE__ */ H("<span class=\"text-xs text-text-secondary\">"), Q9 = {
	sm: "gap-2",
	md: "gap-3",
	lg: "gap-5"
}, Mee = {
	1: "sm:grid-cols-1",
	2: "sm:grid-cols-2",
	3: "sm:grid-cols-3",
	4: "sm:grid-cols-4"
}, Nee = {
	1: "text-xl",
	2: "text-base",
	3: "text-sm"
}, $ = (e) => e == null ? "" : String(e), $9 = (e) => String(e).padStart(2, "0"), Pee = (e) => {
	let t = /^(\d{4})-(\d{2})-(\d{2})$/.exec($(e));
	return t ? new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3])) : null;
}, Fee = (e) => e ? `${e.getFullYear()}-${$9(e.getMonth() + 1)}-${$9(e.getDate())}` : "";
function Iee(e) {
	let t = Zb();
	return Ds(() => $(e.c.p("value")), (e) => {
		e && e !== t.activeTab() && t.setActiveTab(e);
	}), Ds(() => t.activeTab(), (t) => {
		t && t !== $(e.c.p("value")) && e.c.emit("change", { value: t });
	}), null;
}
var Lee = (e) => $(e).split(",").map((e) => e.trim()).filter(Boolean), Ree = (e) => {
	let t = /^(\d{1,2}):(\d{2})/.exec($(e));
	return t ? {
		hours: Number(t[1]),
		minutes: Number(t[2])
	} : null;
}, zee = (e) => e ? `${$9(e.hours)}:${$9(e.minutes)}` : "", Bee = {
	Stack: (e) => (() => {
		var t = J9();
		return K(t, () => e.children), B(() => G(["flex flex-col", Q9[e.p("gap")] ?? "gap-3"]), (e, n) => {
			W(t, e, n);
		}), t;
	})(),
	Row: (e) => (() => {
		var t = J9();
		return K(t, () => e.children), B(() => G(["flex flex-wrap items-center", Q9[e.p("gap")] ?? "gap-3"]), (e, n) => {
			W(t, e, n);
		}), t;
	})(),
	Grid: (e) => (() => {
		var t = J9();
		return K(t, () => e.children), B(() => G([
			"grid",
			Q9[e.p("gap")] ?? "gap-3",
			Mee[e.p("columns")] ?? "sm:grid-cols-2"
		]), (e, n) => {
			W(t, e, n);
		}), t;
	})(),
	Card: (e) => z(r7, {
		style: "p-4",
		get children() {
			return [
				z(Ls, {
					get when() {
						return e.p("title");
					},
					get children() {
						var t = gee();
						return K(t, () => $(e.p("title"))), t;
					}
				}),
				z(Ls, {
					get when() {
						return e.p("subtitle");
					},
					get children() {
						var t = _ee();
						return K(t, () => $(e.p("subtitle"))), t;
					}
				}),
				(() => {
					var t = Y9();
					return K(t, () => e.children), t;
				})()
			];
		}
	}),
	Heading: (e) => z(ul, {
		get component() {
			return `h${e.p("level") ?? 2}`;
		},
		get class() {
			return [Nee[e.p("level") ?? 2], "font-semibold tracking-tight text-text-primary"];
		},
		get children() {
			return $(e.p("text"));
		}
	}),
	Text: (e) => (() => {
		var t = vee();
		return K(t, () => $(e.p("text"))), t;
	})(),
	Badge: (e) => z(w9, { get children() {
		return z(T9, { get title() {
			return $(e.p("label"));
		} });
	} }),
	Divider: () => yee(),
	Button: (e) => z(lb, {
		get variant() {
			return e.p("variant") ?? "primary";
		},
		get size() {
			return e.p("size") ?? "sm";
		},
		get disabled() {
			return e.p("disabled") === !0;
		},
		get loading() {
			return e.p("loading") === !0;
		},
		onClick: () => e.emit("press"),
		get children() {
			return $(e.p("label"));
		}
	}),
	Input: (e) => (() => {
		var t = X9(), n = t.firstChild, r = n.nextSibling;
		return K(t, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? z(u9.Label, { get children() {
				return $(e.p("label"));
			} }) : void 0;
		})(), n), K(t, z(u9.Field, {
			get type() {
				return e.p("inputType") ?? "text";
			},
			get placeholder() {
				return $(e.p("placeholder"));
			},
			get value() {
				return $(e.p("value"));
			},
			get disabled() {
				return e.p("disabled") === !0;
			},
			onInput: (t) => e.emit("change", { value: t.currentTarget.value })
		}), r), t;
	})(),
	Checkbox: (e) => (() => {
		var t = bee(), n = t.firstChild;
		return n.addEventListener("change", (t) => e.emit("change", { checked: t.currentTarget.checked })), K(t, () => $(e.p("label")), null), B(() => ({
			e: e.p("checked") === !0,
			t: e.p("disabled") === !0,
			a: Rs()
		}), ({ e, t, a: r }, i) => {
			e === i?.e && r || (n.checked = e), t !== i?.t && U(n, "disabled", t);
		}), t;
	})(),
	Switch: (e) => (() => {
		var t = xee(), n = t.firstChild;
		return K(n, () => $(e.p("label"))), K(t, z(hee, {
			get checked() {
				return e.p("checked") === !0;
			},
			get isDisabled() {
				return e.p("disabled") === !0;
			},
			onCheckedChange: (t) => e.emit("change", { checked: t })
		}), null), t;
	})(),
	Progress: (e) => (() => {
		var t = See(), n = t.firstChild, r = n.nextSibling;
		return K(t, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? (() => {
				var t = Cee(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return K(n, () => $(e.p("label"))), K(r, () => Number(e.p("value") ?? 0), i), t;
			})() : void 0;
		})(), n), K(t, z(N9, {
			get value() {
				return Number(e.p("value") ?? 0);
			},
			get variant() {
				return e.p("variant") ?? "primary";
			},
			get indeterminate() {
				return e.p("indeterminate") === !0;
			}
		}), r), t;
	})(),
	Accordion: (e) => z(rb, { get children() {
		return z(ib, {
			get title() {
				return $(e.p("title"));
			},
			get open() {
				return e.p("open") === !0;
			},
			get children() {
				return e.children;
			}
		});
	} }),
	Image: (e) => z(r9, {
		get src() {
			return $(e.p("src"));
		},
		get alt() {
			return $(e.p("alt"));
		},
		get caption() {
			return e.p("caption");
		},
		get aspectRatio() {
			return e.p("aspectRatio") ?? "auto";
		},
		get zoomable() {
			return e.p("zoomable") === !0;
		}
	}),
	Spinner: (e) => z(ob, { get size() {
		return Number(e.p("size") ?? 16);
	} }),
	EmptyState: (e) => z(H7, {
		get title() {
			return $(e.p("title"));
		},
		get description() {
			return e.p("message");
		}
	}),
	Table: (e) => {
		let t = () => e.p("columns") ?? [], n = () => e.p("rows") ?? [];
		var r = wee(), i = r.firstChild, a = i.firstChild, o = i.nextSibling;
		return K(r, (() => {
			var t = V(() => !!e.p("caption"));
			return () => t() ? (() => {
				var t = Tee();
				return K(t, () => $(e.p("caption"))), t;
			})() : void 0;
		})(), i), K(a, z(Is, {
			get each() {
				return t();
			},
			children: (e) => (() => {
				var t = Eee();
				return K(t, () => e.label), B(() => G(["px-2 py-1.5 font-medium text-text-secondary", e.align === "right" ? "text-right" : "text-left"]), (e, n) => {
					W(t, e, n);
				}), t;
			})()
		})), K(o, z(Is, {
			get each() {
				return n();
			},
			children: (e) => (() => {
				var n = Dee();
				return K(n, z(Is, {
					get each() {
						return t();
					},
					children: (t) => (() => {
						var n = Oee();
						return K(n, () => $(e[t.key])), B(() => G(["px-2 py-1.5", t.align === "right" ? "text-right" : "text-left"]), (e, t) => {
							W(n, e, t);
						}), n;
					})()
				})), n;
			})()
		})), r;
	},
	Skeleton: (e) => z(lee.Text, { get lines() {
		return Number(e.p("lines") ?? 3);
	} }),
	Avatar: (e) => z(Mx.Root, {
		get shape() {
			return e.p("shape") ?? "circle";
		},
		get children() {
			return z(Mx.Container, { get children() {
				return [z(Ls, {
					get when() {
						return e.p("src");
					},
					get children() {
						return z(Mx.Image, {
							get src() {
								return $(e.p("src"));
							},
							get alt() {
								return $(e.p("name"));
							}
						});
					}
				}), z(Mx.Fallback, { get text() {
					return $(e.p("name"));
				} })];
			} });
		}
	}),
	Tooltip: (e) => z(gb, {
		as: "span",
		get title() {
			return $(e.p("title"));
		},
		get placement() {
			return e.p("placement") ?? "top";
		},
		get children() {
			return e.children;
		}
	}),
	Modal: (e) => z(x9.Root, {
		get open() {
			return e.p("open") === !0;
		},
		onOpenChange: (t) => !t && e.emit("close"),
		get children() {
			return z(x9.Body, {
				get placement() {
					return e.p("placement") ?? "center";
				},
				class: "w-full max-w-md rounded-2xl border border-border bg-bg-surface p-4",
				get children() {
					return [z(Ls, {
						get when() {
							return e.p("title");
						},
						get children() {
							var t = kee();
							return K(t, () => $(e.p("title"))), t;
						}
					}), (() => {
						var t = Y9();
						return K(t, () => e.children), t;
					})()];
				}
			});
		}
	}),
	Select: (e) => {
		let t = () => Array.isArray(e.p("options")) ? e.p("options").map((e) => ({
			key: $(e),
			value: $(e)
		})) : [];
		var n = X9(), r = n.firstChild, i = r.nextSibling;
		return K(n, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? (() => {
				var t = Z9();
				return K(t, () => $(e.p("label"))), t;
			})() : void 0;
		})(), r), K(n, z(L9, {
			get options() {
				return t();
			},
			get value() {
				return $(e.p("value"));
			},
			onValueChange: (t) => e.emit("change", { value: t.value }),
			get children() {
				return [z(R9, {
					style: "border border-border bg-bg-surface-2 text-text-primary px-3 py-2",
					get children() {
						return z(V9, { get children() {
							return $(e.p("placeholder"));
						} });
					}
				}), z(z9, {
					style: "p-2 min-w-[200px]",
					get children() {
						return z(Is, {
							get each() {
								return t();
							},
							children: (e) => z(B9, {
								item: e,
								get children() {
									return e.value;
								}
							})
						});
					}
				})];
			}
		}), i), n;
	},
	DatePicker: (e) => (() => {
		var t = X9(), n = t.firstChild, r = n.nextSibling;
		return K(t, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? (() => {
				var t = Z9();
				return K(t, () => $(e.p("label"))), t;
			})() : void 0;
		})(), n), K(t, z(z7, {
			get mode() {
				return e.p("mode") === "month" ? "month" : "single";
			},
			get value() {
				return Pee(e.p("value"));
			},
			onChange: (t) => e.emit("change", { value: Fee(t) })
		}), r), t;
	})(),
	Tabs: (e) => z($b, {
		get defaultValue() {
			return $(e.p("value")) || (Array.isArray(e.p("tabs")) ? $(e.p("tabs")[0]) : "");
		},
		get children() {
			return [z(Iee, { c: e }), z(ex, { get children() {
				return z(Is, {
					get each() {
						return V(() => !!Array.isArray(e.p("tabs")))() ? e.p("tabs").map($) : [];
					},
					children: (e) => z(tx, {
						value: e,
						children: e
					})
				});
			} })];
		}
	}),
	MultiSelect: (e) => z(Ub, {
		get options() {
			return (Array.isArray(e.p("options")) ? e.p("options") : []).map((e) => ({
				value: $(e),
				label: $(e)
			}));
		},
		get value() {
			return Lee(e.p("value"));
		},
		get mode() {
			return e.p("mode") === "single" ? "single" : "multiple";
		},
		get placeholder() {
			return $(e.p("placeholder")) || "Select...";
		},
		get searchable() {
			return e.p("searchable") !== !1;
		},
		get disabled() {
			return e.p("disabled") === !0;
		},
		onChange: (t) => e.emit("change", { value: t.join(",") })
	}),
	TimePicker: (e) => (() => {
		var t = X9(), n = t.firstChild, r = n.nextSibling;
		return K(t, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? (() => {
				var t = Z9();
				return K(t, () => $(e.p("label"))), t;
			})() : void 0;
		})(), n), K(t, z(bx, {
			get format() {
				return e.p("format") === "12h" ? "12h" : "24h";
			},
			get value() {
				return Ree(e.p("value"));
			},
			onChange: (t) => e.emit("change", { value: zee(t) })
		}), r), t;
	})(),
	StatusDot: (e) => (() => {
		var t = Aee(), n = t.firstChild, r = n.nextSibling;
		return K(t, z(Yb, {
			get status() {
				return $(e.p("status"));
			},
			get size() {
				return Number(e.p("size")) || 8;
			}
		}), n), K(t, (() => {
			var t = V(() => !!e.p("label"));
			return () => t() ? (() => {
				var t = jee();
				return K(t, () => $(e.p("label"))), t;
			})() : void 0;
		})(), r), t;
	})(),
	Copyable: (e) => z(Eb, {
		get value() {
			return $(e.p("value"));
		},
		get display() {
			return V(() => e.p("display") == null)() ? void 0 : $(e.p("display"));
		},
		showOnHover: !1,
		iconPosition: "end"
	})
};
// src/luna/solidHost.tsx
function Vee(e) {
	return (t) => {
		let n = { ...t.props }, r = /* @__PURE__ */ new Map(), i = (e) => {
			let t = r.get(e);
			return t || (t = R(n[e]), r.set(e, t)), t[0]();
		}, a = document.createElement("div");
		a.style.display = "contents";
		let o = document.createElement("div");
		return o.style.display = "contents", {
			el: a,
			mount: o,
			set: (e, t) => {
				n[e] = t, r.get(e)?.[1](() => t);
			},
			dispose: ic(() => e({
				p: i,
				emit: t.emit,
				children: o
			}), a)
		};
	};
}
var Hee = Object.fromEntries(Object.entries(Bee).map(([e, t]) => [e, Vee(t)]));
export { Hee as solidKit };
