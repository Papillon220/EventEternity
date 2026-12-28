'use strict';
/* EventEternity – 3D-Ansichten: Titel, Sternkarte, System, Hangar, Basis, Hyperraum */

function sunRig(scene, color, dir, amb = .25) { const l = new THREE.DirectionalLight(color, 3.2); l.position.copy(dir).multiplyScalar(50); scene.add(l, l.target); const h = new THREE.HemisphereLight(0x8fb0ff, 0x40281a, amb); scene.add(h); return l; }
function disposeTree(o) { o.traverse(x => { if (x.isMesh && x.material && x.material.isShaderMaterial) x.material.dispose(); if (x.isSprite) x.material.dispose(); }); }

const TitleView = {
  build() {
    const s = this.scene = new THREE.Scene(); this.orbit = new Orbit({ d: 11, yaw: .35, pitch: .06, min: 7, max: 22 }); this.fov = 42;
    const sky = Gfx.sky('title' + Gfx.quality, { a: '#3a1c10', b: '#123048', bh: new THREE.Vector3(0, 1, 0), bd: 4000, dens: .55 }); s.background = sky.tex; s.environment = sky.env; s.add(Gfx.starfield(3000));
    this.hole = Gfx.holePlane(300, { tilt: .13, roll: -.22, stars: true, gain: .42 }); s.add(this.hole); sunRig(s, 0xffb070, new THREE.Vector3(.25, .12, -1), .2).intensity = 2.6; const f = new THREE.DirectionalLight(0x8fb8ff, 1.1); f.position.set(-3, 2, 5); s.add(f);
    this.ships = [['hellebarde', 0, 0, 0], ['falk', -3.6, -1.1, 2.6], ['ornis', -4.4, .8, -2.6]].map(([h, x, y, z]) => { const m = Models.ship(Ships.npc(h, 3, h === 'ornis' ? 'tharsis' : h === 'falk' ? 'freibund' : 'konkordat')); m.position.set(x, y, z); m.userData.base = m.position.clone(); m.userData.thrust = .55; s.add(m); return m; });
  },
  enter() { if (!this.scene) this.build(); this.orbit.snap(); },
  update(dt, t) { const c = Gfx.cam, a = this.orbit; if (!(a.touched > t - 8)) { a.yaw = .85 + Math.sin(t * .05) * .28; a.pitch = .1 + Math.sin(t * .07) * .06; } const d = new THREE.Vector3(); c.getWorldDirection(d); this.hole.position.set(-150, 26, -170).add(c.position); this.hole.lookAt(c.position); this.hole.userData.mat.uniforms.t.value = t; this.ships.forEach((m, i) => { m.position.set(m.userData.base.x, m.userData.base.y + Math.sin(t * .5 + i * 2) * .18, m.userData.base.z); m.rotation.x = Math.sin(t * .4 + i) * .07; Models.animate(m, t + i); }); },
};

