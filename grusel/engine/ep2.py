from shots import *
import shots
from greif import *
SH.clear()
# =================================================================== MODERNES SCHLAFZIMMER
RX0,RX1,RY1,RH=-1.95,2.0,3.62,2.42; DX=.95   # Tuer in der Vorderwand (y=0)
def modern(moon=1.0,lamp=0.,cab=True,door=0.,stuhl=True):
    wl=pbr('white_plaster_02',2.4,(.40,.44,.48),.5,.35); fl=pbr('laminate_floor_02',1.6,(.55,.42,.32),.8,.5); wh=flat('Lack',(.50,.50,.49),.45); dk=flat('Anthrazit',(.05,.052,.058),.6); gr=flat('Stoff',(.13,.15,.18),.95)
    ce=pbr('white_plaster_02',2.0,(.42,.43,.45),.3,.3)
    q=lambda *p,m=wl: quad(p,m)
    q((RX0,0,0),(RX1,0,0),(RX1,RY1,0),(RX0,RY1,0),m=fl); q((RX0,0,RH),(RX1,0,RH),(RX1,RY1,RH),(RX0,RY1,RH),m=ce)
    q((RX0,0,0),(RX0,RY1,0),(RX0,RY1,RH),(RX0,0,RH)); q((RX1,RY1,0),(RX1,0,0),(RX1,0,RH),(RX1,RY1,RH)); q((RX0,RY1,0),(RX1,RY1,0),(RX1,RY1,RH),(RX0,RY1,RH))
    # Vorderwand mit Tueroeffnung
    w,h=.86,2.02; q((RX1,0,0),(DX+w/2,0,0),(DX+w/2,0,RH),(RX1,0,RH)); q((DX-w/2,0,0),(RX0,0,0),(RX0,0,RH),(DX-w/2,0,RH)); q((DX+w/2,0,h),(DX-w/2,0,h),(DX-w/2,0,RH),(DX+w/2,0,RH))
    for s in (-1,1): box((DX+s*(w/2+.02),.005,h/2),(.075,.05,h+.07),wh)
    box((DX,.005,h+.04),(w+.115,.05,.075),wh); piv=bpy.data.objects.new('tuer',None); link(piv); piv.location=(DX+w/2,0,0)
    parts=[box((-w/2,-.015,h/2),(w-.01,.04,h-.01),wh)]
    for z0,z1 in ((.18,.90),(1.02,1.88)):
        for a,b,s in (((-w/2,z0),( w-.24,.02),0),((-w/2,z1),(w-.24,.02),0)): parts.append(box((a[0],.008,a[1]),(b[0],.012,b[1]),wh,bevel=.003))
        for x in (-w+.12,-.12): parts.append(box((x,.008,(z0+z1)/2),(.02,.012,z1-z0),wh,bevel=.003))
    me=flat('Metall',(.55,.54,.52),.28,metal=1); parts+=[box((-w+.065,.008,1.03),(.042,.008,.21),me,bevel=.003),box((-w+.065,.035,1.07),(.018,.05,.018),me),box((-w+.115,.058,1.07),(.12,.016,.018),me,bevel=.005)]
    for p in parts: p.parent=piv
    piv.rotation_euler=(0,0,door); hall=flat('Flur',(.012,.012,.014),1); box((DX,-1.2,1.2),(3,.02,3),hall)
    box((0,.012,.045),(.1,.02,.09),wh)
    for a,b in (((RX0,RY1-.01),(RX1,RY1-.01)),((RX0+.01,0),(RX0+.01,RY1)),((RX1-.01,0),(RX1-.01,RY1)),((RX0,.01),(DX-w/2-.06,.01))): beam((*a,.04),(*b,.04),.016,.08,wh)
    # Bett
    wd=pbr('laminate_floor_02',1.2,(.30,.21,.15),.8,.4); BX=-.75
    box((BX,3.50,.60),(1.02,.06,1.0),gr,bevel=.03)
    for i in range(3): box((BX-.32+i*.32,3.465,.74),(.30,.05,.62),gr,bevel=.022)
    box((BX,2.36,.24),(.96,2.16,.16),wd); [box((BX+sx*.42,y,.08),(.06,.06,.16),dk) for sx in (-1,1) for y in (1.35,3.3)]
    # Fenster mit Strassenlicht
    window(1.12,RY1,1.42,.84,1.05,wh,out=(.035,.06,.11)); cu=flat('Vorhang',(.10,.12,.15),.95)
    for sg in (-1,1):
        us=np.linspace(0,1,50); vs=np.linspace(0,1,24); U,Q=np.meshgrid(us,vs); P=np.stack([1.12+sg*(.33+.26*U*(1+.12*np.sin(Q*2.5))),RY1-.12+.028*np.sin(U*30+sg)*(1+.3*Q),2.18-2.12*Q],-1).reshape(-1,3); i=np.arange(23*50).reshape(23,50)[:,:-1].ravel(); mesh('vorhang',P,np.stack([i,i+1,i+51,i+50],1),cu,None,True)
    beam((.45,RY1-.12,2.2),(1.8,RY1-.12,2.2),.022,.022,dk)
    prop('painted_wooden_nightstand',(.08,3.30,0),0,.95,tint=(.6,.6,.62),sat=.2,gain=.8)
    prop('drawer_cabinet',(1.73,2.42,0),-90,1.0,tint=(.6,.58,.56),sat=.3,gain=.6);
    prop('hanging_picture_frame_02',(RX1-.03,1.25,1.55),-90,1.1,gain=.7); prop('hanging_picture_frame_03',(RX0+.03,1.6,1.55),90,1.1,gain=.7)
    if stuhl: prop('dining_chair_02',(-1.50,.55,0),40,1,gain=.5)
    if stuhl: box((-1.50,.55,.50),(.36,.34,.05),gr,rot=(.05,.08,.6),bevel=.02)
    prop('modern_ceiling_lamp_01',(.45,1.6,RH-.585),0,.5,gain=.6)
    rg=flat('Teppich',(.17,.17,.19),1); box((.45,1.9,.008),(1.3,1.9,.014),rg,bevel=.004)
    if cab: cabinet((DX,.32,0))
    world((.0016,.0025,.0050),1); area((1.12,RY1-.16,1.5),(-.55,1.9,.5),4.5*moon,(.40,.58,1),.8); area((1.6,.5,2.2),(-.6,2.8,.5),.22*moon,(.40,.52,.9),1.2); area((-1.6,.4,2.0),(.9,.0,1.0),.35*moon,(.45,.58,.95),.8)
    mond(1.12,RY1,1.42,.84,1.05,(-.80,2.25,.55),MOND*moon); return piv
