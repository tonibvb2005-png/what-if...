// Scene kit: chunky toon characters with big sphere heads and drawn faces,
// simple rooms and props. Everything is deterministic in time t (seconds).
import * as THREE from 'three';

export { THREE };

// ---------- materials ----------
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts }));
  }
  return matCache.get(key);
}
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1a1210, side: THREE.BackSide });

export function mesh(geo, color, { outline = 0, shadow = true, opts } = {}) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : mat(color, opts));
  m.castShadow = shadow; m.receiveShadow = true;
  if (outline) {
    const o = new THREE.Mesh(geo, OUTLINE);
    o.scale.setScalar(1 + outline);
    o.castShadow = false;
    m.add(o);
  }
  return m;
}
export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
export const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
export const sph = (r, c, o) => mesh(new THREE.SphereGeometry(r, 32, 24), c, o);
export const cap = (r, l, c, o) => mesh(new THREE.CapsuleGeometry(r, l, 8, 16), c, o);
export function at(obj, x = 0, y = 0, z = 0, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }

// ---------- faces ----------
const faceCache = new Map();
// expr: eyes: open|wide|sad|half|closed|angry|smug ; mouth: frown|o|smile|flat|grin|wobble|open
//       look: [x,y] pupil offset (-1..1) ; tear, bruise, blush, sweat
export function faceTexture(expr = {}) {
  const e = { eyes: 'open', mouth: 'flat', look: [0, 0], blush: true, ...expr };
  const key = JSON.stringify(e);
  if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  // canvas spans 140deg wide x 110deg tall of the head; centre = face centre
  const cx = 512, ey = 230, sep = 118, ink = '#20160f';
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (e.blush) {
    g.fillStyle = 'rgba(240,110,110,0.35)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 175, ey + 95, 48, 24, 0, 0, 7); g.fill(); }
  }
  if (e.bruise) {
    const s = e.bruise === 'left' ? -1 : 1;
    const gr = g.createRadialGradient(cx + s * sep, ey, 20, cx + s * sep, ey, 95);
    gr.addColorStop(0, 'rgba(90,40,120,0.75)'); gr.addColorStop(1, 'rgba(90,40,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx + s * sep, ey, 95, 0, 7); g.fill();
  }
  if (e.sick) { g.fillStyle = 'rgba(80,60,40,0.18)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * sep, ey + 62, 52, 16, 0, 0, 7); g.fill(); } }
  for (const s of [-1, 1]) {
    const x = cx + s * sep;
    let rx = 46, ry = 58;
    if (e.eyes === 'wide') { rx = 58; ry = 68; }
    g.lineWidth = 9; g.strokeStyle = ink;
    if (e.eyes === 'closed') {
      g.beginPath(); g.arc(x, ey + 6, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    } else {
      g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
      const px = x + e.look[0] * 18, py = ey + 6 + e.look[1] * 16;
      g.fillStyle = ink; g.beginPath(); g.ellipse(px, py, e.eyes === 'wide' ? 20 : 25, e.eyes === 'wide' ? 22 : 30, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 8, py - 11, 8, 0, 7); g.fill();
      // lids
      g.fillStyle = e.skinLid || '#e9b48c';
      if (e.eyes === 'half' || e.eyes === 'smug') g.fillRect(x - 80, ey - 90, 160, 88);
      if (e.eyes === 'sad') { g.beginPath(); g.moveTo(x + s * 90, ey - 95); g.lineTo(x - s * 90, ey - 95); g.lineTo(x + s * 90, ey - 8); g.fill(); }
      if (e.eyes === 'angry') { g.beginPath(); g.moveTo(x - s * 90, ey - 95); g.lineTo(x + s * 90, ey - 95); g.lineTo(x - s * 90, ey - 8); g.fill(); }
      g.restore();
      g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.stroke();
      if (e.eyes === 'half' || e.eyes === 'smug') { g.beginPath(); g.moveTo(x - rx, ey - 2); g.lineTo(x + rx, ey - 2); g.stroke(); }
    }
    // brows
    g.lineWidth = 11; g.beginPath();
    const by = ey - 95;
    if (e.eyes === 'sad' || e.brows === 'sad') { g.moveTo(x - s * 45, by - 24); g.quadraticCurveTo(x, by - 14, x + s * 42, by + 6); }
    else if (e.eyes === 'angry' || e.brows === 'angry') { g.moveTo(x - s * 45, by + 16); g.lineTo(x + s * 42, by - 18); }
    else if (e.eyes === 'wide') { g.moveTo(x - 40, by - 20); g.quadraticCurveTo(x, by - 38, x + 40, by - 20); }
    else { g.moveTo(x - 40, by - 4); g.quadraticCurveTo(x, by - 16, x + 40, by - 4); }
    g.stroke();
  }
  if (e.tear) {
    const s = e.tear === 'left' ? -1 : 1, x = cx + s * (sep + 10);
    g.fillStyle = '#58b6f0'; g.strokeStyle = '#1f5f8f'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x, ey + 55); g.quadraticCurveTo(x + 22, ey + 100, x, ey + 112); g.quadraticCurveTo(x - 22, ey + 100, x, ey + 55); g.fill(); g.stroke();
  }
  if (e.stache) { g.fillStyle = e.stache; g.beginPath(); g.ellipse(cx - 34, ey + 128, 40, 15, 0.15, 0, 7); g.ellipse(cx + 34, ey + 128, 40, 15, -0.15, 0, 7); g.fill(); }
  // nose
  g.strokeStyle = ink; g.lineWidth = 8;
  g.beginPath(); g.arc(cx - 4, ey + 92, 13, -0.4 * Math.PI, 0.6 * Math.PI); g.stroke();
  // mouth
  const my = ey + 170; g.lineWidth = 9;
  g.beginPath();
  switch (e.mouth) {
    case 'frown': g.moveTo(cx - 36, my + 12); g.quadraticCurveTo(cx, my - 18, cx + 36, my + 12); g.stroke(); break;
    case 'wobble': g.moveTo(cx - 40, my + 6); g.bezierCurveTo(cx - 20, my - 14, cx - 8, my + 14, cx + 6, my - 4); g.bezierCurveTo(cx + 18, my - 16, cx + 30, my + 8, cx + 40, my + 6); g.stroke(); break;
    case 'smile': g.moveTo(cx - 40, my - 6); g.quadraticCurveTo(cx, my + 30, cx + 40, my - 6); g.stroke(); break;
    case 'grin':
      g.moveTo(cx - 70, my - 14); g.quadraticCurveTo(cx, my + 64, cx + 70, my - 14); g.closePath();
      g.fillStyle = '#fff'; g.fill(); g.stroke(); break;
    case 'o': g.ellipse(cx, my, 22, 30, 0, 0, 7); g.fillStyle = '#7a1e1e'; g.fill(); g.stroke(); break;
    case 'open': g.ellipse(cx, my, 30, 20, 0, 0, 7); g.fillStyle = '#7a1e1e'; g.fill(); g.stroke(); break;
    default: g.moveTo(cx - 28, my); g.lineTo(cx + 28, my); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  faceCache.set(key, tex);
  return tex;
}

// ---------- characters ----------
const SKIN = { light: 0xf6d0ae, mid: 0xeab58c, tan: 0xd69c70, dark: 0x9a6443, sick: 0xecd49c };
export function character(o = {}) {
  const cfg = { skin: 'mid', shirt: 0x3f7f5a, pants: 0x2b3550, shoes: 0xeeeeee, hair: 'short', hairColor: 0x2a1d15, scale: 1, sleeves: true, ...o };
  const skin = SKIN[cfg.skin] ?? cfg.skin;
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const S = cfg.scale;
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.13, 0.62, 0);
    const l = cap(0.11, 0.42, cfg.pants, { outline: 0.06 }); l.position.y = -0.3; leg.add(l);
    const sh = box(0.22, 0.12, 0.32, cfg.shoes, { outline: 0.05 }); sh.position.set(0, -0.58, 0.05); leg.add(sh);
    body.add(leg); legs.push(leg);
  }
  // torso
  const torso = cap(0.3, 0.38, cfg.shirt, { outline: 0.04 }); torso.position.y = 1.02; torso.scale.set(1, 1, 0.78); body.add(torso);
  if (cfg.collar) { const c = cyl(0.17, 0.2, 0.08, cfg.collar); c.position.y = 1.42; body.add(c); }
  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.36, 1.32, 0);
    const a = cap(0.1, 0.42, cfg.sleeves ? cfg.shirt : skin, { outline: 0.06 }); a.position.y = -0.27; arm.add(a);
    const h = sph(0.12, skin, { outline: 0.06 }); h.position.y = -0.58; arm.add(h);
    arm.rotation.z = s * 0.12;
    body.add(arm); arms.push(arm);
  }
  if (cfg.cast) { const c = cyl(0.14, 0.14, 0.3, 0xf4f4f4, { outline: 0.05 }); c.position.y = -0.5; arms[1].add(c); }
  // head
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  const R = 0.56;
  const skull = sph(R, skin, { outline: 0.035 }); head.add(skull);
  const faceGeo = new THREE.SphereGeometry(R * 1.004, 64, 32, Math.PI / 2 - (140 / 360) * Math.PI, (140 / 180) * Math.PI, Math.PI / 2 - (110 / 360) * Math.PI, (110 / 180) * Math.PI);
  const faceMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: faceTexture({}) });
  const face = new THREE.Mesh(faceGeo, faceMat); head.add(face);
  for (const s of [-1, 1]) { const ear = sph(0.12, skin, { outline: 0.06 }); ear.position.set(s * R * 0.98, -0.02, 0); ear.scale.set(0.6, 1, 0.8); head.add(ear); }
  addHair(head, cfg, R);
  root.scale.setScalar(S);
  const ch = {
    root, body, head, arms, legs, face, cfg, expr: {}, talk: false,
    setFace(expr) { ch.expr = { ...expr }; },
    pose(name) { ch.poseName = name; },
    update(t) {
      const ex = { skinLid: '#' + new THREE.Color(skin).getHexString(), ...ch.expr };
      // blink every ~3.3 s unless closed
      const ph = (t + (cfg.blinkOffset || 0)) % 3.3;
      if (ph < 0.12 && ex.eyes !== 'closed' && !ex.noBlink) ex.eyes = 'closed';
      if (ch.talk && ex.mouth !== 'grin') { const k = Math.sin(t * 22) > 0.1; ex.mouth = k ? 'open' : (ch.expr.mouth || 'flat'); }
      faceMat.map = faceTexture(ex);
      // breathing / idle
      body.position.y = Math.sin(t * 2.1 + (cfg.blinkOffset || 0)) * 0.012;
      head.rotation.z = Math.sin(t * 0.9 + (cfg.blinkOffset || 0)) * 0.03;
      const p = ch.poseName;
      if (p === 'walk') {
        const w = t * 7;
        legs[0].rotation.x = Math.sin(w) * 0.6; legs[1].rotation.x = -Math.sin(w) * 0.6;
        arms[0].rotation.x = -Math.sin(w) * 0.5; arms[1].rotation.x = Math.sin(w) * 0.5;
        body.position.y = Math.abs(Math.sin(w)) * 0.05;
      } else if (p === 'sit') {
        legs.forEach(l => l.rotation.x = -Math.PI / 2); body.position.y -= 0.42;
      } else if (p === 'hold') {
        arms.forEach((a, i) => { a.rotation.x = -1.25; a.rotation.z = (i ? -1 : 1) * 0.45; });
      } else if (p === 'phone') {
        arms[1].rotation.x = -2.3; arms[1].rotation.z = 0.5;
      } else if (p === 'shrug') {
        arms.forEach((a, i) => { a.rotation.x = -0.6; a.rotation.z = (i ? 1 : -1) * 0.5; });
      } else if (p === 'clipboard') {
        arms.forEach((a, i) => { a.rotation.x = -1.1; a.rotation.z = (i ? -1 : 1) * 0.35; });
      } else if (p === 'lie') {
        legs.forEach(l => l.rotation.x = -Math.PI / 2);
      }
    }
  };
  return ch;
}

