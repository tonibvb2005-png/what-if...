// Rooms with real wall openings, windows, doors, stairs and an exterior street world.
import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, OUTLINE } from './prims.js';
import { texMat, planarUV } from './textures.js';

// rectangle [x0,x1]x[y0,y1] minus openings -> list of rects
function subtract(x0, x1, y0, y1, holes) {
  const xs = new Set([x0, x1]);
  for (const o of holes) { xs.add(Math.max(x0, Math.min(x1, o.x - o.w / 2))); xs.add(Math.max(x0, Math.min(x1, o.x + o.w / 2))); }
  const X = [...xs].sort((a, b) => a - b), out = [];
  for (let i = 0; i < X.length - 1; i++) {
    const a = X[i], b = X[i + 1]; if (b - a < 1e-4) continue;
    const mid = (a + b) / 2;
    const cut = holes.filter(o => mid > o.x - o.w / 2 && mid < o.x + o.w / 2).map(o => [Math.max(y0, o.y), Math.min(y1, o.y + o.h)]).filter(([p, q]) => q > p).sort((p, q) => p[0] - q[0]);
    let y = y0;
    for (const [p, q] of cut) { if (p > y) out.push([a, b, y, p]); y = Math.max(y, q); }
    if (y < y1) out.push([a, b, y, y1]);
  }
  return out;
}

function wallLayer(group, len, y0, y1, thick, z, material, holes, uvScale) {
  for (const [a, b, p, q] of subtract(-len / 2, len / 2, y0, y1, holes)) {
    const geo = new THREE.BoxGeometry(b - a, q - p, thick);
    planarUV(geo, 'xy', uvScale, [(a + b) / 2, (p + q) / 2, 0]);
    const m = new THREE.Mesh(geo, material); m.position.set((a + b) / 2, (p + q) / 2, z);
    m.castShadow = true; m.receiveShadow = true; group.add(m);
  }
}

// openings: { back:[{x,y,w,h}], front:[], left:[], right:[] } in each wall's local x (left→right seen from inside)
export function room({ w = 8, d = 8, h = 3.4, wall = 0xa8cdbf, lower = 0x6e9a90, stripe = 0xe0b04a, wainscot = 1.1,
  floor = 'wood', floorColor = 0xa0714a, floor2, ceiling = 0xf0ece4, openings = {}, exterior = false, brick = 0xa4563c, trim = 0xf4f1ea, noCeiling = false } = {}) {
  const g = new THREE.Group();
  const fg = new THREE.BoxGeometry(w, 0.1, d); planarUV(fg, 'xz', floor === 'tiles' ? 1.2 : 2.5);
  const fl = new THREE.Mesh(fg, texMat(floor, floor === 'tiles' ? [floorColor, floor2 ?? floorColor] : floorColor)); fl.position.y = -0.05; fl.receiveShadow = true; g.add(fl);
  const walls = {
    back: { pos: [0, 0, -d / 2], ry: 0, len: w }, front: { pos: [0, 0, d / 2], ry: Math.PI, len: w },
    left: { pos: [-w / 2, 0, 0], ry: Math.PI / 2, len: d }, right: { pos: [w / 2, 0, 0], ry: -Math.PI / 2, len: d },
  };
  const plaster = texMat('plaster', wall), low = texMat('plaster', lower), str = mat(stripe), ext = texMat('bricks', brick);
  for (const [name, W] of Object.entries(walls)) {
    const wg = new THREE.Group(); wg.position.set(...W.pos); wg.rotation.y = W.ry;
    const holes = openings[name] || [];
    wallLayer(wg, W.len + 0.2, 0, h, 0.12, 0, plaster, holes, 2.5);
    if (wainscot) {
      wallLayer(wg, W.len, 0, wainscot, 0.04, 0.08, low, holes, 2.5);
      wallLayer(wg, W.len, wainscot - 0.03, wainscot + 0.06, 0.06, 0.09, str, holes, 2.5);
    }
    if (exterior) wallLayer(wg, W.len + 0.5, -0.1, h + 0.1, 0.14, -0.13, ext, holes, 1.6);
    // reveals (jambs) so openings look like real holes in a thick wall
    for (const o of holes) {
      const t = exterior ? 0.42 : 0.2, zc = exterior ? -0.08 : 0;
      const jm = mat(trim);
      // trim reaches 1 cm into the opening so its inner faces never coincide with the wall's hole faces (z-fighting)
      const IN = 0.01;
      for (const s of [-1, 1]) { const j = box(0.06, o.h + 0.02, t + 0.004, jm, { outline: 0 }); j.position.set(o.x + s * (o.w / 2 + 0.03 - IN), o.y + o.h / 2 + 0.01, zc); wg.add(j); }
      const top = box(o.w + 0.12, 0.06, t + 0.006, jm); top.position.set(o.x, o.y + o.h + 0.03 - IN, zc); wg.add(top);
      if (o.y > 0.05) { const sill = box(o.w + 0.24, 0.06, t + 0.12, jm, { outline: 0.02 }); sill.position.set(o.x, o.y - 0.03, zc + 0.05); wg.add(sill); }
    }
    g.add(wg);
  }
  if (!noCeiling) {
    const ce = box(w + 0.3, 0.1, d + 0.3, new THREE.MeshStandardMaterial({ color: ceiling, emissive: ceiling, emissiveIntensity: 0.35, roughness: 0.9 })); ce.position.y = h + 0.05; g.add(ce);
  }
  if (exterior) {
    const roof = gableRoof(w + 0.8, d + 0.8, 1.6, 0x4b4f57); roof.position.y = h + 0.1; g.add(roof);
  }
  return g;
}

