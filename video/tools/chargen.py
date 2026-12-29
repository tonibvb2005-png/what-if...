#!/usr/bin/env python3
"""Eigene Cartoon-Figuren fuer Folge 22 (Stil wie die Referenzvideos: weiche, klare Formen,
leicht vergroesserter Kopf, saubere Haende mit Fingern, Kleidung als eigene Schicht).

Jede Figur wird aus vielen weich verschmolzenen Grundformen (Signed Distance Fields) modelliert,
mit Marching Cubes in ein Netz verwandelt, vereinfacht, eingefaerbt und an ein Skelett gebunden
(Gewichte aus dem Abstand zu den Formen, die zu einem Knochen gehoeren).
Ausgabe: assets/chars/<name>.json (Knochen + Netze), wird von src/ep22/toon.js geladen.

  python3 tools/chargen.py jonas      # oder: woman, all
"""
import sys, json, base64, math, time
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

# ----------------------------------------------------------------------------- Grundformen
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

class Prim:
    """Eine Form: Abstand d(p) fuer (N,3)-Punkte; bone = Knochen fuer die Gewichte; k = Verschmelzungsradius."""
    def __init__(self, bone, k=0.02, mat=None, sub=False, tag=None, inter=False):
        self.bone, self.k, self.mat, self.sub, self.tag, self.inter = bone, k, mat, sub, tag, inter
    def bbox(self): raise NotImplementedError

class Plane(Prim):   # Halbraum n.p + o <= 0 ist innen (fuer Schnitt mit inter=True)
    def __init__(self, n, o, **kw):
        super().__init__(**kw); self.n = nrm(n); self.o = o
    def d(self, p): return p @ self.n + self.o
    def bbox(self): return np.array([-9.0] * 3), np.array([9.0] * 3)

class RCone(Prim):   # abgerundeter Kegel zwischen a (Radius r1) und b (Radius r2)
    def __init__(self, a, b, r1, r2=None, **kw):
        super().__init__(**kw); self.a = np.array(a, float); self.b = np.array(b, float); self.r1 = r1; self.r2 = r1 if r2 is None else r2
    def d(self, p):
        a, b, r1, r2 = self.a, self.b, self.r1, self.r2
        ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1.0 / l2
        pa = p - a; y = pa @ ba; z = y - l2
        x = pa * l2 - y[:, None] * ba[None, :]; x2 = np.einsum('ij,ij->i', x, x)
        y2 = y * y * l2; z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        out = np.sqrt(x2 * a2 * il2) + y * rr
        res = (out * il2 - r1)  # mittlerer Bereich (siehe iq: sdRoundCone 3D)
        res = np.where(np.sign(z) * a2 * z2 > k, np.sqrt(x2 + z2) * il2 - r2, res)
        res = np.where(np.sign(y) * a2 * y2 < k, np.sqrt(x2 + y2) * il2 - r1, res)
        return res
    def bbox(self):
        r = max(self.r1, self.r2); return np.minimum(self.a, self.b) - r, np.maximum(self.a, self.b) + r

class Ell(Prim):     # Ellipsoid mit Mittelpunkt c, Radien r, optional gedreht (Matrix R: Spalten = lokale Achsen)
    def __init__(self, c, r, R=None, **kw):
        super().__init__(**kw); self.c = np.array(c, float); self.r = np.array(r, float); self.R = np.eye(3) if R is None else np.array(R, float)
    def d(self, p):
        q = (p - self.c) @ self.R; k0 = np.linalg.norm(q / self.r, axis=1); k1 = np.linalg.norm(q / (self.r * self.r), axis=1)
        return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)
    def bbox(self):
        e = np.abs(self.R) @ self.r; return self.c - e, self.c + e

class RBox(Prim):    # abgerundeter Quader, Halbmasse h, Rundung rad, Frame R
    def __init__(self, c, h, rad, R=None, **kw):
        super().__init__(**kw); self.c = np.array(c, float); self.h = np.array(h, float); self.rad = rad; self.R = np.eye(3) if R is None else np.array(R, float)
    def d(self, p):
        q = np.abs((p - self.c) @ self.R) - (self.h - self.rad)
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - self.rad
    def bbox(self):
        e = np.abs(self.R) @ self.h; return self.c - e, self.c + e

class Bez(Prim):     # gebogene, sich verjuengende Straehne/Schlauch: Polyline durch Bezier, Radien r0 -> r1
    def __init__(self, pts, r0, r1, n=10, **kw):
        super().__init__(**kw); P = np.array(pts, float); t = np.linspace(0, 1, n)
        if len(P) == 3: C = ((1 - t) ** 2)[:, None] * P[0] + (2 * (1 - t) * t)[:, None] * P[1] + (t ** 2)[:, None] * P[2]
        else: C = ((1 - t) ** 3)[:, None] * P[0] + (3 * (1 - t) ** 2 * t)[:, None] * P[1] + (3 * (1 - t) * t ** 2)[:, None] * P[2] + (t ** 3)[:, None] * P[3]
        rad = r0 + (r1 - r0) * t ** 1.3; self.segs = [RCone(C[i], C[i + 1], rad[i], rad[i + 1], bone=self.bone) for i in range(n - 1)]; self.C = C; self.rmax = max(r0, r1)
    def d(self, p):
        d = None
        for s in self.segs: x = s.d(p); d = x if d is None else np.minimum(d, x)
        return d
    def bbox(self): return self.C.min(0) - self.rmax, self.C.max(0) + self.rmax

def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k):
    if k <= 0: return np.maximum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * k * 0.25

def field(prims, p):
    """Abstand der Vereinigung fuer Punkte p; Subtraktions-Formen (sub=True) werden weich ausgeschnitten."""
    d = np.full(len(p), 10.0)
    for pr in prims:
        x = pr.d(p)
        d = smax(d, -x, pr.k) if pr.sub else (smax(d, x, pr.k) if pr.inter else smin(d, x, pr.k))
    return d

