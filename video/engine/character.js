// Characters: big sphere head with a live-drawn face, capsule body, mitten hands.
// update(t, state) drives idle breathing, blinking, eye saccades, head look-at,
// nods/shakes, shivering, walking and arm poses. All deterministic in t.
import * as THREE from 'three';
import { mesh, mat, box, cyl, sph, cap } from './prims.js';
import { drawFace, resolve } from './face.js';

export const SKIN = { light: 0xf6d0ae, mid: 0xeab58c, tan: 0xd69c70, dark: 0x9a6443, sick: 0xecd49c, pale: 0xf3dcc4 };

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (x) => x * x * (3 - 2 * x);

const ARMS = { // [rotX, rotZ] per arm [left, right]; inward = +z for left, -z for right
  idle: [[0, -0.12], [0, 0.12]],
  hold: [[-1.25, 0.45], [-1.25, -0.45]],
  carry: [[-1.0, 0.25], [-1.35, -0.55]],
  plead: [[-1.45, 0.28], [-1.45, -0.28]],
  cross: [[-1.3, 0.95], [-1.15, -0.95]],
  phone: [[0, -0.12], [-2.45, -0.5]],
  cover: [[-2.55, 0.42], [-2.55, -0.42]],
  clipboard: [[-1.1, 0.35], [-1.1, -0.35]],
  point: [[0, -0.12], [-1.55, 0.05]],
  wave: [[0, -0.12], [-2.7, 0.6]],
  limp: [[0.05, -0.05], [0.05, 0.05]],
  back: [[0.35, -0.18], [0.35, 0.18]],
  lie: [[-0.1, -0.25], [-0.1, 0.25]],
  tray: [[-1.4, 0.3], [-1.4, -0.3]],
};

