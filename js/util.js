'use strict';
/* EventEternity – Hilfsfunktionen: Zufall, DOM, Formatierung, Hexfeld-Mathematik */

const U = {
  clamp: (v, a, b) => v < a ? a : v > b ? b : v,
  lerp: (a, b, t) => a + (b - a) * t,
  smooth: t => t * t * (3 - 2 * t),
  rnd: (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a),
  int: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  chance: p => Math.random() < p,
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  weighted(list, w) { let s = 0; for (const e of list) s += w(e); let r = Math.random() * s; for (const e of list) { r -= w(e); if (r <= 0) return e; } return list[list.length - 1]; },
  hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) { let a = typeof seed === 'string' ? U.hash(seed) : seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  fmt: n => Math.round(n).toLocaleString(I18N.loc),
  cr: n => Math.round(n).toLocaleString(I18N.loc) + ' Cr',
  sign: n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n)),
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  uid: (() => { let n = 0; return (p = 'u') => p + (Date.now() % 1e8).toString(36) + (n++).toString(36) + Math.floor(Math.random() * 1296).toString(36); })(),
  wait: ms => new Promise(r => setTimeout(r, ms)),
  $: (s, el = document) => el.querySelector(s),
  $$: (s, el = document) => Array.from(el.querySelectorAll(s)),
  plural: (n, one, many) => `${U.fmt(n)} ${n === 1 ? one : many}`,
};

/* Axiales Hexfeld (flache Spitze oben). Richtungen 0..5 im Uhrzeigersinn, Richtung 0 = +x */
const HEX = {
  dirs: [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]],
  key: (q, r) => q + ',' + r,
  dist: (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2,
  step: (h, d) => ({ q: h.q + HEX.dirs[d][0], r: h.r + HEX.dirs[d][1] }),
  /* Weltposition; Hexgröße 1. Winkel der Richtung d = d*60° in der x/z-Ebene */
  pos: (q, r, s = 1) => ({ x: s * Math.sqrt(3) * (q + r / 2), z: s * 1.5 * r }),
  fromPos(x, z, s = 1) {
    const r = z / (1.5 * s), q = x / (Math.sqrt(3) * s) - r / 2;
    return HEX.round(q, r);
  },
  round(q, r) {
    let y = -q - r, rq = Math.round(q), rr = Math.round(r), ry = Math.round(y);
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), dy = Math.abs(ry - y);
    if (dq > dr && dq > dy) rq = -rr - ry; else if (dr > dy) rr = -rq - ry;
    return { q: rq + 0, r: rr + 0 };
  },
  angle(a, b) { const p = HEX.pos(b.q - a.q, b.r - a.r); return Math.atan2(p.z, p.x); },
  /* Winkelabstand (Grad) zwischen Blickrichtung f von a und Ziel b */
  off(a, f, b) { let d = HEX.angle(a, b) - f * Math.PI / 3; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) * 180 / Math.PI; },
  line(a, b) {
    const n = HEX.dist(a, b), out = [];
    for (let i = 1; i < n; i++) { const t = i / n; out.push(HEX.round(a.q + (b.q - a.q) * t + 1e-6, a.r + (b.r - a.r) * t + 2e-6)); }
    return out;
  },
  disk(R) { const o = []; for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) o.push({ q, r }); return o; },
};
