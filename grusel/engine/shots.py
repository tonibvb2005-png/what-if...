import sys; sys.path.insert(0,'/tmp/claude-0/s/614535449490/scratchpad/w/src')
from sets import *
SH={}
def shot(name,fps=12):
    def d(f): SH[name]=(f,fps); return f
    return d
br=lambda t,f=.27,p=0: math.sin(2*math.pi*(f*t+p))
def blink(t,ts):
    return max([0]+[max(0,1-abs(t-b)/.09) for b in ts])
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
def inbed():
    open_char('gruber_shirt'); bedroom(); ch=Char(); ch.r.rotation_euler=(-math.pi/2,0,0); ch.r.location=(-.75,1.50,.58)
    li=flat('Leinen',(.36,.33,.28),.95); Z=.50
    box((-.75,2.33,Z-.10),(.84,1.88,.17),li,bevel=.05)
    # Kopfkissen
    X=np.linspace(-.38,.38,50);Y=np.linspace(-.24,.24,34)
    pz=lambda x,y: Z+.02+.15*np.clip((1-(np.abs(x)/.39)**3.5)*(1-(np.abs(y)/.25)**3.5),0,1)**.55-.055*np.exp(-(x/.12)**2-(y/.12)**2)+.008*fbm(x,y,9,3,2)
    o=grid('kissen',X,Y,pz,li); o.location=(-.75,3.10,0)
    # Decke: folgt dem Koerper
    def dz(x,y):
        u=x; w=y; b=.30*np.clip(1-(np.abs(u)/.40)**2.6,0,1)**.6*np.clip((2.86-w)/.10,0,1)**.5; leg=.75+.25*np.clip((w-1.9)/.5,0,1)
        side=np.clip((np.abs(u)-.40)/.08,0,1); return Z+.02+b*leg+.022*fbm(u,w,5,4,3)*(1-side)+.05*np.exp(-((w-2.80)/.045)**2)*(1-side)-.34*side
    g=grid('decke',np.linspace(-.52,.52,120),np.linspace(1.36,2.85,170),dz,pbr('worn_plaster_wall',5,(.34,.24,.20),.6,.25)); g.location=(-.75,0,0)
    return ch
@shot('e',10)
def e(D):
    ch=inbed(); c=camera(50,2.2); cd=area((.1,3.2,.95),(-.75,3.0,.75),5,(1,.5,.2),.05)
    def f(t):
        ch.reset(); ch.arm('R',(-.25,.05,-1),(.25,-.35,-1)); ch.arm('L',(.25,.05,-1),(-.25,-.35,-1)); ch.rot('head',(0,1,0),2*br(t,.1))
        w=smooth(.30*D,.36*D,t); bl=blink(t,[.55*D,.60*D]); ch.eyes((-.75+.5*smooth(.6*D,.72*D,t),2.7,2.3))
        ch.face(eyeBlink=max(1-w,bl),eyeWide=.75*w*(1-bl),browInnerUp=.55*w,jawOpen=.03+.05*w+.015*br(t),mouthFrown=.2)
        cd.data.energy=5*flick(t); hd=ch.wp('head'); k=t/D; look(c,(-.02-.10*k,2.62+.05*k,1.13),hd+V((0,.02,.04)),46,focus=ch.wp('eye.L'),t=t,shake=.004)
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
def climb(L,ch,k,t,turn=0,up=0):
    ch.reset(); ch.r.location=(0,1.62,-1.78+.98*k+.02*abs(math.sin(k*9))); ch.arm('R',(-.55,-.75,-.30),(-.20,-.75,.55),(-.1,-.9,.1)); ch.arm('L',(.45,-.35,-.8),(.1,-.95,.1)); ch.curl('R',78,40); ch.curl('L',45)
    ch.rot('spine02',(1,0,0),4); ch.rot('neck02',(1,0,0),-3-6*(1-k)); ch.rot('neck02',(0,0,1),turn*.45); ch.rot('head',(0,0,1),turn*.55)
    hold(L,ch,'R',.05*math.sin(t*3.1)+.02*math.sin(t*5.3))
@shot('g',10)
def g(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),24); c=camera(35,2.6)
    def f(t):
        k=smooth(-.1*D,.9*D,t); climb(L,ch,k,t,turn=12*math.sin(t*1.1)); bl=blink(t,[.5*D]); ch.eyes((.6*math.sin(t*1.5),5,1.0)); ch.face(browInnerUp=.6,eyeWide=.5*(1-bl),eyeBlink=bl,jawOpen=.06,mouthFrown=.3); flame(L,t)
        look(c,(.62-.12*k,4.05-.25*k,.42+.12*k),(-.02,1.7,.12+.42*k),36,focus=ch.wp('head') if k>.4 else (0,1.9,.3),t=t,shake=.008)
    return f
