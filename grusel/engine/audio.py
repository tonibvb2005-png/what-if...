import numpy as np,json,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; CL=json.load(open('src/cuts.json')); CUT={c['src']:(min(d['a'] for d in CL if d['src']==c['src']),max(d['b'] for d in CL if d['src']==c['src'])) for c in CL}; T=max(b for a,b in CUT.values()); N=int(T*SR); rng=np.random.default_rng(2)
VOICE=json.load(open('vo/timing.json'))
def rd(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout; x=np.frombuffer(r,np.float32).astype(float); return x/(np.abs(x).max()+1e-9)
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x)
    return x
bed=np.zeros((N,2)); fx=np.zeros((N,2)); wet=np.zeros((N,2))
def put(buf,x,t,g=1,pan=0,rev=0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.2; buf[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*rev
def env(n,a,r): e=np.ones(n); a=int(a*SR); r=int(r*SR); e[:a]=np.linspace(0,1,a)**1.5; e[-r:]*=np.linspace(1,0,r)**1.5; return e
def loop(x,n): 
    while len(x)<n:
        k=SR; y=x.copy(); x=np.concatenate([x[:-k],x[-k:]*np.linspace(1,0,k)+y[:k]*np.linspace(0,1,k),y[k:]])
    return x[:n]
w1,w2,c1,c2=[rd(f'sfx/{f}.mp3') for f in('wind1','wind2','creak1','creak2')]; owl,hb=rd('sfx/owl.ogg'),rd('sfx/heartbeat.ogg')
# Wind: draussen offen, drinnen dumpf
W=loop(w1,N); W2=loop(w2,N); outg=np.zeros(N)
for k,(a,b) in CUT.items():
    if k in 'a b c d k n p s r2'.split(): outg[int(a*SR):int(b*SR)]=1
sm=np.ones(int(.12*SR))/int(.12*SR); outg=fftconvolve(outg,sm,'same').clip(0,1)
win=filt(filt(W,None,320),None,320)
bed+=np.stack([outg*W*.20+outg*W2*.10+(1-outg)*win*.16, outg*W2*.18+outg*W*.10+(1-outg)*win*.16],1)
# Grundton: tief, schwebend
t=np.arange(N)/SR
def lev(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
n0=CUT['n'][0]; lc=[c for c in CL if c['src']=='l'][0]; off=lc['a']+(2.5-lc['i'])*(lc['b']-lc['a'])/(lc['o']-lc['i']); Lv=lev([(0,.6),(CUT['b'][0],.75),(CUT['d'][0],.5),(CUT['e'][0],.45),(CUT['f'][0],.6),(CUT['g'][0],.75),(CUT['h2'][1]-.05,1.0),(CUT['i'][0]+.05,.45),(CUT['k'][0],.5),(CUT['l'][0],.7),(off,1.0),(off+.05,.12),(n0,.12),(n0+1.5,.8),(CUT['p'][0],.7),(CUT['p'][1]-.3,1.15),(CUT['q'][0]+.2,.6),(CUT['s'][1],.7),(CUT['t'][0]+.3,.35),(CUT['v'][0],1.0),(CUT['v'][0]+3.2,1.3),(CUT['v'][0]+3.27,0),(T,0)])
dr=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*r*t+p))*a for f,a,r,p in((41.2,.5,.05,0),(55,.5,.07,1),(55.6,.35,.06,2),(82.7,.25,.09,3),(110.4,.12,.11,4),(116.5,.07,.08,1)))
air=filt(rng.normal(0,1,N),180,520)*(.5+.5*np.sin(2*np.pi*.07*t)); bed+=np.stack([dr*.10+air*.05,dr*.10+np.roll(air,900)*.05],1)*Lv[:,None]
# hohe Dissonanz an den Wendepunkten
def shimmer(t0,d,g,f0=620):
    n=int(d*SR); q=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f0*r*q*(1+.002*np.sin(2*np.pi*(4.1+i*.7)*q+i)) + i) for i,r in enumerate((1,1.059,1.498,1.587,2.12)))/5; x*=(q/d)**2*(.8+.2*rng.random()); x[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR)); put(fx,x,t0,g,.0,.6)
def boom(t0,g=1,f=48): 
    n=int(2.6*SR); q=np.arange(n)/SR; x=np.sin(2*np.pi*(f*q+22*(1-np.exp(-q*9))/9*3))*np.exp(-q*2.1)+filt(rng.normal(0,1,n),60,400)*np.exp(-q*16)*.7; put(fx,x*g*.55,t0,1,0,.5)
def thud(t0,g=1,pan=0):
    n=int(.5*SR); q=np.arange(n)/SR; x=np.sin(2*np.pi*62*q*(1+.4*np.exp(-q*30)))*np.exp(-q*15)+filt(rng.normal(0,1,n),90,650)*np.exp(-q*38)*1.1; put(fx,x*g*.5,t0,1,pan,.35)
