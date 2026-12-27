'use strict';
/* EventEternity – Kampagne, Figuren, Ereignisse, Kodex */

const CAST = {
  narr: { name: '', role: '' },
  vesta: { name: 'VESTA', role: 'Bordintelligenz', col: '#ffb060' },
  varga: { name: 'Ilse Varga', role: 'Flotteninspektorin, Solares Konkordat', col: '#7fb2ff' },
  solvang: { name: 'Dr. Nerea Solvang', role: 'Xenoarchäologie, Institut Tessera', col: '#c79bff' },
  krail: { name: 'Dorian Krail', role: 'Ehemals Aschefalken', col: '#ff8a6b' },
  baronin: { name: 'Baronin Sethra Tharsis', role: 'Haus Tharsis', col: '#f0a24b' },
  omun: { name: 'Omun', role: 'Lotse dritten Grades', col: '#e6dcc0' },
  hohenfels: { name: 'Admiral Hohenfels', role: 'Dritte Flotte', col: '#7fb2ff' },
  echo: { name: 'Das Echo', role: 'Ith', col: '#6ff0e0' },
  pirat: { name: 'Unbekannter Pilot', role: 'Aschefalken', col: '#ff6b57' },
};

const ORIGINS = {
  soeldner: { name: 'Söldner', desc: 'Du hast für Geld gekämpft, dann für mehr Geld, dann für niemanden mehr.', bonus: 'Startet mit Schnellfeuerkanone, Schildzelle und Nachbrenner, +5 % Treffer für das Flaggschiff.', ship: 'sperling', w: ['puls', 'gatling'], u: ['schildzelle', 'nachbrenner'], cr: 3500, perk: { aim: 5 } },
  haendler: { name: 'Händler', desc: 'Du kennst den Preis von allem. Den Wert von manchem hast du erst zu spät gelernt.', bonus: 'Startet mit 9.000 Cr und Frachtmodul, 5 % bessere Preise.', ship: 'sperling', w: ['puls', 'gatling'], u: ['schildzelle', 'fracht'], cr: 9000, perk: { trade: .05 } },
  kartograf: { name: 'Kartograf', desc: 'Weiße Flecken machen dich nervös. Schwarze auch, seit Thule.', bonus: 'Startet mit einer Grille und Tiefenscanner, Kartendaten bringen 25 % mehr.', ship: 'grille', w: ['puls', 'gatling'], u: ['schildzelle', 'scanner', 'schaufel'], cr: 3500, perk: { map: .25 } },
};

