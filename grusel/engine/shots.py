import sys; sys.path.insert(0,'/tmp/claude-0/s/614535449490/scratchpad/w/src')
from sets import *
SH={}
def shot(name,fps=12):
    def d(f): SH[name]=(f,fps); return f
    return d
br=lambda t,f=.27,p=0: math.sin(2*math.pi*(f*t+p))
def blink(t,ts):
    return max([0]+[max(0,1-abs(t-b)/.09) for b in ts])
def sacc(t,ps,d=.055):
    """Blickspruenge: Ziel haelt still, dann schneller Sprung."""
    v=np.array(ps[0][1:],float)
    for p in ps[1:]: v=v+(np.array(p[1:],float)-v)*smooth(p[0],p[0]+d,t)
    return v
def lid(t,ts):
    """Lidschlag: schnell zu, langsamer auf."""
    return max([0]+[smooth(b-.07,b,t) if t<b else 1-smooth(b+.03,b+.17,t) for b in ts])
def flame(L,t,k=1.0):
    f=flick(t)*k; L['light'].energy=L['e0']*f; L['em'].inputs[1].default_value=60*max(k,.0)*f; L['flame'].scale=(.8,.8,1.9*(.9+.15*f)) if k>.02 else (0,0,0)
def add_killer():
    with bpy.data.libraries.load(f'{W}/blend/killer.blend') as (a,b): b.objects=a.objects
    for o in b.objects:
        if o: link(o)
    bpy.context.view_layer.update(); return Char('Killer')
def hold(L,ch,side='R',swing=0):
    """Laterne haengt am Griff in der geschlossenen Hand."""
    g=ch.grip(side); L['root'].rotation_euler=(swing*.6,swing,L['root'].rotation_euler[2]); R=L['root'].rotation_euler.to_matrix(); L['root'].location=g-R@V((0,0,.29*L['root'].scale[0]-.012))
FEAR=dict(browInnerUp=.75,eyeWide=.6,mouthStretch=.15,mouthFrown=.25)

# ------- a: Kamera gleitet ueber die Spuren auf den Hof zu
@shot('a',8)
def a(D):
    open_char(None); E=exterior('dawn'); c=camera(26,5.6)
    def f(t):
        k=t/D; y=3.2+5.2*k; look(c,(float(path_x(y))-.28,y,.62+.12*k),(float(path_x(y+6)),y+6.2,.42+.35*k),26,focus=(0,y+2.4,0),t=t,shake=.012)
    return f
# ------- b: Gegenrichtung, vom Haus zum Wald: nur eine Spur
@shot('b',10)
def b(D):
    open_char('gruber_coat'); E=exterior('dawn'); c=camera(34,3.2); ch=Char(); ch.r.location=(.95,8.2,float(ground_h(np.array([.95]),np.array([8.2]))[0])-.05); ch.r.rotation_euler=(0,0,math.radians(-52))
    area((-.8,5.4,2.6),(.9,8.2,1.5),18,(.62,.76,1),1.2); area((2.6,9.6,2.2),(.9,8.2,1.6),16,(1,.72,.5),.5)
    def f(t):
        k=smooth(.0,D,t); ch.reset(); ch.arm('R',(-.22,.02,-1),(-.1,-.25,-1)); ch.arm('L',(.22,.02,-1),(.1,-.25,-1)); ch.curl('R',35); ch.curl('L',35)
        h=smooth(.35*D,.62*D,t); ch.rot('spine02',(1,0,0),7-3*h+.5*br(t)); ch.rot('neck02',(1,0,0),15-13*h); ch.rot('head',(1,0,0),15-14*h); ch.rot('head',(0,0,1),-14*h)
        tgt=V((-.35,6.9,.0)).lerp(V((-3.65,4.2,1.62)),h); ch.eyes(tgt); bl=blink(t,[.33*D,.8*D]); ch.face(browInnerUp=.3+.5*h,browDown=.35*(1-h),eyeWide=.55*h*(1-bl),eyeBlink=max(bl,.32*(1-h)),jawOpen=.05+.10*h,mouthFrown=.35)
        hd=ch.wp('head'); look(c,(.28-.1*k,6.75+.15*k,1.38),hd+V((0,0,.05)),44,focus=ch.wp('eye.R'),t=t,shake=.008)
    return f
# ------- c: die letzten Schritte vor der Tuer
@shot('c',6)
def c_(D):
    open_char(None); E=exterior('dawn'); c=camera(30,3.5)
    def f(t): k=smooth(-.2*D,1.1*D,t); look(c,(.78-.25*k,FY-6.0+.9*k,.80+.10*k),(.16,FY-1.6+.5*k,.25+.45*k),28,focus=(.1,FY-2.4,0),t=t,shake=.01)
    return f
# ------- d: Hof in der Totalen
@shot('d',6)
def d_(D):
    open_char(None); E=exterior('dawn'); c=camera(30,None)
    def f(t): k=t/D; look(c,(-6.5+1.6*k,2.0+2.4*k,4.6-.8*k),(.2,FY,3.0),33,t=t,shake=.02)
    return f