def cr(src,s0,d,t0,g,pan=0,lp=None,rev=.3): x=src[int(s0*SR):int((s0+d)*SR)].copy(); x/=np.abs(x).max()+1e-6; x=filt(x,120,lp) if lp else x; x*=env(len(x),.03,min(.4,d*.4)); put(fx,x,t0,g,pan,rev)
import glob
# ---- echte Aufnahmen (alle CC0, opengameart.org)
def E(n):
    p=[q for q in glob.glob('sfx/cc0/'+n+'*')][0]; x=rd(p); k=int(np.argmax(np.abs(x)>.12)); return x[max(0,k-int(.004*SR)):]
def roh(n): return rd([q for q in glob.glob('sfx/cc0/'+n+'*')][0])
def tempo(x,r): return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)      # r<1: tiefer und laenger
def spiel(n,t0,g=.3,pan=0,rev=.25,r=1.,lo=None,hi=None,d=None,aus=.08):
    x=E(n); x=tempo(x,r) if r!=1 else x; x=filt(x,lo,hi) if lo or hi else x.copy()
    if d: x=x[:int(d*SR)]
    m=min(len(x)//2,int(aus*SR)); x[-m:]*=np.linspace(1,0,m); put(fx,x/np.abs(x).max(),t0,g,pan,rev)
def rueck(n,t1,d,g=.25,r=1.,hi=6000):
    """Rueckwaerts abgespielt, endet genau bei t1: saugt in den Schreck hinein."""
    x=tempo(E(n),r)[:int(d*SR)][::-1].copy(); x=filt(x,120,hi)*np.linspace(0,1,len(x))**2; put(fx,x/np.abs(x).max(),t1-len(x)/SR,g,0,.35)
def schloss(t0): spiel('UnlockDoor',t0-.02,.42,.05,.22); spiel('keys_01',t0-.16,.10,.15,.2); spiel('metal_hit_04',t0+.10,.10,.05,.2); thud(t0+.10,.18)
def flaeche(n,pts,g):
    x=roh(n); x=loop(x/np.sqrt((x**2).mean())*.1,N); globals()['bed']=bed+np.stack([x,np.roll(x,int(.013*SR))],1)*(lev(pts)*g)[:,None]
def hieb(t0,g=1.,art='blitz'):
    """Schreckmoment aus Schichten: Anschlag, Schrei, Metall, Tiefe, Hall. Alles beginnt auf derselben Probe."""
    a=dict(blitz=dict(js=1.,sch=.62,sr=.80,met=.42,tief=1.),stich=dict(js=.75,sch=.0,sr=1.,met=.55,tief=.8),schrei=dict(js=.85,sch=.85,sr=.66,met=.30,tief=1.))[art]
    spiel('jumpscare',t0,.95*a['js']*g,0,.45,1.,45)
    if a['sch']: spiel('scream_horror1',t0,.75*a['sch']*g,-.25,.50,a['sr'],200,7500,1.7,.7); spiel('high_pitch_scream.',t0+.012,.60*a['sch']*g,.30,.55,a['sr']*.92,250,7000,1.3,.6)
    spiel('scrape28',t0,.70*a['met']*g,.45,.5,.55,350,6500,1.1,.8); spiel('scrape29',t0+.006,.70*a['met']*g,-.45,.5,.42,250,6000,1.3,.9)
    spiel('metal_slam_01',t0,.55*g,0,.6,.7); spiel('qubodup-DoorClose02',t0,.60*g,0,.5,.62,30,1600); boom(t0,1.25*a['tief']*g,36); spiel('fern',t0,.55*a['tief']*g,0,.2,1.,24,220,3.2,1.6)
S=lambda k,f=0:CUT[k][0]+f*(CUT[k][1]-CUT[k][0])
boom(.05,.9); shimmer(1.2,2.2,.05); boom(CUT['b'][0],.5)
boom(S('d'),.8)
fc=[c for c in CL if c['src']=='f'][0]; fs=(fc['b']-fc['a'])/(fc['o']-fc['i'])
for i in range(4):
    q_=CUT['f'][0]+max(0,(.62*i+.03-fc['i'])*fs); thud(q_,.55+.1*i,-.35+.14*i); spiel(('wood_hit_05','wood_hit_09')[i%2],q_,.42+.05*i,-.35+.14*i,.5,.62,None,1500); spiel('wood_squeak_01',q_+.07,.07,-.35+.14*i,.5,.5)
cr(c1,1,1.4,CUT['f'][0]+.5,.17,-.2,1800); cr(c2,6,1.6,CUT['f'][0]+2.0,.17,.3,1800); cr(c2,14,1.2,S('e',.32),.10,.2,1400)
G=lambda u:CUT['g'][0]+u*(CUT['g'][1]-CUT['g'][0])
thud(G(.115),.30,-.3)
for u,s0,g in ((.02,5,.20),(.29,9,.19),(.64,6,.21)): cr(c1,s0,.62,G(u),g,-.1,2600); thud(G(u+.21),.22,.05)
cr(c2,20,1.5,S('h1',.4),.11,.5,1800); shimmer(S('h2'),2.2,.055,700); thud(S('h2',.8),.35,-.6); spiel('wood_misc_07',S('h2',.8),.22,-.6,.6,.7); cr(c2,30,1.3,S('h2',.55),.12,-.7,1500)
shimmer(S('i',.2),2.4,.03); boom(S('j',.35),.45)
boom(off,1.0,40); shimmer(off-1.9,1.9,.05,560); spiel('metal_slam_01',off,.26,0,.6,.6); spiel('fern',off,.40,0,.2,1.,24,220,2.6,1.4)
boom(CUT['n'][0]+.15,.55); cr(c1,13,2.4,S('o',.1),.17,.4,2400); spiel('qubodup-DoorClose06',S('o',.12),.18,.4,.6,.8,None,2500); thud(S('o',.30),.4,.3); thud(S('o',.50),.4,.1); thud(S('o',.70),.4,-.1)
put(fx,owl,CUT['p'][0]+.1,.10,.5,.7); shimmer(S('p',.32),3.0,.07); boom(S('p',.72),1.0); spiel('ghostbreath',S('p',.60),.10,.3,.7,.7,150,2600,1.8,.5)
cr(c2,40,2,S('q',.1),.10,-.3,1600); boom(S('q',.62),.6); shimmer(S('r1'),2.3,.035); boom(CUT['r2'][0],.5); boom(CUT['s'][0]+.1,.35)
cr(c1,5,2.2,S('t',.02),.15,.2,2200); h=filt(hb,30,260); put(fx,loop(h,int(9.5*SR))*np.linspace(.35,1,int(9.5*SR)),CUT['t'][0]+.5,.55,0,.1); boom(S('t',.55),.55)
ve=CUT['v'][0]; vd=3.9; boom(ve+.10*vd,1.0,44); shimmer(ve+.2*vd,.62*vd,.09,740); spiel('ghostbreath',ve+.42*vd,.20,.55,.5,.75,150,3200,1.5,.15); k=int((ve+.835*vd)*SR); fx[k:]*=0; wet[k:]*=np.exp(-np.arange(N-k)/SR*6)[:,None]; bed[k:]*=.25; hieb(ve+.84*vd,.85,'stich')
flaeche('atmoseerie01',[(0,.4),(S('d'),.7),(S('e'),.5),(CUT['g'][0],.9),(S('j'),.5),(off-.02,.9),(off,1.4),(S('p'),.8),(S('p',.7),1.3),(S('t'),.8),(ve,1.2),(ve+.83*vd,1.7),(ve+.835*vd,0),(T,0)],.5)
ir=np.stack([rng.normal(0,1,int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR*3) for _ in(0,1)],1); ir=np.stack([filt(ir[:,i],150,3200) for i in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rv=np.stack([fftconvolve(wet[:,i],ir[:,i])[:N] for i in(0,1)],1)
# Stimme
vo=np.zeros(N)
def voice_file():
    for l in VOICE['lines']:
        x=rd(f"vo/{l['id']}.wav"); a=max(0,l['off']-.05); x=x[int(a*SR):int((l['off']+l['end']-l['start']+.18)*SR)]; x*=env(len(x),.01,.08); i=int((l['start']-(l['off']-a))*SR); m=min(len(x),N-i); vo[i:i+m]+=x[:m]
voice_file(); vo=filt(vo,75); vo=vo+.25*filt(vo,None,220); e=np.sqrt(fftconvolve(vo**2,np.ones(2400)/2400,'same').clip(0)); vo=vo/np.maximum(e,.06)**.45; e2=np.sqrt(fftconvolve(vo**2,np.ones(2400)/2400,'same').clip(0)); vo*=.30/np.percentile(e2[e2>.02],80); vo=np.tanh(vo*1.15)*.80
vr=np.stack([fftconvolve(vo,ir[:,i])[:N] for i in(0,1)],1)*.035
duck=1-.45*np.clip(fftconvolve(e,np.ones(9600)/9600,'same')/.10,0,1)
GAIN=-2.3
def out(m,p):
    m=np.tanh(m*1.05); f=int(.05*SR); m[-f:]*=np.linspace(1,0,f)[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','volume=%.2fdB,alimiter=limit=0.87:level=false'%GAIN,'-ar',str(SR),p],input=m.astype(np.float32).tobytes(),check=True)
out((bed+fx+rv*.5)*duck[:,None]+vo[:,None]*.95+vr,'out/ton.wav')
print(T)
