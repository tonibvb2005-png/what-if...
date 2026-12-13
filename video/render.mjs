// Renders the scene frame by frame in headless Chromium.
// usage: node render.mjs <outDir> [fps=30] [start=0] [end=DURATION] [step=1] [langs=en,de]
//        node render.mjs <outDir> stills 0,5,12.3   -> single test frames
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium } = pw;
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const [outDir, a1 = '30', a2, a3, a4 = '1', a5 = 'en,de'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/${process.env.PAGE || 'index.html'}`);
await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 60000 });

async function frame(t, langs) {
  const res = await page.evaluate(([t, langs]) => window.renderFrame(t, langs), [t, langs]);
  return res;
}
const save = (file, dataUrl) => fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));

if (a1 === 'stills') {
  for (const t of a2.split(',').map(Number)) {
    const r = await frame(t, ['en']);
    save(path.join(outDir, `still_${t.toFixed(2)}.jpg`), r.en);
    console.log('still', t);
  }
} else {
  const fps = Number(a1), dur = await page.evaluate(() => window.DURATION);
  const start = Math.round(Number(a2 ?? 0) * fps), end = Math.round(Number(a3 ?? dur) * fps), step = Number(a4);
  const langs = a5.split(',');
  for (const l of langs) fs.mkdirSync(path.join(outDir, l), { recursive: true });
  const t0 = Date.now();
  for (let f = start; f < end; f += step) {
    const r = await frame(f / fps, langs);
    for (const l of langs) save(path.join(outDir, l, `f${String(f).padStart(5, '0')}.jpg`), r[l]);
    if (f % 30 === 0) console.log(`frame ${f}/${end}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
await browser.close(); server.close();
