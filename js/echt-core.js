'use strict';
/* EventEternity – Echtzeitgefecht in der Ebene. Reine Spiellogik ohne Grafik, gleiche Schiffs- und Waffenwerte wie die Rundentaktik.
   Darstellung und Ton hängen sich über fx(type, data) ein. Ebene x/z, Winkel a = atan2(z, x), Längen in Welteinheiten. */

const EK = { HU: 4.2, T: 2.8, AR: 78, EXIT: 62, RUNDE: 12, TPMAX: 6, TPT: 9, V: 1.22 };

/* Verhalten der Waffen in Echtzeit. k: eine Salve der Rundentaktik verteilt sich auf k Auslösungen, n Geschosse mit Abstand gap.
   v Tempo, r Geschossradius, spl Sprengradius, lad Ladezeit, dur Strahldauer, hom Lenkung (rad/s), stoss Rückstoß, streu Streuung */
const WAFFE_RT = {
  puls: { art: 'schuss', n: 2, k: 3, gap: .09, v: 78, r: .35 },
  gatling: { art: 'schuss', n: 4, k: 5, gap: .07, v: 92, r: .25, streu: .03 },
  kuppel: { art: 'schuss', n: 2, k: 4, gap: .11, v: 84, r: .25, abfang: 1 },
  raketen: { art: 'schuss', n: 2, k: 2, gap: .13, v: 56, r: .5, spl: 2.6, rakete: 1, streu: .02 },
  strahl: { art: 'strahl', n: 1, k: 1, dur: 1, dreh: 1.9 },
  multi: { art: 'schuss', n: 3, k: 4, gap: .1, v: 70, r: .4, schub: .9 },
  rail: { art: 'rail', n: 1, k: 1, lad: .42, stoss: 7 },
  lenk: { art: 'schuss', n: 2, k: 2, gap: .2, v: 40, r: .5, spl: 2, hom: 3, rakete: 1 },
  ion: { art: 'schuss', n: 1, k: 2, v: 48, r: 1, ion: 1 },
  laserturm: { art: 'schuss', n: 2, k: 3, gap: .16, v: 82, r: .3 },
  plasma: { art: 'schuss', n: 1, k: 1, lad: .3, v: 34, r: 1.5, spl: 3.6, stoss: 4, schmelz: 1 },
  torpedo: { art: 'schuss', n: 1, k: 1, v: 25, r: .9, spl: 7, hom: .9, rakete: 2, stoss: 3 },
  batterie: { art: 'schuss', n: 5, k: 2, gap: .06, v: 64, r: .5, streu: .09, stoss: 1.2, schub: 1.3 },
  lanze: { art: 'strahl', n: 1, k: 1, lad: .5, dur: 1.2, dreh: .8, durch: 1 },
  splitterstrahl: { art: 'schuss', n: 2, k: 3, gap: .12, v: 86, r: .3, hom: 1.3 },
  aeonenlanze: { art: 'strahl', n: 1, k: 1, dur: .7, dreh: 2.6, altern: 1 },
  stillefeld: { art: 'schuss', n: 1, k: 1, v: 42, r: .8, feld: 1 },
  horizont: { art: 'schuss', n: 1, k: 1, lad: .6, v: 19, r: 1.4, loch: 1, stoss: 6 },
};
for (const k in WAFFE_RT) if (WAFFE_RT[k].v) WAFFE_RT[k].v *= EK.V;
const ARC_RT = { 1: .3, 2: 1.2, 3: Math.PI };

/* Ladungen: in der Taktikpause je Waffe wählbar. dmg/en/per/n sind Faktoren */
const LADUNG = {
  therm: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'brand', name: TR('Brennlinse'), dmg: .8, tip: TR('−20 % Schaden. Setzt Hüllen ohne Schild für 5 Sekunden in Brand.') }, { id: 'ueber', name: TR('Überlast'), dmg: 1.45, en: 1.75, tip: TR('+45 % Schaden, +75 % Energieverbrauch.') }],
  kin: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'hart', name: TR('Hartkern'), per: 1.2, ap: 1, tip: TR('Panzerung wirkt nicht. Feuert 20 % langsamer.') }, { id: 'schrap', name: TR('Schrapnell'), n: 2, dmg: .62, streu: .15, rw: .75, abfang: 1, tip: TR('Breiter Fächer mit 25 % weniger Reichweite. Zerlegt Raketen im Flug.') }],
  expl: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'schwarm', name: TR('Schwarmkopf'), n: 3, dmg: .34, hom: 3.4, tip: TR('Teilt jeden Gefechtskopf in drei kleine, die ihr Ziel selbst suchen.') }, { id: 'emp', name: TR('EMP-Kopf'), sh: 3.4, hu: .3, stoer: .9, tip: TR('Reißt Schilde nieder und unterbricht kurz das Feuer. Kaum Schaden an der Hülle.') }],
  plasma: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'fach', name: TR('Streuladung'), n: 4, dmg: .3, streu: .24, vk: 1.25, tip: TR('Vier kleinere Ladungen im Fächer.') }],
  ion: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'kask', name: TR('Kaskade'), dmg: .8, spring: 2, tip: TR('−20 % Schaden. Springt auf bis zu zwei weitere Gegner über.') }],
  ith: [{ id: 'std', name: TR('Standard'), tip: TR('Unverändert.') }, { id: 'zeit', name: TR('Zeitnadel'), dmg: .85, lahm: 1.6, tip: TR('−15 % Schaden. Getroffene Schiffe werden für kurze Zeit langsam.') }],
};

/* Taktische Geräte: kosten Taktikpunkte, ort = Zielpunkt auf der Karte nötig */
const GERAET = {
  koeder: { name: TR('Täuschboje'), tp: 1, tip: TR('Zieht 8 Sekunden lang Feuer und Lenkwaffen auf sich.') },
  nebel: { name: TR('Partikelschleier'), tp: 1, ort: 1, r: 10, tip: TR('Wolke für 11 Sekunden: Lenkwaffen verlieren ihr Ziel, Treffer streifen meist nur.') },
  minen: { name: TR('Minenfeld'), tp: 2, ort: 1, r: 7, tip: TR('Fünf Minen, die auf Gegner warten.') },
  schwere: { name: TR('Schwerefalle'), tp: 2, ort: 1, r: 14, tip: TR('Zieht Gegner und Geschosse 5 Sekunden lang zu einem Punkt.') },
  drohnen: { name: TR('Kampfdrohnen'), tp: 3, tip: TR('Zwei Drohnen kämpfen 18 Sekunden an deiner Seite.') },
  schlag: { name: TR('Fernschlag'), tp: 4, ort: 1, r: 9, tip: TR('Nach 2,5 Sekunden schlägt am Zielpunkt ein schwerer Gefechtskopf ein. Er unterscheidet nicht zwischen Freund und Feind.') },
};
const BEFEHL = { frei: { name: TR('Freie Jagd'), tip: TR('Jedes Schiff sucht sich sein Ziel selbst.') }, ziel: { name: TR('Mein Ziel'), tip: TR('Alle greifen dein Ziel an.') }, schutz: { name: TR('Deckung'), tip: TR('Bleiben bei dir und bekämpfen, was dir nahe kommt.') }, halt: { name: TR('Abstand halten'), tip: TR('Feuern aus großer Entfernung und weichen aus.') } };

/* Hindernisse mit eigener Wirkung. hp und dmg sind Anteile der mittleren Schiffshülle im Gefecht */
const OBJEKT = {
  tank: { name: TR('Treibstofftank'), r: 1.6, hp: .1, dmg: .5, spl: 11 },
  pylon: { name: TR('Zaunpylon'), r: 1.3, hp: .28 },
  wache: { name: TR('Geschützplattform'), r: 2.3, hp: .55, dmg: .035, rw: 30, nah: 10 },
};
const KAPSEL = { schild: TR('Schildladung'), energie: TR('Energiezelle'), taktik: TR('Taktikpunkt') };

const wdiff = (a, b) => { const d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); };
/* y gibt es nur im Raumgefecht (raum-core.js); in der Ebene fehlt es und zählt als 0 */
const dist2 = (a, b) => Math.hypot(a.x - b.x, (a.y || 0) - (b.y || 0), a.z - b.z);
/* Schnitt zweier Strecken: Anteil auf der ersten oder null */
const schnitt = (ax, az, bx, bz, cx, cz, dx, dz) => { const rx = bx - ax, rz = bz - az, sx = dx - cx, sz = dz - cz, n = rx * sz - rz * sx; if (Math.abs(n) < 1e-9) return null; const t = ((cx - ax) * sz - (cz - az) * sx) / n, u = ((cx - ax) * rz - (cz - az) * rx) / n; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null; };

class Echt {
  constructor(cfg) {
    this.cfg = cfg; this.units = []; this.killed = []; this.over = null; this.time = 0; this.flee = 0; this.diff = cfg.diff || .74; this.fx = cfg.fx || (() => {});
    this.obj = cfg.obj || { type: 'destroy' }; this.waves = (cfg.waves || []).map(w => Object.assign({}, w, { zeit: (w.round - 1) * EK.RUNDE })); this.auto = false; this.befehl = 'frei';
    this.P = []; this.minen = []; this.zonen = []; this.koeder = []; this.drohnen = []; this.schlaege = []; this.felsen = []; this.felder = []; this.tp = 3; this.tpT = 0; this.objekte = []; this.zaeune = []; this.strudel = []; this.wracks = []; this.kapseln = []; this.autof = false; this.schutz = { leicht: .55, normal: .75, schwer: .92 }[cfg.stufe] || .75; this.fehl = { leicht: .1, normal: .065, schwer: .035 }[cfg.stufe] || .065;
    this.gelaende(cfg.map || 'asteroid'); this.spawn(cfg.player || [], 'p'); this.spawn(cfg.allies || [], 'a'); this.spawn(cfg.enemies || [], 'e'); this.staerken();
    this.ich = this.units.find(u => u.side === 'p') || null; if (this.ich) this.ich.tgt = this.naechster(this.ich);
  }
  get round() { return 1 + Math.floor(this.time / EK.RUNDE); }
  log(t, c) { this.fx('log', { t, c }); }
  isFoe(a, b) { return (a.side === 'e') !== (b.side === 'e'); }
  lebt(u) { return u && u.hp > 0 && !u.escaped; }
  foes(u) { return this.units.filter(t => this.lebt(t) && this.isFoe(u, t)); }
  alive(side) { return this.units.filter(u => u.hp > 0 && (!side || (side === 'e' ? u.side === 'e' : u.side !== 'e'))); }