/* Schritte: talk, go, battle, have, build, tech, visit, count, mats, give, choice (in talk) */
const CAMPAIGN = [
  { act: 1, actName: 'Nachbeben', title: 'Thule schweigt', brief: 'Du bist aufgewacht, und die Station um dich herum war fort.', steps: [
    { t: 'talk', music: 'ith', lines: [
      ['narr', 'Thule war eine Forschungsstation. Zweihundertzwölf Menschen, vier Decks, ein schlechter Kaffeeautomat.'],
      ['narr', 'Um 03:12 Uhr Bordzeit hörte Thule auf. Es gab keinen Angriff und keine Explosion. Als hätte jemand die Station aus der Zeit genommen und die Trümmer zurückgelegt.'],
      ['vesta', 'Guten Morgen, Captain. Ich bin VESTA, die Bordintelligenz dieses Schiffes. Sie waren neun Tage bewusstlos. Meine Uhr sagt: elf Minuten.'],
      ['vesta', 'In unserem Frachtraum steht ein versiegelter Behälter aus Labor vier. Er war nicht dort, als wir abgelegt haben. Er summt. Er zeigt immer in dieselbe Richtung.'],
      ['vesta', 'Es nähert sich außerdem ein Schiff. Aschefalken. Plünderer. Ich empfehle, die Waffen scharf zu machen.']] },
    { t: 'battle', txt: 'Den Plünderer bei Thule abwehren', b: { name: 'Trümmer von Thule', enemies: [['sperling', 0, 'korsaren', 'Grabräuber']], map: 'debris', tut: true } },
    { t: 'talk', lines: [
      ['pirat', 'Was immer du da im Bauch hast – es schreit auf allen Kanälen. Die anderen haben es auch gehört. Alle haben es gehört.'],
      ['vesta', 'Verbindung abgebrochen. Captain, ein zweiter Ruf, Konkordatskennung, verschlüsselt.'],
      ['varga', 'Hier spricht Flotteninspektorin Varga. Sie sind das Einzige, was in Thule noch auf einen Ruf antwortet. Kommen Sie nach Halden. Reden Sie mit niemandem. Und öffnen Sie um Himmels willen nichts.']], fx: { mats: { schrott: 3 }, codex: 'thule' } },
    { t: 'go', sys: 'halden', poi: 'halden_st', txt: 'Triff Inspektorin Varga auf der Halden-Station' },
    { t: 'talk', lines: [
      ['varga', 'Sie sehen schlechter aus als Ihr Schiff. Setzen Sie sich.'],
      ['varga', 'Drei Stationen in acht Monaten. Immer am Rand, immer spurlos, immer mit Ith-Artefakten an Bord. Offiziell sind das Reaktorunfälle.'],
      ['varga', 'Inoffiziell hat mein eigener Admiral die Akten schließen lassen. Deshalb sitze ich in einer Freibund-Kantine und trage Zivil.'],
      ['choice', 'Was sagst du?', [['„Was ist in dem Behälter?“', { r: ['varga', 'Ich hoffe, dass Sie das für mich herausfinden. Ich kenne jemanden, der sich damit auskennt. Aber erst brauchen Sie ein Schiff, das nicht auseinanderfällt.'] }], ['„Ich will bezahlt werden.“', { r: ['varga', 'Ehrlich. Gut. Hier, aus der schwarzen Kasse. Mehr gibt es, wenn Sie am Leben bleiben.'], cr: 1500 }], ['„Zweihundertzwölf Menschen.“', { r: ['varga', '… Ja. Ich kenne die Liste auswendig. Danke, dass Sie die Zahl gesagt haben.'], rep: { konkordat: 4 } }]]],
      ['varga', 'Nehmen Sie auf der Station einen Auftrag an, verdienen Sie sich Treibstoff und Munition. Ich melde mich.']], fx: { cr: 2000, rep: { konkordat: 3, freibund: 3 } } },
  ] },
  { act: 1, title: 'Der Behälter', brief: 'Varga kennt eine Forscherin, die auf niemanden hört. Auch nicht auf Warnungen.', steps: [
    { t: 'count', stat: 'missions', n: 1, txt: 'Schließe einen freien Auftrag ab (Auftragsbrett auf Stationen)' },
    { t: 'talk', lines: [['varga', 'Ihre Expertin heißt Dr. Nerea Solvang. Sie sitzt seit vier Monaten im Vesper-System und hört einem Neutronenstern zu. Bringen Sie ihr den Behälter.'], ['varga', 'Und beeilen Sie sich. Seit gestern antwortet sie nicht mehr.']] },
    { t: 'go', sys: 'vesper', poi: 'vesper_1', txt: 'Finde Dr. Solvang im Vesper-System (Orbit von Abendgebet)' },
    { t: 'battle', txt: 'Beschütze Dr. Solvangs Forschungsschiff', b: { name: 'Orbit von Abendgebet', allies: [['albatros', 1, null, 'Solvangs Fuge', 'vip']], enemies: [['sperling', 0, 'korsaren'], ['sperling', 1, 'korsaren']], map: 'asteroid', obj: { type: 'destroy' } } },
    { t: 'talk', lines: [
      ['solvang', 'Danke. Das war … laut. Entschuldigen Sie, ich habe seit Wochen nur mit einem Stern gesprochen.'],
      ['solvang', 'Sie haben es dabei. Ich spüre es in den Zähnen. Darf ich?'],
      ['narr', 'Sie bricht das Siegel. Im Behälter liegt ein Splitter, schwarz wie ein Loch in der Luft. Er ist warm. Er richtet sich langsam auf wie eine Kompassnadel.'],
      ['solvang', 'Alle Ith-Artefakte tun das. Alle zeigen zur Ewigkeit. Zwei Millionen Jahre lang dachten wir – nun ja, wir dachten, sie seien Grabbeigaben.'],
      ['solvang', 'Aber der hier hat einen Zähler. Sehen Sie das Pulsieren? Es wird schneller. Man zählt nicht auf ein Grab herunter.'],
      ['vesta', 'Captain, das Signal des Splitters ist im ganzen System zu empfangen. Wir sollten einen Ort finden, an dem niemand zuhört.'],
      ['solvang', 'Ich kenne einen. Er steht auf keiner Karte. Kairos.']], fx: { cr: 3000, codex: 'ith', rep: { meridian: 3 } } },
  ] },
  { act: 1, title: 'Refugium', brief: 'Ein Asteroid, den die Gilde vergessen hat. Fast alle haben ihn vergessen.', steps: [
    { t: 'go', sys: 'kairos', poi: 'kairos_base', txt: 'Fliege zum Refugium im Kairos-System' },
    { t: 'battle', txt: 'Vertreibe die Besetzer von Kairos', b: { name: 'Anflug auf Kairos', enemies: [['falk', 0, 'korsaren', 'Krails Letztes Wort'], ['sperling', 0, 'korsaren']], map: 'asteroid', obj: { type: 'destroy' } } },
    { t: 'talk', lines: [
      ['krail', 'Halt, halt, halt! Ich ergebe mich. Dorian Krail. Meine Freunde sagen … eigentlich sagt keiner mehr was. Das waren meine Freunde.'],
      ['krail', 'Ich verstecke mich hier vor den Aschefalken. Ihr wart lauter, als ich es bin. Wenn ihr ein Loch braucht, das keiner kennt: Das hier ist eins. Mit Luft. Meistens.'],
      ['choice', 'Krails Schiff treibt vor deinen Rohren.', [['„Du fliegst ab jetzt für mich.“', { r: ['krail', 'Für dich, mit dir, neben dir. Hauptsache, nicht vor dir. Habe ja gesehen, wie du schießt.'], xp: 20 }], ['„Warum sollte ich dir trauen?“', { r: ['krail', 'Solltest du nicht. Aber ich weiß, wo die Falken schlafen, und ich koche besser als deine Maschine.'], mats: { schaltkreis: 2 } }]]],
      ['solvang', 'Die Kuppel ist intakt. Hydraulik, Kran, ein alter Reaktor. Captain, das ist kein Versteck. Das ist ein Anfang.'],
      ['vesta', 'Ich habe das Refugium in die Bordsysteme aufgenommen. Sie können es ab sofort verwalten. Wir brauchen Energie, Wohnraum und ein Labor.']], fx: { base: true, crew: 'krail', ship: 'falk', mats: { schrott: 14, schaltkreis: 4 }, cr: 14000, codex: 'kairos' } },
    { t: 'build', list: ['reaktor', 'habitat', 'labor'], txt: 'Errichte im Refugium Fusionsreaktor, Habitatring und Forschungslabor' },
    { t: 'talk', lines: [['solvang', 'Es lebt! Das Labor, meine ich. Hoffentlich nur das Labor.'], ['solvang', 'Der Splitter reagiert auf Chronit. Ich brauche reines Chronit, keinen Straßenstaub. Das gibt es nur an einem Ort – und nur von einer Person.'], ['krail', 'Die Baronin. Na großartig. Zieht euch was Ordentliches an.']], fx: { rp: 20, cr: 4000 } },
  ] },
  { act: 2, actName: 'Der Preis des Staubs', title: 'Audienz', brief: 'Wer im Palast Arrak um Staub bittet, bringt besser etwas mit, das seltener ist.', steps: [
    { t: 'go', sys: 'tharsis', poi: 'tharsis_st', txt: 'Reise nach Tharsis und ersuche um eine Audienz' },
    { t: 'talk', lines: [
      ['narr', 'Der Thronsaal ist leer bis auf ein Becken. Es ist trocken. Alle Höflinge stehen so, dass sie es nicht ansehen müssen.'],
      ['baronin', 'Ihr riecht nach Thule. Setzt Euch nicht. Niemand sitzt vor dem Becken.'],
      ['baronin', 'Jeder, der hier steht, will meinen Staub. Die Gilde, um zu sehen. Das Konkordat, um zu herrschen. Und Ihr?'],
      ['choice', 'Die Baronin wartet.', [['„Um zu verstehen, was in Thule geschah.“', { r: ['baronin', 'Verstehen. Der teuerste Wunsch von allen.'], rep: { tharsis: 4 } }], ['„Um zu bezahlen, was Ihr verlangt.“', { r: ['baronin', 'Wie erfrischend. Ein Kaufmann, der weiß, dass er einer ist.'], cr: 1000 }], ['„Um Euch zu warnen.“', { r: ['baronin', 'Mich warnt seit vierzig Jahren der Wind. Aber sprecht weiter. Später.'], rep: { tharsis: 2 }, xp: 15 }]]],
      ['baronin', 'Füllt das Becken. Sechzehn Tonnen Wasser. Kein Geld, keine Versprechen. Wasser lügt nicht.']], fx: { codex: 'tharsis' } },
    { t: 'have', good: 'wasser', n: 16, sys: 'tharsis', poi: 'tharsis_st', txt: 'Bringe 16 t Wasser in den Palast Arrak' },
    { t: 'talk', lines: [['baronin', 'Hört Ihr das? Meine Enkelin hat dieses Geräusch noch nie gehört.'], ['baronin', 'Ihr sollt Euren Staub haben. Doch meine Ernter im Ockermeer verschwinden. Die Überlebenden sagen, etwas aus Glas sei aus dem Sturm gekommen. Seht nach. Kommt wieder, wenn Ihr könnt.']], fx: { cr: 6000, rep: { tharsis: 10 }, xp: 30 } },
  ] },
  { act: 2, title: 'Elf Minuten', brief: 'So lange dauert eine Ernteschicht im Ockermeer. Seit Kurzem dauert sie kürzer.', steps: [
    { t: 'go', sys: 'ocker', poi: 'ocker_1', txt: 'Begleite die Ernter im Ockermeer (Orbit von Ockermeer)' },
    { t: 'battle', txt: 'Beschütze den Erntekreuzer', b: { name: 'Sturm über dem Ockermeer', music: 'battle', allies: [['sandlaeufer', 2, 'tharsis', 'Geduld der Dünen', 'vip']], enemies: [['korsar', 0, 'korsaren'], ['sperling', 1, 'korsaren']], waves: [{ round: 4, txt: 'Der Sturm reißt auf. Etwas aus schwarzem Glas fällt heraus.', enemies: [['splitter', 0, 'ith'], ['splitter', 0, 'ith']], ith: true }], map: 'gas' } },
    { t: 'talk', music: 'ith', lines: [
      ['vesta', 'Captain. Diese Schiffe haben keine Kennung, keine Besatzung und kein Baujahr. Mein Sensor meldet für die Hülle ein Alter von … neun Tagen.'],
      ['krail', 'Zwei Millionen Jahre alt, sagen die Bücher. Tot, sagen die Bücher. Ich hasse Bücher.'],
      ['echo', '…w̷i̷r̷…  …wohnen hier…  …wer…  …seid…  …ihr…'],
      ['vesta', 'Das kam über den Splitter im Labor. Nicht über Funk.'],
      ['baronin', 'Ihr habt meine Leute nach Hause gebracht. Tharsis vergisst vieles, aber das nicht. Hier ist Eure Lizenz. Und Euer Staub.']], fx: { cargo: { chronit: 4 }, cr: 14000, rep: { tharsis: 12, korsaren: -4 }, mats: { ith: 3, kristall: 4 }, xp: 70, codex: 'erstkontakt', flag: 'ithwach' } },
  ] },
  { act: 2, title: 'Drei Siegel', brief: 'Solvang legt Splitter, Staub und Sternkarte übereinander. Drei Punkte bleiben übrig.', steps: [
    { t: 'tech', id: 'xeno', txt: 'Erforsche Xenoarchäologie im Refugium' },
    { t: 'talk', lines: [['solvang', 'Schauen Sie. Das Chronit ordnet sich um den Splitter wie Eisenspäne. Drei Knoten: Vesper, Kenotaph, Styx. Was immer dort steht, ist älter als unsere Sonne und noch in Betrieb.'], ['solvang', 'Scannen Sie die Systeme gründlich, fliegen Sie hin, fassen Sie nichts an. Gut, fassen Sie alles an, aber sagen Sie mir vorher Bescheid.']], fx: { flag: 'siegel' } },
    { t: 'visit', txt: 'Untersuche die drei Ith-Strukturen', pois: {
      vesper_r: { sys: 'vesper', lines: [['narr', 'Ein Kreis aus schwarzen Klingen dreht sich im Licht des Pulsars. Bei jedem Umlauf spielt er dieselben fünf Töne.'], ['solvang', 'Fünf Töne. D, A, B, F, E. Die Leute hier draußen summen das, seit es Leute gibt. Wir haben es nie komponiert. Wir haben es gehört.']], fx: { mats: { ith: 2 }, rp: 15, codex: 'siegel' } },
      keno_r: { sys: 'kenotaph', battle: { name: 'Kenotaph', enemies: [['splitter', 1, 'ith'], ['splitter', 1, 'ith'], ['chorist', 0, 'ith']], map: 'riss', music: 'ith' }, lines: [['narr', 'Der Planet ist beschrieben. Ein einziges Zeichen, vier Milliarden Mal, jedes ein wenig anders.'], ['solvang', 'Es sind Namen. Es ist kein Friedhof, Captain. Friedhöfe haben Daten. Das ist … eine Anwesenheitsliste.']], fx: { mats: { ith: 3 }, rp: 20 } },
      styx_r: { sys: 'styx', lines: [['narr', 'Als du dich näherst, empfängt VESTA einen Notruf. Es ist deine Stimme. Du hast ihn nicht gesendet. Noch nicht.'], ['vesta', 'Zeitstempel der Aufzeichnung: in vierzehn Tagen. Der Text lautet: „Nicht zumachen.“ Ich habe ihn gelöscht. Dann war er wieder da.']], fx: { mats: { ith: 2, kristall: 3 }, rp: 20 } } } },
    { t: 'talk', lines: [['solvang', 'Drei Siegel, ein Muster. Captain, das sind keine Gräber und keine Tempel. Das sind Riegel.'], ['krail', 'Riegel wofür?'], ['solvang', 'Die bessere Frage ist: von welcher Seite.']], fx: { cr: 12000, xp: 90 } },
  ] },
  { act: 2, title: 'Krails Schuld', brief: 'Die Aschefalken haben ein langes Gedächtnis und kurze Zündschnüre.', steps: [
    { t: 'talk', lines: [['krail', 'Captain. Hast du einen Moment? Es geht um Geld. Und ein bisschen um Mord.'], ['krail', 'Ich habe den Falken eine Fracht unterschlagen. Ith-Zeug. Die Käufer waren vom Konkordat, hohe Tiere. Einer hatte leuchtende Augen. Da bin ich gerannt.'], ['krail', 'Die Falken wollen mich in Nadir sehen. Wenn ich nicht komme, kommen sie her.']] },
    { t: 'go', sys: 'nadir', poi: 'nadir_st', txt: 'Begleite Krail zum Freihafen Nadir' },
    { t: 'talk', lines: [['pirat', 'Da ist er ja, der Dieb. Und er hat sich einen Captain gekauft. Zwanzigtausend, oder wir ziehen es ihm in Streifen ab.'], ['choice', 'Der Hafenmeister der Aschefalken wartet.', [['20.000 Cr bezahlen', { need: 20000, cr: -20000, r: ['pirat', 'Zahlt. Einfach so. Weißt du, Captain, solche wie dich gibt es hier draußen nicht viele. Du hast jetzt Freunde, ob du willst oder nicht.'], rep: { korsaren: 25 }, flag: 'falken', skip: 1 }], ['„Holt ihn euch.“', { r: ['krail', 'Das war sehr heldenhaft und sehr dumm. Schilde hoch!'] }]]]] },
    { t: 'battle', txt: 'Kämpfe für Krail', b: { name: 'Knochenfeld von Nadir', enemies: [['korsar', 1, 'korsaren', 'Hafenmeister'], ['falk', 1, 'korsaren'], ['sperling', 1, 'korsaren']], map: 'debris' }, fx: { rep: { korsaren: 12 } } },
    { t: 'talk', lines: [['krail', 'Sie respektieren so was, weißt du? Morgen trinken sie auf dich.'], ['krail', 'Die Fracht. Ich habe das Manifest behalten. Der Käufer war Admiral Hohenfels. Vargas Admiral.'], ['varga', '… Ich habe mitgehört. Verzeihung. Ich hatte gehofft, dass ich mich irre.']], fx: { cr: 10000, xp: 90, codex: 'falken' } },
  ] },
  { act: 3, actName: 'Die Stimme unter der Zeit', title: 'Der Lotse', brief: 'Die Gilde wusste es. Die Gilde weiß es immer.', steps: [
    { t: 'tech', id: 'sprachmatrix', txt: 'Erforsche die Ith-Sprachmatrix im Refugium' },
    { t: 'talk', music: 'ith', lines: [['echo', 'Ihr habt gelernt zu hören. Das ist höflich.'], ['echo', 'Wir gingen hinein, um zu warten. Neun Tage. Dann wollten wir nach Hause. Nun stehen Lampen in unseren Fenstern.'], ['solvang', 'Neun Tage. Am Ereignishorizont steht die Zeit beinahe still. Für sie sind neun Tage vergangen. Für uns zwei Millionen Jahre. Captain … sie sind nicht ausgestorben. Sie sind auf dem Heimweg.'], ['vesta', 'Eingehende Einladung. Absender: Lotsengilde, Omphalos. Aufgegeben vor elf Jahren, adressiert an dieses Schiff.']], fx: { codex: 'neuntage' } },
    { t: 'go', sys: 'omphalos', poi: 'omphalos_st', txt: 'Folge der Einladung der Lotsengilde nach Omphalos' },
    { t: 'talk', lines: [
      ['narr', 'Der Raum hat kein Licht. Etwas Großes treibt in einem Tank aus goldenem Dunst.'],
      ['omun', 'Du kommst pünktlich. Du kommst immer pünktlich. Ich bin Omun. Ich war einmal so klein wie du.'],
      ['omun', 'Du fragst, was Chronit ist. Es ist Zeit. Geronnen, gemahlen. Die Ith haben ihre Tür damit versiegelt, von außen, von uns weg oder zu uns hin, das weiß nicht einmal ich.'],
      ['omun', 'Und seit vierhundert Jahren graben wir das Schloss aus und verbrennen es, um schneller von Stern zu Stern zu kommen.'],
      ['choice', 'Der Tank glüht.', [['„Ihr habt es gewusst.“', { r: ['omun', 'Ja. Jeder Lotse stirbt an diesem Wissen. Wir nennen es Ruhestand.'], rep: { gilde: 4 } }], ['„Dann hören wir auf zu graben.“', { r: ['omun', 'Dann verhungern vierzig Milliarden in fünfundzwanzig dunklen Systemen. Such dir ein Ende aus.'], xp: 30 }], ['„Wie viel Zeit bleibt?“', { r: ['omun', 'Zeit. Du bist lustig. Wenig.'], rep: { gilde: 6 } }]]],
      ['omun', 'Sie schicken Flüstern voraus. In Köpfe, die viel Staub geatmet haben. Einer davon trägt eine Admiralsmütze. Eile, Kleines. Aurelia brennt am siebzehnten.']], fx: { cr: 15000, rep: { gilde: 12 }, xp: 100, codex: 'chronit' } },
  ] },
  { act: 3, title: 'Geflüster', brief: 'Admiral Hohenfels hat seit drei Wochen nicht geschlafen. Er sagt, er brauche es nicht mehr.', steps: [
    { t: 'go', sys: 'castellan', poi: 'castellan_st', txt: 'Triff Varga auf der Bastion Castellan' },
    { t: 'talk', lines: [['varga', 'Er hat die Dritte Flotte von Aurelia abgezogen. Die ganze Flotte. Die Hauptwelt liegt offen da wie eine Hand.'], ['hohenfels', 'Inspektorin. Sie bringen den Gast. Er trägt ein Stück von uns im Labor. Wir vermissen es.'], ['varga', 'Heinrich. Sie haben „wir“ gesagt.'], ['hohenfels', 'Ja. Es ist sehr viel weniger einsam.']] },
    { t: 'battle', txt: 'Durchbrich Hohenfels’ Garde', b: { name: 'Über der Bastion', allies: [['hellebarde', 2, 'konkordat', 'Vargas Gewissen']], enemies: [['phalanx', 1, 'konkordat', 'Admiral Hohenfels', 'boss'], ['hellebarde', 1, 'konkordat'], ['hellebarde', 1, 'konkordat']], map: 'open', obj: { type: 'boss' } }, norep: true },
    { t: 'talk', music: 'ith', lines: [['hohenfels', 'Es … es ist so still jetzt. Ilse? Haben sie … ist Aurelia …'], ['varga', 'Ich bin hier, Heinrich.'], ['narr', 'Das Leuchten in seinen Augen verlischt. Darunter sind sie blau. Er wirkt überrascht.'], ['varga', 'Die Flotte braucht einen Tag, um zu wenden. Wir haben Stunden. Captain, ich habe kein Recht, das zu verlangen.'], ['krail', 'Aber sie tut’s trotzdem. Ich mag sie.']], fx: { cr: 25000, rep: { konkordat: 15 }, xp: 140, mats: { ith: 3, schaltkreis: 5, kristall: 5 }, codex: 'gefluester' } },
  ] },
  { act: 3, title: 'Die Kathedrale', brief: 'Bei Nacht leuchten die Städte Aurelias so hell, dass man die Ewigkeit nicht sieht. Heute sind sie dunkel.', steps: [
    { t: 'go', sys: 'aurelia', poi: 'aurelia_1', txt: 'Verteidige Aurelia (Orbit der Hauptwelt)' },
    { t: 'talk', music: 'ith', lines: [['narr', 'Es hängt über der Nachtseite wie ein Kronleuchter in einem Haus, in dem niemand mehr wohnt.'], ['vesta', 'Ith-Trägerwesen. Klassifizierung: keine. Ich habe es vorläufig „Kathedrale“ genannt. Ich hoffe, das ist in Ordnung.'], ['echo', 'Dies war ein Garten. Wo sind unsere Bäume?']] },
    { t: 'battle', txt: 'Vernichte die Ith-Kathedrale', b: { name: 'Nachtseite von Aurelia', allies: [['hellebarde', 3, 'konkordat', 'Vargas Gewissen'], ['phalanx', 2, 'konkordat', 'Standhaft']], enemies: [['kathedrale', 2, 'ith', 'Die Kathedrale', 'boss'], ['splitter', 2, 'ith'], ['splitter', 2, 'ith'], ['chorist', 1, 'ith']], map: 'debris', obj: { type: 'boss' }, music: 'battle' } },
    { t: 'talk', lines: [['narr', 'Sie zerbricht ohne ein Geräusch. In Aurelia gehen die Lichter wieder an, Straße für Straße, als würde jemand vorsichtig Kerzen anzünden.'], ['varga', 'Das Konkordat steht in Ihrer Schuld. Ich werde dafür sorgen, dass es das nicht vergisst. Schriftlich.'], ['solvang', 'Das war ein einziges Schiff, Captain. Eine … Vorhut. Eine Familie, die zuerst nachsehen wollte. Wenn die Tür aufgeht, kommen vier Milliarden.'], ['solvang', 'Ich weiß, wie wir hinkommen. Aber nicht in einem Schiff von Menschen.']], fx: { cr: 60000, rep: { konkordat: 20, meridian: 6 }, xp: 220, mats: { ith: 6 }, codex: 'kathedrale' } },
  ] },
  { act: 4, actName: 'Ereignishorizont', title: 'Die Äonenklinge', brief: 'Aus dem Skelett eines Ith und dem Cockpit eines Menschen entsteht etwas, das den Weg kennt.', steps: [
    { t: 'tech', id: 'klinge', txt: 'Erforsche den Hybridrumpf im Refugium' },
    { t: 'mats', mats: { ith: 6, kristall: 6, schaltkreis: 6 }, sys: 'kairos', poi: 'kairos_base', txt: 'Sammle Material für die Äonenklinge und bringe es ins Refugium' },
    { t: 'talk', music: 'ith', lines: [['solvang', 'Es wächst. Wir haben den Rahmen gebaut, und den Rest … den hat es sich gemerkt.'], ['vesta', 'Captain, Kontakte. Viele. Sie fliegen das Refugium an. Sie haben das neue Schiff gehört.'], ['krail', 'Alle in die Schiffe! Das ist MEIN Versteck, ihr gläsernen Bastarde!']] },
    { t: 'battle', txt: 'Verteidige das Refugium Kairos', b: { name: 'Kairos brennt', baseDef: true, enemies: [['chorist', 1, 'ith'], ['splitter', 2, 'ith'], ['splitter', 2, 'ith'], ['splitter', 1, 'ith']], waves: [{ round: 5, txt: 'Ein Wächter tritt aus dem Nichts.', enemies: [['waechter', 0, 'ith']], ith: true }], map: 'asteroid' } },
    { t: 'talk', lines: [['narr', 'Als der letzte Splitter verglüht, öffnet sich in der Werft ein Auge aus Licht. Die Äonenklinge ist wach.'], ['vesta', 'Ich bin … ich bin jetzt auch dort drüben. Das ist ungewohnt. Es riecht nach Regen. Ich habe noch nie etwas gerochen.']], fx: { ship: 'aeonenklinge', cr: 40000, xp: 200, codex: 'klinge' } },
  ] },
  { act: 4, title: 'Am Rand der Ewigkeit', brief: 'Neun Tage. Zwei Millionen Jahre. Eine Tür.', steps: [
    { t: 'go', sys: 'saum', poi: 'saum_r', txt: 'Erreiche das Schloss im System „Der Saum“' },
    { t: 'talk', music: 'ith', lines: [['narr', 'Das Schloss ist so groß wie ein Mond und besteht aus Staub, der stillhält. Ein Viertel davon fehlt. Wir haben es verbrannt.'], ['omun', 'Hier endet, was ich sehen kann. Danach ist es dunkel. Ich beneide dich darum.'], ['varga', 'Die Dritte Flotte ist hier. Freiwillig. Alle.'], ['baronin', 'Tharsis auch. Wir haben den Staub verkauft. Wir helfen, die Rechnung zu bezahlen.'], ['krail', 'Ich habe ein paar Falken mitgebracht. Zählt bitte trotzdem hinterher das Besteck.']], fx: { flag: 'horizont', codex: 'schloss' } },
    { t: 'go', sys: 'ewigkeit', poi: 'ewig_h', txt: 'Fliege zum Ereignishorizont der Ewigkeit' },
    { t: 'battle', txt: 'Halte die Schwelle', b: { name: 'Ereignishorizont', final: true, enemies: [['kathedrale', 3, 'ith', 'Erste Stimme', 'boss'], ['waechter', 1, 'ith'], ['chorist', 2, 'ith'], ['chorist', 2, 'ith']], waves: [{ round: 5, txt: 'Aus dem Horizont lösen sich weitere Schatten.', enemies: [['splitter', 2, 'ith'], ['splitter', 2, 'ith']], ith: true }], map: 'riss', obj: { type: 'boss' } } },
    { t: 'talk', music: 'ith', lines: [
      ['echo', 'Genug. Wir sind so müde. Ihr auch.'],
      ['echo', 'Wir gingen hinein, weil etwas kam. Wir nannten es die Stille. Wir wollten warten, bis sie vorüberzieht. Neun Tage, dachten wir, seien genug.'],
      ['echo', 'Ihr habt unser Haus gefunden, als es leer war. Vielleicht hätten wir dasselbe getan. Die Hand liegt auf der Tür, kleines schnelles Ding. Es ist deine.'],
      ['choice', 'Die Tür zur Ewigkeit.', [
        ['Die Tür versiegeln', { flag: 'ende_siegel', r: ['narr', 'Du gibst den Staub zurück, jede Tonne, die Tharsis noch hat. Das Schloss schließt sich. Auf der anderen Seite singt jemand fünf Töne, sehr leise, sehr lange. Dann nicht mehr. Der Saum wird langsamer werden, dunkler, stiller. Aber es wird ihn geben.'], rep: { konkordat: 20, gilde: -20 } }],
        ['Das Haus teilen', { flag: 'ende_teilen', r: ['narr', 'Du öffnest. Sie kommen nicht wie ein Heer. Sie kommen wie Leute, die nachts nach Hause kommen und die Schuhe ausziehen. Es wird Jahre dauern. Es wird Tote geben und Verträge und Kinder, die beide Sprachen sprechen. Auf Aurelia pflanzt jemand einen Baum, den seit zwei Millionen Jahren niemand gesehen hat.'], rep: { ith: 60, freibund: 15, tharsis: 10 } }],
        ['Die Hand auf der Tür lassen', { flag: 'ende_macht', r: ['narr', 'Du öffnest nicht, und du schließt nicht. Du bleibst. Die Tür gehorcht dir, und mit ihr der Staub, die Sprünge und die Zeit. Die Baronin kniet als Erste. In Kairos summt Krail ein Lied aus fünf Tönen und weiß nicht, woher. Deine Augen leuchten ein wenig. Es steht dir.'], cr: 500000, rep: { tharsis: 30, konkordat: -20, korsaren: 20 } }]]],
      ['vesta', 'Captain. Nur damit es im Logbuch steht: Was immer die Stille ist – sie ist nie vorübergezogen. Ich habe sie gerade auf dem Schirm. Sehr weit weg. Sie bewegt sich.'],
      ['vesta', 'Aber das hat Zeit. Wohin fliegen wir?']], fx: { cr: 100000, xp: 500, codex: 'stille', end: true } },
  ] },
];

