# EventEternity

Weltraumsimulation für den Browser: Erkundung, Handel und Kampf, dazu eine Basis zum Ausbauen und eine Kampagne um die Ith, eine Spezies, die eigentlich seit zwei Millionen Jahren fort sein sollte.

## Starten

`index.html` doppelklicken. Kein Server, keine Installation, kein Internet nötig. Gebraucht wird ein aktueller Browser mit WebGL 2 und eingeschalteter Hardwarebeschleunigung. Läuft es zu langsam, hilft im Menü die Grafikstufe „Sparsam“.

Das Spiel gibt es auf Deutsch und Englisch, umzustellen unter „Einstellungen“ (Titelbild oder Menü). Beim ersten Start richtet es sich nach der Sprache des Browsers. Spielstände wandern beim Umstellen mit.

*Playable in English: Settings → Language.*

## Inhalt

- **Kampagne:** 12 Kapitel in 4 Akten, 3 Enden. Danach geht das Spiel frei weiter.
- **Freie Aufträge:** Lieferung, Beschaffung, Kopfgeld, Geleitschutz, Kartierung, Bergung, Passagiere, Schmuggel, Ith-Phänomene. Die Bretter wechseln alle vier Tage.
- **Welt:** 25 Systeme, 7 Fraktionen mit Ruf, Überfälle, Zoll.
- **Ereignisse:** 105 geschriebene Begebenheiten in 297 Textfassungen, einige mit Folgen Tage später. Dazu ein Baukasten, der Wracks, Notrufe, Händler, Gäste, Anomalien und Ruinen aus Einzelteilen zusammensetzt (über 10.000 verschiedene Texte), 63 Überfälle, Patrouillen und Ith-Begegnungen sowie 12 Zollkontrollen mit eigenen Auswegen. Jede Auswahl hat ein passendes Bild.
- **Handel:** 12 Waren. Preise reagieren auf Käufe, Verkäufe, Engpässe und Ruf.
- **Schiffe:** 20 flugfähige Rümpfe, 18 Waffen, 17 Zusatzmodule, Kernmodule der Klassen E bis A, Modifikationen in drei Stufen, Lackierungen, Piloten.
- **Werft:** Schiffe, Waffen, Kern- und Zusatzmodule in einem Menü. Jedes Angebot zeigt vor dem Kauf, wie sich die Werte des Schiffs ändern.
- **Archiv im Logbuch:** alle bekannten Schiffe und Waffen mit Bild, Datenblatt, Vergleich und Entwicklungsbaum. Neues kommt durch Werften, Gefechte und die eigene Flotte hinzu.
- **Gefechte, zwei Arten zur Wahl und eine in Erprobung:**
  - *Rundentaktik* auf Hexfeldern, mit Blickrichtung, Schussfeldern, Energieverteilung, Deckung und Treffern auf Teilsysteme.
  - *Echtzeit* von oben gesehen, mit Tastatur oder Gamepad geflogen. Die Taktikpause hält alles an: Ladungen und Feuergruppen der Waffen, sechs taktische Geräte (Täuschboje, Partikelschleier, Minenfeld, Schwerefalle, Kampfdrohnen, Fernschlag), Energie, Zielsystem, Befehle an die Flotte, Schiffswechsel. Jede der 18 Waffen hat eigenes Aussehen, eigenen Klang und eigene Wirkung.
  - *Freier Raumflug* in drei Dimensionen, in der Kampagne und im Übungsgefecht: Der Bug folgt der Maus, Kamera hinter dem Schiff oder im Cockpit, räumliche Ortung. Waffen, Ladungen, Geräte, Module und Taktikpause sind dieselben wie in Echtzeit.
  - Hindernisse in Echtzeit und im Raumflug: explodierende Treibstofftanks, zerbrechende Felsen, Wracks als Deckung, brennbares Gas, Energiezäune, Geschützplattformen zum Übernehmen, Schwerestrudel, die Schiffe und Schüsse anziehen, Zeitrisse. Zerstörte Gegner hinterlassen Kapseln.
  - Nach jedem Gefecht, auch nach Übungen, erscheint eine Bilanz: Dauer, Abschüsse, Trefferquoten, Schaden, dazu jede Waffe mit abgegebenen Schüssen, Treffern und Wirkung.
  - Das Spiel fragt vor dem ersten Gefecht; ändern lässt es sich unter Einstellungen → Kampfart. Im Menü gibt es ein Übungsgefecht ohne Folgen.
