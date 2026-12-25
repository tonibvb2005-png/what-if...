"""Wandelt die Zefania-XML der Allioli-Arndt-Bibel (1914) in die App-Daten um.
Aufruf: python3 -I tools/build_data.py <bibel.xml>"""
import json, os, random, re, sys
import xml.etree.ElementTree as ET
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# offensichtliche Tippfehler der Digitalisierung
FIX = {('1 Kor', 13, 13): ('Hoffnung Liebe', 'Hoffnung, Liebe'), ('Röm', 8, 38): ('gewiss, das weder', 'gewiss, dass weder')}
books, idx = {}, []
for b in ET.parse(sys.argv[1]).getroot().iter('BIBLEBOOK'):
    code, chapters = b.get('bsname').strip(), []
    for i, c in enumerate(b.findall('CHAPTER'), 1):
        assert int(c.get('cnumber')) == i, (code, i)
        vs = []
        for v in c.findall('VERS'):
            n, t = int(v.get('vnumber')), ' '.join(''.join(v.itertext()).split())
            if (code, i, n) in FIX:
                a, z = FIX[code, i, n]; assert a in t; t = t.replace(a, z)
            if t: vs.append([n, t])
        chapters.append(vs)
    books[code] = chapters
    idx.append([code, int(b.get('bnumber')), len(chapters)])
    with open(f'{ROOT}/app/data/bible/{b.get("bnumber")}.json', 'w', encoding='utf-8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False, separators=(',', ':')) for c in chapters) + '\n]\n')
verses = []
for ref in filter(None, map(str.strip, open(f'{ROOT}/tools/tagesverse.txt', encoding='utf-8'))):
    ref, _, part = ref.partition(' = ')  # nach „ = “ steht ein wörtlicher Ausschnitt
    b, c, a, z = re.match(r'(.+) (\d+),(\d+)(?:-(\d+))?$', ref).groups()
    d = dict(books[b][int(c) - 1])
    t = ' '.join(d[i] for i in range(int(a), int(z or a) + 1))
    t = re.sub(r'\[[^\]]*\]\s*|\s*\(vergl[^)]*\)', '', t)
    t = re.sub(r'^(Ein Psalm Davids[^.]*\.|Lobgesang Davids\.|Stufengesang\.)\s*', '', t)
    if part: assert part in t, ref; t = part
    t = re.sub(r'[,;:]$', '.', t); t = t[0].upper() + t[1:]
    if len(t) > 175: print('zu lang', ref, len(t)); continue
    verses.append([b, int(c), int(a), int(z or a), t])
random.Random(33).shuffle(verses)
if len(verses) % 2 == 0: verses.pop()
with open(f'{ROOT}/app/data/verses.json', 'w', encoding='utf-8') as f:
    f.write('[\n' + ',\n'.join(json.dumps(v, ensure_ascii=False) for v in verses) + '\n]\n')
print(len(idx), 'Bücher', len(verses), 'Tagesverse')
print(json.dumps(idx, ensure_ascii=False))
# dieselbe Versliste ins Widget schreiben, damit App und Widget immer denselben Vers zeigen
W = f'{ROOT}/widget/widget.js'
if os.path.exists(W):
    names = dict(re.findall(r"\['([^']+)',\d+,\d+,'([^']+)'\]", open(f'{ROOT}/app/content.js', encoding='utf-8').read()))
    def label(b, c, a, z):
        if b == 'Ps':
            c = c if c <= 8 or c >= 148 else 116 if c in (114, 115) else 147 if c >= 146 else c + 1
            assert (b, c) != ('Ps', 10)
        return (f'Psalm {c}' if b == 'Ps' else f'{names[b]} {c}') + f', {a}' + (f'–{z}' if z != a else '')
    rows = ',\n'.join('  ' + json.dumps([label(*v[:4]), v[4]], ensure_ascii=False) for v in verses)
    src = open(W, encoding='utf-8').read()
    src = re.sub(r'const VERSES = \[.*?\n\];', lambda m: f'const VERSES = [\n{rows}\n];', src, flags=re.S)
    open(W, 'w', encoding='utf-8').write(src)
