// Realistische Figuren (Mixamo-FBX): Laden, Normalisieren, Posen in Weltachsen, Arm-IK, Hand-/Fingerhaltung, erzeugte Gesichts-Morphs.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const FL = new FBXLoader();
export async function load(url, height) { const o = await FL.loadAsync(url); const root = new THREE.Group(); root.add(o);
  const B = {}; o.traverse(m => { if (m.isBone) { const k = m.name.replace(/^mixamorig\d*/, ''); if (!B[k]) B[k] = m; } });
  o.updateMatrixWorld(true); const top = B.HeadTop_End.getWorldPosition(V()).y; let foot = Infinity; const meshes = [];
  o.traverse(m => { if (m.isSkinnedMesh) { meshes.push(m); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
  for (const k of ['LeftToe_End', 'RightToe_End', 'LeftFoot']) if (B[k]) foot = Math.min(foot, B[k].getWorldPosition(V()).y);
  const s = height / (top - Math.min(foot, 0) + height * 0.0); o.scale.setScalar(s); o.position.y = -Math.min(foot, 0) * s;
  root.updateMatrixWorld(true); const rest = {}; for (const k in B) rest[k] = { q: B[k].quaternion.clone(), p: B[k].position.clone() };
  const R = { root, o, B, rest, meshes, s }; root.userData.rig = R;
  for (const sd of ['Left', 'Right']) { // Handflaechen-Vorzeichen in der Ruhepose (T-Pose: Handflaeche zeigt nach unten)
    const n = palmRaw(R, sd); R['palm' + sd] = n.y > 0 ? -1 : 1; }
  // Materialien: Haare/Wimpern mit Alpha-Test statt Transparenz, matte Haut
  for (const m of meshes) for (const mt of [].concat(m.material)) { mt.shininess = Math.min(mt.shininess ?? 30, 12); mt.specular?.setScalar(0.08);
    if (mt.transparent || /hair|lash/i.test(m.name)) { mt.transparent = false; mt.alphaTest = 0.4; mt.side = THREE.DoubleSide; mt.depthWrite = true; } }
  return R; }
export function wp(R, k) { return R.B[k].getWorldPosition(V()); }
export function rest(R) { for (const k in R.rest) { R.B[k].quaternion.copy(R.rest[k].q); R.B[k].position.copy(R.rest[k].p); } R.root.updateMatrixWorld(true); }
// Koerperachsen in Welt (Modell schaut +Z, linke Hand bei +X)
export function axes(R) { const q = R.root.getWorldQuaternion(new THREE.Quaternion()); return { fwd: V(0, 0, 1).applyQuaternion(q), left: V(1, 0, 0).applyQuaternion(q), up: V(0, 1, 0) }; }
export function rotW(R, k, axis, ang) { const b = R.B[k]; if (!b || !ang) return; const q = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang);
  const wq = b.getWorldQuaternion(new THREE.Quaternion()), pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.copy(pq.invert().multiply(q.multiply(wq))); b.updateMatrixWorld(true); }
function setWorldDir(b, from, to) { const q = new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
  const wq = b.getWorldQuaternion(new THREE.Quaternion()), pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.copy(pq.invert().multiply(q.multiply(wq))); b.updateMatrixWorld(true); }
export function aim(R, k, child, dir) { const a = wp(R, k), c = wp(R, child); setWorldDir(R.B[k], c.sub(a), dir); }
export function armIK(R, sd, target, pole) { const U = sd + 'Arm', Lo = sd + 'ForeArm', H = sd + 'Hand';
  R.B[U].quaternion.copy(R.rest[U].q); R.B[Lo].quaternion.copy(R.rest[Lo].q); R.root.updateMatrixWorld(true);
  const s = wp(R, U), e = wp(R, Lo), w = wp(R, H); const a = s.distanceTo(e), b = e.distanceTo(w); const tgt = target.clone(); let d = tgt.distanceTo(s); const dmax = (a + b) * 0.999;
  if (d > dmax) { tgt.copy(s).add(tgt.clone().sub(s).setLength(dmax)); d = dmax; }
  const dir = tgt.clone().sub(s).normalize(); const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pv = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(); const elbow = s.clone().add(dir.clone().multiplyScalar(x)).add(pv.multiplyScalar(h));
  setWorldDir(R.B[U], e.clone().sub(s), elbow.clone().sub(s)); const e2 = wp(R, Lo), w2 = wp(R, H); setWorldDir(R.B[Lo], w2.clone().sub(e2), tgt.clone().sub(e2)); }
function palmRaw(R, sd) { const h = wp(R, sd + 'Hand'), m = wp(R, sd + 'HandMiddle1'), i = wp(R, sd + 'HandIndex1'), p = wp(R, sd + 'HandPinky1');
  const f = m.sub(h).normalize(), side = i.sub(p).normalize(); return f.clone().cross(side).normalize(); }
export function handBasis(R, sd) { const h = wp(R, sd + 'Hand'), m = wp(R, sd + 'HandMiddle1'); const f = m.sub(h).normalize(); const n = palmRaw(R, sd).multiplyScalar(R['palm' + sd]); return { f, n }; }
const basisQ = (f, p) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, p, f.clone().cross(p)));
// Hand ausrichten: Finger zeigen nach fd, Handflaeche zeigt nach pd (Welt)
export function handAim(R, sd, fd, pd) { const H = R.B[sd + 'Hand']; H.quaternion.copy(R.rest[sd + 'Hand'].q); R.root.updateMatrixWorld(true);
  const { f, n } = handBasis(R, sd); const fd2 = fd.clone().normalize(), pd2 = pd.clone().sub(fd2.clone().multiplyScalar(pd.dot(fd2))).normalize();
  const delta = basisQ(fd2, pd2).multiply(basisQ(f, n.sub(f.clone().multiplyScalar(n.dot(f))).normalize()).invert());
  const wq = H.getWorldQuaternion(new THREE.Quaternion()), pq = H.parent.getWorldQuaternion(new THREE.Quaternion()); H.quaternion.copy(pq.invert().multiply(delta.multiply(wq))); H.updateMatrixWorld(true); }