- **Refugium:** ab Kapitel 3 eine Basis mit 16 Gebäuden, Nachbarschaftsboni, Produktion, Forschung, Außenposten und Überfällen.
- **Musik:** wird während des Spiels live erzeugt und wechselt mit der Lage.

## Steuerung

| Taste | Unterwegs | Im Rundengefecht |
|---|---|---|
| Maus | ziehen dreht, Rad zoomt | Feld anklicken bewegt, Gegner anklicken feuert |
| `M` `Y` `T` `F` | Karte, System, Station, Flotte | |
| `R` `O` `L` `Esc` | Refugium, Forschung, Logbuch, Menü | `Esc` bricht die Auswahl ab |
| `1`–`9` | | einzelne Waffe wählen |
| `Q` `E` | | auf der Stelle drehen |
| `S` `A` `W` | | Energie auf Schilde, Antrieb, Waffen |
| `Leertaste` | Dialog weiter | Zug beenden |

Im Echtzeitgefecht:

| | Tastatur und Maus | Gamepad (Xbox-Namen) |
|---|---|---|
| Fliegen | `W` `S` Schub und Bremse, `A` `D` drehen, oder Pfeile | linker Stick |
| Zielen | Maus; liegt das Ziel ungefähr voraus, richtet sich der Bug beim Feuern selbst aus | rechter Stick |
| Feuergruppe I, II | Links-, Rechtsklick oder `J`, `K` | RT, LT |
| Ausweichstoß | `Umschalt` | LB |
| Hindernis als Ziel | `T` | |
| Nächstes, nahes Ziel | `Tab`, `R` | RB, R3 |
| Module | `Q` `E` `F` `C` `V` `B` | A B X Y, L3, View |
| Energie: Schilde, Antrieb, Waffen, ausgleichen | `1` bis `4` | Steuerkreuz |
| Autopilot | `P` | in der Taktikpause |
| Taktikpause | `Leertaste` oder `Esc` | Menü-Taste |

Im freien Raumflug gelten dieselben Tasten, mit diesen Unterschieden:

| | Tastatur und Maus | Gamepad |
|---|---|---|
| Bug lenken | Maus oder Pfeile | linker Stick |
| Schub, bleibt stehen | `W` `S` | rechter Stick hoch, runter |
| Zur Seite schieben | `A` `D` | rechter Stick links, rechts |
| Stoß, gehalten treiben | `Umschalt` | LB |
| Cockpit oder Verfolgerkamera | `X` | Steuerkreuz unten |
| Abstand der Kamera | Mausrad | |

Unter Einstellungen → Steuerung in Echtzeit lässt sich auf Bildschirmrichtung umstellen: Dann fliegt das Schiff in die gedrückte Richtung, und der Bug folgt Maus oder Ziel. Die Feuerautomatik lässt Gruppe I von selbst schießen.

Das Gamepad steuert Gefechte und Dialoge. Karte, Station und Menüs brauchen die Maus.

## Spielstände

Das Spiel speichert automatisch im Browser, dazu gibt es drei freie Plätze. Wer die Browserdaten löscht, löscht auch die Spielstände. Dagegen hilft „Exportieren“ im Menü: Die Datei lässt sich in jedem Browser wieder importieren.

## Aufbau des Codes

Klassische Skripte ohne Build-Schritt, geladen in der Reihenfolge aus `index.html`.

