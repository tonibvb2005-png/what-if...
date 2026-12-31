# Technik

Arbeitsordner einrichten (etwa 1,5 Minuten, lädt rund 800 MB CC0-Material, mehrfach ausführbar):

```bash
bash grusel/engine/einrichten.sh "<Scratchpad>/w"; cd "<Scratchpad>/w"
```

Vor der Shell-Arbeit immer in diesen Ordner wechseln. Er ist flüchtig: geänderte Dateien aus `src/` nach `grusel/engine/` kopieren, neue Figuren, Schriften und Oberflächenbilder nach `engine/arbeit/`, neue Requisiten in `arbeit/requisiten.txt` eintragen. In den Dateien im Repository steht der alte Pfad als Platzhalter; `einrichten.sh` ersetzt ihn. Beim Zurückkopieren den neuen Pfad wieder durch den Platzhalter `ALT` aus `einrichten.sh` ersetzen.

## Reihenfolge für Folge n

| Schritt | Befehl / Datei |
|---|---|
| Zeilen und Pausen | `ep/n/script.json`: `[["a","Satz.",0.3],…]` |
| Wortzeiten | `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt EP=n python3 src/asr.py vo_el/n.mp3 vo_el/n.json` |
| Stimme zerlegen | `EP=n python3 src/vofit.py vo_el/n.mp3 vo_el/n.json` schreibt `ep/n/vo/*.wav`, `timing.json`. Unter „nicht erkannt“ prüfen, ob ein Satz fehlt |
| Schnitt | Eintrag in `cut2.py`, dann `EP=n python3 src/cut2.py` |
| Figuren | `cast.py` (`CAST`, `STY`), `python3 src/cast.py name` |
| Requisiten | `python3 src/dl.py m:name t:name h:name` (Poly Haven) |
| Szenen | `src/epn.py`, je Einstellung `@shot('a',12)`; `ep2`–`ep4` als Vorlage |
| Testbild | `EP=n python3 src/epn.py a test DAUER .2,.8 2`, dann `EP=n python3 src/vor.py out/v.png a:.2 a:.8` |
| Schwebt etwas? | `src/schwebt.py` für die neue Szene erweitern |
| Farblook | `_G` in `post2.py`: je Einstellung (Belichtung, Kontrast, Sättigung) |
| Rendern | `lauf.sh 1` und `lauf.sh 2` parallel im Hintergrund, Folgenliste darin anpassen |
| Zwischenstand | `EP=n python3 src/sicht.py out/s.png a b c` |
| Ton | Block `EP=='n'` in `audio2.py`, `EP=n python3 src/audio2.py` schreibt `out/tonn.wav` |
| Fertigstellen | `./wart.sh n && ./enc2.sh n name.mp4` im Hintergrund |
| Messen | `python3 src/pegel.py out/name.mp4 SEKUNDE`, `EP=n python3 src/zwischen.py` |
| Schnelle Stelle nachrechnen | `X24=von,bis EP=n python3 src/epn.py a full DAUER 2 6`, danach neu fertigstellen |

## Bausteine

- Licht: `mond()` (Mond durchs Fensterkreuz), `taschen()` (gerichteter Kegel), `area()`. Welt und Fülllicht fast null.
- Griffe: `halte_handy`, `druecke`, `schluessel`, `palm` und `tip` in `greif.py`.
- Gestalt: `add_es()`, `hide_long()`, `strands()`; Augenschimmer nur über schwache Emission.
- Ton: `spiel`, `rueck`, `schloss`, `flaeche`, `stille`, `hieb(t,g,'blitz'|'stich'|'schrei')`.

## Erfahrungswerte

- 4 Kerne: zwei Render-Prozesse mit je 2 Threads. Rund 1 bis 1,5 Stunden je Folge. Nur geänderte Einstellungen neu rechnen, alte Bilder vorher nach `alt/` schieben. Zeiten dem Nutzer nur grob nennen.
- Während gerendert wird, dauert das Fertigstellen über 10 Minuten: im Hintergrund starten, kein kurzes Zeitlimit. Bei kleinen Änderungen nur den betroffenen Abschnitt neu kodieren.
- 6 bis 12 Bilder je Sekunde reichen für ruhige Einstellungen; schnelle Schwenks, Handbewegungen und Angriffe brauchen 24.
- Folge 1 nutzt die älteren Dateien `shots.py`, `post.py`, `audio.py`; neue Folgen bauen auf `ep4.py`, `post2.py`, `audio2.py` auf.
