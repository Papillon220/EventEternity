'use strict';
/* EventEternity – Erweiterung des Baukastens: geschwungene Körper, Ringe, Gitterträger, Fenster, Landeplätze, Tanks,
   Kräne, Pendler und die Werkstoffe dazu. Benutzt von ship-kits.js und stations.js. */

Object.assign(V3, { mid: (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k] });
const TAU = Math.PI * 2, ngon = (n, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * TAU), Math.sin(a0 + i / n * TAU)]);
Object.assign(PROF, { sq: [[-1, -1], [-1, 1], [1, 1], [1, -1]], r6: ngon(6), r8: ngon(8, .3927), r12: ngon(12), r16: ngon(16), r24: ngon(24), tri: ngon(3, Math.PI / 2), klinge: [[-1, 0], [-.2, .5], [.5, 1], [1, 0], [.5, -1], [-.2, -.5]], tropf: [[-1, 0], [-.4, .55], [.3, .95], [.8, .7], [1, 0], [.8, -.7], [.3, -.95], [-.4, -.55]] });

Object.assign(Kit.prototype, {
  tp(p) { return this.X ? new THREE.Vector3(...p).applyMatrix4(this.X).toArray() : p; },
  /* alles in fn verschoben, gedreht und skaliert bauen */
  at(p, rot, sc, fn) { const o = this.X, M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), new THREE.Vector3(sc, sc, sc)); this.X = o ? o.clone().multiply(M) : M; fn(this); this.X = o; return this; },
  /* n-mal um die Hochachse (oder z) verteilt */
  around(n, fn, a0 = 0, ax = 'y') { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; this.at([0, 0, 0], ax === 'y' ? [0, a, 0] : [0, 0, a], 1, () => fn(i, a)); } return this; },
  /* Haut über Querschnitte S mit Mittelpunkten C; mat darf eine Liste sein (wechselt je Abschnitt) */
  tube(mat, S, C, o = {}) {
    const ms = [].concat(mat), n = S[0].length, K = S.length, L = ms.map(() => []); let f = 0;
    for (let k = 0; k < K - (o.closed ? 0 : 1); k++) {
      const A = S[k], B = S[(k + 1) % K], c = V3.mid(C[k], C[(k + 1) % K]);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (o.open && !j) continue; const q = [A[i], A[j], B[j], B[i]], N = V3.cross(V3.sub(q[2], q[0]), V3.sub(q[3], q[1])), m = V3.mid(V3.mid(q[0], q[1]), V3.mid(q[2], q[3])); f += V3.dot(N, V3.sub(m, c)); L[k % ms.length].push({ q, c, a: V3.len(N) / 2 }); }
    }
    const caps = []; if (!o.closed && !o.open && o.cap !== false) for (const [k, k2] of [[0, 1], [K - 1, K - 2]]) { const d = V3.sub(C[k], C[k2]); for (let i = 0; i < n; i++) { const a = S[k][i], b = S[k][(i + 1) % n], N = V3.cross(V3.sub(a, C[k]), V3.sub(b, C[k])); caps.push(V3.dot(N, d) < 0 ? [C[k], b, a] : [C[k], a, b]); } }
    ms.forEach((m, mi) => {
      const D = this.rec && REC.test(m) && o.det !== false, v = [], st = o.step || .26; if (!L[mi].length) return;
      for (const { q } of L[mi]) { const [a, b, c, d] = q, w = Math.max(V3.len(V3.sub(a, b)), V3.len(V3.sub(c, d))), l = Math.max(V3.len(V3.sub(a, d)), V3.len(V3.sub(b, c))), nu = D ? U.clamp(Math.ceil(w / st), 1, 6) : 1, nv = D ? U.clamp(Math.ceil(l / st), 1, 8) : 1, P = (x, y) => V3.mid(V3.mid(a, b, x), V3.mid(d, c, x), y); for (let x = 0; x < nu; x++) for (let y = 0; y < nv; y++) { const e = P(x / nu, y / nv), g = P((x + 1) / nu, y / nv), h = P((x + 1) / nu, (y + 1) / nv), i = P(x / nu, (y + 1) / nv); if (f < 0) v.push(...e, ...h, ...g, ...e, ...i, ...h); else v.push(...e, ...g, ...h, ...e, ...h, ...i); } }
      if (mi === ms.length - 1) for (const t of caps) v.push(...t[0], ...t[1], ...t[2]);
      if (D) this.note(m, L[mi], [0, 0, 0], [0, 0, 0], o.mir, false, o.dens ? { dens: o.dens } : {});
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.userData.raw = true; if (o.smooth) Kit.auto(g, o.smooth === true ? .6 : o.smooth); this.add(m, g, undefined, undefined, o.mir, !!o.smooth);
    });
    return this;
  },
  /* Profil entlang einer Kurve durch pts; rad = Halbmaße [b,h] oder Radius je Stützpunkt */
  sweep(mat, prof, pts, rad, o = {}) {
    const P = typeof prof === 'string' ? PROF[prof] : prof, N = o.n || (pts.length - 1) * 4, cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.ten ?? .5), S = [], C = [], rr = [].concat(rad).length ? rad : [rad]; let x = null;
    const R = t => { const G = q => Array.isArray(q) ? q : [q, q]; if (!Array.isArray(rr)) return [rr, rr]; if (rr.length === 1) return G(rr[0]); const z = t * (rr.length - 1), i = Math.min(rr.length - 2, z | 0), A = G(rr[i]), B = G(rr[i + 1]); return [U.lerp(A[0], B[0], z - i), U.lerp(A[1], B[1], z - i)]; };
    for (let k = 0; k <= N; k++) { const t = k / N, p = cv.getPoint(t).toArray(), d = cv.getTangent(t).toArray(); if (!x) { const up = o.up || (Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0]); x = V3.unit(V3.cross(up, d)); } x = V3.unit(V3.add(x, d, -V3.dot(x, d))); const y = V3.cross(d, x), [w, h] = R(t), tw = (o.twist || 0) * t, c = Math.cos(tw), s = Math.sin(tw); C.push(p); S.push(P.map(q => { const a = q[0] * w, b = q[1] * h; return V3.add(V3.add(p, x, a * c - b * s), y, a * s + b * c); })); }
    return this.tube(mat, S, C, Object.assign({ smooth: P.length > 10 }, o));
  },
  /* Ring oder Bogen: Profil mit radialem Halbmaß w und axialem Halbmaß h */
  ring(mat, prof, R, w, h, o = {}) {
    const P = typeof prof === 'string' ? PROF[prof] : prof, a0 = o.a0 || 0, a1 = o.a1 ?? TAU, full = Math.abs(a1 - a0) > 6.28, n = o.n || 48, S = [], C = [], c = o.c || [0, 0, 0], ax = o.ax || 'y', T = (r, a, z) => { const u = Math.cos(a) * r, v = Math.sin(a) * r, p = ax === 'y' ? [u, z, v] : ax === 'z' ? [u, v, z] : [z, u, v]; return V3.add(c, p); };
    for (let k = 0; k < n + (full ? 0 : 1); k++) { const a = a0 + (a1 - a0) * k / n; C.push(T(R, a, 0)); S.push(P.map(q => T(R + q[0] * w, a, q[1] * h))); }
    return this.tube(mat, S, C, Object.assign({ closed: full, smooth: P.length > 10 ? .6 : false }, o));
  },
  /* Drehkörper um y: pts = [[Radius, Höhe], …] */
  lathe(mat, pts, o = {}) { const n = o.n || 24, c = o.c || [0, 0, 0], S = pts.map(([r, y]) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * TAU) * r, c[1] + y, c[2] + Math.sin(i / n * TAU) * r])); return this.tube(mat, S, pts.map(q => [c[0], c[1] + q[1], c[2]]), Object.assign({ smooth: n > 10 ? .8 : false }, o)); },
  bar(m, p, q, r, r2 = r, mir = false, seg = 5) { const d = V3.unit(V3.sub(q, p)), x = V3.unit(V3.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), y = V3.cross(d, x), P = ngon(seg), c = (o, R) => P.map(a => V3.add(V3.add(o, x, a[0] * R), y, a[1] * R)); return this.tube(m, [c(p, r), c(q, r2)], [p, q], { det: false, mir }); },
  /* Gitterträger mit quadratischem Querschnitt */
  truss(p, q, w, o = {}) {
    const m = o.m || 'hull2', d = V3.sub(q, p), L = V3.len(d), e = V3.unit(d), x = V3.unit(V3.cross(e, o.up || (Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0]))), y = V3.cross(e, x), n = o.bays || Math.max(1, Math.round(L / (w * 1.6))), r = o.r || w * .07, P = (i, t) => { const a = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]; return V3.add(V3.add(V3.add(p, d, t), x, a[0] * w / 2), y, a[1] * w / 2); };
    for (let i = 0; i < 4; i++) { this.bar(m, P(i, 0), P(i, 1), r, r, o.mir, 4); for (let k = 0; k <= n; k++) { if (k < n || o.end !== false) this.bar(m, P(i, k / n), P(i + 1, k / n), r * .8, r * .8, o.mir, 4); if (k < n) this.bar(m, P(i + k % 2, k / n), P(i + 1 - k % 2, (k + 1) / n), r * .7, r * .7, o.mir, 4); } }
    if (o.core) this.bar(o.core, p, q, w * .16, w * .16, o.mir, 8); return this;
  },
  /* Fensterraster auf einem Viereck [a,b,c,d]; c0 = Punkt im Inneren des Körpers */
  wins(q, nx, ny, o = {}) {
    const [a, b, c, d] = q; let N = V3.unit(V3.cross(V3.sub(b, a), V3.sub(d, a))); const m = V3.mid(V3.mid(a, b), V3.mid(c, d)); let fl = false; if (o.c && V3.dot(N, V3.sub(m, o.c)) < 0) { N = V3.mul(N, -1); fl = true; }
    const v = [], col = [], h = o.h ?? .012, fx = o.fx ?? .56, fy = o.fy ?? .5, r = this.r, P = (x, y) => V3.add(V3.mid(V3.mid(a, b, x), V3.mid(d, c, x), y), N, h);
    for (let j = 0; j < ny; j++) { let on = r() < (o.fill ?? .6); for (let i = 0; i < nx; i++) { if (r() < .35) on = r() < (o.fill ?? .6); if (!on) continue; const x0 = (i + .5 - fx / 2) / nx, x1 = (i + .5 + fx / 2) / nx, y0 = (j + .5 - fy / 2) / ny, y1 = (j + .5 + fy / 2) / ny, A = P(x0, y0), B = P(x1, y0), C = P(x1, y1), D = P(x0, y1), s = .25 + r() * .75; if (fl) v.push(...A, ...C, ...B, ...A, ...D, ...C); else v.push(...A, ...B, ...C, ...A, ...C, ...D); for (let z = 0; z < 18; z++) col.push(s); } }
    if (!v.length) return this; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.userData.raw = true; return this.add(o.m || 'win', g, undefined, undefined, o.mir);
  },
  /* Fensterband rund um einen Zylinder oder Ring */
  band(R, y, h, n, o = {}) { const c = o.c || [0, 0, 0], a0 = o.a0 || 0, a1 = o.a1 ?? TAU, k = o.sec || 24; for (let i = 0; i < k; i++) { const A = a0 + (a1 - a0) * i / k, B = a0 + (a1 - a0) * (i + 1) / k, p = (a, z) => [c[0] + Math.cos(a) * R, c[1] + z, c[2] + Math.sin(a) * R]; this.wins([p(A, y), p(B, y), p(B, y + h), p(A, y + h)], Math.max(1, Math.round(n / k)), o.rows || 1, Object.assign({ c: o.inn ? p((A + B) / 2, y).map((q, j) => j === 1 ? q : q + (q - c[j]) * .3) : [c[0], c[1] + y, c[2]] }, o)); } return this; },
  /* Hochhaus mit Rücksprüngen, Fenstern, Dachtechnik */
  tower(p, w, d, h, o = {}) {
    const r = this.r, q = this.rec, m = o.m || (r() < .6 ? 'hull' : 'hull2'), n = o.steps || 1 + (r() * 3 | 0), [x, , z] = p; let y = p[1]; this.rec = null; const oct = o.oct ?? r() < .25;
    for (let i = 0; i < n; i++) {
      const H = n === 1 ? h : h * (i ? .62 / (n - 1) : .38 + (r() - .5) * .1), a = w / 2, b = d / 2;
      if (oct) { this.vcyl(m, a * 1.05, a * 1.08, H, [x, y + H / 2, z], false, 8); this.band(a * 1.02, y + H * .08, H * .84, 24, { c: [x, 0, z], sec: 8, rows: Math.max(1, H / .075 | 0), fill: o.fill ?? .5, h: .008 }); }
      else { this.box(m, w, H, d, [x, y + H / 2, z]); const ny = Math.max(1, H / .075 | 0), c = [x, y + H / 2, z], y0 = y + H * .05, y1 = y + H * .95; for (const s of [1, -1]) { this.wins([[x - a * .9, y0, z + s * b], [x + a * .9, y0, z + s * b], [x + a * .9, y1, z + s * b], [x - a * .9, y1, z + s * b]], Math.max(1, w / .07 | 0), ny, { c, fill: o.fill ?? .5 }); this.wins([[x + s * a, y0, z - b * .9], [x + s * a, y0, z + b * .9], [x + s * a, y1, z + b * .9], [x + s * a, y1, z - b * .9]], Math.max(1, d / .07 | 0), ny, { c, fill: o.fill ?? .5 }); } if (r() < .5) for (const s of [1, -1]) this.box(o.trim || 'hull2', .03, H * .98, .03, [x + a, y + H / 2, z + s * b]).box(o.trim || 'hull2', .03, H * .98, .03, [x - a, y + H / 2, z + s * b]); }
      y += H; if (oct) this.vcyl(o.trim || 'hull2', a * 1.14, a * 1.14, .03, [x, y, z], false, 8); else this.box(i === n - 1 && r() < .4 ? 'acc' : o.trim || 'hull2', w * 1.08, .03, d * 1.08, [x, y, z]); if (i < n - 1) { w *= .62 + r() * .22; d *= .62 + r() * .22; }
    }
    if (o.roof !== false) { const k = r(); if (k < .35) this.vcyl('metal', .006, .016, .2 + h * .25, [x, y + .1 + h * .12, z], false, 5); else if (k < .5) { this.vcyl('hull2', w * .22, w * .26, .08, [x, y + .04, z], false, 8); this.sph('hull', w * .2, [x, y + .1, z], [1, .8, 1], false, 8); } else if (k < .8) for (let i = 0; i < 3; i++) this.box(r() < .5 ? 'dark' : 'metal', w * (.15 + r() * .2), .04 + r() * .05, d * (.15 + r() * .25), [x + (r() - .5) * w * .6, y + .04, z + (r() - .5) * d * .6]); }
    this.rec = q; this.top = y; return this;
  },
  /* Stadtviertel auf einer Ellipse (rx, rz); h(d) = Höhe je Abstand 0…1 */
  city(c, rx, rz, step, h, o = {}) { const r = this.r; for (let x = -rx; x <= rx; x += step) for (let z = -rz; z <= rz; z += step) { const X = x + (r() - .5) * step * .3, Z = z + (r() - .5) * step * .3, d = Math.hypot(X / rx, Z / rz); if (d > 1 || r() < (o.gap ?? .12) || (o.no && o.no(X, Z))) continue; const w = step * (.5 + r() * .34); this.tower([c[0] + X, c[1], c[2] + Z], w, step * (.5 + r() * .34), h(d) * (.55 + r() * .7), o); } return this; },
  /* rundes Landefeld mit Markierung und Lauflichtern */
  pad(p, R, o = {}) { const [x, y, z] = p, r = this.r; this.lathe('hull2', [[R * .7, -R * .34], [R * .96, -R * .12], [R, 0]], { c: p, n: 12, smooth: false, det: o.det }); this.vcyl('dark', R * .93, R * .93, .012, [x, y + .008, z], false, 24); this.ring('acc', 'sq', R * .78, R * .03, .006, { c: [x, y + .018, z], n: 28, det: false }); for (const s of [1, -1]) this.box('acc', R * .07, .008, R * .7, [x + s * R * .2, y + .02, z]); this.box('acc', R * .4, .008, R * .07, [x, y + .02, z]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; this.box('run', .03, .02, .03, [x + Math.cos(a) * R * .92, y + .025, z + Math.sin(a) * R * .92]); } if (o.ship) this.at([x, y + R * .2, z], [0, o.ry ?? r() * 6, 0], R * .55, () => this.mini(o.ship === true ? r() * 4 | 0 : o.ship)); return this; },
  /* sehr einfaches Beiboot, Länge rund 2, vorwärts +z */
  mini(t = 0) {
    const q = this.rec; this.rec = null; if (t === 0) { this.loft('hull', 'hex', [[-1, .3, .24], [0, .36, .28], [1, .08, .06]]); this.box('glass', .28, .1, .3, [0, .22, .3]); this.wing('acc', [.3, 0, -.3], .8, [.95, -.05, -.7], .3, .1); }
    else if (t === 1) { this.box('hull', .7, .5, 1.6, [0, 0, -.1]); this.box('acc', .74, .14, .4, [0, .1, -.3]); this.loft('glass', 'box', [[.7, .3, .18], [1, .2, .1]]); this.cyl('hull2', .16, .16, 1.2, [.5, -.1, -.3], undefined, true, 8); }
    else if (t === 2) { this.cyl('hull2', .3, .3, 1.5, [0, 0, -.2], undefined, false, 10); this.sph('glass', .28, [0, .04, .62], [1, 1, 1], false, 10); for (const s of [0, 1, 2]) this.box('acc', .06, .5, .5, [Math.sin(s * 2.09) * .4, Math.cos(s * 2.09) * .4, -.6], [0, 0, -s * 2.09]); }
    else { this.loft('hull', 'box', [[-1, .24, .2], [.6, .3, .24], [1, .2, .1]]); this.box('hull3', .5, .4, .5, [0, -.36, -.5]).box('acc', .5, .4, .5, [0, -.36, .08]); this.wing('hull2', [.2, .1, -.6], .4, [.6, .5, -.8], .2, .06); }
    this.cyl('jet', .17, .17, .03, [0, 0, -1.02], undefined, false, 8); this.rec = q; return this;
  },
  /* Hangar: Öffnung nach +z, Mitte bei p */
  bay(p, rot, w, h, l, o = {}) {
    return this.at(p, rot, 1, () => { const t = Math.min(w, h) * .14; for (const s of [1, -1]) { this.box('hull', w + t * 2, t, l, [0, s * (h + t) / 2, -l / 2]); this.box('hull', t, h, l, [s * (w + t) / 2, 0, -l / 2]); this.box('acc', t * .5, h + t * 2, t * .5, [s * (w / 2 + t), 0, .01]); for (let i = 0; i < 6; i++) this.box('run', .025, .02, .05, [s * w * .42, -h / 2 + .015, -l * (.05 + i * .15)]); } const q = this.rec; this.rec = null; this.box('dark', w, h, .04, [0, 0, -l]); this.box('hull2', w, .02, l, [0, -h / 2 + .01, -l / 2]); this.box('amb', w * .8, .03, l * .7, [0, h / 2 - .02, -l * .5]); this.wins([[-w * .45, -h * .1, -l + .03], [w * .45, -h * .1, -l + .03], [w * .45, h * .4, -l + .03], [-w * .45, h * .4, -l + .03]], Math.max(3, w / .1 | 0), 2, { c: [0, 0, -l - 1] }); if (o.ship !== false) this.at([w * .05, -h * .22, -l * .5], [0, .1, 0], Math.min(w, h) * .3, () => this.mini(this.r() * 4 | 0)); this.rec = q; });
  },
  /* liegender oder stehender Tank mit Bändern */
  tank(p, R, L, o = {}) { const rot = o.ax === 'x' ? [0, 0, Math.PI / 2] : o.ax === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]; return this.at(p, rot, 1, () => { const m = o.m || 'hull', e = L / 2 - R * .5; this.lathe(m, [[.02, -L / 2], [R * .6, -L / 2 + R * .14], [R, -e], [R, e], [R * .6, L / 2 - R * .14], [.02, L / 2]], { n: o.n || 18, dens: .8 }); for (const y of [-e * .8, 0, e * .8]) this.ring(o.trim || 'hull2', 'sq', R * 1.02, R * .05, R * .06, { c: [0, y, 0], n: 18, det: false }); this.vcyl('metal', R * .16, R * .2, R * .2, [0, L / 2 + R * .06, 0], false, 8); this.bar('metal', [R * 1.08, -e, 0], [R * 1.08, e, 0], R * .05); }); },
  /* Rohrleitung mit Muffen */
  pipe(pts, r, m = 'metal', o = {}) { this.sweep(m, o.fine ? 'r12' : 'r8', pts, r, { n: o.n || (pts.length - 1) * 5, det: false, mir: o.mir, ten: o.ten }); for (const p of [pts[0], pts[pts.length - 1]]) this.sph('hull2', r * 1.5, p, [1, 1, 1], o.mir, 8); return this; },
  /* durchhängendes Kabel */
  cable(p, q, sag, r = .012, m = 'dark') { const c = V3.mid(p, q); c[1] -= sag; return this.sweep(m, 'r6', [p, V3.add(V3.mid(p, c), [0, -sag * .25, 0]), c, V3.add(V3.mid(q, c), [0, -sag * .25, 0]), q], r, { n: 10, det: false }); },
  /* Solarflügel in der x-z-Ebene, von p aus in Richtung +x */
  solar(p, rot, L, W, o = {}) { return this.at(p, rot, 1, () => { const n = o.n || Math.max(2, Math.round(L / (W * .7))), g = L / n; this.truss([0, 0, 0], [L, 0, 0], W * .1, { m: 'metal' }); for (let i = 0; i < n; i++) for (const s of [1, -1]) { this.box('solar', g * .88, .012, W * .42, [(i + .5) * g, 0, s * W * .28]); this.box('hull2', g * .94, .02, .014, [(i + .5) * g, 0, s * W * .5]); this.box('hull2', .016, .022, W * .44, [(i + .03) * g, 0, s * W * .28]); this.box('metal', g * .88, .016, .008, [(i + .5) * g, .002, s * W * .28]); } }); },
  /* Kran mit Ausleger, schwenkt langsam */
  crane(p, H, L, o = {}) { this.truss(p, V3.add(p, [0, H, 0]), H * .09, { m: o.m || 'acc' }); const w = new Kit(5); w.truss([-L * .28, 0, 0], [L, 0, 0], H * .08, { m: o.m || 'acc' }); w.box('hull2', L * .16, H * .1, H * .12, [-L * .24, -H * .02, 0]); w.box('hull', H * .12, H * .12, H * .12, [0, -H * .06, 0]); w.bar('dark', [L * .8, 0, 0], [L * .8, -H * .5, 0], .006); w.box('hull3', H * .16, H * .12, H * .12, [L * .8, -H * .55, 0]); w.bar('metal', [0, H * .16, 0], [L * .9, .02, 0], .005); w.bar('metal', [0, 0, 0], [0, H * .16, 0], .012); this.sub(w, V3.add(p, [0, H, 0]), { sway: o.sway || .7, ph: this.r() * 6, sp: .16 }); return this; },
  dishAt(p, rot, r) { return this.at(p, rot, 1, () => this.dish([0, 0, 0], r)); },
  sub(kit, p, d = {}) { this.subs.push(Object.assign({ kit, p: this.tp(p) }, d)); return this; },
  /* Pendler auf geschlossener Bahn */
  shuttle(pts, T, t = 0, s = .13) { const w = new Kit(t); w.at([0, 0, 0], null, s, () => w.mini(t)); this.subs.push({ kit: w, p: pts[0], path: new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...this.tp(p))), true), T, ph: this.r() }); return this; },
  /* leuchtende Projektionsfläche (Zylinderstreifen) */
  holo(R, y, h, a0, a1, c = [0, 0, 0]) { const g = new THREE.CylinderGeometry(R, R, h, 40, 1, true, a0, a1 - a0), n = g.toNonIndexed(); n.userData.raw = true; const uv = n.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * Math.max(1, Math.round((a1 - a0) * R / h / 6))); return this.add('holo', n, [c[0], c[1] + y, c[2]], undefined, false, true); },
  /* ganzen Schiffsrumpf einschweißen */
