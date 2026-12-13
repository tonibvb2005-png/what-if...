"""Procedural sound design for 'POV: You're the radio operator on the Titanic' (64 s).
Writes a 48 kHz stereo WAV. Timings match scene.js."""
import sys
import wave
import numpy as np

SR = 48000
DUR = 64.0
N = int(SR * DUR)
rng = np.random.default_rng(1)
L = np.zeros(N); R = np.zeros(N)
BUS_REV = np.zeros(N)  # mono send to reverb


def t_axis(n): return np.arange(n) / SR
def idx(t): return int(t * SR)


def add(sig, t0, gain=1.0, pan=0.0, rev=0.0):
    i0 = idx(t0)
    if i0 >= N: return
    sig = sig[: N - i0] * gain
    gl, gr = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    L[i0:i0 + len(sig)] += sig * gl
    R[i0:i0 + len(sig)] += sig * gr
    if rev: BUS_REV[i0:i0 + len(sig)] += sig * rev


def lp_fft(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    return np.fft.irfft(X, len(x))


def hp_fft(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    with np.errstate(divide='ignore'):
        X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X, len(x))


def bp_fft(x, f0, q=2.0):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    bw = f0 / q
    X *= np.exp(-0.5 * ((f - f0) / bw) ** 2)
    return np.fft.irfft(X, len(x))


def env_ar(n, a, r):
    t = t_axis(n)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / r)


def noise(n): return rng.standard_normal(n)


def sstep(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)


T = t_axis(N)
import re, os
T_IN, T_OUT, T_B2, T_B3, T_B4 = 4.4, 46.6, 49.5, 52.35, 54.95
INT = sstep(T_IN - 0.05, T_IN + 0.15, T) * (1 - sstep(T_OUT - 0.05, T_OUT + 0.02, T))
EXT = 1 - INT

def saw(f, n, detune=0.0):
    ph = np.cumsum(np.full(n, f * (1 + detune)) / SR)
    return 2 * (ph % 1) - 1

def pad(freqs, n, cutoff=900):
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.004, 0.0, 0.005):
            s += saw(f, n, d)
    s = lp_fft(s, cutoff, 2)
    return s / np.abs(s).max()

def stereo(sig, gain, delay=3000):
    global L, R
    L += sig * gain; R += np.roll(sig, delay) * gain

def norm(x): return x / (np.abs(x).max() + 1e-9)

# ------------------------------------------------------------------ morse schedule (parsed from story.js so picture and sound match)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'story.js')).read()
KEYING = [(float(a), float(b), c, float(u)) for a, b, c, u in re.findall(r"\[([\d.]+),\s*([\d.]+),\s*'([A-Z ]+)',\s*([\d.]+)\]", src.split('export const KEYING')[1])]
MORSE = {'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..'}
def morse_events(t0, t1, text, u):
    ev = []; tt = t0
    for word in text.split(' '):
        for ch in word:
            for sym in MORSE[ch]:
                d = (1 if sym == '.' else 3) * u; ev.append((tt, tt + d)); tt += d + u
            tt += 2 * u
        tt += 4 * u
    return [e for e in ev if e[0] < t1]
EVENTS = [e for k in KEYING for e in morse_events(*k)]

# ------------------------------------------------------------------ exterior A: the ship under way, calm sea
hiss = bp_fft(noise(N), 700, 0.6) + 0.5 * lp_fft(noise(N), 200, 2); hiss = norm(hiss)
stereo(hiss * 0.12 * (T < T_IN) * sstep(0, 0.8, T), 1.0, 4000)                    # bow wash along the hull
wind = norm(lp_fft(noise(N), 500, 1)); stereo(wind * 0.08 * (T < T_IN), 1.0, 7000)  # apparent wind at 22 knots
eng = np.sin(2 * np.pi * 31 * T) + 0.6 * np.sin(2 * np.pi * 62 * T + 1) + 0.3 * lp_fft(noise(N), 90, 2) * 8
eng_env = 0.05 * (T < T_IN) + 0.04 * INT * (1 - sstep(5.5, 8.5, T))
stereo(eng * eng_env, 1.0, 600)
# the iceberg: grinding along the starboard side (outside loud, then a muffled shudder inside)
n = idx(3.6); tt = t_axis(n)
grind = bp_fft(noise(n), 260, 0.7) * (1 + 0.8 * np.sin(2 * np.pi * 7 * tt) * np.sin(2 * np.pi * 1.3 * tt))
grind += 0.6 * lp_fft(noise(n), 90, 2) * 4
grind = norm(grind) * np.sin(np.pi * np.clip(tt / 3.6, 0, 1)) ** 0.7
add(grind * (t_axis(n) < 1.35), 3.0, 0.32, 0.4)
add(lp_fft(grind, 400, 2) * (t_axis(n) >= 1.35), 3.0, 0.5, 0.2, 0.3)
add(norm(lp_fft(noise(idx(1.6)), 120, 2)) * env_ar(idx(1.6), 0.05, 0.5), 4.8, 0.4, 0, 0.3)  # the shudder

