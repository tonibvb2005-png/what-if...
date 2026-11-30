// Echte 3D-Cartoonfiguren (statt flacher Sprites): Toon-Shading + schwarze Kontur, Gelenke zum Posieren
import * as THREE from 'three';

const grad = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
const OUT = new THREE.MeshBasicMaterial({ color: 0x1c1512, side: THREE.BackSide });
// Mesh + Kontur (inverted hull)
export function part(geo, mat, outline = 0.012) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
  if (outline) { geo.computeBoundingSphere(); const o = new THREE.Mesh(geo, OUT); const r = geo.boundingSphere.radius; o.scale.setScalar(1 + outline / Math.max(r, 0.02)); o.position.copy(m.position); g.add(o); } g.userData.mesh = m; return g; }
function cap(r, len, mat, ol) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, -len / 2 - r, 0); return part(g, mat, ol); } // haengt am oberen Ende
function faceTex(draw) { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Gesichtstextur: nur Haut + Mund (+ Wangen). Augen und Brauen sind echte 3D-Teile (siehe expr()).
// Vorderseite der Kopfkugel liegt bei u = 0.25 (x = 256), Mund bei y ~ 330
export function faceCanvas(skin, kind = 'neutral', extra = {}) { return faceTex(g => { g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
  const cx = 256, my = 330, OL = '#1c1512'; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = OL;
  const lip = extra.lips ? '#b8485a' : OL;
  if (kind === 'neutral') { g.lineWidth = 9; g.strokeStyle = lip; g.beginPath(); g.moveTo(cx - 34, my - 4); g.quadraticCurveTo(cx, my + 14, cx + 34, my - 4); g.stroke(); }
  else if (kind === 'happy') { g.fillStyle = '#5a1a1e'; g.beginPath(); g.moveTo(cx - 50, my - 12); g.quadraticCurveTo(cx, my - 2, cx + 50, my - 12); g.quadraticCurveTo(cx, my + 60, cx - 50, my - 12); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - 50, my - 14, 100, 14); g.fillStyle = '#d8606a'; g.beginPath(); g.ellipse(cx, my + 32, 26, 14, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 7; g.strokeStyle = lip; g.beginPath(); g.moveTo(cx - 50, my - 12); g.quadraticCurveTo(cx, my - 2, cx + 50, my - 12); g.quadraticCurveTo(cx, my + 60, cx - 50, my - 12); g.stroke(); }
  else if (kind === 'scared') { g.fillStyle = '#3a0e10'; g.beginPath(); g.ellipse(cx, my + 10, 26, 36, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - 30, my - 30, 60, 12); g.fillStyle = '#c8505a'; g.beginPath(); g.ellipse(cx, my + 40, 20, 12, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 7; g.strokeStyle = lip; g.beginPath(); g.ellipse(cx, my + 10, 26, 36, 0, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(60,30,20,.35)'; g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 40, my - 40); g.quadraticCurveTo(cx + sd * 52, my - 10, cx + sd * 44, my + 22); g.stroke(); } }
  else if (kind === 'fake') { // viel zu breites Grinsen, bis zu den Wangen
    const w = 112; g.fillStyle = '#2a0808'; g.beginPath(); g.moveTo(cx - w, my - 30); g.quadraticCurveTo(cx, my + 5, cx + w, my - 30); g.quadraticCurveTo(cx, my + 70, cx - w, my - 30); g.fill();
    g.save(); g.clip(); g.fillStyle = '#f4efe6'; for (let i = -9; i <= 9; i++) { const x = cx + i * 12.4, yt = my - 22 + Math.pow(Math.abs(i) / 9, 2) * -10 + 12; g.fillRect(x - 5.5, yt - 14, 11, 20); const yb = my + 32 - Math.pow(Math.abs(i) / 9, 2) * 26; g.fillRect(x - 5, yb, 10, 16); } g.restore();
    g.lineWidth = 7; g.strokeStyle = lip; g.beginPath(); g.moveTo(cx - w, my - 30); g.quadraticCurveTo(cx, my + 5, cx + w, my - 30); g.quadraticCurveTo(cx, my + 70, cx - w, my - 30); g.stroke();
    g.strokeStyle = 'rgba(80,30,30,.45)'; g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (w + 2), my - 32); g.quadraticCurveTo(cx + sd * (w + 14), my - 52, cx + sd * (w + 6), my - 70); g.stroke(); } }
  if (extra.blush && kind !== 'fake') { g.fillStyle = 'rgba(230,110,110,.32)'; g.beginPath(); g.ellipse(cx - 92, my - 46, 26, 13, 0, 0, 7); g.ellipse(cx + 92, my - 46, 26, 13, 0, 0, 7); g.fill(); }
  if (kind === 'scared' || kind === 'fake') { g.fillStyle = 'rgba(60,70,110,.18)'; g.beginPath(); g.ellipse(cx - 70, my - 88, 30, 14, 0, 0, 7); g.ellipse(cx + 70, my - 88, 30, 14, 0, 0, 7); g.fill(); } // Augenringe
}); }

// Menschliche Figur. o: { h (Koerpergroesse in m), skin, top, top2, pants, shoes, hair, hairStyle: 'short'|'long'|'bun', face: canvas-texture, coat }
export function human(o = {}) { const s = (o.h || 1.7) / 1.7, kid = !!o.kid; const R = new THREE.Group(); const J = {};
  const mSkin = toon(o.skin || 0xf0c8a0), mTop = toon(o.top || 0xe47b2f), mPants = toon(o.pants || 0x34405e), mShoe = toon(o.shoes || 0x2a2420), mHair = toon(o.hair || 0x5a3a24);
  const hipY = (kid ? 0.78 : 0.92) * s, legL = (kid ? 0.34 : 0.42) * s, legR = 0.065 * s;
  J.hips = new THREE.Group(); J.hips.position.y = hipY; R.add(J.hips);
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R'; const hip = new THREE.Group(); hip.position.x = sd * 0.09 * s; J.hips.add(hip); J['hip' + k] = hip;
    hip.add(cap(legR, legL, mPants)); const knee = new THREE.Group(); knee.position.y = -legL - legR * 0.6; hip.add(knee); J['knee' + k] = knee; knee.add(cap(legR * 0.92, legL * 0.92, mPants));
    const shoe = part(new THREE.SphereGeometry(0.075 * s, 14, 10), mShoe); shoe.scale.set(1, 0.6, 1.6); shoe.position.set(0, -legL - legR * 1.6, 0.04 * s); knee.add(shoe); }
  // Becken verbindet Beine und Oberkoerper, Kniegelenke als Kugeln
  const torsoLen = (kid ? 0.22 : 0.34) * s, torsoR = (kid ? 0.15 : 0.16) * s;
  const pelvis = part(new THREE.SphereGeometry(1, 20, 14), mPants, 0.012); pelvis.scale.set(torsoR * 1.0, legR * 1.9, torsoR * 0.72); pelvis.position.y = legR * 0.4; J.hips.add(pelvis);
  for (const k of ['L', 'R']) { const kn = part(new THREE.SphereGeometry(legR * 0.97, 12, 10), mPants, 0.006); J['knee' + k].add(kn); }
  J.chest = new THREE.Group(); J.hips.add(J.chest);
  const torso = part(new THREE.CapsuleGeometry(torsoR, torsoLen, 8, 18), mTop); torso.scale.set(1, 1, 0.72); torso.position.y = torsoLen / 2 + torsoR * 0.55; J.chest.add(torso);
  if (o.coat) { const cg = new THREE.CylinderGeometry(torsoR * 1.08, torsoR * 1.5, 0.9 * s, 18, 1, true); const coat = part(cg, toon(o.coat, { side: THREE.DoubleSide }), 0.01); coat.scale.z = 0.78; coat.position.y = 0.06 * s; J.chest.add(coat); }
  const shY = torsoLen + torsoR * 1.15;
  J.neck = new THREE.Group(); J.neck.position.y = shY; J.chest.add(J.neck); const nk = part(new THREE.CylinderGeometry(0.05 * s, 0.058 * s, 0.16 * s, 12), mSkin, 0.006); nk.position.y = 0.03 * s; J.neck.add(nk);
  const headR = (kid ? 0.175 : 0.14) * s; J.head = new THREE.Group(); J.head.position.y = 0.06 * s + headR * 0.88; J.neck.add(J.head); J.headR = headR;
  const faceMat = toon(0xffffff, { map: o.face || faceCanvas('#f0c8a0') }); J.faceMat = faceMat;
  const headG = part(new THREE.SphereGeometry(headR, 36, 24), faceMat, 0.01); headG.scale.set(0.95, 1.05, 1); J.head.add(headG);
  for (const sd of [-1, 1]) { const ear = part(new THREE.SphereGeometry(headR * 0.22, 10, 8), mSkin, 0.006); ear.scale.set(0.5, 1, 0.8); ear.position.set(sd * headR * 0.93, -headR * 0.05, 0); J.head.add(ear); }
  const nose = part(new THREE.SphereGeometry(headR * 0.13, 12, 8), mSkin, 0.004); nose.scale.set(0.9, 1, 1.1); nose.position.set(0, -headR * 0.14, headR * 0.98); J.head.add(nose);
  // 3D-Augen: Augapfel, Iris/Pupille (Blickrichtung, Groesse), Oberlid (Oeffnung), Braue (Winkel, Hoehe)
  J.eyes = []; const mWhite = toon(0xfbfaf6), mIris = new THREE.MeshBasicMaterial({ color: o.iris || 0x4a2e1a }), mPup = new THREE.MeshBasicMaterial({ color: 0x0a0806 }), mHi = new THREE.MeshBasicMaterial({ color: 0xffffff }), mLid = toon(o.skin || 0xf0c8a0, { side: THREE.DoubleSide });
  for (const sd of [-1, 1]) { const er = headR * 0.21; const E = new THREE.Group(); E.position.set(sd * headR * 0.34, headR * 0.08, headR * 0.80); J.head.add(E);
    E.add(part(new THREE.SphereGeometry(er, 20, 14), mWhite, 0.004));
    const iris = new THREE.Group(); iris.position.z = er * 0.99; E.add(iris); const ic = new THREE.Mesh(new THREE.CircleGeometry(er * 0.55, 20), mIris); iris.add(ic); const pc = new THREE.Mesh(new THREE.CircleGeometry(er * 0.28, 16), mPup); pc.position.z = 0.0005; iris.add(pc); const hi = new THREE.Mesh(new THREE.CircleGeometry(er * 0.11, 10), mHi); hi.position.set(-er * 0.18, er * 0.2, 0.001); iris.add(hi);
    const lid = part(new THREE.SphereGeometry(er * 1.08, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mLid, 0); E.add(lid);
    const brow = part(new THREE.CapsuleGeometry(headR * 0.045, headR * 0.3, 4, 8), mHair, 0.004); brow.rotation.z = Math.PI / 2; const bG = new THREE.Group(); bG.position.set(sd * headR * 0.34, headR * 0.42, headR * 0.86); bG.add(brow); J.head.add(bG);
    J.eyes.push({ sd, E, iris, lid, brow: bG, er }); }
  // Haare
  const hs = o.hairStyle || 'short'; const capG = new THREE.SphereGeometry(headR * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42); const hairCap = part(capG, mHair, 0.008); hairCap.rotation.x = -0.5; hairCap.position.y = headR * 0.04; J.head.add(hairCap);
  const backG = new THREE.SphereGeometry(headR * 1.05, 24, 16, Math.PI * 0.15, Math.PI * 0.7, 0.2, Math.PI * 0.45); const hb = part(backG, mHair, 0.008); hb.rotation.y = Math.PI; J.head.add(hb);
  if (hs === 'long') { const lg = new THREE.CylinderGeometry(headR * 1.0, headR * 1.25, headR * 3.0, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9); const lh = part(lg, toon(o.hair || 0x5a3a24, { side: THREE.DoubleSide }), 0.006); lh.position.y = -headR * 0.95; J.head.add(lh); }
  if (hs === 'bun') { const bun = part(new THREE.SphereGeometry(headR * 0.4, 14, 10), mHair, 0.006); bun.position.set(0, headR * 0.9, -headR * 0.55); J.head.add(bun); }
  // Arme: Schulter- und Ellbogenkugeln, damit nichts in der Luft haengt
  const armL = (kid ? 0.24 : 0.29) * s, armR = 0.052 * s;
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R'; const sh = new THREE.Group(); sh.position.set(sd * (torsoR * 0.92 + armR * 0.35), shY - 0.04 * s, 0); J.chest.add(sh); J['sh' + k] = sh;
    sh.add(part(new THREE.SphereGeometry(armR * 1.3, 14, 10), mTop, 0.006)); sh.add(cap(armR, armL, mTop)); const el = new THREE.Group(); el.position.y = -armL - armR; sh.add(el); J['el' + k] = el; el.add(part(new THREE.SphereGeometry(armR * 0.98, 12, 10), mTop, 0.006)); el.add(cap(armR * 0.92, armL * 0.85, mTop));
    const hand = part(new THREE.SphereGeometry(armR * 1.3, 14, 10), mSkin, 0.006); hand.scale.set(0.85, 1.15, 0.7); hand.position.y = -armL * 0.85 - armR * 2.3; el.add(hand); J['hand' + k] = hand;
    const th = part(new THREE.CapsuleGeometry(armR * 0.35, armR * 0.6, 4, 6), mSkin, 0.004); th.position.set(-sd * armR * 0.8, -armL * 0.85 - armR * 2.0, armR * 0.3); th.rotation.z = sd * 0.6; el.add(th); }
  J.root = R; R.userData.J = J; R.userData.s = s; R.userData.skinCss = '#' + new THREE.Color(o.skin || 0xf0c8a0).getHexString(); R.userData.faceExtra = o.faceExtra || {}; rest(R); expr(R, 'neutral'); return R; }
export function rest(R) { const J = R.userData.J; for (const sd of ['L', 'R']) { const d = sd === 'L' ? -1 : 1; J['sh' + sd].rotation.set(0, 0, d * 0.08); J['el' + sd].rotation.set(-0.1, 0, 0); J['hip' + sd].rotation.set(0, 0, 0); J['knee' + sd].rotation.set(0, 0, 0); }
  J.chest.rotation.set(0, 0, 0); J.neck.rotation.set(0, 0, 0); J.head.rotation.set(0, 0, 0); J.hips.position.y = J.hips.userData.y0 ?? (J.hips.userData.y0 = J.hips.position.y); }
// Gehen: ph = Phase (rad), amt = Staerke
export function walk(R, ph, amt = 1) { const J = R.userData.J; const sw = Math.sin(ph) * 0.5 * amt;
  J.hipL.rotation.x = sw; J.hipR.rotation.x = -sw; J.kneeL.rotation.x = Math.max(0, -Math.cos(ph)) * 0.7 * amt; J.kneeR.rotation.x = Math.max(0, Math.cos(ph)) * 0.7 * amt;
  J.shL.rotation.x = -sw * 0.8; J.shR.rotation.x = sw * 0.8; J.elL.rotation.x = -0.3 * amt; J.elR.rotation.x = -0.3 * amt; J.hips.position.y = J.hips.userData.y0 + Math.abs(Math.cos(ph)) * 0.03 * amt; }
// Ausdruecke: Mundtextur + Lider + Brauen + Pupillen
const EXPR = { neutral: { lid: -0.22, pup: 1, brow: 0, by: 0, mouth: 'neutral' }, happy: { lid: 0.12, pup: 1, brow: 0.05, by: 0.02, mouth: 'happy' }, scared: { lid: -0.45, pup: 0.55, brow: 0.42, by: 0.1, mouth: 'scared' },
  worried: { lid: -0.3, pup: 0.9, brow: 0.35, by: 0.05, mouth: 'neutral' }, fake: { lid: -0.6, pup: 0.4, brow: -0.05, by: 0.12, mouth: 'fake' }, blink: { lid: 1.6, pup: 1, brow: 0, by: 0, mouth: 'neutral' } };
export function expr(R, name, o = {}) { const J = R.userData.J, e = { ...EXPR[name], ...o }; const U = R.userData;
  U.faces = U.faces || {}; const key = e.mouth; if (!U.faces[key]) U.faces[key] = faceCanvas(U.skinCss, key, U.faceExtra); if (J.faceMat.map !== U.faces[key]) { J.faceMat.map = U.faces[key]; J.faceMat.needsUpdate = true; }
  for (const ey of J.eyes) { ey.lid.rotation.x = e.lid; ey.iris.scale.setScalar(e.pup); ey.iris.position.x = (e.lookX || 0) * ey.er * 0.35; ey.iris.position.y = (e.lookY || 0) * ey.er * 0.35;
    ey.brow.rotation.z = -ey.sd * e.brow; ey.brow.position.y = J.headR * (0.42 + e.by); } }
export function setFace(R, tex) { const J = R.userData.J; J.faceMat.map = tex; J.faceMat.needsUpdate = true; }
