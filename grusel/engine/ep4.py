from ep3 import *
import bmesh
from mathutils import Matrix
SH.clear()
HZ=3.3; TL=-34.    # Hoehe der Kanzel, Waldrand vorn
gh=lambda x,y: .35*fbm(np.asarray(x,float),np.asarray(y,float),.06,3,2)
def baeume(shadow=False,n=1.0,near=True):
    with bpy.data.libraries.load(f'{W}/assets/m/fir_tree_01/fir_tree_01.blend') as (a,b): b.objects=['fir_tree_01_a_LOD1','fir_tree_01_b_LOD1','fir_tree_01_c_LOD1']
    src=[o for o in b.objects if o]; tint_obs(src,(.42,.55,.50),.5,.6); rr=random.Random(5)
    def tree(x,y,s):
        o=rr.choice(src).copy(); link(o); o.location=(x,y,float(gh([x],[y])[0])-.15); o.rotation_euler=(0,0,rr.uniform(0,6.3)); o.scale=(s,s,s*rr.uniform(.9,1.2)); o.visible_shadow=shadow
    for i in range(int(120*n)): tree(rr.uniform(-46,46),TL-rr.uniform(0,26),rr.uniform(.8,1.35))
    for sg in (-1,1):
        for i in range(int(40*n)): tree(sg*rr.uniform(17,40),rr.uniform(TL,12),rr.uniform(.8,1.3))
    if near:
        for i in range(int(60*n)):
            x=rr.uniform(-28,28); y=rr.uniform(6,34)
            if abs(x)>2.4 or y>10: tree(x,y,rr.uniform(.8,1.3))
def gras(n,ar,seed=3,h=(.10,.34),col=(.10,.13,.06),mat=None):
    r=np.random.default_rng(seed); x=r.uniform(ar[0],ar[1],n); y=r.uniform(ar[2],ar[3],n); z=gh(x,y); H=r.uniform(*h,n); a=r.uniform(0,6.28,n); w=r.uniform(.003,.007,n); l=r.normal(0,.10,(n,2)); P=[]
    for i,t in enumerate((0,.5,1)): dx,dy=np.cos(a)*w*(1-t*.85),np.sin(a)*w*(1-t*.85); px=x+l[:,0]*t*t; py=y+l[:,1]*t*t; pz=z+H*t; P+=[np.stack([px-dx,py-dy,pz],1),np.stack([px+dx,py+dy,pz],1)]
    v=np.stack(P,1).reshape(-1,3); b=np.arange(n)[:,None]*6; f=np.concatenate([np.concatenate([b+2*i,b+2*i+1,b+2*i+3,b+2*i+2],1) for i in (0,1)],0); return mesh('gras',v,f,mat or flat('Gras',col,.8,spec=.15))
def boden():
    g=pbr('forest_leaves_02',2.2,(.42,.44,.36),.5,.9); return grid('boden',np.linspace(-60,60,240),np.linspace(-70,40,220),gh,g,1.0)
