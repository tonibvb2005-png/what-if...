// NACHTBUS N7 · Teil 1. Stil nach Referenz: Ego-Perspektive mit starkem Fischauge, schwarze Tusche-Konturen
// auf ALLEM (Kanten aus Tiefe + Normalen), weiches Toon-Licht mit Schatten, filmische Tonwerte, Glubschaugen-Figuren
// mit Lidern/Brauen, farbige Untertitel je Sprecher, Handy in der eigenen Hand.
// Zwei Szenen: S = Businnenraum (Neonlicht, Schatten), SO = Aussenwelt (Strassenlaternen, Haeuser, Autos, Wald, Nebel).
// Beide teilen sich einen Tiefenpuffer, damit die Tusche-Kanten zusammenpassen.
import * as THREE from 'three';
import * as RG from '../rig.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tex, glow, V, L, clamp, sm, lerpV } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const back = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const hsh = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
const nz = (t, s = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return L(hsh(i + s * 17.3), hsh(i + 1 + s * 17.3), u) * 2 - 1; };   // weiches Rauschen
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function cvs(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function rep(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }
function mesh(geo, mat, x = 0, y = 0, z = 0, P) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (P) P.add(m); return m; }
const bx = (w, h, d, mat, x, y, z, P) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, P);
const rbx = (w, h, d, r, mat, x, y, z, P) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, P);
const cyl = (r1, r2, h, mat, x, y, z, P, n = 14) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat, x, y, z, P);
const segT = (sh, i, o = 0) => sh.segs[i] ? sh.segs[i].s + o : 1e9;
const segE = (sh, i, o = 0) => sh.segs[i] ? sh.segs[i].e + o : 1e9;

// ------------------------------------------------------------------ Masse des Busses
const X0 = 1.25, HT = 2.25, ZF = 5.4, ZB = -6.2;   // Breite/2, Hoehe, Front, Heck
const POV = V(0.5, 1.2, -1.85);                     // eigener Platz (Gangplatz, Blick nach hinten)
const GY = -0.32;                                   // Strassenhoehe

// ------------------------------------------------------------------ Fahrt: zurueckgelegte Strecke als Funktion der Zeit (stetig ueber alle Schnitte)
let TRV = null;
function trv() { if (TRV) return TRV; const TL = window.TL, sh = id => TL.shots.find(s => s.id === id);
  const H = sh('halt'), F = sh('flicker'), S = sh('stop'), VMAX = 11;
  const v = t => VMAX * (1 - sm(H.s + 0.05, H.s + 1.9, t));
  const dt = 1 / 60, n = Math.ceil((TL.total + 1) / dt) + 2, D = new Float32Array(n); let d = 0; for (let i = 0; i < n; i++) { D[i] = d; d += v(i * dt) * dt; }
  const dist = t => { const i = clamp(t / dt, 0, n - 2), a = Math.floor(i); return L(D[a], D[a + 1], i - a); };
  TRV = { v, dist, VMAX, tForest: F.s + (F.e - F.s) * 0.3, tPass: S.s + (S.e - S.s) * 0.5, dStop: dist(H.e + 5), H };
  TRV.dPass = dist(TRV.tPass); return TRV; }
// Schaukeln des Busses (seitlich) + Bremsen (nach vorne) + Stoesse
function swayAt(t) { const T = trv(), k = T.v(t) / T.VMAX; return (Math.sin(t * 0.83) * 0.02 + Math.sin(t * 2.1 + 1) * 0.008 + nz(t * 3.1, 2) * 0.006) * k; }
function brakeAt(t) { const T = trv(); return clamp((T.v(t - 0.08) - T.v(t + 0.08)) / 0.16 / 6); }
function bumpAt(t) { const T = trv(), k = T.v(t) / T.VMAX; return (nz(t * 9, 5) * 0.6 + nz(t * 23, 7) * 0.4) * k; }

// ------------------------------------------------------------------ Texturen (Kritzel-Look wie gezeichnet)
const T = {};
function scribble(g, w, h, n, col, len = 18, lw = 1.5, seed = 0) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = hsh(i + seed) * w, y = hsh(i * 3.7 + seed + 1) * h, a = hsh(i * 1.3 + seed) * 6.28, l = len * (0.4 + hsh(i + seed + 7));
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.8) * l * 0.6, y + Math.sin(a + 0.8) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
function textures() {
  T.floor = rep(tex(cvs(512, 512, (g, w, h) => { g.fillStyle = '#7d828a'; g.fillRect(0, 0, w, h); scribble(g, w, h, 900, 'rgba(40,44,52,.35)', 14, 2); scribble(g, w, h, 300, 'rgba(200,205,215,.25)', 10, 2, 50); })), 2, 6);
  T.seat = rep(tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#3f5f8f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const x = hsh(i) * w, y = hsh(i + 9) * h; g.fillStyle = ['#d9b23a', '#c84a3c', '#5fa0c8', '#24385a'][i % 4]; g.save(); g.translate(x, y); g.rotate(hsh(i + 4) * 6); g.fillRect(-9, -3, 18, 6); g.restore(); }
    scribble(g, w, h, 300, 'rgba(15,25,45,.35)', 8, 1.5); })), 2, 2);
  T.wall = rep(tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#d7d9dc'; g.fillRect(0, 0, w, h); scribble(g, w, h, 120, 'rgba(90,95,105,.12)', 20, 1.5); })), 2, 1);
  T.ceil = rep(tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#e4e6e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,75,85,.25)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); scribble(g, w, h, 60, 'rgba(90,95,105,.1)', 20, 1.5); })), 1, 6);
  T.road = rep(tex(cvs(256, 512, (g, w, h) => { g.fillStyle = '#3a3d44'; g.fillRect(0, 0, w, h); scribble(g, w, h, 500, 'rgba(15,16,20,.35)', 10, 2); scribble(g, w, h, 160, 'rgba(120,125,135,.18)', 8, 2, 30);
    g.fillStyle = '#d8d6cc'; g.fillRect(w * 0.42 - 4, 0, 8, h * 0.45); })), 1, 40);
  T.walk = rep(tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#6b6e74'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,32,38,.5)'; g.lineWidth = 3; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } scribble(g, w, h, 120, 'rgba(30,32,38,.2)', 10, 1.5); })), 1, 100);
  T.grass = rep(tex(cvs(256, 256, (g, w, h) => { g.fillStyle = '#1e2a22'; g.fillRect(0, 0, w, h); scribble(g, w, h, 600, 'rgba(8,14,10,.5)', 9, 2); scribble(g, w, h, 200, 'rgba(70,90,70,.25)', 7, 2, 9); })), 30, 100);
  T.wins = [0, 1, 2].map(k => tex(cvs(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 30; y < h - 40; y += 56) for (let x = 22; x < w - 40; x += 58) { const r = hsh(x * 0.37 + y * 1.3 + k * 11); g.fillStyle = r > 0.62 ? (r > 0.85 ? '#ffd27a' : '#f2a95a') : r > 0.5 ? '#3a5a8a' : '#0c0d10'; g.fillRect(x, y, 34, 38); } })));
  T.far = rep(tex(cvs(1024, 256, (g, w, h) => { g.fillStyle = '#0d1220'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = hsh(i) * w, bw = 30 + hsh(i + 3) * 70, bh = 50 + hsh(i + 5) * 150; g.fillStyle = '#151a2a'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h - 8; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 11) if (hsh(xx * 0.3 + yy) > 0.8) { g.fillStyle = '#c8a060'; g.fillRect(xx, yy, 4, 6); } } })), 3, 1);
  T.farF = rep(tex(cvs(1024, 256, (g, w, h) => { g.fillStyle = '#0a0e12'; g.fillRect(0, 0, w, h); g.fillStyle = '#05080a'; for (let i = 0; i < 80; i++) { const x = hsh(i) * w, bh = 90 + hsh(i + 2) * 140, bw = 14 + hsh(i + 7) * 22; g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x - bw, h); g.lineTo(x + bw, h); g.fill(); } })), 3, 1);
}

// ------------------------------------------------------------------ Figuren: Glubschaugen mit Lidern + Brauen, weiches Toon, dicke Kontur
const SOFT = (() => { const d = new Uint8Array([120, 120, 120, 255, 175, 175, 175, 255, 220, 220, 220, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
// schmalerer Oberkoerper, damit haengende Arme nicht im Rumpf stecken
function slim(R) { R.userData.J.chest.children[0].scale.x = 0.84; }
function soften(R) { slim(R); R.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material && o.material.isMeshToonMaterial) { o.material.gradientMap = SOFT; o.material.needsUpdate = true; } } }); }
function googly(R, o = {}) { const J = R.userData.J, hr = J.headR;
  const es = o.es || 1.25; for (const e of J.eyes) { e.E.scale.setScalar(es); e.E.position.set(e.sd * hr * 0.34, hr * 0.1, hr * 0.8);
    e.iris.children[0].material = new THREE.MeshBasicMaterial({ color: o.iris ?? 0x3d72b8 });
    const by = hr * (0.18 + 0.21 * es + 0.1); e.brow.scale.set(1.0, 0.75, 0.75); e.brow.position.set(e.sd * hr * 0.36, by, hr * 0.88); e.brow.userData.y0 = by; }
  for (const k of ['L', 'R']) J['sh' + k].children[0].scale.setScalar(0.72);   // Schulterkugeln kleiner
  return R; }