def grid_field(prims, lo, hi, h, block=48):
    lo = np.array(lo, float); hi = np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1
    D = np.full(tuple(n), 10.0, np.float32); boxes = [(pr, *pr.bbox()) for pr in prims]
    for i0 in range(0, n[0], block):
        for j0 in range(0, n[1], block):
            for k0 in range(0, n[2], block):
                i1, j1, k1 = min(i0 + block, n[0]), min(j0 + block, n[1]), min(k0 + block, n[2])
                blo = lo + np.array([i0, j0, k0]) * h; bhi = lo + np.array([i1 - 1, j1 - 1, k1 - 1]) * h
                act = [pr for pr, a, b in boxes if np.all(a - pr.k - 2 * h <= bhi) and np.all(b + pr.k + 2 * h >= blo)]
                if not any(not pr.sub and not pr.inter for pr in act): continue
                xs = lo[0] + np.arange(i0, i1) * h; ys = lo[1] + np.arange(j0, j1) * h; zs = lo[2] + np.arange(k0, k1) * h
                P = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1).reshape(-1, 3)
                D[i0:i1, j0:j1, k0:k1] = field(act, P).reshape(i1 - i0, j1 - j0, k1 - k0)
    return D, lo

def polygonize(prims, lo, hi, h, target):
    t = time.time(); D, lo = grid_field(prims, lo, hi, h)
    v, f, _, _ = marching_cubes(D, 0.0, spacing=(h, h, h)); v = v + lo
    if target and len(f) > target: v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), 1 - target / len(f))
    print(f'   {len(v)} Punkte, {len(f)} Dreiecke ({time.time() - t:.1f}s)'); return np.asarray(v, np.float64), np.asarray(f, np.int64)

def vnormals(v, f):
    n = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def smooth(v, f, it=2, lam=0.5):   # leichtes Glaetten (Laplace) gegen Marching-Cubes-Stufen
    for _ in range(it):
        acc = np.zeros_like(v); cnt = np.zeros(len(v))
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.add.at(acc, f[:, a], v[f[:, b]]); np.add.at(cnt, f[:, a], 1); np.add.at(acc, f[:, b], v[f[:, a]]); np.add.at(cnt, f[:, b], 1)
        v = v + lam * (acc / np.maximum(cnt, 1)[:, None] - v)
    return v

def skin_weights(v, prims, bones, soft=0.012):
    """Gewichte je Knochen aus dem Abstand zu den Formen dieses Knochens (weich, die 4 groessten)."""
    names = [b['name'] for b in bones]; idx = {n: i for i, n in enumerate(names)}
    best = {}
    for pr in prims:
        if pr.sub or pr.inter or pr.bone is None: continue
        d = pr.d(v); bi = idx[pr.bone]; best[bi] = d if bi not in best else np.minimum(best[bi], d)
    B = np.array(list(best.keys())); Dm = np.stack([best[b] for b in B], 1)
    while Dm.shape[1] < 4: Dm = np.concatenate([Dm, np.full((len(v), 1), 9.0)], 1); B = np.append(B, B[0])
    dmin = Dm.min(1, keepdims=True); W = np.exp(-(Dm - dmin) / soft)
    top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw[tw < 0.02] = 0; tw /= tw.sum(1, keepdims=True)
    return B[top].astype(np.uint16), tw.astype(np.float32)

def colors_by_mat(v, prims, palette, default, soft=0.0015, bias=None):
    """Farbe = Material der naechstgelegenen Form (weich gemischt, damit Kanten sauber verlaufen)."""
    D = {}
    for pr in prims:
        if pr.sub or pr.inter or pr.mat is None: continue
        d = pr.d(v) + (bias or {}).get(pr.mat, 0); D[pr.mat] = d if pr.mat not in D else np.minimum(D[pr.mat], d)
    if not D: return np.tile(np.array(palette[default], float), (len(v), 1))
    ks = list(D); A = np.stack([D[k] for k in ks], 1); w = np.exp(-(A - A.min(1, keepdims=True)) / soft); w /= w.sum(1, keepdims=True)
    return w @ np.array([palette[k] for k in ks], float)

def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def export(name, bones, meshes, extra=None):
    out = {'bones': bones, 'meshes': [], 'extra': extra or {}}
    for m in meshes:
        out['meshes'].append({'name': m['name'], 'pos': b64(m['v'].astype(np.float32)), 'nrm': b64(m['n'].astype(np.float32)), 'col': b64(m['c'].astype(np.float32)),
                              'si': b64(m['si']), 'sw': b64(m['sw']), 'idx': b64(m['f'].astype(np.uint32)), 'line': m.get('line', 1.0), 'kind': m.get('kind', 'skin')})
    import os; os.makedirs('assets/chars', exist_ok=True)
    with open(f'assets/chars/{name}.json', 'w') as fh: json.dump(out, fh)
    print('->', f'assets/chars/{name}.json')

def build_mesh(name, prims, lo, hi, h, target, bones, palette, default, wprims=None, soft=0.012, smooth_it=2, line=1.0, kind='skin', colfn=None, bias=None):
    print(name); v, f = polygonize(prims, lo, hi, h, target); v = smooth(v, f, smooth_it); n = vnormals(v, f)
    si, sw = skin_weights(v, wprims or prims, bones, soft)
    c = colfn(v) if colfn else colors_by_mat(v, prims, palette, default, bias=bias)
    return {'name': name, 'v': v, 'f': f, 'n': n, 'c': c, 'si': si, 'sw': sw, 'line': line, 'kind': kind}

