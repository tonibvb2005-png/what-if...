// Eigene Cartoon-Figuren (aus tools/chargen.py): Laden als SkinnedMesh mit Skelett, Cel-Shading, dunkle Kontur,
// Augaepfel mit Iris, Augenlider zum Blinzeln, Augenbrauen und Mund als bewegliche Teile am Kopf.
import * as THREE from 'three';
import * as G from './rig2.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const dec = (s, T) => { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return new T(b.buffer); };
export const GRAD = (() => { const n = 32, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), k = Math.min(1, Math.max(0, (x - 0.42) / 0.12)), v = Math.round(48 + (255 - 48) * k * k * (3 - 2 * k)); d.set([v, v, v, 255], i * 4); } const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
// weiche Stufe (kein harter Pixelrand): Grenze leicht verwischt wie in der Referenz
export function toonMat(o = {}) { const m = new THREE.MeshToonMaterial({ gradientMap: GRAD, ...o }); return m; }
export function lineMat(w, col = 0x161012) { const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(objectNormal) * ${w.toFixed(5)};`); }; return m; }

export async function loadChar(url, o = {}) { const J = await (await fetch(url)).json(); const root = new THREE.Group(); const B = {}, list = [];
  for (const b of J.bones) { const bn = new THREE.Bone(); bn.name = b.name; const p = V(...b.pos); if (b.parent) { bn.position.copy(p.sub(V(...J.bones.find(x => x.name === b.parent).pos))); B[b.parent].add(bn); } else { bn.position.copy(p); root.add(bn); } B[b.name] = bn; list.push(bn); }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(list); const meshes = [];
  for (const m of J.meshes) { const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(dec(m.pos, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(dec(m.nrm, Float32Array), 3));
    { const c = dec(m.col, Float32Array); for (let i = 0; i < c.length; i++) c[i] = c[i] < 0.04045 ? c[i] * 0.0773993808 : Math.pow(c[i] * 0.9478672986 + 0.0521327014, 2.4); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); } g.setAttribute('skinIndex', new THREE.BufferAttribute(dec(m.si, Uint16Array), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(dec(m.sw, Float32Array), 4)); g.setIndex(new THREE.BufferAttribute(dec(m.idx, Uint32Array), 1));
    const M = new THREE.SkinnedMesh(g, toonMat({ vertexColors: true })); M.name = m.name; M.castShadow = M.receiveShadow = true; M.frustumCulled = false; root.add(M); M.bind(skel);
    const lw = (o.line ?? 0.0032) * (m.line ?? 1) * (m.kind === 'hair' ? 0.9 : 1); if (lw > 0 && !/HandMesh/.test(m.name) || /HandMesh/.test(m.name)) { const L = new THREE.SkinnedMesh(g, lineMat(/HandMesh/.test(m.name) ? lw * 0.6 : lw)); L.frustumCulled = false; root.add(L); L.bind(skel); M.userData.line = L; }
    meshes.push(M); }
  // Tusche-Linien (Falten/Naehte): duenne Roehren auf der Kleidung, mit dem Skelett verformt, an den Enden spitz zulaufend
  const inkM = new THREE.MeshBasicMaterial({ color: o.ink ?? 0x1a1214 });
  for (const st of (J.extra.strokes || [])) { const N = st.p.length / 3, pts = []; for (let i = 0; i < N; i++) pts.push(V(st.p[i * 3], st.p[i * 3 + 1], st.p[i * 3 + 2]));
    const cv = new THREE.CatmullRomCurve3(pts), segs = (N - 1) * 3, rs = 5; const g = new THREE.TubeGeometry(cv, segs, st.r * (o.inkW ?? 1), rs, false); const pa = g.attributes.position;
    const si = new Uint16Array(pa.count * 4), sw = new Float32Array(pa.count * 4);
    for (let j = 0; j <= segs; j++) { const u = j / segs, c = cv.getPointAt(u), fac = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * u), 0.6); const k = Math.round(u * (N - 1));
      for (let r = 0; r <= rs; r++) { const vi = j * (rs + 1) + r; const v = V().fromBufferAttribute(pa, vi); v.sub(c).multiplyScalar(fac).add(c); pa.setXYZ(vi, v.x, v.y, v.z);
        for (let q = 0; q < 4; q++) { si[vi * 4 + q] = st.si[k * 4 + q]; sw[vi * 4 + q] = st.sw[k * 4 + q]; } } }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const M = new THREE.SkinnedMesh(g, st.col ? toonMat({ color: new THREE.Color().setRGB(...J.extra.palette[st.col], THREE.SRGBColorSpace) }) : inkM); M.name = 'ink'; M.frustumCulled = false; root.add(M); M.bind(skel); }
  const rest = {}; for (const k in B) rest[k] = { q: B[k].quaternion.clone(), p: B[k].position.clone() };
  const R = { root, o: root, B, rest, meshes, s: 1, J, extra: J.extra }; root.userData.rig = R; G.initPalm(R); face(R, o); return R; }

// ---- Gesicht: Augen (weiss + Iris + Pupille + Glanzpunkt), Lider (Hautfarbe, dunkle Wimpernlinie), Brauen, Mund (dunkle Form mit Zaehnen/Zunge)
function irisTex(col) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, 256, 256);
  const cx = 128, cy = 128; const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 62); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 50, 0, 7); g.fill();
  g.lineWidth = 6; g.strokeStyle = col[2]; g.stroke(); g.fillStyle = '#0d0907'; g.beginPath(); g.arc(cx, cy, 19, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(cx - 16, cy - 17, 8, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function lidTex(skin, lash, w = 0.07) { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#' + skin.getHexString(); g.fillRect(0, 0, 4, 128);
  g.fillStyle = lash; g.fillRect(0, 64 * (1 - w * 2), 4, 64 * w * 2 + 1); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function face(R, o = {}) { const E = R.extra, head = R.B.Head; head.updateMatrixWorld(true); const inv = head.matrixWorld.clone().invert(); const F = R.F = {};
  const skin = new THREE.Color().setRGB(...E.palette.skin, THREE.SRGBColorSpace); const er = E.eyeR;
  const eyeM = toonMat({ map: irisTex(o.iris ?? ['#7a4a26', '#4a2a14', '#2a170b']) });
  F.eyes = []; F.lids = [];
  E.eyes.forEach((p, i) => { const piv = new THREE.Group(); piv.position.copy(V(...p).applyMatrix4(inv)); piv.scale.set(1.18, 0.96, 1); piv.rotation.z = (i === 0 ? 1 : -1) * 0.06; head.add(piv);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(er * 0.98, 32, 24), eyeM); ball.rotation.y = -Math.PI / 2; ball.rotation.x = 0; piv.add(ball);
    // Kugel-UV: Iris in Blickrichtung (+Z): Textur-Mitte liegt bei u=0.5 -> nach Drehung vorn
    const lidG = new THREE.SphereGeometry(er * 1.09, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5); const lidM = toonMat({ map: lidTex(skin, o.lash ?? '#1c110c') });
    const loM = toonMat({ map: lidTex(skin, o.lashLo ?? '#7a5040', 0.03) });
    const lineG = new THREE.TorusGeometry(er * 1.1, er * 0.17, 6, 32, Math.PI); const lash = new THREE.Mesh(lineG, new THREE.MeshBasicMaterial({ color: 0x1a0f0b }));
    const up = new THREE.Group(); piv.add(up); const lu = new THREE.Mesh(lidG, lidM); up.add(lu); lash.rotation.x = Math.PI / 2; lash.rotation.z = Math.PI; up.add(lash);
    const lo = new THREE.Group(); piv.add(lo); const ll = new THREE.Mesh(lidG, loM); ll.rotation.x = Math.PI; lo.add(ll);
    F.eyes.push(piv); F.lids.push({ up, lo, ball }); });
  // Brauen: dicke, leicht gebogene Striche
  const bc = new THREE.Color().setRGB(...E.palette.hair, THREE.SRGBColorSpace).multiplyScalar(0.35); F.brows = [];
  E.eyes.forEach((p, i) => { const s = i === 0 ? 1 : -1; const bz = E.browZ != null ? E.headC[2] + E.browZ - p[2] - 0.001 : er * 0.75; const curve = new THREE.QuadraticBezierCurve3(V(-0.017 * s, -0.002, 0), V(0.0, 0.004, 0.003), V(0.018 * s, -0.001, -0.006));
    const br = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0042, 6), new THREE.MeshBasicMaterial({ color: bc })); const g = new THREE.Group(); g.position.copy(V(...p).add(V(0, er + 0.011, bz)).applyMatrix4(inv)); g.add(br); head.add(g); F.brows.push(g); });
  // Mund: dunkle Ellipse (oeffnet sich), obere Zahnreihe, Lippenlinie
  const mg = new THREE.Group(); mg.position.copy(V(...E.mouth).applyMatrix4(inv)); head.add(mg);
  const mm = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x3a1512 })); mm.scale.set(0.017, 0.002, 1); mg.add(mm);
  const teeth = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), toonMat({ color: 0xd8d2c8 })); teeth.position.set(0, 0, 0.0004); mg.add(teeth);
  const lip = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-0.018, 0.001, -0.003), V(0, -0.0015, 0.001), V(0.018, 0.001, -0.003)), 12, 0.0011, 5), new THREE.MeshBasicMaterial({ color: 0x5a2a22 })); mg.add(lip);
  F.mouth = { g: mg, m: mm, teeth, lip }; setFace(R, {}); }

// o: blink 0..1, look [x,y] (-1..1), brow (hoch 0..1), frown (-1..1: zusammen/runter), open 0..1, wide 0..1, smile -1..1
export function setFace(R, o = {}) { if (R.mh) return setFaceMH(R, o); const F = R.F; if (!F) return; const b = o.blink ?? 0, lk = o.look ?? [0, 0];
  // Oberlid: Halbkugel-Kappe, Vorderkante auf Hoehe r*sin(a); offen a=0.5, zu a=-0.12. Unterlid entsprechend nach unten.
  F.eyes.forEach((piv, i) => { const L = F.lids[i]; L.ball.rotation.set(-lk[1] * 0.35, -Math.PI / 2 + lk[0] * 0.45, 0, 'YXZ');
    const aOpen = 0.56 + (o.wideEye ?? 0) * 0.35 - (o.squint ?? 0) * 0.3 + lk[1] * 0.2; const a = aOpen + (-0.12 - aOpen) * b; L.up.rotation.x = -a;
    const bOpen = 0.62 - (o.squint ?? 0) * 0.25 + (o.wideEye ?? 0) * 0.15; L.lo.rotation.x = bOpen + (0.12 - bOpen) * b; });
  F.brows.forEach((g, i) => { const s = i === 0 ? 1 : -1; g.position.y = g.userData.y0 ?? (g.userData.y0 = g.position.y); g.position.y = g.userData.y0 + (o.brow ?? 0) * 0.006 - Math.max(0, o.frown ?? 0) * 0.003; g.rotation.z = s * ((o.frown ?? 0) * 0.25 - (o.brow ?? 0) * 0.08); });
  const M = F.mouth, op = o.open ?? 0, wd = o.wide ?? 0; M.m.scale.set(0.0145 + wd * 0.006 - op * 0.002, 0.0012 + op * 0.011, 1); M.m.position.y = -op * 0.004;
  M.teeth.scale.set(0.022 * Math.min(1, op * 3), Math.min(0.0035, op * 0.012), 1); M.teeth.position.y = 0.0012 - Math.min(0.0035, op * 0.012) / 2; M.teeth.visible = false;
  M.lip.scale.set(1 + wd * 0.3, 1 - (o.smile ?? 0) * 1.5, 1); M.lip.visible = op < 0.08; }

// =============================================================================================
// Figuren aus tools/mhbuild.py (MakeHuman-Grundmodell): Textur + Normal-Map (Stofffalten), Cel-Shading, Kontur,
// Gesichts-Morphs (Blinzeln, Mund, Brauen) und drehbare Augen.
const TL = new THREE.TextureLoader();
const texP = (url, srgb = true) => new Promise(res => TL.load(url, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
function d64(s, T) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }
export async function loadMH(url, o = {}) { const J = await (await fetch(url)).json(); const root = new THREE.Group(); const B = {}, list = [];
  for (const b of J.bones) { const bn = new THREE.Bone(); bn.name = b.name; const p = V(...b.pos); if (b.parent) { bn.position.copy(p.sub(V(...J.bones.find(x => x.name === b.parent).pos))); B[b.parent].add(bn); } else { bn.position.copy(p); root.add(bn); } B[b.name] = bn; list.push(bn); }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(list); const meshes = [], morphMeshes = []; const F = { eyes: [] };
  for (const m of J.meshes) { const g = new THREE.BufferGeometry(); const pos = d64(m.pos, Float32Array);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d64(m.nrm, Float32Array), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(d64(m.uv, Float32Array), 2)); g.setIndex(new THREE.BufferAttribute(d64(m.idx, Uint32Array), 1));
    const col = m.color ? new THREE.Color().setRGB(...m.color, THREE.SRGBColorSpace) : new THREE.Color(1, 1, 1);
    const mo = { color: col }; if (m.tex) { mo.map = await texP(m.tex); } if (m.nmap) { mo.normalMap = await texP(m.nmap, false); mo.normalScale = new THREE.Vector2(o.fold ?? 1.0, o.fold ?? 1.0); }
    if (m.alpha) { mo.alphaTest = m.kind === 'lash' ? 0.3 : 0.45; mo.side = THREE.DoubleSide; }
    if (m.kind === 'eyes') mo.alphaTest = 0.5;
    const mat = toonMat(mo);
    if (m.kind === 'eyes') {   // Augen: zwei starre Kugeln am Kopf, um ihren Mittelpunkt drehbar
      const idx = d64(m.idx, Uint32Array); const head = B.Head; const inv = head.matrixWorld.clone().invert();
      m.centers.forEach((c, k) => { const C = V(...c); const P = [], N = [], U = []; const nrm = d64(m.nrm, Float32Array), uv = d64(m.uv, Float32Array);
        for (let t = 0; t < idx.length; t += 3) { const side = pos[idx[t] * 3] > 0 ? 0 : 1; if (side !== k) continue;
          for (let q = 0; q < 3; q++) { const i = idx[t + q]; P.push(pos[i * 3] - C.x, pos[i * 3 + 1] - C.y, pos[i * 3 + 2] - C.z); N.push(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]); U.push(uv[i * 2], uv[i * 2 + 1]); } }
        const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); eg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); eg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
        const piv = new THREE.Group(); piv.position.copy(C.clone().applyMatrix4(inv)); head.add(piv); const em = new THREE.Mesh(eg, mat); piv.add(em); F.eyes.push(piv); });
      continue; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(d64(m.si, Uint16Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(d64(m.sw, Float32Array), 4));
    if (m.morphs) { g.morphAttributes.position = []; const names = Object.keys(m.morphs); for (const k of names) g.morphAttributes.position.push(new THREE.BufferAttribute(d64(m.morphs[k], Float32Array), 3)); g.morphTargetsRelative = true; g.userData.morphNames = names; }
    const M = new THREE.SkinnedMesh(g, mat); M.name = m.name; M.castShadow = true; M.receiveShadow = true; M.frustumCulled = false; root.add(M); M.bind(skel);
    if (m.morphs) { M.updateMorphTargets(); morphMeshes.push(M); }
    const lw = (m.alpha || m.kind === 'mouth') ? 0 : (o.line ?? 0.0026) * (m.kind === 'cloth' ? 1.15 : 1);
    if (lw > 0) { const Lm = new THREE.SkinnedMesh(g, lineMat(lw)); Lm.frustumCulled = false; Lm.name = m.name + '_line'; root.add(Lm); Lm.bind(skel); M.userData.line = Lm; if (m.morphs) { Lm.updateMorphTargets(); morphMeshes.push(Lm); } }
    meshes.push(M); }
  const rest = {}; for (const k in B) rest[k] = { q: B[k].quaternion.clone(), p: B[k].position.clone() };
  const R = { root, o: root, B, rest, meshes, s: 1, J, F, morphMeshes, mh: true, fingerClose: 0.75 }; root.userData.rig = R; G.initPalm(R); setFaceMH(R, {}); return R; }

// o wie setFace: blink, look [x,y], brow (hoch), frown (>0 runter/boese, <0 innen hoch = Angst), open, smile, wideEye, squint
export function setFaceMH(R, o = {}) { const lk = o.look ?? [0, 0], b = o.blink ?? 0, fr = o.frown ?? 0;
  const W = { blinkL: Math.min(1, b + (o.squint ?? 0) * 0.3), blinkR: Math.min(1, b + (o.squint ?? 0) * 0.3), open: (o.open ?? 0) * 0.85, smile: Math.max(0, o.smile ?? 0), sad: Math.max(0, -(o.smile ?? 0)),
    browUp: (o.brow ?? 0) * 0.8, browIn: Math.max(0, -fr) * 0.9, browDown: Math.max(0, fr), wide: (o.wideEye ?? 0) * (1 - b), squint: (o.squint ?? 0) * 0.5, round: o.round ?? 0, wideM: o.wideM ?? 0, part: o.part ?? 0 };
  for (const M of R.morphMeshes) { const n = M.geometry.userData.morphNames; for (let i = 0; i < n.length; i++) M.morphTargetInfluences[i] = W[n[i]] ?? 0; }
  R.F.eyes.forEach(piv => piv.rotation.set(-lk[1] * 0.3, lk[0] * 0.45, 0, 'YXZ')); }