// Mund-Textur: Stimmung + Mundform (Viseme) + Oeffnung
const FACES = {};
function faceTex(skin, open, mood, shape, gw) { const k = `${skin}|${open}|${mood}|${shape}|${gw}`; if (FACES[k]) return FACES[k];
  const c = cvs(1024, 512, g => { g.fillStyle = skin; g.fillRect(0, 0, 1024, 512); const cx = 256, my = 338, o = open / 5;
    g.fillStyle = 'rgba(200,100,95,.16)'; g.beginPath(); g.ellipse(cx - 98, my - 42, 28, 13, 0, 0, 7); g.ellipse(cx + 98, my - 42, 28, 13, 0, 0, 7); g.fill();
    const INK = '#1c0a08', IN = '#26090b', TONG = '#b04650', TEETH = '#f1ece2'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (mood === 'grin') { const w = 34 + gw * 68, up = 10 + gw * 14, dn = 22 + gw * 16 + o * 26;
      const path = () => { g.beginPath(); g.moveTo(cx - w, my - up); g.quadraticCurveTo(cx, my + 4, cx + w, my - up); g.quadraticCurveTo(cx, my + dn, cx - w, my - up); };
      g.fillStyle = IN; path(); g.fill();
      g.save(); path(); g.clip(); g.fillStyle = TEETH; const nT = Math.round(6 + gw * 12); for (let i = 0; i < nT; i++) { const x = cx - w + (i + 0.5) * 2 * w / nT; g.fillRect(x - w / nT + 1.5, my - 30, 2 * w / nT - 3, 34 - Math.abs(x - cx) / w * 14); }
      if (o > 0) g.fillRect(cx - w, my + dn - 14, 2 * w, 30); g.restore();
      g.strokeStyle = INK; g.lineWidth = 6; path(); g.stroke();
      if (gw > 0.5) { g.lineWidth = 4; g.strokeStyle = 'rgba(80,30,30,.5)'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (w + 4), my - up - 2); g.quadraticCurveTo(cx + sd * (w + 18), my - 30, cx + sd * (w + 8), my - 50); g.stroke(); } }
      return; }
    if (open === 0) { g.strokeStyle = INK; g.lineWidth = 7;
      if (mood === 'smile') { g.beginPath(); g.moveTo(cx - 34, my - 8); g.quadraticCurveTo(cx, my + 20, cx + 34, my - 8); g.stroke(); return; }
      if (mood === 'scared') { g.fillStyle = IN; g.beginPath(); g.ellipse(cx, my + 4, 11, 13, 0, 0, 7); g.fill(); g.stroke(); return; }
      if (mood === 'frown') { g.beginPath(); g.moveTo(cx - 28, my + 8); g.quadraticCurveTo(cx, my - 8, cx + 28, my + 8); g.stroke(); return; }
      g.beginPath(); g.moveTo(cx - 24, my); g.quadraticCurveTo(cx, my + 5, cx + 24, my); g.stroke(); return; }
    let w, h; if (shape === 'o') { w = 13 + o * 9; h = 9 + o * 20; } else if (shape === 'e') { w = 26 + o * 12; h = 5 + o * 12; } else { w = 19 + o * 9; h = 7 + o * 25; }
    if (mood === 'scared') { w *= 0.9; h *= 1.25; } if (mood === 'smile') { w *= 1.2; }
    const cy = my + h * 0.3;
    const path = () => { g.beginPath(); if (mood === 'smile') { g.moveTo(cx - w, cy - h * 0.5); g.quadraticCurveTo(cx, cy - h * 0.2, cx + w, cy - h * 0.5); g.quadraticCurveTo(cx + w * 0.8, cy + h * 1.1, cx, cy + h * 1.1); g.quadraticCurveTo(cx - w * 0.8, cy + h * 1.1, cx - w, cy - h * 0.5); } else g.ellipse(cx, cy, w, h, 0, 0, 7); };
    g.fillStyle = IN; path(); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = TEETH; g.fillRect(cx - w, cy - h - 2, w * 2, shape === 'e' ? h * 0.75 : Math.min(9, h * 0.35)); g.fillStyle = TONG; g.beginPath(); g.ellipse(cx, cy + h * 0.95, w * 0.7, h * 0.5, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 5.5; path(); g.stroke(); });
  const t = tex(c); FACES[k] = t; return t; }
// Ausdruck. lid: 0 = ganz offen, 1 = zu. brow: + besorgt (innen hoch), - boese. by: Brauen anheben. open 0..1, shape a|o|e, mood calm|smile|scared|frown|grin, gw: Grinsbreite 0..1
function face(M, o = {}) { const J = M.userData.J, hr = J.headR;
  for (const e of J.eyes) { const lid = clamp(o.lid ?? 0.12); e.lid.visible = lid > 0.03; e.lid.rotation.set(L(-0.95, 1.62, lid), 0, e.sd * (o.lidTilt || 0));
    e.iris.scale.setScalar(o.pup ?? 1); e.iris.position.x = (o.lookX || 0) * e.er * 0.42; e.iris.position.y = (o.lookY || 0) * e.er * 0.42;
    e.brow.visible = o.brows !== false; e.brow.rotation.z = -e.sd * (o.brow || 0); e.brow.position.y = e.brow.userData.y0 + hr * (o.by || 0) + hr * 0.08 * Math.max(0, o.brow || 0); }
  const open = Math.max(0, Math.min(5, Math.round((o.open || 0) * 5)));
  RG.setFace(M, faceTex(M.userData.skinCss, open, o.mood || 'calm', open ? (o.shape || 'a') : '-', o.mood === 'grin' ? Math.round((o.gw ?? 0.5) * 6) / 6 : 0)); }
function envAt(t) { const E = window.TL.env; if (!E) return 0; const i = t * 30, a = Math.floor(i); return L(E[a] || 0, E[a + 1] || 0, i - a); }
// Sprechen: Oeffnung aus Lautstaerke + wechselnde Mundform
function talk(sh, t, i) { if (!(t >= segT(sh, i) - 0.02 && t < segE(sh, i) + 0.04)) return { open: 0, shape: 'a', on: 0, e: 0 };
  const e = clamp(envAt(t) * 1.35); const s = ['a', 'e', 'o', 'a', 'e', 'a', 'o'][Math.floor(t * 9 + hsh(Math.floor(t * 9)) * 3) % 7]; return { open: e < 0.08 ? 0 : e, shape: s, on: 1, e }; }
function blink(t, seed = 0) { const per = 3.2 + hsh(seed) * 1.6, ph = (t + seed * 1.37) % per; return ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0; }
// Blicksprung (Sakkaden): kleine, stufige Augenbewegungen
function sacc(t, seed = 0) { const i = Math.floor(t / 0.9 + seed), f = clamp((t / 0.9 + seed - i) / 0.08); return { x: L(hsh(i + seed * 7) - 0.5, hsh(i + 1 + seed * 7) - 0.5, f) * 0.3, y: L(hsh(i + 3 + seed) - 0.5, hsh(i + 4 + seed) - 0.5, f) * 0.18 }; }
// Lebendigkeit: Atmen, Schaukeln mit dem Bus, Kopf-Drift, Bremsen
function alive(M, t, seed = 0, amt = 1) { const J = M.userData.J, sw = swayAt(t), br = brakeAt(t), bp = bumpAt(t);
  J.chest.rotation.x += Math.sin(t * 1.6 + seed) * 0.014 * amt + br * 0.18; J.chest.rotation.z += sw * 1.3;
  J.neck.rotation.z -= sw * 1.1; J.head.rotation.x += Math.sin(t * 0.6 + seed) * 0.008 * amt + bp * 0.005; J.head.rotation.y += nz(t * 0.3, seed) * 0.02 * amt;
  J.hips.position.y += bp * 0.004; }

function lea() { const R = googly(RG.human({ h: 1.64, skin: 0xe2b896, top: 0xc8322e, pants: 0x2f3a55, hair: 0x6a3e22, hairStyle: 'long', shoes: 0xe8e4dc }), { iris: 0x3a76c0 });
  const J = R.userData.J; const col = mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 20), RG.toon(0xf2efe8), 0, 0.5, 0, J.chest); col.rotation.x = Math.PI / 2; col.scale.set(1, 0.75, 1);
  soften(R); return R; }
function driver() { const R = googly(RG.human({ h: 1.8, skin: 0xd8ae8a, top: 0x1d2a4c, pants: 0x1d2a4c, hair: 0x3a3330 }), { iris: 0x30302e, es: 1.15 });
  const J = R.userData.J, hr = J.headR;
  const capG = new THREE.Group(); capG.position.y = hr * 0.72; J.head.add(capG); capG.add(RG.part(new THREE.CylinderGeometry(hr * 1.02, hr * 0.98, hr * 0.5, 22), RG.toon(0x1a2440), 0.008));
  const brim = RG.part(new THREE.CylinderGeometry(hr * 0.75, hr * 0.75, hr * 0.06, 20, 1, false, -Math.PI / 2, Math.PI), RG.toon(0x101010), 0.006); brim.position.set(0, -hr * 0.22, hr * 0.38); brim.scale.z = 1.2; capG.add(brim);
  mesh(new THREE.CircleGeometry(hr * 0.12, 12), basic(0xd8c060), 0, 0.02, hr * 1.0, capG);
  const mus = RG.part(new RoundedBoxGeometry(hr * 0.6, hr * 0.13, hr * 0.12, 2, hr * 0.05), RG.toon(0x2a2220), 0.004); mus.position.set(0, -hr * 0.3, hr * 0.97); J.head.add(mus);
  for (const e of J.eyes) mesh(new THREE.TorusGeometry(e.er * 1.12, e.er * 0.07, 6, 24), basic(0x151515), 0, 0, e.er * 0.8, e.E);
  mesh(new THREE.PlaneGeometry(0.035, 0.2), basic(0xa02a2a), 0, 0.34, 0.118, J.chest); mesh(new THREE.PlaneGeometry(0.09, 0.22), RG.toon(0xe8e6e0), 0, 0.35, 0.117, J.chest);
  soften(R); return R; }
function tallMan() { const R = googly(RG.human({ h: 2.35, skin: 0xcdc4b8, top: 0x5f636b, pants: 0x4c5058, hair: 0x141414, shoes: 0x111111 }), { iris: 0x0a0a0a, es: 1.4 });
  const J = R.userData.J; for (const e of J.eyes) e.iris.children[0].scale.setScalar(0.5);
  mesh(new THREE.PlaneGeometry(0.1, 0.24), RG.toon(0xdedbd4), 0, 0.38, 0.118, J.chest); mesh(new THREE.PlaneGeometry(0.035, 0.22), basic(0x111111), 0, 0.37, 0.12, J.chest);
  for (const k of ['L', 'R']) { J['sh' + k].scale.set(1, 1.25, 1); }   // zu lange Arme
  soften(R); return R; }
function passenger(o) { const R = googly(RG.human(o), { iris: o.iris2 || 0x4a6a3a }); soften(R); return R; }

// sitzen: Huefte auf Sitzflaeche, Oberschenkel waagerecht, Haende auf den Oberschenkeln
const BB = new THREE.Box3();
function sit(M, pos, ry, o = {}) { RG.rest(M); const J = M.userData.J; M.position.copy(pos); M.rotation.set(0, ry, 0);
  J.hips.position.y = o.hy ?? 0.6; J.hips.position.x = 0; J.hipL.rotation.x = J.hipR.rotation.x = o.hip ?? -1.5; J.kneeL.rotation.x = J.kneeR.rotation.x = -(o.hip ?? -1.5);
  J.hipL.rotation.z = -0.07; J.hipR.rotation.z = 0.07; J.chest.rotation.x = o.lean ?? -0.04;
  J.shL.rotation.set(-0.22, 0.25, -0.04); J.shR.rotation.set(-0.22, -0.25, 0.04); J.elL.rotation.set(-1.05, 0, 0); J.elR.rotation.set(-1.05, 0, 0); fitFeet(M, pos.y); return J; }