// Finger beugen (zur Handflaeche hin); curl je Finger [Zeige, Mittel, Ring, Klein], th [Daumen]
export function fingers(R, sd, curl = [0.3, 0.35, 0.4, 0.45], th = 0.3, thIn = 0.3) { const names = ['Index', 'Middle', 'Ring', 'Pinky'];
  names.forEach((nm, i) => { for (let j = 1; j <= 3; j++) { const k = sd + 'Hand' + nm + j; const b = R.B[k]; if (!b) continue; b.quaternion.copy(R.rest[k].q); } });
  R.root.updateMatrixWorld(true);
  if (R.fingerClose) { const { n } = handBasis(R, sd); const md = wp(R, sd + 'HandMiddle2').sub(wp(R, sd + 'HandMiddle1')).projectOnPlane(n).normalize();   // Finger aneinander legen
    for (const nm of ['Index', 'Ring', 'Pinky']) { const k = sd + 'Hand' + nm + '1'; if (!R.B[k]) continue; const d = wp(R, sd + 'Hand' + nm + '2').sub(wp(R, k)).projectOnPlane(n).normalize();
      const ang = Math.acos(Math.min(1, d.dot(md))) * Math.sign(d.clone().cross(md).dot(n)); rotW(R, k, n, ang * R.fingerClose); } }
  names.forEach((nm, i) => { for (let j = 1; j <= 3; j++) { const k = sd + 'Hand' + nm + j; if (!R.B[k]) continue; const { n } = handBasis(R, sd);
    const a = wp(R, k), c = wp(R, sd + 'Hand' + nm + (j + 1)); const f = c.sub(a).normalize(); const cc = curl[i] ?? curl[0]; rotW(R, k, f.clone().cross(n), Array.isArray(cc) ? cc[j - 1] : cc * (j === 1 ? 1 : 0.85)); } });
  for (let j = 1; j <= 3; j++) { const k = sd + 'HandThumb' + j; const b = R.B[k]; if (!b) continue; b.quaternion.copy(R.rest[k].q); } R.root.updateMatrixWorld(true);
  for (let j = 1; j <= 3; j++) { const k = sd + 'HandThumb' + j; if (!R.B[k]) continue; const { n, f: hf } = handBasis(R, sd); const a = wp(R, k), c = wp(R, sd + 'HandThumb' + (j + 1)); const f = c.sub(a).normalize();
    rotW(R, k, f.clone().cross(n), th * (j === 1 ? 0.5 : 0.8)); if (j === 1) rotW(R, k, hf, (sd === 'Left' ? -1 : 1) * thIn); } }
