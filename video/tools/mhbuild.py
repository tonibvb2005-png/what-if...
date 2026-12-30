#!/usr/bin/env python3
"""Figuren aus dem MakeHuman-Grundmodell (CC0) bauen: Koerper mit Morph-Targets, angepasste Kleidung/Haare/Augen/Brauen/Wimpern,
Mixamo-Skelett mit Gewichten, Gesichts-Morphs (Blinzeln, Mund, Brauen). Ausgabe: assets/chars/<name>.json + Texturen.

Quellen (nicht im Repo, nach assets/mh_src/ kopieren):
  assets/mh_src/mpfb  = Datenordner von MPFB2 (github.com/makehumancommunity/mpfb2, src/mpfb/data)
  assets/mh_src/sys   = makehuman_system_assets_cc0.zip (static.makehumancommunity.org/assets/assetpacks)
Aufruf: python3 tools/mhbuild.py jonas|woman|all
"""
import numpy as np, json, gzip, os, sys, base64, math
from PIL import Image, ImageFilter, ImageOps, ImageChops

MP = 'assets/mh_src/mpfb'; SY = 'assets/mh_src/sys'; OUT = 'assets/chars'
SC = 0.1   # MakeHuman-Einheiten (dm) -> Meter

# ----------------------------------------------------------------------------- Laden
def load_obj(path):
    V, VT, F, FT, G = [], [], [], [], []; g = None
    for line in open(path, encoding='utf-8', errors='ignore'):
        if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('vt '): VT.append([float(x) for x in line.split()[1:3]])
        elif line.startswith('g '): g = line.split()[1] if len(line.split()) > 1 else None
        elif line.startswith('f '):
            ps = [p.split('/') for p in line.split()[1:]]
            F.append([int(p[0]) - 1 for p in ps]); FT.append([int(p[1]) - 1 if len(p) > 1 and p[1] else -1 for p in ps]); G.append(g)
    return np.array(V, float), np.array(VT, float) if VT else np.zeros((0, 2)), F, FT, G

def load_target(name):
    p = os.path.join(MP, 'targets', name + '.target.gz')
    if not os.path.exists(p): print('  (fehlt)', name); return None, None
    I, D = [], []
    for line in gzip.open(p, 'rt'):
        if not line.strip() or line[0] == '#': continue
        a = line.split(); I.append(int(a[0])); D.append([float(x) for x in a[1:4]])
    return np.array(I, dtype=np.int64), np.array(D, float).reshape(-1, 3)

MACRO = json.load(open(os.path.join(MP, 'targets/macrodetails/macro.json')))['macrotargets']
def comps(name, v):
    out = []
    for p in MACRO[name]['parts']:
        if p['lowest'] < v < p['highest']:
            t = (v - p['lowest']) / (p['highest'] - p['lowest'])
            if p['low']: out.append([p['low'], 1 - t])
            if p['high']: out.append([p['high'], t])
    return out

def macro_stack(m):
    C = {k: comps(k, m[k]) for k in ['gender', 'age', 'muscle', 'weight', 'proportions', 'height', 'cupsize', 'firmness']}; T = []
    for race, rw in m['race'].items():
        for a in C['age']:
            for g in C['gender']: T.append([f'macrodetails/{race}-{g[0]}-{a[0]}', rw * g[1] * a[1]])
    for g in C['gender']:
        for a in C['age']:
            for mu in C['muscle']:
                for w in C['weight']:
                    T.append([f'macrodetails/universal-{g[0]}-{a[0]}-{mu[0]}-{w[0]}', g[1] * a[1] * mu[1] * w[1]])
                    for h in C['height']: T.append([f'macrodetails/height/{g[0]}-{a[0]}-{mu[0]}-{w[0]}-{h[0]}', g[1] * a[1] * mu[1] * w[1] * h[1]])
                    for pr in C['proportions']:
                        if '-baby-' not in f'-{a[0]}-': T.append([f'macrodetails/proportions/{g[0]}-{a[0]}-{mu[0]}-{w[0]}-{pr[0]}', g[1] * a[1] * mu[1] * w[1] * pr[1]])
                    if g[0] == 'female':
                        for c in C['cupsize']:
                            for f in C['firmness']:
                                n = f'breast/female-{a[0]}-{mu[0]}-{w[0]}-{c[0]}-{f[0]}'
                                if 'averagecup-averagefirmness' not in n: T.append([n, g[1] * a[1] * mu[1] * w[1] * c[1] * f[1]])
    return [t for t in T if t[1] > 0.01]

def apply_targets(V, stack):
    V = V.copy()
    for n, w in stack:
        I, D = load_target(n)
        if I is not None: V[I] += w * D
    return V

