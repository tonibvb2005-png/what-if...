// DIE KLINGEL UM 3:14 (Folge 22) – neues Format nach Referenz:
// weiche 3D-Cel-Optik ohne Tusche, warmes Lampenlicht gegen kaltes Mondlicht, Tiefenunschaerfe, Handy in der Hand (POV),
// Klingelkamera-Livebild auf dem Handy, Wort-fuer-Wort-Untertitel mit farbigem Schluesselwort, Titel oben.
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
      g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 20, my + 2); g.quadraticCurveTo(cx, my + 4, cx + 20, my + 2); g.stroke(); return; }
    let w, h; if (shape === 'o') { w = 13 + o * 9; h = 9 + o * 20; } else if (shape === 'e') { w = 26 + o * 12; h = 5 + o * 12; } else { w = 19 + o * 9; h = 7 + o * 25; }
    if (mood === 'scared') { w *= 0.9; h *= 1.25; } if (mood === 'smile') { w *= 1.2; }
    const cy = my + h * 0.3;
    const path = () => { g.beginPath(); if (mood === 'smile') { g.moveTo(cx - w, cy - h * 0.5); g.quadraticCurveTo(cx, cy - h * 0.2, cx + w, cy - h * 0.5); g.quadraticCurveTo(cx + w * 0.8, cy + h * 1.1, cx, cy + h * 1.1); g.quadraticCurveTo(cx - w * 0.8, cy + h * 1.1, cx - w, cy - h * 0.5); } else g.ellipse(cx, cy, w, h, 0, 0, 7); };
    g.fillStyle = IN; path(); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = TEETH; g.fillRect(cx - w, cy - h - 2, w * 2, shape === 'e' ? h * 0.75 : Math.min(9, h * 0.35)); g.fillStyle = TONG; g.beginPath(); g.ellipse(cx, cy + h * 0.95, w * 0.7, h * 0.5, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 5.5; path(); g.stroke(); });
  const t = tex(c); FACES[k] = t; return t; }
// Ausdruck. lid: 0 = ganz offen, 1 = zu. brow: + besorgt (innen hoch), - boese. by: Brauen anheben. open 0..1, shape a|o|e, mood calm|smile|scared|frown|grin, gw: Grinsbreite 0..1
function face(M, o = {}) { const J = M.userData.J, hr = J.headR; if (M.userData.lidMin) o = { ...o, lid: Math.max(o.lid ?? 0.12, M.userData.lidMin) };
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
const BB = new THREE.Box3();
function sit(M, pos, ry, o = {}) { RG.rest(M); const J = M.userData.J; M.position.copy(pos); M.rotation.set(0, ry, 0);
  J.hips.position.y = o.hy ?? 0.6; J.hips.position.x = 0; J.hipL.rotation.x = J.hipR.rotation.x = o.hip ?? -1.5; J.kneeL.rotation.x = J.kneeR.rotation.x = -(o.hip ?? -1.5);
  J.hipL.rotation.z = -0.07; J.hipR.rotation.z = 0.07; J.chest.rotation.x = o.lean ?? -0.04;
  J.shL.rotation.set(-0.22, 0.25, -0.04); J.shR.rotation.set(-0.22, -0.25, 0.04); J.elL.rotation.set(-1.05, 0, 0); J.elR.rotation.set(-1.05, 0, 0); fitFeet(M, pos.y); return J; }
// Unterschenkel nach vorne strecken, bis die Schuhe genau auf dem Boden stehen (nichts steckt im Boden)
function footMin(M) { const J = M.userData.J; M.updateMatrixWorld(true); let mn = Infinity; for (const k of [J.kneeL, J.kneeR]) { BB.setFromObject(k.children[1]); mn = Math.min(mn, BB.min.y); } return mn; }
function fitFeet(M, floorY) { const J = M.userData.J; if (footMin(M) >= floorY) return; let a = 0.2, b = J.kneeL.rotation.x;
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; J.kneeL.rotation.x = J.kneeR.rotation.x = m; if (footMin(M) < floorY) b = m; else a = m; } J.kneeL.rotation.x = J.kneeR.rotation.x = a; }

// ------------------------------------------------------------------ Material: weicher Cel-Look (zwei Toene mit weicher Kante), duenne warme Kontur
const CEL = (() => { const n = 16, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1); const v = 0.42 + 0.58 * sm(0.38, 0.62, x); const b = Math.round(v * 255); d.set([b, b, b, 255], i * 4); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const cel = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: CEL, ...o });
const OUTL = new THREE.MeshBasicMaterial({ color: 0x241a16, side: THREE.BackSide });
function celify(R, ol = 0.0045) { R.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.material.gradientMap = CEL; o.material.needsUpdate = true; o.castShadow = true; o.receiveShadow = true; }
    if (o.isGroup && o.userData.mesh && o.children[1] && o.children[1].isMesh && o.children[1].material.side === THREE.BackSide) { const g = o.userData.mesh.geometry; g.computeBoundingSphere(); const r = Math.max(g.boundingSphere.radius, 0.02); o.children[1].scale.setScalar(1 + ol / r); o.children[1].material = OUTL; o.children[1].castShadow = false; } }); }
function eyes(R, o = {}) { const J = R.userData.J, hr = J.headR; const es = o.es ?? 0.92;
  for (const e of J.eyes) { e.E.scale.setScalar(es); e.E.position.set(e.sd * hr * 0.33, hr * 0.06, hr * 0.83);
    e.iris.children[0].material = new THREE.MeshBasicMaterial({ color: o.iris ?? 0x3b2618 });
    if (o.white) e.E.children[0].userData.mesh.material = new THREE.MeshBasicMaterial({ color: o.white });
    const by = hr * (0.18 + 0.21 * es + 0.06); e.brow.scale.set(0.95, 0.62, 0.6); e.brow.position.set(e.sd * hr * 0.34, by, hr * 0.9); e.brow.userData.y0 = by; }
  for (const k of ['L', 'R']) J['sh' + k].children[0].scale.setScalar(0.7);
  J.chest.children[0].scale.x = 0.84; return R; }