def kanzel(aussen=False):
    """Hochsitz: Kabine 1.6 x 1.6 m, vorn offen (-y), Leiter hinten (+y)."""
    bm=pbr('rough_wood',1.0,(.40,.31,.22),.7,1.0); pl=pbr('weathered_planks',1.4,(.44,.36,.28),.7,1.0); h=.80; z=HZ
    for x in (-h,h):
        for y in (-h,h): beam((x*1.12,y*1.12,gh([x],[y])[0]-.2),(x,y,z+2.05+(.18 if y<0 else -.02)),.12,.12,bm,up=(0,1,0))
    x=-h
    while x<h: w=random.uniform(.13,.17); box((x+w/2,0,z-.02),(w-.008,1.62,.035),pl,bevel=.003); x+=w
    def wand(a,b,z0,z1):
        a,b=V(a),V(b); L=(b-a).length; n=int((z1-z0)/.15)
        for i in range(n): zz=z0+(i+.5)*(z1-z0)/n; beam((a.x,a.y,zz),(b.x,b.y,zz),.024,(z1-z0)/n-.007,pl)
    wand((-h,-h,0),(h,-h,0),z,z+.95); wand((-h,-h,0),(h,-h,0),z+1.80,z+2.20)
    for s in (-1,1): wand((s*h,-h,0),(s*h,h,0),z,z+1.02); wand((s*h,-h,0),(s*h,h,0),z+1.62,z+2.08)
    wand((-h,h,0),(-.36,h,0),z,z+2.0); wand((.36,h,0),(h,h,0),z,z+2.0); [beam((s*.36,h,z),(s*.36,h,z+2.0),.07,.07,bm) for s in (-1,1)]
    beam((-h-.02,-h,z+.98),(h+.02,-h,z+.98),.17,.045,bm)
    for s in (-1,1): beam((s*h,-h,z+1.04),(s*h,h,z+1.04),.07,.05,bm)
    for i in range(12): xx=-1.0+i*.17+.08; beam((xx,-1.15,z+2.27),(xx,1.1,z+2.00),.165,.025,pl)
    box((0,.12,z+.43),(1.5,.34,.045),pl)
    # Leiter
    for s in (-1,1): beam((s*.30,h+.95,-.1),(s*.30,h+.10,z+.95),.075,.075,bm)
    R=[]
    for i in range(12):
        k=(i+.6)/12.2; p=V((0,h+.95-.85*k*(z+.1)/(z+1.05)*1.0,0)); zz=-.1+(z+1.05)*k*.93; yy=h+.95-.85*(zz+.1)/(z+1.05); R.append((yy,zz)); beam((-.36,yy,zz),(.36,yy,zz),.052,.052,bm)
    return R
def nacht(nebel=.030,moon=1.,fognow=True):
    world((.0032,.0050,.0092),1.0*moon); sky((.0035,.0060,.0130),(.020,.031,.053),1.0)
    l=bpy.data.lights.new('mond','SUN'); l.energy=1.15*moon; l.color=(.55,.70,1); l.angle=.01; o=link(bpy.data.objects.new('mond',l)); o.rotation_euler=V((-.45,.62,-.72)).to_track_quat('-Z','Y').to_euler()
    FOG.append(((.017,.026,.043),nebel,.16,1.0))
def gestalt(loc,rz=0,s=1.28,link_=True):
    es=add_es(); hide_long(es); es.r.scale=(s*.92,s*.92,s*1.06); es.r.location=(*loc,float(gh([loc[0]],[loc[1]])[0])-.05); es.r.rotation_euler=(0,0,math.radians(rz)); es.reset(); steh(es); return es
def steh(es,t=0,neig=0):
    es.reset(); 
    for sd,s in (('L',1),('R',-1)): es.arm(sd,(.10*s,.0,-1),(.02*s,-.10,-1)); es.curl(sd,14,8)
    es.rot('spine02',(1,0,0),7); es.rot('neck02',(1,0,0),6); es.rot('head',(1,0,0),7); es.rot('head',(0,1,0),neig)
# ------------------------------------------------------------------ a: Waldrand, zwischen den Staemmen steht etwas
@shot('a',8)
def a4(D):
    open_char(None); boden(); baeume(); gras(26000,(-5,5,-16,1.5)); nacht(.026); es=gestalt((1.55,-27.5),0); dark(es); es.b.data.materials.clear(); es.b.data.materials.append(bpy.data.materials['Schatten']); c=camera(35,None); area((1.2,-24.5,3.5),(1.55,-27.5,1.8),6,(.55,.70,1),.8)
    def f(t): k=t/D; look(c,(-.3+.25*k,1.0-3.6*k,1.35),(.55+.6*k,-27,2.7),lerp(38,48,k),t=t,shake=.02)
    return f
