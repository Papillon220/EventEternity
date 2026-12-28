'use strict';
/* EventEternity – Welt: Fraktionen, Waren, Systeme, Forschung, Basisgebäude */

const FACTIONS = {
  konkordat: { name: 'Solares Konkordat', short: 'Konkordat', color: '#7fb2ff', motto: '„Ordnung ist Licht.“', desc: 'Der größte Machtblock im Saum. Flotten, Zölle, Paraden. Wer unter seinem Banner fliegt, fliegt sicher – und wird gezählt.' },
  tharsis: { name: 'Haus Tharsis', short: 'Tharsis', color: '#f0a24b', motto: '„Der Staub gehört dem, der ihn atmet.“', desc: 'Wüstenadel, der seit elf Generationen über die Chronit-Felder herrscht. Reich, alt und nachtragend.' },
  meridian: { name: 'Meridian-Syndikat', short: 'Meridian', color: '#c79bff', motto: '„Alles hat einen Kurs.“', desc: 'Kein Staat, sondern ein Aktienregister mit Kriegsschiffen. Es führt keine Kriege. Es finanziert beide Seiten und wartet.' },
  freibund: { name: 'Freibund', short: 'Freibund', color: '#7fd6a4', motto: '„Niemandes Diener.“', desc: 'Bergleute, Schürfer, Ausreißer. Ein loser Bund aus Stationen, die sich nur in einem einig sind: kein Konkordat.' },
  gilde: { name: 'Lotsengilde', short: 'Gilde', color: '#e6dcc0', motto: '„Wir haben es bereits gesehen.“', desc: 'Nur ihre chronitgetränkten Lotsen können Sprunglinien durch die Verzerrung der Ewigkeit legen. Ohne die Gilde steht der Saum still.' },
  korsaren: { name: 'Aschefalken', short: 'Korsaren', color: '#ff6b57', motto: '„Was treibt, gehört uns.“', desc: 'Piratenclans aus Nadir und Aschefall. Manche nennen sie Mörder, manche nennen sie Familie.' },
  ith: { name: 'Ith', short: 'Ith', color: '#6ff0e0', motto: '…', desc: 'Vor zwei Millionen Jahren verschwunden. Ihre Dinge sind noch warm.' },
};

const GOODS = {
  wasser: { name: 'Wasser', price: 22, icon: '◌' },
  nahrung: { name: 'Nahrung', price: 48, icon: '❧' },
  erz: { name: 'Erz', price: 64, icon: '◆' },
  metall: { name: 'Legierungen', price: 130, icon: '▰' },
  maschinen: { name: 'Maschinenteile', price: 270, icon: '⚙' },
  elektronik: { name: 'Elektronik', price: 350, icon: '▦' },
  medizin: { name: 'Medizin', price: 430, icon: '✚' },
  waffen: { name: 'Waffen', price: 540, icon: '✦' },
  luxus: { name: 'Luxusgüter', price: 700, icon: '❖' },
  chronit: { name: 'Chronit', price: 1500, icon: '⧖', note: 'Kristallstaub, in dem die Zeit falsch fließt. Ausfuhr nur mit Lizenz des Hauses Tharsis (Ruf 10).' },
  traumstaub: { name: 'Traumstaub', price: 950, icon: '☾', illegal: true, note: 'Mit Chronit gestreckte Droge. Im Konkordat und bei Meridian verboten.' },
  artefakt: { name: 'Ith-Artefakte', price: 2600, icon: '⟁', illegal: true, note: 'Warm, schwer, immer auf die Ewigkeit ausgerichtet. Im Konkordat verboten.' },
};

const MATS = {
  schrott: { name: 'Schrottmetall', icon: '▱' },
  kristall: { name: 'Fokuskristalle', icon: '◈' },
  schaltkreis: { name: 'Schaltkreise', icon: '⌬' },
  ith: { name: 'Ith-Fragmente', icon: '⟁' },
};