# ----------------------------------------------------------------------------- Skelett (T-Pose, Blick +Z, links = +X)
def skeleton(S):
    """S: Proportionen. Liefert Knochenliste mit Weltpositionen (Mixamo-Namen, damit rig2.js passt)."""
    H = S['H']; B = []
    def add(n, p, parent): B.append({'name': n, 'pos': [float(x) for x in p], 'parent': parent})
    hy = S['hipY']; add('Hips', (0, hy, 0), None); add('Spine', (0, hy + 0.09 * H / 1.76, 0), 'Hips'); add('Spine1', (0, hy + 0.2 * H / 1.76, 0), 'Spine')
    add('Spine2', (0, S['chestY'], -0.005), 'Spine1'); add('Neck', (0, S['neckY'], -0.012), 'Spine2'); add('Head', (0, S['headY'], 0.0), 'Neck'); add('HeadTop_End', (0, H, 0.0), 'Head')
    for sd, s in (('Left', 1), ('Right', -1)):
        sy = S['shY']; add(sd + 'Shoulder', (s * 0.035, sy - 0.01, -0.015), 'Spine2'); add(sd + 'Arm', (s * S['shX'], sy, -0.02), sd + 'Shoulder')
        ex = S['shX'] + S['upArm']; wx = ex + S['foreArm']; add(sd + 'ForeArm', (s * ex, sy, -0.02), sd + 'Arm'); add(sd + 'Hand', (s * wx, sy, -0.02), sd + 'ForeArm')
        hs = S['hand']; fz = [0.033, 0.011, -0.011, -0.031]; fx = [0.092, 0.097, 0.093, 0.084]; fa = [0.05, 0.015, -0.02, -0.06]; fl = S['fingers']
        for i, fn in enumerate(['Index', 'Middle', 'Ring', 'Pinky']):
            x = wx + fx[i] * hs; z = -0.02 + fz[i] * hs; par = sd + 'Hand'
            for j in range(3): add(f'{sd}Hand{fn}{j + 1}', (s * x, sy - 0.004, z), par); par = f'{sd}Hand{fn}{j + 1}'; x += fl[i][j] * hs * math.cos(fa[i]); z += fl[i][j] * hs * math.sin(fa[i])
            add(f'{sd}Hand{fn}4', (s * x, sy - 0.004, z), par)
        tb = np.array([wx + 0.022 * hs, sy - 0.012, -0.02 + 0.026 * hs]); tdir = nrm([0.55, -0.15, 0.82]); par = sd + 'Hand'; p = tb.copy()
        for j, L in enumerate([0.038, 0.032, 0.027]):
            add(f'{sd}HandThumb{j + 1}', (s * p[0], p[1], p[2]), par); par = f'{sd}HandThumb{j + 1}'; p = p + tdir * L * hs
        add(f'{sd}HandThumb4', (s * p[0], p[1], p[2]), par)
        lx = S['legX']; add(sd + 'UpLeg', (s * lx, hy - 0.05, 0.0), 'Hips'); add(sd + 'Leg', (s * (lx + 0.008), S['kneeY'], 0.012), sd + 'UpLeg')
        add(sd + 'Foot', (s * (lx + 0.012), S['ankleY'], -0.02), sd + 'Leg'); add(sd + 'ToeBase', (s * (lx + 0.014), 0.022, 0.1 * H / 1.76), sd + 'Foot'); add(sd + 'Toe_End', (s * (lx + 0.014), 0.022, 0.175 * H / 1.76), sd + 'ToeBase')
    P = {b['name']: np.array(b['pos']) for b in B}; return B, P

# ----------------------------------------------------------------------------- Koerperteile
def hand_prims(P, sd, s, S, mat='skin', thick=1.0):
    """Hand mit Handflaeche, 4 Fingern (je 3 Glieder) und Daumen. Handflaeche zeigt in der T-Pose nach unten."""
    pr = []; hs = S['hand']; w = P[sd + 'Hand']; fr = S['fingerR']
    palm_c = w + np.array([s * 0.05 * hs, -0.003, 0.0]); pr.append(RBox(palm_c, (0.047 * hs, 0.0145 * hs * thick, 0.041 * hs), 0.012 * hs, bone=sd + 'Hand', k=0.012, mat=mat))
    pr.append(Ell(w + np.array([s * 0.03 * hs, -0.012, 0.022 * hs]), (0.03 * hs, 0.014 * hs, 0.02 * hs), bone=sd + 'HandThumb1', k=0.014, mat=mat))  # Daumenballen
    pr.append(RCone(w - np.array([s * 0.016, 0, 0]), w + np.array([s * 0.01, 0, 0]), 0.028 * hs, 0.031 * hs, bone=sd + 'Hand', k=0.015, mat=mat))   # Handgelenk
    for i, fn in enumerate(['Index', 'Middle', 'Ring', 'Pinky']):
        r0 = fr[i]
        for j in range(3):
            a = P[f'{sd}Hand{fn}{j + 1}']; b = P[f'{sd}Hand{fn}{j + 2}'] if j < 2 else P[f'{sd}Hand{fn}4']
            ra = r0 * (1 - 0.1 * j) * hs; rb = r0 * (1 - 0.1 * (j + 1)) * hs * (0.92 if j == 2 else 1)
            if j == 2: b = b - nrm(b - a) * rb * 0.6
            pr.append(RCone(a, b, ra, rb, bone=f'{sd}Hand{fn}{j + 1}', k=0.003, mat=mat))
        pr.append(RCone(P[f'{sd}Hand{fn}1'] - np.array([s * 0.03 * hs, 0, 0]), P[f'{sd}Hand{fn}1'], r0 * 1.05 * hs, r0 * hs, bone=sd + 'Hand', k=0.006, mat=mat))  # Mittelhand
    for j in range(3):
        a = P[f'{sd}HandThumb{j + 1}']; b = P[f'{sd}HandThumb{j + 2}']; ra = S['thumbR'] * (1 - 0.1 * j) * hs; rb = S['thumbR'] * (1 - 0.1 * (j + 1)) * hs
        if j == 2: b = b - nrm(b - a) * rb * 0.6
        pr.append(RCone(a, b, ra, rb, bone=f'{sd}HandThumb{j + 1}', k=0.006, mat=mat))
    return pr

