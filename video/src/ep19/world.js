// Folge 17 – Die Mittagsfrau: Weizenfeld in der Mittagshitze, Holzkreuz mit Spruch, Bauernhof, Kirchturm, Omas Kueche. Echte 3D-Figuren (rig.js)
import * as THREE from 'three';
import * as RG from '../rig.js';
import * as C from '../chars.js';
import { tex, glow, gradTex, V, L, clamp, sm, lerpV, look, shake, rnd, ease } from '../world.js';
import { W as CW, H as CH } from '../overlay.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function fov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }
const T = RG.toon, basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const hsh = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
const olb = (w, h, d, m, x, y, z, ol = 0.01) => { const g = RG.part(new THREE.BoxGeometry(w, h, d), m, ol); g.position.set(x, y, z); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); return g; };
const KX = 80;                 // Kueche
const CL = V(0, 0, -4.6);      // Lichtung im Feld
const KID = V(-0.6, 0, -4.2), LENA = V(1.25, 0, -5.6);
function cvs(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
function signTex() { return tex(cvs(512, 256, g => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7a5634'); gr.addColorStop(1, '#5a3c22'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(30,15,5,.35)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 10 + i * 18); g.bezierCurveTo(150, i * 18, 350, 20 + i * 18, 512, 8 + i * 18); g.stroke(); }
  g.fillStyle = '#2a1608'; g.font = 'italic 700 34px serif'; g.textAlign = 'center'; g.fillText('Wer mit ihr spricht,', 256, 70); g.fillText('behält den Kopf.', 256, 110); g.fillText('Wer schweigt,', 256, 170); g.fillText('verliert ihn.', 256, 210); })); }
function clockTex() { return tex(cvs(512, 512, g => { g.fillStyle = '#e8e0c8'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#2a2420'; g.font = '700 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(n, 256 + Math.cos(a) * 195, 256 + Math.sin(a) * 195); });
  const hand = (a, l, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a - Math.PI / 2) * l, 256 + Math.sin(a - Math.PI / 2) * l); g.stroke(); };
  hand((58 / 60) * Math.PI * 2, 190, 12); hand(((12 + 58 / 60) / 12) * Math.PI * 2, 120, 18); // steht still auf 12:58
  g.strokeStyle = 'rgba(40,30,20,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 60); g.lineTo(190, 160); g.lineTo(170, 240); g.lineTo(240, 330); g.stroke(); g.beginPath(); g.moveTo(400, 420); g.lineTo(340, 360); g.lineTo(360, 300); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; for (let r = 30; r < 170; r += 24) { g.beginPath(); g.arc(470, 40, r, Math.PI * 0.5, Math.PI); g.stroke(); } for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(470, 40); g.lineTo(470 - Math.cos(a / 5 * Math.PI / 2) * 180, 40 + Math.sin(a / 5 * Math.PI / 2) * 180); g.stroke(); }
  g.fillStyle = 'rgba(90,70,40,.25)'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); })); }
function tower(S, x, z, s = 1) { const G = new THREE.Group(); G.position.set(x, 0, z); G.scale.setScalar(s); S.add(G); const st = T(0xc8c0b0);
  G.add(olb(3, 14, 3, st, 0, 7, 0), olb(5, 4, 8, st, 0, 2, -5)); const sp = RG.part(new THREE.ConeGeometry(2.3, 5, 4), T(0x4a5a4a), 0.02); sp.rotation.y = Math.PI / 4; sp.position.y = 16.5; G.add(sp);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshToonMaterial({ map: clockTex() })); cf.position.set(0, 11, 1.52); G.add(cf);
  const bell = RG.part(new THREE.CylinderGeometry(0.3, 0.6, 0.8, 14, 1, true), T(0x8a6a3a, { side: THREE.DoubleSide }), 0.01); bell.position.set(0, 13, 0); G.add(bell); G.add(olb(2.4, 1.2, 0.2, basic(0x1a1612), 0, 13, 1.45, 0)); return { G, bell, cf }; }
function strawHat() { const G = new THREE.Group(); const m = T(0xe0c070); G.add(RG.part(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), m, 0.006)); const top = RG.part(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 18), m, 0.006); top.position.y = 0.07; G.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.03, 18), T(0xc83a3a)); band.position.y = 0.03; G.add(band); return G; }

