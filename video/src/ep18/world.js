// Folge 16 – „Was machst du?“ Teil 1: Mama vor der Tuer. Echte 3D-Figuren (rig.js), Wohnung + Treppenhaus, Tuerspion, Handy-Chat
import * as THREE from 'three';
import * as RG from '../rig.js';
import { tex, lam, box, glow, gradTex, V, L, clamp, sm, lerpV, look, billboard, shake, rnd, ease } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function fov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }
const T = RG.toon, basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const hsh = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
const tb = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; return b; };
const olb = (w, h, d, m, x, y, z) => { const g = RG.part(new THREE.BoxGeometry(w, h, d), m, 0.01); g.position.set(x, y, z); return g; };
function tileTex(a, b, n = 8) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); } const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function woodTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8a6040'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(40,20,10,.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const DZ = -6;   // Wohnungstuer (Ebene z = -6), Flur liegt bei z > -6, Treppenhaus bei z < -6

function buildWorld() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x020203); S.fog = new THREE.Fog(0x020203, 8, 22);
  const hemi = new THREE.HemisphereLight(0xb8c0d8, 0x2a2018, 0.35); S.add(hemi);
  const wall = T(0xd8cfc0), wall2 = T(0xc8bca8), wood = T(0x6a4a30);
  // ---------- Flur: x -1.1..1.1, z -6..0.5
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6.5), new THREE.MeshToonMaterial({ map: woodTex() })); fl.material.map.repeat.set(1, 3); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -2.75); S.add(fl);
  S.add(tb(0.15, 2.6, 6.5, wall, -1.15, 1.3, -2.75), tb(0.15, 2.6, 2.2, wall, 1.15, 1.3, -4.9), tb(0.15, 2.6, 1.6, wall, 1.15, 1.3, -0.3), tb(2.4, 0.12, 6.5, wall2, 0, 2.62, -2.75));
  // Tuerwand mit Tuer
  S.add(tb(0.65, 2.6, 0.15, wall, -0.8, 1.3, DZ), tb(0.65, 2.6, 0.15, wall, 0.8, 1.3, DZ), tb(1.0, 0.45, 0.15, wall, 0, 2.38, DZ));
  const door = new THREE.Group(); door.position.set(0, 0, DZ); S.add(door);
  door.add(olb(0.92, 2.12, 0.06, T(0x5a3a26), 0, 1.06, 0)); for (const y of [0.55, 1.55]) door.add(olb(0.6, 0.6, 0.02, T(0x4a2e1e), 0, y, 0.04));
  const handle = olb(0.12, 0.03, 0.05, T(0xc8c0b0), 0.32, 1.0, 0.07); door.add(handle); const spy = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), T(0xd8d0c0)); spy.rotation.x = Math.PI / 2; spy.position.set(0, 1.45, 0.05); door.add(spy);
  // Garderobe, Schuhe, Spiegel, Lampe
  S.add(olb(0.08, 0.08, 1.0, wood, -1.05, 1.75, -3.6)); for (const z of [-3.9, -3.5, -3.15]) { const ct = RG.part(new THREE.CapsuleGeometry(0.12, 0.5, 4, 10), T([0x3a5a7a, 0x8a3a3a, 0x5a5a4a][Math.round((z + 3.9) * 2.6) % 3]), 0.01); ct.position.set(-0.95, 1.4, z); S.add(ct); }
  for (const [x, z, c] of [[-0.8, -5.5, 0xe8e8e8], [-0.55, -5.6, 0x3a3a5a], [0.7, -5.5, 0xc84a4a]]) { const sh = RG.part(new THREE.SphereGeometry(0.07, 10, 8), T(c), 0.006); sh.scale.set(1, 0.5, 1.7); sh.position.set(x, 0.04, z); S.add(sh); }
  const lampF = new THREE.PointLight(0xffc890, 3.2, 7, 1.4); lampF.position.set(0, 2.4, -3.5); S.add(lampF); const bulbF = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), basic(0xfff0d0)); bulbF.position.set(0, 2.45, -3.5); S.add(bulbF);
  // ---------- Wohnzimmer: x 1.1..6, z -3.8..0.5 (Durchgang bei z -3.8..-1.1)
  const lf = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.4), new THREE.MeshToonMaterial({ map: woodTex() })); lf.material.map.repeat.set(2, 2); lf.rotation.x = -Math.PI / 2; lf.position.set(3.55, 0.001, -1.65); S.add(lf);
  S.add(tb(5, 2.6, 0.15, wall, 3.55, 1.3, -3.85), tb(5, 2.6, 0.15, wall, 3.55, 1.3, 0.55), tb(0.15, 2.6, 4.4, wall, 6.05, 1.3, -1.65), tb(5, 0.12, 4.4, wall2, 3.55, 2.62, -1.65));
  const sofa = new THREE.Group(); sofa.position.set(3.6, 0, -0.1); S.add(sofa); const sm_ = T(0x4a6a7a);
  sofa.add(olb(2.0, 0.42, 0.85, sm_, 0, 0.21, 0), olb(2.0, 0.55, 0.22, sm_, 0, 0.7, 0.36), olb(0.22, 0.62, 0.85, sm_, -1.0, 0.31, 0), olb(0.22, 0.62, 0.85, sm_, 1.0, 0.31, 0));
  const tv = new THREE.Group(); tv.position.set(3.6, 0, -3.6); S.add(tv); tv.add(olb(1.6, 0.5, 0.45, wood, 0, 0.25, 0), olb(1.3, 0.75, 0.06, T(0x111114), 0, 0.95, 0)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.66), basic(0x6aa0ff)); scr.position.set(0, 0.95, 0.035); tv.add(scr);
  const tvL = new THREE.PointLight(0x7aa8ff, 4, 6, 1.4); tvL.position.set(3.6, 1.0, -2.9); S.add(tvL);
  const lampL = new THREE.PointLight(0xffb070, 1.6, 5, 1.5); lampL.position.set(5.5, 1.4, 0.1); S.add(lampL); S.add(olb(0.3, 0.35, 0.3, T(0xf0e0c0), 5.5, 1.35, 0.1), olb(0.05, 1.2, 0.05, wood, 5.5, 0.6, 0.1));
  const winM = basic(0x0a1830); S.add(tb(1.4, 1.2, 0.05, winM, 6.0, 1.5, -1.6).rotateY(Math.PI / 2));
  // ---------- Treppenhaus: z -6..-10, x -2..2.4
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.2), new THREE.MeshToonMaterial({ map: tileTex('#7a7a70', '#6a6a62') })); sf.rotation.x = -Math.PI / 2; sf.position.set(0.2, 0, -8.1); S.add(sf);
  const sw = T(0x8a9a8a); S.add(tb(4.4, 2.7, 0.15, sw, 0.2, 1.35, -10.2), tb(0.15, 2.7, 4.2, sw, -2.0, 1.35, -8.1), tb(0.15, 2.7, 4.2, sw, 2.4, 1.35, -8.1), tb(4.4, 0.12, 4.2, T(0xb0b0a8), 0.2, 2.7, -8.1));
  S.add(tb(4.4, 1.0, 0.16, T(0x5a6a5a), 0.2, 0.5, -10.1)); // Wandsockel
  const nd = olb(0.9, 2.1, 0.06, T(0x7a5a3a), -1.92, 1.05, -8.6); nd.rotation.y = Math.PI / 2; S.add(nd); // Nachbartuer
  for (let i = 0; i < 6; i++) S.add(olb(0.9, 0.16, 0.3, T(0x6a6a62), 1.9, -0.08 - i * 0.16, -7.2 - i * 0.3)); // Treppe nach unten
  S.add(olb(0.06, 0.9, 2.0, T(0x2a2a2a), 1.45, 0.75, -8.0)); // Gelaender
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.12), basic(0xe8fff0)); tube.position.set(0.2, 2.6, -8.0); S.add(tube);
  const stairL = new THREE.PointLight(0xd8ffe8, 6, 8, 1.3); stairL.position.set(0.2, 2.4, -8.0); S.add(stairL);
  // ---------- Figuren (3D)
  const momOpts = { h: 1.68, skin: 0xf0c8a0, top: 0x8a3a4a, pants: 0x2a2a38, hair: 0x4a2a1a, hairStyle: 'long' };
  const F = { mom: 'happy', fake: 'fake', kidN: 'neutral', kidS: 'scared', kidW: 'worried' };
  const mom = RG.human({ ...momOpts, faceExtra: { lips: 1, blush: 1 } }); S.add(mom);
  const bags = new THREE.Group(); for (const sd of [-1, 1]) { const b = RG.part(new THREE.BoxGeometry(0.3, 0.38, 0.16), T(0xe8dcc0), 0.008); b.position.set(sd * 0.36, 0.42, 0.05); bags.add(b); const veg = RG.part(new THREE.SphereGeometry(0.08, 8, 6), T(sd < 0 ? 0x6a9a3a : 0xd86a2a), 0.005); veg.position.set(sd * 0.36, 0.64, 0.05); bags.add(veg); } mom.add(bags);
  const momPhone = RG.part(new THREE.BoxGeometry(0.07, 0.14, 0.012), T(0x1a1a1e), 0.004); momPhone.position.set(0, -0.06, 0.04); mom.userData.J.handR.add(momPhone); const momScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), basic(0x9fe0ff)); momScreen.position.z = 0.007; momPhone.add(momScreen);
  const kid = RG.human({ h: 1.32, kid: true, skin: 0xf4cfa5, top: 0xe47b2f, pants: 0x34405e, hair: 0x6a4327 }); S.add(kid);
  const kPhone = RG.part(new THREE.BoxGeometry(0.07, 0.14, 0.012), T(0x1a1a1e), 0.004); kPhone.position.set(0, -0.05, 0.05); kid.userData.J.handR.add(kPhone); const kScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), basic(0xbfe8ff)); kScreen.position.z = 0.007; kPhone.add(kScreen);
  return { S, hemi, door, lampF, tvL, scr, stairL, tube, mom, bags, momPhone, momScreen, kid, kPhone, F, cam: new THREE.PerspectiveCamera(50, 9 / 16, 0.02, 100) };
}
export function build() { return { D: buildWorld() }; }