def head_prims(P, S, F):
    """Cartoon-Kopf: Schaedel, Gesicht, Wangen, Kinn, kleine Nase, Ohren, Augenhoehlen (fuer separate Augaepfel)."""
    hb = P['Head']; c = hb + np.array([0, F['cy'], F['cz']]); pr = []; m = 'skin'
    pr.append(Ell(c + np.array(F['skullO']), F['skull'], bone='Head', k=0.0, mat=m))
    pr.append(Ell(c + np.array(F['faceO']), F['face'], bone='Head', k=0.03, mat=m))
    pr.append(Ell(c + np.array(F['chinO']), F['chin'], bone='Head', k=0.03, mat=m))
    for s in (1, -1):
        pr.append(Ell(c + np.array([s * F['cheekX'], F['cheekO'][0], F['cheekO'][1]]), F['cheek'], bone='Head', k=0.025, mat=m))
        ja = np.array(F['jawA']) * [s, 1, 1]; jc = np.array(F['jawC']) * [s, 1, 1]; pr.append(RCone(c + ja, c + jc, F['jawR'][0], F['jawR'][1], bone='Head', k=0.025, mat=m))
        pr.append(Ell(c + np.array([s * F['earX'], -0.03, -0.012]), F['ear'], bone='Head', k=0.008, mat=m))
    # Stirn/Brauenbogen
    zb = surf_z(pr, 0.0, c[1] + 0.02) - c[2]
    pr.append(RCone(c + np.array([-0.04, 0.02, zb - 0.012]), c + np.array([0.04, 0.02, zb - 0.012]), 0.013, 0.013, bone='Head', k=0.03, mat=m))
    # Nase: Ruecken von zwischen den Augen bis zur Spitze
    zn = surf_z(pr, 0.0, c[1] - 0.004) - c[2]; nb = c + np.array([0, 0.004, zn - 0.007]); nt = c + np.array([0, -0.034, zn - 0.004 + F['noseLen']])
    pr.append(RCone(nb, nt, 0.0075, F['noseTip'], bone='Head', k=0.014, mat=m))
    for s in (1, -1): pr.append(Ell(nt + np.array([s * 0.0105, -0.003, -0.008]), (0.008, 0.0065, 0.008), bone='Head', k=0.008, mat=m))
    # Lippenwulst (leicht) und Mundbereich
    zm = surf_z(pr, 0.0, c[1] - 0.072) - c[2]; pr.append(Ell(c + np.array([0, -0.072, zm - 0.008]), (0.022, 0.011, 0.01), bone='Head', k=0.02, mat=m))
    # Hals
    pr.append(RCone(P['Neck'] + np.array([0, -0.05, 0]), hb + np.array([0, 0.03, -0.005]), F['neckR'], F['neckR'] * 0.93, bone='Neck', k=0.012, mat=m))
    # Augenhoehlen ausschneiden: Augapfel sitzt so, dass er etwas aus der Oberflaeche ragt
    zs = surf_z(pr, F['eyeX'], c[1] + F['eyeY']); F['eyeZ'] = zs - c[2] - F['eyeR'] * 0.62
    for s in (1, -1): pr.append(Ell(c + np.array([s * F['eyeX'], F['eyeY'], F['eyeZ']]), (F['eyeR'] * 1.12, F['eyeR'] * 1.05, F['eyeR'] * 1.1), bone='Head', k=0.006, sub=True))
    F['browZ_s'] = surf_z(pr, F['eyeX'], c[1] + F['eyeY'] + F['eyeR'] + 0.011) - c[2]; F['mouthZ_s'] = surf_z(pr, 0.0, c[1] - 0.072) - c[2]
    return pr, c

def surf_z(prims, x, y):
    zs = np.linspace(0.3, -0.1, 4001); P = np.stack([np.full_like(zs, x), np.full_like(zs, y), zs], 1); d = field(prims, P); i = np.argmax(d < 0); return float(zs[i])

