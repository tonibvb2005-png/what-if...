# Gruselkanal: realistische 3D-Folgen

- `folgen/NN_name/`: Sprechskript (ELEVENLABS.md), Texte zum Posten, Faktencheck, fertiges Video
- `engine/`: Blender-Pipeline (Python-Modul `bpy`)
  - `human.py` Figuren (MakeHuman/MPFB, CC0), `sets.py` Orte, `shots.py` Einstellungen, `lib.py` Grundfunktionen
  - `dl.py` lädt Requisiten und Texturen von Poly Haven (CC0)
  - `mkvo.py`/`tts.py` Platzhalterstimme, `audio.py` Tonmischung, `post.py` Zwischenbilder, Farblook, Untertitel

Die Pfade zeigen auf den Arbeitsordner der Sitzung (`W` in `lib.py`) und müssen in einer neuen Sitzung angepasst werden. Requisiten und Einzelbilder liegen nicht im Repository.