export function gableRoof(w, d, rise, color) {
  const shape = new THREE.Shape(); shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, rise); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
  planarUV(geo, 'xy', 1.2);
  const r = new THREE.Mesh(geo, texMat('roof', color)); r.castShadow = true;
  const o = new THREE.Mesh(geo, OUTLINE); o.scale.setScalar(1.01); r.add(o);
  return r;
}

// window that sits inside an opening (centre-bottom at opening.x, opening.y)
export function windowIn({ w = 1.6, h = 1.3, frame = 0xf4f1ea, mullions = true, glass = true, blinds = false } = {}) {
  const g = new THREE.Group();
  const t = 0.07;
  for (const [x, y, ww, hh] of [[0, h - t / 2, w, t], [0, t / 2, w, t], [-w / 2 + t / 2, h / 2, t, h], [w / 2 - t / 2, h / 2, t, h]]) { const b = box(ww, hh, 0.1, frame, { outline: 0.02 }); b.position.set(x, y, 0); g.add(b); }
  if (mullions) { const m = box(t * 0.7, h, 0.08, frame); m.position.set(0, h / 2, 0); g.add(m); const m2 = box(w, t * 0.7, 0.08, frame); m2.position.set(0, h * 0.62, 0); g.add(m2); }
  if (glass) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), new THREE.MeshStandardMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false })); gl.position.set(0, h / 2, -0.02); g.add(gl); }
  if (blinds) for (let i = 0; i < 9; i++) { const b = box(w - 0.1, 0.035, 0.03, 0xf3efe6); b.position.set(0, h - 0.12 - i * (h / 11), 0.08); b.rotation.x = 0.6; g.add(b); }
  return g;
}

// door leaf on a hinge; place at opening (x, 0); open: radians (negative swings inward)
export function doorLeaf({ w = 1.0, h = 2.1, color = 0x7a4b2e, open = 0, window = false, gap = 0.04 } = {}) {
  // The leaf is a little smaller than the opening (like a real door) so its faces never coincide with the
  // jambs / lintel (coplanar faces z-fight and flicker). The hinge sits just inside the opening edge.
  const g = new THREE.Group(), pivot = new THREE.Group(); pivot.position.x = -w / 2 + gap + 0.04; g.add(pivot);
  const lw = w - gap * 2 - 0.04, lh = h - gap - 0.01;
  const leaf = box(lw, lh, 0.07, color, { outline: 0.006 }); leaf.position.set(lw / 2, lh / 2, 0); pivot.add(leaf);
  const pc = new THREE.Color(color).offsetHSL(0, 0, -0.05).getHex();
  for (const y of [lh * 0.2, lh * 0.5]) { const p = box(lw * 0.7, lh * 0.2, 0.02, pc); p.position.set(lw / 2, y, 0.047); pivot.add(p); }
  if (window) { const gw = box(0.3, 0.5, 0.02, new THREE.MeshStandardMaterial({ color: 0xffe7b0, emissive: 0xffd58a, emissiveIntensity: 0.5 })); gw.position.set(lw / 2, lh * 0.8, 0.046); pivot.add(gw); }
  const knob = sph(0.05, 0xd9b45a); knob.position.set(lw - 0.12, Math.min(1.02, lh * 0.45), 0.075); pivot.add(knob);
  pivot.rotation.y = open; g.userData.pivot = pivot;
  return g;
}