def body_prims(P, S, C):
    """Rumpf, Arme (bis Handgelenk), Beine, Fuesse. C = Kleidung: {'top': (mat, dicke), 'pants': ..., 'feet': mat}."""
    pr = []; hy = S['hipY']; W = S['W']
    tm = C['top'][0]; pm = C['pants'][0]; ti = C['top'][1]; pi = C['pants'][1]
    # Becken, Bauch, Brust, Schulterguertel
    pr.append(Ell((0, hy - 0.01, -0.005), (0.16 * W + pi, 0.11 + pi, 0.105 + pi), bone='Hips', k=0.0, mat=pm))
    pr.append(Ell((0, hy + 0.12, 0.0), (0.145 * W + ti, 0.13, 0.098 + ti), bone='Spine', k=0.07, mat=tm))
    pr.append(Ell((0, S['chestY'] - 0.02, 0.0), (0.168 * W + ti, 0.14, 0.108 + ti), bone='Spine1', k=0.07, mat=tm))
    pr.append(Ell((0, S['chestY'] + 0.07, -0.012), (0.16 * W + ti, 0.09, 0.095 + ti), bone='Spine2', k=0.06, mat=tm))
    sy = S['shY']
    pr.append(RCone((-S['shX'] + 0.03, sy - 0.01, -0.025), (S['shX'] - 0.03, sy - 0.01, -0.025), 0.068 + ti, bone='Spine2', k=0.06, mat=tm))
    pr.append(RCone((0, S['neckY'] - 0.06, -0.015), (0, S['neckY'] + 0.035, -0.01), S['neckR'] - 0.006, bone='Neck', k=0.015, mat='skin'))
    if C.get('collar'):
        cy = S['neckY'] - 0.035; rr = S['neckR'] + 0.016; pts = [np.array([math.sin(a) * rr * 1.1, cy + 0.006 * math.cos(a), -0.015 + math.cos(a) * rr]) for a in np.linspace(0, 2 * math.pi, 17)]
        for i in range(16): pr.append(RCone(pts[i], pts[i + 1], 0.013, bone='Spine2', k=0.012, mat=C['collar']))
    for sd, s in (('Left', 1), ('Right', -1)):
        a = P[sd + 'Arm']; e = P[sd + 'ForeArm']; w = P[sd + 'Hand']
        pr.append(Ell(a + np.array([-s * 0.01, -0.005, 0.0]), (0.07 + ti, 0.068 + ti, 0.068 + ti), bone=sd + 'Arm', k=0.05, mat=tm))       # Schulter
        pr.append(RCone(a, e, S['armR'][0] + ti, S['armR'][1] + ti, bone=sd + 'Arm', k=0.03, mat=tm))
        pr.append(RCone(e, w - np.array([s * 0.012, 0, 0]), S['armR'][1] + ti * 0.9, S['armR'][2] + ti * 0.8, bone=sd + 'ForeArm', k=0.025, mat=C.get('sleeve', tm)))
        if C.get('cuff'): pr.append(RCone(w - np.array([s * 0.05, 0, 0]), w - np.array([s * 0.012, 0, 0]), S['armR'][2] + ti + 0.004, bone=sd + 'ForeArm', k=0.004, mat=C['cuff']))
        u = P[sd + 'UpLeg']; k = P[sd + 'Leg']; f = P[sd + 'Foot']
        pr.append(RCone(u + np.array([0, 0.02, 0]), k, S['legR'][0] + pi, S['legR'][1] + pi, bone=sd + 'UpLeg', k=0.05, mat=pm))
        pr.append(RCone(k, f + np.array([0, 0.02, 0]), S['legR'][1] + pi * 0.9, S['legR'][2] + pi * 0.8, bone=sd + 'Leg', k=0.03, mat=pm))
        pr.append(Ell(k + np.array([0, -0.13, -0.022]), (S['legR'][1] * 0.95 + pi, 0.11, S['legR'][1] * 1.0 + pi), bone=sd + 'Leg', k=0.04, mat=pm))  # Wade
        fm = C['feet']; t = P[sd + 'ToeBase']; te = P[sd + 'Toe_End']
        pr.append(Ell(f + np.array([0, -0.035, -0.02]), (0.042, 0.04, 0.05), bone=sd + 'Foot', k=0.03, mat=fm))                       # Ferse
        pr.append(Ell((f + t) / 2 + np.array([0, -0.03, 0.01]), (0.043, 0.032, 0.085), bone=sd + 'Foot', k=0.03, mat=fm))
        pr.append(Ell((t + te) / 2 + np.array([0, 0.0, -0.01]), (0.042, 0.022, 0.045), bone=sd + 'ToeBase', k=0.025, mat=fm))
        pr.append(RCone(f + np.array([0, 0.01, -0.005]), f + np.array([0, 0.09, 0.0]), 0.04, 0.042, bone=sd + 'Leg', k=0.03, mat=fm))   # Knoechel/Socke
    return pr

# ----------------------------------------------------------------------------- Haare
def scalp_dir(theta, phi):   # theta: um die Hochachse (0 = vorn/+Z), phi: Hoehe (0 = Scheitel, pi/2 = Aequator)
    return np.array([math.sin(phi) * math.sin(theta), math.cos(phi), math.sin(phi) * math.cos(theta)])

def hair_short(c, R, rng, bd=None):
    """Wuschelige Jugendfrisur aus dicken Straehnen (Pony nach vorn/seitlich, Seiten ueber den Ohren)."""
    pr = [Ell(c + np.array([0, 0.012, -0.006]), R + 0.012, bone='Head', k=0.0, mat='hair'),
          Plane([0, -1, 0.5], c[1] + 0.058 - 0.5 * (c[2] + 0.1), bone=None, k=0.01, inter=True)]
    for i in range(70):
        th = rng.uniform(-math.pi, math.pi); ph = rng.uniform(0.05, 0.8 if math.cos(th) > 0.3 else (1.3 if math.cos(th) > -0.4 else 1.6))
        front = math.cos(th) > 0.35 and ph > 0.5
        d0 = scalp_dir(th, ph * 0.85); root = c + d0 * (R + 0.01) * np.array([1, 1, 1])
        # Richtung: nach aussen-unten entlang der Kopfform, Pony faellt schraeg nach vorn
        tang = scalp_dir(th + rng.uniform(-0.3, 0.3) + (0.5 if front else 0), min(ph + 0.6, 1.9)) - d0
        L = rng.uniform(0.05, 0.09) if not front else rng.uniform(0.035, 0.05)
        mid = root + nrm(tang) * L * 0.5 + d0 * 0.016; tip = root + nrm(tang) * L + d0 * 0.004 + np.array([0, -0.01, 0])
        pr.append(Bez([root, mid, tip], rng.uniform(0.016, 0.022), 0.003, n=7, bone='Head', k=0.012, mat='hair'))
    return pr

def hair_long(c, R, rng, body_d, length=0.62):
    """Lange, schwere schwarze Haare, die vorn wie ein Vorhang uebers Gesicht fallen (nichts dringt in den Koerper)."""
    pr = [Ell(c + np.array([0, 0.012, -0.004]), R + 0.009, bone='Head', k=0.0, mat='hair'),
          Plane([0, -1, 0.5], c[1] + 0.05 - 0.5 * (c[2] + 0.1), bone=None, k=0.01, inter=True)]
    for i in range(120):
        th = rng.uniform(-math.pi, math.pi); ph = rng.uniform(0.15, 1.15)
        d0 = scalp_dir(th, ph); root = c + d0 * (R + 0.006)
        pts = [root]; p = root.copy(); out = nrm(np.array([d0[0], 0, d0[2]])); r = 0
        for k in range(14):
            p = p + np.array([0, -length / 13, 0]) + out * (0.012 if k < 3 else 0.0)
            # nach aussen druecken, falls im Koerper/Kopf
            for _ in range(6):
                dd = body_d(p[None])[0]
                if dd > 0.012: break
                p = p + out * (0.012 - dd + 0.002)
            pts.append(p.copy())
        P = np.array(pts); idx = np.linspace(0, len(P) - 1, 4).astype(int)
        pr.append(Bez(P[idx], rng.uniform(0.016, 0.024), 0.006, n=12, bone='Head', k=0.012, mat='hair'))
    return pr


