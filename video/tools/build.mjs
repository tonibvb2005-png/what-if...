// Builds one episode: voice (ElevenLabs file or placeholder TTS) -> word timing -> timeline
// (shots, captions, sfx, lip-sync envelope) -> audio mix -> render.
// Usage: node tools/build.mjs <storyId> [--stills] [--w 720 --h 1280]
//   Put the ElevenLabs export at stories/<id>/voice.mp3 (or .wav/.m4a) to use it instead of the placeholder.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const id = args[0];
const has = (k) => args.includes(k);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SDIR = path.join(ROOT, 'stories', id);
const story = (await import(pathToFileURL(path.join(SDIR, 'story.js')))).default;
const OUT = path.join(ROOT, 'out', id); fs.mkdirSync(path.join(OUT, 'tts'), { recursive: true });
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: 'inherit' }); if (r.status) throw new Error(cmd + ' failed'); };
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();

const LEAD = 0.2, GAP = 0.12;
const voiceFile = ['voice.mp3', 'voice.wav', 'voice.m4a'].map(f => path.join(SDIR, f)).find(f => fs.existsSync(f));
let lines = [], voiceTracks = [];

if (voiceFile) {
  // ---- real voice-over: align script to it ----
  const lj = path.join(OUT, 'lines.json'); fs.writeFileSync(lj, JSON.stringify(story.lines.map(l => l.text)));
  const aj = path.join(OUT, 'align.json');
  const stamp = crypto.createHash('md5').update(fs.readFileSync(voiceFile)).update(fs.readFileSync(lj)).digest('hex');
  if (!fs.existsSync(aj) || fs.readFileSync(aj + '.stamp', 'utf8') !== stamp) {
    run('python3', [path.join(ROOT, 'tools', 'align.py'), voiceFile, lj, aj]); fs.writeFileSync(aj + '.stamp', stamp);
  }
  const al = JSON.parse(fs.readFileSync(aj, 'utf8'));
  lines = story.lines.map((ln, i) => ({ ...ln, i, start: LEAD + al[i].start, words: al[i].words.map(([s, e, w]) => [s - al[i].start, e - al[i].start, w]), speechEnd: al[i].end - al[i].start }));
  voiceTracks = [{ file: voiceFile, start: LEAD }];
  console.log('voice: ' + path.basename(voiceFile));
} else {
  // ---- placeholder voice: one TTS call per line ----
  let t = LEAD;
  for (const [i, ln] of story.lines.entries()) {
    const rate = ln.rate || story.rate || '+0%';
    const spoken = (ln.say || ln.text).replace(/…/g, ',');
    const h = crypto.createHash('md5').update(spoken + story.voice + rate).digest('hex').slice(0, 10);
    const f = path.join(OUT, 'tts', `${String(i).padStart(2, '0')}_${h}.mp3`);
    if (!fs.existsSync(f)) run('python3', [path.join(ROOT, 'tools', 'tts_edge.py'), spoken, story.voice, rate, f]);
    const words = JSON.parse(fs.readFileSync(f + '.words.json', 'utf8'));
    const speechEnd = words.length ? words[words.length - 1][1] + 0.06 : dur(f);
    lines.push({ ...ln, i, start: t, words, speechEnd });
    voiceTracks.push({ file: f, start: t });
    t += speechEnd + (ln.gap ?? GAP);
  }
  console.log('voice: placeholder TTS (' + story.voice + ')');
}
const last = lines[lines.length - 1];
const duration = +(last.start + last.speechEnd + (last.hold ?? 2.5)).toFixed(3);