@shot('b',8)
def b4(D):
    open_char('martin'); boden(); baeume(); gras(20000,(-6,6,-13,2),h=(.12,.42)); kanzel(); nacht(.030); ch=Char('Martin'); sitz(ch); c=camera(28,None); area((0,-.2,HZ+1.9),(0,.1,HZ+1),1.0,(1,.62,.32),.1); area((-3,-5,5.5),(0,-.6,HZ+.9),16,(.5,.66,1),.8)
    def f(t): k=smooth(-.1*D,1.1*D,t); sitz(ch,t); ch.eyes((0,-20,1)); ch.face(); look(c,(2.9-.5*k,-7.6+1.0*k,.75+.25*k),(0,-.2,3.05),27,t=t,shake=.012)
    return f
def sitz(ch,t=0,geraet=None,turn=0,nick=0):
    ch.r.location=(0,.14,HZ-.50); ch.r.rotation_euler=(0,0,0); ch.reset()
    for sd,s in (('L',1),('R',-1)): ch.rot(f'upperleg01.{sd}',(1,0,0),-88); ch.rot(f'upperleg01.{sd}',(0,0,1),8*s); ch.rot(f'lowerleg01.{sd}',(1,0,0),86); ch.arm(sd,(.16*s,-.25,-1),(-.10*s,-1,-.12)); ch.curl(sd,38,20)
    ch.rot('spine04',(1,0,0),4); ch.rot('spine02',(1,0,0),5+.7*br(t,.24)); ch.rot('neck02',(1,0,0),3+nick*.4); ch.rot('head',(1,0,0),nick*.6); ch.rot('neck02',(0,0,1),turn*.35); ch.rot('head',(0,0,1),turn*.65)
def fernrohr():
    r=link(bpy.data.objects.new('geraet',None)); g=flat('Gummi',(.018,.020,.018),.65,spec=.3); a=flat('Alu',(.05,.055,.05),.4,spec=.5); gl=flat('Linse',(.02,.03,.05),.05,spec=.8)
    for o in (cyl((0,0,0),.030,.13,a,rot=(math.pi/2,0,0)),cyl((0,-.085,0),.037,.05,g,rot=(math.pi/2,0,0)),cyl((0,.080,0),.024,.035,g,rot=(math.pi/2,0,0)),cyl((0,-.111,0),.030,.002,gl,rot=(math.pi/2,0,0)),box((0,-.01,.034),(.022,.07,.012),g)): o.parent=r
    return r
def halten(ch,G,u,t):
    """u=1: am Auge, u=0: abgesetzt."""
    e=ch.wp('eye.R'); p=lerp(e+V((.02,-.26,-.34)),e+V((0,-.135,-.002)),u); j=V((noise.noise(V((t*2,1,2))),0,noise.noise(V((t*2,5,2)))))*.003; p=p+j; G.location=p; G.rotation_euler=(math.radians(lerp(-28,0,u)),0,0)
    q=G.rotation_euler.to_matrix(); L=lambda x,y,z:p+q@V((x,y,z))
    palm(ch,'R',L(-.036,.004,-.010),q@V((.30,-.12,.95)),q@V((.95,0,-.30)),(-1,.1,-1),lift=.020)
    fing(ch,'R',{i:(25,35,25) for i in (2,3,4,5)}); g=[tip(ch,'R',i,L(.030,y,.0335)) for i,y in ((2,-.044),(3,-.021),(4,.001),(5,.021))]; g.append(tip(ch,'R',1,L(.012,-.020,-.0400))); G['fehler']=[round(x*1000,1) for x in g]
def glanz():
    """Schwaches Schimmern der Augen der Gestalt (nicht das von Martin)."""
    au=[]
    for m in bpy.data.materials:
        if m.name.startswith('Auge') and m.node_tree and m.name not in ERST.get('auge',()):
            b_=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]
            if b_.inputs['Base Color'].links: m.node_tree.links.new(b_.inputs['Base Color'].links[0].from_socket,b_.inputs['Emission Color'])
            au.append(b_)
    def f(v):
        for x in au: x.inputs['Emission Strength'].default_value=v
    return f
