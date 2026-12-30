import sys; sys.path.insert(0,'src')
from post import *
import glob
o=[]
ev=float(sys.argv[2]); cr=[float(x) for x in sys.argv[3].split(',')]
for f in sys.argv[4:]:
    x=load(f)[0]; h,w=x.shape[:2]; x=x[int(cr[1]*h):int(cr[3]*h),int(cr[0]*w):int(cr[2]*w)]; o.append(np.clip(agx(x,ev,1.1,1.0),0,1))
n=int(sys.argv[1]) if sys.argv[1]!='0' else len(o)
o+=[o[0]*0]*((-len(o))%n)
im=np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]); cv2.imwrite('out/x.png',(im*255).astype(np.uint8)[...,::-1]); print(im.shape)