  /* ---------- Aufbau ---------- */
  gelaende(kind) {
    /* Felsen, Trümmer, Gas, Zeitrisse, dann Tanks, Wracks, Zäune, Geschütze, Strudel */
    const T = { open: [5, 0, 0, 0, 5, 1, 1, 1, 0], asteroid: [14, 2, 0, 0, 4, 0, 0, 1, 0], debris: [5, 5, 0, 0, 5, 3, 1, 1, 0], gas: [5, 1, 5, 0, 4, 1, 0, 1, 0], riss: [6, 1, 1, 4, 3, 1, 0, 0, 2], station: [5, 3, 0, 0, 5, 1, 2, 2, 0] }[kind] || [10, 2, 0, 0, 4, 1, 0, 1, 0];
    const frei = r => { for (let i = 0; i < 60; i++) { const a = U.rnd(6.283), d = Math.sqrt(U.rnd()) * EK.AR * .92, p = { x: Math.cos(a) * d, z: Math.sin(a) * d }; if (Math.abs(p.x) > 33 && Math.abs(p.x) < 58 && Math.abs(p.z) < 26) continue; if (this.felsen.concat(this.felder, this.objekte, this.strudel).every(f => dist2(f, p) > f.r + r + 3)) return p; } return null; };
    for (let i = 0; i < T[5]; i++) { const L = U.rnd(13, 18), p = frei(L * .5); if (!p) continue; const a = U.rnd(3.14), W = Object.assign(p, { L, a, r: 2.3, art: U.int(0, 2) }), n = Math.ceil(L / 3.4); this.wracks.push(W); for (let j = 0; j < n; j++) { const s = (j / (n - 1) - .5) * (L - 4); this.felsen.push({ x: p.x + Math.cos(a) * s, z: p.z + Math.sin(a) * s, r: 2.3, vx: 0, vz: 0, id: 'w' + i + j, wrack: W }); } }
    const obj = (art, p) => { const O = Object.assign({ obj: 1, art, id: 'o' + this.objekte.length, name: OBJEKT[art].name, vx: 0, vz: 0, r: OBJEKT[art].r, hp: 1, hpMax: 1, side: null, a: U.rnd(6.28), q: 0, ct: 0, zuend: 0 }, p); this.objekte.push(O); return O; };
    for (let i = 0; i < T[6]; i++) { const l = U.rnd(15, 21), p = frei(l * .5); if (!p) continue; const a = U.rnd(3.14), c = Math.cos(a) * l / 2, s = Math.sin(a) * l / 2; this.zaeune.push({ a: obj('pylon', { x: p.x + c, z: p.z + s }), b: obj('pylon', { x: p.x - c, z: p.z - s }) }); }
    for (let i = 0; i < T[7]; i++) { const p = frei(4); if (p) obj('wache', p); } for (let i = 0; i < T[8]; i++) { const p = frei(11); if (p) this.strudel.push(Object.assign(p, { r: 13, strudel: 1 })); }
    for (let i = 0; i < T[0]; i++) { const r = U.pick([2, 2.6, 3.4, 4.6, 6.2]), p = frei(r); if (p) this.felsen.push(Object.assign(p, { r, vx: U.rnd(-.35, .35), vz: U.rnd(-.35, .35), id: 'f' + i })); }
    for (let i = 0; i < T[4]; i++) { const p = frei(2); if (p) { obj('tank', p); if (U.chance(.35)) obj('tank', { x: p.x + U.rnd(3.4, 4.4), z: p.z + U.rnd(-1.5, 1.5) }); } }
    for (const [t, n, r0, r1] of [['debris', T[1], 6, 9], ['gas', T[2], 9, 14], ['riss', T[3], 4, 5.5]]) for (let i = 0; i < n; i++) { const r = U.rnd(r0, r1), p = frei(r); if (p) this.felder.push(Object.assign(p, { r, t })); }
  }
  /* Haltbarkeit der Hindernisse richtet sich nach den beteiligten Schiffen */
  staerken() { const L = this.units.filter(u => !u.fest && !u.boss), M = this.M = U.clamp(L.reduce((a, u) => a + u.hpMax, 0) / Math.max(1, L.length), 50, 1500); for (const o of this.objekte) o.hp = o.hpMax = OBJEKT[o.art].hp * M; for (const f of this.felsen) f.hp = f.wrack ? Infinity : Math.pow(f.r / this.RK, 2.1) * .03 * M; }
  spawn(list, side, neu) {
    const links = side !== 'e', n = list.length, neue = [];
    list.forEach((s, i) => {
      const u = this.einheit(s.ship || s, side, s); let x = links ? -44 : 44, z = (i - (n - 1) / 2) * (9 + u.L * .4); if (side === 'a') { x = -30 + U.rnd(-4, 4); z += 14 * (i % 2 ? 1 : -1); } if (u.vip) { x = -22; z = U.rnd(-6, 6); }
      if (neu) { const a = U.rnd(-1, 1), m = this.ich || { x: 0, z: 0 }; x = U.clamp(m.x + 48 * Math.cos(a), -66, 66); z = U.clamp(m.z + 48 * Math.sin(a), -44, 44); if (Math.hypot(x, z) > EK.AR - 6) { const k = (EK.AR - 6) / Math.hypot(x, z); x *= k; z *= k; } }
      if (u.fest) { x = U.rnd(-34, -8); z = U.rnd(-24, 24); }
      u.x = x + U.rnd(-2, 2); u.z = z; u.a = links ? 0 : Math.PI; this.raeume(u);
      this.units.push(u); neue.push(u); if (neu) this.fx('spawn', { u });
    }); return neue;
  }
  /* Ist der Platz p für u frei von Felsen, Geräten, Strudeln, Zeitrissen, Zäunen und Schiffen? */
  platzFrei(u, p) { const fern = (q, r) => dist2(q, p) > r + u.r; return Math.hypot(p.x, p.z) < EK.AR - u.r - 2 && this.felsen.every(f => fern(f, f.r + 1)) && this.objekte.every(o => o.hp <= 0 || fern(o, o.r + 1)) && this.strudel.every(s => fern(s, s.r)) && this.felder.every(f => (f.t !== 'riss' && !(f.glut > 0)) || fern(f, f.r)) && this.zaeune.every(z => fern({ x: (z.a.x + z.b.x) / 2, z: (z.a.z + z.b.z) / 2 }, dist2(z.a, z.b) / 2)) && this.units.every(v => v === u || !this.lebt(v) || fern(v, v.r)); }
  /* belegten Startplatz gegen den nächsten freien tauschen */
  raeume(u) { if (this.platzFrei(u, u)) return; for (let q = 0; q < 240; q++) { const a = U.rnd(6.283), k = 3 + q * .2, p = { x: u.x + Math.cos(a) * k, z: u.z + Math.sin(a) * k }; if (this.platzFrei(u, p)) { u.x = p.x; u.z = p.z; return; } } }
  einheit(ship, side, extra) {
    const u = Battle.prototype.makeUnit.call(this, ship, side, extra), H = u.H, L = (2.2 + H.len * 1.1) * (u.rad ? 1.5 : 1);
    Object.assign(u, { x: 0, z: 0, vx: 0, vz: 0, a: 0, av: 0, L, W: L * .55, r: L * .36, fest: !u.move, en: u.wcap * .75, enMax: u.wcap, still: 9, thr: 0, tgt: null, sub_: null, dashT: 0, zaunT: 0, ctl: { thr: 0, turn: 0, dir: null, mv: null, f1: false, f2: false, drift: false, aim: null }, eff: { stasis: 0, lahm: 0, stoer: 0, dodge: 0, boost: 0, alt: 0, brand: 0, nebel: 0, riss: 0, dash: 0, zug: 0 }, brandD: 0, hc: 0, ki: { t: U.rnd(.4), brk: 0, bd: 0, seite: U.chance(.5) ? 1 : -1, w: U.rnd(6.28) } });
    u.vmax = u.move ? 6 + 2 * u.move : 0; u.dreh = u.move ? (u.tc >= 1 ? 1.6 : u.tc > 0 ? 2.3 : 3.1) + u.eva * .012 : (u.H.turretAll ? 0 : 1);
    u.weapons.forEach((w, i) => { const R0 = WAFFE_RT[w.id], R = side === 'e' && R0.v ? Object.assign({}, R0, { v: R0.v / EK.V }) : R0; /* Geschosse der Gegner sind langsamer, damit Ausweichen lohnt */ Object.assign(w, { R, t: U.rnd(.3), q: 0, qt: 0, lad: 0, b: null, mod: 0, idx: i, ammoLeft: w.ammoLeft === Infinity ? Infinity : w.ammoLeft * R.k, rw: w.r[1] * EK.HU, grp: w.arc === 3 ? 0 : w.ammo || w.cd || w.size === 'L' ? 2 : 1, muz: null });
      if (side === 'e' && (ship.npcLvl || 0) >= 3 && U.chance(.3)) w.mod = U.int(1, LADUNG[w.type].length - 1); });
    if (!u.weapons.some(w => w.grp === 1)) for (const w of u.weapons) if (w.grp === 2) w.grp = 1;
    for (const a of u.abil) { a.t = 0; a.dauer = a.cd * 4; } u.abil = u.abil.filter(a => a.id !== 'drift'); return u;
  }

