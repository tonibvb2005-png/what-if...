import sys,os,json,math,glob; sys.path.insert(0,'src')
from tm import *
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cv2.setNumThreads(1)
def FT(p,z):
    f=ImageFont.truetype(p,z)
    if 'Montserrat' in p:
        try: f.set_variation_by_axes([900 if '900' in p else 700])
        except OSError: pass
    return f
EP=os.environ['EP']; _c=json.load(open(f'ep/{EP}/cuts.json')); CUTS=_c['cuts']; CARD=_c['card']; TOT=_c['total']; LAST=CUTS[-1]['b']; OFPS=24; OW,OH=1080,1920
import re; FPS={m[0]:int(m[1]) for m in re.findall(r"@shot\('(\w+)',(\d+)\)",open(f'src/ep{EP}.py').read())}
if EP=='2': [FPS.__setitem__(k,8) for k in 'bein']
EXT=set('a b'.split()) if EP=='4' else set()
CC=EP=='3' and {'f'} or set(); TH=EP=='4' and set('cdfi') or set()
#        ev  kontrast saett  Schwarz-Tint  Bloom
_G={'2':dict(a=(.55,1.16,.95),b=(.30,1.10,.95),c=(1.00,1.15,.95),d=(.75,1.15,.95),e=(.30,1.10,.95),f=(1.0,1.14,.95),g=(.80,1.12,1.0),h=(.45,1.18,.92),i=(.30,1.10,.95),j=(1.1,1.14,.9),k=(.45,1.18,.92),l=(1.0,1.16,.92),m=(.75,1.16,.92),n=(.30,1.10,.95),o=(.75,1.20,.80)),
'3':dict(a=(.55,1.16,.92),b=(1.05,1.12,.95),c=(.55,1.18,.95),d=(.70,1.15,.95),e=(.20,1.16,.98),f=(.2,1.0,.0),g=(.35,1.18,1.0),g2=(.35,1.18,1.0),h=(1.0,1.18,.9),i1=(.85,1.16,.9),i2=(.8,1.16,.9),i3=(.9,1.16,.9),j=(.95,1.16,.9),k=(.75,1.16,.92),k2=(.45,1.18,.92),l=(.9,1.14,.92),m=(1.35,1.14,.9),n=(.75,1.20,.88)),
'4':dict(a=(.05,1.30,.85),b=(.25,1.26,.85),c=(0,1,0),d=(0,1,0),e=(.45,1.20,.88),f=(0,1,0),g=(.40,1.22,.88),h=(.55,1.18,.95),i=(0,1,0),j=(.45,1.22,.88),l=(.75,1.22,.85),m=(.45,1.22,.88),n=(.50,1.22,.85))}
G=_G[EP]
def enc(x): return (np.clip(agx(cv2.resize(x,(360,640),interpolation=cv2.INTER_AREA),1.2)@np.array([.3,.6,.1],np.float32),0,1)*255).astype(np.uint8)
DIS=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def flow(a,b): f=DIS.calc(a,b,None); return cv2.GaussianBlur(f,(0,0),1.5)
gx,gy=np.meshgrid(np.arange(720,dtype=np.float32),np.arange(1280,dtype=np.float32))
def warp(im,f,k): F=cv2.resize(f,(720,1280))*2*k; return cv2.remap(im,gx+F[...,0],gy+F[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
class Seq:
    def __init__(s,k): s.k=k; s.n=len(glob.glob(f'fr/{EP}_{k}/????.exr')); s.c={}; s.e={}; s.f={}; s.cl={}
    def raw(s,i):
        i=min(max(i,0),s.n-1)
        if i not in s.c:
            if len(s.c)>7: s.c.pop(min(s.c)) 
            s.c[i]=load(f'fr/{EP}_{s.k}/{i:04d}.exr')[0]; s.e[i]=enc(s.c[i])
        return s.c[i]
    def fl(s,a,b):
        s.raw(a);s.raw(b)
        if (a,b) not in s.f: s.f[a,b]=flow(s.e[a],s.e[b])
        return s.f[a,b]
    def clean(s,i):
        """zeitlich entrauschen: Nachbarbilder auf dieses Bild ziehen, nur wo sie passen"""
        if i in s.cl: return s.cl[i]
        x=np.log1p(s.raw(i)*8); acc=x.copy(); w=np.ones(x.shape[:2]+(1,),np.float32)
        for j in (i-1,i+1):
            if 0<=j<s.n:
                y=warp(np.log1p(s.raw(j)*8),s.fl(i,j),1); d=cv2.GaussianBlur(np.abs(y-x).mean(-1),(0,0),2); q=(np.exp(-(d/.05)**2)*.8)[...,None]; acc+=y*q; w+=q
        if len(s.cl)>4: s.cl.pop(min(s.cl))
        s.cl[i]=np.expm1(acc/w)/8; return s.cl[i]
    def at(s,p):
        i=min(int(p),s.n-1); f=p-i
        if f<.03 or i>=s.n-1: return s.clean(i)
        a,b=s.clean(i),s.clean(i+1); fab,fba=s.fl(i,i+1),s.fl(i+1,i)
        # Rueckwaertswarp naeherungsweise linear
        A=warp(a,fba,f); B=warp(b,fab,1-f)
        return A*(1-f)+B*f
rng=np.random.default_rng(5); GR=[cv2.GaussianBlur(rng.normal(0,1,(OH+64,OW+64)).astype(np.float32),(0,0),.8) for _ in range(6)]
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32); VIG=1-.52*np.clip((((xx-OW/2)/(OW*.72))**2+((yy-OH*.47)/(OH*.66))**2),0,1.4)**1.25; VIG=VIG[...,None]
# Schnee / Staub
P=np.random.default_rng(9).random((420,6))
def particles(k,t,L):
    snow=k in EXT; n=70 if snow else 46; q=P[:n]; lay=np.zeros((OH//2,OW//2),np.float32); H,Wd=lay.shape
    for x,y,z,a,b,c in q:
        if snow: v=.10+.32*z**2; r=.7+2.6*z**4; X=(x+.05*math.sin(t*(.7+b)+a*6)+.05*t*(.4+z))%1.1-.05; Y=(y+v*t)%1.1-.05; al=.55*(1-.55*z**3)
        else: r=.6+1.5*z**4; X=(x+.012*t*(a-.3)+.012*math.sin(t*.6*b+a*6))%1; Y=(y-.008*t*(b-.2)+.01*math.sin(t*.5+c*6))%1; al=.30*(.5+.5*math.sin(t*.8+c*6))
        cv2.circle(lay,(int(X*Wd*16),int(Y*H*16)),int(r*16),al,-1,cv2.LINE_AA,4)
    lay=cv2.GaussianBlur(lay,(0,0),.9); lay=cv2.resize(lay,(OW,OH)); 
    if not snow: lay=lay*.55*np.clip(cv2.resize(cv2.GaussianBlur(cv2.resize(L,(135,240)),(0,0),12),(OW,OH))*5,0,1)*.9
    return lay[...,None]*(.30 if snow else 1.)*np.array([.85,.92,1.0],np.float32)
# Untertitel
TL=json.load(open(f'ep/{EP}/vo/timing.json'))
RED={'2':{'Schlafend','Zweimal','näher','Schrank','leuchtet','Minute','oben','Niemand','hier','Augen','offen','allein'},'3':{'verschwindet','wirklich','Nichts','Kameras','Bewegung','jemand','Niemand','drin','Wandschrank','Frau','Jahr','gewartet','Schrank'},'4':{'nicht','allein','Wärmebild','jemand','groß','weg','näher','tot','Nichts','vorne','erste','zweite','hinter','eigenen'}}[EP]
if EP=='4': RED_AT={'a':{'antworte','nicht'}}
def chunks():
    out=[]
    for l in TL['lines']:
        ws=[w[:] for w in l['words']]; tk0=l['text'].split(); toks=[]
        for w in ws: m=len(w[2].split()); toks.append(' '.join(tk0[:m])); tk0=tk0[m:]
        if tk0: print('WORTZAHL',l['id'],tk0)
        
        if len(toks)==len(ws):
            for w,tk in zip(ws,toks): w[2]=tk
        cur=[]
        for i,w in enumerate(ws):
            cur.append(w); s=' '.join(x[2] for x in cur); nx=ws[i+1][2] if i+1<len(ws) else ''
            if i==len(ws)-1 or w[2][-1] in '.,:?!' or len(s)+1+len(nx)>15 or len(cur)==3: out.append(cur); cur=[]
    r=[]
    for i,c in enumerate(out):
        e=c[-1][1]+.25; 
        if i+1<len(out): e=min(e if out[i+1][0][0]-c[-1][1]>.5 else 1e9,out[i+1][0][0])
        r.append((c[0][0]-.03,e,c))
    return r
CH=chunks(); FB=FT('fonts/Montserrat-900.ttf',84); TC={}
def caption(T):
    for a,b,c in CH:
        if a<=T<b:
            txt=[w[2].rstrip('.,:') for w in c]; key=tuple(txt)
            if key not in TC:
                f=FB; sp=f.getlength(' '); wd=sum(f.getlength(x) for x in txt)+sp*(len(txt)-1)
                if wd>930: f=FT('fonts/Montserrat-900.ttf',int(84*930/wd)); sp=f.getlength(' '); wd=sum(f.getlength(x) for x in txt)+sp*(len(txt)-1)
                im=Image.new('RGBA',(OW,220),(0,0,0,0)); sh=Image.new('L',(OW,220),0); d=ImageDraw.Draw(im); ds=ImageDraw.Draw(sh); x=(OW-wd)/2
                for w in txt: 
                    ds.text((x,60),w,font=f,fill=255,stroke_width=7,stroke_fill=255); d.text((x,60),w,font=f,fill=(226,58,44,255) if w in RED and not(EP=='4' and w=='nicht' and 'antworte' not in txt) else (246,241,230,255),stroke_width=5,stroke_fill=(10,9,9,255)); x+=f.getlength(w)+sp
                s=np.asarray(sh.filter(ImageFilter.GaussianBlur(12)),np.float32)/255; TC[key]=(np.asarray(im,np.float32)/255,s)
            return TC[key],min(1,(T-a)/.09)
    return None,0
def text_layer(items):
    im=Image.new('RGBA',(OW,OH),(0,0,0,0)); d=ImageDraw.Draw(im)
    for t,fn,sz,y,col in items: f=FT('fonts/'+fn,sz); d.text(((OW-d.textlength(t,font=f))/2,y),t,font=f,fill=col)
    a=np.asarray(im,np.float32)/255; s=cv2.GaussianBlur(a[...,3],(0,0),14); return a,s
TITLE,TSH,END={'2':(None,None,text_layer([('Das Foto','Montserrat-900.ttf',132,810,(232,230,226,255)),('SCHLAF GUT','Montserrat-800.ttf',42,985,(200,60,48,255))])),
'3':(text_layer([('Wahre Geschichte','Montserrat-900.ttf',92,330,(244,240,230,255)),('JAPAN · 2008','Montserrat-800.ttf',44,455,(226,58,44,255))]),'b',text_layer([('Der Schrank','Montserrat-900.ttf',124,810,(232,230,226,255)),('WAHRE GESCHICHTE · JAPAN 2008','Montserrat-800.ttf',42,985,(200,60,48,255))])),
'4':(text_layer([('Der Hochsitz','Montserrat-900.ttf',118,250,(244,240,230,255)),('02:00 UHR','Montserrat-800.ttf',44,400,(226,58,44,255))]),'b',text_layer([('Der Hochsitz','Montserrat-900.ttf',118,810,(232,230,226,255)),('NICHT ANTWORTEN','Montserrat-800.ttf',42,985,(200,60,48,255))]))}[EP]
def osd(im,items):
    I=Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(I)
    for t,x,y,z in items: d.text((x,y),t,font=FT('fonts/Montserrat-800.ttf',z),fill=(235,238,235),stroke_width=2,stroke_fill=(0,0,0))
    return I,d
def over(im,lay,al):
    a,s=lay; im=im*(1-.55*(s*al)[...,None]); A=a[...,3:4]*al; return im*(1-A)+a[...,:3]*A
ss=lambda a,b,x: (lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
SQ={}
def geraet(x,k,t,T,n):
    """Waermebild und Ueberwachungskamera: eigene Bildkette."""
    r=np.random.default_rng(n//2 if k in TH else n//3)
    if k in TH:
        l=x.mean(-1); l=cv2.resize(l,(288,512),interpolation=cv2.INTER_AREA); l=cv2.GaussianBlur(l,(0,0),.9); hot=np.maximum(l-.7,0); l=l+cv2.GaussianBlur(hot,(0,0),7)*.5; y=np.clip((l-.0)/1.15,0,1)**.95; y=y*.98+r.normal(0,.022,y.shape)+r.normal(0,.010,(512,1)); y=cv2.resize(y.astype(np.float32),(OW,OH),interpolation=cv2.INTER_CUBIC)
        yy2=np.hypot((xx-OW/2)/(OW*.60),(yy-OH/2)/(OH*.47)); y=y*(1-.75*np.clip((yy2-.62)/.40,0,1)**2); I=np.stack([y*.95,y*1.0,y*.97],-1)
        I,d=osd(I,[('WÄRMEBILD',70,150,34),('%.1fx'%({'c':3.2,'d':4.8,'f':3.6,'i':3.4}[k]),OW-190,150,34),('02:%02d:%02d'%({'c':3,'d':3,'f':4,'i':9}[k],int(12+T)%60),70,1660,34),('AKKU 41 %',OW-275,1660,34)]); cx,cy=OW//2,900
        for a,b in (((cx-70,cy),(cx-22,cy)),((cx+22,cy),(cx+70,cy)),((cx,cy-70),(cx,cy-22)),((cx,cy+22),(cx,cy+70))): d.line((a,b),fill=(235,238,235),width=3)
        return np.asarray(I,np.float32)/255
    y=agx(x*np.float32(1.9),.0,1,1.05).mean(-1); y=cv2.resize(y,(360,640),interpolation=cv2.INTER_AREA); C=[c for c in CUTS if c['src']==k][0]; D=C['b']-C['a']+.05; g=max(max(0,1-abs(t-q*D-.06)/.14) for q in (.47,.80))
    y=y+r.normal(0,.030,y.shape); 
    if g>.05:
        for _ in range(9): a=r.integers(0,620); h=r.integers(4,60); y[a:a+h]=np.roll(y[a:a+h],int(r.normal(0,70)*g),1)+r.normal(0,.25*g)
    y=cv2.resize(y.astype(np.float32),(OW,OH),interpolation=cv2.INTER_LINEAR); y=y*(.93+.07*np.sin(yy*math.pi/3)); y=np.clip((y-.05)*1.18,0,1); I=np.stack([y*.86,y*1.0,y*.92],-1)*VIG**.7
    I,d=osd(I,[('KAMERA 2 · KÜCHE',64,150,36),('14:07:%02d'%(31+int(t*2)),64,1660,36)]); 
    if int(T*2)%2==0: d.ellipse((OW-190,160,OW-164,186),fill=(230,50,40))
    d.text((OW-150,150),'REC',font=FT('fonts/Montserrat-800.ttf',36),fill=(235,238,235)); return np.asarray(I,np.float32)/255
OV={}
def frame(n):
    T=n/OFPS
    if T>=LAST-1e-6:
        y=np.zeros((OH,OW,3),np.float32); u=T-LAST; y=over(y,END,ss(.10,.40,u)); return (np.clip(y+GR[n%6][:OH,:OW,None]*.006,0,1)*255+.5).astype(np.uint8)
    C=[c for c in CUTS if c['a']<=T+1e-6][-1]; k,a,b=C['src'],C['a'],C['b']; sp=(C['o']-C['i'])/(b-a)
    if k not in SQ and k not in OV: SQ.clear(); SQ[k]=Seq(k)
    t=T-a; _q=(C['i']+t*sp)*FPS[k]; _x=f'fr/{EP}_{k}x/{int(round(t*24)):04d}.exr'; x=OV[k].copy() if k in OV else load(_x)[0] if abs(sp-1)<1e-6 and os.path.exists(_x) else SQ[k].raw(int(_q)) if k in CC else SQ[k].at(_q); ev,con,sat=G[k]
    if C['z']>1:  # naehere Einstellung aus demselben Bild
        zw,zh=720/C['z'],1280/C['z']; M=np.array([[zw/720,0,(720-zw)*C['cx']],[0,zh/1280,(1280-zh)*C['cy']]],np.float32); x=np.expm1(cv2.warpAffine(np.log1p(x*8),M,(720,1280),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE))/8
    x=cv2.resize(np.log1p(x*8),(OW,OH),interpolation=cv2.INTER_CUBIC); bl=cv2.GaussianBlur(x,(0,0),1.6); x=np.expm1(np.clip(x+.55*(x-bl),0,None))/8
    if 0:  # Laterne dicht am Koerper: helle Flaechen sanft zurueckholen (Abwedeln/Nachbelichten)
        lm=cv2.GaussianBlur(cv2.resize(x,(270,480),interpolation=cv2.INTER_AREA)@np.array([.4,.5,.1],np.float32),(0,0),2.5); x=x*cv2.resize(np.maximum(1/(1+np.maximum(lm-.12,0)/.24),.075),(OW,OH))[...,None]
    if EP=='3' and k=='n':  # Spalt: Licht nur auf dem Auge, Tueren und Stirn fallen ins Dunkel ab; vor dem Aufschlagen fast nichts
        yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32); m=np.exp(-.5*(((xx/OW-.475)/.20)**2+((yy/OH-.485)/.105)**2)); auf=ss(.700*(b-a),.722*(b-a),t); zu=ss(.18*(b-a),.55*(b-a),t); x=x*(1-zu+zu*((.075+.05*auf)+(.20+.95*auf)*m))[...,None]*np.array([.88,.97,1.10],np.float32)
    foto=EP=='2' and k=='n' and t/(b-a)>.33; ev-=.75*foto  # helles Handyfoto: Kamera blendet ab, kaum Lichthof
    sm=cv2.resize(np.minimum(x,6)*(.55 if foto else 1),(270,480),interpolation=cv2.INTER_AREA); hi=np.maximum(sm-.45,0); g=cv2.GaussianBlur(hi,(0,0),5)*.30+cv2.GaussianBlur(hi,(0,0),22)*.42; gl=(g@np.array([.45,.45,.1],np.float32))[...,None]; g=np.where(g[...,:1]>g[...,2:]*1.3,g*.35+gl*np.array([1.05,.62,.30],np.float32)*.65*(.45 if k=='p' else 1),g); x=x+cv2.resize(g,(OW,OH))
    if k=='p':  # Fensterlicht: warm verlaufend statt flach gelb
        w=np.clip((x[...,:1]-x[...,2:]*1.6)/.5,0,1); x=x*(1-w)+w*np.minimum(x,1.1)*np.array([.62,.50,.42],np.float32)
    if k in TH|CC: y=geraet(x,k,t,T,n)
    else: y=agx(x,ev,1.12*sat,1.0)
    if k not in TH|CC: L=y@np.array([.21,.72,.07],np.float32); piv=.36 if k in EXT else .22

    if k not in TH|CC:
        y=np.clip(piv*(np.clip(y,1e-4,1)/piv)**con,0,1.2); y=y/(1+np.maximum(y-.85,0)); 
        if k in EXT: y=y*np.array([.93,.985,1.05],np.float32)
        else: y=y+np.array([.000,.004,.012],np.float32)*(1-y)
        pa=particles(k,T,L); y=y+pa*(1-y)*(.85 if k in EXT else .6); y*=VIG
        r=np.random.default_rng(n); gr=GR[n%6]; ox,oy=r.integers(0,64,2); gn=gr[oy:oy+OH,ox:ox+OW][...,None]; y=y+gn*.020*(.35+np.sqrt(np.clip(y,0,1)))*(1-.5*y)
    if TSH==k: y=over(y,TITLE,ss(a+.30,a+.75,T)*(1-ss(b-.35,b-.02,T)))
    if n<4 and EP!='0': y=y*(.55+.15*n)
    if EP=='4' and k=='n': y=y*(1-ss(.965*(b-a),.99*(b-a),t))
    if EP=='2' and k=='o': y=y*(1-ss(.97*(b-a),.995*(b-a),t))
    if EP=='3' and k=='n': y=y*(1-ss(.955*(b-a),.985*(b-a),t))
    c,al=caption(T)
    if c:
        im,s=c; y0=1290+int(10*(1-al)); q=y[y0:y0+220]; q=q*(1-.5*(s*al)[...,None]); A=im[...,3:4]*al; y[y0:y0+220]=q*(1-A)+im[...,:3]*A
    return (np.clip(y,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    m=sys.argv[1]
    if m=='still':
        ims=[]
        for t in sys.argv[3:]: ims.append(cv2.resize(frame(int(float(t)*OFPS)),(432,768),interpolation=cv2.INTER_AREA)[...,::-1])
        n=6; ims+= [np.zeros_like(ims[0])]*((-len(ims))%n) if len(ims)>n else []; cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+n]) for i in range(0,len(ims),n)]))
    else:
        import subprocess
        a,b=float(sys.argv[3]),float(sys.argv[4]); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r',str(OFPS),'-i','-','-c:v','libx264','-preset','medium','-crf','15','-threads','1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',sys.argv[2]],stdin=subprocess.PIPE)
        for n in range(round(a*OFPS),round(b*OFPS)): p.stdin.write(frame(n).tobytes())
        p.stdin.close(); sys.exit(p.wait())