/* Wirtschaftstypen: make = billig, need = teuer */
const ECON = {
  bergbau: { name: 'Bergbau', make: { erz: .62, wasser: .8 }, need: { nahrung: 1.38, maschinen: 1.3, medizin: 1.28, wasser: 1.2 } },
  agrar: { name: 'Agrarwirtschaft', make: { nahrung: .6, wasser: .65 }, need: { maschinen: 1.35, elektronik: 1.2, medizin: 1.18, metall: 1.2 } },
  industrie: { name: 'Industrie', make: { metall: .72, maschinen: .68, waffen: .82 }, need: { erz: 1.5, nahrung: 1.25, elektronik: 1.25, wasser: 1.3 } },
  hightech: { name: 'Hochtechnologie', make: { elektronik: .68, medizin: .7 }, need: { metall: 1.35, luxus: 1.25, chronit: 1.35, nahrung: 1.2, artefakt: 1.4 } },
  militaer: { name: 'Militär', make: { waffen: .74 }, need: { nahrung: 1.3, medizin: 1.35, elektronik: 1.3, metall: 1.28, chronit: 1.25 } },
  handel: { name: 'Handel', make: { luxus: .74, elektronik: .92 }, need: { chronit: 1.42, metall: 1.18, medizin: 1.12, nahrung: 1.15, artefakt: 1.25 } },
  wueste: { name: 'Chronit-Ernte', make: { chronit: .66 }, need: { wasser: 2.1, nahrung: 1.55, maschinen: 1.42, luxus: 1.32, waffen: 1.22 } },
  raffinerie: { name: 'Raffinerie', make: { chronit: .82, metall: .76 }, need: { wasser: 1.7, erz: 1.42, maschinen: 1.28 } },
  schwarz: { name: 'Schwarzmarkt', make: { traumstaub: .62, waffen: .85, artefakt: .85 }, need: { nahrung: 1.35, medizin: 1.45, luxus: 1.35, elektronik: 1.2 } },
  gilde: { name: 'Gildensitz', make: { medizin: .85, luxus: .85 }, need: { chronit: 1.55, elektronik: 1.25, wasser: 1.3, artefakt: 1.5 } },
};

