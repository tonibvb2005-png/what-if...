"""Schneidet eigene/jesus.mp3, jonas.mp3 bzw. lena.mp3 in Einzelsaetze und misst die Wortzeiten (pip install faster-whisper).
Aufruf: python3 tools/schnitt.py folgen/01_tattoo   -> eigene/<id>.wav + eigene/worte.json"""
import difflib, json, re, subprocess, sys, wave
import numpy as np
from faster_whisper import WhisperModel
d = sys.argv[1]; story = json.load(open(f"{d}/story.json")); SR = 48000; worte = {}
DATEI = {k: v for k, v in {"J": "jonas", "L": "lena", "C": "jesus"}.items() if k in story["stimmen"]}; norm = lambda w: re.sub(r"\W", "", w.lower())
def pcm(f, sr): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True, check=True).stdout, np.float32).copy()
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
for wer, datei in DATEI.items():
    f = f"{d}/eigene/{datei}.mp3"; a = pcm(f, SR)
    seg, _ = m.transcribe(pcm(f, 16000), language="de", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    hw = [w for s in seg for w in s.words]; zl = [z for z in story["zeilen"] if z["wer"] == wer and not z.get("aus")]; soll = [(z["id"], w) for z in zl for w in z["text"].split()]
    x, y, t = [norm(w.word) for w in hw], [norm(w) for _, w in soll], []
    # Erkannte Woerter dem Skript zuordnen; anders getrennte Woerter ("schief geht") teilen sich ihre Zeit
    for op, i, j, k, l in difflib.SequenceMatcher(None, y, x, False).get_opcodes():
        if op == "equal": t += [[w.start, w.end] for w in hw[k:l]]; continue
        print("Abweichung:", datei, y[i:j], "->", x[k:l])
        if op == "insert": continue
        assert l > k, f"{datei}: {y[i:j]} fehlt in der Aufnahme"
        g = np.cumsum([0]+[len(v)+1 for v in y[i:j]]); u, v = hw[k].start, hw[l-1].end
        t += [[u+(v-u)*g[n]/g[-1], u+(v-u)*g[n+1]/g[-1]] for n in range(j-i)] if l-k != j-i else [[w.start, w.end] for w in hw[k:l]]
    # Stille ab .28 s: Wortgrenzen dort exakt an den Ton legen
    r = np.sqrt(np.convolve(a**2, np.ones(960)/960, "same"))[::480]; laut = r > 10**(-40/20); st, i = [], 0
    while i < len(laut):
        if not laut[i]:
            j = i
            while j < len(laut) and not laut[j]: j += 1
            if j-i >= 28: st.append((i/100, j/100))
            i = j
        else: i += 1
    ende = len(a)/SR
    if not laut[:5].any(): st = st or [(0, 0)]
    for s, e in st:
        mitte = (s+e)/2; k = min(range(len(t)+1), key=lambda k: abs((0 if k == 0 else t[k-1][1])-s)+abs((ende if k == len(t) else t[k][0])-e))
        if k > 0: t[k-1][1] = s
        if k < len(t): t[k][0] = e
    n = 0
    for z in zl:
        c = len(z["text"].split()); q = t[n:n+c]; vor = t[n-1][1] if n else 0; nach = t[n+c][0] if n+c < len(t) else ende
        s = max(q[0][0]-.06, (vor+q[0][0])/2 if n else 0); e = min(q[-1][1]+.22, (nach+q[-1][1])/2 if n+c < len(t) else ende); n += c
        p = a[int(s*SR):int(e*SR)].copy(); k = min(len(p)//4, int(.012*SR)); p[:k] *= np.linspace(0, 1, k); k = int(.06*SR); p[-k:] *= np.linspace(1, 0, k)
        with wave.open(f"{d}/eigene/{z['id']}.wav", "wb") as w: w.setparams((1, 2, SR, 0, "NONE", "")); w.writeframes((np.clip(p, -1, 1)*32767).astype("<i2").tobytes())
        worte[z["id"]] = [[round(u-s, 3), round(v-s, 3)] for u, v in q]
json.dump(worte, open(f"{d}/eigene/worte.json", "w"))
