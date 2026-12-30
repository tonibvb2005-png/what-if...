"""Fertige Bilder durch die Nachbearbeitung: EP=3 python3 src/sicht.py out.png a b c  (je 2 Bilder)"""
import sys,os,glob; sys.path.insert(0,'src'); import post2 as P,cv2,numpy as np
o=[]
for k in sys.argv[2:]:
    C=[c for c in P.CUTS if c['src']==k][0]; L=sorted(x for x in glob.glob(f'fr/{P.EP}_{k}/????.exr'))
    for u in (.15,.85):
        P.OV.clear(); P.OV[k]=np.maximum(P.load(L[int(u*(len(L)-1))])[0],0); y=P.frame(max(5,int((C['a']+u*(C['b']-C['a']))*24)))
        o.append(cv2.resize(y,(380,676),interpolation=cv2.INTER_AREA)[...,::-1])
n=6; o+=[np.zeros_like(o[0])]*((-len(o))%n); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))