function addHair(head, cfg, R) {
  const c = cfg.hairColor;
  if (cfg.hair === 'bald') return;
  if (cfg.hair === 'curly') {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, rows = i % 2;
      const th = 0.35 + rows * 0.45;
      const b = sph(0.17, c, { outline: 0.05 });
      b.position.set(Math.sin(a) * R * Math.sin(th) * 1.0, R * Math.cos(th) * 1.0, Math.cos(a) * R * Math.sin(th) * 1.0);
      if (b.position.z > R * 0.5 && b.position.y < R * 0.7) continue;
      head.add(b);
    }
    const top = sph(R * 0.75, c, { outline: 0.04 }); top.position.y = R * 0.45; top.scale.set(1.1, 0.7, 1.1); head.add(top);
    return;
  }
  // cap of hair over the back/top, front edge above the brows
  const geo = new THREE.SphereGeometry(R * 1.06, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const hair = mesh(geo, c, { outline: 0.03 });
  hair.rotation.x = -0.38;
  hair.position.set(0, 0.02, -0.02);
  head.add(hair);
  const back = mesh(new THREE.SphereGeometry(R * 1.05, 32, 16, Math.PI * 1.1, Math.PI * 0.8, 0.2, Math.PI * 0.45), c, { outline: 0.03 });
  head.add(back);
  if (cfg.hair === 'quiff') { const q = sph(0.22, c, { outline: 0.05 }); q.position.set(0.15, R * 0.95, 0.12); q.scale.set(1.4, 0.7, 1); head.add(q); }
  if (cfg.hair === 'bun') { const b = sph(0.2, c, { outline: 0.05 }); b.position.set(0, R * 0.85, -R * 0.55); head.add(b); }
  if (cfg.hair === 'long') {
    const l = mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.12, 0.9, 32, 1, true, Math.PI * 0.55, Math.PI * 0.9), c, { outline: 0.02 });
    l.material = mat(c, { side: THREE.DoubleSide }); l.position.y = -0.35; head.add(l);
  }
  if (cfg.hair === 'grey-side') { hair.visible = false; back.scale.setScalar(1.01); }
}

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

