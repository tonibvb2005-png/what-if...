// Testformat „Was machst du?“: Kinderzimmer im 4. Stock, Gesicht am Fenster, Entscheidung A/B mit Countdown, Mamas Zimmer + 2D-Abstimmung
import * as THREE from 'three';
import * as C from '../chars.js';
import { tex, lam, box, sprite, setTex, glow, gradTex, V, L, clamp, sm, lerpV, look, billboard, shake, rnd, ease } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function fov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const MX = 20;            // Mamas Zimmer
const FY = 12;            // Zimmer liegen im 4. Stock (Boden bei y = 12)

// Zimmer mit Fenster in der Rueckwand (z = -3), Fensterloch x -0.6..0.6, y 0.9..2.2 (relativ)
function room(S, ox, wallCol) { const G = new THREE.Group(); G.position.set(ox, FY, 0); S.add(G); const wm = lam(wallCol);
  G.add(box(6, 0.1, 6, lam(0x4a3a2e), 0, -0.05, 0), box(6, 0.1, 6, lam(0x2a2a30), 0, 2.65, 0));
  G.add(box(2.4, 2.6, 0.2, wm, -1.8, 1.3, -3), box(2.4, 2.6, 0.2, wm, 1.8, 1.3, -3), box(1.2, 0.9, 0.2, wm, 0, 0.45, -3), box(1.2, 0.4, 0.2, wm, 0, 2.4, -3));
  G.add(box(0.2, 2.6, 6, wm, -3, 1.3, 0), box(0.2, 2.6, 6, wm, 3, 1.3, 0), box(6, 2.6, 0.2, wm, 0, 1.3, 3));
  const fr = lam(0xe8e4dc); G.add(box(1.32, 0.08, 0.3, fr, 0, 0.9, -2.95), box(1.32, 0.08, 0.26, fr, 0, 2.2, -3), box(0.08, 1.3, 0.26, fr, -0.62, 1.55, -3), box(0.08, 1.3, 0.26, fr, 0.62, 1.55, -3));
  const sash = new THREE.Group(); sash.position.set(-0.58, 0, -3.0); G.add(sash);   // Fensterfluegel (dreht an der linken Kante)
  sash.add(box(0.06, 1.24, 0.06, fr, 0.03, 1.55, 0), box(0.06, 1.24, 0.06, fr, 1.13, 1.55, 0), box(1.16, 0.06, 0.06, fr, 0.58, 0.96, 0), box(1.16, 0.06, 0.06, fr, 0.58, 2.14, 0));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.16), new THREE.MeshBasicMaterial({ color: 0x8fa4c8, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(0.58, 1.55, 0); sash.add(glass);
  // Vorhang
  const cur = []; for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.7, 6, 1), new THREE.MeshLambertMaterial({ color: 0x5a6a8a, side: THREE.DoubleSide })); m.position.set(sx * 0.85, 1.45, -2.8); G.add(m); cur.push(m); }
  return { G, sash, cur }; }

