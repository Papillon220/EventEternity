'use strict';
/* EventEternity – Feindetails der Schiffe: Bleche, Lüftungen, Leitungen, Luken, Beschriftung, Umgebungsverdeckung.
   Der Baukasten merkt sich beim Bauen alle großen Flächen (Kit.rec); detail() belegt sie danach mit echter Geometrie.
   Gespiegelte Flächen bekommen denselben Zufall, damit die Schiffe symmetrisch bleiben. */

const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]), unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mx: a => [-a[0], a[1], a[2]],
};

class Detail {
  constructor(kit, len, u, calm = 0) { this.k = kit; this.calm = calm; this.u = u || U.clamp(len * .047, .1, .25); this.h = this.u * .06; this.b = {}; this.dec = { p: [], n: [], uv: [] }; this.nd = 0; }
  tri(m, a, b, c, s) { const q = this.b[m] = this.b[m] || { p: [], c: [] }; q.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); for (let i = 0; i < 9; i++) q.c.push(s); }
  quad(m, a, b, c, d, s, fl) { if (fl) { this.tri(m, a, c, b, s); this.tri(m, a, d, c, s); } else { this.tri(m, a, b, c, s); this.tri(m, a, c, d, s); } }
  /* gibt Dreiecke doppelt aus, wenn die Fläche ein Spiegelbild hat */
  out(Q, m, a, b, c, d, s) { this.quad(m, a, b, c, d, s, Q.fl); if (Q.mir) this.quad(m, V3.mx(a), V3.mx(b), V3.mx(c), V3.mx(d), s, !Q.fl); }
  pt(Q, u, v, h) { const [a, b, c, d] = Q.q, p = [0, 0, 0]; for (let i = 0; i < 3; i++) p[i] = (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v + Q.n[i] * h; return p; }
  slab(Q, u0, u1, v0, v1, h0, h1, ins, m, s = 1) {
    const w = U.lerp(Q.w0, Q.w1, (v0 + v1) / 2), iu = Math.min(ins / w, (u1 - u0) * .48), iv = Math.min(ins / Q.l, (v1 - v0) * .48), P = (u, v, h) => this.pt(Q, u, v, h);
    const A = [P(u0, v0, h0), P(u1, v0, h0), P(u1, v1, h0), P(u0, v1, h0)], T = [P(u0 + iu, v0 + iv, h1), P(u1 - iu, v0 + iv, h1), P(u1 - iu, v1 - iv, h1), P(u0 + iu, v1 - iv, h1)];
    this.out(Q, m, T[0], T[1], T[2], T[3], s); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.out(Q, m, A[i], A[j], T[j], T[i], s * .74); } return T;
  }
  /* Stab zwischen zwei Punkten */
  bar(p, q, r, m, mir, s = 1, r2 = r) {
    const d = V3.unit(V3.sub(q, p)), x = V3.unit(V3.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), y = V3.cross(d, x), c = (o, R, i) => { const a = i * Math.PI / 3; return V3.add(V3.add(o, x, Math.cos(a) * R), y, Math.sin(a) * R); }, Q = { fl: false, mir };
    for (let i = 0; i < 6; i++) this.out(Q, m, c(p, r, i), c(p, r, i + 1), c(q, r2, i + 1), c(q, r2, i), s); for (const [o, R, f] of [[p, r, 1], [q, r2, 0]]) for (const i of [0, 3]) { const e = [c(o, R, i), c(o, R, i + 1), c(o, R, i + 2), c(o, R, i + 3)]; Q.fl = !!f; this.out(Q, m, ...e, s); } Q.fl = false;
  }
  surface(S) {
    let q = S.q; const C = [0, 1, 2].map(i => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4), sz = V3.len(V3.sub(q[2], q[0])); let mir = S.mir;
    if (!mir) { /* von Hand gebaute Mittelteile: Flächen auf der linken Seite sind Spiegelbilder der rechten */
      if (S.sym) { if (C[0] < -sz * .02) return; if (Math.abs(C[0]) < sz * .02) { const m01 = V3.add(V3.add([0, 0, 0], q[0], .5), q[1], .5), m32 = V3.add(V3.add([0, 0, 0], q[3], .5), q[2], .5); if (Math.abs(m01[0]) > .01 || Math.abs(m32[0]) > .01) mir = false; else { q = q[0][0] > q[1][0] ? [q[0], m01, m32, q[3]] : [m01, q[1], q[2], m32]; mir = true; } } else mir = true; }
    }
    const a = V3.sub(q[1], q[0]), d = V3.sub(q[3], q[0]), a2 = V3.sub(q[2], q[3]), d2 = V3.sub(q[2], q[1]); let n = V3.cross(V3.add(a, a2), V3.add(d, d2)); if (V3.len(n) < 1e-5) return; n = V3.unit(n); const cc = [0, 1, 2].map(i => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4); let fl = false; if (V3.dot(n, V3.sub(cc, S.c)) < 0) { n = n.map(x => -x); fl = true; }
    const Q = { q, n, fl, mir, w0: Math.max(V3.len(a), 1e-3), w1: Math.max(V3.len(a2), 1e-3), l: (V3.len(d) + V3.len(d2)) / 2, m: S.m }; if (Q.l < this.u * .6 || Math.max(Q.w0, Q.w1) < this.u * .5) return;
    const r = this.r = U.rng(Math.round(Math.abs(cc[0]) * 900) * 7 + Math.round(cc[1] * 900) * 131 + Math.round(cc[2] * 900) * 17 + 5);
    if (S.m === 'ith') return this.scales(Q, r);
    let u0 = 0, u1 = 1;
    if (S.wing !== undefined && Q.w0 > .3) { /* Ruder an der Hinterkante */
      const hi = S.wing === 1; if (S.wing === 1 || S.wing === 2) { const f = [hi ? .60 : .03, hi ? .97 : .40]; for (const [v0, v1, m] of [[.10, .47, 'hull2'], [.50, .88, r() < .5 ? 'acc' : 'hull2']]) { this.slab(Q, f[0], f[1], v0, v1, 0, this.h * 1.5, this.h, m, .95); for (const v of [v0 + .04, (v0 + v1) / 2, v1 - .04]) this.slab(Q, hi ? f[0] - .07 : f[1] - .03, hi ? f[0] + .03 : f[1] + .07, v - .008, v + .008, 0, this.h * 3, this.h * .6, 'dark', .9); } if (hi) u1 = .55; else u0 = .45; }
    }
    this.split(Q, u0, u1, 0, 1, r, S);
  }
  split(Q, u0, u1, v0, v1, r, S) {
    const w = (u1 - u0) * U.lerp(Q.w0, Q.w1, (v0 + v1) / 2), l = (v1 - v0) * Q.l, M = this.u * (1.15 + r() * 1.5);
    if (w < this.u * .28 || l < this.u * .28) return;
    if (l > M || w > M) { const t = .34 + r() * .32; if (l > w * (.8 + r() * .6)) { const v = v0 + (v1 - v0) * t; this.split(Q, u0, u1, v0, v, r, S); this.split(Q, u0, u1, v, v1, r, S); } else { const u = u0 + (u1 - u0) * t; this.split(Q, u0, u, v0, v1, r, S); this.split(Q, u, u1, v0, v1, r, S); } return; }
    this.cell(Q, u0, u1, v0, v1, w, l, r, S);
  }
  cell(Q, u0, u1, v0, v1, w, l, r, S) {
    const g = this.u * .05, gu = g / w * (u1 - u0), gv = g / l * (v1 - v0), h = this.h, U0 = u0 + gu, U1 = u1 - gu, V0 = v0 + gv, V1 = v1 - gv, du = U1 - U0, dv = V1 - V0, t0 = r() / (S.dens || 1), t = t0 > .52 && t0 < .97 && r() < this.calm ? .3 : t0, sm = Math.min(w, l), B = (a, b, c, d, h0, h1, ins, m, s) => this.slab(Q, U0 + du * a, U0 + du * b, V0 + dv * c, V0 + dv * d, h0, h1, ins, m, s);
    if (t < .52) {
      const x = r(), m = Q.m === 'lit' ? 'hull' : x < .8 ? Q.m : x < .93 ? 'hull2' : x < .97 ? 'acc' : 'dark', H = h * (.55 + r() * 1.1); B(0, 1, 0, 1, 0, H, h * .9, m, .84 + r() * .2); const y = r();
      if (y < .22 && sm > this.u * .6) B(.2, .8, .16, .6, H, H + h * .8, h * .6, m, .9 + r() * .1); else if (y < .34 && sm > this.u * .7) for (const [a, b] of [[.07, .07], [.85, .07], [.07, .85], [.85, .85]]) B(a, a + .08, b, b + .08, H, H + h * .5, h * .2, 'metal', 1); else if (y < .48 && sm > this.u * .55 && m !== 'dark' && this.nd < 26) this.decal(Q, U0, U1, V0, V1, w, l, H + h * .12, r);
    } else if (t < .62) { B(0, 1, 0, 1, 0, h * .8, h * .5, 'hull2', .9); B(.1, .9, .1, .9, h * .8, h * .9, 0, 'dark', .5); const n = 4 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const a = .13 + i * .74 / n; if (w > l) B(a, a + .4 / n, .14, .86, h * .9, h * 1.9, h * .4, Q.m, .95); else B(.14, .86, a, a + .4 / n, h * .9, h * 1.9, h * .4, Q.m, .95); } }
    else if (t < .69) { B(.06, .94, .06, .94, 0, h * 1.1, h, 'hull2', .95); B(.2, .8, .2, .8, h * 1.1, h * 2, h, Q.m, 1); B(.43, .57, .3, .36, h * 2, h * 3, h * .3, 'metal', 1); B(.43, .57, .64, .7, h * 2, h * 3, h * .3, 'metal', 1); }
    else if (t < .78) { const n = 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) { const a = .16 + i * .26, W = Math.min(.13, this.u * .13 / sm); if (l >= w) B(a, a + W, 0, 1, 0, h * (1.6 + i * .5), h * .9, i ? 'metal' : 'dark', .95); else B(0, 1, a, a + W, 0, h * (1.6 + i * .5), h * .9, i ? 'metal' : 'dark', .95); } for (const a of [.2, .7]) l >= w ? B(.08, .86, a, a + .07, 0, h * 3, h * .5, 'hull2', 1) : B(a, a + .07, .08, .86, 0, h * 3, h * .5, 'hull2', 1); }
    else if (t < .84) { const n = 3 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const a = i / n + .04; l > w ? B(0, 1, a, a + .5 / n, 0, h * 1.8, h * .6, Q.m, .97) : B(a, a + .5 / n, 0, 1, 0, h * 1.8, h * .6, Q.m, .97); } }
    else if (t < .90) { const n = 4 + (r() * 5 | 0); B(0, 1, 0, 1, 0, h * .5, h * .4, 'dark', .8); for (let i = 0; i < n; i++) { const a = r() * .72, b = r() * .72; B(a, a + .12 + r() * .18, b, b + .1 + r() * .2, h * .5, h * (1.4 + r() * 3.6), h * .3, r() < .6 ? 'hull2' : r() < .6 ? 'metal' : 'dark', .85 + r() * .15); } }
    else if (t < .93 && Q.m !== 'lit') { B(.2, .8, .25, .75, 0, h * 3.4, h * 1.2, Q.m, 1); for (const [a, b] of [[.3, .36], [.56, .36], [.3, .56], [.56, .56]]) B(a, a + .13, b, b + .1, h * 3.4, h * 4.1, h * .1, 'dark', .5); }
    else if (t < .945) { B(.1, .9, .4, .6, 0, h * 1.2, h * .4, 'dark', .8); B(.16, .84, .46, .54, h * 1.2, h * 1.5, 0, 'glow', 1); }
    else if (t < .965 && Q.n[1] > .3) { const p = this.pt(Q, (u0 + u1) / 2, (v0 + v1) / 2, 0), L = this.u * (1.2 + r() * 2.6), q = V3.add(V3.add(p, Q.n, L), [0, 0, -1], L * .25); this.bar(p, V3.add(p, Q.n, h * 4), h * 1.8, 'hull2', Q.mir); this.bar(p, q, h * .55, 'metal', Q.mir, 1, h * .2); }
  }
  /* Kristallschuppen der Ith */
  scales(Q, r) {
    const go = (u0, u1, v0, v1) => { const w = (u1 - u0) * U.lerp(Q.w0, Q.w1, (v0 + v1) / 2), l = (v1 - v0) * Q.l; if (w < this.u * .2 || l < this.u * .3) return; if (l > this.u * 2.6) { const v = U.lerp(v0, v1, .35 + r() * .3); go(u0, u1, v0, v); go(u0, u1, v, v1); return; } if (w > this.u * 1.1) { const u = U.lerp(u0, u1, .35 + r() * .3); go(u0, u, v0, v1); go(u, u1, v0, v1); return; } if (r() < .74) this.slab(Q, U.lerp(u0, u1, .06), U.lerp(u0, u1, .94), U.lerp(v0, v1, .04), U.lerp(v0, v1, .96), 0, this.h * (1 + r() * 4.5), Math.min(w, l) * (.2 + r() * .26), 'ith', 1); }; go(0, 1, 0, 1);
  }
  decal(Q, u0, u1, v0, v1, w, l, h, r) {
    this.nd++; const long = l > w, i = r() * 16 | 0, K = .82, a = Math.min(Math.max(w, l), Math.min(w, l) * 2) * K / 2, b = a / 2, put = (c, n, e) => {
      let up = V3.cross(n, e); if (Math.abs(up[1]) > .2 ? up[1] < 0 : up[2] < 0) { e = e.map(x => -x); up = up.map(x => -x); } const P = (x, y) => V3.add(V3.add(c, e, x * a), up, y * b), A = P(-1, -1), B = P(1, -1), C = P(1, 1), D = P(-1, 1), x0 = i % 4 / 4 + .002, y1 = 1 - (i >> 2) / 4 - .002, x1 = x0 + .246, y0 = y1 - .246;
      this.dec.p.push(...A, ...B, ...C, ...A, ...C, ...D); for (let k = 0; k < 6; k++) this.dec.n.push(...n); this.dec.uv.push(x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1); };
    const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, c = this.pt(Q, um, vm, h); let e = V3.unit(V3.sub(this.pt(Q, long ? um : u1, long ? v1 : vm, h), this.pt(Q, long ? um : u0, long ? v0 : vm, h))); e = V3.unit(V3.add(e, Q.n, -V3.dot(e, Q.n))); put(c, Q.n, e); if (Q.mir) put(V3.mx(c), V3.mx(Q.n), V3.mx(e));
  }
  /* Rahmen der Kanzel */
  frame(F) { const R = this.u * .062; F.s.forEach((s, k) => { const n = s.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, top = s[i][1] >= F.y[k] - .001, top2 = s[j][1] >= F.y[k] - .001; if (top && top2 && k && V3.len(V3.sub(s[i], s[j])) > .02) this.bar(s[i], s[j], R * (k < F.s.length - 1 ? 1 : 1.3), 'hull2', F.mir); if (top && k < F.s.length - 1) this.bar(s[i], F.s[k + 1][i], R, 'hull2', F.mir); } }); }
  edge(W) { const [A, B] = W.e, L = V3.len(V3.sub(A[0], A[2])), r = Math.min(this.u * .09, W.t * .2); if (W.m === 'ith' || L < .14) return; this.bar(V3.add(A[0], [0, 0, 1], -r * .4), V3.add(B[0], [0, 0, 1], -r * .4), r, W.m === 'metal' ? 'hull2' : 'metal', W.mir, .9, r * .7); if (V3.len(V3.sub(B[0], A[0])) > .4) for (const t of [.72, .84, .96]) { const p = [0, 1, 2].map(i => U.lerp(A[2][i], B[2][i], t)); this.bar(p, V3.add(p, [0, 0, -1], this.u * .55), this.h * .38, 'dark', W.mir, 1, this.h * .15); } }
  done() {
    const K = this.k, mk = (p, n, c, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (n) g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); else g.computeVertexNormals(); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
    for (const m in this.b) (K.parts[m] = K.parts[m] || []).push(mk(this.b[m].p, null, this.b[m].c)); if (this.dec.p.length) K.parts.decal = [mk(this.dec.p, this.dec.n, null, this.dec.uv)];
  }
  static run(kit, len, u, calm) { if (!kit.rec) return; const D = new Detail(kit, len, u, calm); for (const S of kit.rec.sort((a, b) => b.a - a.a)) D.surface(S); kit.frames.forEach(F => D.frame(F)); kit.wings.forEach(W => D.edge(W)); D.done(); }

  /* Umgebungsverdeckung in die Eckfarben backen: grobes Voxelgitter + kurze Strahlen */
  static ao(g) {
    const S = ['hull', 'hull2', 'hull3', 'hull4', 'acc', 'dark', 'metal', 'gold', 'lit', 'leaf', 'rock'].filter(m => g[m]); if (!S.length) return; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of S) { const b = g[m].boundingBox || (g[m].computeBoundingBox(), g[m].boundingBox); lo[0] = Math.min(lo[0], b.min.x); lo[1] = Math.min(lo[1], b.min.y); lo[2] = Math.min(lo[2], b.min.z); hi[0] = Math.max(hi[0], b.max.x); hi[1] = Math.max(hi[1], b.max.y); hi[2] = Math.max(hi[2], b.max.z); }
    const e = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 76, X = Math.ceil((hi[0] - lo[0]) / e) + 3, Y = Math.ceil((hi[1] - lo[1]) / e) + 3, Z = Math.ceil((hi[2] - lo[2]) / e) + 3, G = new Uint8Array(X * Y * Z), ix = (x, y, z) => { const i = (x - lo[0]) / e + 1 | 0, j = (y - lo[1]) / e + 1 | 0, k = (z - lo[2]) / e + 1 | 0; return i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= Z ? -1 : i + X * (j + Y * k); };
    for (const m of S) { const p = g[m].attributes.position.array; for (let i = 0; i < p.length; i += 9) { const L = Math.max(Math.abs(p[i] - p[i + 3]) + Math.abs(p[i + 1] - p[i + 4]) + Math.abs(p[i + 2] - p[i + 5]), Math.abs(p[i] - p[i + 6]) + Math.abs(p[i + 1] - p[i + 7]) + Math.abs(p[i + 2] - p[i + 8]), Math.abs(p[i + 3] - p[i + 6]) + Math.abs(p[i + 4] - p[i + 7]) + Math.abs(p[i + 5] - p[i + 8])), n = Math.max(1, Math.ceil(L / e)); for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const u = a / n, v = b / n, w = 1 - u - v, q = ix(p[i] * w + p[i + 3] * u + p[i + 6] * v, p[i + 1] * w + p[i + 4] * u + p[i + 7] * v, p[i + 2] * w + p[i + 5] * u + p[i + 8] * v); if (q >= 0) G[q] = 1; } } }
    const R = []; for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, r = Math.sqrt(1 - y * y), a = i * 2.39996; R.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    const seen = new Map(), E2 = e * .55; for (const m of S) { const p = g[m].attributes.position.array, n = g[m].attributes.normal.array, c = g[m].attributes.color.array; for (let i = 0; i < p.length; i += 3) { const key = (((Math.round((p[i] - lo[0]) / E2) * 257 + Math.round((p[i + 1] - lo[1]) / E2)) * 257 + Math.round((p[i + 2] - lo[2]) / E2)) * 7 + Math.round(n[i] * 3 + 3)) * 49 + Math.round(n[i + 1] * 3 + 3) * 7 + Math.round(n[i + 2] * 3 + 3), ha = seen.get(key); if (ha !== undefined) { c[i] *= ha; c[i + 1] *= ha * .99; c[i + 2] *= ha * .98; continue; } const x = p[i] + n[i] * e * 1.8, y = p[i + 1] + n[i + 1] * e * 1.8, z = p[i + 2] + n[i + 2] * e * 1.8; let o = 0, w = 0; for (const d of R) { const k = d[0] * n[i] + d[1] * n[i + 1] + d[2] * n[i + 2]; if (k < .15) continue; w += k; for (let s = 1; s < 6; s++) { const q = ix(x + d[0] * e * s * 1.25, y + d[1] * e * s * 1.25, z + d[2] * e * s * 1.25); if (q >= 0 && G[q]) { o += k * (1.05 - s * .16); break; } } } const A = 1 - .82 * Math.min(1, o / w * 1.15); seen.set(key, A); c[i] *= A; c[i + 1] *= A * .99; c[i + 2] *= A * .98; } }
  }
}