export function room({ w = 8, d = 8, h = 3.6, wall = 0x9cc7b8, lower = 0x5f8f86, stripe = 0xd9a441, floor = 0xb9a48a, ceiling = 0xe8e4dc, tiles = false } = {}) {
  const g = new THREE.Group();
  const fl = box(w, 0.1, d, floor); fl.position.y = -0.05; g.add(fl);
  if (tiles) {
    const tex = checker(floor, tiles); fl.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
    tex.repeat.set(w / 1.2, d / 1.2);
  }
  const walls = [
    [0, h / 2, -d / 2, w, 0], [-w / 2, h / 2, 0, d, Math.PI / 2], [w / 2, h / 2, 0, d, -Math.PI / 2], [0, h / 2, d / 2, w, Math.PI]
  ];
  for (const [x, y, z, len, ry] of walls) {
    const wg = new THREE.Group(); wg.position.set(x, 0, z); wg.rotation.y = ry;
    const up = box(len, h, 0.1, wall); up.position.y = h / 2; wg.add(up);
    const lo = box(len, 1.1, 0.12, lower); lo.position.y = 0.55; wg.add(lo);
    const st = box(len, 0.1, 0.14, stripe); st.position.y = 1.12; wg.add(st);
    g.add(wg);
  }
  const ce = box(w, 0.1, d, new THREE.MeshStandardMaterial({ color: ceiling, emissive: ceiling, emissiveIntensity: 0.45, roughness: 0.9 })); ce.position.y = h; g.add(ce);
  return g;
}

