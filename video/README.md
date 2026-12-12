# Dilemma-Shorts – Produktions-Pipeline

Deutsche Moral-Dilemma-Shorts (9:16, ~45 s) im 3D-Stil mit Kugelkopf-Figuren. Regeln: [STYLE.md](STYLE.md).

```bash
npm install && pip install -r requirements.txt   # Chromium/Playwright + ffmpeg vorausgesetzt
node tools/build.mjs 02_fahrerflucht --stills   # schnelle Vorschau: ein Bild pro Shot -> out/<id>/stills
node tools/build.mjs 02_fahrerflucht            # komplettes Video -> final/<id>.mp4
```

## Stimme mit ElevenLabs

1. Ich liefere pro Folge `stories/<id>/ELEVENLABS.md`: Einstellungen, Text mit v3-Tags zum Einkopieren, Regie pro Satz.
2. Aufnahme als `stories/<id>/voice.mp3` ablegen.
3. `node tools/build.mjs <id>`: Whisper richtet das Skript wortgenau an der Aufnahme aus, daraus entstehen Untertitel, Schnitt-Timing und Lippenbewegung. Ohne `voice.mp3` wird eine Platzhalterstimme (Edge-TTS) benutzt.

## Dateien

- `stories/<id>/story.js` – Skript (eine Zeile = ein gesprochener Satz) + Shots + 3D-Sets
- `engine/character.js` – Figuren: Kugelkopf, Körper, Atmung, Blinzeln, Blick, Gesten, Gehen
- `engine/face.js` – parametrische Mimik (Presets, weiche Übergänge, Tränen, Lippenbewegung)
- `engine/world.js` – Räume mit echten Öffnungen, Fenster, Türen, Treppe, Straße, Häuser, Autos, Polizeiwagen
- `engine/textures.js` – prozedurale Texturen (Putz, Holz, Ziegel, Fliesen, Asphalt, Rasen, Dach)
- `engine/kit.js` – bündelt alles für die Story-Setups
- `engine/player.js` – Timeline-Player (Kamera, Untertitel, Stempel, UI-Karten, Split-Screen)
- `tools/build.mjs` – TTS → Timing → Audio-Mix → Rendering
- `tools/audio.py` – Klavier/Streicher-Bett, SFX, Ducking, −14 LUFS, Lippen-Hüllkurve
- `tools/align.py` – richtet eine fertige Sprachaufnahme am Skript aus (faster-whisper)

Folge 01 wurde mit Engine v1 erzeugt (Commit `b9f6dfc`); ab Folge 02 gilt Engine v2.
