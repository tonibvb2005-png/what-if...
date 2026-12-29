// Figuren fuer Folge 22: echte VRM-Menschenmodelle (VRoid-Beispielmodelle) mit MToon-Cel-Shading und Kontur.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
const LD = new GLTFLoader(); LD.register(p => new VRMLoaderPlugin(p));
const BONES = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot',
  'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand'];
const FING = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'], SEG = { Thumb: ['Metacarpal', 'Proximal', 'Distal'], other: ['Proximal', 'Intermediate', 'Distal'] };
export async function loadVRM(url) { const g = await LD.loadAsync(url); const v = g.userData.vrm; VRMUtils.rotateVRM0(v); VRMUtils.removeUnnecessaryVertices?.(g.scene);
  const root = new THREE.Group(); root.add(v.scene); v.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const B = {}; for (const n of BONES) B[n] = v.humanoid.getNormalizedBoneNode(n);
  for (const sd of ['left', 'right']) for (const f of FING) for (const s of (f === 'Thumb' ? SEG.Thumb : SEG.other)) { const n = sd + f + s; const b = v.humanoid.getNormalizedBoneNode(n); if (b) B[n] = b; }
  root.userData = { vrm: v, B, hips0: B.hips.position.clone() }; return root; }
// alle Knochen auf Ruhe
export function rest(M) { const { B, hips0 } = M.userData; for (const k in B) if (B[k]) B[k].rotation.set(0, 0, 0); B.hips.position.copy(hips0);
  const E = M.userData.vrm.expressionManager; for (const k in E.expressionMap) E.setValue(k, 0); }
export function R(M, n, x = 0, y = 0, z = 0) { const b = M.userData.B[n]; if (b) b.rotation.set(x, y, z); }
// Finger beugen: sd 'left'|'right', curl je Finger (0..1.4), thumb
export function fingers(M, sd, curl = [0.3, 0.3, 0.35, 0.4], th = [0.2, 0.2, 0.2], spread = 0) { const B = M.userData.B, s = sd === 'left' ? 1 : -1;
  ['Index', 'Middle', 'Ring', 'Little'].forEach((f, i) => { const c = curl[i] ?? curl[0]; ['Proximal', 'Intermediate', 'Distal'].forEach((sg, j) => { const b = B[sd + f + sg]; if (b) b.rotation.set(0, j === 0 ? spread * (i - 1.5) * 0.12 * s : 0, s * c * (j === 0 ? 1 : 0.9)); }); });
  ['Metacarpal', 'Proximal', 'Distal'].forEach((sg, j) => { const b = B[sd + 'Thumb' + sg]; if (b) b.rotation.set(0, -s * th[j] * (j === 0 ? 1.0 : 0.6), s * th[j] * 0.3); }); }
export function expr(M, o) { const E = M.userData.vrm.expressionManager; for (const k in o) if (E.expressionMap[k]) E.setValue(k, o[k]); }
export function bone(M, n) { return M.userData.vrm.humanoid.getRawBoneNode(n); }
export function update(M, dt) { M.userData.vrm.update(dt); }
export { VRMUtils };
const _v = new THREE.Vector3();
export function wpos(M, n) { M.updateMatrixWorld(true); M.userData.vrm.humanoid.update(); M.updateMatrixWorld(true); return bone(M, n).getWorldPosition(new THREE.Vector3()); }
// Sitzen: Oberschenkel waagerecht auf Sitzhoehe seatY, Unterschenkel so, dass die Fuesse auf dem Boden (floorY) stehen
export function sitOn(M, seatY, floorY = 0, o = {}) { const B = M.userData.B; const th = o.thigh ?? 1.5;
  R(M, 'leftUpperLeg', th, 0.08 + (o.spread || 0), 0.06); R(M, 'rightUpperLeg', th, -0.08 - (o.spread || 0), -0.06);
  let knee = o.knee ?? -1.45; R(M, 'leftLowerLeg', knee, 0, 0); R(M, 'rightLowerLeg', knee, 0, 0); R(M, 'leftFoot', 0.0, 0, 0); R(M, 'rightFoot', 0.0, 0, 0);
  B.hips.position.y = M.userData.hips0.y; const k = wpos(M, 'leftLowerLeg'); B.hips.position.y += (seatY + (o.thick ?? 0.075)) - k.y;
  // Fuss auf den Boden: Knie-Winkel suchen (Sohle ~4 cm unter dem Fussgelenk)
  let a = -0.4, b = -1.62; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; R(M, 'leftLowerLeg', m, 0, 0); R(M, 'rightLowerLeg', m, 0, 0); const f = wpos(M, 'leftFoot'); if (f.y - 0.065 > floorY) a = m; else b = m; }
  R(M, 'leftLowerLeg', a, 0, 0); R(M, 'rightLowerLeg', a, 0, 0); const ang = -(th + a); R(M, 'leftFoot', ang * 0.0, 0, 0); R(M, 'rightFoot', ang * 0.0, 0, 0); }
