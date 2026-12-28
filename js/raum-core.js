'use strict';
/* EventEternity – Raumgefecht: freier Flug in drei Dimensionen. Baut auf Echt (echt-core.js) auf: gleiche Schiffe, Waffen, Ladungen, Module und Geräte.
   Lage eines Schiffs: f = Bug, o = oben, s = rechts (Einheitsvektoren). Achsen: y oben, Länge in Welteinheiten. */

const RM = { K: 3, V: 2, AR: 240, FLACH: 1.7, MAX: 2.05 };

/* kleine Vektorhelfer auf {x, y, z} */
const VR = {
  neu: (x = 0, y = 0, z = 0) => ({ x, y, z }), dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len: a => Math.hypot(a.x, a.y, a.z),
  norm(a) { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; },
  von: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), plus: (a, d, k) => ({ x: a.x + d.x * k, y: a.y + d.y * k, z: a.z + d.z * k }),
  kreuz: (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }),
  winkel: (a, b) => Math.acos(U.clamp(a.x * b.x + a.y * b.y + a.z * b.z, -1, 1)),
  zufall() { const y = Math.random() * 2 - 1, a = Math.random() * 6.2832, r = Math.sqrt(1 - y * y); return { x: Math.cos(a) * r, y, z: Math.sin(a) * r }; },
  /* a höchstens um w Richtung b drehen (Einheitsvektoren) */
  zu(a, b, w) { const g = VR.winkel(a, b); if (g <= w || g < 1e-4) return b; if (g > 3.1) b = VR.norm(VR.plus(b, VR.quer(a), .1)); let q = VR.plus(b, a, -VR.dot(a, b)); q = VR.norm(q); const c = Math.cos(w), s = Math.sin(w); return { x: a.x * c + q.x * s, y: a.y * c + q.y * s, z: a.z * c + q.z * s }; },
  /* irgendein Vektor quer zu a */
  quer(a) { return VR.norm(Math.abs(a.y) < .9 ? VR.kreuz(a, { x: 0, y: 1, z: 0 }) : VR.kreuz(a, { x: 1, y: 0, z: 0 })); },
  /* Richtung a um kleine Winkel p, q kippen */
  kippe(a, p, q) { const s = VR.quer(a), o = VR.kreuz(s, a); return VR.norm({ x: a.x + s.x * p + o.x * q, y: a.y + s.y * p + o.y * q, z: a.z + s.z * p + o.z * q }); },
};

class Raum extends Echt {
  constructor(cfg) { super(cfg); this.fehl = { leicht: .06, normal: .042, schwer: .029 }[cfg.stufe] || .042; this.schutz *= .9; }

