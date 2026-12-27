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
for w in "NJCK":
    x = np.load(f"{b}/spur_{w}.npy")[:n].astype(float)
    if w == "C":  # kleiner, warmer Raum
        ir = rg.normal(size=int(.5*SR))*np.exp(-np.arange(int(.5*SR))/SR*11); ir = band(ir, 200, 3500); ir /= np.sqrt((ir**2).sum()); m = 2**int(np.ceil(np.log2(n+len(ir)))); x = x+.13*np.fft.irfft(np.fft.rfft(x, m)*np.fft.rfft(ir, m), m)[:n]
    stim += x
fx = np.zeros(n); weiss = rg.normal(size=n)
# Schritte
def schritt(): k = int(.13*SR); t = np.arange(k)/SR; return band(rg.normal(size=k), 90, 900)*np.exp(-t*42)*.8+np.sin(2*np.pi*70*t)*np.exp(-t*50)*.35
davor = wort("damals", "Davor"); gehen = [(2.0, s("foto")-.1), (e("komm2")+.1, s("damals")+1.3), (davor-.15, e("damals")+.2), (s("kirche")-.15, s("frage")-.2)]
for a, z in gehen:
    for k in range(int(a*5.6/np.pi)+1, int(z*5.6/np.pi)+1): bei(fx, (k+.5)*np.pi/5.6, schritt(), .09)
# Benachrichtigung
t = np.arange(int(.5*SR))/SR; bei(fx, s("komm")-.12, (np.sin(2*np.pi*988*t)+.6*np.sin(2*np.pi*1319*np.maximum(t-.09, 0))*(t > .09))*np.exp(-t*11), .09)
# Seiten
for a, v in ((s("nach")+1.3, .5), (s("vers")-.38, .3)): k = int(.42*SR); u = np.arange(k)/k; bei(fx, a, band(rg.normal(size=k), 1500, 7000)*np.sin(np.pi*u)**2*(.6+.4*np.sin(u*34)), v*.12)
# Feuer: Knistern mit tiefem Rauschen
kn = np.zeros(n)
for a in rg.uniform(0, P["dauer"], int(P["dauer"]*15)): k = int(rg.uniform(.003, .016)*SR); bei(kn, a, rg.normal(size=k)*np.exp(-np.arange(k)/k*5), rg.uniform(.05, .55)**2*2)
feuer = band(kn, 700, 9000)*.55+band(weiss, 60, 420)*.16
fx += feuer*(huell(s("damals")+1.3, davor-.1, .25, .25)*.5+huell(e("damals")+.2, s("kirche")-.1, .4, .3)*.5)
# Voegel am Morgen
for a in (s("kirche")+.3, s("kirche")+2.1, s("kirche")+3.9):
    for j in range(4): k = int(.09*SR); u = np.arange(k)/k; bei(fx, a+j*.14, np.sin(2*np.pi*(3400*u*.09+500*u*u*.09*(1+j % 2)))*np.sin(np.pi*u)**2, .018)
# Musik: ruhige Flaeche mit wenigen Klaviertoenen
mus = np.zeros(n); hz = lambda m: 440*2**((m-69)/12)
def flaeche(a, z, ms, v): 
    i0, i1 = int(a*SR), min(n, int((z+1.2)*SR)); t = np.arange(i1-i0)/SR; h = np.clip(t/1.3, 0, 1)*np.clip((t[-1]-t)/1.3, 0, 1)
    for m in ms:
        for dt in (-.14, .14): f = hz(m)+dt; mus[i0:i1] += v*h*(np.sin(2*np.pi*f*t)+.28*np.sin(4*np.pi*f*t+1)+.08*np.sin(6*np.pi*f*t))/len(ms)
def taste(a, m, v): t = np.arange(int(3.2*SR))/SR; f = hz(m); bei(mus, a, sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(1.3+k*.9))/k**1.7 for k in range(1, 6))*np.clip(t/.006, 0, 1), v)
moll = [[45, 52, 60, 64], [41, 53, 60, 65], [43, 50, 59, 62], [40, 52, 59, 64]]; dur = [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 57, 60], [43, 50, 59, 62]]
licht = e("mist")+.45; dauer = 4.2; a, i = 0, 0
while a < licht-.5: z = min(a+dauer, licht); flaeche(a, z, moll[i % 4], .05); taste(a+.05, moll[i % 4][3]+12, .035); taste(a+dauer/2, moll[i % 4][2]+12, .025) if a+dauer/2 < licht else None; a, i = z, i+1
a, i = licht, 0
while a < P["dauer"]:
    z = min(a+dauer, P["dauer"]); c = dur[i % 4]; flaeche(a, z, c, .06)
    for j, m in enumerate((c[2]+12, c[3]+12, c[1]+24, c[3]+12)): taste(a+j*dauer/4, m, .034)
    a, i = z, i+1
nam = s("hand")+.75
for j, m in enumerate((72, 76, 79, 84)): taste(nam+j*.24, m, .05)
# Musik unter Sprache absenken
h = np.convolve(np.abs(stim[::480]), np.ones(40)/40, "same"); duck = np.interp(np.arange(n), np.arange(len(h))*480, 1-.45*np.clip(h/.04, 0, 1))
mix = stim+fx+mus*duck; mix *= huell(0, P["dauer"], .02, .9); mix /= max(1, np.abs(mix).max()/.95)
with wave.open(f"{b}/ton.wav", "wb") as w: w.setparams((1, 2, SR, n, "NONE", "")); w.writeframes((mix*32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{b}/bild.mp4", "-i", f"{b}/ton.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", ziel], check=True)
print(ziel)