// ---- Zwei-Knochen-IK fuer Arme: Hand (Handgelenk) an Zielpunkt, Ellbogen Richtung pole
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
function setWorldDir(node, from, to) { // dreht node so, dass seine aktuelle Richtung 'from' (Welt) zu 'to' wird
  _q.setFromUnitVectors(from.clone().normalize(), to.clone().normalize()); node.updateMatrixWorld(true);
  const wq = node.getWorldQuaternion(new THREE.Quaternion()); const pq = node.parent.getWorldQuaternion(new THREE.Quaternion());
  node.quaternion.copy(pq.invert().multiply(_q.multiply(wq))); node.updateMatrixWorld(true); }
export function armIK(M, sd, target, pole) { const B = M.userData.B, U = B[sd + 'UpperArm'], Lo = B[sd + 'LowerArm'], H = B[sd + 'Hand'];
  M.updateMatrixWorld(true); U.quaternion.identity(); Lo.quaternion.identity(); M.updateMatrixWorld(true);
  const s = U.getWorldPosition(new THREE.Vector3()), e = Lo.getWorldPosition(new THREE.Vector3()), w = H.getWorldPosition(new THREE.Vector3());
  const a = s.distanceTo(e), b = e.distanceTo(w); const tgt = target.clone(); let d = tgt.distanceTo(s); const dmax = (a + b) * 0.999;
  if (d > dmax) { tgt.copy(s).add(tgt.clone().sub(s).setLength(dmax)); d = dmax; }
  const dir = tgt.clone().sub(s).normalize(); const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pv = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const elbow = s.clone().add(dir.clone().multiplyScalar(x)).add(pv.multiplyScalar(h));
  setWorldDir(U, e.clone().sub(s), elbow.clone().sub(s));
  const e2 = Lo.getWorldPosition(new THREE.Vector3()), w2 = H.getWorldPosition(new THREE.Vector3()); setWorldDir(Lo, w2.clone().sub(e2), tgt.clone().sub(e2)); }
// Hand-Ausrichtung in Weltachsen: fingerDir (vom Handgelenk zu den Fingern), palmDir (Handflaechen-Normale)
const basisQ = (f, p) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, p, f.clone().cross(p)));
export function handAim(M, sd, fingerDir, palmDir) { const H = M.userData.B[sd + 'Hand']; H.quaternion.identity(); M.updateMatrixWorld(true);
  const fl = new THREE.Vector3(sd === 'left' ? -1 : 1, 0, 0), pl = new THREE.Vector3(0, -1, 0);   // lokal (VRM0, gedreht): Finger seitlich, Handflaeche unten
  const wq = H.getWorldQuaternion(new THREE.Quaternion()); const fc = fl.clone().applyQuaternion(wq), pc = pl.clone().applyQuaternion(wq);
  const fd = fingerDir.clone().normalize(), pd = palmDir.clone().sub(fd.clone().multiplyScalar(palmDir.dot(fd))).normalize();
  const delta = basisQ(fd, pd).multiply(basisQ(fc, pc).invert()); const pq = H.parent.getWorldQuaternion(new THREE.Quaternion());
  H.quaternion.copy(pq.invert().multiply(delta.multiply(wq))); M.updateMatrixWorld(true); }
// Federknochen (Haare/Kleidung) zur Ruhe kommen lassen
export function settle(M, n = 40) { const v = M.userData.vrm; v.humanoid.update(); M.updateMatrixWorld(true); v.springBoneManager?.reset(); for (let i = 0; i < n; i++) v.update(1 / 60); }