function buildWorld() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#03040a'], [0.7, '#0c1428'], [1, '#1a2238']]); S.fog = new THREE.Fog(0x050812, 18, 90);
  const hemi = new THREE.HemisphereLight(0x6a78a8, 0x141018, 0.4); S.add(hemi);
  // Stadt unten + Hochhaus-Fassade (Fenster leuchten)
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam(0x15161c)); gnd.rotation.x = -Math.PI / 2; S.add(gnd);
  const winLit = basic(0xffc870), winDark = basic(0x0a0c12);
  for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 160, z = -30 - rnd() * 80, h = 8 + rnd() * 30, w = 6 + rnd() * 8; S.add(box(w, h, 6, lam(0x1c1e26), x, h / 2, z));
    for (let k = 0; k < 10; k++) if (rnd() < 0.35) S.add(box(0.8, 0.8, 0.1, winLit, x + (rnd() - 0.5) * (w - 1), 1 + rnd() * (h - 2), z + 3.06)); }
  const lamps = []; for (let x = -60; x <= 60; x += 12) { const l = glow(2.2, [255, 180, 90]); l.position.set(x, 4, -14); S.add(l); lamps.push(l); }
  // eigenes Haus: Fassade bei z = -3.1 (x -12..32), 6 Stockwerke
  const fac = lam(0x3a3a42); S.add(box(44, FY, 0.2, fac, 10, FY / 2, -3), box(44, 6, 0.2, fac, 10, FY + 2.7 + 3, -3));
  S.add(box(9, 2.7, 0.2, fac, -7.5, FY + 1.35, -3), box(11, 2.7, 0.2, fac, 9.5, FY + 1.35, -3), box(9, 2.7, 0.2, fac, 27.5, FY + 1.35, -3));
  for (let f = 0; f < 6; f++) for (let x = -10; x <= 30; x += 4) { if (f === 4 && (Math.abs(x - 0) < 3.5 || Math.abs(x - MX) < 3.5)) continue; S.add(box(1.2, 1.3, 0.1, rnd() < 0.2 ? winLit : winDark, x, f * 3 + 1.55, -3.13)); }
  // Zimmer
  const R1 = room(S, 0, 0x4a5a7a), R2 = room(S, MX, 0x6a5a5a);
  const bed = new THREE.Group(); bed.position.set(-1.6, FY, 0.4); S.add(bed); bed.add(box(1.2, 0.4, 2.2, lam(0x5a3a24), 0, 0.2, 0), box(1.1, 0.14, 2.1, lam(0xe0dcd0), 0, 0.47, 0), box(1.12, 0.12, 1.4, lam(0x3a6a9a), 0, 0.56, 0.35), box(0.7, 0.14, 0.4, lam(0xf0ece4), 0, 0.6, -0.8));
  const door = new THREE.Group(); door.position.set(2.9, FY, 1.2); S.add(door); door.add(box(0.05, 2.1, 1.0, lam(0x7a6a5a), 0, 1.05, -0.5)); door.rotation.y = -0.5;
  const doorGap = box(0.05, 2.1, 1.0, basic(0x020204), 3.08, FY + 1.05, 0.7); S.add(doorGap);
  const mbed = new THREE.Group(); mbed.position.set(MX + 0.2, FY, 0.6); S.add(mbed); mbed.add(box(2.0, 0.45, 2.3, lam(0x4a3020), 0, 0.22, 0), box(1.9, 0.14, 2.2, lam(0xe0dcd0), 0, 0.5, 0));
  const blanket = box(1.6, 0.12, 1.2, lam(0x8a5a6a), 0.5, 0.58, 0.8); blanket.rotation.set(0.1, 0.6, 0.08); mbed.add(blanket); mbed.add(box(0.6, 0.14, 0.38, lam(0xf0ece4), -0.5, 0.64, -0.85), box(0.6, 0.14, 0.38, lam(0xf0ece4), 0.5, 0.64, -0.85));
  // Licht: Mond von draussen durch das Fenster, schwaches Nachtlicht
  const moon = new THREE.SpotLight(0xa8bce8, 22, 14, 0.5, 0.6, 1.2); S.add(moon, moon.target);
  const night = new THREE.PointLight(0xffb070, 1.2, 4, 1.5); S.add(night);
  // Figuren
  const T = { faceBk: C.windowWoman('back'), face: C.windowWoman('smile'), faceO: C.windowWoman('open'), hand: C.glassHand(), boyB: C.boy('back'), boyS: C.boy('front', 'scared_sweat'), boyN: C.boy('front', 'neutral') };
  const mk = (tx, h, e = 0.38) => { const s = sprite(T[tx], h, e); s.userData.noBB = true; s.children[0].visible = false; S.add(s); return s; };
  const face = mk('face', 0.95, 0.3), hands = [mk('hand', 0.4, 0.3), mk('hand', 0.4, 0.3)], boy = mk('boyB', 1.3);
  const hairBody = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3.2), basic(0x07060a)); S.add(hairBody); // Koerper haengt unter dem Fenster an der Fassade
  return { S, hemi, R1, R2, moon, night, face, hands, boy, hairBody, door, T, lamps, cam: new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 400) };
}
export function build() { return { D: buildWorld() }; }

function base(A, t, o = {}) { A.boy.visible = false; A.face.visible = A.hairBody.visible = false; A.hands.forEach(h => h.visible = false);
  for (const R of [A.R1, A.R2]) { R.sash.rotation.y = 0; R.cur.forEach((c, i) => { c.rotation.y = 0; c.position.z = -2.8; }); }
  const ox = o.room === 2 ? MX : 0; A.moon.position.set(ox + 0.3, FY + 2.6, -6); A.moon.target.position.set(ox - 0.2, FY + 0.6, 0.5); A.moon.intensity = o.moon ?? 22;
  A.night.position.set(o.room === 2 ? MX + 1.5 : 2.2, FY + 0.6, 1.8); A.night.intensity = 3; A.night.distance = 7; A.hemi.intensity = 0.4; }
// Frau aussen am Fenster: Gesicht dicht an der Scheibe, Haende flach am Glas, Koerper haengt nach unten
function woman(A, ox, t, o = {}) { const k = o.knock ?? 0, z = -3.14 - (o.out ?? 0); A.face.visible = true; setTex(A.face, o.open ? A.T.faceO : A.T.face); A.face.position.set(ox + 0.02, FY + 1.2 + Math.sin(t * 1.3) * 0.01, z); A.face.rotation.z = Math.sin(t * 0.9) * 0.05 + (o.tilt || 0);
  A.hands.forEach((h, i) => { h.visible = true; h.position.set(ox + (i ? 0.38 : -0.38), FY + 1.55 + (i ? 0.08 : 0), -3.1 + (i ? 0 : -k * Math.max(0, Math.sin(t * 22)) * 0.04)); h.rotation.z = i ? -0.25 : 0.25; });
  A.hairBody.visible = true; A.hairBody.position.set(ox, FY - 0.3, -3.2); }