const MapView = {
  S: .55,
  pos(id) { const s = SYSTEMS[id]; return new THREE.Vector3(s.x * this.S, Math.sin(s.x * .13 + s.y * .21) * 2.4 * (s.star === 'BH' ? 0 : 1), s.y * this.S); },
  build() {
    const s = this.scene = new THREE.Scene(); this.orbit = new Orbit({ d: 116, tx: -4, ty: 0, tz: 1, yaw: 0, pitch: .95, min: 22, max: 140, pmin: .2, pmax: 1.5, limit: 50 }); this.panRight = true;
    const sky = Gfx.sky('map' + Gfx.quality, { a: '#141c30', b: '#2a1a16', bh: new THREE.Vector3(0, -1, 0), bd: 4000, dens: .4 }); s.background = sky.tex; s.add(Gfx.starfield(1800));
    this.hole = Gfx.holePlane(24, { tilt: .9, gain: .22 }); s.add(this.hole);
    const n = 9000, p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = U.rng(8); for (let i = 0; i < n; i++) { const q = 6 + Math.pow(r(), .7) * 56, arm = i % 3 * 2.094 + q * .075 + (r() - .5) * (r() + .4) * 1.5; p[i * 3] = Math.cos(arm) * q; p[i * 3 + 1] = (r() - .5) * 5 * (1 - q / 80); p[i * 3 + 2] = Math.sin(arm) * q; const h = q / 60, b = (.1 + r() * .35); c[i * 3] = b * (1.1 - h * .7); c[i * 3 + 1] = b * (.6 - h * .1); c[i * 3 + 2] = b * (.35 + h * .7); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.dust = new THREE.Points(g, new THREE.PointsMaterial({ size: .8, map: Tex.glow(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.add(this.dust); this.dyn = new THREE.Group(); s.add(this.dyn);
  },
  enter() { if (!this.scene) this.build(); this.orbit.snap(); this.refresh(); },
  refresh() {
    if (!this.scene) return;
    disposeTree(this.dyn); this.dyn.clear(); Gfx.clearLabels(); const here = G.loc.sys, route = this.sel && this.sel !== here ? Game.route(here, this.sel) : null, inR = (a, b) => route && route.some((x, i) => i && ((route[i - 1] === a && x === b) || (route[i - 1] === b && x === a)));
    for (const [a, b] of LANES) { if (!Game.seen(a) && !Game.seen(b)) continue; if ((SYSTEMS[a].locked || SYSTEMS[b].locked) && !G.flags.horizont) continue; const A = this.pos(a), B = this.pos(b), hot = inR(a, b), d = A.distanceTo(B), m = new THREE.Mesh(new THREE.CylinderGeometry(hot ? .16 : .05, hot ? .16 : .05, d - 2.2, 6), new THREE.MeshBasicMaterial({ color: hot ? new THREE.Color(3, 1.5, .5) : new THREE.Color(.22, .28, .36), transparent: true, opacity: hot ? 1 : .8 })); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); this.dyn.add(m); }
    const marks = Game.markers();
    for (const id in SYSTEMS) {
      const S = SYSTEMS[id]; if (S.locked && !G.flags.horizont) continue; const P = this.pos(id), seen = Game.seen(id), vis = G.known[id] && G.known[id].v, st = STARS[S.star];
      if (S.star !== 'BH') { const c = seen ? st.color : 0x445066, a = Models.glow(c, seen ? 3.6 : 1.8), b = Models.glow(0xffffff, seen ? 1 : .5); a.position.copy(P); b.position.copy(P); this.dyn.add(a, b); }
      if (seen && S.fac) { const h = Models.glow(FACTIONS[S.fac].color, 17); h.material.opacity = .16; h.position.copy(P); this.dyn.add(h); }
      if (seen) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, Math.abs(P.y) + 3, 4), new THREE.MeshBasicMaterial({ color: 0x3a4658, transparent: true, opacity: .5 })); l.position.set(P.x, P.y - (Math.abs(P.y) + 3) / 2, P.z); this.dyn.add(l); }
      if (!seen) continue; const mk = marks[id], lab = Gfx.label(`<b>${seen ? S.name : TR('Unkartiert')}</b>${mk ? `<i class="mk ${mk}">${mk === 'story' ? '◆' : mk === 'base' ? '⌂' : '◇'}</i>` : ''}${G.base.raid && id === 'kairos' ? '<i class="mk bad">!</i>' : ''}`, P, 'sys' + (id === here ? ' here' : '') + (id === this.sel ? ' sel' : '') + (vis ? '' : ' dim'), () => UI.mapSelect(id)); if (seen && S.fac) lab.el.style.setProperty('--fc', FACTIONS[S.fac].color);
    }
    const R = new THREE.Mesh(new THREE.TorusGeometry(1.7, .06, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, .6) })); R.position.copy(this.pos(here)); R.rotation.x = Math.PI / 2; this.dyn.add(R); this.ring = R;
  },
  update(dt, t) { this.dust.rotation.y = t * .004; this.hole.quaternion.copy(Gfx.cam.quaternion); this.hole.userData.mat.uniforms.t.value = t; this.hole.userData.mat.uniforms.tilt.value = U.clamp(this.orbit.c ? this.orbit.c[5] : .9, .1, 1.3); if (this.ring) this.ring.scale.setScalar(1 + Math.sin(t * 3) * .12); },
};

