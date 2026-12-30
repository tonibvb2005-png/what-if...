"""Greifen: Handflaeche mit Lage und Richtung auf eine Oberflaeche setzen, Fingerspitzen einzeln an Punkte legen."""
from lib import *
def _hf(ch,sd):
    """Handrahmen in Rig-Koordinaten: Fingerrichtung, Daumenseite, Flaechennormale (aus der Handflaeche heraus)."""
    B=ch.r.pose.bones; w=B['wrist.'+sd].head; f=(B['finger3-1.'+sd].head-w).normalized(); a=B['finger2-1.'+sd].head-B['finger5-1.'+sd].head; a=(a-f*a.dot(f)).normalized(); n=a.cross(f) if sd=='R' else f.cross(a); return f,a,n
def _q(f0,n0,f1,n1):
    f1=f1.normalized(); n1=(n1-f1*n1.dot(f1)).normalized(); f0=f0.normalized(); n0=(n0-f0*n0.dot(f0)).normalized()
    m=lambda f,n:Matrix((f,n,f.cross(n))).transposed(); return (m(f1,n1)@m(f0,n0).transposed()).to_quaternion()
def palm(ch,sd,p,F,N,pole,lift=.021,along=.062):
    """Handflaechenmitte auf Weltpunkt p, Finger zeigen nach F, Flaeche schaut nach N (in die Oberflaeche hinein)."""
    F=V(F).normalized(); N=V(N); N=(N-F*N.dot(F)).normalized(); w=V(p)-F*along-N*lift; ch.reach(sd,w,pole); I=ch.r.matrix_world.to_3x3().inverted(); f1,n1=(I@F).normalized(),(I@N).normalized(); B=ch.r.pose.bones
    f,a,n=_hf(ch,sd); q=_q(f,n,f1,n1); ax=(B['wrist.'+sd].head-B['lowerarm01.'+sd].head).normalized(); tw=2*math.atan2(V((q.x,q.y,q.z)).dot(ax),q.w); tw=(tw+math.pi)%(2*math.pi)-math.pi
    ch._ap(B['lowerarm01.'+sd],Quaternion(ax,tw*.25)); ch._ap(B['lowerarm02.'+sd],Quaternion(ax,tw*.45))
    for _ in range(2):
        f,a,n=_hf(ch,sd); ch._ap(B['wrist.'+sd],_q(f,n,f1,n1))
        d=(ch.r.matrix_world.inverted()@w)-B['wrist.'+sd].head
        if d.length>.002: ch.reach(sd,w,pole)
    f,a,n=_hf(ch,sd); ch._ap(B['wrist.'+sd],_q(f,n,f1,n1)); ch.tw=math.degrees(tw)
def tip(ch,sd,i,target,n=14,maxdeg=70,joints=(3,2,1)):
    """Fingerspitze i an Weltpunkt fuehren (CCD); Gelenke 2/3 nur um ihre Beugeachse."""
    B=ch.r.pose.bones; t=ch.r.matrix_world.inverted()@V(target); P=[B[f'finger{i}-{j}.{sd}'] for j in (1,2,3)]
    f,a,nn=_hf(ch,sd)
    for _ in range(n):
        for j in joints:
            p=P[j-1]; e=P[2].tail; u=e-p.head; v=t-p.head
            if j!=1 and i!=1:
                ax=(P[0].tail-P[0].head).cross(nn); ax=ax.normalized() if ax.length>1e-6 else a; u=u-ax*u.dot(ax); v=v-ax*v.dot(ax)
            if u.length<1e-5 or v.length<1e-5: continue
            q=u.normalized().rotation_difference(v.normalized()); g=min(q.angle,math.radians(maxdeg/n*2)); 
            if g>1e-4: ch._ap(p,Quaternion(q.axis,g))
        if (P[2].tail-t).length<.0015: break
    return (P[2].tail-t).length
def fing(ch,sd,c,spread=None):
    """Vorbeugung je Finger: c={i:(a1,a2,a3)}"""
    for i,v in c.items():
        for j,a in enumerate(v,1):
            p=ch.r.pose.bones[f'finger{i}-{j}.{sd}']; p.rotation_mode='XYZ'; p.rotation_euler=(math.radians(a),0,math.radians((spread or {}).get(i,0)) if j==1 else 0)
    bpy.context.view_layer.update()
def halte_handy(ch,ph,pos,to,side='R',pole=(-1,-.2,-.6),t=0,roll=0,up=(0,0,1),tief=0.):
    """Handy liegt in der Hand: Ruecken in der Handflaeche, vier Finger um die eine Kante, Daumen an der anderen."""
    from ep2 import place
    j=V((noise.noise(V((t*3,1,2))),noise.noise(V((t*3,5,2))),noise.noise(V((t*3,9,2)))))*.0022; place(ph,V(pos)+j,to,up); R=ph['root'].matrix_world; M=R.to_3x3(); s=1 if side=='R' else -1; L=lambda x,y,z:R@V((x*s,y,z))
    palm(ch,side,L(.024,.0043+.004,-.040+tief),M@V((-.70*s,.10,.72)),M@V((0,-1,0)),pole,lift=.020)
    fing(ch,side,{2:(18,38,28),3:(20,40,28),4:(22,42,30),5:(26,42,30)}); r=[]
    for i,z in ((2,.030),(3,.010),(4,-.011),(5,-.031)): r.append(tip(ch,side,i,L(-.0372-.0050,-.0045,z+tief)))
    r.append(tip(ch,side,1,L(.0372-.005,-.0043-.0068,.012+tief),joints=(3,2,1))); ph['fehler']=[round(x*1000,1) for x in r]
def druecke(ch,sd,p,N,F,pole,sp=6):
    """Offene Hand flach gegen eine Flaeche: Innenseite anliegend, Finger gestreckt und leicht gespreizt."""
    palm(ch,sd,p,F,N,pole,lift=.019,along=.058); s=1 if sd=='R' else -1; F=V(F).normalized(); N=V(N).normalized(); A=(F.cross(N) if sd=='R' else N.cross(F)); B=ch.r.pose.bones; R=ch.r.matrix_world
    fing(ch,sd,{i:(0,0,0) for i in (2,3,4,5)}); w=R@B['wrist.'+sd].head; pl=(V(p)-w).dot(N)-.0065
    for i,(l,a) in {2:(.200,.036),3:(.212,.008),4:(.202,-.020),5:(.178,-.050)}.items():
        tip(ch,sd,i,w+F*l+A*a*1.25+N*pl)
    tip(ch,sd,1,w+F*.092+A*.088+N*pl)
def schluessel(ch,sd,K,ax,dreh,pole=(-1,.15,-.9)):
    """Schluesselgriff: Daumenballen und Zeigefingerseite klemmen den Kopf. K=Kopfmitte, ax=Richtung ins Schloss, dreh=Winkel."""
    ax=V(ax).normalized(); q=Quaternion(ax,dreh); side=q@V((1,0,0)); up=q@V((0,0,1)); K=V(K)   # side: Daumenseite des flachen Schluesselkopfs
    F=(ax*.80-up*.35-side*.12); N=(side*.92-up*.30); palm(ch,sd,K-F.normalized()*.052-N.normalized()*.036-up*.012,F,N,pole,lift=.020)
    fing(ch,sd,{2:(38,55,35),3:(55,66,40),4:(62,70,42),5:(66,72,42)}); a=tip(ch,sd,2,K-side*.0095+ax*.004-up*.004); b=tip(ch,sd,1,K+side*.0100-ax*.002); return a,b
