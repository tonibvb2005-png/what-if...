// Props, lights and camera helpers.
import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, cap } from './prims.js';

// ---------- environments ----------
export function lights(scene, { day = true, warm = 0xffe2b8, key = [3, 6, 4], intensity = 2.2, amb = 0.9 } = {}) {
  const hemi = new THREE.HemisphereLight(day ? 0xdfefff : 0x4a5a9a, day ? 0x6b5444 : 0x1a1426, amb);
  scene.add(hemi);
  const d = new THREE.DirectionalLight(warm, intensity);
  d.position.set(...key); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024); d.shadow.radius = 4; d.shadow.bias = -0.0008;
  Object.assign(d.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 30 });
  scene.add(d);
  return { hemi, d };
}

export function bed({ sheet = 0xf4f4f2, frame = 0xbfc7cc, blanket = 0x8fb3d9, raised = 0.5, back = true, pillow: withPillow = true } = {}) {
  const g = new THREE.Group();
  const base = box(1.2, 0.5, 2.2, frame, { outline: 0.01 }); base.position.y = 0.35; g.add(base);
  const mat_ = box(1.1, 0.18, 2.1, sheet); mat_.position.y = 0.68; g.add(mat_);
  if (back) { const bk = box(1.1, 0.15, 0.9, sheet); bk.position.set(0, 0.95, -0.75); bk.rotation.x = raised; g.add(bk); }
  if (withPillow) { const pillow = box(0.8, 0.18, 0.4, 0xffffff, { outline: 0.02 }); pillow.position.set(0, 1.25, -1.0); pillow.rotation.x = raised; g.add(pillow); }
  if (blanket != null) { const bl = box(1.15, 0.22, 1.3, blanket, { outline: 0.01 }); bl.position.set(0, 0.84, 0.35); g.add(bl); }
  for (const z of [-1.05, 1.05]) { const r = box(1.25, 0.5, 0.06, frame); r.position.set(0, 0.85, z); g.add(r); }
  return g;
}

export function monitor() {
  const g = new THREE.Group();
  const pole = cyl(0.03, 0.03, 1.4, 0x9aa3ab); pole.position.y = 0.7; g.add(pole);
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = box(0.62, 0.42, 0.08, new THREE.MeshBasicMaterial({ map: tex })); scr.position.y = 1.55; g.add(scr);
  const sh = box(0.7, 0.5, 0.06, 0x4b535b); sh.position.set(0, 1.55, -0.05); g.add(sh);
  g.userData.update = (t) => {
    const x = c.getContext('2d'); x.fillStyle = '#071410'; x.fillRect(0, 0, 256, 160);
    x.strokeStyle = '#4dff8a'; x.lineWidth = 4; x.beginPath();
    for (let i = 0; i < 256; i += 2) {
      const ph = ((i / 256) * 2 + t * 1.1) % 1;
      const y = ph > 0.45 && ph < 0.5 ? 40 : ph > 0.5 && ph < 0.55 ? 120 : 82;
      i ? x.lineTo(i, y) : x.moveTo(i, y);
    }
    x.stroke(); x.fillStyle = '#4dff8a'; x.font = 'bold 30px sans-serif'; x.fillText('52', 200, 32);
    tex.needsUpdate = true;
  };
  return g;
}

export function ivPole() {
  const g = new THREE.Group();
  const p = cyl(0.025, 0.025, 2.0, 0xb8c0c6); p.position.y = 1.0; g.add(p);
  const bag = box(0.22, 0.32, 0.06, new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.8 })); bag.position.set(0.12, 1.85, 0); g.add(bag);
  const base = cyl(0.25, 0.25, 0.04, 0x9aa3ab); g.add(base);
  return g;
}

export function table({ w = 1.4, d = 0.8, h = 0.78, color = 0x9a6a45 } = {}) {
  const g = new THREE.Group();
  const top = box(w, 0.07, d, color, { outline: 0.02 }); top.position.y = h; g.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.07, h, 0.07, color); l.position.set(x * (w / 2 - 0.08), h / 2, z * (d / 2 - 0.08)); g.add(l); }
  return g;
}

export function cake({ candles = 8, lit = 1 } = {}) {
  const g = new THREE.Group();
  const plate = cyl(0.3, 0.3, 0.02, 0xffffff); g.add(plate);
  const c = cyl(0.22, 0.22, 0.18, 0xf7d7e3, { outline: 0.04 }); c.position.y = 0.1; g.add(c);
  const icing = cyl(0.225, 0.225, 0.04, 0xe46f9a); icing.position.y = 0.19; g.add(icing);
  const flames = [];
  for (let i = 0; i < candles; i++) {
    const a = (i / candles) * Math.PI * 2;
    const cd = cyl(0.012, 0.012, 0.1, i % 2 ? 0x6cc3f0 : 0xf5e06a); cd.position.set(Math.cos(a) * 0.14, 0.26, Math.sin(a) * 0.14); g.add(cd);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd36b }));
    f.scale.set(1, 1.8, 1); f.position.set(cd.position.x, 0.34, cd.position.z); f.visible = !!lit; g.add(f); flames.push(f);
  }
  const pl = new THREE.PointLight(0xffb45a, lit ? 1.2 : 0, 2.5, 1.5); pl.position.y = 0.5; g.add(pl);
  g.userData.update = (t) => { flames.forEach((f, i) => f.scale.y = 1.6 + Math.sin(t * 17 + i) * 0.3); pl.intensity = lit ? 1.1 + Math.sin(t * 13) * 0.2 : 0; };
  return g;
}

