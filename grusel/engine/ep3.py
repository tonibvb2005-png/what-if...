from ep2 import *
SH.clear()
def cyl(loc,r,h,mat,rot=(0,0,0),v=28,par=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v); o=bpy.context.object; o.data.materials.append(mat); m=o.modifiers.new('b','BEVEL'); m.width=min(r,h)*.12; m.segments=2; m.limit_method='ANGLE'; o.data.shade_smooth(); o.parent=par; return o
def flasche(x,y,z,col,h=.24,r=.036,cap=(.6,.1,.08)):
    m=flat('fl',col,.18,spec=.5); cyl((x,y,z+h*.36),r,h*.72,m); cyl((x,y,z+h*.80),r*.42,h*.22,m); cyl((x,y,z+h*.94),r*.48,h*.09,flat('kappe',cap,.4))
def dose(x,y,z,col,r=.05,h=.06): cyl((x,y,z+h/2),r,h,flat('do',col,.45)); cyl((x,y,z+h+.004),r*1.04,.012,flat('de',(.6,.62,.64),.4))
def schale(x,y,z,col=(.55,.58,.60),s=1.): prop('wooden_bowl_02',(x,y,z),20,.7*s,tint=col,sat=.2)
def pack(x,y,z,s,col,rz=0): box((x,y,z+s[2]/2),s,flat('pk',col,.6),rot=(0,0,rz),bevel=.006)
# =================================================================== KUECHE
KX0,KX1,KY1,KH=-1.55,1.6,3.0,2.36; FX,FYK=-1.02,2.66
def kueche(day=0.,moon=1.,offen=1.9,licht=1.,leer=True,innen=False):
    wl=pbr('beige_wall_001',2.2,(.62,.62,.58),.5,.3); fl=pbr('laminate_floor_02',1.4,(.42,.36,.30),.7,.5); wh=flat('Front',(.44,.44,.41),.5); dk=flat('Platte',(.10,.10,.105),.35,spec=.5); me=flat('Stahl',(.5,.5,.5),.3,metal=1); q=quad
    q([(KX0,0,0),(KX1,0,0),(KX1,KY1,0),(KX0,KY1,0)],fl); q([(KX0,0,KH),(KX1,0,KH),(KX1,KY1,KH),(KX0,KY1,KH)],wl); q([(KX0,0,0),(KX0,KY1,0),(KX0,KY1,KH),(KX0,0,KH)],wl); q([(KX1,KY1,0),(KX1,0,0),(KX1,0,KH),(KX1,KY1,KH)],wl); q([(KX0,KY1,0),(KX1,KY1,0),(KX1,KY1,KH),(KX0,KY1,KH)],wl); q([(KX1,0,0),(KX0,0,0),(KX0,0,KH),(KX1,0,KH)],wl)
    # Kuehlschrank
    fw,fd,fh=.62,.60,1.70; g=flat('Kuehl',(.50,.51,.50),.35,spec=.5); inn=flat('Innen',(.72,.74,.75),.5); x,y=FX,FYK
    for a,s in (((x-fw/2+.02,y,fh/2),(.04,fd,fh)),((x+fw/2-.02,y,fh/2),(.04,fd,fh)),((x,y,fh-.02),(fw,fd,.04)),((x,y,.05),(fw,fd,.10)),((x,y+fd/2-.02,fh/2),(fw,.04,fh)),((x,y,1.22 if not innen else 9),(fw-.05,fd,.05))): box(a,s,g,bevel=.008)
    for s in (-1,1): box((x+s*(fw/2-.043),y,.65),(.006,fd-.05,1.08),inn,bevel=0)
    box((x,y+fd/2-.045,.65),(fw-.09,.006,1.08),inn,bevel=0); box((x,y+fd/2-.045,1.46),(fw-.09,.006,.40),inn,bevel=0); box((x,y-.02,1.25 if not innen else 9),(fw-.09,fd-.08,.008),inn,bevel=0)
    gl=flat('Glasboden',(.62,.68,.70),.2,spec=.5); Z=(.36,.64,.92)
    for z in Z: box((x,y+.02,z),(fw-.09,fd-.12,.010),gl,bevel=.002)
    flasche(x-.18,y+.12,.365,(.10,.16,.06)); flasche(x-.09,y+.15,.365,(.35,.22,.05)); pack(x+.14,y+.10,.365,(.16,.12,.10),(.45,.12,.08),.2)
    dose(x-.16,y+.05,.645,(.12,.26,.35)); pack(x+.02,y+.14,.645,(.08,.08,.19),(.62,.62,.58)); 
    if not leer: schale(x+.15,y+.05,.645); pack(x-.05,y+.05,.925,(.20,.14,.05),(.5,.4,.2)); dose(x+.17,y+.10,.925,(.5,.3,.1))
    else: dose(x+.19,y+.14,.925,(.5,.3,.1),.035,.05)
    piv=link(bpy.data.objects.new('kt',None)); piv.location=(x+fw/2,y-fd/2,0); T=[box((-fw/2,-.03,.61),(fw,.06,1.12),g,bevel=.012),box((-fw/2,-.03,1.46),(fw,.06,.50),g,bevel=.012),box((-fw+.05,-.075,.92),(.02,.03,.36),me),box((-fw+.05,-.075,1.36),(.02,.03,.22),me)]
    for z in (.30,.62,.90): T.append(box((-fw/2,.045,z),(fw-.12,.09,.05),inn,bevel=.004))
    for t in T: t.parent=piv
    piv.rotation_euler=(0,0,offen); L=area((x,y-.10,1.17),(x,y-.30,.3),7*licht,(.86,.95,1),.35); L2=area((x,y+.10,1.18),(x,y,.0),5*licht,(.86,.95,1),.3)
    # Zeile
    for i,cx in enumerate((-.35,.25,.85)):
        if i!=1: box((cx,2.70,.44),(.58,.58,.80),wh); [box((cx+s*.14,2.402,.44),(.27,.02,.74),wh,bevel=.004) for s in (-1,1)]; [box((cx+s*.03,2.385,.72),(.012,.02,.10),me,bevel=.003) for s in (-1,1)]
    prop('electric_stove',(.25,2.68,0),0,1.0,gain=.8); [box((cx,2.69,.875),(.61,.62,.04),dk) for cx in (-.35,.86)]; box((.86,2.68,.892),(.40,.36,.012),me); cyl((.86,2.88,1.02),.012,.26,me); cyl((.86,2.80,1.145),.011,.17,me,rot=(math.pi/2,0,0))
    prop('brass_pot_01',(.13,2.60,.855),20,.62,tint=(.5,.5,.5),sat=0); prop('vintage_microwave',(-.36,2.74,.895),0,.42,gain=.6)
    for cx in (-.35,.25): box((cx,2.82,1.86),(.58,.34,.62),wh); [box((cx+s*.14,2.642,1.86),(.27,.02,.58),wh,bevel=.004) for s in (-1,1)]
    window(1.12,KY1,1.62,.62,.72,wh,out=tuple(np.array((.03,.05,.10))*(1-day)+np.array((.9,1.0,1.1))*day))
    prop('round_wooden_table_01',(.85,1.15,0),0,.55,gain=.55,sat=.5); prop('dining_chair_02',(1.18,.62,0),20,.95,gain=.5); prop('tea_set_01',(.85,1.18,.55),20,.8,sat=.4,gain=.7); prop('wall_clock',(KX1-.03,1.7,1.85),-90,1,gain=.7); box((-.35,1.62,.008),(1.1,.5,.012),flat('Matte',(.16,.10,.09),1))
    world((.0016,.0024,.0046),1); area((1.12,KY1-.16,1.6),(-.4,.9,.4),2.4*moon+70*day,(.42,.60,1) if not day else (.85,.93,1),.6); area((0,.4,2.25),(0,2,.5),.22*moon+4*day,(.42,.56,.95),1.5)
    if not day: mond(1.12,KY1,1.62,.62,.72,(-.35,1.35,.35),150*moon)
    return piv,L,L2