# ----------------------------------------------------------------------------- Proxy (Kleidung, Haare, Augen ...) anpassen
def load_mhclo(path):
    d = os.path.dirname(path); refs, dele, meta = [], set(), {'scale': {}}; mode = None
    for line in open(path, encoding='utf-8', errors='ignore'):
        s = line.strip()
        if not s or s[0] == '#': continue
        a = s.split()
        if a[0] == 'verts': mode = 'v'; continue
        if a[0] == 'delete_verts': mode = 'd'; continue
        if a[0] in ('x_scale', 'y_scale', 'z_scale'): meta['scale'][a[0][0]] = (int(a[1]), int(a[2]), float(a[3])); continue
        if a[0] in ('obj_file', 'material', 'name', 'z_depth'): meta[a[0]] = a[1]; continue
        if mode == 'v' and a[0].lstrip('-').isdigit():
            if len(a) >= 9: refs.append(([int(a[0]), int(a[1]), int(a[2])], [float(a[3]), float(a[4]), float(a[5])], [float(a[6]), float(a[7]), float(a[8])]))
            else: refs.append(([int(a[0]), int(a[0]), int(a[0])], [1, 0, 0], [0, 0, 0]))
        elif mode == 'd':
            i = 0
            while i < len(a):
                if i + 2 < len(a) and a[i + 1] == '-': dele.update(range(int(a[i]), int(a[i + 2]) + 1)); i += 3
                else: dele.add(int(a[i])); i += 1
    obj = load_obj(os.path.join(d, meta['obj_file']))
    return {'refs': refs, 'del': dele, 'meta': meta, 'obj': obj, 'dir': d}

def fit(P, V):
    I = np.array([r[0] for r in P['refs']]); W = np.array([r[1] for r in P['refs']]); O = np.array([r[2] for r in P['refs']])
    s = np.ones(3)
    for k, ax in (('x', 0), ('y', 1), ('z', 2)):
        if k in P['meta']['scale']: a, b, den = P['meta']['scale'][k]; s[ax] = abs(V[a, ax] - V[b, ax]) / den
    return (V[I] * W[:, :, None]).sum(1) + O * s

def proxy_weights(P, Wb):
    I = np.array([r[0] for r in P['refs']]); W = np.array([r[1] for r in P['refs']])
    return (Wb[I] * W[:, :, None]).sum(1)

# ----------------------------------------------------------------------------- Skelett (Mixamo-Namen) + Gewichte
def skeleton(V, groups_verts):
    rig = json.load(open(os.path.join(MP, 'rigs/standard/rig.mixamo.json')))['bones']
    def pos(spec):
        if spec['strategy'] == 'CUBE': idx = groups_verts[spec['cube_name']]
        else: idx = spec['vertex_indices']
        return V[idx].mean(0) * SC
    bones = {}
    for k, b in rig.items():
        n = k.replace('mixamorig:', ''); bones[n] = {'name': n, 'head': pos(b['head']), 'tail': pos(b['tail']), 'parent': b['parent'].replace('mixamorig:', '') or None}
    # Endknochen fuer Finger/Kopf/Zehen (Richtung)
    extra = []
    for n, b in list(bones.items()):
        for fn in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            if n.endswith(f'Hand{fn}3'): extra.append({'name': n[:-1] + '4', 'head': b['tail'], 'tail': b['tail'], 'parent': n})
        if n == 'Head': extra.append({'name': 'HeadTop_End', 'head': b['tail'], 'tail': b['tail'], 'parent': 'Head'})
        if n.endswith('ToeBase'): extra.append({'name': n.replace('ToeBase', 'Toe_End'), 'head': b['tail'], 'tail': b['tail'], 'parent': n})
    for e in extra: bones[e['name']] = e
    # Reihenfolge: Eltern vor Kindern
    order, seen = [], set()
    def add(n):
        if n in seen: return
        p = bones[n]['parent']
        if p: add(p)
        seen.add(n); order.append(n)
    for n in bones: add(n)
    return [{'name': n, 'pos': [round(float(x), 5) for x in bones[n]['head']], 'parent': bones[n]['parent']} for n in order]

def base_weights(nv, bones):
    W = json.load(open(os.path.join(MP, 'rigs/standard/weights.mixamo.json')))['weights']; names = [b['name'] for b in bones]; idx = {n: i for i, n in enumerate(names)}
    M = np.zeros((nv, len(names)), np.float32)
    for k, lst in W.items():
        n = k.replace('mixamorig:', '')
        if n not in idx: continue
        for v, w in lst:
            if v < nv: M[v, idx[n]] += w
    return M

def top4(M):
    I = np.argsort(-M, 1)[:, :4]; Wt = np.take_along_axis(M, I, 1); Wt[Wt < 0.01] = 0; s = Wt.sum(1, keepdims=True); s[s == 0] = 1
    Wt = Wt / s; I[Wt == 0] = I[:, :1].repeat(4, 1)[Wt == 0]
    return I.astype(np.uint16), Wt.astype(np.float32)