MOND=260
def mond(cx,y,cz,w,h,to,e,rand=(.56,.72,1.)):
    """Hartes Mondlicht von draussen durch das Fensterkreuz: Wand und Scheibe lassen es durch, eine unsichtbare Blende begrenzt es auf die Oeffnung."""
    bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.type!='MESH' or not o.data.vertices: continue
        P=[o.matrix_world@v.co for v in o.data.vertices] if len(o.data.vertices)<9 else None
        if P and max(p.y for p in P)-min(p.y for p in P)<.012 and abs(P[0].y-y)<.06: o.visible_shadow=False
    b=flat('Blende',(0,0,0),1); X,Z=7,7
    for a,s in (((cx-w/2-X/2,cz),(X,Z)),((cx+w/2+X/2,cz),(X,Z)),((cx,cz+h/2+Z/2),(w,Z)),((cx,cz-h/2-Z/2),(w,Z))):
        o=box((a[0],y+.075,a[1]),(s[0],.004,s[1]),b,bevel=0); o.visible_camera=o.visible_diffuse=o.visible_glossy=o.visible_transmission=False
    c=V((cx,y,cz)); d=(V(to)-c).normalized(); l=bpy.data.lights.new('Mond','SPOT'); l.energy=e*4; l.color=rand; l.spot_size=math.radians(26); l.spot_blend=.1; l.shadow_soft_size=.045; o=link(bpy.data.objects.new('Mond',l)); o.location=c-d*4.2; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); return o
def cabinet(loc):
    o=prop('painted_wooden_cabinet',loc,180,(.95,.9,1.55),tint=(.55,.42,.34),sat=.5,gain=.55); return o[0]
# ------------------------------------------------------------------ Handy
def screen(img,e=1.6):
    m=bpy.data.materials.new('Schirm'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=e; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(f'{W}/ui/{img}.png'); nt.links.new(tx.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],o.inputs[0]); return m,em
def phone(img='sperr',e=1.6):
    """Handy, Bildschirm zeigt nach lokal -Y, oben = +Z."""
    r=link(bpy.data.objects.new('handy',None)); bk=flat('Gehaeuse',(.01,.01,.012),.3,spec=.5); w,h,d=.0745,.1575,.0085; b=box((0,0,0),(w,d,h),bk,bevel=.0032); b.modifiers['b'].width=.0034; b.modifiers['b'].segments=4; b.parent=r
    m,em=screen(img,e); a,c=w/2-.0022,h/2-.0022; n=10; rr=.0075; P=[]
    for cx,cz,a0 in ((a-rr,c-rr,0),(-a+rr,c-rr,90),(-a+rr,-c+rr,180),(a-rr,-c+rr,270)):
        for i in range(n+1): t=math.radians(a0+90*i/n); P.append((cx+rr*math.cos(t),-d/2-.0003,cz+rr*math.sin(t)))
    s=mesh('schirm',P,[tuple(range(len(P)))[::-1]],m); uv=s.data.uv_layers.new()
    for l in s.data.loops: v=s.data.vertices[l.vertex_index].co; uv.data[l.index].uv=((v.x+a)/(2*a),(v.z+c)/(2*c))
    s.parent=r; return dict(root=r,em=em,e=e,mat=m,img=img)
