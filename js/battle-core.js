'use strict';
/* EventEternity – Rundentaktik auf dem Hexfeld. Reine Spiellogik ohne Grafik.
   Darstellung hängt sich über den Hook `fx(type, data)` ein (darf ein Promise liefern). */

const PIP_W = [.3, .5, .72, .92, 1.12];
const TERRAIN = {
  rock: { name: TR('Asteroid'), tip: TR('Blockiert Flug und Schusslinie.') },
  debris: { name: TR('Trümmerfeld'), tip: TR('Deckung: 15 % schwerer zu treffen. Durchflug kostet +1 Bewegung.') },
  gas: { name: TR('Gasschleier'), tip: TR('20 % schwerer zu treffen, aber Schilde laden hier nicht.') },
  riss: { name: TR('Zeitriss'), tip: TR('Wer hier seinen Zug beginnt: +2 Bewegung, +25 % Waffenenergie, −6 % Hülle.') },
};

/* Gefechtsbilanz: je Schiff und Waffe Schüsse, Treffer, Schaden, Abschüsse. Gilt für alle Kampfarten, angezeigt von UI.bilanz */
const Bilanz = {
  von: u => u.bil || (u.bil = { W: {}, sh: 0, hu: 0 }),
  zeile(u, w) { const W = this.von(u).W; return W[w.name] || (W[w.name] = { name: w.name, type: w.type, ab: 0, tr: 0, scha: 0, k: 0 }); },
  schuss(u, w, n = 1) { if (u) this.zeile(u, w).ab += n; }, treffer(u, w, n = 1) { if (u) this.zeile(u, w).tr += n; },
  /* vor dem Abzug aufrufen: Schaden über die Resthülle hinaus zählt nicht */
  schaden(by, w, t, sh, hu) { sh = Math.min(sh, Math.max(0, t.sh)); const tot = hu >= t.hp && t.hp > 0; hu = Math.min(hu, Math.max(0, t.hp)); const B = this.von(t); B.sh += sh; B.hu += hu; if (by && (by.side === 'e') !== (t.side === 'e')) { const Z = this.zeile(by, w); Z.scha += sh + hu; if (tot) Z.k++; } },
  /* Zäune, Zusammenstöße, Zeitrisse: erlitten, aber keiner Waffe zugerechnet */
  umwelt(u, sh, hu) { const B = this.von(u); B.sh += sh; B.hu += Math.min(hu, Math.max(0, u.hp - 1)); },
};

class Battle {
  constructor(cfg) {
    this.cfg = cfg; this.R = cfg.R || 8; this.units = []; this.terrain = new Map(); this.round = 0; this.over = null; this.killed = []; this.flee = 0;
    this.obj = cfg.obj || { type: 'destroy' }; this.fx = cfg.fx || (() => {}); this.diff = cfg.diff || .78; this.logs = [];
    this.genTerrain(cfg.map || 'asteroid');
    this.spawn(cfg.player || [], 'p'); this.spawn(cfg.allies || [], 'a'); this.spawn(cfg.enemies || [], 'e');
    this.makeOrder();
  }
  log(t, c) { this.logs.push([t, c]); this.fx('log', { t, c }); }
  isFoe(a, b) { return (a.side === 'e') !== (b.side === 'e'); }
  alive(side) { return this.units.filter(u => u.hp > 0 && (!side || (side === 'e' ? u.side === 'e' : u.side !== 'e'))); }

