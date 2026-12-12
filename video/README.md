# Dilemma-Shorts – Produktions-Pipeline

Deutsche Moral-Dilemma-Shorts (9:16, ~45 s) im 3D-Stil mit Kugelkopf-Figuren. Regeln: [STYLE.md](STYLE.md).

```bash
npm install && pip install -r requirements.txt   # Chromium/Playwright + ffmpeg vorausgesetzt
node tools/build.mjs 01_niere --stills          # schnelle Vorschau: ein Bild pro Shot -> out/01_niere/stills
node tools/build.mjs 01_niere                   # komplettes Video -> final/01_niere.mp4
```

- `stories/<id>/story.js` – Skript (eine Zeile = ein gesprochener Satz) + Shots + 3D-Sets
- `engine/kit.js` – Figuren, Gesichter, Räume, Requisiten, Kamera-Helfer
- `engine/player.js` – Timeline-Player (Kamera, Untertitel, Stempel, UI-Karten, Split-Screen)
- `tools/build.mjs` – TTS → Timing → Audio-Mix → Rendering
- `tools/audio.py` – Klavier/Streicher-Bett, SFX, Ducking, −14 LUFS