/* ---------- Texturen: Lack mit Kratzern, dazu Normalen- und Rauheitskarte ---------- */
Object.assign(Tex, {
  /* Kanzel: dunkel, unten Instrumentenschein, Sitz und Holme als Schatten */
  cockpit() {
    return this.make('cockpit', 256, 256, (g, W) => { const r = U.rng(6); g.fillStyle = '#000'; g.fillRect(0, 0, W, W); for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * W, q = 16 + r() * 34, e = g.createRadialGradient(x, y, 0, x, y, q); e.addColorStop(0, `rgba(255,${190 + r() * 60 | 0},150,.22)`); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(x - q, y - q, q * 2, q * 2); } for (let i = 0; i < 70; i++) { g.fillStyle = r() < .7 ? 'rgba(255,220,170,.9)' : 'rgba(160,230,255,.9)'; g.fillRect(r() * W | 0, (r() * 16 | 0) * 16 + r() * 3, 1 + r() * 4, 1.6); } }, true);
  },
  hullSet() {
    if (this.cache.hullA) return this.cache; const W = 1024, r = U.rng(77), cv = f => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = f; g.fillRect(0, 0, W, W); return g; }, A = cv('#cdcdcd'), H = cv('#808080'), R = cv('rgb(0,132,96)');
    const line = (x, y, w, h, d = 3) => { H.strokeStyle = '#1c1c1c'; H.lineWidth = d; H.strokeRect(x + .5, y + .5, w, h); H.strokeStyle = 'rgba(200,200,200,.6)'; H.lineWidth = 1; H.strokeRect(x + d, y + d, w - d * 2, h - d * 2); A.strokeStyle = 'rgba(18,18,22,.62)'; A.lineWidth = d * .8; A.strokeRect(x + .5, y + .5, w, h); A.strokeStyle = 'rgba(255,255,255,.22)'; A.lineWidth = 1; A.strokeRect(x + d, y + d, w - d * 2, h - d * 2); };
    const dot = (x, y, q) => { H.fillStyle = '#e4e4e4'; H.beginPath(); H.arc(x, y, q, 0, 7); H.fill(); A.fillStyle = 'rgba(30,30,34,.45)'; A.beginPath(); A.arc(x + .6, y + .8, q + .5, 0, 7); A.fill(); A.fillStyle = 'rgba(235,235,235,.6)'; A.beginPath(); A.arc(x, y, q * .7, 0, 7); A.fill(); };
    const chip = (x, y, s) => { for (const [g, f] of [[A, '#fafafa'], [H, '#6a6a6a'], [R, 'rgb(0,80,245)']]) { const q = U.rng(x * 31 + y | 0); g.fillStyle = f; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, l = s * (.35 + q() * .9); g.lineTo(x + Math.cos(a) * l * 1.5, y + Math.sin(a) * l * .8); } g.fill(); } A.strokeStyle = 'rgba(40,34,30,.5)'; A.lineWidth = .8; A.stroke(); };
    this.split(r, 0, 0, W, W, 40, (x, y, w, h) => {
      const v = 186 + r() * 44 | 0, t = r() * 8 - 4; A.fillStyle = `rgb(${v + t | 0},${v},${v - t | 0})`; A.fillRect(x, y, w, h); const hh = 118 + r() * 22 | 0; H.fillStyle = `rgb(${hh},${hh},${hh})`; H.fillRect(x, y, w, h); R.fillStyle = `rgb(0,${112 + r() * 44 | 0},${70 + r() * 50 | 0})`; R.fillRect(x, y, w, h); line(x, y, w, h);
      for (let a = 9; a < w - 6; a += 11) { dot(x + a, y + 7, 1.2); dot(x + a, y + h - 7, 1.2); } if (r() < .6) for (let a = 18; a < h - 14; a += 11) { dot(x + 7, y + a, 1.2); dot(x + w - 7, y + a, 1.2); }
      const k = r(); if (w > 56 && h > 56) {
        if (k < .24) { const n = 4 + r() * 5 | 0, X = x + w * .2, Y = y + h * .2, D = h * .6 / n; for (let i = 0; i < n; i++) { H.fillStyle = '#141414'; H.fillRect(X, Y + i * D, w * .6, D * .5); H.fillStyle = '#d0d0d0'; H.fillRect(X, Y + i * D + D * .5, w * .6, D * .2); A.fillStyle = 'rgba(12,12,16,.66)'; A.fillRect(X, Y + i * D, w * .6, D * .5); } }
        else if (k < .42) { const X = x + w * (.18 + r() * .1), Y = y + h * (.18 + r() * .1), q = w * .5, z = h * .5; line(X, Y, q, z, 2); for (const [a, b] of [[4, 4], [q - 4, 4], [4, z - 4], [q - 4, z - 4]]) dot(X + a, Y + b, 1.8); A.fillStyle = 'rgba(20,20,24,.5)'; for (let i = 0; i < 3; i++) A.fillRect(X + 8, Y + z * .36 + i * 4, q * (.3 + r() * .3), 1.3); }
        else if (k < .52) { const X = x + w / 2, Y = y + h / 2, q = Math.min(w, h) * .26; for (const [g, c, l] of [[H, '#1c1c1c', 3], [A, 'rgba(18,18,22,.6)', 2.4]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(X, Y, q, 0, 7); g.stroke(); g.beginPath(); g.arc(X, Y, q * .45, 0, 7); g.stroke(); } for (let i = 0; i < 8; i++) dot(X + Math.cos(i * .785) * q * .74, Y + Math.sin(i * .785) * q * .74, 1.5); }
        else if (k < .62) { A.fillStyle = 'rgba(40,40,46,.34)'; A.fillRect(x + w * .12, y + h * .12, w * .76, h * .76); H.fillStyle = '#5c5c5c'; H.fillRect(x + w * .12, y + h * .12, w * .76, h * .76); line(x + w * .12, y + h * .12, w * .76, h * .76, 2); }
      }
      for (let i = 0; i < 4; i++) if (r() < .42) chip(x + (r() < .5 ? 2 + r() * 6 : w - 2 - r() * 6), y + r() * h, 1.2 + r() * r() * 6); if (r() < .5) chip(x + r() * w, y + (r() < .5 ? 3 : h - 3), 1.2 + r() * 4);
    });
    for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * W, l = 20 + r() * 150, q = 1.5 + r() * 8, vert = r() < .7, gr = vert ? A.createLinearGradient(x, y, x, y + l) : A.createLinearGradient(x, y, x + l, y); gr.addColorStop(0, `rgba(34,26,18,${.06 + r() * .2})`); gr.addColorStop(1, 'rgba(34,26,18,0)'); A.fillStyle = gr; vert ? A.fillRect(x, y, q, l) : A.fillRect(x, y, l, q); }
    for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * W, a = r() * 6.3, l = 8 + r() * 46; for (const [g, c] of [[A, 'rgba(255,255,255,.5)'], [R, 'rgba(0,90,220,.8)']]) { g.strokeStyle = c; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * W, q = 30 + r() * 110, d = r() < .6; for (const g of [A, R]) { const e = g.createRadialGradient(x, y, 0, x, y, q); e.addColorStop(0, g === A ? (d ? 'rgba(24,20,16,.20)' : 'rgba(255,250,240,.12)') : `rgba(0,${d ? 215 : 95},60,.30)`); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(x - q, y - q, q * 2, q * 2); } }
    const h = H.getImageData(0, 0, W, W).data, N = H.createImageData(W, W), o = N.data, at = (x, y) => h[((y & 1023) * W + (x & 1023)) * 4]; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = (at(x - 1, y) - at(x + 1, y)) / 90, dy = (at(x, y + 1) - at(x, y - 1)) / 90, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (y * W + x) * 4; o[i] = (dx * l * .5 + .5) * 255; o[i + 1] = (dy * l * .5 + .5) * 255; o[i + 2] = (l * .5 + .5) * 255; o[i + 3] = 255; } H.putImageData(N, 0, 0);
    const B = cv('#000'); B.drawImage(R.canvas, 0, 0); B.globalCompositeOperation = 'lighter'; B.fillStyle = 'rgb(0,0,160)'; B.fillRect(0, 0, W, W); /* blanke Metallteile */
    for (const [n, g] of [['hullA', A], ['hullN', H], ['hullR', R], ['hullM', B]]) { const t = new THREE.CanvasTexture(g.canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; this.cache[n] = t; } return this.cache;
  },
  decals() {
    return this.make('decals', 1024, 512, (g, W, H) => {
      const w = 256, h = 128, L = '#e9e6dc', D = '#17181b', Y = '#e8b21c', T = (s, z, y = 64, c = L) => { g.fillStyle = c; g.font = TR`700 ${z}px Rajdhani, "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, y, 236); }, haz = (y, q) => { g.save(); g.beginPath(); g.rect(8, y, 240, q); g.clip(); g.fillStyle = Y; g.fillRect(8, y, 240, q); g.fillStyle = D; for (let x = -40; x < 280; x += 36) { g.beginPath(); g.moveTo(x, y + q); g.lineTo(x + 18, y + q); g.lineTo(x + 18 + q, y); g.lineTo(x + q, y); g.fill(); } g.restore(); };
      const F = [() => haz(34, 60), () => T('EE-07', 96), () => T('417', 118), () => { haz(12, 22); T('ACHTUNG', 50, 62, Y); T('TRIEBWERKSSTRAHL', 24, 100); }, () => { T('RETTUNG', 52, 48); g.fillStyle = '#d8432c'; g.beginPath(); g.moveTo(30, 92); g.lineTo(190, 92); g.lineTo(190, 78); g.lineTo(228, 100); g.lineTo(190, 122); g.lineTo(190, 108); g.lineTo(30, 108); g.fill(); }, () => T(TR('KV 2291'), 72), () => { g.strokeStyle = L; g.lineWidth = 9; g.beginPath(); g.arc(128, 64, 46, 0, 7); g.stroke(); g.fillStyle = L; g.beginPath(); g.arc(128, 64, 17, 0, 7); g.fill(); g.fillRect(24, 59, 208, 9); }, () => { T('NICHT', 40, 40); T('BETRETEN', 44, 86); }, () => { for (let i = 0; i < 44; i++) { g.fillStyle = L; if (i * 7919 % 5 > 1) g.fillRect(20 + i * 5, 24, 1 + i * 31 % 4, 56); } T('S-40 118 7', 24, 100); }, () => T('12', 124), () => { g.fillStyle = Y; g.beginPath(); g.moveTo(66, 12); g.lineTo(118, 108); g.lineTo(14, 108); g.fill(); g.fillStyle = D; g.beginPath(); g.moveTo(70, 34); g.lineTo(50, 76); g.lineTo(64, 74); g.lineTo(58, 100); g.lineTo(84, 60); g.lineTo(69, 62); g.fill(); g.fillStyle = L; g.font = '700 30px Rajdhani, Arial'; g.textAlign = 'left'; g.fillText('HOCH-', 132, 50); g.fillText('SPANNUNG', 132, 82, 116); }, () => { g.fillStyle = L; g.fillRect(12, 40, 232, 14); g.fillRect(12, 66, 232, 26); }, () => { T('LUKE 3', 56, 50); g.strokeStyle = L; g.lineWidth = 3; g.strokeRect(24, 14, 208, 100); T(TR('DRUCK PRÜFEN'), 24, 92); }, () => { g.fillStyle = L; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(24 + i * 52, 24); g.lineTo(52 + i * 52, 24); g.lineTo(78 + i * 52, 64); g.lineTo(52 + i * 52, 104); g.lineTo(24 + i * 52, 104); g.lineTo(50 + i * 52, 64); g.fill(); } }, () => { g.fillStyle = '#d8432c'; g.fillRect(16, 44, 224, 40); T('BETANKUNG', 34, 65); }, () => { T(TR('MODUL 04-B'), 40, 38); T(TR('MAX. 12 G · WARTUNG 600 H'), 21, 78); g.fillStyle = L; g.fillRect(20, 98, 216, 4); }];
      F.forEach((f, i) => { g.save(); g.translate(i % 4 * w, (i >> 2) * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(); g.restore(); }); g.globalCompositeOperation = 'destination-out'; const r = U.rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${.3 + r() * .7})`; g.fillRect(r() * W, r() * H, 1 + r() * 5, 1 + r() * 2); }
    }, true);
  },
});