// ---- captions: 1–2 words per card, keep punctuation from the script ----
const captions = [];
for (const ln of lines) {
  const tokens = ln.text.split(/\s+/).filter(Boolean);
  const useTokens = tokens.length === ln.words.length;
  if (!useTokens) console.warn(`caption token mismatch in line ${ln.i}: ${tokens.length} tokens vs ${ln.words.length} words`);
  let chunk = [];
  const flush = (endT) => { if (chunk.length) captions.push({ start: chunk[0].s, end: endT, text: chunk.map(c => c.w).join(' ') }); chunk = []; };
  ln.words.forEach(([s, e, w], k) => {
    const word = useTokens ? tokens[k] : w;
    chunk.push({ s: ln.start + s, w: word });
    const len = chunk.map(c => c.w).join(' ').length;
    const nextStart = k + 1 < ln.words.length ? ln.start + ln.words[k + 1][0] : ln.start + ln.speechEnd + 0.1;
    if (/[.,:;!?…]$/.test(word) || chunk.length >= 2 || len > 11) flush(nextStart);
  });
  flush(ln.start + ln.speechEnd + 0.1);
}
for (let k = 0; k < captions.length - 1; k++) captions[k].end = Math.min(captions[k].end, captions[k + 1].start);
captions[captions.length - 1].end = duration;

// ---- shots: `at` = word index in its line; keyframes with `w` (word index) become seconds ----
const wordTime = (ln, w) => ln.start + ln.words[Math.min(w, ln.words.length - 1)][0];
const shots = [];
for (const ln of lines) for (const s of ln.shots) {
  const st = (s.at ? wordTime(ln, s.at) - 0.06 : (ln.i === 0 ? 0 : ln.start - 0.1)) + (s.off || 0);
  shots.push({ ...s, _ln: ln.i, start: +st.toFixed(3) });
}
shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start : duration; });
// convert word-indexed keyframes (faces/anim arrays with {w}) into shot-local seconds
const fixKeys = (obj, shot) => {
  if (!obj) return;
  for (const v of Object.values(obj)) if (Array.isArray(v)) for (const kf of v) {
    if (kf.w !== undefined) { const ln = lines[kf.line ?? shot._ln]; kf.at = +(wordTime(ln, kf.w) - shot.start).toFixed(3); }
  }
};
for (const s of shots) { fixKeys(s.faces, s); fixKeys(s.anim, s); if (s.split) { fixKeys(s.split.top.faces, s); fixKeys(s.split.bottom.faces, s); } }
const sfx = [];
for (const s of shots) for (const x of [].concat(s.sfx || [])) {
  const e = typeof x === 'string' ? { type: x } : x;
  sfx.push({ type: e.type, at: Math.max(0, s.start + (e.delay || 0)), gain: e.gain ?? 1 });
}

const plan = { duration, lines: voiceTracks, sfx, music: story.music || {} };
fs.writeFileSync(path.join(OUT, 'audio_plan.json'), JSON.stringify(plan));
const W = opt('--w', '720'), H = opt('--h', '1280');
let env = null;
if (!has('--stills')) {
  run('python3', [path.join(ROOT, 'tools', 'audio.py'), path.join(OUT, 'audio_plan.json'), path.join(OUT, 'audio.wav'), path.join(OUT, 'env.json')]);
  env = JSON.parse(fs.readFileSync(path.join(OUT, 'env.json'), 'utf8'));
}
const timeline = { story: id, duration, captions, shots, env, watermark: story.watermark || '' };
fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(timeline));
console.log(`duration ${duration.toFixed(1)}s, ${shots.length} shots, ${captions.length} captions`);

if (has('--stills')) {
  const ts = opt('--at') || shots.map(s => (s.start + Math.min(0.9 * (s.end - s.start), 0.65)).toFixed(2)).join(',');
  run('node', [path.join(ROOT, 'tools', 'render.mjs'), path.join(OUT, 'timeline.json'), path.join(OUT, 'stills'), '--stills', ts, '--w', W, '--h', H]);
} else {
  const final = path.join(ROOT, 'final'); fs.mkdirSync(final, { recursive: true });
  run('node', [path.join(ROOT, 'tools', 'render.mjs'), path.join(OUT, 'timeline.json'), path.join(final, `${id}.mp4`), '--audio', path.join(OUT, 'audio.wav'), '--w', W, '--h', H]);
}
