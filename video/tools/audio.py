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
    if kind == 'boom':  # low cinematic hit
        n = int(2.5 * SR); t = np.arange(n) / SR
        f = 55 * np.exp(-t * 1.5) + 32
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * 0.55 + rng.standard_normal(n) * np.exp(-t * 18) * 0.08
    if kind == 'whoosh':
        n = int(0.9 * SR); t = np.arange(n) / SR
        nz = rng.standard_normal(n)
        sm = np.convolve(nz, np.ones(30) / 30, 'same')
        return sm * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
    if kind == 'door':
        n = int(0.6 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 90 * t) * 0.4 + rng.standard_normal(n) * 0.15) * np.exp(-t * 12)
    if kind == 'rain':
        n = int(4.5 * SR); nz = rng.standard_normal(n)
        sm = nz - np.convolve(nz, np.ones(8) / 8, 'same')
        t = np.arange(n) / SR
        return sm * 0.05 * np.minimum(1, np.minimum(t / 0.6, (t[-1] - t) / 0.8))
    if kind == 'doorbell':  # ding-dong
        out = np.zeros(int(2.2 * SR))
        for k, f in enumerate([659.3, 523.3]):
            n = int(1.4 * SR); t = np.arange(n) / SR
            b = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 2.5) * 0.22
            s = int(k * 0.55 * SR); out[s:s + n] += b
        return out
    if kind == 'heartbeat':
        out = np.zeros(int(3.6 * SR))
        for k in range(4):
            for j, g in enumerate([1.0, 0.7]):
                n = int(0.18 * SR); t = np.arange(n) / SR
                b = np.sin(2 * np.pi * 52 * t) * np.exp(-t * 22) * 0.6 * g
                s = int((k * 0.9 + j * 0.22) * SR); out[s:s + n] += b
        return out
    if kind == 'car':  # engine passing by
        n = int(2.8 * SR); t = np.arange(n) / SR
        f = 70 + 25 * np.sin(np.pi * t / t[-1])
        eng = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.08 + rng.standard_normal(n) * 0.03
        eng = np.convolve(eng, np.ones(40) / 40, 'same')
        return eng * np.sin(np.pi * t / t[-1]) ** 2 * 3.0
    if kind == 'thud':
        n = int(0.8 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * (60 * np.exp(-t * 3) + 35) * t) * 0.7 + rng.standard_normal(n) * 0.2 * np.exp(-t * 30)) * np.exp(-t * 6)
    if kind == 'siren':  # distant police siren (German two-tone)
        n = int(4.0 * SR); t = np.arange(n) / SR
        f = np.where((t % 1.2) < 0.6, 466, 622)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.06
        return np.convolve(x, np.ones(6) / 6, 'same') * np.minimum(1, np.minimum(t / 0.8, (t[-1] - t) / 0.8))
    if kind == 'creak':
        n = int(1.0 * SR); t = np.arange(n) / SR
        f = 300 + 180 * np.sin(t * 7)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(t * 90) > 0.3) * np.exp(-t * 2.5) * 0.06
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
