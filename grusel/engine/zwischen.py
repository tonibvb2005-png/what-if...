"""Wo sind Zwischenbilder unzuverlaessig? Vergleicht vor- und zurueckgewarpte Fassung in der Mitte: EP=n python3 src/zwischen.py"""
import sys,glob,os; sys.path.insert(0,'src'); import post2 as P,cv2,numpy as np
for C in P.CUTS:
    k=C['src']; fps=P.FPS.get(k,24)
    if fps>=24 or k in P.CC: continue
    L=sorted(glob.glob(f'fr/{P.EP}_{k}/????.exr'))[:int(np.ceil((C['b']-C['a'])*fps))+1]; r=[]; pv=None
    for i,p in enumerate(L):
        x=np.log1p(np.maximum(cv2.resize(P.load(p)[0],(360,640),interpolation=cv2.INTER_AREA),0)*8).astype(np.float32); g=(np.clip(x.mean(-1)/max(.05,np.percentile(x,99.5)),0,1)*255).astype(np.uint8)
        if pv is not None:
            D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); a,ga=pv; f1=D.calc(ga,g,None); f2=D.calc(g,ga,None); A=P.warp(a,f2,.5); B=P.warp(x,f1,.5); d=np.abs(A-B).mean(-1)/max(.05,np.percentile(x,99.5)); d=cv2.blur(d,(15,15)); r.append((round(float(np.percentile(d,99.7)),2),round(C['a']+(i-.5)/fps,2)))
        pv=(x,g)
    r.sort(reverse=True); print(P.EP,k,fps,r[:4],flush=True)
