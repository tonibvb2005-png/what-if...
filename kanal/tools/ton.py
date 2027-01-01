"""Mischt Stimmen, Geraeusche und leise Musik (alles selbst erzeugt) und fuegt sie mit dem Bild zusammen.
python3 tools/ton.py folgen/01_tattoo ZIEL.mp4"""
import json, os, subprocess, sys, wave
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
FO = os.path.basename(os.path.normpath(d)); halle = FO == "03_zweifel"
for w in json.load(open(f"{d}/story.json"))["stimmen"]:
    x = np.load(f"{b}/spur_{w}.npy")[:n].astype(float)
    if w == "C" or halle:  # kleiner, warmer Raum; in der Kirche mehr Hall
        hl, ab = (1.6, 3.6) if halle else (.5, 11); ir = rg.normal(size=int(hl*SR))*np.exp(-np.arange(int(hl*SR))/SR*ab); ir = band(ir, 200, 3500); ir /= np.sqrt((ir**2).sum()); m = 2**int(np.ceil(np.log2(n+len(ir)))); x = x+(.17 if halle else .13)*np.fft.irfft(np.fft.rfft(x, m)*np.fft.rfft(ir, m), m)[:n]
    stim += x
fx = np.zeros(n); weiss = rg.normal(size=n)
# Schritte
def schritt(): k = int(.13*SR); t = np.arange(k)/SR; return band(rg.normal(size=k), 90, 900)*np.exp(-t*42)*.8+np.sin(2*np.pi*70*t)*np.exp(-t*50)*.35
def gang(a, z, v=.07, f=5.2):
    for k in range(int(a*f/np.pi)+1, int(z*f/np.pi)+1): bei(fx, (k+.5)*np.pi/f, schritt(), v)
def grillen(a, z, v=.012):
    t = np.arange(n)/SR; return np.sin(2*np.pi*4250*t)*np.clip(np.sin(2*np.pi*17*t), 0, 1)*(np.sin(2*np.pi*.9*t) > -.1)*huell(a, z, .5, .5)*v
def voegel(zeiten):
    for a in zeiten:
        for j in range(4): k = int(.09*SR); u = np.arange(k)/k; bei(fx, a+j*.14, np.sin(2*np.pi*(3400*u*.09+500*u*u*.09*(1+j % 2)))*np.sin(np.pi*u)**2, .018)
def wind(a, z, v): return band(weiss, 120, 520)*(.6+.4*np.sin(np.arange(n)/SR*.9))*huell(a, z, .8, .8)*v
def glocke(a, f=196, v=.07): t = np.arange(int(5*SR))/SR; bei(fx, a, sum(g*np.sin(2*np.pi*f*q*t)*np.exp(-t*c) for q, g, c in ((.5, .5, .6), (1, 1, .9), (1.19, .6, 1.2), (1.5, .4, 1.5), (2, .5, 1.8), (2.74, .25, 3), (4.1, .12, 5))), v)
def knistern(a, z, v):
    kn = np.zeros(n)
    for q in rg.uniform(a, z, max(1, int((z-a)*8))): k = int(rg.uniform(.003, .012)*SR); bei(kn, q, rg.normal(size=k)*np.exp(-np.arange(k)/k*5), rg.uniform(.05, .5)**2*2)
    return band(kn, 900, 9000)*v
TON = 0; ende_t = P["dauer"]
if FO == "01_tattoo":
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
    wende = s("hand")+.9; flaeche = e("halb")
elif FO == "02_gebet":
    garten = s("c3")-.25; fx += band(weiss, 70, 210)*huell(0, garten, .1, .4)*.06
    for q in np.arange(.6, garten, 1.0): k = int(.02*SR); bei(fx, q, band(rg.normal(size=k), 1800, 5000)*np.exp(-np.arange(k)/k*6), .05)
    fx += grillen(garten, s("c5")-.15)+grillen(s("j6")-.3, s("c7")-.25); gang(garten, wort("c3", "Aber")-.1); gang(s("j7")-.3, s("c7")-.25)
    fx += band(weiss, 45, 170)*huell(s("c5")-.3, s("j6"), .4, .5)*.4; gang(s("j8")-.35, e("c8")+1); voegel((s("j8")-.2, s("c8")+.5, e("c8")+.4)); wende = s("c7")-.2; flaeche = s("c3"); TON = -2