function base(A, t, o = {}) {
  RG.rest(A.mom); RG.rest(A.kid); A.mom.visible = A.kid.visible = false; A.bags.visible = true; A.momPhone.visible = false; A.kPhone.visible = false;
  A.mom.rotation.set(0, 0, 0); A.kid.rotation.set(0, 0, 0); A.kid.position.set(0, 0, 0); A.door.position.z = DZ;
  // Treppenhaus-Neon flackert unregelmaessig
  const fk = o.flicker ?? 1, k = Math.floor(t * 12), off = fk && hsh(k) > 0.86; A.stairL.intensity = off ? 0.4 : 6 * (o.stair ?? 1); A.tube.material.color.set(off ? 0x2a302c : 0xe8fff0);
  A.tvL.intensity = 3 + Math.sin(t * 7) * 0.8 + (hsh(Math.floor(t * 3)) - 0.5) * 2; A.scr.material.color.setHSL(0.6, 0.6, 0.55 + Math.sin(t * 5) * 0.1);
  A.lampF.intensity = o.hallLight ?? 3.2; A.hemi.intensity = o.hemi ?? 0.35;
}
const face = (R, e, o) => RG.expr(R, e, o);
// Mama im Treppenhaus, Blick zur Tuer (+z)
function momAt(A, t, o = {}) { const M = A.mom; M.visible = true; M.position.set(o.x ?? 0, 0, o.z ?? -7.3); M.rotation.y = 0; face(M, o.fake ? 'fake' : (o.expr || 'happy')); A.bags.visible = !!o.bags;
  const J = M.userData.J; if (o.bags) { J.shL.rotation.z = -0.12; J.shR.rotation.z = 0.12; } J.head.rotation.z = o.tilt || 0; J.chest.rotation.x = (o.lean || 0); J.neck.rotation.x = o.neck || 0;
  if (!o.fake) J.head.rotation.y = Math.sin(t * 1.2) * 0.05; }