ERST={}
def innen(char='martin',front=True):
    open_char(char); boden(); baeume(n=.8); kanzel(); nacht(.032); prop('plastic_thermos',(.55,-.80,HZ+1.003),0,.9,gain=.5); area((-1.25,-1.9,HZ+2.0),(0,0,HZ+.95),11,(.46,.63,1),.22); area((.85,-1.1,HZ+.95),(0,0,HZ+.85),.30,(1,.66,.36),.10); ch=Char('Martin'); ERST['auge']=[m.name for m in bpy.data.materials if m.name.startswith('Auge')]; return ch
# e: setzt das Geraet ab, schaut noch mal hin
@shot('e',12)
def e4(D):
    ch=innen(); G=fernrohr(); c=camera(50,2.2); g=area((0,0,0),(0,0,1),.35,(.7,1,.85),.02)
    def f(t):
        u=1-smooth(.06*D,.26*D,t)+smooth(.62*D,.84*D,t); sitz(ch,t); halten(ch,G,u,t); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; g.location=ch.wp('eye.R')+V((0,-.045,0)); g.rotation_euler=(math.radians(-90),0,0); g.data.energy=.12*smooth(.8,1,u)
        w=smooth(.18*D,.34*D,t); bl=lid(t,[.30*D,.50*D]); ch.eyes((lerp(.5,2.5,smooth(.38*D,.42*D,t)),-14,HZ-.4)); ch.face(eyeBlinkLeft=max(bl,.85*smooth(.6,1,u)),eyeBlinkRight=bl,browInnerUp=.6*w,browDown=.3*(1-w),eyeWide=.6*w*(1-bl)*(1-smooth(.6,1,u)),jawOpen=.03+.10*w); k=t/D; look(c,e+V((.50-.10*k,-1.05+.08*k,.04)),e+V((-.03,-.05,-.09)),lerp(46,50,k),focus=e,t=t,shake=.006)
    return f
# g: die Stimme. Er erstarrt
@shot('g',10)
def g4(D):
    ch=innen(); c=camera(60,2.0)
    def f(t):
        h=smooth(.16*D,.24*D,t); sitz(ch,t,turn=-16*smooth(.18*D,.55*D,t),nick=2); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; bl=lid(t,[.13*D,.60*D]); s=sacc(t,[(0,.4,-12,HZ+.2),(.17*D,-9,-6,HZ+.9),(.44*D,-4,-9,HZ+.7),(.66*D,-10,-4,HZ+1.1)]); ch.eyes(s)
        ch.face(eyeBlink=bl,eyeWide=.75*h*(1-bl),browInnerUp=.3+.7*h,jawOpen=.03+.13*smooth(.3*D,.7*D,t),mouthFrown=.35*h); k=smooth(0,D,t); look(c,e+V((-.12+.05*k,-1.02+.26*k,.02)),e+V((0,-.03,-.05)),lerp(48,56,k),focus=e,t=t,shake=.005)
    return f
# h: das Foto der Frau
@shot('h',8)
def h4(D):
    open_char(None); boden(); baeume(n=.8); kanzel(); nacht(.032); m,_=screen('anna',.0); nt=m.node_tree; tx=nt.nodes['Image Texture']; b=nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.45; nt.links.new(tx.outputs[0],b.inputs['Base Color']); nt.links.new(b.outputs[0],nt.nodes['Material Output'].inputs[0])
    r=link(bpy.data.objects.new('foto',None)); a=box((0,0,0),(.090,.0012,.116),flat('Papier',(.55,.52,.46),.6),bevel=.0005); q=quad([(-.039,-.0012,-.045),(.039,-.0012,-.045),(.039,-.0012,.051),(-.039,-.0012,.051)],m); 
    for l in q.data.loops: v=q.data.vertices[l.vertex_index].co; q.data.uv_layers[0].data[l.index].uv=((v.x+.039)/.078,(v.z+.045)/.096)
    a.parent=q.parent=r; r.location=(-.18,-.748,HZ+1.062); r.rotation_euler=(math.radians(-9),0,math.radians(180)); r.scale=(1,1,1)
    prop('plastic_thermos',(.02,-.80,HZ+1.003),0,.9,gain=.5); area((.28,-.42,HZ+1.45),(-.18,-.75,HZ+1.05),.62,(1,.70,.42),.05); c=camera(60,2.2)
    def f(t): k=smooth(0,D,t); look(c,(-.02-.08*k,-.10-.16*k,HZ+1.17-.04*k),(-.165,-.76,HZ+1.075),lerp(50,56,k),focus=(-.18,-.75,HZ+1.06),t=t,shake=.005)
    return f
