"""Aligns a finished voice-over (e.g. from ElevenLabs) to the script lines.
Usage: python3 align.py voice.mp3 lines.json out.json
lines.json: ["Satz eins.", "Satz zwei.", ...]
out.json:   [{"start":..,"end":..,"words":[[s,e,"Wort"],...]}, ...]  (seconds in the voice file)"""
import json, re, subprocess, sys, difflib
import numpy as np


NUM = {'1': 'eins', '2': 'zwei', '3': 'drei', '4': 'vier', '5': 'fünf', '6': 'sechs', '7': 'sieben', '8': 'acht', '9': 'neun', '10': 'zehn',
       '11': 'elf', '12': 'zwölf', '14': 'vierzehn', '20': 'zwanzig', '21': 'einundzwanzig', '73': 'dreiundsiebzig', '100': 'hundert', '200': 'zweihundert', '112': 'eins-eins-zwei'}


def norm(w):
    w = w.lower().replace('ß', 'ss')
    return re.sub(r'[^a-z0-9äöü]', '', w)


def main():
    voice, lines_path, out = sys.argv[1:4]
    lines = json.load(open(lines_path))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32).copy()
    from faster_whisper import WhisperModel
    model = WhisperModel('medium', device='cpu', compute_type='int8')
    prompt = ' '.join(lines)
    tokens = [(li, tok) for li, l in enumerate(lines) for tok in l.split()]
    a = [norm(t) for _, t in tokens]

    def run(**kw):
        segs, _ = model.transcribe(audio, language='de', word_timestamps=True, **kw)
        r = []
        for s in segs:
            for w in s.words:
                # whisper writes numbers as digits ("73%"): spell them out so they match the script
                parts = [NUM.get(p, p) for p in re.split(r'(\d+)', w.word.strip().replace('%', ' Prozent')) if p.strip()]
                words = ' '.join(parts).split()
                for k, x in enumerate(words):
                    d = (w.end - w.start) / len(words)
                    r.append((w.start + k * d, w.start + (k + 1) * d, x))
        return r
    # the script as initial prompt helps on most takes, but on some it makes whisper skip most of the audio:
    # use whichever transcription matches more of the script
    best = None
    for kw in ({'initial_prompt': prompt[:800]}, {}):
        r = run(**kw)
        hit = sum(blk.size for blk in difflib.SequenceMatcher(a=a, b=[norm(w) for _, _, w in r], autojunk=False).get_matching_blocks())
        if not best or hit > best[0]: best = (hit, r)
        if hit >= 0.85 * len(a): break
    rec = best[1]
    b = [norm(w) for _, _, w in rec]
    times = [None] * len(tokens)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            s, e, _ = rec[blk.b + k]; times[blk.a + k] = [s, e]
    # fuzzy pass for near-misses (numbers, compounds): match within replace opcodes in order
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'replace' and j2 > j1:
            for i in range(i1, i2):
                j = j1 + round((i - i1) * (j2 - j1) / max(1, i2 - i1))
                j = min(j, j2 - 1); times[i] = [rec[j][0], rec[j][1]]
    # interpolate the rest
    known = [i for i, t in enumerate(times) if t]
    for i, t in enumerate(times):
        if t: continue
        prev = max([k for k in known if k < i], default=None); nxt = min([k for k in known if k > i], default=None)
        ps = times[prev][1] if prev is not None else 0.0
        ns = times[nxt][0] if nxt is not None else len(audio) / 16000
        times[i] = [ps, max(ps + 0.05, (ps + ns) / 2)]
    res = []
    for li, l in enumerate(lines):
        ws = [[times[k][0], times[k][1], tok] for k, (lj, tok) in enumerate(tokens) if lj == li]
        res.append({'start': ws[0][0], 'end': ws[-1][1], 'words': ws})
    json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
    matched = sum(1 for blk in sm.get_matching_blocks() for _ in range(blk.size))
    print(f'aligned {matched}/{len(tokens)} words exactly')


if __name__ == '__main__':
    main()