graft(id, p, rot, sc, map = {}) { const o = [this.mounts, this.engines, this.lights, this.subs, this.map]; this.mounts = []; this.engines = []; this.lights = []; this.subs = []; this.map = map; this.at(p, rot, sc, () => SHIP_KITS[id](this)); [this.mounts, this.engines, this.lights, this.subs, this.map] = o; return this; },
  /* Felsbrocken */
  rock(p, r, sc = [1, 1, 1], seed = 1, det = 4, m = 'rock') { const g = new THREE.IcosahedronGeometry(1, det), q = g.attributes.position, R = U.rng(seed + 5), ax = Array.from({ length: 8 }, () => V3.unit([R() - .5, R() - .5, R() - .5])), am = ax.map(() => R() * 9); for (let i = 0; i < q.count; i++) { const v = [q.getX(i), q.getY(i), q.getZ(i)]; let d = 1; ax.forEach((a, j) => { const k = V3.dot(v, a); d += Math.sin(k * (3 + j * 1.4) + am[j]) * .075 - (k > .7 ? (k - .7) * 1.05 : 0); }); q.setXYZ(i, v[0] * d * r * sc[0], v[1] * d * r * sc[1], v[2] * d * r * sc[2]); } const n = g.index ? g.toNonIndexed() : g; n.userData.raw = true; Kit.auto(n, .5); return this.add(m, n, p, undefined, false, true); },
  /* Kuppel aus Glas mit Rippen */
  dome(p, R, o = {}) { const h = o.h || 1, [x, y, z] = p, n = o.n || 10; this.lathe(o.m || 'glass', Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [Math.max(.004, Math.cos(a) * R), Math.sin(a) * R * h]; }), { c: p, n: 20, det: false }); for (let i = 0; i < n; i++) { const a = i / n * TAU; this.sweep(o.rib || 'hull2', 'sq', Array.from({ length: 5 }, (_, k) => { const b = k / 4 * Math.PI / 2 * .97; return [x + Math.cos(a) * Math.cos(b) * R * 1.01, y + Math.sin(b) * R * h * 1.01, z + Math.sin(a) * Math.cos(b) * R * 1.01]; }), R * .018, { n: 7, det: false }); } for (const b of [.02, .45, .85]) this.ring(o.rib || 'hull2', 'sq', R * Math.cos(b) * 1.01, R * .02, R * .02, { c: [x, y + Math.sin(b) * R * h, z], n: 24, det: false }); if (o.leaf) for (let i = 0; i < o.leaf; i++) { const a = this.r() * 6.3, q = Math.sqrt(this.r()) * R * .72; this.ico('leaf', R * (.1 + this.r() * .16), [x + Math.cos(a) * q, y + R * .1, z + Math.sin(a) * q], [1, 1.1, 1], undefined, false, 1); } return this; },
  /* Membran zwischen zwei Kantenzügen mit Rippen */
  film(A, B, o = {}) { const v = []; for (let i = 0; i < A.length - 1; i++) v.push(...A[i], ...A[i + 1], ...B[i + 1], ...A[i], ...B[i + 1], ...B[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.userData.raw = true; this.add('film', g, undefined, undefined, o.mir); const r = o.r || .012, m = o.m || 'metal'; for (let i = 0; i < A.length; i++) { this.bar(m, A[i], B[i], r * .8, r * .5, o.mir, 4); if (i) { this.bar(m, A[i - 1], A[i], r * 1.5, r * 1.5, o.mir, 5); this.bar(m, B[i - 1], B[i], r * .6, r * .6, o.mir, 4); } if (i && o.veins !== false) for (let k = 1; k < 4; k++) this.bar(m, V3.mid(A[i - 1], B[i - 1], (k + (i % 2 ? .3 : 0)) / 4), V3.mid(A[i], B[i], (k + (i % 2 ? 0 : .3)) / 4), r * .32, r * .32, o.mir, 3); } return this; },
});