# ----------------------------------------------------------------------------- Tusche-Linien (Falten, Naehte) auf der Oberflaeche
def surf_proj(prims, P, off=0.0012):
    P = np.array(P, float)
    for _ in range(14):
        d = field(prims, P); e = 1e-4
        g = np.stack([(field(prims, P + np.eye(3)[i] * e) - d) / e for i in range(3)], 1)
        n = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9); P = P - n * (d - off)[:, None]
    return P

def make_strokes(groups, defs, bones, n=12):
    out = []
    for df in defs:
        grp, ctrl, r = df[:3]; col = df[3] if len(df) > 3 else None
        if grp not in groups: continue
        C = np.array(ctrl, float); seg = np.linspace(0, len(C) - 1, n); P = np.array([C[int(min(t, len(C) - 2))] + (C[int(min(t, len(C) - 2)) + 1] - C[int(min(t, len(C) - 2))]) * (t - int(min(t, len(C) - 2))) for t in seg])
        # weich glaetten (Kettenlinie -> Kurve), dann auf die Flaeche legen
        for _ in range(2): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
        P = surf_proj(groups[grp], P); si, sw = skin_weights(P, groups[grp], bones)
        out.append({'p': [round(float(x), 5) for x in P.ravel()], 'si': [int(x) for x in np.asarray(si).ravel()], 'sw': [round(float(x), 4) for x in np.asarray(sw).ravel()], 'r': r, 'col': col})
    return out

def arc(c, axis, r, a0, a1, n=7, bend=0.0):
    """Bogen um eine Achse ('x' = Arm, 'y' = Bein/Rumpf), Winkel 0 = vorn (+Z). bend: Winkelform (Falte als Chevron)."""
    out = []
    for a in np.linspace(a0, a1, n):
        if axis == 'x': out.append(np.array(c) + np.array([bend * math.cos(a), r * math.sin(a), r * math.cos(a)]))
        else: out.append(np.array(c) + np.array([r * math.sin(a), bend * math.cos(a), r * math.cos(a)]))
    return out

def hoodie_strokes(P, S):
    hy = S['hipY']; d = []
    for sd, s in (('Left', 1), ('Right', -1)):
        a = P[sd + 'Arm']; e = P[sd + 'ForeArm']; w = P[sd + 'Hand']
        d += [('top', arc(e + [-s * 0.012, 0, 0], 'x', 0.09, -1.0, 0.9, bend=s * 0.012), 0.0013),
              ('top', arc(e + [s * 0.022, 0, 0], 'x', 0.09, -0.5, 0.7, bend=s * 0.01), 0.0011),
              ('top', arc(w + [-s * 0.07, 0, 0], 'x', 0.09, -0.8, 0.5, bend=-s * 0.008), 0.0011),
              ('top', arc(w + [-s * 0.1, 0, 0], 'x', 0.09, 0.3, 1.4, bend=s * 0.008), 0.001),
              ('top', arc(w + [-s * 0.05, 0, 0], 'x', 0.09, -3.0, 3.0, n=13), 0.0011),          # Buendchen-Naht
              ('top', arc(a + [s * 0.07, 0, 0], 'x', 0.1, -2.3, -0.9, bend=s * 0.01), 0.0012),   # Achsel
              ('top', [(s * 0.055, S['neckY'] - 0.035, 0.2), (s * 0.1, S['shY'] - 0.04, 0.2), (s * 0.15, S['shY'] - 0.11, 0.2)], 0.0012),   # Raglan-Naht vorn
              ('top', [(s * 0.055, S['neckY'] - 0.035, -0.2), (s * 0.1, S['shY'] - 0.03, -0.2), (s * 0.15, S['shY'] - 0.11, -0.2)], 0.0012),
              ('top', [(s * 0.13, S['shY'] - 0.15, 0.2), (s * 0.09, S['chestY'] - 0.09, 0.2), (s * 0.06, hy + 0.14, 0.2)], 0.0011),        # Brustfalte
              ('top', [(s * 0.03, S['neckY'] - 0.06, 0.2), (s * 0.034, S['neckY'] - 0.12, 0.2), (s * 0.031, S['neckY'] - 0.18, 0.2)], 0.0026, 'cuffL')]  # Kordel
    d += [('top', [(-0.085, hy + 0.0, 0.13), (-0.07, hy + 0.098, 0.13)], 0.0012), ('top', [(-0.07, hy + 0.098, 0.13), (0.0, hy + 0.1, 0.135), (0.07, hy + 0.098, 0.13)], 0.0012),
          ('top', [(0.07, hy + 0.098, 0.13), (0.085, hy + 0.0, 0.13)], 0.0012),   # Bauchtasche
          ('top', arc((0, hy - 0.046, -0.004), 'y', 0.3, -1.45, 1.45, n=11), 0.0012), ('top', arc((0, hy - 0.046, -0.004), 'y', 0.3, 1.7, 4.58, n=11), 0.0012),   # Saum-Naht
          ('top', [(-0.12, hy + 0.03, 0.3), (-0.06, hy + 0.045, 0.3)], 0.001), ('top', [(0.13, hy + 0.06, 0.3), (0.08, hy + 0.035, 0.3)], 0.001)]
    return d