/* ---------- Ereignisse ---------- */
/* fx: cr, xp, mats, cargo, rep, hull (Prozent), fuel, rp, codex, crew, battle, hours */
const EVENTS = [
  { id: 'wrack1', k: 'wrack', n: 'Treibendes Wrack', txt: 'Ein Frachter der Meridian-Linie, aufgerissen wie eine Konserve. Die Notbeleuchtung brennt noch. Das ist ungewöhnlich, denn dem Bordbuch zufolge treibt er seit vierzig Jahren.', ch: [
    ['Frachtraum durchsuchen', [[6, 'Zwischen gefrorenen Orangen findet ihr brauchbare Teile.', { mats: { schrott: 4, schaltkreis: 1 }, cr: 400 }], [3, 'Volltreffer: versiegelte Kisten.', { cargo: { elektronik: 3 }, mats: { schrott: 2 } }], [2, 'Die Ladung war eine Falle. Eine sehr geduldige.', { hull: -14, mats: { schrott: 2 } }]]],
    ['Bordcomputer auslesen', [[5, 'Der letzte Eintrag lautet: „Sie sind schon da.“ Der Rest ist verkäuflich.', { cr: 1100, xp: 8, rp: 4 }], [3, 'VESTA isoliert ein seltsames Muster. Solvang wird sich freuen.', { rp: 12 }]]],
    ['In Ruhe lassen', [[1, 'Ihr löscht die Positionslichter des Wracks. Irgendjemand sollte es tun.', { xp: 5 }]]]] },
  { id: 'wrack2', k: 'wrack', n: 'Stilles Schlachtfeld', txt: 'Sieben Schiffe, drei Flaggen, keine Überlebenden. Jemand hat hier gewonnen, aber er ist nicht geblieben, um es zu genießen.', ch: [
    ['Waffen bergen', [[5, 'Fokuskristalle, noch warm.', { mats: { kristall: 3, schrott: 3 } }], [3, 'Andere hatten dieselbe Idee.', { battle: 'pirat' }]]],
    ['Rettungskapseln prüfen', [[4, 'Alle leer, bis auf eine. Darin: ein Mensch mit Fluglizenz und einer sehr langen Geschichte.', { crew: 1, xp: 15 }], [4, 'Leer. Alle.', { xp: 6 }]]],
    ['Schrott aufladen und weg', [[1, 'Zwanzig Minuten, vier Tonnen, keine Fragen.', { mats: { schrott: 7 } }]]]] },
  { id: 'notruf1', k: 'signal', n: 'Notruf', txt: '„… an alle, Triebwerk ausgefallen, Kinder an Bord, bitte …“ Die Stimme zittert genau an den richtigen Stellen.', ch: [
    ['Hinfliegen', [[5, 'Es sind tatsächlich Kinder an Bord. Sie schenken euch eine Zeichnung eures Schiffes. Es hat darauf ein Gesicht.', { rep: { freibund: 5 }, xp: 18, cr: 300 }], [4, 'Keine Kinder. Nur Falken.', { battle: 'pirat' }]]],
    ['Treibstoff abwerfen (3 t) und weiterfliegen', [[1, 'Ein erleichtertes „Danke“. Dann noch eins. Dann eine Überweisung.', { fuel: -3, rep: { freibund: 4, meridian: 2 }, cr: 700, xp: 10 }]]],
    ['Ignorieren', [[1, 'VESTA stellt den Kanal ab. Sie sagt nichts dazu. Das ist das Schlimme.', {}]]]] },
  { id: 'haendler', k: 'signal', n: 'Fahrender Händler', txt: 'Ein Dromedar mit bemaltem Bug. Der Kapitän trägt einen Hut im Raumanzug. „Ich habe genau das, was ihr nicht wusstet, dass ihr es braucht.“', ch: [
    ['Kristalle kaufen (1.200 Cr)', [[1, '„Nicht direkt hineinsehen.“', { cr: -1200, mats: { kristall: 3 } }]], { cr: 1200 }],
    ['Schaltkreise kaufen (1.000 Cr)', [[1, '„Fast alle aus demselben Jahrhundert!“', { cr: -1000, mats: { schaltkreis: 3 } }]], { cr: 1000 }],
    ['Das Ding unter der Decke (6.000 Cr)', [[3, 'Es ist warm. Es dreht sich Richtung Ewigkeit.', { cr: -6000, mats: { ith: 3 } }], [2, 'Es ist eine sehr überzeugende Lampe.', { cr: -6000, xp: 10 }]], { cr: 6000 }],
    ['Nur Neuigkeiten austauschen', [[1, 'Ihr redet eine Stunde über Preise und ein Leben über alles andere.', { xp: 8, news: 1 }]]]] },
  { id: 'anom1', k: 'anomalie', n: 'Zeitschatten', txt: 'Vor euch fliegt euer eigenes Schiff. Dieselben Kratzer, derselbe Name. Es fliegt sechs Sekunden vor euch her und macht, was ihr gleich machen werdet.', ch: [
    ['Genau hinsehen', [[4, 'Es weicht aus, wo nichts ist. Ihr weicht auch aus. Hinter euch detoniert eine uralte Mine.', { xp: 25, rp: 14 }], [2, 'Es dreht sich zu euch um. Das hättet ihr nicht getan.', { hull: -10, rp: 20, xp: 20 }]]],
    ['Messsonden aussetzen', [[1, 'Die Daten ergeben keinen Sinn. Solvang bezeichnet das als „vielversprechend“.', { rp: 12 }]]],
    ['Kurs ändern', [[1, 'Das andere Schiff fliegt weiter geradeaus. Es winkt mit den Positionslichtern.', { xp: 6 }]]]] },
  { id: 'anom2', k: 'anomalie', n: 'Chronit-Nebel', txt: 'Goldener Dunst, dicht genug, um Funken zu schlagen. In ihm altern Schrauben und werden wieder neu. Eine Tonne davon ist ein Vermögen wert.', ch: [
    ['Hindurchfliegen und sammeln', [[5, 'Eure Tanks glühen. Eure Fingernägel sind einen Zentimeter gewachsen.', { cargo: { chronit: 2 }, hours: 30 }], [3, 'Die Hülle altert schneller als der Gewinn.', { cargo: { chronit: 1 }, hull: -22 }]]],
    ['Einen Atemzug nehmen', [[3, 'Einen Augenblick lang siehst du alle Sprunglinien als Fäden. Du weißt jetzt Dinge.', { xp: 40, rp: 10 }], [2, 'Jemand sagt deinen Namen. Die Stimme ist deine. Sie klingt alt.', { hours: 48, xp: 20 }]]],
    ['Position an das Haus Tharsis melden', [[1, 'Der Dank ist förmlich und wird in Münzen ausgezahlt.', { cr: 2500, rep: { tharsis: 6 } }]]]] },
  { id: 'anom3', k: 'anomalie', n: 'Singende Leere', txt: 'Alle Empfänger spielen dasselbe: fünf Töne, sehr langsam. Krail behauptet, seine Großmutter habe ihm das vorgesungen.', ch: [
    ['Zurücksingen', [[3, 'Pause. Dann antwortet etwas mit einem sechsten Ton. Im Frachtraum liegt danach ein Splitter.', { mats: { ith: 2 }, xp: 20 }], [2, 'Stille. Eine sehr aufmerksame Stille.', { battle: 'ith' }]]],
    ['Aufzeichnen', [[1, 'Die Aufnahme ist leer. Die Länge stimmt.', { rp: 10, xp: 6 }]]]] },
  { id: 'ruine1', k: 'ruine', n: 'Gläserner Garten', txt: 'Auf einem Splitterbrocken wachsen Formen aus schwarzem Glas. Sie stehen in Reihen, wie gepflanzt. Eine ist kürzlich beschnitten worden.', ch: [
    ['Einen Zweig abbrechen', [[4, 'Er bricht mit einem Laut wie ein Seufzer.', { mats: { ith: 3 } }], [3, 'Der Gärtner ist noch da.', { battle: 'ith' }]]],
    ['Nur vermessen', [[1, 'Der Abstand der Reihen entspricht exakt einer Umlaufzeit. Welcher, wissen wir nicht.', { rp: 18, xp: 15 }]]],
    ['Einen Samen dalassen', [[1, 'Du legst einen Apfelkern dazu. Es kommt dir richtig vor.', { xp: 20, rep: { ith: 5 }, rp: 6 }]]]] },
  { id: 'ruine2', k: 'ruine', n: 'Die offene Kammer', txt: 'Eine Kammer, zu groß für Menschen. In der Mitte ein Tisch. Auf dem Tisch ein Gefäß. Das Gefäß dampft.', ch: [
    ['Das Gefäß mitnehmen', [[3, 'Meridian zahlt ein Vermögen für Geschirr.', { cargo: { artefakt: 2 } }], [2, 'Es war noch nicht ausgetrunken.', { battle: 'ith', cargo: { artefakt: 1 } }]]],
    ['Den Raum aufzeichnen', [[1, 'Sieben Sitze. Einer ist zurückgeschoben, als wäre eben jemand aufgestanden.', { rp: 20, xp: 15 }]]],
    ['Den Tisch abräumen und gehen', [[1, 'Ihr wascht das Gefäß und stellt es umgedreht hin. Krail sieht euch lange an.', { xp: 25, rep: { ith: 6 } }]]]] },
  { id: 'pilger', k: 'signal', n: 'Pilgerschiff', txt: '„Wir fliegen zur Ewigkeit“, sagt die Frau am Steuer. „Hundertzwölf Seelen. Wir brauchen nur noch ein wenig Wasser. Nicht viel. Für den Rückweg brauchen wir keins.“', ch: [
    ['4 t Wasser geben', [[1, 'Sie segnen euer Schiff mit einem Tropfen davon.', { cargo: { wasser: -4 }, xp: 25, rep: { gilde: 5 } }]], { cargo: ['wasser', 4] }],
    ['Sie zur Umkehr überreden', [[3, 'Achtzig kehren um. Zweiunddreißig nicht. Sie winken.', { xp: 30, rep: { freibund: 5 } }], [3, '„Du warst doch auch schon dort“, sagt sie sanft und legt auf.', { xp: 15 }]]],
    ['Weiterfliegen', [[1, 'Ihre Lichter werden röter und langsamer.', {}]]]] },
  { id: 'gluecksspiel', k: 'signal', n: 'Treibendes Kasino', txt: 'Der „Goldene Fehler“ hat keine Lizenz, keinen Heimathafen und einen ausgezeichneten Pianisten.', ch: [
    ['1.000 Cr setzen', [[9, 'Die Kugel mag euch.', { cr: 1100 }], [11, 'Die Kugel mag jemand anderen.', { cr: -1000 }]], { cr: 1000 }],
    ['5.000 Cr setzen', [[9, 'Stille am Tisch. Dann Applaus. Dann der unauffällige Rat, jetzt zu gehen.', { cr: 5500 }], [11, '„Kopf hoch“, sagt der Pianist. „Das Haus verliert auch. Nur nie hier.“', { cr: -5000 }]], { cr: 5000 }],
    ['Dem Pianisten zuhören', [[1, 'Er spielt fünf Töne, dann hört er auf. „Weiter weiß ich nicht“, sagt er. „Keiner weiß weiter.“', { xp: 10, rp: 5 }]]]] },
  { id: 'kapsel', k: 'wrack', n: 'Kryokapsel', txt: 'Eine einzelne Kapsel, Baujahr 2688. Die Anzeige sagt: STABIL. Darunter hat jemand mit Filzstift geschrieben: „Bitte erst nach dem Krieg wecken.“', ch: [
    ['Aufwecken', [[4, '„Welcher Krieg?“, fragst du. „Na, der“, sagt der Pilot und nimmt den Kaffee.', { crew: 1, xp: 10 }], [2, 'Die Anzeige hat gelogen.', { xp: 8 }]]],
    ['An das Konkordat übergeben', [[1, 'Es gibt ein Formular dafür. Es gibt für alles ein Formular.', { cr: 1500, rep: { konkordat: 5 } }]]],
    ['Weitertreiben lassen', [[1, 'Der Krieg ist nicht vorbei. Er hat nur den Namen gewechselt.', { xp: 5 }]]]] },
  { id: 'asteroid', k: 'signal', n: 'Verlassene Mine', txt: 'Ein ausgehöhlter Brocken mit Freibund-Zeichen. Die Lichter brennen. Der Förderkorb steht unten. Niemand hat ihn gerufen.', ch: [
    ['Hinunterfahren', [[4, 'Eine Kristallkammer. Die Bergleute haben alles liegen lassen und sind gegangen. Zu Fuß, den Spuren nach. Nach unten.', { mats: { kristall: 4 }, xp: 10 }], [2, 'Der Korb kommt hoch, bevor ihr einsteigt. Er ist nicht leer.', { battle: 'ith' }], [2, 'Einsturz. Teuer, aber überlebt.', { hull: -16, mats: { schrott: 3 } }]]],
    ['Oberirdisch plündern', [[1, 'Werkzeug, Kabel, ein Kalender ohne Jahreszahl.', { mats: { schrott: 5, schaltkreis: 1 } }]]]] },
  { id: 'zoll', k: 'signal', n: 'Verirrte Patrouille', txt: 'Eine Hellebarde des Konkordats, Antrieb tot. Der Leutnant ist sehr jung und sehr förmlich. „Ich bin nicht befugt, um Hilfe zu bitten.“', ch: [
    ['Reparieren helfen (3 Schrottmetall)', [[1, '„Das wird in meinem Bericht nicht vorkommen“, sagt er. Es kommt vor, und zwar sehr freundlich.', { mats: { schrott: -3 }, rep: { konkordat: 10 }, xp: 15 }]], { mats: ['schrott', 3] }],
    ['Ausrauben', [[1, 'Er händigt alles aus und verlangt eine Quittung.', { cr: 2200, mats: { schaltkreis: 3 }, rep: { konkordat: -14, korsaren: 6 } }]]],
    ['Seine Position melden', [[1, 'Das ist genau das, was die Vorschrift vorsieht. Er wirkt enttäuscht.', { rep: { konkordat: 3 } }]]]] },
  { id: 'uhr', k: 'anomalie', n: 'Die Uhr', txt: 'Mitten im Nichts treibt eine Standuhr. Holz, Messing, Pendel. Sie geht. Im Vakuum. Sie geht neun Tage vor.', ch: [
    ['An Bord nehmen', [[1, 'Sie steht jetzt in der Messe. Nachts tickt sie rückwärts. Man gewöhnt sich daran.', { rp: 16, xp: 15 }]]],
    ['Aufziehen und weiterfliegen', [[1, 'Es war einen Versuch wert. Hinter euch schlägt sie dreizehn.', { xp: 20 }]]]] },
];

