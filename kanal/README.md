# Kanal „Wort und Licht“
Gezeichnete 2D-Kurzvideos (1080×1920) zu Glaubensfragen. Unabhängig von der App im anderen Branch.

- `folgen/<nr>/story.json` Text, `ELEVENLABS.md` Sprechskript, `POSTEN.md` Titel und Beschreibung
- `engine/art.js` Zeichenwerkzeuge, `figuren.js` Figuren, `orte.js` Orte und Hände, `regie.js` Einstellungen der Folge. `orte2.js` weitere Orte (Klinik, Gethsemane, Kirche, Dach, Park), `folgen.js` Regie ab Folge 02. `orte3.js` Orte der Folgen 06 bis 10 (Nachtbus, Schlafzimmer, Abendmahl, See, Sternenhimmel, Friedhof, Wüste), `folgen2.js` deren Regie

Bauen (in `kanal/`, braucht Playwright, ffmpeg, `pip install edge-tts numpy`):
```
python3 tools/schnitt.py folgen/01_tattoo    # eigene/jesus.mp3 + jonas.mp3 in Saetze schneiden, Wortzeiten messen (pip install faster-whisper)
python3 tools/stimme.py folgen/01_tattoo     # Zeitplan; geschnittene Saetze in eigene/ haben Vorrang vor Platzhalterstimmen
node tools/render.mjs folgen/01_tattoo       # Bild
python3 tools/ton.py folgen/01_tattoo folgen/01_tattoo/testvideo_tattoo.mp4
```
Bibeltext: Allioli/Arndt 1914 (gemeinfrei). Schriften: Spectral, Figtree, Caveat (OFL).