# ------------------------------------------------------------------ radio room ambience
rt = norm(lp_fft(noise(N), 250, 2)); stereo(rt * 0.05 * INT, 1.0, 2000)
hum = np.sin(2 * np.pi * 100 * T) * 0.4 + np.sin(2 * np.pi * 50 * T)
pw = np.ones(N); pw = pw - 0.58 * sstep(32.8, 35.0, T) - 0.12 * sstep(40, 46, T)
stereo(hum * 0.012 * INT * pw, 1.0, 300)
# steam blowing off from the funnels (deafening outside, a roar through the walls)
steam = norm(bp_fft(noise(N), 1800, 0.5) + 0.7 * bp_fft(noise(N), 600, 0.6))
steam_env = INT * sstep(8.0, 10.0, T) * (1 - sstep(26, 30, T)) * (0.07 + 0.02 * np.sin(2 * np.pi * 0.3 * T))
stereo(lp_fft(steam, 900, 2) * steam_env, 1.4, 1500)
# wall clock
tm = 4.5
while tm < T_OUT:
    n = idx(0.03); c = bp_fft(noise(n), 3200, 3) * np.exp(-t_axis(n) / 0.004)
    add(c, tm, 0.10, -0.3, 0.2); tm += 1.0
# electric buzz when the lights fail
buzz = norm(np.sign(np.sin(2 * np.pi * 100 * T)) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * T)))
stereo(lp_fft(buzz, 2500, 1) * 0.02 * INT * sstep(32.8, 33.2, T) * (1 - sstep(35.2, 36, T)), 1.0, 200)

# ------------------------------------------------------------------ the transmitter: rotary spark buzz while the key is down
spark_tone = saw(500, N) * 0.6 + saw(1000, N, 0.002) * 0.3 + hp_fft(noise(N), 3000) * 0.6
spark_tone = bp_fft(spark_tone, 1100, 0.5)
gate = np.zeros(N)
for a, b in EVENTS:
    i0, i1 = idx(a), idx(b); gate[i0:i1] = 1
ramp = np.convolve(gate, np.ones(idx(0.004)) / idx(0.004), 'same')
stereo(norm(spark_tone) * ramp * 0.16, 1.0, 400)
for a, b in EVENTS:  # key clicks
    n = idx(0.015); c = hp_fft(noise(n), 1500) * np.exp(-t_axis(n) / 0.003)
    add(c, a, 0.08, -0.2); add(c, b, 0.05, -0.2)
# the reply from the Carpathia in the headphones: thin tone with static (21.6-24.2)
rep = morse_events(21.7, 24.1, 'CQD OM COMING', 0.06)
for a, b in rep:
    n = idx(b - a); tt = t_axis(n); add(np.sin(2 * np.pi * 820 * tt) * np.minimum(1, tt / 0.004), a, 0.025, 0.6)
stat = norm(hp_fft(noise(N), 2500)); stereo(stat * 0.012 * sstep(21.5, 21.8, T) * (1 - sstep(24.0, 24.4, T)), 1.0, 100)

# ------------------------------------------------------------------ foley
def scratch(dur):
    n = idx(dur); tt = t_axis(n); e = 0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt) ** 2
    return bp_fft(noise(n), 4500, 1.5) * e
add(scratch(2.4), 4.9, 0.05, 0.3); add(scratch(2.1), 21.9, 0.06, 0.3)
def creak(dur, f0, f1):
    n = idx(dur); tt = t_axis(n); f = np.linspace(f0, f1, n) * (1 + 0.05 * np.sin(2 * np.pi * 9 * tt))
    ph = np.cumsum(f) / SR; s = (2 * (ph % 1) - 1) * (0.6 + 0.4 * (rng.random(n) > 0.7))
    return norm(bp_fft(s, (f0 + f1), 0.8)) * np.sin(np.pi * np.minimum(tt / dur, 1)) ** 0.5
add(creak(0.7, 220, 160), 10.3, 0.08, -0.6, 0.3); add(creak(0.6, 200, 150), 35.5, 0.08, -0.6, 0.3)  # door
for tm in [10.55, 10.95, 35.75, 36.15]:  # the Captain's steps
    n = idx(0.12); add(lp_fft(noise(n), 900) * np.exp(-t_axis(n) / 0.02), tm, 0.18, -0.5, 0.3)
