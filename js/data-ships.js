'use strict';
/* EventEternity – Schiffsrümpfe, Waffen, Module, Modifikationen */

/* tc = Zusatzkosten beim Wenden (0 wendig … 1 träge), role nur Anzeige */
const HULLS = {
  sperling: { name: 'Sperling', maker: 'Kestrel-Werke', cls: 'Leichter Jäger', price: 14000, tier: 1, hull: 105, shield: 60, arm: 1, move: 6, tc: 0, eva: 20, power: 13, wcap: 9, cargo: 14, fuel: 10, slots: ['S', 'S'], utils: 2, len: 2.0, desc: 'Ein flacher Keil aus genieteten Platten, offen liegende Leitungen, zwei Triebwerke. Er ist leicht zu treffen und schwer zu töten. Wer im Freibund fliegen gelernt hat, hat es in einem Sperling gelernt.' },
  grille: { name: 'Grille', maker: 'Meridian Aerodyn', cls: 'Kundschafter', price: 21000, tier: 1, hull: 80, shield: 80, arm: 0, move: 7, tc: 0, eva: 28, power: 14, wcap: 8, cargo: 10, fuel: 16, slots: ['S', 'S'], utils: 3, scan: 1, len: 1.9, desc: 'Ein schlankes Cockpit vor einem Triebwerk, das für diesen Rumpf zu stark ist. Kundschafter fliegen sie, Kuriere und alle, die nicht gefunden werden wollen.' },
  dromedar: { name: 'Dromedar', maker: 'Kestrel-Werke', cls: 'Leichter Frachter', price: 32000, tier: 1, hull: 170, shield: 85, arm: 2, move: 4, tc: .5, eva: 8, power: 15, wcap: 8, cargo: 48, fuel: 14, slots: ['S', 'S'], utils: 3, len: 2.7, desc: 'Zwei Laderäume hinter einer gepanzerten Kanzel. Langsam, schmucklos und zuverlässig. Die Hälfte aller Siedlungen im Saum lebt von dem, was ein Dromedar gebracht hat.' },
  falk: { name: 'Falk', maker: 'Freibund-Miliz', cls: 'Mittlerer Jäger', price: 46000, tier: 2, hull: 160, shield: 105, arm: 3, move: 6, tc: 0, eva: 18, power: 20, wcap: 13, cargo: 16, fuel: 12, slots: ['M', 'S', 'S'], utils: 2, len: 2.3, desc: 'Die Antwort des Freibunds auf die Zollkreuzer des Konkordats. Kantige Panzerung, tiefe Lufteinlässe, ein Geschütz in der Mittelachse. Gebaut aus Zorn und sehr genauer Arbeit.' },
  mantis: { name: 'Mantis', maker: 'Meridian Aerodyn', cls: 'Abfangjäger', price: 68000, tier: 2, hull: 130, shield: 135, arm: 2, move: 7, tc: 0, eva: 26, power: 23, wcap: 14, cargo: 8, fuel: 12, slots: ['M', 'M'], utils: 2, len: 2.3, desc: 'Zwei lange Waffenholme, dazwischen kaum mehr als Pilot und Reaktor. Ein Schiff für den ersten Schuss. Für einen zweiten Versuch ist es nicht gepanzert.' },
  sandlaeufer: { name: 'Sandläufer', maker: 'Tharsis-Manufaktur', cls: 'Erntekreuzer', price: 88000, tier: 2, hull: 240, shield: 120, arm: 4, move: 4, tc: .5, eva: 8, power: 24, wcap: 12, cargo: 72, fuel: 16, slots: ['M', 'S', 'S'], utils: 4, mine: 1, len: 3.1, rep: ['tharsis', 5], desc: 'Gebaut, um elf Minuten lang im Sturm zu stehen. Der breite Einzug siebt den Staub aus dem Wind, während die Panzerung Schicht um Schicht verschwindet.' },
  korsar: { name: 'Reißer', maker: 'Aschefall-Docks', cls: 'Kanonenboot', price: 98000, tier: 3, hull: 250, shield: 115, arm: 4, move: 5, tc: .5, eva: 12, power: 28, wcap: 18, cargo: 26, fuel: 12, slots: ['L', 'S', 'S', 'S'], utils: 2, len: 2.8, rep: ['korsaren', 5], desc: 'Ein Festungsgeschütz, um das herum ein Schiff geschweißt wurde. Alles daran stammt von Toten. Die Falken sprechen darüber nicht, sie nennen nur die Namen.' },
  ornis: { name: 'Ornis', maker: 'Tharsis-Manufaktur', cls: 'Sturmjäger', price: 135000, tier: 3, hull: 190, shield: 165, arm: 3, move: 7, tc: 0, eva: 27, power: 30, wcap: 18, cargo: 12, fuel: 14, slots: ['M', 'M', 'S'], utils: 3, len: 2.7, rep: ['tharsis', 20], desc: 'Vier verstellbare Tragflächen schneiden durch Staub, in dem andere Schiffe erblinden. Die Baronin verleiht sie nur an Menschen, deren Tod sie bedauern würde.' },
  hellebarde: { name: 'Hellebarde', maker: 'Helion-Werft', cls: 'Schwerer Jäger', price: 158000, tier: 3, hull: 260, shield: 190, arm: 6, move: 5, tc: 0, eva: 15, power: 34, wcap: 21, cargo: 14, fuel: 12, slots: ['M', 'M', 'S', 'S'], utils: 3, len: 2.7, rep: ['konkordat', 15], desc: 'Das Rückgrat der Dritten Flotte. Helle Panzerplatten, lange Bordwaffen, kein überflüssiges Teil. Wer sie auf sich zukommen sieht, hat meist noch Zeit für eine Entscheidung.' },
  albatros: { name: 'Albatros', maker: 'Institut Tessera', cls: 'Fernerkunder', price: 145000, tier: 3, hull: 210, shield: 185, arm: 3, move: 5, tc: .5, eva: 14, power: 30, wcap: 14, cargo: 44, fuel: 34, slots: ['M', 'S', 'S'], utils: 5, scan: 2, len: 3.4, desc: 'Lange Sensorträger, große Tanks, eine kleine Kabine. Er kann ein Jahr allein unterwegs sein. Was dabei aus der Besatzung wird, hält das Institut in versiegelten Berichten fest.' },
  karawane: { name: 'Karawane', maker: 'Meridian Aerodyn', cls: 'Schwerer Frachter', price: 190000, tier: 3, hull: 380, shield: 180, arm: 5, move: 3, tc: 1, eva: 2, power: 28, wcap: 14, cargo: 160, fuel: 22, slots: ['M', 'S', 'S', 'S'], utils: 4, len: 4.0, desc: 'Zwölf Containerblöcke an einem Rückgrat. Ganze Familien leben auf diesen Schiffen und haben nie einen Planeten betreten.' },
  astrolabium: { name: 'Astrolabium', maker: 'Lotsengilde', cls: 'Gildenjacht', price: 310000, tier: 4, hull: 300, shield: 330, arm: 4, move: 6, tc: 0, eva: 20, power: 42, wcap: 24, cargo: 46, fuel: 30, slots: ['M', 'M', 'M', 'S'], utils: 5, scan: 1, len: 3.4, rep: ['gilde', 20], desc: 'Die Gilde baut es ohne Fenster. Im Kern liegt die Kammer des Lotsen, umgeben von Panzerung und goldenem Dunst. Wer darin reist, sieht den Weg, bevor es ihn gibt.' },
  phalanx: { name: 'Phalanx', maker: 'Helion-Werft', cls: 'Korvette', price: 390000, tier: 4, hull: 520, shield: 320, arm: 9, move: 4, tc: .5, eva: 5, power: 52, wcap: 32, cargo: 36, fuel: 18, slots: ['L', 'M', 'M', 'S', 'S'], utils: 4, len: 4.0, rep: ['konkordat', 30], desc: 'Ein Keil aus geschichtetem Panzerstahl, dafür entworfen, eine Linie zu halten. In neun Jahren ist keine Phalanx zurückgewichen. Vier sind geblieben, wo sie standen.' },
  leviathan: { name: 'Leviathan', maker: 'Lindwurm-Konsortium', cls: 'Megatransporter', price: 470000, tier: 4, hull: 720, shield: 300, arm: 8, move: 3, tc: 1, eva: 0, power: 46, wcap: 26, cargo: 340, fuel: 30, slots: ['L', 'M', 'M', 'S', 'S'], utils: 6, len: 5.2, desc: 'Der größte Frachter, den die Gilde noch durch eine Sprunglinie führt. Seine Decks sind so lang, dass im Bug eine andere Schicht wacht als im Heck, und beide kennen einander nur vom Hören.' },
  exzellenz: { name: 'Exzellenz', maker: 'Helion-Werft', cls: 'Schlachtkreuzer', price: 980000, tier: 5, hull: 900, shield: 560, arm: 12, move: 3, tc: 1, eva: 0, power: 76, wcap: 48, cargo: 60, fuel: 24, slots: ['L', 'L', 'M', 'M', 'M', 'S', 'S'], utils: 6, len: 5.6, rep: ['konkordat', 50], desc: 'Es gibt elf davon. Jede trägt den Namen einer Stadt, die sie nicht retten konnte. Meist genügt es, dass eine Exzellenz erscheint, damit ein Krieg endet.' },
  aeonenklinge: { name: 'Äonenklinge', maker: 'Refugium Kairos', cls: 'Ith-Hybrid', price: 900000, tier: 5, hull: 420, shield: 480, arm: 7, move: 7, tc: 0, eva: 28, power: 66, wcap: 38, cargo: 24, fuel: 30, slots: ['L', 'M', 'M', 'S', 'S'], utils: 5, scan: 1, len: 3.4, special: true, regen: .05, desc: 'Ein menschliches Cockpit in einem Skelett, das nie gebaut, sondern erinnert wurde. Es heilt. Es träumt. Es kennt den Weg.' },
  rochen: { name: 'Rochen', maker: 'Freihafen Nadir', cls: 'Schleichläufer', price: 82000, tier: 2, hull: 150, shield: 125, arm: 2, move: 6, tc: 0, eva: 26, power: 23, wcap: 13, cargo: 42, fuel: 16, slots: ['M', 'S', 'S'], utils: 4, len: 2.7, desc: 'Flach, schwarz und fast ohne Wärme. Seine Hülle schluckt Licht und Funk. Dass es ihn gibt, wissen die Zöllner nur aus dem, was am Morgen fehlt.' },
  einsiedler: { name: 'Einsiedler', maker: 'Halden-Eigenbau', cls: 'Panzerschürfer', price: 118000, tier: 3, hull: 350, shield: 90, arm: 8, move: 3, tc: .5, eva: 4, power: 27, wcap: 14, cargo: 86, fuel: 16, slots: ['M', 'S', 'S'], utils: 4, mine: 1, len: 2.9, desc: 'Eine Panzerkuppel mit Greifern und Bohrköpfen, unter der eine Handvoll Menschen Monate im Gestein verbringt. Viele Besatzungen verlernen dabei den Himmel.' },
  meduse: { name: 'Meduse', maker: 'Institut Tessera', cls: 'Tiefenforscher', price: 178000, tier: 3, hull: 170, shield: 265, arm: 1, move: 6, tc: 0, eva: 20, power: 34, wcap: 16, cargo: 28, fuel: 30, slots: ['M', 'S', 'S'], utils: 5, scan: 2, len: 3.0, desc: 'Fast nur Sensorfläche, kaum Hülle. Lange Messausleger hängen in das hinein, was andere Schiffe meiden. Das Institut Tessera schickt sie dorthin, wo die Zeit nicht mehr gleichmäßig fließt.' },
  ammonit: { name: 'Ammonit', maker: 'Haus Lumen', cls: 'Expeditionsjacht', price: 265000, tier: 4, hull: 290, shield: 285, arm: 4, move: 5, tc: .5, eva: 13, power: 38, wcap: 20, cargo: 98, fuel: 30, slots: ['M', 'M', 'S', 'S'], utils: 6, len: 3.2, rep: ['meridian', 10], desc: 'Eine Expeditionsjacht des Hauses Lumen mit abgeschotteten Decks und eigenen Archiven. Je weiter innen eine Kabine liegt, desto teurer ist sie, denn dort hört man die Ewigkeit nicht.' },
  /* --- nur Gegner --- */
  splitter: { name: 'Ith-Splitter', maker: '—', cls: 'Schwarm', npc: true, ith: true, tier: 2, hull: 85, shield: 70, arm: 2, move: 7, tc: 0, eva: 28, power: 99, wcap: 12, cargo: 0, fuel: 0, slots: ['S', 'S'], utils: 0, len: 1.7, regen: .06 },
  chorist: { name: 'Ith-Chorist', maker: '—', cls: 'Jäger', npc: true, ith: true, tier: 3, hull: 210, shield: 190, arm: 5, move: 6, tc: 0, eva: 18, power: 99, wcap: 22, cargo: 0, fuel: 0, slots: ['M', 'S', 'S'], utils: 1, len: 2.8, regen: .05 },
  waechter: { name: 'Ith-Wächter', maker: '—', cls: 'Zerstörer', npc: true, ith: true, tier: 4, hull: 520, shield: 420, arm: 9, move: 4, tc: 0, eva: 6, power: 99, wcap: 36, cargo: 0, fuel: 0, slots: ['L', 'M', 'M'], utils: 1, len: 4.4, regen: .04 },
  kathedrale: { name: 'Ith-Kathedrale', maker: '—', cls: 'Trägerwesen', npc: true, ith: true, tier: 5, hull: 1050, shield: 560, arm: 10, move: 2, tc: 0, eva: 0, power: 99, wcap: 64, cargo: 0, fuel: 0, slots: ['L', 'L', 'M', 'M', 'M'], utils: 1, len: 7, regen: .02 },
  frachter: { name: 'Konvoifrachter', maker: '—', cls: 'Zivil', npc: true, tier: 2, hull: 320, shield: 110, arm: 4, move: 3, tc: 1, eva: 0, power: 99, wcap: 8, cargo: 0, fuel: 0, slots: ['S'], utils: 0, len: 3.6, model: 'karawane' },
  station_verteidigung: { name: 'Refugium-Batterie', maker: '—', cls: 'Stationär', npc: true, tier: 3, hull: 260, shield: 160, arm: 8, move: 0, tc: 0, eva: 0, power: 99, wcap: 20, cargo: 0, fuel: 0, slots: ['M', 'S'], utils: 0, len: 2.2, turretAll: true },
};
for (const k in HULLS) HULLS[k].id = k;