function buildWorld() {
  const S = new THREE.Scene(); const BG = { day: gradTex([[0, '#8fb4d8'], [0.6, '#cfe0ea'], [1, '#f2ecd8']]), noon: gradTex([[0, '#a8bcc8'], [0.55, '#e8e4d4'], [1, '#fff6dc']]) }; S.background = BG.day; S.fog = new THREE.Fog(0xf0ead8, 30, 120);
  const hemi = new THREE.HemisphereLight(0xdfe8f0, 0x8a7a50, 0.85); S.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(6, 20, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); sun.shadow.bias = -0.0006; sun.target.position.copy(CL); S.add(sun, sun.target);
  // Boden
  const gg = new THREE.PlaneGeometry(300, 300, 60, 60); gg.rotateX(-Math.PI / 2); const P = gg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.max(Math.abs(x) - 30, Math.abs(z + 20) - 40, 0); P.setY(i, d > 0 ? d * 0.08 + rnd() * 0.6 : 0); } gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, T(0xa89a5a)); ground.receiveShadow = true; S.add(ground);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(2.3, 32), T(0x8a6a44)); dirt.rotation.x = -Math.PI / 2; dirt.position.set(CL.x, 0.01, CL.z); dirt.receiveShadow = true; S.add(dirt);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6), T(0x8a6a44)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.011, -0.4); path.receiveShadow = true; S.add(path);
  // Weizen (instanziert)
  const stG = new THREE.CylinderGeometry(0.008, 0.011, 1, 3); stG.translate(0, 0.5, 0); const eaG = new THREE.CapsuleGeometry(0.024, 0.1, 2, 5); eaG.translate(0, 1.04, 0);
  const mSt = T(0xc8a040), mEa = T(0xe0b850); const N = 9000, st = new THREE.InstancedMesh(stG, mSt, N), ea = new THREE.InstancedMesh(eaG, mEa, N); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  let n = 0; while (n < N) { const x = (rnd() - 0.5) * 30, z = 1 - rnd() * 32; if (Math.hypot(x - CL.x, z - CL.z) < 2.3 || (Math.abs(x) < 0.7 && z > -3) || Math.hypot(x + 3.4, z + 2.4) < 0.7 || z > 0.8) continue; if (Math.hypot(x - LENA.x, z - LENA.z) < 1.6 && Math.hypot(x - LENA.x, z - LENA.z) > 0.5) continue;
    const s = 0.85 + rnd() * 0.3; E.set((rnd() - 0.5) * 0.18, rnd() * 6, (rnd() - 0.5) * 0.18); Q.setFromEuler(E); M.compose(V(x, 0, z), Q, V(1, s, 1)); st.setMatrixAt(n, M); ea.setMatrixAt(n, M); n++; }
  S.add(st, ea);
  // Weizen um Lena (kann rascheln)
  const near = new THREE.Group(); near.position.copy(LENA); S.add(near); const NN = 420, nst = new THREE.InstancedMesh(stG, mSt, NN), nea = new THREE.InstancedMesh(eaG, mEa, NN); n = 0;
  while (n < NN) { const a = rnd() * 6.28, r = 0.55 + rnd() * 1.05, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x + LENA.x - CL.x, z + LENA.z - CL.z) < 2.3) continue; const s = 0.85 + rnd() * 0.3; E.set((rnd() - 0.5) * 0.2, rnd() * 6, (rnd() - 0.5) * 0.2); Q.setFromEuler(E); M.compose(V(x, 0, z), Q, V(1, s, 1)); nst.setMatrixAt(n, M); nea.setMatrixAt(n, M); n++; }
  near.add(nst, nea);
  // Holzkreuz mit Schild
  const cross = new THREE.Group(); cross.position.set(-3.4, 0, -2.4); cross.rotation.y = 0.35; S.add(cross); const wood = T(0x6a4a2a);
  cross.add(olb(0.12, 2.0, 0.12, wood, 0, 1.0, 0), olb(0.9, 0.11, 0.11, wood, 0, 1.6, 0)); const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshToonMaterial({ map: signTex() })); sign.position.set(0, 1.18, 0.07); cross.add(sign); cross.add(olb(0.84, 0.44, 0.03, T(0x3a2414), 0, 1.18, 0.045, 0.005));
  // Bauernhof
  const farm = new THREE.Group(); farm.position.set(9, 0, 7); farm.rotation.y = -0.5; S.add(farm); farm.add(olb(7, 3.2, 5, T(0xf0ece0), 0, 1.6, 0)); const roof = RG.part(new THREE.ConeGeometry(5.2, 2.6, 4), T(0xb84a32), 0.02); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.72); roof.position.y = 4.4; farm.add(roof);
  for (const x of [-2, 0.2, 2.2]) farm.add(olb(0.8, 0.9, 0.06, T(0x5a7a9a), x, 2.0, 2.53, 0.006)); farm.add(olb(1, 2, 0.06, T(0x6a4a2a), -0.9, 1.0, 2.53, 0.006));
  for (let i = 0; i < 14; i++) S.add(olb(0.08, 0.9, 0.08, wood, 3 + i * 0.9, 0.45, 2.5, 0.004)); S.add(olb(12.6, 0.06, 0.06, wood, 8.85, 0.75, 2.5, 0.004));
  // Kirchturm im Dorf (Ferne) + Daecher
  const T1 = tower(S, -22, -62, 1.2); for (let i = 0; i < 7; i++) { const h = olb(5, 3, 4, T(0xe8e0d0), -32 + i * 6, 1.5, -58 - (i % 2) * 6); S.add(h); const r = RG.part(new THREE.ConeGeometry(3.8, 2, 4), T(0xa8442e), 0.02); r.rotation.y = Math.PI / 4; r.scale.z = 0.8; r.position.set(-32 + i * 6, 4, -58 - (i % 2) * 6); S.add(r); }
  // Kueche bei x = 80
  const kf = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshToonMaterial({ map: tex(cvs(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#d8d0c0' : '#a8443a'; g.fillRect(i * 32, j * 32, 32, 32); } })) })); kf.rotation.x = -Math.PI / 2; kf.position.set(KX, 0.002, 0); kf.receiveShadow = true; S.add(kf);
  const kw = T(0xf0dcae); S.add(olb(2.3, 2.7, 0.15, kw, KX - 1.85, 1.35, -3), olb(2.3, 2.7, 0.15, kw, KX + 1.85, 1.35, -3), olb(1.4, 1.0, 0.15, kw, KX, 0.5, -3), olb(1.4, 0.5, 0.15, kw, KX, 2.45, -3));
  S.add(olb(1.5, 0.08, 0.3, T(0xffffff), KX, 1.04, -2.95), olb(0.06, 1.2, 0.18, T(0xffffff), KX, 1.6, -3));
  S.add(olb(0.15, 2.7, 6, kw, KX - 3, 1.35, 0), olb(0.15, 2.7, 6, kw, KX + 3, 1.35, 0), olb(6, 0.15, 6, T(0xe8e0d0), KX, 2.72, 0));
  S.add(olb(3.6, 2.7, 0.15, kw, KX - 1.2, 1.35, 3), olb(1.4, 2.7, 0.15, kw, KX + 2.3, 1.35, 3), olb(1.0, 0.6, 0.15, kw, KX + 1.1, 2.4, 3)); // Tuer bei x+1.1
  S.add(olb(1.2, 2.7, 2, basic(0x0c0a08), KX + 1.1, 1.35, 4.1, 0));   // dunkler Flur hinter der Tuer
  S.add(olb(1.6, 0.75, 1.0, T(0x8a5a34), KX - 0.4, 0.375, 0.4), olb(1.0, 0.9, 0.6, T(0xe8e8e8), KX + 2.4, 0.45, -2.5), olb(1.6, 0.9, 0.6, T(0x7a9aba), KX - 2.0, 0.45, -2.5));
  const kl = new THREE.PointLight(0xffd8a0, 2.0, 8, 1.4); kl.position.set(KX, 2.4, 0); S.add(kl);
  const T2 = tower(S, KX - 4, -26, 0.9); // Kirchturm im Fenster
  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), basic(0xcfe0ea)); bgPlane.position.set(KX, 10, -40); S.add(bgPlane);
  // Figuren
  const kid = RG.human({ h: 1.32, kid: true, skin: 0xf4cfa5, top: 0xe47b2f, pants: 0x34405e, hair: 0x6a4327 }); S.add(kid);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshToonMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0.9 })); drop.scale.set(1, 1.5, 0.8); kid.userData.J.head.add(drop);
  const lena = RG.human({ h: 1.36, kid: true, skin: 0xf0c49a, top: 0xf0d040, pants: 0x5a7a9a, hair: 0xb06a2a, hairStyle: 'long', faceExtra: { blush: 1 } }); S.add(lena);
  const hat = strawHat(); hat.position.y = lena.userData.J.headR * 0.85; hat.rotation.x = -0.15; lena.userData.J.head.add(hat);
  const hatG = strawHat(); hatG.position.set(LENA.x + 0.2, 0.02, LENA.z + 0.3); hatG.rotation.set(0.25, 0.6, 0.1); S.add(hatG);
  const oma = RG.human({ h: 1.58, skin: 0xf2cfb0, top: 0x7a4a6a, pants: 0x4a4a5a, hair: 0xe0e0e0, hairStyle: 'bun', faceExtra: { blush: 1 } }); S.add(oma);
  const mf = RG.human({ h: 1.98, skin: 0xd8d2c4, top: 0xefece2, pants: 0xefece2, hair: 0x0c0a08, hairStyle: 'long' }); S.add(mf); const MJ = mf.userData.J;
  MJ.faceMat.color.set(0x2a2420); RG.expr(mf, 'fake');
  const dress = RG.part(new THREE.CylinderGeometry(0.19, 0.62, 1.42, 24, 1, true), T(0xefece2, { side: THREE.DoubleSide }), 0.012); dress.position.y = -0.38; dress.scale.z = 0.85; MJ.hips.add(dress);
  const hr = MJ.headR, veilM = new THREE.MeshToonMaterial({ color: 0xf6f3ea, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const veil = new THREE.Group(); MJ.head.add(veil); const vd = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.22, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), veilM); vd.position.y = hr * 0.08; veil.add(vd);
  const vc = new THREE.Mesh(new THREE.CylinderGeometry(hr * 1.2, hr * 2.6, hr * 5.5, 28, 1, true), veilM); vc.position.y = -hr * 2.6; veil.add(vc);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(hr * 1.05, hr * 0.12, 6, 24), T(0xd0a84a)); wreath.rotation.x = Math.PI / 2 - 0.2; wreath.position.y = hr * 0.75; MJ.head.add(wreath);
  const mEyes = [-1, 1].map(sd => { const e = glow(hr * 0.75, [255, 245, 190]); e.position.set(sd * hr * 0.34, hr * 0.08, hr * 1.05); MJ.head.add(e); return e; });
  const sickle = new THREE.Group(); MJ.handR.add(sickle); sickle.position.y = -0.02; const hdl = RG.part(new THREE.CylinderGeometry(0.018, 0.02, 0.36, 8), T(0x4a2e1a), 0.004); hdl.position.y = -0.14; sickle.add(hdl);
  const bladeM = T(0xd0d4d8, { side: THREE.DoubleSide }); const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.absarc(0.2, 0, 0.2, Math.PI, Math.PI * 0.08, true); bs.absarc(0.2, 0.06, 0.15, Math.PI * 0.12, Math.PI * 0.95, false); bs.lineTo(0, 0); const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.008, bevelEnabled: false }); const blade = RG.part(bg, bladeM, 0.004); blade.position.set(-0.02, -0.32, -0.004); blade.rotation.z = Math.PI * 0.5; sickle.add(blade);
  const glint = glow(0.25, [255, 255, 255]); glint.position.set(0.38, -0.2, 0.02); sickle.add(glint);
  mf.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const dust = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02 + rnd() * 0.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xb89a70, transparent: true, opacity: 0.6 })); d.userData.v = V((rnd() - 0.5) * 0.6, 0.2 + rnd() * 0.5, (rnd() - 0.5) * 0.6); S.add(d); dust.push(d); }
  return { S, BG, hemi, sun, near, cross, sign, kid, drop, lena, hat, hatG, oma, mf, MJ, mEyes, glint, T1, T2, kl, dust, cam: new THREE.PerspectiveCamera(50, 9 / 16, 0.02, 400) };
}
export function build() { return { D: buildWorld() }; }