# ------- e: Bett, Augen offen
def under(ob,X,Y,z0=0.):
    """Unterseite eines Objekts ueber einem Raster (nan = nichts darueber)."""
    from mathutils.bvhtree import BVHTree
    dg=bpy.context.evaluated_depsgraph_get(); out=np.full(X.shape,np.nan)
    for o in ob:
        e=o.evaluated_get(dg); me=e.to_mesh(); M=o.matrix_world; t=BVHTree.FromPolygons([M@v.co for v in me.vertices],[p.vertices[:] for p in me.polygons]); e.to_mesh_clear()
        for i in np.ndindex(X.shape):
            h=t.ray_cast(V((X[i],Y[i],z0)),V((0,0,1)),1.2)[0]
            if h and not out[i]<=h.z: out[i]=h.z
    return out
def inbed(char='gruber_shirt',body='Gruber',env=None,li=None,wd=None,arms=None,TOP_=.10):
    open_char(char); (env or bedroom)(); ch=Char(body); BX=-.75; ch.r.rotation_euler=(-math.pi/2,0,0); ch.r.location=(BX,1.44,.70); Z=.53
    li=flat('Leinen',li or (.36,.33,.28),.95); wd=flat('Decke',wd,.95) if wd else pbr('worn_plaster_wall',5,(.30,.22,.19),.6,.25)
    def pose():
        ch.reset(); ch.rot('neck02',(1,0,0),12); ch.rot('head',(1,0,0),7)
        ch.arm('L',(.30,.02,-1),(.05,.02,-1)); ch.arm('R',(-.27,.02,-1),(-.02,-.06,-1)); ch.curl('R',22,12); ch.curl('L',20)
    pose(); bpy.context.view_layer.update(); skin=[o for o in ch.parts if o==ch.b or 'casual' in o.name or 'shirt' in o.name]
    # Koerper so absenken, dass er wirklich auf der Matratze aufliegt
    gx,gy=np.meshgrid(np.linspace(BX-.16,BX+.16,14),np.linspace(1.75,2.80,40)); U=under(skin,gx,gy,-.2); ch.r.location.z+=Z-.030-np.nanpercentile(U,4); bpy.context.view_layer.update()
    # Matratze mit Mulde unter dem Koerper
    X=np.linspace(-.43,.43,70); Y=np.linspace(-.96,.96,130); gx,gy=np.meshgrid(X,Y); U=under(skin,gx+BX,gy+2.33,-.2)
    from scipy.ndimage import gaussian_filter
    dent=np.minimum(np.where(np.isnan(U),Z,np.minimum(Z,U-.004)),Z); dent=np.minimum(dent,gaussian_filter(dent,3)); ed=np.clip((1-(np.abs(gx)/.43)**10)*(1-(np.abs(gy)/.96)**16),0,1)**.4; Zm=dent-.055*(1-ed)
    from scipy.interpolate import RegularGridInterpolator as RI
    fi=RI((Y,X),Zm,bounds_error=False,fill_value=None); g=grid('matratze',X,Y,lambda a,b: fi(np.stack([b,a],-1)),li); g.location=(BX,2.33,0); box((BX,2.33,Z-.18),(.80,1.86,.16),li,bevel=.05)
    # Kissen: Kopf drueckt eine passgenaue Mulde hinein
    KY=ch.wp('head').y+.09; X=np.linspace(-.38,.38,90);Y=np.linspace(-.25,.25,64); gx,gy=np.meshgrid(X,Y); U=under([o for o in ch.parts if o==ch.b or 'hair' in o.name or 'casual' in o.name or 'shirt' in o.name],gx+BX,gy+KY,-.2)
    pz=Z+.02+.17*np.clip((1-(np.abs(gx)/.39)**3.2)*(1-(np.abs(gy)/.26)**3.2),0,1)**.55+.006*fbm(gx,gy,9,3,2); hl=np.where(np.isnan(U),pz,np.minimum(pz,U-.002)); soft=gaussian_filter(hl,3.2); pz=np.minimum(hl,soft+.012)+.012*np.exp(-((np.hypot(gx/.17,gy/.17)-1.05)/.22)**2)*np.isnan(U)
    fk=RI((Y,X),pz,bounds_error=False,fill_value=None); o=grid('kissen',X,Y,lambda a,b: fk(np.stack([b,a],-1)),li); o.location=(BX,KY,0)
    # Decke: echte Stoffsimulation, faellt auf den Koerper
    dg=bpy.context.evaluated_depsgraph_get(); col=[]
    armR={gr.index for gr in ch.b.vertex_groups if gr.name.endswith('.R') and any(k in gr.name for k in ('arm','wrist','finger','metacarpal'))}
    for o in skin:
        e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e); c=link(bpy.data.objects.new('koll',me)); c.matrix_world=o.matrix_world; col.append(c)
    col.append(box((BX,2.33,Z-.10),(.86,1.92,.20),li)); 
    for c in col: c.modifiers.new('K','COLLISION'); c.collision.thickness_outer=.012; c.collision.cloth_friction=25; c.hide_render=True
    TOPY=ch.wp('spine01').y-.02; nx,ny=104,116; xs=np.linspace(-.74,.74,nx); ys=np.linspace(1.34,TOPY+.10,ny); d=grid('decke',xs,ys,lambda a,b: Z+.34+.012*fbm(a,b,4,3,8)+0*a,wd); d.location=(BX,0,0); 
    cl=d.modifiers.new('Stoff','CLOTH'); st=cl.settings; st.quality=6; st.mass=.55; st.tension_stiffness=st.compression_stiffness=14; st.shear_stiffness=6; st.bending_stiffness=1.6; st.air_damping=3; cl.collision_settings.use_self_collision=False; cl.collision_settings.distance_min=.006; cl.collision_settings.collision_quality=3; cl.point_cache.frame_end=70
    sc=bpy.context.scene; f0=sc.frame_current
    for fr in range(1,71): sc.frame_set(fr)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(d.evaluated_get(dg)); d.modifiers.clear(); d.data=me; sc.frame_set(f0)
    for c in col: bpy.data.objects.remove(c)
    m=d.modifiers.new('dick','SOLIDIFY'); m.thickness=.022; m.offset=1; m=d.modifiers.new('fein','SUBSURF'); m.levels=m.render_levels=1; me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    ch.pose=pose; return ch