  /* ---------- Zielwahl und Richten ---------- */
  naechster(u, max = 1e9) { let b = null, bd = max; for (const t of this.foes(u)) { const d = dist2(u, t) - t.r; if (d < bd) { bd = d; b = t; } } return b; }
  /* nächstes Ziel der Reihe nach, geordnet nach Entfernung */
  zielWeiter(u) { const L = this.foes(u).sort((a, b) => dist2(u, a) - dist2(u, b)); if (!L.length) return null; const i = L.indexOf(u.tgt); return u.tgt = L[(i + 1) % L.length]; }
  sicht(a, b) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; for (const f of this.felsen) { const s = ((f.x - a.x) * dx + (f.z - a.z) * dz) / d; if (s < 0 || s > d) continue; if (Math.abs((f.x - a.x) * dz - (f.z - a.z) * dx) / d < f.r * .9) return false; } return !this.zaunZw(a, b); }
  /* aktiver Energiezaun zwischen zwei Punkten */
  zaunAn(z) { return z.a.hp > 0 && z.b.hp > 0; }
  zaunZw(a, b) { for (const z of this.zaeune) if (this.zaunAn(z) && z.a !== b && z.b !== b && schnitt(a.x, a.z, b.x, b.z, z.a.x, z.a.z, z.b.x, z.b.z) !== null) return z; return null; }
  vorhalt(u, t, v) { const dx = t.x - u.x, dz = t.z - u.z; if (!v) return Math.atan2(dz, dx); const wx = (t.vx || 0) - u.vx * .35, wz = (t.vz || 0) - u.vz * .35, a = wx * wx + wz * wz - v * v, b = 2 * (dx * wx + dz * wz), c = dx * dx + dz * dz, D = b * b - 4 * a * c; let s = Math.sqrt(c) / v; if (D > 0 && Math.abs(a) > 1e-3) { const q = Math.sqrt(D), s1 = (-b - q) / (2 * a), s2 = (-b + q) / (2 * a); s = Math.min(s1 > 0 ? s1 : 9, s2 > 0 ? s2 : 9); if (s > 3) s = Math.hypot(dx, dz) / v; } return Math.atan2(dz + wz * s, dx + wx * s); }
  /* liegt das (vorgehaltene) Ziel höchstens lim neben dem Bug? */
  imWinkel(u, t, v, lim) { return Math.abs(wdiff(this.vorhalt(u, t, v), u.a)) < lim; }
  zielFuer(u, w) { if (w.grp === 0 || u.ki.an) { const t = u.tgt; if (this.lebt(t) || (t && t.koeder && t.t > 0)) if (dist2(u, t) - (t.r || 1) < w.rw && this.imWinkel(u, t, 0, ARC_RT[w.arc] + .05)) return t; if (w.arc === 3) return this.naechster(u, w.rw); return t; } return u.tgt; }
  /* Schusswinkel: freies Zielen, sonst Vorhalt auf das Ziel, begrenzt durch den Drehbereich der Waffe */
  richt(u, w) {
    const lim = ARC_RT[w.arc], c = u.ctl; let g = null; const v = w.R.art === 'schuss' ? w.R.v : 0;
    if (c.aim !== null && !u.ki.an && w.grp !== 0) { g = c.aim; } else { const t = this.zielFuer(u, w); if (t && (t.koeder || this.lebt(t))) { g = this.vorhalt(u, t, v); if (u.ki.an) g += Math.sin(this.time * 1.7 + u.ki.w) * (u.side === 'e' ? this.fehl : .045); if (Math.abs(wdiff(g, u.a)) > lim + (w.arc === 1 ? .05 : .25)) g = null; } }
    if (g === null) return u.a; return u.a + U.clamp(wdiff(g, u.a), -lim, lim);
  }
  muendung(u, w) { const m = w.muz || [u.L * .34, (w.idx % 2 ? 1 : -1) * u.W * .22 * (w.idx ? 1 : 0)], c = Math.cos(u.a), s = Math.sin(u.a); return { x: u.x + m[0] * c - m[1] * s, z: u.z + m[0] * s + m[1] * c }; }

  /* ---------- Feuer ---------- */
  lad(w) { return LADUNG[w.type][w.mod] || LADUNG[w.type][0]; }
  bereit(u, w) { return w.t <= 0 && !w.q && !w.b && w.lad <= 0 && w.ammoLeft > 0 && w.grp >= 0 && u.eff.stoer <= 0 && u.en >= this.kosten(w); }
  kosten(w) { return w.en / w.R.k * (this.lad(w).en || 1); }
  /* Ladung wechseln: die Waffe lädt kurz nach */
  setLadung(w, i) { if (w.mod === i) return; w.mod = i; w.t = Math.max(w.t, 1.4); }
  ausloesen(u, w) {
    if (!this.bereit(u, w)) return false; const R = w.R, L = this.lad(w); u.en -= this.kosten(w); w.ammoLeft--; w.t = w.tm = EK.T * (1 + (w.cd || 0)) / R.k * (L.per || 1) * (u.sub.waffen <= 0 ? 1.5 : 1);
    if (R.lad) { w.lad = R.lad; this.fx('laden', { u, w }); } else this.start(u, w); return true;
  }
  start(u, w) { const R = w.R; if (R.art === 'strahl') { w.b = { t: R.dur, tick: 0, a: this.richt(u, w), len: w.rw }; Bilanz.schuss(u, w); this.fx('strahl', { u, w }); } else { w.q = R.n; w.qt = 0; } }
  waffe(u, w, dt) {
    if (w.t > 0) w.t -= dt; if (w.lad > 0) { w.lad -= dt; if (w.lad <= 0) this.start(u, w); }
    if (w.q) { w.qt -= dt; while (w.q && w.qt <= 0) { w.R.art === 'rail' ? this.rail(u, w) : this.schuss(u, w); w.q--; w.qt += w.R.gap || .1; } }
    if (w.b) { const b = w.b, R = w.R, z = this.richt(u, w), m = this.muendung(u, w); b.a += U.clamp(wdiff(z, b.a), -R.dreh * dt, R.dreh * dt); b.a = u.a + U.clamp(wdiff(b.a, u.a), -ARC_RT[w.arc], ARC_RT[w.arc]); b.x = m.x; b.z = m.z; const H = this.linie(m, b.a, w.rw, u, R.durch); b.len = H.len; b.hit = H.t.length ? H.t[0] : null; b.t -= dt; b.tick -= dt;
      if (b.tick <= 0) { b.tick += .1; const raw = w.dmg * (this.lad(w).dmg || 1) * .1 / R.dur; if (H.t.length) Bilanz.treffer(u, w, .1 / R.dur); for (const h of H.t) this.treffer(h.u, w, raw, u, { x: h.x, z: h.z, a: b.a, dauer: 1 }); if (H.fels && !H.t.some(h => h.s >= H.len)) this.felsTreffer(H.fels, raw * .7, u); } if (b.t <= 0) w.b = null; }
  }
  schuss(u, w) {
    const R = w.R, L = this.lad(w), n = L.n || 1, m = this.muendung(u, w), g = this.richt(u, w), acc = Math.max(0, 96 - w.acc - u.acc) / 100 * .13 + (R.streu || 0) + (u.sub.waffen <= 0 ? .1 : 0), v = R.v * (L.vk || 1), rw = w.rw * (L.rw || 1);
    for (let i = 0; i < n; i++) {
      const a = g + U.rnd(-1, 1) * acc + (L.streu ? (n > 1 ? (i / (n - 1) - .5) * 2 : 0) * L.streu : L.id === 'schwarm' ? (i - 1) * .5 : 0);
      this.P.push({ x: m.x, z: m.z, a, v, vx: Math.cos(a) * v + u.vx * .35, vz: Math.sin(a) * v + u.vz * .35, t: rw / v * (R.hom && v < 60 ? 1.35 : 1), weg: 0, w, u, side: u.side, dmg: w.dmg * w.shots / (R.k * R.n) * (L.dmg || 1), hom: Math.max(R.hom || 0, L.hom || 0), tgt: this.zielFuer(u, w), r: R.r * (n > 1 ? .75 : 1), L, hp: R.rakete ? (R.rakete > 1 ? 26 : 4) : 0, seed: Math.random() });
    }
    if (R.stoss) { u.vx -= Math.cos(g) * R.stoss; u.vz -= Math.sin(g) * R.stoss; } this.fx('schuss', { u, w, x: m.x, z: m.z, a: g });
  }
  rail(u, w) { const m = this.muendung(u, w), a = this.richt(u, w) + U.rnd(-1, 1) * Math.max(0, 96 - w.acc - u.acc) / 100 * .06, H = this.linie(m, a, w.rw, u, true); Bilanz.schuss(u, w); if (H.t.length) Bilanz.treffer(u, w); for (const h of H.t) this.treffer(h.u, w, w.dmg * (this.lad(w).dmg || 1), u, { x: h.x, z: h.z, a }); if (H.fels) this.felsTreffer(H.fels, w.dmg, u); u.vx -= Math.cos(a) * w.R.stoss; u.vz -= Math.sin(a) * w.R.stoss; this.fx('rail', { u, w, x: m.x, z: m.z, a, len: H.len }); if (this.lad(w).id === 'schrap') for (const h of H.t) this.knall(h.x, h.z, 6, w.dmg * .35, w, u, h.u); }
  /* Strahl gegen Felsen und Gegner; durch = geht durch Schiffe hindurch */
  linie(m, a, len, u, durch) {
    const c = Math.cos(a), s = Math.sin(a), T = []; let fels = null; for (const z of this.zaeune) if (this.zaunAn(z)) { const k = schnitt(m.x, m.z, m.x + c * len, m.z + s * len, z.a.x, z.a.z, z.b.x, z.b.z); if (k !== null) len *= k; } for (const f of this.felsen) { const k = (f.x - m.x) * c + (f.z - m.z) * s, q = Math.abs((f.x - m.x) * s - (f.z - m.z) * c); if (q < f.r && k > 0) { const l = Math.max(0, k - Math.sqrt(f.r * f.r - q * q)); if (l < len) { len = l; fels = f; } } }
    for (const t of this.units.concat(this.koeder, this.objekte)) { if (t.obj ? t.hp <= 0 || (t.side && (t.side === 'e') === (u.side === 'e')) : t.koeder ? t.side === u.side || t.t <= 0 || (t.side !== 'e' && u.side !== 'e') : !this.lebt(t) || !this.isFoe(u, t)) continue; const k = (t.x - m.x) * c + (t.z - m.z) * s; if (k < 0) continue; const q = Math.abs((t.x - m.x) * s - (t.z - m.z) * c), w = wdiff(a, t.a || 0), R = t.obj ? t.r : t.koeder ? 1.4 : Math.hypot(Math.sin(w) * t.L * .5, Math.cos(w) * t.W * .5) + .25; if (q < R) { const e = k - Math.sqrt(R * R - q * q) * .6; if (e < len) T.push({ u: t, s: Math.max(0, e), x: m.x + c * Math.max(0, e), z: m.z + s * Math.max(0, e) }); } }
    T.sort((p, q) => p.s - q.s); if (!durch && T.length) { T.length = 1; len = T[0].s; fels = null; } return { len, t: T, fels };
  }

  /* ---------- Treffer ---------- */
  treffer(t, w, raw, by, o = {}) {
    if (t.obj) { this.objTreffer(t, raw * (by && by.dmgK || 1), by); this.fx('treffer', { t, w, sh: 0, hu: 0, by, x: o.x === undefined ? t.x : o.x, z: o.z === undefined ? t.z : o.z, y: o.y === undefined ? t.y : o.y, d: o.d, a: o.a, dauer: o.dauer }); return; }
    if (t.koeder) { t.hp -= raw; this.fx('treffer', { t, w, sh: 0, hu: 0, x: o.x, y: o.y, z: o.z, d: o.d, a: o.a, dauer: o.dauer }); return; } if (!this.lebt(t)) return;
    const D = DTYPE[w.type], L = o.L || (w.R ? this.lad(w) : {}), k = by ? by.dmgK || 1 : 1; let streif = false, crit = false;
    if (!o.sicher) { const ev = (t.eva + (t.pips.e - 2) * 5 + (t.eff.dodge > 0 ? 35 : 0) + (t.eff.nebel > 0 ? 45 : 0)) * (t.eff.stasis > 0 || t.sub.antrieb <= 0 ? .3 : 1); streif = U.rnd(100) < U.clamp(ev * .8 - ((w.acc || 80) + (by ? by.acc : 0) - 80) * .5, 0, 75); if (streif) raw *= .5; else if (by && U.rnd(100) < by.crit + (w.crit || 0)) { crit = true; raw *= 1.6; } if (t.move && this.vonHinten(t, o)) raw *= 1.3; }
    raw *= k; if (t.side !== 'e') raw *= this.schutz; const sp = 1 - .09 * (t.pips.s - 2), ds = D.sh * sp * (L.sh || 1), dh = D.hu * (L.hu || 1); let sh = 0, hr = raw;
    if (t.sh > 0) { const p = raw * (w.pierce || 0), s = (raw - p) * ds; sh = Math.min(t.sh, s); hr = p + Math.max(0, s - t.sh) / ds; }
    const voll = (w.dmg || raw) * k * D.hu, arm = t.eff.alt > 0 ? t.arm * .35 : t.arm; let hu = hr * dh * (w.ap || L.ap ? 1 : Math.max(.35, (voll - arm) / voll));
    const vor = t.sh; if (sh > 0) { t.sh -= sh; if (t.sh <= .01) { t.sh = 0; t.shDown = 8; this.fx('schildaus', { u: t }); } } t.still = 0;
    const sub = by && by === this.ich ? by.sub_ : null; if (sub && hu > 0 && t.sub[sub] !== undefined) { const was = t.sub[sub]; t.sub[sub] = Math.max(0, was - hu); hu *= .6; if (was > 0 && t.sub[sub] <= 0) { if (sub === 'schild') { t.sh = 0; t.shDown = 1e9; } this.fx('sub', { u: t, sub }); } }
    const R = w.R || {}; if (R.altern) t.eff.alt = 4; if (R.schmelz && hu > 0) { t.eff.alt = Math.max(t.eff.alt, 5); } if (R.ion && t.sh <= 0) t.eff.stoer = Math.max(t.eff.stoer, .5); if (R.ion) t.en = Math.max(0, t.en - t.wcap * .08);
    if (L.id === 'brand' && t.sh <= 0 && !t.H.ith) { t.eff.brand = 5; t.brandD = Math.max(t.brandD, (w.dmg * w.shots) * k * .09); t.brandBy = by; } if (L.stoer) t.eff.stoer = Math.max(t.eff.stoer, L.stoer); if (L.lahm) t.eff.lahm = Math.max(t.eff.lahm, L.lahm);
    if (R.schub && t.move) this.schieb(t, o, R.schub * 5 / t.L);
    Bilanz.schaden(by, w, { side: t.side, sh: vor, hp: t.hp, bil: Bilanz.von(t) }, sh, hu); t.hp -= hu; this.fx('treffer', { t, w, sh, hu, crit, streif, by, x: o.x === undefined ? t.x : o.x, z: o.z === undefined ? t.z : o.z, y: o.y === undefined ? t.y : o.y, d: o.d, a: o.a, dauer: o.dauer }); if (L.spring && !o.kette) this.kette(t, w, raw / k, by, L.spring);
    if (t.hp <= 0) this.tot(t, by);
  }
  /* o.a = Flugrichtung des Geschosses */
  vonHinten(t, o) { return o.a !== undefined && Math.abs(wdiff(o.a, t.a)) < 1.05; }
  schieb(t, o, q) { if (o.a === undefined) return; t.vx += Math.cos(o.a) * q; t.vz += Math.sin(o.a) * q; }
  kette(t, w, raw, by, n) { const war = new Set([t]); let v = t; for (let i = 0; i < n; i++) { const z = this.foes(by).filter(q => !war.has(q) && dist2(q, v) < 15 * this.RK).sort((a, b) => dist2(a, v) - dist2(b, v))[0]; if (!z) return; war.add(z); this.fx('kette', { a: v, b: z, w }); this.treffer(z, w, raw * .65, by, { kette: 1, x: z.x, y: z.y, z: z.z }); v = z; } }
  tot(t, by) { t.hp = 0; if (t.dead) return; t.dead = true; for (const w of t.weapons) { w.b = null; w.q = 0; w.lad = 0; } this.killed.push({ u: t, by }); if (by) { by.kills = (by.kills || 0) + 1; if (by.side === 'p') this.tp = Math.min(EK.TPMAX, this.tp + 1); } if (t.side === 'e' && !t.fest && (t.boss || U.chance(.55))) this.kapseln.push({ x: t.x, y: t.y || 0, z: t.z, vy: 0, vx: t.vx * .2, vz: t.vz * .2, t: 16, art: U.pick(['schild', 'schild', 'energie', 'taktik']) }); this.log(TR`${t.name} zerstört.`, t.side === 'e' ? 'good' : 'bad'); this.fx('tot', { u: t, by }); if (t === this.ich) { const n = this.units.find(u => u.side === 'p' && this.lebt(u)); if (n) this.wechsel(n); } this.check(); }
  /* Flächenschaden mit Abfall nach außen; alle = trifft auch eigene */
  knall(x, z, r, dmg, w, by, ohne, alle) {
    const y = this.ky || 0; this.ky = 0; const ab = q => Math.hypot(q.x - x, (q.y || 0) - y, q.z - z);
    for (const o of this.objekte) if (o !== ohne && o.hp > 0) { const d = Math.max(0, ab(o) - o.r); if (d < r) this.objTreffer(o, dmg * (1 - .6 * d / r), by); } for (const f of [...this.felsen]) { const d = Math.max(0, ab(f) - f.r); if (d < r) this.felsTreffer(f, dmg * .8 * (1 - .6 * d / r), by); } for (const f of this.felder) if (f.t === 'gas' && ab(f) < f.r * .85 + r * .5) this.zuenden(f, by); for (const t of this.units) { if (t === ohne || !this.lebt(t) || (!alle && by && !this.isFoe(by, t))) continue; const d = Math.max(0, ab(t) - t.r); if (d < r) this.treffer(t, w, dmg * (1 - .6 * d / r), by, { sicher: 1, x: t.x, y: t.y, z: t.z, a: Math.atan2(t.z - z, t.x - x), L: {} }); } }
  /* ---------- Hindernisse ---------- */
  objTreffer(o, d, by) { if (o.hp <= 0) return; o.hp -= d; if (o.hp > 0) return; o.hp = 0; o.by = by || o.by; if (o.art === 'tank') o.zuend = .14; else this.fx('objtot', { o }); }
  /* Tanks zünden kurz versetzt, so entstehen Kettenreaktionen */
  tankKnall(o) { const G_ = OBJEKT.tank, w = { id: 'tank', name: o.name, type: 'expl', dmg: G_.dmg * this.M, acc: 100, crit: 0, pierce: 0, shots: 1, r: [1, 8], R: { n: 1, k: 1 }, mod: 0 }; this.fx('objtot', { o }); this.fx('knall', { x: o.x, y: o.y, z: o.z, r: G_.spl * this.RK, w, gross: 1, tank: 1 }); this.ky = o.y; this.knall(o.x, o.z, G_.spl * this.RK, w.dmg, w, o.by || null, o, true); }
  felsTreffer(f, d, by) {
    if (!(f.hp < 1e9) || f.hp <= 0) return; f.hp -= d; if (f.hp > 0) return; const i = this.felsen.indexOf(f); if (i < 0) return; this.felsen.splice(i, 1); const neu = [];
    if (f.r > 3.2 * this.RK) { const a0 = U.rnd(6.28); for (let j = 0; j < 3; j++) { const a = a0 + j * 2.094, r = f.r * U.rnd(.38, .5); neu.push({ x: f.x + Math.cos(a) * f.r * .55, z: f.z + Math.sin(a) * f.r * .55, r, vx: Math.cos(a) * 2.2, vz: Math.sin(a) * 2.2, id: f.id + j, y: f.y || 0, hp: Math.pow(r / this.RK, 2.1) * .03 * this.M }); } this.felsen.push(...neu); } this.fx('bruch', { f, neu });
  }
  zuenden(f, by) { if (f.glut > 0 || f.kalt > 0) return; f.glut = 4.5; f.kalt = 16; f.by = by; this.fx('gasbrand', { f }); }
  /* Schaden durch Umgebung: erst Schild, dann Hülle */
  wund(u, d, by) { if (!this.lebt(u)) return; if (u.side !== 'e') d *= this.schutz; Bilanz.schaden(by, { name: TR('Gasbrand'), type: 'expl' }, u, Math.min(d, u.sh), Math.max(0, d - u.sh)); if (u.sh > 0) { const s = Math.min(u.sh, d); u.sh -= s; d -= s; if (u.sh <= .01) { u.sh = 0; u.shDown = 8; this.fx('schildaus', { u }); } } u.hp -= d; u.still = 0; if (u.hp <= 0) this.tot(u, by); }
  /* Geschützplattform: ausrichten (wahr, wenn auf dem Ziel) und feuern */
  turm(o, t, dt) { const a = this.vorhalt(o, t, 74); o.a += U.clamp(wdiff(a, o.a), -3 * dt, 3 * dt); return Math.abs(wdiff(a, o.a)) < .12; }
  turmSchuss(o, w) { const y = o.lauf ? .5 : -.5, c = Math.cos(o.a), s = Math.sin(o.a), x = o.x + c * 2.4 - s * y, z = o.z + s * 2.4 + c * y; this.P.push({ x, z, a: o.a, v: 74, vx: c * 74, vz: s * 74, t: OBJEKT.wache.rw / 74 * 1.1, weg: 0, w, u: o.by, von: o, side: o.side, dmg: w.dmg, hom: 0, tgt: null, r: .3, L: {}, hp: 0, seed: 0 }); this.fx('schuss', { u: o, w, x, z, a: o.a }); }
  /* Berührungspunkt des Schiffs mit dem Zaun oder null */
  amZaun(z, u) { const dx = z.b.x - z.a.x, dz = z.b.z - z.a.z, k = U.clamp(((u.x - z.a.x) * dx + (u.z - z.a.z) * dz) / (dx * dx + dz * dz), 0, 1), p = { x: z.a.x + dx * k, y: 0, z: z.a.z + dz * k }; return Math.hypot(u.x - p.x, u.z - p.z) < u.r * .8 ? p : null; }
  /* Sog z eines Strudels auf u, Richtung zum Kern (x, y, w). Wer mit Schub wegsteuert, kommt auch mit einem schweren Schiff frei */
  sog(u, z, x, y, w) { const m = u.ctl.mv, v = m ? 1 : u.thr < 0 ? u.thr * .6 : u.thr, dx = m ? m.x : Math.cos(u.a), dz = m ? m.z : Math.sin(u.a); return this.sogRest(u, z, -(dx * x + dz * w) * v); }
  sogRest(u, z, weg) { return z - Math.max(0, z - (u.kraft || 0) * .7) * U.clamp(weg, 0, 1); }
  hindernisSchritt(dt) {
    for (const o of this.objekte) {
      if (o.zuend > 0 && (o.zuend -= dt) <= 0) { this.tankKnall(o); if (this.over) return; } if (o.hp <= 0) continue;
      if (o.art === 'wache') { const G_ = OBJEKT.wache; let p = 0, e = 0, wer = null; for (const u of this.units) if (this.lebt(u) && !u.fest && dist2(u, o) < G_.nah * this.RK + u.r) { if (u.side === 'e') { e++; if (!p) wer = u; } else { p++; wer = u; } }
        const ziel = p && !e ? 1 : e && !p ? -1 : 0; if (ziel && (o.side === null || (o.side === 'e') !== (ziel < 0))) { o.q = U.clamp(o.q + ziel * dt / 2.4, -1, 1); if (Math.abs(o.q) >= 1 && Math.sign(o.q) === ziel) { o.side = ziel > 0 ? 'p' : 'e'; o.by = wer; this.fx('wache', { o }); } }
        if (o.side) { let t = null, bd = G_.rw * this.RK; for (const u of this.units) if (this.lebt(u) && (u.side === 'e') !== (o.side === 'e')) { const d = dist2(u, o); if (d < bd) { bd = d; t = u; } } o.ct -= dt; if (t) { if (this.turm(o, t, dt) && o.ct <= 0 && this.sicht(o, t)) { o.ct = .36; o.lauf = !o.lauf; const w = o.w || (o.w = { id: 'laserturm', name: o.name, type: 'kin', size: 'M', dmg: G_.dmg * this.M, acc: 86, crit: 0, pierce: 0, ap: true, shots: 1, r: [1, 7], R: { n: 1, k: 1 }, mod: 0 }); this.turmSchuss(o, w); } } } } }
    for (const z of this.zaeune) if (this.zaunAn(z)) for (const u of this.units) { if (!this.lebt(u) || u.fest || u.zaunT > 0) continue; const p = this.amZaun(z, u); if (p) { u.zaunT = 1.2; u.eff.lahm = Math.max(u.eff.lahm, .9); this.fx('zaun', { u, x: p.x, y: p.y, z: p.z }); if (u.sh > 0) { Bilanz.umwelt(u, Math.min(u.sh, u.shMax * .25), 0); u.sh = Math.max(0, u.sh - u.shMax * .25); if (!u.sh) { u.shDown = 6; this.fx('schildaus', { u }); } } else { Bilanz.umwelt(u, 0, u.hpMax * .04); u.hp = Math.max(1, u.hp - u.hpMax * .04); } } }
    for (const s of this.strudel) { for (const u of this.units) { if (!this.lebt(u) || !u.move) continue; const dx = s.x - u.x, dy = (s.y || 0) - (u.y || 0), dz = s.z - u.z, d = Math.hypot(dx, dy, dz) || 1; if (d > s.r) continue; const k = (1 - d / s.r) * this.SOG, z = this.sog(u, 34 * k, dx / d, dy / d, dz / d); u.vy += dy * z / d * dt; u.vx += (dx * z - dz * 16 * k) / d * dt; u.vz += (dz * z + dx * 16 * k) / d * dt; u.eff.zug = .12; if (d < 3 * this.RK) { this.wund(u, u.hpMax * .05 * dt, null); if (this.over) return; } } for (const p of this.P) { const dx = s.x - p.x, dy = (s.y || 0) - (p.y || 0), dz = s.z - p.z, d = Math.hypot(dx, dy, dz) || 1; if (d > s.r) continue; const k = 150 * this.RK * (1 - d / s.r) * dt / d; p.vy += dy * k; p.vx += dx * k; p.vz += dz * k; p.a = Math.atan2(p.vz, p.vx); if (d < 1.3 * this.RK) p.t = 0; } }
    for (const f of this.felder) if (f.t === 'gas') { if (f.kalt > 0) f.kalt -= dt; if (f.glut > 0) { f.glut -= dt; for (const u of this.units) if (this.lebt(u) && dist2(u, f) < f.r) { this.wund(u, u.hpMax * .07 * dt, f.by && this.isFoe(f.by, u) ? f.by : null); if (this.over) return; } for (const o of this.objekte) if (o.art === 'tank' && o.hp > 0 && dist2(o, f) < f.r) this.objTreffer(o, o.hpMax * dt * .8, f.by); } }
    for (const k of this.kapseln) { k.t -= dt; k.x += k.vx * dt; k.y = (k.y || 0) + (k.vy || 0) * dt; k.z += k.vz * dt; const nah = 13 * this.RK; let n = null, bd = nah; for (const u of this.units) if (this.lebt(u) && u.side === 'p' && !u.fest) { const d = dist2(u, k) - u.r; if (d < bd) { bd = d; n = u; } } if (n) { const d = Math.max(1, dist2(n, k)), v = 26 * this.RK * (1 - bd / nah) + 5 * this.RK; k.vy = ((n.y || 0) - k.y) / d * v; k.vx = (n.x - k.x) / d * v; k.vz = (n.z - k.z) / d * v; if (bd < 1.2) { k.t = 0; if (k.art === 'schild') { if (n.sub.schild > 0) { n.sh = Math.min(n.shMax, n.sh + n.shMax * .35); n.shDown = 0; } n.hp = Math.min(n.hpMax, n.hp + n.hpMax * .05); } else if (k.art === 'energie') { n.en = n.enMax; for (const a of n.abil) a.t = Math.max(0, a.t - 5); for (const w of n.weapons) if (w.ammoLeft < 999) w.ammoLeft++; } else this.tp = Math.min(EK.TPMAX, this.tp + 1); this.fx('kapsel', { k, u: n }); } } else { k.vy = 0; k.vx *= Math.exp(-dt); k.vz *= Math.exp(-dt); } } this.kapseln = this.kapseln.filter(k => k.t > 0);
  }
  /* Ausweichstoß in Flugrichtung: kostet Energie, kurz schwer zu treffen */
  dash(u) {
    if (!this.lebt(u) || !u.move || u.dashT > 0 || u.eff.stasis > 0) return false; const k = u.wcap * .12; if (u.en < k) return false; const c = u.ctl; let a = u.a; if (c.mv && Math.hypot(c.mv.x, c.mv.z) > .1) a = Math.atan2(c.mv.z, c.mv.x); else if (c.turn) a = u.a + c.turn * 1.571; else if (c.thr < 0) a = u.a + Math.PI; else if (c.dir !== null && c.thr > .1 && !c.mv) a = c.dir;
    const v = u.vmax * (u.tc >= 1 ? 2.3 : 2.9); u.en -= k; u.dashT = u.dashM = u.tc >= 1 ? 2.4 : 1.6; u.eff.dash = .2; u.eff.dodge = Math.max(u.eff.dodge, .4); u.dvx = Math.cos(a) * v; u.dvz = Math.sin(a) * v; this.fx('dash', { u, a }); return true;
  }
  wechsel(u) { if (!this.lebt(u) || u.side !== 'p') return; this.ich = u; if (!this.lebt(u.tgt)) u.tgt = this.naechster(u); this.fx('wechsel', { u }); }

  geschosse(dt) {
    for (const p of this.P) {
      if (p.t <= 0) continue; if (!p.gez) { p.gez = 1; Bilanz.schuss(p.u, p.w); } p.t -= dt;
      if (p.hom) { let t = p.tgt; if (!t || !(this.lebt(t) || (t.koeder && t.t > 0))) { t = p.tgt = p.L.id === 'schwarm' || p.w.R.hom ? this.naechster(p.u, 60) : null; } const kd = this.koeder.find(k => k.t > 0 && (k.side === 'e') !== (p.side === 'e') && dist2(k, p) < 26); if (kd) t = kd; if (t && !(t.eff && (t.eff.dodge > 0 || t.eff.nebel > 0))) { const g = Math.atan2(t.z + (t.vz || 0) * .25 - p.z, t.x + (t.vx || 0) * .25 - p.x); p.a += U.clamp(wdiff(g, p.a), -p.hom * dt, p.hom * dt); p.vx = Math.cos(p.a) * p.v; p.vz = Math.sin(p.a) * p.v; } }
      for (const z of this.zonen) if (z.art === 'schwere' && (z.side === 'e') !== (p.side === 'e')) { const dx = z.x - p.x, dz = z.z - p.z, d = Math.hypot(dx, dz) || 1; if (d < z.r) { const k = 130 * (1 - d / z.r) * dt / d; p.vx += dx * k; p.vz += dz * k; p.a = Math.atan2(p.vz, p.vx); if (d < 1.5) p.t = 0; } }
      const vx0 = p.x, vz0 = p.z; p.x += p.vx * dt; p.z += p.vz * dt; p.weg += Math.hypot(p.vx, p.vz) * dt; let aus = p.t <= 0;
      for (const f of this.felsen) if (Math.hypot(f.x - p.x, f.z - p.z) < f.r + p.r * .3) { aus = true; this.fx('fels', { x: p.x, z: p.z, p }); if (p.w.R.spl) this.knall(p.x, p.z, p.w.R.spl, p.dmg * .45, p.w, p.u); this.felsTreffer(f, p.dmg, p.u); break; }
      if (!aus) for (const z of this.zaeune) if (this.zaunAn(z)) { const k = schnitt(vx0, vz0, p.x, p.z, z.a.x, z.a.z, z.b.x, z.b.z); if (k !== null) { p.x = vx0 + (p.x - vx0) * k; p.z = vz0 + (p.z - vz0) * k; aus = true; this.fx('zaun', { x: p.x, z: p.z, p }); break; } }
      if (!aus) for (const o of this.objekte) if (o.hp > 0 && o !== p.von && !(o.side && (o.side === 'e') === (p.side === 'e')) && dist2(o, p) < o.r + p.r) { this.aufschlag(p, o); aus = true; break; }
      if (p.w.type === 'plasma' || p.w.type === 'expl') for (const f of this.felder) if (f.t === 'gas' && !(f.glut > 0) && !(f.kalt > 0) && dist2(f, p) < f.r * .6) this.zuenden(f, p.u);
      if (!aus) for (const k of this.koeder) if (k.t > 0 && (k.side === 'e') !== (p.side === 'e') && dist2(k, p) < 1.6 + p.r) { this.aufschlag(p, k); aus = true; break; }
      if (!aus) for (const t of this.units) { if (!this.lebt(t) || (t.side === 'e') === (p.side === 'e')) continue; const dx = p.x - t.x, dz = p.z - t.z; if (dx * dx + dz * dz > (t.L + p.r) * (t.L + p.r)) continue; const c = Math.cos(t.a), s = Math.sin(t.a), k = t.sh > 0 ? 1.12 : 1, lx = (dx * c + dz * s) / (t.L * .5 * k + p.r), lz = (-dx * s + dz * c) / (t.W * .5 * k + p.r); if (lx * lx + lz * lz < 1) { this.aufschlag(p, t); aus = true; break; } }
      /* Schrapnell und Geschützkuppeln holen Raketen aus dem Flug */
      if (!aus && (p.L.abfang || p.w.R.abfang)) for (const q of this.P) if (q.hp > 0 && q.t > 0 && (q.side === 'e') !== (p.side === 'e') && dist2(q, p) < 1.5) { q.hp -= p.dmg * 1.6; aus = true; if (q.hp <= 0) { q.t = 0; q.weg_ = 1; this.fx('abfang', { x: q.x, z: q.z }); } break; }
      if (aus) { if (p.t <= 0 && !p.zu) this.ende(p); p.t = 0; p.zu = 1; }
    }
    if (this.P.some(p => p.t <= 0)) this.P = this.P.filter(p => p.t > 0);
  }
  /* Reichweite erreicht: Sonderwaffen lösen trotzdem aus */
  ende(p) { if (p.weg_) return; if (p.w.R.feld) this.feld(p); else if (p.w.R.loch) this.loch(p); else if (p.w.R.spl) this.fx('knall', { x: p.x, y: p.y, z: p.z, r: p.w.R.spl * .6, w: p.w }); }
  aufschlag(p, t) {
    const w = p.w, R = w.R, f = R.rakete && p.weg < (w.r[0] - 1) * EK.HU ? .4 : 1; p.zu = 1; Bilanz.treffer(p.u, w); if (R.loch) { this.loch(p); return; } if (R.feld) this.feld(p);
    this.treffer(t, w, p.dmg * f, p.u, { x: p.x, z: p.z, a: Math.atan2(p.vz, p.vx), L: p.L }); if (R.spl) { this.fx('knall', { x: p.x, z: p.z, r: R.spl, w }); this.knall(p.x, p.z, R.spl, p.dmg * .45 * f, w, p.u, t); }
  }
  feld(p) { this.zonen.push({ art: 'stille', x: p.x, y: p.y || 0, z: p.z, r: 8 * this.RK, t: 3.2, tm: 3.2, side: p.side }); this.fx('zone', { art: 'stille', x: p.x, y: p.y, z: p.z }); }
  loch(p) { this.zonen.push({ art: 'loch', x: p.x, y: p.y || 0, z: p.z, r: 15 * this.RK, t: 1.3, tm: 1.3, side: p.side, p }); this.fx('zone', { art: 'loch', x: p.x, y: p.y, z: p.z }); }

  /* ---------- Zonen, Minen, Drohnen, Fernschlag ---------- */
  zonenSchritt(dt) {
    for (const z of this.zonen) { z.t -= dt; const F = z.art === 'nebel' ? null : z.side;
      for (const u of this.units) { if (!this.lebt(u)) continue; const dx = z.x - u.x, dy = (z.y || 0) - (u.y || 0), dz = z.z - u.z, d = Math.hypot(dx, dy, dz) || 1; if (d > z.r + u.r * .5) continue; if (z.art === 'nebel') { u.eff.nebel = Math.max(u.eff.nebel, .15); continue; } if ((u.side === 'e') === (F === 'e')) continue; if (z.art === 'stille') u.eff.stasis = Math.max(u.eff.stasis, .4); else if (u.move) { const k = this.RK * (z.art === 'loch' ? 46 : 30) * (1 - d / (z.r + u.r)) * dt / d * (4.6 / Math.max(4, u.L)); u.vx += dx * k; u.vy += dy * k; u.vz += dz * k; u.eff.zug = .15; if (z.art === 'schwere') u.eff.lahm = Math.max(u.eff.lahm, .2); } }
      if (z.t <= 0 && z.art === 'loch') { this.fx('knall', { x: z.x, y: z.y, z: z.z, r: 9 * this.RK, w: z.p.w, loch: 1 }); this.ky = z.y; this.knall(z.x, z.z, 9 * this.RK, z.p.dmg, z.p.w, z.p.u); } }
    this.zonen = this.zonen.filter(z => z.t > 0);
    for (const m of this.minen) { m.scharf -= dt; m.t -= dt; if (m.scharf > 0) continue; const t = this.units.find(u => this.lebt(u) && (u.side === 'e') !== (m.side === 'e') && dist2(u, m) < 3 * this.RK + u.r); if (t) { m.t = 0; this.fx('knall', { x: m.x, y: m.y, z: m.z, r: 5 * this.RK, w: m.w }); this.ky = m.y; this.knall(m.x, m.z, 5 * this.RK, m.w.dmg, m.w, m.by); } } this.minen = this.minen.filter(m => m.t > 0);
    for (const s of this.schlaege) { s.t -= dt; if (s.t <= 0) { this.fx('knall', { x: s.x, y: s.y, z: s.z, r: s.r, w: s.w, gross: 1 }); this.ky = s.y; this.knall(s.x, s.z, s.r, s.w.dmg, s.w, s.by, null, true); } } this.schlaege = this.schlaege.filter(s => s.t > 0);
    for (const k of this.koeder) { k.t -= dt; if (k.hp <= 0) k.t = 0; if (k.t <= 0) this.fx('knall', { x: k.x, y: k.y, z: k.z, r: 2, w: k.w }); } this.koeder = this.koeder.filter(k => k.t > 0);
    for (const d of this.drohnen) { d.t -= dt; d.ct -= dt; if (this.RK > 1) { this.drohne3(d, dt); continue; } const h = this.lebt(d.by) ? d.by : this.ich; if (!h) { d.t = 0; continue; } const z = this.lebt(h.tgt) && dist2(h, h.tgt) < 40 ? h.tgt : this.naechster(d, 34), w = this.time * 1.5 + d.i * Math.PI, m = z || h, R = z ? 8 + z.r : 6, gx = m.x + Math.cos(w) * R, gz = m.z + Math.sin(w) * R, dx = gx - d.x, dz = gz - d.z, l = Math.hypot(dx, dz) || 1, v = Math.min(30, l * 4); d.vx += (dx / l * v - d.vx) * Math.min(1, dt * 5); d.vz += (dz / l * v - d.vz) * Math.min(1, dt * 5); d.x += d.vx * dt; d.z += d.vz * dt; d.a = z ? Math.atan2(z.z - d.z, z.x - d.x) : Math.atan2(d.vz, d.vx); if (z && d.ct <= 0 && dist2(d, z) < 22) { d.ct = .34; const a = this.vorhalt(d, z, 80) + U.rnd(-.05, .05); this.P.push({ x: d.x, z: d.z, a, v: 80, vx: Math.cos(a) * 80, vz: Math.sin(a) * 80, t: .32, weg: 0, w: d.w, u: d.by, side: d.side, dmg: d.w.dmg, hom: 0, tgt: null, r: .25, L: {}, hp: 0, seed: 0 }); this.fx('schuss', { u: d, w: d.w, x: d.x, z: d.z, a }); } } this.drohnen = this.drohnen.filter(d => d.t > 0);
  }
  /* Taktisches Gerät einsetzen; p = Zielpunkt */
  geraet(id, p) {
    const G_ = GERAET[id], u = this.ich; if (!G_ || !u || this.tp < G_.tp) return false; const t = u.H.tier || 1, P = p || u; this.tp -= G_.tp; const waffe = (id, name, dmg, type = 'expl') => ({ id, name, type, dmg, acc: 100, crit: 0, pierce: 0, shots: 1, r: [1, 8], R: { n: 1, k: 1 }, mod: 0 });
    if (id === 'minen') { const w = waffe('mine', G_.name, 22 + 15 * t); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .4, r = i ? 5.5 : 0; this.minen.push({ x: P.x + Math.cos(a) * r * this.RK, y: (P.y || 0) + (this.RK > 1 ? U.rnd(-6, 6) : 0), z: P.z + Math.sin(a) * r * this.RK, t: 45, scharf: .9, side: u.side, w, by: u }); } }
    if (id === 'koeder') this.koeder.push({ koeder: 1, x: u.x - Math.cos(u.a) * u.L, y: u.y || 0, z: u.z - Math.sin(u.a) * u.L, vy: 0, vx: 0, vz: 0, hp: 60 + 50 * t, t: 8, r: 1.4, side: u.side, w: waffe('koeder', G_.name, 1), name: G_.name });
    if (id === 'nebel') this.zonen.push({ art: 'nebel', x: P.x, y: P.y || 0, z: P.z, r: G_.r * this.RK, t: 11, tm: 11, side: u.side });
    if (id === 'schwere') this.zonen.push({ art: 'schwere', x: P.x, y: P.y || 0, z: P.z, r: G_.r * this.RK, t: 5, tm: 5, side: u.side });
    if (id === 'schlag') this.schlaege.push({ x: P.x, y: P.y || 0, z: P.z, r: G_.r * this.RK, t: 2.5, tm: 2.5, w: waffe('schlag', G_.name, 85 + 65 * t), by: u });
    if (id === 'drohnen') for (let i = 0; i < 2; i++) this.drohnen.push({ i, x: u.x, y: u.y || 0, z: u.z + (i ? 2 : -2), vx: 0, vz: 0, a: u.a, t: 18, ct: .4 + i * .17, side: u.side, by: u, r: .6, w: Object.assign(waffe('drohne', G_.name, 1.1 + .45 * t, 'kin'), { ap: true }) });
    this.log(`${u.name}: ${G_.name}.`, 'good'); this.fx('geraet', { id, x: P.x, y: P.y || 0, z: P.z, u }); return true;
  }

  /* ---------- Module ---------- */
  kann(u, a) { return this.lebt(u) && a.t <= 0 && a.usesLeft > 0; }
  nutze(u, a) {
    if (!this.kann(u, a)) return false; let z = u;
    if (a.id === 'schildzelle') { if (u.sub.schild <= 0) return false; u.sh = Math.min(u.shMax, u.sh + u.shMax * .35); u.shDown = 0; } if (a.id === 'duppel') u.eff.dodge = 3.6; if (a.id === 'nachbrenner') u.eff.boost = 1.7;
    if (a.id === 'repdrohnen') { z = this.units.filter(x => this.lebt(x) && !this.isFoe(u, x) && dist2(x, u) < 14 * this.RK).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0] || u; z.hp = Math.min(z.hpMax, z.hp + z.hpMax * .25); z.eff.brand = 0; }
    if (a.id === 'emp') { z = this.lebt(u.tgt) && !u.tgt.obj && dist2(u, u.tgt) - u.tgt.r < 20 * this.RK ? u.tgt : this.naechster(u, 20 * this.RK); if (!z) return false; z.eff.stoer = Math.max(z.eff.stoer, 2.6); z.en *= .5; const w = z.sh; z.sh = Math.max(0, z.sh - z.shMax * .25); if (w > 0 && !z.sh) { z.shDown = 6; this.fx('schildaus', { u: z }); } }
    const von = { x: u.x, y: u.y || 0, z: u.z }; if (a.id === 'anker') this.phase(u);
    a.t = a.dauer; a.usesLeft--; this.fx('modul', { u, a, z, von }); return true;
  }
  phase(u) { const m = u.ctl.mv, g = m && Math.hypot(m.x, m.z) > .1 ? Math.atan2(m.z, m.x) : u.ctl.dir !== null ? u.ctl.dir : u.a; for (let d = 21; d > 3; d -= 2) { const x = u.x + Math.cos(g) * d, q = u.z + Math.sin(g) * d; if (Math.hypot(x, q) < EK.AR - 2 && this.felsen.every(f => Math.hypot(f.x - x, f.z - q) > f.r + u.r)) { u.x = x; u.z = q; break; } } }

  /* ---------- Bewegung ---------- */
  bewege(u, dt) {
    const c = u.ctl, e = u.eff; if (u.fest) { const t = u.tgt; if (t && !u.H.turretAll) u.a += U.clamp(wdiff(Math.atan2(t.z - u.z, t.x - u.x), u.a), -dt, dt); return; }
    const pip = [.78, .9, 1, 1.12, 1.24][u.pips.e], lahm = (e.stasis > 0 ? .3 : 1) * (e.lahm > 0 ? .6 : 1) * (u.sub.antrieb <= 0 ? .5 : 1) * (e.riss > 0 ? 1.25 : 1) * (e.truemmer ? .78 : 1), V = u.vmax * pip * lahm * (e.boost > 0 ? 1.9 : 1), ich = !u.ki.an, schwer = u.tc >= 1, A = V * (schwer ? 2.6 : 4.2) * (ich ? 1 : .55) * (e.zug > 0 ? .3 : 1), D = u.dreh * pip * (e.stasis > 0 ? .35 : e.lahm > 0 ? .7 : 1) * (c.drift ? 1.35 : 1) * (ich ? 1.3 : 1);
    let want = c.turn * D; if (c.dir !== null) want = U.clamp(wdiff(c.dir, u.a) * (ich ? 11 : 7), -D, D); u.av += (want - u.av) * (1 - Math.exp(-dt * (ich ? schwer ? 13 : 20 : 9))); u.a = Math.atan2(Math.sin(u.a + u.av * dt), Math.cos(u.a + u.av * dt));
    const mv = c.mv && (Math.hypot(c.mv.x, c.mv.z) > .1 || e.boost <= 0) ? c.mv : null, thr = e.boost > 0 ? 1 : mv ? Math.min(1, Math.hypot(mv.x, mv.z)) : c.thr; u.thr = thr; u.kraft = A * (c.drift ? .45 : .85); const cx = Math.cos(u.a), cz = Math.sin(u.a);
    if (e.dash > 0) { u.vx = u.dvx; u.vz = u.dvz; }
    /* Direktsteuerung: Flugrichtung unabhängig vom Bug, vorwärts am schnellsten */
    else if (mv) { const m = Math.hypot(mv.x, mv.z), q = m > .1 ? (mv.x * cx + mv.z * cz) / m : 1, F = V * (q > 0 ? .8 + .2 * q : .8 + .14 * q) / Math.max(1, m), dx = mv.x * F - u.vx, dz = mv.z * F - u.vz, l = Math.hypot(dx, dz), a = A * (m > .1 ? 1 : .8) * dt; if (l > 1e-4) { const k = Math.min(1, a / l); u.vx += dx * k; u.vz += dz * k; } } else
    if (c.drift) { u.vx += cx * thr * A * .45 * dt; u.vz += cz * thr * A * .45 * dt; const s = Math.hypot(u.vx, u.vz), m = V * 1.25; if (s > m) { const k = 1 - Math.min(1, (s - m) * 2 * dt / s); u.vx *= k; u.vz *= k; } }
    else { /* längs beschleunigen, quer rasch abbauen: der Kurs folgt dem Bug */ let l = u.vx * cx + u.vz * cz, q = -u.vx * cz + u.vz * cx; const g = (thr < 0 ? thr * .6 : thr) * V, m = A * (Math.abs(thr) < .05 ? .6 : .85) * dt; l += U.clamp(g - l, -m, m); q *= Math.exp(-dt * (schwer ? 3 : 5) * (ich ? 1.2 : .7) * (e.zug > 0 ? .3 : 1)); u.vx = cx * l - cz * q; u.vz = cz * l + cx * q; }
    u.x += u.vx * dt; u.z += u.vz * dt; const R = Math.hypot(u.x, u.z), lim = EK.AR - u.r; if (R > lim) { const nx = u.x / R, nz = u.z / R, vn = u.vx * nx + u.vz * nz; if (vn > 0) { u.vx -= nx * vn; u.vz -= nz * vn; } u.x -= nx * (R - lim) * Math.min(1, dt * 6); u.z -= nz * (R - lim) * Math.min(1, dt * 6); }
    for (const f of this.felsen.concat(this.objekte)) { if (f.obj && f.hp <= 0) continue; const dx = u.x - f.x, dz = u.z - f.z, d = Math.hypot(dx, dz) || .01, m = f.r + u.r * .85; if (d < m) { const nx = dx / d, nz = dz / d, vn = u.vx * nx + u.vz * nz; u.x = f.x + nx * m; u.z = f.z + nz * m; if (vn < 0) { u.vx -= nx * vn * 1.35; u.vz -= nz * vn * 1.35; if (vn < -7 && u.hc <= 0) { u.hc = 1; this.ramm(u, -vn * .55, f); if (f.obj) this.objTreffer(f, f.hpMax * .5, u); } } } }
  }
  ramm(u, s, o) { const d = Math.min(u.hpMax * .06, s * .9); if (u.sh > d) { Bilanz.umwelt(u, d, 0); u.sh -= d; } else { Bilanz.umwelt(u, 0, d); u.hp = Math.max(1, u.hp - d); } u.still = 0; this.fx('ramm', { u, o, d }); }
  amZiel(u) { return u.x > EK.EXIT; }
  abstand() { const L = this.units; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!this.lebt(a) || !this.lebt(b)) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, m = (a.r + b.r) * .92; if (d >= m) continue; const ma = a.fest ? 1e6 : a.L * a.L, mb = b.fest ? 1e6 : b.L * b.L, nx = dx / d, nz = dz / d, q = m - d, rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; a.x -= nx * q * mb / (ma + mb); a.z -= nz * q * mb / (ma + mb); b.x += nx * q * ma / (ma + mb); b.z += nz * q * ma / (ma + mb); if (rel < 0) { const J = rel * 1.2; a.vx += nx * J * mb / (ma + mb); a.vz += nz * J * mb / (ma + mb); b.vx -= nx * J * ma / (ma + mb); b.vz -= nz * J * ma / (ma + mb); if (rel < -10 && a.hc <= 0 && b.hc <= 0) { a.hc = b.hc = 1; this.ramm(a, -rel * Math.min(1.6, mb / ma) * .5, b); this.ramm(b, -rel * Math.min(1.6, ma / mb) * .5, a); } } } }

  /* ---------- KI ---------- */
  kiZiel(u, F, chef, bf) {
    const K = u.ki, t0 = this.time;
    if (K.zt === undefined || t0 > K.zt || !(this.lebt(u.tgt) || (u.tgt && u.tgt.koeder && u.tgt.t > 0))) {
      K.zt = t0 + U.rnd(1.2, 2.4); const kd = this.koeder.filter(k => k.t > 0 && (k.side === 'e') !== (u.side === 'e') && dist2(k, u) < 40 * this.RK)[0]; const zahl = q => this.units.filter(x => x !== u && x.side === u.side && x.tgt === q && this.lebt(x)).length;
      if (kd && U.chance(.8)) u.tgt = kd; else if (bf === 'ziel' && this.lebt(chef.tgt)) u.tgt = chef.tgt; else { const m = bf === 'schutz' ? chef : u; u.tgt = F.map(q => [q, dist2(m, q) * (1 + zahl(q) * .28) * (.6 + .4 * q.hp / q.hpMax) * (q.vip ? .75 : 1) * (q === u.tgt ? .8 : 1)]).sort((a, b) => a[1] - b[1])[0][0]; }
    }
    if (!u.tgt.obj) { const z = this.zaunZw(u, u.tgt); if (z && U.chance(.12)) { u.tgt = dist2(u, z.a) < dist2(u, z.b) ? z.a : z.b; K.zt = t0 + 3; } }
  }
  denk(u) {
    const K = u.ki, t0 = this.time, F = this.foes(u); if (!F.length) { u.tgt = null; u.ctl.thr = .3; u.ctl.mv = null; return; } u.ctl.mv = null;
    const chef = this.ich && u !== this.ich && u.side === 'p' ? this.ich : null, bf = chef ? this.befehl : 'frei'; this.kiZiel(u, F, chef, bf);
    const t = u.tgt, d = dist2(u, t), c = u.ctl, W = u.weapons.filter(w => w.ammoLeft > 0 && w.grp >= 0); if (!K.R) K.R = W.length ? W.reduce((a, w) => a + w.rw * w.dmg * w.shots, 0) / W.reduce((a, w) => a + w.dmg * w.shots, 0) : 16;
    const gross = u.move <= 4 || u.rad, ang = Math.atan2(t.z - u.z, t.x - u.x), lead = this.vorhalt(u, t, W[0] && W[0].R.v || 0); let R = K.R * .68; if (bf === 'halt') R = K.R * .92; c.drift = false;
    u.pips = u.sh > 0 && u.sh < u.shMax * .35 ? { w: 2, s: 3, e: 1 } : d > K.R * 1.3 ? { w: 1, s: 1, e: 4 } : { w: 3, s: 1, e: 2 };
    if (u.vip) { const n = this.naechster(u); c.dir = Math.atan2(u.z - n.z, u.x - n.x) + .5 * K.seite; c.thr = .7; }
    else if (this.obj.type === 'escape' && u.side === 'p') { c.dir = Math.atan2(-u.z * .4, EK.AR - u.x); c.thr = 1; }
    else if (bf === 'schutz' && dist2(u, chef) > 17) { c.dir = Math.atan2(chef.z - u.z, chef.x - u.x); c.thr = 1; }
    else if (K.brk > t0) { c.dir = K.bd; c.thr = 1; }
    else if (!gross) {
      c.dir = lead; c.thr = d > R ? 1 : bf === 'halt' ? -.6 : .62; const nah = 6.5 + u.r + (t.r || 1);
      if (d < nah && bf !== 'halt') { K.seite = U.chance(.5) ? 1 : -1; K.brk = t0 + U.rnd(1, 1.7) + (u.sh <= 0 ? .7 : 0); K.bd = ang + K.seite * U.rnd(1.5, 2.3); }
      else if (d < R * 1.2 && U.chance(.05)) { K.brk = t0 + U.rnd(.4, .8); K.bd = ang + (U.chance(.5) ? 1 : -1) * U.rnd(.7, 1.3); }
    } else { const starr = W.some(w => w.arc === 1) || !W.some(w => w.arc === 3); if (d > R * 1.15) { c.dir = lead; c.thr = 1; } else if (d < R * .5) { c.dir = starr ? lead : ang + K.seite * 1.7; c.thr = starr ? -.7 : .8; } else { c.dir = starr ? lead : ang + K.seite * 1.3; c.thr = starr ? .18 : .5; } }
    /* Felsen, Rand und schwere Geschosse meiden */
    /* im Sog eines Strudels: vom Kern weg */
    const sg = u.move && this.strudel.find(s => dist2(s, u) < s.r * .75); if (sg) { const n = Math.atan2(u.z - sg.z, u.x - sg.x); c.dir = n + U.clamp(wdiff(c.dir, n), -.25, .25); c.thr = 1; }
    if (u.move) { const s = Math.hypot(u.vx, u.vz), g = c.thr < 0 ? c.dir + Math.PI : c.dir, k = 5 + u.r + s * .75; for (const f0 of this.felsen.concat(this.objekte, this.strudel, this.felder)) { if (f0 === t || (f0.obj && f0.hp <= 0) || (f0.t && !(f0.glut > 0))) continue; const f = f0.strudel ? { x: f0.x, z: f0.z, r: 9.5 } : f0, dx = f.x - u.x, dz = f.z - u.z, q = dx * Math.cos(g) + dz * Math.sin(g); if (q < 0 || q > k + f.r) continue; const s2 = dx * -Math.sin(g) + dz * Math.cos(g); if (Math.abs(s2) < f.r + u.r * 1.15) { c.dir = g + (s2 > 0 ? -1 : 1) * U.clamp((f.r + u.r * 1.3 - Math.abs(s2)) / Math.max(3, q - f.r * .3), .35, 1.4) + (c.thr < 0 ? Math.PI : 0); break; } }
      if (Math.hypot(u.x + Math.cos(c.dir) * 9, u.z + Math.sin(c.dir) * 9) > EK.AR - 5) { c.dir = Math.atan2(-u.z, -u.x) + K.seite * .5; K.brk = 0; }
      if (!gross && K.brk < t0) for (const p of this.P) if (p.w.R.spl > 3 && (p.side === 'e') !== (u.side === 'e') && dist2(p, u) < 15 && U.chance(.35)) { K.brk = t0 + .7; K.bd = p.a + (U.chance(.5) ? 1.5 : -1.5); break; } }
    this.kiModule(u, d);
  }
  kiModule(u, d) {
    const K = u.ki, t0 = this.time; for (const a of u.abil) { if (!this.kann(u, a)) continue; if (a.id === 'schildzelle' && u.sh < u.shMax * .3 && u.still < 3) this.nutze(u, a); else if (a.id === 'repdrohnen') { if (this.units.some(x => this.lebt(x) && !this.isFoe(u, x) && dist2(x, u) < 14 * this.RK && x.hp < x.hpMax * .6)) this.nutze(u, a); } else if (a.id === 'nachbrenner' && (d > K.R * 1.5 || (K.brk > t0 && u.sh <= 0))) this.nutze(u, a); else if (a.id === 'emp' && d < 18 * this.RK) this.nutze(u, a); else if (a.id === 'duppel' && (this.P.some(p => p.hom && p.tgt === u && dist2(p, u) < 18 * this.RK) || (u.hp < u.hpMax * .5 && u.still < 1))) this.nutze(u, a); else if (a.id === 'anker' && u.sh <= 0 && u.still < 1 && U.chance(.2)) this.nutze(u, a); }
  }
  /* KI feuert, wenn das Ziel in Reichweite, im Drehbereich und in Sicht ist */
  kiFeuer(u) { for (const w of u.weapons) { if (!this.bereit(u, w)) continue; const t = this.zielFuer(u, w); if (!t || !(t.koeder || this.lebt(t))) continue; const d = dist2(u, t) - (t.r || 1); if (d > w.rw * .94) continue; if (!this.imWinkel(u, t, w.R.v || 0, ARC_RT[w.arc] * (w.arc === 1 ? .75 : 1)) || !this.sicht(u, t)) continue; if (w.R.rakete && d < (w.r[0] - 1) * EK.HU * this.RK) continue; if (w.id === 'torpedo' && (t.sh || 0) + (t.hp || 0) < 130 && U.chance(.98)) continue; this.ausloesen(u, w); } }

  /* ---------- Schritt ---------- */
  step(dt) {
    if (this.over) return; this.time += dt; if (this.tp < EK.TPMAX && (this.tpT += dt) >= EK.TPT) { this.tpT = 0; this.tp++; }
    if (this.flee > 0 && (this.flee -= dt) <= 0) { this.ende_({ win: false, fled: true }); return; } if (this.time > 600) { this.ende_({ win: false, fled: true }); return; }
    if (this.obj.type === 'survive' && this.time > this.obj.n * EK.RUNDE) { this.ende_({ win: true }); return; }
    for (const w of this.waves) if (!w.da && this.time >= w.zeit) { w.da = 1; this.spawn(w.units, 'e', true); this.log(w.txt || TR('Neue Kontakte auf dem Schirm.'), 'bad'); this.fx('welle', { w }); }
    for (const f of this.felsen) { f.x += f.vx * dt; f.z += f.vz * dt; if (Math.hypot(f.x, f.z) > this.AR) { f.vx *= -1; f.vz *= -1; f.x += f.vx * dt * 2; f.z += f.vz * dt * 2; } }
    for (const u of this.units) {
      if (!this.lebt(u)) continue; const e = u.eff; for (const k of ['stasis', 'lahm', 'stoer', 'dodge', 'boost', 'alt', 'nebel', 'riss', 'dash', 'zug']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt); if (u.hc > 0) u.hc -= dt; if (u.dashT > 0) u.dashT -= dt; if (u.zaunT > 0) u.zaunT -= dt; u.still += dt; e.truemmer = false; let gas = false;
      for (const f of this.felder) if (dist2(f, u) < f.r) { if (f.t === 'debris') { e.truemmer = true; e.nebel = Math.max(e.nebel, .1); } else if (f.t === 'gas') { gas = true; e.nebel = Math.max(e.nebel, .1); } else { e.riss = .2; Bilanz.umwelt(u, 0, u.hpMax * .012 * dt); u.hp = Math.max(1, u.hp - u.hpMax * .012 * dt); } }
      if (e.brand > 0) { e.brand -= dt; const w = u.hp; Bilanz.schaden(u.brandBy, { name: TR('Brand'), type: 'therm' }, u, 0, u.brandD * dt); u.hp -= u.brandD * dt; if (Math.floor(e.brand * 2) !== Math.floor((e.brand + dt) * 2)) this.fx('brand', { u, d: u.brandD * .5 }); if (e.brand <= 0) { e.brand = 0; u.brandD = 0; } if (u.hp <= 0 && w > 0) { this.tot(u, u.brandBy); if (this.over) return; continue; } }
      if (u.shDown > 0) { u.shDown -= dt; if (u.shDown <= 0 && u.sub.schild > 0) { u.shDown = 0; u.sh = u.shMax * .25; this.fx('schildan', { u }); } } else if (!gas && u.sub.schild > 0 && u.sh < u.shMax) u.sh = Math.min(u.shMax, u.sh + u.shMax * (u.regen + .015) * u.pips.s / 2 / EK.T * (u.still > 2.5 ? 1.6 : .55) * dt);
      if (u.hullRegen) u.hp = Math.min(u.hpMax, u.hp + u.hpMax * u.hullRegen / EK.T * .8 * dt); u.en = Math.min(u.enMax, u.en + u.wcap * PIP_W[u.pips.w] / EK.T * (e.riss > 0 ? 1.25 : 1) * (e.stoer > 0 ? .3 : 1) * dt);
      for (const a of u.abil) if (a.t > 0) a.t -= dt;
      u.ki.an = u !== this.ich || this.auto; if (u === this.ich) u.flug = (u.flug || 0) + dt; if (u.ki.an) { u.ki.t -= dt; if (u.ki.t <= 0) { u.ki.t = U.rnd(.12, .26); this.denk(u); } this.kiFeuer(u); }
      else { if (!this.lebt(u.tgt)) u.tgt = this.naechster(u); for (const w of u.weapons) if (w.grp === 0 || (w.grp === 1 && this.autof && !u.ctl.f1)) { const t = this.zielFuer(u, w); if (t && dist2(u, t) - (t.r || 1) < w.rw * .95 && this.imWinkel(u, t, w.R.v || 0, ARC_RT[w.arc]) && this.sicht(u, t)) this.ausloesen(u, w); } else if ((w.grp === 1 && u.ctl.f1) || (w.grp === 2 && u.ctl.f2)) this.ausloesen(u, w); }
      this.bewege(u, dt); for (const w of u.weapons) this.waffe(u, w, dt); if (this.over) return;
      /* Punktverteidigung */
      if (u.pd) { u.pdT = (u.pdT || 0) - dt; if (u.pdT <= 0) { const q = this.P.find(p => p.hp > 0 && p.t > 0 && (p.side === 'e') !== (u.side === 'e') && dist2(p, u) < 13 * this.RK); if (q) { u.pdT = .3; q.hp -= 6; this.fx('pd', { u, x: q.x, y: q.y, z: q.z }); if (q.hp <= 0) { q.t = 0; q.weg_ = 1; this.fx('abfang', { x: q.x, y: q.y, z: q.z }); } } else u.pdT = .08; } }
      if (this.obj.type === 'escape' && u.side === 'p' && this.amZiel(u)) { u.escaped = true; this.fx('weg', { u }); if (u === this.ich) { const n = this.units.find(x => x.side === 'p' && this.lebt(x)); if (n) this.wechsel(n); } this.check(); if (this.over) return; }
    }
    this.abstand(); this.geschosse(dt); if (!this.over) this.zonenSchritt(dt); if (!this.over) this.hindernisSchritt(dt);
  }
  fluchtStart() { if (!this.flee && !this.over) { this.flee = 9; return true; } return false; }
  ende_(r) { if (this.over) return; r.round = this.round; r.zeit = this.time; this.over = r; for (const u of this.units) { u.hp = u.hp > 0 ? Math.max(1, Math.round(u.hp)) : 0; } }
  check() {
    if (this.over) return true; const M = this.units.filter(u => u.side === 'p'), F = this.alive('e'), offen = this.waves.filter(w => !w.da);
    if (this.units.some(u => u.vip && u.hp <= 0)) this.ende_({ win: false, vip: true }); else if (!M.some(u => u.hp > 0)) this.ende_({ win: false }); else if (this.obj.type === 'boss') { if (!this.units.some(u => u.boss && u.hp > 0)) this.ende_({ win: true }); }
    else if (this.obj.type === 'escape') { if (M.some(u => u.escaped) && M.every(u => u.hp <= 0 || u.escaped)) this.ende_({ win: true }); else if (!F.length && !offen.length) this.ende_({ win: true }); } else if (!F.length && !offen.length) this.ende_({ win: true }); else if (!F.length && this.obj.type === 'destroy') offen[0].zeit = Math.min(offen[0].zeit, this.time + 2);
    return !!this.over;
  }
}
/* Maßstab für Abstände (in der Ebene 1, im Raumgefecht größer) und Radius des Gefechtsgebiets */
Echt.prototype.SOG = 1; Echt.prototype.RK = 1; Echt.prototype.AR = EK.AR;