const CODEX = {
  thule: ['Thule', 'Forschungsstation des Instituts Tessera, zerstört am 3. März 2947. Keine Wärmesignatur, keine Trümmerbeschleunigung. Die Uhren in den Trümmern gehen elf Minuten nach oder neun Tage vor, je nachdem, auf welcher Seite des Decks sie hingen.'],
  ith: ['Die Ith', 'Eine Spezies, die den Saum vor rund zwei Millionen Jahren bewohnte. Hinterlassen hat sie Klingen, Splitter, Kreise. Keine Bilder, keine Knochen, keine Türen. Alles, was sie baute, ist warm und zeigt zur Ewigkeit. Der Name „Ith“ stammt von dem Geräusch, das entsteht, wenn zwei ihrer Artefakte sich berühren.'],
  kairos: ['Refugium Kairos', 'Baujahr unbekannt, Erbauer unbekannt, Kaffeemaschine funktionstüchtig. In der alten Kuppel fand Krail ein Schild: „Zutritt nur für Befugte.“ Es ist in keiner bekannten Sprache verfasst, aber jeder, der es liest, versteht es.'],
  tharsis: ['Haus Tharsis', 'Vor vierhundert Jahren verpfändete eine Bergarbeiterfamilie ihr letztes Schiff für eine wertlose Wüste. Heute sitzt niemand auf dem Thron, weil die Barone glauben, dass, wer sitzt, zu trinken verlangt.'],
  erstkontakt: ['Erstkontakt', '„Wer seid ihr?“ – die ersten Worte, die eine fremde Spezies je an die Menschheit richtete. Das Protokoll sah für diesen Fall vierhundert Seiten Antwort vor. Krail schoss.'],
  siegel: ['Die fünf Töne', 'D–A–B–F–E. Nachweisbar in Wiegenliedern von Brackwasser, in Werksirenen von Kestrel und in den Pulsen des Neutronensterns Vesper. Niemand hat sie je komponiert.'],
  neuntage: ['Neun Tage', 'Nahe am Ereignishorizont vergeht die Zeit so langsam, dass zwei Millionen Jahre draußen neun Tagen drinnen entsprechen. Die Ith sind nicht verschwunden. Sie haben nur kurz das Haus verlassen.'],
  chronit: ['Chronit', 'Geronnene Zeit. Fein gemahlen ermöglicht sie Lotsen, einige Sekunden vorauszusehen, gerade genug, um einen Sprung zu überleben. Es ist zugleich der Riegel an einer Tür. Vierhundert Jahre lang haben wir das Schloss geraucht.'],
  falken: ['Die Aschefalken', 'Entstanden aus den Mannschaften, die nach dem Zolltarif von 2911 nicht mehr heimkehren konnten. Ihr Ehrenkodex umfasst drei Regeln. Zwei davon betreffen das Kochen.'],
  gefluester: ['Geflüster', 'Wer lange genug Chronit atmet, hört die andere Seite der Tür. Die meisten halten es für Erinnerungen. Einige antworten.'],
  kathedrale: ['Kathedralen', 'Trägerwesen der Ith. Teils Schiff, teils Chor, teils Familie. In den Trümmern über Aurelia fand man Körbe. In den Körben war Erde.'],
  klinge: ['Die Äonenklinge', 'Das Skelett stammt aus der Kathedrale, das Cockpit aus einem Sperling. VESTA behauptet, das Schiff träume. Auf Nachfrage: „Von Bäumen, Captain.“'],
  schloss: ['Das Schloss', 'Ein Ring aus angehaltenem Staub um die letzte stabile Bahn. Es ist kein Gefängnis. Gefängnisse haben ihre Schlösser außen. Dieses hat auf beiden Seiten eines.'],
  stille: ['Die Stille', 'Wovor sind die Ith geflohen? Sie sprechen nicht gern darüber. Nur ein Satz ist überliefert: „Sie ist nicht böse. Sie räumt auf.“'],
};