# j: nur nach vorne geschaut. Kamera wandert, hinter ihm die offene Leiter
@shot('j',10)
def j4(D):
    ch=innen(); G=fernrohr(); c=camera(35,2.6); area((0,2.6,HZ+1.8),(0,.8,HZ+.9),6,(.42,.60,1),.4)
    def f(t):
        u=1-smooth(.02*D,.20*D,t); sitz(ch,t,turn=0); halten(ch,G,u,t); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; bl=lid(t,[.24*D]); w=smooth(.25*D,.42*D,t); ch.eyes(sacc(t,[(0,0,-14,HZ),(.36*D,-6,-9,HZ+1.0),(.62*D,-12,-2,HZ+1.0)])); ch.face(eyeBlink=bl,eyeWide=.9*w*(1-bl),browInnerUp=.9*w,jawOpen=.04+.12*w,mouthStretch=.3*w)
        k=smooth(.10*D,D,t); foc=e.lerp(V((0,.85,HZ+1.1)),smooth(.55*D,.75*D,t)); look(c,(lerp(.10,.50,k),lerp(-.98,-.86,k),HZ+lerp(1.22,1.36,k)),lerp(e+V((.05,0,-.06)),V((.0,.9,HZ+1.0)),k*.62),lerp(34,29,k),focus=foc,t=t,shake=.006)
    return f
# l: die Leiter. Haende
@shot('l',12)
def l4(D):
    open_char(None); boden(); baeume(n=.6); R=kanzel(); nacht(.045); es=add_es(); hide_long(es); sf=strands(es,1500,(.4,.8),part=.1); area((1.1,2.5,HZ+1.3),(0,1.2,HZ-.5),8,(.46,.63,1),.18); area((-.3,.3,HZ+1.9),(0,1.0,HZ),.32,(.6,.76,1),.15); c=camera(26,2.8); print('SPROSSEN',R)
    def f(t):
        n=lambda i:V((0,*R[i])); st=[(.16*D,.30*D),(.62*D,.76*D)]; a,b=[smooth(p,q,t) for p,q in st]; hoch=.18*a+.30*b
        es.r.location=(0,1.62-.10*hoch,HZ-2.72+hoch); es.r.rotation_euler=(0,0,0); es.reset(); es.rot('spine02',(1,0,0),6); es.rot('neck02',(1,0,0),14); es.rot('head',(1,0,0),14-16*b)
        rl=lerp(n(7),n(9),a); rl.z+=.10*math.sin(math.pi*a); rr=lerp(n(8),n(10),b); rr.z+=.10*math.sin(math.pi*b)
        for sd,s,p in (('L',1,rl),('R',-1,rr)): es.reach(sd,p+V((.15*s,.055,.035)),(.8*s,.5,-.4),(-.05*s,-1,.10)); es.curl(sd,58,20)
        es.eyes(c.location if b>.5 else (0,.9,HZ)); es.face(eyeWide=1); sf(t); sk=.010*(max(0,1-abs(t-.29*D)/.12)+max(0,1-abs(t-.75*D)/.12)); look(c,(.10+sk,.30,HZ+1.52),(0,1.22,HZ-.30),lerp(25,29,t/D),focus=n(10),t=t,shake=.010)
    return f
