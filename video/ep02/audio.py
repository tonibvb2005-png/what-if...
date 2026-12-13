"""Procedural sound design for 'POV: You volunteered to save Chernobyl' (64 s).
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
INT = sstep(3.9, 4.6, T) * (1 - sstep(50.3, 50.45, T))   # interior mask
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

# ------------------------------------------------------------------ exterior: wind, fire roar, helicopter
w = lp_fft(noise(N), 300, 1); w /= np.abs(w).max()
stereo(w, 0.13 * EXT * sstep(0, 0.8, T) * (1 - sstep(62.5, 64, T)))
roar = lp_fft(noise(N), 160, 2) + 0.3 * bp_fft(noise(N), 700, 1.5); roar /= np.abs(roar).max()
roar_env = EXT * (0.22 * (T < 10) + 0.12 * (T >= 10)) * (1 - sstep(62, 64, T)) * sstep(0, 0.8, T)
stereo(roar * roar_env, 1.0, 5000)
# crackles
for k in range(500):
    tm = rng.uniform(0, 64)
    if EXT[min(idx(tm), N - 1)] < 0.5: continue
    n = idx(0.02); c = hp_fft(noise(n), 2500) * np.exp(-t_axis(n) / 0.004)
    add(c, tm, rng.uniform(0.02, 0.07) * (1.0 if tm < 10 else 0.6), rng.uniform(-0.7, 0.7))
# helicopter: rotor thump ~ 4.6 Hz, distant at start, passes overhead in the ending
def rotor(n, rate=4.6):
    tt = t_axis(n); ph = (tt * rate) % 1
    blade = np.exp(-ph / 0.05)
    body = lp_fft(noise(n), 250, 2) * blade * 3 + 0.4 * np.sin(2 * np.pi * 52 * tt) * blade
    turb = bp_fft(noise(n), 1400, 1.2) * 0.15
    return body + turb
heli = rotor(N); heli /= np.abs(heli).max()
heli_env = EXT * (0.10 * (T < 5) + (T > 50) * (0.06 + 0.22 * np.exp(-((T - 56.5) / 3.0) ** 2))) * (1 - sstep(62.5, 64, T))
pan_h = np.clip((T - 56.5) / 6, -1, 1)
L += heli * heli_env * np.sqrt((1 - pan_h) / 2) * 1.2; R += heli * heli_env * np.sqrt((1 + pan_h) / 2) * 1.2
# distant siren
sw = 620 + 180 * np.sin(2 * np.pi * 0.25 * T)
siren = np.sin(2 * np.pi * np.cumsum(sw) / SR); siren = lp_fft(siren, 1500, 1)
stereo(siren * 0.025 * EXT * (1 - sstep(62, 64, T)), 1.0, 9000)
# heavy door + bang into the building
n = idx(1.2); dr = lp_fft(noise(n), 600, 1) * np.exp(-t_axis(n) / 0.25) + 0.6 * np.sin(2 * np.pi * 64 * t_axis(n)) * np.exp(-t_axis(n) / 0.3)
add(dr / np.abs(dr).max(), 3.7, 0.5, 0, 0.5)

# ------------------------------------------------------------------ interior room tone
hum = np.sin(2 * np.pi * 50 * T) + 0.5 * np.sin(2 * np.pi * 100 * T) + 0.25 * np.sin(2 * np.pi * 150 * T)
rt = lp_fft(noise(N), 220, 2); rt /= np.abs(rt).max()
stereo((hum * 0.035 + rt * 0.09) * INT, 1.0, 2000)
# distant metal groans of the building
for tm in [9.2, 18.4, 27.6, 33.0, 44.0]:
    n = idx(2.5); tt = t_axis(n)
    f = 70 + 25 * np.sin(2 * np.pi * 0.6 * tt)
    s = bp_fft(saw(1, n) * 0 + np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.5 * noise(n) * 0.2), 140, 1) * np.sin(np.pi * tt / 2.5) ** 2
    add(s, tm, 0.12, rng.uniform(-0.5, 0.5), 0.8)
# drips
for k in range(140):
    tm = rng.uniform(4.6, 50.2)
    n = idx(0.12); tt = t_axis(n); f = rng.uniform(900, 1800) * (1 + 2 * np.exp(-tt / 0.01))
    d = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.03)
    add(d, tm, rng.uniform(0.02, 0.06), rng.uniform(-0.8, 0.8), 0.6)
# steam hiss near pipes
hiss = hp_fft(noise(N), 3000) * 0.5; hiss /= np.abs(hiss).max()
stereo(hiss * INT * 0.02 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * T)), 1.0, 1500)

# ------------------------------------------------------------------ Geiger counter (rate follows doseRate)
def dose(t):
    if t < 4.0 or t >= 50.4: return 2.1
    s = lambda a, b, x: float(sstep(a, b, np.array([x]))[0])
    return 3 + 41 * s(6, 30, t) - 22 * s(43, 50, t)
tm = 0.0
while tm < 63.5:
    rate = 1.5 + dose(tm) * 1.6
    tm += rng.exponential(1 / rate)
    n = idx(0.006); c = hp_fft(noise(n), 3000) * np.exp(-t_axis(n) / 0.0012)
    g = 0.09 if 4.0 < tm < 50.4 else 0.035
    add(c, tm, g, 0.15)

# ------------------------------------------------------------------ breathing through the respirator
def breath(dur, fc, inhale=True):
    n = idx(dur); tt = t_axis(n)
    e = np.sin(np.pi * tt / dur) ** 2
    return bp_fft(noise(n), fc, 1.4) * e
tm = 4.6
while tm < 50.2:
    fast = 0.62 if (tm > 43.0) else (0.8 if 16.9 < tm < 24 or 31 < tm < 42.6 else 1.0)
    add(breath(1.0 * fast, 700), tm, 0.06, 0)
    add(breath(1.3 * fast, 450), tm + 1.2 * fast, 0.05, 0)
    tm += 3.0 * fast

# ------------------------------------------------------------------ footsteps
def splash(fc=900, dur=0.35):
    n = idx(dur); tt = t_axis(n)
    s = bp_fft(noise(n), fc, 0.8) * np.exp(-tt / 0.09) + 0.4 * lp_fft(noise(n), 300) * np.exp(-tt / 0.15)
    return s
def step_c(dur=0.12):
    n = idx(dur); tt = t_axis(n)
    return lp_fft(noise(n), 1800) * np.exp(-tt / 0.02) + 0.5 * np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.03)
# stairs down and up (concrete)
for tm in np.arange(4.7, 7.4, 0.48): add(step_c(), tm, 0.22, 0.1, 0.4)
for tm in np.arange(48.3, 50.3, 0.3): add(step_c(), tm, 0.25, 0.1, 0.4)
# wading
for a, b, per in [(7.4, 22.4, 1 / 1.7), (24.4, 30.8, 1 / 1.7), (43.4, 45.2, 1 / 2.6), (45.2, 48.2, 1 / 2.6)]:
    tm = a; k = 0
    while tm < b:
        add(splash(rng.uniform(700, 1100)), tm, 0.16 * (1.25 if per < 0.5 else 1.0), -0.15 if k % 2 else 0.15, 0.5)
        add(splash(rng.uniform(800, 1200)), tm + per * 0.45 + 0.07, 0.08, rng.uniform(-0.7, 0.7), 0.6)  # colleagues
        tm += per; k += 1
# water swish while standing at the valves
sl = lp_fft(noise(N), 500, 2); sl /= np.abs(sl).max()
stereo(sl * 0.05 * (sstep(7, 8, T) * (1 - sstep(48, 48.4, T))) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * T)), 1.0, 2500)

# ------------------------------------------------------------------ flashlight dies / shake / comes back
n = idx(0.5); tt = t_axis(n)
buzz = np.sign(np.sin(2 * np.pi * 120 * tt)) * (np.sin(2 * np.pi * 23 * tt) > 0) * np.exp(-tt / 0.3)
add(lp_fft(buzz, 3000), 16.4, 0.05, 0.3)
def click():
    n = idx(0.03); return hp_fft(noise(n), 1500) * np.exp(-t_axis(n) / 0.004)
add(click(), 16.9, 0.25, 0.3)
for tm in np.arange(22.75, 23.45, 0.07):  # shaking rattle
    n = idx(0.04); add(bp_fft(noise(n), 2600, 2) * np.exp(-t_axis(n) / 0.01), tm, 0.12, 0.3)
add(click(), 23.5, 0.3, 0.3)
# heartbeat in the dark
def thump():
    n = idx(0.25); tt = t_axis(n)
    return np.sin(2 * np.pi * 48 * tt) * np.exp(-tt / 0.06) + 0.4 * np.sin(2 * np.pi * 75 * tt) * np.exp(-tt / 0.03)
tm = 16.95
while tm < 23.4:
    add(thump(), tm, 0.32); add(thump(), tm + 0.22, 0.22); tm += 0.62

# ------------------------------------------------------------------ valves
def groan(dur, f0, f1, gain):
    n = idx(dur); tt = t_axis(n)
    f = np.linspace(f0, f1, n) * (1 + 0.04 * np.sin(2 * np.pi * 7 * tt))
    s = saw(1, n) * 0
    ph = np.cumsum(f) / SR
    s = (2 * (ph % 1) - 1) * (0.6 + 0.4 * (rng.random(n) > 0.6))
    s = bp_fft(s, (f0 + f1), 0.7) * np.sin(np.pi * np.minimum(tt / dur, 1)) ** 0.6
    return s / (np.abs(s).max() + 1e-9) * gain
for tm in [31.3, 32.4, 33.9, 34.6, 35.3, 36.0]:  # strained, not moving
    add(groan(0.5, 95, 80, 0.12), tm, 1.0, -0.1, 0.5)
n = idx(0.5); clang = sum(np.sin(2 * np.pi * f * t_axis(n)) * np.exp(-t_axis(n) / d) for f, d in [(310, 0.3), (760, 0.15), (1430, 0.08)])
add(clang * 0.3, 36.8, 1.0, 0, 0.8)
add(groan(2.4, 70, 140, 0.18), 36.85, 1.0, -0.1, 0.5)   # turning
add(groan(1.5, 85, 150, 0.16), 40.9, 1.0, 0.2, 0.5)
add(clang * 0.22, 42.4, 1.0, 0.2, 0.8)
# rushing water / vortex
gur = bp_fft(noise(N), 380, 1.0) * (1 + 0.6 * np.sin(2 * np.pi * 3.1 * T) * np.sin(2 * np.pi * 0.7 * T))
gur /= np.abs(gur).max()
stereo(gur * 0.16 * sstep(37, 40, T) * (1 - sstep(45.1, 45.25, T)) + gur * 0.08 * sstep(45.2, 45.4, T) * (1 - sstep(50.2, 50.4, T)), 1.0, 3000)

# ------------------------------------------------------------------ music
drone = pad([55.0, 82.41, 110.0, 130.81], N, 500)  # A minor
dr_env = (0.08 + 0.07 * sstep(8, 20, T) + 0.06 * sstep(28, 31, T)) * sstep(0, 2.0, T) * (1 - sstep(50.3, 50.45, T))
stereo(drone * dr_env, 1.0, 700)
def braam(n, f=27.5):
    tt = t_axis(n)
    s = pad([f, f * 2, f * 3.0, f * 4.76], n, 1100) * np.exp(-tt / 1.6)
    s += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 1.2)
    return s * np.minimum(1, tt / 0.01)
add(braam(idx(4.0)), 0.3, 0.5, 0, 0.3)
add(braam(idx(3.0), 32.7), 31.0, 0.32, 0, 0.3)   # stuck
add(braam(idx(3.0), 27.5), 45.2, 0.45, 0, 0.3)   # hard cut
add(braam(idx(5.0), 24.5), 56.9, 0.45, 0, 0.4)   # end card
def pluck(f, dur=0.22):
    n = idx(dur); tt = t_axis(n)
    s = (saw(f, n) + 0.5 * saw(f * 2, n, 0.003)) * np.exp(-tt / 0.07)
    return lp_fft(s, 1100, 1)
def kick(dur=0.5, f0=95, f1=42):
    n = idx(dur); tt = t_axis(n)
    f = f1 + (f0 - f1) * np.exp(-tt / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.18)
notes = [55.0, 55.0, 65.41, 55.0, 49.0, 55.0, 65.41, 73.42]
tm = 24.4; i = 0
while tm < 50.3:
    if 36.8 < tm < 37.6 or 42.4 < tm < 43.2 or 45.0 < tm < 45.4: tm += 0.25; i += 1; continue
    fast = tm > 43.2
    inten = 0.5 + 0.25 * (tm > 30.8) + 0.3 * fast
    add(pluck(notes[i % 8]), tm, 0.13 * inten, -0.2 if i % 2 else 0.2)
    if i % 2 == 0 and tm > 28.2: add(kick(), tm, 0.35 * inten)
    tm += 0.25 if not fast else 0.2; i += 1
# rising tension in the stair climb, then white-out whoosh
rise = pad([55.0, 110.0, 164.8], N, 800) * sstep(46.5, 50.3, T) * (1 - sstep(50.3, 50.45, T)) * 0.22
stereo(rise, 1.0, 400)
n = idx(2.5); tt = t_axis(n)
whoosh = bp_fft(noise(n), 1200, 0.6) * np.minimum(1, tt / 1.0) ** 2 * np.exp(-np.maximum(0, tt - 1.0) / 0.25)
add(whoosh / np.abs(whoosh).max(), 48.9, 0.35, 0, 0.4)
n = idx(5.0); ring = np.sin(2 * np.pi * 3520 * t_axis(n)) * np.exp(-t_axis(n) / 1.6)
add(ring, 50.4, 0.03, 0)
# ending piano
def piano(f, dur=3.5):
    n = idx(dur); tt = t_axis(n)
    s = sum(a * np.sin(2 * np.pi * f * h * tt) * np.exp(-tt / (1.4 / h)) for h, a in [(1, 1), (2, 0.4), (3, 0.18), (4, 0.08)])
    return s * np.minimum(1, tt / 0.004)
mel = [(51.6, 220.0), (52.4, 261.63), (53.2, 329.63), (54.1, 293.66), (55.0, 261.63), (55.9, 220.0),
       (57.0, 110.0), (57.0, 164.81), (58.4, 196.0), (59.2, 261.63), (60.0, 220.0), (61.4, 110.0), (61.4, 164.81)]
for tm, f in mel: add(piano(f), tm, 0.12, 0.0, 0.5)
endpad = pad([55.0, 82.41, 110.0, 130.81], idx(12.0), 600)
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