| Datei | Aufgabe |
|---|---|
| `js/data-world.js` | Fraktionen, Waren, Systeme, Gebäude, Forschung |
| `js/data-ships.js` | Rümpfe, Waffen, Module, Modifikationen, Schiffswerte |
| `js/data-story.js` | Figuren, Kampagne, Kodex |
| `js/data-events.js`, `js/data-events2.js` | Texte und Folgen von Ereignissen, Überfällen, Zoll und Auftragszielen |
| `js/funde.js` | Baukasten für erzeugte Ereignisse |
| `js/events.js` | Auswahl ohne schnelle Wiederholung, Ablauf der Ereignisse, besondere Auswege |
| `js/game.js` | Spielzustand, Regeln, Wirtschaft, Aufträge, Basis, Kampagnenablauf |
| `js/battle-core.js` | Gefechtsregeln und KI, ohne Grafik |
| `js/battle-view.js` | Darstellung und Bedienung der Rundengefechte |
| `js/echt-core.js` | Echtzeitgefecht: Regeln, Verhalten der Waffen (`WAFFE_RT`), Ladungen (`LADUNG`), taktische Geräte (`GERAET`), Hindernisse (`OBJEKT`), KI, ohne Grafik |
| `js/echt-view.js` | Echtzeitgefecht: Darstellung, Steuerung, Anzeige, Taktikpause |
| `js/raum-core.js` | Freier Raumflug: Lage, Bewegung, Treffer und KI in drei Dimensionen, baut auf `echt-core.js` auf |
| `js/raum-view.js` | Freier Raumflug: Kamera, Steuerung, Waffenwirkung, Anzeige |
| `js/knall.js` | Explosionen aller Kampfarten: vorberechnete Feuerbälle, Funken, Trümmer, zerbrechende Schiffe |
| `js/echt-fx.js` | Echtzeitgefecht: Druckwellen, Schiffsuntergang, Modelle der Hindernisse |
| `js/echt-input.js` | Tastatur, Maus und Gamepad |
| `js/models.js` | Baukasten, Materialien, Waffen und Gebäude; setzt die Schiffe zusammen |
| `js/ship-kits.js`, `js/weapon-kits.js` | Baupläne und Farben der Schiffe, Baupläne der Waffen |
| `js/stations.js` | Baupläne der Stationen, Wracks und Ith-Bauten, je Ort ein eigener |
| `js/forms.js` | Formen für beide: Röhren, Ringe, Fachwerk, Fenster, Kuppeln, Häute |
| `js/detail.js` | Feindetails der Schiffe und Stationen: Bleche, Luken, Leitungen, Beschriftung, Hüllentexturen |
| `js/gfx.js`, `js/views.js` | Rendering, Himmel, Planeten, Ansichten |
| `js/flight.js` | Szenen in der Systemansicht: Anflug, Untersuchen, Scan, Kartieren, Abbau, Tanken, Bergung, dazu die sichtbaren Objekte an Signalquellen |
| `js/audio.js` | Musik, Effekte, Bordstimme |
| `js/ui.js`, `js/screens.js` | Oberfläche, Dialoge |
| `js/werft.js` | Kaufmenü mit Vergleich |
| `js/archiv.js` | Archiv im Logbuch: Datenblätter, Vergleich, Entwicklungsbäume |
| `js/i18n.js`, `js/en.js` | Sprachumschaltung und englisches Wörterbuch |
| `js/portraits.js`, `img/` | Funkporträts mit Lidschlag und Mundbewegung |
| `img/szenen/` | Bilder der Auswahldialoge, benannt nach Ereignis, `schiff_`, `bau_` und so weiter |
| `img/szenen/en/` | englische Fassungen der Bilder mit Schrift |
| `img/archiv/` | Bilder der Schiffe und Waffen im Archiv |
| `tools/bilder/` | Skripte, aus denen diese Bilder entstanden sind (zum Spielen nicht nötig) |
| `tools/figuren/` | Blender-Skripte, aus denen die Porträts entstanden sind (zum Spielen nicht nötig) |
| `js/util.js`, `js/main.js` | Hilfsfunktionen, Start und Tastatur |