# ----------------------------------------------------------------------------- Mesh aufbereiten (Dreiecke, UV-Naehte, Normalen)
def build(Vpos, VT, F, FT, keep=None, flipv=False):
    """Gibt Vertex-Liste (Positions-Index, UV) und Dreiecke zurueck; keep = Maske erlaubter Flaechen."""
    key = {}; pi, uv, tri = [], [], []
    for fi, (f, ft) in enumerate(zip(F, FT)):
        if keep is not None and not keep[fi]: continue
        ids = []
        for v, t in zip(f, ft):
            k = (v, t)
            if k not in key: key[k] = len(pi); pi.append(v); uv.append(VT[t] if t >= 0 and len(VT) else (0, 0))
            ids.append(key[k])
        for j in range(1, len(ids) - 1): tri.append([ids[0], ids[j], ids[j + 1]])
    pi = np.array(pi); uv = np.array(uv, float); tri = np.array(tri, np.int64)
    return pi, uv, tri

def vnormals_pos(P, pi, tri):
    """Glatte Normalen ueber Positionen (UV-Naehte teilen die Normale)."""
    n = np.zeros((P.shape[0], 3)); a, b, c = P[pi[tri[:, 0]]], P[pi[tri[:, 1]]], P[pi[tri[:, 2]]]; fn = np.cross(b - a, c - a)
    for k in range(3): np.add.at(n, pi[tri[:, k]], fn)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; return n[pi]

def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

# ----------------------------------------------------------------------------- Texturen (Cartoon-Aufbereitung)
def tex_cloth(src_dir, base, tint, out, detail=0.35, ao_k=1.0, blur=1.2):
    """Flaechenfarbe * Faltenschatten (AO) + etwas Struktur aus der Originaltextur, leicht weichgezeichnet."""
    d = Image.open(os.path.join(src_dir, base + '_diffuse.png')).convert('RGB'); S = d.size
    lum = np.asarray(ImageOps.grayscale(d).filter(ImageFilter.GaussianBlur(blur)), float) / 255.0
    aop = os.path.join(src_dir, base + '_ao.png')
    ao = np.asarray(ImageOps.grayscale(Image.open(aop).resize(S)).filter(ImageFilter.GaussianBlur(blur)), float) / 255.0 if os.path.exists(aop) else np.ones(lum.shape)
    m = np.median(lum); det = np.clip(lum / (m + 1e-6), 0.6, 1.4) ** detail
    c = np.array(tint, float)[None, None, :] * (ao[..., None] ** ao_k) * det[..., None]
    Image.fromarray(np.clip(c * 255, 0, 255).astype(np.uint8)).resize((min(S[0], 1024), min(S[1], 1024)), Image.LANCZOS).save(out)

def tex_suit02(src_dir, shirt_tint, out, jeans_k=(0.82, 0.86, 0.95)):
    """male_casualsuit02: oben Shirt (umgefaerbt, Logo/Zierstreifen entfernt, Falten aus AO), unten Jeans (Originalstruktur, etwas dunkler)."""
    d = np.asarray(Image.open(os.path.join(src_dir, 'male_casualsuit02_diffuse.png')).convert('RGB'), float) / 255.0; H, W = d.shape[:2]
    ao = np.asarray(ImageOps.grayscale(Image.open(os.path.join(src_dir, 'male_casualsuit02_ao.png')).resize((W, H))), float) / 255.0
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    jeans = (xx < 0.72) & (yy > 0.4)
    lum = d.mean(2); r, g, b = d[..., 0], d[..., 1], d[..., 2]
    deco = (r > b * 0.9) | ((lum > 0.5) & ~jeans)              # orange Streifen, weisses Logo
    med = np.median(lum[~jeans & ~deco]); L = np.where(deco, med, lum)
    L = np.asarray(Image.fromarray((np.clip(L, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.0)), float) / 255.0
    det = np.clip(L / med, 0.75, 1.25) ** 0.5
    shirt = np.array(shirt_tint)[None, None, :] * (ao[..., None] ** 1.1) * det[..., None]
    jn = np.asarray(Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), float) / 255.0
    jn = (jn * np.array(jeans_k)[None, None, :]) ** 1.08
    o = np.where(jeans[..., None], jn, shirt)
    Image.fromarray(np.clip(o * 255, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(out)

def tex_skin(skin_rgb, lip_rgb, out, src='skins/young_caucasian_male/young_lightskinned_male_diffuse.png'):
    """Cartoon-Haut: flache Hautfarbe, Lippen/Mundinneres aus der Vorlage als Farbflaechen, ganz leichte grobe Helligkeitsverlaeufe."""
    d = np.asarray(Image.open(os.path.join(SY, src)).convert('RGB').resize((1024, 1024), Image.LANCZOS), float) / 255.0; H, W = d.shape[:2]
    q = d[..., 1] / (d[..., 0] + 1e-3); yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    box = (xx > 0.888) & (xx < 0.955) & (yy > 0.475) & (yy < 0.555)
    lips = np.clip((0.72 - q) / 0.06, 0, 1) * box
    inner = np.clip((0.62 - q) / 0.08, 0, 1) * ((yy > 0.8) & (xx > 0.7) | (xx < 0.2))
    lips = np.asarray(Image.fromarray((lips * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.0)), float) / 255.0
    lum = d.mean(2); low = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18)), float) / 255.0
    shade = np.ones_like(low)
    c = np.array(skin_rgb)[None, None, :] * shade[..., None]
    c = c * (1 - lips[..., None]) + np.array(lip_rgb)[None, None, :] * lips[..., None]
    c = c * (1 - inner[..., None]) + np.array([0.45, 0.16, 0.16])[None, None, :] * inner[..., None]
    Image.fromarray(np.clip(c * 255, 0, 255).astype(np.uint8)).save(out)