def place(ph,pos,to,up=(0,0,1)):
    """Schirm schaut zum Punkt `to`."""
    y=(V(pos)-V(to)).normalized(); x=y.cross(V(up)).normalized(); z=x.cross(y); ph['root'].matrix_world=Matrix(((x.x,y.x,z.x,pos[0]),(x.y,y.y,z.y,pos[1]),(x.z,y.z,z.z,pos[2]),(0,0,0,1)))
def swap(ph,img):
    """Bildwechsel ueber zwei Leucht-Shader: nur Staerken aendern, das kommt sicher beim Rendern an."""
    d=ph.setdefault('lay',{}); nt=ph['mat'].node_tree
    if not d: d[ph['img']]=ph['em']
    if img not in d:
        em=nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=0; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(f'{W}/ui/{img}.png',check_existing=True); nt.links.new(tx.outputs[0],em.inputs[0]); o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; ad=nt.nodes.new('ShaderNodeAddShader'); nt.links.new(o.inputs[0].links[0].from_socket,ad.inputs[0]); nt.links.new(em.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],o.inputs[0]); d[img]=em
    v=max(e.inputs[1].default_value for e in d.values())
    for k,e in d.items(): e.inputs[1].default_value=v if k==img else 0
    ph['em']=d[img]
# ------------------------------------------------------------------ Die Gestalt
def add_es(hair=True,n=2600,ln=(.45,.95),seed=2):
    with bpy.data.libraries.load(f'{W}/blend/es.blend') as (a,b): b.objects=a.objects
    for o in b.objects:
        if o: link(o)
    bpy.context.view_layer.update(); ch=Char('Es')
    im=bpy.data.images['auge']; q=np.zeros(im.size[0]*im.size[1]*4,np.float32); im.pixels.foreach_get(q); q=q.reshape(-1,4); q[:,:3]*=np.array([.42,.38,.33]); im.pixels.foreach_set(q.ravel()); im.update()
    for o in ch.parts:
        if 'teeth' in o.name: tint_obs([o],(.42,.33,.20),.6,.8)
    ohren(ch); return ch
