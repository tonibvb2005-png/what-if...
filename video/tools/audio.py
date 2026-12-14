"""Mixes voice-over lines, a synthesized sad piano/strings bed and simple SFX.
Usage: python3 audio.py plan.json out.wav
plan = {duration, lines:[{file, start}], sfx:[{type, at}], music:{bpm, key}}"""
import json, subprocess, sys
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: nr = max(1, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e


def piano(f, dur, vel=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for h, amp in [(1, 1), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06), (6, 0.03)]:
        fh = f * h * (1 + 0.0004 * h * h)
        out += amp * np.sin(2 * np.pi * fh * t) * np.exp(-t * (1.2 + h * 0.9))
    out *= env(n, 0.004, 0.08)
    return out * vel


def pad(freqs, dur, vol=0.08):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ph = rng.random() * 6.28
            out += np.sin(2 * np.pi * (f + det) * t + ph) + 0.3 * np.sin(4 * np.pi * (f + det) * t + ph)
    k = np.minimum(1, np.minimum(t / 1.2, (dur - t) / 1.2))
    return out * k * vol / len(freqs)


def reverb(x, secs=2.6, mix=0.32):
    n = int(secs * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[:int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    wet = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[:len(x)]
    return x * (1 - mix) + wet * mix * 1.4


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)



# ---------- realistic SFX helpers ----------
def spec(x, gain_fn):
    """Filter by multiplying the spectrum with gain_fn(freqs)."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * gain_fn(f), len(x))


def band(x, lo, hi, slope=0.0):
    """Smooth band-pass (+ optional pink-ish tilt: slope=0.5 -> 1/sqrt(f))."""
    def g(f):
        f = np.maximum(f, 1.0)
        hp = 1 / np.sqrt(1 + (lo / f) ** 4); lp = 1 / np.sqrt(1 + (f / hi) ** 4)
        return hp * lp * (1000 / f) ** slope
    return spec(x, g)


def norm(x, peak):
    m = np.abs(x).max()
    return x / m * peak if m > 0 else x


def room(x, secs=0.9, mix=0.22):
    return reverb(x, secs, mix)


def add(out, x, st):
    if st >= len(out): return
    e = min(len(out), st + len(x)); out[st:e] += x[:e - st]


def music(dur, bpm=72, mood='sad'):
    # A minor: Am – F – C – G, arpeggiated piano + string pad
    beat = 60 / bpm
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bass = [45, 41, 48, 43]
    n = int((dur + 3) * SR); out = np.zeros(n)
    bar = beat * 4; t = 0.0; i = 0
    while t < dur + 1:
        ch = prog[i % 4]
        pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2] + 12]
        for j, m in enumerate(pat):
            st = int((t + j * beat / 2) * SR)
            p = piano(midi(m), 2.4, 0.16 + 0.04 * (j == 0))
            add(out, p, st)
        st = int(t * SR); b = piano(midi(bass[i % 4]), bar + 0.5, 0.3)
        add(out, b, st)
        pd = pad([midi(m) for m in ch], bar + 0.6, 0.05 + min(0.05, i * 0.006))
        add(out, pd, st)
        t += bar; i += 1
    if mood == 'tense':
        tt = np.arange(n) / SR
        out += (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt)) * 0.05 * np.minimum(1, tt / 3)
        for k in range(int(dur / (beat * 2))):
            st = int(k * beat * 2 * SR); m = int(0.25 * SR); x = np.arange(m) / SR
            add(out, np.sin(2 * np.pi * 48 * x) * np.exp(-x * 14) * 0.25 * min(1, k / 6), st)
    return reverb(out)[:int(dur * SR)]


def sfx(kind):
    if kind == 'beep':  # heart monitor, 4 beeps
        out = np.zeros(int(3.2 * SR))
        for k in range(4):
            n = int(0.11 * SR); t = np.arange(n) / SR
            b = np.sin(2 * np.pi * 1180 * t) * env(n, 0.003, 0.02) * 0.18
            s = int(k * 0.8 * SR); out[s:s + n] += b
        return out
    if kind == 'buzz':  # phone vibration
        out = np.zeros(int(2.0 * SR))
        for k in range(2):
            n = int(0.5 * SR); t = np.arange(n) / SR
            b = np.sign(np.sin(2 * np.pi * 150 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)) * env(n, 0.02, 0.05) * 0.12
            s = int(k * 0.8 * SR); out[s:s + n] += b
        return out
    if kind == 'boom':  # deep cinematic hit, clean (no noise burst)
        n = int(2.8 * SR); t = np.arange(n) / SR
        f = 48 * np.exp(-t * 2.2) + 30
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5)
        x += 0.35 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * np.exp(-t * 4)
        x *= env(n, 0.004, 0.3)
        return norm(room(x, 1.8, 0.25), 0.6)
    if kind == 'whoosh':
        n = int(0.9 * SR); t = np.arange(n) / SR
        nz = rng.standard_normal(n)
        sm = np.convolve(nz, np.ones(30) / 30, 'same')
        return sm * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
    if kind == 'door':  # door latch + short swing
        return sfx('creak')
    if kind == 'rain':  # steady rain outside: soft pink wash + individual droplets, no hiss
        n = int(5.0 * SR); t = np.arange(n) / SR
        wash = band(rng.standard_normal(n), 250, 3500, 0.5)
        wash *= 1 + 0.15 * np.sin(2 * np.pi * 0.23 * t + 1) + 0.1 * np.sin(2 * np.pi * 0.61 * t)
        drops = np.zeros(n)
        for at in rng.uniform(0, 5.0, 900):
            k = int(at * SR); m = int(0.012 * SR)
            if k + m >= n: continue
            tt = np.arange(m) / SR
            drops[k:k + m] += np.sin(2 * np.pi * rng.uniform(1800, 4200) * tt) * np.exp(-tt * rng.uniform(300, 700)) * rng.uniform(0.2, 1)
        drops = band(drops, 700, 6000)
        x = norm(wash, 1) * 0.7 + norm(drops, 1) * 0.45
        x *= np.minimum(1, np.minimum(t / 0.8, (t[-1] - t) / 1.0))
        return norm(x, 0.09)
    if kind == 'doorbell':  # two-tone house chime with room
        out = np.zeros(int(2.6 * SR))
        for k, f in enumerate([659.3, 523.3]):
            n = int(1.6 * SR); t = np.arange(n) / SR
            b = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 4) + 0.12 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7))
            b *= np.exp(-t * 2.2) * env(n, 0.002)
            s0 = int(k * 0.6 * SR); out[s0:s0 + n] += b
        return norm(room(out, 1.0, 0.25), 0.22)
    if kind == 'heartbeat':
        out = np.zeros(int(3.6 * SR))
        for k in range(4):
            for j, g in enumerate([1.0, 0.7]):
                n = int(0.18 * SR); t = np.arange(n) / SR
                b = np.sin(2 * np.pi * 52 * t) * np.exp(-t * 22) * 0.6 * g
                s = int((k * 0.9 + j * 0.22) * SR); out[s:s + n] += b
        return out
    if kind == 'car':  # car passing at night: engine harmonics + tyre roll, pitch drops as it passes
        n = int(3.0 * SR); t = np.arange(n) / SR
        u = t / t[-1]
        dop = 1.06 - 0.12 / (1 + np.exp(-(u - 0.5) * 12))
        f0 = 34 * (1 + 0.15 * u) * dop
        ph = 2 * np.pi * np.cumsum(f0) / SR
        eng = sum(np.sin(h * ph + rng.random() * 6) / h ** 0.9 * (1 + 0.2 * np.sin(h * 0.7 * t)) for h in range(1, 14))
        eng = band(eng, 30, 900)
        tyre = band(rng.standard_normal(n), 60, 1400, 0.6)
        x = norm(eng, 1) * 0.6 + norm(tyre, 1) * 0.5
        x *= (1 / (1 + ((u - 0.5) * 3.5) ** 2))
        return norm(x, 0.35)
    if kind == 'thud':  # dull body impact
        n = int(1.0 * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 6) + 42) / SR) * np.exp(-t * 7)
        x += band(rng.standard_normal(n), 80, 700) * np.exp(-t * 25) * 0.25
        return norm(room(x, 0.8, 0.2), 0.55)
    if kind == 'siren':  # distant German police two-tone horn ("Martinshorn"), with street echo
        n = int(4.5 * SR); t = np.arange(n) / SR
        f = np.where((t % 1.3) < 0.65, 440.0, 587.3)
        f = np.convolve(f, np.ones(400) / 400, 'same') * (1 + 0.004 * np.sin(2 * np.pi * 0.4 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(h * ph) / h for h in range(1, 9))
        x = band(x, 300, 2200)
        x *= np.minimum(1, np.minimum(t / 1.2, (t[-1] - t) / 1.2))
        return norm(room(x, 2.2, 0.45), 0.07)
    if kind == 'creak':  # front door: latch click, then a soft wooden creak as it swings open
        n = int(1.4 * SR); t = np.arange(n) / SR
        out = np.zeros(n)
        m = int(0.03 * SR); tt = np.arange(m) / SR
        out[:m] += band(rng.standard_normal(m), 1500, 6000) * np.exp(-tt * 260) * 0.8
        out[:m] += np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 120) * 0.6
        # stick-slip pulses through a wooden resonance
        rate = 55 + 25 * np.sin(np.pi * np.clip((t - 0.15) / 0.9, 0, 1))
        pulses = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0).astype(float)
        cr = band(pulses * (0.6 + 0.4 * rng.random(n)), 400, 1400)
        cr *= np.clip((t - 0.15) / 0.1, 0, 1) * np.clip((1.1 - t) / 0.3, 0, 1)
        out += norm(cr, 1) * 0.25
        return norm(room(out, 0.7, 0.2), 0.3)
    if kind == 'dispatch':  # incoming emergency call in a control room: two soft alert tones, twice
        out = np.zeros(int(2.0 * SR))
        for k, f in enumerate([880.0, 660.0, 880.0, 660.0]):
            n = int(0.16 * SR); t = np.arange(n) / SR
            b = (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t)) * env(n, 0.004, 0.03)
            s0 = int((k * 0.2 + (k // 2) * 0.45) * SR); out[s0:s0 + n] += b
        return norm(room(out, 0.6, 0.15), 0.16)
    if kind == 'alarm':  # second line lights up: urgent fast triple beep, twice
        out = np.zeros(int(1.8 * SR))
        for k in range(6):
            n = int(0.07 * SR); t = np.arange(n) / SR
            b = np.sign(np.sin(2 * np.pi * 1320 * t)) * 0.5 + np.sin(2 * np.pi * 1320 * t) * 0.5
            b = band(b * env(n, 0.002, 0.01), 400, 5000)
            s0 = int((k * 0.11 + (k // 3) * 0.45) * SR); out[s0:s0 + n] += b
        return norm(room(out, 0.5, 0.15), 0.14)
    if kind == 'radio':  # push-to-talk: mechanical click + short burst of radio static
        n = int(0.7 * SR); t = np.arange(n) / SR
        out = np.zeros(n)
        m = int(0.02 * SR); tt = np.arange(m) / SR
        out[:m] += band(rng.standard_normal(m), 1200, 7000) * np.exp(-tt * 300)
        st = band(rng.standard_normal(n), 900, 3800) * np.clip((t - 0.03) / 0.02, 0, 1) * np.exp(-np.clip(t - 0.25, 0, None) * 14) * 0.25
        return norm(out + st, 0.22)
    if kind == 'underwater':  # muffled low rumble with rising bubbles
        n = int(4.0 * SR); t = np.arange(n) / SR
        rum = band(rng.standard_normal(n), 20, 220, 0.5)
        x = norm(rum, 1) * 0.5
        for at in rng.uniform(0.1, 3.7, 45):
            k = int(at * SR); m = int(0.05 * SR)
            if k + m >= n: continue
            tt = np.arange(m) / SR
            f = rng.uniform(300, 900) * (1 + tt * 18)
            x[k:k + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 70) * rng.uniform(0.2, 0.6)
        x = band(x, 20, 1600)
        x *= np.minimum(1, np.minimum(t / 0.4, (t[-1] - t) / 0.6))
        return norm(x, 0.22)
    if kind == 'fire':  # big vehicle fire: low roar + wood/metal crackles
        n = int(4.0 * SR); t = np.arange(n) / SR
        roar = band(rng.standard_normal(n), 40, 500, 0.6) * (1 + 0.3 * np.sin(2 * np.pi * 0.7 * t) + 0.2 * np.sin(2 * np.pi * 1.9 * t))
        cr = np.zeros(n)
        for at in rng.uniform(0, 3.9, 260):
            k = int(at * SR); m = int(0.006 * SR)
            if k + m >= n: continue
            cr[k:k + m] += rng.standard_normal(m) * rng.uniform(0.2, 1)
        cr = band(cr, 800, 7000)
        x = norm(roar, 1) * 0.6 + norm(cr, 1) * 0.5
        x *= np.minimum(1, np.minimum(t / 0.5, (t[-1] - t) / 0.8))
        return norm(room(x, 1.2, 0.2), 0.3)
    if kind == 'wrench':  # workshop: two bursts of an air impact wrench
        out = np.zeros(int(1.6 * SR))
        for k, d in enumerate([0.45, 0.35]):
            n = int(d * SR); t = np.arange(n) / SR
            b = np.sign(np.sin(2 * np.pi * 28 * t)) * 0.5 + band(rng.standard_normal(n), 900, 5000) * 0.5
            b = band(b, 120, 6000) * env(n, 0.01, 0.04)
            s0 = int((k * 0.7) * SR); out[s0:s0 + n] += b
        return norm(room(out, 0.9, 0.25), 0.22)
    return np.zeros(1)


def place(buf, x, at, gain=1.0):
    s = int(at * SR)
    if s >= len(buf): return
    e = min(len(buf), s + len(x)); buf[s:e] += x[:e - s] * gain


def main():
    plan = json.load(open(sys.argv[1]))
    dur = plan['duration']; n = int(dur * SR)
    voice = np.zeros(n)
    for ln in plan['lines']:
        place(voice, load(ln['file']), ln['start'])
    fx = np.zeros(n)
    for s in plan.get('sfx', []):
        place(fx, sfx(s['type']), s['at'], s.get('gain', 1.0))
    m = plan.get('music', {})
    # music: {off: true} -> no music bed (the user adds a TikTok sound on upload)
    mus = np.zeros(n) if m.get('off') else music(dur, m.get('bpm', 72), m.get('mood', 'sad'))
    # duck music under voice (simple envelope follower)
    lv = np.abs(voice); win = int(0.25 * SR)
    follow = np.convolve(lv, np.ones(win) / win, 'same')
    duck = 1 - 0.45 * np.clip(follow / (follow.max() + 1e-9) * 4, 0, 1)
    fade = np.minimum(1, np.minimum(np.arange(n) / (0.4 * SR), (n - np.arange(n)) / (1.2 * SR)))
    mix = voice * 1.0 + mus * 0.55 * duck * fade + fx
    mix = np.tanh(mix * 1.1) / 1.1
    st = np.stack([mix, mix], 1).astype(np.float32)
    tmp = sys.argv[2] + '.raw'
    st.tofile(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp,
                    '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), sys.argv[2]], check=True)
    import os; os.remove(tmp)
    if len(sys.argv) > 3:  # lip-sync envelope of the voice, 30 fps
        hop = SR // 30
        rms = np.array([np.sqrt((voice[i:i + hop * 2] ** 2).mean()) for i in range(0, len(voice), hop)])
        ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
        e = np.clip(rms / ref, 0, 1)
        e = np.convolve(e, [0.25, 0.5, 0.25], 'same')
        json.dump([round(float(x), 2) for x in e], open(sys.argv[3], 'w'))


if __name__ == '__main__':
    main()