// Sitzen: Huefte auf seatY, Oberschenkel nach vorn, Unterschenkel bis zum Boden, Fuesse flach
export function sit(R, seatY, floorY = 0, o = {}) { const { fwd, left, up } = axes(R); const sp = o.spread ?? 0.08;
  for (const [sd, s] of [['Left', 1], ['Right', -1]]) aim(R, sd + 'UpLeg', sd + 'Leg', fwd.clone().add(left.clone().multiplyScalar(s * sp)).add(up.clone().multiplyScalar(o.thighUp ?? -0.05)));
  const hip = wp(R, 'LeftUpLeg'); placeHipsY(R, (seatY + (o.thick ?? 0.085)) - hip.y);
  for (const [sd, s] of [['Left', 1], ['Right', -1]]) { const kn = wp(R, sd + 'Leg'), an = wp(R, sd + 'Foot'); const L = kn.distanceTo(an); const ankle = o.ankle ?? 0.085;
    const c = Math.min(0.999, Math.max(0.2, (kn.y - ankle - floorY) / L)); const sN = Math.sqrt(1 - c * c) * (o.shinFwd ?? 1);
    aim(R, sd + 'Leg', sd + 'Foot', up.clone().multiplyScalar(-c).add(fwd.clone().multiplyScalar(sN)).add(left.clone().multiplyScalar(s * sp * 0.5)));
    aim(R, sd + 'Foot', sd + 'ToeBase', fwd.clone().add(up.clone().multiplyScalar(-0.35)).add(left.clone().multiplyScalar(s * 0.12))); } }
// Huefte (Wurzel) so verschieben, dass ein Weltpunkt stimmt
export function placeHipsY(R, dy) { const ws = R.B.Hips.parent.getWorldScale(V()).y; R.B.Hips.position.y += dy / ws; R.root.updateMatrixWorld(true); }