function checker(color, color2) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const a = '#' + new THREE.Color(color).getHexString(), b = '#' + new THREE.Color(color2 === true ? color : color2).offsetHSL(0, 0, -0.06).getHexString();
  g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function windowFrame({ w = 1.6, h = 1.3, frame = 0xf2efe8, glass = 0x9fc8ea, night = false, bars = false, blinds = false, emissive = 0 } = {}) {
  const g = new THREE.Group();
  const gl = box(w, h, 0.04, new THREE.MeshStandardMaterial({ color: night ? 0x1d2850 : glass, emissive: emissive || (night ? 0x0d1430 : 0x6f9fc8), emissiveIntensity: night ? 0.6 : 0.9 }), { shadow: false });
  g.add(gl);
  const t = 0.08;
  for (const [x, y, ww, hh] of [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [-w / 2, 0, t, h], [w / 2, 0, t, h], [0, 0, t * 0.7, h]]) {
    const b = box(ww, hh, 0.12, frame, { outline: 0.03 }); b.position.set(x, y, 0.04); g.add(b);
  }
  if (bars) for (let i = -2; i <= 2; i++) { const b = cyl(0.025, 0.025, h, 0x3a3f4a); b.position.set(i * w / 5.5, 0, 0.1); g.add(b); }
  if (blinds) for (let i = 0; i < 9; i++) { const b = box(w, 0.035, 0.03, 0xf3efe6); b.position.set(0, h / 2 - 0.1 - i * 0.075, 0.1); b.rotation.x = 0.6; g.add(b); }
  return g;
}

