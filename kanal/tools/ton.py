"""Mischt Stimmen, Geraeusche und leise Musik (alles selbst erzeugt) und fuegt sie mit dem Bild zusammen.
python3 tools/ton.py folgen/01_tattoo ZIEL.mp4"""
import json, subprocess, sys, wave
import numpy as np
SR = 48000; d, ziel = sys.argv[1:3]; b = d + "/build"
P = json.load(open(f"{b}/plan.json")); Z = {z["id"]: z for z in P["zeilen"]}; n = int(P["dauer"]*SR); rg = np.random.default_rng(3)
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(F*np.clip((f-lo*.7)/(lo*.3+1), 0, 1)*np.clip((hi*1.4-f)/(hi*.4), 0, 1), len(x))
def huell(a, e, rein=.4, raus=.4):
    t = np.arange(n)/SR; return np.clip((t-a)/rein, 0, 1)*np.clip((e-t)/raus, 0, 1)
def bei(sp, t, s, v=1):
    i = int(t*SR); s = s[:max(0, n-i)]; sp[i:i+len(s)] += s*v
s = lambda k: Z[k]["start"]; e = lambda k: Z[k]["ende"]
wort = lambda k, w: next(x[1] for x in Z[k]["worte"] if x[0].startswith(w))
stim = np.zeros(n)
for w in "JC":
    x = np.load(f"{b}/spur_{w}.npy")[:n].astype(float)
    if w == "C":  # kleiner, warmer Raum
        ir = rg.normal(size=int(.5*SR))*np.exp(-np.arange(int(.5*SR))/SR*11); ir = band(ir, 200, 3500); ir /= np.sqrt((ir**2).sum()); m = 2**int(np.ceil(np.log2(n+len(ir)))); x = x+.13*np.fft.irfft(np.fft.rfft(x, m)*np.fft.rfft(ir, m), m)[:n]
    stim += x
fx = np.zeros(n); weiss = rg.normal(size=n)
# Schritte
def schritt(): k = int(.13*SR); t = np.arange(k)/SR; return band(rg.normal(size=k), 90, 900)*np.exp(-t*42)*.8+np.sin(2*np.pi*70*t)*np.exp(-t*50)*.35
davor = wort("damals", "Davor"); tat = wort("komm", "Tattoos"); feuer_an = e("damals")+.15; morgen = s("arm2")-.4; schluss = e("name")+1.0; vergangen = wort("damals", "Menschen")-.1
gehen = [(wort("frage", "eine"), tat-.2), (e("komm2")+.12, vergangen), (davor-.12, feuer_an), (morgen, schluss)]
for a, z in gehen:
    for k in range(int(a*5.2/np.pi)+1, int(z*5.2/np.pi)+1): bei(fx, (k+.5)*np.pi/5.2, schritt(), .07)
# Benachrichtigung
t = np.arange(int(.5*SR))/SR; bei(fx, tat-.2, (np.sin(2*np.pi*988*t)+.6*np.sin(2*np.pi*1319*np.maximum(t-.09, 0))*(t > .09))*np.exp(-t*11), .05)
# Seiten
for a, v in ((wort("nach", "Da")-.2, .5), (s("vers")-.35, .3)): k = int(.42*SR); u = np.arange(k)/k; bei(fx, a, band(rg.normal(size=k), 1500, 7000)*np.sin(np.pi*u)**2*(.6+.4*np.sin(u*34)), v*.12)
# Feuer: Knistern mit tiefem Rauschen
kn = np.zeros(n)
for a in rg.uniform(0, P["dauer"], int(P["dauer"]*15)): k = int(rg.uniform(.003, .016)*SR); bei(kn, a, rg.normal(size=k)*np.exp(-np.arange(k)/k*5), rg.uniform(.05, .55)**2*2)
feuer = band(kn, 700, 9000)*.55+band(weiss, 60, 420)*.16
fx += feuer*(huell(vergangen, davor-.12, .25, .25)*.5+huell(feuer_an, morgen, .8, .8)*.5)
# Voegel am Morgen
for a in (morgen+.6, morgen+3.2, morgen+6.1):
    for j in range(4): k = int(.09*SR); u = np.arange(k)/k; bei(fx, a+j*.14, np.sin(2*np.pi*(3400*u*.09+500*u*u*.09*(1+j % 2)))*np.sin(np.pi*u)**2, .018)