/* POI-Typen: station, planet, gas, belt, ruine, basis */
const P = (id, t, n, x = {}) => Object.assign({ id, t, n }, x);
const SYSTEMS = {
  halden: { name: 'Halden', fac: 'freibund', sec: 2, eco: 'bergbau', star: 'K', x: -62, y: 30, desc: 'Drei Generationen Abraum. Wer hier geboren wird, kann das Vibrieren der Bohrköpfe im Schlaf deuten.', pois: [P('halden_st', 'station', 'Halden-Station', { st: 'ring' }), P('halden_1', 'planet', 'Halden I', { pt: 'barren' }), P('halden_b', 'belt', 'Schlackegürtel'), P('halden_2', 'gas', 'Alter Mann', { pt: 'gasblue' })] },
  kestrel: { name: 'Kestrel', fac: 'freibund', sec: 2, eco: 'industrie', star: 'M', x: -82, y: 6, desc: 'Schmieden im Dauerbetrieb. Der Rost auf den Docks ist älter als der Freibund.', pois: [P('kestrel_st', 'station', 'Kestrel-Werke', { st: 'platform' }), P('kestrel_1', 'planet', 'Kestrel Prime', { pt: 'lava' }), P('kestrel_b', 'belt', 'Eisenkette')] },
  brack: { name: 'Brackwasser', fac: 'freibund', sec: 2, eco: 'agrar', star: 'G', x: -86, y: 46, desc: 'Warme, seichte Meere und Algenfarmen bis zum Horizont. Die Toten übergibt man hier der Flut, und die Flut bringt manchmal etwas zurück.', pois: [P('brack_st', 'station', 'Hafen Lorne', { st: 'spindle' }), P('brack_1', 'planet', 'Brackwasser', { pt: 'ocean' }), P('brack_2', 'planet', 'Kiesel', { pt: 'barren' })] },
  lindwurm: { name: 'Lindwurm', fac: 'freibund', sec: 1, eco: 'raffinerie', star: 'K', x: -50, y: 60, desc: 'Eine Raffineriekette von vierzig Kilometern Länge windet sich um einen sterbenden Mond.', pois: [P('lindwurm_st', 'station', 'Lindwurm-Raffinerie', { st: 'platform' }), P('lindwurm_1', 'gas', 'Fafnir', { pt: 'gasred' }), P('lindwurm_b', 'belt', 'Schuppenfeld')] },
  thule: { name: 'Thule', fac: null, sec: 0, eco: null, star: 'M', x: -40, y: 20, desc: 'Hier stand die Forschungsstation Thule. Jetzt treibt sie.', pois: [P('thule_w', 'wreckst', 'Trümmer von Thule'), P('thule_1', 'planet', 'Thule Minor', { pt: 'ice' }), P('thule_b', 'belt', 'Frostgürtel')] },
  kairos: { name: 'Kairos', fac: null, sec: 0, eco: null, star: 'G', x: -30, y: 44, desc: 'Auf keiner Gildenkarte verzeichnet. Ein Asteroid, eine verlassene Kuppel und ein Licht, das jemand hat brennen lassen.', pois: [P('kairos_base', 'basis', 'Refugium Kairos'), P('kairos_1', 'planet', 'Kairos II', { pt: 'desert' }), P('kairos_2', 'gas', 'Der Zeuge', { pt: 'gasgreen' }), P('kairos_b', 'belt', 'Splitterfeld')] },
  castellan: { name: 'Castellan', fac: 'konkordat', sec: 3, eco: 'militaer', star: 'F', x: -62, y: -36, desc: 'Festungswelt. Die Dritte Flotte liegt hier vor Anker und wartet seit neun Jahren auf einen Krieg.', pois: [P('castellan_st', 'station', 'Bastion Castellan', { st: 'fortress' }), P('castellan_1', 'planet', 'Castellan', { pt: 'ice' }), P('castellan_2', 'planet', 'Exerzierplatz', { pt: 'barren' })] },
  sanktivar: { name: 'Sankt Ivar', fac: 'konkordat', sec: 3, eco: 'agrar', star: 'G', x: -72, y: -70, desc: 'Kornkammer des Konkordats. Felder in perfekten Rechtecken, Gebete zu perfekten Uhrzeiten.', pois: [P('ivar_st', 'station', 'Ivar-Speicher', { st: 'spindle' }), P('ivar_1', 'planet', 'Sankt Ivar', { pt: 'terran' }), P('ivar_2', 'gas', 'Glocke', { pt: 'gasblue' })] },
  aurelia: { name: 'Aurelia', fac: 'konkordat', sec: 3, eco: 'hightech', star: 'G', x: -34, y: -68, desc: 'Hauptwelt des Konkordats. Bei Nacht leuchten die Städte so hell, dass man die Ewigkeit nicht sieht. Das ist Absicht.', pois: [P('aurelia_st', 'station', 'Aurelia Zenit', { st: 'ring', big: true }), P('aurelia_1', 'planet', 'Aurelia', { pt: 'terran', city: true }), P('aurelia_2', 'planet', 'Concordia', { pt: 'ocean' }), P('aurelia_b', 'belt', 'Ehrenring')] },
  helion: { name: 'Helion', fac: 'konkordat', sec: 2, eco: 'industrie', star: 'B', x: -4, y: -54, desc: 'Ein blauer Riese, dessen Licht Werften und Augen gleichermaßen ausbrennt.', pois: [P('helion_st', 'station', 'Helion-Werft', { st: 'fortress' }), P('helion_1', 'planet', 'Phaeton', { pt: 'lava' }), P('helion_b', 'belt', 'Sonnenschutt')] },
  meridian: { name: 'Meridian', fac: 'meridian', sec: 3, eco: 'handel', star: 'A', x: 28, y: -62, desc: 'Der größte Marktplatz im Saum. Alles hat hier einen Preis, auch das, was niemand verkaufen wollte.', pois: [P('meridian_st', 'station', 'Meridian-Börse', { st: 'monolith', big: true }), P('meridian_1', 'planet', 'Agio', { pt: 'ocean' }), P('meridian_2', 'gas', 'Disagio', { pt: 'gasgreen' })] },
  tessera: { name: 'Tessera', fac: 'meridian', sec: 2, eco: 'hightech', star: 'F', x: 58, y: -76, desc: 'Laborwelten hinter Schweigeverträgen. Dr. Solvangs Institut betreibt hier die einzige ehrliche Forschung.', pois: [P('tessera_st', 'station', 'Institut Tessera', { st: 'spindle' }), P('tessera_1', 'planet', 'Tessera', { pt: 'toxic' }), P('tessera_b', 'belt', 'Mosaik')] },
  lumen: { name: 'Lumen', fac: 'meridian', sec: 2, eco: 'agrar', star: 'G', x: 66, y: -42, desc: 'Gärten für Leute, die nicht mehr arbeiten müssen, gepflegt von Leuten, die nie aufhören dürfen.', pois: [P('lumen_st', 'station', 'Lumen-Terrassen', { st: 'ring' }), P('lumen_1', 'planet', 'Lumen', { pt: 'terran' }), P('lumen_2', 'planet', 'Schatten', { pt: 'ice' })] },
  omphalos: { name: 'Omphalos', fac: 'gilde', sec: 3, eco: 'gilde', star: 'W', x: 42, y: -18, desc: 'Sitz der Lotsengilde. Kein Licht in den Gängen: Die Lotsen brauchen keins.', pois: [P('omphalos_st', 'station', 'Der Nabel', { st: 'monolith', big: true }), P('omphalos_1', 'gas', 'Stummer Chor', { pt: 'gasred' })] },
  tharsis: { name: 'Tharsis', fac: 'tharsis', sec: 2, eco: 'wueste', star: 'K', x: 76, y: 6, desc: 'Dünen, höher als Städte. Bei Sturm hört man den Chronit singen, und manche hören ihren Namen.', pois: [P('tharsis_st', 'station', 'Palast-Orbital Arrak', { st: 'fortress', big: true }), P('tharsis_1', 'planet', 'Tharsis Prime', { pt: 'desert' }), P('tharsis_2', 'planet', 'Der Witwer', { pt: 'barren' })] },
  ocker: { name: 'Ockermeer', fac: 'tharsis', sec: 1, eco: 'wueste', star: 'M', x: 88, y: 36, desc: 'Die reichsten Chronit-Felder im Saum. Erntemaschinen arbeiten in Schichten von elf Minuten. Danach kommt der Sturm.', pois: [P('ocker_st', 'station', 'Erntehafen Sarr', { st: 'platform' }), P('ocker_1', 'planet', 'Ockermeer', { pt: 'desert' }), P('ocker_b', 'belt', 'Staubschleier')] },
  zephyra: { name: 'Zephyra', fac: 'tharsis', sec: 2, eco: 'raffinerie', star: 'K', x: 56, y: 28, desc: 'Hier wird Staub zu Geld. Die Abluft der Raffinerien lässt Uhren nachgehen.', pois: [P('zephyra_st', 'station', 'Raffinerie Zephyra', { st: 'platform' }), P('zephyra_1', 'gas', 'Zephyr', { pt: 'gassand' }), P('zephyra_2', 'planet', 'Mole', { pt: 'toxic' })] },
  nadir: { name: 'Nadir', fac: 'korsaren', sec: 0, eco: 'schwarz', star: 'M', x: -10, y: 68, desc: 'Die Aschefalken haben sieben Wracks zu einer Stadt verschweißt. Es gibt Regeln. Sie stehen nirgends.', pois: [P('nadir_st', 'station', 'Freihafen Nadir', { st: 'scrap' }), P('nadir_1', 'planet', 'Bodensatz', { pt: 'toxic' }), P('nadir_b', 'belt', 'Knochenfeld')] },
  aschefall: { name: 'Aschefall', fac: 'korsaren', sec: 0, eco: 'schwarz', star: 'M', x: 24, y: 78, desc: 'Vulkanasche regnet bis in den niedrigen Orbit. Wer hierher flieht, hört irgendwann auf, nach oben zu sehen.', pois: [P('aschefall_st', 'station', 'Aschefall-Dock', { st: 'scrap' }), P('aschefall_1', 'planet', 'Aschefall', { pt: 'lava' })] },
  styx: { name: 'Styx', fac: null, sec: 0, eco: null, star: 'W', x: 54, y: 62, desc: 'Ein Weißer Zwerg, umkreist von den Resten seiner eigenen Welten. Funksprüche von hier kommen manchmal an, bevor sie gesendet wurden.', pois: [P('styx_1', 'planet', 'Charon', { pt: 'ice' }), P('styx_b', 'belt', 'Fährgeld'), P('styx_r', 'ruine', 'Unbekannte Struktur', { hid: true })] },
  vesper: { name: 'Vesper', fac: null, sec: 0, eco: null, star: 'N', x: -38, y: -14, desc: 'Ein Neutronenstern, 700 Umdrehungen pro Sekunde. Wer lange zuhört, erkennt darin eine Melodie.', pois: [P('vesper_1', 'planet', 'Abendgebet', { pt: 'barren' }), P('vesper_b', 'belt', 'Scherben'), P('vesper_r', 'ruine', 'Unbekannte Struktur', { hid: true })] },
  kenotaph: { name: 'Kenotaph', fac: null, sec: 0, eco: null, star: 'M', x: -14, y: -26, desc: 'Ein Planet, dessen gesamte Oberfläche bearbeitet ist. Kein Gebäude. Nur Namen – oder etwas, das wir für Namen halten.', pois: [P('keno_1', 'planet', 'Kenotaph', { pt: 'ith' }), P('keno_b', 'belt', 'Meißelstaub'), P('keno_r', 'ruine', 'Unbekannte Struktur', { hid: true })] },
  elegie: { name: 'Elegie', fac: null, sec: 0, eco: null, star: 'W', x: 28, y: 38, desc: 'Die Expedition von 2811 meldete: „Alles still. Alles schön.“ Dann meldete sie nichts mehr.', pois: [P('elegie_1', 'planet', 'Elegie', { pt: 'ice' }), P('elegie_2', 'gas', 'Refrain', { pt: 'gasblue' }), P('elegie_b', 'belt', 'Verse')] },
  saum: { name: 'Der Saum', fac: null, sec: 0, eco: null, star: 'M', x: 8, y: 14, desc: 'Letzte stabile Bahn vor der Ewigkeit. Eine Stunde hier ist ein halber Tag daheim.', pois: [P('saum_1', 'planet', 'Letzter Halt', { pt: 'lava' }), P('saum_b', 'belt', 'Glutring'), P('saum_r', 'ruine', 'Das Schloss', { hid: true, big: true })] },
  ewigkeit: { name: 'Ewigkeit', fac: null, sec: 0, eco: null, star: 'BH', x: 0, y: 0, locked: true, desc: 'Vier Millionen Sonnenmassen. Alles im Saum kreist um sie, auch die Gebete.', pois: [P('ewig_h', 'horizont', 'Ereignishorizont')] },
};
const LANES = [['halden', 'kestrel'], ['halden', 'brack'], ['halden', 'thule'], ['halden', 'lindwurm'], ['kestrel', 'castellan'], ['kestrel', 'brack'], ['brack', 'lindwurm'], ['lindwurm', 'kairos'], ['thule', 'kairos'], ['kairos', 'nadir'], ['lindwurm', 'nadir'], ['thule', 'vesper'], ['castellan', 'aurelia'], ['castellan', 'sanktivar'], ['sanktivar', 'aurelia'], ['castellan', 'vesper'], ['aurelia', 'helion'], ['helion', 'meridian'], ['helion', 'kenotaph'], ['vesper', 'kenotaph'], ['meridian', 'tessera'], ['meridian', 'lumen'], ['tessera', 'lumen'], ['lumen', 'omphalos'], ['meridian', 'omphalos'], ['omphalos', 'tharsis'], ['tharsis', 'ocker'], ['tharsis', 'zephyra'], ['ocker', 'zephyra'], ['ocker', 'styx'], ['zephyra', 'elegie'], ['styx', 'aschefall'], ['aschefall', 'nadir'], ['styx', 'elegie'], ['elegie', 'saum'], ['kenotaph', 'saum'], ['saum', 'ewigkeit']];
const NEIGH = {};
for (const id in SYSTEMS) { SYSTEMS[id].id = id; NEIGH[id] = []; for (const p of SYSTEMS[id].pois) p.sys = id; }
for (const [a, b] of LANES) { NEIGH[a].push(b); NEIGH[b].push(a); }
const POI = {};
for (const id in SYSTEMS) for (const p of SYSTEMS[id].pois) POI[p.id] = p;
const STATIONS = Object.values(POI).filter(p => p.t === 'station');

