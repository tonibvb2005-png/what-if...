// Renders a timeline.json through the three.js player in headless Chromium and
// pipes JPEG frames into ffmpeg. Usage:
//   node tools/render.mjs out/<id>/timeline.json out/<id>/video.mp4 [--audio a.wav] [--stills 1.0,5.2]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [tlPath, outPath] = args;
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const W = +opt('--w', 720), H = +opt('--h', 1280), FPS = +opt('--fps', 30);
const OUTW = +opt('--outw', 1080), OUTH = +opt('--outh', 1920);
const audio = opt('--audio');
const stills = opt('--stills');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/engine/index.html?w=${W}&h=${H}`);
await page.waitForFunction(() => window.ready === true);
await page.evaluate(t => window.setup(t), tl);
const stage = await page.$('#stage');

if (stills) {
  const ts = stills.split(',').map(Number);
  fs.mkdirSync(outPath, { recursive: true });
  for (const t of ts) {
    await page.evaluate(x => window.renderAt(x), t);
    await stage.screenshot({ path: path.join(outPath, `still_${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 88 });
  }
  console.log('stills ->', outPath);
} else {
  const total = Math.ceil(tl.duration * FPS);
  const ffArgs = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
  if (audio) ffArgs.push('-i', audio);
  ffArgs.push('-vf', `scale=${OUTW}:${OUTH}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-r', String(FPS));
  if (audio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  ffArgs.push('-movflags', '+faststart', outPath);
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await page.evaluate(x => window.renderAt(x), i / FPS);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\rframe ${i}/${total}  ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)}s/frame`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('\nvideo ->', outPath);
}
await browser.close();
server.close();
