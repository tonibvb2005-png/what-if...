// NACHTSICHT · Folge 1: Das Babyphone. Neues Found-Footage-Format: Infrarot-Babyphone-Kamera, Rauschen, Bildstoerungen,
// realistisches Licht (MeshStandard + Schatten) statt Toon-Look. Die Kreatur wird nur durch die Kamera gesehen.
import * as THREE from 'three';
import * as RG from '../rig.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tex, glow, V, L, clamp, sm, lerpV, look, shake, ease } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const hsh = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
function fov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }
function cvs(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function rep(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }
function mesh(geo, mat, x = 0, y = 0, z = 0, P) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (P) P.add(m); return m; }
const bx = (w, h, d, mat, x, y, z, P) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, P);
const rbx = (w, h, d, r, mat, x, y, z, P) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat, x, y, z, P);

// ------------------------------------------------------------------ Texturen
const T = {};
function textures() {
  T.wall = rep(tex(cvs(512, 512, (g) => { g.fillStyle = '#b9c7d6'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 18; i++) { const x = (i % 6) * 86 + (Math.floor(i / 6) % 2) * 43 + 20, y = Math.floor(i / 6) * 170 + 50; star(g, x, y, 14, 6); }
    g.fillStyle = 'rgba(250,240,200,.5)'; for (let i = 0; i < 9; i++) { const x = (i % 3) * 170 + 100, y = Math.floor(i / 3) * 170 + 130; g.beginPath(); g.arc(x, y, 16, 0.6, 5.6); g.arc(x + 7, y - 3, 13, 5.4, 0.9, true); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 400; i++) g.fillRect(hsh(i) * 512, hsh(i + 9) * 512, 2, 2); })), 3, 1.6);
  T.hall = rep(tex(cvs(256, 256, (g) => { g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(120,95,60,.18)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256); })), 6, 1.2);
  T.living = rep(tex(cvs(256, 256, (g) => { g.fillStyle = '#c9c2b6'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.04)'; for (let i = 0; i < 300; i++) g.fillRect(hsh(i) * 256, hsh(i + 3) * 256, 3, 3); })), 4, 1);
  T.floor = rep(tex(cvs(512, 512, (g) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { const o = (r % 2) * 128; const v = 120 + hsh(r * 7 + c) * 40;
      g.fillStyle = `rgb(${v + 40},${v + 10},${v - 30})`; g.fillRect(c * 256 + o - 256 * (o > 0 && c === 1 ? 0 : 0), r * 64, 256, 64);
      g.strokeStyle = 'rgba(60,35,15,.25)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(c * 256 + o, r * 64 + 8 + k * 11); g.bezierCurveTo(c * 256 + o + 80, r * 64 + 4 + k * 11, c * 256 + o + 170, r * 64 + 16 + k * 11, c * 256 + o + 256, r * 64 + 8 + k * 11); g.stroke(); }
      g.fillStyle = 'rgba(40,20,5,.6)'; g.fillRect(0, r * 64, 512, 2); g.fillRect((c * 256 + o) % 512, r * 64, 2, 64); } })), 3, 3);
  T.rug = tex(cvs(512, 512, (g) => { g.fillStyle = '#6d8fb0'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); for (let r = 230; r > 20; r -= 34) { g.strokeStyle = r % 68 ? '#e9e2cf' : '#d08a5c'; g.lineWidth = 12; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } }));
  T.blanket = rep(tex(cvs(256, 256, (g) => { g.fillStyle = '#7fa6c9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2e6b0'; for (let i = 0; i < 6; i++) star(g, 40 + (i % 3) * 85, 60 + Math.floor(i / 3) * 128 + (i % 2) * 30, 18, 8); g.fillStyle = 'rgba(255,255,255,.25)'; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 6); })), 2, 2);
  T.books = tex(cvs(512, 128, (g) => { let x = 0; let i = 0; while (x < 512) { const w = 14 + hsh(i) * 22; g.fillStyle = ['#a33a3a', '#3a5aa3', '#d9b64a', '#4a8a4a', '#e8e0d0', '#7a4aa3'][i % 6]; const h = 80 + hsh(i + 5) * 48; g.fillRect(x, 128 - h, w - 2, h); x += w; i++; } }));
  T.draw1 = tex(cvs(256, 320, (g) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, 256, 320); g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = '#d33'; g.strokeRect(60, 160, 130, 110); g.beginPath(); g.moveTo(50, 165); g.lineTo(125, 95); g.lineTo(200, 165); g.stroke();
    g.fillStyle = '#fc3'; g.beginPath(); g.arc(210, 50, 28, 0, 7); g.fill(); g.strokeStyle = '#3a3'; g.beginPath(); g.moveTo(0, 290); g.lineTo(256, 285); g.stroke(); g.strokeStyle = '#33a'; g.strokeRect(105, 210, 40, 60); }));
  // Kinderzeichnung: kleines Bett, daneben eine riesige duenne Gestalt mit schwarzen Augen (Vorahnung)
  T.draw2 = tex(cvs(256, 320, (g) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, 256, 320); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#36a'; g.lineWidth = 6; g.strokeRect(130, 240, 100, 40); g.fillStyle = '#fc3'; g.beginPath(); g.arc(205, 232, 13, 0, 7); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(70, 300); g.lineTo(80, 150); g.lineTo(90, 300); g.moveTo(80, 150); g.lineTo(82, 70); g.moveTo(80, 90); g.lineTo(40, 230); g.lineTo(30, 260); g.moveTo(84, 90); g.lineTo(150, 180); g.lineTo(178, 220); g.stroke();
    g.beginPath(); g.ellipse(84, 48, 22, 32, 0.1, 0, 7); g.stroke(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(76, 44, 6, 9, 0, 0, 7); g.ellipse(93, 44, 6, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(85, 66, 5, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#c22'; g.font = '700 26px sans-serif'; g.fillText('MAX', 150, 40); }));
  T.photo = tex(cvs(256, 200, (g) => { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#8ab'); gr.addColorStop(1, '#575'); g.fillStyle = gr; g.fillRect(0, 0, 256, 200);
    for (const [x, h] of [[70, 120], [120, 140], [170, 95], [205, 70]]) { g.fillStyle = '#433'; g.beginPath(); g.arc(x, 200 - h, 16, 0, 7); g.fill(); g.fillRect(x - 20, 200 - h + 14, 40, h); } }));
  T.tv = tex(cvs(256, 144, (g) => { const gr = g.createLinearGradient(0, 0, 256, 144); gr.addColorStop(0, '#9cc4ff'); gr.addColorStop(1, '#3a5a8a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 144); g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(80, 70, 30, 0, 7); g.fill(); g.fillRect(150, 40, 70, 60); }));
  T.night = tex(cvs(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0c1424'); gr.addColorStop(1, '#1d2a3c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#05080e'; for (let i = 0; i < 6; i++) { const x = hsh(i) * 256; g.beginPath(); g.moveTo(x - 50, 256); g.lineTo(x, 70 + hsh(i + 4) * 80); g.lineTo(x + 50, 256); g.fill(); } g.fillStyle = '#dfe6f0'; g.beginPath(); g.arc(190, 50, 14, 0, 7); g.fill(); }));
}
function star(g, x, y, r1, r2) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r2 : r1; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }

// ------------------------------------------------------------------ Waende mit Oeffnung
// axis 'x': Wand entlang x bei z = c ; axis 'z': Wand entlang z bei x = c. hole: [u0,u1,y0,y1]
function wall(P, axis, c, u0, u1, h, mat, hole, th = 0.12) {
  const seg = (a, b, y0, y1) => { if (b - a < 0.001 || y1 - y0 < 0.001) return; const w = b - a, m = (a + b) / 2;
    const geo = new THREE.BoxGeometry(axis === 'x' ? w : th, y1 - y0, axis === 'x' ? th : w);
    // UVs in Metern, damit die Tapete nicht verzerrt
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.5, uv.getY(i) * (y1 - y0) / 2.5);
    const ms = mesh(geo, mat, axis === 'x' ? m : c, (y0 + y1) / 2, axis === 'x' ? c : m, P); ms.receiveShadow = true; ms.castShadow = true; };
  if (!hole) return seg(u0, u1, 0, h);
  const [a, b, y0, y1] = hole; seg(u0, a, 0, h); seg(b, u1, 0, h); seg(a, b, 0, y0); seg(a, b, y1, h);
}
function plane(P, w, d, mat, x, y, z, rx) { const m = mesh(new THREE.PlaneGeometry(w, d), mat, x, y, z, P); m.rotation.x = rx; m.receiveShadow = true; return m; }

// Decke ueber dem Bett: mit Koerperwoelbung (lie) oder nur Beine (sit)
function blanketGeo(kind) { const g = new THREE.PlaneGeometry(1.3, 1.25, 48, 30); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = 0.05; const az = Math.abs(z);
    if (az > 0.4) y -= Math.min(0.32, (az - 0.4) * 1.6) ; // seitlich herunterhaengen
    const fold = Math.sin(x * 9 + z * 4) * 0.008 + Math.sin(x * 23) * 0.004; y += fold;
    if (kind === 'lie') { const along = sm(-0.65, -0.35, x) * (1 - sm(0.45, 0.65, x)); y += 0.12 * along * Math.exp(-z * z / 0.035) + 0.04 * along * Math.exp(-z * z / 0.09); }
    if (kind === 'sit') { const along = sm(-0.6, -0.3, x) * (1 - sm(0.2, 0.4, x)); y += 0.07 * along * Math.exp(-z * z / 0.04); }
    p.setY(i, y); }
  g.computeVertexNormals(); return g; }

// ------------------------------------------------------------------ Die Kreatur (2,9 m, duerr, bleich, ueberlange Arme)
// ------------------------------------------------------------------ Durchgehende Koerper: verformbare Schlaeuche (SkinnedMesh) statt Einzelteile
// pts: [{o: Objekt (Gelenkposition), b: Knochen des folgenden Abschnitts, r: Radius}]. Gelenke werden weich ueberblendet.
function skinner(R) { const items = [], bones = []; const bi = b => { let k = bones.indexOf(b); if (k < 0) { bones.push(b); k = bones.length - 1; } return k; };
  const V3 = THREE.Vector3;
  function tube(pts, mat, o = {}) { R.updateMatrixWorld(true); const inv = R.matrixWorld.clone().invert(); const P = pts.map(q => q.o.getWorldPosition(new V3()).applyMatrix4(inv));
    const n = P.length, seg = o.seg || 14, zs = o.zs || 1, dens = o.dens || 60, bl = o.blend ?? 0.6;
    const S = []; // Stuetzstellen
    for (let i = 0; i < n - 1; i++) { const len = P[i].distanceTo(P[i + 1]), m = Math.max(3, Math.ceil(len * dens)), dI = P[i + 1].clone().sub(P[i]).normalize();
      for (let j = i ? 1 : 0; j <= m; j++) { const u = j / m; const pos = P[i].clone().lerp(P[i + 1], u); let r = L(pts[i].r, pts[i + 1].r, u);
        const ws = new Map(); const add = (b, w) => { if (w > 0) ws.set(bi(b), (ws.get(bi(b)) || 0) + w); };
        const bR = Math.min(0.5, (o.blendLen ?? 0.06) / len) * bl / 0.6; let wp = 0, wn = 0;
        if (i > 0) wp = 0.5 * (1 - sm(0, bR, u)); if (i < n - 2) wn = 0.5 * sm(1 - bR, 1, u);
        add(pts[i].b, 1 - wp - wn); if (wp) add(pts[i - 1].b, wp); if (wn) add(pts[i + 1].b, wn);
        let dir = dI.clone(); if (i < n - 2 && wn) dir.lerp(P[i + 2].clone().sub(P[i + 1]).normalize(), wn).normalize(); if (i > 0 && wp) dir.lerp(P[i].clone().sub(P[i - 1]).normalize(), wp).normalize();
        const sArc = (S.length ? S[S.length - 1].s + S[S.length - 1].p.distanceTo(pos) : 0);
        if (o.prof) r *= o.prof(i, u, sArc);
        S.push({ p: pos, r, ws, dir, s: sArc }); } }
    // Kappen
    const capS = (k, sgn) => { const a = S[k]; return { p: a.p.clone().addScaledVector(a.dir, sgn * a.r * 0.9), r: 0.0001, ws: a.ws, dir: a.dir, s: a.s }; };
    const capA = [0.55, 0.85].map(f => ({ ...S[0], p: S[0].p.clone().addScaledVector(S[0].dir, -S[0].r * f * 0.75), r: S[0].r * Math.sqrt(1 - f * f) }));
    const last = S[S.length - 1]; const capB = [0.55, 0.85].map(f => ({ ...last, p: last.p.clone().addScaledVector(last.dir, last.r * f * 0.75), r: last.r * Math.sqrt(1 - f * f) }));
    const all = [capS(0, -1), capA[1], capA[0], ...S, capB[0], capB[1], capS(S.length - 1, 1)];
    const pos = [], uv = [], si = [], sw = [], idx = []; let nrm = null;
    all.forEach((a, k) => { let t = a.dir; if (!nrm) { nrm = Math.abs(t.y) < 0.9 ? new V3(0, 1, 0).cross(t).normalize() : new V3(1, 0, 0).cross(t).normalize(); } else { nrm.addScaledVector(t, -nrm.dot(t)).normalize(); }
      const bn = t.clone().cross(nrm).normalize(); const ent = [...a.ws.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4); const tot = ent.reduce((q, e) => q + e[1], 0);
      for (let v = 0; v <= seg; v++) { const ang = v / seg * Math.PI * 2; const off = nrm.clone().multiplyScalar(Math.cos(ang) * a.r).addScaledVector(bn, Math.sin(ang) * a.r); off.z *= zs; if (o.ox) off.x *= o.ox;
        pos.push(a.p.x + off.x, a.p.y + off.y, a.p.z + off.z); uv.push(v / seg, a.s * 2);
        for (let q = 0; q < 4; q++) { si.push(ent[q] ? ent[q][0] : 0); sw.push(ent[q] ? ent[q][1] / tot : 0); } } });
    for (let k = 0; k < all.length - 1; k++) for (let v = 0; v < seg; v++) { const a = k * (seg + 1) + v, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.SkinnedMesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.kind = o.kind || 'body'; items.push(m); return m; }
  function finish() { R.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); for (const m of items) { R.add(m); m.updateMatrixWorld(true); m.bind(sk, m.matrixWorld); } return items; }
  return { tube, finish }; }
const anchor = (P, x, y, z) => { const a = new THREE.Object3D(); a.position.set(x, y, z); P.add(a); return a; };

// Die Kreatur (2,9 m, duerr, bleich, ueberlange Arme) – ein durchgehender Koerper
function creature() {
  const skT = tex(cvs(512, 512, (g) => { g.fillStyle = '#cfc7b8'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) { const x = hsh(i) * 512, y = hsh(i + 50) * 512, r = 8 + hsh(i + 9) * 40; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${90 + hsh(i) * 40},${80 + hsh(i + 1) * 30},70,.35)`); gr.addColorStop(1, 'rgba(90,80,70,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.strokeStyle = 'rgba(60,70,90,.45)'; g.lineWidth = 1.6; for (let i = 0; i < 26; i++) { let x = hsh(i + 200) * 512, y = hsh(i + 300) * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hsh(i * 9 + k) - 0.5) * 50; y += 18 + hsh(i + k) * 20; g.lineTo(x, y); } g.stroke(); } }));
  skT.wrapS = skT.wrapT = THREE.RepeatWrapping;
  const R = new THREE.Group(), J = {}; const skin = std(0xffffff, { roughness: 0.65, map: skT }), dark = std(0x050405, { roughness: 1 }), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const grp = (P, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); P.add(g); return g; };
  const SK = skinner(R);
  J.hips = grp(R, 0, 1.72, 0); J.spine = grp(J.hips, 0, 0.02, 0); J.chest = grp(J.spine, 0, 0.32, 0); J.neck = grp(J.chest, 0, 0.45, 0.01); J.head = grp(J.neck, 0, 0.24, 0);
  // Rumpf: Becken -> eingefallener Bauch -> Rippen -> Hals -> in den Kopf
  const ribs = (i, u, s) => { const y = s; let k = 1; if (y > 0.42 && y < 0.78) k += Math.max(0, Math.sin((y - 0.42) * 120)) * 0.06; return k; };
  SK.tube([{ o: anchor(J.hips, 0, -0.08, 0), b: J.hips, r: 0.07 }, { o: anchor(J.hips, 0, 0.01, 0), b: J.spine, r: 0.105 }, { o: anchor(J.spine, 0, 0.2, 0.005), b: J.spine, r: 0.07 }, { o: J.chest, b: J.chest, r: 0.085 },
    { o: anchor(J.chest, 0, 0.18, 0.01), b: J.chest, r: 0.14 }, { o: anchor(J.chest, 0, 0.36, 0.01), b: J.chest, r: 0.13 }, { o: anchor(J.chest, 0, 0.44, 0.01), b: J.chest, r: 0.075 },
    { o: J.neck, b: J.neck, r: 0.04 }, { o: anchor(J.neck, 0, 0.16, 0), b: J.neck, r: 0.032 }, { o: anchor(J.head, 0, 0.05, 0.01), b: J.head, r: 0.04 }], skin, { zs: 0.66, prof: ribs, seg: 20, dens: 80 });
  // Schulterbruecke (Schluesselbeine), damit die Arme in den Rumpf uebergehen
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R';
    const hip = grp(J.hips, sd * 0.085, -0.02, 0); J['hip' + k] = hip; const knee = grp(hip, 0, -0.84, 0); J['knee' + k] = knee;
    SK.tube([{ o: anchor(J.hips, sd * 0.06, 0.02, 0), b: J.hips, r: 0.06 }, { o: hip, b: hip, r: 0.052 }, { o: anchor(hip, 0, -0.45, 0.005), b: hip, r: 0.04 }, { o: knee, b: knee, r: 0.04 },
      { o: anchor(knee, 0, -0.4, -0.005), b: knee, r: 0.03 }, { o: anchor(knee, 0, -0.82, 0), b: knee, r: 0.022 }, { o: anchor(knee, 0, -0.86, 0.12), b: knee, r: 0.02 }, { o: anchor(knee, 0, -0.875, 0.24), b: knee, r: 0.012 }], skin, { kind: 'legs' });
    const sh = grp(J.chest, sd * 0.17, 0.41, 0); J['sh' + k] = sh; const el = grp(sh, 0, -0.8, 0); J['el' + k] = el; const wr = grp(el, 0, -0.78, 0); J['wr' + k] = wr;
    SK.tube([{ o: anchor(J.chest, sd * 0.02, 0.43, 0.02), b: J.chest, r: 0.03 }, { o: sh, b: sh, r: 0.04 }, { o: anchor(sh, 0, -0.4, 0), b: sh, r: 0.03 }, { o: el, b: el, r: 0.03 },
      { o: anchor(el, 0, -0.4, 0), b: el, r: 0.022 }, { o: wr, b: wr, r: 0.019 }, { o: anchor(wr, 0, -0.1, 0), b: wr, r: 0.03 }], skin, { ox: 1 });
    J['fing' + k] = [];
    for (let f = 0; f < 4; f++) { const f1 = grp(wr, (f - 1.5) * 0.019, -0.11, 0); f1.rotation.z = (f - 1.5) * -0.06; const f2 = grp(f1, 0, -0.15, 0);
      SK.tube([{ o: anchor(wr, (f - 1.5) * 0.012, -0.06, 0), b: wr, r: 0.011 }, { o: f1, b: f1, r: 0.0085 }, { o: f2, b: f2, r: 0.0072 }, { o: anchor(f2, 0, -0.13 + f * 0.005, 0), b: f2, r: 0.0035 }], skin, { seg: 8, dens: 120, blendLen: 0.02 });
      J['fing' + k].push([f1, f2]); }
    const th = grp(wr, sd * -0.035, -0.035, 0.01); th.rotation.z = sd * 0.6; SK.tube([{ o: anchor(wr, sd * -0.02, -0.02, 0.005), b: wr, r: 0.011 }, { o: th, b: th, r: 0.008 }, { o: anchor(th, 0, -0.11, 0), b: th, r: 0.004 }], skin, { seg: 8, dens: 120, blendLen: 0.02 }); }
  // Wirbel auf dem Ruecken (kleine Hoecker)
  for (let i = 0; i < 9; i++) { const b = mesh(new THREE.SphereGeometry(0.014, 10, 8), skin, 0, 0.04 + i * 0.05, -0.078 - Math.sin(i / 8 * Math.PI) * 0.015, J.chest); b.scale.z = 0.6; }
  SK.finish();
  // Kopf
  const hd = new THREE.SphereGeometry(0.11, 32, 24); const hp = hd.attributes.position;
  for (let i = 0; i < hp.count; i++) { let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const ny = y / 0.11;
    y *= 1.55; if (ny < 0) { x *= 1 - (-ny) * 0.45; z *= 1 - (-ny) * 0.2; }
    if (z > 0.06 && Math.abs(x) > 0.025 && ny > 0.05 && ny < 0.45) z -= 0.018 * Math.sin((ny - 0.05) / 0.4 * Math.PI);
    if (z > 0.04 && ny < -0.05 && ny > -0.6) { x *= 0.9; }
    hp.setXYZ(i, x, y, z); }
  hd.computeVertexNormals(); const head = mesh(hd, skin, 0, 0.14, 0.01, J.head); head.scale.z = 1.05;
  for (const sd of [-1, 1]) { const so = mesh(new THREE.SphereGeometry(0.03, 16, 12), dark, sd * 0.042, 0.175, 0.085, J.head); so.scale.set(1, 1.25, 0.55);
    const ey = mesh(new THREE.SphereGeometry(0.0085, 10, 8), shine, sd * 0.042, 0.172, 0.1, J.head); J['eye' + (sd < 0 ? 'L' : 'R')] = ey;
    const gl = glow(0.09, [255, 255, 255]); gl.position.set(sd * 0.042, 0.172, 0.11); J.head.add(gl); (J.glows = J.glows || []).push(gl); }
  J.mouth = mesh(new THREE.SphereGeometry(0.03, 16, 12), dark, 0, 0.03, 0.098, J.head); J.mouth.scale.set(0.75, 1.7, 0.5);
  for (let i = 0; i < 7; i++) { const tth = mesh(new THREE.ConeGeometry(0.0045, 0.022, 5), shine, (i - 3) * 0.0075, 0.07 - Math.abs(i - 3) * 0.004, 0.106, J.head); tth.rotation.x = Math.PI; }
  R.traverse(o => { if (o.isMesh && o.material !== shine) { o.castShadow = true; o.receiveShadow = true; } });
  R.userData.J = J; return R;
}
// Posen: amt fuer Atmen/Zucken
function crPose(R, o = {}) { const J = R.userData.J;
  J.hips.position.y = 1.72 - (o.crouch || 0); J.hips.rotation.set(0, 0, 0);
  for (const k of ['L', 'R']) { const sd = k === 'L' ? -1 : 1; J['hip' + k].rotation.set(-(o.knee || 0) * 0.6, 0, sd * 0.04); J['knee' + k].rotation.set((o.knee || 0), 0, 0);
    J['sh' + k].rotation.set(o.armX ?? 0.08, 0, sd * (o.armZ ?? 0.06)); J['el' + k].rotation.set(o.elX ?? -0.15, 0, 0); J['wr' + k].rotation.set(o.wrX ?? 0.1, 0, 0);
    J['fing' + k].forEach(([a, b], i) => { a.rotation.x = (o.curl ?? 0.25) + Math.sin(i + (o.t || 0) * 3) * (o.twitch || 0); b.rotation.x = (o.curl ?? 0.25) * 1.4; }); }
  J.spine.rotation.set(o.bend ?? 0.2, 0, o.lean || 0); J.chest.rotation.set(o.bend2 ?? 0.25, 0, 0);
  J.neck.rotation.set(o.neck ?? -0.2, o.neckY || 0, 0); J.head.rotation.set(o.headX ?? 0, o.headY || 0, o.tilt ?? 0.35);
  if (o.arms) o.arms(J);
  const br = Math.sin((o.t || 0) * 1.7) * 0.015; J.chest.rotation.x += br; J.spine.rotation.x += br * 0.5;
  J.mouth.scale.y = 1.7 * (o.mouth ?? 1); for (const gl of J.glows) gl.material.opacity = o.eyes ?? 1; J.eyeL.visible = J.eyeR.visible = (o.eyes ?? 1) > 0.05; }

// Menschen aus rig.js, aber mit realistischem Material (kein Toon, keine Kontur)
function realistic(R) { const conv = new Map();
  R.traverse(o => { if (!o.isMesh) return; if (o.material.side === THREE.BackSide && o.material.isMeshBasicMaterial) { o.visible = false; return; }
    if (o.material.isMeshToonMaterial) { if (!conv.has(o.material)) conv.set(o.material, std(o.material.color, { map: o.material.map, side: o.material.side, roughness: 0.75 })); o.material = conv.get(o.material); }
    o.castShadow = true; o.receiveShadow = true; });
  const J = R.userData.J; J.faceMat = conv.get(J.faceMat) || J.faceMat; return R; }
// rig.js-Figur in einen durchgehenden Koerper umbauen: Beine, Becken, Rumpf, Hals und Arme als verformbare Schlaeuche
function smoothHuman(R, o) { const J = R.userData.J, s = R.userData.s, kid = !!o.kid;
  const legR = 0.065 * s, armR = 0.052 * s, torsoR = (kid ? 0.15 : 0.16) * s, torsoLen = (kid ? 0.22 : 0.34) * s, legL = (kid ? 0.34 : 0.42) * s, armL = (kid ? 0.24 : 0.29) * s, shY = torsoLen + torsoR * 1.15, headR = J.headR;
  const keep = new Set(); const mark = g => g.traverse(x => keep.add(x)); mark(J.head); mark(J.handL); mark(J.handR);
  R.traverse(x => { if (!x.isMesh || keep.has(x) || !x.visible) return; const gp = x.geometry.parameters || {};
    if (x.parent && x.parent.scale.z > 1.5) return; // Schuhe
    if (x.geometry.type === 'CapsuleGeometry' && gp.radius < armR * 0.5) return; // Daumen
    x.visible = false; });
  const mTop = std(o.top, { roughness: 0.9 }), mPants = std(o.pants, { roughness: 0.9 }), mSkin = std(o.skin, { roughness: 0.7 });
  const SK = skinner(R);
  SK.tube([{ o: anchor(J.hips, 0, -legR * 0.9, 0), b: J.hips, r: torsoR * 0.6 }, { o: anchor(J.hips, 0, legR * 0.2, 0), b: J.hips, r: torsoR * 0.98 }, { o: anchor(J.hips, 0, legR * 1.4, 0), b: J.hips, r: torsoR * 0.95 }], mPants, { zs: 0.74, seg: 20, kind: 'legs' });
  SK.tube([{ o: anchor(J.chest, 0, -legR * 0.4, 0), b: J.chest, r: torsoR * 0.96 }, { o: anchor(J.chest, 0, torsoLen * 0.5 + torsoR * 0.3, 0), b: J.chest, r: torsoR * 1.02 }, { o: anchor(J.chest, 0, shY - 0.02 * s, 0), b: J.chest, r: torsoR * 0.9 },
    { o: anchor(J.chest, 0, shY + 0.03 * s, 0), b: J.chest, r: torsoR * 0.5 }], mTop, { zs: 0.74, seg: 22 });
  SK.tube([{ o: anchor(J.chest, 0, shY - 0.02 * s, 0), b: J.chest, r: 0.05 * s }, { o: J.neck, b: J.neck, r: 0.05 * s }, { o: anchor(J.head, 0, -headR * 0.45, 0), b: J.head, r: 0.048 * s }], mSkin, { seg: 14 });
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R';
    SK.tube([{ o: anchor(J.hips, sd * 0.07 * s, legR * 0.3, 0), b: J.hips, r: legR * 1.05 }, { o: J['hip' + k], b: J['hip' + k], r: legR * 1.02 }, { o: J['knee' + k], b: J['knee' + k], r: legR * 0.92 },
      { o: anchor(J['knee' + k], 0, -legL * 0.92 - legR * 0.9, 0), b: J['knee' + k], r: legR * 0.78 }], mPants, { kind: 'legs' });
    SK.tube([{ o: anchor(J.chest, sd * torsoR * 0.55, shY - 0.05 * s, 0), b: J.chest, r: armR * 1.25 }, { o: J['sh' + k], b: J['sh' + k], r: armR * 1.1 }, { o: J['el' + k], b: J['el' + k], r: armR * 0.95 },
      { o: anchor(J['el' + k], 0, -armL * 0.85 - armR * 1.1, 0), b: J['el' + k], r: armR * 0.8 }], mTop);
    SK.tube([{ o: anchor(J['el' + k], 0, -armL * 0.85 - armR * 0.9, 0), b: J['el' + k], r: armR * 0.72 }, { o: anchor(J['el' + k], 0, -armL * 0.85 - armR * 1.8, 0), b: J['el' + k], r: armR * 0.7 }], mSkin);
  }
  SK.finish(); return R; }

// ------------------------------------------------------------------ Welt
const LX = 30;                               // Wohnzimmer
const CAMP = V(1.82, 2.28, 1.62);             // Babyphone-Kamera, Ecke vorne rechts
const CAM2P = V(LX + 3.2, 2.35, 2.75);        // "Kamera 2" im Wohnzimmer
function buildWorld() {
  textures();
  const S = new THREE.Scene(); S.background = new THREE.Color(0x000000);
  const cam = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.02, 80);
  const A = { S, cam };
  // ---------------- Kinderzimmer (x -2..2, z -1.8..1.8, Hoehe 2.5)
  const K = new THREE.Group(); S.add(K);
  const mWall = std(0xffffff, { map: T.wall }), mFloor = std(0xffffff, { map: T.floor, roughness: 0.6 }), mCeil = std(0xe8e6e0), wood = std(0xd8c4a0, { roughness: 0.6 }), white = std(0xf0eee8);
  plane(K, 4, 3.6, mFloor, 0, 0, 0, -Math.PI / 2); plane(K, 4, 3.6, mCeil, 0, 2.5, 0, Math.PI / 2);
  wall(K, 'x', -1.86, -2.06, 2.06, 2.5, mWall, [-0.95, 0.05, 0.95, 2.05]);
  wall(K, 'z', -2.06, -1.8, 1.8, 2.5, mWall, [0.5, 1.4, 0, 2.1]);
  wall(K, 'z', 2.06, -1.8, 1.8, 2.5, mWall); wall(K, 'x', 1.86, -2.06, 2.06, 2.5, mWall);
  for (const [x, z, w, d] of [[0, -1.79, 4, 0.02], [0, 1.79, 4, 0.02]]) bx(w, 0.08, d, white, x, 0.04, z, K); for (const x of [-1.99, 1.99]) bx(0.02, 0.08, 3.6, white, x, 0.04, 0, K);
  // Fenster mit Nacht dahinter, Vorhaenge
  for (const [w, h, x, y] of [[1.08, 0.06, -0.45, 0.95], [1.08, 0.06, -0.45, 2.05], [0.06, 1.1, -0.98, 1.5], [0.06, 1.1, 0.08, 1.5], [0.04, 1.1, -0.45, 1.5]]) bx(w, h, 0.1, white, x, y, -1.82, K);
  bx(1.2, 0.05, 0.22, white, -0.45, 0.93, -1.74, K);
  const glass = mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshStandardMaterial({ color: 0x0a0f18, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.55 }), -0.45, 1.5, -1.84, K);
  const night = mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ map: T.night }), -0.45, 1.6, -3.5, K);
  const curt = std(0x9a6f8e, { side: THREE.DoubleSide, roughness: 1 });
  for (const sd of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.42, 1.55, 24, 4); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 38) * 0.035); cg.computeVertexNormals();
    const c = mesh(cg, curt, -0.45 + sd * 0.68, 1.45, -1.72, K); c.castShadow = true; }
  bx(1.9, 0.03, 0.03, std(0x777777), -0.45, 2.22, -1.72, K);
  // Bett (Kopfende rechts)
  const B = new THREE.Group(); K.add(B);
  bx(1.66, 0.1, 0.9, wood, 1.15, 0.3, -1.35, B); for (const [x, z] of [[0.36, -0.94], [0.36, -1.76], [1.94, -0.94], [1.94, -1.76]]) bx(0.06, 0.3, 0.06, wood, x, 0.15, z, B);
  bx(0.06, 0.88, 0.9, wood, 1.97, 0.44, -1.35, B); bx(0.06, 0.6, 0.9, wood, 0.33, 0.3, -1.35, B);
  rbx(1.58, 0.18, 0.82, 0.05, white, 1.15, 0.44, -1.35, B);
  const pillow = rbx(0.38, 0.12, 0.58, 0.05, std(0xf4f0e8), 1.72, 0.58, -1.35, B); pillow.rotation.z = 0.12;
  const mBl = std(0xffffff, { map: T.blanket, side: THREE.DoubleSide, roughness: 0.95 });
  A.blLie = mesh(blanketGeo('lie'), mBl, 0.97, 0.5, -1.35, B); A.blSit = mesh(blanketGeo('sit'), mBl, 1.0, 0.5, -1.35, B);
  // Kinderzeichnungen, Sternengirlande, Regal, Spielzeug
  const pic = (t, x, y, z, ry, w = 0.32, P = K) => { const m = mesh(new THREE.PlaneGeometry(w, w * 1.25), std(0xffffff, { map: t }), x, y, z, P); m.rotation.y = ry; return m; };
  pic(T.draw1, 0.55, 1.45, -1.79, 0); pic(T.draw1, 1.25, 1.55, -1.79, 0.05, 0.26); A.draw2 = pic(T.draw2, -1.45, 1.35, -1.79, -0.04);
  const ns = bx(0.42, 0.46, 0.36, wood, 0.12, 0.23, -1.58, K);
  const starG = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.045 : 0.1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return s; })(), { depth: 0.04, bevelEnabled: false });
  A.starLamp = mesh(starG, new THREE.MeshStandardMaterial({ color: 0xffe9a0, emissive: 0xffc860, emissiveIntensity: 0.6 }), 0.12, 0.58, -1.6, K);
  const shelf = new THREE.Group(); shelf.position.set(-1.84, 0, -0.1); K.add(shelf);
  bx(0.3, 1.3, 0.04, wood, 0, 0.65, -0.48, shelf); bx(0.3, 1.3, 0.04, wood, 0, 0.65, 0.48, shelf); for (const y of [0.02, 0.45, 0.88, 1.29]) bx(0.3, 0.03, 1.0, wood, 0, y, 0, shelf);
  for (const y of [0.04, 0.47]) { const bk = mesh(new THREE.PlaneGeometry(0.9, 0.3), std(0xffffff, { map: T.books }), 0.15, y + 0.15, 0, shelf); bk.rotation.y = Math.PI / 2; }
  const toyCols = [0xc83c3c, 0x3c6cc8, 0xe8c040, 0x48a048];
  for (let i = 0; i < 9; i++) { const c = rbx(0.09, 0.09, 0.09, 0.01, std(toyCols[i % 4]), -0.6 + hsh(i) * 1.1, 0.045 + (i === 3 ? 0.09 : 0), 0.1 + hsh(i + 4) * 0.7, K); c.rotation.y = hsh(i + 2) * 3; }
  mesh(new THREE.SphereGeometry(0.11, 20, 14), std(0xd04848, { roughness: 0.4 }), -1.2, 0.11, 0.9, K);
  const rug = mesh(new THREE.CircleGeometry(1.05, 48), std(0xffffff, { map: T.rug, roughness: 1 }), 0.1, 0.006, 0.15, K); rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;
  // Teddy
  const ted = new THREE.Group(); const tm = std(0x8a5a32, { roughness: 1 });
  mesh(new THREE.SphereGeometry(0.09, 16, 12), tm, 0, 0.09, 0, ted).scale.set(1, 1.15, 0.85); mesh(new THREE.SphereGeometry(0.065, 16, 12), tm, 0, 0.22, 0.01, ted);
  for (const sd of [-1, 1]) { mesh(new THREE.SphereGeometry(0.025, 10, 8), tm, sd * 0.05, 0.28, 0, ted); mesh(new THREE.SphereGeometry(0.035, 10, 8), tm, sd * 0.08, 0.03, 0.04, ted); mesh(new THREE.SphereGeometry(0.03, 10, 8), tm, sd * 0.09, 0.12, 0.03, ted); mesh(new THREE.SphereGeometry(0.008, 8, 6), std(0x111111), sd * 0.024, 0.235, 0.065, ted); }
  mesh(new THREE.SphereGeometry(0.025, 10, 8), std(0xd8b890), 0, 0.205, 0.06, ted); A.ted = ted; K.add(ted);
  // Tuer zum Flur (Scharnier bei z = 0.5)
  A.door = new THREE.Group(); A.door.position.set(-2.0, 0, 1.4); K.add(A.door); bx(0.04, 2.08, 0.9, white, 0, 1.04, -0.45, A.door); mesh(new THREE.SphereGeometry(0.03, 10, 8), std(0xaaaaaa, { metalness: 0.8, roughness: 0.3 }), 0.05, 1.0, -0.8, A.door);
  for (const [h, z] of [[2.16, 0.47], [2.16, 1.43]]) bx(0.16, h, 0.05, white, -2.0, h / 2, z, K); bx(0.16, 0.05, 1.0, white, -2.0, 2.13, 0.95, K);
  // Babyphone-Kamera in der Ecke (sichtbar im Taschenlampenlicht)
  const camDev = new THREE.Group(); A.camDev = camDev; camDev.position.copy(CAMP); K.add(camDev); rbx(0.1, 0.12, 0.08, 0.02, white, 0, 0, 0, camDev); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16), std(0x111111, { roughness: 0.2 }), 0, 0.01, -0.045, camDev).rotation.x = Math.PI / 2;
  A.camLed = mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 }), 0.03, 0.04, -0.042, camDev); camDev.lookAt(V(-0.5, 0.6, -1.2)); camDev.rotateY(Math.PI);
  // ---------------- Flur (x -8.5..-2, z 0.3..1.6)
  const Hh = new THREE.Group(); S.add(Hh); const mHall = std(0xffffff, { map: T.hall });
  plane(Hh, 6.5, 1.3, mFloor, -5.25, 0, 0.95, -Math.PI / 2); plane(Hh, 6.5, 1.3, mCeil, -5.25, 2.5, 0.95, Math.PI / 2);
  wall(Hh, 'x', 0.24, -8.5, -2.06, 2.5, mHall, [-6.2, -5.3, 0, 2.1]); wall(Hh, 'x', 1.66, -8.5, -2.06, 2.5, mHall); wall(Hh, 'z', -8.56, 0.3, 1.6, 2.5, mHall);
  const run = mesh(new THREE.PlaneGeometry(5.5, 0.7), std(0x7a3a34, { roughness: 1 }), -5.0, 0.008, 0.95, Hh); run.rotation.x = -Math.PI / 2; run.receiveShadow = true;
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-7.6 + i * 1.3, 1.5 + hsh(i) * 0.15, 1.59); Hh.add(f); bx(0.36, 0.3, 0.02, std(0x2a2018), 0, 0, 0, f); const ph = mesh(new THREE.PlaneGeometry(0.3, 0.24), std(0xffffff, { map: T.photo }), 0, 0, -0.012, f); ph.rotation.y = Math.PI; }
  bx(0.9, 2.1, 0.05, white, -5.75, 1.05, 0.2, Hh);
  // ---------------- Wohnzimmer (x LX-3.5..LX+3.5, z -3..3, Hoehe 2.6)
  const Lr = new THREE.Group(); S.add(Lr); const mLiv = std(0xffffff, { map: T.living });
  plane(Lr, 7, 6, mFloor, LX, 0, 0, -Math.PI / 2); plane(Lr, 7, 6, mCeil, LX, 2.6, 0, Math.PI / 2);
  wall(Lr, 'x', -3.06, LX - 3.6, LX + 3.6, 2.6, mLiv); wall(Lr, 'x', 3.06, LX - 3.6, LX + 3.6, 2.6, mLiv); wall(Lr, 'z', LX - 3.56, -3, 3, 2.6, mLiv, [-1.2, 0.4, 0.9, 2.2]); wall(Lr, 'z', LX + 3.56, -3, 3, 2.6, mLiv, [1.2, 2.2, 0, 2.1]);
  mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: T.night }), LX - 4.5, 1.5, -0.4, Lr).rotation.y = Math.PI / 2;
  const sofaM = std(0x5d6470, { roughness: 1 });
  rbx(2.2, 0.42, 0.95, 0.06, sofaM, LX, 0.21, 0.4, Lr); rbx(2.2, 0.62, 0.24, 0.08, sofaM, LX, 0.66, 0.86, Lr); for (const sd of [-1, 1]) rbx(0.22, 0.62, 0.95, 0.08, sofaM, LX + sd * 1.08, 0.31, 0.4, Lr);
  for (const sd of [-1, 1]) rbx(0.95, 0.16, 0.8, 0.06, std(0x666e7a, { roughness: 1 }), LX + sd * 0.48, 0.48, 0.38, Lr);
  rbx(0.45, 0.4, 0.12, 0.05, std(0xc8a050, { roughness: 1 }), LX - 0.8, 0.72, 0.7, Lr).rotation.z = 0.2;
  bx(1.1, 0.06, 0.6, wood, LX, 0.42, -0.85, Lr); for (const [x, z] of [[-0.5, -1.1], [0.5, -1.1], [-0.5, -0.6], [0.5, -0.6]]) bx(0.05, 0.4, 0.05, wood, LX + x, 0.2, z, Lr);
  mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), white, LX + 0.25, 0.5, -0.8, Lr);
  bx(1.8, 0.5, 0.4, std(0x2a2a2e), LX, 0.25, -2.75, Lr); bx(1.4, 0.8, 0.06, std(0x111111, { roughness: 0.3 }), LX, 1.0, -2.78, Lr);
  A.tv = mesh(new THREE.PlaneGeometry(1.32, 0.74), new THREE.MeshBasicMaterial({ map: T.tv }), LX, 1.0, -2.745, Lr);
  A.tvLight = new THREE.PointLight(0x9ab8ff, 2.5, 6, 2); A.tvLight.position.set(LX, 1.0, -2.3); Lr.add(A.tvLight);
  mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.35, 16), std(0x8a6a4a), LX - 2.4, 0.18, -2.5, Lr); mesh(new THREE.SphereGeometry(0.4, 12, 10), std(0x3a6a3a), LX - 2.4, 0.7, -2.5, Lr).scale.y = 1.4;
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), std(0x333333), LX - 1.7, 0.75, 1.0, Lr); mesh(new THREE.ConeGeometry(0.22, 0.25, 16, 1, true), std(0xeee8dc, { side: THREE.DoubleSide }), LX - 1.7, 1.55, 1.0, Lr);
  const lrug = mesh(new THREE.PlaneGeometry(2.6, 1.8), std(0x8a7a66, { roughness: 1 }), LX, 0.006, -0.5, Lr); lrug.rotation.x = -Math.PI / 2; lrug.receiveShadow = true;
  for (let i = 0; i < 3; i++) { const f = mesh(new THREE.PlaneGeometry(0.5, 0.4), std(0xffffff, { map: T.photo }), LX - 1.2 + i * 1.0, 1.7, 3.0, Lr); f.rotation.y = Math.PI; }
  // ---------------- Figuren
  A.max = smoothHuman(realistic(RG.human({ h: 1.05, kid: true, skin: 0xf2cfae, top: 0x8fb3d9, pants: 0x8fb3d9, shoes: 0xf2cfae, hair: 0x8a5a2a, iris: 0x3a5a7a })), { kid: true, top: 0x8fb3d9, pants: 0x8fb3d9, skin: 0xf2cfae });
  A.maxLie = new THREE.Group(); K.add(A.maxLie); A.maxLie.rotation.z = -Math.PI / 2;
  A.you = smoothHuman(realistic(RG.human({ h: 1.66, skin: 0xe8c0a0, top: 0x4b525e, pants: 0x2a3040, hair: 0x2a1c14, iris: 0x4a2e1a })), { top: 0x4b525e, pants: 0x2a3040, skin: 0xe8c0a0 }); Lr.add(A.you);
  A.phone = mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, S);
  A.cr = creature(); S.add(A.cr);
  // ---------------- Licht
  A.hemi = new THREE.HemisphereLight(0x8090a8, 0x202020, 0.08); S.add(A.hemi);
  A.ir = new THREE.SpotLight(0xffffff, 30, 0, 1.15, 0.85, 2); A.ir.castShadow = true; A.ir.shadow.mapSize.set(1024, 1024); A.ir.shadow.bias = -0.0006; A.ir.shadow.camera.near = 0.2; A.ir.shadow.camera.far = 12; S.add(A.ir, A.ir.target);
  A.flash = new THREE.SpotLight(0xf4f6ff, 25, 0, 0.42, 0.55, 2); A.flash.castShadow = true; A.flash.shadow.mapSize.set(1024, 1024); A.flash.shadow.bias = -0.0006; A.flash.shadow.camera.near = 0.1; S.add(A.flash, A.flash.target);
  A.moon = new THREE.SpotLight(0x8ea8d8, 18, 0, 0.5, 0.8, 1.2); A.moon.position.set(-0.45, 2.6, -4.2); A.moon.target.position.set(0.4, 0, 0.4); S.add(A.moon, A.moon.target);
  A.nl = new THREE.PointLight(0xffb860, 0.35, 2.5, 2); A.nl.position.set(0.12, 0.7, -1.5); S.add(A.nl);
  S.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial && o.castShadow === false && o !== glass && o !== rug && o !== night) { o.castShadow = true; o.receiveShadow = true; } });
  return A;
}
export function build() { return { D: buildWorld() }; }

// ------------------------------------------------------------------ Grundzustand pro Bild
// mode: 'ir' (Babyphone-Nachtsicht, Licht aus der Kamera) | 'room' (Taschenlampe, Mondlicht)
function base(A, mode, irPos = CAMP) {
  A.cr.visible = false; A.max.visible = false; A.maxLie.visible = false; A.you.visible = false; A.phone.visible = false;
  A.blLie.visible = true; A.blSit.visible = false; A.door.rotation.y = 0; A.ted.position.set(1.38, 0.6, -1.66); A.ted.rotation.set(0, -0.4, 0.2);
  A.ir.visible = mode === 'ir'; A.flash.visible = mode === 'room'; A.moon.visible = mode === 'room'; A.nl.visible = true;
  A.hemi.intensity = mode === 'ir' ? 0.05 : 0.12; A.ir.position.copy(irPos); A.tvLight.visible = mode === 'ir2';
  if (mode === 'ir2') { A.ir.visible = true; A.ir.intensity = 26; }
  else A.ir.intensity = 30;
  A.camLed.visible = true; A.camDev.visible = mode === 'room';
}
function irAim(A, target) { A.ir.target.position.copy(target); A.ir.target.updateMatrixWorld(); }
// Koerperteile unter der Decke ausblenden, damit nichts durch Decke/Matratze sticht
function parts(M) { const U = M.userData; if (U.parts) return U.parts; const J = U.J; const under = (o, g) => { for (let x = o; x; x = x.parent) if (x === g) return true; return false; };
  U.parts = { head: [], legs: [], body: [] }; M.traverse(o => { if (!o.isMesh || !o.visible) return; if (o.userData.kind === 'legs') U.parts.legs.push(o); else if (under(o, J.neck)) U.parts.head.push(o); else if (under(o, J.hipL) || under(o, J.hipR) || o.parent === J.hips) U.parts.legs.push(o); else U.parts.body.push(o); }); return U.parts; }
function showParts(M, legs, body) { const P = parts(M); P.legs.forEach(o => o.visible = legs); P.body.forEach(o => o.visible = body); P.head.forEach(o => o.visible = true); }
// Mund passend zur Stimme: Lautstaerke-Huellkurve aus timeline.json
function envAt(t) { const E = window.TL.env; if (!E) return 0; const i = t * 30, a = Math.floor(i); return L(E[a] || 0, E[a + 1] || 0, i - a); }
function speaking(sh, t, i = 0) { return t >= segT(sh, i) - 0.02 && t < segE(sh, i) + 0.05; }
const MOUTHS = {};
function mouthTex(skin, open, mood) { const k = `${skin}|${open}|${mood}`; if (MOUTHS[k]) return MOUTHS[k];
  const c = cvs(1024, 512, g => { g.fillStyle = skin; g.fillRect(0, 0, 1024, 512); const cx = 256, my = 330, o = open / 5;
    g.fillStyle = 'rgba(200,120,110,.18)'; g.beginPath(); g.ellipse(cx - 92, my - 46, 26, 13, 0, 0, 7); g.ellipse(cx + 92, my - 46, 26, 13, 0, 0, 7); g.fill();
    if (mood === 'flat') { g.fillStyle = 'rgba(60,60,90,.22)'; g.beginPath(); g.ellipse(cx - 70, my - 90, 32, 14, 0, 0, 7); g.ellipse(cx + 70, my - 90, 32, 14, 0, 0, 7); g.fill(); }
    const w = mood === 'scared' ? 30 - o * 4 : 36 - o * 8, h = 3 + o * (mood === 'scared' ? 46 : 34), dy = mood === 'scared' ? 6 : 0;
    if (open === 0) { g.strokeStyle = '#7a3a34'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w, my + dy); g.quadraticCurveTo(cx, my + dy + (mood === 'scared' ? -6 : 4), cx + w, my + dy); g.stroke(); return; }
    g.fillStyle = '#2a0b0c'; g.beginPath(); g.ellipse(cx, my + dy + h * 0.3, w, h, 0, 0, 7); g.fill(); g.save(); g.clip();
    g.fillStyle = '#f2ede4'; g.fillRect(cx - w, my + dy + h * 0.3 - h - 2, w * 2, Math.min(12, h * 0.35)); g.fillStyle = '#b84a52'; g.beginPath(); g.ellipse(cx, my + dy + h * 1.15, w * 0.7, h * 0.45, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = '#8a3c3a'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, my + dy + h * 0.3, w, h, 0, 0, 7); g.stroke(); });
  const t = tex(c); MOUTHS[k] = t; return t; }
function mouth(M, open, mood) { RG.setFace(M, mouthTex(M.userData.skinCss, Math.max(0, Math.min(5, Math.round(open * 5))), mood)); }
// Max liegend im Bett (nur Kopf schaut aus der Decke)
function maxLie(A, t, o = {}) { A.maxLie.visible = true; const M = A.max; if (M.parent !== A.maxLie) A.maxLie.add(M); M.visible = true; RG.rest(M);
  M.position.set(0, 0, 0); M.rotation.set(0, -Math.PI / 2, 0); A.maxLie.position.set(0.84, 0.7 + Math.sin(t * 1.4) * 0.004, -1.35);
  const J = M.userData.J; J.head.rotation.set(0, 0, 0); J.neck.rotation.x = -0.1; J.head.rotation.y = o.headY ?? 0.35; J.shL.rotation.x = J.shR.rotation.x = 0; J.shL.rotation.z = -0.15; J.shR.rotation.z = 0.15;
  RG.expr(M, 'blink'); mouth(M, 0.2, 'calm'); showParts(M, false, false); A.blLie.visible = true; A.blSit.visible = false; return M; }
// Max sitzt aufrecht im Bett
function maxSit(A, t, o = {}) { const M = A.max; if (M.parent !== A.S) A.S.add(M); M.visible = true; RG.rest(M); const J = M.userData.J;
  M.position.set(1.42, 0.53 - J.hips.position.y + 0.08, -1.35); M.rotation.set(0, o.ry ?? -Math.PI / 2 - 0.35, 0);
  J.hipL.rotation.x = J.hipR.rotation.x = -1.5; J.kneeL.rotation.x = J.kneeR.rotation.x = 0.1; J.chest.rotation.x = o.lean ?? 0.06;
  J.shL.rotation.set(-0.75, 0, -0.12); J.shR.rotation.set(-0.75, 0, 0.12); J.elL.rotation.x = J.elR.rotation.x = -1.15; showParts(M, false, true);
  J.chest.rotation.y = o.cy || 0; J.head.rotation.set(o.hx ?? 0, o.hy ?? 0, o.hz ?? 0); RG.expr(M, o.expr || 'worried', { pup: o.pup ?? 0.6, lookX: o.lookX || 0, lookY: o.lookY || 0, lid: o.lid, brow: o.brow, by: o.by }); mouth(M, o.open ?? 0, o.mood || 'scared');
  A.blLie.visible = false; A.blSit.visible = true; A.ted.position.set(1.25, 0.54, -1.0); A.ted.rotation.set(0, 0.6, 1.3); return M; }
const CORNER = V(-1.45, 0, -1.25);
function crCorner(A, t, o = {}) { const R = A.cr; R.visible = true; R.position.copy(CORNER); R.rotation.set(0, o.ry ?? 0.45, 0);
  crPose(R, { t, bend: 0.35, bend2: 0.45, neck: -0.5, headX: -0.05, tilt: o.tilt ?? 0.5, knee: 0.55, crouch: 0.3, armX: -1.05, elX: -0.35, eyes: o.eyes ?? 1, twitch: 0.08, curl: 0.5, lean: 0.12 }); return R; }
// ueber Max gebeugt, neben dem Bett
function crBed(A, t, o = {}) { const R = A.cr; R.visible = true; R.position.set(-0.08, 0, -1.22); R.rotation.set(0, Math.PI / 2, 0);
  crPose(R, { t, bend: 0.85, bend2: 0.65, neck: -0.1 + (o.neckX || 0), headX: 0.2, headY: o.headY || 0, tilt: o.tilt ?? 0.25, knee: 0.4, crouch: 0.16, eyes: o.eyes ?? 0.9, mouth: o.mouth, twitch: 0.12, curl: 0.5,
    arms: J => { J.shL.rotation.set(-1.45, 0, -0.22); J.elL.rotation.x = -0.05; J.shR.rotation.set(-2.0, 0, 0.12); J.elR.rotation.x = -0.45; J.wrR.rotation.x = -1.9; } }); return R; }
function crCouch(A, t, k = 1, o = {}) { const R = A.cr; R.visible = true; R.position.set(LX + 0.3, 0, 1.55); R.rotation.set(0, Math.PI, 0);
  crPose(R, { t, bend: L(0.15, 0.8, k), bend2: L(0.2, 0.5, k), neck: L(-0.15, 0.05, k), headX: 0.3, headY: o.headY || 0, tilt: 0.3, knee: L(0.9, 0.35, k), crouch: L(0.75, 0.15, k), eyes: o.eyes ?? 1, twitch: 0.1, curl: 0.55, mouth: o.mouth,
    arms: J => { J.shL.rotation.set(L(-0.3, -1.0, k), 0, -0.12); J.shR.rotation.set(L(-0.3, -1.0, k), 0, 0.12); J.elL.rotation.x = L(-0.1, -1.8, k); J.elR.rotation.x = L(-0.1, -1.8, k); } }); return R; }
function youCouch(A, t) { const Y = A.you; Y.visible = true; RG.rest(Y); const J = Y.userData.J; const s = Y.userData.s;
  Y.position.set(LX + 0.3, 0.42 + 0.066 * s - 0.78 * s + 0.02, 0.42); Y.rotation.set(0, Math.PI, 0);
  J.hipL.rotation.x = J.hipR.rotation.x = -1.55; J.kneeL.rotation.x = J.kneeR.rotation.x = 1.45; J.chest.rotation.x = 0.12; J.neck.rotation.x = 0.3; J.head.rotation.x = 0.25;
  J.shL.rotation.set(-0.75, 0, 0.25); J.shR.rotation.set(-0.75, 0, -0.25); J.elL.rotation.x = J.elR.rotation.x = -1.15;
  Y.updateMatrixWorld(true); const p = V(0, 0, 0); J.handR.getWorldPosition(p); const q = V(0, 0, 0); J.handL.getWorldPosition(q); A.phone.visible = true; A.phone.position.copy(p.add(q).multiplyScalar(0.5)).add(V(0, 0.05, -0.02)); A.phone.rotation.set(-0.9, 0, 0); return Y; }
function faceP(A) { A.cr.updateMatrixWorld(true); return A.cr.userData.J.head.localToWorld(V(0, 0.12, 0.09)); }
function irCam(A, target, f = 64, pos = CAMP) { look(A.cam, pos, target); fov(A.cam, f); }

// ------------------------------------------------------------------ 2D: Nachtsicht-Look, Kamera-Overlay, Stoerungen
let NZ = null, SCAN = null, FEED = null, SMALL = null;
function initFx() { if (NZ) return; NZ = []; for (let k = 0; k < 8; k++) NZ.push(cvs(270, 480, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = Math.random() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }));
  SCAN = cvs(CW, CH, g => { g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < CH; y += 4) g.fillRect(0, y, CW, 2); });
  FEED = cvs(CW, CH, () => {}); SMALL = cvs(CW, CH, () => {}); }
const MONO = '"DejaVu Sans Mono", monospace';
// Infrarot: grau-gruen, hart, verrauscht; zoom = digitale Vergroesserung (Pixel)
function irLook(g, t, o = {}) { initFx();
  if (o.px) { const s = SMALL.getContext('2d'), w = Math.round(CW / o.px), h = Math.round(CH / o.px); s.clearRect(0, 0, CW, CH); s.drawImage(g.canvas, 0, 0, w, h); g.save(); g.imageSmoothingEnabled = false; g.drawImage(SMALL, 0, 0, w, h, 0, 0, CW, CH); g.restore(); }
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, CW, CH);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(214,232,214)'; g.fillRect(0, 0, CW, CH);
  g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgb(16,22,18)'; g.fillRect(0, 0, CW, CH);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.35 + (o.noise || 0); g.drawImage(NZ[Math.floor(t * 30) % 8], 0, 0, CW, CH);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(SCAN, 0, (Math.floor(t * 60) % 2) * 2);
  const vg = g.createRadialGradient(CW / 2, CH / 2, CH * 0.25, CW / 2, CH / 2, CH * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, CW, CH);
  // langsam laufender heller Streifen
  const by = ((t * 0.12) % 1.3 - 0.15) * CH; const bg = g.createLinearGradient(0, by - 60, 0, by + 60); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(0.5, 'rgba(220,255,220,.05)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = bg; g.fillRect(0, by - 60, CW, 120);
  g.restore(); }
// Bildstoerung (amt 0..1)
function glitch(g, t, amt, seed = 0) { if (amt <= 0) return; initFx(); const f = Math.floor(t * 30) + seed;
  const n = Math.round(4 + amt * 14); for (let i = 0; i < n; i++) { const y = hsh(f * 13 + i) * CH, h = 6 + hsh(f * 7 + i) * 90 * amt, dx = (hsh(f * 3 + i) - 0.5) * 260 * amt; g.drawImage(g.canvas, 0, y, CW, h, dx, y, CW, h); }
  if (amt > 0.3) { g.save(); g.globalAlpha = 0.25 * amt; g.globalCompositeOperation = 'lighter'; g.drawImage(g.canvas, 8 * amt, 0); g.restore(); }
  for (let i = 0; i < Math.round(amt * 6); i++) { const x = hsh(f + i * 5) * CW, y = hsh(f * 2 + i) * CH, w = 40 + hsh(f + i) * 300, h = 10 + hsh(f * 9 + i) * 50; g.save(); g.globalAlpha = 0.8; g.drawImage(NZ[(f + i) % 8], 0, 0, 60, 20, x, y, w, h); g.restore(); }
  if (amt > 0.6 && hsh(f) > 0.6) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, hsh(f + 1) * CH, CW, 30 + hsh(f + 2) * 120); } }
function staticFull(g, t, a = 1) { initFx(); g.save(); g.globalAlpha = a; g.drawImage(NZ[Math.floor(t * 30) % 8], 0, 0, CW, CH); g.globalAlpha = a * 0.5; g.fillStyle = '#000'; for (let i = 0; i < 6; i++) { const y = ((t * 900 + i * 380) % (CH + 200)) - 100; g.fillRect(0, y, CW, 40); } g.restore(); }
const pad = n => String(n).padStart(2, '0');
function clockStr(ts, el) { const [h, m, s] = ts.split(':').map(Number); const tot = h * 3600 + m * 60 + s + Math.floor(el); return `${pad(Math.floor(tot / 3600) % 24)}:${pad(Math.floor(tot / 60) % 60)}:${pad(tot % 60)}`; }
function txt(g, s, x, y, size, col = '#fff', align = 'left', font = MONO, weight = 700) { g.save(); g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
// Sprechpegel aus der Zeitachse (Stimmen, die "durch das Babyphone" kommen)
function level(t) { const TL = window.TL; let v = 0.12 + hsh(Math.floor(t * 20)) * 0.12; for (const s of TL.shots) for (const sg of s.segs) if ((sg.v === 'bruder' || sg.v === 'wesen') && t >= sg.s && t < sg.e) v = 0.55 + hsh(Math.floor(t * 25) + 3) * 0.45; return v; }
function camUI(g, t, shot, o = {}) { const el = t - shot.s; const lab = o.label || 'KAMERA 1 · KINDERZIMMER';
  g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; const m = 46, l = 60;
  for (const [x, y, dx, dy] of [[m, 150, 1, 1], [CW - m, 150, -1, 1], [m, CH - 170, 1, -1], [CW - m, CH - 170, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * l); g.lineTo(x, y); g.lineTo(x + dx * l, y); g.stroke(); }
  g.restore();
  if (Math.floor(t * 1.6) % 2 === 0) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(78, 214, 13, 0, 7); g.fill(); }
  txt(g, 'LIVE', 102, 215, 34); txt(g, lab, 66, 268, 30, '#e8ffe8');
  // Signal + Akku
  for (let i = 0; i < 4; i++) { g.fillStyle = i < (o.signal ?? 3) ? '#fff' : 'rgba(255,255,255,.3)'; g.fillRect(CW - 220 + i * 18, 228 - i * 9, 12, 12 + i * 9); }
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(CW - 136, 204, 64, 30); g.fillStyle = '#fff'; g.fillRect(CW - 70, 212, 6, 14); g.fillRect(CW - 132, 208, 40, 22);
  txt(g, 'IR', CW - 70, 272, 28, '#e8ffe8', 'right');
  txt(g, clockStr(shot.ts || '02:13:00', el), CW - 66, CH - 232, 40, '#fff', 'right'); txt(g, 'SA 14.11.', CW - 66, CH - 284, 28, '#e8ffe8', 'right');
  txt(g, '21,5°C', 66, CH - 232, 30, '#e8ffe8');
  // Mikro-Pegel
  const lv = o.level ?? level(t); g.save(); g.translate(66, CH - 300); for (let i = 0; i < 10; i++) { g.fillStyle = i / 10 < lv ? (i > 7 ? '#ff4a4a' : '#d8ffd8') : 'rgba(255,255,255,.18)'; g.fillRect(i * 17, 0, 12, 24); } g.restore();
  // Lautsprecher-Symbol
  g.save(); g.translate(66, CH - 340); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -8); g.lineTo(10, -8); g.lineTo(22, -18); g.lineTo(22, 18); g.lineTo(10, 8); g.lineTo(0, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; for (const r of [10, 18]) { g.beginPath(); g.arc(24, 0, r, -0.8, 0.8); g.stroke(); } g.restore();
  if (o.zoom) txt(g, `ZOOM ${o.zoom}`, CW / 2, CH - 232, 30, '#e8ffe8', 'center'); }
// Benachrichtigung "Bewegung erkannt"
function banner(g, k, txt1 = 'BEWEGUNG ERKANNT', txt2 = 'Kinderzimmer · gerade eben') { if (k <= 0) return; const y = L(-120, 330, easeOut(clamp(k / 0.25)));
  g.save(); g.translate(CW / 2, y); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.beginPath(); g.roundRect(-440, -70, 880, 140, 34); g.fillStyle = 'rgba(28,28,32,.94)'; g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#ff3b3b'; g.beginPath(); g.roundRect(-410, -42, 84, 84, 20); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-368, -26); g.lineTo(-342, 22); g.lineTo(-394, 22); g.closePath(); g.fill(); g.fillStyle = '#ff3b3b'; g.fillRect(-370, -10, 4, 18); g.fillRect(-370, 12, 4, 4);
  g.fillStyle = '#fff'; g.font = '800 34px Montserrat'; g.textBaseline = 'middle'; g.fillText(txt1, -300, -16); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '700 26px Montserrat'; g.fillText(txt2, -300, 24); g.restore(); }
// Handy mit Babyphone-App, das aktuelle Kamerabild auf dem Display; Hintergrund: dunkles Wohnzimmer im Fernsehlicht
function phoneView(g, t, shot, o = {}) { initFx(); const fc = FEED.getContext('2d'); fc.clearRect(0, 0, CW, CH); fc.drawImage(g.canvas, 0, 0);
  const tv = 0.55 + Math.sin(t * 7) * 0.12 + Math.sin(t * 17.3) * 0.08 + (hsh(Math.floor(t * 4)) - 0.5) * 0.2;
  const bg = g.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, `rgb(${Math.round(20 + 30 * tv)},${Math.round(26 + 36 * tv)},${Math.round(44 + 60 * tv)})`); bg.addColorStop(1, '#07070a'); g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(CW * 0.5, CH * 1.05, CW * 0.9, CH * 0.22, 0, 0, 7); g.fill(); // Sofakante unscharf
  g.fillStyle = `rgba(150,180,255,${0.08 * tv})`; g.fillRect(0, 0, CW, CH);
  const sw = Math.sin(t * 0.9) * 6, sy = Math.sin(t * 1.3) * 8 + (o.dy || 0), rot = Math.sin(t * 0.7) * 0.012 + (o.rot || 0), sc = o.scale || 1;
  g.save(); g.translate(CW / 2 + sw, CH * 0.5 + sy); g.rotate(rot); g.scale(sc, sc);
  const pw = 760, ph = 1560; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 60; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 90); g.fillStyle = '#16171b'; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 6; g.strokeStyle = '#3a3c44'; g.stroke();
  const sx0 = -pw / 2 + 26, sy0 = -ph / 2 + 26, sW = pw - 52, sH = ph - 52; g.save(); g.beginPath(); g.roundRect(sx0, sy0, sW, sH, 70); g.clip();
  g.fillStyle = '#0c0d10'; g.fillRect(sx0, sy0, sW, sH);
  // Feed: Hochformat, mittig zugeschnitten
  const fh = sH - 330, fw = fh * CW / CH, fx = -fw / 2, fy = sy0 + 190; g.save(); g.beginPath(); g.rect(sx0, fy, sW, fh); g.clip(); g.drawImage(FEED, fx, fy, fw, fh); g.restore();
  // App-Oberflaeche
  g.fillStyle = '#fff'; g.font = '700 30px Montserrat'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(o.time || '23:47', sx0 + 60, sy0 + 46); g.textAlign = 'right'; g.fillText('5G  78 %', sx0 + sW - 60, sy0 + 46);
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(-70, sy0 + 26, 140, 40, 20); g.fill();
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 40px Montserrat'; g.fillText('Babyphone', sx0 + 50, sy0 + 130); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 26px Montserrat'; g.fillText('Max · Kinderzimmer', sx0 + 50, sy0 + 170);
  g.fillStyle = '#ff2a2a'; g.beginPath(); g.roundRect(sx0 + sW - 190, sy0 + 108, 140, 46, 23); g.fill(); g.fillStyle = '#fff'; g.font = '800 26px Montserrat'; g.textAlign = 'center'; g.fillText('● LIVE', sx0 + sW - 120, sy0 + 132);
  const by = sy0 + sH - 85; [['MIKRO', -220], ['TON', 0], ['LICHT', 220]].forEach(([n, x], i) => { g.beginPath(); g.arc(x, by - 18, 46, 0, 7); g.fillStyle = i === 1 ? '#3a7cff' : 'rgba(255,255,255,.14)'; g.fill(); g.fillStyle = '#fff'; g.font = '700 20px Montserrat'; g.fillText(n, x, by + 48);
    g.save(); g.translate(x, by - 18); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5;
    if (i === 0) { g.beginPath(); g.roundRect(-9, -22, 18, 30, 9); g.fill(); g.beginPath(); g.arc(0, 0, 16, 0.2, Math.PI - 0.2); g.stroke(); g.fillRect(-2, 14, 4, 8); }
    if (i === 1) { g.beginPath(); g.moveTo(-16, -7); g.lineTo(-6, -7); g.lineTo(6, -18); g.lineTo(6, 18); g.lineTo(-6, 7); g.lineTo(-16, 7); g.fill(); g.beginPath(); g.arc(8, 0, 14, -0.8, 0.8); g.stroke(); }
    if (i === 2) { g.beginPath(); g.arc(0, -4, 12, 0, 7); g.fill(); g.fillRect(-6, 10, 12, 8); }
    g.restore(); });
  if (o.ui) o.ui(g, sx0, sy0, sW, sH);
  g.restore(); g.restore();
  // Bildschirmlicht-Reflex
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.05; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(CW * 0.2, 0); g.lineTo(CW * 0.45, 0); g.lineTo(CW * 0.1, CH); g.lineTo(-CW * 0.15, CH); g.fill(); g.restore(); }
// Normales Nachtbild (Taschenlampe): kalt, verrauscht
function nightLook(g, t, k = 1) { initFx(); g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${0.35 * k})`; g.fillRect(0, 0, CW, CH);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(205,212,236)'; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.18; g.drawImage(NZ[Math.floor(t * 30) % 8], 0, 0, CW, CH); g.restore(); }
const segT = (sh, i, o = 0) => sh.segs[i] ? sh.segs[i].s + o : 1e9;
const segE = (sh, i, o = 0) => sh.segs[i] ? sh.segs[i].e + o : 1e9;

// ------------------------------------------------------------------ Shots (3D)
const ROOMT = V(-0.15, 0.75, -1.05);
export const SHOTS = {
  // Hook: Max sitzt und starrt in die linke Ecke – dort schaelt sich langsam etwas aus dem Dunkel
  hook(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, V(-0.3, 0.9, -1)); maxSit(A, t, { hy: 0.55, hx: -0.1 }); const k = sm(0.25, 0.85, p); crCorner(A, t, { eyes: sm(0.55, 0.8, p) });
    A.cr.position.copy(CORNER).add(V(-0.25 * (1 - k), 0, -0.1 * (1 - k)));
    const fp = faceP(A).lerp(V(CORNER.x, 1.0, CORNER.z), 0.45); irCam(A, lerpV(V(-0.9, 1.05, -1.2), fp, ease(p)), L(52, 40, ease(p)));
    return { world: A, vig: 0.3, post2d: g => { irLook(g, t, { px: L(1, 2, p) }); camUI(g, t, sh, { zoom: p > 0.3 ? '2.0x' : '1.4x' }); glitch(g, t, p > 0.92 ? 1 : (hsh(Math.floor(t * 30)) > 0.93 ? 0.3 : 0)); } }; },
  babysit(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); irCam(A, ROOMT, 62);
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t); phoneView(g, t, sh, { time: '23:47' }); } }; },
  sleep(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); A.ted.position.set(1.3, 0.62, -1.12);
    irCam(A, lerpV(V(0.7, 0.7, -1.1), V(1.5, 0.64, -1.32), ease(p)), L(58, 40, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t); camUI(g, t, sh); } }; },
  beep(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t, { headY: L(0.35, 0.1, sm(0.6, 1, p)) }); irCam(A, V(0.9, 0.75, -1.15), 54);
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t); camUI(g, t, sh); banner(g, t - sh.s - 0.15); } }; },
  sit(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxSit(A, t, { cy: 0.25, hy: 0.7, hx: -0.12, lookX: 0.8, lid: -0.5, pup: 0.45, brow: 0.38, by: 0.08, open: 0.25 }); irCam(A, lerpV(V(1.0, 0.85, -1.3), V(1.3, 0.9, -1.35), ease(p)), L(40, 30, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: 1.6 }); camUI(g, t, sh, { zoom: '2.0x' }); } }; },
  who(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); const M = maxSit(A, t, { cy: 0.3, hy: 0.75, hx: -0.12, lookX: 0.8, lid: -0.45, pup: 0.5, brow: 0.35, by: 0.07, open: speaking(sh, t) ? 0.15 + envAt(t) * 0.85 : 0.2, mood: 'scared' });
    irCam(A, V(1.34, 0.98, -1.37), 15);
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: 1.4 }); camUI(g, t, sh, { zoom: '6.0x' }); } }; },
  empty(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, V(-1, 1, -1.2)); maxSit(A, t, { hy: 0.55 }); irCam(A, lerpV(V(-0.9, 1.0, -1.1), V(-1.55, 1.35, -1.45), ease(p)), L(44, 26, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: L(1.4, 2.6, p) }); camUI(g, t, sh, { zoom: p < 0.5 ? '2.0x' : '4.0x' }); } }; },
  // Bild flackert -> plotzlich steht es in der Ecke
  flicker(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, V(-1, 1, -1.2)); maxSit(A, t, { hy: 0.55 }); const tr = segE(sh, 0, 0.3), on = t >= tr;
    if (on) crCorner(A, t, { tilt: 0.45 + (t - tr) * 0.1 });
    irCam(A, on ? faceP(A).lerp(V(CORNER.x, 1.1, CORNER.z), 0.35) : V(-1.4, 1.5, -1.3), on ? 34 : 28);
    return { world: A, vig: 0.35, shake: on && t - tr < 0.3 ? 0.012 : 0, post2d: g => { irLook(g, t, { px: 2.4 }); camUI(g, t, sh, { zoom: '4.0x' }); const d = Math.abs(t - tr); glitch(g, t, d < 0.35 ? 1 - d / 0.35 : (t < tr && t > tr - 1.2 ? 0.35 : 0)); if (d < 0.08) staticFull(g, t, 0.9); } }; },
  // Max dreht sich zur Kamera; hinten in der Ecke steht es weiter
  sagt(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); const tk = sm(0, 0.3, p); const M = maxSit(A, t, { cy: L(0, 0.75, tk), hy: L(0.55, 1.25, tk), hx: L(-0.1, -0.4, tk), hz: -0.15 * tk, expr: 'neutral', pup: 0.38, lid: -0.05, brow: -0.08, by: -0.02, lookY: 0.45, open: speaking(sh, t) ? envAt(t) * 0.8 : 0, mood: 'flat' });
    crCorner(A, t, { tilt: 0.5 + p * 0.25, ry: 0.85 });
    irCam(A, lerpV(V(0.4, 0.95, -1.2), V(1.15, 0.9, -1.3), ease(p)), L(52, 40, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: 1.6 }); camUI(g, t, sh, { zoom: '2.0x' }); glitch(g, t, hsh(Math.floor(t * 30)) > 0.9 ? 0.4 : 0); } }; },
  // POV: Flur, Taschenlampe, rennen
  run(W, p, t, sh) { const A = W.D; base(A, 'room'); A.door.rotation.y = -1.35; const x = L(-7.6, -2.9, ease(p)), bob = Math.sin(t * 15) * 0.045;
    const pos = V(x, 1.55 + bob, 0.95 + Math.sin(t * 7.5) * 0.04); look(A.cam, pos, V(x + 3, 1.3 + bob * 0.5, 0.95)); fov(A.cam, 70);
    A.flash.position.copy(pos).add(V(0, -0.15, -0.1)); A.flash.target.position.set(x + 3, 1.0 + Math.sin(t * 8) * 0.15, 0.95 + Math.sin(t * 5) * 0.2); A.flash.target.updateMatrixWorld();
    return { world: A, vig: 0.85, shake: 0.008, post2d: g => nightLook(g, t) }; },
  // Taschenlampe schwenkt vom Bett in die Ecke: leer
  door(W, p, t, sh) { const A = W.D; base(A, 'room'); A.door.rotation.y = -1.35; maxLie(A, t, { headY: 0.4 }); const pos = V(-1.75, 1.55, 0.95);
    const k = ease(sm(0.1, 0.8, p)); const tgt = lerpV(V(1.3, 0.6, -1.3), V(-1.6, 1.3, -1.6), k); look(A.cam, pos, lerpV(pos, tgt, 0.6).add(V(0, 0, 0))); A.cam.lookAt(tgt); fov(A.cam, 62);
    A.flash.position.copy(pos).add(V(0.05, -0.12, 0)); A.flash.target.position.copy(tgt); A.flash.target.updateMatrixWorld();
    return { world: A, vig: 0.85, shake: 0.004, post2d: g => nightLook(g, t) }; },
  asleep(W, p, t, sh) { const A = W.D; base(A, 'room'); A.door.rotation.y = -1.35; maxLie(A, t, { headY: 0.45 }); const pos = lerpV(V(0.9, 1.2, -0.3), V(1.05, 1.05, -0.55), ease(p));
    const tgt = V(1.62, 0.62, -1.33); look(A.cam, pos, tgt); fov(A.cam, 48); A.flash.position.copy(pos).add(V(0, -0.1, 0)); A.flash.target.position.copy(tgt); A.flash.target.updateMatrixWorld();
    return { world: A, vig: 0.8, shake: 0.003, post2d: g => nightLook(g, t) }; },
  // Zurueck unten, Blick aufs Handy: Rauschen, dann steht es neben dem Bett
  back(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); const tr = segE(sh, 1, 0.15), on = t >= tr; if (on) crBed(A, t);
    irCam(A, ROOMT, 62);
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t); if (!on) staticFull(g, t, 1 - sm(tr - 0.6, tr, t) * 0.0); glitch(g, t, on && t - tr < 0.25 ? 1 : 0); phoneView(g, t, sh, { time: '02:21', dy: L(80, 0, easeOut(clamp(p * 3))) }); } }; },
  bed(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); crBed(A, t, { tilt: 0.2 + p * 0.1 });
    irCam(A, lerpV(V(0.75, 1.15, -0.9), V(0.95, 1.4, -0.85), ease(p)), L(54, 42, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: 1.4 }); camUI(g, t, sh, { zoom: '1.4x' }); glitch(g, t, hsh(Math.floor(t * 30) + 5) > 0.9 ? 0.3 : 0); } }; },
  // Kopf dreht sich zur Kamera, viel weiter als ein Mensch koennte
  turn(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); const k = sm(0.15, 0.85, p);
    crBed(A, t, { neckX: -0.25 * k, headY: L(0, -1.5, ease(k)) + Math.sin(t * 23) * 0.015 * k, tilt: L(0.25, 0.45, k), eyes: L(0.5, 1, k), mouth: L(1, 1.35, k) });
    const h = faceP(A);
    irCam(A, lerpV(V(0.9, 1.45, -0.7), h, ease(p) * 0.9), L(40, 22, ease(p)));
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: L(1.6, 2.6, p) }); camUI(g, t, sh, { zoom: p < 0.5 ? '2.0x' : '4.0x' }); glitch(g, t, hsh(Math.floor(t * 30) + 2) > 0.88 ? 0.35 : 0); } }; },
  whisper(W, p, t, sh) { const A = W.D; base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); const sp = t >= segT(sh, 0) && t < segE(sh, 0);
    crBed(A, t, { neckX: -0.25, headY: -1.5 + Math.sin(t * 31) * 0.01, tilt: 0.45 + Math.sin(t * 1.3) * 0.05, mouth: 1.1 + envAt(t) * 0.9 });
    const h = faceP(A); irCam(A, h, L(13, 9, p));
    return { world: A, vig: 0.3, post2d: g => { irLook(g, t, { px: 3.2, noise: 0.1 }); camUI(g, t, sh, { zoom: '8.0x' }); glitch(g, t, sp ? 0.25 + hsh(Math.floor(t * 30)) * 0.3 : 0.1); } }; },
  // Umschalten: Kamera 2 – Wohnzimmer, du von hinten
  sw(W, p, t, sh) { const A = W.D; const tr = segE(sh, 0, 0.1), two = t >= tr;
    if (!two) { base(A, 'ir'); irAim(A, ROOMT); maxLie(A, t); crBed(A, t, { neckX: -0.25, headY: -1.5, tilt: 0.45 }); const h = faceP(A); irCam(A, h, 9); }
    else { base(A, 'ir2', CAM2P); irAim(A, V(LX + 0.2, 0.8, 0.3)); youCouch(A, t); irCam(A, V(LX + 0.25, 0.95, 0.2), 56, CAM2P); }
    return { world: A, vig: 0.35, post2d: g => { irLook(g, t, { px: two ? 1 : 3.2 }); camUI(g, t, sh, two ? { label: 'KAMERA 2 · WOHNZIMMER' } : { zoom: '8.0x' }); const d = Math.abs(t - tr); glitch(g, t, d < 0.5 ? 1 - d / 0.5 : 0); if (d < 0.12) staticFull(g, t, 1); } }; },
  // Ihr habt keine zweite Kamera. Hinter dem Sofa richtet es sich auf.
  nocam(W, p, t, sh) { const A = W.D; base(A, 'ir2', CAM2P); irAim(A, V(LX + 0.2, 0.8, 0.3)); youCouch(A, t); const tr = segE(sh, 0, -0.4); const k = ease(clamp((t - tr) / 1.6));
    if (t >= tr) crCouch(A, t, k, { eyes: k, headY: 0.4 * sm(0.8, 1, k), mouth: 1 + 0.4 * k }); const end = sh.e - 0.35;
    const zoom = sm(0.75, 1, k); irCam(A, lerpV(V(LX + 0.25, 0.95, 0.2), V(LX + 0.3, 1.6, 0.9), zoom), L(56, 34, zoom), CAM2P);
    return { world: A, vig: 0.35, shake: t > end - 0.2 ? 0.02 : 0, post2d: g => { irLook(g, t, { px: L(1, 1.8, zoom) }); camUI(g, t, sh, { label: 'KAMERA 2 · WOHNZIMMER', zoom: zoom > 0.3 ? '2.0x' : null }); glitch(g, t, t > end - 0.3 ? 1 : 0); if (t > end) { g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); txt(g, 'VERBINDUNG GETRENNT', CW / 2, CH / 2, 44, '#fff', 'center'); } } }; },
};
SHOTS._billboard = () => {}; SHOTS._shake = shake;

