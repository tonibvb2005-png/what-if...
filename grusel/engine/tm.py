import OpenEXR,numpy as np,cv2,sys
def load(p):
    c=OpenEXR.File(p,separate_channels=True).channels(); g=lambda s:[c[k].pixels for k in c if k.endswith(s)][0]
    rgb=np.stack([g('Combined.'+x) for x in 'RGB'],-1).astype(np.float32); 
    try: z=[c[k].pixels for k in c if 'Depth' in k][0].astype(np.float32)
    except IndexError: z=None
    return np.nan_to_num(rgb),z
A=np.array([[.842479062253094,.0784335999999992,.0792237451477643],[.0423282422610123,.878468636469772,.0791661274605434],[.0423756549057051,.0784336,.879142973793104]],np.float32)
B=np.linalg.inv(A)
def agx(x,ev=0,sat=1.15,con=1.12):
    x=np.maximum(x*2**ev,1e-10)@A.T; x=np.clip((np.log2(x)+12.47393)/(4.026069+12.47393),0,1); x2=x*x;x4=x2*x2
    y=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; y=np.clip(y,0,1)
    l=(y@np.array([.2126,.7152,.0722],np.float32))[...,None]; y=l+sat*(y-l); y=np.clip(y,0,1)**con; y=np.clip(y@B.T,0,1); return y
if __name__=='__main__':
    import glob
    fs=sys.argv[2:]; ims=[]
    for f in fs:
        r,z=load(f); im=(agx(r,.3)*255).astype('uint8')[...,::-1].copy(); cv2.putText(im,f.split('/')[-1][:-4],(6,18),0,.5,(0,255,255),1); ims.append(im)
    n=int(6 if len(ims)>4 else len(ims)); rows=[np.hstack(ims[i:i+n]+[np.zeros_like(ims[0])]*(n-len(ims[i:i+n]))) for i in range(0,len(ims),n)]; cv2.imwrite(sys.argv[1],np.vstack(rows))