// ------------------------------------------------------------------ Grundzustand pro Bild
function base(A, t, o = {}) {
  for (const R of [A.kid, A.lena, A.oma, A.mf]) { RG.rest(R); R.visible = false; R.rotation.set(0, 0, 0); R.position.set(0, 0, 0); }
  A.drop.visible = false; A.hatG.visible = false; A.hat.visible = true; A.near.rotation.set(0, 0, 0); A.dust.forEach(d => d.visible = false); A.glint.visible = false;
  const noon = o.noon ?? 0; A.S.background = noon ? A.BG.noon : A.BG.day; A.sun.intensity = L(2.6, 3.3, noon); A.sun.position.set(L(6, 2, noon), 20, L(8, 2, noon)).add(CL); A.hemi.intensity = L(0.85, 1.0, noon);
  A.S.fog.near = o.indoor ? 50 : L(30, 12, noon); A.S.fog.far = L(120, 70, noon);
  A.kid.userData.J.faceMat.color.set(0xffffff); A.oma.userData.J.faceMat.color.set(0xffffff);
  A.T1.bell.rotation.z = 0; A.T2.bell.rotation.z = 0;
}
function show(A, who, pos, ry = 0) { const R = A[who]; R.visible = true; R.position.copy(pos); R.rotation.y = ry; return R; }
function headPos(R) { R.updateMatrixWorld(true); const p = V(0, 0, 0); R.userData.J.head.getWorldPosition(p); return p; }
function handPos(R) { R.updateMatrixWorld(true); const p = V(0, 0, 0); R.userData.J.handR.getWorldPosition(p); return p; }
// Kamera vor ein Gesicht (yaw = Blickrichtung der Figur), d = Abstand
function faceCam(A, R, d = 0.75, side = 0, up = 0.02, f = 32) { const h = headPos(R), ry = R.rotation.y + side; look(A.cam, V(h.x + Math.sin(ry) * d, h.y + up, h.z + Math.cos(ry) * d), V(h.x, h.y - 0.01, h.z)); fov(A.cam, f); }
function talk(R, t, name = 'scared') { RG.expr(R, Math.floor(t * 9) % 2 ? name : 'worried'); }
function kidSweat(A) { const hr = A.kid.userData.J.headR; A.drop.visible = true; A.drop.position.set(hr * 0.78, hr * 0.5, hr * 0.5); }
function mfAt(A, pos, ry = 0, o = {}) { const R = show(A, 'mf', pos, ry); const J = A.MJ; J.shR.rotation.set(-0.15, 0, 0.12); J.elR.rotation.x = -0.2; J.head.rotation.z = o.tilt ?? 0.18; J.chest.rotation.x = o.lean ?? 0; J.neck.rotation.x = o.neck ?? 0;
  A.mEyes.forEach(e => { e.material.opacity = o.eyes ?? 0.8; }); return R; }