// ---- erzeugte Gesichts-Morphs (Kiefer auf, Blinzeln, Brauen hoch) auf dem Kopf-Mesh
export function faceMorphs(R, names, P) { R.faceMeshes = []; for (const nm of names) { const M = R.meshes.find(m => m.name === nm); if (M) { faceMorph1(R, M, P); R.faceMeshes.push(M); } } }
function faceMorph1(R, M, P) {
  const g = M.geometry, pos = g.attributes.position, n = pos.count; R.root.updateMatrixWorld(true);
  const mw = M.matrixWorld, inv = new THREE.Matrix4().copy(mw).invert(), invR = new THREE.Matrix3().setFromMatrix4(inv);
  const H = wp(R, 'Head'), eL = R.B.LeftEye ? wp(R, 'LeftEye') : null, eR = R.B.RightEye ? wp(R, 'RightEye') : null;
  const eyeY = eL ? (eL.y + eR.y) / 2 : H.y + P.eyeDy, eyeZ = eL ? eL.z : H.z + 0.08, mouthY = eyeY - P.mouthDy, pivot = V(0, eyeY - P.pivotDy, H.z + P.pivotDz);
  const jw = new Float32Array(n), jaw = new Float32Array(n * 3), blink = new Float32Array(n * 3), brow = new Float32Array(n * 3), v = V(), d = V(), loc = V();
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cy = new Float32Array(n), cx = new Float32Array(n), cz = new Float32Array(n); if (!g.index) for (let t = 0; t < n / 3; t++) { let sy = 0, sx = 0, sz = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, t * 3 + k).applyMatrix4(mw); sy += v.y; sx += v.x; sz += v.z; } for (let k = 0; k < 3; k++) { cy[t * 3 + k] = sy / 3; cx[t * 3 + k] = sx / 3 - H.x; cz[t * 3 + k] = sz / 3; } }
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(mw); const x = v.x - H.x, front = v.z - (H.z + P.frontZ);
    // Kiefer: alles unterhalb der Mundlinie vorne am Gesicht dreht um die Kieferachse nach unten
    if (front > 0 && v.y < mouthY + 0.006 && v.y > eyeY - P.chinDy - 0.05 && Math.abs(x) < P.jawW + 0.03) {
      const inner = Math.abs(x) < P.mouthW && v.z < H.z + P.lipZ && v.y > mouthY - P.inDn && v.y < mouthY + 0.012;
      const stepv = !g.index && Math.abs(v.y - mouthY) < 0.004 ? (cy[i] < mouthY ? 1 : 0) : (v.y < mouthY ? 1 : 0);
      const smv = sm(mouthY + 0.004, mouthY - 0.004, v.y), cc = sm(P.mouthW * 0.7, P.mouthW, Math.abs(x));
      let w = inner ? (cy[i] < mouthY - P.toothY ? 1 : 0) * (1 - sm(P.mouthW * 0.7, P.mouthW, Math.abs(x))) : (stepv + (smv - stepv) * cc) * (1 - sm(P.jawW * 0.55, P.jawW + 0.03, Math.abs(x))) * sm(0, 0.025, front);
      w *= 1 - sm(eyeY - P.chinDy, eyeY - P.chinDy - 0.05, v.y) * 0.85;
      jw[i] = w; d.copy(v).sub(pivot).applyAxisAngle(V(1, 0, 0), P.jawAng).add(pivot).sub(v).multiplyScalar(w); }
    else d.set(0, 0, 0);
    loc.copy(d).applyMatrix3(invR); jaw[i * 3] = loc.x; jaw[i * 3 + 1] = loc.y; jaw[i * 3 + 2] = loc.z;
    // Blinzeln + Brauen
    d.set(0, 0, 0); const d2 = V();
    for (const E of [eL, eR]) { if (!E) continue; const ex = v.x - E.x, ey = v.y - E.y, ez = v.z - E.z; const rh = Math.abs(ex);
      if (rh < P.eyeW && ey > -0.002 && ey < P.lidH && ez > -0.004) { const w = (1 - sm(P.eyeW * 0.6, P.eyeW, rh)) * (1 - sm(P.lidH * 0.55, P.lidH, ey));
        const q = v.clone(); q.y -= (ey + P.lidLow) * w; const c = E.clone().add(V(0, 0, P.eyeCz)); const r = q.distanceTo(c); if (r < P.eyeR) q.copy(c).add(q.clone().sub(c).setLength(P.eyeR));
        d.add(q.sub(v)); }
      if (rh < P.eyeW * 1.3 && ey > P.lidH * 0.8 && ey < P.lidH * 2.6 && ez > -0.01) { const w = (1 - sm(P.eyeW, P.eyeW * 1.3, rh)) * sm(P.lidH * 0.8, P.lidH * 1.3, ey) * (1 - sm(P.lidH * 1.9, P.lidH * 2.6, ey));
        const inner = 1 - Math.min(1, Math.abs(v.x - H.x) / (Math.abs(E.x - H.x) * 1.8)); d2.y += 0.005 * w * (0.4 + inner); } }
    loc.copy(d).applyMatrix3(invR); blink[i * 3] = loc.x; blink[i * 3 + 1] = loc.y; blink[i * 3 + 2] = loc.z;
    loc.copy(d2).applyMatrix3(invR); brow[i * 3] = loc.x; brow[i * 3 + 1] = loc.y; brow[i * 3 + 2] = loc.z; }
  g.morphAttributes.position = [new THREE.BufferAttribute(jaw, 3), new THREE.BufferAttribute(blink, 3), new THREE.BufferAttribute(brow, 3)]; g.morphTargetsRelative = true;
  // Dreiecke, die ueber die Lippenfuge gespannt werden, bilden die dunkle Mundhoehle
  const cav = new Float32Array(n); const idx = g.index; const tri = idx ? idx.count / 3 : n / 3; let cc = 0;
  for (let t = 0; t < tri; t++) { const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const mn = Math.min(jw[a], jw[b], jw[c]), mx = Math.max(jw[a], jw[b], jw[c]); let ok = true; for (const k of [a, b, c]) { v.fromBufferAttribute(pos, k).applyMatrix4(mw); if (Math.abs(v.x - H.x) > P.mouthW || Math.abs(v.y - mouthY) > 0.007 || v.z < H.z + P.frontZ + 0.03) ok = false; }
    if (ok && mx - mn > 0.3) { cav[a] = cav[b] = cav[c] = 1; cc++; } }
  if (idx && cc) { /* indiziert: Ecken teilen sich mit Nachbarn – trotzdem markieren */ }
  g.setAttribute('cav', new THREE.BufferAttribute(cav, 1)); R.cavCount = cc;
  for (const mt of [].concat(M.material)) { mt.userData.cav = { value: 0 }; R.cavU = R.cavU || []; R.cavU.push(mt.userData.cav);
    mt.onBeforeCompile = sh => { sh.uniforms.cavK = mt.userData.cav; sh.vertexShader = 'attribute float cav; varying float vCav;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCav = cav;');
      sh.fragmentShader = 'uniform float cavK; varying float vCav;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.03, 0.03), clamp(vCav * cavK * 4.0, 0.0, 1.0));'); }; }
  let cj = 0, cb = 0; for (let i = 0; i < n; i++) { if (Math.abs(jaw[i * 3 + 1]) + Math.abs(jaw[i * 3 + 2]) > 1e-6) cj++; if (Math.abs(blink[i * 3 + 1]) > 1e-6) cb++; } R.morphCount = (R.morphCount || '') + ` ${M.name}:jaw${cj},blink${cb},cav${cc},idx${!!idx}`;
  M.updateMorphTargets(); M.morphTargetInfluences = [0, 0, 0]; for (const mt of [].concat(M.material)) mt.needsUpdate = true; R.faceInfo = { eyeY, mouthY, H, eL, eR }; }
