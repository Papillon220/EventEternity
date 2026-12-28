'use strict';
/* EventEternity – Flotte und Werft: Schiffe, Waffen, Kern- und Zusatzmodule in einem Menü, jedes Angebot mit Vergleich zum eigenen Schiff */

const Werft = {
  tab: 'ueb', art: 'tausch', pin: null, hov: null,
  TABS: [['ueb', TR('Überblick')], ['h', TR('Schiffe')], ['w', TR('Waffen')], ['c', TR('Kernmodule')], ['u', TR('Zusatzmodule')]],

  /* ---------- Leistungswerte ---------- */
  /* [Schlüssel, Name, Einheit, Skalenende, nur zeigen wenn vorhanden] – mehr ist überall besser */
  WERTE: [['kraft', TR('Kampfkraft'), '', 400], ['sh', TR('Schaden gegen Schilde'), '', 120], ['hu', TR('Schaden gegen Hülle'), '', 120], ['far', TR('Reichweite'), '', 10], ['hull', TR('Hülle'), '', 600], ['shield', TR('Schild'), '', 500], ['arm', TR('Panzerung'), '', 14], ['regen', TR('Schildladung'), '%', 10], ['move', TR('Bewegung'), '', 9], ['eva', TR('Ausweichen'), '%', 45], ['acc', TR('Zielhilfe'), '%', 30], ['crit', TR('Kritische Treffer'), '%', 20, 6], ['frei', TR('Freie Leistung'), '', 40], ['wcap', TR('Waffenenergie'), '', 40], ['cargo', TR('Frachtraum'), 't', 150], ['fuel', TR('Tank'), 't', 50], ['scan', TR('Scanner'), '', 4, 0], ['mine', TR('Bergbau'), '', 4, 0], ['scoop', TR('Treibstoffsammler'), '', 3, 0], ['hide', TR('Schmuggelfach'), '', 3, 0]],
  /* Schaden je Zug auf ein übliches Ziel (Ausweichen 12, Panzerung 4), begrenzt durch die Waffenenergie */
  werte(s) {
    const t = Ships.stats(s), W = s.w.filter(Boolean).map(w => Ships.weapon(w)), sum = z => {
      const L = W.map(w => { const D = DTYPE[w.type], c = U.clamp(w.acc + t.acc - 9.6, 8, 97) / 100, p = w.pierce || 0; let x = z === 'sh' ? w.dmg * (1 - p) * D.sh : w.dmg * D.hu; if (z === 'hu' && !w.ap) x = Math.max(x * .35, x - 4); const n = (w.cd || 0) + 1; return [x * w.shots * c * (1 + (t.crit + w.crit) / 100 * .6) / n, w.en / n]; }).sort((a, b) => b[0] / b[1] - a[0] / a[1]);
      let en = t.wcap, o = 0; for (const [v, e] of L) { const k = Math.min(1, en / e); o += v * k; en -= e * k; if (en <= 0) break; } return Math.round(o);
    };
    return { kraft: Math.round(Game.power(Object.assign({}, s, { hp: t.hull }))), sh: sum('sh'), hu: sum('hu'), far: Math.max(0, ...W.map(w => w.r[1])), hull: t.hull, shield: t.shield, arm: t.arm, regen: Math.round(t.regen * 1000) / 10, move: t.move, eva: t.eva, acc: t.acc, crit: t.crit, frei: Math.round((t.power - t.used) * 10) / 10, wcap: t.wcap, cargo: t.cargo, fuel: t.fuel, scan: t.scan, mine: t.mine, scoop: t.scoop, hide: t.hide };
  },
  /* Fähigkeiten, die keine Zahl sind */
  koennen: s => s.u.filter(Boolean).filter(u => UTILS[u].act || u === 'punktabwehr').map(u => u === 'punktabwehr' ? TR('Raketenabwehr') : UTILS[u].act.name).concat(s.w.filter(w => w && WEAPONS[w.id].eff === 'stasis').map(() => TR('Stillefeld'))),
  num: (v, u) => `${dec(v)}${u === '%' ? I18N.pz : u ? ' ' + u : ''}`,
  /* Unterschiede als kurze Liste */
  chips(a, b, kurz) {
    const A_ = this.werte(a), B = this.werte(b), o = []; for (const [k, n, u] of this.WERTE) { const d = Math.round((B[k] - A_[k]) * 10) / 10; if (!d || kurz && ['regen', 'crit', 'acc', 'far', 'mine', 'scoop', 'hide', 'scan'].includes(k)) continue; o.push(`<span class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${this.num(Math.abs(d), u)} ${n}</span>`); }
    const x = this.koennen(a), y = this.koennen(b), weg = x.slice(); for (const q of y) { const i = weg.indexOf(q); if (i < 0) o.push(`<span class="up">＋ ${q}</span>`); else weg.splice(i, 1); } for (const q of weg) o.push(`<span class="dn">－ ${q}</span>`);
    return `<div class="dif">${o.join('') || `<span>${TR('keine Änderung')}</span>`}</div>`;
  },

  /* ---------- Was wäre wenn ---------- */
  kopie: s => JSON.parse(JSON.stringify(s)),
  /* v = "i:w0:strahl" | "c:schild:3" | "m:w0:langlauf" | "x:w0" | "h:mantis" */
  sim(s, v) {
    const [t, a, b] = v.split(':'), n = this.kopie(s); if (t === 'h') return this.art === 'tausch' && this.tauschbar(s) ? this.tausch(s, a).n : this.neu(a); if (t === 'c') { n.core[a].g = +b; return n; }
    const i = +a.slice(1); if (t === 'i') { if (a[0] === 'w') n.w[i] = { id: b }; else n.u[i] = b; } if (t === 'x') { if (a[0] === 'w') n.w[i] = null; else n.u[i] = null; } if (t === 'm') { const c = a[0] === 'w' ? n.w[i] : n.core[a.slice(1)]; c.mg = c.mod === b ? Math.min(3, c.mg + 1) : 1; c.mod = b; } return n;
  },
  titel(v) { const [t, a, b] = v.split(':'); return t === 'h' ? HULLS[a].name : t === 'c' ? TR`${CORES[a].name} Klasse ${GRADE[b]}` : t === 'x' ? TR('Platz geleert') : t === 'm' ? MODS[a[0] === 'w' ? 'weapon' : a.slice(1)][b].name : (a[0] === 'w' ? WEAPONS : UTILS)[b].name; },
  neu: h => Ships.create(h, { name: HULLS[h].name, w: HULLS[h].slots.map(z => z === 'S' ? 'puls' : null) }),
  tauschbar: s => !HULLS[s.hull].special,
  /* Tausch: passende Waffen und Module ziehen um, der Rest wird mit dem alten Schiff in Zahlung gegeben */
  tausch(s, h) {
    const H = HULLS[h], n = Ships.create(h, { name: s.name, paint: s.paint }), alt = this.kopie(s), passt = () => { const t = Ships.stats(n); return t.used <= t.power + .01; }; let mit = 0, da = 0;
    s.w.map((w, i) => [w, i]).filter(x => x[0]).sort((a, b) => SIZES[WEAPONS[b[0].id].size] - SIZES[WEAPONS[a[0].id].size]).forEach(([w, i]) => { da++; const z = SIZES[WEAPONS[w.id].size], j = H.slots.map((q, j) => [SIZES[q], j]).filter(q => !n.w[q[1]] && q[0] >= z).sort((a, b) => a[0] - b[0])[0]; if (!j) return; n.w[j[1]] = Object.assign({}, w); if (!passt()) { n.w[j[1]] = null; return; } alt.w[i] = null; mit++; });
    s.u.forEach((u, i) => { if (!u) return; da++; const j = n.u.indexOf(null); if (j < 0) return; n.u[j] = u; if (!passt()) { n.u[j] = null; return; } alt.u[i] = null; mit++; });
    H.slots.forEach((z, i) => { if (z === 'S' && !n.w[i]) { n.w[i] = { id: 'puls' }; if (!passt()) n.w[i] = null; } }); n.hp = Ships.stats(n).hull;
    const gut = Math.max(0, UI.shipWorth(alt) - Game.repairCost(s)); return { n, mit, da, gut, preis: H.price - gut };
  },
  /* kleinster Reaktor, mit dem es ginge */
  reaktor(n) { for (let g = n.core.reaktor.g + 1; g < 6; g++) { const q = this.kopie(n); q.core.reaktor.g = g; const t = Ships.stats(q); if (t.used <= t.power + .01) return TR`Passt ab Reaktor Klasse ${GRADE[g]}.`; } return TR('Dafür ist selbst der größte Reaktor dieses Rumpfs zu klein.'); },

  /* ---------- Leistungsspalte ---------- */
  spalte(s) {
    const v = this.hov || this.pin, n = v && this.sim(s, v), a = this.werte(s), b = n ? this.werte(n) : a; const nm = U.esc(s.name);
    const R = this.WERTE.filter(([k, , , , min]) => min === undefined || a[k] > min || b[k] > min).map(([k, l, u, m]) => {
      const mx = Math.max(m, a[k], b[k]), x = Math.max(0, a[k]), y = Math.max(0, b[k]), lo = Math.min(x, y) / mx * 100, hi = Math.max(x, y) / mx * 100, d = Math.round((b[k] - a[k]) * 10) / 10;
      return `<div class="${d ? 'neu' : ''}"><span>${l}</span><b class="${b[k] < 0 ? 'bad' : ''}">${d ? `<i>${dec(a[k])} →</i> ` : ''}${this.num(b[k], u)}${d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${dec(Math.abs(d))}</em>` : ''}</b><i class="lb"><s style="width:${lo}%"></s>${d ? `<s class="${d > 0 ? 'up' : 'dn'}" style="left:${lo}%;width:${hi - lo}%"></s>` : ''}</i></div>`;
    }).join('');
    let x = ''; if (n) { const t = Ships.stats(n); if (t.used > t.power + .01) x += `<p class="bad">${TR`Der Reaktor schafft das nicht. ${this.reaktor(n)}`}</p>`; if (v[0] === 'h') x += this.flotte(s, n); }
    return `<div class="lh"><small>${n ? TR('Vergleich') : TR('Schiffsleistung')}</small><h3>${n ? v[0] === 'h' ? `${HULLS[s.hull].name} → ${this.titel(v)}` : this.titel(v) : HULLS[s.hull].name}</h3><small>${n ? v[0] === 'h' ? TR`gegenüber „${nm}“` : TR`an Bord der „${nm}“` : this.tab === 'ueb' ? TR`„${nm}“` : TR('Angebot antippen: So ändern sich die Werte')}</small></div><div class="lw">${R}</div>${x}<p class="dim fuss">${TR('Schaden je Zug auf ein übliches Ziel (12 % Ausweichen, Panzerung 4), soweit die Waffenenergie reicht.')}</p>`;
  },
  flotte(s, n) {
    const F = Game.fleet(), i = F.indexOf(s), t = this.art === 'tausch' && this.tauschbar(s); let D = F.slice(); if (t) { if (i >= 0) D[i] = n; } else if (F.length < Game.fleetMax()) D.push(n); else return `<p class="dim">${TR('Die Flotte ist voll. Das neue Schiff käme in Reserve.')}</p>`; if (t && i < 0) return ''; const q = (L, k) => L.reduce((a, x) => a + this.werte(x)[k], 0), z = (l, k, u) => { const a = q(F, k), b = q(D, k); return `<span>${l}</span><b>${a === b ? '' : `<i>${dec(a)} →</i> `}${this.num(b, u)}</b>`; };
    return `<h4>${TR('Ganze Flotte danach')}</h4><div class="kvs">${z(TR('Kampfkraft'), 'kraft', '')}${z(TR('Frachtraum'), 'cargo', 't')}${z(TR('Tank'), 'fuel', 't')}<span>${TR('Verbrauch je Sprung')}</span><b>${TR`${D.length > F.length ? `<i>${TR`${F.length}-fach →`}</i> ` : ''}${D.length}-fach`}</b></div>`;
  },

  /* ---------- Bausteine ---------- */
  /* Angebotskarte: Klick zeigt den Vergleich, die Schaltfläche kauft */
  karte(s, v, o) { const p = this.pin === v, n = o.an ? s : this.sim(s, v); return `<div class="off wk ${o.an ? 'on' : ''} ${p ? 'pin' : ''}" ${o.an ? '' : `data-a="wpin:${v}" data-v="${v}"`}>${o.img ? `<img src="img/archiv/${o.img}.webp" alt="" loading="lazy" draggable="false">` : ''}<div><b>${o.n}</b><small>${o.d}</small>${o.m ? `<small class="meta">${o.m}</small>` : ''}${o.an ? '' : this.chips(s, n, o.kurz)}</div><div class="kn"><button data-a="${o.a}" class="${o.pri ? 'pri' : ''}" ${o.dis || o.an ? 'disabled' : ''}>${o.an ? TR('eingebaut') : o.pr}${o.dis && !o.an ? `<small>${o.dis}</small>` : o.sub && !o.an ? `<small>${o.sub}</small>` : ''}</button>${o.mehr || ''}</div>${p ? `<div class="wdet">${this.spalte(s)}</div>` : ''}</div>`; },
  slots(s, art, can) {
    const H = HULLS[s.hull], z = (k, i, b, d) => `<button class="slot ${UI.slot === k ? 'on' : ''}" data-a="slot:${k}" ${can ? '' : 'disabled'}>${i}<span><b>${b}</b><small>${d}</small></span></button>`;
    if (art === 'w') return s.w.map((w, i) => { const W = w && Ships.weapon(w); return z('w' + i, `<i>${H.slots[i]}</i>`, W ? W.name : TR('Leerer Waffenplatz'), W ? TR`${dec(W.dmg)}${W.shots > 1 ? '×' + W.shots : ''} ${DTYPE[W.type].name} · Reichweite ${W.r[0]}–${W.r[1]} · ${W.pw} Leistung${W.modName ? ` · <em>${W.modName}</em>` : ''}` : TR('frei')); }).join('');
    if (art === 'c') return Object.keys(CORES).map(c => { const m = s.core[c]; return z('c' + c, `<i class="g${m.g}">${GRADE[m.g]}</i>`, CORES[c].name, `${CORES[c].eff(m.g)}${m.mod ? ` · <em>${MODS[c][m.mod].name} ${'I'.repeat(m.mg)}</em>` : ''}`); }).join('');
    return s.u.map((u, i) => z('u' + i, '<i>＋</i>', u ? UTILS[u].name : TR('Leerer Modulplatz'), u ? UTILS[u].desc : TR('frei'))).join('') || `<p class="dim">${TR('Dieser Rumpf hat keine Modulplätze.')}</p>`;
  },
  mods(s, kind, cur, slot) { const M = MODS[kind], mx = Game.modMax(); return `<h4>${TR('Modifikation')}</h4>${Object.keys(M).map(k => { const m = M[k], on = cur.mod === k, g = on ? cur.mg + 1 : 1, c = Game.modCost(m, Math.min(g, 3)), v = `m:${slot}:${k}`, dis = g > 3 ? TR('Höchste Stufe') : m.tech && !G.tech[m.tech] ? TECHS[m.tech].name : g > mx ? TR`Forschung: ${TECHS[mx === 1 ? 'mod1' : 'mod2'].name}` : !Game.can(c) ? TR('Material fehlt') : ''; return this.karte(s, v, { n: `${m.name} ${'I'.repeat(Math.min(3, g))}`, d: m.txt(Math.min(3, g)), m: on ? TR`Aktuell: ${m.txt(cur.mg)}` : '', a: `mod:${slot}:${k}`, pr: `<span class="mc">${matCost(c)}</span>`, dis, sub: on ? TR('Verbessern') : cur.mod ? TR('Ersetzen') : TR('Einbauen'), an: g > 3 }).replace(TR('eingebaut'), TR('Höchste Stufe')); }).join('')}`; },

  /* ---------- Reiter ---------- */
  s_ueb(s, X) {
    const H = HULLS[s.hull], t = Ships.stats(s), { can, base, act, idx } = X;
    return `<div class="kvs"><span>${TR('Pilot')}</span><b>${idx === 0 ? TR`${U.esc(G.name)} (du)` : `<select data-c="pilot"><option value="">${TR('VESTA (Autopilot)')}</option>${G.crew.map(c => `<option value="${c.id}" ${s.pilot === c.id ? 'selected' : ''}>${TR`${c.name}, Stufe ${c.lvl}`}</option>`).join('')}</select>`}</b><span>${TR('Zustand')}</span><b class="${s.hp < t.hull * .5 ? 'bad' : ''}">${TR`Hülle ${s.hp} von ${t.hull}</b>`}</div><div class="row">${act ? idx > 0 ? `<button data-a="flag:${s.uid}" ${can ? '' : 'disabled'}>${TR('Zum Flaggschiff')}</button><button data-a="bench:${s.uid}" ${can ? '' : 'disabled'}>${TR('In Reserve')}</button>` : '' : `<button data-a="activate:${s.uid}" ${can && G.fleet.length < Game.fleetMax() ? '' : 'disabled'}>${TR('In Flotte aufnehmen')}<small>${G.fleet.length}/${Game.fleetMax()}</small></button>`}${G.ships.length > 1 && !H.special && can ? `<button data-a="sellship:${s.uid}">${TR('Verkaufen')}<small>${U.cr(UI.shipWorth(s))}</small></button>` : ''}${can && s.hp < t.hull ? `<button data-a="fix:${s.uid}">${TR('Reparieren')}<small>${Game.hasYard() && base ? TR('kostenlos') : U.cr(Game.repairCost(s))}</small></button>` : ''}</div><h4>${TR('Waffen')}</h4>${this.slots(s, 'w', can)}<h4>${TR('Kernmodule')}</h4>${this.slots(s, 'c', can)}<h4>${TR('Zusatzmodule')}</h4>${this.slots(s, 'u', can)}<h4>${TR('Lackierung')}</h4><div class="paints">${Object.keys(PAINTS).map(p => { const L = SHIP_LOOK[s.hull] || [0x888888, 0xffffff], P = PAINTS[p], c = x => '#' + x.toString(16).padStart(6, '0'); return `<button data-a="paint:${p}" class="${s.paint === p ? 'on' : ''}" title="${P.name}" style="--a:${c(P.main ?? L[0])};--b:${c(P.acc ?? L[1])}"></button>`; }).join('')}</div><p class="lore">${H.desc || ''}</p>`;
  },
  s_h(s, { st }) {
    const tb = this.tauschbar(s), t = this.art === 'tausch' && tb, voll = G.fleet.length >= Game.fleetMax();
    return `<div class="seg kl breit" role="group"><button data-a="wart:tausch" class="${t ? 'on' : ''}" ${tb ? '' : 'disabled'}>${TR('Eintauschen')}</button><button data-a="wart:neu" class="${t ? '' : 'on'}">${TR('Zusätzlich kaufen')}</button></div><p class="dim">${t ? TR`„${U.esc(s.name)}“ wird in Zahlung gegeben. Passende Waffen und Zusatzmodule ziehen um, Kernmodule bleiben im alten Rumpf und werden angerechnet.` : TR`${tb ? '' : TR('Dieses Schiff nimmt niemand in Zahlung. ')}Aktive Flotte: ${G.fleet.length} von ${Game.fleetMax()}.${voll ? TR(' Ein weiteres Schiff käme in Reserve.') : ''} Verglichen wird mit „${U.esc(s.name)}“.`}</p>${Game.shipsFor(st).map(h => {
      const H = HULLS[h], lock = H.rep && (G.rep[H.rep[0]] || 0) < H.rep[1], T = t && this.tausch(s, h), pr = T ? T.preis : H.price, same = t && s.hull === h, L = `<button class="lk" data-a="archiv:h:${h}">${TR('Im Archiv')}</button>`; if (same) return `<div class="off wk on"><img src="img/archiv/s_${h}.webp" alt=""><div><b>${H.name}</b><small>${TR`${H.cls}. Damit fliegt ihr gerade.`}</small></div><div class="kn">${L}</div></div>`;
      return this.karte(s, 'h:' + h, { img: 's_' + h, n: `${H.name} <i class="sz">${H.cls}</i>`, d: H.desc, m: TR`Waffen ${H.slots.join(' ')} · ${H.utils} Module${T ? ` ${TR`· Neupreis ${U.cr(H.price)}, Anrechnung ${U.cr(T.gut)}${T.da ? ` ${TR`· ${T.mit} von ${T.da} Ausrüstungen ziehen um`}` : ''}`}` : ''}`, a: `buyship:${h}`, pri: 1, pr: pr < 0 ? `+${U.cr(-pr)}` : U.cr(pr), sub: t ? TR('Eintauschen') : TR('Kaufen'), dis: lock ? TR`Ruf ${H.rep[1]} bei ${FACTIONS[H.rep[0]].short}` : G.credits < pr ? TR('Zu teuer') : '', mehr: L, kurz: 1 });
    }).join('')}`;
  },
  s_w(s, X) {
    const i = +UI.slot.slice(1), z = HULLS[s.hull].slots[i], cur = s.w[i], back = cur ? Math.round(WEAPONS[cur.id].price * .7) : 0; let h = this.slots(s, 'w', 1);
    if (cur) h += this.mods(s, 'weapon', cur, 'w' + i) + `<button class="rm" data-a="uninst:w${i}" data-v="x:w${i}">${TR`${WEAPONS[cur.id].name} ausbauen`}<small>+${U.cr(back)}</small></button>`;
    let L = (X.st ? Game.weaponsFor(X.st) : []).concat(X.base && G.tech.ithwaffen ? Object.values(WEAPONS).filter(w => w.ith) : []); L = L.filter(w => SIZES[w.size] <= SIZES[z]).sort((a, b) => SIZES[b.size] - SIZES[a.size] || a.price - b.price); h += `<h4>${TR`Angebote für Waffenplatz ${i + 1}, Größe ${z}`}</h4>`;
    if (!L.length) return h + `<p class="dim">${X.base ? TR('Im Refugium entstehen nur Ith-Waffen (Forschung: Resonanzwaffen). Menschliche Waffen verkaufen die Stationen.') : TR('Hier gibt es nichts Passendes.')}</p>`;
    return h + (back ? `<p class="dim">${TR`Die alte Waffe wird mit ${U.cr(back)} verrechnet.${cur.mod ? TR(' Ihre Modifikation geht beim Wechsel verloren.') : ''}`}</p>` : '') + L.map(w => this.karte(s, `i:w${i}:${w.id}`, { img: 'w_' + w.id, n: `${w.name} <i class="sz">${w.size}</i>`, d: w.desc, m: TR`${dec(w.dmg)}${w.shots > 1 ? '×' + w.shots : ''} ${DTYPE[w.type].name} · Reichweite ${w.r[0]}–${w.r[1]} · ${w.acc} % · ${w.en} Energie · ${ARC[w.arc].name}${w.ammo ? TR` · ${w.ammo} Schuss` : ''}${w.ith ? ` · ${w.ith} ⟁` : ''}`, a: `inst:w${i}:${w.id}`, pr: this.preis(w.price - back), dis: this.sperre(s, `i:w${i}:${w.id}`, w, w.price - back), sub: cur ? TR('Wechseln') : TR('Einbauen'), an: cur && cur.id === w.id, mehr: `<button class="lk" data-a="archiv:w:${w.id}">${TR('Im Archiv')}</button>` })).join('');
  },
  preis: c => c < 0 ? TR('kostenlos') : U.cr(c),
  sperre(s, v, X, c) { const t = Ships.stats(this.sim(s, v)); return t.used > t.power + .01 ? TR('Leistung fehlt') : G.credits < c ? TR('Zu teuer') : X.ith && G.mats.ith < X.ith ? TR('Ith-Fragmente fehlen') : ''; },
  s_c(s, X) {
    const id = UI.slot.slice(1), m = s.core[id], mx = X.st ? Game.maxGrade(X.st) : Game.hasYard() ? 5 : 0, alt = m.g > 1 ? Math.round(Ships.corePrice(s.hull, id, m.g) * .7) : 0; let h = this.slots(s, 'c', 1) + `<h4>${TR`${CORES[id].name} aufrüsten`}</h4><p class="dim">${CORES[id].desc}${alt ? ` ${TR`Das alte Modul wird mit ${U.cr(alt)} verrechnet.`}` : ''}</p>`; if (m.g > 4) h += `<p class="good">${TR('Besser als Klasse A baut es niemand.')}</p>`;
    for (let g = m.g + 1; g <= 5; g++) { const pr = Math.max(0, Ships.corePrice(s.hull, id, g) - alt); h += this.karte(s, `c:${id}:${g}`, { n: TR`Klasse ${GRADE[g]}`, d: CORES[id].eff(g), a: `core:${id}:${g}`, pr: U.cr(pr), sub: TR('Aufrüsten'), dis: g > mx ? (mx ? TR('Nur auf Industrie- und Militärstationen') : TR('Hier nicht erhältlich')) : G.credits < pr ? TR('Zu teuer') : '' }); } return h + this.mods(s, id, m, 'c' + id);
  },
  s_u(s, X) {
    if (!s.u.length) return this.slots(s, 'u', 1); const i = +UI.slot.slice(1), cur = s.u[i], back = cur ? Math.round(UTILS[cur].price * .7) : 0; let h = this.slots(s, 'u', 1); if (cur) h += `<button class="rm" data-a="uninst:u${i}" data-v="x:u${i}">${TR`${UTILS[cur].name} ausbauen`}<small>+${U.cr(back)}</small></button>`;
    const L = Object.values(UTILS).filter(u => u.ith ? G.tech.ithwaffen && X.base : X.st); return `${h}<h4>${TR`Angebote für Modulplatz ${i + 1}`}</h4>${back ? `<p class="dim">${TR`Das alte Modul wird mit ${U.cr(back)} verrechnet.`}</p>` : ''}` + (L.map(u => this.karte(s, `i:u${i}:${u.id}`, { n: u.name, d: u.desc, m: [u.act && u.act.tip, u.ith && `${u.ith} ⟁`].filter(Boolean).join(' · '), a: `inst:u${i}:${u.id}`, pr: this.preis(u.price - back), dis: this.sperre(s, `i:u${i}:${u.id}`, u, u.price - back), sub: cur ? TR('Wechseln') : TR('Einbauen'), an: cur === u.id })).join('') || `<p class="dim">${TR('Zusatzmodule verkaufen die Stationen.')}</p>`);
  },
  html() {
    const s = Game.ship(UI.shipSel) || Game.flag(), H = HULLS[s.hull], st = UI.docked(), base = UI.atBase(), can = !!st || base, X = { st, base, can, act: G.fleet.includes(s.uid), idx: G.fleet.indexOf(s.uid) }; if (!can || this.tab === 'h' && !st) this.tab = 'ueb';
    if (this.tab === 'ueb' || this.tab === 'h') UI.slot = null; else if (!UI.slot || UI.slot[0] !== this.tab || this.tab !== 'c' && +UI.slot.slice(1) >= s[this.tab].length) UI.slot = this.tab + (this.tab === 'c' ? 'reaktor' : 0);
    const fl = G.ships.length < 2 ? '' : `<div class="ships">${G.ships.map(x => `<button data-a="ship:${x.uid}" class="${x === s ? 'on' : ''} ${G.fleet.includes(x.uid) ? 'act' : ''}"><b>${U.esc(x.name)}</b><small>${HULLS[x.hull].name}${G.fleet[0] === x.uid ? TR(' · Flaggschiff') : G.fleet.includes(x.uid) ? TR(' · aktiv') : TR(' · Reserve')}</small><i class="bar hp"><s style="width:${x.hp / Ships.stats(x).hull * 100}%"></s></i></button>`).join('')}</div>`;
    return `<div class="phead"><small>${can ? `${TR`Werft · ${st ? POI[st].n : TR('Refugium Kairos')} ·`} ` : ''}${H.cls}</small><h2 class="edit" data-a="rename" title="${TR('Umbenennen')}">${TR`${U.esc(s.name)} <i>umbenennen</i>`}</h2>${can ? '' : `<div><span class="tag warn">${TR('Kaufen und umbauen geht nur im Dock')}</span></div>`}${fl}</div>${can ? `<div class="tabs">${this.TABS.filter(t => t[0] !== 'h' || st).map(([k, n]) => `<button data-a="werft:${k}" class="${this.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}<div class="wf"><div class="pbody">${this['s_' + this.tab](s, X)}</div><aside class="lst">${this.spalte(s)}</aside></div>`;
  },
  /* Vorschau beim Überfahren, ohne die Liste neu zu bauen */
  zeig(v) { if (this.hov === v) return; this.hov = v; const a = U.$('#panel .lst'); if (a && UI.scr === 'fleet') a.innerHTML = this.spalte(A._s()); },
  /* 3D: neues Schiff neben dem alten, neue Waffe gleich montiert */
  buehne() { const s = A._s(), v = this.pin; if (v && v[0] === 'h') HangarView.exhibit('h', [s.hull, v.slice(2)], Archiv.FARBE); else HangarView.show(v ? this.sim(s, v) : s); if (Gfx.view !== HangarView) Gfx.setView(HangarView); },
  weg() { this.pin = this.hov = null; },
};

/* ---------- Anbindung ---------- */
{
  UI.r_fleet = () => Werft.html(); UI.shipWorth = s => Math.round(Ships.value(s) * .62 / 100) * 100;
  const go = UI.go; UI.go = function (s) { Werft.weg(); go.call(this, s); };
  /* Blätterstand behalten, wenn die Liste neu entsteht; am Handy blättert der ganze Kasten */
  const re = UI.refresh; UI.refresh = function (top) { const q = this.scr === 'fleet' && !top ? ['.pbody', '.wf', '.lst', '.tabs'].map(x => { const e = U.$('#panel ' + x); return [x, e ? e.scrollTop : 0, e ? e.scrollLeft : 0]; }) : null; re.call(this, top); if (this.scr !== 'fleet') return; if (q) for (const [x, y, z] of q) { const e = U.$('#panel ' + x); if (e) { e.scrollTop = y; e.scrollLeft = z; } } const t = U.$('#panel .tabs'), o = t && U.$('.on', t); if (o && t.scrollWidth > t.clientWidth) t.scrollLeft = o.offsetLeft - 40; };
  document.addEventListener('pointerover', e => { if (UI.scr !== 'fleet' || e.pointerType === 'touch' || !e.target.closest) return; const b = e.target.closest('#panel [data-v]'); if (b || !e.target.closest('#panel .lst')) Werft.zeig(b ? b.dataset.v : null); });
  document.addEventListener('focusin', e => { const b = UI.scr === 'fleet' && e.target.closest && e.target.closest('#panel [data-v]'); if (b) Werft.zeig(b.dataset.v); });
  Object.assign(A, {
    werft(k) { const da = UI.scr === 'fleet'; Werft.tab = k; UI.slot = null; Snd.fx('ui'); if (!da) { UI.go('fleet'); return; } const v = Werft.pin; Werft.weg(); if (v) Werft.buehne(); UI.refresh(true); },
    wart(k) { Werft.art = k; Snd.fx('ui'); UI.refresh(); },
    wpin(...r) { const v = r.join(':'); Werft.hov = null; Werft.pin = Werft.pin === v ? null : v; Snd.fx('ui'); Werft.buehne(); UI.refresh(); },
    slot(k) { if (!k) return; const neu = Werft.tab !== k[0], v = Werft.pin; Werft.weg(); Werft.tab = k[0]; UI.slot = k; Snd.fx('ui'); if (v) Werft.buehne(); UI.refresh(neu); },
    ship(id) { UI.shipSel = id; UI.slot = null; Werft.weg(); Werft.buehne(); Snd.fx('ui'); UI.refresh(true); },
    _re() { const s = A._s(), t = Ships.stats(s); s.hp = Math.min(s.hp, t.hull); G.fuel = Math.min(G.fuel, Game.fuelMax()); Werft.weg(); HangarView.show(s); UI.refresh(); Game.save(); },
    async buyship(h) {
      const H = HULLS[h], s = A._s(), t = Werft.art === 'tausch' && Werft.tauschbar(s), T = t && Werft.tausch(s, h), pr = T ? T.preis : H.price, st = UI.docked(); if (!st || !Game.shipsFor(st).includes(h) || G.credits < pr || H.rep && (G.rep[H.rep[0]] || 0) < H.rep[1]) return;
      const i = await UI.choice({ b: 'schiff_' + h, k: H.maker, t: t ? TR`„${U.esc(s.name)}“ gegen ${H.name} tauschen?` : TR`${H.name} kaufen?`, txt: H.desc, html: `<p class="dim">${TR`Gegenüber „${U.esc(s.name)}“ (${HULLS[s.hull].name})`}</p>${Werft.chips(s, T ? T.n : Werft.neu(h), 1)}`, ch: [{ l: t ? TR('Eintauschen') : TR('Kaufen'), c: 'pri', sub: pr < 0 ? TR`Ihr bekommt ${U.cr(-pr)}` : U.cr(pr) }, { l: TR('Noch nicht') }] }); if (i) return;
      let n; if (t) { n = T.n; n.name = U.pick(NAMES.ship); n.paint = 'werk'; n.pilot = s.pilot; const j = G.fleet.indexOf(s.uid), k = G.ships.indexOf(s); G.ships[k] = n; if (j >= 0) G.fleet[j] = n.uid; if (Game.cargoFree() < 0) { G.ships[k] = s; if (j >= 0) G.fleet[j] = s.uid; UI.toast(TR('Eure Fracht passt nicht in das neue Schiff. Zuerst verkaufen.'), 'bad'); return; } }
      else { n = Ships.create(h, { w: H.slots.map(z => z === 'S' ? 'puls' : null) }); G.ships.push(n); if (G.fleet.length < Game.fleetMax()) { G.fleet.push(n.uid); const c = G.crew.find(c => !G.ships.some(x => x.pilot === c.id)); if (c) n.pilot = c.id; } }
      G.credits -= pr; G.fuel = Math.min(G.fuel, Game.fuelMax()); Snd.fx('level'); Snd.say(TR('Glückwunsch zum neuen Schiff, Captain.')); UI.shipSel = n.uid; UI.slot = null; Werft.tab = 'ueb'; UI.go('fleet'); if (!G.fleet.includes(n.uid)) UI.toast(TR('Die Flotte ist voll. Das neue Schiff wartet in Reserve.'), ''); Game.save();
    },
  });
}
