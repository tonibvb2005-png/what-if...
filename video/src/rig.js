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
// Gesicht auf der Kugel liegt bei u = 0.25 (Vorderseite +z): Mittelpunkt x = 256, Augenhoehe y ~ 236
export function faceCanvas(skin, kind = 'neutral', extra = {}) { return faceTex(g => { g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
  const cx = 256, ey = 236, OL = '#1c1512'; g.lineCap = 'round'; g.strokeStyle = OL; g.save(); g.translate(cx, 262); g.scale(1.9, 1.45); g.translate(-cx, -ey);
  const eye = (x, w, h, pupil = 1) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, w, h, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = extra.iris || '#2a1a10'; g.beginPath(); g.arc(x + (extra.look || 0), ey + 2, Math.min(w, h) * 0.62 * pupil, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4 + (extra.look || 0), ey - 4, 3.5, 0, 7); g.fill(); };
  if (kind === 'neutral' || kind === 'scared' || kind === 'happy') {
    const sc = kind === 'scared'; eye(cx - 38, sc ? 21 : 17, sc ? 23 : 19, sc ? 0.55 : 1); eye(cx + 38, sc ? 21 : 17, sc ? 23 : 19, sc ? 0.55 : 1);
    g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 62, ey - (sc ? 40 : 32)); g.lineTo(cx - 20, ey - (sc ? 48 : 36)); g.moveTo(cx + 20, ey - (sc ? 48 : 36)); g.lineTo(cx + 62, ey - (sc ? 40 : 32)); g.stroke();
    if (sc) { g.fillStyle = '#5a2a1e'; g.beginPath(); g.ellipse(cx, ey + 78, 13, 17, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 18, ey + 70); g.quadraticCurveTo(cx, ey + (kind === 'happy' ? 88 : 78), cx + 18, ey + 70); g.stroke(); }
    if (extra.blush) { g.fillStyle = 'rgba(230,110,110,.35)'; g.beginPath(); g.ellipse(cx - 62, ey + 40, 18, 10, 0, 0, 7); g.ellipse(cx + 62, ey + 40, 18, 10, 0, 0, 7); g.fill(); }
    if (extra.lips) { g.strokeStyle = '#b8485a'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 18, ey + 70); g.quadraticCurveTo(cx, ey + 80, cx + 18, ey + 70); g.stroke(); }
  } else if (kind === 'fake') { // gleiches Gesicht – aber das Laecheln ist viel zu breit, Pupillen winzig, Augen weit offen
    eye(cx - 38, 22, 24, 0.32); eye(cx + 38, 22, 24, 0.32); g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 62, ey - 34); g.lineTo(cx - 20, ey - 36); g.moveTo(cx + 20, ey - 36); g.lineTo(cx + 62, ey - 34); g.stroke();
    g.fillStyle = '#2a0c0c'; g.beginPath(); g.moveTo(cx - 92, ey + 52); g.quadraticCurveTo(cx, ey + 82, cx + 92, ey + 52); g.quadraticCurveTo(cx, ey + 128, cx - 92, ey + 52); g.fill(); g.strokeStyle = '#b8485a'; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#f4efe6'; for (let i = -7; i <= 7; i++) { const x = cx + i * 11.5; g.fillRect(x - 5, ey + 62 + Math.abs(i) * -1.2 + (Math.abs(i) > 5 ? -6 : 0), 10, 15); }
    g.strokeStyle = 'rgba(80,30,30,.35)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 94, ey + 50); g.lineTo(cx + s * 112, ey + 34); g.stroke(); }
  } g.restore(); });
}