const STARS = {
  M: { name: 'Roter Zwerg', color: 0xff7040, light: 0xffb08a, size: 5 },
  K: { name: 'Oranger Zwerg', color: 0xffa050, light: 0xffcf9c, size: 6 },
  G: { name: 'Gelber Zwerg', color: 0xffdf90, light: 0xfff0d2, size: 6.5 },
  F: { name: 'Gelbweißer Stern', color: 0xfff2d8, light: 0xfff8ec, size: 7 },
  A: { name: 'Weißer Stern', color: 0xdfe9ff, light: 0xeef3ff, size: 7.5 },
  B: { name: 'Blauer Riese', color: 0x8fb4ff, light: 0xc3d6ff, size: 11 },
  W: { name: 'Weißer Zwerg', color: 0xe8f2ff, light: 0xdfeaff, size: 2.2 },
  N: { name: 'Neutronenstern', color: 0xa8d4ff, light: 0xbcdcff, size: 1.3 },
  BH: { name: 'Supermassives Schwarzes Loch', color: 0xffb060, light: 0xffc890, size: 12 },
};
const PLANETS = {
  barren: { name: 'Gesteinswelt', data: 700, res: 'erz' }, desert: { name: 'Wüstenwelt', data: 1300, res: 'chronit' }, ocean: { name: 'Ozeanwelt', data: 1900, res: 'nahrung' },
  terran: { name: 'Erdähnliche Welt', data: 2600, res: 'nahrung' }, ice: { name: 'Eiswelt', data: 900, res: 'wasser' }, lava: { name: 'Lavawelt', data: 1200, res: 'metall' },
  toxic: { name: 'Giftwelt', data: 1100, res: 'medizin' }, ith: { name: 'Bearbeitete Welt', data: 4200, res: null },
  gasblue: { name: 'Gasriese', data: 1000 }, gasred: { name: 'Gasriese', data: 1000 }, gasgreen: { name: 'Gasriese', data: 1000 }, gassand: { name: 'Gasriese', data: 1000 },
};