  /* ---------- Aufbau ---------- */
  gelaende(kind) {
    /* Felsen, Tanks, Gaswolken, Trümmerfelder, Wracks, Zäune, Geschütze, Strudel, Zeitrisse */
    const T = { open: [30, 7, 0, 1, 1, 1, 1, 0, 0], asteroid: [84, 6, 0, 1, 1, 1, 1, 0, 0], debris: [40, 8, 0, 4, 3, 1, 1, 0, 0], gas: [38, 6, 4, 1, 1, 0, 1, 0, 0], riss: [58, 5, 2, 1, 1, 0, 0, 2, 5], station: [34, 8, 0, 2, 1, 2, 2, 0, 0] }[kind] || [60, 6, 1, 1, 1, 0, 1, 0, 0], alle = [];
    const frei = r => { for (let i = 0; i < 50; i++) { const d = VR.zufall(), q = Math.cbrt(Math.random()) * this.AR * .93, p = { x: d.x * q, y: d.y * q / RM.FLACH, z: d.z * q }; if (Math.abs(Math.abs(p.x) - 78) < 26 + r && Math.abs(p.z) < 50 + r && Math.abs(p.y) < 22 + r) continue; if (alle.every(f => dist2(f, p) > f.r + r + 7)) { alle.push({ x: p.x, y: p.y, z: p.z, r }); return p; } } return null; };
    const obj = (art, r, p) => { const O = Object.assign({ obj: 1, art, id: 'o' + this.objekte.length, name: OBJEKT[art].name, vx: 0, vy: 0, vz: 0, r, hp: 1, hpMax: 1, side: null, a: U.rnd(6.28), q: 0, ct: 0, zuend: 0 }, p); this.objekte.push(O); return O; }, flach = () => { const a = U.rnd(6.283); return VR.norm({ x: Math.cos(a), y: U.rnd(-.35, .35), z: Math.sin(a) }); };
    for (let i = 0; i < T[7]; i++) { const p = frei(38); if (p) this.strudel.push(Object.assign(p, { r: 40, strudel: 1 })); }
    for (let i = 0; i < T[4]; i++) { const L = U.rnd(46, 66), p = frei(L * .45); if (!p) continue; const d = flach(), r = L * .13, W = Object.assign(p, { L, d, r, art: U.int(0, 2) }), n = Math.ceil(L / (r * 1.3)); this.wracks.push(W); for (let j = 0; j < n; j++) { const q = VR.plus(p, d, (j / (n - 1) - .5) * (L - 2 * r)); this.felsen.push(Object.assign(q, { r, vx: 0, vy: 0, vz: 0, id: 'w' + i + j, wrack: W })); } }
    /* Energiezaun: ellipsenförmiges Feld zwischen zwei Pylonen, l = halbe Länge entlang d, h = halbe Höhe entlang o */
    for (let i = 0; i < T[5]; i++) { const l = U.rnd(26, 34), p = frei(l); if (!p) continue; const d = flach(), n = VR.quer(d), o = VR.kreuz(n, d); this.zaeune.push({ a: obj('pylon', 3.2, VR.plus(p, d, l)), b: obj('pylon', 3.2, VR.plus(p, d, -l)), m: VR.neu(p.x, p.y, p.z), d, n, o, l, h: l * .55 }); }
    for (let i = 0; i < T[6]; i++) { const p = frei(12); if (p) obj('wache', 6, { x: p.x, y: p.y, z: p.z, d: VR.neu(p.x > 0 ? -1 : 1, 0, 0) }); }
    for (let i = 0; i < T[0]; i++) { const r = i < 4 ? U.rnd(19, 27) : U.pick([3.5, 4.5, 6, 6, 8, 8, 11, 15]) * U.rnd(.85, 1.15), p = frei(r); if (p) this.felsen.push(Object.assign(p, { r, vx: U.rnd(-.6, .6), vy: 0, vz: U.rnd(-.6, .6), id: 'f' + i })); }
    for (let i = 0; i < T[1]; i++) { const p = frei(6); if (!p) continue; for (let j = 0; j < (U.chance(.4) ? 2 : 1); j++) obj('tank', 3.2, { x: p.x + j * 9, y: p.y + j * U.rnd(-3, 3), z: p.z + j * U.rnd(-4, 4) }); }
    for (const [t, n, r0, r1] of [['gas', T[2], 34, 50], ['debris', T[3], 24, 36], ['riss', T[8], 13, 18]]) for (let i = 0; i < n; i++) { const r = U.rnd(r0, r1), p = frei(r * .5); if (p) this.felder.push(Object.assign(p, { r, t })); }
  }
  spawn(list, side, neu) {
    const links = side !== 'e', n = list.length, neue = [];
    list.forEach((s, i) => {
      const u = this.einheit(s.ship || s, side, s), z = (i - (n - 1) / 2) * (17 + u.L), P = side === 'a' ? { x: -72 + U.rnd(-6, 6), y: U.rnd(-6, 6), z: z + 20 * (i % 2 ? 1 : -1) } : { x: links ? -78 : 78, y: links ? (i ? U.rnd(-5, 5) : 0) : U.rnd(-14, 14), z }; if (u.vip) { P.x = -55; P.z = U.rnd(-10, 10); } if (u.fest) { P.x = U.rnd(-52, -14); P.y = U.rnd(-16, 16); P.z = (i - (n - 1) / 2) * 34 + U.rnd(-8, 8); }
      if (neu) { const m = this.ich || P, d = VR.zufall(); P.x = m.x + d.x * 120; P.y = (m.y + d.y * 90) * .6; P.z = m.z + d.z * 120; const k = this.rand(P) / (this.AR - 20); if (k > 1) { P.x /= k; P.y /= k; P.z /= k; } }
      Object.assign(u, P); this.raeume(u);
      const zu = neu && this.ich ? VR.norm(VR.von(this.ich, u)) : VR.neu(links ? 1 : -1, 0, 0); this.lage(u, zu); this.units.push(u); neue.push(u); if (neu) this.fx('spawn', { u });
    }); return neue;
  }
  /* Ist der Platz p für u frei von Felsen, Geräten, Strudeln, Zeitrissen, Zäunen und Schiffen? */
  platzFrei(u, p) { return this.rand(p) < this.AR - u.r - 4 && this.felsen.every(f => dist2(f, p) > f.r + u.r + 3) && this.objekte.every(o => o.hp <= 0 || dist2(o, p) > o.r + u.r + 3) && this.strudel.every(s => dist2(s, p) > s.r + u.r) && this.felder.every(f => (f.t !== 'riss' && !(f.glut > 0)) || dist2(f, p) > f.r + u.r) && this.zaeune.every(z => dist2(z.m, p) > z.l + u.r) && this.units.every(v => v === u || !this.lebt(v) || dist2(v, p) > v.r + u.r); }
  /* belegten Startplatz gegen den nächsten freien tauschen */
  raeume(u) { if (this.platzFrei(u, u)) return; for (let q = 0; q < 240; q++) { const d = VR.zufall(), k = 6 + q * .5, p = { x: u.x + d.x * k, y: u.y + d.y * k * .6, z: u.z + d.z * k }; if (this.platzFrei(u, p)) { u.x = p.x; u.y = p.y; u.z = p.z; return; } } }
  /* Bug auf d ausrichten, Flügel waagerecht */
  lage(u, d) { u.f = d; u.s = Math.abs(d.y) > .98 ? VR.neu(0, 0, 1) : VR.norm(VR.kreuz(d, VR.neu(0, 1, 0))); u.o = VR.norm(VR.kreuz(u.s, d)); u.a = Math.atan2(d.z, d.x); }
  einheit(ship, side, extra) {
    const u = super.einheit(ship, side, extra), e = side === 'e'; Object.assign(u, { y: 0, vy: 0, pv: 0, H3: u.L * .3, r: u.L * .4 }); Object.assign(u.ctl, { yaw: 0, pitch: 0, seit: 0, punkt: null, dirv: null }); this.lage(u, VR.neu(1, 0, 0));
    u.vmax = u.move ? (11.5 + 2.8 * u.move) * (e ? .8 : 1) : 0; u.dreh = u.move ? (u.tc >= 1 ? .8 : u.tc > 0 ? 1.18 : 1.55) + u.eva * .005 : 0; if (e) u.dreh *= .66;
    for (const w of u.weapons) { const R = w.R = Object.assign({}, w.R); if (R.v) R.v *= RM.V; if (R.spl) R.spl *= 1.8; if (R.r) R.r *= 1.35; w.rw *= RM.K; } return u;
  }
  /* Abstand vom Mittelpunkt des flachen Gefechtsgebiets */
  rand(p) { return Math.hypot(p.x, p.y * RM.FLACH, p.z); }