def hinten(es,t,h,neig=0,x=-.17,y=.66,grin=None,to=None):
    """Gestalt hinter Martin, Kopfhoehe h ueber Kabinenboden, blickt nach vorn (-y)."""
    es.r.rotation_euler=(0,0,0); es.r.location=(0,0,0); es.reset(); es.rot('spine02',(1,0,0),16); es.rot('neck02',(1,0,0),8); es.rot('head',(1,0,0),-10); es.rot('head',(0,1,0),neig+1.2*br(t,.2))
    for sd,s in (('L',1),('R',-1)): es.arm(sd,(.14*s,.05,-1),(.04*s,-.15,-1)); es.curl(sd,14,8)
    q=(es.wp('eye.L')+es.wp('eye.R'))/2; es.r.location=(x-q.x,y-q.y,HZ+h-q.z); bpy.context.view_layer.update(); es.eyes(to or (0,-3,HZ+1)); es.face(**(grin or {}))
@shot('m',12)
def m4(D):
    ch=innen(); es=add_es(); hide_long(es); sf=strands(es,1700,(.35,.75),part=.72); c=camera(45,2.6); b=area((-.9,2.3,HZ+2.0),(-.2,.9,HZ+1.2),7,(.42,.60,1),.25); G_=glanz()
    def f(t):
        sitz(ch,t,turn=0,nick=1); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; bl=lid(t,[.20*D,.58*D]); ch.eyes(sacc(t,[(0,.2,-12,HZ+.4),(.28*D,-9,-3,HZ+1.0),(.50*D,3,-9,HZ+.6),(.72*D,-10,-2,HZ+1.1)])); tr=.12*math.sin(t*23)*smooth(.5*D,.8*D,t); ch.face(eyeBlink=bl,eyeWide=1-bl,browInnerUp=1,jawOpen=.13+.04*math.sin(t*7),mouthStretch=.45+tr,mouthFrown=.4)
        r=smooth(.16*D,.66*D,t); hinten(es,t,lerp(.45,1.30,r),neig=-16*smooth(.66*D,.86*D,t),x=-.335,y=lerp(1.02,.72,smooth(.55*D,D,t)),grin=dict(eyeWide=.6),to=tuple(c.location)); G_(.22*smooth(.60*D,.80*D,t)); sf(t,.006); k=smooth(0,D,t); look(c,e+V((.22-.04*k,-1.02+.06*k,.05)),e+V((-.10,0,-.01)),lerp(40,44,k),focus=e.lerp(es.wp('head'),smooth(.62*D,.80*D,t)*.75),t=t,shake=.005)
    return f
# n: direkt hinter ihm
@shot('n',16)
def n4(D):
    ch=innen(); es=add_es(); hide_long(es); sf=strands(es,2300,(.35,.75),part=.9); c=camera(60,3.2); KL=area((-.55,-1.0,HZ+1.62),(-.1,-.1,HZ+1.15),0,(.72,.84,1),.04); area((-.95,1.9,HZ+2.0),(-.15,.4,HZ+1.2),5,(.42,.60,1),.2); G_=glanz()
    def f(t):
        sitz(ch,t,turn=0,nick=2); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; sp=smooth(.12*D,.16*D,t)*(1-smooth(.50*D,.54*D,t)); talk=sp*abs(math.sin(t*9.5)*.7+.3*math.sin(t*15.1)); gr=smooth(.60*D,.72*D,t); lg=smooth(.905*D,.965*D,t)**2; bl=lid(t,[.30*D]); cl=smooth(.52*D,.56*D,t)
        ch.eyes(sacc(t,[(0,2,-9,HZ+.7),(.20*D,-9,-1,HZ+1.0),(.44*D,-1,-9,HZ+.5)])); ch.face(eyeBlink=max(bl,.96*cl),eyeWide=1-max(bl,cl),browInnerUp=1,jawOpen=.10+.03*math.sin(t*11),mouthStretch=.6,mouthFrown=.5)
        G={k:v*gr for k,v in GRIN.items()}; G['eyeWide']=1; G['jawOpen']=max(G.get('jawOpen',0),.42*talk); G['mouthUpperUp']=max(G.get('mouthUpperUp',0),.25*talk)
        G_(.13*smooth(.18*D,.34*D,t)*(1-lg)); KL.data.energy=1.5*lg
        if lg>.01: G={k:lerp(GRIN.get(k,0),SCREAM.get(k,0),lg) for k in {*GRIN,*SCREAM}}
        hinten(es,t,lerp(1.24,1.20,lg),neig=-20+8*gr,x=lerp(-.215,-.10,lg),y=lerp(lerp(.34,.27,smooth(0,.5*D,t)),-.42,lg),grin=G,to=tuple(c.location) if gr>.2 else tuple(e)); sf(t,.004); k=smooth(0,.9*D,t); look(c,e+V((.02,-1.05+.22*k,.03)),e+V((-.075,.0,-.02)),lerp(46,54,k),focus=e.lerp(es.wp('eye.L'),smooth(.12*D,.3*D,t)),t=t,shake=.005+.02*lg)
    return f