export function setFace(R, o) { for (const M of R.faceMeshes || []) { const f = M.morphTargetInfluences; f[0] = o.jaw ?? 0; f[1] = o.blink ?? 0; f[2] = o.brow ?? 0; } for (const u of R.cavU || []) u.value = o.jaw ?? 0; }
// Handy in einer Hand: Hand zur Zielstelle, Handflaeche zum Gesicht, Finger um die Kante, Handy liegt in der Hand
export function holdPhone(R, sd, phone, wrist, look, o = {}) { const s = sd === 'Right' ? 1 : -1; const { fwd, left, up } = axes(R);
  armIK(R, sd, wrist, o.pole ?? left.clone().multiplyScalar(-s).add(V(0, -0.7, 0)));
  const toFace = look.clone().sub(wrist).normalize();
  const fd = left.clone().multiplyScalar(s * (o.across ?? 1)).add(up.clone().multiplyScalar(o.fUp ?? 0.5)).add(toFace.clone().multiplyScalar(-0.2));
  handAim(R, sd, fd, toFace); if (handBasis(R, sd).n.dot(toFace) < 0) handAim(R, sd, fd, toFace.clone().negate());
  fingers(R, sd, o.curl ?? [1.1, 1.15, 1.2, 1.25], o.th ?? 0.2, o.thIn ?? 0.5);
  const { f, n: n0 } = handBasis(R, sd); const n = n0.multiplyScalar(o.flip ? -1 : 1); const h = wp(R, sd + 'Hand'), m = wp(R, sd + 'HandMiddle1');
  const pc = h.clone().lerp(m, 0.55).add(n.clone().multiplyScalar(o.lift ?? 0.022)).add(f.clone().multiplyScalar(o.slide ?? 0.012));
  const ax = f.clone().sub(n.clone().multiplyScalar(f.dot(n))).normalize(); const ly = n.clone().cross(ax).multiplyScalar(-s);
  const lx = ly.clone().cross(n).normalize();
  phone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lx, ly, n)); phone.position.copy(pc).add(ly.clone().multiplyScalar(o.along ?? 0.02)); phone.updateMatrixWorld(true);
  return { f, n }; }
