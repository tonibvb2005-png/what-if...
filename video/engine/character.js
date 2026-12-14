// Characters: big sphere head with a live-drawn face, capsule body, mitten hands.
// update(t, state) drives idle breathing, blinking, eye saccades, head look-at,
// nods/shakes, shivering, walking and arm poses. All deterministic in t.
import * as THREE from 'three';
import { mesh, mat, box, cyl, sph, cap, rbox } from './prims.js';
import { drawFace, resolve } from './face.js';

export const SKIN = { light: 0xf6d0ae, mid: 0xeab58c, tan: 0xd69c70, dark: 0x9a6443, sick: 0xecd49c, pale: 0xf3dcc4 };

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (x) => x * x * (3 - 2 * x);

// Arm poses: [shoulderX, shoulderZ, elbowBend, twist] per arm [left, right].
// shoulderX < 0 lifts the arm forward; inward = +z for left, -z for right; elbowBend < 0 bends the forearm
// forward; twist turns the bend plane inwards (+ for left, - for right) so forearms can cross the body.
const ARMS = {
  idle: [[0.02, -0.1, -0.18, 0.2], [0.02, 0.1, -0.18, -0.2]],
  hold: [[-0.55, 0.35, -1.05, 0.6], [-0.55, -0.35, -1.05, -0.6]],
  carry: [[-0.5, 0.2, -1.1, 0.5], [-0.75, -0.45, -0.8, -0.5]],
  plead: [[-0.75, 0.3, -1.05, 0.45], [-0.75, -0.3, -1.05, -0.45]],
  cross: [[-0.75, 0.15, -1.6, 1.0], [-0.65, -0.15, -1.65, -1.0]],
  phone: [[0.02, -0.1, -0.18, 0.2], [-0.45, 0.5, -2.45, -0.5]],
  cover: [[-1.25, 0.3, -1.85, 0.45], [-1.25, -0.3, -1.85, -0.45]],
  clipboard: [[-0.45, 0.28, -1.25, 0.75], [-0.45, -0.28, -1.25, -0.75]],
  point: [[0.02, -0.1, -0.18, 0.2], [-1.45, 0.08, -0.12, 0]],
  wave: [[0.02, -0.1, -0.18, 0.2], [-2.3, 0.55, -0.7, -0.3]],
  limp: [[0.06, -0.05, -0.05, 0], [0.06, 0.05, -0.05, 0]],
  back: [[0.3, -0.15, -0.5, -0.6], [0.3, 0.15, -0.5, 0.6]],
  lie: [[-0.05, -0.22, -0.2, 0.2], [-0.05, 0.22, -0.2, -0.2]],
  tray: [[-0.42, 0.22, -1.3, 0.55], [-0.42, -0.22, -1.3, -0.55]],
  desk: [[-0.9, 0.25, -0.6, 0.5], [-0.9, -0.25, -0.6, -0.5]],
  headset: [[-0.9, 0.25, -0.6, 0.5], [-0.45, 0.5, -2.45, -0.5]],
  reach: [[-1.3, 0.15, -0.3, 0.3], [-1.3, -0.15, -0.3, -0.3]],
  glass: [[-2.0, 0.3, -0.7, 0.4], [-2.0, -0.3, -0.7, -0.4]],
  cash: [[0.02, -0.1, -0.18, 0.2], [-1.0, 0.1, -0.7, 0]],
};

// fabric materials: woven canvas texture + soft sheen so clothes read as cloth, not plastic
const fabCache = new Map();
function fabric(color, kind = 'cotton') {
  const key = color + kind;
  if (fabCache.has(key)) return fabCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const base = new THREE.Color(color);
  g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, 128, 128);
  const dark = '#' + base.clone().offsetHSL(0, 0, -0.06).getHexString(), lite = '#' + base.clone().offsetHSL(0, 0, 0.04).getHexString();
  if (kind === 'denim') {
    for (let i = -128; i < 128; i += 3) { g.strokeStyle = i % 2 ? dark : lite; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
  } else if (kind === 'knit') {
    for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { g.fillStyle = (x + y) % 8 ? dark : lite; g.globalAlpha = 0.35; g.fillRect(x, y, 3, 3); }
  } else {
    g.globalAlpha = 0.35;
    for (let i = 0; i < 128; i += 2) { g.fillStyle = dark; g.fillRect(i, 0, 1, 128); g.fillStyle = lite; g.fillRect(0, i, 128, 1); }
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: tex, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.8, sheenColor: base.clone().offsetHSL(0, -0.1, 0.25) });
  fabCache.set(key, m); return m;
}
const skinMat = (c) => mat(c, { roughness: 0.62 });
const shade = (c, l) => new THREE.Color(c).offsetHSL(0, 0, l).getHex();