export function character(o = {}) {
  const cfg = { skin: 'mid', shirt: 0x3f7f5a, pants: 0x2b3550, shoes: 0xf2f2f2, hair: 'short', hairColor: 0x2a1d15, scale: 1, sleeves: true, seed: Math.random() * 10, ...o };
  const skin = SKIN[cfg.skin] ?? cfg.skin;
  const skinHex = '#' + new THREE.Color(skin).getHexString();
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const hips = new THREE.Group(); hips.position.y = 0.62; body.add(hips);
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.13, 0, 0);
    const l = cap(0.115, 0.4, cfg.pants, { outline: 0.06 }); l.position.y = -0.29; leg.add(l);
    const sh = box(0.23, 0.13, 0.34, cfg.shoes, { outline: 0.05 }); sh.position.set(0, -0.58, 0.05); leg.add(sh);
    hips.add(leg); legs.push(leg);
  }
  const upper = new THREE.Group(); upper.position.y = 0.62; body.add(upper); // pivot at hips
  const torso = cap(0.31, 0.36, cfg.shirt, { outline: 0.04 }); torso.position.y = 0.4; torso.scale.set(1, 1, 0.8); upper.add(torso);
  if (cfg.coat) { const c = cap(0.33, 0.3, cfg.coat, { outline: 0.03 }); c.position.y = 0.36; c.scale.set(1.02, 1.05, 0.84); upper.add(c); }
  if (cfg.vest) { const v = cap(0.325, 0.2, cfg.vest, { outline: 0.03 }); v.position.y = 0.48; v.scale.set(1.01, 1, 0.83); upper.add(v); }
  if (cfg.collar) { const c = cyl(0.17, 0.2, 0.08, cfg.collar); c.position.y = 0.8; upper.add(c); }
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.37, 0.7, 0);
    const a = cap(0.1, 0.4, cfg.sleeves ? (cfg.coat || cfg.shirt) : skin, { outline: 0.06 }); a.position.y = -0.26; arm.add(a);
    const h = sph(0.12, skin, { outline: 0.06 }); h.position.y = -0.56; arm.add(h);
    upper.add(arm); arms.push(arm);
  }
  const neck = new THREE.Group(); neck.position.y = 0.86; upper.add(neck);
  const head = new THREE.Group(); head.position.y = 0.47; neck.add(head);
  const R = 0.56;
  head.add(sph(R, skin, { outline: 0.035 }));
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const faceGeo = new THREE.SphereGeometry(R * 1.004, 64, 32, Math.PI / 2 - (140 / 360) * Math.PI, (140 / 180) * Math.PI, Math.PI / 2 - (110 / 360) * Math.PI, (110 / 180) * Math.PI);
  const faceMesh = new THREE.Mesh(faceGeo, new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.75, map: tex, polygonOffset: true, polygonOffsetFactor: -2 }));
  head.add(faceMesh);
  for (const s of [-1, 1]) { const ear = sph(0.12, skin, { outline: 0.06 }); ear.position.set(s * R * 0.98, -0.02, 0); ear.scale.set(0.6, 1, 0.8); head.add(ear); }
  addHair(head, cfg, R);
  if (cfg.hat === 'police') {
    const hat = cyl(0.5, 0.42, 0.26, 0x1f3a6b, { outline: 0.03 }); hat.position.set(0, R * 0.82, -0.02); hat.rotation.x = -0.12; head.add(hat);
    const band = cyl(0.43, 0.43, 0.08, 0xe9e9e9); band.position.set(0, R * 0.7, -0.01); head.add(band);
    const visor = box(0.5, 0.04, 0.3, 0x111111); visor.position.set(0, R * 0.66, R * 0.62); visor.rotation.x = 0.25; head.add(visor);
    const badge = sph(0.06, 0xf2c94c); badge.position.set(0, R * 0.86, R * 0.42); head.add(badge);
  }
  if (cfg.cap) { const c = mesh(new THREE.SphereGeometry(R * 1.08, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cfg.cap, { outline: 0.03 }); c.rotation.x = -0.2; head.add(c); const v = box(0.6, 0.04, 0.35, cfg.cap); v.position.set(0, R * 0.55, R * 0.8); head.add(v); }
  root.scale.setScalar(cfg.scale);

  let lastKey = '';
  const ch = {
    root, body, upper, head, neck, arms, legs, cfg, skinHex, hands: arms.map(a => a.children[1]),
    // state set by the player before update
    state: {},
    update(t) {
      const st = ch.state || {};
      const seed = cfg.seed;
      // ---- face ----
      const p = { ...(st.face || resolve('neutral')) };
      // blink: about every 2.6–4.2 s, 0.16 s long
      const period = 3.3, k = Math.floor((t + seed) / period), ph = (t + seed) - k * period - hash(k + seed) * 1.6;
      p.blink = ph > 0 && ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0;
      // eye saccades + look target
      const sk = Math.floor((t + seed * 0.37) / 1.1);
      const sacc = [(hash(sk * 3.1 + seed) - 0.5) * 0.35, (hash(sk * 7.7 + seed) - 0.5) * 0.25];
      const base = p.look || st.eyeLook || [0, 0];
      p.look = [base[0] + sacc[0], base[1] + sacc[1]];
      p.talk = st.talk || 0;
      p.t = t;
      const key = JSON.stringify(p, (k2, v) => typeof v === 'number' ? Math.round(v * 40) / 40 : v);
      if (key !== lastKey) { drawFace(canvas.getContext('2d'), p, skinHex); tex.needsUpdate = true; lastKey = key; }

      // ---- body ----
      const pose = st.pose || 'stand';
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); upper.rotation.set(0, 0, 0); hips.position.y = 0.62;
      legs.forEach(l => l.rotation.set(0, 0, 0));
      const breath = Math.sin(t * 1.9 + seed);
      torso.scale.y = 1 + breath * 0.015;
      upper.rotation.z = Math.sin(t * 0.55 + seed) * 0.018;
      upper.rotation.x = (st.lean || 0);
      if (pose === 'walk' || pose === 'run') {
        const g = st.gait ?? 1, sp = pose === 'run' ? 11 : 6.5, amp = (pose === 'run' ? 0.85 : 0.5) * g;
        const w = t * sp + seed;
        legs[0].rotation.x = Math.sin(w) * amp; legs[1].rotation.x = -Math.sin(w) * amp;
        body.position.y = Math.abs(Math.cos(w)) * (pose === 'run' ? 0.09 : 0.05) * g;
        upper.rotation.y = Math.sin(w) * 0.07;
        upper.rotation.x += pose === 'run' ? 0.18 : 0.05;
        upper.rotation.z = Math.sin(w) * 0.025;
      } else if (pose === 'sit') {
        legs.forEach(l => l.rotation.x = -Math.PI / 2 + 0.05); body.position.y = -0.42;
      } else if (pose === 'kneel') {
        legs.forEach(l => l.rotation.x = -0.3); body.position.y = -0.35;
      }
      // shiver
      if (st.shiver) {
        // subtle tremble: small amplitude, two detuned frequencies so it never looks mechanical
        const tr = Math.sin(t * 23) * 0.6 + Math.sin(t * 31 + 1.3) * 0.4;
        body.position.x = tr * 0.0035 * st.shiver;
        upper.rotation.z += tr * 0.006 * st.shiver;
      }
      // ---- arms ----
      const A = ARMS[st.arms || (pose === 'walk' || pose === 'run' ? 'walk' : pose === 'lie' ? 'lie' : 'idle')] || ARMS.idle;
      arms.forEach((a, i) => {
        if ((st.arms || 'walk') === 'walk' && (pose === 'walk' || pose === 'run')) {
          const w = t * (pose === 'run' ? 11 : 6.5) + seed;
          a.rotation.set((i ? 1 : -1) * Math.sin(w) * (pose === 'run' ? 0.9 : 0.45) * (st.gait ?? 1), 0, (i ? 1 : -1) * 0.12);
        } else {
          a.rotation.set(A[i][0] + Math.sin(t * 1.1 + i + seed) * 0.03, 0, A[i][1] + (i ? 1 : -1) * breath * 0.01);
        }
        if (st.shiver) a.rotation.x += (Math.sin(t * 27 + i * 2.1) * 0.6 + Math.sin(t * 37 + i) * 0.4) * 0.01 * st.shiver;
        if ((st.arms === 'plead') && st.talk) a.rotation.x += Math.sin(t * 5) * 0.08;
      });
      // ---- head ----
      let yaw = 0, pitch = 0;
      if (st.lookAt) {
        const hp = new THREE.Vector3(); neck.getWorldPosition(hp);
        const target = new THREE.Vector3(...st.lookAt);
        const inv = new THREE.Matrix4().copy(upper.matrixWorld).invert();
        const local = target.applyMatrix4(inv).sub(hp.clone().applyMatrix4(inv));
        yaw = Math.max(-0.9, Math.min(0.9, Math.atan2(local.x, local.z)));
        pitch = Math.max(-0.45, Math.min(0.45, -Math.atan2(local.y, Math.hypot(local.x, local.z))));
      }
      pitch += (st.headDown || 0);
      if (st.nod) pitch += Math.sin(t * 4.5) * 0.12 * st.nod;
      if (st.shake) yaw += Math.sin((st.shakeT ?? t) * 4.2) * 0.32 * st.shake;
      if (st.talk) { pitch += Math.sin(t * 7.3) * 0.03 * st.talk; yaw += Math.sin(t * 3.1) * 0.025; }
      neck.rotation.set(pitch + Math.sin(t * 0.7 + seed) * 0.02, yaw + Math.sin(t * 0.43 + seed) * 0.04, Math.sin(t * 0.9 + seed) * 0.03 + (st.tilt || 0));
    },
  };
  return ch;
}