const DTYPE = {
  therm: { name: 'Thermisch', sh: 1.3, hu: .8, color: 0xff7a3c, hint: 'stark gegen Schilde' },
  kin: { name: 'Kinetisch', sh: .65, hu: 1.25, color: 0xffd98a, hint: 'stark gegen Hülle' },
  expl: { name: 'Explosiv', sh: .55, hu: 1.4, color: 0xffa040, hint: 'stark gegen Hülle, abfangbar' },
  plasma: { name: 'Plasma', sh: 1, hu: 1.1, color: 0x7dff9a, hint: 'ausgewogen' },
  ion: { name: 'Ion', sh: 2.3, hu: .25, color: 0x66b8ff, hint: 'zerfetzt Schilde' },
  ith: { name: 'Resonanz', sh: .9, hu: 1.05, color: 0x6ff0e0, hint: '40 % durchdringen Schilde', pierce: .4 },
};
const ARC = { 1: { name: 'Starr (60°)', deg: 31 }, 2: { name: 'Kardanisch (180°)', deg: 91 }, 3: { name: 'Turm (360°)', deg: 181 } };

const WEAPONS = {
  puls: { name: 'Pulslaser', size: 'S', type: 'therm', dmg: 11, shots: 2, r: [1, 6], acc: 82, en: 3, pw: 3, arc: 2, price: 2400, fx: 'bolt', desc: 'Kurze, harte Lichtstöße. Zuverlässig seit hundertfünfzig Jahren.' },
  gatling: { name: 'Schnellfeuerkanone', size: 'S', type: 'kin', dmg: 6, shots: 5, r: [1, 4], acc: 74, en: 3, pw: 2, arc: 2, price: 2900, fx: 'tracer', desc: 'Sechs Läufe, ein Magazin, wenige Sekunden Dauerfeuer. Aus der Nähe bleibt von einer Hülle nicht viel übrig.' },
  kuppel: { name: 'Geschützkuppel', size: 'S', type: 'kin', dmg: 7, shots: 2, r: [1, 5], acc: 72, en: 2, pw: 3, arc: 3, price: 4200, fx: 'tracer', desc: 'Ein drehbarer Turm, der auch nach hinten wacht. Er hat mehr Leben gerettet als jede größere Waffe.' },
  raketen: { name: 'Raketenwerfer', size: 'S', type: 'expl', dmg: 15, shots: 3, r: [2, 7], acc: 64, en: 2, pw: 2, arc: 1, ammo: 4, price: 5200, fx: 'missile', desc: 'Ungelenkt und schnell. Sie verlangen einen ruhigen Finger und einen kurzen Weg.' },
  strahl: { name: 'Strahllaser', size: 'M', type: 'therm', dmg: 38, shots: 1, r: [1, 5], acc: 92, en: 6, pw: 7, arc: 2, price: 14000, fx: 'beam', desc: 'Ein stehender Strahl, der nicht nachlässt. Schilde halten ihm nur eine Weile stand.' },
  multi: { name: 'Multikanone', size: 'M', type: 'kin', dmg: 10, shots: 5, r: [1, 5], acc: 72, en: 5, pw: 5, arc: 2, price: 13000, fx: 'tracer', desc: 'Drei Läufe, die nacheinander feuern und keine Pause lassen.' },
  rail: { name: 'Railgun', size: 'M', type: 'kin', dmg: 58, shots: 1, r: [3, 9], acc: 74, en: 8, pw: 8, arc: 1, cd: 1, ap: true, price: 21000, fx: 'rail', desc: 'Ein Bolzen aus Wolfram, beschleunigt auf 0,3 % der Lichtgeschwindigkeit. Panzerung ändert daran nichts.' },
  lenk: { name: 'Lenkraketen', size: 'M', type: 'expl', dmg: 21, shots: 3, r: [3, 9], acc: 84, en: 3, pw: 4, arc: 2, ammo: 4, price: 18000, fx: 'missile', desc: 'Einmal gestartet, verlieren sie ihr Ziel selten. Was sie stattdessen finden, steht in keinem Handbuch.' },
  ion: { name: 'Ionenkanone', size: 'M', type: 'ion', dmg: 26, shots: 1, r: [1, 6], acc: 84, en: 5, pw: 6, arc: 2, price: 16500, fx: 'bolt', desc: 'Entlädt Schilde in einem einzigen Augenblick. Danach ist es im anderen Schiff sehr dunkel.' },
  laserturm: { name: 'Laserturm', size: 'M', type: 'therm', dmg: 13, shots: 2, r: [1, 6], acc: 80, en: 4, pw: 6, arc: 3, price: 19000, fx: 'bolt', desc: 'Schwenkbare Zwillingslaser für Schiffe, die sich nicht rechtzeitig drehen können.' },
  plasma: { name: 'Plasmabeschleuniger', size: 'L', type: 'plasma', dmg: 98, shots: 1, r: [1, 6], acc: 68, en: 13, pw: 14, arc: 1, cd: 1, ap: true, price: 68000, fx: 'plasma', desc: 'Schleudert gebundene Sternmaterie. Sie ist langsam, und wer sie kommen sieht, sieht selten noch etwas anderes.' },
  torpedo: { name: 'Torpedoschacht', size: 'L', type: 'expl', dmg: 150, shots: 1, r: [2, 8], acc: 72, en: 6, pw: 9, arc: 1, cd: 2, ammo: 3, price: 74000, fx: 'missile', desc: 'Drei Stück je Gefecht. Jeder ist für ein Schiff bestimmt, das größer ist als das eigene.' },
  batterie: { name: 'Breitseitenbatterie', size: 'L', type: 'kin', dmg: 20, shots: 5, r: [1, 6], acc: 68, en: 11, pw: 12, arc: 3, price: 62000, fx: 'tracer', desc: 'Eine ganze Breitseite in einem Atemzug. An Bord spürt man sie in den Knochen, draußen bleibt es still.' },
  lanze: { name: 'Strahlenlanze', size: 'L', type: 'therm', dmg: 78, shots: 1, r: [2, 9], acc: 86, en: 13, pw: 15, arc: 1, price: 82000, fx: 'beam', desc: 'Schneidet Kreuzer der Länge nach auf. Die Flotte gibt sie nur an Kapitäne aus, die schon einmal darauf verzichtet haben.' },
  splitterstrahl: { name: 'Splitterstrahl', size: 'S', type: 'ith', dmg: 14, shots: 2, r: [1, 7], acc: 87, en: 4, pw: 4, arc: 2, price: 30000, ith: 2, fx: 'ithbolt', desc: 'Gesplittertes Licht, das ankommt, bevor es losfliegt.' },
  aeonenlanze: { name: 'Äonenlanze', size: 'M', type: 'ith', dmg: 50, shots: 1, r: [1, 9], acc: 90, en: 8, pw: 8, arc: 2, price: 90000, ith: 5, fx: 'ithbeam', desc: 'Lässt das Ziel in einer Sekunde um tausend Jahre altern.' },
  stillefeld: { name: 'Stillefeld', size: 'M', type: 'ith', dmg: 26, shots: 1, r: [1, 6], acc: 92, en: 7, pw: 8, arc: 3, cd: 1, eff: 'stasis', price: 84000, ith: 5, fx: 'ithbeam', desc: 'Die Zeit hält an. Das Ziel verliert im nächsten Zug fast alle Bewegung.' },
  horizont: { name: 'Horizontbrecher', size: 'L', type: 'ith', dmg: 145, shots: 1, r: [2, 7], acc: 80, en: 15, pw: 16, arc: 1, cd: 2, ap: true, price: 240000, ith: 10, fx: 'singular', desc: 'Öffnet für einen Moment eine zweite Ewigkeit. Trifft auch benachbarte Felder.', aoe: true },
};
for (const k in WEAPONS) WEAPONS[k].id = k;
const SIZES = { S: 1, M: 2, L: 3 };