elif FO == "03_zweifel":
    fx += band(weiss, 60, 240)*.03; fx += wind(wort("c4", "Ein")-.1, s("l5")-.15, .12)+wind(s("c6")-.12, e("c6")+.35, .12); fx += knistern(s("c3")-.15, s("l4")-.2, .3)
    an = e("c6")+.35; k = int(.5*SR); u = np.arange(k)/k; bei(fx, an+.85, band(rg.normal(size=k), 900, 6000)*np.exp(-u*5)*np.clip(u/.05, 0, 1), .1); fx += knistern(an+.8, e("c7")+.3, .3); glocke(e("c7")+.35, 174, .06); glocke(e("c7")+2.4, 174, .045); wende = wort("l7", "Ich")-.2; flaeche = s("c3"); TON = -4
elif FO == "04_silvester":
    mitte = e("c7")+.25; g1 = (s("c5")-.2, s("j6")-.15); g2 = (s("c6")-.15, wort("c6", "Nur")-.1); stadt = 1-huell(*g1, .1, .1)-huell(*g2, .1, .1)
    fx += band(weiss, 70, 300)*.05*stadt+grillen(*g1)+grillen(*g2); gang(wort("c6", "Und")-.1, g2[1]); gang(s("c1")-.3, s("c1")+.8)
    kn = np.zeros(n)
    for a, z, r, v in ((0, mitte, 1.1, .5), (mitte, ende_t, 5, 1)):
        for q in rg.uniform(a, z, int((z-a)*r)):
            k = int(.7*SR); t = np.arange(k)/SR; bei(kn, q, (band(rg.normal(size=k), 60, 700)*np.exp(-t*9)+np.sin(2*np.pi*62*t)*np.exp(-t*13)*.7), v*rg.uniform(.04, .16))
            if rg.random() < .35:
                for h in rg.uniform(.25, .9, 16): k = int(.012*SR); bei(kn, q+h, rg.normal(size=k)*np.exp(-np.arange(k)/k*5), v*.018)
    fx += kn*stadt
    for q in range(5): glocke(mitte+.1+q*1.45, 185, .06)
    wende = mitte; flaeche = s("c4"); TON = 3
elif FO == "05_vergebung":
    fx += wind(0, ende_t, .13); voegel((s("c1")+.2, s("c2")+.6, s("c5")+.3, e("l8")+.6)); gang(wort("c3", "Er")-.1, s("l4")-.2, .05, 3.6*2); gang(wort("c4", "Und")-.2, s("l5")-.15, .06, 14)
    for q in (e("c7")+.45, e("c7")+1.85): t = np.arange(int(.9*SR))/SR; bei(fx, q, band(np.sin(2*np.pi*425*t), 300, 1200)*np.clip(t/.01, 0, 1)*np.clip((.9-t)/.01, 0, 1), .035)
    k = int(.03*SR); bei(fx, s("l8")-.42, band(rg.normal(size=k), 800, 4000)*np.exp(-np.arange(k)/k*6), .08); wende = wort("c6", "Ja")-.15; flaeche = s("c3")
elif FO == "06_leid":
    drin = 1-huell(wort("c3", "Manche")-.12, s("l4")-.15, .15, .15)-huell(wort("c5", "Am")-.1, s("l6")-.15, .15, .15)-huell(wort("c6", "Und")-.1, s("l7")-.15, .3, .3)*.7
    t = np.arange(n)/SR; brumm = sum(np.sin(2*np.pi*f*t+.8*np.sin(2*np.pi*.21*t+f))/(j+1) for j, f in enumerate((52, 104, 157)))*.011
    fx += (band(weiss, 40, 170)*.3+brumm+band(weiss, 1800, 6500)*.016+knistern(0, ende_t, .05))*drin*huell(0, ende_t, .4, .8)
    for q in (2.1, 17.0, 31.2, 39.1):
        for h in (0, .17): k = int(.16*SR); u = np.arange(k)/SR; bei(fx, q+h, np.sin(2*np.pi*58*u)*np.exp(-u*26), .09)
    fx += wind(wort("c3", "Manche")-.1, s("l4")-.15, .16)+wind(wort("c5", "Am")-.1, s("l6")-.15, .16); wende = wort("c6", "Und")-.1; flaeche = s("c3"); TON = -1