const SystemView = {
  fov: 42, objs: {}, rockR: .9,
  layout(sysId) {
    const S = SYSTEMS[sysId], r = U.rng(sysId + 'lay'), L = {}; let orb = STARS[S.star].size + 20, last = null; const pl = S.pois.filter(p => p.t === 'planet' || p.t === 'gas');
    for (const p of pl) { const a = r() * 6.283, R = p.t === 'gas' ? 5.4 : p.big ? 4 : 2.6 + r() * 1.1; L[p.id] = { pos: new THREE.Vector3(Math.cos(a) * orb, (r() - .5) * 3, Math.sin(a) * orb), r: R, orb }; if (!last) last = L[p.id]; orb += 19 + r() * 6; }
    for (const p of S.pois) if (!L[p.id]) { if (p.t === 'belt') { const a = r() * 6.283; L[p.id] = { pos: new THREE.Vector3(Math.cos(a) * orb, 0, Math.sin(a) * orb), r: 1.6, orb }; orb += 14; } else if ((p.t === 'station' || p.t === 'basis') && last) { const out = last.pos.clone().normalize(), side = new THREE.Vector3(-out.z, .12, out.x); L[p.id] = { pos: last.pos.clone().addScaledVector(side, last.r + 4.4).addScaledVector(out, -2.2), r: 1.5 }; } else { const a = r() * 6.283; L[p.id] = { pos: new THREE.Vector3(Math.cos(a) * (orb - 4), 3 + r() * 5, Math.sin(a) * (orb - 4)), r: p.t === 'ruine' && p.big ? 2.3 : 1.4 }; if (p.t === 'horizont') L[p.id] = { pos: new THREE.Vector3(38, 2, 26), r: 2 }; } }
    this.maxOrb = orb; return L;
  },
  /* freier Platz mit Abstand zu allen festen Orten */
  dynPos(id) { const r = U.rng(id); let best = null, bd = -1e9; for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = 24 + r() * (this.maxOrb - 24), pos = new THREE.Vector3(Math.cos(a) * d, (r() - .5) * 14, Math.sin(a) * d); let m = 1e9; for (const k in this.L) m = Math.min(m, pos.distanceTo(this.L[k].pos) - this.L[k].r * (this.L[k].r > 4.5 ? 3 : 1)); if (m > bd) { bd = m; best = pos; } if (m > 9) break; } return { pos: best, r: 1 }; },
  enter() { this.load(G.loc.sys); },
  load(id) {
    if (this.scene && this.sysId === id) { this.refresh(); return; } if (this.scene) disposeTree(this.scene);
    this.sysId = id; const S = SYSTEMS[id], s = this.scene = new THREE.Scene(), St = STARS[S.star]; Gfx.rp.scene = s; Gfx.dress(s, id); s.add(Gfx.starfield(2600, 1800, U.hash(id))); this.orbit = this.orbit || new Orbit({ d: 60, pitch: .32, yaw: 1, min: 4, max: 240, auto: .012 }); Gfx.orbit = this.orbit;
    this.L = this.layout(id); this.anim = []; this.moons = []; this.objs = {}; if (S.star !== 'BH') { this.star = Gfx.star(S.star); s.add(this.star); } else { this.star = null; const h = this.hole = Gfx.holePlane(150, { tilt: .2, stars: true }); s.add(h); }
    const pl = new THREE.PointLight(St.light, 2.6, 0, 0); s.add(pl); s.add(new THREE.HemisphereLight(0x7f9fd8, 0x30201a, .22));
    for (const p of S.pois) {
      const l = this.L[p.id], g = new THREE.Group(), front = Math.atan2(-l.pos.x, -l.pos.z) + 1.35; /* Schauseite zur Ankunftskamera, s. focus() */ g.position.copy(l.pos); s.add(g); this.objs[p.id] = g;
      if (l.orb && p.t !== 'belt') { const o = new THREE.Mesh(new THREE.RingGeometry(l.orb - .035, l.orb + .035, 200), new THREE.MeshBasicMaterial({ color: 0x5a7090, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })); o.rotation.x = Math.PI / 2; s.add(o); }
      if (p.t === 'planet' || p.t === 'gas') { const q = Gfx.planet(p.pt, l.r, U.hash(p.id), p.city); q.userData.mat.uniforms.sc.value.copy(new THREE.Color(St.light)); g.add(q); this.anim.push((dt, t) => { q.userData.body.rotation.y += dt * .012; q.userData.mat.uniforms.t.value = t; }); if (p.t === 'gas' || U.hash(p.id) % 2) { const m = Gfx.planet('barren', l.r * .2, U.hash(p.id + 'm')); m.userData.mat.uniforms.sc.value.copy(new THREE.Color(St.light)); g.add(m); this.moons.push({ g, m, r: l.r * .2 }); this.anim.push((dt, t) => m.position.set(Math.cos(t * .03 + l.r) * l.r * 2.9, l.r * .5, Math.sin(t * .03 + l.r) * l.r * 2.9)); } }
      else if (p.t === 'station') { const q = Models.station(p.st, S.fac, p.id); q.scale.setScalar(p.big ? .44 : .36); g.add(q); q.rotation.set(.1, front, .05); this.anim.push((dt, t) => Models.spinStation(q, dt, t)); const B = new THREE.Box3().setFromObject(q).getSize(new THREE.Vector3()); this.traffic(g, S.fac, Math.max(B.x, B.z) / 2); }
      else if (p.t === 'wreckst') { const q = Models.station('wreckst', null, p.id); q.scale.setScalar(.42); q.rotation.y = front; g.add(q); this.anim.push((dt, t) => { q.rotation.y += dt * .02; q.rotation.x += dt * .008; Models.spinStation(q, dt, t); }); }
      else if (p.t === 'ruine') { const q = Models.station(p.big ? 'schloss' : 'ruine', null, p.id); q.scale.setScalar(p.big ? .42 : .5); q.rotation.y = front; g.add(q); this.anim.push((dt, t) => Models.spinStation(q, dt, t)); }
      else if (p.t === 'basis') { const q = Models.asteroid(3, 1.7); g.add(q); const b = this.baseMini = new THREE.Group(); b.position.y = 1.15; b.scale.setScalar(.2); g.add(b); this.anim.push((dt, t) => { b.children.forEach(c => Models.spinStation(c, dt, t)); }); }
      else if (p.t === 'belt') { this.belt(l.orb, U.hash(p.id)); const q = Models.asteroid(U.hash(p.id), this.rockR); g.add(q); this.anim.push(dt => { q.rotation.y += dt * .05; q.rotation.x += dt * .02; }); }
    }
    this.sig = new THREE.Group(); s.add(this.sig); this.fleet = new THREE.Group(); s.add(this.fleet); this.props = {}; const e = Fly.edge(); this.fleet.position.copy(e.pos); this.fleet.quaternion.copy(e.q); this.refresh(true);
  },
  belt(R, seed) { const r = U.rng(seed), n = Gfx.quality ? 700 : 260; Models.asteroid(1); const kinds = [Models.asteroid(1), Models.asteroid(2), Models.asteroid(4)], g = new THREE.Group(), o = new THREE.Object3D(); for (const k of kinds) { const m = new THREE.InstancedMesh(k.geometry, k.material, n / 3 | 0); for (let i = 0; i < m.count; i++) { const a = r() * 6.283, q = R + (r() + r() - 1) * 4; o.position.set(Math.cos(a) * q, (r() + r() - 1) * 1.6, Math.sin(a) * q); o.rotation.set(r() * 6, r() * 6, 0); o.scale.setScalar(.05 + Math.pow(r(), 5) * .75); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; g.add(m); } this.scene.add(g); this.anim.push(dt => g.rotation.y += dt * .0012); },
  traffic(g, fac, R0) { const pool = { konkordat: ['hellebarde', 'phalanx', 'karawane'], tharsis: ['sandlaeufer', 'ornis', 'dromedar'], meridian: ['ammonit', 'karawane', 'meduse', 'mantis'], freibund: ['sperling', 'dromedar', 'einsiedler', 'falk'], gilde: ['astrolabium', 'meduse', 'grille'], korsaren: ['korsar', 'rochen', 'sperling', 'falk'] }[fac] || ['sperling']; for (let i = 0; i < 4; i++) { const m = Models.ship(Ships.npc(pool[i % pool.length], 2, fac)); m.scale.setScalar(.09); g.add(m); const a0 = i * 1.7, R = Math.max(2.2, R0 + .3) + i * .5, sp = (.05 + i * .02) * (i % 2 ? 1 : -1); this.anim.push((dt, t) => { const a = a0 + t * sp; m.position.set(Math.cos(a) * R, Math.sin(a * 2 + i) * .5, Math.sin(a) * R); m.rotation.y = -a - Math.PI / 2 * Math.sign(sp) ; Models.animate(m, t); }); } },
  refresh(snap) { if (!this.scene) return;
    if (!this.scene || G.loc.sys !== this.sysId) return; Gfx.clearLabels(); disposeTree(this.sig); this.sig.clear(); const list = Game.pois(this.sysId), mk = Game.poiMarks(this.sysId);
    for (const p of Object.keys(this.objs)) this.objs[p].visible = list.some(x => x.id === p);
    for (const p of list) { let l = this.L[p.id]; if (!l) { l = this.dynPos(p.id); const s = Models.glow({ story: 0xffb040, mission: 0xffd890, ith: 0x59f0e0 }[p.kind] || 0x80b8ff, 2.4); s.position.copy(l.pos); this.sig.add(s); if (G.loc.poi === p.id && !this.props[p.id]) { const o = this.props[p.id] = Fly.prop(p); o.position.copy(l.pos); this.scene.add(o); } if (this.props[p.id]) s.scale.setScalar(1.2); } const known = Game.poiKnown(p), here = G.loc.poi === p.id; const lab = Gfx.label(`<b>${known ? p.n : TR('Unbekanntes Signal')}</b>${mk[p.id] ? `<i class="mk ${mk[p.id]}">◆</i>` : ''}`, l.pos, 'poi' + (here ? ' here' : '') + (UI.poiSel === p.id ? ' sel' : ''), () => UI.poiSelect(p.id)); lab.dy = l.r + .7; }
    for (const id in this.props) if (!list.some(p => p.id === id) && G.loc.poi !== id) { this.scene.remove(this.props[id]); disposeTree(this.props[id]); delete this.props[id]; }
    this.fleet.clear(); const here = this.posOf(G.loc.poi); if (here) { const k = Fly.park(here); this.fleet.position.copy(k.pos); this.fleet.quaternion.copy(k.q); } for (const s of Game.fleet()) { const m = Models.ship(s); m.scale.setScalar(Fly.S); m.userData.thrust = .15; this.fleet.add(m); } Fly.slots(this.fleet.children);
    if (this.baseMini) { this.baseMini.clear(); if (G.base.owned && this.sysId === 'kairos') for (const k in G.base.tiles) { const b = G.base.tiles[k]; if (b.left > 0) continue; const m = Models.building(b.id, b.lvl), t = BASE_TILES[k], p = HEX.pos(t.q, t.r, 1); m.position.set(p.x, 0, p.z); this.baseMini.add(m); } }
    this.focus(UI.poiSel || G.loc.poi, snap);
  },
  posOf(id) { return id ? this.L[id] || (Game.pois(this.sysId).some(p => p.id === id) ? this.dynPos(id) : null) : null; },
  focus(id, snap) { if (!this.scene) return; const l = this.posOf(id); if (l) { this.orbit.to(l.pos, l.r * 3.1 + 5.5); const a = Math.atan2(-l.pos.x, -l.pos.z); this.orbit.yaw = this.nearest(a + .75, this.orbit.yaw); this.orbit.pitch = .2; } else { this.orbit.to({ x: 0, y: 0, z: 0 }, this.maxOrb * 1.5); this.orbit.pitch = .5; } if (snap) this.orbit.snap(); },
  labelsAt() { return Game.pois(this.sysId).map(p => ({ id: p.id, pos: this.posOf(p.id).pos })); },
  click() { Fly.skip(); },
  overview() { if (!this.scene) return; this.orbit.to({ x: 0, y: 0, z: 0 }, this.maxOrb * 1.75); this.orbit.pitch = .62; },
  nearest(a, b) { while (a - b > Math.PI) a -= 6.2832; while (a - b < -Math.PI) a += 6.2832; return a; },
  update(dt, t) { if (this.star) this.star.userData.mat.uniforms.t.value = t; else if (this.hole) { this.hole.quaternion.copy(Gfx.cam.quaternion); this.hole.userData.mat.uniforms.t.value = t; } for (const a of this.anim) a(dt, t); if (this.star) { const c = Gfx.cam, f = this._f || (this._f = new THREE.Vector3()); c.getWorldDirection(f); const q = U.smooth(U.clamp((-f.dot(c.position) / c.position.length() - .15) / .6, 0, 1)); for (const x of this.star.children) if (x.isSprite) { if (x.userData.op === undefined) x.userData.op = x.material.opacity; x.material.opacity = x.userData.op * q; } }
    Fly.idle(t); for (const id in this.props) this.props[id].userData.tick(dt, t); Fly.update(dt, t); for (const m of this.fleet.children) Models.animate(m, t); this.sig.children.forEach((s, i) => s.material.opacity = .5 + .5 * Math.sin(t * 3 + i)); },
};