@shot('e',12)
def e(D):
    ch=inbed(); c=camera(50,2.2); cd=area((.1,3.2,.95),(-.75,3.0,.75),5,(1,.5,.2),.05)
    def f(t):
        ch.pose(); ch.rot('head',(0,1,0),2*br(t,.1)); w=smooth(.16*D,.23*D,t); bl=lid(t,[.50*D]); hz=ch.wp('head')
        ch.eyes(sacc(t,[(0,-.75,2.75,2.3),(.34*D,-.30,2.5,2.2),(.56*D,-.95,2.2,2.2),(.76*D,-.55,2.0,2.2)]))
        ch.face(eyeBlink=max(1-w,bl),eyeWide=.7*w*(1-bl),browInnerUp=.6*w,jawOpen=.03+.06*w+.015*br(t),mouthFrown=.2)
        cd.data.energy=5*flick(t); k=t/D; look(c,(.28-.20*k,2.40+.10*k,1.42-.05*k),(-.74,2.88,.68),lerp(41,46,k),focus=ch.wp('eye.L'),t=t,shake=.006)
    return f
# ------- f: Decke, Schatten wandert durch die Bretterfugen
@shot('f',12)
def f_(D):
    open_char(None); bedroom(); c=camera(24,None); L=bpy.data.lights.new('oben','POINT'); L.energy=420; L.color=(1,.55,.25); L.shadow_soft_size=.03; lo=link(bpy.data.objects.new('oben',L)); lo.location=(.9,2.9,3.35); area((.15,3.2,.8),(-.3,2.2,2.2),9,(1,.5,.2),.1)
    dk=flat('fuss',(.02,.02,.02),1); F=[box((0,0,2.32),(.12,.32,.16),dk) for _ in range(2)]; B=[box((0,0,2.7),(.13,.14,.75),dk) for _ in range(2)]
    def f(t):
        st=.62
        for i in (0,1):
            n=(t/st+i)/2; j=math.floor(n); fr=n-j; y=.9+(j+smooth(.45,1,fr))*2*.36+i*-.36+.1; z=.12*math.sin(math.pi*max(0,min(1,(fr-.45)/.55))); F[i].location=(-.35+i*.2,y,2.32+z); B[i].location=(-.35+i*.2,y-.05,2.76+z)
        hit=max(0,1-((t%st)/.18)); k=t/D; look(c,(.42,.75+.30*k,1.0),(-.15,2.1+.2*k,2.2),25,t=t,shake=.004+.006*hit)
    return f
# ------- g: durch die Luke
RIM=.045
def rise(u):
    """Drei Sprossen: Schwung holen, hochdruecken, kurz fangen."""
    z=0; 
    for a,b,h in ((-.06,.20,.31),(.27,.54,.35),(.62,.90,.34)): z+=h*smooth(a,b,u)-.022*math.sin(math.pi*min(1,max(0,(u-a+.09)/.13)))
    return z