elif FO == "07_sonntag":
    for q in np.arange(.15, s("c2"), 1.5): glocke(q, 208, .035); glocke(q+.72, 262, .022)
    for q in np.arange(e("j8")+.2, e("j8")+3.6, .75): glocke(q, 208 if int(q*4) % 2 else 262, .05)
    voegel((1.6, s("j3")+.2, s("j5")+.3, s("j7")+.4)); fx += knistern(s("c4")-.2, s("j5")-.15, .26); gang(e("j8")+.2, e("j8")+2.1)
    wende = wort("c5", "Jeden")-.2; flaeche = s("c4")-.2; TON = 1
elif FO == "08_vergeben":
    t = np.arange(n)/SR; fx += (band(weiss, 250, 1100)*(.5+.5*np.sin(2*np.pi*.27*t))**2*.075+band(weiss, 900, 3200)*(.5+.5*np.sin(2*np.pi*.27*t-.9))**4*.03)*huell(0, ende_t, .5, 1); fx += grillen(0, s("c3")-.2)*.4+wind(s("c3")-.2, s("l4")-.15, .1); voegel((s("c1")+.3, s("c5")+1.2))
    k = int(.35*SR); u = np.arange(k)/SR; bei(fx, wort("l8", "Auch")-.15, band(rg.normal(size=k), 120, 1400)*np.exp(-u*24)+np.sin(2*np.pi*88*u)*np.exp(-u*20)*.5, .2); wende = wort("l8", "Auch")-.2; flaeche = s("c3"); TON = -3
elif FO == "09_gott":
    fx += wind(0, ende_t, .1)+band(weiss, 50, 160)*.04
    for q in (wort("c2", "Aber")+1.35, s("c8")+1.1): k = int(1.1*SR); u = np.arange(k)/SR; bei(fx, q, sum(np.sin(2*np.pi*f*u) for f in (2093, 2637, 3136))*np.exp(-u*4)*np.clip(u/.05, 0, 1), .006)
    wende = s("c6")-.2; flaeche = s("c2"); TON = 2
elif FO == "10_himmel":
    kue = huell(s("l2")-.2, wort("l2", "Aber")-.12, .15, .2); fx += wind(0, ende_t, .13)*(1-kue)+knistern(s("l2")-.2, wort("l2", "Aber")-.1, .12)
    k0 = np.zeros(n)
    for q in rg.uniform(s("l2"), wort("l2", "Aber")-.2, 40): k = int(.05*SR); u = np.arange(k)/SR; bei(k0, q, np.sin(2*np.pi*(rg.uniform(180, 380)+2600*u)*u)*np.exp(-u*60), .03)
    fx += k0; glocke(.5, 165, .035); glocke(e("l7")+.5, 196, .06); glocke(e("l7")+2.6, 196, .045); wende = wort("c3", "Aber")-.15; flaeche = s("c2")-.2; TON = -5
# Musik: melancholisches, weich gespieltes Klavier mit viel Raum, darunter leise Streicherflaeche (a-Moll, am Ende nach C-Dur)
mus = np.zeros(n+4*SR); hz = lambda m: 440*2**((m+TON-69)/12)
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
takt = 4.2; a, i = -.02, {"03_zweifel": 2, "05_vergebung": 4, "06_leid": 1, "08_vergeben": 4, "09_gott": 2, "10_himmel": 6}.get(FO, 0)
while a < P["dauer"]:
    rest = a >= wende-.6; bass, beg, mel = (E[min(3, max(0, int(round((a-wende)/takt))))] if rest else A[i % 8]); schlag = takt/4
    taste(a, bass[0], .085); taste(a+schlag*.5, bass[1], .045)
    for j, m in enumerate(beg): taste(a+schlag*(1+j), m, .034)
    if a > 2: [taste(a+schlag*q, m, .062) for q, m in mel]
    if a > flaeche: streicher(a, a+takt, (bass[1], *beg[:2]), .05 if not rest else .075)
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