const HangarView = {
  fov: 34,
  build() {
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color(0x05070a); s.fog = new THREE.Fog(0x05070a, 18, 46); this.orbit = new Orbit({ d: 10, yaw: .8, pitch: .24, min: 2, max: 20, auto: .1, pmin: -.04, pmax: 1.3, ty: 0 });
    const e = new THREE.Scene(); e.background = new THREE.Color(0x0a0d12); const bx = (c, i, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); e.add(m); }; bx(0xe8f0ff, 2.6, 9, .2, 2, 0, 9, 3); bx(0xffc890, 1.5, 9, .2, 1.4, 0, 9, -5); bx(0x80b8ff, 1.1, .2, 6, 9, -11, 2, 0); bx(0xffa050, 1.1, .2, 3, 9, 11, 1, 0); bx(0x15181d, 1, 30, .2, 30, 0, -5, 0); s.environment = Gfx.pm.fromScene(e, .04).texture;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.8, .4, 48), Mat.get('hull', 0x24282e, .8)); const uvfix = g => { const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }; uvfix(f.geometry); f.position.y = -2.2; s.add(f); const g2 = new THREE.Mesh(uvfix(new THREE.CylinderGeometry(24, 24, 18, 48, 1, true)), Mat.get('lit', 0xffffff, 3).clone()); g2.material.side = THREE.BackSide; g2.material.emissiveIntensity = .35; g2.position.y = 5; s.add(g2); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: .35, metalness: .7 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.6; s.add(fl);
    for (const r of [6.45, 4.6]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .7, .22) })); m.rotation.x = Math.PI / 2; m.position.y = -1.98; s.add(m); }
    const k = new THREE.SpotLight(0xffe6c8, 1.7, 60, .3, .8, 0); k.position.set(6, 12, 7); s.add(k, k.target); const k2 = new THREE.SpotLight(0x7fb4ff, .8, 60, .5, .8, 0); k2.position.set(-9, 6, -8); s.add(k2, k2.target); s.add(new THREE.AmbientLight(0x404a5a, .15));
    this.hold = new THREE.Group(); s.add(this.hold);
  },
  enter() { if (!this.scene) this.build(); this.orbit.snap(); if (this.schau) this.exhibit(...this.schau); else if (this.want) this.show(this.want); },
  /* Archiv: ein bis drei Schaustücke nebeneinander, Schiffe im echten Größenverhältnis */
  exhibit(k, ids, col) {
    this.schau = [k, ids, col]; if (!this.scene) return; disposeTree(this.hold); this.hold.clear(); this.hold.scale.setScalar(1); this.m = null; this.list = []; if (Gfx.view === this) Gfx.clearLabels(); const B = new THREE.Box3(), v = new THREE.Vector3(); let z = 0;
    const M = ids.map(id => { let m; if (k === 'h') { const H = HULLS[id]; m = Models.ship({ hull: id, paint: 'werk', w: H.slots.map((q, i) => ({ id: H.ith ? { S: 'splitterstrahl', M: i % 2 ? 'stillefeld' : 'aeonenlanze', L: 'horizont' }[q] : H.turretAll ? { S: 'kuppel', M: 'laserturm' }[q] : { S: 'puls', M: 'strahl', L: 'plasma' }[q] })) }); m.userData.thrust = .05; } else { m = Models.weapon(id); m.scale.setScalar({ S: 2.4, M: 3.1, L: 3.9 }[WEAPONS[id].size]); } m.updateMatrixWorld(true); B.setFromObject(m); B.getSize(v); return { m, id, w: v.z, h: B.max.y, x: v.x, c: (B.max.z + B.min.z) / 2, u: B.min.y }; });
    const L = M.reduce((a, q) => a + q.w, 0) + (M.length - 1) * .7, X = Math.max(...M.map(q => q.x)), HH = Math.max(...M.map(q => q.h - q.u)), f = Math.min(1, 8.6 / Math.max(L, X)); z = -L / 2; for (const q of M.slice().reverse()) { q.m.position.z = z + q.w / 2 - q.c; q.y = k === 'w' ? -(q.h + q.u) / 2 : 0; q.m.position.y = q.y; z += q.w + .7; this.hold.add(q.m); } this.list = M;
    this.hold.scale.setScalar(f); this.hold.position.y = -.25; this.orbit.d = M.length > 1 ? 4.5 + Math.max(L, X * .8) * f * 1.35 : 2.6 + Math.max(X, HH, L * .8) * f * 1.65; if (M.length > 1) { this.orbit.yaw = .55; this.orbit.auto = .04; } else this.orbit.auto = .1;
    if (col && Gfx.view === this) this.list.forEach((q, i) => { this.hold.updateMatrixWorld(true); Gfx.label(`<b><i class="ky" style="background:${col[i]}"></i>${(k === 'h' ? HULLS : WEAPONS)[q.id].name}</b>`, new THREE.Vector3(0, (q.h + q.y + .3) * f - .25, q.m.position.z * f + q.c * f), 'mini'); });
  },
  show(ship) { this.want = ship; this.schau = null; if (!this.scene) return; this.list = null; if (Gfx.view === this) Gfx.clearLabels(); this.hold.scale.setScalar(1); disposeTree(this.hold); this.hold.clear(); const m = this.m = Models.ship(ship); m.userData.thrust = .05; this.hold.add(m); const L = HULLS[ship.hull].len; this.orbit.d = 2.8 + L * 1.5; m.position.y = -.35; },
  update(dt, t) { if (this.list) { this.list.forEach((q, i) => { q.m.position.y = q.y + Math.sin(t * .8 + i) * .04; Models.animate(q.m, t); }); return; } if (this.m) { this.m.position.y = -.35 + Math.sin(t * .8) * .05; Models.animate(this.m, t); } },
};

