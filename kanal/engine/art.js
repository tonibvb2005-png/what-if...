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
let GLANZ = '#c08a62'; // Haarglanz: braun, bei grauem Haar hell
// Haarlocke: breite, spitz zulaufende Form mit weichem Schatten, sanftem Glanz und feinen Haaren in derselben Farbe
function lock(g, pts, w, col, r) {
  const body = taper(pts, w, .55), off = (k, o) => pts.map(([x, y], i) => [x + o * w, y + o * w * k]), v = (r() - .5) * .16;
  g.save(); g.globalCompositeOperation = 'source-atop'; soft(g, taper(off(.3, .1), w * 1.05, .5), rgba(mix(col, '#000000', .65), .5), 3); g.restore();
  fill(g, body, mix(col, v > 0 ? GLANZ : '#000000', Math.abs(v)));
  inside(g, body, () => {
    soft(g, taper(off(.1, .34), w * .5, .6), rgba(mix(col, '#000000', .6), .55), w * .12);
    soft(g, taper(off(.1, -.16), w * .34, .3), rgba(mix(col, GLANZ, .3), .5), w * .1);
    for (let i = 0; i < 7; i++) { g.globalAlpha = .4; fill(g, taper(off(.05, (r() - .5) * .85), 1.6 + r() * 1.6, .5), mix(col, r() < .6 ? '#000000' : GLANZ, .28)); } g.globalAlpha = 1; });
}
// Licht und Schatten auf fertigem Haar: gleiche Farbe, nur heller oder dunkler
function shadeHair(g, side, col, bands) { g.save(); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, side * 210, -side * 210, [[0, rgba(mix(col, GLANZ, .45), .3)], [.4, rgba(col, 0)], [.6, rgba('#0a0507', .12)], [1, rgba('#0a0507', .62)]]); g.fillRect(-380, -420, 760, 1000);
  bands.forEach(([pts, w, a]) => soft(g, taper(pts, w, .1), rgba(mix(col, mix(GLANZ, '#ffc090', .15), .55), a), 14)); g.restore(); }
// Staub im Licht
function dust(g, t, n, c, a, seed = 5) { const r = rng(seed); g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const x = (r() * W + Math.sin(t * .3 + i) * 40 + W) % W, y = (r() * H - t * (8 + r() * 16) + H * 9) % H, s = 1.5 + r() * 4; g.fillStyle = rgba(c, a * (.3 + .7 * Math.abs(Math.sin(t * .7 + i * 2)))); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.restore(); }
const GRAIN = [1, 2, 3].map(s => { const g = layer(540, 960), d = g.createImageData(540, 960), r = rng(s); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() - 1) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); return g.canvas; });
function finish(g, f, vig = .55) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const q = g.createRadialGradient(W / 2, H * .45, H * .28, W / 2, H * .5, H * .68); q.addColorStop(0, 'rgba(4,6,20,0)'); q.addColorStop(1, `rgba(4,6,20,${vig})`); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'overlay'; g.drawImage(GRAIN[Math.floor(f / 2) % 3], 0, 0, W, H); g.restore(); }
// ---------- Licht: aus der Koerperform wird je Bildpunkt berechnet, wie viel Licht ankommt ----------
function boxblur(a, w, h, r) { r = Math.max(1, Math.round(r)); const t = new Float32Array(a.length); for (let p = 0; p < 2; p++) {
  for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let i = -r; i <= r; i++) s += i >= 0 && i < w ? a[o + i] : 0; for (let x = 0; x < w; x++) { t[o + x] = s / (2 * r + 1); s += (x + r + 1 < w ? a[o + x + r + 1] : 0) - (x - r >= 0 ? a[o + x - r] : 0); } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += i >= 0 && i < h ? t[i * w + x] : 0; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += (y + r + 1 < h ? t[(y + r + 1) * w + x] : 0) - (y - r >= 0 ? t[(y - r) * w + x] : 0); } } } return a; }
