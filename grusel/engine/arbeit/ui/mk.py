import sys; sys.path.insert(0,'src'); from tm import *
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,os,glob
W,H=640,1384; F=lambda s,w=600: (lambda f:(f.set_variation_by_axes([w]),f)[1])(ImageFont.truetype(FONT,s))
FONT=[f for f in glob.glob('**/Montserrat*.ttf',recursive=True)][0]
def T(d,x,y,s,t,c=(255,255,255),w=600,a='mm'):
    try: f=F(s,w)
    except Exception: f=ImageFont.truetype(FONT,s)
    d.text((x,y),t,font=f,fill=c,anchor=a)
def base(c=(0,0,0)): i=Image.new('RGB',(W,H),c); return i,ImageDraw.Draw(i)
def status(d,t): T(d,76,40,26,t); d.rounded_rectangle((W-92,28,W-44,52),7,outline=(255,255,255),width=2); d.rectangle((W-88,32,W-66,48),fill=(255,255,255))
def foto(n,src,t,sub):
    x=load(f'test/{src}')[0]; ev=1.6; p=np.clip(agx(x,ev,1.12,.72),0,1); rng=np.random.default_rng(n); p=p*np.array([.93,1.0,.95])+.012; p=p+rng.normal(0,.022,p.shape); hh,ww=p.shape[:2]; yy,xx=np.mgrid[0:hh,0:ww]; r=np.hypot((xx/ww-.5),(yy/hh-.5)); p*=(1-.55*np.clip(r-.25,0,1))[...,None]
    im=Image.fromarray((p.clip(0,1)*255).astype('uint8')).resize((W,int(W*hh/ww)),Image.LANCZOS)
    i,d=base(); y=250; i.paste(im,(0,y)); status(d,t); T(d,W/2,112,30,'Heute'); T(d,W/2,152,24,sub,(170,170,175),500); yb=y+im.size[1]
    for k,x in enumerate((90,W/2-60,W/2+60,W-90)): d.ellipse((x-17,H-112,x+17,H-78),outline=(200,200,205),width=3)
    for k in range(9): d.rectangle((28+k*66,yb+28,28+k*66+58,yb+92),fill=(26,28,32))
    d.rectangle((28+4*66-3,yb+22,28+4*66+61,yb+98),outline=(255,255,255),width=3); th=im.resize((58,64)); i.paste(th,(28+4*66,yb+28)); i.save(f'ui/foto{n}.png')
def lock(name,t,l1,l2):
    i,d=base((6,8,13)); g=np.linspace(0,1,H)[:,None,None]*np.array([14,22,38])+np.array([5,7,12]); i=Image.fromarray(np.broadcast_to(g,(H,W,3)).astype('uint8').copy()); d=ImageDraw.Draw(i); status(d,t); T(d,W/2,210,30,'Donnerstag',w=500); T(d,W/2,320,150,t,w=600)
    d.rounded_rectangle((34,620,W-34,780),34,fill=(52,58,70)); d.rounded_rectangle((62,656,150,744),20,fill=(214,62,58)); d.ellipse((86,680,126,720),outline=(255,255,255),width=6); T(d,176,682,30,l1,a='lm',w=700); T(d,176,724,26,l2,(205,208,214),500,'lm'); i.save(f'ui/{name}.png')
lock('sperr','03:12','Fotos','1 neues Foto'); lock('neu','03:14','Fotos','1 neues Foto')
i,d=base((6,8,13)); status(d,'14:07'); T(d,W/2,210,30,'Mittwoch',w=500); T(d,W/2,320,150,'14:07'); d.rounded_rectangle((34,620,W-34,790),34,fill=(52,58,70)); d.rounded_rectangle((62,656,150,744),20,fill=(214,62,58)); d.ellipse((84,682,128,718),outline=(255,255,255),width=6); T(d,176,682,31,'Bewegung erkannt',a='lm',w=700); T(d,176,726,26,'Kamera 2: Küche',(205,208,214),500,'lm'); i.save('ui/bewegung.png'); i.save('ui/sperr2.png')
i=Image.new('RGB',(700,300),(6,2,2)); d=ImageDraw.Draw(i); T(d,350,150,210,'03:12',(255,58,40),700); i.filter(ImageFilter.GaussianBlur(1)).save('ui/uhr.png')
P=[('pf1','07:04','03:12 Uhr'),('pf2','06:58','03:12 Uhr'),('pf3','03:13','vor 1 Minute'),('pf4','03:14','gerade eben')]
for n,(s,t,u) in enumerate(P,1):
    if os.path.exists(f'test/{s}_050.exr'): foto(n,f'{s}_050.exr',t,u)