// ------------------------------------------------------------------ Figuren
function jonas() { const R = eyes(RG.human({ h: 1.76, skin: 0xd49a72, top: 0x2e4d63, pants: 0x24272f, hair: 0x2a1f1a, hairStyle: 'short', shoes: 0xe9e6df }), { iris: 0x3a2416, es: 0.8 });
  const J = R.userData.J, hr = J.headR, mH = cel(0x2a1f1a), mW = cel(0xece9e2), mT = cel(0x2e4d63), mT2 = cel(0x263f52);
  // Frisur: weiche Haarmasse oben/hinten, darueber grosse Straehnen-Wellen, Pony schraeg in die Stirn
  const hair = new THREE.Group(); J.head.add(hair); const blob = (r, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mH); m.position.set(x * hr, y * hr, z * hr); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; hair.add(m); };
  blob(hr * 1.05, 0, 0.3, -0.22, 1.0, 0.92, 0.95);                                     // Grundmasse (oben/hinten)
  blob(hr * 0.55, -0.35, 0.68, 0.5, 1.2, 0.5, 0.8, 0.6, 0, 0.4);                    // Pony links
  blob(hr * 0.55, 0.22, 0.74, 0.52, 1.3, 0.48, 0.8, 0.65, 0, -0.3);                        // Pony rechts (schraeg)
  blob(hr * 0.45, 0.72, 0.5, 0.18, 0.6, 0.75, 0.9, 0.2, 0, -0.5);                         // Seite
  blob(hr * 0.45, -0.72, 0.5, 0.18, 0.6, 0.75, 0.9, 0.2, 0, 0.5);
  blob(hr * 0.7, 0, 0.82, 0.05, 1.2, 0.55, 1.15, -0.2);                                 // Volumen oben
  blob(hr * 0.75, 0, 0.2, -0.55, 1.15, 1.0, 0.7);                                       // Hinterkopf
  for (const sd of [-1, 1]) blob(hr * 0.28, sd * 0.88, 0.05, -0.15, 0.45, 1.1, 0.8);         // Koteletten
  // Gesichtsform: Kinn/Kiefer, damit der Kopf weniger kugelrund ist
  const fm = J.head.children.find(c => c.userData.mesh && c.userData.mesh.material === J.faceMat); if (fm) fm.scale.set(0.9, 1.06, 0.97);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.62, 18, 12), cel(0xd49a72)); jaw.position.set(0, -hr * 0.55, hr * 0.1); jaw.scale.set(1.0, 0.72, 1.0); J.head.add(jaw);
  // Kapuze, Kordeln, Bauchtasche, Aermelstreifen
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 10, 20, Math.PI * 1.3), mT2); hood.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI * 0.85); hood.position.set(0, 0.47, -0.03); J.chest.add(hood);
  for (const sd of [-1, 1]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), mW); s.position.set(sd * 0.035, 0.36, 0.115); J.chest.add(s); }
  const pk = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.09, 0.02, 2, 0.01), mT2); pk.position.set(0, 0.1, 0.11); J.chest.add(pk);
  for (const k of ['L', 'R']) for (const yy of [-0.15, -0.19]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.007, 6, 20), mW); r.rotation.x = Math.PI / 2; r.position.y = yy; J['sh' + k].add(r); }
  R.userData.lidMin = 0.22; celify(R);
  J.head.children.forEach(c => { if (c.userData.mesh && c.children[1]) { const g = c.userData.mesh.geometry; g.computeBoundingSphere(); if (g.boundingSphere.radius < hr * 0.3) c.children[1].visible = false; } });
  return R; }
function woman() { const R = eyes(RG.human({ h: 1.92, skin: 0xb9bfc2, top: 0x8f8b82, pants: 0xb9bfc2, hair: 0x0c0b0d, hairStyle: 'long', shoes: 0xb9bfc2 }), { iris: 0x000000, es: 1.0, white: 0x15151a });
  const J = R.userData.J, hr = J.headR, mH = cel(0x0c0b0d), mG = cel(0x8f8b82, { side: THREE.DoubleSide });
  for (const e of J.eyes) { e.iris.scale.setScalar(1.7); e.brow.visible = false; }
  // langes, glattes Haar bis zur Huefte (Vorhang), vorne zwei Straehnen ueber dem Gesicht
  const back = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.98, hr * 1.45, 0.7, 24, 1, false), mH); back.position.set(0, -0.33, -hr * 0.32); back.scale.set(1.05, 1, 0.55); J.head.add(back);
  for (const sd of [-1, 1]) { const s = new THREE.Mesh(new RoundedBoxGeometry(hr * 0.5, 0.5, hr * 0.12, 2, hr * 0.05), mH); s.position.set(sd * hr * 0.42, -0.14, hr * 0.92); s.rotation.z = sd * 0.06; J.head.add(s); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.06, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), mH); cap.position.y = hr * 0.02; J.head.add(cap);
  // Nachthemd bis unters Knie
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 0.9, 20, 1, true), mG); dress.position.y = -0.33; dress.scale.z = 0.8; J.hips.add(dress);
  for (const k of ['L', 'R']) J['sh' + k].scale.set(0.85, 1.12, 0.85);   // duenn, lange Arme
  celify(R, 0.004); return R; }

