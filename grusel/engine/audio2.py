import numpy as np,json,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; import os; EP=os.environ['EP']; _c=json.load(open(f'ep/{EP}/cuts.json')); CL=_c['cuts']; CUT={c['src']:(min(d['a'] for d in CL if d['src']==c['src']),max(d['b'] for d in CL if d['src']==c['src'])) for c in CL}; T=_c['total']; N=int(T*SR); rng=np.random.default_rng(2)
VOICE=json.load(open(f'ep/{EP}/vo/timing.json'))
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

W=loop(w1,N); W2=loop(w2,N); t=np.arange(N)/SR; END=CL[-1]['b']
def lev(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
A=lambda k,f=0:CUT[k][0]+f*(CUT[k][1]-CUT[k][0]); B=lambda k:CUT[k][1]
WD={l['id']:l for l in VOICE['lines']}; wt=lambda k,i:WD[k]['words'][i][0]
dr=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*r*t+p))*a for f,a,r,p in((41.2,.5,.05,0),(55,.5,.07,1),(55.6,.35,.06,2),(82.7,.25,.09,3),(110.4,.12,.11,4),(116.5,.07,.08,1)))
def grund(pts,wind=.10,wald=0):
    global bed
    Lv=lev(pts); air=filt(rng.normal(0,1,N),180,520)*(.5+.5*np.sin(2*np.pi*.07*t)); bed+=np.stack([dr*.10+air*.05,dr*.10+np.roll(air,900)*.05],1)*Lv[:,None]; g=np.minimum(1,lev([(0,1),(END-.02,1),(END,.25),(T,.25)]))
    w=filt(filt(W,None,320),None,320) if not wald else W*.55+filt(W2,None,900)*.5; bed+=np.stack([w,np.roll(w,2100)],1)*wind*g[:,None]
    hum=(np.sin(2*np.pi*50*t)+.4*np.sin(2*np.pi*100*t)+.15*np.sin(2*np.pi*200*t))*.010*(not wald); bed+=hum[:,None]*g[:,None]
def shimmer(t0,d,g,f0=620):
    n=int(d*SR); q=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f0*r*q*(1+.002*np.sin(2*np.pi*(4.1+i*.7)*q+i)) + i) for i,r in enumerate((1,1.059,1.498,1.587,2.12)))/5; x*=(q/d)**2*(.8+.2*rng.random()); x[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR)); put(fx,x,t0,g,.0,.6)
def boom(t0,g=1,f=48): 
    n=int(2.6*SR); q=np.arange(n)/SR; x=np.sin(2*np.pi*(f*q+22*(1-np.exp(-q*9))/9*3))*np.exp(-q*2.1)+filt(rng.normal(0,1,n),60,400)*np.exp(-q*16)*.7; put(fx,x*g*.55,t0,1,0,.5)
def thud(t0,g=1,pan=0):
    n=int(.5*SR); q=np.arange(n)/SR; x=np.sin(2*np.pi*62*q*(1+.4*np.exp(-q*30)))*np.exp(-q*15)+filt(rng.normal(0,1,n),90,650)*np.exp(-q*38)*1.1; put(fx,x*g*.5,t0,1,pan,.35)
def cr(src,s0,d,t0,g,pan=0,lp=None,rev=.3): x=src[int(s0*SR):int((s0+d)*SR)].copy(); x/=np.abs(x).max()+1e-6; x=filt(x,120,lp) if lp else x; x*=env(len(x),.03,min(.4,d*.4)); put(fx,x,t0,g,pan,rev)

def stille(a,b,g=.12):
    """Loch vor dem Schreck: alles faellt weg."""
    e=lev([(0,1),(max(0,a-.25),1),(a,g),(b-.01,g),(b,1),(T,1)]); globals()['bed']=bed*e[:,None]
def vibr(t0,n=2):
    for i in range(n): m=int(.34*SR); q=np.arange(m)/SR; x=np.sin(2*np.pi*158*q)*(.6+.4*np.sign(np.sin(2*np.pi*31*q)))+.3*np.sin(2*np.pi*316*q); put(fx,filt(x,90,1500)*env(m,.015,.05),t0+i*.46,.20,.25,.12)