export const SHOTS = {
  knock(W, p, t, sh) { const A = W.D, dt = t - sh.s; base(A, t); woman(A, 0, t, { knock: dt < 0.5 || (dt > 1.2 && dt < 1.7) ? 1 : 0 });
    look(A.cam, lerpV(V(0.15, FY + 1.35, 1.4), V(0.05, FY + 1.4, 0.2), easeOut(p)), V(0, FY + 1.4, -3)); fov(A.cam, 50); return { world: A, vig: 0.8, shake: dt < 0.12 ? 0.004 : 0 }; },
  outside(W, p, t) { const A = W.D; base(A, t); A.hemi.intensity = 0.9; woman(A, 0, t, { out: 0.02 }); setTex(A.face, A.T.faceBk); A.hands.forEach(h => h.visible = false); A.hairBody.position.z = -3.18;
    look(A.cam, lerpV(V(2.5, FY + 3, -12), V(3.5, FY - 6, -14), ease(p)), V(0, FY + 0.8, -3)); fov(A.cam, 52); return { world: A, vig: 0.7 }; },
  close(W, p, t, sh) { const A = W.D; base(A, t); woman(A, 0, t, { tilt: sm(0.4, 0.9, p) * 0.35 });
    look(A.cam, lerpV(V(0.02, FY + 1.65, -0.6), V(0.01, FY + 1.65, -1.2), ease(p)), V(0, FY + 1.62, -3.2)); fov(A.cam, 45); return { world: A, vig: 0.85 }; },
  door(W, p, t) { const A = W.D; base(A, t); A.boy.visible = true; setTex(A.boy, A.T.boyS); A.boy.position.set(0.6, FY, 0.4); A.boy.rotation.y = -0.4; woman(A, 0, t);
    look(A.cam, lerpV(V(-1.8, FY + 1.3, -1.6), V(-1.4, FY + 1.25, -1.2), ease(p)), V(1.8, FY + 1.0, 1.0)); fov(A.cam, 55); return { world: A, vig: 0.85 }; },
  choice(W, p, t, sh) { const A = W.D; base(A, t); woman(A, 0, t); const s0 = sh.segs[0].e, cd = clamp((t - s0) / 3), n = 3 - Math.floor(cd * 3), picked = t > s0 + 3;
    look(A.cam, V(0.08, FY + 1.3, -0.6), V(0, FY + 1.35, -3)); fov(A.cam, 48);
    const post2d = g => { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, CW, CH);
      g.save(); g.font = '400 110px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#000'; g.strokeText('WAS MACHST DU?', CW / 2, 300); g.fillStyle = '#fff'; g.fillText('WAS MACHST DU?', CW / 2, 300); g.restore();
      const cards = [['A', 'FENSTER ÖFFNEN', '#ff3b3b'], ['B', 'MAMA WECKEN', '#3fa0ff']];
      cards.forEach(([l, txt, col], i) => { const k = back(clamp((t - sh.s - 0.1 - i * 0.12) / 0.3)); if (k <= 0) return; const y = 760 + i * 260, sel = picked && i === 1, dim = picked && i === 0;
        g.save(); g.translate(CW / 2, y); g.scale(k * (sel ? 1.06 : 1), k * (sel ? 1.06 : 1)); g.globalAlpha = dim ? 0.35 : 1; g.beginPath(); g.roundRect(-420, -100, 840, 200, 30); g.fillStyle = 'rgba(14,14,18,.92)'; g.fill(); g.lineWidth = sel ? 12 : 6; g.strokeStyle = col; if (sel) { g.shadowColor = col; g.shadowBlur = 40; } g.stroke(); g.shadowBlur = 0;
        g.beginPath(); g.arc(-320, 0, 64, 0, 7); g.fillStyle = col; g.fill(); g.fillStyle = '#fff'; g.font = '400 90px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, -320, 6); g.textAlign = 'left'; g.font = '400 72px Anton'; g.fillText(txt, -220, 6); g.restore(); });
      if (t > s0 && !picked) { const fk = (cd * 3) % 1, s = L(1.5, 1, easeOut(clamp(fk / 0.3))); g.save(); g.translate(CW / 2, 1310); g.scale(s, s); g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fillStyle = '#f5c518'; g.fill(); g.fillStyle = '#111'; g.font = '400 120px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 8); g.restore(); }
      if (picked) { const k = easeOut(clamp((t - s0 - 3) / 0.25)); g.save(); g.globalAlpha = k; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillStyle = '#3fa0ff'; g.fillText('DU WÄHLST B', CW / 2, 1320); g.restore(); } };
    return { world: A, vig: 0.85, post2d }; },
  mama(W, p, t) { const A = W.D; base(A, t, { room: 2, moon: 14 }); A.door.rotation.y = -0.5; look(A.cam, lerpV(V(MX + 2.2, FY + 2.3, 2.8), V(MX + 1.8, FY + 2.1, 2.4), ease(p)), V(MX + 0.2, FY + 0.4, 0.4)); fov(A.cam, 52); return { world: A, vig: 0.85 }; },
  opens(W, p, t, sh) { const A = W.D; base(A, t, { room: 2, moon: 18 }); const dt = t - sh.s; A.R2.sash.rotation.y = L(0, 1.25, ease(clamp(p * 1.1))); A.R2.cur.forEach((c, i) => { c.rotation.y = Math.sin(t * 3 + i) * 0.35 * p; c.position.z = -2.8 + Math.sin(t * 2 + i) * 0.08 * p; });
    woman(A, MX, t, { open: p > 0.75 }); if (p > 0.75) { A.face.position.z = L(-3.14, -1.6, easeOut(clamp((p - 0.75) / 0.25))); A.hands.forEach(h => h.visible = false); }
    look(A.cam, lerpV(V(MX + 1.2, FY + 1.35, 2.2), V(MX + 0.5, FY + 1.35, 0.6), ease(p)), V(MX, FY + 1.35, -3)); fov(A.cam, 50); return { world: A, vig: 0.85, shake: p > 0.75 ? 0.006 : 0 }; },
  inside(W, p, t, sh) { const A = W.D; base(A, t, { room: 2, moon: 18 }); A.R2.sash.rotation.y = 1.25; woman(A, MX, t, { open: true }); A.hands.forEach(h => h.visible = false); A.hairBody.visible = false; A.face.position.set(MX, FY + 0.9, -0.9);
    look(A.cam, V(MX + 0.02, FY + 1.37, 0.5 + Math.sin(t * 2) * 0.02), V(MX, FY + 1.37, -0.9)); fov(A.cam, 50); const dt = t - sh.s; return { world: A, vig: 0.9, flash: dt < 0.1 ? 1 - dt / 0.1 : 0, shake: dt < 0.6 ? 0.01 * (1 - dt / 0.6) : 0.001 }; },
};
for (const k of Object.keys(SHOTS)) { const f = SHOTS[k]; SHOTS[k] = (W, ...a) => { fov(W.D.cam, 50); return f(W, ...a); }; }
SHOTS._billboard = billboard; SHOTS._shake = shake;

// ------------------------------------------------------------------ 2D: Abstimmung am Ende
let FACE = null;
function vote(g, p, t) { if (!FACE) FACE = C.windowWoman('smile'); g.fillStyle = '#0b0c12'; g.fillRect(0, 0, CW, CH);
  g.save(); g.globalAlpha = 0.35; const s = 1 + Math.sin(t * 1.5) * 0.02; g.translate(CW / 2, 1420); g.scale(s, s); g.drawImage(FACE, -450, -450, 900, 900); g.restore();
  const k = easeOut(clamp(p / 0.12)); g.save(); g.globalAlpha = k; g.font = '400 100px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#000';
  for (const [l, y, c] of [['WAS HÄTTEST', 260, '#fff'], ['DU GEMACHT?', 370, '#ff2b4a']]) { g.strokeText(l, CW / 2, y); g.fillStyle = c; g.fillText(l, CW / 2, y); } g.restore();
  [['A', 'FENSTER ÖFFNEN', '#ff3b3b'], ['B', 'MAMA WECKEN', '#3fa0ff']].forEach(([l, txt, col], i) => { const b = back(clamp((p - 0.1 - i * 0.06) / 0.15)); if (b <= 0) return; g.save(); g.translate(CW / 2, 590 + i * 190); g.scale(b, b);
    g.beginPath(); g.roundRect(-400, -75, 800, 150, 26); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '400 80px Anton'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(l + '  ·  ' + txt, -340, 6); g.restore(); });
  const ck = clamp((p - 0.45) / 0.12); if (ck > 0) { g.save(); g.globalAlpha = ck; g.fillStyle = '#fff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('👇  SCHREIB A ODER B', CW / 2, 1000); g.fillStyle = '#f5c518'; g.fillText('TEIL 2: WAS PASSIERT BEI A?', CW / 2, 1070); g.restore(); }
  return { vig: 0.5 }; }
export const TWO = { vote };