// Kamera im Tuerspion: Weitwinkel nach draussen
function spyCam(A, zoom = 0) { look(A.cam, V(0, 1.45, DZ - 0.04), V(0, 1.48 - zoom * 0.05, DZ - 3)); fov(A.cam, L(118, 80, zoom)); }
function spyPost(g, t, k = 1) { // runde Maske, Fischaugen-Abdunklung, Glasreflex
  const cx = CW / 2, cy = CH * 0.45, r = CW * 0.47; g.save(); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, CW, CH); g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2, true); g.fill('evenodd');
  const vg = g.createRadialGradient(cx, cy, r * 0.45, cx, cy, r); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = vg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(200,200,190,.35)'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r - 4, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.35, r * 0.15, -0.6, 0, 7); g.fill(); g.restore(); }

// ---------- Handy-Chat (2D ueber dem 3D-Bild)
function phone(g, t, msgs, o = {}) { const k = easeOut(clamp(o.k ?? 1)); if (k <= 0) return; const w = 640, h = 1100, x = CW / 2 - w / 2, y = 330 + (1 - k) * 300 + (o.shake ? Math.sin(t * 70) * 6 : 0);
  g.save(); g.globalAlpha = clamp(k * 2); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.beginPath(); g.roundRect(x, y, w, h, 60); g.fillStyle = '#111'; g.fill(); g.shadowBlur = 0;
  g.beginPath(); g.roundRect(x + 18, y + 18, w - 36, h - 36, 46); g.fillStyle = '#ece5dd'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#2a7a6a'; g.fillRect(x, y, w, 170); g.fillStyle = '#fff'; g.font = '700 30px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(o.title || 'Mama ❤️', x + 150, y + 110);
  g.beginPath(); g.arc(x + 95, y + 110, 36, 0, 7); g.fillStyle = '#d9a0a8'; g.fill(); g.fillStyle = '#fff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('M', x + 95, y + 112);
  g.font = '700 22px Montserrat'; g.fillStyle = 'rgba(255,255,255,.8)'; g.textAlign = 'right'; g.fillText(o.clock || '', x + w - 50, y + 50);
  if (o.call) { g.fillStyle = '#1e2a30'; g.fillRect(x, y + 170, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 54px Montserrat'; g.fillText('Mama', CW / 2, y + 420); g.font = '700 30px Montserrat'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Anruf …', CW / 2, y + 480);
    const p = (t * 1.4) % 1; g.strokeStyle = `rgba(80,220,120,${1 - p})`; g.lineWidth = 6; g.beginPath(); g.arc(CW / 2, y + 700, 80 + p * 90, 0, 7); g.stroke(); g.beginPath(); g.arc(CW / 2, y + 700, 80, 0, 7); g.fillStyle = '#3ad070'; g.fill(); g.fillStyle = '#fff'; g.font = '400 70px Anton'; g.fillText('☎', CW / 2, y + 705); }
  else { let yy = y + 220; for (const m of msgs) { if (t < m.t) continue; const mk = back(clamp((t - m.t) / 0.25)); g.font = '700 34px Montserrat'; const lines = m.txt.split('\n'), tw = Math.max(...lines.map(l => g.measureText(l).width)), bh = 40 + lines.length * 44;
      g.save(); g.translate(x + 50, yy); g.scale(mk, mk); g.beginPath(); g.roundRect(0, 0, tw + 60, bh, 22); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.15)'; g.shadowBlur = 6; g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#111'; g.textAlign = 'left'; g.textBaseline = 'top'; lines.forEach((l, i) => g.fillText(l, 30, 22 + i * 44)); g.font = '700 18px Montserrat'; g.fillStyle = '#888'; g.fillText(m.time, tw + 4, bh - 26); g.restore(); yy += bh + 26; } }
  g.restore(); g.restore(); }