const BaseView = {
  fov: 38, S: 1.12,
  build() {
    const s = this.scene = new THREE.Scene(); Gfx.dress(s, 'kairos'); s.add(Gfx.starfield(2200, 1800, 5)); this.orbit = new Orbit({ d: 15, yaw: .5, pitch: .72, min: 6, max: 34, pmin: .12, pmax: 1.4, limit: 5, auto: 0 }); this.panRight = true; sunRig(s, 0xffe8c8, new THREE.Vector3(.7, .55, .4), .4).intensity = 2;
    const a = Models.asteroid(5, 1, 0x7a6a5c); a.scale.set(9.4, 6, 9); a.position.y = -5.15; s.add(a); for (let i = 0; i < 16; i++) { const q = Models.asteroid(i, .3 + U.rng(i)() * 1.3), n = i * 2.4; q.position.set(Math.cos(n) * (13 + i * .7), -3 + Math.sin(i * 3) * 6, Math.sin(n) * (13 + i * .7)); s.add(q); }
    this.pl = Gfx.planet('gasgreen', 30, 42); this.pl.position.set(-78, 6, -88); this.pl.userData.mat.uniforms.sun.value.set(300, 220, 180); s.add(this.pl); this.tiles = {}; this.grp = new THREE.Group(); s.add(this.grp);
    const shp = new THREE.CylinderGeometry(1, 1.02, .24, 6); shp.setAttribute('color', new THREE.BufferAttribute(new Float32Array(shp.attributes.position.count * 3).fill(1), 3)); const rim = new THREE.BufferGeometry(); const v = []; for (let i = 0; i <= 6; i++) { const q = i * Math.PI / 3 + Math.PI / 6; v.push(Math.cos(q) * .97, .13, Math.sin(q) * .97); } rim.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    for (const k in BASE_TILES) { const t = BASE_TILES[k], p = HEX.pos(t.q, t.r, this.S), g = new THREE.Group(); g.position.set(p.x, 0, p.z); const m = new THREE.Mesh(shp, Mat.get('hull', 0x3e434b, .5)); m.scale.set(this.S * .97, 1, this.S * .97); g.add(m); const l = new THREE.Line(rim, new THREE.LineBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: .3 })); l.scale.set(this.S, 1, this.S); g.add(l); if (t.dep) { const c = DEPOSITS[t.dep].color, dg = new THREE.Group(), r = U.rng(k); for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(new THREE.OctahedronGeometry(.08 + r() * .14), new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(.55), emissive: c, emissiveIntensity: t.dep === 'chronit' ? .7 : .05, roughness: .55, metalness: 0, envMapIntensity: .4 })), n = r() * 6.28, q = .3 + r() * .5; o.position.set(Math.cos(n) * q, .16, Math.sin(n) * q); o.scale.y = 1.6; dg.add(o); } g.add(dg); g.userData.dep = dg; } g.userData.line = l; s.add(g); this.tiles[k] = g; }
    this.cur = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .02, 6), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false })); this.cur.visible = false; s.add(this.cur);
  },
  enter() { if (!this.scene) this.build(); this.orbit.snap(); this.refresh(); },
  refresh() { if (!this.scene) return; this.grp.clear(); Gfx.clearLabels(); for (const k in BASE_TILES) { const b = G.base.tiles[k], g = this.tiles[k]; if (g.userData.dep) g.userData.dep.visible = !b; g.userData.line.material.opacity = b ? .12 : .34; if (!b) continue; const m = Models.building(b.id, b.lvl); m.position.copy(g.position); m.position.y = .1; if (b.left > 0) { m.scale.y = .25 + .7 * (1 - b.left / b.total); const c = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, 1.3, 6, 3, true), new THREE.MeshBasicMaterial({ color: 0xffa040, wireframe: true, transparent: true, opacity: .4 })); c.position.set(g.position.x, .75, g.position.z); this.grp.add(c); Gfx.label(`<b>${b.left} ${b.left === 1 ? TR('Tag') : TR('Tage')}</b>`, new THREE.Vector3(g.position.x, 1.7, g.position.z), 'mini'); } else if (b.off) Gfx.label(`<b>${TR('⏻ aus')}</b>`, new THREE.Vector3(g.position.x, 1.5, g.position.z), 'mini'); this.grp.add(m); } },
  pick(x, y) { const p = Gfx.planeHit(x, y, .15); if (!p) return null; const h = HEX.fromPos(p.x, p.z, this.S), k = HEX.key(h.q, h.r); return BASE_TILES[k] ? k : null; },
  hover(x, y) { const k = this.pick(x, y); this.cur.visible = !!k || !!UI.tileSel; const q = k || UI.tileSel; if (q) { this.cur.position.copy(this.tiles[q].position); this.cur.position.y = .16; } Gfx.canvas.style.cursor = k ? 'pointer' : ''; },
  click(x, y) { const k = this.pick(x, y); UI.tile(k); },
  leave() { Gfx.canvas.style.cursor = ''; },
  update(dt, t) { this.pl.userData.body.rotation.y += dt * .004; this.pl.userData.mat.uniforms.t.value = t; for (const m of this.grp.children) if (m.userData.anim) Models.spinStation(m, dt, t); this.cur.material.opacity = .22 + Math.sin(t * 4) * .08; },
};

