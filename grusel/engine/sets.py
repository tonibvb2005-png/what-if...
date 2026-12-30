from lib import *
random.seed(7)

# =================================================================== DACHBODEN
HEAP = (-1.75, 6.3)
def heap_h(x, y):
    x = np.asarray(x, float); y = np.asarray(y, float)
    d = np.sqrt(((x-HEAP[0])/1.55)**2+((y-HEAP[1])/1.75)**2); h = .88*np.clip(1-d**2.2, 0, 1)
    h = h + .06*fbm(x, y, 2.2, 3, 4)*np.clip(1.2-d, 0, 1)*2
    # Mulde in Koerperform: Rumpf + Kopf + Beine, leicht gedreht
    ca, sa = math.cos(.35), math.sin(.35); u = (x-HEAP[0]-.1)*ca+(y-HEAP[1]+.1)*sa; w = -(x-HEAP[0]-.1)*sa+(y-HEAP[1]+.1)*ca
    ell = lambda cu, cw, ru, rw: np.exp(-(((u-cu)/ru)**2+((w-cw)/rw)**2)**1.6)
    m = np.maximum.reduce([ell(0, .25, .33, .40), ell(0, .84, .19, .20), .85*ell(-.13, -.45, .15, .5), .85*ell(.15, -.45, .15, .5)])
    rim = np.exp(-((u/.52)**2+((w)/1.15)**2)**2)
    return np.maximum(h + .05*rim*(1-m) - .50*m, .0)