/* Kernmodule Stufe 1..5 (E–A). Preis skaliert mit Rumpfklasse */
const GRADE = ['', 'E', 'D', 'C', 'B', 'A'];
const CORES = {
  reaktor: { name: 'Reaktor', desc: 'Leistung für Waffen und Module.', eff: g => TR`Leistung ×${(0.82 + .14 * g).toFixed(2).replace('.', I18N.komma)}`, k: .055 },
  antrieb: { name: 'Antrieb', desc: 'Bewegung und Ausweichen.', eff: g => TR`Bewegung +${[0, 0, 0, 1, 1, 2][g]}, Ausweichen +${(g - 1) * 3}`, k: .06 },
  schild: { name: 'Schildgenerator', desc: 'Schildstärke und Regeneration.', eff: g => TR`Schild ×${(0.8 + .2 * g).toFixed(1).replace('.', I18N.komma)}`, k: .065 },
  panzer: { name: 'Panzerung', desc: 'Hüllenpunkte und Schadensreduktion.', eff: g => TR`Hülle ×${(0.85 + .15 * g).toFixed(2).replace('.', I18N.komma)}, Panzerung +${g - 1}`, k: .07 },
  sensor: { name: 'Sensoren', desc: 'Trefferchance und Scanreichweite.', eff: g => TR`Treffer +${(g - 1) * 3} %`, k: .04 },
};