def climb(L,ch,u,t,turn=0,free=0):
    """Gruber steigt durch die Luke. u 0..1: Fortschritt, danach steht er auf der Leiter und atmet."""
    z=rise(u); push=[math.sin(math.pi*min(1,max(0,(u-a)/(b-a)))) for a,b in ((-.06,.20),(.27,.54),(.62,.90))]; p=max(push); side=push[0]-push[1]+push[2]
    idle=smooth(.9,1.05,u); sw=.030*side+idle*.010*math.sin(t*1.7)
    ch.reset(); ch.r.location=(sw,1.66+.10*smooth(.5,.95,u),-1.86+z+.004*br(t,.45)*idle)
    lean=9+13*p-5*idle; ch.rot('spine04',(1,0,0),lean*.35); ch.rot('spine02',(1,0,0),lean*.65-1.5*br(t,.45)); ch.rot('spine03',(0,1,0),5.0*side); ch.rot('spine02',(0,0,1),-7*side*(1-idle)+turn*.28)
    ch.rot('neck02',(0,0,1),turn*.32+4*side); ch.rot('head',(0,0,1),turn*.40); look_up=lerp(10,-7,smooth(.05,.35,u)); ch.rot('neck02',(1,0,0),-lean*.45+look_up*.4); ch.rot('head',(1,0,0),-lean*.35+look_up*.6); ch.rot('head',(0,1,0),-3.5*side)
    # Beine: abwechselnd Knie hoch und durchdruecken
    for sd,kn in (('L',max(0,1-abs(u-.24)/.16)),('R',max(0,1-abs(u-.58)/.16))):
        if kn>0: ch.aim('upperleg01.'+sd,(0,-math.sin(1.15*kn),-math.cos(1.15*kn))); ch.aim('lowerleg01.'+sd,(0,.25*kn,-1))
    ch.rot('clavicle.L',(0,1,0),-7*p*(1-idle)); W3=ch.r.matrix_world.to_3x3()
    # Linke Hand: greift den Balken, bleibt liegen, der Koerper drueckt sich daran hoch
    g=smooth(.02,.12,u); tgt=V((-.30,1.86,-.10)).lerp(V((-.27,2.055,RIM+.055)),g)+V((0,0,.10*math.sin(math.pi*g)))
    if free: tgt=lerp(tgt,V((-.34,1.98,.16)),free)
    ch.reach('L',tgt,(-.75,-.55,.15),(.10,.92,-.30)); ch.curl('L',lerp(20,52,smooth(.10,.16,u)),18)
    # Rechte Hand: Laterne voraus, schwingt mit Verzoegerung nach
    ul=u-.05; zl=-1.86+rise(ul); shz=zl+1.36; h=ch.wp('upperarm01.R'); hd=V((h.x+.17+.03*side,h.y+.30-.05*p,max(shz+.10+.05*smooth(.7,1,u),.24)))
    ch.reach('R',hd,(.85,-.25,-.55),(.10,.75,.45)); ch.curl('R',78,40)
    hold(L,ch,'R',.10*math.sin(t*5.2)*(1-.6*idle)+.05*side)
@shot('g',24)
def g(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),24); c=camera(35,2.6)
    def f(t):
        u=.02+t/D*1.0; k=smooth(0,D,t); climb(L,ch,u,t,turn=-16*smooth(.22*D,.36*D,t)+26*smooth(.62*D,.86*D,t)); bl=lid(t,[.40*D]); e=sacc(t,[(0,.1,2.4,.1),(.18*D,.9,5,.8),(.58*D,-.7,5,.9)]); ch.eyes(e)
        p=max(0,math.sin(math.pi*min(1,max(0,(u-.62)/.28)))); ch.face(browInnerUp=.55,browDown=.3*p,eyeWide=.4*(1-bl)*(1-p),eyeSquint=.35*p,eyeBlink=bl,jawOpen=.07+.07*p,mouthStretch=.35*p,mouthFrown=.3); flame(L,t)
        look(c,(.55-.10*k,3.95-.18*k,.44+.12*k),(-.0,1.75,.20+.34*k),36,focus=ch.wp('head'),t=t,shake=.012)
    return f
@shot('h1',24)
def h1(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),20); c=camera(50,2.0)
    def f(t):
        a=10-34*smooth(.10*D,.42*D,t)+46*smooth(.52*D,.90*D,t); climb(L,ch,1.1,t+2.5,turn=a); e=sacc(t,[(0,-.4,5,.9),(.05*D,1.9,4.6,.8),(.30*D,1.5,4.6,1.1),(.47*D,-1.6,4.6,.8),(.75*D,-2.2,4.4,1.0)]); ch.eyes(e); bl=lid(t,[.49*D]); ch.face(browInnerUp=.7,eyeWide=.6*(1-bl),eyeBlink=bl,jawOpen=.09+.03*br(t,.6),mouthFrown=.25,mouthStretch=.15); flame(L,t)
        look(c,(-.16+.05*t/D,3.10-.16*t/D,.80),(.03,1.80,ch.wp('head').z+.02),46,focus=ch.wp('eye.R'),t=t,shake=.008)
    return f
# ------- h2: sein Blick, er sieht nichts. Wer genau hinsieht, schon.
def lurker(ch,rz=0):
    ch.r.location=(-1.75,7.55,-.54); ch.r.rotation_euler=(0,0,math.radians(18+rz)); ch.reset(); ch.arm('R',(-.2,-.1,-1),(.1,-.4,-1)); ch.arm('L',(.2,-.1,-1),(-.1,-.4,-1)); ch.rot('spine02',(1,0,0),14); ch.rot('neck02',(1,0,0),-6)
@shot('h2',10)
def h2(D):
    open_char(None); attic(.8); k=add_killer(); lurker(k); k.eyes((0,1.7,1.1)); k.face(eyeWide=.6); L=lantern((0,0,0),40); [setattr(o,'hide_render',True) for o in L['obs'][1:]+[L['flame']]]; c=camera(26,None)
    def f(t):
        q=smooth(0,D,t); a=math.radians(lerp(34,-26,q)); L['root'].location=(.36,2.55,.62+.02*math.sin(t*2)); L['root'].rotation_euler=(0,.04*math.sin(t*3),0); flame(L,t); p=V((0,1.75,1.12)); look(c,p,p+V((math.sin(a)*4,math.cos(a)*4,-.25)),25,t=t,shake=.02)
    return f