export function stairs({ steps = 12, width = 1.1, rise = 0.28, run = 0.32, color = 0x8a5a3a, rail = true } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < steps; i++) {
    const s = new THREE.Mesh(planarUV(new THREE.BoxGeometry(width, rise * (i + 1), run), 'zy', 1.5), texMat('wood', color)); s.castShadow = s.receiveShadow = true;
    s.position.set(0, rise * (i + 1) / 2, -i * run); g.add(s);
    const nose = box(width + 0.02, 0.04, run + 0.02, new THREE.Color(color).offsetHSL(0, 0, -0.08).getHex()); nose.position.set(0, rise * (i + 1), -i * run); g.add(nose);
  }
  if (rail) {
    const len = Math.hypot(steps * rise, steps * run), ang = Math.atan2(steps * rise, steps * run);
    const r = box(0.08, 0.08, len, 0x5b3a24, { outline: 0.05 }); r.position.set(width / 2, 0.95 + steps * rise / 2, -(steps - 1) * run / 2); r.rotation.x = ang; g.add(r);
    for (let i = 0; i < steps; i += 2) { const p = box(0.04, 0.9, 0.04, 0xf4f1ea); p.position.set(width / 2, rise * (i + 1) + 0.45, -i * run); g.add(p); }
  }
  g.userData.stepTop = (i) => [0, rise * (i + 1), -i * run];
  return g;
}

// ---------------- exterior ----------------
export function sky(scene, { night = false, top, bottom } = {}) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#' + new THREE.Color(top ?? (night ? 0x0b1030 : 0x7fb6e8)).getHexString());
  gr.addColorStop(0.55, '#' + new THREE.Color(bottom ?? (night ? 0x2b2f5e : 0xdceaf3)).getHexString());
  gr.addColorStop(1, '#' + new THREE.Color(bottom ?? (night ? 0x2b2f5e : 0xdceaf3)).getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }));
  scene.add(s);
  if (night) {
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); moon.position.set(-30, 40, -70); scene.add(moon);
    for (let i = 0; i < 120; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.15 + Math.random() * 0.15, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c0 })); const a = Math.random() * Math.PI * 2, e = 0.25 + Math.random() * 1.1; st.position.set(Math.cos(a) * 85 * Math.cos(e), 85 * Math.sin(e), Math.sin(a) * 85 * Math.cos(e)); scene.add(st); }
  }
  return s;
}