def pants_strokes(P, S):
    hy = S['hipY']; d = []
    for sd, s in (('Left', 1), ('Right', -1)):
        u = P[sd + 'UpLeg']; k = P[sd + 'Leg']; f = P[sd + 'Foot']
        d += [('pants', arc(k + [0, 0.035, 0.0], 'y', 0.15, -0.9, 0.9, bend=0.012), 0.0013),
              ('pants', arc(k + [0, -0.015, 0.0], 'y', 0.15, -0.6, 0.7, bend=-0.01), 0.0011),
              ('pants', [(s * 0.025, hy - 0.11, 0.2), (s * 0.06, hy - 0.16, 0.2), (s * 0.085, hy - 0.22, 0.2)], 0.0012),
              ('pants', arc(f + [0, 0.12, 0], 'y', 0.12, -0.7, 0.8, bend=0.01), 0.0011),
              ('pants', [u + [s * 0.2, 0.0, 0.0], k + [s * 0.2, 0, 0], f + [s * 0.2, 0.12, 0]], 0.0011)]    # Seitennaht
    return d

def gown_strokes(P, S):
    hy = S['hipY']; d = []
    for b in np.linspace(-2.6, 2.6, 9):
        d.append(('top', [(0.4 * math.sin(b), hy - 0.12, 0.4 * math.cos(b)), (0.5 * math.sin(b + 0.05), hy - 0.5, 0.5 * math.cos(b + 0.05)), (0.6 * math.sin(b), 0.12, 0.6 * math.cos(b))], 0.0012))
    return d

# ----------------------------------------------------------------------------- Figuren
JONAS = dict(H=1.76, hipY=0.98, chestY=1.29, neckY=1.47, headY=1.545, shY=1.43, shX=0.185, upArm=0.275, foreArm=0.25, hand=1.06, W=1.0,
             legX=0.092, kneeY=0.52, ankleY=0.085, armR=(0.047, 0.04, 0.03), legR=(0.082, 0.056, 0.038), neckR=0.05,
             fingers=[(0.042, 0.026, 0.022), (0.048, 0.029, 0.024), (0.045, 0.027, 0.022), (0.035, 0.021, 0.019)], fingerR=[0.0095, 0.0098, 0.0093, 0.0084], thumbR=0.0115)
FACE_J = dict(cy=0.098, cz=0.0, skullO=(0, 0.018, -0.014), skull=(0.087, 0.094, 0.097), face=(0.056, 0.08, 0.072), faceO=(0, -0.045, 0.022), chin=(0.022, 0.019, 0.02), chinO=(0, -0.115, 0.054),
              cheekX=0.036, cheekO=(-0.03, 0.056), cheek=(0.022, 0.019, 0.02), jawX=0.034, jawO=(-0.085, 0.022), jaw=(0.024, 0.03, 0.045), jawA=(0.05, -0.07, -0.012), jawC=(0.013, -0.113, 0.048), jawR=(0.017, 0.014), earX=0.086, ear=(0.011, 0.027, 0.018),
              browZ=0.077, noseLen=0.019, noseTip=0.0118, mouthZ=0.074, eyeX=0.032, eyeY=-0.004, eyeZ=0.072, eyeR=0.0165, neckR=0.041)

WOMAN = dict(H=1.80, hipY=1.0, chestY=1.31, neckY=1.5, headY=1.585, shY=1.455, shX=0.17, upArm=0.3, foreArm=0.27, hand=1.15, W=0.86,
             legX=0.085, kneeY=0.54, ankleY=0.085, armR=(0.036, 0.031, 0.024), legR=(0.07, 0.048, 0.032), neckR=0.04,
             fingers=[(0.05, 0.032, 0.027), (0.056, 0.035, 0.029), (0.052, 0.033, 0.027), (0.042, 0.027, 0.023)], fingerR=[0.0075, 0.0078, 0.0073, 0.0066], thumbR=0.0092)
FACE_W = dict(cy=0.092, cz=0.0, skullO=(0, 0.018, -0.012), skull=(0.08, 0.092, 0.092), face=(0.052, 0.085, 0.068), faceO=(0, -0.05, 0.02), chin=(0.019, 0.018, 0.019), chinO=(0, -0.118, 0.05), jawA=(0.045, -0.072, -0.01), jawC=(0.011, -0.116, 0.044), jawR=(0.015, 0.012),
              cheekX=0.038, cheekO=(-0.03, 0.052), cheek=(0.022, 0.02, 0.02), jawX=0.035, jawO=(-0.088, 0.02), jaw=(0.024, 0.028, 0.04), earX=0.079, ear=(0.009, 0.025, 0.016),
              browZ=0.072, noseLen=0.017, noseTip=0.0105, mouthZ=0.068, eyeX=0.03, eyeY=-0.006, eyeZ=0.066, eyeR=0.0158, neckR=0.036)