export function suitcase(color = 0x6b3b2a) {
  const g = new THREE.Group();
  const b = box(0.55, 0.42, 0.2, color, { outline: 0.03 }); g.add(b);
  const h = box(0.18, 0.05, 0.05, 0x222222); h.position.y = 0.24; g.add(h);
  return g;
}

export function couch(color = 0x5b6c8f) {
  const g = new THREE.Group();
  const s = box(2.0, 0.45, 0.9, color, { outline: 0.01 }); s.position.y = 0.25; g.add(s);
  const b = box(2.0, 0.7, 0.25, color, { outline: 0.01 }); b.position.set(0, 0.7, -0.35); g.add(b);
  for (const x of [-1.05, 1.05]) { const a = box(0.2, 0.6, 0.9, color); a.position.set(x, 0.45, 0); g.add(a); }
  return g;
}

export function cardBox({ n = 20 } = {}) {
  const g = new THREE.Group();
  const b = box(0.5, 0.25, 0.36, 0xc9a06a, { outline: 0.03 }); b.position.y = 0.125; g.add(b);
  const cols = [0xffffff, 0xf8eecf, 0xe8f1ff, 0xffe3ea];
  for (let i = 0; i < n; i++) {
    const e = box(0.4, 0.28, 0.012, cols[i % 4], { outline: 0.06 });
    e.position.set(-0.02 + Math.sin(i) * 0.02, 0.3, -0.13 + i * 0.013); e.rotation.x = -0.1; e.rotation.z = Math.sin(i * 3) * 0.05; g.add(e);
  }
  return g;
}

export function phoneProp() { return box(0.09, 0.18, 0.015, 0x15171c, { outline: 0.08 }); }

export function lamp(color = 0xfff0c8, intensity = 6) {
  const g = new THREE.Group();
  const shade = cyl(0.25, 0.4, 0.2, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: 1.5 }));
  g.add(shade);
  const l = new THREE.PointLight(color, intensity, 9, 1.4); l.position.y = -0.3; l.castShadow = false; g.add(l);
  return g;
}

export function tube(w = 1.6) {
  return box(w, 0.06, 0.25, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 3 }), { shadow: false });
}

export function rain(scene, { count = 500, area = 14, center = [0, 0, 0] } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 6), seeds = [];
  for (let i = 0; i < count; i++) seeds.push([Math.random() * area - area / 2, Math.random() * 8, Math.random() * area - area / 2]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xaab8e6, transparent: true, opacity: 0.55 }));
  lines.position.set(...center);
  scene.add(lines);
  return (t) => {
    for (let i = 0; i < count; i++) {
      const [x, y0, z] = seeds[i]; const y = 8 - ((8 - y0 + t * 9) % 8);
      pos.set([x, y, z, x - 0.02, y - 0.35, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
}

export function stars(n = 40) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }));
    s.position.set(Math.random() * 20 - 10, 4 + Math.random() * 6, -12); g.add(s);
  }
  return g;
}

// ---------- camera helpers ----------
export function headPos(ch) {
  ch.root.updateMatrixWorld(true);
  const v = new THREE.Vector3(); ch.head.getWorldPosition(v); return v.toArray();
}
const fwd = (ry) => [Math.sin(ry), 0, Math.cos(ry)];
const right = (ry) => [Math.cos(ry), 0, -Math.sin(ry)];
// camera in front of a character's face
export function camOn(ch, { dist = 3.0, dy = 0.15, side = 0, lookDy = -0.15, fov = 46, ...rest } = {}) {
  const h = headPos(ch), ry = ch.root.rotation.y, f = fwd(ry), r = right(ry);
  return { pos: [h[0] + f[0] * dist + r[0] * side, h[1] + dy, h[2] + f[2] * dist + r[2] * side], look: [h[0], h[1] + lookDy, h[2]], fov, ...rest };
}
// over the shoulder of a looking at b
export function overShoulder(a, b, { back = 0.9, side = 0.5, up = 0.15, fov = 40, lookDy = -0.1, ...rest } = {}) {
  const ha = headPos(a), hb = headPos(b), ry = a.root.rotation.y, f = fwd(ry), r = right(ry);
  return { pos: [ha[0] - f[0] * back + r[0] * side, ha[1] + up, ha[2] - f[2] * back + r[2] * side], look: [hb[0], hb[1] + lookDy, hb[2]], fov, ...rest };
}
export function face(a, b) { // rotate a to face b (y only)
  a.root.rotation.y = Math.atan2(b.root.position.x - a.root.position.x, b.root.position.z - a.root.position.z);
}