const UTILS = {
  schildzelle: { name: 'Schildzellenbank', pw: 2, price: 5000, act: { name: 'Schildzelle', cd: 3, uses: 3, tip: 'Stellt 35 % der Schilde wieder her.' }, desc: 'Lädt Schilde im Gefecht nach.' },
  duppel: { name: 'Düppelwerfer', pw: 1, price: 3200, act: { name: 'Düppel', cd: 3, tip: 'Ausweichen +30 bis zu deinem nächsten Zug. Lenkwaffen verfehlen.' }, desc: 'Eine Wolke aus Metallfäden, in der Zielsensoren hundert Schiffe sehen.' },
  repdrohnen: { name: 'Reparaturdrohnen', pw: 2, price: 7500, act: { name: 'Reparatur', cd: 3, uses: 3, range: 3, ally: true, tip: 'Repariert 25 % Hülle an sich selbst oder einem Verbündeten (Reichweite 3).' }, desc: 'Kleine Schweißer, die auch dann weiterarbeiten, wenn ringsum geschossen wird.' },
  emp: { name: 'EMP-Werfer', pw: 3, price: 12000, act: { name: 'EMP', cd: 4, range: 4, foe: true, tip: 'Ziel verliert im nächsten Zug die Hälfte seiner Waffenenergie, seine Schilde sinken um 25 %.' }, desc: 'Ein Impuls, der fremde Systeme für einen Zug erblinden lässt.' },
  nachbrenner: { name: 'Nachbrenner', pw: 1, price: 2600, act: { name: 'Nachbrenner', cd: 3, tip: '+3 Bewegung in diesem Zug.' }, desc: 'Kurzer, harter Schub.' },
  punktabwehr: { name: 'Punktverteidigung', pw: 2, price: 8000, desc: 'Fängt 50 % aller Raketen ab, die dieses Schiff oder Nachbarn treffen würden.' },
  zielcomputer: { name: 'Zielcomputer', pw: 2, price: 9000, stat: { acc: 8, crit: 6 }, desc: '+8 % Treffer, +6 % kritische Treffer.' },
  schildverst: { name: 'Schildverstärker', pw: 3, price: 11000, stat: { shieldP: .22 }, desc: '+22 % Schildstärke.' },
  huellverst: { name: 'Hüllenverstärkung', pw: 0, price: 7000, stat: { hullP: .2, arm: 1 }, desc: '+20 % Hülle, +1 Panzerung.' },
  kondensator: { name: 'Waffenkondensator', pw: 2, price: 10000, stat: { wcapP: .2 }, desc: '+20 % Waffenenergie pro Zug.' },
  fracht: { name: 'Frachtmodul', pw: 0, price: 3500, stat: { cargo: 14 }, desc: '+14 Frachtraum.' },
  tank: { name: 'Zusatztank', pw: 0, price: 2500, stat: { fuel: 10 }, desc: '+10 Treibstoff.' },
  bohrer: { name: 'Bergbaulaser', pw: 2, price: 4000, stat: { mine: 1 }, desc: 'Erlaubt Abbau in Asteroidengürteln. Mehrere erhöhen die Ausbeute.' },
  schaufel: { name: 'Treibstoffsammler', pw: 1, price: 3000, stat: { scoop: 1 }, desc: 'Schöpft Treibstoff aus Gasriesen.' },
  scanner: { name: 'Tiefenscanner', pw: 1, price: 6000, stat: { scan: 1 }, desc: 'Findet mehr Signale. Kartendaten bringen 30 % mehr ein.' },
  schmuggel: { name: 'Schmuggelfach', pw: 0, price: 9000, stat: { hide: 1 }, desc: 'Zollkontrollen finden Illegales nur noch halb so oft.' },
  anker: { name: 'Phasenanker', pw: 3, price: 75000, ith: 4, act: { name: 'Phasensprung', cd: 3, blink: 5, tip: 'Springt sofort auf ein freies Feld in Reichweite 5.' }, desc: 'Ith-Technologie. Du warst schon dort, du musst dich nur erinnern.' },
};
for (const k in UTILS) UTILS[k].id = k;