export const SHOTS = {
  // 1) Einstieg: Blick durch den Tuerspion – Mama steht still im flackernden Treppenhaus
  spy_open(W, p, t, sh) { const A = W.D; base(A, t, { flicker: 1 }); momAt(A, t, { fake: true, tilt: 0.28, z: L(-8.6, -7.6, ease(p)) }); spyCam(A, 0.15 + p * 0.25);
    return { world: A, vig: 0.4, post2d: g => spyPost(g, t), shake: 0.0008 }; },
  // 2) Wohnzimmer, Junge auf dem Sofa (sitzend in 3D)
  sofa(W, p, t, sh) { const A = W.D; base(A, t, { hallLight: 0.6 }); seat(A, t); look(A.cam, lerpV(V(1.75, 1.35, -1.9), V(2.05, 1.2, -1.45), ease(p)), V(3.3, 0.75, 0.0)); fov(A.cam, 50); return { world: A, vig: 0.6 }; },
  chat(W, p, t, sh) { const A = W.D; base(A, t, { hallLight: 0.6 }); seat(A, t); look(A.cam, V(3.55, 1.25, -1.1), V(3.6, 0.85, -0.1)); fov(A.cam, 45);
    const s0 = sh.s; return { world: A, vig: 0.7, post2d: g => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, CW, CH); phone(g, t, [{ t: s0 + 0.3, txt: 'Bin um 8 da ❤️', time: '19:40' }, { t: s0 + 1.1, txt: 'Mach NIEMANDEM\ndie Tür auf!', time: '19:40' }], { k: (t - s0) / 0.3, clock: '19:40' }); } }; },
  // 4) Klingel: Junge laeuft durch den Flur zur Tuer (Seitenansicht – echtes 3D)
  bell(W, p, t, sh) { const A = W.D; base(A, t); const K = A.kid; K.visible = true; face(K, A.F.kidN); const q = ease(clamp((p - 0.15) / 0.85)); K.position.set(L(1.6, 0.15, Math.min(1, q * 1.6)), 0, L(-2.2, -5.3, q)); K.rotation.y = q < 0.35 ? -Math.PI / 2 - 0.6 : Math.PI;
    RG.walk(K, t * 9, p > 0.15 && p < 0.97 ? 1 : 0); look(A.cam, lerpV(V(-0.7, 1.4, -0.6), V(-0.6, 1.35, -2.0), ease(p)), V(0.2, 1.0, -5.5)); fov(A.cam, 55); return { world: A, vig: 0.6, shake: p < 0.1 ? 0.002 : 0 }; },
  // 5) Junge auf Zehenspitzen am Tuerspion (seitlich)
  peek(W, p, t) { const A = W.D; base(A, t); const K = A.kid, J = K.userData.J; K.visible = true; face(K, A.F.kidN); K.position.set(0, 0.08 + Math.sin(t * 3) * 0.01, DZ + 0.42); K.rotation.y = Math.PI;
    J.shL.rotation.set(-1.35, 0, -0.1); J.shR.rotation.set(-1.35, 0, 0.1); J.elL.rotation.x = -0.9; J.elR.rotation.x = -0.9; J.chest.rotation.x = 0.12; J.neck.rotation.x = -0.1; J.kneeL.rotation.x = 0.05;
    look(A.cam, lerpV(V(0.95, 1.3, DZ + 1.4), V(0.85, 1.32, DZ + 1.1), ease(p)), V(0, 1.15, DZ + 0.3)); fov(A.cam, 50); return { world: A, vig: 0.6 }; },
  // 6) Durch den Spion: Mama normal mit Tueten
  spy_mom(W, p, t) { const A = W.D; base(A, t, { flicker: 0 }); momAt(A, t, { bags: true, z: -7.2 }); const J = A.mom.userData.J; J.head.rotation.x = -0.12; spyCam(A, 0.2); return { world: A, vig: 0.4, post2d: g => spyPost(g, t) }; },
  // 7) Handy vibriert: Junge dreht sich weg von der Tuer und schaut aufs Handy
  buzz(W, p, t, sh) { const A = W.D; base(A, t); const K = A.kid, J = K.userData.J; K.visible = true; face(K, A.F.kidS); K.position.set(0.05, 0, DZ + 0.55); K.rotation.y = 0.15; A.kPhone.visible = true;
    J.shR.rotation.set(-1.1, 0, 0.2); J.elR.rotation.x = -1.3; J.head.rotation.x = 0.25; look(A.cam, V(0.25, 1.12, DZ + 1.75), V(0.05, 1.0, DZ + 0.55)); fov(A.cam, 45);
    const s0 = sh.s; return { world: A, vig: 0.7, post2d: g => { phone(g, t, [{ t: s0 - 5, txt: 'Bin um 8 da ❤️', time: '19:40' }, { t: s0 - 5, txt: 'Mach NIEMANDEM\ndie Tür auf!', time: '19:40' }, { t: s0 + 0.5, txt: 'Stecke im Stau 😩\nNoch 30 Minuten.', time: '19:53' }], { k: (t - s0 - 0.2) / 0.3, clock: '19:53', shake: t - s0 < 0.9 }); } }; },
  // 8) Spion: sie hat sich nicht bewegt – Tueten weg, Laecheln zu breit, Kopf kippt langsam
  spy_fake(W, p, t) { const A = W.D; base(A, t); momAt(A, t, { fake: true, z: L(-7.2, -6.9, p), tilt: L(0, 0.45, ease(p)) }); spyCam(A, 0.2 + p * 0.3); return { world: A, vig: 0.4, post2d: g => spyPost(g, t) }; },
  // 9) Klopfen: Tuer zittert, Junge weicht zurueck
  knock(W, p, t, sh) { const A = W.D; base(A, t); const K = A.kid; K.visible = true; face(K, A.F.kidS); const dt = t - sh.s, hit = [0.1, 0.45, 0.8].some(h => dt > h && dt < h + 0.12);
    A.door.position.z = DZ + (hit ? 0.012 : 0); K.position.set(0, 0, L(DZ + 0.8, DZ + 2.2, ease(p))); K.rotation.y = Math.PI; RG.walk(K, t * 4, 0.35); A.lampF.intensity = hit ? 2 : 3.2;
    look(A.cam, V(-0.6, 1.25, DZ + 3.9), V(0.1, 1.15, DZ)); fov(A.cam, 50); return { world: A, vig: 0.7, shake: hit ? 0.004 : 0 }; },
  // 10) Entscheidung
  choice(W, p, t, sh) { const A = W.D; base(A, t, { hallLight: 1.5 }); const K = A.kid; K.visible = true; face(K, A.F.kidS); K.position.set(0, 0, DZ + 2.2); K.rotation.y = Math.PI;
    look(A.cam, V(0.3, 1.2, DZ + 3.6), V(0, 1.1, DZ)); fov(A.cam, 50); const s0 = sh.segs[0].e, cd = clamp((t - s0) / 3), n = 3 - Math.floor(cd * 3), picked = t > s0 + 3;
    return { world: A, vig: 0.8, post2d: g => choiceCard(g, t, sh, s0, cd, n, picked) }; },
  // 11) Anruf
  call(W, p, t, sh) { const A = W.D; base(A, t); const K = A.kid, J = K.userData.J; K.visible = true; face(K, A.F.kidS); K.position.set(0, 0, DZ + 2.2); K.rotation.y = 0.3; A.kPhone.visible = true; J.shR.rotation.set(-1.2, 0, 0.6); J.elR.rotation.x = -2.3;
    look(A.cam, V(0.4, 1.15, DZ + 3.4), V(0, 1.05, DZ + 2.2)); fov(A.cam, 45); return { world: A, vig: 0.7, post2d: g => phone(g, t, [], { call: true, k: (t - sh.s) / 0.3, clock: '19:54' }) }; },
  // 12) Vor der Tuer klingelt ein Handy – Junge starrt auf die Tuer
  ring(W, p, t) { const A = W.D; base(A, t); const K = A.kid, J = K.userData.J; K.visible = true; face(K, A.F.kidS); K.position.set(0, 0, DZ + 2.2); K.rotation.y = Math.PI; A.kPhone.visible = true; J.shR.rotation.set(-0.5, 0, 0.1); J.elR.rotation.x = -0.6;
    look(A.cam, lerpV(V(0.15, 1.2, DZ + 3.6), V(0.08, 1.25, DZ + 3.1), ease(p)), V(0, 1.3, DZ)); fov(A.cam, 48); return { world: A, vig: 0.85 }; },
  // 13) Finale im Spion: Handy am Ohr, kommt naeher, Auge fuellt den Spion
  spy_end(W, p, t, sh) { const A = W.D; base(A, t); const dt = t - sh.s, dur = sh.e - sh.s; const close = sm(0.35, 0.8, p);
    momAt(A, t, { fake: true, z: L(-7.0, -6.78, close), tilt: L(0.35, 0.12, close) }); const J = A.mom.userData.J; J.chest.rotation.x = close * 0.62; J.head.rotation.x = -close * 0.45; A.momPhone.visible = true; J.shR.rotation.set(-0.4, 0, 1.2); J.elR.rotation.set(-1.9, 0, 0); A.momScreen.material.color.set(Math.floor(t * 4) % 2 ? 0x9fe0ff : 0x60b0e0);
    spyCam(A, 0.25 + close * 0.6); const dark = p > 0.92; if (dark) { A.stairL.intensity = 0; A.tube.material.color.set(0x111111); }
    return { world: A, vig: 0.5, post2d: g => { spyPost(g, t); if (dark) { g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); } }, shake: close > 0.9 && !dark ? 0.004 : 0 }; },
};
const SEAT_TOP = 0.42;
function seat(A, t) { const K = A.kid, J = K.userData.J; K.visible = true; face(K, 'neutral', { lookY: -0.6 }); const s = K.userData.s;
  K.position.set(3.3, SEAT_TOP + 0.066 * s - 0.78 * s, -0.04); K.rotation.y = Math.PI; A.kPhone.visible = true; J.chest.rotation.x = 0.06;
  J.hipL.rotation.x = J.hipR.rotation.x = -1.62; J.kneeL.rotation.x = J.kneeR.rotation.x = 0.12; J.hipL.rotation.z = -0.05; J.hipR.rotation.z = 0.05;
  J.shR.rotation.set(-0.9, 0, 0.25); J.elR.rotation.x = -1.4; J.shL.rotation.set(-0.3, 0, -0.15); J.head.rotation.x = 0.3 + Math.sin(t * 0.8) * 0.03; }