// Menschliche Figur. o: { h (Koerpergroesse in m), skin, top, top2, pants, shoes, hair, hairStyle: 'short'|'long'|'bun', face: canvas-texture, coat }
export function human(o = {}) { const s = (o.h || 1.7) / 1.7, kid = !!o.kid; const R = new THREE.Group(); const J = {};
  const mSkin = toon(o.skin || 0xf0c8a0), mTop = toon(o.top || 0xe47b2f), mPants = toon(o.pants || 0x34405e), mShoe = toon(o.shoes || 0x2a2420), mHair = toon(o.hair || 0x5a3a24);
  const hipY = (kid ? 0.78 : 0.92) * s, legL = (kid ? 0.34 : 0.42) * s, legR = 0.065 * s;
  J.hips = new THREE.Group(); J.hips.position.y = hipY; R.add(J.hips);
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R'; const hip = new THREE.Group(); hip.position.x = sd * 0.09 * s; J.hips.add(hip); J['hip' + k] = hip;
    hip.add(cap(legR, legL, mPants)); const knee = new THREE.Group(); knee.position.y = -legL - legR * 0.6; hip.add(knee); J['knee' + k] = knee; knee.add(cap(legR * 0.92, legL * 0.92, mPants));
    const shoe = part(new THREE.SphereGeometry(0.075 * s, 14, 10), mShoe); shoe.scale.set(1, 0.6, 1.6); shoe.position.set(0, -legL - legR * 1.6, 0.04 * s); knee.add(shoe); }
  J.chest = new THREE.Group(); J.hips.add(J.chest);
  const torsoLen = (kid ? 0.22 : 0.34) * s, torsoR = (kid ? 0.15 : 0.16) * s;
  const torso = part(new THREE.CapsuleGeometry(torsoR, torsoLen, 6, 16), mTop); torso.scale.set(1, 1, 0.72); torso.position.y = torsoLen / 2 + torsoR * 0.55; J.chest.add(torso);
  if (o.coat) { const cg = new THREE.CylinderGeometry(torsoR * 1.08, torsoR * 1.5, 0.9 * s, 18, 1, true); const coat = part(cg, toon(o.coat, { side: THREE.DoubleSide }), 0.01); coat.scale.z = 0.78; coat.position.y = 0.06 * s; J.chest.add(coat); }
  const shY = torsoLen + torsoR * 1.15;
  J.neck = new THREE.Group(); J.neck.position.y = shY; J.chest.add(J.neck); J.neck.add(part(new THREE.CylinderGeometry(0.045 * s, 0.05 * s, 0.1 * s, 10), mSkin, 0.006));
  const headR = (kid ? 0.175 : 0.14) * s; J.head = new THREE.Group(); J.head.position.y = 0.06 * s + headR * 0.95; J.neck.add(J.head);
  const faceMat = toon(0xffffff, { map: o.face || faceCanvas('#f0c8a0') }); J.faceMat = faceMat;
  const headG = part(new THREE.SphereGeometry(headR, 32, 20), faceMat, 0.01); headG.scale.set(0.95, 1.05, 1); J.head.add(headG);
  for (const sd of [-1, 1]) { const ear = part(new THREE.SphereGeometry(headR * 0.22, 10, 8), mSkin, 0.006); ear.scale.set(0.5, 1, 0.8); ear.position.set(sd * headR * 0.93, -headR * 0.05, 0); J.head.add(ear); }
  const nose = part(new THREE.SphereGeometry(headR * 0.12, 10, 8), mSkin, 0.004); nose.position.set(0, -headR * 0.12, headR * 0.98); J.head.add(nose);
  // Haare
  const hs = o.hairStyle || 'short'; const capG = new THREE.SphereGeometry(headR * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42); const hairCap = part(capG, mHair, 0.008); hairCap.rotation.x = -0.5; hairCap.position.y = headR * 0.04; J.head.add(hairCap);
  const backG = new THREE.SphereGeometry(headR * 1.05, 24, 16, Math.PI * 0.15, Math.PI * 0.7, 0.2, Math.PI * 0.45); const hb = part(backG, mHair, 0.008); hb.rotation.y = Math.PI; J.head.add(hb);
  if (hs === 'long') { const lg = new THREE.CylinderGeometry(headR * 1.0, headR * 1.25, headR * 3.0, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9); const lh = part(lg, toon(o.hair || 0x5a3a24, { side: THREE.DoubleSide }), 0.006); lh.position.y = -headR * 0.95; J.head.add(lh); }
  if (hs === 'bun') { const bun = part(new THREE.SphereGeometry(headR * 0.4, 14, 10), mHair, 0.006); bun.position.set(0, headR * 0.9, -headR * 0.55); J.head.add(bun); }
  // Arme
  const armL = (kid ? 0.24 : 0.29) * s, armR = 0.05 * s;
  for (const sd of [-1, 1]) { const k = sd < 0 ? 'L' : 'R'; const sh = new THREE.Group(); sh.position.set(sd * (torsoR + armR * 0.9), shY - 0.03 * s, 0); J.chest.add(sh); J['sh' + k] = sh;
    sh.add(cap(armR, armL, mTop)); const el = new THREE.Group(); el.position.y = -armL - armR; sh.add(el); J['el' + k] = el; el.add(cap(armR * 0.9, armL * 0.85, mTop));
    const hand = part(new THREE.SphereGeometry(armR * 1.15, 12, 10), mSkin, 0.006); hand.scale.set(0.85, 1.1, 0.7); hand.position.y = -armL * 0.85 - armR * 2.2; el.add(hand); J['hand' + k] = hand; }
  J.root = R; R.userData.J = J; R.userData.s = s; rest(R); return R; }
export function rest(R) { const J = R.userData.J; for (const sd of ['L', 'R']) { const d = sd === 'L' ? -1 : 1; J['sh' + sd].rotation.set(0, 0, d * 0.08); J['el' + sd].rotation.set(-0.1, 0, 0); J['hip' + sd].rotation.set(0, 0, 0); J['knee' + sd].rotation.set(0, 0, 0); }
  J.chest.rotation.set(0, 0, 0); J.neck.rotation.set(0, 0, 0); J.head.rotation.set(0, 0, 0); J.hips.position.y = J.hips.userData.y0 ?? (J.hips.userData.y0 = J.hips.position.y); }
// Gehen: ph = Phase (rad), amt = Staerke
export function walk(R, ph, amt = 1) { const J = R.userData.J; const sw = Math.sin(ph) * 0.5 * amt;
  J.hipL.rotation.x = sw; J.hipR.rotation.x = -sw; J.kneeL.rotation.x = Math.max(0, -Math.cos(ph)) * 0.7 * amt; J.kneeR.rotation.x = Math.max(0, Math.cos(ph)) * 0.7 * amt;
  J.shL.rotation.x = -sw * 0.8; J.shR.rotation.x = sw * 0.8; J.elL.rotation.x = -0.3 * amt; J.elR.rotation.x = -0.3 * amt; J.hips.position.y = J.hips.userData.y0 + Math.abs(Math.cos(ph)) * 0.03 * amt; }
export function setFace(R, tex) { const J = R.userData.J; J.faceMat.map = tex; J.faceMat.needsUpdate = true; }