def tex_copy_nrm(src_dir, base, out):
    p = os.path.join(src_dir, base + '_normal.png')
    if not os.path.exists(p): return False
    Image.open(p).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(out); return True

def tex_alpha(src, tint, out, gamma=0.6, grow=0, blur=0.0):
    """Haare/Brauen/Wimpern: Alpha der Vorlage (grow = Alpha verdicken -> kraeftige Cartoon-Form), Farbe = Ton * Helligkeitsstruktur."""
    im = Image.open(src).convert('RGBA')
    if grow: r, g, b, al = im.split(); al = al.filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.GaussianBlur(grow * 0.3)); im = Image.merge('RGBA', (r, g, b, al))
    if blur: r, g, b, al = im.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.GaussianBlur(blur)); im = Image.merge('RGBA', (*rgb.split(), al))
    a = np.asarray(im, float) / 255.0; lum = a[..., :3].mean(2)
    m = np.percentile(lum[a[..., 3] > 0.5], 60) if (a[..., 3] > 0.5).any() else 0.5
    det = np.clip(lum / (m + 1e-6), 0.5, 1.5) ** gamma
    c = np.array(tint, float)[None, None, :] * det[..., None]
    o = np.dstack([np.clip(c, 0, 1), a[..., 3:4]]); Image.fromarray((o * 255).astype(np.uint8)).save(out)

# ----------------------------------------------------------------------------- Figur bauen
EXPR = {  # Gesichts-Morphs aus den MakeHuman-"face units"
    'blinkL': [('eye-left-closure', 1.0)], 'blinkR': [('eye-right-closure', 1.0)],
    'open': [('mouth-open', 1.0)], 'smile': [('mouth-corner-puller', 0.8)], 'sad': [('mouth-depression', 0.8)],
    'browUp': [('eyebrows-left-up', 1.0), ('eyebrows-right-up', 1.0)], 'browIn': [('eyebrows-left-inner-up', 1.0), ('eyebrows-right-inner-up', 1.0)],
    'browDown': [('eyebrows-left-down', 1.0), ('eyebrows-right-down', 1.0)], 'wide': [('eye-left-opened-up', 1.0), ('eye-right-opened-up', 1.0)],
    'squint': [('eye-left-slit', 0.8), ('eye-right-slit', 0.8)],
    'round': [('mouth-pursing', 0.7), ('mouth-protusion', 0.3)], 'wideM': [('mouth-retraction', 0.6)], 'part': [('mouth-parling', 0.6)],
}