/* ---------- Basis ---------- */
const BUILDINGS = {
  zentrale: { name: 'Kommandokuppel', cost: 0, mat: {}, days: 0, pow: 6, work: 0, pop: 6, store: 60, unique: true, max: 5, desc: 'Herz des Refugiums. Jede Ausbaustufe schaltet weitere Gebäude, einen Baukran und Lagerraum frei.' },
  reaktor: { name: 'Fusionsreaktor', cost: 4000, mat: { schrott: 4 }, days: 2, pow: 12, work: 2, desc: 'Liefert Energie für alles andere.' },
  habitat: { name: 'Habitatring', cost: 3500, mat: { schrott: 3 }, days: 2, pow: -2, work: 0, pop: 12, desc: 'Wohnraum. Siedler kommen, solange Nahrung und Wasser reichen.' },
  hydro: { name: 'Hydroponik', cost: 3000, mat: { schrott: 2 }, days: 2, pow: -2, work: 3, out: { nahrung: 4 }, adj: ['habitat'], desc: 'Erzeugt Nahrung. Bonus neben Habitaten.' },
  eismine: { name: 'Eisschmelze', cost: 2800, mat: { schrott: 2 }, days: 2, pow: -2, work: 2, out: { wasser: 5 }, dep: 'eis', desc: 'Erzeugt Wasser. Auf Eisvorkommen doppelte Ausbeute.' },
  mine: { name: 'Erzmine', cost: 4200, mat: { schrott: 3 }, days: 3, pow: -3, work: 4, out: { erz: 5 }, dep: 'erz', desc: 'Fördert Erz. Auf Erzadern doppelte Ausbeute.' },
  schmelze: { name: 'Schmelzwerk', cost: 7000, mat: { schrott: 5, schaltkreis: 1 }, days: 3, pow: -4, work: 4, in: { erz: 4 }, out: { metall: 3 }, adj: ['mine'], desc: 'Verhüttet Erz zu Legierungen. Bonus neben Erzminen.' },
  fabrik: { name: 'Fertigungshalle', cost: 14000, mat: { schrott: 6, schaltkreis: 3 }, days: 4, pow: -5, work: 6, in: { metall: 3 }, out: { maschinen: 2 }, adj: ['schmelze'], lvl: 2, desc: 'Baut aus Legierungen Maschinenteile und nebenbei Schaltkreise.', mats: { schaltkreis: .34 } },
  lager: { name: 'Lagerhaus', cost: 3000, mat: { schrott: 3 }, days: 1, pow: -1, work: 1, store: 150, desc: 'Mehr Platz für Waren.' },
  dock: { name: 'Handelsdock', cost: 9000, mat: { schrott: 5, schaltkreis: 2 }, days: 3, pow: -3, work: 3, desc: 'Verkauft Überschüsse automatisch an vorbeiziehende Händler. Welche Waren, bestimmst du.' },
  labor: { name: 'Forschungslabor', cost: 8000, mat: { schrott: 3, schaltkreis: 2 }, days: 3, pow: -4, work: 4, rp: 3, adj: ['sensor', 'resonator'], desc: 'Erzeugt Forschungspunkte.' },
  sensor: { name: 'Sensorphalanx', cost: 6500, mat: { schrott: 3, schaltkreis: 2, kristall: 1 }, days: 2, pow: -3, work: 2, desc: 'Findet Signale in Nachbarsystemen und warnt früher vor Überfällen.' },
  turm: { name: 'Verteidigungsturm', cost: 6000, mat: { schrott: 5, kristall: 1 }, days: 2, pow: -3, work: 1, def: 14, desc: 'Schützt das Refugium bei Überfällen.' },
  werft: { name: 'Werft', cost: 22000, mat: { schrott: 10, schaltkreis: 4 }, days: 5, pow: -6, work: 6, unique: true, lvl: 2, desc: 'Repariert die Flotte kostenlos, lagert Schiffe und macht Modifikationen 30 % günstiger.' },
  sammler: { name: 'Chronit-Kollektor', cost: 26000, mat: { schrott: 6, schaltkreis: 4, kristall: 3 }, days: 5, pow: -7, work: 5, out: { chronit: 1 }, dep: 'chronit', needDep: true, lvl: 3, desc: 'Siebt Chronit aus dem Gestein. Nur auf einer Chronit-Ader.' },
  resonator: { name: 'Ith-Resonator', cost: 45000, mat: { schaltkreis: 6, kristall: 6, ith: 4 }, days: 6, pow: -9, work: 3, rp: 5, unique: true, lvl: 3, tech: 'sprachmatrix', desc: 'Niemand weiß genau, was er tut. Das Labor daneben arbeitet doppelt so schnell. Nachts hört man ihn atmen.', mats: { ith: .2 } },
};
const DEPOSITS = { eis: { name: 'Eisvorkommen', color: 0x9fd8ff }, erz: { name: 'Erzader', color: 0xd98a55 }, chronit: { name: 'Chronit-Ader', color: 0xffb347 } };
const BASE_TILES = (() => { const m = {}; for (const h of HEX.disk(3)) m[HEX.key(h.q, h.r)] = { q: h.q, r: h.r }; const d = { '2,-1': 'erz', '3,-2': 'erz', '-2,3': 'erz', '-3,1': 'eis', '-2,0': 'eis', '1,2': 'eis', '-1,-2': 'chronit', '3,0': 'chronit', '0,-3': 'erz' }; for (const k in d) m[k].dep = d[k]; return m; })();

