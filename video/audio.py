"""Procedural sound design for 'POV: You're escaping East Berlin' (64 s).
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

# ------------------------------------------------------------------ wind ambience
w = lp_fft(noise(N), 380, 1)
gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * T) * np.sin(2 * np.pi * 0.031 * T + 1)
w2 = bp_fft(noise(N), 900, 1.2) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * T + 2))
wind = (w + w2) * gust
wind /= np.abs(wind).max()
wind_env = 0.16 * (1 - 0.6 * sstep(50.3, 50.5, T) * (1 - sstep(52, 55, T))) * (1 - sstep(62.5, 64, T)) * sstep(0, 1.0, T)
L += wind * wind_env; R += np.roll(wind, 4000) * wind_env

# ------------------------------------------------------------------ music: drone pad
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

drone = pad([73.42, 110.0, 174.61, 146.83], N, 700)  # D minor-ish
dr_env = (0.10 + 0.10 * sstep(7, 15, T) + 0.08 * sstep(25, 27, T)) * sstep(0, 2.5, T) * (1 - sstep(50.25, 50.4, T))
L += drone * dr_env * 0.9; R += np.roll(drone, 800) * dr_env * 0.9

# low string-like rise into the flare
rise = pad([36.71, 73.42], N, 400) * sstep(21.5, 25.1, T) * (1 - sstep(25.15, 25.4, T)) * 0.25
L += rise; R += rise

# title "braam" hit
def braam(n, f=36.71):
    t = t_axis(n)
    s = pad([f, f * 2, f * 3.0, f * 4.76], n, 1200) * np.exp(-t / 1.6)
    s += np.sin(2 * np.pi * f * t) * np.exp(-t / 1.2)
    return s * np.minimum(1, t / 0.01)
add(braam(idx(4.5)), 0.25, 0.55, 0, 0.3)
add(braam(idx(5.0), 29.14), 56.9, 0.5, 0, 0.4)

# ------------------------------------------------------------------ pulse ostinato + drums (19.6 → 50.2)
def pluck(f, dur=0.22):
    n = idx(dur); t = t_axis(n)
    s = (saw(f, n) + 0.5 * saw(f * 2, n, 0.003)) * np.exp(-t / 0.07)
    return lp_fft(s, 1200, 1)

def kick(dur=0.5, f0=95, f1=42):
    n = idx(dur); t = t_axis(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)

def tick():
    n = idx(0.05); return hp_fft(noise(n), 6000) * np.exp(-t_axis(n) / 0.012)

bpm = 120; beat = 60 / bpm
notes = [73.42, 73.42, 87.31, 73.42, 65.41, 73.42, 87.31, 98.0]
t = 19.6; i = 0
while t < 50.2:
    intensity = 0.5 + 0.25 * (t > 25.2) + 0.25 * (t > 30.8)
    add(pluck(notes[i % 8]), t, 0.16 * intensity, -0.2 if i % 2 else 0.2)
    if i % 2 == 0 and t > 25.2: add(kick(), t, 0.42 * intensity)
    if i % 4 == 2 and t > 30.8: add(kick(0.7, 70, 35), t, 0.3, 0, 0.2)
    if t > 30.8: add(tick(), t + beat / 4, 0.05, 0.4 if i % 2 else -0.4)
    t += beat / 2; i += 1

# ------------------------------------------------------------------ heartbeat (7.8 → 19.5)
def thump(gain=1.0):
    n = idx(0.25); tt = t_axis(n)
    s = np.sin(2 * np.pi * 48 * tt) * np.exp(-tt / 0.06) + 0.4 * np.sin(2 * np.pi * 75 * tt) * np.exp(-tt / 0.03)
    return lp_fft(s, 200) * gain
t = 7.8
while t < 19.4:
    bpmh = 95 + 50 * (t - 7.8) / 11.6
    g = 0.5 + 0.5 * sstep(14, 16, t)
    add(thump(), t, 0.65 * g); add(thump(0.7), t + 0.16, 0.65 * g)
    t += 60 / bpmh

# ------------------------------------------------------------------ searchlight hum swell (passes over at ~16.4)
hum = lp_fft(noise(N), 160, 2) + 0.3 * np.sin(2 * np.pi * 120 * T)
hum_env = 0.25 * np.exp(-((T - 16.4) / 1.1) ** 2)
L += hum * hum_env; R += hum * hum_env

# ------------------------------------------------------------------ foley
def crunch(dur=0.09, fc=2500):
    n = idx(dur); tt = t_axis(n)
    return bp_fft(noise(n), fc, 1.0) * env_ar(n, 0.004, 0.03)

def thud(dur=0.4, fc=180):
    n = idx(dur); return lp_fft(noise(n), fc, 2) * env_ar(n, 0.003, 0.08) * 3

def scrape(dur=0.6):
    n = idx(dur); tt = t_axis(n)
    return bp_fft(noise(n), 1800, 0.8) * np.sin(np.pi * tt / dur) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * tt))

# climbing the first wall
add(scrape(0.5), 4.3, 0.25, 0.2); add(scrape(0.6), 5.0, 0.22, -0.2); add(thud(0.3), 4.35, 0.25)
add(thud(0.5, 140), 6.75, 0.55); add(crunch(0.15, 1500), 6.78, 0.4)
add(thud(0.4), 15.0, 0.35); add(crunch(0.2, 1300), 15.02, 0.25)  # drop to the sand

# footsteps (match camera bob: steps at n / 2.6 s)
STEP_HZ = 2.6
for s0, s1 in [(19.8, 24.5), (27.9, 39.5)]:
    n0 = int(np.ceil(s0 * STEP_HZ)); n1 = int(s1 * STEP_HZ)
    for n in range(n0, n1 + 1):
        tt = n / STEP_HZ
        add(crunch(0.1, 1800 + rng.uniform(-300, 300)), tt, 0.30, 0.25 if n % 2 else -0.25)
        add(thud(0.15, 220), tt, 0.18)
# brother's steps, a bit softer and offset
for s0, s1 in [(19.7, 24.6), (26.2, 34.9)]:
    tt = s0
    while tt < s1:
        add(crunch(0.08, 2200), tt + 0.11, 0.1, -0.5); tt += 1 / (STEP_HZ * 1.15)

# trip wire twang
n = idx(0.9); tt = t_axis(n)
tw = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in [(620, 0.3), (1340, 0.15), (2210, 0.08)])
add(tw, 24.55, 0.18, 0.1, 0.2)

# flare: pop, whistle, fizz
add(kick(0.4, 180, 60), 25.2, 0.5, 0.4, 0.4)
n = idx(1.5); tt = t_axis(n)
fsw = 700 + 1300 * (tt / 1.5) ** 0.6
wh = np.sin(2 * np.pi * np.cumsum(fsw) / SR) * np.exp(-tt / 0.9) * np.minimum(1, tt / 0.05)
wh += bp_fft(noise(n), 3000, 0.8) * 0.3 * np.exp(-tt / 0.7)
add(wh, 25.25, 0.12, 0.3, 0.3)
fizz = hp_fft(noise(N), 3500) * (0.5 + 0.5 * (rng.random(N) > 0.997))
fz_env = 0.02 * sstep(26.3, 27, T) * (1 - sstep(49.8, 50.3, T))
L += fizz * fz_env * 0.6; R += fizz * fz_env

# siren (two-tone sweep, distant)
sirf = 520 + 260 * (0.5 - 0.5 * np.cos(2 * np.pi * T / 3.2))
sir = np.sin(2 * np.pi * np.cumsum(sirf) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(sirf) / SR)
sir_env = 0.05 * sstep(26.0, 28.5, T) * (1 - sstep(50.2, 50.35, T))
sir = lp_fft(sir, 1600)
L += sir * sir_env * 0.7; R += sir * sir_env * 0.4
BUS_REV += sir * sir_env * 1.2

# dog barks
def bark():
    n = idx(0.22); tt = t_axis(n)
    f = 420 * np.exp(-tt / 0.25)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + noise(n) * 0.5
    s = bp_fft(s, 900, 1.0)
    return s * env_ar(n, 0.008, 0.06)
for tb in [28.6, 28.95, 31.9, 32.25, 35.4, 35.7, 38.8, 39.15, 41.0, 41.3]:
    add(bark(), tb, 0.22, -0.6, 0.6)
for tb in [26.8, 27.1, 27.35, 30.2, 30.5, 33.8, 34.05, 34.3, 36.2, 37.6, 37.85]:  # kennel dog, closer
    add(bark(), tb, 0.3, -0.25, 0.4)

# patrol jeep engine (drives in from the right 27-37.5, idles after)
eng_f = 38 + 14 * sstep(27, 29, T) * (1 - sstep(36.5, 37.5, T))
eng = np.sign(np.sin(2 * np.pi * np.cumsum(eng_f) / SR)) * 0.5 + lp_fft(noise(N), 300, 1) * 0.6
eng = lp_fft(eng, 500, 2)
eng_env = 0.10 * sstep(26.6, 28.5, T) * (1 - sstep(49.9, 50.3, T)) * (0.6 + 0.4 * (1 - sstep(37, 38, T)))
L += eng * eng_env * 0.5; R += eng * eng_env

# patrol footsteps on the road before the alarm (distant, crunchy)
tt = 0.6
while tt < 24:
    add(crunch(0.07, 1600), tt, 0.035, 0.3); tt += 0.62

# West traffic at the end: soft car passes
for tp in [46.2, 52.8, 57.5, 61.0]:
    n = idx(3.0); x = t_axis(n)
    s_ = lp_fft(noise(n), 700, 1) * np.exp(-((x - 1.5) / 0.6) ** 2)
    add(s_, tp, 0.08, 0.5 if tp % 2 > 1 else -0.5, 0.2)

# gunshots + impacts
SHOTS = [31.0, 31.55, 32.4, 33.25, 35.9, 37.0, 38.3, 42.3, 43.6]
def gunshot():
    n = idx(1.2); tt = t_axis(n)
    crack = noise(n) * np.exp(-tt / 0.006)
    body = lp_fft(noise(n), 900, 1) * np.exp(-tt / 0.05) * 2
    boom = np.sin(2 * np.pi * 55 * tt) * np.exp(-tt / 0.12)
    s = crack * 1.0 + body + boom * 0.8
    return s
def ricochet():
    n = idx(0.45); tt = t_axis(n)
    f = 3200 * np.exp(-tt / 0.35) + 900
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.15) * np.minimum(1, tt / 0.003)
for i, ts in enumerate(SHOTS):
    add(gunshot(), ts, 0.55, 0.5, 0.9)
    if ts > 42: add(ricochet(), ts + 0.05, 0.16, 0.2, 0.3); add(crunch(0.1, 3500), ts + 0.05, 0.4)
    else: add(thud(0.25, 400), ts + 0.06, 0.45, -0.2 if i % 2 else 0.3); add(crunch(0.12, 1200), ts + 0.06, 0.3)

# ladder: placing + rung knocks
def knock(f=210):
    n = idx(0.18); tt = t_axis(n)
    return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.7 * tt)) * np.exp(-tt / 0.035) + bp_fft(noise(n), 1500, 1) * np.exp(-tt / 0.01)
add(knock(170), 35.45, 0.45, -0.1); add(knock(190), 35.55, 0.3, -0.1)
for k in range(4):
    add(scrape(0.25), 35.6 + k * 0.32, 0.12, -0.1)
add(knock(160), 36.9, 0.5, -0.1); add(knock(240), 36.98, 0.25, -0.1)
for k in range(6):
    add(knock(230 + 10 * k), 37.05 + k * 0.28, 0.18, -0.1)
for k in range(7):
    tt = 39.6 + (k + 0.62) * 4.6 / 7
    add(knock(200 + 7 * k), tt, 0.35, 0.15 if k % 2 else -0.15)
# pulled up + cloth
add(scrape(0.9), 44.5, 0.25); add(thud(0.3, 160), 45.3, 0.4)

# "That's the West": warm major swell
west = pad([73.42, 110.0, 146.83, 185.0, 220.0], idx(5.0), 1500)
west *= np.sin(np.pi * np.minimum(1, t_axis(len(west)) / 5.0)) ** 2
add(west, 45.3, 0.22, 0, 0.3)

# jump: whoosh, impact, silence, ringing
n = idx(0.8); tt = t_axis(n)
wo = bp_fft(noise(n), 800, 0.6) * (tt / 0.8) ** 2
add(wo, 49.6, 0.6)
add(thud(0.8, 120), 50.35, 1.3); add(kick(0.8, 70, 30), 50.35, 0.9); add(crunch(0.3, 1000), 50.37, 0.6)
n = idx(4.0); tt = t_axis(n)
add(np.sin(2 * np.pi * 3950 * tt) * np.exp(-tt / 1.3) * np.minimum(1, tt / 0.2), 50.45, 0.035)

# ending piano
def piano(f, dur=3.5):
    n = idx(dur); tt = t_axis(n)
    s = sum(a * np.sin(2 * np.pi * f * h * tt) * np.exp(-tt / (1.4 / h)) for h, a in [(1, 1), (2, 0.4), (3, 0.18), (4, 0.08)])
    return s * np.minimum(1, tt / 0.004)
mel = [(51.8, 293.66), (52.55, 349.23), (53.3, 440.0), (54.2, 392.0), (55.0, 349.23), (55.8, 293.66),
       (57.0, 146.83), (57.0, 220.0), (58.4, 261.63), (59.2, 349.23), (60.0, 293.66), (61.4, 146.83), (61.4, 220.0)]
for tm, f in mel: add(piano(f), tm, 0.12, 0.0, 0.5)
endpad = pad([73.42, 110.0, 146.83, 174.61], idx(12.0), 600)
endpad *= sstep(0, 3, t_axis(len(endpad))) * (1 - sstep(10.5, 12.0, t_axis(len(endpad))))
add(endpad, 52.0, 0.09, 0, 0.2)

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