# ------- i: Zeitung
@shot('i',6)
def i_(D):
    open_char(None); kitchen(); m=bpy.data.materials.new('zeitung'); m.use_nodes=True; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(W+'/assets/zeitung.png'); m.node_tree.links.new(n.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9
    T=TOP; us=np.linspace(0,1,40);vs=np.linspace(0,1,54);U,Q=np.meshgrid(us,vs); w,h=.36,.488; z=.006+.012*np.exp(-((Q-.5)/.05)**2)+.018*np.clip(U-.8,0,1)**1*4*np.clip(Q-.75,0,1)*4+.003*np.sin(U*9+Q*4); P=np.stack([(U-.5)*w,(Q-.5)*h,z],-1).reshape(-1,3); ii=np.arange(53*40).reshape(53,40)[:,:-1].ravel(); f=np.stack([ii,ii+1,ii+41,ii+40],1); uv=np.stack([U,Q],-1).reshape(-1,2)
    for r,z0,x0,y0 in ((9,.004,0,0),(-4,0,.012,.01)): o=mesh('zeitung',P,f,m,uv[f.ravel()],True); o.location=(.02+x0,2.42+y0,T+z0); o.rotation_euler=(0,0,math.radians(r))
    L=lantern((-.36,2.72,T),9,1.15,30); prop('wooden_bowl_01',(.42,2.72,T),20,.8); prop('painted_wooden_chair_01',(.25,3.15,0),190,gain=.55); prop('painted_wooden_chair_01',(-.7,1.75,0),20,gain=.55); prop('round_spectacles',(.27,2.25,T+.005),200,1.0) if os.path.exists(W+'/assets/m/round_spectacles') else 0; c=camera(40,2.4)
    def g(t): k=smooth(0,D,t); flame(L,t); look(c,(.34-.30*k,1.62+.33*k,T+.72-.10*k),(.0,2.50-.0*k,T+.02),lerp(32,37,k),focus=(.0,2.5,T),t=t,shake=.005)
    return g
# ------- j: leerer Haken
@shot('j',6)
def j(D):
    open_char(None); bm=kitchen(); box((2.275,1.1,1.62),(.03,.62,.14),bm,bevel=.01); ir=flat('Eisen',(.16,.14,.12),.42,metal=.9); c=camera(60,2.4)
    for i in range(4):
        y=.86+i*.16; beam((2.26,y,1.615),(2.215,y,1.625),.007,.007,ir,up=(0,1,0)); 
        if i!=2: 
            n0=len(bpy.data.objects); s=set(bpy.data.objects); key((0,0,0),ir,1.0+.15*(i%2)); e=bpy.data.objects.new('k',None); link(e)
            for o in set(bpy.data.objects)-s-{e}: o.parent=e
            e.location=(2.226,y,1.622); e.rotation_euler=(0,0,math.pi/2)
    area((1.35,.55,1.9),(2.26,1.1,1.6),7,(1,.52,.22),.06); 
    def g(t): k=smooth(0,D,t); look(c,(1.38,1.0+.14*k,1.60),(2.26,1.16+.015*k,1.565),lerp(40,50,k),focus=(2.23,1.18,1.58),t=t,shake=.004)
    return g
# ------- k: Gruber draussen, Blick zum Haus, dreht sich weg
@shot('k',10)
def k_(D):
    open_char('gruber_coat'); E=exterior('dawn'); c=camera(40,2.8); ch=Char(); y=FY-7.5; ch.r.location=(-1.1,y,float(ground_h(np.array([-1.1]),np.array([y]))[0])-.05)
    area((-2.6,y-2.2,2.6),(-1.1,y,1.5),16,(.62,.76,1),1.2); area((.6,y+1.2,2.1),(-1.1,y,1.6),10,(1,.70,.48),.5)
    def f(t):
        k=smooth(.45*D,.72*D,t); ch.reset(); ch.r.rotation_euler=(0,0,math.radians(8)); ch.arm('R',(-.22,.02,-1),(-.1,-.25,-1)); ch.arm('L',(.22,.02,-1),(.1,-.25,-1)); ch.curl('R',35); ch.curl('L',35); ch.rot('spine02',(1,0,0),3+.6*br(t)); s=math.sin(math.pi*smooth(.52*D,1.02*D,t)*2)*(t>.52*D)
        ch.rot('neck02',(0,0,1),7*s); ch.rot('head',(0,0,1),9*s+16*(1-k)); ch.rot('head',(1,0,0),4*k); bl=blink(t,[.12*D,.50*D,.80*D]); ch.eyes(V((.8,y-3,1.7)).lerp(V((-1.2,y-3,1.55)),k)); talk=max(0,math.sin(t*9)+.5*math.sin(t*14.3))*(1-smooth(.36*D,.44*D,t))
        ch.face(browInnerUp=.55*(1-k),browDown=.65*k,eyeBlink=max(bl,.15*k),eyeSquint=.4*k,jawOpen=.03+.16*talk,mouthFunnel=.2*talk,mouthPress=.5*k,mouthFrown=.2+.45*k)
        look(c,(-1.42+.12*t/D,y-1.6+.12*t/D,1.52),ch.wp('head')+V((.02,0,.02)),42,focus=ch.wp('eye.R'),t=t,shake=.008)
    return f
# ------- l: Tisch fuer sechs, die Lampe geht aus
@shot('l',8)
def l_(D):
    open_char(None); kitchen(); T=TOP; L=lantern((0,2.45,T),22)
    for x,y,r in ((-.52,2.17,0),(.0,2.16,0),(.52,2.17,0),(-.52,2.73,180),(0.0,2.74,180),(.52,2.73,180)): prop('carved_wooden_plate',(x,y,T),r*7+x*50,.62,gain=.8); prop('wooden_spoon',(x+.17,y+.02,T+.02),r+8,.75)
    for i,(x,y,r) in enumerate(((-.55,1.72,5),(.62,1.70,-8),(-.6,3.2,186),(.05,3.25,176),(.62,3.2,190))): prop('painted_wooden_chair_01',(x,y,0),r+180,gain=.55)
    prop('painted_wooden_chair_01',(-.15,1.55,.22),35,gain=.6,tilt=(1.57,0)); c=camera(26,None)
    def g(t): k=smooth(0,D,t); off=smooth(.60*D,.66*D,t); flame(L,t,(1-off)*(1-.35*max(0,math.sin(t*17))*smooth(.42*D,.6*D,t))); look(c,(.38,.62-.34*k,1.66+.08*k),(-.02,2.7,.80),25,t=t,shake=.006)
    return g
# ------- n: der Kamin raucht
@shot('n',8)
def n(D):
    open_char(None); E=exterior('dusk',smoke=True); c=camera(50,None); C=V(E['ch']); mp,no=E['smoke']; area((C.x-3,C.y-4,C.z+4),C+V((1,0,3)),500,(.6,.7,1),2)
    def f(t): k=smooth(0,D,t); mp.inputs['Location'].default_value=(0,-t*.75,0); no.inputs['W'].default_value=t*.22; look(c,(-5.6+.4*k,11.5,1.9+.35*k),lerp((-2.6,FY,3.0),(-2.4,FY+3,6.9),k),lerp(38,46,k),t=t,shake=.012)
    return f
# ------- o: Stall, frische Milch, Schatten an der Wand
@shot('o',8)
def o_(D):
    open_char('killer'); stable(); ch=Char('Killer'); L=lantern((1.22,2.86,1.42),7,1.15); ir=flat('E',(.05,.05,.05),.5,metal=.7); beam((1.3,2.95,1.755),(1.21,2.84,1.77),.012,.012,ir); c=camera(28,None)
    p=link(bpy.data.objects.new('p',bpy.data.lights.new('p','SPOT'))); p.data.energy=1500; p.data.color=(1,.5,.2); p.data.shadow_soft_size=.05; p.data.spot_size=.8; p.location=(2.0,-6.0,1.0); p.rotation_euler=(V((-.2,4.4,1.3))-V(p.location)).to_track_quat('-Z','Y').to_euler()
    for q in list(bpy.data.objects):
        if q.name.startswith('quad') and q.type=='MESH' and all(v.co.y<.01 for v in q.data.vertices): bpy.data.objects.remove(q)
    def f(t):
        k=smooth(-.2*D,1.1*D,t); flame(L,t); p.data.energy=1500*flick(t+3); ch.reset(); ch.r.location=(1.62-1.0*k,.05,0); ch.r.rotation_euler=(0,0,math.radians(-95)); s=math.sin(t*4.2); ch.arm('R',(-.12,-.25*s,-1),(-.05,-.3-.25*s,-1)); ch.arm('L',(.12,.25*s,-1),(.05,-.3+.25*s,-1)); ch.rot('spine02',(1,0,0),10)
        look(c,(-.32+.22*t/D,.55+.12*t/D,.98),(-.05,3.0,.86),24,t=t,shake=.007)
    return f
# ------- p: Licht im Fenster, jemand steht dahinter
@shot('p',8)
def p_(D):
    open_char('killer'); E=exterior('night',glow=True); ch=Char('Killer'); x,y,z=E['win']; dark(ch)
    for o in list(ch.parts)+[ch.b]: o.scale=(1,1,1)
    ch.r.scale=(1.0,1,1.0); sh=flat('Umriss',(.004,.004,.004),1,spec=0); [ (o.data.materials.clear(),o.data.materials.append(sh)) for o in ch.parts+[ch.b]]
    # Stube hinter der Scheibe: Leuchtflaeche weiter nach hinten, Figur dazwischen
    for q in bpy.data.objects:
        if q.type=='MESH' and q.active_material and q.active_material.name.startswith('Licht'): q.location.y+=1.0; q.scale=(1,1,1); w=q; 
    hole=[q for q in bpy.data.objects if q.name.startswith('quad') and q.type=='MESH' and q.active_material and 'white_rough' in q.active_material.name][0]; bpy.data.objects.remove(hole)
    pl=pbr('white_rough_plaster',3.0,(.74,.71,.66),.6,.8); xa,xm=-9.,2.6; 
    for a,b,c0,d in ((xa,-.6,xm,z-.55),(xa,z+.55,xm,3.0),(xa,z-.55,x-.42,z+.55),(x+.42,z-.55,xm,z+.55)): o=quad([(a,y,b),(c0,y,b),(c0,y,d),(a,y,d)],pl); 
    v=w.data.vertices; cx=sum(q.co.x for q in v)/4; 
    for q in v: q.co.x=cx+(q.co.x-cx)*3.2; q.co.z=z+(q.co.z-z)*2.6
    gl=bpy.data.lights.new('fenster','AREA'); gl.energy=55; gl.color=(1,.52,.2); gl.size=.8; go=link(bpy.data.objects.new('fenster',gl)); go.location=(x,y-.12,z); go.rotation_euler=(math.radians(68),0,0); c=camera(40,None)
    def f(t):
        k=smooth(0,D,t); ch.reset(); tu=smooth(.62*D,.85*D,t); ch.r.location=(x+.06,y+.42,z-1.53); ch.r.rotation_euler=(0,0,math.radians(75*(1-tu)));  ch.arm('R',(-.12,0,-1),(-.08,-.1,-1)); ch.arm('L',(.12,0,-1),(.08,-.1,-1))
        k2=t/D; look(c,(x+3.4-1.6*k2,y-11.5+4.6*k2,1.5),(x+.25*(1-k2),y,z+.1),lerp(48,64,k2),t=t,shake=.012)
    return f
# ------- q: Mulde im Stroh
@shot('q',6)
def q_(D):
    open_char(None); attic(0.12); area((-1.0,7.7,2.05),(-1.65,6.2,.2),24,(.62,.76,1),.3); area((.2,4.4,1.9),(-1.65,6.2,.2),5,(1,.6,.3),.4); L=lantern((-.62,5.35,.0),9,1.15,20); L['root'].location=(-.45,4.95,.0); c=camera(30,4.0)
    def f(t): k=smooth(0,D,t); flame(L,t); look(c,(lerp(.25,-.72,k),lerp(4.3,5.35,k),lerp(1.35,2.30,k)),lerp((-1.5,6.1,.45),(-1.66,6.27,.35),k),lerp(27,31,k),t=t,shake=.008)
    return f
# ------- r1: Ziegelluecken von innen
@shot('r1',6)
def r1(D):
    open_char(None); attic(1.3); area((.6,4.6,1.2),(-2,6.2,1.5),7,(1,.55,.25),.2); c=camera(32,None)
    def f(t): k=smooth(0,D,t); look(c,lerp((.35,4.55,1.0),(-.45,5.2,1.1),k),lerp((-2.0,6.25,1.40),(-2.0,6.2,1.55),k),lerp(28,33,k),t=t,shake=.008)
    return f
# ------- r2: Blick durch die Luecke auf den Hof
@shot('r2',6)
def r2(D):
    open_char(None); E=exterior('dawn'); c=camera(26,1.6); y=FY+1.1; z=3.0+1.65*(4.6/4.25)*.0+4.55
    bm=pbr('rough_wood',1.0,(.2,.15,.11),.8,1); rf=pbr('clay_roof_tiles_02',2.4,(.3,.22,.19),.7,1)
    dkm=flat('rahmen',(.035,.026,.02),1)
    for a,b,r in (((-1.4,y-.42,z+.30),(1.6,.05,.30),.05),((-1.4,y-.42,z-.66),(1.6,.05,.34),-.04),((-1.78,y-.42,z),(.42,.05,1.4),.03),((-1.0,y-.42,z),(.42,.05,1.4),-.04)): box(a,b,dkm,rot=(0,r,0))
    for q in list(bpy.data.objects):
        if q.name.startswith('dach'): q.hide_render=True
    def f(t):
        k=smooth(0,D,t); p=V((-1.4+.05*k,y,z)); look(c,p,(-.3+.9*k,11.5-2*k,.3),24,t=t,shake=.008)
    return f
# ------- s: Spuren schneien zu
@shot('s',6)
def s_(D):
    open_char(None); E=exterior('dusk'); c=camera(26,None)
    def f(t): k=t/D; y=9-1.2*k; look(c,(.35,y,1.0+1.3*k),(.0,y+8,.3+.5*k),26,t=t,shake=.012)
    return f
# ------- t: dieselbe Nacht, andere Seite
@shot('t',12)
def t_(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),24); K=add_killer(); dark(K); area((-.75,6.3,1.25),(-1.62,7.4,1.0),2.2,(1,.5,.2),.15); c=camera(42,1.8)
    bpy.ops.mesh.primitive_uv_sphere_add
    def f(t):
        u=.02+1.0*t/(.60*D); k=smooth(-.15*D,.55*D,t); a=-14*smooth(.12*D,.24*D,t)+18*smooth(.40*D,.55*D,t)-26*smooth(.60*D,.74*D,t)+44*smooth(.78*D,.98*D,t); climb(L,ch,u,t,turn=a); ch.eyes((-1.2,5,.9)); ch.face(**FEAR); flame(L,t)
        lurker(K); K.r.location=(-1.62,7.4,-.54); K.r.rotation_euler=(0,0,math.radians(14)); K.rot('head',(0,0,1),3*br(t,.12)); h=K.wp('head'); look(c,(-1.56+.05*t/D,8.42-.14*t/D,1.26),(-1.17,4.3,.90),40,focus=lerp(h,ch.wp('head'),smooth(.12*D,.5*D,t)) if k>.35 else h,t=t,shake=.006)
    return f