// house facade facing +z, origin at ground centre of the front wall
export function house({ w = 7, d = 7, h = 3.4, brick = 0xa4563c, roof = 0x4b4f57, door = 0x2f5d8a, lit = 0.6, night = false, windows = 2 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(planarUV(new THREE.BoxGeometry(w, h, d), 'xy', 1.6), texMat('bricks', brick)); body.position.set(0, h / 2, -d / 2); body.castShadow = body.receiveShadow = true; g.add(body);
  const r = gableRoof(w + 0.6, d + 0.6, 1.6, roof); r.position.set(0, h, -d / 2); g.add(r);
  const ch = box(0.5, 1.2, 0.5, brick, { outline: 0.03 }); ch.position.set(w * 0.28, h + 1.2, -d * 0.6); g.add(ch);
  const dl = doorLeaf({ color: door }); dl.position.set(-w * 0.18, 0, 0.04); g.add(dl);
  const step = box(1.4, 0.15, 0.6, 0xbdb5a8); step.position.set(-w * 0.18, 0.07, 0.3); g.add(step);
  for (const [x, y] of [[w * 0.25, 1.0], [-w * 0.42 + 0.9, 1.0]].slice(0, windows)) {
    const isLit = Math.random() < lit;
    const pane = box(1.3, 1.2, 0.05, new THREE.MeshStandardMaterial({ color: isLit ? 0xffe3a0 : 0x26304a, emissive: isLit ? 0xffc46a : 0x0a1020, emissiveIntensity: isLit ? (night ? 1.6 : 0.4) : 0.4 }), { shadow: false });
    pane.position.set(x, y + 0.6, 0.02); g.add(pane);
    const wf = windowIn({ w: 1.4, h: 1.3, glass: false }); wf.position.set(x, y - 0.05, 0.06); g.add(wf);
    const sill = box(1.6, 0.07, 0.2, 0xe9e4da); sill.position.set(x, y - 0.06, 0.1); g.add(sill);
    if (isLit && night) { const l = new THREE.PointLight(0xffc06a, 1.4, 5, 1.5); l.position.set(x, y + 0.6, 1.0); g.add(l); }
  }
  return g;
}

export function street(scene, { len = 60, night = false, z = 0, width = 7 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const road = new THREE.Mesh(planarUV(new THREE.BoxGeometry(len, 0.05, width), 'xz', 4), texMat('asphalt', night ? 0x3a3d48 : 0x5b5e66, { roughness: night ? 0.35 : 0.7 })); road.position.y = -0.03; road.receiveShadow = true; g.add(road);
  for (let x = -len / 2; x < len / 2; x += 4) { const m = box(1.8, 0.012, 0.14, 0xf2f2e8, { shadow: false }); m.position.set(x, 0.0, 0); g.add(m); }
  for (const s of [-1, 1]) {
    const curb = box(len, 0.14, 0.2, 0xb8b3aa); curb.position.set(0, 0.04, s * (width / 2 + 0.1)); g.add(curb);
    const walk = new THREE.Mesh(planarUV(new THREE.BoxGeometry(len, 0.1, 1.8), 'xz', 1.0), texMat('tiles', [0xb9b4ab, 0xaca79e])); walk.position.set(0, 0.05, s * (width / 2 + 1.1)); walk.receiveShadow = true; g.add(walk);
  }
  const grass = new THREE.Mesh(planarUV(new THREE.BoxGeometry(len, 0.05, 40), 'xz', 3), texMat('grass', night ? 0x2f4a32 : 0x6f9a52)); grass.position.set(0, -0.04, 0); grass.receiveShadow = true;
  const gr1 = grass.clone(); gr1.position.z = -(width / 2 + 2 + 20); g.add(gr1);
  const gr2 = grass.clone(); gr2.position.z = (width / 2 + 2 + 20); g.add(gr2);
  scene.add(g);
  return g;
}

export function streetLamp({ on = true } = {}) {
  const g = new THREE.Group();
  const pole = cyl(0.07, 0.09, 4.2, 0x3c4048, { outline: 0.04 }); pole.position.y = 2.1; g.add(pole);
  const arm = box(0.9, 0.08, 0.08, 0x3c4048); arm.position.set(0.42, 4.15, 0); g.add(arm);
  const head = box(0.5, 0.16, 0.3, 0x2c3038, { outline: 0.04 }); head.position.set(0.85, 4.08, 0); g.add(head);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), new THREE.MeshBasicMaterial({ color: on ? 0xfff0c0 : 0x888888 })); bulb.position.set(0.85, 3.99, 0); g.add(bulb);
  if (on) { const l = new THREE.SpotLight(0xffd79a, 18, 14, 0.85, 0.6, 1.3); l.position.set(0.85, 3.95, 0); l.target.position.set(0.9, 0, 0); g.add(l, l.target); l.castShadow = false; }
  return g;
}

export function tree({ h = 3.2, color = 0x4e8a46 } = {}) {
  const g = new THREE.Group();
  const trunk = cyl(0.12, 0.18, h * 0.55, 0x6b4a33, { outline: 0.05 }); trunk.position.y = h * 0.27; g.add(trunk);
  for (const [x, y, z, r] of [[0, h * 0.75, 0, 1.0], [0.55, h * 0.62, 0.1, 0.7], [-0.5, h * 0.65, -0.1, 0.75], [0.1, h * 0.98, 0.1, 0.7]]) {
    const b = sph(r, new THREE.Color(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.06).getHex(), { outline: 0.03 }); b.position.set(x, y, z); g.add(b);
  }
  return g;
}

