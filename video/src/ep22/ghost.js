// Die Frau vor der Tuer: realistische Figur (Mixamo) + langes nasses schwarzes Haar und weisses Nachthemd,
// beide als "eng anliegende Huelle" um den gepos­ten Koerper berechnet – dadurch kann nichts in den Koerper eintauchen.
import * as THREE from 'three';
import * as G from './rig2.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hsh = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };

// Huelle: fuer Hoehe y und Winkel th der groesste Abstand von der Achse (cx,cz)
function envelope(pts, cx, cz, y0, y1, dy = 0.01, nA = 48, rMax = 0.4) {
  const nY = Math.ceil((y1 - y0) / dy) + 1, E = new Float32Array(nY * nA);
  for (const p of pts) { const iy = Math.round((p.y - y0) / dy); if (iy < 0 || iy >= nY) continue; const dx = p.x - cx, dz = p.z - cz; const r = Math.hypot(dx, dz); if (r > rMax) continue;
    const ia = ((Math.round(Math.atan2(dx, dz) / (Math.PI * 2) * nA) % nA) + nA) % nA; const k = iy * nA + ia; if (r > E[k]) E[k] = r; }
  // Luecken schliessen + glaetten (Winkel)
  for (let iy = 0; iy < nY; iy++) { const row = E.subarray(iy * nA, iy * nA + nA); const c = Float32Array.from(row);
    for (let a = 0; a < nA; a++) { let m = 0; for (let d = -2; d <= 2; d++) m = Math.max(m, c[(a + d + nA) % nA] * (1 - Math.abs(d) * 0.04)); row[a] = m; } }
  const at = (y, th) => { const iy = Math.max(0, Math.min(nY - 1, Math.round((y - y0) / dy))); const ia = ((Math.round(th / (Math.PI * 2) * nA) % nA) + nA) % nA; return E[iy * nA + ia]; };
  return { at, y0, y1 }; }

function skinnedPoints(R, filter) { const out = []; const v = V(); R.root.updateMatrixWorld(true);
  for (const M of R.meshes) { if (!M.visible || (filter && !filter(M))) continue; const pos = M.geometry.attributes.position; const step = pos.count > 40000 ? 2 : 1;
    for (let i = 0; i < pos.count; i += step) { M.getVertexPosition(i, v); v.applyMatrix4(M.matrixWorld); out.push(v.clone()); } } return out; }

function hairTex() { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.clearRect(0, 0, 64, 256);
  for (let i = 0; i < 26; i++) { const x = 3 + hsh(i) * 58, w = 1 + hsh(i + 9) * 2.2, a = 0.55 + hsh(i + 3) * 0.45, end = 256 * (0.82 + hsh(i + 5) * 0.18);
    const gr = g.createLinearGradient(0, 0, 0, end); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.85, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (hsh(i + 1) - 0.5) * 6, end * 0.4, x + (hsh(i + 2) - 0.5) * 8, end * 0.7, x + (hsh(i + 4) - 0.5) * 6, end); g.lineTo(x + w, end); g.lineTo(x + w, 0); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; }

// Frau in Grundhaltung bringen: Arme haengen leicht vom Koerper weg, Kopf minimal gesenkt
export function standPose(R) { G.rest(R); const { fwd, left, up } = G.axes(R);
  for (const [sd, s] of [['Left', 1], ['Right', -1]]) { G.aim(R, sd + 'Arm', sd + 'ForeArm', up.clone().multiplyScalar(-1).add(left.clone().multiplyScalar(s * 0.2)).add(fwd.clone().multiplyScalar(0.02)));
    G.aim(R, sd + 'ForeArm', sd + 'Hand', up.clone().multiplyScalar(-1).add(left.clone().multiplyScalar(s * 0.17)).add(fwd.clone().multiplyScalar(0.08)));
    G.handAim(R, sd + '', up.clone().multiplyScalar(-1).add(left.clone().multiplyScalar(s * 0.12)), left.clone().multiplyScalar(-s)); G.fingers(R, sd, [0.25, 0.3, 0.35, 0.4], 0.15, 0.2); }
  G.rotW(R, 'Neck', left, 0.08); G.rotW(R, 'Head', left, 0.1); R.root.updateMatrixWorld(true); }