const JumpView = {
  fov: 60,
  build() {
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color(0); this.orbit = null;
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { OCT: 4 }, uniforms: { t: { value: 0 }, as: { value: 1 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: `varying vec2 v;uniform float t,as;uniform vec3 c1,c2;${GLSL.noise}void main(){vec2 p=v*vec2(as,1.);p+=.12*vec2(sin(t*.7),cos(t*.9));float r=length(p),a=atan(p.y,p.x);float z=.55/(r+.03)+t*2.6;float tw=a+z*.12;vec3 q=vec3(cos(tw)*2.,sin(tw)*2.,z*1.1);float n=fbm(q+fbm(q*1.7)*.8);float st=pow(vn(vec3(cos(a)*34.,sin(a)*34.,z*.6)),9.)*1.9;vec3 c=mix(c1,c2,smoothstep(.3,.7,n))*pow(n,2.6)*.62*smoothstep(.0,.6,r);c+=vec3(.7,.85,1.)*st*smoothstep(.08,.7,r);c+=c2*.02/(r*r*3.+.05);gl_FragColor=vec4(c,1.);}` })); this.q.frustumCulled = false; this.q.renderOrder = -9; s.add(this.q); s.add(new THREE.HemisphereLight(0xbfd8ff, 0x3a2a20, 1.2)); const l = new THREE.PointLight(0xffffff, 3, 0, 0); l.position.set(20, 2, 0); s.add(l); this.hold = new THREE.Group(); s.add(this.hold);
  },
  enter() { if (!this.scene) this.build(); this.scene.environment = Gfx.skyFor(G.loc.sys).env; this.hold.clear(); Game.fleet().forEach((x, i) => { const m = Models.ship(x); m.position.set(i ? -2.6 * i : 0, i ? .4 * i : 0, (i % 2 ? 1 : -1) * i * 2.2); m.userData.thrust = 1; this.hold.add(m); }); const S = SYSTEMS[G.loc.sys]; this.q.material.uniforms.c1.value.set(S.fac ? FACTIONS[S.fac].color : '#3a5a9a').multiplyScalar(.6); this.q.material.uniforms.c2.value.set(STARS[S.star].color); },
  update(dt, t) { const u = this.q.material.uniforms; u.t.value = t; u.as.value = Gfx.w / Gfx.h; const c = Gfx.cam, L = HULLS[Game.flag().hull].len; c.position.set(-3.4 - L * 1.5 + Math.sin(t) * .1, 1.2 + L * .2 + Math.sin(t * 1.7) * .06, Math.sin(t * .6) * .8); c.lookAt(6, 0, 0); for (const m of this.hold.children) { m.rotation.x = Math.sin(t * 2 + m.position.z) * .1; m.position.y += Math.sin(t * 9 + m.position.z) * .002; Models.animate(m, t); } },
};
