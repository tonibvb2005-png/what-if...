// Builds one episode: TTS per line -> timeline (shots, captions, sfx) -> audio mix -> render.
// Usage: node tools/build.mjs <storyId> [--stills] [--w 720 --h 1280]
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
const story = (await import(pathToFileURL(path.join(ROOT, 'stories', id, 'story.js')))).default;
const OUT = path.join(ROOT, 'out', id); fs.mkdirSync(path.join(OUT, 'tts'), { recursive: true });

const LEAD = 0.2, GAP = 0.14;
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();

// 1) voice lines
let t = LEAD;
const lines = [];
for (const [i, ln] of story.lines.entries()) {
  const rate = ln.rate || story.rate || '+0%';
  const spoken = ln.say || ln.text.replace(/…/g, ',');
  const h = crypto.createHash('md5').update(spoken + story.voice + rate).digest('hex').slice(0, 10);
  const f = path.join(OUT, 'tts', `${String(i).padStart(2, '0')}_${h}.mp3`);
  if (!fs.existsSync(f)) {
    const r = spawnSync('python3', [path.join(ROOT, 'tools', 'tts_edge.py'), spawned(spoken), story.voice, rate, f], { stdio: 'inherit' });
    if (r.status) throw new Error('tts failed for line ' + i);
  }
  const words = JSON.parse(fs.readFileSync(f + '.words.json', 'utf8'));
  const d = dur(f);
  // edge-tts pads the end with silence; trim the gap using the last word boundary
  const speechEnd = words.length ? words[words.length - 1][1] + 0.08 : d;
  lines.push({ ...ln, i, file: f, start: t, words, speechEnd });
  t += speechEnd + (ln.gap ?? GAP);
}
function spawned(s) { return s; }
const last = lines[lines.length - 1];
const duration = +(last.start + last.speechEnd + (last.hold ?? 2.5)).toFixed(3);

// 2) captions: 1-2 words per card, break after punctuation, keep the original punctuation
const captions = [];
for (const ln of lines) {
  const tokens = ln.text.split(/\s+/).filter(Boolean);
  const ws = ln.words;
  const useTokens = tokens.length === ws.length;
  if (!useTokens) console.warn(`caption token mismatch in line ${ln.i}: ${tokens.length} tokens vs ${ws.length} words`);
  let chunk = [];
  const flush = (endT) => { if (!chunk.length) return; captions.push({ start: chunk[0].s, end: endT, text: chunk.map(c => c.w).join(' ') }); chunk = []; };
  ws.forEach(([s, e, w], k) => {
    const word = useTokens ? tokens[k] : w;
    chunk.push({ s: ln.start + s, w: word });
    const len = chunk.map(c => c.w).join(' ').length;
    const punct = /[.,:;!?…]$/.test(word);
    const nextStart = k + 1 < ws.length ? ln.start + ws[k + 1][0] : ln.start + ln.speechEnd + 0.1;
    if (punct || chunk.length >= 2 || len > 11) flush(nextStart);
  });
  flush(ln.start + ln.speechEnd + 0.1);
}
for (let k = 0; k < captions.length - 1; k++) captions[k].end = Math.min(captions[k].end, captions[k + 1].start);
captions[captions.length - 1].end = duration;

// 3) shots: a shot starts at word index `at` of its line (default: line start); ends where the next shot starts
const shots = [];
for (const ln of lines) for (const s of ln.shots) {
  const st = s.at ? ln.start + ln.words[Math.min(s.at, ln.words.length - 1)][0] - 0.05 : (ln.i === 0 ? 0 : ln.start - 0.08);
  shots.push({ ...s, start: +st.toFixed(3) });
}
shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start : duration; });
const sfx = shots.filter(s => s.sfx).map(s => ({ type: s.sfx, at: Math.max(0, s.start) }));

const timeline = { story: id, duration, captions, shots, watermark: story.watermark || '' };
fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(timeline, null, 1));
fs.writeFileSync(path.join(OUT, 'audio_plan.json'), JSON.stringify({ duration, lines: lines.map(l => ({ file: l.file, start: l.start })), sfx }));
console.log(`duration ${duration.toFixed(1)}s, ${shots.length} shots, ${captions.length} captions`);

const W = opt('--w', '720'), H = opt('--h', '1280');
if (has('--stills')) {
  const ts = shots.map(s => ((s.start + s.end) / 2).toFixed(2)).join(',');
  spawnSync('node', [path.join(ROOT, 'tools', 'render.mjs'), path.join(OUT, 'timeline.json'), path.join(OUT, 'stills'), '--stills', ts, '--w', W, '--h', H], { stdio: 'inherit' });
} else {
  spawnSync('python3', [path.join(ROOT, 'tools', 'audio.py'), path.join(OUT, 'audio_plan.json'), path.join(OUT, 'audio.wav')], { stdio: 'inherit' });
  const final = path.join(ROOT, 'final'); fs.mkdirSync(final, { recursive: true });
  spawnSync('node', [path.join(ROOT, 'tools', 'render.mjs'), path.join(OUT, 'timeline.json'), path.join(final, `${id}.mp4`), '--audio', path.join(OUT, 'audio.wav'), '--w', W, '--h', H], { stdio: 'inherit' });
}