def make(name, macro, details, parts, skin_tex, out_tex):
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    V0, VT, F, FT, G = load_obj(os.path.join(MP, '3dobjs/base.obj')); nv = len(V0)
    V = apply_targets(V0, macro_stack(macro) + details)
    bodyv = sorted({v for f, g in zip(F, G) if g == 'body' for v in f}); V[:, 1] -= V[bodyv, 1].min()   # Fusssohle auf y = 0
    gv = {}
    for f, g in zip(F, G):
        if g and g.startswith('joint-'): gv.setdefault(g, set()).update(f)
    gv = {k: sorted(v) for k, v in gv.items()}
    bones = skeleton(V, gv); Wb = base_weights(nv, bones)
    # Proxies laden und anpassen
    P = {k: load_mhclo(os.path.join(SY, p['file'])) for k, p in parts.items() if 'file' in p}
    dele = set()
    for k, p in parts.items():
        if 'file' in p and p.get('delete', True): dele |= P[k]['del']
    meshes = []
    # Gesichts-Morph-Deltas auf dem Grundmodell
    EX = {}
    for en, lst in EXPR.items():
        D = np.zeros_like(V)
        for tn, w in lst:
            I, Dd = load_target('expression/units/caucasian/' + tn)
            if I is not None: D[I] += w * Dd
        EX[en] = D
    # --- Koerper
    keep = np.array([(g == 'body') and not any(v in dele for v in f) for f, g in zip(F, G)])
    pi, uv, tri = build(V, VT, F, FT, keep)
    si, sw = top4(Wb[pi]); n = vnormals_pos(V * SC, pi, tri)
    morphs = {}
    for en, D in EX.items():
        d = (D[pi] * SC).astype(np.float32)
        if np.abs(d).max() > 1e-6: morphs[en] = b64(d)
    meshes.append({'name': 'body', 'kind': 'skin', 'pos': b64((V[pi] * SC).astype(np.float32)), 'nrm': b64(n.astype(np.float32)), 'uv': b64(uv.astype(np.float32)),
                   'si': b64(si), 'sw': b64(sw), 'idx': b64(tri.astype(np.uint32)), 'morphs': morphs, 'tex': skin_tex(os.path.join(OUT, name))})
    # --- Proxies
    for k, p in parts.items():
        if 'gen' in p:
            Vg, uvg, trig, Wg = p['gen'](V, F, G, Wb, bones); si, sw = top4(Wg); n = vnormals_pos(Vg * SC, np.arange(len(Vg)), trig)
            m = {'name': k, 'kind': p['kind'], 'pos': b64((Vg * SC).astype(np.float32)), 'nrm': b64(n.astype(np.float32)), 'uv': b64(uvg.astype(np.float32)),
                 'si': b64(si), 'sw': b64(sw), 'idx': b64(trig.astype(np.uint32)), 'tex': p['tex'](None, os.path.join(OUT, name))}
            meshes.append(m); continue
        Q = P[k]; Vp = fit(Q, V); Vq, VTq, Fq, FTq, Gq = Q['obj']
        if len(Vq) != len(Vp): print('  !', k, len(Vq), len(Vp))
        pi, uv, tri = build(Vp, VTq, Fq, FTq)
        if p.get('drop_low'):   # unteres Teilstueck (z.B. Rock des Kostuems) entfernen
            par = np.arange(len(pi))
            def fd(a):
                while par[a] != a: par[a] = par[par[a]]; a = par[a]
                return a
            for t_ in tri:
                for q in (1, 2):
                    ra, rb = fd(t_[0]), fd(t_[q])
                    if ra != rb: par[ra] = rb
            # gleiche Position = verbunden (UV-Naehte)
            pos2 = {}
            for i_, v_ in enumerate(pi):
                if v_ in pos2:
                    ra, rb = fd(i_), fd(pos2[v_])
                    if ra != rb: par[ra] = rb
                else: pos2[v_] = i_
            root = np.array([fd(i_) for i_ in range(len(pi))]); comps_ = {}
            for r_ in set(root): comps_[r_] = Vp[pi[root == r_], 1].mean()
            low = min(comps_, key=comps_.get); keep_t = root[tri[:, 0]] != low; tri = tri[keep_t]
            CTX['hem_y'] = float(Vp[pi[np.unique(tri)], 1].min()); print('  Saum', k, CTX['hem_y'], 'Teile', len(comps_))
        if p['kind'] == 'lash':
            c = Vp[pi][tri].mean(1); keep_t = np.zeros(len(tri), bool)
            for sgn in (1, -1):
                m_ = np.sign(c[:, 0]) == sgn; ym = np.median(Vp[pi][np.sign(Vp[pi][:, 0]) == sgn][:, 1]); keep_t |= m_ & (c[:, 1] > ym)
            tri = tri[keep_t]
        Wq = proxy_weights(Q, Wb); si, sw = top4(Wq[pi]); n = vnormals_pos(Vp * SC, pi, tri)
        m = {'name': k, 'kind': p['kind'], 'pos': b64((Vp[pi] * SC).astype(np.float32)), 'nrm': b64(n.astype(np.float32)), 'uv': b64(uv.astype(np.float32)),
             'si': b64(si), 'si_': None, 'sw': b64(sw), 'idx': b64(tri.astype(np.uint32))}
        m.pop('si_')
        if p.get('morph'):
            mm = {}
            for en, D in EX.items():
                d = ((fit(Q, V + D) - Vp)[pi] * SC).astype(np.float32)
                if np.abs(d).max() > 1e-6: mm[en] = b64(d)
            m['morphs'] = mm
        if 'tex' in p: m['tex'] = p['tex'](Q['dir'], os.path.join(OUT, name));
        if 'nmap' in p: m['nmap'] = p['nmap'](Q['dir'], os.path.join(OUT, name))
        if 'color' in p: m['color'] = p['color']
        for kk in ('alpha', 'line', 'side'):
            if kk in p: m[kk] = p[kk]
        if p['kind'] == 'eyes':   # Augenmittelpunkte (fuer Blickrichtung)
            Pm = Vp * SC; L = Pm[Pm[:, 0] > 0]; R = Pm[Pm[:, 0] < 0]
            m['centers'] = [[float(x) for x in (L.min(0) + L.max(0)) / 2], [float(x) for x in (R.min(0) + R.max(0)) / 2]]
        meshes.append(m)
    out = {'format': 'mh1', 'bones': bones, 'meshes': meshes}
    with open(os.path.join(OUT, name + '.json'), 'w') as fh: json.dump(out, fh)
    print('->', os.path.join(OUT, name + '.json'), 'Kopf', bones[[b['name'] for b in bones].index('Head')]['pos'])

