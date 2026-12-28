'use strict';
/* EventEternity – Prozedurale 3D-Modelle. Vorwärts ist +z im Baukasten, nach build() +x. */

const Tex = {
  cache: {},
  canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; },
  make(name, w, h, fn, srgb) { if (this.cache[name]) return this.cache[name]; const t = new THREE.CanvasTexture(this.canvas(w, h, fn)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; return this.cache[name] = t; },
  split(r, x, y, w, h, min, cb) { if ((w < min * 2 && h < min * 2) || (r() < .12 && w < min * 5 && h < min * 5)) return cb(x, y, w, h); if (w > h) { const s = Math.round(w * (.3 + r() * .4)); this.split(r, x, y, s, h, min, cb); this.split(r, x + s, y, w - s, h, min, cb); } else { const s = Math.round(h * (.3 + r() * .4)); this.split(r, x, y, w, s, min, cb); this.split(r, x, y + s, w, h - s, min, cb); } },
  panel() {
    return this.make('panel', 1024, 1024, (g, W, H) => {
      const r = U.rng(77); g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, W, H);
      this.split(r, 0, 0, W, H, 46, (x, y, w, h) => {
        const v = 188 + r() * 42 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, w, h);
        g.strokeStyle = 'rgba(20,20,24,.5)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 1, h - 1);
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.strokeRect(x + 3.5, y + 3.5, w - 6, h - 6);
        if (r() < .3) { const n = 3 + r() * 5 | 0; g.fillStyle = 'rgba(25,25,30,.34)'; for (let i = 0; i < n; i++) g.fillRect(x + w * .2, y + h * .2 + i * h * .6 / n, w * .6, Math.max(1, h * .25 / n)); }
        else if (r() < .35) { g.fillStyle = 'rgba(40,40,46,.3)'; g.fillRect(x + w * .3, y + h * .3, w * .25, h * .3); }
        g.fillStyle = 'rgba(30,30,34,.5)'; for (const [a, b] of [[7, 7], [w - 8, 7], [7, h - 8], [w - 8, h - 8]]) g.fillRect(x + a, y + b, 2, 2);
      });
      for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, l = 20 + r() * 120; const gr = g.createLinearGradient(x, y, x, y + l); gr.addColorStop(0, `rgba(30,24,18,${.05 + r() * .16})`); gr.addColorStop(1, 'rgba(30,24,18,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + r() * 9, l); }
    });
  },
  windows() {
    return this.make('windows', 512, 512, (g, W, H) => {
      const r = U.rng(5); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      for (let y = 8; y < H; y += 16) { if (r() < .35) continue; let on = r() < .5; for (let x = 4; x < W; x += 7) { if (r() < .12) on = !on; if (on && r() < .75) { const c = r(); g.fillStyle = c < .7 ? `rgba(255,${200 + r() * 40 | 0},140,${.35 + r() * .65})` : `rgba(170,215,255,${.3 + r() * .6})`; g.fillRect(x, y, 3, 4); } } }
    }, true);
  },
  veins() {
    return this.make('veins', 512, 512, (g, W, H) => {
      const r = U.rng(9); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
      const br = (x, y, a, w, n) => { for (let i = 0; i < n; i++) { const nx = x + Math.cos(a) * 11, ny = y + Math.sin(a) * 11; g.strokeStyle = `rgba(160,255,240,${.25 + w * .16})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (r() - .5) * .8; if (r() < .12 && w > .8) br(x, y, a + (r() < .5 ? 1 : -1), w * .6, n * .6 | 0); } };
      for (let i = 0; i < 20; i++) br(r() * W, r() * H, r() * 6.3, 1 + r() * 2.4, 26);
    }, true);
  },
  glow() { return this.make('glow', 128, 128, (g, W) => { const q = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,255,255,.55)'); q.addColorStop(.45, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); }); },
  rock() { return this.make('rock', 512, 512, (g, W, H) => { const r = U.rng(3); g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = 60 + r() * 150 | 0; g.fillStyle = `rgba(${v},${v},${v},.16)`; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 26 * r(), 0, 7); g.fill(); } for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, q = 6 + r() * 22; g.fillStyle = 'rgba(20,20,20,.35)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.strokeStyle = 'rgba(230,230,230,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, q, .5, 3); g.stroke(); } }); },
};

const PROF = {
  hex: [[-1, 0], [-.55, 1], [.55, 1], [1, 0], [.55, -1], [-.55, -1]], dia: [[-1, 0], [0, 1], [1, 0], [0, -1]],
  oct: [[-1, -.4], [-1, .4], [-.55, 1], [.55, 1], [1, .4], [1, -.4], [.55, -1], [-.55, -1]], box: [[-1, -.85], [-1, .85], [-.9, 1], [.9, 1], [1, .85], [1, -.85], [.9, -1], [-.9, -1]],
  wedge: [[-1, -.35], [-.45, 1], [.45, 1], [1, -.35], [.7, -1], [-.7, -1]], round: Array.from({ length: 16 }, (_, i) => [-Math.cos(i / 8 * Math.PI), Math.sin(i / 8 * Math.PI)]),
};

/* Werkstoffe, deren Flächen Feindetails bekommen */
const REC1 = /^(hull[2-5]?|acc|gold)$/, REC = /^(hull[2-5]?|acc|lit|ith|gold)$/, REC2 = /^(hull[2-5]?|acc|ith|metal|gold)$/;

class Kit {
  constructor(seed = 1) { this.r = U.rng(seed); this.parts = {}; this.mounts = []; this.engines = []; this.lights = []; this.subs = []; if (Kit.rec) { this.rec = []; this.frames = []; this.wings = []; } }
  /* große Flächen für die Feindetails merken: q = [a,b,c,d], c = Körpermitte */
  note(mat, L, p, rot, mir, sym, x = {}) {
    if (this.map) mat = this.map[mat] || mat;
    const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)), v = new THREE.Vector3(), X = this.X, W = X ? X.clone().multiply(M) : M, T = a => v.set(...a).applyMatrix4(W).toArray(), T2 = a => { v.set(...a).applyMatrix4(M); v.x = -v.x; return v.applyMatrix4(X).toArray(); };
    for (const F of X && mir ? [T, T2] : [T]) for (const q of L) this.rec.push({ m: mat, q: q.q.map(F), c: F(q.c), a: q.a || 0, mir: X ? false : mir, sym: !X && sym && !p[0] && !rot[1] && !rot[2], wing: q.wing, dens: { hull2: .8, acc: .7, lit: .34 }[mat] || 1, ...x }); return T;
  }
  add(mat, geo, p = [0, 0, 0], rot = [0, 0, 0], mir = false, smooth = false) {
    if (this.map) mat = this.map[mat] || mat;
    const one = m => {
      let g = geo.index ? geo.toNonIndexed() : geo.clone();
      const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
      if (m) M.premultiply(new THREE.Matrix4().makeScale(-1, 1, 1));
      g.applyMatrix4(M); if (this.X) g.applyMatrix4(this.X); const a = g.attributes.position.array, n = g.attributes.normal ? g.attributes.normal.array : null;
      let vol = 0; for (let i = 0; i < a.length; i += 9) vol += a[i] * (a[i + 4] * a[i + 8] - a[i + 5] * a[i + 7]) - a[i + 1] * (a[i + 3] * a[i + 8] - a[i + 5] * a[i + 6]) + a[i + 2] * (a[i + 3] * a[i + 7] - a[i + 4] * a[i + 6]);
      if (geo.userData.raw ? m : vol < 0) for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { let t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; if (n) { t = n[i + 3 + k]; n[i + 3 + k] = n[i + 6 + k]; n[i + 6 + k] = t; } }
      if (!smooth || !n) g.computeVertexNormals();
      (this.parts[mat] = this.parts[mat] || []).push(g);
    };
    one(false); if (mir) one(true); return this;
  }
  box(mat, w, h, l, p, rot, mir) {
    if (this.rec && REC1.test(mat) && Math.min(w, h, l) > .08) { const x = w / 2, y = h / 2, z = l / 2, c = [0, 0, 0], L = []; for (const s of [1, -1]) L.push({ c, q: [[x * s, -y, -z], [x * s, y, -z], [x * s, y, z], [x * s, -y, z]] }, { c, q: [[-x, y * s, -z], [x, y * s, -z], [x, y * s, z], [-x, y * s, z]] }, { c, q: [[-x, -y, z * s], [x, -y, z * s], [x, y, z * s], [-x, y, z * s]] }); this.note(mat, L, p || c, rot || c, mir, true); }
    return this.add(mat, new THREE.BoxGeometry(w, h, l), p, rot, mir);
  }
  cyl(mat, r1, r2, len, p, rot = [0, 0, 0], mir, seg = 16) { const g = new THREE.CylinderGeometry(r1, r2, len, seg); g.rotateX(Math.PI / 2); return this.add(mat, g, p, rot, mir, seg > 8); }
  vcyl(mat, r1, r2, len, p, mir, seg = 16) { return this.add(mat, new THREE.CylinderGeometry(r1, r2, len, seg), p, [0, 0, 0], mir, seg > 8); }
  sph(mat, r, p, sc = [1, 1, 1], mir, seg = 16) { const g = new THREE.SphereGeometry(r, seg, Math.max(8, seg * .7 | 0)); g.scale(...sc); return this.add(mat, g, p, [0, 0, 0], mir, true); }
  torus(mat, R, r, p, rot, seg = 40, arc = Math.PI * 2, tub = 8) { return this.add(mat, new THREE.TorusGeometry(R, r, tub, seg, arc), p, rot, false, tub > 6); }
  ico(mat, r, p, sc = [1, 1, 1], rot, mir, det = 0) { const g = new THREE.IcosahedronGeometry(r, det); g.scale(...sc); return this.add(mat, g, p, rot, mir); }
  loft(mat, prof, secs, p, rot, mir) {
    const P = PROF[prof], n = P.length, v = [], pt = (s, i) => { const [z, w, h, y = 0, x = 0] = s, q = P[i % n]; return [x + q[0] * w, y + q[1] * h, z]; };
    const D = this.rec && REC.test(mat), Lq = [], rund = prof === 'round';
    for (let k = 0; k < secs.length - 1; k++) for (let i = 0; i < n; i++) {
      const a = pt(secs[k], i), b = pt(secs[k], i + 1), c = pt(secs[k + 1], i + 1), d = pt(secs[k + 1], i); if (!D || rund) { v.push(...a, ...b, ...c, ...a, ...c, ...d); if (!D) continue; }
      const w = Math.max(V3.len(V3.sub(a, b)), V3.len(V3.sub(c, d))), l = V3.len(V3.sub(a, d)), S0 = secs[k], S1 = secs[k + 1]; if (!rund || i % 2 === 0) Lq.push({ a: w * l, c: [((S0[4] || 0) + (S1[4] || 0)) / 2, ((S0[3] || 0) + (S1[3] || 0)) / 2, (S0[0] + S1[0]) / 2], q: rund ? [a, pt(S0, i + 2), pt(S1, i + 2), d] : [a, b, c, d] }); if (rund) continue;
      const nu = U.clamp(Math.ceil(w / .2), 1, 8), nv = U.clamp(Math.ceil(l / .2), 1, 16), P = (x, y) => [0, 1, 2].map(j => (a[j] * (1 - x) + b[j] * x) * (1 - y) + (d[j] * (1 - x) + c[j] * x) * y); for (let x = 0; x < nu; x++) for (let y = 0; y < nv; y++) { const e = P(x / nu, y / nv), f = P((x + 1) / nu, y / nv), g = P((x + 1) / nu, (y + 1) / nv), h = P(x / nu, (y + 1) / nv); v.push(...e, ...f, ...g, ...e, ...g, ...h); }
    }
    if (Lq.length) this.note(mat, Lq, p || [0, 0, 0], rot || [0, 0, 0], mir, true); if (this.rec && mat === 'glass' && n < 12) { const T = this.note(mat, [], p || [0, 0, 0], rot || [0, 0, 0]); this.frames.push({ mir: this.X ? false : mir, y: secs.map(s => T([0, s[3] || 0, s[0]])[1]), s: secs.map(s => P.map((_, i) => T(pt(s, i)))) }); }
    const cap = (s, fl) => { const c = [s[4] || 0, s[3] || 0, s[0]]; for (let i = 0; i < n; i++) { const a = pt(s, i), b = pt(s, i + 1); fl ? v.push(...c, ...b, ...a) : v.push(...c, ...a, ...b); } };
    cap(secs[0], true); cap(secs[secs.length - 1], false);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); if (rund) Kit.auto(g); return this.add(mat, g, p, rot, mir, rund);
  }
  /* Flügel: Wurzel [x,y,z] mit Tiefe rl, Spitze [x,y,z] mit Tiefe tl, Dicken th/tt */
  wing(mat, a, rl, b, tl, th, tt = th * .4, mir = true) {
    const q = (c, l, t) => [[c[0], c[1], c[2] + l / 2], [c[0], c[1] + t / 2, c[2]], [c[0], c[1], c[2] - l / 2], [c[0], c[1] - t / 2, c[2]]], A = q(a, rl, th), B = q(b, tl, tt), v = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; v.push(...A[i], ...A[j], ...B[j], ...A[i], ...B[j], ...B[i]); }
    if (this.rec && REC2.test(mat)) { const ce = [0, 1, 2].map(i => (a[i] + b[i]) / 2); if (mat !== 'metal') this.note(mat, [0, 1, 2, 3].map(i => ({ c: ce, wing: i, a: rl * V3.len(V3.sub(a, b)), q: [A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]] })), [0, 0, 0], [0, 0, 0], mir, false); { const t = q => q.map(z => this.tp(z)); this.wings.push({ e: [t(A), t(B)], m: mat, t: th, mir: this.X ? false : mir }); if (this.X && mir) { const n = q => q.map(z => this.tp([-z[0], z[1], z[2]])); this.wings.push({ e: [n(A), n(B)], m: mat, t: th, mir: false }); } } }
    v.push(...A[0], ...A[2], ...A[1], ...A[0], ...A[3], ...A[2], ...B[0], ...B[1], ...B[2], ...B[0], ...B[2], ...B[3]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return this.add(mat, g, [0, 0, 0], [0, 0, 0], mir);
  }
  engine(p, r, len = r * 1.6, mir = false) {
    for (const s of mir ? [1, -1] : [1]) {
      const [x, y, z] = [p[0] * s, p[1], p[2]], e = z - len / 2, L = (m, pr, seg = 28) => { const g = new THREE.LatheGeometry(pr.map(q => new THREE.Vector2(q[0] * r, q[1])), seg); g.rotateX(Math.PI / 2); const G = g.toNonIndexed(); this.add(m, Kit.auto(G, .8), [x, y, e], [0, 0, 0], false, true); };
      L('dark', [[.001, len], [.8, len], [.86, len * .72], [.98, len * .3], [1, .02 * r], [.95, 0], [.86, .03 * r], [.74, len * .34], [.60, len * .42], [.001, len * .42]]); L('hull2', [[.82, len * .92], [1.06, len * .88], [1.12, len * .80], [1.12, len * .64], [1.04, len * .58], [.82, len * .55]]); L('metal', [[.9, len * .42], [1.03, len * .40], [1.06, len * .35], [1.03, len * .30], [.9, len * .28]]);
      this.cyl('jet', r * .6, r * .6, .012, [x, y, e + len * .40], undefined, false, 20); this.cyl('metal', r * .06, r * .24, len * .2, [x, y, e + len * .33], undefined, false, 12); this.torus('dark', r * .40, r * .035, [x, y, e + len * .37], [0, 0, 0], 20, Math.PI * 2, 5);
      const n = r > .2 ? 16 : 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); this.box(i % 2 ? 'metal' : 'hull2', r * 5.1 / n, r * .055, len * .26, [x + c * r * 1.005, y + d * r * 1.005, e + len * .13], [0, 0, a + Math.PI / 2]); if (i % 4 === 1) this.cyl('metal', r * .05, r * .05, len * .5, [x + c * r * 1.13, y + d * r * 1.13, e + len * .56], undefined, false, 6); if (i % 2 === 0) this.box('dark', r * .1, r * .1, len * .06, [x + c * r * 1.12, y + d * r * 1.12, e + len * .72], [0, 0, a]); }
      this.engines.push([...this.tp([x, y, e]), r * (this.X ? this.X.getMaxScaleOnAxis() : 1)]);
    }
    return this;
  }
  mount(size, p, mir) { this.mounts.push({ size, p: this.tp(p) }); if (mir) this.mounts.push({ size, p: this.tp([-p[0], p[1], p[2]]) }); return this; }
  light(p, c, mir) { this.lights.push([this.tp(p), c]); if (mir) this.lights.push([this.tp([-p[0], p[1], p[2]]), c]); return this; }
  greeb(n, area, y, sc = .1, mat = 'hull2') {
    const [x0, x1, z0, z1] = area, q = this.rec; this.rec = null;
    for (let i = 0; i < n; i++) {
      const x = U.lerp(x0, x1, this.r()), z = U.lerp(z0, z1, this.r()), h = sc * (.3 + this.r()), w = sc * (.4 + this.r() * 1.4), l = sc * (.5 + this.r() * 2), m = this.r() < .8 ? mat : 'dark', k = this.r(); if (!q || k < .34) this.box(m, w, h, l, [x, y + h / 3, z]);
      if (!q) continue; const t = y + h * .83; if (k < .16) { this.box('metal', w * .5, h * .3, l * .5, [x, t, z]); this.box('dark', w * .2, h * .5, l * .2, [x + w * .2, t, z - l * .2]); } else if (k < .34) for (let j = 0; j < 4; j++) this.box('dark', w * .8, h * .2, l * .09, [x, t, z + (j - 1.5) * l * .2]);
      else if (k < .5) { this.cyl(m, h * .4, h * .4, l, [x, y + h * .35, z], undefined, false, 10); for (const s of [-.3, .3]) this.cyl('metal', h * .45, h * .45, l * .06, [x, y + h * .35, z + s * l], undefined, false, 10); } else if (k < .62) { this.sph(m, h * .55, [x, y + h * .1, z], [1, .8, 1], false, 10); this.vcyl('metal', h * .08, h * .08, h * .9, [x, y + h * .5, z], false, 6); } else if (k < .78) { this.box('dark', w, h * .4, l, [x, y + h * .1, z]); for (let j = 0; j < 3; j++) this.cyl('metal', h * .11, h * .11, l * 1.1, [x + (j - 1) * w * .28, y + h * .36, z], undefined, false, 6); }
      else if (k < .9) { this.vcyl('hull2', h * .5, h * .6, h * .35, [x, y + h * .1, z], false, 10); this.vcyl('dark', h * .36, h * .36, h * .1, [x, y + h * .32, z], false, 10); } else { this.vcyl('metal', h * .05, h * .09, h * 3.2, [x, y + h * 1.3, z], false, 6); this.box('hull2', h * .5, h * .4, h * .5, [x, y + h * .1, z]); }
    }
    this.rec = q; return this;
  }
  /* Baugruppen: Lufteinlass, Flakturm, Sensorschüssel, Abschirmgitter */
  intake(p, w, h, l, mir = true) {
    const q = this.rec, [x, y, z] = p, t = Math.min(w, h) * .16; this.rec = null; for (const s of [1, -1]) { this.box('hull2', w, t, l, [x, y + s * (h - t) / 2, z], [0, 0, 0], mir); this.box('hull2', t, h, l, [x + s * (w - t) / 2, y, z], [0, 0, 0], mir); } this.box('dark', w * .9, h * .9, l * .62, [x, y, z - l * .16], [0, 0, 0], mir);
    for (let i = -1; i < 2; i++) this.box('metal', t * .4, h * .8, l * .3, [x + i * w * .22, y, z + l * .28], [0, .12, 0], mir); this.box('acc', w * 1.04, t * .7, l * .08, [x, y + h / 2, z + l * .44], [0, 0, 0], mir); this.loft('hull', 'box', [[-l * .55, w * .3, h * .22], [0, w * .5, h * .47]], [x, y, z - l * .5], [0, 0, 0], mir); this.rec = q; return this;
  }
  flak(p, r, mir) { const [x, y, z] = p, q = this.rec, s = y < 0 ? -1 : 1; this.rec = null; this.vcyl('dark', r * 1.15, r * 1.25, r * .3, [x, y, z], mir, 12); this.sph('hull2', r * .85, [x, y + s * r * .3, z], [1, .8, 1], mir, 12); for (const d of [-.3, .3]) { this.cyl('metal', r * .13, r * .16, r * 2.2, [x + d * r, y + s * r * .55, z + r * 1.2], [-s * .12, 0, 0], mir, 6); this.cyl('dark', r * .2, r * .2, r * .4, [x + d * r, y + s * r * .67, z + r * 2.1], [-s * .12, 0, 0], mir, 6); } this.rec = q; return this; }
  dish(p, r, mir) { const [x, y, z] = p, q = this.rec; this.rec = null; this.vcyl('hull2', r * .2, r * .34, r * .7, [x, y + r * .3, z], mir, 8); const g = new THREE.SphereGeometry(r, 18, 6, 0, Math.PI * 2, 0, 1.0); g.translate(0, -r, 0); const i = g.toNonIndexed(), a = i.attributes.position.array.slice(), b = a.slice(); for (let k = 0; k < b.length; k += 9) for (let j = 0; j < 3; j++) { const t = b[k + 3 + j]; b[k + 3 + j] = b[k + 6 + j]; b[k + 6 + j] = t; } const o = new Float32Array(a.length * 2); o.set(a); for (let k = 1; k < b.length; k += 3) b[k] -= r * .03; o.set(b, a.length); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(o, 3)); this.add('hull', G, [x, y + r * .62, z], [Math.PI - .7, 0, 0], mir); this.vcyl('metal', r * .03, r * .03, r * .8, [x, y + r * 1.0, z + r * .3], mir, 5); this.sph('dark', r * .1, [x, y + r * 1.4, z + r * .3], [1, 1, 1], mir, 8); this.rec = q; return this; }
  /* Kanten nur bei flachen Winkeln glätten */
  static auto(g, lim = .72) {
    g.deleteAttribute('normal'); g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array, N = p.length / 3, H = new Map(); for (let i = 0; i < N; i++) { const k = Math.round(p[i * 3] * 2e4) + '_' + Math.round(p[i * 3 + 1] * 2e4) + '_' + Math.round(p[i * 3 + 2] * 2e4); const l = H.get(k); l ? l.push(i) : H.set(k, [i]); } const o = new Float32Array(n.length);
    for (const l of H.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (n[i * 3] * n[j * 3] + n[i * 3 + 1] * n[j * 3 + 1] + n[i * 3 + 2] * n[j * 3 + 2] > lim) { x += n[j * 3]; y += n[j * 3 + 1]; z += n[j * 3 + 2]; } const q = Math.hypot(x, y, z) || 1; o[i * 3] = x / q; o[i * 3 + 1] = y / q; o[i * 3 + 2] = z / q; } g.setAttribute('normal', new THREE.BufferAttribute(o, 3)); return g;
  }
  static merge(list, own = false) {
    let n = 0; for (const g of list) n += g.attributes.position.count; const p = new Float32Array(n * 3), q = new Float32Array(n * 3), uv = new Float32Array(n * 2), c = new Float32Array(n * 3); let o = 0;
    const sh = new Float32Array(n).fill(1); for (const g of list) { p.set(g.attributes.position.array, o * 3); q.set(g.attributes.normal.array, o * 3); if (g.attributes.color) { const a = g.attributes.color.array; for (let i = 0; i < a.length / 3; i++) sh[o + i] = a[i * 3]; } if (own) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
    for (let i = 0; i < n; i++) { const X = p[i * 3], Y = p[i * 3 + 1], Z = p[i * 3 + 2], t = i - i % 3; let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += q[(t + k) * 3]; ny += q[(t + k) * 3 + 1]; nz += q[(t + k) * 3 + 2]; } nx = Math.abs(nx); ny = Math.abs(ny); nz = Math.abs(nz); if (own) ; else if (ny >= nx && ny >= nz) { uv[i * 2] = X; uv[i * 2 + 1] = Z; } else if (nx >= nz) { uv[i * 2] = Z; uv[i * 2 + 1] = Y; } else { uv[i * 2] = X; uv[i * 2 + 1] = Y; } const s = .72 + .28 * q[i * 3 + 1]; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = Math.min(1, s + .12) * sh[i]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  }
  geos() { const o = {}; for (const m in this.parts) o[m] = Kit.merge(this.parts[m], m === 'decal' || m === 'holo'); return o; }
}

const Mat = {
  cache: {},
  /* sehr heller Lack wird gedämpft, sonst überstrahlt er in direkter Sonne */
  matt(c) { const l = c.r * .2126 + c.g * .7152 + c.b * .0722; return l > .36 ? c.multiplyScalar((.36 + (l - .36) * .2) / l) : c; },
  get(kind, color = 0xffffff, scale = .5) {
    const key = kind + color + '_' + scale; if (this.cache[key]) return this.cache[key]; let m; const col = new THREE.Color(color).convertSRGBToLinear();
    if (this.more[kind]) return this.cache[key] = this.more[kind](col);
    const T = /hull|metal|lit|gold/.test(kind) ? Tex.hullSet() : null, tx = (t) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(scale, scale); return c; };
    if (kind === 'hull') m = new THREE.MeshStandardMaterial({ color: Mat.matt(col), map: tx(T.hullA), normalMap: tx(T.hullN), roughnessMap: tx(T.hullR), metalnessMap: tx(T.hullR), roughness: 1, metalness: 1, vertexColors: true });
    else if (kind === 'metal') m = new THREE.MeshStandardMaterial({ color: col, map: tx(T.hullA), normalMap: tx(T.hullN), roughnessMap: tx(T.hullR), metalnessMap: tx(T.hullM), roughness: 1, metalness: .85, vertexColors: true });
    else if (kind === 'gold') m = new THREE.MeshStandardMaterial({ color: col, map: tx(T.hullA), normalMap: tx(T.hullN), roughness: .42, metalness: .72, emissive: col.clone().multiplyScalar(.07), vertexColors: true, envMapIntensity: 1.5 });
    else if (kind === 'glass') m = new THREE.MeshStandardMaterial({ color: 0x070d12, roughness: .08, metalness: .5, emissive: col, emissiveMap: tx(Tex.cockpit()), emissiveIntensity: .9, envMapIntensity: .8 });
    else if (kind === 'glow') m = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(3.2) });
    else if (kind === 'lit') m = new THREE.MeshStandardMaterial({ color: 0x3a3e46, map: tx(T.hullA), normalMap: tx(T.hullN), roughness: .6, metalness: .5, emissive: 0xffffff, emissiveMap: tx(Tex.windows()), emissiveIntensity: 1.6, vertexColors: true });
    else if (kind === 'ith') m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x0a0e14), roughness: .52, metalness: .8, emissive: col, emissiveMap: tx(Tex.veins()), emissiveIntensity: 2.4, envMapIntensity: 2 });
    else if (kind === 'rock') m = new THREE.MeshStandardMaterial({ color: col, map: tx(Tex.rock()), bumpMap: tx(Tex.rock()), bumpScale: .03, roughness: .95, metalness: .05, vertexColors: true });
    else if (kind === 'decal') m = new THREE.MeshStandardMaterial({ map: Tex.decals(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: .55, metalness: .2 });
    return this.cache[key] = m;
  },
};

const WEAPON_KITS = {
  _base(k) {
    k.vcyl('hull2', .52, .64, .22, [0, .06, 0], false, 20); k.vcyl('metal', .5, .5, .05, [0, .19, 0], false, 20); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI; k.vcyl('metal', .035, .035, .06, [Math.cos(a) * .56, .18, Math.sin(a) * .56], false, 6); }
    k.loft('hull', 'oct', [[-.46, .26, .15], [-.3, .33, .2], [.28, .33, .2], [.46, .25, .15]], [0, .42, 0]); k.loft('hull2', 'box', [[-.3, .05, .15], [.3, .05, .17]], [.36, .4, 0], [0, 0, 0], true); k.cyl('dark', .07, .07, .12, [.41, .42, .05], [0, Math.PI / 2, 0], true, 10); k.box('dark', .2, .1, .3, [0, .64, -.14]); k.box('glass', .1, .05, .03, [0, .66, .03]); k.box('acc', .34, .02, .08, [0, .63, .16]);
    k.torus('dark', .13, .025, [.2, .3, -.45], [0, .4, 0], 14, Math.PI, 5); k.torus('dark', .13, .025, [-.2, .3, -.45], [0, -.4, 0], 14, Math.PI, 5);
  },
  puls(k, s) { for (const x of [.16, -.16]) { for (let i = 0; i < 4; i++) k.cyl('dark', .15, .15, .04, [x, .42, .55 + i * .1], [0, 0, 0], false, 10); k.cyl('dark', .13, .13, .14, [x, .42, 1.46], [0, 0, 0], false, 10); k.box('hull2', .05, .05, .8, [x, .55, .8]); } k.cyl('metal', .09 * s, .12 * s, 1.3 * s, [.16 * s, .42 * s, .9 * s], [0, 0, 0], true, 8); k.cyl('glow', .07 * s, .07 * s, .04, [.16 * s, .42 * s, 1.56 * s], [0, 0, 0], true, 8); },
  gatling(k, s) { k.cyl('hull2', .24, .26, .3, [0, .42, .5], [0, 0, 0], false, 14); k.cyl('dark', .2, .2, .06, [0, .42, .95], [0, 0, 0], false, 14); k.box('hull2', .22, .3, .5, [.42, .42, -.1]); k.torus('dark', .2, .05, [.3, .3, .2], [0, 1.2, 0], 14, 2.6, 6); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.cyl('metal', .05 * s, .05 * s, 1.3 * s, [Math.cos(a) * .13 * s, .42 * s + Math.sin(a) * .13 * s, .95 * s], [0, 0, 0], false, 6); } k.cyl('dark', .2 * s, .2 * s, .12 * s, [0, .42 * s, 1.3 * s], [0, 0, 0], false, 10); },
  raketen(k, s) { for (const x of [-.24, 0, .24]) for (const y of [.38, .62]) k.cyl('acc', .02, .07, .1, [x, y, .84], [0, 0, 0], false, 8); k.box('hull', .86, .05, 1.1, [0, .77, .2]); k.box('dark', .04, .4, .9, [.42, .5, .2], [0, 0, 0], true); k.box('hull', .86, .1, .06, [0, .5, .8]); k.box('hull2', .8 * s, .5 * s, 1.2 * s, [0, .5 * s, .2 * s]); for (const x of [-.24, 0, .24]) for (const y of [.38, .62]) k.cyl('dark', .09 * s, .09 * s, .05, [x * s, y * s, .82 * s], [0, 0, 0], false, 8); },
  strahl(k, s) { for (let i = 0; i < 5; i++) k.torus('dark', .2 - i * .018, .022, [0, .42, .5 + i * .17], [0, 0, 0], 18, Math.PI * 2, 5); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; k.cyl('hull2', .02, .03, 1.1, [Math.cos(a) * .2, .42 + Math.sin(a) * .2, .9], [0, 0, 0], false, 6); } k.loft('metal', 'hex', [[.3 * s, .22 * s, .2 * s, .42 * s], [1.5 * s, .1 * s, .1 * s, .42 * s]]); k.sph('glow', .09 * s, [0, .42 * s, 1.52 * s]); k.torus('acc', .2 * s, .03 * s, [0, .42 * s, .8 * s], [0, 0, 0], 16); },
  rail(k, s) { for (let i = 0; i < 6; i++) { k.box('hull2', .34, .24, .05, [0, .42, .55 + i * .28]); k.box('metal', .06, .04, .12, [.16, .56, .6 + i * .28], [0, 0, 0], true); } k.cyl('dark', .05, .05, 1.2, [.24, .3, .6], [0, 0, 0], true, 8); k.box('metal', .08 * s, .2 * s, 2.4 * s, [.13 * s, .42 * s, 1.1 * s], [0, 0, 0], true); k.box('glow', .05 * s, .05 * s, 2.0 * s, [0, .42 * s, 1.0 * s]); for (const z of [.4, 1, 1.6]) k.box('dark', .42 * s, .3 * s, .12 * s, [0, .42 * s, z * s]); },
  plasma(k, s) { for (let i = 0; i < 6; i++) { const a = i * 1.047; k.box('hull2', .05, .09, 1.1, [Math.cos(a) * .33, .5 + Math.sin(a) * .33, .75], [0, 0, a]); } k.sph('hull2', .2, [.34, .42, -.2], [1, 1, 1.3], true, 12); k.cyl('dark', .26 * s, .34 * s, 1.5 * s, [0, .5 * s, .8 * s], [0, 0, 0], false, 12); k.cyl('glow', .2 * s, .2 * s, .04, [0, .5 * s, 1.56 * s], [0, 0, 0], false, 12); for (const z of [.5, .85, 1.2]) k.torus('metal', .36 * s, .05 * s, [0, .5 * s, z * s], [0, 0, 0], 18); },
  torpedo(k, s) { for (const z of [-.45, 0, .45, .95]) k.torus('hull', .345, .03, [0, .45, z], [0, 0, 0], 22, Math.PI * 2, 6); k.cyl('metal', .1, .1, .1, [0, .45, 1.29], [0, 0, 0], false, 10); k.box('dark', .1, .1, 1.5, [.32, .22, .3], [0, 0, 0], true); k.cyl('hull2', .34 * s, .34 * s, 1.9 * s, [0, .45 * s, .3 * s], [0, 0, 0], false, 12); k.cyl('acc', .24 * s, .24 * s, .06, [0, .45 * s, 1.27 * s], [0, 0, 0], false, 12); },
  batterie(k, s) { for (const x of [-.36, 0, .36]) { for (let i = 0; i < 3; i++) k.cyl('hull2', .16, .16, .06, [x, .48, .6 + i * .22], [0, 0, 0], false, 10); k.box('dark', .12, .1, .3, [x, .72, .2]); } k.box('hull2', 1.3, .3, .5, [0, .4, -.5]); k.box('glass', .2, .06, .03, [.4, .72, .46]); for (const x of [-.36, 0, .36]) { k.cyl('metal', .1 * s, .13 * s, 1.5 * s, [x * s, .48 * s, 1.0 * s], [0, 0, 0], false, 10); k.cyl('dark', .14 * s, .14 * s, .16 * s, [x * s, .48 * s, 1.7 * s], [0, 0, 0], false, 10); } k.box('hull', 1.2 * s, .5 * s, 1 * s, [0, .45 * s, 0]); },
  ithw(k, s) { k.loft('ith', 'dia', [[-.5 * s, .05 * s, .05 * s, .35 * s], [.1 * s, .28 * s, .24 * s, .4 * s], [1.6 * s, .01, .01, .4 * s]]); k.sph('glow', .12 * s, [0, .62 * s, .1 * s]); },
};
/* die übrigen Waffen stehen in weapon-kits.js */

const Models = {
  geo: {}, wgeo: {}, flameGeo: null,
  kit(id) { if (this.geo[id]) return this.geo[id]; Kit.rec = true; const k = new Kit(U.hash(id)); SHIP_KITS[id](k); Kit.rec = false; const B = new THREE.Box3(), C = new THREE.Box3(), M4 = new THREE.Matrix4();
    /* Maß: Länge samt beweglicher Teile; sehr breite oder hohe Rümpfe zählen mit der Spannweite */
    for (const [q, T] of [[k, null], ...k.subs.map(d => [d.kit, d])]) { if (T) M4.compose(new THREE.Vector3(...T.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(T.rot || [0, 0, 0]))), new THREE.Vector3(T.mx ? -1 : 1, 1, 1)); for (const m in q.parts) for (const g of q.parts[m]) { g.computeBoundingBox(); C.copy(g.boundingBox); if (T) C.applyMatrix4(M4); B.union(C); } }
    k.len = Math.max(B.max.z - B.min.z, (B.max.x - B.min.x) * .72, (B.max.y - B.min.y) * .72); k.mid = (B.max.z + B.min.z) / 2;
    Detail.run(k, k.len); k.g = k.geos(); Detail.ao(k.g); const S = new Map(); k.subs.forEach(s => { if (!S.has(s.kit)) { Detail.run(s.kit, k.len * .8); S.set(s.kit, s.kit.geos()); } s.g = S.get(s.kit); }); return this.geo[id] = k; },
  weaponGeo(id) { if (this.wgeo[id]) return this.wgeo[id]; Kit.rec = true; const k = new Kit(3); if (!WEAPONS[id].ith) WEAPON_KITS._base(k, 1); WEAPON_KITS[id](k, 1); Kit.rec = false; k.frames = []; Detail.run(k, 4); const g = k.geos(); Detail.ao(g); return this.wgeo[id] = g; },
  /* Einzelne Waffe zum Ansehen, Rohr nach +x, Länge 1 */
  weapon(id) { const W = WEAPONS[id], M = Object.assign({}, this.mats(W.ith ? 'aeonenklinge' : 'falk', W.ith ? 'werk' : 'archiv'), { glow: Mat.get('glow', DTYPE[W.type].color) }), g = new THREE.Group(), q = new THREE.Group(); this.meshes(this.weaponGeo(id), M, q); const b = new THREE.Box3().setFromObject(q), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()); q.position.copy(c).negate(); const r = new THREE.Group(); r.add(q); r.rotation.y = Math.PI / 2; r.scale.setScalar(1 / Math.max(d.x, d.y, d.z)); g.add(r); g.userData = { anim: [], flames: [], thrust: 0, len: 1 }; return g; },
  meshes(geos, M, into) { for (const m in geos) { const me = new THREE.Mesh(geos[m], M[m] || M.hull); into.add(me); } },
  /* Vollständiges Schiff aus einer Instanz ({hull, paint, w}). Vorwärts = +x, Länge = HULLS.len */
  ship(s, opt = {}) {
    const H = HULLS[s.hull], id = H.model || s.hull, k = this.kit(id), M = this.mats(id, s.paint), root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.rotation.y = Math.PI / 2; const sc = H.len / k.len; body.scale.setScalar(sc); body.position.x = -k.mid * sc * .8;
    this.meshes(k.g, M, body); const anim = [];
    for (const d of k.subs) { const g = new THREE.Group(); this.meshes(d.g, M, g); g.position.set(...d.p); if (d.rot) g.rotation.set(...d.rot); if (d.mx) g.scale.x = -1; const h = new THREE.Group(); h.add(g); body.add(h); anim.push({ o: g, d, y: d.p[1] }); }
    const mounts = []; k.mounts.forEach((m, i) => { const w = s.w && s.w[i], g = new THREE.Group(); g.position.set(...m.p); g.scale.setScalar({ S: .2, M: .28, L: .4 }[m.size] * (k.len > 5 ? 1.25 : 1)); if (m.p[1] < -.15) g.rotation.z = Math.PI; if (w) this.meshes(this.weaponGeo(w.id), Object.assign({}, M, { glow: Mat.get('glow', DTYPE[WEAPONS[w.id].type].color) }), g); body.add(g); mounts.push(g); });
    const flames = []; if (!opt.noFlame) for (const e of k.engines) { const f = this.flame(M.eng, e[3]); f.position.set(e[0], e[1], e[2]); body.add(f); flames.push(f); }
    for (const [p, c] of k.lights) { const l = this.glow(c, .16 / Math.max(.6, sc)); l.position.set(...p); l.userData.blink = this.rnd(p); body.add(l); anim.push({ o: l, blink: l.userData.blink }); }
    root.userData = { anim, flames, mounts, body, thrust: .35, len: H.len, sc }; return root;
  },
  rnd: p => Math.abs(Math.sin(p[0] * 7 + p[2] * 3)) * 2,
  glow(c, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: Tex.glow(), color: new THREE.Color(c).multiplyScalar(1.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.setScalar(s); return m; },
  flame(c, r) {
    if (!this.flameGeo) { this.flameGeo = new THREE.CylinderGeometry(.02, 1, 1, 14, 6, true); this.flameGeo.translate(0, .5, 0); this.flameGeo.rotateX(-Math.PI / 2); }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c) }, t: { value: 0 }, p: { value: .4 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float t,p;void main(){float q=clamp(1.-v.y,.0001,1.);float a=pow(q,1.9),d=pow(.5+.5*sin(v.y*38.-t*3.),6.)*smoothstep(.75,.1,v.y);a*=.7+.12*sin(v.y*30.-t*40.);gl_FragColor=vec4(mix(c,vec3(1.),pow(q,8.)*.7+d*.5)*(a+d*.35*q)*(.75+p*1.5),a);}' });
    const f = new THREE.Mesh(this.flameGeo, m), g = new THREE.Group(); g.add(f); const s = this.glow(c, r * 5); g.add(s); g.userData = { f, s, r }; return g;
  },
  animate(root, t) {
    Mat.run.value = t;
    const u = root.userData; if (!u || !u.anim) return;
    for (const a of u.anim) { if (a.blink !== undefined) { a.o.material.opacity = (Math.sin(t * 3 + a.blink * 3) > .6 ? 1 : .12); continue; } const d = a.d; if (d.spin) a.o.rotation.z += d.spin * .016; if (d.spinY) a.o.rotation.y += d.spinY * .016; if (d.wave) a.o.rotation.x = Math.sin(t * d.wave[1] + d.wave[2]) * d.wave[0]; if (d.flap) a.o.rotation.z = d.flap * (.12 + Math.sin(t * (Math.abs(d.flap) < 1 ? 1.6 : 6 + u.thrust * 26)) * (Math.abs(d.flap) < 1 ? .32 : .1)); if (d.float !== undefined) a.o.position.y = a.y + Math.sin(t * 1.3 + d.float * 2) * .05; }
    for (const f of u.flames) { const q = f.userData, l = q.r * (1.5 + u.thrust * 7) * (1 + Math.sin(t * 50 + f.id) * .06); q.f.scale.set(q.r * .8, q.r * .8, l); q.f.material.uniforms.t.value = t; q.f.material.uniforms.p.value = u.thrust; q.s.scale.setScalar(q.r * (2.4 + u.thrust * 3)); q.s.material.opacity = .16 + u.thrust * .42; }
  },
  wrap(k, M, scale = 1) { const g = new THREE.Group(); this.meshes(k.geos(), M, g); const anim = []; for (const d of k.subs) { const h = new THREE.Group(); this.meshes(d.kit.geos(), M, h); h.position.set(...d.p); if (d.rot) h.rotation.set(...d.rot); g.add(h); anim.push({ o: h, d, y: d.p[1] }); } for (const [p, c] of k.lights) { const l = this.glow(c, .5); l.position.set(...p); g.add(l); anim.push({ o: l, blink: this.rnd(p) }); } g.scale.setScalar(scale); g.userData = { anim, flames: [], thrust: 0 }; return g; },

  asteroid(seed, r = 1, color = 0x75685c) {
    const key = 'ast' + (seed % 7); if (!this.geo[key]) { const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, R = U.rng(seed % 7 + 11), ax = Array.from({ length: 7 }, () => new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize()), am = ax.map(() => R()); const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let d = 1; ax.forEach((a, j) => { const q = v.dot(a); d += Math.sin(q * (3 + j) + am[j] * 9) * .09 - (q > .72 ? (q - .72) * 1.1 : 0); }); v.multiplyScalar(d); p.setXYZ(i, v.x, v.y * .8, v.z); } const N = new Map(), k = i => p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const q = N.get(k(i)) || [0, 0, 0]; q[0] += nn.getX(i); q[1] += nn.getY(i); q[2] += nn.getZ(i); N.set(k(i), q); } for (let i = 0; i < p.count; i++) { const q = N.get(k(i)), l = Math.hypot(...q) || 1; nn.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } const c = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.geo[key] = g; }
    const m = new THREE.Mesh(this.geo[key], Mat.get('rock', color, 2)); m.scale.setScalar(r); return m;
  },
  portal() { return this.station('schloss'); },

  /* ---------- Basisgebäude (Zellradius 1) ---------- */
  building(id, lvl = 1) {
    const k = new Kit(U.hash(id)), r = k.r, M = { hull: Mat.get('hull', 0xb4b0a6), hull2: Mat.get('hull', 0x565b64), acc: Mat.get('hull', 0xc8782e), dark: Mat.get('hull', 0x24262b), metal: Mat.get('metal', 0x9aa0a8), lit: Mat.get('lit', 0xffffff, .9), glow: Mat.get('glow', 0xffa040), glass: Mat.get('glass', 0xffc070), ith: Mat.get('ith', 0x59f0e0), rock: Mat.get('rock', 0x8a7a6a) };
    k.vcyl('hull2', .8, .84, .1, [0, .05, 0], false, 6); const L = lvl;
    const B = {
      zentrale() { k.vcyl('hull', .55, .72, .35, [0, .27, 0], false, 12); k.sph('glass', .5, [0, .42, 0]); k.vcyl('lit', .16, .22, .5 + L * .22, [0, .7 + L * .1, 0], false, 8); k.torus('acc', .56, .03, [0, .45, 0], [Math.PI / 2, 0, 0]); k.vcyl('metal', .012, .02, .8, [0, 1.3 + L * .22, 0]); k.light([0, 1.75 + L * .22, 0], 0xff4020); for (let i = 0; i < 3 + L; i++) { const a = i / (3 + L) * 6.28; k.box('lit', .16, .2, .16, [Math.cos(a) * .66, .2, Math.sin(a) * .66], [0, -a, 0]); } },
      reaktor() { k.vcyl('hull', .34, .5, .5, [0, .3, 0], false, 16); k.sph('metal', .34, [0, .62, 0]); k.torus('glow', .36, .03, [0, .62, 0], [Math.PI / 2, 0, 0]); M.glow = Mat.get('glow', 0x66c8ff); for (let i = 0; i < 2 + L; i++) { const a = i / (2 + L) * 6.28; k.vcyl('hull2', .09, .13, .7, [Math.cos(a) * .6, .4, Math.sin(a) * .6]); k.vcyl('glow', .06, .06, .02, [Math.cos(a) * .6, .76, Math.sin(a) * .6]); } },
      habitat() { k.torus('lit', .48, .15, [0, .28, 0], [Math.PI / 2, 0, 0], 40, Math.PI * 2, 6); k.sph('glass', .26, [0, .2, 0]); for (let i = 0; i < L + 1; i++) k.vcyl('lit', .11, .13, .4 + i * .2, [(i - L / 2) * .28, .4 + i * .1, .1 * (i % 2 ? 1 : -1)], false, 8); },
      hydro() { M.glow = Mat.get('glow', 0x7dff70); for (let i = 0; i < 3; i++) { k.cyl('glass', .17, .17, 1.05, [(i - 1) * .42, .2, 0], undefined, false, 14); k.box('glow', .12, .02, .9, [(i - 1) * .42, .34, 0]); k.torus('hull', .18, .02, [(i - 1) * .42, .2, .3], [0, 0, 0], 16); k.torus('hull', .18, .02, [(i - 1) * .42, .2, -.3], [0, 0, 0], 16); } if (L > 1) k.vcyl('hull', .1, .14, .3 + L * .15, [.55, .3, .55]); },
      eismine() { k.vcyl('hull', .3, .4, .5, [-.2, .3, 0]); k.sph('hull', .3, [-.2, .55, 0]); k.vcyl('acc', .14, .14, .9, [.4, .5, .2]); k.vcyl('metal', .04, .1, .9, [.4, .5, -.35]); k.ico('glass', .16, [.35, .2, -.35]); if (L > 1) k.sph('hull', .2, [-.5, .4, .4]); },
      mine() { k.vcyl('metal', .05, .05, 1.3, [0, .7, 0]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; k.box('acc', .05, 1.3, .05, [Math.cos(a) * .22, .7, Math.sin(a) * .22], [Math.sin(a) * .3, 0, -Math.cos(a) * -.3]); } k.box('hull', .5, .3, .4, [.45, .22, 0]); k.box('hull2', .16, .1, .9, [-.4, .3, .2], [.25, 0, 0]); k.ico('rock', .25, [-.45, .15, -.45]); if (L > 1) k.vcyl('hull', .16, .16, .5, [.4, .3, .5]); },
      schmelze() { k.box('hull', .8, .4, .55, [0, .28, .15]); k.box('glow', .5, .08, .02, [0, .2, .43]); for (let i = 0; i < 1 + L; i++) { k.vcyl('hull2', .1, .15, .9 + i * .12, [-.35 + i * .28, .6, -.32]); k.vcyl('glow', .08, .08, .02, [-.35 + i * .28, 1.06 + i * .06, -.32]); } M.glow = Mat.get('glow', 0xff6a20); },
      fabrik() { for (let i = 0; i < 3; i++) k.loft('hull', 'box', [[-.45, .17, .2], [.45, .17, .2]], [(i - 1) * .38, .28, 0], [0, 0, i * .02]); k.box('lit', 1.16, .14, .92, [0, .2, 0]); k.vcyl('acc', .08, .1, .5 + L * .15, [.5, .6, -.3]); k.box('hull2', .1, .1, 1.1, [0, .55, 0]); },
      lager() { for (let i = 0; i < 6 + L * 2; i++) k.box(i % 3 ? 'hull' : 'acc', .28, .22, .42, [-.42 + (i % 4) * .28, .2 + Math.floor(i / 4) * .23, (i % 2 ? .24 : -.24)]); },
      dock() { k.box('hull', 1.2, .1, .5, [0, .5, 0]); k.vcyl('hull2', .12, .16, .5, [0, .3, 0]); k.box('acc', .06, .12, .5, [.6, .58, 0], [0, 0, 0], true); k.box('glow', .9, .015, .05, [0, .56, .18]); k.box('glow', .9, .015, .05, [0, .56, -.18]); k.box('lit', .22, .4 + L * .15, .22, [0, .75, -.36]); k.light([.6, .7, .25], 0x60ff90, true); },
      labor() { k.sph('glass', .34, [-.22, .28, 0]); k.vcyl('lit', .24, .28, .5, [.35, .35, .2], false, 10); k.torus('metal', .3, .02, [.35, .75 + L * .06, .2], [1, 0, 0], 30); k.vcyl('metal', .02, .02, .5, [.35, .8, .2]); k.box('hull', .4, .2, .3, [.2, .2, -.4]); M.glow = Mat.get('glow', 0x80e0ff); k.sph('glow', .06, [.35, .8 + L * .06, .2]); },
      sensor() { k.vcyl('hull', .12, .2, .5, [0, .3, 0]); const w = new Kit(2); const g = new THREE.SphereGeometry(.55, 24, 8, 0, 6.29, 0, .9); g.translate(0, -.55, 0); w.add('hull', g, [0, 0, 0], [Math.PI + .6, 0, 0], false, true); w.vcyl('metal', .015, .015, .5, [0, .22, .15]); w.sph('glow', .04, [0, .46, .2]); k.subs.push({ kit: w, p: [0, .75, 0], spinY: .3 }); M.hull.side = THREE.DoubleSide; },
      turm() { k.vcyl('hull', .3, .45, .5, [0, .3, 0], false, 8); const w = new Kit(2); w.box('hull2', .4, .24, .45, [0, 0, 0]); for (const s of [1, -1]) w.cyl('metal', .045, .06, .9, [s * .11, .03, .55], undefined, false, 8); if (L > 1) w.box('acc', .2, .16, .3, [0, .2, -.05]); k.subs.push({ kit: w, p: [0, .68, 0], spinY: .12 }); },
      werft() { for (const s of [1, -1]) { k.box('acc', .07, 1.0, .07, [s * .62, .55, .4]); k.box('acc', .07, 1.0, .07, [s * .62, .55, -.4]); k.box('hull', .1, .08, 1.0, [s * .62, 1.05, 0]); } k.box('hull2', 1.3, .07, .12, [0, 1.1, .1]); k.loft('metal', 'wedge', [[-.5, .12, .1], [0, .18, .12], [.55, .02, .02]], [0, .5, 0]); k.box('lit', .25, .24, .6, [.45, .22, 0]); k.light([.62, 1.15, .45], 0xffb040, true); },
      sammler() { M.glow = Mat.get('glow', 0xffa030); k.vcyl('hull', .2, .4, .4, [0, .25, 0]); for (let i = 0; i < 6; i++) { const a = i / 3 * Math.PI; k.wing('acc', [Math.cos(a) * .15, .45, Math.sin(a) * .15], .16, [Math.cos(a) * .7, .85, Math.sin(a) * .7], .1, .05, .02, false); } k.sph('glow', .12, [0, .6, 0]); k.vcyl('glow', .02, .05, .7, [0, .95, 0]); },
      resonator() { M.glow = Mat.get('glow', 0x59f0e0); k.loft('ith', 'dia', [[0, .24, .24], [.5, .16, .16], [1.7, .01, .01]], [0, .1, 0], [-Math.PI / 2, 0, 0]); const w = new Kit(3); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; w.loft('ith', 'dia', [[-.2, .01, .01], [0, .05, .05], [.25, .01, .01]], [Math.cos(a) * .55, 0, Math.sin(a) * .55], [Math.PI / 2, 0, 0]); } k.subs.push({ kit: w, p: [0, .8, 0], spinY: .5 }); k.sph('glow', .1, [0, .8, 0]); },
    };
    B[id](); const g = this.wrap(k, M); g.traverse(o => { if (o.isSprite) o.scale.setScalar(.22); }); return g;
  },
};
