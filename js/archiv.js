'use strict';
/* EventEternity – Archiv im Logbuch: bekannte Schiffe und Waffen, Vergleich, Stammbäume */

/* Herkunft: [Baujahr, Vorläufer, Geschichte]. Baujahr 0 = unbekannt */
const LINIE = {
  h: {
    sperling: [2871, [], TR('Entwickelt aus Ladekränen, die nach dem Zollkrieg niemand mehr brauchte. Der Freibund hatte kein Geld für Jäger, also baute er dieses Schiff und nannte es so.')],
    dromedar: [2879, ['sperling'], TR('Zwei Triebwerke des Sperlings, dazu so viel Laderaum, wie sie gerade noch bewegen können. Es war als Notlösung für einen Hungerwinter gedacht. Der Winter ging vorbei, das Schiff blieb.')],
    sandlaeufer: [2890, ['dromedar'], TR('Tharsis kaufte zwölf Dromedare und schickte sie in den Sturm. Drei kehrten zurück. Aus dem, was an ihnen noch hielt, entstand der Erntekreuzer.')],
    karawane: [2893, ['dromedar'], TR('Meridian verlängerte das Dromedar um ein Rückgrat, an dem sich Container austauschen lassen. Seitdem muss kein Schiff mehr warten, und kaum eine Besatzung kommt noch von Bord.')],
    leviathan: [2912, ['karawane'], TR('Als das Lindwurm-Konsortium drei Karawanen zu einem Rumpf verschweißte, sagten die Lotsen, er sei zu lang für jeden Sprung. Der erste Leviathan brauchte elf Stunden für einen Augenblick.')],
    einsiedler: [2918, ['dromedar'], TR('Ein Schürfer aus Halden panzerte sein Dromedar mit dem Gestein, das er abbaute. Er kam nach zwei Jahren zurück und bat, man möge die Lichter ausmachen.')],
    frachter: [2905, ['karawane'], TR('Die unbewaffnete Ausführung der Karawane. Sie fliegt im Konvoi, weil sie allein nicht ankommt.')],
    falk: [2902, ['sperling'], TR('Nach der Blockade von Halden zeichnete eine Mechanikerin in einer Nacht einen Jäger, der einem Zollkreuzer davonfliegen kann. Ihr Name steht auf jedem Falk, innen, wo ihn nur der Pilot sieht.')],
    korsar: [2921, ['falk'], TR('In Aschefall fand man das Geschütz einer zerstörten Festung und einen Falk ohne Piloten. Von den ersten fünf Schiffen dieser Art kamen zwei zurück.')],
    hellebarde: [2896, ['sperling'], TR('Das Konkordat erbeutete einen Sperling und übergab ihn der Helion-Werft mit einem einzigen Satz: Baut etwas, das ihn einholt.')],
    phalanx: [2909, ['hellebarde'], TR('Nach der Schlacht am Ehrenring flogen zwei Hellebarden ineinander verkeilt nach Hause. Die Werft trennte sie nicht mehr. Aus ihrem Umriss wurde ein Bauplan.')],
    exzellenz: [2926, ['phalanx'], TR('Der Konstrukteur hatte zuvor Kathedralen gebaut. Gefragt, was beides verbinde, sagte er: Man soll darin klein werden.')],
    station_verteidigung: [2938, ['phalanx'], TR('Der Geschützring einer Phalanx, fest im Fels verankert. Er bewacht das Refugium, seit dort wieder Menschen schlafen.')],
    grille: [2888, [], TR('Gebaut für die Suche nach der Elegie-Expedition: ein Cockpit, ein Triebwerk, Treibstoff für einen Weg. Der Rückweg kam erst in der zweiten Baureihe hinzu.')],
    mantis: [2899, ['grille'], TR('Meridian gab der Grille Waffenholme, nachdem ein Kurier mit einem Vertrag verschwunden war, der einen Krieg hätte verhindern sollen.')],
    ornis: [2907, ['mantis'], TR('Ein Mantis-Plan, der in Ocker in fremde Hände geriet. Die Handwerker dort kannten den Sturm besser als jede Werft und änderten nur die Tragflächen. Danach konnte das Schiff im Staub sehen.')],
    rochen: [2915, ['grille'], TR('Aus einer Grille, der man alles genommen hat, was leuchtet, sendet oder wärmt. Wer sie umgebaut hat, steht in keiner Akte. Auch das gehört zum Entwurf.')],
    albatros: [2904, ['grille'], TR('Das Institut Tessera wollte eine Grille, die ein Jahr lang durchhält. Der erste Albatros blieb zwei. Seine Besatzung bestand darauf, es sei ein Nachmittag gewesen.')],
    meduse: [2931, ['albatros'], TR('Entstanden, weil jeder feste Rumpf die Messungen am Rand der Ewigkeit verfälschte. Also ließ man fast alles weg, bis auf die Menschen.')],
    ammonit: [2924, ['albatros'], TR('Haus Lumen ließ den Albatros um Archive und gepanzerte Innendecks erweitern. Was in den innersten Kammern liegt, steht in keinem Kaufvertrag.')],
    astrolabium: [2788, [], TR('Älter als jede Werft, die behauptet, es gebaut zu haben. Fragt man die Gilde nach dem ersten, so antwortet sie, es sei noch unterwegs.')],
    splitter: [0, [], TR('Kein Baujahr, keine Naht, keine Schraube. Splitter werden nicht gebaut. Sie fehlen irgendwo.')],
    chorist: [0, ['splitter'], TR('Wenn genug Splitter denselben Ton halten, bleiben sie zusammen. Was daraus entsteht, singt weiter.')],
    waechter: [0, ['chorist'], TR('Ein Chorist, der lange genug auf eine Stelle gesehen hat. Etwa neuntausend Jahre.')],
    kathedrale: [0, ['waechter'], TR('Hier endet die Reihe. Vielleicht beginnt sie auch hier, und alles andere ist nur das, was von ihr abfiel.')],
    aeonenklinge: [2947, ['astrolabium', 'chorist'], TR('Der Kern der Gilde, das Skelett der Ith, ein Cockpit von Menschenhand. In Kairos zusammengefügt von Leuten, die nicht wussten, wie es geht, bis sie es getan hatten.')],
  },
  w: {
    puls: [2790, [], TR('Ein Werkzeug, mit dem man Rost von Schiffsrümpfen brannte. Im ersten Winter der Blockade richtete jemand es nach draußen.')],
    strahl: [2841, ['puls'], TR('Ein Pulslaser ohne Pause. Man musste erst lernen, die Hitze abzuführen, und verlor dabei zwei Werkstätten.')],
    lanze: [2897, ['strahl'], TR('Sechs Strahllaser, gebündelt zu einem. Bei der Erprobung schnitt sie durch das Ziel, durch die Halle dahinter und durch einen Mond, der noch heute die Narbe trägt.')],
    laserturm: [2862, ['puls'], TR('Entwickelt für Frachter, deren Piloten zu oft zurückblicken mussten.')],
    ion: [2874, ['puls'], TR('Ein misslungener Versuch mit dem Pulslaser löschte im ganzen Labor das Licht. Erst Stunden später begriff man, was man gefunden hatte.')],
    plasma: [2919, ['ion', 'strahl'], TR('Zwei Arbeitsgruppen suchten dasselbe und wussten nichts voneinander. An der Stelle, an der sie sich trafen, ist heute ein See.')],
    gatling: [2766, [], TR('Der Gedanke ist älter als die Raumfahrt. Manche Dinge nimmt eine Art mit, wohin sie auch geht.')],
    kuppel: [2811, ['gatling'], TR('Eine Schnellfeuerkanone auf einem Drehkranz, zuerst eingebaut in Rettungsschiffe, die nicht mehr wehrlos sein wollten.')],
    multi: [2838, ['gatling'], TR('Drei Kanonen an einem Verschluss. Der Rückstoß riss den Prototyp aus der Halterung. Seitdem baut man das Schiff um die Waffe.')],
    batterie: [2883, ['multi'], TR('Aus mehreren Multikanonen wurde ein Deck, aus dem Deck ein Schiffstyp und aus dem Schiffstyp ein Friede, der neun Jahre hielt.')],
    rail: [2858, ['gatling'], TR('Ein Katapult, mit dem man Nachrichtenkapseln zu entlegenen Stationen schoss. Eine davon traf. Danach wurden keine Nachrichten mehr verschickt.')],
    raketen: [2779, [], TR('Rettungssignale, denen man eine Ladung gab. Noch heute steigen sie auf wie eine Bitte.')],
    lenk: [2846, ['raketen'], TR('Man lehrte die Raketen, ihr Ziel wiederzuerkennen. Einige suchen noch immer nach Schiffen, die es lange nicht mehr gibt.')],
    torpedo: [2891, ['lenk'], TR('Gebaut gegen Schiffe, für die alles andere zu klein war. In jeden Schacht passt einer. Man lädt ihn schweigend.')],
    splitterstrahl: [0, [], TR('Der erste lag vierzig Jahre als Andenken auf einem Kaminsims in Aurelia. Eines Abends sprach jemand im Haus die richtigen fünf Töne.')],
    aeonenlanze: [0, ['splitterstrahl'], TR('Dasselbe Licht, nur geduldiger. Es kommt vom Ende des Ziels her.')],
    stillefeld: [0, ['splitterstrahl'], TR('Vermutlich war es nie eine Waffe. Solvang glaubt, die Ith hätten darin ihre Kinder schlafen gelegt.')],
    horizont: [0, ['aeonenlanze', 'stillefeld'], TR('Hält die Zeit an und lässt sie zugleich vergehen. Beides kann nicht wahr sein. An der Stelle, an der es dennoch wahr wird, entsteht das Loch.')],
  },
};
/* Beschreibung der Rümpfe, die niemand verkauft */
Object.assign(HULLS.splitter, { desc: TR('Schwarzes Glas, das fliegt. Es hat keine Naht und kein Triebwerk. Es bewegt sich, als würde es sich erinnern.') }); Object.assign(HULLS.chorist, { desc: TR('Zwei Bögen, dazwischen Saiten aus Licht. Man hört ihn, bevor man ihn sieht, auch im Vakuum.') }); Object.assign(HULLS.waechter, { desc: TR('Ein Kranz aus Klingen um ein Licht, das euch ansieht. Wohin es blickt, bleibt etwas stehen.') }); Object.assign(HULLS.kathedrale, { desc: TR('Zu groß für ein Schiff, zu wach für ein Bauwerk. Splitter gehen in ihr ein und aus, und jeder trägt einen anderen Ton hinein.') });
Object.assign(HULLS.frachter, { desc: TR('Das gewöhnliche Schiff des Saums. Ohne sie wäre es in jeder Siedlung nach vierzig Tagen still.') }); Object.assign(HULLS.station_verteidigung, { desc: TR('Eine gepanzerte Plattform mit zwei Geschützen, im Fels verankert. Hinter ihr liegt alles, was ihr habt.') });

