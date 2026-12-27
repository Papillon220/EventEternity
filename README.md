# EventEternity

Weltraumsimulation für den Browser: Erkundung, Handel und Kampf, dazu eine Basis zum Ausbauen und eine Kampagne um die Ith, eine Spezies, die eigentlich seit zwei Millionen Jahren fort sein sollte.

## Starten

`index.html` doppelklicken. Kein Server, keine Installation, kein Internet nötig. Gebraucht wird ein aktueller Browser mit WebGL 2 und eingeschalteter Hardwarebeschleunigung. Läuft es zu langsam, hilft im Menü die Grafikstufe „Sparsam“.

## Inhalt

- **Kampagne:** 12 Kapitel in 4 Akten, 3 Enden. Danach geht das Spiel frei weiter.
- **Freie Aufträge:** Lieferung, Beschaffung, Kopfgeld, Geleitschutz, Kartierung, Bergung, Passagiere, Schmuggel, Ith-Phänomene. Die Bretter wechseln alle vier Tage.
- **Welt:** 25 Systeme, 7 Fraktionen mit Ruf, Zufallsereignisse, Überfälle, Zoll.
- **Handel:** 12 Waren. Preise reagieren auf Käufe, Verkäufe, Engpässe und Ruf.
- **Schiffe:** 16 flugfähige Rümpfe, 18 Waffen, 17 Zusatzmodule, Kernmodule der Klassen E bis A, Modifikationen in drei Stufen, Lackierungen, Piloten.
- **Gefechte:** rundenbasiert auf Hexfeldern, mit Blickrichtung, Schussfeldern, Energieverteilung, Deckung und Treffern auf Teilsysteme.
- **Refugium:** ab Kapitel 3 eine Basis mit 16 Gebäuden, Nachbarschaftsboni, Produktion, Forschung, Außenposten und Überfällen.
- **Musik:** wird während des Spiels live erzeugt und wechselt mit der Lage.

## Steuerung

| Taste | Unterwegs | Im Gefecht |
|---|---|---|
| Maus | ziehen dreht, Rad zoomt | Feld anklicken bewegt, Gegner anklicken feuert |
| `M` `Y` `T` `F` | Karte, System, Station, Flotte | |
| `R` `O` `L` `Esc` | Refugium, Forschung, Logbuch, Menü | `Esc` bricht die Auswahl ab |
| `1`–`9` | | einzelne Waffe wählen |
| `Q` `E` | | auf der Stelle drehen |
| `S` `A` `W` | | Energie auf Schilde, Antrieb, Waffen |
| `Leertaste` | Dialog weiter | Zug beenden |

## Spielstände

Das Spiel speichert automatisch im Browser, dazu gibt es drei freie Plätze. Wer die Browserdaten löscht, löscht auch die Spielstände. Dagegen hilft „Exportieren“ im Menü: Die Datei lässt sich in jedem Browser wieder importieren.

## Aufbau des Codes

Klassische Skripte ohne Build-Schritt, geladen in der Reihenfolge aus `index.html`.

| Datei | Aufgabe |
|---|---|
| `js/data-world.js` | Fraktionen, Waren, Systeme, Gebäude, Forschung |
| `js/data-ships.js` | Rümpfe, Waffen, Module, Modifikationen, Schiffswerte |
| `js/data-story.js` | Figuren, Kampagne, Ereignisse, Kodex |
| `js/game.js` | Spielzustand, Regeln, Wirtschaft, Aufträge, Basis, Kampagnenablauf |
| `js/battle-core.js` | Gefechtsregeln und KI, ohne Grafik |
| `js/battle-view.js` | Darstellung und Bedienung der Gefechte |
| `js/models.js` | Schiffe, Stationen und Gebäude, per Code erzeugt |
| `js/detail.js` | Feindetails der Schiffe: Bleche, Luken, Leitungen, Beschriftung, Hüllentexturen |
| `js/gfx.js`, `js/views.js` | Rendering, Himmel, Planeten, Ansichten |
| `js/flight.js` | Szenen in der Systemansicht: Anflug, Untersuchen, Scan, Kartieren, Abbau, Tanken, Bergung, dazu die sichtbaren Objekte an Signalquellen |
| `js/audio.js` | Musik, Effekte, Bordstimme |
| `js/ui.js`, `js/screens.js` | Oberfläche, Dialoge |
| `js/portraits.js`, `img/` | Funkporträts mit Lidschlag und Mundbewegung |
| `tools/figuren/` | Blender-Skripte, aus denen die Porträts entstanden sind (zum Spielen nicht nötig) |
| `js/util.js`, `js/main.js` | Hilfsfunktionen, Start und Tastatur |

Zum Anpassen reichen meist die drei `data-`Dateien. Der Schwierigkeitsgrad steckt in `diffK` und `foes` in `js/game.js`.

## Fremde Bestandteile

three.js (MIT, siehe `lib/three-LICENSE.txt`) sowie die Schriften Michroma, Saira Semi Condensed und Spectral (SIL Open Font License, siehe `fonts/OFL-*.txt`). Schiffe, Stationen, Texturen, Musik und Effekte entstehen im Code.

Die Porträts in `img/` sind mit Blender vorgerendert. Kopfform, Haut, Augen und Brauen stammen aus dem Grundnetz und den Systemdateien von MakeHuman sowie aus dessen Hautpaketen (alle CC0). Haare, Kleidung, Masken und Schmuck erzeugen die Skripte.

### Porträts neu rendern

Nötig sind Blender 4.5 und ein Ordner mit den MakeHuman-Daten: `repo/` (Quelltext von MakeHuman), `makehuman_system_assets/`, `skins01/` und `skins02/`. Danach je Figur:

```
MH_DATEN=<Ordner> blender -b --factory-startup -P tools/figuren/figur.py -- varga aus/varga_0.png 800 56 0
```

Die letzte Zahl wählt das Bild: 0 neutral, 1 Augen zu, 2 und 3 Mund offen. `python tools/figuren/setzen.py aus img` (braucht Pillow) baut daraus die Spieldateien und gibt die Positionen für `js/portraits.js` aus.