  genTerrain(kind) {
    const T = { open: [3, 3, 0, 0], asteroid: [15, 8, 0, 0], debris: [6, 20, 0, 0], gas: [6, 2, 5, 0], riss: [8, 4, 1, 5], station: [5, 8, 0, 0] }[kind] || [10, 6, 0, 0];
    const free = () => { for (let i = 0; i < 80; i++) { const h = U.pick(this.disk || (this.disk = HEX.disk(this.R))); const x = HEX.pos(h.q, h.r).x; if (Math.abs(x) < this.R * .85 && !this.terrain.has(HEX.key(h.q, h.r))) return h; } return null; };
    const put = (h, t) => { if (h && Math.max(Math.abs(h.q), Math.abs(h.r), Math.abs(h.q + h.r)) <= this.R) this.terrain.set(HEX.key(h.q, h.r), t); };
    for (let i = 0; i < T[0]; i++) { const h = free(); put(h, 'rock'); if (h && U.chance(.3)) put(HEX.step(h, U.int(0, 5)), 'rock'); }
    for (let i = 0; i < T[1]; i++) put(free(), 'debris');
    for (let i = 0; i < T[2]; i++) { const h = free(); if (!h) continue; put(h, 'gas'); for (let d = 0; d < 6; d++) if (U.chance(.7)) { const n = HEX.step(h, d); if (!this.terrain.has(HEX.key(n.q, n.r))) put(n, 'gas'); } }
    for (let i = 0; i < T[3]; i++) put(free(), 'riss');
  }
  spawn(list, side, atEdge) {
    const left = side !== 'e', R = this.R;
    const cand = HEX.disk(R).filter(h => { const x = HEX.pos(h.q, h.r).x / Math.sqrt(3); return left ? x < -R * .62 && x > -R * .95 : x > R * .62 && x < R * .95; });
    for (const s of list) {
      const u = this.makeUnit(s.ship || s, side, s);
      const vip = s.vip && side !== 'e';
      let opts = cand.filter(h => this.free(h, u, u.rad));
      if (vip) { const c = HEX.disk(R).filter(h => { const x = HEX.pos(h.q, h.r).x / Math.sqrt(3); return x > -R * .55 && x < -R * .1 && this.free(h, u, u.rad); }); if (c.length) opts = c; }
      if (!opts.length) opts = HEX.disk(R).filter(h => this.free(h, u, u.rad));
      opts.sort((a, b) => Math.abs(HEX.pos(a.q, a.r).z) - Math.abs(HEX.pos(b.q, b.r).z));
      const h = opts[Math.floor(U.rnd() * Math.min(opts.length, 8))] || { q: 0, r: 0 };
      u.q = h.q; u.r = h.r; u.f = left ? 0 : 3; this.units.push(u);
      if (atEdge) this.fx('spawn', { u });
    }
  }
  makeUnit(ship, side, extra = {}) {
    const st = Ships.stats(ship), H = HULLS[ship.hull], P = extra.pilot || {};
    const hpMax = st.hull, shMax = Math.round(st.shield * (1 + (P.sh || 0)));
    return {
      id: U.uid('b'), ship, side, name: extra.name || ship.name, hull: ship.hull, H, pilot: P.name || null, vip: !!extra.vip, boss: !!extra.boss, rad: ship.hull === 'kathedrale' ? 1 : 0,
      hp: side === 'e' ? hpMax : U.clamp(Math.round(ship.hp || hpMax), 1, hpMax), hpMax, sh: shMax, shMax, shDown: 0, regen: st.regen, hullRegen: st.hullRegen, arm: st.arm, move: st.move, tc: st.tc, eva: st.eva + (P.eva || 0), acc: st.acc + (P.aim || 0), crit: st.crit, wcap: st.wcap,
      dmgK: side === 'e' ? this.diff : 1, pips: { w: 2, s: 2, e: 2 }, mp: 0, en: 0, q: 0, r: 0, f: 0, moved: 0,
      weapons: ship.w.map((w, i) => w ? Object.assign(Ships.weapon(w), { slot: i, cdLeft: 0, ammoLeft: WEAPONS[w.id].ammo || Infinity }) : null).filter(Boolean),
      abil: [{ id: 'drift', name: TR('Fluglage-Assistent aus'), cd: 3, cdLeft: 0, usesLeft: Infinity, tip: TR('Dreht das Schiff ohne Kosten in eine beliebige Richtung.') }].concat(ship.u.filter(x => x && UTILS[x].act).map(x => Object.assign({ id: x, cdLeft: 0, usesLeft: UTILS[x].act.uses || Infinity }, UTILS[x].act))),
      pd: ship.u.includes('punktabwehr'), sub: { antrieb: Math.round(hpMax * .28), waffen: Math.round(hpMax * .28), schild: Math.round(hpMax * .28) }, eff: {}, drift: false,
    };
  }
  makeOrder() { this.order = this.units.slice().sort((a, b) => (b.move * 4 + b.eva + (b.side === 'p' ? 2 : 0)) - (a.move * 4 + a.eva + (a.side === 'p' ? 2 : 0))); this.idx = -1; }
  inMap(h) { return Math.max(Math.abs(h.q), Math.abs(h.r), Math.abs(h.q + h.r)) <= this.R; }
  unitAt(h) { return this.units.find(u => u.hp > 0 && HEX.dist(u, h) <= u.rad); }
  free(h, self, rad = 0) {
    if (!this.inMap(h) || this.terrain.get(HEX.key(h.q, h.r)) === 'rock') return false;
    for (const u of this.units) if (u !== self && u.hp > 0 && HEX.dist(u, h) <= u.rad + rad) return false;
    if (rad) for (let d = 0; d < 6; d++) { const n = HEX.step(h, d); if (!this.inMap(n)) return false; }
    return true;
  }
  los(a, b) { for (const h of HEX.line(a, b)) if (this.terrain.get(HEX.key(h.q, h.r)) === 'rock') return false; return true; }

