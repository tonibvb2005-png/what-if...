// Zeichenwerkzeuge: Formen, weiche Schatten, Haarstraehnen, Licht. Alles Canvas 2D.
const W = 1080, H = 1920, TAU = Math.PI * 2;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => ease((t - a) / (b - a));
const wob = (t, f = 1, p = 0) => Math.sin(t * f + p) * .6 + Math.sin(t * f * 1.7 + p * 2.3) * .4;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); };
const rgba = (h, a) => `rgba(${hex(h)},${a})`;
function layer(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; return g; }
// Geschlossene oder offene weiche Kurve durch Punkte (Catmull-Rom)
function spline(pts, closed = true, k = 1) {
  const p = new Path2D(), n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * k / 6, b[1] + (c[1] - a[1]) * k / 6, c[0] - (d[0] - b[0]) * k / 6, c[1] - (d[1] - b[1]) * k / 6, c[0], c[1]); }
  if (closed) p.closePath(); return p;
}
const S = (pts, k = 1) => spline(pts, true, k), L = (pts, k = 1) => spline(pts, false, k);
const zoom = g => { const m = g.getTransform(); return Math.hypot(m.a, m.b); };
function fill(g, p, c) { g.fillStyle = c; g.fill(p); }
function line(g, p, c, w) { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); }
// Weiche Form: blur in Zeichnungseinheiten
function soft(g, p, c, b, w) { g.save(); g.filter = `blur(${b * zoom(g)}px)`; if (w) line(g, p, c, w); else fill(g, p, c); g.restore(); }
// Zeichnet nur innerhalb der Form
function inside(g, p, f) { g.save(); g.clip(p); f(g); g.restore(); }
function glow(g, x, y, r, c, a = 1, op = 'screen') { g.save(); g.globalCompositeOperation = op; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(.35, rgba(c, a * .45)); q.addColorStop(.7, rgba(c, a * .1)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
function vgrad(g, y0, y1, stops) { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; }
function hgrad(g, x0, x1, stops) { const q = g.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; }
function ell(x, y, rx, ry, r = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, TAU); return p; }
function rect(x, y, w, h, r = 0) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function resample(pts, N) { const q = [], n = pts.length, at = i => pts[clamp(i, 0, n - 1)];
  for (let j = 0; j <= N; j++) { const u = j / N * (n - 1), i = Math.min(n - 2, Math.floor(u)), t = u - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    q.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return q; }
// Strich, der zu den Enden hin duenn wird
function taper(pts, w, a0 = .25) {
  const N = Math.max(14, pts.length * 5), q = resample(pts, N);
  const A = [], B = []; q.forEach((p, j) => { const x = q[Math.max(0, j - 1)], y = q[Math.min(N, j + 1)], l = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1, u = j / N, ww = w / 2 * Math.min(1, a0 + u * 3) * Math.pow(1 - u, .7), nx = -(y[1] - x[1]) / l * ww, ny = (y[0] - x[0]) / l * ww; A.push([p[0] + nx, p[1] + ny]); B.unshift([p[0] - nx, p[1] - ny]); });
  const P = new Path2D(); [...A, ...B].forEach((p, i) => i ? P.lineTo(...p) : P.moveTo(...p)); P.closePath(); return P;
}
// Straehnen zwischen zwei Leitkurven (gleiche Punktzahl)
function strands(g, A, B, n, cols, { w = 3, jit = 6, seed = 1, a = .8, wave = 0 } = {}) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const t = r(), o = (r() - .5) * jit * 2, e = r() * .5, ph = Math.floor(t * 5) * 1.3;
    const dense = P => wave ? resample(P, 18) : P, AA = dense(A), BB = dense(B), J = wave ? 0 : 1;
    const pts = AA.map((p, k) => [lerp(p[0], BB[k][0], t) + wave * Math.sin(k * .85 + ph) * Math.min(1, k / 7) + o * (k / AA.length) + (r() - .5) * jit * .5 * J, lerp(p[1], BB[k][1], t) + (r() - .5) * jit * .4 * J]);
    if (r() < .6) { const z = pts.length - 1; pts[z] = [lerp(pts[z][0], pts[z - 1][0], e), lerp(pts[z][1], pts[z - 1][1], e)]; }
    g.globalAlpha = a * (.45 + r() * .55); fill(g, taper(pts, w * (.6 + r() * 1.1)), cols[Math.floor(r() * cols.length)]); }
  g.globalAlpha = 1;
}
// Haarlocke: breite, spitz zulaufende Form mit weichem Schatten, sanftem Glanz und feinen Haaren in derselben Farbe
function lock(g, pts, w, col, r) {
  const body = taper(pts, w, .55), off = (k, o) => pts.map(([x, y], i) => [x + o * w, y + o * w * k]), v = (r() - .5) * .16;
  g.save(); g.globalCompositeOperation = 'source-atop'; soft(g, taper(off(.3, .1), w * 1.05, .5), rgba(mix(col, '#000000', .65), .5), 3); g.restore();
  fill(g, body, mix(col, v > 0 ? '#c08a62' : '#000000', Math.abs(v)));
  inside(g, body, () => {
    soft(g, taper(off(.1, .34), w * .5, .6), rgba(mix(col, '#000000', .6), .55), w * .12);
    soft(g, taper(off(.1, -.16), w * .34, .3), rgba(mix(col, '#c08a62', .3), .5), w * .1);
    for (let i = 0; i < 7; i++) { g.globalAlpha = .4; fill(g, taper(off(.05, (r() - .5) * .85), 1.6 + r() * 1.6, .5), mix(col, r() < .6 ? '#000000' : '#c08a62', .28)); } g.globalAlpha = 1; });
}
// Licht und Schatten auf fertigem Haar: gleiche Farbe, nur heller oder dunkler
function shadeHair(g, side, col, bands) { g.save(); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, side * 210, -side * 210, [[0, rgba(mix(col, '#c08a62', .45), .3)], [.4, rgba(col, 0)], [.6, rgba('#0a0507', .12)], [1, rgba('#0a0507', .62)]]); g.fillRect(-380, -420, 760, 1000);
  bands.forEach(([pts, w, a]) => soft(g, taper(pts, w, .1), rgba(mix(col, '#d09a70', .55), a), 14)); g.restore(); }
// Staub im Licht
function dust(g, t, n, c, a, seed = 5) { const r = rng(seed); g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const x = (r() * W + Math.sin(t * .3 + i) * 40 + W) % W, y = (r() * H - t * (8 + r() * 16) + H * 9) % H, s = 1.5 + r() * 4; g.fillStyle = rgba(c, a * (.3 + .7 * Math.abs(Math.sin(t * .7 + i * 2)))); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.restore(); }
const GRAIN = [1, 2, 3].map(s => { const g = layer(540, 960), d = g.createImageData(540, 960), r = rng(s); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() - 1) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); return g.canvas; });
function finish(g, f, vig = .55) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const q = g.createRadialGradient(W / 2, H * .45, H * .28, W / 2, H * .5, H * .68); q.addColorStop(0, 'rgba(4,6,20,0)'); q.addColorStop(1, `rgba(4,6,20,${vig})`); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'overlay'; g.drawImage(GRAIN[Math.floor(f / 2) % 3], 0, 0, W, H); g.restore(); }
