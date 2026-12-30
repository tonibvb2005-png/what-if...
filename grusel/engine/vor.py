"""Testbilder durch die Nachbearbeitung schicken: EP=2 python3 src/vor.py out.png a:.5 l:.4 ..."""
import sys,os; sys.path.insert(0,'src'); import post2 as P,cv2,numpy as np
o=[]
for q in sys.argv[2:]:
    k,u=q.split(':'); C=[c for c in P.CUTS if c['src']==k][0]; P.OV.clear(); P.OV[k]=np.maximum(P.load(f"test/{P.EP}_{k}_{round(float(u)*100):03d}.exr")[0],0); y=P.frame(max(5,int((C['a']+float(u)*(C['b']-C['a']))*24)))
    o.append(cv2.resize(y,(int(os.environ.get('B',360)),int(int(os.environ.get('B',360))*16/9)),interpolation=cv2.INTER_AREA)[...,::-1])
n=6; o+= [np.zeros_like(o[0])]*((-len(o))%n if len(o)>n else 0); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))
