# Audio + Timeline fuer das neue Format (Folge 22, "DIE KLINGEL").
# python3 ep22/build.py [--voice-dir ep22/voice]
# - Dialogzeilen: ElevenLabs-Datei <shot>_<i>.wav/.mp3 aus --voice-dir, sonst Platzhalter (piper)
# - Wort-Zeitstempel per faster-whisper -> Wort-fuer-Wort-Untertitel
# - Spannungs-Drone durchgehend, Raumton, Effekte (Handy-Summen, Klingel, Tippen, Glitch)
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__)); VID = os.path.dirname(HERE)
B = os.path.join(HERE, "build"); os.makedirs(os.path.join(B, "tts"), exist_ok=True)
VD = sys.argv[sys.argv.index("--voice-dir") + 1] if "--voice-dir" in sys.argv else os.path.join(HERE, "voice")
SC = json.load(open(os.path.join(HERE, "script.json")))
rng = np.random.default_rng(7)
VOICES = {"jonas": ("de_thorsten.onnx", 1.0), "mama": ("de_kerstin.onnx", 1.0)}

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x).astype(np.float32)
def norm(x, p=0.9): m = np.abs(x).max(); return (x * (p / m)).astype(np.float32) if m > 0 else x
def env(n, a, r):
    e = np.ones(n, np.float32); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def load(p):
    w = p + ".tmp.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-ac", "1", "-ar", str(SR), w], check=True)
    sr, x = wavfile.read(w); os.remove(w); return (x.astype(np.float32) / 32768).astype(np.float32)
def trim(x, thr=0.01, pad=0.04):
    i = np.where(np.abs(x) > thr)[0]
    if not len(i): return x
    a, b = max(0, i[0] - int(pad * SR)), min(len(x), i[-1] + int(pad * SR)); return x[a:b]
def reverb(x, rt=0.5, wet=0.15):
    n = int(rt * SR); ir = noise(rt) * np.exp(-t_(rt) * 6.9 / rt); ir = filt(ir, "lowpass", 4000)
    y = np.convolve(x, ir)[: len(x) + n] * 0.08; out = np.zeros(len(y), np.float32); out[: len(x)] += x
    return (out * (1 - wet) + y * wet / (np.abs(y).max() + 1e-9) * np.abs(x).max()).astype(np.float32)

def voice_line(shot, i, seg):
    for ext in ("wav", "mp3"):
        p = os.path.join(VD, f"{shot}_{i}.{ext}")
        if os.path.exists(p): x = trim(load(p)); return norm(filt(x, "highpass", 90), 0.85), True
    model, ls = VOICES[seg["v"]]; p = os.path.join(B, "tts", f"{shot}_{i}.wav")
    subprocess.run([sys.executable, "-m", "piper", "-m", os.path.join(VID, "assets", model), "-f", p, "--length-scale", str(ls)],
                   input=seg["t"].encode(), check=True, capture_output=True)
    x = trim(load(p)); return norm(reverb(filt(x, "highpass", 90), 0.4, 0.12), 0.85), False

# ---------------------------------------------------------------- Effekte
def bell(f, d, dec=2.2):
    tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * dec * m ** 0.6) for m, a in ((1, 1), (2.01, 0.35), (3.0, 0.15), (4.2, 0.08)))
    return (x * env(len(tt), 0.003, 0.05)).astype(np.float32)
def S_ding(far=True):   # Ding-Dong der Hausklingel (unten im Flur, gedaempft + Hall)
    a = bell(659.3, 1.6); b = bell(523.3, 2.2); x = np.zeros(int(2.9 * SR), np.float32); x[:len(a)] += a; i = int(0.55 * SR); x[i:i + len(b)] += b
    if far: x = reverb(filt(x, "lowpass", 1800), 1.6, 0.5)
    return norm(x, 0.5 if far else 0.6)
def S_buzz():
    d = 1.2; tt = t_(d); b = np.sin(2 * np.pi * 170 * tt) * (0.7 + 0.3 * np.sin(2 * np.pi * 340 * tt)); gate = ((tt % 0.55) < 0.32).astype(np.float32)
    x = filt((b * gate).astype(np.float32), "lowpass", 900) * env(len(tt), 0.01, 0.08); n = norm(x, 0.4)
    c = S_chime() * 0.6; out = np.zeros(max(len(n), len(c)), np.float32); out[:len(n)] += n; out[:len(c)] += c; return out
def S_chime():   # App-Hinweis (kurzes, helles Zweiton-Pling)
    x = np.zeros(int(0.8 * SR), np.float32); a = bell(1318.5, 0.5, 9); b = bell(1975.5, 0.5, 9); x[:len(a)] += a; i = int(0.11 * SR); x[i:i + len(b)] += b * 0.8
    return norm(x, 0.3)
def S_tap():
    c = filt(noise(0.02), "bandpass", [1500, 6000]) * np.exp(-t_(0.02) * 300); return norm(c, 0.25)
def S_live():   # Kamera verbindet: kurzes Rauschen + Brummen
    d = 0.9; x = filt(noise(d), "bandpass", [500, 7000]) * np.exp(-t_(d) * 5) * 0.5 + np.sin(2 * np.pi * 120 * t_(d)) * 0.08 * np.exp(-t_(d) * 2)
    return norm(x.astype(np.float32), 0.22)