// ------------------------------------------------------------------ 2D-Szenen
function title(g, p, t, sh) { initFx(); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); staticFull(g, t, 0.22);
  const k = easeOut(clamp(p / 0.25)); g.save(); g.globalAlpha = k; const jit = hsh(Math.floor(t * 20)) > 0.75 ? (hsh(Math.floor(t * 20) + 1) - 0.5) * 30 : 0;
  g.font = '400 190px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff2a2a'; g.fillText('NACHTSICHT', CW / 2 - 8 + jit, 840); g.fillStyle = '#2affd0'; g.fillText('NACHTSICHT', CW / 2 + 8 - jit, 846); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#f2f2f2'; g.fillText('NACHTSICHT', CW / 2, 843);
  g.font = '700 40px ' + MONO; g.fillStyle = '#cfe8cf'; g.fillText('FOLGE 1 · DAS BABYPHONE', CW / 2, 990);
  if (Math.floor(t * 1.6) % 2 === 0) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(CW / 2 - 70, 1110, 14, 0, 7); g.fill(); } g.font = '700 38px ' + MONO; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('REC', CW / 2 - 44, 1112);
  g.restore(); glitch(g, t, p < 0.12 || p > 0.88 ? 0.8 : 0.1); return { vig: 0.6 }; }
// Chat der Eltern auf dem Handy
function chat(g, p, t, sh) { initFx(); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
  phoneView(g, t, sh, { time: '23:48', ui: (g, x, y, w, h) => { g.fillStyle = '#0e0f13'; g.fillRect(x, y + 70, w, h - 70); g.fillStyle = '#1c1d23'; g.fillRect(x, y + 70, w, 130);
    g.fillStyle = '#e7a6c0'; g.beginPath(); g.arc(x + 90, y + 135, 38, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 34px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Mama', x + 150, y + 120); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '700 22px Montserrat'; g.fillText('online', x + 150, y + 156);
    const msgs = [['Sind auf der Hochzeit 💍', 0.05], ['Kommen erst um 3 heim.', 0.25], ['Max schläft schon. Babyphone ist an 😴', 0.45], ['Und lass ihn nicht allein!!', 0.7]];
    let yy = y + 280; for (const [m, at] of msgs) { const k = clamp((p - at) / 0.08); if (k <= 0) continue; g.save(); g.globalAlpha = k; g.font = '700 32px Montserrat'; const lines = wrap(g, m, w - 220); const bh = 34 + lines.length * 44, bw = Math.max(...lines.map(l => g.measureText(l).width)) + 60;
      g.translate(0, (1 - k) * 30); g.fillStyle = '#2a2c34'; g.beginPath(); g.roundRect(x + 40, yy, bw, bh, 26); g.fill(); g.fillStyle = '#fff'; lines.forEach((l, i) => g.fillText(l, x + 70, yy + 40 + i * 44)); g.restore(); yy += bh + 26; } } });
  return { vig: 0.5 }; }
function wrap(g, s, maxW) { const out = []; let cur = ''; for (const w of s.split(' ')) { const tst = cur ? cur + ' ' + w : w; if (g.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; } if (cur) out.push(cur); return out; }
function question(g, p, t, sh) { initFx(); g.fillStyle = '#050605'; g.fillRect(0, 0, CW, CH); staticFull(g, t, 0.12);
  const k = easeOut(clamp(p / 0.15)); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 132px Anton'; g.fillStyle = '#fff'; g.fillText('WÜRDEST DU', CW / 2, 640); g.fillStyle = '#ff2a2a'; g.fillText('DICH UMDREHEN?', CW / 2, 790);
  for (const [lab, x, col] of [['JA', CW / 2 - 200, '#2a2a30'], ['NEIN', CW / 2 + 200, '#2a2a30']]) { const s = 1 + Math.sin(t * 4 + x) * 0.03; g.save(); g.translate(x, 1040); g.scale(s, s); g.beginPath(); g.roundRect(-160, -70, 320, 140, 30); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '400 80px Anton'; g.fillText(lab, 0, 4); g.restore(); }
  g.font = '700 40px Montserrat'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('Schreib es in die Kommentare 👇', CW / 2, 1240); g.restore();
  glitch(g, t, p < 0.06 ? 0.8 : 0); return { vig: 0.5 }; }
function endcard(g, p, t, sh) { initFx(); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); staticFull(g, t, 0.15); const k = easeOut(clamp(p / 0.3));
  g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 150px Anton'; g.fillStyle = '#f2f2f2'; g.fillText('NACHTSICHT', CW / 2, 760);
  g.font = '700 38px ' + MONO; g.fillStyle = '#cfe8cf'; g.fillText('FOLGE 2 KOMMT BALD', CW / 2, 880);
  g.beginPath(); g.roundRect(CW / 2 - 300, 1000, 600, 100, 50); g.fillStyle = '#ff2a4a'; g.fill(); g.fillStyle = '#fff'; g.font = '800 42px Montserrat'; g.fillText(p > 0.5 ? 'GEFOLGT  ✓' : 'FOLGEN  +', CW / 2, 1052);
  g.font = '700 36px Montserrat'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('@interestingstuff', CW / 2, 1170); g.restore(); return { vig: 0.5 }; }
export const TWO = { title, chat, question, endcard2: endcard };