CTX = {}

def gen_skirt(y_top_rel=0.47, hem=0.045, flare=0.55, nseg=96, nring=40, seed=3):
    """Langer Rock als eigenes Netz: Huelle um Becken+Beine (Stuetzfunktion), nach unten ausgestellt, mit echten Faltenwuerfen."""
    def g(V, F, Gr, Wb, bones):
        rng = np.random.default_rng(seed)
        bodyv = np.array(sorted({v for f, gg in zip(F, Gr) if gg == 'body' for v in f}))
        names = [b['name'] for b in bones]; arm = [i for i, b in enumerate(names) if 'Arm' in b or 'Hand' in b or 'Shoulder' in b]
        armw = Wb[bodyv][:, arm].sum(1); B = V[bodyv[armw < 0.05]]
        Ht = V[bodyv, 1].max(); y0 = CTX['hem_y'] + 0.6 if 'hem_y' in CTX else Ht * y_top_rel; y1 = Ht * hem
        cz = B[(B[:, 1] > y0 - 0.5) & (B[:, 1] < y0 + 0.5), 2].mean(); cx = 0.0
        th = np.linspace(0, 2 * np.pi, nseg, endpoint=False); D = np.stack([np.sin(th), np.cos(th)], 1)     # (x, z)
        ys = np.linspace(y0, y1, nring)
        # Faltenmuster: wenige breite Bahnen + feinere, nach unten staerker
        ph = rng.uniform(0, 6.28, 4); kf = [5, 7, 11, 17]
        R = np.zeros((nring, nseg))
        for i, y in enumerate(ys):
            sel = B[(B[:, 1] < y + 0.6) & (B[:, 1] > y - 0.6)] if i < 4 else B[(B[:, 1] < y0) & (B[:, 1] > y - 0.3)]
            P2 = sel[:, [0, 2]] - [cx, cz]; R[i] = (P2 @ D.T).max(0)
        R = np.maximum.accumulate(R, 0)              # nach unten nie enger
        for i in range(nring):                       # glaetten um den Umfang
            for _ in range(6): R[i] = (np.roll(R[i], 1) + 2 * R[i] + np.roll(R[i], -1)) / 4
        tt = (ys - y0) / (y1 - y0)
        R += (0.03 + flare * tt ** 1.3)[:, None]
        fold = sum(a * np.sin(k * th[None, :] + p_ + 0.6 * np.sin(tt[:, None] * 3 + j)) for j, (a, k, p_) in enumerate(zip([0.5, 0.35, 0.2, 0.1], kf, ph)))
        R *= 1 + 0.07 * (0.25 + tt[:, None]) * fold
        R[0] = R[0] * 0.98                          # Bund sitzt eng
        Vs = np.zeros((nring, nseg + 1, 3)); thc = np.append(th, 2 * np.pi); Rc = np.concatenate([R, R[:, :1]], 1)
        Vs[..., 0] = cx + np.sin(thc)[None] * Rc; Vs[..., 2] = cz + np.cos(thc)[None] * Rc; Vs[..., 1] = ys[:, None]
        hemw = 0.04 * np.sin(thc * 3 + 1.0) + 0.03 * np.sin(thc * 7)     # unregelmaessiger Saum
        Vs[-1, :, 1] += hemw; Vs[-2, :, 1] += hemw * 0.5
        Vg = Vs.reshape(-1, 3); uv = np.stack(np.meshgrid(thc / (2 * np.pi), 1 - tt), -1).reshape(-1, 2)
        tri = []
        W_ = nseg + 1
        for i in range(nring - 1):
            for j in range(nseg):
                a = i * W_ + j; b = a + 1; c = a + W_; d = c + 1; tri += [[a, c, b], [b, c, d]]
        tri = np.array(tri)
        # Gewichte: naechste Koerperpunkte (Becken), nach unten zunehmend Becken statt Beine (Rock flattert nicht mit)
        from numpy.linalg import norm
        BB = V[bodyv]; Wbb = Wb[bodyv]; hips = names.index('Hips'); Wg = np.zeros((len(Vg), Wb.shape[1]))
        top_ring = BB[np.abs(BB[:, 1] - y0) < 0.4]; Wtop = Wbb[np.abs(BB[:, 1] - y0) < 0.4]
        for vi, p_ in enumerate(Vg):
            d_ = norm(top_ring - [p_[0], y0, p_[2]], axis=1); k = np.argsort(d_)[:8]; w = 1 / (d_[k] + 1e-3); Wg[vi] = (Wtop[k] * w[:, None]).sum(0) / w.sum()
        return Vg, uv, tri, Wg
    return g