def S_glitch():
    d = 0.7; x = np.zeros(int(d * SR), np.float32)
    for k in range(6):
        i = int(rng.uniform(0, d - 0.1) * SR); n = int(rng.uniform(0.02, 0.09) * SR); f = rng.uniform(300, 2200)
        x[i:i + n] += (np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * 0.4 + filt(rng.standard_normal(n).astype(np.float32), "highpass", 2000) * 0.5)[: len(x) - i]
    return norm(x, 0.4)
SFX = {"ding": S_ding, "buzz": S_buzz, "chime": S_chime, "tap": S_tap, "live": S_live, "glitch": S_glitch}

# ---------------------------------------------------------------- Musik: dunkle Spannungs-Drone (wie Referenz: laeuft durchgehend)
def drone(d):
    tt = t_(d); lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * tt)
    x = np.zeros(len(tt), np.float32)
    for f, a in ((55, 0.5), (55.4, 0.4), (82.4, 0.25), (110.2, 0.12), (164.8, 0.05)): x += (a * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6))).astype(np.float32)
    x = filt(x, "lowpass", 400) * lfo
    air = filt(noise(d), "bandpass", [300, 1200]) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * tt + 1))
    hi = np.sin(2 * np.pi * (987.8 + 3 * np.sin(2 * np.pi * 5 * tt)) * tt) * 0.012 * np.clip(np.sin(2 * np.pi * 0.04 * tt), 0, 1)   # duennes, hohes "Streicher"-Flirren
    return (x * 0.5 + air + hi).astype(np.float32)
def roomtone(d): return (filt(noise(d), "lowpass", 180) * 0.05 + filt(noise(d), "highpass", 5000) * 0.002).astype(np.float32)

# ---------------------------------------------------------------- Zeitachse bauen
lines, t = [], 0.0
shots = []
for sh in SC["shots"]:
    s0 = t; cur = t + sh.get("pre", 0.15); segs = []
    for i, seg in enumerate(sh["segs"]):
        x, real = voice_line(sh["id"], i, seg); segs.append({"v": seg["v"], "t": seg["t"], "hl": seg.get("hl", []), "s": cur, "e": cur + len(x) / SR, "real": real})
        lines.append((cur, x)); cur += len(x) / SR + SC.get("pause", 0.25)
    if sh["segs"]: cur -= SC.get("pause", 0.25)
    e = max(cur + sh.get("hold", 0.3), s0 + sh.get("dur", 0))
    shots.append({"id": sh["id"], "scene": sh["scene"], "s": s0, "e": e, "segs": segs, "sfx": sh.get("sfx", []), "noHeader": True}); t = e
total = t
N = int(total * SR) + SR
dlg = np.zeros(N, np.float32)
for st, x in lines: i = int(st * SR); dlg[i:i + len(x)] += x

# Wort-Zeitstempel
from faster_whisper import WhisperModel
wm = WhisperModel("small", compute_type="int8")
def to16(x):
    n = int(len(x) * 16000 / SR); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)
for sh in shots:
    for i, sg in enumerate(sh["segs"]):
        x = dlg[int(sg["s"] * SR): int(sg["e"] * SR)]
        res, _ = wm.transcribe(to16(x), language="de", word_timestamps=True, initial_prompt=sg["t"])
        ws = [w for r in res for w in (r.words or [])]
        toks = sg["t"].split()
        if len(ws) == len(toks): sg["words"] = [{"w": tk, "s": sg["s"] + w.start, "e": sg["s"] + w.end} for tk, w in zip(toks, ws)]
        else:   # Fallback: nach Silbenlaenge verteilen
            L = np.array([max(2, len(k)) for k in toks], float); c = np.concatenate([[0], np.cumsum(L)]) / L.sum(); d = sg["e"] - sg["s"]
            sg["words"] = [{"w": tk, "s": sg["s"] + c[j] * d, "e": sg["s"] + c[j + 1] * d} for j, tk in enumerate(toks)]

# Mischung
mix = dlg * 1.0
mus = drone(N / SR) * 0.55
for sh in shots:   # Musik unter Dialog etwas absenken, im Kaelte-Moment anschwellen
    for sg in sh["segs"]:
        a, b = int((sg["s"] - 0.2) * SR), int((sg["e"] + 0.2) * SR); mus[max(0, a):b] *= 0.6
mix += mus + roomtone(N / SR)
for sh in shots:
    for fx in sh["sfx"]:
        y = SFX[fx["n"]](); i = int((sh["s"] + fx["at"]) * SR); mix[i:i + len(y)] += y[: N - i]
mix = mix[: int(total * SR)]; mix = np.tanh(mix * 1.1) * 0.92
wavfile.write(os.path.join(B, "audio.wav"), SR, (mix * 32767).astype(np.int16))
fr = 30; envl = []
for k in range(int(total * fr) + 2):
    a = dlg[int(k / fr * SR): int((k + 1) / fr * SR)]; envl.append(float(np.sqrt((a ** 2).mean())) if len(a) else 0.0)
m = max(envl) or 1; envl = [round(v / m * 1.6, 3) for v in envl]
json.dump({"total": total, "title": SC["title"], "shots": shots, "env": envl}, open(os.path.join(B, "timeline.json"), "w"), ensure_ascii=False, indent=1)
print(f"total {total:.2f}s"); [print(f"{s['id']:6} {s['s']:6.2f}-{s['e']:6.2f}", [(w['w'], round(w['s'], 2)) for g in s['segs'] for w in g['words']]) for s in shots]