def person(blend,body,loc,rz,link_=False):
    if link_:
        with bpy.data.libraries.load(f'{W}/blend/{blend}.blend') as (a,b): b.objects=a.objects
        [link(o) for o in b.objects if o]; bpy.context.view_layer.update()
    ch=Char(body); ch.r.location=loc; ch.r.rotation_euler=(0,0,math.radians(rz)); return ch
_oc=open_char
def open_char(n,*a,**k):
    """Haare des Mannes ohne Streiflicht-Glanz, sonst wirken sie im Gegenlicht wie eine graue Haube."""
    r=_oc(n,*a,**k)
    if n=='mann':
        for o in bpy.data.objects:
            if o.type=='MESH' and 'hair' in o.name.lower():
                for m in o.data.materials:
                    for b in [x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']:
                        for q,v in (('Specular IOR Level',0),('Sheen Weight',0),('Coat Weight',0),('Transmission Weight',0)):
                            [m.node_tree.links.remove(l) for l in list(b.inputs[q].links)]; b.inputs[q].default_value=v
                        L=b.inputs['Base Color'].links
                        if L: h=m.node_tree.nodes.new('ShaderNodeMix'); h.data_type='RGBA'; h.blend_type='MULTIPLY'; h.inputs[0].default_value=1; h.inputs[7].default_value=(.85,.82,.80,1); m.node_tree.links.new(L[0].from_socket,h.inputs[6]); m.node_tree.links.new(h.outputs[2],b.inputs['Base Color'])
                        print('HAAR',o.name,[ (l.to_socket.name) for l in m.node_tree.links if l.to_node==b],flush=True)
    if n=='frau' or any(o.name.startswith('Fr_') for o in bpy.data.objects): kleid()
    return r
def kleid():
    """Frau: weite dunkle Strickjacke und Hose statt enger, hautfarbener Kleidung."""
    for o in bpy.data.objects:
        if o.type!='MESH' or not (o.name.startswith('Fr_') and 'suit' in o.name) or o.get('weit'): continue
        o['weit']=1; me=o.data; N=np.array([v.normal[:] for v in me.vertices]); C=np.array([v.co[:] for v in me.vertices]); z=(C[:,2]-C[:,2].min())/np.ptp(C[:,2]); d=.014+.022*np.exp(-((z-.58)/.10)**2)*(np.abs(C[:,0])<.24)
        off=N*d[:,None]; off[:,2]*=.3
        if me.shape_keys:
            for kb in me.shape_keys.key_blocks:
                for i,q in enumerate(kb.data): q.co=q.co+V(off[i])
        for i,v in enumerate(me.vertices): v.co=v.co+V(off[i])
        me.update()
        for m in me.materials:
            for b in [x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']:
                L=b.inputs['Base Color'].links; h=m.node_tree.nodes.new('ShaderNodeMix'); h.data_type='RGBA'; h.blend_type='MULTIPLY'; h.inputs[0].default_value=1; h.inputs[7].default_value=(.16,.24,.42,1)
                if L: m.node_tree.links.new(L[0].from_socket,h.inputs[6])
                else: h.inputs[6].default_value=b.inputs['Base Color'].default_value
                m.node_tree.links.new(h.outputs[2],b.inputs['Base Color']); b.inputs['Sheen Weight'].default_value=0
        print('KLEID',o.name,len(me.vertices),flush=True)
@shot('a',10)
def a3(D):
    open_char('mann'); piv,L,L2=kueche(licht=.35,innen=True); L.location.z=L2.location.z=1.62; dose(FX-.15,2.56,.925,(.12,.26,.35)); schale(FX+.14,2.60,.925,s=.75); ch=Char('Mann'); ch.r.location=(FX+.03,1.86,0); ch.r.rotation_euler=(0,0,math.pi); c=camera(28,3.2); area((FX-.24,2.22,1.02),(FX,1.80,1.46),.80,(.80,.92,1),.06)
    def f(t):
        k=smooth(0,D,t); ch.reset(); ch.arm('L',(.16,.02,-1),(.05,-.12,-1)); ch.arm('R',(-.18,.02,-1),(-.05,-.15,-1)); ch.curl('L',30); ch.curl('R',30); lk=smooth(.30*D,.42*D,t)-smooth(.62*D,.74*D,t)*1.6
        ch.rot('spine02',(1,0,0),9); ch.rot('neck02',(1,0,0),7); ch.rot('head',(1,0,0),15-3*k); ch.rot('head',(0,0,1),7*lk); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; bl=lid(t,[.24*D,.66*D]); ch.eyes(sacc(t,[(0,FX+.1,FYK,.92),(.30*D,FX-.2,FYK,.70),(.55*D,FX+.15,FYK,.95),(.74*D,FX+.9,FYK-.4,1.35)]))
        w=smooth(.52*D,.72*D,t); ch.face(eyeBlink=bl,browDown=.55*(1-w),browInnerUp=.7*w,eyeWide=.45*w*(1-bl),mouthFrown=.4,jawOpen=.03+.06*w); look(c,(FX+.06-.04*k,2.84-.05*k,1.08+.02*k),e+V((0,0,-.15)),lerp(29,33,k),focus=e,t=t,shake=.005)
    return f
@shot('b',6)
def b3(D):
    open_char(None); piv,L,L2=kueche(); c=camera(24,None)
    def f(t): k=t/D; look(c,(1.15-.25*k,.25+.15*k,1.45),(-.55,2.6,1.02),23,t=t,shake=.008); L.data.energy=7*flick(t*1.5,.05)
    return f
# =================================================================== ZIMMER MIT WANDSCHRANK (Vorderwand y=0)
CX0,CX1,CH,SZ=-1.62,.20,2.06,1.36
MONDZ=(-.62,.75,.45)
def zimmer(auf=0.,moon=1.,bett_=True,schlitz=0.,brett=True):
    wl=pbr('beige_wall_001',2.2,(.52,.52,.47),.5,.3); fl=pbr('tatami_mat',1.5,(.60,.56,.42),.7,.6); wd=pbr('laminate_floor_02',1.0,(.34,.24,.17),.8,.4); wd2=flat('Holz',(.13,.085,.055),.6); pa=flat('Papier',(.46,.44,.38),.8); q=quad; X0,X1,Y1,H=RX0,RX1,RY1,RH
    q([(X0,0,0),(X1,0,0),(X1,Y1,0),(X0,Y1,0)],fl); q([(X0,0,H),(X1,0,H),(X1,Y1,H),(X0,Y1,H)],wl); q([(X0,0,0),(X0,Y1,0),(X0,Y1,H),(X0,0,H)],wl); q([(X1,Y1,0),(X1,0,0),(X1,0,H),(X1,Y1,H)],wl); q([(X0,Y1,0),(X1,Y1,0),(X1,Y1,H),(X0,Y1,H)],wl)
    q([(X1,0,0),(CX1,0,0),(CX1,0,H),(X1,0,H)],wl); q([(CX0,0,0),(X0,0,0),(X0,0,H),(CX0,0,H)],wl); q([(CX1,0,CH),(CX0,0,CH),(CX0,0,H),(CX1,0,H)],wl)
    # Schrankkasten
    d=.90; inn=pbr('laminate_floor_02',1.3,(.36,.29,.22),.6,.4); q([(CX0,0,0),(CX0,-d,0),(CX0,-d,CH),(CX0,0,CH)],inn); q([(CX1,-d,0),(CX1,0,0),(CX1,0,CH),(CX1,-d,CH)],inn); q([(CX0,-d,0),(CX1,-d,0),(CX1,-d,CH),(CX0,-d,CH)],inn); q([(CX0,-d,CH),(CX1,-d,CH),(CX1,0,CH),(CX0,0,CH)],inn); q([(CX0,-d,.02),(CX1,-d,.02),(CX1,0,.02),(CX0,0,.02)],inn)
    if brett: box(((CX0+CX1)/2,-d/2-.03,SZ-.02),(CX1-CX0,d-.07,.035),wd); box(((CX0+CX1)/2,-.085,SZ-.03),(CX1-CX0,.03,.06),wd2)
    for a,b in (((CX0,.0,0),(CX0,.0,CH+.04)),((CX1,.0,0),(CX1,.0,CH+.04)),((CX0,0,CH+.02),(CX1,0,CH+.02)),((CX0,0,.01),(CX1,0,.01))): beam(a,b,.05,.05,wd2,up=(0,1,0))
    # Schiebetueren
    w=(CX1-CX0)/2+.02; doors=[]
    for i in (0,1):
        p=link(bpy.data.objects.new('schiebe',None)); y=-.018-.030*i; P=[box((0,0,CH/2),(w,.018,CH-.03),pa,bevel=.002)]
        for a,s in (((-w/2+.014,0,CH/2),(.028,.024,CH-.03)),((w/2-.014,0,CH/2),(.028,.024,CH-.03)),((0,0,CH-.03),(w,.024,.03)),((0,0,.035),(w,.024,.04)),((0,.0,.80),(w,.022,.018))): P.append(box(a,s,wd2,bevel=.002))
        gx=(-w/2+.075) if i==0 else (w/2-.075); P.append(cyl((gx,.010,.95),.026,.006,flat('Griff',(.02,.018,.016),.4),rot=(math.pi/2,0,0)))
        for o in P: o.parent=p
        p.location=((CX1-w/2) if i==0 else (CX0+w/2),y,0); doors.append(p)
    # Bett, Fenster, Deko
    dk=flat('Dunkel',(.05,.045,.04),.6); BX=-.75
    if bett_: box((BX,2.36,.24),(.96,2.16,.10),wd); [box((BX+sx*.42,y,.10),(.06,.06,.20),wd2) for sx in (-1,1) for y in (1.35,3.3)]; box((BX,3.47,.52),(1.0,.05,.72),wd)
    wh=wd2; window(1.12,Y1,1.42,.84,1.05,wh,out=(.035,.06,.11)); cu=flat('Vorhang',(.24,.21,.16),.95)
    vs=[]
    for sg in (-1,1):
        us=np.linspace(0,1,60); vv=np.linspace(0,1,24); U,Q=np.meshgrid(us,vv); P=np.stack([1.12+sg*(.14+.44*U*(1+.10*np.sin(Q*2.5))),Y1-.12+.030*np.sin(U*34+sg)*(1+.3*Q),2.18-2.12*Q],-1).reshape(-1,3); i=np.arange(23*60).reshape(23,60)[:,:-1].ravel(); vs.append(mesh('vorhang',P,np.stack([i,i+1,i+61,i+60],1),cu,None,True))
    beam((.40,Y1-.12,2.2),(1.85,Y1-.12,2.2),.022,.022,dk)
    prop('painted_wooden_nightstand',(.10,3.28,0),0,.8,tint=(.5,.42,.35),gain=.6); prop('drawer_cabinet',(1.73,1.5,0),-90,.85,gain=.5); prop('hanging_picture_frame_03',(RX0+.03,1.6,1.5),90,1.1,gain=.7); prop('book_encyclopedia_set_01',(.12,3.3,.50),10,.6,sat=.4,gain=.6)
    world((.0015,.0023,.0044),1); area((1.12,Y1-.16,1.5),(-.55,1.0,.5),3.6*moon,(.40,.58,1),.8); area((1.6,2.6,2.2),(-.6,.0,.9),.55*moon,(.40,.54,.95),1.0); mond(1.12,Y1,1.42,.84,1.05,MONDZ,190*moon)
    doors[0].location.x-=auf+schlitz; return doors
def torch(e=60,spot=26):
    l=bpy.data.lights.new('Taschenlampe','SPOT'); l.energy=e; l.color=(1,.93,.80); l.spot_size=math.radians(spot); l.spot_blend=.55; l.shadow_soft_size=.012; return link(bpy.data.objects.new('Taschenlampe',l))
def aimt(o,loc,to): o.location=loc; o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler()
# c: Tuer mit Schluessel und Kette
def tuer(blau=False):
    open_char(None); modern(cab=False,moon=.8); me=flat('Kette',(.55,.52,.45),.28,metal=1); LX=DX+.43-.86+.065
    box((LX,.022,.985),(.026,.05,.006),me); box((LX,.05,.985),(.028,.007,.024),me,bevel=.006)
    box((DX-.43+.10,.012,1.36),(.13,.012,.024),me); box((DX-.47,.038,1.36),(.04,.012,.05),me)
    for i in range(13): u=i/12; bpy.ops.mesh.primitive_torus_add(major_radius=.0095,minor_radius=.0024,location=(lerp(DX-.47,DX-.43+.15,u),.034+.006*math.sin(u*3.14),1.36-.050*math.sin(math.pi*u)),rotation=(math.pi/2*(i%2),.3,0)); bpy.context.object.scale=(1.35,1,1); bpy.context.object.data.materials.append(me)
    return LX
@shot('c',8)
def c3(D):
    LX=tuer(); c=camera(45,3.2); area((LX+.55,.42,1.75),(LX,0,1.18),2.0,(1,.66,.36),.06)
    def f(t): k=smooth(0,D,t); look(c,(.30+.05*k,1.02-.14*k,1.62-.30*k),lerp((LX+.05,0,1.42),(LX+.05,0,1.02),smooth(.35*D,.75*D,t)),44,focus=(LX,0,1.2),t=t,shake=.006)
    return f
# d: Kamera wird scharf
@shot('d',8)
def d3(D):
    open_char(None); kueche(licht=0,offen=0); o=prop('security_camera_02',(KX1-.05,.45,2.05),0,(1.,-1.,1.),gain=.8); c=camera(60,2.4); bpy.context.view_layer.update(); P=[x.matrix_world@V(q) for x in o[1:] for q in x.bound_box]; m=sum(P,V())/len(P); sz=max((p-m).length for p in P); print('CAM',m[:],sz)
    led=flat('LED',(1,.03,.02),1,emit=0); b=led.node_tree.nodes['Principled BSDF']; bpy.ops.mesh.primitive_uv_sphere_add(radius=.0045,location=(m.x-.035,m.y+.152,m.z+.0)); bpy.context.object.data.materials.append(led); g=area(m+V((-.12,.3,-.1)),m,0,(1,.05,.03),.02); area(m+V((-.6,.8,.3)),m,3,(.5,.66,1),.3); area(m+V((.0,.7,-.6)),m,1.4,(1,.8,.6),.2)
    def f(t): on=float(t>.35*D and (t*1.6)%1<.6); b.inputs['Emission Strength'].default_value=9*on; g.data.energy=.25*on; k=t/D; look(c,m+V((-.42+.08*k,.62-.10*k,-.16)),m,55,t=t,shake=.004)
    return f
# e: unterwegs, Handy meldet Bewegung
@shot('e',10)
def e3(D):
    open_char('mann'); ch=Char('Mann'); ph=phone('sperr2',0); c=camera(50,1.6); world((.010,.012,.020),1); rng=np.random.default_rng(4)
    for i in range(70):
        col=[(1,.55,.22),(1,.8,.5),(.4,.6,1),(1,.15,.1),(.5,1,.7)][rng.integers(0,5)]; bpy.ops.mesh.primitive_uv_sphere_add(radius=rng.uniform(.03,.08),location=(rng.uniform(-6,7),rng.uniform(6,16),rng.uniform(.3,4.5)),segments=10,ring_count=6); bpy.context.object.data.materials.append(flat('L',col,1,emit=rng.uniform(4,16)))
    g=area((0,0,0),(0,0,1),0,(.75,.86,1),.1); area((1.2,.9,2.3),(0,0,1.5),20,(1,.58,.28),.15); area((-1.4,-.5,1.9),(0,0,1.45),4.5,(.4,.58,1),.25)
    def f(t):
        k=smooth(0,D,t); on=smooth(.50*D,.53*D,t); swap(ph,'bewegung'); ph['em'].inputs[1].default_value=1.6*on; ch.reset(); ch.arm('L',(.16,.02,-1),(.05,-.12,-1)); dn=smooth(.45*D,.62*D,t); ch.rot('neck02',(1,0,0),3+9*dn); ch.rot('head',(1,0,0),2+12*dn); ch.rot('head',(0,0,1),10*(1-dn)); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2
        p=e+V((.09,-.28,-.25)); hand(ch,ph,p,e+V((0,-.02,-.02)),t=t,pole=(-1,.3,-1)); g.location=p+(e-p).normalized()*.03; g.rotation_euler=(e-p).to_track_quat('-Z','Y').to_euler(); g.data.energy=1.5*on
        ch.eyes(V((1.2,-2,1.3)).lerp(p,smooth(.50*D,.53*D,t))); w=smooth(.60*D,.75*D,t); bl=lid(t,[.48*D]); ch.face(eyeBlink=bl,eyeWide=.7*w,browInnerUp=.7*w,jawOpen=.03+.12*w); look(c,e+V((.42-.10*k,-.92+.12*k,.05)),e+V((.03,-.05,-.11)),lerp(46,50,k),focus=e,t=t,shake=.012)
    return f
# f: Bild der Ueberwachungskamera. Bildfehler, dann steht sie da, dann sieht sie her
@shot('f',8)
def f3(D):
    open_char('frau'); piv,L,L2=kueche(day=.10,moon=1.2,licht=0,offen=0); ch=Char('Frau'); c=camera(19,None); eg=[]
    for sd in 'LR':
        for o in ch.balls[sd][0].children: pass
    def f(t):
        A=t>.47*D; B=t>.80*D; ch.r.hide_render=False
        for o in ch.parts+[x for sd in 'LR' for x in ch.balls[sd][0].children]: o.hide_render=(not A) or ('eyes' in o.name)
        ch.reset(); ch.arm('L',(.14,.03,-1),(.05,-.06,-1)); ch.arm('R',(-.14,.03,-1),(-.05,-.06,-1)); ch.curl('L',25); ch.curl('R',25)
        ch.r.location=(-.42,1.72,0) if not B else (-.18,1.42,0); ch.r.rotation_euler=(0,0,math.radians(150 if not B else 48)); ch.rot('spine02',(1,0,0),10); piv.rotation_euler=(0,0,.9 if A else 0); L.data.energy=(2.4 if A else 0); L2.data.energy=(1.6 if A else 0)
        if B: ch.rot('neck02',(1,0,0),-10); ch.rot('head',(1,0,0),-14); ch.eyes(c.location); ch.face(eyeWide=.7,jawOpen=.05)
        else: ch.rot('neck02',(1,0,0),14); ch.eyes((-1,2.6,.7)); ch.face()
        c.location=(KX1-.12,.14,2.16); c.rotation_euler=(V((-.42,1.95,.86))-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=20 if not B else 27
    return f
# g: Blaulicht vor dem Fenster
def blaulicht(loc,to,e): 
    l=area(loc,to,0,(.10,.28,1),.25); return lambda t: setattr(l.data,'energy',e*(max(0,math.sin(t*2*math.pi*1.6))**4+.7*max(0,math.sin(t*2*math.pi*1.6+.9))**8))
@shot('g',12)
def g3(D):
    open_char(None); kueche(licht=0,offen=0); B=blaulicht((1.12,KY1-.14,1.65),(-.4,.6,.7),190); c=camera(24,None)
    def f(t): B(t); k=t/D; look(c,(-1.15+.15*k,.25+.1*k,1.40),(.65,2.8,1.28),24,t=t,shake=.01)
    return f
@shot('g2',12)
def g23(D):
    LX=tuer(); B=blaulicht((-1.3,1.6,1.9),(LX,0,1.2),70); c=camera(50,2.8)
    def f(t): B(t); k=smooth(0,D,t); look(c,(.36,1.10-.35*k,1.42-.1*k),(LX+.06,0,1.22),50,focus=(LX,0,1.2),t=t,shake=.006)
    return f
# h: langsam auf den Wandschrank zu, die Tuer steht einen Spalt offen
@shot('h',10)
def h3(D):
    open_char(None); zimmer(schlitz=.05); c=camera(30,None)
    def f(t): k=smooth(-.2*D,1.05*D,t); look(c,(.75-.45*k,3.1-1.25*k,1.25+.1*k),(-.60,0,1.22),lerp(27,33,k),t=t,shake=.012)
    return f
@shot('i1',12)
def i13(D):
    open_char(None); zimmer(moon=.5); T=torch(70,34); li=flat('Laken',(.36,.35,.32),.95); box((-.75,2.33,.37),(.94,2.0,.18),li,bevel=.05); prop('rubber_boots' if False else 'wicker_basket_01',(-.95,2.9,0),20,.8,gain=.5); c=camera(24,None); pack(-.55,2.5,0,(.3,.22,.12),(.25,.2,.14),.4)
    def f(t): k=smooth(0,D,t); aimt(T,(.75,1.0,.26),(lerp(-.2,-1.2,smooth(.1*D,.8*D,t)),2.7,.05)); look(c,(.85-.2*k,1.05+.05*k,lerp(.75,.13,smooth(-.3*D,.45*D,t))),(-.75,2.55,.12),23,roll=5-3*k,t=t,shake=.02)
    return f
@shot('i2',24)
def i23(D):
    open_char(None); zimmer(moon=.5); T=torch(60,24); V_=[o for o in bpy.data.objects if o.name.startswith('vorhang')]; bx=[o.data.vertices for o in V_]; base=[np.array([v.co[:] for v in o.data.vertices]) for o in V_]; c=camera(30,None)
    def f(t):
        k=smooth(.10*D,.50*D,t)
        for o,B,s in zip(V_,base,(-1,1)):
            P=B.copy(); 
            if s==-1: P[:,0]=.42+(P[:,0]-.42)*(1-.62*k)
            o.data.vertices.foreach_set('co',P.ravel()); o.data.update()
        aimt(T,(.1,1.6,1.4),(lerp(.6,1.0,t/D),3.55,1.2)); look(c,(.35,1.75,1.45),(.98,3.6,1.25),30,t=t,shake=.022)
    return f
@shot('i3',12)
def i33(D):
    open_char(None); zimmer(moon=.5,schlitz=.05); T=torch(75,28); c=camera(24,None)
    def f(t): k=smooth(.05*D,.85*D,t); to=lerp((1.6,.9,.9),(-1.0,0,1.15),k); aimt(T,(.8,3.0,1.3),to); look(c,(.70,3.1,1.45),V(to)*.8+V((-.05,0,.25)),25,t=t,shake=.022)
    return f
# =================================================================== IM SCHRANK
def fach():
    """Matratze, Kissen, Vorraete im oberen Fach."""
    li=flat('Futon',(.33,.31,.27),.95); X=np.linspace(CX0+.05,CX1-.45,70); Y=np.linspace(-.86,-.13,40); grid('futon',X,Y,lambda a,b: SZ+.055+.012*fbm(a,b,7,3,4)-.05*np.clip(np.abs((b+.495)/.365)**8,0,1),li); box(((CX0+CX1)/2-.20,-.495,SZ+.02),(CX1-CX0-.50,.71,.045),li,bevel=.018)
    KX=CX0+.27; X=np.linspace(-.20,.20,40); Y=np.linspace(-.28,.28,50); o=grid('kissen2',X,Y,lambda a,b: SZ+.06+.085*np.clip((1-(np.abs(a)/.21)**3)*(1-(np.abs(b)/.29)**3),0,1)**.5-.035*np.exp(-((a/.11)**2+(b/.12)**2)),flat('Bezug',(.30,.33,.36),.95)); o.location=(KX,-.50,0)
def vorrat():
    x=CX1-.20
    flasche(x+.05,-.30,SZ,(.45,.52,.55),.21,.032,(.1,.2,.6)); flasche(x-.03,-.22,SZ,(.45,.52,.55),.21,.032,(.1,.2,.6)); dose(x+.10,-.55,SZ,(.5,.12,.06),.045,.10); pack(x+.05,-.68,SZ,(.14,.10,.05),(.5,.42,.2),.3)
def liegen(ch,t=0,up=0.):
    """Zusammengerollt auf der Seite, Kopf bei -x, Gesicht zum Zimmer (+y)."""
    ch.r.rotation_mode='QUATERNION'; ch.r.rotation_quaternion=Quaternion((0,1,0),-math.pi/2)@Quaternion((0,0,1),math.pi); ch.reset()
    for sd,s in (('L',1),('R',-1)):
        ch.rot(f'upperleg01.{sd}',(1,0,0),-104-6*s); ch.rot(f'lowerleg01.{sd}',(1,0,0),122); ch.rot(f'foot.{sd}',(1,0,0),30)
        ch.arm(sd,(.05*s,-.55-.1*s,-.85),(-.15*s,-.62,.62),(-.2*s,-.4,.8)); ch.curl(sd,34,16)
    ch.rot('spine04',(1,0,0),9); ch.rot('spine02',(1,0,0),14+.8*br(t,.25)); ch.rot('neck02',(1,0,0),10-14*up); ch.rot('head',(1,0,0),8-12*up)
def setz(ch):
    ch.r.location=(0,0,0); liegen(ch); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for o in [q for q in ch.parts if q==ch.b or 'casual' in q.name]:
        e=o.evaluated_get(dg); me=e.to_mesh(); a=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',a); a=a.reshape(-1,3); M=np.array(o.matrix_world); P.append(a@M[:3,:3].T+M[:3,3]); e.to_mesh_clear()
    P=np.concatenate(P); h=ch.wp('head'); print('FACH',P.min(0),P.max(0),'kopf',h[:]); ch.r.location=(CX0+.30-h.x,-.22-P[:,1].max(),SZ+.062-np.percentile(P[:,2],1.2)); bpy.context.view_layer.update()
def schrankfrau(auf=.86,**k):
    open_char('frau'); d=zimmer(auf=0,**k); fach(); vorrat(); ch=Char('Frau'); [setattr(o,'hide_render',True) for o in ch.parts if 'hair' in o.name]; setz(ch); sf=strands(ch,2200,(.28,.50),part=.95,R=.104); sf(0,0); d[1].location.x+=auf; return ch,d,sf
@shot('j',12)
def j3(D):
    ch,d,sf=schrankfrau(0,moon=.6); x0=d[1].location.x; T=torch(60,30); c=camera(28,None); H=None
    def f(t): k=smooth(.22*D,.80*D,t); d[1].location.x=x0+.86*k; aimt(T,(-.35,2.0,1.15),(-1.05,0,lerp(.95,.55,k))); q=t/D; look(c,(-.25-.25*q,2.15-.25*q,1.35),(-.95,0,1.02),27,t=t,shake=.012); liegen(ch,t); ch.eyes(c.location); ch.face()
    return f
@shot('k',12)
def k3(D):
    ch,d,sf=schrankfrau(.86,moon=.6); T=torch(36,20); c=camera(28,2.8)
    def f(t):
        k=smooth(.05*D,.50*D,t); aimt(T,(-.35,1.7,1.35),(lerp(-1.0,-1.12,k),-.3,lerp(.5,1.52,k))); q=smooth(.1*D,D,t); liegen(ch,t); ch.eyes((-.6,.5,1.2)); ch.face(eyeBlink=1); sf(t,0); look(c,(-.60-.18*q,1.85-.45*q,1.35+.18*q),lerp((-.95,0,.80),(-1.02,-.4,1.52),k),lerp(28,34,q),focus=(-1.1,-.3,1.5),t=t,shake=.012)
    return f
@shot('k2',12)
def k23(D):
    ch,d,sf=schrankfrau(.86,moon=.6); T=torch(15,17); c=camera(50,2.4)
    def f(t):
        o=smooth(.42*D,.48*D,t); liegen(ch,t,.0); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; aimt(T,(-1.50,.95,1.98),e+V((.03,0,.02))); q=t/D; look(c,(-1.10-.04*q,.62-.16*q,1.62),e+V((-.01,0,-.01)),62,roll=0,focus=e,t=t,shake=.007); ch.eyes(c.location); ch.face(eyeBlink=1-o,eyeWide=.6*o,browInnerUp=.4*o); sf(t,0)
    return f
@shot('l',8)
def l3(D):
    open_char(None); d=zimmer(moon=.6); d[0].location.x-=.86; fach(); vorrat(); schale(CX1-.33,-.24,SZ,s=.8); T=torch(24,40); c=camera(40,2.8); aimt(T,(.35,1.2,1.85),(-.1,-.5,1.42))
    def f(t): k=smooth(0,D,t); aimt(T,(.35,1.2,1.85),(lerp(-.5,-.02,k),-.5,1.42)); look(c,(lerp(-.62,-.10,k),.36,1.72),(lerp(-.62,.02,k),-.45,1.42),36,focus=(-.05,-.35,1.45),t=t,shake=.007)
    return f
# m: ihr Blick aus dem Schrank auf den Schlafenden
@shot('m',10)
def m3(D):
    ch=inbed('mann','Mann',lambda:zimmer(moon=1.25),(.34,.33,.30),(.20,.15,.12)); d=[o for o in bpy.data.objects if o.name.startswith('schiebe')]; c=camera(30,2.2)
    d=sorted(d,key=lambda o:-o.location.x); d[0].location.x+=.0; x0=d[0].location.x; area((.6,2.6,1.6),(-.75,3.0,.7),2.0,(.45,.62,1),.25)
    def f(t): sleep(ch,t); k=smooth(0,D,t); op=.055+.05*smooth(.1*D,.6*D,t); d[0].location.x=x0+op; gx=x0-.465+.02; look(c,(gx+op/2+.004*math.sin(t*1.6),-.20+.03*k,1.62+.008*math.sin(t*1.5)),(-.74,2.9,.62),lerp(26,30,k),focus=(-.75,2.9,.6),t=t,shake=.006)
    return f
# n: dein Schrank
@shot('n',12)
def n3(D):
    open_char('frau'); d=zimmer(moon=.9,brett=False); ch=Char('Frau'); [setattr(o,'hide_render',True) for o in ch.parts if 'hair' in o.name]; ch.r.rotation_euler=(0,0,math.pi); x0=d[0].location.x; ex=-.700; h=ch.wp('eye.L'); ch.reset(); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; ch.r.location=(ex-e.x+.031,-.15-e.y,0); sf=strands(ch,1100,(.4,.7),part=1.); G=area((ex+.17,1.3,1.40),(ex,-.1,1.30),0,(.62,.76,1),.04); au=[]
    for m in bpy.data.materials:
        if m.name.startswith('Auge') and m.node_tree: b_=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; m.node_tree.links.new(b_.inputs['Base Color'].links[0].from_socket,b_.inputs['Emission Color']); b_.inputs['Emission Strength'].default_value=.05; c=camera(35,2.6); [setattr(o,'visible_shadow',False) for o in bpy.data.objects if o.name.startswith('xx')]
    def f(t):
        op=.046+.064*smooth(.42*D,.66*D,t); d[0].location.x=x0+op*.6; d[1].location.x=(d[1].location.x if False else CX0+((CX1-CX0)/2+.02)/2-op*.4); ch.reset(); ch.arm('L',(.14,.05,-1),(.05,.02,-1)); ch.arm('R',(-.14,.05,-1),(-.05,.02,-1)); ch.rot('head',(0,1,0),7*smooth(.62*D,.86*D,t)); e=(ch.wp('eye.L')+ch.wp('eye.R'))/2; o=smooth(.70*D,.715*D,t); bl=lid(t,[.88*D]); ch.eyes(lerp(V((.15,2.7,1.34)),V((ex+.03,.78,e.z+.01)),smooth(-.05*D,.92*D,t))); ch.face(eyeBlink=max(1-o,bl),eyeWide=.7*o*(1-bl)); sf(t,.004); G.data.energy=2.3*smooth(.50*D,.72*D,t)
        k=smooth(-.05*D,.92*D,t); look(c,lerp((.15,2.7,1.34),(ex+.03,.78,e.z+.01),k),lerp((-.65,0,1.15),(ex,-.1,e.z-.01),k),lerp(28,84,k**1.5),focus=(ex,-.08,e.z),t=t,shake=.007)
    return f
if __name__=='__main__': main()