def ohren(ch):
    """Dunkle Kopfhaut seitlich begrenzen, damit die Ohrmuscheln hautfarben bleiben."""
    c=0; e=ch.r.data.bones['eye.L'].head_local; hx=[abs(v.co.x) for v in ch.b.data.vertices if e.z+.045<v.co.z<e.z+.055 and v.co.y>e.y and abs(v.co.x)<.12]; w=max(hx)-.023
    for nt in list(bpy.data.node_groups)+[m.node_tree for m in ch.b.data.materials if m and m.node_tree]:
        for mx in [n for n in nt.nodes if n.type=='MATH' and n.operation=='MAXIMUM' and n.inputs[1].links and n.inputs[1].links[0].from_node.type=='MATH' and n.inputs[1].links[0].from_node.operation=='MULTIPLY']:
            at=[n for n in nt.nodes if n.type=='ATTRIBUTE' and n.attribute_name=='rest']
            if not at: continue
            sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(at[0].outputs['Vector'],sx.inputs[0]); ab=nt.nodes.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; nt.links.new(sx.outputs[0],ab.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=w-.003; mr.inputs['From Max'].default_value=w+.003; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0; nt.links.new(ab.outputs[0],mr.inputs['Value'])
            mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; nt.links.new(mx.inputs[1].links[0].from_socket,mu.inputs[0]); nt.links.new(mr.outputs[0],mu.inputs[1]); nt.links.new(mu.outputs[0],mx.inputs[1]); c+=1
    print('OHREN',c,round(w,4),round(max(abs(v.co.x) for v in ch.b.data.vertices if e.z-.04<v.co.z<e.z+.02 and v.co.y>e.y+.03 and abs(v.co.x)<.14),4),flush=True)
def strands(ch,n=1500,ln=(.45,.9),seed=2,part=.8,R=.112):
    """Lange Haare vom Haaransatz, haengen in Weltkoordinaten nach unten."""
    b=ch.r.data.bones; e=b['eye.L'].head_local; rng=np.random.default_rng(seed); g=ch.b.vertex_groups['body'].index; vs=[]
    for v in ch.b.data.vertices:
        c=v.co
        if c.z>e.z+.052+.0*abs(c.x) or (c.y>e.y+.085 and c.z>e.z-.05):
            if c.z>e.z+(.02 if R>.12 else -.05) and any(q.group==g and q.weight>.5 for q in v.groups): vs.append((c[:],v.normal[:]))
    ids={i for i,v in enumerate(ch.b.data.vertices) if False}
    P=np.array([v[0] for v in vs]); N=np.array([v[1] for v in vs]); k=rng.integers(0,len(P),n); fr=(P[k][:,1]<e.y+.05)&(np.abs(P[k][:,0])<.028); k=np.where(fr&(rng.random(n)<part),rng.integers(0,len(P),n),k); p=P[k]+rng.normal(0,.004,(n,3)); nn=N[k]
    cu=bpy.data.curves.new('Haar','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.00075; cu.bevel_resolution=0; cu.resolution_u=2; m=flat('HaarEs',(.006,.0055,.006),.38,spec=.5); cu.materials.append(m); L=rng.uniform(*ln,n); ph=rng.uniform(0,6.28,n); wv=rng.normal(0,.012,(n,2)); sps=[]
    K=9; sd=np.zeros((n,3)); ax=np.sign(p[:,0]+1e-6); front=p[:,1]<e.y+.07
    for i in range(n):
        s=cu.splines.new('NURBS'); s.points.add(K-1); s.order_u=4; s.use_endpoint_u=True; sps.append(s)
        for j in range(K): s.points[j].radius=1-.75*j/(K-1)
    o=link(bpy.data.objects.new('Haar',cu)); hc=np.array(e[:])*np.array([0,1,1])+np.array([0,.095,.03])
    def f(t,sway=.012):
        bpy.context.view_layer.update(); hd=ch.r.pose.bones['head']; H=ch.r.matrix_world@hd.matrix@hd.bone.matrix_local.inverted(); M=np.array(H); w=p@M[:3,:3].T+M[:3,3]; nw=nn@M[:3,:3].T; c=M[:3,:3]@hc+M[:3,3]; sd[:]=np.where(front,ax,0)[:,None]*M[:3,0]*.9
        for i in range(n):
            q=w[i].copy(); out=nw[i]; pts=[]; st=L[i]/(K-1); d=out*.8+np.array([0,0,-.35])+sd[i]
            for j in range(K):
                pts+=[*q,1]; d=d*.38+np.array([wv[i,0],wv[i,1],-1.])*.62; dn=d/np.linalg.norm(d); q=q+dn*st; a=j/(K-1); q[0]+=sway*a*a*math.sin(t*1.7+ph[i]*.25); q[1]+=sway*.6*a*a*math.sin(t*1.3+ph[i]*.2+1)
                v=q-c; r=np.linalg.norm(v)
                if r<R: q=c+v/r*R
            sps[i].points.foreach_set('co',pts)
        cu.update_tag()
    return f
GRIN=dict(mouthSmile=1.,jawOpen=.34,mouthStretch=.7,mouthUpperUp=.55,mouthLowerDown=.5,cheekSquint=.6,eyeWide=1.,browInnerUp=.2)
SCREAM=dict(jawOpen=1.,mouthStretch=.9,mouthLowerDown=.8,eyeWide=1.,browDown=.7,noseSneer=.8,mouthUpperUp=.5)

# =================================================================== EINSTELLUNGEN
SHEET=(.30,.33,.38); DUV=(.10,.13,.18)
def bett(**k):
    ch=inbed('ben','Ben',lambda:modern(**k),SHEET,DUV); return ch
def sleep(ch,t=0): ch.pose(); ch.rot('head',(0,1,0),6); ch.rot('spine02',(1,0,0),.5*br(t,.22)); ch.eyes(ch.wp('head')+V((0,-.3,1))); ch.face(eyeBlink=1,jawOpen=.05+.015*br(t,.22),browInnerUp=.05)
def hand(ch,ph,pos,to,side='R',pole=(-1,-.2,-.6),t=0,**k): halte_handy(ch,ph,pos,to,side,pole,t,**k)
def flash(pos,to,e=5): return area(V(pos)+V((.04,0,.03)),to,e,(.92,1,.96),.03)
def photo(name,cam,to,lens,eyesopen=False,es=False):
    @shot(name,1)
    def f_(D):
        ch=bett(moon=.7); c=camera(lens,None); L=flash(cam,to,6 if es else 9)
        def f(t):
            sleep(ch)
            if eyesopen: ch.pose(); ch.eyes(cam); ch.face(eyeWide=1,browInnerUp=.9,jawOpen=.22,mouthStretch=.35)
            look(c,cam,to,lens,roll=es and 6 or -4,t=1,shake=0); S().render.resolution_x,S().render.resolution_y=810,1080
        return f
photo('pf1',(.55,.75,1.62),(-.70,2.75,.55),30)
photo('pf2',(-.35,1.95,1.45),(-.74,2.95,.62),34)
photo('pf3',(-.70,2.62,2.02),(-.75,2.86,.55),34,es=True)
photo('pf4',(-.70,2.92,1.42),(-.75,3.02,.62),36,True,True)
# a: er steht im Dunkeln und starrt aufs Handy
def ben_steht(loc,rz):
    open_char('ben'); modern(cab=False); ch=Char('Ben'); ch.r.location=loc; ch.r.rotation_euler=(0,0,math.radians(rz)); return ch
@shot('a',10)
def a2(D):
    ch=ben_steht((.45,1.55,0),20); ph=phone('foto1',1.5); c=camera(50,2.0); g=area((.5,1.2,1.35),(.45,1.5,1.7),1.5,(.75,.86,1),.10); area((-.5,2.6,2.1),(.45,1.55,1.6),1.3,(.42,.60,1),.3)
    def f(t):
        k=smooth(0,D,t); ch.reset(); ch.arm('L',(.16,.02,-1),(.05,-.12,-1)); ch.curl('L',25); ch.rot('neck02',(1,0,0),12); ch.rot('head',(1,0,0),14+1.0*br(t,.2)); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2
        p=e+V((.10,-.30,-.24)); hand(ch,ph,p,e,t=t,pole=(-1,.3,-1)); g.location=p+V((0,-.012,.0))+(e-p).normalized()*.03; g.rotation_euler=(e-p).to_track_quat('-Z','Y').to_euler()
        bl=lid(t,[.42*D]); ch.eyes(p+V((0,0,.03+.02*math.sin(t*2)))); w=smooth(.45*D,.62*D,t); ch.face(browDown=.45*(1-w),browInnerUp=.75*w,eyeWide=.65*w*(1-bl),eyeBlink=max(bl,.10*(1-w)),jawOpen=.03+.11*w,mouthFrown=.25)
        look(c,e+V((-.34+.10*k,-.98+.20*k,-.02)),e+V((.055,-.05,-.10)),lerp(43,48,k),focus=e,t=t,shake=.007)
    return f
# b/e: Handy im Bild, Foto wird gezeigt
def handfoto(name,img0,img1=None,pop=.0,off=(0,0),on=None,near=0):
    @shot(name,8)
    def g_(D):
        ch=ben_steht((.45,1.55,0),20); ph=phone(img0,1.15); [swap(ph,q) for q in (img1,img0) if q]; c=camera(60,2.8); area((-.4,2.6,2.1),(.5,1.2,1.4),1.2,(.42,.60,1),.3); area((1.15,.75,1.75),(.42,1.22,1.36),1.5,(1,.72,.45),.08)
        def f(t):
            if on is not None: ph['em'].inputs[1].default_value=1.15*smooth(on*D,on*D+.06,t)
            k=smooth(0,D,t); ch.reset(); ch.arm('L',(.16,.02,-1),(.05,-.12,-1)); ch.rot('neck02',(1,0,0),12); ch.rot('head',(1,0,0),14); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; p=e+V((.10,-.30,-.24)); hand(ch,ph,p,e,t=t,pole=(-1,.3,-1)); ch.eyes(p); ch.face(browInnerUp=.6)
            if img1: swap(ph,img1 if t>pop*D else img0)
            M=ph['root'].matrix_world.to_3x3(); look(c,p+M@V((.03-.02*k,-.335+(.05+near*.8)*k,.03)),p+M@V((0,0,.004+.12*near*k)),43,roll=-3+2*k+off[0],t=t,shake=.004)
        return f
handfoto('b','foto1'); handfoto('e','foto1','foto2',.30); handfoto('i','foto3',off=(6,0),near=.06); handfoto('n','neu','foto4',.33,off=(-5,0),on=.03,near=.10)
# c: Zimmer, er schlaeft allein
@shot('c',6)
def c2(D):
    ch=bett(cab=False); c=camera(27,None)
    def f(t): k=t/D; sleep(ch,t); look(c,(1.55-.22*k,.42+.18*k,1.75-.08*k),(-.55,2.75,.62),26,t=t,shake=.008)
    return f
# d: Tuer abschliessen
@shot('d',12)
def d2(D):
    ch=ben_steht((.86,.62,0),0); c=camera(50,2.4); me=flat('Schluessel',(.60,.58,.52),.25,metal=1); K=link(bpy.data.objects.new('key',None)); LX=DX+.43-.86+.065
    for p in (box((0,.028,0),(.003,.046,.008),me),box((0,.066,0),(.0045,.030,.026),me,bevel=.008),box((.0,.016,-.006),(.003,.018,.007),me,bevel=.001)): p.parent=K
    cyl_=lambda y,r,h: (bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(LX,y,.985),rotation=(math.pi/2,0,0),vertices=32),bpy.context.object.data.materials.append(me)); cyl_(.014,.0135,.012)
    K.location=(LX,.012,.985); licht_tuer(LX)
    def f(t):
        a=math.radians(88*(smooth(.14*D,.34*D,t)-smooth(.52*D,.72*D,t))-14); pull=smooth(.82*D,1.0*D,t); K.rotation_euler=(0,-a,0); K.location.y=.012+.030*pull
        ch.reset(); ch.rot('spine03',(1,0,0),10); ch.arm('L',(.16,.02,-1),(.05,-.12,-1)); ch.rot('neck02',(1,0,0),14); ch.rot('head',(1,0,0),12); ch.fehl=schluessel(ch,'R',(LX,.080+.030*pull,.985),(0,-1,0),a)
        k=t/D; look(c,(LX+.36-.03*k,.36,1.17),(LX-.01,.085,.985),lerp(44,50,k),focus=(LX,.08,.985),t=t,shake=.004)
    return f
def licht_tuer(LX): area((LX+.62,.20,1.36),(LX+.02,.07,.98),1.5,(1,.66,.36),.06); area((-.9,1.2,1.7),(.6,.1,1.0),1.0,(.42,.60,1),.25)
# f: Schrank vor die Tuer schieben
@shot('f',16)
def f2(D):
    open_char('ben'); modern(cab=False,stuhl=False); ch=Char('Ben'); cb=cabinet((0,.32,0)); c=camera(30,3.5); ch.r.rotation_euler=(0,0,math.radians(90)); area((-1.5,1.7,1.9),(.2,.35,1.1),2.6,(1,.62,.32),.10); area((1.7,1.6,2.1),(.2,.4,1.2),1.2,(.42,.60,1),.25)
    def f(t):
        T=.62; u=t/T; n=math.floor(u); fr=u-n; go=lambda q:(math.floor(q)+smooth(.12,.85,q-math.floor(q)))*.30; x=-.42+go(u); x=min(x,DX); cb.location.x=x; cb.rotation_euler[2]=math.pi+.012*math.sin(t*9)*math.sin(math.pi*min(1,fr))
        bx=x-HW-.56; ch.r.location=(bx,.40,-.07); ch.reset(); ch.rot('spine05',(0,1,0),0)
        ph=u*math.pi; L=ch.r
        for sd,s in (('L',1),('R',-1)):
            sw=math.sin(ph)*s; ch.rot(f'upperleg01.{sd}',(1,0,0),24*sw-6); ch.rot(f'lowerleg01.{sd}',(1,0,0),14+16*max(0,-sw))
        ch.rot('spine04',(1,0,0),14); ch.rot('spine02',(1,0,0),12+3*math.sin(2*ph)); ch.rot('neck02',(1,0,0),-8); ch.rot('head',(1,0,0),-6)
        for sd,dy in (('R',-.15),('L',.15)): druecke(ch,sd,(x-HW,.40+dy,1.20+(.03 if dy>0 else 0)),(1,0,0),(0,-dy*1.2,1),(-.3,dy*4,-1))
        ch.eyes((x+1,.35,1.2)); ch.face(browDown=.7,eyeSquint=.5,mouthPress=.7,noseSneer=.3,jawOpen=.08); k=t/D; look(c,(-.55+.30*k,2.55-.15*k,1.42),(x-.60,.40,1.02),29,t=t,shake=.012)
    return f
# g: 03:12, Handy leuchtet auf
def clock(loc,rot=0):
    r=link(bpy.data.objects.new('uhr',None)); b=box((0,0,.045),(.16,.07,.09),flat('uhrg',(.02,.02,.022),.4),bevel=.01); m,_=screen('uhr',2.2); q=quad([(-.07,-.0356,.015),(.07,-.0356,.015),(.07,-.0356,.075),(-.07,-.0356,.075)],m); 
    for l in q.data.loops: v=q.data.vertices[l.vertex_index].co; q.data.uv_layers[0].data[l.index].uv=((v.x+.07)/.14,(v.z-.015)/.06)
    b.parent=q.parent=r; r.location=loc; r.rotation_euler=(0,0,rot); return r
@shot('g',6)
def g2(D):
    ch=bett(); NZ=TOPZ; clock((.00,3.27,NZ),.10); ph=phone('sperr',0); ph['root'].location=(.13,3.12,NZ+.006); ph['root'].rotation_euler=(math.radians(-90),0,math.radians(14)); g=area((.13,3.12,NZ+.03),(.13,3.12,2),0,(.7,.85,1),.09); c=camera(50,2.2)
    def f(t):
        on=smooth(.52*D,.55*D,t); ph['em'].inputs[1].default_value=2.0*on+.0; g.data.energy=1.6*on; k=t/D; w=smooth(.80*D,.86*D,t); sleep(ch,t); 
        if w>0: ch.eyes((.13,3.1,.6)); ch.face(eyeBlink=1-w,eyeWide=.3*w,jawOpen=.05)
        look(c,(.50-.05*k,2.52+.05*k,NZ+.40),(-.05,3.25,NZ+.03),40,focus=(.05,3.2,NZ+.03),t=t,shake=.004)
    return f
# h/i: im Bett, Handy vor dem Gesicht
def liegt(ch,ph,t,k=0,px=(-.70,2.80,1.13),dz=(0,0,0)):
    ch.pose(); ch.rot('neck02',(1,0,0),4); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; hand(ch,ph,px,e+V(dz),t=t,pole=(-1,-.5,-.8)); return e
@shot('h',10)
def h_(D):
    ch=bett(); ph=phone('foto2',1.3); c=camera(50,2.2); g=area((0,0,0),(0,0,1),1.3,(.75,.87,1),.1)
    def f(t):
        e=liegt(ch,ph,t); p=ph['root'].location.copy() if False else ph['root'].matrix_world.translation; g.location=p+(e-p).normalized()*.03; g.rotation_euler=(e-p).to_track_quat('-Z','Y').to_euler(); bl=lid(t,[.22*D]); w=smooth(.35*D,.5*D,t); g.data.energy=1.3*(1+.5*smooth(.30*D,.33*D,t))
        ch.eyes(p); ch.face(eyeBlink=max(bl,.25*(1-w)),eyeWide=.8*w,browInnerUp=.8*w,browDown=.3*(1-w),jawOpen=.05+.12*w); k=smooth(0,D,t); look(c,(.12-.12*k,2.55+.05*k,1.06),e+V((.02,-.03,.03)),lerp(44,50,k),focus=e,t=t,shake=.005)
    return f
@shot('i_alt',12)
def i2(D):
    ch=bett(); ph=phone('foto3',1.15); c=camera(50,2.6)
    def f(t):
        e=liegt(ch,ph,t); ch.eyes(ph['root'].matrix_world.translation); ch.face(eyeWide=.6); p=ph['root'].matrix_world.translation; M=ph['root'].matrix_world.to_3x3(); k=smooth(0,D,t); look(c,p+M@V((.02,-.36+.12*k,.02)),p+M@V((0,0,.0)),50,roll=2-3*k,t=t,shake=.004)
    return f
# j: die Tuer, der Schrank davor
@shot('j',6)
def j2(D):
    open_char(None); modern(); c=camera(32,None); taschen((-.60,2.6,1.0),(.92,.25,1.05))
    def f(t): k=smooth(-.1*D,1.1*D,t); look(c,(-.45+.35*k,2.75-.75*k,1.12),(.85,.2,1.10),lerp(30,36,k),t=t,shake=.008)
    return f
# k: ihm daemmert es
def angst(ch,t,D,w=1): ch.r.location.x+=0; return .5*math.sin(t*31)*noise.noise(V((t*4,2,0)))
@shot('k',10)
def k2(D):
    ch=bett(); ph=phone('foto3',1.0); c=camera(70,2.0); g=area((-.70,2.8,1.1),(-.75,3.1,.7),1.2,(.75,.87,1),.1)
    def f(t):
        e=liegt(ch,ph,t,px=(-.62,2.72,.98)); ch.rot('head',(0,1,0),angst(ch,t,D)); bl=lid(t,[.30*D]); ch.eyes(V((0,0,0))+V(sacc(t,[(0,.6,.6,1.2),(.42*D,-.2,1.2,1.4),(.66*D,-.70,2.3,1.6)]))); w=smooth(.2*D,.7*D,t); ch.face(eyeBlink=bl,eyeWide=(.4+.6*w)*(1-bl),browInnerUp=.5+.5*w,jawOpen=.06+.16*w,mouthStretch=.4*w); k=t/D; look(c,(-.10-.10*k,2.62+.05*k,1.10-.03*k),e+V((0,0,-.01)),lerp(56,66,k),focus=e,t=t,shake=.005)
    return f
# Gestalt an der Decke, Kopf ueber Bens Kopf, Gesicht nach unten
def decke(ch,t,z=0.,y=3.02,grin=None,to=None,turn=0,breathe=1,arm=((.95,-.30,.12),(.30,.55,.75),(.1,.8,.6))):
    ch.r.rotation_euler=(math.pi/2,0,math.pi); ch.r.location=(-.75,0,2.24-z); ch.reset()
    for sd,s in (('L',1),('R',-1)):
        ch.rot(f'upperleg01.{sd}',(0,1,0),-38*s); ch.rot(f'upperleg01.{sd}',(1,0,0),-22); ch.rot(f'lowerleg01.{sd}',(1,0,0),70)
        ch.arm(sd,*[(q[0]*s,q[1],q[2]) for q in arm]); ch.curl(sd,18+4*math.sin(t*2+s),8)
    ch.rot('neck02',(1,0,0),-5); ch.rot('head',(1,0,0),8); ch.rot('head',(0,0,1),turn+2*br(t,.15)*breathe); h=ch.wp('head'); ch.r.location.y+=y-h.y; bpy.context.view_layer.update()
    ch.eyes(to or (-.75,3.05,.6)); ch.face(**(grin or {}))
def hide_long(ch):
    for o in ch.parts:
        if 'hair' in o.name: o.hide_render=True
@shot('l',10)
def l2(D):
    ch=bett(); es=add_es(); hide_long(es); sf=strands(es,1700,(.5,1.0)); ph=phone('foto3',1.3); c=camera(24,None); area((1.3,3.2,1.5),(-.7,2.2,2.3),.40,(.42,.60,1),.4)
    def f(t):
        e=liegt(ch,ph,t,px=(-.94,2.66,1.10),dz=(.62,-.22,.16)); ch.eyes(ph['root'].matrix_world.translation); ch.face(eyeWide=.7,browInnerUp=.8); decke(es,t,.02,grin=dict(eyeWide=.6),arm=((.62,-.16,.72),(.42,.42,.80),(.1,.75,.65))); sf(t); k=smooth(0,D,t); look(c,(1.62,.75-.05*k,1.10+.10*k),lerp((-.72,2.85,.80),(-.72,2.75,1.55),k),lerp(27,24,k),t=t,shake=.007)
    return f
@shot('m',10)
def m2(D):
    ch=bett(); es=add_es(); hide_long(es); sf=strands(es,1500,(.55,1.05),part=.2); c=camera(60,2.4); g=area((-.45,2.6,1.0),(-.75,3.1,.7),.45,(.70,.84,1),.06)
    def f(t):
        ch.pose(); ch.rot('head',(0,1,0),angst(ch,t,D)); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; low=smooth(.0,.9*D,t); decke(es,t,.10+.34*low,y=3.00,grin=dict(eyeWide=.6)); sf(t,.02); bl=lid(t,[.55*D]); ch.eyes(sacc(t,[(0,-.2,1.2,1.0),(.30*D,.3,1.8,.9),(.62*D,-.5,1.4,1.1)])); ch.face(eyeBlink=bl,eyeWide=1-bl,browInnerUp=1,jawOpen=.10+.03*math.sin(t*9),mouthStretch=.55,mouthFrown=.4); k=t/D; look(c,(.34,2.42,1.00),e+V((.0,-.02,.11)),lerp(40,44,k),focus=e,t=t,shake=.004)
    return f
@shot('n_alt',12)
def n2(D):
    ch=bett(); ph=phone('foto3',0); es=add_es(); hide_long(es); sf=strands(es,900,(.5,.95)); c=camera(50,2.6)
    def f(t):
        e=liegt(ch,ph,t); p=ph['root'].matrix_world.translation; on=smooth(.10*D,.13*D,t); swap(ph,'foto4' if t>.45*D else 'neu'); ph['em'].inputs[1].default_value=1.2*on; ch.eyes(p); ch.face(eyeWide=1,browInnerUp=1); decke(es,t,.0); sf(t); M=ph['root'].matrix_world.to_3x3(); k=smooth(.3*D,D,t); look(c,p+M@V((.02,-.40+.19*k,.02)),p+M@V((0,0,.02*k)),50,roll=2-4*k,t=t,shake=.004)
    return f
# o: Blick nach oben
def taschen(p,to,e=26,spot=34):
    """Handylicht als gerichteter Kegel."""
    l=bpy.data.lights.new('Handylicht','SPOT'); l.energy=e; l.color=(.78,.88,1); l.spot_size=math.radians(spot); l.spot_blend=.9; l.shadow_soft_size=.012; o=link(bpy.data.objects.new('Handylicht',l)); o.location=p; o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler(); return o
BLITZ=.80
@shot('o',24)
def o2(D):
    """Blick nach oben: erst nur haengendes Haar im Dunkeln, dann nichts. Der Handyblitz zeigt sie fuer einen Wimpernschlag, ganz nah."""
    open_char(None); modern(); es=add_es(); hide_long(es); sf=strands(es,4200,(.40,.85),R=.150); c=camera(30,2.8)
    r=area((.95,2.55,1.98),(-1.0,3.0,2.42),.9,(.42,.60,1),.12); g=area((-1.65,2.2,1.5),(-.7,3.0,2.3),.10,(.42,.60,1),.2); F=area((-.80,2.93,.93),(-.735,3.03,2),0,(.95,1,.97),.03); au=[]
    for m in bpy.data.materials:
        if m.name.startswith('Auge') and m.node_tree: b_=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; m.node_tree.links.new(b_.inputs['Base Color'].links[0].from_socket,b_.inputs['Emission Color']); au.append(b_)
    def f(t):
        up=smooth(.0,.34*D,t); q=(t-BLITZ*D); nah=q>-.045; tw=smooth(.34*D,.56*D,t); aus=1-smooth(.64*D,.70*D,t); fl=1-.35*max(0,noise.noise(V((t*9,3,0)))); T=t if not nah else BLITZ*D
        G=dict(eyeWide=.6) if not nah else dict(GRIN,eyeWide=1.,mouthSmile=1.,jawOpen=.42); ge=smooth(.42*D,.50*D,t)*(1-smooth(.60*D,.62*D,t))
        decke(es,T,(.93 if nah else .12+.12*tw),y=3.05,grin=G,to=(-.73,3.0,.86),turn=(6 if nah else lerp(-55,0,tw)),breathe=0 if nah else 1); sf(T)
        r.data.energy=(1.5*smooth(.0,.25*D,t)*fl*aus) if not nah else 0; g.data.energy=.10*aus*(not nah); F.data.energy=.72*math.exp(-max(0,q-.05)/.09) if q>=0 else 0
        for x in au: x.inputs['Emission Strength'].default_value=.10*ge if not nah else 0
        n=lambda i:noise.noise(V((t*(.8 if not nah else 5),i*7.7,0))); sh=.010 if not nah else .010
        c.location=(-.73+sh*n(1),3.02+sh*n(2),.82+sh*n(3)); e=(es.wp('eye.L')+es.wp('eye.R'))/2
        if nah: look(c,(-.72,2.975,.82),e+V((.006,-.045,0)),40,focus=e,roll=180+9,t=t,shake=.006); return
        c.rotation_euler=(math.radians(90+lerp(22,90,up)+1.2*n(4)),math.radians(2*n(5)),math.pi+math.radians(1.5*n(6))); c.data.lens=lerp(26,33,smooth(.30*D,.62*D,t)); c.data.dof.focus_distance=max(.15,es.wp('head').z-.82-.08)
    return f
DRZ=.80; HW=.565; TOPZ=.592
if __name__=='__main__': main()