Zum Anpassen reichen meist die `data-`Dateien. Ein neues Ereignis braucht einen Eintrag in `EVENTS` und ein Bild `img/szenen/<id>.webp` (1280 × 560). Fehlt das Bild, erscheint der Dialog ohne. Der Schwierigkeitsgrad steckt in `diffK` und `foes` in `js/game.js`.

### Texte und Sprachen

Deutsch steht direkt im Code und ist der Schlüssel für die Übersetzung in `js/en.js`:

- Feste Texte im Code: `TR('Karte')`. Eintrag: `"Karte": "Map"`.
- Texte mit Werten: ``TR`Noch ${n} Tage` ``. Eintrag: `"Noch {0} Tage": "{0} days left"`.
- Texte in den `data-`Dateien brauchen kein `TR`, nur den Eintrag. Ausnahme sind Texte innerhalb von Funktionen.

Wer einen deutschen Text ändert, muss den Schlüssel in `js/en.js` mitändern. Fehlt ein Eintrag, erscheint der deutsche Text. Bilder mit Schrift liegen zusätzlich in `img/szenen/en/` und stehen in der Liste `schilder` in `js/i18n.js`.

Tonfall: ernst, ruhig, etwas geheimnisvoll; ein Witz ist die Ausnahme. Schiffe wirken düster und technisch, nicht wie Tiere.

## Fremde Bestandteile

three.js (MIT, siehe `lib/three-LICENSE.txt`) sowie die Schriften Michroma, Saira Semi Condensed und Spectral (SIL Open Font License, siehe `fonts/OFL-*.txt`). Schiffe, Stationen, Texturen, Musik und Effekte entstehen im Code.

Die Porträts in `img/` sind mit Blender vorgerendert. Kopfform, Haut, Augen und Brauen stammen aus dem Grundnetz und den Systemdateien von MakeHuman sowie aus dessen Hautpaketen (alle CC0). Haare, Kleidung, Masken und Schmuck erzeugen die Skripte.

Auch die Bilder in `img/szenen/` sind mit Blender vorgerendert. Schiffe, Stationen, Gebäude und Himmel darin kommen aus dem Spiel selbst, die Gesichter aus derselben Quelle wie die Porträts.

### Porträts neu rendern

Nötig sind Blender 4.5 und ein Ordner mit den MakeHuman-Daten: `repo/` (Quelltext von MakeHuman), `makehuman_system_assets/`, `skins01/` und `skins02/`. Danach je Figur:

```
MH_DATEN=<Ordner> blender -b --factory-startup -P tools/figuren/figur.py -- varga aus/varga_0.png 800 56 0
```

Die letzte Zahl wählt das Bild: 0 neutral, 1 Augen zu, 2 und 3 Mund offen. `python tools/figuren/setzen.py aus img` (braucht Pillow) baut daraus die Spieldateien und gibt die Positionen für `js/portraits.js` aus.

### Szenenbilder neu rendern

Zusätzlich nötig sind Node mit `playwright-core`, ein installierter Chrome und Python mit NumPy und Pillow.

```
PW=<Ordner mit playwright-core>/ node tools/bilder/modelle.js index.html <daten>
EE_DATEN=<daten> MH_DATEN=<Ordner> blender -b --factory-startup -P tools/bilder/szenen.py -- <roh> kapsel kasino
python tools/bilder/fertig.py <roh> img/szenen kapsel kasino
```

Der erste Schritt holt Modelle und Himmel aus dem Spiel und ist nur nach Änderungen daran nötig. Statt einzelner Namen rendert `alle` jedes Bild; `fertig.py` nimmt ohne Namen alles aus dem Ordner. Mit `EE_SPRACHE=en` entstehen die englischen Beschriftungen (Wortliste `EN` in `buehne.py`). Die Archivbilder macht `archiv.py`.