export { THREE };
// Hand an ein bereits platziertes Handy legen (Handy +Z zum Gesicht, +X nach rechts aus Sicht der Figur).
// Rechte Hand: Handflaeche am Ruecken der rechten Haelfte, Finger um die linke Kante, Daumen auf dem Bildschirm.
export function gripPhone(R, sd, phone, o = {}) { const s = sd === 'Right' ? 1 : -1; phone.updateMatrixWorld(true);
  const q = phone.getWorldQuaternion(new THREE.Quaternion()); const X = V(1, 0, 0).applyQuaternion(q), Y = V(0, 1, 0).applyQuaternion(q), Z = V(0, 0, 1).applyQuaternion(q);
  const P = phone.getWorldPosition(V()); const fd = X.clone().multiplyScalar(-s).add(Y.clone().multiplyScalar(o.fUp ?? 0.25)).normalize();
  const wrist = P.clone().add(X.clone().multiplyScalar(s * (o.side ?? 0.072))).add(Y.clone().multiplyScalar(o.down ?? -0.035)).add(Z.clone().multiplyScalar(-(o.back ?? 0.024)));
  armIK(R, sd, wrist, o.pole ?? X.clone().multiplyScalar(s).add(V(0, -1, 0)));
  handAim(R, sd, fd, Z); if (handBasis(R, sd).n.dot(Z) < 0) handAim(R, sd, fd, Z.clone().negate());
  fingers(R, sd, o.curl ?? [0.9, 1.0, 1.05, 1.1], o.th ?? 0.15, o.thIn ?? 0.2); return { X, Y, Z, wrist }; }