  /* ---- Bewegung: Zustände (q,r,f) ---- */
  reach(u, mp = u.mp) {
    const best = new Map(), k = s => s.q + ',' + s.r + ',' + s.f, start = { q: u.q, r: u.r, f: u.f, c: 0, prev: null };
    best.set(k(start), start); const open = [start];
    const tcost = .5 + u.tc * .5;
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].c < open[bi].c) bi = i;
      const s = open.splice(bi, 1)[0]; if (best.get(k(s)) !== s) continue;
      const next = [];
      for (const d of [0, 1, 5]) { const f = (s.f + d) % 6, h = HEX.step(s, f); if (this.free(h, u, u.rad)) next.push({ q: h.q, r: h.r, f, c: s.c + 1 + (d ? u.tc : 0) + (this.terrain.get(HEX.key(h.q, h.r)) === 'debris' ? 1 : 0), prev: s }); }
      for (const d of [1, 5]) next.push({ q: s.q, r: s.r, f: (s.f + d) % 6, c: s.c + tcost, prev: s });
      for (const n of next) { if (n.c > mp + 1e-6) continue; const o = best.get(k(n)); if (!o || o.c > n.c + 1e-6) { best.set(k(n), n); open.push(n); } }
    }
    return best;
  }
  path(s) { const p = []; while (s.prev) { p.unshift({ q: s.q, r: s.r, f: s.f }); s = s.prev; } return p; }
  async moveTo(u, state) {
    const p = this.path(state); if (!p.length) return;
    u.mp = Math.max(0, Math.round((u.mp - state.c) * 100) / 100); u.moved += p.filter((x, i) => i ? x.q !== p[i - 1].q || x.r !== p[i - 1].r : x.q !== u.q || x.r !== u.r).length;
    const from = { q: u.q, r: u.r, f: u.f }; u.q = state.q; u.r = state.r; u.f = state.f;
    await this.fx('move', { u, from, path: p });
    if (this.obj.type === 'escape' && u.side === 'p' && this.isExit(u)) { u.escaped = true; }
    this.check();
  }
  isExit(h) { return HEX.pos(h.q, h.r).x / Math.sqrt(3) > this.R * .8; }

  /* ---- Zug ---- */
  applyPips(u) {
    const fr = u.eff.stasis ? .3 : 1;
    const broken = u.sub.antrieb <= 0;
    u.mpMax = u.move ? Math.max(1, Math.round((u.move + u.pips.e - 2) * fr * (broken ? .5 : 1)) + (u.eff.boost || 0) + (u.eff.riss ? 2 : 0)) : 0;
    u.enMax = Math.round(u.wcap * PIP_W[u.pips.w] * (u.eff.emp ? .5 : 1) * (u.eff.riss ? 1.25 : 1));
    if (!u.acted) { u.mp = u.mpMax; u.en = u.enMax; }
  }
  async startTurn(u) {
    u.acted = false; u.moved = 0; u.eff.dodge = 0; u.eff.boost = 0; u.eff.riss = this.terrain.get(HEX.key(u.q, u.r)) === 'riss';
    for (const w of u.weapons) { w.fired = false; if (w.cdLeft) w.cdLeft--; } for (const a of u.abil) if (a.cdLeft) a.cdLeft--;
    if (u.shDown) { if (--u.shDown === 0 && u.sub.schild > 0) { u.sh = Math.round(u.shMax * .25); await this.fx('shieldup', { u }); } }
    else if (this.terrain.get(HEX.key(u.q, u.r)) !== 'gas' && u.sub.schild > 0) u.sh = Math.min(u.shMax, Math.round(u.sh + u.shMax * (u.regen + .015) * u.pips.s / 2));
    if (u.hullRegen && u.hp < u.hpMax) { u.hp = Math.min(u.hpMax, Math.round(u.hp + u.hpMax * u.hullRegen)); }
    if (u.eff.riss) { u.hp = Math.max(1, Math.round(u.hp - u.hpMax * .06)); this.log(TR`${u.name} gleitet durch den Zeitriss.`, 'ith'); }
    this.applyPips(u);
    await this.fx('turn', { u });
  }
  endTurn(u) { u.eff.stasis = false; u.eff.emp = false; u.eff.riss = false; }
  /* Liefert nächsten Akteur oder null bei Ende */
  async next() {
    if (this.over) return null;
    for (;;) {
      this.idx++;
      if (this.idx >= this.order.length || this.round === 0) { this.round++; this.idx = 0; await this.newRound(); if (this.over) return null; }
      const u = this.order[this.idx];
      if (u && u.hp > 0 && !u.escaped) { await this.startTurn(u); return u; }
    }
  }
  async newRound() {
    if (this.round > 1) {
      if (this.flee > 0 && --this.flee === 0) { this.end({ win: false, fled: true }); return; }
      if (this.obj.type === 'survive' && this.round > this.obj.n) { this.end({ win: true }); return; }
      for (const w of this.cfg.waves || []) if (w.round === this.round) { this.spawn(w.units, 'e', true); this.order = this.order.concat(this.units.filter(u => !this.order.includes(u))); this.log(w.txt || TR('Neue Kontakte auf dem Schirm.'), 'bad'); }
      if (this.round > 40) { this.end({ win: false, fled: true }); return; }
    }
    await this.fx('round', { n: this.round });
  }
  end(r) { if (!this.over) { this.over = r; r.round = this.round; } }
  check() {
    if (this.over) return true;
    const mine = this.units.filter(u => u.side === 'p'), foes = this.alive('e');
    if (this.units.some(u => u.vip && u.hp <= 0)) this.end({ win: false, vip: true });
    else if (!mine.some(u => u.hp > 0)) this.end({ win: false });
    else if (this.obj.type === 'boss') { if (!this.units.some(u => u.boss && u.hp > 0)) this.end({ win: true }); }
    else if (this.obj.type === 'escape') { if (mine.some(u => u.escaped) && mine.every(u => u.hp <= 0 || u.escaped)) this.end({ win: true }); else if (!foes.length) this.end({ win: true }); }
    else if (!foes.length && !(this.cfg.waves || []).some(w => w.round > this.round)) this.end({ win: true });
    else if (!foes.length && this.obj.type === 'destroy') { const w = this.cfg.waves.find(w => w.round > this.round); if (w) w.round = this.round + 1; }
    return !!this.over;
  }

  /* ---- Feuer ---- */
  rear(u, t) { return HEX.off(t, t.f, u) > 119 && t.move > 0; }
  canFire(u, w, t, from = u, f = u.f) {
    if (w.fired) return TR('schon abgefeuert'); if (w.cdLeft) return TR('lädt nach'); if (w.ammoLeft <= 0) return TR('keine Munition'); if (w.en > u.en) return TR('zu wenig Energie');
    const d = Math.max(1, HEX.dist(from, t) - t.rad); if (d < w.r[0]) return TR('zu nah'); if (d > w.r[1]) return TR('außer Reichweite');
    if (HEX.off(from, f, t) > ARC[w.arc].deg) return TR('außerhalb des Feuerwinkels'); if (!this.los(from, t)) return TR('kein Schussfeld'); return null;
  }
  hitChance(u, w, t, sub, from = u) {
    const d = HEX.dist(from, t) - t.rad, cell = this.terrain.get(HEX.key(t.q, t.r));
    let c = w.acc + u.acc - (u.sub.waffen <= 0 ? 22 : 0);
    let ev = t.eva + (t.pips.e - 2) * 5 + (t.eff.dodge || 0); if (t.sub.antrieb <= 0 || t.eff.stasis) ev *= .3; if (this.rear(from, t)) ev *= .3;
    c -= ev * .8; c -= Math.max(0, d - (w.r[0] + w.r[1]) / 2) * 4; if (cell === 'debris') c -= 15; if (cell === 'gas') c -= 20; if (sub) c -= 14;
    if (w.type === 'expl' && t.eff.dodge) c -= 30;
    return U.clamp(Math.round(c), 8, 97);
  }
  /* Aufteilung eines Treffers auf Schild/Hülle */
  split(w, t, raw) {
    const D = DTYPE[w.type], sp = 1 - .09 * (t.pips.s - 2); let hullRaw = 0, sh = 0;
    if (t.sh > 0) { const p = raw * w.pierce; const s = (raw - p) * D.sh * sp; sh = Math.min(t.sh, s); hullRaw = p + Math.max(0, s - t.sh) / (D.sh * sp); } else hullRaw = raw;
    let hu = hullRaw * D.hu; if (hu > 0 && !w.ap) hu = Math.max(hu * .35, hu - t.arm); return { sh, hu };
  }
  expected(u, w, t, sub, from = u) {
    let raw = w.dmg * u.dmgK * (this.rear(from, t) ? 1.3 : 1), c = this.hitChance(u, w, t, sub, from) / 100;
    if (w.type === 'expl' && this.pdFor(t)) c *= .5;
    const one = this.split(w, t, raw); return { chance: c, sh: Math.min(t.sh, one.sh * w.shots * c), hu: Math.max(0, (one.hu * (sub ? .6 : 1)) * w.shots * c + (one.sh * w.shots * c > t.sh ? (one.sh * w.shots * c - t.sh) * .8 : 0)) };
  }
  pdFor(t) { return this.units.some(x => x.hp > 0 && x.pd && !this.isFoe(x, t) && HEX.dist(x, t) <= 1); }
  async fire(u, w, t, sub) {
    if (this.canFire(u, w, t)) return false;
    u.acted = true; w.fired = true; u.en -= w.en; if (w.cd) w.cdLeft = w.cd + 1; w.ammoLeft--;
    const chance = this.hitChance(u, w, t, sub), rear = this.rear(u, t), shots = [], pd = w.type === 'expl' && this.pdFor(t);
    for (let i = 0; i < w.shots; i++) {
      const s = { hit: U.rnd(100) < chance, sh: 0, hu: 0, crit: false, pd: false };
      if (s.hit && pd && U.chance(.5)) { s.hit = false; s.pd = true; }
      if (s.hit) { s.crit = U.rnd(100) < u.crit + w.crit; s.raw = w.dmg * U.rnd(.85, 1.15) * u.dmgK * (s.crit ? 1.6 : 1) * (rear ? 1.3 : 1); }
      shots.push(s);
    }
    this.schuetze = u; Bilanz.schuss(u, w, shots.length); Bilanz.treffer(u, w, shots.filter(s => s.hit).length);
    const apply = s => { if (s.hit && t.hp > 0) this.damage(t, w, s, sub); };
    await this.fx('fire', { u, w, t, shots, apply, rear });
    for (const s of shots) if (!s.done) apply(s);
    if (w.eff === 'stasis' && shots.some(s => s.hit) && t.hp > 0) { t.eff.stasis = true; this.log(TR`${t.name}: Zeitfluss gestört.`, 'ith'); }
    if (w.aoe && shots.some(s => s.hit)) for (const o of this.units) if (o !== t && o !== u && o.hp > 0 && HEX.dist(o, t) === 1) this.damage(o, w, { raw: w.dmg * .4 * u.dmgK }, null);
    const sum = shots.reduce((a, s) => a + s.sh + s.hu, 0);
    this.log(TR`${u.name} → ${t.name}: ${w.name}, ${shots.filter(s => s.hit).length}/${w.shots} Treffer, ${Math.round(sum)} Schaden${rear ? TR(' (Heck)') : ''}.`, u.side === 'e' ? 'bad' : 'good');
    for (const x of this.units) if (x.hp <= 0 && !x.dead) await this.kill(x, u);
    this.check(); return true;
  }
  damage(t, w, s, sub) {
    s.done = true; const had = t.sh > 0, d = this.split(w, t, s.raw); s.sh = Math.round(d.sh); let hu = d.hu; const vorher = t.sh;
    t.sh = Math.max(0, Math.round(t.sh - d.sh));
    if (had && t.sh <= 0) { t.sh = 0; t.shDown = 3; this.fx('shielddown', { u: t }); }
    if (sub && hu > 0) { const was = t.sub[sub]; t.sub[sub] = Math.max(0, was - hu); hu *= .6; if (was > 0 && t.sub[sub] <= 0) { this.log(TR`${t.name}: ${{ antrieb: TR('Antrieb'), waffen: TR('Waffenleitstand'), schild: TR('Schildgenerator') }[sub]} zerstört.`, t.side === 'e' ? 'good' : 'bad'); if (sub === 'schild') { t.sh = 0; t.shDown = 99; } this.fx('subdown', { u: t, sub }); } }
    s.hu = Math.round(hu); Bilanz.schaden(this.schuetze, w, { side: t.side, sh: vorher, hp: t.hp, bil: Bilanz.von(t) }, s.sh, s.hu); t.hp = Math.max(0, t.hp - s.hu); this.fx('hit', { u: t, s, w });
  }
  async kill(t, by) { t.dead = true; t.hp = 0; this.killed.push({ u: t, by }); if (by) by.kills = (by.kills || 0) + 1; this.log(TR`${t.name} zerstört.`, t.side === 'e' ? 'good' : 'bad'); await this.fx('kill', { u: t }); }

  /* ---- Fähigkeiten ---- */
  canUse(u, a) { return a.cdLeft ? TR`noch ${a.cdLeft} Runden` : a.usesLeft <= 0 ? TR('verbraucht') : a.id === 'drift' && !u.move ? TR('nicht möglich') : null; }
  async use(u, a, tgt) {
    if (this.canUse(u, a)) return false;
    if (a.ally) { tgt = tgt || u; if (this.isFoe(u, tgt) || HEX.dist(u, tgt) > a.range) return false; }
    if (a.foe && (!tgt || !this.isFoe(u, tgt) || HEX.dist(u, tgt) - tgt.rad > a.range)) return false;
    if (a.blink && (!tgt || HEX.dist(u, tgt) > a.blink || !this.free(tgt, u, u.rad))) return false;
    a.cdLeft = a.cd + 1; a.usesLeft--;
    if (a.id === 'schildzelle') { u.sh = Math.min(u.shMax, u.sh + Math.round(u.shMax * .35)); u.shDown = 0; }
    if (a.id === 'duppel') u.eff.dodge = 30;
    if (a.id === 'repdrohnen') { tgt.hp = Math.min(tgt.hpMax, tgt.hp + Math.round(tgt.hpMax * .25)); }
    if (a.id === 'emp') { tgt.eff.emp = true; tgt.sh = Math.max(0, tgt.sh - Math.round(tgt.shMax * .25)); if (!tgt.sh && !tgt.shDown) tgt.shDown = 2; }
    if (a.id === 'nachbrenner') { u.mp += 3; u.mpMax += 3; }
    if (a.id === 'drift') { u.f = tgt.f !== undefined && tgt.q === undefined ? tgt.f : Math.round(((HEX.angle(u, tgt) * 180 / Math.PI + 360) % 360) / 60) % 6; }
    const from = { q: u.q, r: u.r }; if (a.id === 'anker') { u.q = tgt.q; u.r = tgt.r; }
    this.log(`${u.name}: ${a.name}.`, u.side === 'e' ? 'bad' : 'good');
    await this.fx('ability', { u, a, tgt, from }); if (this.obj.type === 'escape' && u.side === 'p' && this.isExit(u)) u.escaped = true; this.check(); return true;
  }

  /* ---- KI ---- */
  value(u, t, e) { let v = e.hu * 1.25 + e.sh; if (e.hu >= t.hp) v += 60; v *= 1 + (1 - t.hp / t.hpMax) * .5; if (t.vip) v *= 1.35; return v; }
  async ai(u) {
    const foes = this.units.filter(t => t.hp > 0 && this.isFoe(u, t) && !t.escaped); if (!foes.length) return;
    const near = Math.min(...foes.map(t => HEX.dist(u, t))), maxR = Math.max(1, ...u.weapons.map(w => w.r[1]));
    u.pips = u.sh < u.shMax * .3 && u.shDown === 0 ? { w: 2, s: 3, e: 1 } : near > maxR + u.move ? { w: 1, s: 1, e: 4 } : near <= maxR - 1 ? { w: 4, s: 1, e: 1 } : { w: 3, s: 1, e: 2 }; this.applyPips(u);
    const ab = id => u.abil.find(a => a.id === id && !this.canUse(u, a));
    let a;
    if ((a = ab('schildzelle')) && u.sh < u.shMax * .35) await this.use(u, a, u);
    if ((a = ab('repdrohnen'))) { const h = this.units.filter(x => x.hp > 0 && !this.isFoe(u, x) && HEX.dist(u, x) <= 3).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0]; if (h && h.hp < h.hpMax * .6) await this.use(u, a, h); }
    if ((a = ab('nachbrenner')) && near > maxR) await this.use(u, a);
    /* Positionswahl */
    let best = null, bs = -1e9; const losC = new Map();
    const los = (s, t) => { const k = s.q + ',' + s.r + t.id; if (!losC.has(k)) losC.set(k, this.los(s, t)); return losC.get(k); };
    for (const s of this.reach(u).values()) {
      let sc = -s.c * .15; const vals = [];
      for (const w of u.weapons) { if (w.cdLeft || w.ammoLeft <= 0) continue; let b = 0; for (const t of foes) { const d = Math.max(1, HEX.dist(s, t) - t.rad); if (d < w.r[0] || d > w.r[1] || HEX.off(s, s.f, t) > ARC[w.arc].deg || !los(s, t)) continue; b = Math.max(b, this.value(u, t, this.expected(u, w, t, null, s))); } if (b) vals.push([b, w.en]); }
      vals.sort((x, y) => y[0] / y[1] - x[0] / x[1]); let en = u.en; for (const [b, e] of vals) if (e <= en) { sc += b; en -= e; }
      let dn = 99; for (const t of foes) { const d = HEX.dist(s, t); dn = Math.min(dn, d - (t.vip ? 2 : 0)); if (d <= 6) { sc -= HEX.off(t, t.f, s) < 40 ? 2.5 : .5; if (HEX.off(s, s.f, t) > 119) sc -= 6; } }
      if (!vals.length) sc -= dn * 4; else sc -= Math.abs(dn - Math.min(4, maxR - 1)) * .8;
      const c = this.terrain.get(HEX.key(s.q, s.r)); if (c === 'debris') sc += 4; if (c === 'gas') sc += 3; if (c === 'riss' && u.hp < u.hpMax * .4) sc -= 8;
      sc += U.rnd(1.2); if (sc > bs) { bs = sc; best = s; }
    }
    if (best && best.prev) { u.acted = true; await this.moveTo(u, best); } if (this.over) return;
    if ((a = ab('emp'))) { const t = foes.filter(t => t.hp > 0 && HEX.dist(u, t) - t.rad <= 4).sort((p, q) => q.wcap - p.wcap)[0]; if (t) await this.use(u, a, t); }
    for (let i = 0; i < 12 && !this.over && u.hp > 0; i++) {
      let bw = null, bt = null, bv = 0;
      for (const w of u.weapons) for (const t of foes) if (t.hp > 0 && !this.canFire(u, w, t)) { const v = this.value(u, t, this.expected(u, w, t)) / (w.en + 1); if (v > bv) { bv = v; bw = w; bt = t; } }
      if (!bw) break; await this.fire(u, bw, bt, null);
    }
    if ((a = ab('duppel')) && near < 6 && u.hp < u.hpMax * .7) await this.use(u, a);
  }
}