for (const k of Object.keys(SHOTS)) { const f = SHOTS[k]; SHOTS[k] = (W, ...a) => { fov(W.D.cam, 50); return f(W, ...a); }; }
SHOTS._billboard = () => {}; SHOTS._shake = shake;

function choiceCard(g, t, sh, s0, cd, n, picked) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, CW, CH);
  g.save(); g.font = '400 110px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#000'; g.strokeText('WAS MACHST DU?', CW / 2, 300); g.fillStyle = '#fff'; g.fillText('WAS MACHST DU?', CW / 2, 300); g.restore();
  [['A', 'TÜR AUFMACHEN', '#ff3b3b'], ['B', 'MAMA ANRUFEN', '#3fa0ff']].forEach(([l, txt, col], i) => { const k = back(clamp((t - sh.s - 0.1 - i * 0.12) / 0.3)); if (k <= 0) return; const y = 720 + i * 250, sel = picked && i === 1, dim = picked && i === 0;
    g.save(); g.translate(CW / 2, y); const sc = k * (sel ? 1.06 : 1); g.scale(sc, sc); g.globalAlpha = dim ? 0.35 : 1; g.beginPath(); g.roundRect(-420, -100, 840, 200, 30); g.fillStyle = 'rgba(14,14,18,.92)'; g.fill(); g.lineWidth = sel ? 12 : 6; g.strokeStyle = col; if (sel) { g.shadowColor = col; g.shadowBlur = 40; } g.stroke(); g.shadowBlur = 0;
    g.beginPath(); g.arc(-320, 0, 64, 0, 7); g.fillStyle = col; g.fill(); g.fillStyle = '#fff'; g.font = '400 90px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, -320, 6); g.textAlign = 'left'; g.font = '400 72px Anton'; g.fillText(txt, -220, 6); g.restore(); });
  if (t > s0 && !picked) { const fk = (cd * 3) % 1, s = L(1.5, 1, easeOut(clamp(fk / 0.3))); g.save(); g.translate(CW / 2, 1240); g.scale(s, s); g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fillStyle = '#f5c518'; g.fill(); g.fillStyle = '#111'; g.font = '400 120px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 8); g.restore(); }
  if (picked) { const k = easeOut(clamp((t - s0 - 3) / 0.25)); g.save(); g.globalAlpha = k; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillStyle = '#3fa0ff'; g.fillText('DU WÄHLST B', CW / 2, 1250); g.restore(); } }

// ------------------------------------------------------------------ 2D: Abstimmung
function vote(g, p, t) { g.fillStyle = '#0b0c12'; g.fillRect(0, 0, CW, CH);
  const k = easeOut(clamp(p / 0.12)); g.save(); g.globalAlpha = k; g.font = '400 100px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#000';
  for (const [l, y, c] of [['WAS HÄTTEST', 300, '#fff'], ['DU GEMACHT?', 410, '#ff2b4a']]) { g.strokeText(l, CW / 2, y); g.fillStyle = c; g.fillText(l, CW / 2, y); } g.restore();
  [['A', 'TÜR AUFMACHEN', '#ff3b3b'], ['B', 'MAMA ANRUFEN', '#3fa0ff']].forEach(([l, txt, col], i) => { const b = back(clamp((p - 0.1 - i * 0.06) / 0.15)); if (b <= 0) return; g.save(); g.translate(CW / 2, 640 + i * 190); g.scale(b, b);
    g.beginPath(); g.roundRect(-400, -75, 800, 150, 26); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '400 80px Anton'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(l + '  ·  ' + txt, -340, 6); g.restore(); });
  const ck = clamp((p - 0.4) / 0.12); if (ck > 0) { g.save(); g.globalAlpha = ck; g.fillStyle = '#fff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('👇  SCHREIB A ODER B', CW / 2, 1060); g.fillStyle = '#f5c518'; g.fillText('TEIL 2: WAS PASSIERT BEI A?', CW / 2, 1130); g.restore(); }
  return { vig: 0.5 }; }
export const TWO = { vote };