  /* ---------- Zielen ---------- */
  /* Punkt, auf den man schießen muss, um t mit Geschosstempo v zu treffen */
  vorPunkt(u, t, v) { const P = { x: t.x, y: t.y, z: t.z }; if (!v) return P; const wx = (t.vx || 0) - (u.vx || 0) * .35, wy = (t.vy || 0) - (u.vy || 0) * .35, wz = (t.vz || 0) - (u.vz || 0) * .35; let s = dist2(u, t) / v; for (let i = 0; i < 4; i++) { P.x = t.x + wx * s; P.y = t.y + wy * s; P.z = t.z + wz * s; s = Math.min(3, dist2(u, P) / v); } return P; }
  vorhalt(u, t, v) { return VR.norm(VR.von(this.vorPunkt(u, t, v), u)); }
  imWinkel(u, t, v, lim) { return lim > 3.1 || VR.winkel(this.vorhalt(u, t, v), u.f) < lim; }
  sicht(a, b) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz || 1; for (const f of this.felsen) { const s = ((f.x - a.x) * dx + (f.y - a.y) * dy + (f.z - a.z) * dz) / d2; if (s < 0 || s > 1) continue; if (Math.hypot(a.x + dx * s - f.x, a.y + dy * s - f.y, a.z + dz * s - f.z) < f.r * .92) return false; } return !this.zaunZw(a, b); }
  /* Schnitt der Strecke a–b mit dem Feld eines Zauns: Anteil 0 bis 1 oder null */
  zaunSchnitt(z, a, b) { const p = VR.dot(VR.von(a, z.m), z.n), q = VR.dot(VR.von(b, z.m), z.n); if (p * q > 0 || p === q) return null; const k = p / (p - q), e = VR.von(VR.plus(a, VR.von(b, a), k), z.m); return Math.hypot(VR.dot(e, z.d) / z.l, VR.dot(e, z.o) / z.h) < 1 ? k : null; }
  zaunZw(a, b) { for (const z of this.zaeune) if (this.zaunAn(z) && z.a !== b && z.b !== b && this.zaunSchnitt(z, a, b) !== null) return z; return null; }
  amZaun(z, u) { const e = VR.von(u, z.m), k = VR.dot(e, z.n); if (Math.abs(k) > u.r * .7 || Math.hypot(VR.dot(e, z.d) / z.l, VR.dot(e, z.o) / z.h) > 1) return null; return VR.plus(u, z.n, -k); }
  /* Schussrichtung ab Mündung m: Zielpunkt des Spielers oder Vorhalt, begrenzt durch den Drehbereich */
  richt(u, w, m) {
    const lim = ARC_RT[w.arc], c = u.ctl, v = w.R.art === 'schuss' ? w.R.v : 0; let g = null; m = m || this.muendung(u, w);
    if (c.punkt && !u.ki.an && w.grp !== 0) g = VR.norm(VR.von(c.punkt, m)); else { const t = this.zielFuer(u, w); if (t && (t.koeder || this.lebt(t))) { m.vx = u.vx; m.vy = u.vy; m.vz = u.vz; g = this.vorhalt(m, t, v); if (u.ki.an) { const k = u.side === 'e' ? this.fehl : .02; g = VR.kippe(g, Math.sin(this.time * 1.7 + u.ki.w) * k, Math.cos(this.time * 1.3 + u.ki.w * 2) * k); } if (VR.winkel(g, u.f) > lim + (w.arc === 1 ? .05 : .25)) g = null; } }
    return g ? VR.zu(u.f, g, lim) : u.f;
  }
  muendung(u, w) { const m = w.muz || [u.L * .34, (w.idx % 2 ? 1 : -1) * u.W * .22 * (w.idx ? 1 : 0), 0], f = u.f, s = u.s, o = u.o; return { x: u.x + f.x * m[0] + s.x * m[1] + o.x * m[2], y: u.y + f.y * m[0] + s.y * m[1] + o.y * m[2], z: u.z + f.z * m[0] + s.z * m[1] + o.z * m[2] }; }

  /* ---------- Feuer ---------- */
  start(u, w) { const R = w.R; if (R.art === 'strahl') { const m = this.muendung(u, w); w.b = { t: R.dur, tick: 0, d: this.richt(u, w, m), len: w.rw }; Bilanz.schuss(u, w); this.fx('strahl', { u, w }); } else { w.q = R.n; w.qt = 0; } }
  waffe(u, w, dt) {
    if (w.t > 0) w.t -= dt; if (w.lad > 0) { w.lad -= dt; if (w.lad <= 0) this.start(u, w); }
    if (w.q) { w.qt -= dt; while (w.q && w.qt <= 0) { w.R.art === 'rail' ? this.rail(u, w) : this.schuss(u, w); w.q--; w.qt += w.R.gap || .1; } }
    if (w.b) { const b = w.b, R = w.R, m = this.muendung(u, w); b.d = VR.zu(u.f, VR.zu(b.d, this.richt(u, w, m), R.dreh * dt), ARC_RT[w.arc]); b.x = m.x; b.y = m.y; b.z = m.z; const H = this.linie(m, b.d, w.rw, u, R.durch); b.len = H.len; b.hit = H.t.length ? H.t[0] : null; b.t -= dt; b.tick -= dt;
      if (b.tick <= 0) { b.tick += .1; const raw = w.dmg * (this.lad(w).dmg || 1) * .1 / R.dur; if (H.t.length) Bilanz.treffer(u, w, .1 / R.dur); for (const h of H.t) this.treffer(h.u, w, raw, u, { x: h.x, y: h.y, z: h.z, d: b.d, dauer: 1 }); if (H.fels && !H.t.some(h => h.s >= H.len)) this.felsTreffer(H.fels, raw * .7, u); } if (b.t <= 0) w.b = null; }
  }
  schuss(u, w) {
    const R = w.R, L = this.lad(w), n = L.n || 1, m = this.muendung(u, w), g = this.richt(u, w, m), acc = Math.max(0, 96 - w.acc - u.acc) / 100 * .07 + (R.streu || 0) * .55 + (u.sub.waffen <= 0 ? .06 : 0), v = R.v * (L.vk || 1), rw = w.rw * (L.rw || 1);
    for (let i = 0; i < n; i++) {
      const k = L.streu ? (n > 2 ? L.streu * .32 : .035) : L.id === 'schwarm' ? .35 : 0, a = i / n * 6.283 + (n === 2 ? 0 : .8), d = VR.kippe(g, Math.cos(a) * k * (n > 1 ? 1 : 0) + U.rnd(-1, 1) * acc, Math.sin(a) * k + U.rnd(-1, 1) * acc);
      this.P.push({ x: m.x, y: m.y, z: m.z, d, v, vx: d.x * v + u.vx * .35, vy: d.y * v + u.vy * .35, vz: d.z * v + u.vz * .35, t: rw / v * (R.hom && v < 100 ? 1.35 : 1), weg: 0, w, u, side: u.side, dmg: w.dmg * w.shots / (R.k * R.n) * (L.dmg || 1), hom: Math.max(R.hom || 0, L.hom || 0), tgt: this.zielFuer(u, w), r: R.r * (n > 1 ? .75 : 1), L, hp: R.rakete ? (R.rakete > 1 ? 26 : 4) : 0, seed: Math.random() });
    }
    if (R.stoss) this.stoss(u, g, -R.stoss); this.fx('schuss', { u, w, x: m.x, y: m.y, z: m.z, d: g });
  }
  stoss(u, d, k) { u.vx += d.x * k; u.vy += d.y * k; u.vz += d.z * k; }
  rail(u, w) { const m = this.muendung(u, w), s = Math.max(0, 96 - w.acc - u.acc) / 100 * .03, d = VR.kippe(this.richt(u, w, m), U.rnd(-s, s), U.rnd(-s, s)), H = this.linie(m, d, w.rw, u, true); Bilanz.schuss(u, w); if (H.t.length) Bilanz.treffer(u, w); for (const h of H.t) this.treffer(h.u, w, w.dmg * (this.lad(w).dmg || 1), u, { x: h.x, y: h.y, z: h.z, d }); if (H.fels) this.felsTreffer(H.fels, w.dmg, u); this.stoss(u, d, -w.R.stoss); this.fx('rail', { u, w, x: m.x, y: m.y, z: m.z, d, len: H.len }); if (this.lad(w).id === 'schrap') for (const h of H.t) { this.ky = h.y; this.knall(h.x, h.z, 11, w.dmg * .35, w, u, h.u); } }
  /* Eintritt einer Geraden in das Schiff (Ellipsoid, um z vergrößert) oder null */
  imSchiff(m, d, t, z) { const q = VR.von(m, t), a = t.L * .5 + z, b = t.H3 * .5 + z, c = t.W * .5 + z, o = { x: VR.dot(q, t.f) / a, y: VR.dot(q, t.o) / b, z: VR.dot(q, t.s) / c }, r = { x: VR.dot(d, t.f) / a, y: VR.dot(d, t.o) / b, z: VR.dot(d, t.s) / c }, A = VR.dot(r, r), B = VR.dot(o, r), C = VR.dot(o, o) - 1, D = B * B - A * C; if (D < 0) return null; const s = Math.sqrt(D), k = (-B - s) / A; return k >= 0 ? k : (-B + s) / A >= 0 ? 0 : null; }
  inKugel(m, d, c, r) { const q = VR.von(c, m), k = VR.dot(q, d), h = VR.dot(q, q) - k * k; if (h > r * r || k < 0) return null; return Math.max(0, k - Math.sqrt(r * r - h)); }
  linie(m, d, len, u, durch) {
    const T = []; let fels = null; if (this.zaeune.length) { const e = VR.plus(m, d, len); for (const z of this.zaeune) if (this.zaunAn(z)) { const k = this.zaunSchnitt(z, m, e); if (k !== null) len = Math.min(len, k * VR.len(VR.von(e, m))); } } for (const f of this.felsen) { const k = this.inKugel(m, d, f, f.r); if (k !== null && k < len) { len = k; fels = f; } }
    const z = u.side === 'e' ? .25 : .7; for (const t of this.units.concat(this.koeder, this.objekte)) { if (t.obj ? t.hp <= 0 || (t.side && (t.side === 'e') === (u.side === 'e')) : t.koeder ? t.t <= 0 || (t.side === 'e') === (u.side === 'e') : !this.lebt(t) || !this.isFoe(u, t)) continue; const k = t.obj ? this.inKugel(m, d, t, t.r) : t.koeder ? this.inKugel(m, d, t, 2.4) : this.imSchiff(m, d, t, z); if (k !== null && k < len) T.push({ u: t, s: k, x: m.x + d.x * k, y: m.y + d.y * k, z: m.z + d.z * k }); }
    T.sort((p, q) => p.s - q.s); if (!durch && T.length) { T.length = 1; len = T[0].s; fels = null; } return { len, t: T, fels };
  }
  vonHinten(t, o) { return !!o.d && VR.dot(o.d, t.f) > .5; }
  schieb(t, o, q) { if (o.d) this.stoss(t, o.d, q); }
  felsTreffer(f, d, by) { const n = this.felsen.length ? new Set(this.felsen) : null; super.felsTreffer(f, d, by); if (n && !n.has(this.felsen[this.felsen.length - 1])) for (const q of this.felsen) if (!n.has(q)) { q.vy = U.rnd(-4, 4); q.y += U.rnd(-.4, .4) * f.r; q.vx *= 1.6; q.vz *= 1.6; } }

  /* Geschützplattform: schwenkt in alle Richtungen */
  turm(o, t, dt) { const g = this.vorhalt(o, t, 148); o.d = VR.zu(o.d, g, 1.7 * dt); return VR.winkel(o.d, g) < .05; }
  turmSchuss(o, w) { const s = VR.norm(VR.kreuz(o.d, Math.abs(o.d.y) > .98 ? VR.neu(0, 0, 1) : VR.neu(0, 1, 0))), m = VR.plus(VR.plus(o, o.d, 7), s, o.lauf ? 1.2 : -1.2), d = VR.kippe(o.d, U.rnd(-.012, .012), U.rnd(-.012, .012)); this.P.push({ x: m.x, y: m.y, z: m.z, d, v: 148, vx: d.x * 148, vy: d.y * 148, vz: d.z * 148, t: OBJEKT.wache.rw * RM.K / 148 * 1.1, weg: 0, w, u: o.by, von: o, side: o.side, dmg: w.dmg, hom: 0, tgt: null, r: .6, L: {}, hp: 0, seed: 0 }); this.fx('schuss', { u: o, w, x: m.x, y: m.y, z: m.z, d }); }

  /* ---------- Geschosse ---------- */
  geschosse(dt) {
    for (const p of this.P) {
      if (p.t <= 0) continue; if (!p.gez) { p.gez = 1; Bilanz.schuss(p.u, p.w); } p.t -= dt;
      if (p.hom) { let t = p.tgt; if (!t || !(this.lebt(t) || (t.koeder && t.t > 0))) t = p.tgt = p.L.id === 'schwarm' || p.w.R.hom ? this.naechster(p.u, 180) : null; const kd = this.koeder.find(k => k.t > 0 && (k.side === 'e') !== (p.side === 'e') && dist2(k, p) < 75); if (kd) t = kd; if (t && !(t.eff && (t.eff.dodge > 0 || t.eff.nebel > 0))) { p.d = VR.zu(p.d, VR.norm({ x: t.x + (t.vx || 0) * .3 - p.x, y: t.y + (t.vy || 0) * .3 - p.y, z: t.z + (t.vz || 0) * .3 - p.z }), p.hom * dt); p.vx = p.d.x * p.v; p.vy = p.d.y * p.v; p.vz = p.d.z * p.v; } }
      for (const z of this.zonen) if (z.art === 'schwere' && (z.side === 'e') !== (p.side === 'e')) { const q = VR.von(z, p), d = VR.len(q) || 1; if (d < z.r) { const k = 420 * (1 - d / z.r) * dt / d; this.stoss(p, q, k); if (d < 4) p.t = 0; } }
      const x0 = p.x, y0 = p.y, z0 = p.z, mx = p.vx * dt, my = p.vy * dt, mz = p.vz * dt, l = Math.hypot(mx, my, mz) || 1e-6, d = { x: mx / l, y: my / l, z: mz / l }; p.d = d; let aus = p.t <= 0, frueh = l + .001, was = null; const e = p.side === 'e', nah = (t, r) => { const k = U.clamp((t.x - x0) * d.x + (t.y - y0) * d.y + (t.z - z0) * d.z, 0, l); return Math.hypot(x0 + d.x * k - t.x, y0 + d.y * k - t.y, z0 + d.z * k - t.z) < r ? k : -1; };
      for (const f of this.felsen) { const k = nah(f, f.r * .97 + p.r * .3); if (k >= 0 && k < frueh) { frueh = Math.max(0, k - Math.min(k, f.r * .3)); was = f; aus = true; p.fels = 1; } }
      for (const q of this.zaeune) if (this.zaunAn(q)) { const k = this.zaunSchnitt(q, { x: x0, y: y0, z: z0 }, { x: x0 + mx, y: y0 + my, z: z0 + mz }); if (k !== null && k * l < frueh) { frueh = k * l; was = q; aus = true; p.fels = 2; } }
      for (const o of this.objekte) if (o.hp > 0 && o !== p.von && !(o.side && (o.side === 'e') === e)) { const k = nah(o, o.r + p.r); if (k >= 0 && k < frueh) { frueh = k; was = o; p.fels = 0; } } for (const o of this.koeder) if (o.t > 0 && (o.side === 'e') !== e) { const k = nah(o, 2.6 + p.r); if (k >= 0 && k < frueh) { frueh = k; was = o; p.fels = 0; } }
      /* Schüsse des Spielers treffen etwas großzügiger */
      for (const t of this.units) { if (!this.lebt(t) || (t.side === 'e') === e) continue; if (nah(t, t.L * .7 + p.r + 1) < 0) continue; const k = this.imSchiff({ x: x0, y: y0, z: z0 }, d, t, p.r + (t.sh > 0 ? .35 : 0) + (e ? 0 : .7)); if (k !== null && k <= l && k < frueh) { frueh = k; was = t; p.fels = 0; } }
      p.x = x0 + d.x * Math.min(l, frueh); p.y = y0 + d.y * Math.min(l, frueh); p.z = z0 + d.z * Math.min(l, frueh); p.weg += l;
      if (was) { aus = true; if (p.fels === 2) { this.fx('zaun', { x: p.x, y: p.y, z: p.z, p }); p.zu = 1; } else if (p.fels) { this.fx('fels', { x: p.x, y: p.y, z: p.z, d, p }); if (p.w.R.spl) { this.ky = p.y; this.knall(p.x, p.z, p.w.R.spl, p.dmg * .45, p.w, p.u); } this.felsTreffer(was, p.dmg, p.u); p.zu = 1; } else this.aufschlag(p, was); }
      if (p.w.type === 'plasma' || p.w.type === 'expl') for (const f of this.felder) if (f.t === 'gas' && !(f.glut > 0) && !(f.kalt > 0) && dist2(f, p) < f.r * .6) this.zuenden(f, p.u);
      if (!aus && (p.L.abfang || p.w.R.abfang)) for (const q of this.P) if (q.hp > 0 && q.t > 0 && (q.side === 'e') !== e && dist2(q, p) < 3.4) { q.hp -= p.dmg * 1.6; aus = true; if (q.hp <= 0) { q.t = 0; q.weg_ = 1; this.fx('abfang', { x: q.x, y: q.y, z: q.z }); } break; }
      if (aus) { if (p.t <= 0 && !p.zu) this.ende(p); p.t = 0; p.zu = 1; } if (this.over) break;
    }
    if (this.P.some(p => p.t <= 0)) this.P = this.P.filter(p => p.t > 0);
  }
  aufschlag(p, t) {
    const w = p.w, R = w.R, f = R.rakete && p.weg < (w.r[0] - 1) * EK.HU * RM.K * .6 ? .4 : 1; p.zu = 1; Bilanz.treffer(p.u, w); if (R.loch) { this.loch(p); return; } if (R.feld) this.feld(p);
    this.treffer(t, w, p.dmg * f, p.u, { x: p.x, y: p.y, z: p.z, d: p.d, L: p.L }); if (R.spl) { this.fx('knall', { x: p.x, y: p.y, z: p.z, r: R.spl, w }); this.ky = p.y; this.knall(p.x, p.z, R.spl, p.dmg * .45 * f, w, p.u, t); }
  }
  drohne3(d, dt) {
    const by = d.by, t = this.lebt(by.tgt) ? by.tgt : this.naechster(by, 170), g = this.time * 1.3 + d.i * Math.PI, m = t ? t : by, R = t ? 17 + (t.L || 6) : 12, z = { x: m.x + Math.cos(g) * R - d.x, y: m.y + Math.sin(g * 1.7) * 8 - (d.y || 0), z: m.z + Math.sin(g) * R - d.z }, l = VR.len(z) || 1, v = Math.min(62, l * 2.4), k = 1 - Math.exp(-dt * 3);
    d.vy = d.vy || 0; d.vx += (z.x / l * v - d.vx) * k; d.vy += (z.y / l * v - d.vy) * k; d.vz += (z.z / l * v - d.vz) * k; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.d = VR.norm(t ? VR.von(t, d) : { x: d.vx, y: d.vy, z: d.vz });
    if (t && d.ct <= 0 && dist2(t, d) < 60 && this.sicht(d, t)) { d.ct = .34; const q = VR.kippe(this.vorhalt(d, t, 170), U.rnd(-.02, .02), U.rnd(-.02, .02)); this.P.push({ x: d.x, y: d.y, z: d.z, d: q, v: 170, vx: q.x * 170, vy: q.y * 170, vz: q.z * 170, t: .45, weg: 0, w: d.w, u: by, side: d.side, dmg: d.w.dmg, hom: 0, tgt: null, r: .5, L: {}, hp: 0, seed: 0 }); this.fx('schuss', { u: d, w: d.w, x: d.x, y: d.y, z: d.z, d: q }); }
  }

  /* ---------- Bewegung ---------- */
  dash(u) {
    if (!this.lebt(u) || !u.move || u.dashT > 0 || u.eff.stasis > 0) return false; const k = u.wcap * .12, c = u.ctl; if (u.en < k) return false; const d = c.seit ? VR.plus(VR.neu(), u.s, Math.sign(c.seit)) : c.thr < 0 ? VR.plus(VR.neu(), u.f, -1) : u.f, v = u.vmax * (u.tc >= 1 ? 1.9 : 2.3);
    u.en -= k; u.dashT = u.dashM = u.tc >= 1 ? 2.4 : 1.6; u.eff.dash = .26; u.eff.dodge = Math.max(u.eff.dodge, .45); u.dv = VR.plus(VR.neu(), d, v); this.fx('dash', { u, d }); return true;
  }
  phase(u) { for (let d = 62; d > 6; d -= 4) { const p = VR.plus(u, u.f, d); if (this.rand(p) < this.AR - 5 && this.felsen.every(f => dist2(f, p) > f.r + u.r + 1)) { u.x = p.x; u.y = p.y; u.z = p.z; break; } } }
  bewege(u, dt) {
    const c = u.ctl, e = u.eff; if (u.fest) { const t = u.tgt; if (t && !u.H.turretAll) this.lage(u, VR.zu(u.f, VR.norm(VR.von(t, u)), dt * .8)); return; }
    const pip = [.78, .9, 1, 1.12, 1.24][u.pips.e], lahm = (e.stasis > 0 ? .3 : 1) * (e.lahm > 0 ? .6 : 1) * (u.sub.antrieb <= 0 ? .5 : 1) * (e.riss > 0 ? 1.25 : 1) * (e.truemmer ? .85 : 1), V = u.vmax * pip * lahm * (e.boost > 0 ? 1.75 : 1), ich = !u.ki.an, schwer = u.tc >= 1, D = u.dreh * (.7 + .3 * pip) * (e.stasis > 0 ? .35 : e.lahm > 0 ? .7 : 1) * (c.drift ? 1.35 : 1);
    /* Drehen: Gieren und Nicken im Schiffssystem, die Flügel richten sich langsam zum Horizont aus */
    let gw = c.yaw * D, nw = c.pitch * D; if (c.dirv) { const q = c.dirv, x = VR.dot(q, u.f), y = VR.dot(q, u.o), r = VR.dot(q, u.s), g = Math.atan2(Math.hypot(y, r), x), l = Math.hypot(y, r); if (l > 1e-5) { const v = Math.min(D, g * (ich ? 4.5 : 4)); gw = r / l * v; nw = y / l * v; } else { gw = x < 0 ? D : 0; nw = 0; } }
    /* sanft andrehen, zügig abfangen: sonst schwingt der Bug über das Ziel hinaus */
    const an = ich ? schwer ? 5.5 : 8 : 4.5, dreh = (ist, soll) => ist + (soll - ist) * (1 - Math.exp(-dt * (ich && (soll * ist < 0 || Math.abs(soll) < Math.abs(ist)) ? an * 2.2 : an))); u.av = dreh(u.av, gw); u.pv = dreh(u.pv, nw);
    let f = VR.norm({ x: u.f.x + (u.s.x * u.av + u.o.x * u.pv) * dt, y: u.f.y + (u.s.y * u.av + u.o.y * u.pv) * dt, z: u.f.z + (u.s.z * u.av + u.o.z * u.pv) * dt }); const hor = 1 - f.y * f.y, roll = Math.atan2(u.s.y, u.o.y) * Math.min(1, hor * 1.5) * .9 * dt; let o = { x: u.o.x + u.s.x * roll, y: u.o.y + u.s.y * roll, z: u.o.z + u.s.z * roll }; o = VR.norm(VR.plus(o, f, -VR.dot(o, f))); u.f = f; u.o = o; u.s = VR.kreuz(f, o); u.a = Math.atan2(f.z, f.x);
    /* Fahrt: folgt dem Bug mit etwas Nachlauf; beim Treiben bleibt der Kurs erhalten */
    const thr = u.thr = e.boost > 0 ? 1 : c.thr; u.kraft = c.drift ? V * .5 : V * (schwer ? 1.5 : 2.4) * (ich ? 1.4 : .8) * .25; if (e.dash > 0) { u.vx = u.dv.x; u.vy = u.dv.y; u.vz = u.dv.z; }
    else if (c.drift) { this.stoss(u, f, thr * V * .5 * dt); const s = Math.hypot(u.vx, u.vy, u.vz), m = V * 1.3; if (s > m) { const q = 1 - Math.min(1, (s - m) * 2 * dt / s); u.vx *= q; u.vy *= q; u.vz *= q; } }
    else { const g = (thr < 0 ? thr * .6 : thr) * V, h = c.seit * V * .55, q = 1 - Math.exp(-dt * (schwer ? 1.5 : 2.4) * (ich ? 1.4 : .8) * (e.zug > 0 ? .25 : 1)); u.vx += (f.x * g + u.s.x * h - u.vx) * q; u.vy += (f.y * g + u.s.y * h - u.vy) * q; u.vz += (f.z * g + u.s.z * h - u.vz) * q; }
    u.x += u.vx * dt; u.y += u.vy * dt; u.z += u.vz * dt; const R = this.rand(u), lim = this.AR - u.r; if (R > lim) { const n = VR.norm({ x: u.x, y: u.y * RM.FLACH, z: u.z }), vn = u.vx * n.x + u.vy * n.y + u.vz * n.z, zu = Math.min(1, dt * 4); if (vn > 0) this.stoss(u, n, -vn * Math.min(1, dt * 5)); u.x -= u.x / R * (R - lim) * zu; u.y -= u.y / R * (R - lim) * zu; u.z -= u.z / R * (R - lim) * zu; }
    for (const L of [this.felsen, this.objekte]) for (const q of L) { if (q.obj && q.hp <= 0) continue; const dx = u.x - q.x, m = q.r + u.r * .8; if (dx > m || dx < -m) continue; const dy = u.y - q.y, dz = u.z - q.z, d = Math.hypot(dx, dy, dz) || .01; if (d < m) { const n = { x: dx / d, y: dy / d, z: dz / d }, vn = u.vx * n.x + u.vy * n.y + u.vz * n.z; u.x = q.x + n.x * m; u.y = q.y + n.y * m; u.z = q.z + n.z * m; if (vn < 0) { this.stoss(u, n, -vn * 1.35); if (vn < -11 && u.hc <= 0) { u.hc = 1; this.ramm(u, -vn * .32, q); if (q.obj) this.objTreffer(q, q.hpMax * .5, u); } } } }
  }
  sog(u, z, x, y, w) { const f = u.f, s = u.s, g = u.thr < 0 ? u.thr * .6 : u.thr, h = u.ctl.seit * .55, weg = -(f.x * x + f.y * y + f.z * w) * g - (s.x * x + s.y * y + s.z * w) * h; return this.sogRest(u, z, weg); }
  /* Ausgang: durch das Tor am Ende der x-Achse */
  amZiel(u) { return u.x > this.AR * .8; }
  abstand() { const L = this.units; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!this.lebt(a) || !this.lebt(b)) continue; const q = VR.von(b, a), d = VR.len(q) || .01, m = (a.r + b.r) * .9; if (d >= m) continue; const ma = a.fest ? 1e6 : a.L * a.L, mb = b.fest ? 1e6 : b.L * b.L, A = mb / (ma + mb), B = 1 - A, n = { x: q.x / d, y: q.y / d, z: q.z / d }, w = m - d, rel = (b.vx - a.vx) * n.x + (b.vy - a.vy) * n.y + (b.vz - a.vz) * n.z; a.x -= n.x * w * A; a.y -= n.y * w * A; a.z -= n.z * w * A; b.x += n.x * w * B; b.y += n.y * w * B; b.z += n.z * w * B; if (rel < 0) { this.stoss(a, n, rel * 1.2 * A); this.stoss(b, n, -rel * 1.2 * B); if (rel < -14 && a.hc <= 0 && b.hc <= 0) { a.hc = b.hc = 1; this.ramm(a, -rel * Math.min(1.6, mb / ma) * .28, b); this.ramm(b, -rel * Math.min(1.6, ma / mb) * .28, a); } } } }

  /* ---------- KI ---------- */
  /* Gebiete, die die KI umfliegt: Strudel und brennendes Gas */
  gefahr() { return this.strudel.map(s => ({ x: s.x, y: s.y, z: s.z, r: s.r * .8 })).concat(this.felder.filter(f => f.glut > 0).map(f => ({ x: f.x, y: f.y, z: f.z, r: f.r * .8 }))); }
  denk(u) {
    const K = u.ki, t0 = this.time, F = this.foes(u), c = u.ctl; c.punkt = null; c.yaw = c.pitch = c.seit = 0; c.drift = false; if (!F.length) { u.tgt = null; c.thr = .3; c.dirv = null; return; }
    const chef = this.ich && u !== this.ich && u.side === 'p' ? this.ich : null, bf = chef ? this.befehl : 'frei'; this.kiZiel(u, F, chef, bf);
    const t = u.tgt, d = dist2(u, t), W = u.weapons.filter(w => w.ammoLeft > 0 && w.grp >= 0); if (!K.R) K.R = W.length ? W.reduce((a, w) => a + w.rw * w.dmg * w.shots, 0) / W.reduce((a, w) => a + w.dmg * w.shots, 0) : 55;
    const gross = u.move <= 4 || u.rad, zu = VR.norm(VR.von(t, u)), lead = this.vorhalt(u, t, W[0] && W[0].R.v || 0), R = K.R * (bf === 'halt' ? .9 : .6), quer = () => { const q = VR.zufall(); q.y *= .6; return VR.norm(VR.plus(q, zu, -VR.dot(q, zu))); };
    u.pips = u.sh > 0 && u.sh < u.shMax * .35 ? { w: 2, s: 3, e: 1 } : d > K.R * 1.3 ? { w: 1, s: 1, e: 4 } : { w: 3, s: 1, e: 2 };
    let g = lead; c.thr = 1; if (u.vip) { const n = this.naechster(u); g = VR.norm(VR.plus(VR.von(u, n), VR.quer(zu), 20 * K.seite)); c.thr = .7; }
    else if (this.obj.type === 'escape' && u.side === 'p') g = VR.norm(VR.von({ x: this.AR, y: 0, z: u.z * .3 }, u)); else if (bf === 'schutz' && dist2(u, chef) > 48) g = VR.norm(VR.von(chef, u)); else if (K.brk > t0) g = K.bv;
    else if (!gross) {
      c.thr = d > R ? 1 : .55; if (d < 13 + u.r + (t.r || 1)) { K.brk = t0 + U.rnd(1.1, 1.9) + (u.sh <= 0 ? .8 : 0); K.bv = VR.norm(VR.plus(quer(), zu, U.rnd(-.3, .7))); g = K.bv; }
      else if (d < R * 1.3 && U.chance(.025)) { K.brk = t0 + U.rnd(.6, 1.2); K.bv = VR.norm(VR.plus(quer(), zu, U.rnd(.4, 1.2))); }
    } else { const starr = W.some(w => w.arc === 1) || !W.some(w => w.arc === 3); if (!K.sv || t0 > K.st) { K.st = t0 + 6; K.sv = quer(); } if (d < R) { g = starr ? lead : VR.norm(VR.plus(K.sv, zu, d < R * .5 ? -.5 : .25)); c.thr = starr ? d < R * .5 ? -.7 : .15 : .5; } }
    if (u.move) {
      /* im Sog eines Strudels: vom Kern weg, notfalls mit Ausweichschub */
      const sg = this.strudel.find(s => dist2(s, u) < s.r * .75); if (sg) { const n = VR.norm(VR.von(u, sg)); g = VR.norm(VR.plus(n, g, .25)); c.thr = 1; if (dist2(sg, u) < sg.r * .5 && VR.dot(u.f, n) > .6 && u.dashT <= 0) this.dash(u); }
      /* Felsen, Gelände und Rand meiden */
      const s = Math.hypot(u.vx, u.vy, u.vz), k = 12 + u.r + s * 1.3; let nah = null, nk = 1e9; for (const L of [this.felsen, this.objekte, this.gefahr()]) for (const f of L) { if (f === t || (f.obj && f.hp <= 0)) continue; const q = VR.von(f, u), w = VR.dot(q, g); if (w < -f.r * .3 || w > k + f.r) continue; const h = Math.sqrt(Math.max(0, VR.dot(q, q) - w * w)); if (h < f.r + u.r * 1.5 + 1 && w - f.r < nk) { nk = w - f.r; nah = [q, w, h, f]; } }
      if (nah) { const [q, w, h, f] = nah, p = h > .3 ? VR.norm(VR.plus(q, g, -w)) : VR.quer(g), st = U.clamp((f.r + u.r * 1.5 + 3 - h) / Math.max(4, w - f.r * .4), .3, 2.4); g = VR.norm(VR.plus(g, p, -st)); if (c.thr < 0) c.thr = .4; }
      /* Energiezäune über den näheren Rand umfliegen */
      const zn = this.zaunZw(u, VR.plus(u, g, k + 14)); if (zn && t !== zn.a && t !== zn.b) { const h = VR.dot(VR.von(u, zn.m), zn.o); g = VR.norm(VR.plus(g, zn.o, h < 0 ? -1.5 : 1.5)); }
      if (this.rand(VR.plus(u, g, 28)) > this.AR - 8) { g = VR.norm(VR.plus(VR.norm({ x: -u.x, y: -u.y * 1.5, z: -u.z }), quer(), .35)); K.brk = 0; }
      if (!gross && K.brk < t0) for (const p of this.P) if (p.w.R.spl > 5 && (p.side === 'e') !== (u.side === 'e') && dist2(p, u) < 42 && U.chance(.3)) { K.brk = t0 + .8; K.bv = VR.norm(VR.plus(VR.quer(p.d), u.f, .4)); break; }
    }
    c.dirv = g; this.kiModule(u, d);
  }
}
Raum.prototype.SOG = .7; Raum.prototype.RK = RM.K; Raum.prototype.AR = RM.AR;