// ------------------------------------------------------------------ Schlafzimmer
function room(A) { const S = A.S = new THREE.Scene(); S.background = new THREE.Color(0x05070c);
  const mFloor = cel(0x5a4232), mWall = cel(0x3c4a63), mTrim = cel(0xd9d4c8), mWood = cel(0x6e4a32), mDuv = cel(0x9a8a7a), mSheet = cel(0xd8d2c6), mRug = cel(0x6a3a3a), mDark = cel(0x1c1d22);
  const fl = mesh(new THREE.PlaneGeometry(3.6, 4), mFloor, 0, 0, 0, S); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  const ce = mesh(new THREE.PlaneGeometry(3.6, 4), cel(0x2e3646), 0, 2.6, 0, S); ce.rotation.x = Math.PI / 2;
  // Rueckwand mit Fensteroeffnung (Fenster bei x 0.25..1.35, y 0.95..2.15)
  const wb = (w, h, x, y) => { const m = bx(w, h, 0.12, mWall, x, y, -2.06, S); m.receiveShadow = true; m.castShadow = true; return m; };
  wb(2.05, 2.6, -0.775, 1.3); wb(0.45, 2.6, 1.575, 1.3); wb(1.1, 0.95, 0.8, 0.475); wb(1.1, 0.45, 0.8, 2.375);
  for (const [w, h, x, y] of [[1.18, 0.06, 0.8, 0.95], [1.18, 0.06, 0.8, 2.15], [0.06, 1.26, 0.25, 1.55], [0.06, 1.26, 1.35, 1.55], [0.04, 1.2, 0.8, 1.55], [1.1, 0.04, 0.8, 1.55]]) bx(w, h, 0.08, mTrim, x, y, -2.0, S).castShadow = true;
  bx(1.3, 0.05, 0.22, mTrim, 0.8, 0.93, -1.92, S);
  for (const [x, rz] of [[-1.86, 0], [1.86, 0]]) { const m = bx(0.12, 2.6, 4, mWall, x, 1.3, 0, S); m.receiveShadow = true; }
  const fw = bx(3.6, 2.6, 0.12, mWall, 0, 1.3, 2.06, S); fw.receiveShadow = true;
  for (const z of [-1.99, 1.99]) bx(3.6, 0.1, 0.03, mTrim, 0, 0.05, z, S); for (const x of [-1.79, 1.79]) bx(0.03, 0.1, 4, mTrim, x, 0.05, 0, S);
  // Tuer rechts (einen Spalt offen, dahinter dunkler Flur)
  const door = new THREE.Group(); door.position.set(1.79, 0, 1.05); S.add(door); A.door = door; bx(0.04, 2.05, 0.82, cel(0xcfc6b4), 0, 1.025, -0.41, door);
  const knob = mesh(new THREE.SphereGeometry(0.03, 10, 8), cel(0xb59a5a), -0.04, 1.0, -0.74, door); door.rotation.y = 0.35;
  bx(0.02, 2.05, 0.82, basic(0x020203), 1.86, 1.025, 0.64, S);
  // Bett links an der Wand (Matratze oben bei y 0.53)
  bx(1.25, 0.3, 2.05, mWood, -1.15, 0.15, -0.96, S); rbx(1.2, 0.2, 2.0, 0.05, mSheet, -1.15, 0.42, -0.96, S);
  const duv = rbx(1.26, 0.13, 1.35, 0.06, mDuv, -1.15, 0.5, -0.55, S); duv.rotation.z = 0.02;
  rbx(0.7, 0.14, 0.38, 0.07, cel(0xe8e2d6), -1.15, 0.6, -1.7, S); bx(1.3, 0.85, 0.08, mWood, -1.15, 0.43, -2.0, S);
  // Schreibtisch + Lampe am Fenster, Stuhl, Regal, Poster, Teppich
  bx(1.05, 0.05, 0.55, mWood, 1.2, 0.75, -1.68, S); for (const [x, z] of [[0.72, -1.45], [1.68, -1.45], [0.72, -1.92], [1.68, -1.92]]) bx(0.05, 0.75, 0.05, mWood, x, 0.375, z, S);
  const lamp = new THREE.Group(); lamp.position.set(1.52, 0.775, -1.8); S.add(lamp); cyl(0.07, 0.08, 0.02, mDark, 0, 0.01, 0, lamp); cyl(0.01, 0.01, 0.32, mDark, 0, 0.17, 0, lamp);
  const shade = mesh(new THREE.ConeGeometry(0.11, 0.16, 18, 1, true), cel(0xe6b864, { side: THREE.DoubleSide }), 0, 0.36, 0, lamp); A.shade = shade;
  A.bulb = mesh(new THREE.SphereGeometry(0.03, 10, 8), basic(0xfff2c8), 0, 0.31, 0, lamp);
  rbx(0.34, 0.02, 0.24, 0.01, mDark, 1.05, 0.785, -1.7, S); const scr = rbx(0.34, 0.22, 0.015, 0.01, mDark, 1.05, 0.9, -1.83, S); scr.rotation.x = -0.25;
  bx(0.42, 0.04, 0.42, cel(0x30343c), 1.15, 0.47, -1.05, S); bx(0.42, 0.5, 0.04, cel(0x30343c), 1.15, 0.72, -0.85, S); cyl(0.025, 0.025, 0.45, mDark, 1.15, 0.225, -1.05, S, 8);
  bx(0.3, 1.5, 0.8, mWood, 1.65, 0.75, 0.0, S); for (const y of [0.35, 0.75, 1.15]) for (let i = 0; i < 6; i++) bx(0.2, 0.22 + hsh(i + y) * 0.06, 0.05, cel([0x8a3a32, 0x3a5a7a, 0xc8a04a, 0x4a6a4a][i % 4]), 1.6, y + 0.13, -0.3 + i * 0.1, S);
  const post = mesh(new THREE.PlaneGeometry(0.55, 0.78), new THREE.MeshToonMaterial({ map: posterTex(), gradientMap: CEL }), -1.0, 1.55, -1.995, S);
  const rug = mesh(new THREE.CircleGeometry(0.75, 32), mRug, 0.2, 0.005, -0.3, S); rug.rotation.x = -Math.PI / 2; rug.scale.y = 0.7; rug.receiveShadow = true;
  // draussen: Mond, Stadt, Baum vor dem Fenster
  const sky = mesh(new THREE.PlaneGeometry(14, 8), basic(0x0e1a33), 0.8, 2.5, -8, S);
  const moon = mesh(new THREE.CircleGeometry(0.42, 28), basic(0xf4f0dc), 1.9, 3.3, -7.9, S); const mg = glow(3.2, [160, 190, 255]); mg.position.set(1.9, 3.3, -7.8); S.add(mg);
  for (let i = 0; i < 16; i++) { const w = 0.5 + hsh(i) * 0.9, h = 0.8 + hsh(i + 4) * 2.2, x = -5 + i * 0.7; const b = bx(w, h, 0.3, basic(0x0a0f1c), x, h / 2 - 0.4, -6.5 - hsh(i + 2) * 0.6, S);
    for (let k = 0; k < 6; k++) if (hsh(i * 7 + k) > 0.45) mesh(new THREE.PlaneGeometry(0.08, 0.1), basic(hsh(i + k) > 0.5 ? 0xe0b060 : 0x5a7ab0), x - w / 2 + 0.1 + hsh(k + i * 3) * (w - 0.2), 0.2 + hsh(k * 5 + i) * (h - 0.8), b.position.z + 0.16, S); }
  const tree = new THREE.Group(); tree.position.set(-0.4, 0, -4.2); S.add(tree); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.5 + hsh(i) * 0.3, 10, 8), basic(0x080c10), (hsh(i + 1) - 0.5) * 1.4, 2.2 + hsh(i + 3) * 1.2, (hsh(i + 5) - 0.5) * 0.5, tree);
  // Licht: warme Schreibtischlampe (Spot mit Schatten + weiche Fuellung), kaltes Mondlicht durchs Fenster, Handy-Licht
  A.hemi = new THREE.HemisphereLight(0x4a5f8c, 0x1a1410, 0.55); S.add(A.hemi);
  A.moon = new THREE.DirectionalLight(0x7a96ff, 1.1); A.moon.position.set(2.2, 4.2, -6); A.moon.target.position.set(-0.6, 0, 0.2); S.add(A.moon, A.moon.target);
  A.moon.castShadow = true; A.moon.shadow.mapSize.set(1024, 1024); Object.assign(A.moon.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 }); A.moon.shadow.bias = -0.0015;
  A.lampL = new THREE.SpotLight(0xffb066, 9, 7, 1.25, 0.8, 1.6); A.lampL.position.set(1.52, 1.07, -1.8); A.lampL.target.position.set(0.3, 0.3, -0.6); S.add(A.lampL, A.lampL.target);
  A.lampL.castShadow = true; A.lampL.shadow.mapSize.set(1024, 1024); A.lampL.shadow.bias = -0.002; A.lampL.shadow.camera.near = 0.1;
  A.lampF = new THREE.PointLight(0xffa860, 1.6, 6, 1.6); A.lampF.position.set(1.4, 1.5, -1.5); S.add(A.lampF);
  A.lampG = glow(0.9, [255, 190, 110]); A.lampG.position.set(1.52, 1.08, -1.8); S.add(A.lampG);
  A.phL = new THREE.PointLight(0xc8dcff, 0, 1.6, 2); S.add(A.phL);
  A.rim = new THREE.DirectionalLight(0x8fb0ff, 0.9); A.rim.position.set(-2, 3, -3); A.rim.target.position.set(-0.7, 1, -0.9); S.add(A.rim, A.rim.target);
  A.J = jonas(); S.add(A.J);
  A.phone = phoneMesh(); S.add(A.phone);
  // POV-Haende
  A.cam = new THREE.PerspectiveCamera(50, CW / CH, 0.02, 60); S.add(A.cam); A.hands = povHands(); A.cam.add(A.hands.R); A.cam.add(A.hands.L);
}
function posterTex() { return tex(cvs(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2c4a'); gr.addColorStop(1, '#6a2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f2c46a'; g.beginPath(); g.arc(w / 2, h * 0.42, 60, 0, 7); g.fill(); g.fillStyle = '#10131c'; for (let i = 0; i < 9; i++) g.fillRect(i * 30, h * 0.55 - hsh(i) * 60, 26, 200);
  g.fillStyle = '#fff'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.fillText('NIGHT DRIVE', w / 2, h - 34); })); }