/* ---------- Forschung ---------- */
const TECHS = {
  flotte1: { name: 'Staffelkommando', rp: 30, x: 0, y: 0, desc: 'Ein weiteres Schiff in der aktiven Flotte.' },
  flotte2: { name: 'Geschwadertaktik', rp: 140, x: 1, y: 0, req: ['flotte1'], desc: 'Ein weiteres Schiff in der aktiven Flotte.' },
  flotte3: { name: 'Admiralsnetz', rp: 360, x: 2, y: 0, req: ['flotte2'], desc: 'Ein weiteres Schiff in der aktiven Flotte.' },
  mod1: { name: 'Feinabstimmung', rp: 40, x: 0, y: 1, desc: 'Modifikationen der Stufe 2.' },
  mod2: { name: 'Grenzbelastung', rp: 160, x: 1, y: 1, req: ['mod1'], desc: 'Modifikationen der Stufe 3.' },
  nav: { name: 'Spektralnavigation', rp: 35, x: 0, y: 2, desc: 'Sprünge verbrauchen ein Drittel weniger Treibstoff.' },
  tarn: { name: 'Kalte Signatur', rp: 90, x: 1, y: 2, req: ['nav'], desc: 'Weniger Überfälle auf Sprunglinien.' },
  ausbau: { name: 'Modulbauweise', rp: 45, x: 0, y: 3, desc: 'Gebäude werden schneller fertig und kosten 15 % weniger.' },
  auto: { name: 'Autonome Förderung', rp: 120, x: 1, y: 3, req: ['ausbau'], desc: 'Minen, Kollektoren und Außenposten fördern 40 % mehr.' },
  xeno: { name: 'Xenoarchäologie', rp: 60, x: 0, y: 4, desc: 'Artefakte lassen sich im Labor zerlegen: Forschungspunkte und Ith-Fragmente.' },
  sprachmatrix: { name: 'Ith-Sprachmatrix', rp: 130, x: 1, y: 4, req: ['xeno'], desc: 'Bruchstücke ihrer Sprache. Schaltet den Ith-Resonator frei.' },
  ithwaffen: { name: 'Resonanzwaffen', rp: 220, x: 2, y: 4, req: ['sprachmatrix'], desc: 'Ith-Waffen und Phasenanker können in der Werft gebaut werden.' },
  klinge: { name: 'Hybridrumpf', rp: 320, x: 3, y: 4, req: ['ithwaffen'], desc: 'Menschliches Cockpit, Ith-Skelett. Ermöglicht den Bau der Äonenklinge.' },
};