# =================================================================== WAERMEBILD
def warm(name,v,nz=0,sc=3.):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(1,1,1,1); em.inputs[1].default_value=v
    if nz: n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=5; g=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'],n.inputs['Vector']); a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; nt.links.new(n.outputs[0],a.inputs[0]); a.inputs[1].default_value=nz; a.inputs[2].default_value=v-nz/2; nt.links.new(a.outputs[0],em.inputs[1])
    nt.links.new(em.outputs[0],o.inputs[0]); return m
def reh():
    """Reh, aufmerksam stehend: Kugelketten, zu einer glatten Oberflaeche verschmolzen."""
    K=[[(-.34,0,.67,.140),(-.1,0,.645,.150),(.15,0,.655,.148),(.36,0,.69,.145),(.47,0,.68,.115)],[(-.36,0,.72,.115),(-.45,0,.86,.078),(-.515,0,.99,.062),(-.535,0,1.05,.060)],[(-.535,0,1.06,.066),(-.61,0,1.045,.054),(-.70,0,1.005,.036),(-.75,0,.985,.030)],[(.55,0,.74,.035),(.60,0,.66,.022)]]
    for s,dx in ((1,.035),(-1,-.055)):
        K+=[[(-.505,.045*s,1.11,.020),(-.470,.095*s,1.185,.033),(-.44,.135*s,1.26,.010)],[(-.31,.075*s,.58,.075),(-.31+dx*.5,.08*s,.40,.036),(-.31+dx,.08*s,.34,.030),(-.31+dx,.08*s,.12,.0185),(-.325+dx,.08*s,.05,.018),(-.35+dx,.08*s,.012,.022)],
            [(.41,.085*s,.60,.110),(.37+dx*.5,.095*s,.44,.062),(.47+dx,.095*s,.31,.029),(.45+dx,.095*s,.12,.0195),(.435+dx,.095*s,.05,.018),(.41+dx,.095*s,.012,.022)]]
    bm=bmesh.new()
    for c in K:
        for a,b in zip(c,c[1:]):
            n=max(2,int(math.dist(a[:3],b[:3])/(.35*min(a[3],b[3]))))
            for q in range(n+1): u=q/n; p=[x+(y-x)*u for x,y in zip(a,b)]; bmesh.ops.create_icosphere(bm,subdivisions=2,radius=p[3],matrix=Matrix.Translation(p[:3]))
    me=bpy.data.meshes.new('reh'); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new('reh',me)); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.007; m.use_smooth_shade=True; m=o.modifiers.new('g','SMOOTH'); m.factor=.5; m.iterations=6; return o