# ------- v: nur die Augen
@shot('v',24)
def v_(D):
    open_char('killer'); ch=Char('Killer'); ch.r.location=(0,0,0); world((.002,.003,.006),1); bm=pbr('rough_wood',1.0,(.4,.3,.22),.8,1); c=camera(70,2.4)
    box((0,.9,1.6),(4,.02,3),flat('hinten',(.01,.01,.012),1)); [o.data.materials.clear() or o.data.materials.append(flat('hut',(.01,.009,.008),1)) for o in ch.parts if 'fedora' in o.name]
    ch.reset(); hd=ch.wp('head'); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2
    for i,(dz,w) in enumerate(((.108,.15),(-.098,.15),(-.255,.15),(.265,.15))): box((e.x,e.y-.22,e.z+dz),(1.4,.03,w),bm,rot=(0,math.radians((-1.5,1.2,-.8,1)[i]),0))
    straw('davor',900,(-.6,.6,-.5,-.36),lambda x,y: x*0+e.z-.20+.02*np.sin(x*20),3,lift=.03)
    a=area((e.x-.5,e.y-1.5,e.z-.02),e,3.2,(1,.5,.2),.05); b=area((e.x+.9,e.y+.4,e.z+.5),e,1.2,(.4,.6,1),.3)
    def f(t):
        o=smooth(.09*D,.14*D,t); off=smooth(.80*D,.86*D,t); st=smooth(.52*D,.535*D,t)
        # Augen springen (Sakkaden), der Kopf zieht langsam nach
        tx=sacc(t,[(0,-.62,-.10),(.24*D,-.30,-.02),(.33*D,.22,-.05),(.41*D,.52,-.16)]); bl=lid(t,[.505*D]); jx=.004*math.sin(t*7)*math.sin(t*2.3)
        kh=smooth(.16*D,.55*D,t); ch.reset(); ch.rot('head',(0,0,1),lerp(-5,4,kh)*(1-smooth(.5*D,.66*D,t))); ch.rot('head',(1,0,0),2.5*(1-smooth(.5*D,.66*D,t)))
        ch.eyes(V((tx[0]+jx,-1.6,e.z+tx[1])).lerp(V(c.location),st)); ch.face(eyeBlink=max(1-o,bl),eyeWide=.35*st,eyeSquint=.25*(1-st),browDown=.45*st,browInnerUp=.1)
        a.data.energy=3.2*flick(t)*(1-off); a.location.x=e.x-.5+.7*smooth(.2*D,.44*D,t); b.data.energy=1.2*(1-.9*off); k=t/D; look(c,(e.x+.02,e.y-1.12+.22*k,e.z+.0),(e.x,e.y,e.z+.003),92,focus=(e.x,e.y-.03,e.z),t=t,shake=.003)
    return f
