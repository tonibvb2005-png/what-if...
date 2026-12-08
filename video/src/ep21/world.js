// NACHTBUS N7 · Teil 1. Neuer Stil nach Referenz: Ego-Perspektive mit starkem Fischauge, schwarze Tusche-Konturen
// auf ALLEM (Kanten aus Tiefe + Normalen), weiches graues Toon-Licht, entsaettigte Farben, Glubschaugen-Figuren,
// farbige Untertitel je Sprecher, Handy in der eigenen Hand.
import * as THREE from 'three';
import * as RG from '../rig.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tex, V, L, clamp, sm, lerpV } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const hsh = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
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
const POV = V(0.6, 1.2, -1.85);                     // eigener Platz (Gangplatz, Blick nach hinten)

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
  T.city = rep(tex(cvs(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0f1c'); gr.addColorStop(1, '#1c2232'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = i * 75 + hsh(i) * 20, bw = 50 + hsh(i + 3) * 40, bh = 70 + hsh(i + 5) * 110; g.fillStyle = '#121624'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 10; yy < h - 30; yy += 18) for (let xx = x + 6; xx < x + bw - 10; xx += 14) if (hsh(xx * 0.3 + yy) > 0.62) { g.fillStyle = hsh(xx + yy) > 0.5 ? '#f2c86a' : '#cfd9ff'; g.fillRect(xx, yy, 7, 9); } }
    for (let i = 0; i < 4; i++) { const x = i * 256 + 120; g.fillStyle = '#2a2a2a'; g.fillRect(x, 60, 5, 196); const rg = g.createRadialGradient(x + 2, 60, 2, x + 2, 60, 70); rg.addColorStop(0, 'rgba(255,200,120,.95)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(x - 70, 0, 150, 140); }
    g.fillStyle = '#0a0a0e'; g.fillRect(0, h - 26, w, 26); })), 1, 1);
  T.forest = rep(tex(cvs(1024, 256, (g, w, h) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0d1414';
    for (let i = 0; i < 40; i++) { const x = hsh(i) * w, bh = 120 + hsh(i + 2) * 130, bw = 30 + hsh(i + 7) * 40; g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x - bw, h); g.lineTo(x + bw, h); g.fill(); g.fillRect(x - 3, h - 40, 6, 40); }
    g.fillStyle = '#020303'; g.fillRect(0, h - 20, w, 20); })), 1, 1);
}