// Kinder auf der Lichtung beim Arbeiten (hacken)
function kids(A, t, o = {}) { const K = show(A, 'kid', KID, o.kidRy ?? -0.25); RG.expr(K, o.kidExpr || 'neutral'); if (o.work) { const J = K.userData.J; const w = Math.sin(t * 4); J.shL.rotation.x = J.shR.rotation.x = -0.9 + w * 0.4; J.elL.rotation.x = J.elR.rotation.x = -0.6; J.chest.rotation.x = 0.2; }
  if (o.lena !== false) { const Ln = show(A, 'lena', LENA, o.lenaRy ?? 0.35); RG.expr(Ln, o.lenaExpr || 'happy'); if (o.work) { const J = Ln.userData.J, w = Math.sin(t * 4 + 1.5); J.shL.rotation.x = J.shR.rotation.x = -0.9 + w * 0.4; J.elL.rotation.x = J.elR.rotation.x = -0.6; J.chest.rotation.x = 0.2; } } return K; }

// ------------------------------------------------------------------ 2D-Bausteine
function shimmer(g, t, amt = 3, y0 = 600) { for (let y = y0; y < CH; y += 6) { const dx = Math.sin(y * 0.045 + t * 9) * amt * (0.4 + (y - y0) / (CH - y0)); g.drawImage(g.canvas, 0, y, CW, 6, dx, y, CW, 6); } }
function pill(g, txt, y, col = '#e9b949', bg = 'rgba(14,14,18,.88)', k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); g.font = '800 26px Montserrat'; const w = g.measureText(txt).width + 44; g.beginPath(); g.roundRect(CW / 2 - w / 2, y - 22, w, 44, 10); g.fillStyle = bg; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, CW / 2, y + 1); g.restore(); }
function sticker(g, txt, k, y = 1360) { if (k <= 0) return; const s = back(clamp(k / 0.3)); g.save(); g.translate(CW / 2, y); g.rotate(-0.02); g.scale(s, s); g.font = '800 30px Montserrat'; const w = g.measureText(txt).width + 120;
  g.beginPath(); g.roundRect(-w / 2, -36, w, 72, 14); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#e3262b'; g.stroke(); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, -26, 2); g.font = '400 44px Anton'; g.fillText('👉', w / 2 - 50, 2); g.restore(); }
function hazard(g, title, lines, k, y = 760) { if (k <= 0) return; const s = back(clamp(k / 0.35)); g.save(); g.translate(CW / 2, y); g.rotate(-0.05); g.scale(s, s); const w = 860, h = 120 + lines.length * 74;
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillStyle = '#111'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowBlur = 0; g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
  for (const yy of [-h / 2, h / 2 - 34]) { g.fillStyle = '#f5c518'; g.fillRect(-w / 2, yy, w, 34); g.fillStyle = '#111'; for (let x = -w / 2 - 40; x < w / 2; x += 50) { g.beginPath(); g.moveTo(x, yy + 34); g.lineTo(x + 25, yy + 34); g.lineTo(x + 50, yy); g.lineTo(x + 25, yy); g.fill(); } } g.restore();
  g.fillStyle = '#f5c518'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.beginPath(); g.roundRect(-150, -h / 2 + 46, 300, 46, 8); g.fill(); g.fillStyle = '#111'; g.fillText(title, 0, -h / 2 + 70);
  g.fillStyle = '#fff'; g.font = '400 64px Anton'; lines.forEach((l, i) => g.fillText(l, 0, -h / 2 + 140 + i * 74)); g.restore(); }
function bigNum(g, txt, k) { if (k <= 0) return; const s = L(1.8, 1, easeOut(clamp(k / 0.25))); g.save(); g.globalAlpha = clamp(1.2 - k * 0.4); g.translate(CW / 2, 560); g.scale(s, s); g.font = '400 300px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 20; g.strokeStyle = '#000'; g.strokeText(txt, 0, 0); g.fillStyle = '#fff'; g.fillText(txt, 0, 0); g.restore(); }
const segT = (sh, i, o = 0) => sh.segs[i] ? sh.segs[i].s + o : 1e9;

function heatGrade(g, k = 1) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${0.45 * k})`; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(232,208,150,${k})`; g.fillRect(0, 0, CW, CH);
  const vg = g.createRadialGradient(CW / 2, CH * 0.45, CH * 0.2, CW / 2, CH * 0.5, CH * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(40,20,0,${0.6 * k})`); g.globalCompositeOperation = 'source-over'; g.fillStyle = vg; g.fillRect(0, 0, CW, CH); g.restore(); }
// ------------------------------------------------------------------ Shots
export const SHOTS = {
  summer(W, p, t) { const A = W.D; base(A, t); kids(A, t, { work: true }); look(A.cam, lerpV(V(7, 2.6, 6), V(5.5, 2.0, 4.0), ease(p)), V(-1, 0.6, -8)); fov(A.cam, 55);
    return { world: A, vig: 0.35, post2d: g => { shimmer(g, t, 2); pill(g, 'SPREEWALD · 32 °C', 150, '#e9b949', 'rgba(14,14,18,.88)', p * 4); } }; },
  field(W, p, t) { const A = W.D; base(A, t); kids(A, t, { work: true }); look(A.cam, lerpV(V(0.6, 1.5, -1.4), V(0.4, 1.3, -2.1), ease(p)), V(0.3, 0.8, -5.2)); fov(A.cam, 50); return { world: A, vig: 0.35, post2d: g => shimmer(g, t, 1.5, 900) }; },
  oma(W, p, t) { const A = W.D; base(A, t); const O = show(A, 'oma', V(L(4.5, 7.5, p), 0, 1.2), Math.PI / 2 + 0.4); RG.walk(O, t * 6, 0.8); const J = O.userData.J; J.shL.rotation.set(-2.6, 0, -0.3 + Math.sin(t * 8) * 0.25); RG.expr(O, 'happy');
    kids(A, t, { lena: false, kidRy: 2.2 }); look(A.cam, V(1.0, 1.4, -2.6), V(5.5, 1.1, 1.0)); fov(A.cam, 45); return { world: A, vig: 0.35, post2d: g => pill(g, 'OMA IM DORF · BIS 13:00', 150, '#e9b949', 'rgba(14,14,18,.88)', p * 4) }; },
  netz(W, p, t) { const A = W.D; base(A, t); const K = kids(A, t, { lena: false, kidRy: 0.2, kidExpr: 'worried' }); const J = K.userData.J; J.shR.rotation.set(-1.1, 0, 0.2); J.elR.rotation.x = -1.3; J.head.rotation.x = 0.25; RG.expr(K, 'worried', { lookY: -0.7 });
    faceCam(A, K, 0.9, 0.3, -0.05, 34); return { world: A, vig: 0.5, post2d: g => { pill(g, '✕  KEIN NETZ', 150, '#ff4040', 'rgba(14,14,18,.9)', p * 5); } }; },
  cross(W, p, t) { const A = W.D; base(A, t); kids(A, t, { work: true }); const c = A.cross.position; look(A.cam, lerpV(V(-1.6, 1.4, 0.8), V(-2.6, 1.3, -1.3), ease(p)), V(c.x, 1.25, c.z)); fov(A.cam, 45); return { world: A, vig: 0.45 }; },
  rule_a(W, p, t) { const A = W.D; base(A, t); const K = kids(A, t, { lena: false, kidRy: -0.6, kidExpr: 'worried' }); RG.expr(K, 'worried', { lookX: -0.6 }); faceCam(A, K, L(0.85, 0.7, p), 0.15, 0.0, 34); return { world: A, vig: 0.5 }; },
  noon(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { work: p < 0.5, kidRy: Math.PI, lenaRy: Math.PI }); look(A.cam, lerpV(V(0.2, 1.6, -1.2), V(0.3, 1.5, -2.0), ease(p)), V(0.5, 1.2, -14)); fov(A.cam, 55);
    return { world: A, vig: 0.4, post2d: g => shimmer(g, t, 4, 500) }; },
  someone(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: Math.PI }); mfAt(A, V(2.4, -0.15, -17), 0, { eyes: 0.4 }); look(A.cam, V(-0.2, 1.3, -2.4), V(2.0, 1.3, -17)); fov(A.cam, L(40, 30, ease(p)));
    return { world: A, vig: 0.5, post2d: g => shimmer(g, t, 5, 500) }; },
  white(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); mfAt(A, V(2.2, -0.1, -14.5), 0, { eyes: 0.7 }); const h = headPos(A.mf); look(A.cam, V(0.5, 1.4, -3.0), V(h.x, h.y - L(0.6, 0.1, ease(p)), h.z)); fov(A.cam, L(11, 7, ease(p)));
    return { world: A, vig: 0.55, post2d: g => shimmer(g, t, 6, 300) }; },
  sickle(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); mfAt(A, V(2.0, -0.1, -13), 0); A.MJ.shR.rotation.set(-1.0, 0, 0.35); A.MJ.elR.rotation.x = -0.9; A.glint.visible = true; A.glint.scale.setScalar(0.25 + Math.max(0, Math.sin(t * 5)) * 0.5); const h = handPos(A.mf);
    look(A.cam, lerpV(V(h.x + 0.5, h.y + 0.15, h.z + 1.5), V(h.x + 0.35, h.y + 0.05, h.z + 1.0), ease(p)), V(h.x + 0.05, h.y - 0.2, h.z)); fov(A.cam, 42); return { world: A, vig: 0.6 }; },
  lacht(W, p, t, sh) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: -0.4, lenaExpr: 'happy' }); const Ln = A.lena; Ln.userData.J.head.rotation.x = -0.15 + Math.abs(Math.sin(t * 9)) * 0.08; Ln.userData.J.chest.rotation.x = -0.1; Ln.userData.J.shL.rotation.set(-0.5, 0, -0.8); Ln.userData.J.elL.rotation.x = -1.6;
    faceCam(A, Ln, 0.95, 0.2, 0.0, 34); return { world: A, vig: 0.4 }; },
  closer(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: Math.PI, lenaExpr: 'neutral', kidExpr: 'scared' }); const q = Math.floor(t * 2.2) % 2;
    const M = mfAt(A, V(0.9, 0, L(-9.2, -6.7, p)), -0.1); RG.walk(M, t * 2.2, 0.25 * q); look(A.cam, V(3.2, 2.0, -2.2), V(0.6, 0.3, -6.2)); fov(A.cam, 52);
    return { world: A, vig: 0.55, post2d: g => { shimmer(g, t, 3, 800); pill(g, 'KEIN SCHATTEN', 150, '#ff4040', 'rgba(14,14,18,.9)', (p - 0.45) * 5); } }; },
  asks(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: Math.PI - 0.3, lenaExpr: 'neutral', kidExpr: 'scared' }); mfAt(A, V(LENA.x + 0.25, -0.05, LENA.z - 1.0), Math.PI * 0.05, { lean: L(0, 0.45, ease(p)), tilt: 0.35, neck: 0.3 });
    look(A.cam, V(LENA.x - 1.7, 1.45, LENA.z + 2.4), V(LENA.x + 0.1, 1.2, LENA.z - 0.4)); fov(A.cam, 50); return { world: A, vig: 0.55 }; },
  eyes(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: -0.3 }); const Ln = A.lena; RG.expr(Ln, 'neutral', { lookY: p < 0.55 ? 0.95 : 0, lookX: p < 0.55 ? 0.4 : 0, brow: -0.15, by: 0.08 }); Ln.userData.J.head.rotation.z = p < 0.55 ? 0.12 : 0;
    faceCam(A, Ln, 0.8, 0.15, 0.0, 34); return { world: A, vig: 0.5 }; },
  rustle(W, p, t, sh) { const A = W.D, dt = t - sh.s; base(A, t, { noon: 1 }); kids(A, t, { kidRy: Math.PI, lenaRy: Math.PI, lenaExpr: 'scared' }); A.lena.visible = dt < 0.9; A.near.rotation.set(Math.sin(t * 31) * 0.06, 0, Math.sin(t * 27) * 0.08);
    look(A.cam, V(LENA.x - 1.2, 1.1, LENA.z + 2.0), V(LENA.x, 0.9, LENA.z)); fov(A.cam, 45); const black = dt > 0.9 && dt < 1.25; return { world: A, vig: 0.6, post2d: g => { if (black) { g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); } }, shake: dt > 0.85 && dt < 1.5 ? 0.008 : 0.002 }; },
  gone(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); kids(A, t, { lena: false, kidRy: Math.PI + 0.5, kidExpr: 'scared' }); A.near.rotation.set(Math.sin(t * 9) * 0.02 * (1 - p), 0, 0); look(A.cam, V(-0.9, 1.5, -2.2), V(LENA.x, 0.6, LENA.z)); fov(A.cam, 48); return { world: A, vig: 0.5, post2d: g => shimmer(g, t, 3, 700) }; },
  hat(W, p, t, sh) { const A = W.D; base(A, t, { noon: 1 }); A.hatG.visible = true; const h = A.hatG.position; look(A.cam, lerpV(V(h.x + 0.6, 0.6, h.z + 0.9), V(h.x + 0.4, 0.45, h.z + 0.6), ease(p)), V(h.x, 0.05, h.z)); fov(A.cam, 45);
    return { world: A, vig: 0.55, post2d: g => sticker(g, 'Folg, sonst fragt sie dich als Nächstes', (t - sh.s - 0.6)) }; },
  talk(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI }); talk(K, t); kidSweat(A); faceCam(A, K, L(0.75, 0.6, p), 0, 0.0, 34); return { world: A, vig: 0.55 }; },
  t1220(W, p, t, sh) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI, kidExpr: 'scared' }); RG.expr(K, 'scared', { lookY: 0.6 }); const M = mfAt(A, V(KID.x + 0.1, 0, KID.z - 0.85), 0, { lean: 0.25, tilt: 0.3, neck: 0.35, eyes: 1 });
    const s1 = segT(sh, 1); const h = headPos(M); if (t < s1) look(A.cam, V(KID.x - 0.45, 1.25, KID.z + 0.9), V(h.x, h.y - 0.25, h.z)); else { const k = ease(clamp((t - s1) / 2.5)); look(A.cam, lerpV(V(KID.x - 0.3, 1.35, KID.z + 0.3), V(h.x - 0.05, h.y + 0.0, h.z + 0.75), k), V(h.x, h.y, h.z)); }
    fov(A.cam, 45); return { world: A, vig: 0.65, shake: t > s1 ? 0.001 : 0 }; },
  tell(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI }); talk(K, t); kidSweat(A); mfAt(A, V(KID.x + 0.1, 0, KID.z - 0.85), 0, { lean: 0.25, tilt: 0.3, neck: 0.35 }); faceCam(A, K, 0.85, 0.5, 0.05, 36); return { world: A, vig: 0.6 }; },
  t1240(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI }); talk(K, t * 0.6, 'scared'); kidSweat(A); A.drop.position.y -= p * 0.12; faceCam(A, K, L(0.62, 0.5, p), 0, -0.02, 32); return { world: A, vig: 0.65 }; },
  scrape(W, p, t) { const A = W.D, dt = t; base(A, t, { noon: 1 }); const M = mfAt(A, V(KID.x + 0.1 + p * 0.3, 0, KID.z - 0.85), 0.3, { lean: 0.5, tilt: 0.3 }); const J = A.MJ; J.shR.rotation.set(0.3, 0, 0.15); J.elR.rotation.x = 0;
    const h = handPos(A.mf); A.dust.forEach((d, i) => { const tt = ((t * 1.3 + i * 0.13) % 1); d.visible = true; d.position.set(h.x + 0.3 + d.userData.v.x * tt, 0.02 + d.userData.v.y * tt * (1 - tt) * 2, h.z + d.userData.v.z * tt); d.material.opacity = 0.6 * (1 - tt); });
    look(A.cam, V(h.x + 1.0, 0.55, h.z + 1.1), V(h.x + 0.1, 0.25, h.z)); fov(A.cam, 45); return { world: A, vig: 0.65 }; },
  t1258(W, p, t) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI }); RG.expr(K, 'scared', { pup: 0.4 }); kidSweat(A); const M = mfAt(A, V(KID.x + 0.1, 0, KID.z - 0.7), 0, { lean: 0.35, tilt: 0.4, neck: 0.45, eyes: 1 });
    const kh = headPos(K); look(A.cam, V(kh.x + 0.85, kh.y + 0.15, kh.z - 0.75), kh); fov(A.cam, 42); return { world: A, vig: 0.7, shake: 0.0015 }; },
  count(W, p, t, sh) { const A = W.D; base(A, t, { noon: 1 }); const K = kids(A, t, { lena: false, kidRy: Math.PI }); talk(K, t * 0.8, 'scared'); kidSweat(A); faceCam(A, K, 0.6, -0.2, 0, 32);
    const d = sh.segs[0].e - sh.segs[0].s, s0 = sh.segs[0].s, beats = [0.38, 0.6, 0.8].map(f => s0 + d * f); return { world: A, vig: 0.65, post2d: g => { beats.forEach((b, i) => { if (t > b && (i === 2 || t < beats[i + 1])) bigNum(g, String(i + 1), t - b); }); } }; },
  bell(W, p, t, sh) { const A = W.D, dt = t - sh.s; base(A, t, { noon: 0.6 }); A.T1.bell.rotation.z = Math.sin(t * 3) * 0.5; const tw = A.T1.G.position; look(A.cam, lerpV(V(-12, 6, -40), V(-15, 9, -48), ease(p)), V(tw.x, 12, tw.z)); fov(A.cam, 45);
    return { world: A, vig: 0.4, flash: dt < 0.12 ? 0.6 * (1 - dt / 0.12) : 0, post2d: g => bigNum(g, '13:00', dt - 0.1) }; },
  gone2(W, p, t) { const A = W.D; base(A, t); kids(A, t, { lena: false, kidRy: Math.PI, kidExpr: 'worried' }); look(A.cam, V(-1.6, 1.6, -1.8), V(0.5, 0.8, -9)); fov(A.cam, 50); return { world: A, vig: 0.4 }; },
  run(W, p, t) { const A = W.D; base(A, t); const K = show(A, 'kid', lerpV(V(0, 0, -3.5), V(4.5, 0, 3.0), p), Math.PI * 0.82 - Math.PI); K.rotation.y = Math.atan2(4.5, 6.5); RG.walk(K, t * 13, 1.3); RG.expr(K, 'scared'); K.userData.J.chest.rotation.x = 0.25;
    const k = K.position; look(A.cam, V(k.x + 2.2, 1.4, k.z + 1.2), V(k.x, 0.8, k.z)); fov(A.cam, 50); return { world: A, vig: 0.45, shake: 0.003 }; },
  kitchen(W, p, t) { const A = W.D; base(A, t, { indoor: 1 }); const O = show(A, 'oma', V(KX + 0.9, 0, -1.6), -0.3); RG.expr(O, p < 0.5 ? 'happy' : 'worried'); const K = show(A, 'kid', V(KX - 0.4, 0, 1.3), Math.PI - 0.35); talk(K, t, 'scared');
    K.userData.J.shL.rotation.set(-0.6, 0, -0.5 + Math.sin(t * 6) * 0.2); K.userData.J.elL.rotation.x = -1.0; look(A.cam, V(KX - 2.2, 1.45, 2.2), V(KX + 0.3, 1.0, -0.4)); fov(A.cam, 50); return { world: A, vig: 0.4 }; },
  pale(W, p, t) { const A = W.D; base(A, t, { indoor: 1 }); const O = show(A, 'oma', V(KX + 0.9, 0, -1.6), -0.3); RG.expr(O, 'scared', { pup: 0.5 }); O.userData.J.faceMat.color.setRGB(L(1, 0.82, p), L(1, 0.88, p), L(1, 0.98, p)); faceCam(A, O, L(0.9, 0.7, p), 0, 0.02, 32); return { world: A, vig: 0.55 }; },
  point(W, p, t) { const A = W.D; base(A, t, { indoor: 1 }); const O = show(A, 'oma', V(KX + 0.5, 0, -1.4), Math.PI); RG.expr(O, 'scared'); const J = O.userData.J; J.shR.rotation.set(-1.6 - p * 0.2, 0, 0.25); J.elR.rotation.x = -0.1; show(A, 'kid', V(KX - 0.5, 0, -0.8), Math.PI - 0.3);
    look(A.cam, V(KX + 0.2, 1.5, 1.4), V(KX - 0.6, 2.4, -26)); fov(A.cam, 50); return { world: A, vig: 0.45 }; },
  tower(W, p, t, sh) { const A = W.D; base(A, t, { indoor: 1 }); const c = V(0, 0, 0); A.T2.cf.getWorldPosition(c); look(A.cam, lerpV(V(c.x + 0.3, c.y - 0.6, c.z + 5), V(c.x + 0.1, c.y - 0.1, c.z + 2.4), ease(p)), c); fov(A.cam, 40);
    return { world: A, vig: 0.6, post2d: g => { pill(g, 'STEHT SEIT JAHREN STILL', 150, '#ff4040', 'rgba(14,14,18,.9)', (p - 0.2) * 5); sticker(g, 'Schick das jemandem, der nie still ist', (t - sh.s - 0.8)); } }; },
  behind(W, p, t, sh) { const A = W.D, s1 = segT(sh, 1); base(A, t, { indoor: 1 }); A.kl.intensity = L(2, 0.6, p); const K = show(A, 'kid', V(KX + 0.6, 0, 1.4), Math.PI); RG.expr(K, 'scared', { lookX: 0.5 }); kidSweat(A);
    const M = mfAt(A, V(KX + 1.1, 0, L(3.9, 2.9, sm(0.1, 0.6, p))), Math.PI, { lean: 0.15, tilt: 0.35, eyes: 1 });
    if (t < s1) faceCam(A, K, 1.4, 0.25, 0.1, 42); else { const h = headPos(M), k = easeOut(clamp((t - s1) / 0.35)); look(A.cam, lerpV(V(h.x - 0.3, h.y, h.z - 1.6), V(h.x - 0.05, h.y, h.z - 0.6), k), h); fov(A.cam, 40); }
    const jd = t - s1; return { world: A, vig: 0.75, flash: jd > 0 && jd < 0.1 ? 1 - jd / 0.1 : 0, shake: jd > 0 && jd < 0.6 ? 0.01 * (1 - jd / 0.6) : 0 }; },
};
const NOON = ['noon', 'someone', 'white', 'sickle', 'lacht', 'closer', 'asks', 'eyes', 'rustle', 'gone', 'hat', 'talk', 't1220', 'tell', 't1240', 'scrape', 't1258', 'count'];
for (const k of NOON) { const f = SHOTS[k]; SHOTS[k] = (...a) => { const r = f(...a); const p2 = r.post2d; r.post2d = (g, p, t) => { heatGrade(g, 1); if (p2) p2(g, p, t); }; return r; }; }
for (const k of ['behind', 'tower', 'pale']) { const f = SHOTS[k]; SHOTS[k] = (...a) => { const r = f(...a); const p2 = r.post2d; r.post2d = (g, p, t) => { heatGrade(g, 0.6); if (p2) p2(g, p, t); }; return r; }; }
SHOTS._billboard = () => {}; SHOTS._shake = shake;

// ------------------------------------------------------------------ 2D-Szenen
let ART = null; const art = () => ART || (ART = C.mittagsfrauArt(1024, 1536));
function title(g, p, t, sh) { const dt = t - sh.s; g.fillStyle = '#0c0b08'; g.fillRect(0, 0, CW, CH);
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, 0, 0, CH); lg.addColorStop(0, 'rgba(255,230,160,.35)'); lg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(CW / 2 - 60, 0); g.lineTo(CW / 2 + 60, 0); g.lineTo(CW / 2 + 460, CH); g.lineTo(CW / 2 - 460, CH); g.fill(); g.restore();
  const s = L(1.12, 1.0, easeOut(clamp(dt / 0.6))) + p * 0.04; g.save(); g.translate(CW / 2, 820); g.scale(s, s); g.drawImage(art(), -470, -700, 940, 1410); g.restore();
  const k = easeOut(clamp((dt - 0.15) / 0.3)); g.save(); g.globalAlpha = k; g.font = '400 140px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#000';
  const a = 'MITTAGS', b = 'FRAU', wa = g.measureText(a).width, wb = g.measureText(b).width, x0 = CW / 2 - (wa + wb) / 2; g.textAlign = 'left'; g.strokeText(a + b, x0, 1250); g.fillStyle = '#fff'; g.fillText(a, x0, 1250); g.fillStyle = '#e3262b'; g.fillText(b, x0 + wa, 1250);
  g.font = '400 56px Anton'; g.globalAlpha = clamp((dt - 0.9) * 4); const c1 = 'AUS DEM ', c2 = 'SPREEWALD', w1 = g.measureText(c1).width, w2 = g.measureText(c2).width, x1 = CW / 2 - (w1 + w2) / 2; g.strokeText(c1 + c2, x1, 1360); g.fillStyle = '#fff'; g.fillText(c1, x1, 1360); g.fillStyle = '#e3262b'; g.fillText(c2, x1 + w1, 1360); g.restore();
  return { vig: 0.6 }; }
const SIGN_BG = (g, t) => { const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#7a5634'); gr.addColorStop(1, '#4a3018'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); g.strokeStyle = 'rgba(30,15,5,.35)'; g.lineWidth = 6; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(0, 20 + i * 48); g.bezierCurveTo(300, i * 48, 700, 40 + i * 48, CW, 12 + i * 48); g.stroke(); } };
function signScene(g, p, t, sh) { SIGN_BG(g, t); const two = sh.id === 'sign2', lines = [['WER MIT IHR SPRICHT,', 'BEHÄLT DEN KOPF.'], ['WER SCHWEIGT,', 'VERLIERT IHN.']];
  const s = 1 + p * 0.05; g.save(); g.translate(CW / 2, 820); g.scale(s, s); g.rotate(-0.03); g.font = '400 92px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ls, i) => { if (i === 1 && !two) return; const k = i === (two ? 1 : 0) ? easeOut(clamp((t - sh.s) / 0.4)) : 1; g.globalAlpha = k; ls.forEach((l, j) => { const y = -240 + i * 330 + j * 110; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(l, 3, y + 4); g.fillStyle = '#2a1608'; g.fillText(l, 0, y); }); });
  if (two) { const k = clamp((t - sh.s - 0.5) / 0.6); g.globalAlpha = 1; g.strokeStyle = '#c8201e'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-300, 250); g.lineTo(-300 + 600 * k, 250 + Math.sin(k * 9) * 4); g.stroke(); }
  g.restore(); return { vig: 0.6 }; }
function ruleCard(g, p, t, sh) { SIGN_BG(g, t); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, CW, CH); hazard(g, 'REGEL NR. 1', ['ANTWORTE IHR,', 'BIS DIE GLOCKE', 'EINS SCHLÄGT'], (t - sh.s - 0.15), 820); return { vig: 0.6 }; }
function redMF(g, p, t) { const s = g.createLinearGradient(0, 0, 0, CH); s.addColorStop(0, '#2a0405'); s.addColorStop(0.55, '#8a1a16'); s.addColorStop(0.8, '#c8601f'); s.addColorStop(1, '#1a0203'); g.fillStyle = s; g.fillRect(0, 0, CW, CH);
  g.fillStyle = '#3a0607'; for (let i = 0; i < 160; i++) { const x = (i * 37) % CW, h = 120 + (i * 53) % 90; g.fillRect(x, 1700 - h, 3, h); } g.fillRect(0, 1700, CW, CH - 1700);
  const hh = 2400, top = L(-hh + 2000, 120, ease(p)); g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 50; g.drawImage(art(), CW / 2 - hh / 3, top, hh * 2 / 3, hh); g.restore(); return { vig: 0.85, tint: 0.15 }; }
function question(g, p, t) { g.fillStyle = '#0e0c08'; g.fillRect(0, 0, CW, CH); g.save(); g.globalAlpha = 0.35; const s = 1 + Math.sin(t * 1.5) * 0.02; g.translate(CW / 2, 1350); g.scale(s, s); g.drawImage(art(), -400, -600, 800, 1200); g.restore();
  const k = easeOut(clamp(p / 0.12)); g.save(); g.globalAlpha = k; g.font = '400 100px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#000';
  for (const [l, y, c] of [['HÄTTEST DU', 280, '#fff'], ['WEITERGEREDET?', 390, '#ff2b4a']]) { g.strokeText(l, CW / 2, y); g.fillStyle = c; g.fillText(l, CW / 2, y); } g.restore();
  for (const [x, txt, col, d] of [[CW / 2 - 220, 'JA', '#3fd07a', 0.25], [CW / 2 + 220, 'NEIN', '#ff3b3b', 0.32]]) { const b = back(clamp((p - d) / 0.15)); if (b <= 0) continue; g.save(); g.translate(x, 620); g.scale(b, b); g.beginPath(); g.roundRect(-170, -70, 340, 140, 28); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; g.fillStyle = '#0c0c10'; g.font = '400 80px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); g.restore(); }
  const ck = clamp((p - 0.45) / 0.15); if (ck > 0) { g.save(); g.globalAlpha = ck; g.fillStyle = '#fff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('👇  SCHREIB ES IN DIE KOMMENTARE', CW / 2, 830); g.restore(); }
  return { vig: 0.5 }; }
function sickle2d(g, p, t) { const A = art(); g.fillStyle = '#2a2014'; g.fillRect(0, 0, CW, CH); const s = L(3.2, 3.6, ease(p)); g.save(); g.translate(CW / 2, CH * 0.45); g.scale(s, s); g.drawImage(A, -850, -640); g.restore();
  heatGrade(g, 1); const gl = Math.max(0, Math.sin(t * 4 - 1)); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(CW * 0.62, CH * 0.33, 1, CW * 0.62, CH * 0.33, 260 * gl + 1); gr.addColorStop(0, 'rgba(255,255,240,.95)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = `rgba(255,255,255,${0.8 * gl})`; g.lineWidth = 5; g.beginPath(); g.moveTo(CW * 0.62 - 180 * gl, CH * 0.33); g.lineTo(CW * 0.62 + 180 * gl, CH * 0.33); g.moveTo(CW * 0.62, CH * 0.33 - 180 * gl); g.lineTo(CW * 0.62, CH * 0.33 + 180 * gl); g.stroke(); g.restore(); return { vig: 0.7 }; }
function scrape2d(g, p, t) { // trockene, rissige Erde; Sichelspitze zieht eine Furche, Staub
  const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#7a5a34'); gr.addColorStop(1, '#4a3418'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = 'rgba(30,18,6,.6)'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = hsh(i) * CW, y = hsh(i + 7) * CH; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hsh(i + 2) - 0.5) * 220, y + (hsh(i + 3) - 0.5) * 220); g.lineTo(x + (hsh(i + 4) - 0.5) * 300, y + (hsh(i + 5) - 0.5) * 300); g.stroke(); }
  const tipX = L(CW * 0.15, CW * 0.8, ease(p)), tipY = 1050 + Math.sin(p * 9) * 8; g.strokeStyle = 'rgba(20,10,2,.85)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(CW * 0.1, 1060); g.quadraticCurveTo((CW * 0.1 + tipX) / 2, 1040, tipX, tipY); g.stroke();
  for (let i = 0; i < 26; i++) { const a = hsh(i) * Math.PI, r = ((t * 2 + hsh(i + 9)) % 1) * 160; g.fillStyle = `rgba(200,170,120,${0.6 * (1 - r / 160)})`; g.beginPath(); g.arc(tipX - 40 - Math.cos(a) * r, tipY - Math.sin(a) * r * 0.8, 6 + hsh(i) * 8, 0, 7); g.fill(); }
  g.save(); g.translate(tipX, tipY); g.rotate(-0.35); g.scale(2.6, 2.6); g.drawImage(art(), -1000, -520); g.restore(); heatGrade(g, 1); return { vig: 0.75, shake: 0.002 }; }
export const TWO = { sickle2d, scrape2d, title, sign: signScene, rulecard: ruleCard, red_mf: redMF, question };