// Unterschenkel nach vorne strecken, bis die Schuhe genau auf dem Boden stehen (nichts steckt im Boden)
function footMin(M) { const J = M.userData.J; M.updateMatrixWorld(true); let mn = Infinity; for (const k of [J.kneeL, J.kneeR]) { BB.setFromObject(k.children[1]); mn = Math.min(mn, BB.min.y); } return mn; }
function fitFeet(M, floorY) { const J = M.userData.J; if (footMin(M) >= floorY) return; let a = 0.2, b = J.kneeL.rotation.x;
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; J.kneeL.rotation.x = J.kneeR.rotation.x = m; if (footMin(M) < floorY) b = m; else a = m; } J.kneeL.rotation.x = J.kneeR.rotation.x = a; }
// aufstehen mit Ausholbewegung: erst nach vorne lehnen, dann hoch
function standUp(M, u, hipUp, o = {}) { const J = M.userData.J; const ue = ease(clamp((u - 0.25) / 0.75)), lean = Math.sin(clamp(u / 0.8) * Math.PI) * (o.lean ?? 0.5);
  const k0 = J.kneeL.rotation.x, h0 = J.hipL.rotation.x; J.hips.position.y = L(o.hy ?? 0.6, hipUp, ue); J.hipL.rotation.x = J.hipR.rotation.x = L(h0, o.hipEnd ?? 0, ue); J.kneeL.rotation.x = J.kneeR.rotation.x = L(k0, o.kneeEnd ?? 0, ue);
  J.chest.rotation.x = lean + L(-0.04, o.chestEnd ?? 0, ue); return ue; }

// ------------------------------------------------------------------ Bus bauen
function seat(P, x, z, face, mat) { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = face > 0 ? 0 : Math.PI; P.add(G);
  const shell = lam(0x8d939c); cyl(0.025, 0.025, 0.42, lam(0x505560), 0, 0.21, 0, G, 8);
  rbx(0.42, 0.08, 0.44, 0.03, shell, 0, 0.42, 0, G); rbx(0.4, 0.09, 0.42, 0.04, mat, 0, 0.49, 0.01, G);
  const bk = new THREE.Group(); bk.position.set(0, 0.47, -0.2); bk.rotation.x = -0.12; G.add(bk);
  rbx(0.42, 0.7, 0.08, 0.035, shell, 0, 0.33, -0.03, bk); rbx(0.38, 0.62, 0.06, 0.03, mat, 0, 0.34, 0.025, bk);
  rbx(0.2, 0.07, 0.07, 0.03, lam(0xb8bcc2), 0, 0.71, -0.02, bk); return G; }
function buildWorld() {
  textures(); const S = new THREE.Scene();
  const A = { S }; const cam = new THREE.PerspectiveCamera(105, 9 / 16, 0.04, 140); cam.rotation.order = 'YXZ'; A.cam = cam; S.add(cam);
  // Innenlicht: Neon von oben (Schatten), weiche Fuellung
  A.hemi = new THREE.HemisphereLight(0xeef2ff, 0x585c66, 1.25); S.add(A.hemi);
  A.key = new THREE.DirectionalLight(0xf4f7ff, 1.6); A.key.position.set(0.35, 2.18, 0.5); A.key.target.position.set(0, 0, 0); S.add(A.key); S.add(A.key.target);
  A.key.castShadow = true; const sc = A.key.shadow.camera; sc.up.set(0, 0, 1); sc.left = -1.6; sc.right = 1.6; sc.top = 6.5; sc.bottom = -6.5; sc.near = 0.02; sc.far = 3.2;
  A.key.shadow.mapSize.set(512, 2048); A.key.shadow.bias = -0.0006; A.key.shadow.normalBias = 0.015; A.key.shadow.radius = 3;
  A.lamps = []; for (const z of [3.5, 0.5, -2.5, -5.2]) { const l = new THREE.PointLight(0xf2f5ff, 1.6, 4.5, 1.8); l.position.set(0, 2.0, z); S.add(l); A.lamps.push(l); }
  // Strassenlaternen-Licht, das durch die Fenster in den Bus wandert (eine Lampe je Seite)
  A.stL = [-1, 1].map(() => { const l = new THREE.PointLight(0xffb468, 0, 16, 1.4); S.add(l); return l; });
  const mWall = lam(0xffffff, { map: T.wall }), mFloor = lam(0xffffff, { map: T.floor }), mCeil = lam(0xffffff, { map: T.ceil, emissive: 0x3a3c42 }), mSeat = lam(0xffffff, { map: T.seat });
  const mDark = lam(0x2b2f36), mGray = lam(0xa9aeb5), mYel = lam(0xf0c030), mRed = lam(0xd2262a);
  const len = ZF - ZB, zc = (ZF + ZB) / 2;
  bx(2 * X0, 0.04, len, mFloor, 0, -0.02, zc, S); bx(2 * X0, 0.25, 1.6, mFloor, 0, 0.125, ZB + 0.8, S); bx(2 * X0, 0.25, 0.02, mGray, 0, 0.125, ZB + 1.6, S);
  bx(2 * X0 + 0.1, 0.3, len, lam(0x30333a), 0, -0.19, zc, S);   // Unterboden
  bx(1.6, 0.04, len, mCeil, 0, HT, zc, S); bx(2 * X0 + 0.1, 0.06, len, lam(0x30333a), 0, HT + 0.06, zc, S);
  A.strips = []; for (const sd of [-1, 1]) { const c = bx(0.62, 0.04, len, lam(0xffffff, { map: T.wall, emissive: 0x4a4e56 }), sd * 1.0, HT - 0.18, zc, S); c.rotation.z = sd * 0.55;
    A.strips.push(bx(0.12, 0.03, len - 0.6, basic(0xffffff), sd * 0.66, HT - 0.035, zc, S)); }
  for (const sd of [-1, 1]) { const x = sd * X0;
    bx(0.08, 0.95, len, mWall, x, 0.475, zc, S); bx(0.08, 0.25, len, mWall, x, 1.98, zc, S);
    for (let z = ZB + 0.2; z <= ZF - 0.2; z += 1.35) bx(0.1, 0.92, 0.1, mGray, x, 1.4, z, S);
    bx(0.14, 0.05, len, mGray, x - sd * 0.02, 0.96, zc, S); bx(0.14, 0.05, len, mGray, x - sd * 0.02, 1.86, zc, S); }
  A.glass = []; for (const sd of [-1, 1]) { const g = mesh(new THREE.PlaneGeometry(len, 0.86), basic(0x9fb4d0, { transparent: true, opacity: 0.06, depthWrite: false }), sd * (X0 + 0.01), 1.41, zc, S); g.rotation.y = -sd * Math.PI / 2; A.glass.push(g); }
  // Mitteltuer rechts (zwei Fluegel)
  A.doorZ = 0.8; A.doors = [];
  for (const k of [-1, 1]) { const d = new THREE.Group(); d.position.set(X0 - 0.04, 0, A.doorZ + k * 0.3); S.add(d); A.doors.push(d);
    bx(0.05, 1.95, 0.58, mGray, 0, 0.98, 0, d); bx(0.02, 1.4, 0.44, basic(0x1a2030, { transparent: true, opacity: 0.35, depthWrite: false }), -0.03, 1.1, 0, d); bx(0.06, 0.06, 0.58, mDark, 0, 0.03, 0, d); }
  // Front: Fahrerkabine, Scheibe (offen), Anzeige, Spiegel
  bx(2 * X0, 1.0, 0.1, mWall, 0, 0.5, ZF, S); bx(2 * X0, 0.35, 0.1, mWall, 0, HT - 0.17, ZF, S);
  bx(0.06, 1.6, 0.9, mGray, -0.22, 0.8, ZF - 0.75, S); bx(0.9, 1.05, 0.05, mGray, -0.75, 0.52, ZF - 1.2, S);
  bx(0.9, 0.7, 0.02, basic(0x8fa0b0, { transparent: true, opacity: 0.12, depthWrite: false }), -0.75, 1.4, ZF - 1.2, S);
  rbx(0.5, 0.08, 0.35, 0.02, mDark, -0.75, 0.95, ZF - 0.3, S);
  const wheel = mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), mDark, -0.75, 1.02, ZF - 0.45, S); wheel.rotation.x = -1.1; A.wheel = wheel;
  A.disp = mesh(new THREE.PlaneGeometry(1.0, 0.18), basic(0xffffff), 0.15, HT - 0.22, ZF - 0.08, S); A.disp.rotation.y = Math.PI;
  bx(1.06, 0.24, 0.06, mDark, 0.15, HT - 0.22, ZF - 0.04, S);
  A.mirror = new THREE.Group(); A.mirror.position.set(-0.45, 1.86, ZF - 0.25); S.add(A.mirror); A.mirror.rotation.set(0.12, Math.PI + 0.32, 0);
  rbx(0.42, 0.18, 0.04, 0.02, mDark, 0, 0, 0.01, A.mirror); cyl(0.012, 0.012, 0.2, mDark, 0, 0.16, 0.01, A.mirror, 6);
  // Haltestangen (gelb), Deckenstangen, Halteknoepfe
  A.buttons = [];
  for (const sd of [-1, 1]) { bx(0.035, 0.035, 4.5 - (ZB + 1.55), mYel, sd * 0.42, HT - 0.26, (4.5 + ZB + 1.55) / 2, S);
    for (const z0 of [3.4, 1.78, -0.6, -2.2, -4.62]) { if (sd > 0 && (z0 === 1.78 || z0 === -2.2)) continue; const z = sd > 0 && z0 === -0.6 ? -0.9 : z0; cyl(0.022, 0.022, HT - 0.26, mYel, sd * 0.42, (HT - 0.26) / 2, z, S, 10);
      A.buttons.push(rbx(0.06, 0.08, 0.05, 0.015, mRed, sd * 0.42, 1.15, z - 0.035, S)); } }
  // Sitze
  const rows = [[-1, 3.0], [-1, 2.2], [-1, 1.4], [-1, 0.6], [-1, -0.2], [-1, -1.0], [-1, -2.6], [-1, -3.4], [1, 3.0], [1, 2.2], [1, -0.4], [1, -4.3]];
  for (const [sd, z] of rows) for (const xx of [0.49, 0.92]) seat(S, sd * xx, z, 1, mSeat);
  for (const xx of [0.49, 0.92]) { seat(S, xx, -1.85, -1, mSeat); seat(S, xx, -3.15, 1, mSeat); }
  const bench = new THREE.Group(); bench.position.set(0, 0.25, ZB + 0.45); S.add(bench); for (const xx of [-1.0, -0.55, -0.1, 0.35, 0.8]) seat(bench, xx + 0.1, 0, 1, mSeat);
  bx(2 * X0, 0.62, 0.1, mWall, 0, 0.31, ZB, S); bx(2 * X0, 0.6, 0.1, mWall, 0, HT - 0.3, ZB, S); for (const sd of [-1, 1]) bx(0.32, HT, 0.1, mWall, sd * (X0 - 0.16), HT / 2, ZB, S);   // Heckscheibe offen
  // Schatten: alles im Innenraum empfaengt; werfen nur Dinge unterhalb der Decke
  const bb = new THREE.Box3(); S.updateMatrixWorld(true); S.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; bb.setFromObject(o); o.castShadow = bb.min.y < 1.75 && bb.max.y - bb.min.y < 2 && !o.material.transparent && bb.max.y > 0.05; });
  // Figuren
  A.lea = lea(); S.add(A.lea); A.drv = driver(); S.add(A.drv); A.man = tallMan(); S.add(A.man);
  A.p1 = passenger({ h: 1.75, skin: 0xc89a78, top: 0x4b6b4a, pants: 0x30343a, hair: 0x222222, hairStyle: 'short' }); S.add(A.p1);
  A.p2 = passenger({ h: 1.6, skin: 0xe6c2a4, top: 0x9a6aa0, pants: 0x55505a, hair: 0xd8d4cc, hairStyle: 'bun', iris2: 0x5a4a3a }); S.add(A.p2);
  A.arms = buildArms(); cam.add(A.arms.R); cam.add(A.arms.L);
  buildOutside(A);
  return A; }