@shot('h1',10)
def h1(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),20); c=camera(50,2.0)
    def f(t):
        a=-24*smooth(.05*D,.4*D,t)+44*smooth(.5*D,.92*D,t); climb(L,ch,1,t,turn=a); s=-1.6*smooth(0,.3*D,t)+3.0*smooth(.42*D,.75*D,t); ch.eyes((-s*1.0,4.2,.9)); bl=blink(t,[.46*D]); ch.face(browInnerUp=.7,eyeWide=.65*(1-bl),eyeBlink=bl,jawOpen=.09+.02*br(t,.5),mouthFrown=.25,mouthStretch=.15); flame(L,t)
        hd=ch.wp('head'); look(c,(-.16+.05*t/D,3.02-.12*t/D,.86),hd+V((0,0,.03)),46,focus=ch.wp('eye.R'),t=t,shake=.006)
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
@shot('t',8)
def t_(D):
    open_char('gruber_shirt'); attic(.8); ch=Char(); ch.r.rotation_euler=(0,0,math.pi); L=lantern((0,0,0),24); K=add_killer(); dark(K); area((-.75,6.3,1.25),(-1.62,7.4,1.0),2.2,(1,.5,.2),.15); c=camera(42,1.8)
    bpy.ops.mesh.primitive_uv_sphere_add
    def f(t):
        k=smooth(-.15*D,.55*D,t); a=-20*smooth(.5*D,.7*D,t)+34*smooth(.72*D,.98*D,t); climb(L,ch,k,t,turn=a); ch.eyes((-1.2,5,.9)); ch.face(**FEAR); flame(L,t)
        lurker(K); K.r.location=(-1.62,7.4,-.54); K.r.rotation_euler=(0,0,math.radians(14)); K.rot('head',(0,0,1),3*br(t,.12)); h=K.wp('head'); look(c,(-1.56+.05*t/D,8.42-.14*t/D,1.26),(-1.17,4.3,.90),40,focus=lerp(h,ch.wp('head'),smooth(.12*D,.5*D,t)) if k>.35 else h,t=t,shake=.006)
    return f
# ------- v: nur die Augen
@shot('v',12)
def v_(D):
    open_char('killer'); ch=Char('Killer'); ch.r.location=(0,0,0); world((.002,.003,.006),1); bm=pbr('rough_wood',1.0,(.4,.3,.22),.8,1); c=camera(70,2.4)
    for m in [m for o in ch.parts if 'eyes' in o.name for m in o.data.materials]:
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE': n.image=bpy.data.images.load(W+'/mh/packs/sys/eyes/materials/grey_eye.png')
    box((0,.9,1.6),(4,.02,3),flat('hinten',(.01,.01,.012),1)); [o.data.materials.clear() or o.data.materials.append(flat('hut',(.01,.009,.008),1)) for o in ch.parts if 'fedora' in o.name]
    ch.reset(); hd=ch.wp('head'); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2
    for i,(dz,w) in enumerate(((.108,.15),(-.098,.15),(-.255,.15),(.265,.15))): box((e.x,e.y-.22,e.z+dz),(1.4,.03,w),bm,rot=(0,math.radians((-1.5,1.2,-.8,1)[i]),0))
    straw('davor',900,(-.6,.6,-.5,-.36),lambda x,y: x*0+e.z-.20+.02*np.sin(x*20),3,lift=.03)
    a=area((e.x-.5,e.y-1.5,e.z-.02),e,3.2,(1,.5,.2),.05); b=area((e.x+.9,e.y+.4,e.z+.5),e,1.2,(.4,.6,1),.3)
    def f(t):
        o=smooth(.10*D,.16*D,t); bl=blink(t,[.50*D]); off=smooth(.80*D,.86*D,t); sx=lerp(-.55,.5,smooth(.2*D,.44*D,t)); st=smooth(.56*D,.62*D,t); ch.reset(); ch.rot('head',(0,0,1),3*(1-st)); ch.eyes(V((sx,-1.6,e.z)).lerp(V(c.location),st)); ch.face(eyeBlink=max(1-o,bl),eyeWide=.55*st+.15,browDown=.45*st)
        a.data.energy=3.2*flick(t)*(1-off); a.location.x=e.x-.5+.7*smooth(.2*D,.44*D,t); b.data.energy=1.2*(1-.9*off); k=t/D; look(c,(e.x+.02,e.y-1.12+.22*k,e.z+.0),(e.x,e.y,e.z+.003),92,focus=(e.x,e.y-.03,e.z),t=t,shake=.003)
    return f
TOP=.80
FOG=[]
_ext=exterior
def exterior(*a,**k):
    E=_ext(*a,**k); FOG.append(E['fog']); return E
def main():
    import time
    name=sys.argv[1]; mode=sys.argv[2]; f,fps=SH[name]; D=float(sys.argv[3]); fn=f(D)
    if FOG: fog(*FOG[0])
    if mode=='test':
        setup(405,720,10,int(sys.argv[5])); out=W+'/test'
        fr=[(x,x*D) for x in map(float,sys.argv[4].split(','))]
    else:
        setup(720,1280,int(sys.argv[5]) if len(sys.argv)>5 else 24,int(sys.argv[4])); out=f'{W}/fr/{name}'; n=int(math.ceil(D*fps))+1; fr=[(i,i/fps) for i in range(n)]
    os.makedirs(out,exist_ok=True)
    for i,t in fr:
        p=f'{out}/{name}_{int(i*100):03d}.exr' if mode=='test' else f'{out}/{i:04d}.exr'
        if mode!='test' and os.path.exists(p): continue
        t0=time.time(); fn(t); S().render.filepath=p+'.tmp.exr'; bpy.ops.render.render(write_still=True)
        os.replace(p+'.tmp.exr',p); print('DONE',name,i,round(time.time()-t0,1),flush=True)
main()