export function hedge(len = 3, color = 0x3f7040) { const h = box(len, 0.8, 0.6, color, { outline: 0.02 }); h.position.y = 0.4; const g = new THREE.Group(); g.add(h); return g; }

export function car({ color = 0x2f5d8a, dent = false, blood = false, headlights = false, tail = false, police = false } = {}) {
  const g = new THREE.Group(); // faces +z, length along z
  const L = 3.9, W = 1.75;
  const bodyM = police ? mat(0xe8ecef, { roughness: 0.4 }) : mat(color, { roughness: 0.35, metalness: 0.15 });
  const lower = box(W, 0.6, L, bodyM, { outline: 0.02 }); lower.position.y = 0.55; g.add(lower);
  const cabin = box(W * 0.86, 0.55, L * 0.5, bodyM, { outline: 0.02 }); cabin.position.set(0, 1.12, -0.25); g.add(cabin);
  const glassM = new THREE.MeshStandardMaterial({ color: 0x1b2740, roughness: 0.15, metalness: 0.4 });
  const ws = box(W * 0.8, 0.45, 0.04, glassM); ws.position.set(0, 1.13, 0.71); ws.rotation.x = -0.35; g.add(ws);
  const rw = box(W * 0.8, 0.45, 0.04, glassM); rw.position.set(0, 1.13, -1.21); rw.rotation.x = 0.35; g.add(rw);
  for (const s of [-1, 1]) { const sw = box(0.04, 0.38, L * 0.44, glassM); sw.position.set(s * W * 0.431, 1.15, -0.25); g.add(sw); }
  if (police) {
    for (const s of [-1, 1]) { const st = box(0.03, 0.16, L * 0.96, 0x1f4fa8); st.position.set(s * W * 0.502, 0.6, 0); g.add(st); }
    const hood = box(W * 1.002, 0.04, 1.0, 0x1f4fa8); hood.position.set(0, 0.86, 1.45); g.add(hood);
  }
  const wheels = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const wh = new THREE.Group(); wh.position.set(x * W * 0.47, 0.33, z * L * 0.32);
    const tyre = cyl(0.33, 0.33, 0.26, 0x151515, { outline: 0.04 }, 20); tyre.rotation.z = Math.PI / 2; wh.add(tyre);
    const hub = cyl(0.17, 0.17, 0.28, 0xb8bcc2, {}, 12); hub.rotation.z = Math.PI / 2; wh.add(hub);
    g.add(wh); wheels.push(wh);
  }
  const hlM = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: headlights ? 2.5 : 0.2 });
  for (const s of [-1, 1]) {
    const hl = box(0.36, 0.16, 0.05, hlM); hl.position.set(s * W * 0.33, 0.68, L / 2 + 0.01); g.add(hl);
    const tl = box(0.32, 0.14, 0.05, new THREE.MeshStandardMaterial({ color: 0xa01818, emissive: 0xff2020, emissiveIntensity: tail ? 2.2 : 0.3 })); tl.position.set(s * W * 0.36, 0.7, -L / 2 - 0.01); g.add(tl);
  }
  const bump = box(W * 1.02, 0.18, 0.14, 0x2a2a2e, { outline: 0.03 }); bump.position.set(0, 0.36, L / 2 + 0.04); g.add(bump);
  const rb = bump.clone(); rb.position.z = -L / 2 - 0.04; g.add(rb);
  // German-style licence plate (texture, not a bare white box that blooms into a glowing bar)
  const pm = decal(256, 56, (x) => { x.fillStyle = '#e9e7df'; x.fillRect(0, 0, 256, 56); x.fillStyle = '#1d3f9a'; x.fillRect(0, 0, 26, 56); x.strokeStyle = '#222'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 52);
    x.fillStyle = '#1a1a1a'; x.font = 'bold 38px sans-serif'; x.textBaseline = 'middle'; x.fillText(police ? 'BP 1-110' : 'HB-K 482', 36, 30); });
  pm.color = new THREE.Color(0xbdbbb4);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), pm); plate.position.set(0, 0.36, L / 2 + 0.115); g.add(plate);
  if (headlights) for (const s of [-1, 1]) { const l = new THREE.SpotLight(0xfff0c8, 14, 16, 0.5, 0.5, 1.2); l.position.set(s * 0.6, 0.7, L / 2); l.target.position.set(s * 0.6, 0, L / 2 + 8); g.add(l, l.target); }
  if (tail) { const l = new THREE.PointLight(0xff2020, 2, 4, 1.5); l.position.set(0, 0.7, -L / 2 - 0.4); g.add(l); }
  if (dent) {
    bump.rotation.y = 0.22; bump.rotation.z = -0.08; bump.position.x = -0.15; bump.position.z -= 0.08;
    const crack = decal(256, 128, (x) => { x.strokeStyle = '#222'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(128, 64); x.lineTo(128 + Math.cos(i * 0.7) * 120, 64 + Math.sin(i * 0.7) * 60); x.stroke(); } });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), crack); cm.position.set(W * 0.33, 0.68, L / 2 + 0.04); g.add(cm);
  }
  if (blood) {
    const bm = decal(256, 256, (x) => {
      x.fillStyle = 'rgba(120,6,6,0.97)';
      for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(128 + (Math.random() - 0.5) * 90, 100 + (Math.random() - 0.5) * 60, 4 + Math.random() * 13, 0, 7); x.fill(); }
      for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(128 + (Math.random() - 0.5) * 200, 100 + (Math.random() - 0.5) * 140, 1.5 + Math.random() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 4; i++) { const sx = 95 + Math.random() * 70; x.fillRect(sx, 105, 4, 30 + Math.random() * 45); x.beginPath(); x.arc(sx + 2, 140 + Math.random() * 40, 4.5, 0, 7); x.fill(); }
    });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), bm); b.position.set(W * 0.22, 0.42, L / 2 + 0.12); g.add(b);
  }
  let bar;
  if (police) {
    bar = new THREE.Group(); bar.position.set(0, 1.45, -0.25); g.add(bar);
    const base = box(1.1, 0.1, 0.3, 0x222222); bar.add(base);
    const L1 = new THREE.MeshStandardMaterial({ color: 0x2a5bff, emissive: 0x2a5bff, emissiveIntensity: 3 }), L2 = L1.clone();
    const b1 = box(0.45, 0.14, 0.26, L1); b1.position.set(-0.28, 0.1, 0); bar.add(b1);
    const b2 = box(0.45, 0.14, 0.26, L2); b2.position.set(0.28, 0.1, 0); bar.add(b2);
    const p1 = new THREE.PointLight(0x3a6bff, 10, 16, 1.2); p1.position.set(-0.6, 0.4, 0); bar.add(p1);
    const p2 = new THREE.PointLight(0x3a6bff, 10, 16, 1.2); p2.position.set(0.6, 0.4, 0); bar.add(p2);
    g.userData.update = (t) => {
      const ph = (t * 2.6) % 1, a = ph < 0.25 || (ph > 0.35 && ph < 0.5) ? 1 : 0, b = ph > 0.55 && ph < 0.8 || ph > 0.85 ? 1 : 0;
      L1.emissiveIntensity = 0.3 + a * 4; L2.emissiveIntensity = 0.3 + b * 4; p1.intensity = a * 14; p2.intensity = b * 14;
    };
  }
  g.userData.wheels = wheels;
  return g;
}

function decal(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false });
}

// rain that only falls where it is allowed (e.g. outside the house: z < zMax)
export function rainBox({ count = 900, x = [-15, 15], z = [-25, -4], top = 9, color = 0xb9c6f0 } = {}) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 6); const seeds = [];
  for (let i = 0; i < count; i++) seeds.push([x[0] + Math.random() * (x[1] - x[0]), Math.random() * top, z[0] + Math.random() * (z[1] - z[0])]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  lines.frustumCulled = false;
  lines.userData.update = (t) => {
    for (let i = 0; i < count; i++) { const [a, y0, c] = seeds[i]; const y = top - ((top - y0 + t * 11) % top); pos.set([a, y, c, a - 0.03, y - 0.45, c], i * 6); }
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
}