def make(name, S, F, cloth, palette, hair, seed=1, q=1.0):
    rng = np.random.default_rng(seed); bones, P = skeleton(S); meshes = []
    # Kopf (fein), Haende (fein), Koerper (Kleidung), Haare
    hp, hc = head_prims(P, S, F); H = S['H']
    meshes.append(build_mesh('head', hp, hc - [0.13, 0.25, 0.14], hc + [0.13, 0.15, 0.15], 0.0014 / q, 60000, bones, palette, 'skin', soft=0.02, smooth_it=1))
    for sd, s in (('Left', 1), ('Right', -1)):
        hpr = hand_prims(P, sd, s, S, mat='skin'); w = P[sd + 'Hand']
        lo = np.minimum(w - [0.06 * s, 0.05, 0.07], w + [0.24 * s, 0.05, 0.12]); hi = np.maximum(w - [0.06 * s, 0.05, 0.07], w + [0.24 * s, 0.05, 0.12])
        wpr = hpr + [RCone(w - np.array([s * 0.1, 0, 0]), w - np.array([s * 0.02, 0, 0]), 0.02, bone=sd + 'ForeArm')]
        meshes.append(build_mesh(sd + 'HandMesh', hpr, lo, hi, 0.0011 / q, 16000, bones, palette, 'skin', wprims=wpr, soft=0.006, smooth_it=1))
    bp = body_prims(P, S, cloth) + cloth.get('extra', lambda P, S: [])(P, S)
    lo = np.array([-(S['shX'] + S['upArm'] + S['foreArm']) - 0.02, -0.01, -0.22]); hi = -lo * [1, 0, 1] + [0, S['neckY'] + 0.06, 0.03]
    # Kleidung als eigene Meshes (eigene Kontur -> Saum, Buendchen, Kragen, Hosenbeine wirken angezogen statt aufgemalt)
    gm = {cloth['top'][0]: 'top', cloth.get('cuff'): 'top', cloth.get('collar'): 'top', cloth['pants'][0]: 'pants', cloth['feet']: 'feet', 'skin': 'neck'}
    groups = {}
    for x in bp: groups.setdefault(getattr(x, 'grp', None) or gm.get(x.mat, 'top'), []).append(x)
    for g, gp in groups.items():
        if all(x.inter or x.sub for x in gp): continue
        meshes.append(build_mesh('body_' + g, gp, lo, hi, 0.0026 / q, 50000, bones, palette, gp[0].mat, soft=0.02, smooth_it=2))
    strokes = make_strokes(groups, cloth.get('strokes', lambda P, S: [])(P, S), bones)
    bpt = [x for x in bp if not any(k in (x.bone or '') for k in ('Arm', 'Hand'))]
    hpr = hair(hc + np.array(F['skullO']), np.array(F['skull']), rng, lambda p: np.minimum(field(hp, p), field(bpt, p)))
    hb = np.array([b for pr in hpr if not pr.inter for b in pr.bbox()]); lo = hb.min(0) - 0.01; hi = hb.max(0) + 0.01
    meshes.append(build_mesh('hair', hpr, lo, hi, 0.0018 / q, 40000, bones, palette, 'hair', soft=0.03, smooth_it=1, kind='hair'))
    extra = {'eyes': [[float(x) for x in hc + np.array([s * F['eyeX'], F['eyeY'], F['eyeZ']])] for s in (1, -1)], 'eyeR': F['eyeR'], 'headC': [float(x) for x in hc],
             'mouth': [float(x) for x in hc + np.array([0, -0.072, F['mouthZ_s'] + 0.001])], 'browZ': F['browZ_s'], 'headC2': [float(x) for x in hc], 'strokes': strokes, 'palette': {k: list(v) for k, v in palette.items()}}
    export(name, bones, meshes, extra)

def jonas(q=1.0):
    pal = {'skin': (0.93, 0.68, 0.52), 'hoodie': (0.16, 0.42, 0.38), 'cuff': (0.12, 0.33, 0.3), 'pants': (0.36, 0.37, 0.42), 'sock': (0.92, 0.92, 0.9), 'hair': (0.36, 0.22, 0.13), 'cuffL': (0.86, 0.86, 0.82)}
    def extra(P, S):   # Kapuze hinten am Hals, Kaengurutasche, Kordeln
        return [Ell((0, S['neckY'] - 0.0, -0.075), (0.11, 0.05, 0.06), bone='Spine2', k=0.03, mat='hoodie'),
                RBox((0, S['hipY'] + 0.05, 0.118), (0.085, 0.05, 0.008), 0.008, bone='Spine', k=0.006, mat='hoodie'),
                # weiter Unterteil, haengt ueber den Hosenbund; unten Buendchen, gerade abgeschnitten
                Ell((0, S['hipY'] + 0.01, -0.004), (0.192, 0.17, 0.13), bone='Hips', k=0.05, mat='hoodie'),
                Ell((0, S['hipY'] - 0.062, -0.004), (0.196, 0.03, 0.134), bone='Hips', k=0.01, mat='cuff'),
                Plane([0, -1, 0], S['hipY'] - 0.075, bone=None, k=0.008, inter=True, mat='hoodie')]
    cloth = {'top': ('hoodie', 0.012), 'pants': ('pants', 0.01), 'feet': 'sock', 'cuff': 'cuff', 'collar': 'cuff', 'extra': extra, 'strokes': lambda P, S: hoodie_strokes(P, S) + pants_strokes(P, S)}
    make('jonas', JONAS, FACE_J, cloth, pal, hair_short, seed=3, q=q)

def woman(q=1.0):
    pal = {'skin': (0.78, 0.8, 0.8), 'gown': (0.86, 0.84, 0.78), 'cuff': (0.8, 0.78, 0.72), 'feet': (0.7, 0.72, 0.72), 'hair': (0.04, 0.04, 0.05)}
    def extra(P, S):   # langes Nachthemd bis zum Boden (Beine verschwinden darin)
        hy = S['hipY']; out = [Ell((0, hy - 0.05, 0.0), (0.17, 0.2, 0.13), bone='Hips', k=0.06, mat='gown')]
        for i in range(6):
            y = hy - 0.15 - i * 0.15; r = 0.17 + i * 0.022
            out.append(Ell((0, y, 0.005), (r, 0.12, r * 0.82), bone='Hips', k=0.12, mat='gown'))
        return out
    cloth = {'top': ('gown', 0.008), 'pants': ('gown', 0.02), 'feet': 'feet', 'cuff': 'cuff', 'collar': 'cuff', 'extra': extra, 'strokes': gown_strokes}
    make('woman', WOMAN, FACE_W, cloth, pal, lambda c, R, rng, bd: hair_long(c, R, rng, bd), seed=7, q=q)

if __name__ == '__main__':
    w = sys.argv[1] if len(sys.argv) > 1 else 'all'; q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    if w in ('jonas', 'all'): jonas(q)
    if w in ('woman', 'all'): woman(q)