const Archiv = {
  A: { h: HULLS, w: WEAPONS }, FARBE: ['#d9822b', '#3987e5', '#199e70'],
  st: { tab: 'log', view: 'liste', h: null, w: null, vh: [], vw: [], voll: 0, sort: 'stufe' },
  ALLE: { h: Object.keys(HULLS), w: Object.keys(WEAPONS) },
  book() { return G.arch = G.arch || { h: [], w: [] }; },
  knows(k, id) { return this.book()[k].includes(id); },
  /* neue Einträge aufnehmen; still = ohne Meldung */
  see(k, ids, still) { const B = this.book()[k], neu = [...new Set(ids)].filter(i => i && this.A[k][i] && !B.includes(i)); B.push(...neu); if (neu.length && !still) UI.toast(`${TR`Archiv: <b>${neu.map(i => this.A[k][i].name).slice(0, 3).join(', ')}</b>${neu.length > 3 ? ' ' + TR`und ${neu.length - 3} weitere` : ''}`}`, neu.some(i => this.A[k][i].ith) ? 'ith' : ''); return neu.length; },
  /* Besitz und Angebote aller besuchten Systeme; ergänzt auch ältere Spielstände */
  sync(still = 1) {
    const h = [], w = []; for (const s of G.ships) { h.push(s.hull); for (const q of s.w) if (q) w.push(q.id); }
    for (const st of STATIONS) if ((G.known[st.sys] || {}).v) { h.push(...Game.shipsFor(st.id)); w.push(...Game.weaponsFor(st.id).map(x => x.id)); }
    if (G.tech.ithwaffen) w.push(...this.ALLE.w.filter(i => WEAPONS[i].ith)); if (G.tech.klinge) h.push('aeonenklinge'); if (G.flags.ithwach) h.push('splitter'); if (G.base.owned) h.push('station_verteidigung'); return this.see('h', h, still) + this.see('w', w, still);
  },
  /* Gegner und Verbündete eines Gefechts */
  fight(list) { const S = list.map(e => e.ship || e); return this.see('h', S.map(s => s.hull)) + this.see('w', S.flatMap(s => s.w || []).filter(Boolean).map(x => x.id), 1); },

  /* ---------- Werte ---------- */
  stats(id, voll = this.st.voll) { const H = HULLS[id], c = {}; for (const k in CORES) c[k] = { g: voll ? 5 : 1 }; return Object.assign(Ships.stats({ hull: id, core: c, w: [], u: [] }), { utils: H.utils, price: H.price || 0 }); },
  MH: [['hull', TR('Hülle')], ['shield', TR('Schild')], ['arm', TR('Panzerung')], ['move', TR('Bewegung'), TR('Felder')], ['eva', TR('Ausweichen'), '%'], ['power', TR('Leistung')], ['wcap', TR('Waffenenergie')], ['cargo', TR('Frachtraum'), 't'], ['fuel', TR('Treibstoff'), 't'], ['utils', TR('Modulplätze')], ['price', TR('Preis'), 'Cr', 1]],
  /* Schaden je Zug auf ein übliches Ziel (Ausweichen 12, Panzerung 4), gleiche Formel wie im Gefecht */
  dmg(W, d, ziel) { if (d < W.r[0] || d > W.r[1]) return 0; const D = DTYPE[W.type], c = U.clamp(W.acc - 12 * .8 - Math.max(0, d - (W.r[0] + W.r[1]) / 2) * 4, 8, 97) / 100; let x; if (ziel === 'sh') x = W.dmg * (1 - (D.pierce || 0)) * D.sh; else { x = W.dmg * D.hu; if (!W.ap) x = Math.max(x * .35, x - 4); } return x * W.shots * c / ((W.cd || 0) + 1); },
  peak(W, z) { let m = 0; for (let d = 1; d < 11; d++) m = Math.max(m, this.dmg(W, d, z)); return m; },
  MW: [['sh', TR('Gegen Schilde'), TR('je Zug')], ['hu', TR('Gegen Hülle'), TR('je Zug')], ['acc', TR('Treffer'), '%'], ['far', TR('Reichweite'), TR('Felder')], ['en', TR('Energie je Schuss'), '', 1], ['pw', TR('Leistungsbedarf'), '', 1], ['eff', TR('Schaden je Energie')], ['price', TR('Preis'), 'Cr', 1]],
  wstats(id) { const W = WEAPONS[id], sh = this.peak(W, 'sh'), hu = this.peak(W, 'hu'); return { sh, hu, acc: W.acc, far: W.r[1], en: W.en, pw: W.pw, eff: Math.max(sh, hu) * ((W.cd || 0) + 1) / W.en, price: W.price }; },
  val(k, id) { return k === 'h' ? this.stats(id) : this.wstats(id); },
  max(k, key) { return Math.max(1e-6, ...this.ALLE[k].filter(i => this.knows(k, i)).map(i => this.val(k, i)[key])); },
  num(v, u) { return u === 'Cr' ? (v ? U.cr(v) : TR('unverkäuflich')) : `${v < 10 && v % 1 ? dec(v) : U.fmt(Math.round(v))}${u ? ' ' + u : ''}`; },
  bar(v, mx, col, t = '') { return `<i class="vb" title="${t}"><s style="width:${v ? Math.max(1.5, Math.min(100, v / mx * 100)) : 0}%;background:${col}"></s></i>`; },
  /* wo zu haben */
  shops(k, id) { return STATIONS.filter(s => (k === 'h' ? Game.shipsFor(s.id).includes(id) : Game.weaponsFor(s.id).some(w => w.id === id))); },
  where(k, id) {
    const X = this.A[k][id]; if (k === 'h' && X.npc) return X.ith ? TR('Nirgends. Es findet euch.') : TR('Unverkäuflich'); if (id === 'aeonenklinge') return TR('Refugium Kairos, Forschung „Hybridrumpf“'); if (k === 'w' && X.ith) return TR('Refugium Kairos, Forschung „Resonanzwaffen“');
    const S = this.shops(k, id), K = S.filter(s => (G.known[s.sys] || {}).v), n = S.length - K.length; return (K.slice(0, 5).map(s => `<button class="lk" data-a="track:${s.sys}">${s.n}</button>`).join(' ') || TR('Noch keine bekannte Werft')) + (K.length > 5 ? ' ' + TR`und ${K.length - 5} weitere` : n > 0 && !K.length ? '' : '');
  },
  img(k, id, c = '') { return `<img class="${c}" src="img/archiv/${k === 'h' ? 's' : 'w'}_${id}.webp" alt="" loading="lazy" draggable="false">`; },
  tierName: id => ['', TR('Klasse I'), TR('Klasse II'), TR('Klasse III'), TR('Klasse IV'), TR('Klasse V')][HULLS[id].tier],
  kids(k, id) { return this.ALLE[k].filter(i => LINIE[k][i][1].includes(id)); },
  jahr: (k, id) => LINIE[k][id][0] || 'unbekannt',

  /* ---------- Seiten ---------- */
  html() {
    const S = this.st, k = S.tab, B = this.book()[k], all = this.ALLE[k], N = k === 'h' ? TR('Schiffe') : TR('Waffen'); const V = [['liste', TR('Verzeichnis')], ['vergl', TR('Vergleich')], ['baum', TR('Stammbaum')]];
    return `<div class="phead"><small>${TR`Archiv · ${B.length} von ${all.length} bekannt`}</small><h2>${N}</h2></div>${this.tabs()}<div class="seg" role="group">${V.map(([v, n]) => `<button data-a="arv:${v}" class="${S.view === v ? 'on' : ''}">${n}${v === 'vergl' && S['v' + k].length ? ` (${S['v' + k].length})` : ''}</button>`).join('')}</div><div class="pbody">${this['s_' + S.view](k)}</div>`;
  },
  tabs() { const t = this.st.tab; return `<div class="tabs">${[['log', TR('Logbuch')], ['h', TR('Schiffe')], ['w', TR('Waffen')]].map(([v, n]) => `<button data-a="art:${v}" class="${t === v ? 'on' : ''}">${n}</button>`).join('')}</div>`; },
  sub(k, id) { const X = this.A[k][id]; return k === 'h' ? X.cls : `${DTYPE[X.type].name} · ${X.size}`; },
  order(k) {
    const s = this.st.sort, L = this.ALLE[k].slice(), v = i => this.val(k, i); if (s === 'stufe') return L.sort((a, b) => k === 'h' ? HULLS[a].tier - HULLS[b].tier || (HULLS[a].price || 9e9) - (HULLS[b].price || 9e9) : SIZES[WEAPONS[a].size] - SIZES[WEAPONS[b].size] || WEAPONS[a].price - WEAPONS[b].price); if (s === 'name') return L.sort((a, b) => this.A[k][a].name.localeCompare(this.A[k][b].name, 'de')); return L.sort((a, b) => (v(b)[s] || 0) - (v(a)[s] || 0));
  },
  s_liste(k) {
    const S = this.st, id = S[k], M = k === 'h' ? this.MH : this.MW; const O = [['stufe', k === 'h' ? TR('Klasse') : TR('Größe')], ['name', TR('Name')]].concat(M.map(m => [m[0], m[1]])), L = this.order(k), ja = L.filter(i => this.knows(k, i)), nein = L.length - ja.length;
    return `${this.detail(k, id)}<div class="arh"><h4>${TR('Verzeichnis')}</h4><label>${TR('Sortieren nach')} <select data-c="arsort">${O.map(([v, n]) => `<option value="${v}" ${S.sort === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="arg">${ja.map(i => `<button data-a="arsel:${i}" class="${i === id ? 'on' : ''} ${this.A[k][i].ith ? 'ith' : ''}">${this.img(k, i)}<b>${this.A[k][i].name}</b><small>${S.sort === 'stufe' || S.sort === 'name' ? this.sub(k, i) : (m => `${m[1]} ${this.num(this.val(k, i)[m[0]], m[2])}`)(M.find(m => m[0] === S.sort) || M[0])}</small></button>`).join('')}</div>${nein ? `<p class="dim">${TR`${nein} weitere ${k === 'h' ? TR('Schiffe') : TR('Waffen')} sind euch noch nicht begegnet. Neue Einträge entstehen in Werften, in Gefechten und in der eigenen Flotte.`}</p>` : `<p class="dim">${TR('Das Archiv ist vollständig. VESTA hat die letzte Seite dennoch frei gelassen.')}</p>`}`;
  },
  link(k, i) { return this.knows(k, i) ? `<button class="lk" data-a="arsel:${i}">${this.A[k][i].name}</button>` : `<span class="dim">${TR('noch unbekannt')}</span>`; },
  detail(k, id) {
    const X = this.A[k][id], L = LINIE[k][id], kid = this.kids(k, id), inV = this.st['v' + k].includes(id); let h = `<div class="ard"><div class="ari">${this.img(k, id)}</div><div><h3>${X.name}</h3><p class="dim">${k === 'h' ? `${X.cls} · ${X.maker === '—' ? TR('Hersteller unbekannt') : X.maker}` : `${DTYPE[X.type].name}, ${DTYPE[X.type].hint}`}</p><p class="lore">${X.desc || ''}</p><button data-a="arcmp:${id}" class="${inV ? 'on' : ''}">${inV ? TR('Aus dem Vergleich nehmen') : TR('Zum Vergleich')}</button></div></div>`;
    const M = k === 'h' ? this.MH : this.MW; if (k === 'h') { const a = this.stats(id, 0), b = this.stats(id, 1); h += `<h4>${TR('Werte')} <small class="dim">${TR('Werkszustand, dunkler Teil: mit allen Kernmodulen der Klasse A')}</small></h4><div class="arw">${M.slice(0, 10).map(([q, n, u]) => { const mx = Math.max(1, ...this.ALLE.h.filter(i => this.knows('h', i)).map(i => this.stats(i, 1)[q])); return `<span>${n}</span><i class="vb"><s style="width:${b[q] / mx * 100}%;background:#8a5a2c"></s><s style="width:${a[q] / mx * 100}%;background:${this.FARBE[0]}"></s></i><b>${this.num(a[q], '')}${b[q] !== a[q] ? ` <small>${TR`bis ${this.num(b[q], '')}`}</small>` : ''}</b>`; }).join('')}</div><div class="kvs"><span>${TR('Waffenplätze')}</span><b>${X.slots.join(' · ')}</b>${X.scan ? `<span>${TR('Scanner')}</span><b>${TR`Stufe ${X.scan}`}</b>` : ''}${X.mine ? `<span>${TR('Bergbau')}</span><b>${TR('ab Werk')}</b>` : ''}${X.regen ? `<span>${TR('Selbstheilung')}</span><b>${TR`${dec(X.regen * 100)} % Hülle je Zug`}</b>` : ''}`; }
    else { const v = this.wstats(id); h += `<h4>${TR('Werte')}</h4><div class="arw">${M.slice(0, 7).map(([q, n, u]) => `<span>${n}</span>${this.bar(v[q], this.max('w', q), this.FARBE[0])}<b>${this.num(v[q], '')}</b>`).join('')}</div>${this.felder([id])}<div class="kvs"><span>${TR('Schaden')}</span><b>${X.shots > 1 ? `${X.shots} × ` : ''}${dec(X.dmg)} ${DTYPE[X.type].name}</b><span>${TR('Schussfeld')}</span><b>${ARC[X.arc].name}</b><span>${TR('Passt in')}</span><b>${['S', 'M', 'L'].filter(z => SIZES[z] >= SIZES[X.size]).join(', ')}</b>${X.ammo ? `<span>${TR('Munition')}</span><b>${TR`${X.ammo} Salven je Gefecht`}</b>` : ''}${X.cd ? `<span>${TR('Nachladen')}</span><b>${X.cd} ${X.cd > 1 ? TR('Züge') : TR('Zug')}</b>` : ''}${this.extra(X) ? `<span>${TR('Besonderes')}</span><b>${this.extra(X)}</b>` : ''}`; }
    h += `<span>${TR('Preis')}</span><b>${k === 'h' && X.npc ? TR('unverkäuflich') : U.cr(X.price)}${k === 'h' && X.rep ? TR`, Ruf ${X.rep[1]} bei ${FACTIONS[X.rep[0]].short}` : ''}</b><span>${TR('Erhältlich')}</span><b>${this.where(k, id)}</b>${k === 'h' ? (n => n ? `<span>${TR('In eurer Flotte')}</span><b>${n}</b>` : '')(G.ships.filter(s => s.hull === id).length) : ''}</div>`;
    h += `<h4>${TR('Herkunft')}</h4><p class="lore">${L[2]}</p><div class="kvs"><span>${X.ith ? TR('Alter') : TR('Erstes Baujahr')}</span><b>${this.jahr(k, id)}</b><span>${TR('Vorläufer')}</span><b>${L[1].map(i => this.link(k, i)).join(' ') || TR('keiner')}</b><span>${TR('Daraus entstanden')}</span><b>${kid.map(i => this.link(k, i)).join(' ') || TR('noch nichts')}</b></div>`;
    if (k === 'w') h += `<details><summary>${TR('Ausbaustufen in der Werft')}</summary><table class="mkt"><tr><th>${TR('Modifikation')}</th><th>I</th><th>${TR('II')}</th><th>${TR('III')}</th></tr>${Object.values(MODS.weapon).map(m => `<tr><td><b>${m.name}</b><small>${m.tech ? TR`Forschung: ${TECHS[m.tech].name}` : m.desc}</small></td>${[1, 2, 3].map(g => `<td><small>${m.txt(g)}</small></td>`).join('')}</tr>`).join('')}</table><p class="dim">${TR`Stufe II verlangt „${TECHS.mod1.name}“, Stufe III „${TECHS.mod2.name}“.`}</p></details>`; return h;
  },
  extra: X => [X.ap && TR('ignoriert Panzerung'), X.eff === 'stasis' && TR('hält das Ziel fest'), X.aoe && TR('trifft auch Nachbarfelder'), X.type === 'expl' && TR('kann abgefangen werden')].filter(Boolean).join(', '),
  /* Schaden je Entfernung als Zahlenband, eine Farbe, dunkel bis hell */
  felder(ids) {
    const mx = Math.max(1, ...ids.flatMap(i => [this.peak(WEAPONS[i], 'sh'), this.peak(WEAPONS[i], 'hu')])), D = Array.from({ length: 10 }, (_, i) => i + 1), ro = (i, j, z, n) => `<tr><td>${ids.length > 1 ? `<i class="ky" style="background:${this.FARBE[j]}"></i>${WEAPONS[i].name}<small>${n}</small>` : n}</td>${D.map(d => { const v = this.dmg(WEAPONS[i], d, z); return `<td class="${v ? '' : 'no'} ${v / mx > .55 ? 'hi' : ''}" style="--q:${v ? (.14 + .86 * v / mx).toFixed(2) : 0}" title="${TR`${WEAPONS[i].name}, ${d} ${d > 1 ? TR('Felder') : TR('Feld')} entfernt: ${v ? Math.round(v) + ' ' + n : TR('außer Reichweite')}`}">${v ? Math.round(v) : '–'}</td>`; }).join('')}</tr>`;
    return `<h4>${TR('Schaden je Zug nach Entfernung')}</h4><div class="scx"><table class="fld"><tr><th>${TR('Felder')}</th>${D.map(d => `<th>${d}</th>`).join('')}</tr>${ids.map((i, j) => ro(i, j, 'sh', TR('gegen Schilde')) + ro(i, j, 'hu', TR('gegen Hülle'))).join('')}</table></div><p class="dim">${TR('Zu erwartender Schaden auf ein übliches Ziel mit 12 % Ausweichen und Panzerung 4, Nachladezeit eingerechnet.')}</p>`;
  },
  s_vergl(k) {
    const L = this.st['v' + k], M = k === 'h' ? this.MH : this.MW, frei = this.order(k).filter(i => this.knows(k, i) && !L.includes(i)); let h = `<div class="arv">${L.map((i, j) => `<div class="vk" style="--vc:${this.FARBE[j]}">${this.img(k, i)}<b><i class="ky" style="background:${this.FARBE[j]}"></i>${this.A[k][i].name}</b><small>${this.sub(k, i)}</small><button class="x" data-a="arcmp:${i}" title="${TR('Entfernen')}" aria-label="${TR`${this.A[k][i].name} entfernen`}">✕</button></div>`).join('')}${L.length < 3 ? `<label class="vk add"><span>${L.length ? TR('Noch eins dazu') : TR('Womit anfangen?')}</span><select data-c="aradd"><option value="">${TR('Auswählen …')}</option>${frei.map(i => `<option value="${i}">${this.A[k][i].name}, ${this.sub(k, i)}</option>`).join('')}</select></label>` : ''}</div>`;
    if (!L.length) return h + `<p class="dim">${TR`Wählt bis zu drei ${k === 'h' ? TR('Schiffe. Sie stehen dann links im richtigen Größenverhältnis nebeneinander') : TR('Waffen. Sie stehen dann links nebeneinander')}.`}</p>`;
    const V = L.map(i => this.val(k, i)); if (k === 'h') h += `<div class="seg kl" role="group"><button data-a="arvoll:0" class="${this.st.voll ? '' : 'on'}">${TR('Werkszustand')}</button><button data-a="arvoll:1" class="${this.st.voll ? 'on' : ''}">${TR('Voll ausgebaut')}</button></div>`;
    h += `<table class="vgl"><thead><tr><th></th>${L.map((i, j) => `<th><i class="ky" style="background:${this.FARBE[j]}"></i>${this.A[k][i].name}</th>`).join('')}</tr></thead><tbody>${M.map(([q, n, u, less]) => { const mx = this.max(k, q), w = V.map(v => v[q]), P = w.filter(x => !(q === 'price' && !x)), b = less ? Math.min(...P) : Math.max(...P), same = w.every(x => x === w[0]); return `<tr><td>${n}${u && u !== 'Cr' ? `<small>${u}</small>` : ''}</td>${w.map((x, j) => `<td>${this.bar(x, mx, this.FARBE[j], `${this.A[k][L[j]].name}: ${n} ${this.num(x, u)}`)}<b class="${L.length > 1 && !same && x === b ? 'top' : ''}">${this.num(x, u === 'Cr' ? u : '')}${L.length > 1 && !same && x === b ? `<em title="${TR('Bester Wert')}">★</em>` : ''}</b></td>`).join('')}</tr>`; }).join('')}
      ${k === 'h' ? `<tr><td>${TR('Waffenplätze')}</td>${L.map(i => `<td><b>${HULLS[i].slots.join(' ')}</b></td>`).join('')}</tr><tr><td>${TR('Besonderes')}</td>${L.map(i => `<td><small>${[HULLS[i].scan && TR`Scanner ${HULLS[i].scan}`, HULLS[i].mine && TR('Bergbau'), HULLS[i].regen && TR('heilt sich'), HULLS[i].tc === 0 && TR('wendig'), HULLS[i].tc === 1 && TR('träge')].filter(Boolean).join(', ') || TR('nichts')}</small></td>`).join('')}</tr>` : `<tr><td>${TR('Schussfeld')}</td>${L.map(i => `<td><small>${ARC[WEAPONS[i].arc].name}</small></td>`).join('')}</tr><tr><td>${TR('Vorrat')}</td>${L.map(i => `<td><small>${WEAPONS[i].ammo ? TR`${WEAPONS[i].ammo} Salven` : TR('unbegrenzt')}${WEAPONS[i].cd ? TR`, lädt ${WEAPONS[i].cd} ${WEAPONS[i].cd > 1 ? TR('Züge') : TR('Zug')} nach` : ''}</small></td>`).join('')}</tr><tr><td>${TR('Besonderes')}</td>${L.map(i => `<td><small>${this.extra(WEAPONS[i]) || TR('nichts')}</small></td>`).join('')}</tr>`}</tbody></table><p class="dim">${TR`Balken: Anteil am höchsten bekannten Wert. ★ ${k === 'h' ? TR('bester Wert, beim Preis der niedrigste') : TR('bester Wert, bei Energie, Leistung und Preis der niedrigste')}.`}</p>`;
    return h + (k === 'w' ? this.felder(L) : '');
  },
  /* ---------- Stammbaum ---------- */
  layout(k) {
    if (this['_l' + k]) return this['_l' + k]; const D = {}, dep = i => D[i] ?? (D[i] = LINIE[k][i][1].length ? 1 + Math.max(...LINIE[k][i][1].map(dep)) : 0); this.ALLE[k].forEach(dep); const Y = {}; let row = 0;
    const set = i => { if (Y[i] !== undefined) return; const K = this.ALLE[k].filter(c => LINIE[k][c][1][0] === i).sort((a, b) => LINIE[k][a][0] - LINIE[k][b][0]); if (!K.length) { Y[i] = row++; return; } K.forEach(set); Y[i] = (Y[K[0]] + Y[K[K.length - 1]]) / 2; }; this.ALLE[k].filter(i => !LINIE[k][i][1].length).sort((a, b) => (LINIE[k][a][0] || 9999) - (LINIE[k][b][0] || 9999)).forEach(set); return this['_l' + k] = { D, Y, rows: row, cols: Math.max(...Object.values(D)) + 1 };
  },
  s_baum(k) {
    const { D, Y, rows, cols } = this.layout(k), CW = 184, NW = 142, RH = 104, NH = 92, id = this.st[k], X = i => D[i] * CW, T = i => Y[i] * RH, vor = new Set(), hoch = i => { vor.add(i); LINIE[k][i][1].forEach(hoch); }, runter = i => { vor.add(i); this.kids(k, i).forEach(runter); }; hoch(id); runter(id); let e = '';
    for (const i of this.ALLE[k]) for (const p of LINIE[k][i][1]) { const x0 = X(p) + NW, y0 = T(p) + NH / 2, x1 = X(i), y1 = T(i) + NH / 2, m = x1 - (CW - NW) / 2, on = vor.has(i) && vor.has(p); e += `<path class="${on ? 'on' : ''} ${this.knows(k, i) && this.knows(k, p) ? '' : 'un'}" d="M${x0} ${y0}H${m}V${y1}H${x1}"/>`; }
    const n = this.ALLE[k].map(i => { const kn = this.knows(k, i), X_ = this.A[k][i], own = k === 'h' ? G.ships.some(s => s.hull === i) : G.ships.some(s => s.w.some(w => w && w.id === i)); return `<button data-a="arsel:${i}" ${kn ? '' : 'disabled'} class="nd ${i === id ? 'on' : ''} ${vor.has(i) ? 'li' : ''} ${kn ? '' : 'un'} ${X_.ith ? 'ith' : ''}" style="left:${X(i)}px;top:${T(i)}px;width:${NW}px;height:${NH}px">${this.img(k, i)}<b>${kn ? X_.name : TR('Unbekannt')}</b><small>${kn ? `${LINIE[k][i][0] || TR('uralt')} · ${k === 'h' ? this.tierName(i) : TR('Größe ') + X_.size}` : TR('noch nicht begegnet')}</small>${own ? `<em title="${TR('In eurem Besitz')}">●</em>` : ''}</button>`; }).join('');
    const Q = this.A[k][id], L = LINIE[k][id]; return `<div class="bi"><div><h3>${Q.name} <small>${this.jahr(k, id)}</small></h3><p class="lore">${L[2]}</p></div><div><button data-a="arv:liste">${TR('Datenblatt')}</button>${L[1].concat(this.kids(k, id)).some(i => this.knows(k, i)) ? `<button data-a="arfam:${id}">${L[1].some(i => this.knows(k, i)) ? TR('Mit Vorläufer vergleichen') : TR('Mit Nachfolger vergleichen')}</button>` : ''}</div></div><div class="scx baum"><div style="width:${(cols - 1) * CW + NW}px;height:${rows * RH - (RH - NH)}px"><svg width="${(cols - 1) * CW + NW}" height="${rows * RH}" aria-hidden="true">${e}</svg>${n}</div></div><p class="dim">${TR('Links die ältesten Entwürfe, rechts die jüngsten.')} <em class="ow">${TR('●</em> in eurem Besitz.')}</p>`;
  },
  /* 3D-Schaustücke neben der Tafel */
  stage() { const S = this.st, k = S.tab; if (k === 'log') return; const L = S.view === 'vergl' && S['v' + k].length ? S['v' + k] : [S[k]]; HangarView.exhibit(k, L, S.view === 'vergl' && L.length > 1 ? this.FARBE : null); if (Gfx.view !== HangarView) Gfx.setView(HangarView); },
  open(k, view, ids) { this.sync(); const S = this.st; S.tab = k; if (view) S.view = view; if (ids) S['v' + k] = ids.filter((x, i) => ids.indexOf(x) === i && this.knows(k, x)).slice(0, 3); if (k !== 'log') { if (!S[k] || !this.knows(k, S[k])) S[k] = k === 'h' ? Game.flag().hull : ((Game.flag().w.find(Boolean) || {}).id || 'puls'); if (!this.knows(k, S[k])) S[k] = this.book()[k][0]; for (const q of ['vh', 'vw']) S[q] = S[q].filter(i => this.knows(q[1], i)); } },
};

/* ---------- Anbindung ---------- */
{
  const alt = UI.r_log; UI.r_log = function () { const S = Archiv.st; if (S.tab === 'log') return alt.call(this).replace('<div class="pbody">', Archiv.tabs() + '<div class="pbody">'); return Archiv.html(); };
  const go = UI.go; UI.go = function (s) { if (s !== 'log') HangarView.schau = null; if (s === 'log' && this.playing) Archiv.open(Archiv.st.tab); go.call(this, s); if (this.scr === 'log') Archiv.stage(); };
  const re = UI.refresh; UI.refresh = function (top) { const b = U.$('.baum', U.$('#panel')), x = b ? b.scrollLeft : 0; re.call(this, top); const p = U.$('#panel'); if (this.playing && this.scr === 'log' && Archiv.st.tab !== 'log') { p.classList.add('arch'); if (!document.body.classList.contains('nopanel')) Gfx.offTarget = this.panelOff(); const n = U.$('.baum', p); if (n) n.scrollLeft = x; } };
  const fi = Game.fight; Game.fight = async function (cfg) { Archiv.fight((cfg.enemies || []).concat(cfg.allies || [], (cfg.waves || []).flatMap(w => w.units || []))); return fi.call(this, cfg); };
  const dk = UI.dock; UI.dock = function () { dk.call(this); Archiv.sync(0); };
  Object.assign(A, {
    art(k) { Archiv.open(k); Snd.fx('ui'); if (k === 'log') { if (Gfx.view === HangarView) Gfx.setView(SystemView); } else Archiv.stage(); UI.refresh(true); },
    arv(v) { const S = Archiv.st, k = S.tab; S.view = v; if (v === 'vergl' && !S['v' + k].length) S['v' + k] = [S[k]]; Snd.fx('ui'); Archiv.stage(); UI.refresh(true); if (v === 'baum') { const n = U.$('.nd.on'); if (n) n.scrollIntoView({ block: 'center', inline: 'nearest' }); } },
    arsel(i) { const S = Archiv.st; S[S.tab] = i; Snd.fx('ui'); Archiv.stage(); UI.refresh(S.view === 'liste'); },
    arcmp(i) { const S = Archiv.st, q = 'v' + S.tab, L = S[q]; if (L.includes(i)) S[q] = L.filter(x => x !== i); else { if (L.length > 2) { UI.toast(TR('Mehr als drei passen nicht nebeneinander. Das älteste macht Platz.'), ''); L.shift(); } L.push(i); } Snd.fx('ui'); if (S.view === 'vergl') Archiv.stage(); UI.refresh(); },
    arvoll(v) { Archiv.st.voll = +v; Snd.fx('ui'); UI.refresh(); },
    arfam(i) { const S = Archiv.st, k = S.tab, L = LINIE[k][i][1].filter(p => Archiv.knows(k, p)), K = Archiv.kids(k, i).filter(p => Archiv.knows(k, p)); S['v' + k] = L.concat(i, K).slice(0, 3); A.arv('vergl'); },
    archiv(k, i) { Archiv.open(k, 'vergl', [k === 'h' ? Game.flag().hull : (Game.flag().w.find(Boolean) || {}).id || i, i]); Archiv.st[k] = i; UI.go('log'); },
  });
  Archiv.change = (c, v) => { const S = Archiv.st; if (c === 'arsort') { S.sort = v; UI.refresh(); } if (c === 'aradd' && v) A.arcmp(v); };
}