const RUMORS = [
  'In Styx soll ein Funker eine Nachricht von sich selbst bekommen haben. Er hat sie nicht beantwortet, sagt er. Er sagt es sehr oft.',
  'Wasser nach Tharsis, Chronit nach Meridian, und dann nie wieder arbeiten. Hat bisher nur bei der Baronin geklappt.',
  'Wenn dein Kompass in der Kabine nach Norden zeigt, ist alles gut. Wenn er zur Ewigkeit zeigt: aussteigen.',
  'Die Lotsen essen nicht, wusstest du das? Einer hat mir mal gesagt, er habe schon gegessen. Morgen.',
  'Nimm nie einen Auftrag von jemandem, der nicht blinzelt.',
  'Heck, sag ich dir. Immer ins Heck. Hinten hat keiner Schilde, die was taugen, und ausweichen kann da auch keiner.',
  'Railgun und Asteroiden vertragen sich nicht. Zwischen dir und dem Ziel muss der Weg frei sein.',
  'Ionenkanonen zerreißen Schilde. Danach Blei. Das ist keine Taktik, das ist ein Rezept.',
  'Auf Kenotaph steht mein Name. Ich war noch nie auf Kenotaph.',
  'Das Konkordat durchsucht jeden. Meridian durchsucht keinen, die wissen es schon.',
  'Erz nach Kestrel, Maschinen nach Halden. Langweilig, aber ich habe noch alle Finger.',
  'Mein Schwager hat Glas gesehen, das fliegt. Seitdem schläft er bei Licht.',
  'Gasriesen sind Tankstellen ohne Kassierer. Nur einen Sammler brauchst du.',
  'Die Falken lassen dich in Ruhe, wenn du schwarze Ware hast und das richtige Gesicht machst.',
];
const VERSES = ['„Für sie sind neun Tage vergangen.“', '„Alles still. Alles schön.“ – letzte Meldung der Elegie-Expedition', '„Der Staub gehört dem, der ihn atmet.“ – Haus Tharsis', '„Wir haben es bereits gesehen.“ – Lotsengilde', '„Man zählt nicht auf ein Grab herunter.“ – Dr. N. Solvang', '„Was treibt, gehört uns.“ – Aschefalken'];
