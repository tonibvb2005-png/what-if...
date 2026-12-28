"""Baut aus app/ und web/ die eigenständige Webseite im Ordner site/.

  python3 tools/build_site.py --vorschau                 zum Anschauen, mit Platzhaltern im Impressum
  python3 tools/build_site.py --adresse https://…/       zum Veröffentlichen, braucht web/angaben.json

web/angaben.json (Vorlage: web/angaben.beispiel.json) enthält Name und Anschrift und wird nicht eingecheckt.
Dieses Skript stellt nichts online.
"""
import argparse, hashlib, html, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP, WEB, OUT = ROOT / 'app', ROOT / 'web', ROOT / 'site'
FIELDS = ['name', 'strasse', 'ort', 'land', 'email']

ap = argparse.ArgumentParser()
ap.add_argument('--vorschau', action='store_true')
ap.add_argument('--adresse', default='')
a = ap.parse_args()

f = WEB / 'angaben.json'
info = json.loads(f.read_text('utf-8')) if f.exists() else {}
missing = [k for k in FIELDS if not str(info.get(k, '')).strip()]
if not a.vorschau:
    if missing:
        sys.exit('Es fehlen Angaben in web/angaben.json: ' + ', '.join(missing))
    if not re.fullmatch(r'https://[^\s"<>]+/', a.adresse):
        sys.exit('--adresse muss mit https:// beginnen und mit / enden')
url = a.adresse or 'http://localhost:8000/'

# site/ gehört nur diesem Skript: Ein fremder Ordner mit diesem Namen bleibt unberührt
if OUT.exists():
    if not (OUT / '.gebaut').exists():
        sys.exit('site/ stammt nicht von diesem Skript, bitte selbst prüfen')
    shutil.rmtree(OUT)
shutil.copytree(APP, OUT)
(OUT / '.gebaut').write_text('')
(OUT / '.nojekyll').write_text('')
shutil.copy(WEB / 'vorschau.jpg', OUT / 'vorschau.jpg')

CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'"
DESC = 'Kostenlose Bibel-App ohne Werbung und ohne Anmeldung: zwei Verse am Tag, die ganze Bibel, Gebete, Heilige und Antworten auf Glaubensfragen.'
head = f'''<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="description" content="{DESC}">
<link rel="canonical" href="{html.escape(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:title" content="Wort und Licht">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{html.escape(url)}">
<meta property="og:image" content="{html.escape(url)}vorschau.jpg">
<meta name="twitter:card" content="summary_large_image">
'''
index = (OUT / 'index.html').read_text('utf-8')
index, n = re.subn(r'<meta name="claude:search"[^>]*>\n', lambda m: head, index)
assert n == 1, 'Kopfbereich nicht gefunden'
(OUT / 'index.html').write_text(index, 'utf-8')

for name in ['impressum.html', 'datenschutz.html', '404.html']:
    t = (WEB / name).read_text('utf-8')
    for k in FIELDS:
        t = t.replace('{{' + k + '}}', html.escape(str(info.get(k) or f'[{k} fehlt noch]')))
    t = t.replace('{{start}}', html.escape(url if name == '404.html' and not a.vorschau else './'))
    assert '{{' not in t, name
    (OUT / name).write_text(t, 'utf-8')

# Jede Änderung ergibt einen neuen Speichernamen, damit alle die neue Fassung bekommen
h = hashlib.sha256()
for p in sorted(x for x in OUT.rglob('*') if x.is_file()):
    h.update(str(p.relative_to(OUT)).encode() + p.read_bytes())
sw = (OUT / 'sw.js').read_text('utf-8')
sw, n = re.subn(r"const C = '[^']*'", f"const C = 'wl-{h.hexdigest()[:10]}'", sw)
assert n == 1
(OUT / 'sw.js').write_text(sw, 'utf-8')

size = sum(p.stat().st_size for p in OUT.rglob('*') if p.is_file())
print(f'site/ ist fertig, {size / 1e6:.1f} MB', '(Vorschau, noch nicht zum Veröffentlichen)' if a.vorschau else 'für ' + url)
if missing:
    print('Im Impressum fehlen noch:', ', '.join(missing))