def attic(moon=1.0, gaps=True):
    wood = pbr('weathered_planks', 1.6, (.50, .40, .31), .8, .9); fl = pbr('old_wood_floor', 1.7, (.55, .45, .36), .8, .9); bm = pbr('rough_wood', 1.0, (.46, .34, .25), .8, 1.0)
    X, RZ, EZ, Y1 = 3.4, 3.35, .25, 9.4
    # Boden mit Luke
    hx, hy0, hy1 = .5, 1.0, 2.1
    for (a, b, c, d) in ((-X, 0, -hx, Y1), (hx, 0, X, Y1), (-hx, 0, hx, hy0), (-hx, hy1, hx, Y1)):
        o = quad([(a, b, 0), (c, b, 0), (c, d, 0), (a, d, 0)], fl)
        o.data.uv_layers[0].data.foreach_set('uv', [v for p in ((a, b), (c, b), (c, d), (a, d)) for v in (p[0], p[1])])
    for x0, x1, y0, y1 in ((-hx-.05, hx+.05, hy0-.05, hy0), (-hx-.05, hx+.05, hy1, hy1+.05), (-hx-.05, -hx, hy0, hy1), (hx, hx+.05, hy0, hy1)):
        box(((x0+x1)/2, (y0+y1)/2, -.06), (x1-x0, y1-y0, .2), bm)
    dkm = flat('unten', (.05, .035, .025), 1); box((0, 1.6, -2.4), (3, 3, .02), dkm); [box(a, b, dkm) for a, b in (((-1.5, 1.6, -1.25), (.02, 3, 2.3)), ((1.5, 1.6, -1.25), (.02, 3, 2.3)), ((0, .1, -1.25), (3, .02, 2.3)), ((0, 3.1, -1.25), (3, .02, 2.3)))]
    # Dachhaut, links mit zwei fehlenden Ziegeln
    def roof(sg, y0, y1, a=0, b=1):
        P = lambda k, y: (sg*X*(1-k), y, EZ+(RZ-EZ)*k)
        L = math.hypot(X, RZ-EZ); o = quad([P(a, y0), P(a, y1), P(b, y1), P(b, y0)], wood)
        o.data.uv_layers[0].data.foreach_set('uv', [v for p in ((a*L, y0), (a*L, y1), (b*L, y1), (b*L, y0)) for v in p])
    roof(1, 0, Y1)
    if gaps:
        G = [(5.55, 5.83), (6.55, 6.83)]; k0, k1 = .36, .47; y = 0
        for g in G: roof(-1, y, g[0]); roof(-1, g[0], g[1], 0, k0); roof(-1, g[0], g[1], k1, 1); y = g[1]
        roof(-1, y, Y1)
    else: roof(-1, 0, Y1)
    for i in range(12):
        y = .25+i*.82
        for sg in (-1, 1): beam((sg*(X-.05), y, EZ-.02), (sg*.02, y, RZ-.12), .11, .15, bm, up=(0, 1, 0))
        if i % 3 == 1:
            beam((-1.62, y+.1, 1.78), (1.62, y+.1, 1.78), .13, .17, bm)
            for sg in ((-1, 1) if i != 7 else (1,)): beam((sg*1.35, y+.1, 0), (sg*1.35, y+.1, 1.98), .14, .14, bm, up=(0, 1, 0)); beam((sg*1.35, y+.1, 1.35), (sg*.85, y+.1, 1.75), .08, .09, bm, up=(0, 1, 0))
    for sg in (-1, 1): beam((sg*1.35, 0, 2.02), (sg*1.35, Y1, 2.02), .14, .16, bm)
    beam((0, 0, RZ-.12), (0, Y1, RZ-.12), .12, .18, bm)
    # Giebelwaende, hinten mit kleinem Fenster
    pl = pbr('raw_plank_wall', 2.0, (.5, .4, .32), .8, .9)
    mesh('g0', [(-X, 0, 0), (X, 0, 0), (X, 0, EZ), (0, 0, RZ), (-X, 0, EZ)], [(0, 1, 2, 3, 4)], pl, [(-X, 0), (X, 0), (X, EZ), (0, RZ), (-X, EZ)])
    w, z0, z1 = .32, 1.05, 1.75; y = Y1
    def pan(p): mesh('g', [(a, y, b) for a, b in p], [tuple(range(len(p)))], pl, p)
    zz = lambda x: RZ-(RZ-EZ)*abs(x)/X
    pan([(-X, 0), (-w, 0), (-w, zz(w)), (-X, EZ)]); pan([(w, 0), (X, 0), (X, EZ), (w, zz(w))]); pan([(-w, 0), (w, 0), (w, z0), (-w, z0)]); pan([(-w, z1), (w, z1), (w, zz(w)), (0, RZ), (-w, zz(w))])
    for a, b in (((-w, z0), (w, z0)), ((-w, z1), (w, z1)), ((-w, z0), (-w, z1)), ((w, z0), (w, z1)), ((0, z0), (0, z1)), ((-w, 1.4), (w, 1.4))): beam((a[0], y-.02, a[1]), (b[0], y-.02, b[1]), .05, .05, bm, up=(0, 1, 0))
    # Stroh
    dk = flat('Strohkern', (.16, .11, .05), 1)
    xs = np.linspace(-3.35, .2, 130); ys = np.linspace(4.2, 8.4, 150); grid('heap', xs, ys, lambda a, b: heap_h(a, b)-.012, dk)
    straw('strohhaufen', 42000, (-3.35, .1, 4.3, 8.3), heap_h, 1, lift=.045, dens=lambda x, y: (heap_h(x, y) > .015)*1.0)
    straw('strohboden', 9000, (-3.3, 3.3, .1, 9.2), lambda x, y: np.zeros_like(x), 2, dens=lambda x, y: .15+.85*np.exp(-((x-HEAP[0])**2+(y-HEAP[1])**2)/5)-1.0*((abs(x) < .6) & (y > .9) & (y < 2.2)))
    # Geruempel (bewohnt, nicht leer)
    prop('treasure_chest', (2.15, 3.6, 0), -78, 1.0); prop('wooden_crate_02', (2.35, 5.0, 0), -95); prop('wooden_crate_01', (2.32, 4.98, .46), -80); prop('spinning_wheel_01', (1.75, 6.5, 0), 40, 1.1)
    prop('wine_barrel_01', (2.45, 7.5, 0), 20); prop('wine_barrel_01', (1.6, 8.35, 0), 80); prop('wicker_basket_01', (2.2, 3.55, .62), 15, 1.25); prop('wooden_bucket_01', (1.15, 5.55, 0), 40)
    prop('wooden_ladder', (.35, 8.6, 0), 20, 1.05); prop('wooden_broom', (1.28, 3.1, .13), 80, 1, tilt=(0, .12)); prop('old_bed_frame', (2.35, 1.6, 0), 8, .95); prop('wooden_stool_01', (-1.9, 3.5, 0), 10)
    prop('painted_wooden_chair_01', (-2.0, 1.9, 0), 130, gain=.6); prop('wooden_crate_01', (-2.5, 2.9, 0), 12); prop('wooden_bucket_02', (.9, 7.4, 0)); prop('vintage_suitcase', (-1.9, .9, 0), 25, 1.0, only=('_02_',), gain=.7); prop('street_rat', (.75, 5.0, 0), 215, 1.0, gain=.7)
    # Haengende Laken und Seile
    cl = flat('Leinen', (.34, .31, .27), .95)
    def sheet(x, y, w, h, z, seed, ax=0):
        us = np.linspace(0, 1, 60); vs = np.linspace(0, 1, 50); U, Q = np.meshgrid(us, vs); fold = (.05+.07*Q)*np.sin(U*19+seed+2*np.sin(U*5+seed))+.05*Q*np.sin(U*7+seed*2); sag = -.09*np.sin(U*np.pi)*(1-Q)
        A = (U-.5)*w; P = np.stack([x+A if ax == 0 else x+fold, y+fold if ax == 0 else y+A, z+sag-Q*h*(1+.05*np.sin(U*11+seed))], -1).reshape(-1, 3); i = np.arange(49*60).reshape(49, 60)[:, :-1].ravel()
        mesh('laken', P, np.stack([i, i+1, i+61, i+60], 1), cl, None, True)
    sheet(.75, 7.0, 1.1, 1.35, 1.95, 1.0); sheet(-.55, 8.3, 1.0, 1.2, 1.95, 4.2)
    beam((-1.35, 7.0, 1.97), (1.35, 7.0, 1.97), .012, .012, bm); beam((-1.35, 8.3, 1.97), (1.35, 8.3, 1.97), .012, .012, bm)
    world((.012, .018, .03), 1.0); sky((.10, .17, .32), (.16, .25, .42), .55*moon)
    # Mond durch Ziegelluecken und Fenster
    l = bpy.data.lights.new('mond', 'SUN'); l.energy = 5.5*moon; l.color = (.55, .72, 1); l.angle = .012; o = link(bpy.data.objects.new('mond', l)); d = V((.78, .06, -1.0)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if False:
        m = bpy.data.materials.new('strahl'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); ou = nt.nodes.new('ShaderNodeOutputMaterial'); ad = nt.nodes.new('ShaderNodeAddShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.5, .7, 1, 1); em.inputs[1].default_value = .0045*moon
        nt.links.new(tr.outputs[0], ad.inputs[0]); nt.links.new(em.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], ou.inputs[0])
        for g in G:
            P = lambda k, y: V((-X*(1-k), y, EZ+(RZ-EZ)*k)); q = [P(k0, g[0]), P(k0, g[1]), P(k1, g[1]), P(k1, g[0])]; e = [p+d*((p.z-.25)/1.0) for p in q]
            b = mesh('strahl', q+e, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m); b.visible_shadow = b.visible_diffuse = b.visible_glossy = False
    area((0, 9.9, 1.6), (0, 5, .6), 60*moon, (.5, .68, 1), .6)
    area((0, 2, 3.0), (0, 5, 0), 2.2, (.4, .55, 1), 3.0)          # sehr schwaches Fuelllicht
    area((1.2, 9.0, 2.6), (0, 4, .5), 3.0, (.4, .55, 1), 1.5)


# =================================================================== STUBE
def key(loc, mat, s=1.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=.017*s, minor_radius=.0032*s, location=V(loc)+V((0, 0, -.017*s))); a = bpy.context.object; a.rotation_euler = (math.pi/2, 0, 0); a.data.materials.append(mat); a.data.shade_smooth()
    x, y, z = loc; box((x, y, z-.075*s), (.007*s, .007*s, .085*s), mat, bevel=.002); box((x+.011*s, y, z-.106*s), (.018*s, .004*s, .008*s), mat, bevel=.001); box((x+.009*s, y, z-.092*s), (.014*s, .004*s, .006*s), mat, bevel=.001)

def window(cx, y, cz, w, h, bm, out=(.05, .09, .17), inward=-1):
    m = flat('Nacht', out, 1, emit=1.0); quad([(cx-w/2, y+.02, cz-h/2), (cx+w/2, y+.02, cz-h/2), (cx+w/2, y+.02, cz+h/2), (cx-w/2, y+.02, cz+h/2)], m)
    for a, b, t in (((-w/2, -h/2), (w/2, -h/2), .07), ((-w/2, h/2), (w/2, h/2), .07), ((-w/2, -h/2), (-w/2, h/2), .07), ((w/2, -h/2), (w/2, h/2), .07), ((0, -h/2), (0, h/2), .045), ((-w/2, h*.12), (w/2, h*.12), .035)):
        beam((cx+a[0], y+inward*.02, cz+a[1]), (cx+b[0], y+inward*.02, cz+b[1]), t, .06, bm, up=(0, 1, 0))
    box((cx, y+inward*.09, cz-h/2-.045), (w+.16, .2, .035), bm)

def room(x0, x1, y1, h, floor='cobblestone_floor_08', ceil=True):
    wl = pbr('worn_plaster_wall', 2.6, (.66, .58, .48), .7, .9); f = pbr(floor, 1.8, (.5, .45, .4), .7, 1.0); bm = pbr('rough_wood', 1.0, (.40, .29, .21), .8, 1.0); c = pbr('weathered_planks', 1.5, (.42, .33, .25), .8, .9)
    quad([(x0, 0, 0), (x1, 0, 0), (x1, y1, 0), (x0, y1, 0)], f); quad([(x0, y1, 0), (x1, y1, 0), (x1, y1, h), (x0, y1, h)], wl); quad([(x0, 0, 0), (x0, y1, 0), (x0, y1, h), (x0, 0, h)], wl); quad([(x1, y1, 0), (x1, 0, 0), (x1, 0, h), (x1, y1, h)], wl); quad([(x1, 0, 0), (x0, 0, 0), (x0, 0, h), (x1, 0, h)], wl)
    if ceil:
        quad([(x0, 0, h), (x1, 0, h), (x1, y1, h), (x0, y1, h)], c)
        for i in range(int(y1/.8)+1): beam((x0, .35+i*.8, h-.07), (x1, .35+i*.8, h-.07), .15, .16, bm)
    for a, b in (((x0, y1-.01), (x1, y1-.01)), ((x0+.01, 0), (x0+.01, y1)), ((x1-.01, 0), (x1-.01, y1))): beam((*a, .06), (*b, .06), .03, .12, bm)
    return bm

def kitchen(newspaper=True, dinner=False):
    X0, X1, Y1, H = -2.3, 2.3, 4.6, 2.35; bm = room(X0, X1, Y1, H)
    window(-.75, Y1, 1.4, .8, .95, bm)
    cu = flat('Vorhang', (.30, .26, .2), .95)
    for sg in (-1, 1):
        us = np.linspace(0, 1, 40); vs = np.linspace(0, 1, 24); U, Q = np.meshgrid(us, vs); P = np.stack([-.75+sg*(.27+.21*U*(1-.25*np.sin(Q*3))), Y1-.13+.025*np.sin(U*26), 1.98-1.05*Q], -1).reshape(-1, 3); i = np.arange(23*40).reshape(23, 40)[:, :-1].ravel(); mesh('v', P, np.stack([i, i+1, i+41, i+40], 1), cu, None, True)
    beam((-1.35, Y1-.13, 2.0), (-.15, Y1-.13, 2.0), .02, .02, bm)
    # Herrgottswinkel
    box((1.05, Y1-.03, 1.75), (.045, .03, .46), bm); box((1.05, Y1-.03, 1.84), (.27, .03, .045), bm)
    prop('vintage_cabinet_01', (1.72, 3.55, 0), -90, .82, tint=(.6, .5, .42), gain=.9)
    prop('painted_wooden_cabinet', (-1.85, 1.3, 0), 90, .85, gain=.55); prop('jug_01', (-1.85, 1.45, 1.0), 40, 1, sat=0, gain=.6); prop('brass_pan_01', (-2.24, 1.9, 1.75), 0, 1.3, tilt=(0, 1.57)); prop('brass_pan_01', (-2.24, 1.45, 1.8), 0, 1.0, tilt=(0, 1.57)); prop('wicker_basket_01', (-1.85, 1.0, 1.0), 85)
    # Ofen mit Rohr
    ir = flat('Eisen', (.03, .028, .026), .55, metal=.6); box((-1.75, 3.75, .45), (.75, .6, .75), ir, bevel=.02); box((-1.75, 3.75, .84), (.82, .66, .04), ir)
    for x, y in ((-2.05, 3.5), (-1.45, 3.5), (-2.05, 4.0), (-1.45, 4.0)): box((x, y, .05), (.05, .05, .12), ir)
    gl = flat('Glut', (1, .28, .05), 1, emit=7); quad([(-1.86, 3.445, .36), (-1.62, 3.445, .36), (-1.62, 3.445, .44), (-1.86, 3.445, .44)], gl); box((-1.74, 3.44, .52), (.34, .02, .1), ir)
    bpy.ops.mesh.primitive_cylinder_add(radius=.07, depth=1.5, location=(-1.9, 3.95, 1.6)); bpy.context.object.data.materials.append(ir)
    prop('wooden_bucket_01', (-1.05, 4.15, 0), 30); prop('wooden_broom', (2.15, 2.3, .13), 88, tilt=(0, .1)); prop('wooden_stool_01', (-1.2, .8, 0))
    prop('wooden_table_02', (0, 2.45, 0), 0, (1.4, 1.15, 1.0), tint=(.55, .5, .44), sat=.4)
    straw('krumen', 260, (-2, 2, .5, 4.4), lambda x, y: x*0, 9, lmin=.04, lmax=.14)
    area((-.75, Y1-.1, 1.5), (0, 2, .7), 9, (.42, .6, 1), .8); area((0, .4, 2.2), (0, 3, .6), 6, (.45, .55, .8), 1.6)
    world((.01, .013, .02), 1)
    return bm


# =================================================================== KAMMER
def bedroom():
    X0, X1, Y1, H = -1.6, 1.9, 3.6, 2.2; bm = room(X0, X1, Y1, H, 'old_wood_floor', ceil=False)
    # Decke aus echten Brettern mit Fugen, darueber wandert Licht
    pl = pbr('weathered_planks', 1.5, (.45, .35, .27), .8, 1.0); x = X0
    while x < X1: w = random.uniform(.17, .23); box((x+w/2, Y1/2, H+.02), (w-.011, Y1+.4, .03), pl, bevel=.003); x += w
    for i in range(4): beam((X0, .35+i*.95, H-.08), (X1, .35+i*.95, H-.08), .15, .17, bm)
    wl = flat('dunkel', (.05, .045, .04), 1); box((0, Y1/2, H+1.3), (5, 5, .02), wl);
    for a in ((-2.2, Y1/2, H+.65, .02, 5), (2.4, Y1/2, H+.65, .02, 5)): box(a[:3], (a[3], a[4], 1.3), wl)
    for y in (-.4, Y1+.4): box((0, y, H+.65), (5, .02, 1.3), wl)
    window(1.05, Y1, 1.35, .7, .85, bm, out=(.05, .09, .17))
    prop('old_bed_frame', (-.75, 2.35, 0), 180, 1.0, gain=.6)
    prop('ClassicNightstand_01', (.1, 3.25, 0), 0, .8, tint=(.6, .5, .42)); prop('wooden_candlestick', (.02, 3.2, .56), 0, 1.0); prop('decorative_book_set_01', (.2, 3.3, .56), 30, .8, sat=.4, gain=.7)
    prop('wooden_crate_02', (1.45, 1.6, 0), 90); prop('painted_wooden_chair_01', (1.35, 2.75, 0), 60, gain=.55)
    box((-1.565, 2.9, 1.72), (.03, .04, .42), bm); box((-1.565, 2.9, 1.8), (.03, .25, .04), bm)
    area((1.05, Y1-.15, 1.45), (-.7, 2.6, .6), 14, (.45, .63, 1), .7); area((.6, .3, 1.8), (-.6, 3, .6), .8, (.5, .55, .8), 1.4)
    world((.008, .011, .02), 1); return bm


# =================================================================== STALL
def stable():
    st = pbr('stone_wall', 2.2, (.55, .5, .44), .6, 1.2); fl = pbr('dirt_floor', 2, (.4, .34, .27), .7, 1); bm = pbr('rough_wood', 1.0, (.42, .31, .22), .8, 1.0); c = pbr('weathered_planks', 1.5, (.4, .32, .25), .8, .9)
    X0, X1, Y1, H = -2.4, 2.4, 4.4, 2.5
    quad([(X0, 0, 0), (X1, 0, 0), (X1, Y1, 0), (X0, Y1, 0)], fl); quad([(X0, Y1, 0), (X1, Y1, 0), (X1, Y1, H), (X0, Y1, H)], st); quad([(X0, 0, 0), (X0, Y1, 0), (X0, Y1, H), (X0, 0, H)], st); quad([(X1, Y1, 0), (X1, 0, 0), (X1, 0, H), (X1, Y1, H)], st); quad([(X0, 0, H), (X1, 0, H), (X1, Y1, H), (X0, Y1, H)], c)
    for i in range(6): beam((X0, .3+i*.8, H-.08), (X1, .3+i*.8, H-.08), .16, .18, bm)
    for x in (-1.25, 1.3): beam((x, 3.0, 0), (x, 3.0, H), .16, .16, bm, up=(0, 1, 0))
    for z in (.45, .8, 1.15): beam((1.3, 3.0, z), (X1, 3.0, z), .035, .13, bm)
    # Futtertrog mit Heu
    for a in (((-.05, 3.75, .5), (2.3, .04, .32)), ((-.05, 4.25, .5), (2.3, .04, .32)), ((-.05, 4.0, .36), (2.3, .5, .04)), ((-1.2, 4.0, .5), (.04, .5, .32)), ((1.1, 4.0, .5), (.04, .5, .32))): box(*a, bm)
    for x in (-1.0, .9): box((x, 4.0, .17), (.1, .45, .34), bm)
    hf = lambda x, y: .60+.13*np.exp(-((x+.1)/.8)**2)+.05*fbm(x, y, 5, 2, 3); grid('heu', np.linspace(-1.18, 1.08, 60), np.linspace(3.77, 4.23, 20), lambda a, b: hf(a, b)-.015, flat('hk', (.14, .11, .05), 1))
    straw('heu', 9000, (-1.2, 1.1, 3.74, 4.26), hf, 5, lift=.07, col=(.36, .31, .14));
    gh = lambda x, y: .035+.04*fbm(x, y, 1.6, 3, 8); straw('einstreu', 26000, (X0, X1, .2, 4.35), lambda x, y: np.maximum(0, gh(x, y)), 6, lift=.035)
    prop('wooden_bucket_01', (.02, 2.45, .02), 25, 1.15); mk = flat('Milch', (.86, .83, .76), .25, spec=.5); bpy.ops.mesh.primitive_cylinder_add(radius=.176, depth=.01, location=(.02, 2.45, .29), vertices=48); bpy.context.object.data.materials.append(mk)
    prop('wooden_stool_01', (-.62, 2.65, .02), 10, .8); prop('rusted_spade_01', (-1.9, 4.1, .0), 10, 1); prop('wooden_barrels_01', (0, 0, -9)); prop('wine_barrel_01', (-1.95, 3.5, 0)); prop('wooden_bucket_02', (1.85, 2.4, 0)); prop('wicker_basket_01', (-1.95, 3.5, .88), 20, 1.2)
    rp = flat('Seil', (.25, .19, .12), .95); beam((-1.25, 2.9, 1.9), (-1.25, 2.9, .9), .018, .018, rp, up=(0, 1, 0)); beam((-1.2, 2.88, 1.9), (-1.19, 2.88, 1.05), .018, .018, rp, up=(0, 1, 0))
    area((0, .3, 2.2), (0, 4, .5), 2.0, (.42, .56, 1), 1.5); world((.01, .013, .02), 1); return bm


# =================================================================== AUSSEN
FY = 27.0
def ground_h(x, y): return .32*fbm(x, y, .055, 3, 2) + .05*fbm(x, y, .5, 3, 5)*np.clip((np.abs(x)+2)/6, .3, 1)
def path_x(y): return .35*np.sin(np.asarray(y)*.21+.4)*np.clip((FY-3-np.asarray(y))/8, 0, 1)
STEP = .74
def prints_h(X, Y, y0=-14., y1=FY-.75):
    """Einzelne Schuhabdruecke: Sohle + Absatz, 7 cm tief, aufgeworfener Rand."""
    H = np.zeros_like(X); r = np.random.default_rng(3); n = int((y1-y0)/STEP)
    for i in range(n):
        cy = y0+i*STEP+r.normal(0, .03); sg = 1 if i % 2 else -1; cx = float(path_x(cy))+sg*.115+r.normal(0, .015); a = -sg*.14+r.normal(0, .05)+.35*.21*math.cos(cy*.21+.4)*-1
        k = (np.abs(Y-cy) < .34) & (np.abs(X-cx) < .3)
        if not k.any(): continue
        dx, dy = X[k]-cx, Y[k]-cy; u = dx*math.cos(a)+dy*math.sin(a); w = -dx*math.sin(a)+dy*math.cos(a)
        width = .052+.012*np.clip(w*8, -1, 1); so = np.maximum(np.abs(u/width)**2.6+np.abs((w-.055)/.115)**3, 0); he = np.abs(u/.042)**2.8+np.abs((w+.105)/.05)**3
        d = np.minimum(so, he); inside = 1/(1+np.exp((d-1)*7)); rim = np.exp(-((d**.4-1.32)/.22)**2); drag = .35*np.exp(-(u/.05)**2-((w+.24)/.09)**2)
        H[k] += -.075*inside + .016*rim*(1-inside) - .02*drag + .006*r.normal(0, 1, k.sum())*np.exp(-d*.5)
    return H

def snowmat():
    m = flat('Schnee', (.80, .85, .93), .6, spec=.25); nt = m.node_tree; N = nt.nodes.new; lk = nt.links.new; b = nt.nodes['Principled BSDF']; g = N('ShaderNodeNewGeometry'); prev = None
    for sc, st, di in ((3.5, .35, .10), (38, .35, .010), (260, .30, .0015)):
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 3; lk(g.outputs['Position'], n.inputs['Vector']); bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = di; lk(n.outputs[0], bp.inputs['Height'])
        if prev: lk(prev.outputs[0], bp.inputs['Normal'])
        prev = bp
    lk(prev.outputs[0], b.inputs['Normal']); return m

def exterior(mood='dawn', prints=True, glow=False, smoke=False, trees=True):
    sn = snowmat(); C = np.concatenate
    xs = C([-np.geomspace(1.6, 95, 60)[::-1], np.geomspace(1.6, 95, 60)]); ys = C([np.linspace(-45, 60, 150), np.linspace(63, 110, 20)])
    # Loch fuer das feine Spurfeld: grobes Gelaende aussen links/rechts
    xl = -np.geomspace(1.6, 95, 60)[::-1]; xr = -xl[::-1]
    for q in (xl, xr): grid('feld', q, ys, ground_h, sn)
    fx = np.arange(-1.6, 1.61, .02);
    if prints: grid('spuren', fx, np.arange(-15, FY+1, .02), lambda a, b: ground_h(a, b)+prints_h(a, b)+.004*fbm(a, b, 14, 2, 1), sn)
    else: grid('spuren', np.linspace(-1.6, 1.6, 30), np.linspace(-15, FY+1, 200), ground_h, sn)
    grid('hinten', np.linspace(-1.6, 1.6, 6), ys[ys < -14.6].tolist()+[-15.0] if 0 else np.linspace(-45, -15, 40), ground_h, sn); grid('h2', np.linspace(-1.6, 1.6, 6), np.linspace(FY+1, 110, 40), ground_h, sn)
    # ---- Hof
    pl = pbr('white_rough_plaster', 3.0, (.74, .71, .66), .6, .8); wd = pbr('raw_plank_wall', 2.2, (.42, .34, .28), .7, 1.0); bm = pbr('rough_wood', 1.0, (.33, .25, .19), .7, 1.0); rf = pbr('clay_roof_tiles_02', 2.4, (.55, .42, .36), .7, 1.0, snow=0); stn = pbr('stone_wall', 2.0, (.5, .47, .44), .5, 1.0)
    y0, y1, h, rz = FY, FY+8.5, 3.0, 7.6; xa, xm, xb = -9., 2.6, 13.; ym = (y0+y1)/2
    W4 = [(-7.2, 1.55), (-4.6, 1.55), (-2.0, 1.55)]; DX = .35
    gm = flat('Scheibe', (.02, .03, .045), .08, spec=.8); lit = flat('Licht', (1, .55, .2), 1, emit=2.6)
    quad([(xa, y0, -.6), (xm, y0, -.6), (xm, y0, h), (xa, y0, h)], pl); quad([(xm, y0, -.6), (xb, y0, -.6), (xb, y0, h), (xm, y0, h)], wd); quad([(xa, y0-.03, -.6), (xm, y0-.03, -.6), (xm, y0-.03, .28), (xa, y0-.03, .28)], stn)
    for x, m in ((xa, pl), (xb, wd)): mesh('giebel', [(x, y0, -.6), (x, y1, -.6), (x, y1, h), (x, ym, rz-.1), (x, y0, h)], [(0, 1, 2, 3, 4)], m, [(0, 0), (8.5, 0), (8.5, h), (4.25, rz), (0, h)])
    ov = .55; sl = (rz-h)/(ym-y0)
    for sg in (-1, 1):
        ye = y0-ov if sg < 0 else y1+ov; p = [(xa-.4, ye, h-ov*sl), (xb+.4, ye, h-ov*sl), (xb+.4, ym, rz), (xa-.4, ym, rz)]
        quad(p, rf, name='dach')
        # Schneedecke auf dem Dach: dick, oben buendig, Kante unregelmaessig, stellenweise abgerutscht
        us = np.linspace(xa-.45, xb+.45, 230); vs = np.linspace(0, 1, 60); U, Q = np.meshgrid(us, vs); edge = .05+.05*fbm(U, U*0, .8, 3, 7); T = np.clip((Q-edge)*14, 0, 1)*.16*(1+.6*fbm(U, Q*6, .9, 3, 2)); hole = fbm(U, Q*5.3, .35, 4, 11) > .33; T = np.where(hole, -.05, T)
        Yv = ye+(ym-ye)*Q; Zv = h-ov*sl+(rz-(h-ov*sl))*Q+T; P = np.stack([U, Yv, Zv], -1).reshape(-1, 3); i = np.arange(59*230).reshape(59, 230)[:, :-1].ravel(); f = np.stack([i, i+1, i+231, i+230], 1); mesh('dachschnee', P, f if sg < 0 else f[:, ::-1], sn, P[f.ravel()][:, :2], True)
    for x in np.arange(xa, xb, 1.05): beam((x, y0-.5, h-.78), (x, y0+.1, h-.14), .1, .12, bm)
    box(((xa+xb)/2, y0-ov, h-ov*sl-.05), (xb-xa+.8, .05, .16), bm)
    for k, (x, z) in enumerate(W4):
        g = lit if (glow and k == 1) else gm; quad([(x-.42, y0-.02, z-.55), (x+.42, y0-.02, z-.55), (x+.42, y0-.02, z+.55), (x-.42, y0-.02, z+.55)], g)
        for a, b, t in (((-.42, -.55), (.42, -.55), .09), ((-.42, .55), (.42, .55), .09), ((-.42, -.55), (-.42, .55), .09), ((.42, -.55), (.42, .55), .09), ((0, -.55), (0, .55), .05), ((-.42, .15), (.42, .15), .04)): beam((x+a[0], y0-.05, z+a[1]), (x+b[0], y0-.05, z+b[1]), t, .07, bm, up=(0, 1, 0))
        for sg in (-1, 1): box((x+sg*.71, y0-.06, z), (.46, .04, 1.12), wd, rot=(0, 0, sg*-.06))
        box((x, y0-.12, z-.62), (1.0, .22, .05), bm); box((x, y0-.12, z-.57), (.98, .2, .05), sn, bevel=.02)
    box((DX, y0-.03, 1.0), (1.0, .07, 2.05), wd); [box((DX+sg*.56, y0-.05, 1.0), (.13, .12, 2.15), bm) for sg in (-1, 1)]; box((DX, y0-.05, 2.12), (1.3, .13, .15), bm); box((DX, y0-.45, .06), (1.5, .8, .16), stn); box((DX+.36, y0-.09, 1.0), (.03, .05, .16), flat('Eisen', (.04, .04, .04), .4, metal=.8))
    box((7.6, y0-.06, 1.35), (3.0, .07, 2.75), wd); [box((x, y0-.1, 1.35), (.12, .06, 2.75), bm) for x in (6.1, 7.6, 9.1)]; beam((6.15, y0-.11, .1), (7.55, y0-.11, 2.6), .12, .05, bm, up=(0, 1, 0)); beam((9.05, y0-.11, .1), (7.65, y0-.11, 2.6), .12, .05, bm, up=(0, 1, 0))
    br = pbr('stone_wall', 1.2, (.5, .4, .35), .7, 1.0); CH = (-3.4, ym-.9, rz+.75); box((CH[0], CH[1], rz+.1), (.75, .75, 1.7), br); box((CH[0], CH[1], rz+.98), (.9, .9, .1), br); box((CH[0], CH[1], rz+1.06), (.86, .86, .08), sn, bevel=.03)
    # Hofleben: Holzstoss, Leiter, Faesser, Karren, Zaun, Brunnen
    lg = pbr('wood_trunk_wall', .8, (.45, .37, .3), .7, 1.0)
    for r in range(6):
        for c in range(13-r % 2):
            bpy.ops.mesh.primitive_cylinder_add(radius=random.uniform(.075, .1), depth=random.uniform(.5, .62), vertices=12, location=(3.3+c*.19+(r % 2)*.09, y0-.42, .1+r*.165), rotation=(math.pi/2, 0, random.uniform(-.05, .05))); bpy.context.object.data.materials.append(lg if random.random() < .8 else bm)
    box((4.45, y0-.42, 1.13), (2.6, .7, .1), sn, bevel=.04)
    prop('wine_barrel_01', (-8.3, y0-.7, 0), snow=.98); prop('wine_barrel_01', (-7.9, y0-1.4, 0), 40, snow=.98); prop('wooden_bucket_01', (1.5, y0-.7, .0), snow=.95); prop('hand_truck', (10.2, y0-.6, 0), 10); prop('wooden_ladder_02', (11.5, y0-.9, 0), 0, 1.5, snow=.95); prop('wooden_crate_02', (-6.0, y0-.6, 0), 4, snow=.98); prop('rusted_spade_01', (1.35, y0-.12, .55), 0)
    for sg, x0 in ((-1, -3.2), (1, 3.4)):
        prev = None
        for i in range(13):
            x = x0+sg*i*2.1; y = 13.5+.5*math.sin(i)+(.08*i*i if i > 6 else 0); z = float(ground_h(np.array([x]), np.array([y]))[0]); box((x, y, z+.5), (.11, .11, 1.35), bm, rot=(random.uniform(-.08, .08), random.uniform(-.08, .08), .3)); box((x, y, z+1.2), (.15, .15, .07), sn, bevel=.03); p = V((x, y, z))
            if prev and i not in (4,):
                for hh in (.5, .92): beam(prev+V((0, -.06, hh+random.uniform(-.05, .05))), p+V((0, -.06, hh+random.uniform(-.05, .05))), .035, .1, bm)
            prev = p
    # Wald
    if trees:
        src = []
        for n, ks in (('fir_tree_01', ('fir_tree_01_a_LOD1', 'fir_tree_01_b_LOD1', 'fir_tree_01_c_LOD1')),):
            with bpy.data.libraries.load(f'{W}/assets/m/{n}/{n}.blend') as (a, b): b.objects = list(ks)
            src += [o for o in b.objects if o]
        tint_obs(src, (.55, .62, .6), .5, .7, snow=.93); rr = random.Random(5)
        def tree(x, y, s):
            o = rr.choice(src).copy(); link(o); o.location = (x, y, float(ground_h(np.array([x]), np.array([y]))[0])-.15); o.rotation_euler = (0, 0, rr.uniform(0, 6.3)); o.scale = (s, s, s*rr.uniform(.9, 1.15)); o.visible_shadow = False
        for i in range(150):
            x = rr.uniform(-62, 62); tree(x, FY+rr.uniform(17, 45)+(-8 if abs(x) > 24 else 0), rr.uniform(.75, 1.25))
        for sg in (-1, 1):
            for i in range(45): tree(sg*rr.uniform(20, 48), rr.uniform(-20, FY+14), rr.uniform(.7, 1.2))
        for i in range(110): x = rr.uniform(-45, 45); tree(x, -rr.uniform(17, 42), rr.uniform(.75, 1.2)) if abs(x) > 1.2 else None
        with bpy.data.libraries.load(f'{W}/assets/m/dead_tree_trunk/dead_tree_trunk.blend') as (a, b): b.objects = a.objects
    # Rauch
    smk = None
    if smoke:
        m = bpy.data.materials.new('rauch'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; lk = nt.links.new; ou = N('ShaderNodeOutputMaterial'); mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); em.inputs[0].default_value = (.50, .56, .70, 1); em.inputs[1].default_value = .42
        tc = N('ShaderNodeTexCoord'); at = N('ShaderNodeUVMap'); mp = N('ShaderNodeMapping'); no = N('ShaderNodeTexNoise'); no.noise_dimensions = '4D'; no.inputs['Scale'].default_value = 1.5; no.inputs['Detail'].default_value = 5; no.inputs['Distortion'].default_value = .5; mp.inputs['Scale'].default_value = (3, 5, 1)
        lk(at.outputs[0], mp.inputs[0]); lk(mp.outputs[0], no.inputs['Vector']); sx = N('ShaderNodeSeparateXYZ'); lk(at.outputs[0], sx.inputs[0])
        def M(op, a, b=None, c=None):
            n = N('ShaderNodeMath'); n.operation = op
            for i, q in enumerate((a, b, c)):
                if q is None: continue
                if isinstance(q, (int, float)): n.inputs[i].default_value = q
                else: lk(q, n.inputs[i])
            return n.outputs[0]
        u = M('ABSOLUTE', M('MULTIPLY_ADD', sx.outputs[0], 2.0, -1.0)); edge = M('SUBTRACT', 1.0, M('POWER', u, 2.0)); fade = M('MULTIPLY', M('SUBTRACT', 1.0, sx.outputs[1]), M('MINIMUM', M('MULTIPLY', sx.outputs[1], 18.0), 1.0)); d = M('MULTIPLY', M('MULTIPLY', edge, fade), M('MINIMUM', M('MAXIMUM', M('MULTIPLY_ADD', no.outputs[0], 4.2, -1.45), 0.0), 1.0)); fac = M('MINIMUM', M('MULTIPLY', d, 1.25), .9)
        lk(fac, mx.inputs[0]); lk(tr.outputs[0], mx.inputs[1]); lk(em.outputs[0], mx.inputs[2]); lk(mx.outputs[0], ou.inputs[0])
        q = np.linspace(0, 1, 30); P = []; uv = []
        for t in q:
            cx = CH[0]+3.6*t**1.5; wdt = .28+2.3*t; P += [(cx-wdt, CH[1], rz+1.05+8.5*t), (cx+wdt, CH[1], rz+1.05+8.5*t)]; uv += [(0, t), (1, t)]
        f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(29)]; o = mesh('rauch', P, f, m, [uv[j] for g in f for j in g]); o.visible_shadow = False; o.visible_diffuse = False; smk = (mp, no)
    moods = dict(dawn=((.24, .36, .60), .42, (1.0, .70, .50), 1.7, (-.9, .42, -.21)), day=((.42, .5, .62), .6, (1, .82, .68), 1.3, (.85, .5, -.34)), dusk=((.10, .16, .30), .50, (.5, .64, 1.0), .75, (.85, .35, -.26)), night=((.05, .09, .19), .5, (.42, .6, 1.0), .55, (-.7, .5, -.6)))
    skc, st, sc, se, sd = moods[mood]; world(skc, st)
    l = bpy.data.lights.new('sonne', 'SUN'); l.energy = se*1.6; l.color = sc; l.angle = .05; o = link(bpy.data.objects.new('sonne', l)); o.rotation_euler = V(sd).to_track_quat('-Z', 'Y').to_euler()
    fc = dict(dawn=(.20, .27, .39), day=(.3, .35, .42), dusk=(.045, .07, .13), night=(.018, .032, .068))[mood]; E = dict(fog=(fc, dict(dawn=.013, day=.008, dusk=.009, night=.010)[mood])); S().world.node_tree.nodes['Background'].inputs[0].default_value = (*skc, 1); sky(*dict(dawn=((.07, .12, .23), (.34, .34, .38)), day=((.2, .28, .4), (.5, .5, .5)), dusk=((.028, .05, .12), (.13, .17, .27)), night=((.008, .016, .04), (.035, .06, .12)))[mood])
    return dict(E, ch=CH, smoke=smk, win=(W4[1][0], y0, W4[1][1]), sky=np.array(skc)*st)