def klick(t0,g=.3,f=2400,pan=0): m=int(.05*SR); q=np.arange(m)/SR; put(fx,(filt(rng.normal(0,1,m),900,7000)*np.exp(-q*190)+.5*np.sin(2*np.pi*f*q)*np.exp(-q*120)),t0,g,pan,.2)
def _alt_schloss(t0): [klick(t0+d,g,f) for d,g,f in ((0,.30,1900),(.09,.42,1300),(.13,.20,2600))]; thud(t0+.10,.22)
def schreck(t0,g=1.):
    """Orchestraler Stich: Cluster, Rauschen, Subschlag."""
    m=int(1.9*SR); q=np.arange(m)/SR; x=sum(np.sign(np.sin(2*np.pi*f*q*(1+.006*np.sin(2*np.pi*(5+i)*q)))) for i,f in enumerate((233,247,311,330,466,494,659,699,932,988)))/10; x=filt(x,220,5200)*np.exp(-q*2.3); nz=filt(rng.normal(0,1,m),700,8000)*np.exp(-q*6)*.55; put(fx,(x*.75+nz)*np.minimum(1,q/.006),t0,.62*g,0,.55); boom(t0,1.15*g,38)
def sog(t0,d,g=.30): m=int(d*SR); q=np.arange(m)/m; put(fx,filt(rng.normal(0,1,m),300,4200)*q**3.2,t0,g,0,.3)
def fluester(t0,d,g=.10,pan=0): m=int(d*SR); q=np.arange(m)/SR; x=filt(rng.normal(0,1,m),1100,5200,3)*(.25+.75*np.abs(np.sin(2*np.pi*2.6*q+np.sin(q*5)))**2); put(fx,x*env(m,.15,.3),t0,g,pan,.8)
def atem(t0,n,g=.09,p=1.25,pan=0):
    for i in range(n): m=int(p*.42*SR); put(fx,filt(rng.normal(0,1,m),350,2100)*env(m,.2,.24),t0+i*p,g,pan,.15); m2=int(p*.46*SR); put(fx,filt(rng.normal(0,1,m2),250,1300)*env(m2,.12,.35),t0+i*p+p*.48,g*1.15,pan,.15)