// ------------------------------------------------------------------ Aussenwelt (eigene Szene, bewegt sich am Bus vorbei)
const wrapZ = (z, span) => ((z % span) + span * 1.5) % span - span / 2;
function car(col) { const G = new THREE.Group(); const body = lam(col), dark = lam(0x15181e);
  rbx(1.75, 0.55, 4.1, 0.14, body, 0, 0.55, 0, G); rbx(1.5, 0.48, 2.1, 0.16, lam(0x1c2230), 0, 1.0, -0.2, G);
  for (const [x, z] of [[-0.8, 1.3], [0.8, 1.3], [-0.8, -1.3], [0.8, -1.3]]) { const w = cyl(0.32, 0.32, 0.22, dark, x, 0.32, z, G, 14); w.rotation.z = Math.PI / 2; }
  const hl = basic(0xfff4d8), tl = basic(0xff2a20); for (const x of [-0.6, 0.6]) { bx(0.3, 0.12, 0.04, hl, x, 0.62, 2.06, G); bx(0.3, 0.1, 0.04, tl, x, 0.64, -2.06, G); }
  return G; }
function lampPost(A, sd) { const G = new THREE.Group(), m = lam(0x3a3e46);
  cyl(0.07, 0.09, 5.2, m, 0, 2.6, 0, G, 8); bx(1.5, 0.08, 0.08, m, -sd * 0.75, 5.1, 0, G); rbx(0.6, 0.14, 0.26, 0.05, lam(0x2a2d33), -sd * 1.45, 5.02, 0, G); bx(0.48, 0.03, 0.18, basic(0xffe2a8), -sd * 1.45, 4.94, 0, G);
  const gl = glow(2.6, [255, 196, 120]); gl.position.set(-sd * 1.45, 4.85, 0); gl.material.fog = false; G.add(gl); A.sprites.push(gl);
  const pool = mesh(new THREE.CircleGeometry(2.6, 24), basic(0xffb060, { transparent: true, opacity: 0.14, depthWrite: false }), -sd * 1.45, GY + 0.02, 0, G); pool.rotation.x = -Math.PI / 2;
  return G; }
function house(A, k, w, h, d, col) { const G = new THREE.Group(); const em = T.wins[k % 3].clone(); em.wrapS = em.wrapT = THREE.RepeatWrapping; em.needsUpdate = true;
  const m = lam(col, { emissive: 0xffffff, emissiveMap: em }); const b = bx(w, h, d, m, 0, h / 2, 0, G);
  const uv = b.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(d / 5)), uv.getY(i) * Math.max(1, Math.round(h / 8)));
  bx(w + 0.3, 0.3, d + 0.3, lam(0x22252c), 0, h + 0.15, 0, G); return G; }
function tree() { const G = new THREE.Group(); const tr = lam(0x3a2e26), lf = lam(0x2a4030);
  cyl(0.12, 0.18, 2.4, tr, 0, 1.2, 0, G, 7); mesh(new THREE.ConeGeometry(1.5, 2.6, 9), lf, 0, 2.6, 0, G); mesh(new THREE.ConeGeometry(1.15, 2.2, 9), lf, 0, 3.7, 0, G); mesh(new THREE.ConeGeometry(0.75, 1.8, 9), lf, 0, 4.7, 0, G);
  return G; }