export function character(o = {}) {
  const cfg = { skin: 'mid', shirt: 0x3f7f5a, pants: 0x2b3550, shoes: 0xf2f2f2, hair: 'short', hairColor: 0x2a1d15, scale: 1, sleeves: true, seed: Math.random() * 10, ...o };
  const skin = SKIN[cfg.skin] ?? cfg.skin;
  const skinHex = '#' + new THREE.Color(skin).getHexString();
  const SK = skinMat(skin);
  const shirtM = fabric(cfg.shirt, cfg.hoodie || cfg.sweater ? 'knit' : 'cotton');
  const pantsM = fabric(cfg.pants, cfg.jeans === false ? 'cotton' : 'denim');
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const hips = new THREE.Group(); hips.position.y = 0.62; body.add(hips);
  // pelvis + belt
  const pelvis = cap(0.27, 0.06, pantsM, { outline: 0.04 }); pelvis.position.y = 0.04; pelvis.scale.set(1, 1, 0.78); hips.add(pelvis);
  if (!cfg.noBelt) { const belt = cyl(0.275, 0.275, 0.06, shade(cfg.pants, -0.25), { outline: 0.02 }); belt.position.y = 0.17; belt.scale.set(1, 1, 0.8); hips.add(belt);
    const buckle = box(0.07, 0.05, 0.02, 0xc9b27a); buckle.position.set(0, 0.17, 0.225); hips.add(buckle); }
  const legs = [], knees = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.13, 0, 0);
    const th = cap(0.122, 0.17, pantsM, { outline: 0.05 }); th.position.y = -0.15; leg.add(th);
    const knee = new THREE.Group(); knee.position.y = -0.3; leg.add(knee);
    const sh = cap(0.112, 0.14, pantsM, { outline: 0.05 }); sh.position.y = -0.13; knee.add(sh);
    const hem = cyl(0.118, 0.12, 0.04, shade(cfg.pants, -0.08)); hem.position.y = -0.235; knee.add(hem);
    // shoe: rounded upper + contrasting sole + toe cap
    const shoe = new THREE.Group(); shoe.position.set(0, -0.275, 0.05); knee.add(shoe);
    const up = rbox(0.22, 0.1, 0.33, 0.05, cfg.shoes, { outline: 0.05 }); up.position.y = 0.01; shoe.add(up);
    const sole = rbox(0.235, 0.04, 0.345, 0.015, cfg.soles ?? (new THREE.Color(cfg.shoes).getHSL({}).l > 0.5 ? 0xd9d4cc : 0xf2f0ea)); sole.position.y = -0.045; shoe.add(sole);
    const lace = box(0.08, 0.012, 0.12, shade(cfg.shoes, -0.2)); lace.position.set(0, 0.062, 0.03); shoe.add(lace);
    hips.add(leg); legs.push(leg); knees.push(knee);
  }
  const upper = new THREE.Group(); upper.position.y = 0.62; body.add(upper); // pivot at hips
  const torso = cap(0.31, 0.36, shirtM, { outline: 0.04 }); torso.position.y = 0.4; torso.scale.set(1, 1, 0.8); upper.add(torso);
  // shirt hem over the belt
  const hemT = cyl(0.315, 0.32, 0.05, shade(cfg.shirt, -0.06)); hemT.position.y = 0.1; hemT.scale.set(1, 1, 0.8); upper.add(hemT);
  if (cfg.hoodie) {
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 24), shirtM); hood.position.set(0, 0.79, -0.06); hood.rotation.x = Math.PI / 2 + 0.25; hood.scale.set(1.05, 1.2, 1); upper.add(hood);
    const pocket = rbox(0.36, 0.14, 0.05, 0.03, shade(cfg.shirt, -0.05), { outline: 0.03 }); pocket.position.set(0, 0.24, 0.235); pocket.rotation.x = -0.12; upper.add(pocket);
    for (const s of [-1, 1]) { const str = cyl(0.012, 0.012, 0.2, 0xf2f2f2); str.position.set(s * 0.06, 0.66, 0.245); str.rotation.x = -0.1; upper.add(str); }
  } else if (cfg.sweater || cfg.tee) {
    // crew neck with a ribbed edge
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 24), mat(shade(cfg.shirt, -0.07))); rib.position.set(0, 0.8, 0.01); rib.rotation.x = Math.PI / 2 - 0.2; upper.add(rib);
    if (cfg.sweater) { const hemS = cyl(0.322, 0.322, 0.07, fabric(shade(cfg.shirt, -0.05), 'knit')); hemS.position.y = 0.13; hemS.scale.set(1, 1, 0.8); upper.add(hemS); }
  } else if (!cfg.vest) {
    // collar + button placket
    for (const s of [-1, 1]) { const c = box(0.15, 0.035, 0.1, shade(cfg.shirt, 0.04), { outline: 0.05 }); c.position.set(s * 0.09, 0.8, 0.13); c.rotation.set(-0.5, s * 0.5, s * -0.35); upper.add(c); }
    const plk = box(0.04, 0.38, 0.02, shade(cfg.shirt, -0.05)); plk.position.set(0, 0.55, 0.245); plk.rotation.x = -0.08; upper.add(plk);
    for (let i = 0; i < 3; i++) { const b = sph(0.012, 0xf2efe6); b.position.set(0, 0.68 - i * 0.12, 0.257 - i * 0.008); upper.add(b); }
  }
  if (cfg.coat) { const c = cap(0.33, 0.3, fabric(cfg.coat), { outline: 0.03 }); c.position.y = 0.36; c.scale.set(1.02, 1.05, 0.84); upper.add(c); }
  if (cfg.vest) {
    const v = cap(0.325, 0.2, fabric(cfg.vest), { outline: 0.03 }); v.position.y = 0.48; v.scale.set(1.01, 1, 0.83); upper.add(v);
    const badge = cyl(0.045, 0.045, 0.015, 0xf2c94c); badge.rotation.x = Math.PI / 2; badge.position.set(-0.13, 0.62, 0.265); upper.add(badge);
    const tag = box(0.2, 0.05, 0.01, 0xe8e8e8); tag.position.set(0, 0.44, 0.272); upper.add(tag);
    for (const s of [-1, 1]) { const pk = box(0.1, 0.08, 0.03, shade(cfg.vest, -0.05), { outline: 0.04 }); pk.position.set(s * 0.13, 0.32, 0.255); upper.add(pk); }
  }
  if (cfg.collar) { const c = cyl(0.17, 0.2, 0.08, cfg.collar); c.position.y = 0.8; upper.add(c); }
  const arms = [], elbows = [], hands = [];
  const sleeveM = cfg.sleeves ? (cfg.coat ? fabric(cfg.coat) : shirtM) : SK;
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.37, 0.7, 0);
    const shoulder = sph(0.105, sleeveM, { outline: 0.05 }); arm.add(shoulder);
    const ua = cap(0.1, 0.16, sleeveM, { outline: 0.06 }); ua.position.y = -0.14; arm.add(ua);
    const elbow = new THREE.Group(); elbow.position.y = -0.29; arm.add(elbow);
    const fa = cap(0.094, 0.13, cfg.sleeves && !cfg.shortSleeves ? sleeveM : SK, { outline: 0.06 }); fa.position.y = -0.12; elbow.add(fa);
    if (cfg.sleeves && !cfg.shortSleeves) { const cuff = cyl(0.1, 0.1, 0.045, shade(cfg.coat || cfg.shirt, -0.08)); cuff.position.y = -0.225; elbow.add(cuff); }
    // mitten hand with thumb (child of forearm; hands[i] keeps the old API)
    const hand = new THREE.Group(); hand.position.y = -0.27; elbow.add(hand);
    const palm = sph(0.115, SK, { outline: 0.06 }); palm.scale.set(0.82, 1.05, 0.72); hand.add(palm);
    const thumb = cap(0.042, 0.06, SK, { outline: 0.1 }); thumb.position.set(-s * 0.075, 0.01, 0.05); thumb.rotation.set(0.5, 0, -s * 0.6); hand.add(thumb);
    upper.add(arm); arms.push(arm); elbows.push(elbow); hands.push(hand);
  }
  const neck = new THREE.Group(); neck.position.y = 0.86; upper.add(neck);
  const neckM = cyl(0.11, 0.12, 0.16, SK); neckM.position.y = 0.02; neck.add(neckM);
  const head = new THREE.Group(); head.position.y = 0.47; neck.add(head);
  const R = 0.56;
  head.add(mesh(new THREE.SphereGeometry(R, 48, 32), SK, { outline: 0.035 }));

  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const faceGeo = new THREE.SphereGeometry(R * 1.004, 64, 32, Math.PI / 2 - (140 / 360) * Math.PI, (140 / 180) * Math.PI, Math.PI / 2 - (110 / 360) * Math.PI, (110 / 180) * Math.PI);
  const faceMesh = new THREE.Mesh(faceGeo, new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.75, map: tex, polygonOffset: true, polygonOffsetFactor: -2 }));
  head.add(faceMesh);
  for (const s of [-1, 1]) { const ear = sph(0.12, SK, { outline: 0.06 }); ear.position.set(s * R * 0.98, -0.02, 0); ear.scale.set(0.6, 1, 0.8); head.add(ear); }
  addHair(head, cfg, R);
  if (cfg.hat === 'police') {
    const hat = cyl(0.5, 0.42, 0.26, 0x1f3a6b, { outline: 0.03 }); hat.position.set(0, R * 0.82, -0.02); hat.rotation.x = -0.12; head.add(hat);
    const band = cyl(0.43, 0.43, 0.08, 0xe9e9e9); band.position.set(0, R * 0.7, -0.01); head.add(band);
    const visor = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.035, 32, 1, false, -Math.PI / 2, Math.PI), 0x111111, { outline: 0.03 }); visor.position.set(0, R * 0.68, R * 0.2); visor.scale.set(1, 1, 0.95); visor.rotation.x = 0.22; head.add(visor);
    const badge = sph(0.06, 0xf2c94c); badge.position.set(0, R * 0.86, R * 0.42); head.add(badge);
  }
  if (cfg.cap) { const c = mesh(new THREE.SphereGeometry(R * 1.08, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cfg.cap, { outline: 0.03 }); c.rotation.x = -0.2; head.add(c); const v = box(0.6, 0.04, 0.35, cfg.cap); v.position.set(0, R * 0.55, R * 0.8); head.add(v); }
  root.scale.setScalar(cfg.scale);

  let lastKey = '';
  const ch = {
    root, body, upper, head, neck, arms, legs, knees, elbows, hands, cfg, skinHex,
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
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); upper.rotation.set(0, 0, 0); hips.position.y = 0.62; hips.rotation.set(0, 0, 0);
      legs.forEach(l => l.rotation.set(0, 0, 0)); knees.forEach(k => k.rotation.set(0, 0, 0));
      const breath = Math.sin(t * 1.9 + seed);
      torso.scale.y = 1 + breath * 0.015;
      upper.rotation.x = (st.lean || 0);
      if (pose === 'walk' || pose === 'run') {
        const g = st.gait ?? 1, run = pose === 'run', sp = run ? 11 : 6.5, amp = (run ? 0.75 : 0.45) * g;
        const w = t * sp + seed;
        legs[0].rotation.x = Math.sin(w) * amp; legs[1].rotation.x = -Math.sin(w) * amp;
        // knee flexes while the leg swings forward, nearly straight when it carries the weight
        knees[0].rotation.x = (0.08 + Math.max(0, Math.sin(w + 1.2)) * (run ? 1.3 : 0.75)) * g;
        knees[1].rotation.x = (0.08 + Math.max(0, Math.sin(w + 1.2 + Math.PI)) * (run ? 1.3 : 0.75)) * g;
        body.position.y = (Math.abs(Math.cos(w)) - 0.6) * (run ? 0.07 : 0.035) * g;
        hips.rotation.y = Math.sin(w) * 0.08 * g;
        upper.rotation.y = -Math.sin(w) * 0.1 * g;            // shoulders counter-rotate against the hips
        upper.rotation.x += (run ? 0.2 : 0.06) * g;
        upper.rotation.z = Math.sin(w) * 0.02 * g;
      } else if (pose === 'sit') {
        legs.forEach(l => l.rotation.x = -Math.PI / 2 + 0.08); knees.forEach(k => k.rotation.x = Math.PI / 2 - 0.1); body.position.y = -0.3;
        upper.rotation.x += 0.05;
      } else if (pose === 'kneel') {
        legs.forEach(l => l.rotation.x = -0.15); knees.forEach(k => k.rotation.x = 1.5); body.position.y = -0.27;
      } else if (pose === 'lie') {
        legs.forEach(l => l.rotation.x = 0); knees.forEach(k => k.rotation.x = 0.05);
      } else {
        // standing: slow weight shift from one leg to the other, the relaxed knee bends a little
        const ws = Math.sin(t * 0.45 + seed * 1.7);
        body.position.x = ws * 0.018;
        hips.rotation.z = ws * 0.025; upper.rotation.z = -ws * 0.03;
        knees[ws > 0 ? 0 : 1].rotation.x = Math.abs(ws) * 0.12; legs[ws > 0 ? 0 : 1].rotation.x = -Math.abs(ws) * 0.05;
        legs[0].rotation.z = -ws * 0.025; legs[1].rotation.z = -ws * 0.025;
        upper.rotation.y = Math.sin(t * 0.31 + seed) * 0.03;
      }
      upper.rotation.z += Math.sin(t * 0.55 + seed) * 0.012;
      // shiver
      if (st.shiver) {
        const tr = Math.sin(t * 23) * 0.6 + Math.sin(t * 31 + 1.3) * 0.4;
        body.position.x += tr * 0.0035 * st.shiver;
        upper.rotation.z += tr * 0.006 * st.shiver;
      }
      // ---- arms ----
      const walking = (pose === 'walk' || pose === 'run') && (!st.arms || st.arms === 'walk');
      const A = Array.isArray(st.arms) ? st.arms : ARMS[st.arms || (pose === 'lie' ? 'lie' : 'idle')] || ARMS.idle;
      arms.forEach((a, i) => {
        const sgn = i ? -1 : 1, e = elbows[i];
        if (walking) {
          const w = t * (pose === 'run' ? 11 : 6.5) + seed, g = st.gait ?? 1;
          const sw = (i ? 1 : -1) * Math.sin(w) * (pose === 'run' ? 0.8 : 0.4) * g;
          a.rotation.set(sw, 0, -sgn * 0.1);
          e.rotation.set(-0.25 - Math.max(0, -sw) * 0.6 - (pose === 'run' ? 1.1 : 0), 0, 0);
        } else {
          const [rx, rz, eb, tw] = A[i];
          a.rotation.set(rx + Math.sin(t * 1.1 + i + seed) * 0.025, tw ?? 0, rz - sgn * breath * 0.01);
          e.rotation.set(eb + Math.sin(t * 0.9 + i * 2 + seed) * 0.03, 0, 0);
          // talking: small beat gestures with the forearms, driven by the voice level
          if (st.talk && (st.arms || 'idle') === 'idle') e.rotation.x += -0.35 * st.talk * (0.6 + 0.4 * Math.sin(t * 6 + i * 1.7));
          if (st.arms === 'plead' && st.talk) { a.rotation.x += Math.sin(t * 5) * 0.06; e.rotation.x += Math.sin(t * 5 + 1) * 0.12 * st.talk; }
        }
        if (st.shiver) a.rotation.x += (Math.sin(t * 27 + i * 2.1) * 0.6 + Math.sin(t * 37 + i) * 0.4) * 0.01 * st.shiver;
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