TOP=.80; EPN=os.environ.get('EP','')+('_' if os.environ.get('EP') else '')
FOG=[]
_ext=exterior
def exterior(*a,**k):
    E=_ext(*a,**k); FOG.append(E['fog']); return E
def main():
    import time
    name=sys.argv[1]; mode=sys.argv[2]; f,fps=SH[name]; D=float(sys.argv[3]); fn=f(D)
    if FOG: fog(*FOG[0])
    if mode=='test':
        setup(405,720,10,int(sys.argv[5])); out=W+'/test/'+EPN; os.makedirs(out,exist_ok=True)
        if len(sys.argv)>6:  # Ausschnitt in voller Aufloesung: x0,y0,x1,y1 (von oben)
            b=[float(v) for v in sys.argv[6].split(',')]; r=S().render; r.resolution_x,r.resolution_y=1080,1920; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=b[0],b[2],1-b[3],1-b[1]
        fr=[(x,x*D) for x in map(float,sys.argv[4].split(','))]
    else:
        setup(720,1280,int(sys.argv[5]) if len(sys.argv)>5 else 24,int(sys.argv[4])); out=f'{W}/fr/{EPN}{name}'; n=int(math.ceil(D*fps))+1; fr=[(i,i/fps) for i in range(n)]
        if os.environ.get('X24'):  # nur schnelle Stelle in echten 24 Bildern: X24=von,bis (Bildnummern)
            v,b=map(int,os.environ['X24'].split(',')); out=f'{W}/fr/{EPN}{name}x'; fr=[(i,i/24) for i in range(v,b)]
    os.makedirs(out,exist_ok=True)
    for i,t in fr:
        p=f'{W}/test/{EPN}{name}_{int(i*100):03d}.exr' if mode=='test' else f'{out}/{i:04d}.exr'
        if mode!='test' and os.path.exists(p): continue
        t0=time.time(); fn(t); S().render.filepath=p+'.tmp.exr'; bpy.ops.render.render(write_still=True)
        os.replace(p+'.tmp.exr',p); print('DONE',name,i,round(time.time()-t0,1),flush=True)
if __name__=='__main__': main()
