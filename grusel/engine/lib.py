import bpy, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion, noise
W = '/tmp/claude-0/s/614535449490/scratchpad/w'
V = Vector
S = lambda: bpy.context.scene


def open_char(name):
    if name: bpy.ops.wm.open_mainfile(filepath=f'{W}/blend/{name}.blend')
    else: bpy.ops.wm.read_factory_settings(use_empty=True)


# ------------------------------------------------------------------ Material
_M = {}
def pbr(tex, scale=1.0, tint=(1, 1, 1), sat=1.0, bump=.6, rough=None, uv=True, gain=1.0, snow=0.0):
    key = (tex, scale, tint, sat, bump, rough, uv, gain, snow)
    if key in _M: return _M[key]
    m = bpy.data.materials.new(tex); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/scale,)*3
    nt.links.new(tc.outputs['UV' if uv else 'Object'], mp.inputs[0])
    def img(k, cs):
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{W}/assets/t/{tex}/{k}.jpg', check_existing=True)
        n.image.colorspace_settings.name = cs
        if not uv: n.projection = 'BOX'; n.projection_blend = .25
        nt.links.new(mp.outputs[0], n.inputs[0]); return n
    d = img('Diffuse', 'sRGB'); hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = gain
    nt.links.new(d.outputs[0], hs.inputs['Color'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*tint, 1)
    nt.links.new(hs.outputs[0], mx.inputs[6]); col = mx.outputs[2]
    if rough is None: nt.links.new(img('Rough', 'Non-Color').outputs[0], b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value = rough
    n = img('nor_gl', 'Non-Color')
    if uv:
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = bump * 1.4; nt.links.new(n.outputs[0], nm.inputs[1]); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    else:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        nt.links.new(img('Displacement', 'Non-Color').outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if snow: col = _snowmix(nt, col, snow)
    nt.links.new(col, b.inputs['Base Color'])
    _M[key] = m; return m


def _snowmix(nt, col, amt):
    g = nt.nodes.new('ShaderNodeNewGeometry'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Normal'], sx.inputs[0])
    no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.3; nt.links.new(g.outputs['Position'], no.inputs['Vector'])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .9; ad.inputs[2].default_value = -.45 + amt - 1
    nt.links.new(no.outputs[0], ad.inputs[0]); a2 = nt.nodes.new('ShaderNodeMath'); nt.links.new(sx.outputs[2], a2.inputs[0]); nt.links.new(ad.outputs[0], a2.inputs[1])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .52; nt.links.new(a2.outputs[0], r.inputs[0])
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; nt.links.new(r.outputs[0], m.inputs[0]); nt.links.new(col, m.inputs[6]); m.inputs[7].default_value = (.78, .82, .88, 1)
    return m.outputs[2]


def flat(name, col, rough=.8, emit=0, metal=0, spec=.3):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m


def tint_obs(obs, col, sat=.6, gain=1.0, snow=0):
    """Vorhandene Texturen dunkler/entsaettigt ziehen, damit alles eine Farbwelt teilt."""
    done = set()
    for o in obs:
        for sl in getattr(o, 'material_slots', []):
            m = sl.material
            if not m or m.name in done or not m.node_tree: continue
            done.add(m.name); nt = m.node_tree
            for b in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
                i = b.inputs['Base Color']
                if not i.links: continue
                src = i.links[0].from_socket
                hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = gain; nt.links.new(src, hs.inputs['Color'])
                mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(hs.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*col, 1)
                c = mx.outputs[2]
                if snow: c = _snowmix(nt, c, snow)
                nt.links.new(c, i)


# ------------------------------------------------------------------ Geometrie
def link(o): S().collection.objects.link(o); return o

def mesh(name, v, f, mat=None, uv=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v] if not isinstance(v, np.ndarray) else v.tolist(), [], f if not isinstance(f, np.ndarray) else f.tolist())
    if uv is not None:
        l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', np.asarray(uv, dtype=np.float32).ravel())
    if mat: me.materials.append(mat)
    if smooth: me.shade_smooth()
    me.update(); return link(bpy.data.objects.new(name, me))


def box(c, s, mat, rot=(0, 0, 0), jitter=0.0, name='box', bevel=.006):
    """Quader mit UV in Metern, Maserung entlang der laengsten Achse."""
    s = V(s); c = V(c); h = s/2; ax = max(range(3), key=lambda i: s[i]); v = []; f = []; uv = []
    ou, ov = random.random()*5, random.random()*5
    for i in range(3):
        for sg in (-1, 1):
            a, b = [j for j in range(3) if j != i]
            if a == ax: a, b = b, a                       # b = laengs
            k = len(v); q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            for (p, r) in q:
                co = [0, 0, 0]; co[i] = sg*h[i]; co[a] = p*h[a]; co[b] = r*h[b]
                v.append(V(co) + V([random.uniform(-jitter, jitter) for _ in range(3)])); uv.append((co[a]+ou, co[b]+ov))
            f.append((k, k+1, k+2, k+3))
    o = mesh(name, v, f, mat, uv); o.location = c; o.rotation_euler = rot
    if bevel:
        me = o.data; import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4 + jitter*0); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        if not jitter:
            md = o.modifiers.new('b', 'BEVEL'); md.width = min(bevel, min(s)*.2); md.segments = 2; md.limit_method = 'ANGLE'
    return o


def beam(a, b, w, d, mat, up=(0, 0, 1)):
    a, b = V(a), V(b); z = (b-a); L = z.length; z.normalize(); x = V(up).cross(z)
    if x.length < 1e-3: x = V((1, 0, 0))
    x.normalize(); y = z.cross(x); o = box((0, 0, 0), (w, d, L), mat)
    o.matrix_world = Matrix((( x.x, y.x, z.x, (a.x+b.x)/2), (x.y, y.y, z.y, (a.y+b.y)/2), (x.z, y.z, z.z, (a.z+b.z)/2), (0, 0, 0, 1))); return o


def quad(p, mat, uvs=1.0, name='quad'):
    p = [V(q) for q in p]; u = (p[1]-p[0]); vv = (p[3]-p[0])
    return mesh(name, p, [(0, 1, 2, 3)], mat, [(0, 0), (u.length, 0), (u.length, vv.length), (0, vv.length)])


def grid(name, xs, ys, zf, mat, uvscale=1.0, smooth=True):
    X, Y = np.meshgrid(xs, ys); Z = zf(X, Y); v = np.stack([X, Y, Z], -1).reshape(-1, 3); nx, ny = len(xs), len(ys)
    i = np.arange((ny-1)*nx).reshape(ny-1, nx)[:, :-1].ravel(); f = np.stack([i, i+1, i+nx+1, i+nx], 1)
    return mesh(name, v, f, mat, v[f.ravel()][:, :2]*uvscale, smooth)


def fbm(X, Y, sc=1.0, oct=4, seed=0):
    """Glattes Wertrauschen als Feld."""
    out = np.zeros_like(X, dtype=float); a = 1
    for o in range(oct):
        x = X*sc*2**o + seed*17.3 + o*5.1; y = Y*sc*2**o + seed*9.7
        xi, yi = np.floor(x), np.floor(y); fx, fy = x-xi, y-yi; fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy)
        h = lambda i, j: np.modf(np.abs(np.sin(i*127.1+j*311.7)*43758.5453))[0]
        out += a*((h(xi, yi)*(1-fx)+h(xi+1, yi)*fx)*(1-fy)+(h(xi, yi+1)*(1-fx)+h(xi+1, yi+1)*fx)*fy - .5); a *= .5
    return out


def straw(name, n, area, hf, seed=1, lmin=.12, lmax=.34, lift=.05, col=(.42, .30, .13), dens=None):
    """Einzelne Halme als Baender auf einer Hoehenfunktion."""
    r = np.random.default_rng(seed); x0, x1, y0, y1 = area
    x = r.uniform(x0, x1, n*3); y = r.uniform(y0, y1, n*3)
    if dens is not None:
        k = r.random(len(x)) < dens(x, y); x, y = x[k], y[k]
    x, y = x[:n], y[:n]; n = len(x); L = r.uniform(lmin, lmax, n); a = r.uniform(0, 2*np.pi, n); w = r.uniform(.0016, .0034, n); c = r.normal(0, .35, n); up = r.random(n)**2.5*lift*4
    P = []; seg = 4
    for i in range(seg):
        t = i/(seg-1)-.5; an = a + c*t; px = x + np.cos(an)*L*t; py = y + np.sin(an)*L*t; pz = hf(px, py) + .004 + up*(t+.5) + r.uniform(0, .012, n)*(1-4*t*t)
        nx, ny = -np.sin(an)*w, np.cos(an)*w
        P += [np.stack([px-nx, py-ny, pz], 1), np.stack([px+nx, py+ny, pz+w*.8], 1)]
    v = np.stack(P, 1).reshape(-1, 3); b = np.arange(n)[:, None]*seg*2
    f = np.concatenate([np.concatenate([b+2*i, b+2*i+1, b+2*i+3, b+2*i+2], 1) for i in range(seg-1)], 0)
    m = bpy.data.materials.new('Stroh'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .55; bs.inputs['Specular IOR Level'].default_value = .25
    g = nt.nodes.new('ShaderNodeNewGeometry'); cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].color = (*[q*.35 for q in col], 1); e[1].color = (*[min(1, q*1.55) for q in col], 1); nt.links.new(g.outputs['Random Per Island'], cr.inputs[0]); nt.links.new(cr.outputs[0], bs.inputs['Base Color'])
    return mesh(name, v, f, m)


# ------------------------------------------------------------------ Requisiten
_P = {}
def prop(n, loc, rot=0, scale=1.0, only=None, skip=('wdg', 'LOD1', 'treadle_cross', 'drive_wheel_low.001'), tint=(.75, .68, .6), sat=.7, gain=1.0, snow=0, tilt=(0, 0)):
    key = (n, only, snow, tint, sat)
    if key not in _P:
        with bpy.data.libraries.load(f'{W}/assets/m/{n}/{n}.blend') as (a, b): b.objects = a.objects
        obs = [o for o in b.objects if o and o.type == 'MESH' and not any(k in o.name for k in skip) and (only is None or any(k in o.name for k in only))]
        tint_obs(obs, tint, sat, gain, snow); _P[key] = [(o, o.matrix_world.copy() if not o.parent else None) for o in obs]
        e = None
    e = bpy.data.objects.new(n, None); link(e); out = [e]
    src = [o for o, _ in _P[key]]; mp = {}
    for o in src:
        c = o.copy(); mp[o] = c; link(c); out.append(c)
    for o, c in mp.items():
        if o.parent in mp: c.parent = mp[o.parent]; c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
        else:
            M = c.matrix_basis.copy(); c.parent = e; c.matrix_parent_inverse = Matrix(); c.matrix_basis = M
    e.location = loc; e.rotation_euler = (tilt[0], tilt[1], math.radians(rot)); e.scale = (scale,)*3 if not isinstance(scale, tuple) else scale
    return out


def lantern(loc, energy=14, scale=1.15, rot=0, col=(1, .47, .15)):
    p = prop('Lantern_01', loc, rot, scale, tint=(.5, .45, .4))
    g = bpy.data.materials.new('Glas'); g.use_nodes = True; nt = g.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .06
    a = nt.nodes.new('ShaderNodeBsdfTransparent'); b = nt.nodes.new('ShaderNodeBsdfGlossy'); b.inputs['Roughness'].default_value = .1
    nt.links.new(a.outputs[0], mx.inputs[1]); nt.links.new(b.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    for o in p[1:]:
        o.visible_shadow = False
        if 'glass' in o.name: o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(g); o.visible_shadow = False
    fl = bpy.data.materials.new('Flamme'); fl.use_nodes = True; nt = fl.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .5, .14, 1); em.inputs[1].default_value = 60; nt.links.new(em.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.009, segments=16, ring_count=10); f = bpy.context.object; f.scale = (.8, .8, 1.9); f.data.materials.append(fl); f.visible_shadow = False; f.visible_diffuse = False
    f.parent = p[0]; f.location = (0, 0, .135)
    l = bpy.data.lights.new('Lampe', 'POINT'); l.energy = energy; l.color = col; l.shadow_soft_size = .022; lo = link(bpy.data.objects.new('Lampe', l)); lo.parent = p[0]; lo.location = (0, 0, .14)
    return dict(root=p[0], obs=p, light=l, flame=f, em=em, e0=energy)


def area(loc, target, energy, col, size, name='area', spread=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.color = col; l.size = size
    if spread: l.spread = spread
    o = link(bpy.data.objects.new(name, l)); o.location = loc; o.rotation_euler = (V(target)-V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o


def world(col, strength=1.0, hdri=None, rot=0):
    w = bpy.data.worlds.new('w'); S().world = w; w.use_nodes = True; nt = w.node_tree; b = nt.nodes['Background']; b.inputs[1].default_value = strength; b.inputs[0].default_value = (*col, 1)
    if hdri:
        n = nt.nodes.new('ShaderNodeTexEnvironment'); n.image = bpy.data.images.load(f'{W}/assets/h/{hdri}.hdr'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, rot)
        nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0]); hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .35; nt.links.new(n.outputs[0], hs.inputs['Color'])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(hs.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*col, 1); nt.links.new(mx.outputs[2], b.inputs[0])


# ------------------------------------------------------------------ Figur
class Char:
    def __init__(s, body='Gruber'):
        s.b = bpy.data.objects[body]; s.r = s.b.parent; s.parts = [o for o in bpy.data.objects if o.parent == s.r]
        s.r.show_in_front = False; s._keys(); s.new_eyes({'Gruber': (.20, .27, .33), 'Ben': (.17, .10, .055), 'Es': (.62, .64, .62), 'Mann': (.085, .045, .025), 'Frau': (.085, .045, .025), 'Martin': (.16, .20, .15)}.get(body, (.34, .39, .40)))
    def _keys(s):
        """Mimik der Haut auf Brauen, Wimpern und Zaehne uebertragen."""
        from mathutils.kdtree import KDTree
        kb = s.b.data.shape_keys.key_blocks; n = len(s.b.data.vertices); base = np.zeros(n*3, np.float32); kb[0].data.foreach_get('co', base); base = base.reshape(-1, 3)
        body = s.b.vertex_groups['body'].index; ok = [v.index for v in s.b.data.vertices if any(g.group == body and g.weight > .5 for g in v.groups) and v.co.z > s.r.data.bones['eye.L'].head_local.z-.28]
        kd = KDTree(len(ok)); [kd.insert(base[i], i) for i in ok]; kd.balance(); s.kk = [s.b.data.shape_keys]
        D = {}
        for k in kb[1:]:
            a = np.zeros(n*3, np.float32); k.data.foreach_get('co', a); D[k.name] = a.reshape(-1, 3)-base
        for o in s.parts:
            if not any(t in o.name for t in ('brow', 'lash', 'teeth')): continue
            if o.data.shape_keys: s.kk.append(o.data.shape_keys); continue
            co = [v.co.copy() for v in o.data.vertices]; o.shape_key_add(name='Basis'); near = [kd.find_n(c, 4) for c in co]
            for nm, d in D.items():
                if 'brow' in o.name and nm.startswith(('eyeBlink', 'eyeLook')): continue
                if 'teeth' in o.name and nm not in ('jawOpen', 'jawForward', 'jawLeft', 'jawRight'): continue
                if 'teeth' in o.name:
                    low = s._lower(o); chin = np.abs(d).sum(1).argmax(); dv = V(d[chin]); dl = [dv*.8 if low[i] else V((0, 0, 0)) for i in range(len(co))]
                else: dl = [sum((V(d[i])/(ds+1e-4) for _, i, ds in nn), V())/sum(1/(ds+1e-4) for _, _, ds in nn) for nn in near]
                if max(x.length for x in dl) < 1e-5: continue
                k = o.shape_key_add(name=nm, from_mix=False)
                for i, x in enumerate(dl): k.data[i].co = co[i]+x
                k.value = 0
            s.kk.append(o.data.shape_keys)
    def _lower(s, o):
        """Zahnteile, die zum Unterkiefer gehoeren (zusammenhaengende Stuecke)."""
        n = len(o.data.vertices); p = list(range(n))
        def r(i):
            while p[i] != i: p[i] = p[p[i]]; i = p[i]
            return i
        for e in o.data.edges: p[r(e.vertices[0])] = r(e.vertices[1])
        z = {}; [z.setdefault(r(i), []).append(o.data.vertices[i].co.z) for i in range(n)]; m = {k: sum(v)/len(v) for k, v in z.items()}; al = [v.co.z for v in o.data.vertices]; mid = (max(al)+min(al))/2
        return [m[r(i)] < mid for i in range(n)]
    def face(s, **kw):
        alias = {}
        for k, v in kw.items():
            for n in ([k] if any(k in x.key_blocks for x in s.kk) else [k+'Left', k+'Right']): alias[n] = v
        for sd, nm in (('L', 'Left'), ('R', 'Right')):  # Lider gehen mit dem Augapfel mit
            if sd not in getattr(s, 'gz', {}): continue
            yaw, pit = s.gz[sd]; yaw = yaw if sd == 'L' else -yaw; op = 1-alias.get('eyeBlink'+nm, 0)
            for k, v in (('eyeLookOut', yaw/27), ('eyeLookIn', -yaw/27), ('eyeLookUp', pit/24), ('eyeLookDown', -pit/24)): alias[k+nm] = max(0, min(1, v))*op
        for sk in s.kk:
            for b in sk.key_blocks[1:]: b.value = alias.get(b.name, 0)
    def reset(s):
        for p in s.r.pose.bones: p.matrix_basis = Matrix()
        bpy.context.view_layer.update()
    def aim(s, b, d):
        bpy.context.view_layer.update(); p = s.r.pose.bones[b]; q = (p.tail-p.head).normalized().rotation_difference(V(d).normalized()); s._ap(p, q)
    def rot(s, b, axis, deg):
        bpy.context.view_layer.update(); s._ap(s.r.pose.bones[b], Quaternion(V(axis), math.radians(deg)))
    def _ap(s, p, q):
        h = p.head.copy(); p.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ p.matrix; bpy.context.view_layer.update()
    def arm(s, side, up, low, hand=None): s.aim('upperarm01.'+side, up); s.aim('lowerarm01.'+side, low); s.aim('wrist.'+side, hand or low)
    def curl(s, side, a=60, thumb=30):
        for f in range(2, 6):
            for j in range(1, 4):
                p = s.r.pose.bones[f'finger{f}-{j}.{side}']; p.rotation_mode = 'XYZ'; p.rotation_euler = (math.radians(a*(1 if j > 1 else .8)), 0, 0)
        for j in (2, 3):
            p = s.r.pose.bones[f'finger1-{j}.{side}']; p.rotation_mode = 'XYZ'; p.rotation_euler = (math.radians(thumb), 0, 0)
    def new_eyes(s, iris=(.30, .36, .38), seed=1):
        """Augaepfel neu: Lederhaut mit Aederchen, Iris mit dunklem Rand, klare Hornhaut. Drehen sich um den eigenen Mittelpunkt."""
        old = [o for o in s.parts if 'eyes' in o.name][0]; P = np.array([v.co for v in old.data.vertices]); old.hide_render = True
        n = 1024; g = (np.arange(n)+.5)/n*2-1; X, Z = np.meshgrid(g, g); r = np.hypot(X, Z)*80; th = np.arctan2(Z, X); rng = np.random.default_rng(seed)
        sc = np.ones((n, n, 3))*np.array([.50, .455, .43]); sc *= (1-.007*np.clip(r-24, 0, None))[..., None]; red = np.clip((r-34)/46, 0, 1)
        vein = np.zeros((n, n))
        for _ in range(34):
            a = rng.uniform(0, 2*np.pi); rr = np.linspace(80, rng.uniform(30, 52), 500); aa = a+np.cumsum(rng.normal(0, .010, 500))
            x = ((np.cos(aa)*rr/80+1)/2*n).astype(int).clip(0, n-1); y = ((np.sin(aa)*rr/80+1)/2*n).astype(int).clip(0, n-1); w = np.linspace(1, .15, 500)
            for dx in (0, 1): vein[y, (x+dx).clip(0, n-1)] = np.maximum(vein[y, (x+dx).clip(0, n-1)], w)
        sc = sc*(1-red[..., None]*np.array([.04, .16, .18]))*(1-vein[..., None]*np.array([.10, .42, .42]))
        f = sum(a*np.sin(k*th+rng.uniform(0, 6.28)+.08*r*rng.normal()) for k, a in ((23, .30), (41, .28), (67, .24), (97, .20), (131, .16)))
        RI = 21.5; q = np.clip(r/RI, 0, 1); ir = np.array(iris)*(.62+.34*f*np.clip((q-.3)*3, 0, 1)+.30*np.exp(-((q-.52)/.12)**2))[..., None]; ir = ir*(1-.80*np.clip((q-.74)/.26, 0, 1)**1.7)[..., None]
        ir += np.exp(-((q-.45)/.10)**2)[..., None]*np.array([.07, .035, .0]); pu = np.clip((r-8.3)/1.0, 0, 1)[..., None]; ir = np.clip(ir, .004, 1)*pu+.002*(1-pu); m = np.clip((r-RI+1.6)/3.2, 0, 1); m = (m*m*(3-2*m))[..., None]
        px = np.ones((n, n, 4), np.float32); px[..., :3] = np.clip(ir*(1-m)+sc*m, 0, 1); im = bpy.data.images.new('auge', n, n, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(px.ravel()); im.update()
        mt = bpy.data.materials.new('Auge'); mt.use_nodes = True; nt = mt.node_tree; b = [x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'][0]; tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; nt.links.new(tx.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .6; b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Subsurface Weight'].default_value = 0
        cm = bpy.data.materials.new('Hornhaut'); cm.use_nodes = True; nt = cm.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); fr = nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.38; tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .03
        nt.links.new(fr.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
        s.balls = {}
        for sd in 'LR':
            Q = P[(P[:, 0] > 0) == (sd == 'L')]; R = (Q[:, 0].max()-Q[:, 0].min())/2; cx = (Q[:, 0].max()+Q[:, 0].min())/2; cz = (Q[:, 2].max()+Q[:, 2].min())/2; cy = Q[:, 1].min()+R
            piv = bpy.data.objects.new('augpivot.'+sd, None); link(piv); piv.rotation_mode = 'QUATERNION'; s.balls[sd] = (piv, V((cx, cy, cz)))
            for kind in (0, 1):
                nu, nv = 64, 72; A = np.radians(np.linspace(0, 125, nv)); vs = [(0, -1, 0)]; uv = [(.5, .5)]
                for a in A[1:]:
                    for u in range(nu): c = 2*math.pi*u/nu; vs.append((math.sin(a)*math.cos(c), -math.cos(a), math.sin(a)*math.sin(c))); d = min(math.degrees(a), 79.5)/80; uv.append((.5+.5*d*math.cos(c), .5+.5*d*math.sin(c)))
                va = np.array(vs); ang = np.degrees(np.arccos(np.clip(-va[:, 1], -1, 1)))
                if kind: va = va*(1.004+.055*np.clip(1-(ang/27)**2, 0, 1)**1.3)[:, None]
                else: va = va*(1-.030*np.clip(1-(ang/23)**2, 0, 1)**.7)[:, None]
                F = [(0, 1+u, 1+(u+1) % nu) for u in range(nu)]+[(1+i*nu+u, 1+(i+1)*nu+u, 1+(i+1)*nu+(u+1) % nu, 1+i*nu+(u+1) % nu) for i in range(nv-2) for u in range(nu)]
                me = bpy.data.meshes.new('auge'); me.from_pydata((va*R*.995).tolist(), [], F); ul = me.uv_layers.new(); ul.data.foreach_set('uv', [x for l in me.loops for x in uv[l.vertex_index]]); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(cm if kind else mt); me.update()
                import bmesh; bmm = bmesh.new(); bmm.from_mesh(me); bmesh.ops.recalc_face_normals(bmm, faces=bmm.faces); bmm.to_mesh(me); bmm.free()
                o = link(bpy.data.objects.new('augapfel', me)); o.parent = piv
                if kind: o.visible_shadow = False
    def eyes(s, target_w):
        """Blick auf einen Punkt. Merkt sich die Winkel, damit die Lider in face() mitgehen."""
        bpy.context.view_layer.update(); hd = s.r.pose.bones['head']; H = (hd.matrix @ hd.bone.matrix_local.inverted()); t = H.inverted() @ (s.r.matrix_world.inverted() @ V(target_w)); s.gz = {}
        for sd in 'LR':
            e = 'eye.'+sd; p = s.r.pose.bones[e]; c = s.balls[sd][1] if hasattr(s, 'balls') else p.bone.head_local; d = (t-c).normalized()
            q = V((0, -1, 0)).rotation_difference(d)
            if math.degrees(q.angle) > 27: q = Quaternion(q.axis, math.radians(27))  # weiter dreht sich kein Auge
            d = q @ V((0, -1, 0)); s.gz[sd] = (math.degrees(math.atan2(d.x, -d.y)), math.degrees(math.asin(d.z)))
            q = Quaternion((1, 0, 0), math.radians(6.5)) @ q  # Iris sitzt so mittig in der Lidspalte
            if hasattr(s, 'balls'): pv = s.balls[sd][0]; pv.matrix_world = s.r.matrix_world @ H @ Matrix.Translation(c) @ q.to_matrix().to_4x4()
            else: p.matrix_basis = Matrix(); bpy.context.view_layer.update(); s._ap(p, (H.to_3x3() @ q.to_matrix() @ H.to_3x3().inverted()).to_quaternion())
    def reach(s, side, wrist_w, pole_w, hand_w=None):
        """Arm greift einen festen Punkt (Zwei-Knochen-IK)."""
        bpy.context.view_layer.update(); I = s.r.matrix_world.inverted(); B = s.r.pose.bones; t = I @ V(wrist_w); po = (I.to_3x3() @ V(pole_w)).normalized()
        sh = B['upperarm01.'+side].head.copy(); a = (B['lowerarm01.'+side].head-sh).length; b = (B['wrist.'+side].head-B['lowerarm01.'+side].head).length
        v = t-sh; L = min(v.length, (a+b)*.995); s.miss = max(0, v.length-(a+b)); n = v.normalized(); x = (a*a-b*b+L*L)/(2*L); h = math.sqrt(max(0, a*a-x*x)); pp = (po-n*po.dot(n)).normalized(); el = sh+n*x+pp*h
        q = (B['lowerarm01.'+side].head-sh).normalized().rotation_difference((el-sh).normalized()); s._ap(B['upperarm01.'+side], q)
        e2 = B['lowerarm01.'+side].head.copy(); q = (B['wrist.'+side].head-e2).normalized().rotation_difference((t-e2).normalized()); s._ap(B['lowerarm01.'+side], q)
        if hand_w: s.aim('wrist.'+side, I.to_3x3() @ V(hand_w))
    def wp(s, b, tail=False):
        bpy.context.view_layer.update(); p = s.r.pose.bones[b]; return s.r.matrix_world @ (p.tail if tail else p.head)
    def grip(s, side): return (s.wp(f'finger3-1.{side}') + s.wp(f'finger3-2.{side}', True))/2


def dark(ch, k=.05):
    """Figur fast schwarz: nur Silhouette."""
    m = flat('Schatten', (.012, .012, .014), .9, spec=.1)
    for o in ch.parts:
        if any(t in o.name for t in ('eyes', 'lash', 'brow', 'teeth')) or o == ch.b: continue
        o.data.materials.clear(); o.data.materials.append(m)


# ------------------------------------------------------------------ Kamera + Render
def camera(lens=35, fstop=2.8):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.dof.use_dof = fstop is not None; c.clip_start = .02; c.clip_end = 400
    if fstop: c.dof.aperture_fstop = fstop
    o = link(bpy.data.objects.new('cam', c)); S().camera = o; return o

def look(cam, loc, tgt, lens=None, focus=None, roll=0, t=0, shake=.004):
    """Kamera mit minimaler Atembewegung wie aus der Hand."""
    n = lambda k: noise.noise(V((t*.55, k*7.7, 0)))
    loc = V(loc)+V((n(1), n(2), n(3)))*shake; tgt = V(tgt)+V((n(4), n(5), n(6)))*shake*1.5
    cam.location = loc; q = (tgt-loc).to_track_quat('-Z', 'Y'); cam.rotation_euler = (q @ Quaternion((0, 0, 1), math.radians(roll))).to_euler()
    if lens: cam.data.lens = lens
    cam.data.dof.focus_distance = (V(focus)-loc).length if focus else (tgt-loc).length

def smooth(a, b, t): x = min(1, max(0, (t-a)/(b-a))) if b != a else float(t >= a); return x*x*(3-2*x)
def lerp(a, b, k): return V(a).lerp(V(b), k) if hasattr(a, '__len__') else a+(b-a)*k
def flick(t, a=.12): return 1+a*(noise.noise(V((t*5, 1.3, 0)))+.6*noise.noise(V((t*13, 4.3, 0))))

def setup(w=720, h=1280, spp=24, threads=None):
    for o in bpy.data.objects:  # Hilfskoerper aus fremden Modellen nie zeigen
        if 'stash' in o.name.lower(): o.hide_render = True
    s = S(); r = s.render; r.engine = 'CYCLES'; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100; c = s.cycles
    c.samples = 4 if spp == 6 else spp; c.light_sampling_threshold = .05 if spp == 6 else .01; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 3; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.transparent_max_bounces = 8; c.volume_bounces = 0; c.sample_clamp_indirect = 3; c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 1; r.use_persistent_data = True; r.use_motion_blur = False; s.render.film_transparent = False
    if threads: r.threads_mode = 'FIXED'; r.threads = threads
    r.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(r.image_settings, 'media_type') else r.image_settings.media_type
    r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'DWAA'


def fog(col, dens=.018, zfall=.10, emit=1.0):
    """Nebel direkt im Material: Mischung nach Entfernung und Hoehe (rauschfrei)."""
    for m in bpy.data.materials:
        nt = m.node_tree
        if not nt or m.name.startswith(('rauch', 'Umriss')): continue
        for ou in [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']:
            if not ou.inputs[0].links: continue
            src = ou.inputs[0].links[0].from_socket; N = nt.nodes.new; lk = nt.links.new
            cd = N('ShaderNodeCameraData'); lp = N('ShaderNodeLightPath'); ge = N('ShaderNodeNewGeometry'); sp = N('ShaderNodeSeparateXYZ'); lk(ge.outputs['Position'], sp.inputs[0])
            def M(op, a, b): 
                n = N('ShaderNodeMath'); n.operation = op
                for i, q in enumerate((a, b)): 
                    if isinstance(q, (int, float)): n.inputs[i].default_value = q
                    else: lk(q, n.inputs[i])
                return n.outputs[0]
            hz = M('EXPONENT', M('MULTIPLY', M('MAXIMUM', sp.outputs[2], 0.0), -zfall), 0.0); od = M('MULTIPLY', M('MULTIPLY', cd.outputs['View Distance'], -dens), hz)
            f = M('MULTIPLY', M('SUBTRACT', 1.0, M('EXPONENT', od, 0.0)), lp.outputs['Is Camera Ray'])
            em = N('ShaderNodeEmission'); em.inputs[0].default_value = (*col, 1); em.inputs[1].default_value = emit
            mx = N('ShaderNodeMixShader'); lk(f, mx.inputs[0]); lk(src, mx.inputs[1]); lk(em.outputs[0], mx.inputs[2])
            # Blattkarten: Transparenz erhalten
            tr = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED' and n.inputs['Alpha'].links]
            if tr:
                t = N('ShaderNodeBsdfTransparent'); m2 = N('ShaderNodeMixShader'); lk(tr[0].inputs['Alpha'].links[0].from_socket, m2.inputs[0]); lk(t.outputs[0], m2.inputs[1]); lk(mx.outputs[0], m2.inputs[2]); lk(m2.outputs[0], ou.inputs[0])
            else: lk(mx.outputs[0], ou.inputs[0])


def sky(top, hor, strength=1.0):
    """Himmel nur fuer die Kamera: Verlauf Horizont -> Zenit, Beleuchtung bleibt getrennt."""
    nt = S().world.node_tree; N = nt.nodes.new; lk = nt.links.new; b = nt.nodes['Background']; ou = [n for n in nt.nodes if n.type == 'OUTPUT_WORLD'][0]
    tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); lk(tc.outputs['Generated'], sp.inputs[0]); no = N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.2; no.inputs['Detail'].default_value = 6; mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 3.5); lk(tc.outputs['Generated'], mp.inputs[0]); lk(mp.outputs[0], no.inputs['Vector'])
    ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .5; ad.inputs[2].default_value = -.25; lk(no.outputs[0], ad.inputs[0]); a2 = N('ShaderNodeMath'); lk(sp.outputs[2], a2.inputs[0]); lk(ad.outputs[0], a2.inputs[1])
    cr = N('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .02; e[0].color = (*hor, 1); e[1].position = .62; e[1].color = (*top, 1); lk(a2.outputs[0], cr.inputs[0])
    bg = N('ShaderNodeBackground'); lk(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; lp = N('ShaderNodeLightPath'); mx = N('ShaderNodeMixShader'); lk(lp.outputs['Is Camera Ray'], mx.inputs[0]); lk(b.outputs[0], mx.inputs[1]); lk(bg.outputs[0], mx.inputs[2]); lk(mx.outputs[0], ou.inputs[0])