def tex_gown(out, base=(0.76, 0.75, 0.71), seed=5):
    """Stoff des Kleides: schmutziges Weiss, senkrechte Bahnen, Saum und Flecken dunkler."""
    rng = np.random.default_rng(seed); H = W = 512
    n = rng.normal(size=(6, 40)); n = np.asarray(Image.fromarray(((n - n.min()) / (np.ptp(n)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), float) / 255
    yy = np.linspace(0, 1, H)[:, None]
    lum = 0.93 + 0.07 * n - 0.25 * np.clip((0.12 - yy) / 0.12, 0, 1)   # v=0 = Saum (dunkler, schmutzig)
    c = np.array(base)[None, None, :] * lum[..., None]
    Image.fromarray(np.clip(c * 255, 0, 255).astype(np.uint8)).save(out)

def woman():
    nm = 'woman'; od = os.path.join(OUT, nm); os.makedirs(od, exist_ok=True)
    def blouse(d, o): tex_cloth(d, 'female_elegantsuit01', (0.85, 0.84, 0.80), os.path.join(o, 'blouse.png'), detail=0.0, ao_k=1.2, blur=1.5); return 'assets/chars/woman/blouse.png'
    def blouse_n(d, o): return 'assets/chars/woman/blouse_n.png' if tex_copy_nrm(d, 'female_elegantsuit01', os.path.join(o, 'blouse_n.png')) else None
    def skirt(d, o): tex_gown(os.path.join(o, 'gown.png')); return 'assets/chars/woman/gown.png'
    def hair(d, o): tex_alpha(os.path.join(d, 'long01_diffuse.png'), (0.05, 0.045, 0.045), os.path.join(o, 'hair.png'), gamma=0.5, blur=2.0); return 'assets/chars/woman/hair.png'
    def brow(d, o): tex_alpha(os.path.join(d, 'eyebrow001.png'), (0.08, 0.07, 0.07), os.path.join(o, 'brow.png'), 0.15, grow=0); return 'assets/chars/woman/brow.png'
    def lash(d, o): tex_alpha(os.path.join(d, 'eyelashes01.png'), (0.03, 0.03, 0.03), os.path.join(o, 'lash.png'), 0.1, grow=5); return 'assets/chars/woman/lash.png'
    def eye(d, o):   # fast schwarze Iris, graue Lederhaut
        a = np.asarray(Image.open(os.path.join(SY, 'eyes/materials/brown_eye.png')).convert('RGBA'), float); rgb = a[..., :3]
        sat = rgb.max(2) - rgb.min(2); iris = np.clip((sat - 25) / 30, 0, 1)[..., None]
        rgb = rgb * (1 - iris) * np.array([0.78, 0.78, 0.76]) + iris * 12
        Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a[..., 3:]]).astype(np.uint8)).save(os.path.join(o, 'eye.png')); return 'assets/chars/woman/eye.png'
    macro = {'gender': 0.0, 'age': 0.45, 'muscle': 0.3, 'weight': 0.3, 'proportions': 0.6, 'height': 0.6, 'cupsize': 0.4, 'firmness': 0.5, 'race': {'caucasian': 1.0}}
    parts = {'blouse': {'file': 'clothes/female_elegantsuit01/female_elegantsuit01.mhclo', 'kind': 'cloth', 'tex': blouse, 'nmap': blouse_n, 'drop_low': True},
             'gown': {'gen': gen_skirt(), 'kind': 'cloth', 'tex': skirt},
             'hair': {'file': 'hair/long01/long01.mhclo', 'kind': 'hair', 'tex': hair, 'alpha': True, 'delete': False},
             'brows': {'file': 'eyebrows/eyebrow001/eyebrow001.mhclo', 'kind': 'brow', 'tex': brow, 'alpha': True, 'morph': True, 'delete': False},
             'lashes': {'file': 'eyelashes/eyelashes01/eyelashes01.mhclo', 'kind': 'lash', 'tex': lash, 'alpha': True, 'morph': True, 'delete': False},
             'eyes': {'file': 'eyes/high-poly/high-poly.mhclo', 'kind': 'eyes', 'tex': eye, 'delete': False},
             'teeth': {'file': 'teeth/teeth_base/teeth_base.mhclo', 'kind': 'mouth', 'color': [0.75, 0.72, 0.62], 'morph': True, 'delete': False},
             'tongue': {'file': 'tongue/tongue01/tongue01.mhclo', 'kind': 'mouth', 'color': [0.40, 0.22, 0.24], 'morph': True, 'delete': False}}
    det = [['head/head-oval', 0.6], ['eyes/l-eye-scale-incr', 0.2], ['eyes/r-eye-scale-incr', 0.2]]
    def skin(o): tex_skin((0.80, 0.80, 0.78), (0.58, 0.50, 0.52), os.path.join(o, 'skin.png'), src='skins/young_caucasian_female/young_lightskinned_female_diffuse.png'); return 'assets/chars/woman/skin.png'
    make(nm, macro, det, parts, skin, od)