function shelter(A, lit) { const G = new THREE.Group(), m = lam(0x4a4f58), gl = basic(0x9ab0c8, { transparent: true, opacity: 0.25, depthWrite: false });
  for (const z of [-1.4, 1.4]) cyl(0.05, 0.05, 2.4, m, 1.2, 1.2, z, G, 8); bx(1.6, 0.1, 3.1, m, 0.6, 2.45, 0, G); bx(0.05, 1.8, 2.8, gl, 1.25, 1.2, 0, G); bx(0.5, 0.06, 2.4, lam(0x5a4a3a), 1.0, 0.5, 0, G);
  cyl(0.04, 0.04, 2.7, m, 0, 1.35, 2.2, G, 8); const sg = mesh(new THREE.CircleGeometry(0.3, 24), basic(0xf5d020), -0.02, 2.5, 2.2, G); sg.rotation.y = -Math.PI / 2;
  const H = mesh(new THREE.PlaneGeometry(0.34, 0.34), basic(0xffffff, { map: tex(cvs(128, 128, g => { g.fillStyle = '#1a7a3a'; g.font = '900 110px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 64, 70); })), transparent: true }), -0.03, 2.5, 2.2, G); H.rotation.y = -Math.PI / 2;
  if (lit) { bx(0.08, 0.05, 2.6, basic(0xe8f2ff), 0.7, 2.39, 0, G); const g2 = glow(3, [210, 230, 255]); g2.position.set(0.7, 2.3, 0); g2.material.fog = false; G.add(g2); A.sprites.push(g2); }
  return G; }
function buildOutside(A) { const SO = new THREE.Scene(); A.SO = SO; SO.background = new THREE.Color(0x0b1020); A.sprites = []; A.items = [];
  SO.add(new THREE.HemisphereLight(0x4a5a80, 0x0c1014, 0.38)); A.moon = new THREE.DirectionalLight(0x8fa6d8, 0.5); A.moon.position.set(-5, 10, -3); SO.add(A.moon);
  A.oL = [-1, 1].map(() => { const l = new THREE.PointLight(0xffb468, 0, 22, 1.3); SO.add(l); return l; });
  const C = new THREE.Group(), F = new THREE.Group(); SO.add(C); SO.add(F); A.cityG = C; A.forestG = F;
  const it = (obj, z0, span, grp, extra = {}) => { grp.add(obj); A.items.push({ obj, z0, span, ...extra }); return obj; };
  // Stadt: Strasse, Gehwege, Laternen, Haeuser, Baeume, parkende + entgegenkommende Autos
  const road = mesh(new THREE.PlaneGeometry(9, 400), lam(0xffffff, { map: T.road }), -1.4, GY, 0, C); road.rotation.x = -Math.PI / 2; A.roadTex = T.road;
  A.walkTex = []; for (const [x0, w] of [[3.6, 3.0], [-7.2, 4.4]]) { const wt = T.walk.clone(); wt.needsUpdate = true; A.walkTex.push(wt); mesh(new THREE.BoxGeometry(w, 0.3, 400), lam(0xffffff, { map: wt }), x0, GY + 0.12, 0, C); }
  for (let i = 0; i < 8; i++) { it(lampPost(A, 1), i * 15, 120, C, { lamp: 1, sd: 1 }); it(lampPost(A, -1), i * 15 + 7.5, 120, C, { lamp: 1, sd: -1 }); }
  A.items.filter(q => q.lamp).forEach(q => q.obj.position.set(q.sd > 0 ? 3.3 : -5.7, 0, 0));
  for (let i = 0; i < 12; i++) for (const sd of [-1, 1]) { const w = 7 + hsh(i * 3 + sd) * 6, h = 7 + hsh(i * 5 + sd * 2) * 9, d = 8 + hsh(i + sd) * 3;
    const hs = it(house(A, i + (sd > 0 ? 1 : 0), d, h, w, [0x3a3f4c, 0x4a4040, 0x3e4a48, 0x48443a][(i + (sd > 0 ? 2 : 0)) % 4]), i * 11 + (sd > 0 ? 0 : 5), 132, C); hs.position.x = sd > 0 ? 10.5 + d / 2 : -13 - d / 2; }
  for (let i = 0; i < 6; i++) { const tr = it(tree(), i * 22 + 11, 132, C); tr.position.set(4.6 + hsh(i) * 0.4, 0, 0); tr.scale.setScalar(0.9 + hsh(i + 2) * 0.4); }
  for (let i = 0; i < 4; i++) { const c = it(car([0x8a2a2a, 0x2a4a7a, 0xb8b8b0, 0x2a2a2a][i]), i * 31 + 9, 124, C); c.position.set(2.0, GY, 0); }
  A.onc = []; for (let i = 0; i < 2; i++) { const c = car([0x6a6a70, 0x4a2a6a][i]); c.position.set(-3.4, GY, 0); C.add(c); const g1 = glow(3.4, [255, 240, 210]); g1.position.set(0, 0.62, 2.4); g1.material.fog = false; c.add(g1); A.sprites.push(g1); A.onc.push({ c, z0: i * 80 }); }
  A.stopC = shelter(A, true); A.stopC.position.set(2.8, 0, 0); C.add(A.stopC);
  A.farC = [70, -70].map(x => { const f = mesh(new THREE.PlaneGeometry(400, 60), basic(0xffffff, { map: T.far.clone(), fog: false }), x, 18, 0, C); f.material.map.needsUpdate = true; f.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; return f; });
  // Wald: Strasse ohne Gehweg, Gras, viele Baeume (Instanzen), Haltestelle mit kaputter Lampe
  const rt2 = T.road.clone(); rt2.needsUpdate = true; A.road2Tex = rt2; const road2 = mesh(new THREE.PlaneGeometry(7, 400), lam(0xffffff, { map: rt2 }), -0.8, GY + 0.005, 0, F); road2.rotation.x = -Math.PI / 2;
  const gr = mesh(new THREE.PlaneGeometry(120, 400), lam(0xffffff, { map: T.grass }), 0, GY - 0.01, 0, F); gr.rotation.x = -Math.PI / 2; A.grassTex = T.grass;
  const NT = 90; const trunk = new THREE.CylinderGeometry(0.14, 0.22, 3, 6); trunk.translate(0, 1.5, 0); const cone = new THREE.ConeGeometry(1.7, 3.4, 8); cone.translate(0, 3.6, 0); const cone2 = new THREE.ConeGeometry(1.15, 2.8, 8); cone2.translate(0, 5.3, 0);
  A.trees = [new THREE.InstancedMesh(trunk, lam(0x1a1512), NT), new THREE.InstancedMesh(cone, lam(0x13201a), NT), new THREE.InstancedMesh(cone2, lam(0x162419), NT)]; A.trees.forEach(m => { m.frustumCulled = false; F.add(m); });
  A.treeP = []; for (let i = 0; i < NT; i++) { const sd = i % 2 ? 1 : -1; A.treeP.push({ x: sd > 0 ? 4.2 + Math.pow(hsh(i * 1.7), 1.5) * 22 : -5.5 - Math.pow(hsh(i * 1.7), 1.5) * 22, z0: hsh(i * 3.1) * 120, s: 0.8 + hsh(i + 5) * 0.7, r: hsh(i) * 6 }); }
  A.stopF = shelter(A, false); A.stopF.position.set(2.6, GY, 0); F.add(A.stopF);
  A.stopLamp = lampPost(A, 1); A.stopLamp.position.set(2.9, GY, 0); F.add(A.stopLamp);
  A.farF = [70, -70].map(x => { const f = mesh(new THREE.PlaneGeometry(400, 60), basic(0xffffff, { map: T.farF.clone(), fog: false }), x, 18, 0, F); f.material.map.needsUpdate = true; f.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; return f; });
  SO.fog = new THREE.Fog(0x0b1020, 20, 90); }
// Aussenwelt fuer Zeitpunkt t einstellen
function outside(A, t, o = {}) { const T_ = trv(), d = T_.dist(t), forest = o.forest ?? (t >= T_.tForest); A.cityG.visible = !forest; A.forestG.visible = forest;
  const SO = A.SO; if (forest) { SO.fog.color.setHex(0x070a0e); SO.fog.near = 6; SO.fog.far = 34; SO.background.setHex(0x070a0e); } else { SO.fog.color.setHex(0x0b1020); SO.fog.near = 20; SO.fog.far = 90; SO.background.setHex(0x0b1020); }
  for (const q of A.items) q.obj.position.z = wrapZ(q.z0 - d, q.span);
  // Texturen: v laeuft entlang -z; Strasse "kommt" von vorne
  A.roadTex.offset.y = d / 10; A.road2Tex.offset.y = d / 10; A.walkTex.forEach(w => w.offset.y = d / 4); A.grassTex.offset.y = d / 4;
  for (const f of A.farC) f.material.map.offset.x = d * 0.0005 * (f.position.x > 0 ? 1 : -1); for (const f of A.farF) f.material.map.offset.x = d * 0.0005 * (f.position.x > 0 ? 1 : -1);
  for (const q of A.onc) q.c.position.z = wrapZ(q.z0 - d - t * 13, 160);
  A.stopC.position.z = T_.dPass + 0.2 - d; A.stopC.visible = Math.abs(A.stopC.position.z) < 60;
  const zs = T_.dStop + 1.0 - d; A.stopF.position.z = zs; A.stopLamp.position.z = zs - 2.6;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
  A.treeP.forEach((p, i) => { p3.set(p.x, GY, wrapZ(p.z0 - d, 120)); q4.setFromEuler(e.set(0, p.r, 0)); s3.setScalar(p.s); m4.compose(p3, q4, s3); A.trees.forEach(m => m.setMatrixAt(i, m4)); }); A.trees.forEach(m => m.instanceMatrix.needsUpdate = true);
  // naechste Laterne je Seite -> Licht in Bus und auf der Strasse
  const fl = hsh(Math.floor(t * 12)) > 0.25 ? 1 : 0.15;
  A.stL.forEach((l, k) => { const sd = k ? 1 : -1; let bz = 1e9;
    if (!forest) { for (const q of A.items) if (q.lamp && q.sd === sd) { const z = q.obj.position.z; if (Math.abs(z) < Math.abs(bz)) bz = z; } }
    else if (sd > 0) bz = A.stopLamp.position.z;
    if (bz > 1e8) { l.intensity = 0; A.oL[k].intensity = 0; return; }
    const x = forest ? 2.9 - 1.45 : (sd > 0 ? 3.3 - 1.45 : -5.7 + 1.45), f = forest ? fl * 0.7 : 1;
    l.position.set(x, 4.9 + GY, bz); l.intensity = 26 * f * (o.street ?? 1); A.oL[k].position.set(x, 4.8 + GY, bz); A.oL[k].intensity = 70 * f; l.color.setHex(forest ? 0xcfe0ff : 0xffb468); A.oL[k].color.copy(l.color); });
  A.stopLamp.traverse(c => { if (c.isSprite) c.visible = fl > 0.5; });
}

// ------------------------------------------------------------------ eigene Haende (Ego-Perspektive)
const SCR = {};
function screenTex(msgs) { const k = msgs.join('|'); if (SCR[k]) return SCR[k];
  const c = cvs(360, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3550'); gr.addColorStop(1, '#0e1220'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 96px Montserrat'; g.fillText('23:48', w / 2, 150); g.font = '600 24px Montserrat'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Freitag, 13. Dezember', w / 2, 192);
    let y = 240; for (const m of msgs.slice(-3)) { const lines = wrapTxt(g, m, '700 25px Montserrat', 290); const bh = 64 + lines.length * 31;
      g.fillStyle = 'rgba(235,238,245,.93)'; g.beginPath(); g.roundRect(20, y, w - 40, bh, 20); g.fill();
      g.fillStyle = '#1b5ee0'; g.beginPath(); g.roundRect(34, y + 14, 26, 26, 7); g.fill(); g.fillStyle = '#555'; g.textAlign = 'left'; g.font = '700 19px Montserrat'; g.fillText('Unbekannt', 70, y + 34); g.textAlign = 'right'; g.fillText('jetzt', w - 36, y + 34);
      g.fillStyle = '#111'; g.textAlign = 'left'; g.font = '700 25px Montserrat'; lines.forEach((l, i) => g.fillText(l, 36, y + 76 + i * 31)); y += bh + 12; } });
  const t = tex(c); SCR[k] = t; return t; }
function wrapTxt(g, s, font, maxW) { g.font = font; const out = []; let cur = ''; for (const w of s.split(' ')) { const tst = cur ? cur + ' ' + w : w; if (g.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; } if (cur) out.push(cur); return out; }
function buildArms() { const skin = RG.toon(0xdcae8a), sleeve = RG.toon(0x3f5a46); [skin, sleeve].forEach(m => { m.gradientMap = SOFT; });
  const mk = (sd) => { const R = new THREE.Group(); const fore = new THREE.Group(); R.add(fore);
    const slv = RG.part(new THREE.CapsuleGeometry(0.045, 0.42, 6, 12), sleeve, 0.006); slv.rotation.x = Math.PI / 2; slv.position.z = 0.26; fore.add(slv);
    const cuff = RG.part(new THREE.CylinderGeometry(0.047, 0.047, 0.04, 14), RG.toon(0x2e4434), 0.004); cuff.rotation.x = Math.PI / 2; cuff.position.z = 0.02; fore.add(cuff);
    const hand = new THREE.Group(); fore.add(hand); R.userData = { fore, hand };
    const palm = RG.part(new RoundedBoxGeometry(0.085, 0.03, 0.095, 3, 0.014), skin, 0.004); palm.position.z = -0.05; hand.add(palm);
    const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * 0.021, 0, -0.095); hand.add(f);
      const f1 = RG.part(new THREE.CapsuleGeometry(0.0095, 0.03, 4, 8), skin, 0.003); f1.rotation.x = Math.PI / 2; f1.position.z = -0.02; f.add(f1);
      const f2g = new THREE.Group(); f2g.position.z = -0.04; f.add(f2g); const f2 = RG.part(new THREE.CapsuleGeometry(0.009, 0.022, 4, 8), skin, 0.003); f2.rotation.x = Math.PI / 2; f2.position.z = -0.015; f2g.add(f2); fingers.push([f, f2g]); }
    const th = new THREE.Group(); th.position.set(-sd * 0.045, 0.0, -0.04); hand.add(th); const t1 = RG.part(new THREE.CapsuleGeometry(0.011, 0.04, 4, 8), skin, 0.003); t1.rotation.x = Math.PI / 2; t1.position.z = -0.025; th.add(t1);
    R.userData.fingers = fingers; R.userData.thumb = th; return R; };
  const R = mk(1), Lh = mk(-1);
  const ph = new THREE.Group(); R.userData.hand.add(ph); ph.position.set(0, 0.03, -0.09); ph.rotation.x = -Math.PI / 2;
  rbx(0.078, 0.158, 0.009, 0.008, RG.toon(0x18181c), 0, 0, 0, ph); const scr = mesh(new THREE.PlaneGeometry(0.07, 0.148), basic(0xffffff), 0, 0, 0.0052, ph); R.userData.screen = scr; R.userData.phone = ph;
  [R, Lh].forEach(a => a.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
  return { R, L: Lh }; }
function armPose(Ar, pos, rot, curl = 0.6, thumb = 0.4) { Ar.visible = true; Ar.position.copy(pos); Ar.rotation.set(rot.x, rot.y, rot.z);
  for (const [f, f2] of Ar.userData.fingers) { f.rotation.x = curl; f2.rotation.x = curl * 1.1; } Ar.userData.thumb.rotation.set(0, 0, thumb); }
function holdPhone(A, k, msgs, t) { const Ar = A.arms.R; Ar.userData.phone.visible = true; Ar.userData.screen.material.map = screenTex(msgs); Ar.userData.screen.material.needsUpdate = true;
  const bob = Math.sin(t * 1.9) * 0.004 + bumpAt(t) * 0.004, sw = swayAt(t);
  armPose(Ar, V(L(0.16, 0.035, k) + sw * 0.05, L(-0.42, -0.2, k) + bob, L(-0.3, -0.24, k)), V(L(0.25, 1.15, k), L(-0.1, 0.02, k), L(0.2, 0.05, k) + sw * 0.6), 0.0, 0.2); }

// ------------------------------------------------------------------ Grundzustand
function base(A, t, o = {}) {
  const k = o.light ?? 1; A.hemi.intensity = 1.25 * k; A.key.intensity = 1.6 * k; A.lamps.forEach(l => l.intensity = 1.6 * k); A.strips.forEach(s => s.material.color.setScalar(L(0.12, 1, k)));
  A.arms.R.visible = false; A.arms.L.visible = false; A.arms.R.userData.phone.visible = false; A.lea.visible = true;
  outside(A, t, o);
  A.disp.material.map = dispTex(o.disp || 'N7  ·  Nächster Halt: Lindenplatz'); A.disp.material.needsUpdate = true;
  A.doors[0].position.z = A.doorZ - 0.3 - (o.door || 0) * 0.5; A.doors[1].position.z = A.doorZ + 0.3 + (o.door || 0) * 0.5;
  A.buttons.forEach(b => { if (b.material === LIT) b.material = b.userData.m0; b.userData.m0 = b.userData.m0 || b.material; });
  sit(A.lea, V(0.9, 0, -3.15), 0); alive(A.lea, t, 1);
  const sc = sacc(t, 1); face(A.lea, { lid: Math.max(0.1, blink(t, 1)), lookX: -0.3 + sc.x, lookY: -0.1 + sc.y, brow: 0.05 });
  sit(A.drv, V(-0.75, 0, ZF - 0.85), 0, { hy: 0.5 }); const DJ = A.drv.userData.J; DJ.shL.rotation.set(-1.05, 0, 0.12); DJ.shR.rotation.set(-1.05, 0, -0.12); DJ.elL.rotation.x = -0.65; DJ.elR.rotation.x = -0.65; alive(A.drv, t, 4, 0.6);
  face(A.drv, { lid: Math.max(0.25, blink(t, 4)), pup: 0.8 });
  A.man.visible = !!o.man; if (o.man) { sit(A.man, V(0.0, 0.25, ZB + 0.45), 0, { hy: 0.63, hip: -1.75 }); const MJ = A.man.userData.J; MJ.shL.rotation.set(-0.7, 0, -0.22); MJ.shR.rotation.set(-0.7, 0, 0.22); MJ.elL.rotation.x = MJ.elR.rotation.x = -0.85;
    manTwitch(A.man, t); face(A.man, { lid: 0, pup: 0.45, mood: 'grin', gw: 0.55, brows: false }); }
  A.p1.visible = A.p2.visible = o.others ?? true;
  sit(A.p1, V(-0.92, 0, 2.2), 0, { lean: 0.15 }); const P1 = A.p1.userData.J; alive(A.p1, t, 7, 0.5); P1.neck.rotation.z = -0.4 + bumpAt(t) * 0.05; P1.head.rotation.x = 0.25 + Math.sin(t * 0.5) * 0.04; face(A.p1, { lid: 0.92, mood: 'calm' });
  sit(A.p2, V(-0.49, 0, -0.2), 0); alive(A.p2, t, 3, 0.7); A.p2.userData.J.head.rotation.x += 0.25; face(A.p2, { lid: Math.max(0.35, blink(t, 3)), lookY: -0.6 });
}
// grosser Mann: Kopf ruckt in kleinen, unnatuerlichen Spruengen
function manTwitch(M, t) { const J = M.userData.J; const i = Math.floor(t * 1.3), f = clamp((t * 1.3 - i) / 0.06); const a = L(hsh(i * 3.3) - 0.5, hsh((i + 1) * 3.3) - 0.5, f);
  J.head.rotation.z += a * 0.35; J.head.rotation.y += L(hsh(i + 9) - 0.5, hsh(i + 10) - 0.5, f) * 0.15; }
const DISP = {};
function dispTex(s) { if (DISP[s]) return DISP[s]; const c = cvs(640, 116, (g, w, h) => { g.fillStyle = '#120804'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff8a1a'; g.shadowColor = '#ff7a10'; g.shadowBlur = 12; g.font = '700 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 3, w - 30);
    g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1.5, h); for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.5); });
  const t = tex(c); DISP[s] = t; return t; }

// Kopf/Kamera: Position, Blickrichtung (yaw 0 = nach hinten / -z), Neigung, Atmen, Bus-Schaukeln, Bremsen
function head(A, pos, yaw, pitch, f = 105, t = 0, wob = 1) { const c = A.cam; c.position.copy(pos); const sw = swayAt(t), bp = bumpAt(t), br = brakeAt(t);
  c.position.x += Math.sin(t * 1.1) * 0.006 * wob + sw * 0.25; c.position.y += Math.sin(t * 1.7 + 1) * 0.004 * wob + bp * 0.004; c.position.z += br * 0.06;
  c.rotation.set(pitch + Math.sin(t * 1.3) * 0.007 * wob + bp * 0.004 - br * 0.05, yaw + nz(t * 0.5, 3) * 0.012 * wob, Math.sin(t * 0.7) * 0.008 * wob - sw * 0.35);
  if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } }
function yawTo(from, to) { return Math.atan2(-(to.x - from.x), -(to.z - from.z)); }
function pitchTo(from, to) { const d = to.clone().sub(from); return Math.atan2(d.y, Math.hypot(d.x, d.z)); }
function aim2(pos, target) { return { y: yawTo(pos, target), x: pitchTo(pos, target) }; }
const LIT = new THREE.MeshBasicMaterial({ color: 0xff5050 });
function aim(A, pos, target, f, t, wob) { head(A, pos, yawTo(pos, target), pitchTo(pos, target), f, t, wob); }
// weiche Kopfdrehung zwischen zwei Blickzielen (mit leichtem Ueberschwingen wie eine echte Kopfbewegung)
function turn(a, b, u) { const k = u <= 0 ? 0 : u >= 1 ? 1 : back(u); return lerpV(a, b, k); }

// ------------------------------------------------------------------ Tusche-Kanten + Fischauge + filmische Tonwerte
const PP = {};
function initPP(R) { if (PP.q) return; const w = R.domElement.width, h = R.domElement.height;
  PP.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); PP.rt.depthTexture = new THREE.DepthTexture(w, h); PP.rt.depthTexture.type = THREE.UnsignedIntType;
  PP.nrt = new THREE.WebGLRenderTarget(w, h); PP.nm = new THREE.MeshNormalMaterial();
  PP.mat = new THREE.ShaderMaterial({ uniforms: { tC: { value: PP.rt.texture }, tD: { value: PP.rt.depthTexture }, tN: { value: PP.nrt.texture }, px: { value: new THREE.Vector2(1 / w, 1 / h) },
      near: { value: 0.04 }, far: { value: 140 }, K: { value: 0.42 }, asp: { value: w / h }, ink: { value: 1 }, sat: { value: 0.82 }, expo: { value: 1.0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tC, tD, tN; uniform vec2 px; uniform float near, far, K, asp, ink, sat, expo; varying vec2 vUv;
      float lin(vec2 uv){ float d = texture2D(tD, uv).x; return near * far / (far - d * (far - near)); }
      vec3 nrm(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){
        vec2 d = (vUv - .5) * 2.; d.x *= asp; float r2 = dot(d, d); float S = 1. / (1. + K * (asp * asp + 1.));
        vec2 s = d * S * (1. + K * r2); s.x /= asp; vec2 uv = s * .5 + .5;
        vec3 col = texture2D(tC, uv).rgb;
        float zc = lin(uv); vec3 nc = nrm(uv); float e = 0.;
        for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1., 0.) : i == 1 ? vec2(-1., 0.) : i == 2 ? vec2(0., 1.) : vec2(0., -1.);
          vec2 u2 = uv + o * px * 1.6; float z2 = lin(u2); vec3 n2 = nrm(u2);
          float dz = (z2 - zc) / zc; e = max(e, smoothstep(.03, .08, dz)); e = max(e, smoothstep(.2, .45, 1. - dot(nc, n2))); }
        e *= 1. - smoothstep(14., 45., zc) * .75;
        col = aces(col * expo); col = pow(col, vec3(1. / 2.2));
        float l = dot(col, vec3(.299, .587, .114)); col = mix(vec3(l), col, sat);
        col = mix(col, vec3(.06, .06, .07), e * ink * .9);
        gl_FragColor = vec4(col, 1.); }` });
  PP.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PP.mat); PP.scene = new THREE.Scene(); PP.scene.add(PP.q); PP.ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
function renderInk(A, o = {}) { return (R, cam) => { initPP(R); const ac = R.autoClear; A.S.updateMatrixWorld(); cam.updateMatrixWorld();
    R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
    // Farbe: erst aussen (eigene Lichter + Nebel), dann innen in denselben Tiefenpuffer
    R.setRenderTarget(PP.rt); R.setClearColor(0x000000, 1); R.clear(); R.autoClear = false; R.render(A.SO, cam); R.render(A.S, cam);
    // Normalen fuer die Kanten (ohne Leucht-Sprites)
    A.sprites.forEach(s => { s.userData.v = s.visible; s.visible = false; });
    const bgO = A.SO.background, fog = A.SO.fog; A.SO.background = null; A.SO.fog = null; A.SO.overrideMaterial = PP.nm; A.S.overrideMaterial = PP.nm;
    R.setRenderTarget(PP.nrt); R.setClearColor(0x8080ff, 1); R.clear(); R.render(A.SO, cam); R.render(A.S, cam);
    A.SO.overrideMaterial = null; A.S.overrideMaterial = null; A.SO.background = bgO; A.SO.fog = fog; A.sprites.forEach(s => { s.visible = s.userData.v; });
    R.autoClear = ac; R.setClearColor(0x000000, 1);
    PP.mat.uniforms.K.value = o.K ?? 0.42; PP.mat.uniforms.ink.value = o.ink ?? 1; PP.mat.uniforms.expo.value = o.expo ?? 1.0;
    R.setRenderTarget(null); R.render(PP.scene, PP.ocam); }; }

// ------------------------------------------------------------------ 2D-Bausteine
function locCard(g, k, l1, l2) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.textAlign = 'left'; g.textBaseline = 'top'; g.lineJoin = 'round';
  const y0 = 300; g.font = '900 44px Montserrat'; g.lineWidth = 9; g.strokeStyle = '#000'; g.strokeText(l1, 60, y0); g.fillStyle = '#fff'; g.fillText(l1, 60, y0);
  g.font = '800 36px Montserrat'; g.strokeText(l2, 60, y0 + 58); g.fillStyle = '#ffd400'; g.fillText(l2, 60, y0 + 58);
  g.font = '700 24px Montserrat'; g.lineWidth = 6; g.strokeText('Inspiriert von einer wahren Geschichte', 60, y0 + 106); g.fillStyle = '#fff'; g.fillText('Inspiriert von einer wahren Geschichte', 60, y0 + 106); g.restore(); }
function badge(g) { g.save(); g.fillStyle = '#d8202a'; g.beginPath(); g.roundRect(CW / 2 - 70, 150, 140, 46, 10); g.fill(); g.fillStyle = '#fff'; g.font = '900 28px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TEIL 1', CW / 2, 174); g.restore(); }
function mirrorFrame(g) { const c = g.canvas; const tmp = mirrorFrame.c || (mirrorFrame.c = cvs(CW, CH, () => {})); const tg = tmp.getContext('2d'); tg.clearRect(0, 0, CW, CH); tg.drawImage(c, 0, 0);
  g.save(); g.translate(CW, 0); g.scale(-1, 1); g.drawImage(tmp, 0, 0); g.restore();
  const x = 70, y = 520, w = CW - 140, h = 760, r = 90; g.save(); g.beginPath(); g.rect(0, 0, CW, CH); g.roundRect(x, y, w, h, r); g.fillStyle = '#16181d'; g.fill('evenodd');
  g.lineWidth = 34; g.strokeStyle = '#2a2d33'; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#0a0a0a'; g.beginPath(); g.roundRect(x - 17, y - 17, w + 34, h + 34, r + 17); g.stroke(); g.beginPath(); g.roundRect(x + 17, y + 17, w - 34, h - 34, r - 17); g.stroke();
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0.2, 'rgba(255,255,255,0)'); gr.addColorStop(0.32, 'rgba(255,255,255,.12)'); gr.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x + 17, y + 17, w - 34, h - 34, r - 17); g.fill();
  g.fillStyle = '#2a2d33'; g.fillRect(CW / 2 - 20, 0, 40, y - 17); g.restore(); }
function flash(g, a, col = '0,0,0') { if (a <= 0) return; g.fillStyle = `rgba(${col},${clamp(a)})`; g.fillRect(0, 0, CW, CH); }

// ------------------------------------------------------------------ Shots
const MSG = ['Steig nicht aus, wenn der Bus hält.', 'Schau dir den Mann in der letzten Reihe an.', 'Er ist nicht der Fahrer.', 'Bleib sitzen. Egal, was sie sagt.'];
function wp(o) { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)); }
const leaHead = A => wp(A.lea.userData.J.head), manHead = A => wp(A.man.userData.J.head), drvHead = A => wp(A.drv.userData.J.head);
// Lea redet: Mund, Kopfnicken, Handgeste
function leaTalk(A, sh, t, i, o = {}) { const tk = talk(sh, t, i), J = A.lea.userData.J;
  if (tk.on) { J.head.rotation.x += (tk.e - 0.35) * 0.025; J.head.rotation.z += Math.sin(t * 1.2) * 0.01;
    if (o.gesture !== false) { const gst = sm(segT(sh, i), segT(sh, i) + 0.35, t) * (1 - sm(segE(sh, i) - 0.2, segE(sh, i) + 0.3, t)); J.shR.rotation.x -= gst * 0.35; J.elR.rotation.x -= gst * (0.7 + tk.e * 0.25); J.elR.rotation.y = gst * 0.4; } }
  return tk; }
// Figur dreht Kopf/Hals zur Kamera (Blickkontakt beim Reden); amt 0..1
function faceCam(M, cam, amt) { if (amt <= 0) return; const J = M.userData.J; const n = wp(J.neck), d = cam.clone().sub(n);
  let y = Math.atan2(d.x, d.z) - M.rotation.y; while (y > Math.PI) y -= 2 * Math.PI; while (y < -Math.PI) y += 2 * Math.PI; y = Math.max(-1.3, Math.min(1.3, y));
  const x = -Math.atan2(d.y, Math.hypot(d.x, d.z)) - J.chest.rotation.x * 0.6;
  J.neck.rotation.y = L(J.neck.rotation.y, y * 0.55, amt); J.head.rotation.y = L(J.head.rotation.y, y * 0.45, amt);
  J.head.rotation.x = L(J.head.rotation.x, Math.max(-0.5, Math.min(0.5, x)) * 0.8, amt); J.head.rotation.z *= 1 - amt * 0.5; }
// weich ein/aus um ein Sprachsegment
const speakAmt = (sh, t, i) => sm(segT(sh, i) - 0.45, segT(sh, i) - 0.05, t) * (1 - sm(segE(sh, i) + 0.25, segE(sh, i) + 0.7, t));
// Fuesse auf den Boden stellen (Schuhe = kneeX.children[1])
function groundFeet(M, floorY, amt = 1) { M.position.y += (floorY - footMin(M)) * amt; }
function phoneShot(n, o = {}) { return (W, p, t, sh) => { const A = W.D; base(A, t, o.base || {}); if (o.pre) o.pre(A, t, sh);
    const k = ease(clamp(p / 0.18)); holdPhone(A, k, MSG.slice(0, n), t);
    face(A.lea, { lid: Math.max(0.05, blink(t, 1)), lookX: -0.2, lookY: -0.5, brow: 0.3, mood: o.leaMood || 'calm' });
    head(A, POV, -0.08, L(-0.25, -0.72, k), 100, t, 0.8);
    return { world: A, render: renderInk(A), vig: 0.25 }; }; }
export const SHOTS = {
  phone1: (W, p, t, sh) => { const A = W.D; base(A, t); holdPhone(A, 0.15 + sm(0.6, 1, p) * 0.85, [], t);
    // erst aus dem Fenster schauen (Laternen ziehen vorbei), dann aufs Handy
    const k = ease(sm(0.55, 0.95, p)); head(A, POV, L(1.25, -0.08, k), L(-0.04, -0.6, k), 105, t);
    face(A.lea, { lid: Math.max(0.15, blink(t, 1)), lookX: 0.6, lookY: -0.1 });
    return { world: A, render: renderInk(A), vig: 0.25, post2d: g => { locCard(g, sm(0, 0.08, p) * (1 - sm(0.85, 0.95, p)), 'NACHTBUS N7 · RICHTUNG SÜDSTADT', 'Freitag, 13. Dezember · 23:48 Uhr'); badge(g); } }; },
  phone2: phoneShot(1),
  lea: (W, p, t, sh) => { const A = W.D; base(A, t); const tk = leaTalk(A, sh, t, 0);
    const ask = t < segE(sh, 0) + 0.2;
    const ft = Math.max(speakAmt(sh, t, 0), speakAmt(sh, t, 1)) * sm(0, 0.12, p);
    face(A.lea, ask ? { lid: Math.max(0.08, blink(t, 1)), lookX: 0, lookY: 0, open: tk.open, shape: tk.shape, mood: 'calm', brow: 0.4, by: 0.05, pup: 0.9 } : { lid: Math.max(0.15, blink(t, 1)), lookX: 0, lookY: 0, brow: 0.5, by: 0.07, mood: 'frown', pup: 0.85 });
    if (!ask) A.lea.userData.J.head.rotation.z += 0.06 * sm(segT(sh, 1), segT(sh, 1) + 0.5, t);
    faceCam(A.lea, POV, ft);
    const lh = leaHead(A); holdPhone(A, 0.1 * (1 - sm(0, 0.15, p)), MSG.slice(0, 1), t);
    aim(A, POV, turn(V(0.75, 0.55, -2.8), lh.clone().add(V(-0.12, -0.12, 0)), sm(0, 0.15, p)), 98, t);
    return { world: A, render: renderInk(A), vig: 0.25 }; },
  front: (W, p, t, sh) => { const A = W.D; base(A, t, { disp: 'N7  ·  Nächster Halt: Lindenplatz' });
    // in den Gang lehnen, nach vorne, dann aus dem Fenster: die Haltestelle zieht vorbei
    const lean = ease(sm(-0.12, 0.14, p)); const bk = ease(sm(segT(sh, 1) - 0.5, segT(sh, 1), t)); const pos = lerpV(POV, V(0.2, 1.38, -1.5), lean * (1 - bk));
    const lh = leaHead(A); const tgt = turn(turn(V(0.2, 1.55, ZF), V(4, 1.0, 1.0), sm(0.3, 0.5, p)), lh.clone().add(V(-0.1, -0.1, 0)), bk);
    aim(A, pos, tgt, 100, t);
    const tk = leaTalk(A, sh, t, 1, { gesture: false }); faceCam(A.lea, pos, bk * speakAmt(sh, t, 1)); if (bk > 0) face(A.lea, { lid: 0, lookX: 0, lookY: 0, open: tk.open, shape: tk.shape, mood: 'scared', pup: 0.75, brow: 0.5, by: 0.08 });
    return { world: A, render: renderInk(A), vig: 0.25 }; },
  press: (W, p, t, sh) => { const A = W.D; base(A, t); const Ar = A.arms.L; const k = ease(sm(0.05, 0.4, p)), push = sm(0.4, 0.47, p) * (1 - sm(0.55, 0.65, p));
    const btn = A.buttons.find(b => b.position.x > 0 && Math.abs(b.position.z + 0.935) < 0.1) || A.buttons[0]; const bp = btn.position.clone();
    const pos = lerpV(POV, V(0.3, 1.38, -1.15), k); const a = aim2(pos, bp.clone().add(V(-0.05, 0.05, 0))); head(A, pos, a.y, a.x, 98, t);
    A.cam.updateMatrixWorld(true); const tl = A.cam.worldToLocal(bp.clone().add(V(0, 0, -0.045)));
    const start = V(-0.2, -0.5, -0.25), tip = lerpV(start, tl, k * (0.94 + push * 0.06)); const dir = tip.clone().sub(V(-0.3, -0.55, 0.15)).normalize();
    armPose(Ar, V(0, 0, 0), V(0, 0, 0), 1.2, 0.9); Ar.position.copy(tip).addScaledVector(dir, -0.13);
    Ar.lookAt(A.cam.localToWorld(tip.clone())); Ar.rotateY(Math.PI); Ar.rotateZ(-1.3);
    Ar.userData.fingers[0][0].rotation.x = 0.05; Ar.userData.fingers[0][1].rotation.x = 0.05;
    const lit = p > 0.45; A.disp.material.map = dispTex(lit ? 'WAGEN HÄLT' : 'N7  ·  Nächster Halt: Lindenplatz'); if (lit) btn.material = LIT;
    return { world: A, render: renderInk(A), vig: 0.25, shake: push * 0.003 }; },
  mirror: (W, p, t, sh) => { const A = W.D; base(A, t, { disp: 'N7  ·  Nächster Halt: Lindenplatz' }); const DJ = A.drv.userData.J;
    // "durch den Spiegel": Augen wandern zu dir, Lider sinken, ruhiges Laecheln
    const k = sm(0, 1, p), look = ease(sm(0.05, 0.35, p)); DJ.neck.rotation.x = -0.12; DJ.head.rotation.set(-0.22, 0.32 + Math.sin(t * 0.6) * 0.01, 0);
    const tk = talk(sh, t, 0); DJ.head.rotation.x += tk.on ? (tk.e - 0.3) * 0.015 : 0;
    face(A.drv, { lid: L(0.1, 0.38, sm(0.5, 0.8, p)), lidTilt: 0.15, pup: L(0.8, 0.5, sm(0.5, 0.7, p)), lookX: L(-0.8, 0, look), lookY: 0, brow: -0.25, open: tk.open, shape: tk.shape, mood: tk.on ? 'calm' : 'smile' });
    const dh = drvHead(A); aim(A, V(-0.5, dh.y + 0.16, dh.z + 1.0), dh.clone().add(V(0, -0.02, 0)), L(56, 46, ease(k)), t, 0.15);
    return { world: A, render: renderInk(A, { K: 0.2 }), vig: 0.6, post2d: g => mirrorFrame(g) }; },
  phone3: phoneShot(2),
  back: (W, p, t, sh) => { const A = W.D; base(A, t, { man: true }); const k = sm(0, 0.3, p), z = sm(0.35, 0.9, p);
    const J = A.lea.userData.J; J.neck.rotation.y = 0.35 * ease(sm(0.05, 0.25, p)); const tk = leaTalk(A, sh, t, 0, { gesture: false }); const fb = speakAmt(sh, t, 0); faceCam(A.lea, POV, fb);
    face(A.lea, { lid: 0, lookX: L(0.6, 0, fb), lookY: L(0.15, 0, fb), open: tk.open * 0.6, shape: tk.shape, mood: 'scared', pup: 0.6, brow: 0.55, by: 0.1 });
    face(A.man, { lid: 0, pup: 0.4, mood: 'grin', gw: L(0.5, 0.8, z), brows: false }); A.man.userData.J.head.rotation.z += 0.15 * z;
    const mh = manHead(A), lh = leaHead(A);
    aim(A, POV, turn(lh.clone().add(V(-0.1, -0.1, 0)), mh, k), L(98, L(80, 42, ease(z)), sm(0, 0.3, p)), t, 0.7);
    return { world: A, render: renderInk(A, { K: L(0.42, 0.3, z) }), vig: L(0.25, 0.6, z) }; },
  flicker: (W, p, t, sh) => { const A = W.D; const fl = p < 0.35 ? (hsh(Math.floor(t * 14)) > 0.45 ? 1 : 0.06) : 0.72 + 0.2 * (hsh(Math.floor(t * 3)) > 0.2 ? 1 : 0.4);
    base(A, t, { light: fl, others: p < 0.3, man: p < 0.3 || p > 0.6, disp: p < 0.35 ? (hsh(Math.floor(t * 9)) > 0.5 ? 'ENDSTATION' : 'N7  ·  Lindenplatz') : 'ENDSTATION' });
    const k = sm(0.35, 0.85, p); head(A, V(0.25, 1.42, -1.55), L(2.5, 3.3, back(k)), 0.02, 104, t, 1.2);
    face(A.lea, { lid: 0, lookX: 0.4 + sacc(t * 3, 2).x * 2, lookY: sacc(t * 3, 2).y, mood: 'scared', pup: 0.6, brow: 0.6, by: 0.1 });
    return { world: A, render: renderInk(A), vig: 0.35 }; },
  phone4: phoneShot(3, { base: { others: false, man: true, disp: 'ENDSTATION', light: 0.8 }, leaMood: 'scared' }),
  halt: (W, p, t, sh) => { const A = W.D; const dk = sm(0.5, 0.68, p);
    base(A, t, { others: false, man: true, disp: 'ENDSTATION', door: dk, light: 0.78 });
    // Blick zur offenen Tuer (Haltestelle im Wald), dann nach vorne zum Fahrer
    const lk = turn(V(3, 1.1, 0.9), V(-0.4, 1.4, ZF), sm(0.62, 0.85, p)); aim(A, V(0.25, 1.42, -1.55), lk, 104, t, 1);
    face(A.lea, { lid: 0, lookX: 0.6, mood: 'scared', pup: 0.6, brow: 0.5 });
    const DJ = A.drv.userData.J; DJ.neck.rotation.y = 1.1 * ease(sm(0.7, 0.9, p)); DJ.head.rotation.y = 0.5 * ease(sm(0.75, 0.95, p)); const tk = talk(sh, t, 0);
    face(A.drv, { lid: 0.3, pup: 0.5, open: tk.open, shape: tk.shape, brow: -0.2 });
    return { world: A, render: renderInk(A), vig: 0.35 }; },
  stand: (W, p, t, sh) => { const A = W.D; base(A, t, { others: false, man: true, disp: 'ENDSTATION', door: 1, light: 0.78 });
    const M = A.man, J = M.userData.J; const u = sm(0.03, 0.33, p);
    // aufstehen: viel zu gross fuer den Bus, Kopf unter dem Dach abgeknickt
    const up = standUp(M, u, 0.86, { hy: 0.63, hipEnd: -1.05, kneeEnd: 1.55, chestEnd: 0.85, lean: 0.4 }); M.position.z = ZB + 0.45 + up * 0.25;
    J.neck.rotation.set(L(0, -0.2, up), 0, L(0, 0.75, up)); J.head.rotation.set(L(0, -0.55, up), 0, L(0, 0.35, up)); manTwitch(M, t);
    J.shL.rotation.set(L(-0.7, 0.2, up), 0, L(-0.22, -0.24, up)); J.shR.rotation.set(L(-0.7, 0.2, up), 0, L(0.22, 0.24, up)); J.elL.rotation.x = J.elR.rotation.x = L(-0.85, -0.1, up);
    face(M, { lid: 0, pup: 0.35, mood: 'grin', gw: L(0.55, 0.9, up), open: sm(0.3, 0.5, p) * 0.5, brows: false });
    // Lea springt auf und streckt dir die Hand hin
    const Lj = A.lea.userData.J; const lu = sm(0.33, 0.6, p);
    if (lu > 0) { const ue = standUp(A.lea, lu, 0.92, { lean: 0.45 }); A.lea.position.set(L(0.9, 0.72, ue), 0, L(-3.15, -3.0, ue)); A.lea.rotation.y = L(0, 0.3, ue);
      Lj.shL.rotation.set(L(-0.32, -1.25, ue), 0, L(-0.1, 0.25, ue)); Lj.elL.rotation.x = L(-0.6, -0.2, ue); Lj.shR.rotation.set(L(-0.32, 0.1, ue), 0, L(0.04, 0.22, ue)); Lj.elR.rotation.x = L(-0.6, -0.3, ue); }
    if (lu > 0) groundFeet(A.lea, 0); groundFeet(M, 0.25);
    const tk = leaTalk(A, sh, t, 0, { gesture: false }); const fs = speakAmt(sh, t, 0); faceCam(A.lea, POV, fs);
    face(A.lea, { lid: 0, lookX: L(lu > 0.5 ? 0 : 0.5, 0, fs), lookY: L(lu > 0.5 ? -0.5 : 0, 0, fs), open: tk.open, shape: tk.shape, mood: 'scared', pup: 0.65, brow: 0.55, by: 0.1 });
    const mh = manHead(A), lh = leaHead(A); const lk = turn(mh, lh.clone().add(V(-0.05, -0.15, 0)), sm(0.32, 0.52, p));
    aim(A, POV, lk, L(L(100, 55, sm(0.02, 0.1, p)), 100, ease(sm(0.32, 0.52, p))), t, 1.3);
    return { world: A, render: renderInk(A), vig: 0.4, shake: sm(0.05, 0.12, p) * (1 - sm(0.12, 0.3, p)) * 0.01 }; },
  phone5: phoneShot(4, { base: { others: false, man: true, disp: 'ENDSTATION', door: 1, light: 0.78 }, pre: (A) => { A.man.visible = false; A.lea.visible = false; } }),
  twist: (W, p, t, sh) => { const A = W.D; base(A, t, { others: false, man: false, disp: 'ENDSTATION', door: 1, light: 0.72 });
    const Lj = A.lea.userData.J; RG.rest(A.lea); A.lea.position.set(0.72, 0, -3.0); A.lea.rotation.set(0, 0.3, 0);
    // Gewicht verlagern, Hand hinhalten, dann wird das Laecheln zu breit und sie hoert auf zu blinzeln
    Lj.hips.position.x = Math.sin(t * 1.1) * 0.015; Lj.chest.rotation.z = Math.sin(t * 1.1) * 0.03; Lj.chest.rotation.x = 0.06 + Math.sin(t * 1.6) * 0.012;
    Lj.shL.rotation.set(-1.25 + Math.sin(t * 2.2) * 0.04, 0, 0.25); Lj.elL.rotation.x = -0.2; Lj.shR.rotation.set(0.05, 0, 0.22); Lj.elR.rotation.x = -0.2;
    const gk = sm(0.5, 0.85, p); const tk = talk(sh, t, 0);
    face(A.lea, { lid: gk > 0 ? L(0.05, 0.28, gk) : Math.max(0.05, blink(t, 1)), lidTilt: -0.12 * gk, pup: L(1, 0.35, gk), lookX: 0, lookY: 0, brow: L(0.15, -0.2, gk), open: gk > 0.05 ? 0 : tk.open, shape: tk.shape, mood: gk > 0.05 ? 'grin' : 'smile', gw: L(0.15, 1, gk) });
    faceCam(A.lea, POV, 1); groundFeet(A.lea, 0); Lj.head.rotation.z += ease(gk) * 0.25;
    const lh = leaHead(A); aim(A, POV, lh.clone().add(V(0, -0.2 + gk * 0.12, 0)), L(100, 62, ease(gk)), t, 0.8);
    return { world: A, render: renderInk(A, { K: L(0.42, 0.5, gk) }), vig: L(0.3, 0.7, gk), post2d: g => flash(g, sm(0.95, 1, p)) }; },
  _billboard: () => {}, _shake: (cam, a, t) => { cam.rotation.z += Math.sin(t * 61) * a; cam.rotation.x += Math.sin(t * 47 + 1) * a; },
};

export function build() { return { D: buildWorld() }; }

// ------------------------------------------------------------------ 2D: Auswahl-Karte
function choice(g, p, t, sh) { g.fillStyle = '#0d0f14'; g.fillRect(0, 0, CW, CH); const k = easeOut(clamp(p / 0.12));
  g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 96px Montserrat'; g.lineWidth = 14; g.strokeStyle = '#000'; g.strokeText('WEM', CW / 2, 560); g.fillStyle = '#fff'; g.fillText('WEM', CW / 2, 560);
  g.strokeText('VERTRAUST DU?', CW / 2, 670); g.fillStyle = '#ffd400'; g.fillText('VERTRAUST DU?', CW / 2, 670);
  const bt = [['MIT LEA AUSSTEIGEN', '#ff7ab8', 860], ['SITZEN BLEIBEN', '#3fd0ff', 1040]];
  bt.forEach(([s, c, y], i) => { const kk = easeOut(clamp((p - 0.04 - i * 0.04) / 0.1)); const pul = 1 + Math.sin(t * 4 + i * 2) * 0.02; g.save(); g.globalAlpha = kk; g.translate(CW / 2, y); g.scale(pul, pul);
    g.beginPath(); g.roundRect(-400, -70, 800, 140, 36); g.fillStyle = '#1b1e26'; g.fill(); g.lineWidth = 6; g.strokeStyle = c; g.stroke();
    g.fillStyle = c; g.font = '900 50px Montserrat'; g.fillText(s, 0, 2); g.restore(); });
  g.font = '700 30px Montserrat'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('(der Nachricht glauben)', CW / 2, 1140);
  g.font = '800 44px Montserrat'; g.fillStyle = '#fff'; g.fillText("Schreib's in die Kommentare 👇", CW / 2, 1290);
  g.font = '900 34px Montserrat'; g.fillStyle = '#ff3b3b'; g.fillText('TEIL 2 KOMMT BALD', CW / 2, 1400); g.restore(); return { vig: 0.4 }; }
export const TWO = { choice };

// ------------------------------------------------------------------ Untertitel: ganzer Satz, Farbe je Sprecher (wie Vorlage)
const COL = { narr: '#ffffff', du: '#ffe14a', lea: '#ff8ec6', fahrer: '#7fe6ff' };
let SEGS = null;
export function subtitles(g, t, TL) {
  if (!SEGS) { SEGS = []; for (const s of TL.shots) for (const sg of s.segs) SEGS.push({ s: sg.s, e: sg.e, v: sg.v, txt: sg.t || sg.chunks.map(c => c.words.map(w => w.w).join(' ')).join(' '), scene: s.scene }); }
  const c = SEGS.find(c => t >= c.s - 0.05 && t < c.e + 0.3); if (!c || c.scene === 'choice') return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const size = 60; const lines = wrapTxt(g, c.txt, `800 ${size}px Montserrat`, CW * 0.84);
  const y0 = CH * 0.66 - (lines.length - 1) * size * 0.6; const k = clamp((t - c.s) / 0.08); g.globalAlpha = k;
  lines.forEach((l, i) => { const y = y0 + i * size * 1.18; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.92)'; g.strokeText(l, CW / 2, y); g.fillStyle = COL[c.v] || '#fff'; g.fillText(l, CW / 2, y); });
  g.restore(); }