def waerme(fig=None,deer=None,rz=0):
    open_char(None); boden(); baeume(n=1.0,near=False); gras(16000,(-7,7,TL-1,-14),h=(.15,.5)); D_=reh() if deer else None
    es=gestalt(fig,rz,s=1.36) if fig else None
    if es: es.sf=strands(es,900,(.3,.6)); es.sf(0)
    W_={'boden':warm('w_boden',.17,.10,.9),'gras':warm('w_gras',.13,.05,4),'fir':warm('w_baum',.24,.16,1.6)}
    for o in bpy.data.objects:
        if o.type not in('MESH','CURVE') or o is D_: continue
        k=next((k for k in W_ if o.name.startswith(k)),None); mt=W_[k] if k else None
        if es and (o in es.parts or o.name.startswith('Haar') or o.name.startswith('aug')): mt=bpy.data.materials.get('w_kalt') or warm('w_kalt',.012)
        if k=='fir':
            for sl in o.material_slots:
                m=sl.material
                if not m or m.get('w'): continue
                nt=m.node_tree; al=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']; ou=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; em=nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=.23 if 'trunk' not in m.name.lower() and 'bark' not in m.name.lower() else .36; src=em.outputs[0]
                if al and al[0].inputs['Alpha'].links: t=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(al[0].inputs['Alpha'].links[0].from_socket,mx.inputs[0]); nt.links.new(t.outputs[0],mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2]); src=mx.outputs[0]
                nt.links.new(src,ou.inputs[0]); m['w']=1
        elif mt:
            if o.type=='MESH' and len(o.data.materials)>1: o.data.materials.clear()
            if len(o.data.materials): o.data.materials[0]=mt
            else: o.data.materials.append(mt)
    if D_: D_.data.materials.append(warm('w_reh',1.05,.75,9)); D_.rotation_euler=(0,0,math.radians(62)); D_.location=(*deer,float(gh([deer[0]],[deer[1]])[0]))
    world((.05,.05,.05),1); return es,D_
def tele(c,to,lens,t,sh=.05):
    n=lambda k:noise.noise(V((t*.9,k*7.7,0))); c.location=(0,-.9,HZ+1.2); c.rotation_euler=(V(to)+V((n(1),0,n(2)))*sh*3-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=lens
@shot('c',12)
def c4(D):
    es,R=waerme((1.75,-31.0),(-.35,-25.5)); R.rotation_euler=(0,0,math.radians(142)); c=camera(150,None); z0=R.location.z
    def f(t): k=smooth(.42*D,.78*D,t); steh(es,t); tele(c,lerp((-.18,-25.5,.80),(.62,-28.2,1.42),k),lerp(235,168,k),t)
    return f
@shot('d',12)
def d4(D):
    es,R=waerme((1.75,-31.0),(-.35,-25.5)); R.rotation_euler=(0,0,math.radians(142)); c=camera(200,None)
    def f(t): k=smooth(.05*D,.55*D,t); steh(es,t); q=smooth(.62*D,.64*D,t); tele(c,lerp((1.2,-30,1.7),(1.75,-31,2.0),k) if q<.5 else (1.75,-31,2.35),lerp(230,330,k) if q<.5 else 520,t,.03)
    return f
@shot('f',12)
def f4(D):
    es,_=waerme((-.25,-17.5)); c=camera(200,None)
    def f(t):
        k=smooth(.40*D,.58*D,t); steh(es,t,neig=-24*smooth(.80*D,.84*D,t)); es.sf(t,.002); tele(c,lerp((-.18,-25.5,.80),(-.25,-17.5,1.85),k),lerp(235,165,k),t,.03)
        hid=t<.42*D
        for o in es.parts+[o for o in bpy.data.objects if o.name.startswith(('Haar','augapfel'))]: o.hide_render=hid or ('hair' in o.name)
    return f
@shot('i',24)
def i4(D):
    waerme(); c=camera(200,None)
    def f(t): k=smooth(0,.36*D,t)-.0; b=smooth(.42*D,.60*D,t); d=smooth(.68*D,.82*D,t); x=lerp(lerp(lerp(-5.5,5.0,k),-2.5,b),.4,d); tele(c,(x,-29,1.5),lerp(210,250,b),t,.06)
    return f
if __name__=='__main__': main()