// Licht ohne Farbstich (Haare behalten ihre Farbe) und matt fuer Stoff
const grau = (v, k) => { const m = (v[0] + v[1] + v[2]) / 3; return v.map(x => lerp(x, m, k)); }, haarlicht = l => ({ ...l, key: grau(l.key, .8), rim: grau(l.rim, .75).map(v => v * .7), amb: grau(l.amb, .7).map(v => v * 1.25), sp: l.sp * .4 }), stofflicht = l => ({ ...l, key: grau(l.key, .25), rim: l.rim.map(v => v * .5), amb: l.amb.map(v => v * 1.2), sp: 0 });
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
// L, R: Richtung zu Haupt- und Gegenlicht [rechts, unten, zur Kamera]
const LICHT = {
  feuer: s => ({ L: norm([s * .8, .42, .5]), key: [1.42, .92, .58], R: norm([-s * .85, -.6, .12]), rim: [.34, .48, .95], amb: [.2, .22, .36], sp: .2 }),
  stadt: s => ({ L: norm([s * .72, -.52, .5]), key: [1.32, .95, .66], R: norm([-s * .9, -.1, .12]), rim: [.46, .24, .44], amb: [.25, .28, .44], sp: .16 }),
  zimmer: s => ({ L: norm([s * .86, -.06, .46]), key: [1.42, .98, .62], R: norm([-s * .8, -.55, .15]), rim: [.36, .5, .95], amb: [.22, .24, .38], sp: .16 }),
  morgen: s => ({ L: norm([s * .5, -.6, .62]), key: [1, .8, .68], R: norm([-s * .85, -.35, .15]), rim: [1, .7, .5], amb: [.36, .35, .45], sp: .1 })
};
// rad: Rundung in Pixeln des Bildes, relief: optionale Zeichnung (grau 128 = eben)
function lichtkarte(c, lt, { rad = [90, 26], tief = 1, relief = null, rk = 1, haut = 0, D = 3, form = null } = {}) {
  const w = Math.ceil(c.width / D), h = Math.ceil(c.height / D), m = layer(w, h); m.drawImage(form || c, 0, 0, w, h); const A = m.getImageData(0, 0, w, h).data, al = new Float32Array(w * h); for (let i = 0; i < al.length; i++) al[i] = A[i * 4 + 3] / 255;
  const H = new Float32Array(w * h); rad.forEach((r, k) => { const b = boxblur(al.slice(), w, h, r / D / 1.6), g = r / D * tief * (k ? .55 : 1); for (let i = 0; i < H.length; i++) H[i] += Math.sqrt(clamp(2 * b[i] - 1 + .02)) * g; });
  if (relief) { const q = layer(w, h); q.fillStyle = '#808080'; q.fillRect(0, 0, w, h); q.scale(1 / D, 1 / D); relief(q); const B = q.getImageData(0, 0, w, h).data, e = new Float32Array(w * h); for (let i = 0; i < e.length; i++) e[i] = (B[i * 4] - 128) / 128; boxblur(e, w, h, 1.6); for (let i = 0; i < H.length; i++) H[i] += e[i] * 60 / D * rk; }
  boxblur(H, w, h, 1.4); const mu = layer(w, h), ad = layer(w, h), M = mu.createImageData(w, h), Q = ad.createImageData(w, h), hv = norm([lt.L[0], lt.L[1], lt.L[2] + 1]);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + w] - H[i - w]) / 2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * l, ny = -gy * l, d0 = nx * lt.L[0] + ny * lt.L[1] + l * lt.L[2], d = Math.max(0, (d0 + .16) / 1.16), r = Math.pow(Math.max(0, nx * lt.R[0] + ny * lt.R[1] + l * lt.R[2]), 1.6), s = Math.pow(Math.max(0, nx * hv[0] + ny * hv[1] + l * hv[2]), 22) * lt.sp, sss = haut * Math.exp(-Math.pow((d - .14) / .13, 2));
    for (let k = 0; k < 3; k++) { let v = lt.amb[k] * (.72 + .28 * l) + lt.key[k] * d * .92 + lt.rim[k] * r * .95 + (k ? 0 : sss * .12); M.data[i * 4 + k] = 255 * Math.min(1, v); Q.data[i * 4 + k] = 255 * clamp((v - 1) * .3 + s * lt.key[k]); } M.data[i * 4 + 3] = Q.data[i * 4 + 3] = 255; }
  mu.putImageData(M, 0, 0); ad.putImageData(Q, 0, 0); const cut = z => { const g = layer(c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(z, 0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(c, 0, 0); return g.canvas; };
  return { mul: cut(mu.canvas), add: cut(ad.canvas) }; }
// fest einbacken
function belichte(c, lt, o) { const k = lichtkarte(c, lt, o), g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(k.mul, 0, 0); g.globalCompositeOperation = 'lighter'; const a = layer(c.width, c.height); a.drawImage(k.add, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9; g.drawImage(a.canvas, 0, 0); g.restore(); return c; }
// Kamera: heller Schein um Lichter, Kontrast, kuehle Schatten und warme Lichter
const BL = layer(W / 4, H / 4);
function grade(g) { BL.save(); BL.globalCompositeOperation = 'copy'; BL.filter = 'brightness(.92) contrast(2.1) blur(9px)'; BL.drawImage(g.canvas, 0, 0, W / 4, H / 4); BL.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'screen'; g.globalAlpha = .3; g.drawImage(BL.canvas, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(12,16,40,.28)'; g.fillRect(0, 0, W, H); g.restore(); }
window.taper = taper; window.rect = rect; window.ell = ell;