# distress rockets fired from the bridge (muffled bang + crackle)
for tm in [24.6, 27.0, 29.3]:
    n = idx(1.6); tt = t_axis(n)
    bang = lp_fft(noise(n), 300, 2) * np.exp(-tt / 0.25) + 0.5 * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt / 0.2)
    add(norm(bang), tm, 0.32, 0.3, 0.6)
    for k in range(12): add(hp_fft(noise(idx(0.01)), 2000) * 0.5, tm + 0.35 + rng.uniform(0, 0.8), 0.02, rng.uniform(-0.5, 0.8))
# the list: hull groans, the pencil rolls and drops, the cup slides
for tm, f0 in [(30.1, 70), (31.6, 60), (34.0, 55), (38.6, 50), (41.8, 48), (43.5, 45)]:
    add(creak(2.2, f0, f0 * 0.7), tm, 0.22, 0.1, 0.6)
n = idx(1.9); roll = bp_fft(noise(n), 2500, 1.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t_axis(n)))
add(roll, 30.3, 0.03, -0.2)
n = idx(0.25); add(sum(np.sin(2 * np.pi * f * t_axis(n)) * np.exp(-t_axis(n) / d) for f, d in [(2300, 0.05), (3900, 0.03)]), 32.35, 0.06, -0.5)
n = idx(2.5); add(bp_fft(noise(n), 1800, 1.5) * np.sin(np.pi * t_axis(n) / 2.5), 30.5, 0.02, 0.3)
# lifebelt: cloth + cork rustle
add(bp_fft(noise(idx(1.5)), 1500, 0.8) * np.sin(np.pi * t_axis(idx(1.5)) / 1.5), 41.4, 0.06, 0)
add(bp_fft(noise(idx(0.9)), 1100, 0.8) * np.sin(np.pi * t_axis(idx(0.9)) / 0.9), 42.3, 0.07, 0)
# water bursting in under the door
gush = norm(bp_fft(noise(N), 500, 0.6) + 0.6 * lp_fft(noise(N), 180, 2))
stereo(gush * 0.22 * sstep(44.0, 44.4, T) * INT, 1.0, 2500)

# ------------------------------------------------------------------ exterior B: the sinking, then silence
roar = norm(bp_fft(noise(N), 350, 0.5) + 0.8 * lp_fft(noise(N), 120, 2))
b1 = sstep(T_OUT, T_OUT + 0.05, T) * (1 - sstep(T_B2 - 0.1, T_B2, T))
stereo(roar * 0.3 * b1, 1.0, 3000)
for tm in [46.9, 47.8, 48.7]:
    add(creak(1.4, 45, 30), tm, 0.3, rng.uniform(-0.4, 0.4), 0.6)
for tm in [47.3, 48.2]:  # glass and fittings breaking
    for k in range(18): n = idx(0.03); add(hp_fft(noise(n), 3000) * np.exp(-t_axis(n) / 0.008), tm + rng.uniform(0, 0.5), 0.05, rng.uniform(-0.6, 0.6), 0.4)
b2 = sstep(T_B2, T_B2 + 0.05, T) * (1 - sstep(T_B3 - 0.2, T_B3, T))
stereo(lp_fft(roar, 300, 2) * 0.25 * b2, 1.0, 5000)
for tm in [49.9, 50.6, 51.4]: add(creak(2.0, 35, 22), tm, 0.35, 0, 0.8)
n = idx(2.5); crash = lp_fft(noise(n), 250, 2) * np.exp(-t_axis(n) / 0.7); add(norm(crash), 50.4, 0.45, 0, 0.6)  # the funnel falls
lap = norm(lp_fft(noise(N), 600, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.45 * T)))
stereo(lap * 0.07 * sstep(T_B2, T_B2 + 0.3, T) * (1 - sstep(62.5, 64, T)), 1.0, 6000)
seawind = norm(lp_fft(noise(N), 300, 1)); stereo(seawind * 0.05 * sstep(T_B3, T_B3 + 0.5, T) * (1 - sstep(62.5, 64, T)), 1.0, 9000)
# shaky breathing in the cold
tm = T_B2 + 0.4
while tm < 57:
    n = idx(0.9); tt = t_axis(n); e = np.sin(np.pi * tt / 0.9) ** 2 * (1 + 0.4 * np.sin(2 * np.pi * 11 * tt))
    add(bp_fft(noise(n), 900, 1.3) * e, tm, 0.05, 0); add(bp_fft(noise(idx(1.1)), 600, 1.3) * np.sin(np.pi * t_axis(idx(1.1)) / 1.1) ** 2, tm + 1.1, 0.04, 0)
    tm += 2.6