export function makeGhost(R, o = {}) { const T = THREE; const H = o.height ?? 1.74;
  // Kleidung/Haare des Modells aus, blasse kalte Haut
  for (const M of R.meshes) { if (/Hair|Shirt|Pants|Top|Bottom|Jacket|Sweater/i.test(M.name)) M.visible = false;
    for (const mt of [].concat(M.material)) if (/Body|Eyelash/i.test(M.name)) { mt.color.setRGB(0.78, 0.84, 0.86); mt.emissive?.setRGB(0.02, 0.025, 0.03); } }
  standPose(R);
  const head = G.wp(R, 'Head'), top = G.wp(R, 'HeadTop_End'), hips = G.wp(R, 'Hips');
  // --- Nachthemd: Huelle um Rumpf + Beine in der T-Pose (ohne Arme), unten weit, zum Boden
  G.rest(R); const ptsT = skinnedPoints(R, M => /Body|Shoes|Sneaker|Boot/i.test(M.name)).filter(p => Math.abs(p.x - hips.x) < 0.2 || p.y < 1.1);
  const shY = G.wp(R, 'LeftArm').y; const dTop = shY - 0.06, dBot = 0.02, cx = hips.x, cz = hips.z;
  const envD = envelope(ptsT, cx, cz, 0, dTop + 0.05, 0.01, 48, 0.3);
  const nA = 48, rows = []; let maxR = new Float32Array(nA);
  for (let y = dTop; y >= dBot - 1e-6; y -= 0.02) { const r = new Float32Array(nA);
    for (let a = 0; a < nA; a++) { const th = a / nA * Math.PI * 2; let e = 0; for (let k = 0; k <= 4; k++) e = Math.max(e, envD.at(y + k * 0.01, th));
      e += 0.014; if (y < hips.y) { maxR[a] = Math.max(maxR[a], e); e = Math.max(e, maxR[a]) + (hips.y - y) * 0.13; } r[a] = e; } rows.push({ y, r }); }
  const dg = new T.BufferGeometry(), dp = [], du = [], di = [];
  rows.forEach((row, j) => { for (let a = 0; a <= nA; a++) { const th = a / nA * Math.PI * 2, rr = row.r[a % nA] * (1 + 0.025 * Math.sin(th * 9 + row.y * 3) * (row.y < hips.y ? 1 : 0));
    dp.push(cx + Math.sin(th) * rr, row.y, cz + Math.cos(th) * rr); du.push(a / nA * 6, row.y * 2); } });
  for (let j = 0; j < rows.length - 1; j++) for (let a = 0; a < nA; a++) { const i0 = j * (nA + 1) + a, i1 = i0 + 1, i2 = i0 + nA + 1, i3 = i2 + 1; di.push(i0, i2, i1, i1, i2, i3); }
  dg.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new T.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals();
  const dress = new T.Mesh(dg, new T.MeshStandardMaterial({ color: 0xc9c6bd, roughness: 0.92, side: T.DoubleSide })); dress.castShadow = dress.receiveShadow = true;
  // Traeger
  for (const s of [1, -1]) { const a = G.wp(R, (s > 0 ? 'Left' : 'Right') + 'Shoulder'); const st = new T.Mesh(new T.TorusGeometry(0.06, 0.006, 6, 16, Math.PI), dress.material);
    st.position.set(cx + s * 0.075, dTop, cz); st.rotation.y = Math.PI / 2; st.scale.set(1, 1.4, 1); dress.add(st); }
  // --- Haare: Straehnen von der Kopfhaut, die um den gepos­ten Koerper herabfallen (Gesicht verdeckt)
  standPose(R); const ptsP = skinnedPoints(R, M => /Body|Shoes|Sneaker/i.test(M.name)); dress.visible = true;
  const hc = V(head.x, 0, head.z + 0.015), topY = top.y; const envH = envelope(ptsP.concat(sampleDress(rows, cx, cz)), hc.x, hc.z, 0.3, topY + 0.02, 0.01, 72, 0.45);
  const eyeY = topY - 0.115; const roots = []; const nRoot = o.strands ?? 900;
  for (let i = 0; i < nRoot * 6 && roots.length < nRoot; i++) { const th = hsh(i * 3.1) * Math.PI * 2, u = hsh(i * 7.7 + 1);
    const front = Math.cos(th);   // 1 = Gesicht, -1 = Hinterkopf
    const hairline = front > 0 ? L1(topY - 0.07, topY - 0.11, Math.pow(1 - front, 1.5)) : L1(topY - 0.11, head.y + 0.02, -front);
    const y = hairline + u * (topY - hairline); const rr = envH.at(y, th); if (rr < 0.02) continue;
    roots.push({ th, y, r: rr, seed: i }); }
  const len = o.len ?? 0.82, endY = topY - len; const hp = [], hu = [], hi = [], hn = []; let vi = 0;
  for (const rt of roots) { const lay = 0.004 + hsh(rt.seed + 5) * 0.018, w = 0.011 + hsh(rt.seed + 2) * 0.008, u0 = hsh(rt.seed + 7);
    const myEnd = endY - hsh(rt.seed + 3) * 0.12 + (Math.cos(rt.th) > 0.6 ? 0.1 : 0); let r = rt.r + lay; let th = rt.th; const pts = [];
    // Gesichtsvorhang: vordere Straehnen fallen gerade nach vorn ueber das Gesicht, leichte Mitte-Scheitel-Neigung
    for (let y = rt.y; y >= myEnd; y -= 0.012) { const need = envH.at(y, th) + lay; if (need > r) r = need; th += (Math.sin(rt.seed + y * 9) * 0.0012);
      if (y < topY - 0.2) r = Math.max(need, r - 0.0009);   // unterhalb des Kopfes wieder leicht anlegen (nass, schwer)
      pts.push(V(hc.x + Math.sin(th) * r, y, hc.z + Math.cos(th) * r)); }
    if (pts.length < 3) continue; const n = pts.length;
    for (let k = 0; k < n; k++) { const p = pts[k], tdir = V(Math.cos(th), 0, -Math.sin(th)); const out = V(Math.sin(th), 0, Math.cos(th));
      for (const s of [-1, 1]) { hp.push(p.x + tdir.x * w * s * 0.5, p.y, p.z + tdir.z * w * s * 0.5); hu.push(u0 + (s + 1) * 0.08, k / (n - 1)); hn.push(out.x, 0.15, out.z); } }
    for (let k = 0; k < n - 1; k++) { const a = vi + k * 2; hi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } vi += n * 2; }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); hg.setAttribute('uv', new T.Float32BufferAttribute(hu, 2)); hg.setAttribute('normal', new T.Float32BufferAttribute(hn, 3)); hg.setIndex(hi);
  const hair = new T.Mesh(hg, new T.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.38, metalness: 0.0, alphaMap: hairTex(), alphaTest: 0.35, side: T.DoubleSide }));
  hair.castShadow = true; hair.receiveShadow = true;
  // an Knochen haengen (Kleid an Huefte, Haare an Kopf), damit beides der Ganzkoerperdrehung folgt
  attach(R.B.Hips, dress); attach(R.B.Head, hair); R.dress = dress; R.hair = hair; return R; }

function sampleDress(rows, cx, cz) { const out = []; for (const row of rows) for (let a = 0; a < row.r.length; a++) { const th = a / row.r.length * Math.PI * 2; out.push(V(cx + Math.sin(th) * row.r[a], row.y, cz + Math.cos(th) * row.r[a])); } return out; }
function attach(bone, obj) { bone.updateMatrixWorld(true); const inv = bone.matrixWorld.clone().invert(); obj.applyMatrix4(inv); bone.add(obj); }
const L1 = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