/* ---------- Werkstoffe ---------- */
Object.assign(Tex, {
  solar() { return this.make('solar', 256, 256, (g, W) => { const r = U.rng(3); g.fillStyle = '#0b1c44'; g.fillRect(0, 0, W, W); for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { g.fillStyle = `rgb(${14 + r() * 18 | 0},${34 + r() * 26 | 0},${84 + r() * 60 | 0})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } g.strokeStyle = 'rgba(190,210,240,.5)'; g.lineWidth = 1; for (let i = 0; i < 32; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8, W); g.stroke(); } }, true); },
  holo() { return this.make('holo', 1024, 128, (g, W, H) => { const r = U.rng(8); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.font = '700 44px Rajdhani, "Arial Narrow", Arial'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; let x = 10; for (const s of ['CHRONIT ▲ 1.512', 'ERZ ▼ 61', 'LUXUS ▲ 704', 'WASSER ▲ 24', 'MEDIZIN ▼ 418']) { g.fillText(s, x, 36, 196); x += 204; } g.beginPath(); let y = 96; g.moveTo(0, y); for (let i = 0; i <= W; i += 12) { y = U.clamp(y + (r() - .5) * 18, 70, 122); g.lineTo(i, y); } g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < W; i += 16) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(i, 122 - r() * 34, 9, 40); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < H; i += 4) g.fillRect(0, i, W, 1.5); }); },
  haut() { return this.make('haut', 256, 256, (g, W) => { const r = U.rng(12); g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, W, W); for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(${r() < .5 ? '255,255,255' : '30,30,30'},.13)`; g.lineWidth = .6 + r() * 1.6; g.beginPath(); const x = r() * W, y = r() * W, a = r() * 6.3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); } }); },
});
Mat.run = { value: 0 };
Mat.more = {
  win: () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.18, .62), vertexColors: true }),
  jet: c => new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(1.7) }),
  amb: () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, .6) }),
  solar: () => { const t = Tex.solar().clone(); t.needsUpdate = true; t.repeat.set(2.2, 2.2); return new THREE.MeshStandardMaterial({ map: t, roughness: .22, metalness: .75, envMapIntensity: 1.5 }); },
  leaf: () => { const t = Tex.rock().clone(); t.needsUpdate = true; t.repeat.set(3, 3); return new THREE.MeshStandardMaterial({ color: new THREE.Color(.12, .34, .08), map: t, bumpMap: t, bumpScale: .04, roughness: .95, metalness: 0, vertexColors: true }); },
  film: c => { const t = Tex.haut().clone(); t.needsUpdate = true; t.repeat.set(1.4, 1.4); return new THREE.MeshStandardMaterial({ color: c, map: t, emissive: c.clone().multiplyScalar(.22), roughness: .28, metalness: .3, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 }); },
  holo: c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { m: { value: Tex.holo() }, c: { value: c.clone().multiplyScalar(1.6) }, t: Mat.run }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform vec3 c;uniform float t;void main(){float a=texture2D(m,vec2(v.x+t*.02,v.y)).r+.07;gl_FragColor=vec4(c*a,a);}' }),
  /* Lauflichter: Phase aus dem Ort, damit ein Lichtpunkt über die Bahn wandert */
  run: () => new THREE.ShaderMaterial({ uniforms: { t: Mat.run }, vertexShader: 'varying float p;void main(){p=position.x*.9+position.y*.7+position.z*1.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float p;uniform float t;void main(){float k=pow(1.-fract(t*.9-p*.55),5.);gl_FragColor=vec4(vec3(1.,.62,.24)*(.35+k*3.4),1.);}' }),
};