// ------------------------------------------------------------------ Handy (3D) mit Bildschirm-Shader: Kamerabild + UI-Ebene
const UIC = cvs(512, 1082, () => {}); const UIT = tex(UIC);
function screenMat() { return new THREE.ShaderMaterial({ uniforms: { tUI: { value: UIT }, tCam: { value: null }, camOn: { value: 0 }, bright: { value: 1 }, gl: { value: 0 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tUI, tCam; uniform float camOn, bright, gl, time; varying vec2 vUv;
    float h(float n){ return fract(sin(n * 91.7) * 43758.5); }
    void main(){ vec4 ui = texture2D(tUI, vUv); vec3 c = vec3(0.);
      if (camOn > 0.5 && vUv.y > 0.3 && vUv.y < 0.83) { vec2 u = vec2(vUv.x, (vUv.y - 0.3) / 0.53); u = vec2(u.x, 0.5 + (u.y - 0.5) * 0.63);
        float row = floor(u.y * 60.); u.x += gl * (h(row + floor(time * 20.)) - 0.5) * 0.12; c = texture2D(tCam, u).rgb; }
      c = mix(c, ui.rgb, ui.a); gl_FragColor = vec4(c * bright, 1.); }` }); }
let SCR = null;
function phoneMesh() { const G = new THREE.Group(); const body = rbx(0.078, 0.162, 0.009, 0.009, cel(0x1a1b20), 0, 0, 0, G);
  SCR = SCR || screenMat(); const scr = mesh(new THREE.PlaneGeometry(0.072, 0.154), SCR, 0, 0, 0.0047, G); G.userData.screen = scr; G.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); return G; }
// POV-Haende (rechte haelt Handy, linke Daumen/Zeigefinger)
function povHands() { const skin = cel(0xd49a72), sleeve = cel(0x2e4d63), cuffM = cel(0xece9e2);
  const mk = (sd) => { const R = new THREE.Group(); const fore = new THREE.Group(); R.add(fore);
    const slv = RG.part(new THREE.CapsuleGeometry(0.048, 0.42, 6, 14), sleeve, 0.004); slv.rotation.x = Math.PI / 2; slv.position.z = 0.27; fore.add(slv);
    for (const z of [0.07, 0.1]) { const r = mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 20), cuffM, 0, 0, z, fore); }
    const hand = new THREE.Group(); fore.add(hand);
    const palm = RG.part(new RoundedBoxGeometry(0.085, 0.032, 0.095, 3, 0.015), skin, 0.003); palm.position.z = -0.05; hand.add(palm);
    const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * 0.021, 0, -0.095); hand.add(f);
      const f1 = RG.part(new THREE.CapsuleGeometry(0.0098, 0.03, 4, 8), skin, 0.002); f1.rotation.x = Math.PI / 2; f1.position.z = -0.02; f.add(f1);
      const f2g = new THREE.Group(); f2g.position.z = -0.042; f.add(f2g); const f2 = RG.part(new THREE.CapsuleGeometry(0.0092, 0.024, 4, 8), skin, 0.002); f2.rotation.x = Math.PI / 2; f2.position.z = -0.016; f2g.add(f2); fingers.push([f, f2g]); }
    const th = new THREE.Group(); th.position.set(-sd * 0.046, 0.0, -0.035); hand.add(th); const t1 = RG.part(new THREE.CapsuleGeometry(0.0115, 0.042, 4, 8), skin, 0.002); t1.rotation.x = Math.PI / 2; t1.position.z = -0.026; th.add(t1);
    R.userData = { fore, hand, fingers, thumb: th }; celify(R, 0.003); R.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); return R; };
  const R = mk(1), Lh = mk(-1); const ph = phoneMesh(); R.userData.hand.add(ph); ph.position.set(0.0, 0.03, -0.085); ph.rotation.set(-Math.PI / 2, 0, 0); R.userData.phone = ph;
  return { R, L: Lh }; }
function pose(Ar, pos, rot, curl = 0.6, thumb = 0.4) { Ar.visible = true; Ar.position.copy(pos); Ar.rotation.set(rot.x, rot.y, rot.z);
  for (const [f, f2] of Ar.userData.fingers) { f.rotation.x = curl; f2.rotation.x = curl * 1.1; } Ar.userData.thumb.rotation.set(0, 0, thumb); }

// ------------------------------------------------------------------ Vor der Haustuer (Klingelkamera-Szene)
function porch(P) { const S = P.S = new THREE.Scene(); S.background = new THREE.Color(0x070a10); S.fog = new THREE.FogExp2(0x0b0f18, 0.075);
  const mWall = cel(0x8a8276), mDoor = cel(0x5a3424), mStone = cel(0x77736c), mGrass = cel(0x2a3524), mDark = cel(0x15171b);
  const g = mesh(new THREE.PlaneGeometry(40, 40), mGrass, 0, -0.32, 15, S); g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  bx(2.6, 0.32, 1.4, mStone, 0, -0.16, 0.7, S).receiveShadow = true;   // Podest vor der Tuer
  for (let i = 0; i < 9; i++) { const p = bx(0.9, 0.04, 0.55, mStone, (hsh(i) - 0.5) * 0.08, -0.3, 1.75 + i * 0.65, S); p.receiveShadow = true; }
  const wall = bx(8, 4, 0.2, mWall, 0, 1.68, -0.1, S); wall.receiveShadow = true;
  for (let y = -0.1; y < 3.6; y += 0.22) bx(8, 0.02, 0.02, cel(0x6e675d), 0, y, 0.01, S);
  bx(1.06, 2.18, 0.08, mDoor, 0, 1.09, 0.0, S).receiveShadow = true; bx(1.24, 2.3, 0.06, cel(0xd8d2c4), 0, 1.15, -0.02, S);
  bx(0.24, 0.6, 0.02, basic(0x2a2418), 0, 1.5, 0.05, S); mesh(new THREE.SphereGeometry(0.03, 8, 6), cel(0xc8a860), 0.38, 1.05, 0.07, S);
  rbx(0.7, 0.02, 0.45, 0.01, cel(0x4a3a2a), 0, 0.01, 0.4, S);   // Fussmatte
  for (const sd of [-1, 1]) { const w = bx(0.8, 1.0, 0.06, basic(0x1d2530), sd * 1.8, 1.6, 0.0, S); bx(0.86, 1.06, 0.04, cel(0xd8d2c4), sd * 1.8, 1.6, -0.02, S); }
  const lampB = cyl(0.07, 0.09, 0.22, cel(0x222222), 0.75, 2.05, 0.08, S, 10); A_glow(S, 0.75, 1.98, 0.14);
  for (let i = 0; i < 10; i++) { const sd = i % 2 ? -1 : 1; const b = mesh(new THREE.SphereGeometry(0.4 + hsh(i) * 0.2, 10, 8), cel(0x1f2a1c), sd * (1.3 + hsh(i + 2) * 0.7), -0.05, 1.2 + Math.floor(i / 2) * 1.4, S); b.scale.y = 0.75; b.castShadow = true; b.receiveShadow = true; }
  // Zaun, Strasse, Laterne, Haeuser gegenueber
  for (let x = -6; x <= 6; x += 0.18) if (Math.abs(x) > 0.6) bx(0.06, 0.9, 0.04, cel(0x6c665c), x, 0.13, 7.8, S);
  bx(12, 0.05, 0.08, cel(0x6c665c), 0, 0.45, 7.8, S); const st = mesh(new THREE.PlaneGeometry(40, 6), cel(0x24262b), 0, -0.31, 11.5, S); st.rotation.x = -Math.PI / 2;
  cyl(0.05, 0.06, 4.2, mDark, 3.2, 1.8, 9.5, S, 8); const sl = glow(2.2, [255, 200, 130]); sl.position.set(3.0, 3.85, 9.5); S.add(sl);
  P.street = new THREE.PointLight(0xffc27a, 5, 14, 1.4); P.street.position.set(3.0, 3.8, 9.5); S.add(P.street);
  for (let i = 0; i < 5; i++) { const w = 3 + hsh(i) * 2, h = 3 + hsh(i + 1) * 2; const hs = bx(w, h, 3, cel(0x15181f), -8 + i * 4.2, h / 2 - 0.3, 17, S);
    if (hsh(i + 7) > 0.4) mesh(new THREE.PlaneGeometry(0.6, 0.7), basic(0x6a5030), hs.position.x - 0.6, 1.6, 15.49, S).rotation.y = Math.PI; }
  P.hemi = new THREE.HemisphereLight(0x3a4c70, 0x0c0a08, 0.5); S.add(P.hemi);
  P.lamp = new THREE.SpotLight(0xffb469, 6, 9, 1.0, 0.7, 1.5); P.lamp.position.set(0.75, 1.95, 0.2); P.lamp.target.position.set(0.2, 0, 2.2); S.add(P.lamp, P.lamp.target);
  P.lamp.castShadow = true; P.lamp.shadow.mapSize.set(1024, 1024); P.lamp.shadow.bias = -0.002;
  P.W = woman(); S.add(P.W);
  P.cam = new THREE.PerspectiveCamera(70, 540 / 960, 0.05, 60); P.cam.position.set(0.66, 1.32, 0.12); P.cam.lookAt(0.3, 0.75, 4); S.add(P.cam); }
function A_glow(S, x, y, z) { const s = glow(0.9, [255, 200, 120]); s.position.set(x, y, z); S.add(s); }

// ------------------------------------------------------------------ Rendering: Tiefenunschaerfe + filmische Tonwerte (Hauptbild), Kamera-Look (Klingel)
const PP = {};
function initPP(R) { if (PP.q) return; const w = R.domElement.width, h = R.domElement.height;
  const mk = (w, h, d) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); if (d) { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
  PP.rt = mk(w, h, true); PP.crt = mk(540, 960, false); PP.cout = new THREE.WebGLRenderTarget(540, 960);
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  PP.dof = new THREE.ShaderMaterial({ uniforms: { tC: { value: PP.rt.texture }, tD: { value: PP.rt.depthTexture }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, near: { value: 0.02 }, far: { value: 60 },
      focus: { value: 1 }, ap: { value: 0.06 }, maxR: { value: 18 }, expo: { value: 1 }, sat: { value: 0.92 }, cool: { value: 0.0 } }, vertexShader: vs,
    fragmentShader: `uniform sampler2D tC, tD; uniform vec2 px; uniform float near, far, focus, ap, maxR, expo, sat, cool; varying vec2 vUv;
      float lin(vec2 uv){ float d = texture2D(tD, uv).x; return near * far / (far - d * (far - near)); }
      float coc(float z){ return clamp(abs(1. - focus / z) * ap, 0., 1.); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){ float zc = lin(vUv); float c0 = coc(zc); vec3 acc = texture2D(tC, vUv).rgb; float ws = 1.;
        for (int i = 1; i < 40; i++) { float fi = float(i); float r = sqrt(fi / 40.) * maxR; float a = fi * 2.39996;
          vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px * c0 * 1.0; float z = lin(uv); float cs = coc(z);
          float w = (z < zc ? cs : c0); w = smoothstep(0., 1., w * maxR / max(r, 1.)); acc += texture2D(tC, uv).rgb * w; ws += w; }
        vec3 col = acc / ws; col = aces(col * expo); col = pow(col, vec3(1. / 2.2));
        float l = dot(col, vec3(.299, .587, .114)); col = mix(vec3(l), col, sat);
        col += vec3(-0.01, 0.0, 0.025) * (1. - l) * (1. + cool); col.b += cool * 0.02;
        gl_FragColor = vec4(col, 1.); }` });
  PP.camm = new THREE.ShaderMaterial({ uniforms: { tC: { value: PP.crt.texture }, time: { value: 0 }, gl: { value: 0 }, K: { value: 0.55 } }, vertexShader: vs,
    fragmentShader: `uniform sampler2D tC; uniform float time, gl, K; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 13.) * 43758.5); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){ vec2 d = (vUv - .5) * 2.; d.x *= .5625; float r2 = dot(d, d); vec2 s = d * (1. + K * r2) / (1. + K * 1.3); s.x /= .5625; vec2 uv = s * .5 + .5;
        float row = floor(uv.y * 90.); uv.x += gl * (fract(sin(row * 7.1 + floor(time * 24.)) * 951.3) - .5) * .18 * step(.55, fract(sin(row * 3.7 + floor(time * 30.)) * 77.1));
        vec3 c = texture2D(tC, uv).rgb; c.r = mix(c.r, texture2D(tC, uv + vec2(gl * .02, 0.)).r, gl);
        c = aces(c * 1.15); c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, .35) * vec3(.92, 1.0, .96);
        c += (h(vUv * 500.) - .5) * .09; c *= .9 + .1 * sin(vUv.y * 900.); c *= smoothstep(1.25, .45, length((vUv - .5) * vec2(1., 1.6)));
        gl_FragColor = vec4(c, 1.); }` });
  PP.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PP.dof); PP.scene = new THREE.Scene(); PP.scene.add(PP.q); PP.ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
// Klingelkamera rendern -> PP.cout (fuer das Handy) oder direkt auf den Bildschirm
function renderCam(R, P, t, gl, toScreen) { const ac = R.autoClear; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  R.setRenderTarget(PP.crt); R.setClearColor(0, 1); R.clear(); R.render(P.S, P.cam);
  PP.q.material = PP.camm; PP.camm.uniforms.time.value = t; PP.camm.uniforms.gl.value = gl;
  R.setRenderTarget(toScreen ? null : PP.cout); R.render(PP.scene, PP.ocam); PP.q.material = PP.dof; R.autoClear = ac; }
function renderMain(W, o = {}) { return (R, cam) => { initPP(R); const A = W.A, P = W.P; R.shadowMap.autoUpdate = false;
    if (o.feed) { renderCam(R, P, o.t, o.gl || 0, false); SCR.uniforms.tCam.value = PP.cout.texture; }
    if (o.full) { renderCam(R, P, o.t, o.gl || 0, true); return; }
    R.shadowMap.needsUpdate = true; A.S.updateMatrixWorld(); cam.updateMatrixWorld();
    R.setRenderTarget(PP.rt); R.setClearColor(0, 1); R.clear(); R.render(A.S, cam);
    const U = PP.dof.uniforms; U.focus.value = o.focus || 1; U.ap.value = o.ap ?? 0.05; U.expo.value = o.expo ?? 1; U.cool.value = o.cool ?? 0;
    R.setRenderTarget(null); R.render(PP.scene, PP.ocam); }; }

// ------------------------------------------------------------------ Handy-Oberflaechen (512 x 1082, Kamerabereich y 184..757)
let UIK = '';
function ui(key, draw) { if (UIK === key) return; UIK = key; const g = UIC.getContext('2d'); g.clearRect(0, 0, 512, 1082); draw(g, 512, 1082); UIT.needsUpdate = true; }
const FONT = (w, s) => `${w} ${s}px Montserrat`;
function lockUI(k, t) { ui('lock' + Math.round(k * 20), (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1b2140'); gr.addColorStop(0.55, '#2b1d3a'); gr.addColorStop(1, '#0d0f1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * hsh(i), h * hsh(i + 3), 90 + hsh(i + 7) * 120, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = FONT(600, 26); g.fillText('Dienstag, 12. November', w / 2, 150); g.font = FONT(700, 128); g.fillText('3:14', w / 2, 285);
  g.font = FONT(600, 20); g.textAlign = 'left'; g.fillText('3:14', 28, 40); g.textAlign = 'right'; g.fillText('▮▮▮  82%', w - 26, 40);
  if (k > 0) { const y = L(-160, 360, ease(clamp(k))); g.save(); g.globalAlpha = clamp(k * 3); g.fillStyle = 'rgba(240,240,245,.93)'; g.beginPath(); g.roundRect(22, y, w - 44, 128, 26); g.fill();
    g.fillStyle = '#1f6fe0'; g.beginPath(); g.roundRect(42, y + 22, 52, 52, 13); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(68, y + 44, 12, Math.PI, 0); g.lineTo(80, y + 58); g.lineTo(56, y + 58); g.closePath(); g.fill(); g.beginPath(); g.arc(68, y + 61, 4, 0, 7); g.fill();
    g.fillStyle = '#555a66'; g.textAlign = 'left'; g.font = FONT(700, 19); g.fillText('KLINGEL', 110, y + 38); g.textAlign = 'right'; g.font = FONT(500, 18); g.fillText('jetzt', w - 44, y + 38);
    g.textAlign = 'left'; g.fillStyle = '#111'; g.font = FONT(800, 24); g.fillText('Jemand ist an', 110, y + 72); g.fillText('deiner Haustür.', 110, y + 102); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.roundRect(w / 2 - 70, h - 26, 140, 8, 4); g.fill(); }); }
function camUI(state, t) { const sec = Math.floor(t) % 60; ui('cam' + state + sec, (g, w, h) => {
  g.fillStyle = '#0c0d11'; g.fillRect(0, 0, w, h); g.clearRect(0, 184, w, 573);
  g.fillStyle = '#fff'; g.font = FONT(600, 20); g.textAlign = 'left'; g.fillText('3:14', 28, 40); g.textAlign = 'right'; g.fillText('▮▮▮  82%', w - 26, 40);
  g.textAlign = 'left'; g.font = FONT(800, 34); g.fillText('‹  Haustür', 24, 130); g.fillStyle = '#8a8f9c'; g.font = FONT(600, 20); g.textAlign = 'right'; g.fillText('Klingel', w - 26, 128);
  if (state === 'connect') { g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(0, 184, w, 573); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = FONT(700, 24); g.fillText('Verbinde …', w / 2, 480); }
  else { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(18, 200, 106, 38, 10); g.fill(); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(40, 219, 8, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = FONT(800, 20); g.fillText('LIVE', 56, 227); g.font = FONT(600, 18); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(`12.11.  03:14:${String(27 + sec % 30).padStart(2, '0')}`, 20, 740); }
  // Steuerung unten
  const bt = (x, y, r, fill, label, icon) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#cfd3dc'; g.font = FONT(600, 19); g.textAlign = 'center'; g.fillText(label, x, y + r + 30); icon(x, y); };
  bt(110, 905, 44, '#23262e', 'Licht', (x, y) => { g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(x, y - 6, 14, 0, 7); g.fill(); g.fillRect(x - 7, y + 8, 14, 9); });
  bt(w / 2, 895, 62, state === 'talk' ? '#2f7af0' : '#f2f2f4', 'Sprechen', (x, y) => { g.fillStyle = state === 'talk' ? '#fff' : '#111'; g.beginPath(); g.roundRect(x - 11, y - 26, 22, 36, 11); g.fill(); g.fillRect(x - 2, y + 14, 4, 12); g.lineWidth = 4; g.strokeStyle = g.fillStyle; g.beginPath(); g.arc(x, y - 4, 19, 0.15, Math.PI - 0.15); g.stroke(); });
  bt(w - 110, 905, 44, '#23262e', 'Alarm', (x, y) => { g.fillStyle = '#ff5a4a'; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 17, y + 14); g.lineTo(x - 17, y + 14); g.closePath(); g.fill(); });
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.roundRect(w / 2 - 70, h - 26, 140, 8, 4); g.fill(); }); }

// ------------------------------------------------------------------ Posen
const JPOS = V(-0.74, 0, -0.95);
function jonasSit(A, t, o = {}) { const M = A.J, J = M.userData.J; sit(M, JPOS, Math.PI / 2); J.chest.rotation.x = 0.12 + Math.sin(t * 1.5) * 0.012;
  J.shR.rotation.set(-0.95, -0.42, 0.12); J.elR.rotation.set(-1.25, 0, 0); J.shL.rotation.set(-0.9, 0.42, -0.12); J.elL.rotation.set(-1.25, 0, 0);
  if (o.raise) { const k = o.raise; J.shR.rotation.x -= k * 0.45; J.elR.rotation.x -= k * 0.35; J.shL.rotation.x += k * 0.25; J.elL.rotation.x += k * 0.4; }
  J.neck.rotation.set(0.32 - (o.up || 0) * 0.5, (o.turn || 0) * 0.5, 0); J.head.rotation.set(0.22 - (o.up || 0) * 0.35 + Math.sin(t * 0.7) * 0.01, (o.turn || 0) * 0.45, Math.sin(t * 0.5) * 0.015);
  M.updateMatrixWorld(true); const hl = J.handL.getWorldPosition(V(0, 0, 0)), hr = J.handR.getWorldPosition(V(0, 0, 0)), hd = J.head.getWorldPosition(V(0, 0, 0));
  const ph = A.phone, mid = o.raise ? hr.clone().add(V(0, 0.07, 0)) : hl.clone().add(hr).multiplyScalar(0.5).add(V(0.0, 0.06, 0)); ph.position.copy(mid); ph.lookAt(hd); ph.rotateZ(o.raise ? 0.4 : 0); ph.visible = true;
  A.phL.position.copy(mid.clone().lerp(hd, 0.3)); A.phL.intensity = (o.light ?? 1.4) * 0.7; }
function jonasLie(A, t, o = {}) { const M = A.J, J = M.userData.J; sit(M, V(-1.15, -0.03, -1.42), 0); J.kneeL.rotation.x = 0.5; J.kneeR.rotation.x = 0.0; J.hipL.rotation.x = -1.95; J.hipR.rotation.x = -1.52;
  J.chest.rotation.x = -0.28 + Math.sin(t * 1.5) * 0.012; J.shR.rotation.set(-0.55, -0.42, 0.12); J.elR.rotation.set(-1.55, 0, 0); J.shL.rotation.set(-0.5, 0.42, -0.12); J.elL.rotation.set(-1.5, 0, 0);
  J.neck.rotation.set(0.38 - (o.lift || 0) * 0.3, 0, 0); J.head.rotation.set(0.28 - (o.lift || 0) * 0.2, 0.05, 0.04);
  M.updateMatrixWorld(true); const hl = J.handL.getWorldPosition(V(0, 0, 0)), hr = J.handR.getWorldPosition(V(0, 0, 0)), hd = J.head.getWorldPosition(V(0, 0, 0));
  const ph = A.phone; ph.position.copy(hl.add(hr).multiplyScalar(0.5).add(V(0, 0.06, 0))); ph.lookAt(hd); ph.visible = true;
  A.phL.position.copy(ph.position.clone().lerp(hd, 0.35)); A.phL.intensity = o.light ?? 0.6; }
function lights(A, o = {}) { const k = o.lamp ?? 1; A.lampL.intensity = 9 * k; A.lampF.intensity = 1.6 * k; A.lampG.visible = k > 0.05; A.bulb.material.color.setScalar(L(0.25, 1, k));
  A.moon.intensity = o.moon ?? 1.1; A.hemi.intensity = o.hemi ?? 0.55; A.hands.R.visible = A.hands.L.visible = false; A.J.visible = true; }
function headPos(A) { A.J.updateMatrixWorld(true); return A.J.userData.J.head.getWorldPosition(V(0, 0, 0)); }
function look(cam, pos, tgt, fov) { cam.position.copy(pos); cam.lookAt(tgt); if (fov && cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } }
// Handkamera: leichtes Atmen/Zittern
function hand(cam, t, a = 1) { cam.rotation.x += (Math.sin(t * 1.3) * 0.004 + nz(t * 0.8, 1) * 0.004) * a; cam.rotation.y += nz(t * 0.6, 2) * 0.006 * a; cam.rotation.z += Math.sin(t * 0.9) * 0.004 * a; }
function porchCam(P, fov) { P.cam.position.set(0.66, 1.32, 0.12); P.cam.lookAt(0.3, 0.8, 4); if (P.cam.fov !== fov) { P.cam.fov = fov; P.cam.updateProjectionMatrix(); } }
function womanPose(P, t, turn = 0) { const M = P.W, J = M.userData.J; RG.rest(M); M.visible = true; M.position.set(0.15, -0.3, 3.3); M.rotation.set(0, 0.05, 0);
  J.shL.rotation.set(0.02, 0, -0.04); J.shR.rotation.set(0.02, 0, 0.04); J.elL.rotation.x = J.elR.rotation.x = -0.05; J.chest.rotation.x = 0.04;
  J.neck.rotation.set(0.25, turn * 1.2, 0); J.head.rotation.set(0.15, turn * 1.1, -0.18 * turn + Math.sin(t * 0.4) * 0.02);
  face(M, { lid: 0, pup: 1, mood: 'calm', brows: false }); }
// POV: Handy in der rechten Hand vor dem Gesicht
function povPhone(A, t, k = 1, o = {}) { const Ar = A.hands.R; Ar.visible = true; const b = Math.sin(t * 1.7) * 0.003;
  pose(Ar, V(L(0.15, 0.02, k), L(-0.4, -0.125, k) + b, L(-0.28, -0.215 + (o.close || 0) * 0.03, k)), V(L(0.3, 1.32, k), 0.02, L(0.25, 0.04, k)), 0.0, 0.2); }

function phoneDist(A) { A.cam.updateMatrixWorld(true); const ph = A.hands.R.userData.phone; ph.updateMatrixWorld(true); return ph.getWorldPosition(V(0, 0, 0)).distanceTo(A.cam.getWorldPosition(V(0, 0, 0))); }
// ------------------------------------------------------------------ 2D: Titel, Ueberblendtext, Vollbild-Kamera-Rahmen, Untertitel
function txt(g, s, x, y, size, col, o = {}) { g.save(); g.font = FONT(o.w || 900, size); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.lineWidth = o.lw ?? size * 0.16; g.strokeStyle = '#000'; g.strokeText(s, x, y); g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function title(g, k, TL) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); txt(g, TL.title[0], CW / 2, 230, 96, '#ffffff'); txt(g, TL.title[1], CW / 2, 340, 96, '#ffd21f'); g.restore(); }
function feedFrame(g, t, gl) { g.save(); const m = 26, r = 46;
  g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, CW, CH); g.roundRect(m, m, CW - 2 * m, CH - 2 * m, r); g.fill('evenodd');
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.roundRect(m, m, CW - 2 * m, CH - 2 * m, r); g.stroke();
  g.fillStyle = '#ff3030'; g.beginPath(); g.arc(80, 110, 13, 0, 7); g.fill(); txt(g, 'LIVE  03:14', 104, 112, 40, '#fff', { align: 'left', w: 800, lw: 6 });
  txt(g, 'HAUSTÜR', CW - 70, 112, 40, '#fff', { align: 'right', w: 800, lw: 6 }); txt(g, `12.11.2024  03:14:${String(30 + Math.floor(t) % 30).padStart(2, '0')}`, 70, CH - 100, 34, 'rgba(255,255,255,.9)', { align: 'left', w: 700, lw: 5 }); g.restore(); }
let CH_ = null;
function chunks(TL) { if (CH_) return CH_; CH_ = [];
  for (const sh of TL.shots) for (const sg of sh.segs) { const ws = sg.words || []; let cur = [];
    const flush = () => { if (cur.length) CH_.push({ w: cur, s: cur[0].s, e: cur[cur.length - 1].e, v: sg.v, hl: sg.hl || [] }); cur = []; };
    for (const w of ws) { const len = cur.reduce((a, b) => a + b.w.length + 1, 0); if (cur.length >= 2 || (cur.length && len + w.w.length > 13)) flush(); cur.push(w); if (/[.?!…]$/.test(w.w)) flush(); }
    flush(); }
  for (let i = 0; i < CH_.length; i++) { const n = CH_[i + 1]; CH_[i].end = n && n.s - CH_[i].e < 0.5 ? n.s : CH_[i].e + 0.35; } return CH_; }
export function subtitles(g, t, TL) { const c = chunks(TL).find(c => t >= c.s - 0.03 && t < c.end); if (!c) return;
  const y = CH * 0.665, size = 74; g.save(); g.font = FONT(900, size); const parts = c.w.map(w => w.w.toUpperCase()); const sp = g.measureText(' ').width;
  const ws = parts.map(p => g.measureText(p).width); let x = CW / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1)) / 2;
  const pop = 1 + 0.08 * (1 - sm(0, 0.12, t - c.s));
  g.translate(CW / 2, y); g.scale(pop, pop); g.translate(-CW / 2, -y);
  parts.forEach((p, i) => { const key = c.hl.some(h => h.toLowerCase().replace(/[.,?!]/g, '') === c.w[i].w.toLowerCase().replace(/[.,?!]/g, ''));
    txt(g, p, x, y, size, key ? (c.v === 'mama' ? '#5fe0ff' : '#ffd21f') : '#ffffff', { align: 'left' }); x += ws[i] + sp; });
  g.restore(); }

// ------------------------------------------------------------------ Einstellungen
export function build() { const A = {}, P = {}; room(A); porch(P); window.__W = { A, P }; return { A, P }; }
export const SHOTS = {
  // Kalt-Einstieg: im Dunkeln auf der Bettkante, nur das Handy leuchtet ins Gesicht
  cold: (W, p, t, sh) => { const A = W.A, P = W.P; lights(A, { lamp: 0, moon: 1.0, hemi: 0.35 }); jonasSit(A, t, { light: 0.9 });
    const tk = talk(sh, t, 0); face(A.J, { lid: Math.max(0.25, blink(t, 2)), lookX: 0, lookY: -0.45, brow: 0.45, by: 0.04, open: tk.open * 0.7, shape: tk.shape, mood: 'calm', pup: 0.9 });
    womanPose(P, t); lockUI(1, t); SCR.uniforms.camOn.value = 0; SCR.uniforms.bright.value = 1;
    const hp = headPos(A); look(A.cam, V(L(0.42, 0.25, ease(p)), 1.28, L(-0.38, -0.52, ease(p))), hp.clone().add(V(0, -0.1, 0)), 42); hand(A.cam, t, 0.6);
    return { world: { cam: A.cam }, render: renderMain(W, { focus: A.cam.position.distanceTo(hp), ap: 0.6, expo: 1.0, cool: 0.6 }), vig: 0.6,
      post2d: g => title(g, sm(0, 0.04, p) * (1 - sm(0.86, 1, p)), window.TL) }; },
  // Frueher: Zimmer mit Lampe, liegt auf dem Bett und scrollt – dann summt das Handy
  early: (W, p, t, sh) => { const A = W.A; lights(A, { lamp: 1, moon: 0.8 }); const bz = t - sh.s > 1.9; jonasLie(A, t, { lift: bz ? sm(1.9, 2.4, t - sh.s) : 0, light: bz ? 1.4 : 0.7 });
    face(A.J, { lid: bz ? 0.05 : Math.max(0.35, blink(t, 2)), lookX: 0, lookY: 0.2, brow: bz ? 0.3 : 0, mood: 'calm' }); lockUI(bz ? sm(1.9, 2.2, t - sh.s) : 0, t); SCR.uniforms.camOn.value = 0; SCR.uniforms.bright.value = bz ? 1 : 0.6;
    const k = ease(p); look(A.cam, V(L(0.95, 0.75, k), L(1.55, 1.5, k), L(0.9, 0.7, k)), V(-0.95, 0.8, -1.35), 50); hand(A.cam, t, 0.5);
    const hp = headPos(A); return { world: { cam: A.cam }, render: renderMain(W, { focus: A.cam.position.distanceTo(hp), ap: 0.25 }), vig: 0.5,
      shake: 0, post2d: g => { const a = sm(0, 0.12, p) * (1 - sm(0.82, 0.95, p)); g.save(); g.globalAlpha = a; txt(g, 'FRÜHER IN DER NACHT', CW / 2, 250, 62, '#ffffff'); g.restore(); } }; },
  // POV: Sperrbildschirm, Benachrichtigung der Klingel
  notif: (W, p, t, sh) => { const A = W.A; lights(A, { lamp: 1, moon: 0.8 }); jonasSit(A, t); A.J.visible = false; A.phone.visible = false;
    const k = ease(sm(0, 0.25, p)); lockUI(sm(0.02, 0.14, p), t); SCR.uniforms.camOn.value = 0; SCR.uniforms.bright.value = 1;
    A.cam.position.set(-0.62, 1.2, -0.92); A.cam.rotation.set(-0.5 - (1 - k) * 0.15, -Math.PI / 2 + 0.05, 0, 'YXZ'); if (A.cam.fov !== 50) { A.cam.fov = 50; A.cam.updateProjectionMatrix(); } hand(A.cam, t, 0.8);
    povPhone(A, t, 1, { close: sm(0.3, 1, p) }); A.hands.L.visible = false;
    return { world: { cam: A.cam }, render: renderMain(W, { focus: phoneDist(A), ap: 0.9 }), vig: 0.45 }; },
  // POV: Tippen -> Livebild der Klingel: eine Frau steht mit dem Ruecken zur Tuer
  feed: (W, p, t, sh) => { const A = W.A, P = W.P; lights(A, { lamp: 1, moon: 0.8 }); jonasSit(A, t); A.J.visible = false; A.phone.visible = false; womanPose(P, t); porchCam(P, 88);
    const tt = t - sh.s; const on = tt > 0.4; if (on) camUI(tt < 0.75 ? 'connect' : 'live', t); else lockUI(1, t); SCR.uniforms.camOn.value = on && tt >= 0.75 ? 1 : 0;
    A.cam.position.set(-0.62, 1.2, -0.92); A.cam.rotation.set(-0.5, -Math.PI / 2 + 0.05, 0, 'YXZ'); hand(A.cam, t, 0.7);
    const push = ease(sm(0.3, 1, p)); povPhone(A, t, 1, { close: 0.6 + push * 0.5 });
    const Lh = A.hands.L, tap = sm(0.0, 0.1, p) * (1 - sm(0.14, 0.24, p)); pose(Lh, V(L(0.2, 0.05, tap), L(-0.4, -0.2, tap), L(-0.2, -0.27, tap)), V(1.0, 0.3, 0.6), 0.9, -0.3); Lh.visible = tap > 0.02;
    Lh.userData.fingers[0][0].rotation.x = 0.1; Lh.userData.fingers[0][1].rotation.x = 0.05;
    return { world: { cam: A.cam }, render: renderMain(W, { focus: phoneDist(A), ap: 0.9, feed: true, t }), vig: 0.45 }; },
  // Nahaufnahme: er spricht durchs Handy
  hello: (W, p, t, sh) => { const A = W.A, P = W.P; lights(A, { lamp: 1, moon: 0.8 }); womanPose(P, t); porchCam(P, 88); camUI(talk(sh, t, 0).on ? 'talk' : 'live', t); SCR.uniforms.camOn.value = 1;
    jonasSit(A, t, { raise: ease(sm(0, 0.15, p)), light: 0.9, up: 0.15 }); const tk = talk(sh, t, 0);
    face(A.J, { lid: Math.max(0.12, blink(t, 2)), lookX: -0.1, lookY: -0.35, brow: 0.4, by: 0.05, open: tk.open, shape: tk.shape, mood: 'calm', pup: 0.85 });
    const hp = headPos(A); look(A.cam, V(L(0.3, 0.2, p), 1.24, L(-0.5, -0.6, p)), hp.clone().add(V(0.0, -0.08, 0)), 40); hand(A.cam, t, 0.6);
    return { world: { cam: A.cam }, render: renderMain(W, { focus: A.cam.position.distanceTo(hp), ap: 0.6, feed: true, t }), vig: 0.55 }; },
  // Vollbild Klingelkamera: sie dreht langsam den Kopf viel zu weit ... Bildstoerung
  turn: (W, p, t, sh) => { const A = W.A, P = W.P; const tt = t - sh.s; const gl = sm(2.35, 2.5, tt) * (1 - sm(3.0, 3.4, tt)) + (tt > 2.4 && tt < 2.6 ? 0.5 : 0);
    womanPose(P, t, ease(sm(0.6, 2.3, tt)) * 1.25); P.W.visible = tt < 2.55; const k = ease(p); P.cam.position.set(0.66, 1.32, 0.12); P.cam.lookAt(0.3, 0.75 + k * 0.05, 4);
    P.cam.fov = L(70, 58, k); P.cam.updateProjectionMatrix();
    return { world: { cam: A.cam }, render: renderMain(W, { full: true, t, gl }), vig: 0.35, post2d: g => feedFrame(g, t, gl) }; },
  // leer. Dann: "Sie ist weg." – und unten klingelt es
  gone: (W, p, t, sh) => { const A = W.A, P = W.P; const tt = t - sh.s; P.W.visible = false; P.cam.fov = 58; P.cam.updateProjectionMatrix();
    if (tt < 0.9) return { world: { cam: A.cam }, render: renderMain(W, { full: true, t, gl: 0.15 * (1 - tt) }), vig: 0.35, post2d: g => feedFrame(g, t, 0) };
    lights(A, { lamp: 1, moon: 0.8 }); camUI('live', t); porchCam(P, 88); SCR.uniforms.camOn.value = 1; const d = sm(sh.s + 1.6, sh.s + 2.1, t) * 0 + sm(1.75, 2.15, tt);
    jonasSit(A, t, { raise: 0, light: 0.9, up: d * 0.9, turn: d * 0.9 }); const tk = talk(sh, t, 0);
    face(A.J, { lid: d > 0.3 ? 0 : Math.max(0.1, blink(t, 2)), lookX: d * 0.6, lookY: L(-0.4, 0.1, d), brow: L(0.35, 0.6, d), by: L(0.04, 0.1, d), open: tk.open, shape: tk.shape, mood: d > 0.5 ? 'scared' : 'calm', pup: L(0.85, 0.55, d) });
    const hp = headPos(A); look(A.cam, V(L(0.3, 0.2, d), 1.24, L(-0.55, -0.4, d)), hp.clone().add(V(0, -0.06, 0)), L(40, 34, d)); hand(A.cam, t, 0.6 + d);
    return { world: { cam: A.cam }, render: renderMain(W, { focus: A.cam.position.distanceTo(hp), ap: 0.6, feed: true, t }), vig: 0.6 }; },
  _billboard: () => {}, _shake: (cam, a, t) => { cam.rotation.z += Math.sin(t * 61) * a; cam.rotation.x += Math.sin(t * 47 + 1) * a; },
};