// ---- Zeichentrick-Look wie die Referenz: weiche Flaechentextur, 3-stufiges Cel-Shading, dunkle Kontur (Inverted Hull, mit Skinning + Morphs)
const TOONG = (() => { const d = new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function paintTex(map, blur, post = 0) { const img = map && map.image; if (!img || !img.width) return map; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d');
  g.filter = `blur(${Math.max(1, Math.round(img.width / 1024 * blur))}px) saturate(1.15)`; g.drawImage(img, 0, 0);
  if (post) { const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) a[i + k] = Math.round(Math.round(a[i + k] / 255 * post) / post * 255); g.putImageData(d, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; return t; }
export function toonify(R, o = {}) { const line = o.line ?? 0.0035, col = new THREE.Color(o.lineColor ?? 0x1a1210);
  for (const M of R.meshes.slice()) { if (!M.isSkinnedMesh) continue; const mats = [].concat(M.material).map(mt => { const hairy = /hair|lash/i.test(M.name);
      const n = new THREE.MeshToonMaterial({ color: mt.color.clone().multiplyScalar(o.bright ?? 1.0), map: hairy ? mt.map : paintTex(mt.map, /body/i.test(M.name) ? (o.skinBlur ?? 10) : (o.blur ?? 5), o.post ?? 0), gradientMap: TOONG, alphaTest: mt.alphaTest, side: mt.side, alphaMap: mt.alphaMap });
      if (mt.userData.shader || mt.onBeforeCompile.toString().includes('vCav')) { n.userData = mt.userData; n.onBeforeCompile = mt.onBeforeCompile; n.customProgramCacheKey = () => 'cav'; }
      return n; });
    M.material = Array.isArray(M.material) ? mats : mats[0];
    if (/eyes$/i.test(M.name)) mats.forEach(m => m.color.set(o.eyeTint ?? 0x8a6a50));
    if (/lash|eyes$/i.test(M.name) || o.noLine?.test?.(M.name)) continue;
    const ws = M.getWorldScale(V()).x || 1; const om = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide });
    om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(objectNormal) * ${(line / ws).toFixed(6)};`); };
    const OL = new THREE.SkinnedMesh(M.geometry, om); OL.bind(M.skeleton, M.bindMatrix); OL.frustumCulled = false; OL.name = M.name + '_line';
    OL.morphTargetInfluences = M.morphTargetInfluences; OL.morphTargetDictionary = M.morphTargetDictionary; M.parent.add(OL); OL.position.copy(M.position); OL.quaternion.copy(M.quaternion); OL.scale.copy(M.scale);
    if (/hair/i.test(M.name)) { om.alphaTest = 0.5; om.alphaMap = M.material.map; }
    M.userData.line = OL; } }
export function initPalm(R) { for (const sd of ['Left', 'Right']) { const n = palmRaw(R, sd);
  if (R.mh) { // A-Pose (MakeHuman): Daumenwurzel liegt auf der Handflaechenseite
    const h = wp(R, sd + 'Hand'), f = wp(R, sd + 'HandMiddle1').sub(h).normalize(), t = wp(R, sd + 'HandThumb2').sub(h); t.sub(f.clone().multiplyScalar(t.dot(f))); R['palm' + sd] = n.dot(t) > 0 ? 1 : -1; }
  else R['palm' + sd] = n.y > 0 ? -1 : 1; } }
// ---- Hand-Handy-Kollision: Handballen darf nicht ins Handy, jeder Finger wird so weit gekruemmt, wie es ohne Durchdringen geht
function handVerts(R, sd) { R._hv = R._hv || {}; if (R._hv[sd]) return R._hv[sd];
  const M = R.meshes.find(m => m.isSkinnedMesh && m.name === 'body'); const si = M.geometry.attributes.skinIndex, sw = M.geometry.attributes.skinWeight; const bn = M.skeleton.bones.map(b => b.name);
  const G = { M, palm: [], Index: [], Middle: [], Ring: [], Pinky: [], Thumb: [] };
  for (let i = 0; i < si.count; i++) { let best = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
    const n = bn[best]; if (!n || !n.startsWith(sd + 'Hand')) continue; const r = n.slice((sd + 'Hand').length);
    if (r === '') G.palm.push(i); else for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) if (r.startsWith(f)) G[f].push(i); }
  return (R._hv[sd] = G); }
function penetration(R, G, list, phone, size, m = 0.0025) { const inv = phone.matrixWorld.clone().invert(); const v = V(); let depth = 0, n = 0; const hw = size[0] / 2 + m, hh = size[1] / 2 + m, hd = size[2] / 2 + m;
  for (const i of list) { G.M.getVertexPosition(i, v); v.applyMatrix4(G.M.matrixWorld).applyMatrix4(inv);
    if (Math.abs(v.x) < hw && Math.abs(v.y) < hh && Math.abs(v.z) < hd) { n++; depth = Math.max(depth, v.z + hd); } } return { n, depth }; }
export function resolveGrip(R, sd, phone, size, o = {}) { R.root.updateMatrixWorld(true); const G = handVerts(R, sd);
  // 1) Handflaeche hinter dem Handy: Handy so weit nach vorn (Richtung Gesicht) schieben, bis nichts mehr steckt
  const Z = V(0, 0, 1).applyQuaternion(phone.getWorldQuaternion(new THREE.Quaternion()));
  for (let it = 0; it < 4; it++) { phone.updateMatrixWorld(true); const p = penetration(R, G, G.palm, phone, size); if (!p.n) break; phone.position.add(Z.clone().multiplyScalar(p.depth + 0.001)); }
  phone.updateMatrixWorld(true);
  // 2) Finger einzeln: groesste Kruemmung ohne Durchdringen
  const curl = (o.curl || [1.35, 1.4, 1.45, 1.5]).slice(); let th = o.th ?? 0.3; const thIn = o.thIn ?? -0.3; const names = ['Index', 'Middle', 'Ring', 'Pinky'];
  const cand = []; for (let c1 = 0; c1 <= 1.21; c1 += 0.15) for (let c2 = 0; c2 <= 1.61; c2 += 0.2) cand.push([c1, c2]); cand.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1]));
  for (let fi = 0; fi < 4; fi++) { let pick = [0, 0];
    for (const [c1, c2] of cand) { curl[fi] = [c1, c2, c2 * 0.8]; fingers(R, sd, curl, th, thIn); if (!penetration(R, G, G[names[fi]], phone, size).n) { pick = [c1, c2]; break; } }
    curl[fi] = [pick[0], pick[1], pick[1] * 0.8]; }
  for (let t2 = th; t2 >= -0.6; t2 -= 0.1) { th = t2; fingers(R, sd, curl, th, thIn); if (!penetration(R, G, G.Thumb, phone, size).n) break; }
  fingers(R, sd, curl, th, thIn); return { curl, th }; }