def T(f): return lambda d, o: f(d, o)
def rel(o, p): return os.path.relpath(p, 'assets/..')

def jonas():
    nm = 'jonas'; od = os.path.join(OUT, nm)
    def shirt(d, o): tex_suit02(d, (0.16, 0.38, 0.35), os.path.join(o, 'cloth.png')); return 'assets/chars/jonas/cloth.png'
    def shirt_n(d, o): return 'assets/chars/jonas/cloth_n.png' if tex_copy_nrm(d, 'male_casualsuit02', os.path.join(o, 'cloth_n.png')) else None
    def hair(d, o): tex_alpha(os.path.join(d, 'short02_diffuse.png'), (0.20, 0.13, 0.085), os.path.join(o, 'hair.png'), gamma=0.35, blur=3.0); return 'assets/chars/jonas/hair.png'
    def brow(d, o): tex_alpha(os.path.join(d, 'eyebrow001.png'), (0.16, 0.09, 0.06), os.path.join(o, 'brow.png'), 0.15, grow=9); return 'assets/chars/jonas/brow.png'
    def lash(d, o): tex_alpha(os.path.join(d, 'eyelashes01.png'), (0.07, 0.045, 0.035), os.path.join(o, 'lash.png'), 0.1, grow=5); return 'assets/chars/jonas/lash.png'
    def eye(d, o):
        im = Image.open(os.path.join(SY, 'eyes/materials/brown_eye.png')).convert('RGBA'); im.save(os.path.join(o, 'eye.png')); return 'assets/chars/jonas/eye.png'
    def shoe(d, o): tex_cloth(d, 'shoes01', (0.85, 0.85, 0.82), os.path.join(o, 'shoe.png'), detail=0.4); return 'assets/chars/jonas/shoe.png'
    os.makedirs(od, exist_ok=True)
    macro = {'gender': 1.0, 'age': 0.36, 'muscle': 0.5, 'weight': 0.42, 'proportions': 0.6, 'height': 0.5, 'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 1.0}}
    parts = {'cloth': {'file': 'clothes/male_casualsuit02/male_casualsuit02.mhclo', 'kind': 'cloth', 'tex': shirt, 'nmap': shirt_n},
             'shoes': {'file': 'clothes/shoes01/shoes01.mhclo', 'kind': 'cloth', 'tex': shoe},
             'hair': {'file': 'hair/short02/short02.mhclo', 'kind': 'hair', 'tex': hair, 'alpha': True, 'delete': False},
             'brows': {'file': 'eyebrows/eyebrow001/eyebrow001.mhclo', 'kind': 'brow', 'tex': brow, 'alpha': True, 'morph': True, 'delete': False},
             'lashes': {'file': 'eyelashes/eyelashes01/eyelashes01.mhclo', 'kind': 'lash', 'tex': lash, 'alpha': True, 'morph': True, 'delete': False},
             'eyes': {'file': 'eyes/high-poly/high-poly.mhclo', 'kind': 'eyes', 'tex': eye, 'delete': False},
             'teeth': {'file': 'teeth/teeth_base/teeth_base.mhclo', 'kind': 'mouth', 'color': [0.92, 0.9, 0.84], 'morph': True, 'delete': False},
             'tongue': {'file': 'tongue/tongue01/tongue01.mhclo', 'kind': 'mouth', 'color': [0.62, 0.28, 0.28], 'morph': True, 'delete': False}}
    det = [['eyes/l-eye-scale-incr', 0.45], ['eyes/r-eye-scale-incr', 0.45], ['head/head-oval', 0.5], ['head/head-age-decr', 0.4]]
    def skin(o): tex_skin((0.93, 0.70, 0.56), (0.80, 0.47, 0.42), os.path.join(o, 'skin.png')); return 'assets/chars/jonas/skin.png'
    make(nm, macro, det, parts, skin, od)

if __name__ == '__main__':
    w = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if w in ('jonas', 'all'): jonas()
    if w in ('woman', 'all'): woman()