const RANKS = [
  { name: 'Treibgut', xp: 0 }, { name: 'Grenzgänger', xp: 150 }, { name: 'Freibeuter', xp: 450 }, { name: 'Veteran', xp: 1000 },
  { name: 'Meister', xp: 2000 }, { name: 'Legende', xp: 3600 }, { name: 'Zeitlos', xp: 6000 },
];

const NAMES = {
  first: ['Mara', 'Joren', 'Sela', 'Tavik', 'Ines', 'Okoro', 'Lew', 'Yuna', 'Brandt', 'Cass', 'Nils', 'Amira', 'Rurik', 'Dessa', 'Kolja', 'Thea', 'Bao', 'Ilka', 'Radek', 'Suri', 'Vito', 'Hanne'],
  last: ['Kowal', 'Reiss', 'Adeyemi', 'Lindqvist', 'Moor', 'Zhang', 'Falk', 'Ibarra', 'Teller', 'Osei', 'Varn', 'Holm', 'Sorge', 'Petrov', 'Nakamura', 'Ash', 'Weiler', 'Quist', 'Drost', 'Marek'],
  pirate: ['Schwarzer Finn', 'Osmund der Hagere', 'Die Zinnerne', 'Kapitän Moder', 'Rosa Bleiherz', 'Der Schweigende', 'Die leise Petra', 'Knochen-Jul', 'Vater Ruß', 'Die Zwillinge Haft', 'Grauer Sven', 'Mutter Asche'],
  ship: ['Morgenrot', 'Geduld der Steine', 'Halbe Wahrheit', 'Heimweh', 'Nordlicht', 'Letzter Wille', 'Weites Dunkel', 'Eisen und Asche', 'Kein Zurück', 'Ferne Glocke', 'Sternwacht', 'Zeugin', 'Neunter Tag', 'Stummer Schwur', 'Ruf der Tiefe', 'Salz der Erde', 'Unvergessen', 'Schwelle', 'Wintersaat', 'Langer Atem', 'Bruderschaft', 'Asche von Thule', 'Lotsenlied', 'Vor dem Sturm', 'Erbe', 'Nachtwache'],
};