export function door({ color = 0x8a5a3a, open = 0, w = 1.0, h = 2.1, light = false } = {}) {
  const g = new THREE.Group();
  const fr = new THREE.Group();
  for (const [x, y, ww, hh] of [[-w / 2 - 0.05, h / 2, 0.1, h], [w / 2 + 0.05, h / 2, 0.1, h], [0, h + 0.05, w + 0.2, 0.1]]) { const b = box(ww, hh, 0.16, 0xe9e1d2); b.position.set(x, y, 0); fr.add(b); }
  g.add(fr);
  if (light) { const l = box(w, h, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff1c9 })); l.position.set(0, h / 2, -0.06); g.add(l); }
  const pivot = new THREE.Group(); pivot.position.set(-w / 2, 0, 0); g.add(pivot);
  const leaf = box(w, h, 0.07, color, { outline: 0.01 }); leaf.position.set(w / 2, h / 2, 0); pivot.add(leaf);
  const knob = sph(0.05, 0xd9b45a); knob.position.set(w - 0.12, h / 2, 0.07); pivot.add(knob);
  pivot.rotation.y = open;
  g.userData.pivot = pivot;
  return g;
}

// ---------- props ----------
export function bed({ sheet = 0xf4f4f2, frame = 0xbfc7cc, blanket = 0x8fb3d9, raised = 0.5 } = {}) {
  const g = new THREE.Group();
  const base = box(1.2, 0.5, 2.2, frame, { outline: 0.01 }); base.position.y = 0.35; g.add(base);
  const mat_ = box(1.1, 0.18, 2.1, sheet); mat_.position.y = 0.68; g.add(mat_);
  const back = box(1.1, 0.15, 0.9, sheet); back.position.set(0, 0.95, -0.75); back.rotation.x = raised; g.add(back);
  const pillow = box(0.8, 0.18, 0.4, 0xffffff, { outline: 0.02 }); pillow.position.set(0, 1.25, -1.0); pillow.rotation.x = raised; g.add(pillow);
  const bl = box(1.15, 0.22, 1.3, blanket, { outline: 0.01 }); bl.position.set(0, 0.84, 0.35); g.add(bl);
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
