"""Misst fuer jedes Requisit den Abstand zur naechsten Flaeche darunter."""
import sys
def check(tag):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); G={}
    for o in S().objects:
        if o.type!='MESH' or o.hide_render or 'Blende' in [m.name.split('.')[0] for m in o.data.materials if m]: continue
        r=o
        while r.parent: r=r.parent
        G.setdefault(r.name,[]).append(o)
    for n,obs in G.items():
        P=[]
        for o in obs:
            e=o.evaluated_get(dg); me=e.to_mesh(); a=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',a); a=a.reshape(-1,3); M=np.array(o.matrix_world); P.append(a@M[:3,:3].T+M[:3,3]); e.to_mesh_clear()
        P=np.concatenate([p for p in P if len(p)] or [np.zeros((1,3))]); lo=P[:,2].min(); 
        if lo<.02 or np.ptp(P[:,2])<.01 or np.ptp(P,0).max()>1.6: continue
        F=P[P[:,2]<lo+.004+.02*np.ptp(P[:,2])]; best=9; hit=None
        for p in F[np.linspace(0,len(F)-1,min(24,len(F))).astype(int)]:
            q=V(p)+V((0,0,.012)); d0=0
            for _ in range(12):
                h=S().ray_cast(dg,q,V((0,0,-1)))
                if not h[0]: break
                if h[4] and h[4].original in obs or (h[4] and h[4].name in [x.name for x in obs]): q=h[1]-V((0,0,.0005)); continue
                g=p[2]-h[1].z
                if abs(g)<abs(best): best=g; hit=h[4].name
                break
        if best>.006: print('SCHWEBT',tag,n,'lo',round(float(lo),3),'Luft',round(float(best),3),'ueber',hit,'bei',[round(float(x),2) for x in P.mean(0)],flush=True)
if sys.argv[1]=='2': from ep2 import *; open_char(None); modern(); check('modern')
elif sys.argv[1]=='3k': from ep3 import *; open_char(None); kueche(licht=0,offen=0); check('kueche')
elif sys.argv[1]=='3z': from ep3 import *; open_char(None); zimmer(); fach(); vorrat(); check('zimmer')