def herz(t0,d,g0=.35,g1=1.,g=.5): n=int(d*SR); put(fx,loop(filt(hb,30,260),n)*np.linspace(g0,g1,n),t0,g,0,.1)
def schleif(t0,d,g=.22,lp=900): m=int(d*SR); q=np.arange(m)/SR; x=filt(rng.normal(0,1,m),70,lp)*(.55+.45*np.abs(np.sin(2*np.pi*3.1*q))); put(fx,x*env(m,.12,.2),t0,g,-.1,.3)
def piep(t0,f=1250,g=.10): m=int(.11*SR); q=np.arange(m)/SR; put(fx,np.sin(2*np.pi*f*q)*env(m,.004,.03),t0,g,.2,.25)
def glitch(t0,d=.16,g=.22): m=int(d*SR); x=np.repeat(rng.normal(0,1,m//24+1),24)[:m]*(rng.random(m//600+1).repeat(600)[:m]>.35); put(fx,x,t0,g,0,.1)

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
if EP=='2':
    grund([(0,.55),(B('b'),.7),(A('c'),.4),(A('e'),.6),(B('e'),.8),(A('g'),.35),(A('h'),.6),(B('i'),1.),(A('j'),.5),(A('k'),.7),(B('k'),.9),(A('l'),1.1),(B('l'),1.3),(A('m'),.7),(A('n'),.8),(B('n'),1.),(A('o'),.35),(A('o',.8),1.3),(A('o',.965),1.6),(END,0),(T,0)])
    boom(.05,.8); vibr(.30,1); shimmer(1.0,2.2,.05); boom(wt('b',3)-.05,.7); boom(A('c'),.25)
    spiel('keys_02',A('d',.03),.14,.1,.2); schloss(A('d',.22)); schloss(A('d',.60)); spiel('keys_03',A('d',.82),.12,.15,.2)
    boom(A('e',.30),.8); sog(A('e',.30)-.7,.7,.14); [spiel(n,A('f')+q,.34,-.15,.3,.55,60,1700,d,.25) for n,q,d in (('scrape30',.05,.85),('scrape28',.95,.75),('scrape31',1.75,.85))]; schleif(A('f'),2.6,.13); [spiel('wood_hit_09',A('f')+.62*i+.35,.26,-.1,.3,.8) for i in range(4)]; spiel('wood_squeak_01',A('f',.25),.10,.2,.3,.6); cr(c2,6,1.6,A('f',.2),.12,.2,1800)
    piep(A('g',.05),900,.04); vibr(A('g',.53),2); boom(A('g',.53),.45); atem(A('h',.35),2,.07); boom(A('i',.1),.6); shimmer(A('i',.1),2.5,.06); boom(wt('i',7)-.05,.9)
    cr(c1,13,1.8,A('j',.35),.14,.5,1800); herz(A('k'),B('m')-A('k'),.3,1.1,.55); shimmer(A('k',.2),2.3,.05,700)
    boom(A('l')+.05,1.1,40); cr(c2,14,1.5,A('l',.45),.20,-.2,2200); fluester(A('l',.4),2.4,.07,-.3); schleif(A('m',.15),1.2,.07,2500); atem(A('m'),2,.11,1.1); fluester(A('m',.3),1.6,.06,.4)
    vibr(A('n',.04),2); boom(A('n',.33),.9); shimmer(A('n',.45),2.7,.10,740); atem(A('n',.5),2,.08,1.2)
    flaeche('atmoseerie02',[(0,.4),(A('c'),.6),(A('g'),.5),(A('k'),1.1),(B('l'),1.6),(A('n'),1.),(A('o',.6),1.7),(A('o',.70),0),(T,0)],.55)
    cr(c2,30,1.4,A('o',.06),.18,.1,2000); spiel('ghostbreath',A('o',.20),.13,-.35,.7,.72,150,3000,2.,.5); boom(A('o',.45),.75,38); shimmer(A('o',.44),1.0,.10,660); spiel('qubodup-GhostMoan04',A('o',.42),.20,.2,.7,.6,40,1400,1.15,.12)
    stille(A('o',.695),A('o',.80)+.030,.0); spiel('photo',A('o',.80)+.005,.55,0,.2,1.,None,None,.30); hieb(A('o',.80)+.035,1.,'blitz')
if EP=='3':
    grund([(0,.4),(B('a'),.6),(A('b'),.5),(A('c'),.55),(A('e'),.45),(A('f'),.3),(A('f',.45),.3),(A('f',.47),1.1),(B('f'),1.3),(A('g'),.6),(A('h'),.8),(B('h'),1.),(A('i1'),.6),(B('i3'),.9),(A('j'),.6),(A('k'),.9),(A('k2'),.5),(A('l'),.55),(A('m'),.7),(B('m'),1.),(A('n'),.45),(A('n',.7),1.2),(A('n',.955),1.4),(END,0),(T,0)])
    boom(.05,.7); klick(.12,.2,900); x=int(3.4*SR); q=np.arange(x)/SR; put(fx,(np.sin(2*np.pi*100*q)+.5*np.sin(2*np.pi*200*q)+.2*np.sin(2*np.pi*300*q))*env(x,.2,.5),.1,.035,-.2,.1); shimmer(1.6,2.2,.045)
    boom(A('b')+.15,.8); schloss(A('c',.15)); klick(A('c',.55),.25,1500); klick(A('c',.62),.18,2300); piep(A('d',.36),1800,.05); piep(A('d',.62),1800,.05); vibr(A('e',.50),2); boom(A('e',.5),.5)
    x=int((B('f')-A('f'))*SR); put(fx,filt(rng.normal(0,1,x),1500,6000)*env(x,.05,.05),A('f'),.022,0,0); stille(A('f',.05),A('f',.465),.35); glitch(A('f',.45)); boom(A('f',.47),1.0,42); shimmer(A('f',.48),1.3,.10,700); stille(A('f',.72),A('f',.80),.1); glitch(A('f',.78),.18,.3); hieb(A('f',.80),.62,'stich'); flaeche('atmoseerie01',[(0,.3),(A('e'),.5),(A('f'),.3),(B('f'),1.2),(A('h'),1.),(A('j'),1.),(B('k'),1.5),(A('k2'),.3),(A('m'),1.2),(A('n',.02),.4),(A('n',.69),1.6),(A('n',.70),0),(T,0)],.55)
    [put(fx,np.sin(2*np.pi*np.cumsum(np.where((np.arange(int(.9*SR))/SR)%.9<.45,440,585))/SR)*env(int(.9*SR),.02,.05),A('g')+.9*i,.018,.4,.9) for i in range(4)]
    schloss(A('g2',.45)); boom(A('h')+.1,.8,42); herz(A('h'),B('k2')-A('h'),.25,1.1,.50); cr(c2,14,1.4,A('h',.5),.12,-.3,1600); fluester(A('h',.5),1.,.05,.4)
    klick(A('i1')+.05,.3,1700); spiel('wood_misc_07',A('i1',.5),.10,.2,.4); atem(A('i1',.2),3,.08,1.1); klick(A('i2')+.02,.1,1500); schleif(A('i3',.10),.7,.10,3200); spiel('metal_sheet_03',A('i3',.10),.05,.4,.4,1.2,1500); shimmer(A('i3',.2),1.5,.06)
    schleif(A('j',.20),1.7,.14,1500); spiel('scrape31',A('j',.20),.36,-.2,.35,.60,70,2100,1.65,.3); spiel('wood_slam_01',A('j',.80),.42,-.4,.4,.8); cr(c1,5,1.6,A('j',.25),.15,-.2,2200); shimmer(A('k')-.6,1.5,.08,640); boom(A('k',.42),1.,40); stille(A('k2'),A('k2',.42),.2); atem(A('k2'),1,.07,.8); rueck('ghostbreath',A('k2',.42),.8,.16,.8); hieb(A('k2',.43),.60,'stich')
    boom(A('l')+.1,.4); cr(c1,1,1.4,A('l',.4),.08,.3,1700); atem(A('m',.05),3,.10,1.1,-.2); cr(c2,20,1.4,A('m',.35),.12,.4,1500); boom(A('m',.6),.6,42)
    stille(A('n',.02),A('n',.40),.4); cr(c1,9,1.5,A('n',.42),.24,0,2400); spiel('scrape31',A('n',.42),.24,0,.4,.5,70,1600,1.2,.4); spiel('ghostbreath',A('n',.46),.14,.1,.7,.7,150,3000,1.1,.3); shimmer(A('n',.45),1.2,.08,700); hieb(A('n',.705),.95,'blitz'); herz(A('n',.72),1.2,.8,1.1,.5)
if EP=='4':
    af=loop(rd('sfx/amb_forest.ogg'),N); tw=rd('sfx/twig.ogg'); st=rd('sfx/steps.ogg'); bed+=np.stack([af,np.roll(af,5000)],1)*(.05*lev([(0,1),(A('g'),1),(A('g',.12),.0),(B('n'),0),(T,0)]))[:,None]
    grund([(0,.5),(B('a'),.8),(A('b'),.45),(A('c'),.35),(A('c',.6),.4),(A('c',.7),1.),(B('d'),1.1),(A('e'),.45),(A('f'),.35),(A('f',.5),.4),(A('f',.55),1.3),(B('f'),1.4),(A('g'),.2),(B('g'),.6),(A('h'),.4),(B('h'),.8),(A('i'),.5),(B('i'),.5),(A('j'),.6),(B('j'),1.1),(A('l'),.5),(B('l'),1.1),(A('m'),.6),(B('m'),1.4),(A('n'),.35),(A('n',.55),.8),(A('n',.9),1.4),(END,0),(T,0)],.12,1)
    boom(.05,.8); put(fx,owl,.6,.08,.5,.7); shimmer(1.6,2.3,.05); boom(A('a',.85),.4); boom(A('b')+.2,.7); cr(c1,1,1.2,A('b',.55),.10,.2,2000)
    piep(A('c')+.03,1500,.05); put(fx,tw/np.abs(tw).max(),A('c',.45),.18,.5,.6); boom(A('c',.72),1.,40); shimmer(A('c',.72),1.4,.09,680); piep(A('d',.62),1500,.05); boom(A('d',.63),.9,42)
    klick(A('e',.12),.12,1100); atem(A('e',.25),2,.07,1.1); piep(A('f')+.03,1500,.05); stille(A('f',.05),A('f',.48),.3); hieb(A('f',.52),.55,'stich'); flaeche('atmoseerie04',[(0,.3),(A('c',.7),.5),(B('d'),1.),(A('e'),.4),(B('f'),1.3),(A('g'),.4),(A('j'),.9),(B('l'),1.3),(B('m'),1.7),(A('n'),.7),(A('n',.86),1.7),(A('n',.87),0),(T,0)],.55); cr(c2,30,.7,A('f',.79),.22,0,2600)
    fluester(A('g',.16),1.3,.13,-.7); fluester(A('g',.55),1.2,.09,.7); boom(A('g',.17),.5,44); shimmer(A('h',.1),2.8,.05,520); boom(A('h',.80),.9,40)
    piep(A('i')+.03,1500,.05); herz(A('i'),B('l')-A('i'),.2,1.0,.5); boom(A('j',.22),.4); shimmer(A('j',.4),2.0,.08,640); boom(A('j',.62),.8,40)
    for f,s0 in ((.27,5),(.73,9)): cr(c1,s0,1.1,A('l',f),.38,-.1,3400); spiel('wood_hit_05',A('l',f)+.03,.34,-.1,.4,.75); spiel('wood_squeak_02',A('l',f)+.10,.16,-.1,.4,.55)
    fluester(A('m',.12),1.3,.12,.8); atem(A('m'),4,.10,1.05); cr(c2,6,1.2,A('m',.30),.24,-.4,2600); shimmer(A('m',.4),2.6,.10,700); boom(A('m',.70),1.,38)
    stille(A('n',.02),A('n',.12),.2); fluester(A('n',.13),2.,.10,-.6); atem(A('n',.05),4,.09,.95); boom(A('n',.14),.7,40); shimmer(A('n',.55),1.9,.11,740); fluester(A('n',.62),1.3,.13); spiel('qubodup-GhostMoan03',A('n',.60),.18,-.3,.7,.6,40,1300,1.4,.2); stille(A('n',.87),A('n',.912),.0); hieb(A('n',.912),1.,'schrei')
ab=int((END+.0)*SR); e_=np.ones(N); e_[ab:]=np.exp(-np.arange(N-ab)/SR*3.5); fx*=e_[:,None]; bed*=lev([(0,1),(T-.5,1),(T,0)])[:,None]
ir=np.stack([rng.normal(0,1,int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR*3) for _ in(0,1)],1); ir=np.stack([filt(ir[:,i],150,3200) for i in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rv=np.stack([fftconvolve(wet[:,i],ir[:,i])[:N] for i in(0,1)],1)
# Stimme
vo=np.zeros(N)
def voice_file():
    for l in VOICE['lines']:
        x=rd(f"ep/{EP}/vo/{l['id']}.wav"); a=max(0,l['off']-.05); x=x[int(a*SR):int((l['off']+l['end']-l['start']+.18)*SR)]; x*=env(len(x),.01,.08); i=int((l['start']-(l['off']-a))*SR); m=min(len(x),N-i); vo[i:i+m]+=x[:m]
voice_file(); vo=filt(vo,75); vo=vo+.25*filt(vo,None,220); e=np.sqrt(fftconvolve(vo**2,np.ones(2400)/2400,'same').clip(0)); vo=vo/np.maximum(e,.06)**.45; e2=np.sqrt(fftconvolve(vo**2,np.ones(2400)/2400,'same').clip(0)); vo*=.30/np.percentile(e2[e2>.02],80); vo=np.tanh(vo*1.15)*.80
vr=np.stack([fftconvolve(vo,ir[:,i])[:N] for i in(0,1)],1)*.035
duck=1-.45*np.clip(fftconvolve(e,np.ones(9600)/9600,'same')/.10,0,1)
GAIN=-2.3
def out(m,p):
    m=np.tanh(m*1.05); f=int(.05*SR); m[-f:]*=np.linspace(1,0,f)[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','volume=%.2fdB,alimiter=limit=0.87:level=false'%GAIN,'-ar',str(SR),p],input=m.astype(np.float32).tobytes(),check=True)
out((bed+fx+rv*.5)*duck[:,None]+vo[:,None]*.95+vr,f'out/ton{EP}.wav')
print(T)
