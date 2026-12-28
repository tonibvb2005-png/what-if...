# Wort und Licht

Kostenlose katholische Bibel-App auf Deutsch, ohne Werbung und ohne Anmeldung.

- **Heute:** zwei Verse am Tag (Wechsel um 6 und 18 Uhr), Kirchenjahr, Rosettenfenster in der liturgischen Farbe
- **Guide:** fünf Lesewege mit Fortschritt (`app/content.js`)
- **Bibel:** alle 73 Bücher, Suche, Markierungen, Notizen
- **Von vorne bis hinten:** Lesezeichen, Fortschritt über alle 1334 Kapitel, eigene Zusammenfassung zu jedem Kapitel, auf Wunsch von Claude geprüft, alle gesammelt in „Mein Bibelheft“
- **Fragen:** eigene Sammlung mit Antworten, ohne KI und offline (`app/antworten.js`). Auf Wunsch Gespräche mit Claude (`app/fragen.js`), nur in Claude geöffnet verfügbar und auf Kontingent der Person, die fragt
- **Heilige:** Gedenktage mit Suche nach Namenstagen (`app/heilige.js`)
- **Vorlesen:** Bibel, Tagesvers, Gebete, Heilige, Antworten (`app/vorlesen.js`)
- **Musik:** eigener Bereich mit Liedern nach Genre, Künstlern und Suche, öffnet Spotify (`app/musik.js`)
- **Gebete:** Grundgebete, Beichthilfe, Kreuzweg, geführter Rosenkranz

## Aufbau
- `app/` ist die ganze App (reines HTML, CSS und JavaScript, kein Build-Schritt). Auf jedem HTTPS-Webspace lauffähig, als Web-App installierbar und offline nutzbar.
- `widget/` ist das iPhone-Widget für die Claude-App.
- `tools/sperrbildschirm.txt` sind die Kernsätze für den Sperrbildschirm, nach Nummer in der Versliste. Ändert sich die Liste, `node tools/test_kurz.js` laufen lassen.
- `tools/build_data.py` erzeugt `app/data/` aus der Zefania-XML, `tools/tagesverse.txt` ist die Versliste.
- `node tools/test_kalender.js` prüft Kirchenjahr und Verswechsel, `node tools/test_antworten.js` die Suche in der Antwortsammlung, `node tools/test_heilige.js` vergleicht die Heiligen mit dem deutschen Kalender aus romcal (MIT-Lizenz, `tools/heiligenkalender.json`).

## Eigene Webseite
`python3 tools/build_site.py --vorschau` baut aus `app/` und `web/` die Webseite in `site/` (nicht eingecheckt). Zum Veröffentlichen `web/angaben.beispiel.json` als `web/angaben.json` kopieren, ausfüllen und `--adresse https://…/` angeben. Das Skript stellt nichts online. Schriften liegen in `app/fonts/` (SIL Open Font License), die Seite verbindet sich mit keinem fremden Server.

Lokal starten: `python3 -m http.server -d app`

## Bibeltext
Allioli-Bibel, bearbeitet von Augustin Arndt SJ, 6. Auflage, Regensburg 1914. Digitalisierung: Michael Ullinger, vulgata.info. Psalmen im Text nach Vulgata-Zählung; die App zeigt die heutige Nummer zuerst.


## Bilder
Gemeinfreie Gemälde (CC0) aus dem Cleveland Museum of Art und dem Art Institute of Chicago, Nachweise in `app/bilder.js`.