// Smooth, simple hair: one closed shell that hugs the skull, with a clean hairline that is high at the
// forehead, drops over the temples and reaches the nape at the back. No tufts or stacked layers.
function hairShell(R, { front = 0.84, side = 1.42, back = 1.95, scale = 1.05, fringe = 0, part = 0.35 } = {}) {
  const geo = new THREE.SphereGeometry(R * scale, 72, 48);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = v.length(), phi = Math.atan2(v.x, v.z); // phi 0 = front of face
    let th = Math.acos(THREE.MathUtils.clamp(v.y / r, -1, 1));
    const f = Math.cos(phi); // 1 front, -1 back
    let lim = f >= 0 ? side + (front - side) * f * f : side + (back - side) * f * f;
    if (fringe) lim += fringe * Math.exp(-((phi - part) ** 2) / 0.12) * Math.max(0, f); // soft side-swept fringe
    // tiny bit of volume on the crown, slightly flatter at the sides
    const k = th > lim ? 1 - 0.035 : 1 + 0.025 * Math.cos(th);
    th = Math.min(th, lim);
    const sp = Math.sin(th);
    v.set(Math.sin(phi) * sp, Math.cos(th), Math.cos(phi) * sp).multiplyScalar(r * k);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function addHair(head, cfg, R) {
  const c = cfg.hairColor;
  if (cfg.hair === 'bald' || cfg.hat === 'police') return;
  const style = {
    short: { front: 0.96, side: 1.38, back: 1.9, scale: 1.05, fringe: 0.12 },
    buzz: { front: 0.98, side: 1.36, back: 1.85, scale: 1.025 },
    curly: { front: 0.94, side: 1.4, back: 1.95, scale: 1.09, fringe: 0.1 },
    bun: { front: 0.96, side: 1.45, back: 2.0, scale: 1.045 },
    long: { front: 0.94, side: 1.62, back: 2.2, scale: 1.055, fringe: 0.16 },
    pigtails: { front: 0.96, side: 1.5, back: 2.0, scale: 1.045, fringe: 0.1 },
  }[cfg.hair] || { front: 0.82, side: 1.38, back: 1.9, scale: 1.05 };
  head.add(mesh(hairShell(R, style), c, { outline: 0.025 }));
  if (cfg.hair === 'bun') { const b = sph(0.19, c, { outline: 0.05 }); b.position.set(0, R * 0.72, -R * 0.72); head.add(b); }
  if (cfg.hair === 'long') {
    // straight hair falling behind the shoulders
    const l = cap(R * 0.86, 0.25, c, { outline: 0.03 }); l.position.set(0, -0.42, -0.24); l.scale.set(1.02, 1, 0.5); head.add(l);
  }
  if (cfg.hair === 'pigtails') for (const s of [-1, 1]) {
    const p = cap(0.11, 0.2, c, { outline: 0.05 }); p.position.set(s * R * 0.92, -0.22, -0.2); p.rotation.z = s * 0.25; head.add(p);
    const tie = sph(0.065, cfg.tie || 0xf2c94c, { outline: 0.05 }); tie.position.set(s * R * 0.86, 0.0, -0.2); head.add(tie);
  }
}
