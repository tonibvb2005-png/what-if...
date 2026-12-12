# Build a tight "why it sucks" episode from an ElevenLabs take:
#   python3 tools/build.py <name> <src.mp3> videos/<name>.src.json
# Keeps the part before the club name, inserts a pause for the roulette, tightens the rest
# (silence removal + atempo), cuts per-scene wavs, aligns captions and resolves cue words (exact match).
import json, subprocess, sys, re, difflib, os
name, src, specin = sys.argv[1:4]
TOOLS = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('BUILD_TMP', '/tmp')
spec = json.load(open(specin)); club = spec['clubWord']; tempo = spec.get('tempo', 1.07)
os.makedirs(f'audio/{name}', exist_ok=True)
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
def transcribe(path):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',path,'-ar','16000','-ac','1',f'{WORK}/b16.wav'],check=True)
    subprocess.run(['python3','-I',f'{TOOLS}/tr.py',f'{WORK}/b16.wav'],cwd=WORK,check=True,stdout=subprocess.DEVNULL)
    return json.load(open(f'{WORK}/words.json'))
w0 = transcribe(src)
ci = next(i for i, w in enumerate(w0) if (w['s'] >= spec['clubAt'] - .3 if 'clubAt' in spec else norm(w['w']).startswith(club)))
a_end = w0[ci - 1]['e'] + .05; b_start = w0[ci]['s'] - .06
if 'aEnd' in spec: a_end, b_start = spec['aEnd'], spec['bStart']  # manual override when whisper skips audio
A = f'audio/{name}/a.wav'; B = f'audio/{name}/b.wav'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',f'atrim=0:{a_end}','-ar','44100','-ac','1',A],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',f'atrim={b_start},asetpts=PTS-STARTPTS,silenceremove=stop_periods=-1:stop_duration=0.2:stop_threshold=-38dB:stop_silence=0.1,atempo={tempo}','-ar','44100','-ac','1',B],check=True)
gap = max(.6, 2.7 - a_end)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',A,'-i',B,'-filter_complex',f'anullsrc=r=44100:cl=mono,atrim=0:{gap}[s];[0:a][s][1:a]concat=n=3:v=0:a=1','-ar','44100','-ac','1',f'audio/{name}/full.mp3'],check=True)
la = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',A],capture_output=True,text=True).stdout)
wb = transcribe(B); off = la + gap
words = [dict(w) for w in w0[:ci]] + [{'w': w['w'], 's': round(w['s'] + off, 2), 'e': round(w['e'] + off, 2)} for w in wb]
toks = []
for si, sc in enumerate(spec['scenes']):
    for t in sc['text'].split(): toks.append((si, t))
tch, tow = '', []
for k, (si, t) in enumerate(toks): n = norm(t); tch += n; tow += [k] * len(n)
wch, wt = '', []
for w in words: n = norm(w['w']); wch += n; wt += [w['s']] * len(n)
times = [None] * len(toks)
for b in difflib.SequenceMatcher(None, tch, wch, autojunk=False).get_matching_blocks():
    for j in range(b.size):
        k = tow[b.a + j]
        if times[k] is None: times[k] = wt[b.b + j]
known = [(k, t) for k, t in enumerate(times) if t is not None]
for k in range(len(times)):
    if times[k] is None:
        pv = max([x for x in known if x[0] < k], default=(-1, 0.0), key=lambda x: x[0]); nx = min([x for x in known if x[0] > k], default=(len(times), words[-1]['e']), key=lambda x: x[0])
        times[k] = pv[1] + (nx[1] - pv[1]) * (k - pv[0]) / (nx[0] - pv[0])
for k in range(1, len(times)): times[k] = max(times[k], times[k - 1])
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'audio/{name}/full.mp3'],capture_output=True,text=True).stdout)
firsts = [next(k for k, (si, _) in enumerate(toks) if si == i) for i in range(len(spec['scenes']))]
cuts = [0] + [round(max(times[f] - .1, times[f - 1] + .15), 2) for f in firsts[1:]] + [round(dur, 2)]
for i, sc in enumerate(spec['scenes']):
    a, b = cuts[i], cuts[i + 1]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'audio/{name}/full.mp3','-ss',str(a),'-to',str(b),'-af','afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse','-ar','44100','-ac','1',f'audio/{name}/{i+1:02d}.wav'],check=True)
    sc['audio'] = f'../audio/{name}/{i+1:02d}.wav'
    ks = [k for k, (si, _) in enumerate(toks) if si == i]
    sc['wordTimes'] = [round(times[k] - a, 2) for k in ks]
    words_sc = [norm(toks[k][1]) for k in ks]
    cues = {}
    for cn, spec_w in (sc.get('cueWords') or {}).items():
        wd, occ = (spec_w if isinstance(spec_w, list) else [spec_w, 1]); c = 0
        for j, ww in enumerate(words_sc):
            if ww == norm(wd):
                c += 1
                if c == occ: cues[cn] = sc['wordTimes'][j]; break
        if cn not in cues: print('MISSING cue', i, cn)
    if i == 0: cues['land'] = sc['wordTimes'][next((j for j, ww in enumerate(words_sc) if ww.startswith(club)), 5)]
    sc['cues'] = cues; sc['pad'] = .9 if i == len(spec['scenes']) - 1 else (.35 if i == 0 else .1)
    sc.pop('duration', None)
spec['punch'] = True
json.dump(spec, open(f'videos/{name}.json', 'w'), indent=2, ensure_ascii=False)
print('cuts', cuts, 'dur', dur)
for sc in spec['scenes']: print(sc['shot'], sc['cues'])