# Musik: melancholisches, weich gespieltes Klavier mit viel Raum, darunter leise Streicherflaeche (a-Moll, am Ende nach C-Dur)
mus = np.zeros(n+4*SR); hz = lambda m: 440*2**((m-69)/12)
def bm(t0, x, v): i = int(max(0, t0)*SR); x = x[:max(0, len(mus)-i)]; mus[i:i+len(x)] += x*v
def taste(t0, m, v):
    t = np.arange(int(5*SR))/SR; f = hz(m); y = sum(np.sin(2*np.pi*f*k*(1+.00035*k*k)*t+k)*np.exp(-t*(.55+.45*k)*(f/220)**.35)/k**2.1 for k in range(1, 7)); an = np.clip(t/.014, 0, 1)
    bm(t0+rg.uniform(-.012, .016), y*an, v*rg.uniform(.85, 1.08))
def streicher(a, z, ms, v):
    t = np.arange(int((z-a+2.4)*SR))/SR; h = np.sin(np.clip(t/2.2, 0, 1)*np.pi/2)**2*np.sin(np.clip((t[-1]-t)/2.2, 0, 1)*np.pi/2)**2; y = np.zeros(len(t))
    for m in ms:
        for c in (-6, 0, 5): f = hz(m)*2**(c/1200); ph = 2*np.pi*f*t+.9*np.sin(2*np.pi*4.6*t+c); y += sum(np.sin(k*ph)/k**1.9 for k in range(1, 6))
    bm(a, y*h/len(ms)/3, v)
# je Takt (4,8 s): Bass, Begleitung, Melodie [(Schlag, Ton)]
A = [((45, 52), (60, 64, 60), [(0, 76), (2.5, 74)]), ((41, 48), (57, 60, 57), [(0, 72), (3, 69)]), ((48, 55), (60, 64, 60), [(0, 67), (2, 72)]), ((43, 50), (59, 62, 59), [(0, 71), (3, 74)]),
     ((45, 52), (60, 64, 60), [(0, 76), (2, 79), (3, 76)]), ((41, 48), (57, 60, 57), [(0, 77), (2.5, 76)]), ((38, 45), (57, 62, 57), [(0, 74), (3, 72)]), ((40, 47), (56, 59, 56), [(0, 71)])]
E = [((41, 48), (57, 60, 57), [(0, 72), (2, 76)]), ((43, 50), (59, 62, 59), [(0, 74), (2, 79)]), ((48, 55), (60, 64, 67), [(0, 76), (2, 72)]), ((48, 55), (60, 64, 67), [(0, 79)])]
takt = 4.2; wende = s("hand")+.9; a, i = -.02, 0
while a < P["dauer"]:
    rest = a >= wende-.6; bass, beg, mel = (E[min(3, max(0, int(round((a-wende)/takt))))] if rest else A[i % 8]); schlag = takt/4
    taste(a, bass[0], .085); taste(a+schlag*.5, bass[1], .045)
    for j, m in enumerate(beg): taste(a+schlag*(1+j), m, .034)
    if a > 2: [taste(a+schlag*q, m, .062) for q, m in mel]
    if a > e("halb"): streicher(a, a+takt, (bass[1], *beg[:2]), .05 if not rest else .075)
    a += takt; i += 1
    if not rest and a > wende-takt*.55 and a < wende: a = wende
    elif not rest and a+takt > wende and a < wende: a = wende if wende-a < takt*.55 else a
ir = rg.normal(size=int(2.8*SR))*np.exp(-np.arange(int(2.8*SR))/SR*2.4); ir = band(ir, 180, 3200); ir /= np.sqrt((ir**2).sum()); m2 = 2**int(np.ceil(np.log2(len(mus)+len(ir)))); nass = np.fft.irfft(np.fft.rfft(mus, m2)*np.fft.rfft(ir, m2), m2)[:n]
mus = band(mus[:n]+.5*nass, 40, 4200)*.95
# Musik unter Sprache absenken
h = np.convolve(np.abs(stim[::480]), np.ones(40)/40, "same"); duck = np.interp(np.arange(n), np.arange(len(h))*480, 1-.35*np.clip(h/.04, 0, 1))
# zwei Fassungen: mit Musik und ohne (fuer eigene Musik in TikTok)
for name, m in ((ziel, mus*duck), (ziel.replace(".mp4", "_ohne_musik.mp4"), 0)):
    mix = (stim+fx+m)*huell(0, P["dauer"], .02, 2.2); mix /= max(1, np.abs(mix).max()/.95)
    with wave.open(f"{b}/ton.wav", "wb") as w: w.setparams((1, 2, SR, n, "NONE", "")); w.writeframes((mix*32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{b}/bild.mp4", "-i", f"{b}/ton.wav", "-c:v", "copy", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", name], check=True); print(name)
