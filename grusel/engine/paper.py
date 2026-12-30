from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,numpy as np
random.seed(4);W=1400;H=1900
im=Image.new('RGB',(W,H),(196,182,152));d=ImageDraw.Draw(im);F=lambda n,s:ImageFont.truetype('fonts/'+n,s)
M='UnifrakturMaguntia-Book.ttf';C='UnifrakturCook-Bold.ttf';ink=(34,30,26)
def ctr(t,y,f): w=d.textlength(t,font=f); d.text(((W-w)/2,y),t,font=f,fill=ink)
ctr('Münchener Zeitung',50,F(C,170)); d.line((50,270,W-50,270),fill=ink,width=4); d.line((50,280,W-50,280),fill=ink,width=2)
f=F(M,34); d.text((60,290),'Nr. 74',font=f,fill=ink); ctr('München, im März 1922',290,f); d.text((W-260,290),'75. Jahrgang',font=f,fill=ink); d.line((50,345,W-50,345),fill=ink,width=3)
words='der die das und in den von zu mit sich des auf für ist im dem nicht ein eine als auch es an werden aus er hat daß sie nach wird bei einer um am sind noch wie einem über einen so zum haben nur oder aber vor zur bis mehr durch man sein wurde Stadt Landtag Regierung Preise Kohlen Winter Bauern Getreide Reichstag Berlin Minister gestern Abend Bahnhof Schnee Mark Pfund Straße'.split()
heads=['Kälte und Schnee','Aus dem Landtage','Die Preise steigen','Vom Lande','Letzte Nachrichten','Bekanntmachung','Kohlennot','Aus aller Welt']
cw=(W-120)//4;hi=0
for c in range(4):
    x=60+c*cw;y=365
    if c: d.line((x-9,365,x-9,H-50),fill=(90,82,70),width=1)
    while y<H-90:
        hf=F(C,40);d.text((x,y),heads[hi%8],font=hf,fill=ink);hi+=1;y+=56
        for _ in range(random.randint(9,20)):
            if y>H-70:break
            l='';bf=F(M,23)
            while d.textlength(l+' xxxx',font=bf)<cw-24: l+=random.choice(words)+' '
            d.text((x,y),l,font=bf,fill=(48,43,37));y+=27
        y+=22
a=np.asarray(im).astype(float);n=np.random.default_rng(1).normal(0,1,(H//8+1,W//8+1)); n=np.asarray(Image.fromarray(((n-n.min())/(n.max()-n.min())*255).astype('uint8')).resize((W,H),3)).astype(float)/255-.5
a*=(1+.12*n)[...,None]; yy,xx=np.mgrid[0:H,0:W]; e=np.minimum.reduce([xx,yy,W-xx,H-yy])/90; a*=np.clip(.72+.28*e,0,1)[...,None]**.6
for k in (H//2,): a[k-3:k+3]*=.86
Image.fromarray(a.clip(0,255).astype('uint8')).save('assets/zeitung.png')
