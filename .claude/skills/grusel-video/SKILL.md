---
name: grusel-video
description: Erstellt Videos für den deutschen TikTok/YouTube-Gruselkanal im freigegebenen realistischen 3D-Stil (9:16, Erzählstimme Hans, Untertitel, Jumpscare). Verwenden, sobald neue Gruselfolgen, ein Vorrat, Sprechskripte für ElevenLabs, das Vertonen gelieferter MP3s oder Korrekturen an bestehenden Folgen gewünscht sind.
---

# Gruselvideo erstellen

Der Kanalinhaber hat diesen Stil freigegeben. Mit ihm immer Deutsch sprechen, kurz und ohne Fachwörter. Er postet ein Video pro Tag, darum in Vorräten von drei Folgen arbeiten. Wahre Fälle und erfundene Geschichten abwechseln.

Vorbilder: `grusel/folgen/01_…` bis `04_…`. Technik: `grusel/engine/`.

## Ablauf

1. **Geschichten und Skripte.** Pro Folge ein Ordner `grusel/folgen/NN_name/` mit `ELEVENLABS.md` (Regeln unten). Bei wahren Fällen zusätzlich `FAKTEN.md` mit Quellen; nur Belegtes erzählen, Gesichter erfinden, keine Opfer zur Schau stellen.
2. **Stimme.** Der Nutzer erzeugt sie in ElevenLabs (Hans) und schickt je Folge eine MP3. Fehlt eine oder weicht der Wortlaut ab, sofort sagen, welche. Nie nach Zugangsdaten fragen. Schon währenddessen Szenen bauen und Testbilder rechnen.
3. **Bild, Ton, Schnitt** (siehe `technik.md`).
4. **Prüfen** (Liste unten), Fehler selbst beheben, erst dann liefern.
5. **Liefern:** fertiges MP4 (`name_FERTIG.mp4`) plus `POSTEN.md`, beides per SendUserFile, sobald eine Folge fertig ist. Dann committen und auf den Arbeitsbranch pushen.

`POSTEN.md` enthält: TikTok-Text, YouTube-Titel, YouTube-Beschreibung, angepinnter Kommentar. Höchstens 5 Hashtags. Bei erfundenen Geschichten „Erfundene Gruselgeschichte, 3D-animiert.“, bei wahren „Szenen sind nachgestellt, Gesichter erfunden.“

## Sprechskript

- **Nicht durchgehend flüstern.** Das hat der Nutzer ausdrücklich gewünscht. Grundton: normale, ruhige, tiefe Erzählstimme, `[calm]`, `[serious]`, `[tense]`. `[whispering]` höchstens ein- bis zweimal je Folge, nur für einen einzelnen kurzen Satz an der gruseligsten Stelle, danach gleich mit `[normal voice]` o. ä. zurück. Auch `[quietly]` sparsam, weil es ins Flüstern kippt. Im Text für ElevenLabs den Rückwechsel immer ausschreiben und in einem Satz dazuschreiben, dass nur die markierte Stelle geflüstert wird.
- 45 bis 60 Sekunden. Der erste Satz ist der Aufhänger und fällt in den ersten zwei Sekunden.
- Kurze Sätze, nur Wichtiges. Zahlen ausschreiben. Kein Leerlauf: das erste Testvideo wirkte „künstlich in die Länge gezogen“.
- Steigerung in drei Stufen, eine Wendung, die alles Vorherige umdeutet, am Ende Stille und Schreckmoment ohne Text.
- Hinweis in jede Datei: gleiche Stimme und Einstellungen, alles in einem Stück, Wortlaut nicht ändern.

## Bildregeln (alles Rückmeldungen des Nutzers)

**Dunkelheit und Licht**
- Räume fast schwarz. Jedes Licht hat eine sichtbare Quelle: Mond durchs Fensterkreuz, Handy, Taschenlampe, Wecker, Kühlschrank. Kein flaches Fülllicht, kein Grau statt Schwarz.
- Helle Flächen (Bildschirm, Hemd, Schnee, Türen in Nahaufnahme) dürfen nicht ausbrennen oder plötzlich heller sein als die Einstellung davor. Gesichter modellieren, Schatten müssen zur Quelle passen.

**Gestalt erahnen lassen**
- Umriss, Hand, Augenschimmer, Haar im Dunkeln. Das Gesicht höchstens für Sekundenbruchteile beim Jumpscare, zum Beispiel im Handyblitz.

**Hände und Körper**
- Hände berühren wirklich, was sie benutzen: Handy in der Handfläche mit Fingern um die Kante, Hand am Schlüssel im Schloss, Handflächen flach gegen Möbel. Dafür `greif.py` nehmen.
- Auch in Totalen muss das Gehaltene erkennbar sein. Hochkant gesehen verschwindet ein Handy, also zur Kamera drehen und leuchten lassen.
- Klettern, Gehen, Schieben mit Gewicht und Schritten, nie gleiten. Wer im Bett liegt, liegt auf der Matratze.
- Lider und Wimpern folgen den Pupillen. Eine natürliche Haarfarbe je Figur. Figuren immer klar bekleidet.

**Szene**
- Nichts schwebt, nichts durchdringt sich (auch Bein und Stuhl prüfen). Eingerichtete Hintergründe.
- Zügige Schnitte, Kamera leicht bewegt, jede Einstellung zeigt etwas Neues.

## Ton und Jumpscare

- Echte CC0-Aufnahmen aus `engine/sfx_cc0` für alles, was man sieht (Schloss, Holz, Schritte, Kamera). Neue Geräusche nur mit auf der Seite geprüfter CC0-Lizenz und Eintrag in `LIZENZEN.md`.
- Aufbau des Schrecks: Klangfläche steigt an, reißt ab, 0,2 bis 0,4 s fast Stille, dann `hieb()` genau auf das Bild, langer dunkler Nachhall.
- Zielwerte: −14 LUFS gesamt, Spitze höchstens −2,5 dBFS, Loch unter etwa −28 dB, Schlag bei etwa −9 dB, Versatz zum Bild unter 40 ms. Ein Jumpscare, sonst nur kleine Stiche.
- Den Ton kann Claude nur messen, nicht hören. Das ehrlich sagen und den Nutzer bitten, das Ende mit Kopfhörern anzuhören.

## Prüfliste vor jeder Lieferung

1. Übersicht mit einem Bild pro Sekunde ansehen, dazu jede Einstellung einmal groß und aufgehellt (Gamma etwa 2), weil sich Fehler im Dunkeln verstecken.
2. Gezielt suchen: leere oder daneben greifende Hände, schwebende Dinge, Körperteile in Möbeln, Augen, Haaransatz.
3. `zwischen.py`: Stellen mit hohem Wert im fertigen Video ansehen. Sind Zwischenbilder verzerrt, nur diese Stelle mit `X24=von,bis` in echten 24 Bildern rechnen.
4. Jumpscare Bild für Bild (12 je Sekunde) ansehen und mit `pegel.py` messen.
5. Bildzahl, Länge von Bild und Ton, Lautheit, ungewollte Schwarz- oder Standbilder.
6. Stimmen Text, Bild und `POSTEN.md` überein?

Neue Rückmeldungen des Nutzers als Regel in diesen Skill übernehmen.