// ------------------------------------------------------------------ Figuren: Glubschaugen, Toon weich, dicke Kontur
const SOFT = (() => { const d = new Uint8Array([165, 165, 165, 255, 212, 212, 212, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function soften(R) { R.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.material.gradientMap = SOFT; o.material.needsUpdate = true; } }); }
function googly(R, o = {}) { const J = R.userData.J, hr = J.headR;
  for (const e of J.eyes) { e.E.scale.setScalar(o.es || 1.9); e.E.position.set(e.sd * hr * 0.37, hr * 0.12, hr * 0.74); e.brow.visible = !!o.brows;
    e.iris.children[0].material = new THREE.MeshBasicMaterial({ color: o.iris ?? 0x3d72b8 }); }
  return R; }
// Gesichts-Textur: nur Mund (klein, "o"-foermig wie in der Vorlage)
const FACES = {};
function faceTex(skin, open, mood) { const k = `${skin}|${open}|${mood}`; if (FACES[k]) return FACES[k];
  const c = cvs(1024, 512, g => { g.fillStyle = skin; g.fillRect(0, 0, 1024, 512); const cx = 256, my = 338, o = open / 5;
    g.fillStyle = 'rgba(190,110,100,.14)'; g.beginPath(); g.ellipse(cx - 96, my - 40, 26, 12, 0, 0, 7); g.ellipse(cx + 96, my - 40, 26, 12, 0, 0, 7); g.fill();
    if (mood === 'grin') { const w = 70 + o * 8; g.fillStyle = '#1a0606'; g.beginPath(); g.moveTo(cx - w, my - 14); g.quadraticCurveTo(cx, my + 8, cx + w, my - 14); g.quadraticCurveTo(cx, my + 40 + o * 30, cx - w, my - 14); g.fill();
      g.save(); g.clip(); g.fillStyle = '#efe9dc'; for (let i = -8; i <= 8; i++) g.fillRect(cx + i * 9 - 3.5, my - 12 + Math.abs(i) * -1.4, 7, 13); g.restore();
      g.strokeStyle = '#1a0606'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - w, my - 14); g.quadraticCurveTo(cx, my + 8, cx + w, my - 14); g.stroke(); return; }
    if (open === 0) { g.strokeStyle = '#3a1a16'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); const sm2 = mood === 'smile' ? 10 : mood === 'scared' ? -5 : 3; g.moveTo(cx - 26, my); g.quadraticCurveTo(cx, my + sm2, cx + 26, my); g.stroke(); return; }
    const w = mood === 'scared' ? 20 + o * 4 : 18 + o * 6, h = 6 + o * (mood === 'scared' ? 30 : 22);
    g.fillStyle = '#24090a'; g.beginPath(); g.ellipse(cx, my + h * 0.25, w, h, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#a8404a'; g.beginPath(); g.ellipse(cx, my + h * 1.05, w * 0.7, h * 0.5, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = '#1c0a08'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, my + h * 0.25, w, h, 0, 0, 7); g.stroke(); });
  const t = tex(c); FACES[k] = t; return t; }
// Ausdruck: Lider, Pupillen, Blick + Mund
function face(M, o = {}) { const J = M.userData.J;
  for (const e of J.eyes) { e.lid.visible = false; const op = clamp((1.2 - (o.lid ?? -1.15)) / 2.35, 0.06, 1); e.E.scale.y = e.E.scale.x * op; e.iris.scale.setScalar(o.pup ?? 1); e.iris.position.x = (o.lookX || 0) * e.er * 0.4; e.iris.position.y = (o.lookY || 0) * e.er * 0.4;
    e.brow.rotation.z = -e.sd * (o.brow || 0); e.brow.position.y = J.headR * (0.5 + (o.by || 0)); }
  RG.setFace(M, faceTex(M.userData.skinCss, Math.max(0, Math.min(5, Math.round((o.open || 0) * 5))), o.mood || 'calm')); }
function envAt(t) { const E = window.TL.env; if (!E) return 0; const i = t * 30, a = Math.floor(i); return L(E[a] || 0, E[a + 1] || 0, i - a); }
function talk(sh, t, i) { return (t >= segT(sh, i) - 0.02 && t < segE(sh, i) + 0.04) ? clamp(envAt(t) * 1.3) : 0; }
function blink(t, seed = 0) { const ph = (t + seed * 1.7) % 3.9; return ph < 0.12 ? 1.2 : -1.15; }

function lea() { const R = googly(RG.human({ h: 1.64, skin: 0xe2b896, top: 0xc8322e, pants: 0x2f3a55, hair: 0x6a3e22, hairStyle: 'long', shoes: 0xe8e4dc, iris: 0x2f6aa8 }), { iris: 0x3a76c0 });
  const J = R.userData.J; // weisser Einsatz in der Jacke
  soften(R); return R; }
function driver() { const R = googly(RG.human({ h: 1.8, skin: 0xd8ae8a, top: 0x1d2a4c, pants: 0x1d2a4c, hair: 0x3a3330, iris: 0x2c2c2c }), { iris: 0x30302e, es: 1.7 });
  const J = R.userData.J, hr = J.headR;
  const capG = new THREE.Group(); capG.position.y = hr * 0.72; J.head.add(capG); capG.add(RG.part(new THREE.CylinderGeometry(hr * 1.02, hr * 0.98, hr * 0.5, 22), RG.toon(0x1a2440), 0.008));
  const brim = RG.part(new THREE.CylinderGeometry(hr * 0.75, hr * 0.75, hr * 0.06, 20, 1, false, -Math.PI / 2, Math.PI), RG.toon(0x101010), 0.006); brim.position.set(0, -hr * 0.22, hr * 0.38); brim.scale.z = 1.2; capG.add(brim);
  const badge = mesh(new THREE.CircleGeometry(hr * 0.12, 12), basic(0xd8c060), 0, 0.02, hr * 1.0, capG);
  const mus = RG.part(new RoundedBoxGeometry(hr * 0.6, hr * 0.13, hr * 0.12, 2, hr * 0.05), RG.toon(0x2a2220), 0.004); mus.position.set(0, -hr * 0.3, hr * 0.97); J.head.add(mus);
  for (const e of J.eyes) { const rim = mesh(new THREE.TorusGeometry(e.er * 1.15, e.er * 0.12, 6, 20), basic(0x151515), 0, 0, e.er * 0.75, e.E); }
  const tie = mesh(new THREE.PlaneGeometry(0.04, 0.2), basic(0xa02a2a), 0, 0.34, 0.118, J.chest); const shirt = mesh(new THREE.PlaneGeometry(0.1, 0.22), RG.toon(0xe8e6e0), 0, 0.35, 0.117, J.chest);
  soften(R); return R; }
function tallMan() { const R = googly(RG.human({ h: 2.35, skin: 0xcdc4b8, top: 0x5f636b, pants: 0x4c5058, hair: 0x141414, shoes: 0x111111 }), { iris: 0x0a0a0a, es: 2.1 });
  const J = R.userData.J; for (const e of J.eyes) e.iris.children[0].scale.setScalar(0.5);
  const shirt = mesh(new THREE.PlaneGeometry(0.1, 0.24), RG.toon(0xdedbd4), 0, 0.38, 0.118, J.chest); const tie = mesh(new THREE.PlaneGeometry(0.035, 0.22), basic(0x111111), 0, 0.37, 0.12, J.chest);
  // zu lange Arme
  for (const k of ['L', 'R']) { J['sh' + k].scale.set(1, 1.25, 1); }
  soften(R); return R; }
function passenger(o) { const R = googly(RG.human(o), { iris: o.iris2 || 0x4a6a3a }); soften(R); return R; }

// sitzen: Huefte auf Sitzflaeche, Oberschenkel waagerecht, Unterschenkel senkrecht
function sit(M, pos, ry, o = {}) { RG.rest(M); const J = M.userData.J, s = M.userData.s; M.position.copy(pos); M.rotation.set(0, ry, 0);
  J.hips.position.y = o.hy ?? 0.5; J.hipL.rotation.x = J.hipR.rotation.x = -1.5; J.kneeL.rotation.x = J.kneeR.rotation.x = 1.5;
  J.hipL.rotation.z = -0.06; J.hipR.rotation.z = 0.06; J.chest.rotation.x = o.lean ?? -0.05;
  J.shL.rotation.set(-0.45, 0, -0.12); J.shR.rotation.set(-0.45, 0, 0.12); J.elL.rotation.x = -0.9; J.elR.rotation.x = -0.9; return J; }

// ------------------------------------------------------------------ Bus bauen
function seat(P, x, z, face, mat) { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = face > 0 ? 0 : Math.PI; P.add(G);
  const shell = lam(0x8d939c); cyl(0.025, 0.025, 0.42, lam(0x505560), 0, 0.21, 0, G, 8);
  rbx(0.44, 0.08, 0.44, 0.03, shell, 0, 0.42, 0, G); rbx(0.42, 0.09, 0.42, 0.04, mat, 0, 0.49, 0.01, G);
  const back = new THREE.Group(); back.position.set(0, 0.47, -0.2); back.rotation.x = -0.12; G.add(back);
  rbx(0.44, 0.7, 0.08, 0.035, shell, 0, 0.33, -0.03, back); rbx(0.4, 0.62, 0.06, 0.03, mat, 0, 0.34, 0.025, back);
  rbx(0.2, 0.07, 0.07, 0.03, lam(0xb8bcc2), 0, 0.71, -0.02, back); // Griff oben
  return G; }
function buildWorld() {
  textures(); const S = new THREE.Scene(); S.background = new THREE.Color(0x0a0c12);
  const A = { S }; const cam = new THREE.PerspectiveCamera(105, 9 / 16, 0.04, 60); cam.rotation.order = 'YXZ'; A.cam = cam; S.add(cam);
  // Licht: gleichmaessiges Neonlicht von oben, leicht kuehl
  A.hemi = new THREE.HemisphereLight(0xf4f6ff, 0x6a6e78, 1.9); S.add(A.hemi);
  A.amb = new THREE.AmbientLight(0xffffff, 0.35); S.add(A.amb);
  A.lamps = []; for (const z of [3.5, 0.5, -2.5, -5.2]) { const l = new THREE.PointLight(0xf6f8ff, 4.5, 6, 1.6); l.position.set(0, 2.05, z); S.add(l); A.lamps.push(l); }
  const mWall = lam(0xffffff, { map: T.wall }), mFloor = lam(0xffffff, { map: T.floor }), mCeil = lam(0xffffff, { map: T.ceil }), mSeat = lam(0xffffff, { map: T.seat });
  const mDark = lam(0x2b2f36), mGray = lam(0xa9aeb5), mYel = lam(0xf0c030), mRed = lam(0xd2262a);
  const len = ZF - ZB, zc = (ZF + ZB) / 2;
  // Boden (hinten Podest), Decke mit Schraegen, Lichtbaender
  bx(2 * X0, 0.04, len, mFloor, 0, -0.02, zc, S); bx(2 * X0, 0.25, 1.6, mFloor, 0, 0.125, ZB + 0.8, S); bx(2 * X0, 0.25, 0.02, mGray, 0, 0.125, ZB + 1.6, S);
  bx(1.6, 0.04, len, mCeil, 0, HT, zc, S);
  for (const sd of [-1, 1]) { const c = bx(0.62, 0.04, len, lam(0xffffff, { map: T.wall, emissive: 0x6a6e76 }), sd * 1.0, HT - 0.18, zc, S); c.rotation.z = sd * 0.55;
    A['strip' + sd] = bx(0.12, 0.03, len - 0.6, basic(0xffffff), sd * 0.66, HT - 0.035, zc, S); }
  A.strips = [A['strip-1'], A.strip1];
  // Seitenwaende: unten fest, Fensterband, oben fest; Fensterpfosten
  for (const sd of [-1, 1]) { const x = sd * X0;
    const lo = bx(0.08, 0.95, len, mWall, x, 0.475, zc, S); const hi = bx(0.08, 0.25, len, mWall, x, 1.98, zc, S);
    for (let z = ZB + 0.2; z <= ZF - 0.2; z += 1.35) bx(0.1, 0.92, 0.1, mGray, x, 1.4, z, S);
    bx(0.14, 0.05, len, mGray, x - sd * 0.02, 0.96, zc, S); bx(0.14, 0.05, len, mGray, x - sd * 0.02, 1.86, zc, S);
    // Aussen: Nachtstadt / Wald, bewegt sich
    const out = mesh(new THREE.PlaneGeometry(len * 1.6, 3.2), basic(0xffffff, { map: sd < 0 ? T.city : T.city.clone() }), x + sd * 2.2, 1.3, zc, S); out.rotation.y = -sd * Math.PI / 2; A['out' + sd] = out;
    out.material.map.wrapS = THREE.RepeatWrapping; out.material.map.repeat.set(3, 1); out.material.map.needsUpdate = true; }
  // Mitteltuer rechts (zwei Fluegel)
  A.doorZ = 0.8; A.doors = [];
  for (const k of [-1, 1]) { const d = new THREE.Group(); d.position.set(X0 - 0.04, 0, A.doorZ + k * 0.3); S.add(d); A.doors.push(d);
    bx(0.05, 1.95, 0.58, mGray, 0, 0.98, 0, d); const gl = bx(0.02, 1.4, 0.44, basic(0x1a2030, { transparent: true, opacity: 0.55 }), -0.03, 1.1, 0, d); bx(0.06, 0.06, 0.58, mDark, 0, 0.03, 0, d); }
  // hinter der Tuer: Platz fuer Haltestelle
  A.stopSign = new THREE.Group(); A.stopSign.position.set(X0 + 1.4, 0, 1.3); S.add(A.stopSign); cyl(0.04, 0.04, 2.6, mGray, 0, 1.3, 0, A.stopSign, 8);
  const hs = mesh(new THREE.CircleGeometry(0.28, 24), basic(0xf5d020), 0, 2.4, 0, A.stopSign); hs.rotation.y = -Math.PI / 2;
  const hsH = mesh(new THREE.PlaneGeometry(0.3, 0.3), basic(0xffffff, { map: tex(cvs(128, 128, g => { g.fillStyle = '#1a7a3a'; g.font = '900 110px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 64, 70); })), transparent: true }), -0.01, 2.4, 0, A.stopSign); hsH.rotation.y = -Math.PI / 2;
  // Front: Fahrerkabine, Scheibe, Anzeige, Spiegel
  bx(2 * X0, 1.0, 0.1, mWall, 0, 0.5, ZF, S); bx(2 * X0, 0.35, 0.1, mWall, 0, HT - 0.17, ZF, S);
  A.wind = mesh(new THREE.PlaneGeometry(2 * X0, 0.9), basic(0x0c1220), 0, 1.45, ZF + 0.02, S); A.wind.rotation.y = Math.PI;
  bx(0.06, 1.6, 0.9, mGray, -0.22, 0.8, ZF - 0.75, S); bx(0.9, 1.05, 0.05, mGray, -0.75, 0.52, ZF - 1.2, S);
  const glassP = bx(0.9, 0.7, 0.02, basic(0x8fa0b0, { transparent: true, opacity: 0.18 }), -0.75, 1.4, ZF - 1.2, S);
  rbx(0.4, 0.06, 0.3, 0.02, mDark, -0.75, 0.95, ZF - 0.35, S); // Armaturenbrett
  const wheel = mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), mDark, -0.75, 1.0, ZF - 0.5, S); wheel.rotation.x = -1.1;
  A.disp = mesh(new THREE.PlaneGeometry(1.0, 0.18), basic(0xffffff), 0.15, HT - 0.22, ZF - 0.08, S); A.disp.rotation.y = Math.PI;
  bx(1.06, 0.24, 0.06, mDark, 0.15, HT - 0.22, ZF - 0.04, S);
  A.mirrorRT = new THREE.WebGLRenderTarget(256, 160); A.mirrorCam = new THREE.PerspectiveCamera(32, 256 / 160, 0.05, 30); A.mirrorCam.rotation.order = 'YXZ';
  A.mirror = new THREE.Group(); A.mirror.position.set(-0.45, 1.86, ZF - 0.25); S.add(A.mirror); A.mirror.rotation.set(0.12, Math.PI + 0.32, 0);
  rbx(0.42, 0.18, 0.04, 0.02, mDark, 0, 0, 0.01, A.mirror); const mg = mesh(new THREE.PlaneGeometry(0.38, 0.14), basic(0xffffff, { map: A.mirrorRT.texture }), 0, 0, -0.012, A.mirror); mg.rotation.y = Math.PI; mg.scale.x = -1;
  cyl(0.012, 0.012, 0.2, mDark, 0, 0.16, 0.01, A.mirror, 6);
  // Haltestangen (gelb), Deckenstangen, Halteknoepfe
  A.buttons = [];
  for (const sd of [-1, 1]) { bx(0.035, 0.035, len - 1.2, mYel, sd * 0.42, HT - 0.26, zc - 0.3, S);
    for (const z of [3.2, 1.6, -0.6, -2.6, -4.4]) { if (sd > 0 && (z === 1.6 || z === -2.6)) continue; const p = cyl(0.022, 0.022, HT - 0.26, mYel, sd * 0.42, (HT - 0.26) / 2, z, S, 10);
      const b = rbx(0.06, 0.08, 0.05, 0.015, mRed, sd * 0.42, 1.15, z - 0.035, S); A.buttons.push(b); } }
  // Sitzreihen
  A.seats = [];
  const rows = [[-1, 3.0], [-1, 2.2], [-1, 1.4], [-1, 0.6], [-1, -0.2], [-1, -1.0], [-1, -2.6], [-1, -3.4], [1, 3.0], [1, 2.2], [1, -0.4], [1, -4.3]];
  for (const [sd, z] of rows) for (const xx of [0.6, 1.02]) seat(S, sd * xx, z, 1, mSeat);
  // Vierer-Gruppe rechts: eigener Platz (Blick nach hinten) + Lea gegenueber
  for (const xx of [0.6, 1.02]) { seat(S, xx, -1.85, -1, mSeat); seat(S, xx, -3.15, 1, mSeat); }
  // Hinterbank (Podest)
  const bench = new THREE.Group(); bench.position.set(0, 0.25, ZB + 0.45); S.add(bench); for (const xx of [-1.0, -0.55, -0.1, 0.35, 0.8]) seat(bench, xx + 0.1, 0, 1, mSeat);
  bx(2 * X0, HT, 0.1, mWall, 0, HT / 2, ZB, S); const rw = mesh(new THREE.PlaneGeometry(1.9, 0.75), basic(0x0b0e16), 0, 1.6, ZB + 0.06, S);
  // Figuren
  A.lea = lea(); S.add(A.lea); A.drv = driver(); S.add(A.drv); A.man = tallMan(); S.add(A.man);
  A.p1 = passenger({ h: 1.75, skin: 0xc89a78, top: 0x4b6b4a, pants: 0x30343a, hair: 0x222222, hairStyle: 'short' }); S.add(A.p1);
  A.p2 = passenger({ h: 1.6, skin: 0xe6c2a4, top: 0x9a6aa0, pants: 0x55505a, hair: 0xd8d4cc, hairStyle: 'bun', iris2: 0x5a4a3a }); S.add(A.p2);
  // eigene Arme an der Kamera
  A.arms = buildArms(); cam.add(A.arms.R); cam.add(A.arms.L);
  return A; }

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
  const mk = (sd) => { const R = new THREE.Group(); // Schulter-Pivot unten seitlich ausserhalb des Bildes
    const fore = new THREE.Group(); R.add(fore);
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
  // Handy in der rechten Hand
  const ph = new THREE.Group(); R.userData.hand.add(ph); ph.position.set(0, 0.03, -0.09); ph.rotation.x = -Math.PI / 2;
  rbx(0.078, 0.158, 0.009, 0.008, RG.toon(0x18181c), 0, 0, 0, ph); const scr = mesh(new THREE.PlaneGeometry(0.07, 0.148), basic(0xffffff), 0, 0, 0.0052, ph); R.userData.screen = scr; R.userData.phone = ph;
  return { R, L: Lh }; }
// Pose: Unterarm-Position/Rotation im Kamera-Raum, Fingerkruemmung
function armPose(Ar, pos, rot, curl = 0.6, thumb = 0.4) { Ar.visible = true; Ar.position.copy(pos); Ar.rotation.set(rot.x, rot.y, rot.z);
  for (const [f, f2] of Ar.userData.fingers) { f.rotation.x = curl; f2.rotation.x = curl * 1.1; } Ar.userData.thumb.rotation.set(0, 0, thumb); }
function holdPhone(A, k, msgs, t) { const Ar = A.arms.R; Ar.userData.phone.visible = true; Ar.userData.screen.material.map = screenTex(msgs); Ar.userData.screen.material.needsUpdate = true;
  // k: 0 = unten am Bildrand, 1 = hochgehalten vor dem Gesicht
  const bob = Math.sin(t * 1.9) * 0.004; armPose(Ar, V(L(0.16, 0.035, k), L(-0.42, -0.2, k) + bob, L(-0.3, -0.24, k)), V(L(0.25, 1.15, k), L(-0.1, 0.02, k), L(0.2, 0.05, k)), 0.0, 0.2); }

// ------------------------------------------------------------------ Grundzustand
function base(A, t, o = {}) {
  const k = o.light ?? 1; A.hemi.intensity = 1.9 * k; A.amb.intensity = 0.35 * k; A.lamps.forEach(l => l.intensity = 4.5 * k); A.strips.forEach(s => s.material.color.setScalar(L(0.15, 1, k)));
  A.arms.R.visible = false; A.arms.L.visible = false; A.arms.R.userData.phone.visible = false;
  // aussen: Stadt bewegt sich (Fahrt), spaeter Wald
  const speed = o.speed ?? 1, map = o.forest ? T.forest : T.city; for (const sd of [-1, 1]) { const m = A['out' + sd].material; if (m.map.image !== map.image) { m.map = sd < 0 ? map : map.clone(); m.map.wrapS = THREE.RepeatWrapping; m.map.repeat.set(3, 1); m.map.needsUpdate = true; m.needsUpdate = true; } m.map.offset.x = (sd < 0 ? 1 : -1) * (o.off ?? t * 0.09 * speed); }
  A.disp.material.map = dispTex(o.disp || 'N7  ·  Nächster Halt: Lindenplatz'); A.disp.material.needsUpdate = true;
  A.doors[0].position.z = A.doorZ - 0.3 - (o.door || 0) * 0.5; A.doors[1].position.z = A.doorZ + 0.3 + (o.door || 0) * 0.5;
  A.stopSign.visible = !!o.sign; if (o.sign) A.stopSign.position.z = o.signZ ?? 1.3;
  // Figuren
  sit(A.lea, V(1.02, 0, -3.15), 0); face(A.lea, { lid: blink(t, 1), lookX: -0.5 });
  sit(A.drv, V(-0.75, 0, ZF - 0.85), 0); const DJ = A.drv.userData.J; DJ.shL.rotation.set(-1.3, 0, -0.1); DJ.shR.rotation.set(-1.3, 0, 0.1); DJ.elL.rotation.x = -0.4; DJ.elR.rotation.x = -0.4; face(A.drv, { lid: -0.9, pup: 0.8 });
  A.man.visible = !!o.man; if (o.man) { sit(A.man, V(0.0, 0.25, ZB + 0.45), 0, { hy: 0.52 }); face(A.man, { lid: -1.3, pup: 0.55, mood: 'grin', open: 0 }); }
  A.p1.visible = A.p2.visible = o.others ?? true;
  sit(A.p1, V(-1.02, 0, 2.2), 0, { lean: 0.15 }); const P1 = A.p1.userData.J; P1.neck.rotation.z = -0.4; P1.head.rotation.x = 0.2; face(A.p1, { lid: 0.9 });
  sit(A.p2, V(-0.6, 0, -0.2), 0); face(A.p2, { lid: blink(t, 3), lookY: -0.6 });
}
const DISP = {};
function dispTex(s) { if (DISP[s]) return DISP[s]; const c = cvs(640, 116, (g, w, h) => { g.fillStyle = '#120804'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff8a1a'; g.shadowColor = '#ff7a10'; g.shadowBlur = 12; g.font = '700 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 3, w - 30);
    g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1.5, h); for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.5); });
  const t = tex(c); DISP[s] = t; return t; }

// Kopf/Kamera: Position, Blickrichtung (yaw 0 = nach hinten / -z, PI = nach vorne), Neigung, Handkamera-Wackeln
function head(A, pos, yaw, pitch, f = 105, t = 0, wob = 1) { const c = A.cam; c.position.copy(pos);
  c.position.x += Math.sin(t * 1.1) * 0.006 * wob; c.position.y += Math.sin(t * 1.7 + 1) * 0.005 * wob + Math.sin(t * 9) * 0.0015 * wob;
  c.rotation.set(pitch + Math.sin(t * 1.3) * 0.008 * wob, yaw + Math.sin(t * 0.9 + 2) * 0.012 * wob, Math.sin(t * 0.7) * 0.01 * wob);
  if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } }
function yawTo(from, to) { return Math.atan2(-(to.x - from.x), -(to.z - from.z)); }
function pitchTo(from, to) { const d = to.clone().sub(from); return Math.atan2(d.y, Math.hypot(d.x, d.z)); }
function aim2(pos, target) { return { y: yawTo(pos, target), x: pitchTo(pos, target) }; }
const LIT = new THREE.MeshBasicMaterial({ color: 0xff5050 });
function aim(A, pos, target, f, t, wob) { head(A, pos, yawTo(pos, target), pitchTo(pos, target), f, t, wob); }

// ------------------------------------------------------------------ Tusche-Kanten + Fischauge (eigener Render-Durchlauf)
const PP = {};
function initPP(R) { if (PP.q) return; const w = R.domElement.width, h = R.domElement.height;
  PP.rt = new THREE.WebGLRenderTarget(w, h); PP.rt.depthTexture = new THREE.DepthTexture(w, h); PP.rt.depthTexture.type = THREE.UnsignedIntType;
  PP.nrt = new THREE.WebGLRenderTarget(w, h); PP.nm = new THREE.MeshNormalMaterial();
  PP.mat = new THREE.ShaderMaterial({ uniforms: { tC: { value: PP.rt.texture }, tD: { value: PP.rt.depthTexture }, tN: { value: PP.nrt.texture }, px: { value: new THREE.Vector2(1 / w, 1 / h) },
      near: { value: 0.04 }, far: { value: 60 }, K: { value: 0.42 }, asp: { value: w / h }, ink: { value: 1 }, sat: { value: 0.78 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tC, tD, tN; uniform vec2 px; uniform float near, far, K, asp, ink, sat; varying vec2 vUv;
      float lin(vec2 uv){ float d = texture2D(tD, uv).x; return near * far / (far - d * (far - near)); }
      vec3 nrm(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
      void main(){
        vec2 d = (vUv - .5) * 2.; d.x *= asp; float r2 = dot(d, d); float S = 1. / (1. + K * (asp * asp + 1.));
        vec2 s = d * S * (1. + K * r2); s.x /= asp; vec2 uv = s * .5 + .5;
        vec3 col = texture2D(tC, uv).rgb;
        float zc = lin(uv); vec3 nc = nrm(uv); float e = 0.;
        for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1., 0.) : i == 1 ? vec2(-1., 0.) : i == 2 ? vec2(0., 1.) : vec2(0., -1.);
          vec2 u2 = uv + o * px * 1.6; float z2 = lin(u2); vec3 n2 = nrm(u2);
          float dz = (z2 - zc) / zc; e = max(e, smoothstep(.035, .09, dz)); e = max(e, smoothstep(.18, .42, 1. - dot(nc, n2)) * step(zc, 30.)); }
        float l = dot(col, vec3(.299, .587, .114)); col = mix(vec3(l), col, sat); col = mix(col, vec3(.07, .07, .08), e * ink * .92);
        gl_FragColor = vec4(col, 1.); }` });
  PP.mat.toneMapped = false;
  PP.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PP.mat); PP.scene = new THREE.Scene(); PP.scene.add(PP.q); PP.ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
function renderInk(A, o = {}) { return (R, cam) => { initPP(R);
    if (o.mirror) { A.mirrorCam.updateMatrixWorld(); R.setRenderTarget(A.mirrorRT); R.render(A.S, A.mirrorCam); }
    R.setRenderTarget(PP.rt); R.render(A.S, cam);
    A.S.overrideMaterial = PP.nm; const bg = A.S.background; A.S.background = null; R.setClearColor(0x8080ff, 1); R.setRenderTarget(PP.nrt); R.render(A.S, cam); A.S.overrideMaterial = null; A.S.background = bg;
    PP.mat.uniforms.K.value = o.K ?? 0.42; PP.mat.uniforms.ink.value = o.ink ?? 1;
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
const LEAF = () => V(1.02, 1.12, -2.95);   // Leas Kopf (sitzend, ungefaehr)
function leaHead(A) { A.lea.updateMatrixWorld(true); return A.lea.userData.J.head.getWorldPosition(V(0, 0, 0)); }
function manHead(A) { A.man.updateMatrixWorld(true); return A.man.userData.J.head.getWorldPosition(V(0, 0, 0)); }
function drvHead(A) { A.drv.updateMatrixWorld(true); return A.drv.userData.J.head.getWorldPosition(V(0, 0, 0)); }
function phoneShot(n, o = {}) { return (W, p, t, sh) => { const A = W.D; base(A, t, o.base || {}); if (o.pre) o.pre(A, t, sh);
    const k = ease(clamp(p / 0.18)); holdPhone(A, k, MSG.slice(0, n), t);
    head(A, POV, -0.08, L(-0.25, -0.72, k), 100, t, 0.8);
    return { world: A, render: renderInk(A), vig: 0.25, post2d: (g, p) => { if (o.post) o.post(g, p, t, sh); } }; }; }
export const SHOTS = {
  phone1: (W, p, t, sh) => { const A = W.D; base(A, t); holdPhone(A, 0.15 + sm(0.55, 1, p) * 0.85, [], t);
    const k = sm(0.6, 1, p); head(A, POV, L(0.25, -0.08, k), L(-0.12, -0.6, k), 105, t);
    face(A.lea, { lid: blink(t, 1), lookX: -0.4, lookY: -0.5 });
    return { world: A, render: renderInk(A), vig: 0.25, post2d: g => { locCard(g, sm(0, 0.08, p) * (1 - sm(0.85, 0.95, p)), 'NACHTBUS N7 · RICHTUNG SÜDSTADT', 'Freitag, 13. Dezember · 23:48 Uhr'); badge(g); } }; },
  phone2: phoneShot(1),
  lea: (W, p, t, sh) => { const A = W.D; base(A, t); const lh = leaHead(A); const tk = sm(0, 0.12, p);
    const sp0 = talk(sh, t, 0); face(A.lea, { lid: blink(t, 1), lookX: -0.35, lookY: 0.1, open: sp0, mood: 'calm', brow: 0.15 });
    holdPhone(A, 0.1, MSG.slice(0, 1), t); aim(A, POV, lerpV(V(0.75, 0.55, -2.8), lh.clone().add(V(-0.12, -0.12, 0)), ease(tk)), 98, t);
    return { world: A, render: renderInk(A), vig: 0.25 }; },
  front: (W, p, t, sh) => { const A = W.D; const sg = sm(0.2, 0.9, p); base(A, t, { sign: true, signZ: L(7, -9, sg), disp: 'N7  ·  Nächster Halt: Lindenplatz' });
    // in den Gang lehnen und nach vorne schauen
    const lean = ease(sm(0, 0.18, p)); const back = ease(sm(segT(sh, 1) - 0.5, segT(sh, 1), t)); const pos = lerpV(POV, V(0.2, 1.38, -1.5), lean * (1 - back));
    const fwd = aim2(pos, V(0.2, 1.55, ZF)); const sideY = aim2(pos, V(2.5, 1.2, 0.8)); const yaw = L(fwd.y, sideY.y, sm(0.35, 0.6, p) * (1 - back));
    const lh = leaHead(A); const tl = aim2(pos, lh.clone().add(V(-0.1, -0.1, 0)));
    head(A, pos, back > 0 ? L(yaw, tl.y, back) : yaw, back > 0 ? L(fwd.x, tl.x, back) : fwd.x, 100, t);
    if (back > 0) face(A.lea, { lid: -1.3, lookX: -0.4, lookY: 0.1, open: talk(sh, t, 1), mood: 'scared', pup: 0.7, brow: 0.35 });
    return { world: A, render: renderInk(A), vig: 0.25 }; },
  press: (W, p, t, sh) => { const A = W.D; base(A, t); const Ar = A.arms.L; const k = ease(sm(0.05, 0.4, p)), push = sm(0.4, 0.47, p) * (1 - sm(0.55, 0.65, p));
    const btn = A.buttons.find(b => b.position.x > 0 && Math.abs(b.position.z + 0.635) < 0.1) || A.buttons[0]; const bp = btn.position.clone();
    const pos = lerpV(POV, V(0.3, 1.38, -1.15), k); const a = aim2(pos, bp.clone().add(V(-0.05, 0.05, 0))); head(A, pos, a.y, a.x, 98, t);
    A.cam.updateMatrixWorld(true); const tl = A.cam.worldToLocal(bp.clone().add(V(0, 0, -0.03)));
    const start = V(-0.2, -0.5, -0.25), tip = lerpV(start, tl, k * (0.94 + push * 0.06)); const dir = tip.clone().sub(V(-0.3, -0.55, 0.15)).normalize();
    armPose(Ar, V(0, 0, 0), V(0, 0, 0), 1.2, 0.9); Ar.position.copy(tip).addScaledVector(dir, -0.13);
    Ar.lookAt(A.cam.localToWorld(tip.clone())); Ar.rotateY(Math.PI); Ar.rotateZ(-1.3);
    Ar.userData.fingers[0][0].rotation.x = 0.05; Ar.userData.fingers[0][1].rotation.x = 0.05;
    const lit = p > 0.45; A.disp.material.map = dispTex(lit ? 'WAGEN HÄLT' : 'N7  ·  Nächster Halt: Lindenplatz'); if (lit) btn.material = LIT;
    return { world: A, render: renderInk(A), vig: 0.25, shake: push * 0.003 }; },
  mirror: (W, p, t, sh) => { const A = W.D; base(A, t, { disp: 'N7  ·  Nächster Halt: Lindenplatz' }); const DJ = A.drv.userData.J;
    // Blick direkt "durch den Spiegel": Kamera am Spiegel, Bild gespiegelt + Rahmen
    const k = sm(0, 1, p); DJ.neck.rotation.x = -0.12; DJ.head.rotation.set(-0.22, 0.32 + Math.sin(t * 0.6) * 0.01, 0);
    face(A.drv, { lid: L(-1.0, -1.35, sm(0.5, 0.7, p)), pup: L(0.8, 0.45, sm(0.5, 0.7, p)), open: talk(sh, t, 0), mood: 'calm' });
    A.mirror.updateMatrixWorld(true); const mp = A.mirror.getWorldPosition(V(0, 0, 0)); const dh = drvHead(A);
    aim(A, V(-0.5, dh.y + 0.16, dh.z + 1.0), dh.clone().add(V(0, -0.02, 0)), L(46, 38, ease(k)), t, 0.15);
    return { world: A, render: renderInk(A, { K: 0.2 }), vig: 0.6, post2d: g => mirrorFrame(g) }; },
  phone3: phoneShot(2),
  back: (W, p, t, sh) => { const A = W.D; base(A, t, { man: true }); const mh = manHead(A), lh = leaHead(A); const k = ease(sm(0, 0.3, p)), z = sm(0.35, 0.9, p);
    face(A.lea, { lid: -1.3, lookX: -0.2, lookY: 0.15, open: talk(sh, t, 0) * 0.6, mood: 'scared', pup: 0.6, brow: 0.4 }); A.lea.userData.J.neck.rotation.y = 0.15;
    face(A.man, { lid: -1.3, pup: 0.45, mood: 'grin', open: 0 }); A.man.userData.J.head.rotation.z = 0.12 * z;
    aim(A, POV, lerpV(lh.clone().add(V(-0.1, -0.1, 0)), mh, k), L(98, L(80, 45, z), k), t, 0.7);
    return { world: A, render: renderInk(A, { K: L(0.42, 0.3, z) }), vig: L(0.25, 0.6, z) }; },
  flicker: (W, p, t, sh) => { const A = W.D; const fl = p < 0.35 ? (hsh(Math.floor(t * 14)) > 0.45 ? 1 : 0.08) : 0.75 + 0.25 * (hsh(Math.floor(t * 3)) > 0.2 ? 1 : 0.4);
    base(A, t, { light: fl, others: p < 0.3, man: p < 0.3 || p > 0.6, disp: p < 0.35 ? (hsh(Math.floor(t * 9)) > 0.5 ? 'ENDSTATION' : 'N7  ·  Lindenplatz') : 'ENDSTATION' });
    const k = sm(0.35, 0.85, p); head(A, POV, L(2.7, 3.55, ease(k)), 0.02, 104, t, 1.2);
    face(A.lea, { lid: -1.3, lookX: 0.4, open: 0, mood: 'scared', pup: 0.6 });
    return { world: A, render: renderInk(A), vig: 0.35 }; },
  phone4: phoneShot(3, { base: { others: false, man: true, disp: 'ENDSTATION' } }),
  halt: (W, p, t, sh) => { const A = W.D; const br = sm(0, 0.3, p); const dk = sm(0.4, 0.6, p);
    base(A, t, { others: false, man: true, forest: true, speed: 0, off: 0.5 * (1 - Math.pow(1 - br, 2)), disp: 'ENDSTATION', door: dk, light: 0.85 });
    // Blick zur offenen Tuer, dann nach vorne (Fahrer)
    head(A, POV, L(1.95, 2.2, sm(0.5, 1, p)), L(-0.02, 0.05, p), 104, t, 1); A.cam.rotation.x += Math.sin(t * 30) * 0.01 * (1 - br) * (br > 0 ? 1 : 0);
    face(A.lea, { lid: -1.3, lookX: 0.6, mood: 'scared', pup: 0.6 });
    const DJ = A.drv.userData.J; DJ.neck.rotation.y = 0.6 * sm(0.6, 0.8, p); face(A.drv, { lid: -1.3, pup: 0.55, open: talk(sh, t, 0) });
    return { world: A, render: renderInk(A), vig: 0.35, shake: (1 - br) * 0.004 }; },
  stand: (W, p, t, sh) => { const A = W.D; base(A, t, { others: false, man: true, forest: true, speed: 0, off: 0.5, disp: 'ENDSTATION', door: 1, light: 0.85 });
    const M = A.man, J = M.userData.J; const up = ease(sm(0.05, 0.3, p));
    // aufstehen: zu gross fuer den Bus, Kopf am Dach abgeknickt
    J.hips.position.y = L(0.52, 0.86, up); J.hipL.rotation.x = J.hipR.rotation.x = L(-1.5, -0.6, up); J.kneeL.rotation.x = J.kneeR.rotation.x = L(1.5, 0.95, up); M.position.z = ZB + 0.45 + up * 0.25;
    J.chest.rotation.x = L(-0.05, 0.55, up); J.neck.rotation.set(L(0, -0.2, up), 0, L(0, 0.75, up)); J.head.rotation.set(L(0, -0.55, up), 0, L(0, 0.35, up)); J.shL.rotation.set(L(-0.45, 0.15, up), 0, -0.05); J.shR.rotation.set(L(-0.45, 0.15, up), 0, 0.05); J.elL.rotation.x = J.elR.rotation.x = L(-0.9, -0.1, up);
    face(M, { lid: -1.3, pup: 0.4, mood: 'grin', open: sm(0.3, 0.5, p) * 0.4 });
    const Lj = A.lea.userData.J; const lu = ease(sm(0.35, 0.6, p));   // Lea steht auf und greift nach dir
    if (lu > 0) { Lj.hips.position.y = L(0.5, 0.92, lu); Lj.hipL.rotation.x = Lj.hipR.rotation.x = L(-1.5, 0, lu); Lj.kneeL.rotation.x = Lj.kneeR.rotation.x = L(1.5, 0, lu); A.lea.position.set(L(1.02, 0.75, lu), 0, L(-3.15, -3.05, lu)); A.lea.rotation.y = L(0, 0.25, lu);
      Lj.shL.rotation.set(L(-0.45, -0.95, lu), 0, -0.3); Lj.elL.rotation.x = L(-0.9, -0.5, lu); }
    face(A.lea, { lid: -1.3, lookX: lu > 0.5 ? 0 : 0.5, lookY: lu > 0.5 ? -0.55 : 0, open: talk(sh, t, 0), mood: 'scared', pup: 0.65, brow: 0.4 });
    const mh = manHead(A), lh = leaHead(A); const look = lerpV(mh, lh.clone().add(V(-0.05, -0.15, 0)), ease(sm(0.32, 0.55, p)));
    aim(A, POV, look, L(100, L(55, 100, ease(sm(0.32, 0.55, p))), sm(0.02, 0.08, p)), t, 1.3);
    return { world: A, render: renderInk(A), vig: 0.4, shake: sm(0.05, 0.12, p) * (1 - sm(0.12, 0.3, p)) * 0.01 }; },
  phone5: phoneShot(4, { base: { others: false, man: true, forest: true, speed: 0, off: 0.5, disp: 'ENDSTATION', door: 1, light: 0.85 }, pre: (A) => { A.man.visible = false; } }),
  twist: (W, p, t, sh) => { const A = W.D; base(A, t, { others: false, man: false, forest: true, speed: 0, off: 0.5, disp: 'ENDSTATION', door: 1, light: 0.8 });
    const Lj = A.lea.userData.J; RG.rest(A.lea); A.lea.position.set(0.75, 0, -3.05); A.lea.rotation.set(0, 0.25, 0); Lj.shL.rotation.set(-0.95, 0, -0.3); Lj.elL.rotation.x = -0.5; Lj.shR.rotation.set(0, 0, 0.1);
    const gk = sm(0.55, 0.85, p); // Laecheln wird zu breit
    face(A.lea, { lid: L(-1.3, -0.95, gk), pup: L(1, 0.45, gk), lookX: -0.05, lookY: -0.55, open: gk > 0.3 ? gk * 0.2 : talk(sh, t, 0), mood: gk > 0.3 ? 'grin' : 'calm' }); Lj.head.rotation.z = gk * 0.18;
    const lh = leaHead(A); aim(A, POV, lh.clone().add(V(0, -0.2 + gk * 0.05, 0)), L(100, 70, gk), t, 0.8);
    return { world: A, render: renderInk(A, { K: L(0.42, 0.5, gk) }), vig: L(0.3, 0.7, gk), post2d: g => flash(g, sm(0.94, 1, p)) }; },
  _billboard: () => {}, _shake: (cam, a, t) => { cam.rotation.z += Math.sin(t * 61) * a; cam.rotation.x += Math.sin(t * 47 + 1) * a; },
};

export function build() { return { D: buildWorld() }; }

// ------------------------------------------------------------------ 2D: Auswahl-Karte
function choice(g, p, t, sh) { g.fillStyle = '#0d0f14'; g.fillRect(0, 0, CW, CH); const k = easeOut(clamp(p / 0.12));
  g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 96px Montserrat'; g.lineWidth = 14; g.strokeStyle = '#000'; g.strokeText('WEM', CW / 2, 560); g.fillStyle = '#fff'; g.fillText('WEM', CW / 2, 560);
  g.strokeText('VERTRAUST DU?', CW / 2, 670); g.fillStyle = '#ffd400'; g.fillText('VERTRAUST DU?', CW / 2, 670);
  const bt = [['MIT LEA AUSSTEIGEN', '#ff7ab8', 860], ['SITZEN BLEIBEN', '#3fd0ff', 1040]];
  bt.forEach(([s, c, y], i) => { const kk = easeOut(clamp((p - 0.08 - i * 0.06) / 0.12)); const pul = 1 + Math.sin(t * 4 + i * 2) * 0.02; g.save(); g.globalAlpha = kk; g.translate(CW / 2, y); g.scale(pul, pul);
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
  if (!SEGS) { SEGS = []; for (const s of TL.shots) for (const sg of s.segs) SEGS.push({ s: sg.s, e: sg.e, v: sg.v, txt: sg.chunks.map(c => c.words.map(w => w.w).join(' ')).join(' '), scene: s.scene }); }
  const c = SEGS.find(c => t >= c.s - 0.05 && t < c.e + 0.3); if (!c || c.scene === 'choice') return;
  let s = c.txt.toLowerCase().replace(/(^|[.!?„“]\s*|\s„)([a-zäöü])/g, (m, a, b) => a + b.toUpperCase());
  s = restoreCase(s, c);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const size = 60; const lines = wrapTxt(g, s, `800 ${size}px Montserrat`, CW * 0.84);
  const y0 = CH * 0.66 - (lines.length - 1) * size * 0.6; const k = clamp((t - c.s) / 0.08); g.globalAlpha = k;
  lines.forEach((l, i) => { const y = y0 + i * size * 1.18; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.92)'; g.strokeText(l, CW / 2, y); g.fillStyle = COL[c.v] || '#fff'; g.fillText(l, CW / 2, y); });
  g.restore(); }
// Originaltext aus shots.json bevorzugen (Gross-/Kleinschreibung)
let ORIG = null;
function restoreCase(s, c) { if (!ORIG) { ORIG = {}; for (const sh of window.TL.shots) sh.segs.forEach((sg, i) => { if (sg.t) ORIG[sg.s] = sg.t; }); } return ORIG[c.s] || s; }