/* Modifikationen, Stufe 1..3. eff(g) liefert Statuswirkung */
const MODS = {
  weapon: {
    ueberladen: { name: 'Überladen', desc: 'Mehr Schaden, mehr Energieverbrauch.', eff: g => ({ dmgP: .13 * g, en: g > 1 ? 1 : 0 }), txt: g => TR`+${13 * g} % Schaden${g > 1 ? TR(', +1 Energie') : ''}`, mat: { kristall: 1, schrott: 2 } },
    langlauf: { name: 'Langlauf', desc: 'Größere Reichweite.', eff: g => ({ range: g, acc: g * 2 }), txt: g => TR`+${g} Reichweite, +${g * 2} % Treffer`, mat: { kristall: 2 } },
    praezise: { name: 'Präzisionslager', desc: 'Höhere Treffer- und Krit-Chance.', eff: g => ({ acc: 5 * g, crit: 5 * g }), txt: g => TR`+${5 * g} % Treffer, +${5 * g} % Krit`, mat: { schaltkreis: 1, kristall: 1 } },
    effizient: { name: 'Effizienzspule', desc: 'Weniger Energie und Leistung.', eff: g => ({ en: -g, pw: -g }), txt: g => TR`−${g} Energie, −${g} Leistung`, mat: { schaltkreis: 2 } },
    resonanz: { name: 'Ith-Resonanz', desc: 'Ein Teil des Schadens durchdringt Schilde.', eff: g => ({ pierce: .12 * g, dmgP: .05 * g }), txt: g => TR`${12 * g} % durchdringen Schilde, +${5 * g} % Schaden`, mat: { ith: 1, kristall: 1 }, tech: 'xeno' },
  },
  reaktor: { uebertaktet: { name: 'Übertaktet', desc: 'Mehr Leistung und Waffenenergie.', eff: g => ({ powerP: .1 * g, wcapP: .05 * g }), txt: g => TR`+${10 * g} % Leistung, +${5 * g} % Waffenenergie`, mat: { schaltkreis: 2, schrott: 1 } } },
  antrieb: { schmutzig: { name: 'Schmutziger Antrieb', desc: 'Verbotene Mischung, mehr Schub.', eff: g => ({ move: g > 1 ? (g > 2 ? 2 : 1) : 0, eva: 4 * g }), txt: g => TR`+${g > 1 ? (g > 2 ? 2 : 1) : 0} Bewegung, +${4 * g} Ausweichen`, mat: { schrott: 3, schaltkreis: 1 } } },
  schild: { verstaerkt: { name: 'Verstärkte Emitter', desc: 'Stärkere Schilde.', eff: g => ({ shieldP: .12 * g }), txt: g => TR`+${12 * g} % Schild`, mat: { kristall: 2, schrott: 1 } }, schnell: { name: 'Schnelllader', desc: 'Schilde regenerieren schneller.', eff: g => ({ regen: .025 * g }), txt: g => TR`+${(2.5 * g).toFixed(1).replace('.', I18N.komma)} % Schild pro Zug`, mat: { schaltkreis: 2, kristall: 1 } } },
  panzer: { reaktiv: { name: 'Reaktivpanzerung', desc: 'Mehr Hülle und Schutz.', eff: g => ({ hullP: .1 * g, arm: g }), txt: g => TR`+${10 * g} % Hülle, +${g} Panzerung`, mat: { schrott: 4 } } },
  sensor: { feinfuehlig: { name: 'Feinfühlig', desc: 'Bessere Zielerfassung.', eff: g => ({ acc: 3 * g, scan: g > 2 ? 1 : 0 }), txt: g => TR`+${3 * g} % Treffer${g > 2 ? TR(', +1 Scan') : ''}`, mat: { schaltkreis: 1, kristall: 1 } } },
};