# the Carpathia's whistle, far away at dawn
n = idx(3.0); tt = t_axis(n)
horn = (saw(110, n) + 0.6 * saw(138.6, n) + 0.4 * saw(165, n)) * np.minimum(1, tt / 0.3) * np.exp(-np.maximum(0, tt - 2.2) / 0.3)
add(lp_fft(horn, 700, 2) * 0.5, 55.6, 0.07, -0.4, 0.9)

# ------------------------------------------------------------------ music
drone = pad([55.0, 82.41, 110.0, 130.81], N, 500)
dr_env = (0.05 + 0.05 * sstep(10, 16, T) + 0.05 * sstep(27, 31, T) + 0.03 * sstep(38, 44, T)) * sstep(0, 2.0, T) * (1 - sstep(T_B3 - 0.3, T_B3, T))
stereo(drone * dr_env, 1.0, 700)
def braam(n, f=27.5):
    tt = t_axis(n)
    s = pad([f, f * 2, f * 3.0, f * 4.76], n, 1100) * np.exp(-tt / 1.6)
    s += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 1.2)
    return s * np.minimum(1, tt / 0.01)
add(braam(idx(4.0)), 0.3, 0.45, 0, 0.3)
add(braam(idx(3.0), 32.7), 10.4, 0.22, 0, 0.3)      # the Captain
add(braam(idx(3.0), 24.5), 27.2, 0.3, 0, 0.3)       # "about two"
add(braam(idx(3.0), 27.5), T_OUT, 0.45, 0, 0.3)     # into the sea
add(braam(idx(5.0), 24.5), 56.9, 0.45, 0, 0.4)      # end card
def pluck(f, dur=0.22):
    n = idx(dur); tt = t_axis(n)
    s = (saw(f, n) + 0.5 * saw(f * 2, n, 0.003)) * np.exp(-tt / 0.07)
    return lp_fft(s, 1100, 1)
def kick(dur=0.5, f0=95, f1=42):
    n = idx(dur); tt = t_axis(n)
    f = f1 + (f0 - f1) * np.exp(-tt / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.18)
notes = [55.0, 55.0, 65.41, 55.0, 49.0, 55.0, 65.41, 73.42]
tm = 27.2; i = 0
while tm < T_B2:
    fast = tm > 41.0
    inten = 0.45 + 0.25 * (tm > 35.6) + 0.3 * fast
    add(pluck(notes[i % 8]), tm, 0.11 * inten, -0.2 if i % 2 else 0.2)
    if i % 2 == 0 and tm > 30.0: add(kick(), tm, 0.3 * inten)
    tm += 0.25 if not fast else 0.2; i += 1
# ending piano
def piano(f, dur=3.5):
    n = idx(dur); tt = t_axis(n)
    s = sum(a * np.sin(2 * np.pi * f * h * tt) * np.exp(-tt / (1.4 / h)) for h, a in [(1, 1), (2, 0.4), (3, 0.18), (4, 0.08)])
    return s * np.minimum(1, tt / 0.004)
mel = [(52.6, 220.0), (53.4, 261.63), (54.2, 329.63), (55.4, 293.66), (56.2, 261.63), (57.0, 110.0), (57.0, 164.81),
       (58.4, 196.0), (59.2, 261.63), (60.0, 220.0), (61.4, 110.0), (61.4, 164.81)]
for tm, f in mel: add(piano(f), tm, 0.12, 0.0, 0.5)
endpad = pad([55.0, 82.41, 110.0, 130.81], idx(12.0), 600)
endpad *= sstep(0, 3, t_axis(len(endpad))) * (1 - sstep(10.5, 12.0, t_axis(len(endpad))))
add(endpad, 52.4, 0.09, 0, 0.2)
# ------------------------------------------------------------------ reverb (FFT convolution)
irn = idx(2.8); it = t_axis(irn)
ir = noise(irn) * np.exp(-it / 0.6); ir = lp_fft(ir, 4000); ir[0] = 0
def conv(x, h):
    n = len(x) + len(h); nf = 1 << int(np.ceil(np.log2(n)))
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(h, nf), nf)[: len(x)]
wet = conv(BUS_REV, ir); wet /= np.abs(wet).max() + 1e-9
mix_rev = 0.22
L += wet * mix_rev; R += np.roll(wet, 1200) * mix_rev

# ------------------------------------------------------------------ master
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.4) / 1.4  # soft clip glue
mix *= 0.89 / np.abs(mix).max()
fade = np.ones(N); fade[-idx(1.0):] = np.linspace(1, 0, idx(1.0)); mix *= fade[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else 'audio.wav'
with wave.open(out, 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out, 'rms dB', 20 * np.log10(np.sqrt((mix ** 2).mean())))