const PAINTS = {
  werk: { name: 'Werkslack', main: null, acc: null }, nacht: { name: 'Nachtflug', main: 0x23272e, acc: 0xff9a3c }, knochen: { name: 'Knochen', main: 0xd8d0be, acc: 0x8a2f24 },
  konk: { name: 'Paradeweiß', main: 0xdfe4ea, acc: 0xc9a14a }, sand: { name: 'Ockersturm', main: 0xb98852, acc: 0x3a2418 }, tief: { name: 'Tiefsee', main: 0x1f4a5e, acc: 0x7ff0e0 },
  rost: { name: 'Alter Rost', main: 0x7c4a35, acc: 0xd9c36a }, viper: { name: 'Giftgrün', main: 0x3d5a35, acc: 0xc4ff5a }, wein: { name: 'Bordeaux', main: 0x5a1f2b, acc: 0xe8c9a0 }, violett: { name: 'Meridian', main: 0x443a63, acc: 0xd8b6ff },
};
/* Grauton der Schaustücke im Archiv, nicht käuflich */
Object.defineProperty(PAINTS, 'archiv', { value: { name: 'Archiv', main: 0x8d9298, acc: 0xc8782e } });

/* ---------- Schiffsinstanzen ---------- */
const Ships = {
  create(hullId, opt = {}) {
    const H = HULLS[hullId];
    const s = { uid: U.uid('s'), hull: hullId, name: opt.name || U.pick(NAMES.ship), paint: opt.paint || 'werk', w: H.slots.map(() => null), core: {}, u: Array(H.utils).fill(null), pilot: opt.pilot || null, hp: 0 };
    for (const c in CORES) s.core[c] = { g: opt.grade || 1 };
    (opt.w || []).forEach((id, i) => { if (id && i < s.w.length) s.w[i] = { id }; });
    (opt.u || []).forEach((id, i) => { if (id && i < s.u.length) s.u[i] = id; });
    s.hp = Ships.stats(s).hull;
    return s;
  },
  mods(s) { const list = []; for (const c in s.core) { const m = s.core[c]; if (m.mod) list.push(MODS[c][m.mod].eff(m.mg)); } for (const u of s.u) if (u && UTILS[u].stat) list.push(UTILS[u].stat); return list; },
  stats(s) {
    const H = HULLS[s.hull], c = s.core, sum = {};
    for (const m of Ships.mods(s)) for (const k in m) sum[k] = (sum[k] || 0) + m[k];
    const g = n => c[n].g, S = k => sum[k] || 0;
    const o = {
      hull: Math.round(H.hull * (.85 + .15 * g('panzer')) * (1 + S('hullP'))),
      arm: H.arm + g('panzer') - 1 + S('arm'),
      shield: Math.round(H.shield * (.8 + .2 * g('schild')) * (1 + S('shieldP'))),
      regen: .03 + S('regen'), move: H.move ? H.move + [0, 0, 0, 1, 1, 2][g('antrieb')] + S('move') : 0, tc: H.tc,
      eva: H.eva + (g('antrieb') - 1) * 3 + S('eva'), acc: (g('sensor') - 1) * 3 + S('acc'), crit: 6 + S('crit'),
      power: +(H.power * (.82 + .14 * g('reaktor')) * (1 + S('powerP'))).toFixed(1), wcap: Math.round(H.wcap * (1 + S('wcapP')) * (1 + (g('reaktor') - 1) * .06)),
      cargo: H.cargo + S('cargo'), fuel: H.fuel + S('fuel'), mine: (H.mine || 0) + S('mine'), scoop: S('scoop'), scan: (H.scan || 0) + S('scan'), hide: S('hide'), hullRegen: H.regen || 0,
    };
    o.used = 0;
    for (const w of s.w) if (w) o.used += Ships.weapon(w).pw;
    for (const u of s.u) if (u) o.used += UTILS[u].pw;
    return o;
  },
  weapon(slot) {
    const W = Object.assign({}, WEAPONS[slot.id]); W.pierce = DTYPE[W.type].pierce || 0; W.crit = 0; W.r = W.r.slice();
    if (slot.mod) { const e = MODS.weapon[slot.mod].eff(slot.mg); W.dmg = Math.round(W.dmg * (1 + (e.dmgP || 0)) * 10) / 10; W.r[1] += e.range || 0; W.acc += e.acc || 0; W.crit += e.crit || 0; W.en = Math.max(1, W.en + (e.en || 0)); W.pw = Math.max(1, W.pw + (e.pw || 0)); W.pierce = Math.min(.8, W.pierce + (e.pierce || 0)); W.modName = MODS.weapon[slot.mod].name + ' ' + 'I'.repeat(slot.mg); }
    return W;
  },
  corePrice(hullId, c, g) { const p = HULLS[hullId].price || 100000; return Math.round((900 + p * CORES[c].k) * [0, 0, 1, 2.4, 5, 9.5][g] / 10) * 10; },
  value(s) {
    let v = HULLS[s.hull].price || 0;
    for (const c in s.core) for (let g = 2; g <= s.core[c].g; g++) v += Ships.corePrice(s.hull, c, g) - (g > 2 ? Ships.corePrice(s.hull, c, g - 1) : 0);
    for (const w of s.w) if (w) v += WEAPONS[w.id].price; for (const u of s.u) if (u) v += UTILS[u].price; return v;
  },
  /* NSC-Schiff mit stufenabhängiger Ausrüstung */
  npc(hullId, lvl, fac, name) {
    const H = HULLS[hullId], grade = U.clamp(Math.round(1 + lvl * .55 + U.rnd(-.4, .4)), 1, 5);
    const paint = { konkordat: 'konk', tharsis: 'sand', meridian: 'violett', freibund: 'viper', korsaren: U.pick(['rost', 'nacht']), gilde: 'knochen' }[fac] || 'werk';
    const s = Ships.create(hullId, { name: name || U.pick(NAMES.ship), paint: H.ith ? 'werk' : paint });
    for (const c in s.core) s.core[c].g = c === 'reaktor' ? 5 : grade;
    if (hullId === 'splitter' || hullId === 'chorist') for (const c in s.core) s.core[c].g = U.clamp(Math.round(lvl * .5), 1, 5);
    const pool = H.ith ? { S: ['splitterstrahl'], M: ['aeonenlanze', 'stillefeld'], L: ['horizont'] }
      : { S: lvl < 2 ? ['puls', 'gatling'] : ['puls', 'gatling', 'kuppel', 'raketen'], M: lvl < 3 ? ['strahl', 'multi', 'laserturm'] : ['strahl', 'multi', 'rail', 'lenk', 'ion', 'laserturm'], L: ['plasma', 'torpedo', 'batterie', 'lanze'] };
    s.w = H.slots.map((z, i) => H.turretAll ? { id: z === 'M' ? 'laserturm' : 'kuppel' } : ({ id: z === 'M' && H.ith ? pool.M[i % 2] : U.pick(pool[z]) }));
    if (lvl >= 4 && !H.ith) for (const w of s.w) if (U.chance((lvl - 3) * .25)) { w.mod = U.pick(['ueberladen', 'praezise']); w.mg = U.clamp(lvl - 3, 1, 3); }
    if (H.utils && lvl >= 2 && !H.ith) { s.u[0] = U.pick(['schildzelle', 'duppel', 'nachbrenner', 'repdrohnen']); if (lvl >= 3 && H.utils > 1) s.u[1] = U.pick(['emp', 'schildverst', 'punktabwehr', 'huellverst']); }
    s.npcLvl = lvl; s.hp = Ships.stats(s).hull;
    return s;
  },
};
