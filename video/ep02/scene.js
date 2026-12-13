// Episode 02 – "POV: You volunteered to save Chernobyl".
// Low-poly first-person scene, every frame a pure function of time t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { STORY } from './story.js';

export const W = 720, H = 1280, DURATION = 64;
const T_IN = 4.0, T_OUT = 50.4; // interior between these times

// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const ease = k => k * k * (3 - 2 * k);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const C = (hex) => new THREE.Color(hex);
const matCache = {};
function mat(hex, opts = {}) {
  const key = hex + JSON.stringify(opts, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (!matCache[key]) {
    const { rough = 0.82, metal = 0, ...rest } = opts;
    matCache[key] = new THREE.MeshStandardMaterial({ color: hex, flatShading: true, roughness: rough, metalness: metal, ...rest });
  }
  return matCache[key];
}
// procedural grime: blotches, water streaks and a dark tide line, multiplied onto base colours
function grimeCanvas(seed, { streaks = true, tide = -1, base = 225 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 46, a = 0.05 + r() * 0.12;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); const v = r() < 0.75 ? 40 : 255;
    gr.addColorStop(0, `rgba(${v},${v},${v},${a})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  if (streaks) for (let i = 0; i < 45; i++) {
    const x = r() * 256, y = r() * 120, len = 40 + r() * 200, w = 1 + r() * 4;
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(30,30,25,0.22)'); gr.addColorStop(1, 'rgba(30,30,25,0)');
    g.fillStyle = gr; g.fillRect(x, y, w, len);
  }
  if (tide >= 0) { const gr = g.createLinearGradient(0, tide - 30, 0, 256); gr.addColorStop(0, 'rgba(20,24,18,0)'); gr.addColorStop(0.12, 'rgba(20,24,18,0.5)'); gr.addColorStop(1, 'rgba(10,12,9,0.65)'); g.fillStyle = gr; g.fillRect(0, tide - 30, 256, 286 - tide); }
  const d = g.getImageData(0, 0, 256, 256); // fine speckle
  for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * 26; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
  g.putImageData(d, 0, 0);
  return c;
}
const GRIME = { wall: grimeCanvas(3), low: grimeCanvas(5, { tide: 150 }), floor: grimeCanvas(7, { streaks: false, base: 200 }), ceil: grimeCanvas(11, { streaks: false }) };
function texMat(hex, canvas, ru, rv, opts = {}) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ru, rv);
  t.anisotropy = 4;
  const { rough = 0.8, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color: hex, map: t, roughness: rough, metalness: 0, flatShading: true, ...rest });
}
function basic(r, g, b, opts = {}) { const m = new THREE.MeshBasicMaterial(opts); m.color.setRGB(r, g, b); return m; }
let PARENT = null; // group that new meshes go into
function box(w, h, d, m, x = 0, y = 0, z = 0, parent) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  (parent || PARENT || scene).add(mesh);
  return mesh;
}
function cyl(r, len, m, axis, x, y, z, seg = 10, parent) {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2);
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true;
  (parent || PARENT || scene).add(mesh); return mesh;
}
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = radialTex([[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,255,255,0.6)'], [0.45, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]);
const smokeTex = radialTex([[0, 'rgba(255,255,255,0.8)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
function glow(r, g, b, size, parent, pos) {
  const m = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  m.color.setRGB(r, g, b);
  const s = new THREE.Sprite(m); s.scale.setScalar(size); if (pos) s.position.copy(pos);
  (parent || PARENT || scene).add(s); return s;
}
function textPlane(lines, w, h, { bg = '#d8c23a', fg = '#151515', font = 'bold 54px "DejaVu Sans"', border = true, trefoil = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (border) { g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, c.width - 20, c.height - 20); }
  let x0 = c.width / 2;
  if (trefoil) {
    const cx = 95, cy = c.height / 2, r = Math.min(70, c.height * 0.36); g.fillStyle = fg;
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a - 0.5, a + 0.5); g.closePath(); g.fill(); }
    g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r * 0.28, 0, 7); g.fill(); g.fillStyle = fg; g.beginPath(); g.arc(cx, cy, r * 0.17, 0, 7); g.fill();
    x0 = c.width / 2 + 70;
  }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, x0, c.height / 2 + (i - (lines.length - 1) / 2) * 62));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  m.receiveShadow = true; (PARENT || scene).add(m); return m;
}

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.id = 'gl'; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, W / H, 0.04, 900); scene.add(camera);
scene.fog = new THREE.FogExp2(C('#07100c'), 0.09);
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.8, 0.55, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());

const INT = new THREE.Group(), EXT = new THREE.Group(); scene.add(INT, EXT);

// ---------------------------------------------------------------- sky (exterior)
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: C('#04090f') }, hor: { value: C('#1b3140') }, fire: { value: C('#7a3410') }, dawn: { value: 0 } },
  vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top,hor,fire; uniform float dawn; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){
      float h=vDir.y;
      vec3 t2=mix(top, vec3(0.06,0.13,0.22), dawn), h2=mix(hor, vec3(0.75,0.42,0.22), dawn);
      vec3 c=mix(h2,t2,smoothstep(-0.05,0.6,h));
      vec2 fd=normalize(vec2(0.25,-1.0)); float f=pow(max(0.,dot(normalize(vDir.xz),fd)),6.)*exp(-max(h,0.)*5.);
      c+=fire*f*(1.-dawn*0.5);
      vec3 q=floor(vDir*380.); float s=hash(q);
      if(s>0.998 && h>0.1) c+=vec3(0.5,0.55,0.7)*(s-0.998)*500.*(1.-dawn);
      gl_FragColor=vec4(c,1.0);
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), skyMat); sky.renderOrder = -10; EXT.add(sky);

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight(C('#2c4a3c'), C('#050806'), 0.35); scene.add(hemi);
const sun = new THREE.DirectionalLight(C('#9fb8d0'), 0.0); sun.position.set(-80, 60, 60); scene.add(sun);

// ================================================================ EXTERIOR
PARENT = EXT;
{
  const r = rng(4);
  const g = new THREE.PlaneGeometry(600, 600, 120, 120); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -r() * 0.15);
  g.computeVertexNormals();
  const ground = new THREE.Mesh(g, texMat('#3a3f3a', GRIME.floor, 60, 60, { rough: 1 })); ground.receiveShadow = true; EXT.add(ground);
  box(400, 0.05, 10, texMat('#2a2d2e', GRIME.floor, 60, 2, { rough: 0.85 }), 0, 0.02, -50).castShadow = false; // road along the plant
  // main turbine hall + reactor blocks
  const wallC = texMat('#a3a8a4', GRIME.wall, 12, 3), wallD = mat('#8c918d');
  box(110, 26, 30, wallC, -15, 13, -85);
  for (let x = -68; x < 40; x += 6) box(0.6, 26, 30.4, wallD, x, 13, -85).castShadow = false;
  for (let x = -66; x < 40; x += 4) box(2.4, 1.2, 0.2, basic(0.9, 0.75, 0.45), x, 6, -69.9).castShadow = false; // lit windows
  box(36, 22, 34, wallC, 58, 11, -87); // unit 4 base
  for (let x = 42; x < 76; x += 5) box(0.6, 22, 34.4, wallD, x, 11, -87).castShadow = false;
  // destroyed upper part: jagged remains
  const rr = rng(8);
  for (let i = 0; i < 26; i++) {
    const x = 41 + rr() * 34, h = 3 + rr() * 14, w = 1 + rr() * 4;
    const b = box(w, h, 1 + rr() * 4, wallD, x, 22 + h / 2 - rr() * 2, -71 - rr() * 32); b.rotation.set((rr() - 0.5) * 0.5, rr(), (rr() - 0.5) * 0.6);
  }
  box(30, 2, 28, basic(3.2, 1.3, 0.35), 58, 22.5, -88).castShadow = false; // glowing core
  glow(3, 1.3, 0.4, 40, EXT, V(58, 26, -86));
  // ventilation stack: red/white bands + lattice
  for (let i = 0; i < 10; i++) cyl(3.0, 7.5, mat(i % 2 ? '#c8cbc6' : '#b0342a'), null, 30, 3.75 + i * 7.5, -80, 12);
  for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) box(0.5, 72, 0.5, mat('#6d706c'), 30 + dx, 36, -80 + dz);
  for (let y = 6; y < 72; y += 6) {
    box(10.5, 0.3, 0.3, mat('#6d706c'), 30, y, -75); box(10.5, 0.3, 0.3, mat('#6d706c'), 30, y, -85);
    box(0.3, 0.3, 10.5, mat('#6d706c'), 25, y, -80); box(0.3, 0.3, 10.5, mat('#6d706c'), 35, y, -80);
  }
  glow(4, 0.3, 0.2, 3, EXT, V(30, 76, -80));
  // fence + lamps + fire trucks
  for (let x = -60; x < 90; x += 3) box(0.08, 2.2, 0.08, mat('#555a58'), x, 1.1, -62);
  box(150, 1.6, 0.03, new THREE.MeshStandardMaterial({ color: '#555a58', transparent: true, opacity: 0.35 }), 15, 1.4, -62).castShadow = false;
  for (let x = -40; x < 90; x += 18) { box(0.15, 8, 0.15, mat('#3a3c3e'), x, 4, -46); glow(1.6, 1.0, 0.5, 3.5, EXT, V(x, 8, -46)); }
}
function truck(x, z, rotY) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; EXT.add(g);
  box(6.5, 1.8, 2.4, mat('#a52a22'), 0, 1.6, 0, g); box(2.2, 1.4, 2.4, mat('#a52a22'), 2.6, 3.1, 0, g);
  box(2.0, 0.6, 2.42, basic(0.05, 0.07, 0.1), 2.7, 3.2, 0, g);
  box(5, 0.3, 0.5, mat('#bfbfbf'), -0.8, 2.75, 0, g);
  for (const wx of [-2.2, 0, 2.3]) for (const wz of [-1.2, 1.2]) cyl(0.5, 0.35, mat('#151515'), 'z', wx, 0.5, wz, 8, g);
  const bl = glow(0.3, 0.6, 4, 1.6, g, V(2.6, 4.0, 0)); return bl;
}
const truckLights = [truck(18, -55, 0.2), truck(36, -52, -0.4), truck(-6, -56, 0.1)];

// helicopter
const heli = new THREE.Group(); EXT.add(heli);
{
  const m = mat('#4d5a48');
  box(5.5, 2.2, 2.2, m, 0, 0, 0, heli); box(1.6, 1.6, 2.0, basic(0.05, 0.08, 0.1), 2.6, 0.2, 0, heli);
  box(7, 0.6, 0.6, m, -6, 0.5, 0, heli); box(0.3, 2.0, 0.3, m, -9.3, 1.2, 0, heli);
  box(0.3, 0.6, 4.4, mat('#222'), 0, -1.5, 0, heli).castShadow = false;
  const rotor = new THREE.Group(); rotor.position.set(0, 1.4, 0); heli.add(rotor);
  box(16, 0.08, 0.5, mat('#1c1c1c'), 0, 0, 0, rotor); box(0.5, 0.08, 16, mat('#1c1c1c'), 0, 0, 0, rotor);
  heli.userData.rotor = rotor;
  heli.userData.light = glow(4, 0.3, 0.2, 1.2, heli, V(-9.3, 2.2, 0));
}
const sandN = 160;
const sand = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), mat('#8a7a5a'), sandN); sand.frustumCulled = false; EXT.add(sand);

// smoke column above the reactor
const smokes = [];
for (let i = 0; i < 40; i++) {
  const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, fog: true });
  const s = new THREE.Sprite(m); EXT.add(s); smokes.push({ s, off: i / 40, wob: i * 1.7 });
}
const fireLight = new THREE.PointLight(C('#ff7a30'), 0, 0, 2); fireLight.position.set(58, 30, -84); EXT.add(fireLight);

// ================================================================ INTERIOR
PARENT = INT;
const CORR_END = -22, ROOM_END = -31, ROOM_X0 = -7.5, CW = 1.6, CEIL = 3.2;
const VALVES = [V(-5.5, 1.25, ROOM_END + 0.25), V(-2.2, 1.25, ROOM_END + 0.25)];
const paintLow = mat('#50685a'), paintHigh = mat('#8f9188'), stripe = mat('#2b332c');
function wallSeg(x, z, w, d, rotY = 0) { // a two-tone wall slab centred at (x,z)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; INT.add(g);
  const L = Math.max(w, d);
  box(w, 1.5, d, texMat('#5a7464', GRIME.low, L / 2.2, 1, { rough: 0.45 }), 0, 0.75, 0, g);
  box(w, CEIL - 1.5, d, texMat('#a3a598', GRIME.wall, L / 2.6, 1, { rough: 0.75 }), 0, 1.5 + (CEIL - 1.5) / 2, 0, g);
  box(w, 0.06, d + 0.02, stripe, 0, 1.5, 0, g).castShadow = false;
  return g;
}
{
  // floor
  box(12, 0.1, 40, texMat('#2a302a', GRIME.floor, 4, 13), -3, -0.05, -14);
  // corridor walls
  wallSeg(CW + 0.1, (0 + ROOM_END) / 2, 0.2, -ROOM_END);           // right wall full length
  wallSeg(-CW - 0.1, CORR_END / 2, 0.2, -CORR_END);                // left wall to the room
  wallSeg((ROOM_X0 + -CW) / 2, CORR_END - 0.1, -CW - ROOM_X0, 0.2); // room front wall
  wallSeg(ROOM_X0 - 0.1, (CORR_END + ROOM_END) / 2, 0.2, CORR_END - ROOM_END);
  wallSeg((ROOM_X0 + CW) / 2, ROOM_END - 0.1, CW - ROOM_X0 + 0.4, 0.2);
  // ceilings
  box(3.4, 0.2, 34.6, texMat('#8a8c80', GRIME.ceil, 1, 10), 0, CEIL + 0.1, -16.9).castShadow = false; // ends where the stairs begin
  box(3.4, 3.2, 0.2, paintHigh, 0, CEIL + 1.6, 0.5); // header wall above the stair opening
  box(6.2, 0.2, 9.2, texMat('#8a8c80', GRIME.ceil, 2, 3), -4.6, CEIL + 0.1, (CORR_END + ROOM_END) / 2).castShadow = false;
  // stairwell up to the door
  for (let i = 0; i < 10; i++) box(3.2, 0.3, 0.46, mat('#55594f'), 0, 0.15 + i * 0.3, 0.63 + i * 0.46);
  box(3.2, 3.0, 4.7, mat('#4a4e45'), 0, 1.5 - 0.15, 3.0).position.y = -0.2; // fill under stairs (hidden)
  box(3.2, 0.2, 2.4, mat('#55594f'), 0, 2.9, 6.1);
  for (const sx of [-1, 1]) { box(0.2, 6.4, 8, texMat('#a3a598', GRIME.wall, 3, 2.4, { rough: 0.75 }), sx * (CW + 0.1), 3.2, 3.5); }
  box(3.4, 0.2, 8, paintHigh, 0, 6.3, 3.5).castShadow = false;
  // door wall at the top with bright opening
  box(1.1, 3.4, 0.2, paintHigh, -1.15, 4.7, 7.3); box(1.1, 3.4, 0.2, paintHigh, 1.15, 4.7, 7.3); box(1.2, 1.2, 0.2, paintHigh, 0, 5.8, 7.3);
  const dl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), basic(4, 4.2, 4.4)); dl.position.set(0, 4.1, 7.5); dl.rotation.y = Math.PI; INT.add(dl);
  glow(2, 2, 2.1, 4, INT, V(0, 4.1, 7.2));
  // handrail
  const hr = cyl(0.03, 5.6, mat('#3a3a36'), 'z', 1.35, 1.95, 2.9, 6); hr.rotation.x = -0.58;

  const r = rng(12);
  // pipes along the walls
  const pipeM = [mat('#6a5646', { rough: 0.55, metal: 0.45 }), mat('#4e5a5c', { rough: 0.5, metal: 0.5 }), mat('#5d6650', { rough: 0.6, metal: 0.35 })];
  const runs = [[-1.38, 2.55, 0.16, 0], [-1.35, 2.9, 0.12, 1], [1.36, 2.7, 0.18, 2], [1.4, 1.05, 0.13, 0], [-1.42, 0.95, 0.1, 1]];
  for (const [x, y, rad, mi] of runs) {
    if (x < 0) cyl(rad, 22, pipeM[mi], 'z', x, y, -10.6, 10); else cyl(rad, 31.4, pipeM[mi], 'z', x, y, -15.5, 10);
    for (let z = 0; z > (x < 0 ? CORR_END : ROOM_END); z -= 2.6) cyl(rad + 0.05, 0.12, pipeM[mi], 'z', x, y, z - 1, 10);
  }
  // room pipes and the two valves
  for (const v of VALVES) {
    cyl(0.22, CEIL, mat('#5d4a3c'), null, v.x, CEIL / 2, v.z - 0.1, 12);
    cyl(0.32, 0.5, mat('#4b3c32'), null, v.x, v.y, v.z - 0.05, 12);
    const stem = cyl(0.05, 0.5, mat('#888'), 'z', v.x, v.y, v.z + 0.2, 6);
    const wheel = new THREE.Group(); wheel.position.set(v.x, v.y, v.z + 0.45); INT.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 18), mat('#b02a20', { rough: 0.5, metal: 0.3 })); rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 4; i++) { const sp = box(0.84, 0.05, 0.05, mat('#9a2418'), 0, 0, 0, wheel); sp.rotation.z = i * Math.PI / 4 * 2 / 2 + i * 0.0; sp.rotation.z = i * Math.PI / 4; }
    box(0.14, 0.14, 0.1, mat('#555'), 0, 0, 0, wheel);
    v.wheel = wheel;
  }
  cyl(0.25, 9, mat('#5d4a3c'), 'x', -3.8, 2.6, ROOM_END + 0.35, 12);
  // ceiling lamps (dead) and one swinging broken lamp
  for (let z = -1.5; z > CORR_END; z -= 3) { box(0.25, 0.08, 1.2, mat('#2c2f2a'), 0, CEIL - 0.04, z); box(0.18, 0.02, 1.1, basic(0.12, 0.13, 0.12), 0, CEIL - 0.09, z).castShadow = false; }
  // cable tray
  box(0.5, 0.05, 30, mat('#3a3d38'), 0.9, 3.0, -15);
  for (let i = 0; i < 4; i++) cyl(0.025, 30, mat(['#1d1d1d', '#5a2a1a', '#1d2a3a', '#2a2a1d'][i]), 'z', 0.75 + i * 0.1, 3.06, -15, 5);
  // side doorways (dark)
  for (const [x, z, ry] of [[-CW - 0.12, -6.5, Math.PI / 2], [CW + 0.12, -12, -Math.PI / 2], [-CW - 0.12, -16.5, Math.PI / 2]]) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), basic(0.005, 0.008, 0.006)); d.position.set(x, 1.05, z); d.rotation.y = ry; INT.add(d);
    box(0.25, 2.3, 0.12, mat('#4a4c44'), x, 1.15, z - 0.6); box(0.25, 2.3, 0.12, mat('#4a4c44'), x, 1.15, z + 0.6); box(0.25, 0.12, 1.3, mat('#4a4c44'), x, 2.25, z);
  }
  // signs (Cyrillic)
  const s1 = textPlane(['ОПАСНО!', 'РАДИАЦИЯ'], 0.9, 0.55, { trefoil: true, font: 'bold 50px "DejaVu Sans"' }); s1.position.set(-CW + 0.01, 2.0, -3.2); s1.rotation.y = Math.PI / 2;
  const s2 = textPlane(['БАРБОТЕР'], 1.2, 0.35, { bg: '#e8e6dc', fg: '#a01818' }); s2.position.set(CW - 0.01, 2.1, -9.5); s2.rotation.y = -Math.PI / 2;
  const s3 = textPlane(['ПОМ. 012'], 0.8, 0.3, { bg: '#2d3b33', fg: '#e8e6dc', border: false }); s3.position.set(-3.5, 2.3, CORR_END - 0.21); s3.rotation.y = Math.PI;
  const s4 = textPlane(['ЗАДВИЖКА 1'], 0.9, 0.25, { bg: '#e8e6dc', fg: '#151515', font: 'bold 46px "DejaVu Sans"' }); s4.position.set(VALVES[0].x + 0.85, 1.95, ROOM_END + 0.01);
  const s5 = textPlane(['ЗАДВИЖКА 2'], 0.9, 0.25, { bg: '#e8e6dc', fg: '#151515', font: 'bold 46px "DejaVu Sans"' }); s5.position.set(VALVES[1].x + 0.85, 1.95, ROOM_END + 0.01);
  // stains on walls
  for (let i = 0; i < 40; i++) {
    const side = r() < 0.5 ? -1 : 1, z = -r() * 21;
    const st = box(0.02, 0.3 + r() * 1.4, 0.2 + r() * 0.8, mat('#2a2f28'), side * (CW - 0.01), 1.5 + r() * 1.2, z); st.castShadow = false;
  }
}
const camFill = new THREE.PointLight(C('#9fc0a8'), 0.6, 6, 1); camera.add(camFill); camFill.position.set(0, 0.4, 0.3);
const tube = new THREE.PointLight(C('#cfe8d4'), 2.0, 10, 1); tube.position.set(0, CEIL - 0.3, -4.5); INT.add(tube);
const tubeMesh = box(0.18, 0.04, 1.1, basic(2.2, 2.6, 2.3), 0, CEIL - 0.1, -4.5, INT); tubeMesh.castShadow = false;
const roomLamp = new THREE.PointLight(C('#d8d0a0'), 1.6, 11, 1); roomLamp.position.set(-4.2, CEIL - 0.4, -26.5); INT.add(roomLamp);
box(0.3, 0.06, 0.3, basic(2.4, 2.2, 1.4), -4.2, CEIL - 0.06, -26.5, INT).castShadow = false; glow(1.2, 1.1, 0.7, 0.8, INT, V(-4.2, CEIL - 0.15, -26.5));
const doorLight = new THREE.PointLight(C('#eef2f5'), 3.0, 12, 1); doorLight.position.set(0, 4.2, 6.6); INT.add(doorLight);
const swingLamp = new THREE.Group(); swingLamp.position.set(0.1, CEIL, -11.5); INT.add(swingLamp);
box(0.02, 0.8, 0.02, mat('#111'), 0, -0.4, 0, swingLamp); box(0.22, 0.08, 1.0, mat('#2c2f2a'), 0, -0.85, 0, swingLamp);
// red emergency lamps
const redLamps = [];
for (const [x, y, z] of [[CW - 0.05, 2.6, -4], [-CW + 0.05, 2.6, -13], [-7.3, 2.6, -27]]) {
  box(0.12, 0.2, 0.2, basic(4, 0.25, 0.15), x, y, z).castShadow = false;
  const pl = new THREE.PointLight(C('#ff2a18'), 1.2, 7, 1); pl.position.set(x * 0.9, y - 0.1, z); INT.add(pl);
  redLamps.push({ pl, g: glow(2.5, 0.2, 0.1, 0.9, INT, V(x, y, z)) });
}
// water
const WATER = new THREE.PlaneGeometry(10, 34, 50, 170); WATER.rotateX(-Math.PI / 2); WATER.translate(-3, 0, -14.5);
const waterBase = WATER.attributes.position.array.slice();
const waterMat = new THREE.MeshStandardMaterial({ color: '#0e1c16', roughness: 0.28, metalness: 0.0, flatShading: true, transparent: true, opacity: 0.42, depthWrite: false });
const water = new THREE.Mesh(WATER, waterMat); water.receiveShadow = true; INT.add(water);
// mirror under the rippled surface: real reflections of lamps, torches and walls, wobbled by the ripples
const mirror = new Reflector(new THREE.PlaneGeometry(10, 34), {
  textureWidth: 360, textureHeight: 640, color: new THREE.Color(0.55, 0.62, 0.58),
  shader: {
    name: 'WaterMirror',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float time; varying vec4 vUv; varying vec3 vW;
      void main(){
        vec2 off = 0.010 * vec2(sin(vW.x * 7.0 + time * 2.1) + sin(vW.z * 5.3 - time * 1.7) + 0.5 * sin(vW.z * 17.0 + vW.x * 3.0 + time * 4.0),
                                sin(vW.z * 6.1 + time * 1.9) + sin(vW.x * 4.7 + vW.z * 3.0 - time * 2.3));
        vec4 base = texture2DProj(tDiffuse, vec4(vUv.xy + off * vUv.w, vUv.zw));
        gl_FragColor = vec4(base.rgb * color, 1.0);
      }`,
  },
});
mirror.rotation.x = -Math.PI / 2; mirror.position.set(-3, 0.6, -14.5); INT.add(mirror);
// floating debris
const debris = [];
{ const r = rng(44); for (let i = 0; i < 14; i++) { const b = box(0.2 + r() * 0.6, 0.06, 0.15 + r() * 0.3, mat(['#5a4a36', '#3d3a34', '#6b6658'][i % 3]), 0, 0, 0); debris.push({ b, x: (r() - 0.5) * 2.4, z: -2 - r() * 26, ph: r() * 6, ry: r() * 3 }); } }
// steam leaks
const steams = [];
for (const [x, y, z] of [[-1.3, 2.55, -7.5], [1.3, 2.7, -15.5], [-6.9, 2.6, -24.5]]) for (let i = 0; i < 9; i++) {
  const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, fog: true }); m.color.set('#6e7a74');
  const s = new THREE.Sprite(m); INT.add(s); steams.push({ s, base: V(x, y, z), off: i / 9, dir: x < 0 ? 1 : -1 });
}
// dust motes
const MOTES = 1400;
const moteGeo = new THREE.BufferGeometry(); const motePos = new Float32Array(MOTES * 3), moteCol = new Float32Array(MOTES * 3);
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3)); moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
const moteSeed = []; { const r = rng(9); for (let i = 0; i < MOTES; i++) moteSeed.push([r(), r(), r(), r()]); }
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ size: 0.009, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
motes.frustumCulled = false; INT.add(motes);

PARENT = null;

// ---------------------------------------------------------------- beams + torches
function makeBeam(color) {
  const geo = new THREE.CylinderGeometry(1, 0.03, 1, 28, 1, true);
  geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: color }, strength: { value: 1 } },
    vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ vT=position.z; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float strength; varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float a=strength*f*pow(1.0-vT,1.6)*0.55; gl_FragColor=vec4(col*a,1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; INT.add(mesh); return mesh;
}
function setBeam(b, light, origin, aim, angle, strength, lenK = 1.0) {
  light.position.copy(origin); light.target.position.copy(aim);
  const d = aim.clone().sub(origin); const len = d.length() * lenK;
  b.position.copy(origin); b.lookAt(origin.clone().add(d));
  const rad = Math.tan(angle) * len; b.scale.set(rad, rad, len);
  b.material.uniforms.strength.value = strength;
}
function torch(shadow) {
  const l = new THREE.SpotLight(C('#ffedcf'), 0, 28, 0.38, 0.6, 1.0);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 0.1; l.shadow.camera.far = 26; l.shadow.bias = -0.0006; }
  INT.add(l); INT.add(l.target);
  return { l, b: makeBeam(C('#ffe8c8')), g: glow(2.2, 2.0, 1.7, 0.5, INT) };
}
const myTorch = torch(true), broTorch = torch(true), cTorch = torch(true);
[broTorch, cTorch].forEach(tc => tc.l.shadow.mapSize.set(512, 512));

// ---------------------------------------------------------------- people
function person({ suit = '#c9c8bb', skin = '#d6a07e', hair = '#3a2a1e', wader = '#2a3326' }) {
  const cloth = mat(suit, { rough: 0.95 }), clothD = mat(new THREE.Color(suit).multiplyScalar(0.72).getStyle(), { rough: 0.95 });
  const rub = mat(wader, { rough: 0.32 }), glove = mat('#6a4a30', { rough: 0.4 });
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const hips = new THREE.Group(); hips.position.y = 0.9; root.add(hips);
  box(0.4, 0.2, 0.25, rub, 0, 0.02, 0, hips); // wader seat
  const torso = new THREE.Group(); hips.add(torso);
  box(0.42, 0.62, 0.25, cloth, 0, 0.36, 0, torso);                 // cotton overall
  box(0.43, 0.34, 0.26, rub, 0, 0.17, 0, torso);                   // wader bib
  box(0.3, 0.1, 0.262, rub, 0, 0.36, 0, torso);
  for (const sx of [-1, 1]) box(0.05, 0.36, 0.262, rub, sx * 0.12, 0.52, 0, torso); // braces
  box(0.2, 0.06, 0.27, clothD, 0, 0.66, 0, torso);                 // collar
  box(0.01, 0.2, 0.01, clothD, 0, 0.55, -0.128, torso);            // zip line
  box(0.1, 0.09, 0.02, clothD, 0.11, 0.56, -0.13, torso);          // chest pocket
  cyl(0.011, 0.11, mat('#9a9a92', { metal: 0.6, rough: 0.4 }), null, 0.14, 0.62, -0.14, 6, torso); // pen dosimeter
  // DP-5 radiometer on a strap at the hip
  box(0.03, 0.6, 0.02, mat('#4a4a3a'), -0.05, 0.4, -0.13, torso).rotation.z = 0.55;
  box(0.16, 0.12, 0.09, mat('#6f7044', { rough: 0.6 }), -0.2, 0.06, -0.12, torso);
  const neck = box(0.12, 0.08, 0.12, mat(skin), 0, 0.71, 0, torso);
  const head = new THREE.Group(); head.position.y = 0.86; torso.add(head);
  box(0.21, 0.25, 0.23, mat(skin, { rough: 0.7 }), 0, 0, 0, head);
  box(0.22, 0.08, 0.06, mat(hair), 0, 0.02, 0.1, head);             // hair at the back
  // soft cotton cap
  box(0.235, 0.09, 0.25, cloth, 0, 0.125, 0, head); box(0.2, 0.04, 0.21, cloth, 0, 0.18, 0, head);
  // eyes + brows
  for (const sx of [-1, 1]) { box(0.035, 0.025, 0.01, mat('#151515'), sx * 0.05, 0.03, -0.117, head); box(0.05, 0.012, 0.01, mat(hair), sx * 0.05, 0.065, -0.117, head); }
  // "Lepestok" petal respirator
  const mask = cyl(0.085, 0.06, mat('#efeee6', { rough: 1 }), 'z', 0, -0.06, -0.13, 12, head); mask.scale.set(1.05, 0.9, 1);
  box(0.2, 0.01, 0.01, mat('#d8d6cc'), 0, -0.04, -0.12, head);
  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * 0.27, 0.6, 0); torso.add(a);
    box(0.12, 0.34, 0.13, cloth, 0, -0.17, 0, a);
    const fa = new THREE.Group(); fa.position.y = -0.33; a.add(fa);
    box(0.11, 0.18, 0.12, cloth, 0, -0.08, 0, fa);
    box(0.125, 0.16, 0.135, glove, 0, -0.22, 0, fa);                // rubber gauntlet
    const hand = box(0.1, 0.11, 0.08, glove, 0, -0.34, 0, fa);
    a.userData.fa = fa; a.userData.hand = hand; return a;
  });
  const legs = [-1, 1].map(s => {
    const l = new THREE.Group(); l.position.set(s * 0.11, 0, 0); hips.add(l);
    box(0.17, 0.46, 0.19, rub, 0, -0.22, 0, l);
    const shin = new THREE.Group(); shin.position.y = -0.44; l.add(shin);
    box(0.16, 0.42, 0.18, rub, 0, -0.2, 0, shin);
    box(0.17, 0.07, 0.28, mat('#161916', { rough: 0.4 }), 0, -0.42, -0.04, shin); // boot sole/foot
    l.userData.shin = shin; return l;
  });
  // hand torch
  const tg = new THREE.Group(); tg.position.set(0, -0.36, -0.08); arms[1].userData.fa.add(tg);
  cyl(0.04, 0.24, mat('#2e3b30', { rough: 0.5, metal: 0.3 }), 'z', 0, 0, 0, 8, tg); glow(2.0, 1.9, 1.6, 0.14, tg, V(0, 0, -0.13));
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(root);
  return { root, hips, torso, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], tg };
}
function pose(p, o) {
  const ph = o.phase || 0, run = o.run || 0;
  p.root.rotation.set(o.tilt || 0, o.rotY || 0, 0);
  p.hips.position.y = (o.hipY ?? 0.9) + run * 0.05 * Math.abs(Math.sin(ph));
  p.torso.rotation.x = o.lean ?? -0.22 * run;
  p.head.rotation.set(o.headX || 0, o.headY || 0, 0);
  const s = Math.sin(ph) * run, c = Math.cos(ph) * run;
  p.legL.rotation.x = (o.legs ?? 0) + 0.6 * s; p.legR.rotation.x = (o.legs ?? 0) - 0.6 * s;
  // knees bend while the leg swings forward (lifted through the water) and when crouching
  const kn = o.knee ?? 0;
  p.legL.userData.shin.rotation.x = -(kn + 0.1 + 0.9 * Math.max(0, c));
  p.legR.userData.shin.rotation.x = -(kn + 0.1 + 0.9 * Math.max(0, -c));
  p.armL.rotation.set((o.armL ?? 0) - 0.5 * s, 0, o.armLz || 0.1);
  p.armR.rotation.set((o.armR ?? 0) + 0.3 * s, 0, o.armRz || -0.1);
  p.armL.userData.fa.rotation.x = o.elbowL ?? (0.3 + 0.5 * run);
  p.armR.userData.fa.rotation.x = o.elbowR ?? (o.armR > 0.8 ? 0.15 : 0.3 + 0.5 * run);
}
const bro = person({ suit: '#cfcec2', hair: '#2e2118' });
const col = person({ suit: '#c2c4b6', skin: '#cf9a78', hair: '#5a4630', wader: '#262d24' });

// ---------------------------------------------------------------- first-person arms + torch
const SLEEVE = mat('#bdbcae', { rough: 0.95 }), CUFF = mat('#6a4a30', { rough: 0.4 }), GLOVE = mat('#74513a', { rough: 0.4 });
function fpArm() {
  const sg = new THREE.BoxGeometry(0.095, 0.095, 1); sg.translate(0, 0, 0.5);
  const sleeve = new THREE.Mesh(sg, SLEEVE);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.22), CUFF);
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.12), GLOVE); palm.position.z = 0.07; hand.add(palm);
  const fing = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.045, 0.07), GLOVE); fing.position.set(0, -0.012, 0.155); fing.rotation.x = 0.45; hand.add(fing);
  scene.add(sleeve, cuff, hand); return { sleeve, cuff, hand };
}
const armR = fpArm(), armL = fpArm();
const myTorchMesh = new THREE.Group(); scene.add(myTorchMesh);
cyl(0.045, 0.26, mat('#2e3b30'), 'z', 0, 0, 0, 10, myTorchMesh); cyl(0.06, 0.06, mat('#3c4a3d'), 'z', 0, 0, -0.14, 10, myTorchMesh);
const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), basic(3, 2.8, 2.4)); lens.position.z = -0.172; lens.rotation.y = Math.PI; myTorchMesh.add(lens);
const lensGlow = glow(1.6, 1.5, 1.3, 0.07, myTorchMesh, V(0, 0, -0.18));
const SH_R = V(0.25, -0.34, 0.28), SH_L = V(-0.25, -0.34, 0.28);
// the mirror must not see the first-person body (it sits right next to the mirrored camera)
{
  const own = () => [armR.sleeve, armR.cuff, armR.hand, armL.sleeve, armL.cuff, armL.hand, myTorchMesh, myTorch.b, myTorch.g, motes];
  const orig = mirror.onBeforeRender;
  mirror.onBeforeRender = function (...args) {
    const objs = own(), vis = objs.map(o => o.visible);
    objs.forEach(o => (o.visible = false));
    orig.apply(this, args);
    objs.forEach((o, i) => (o.visible = vis[i]));
  };
}
function placeArm(a, shoulderLocal, handWorld) {
  const sh = camera.localToWorld(shoulderLocal.clone());
  const d = handWorld.clone().sub(sh); const len = Math.max(0.05, d.length() - 0.03);
  a.sleeve.position.copy(sh); a.sleeve.lookAt(handWorld); a.sleeve.scale.set(1, 1, len);
  const wrist = sh.clone().add(d.clone().setLength(len));
  a.cuff.position.copy(wrist).addScaledVector(d.clone().normalize(), -0.1); a.cuff.quaternion.copy(a.sleeve.quaternion);
  a.hand.position.copy(wrist); a.hand.quaternion.copy(a.sleeve.quaternion);
}

// ---------------------------------------------------------------- camera paths
const CK_EXT_A = [
  [0.0, [62, 1.9, 24], [44, 26, -80]],
  [4.0, [52, 1.85, 10], [44, 24, -80], 'lin'],
];
const CK_INT = [
  [T_IN, [0.3, 4.55, 5.6], [0, 2.2, -6]],
  [7.4, [0.2, 1.62, -0.3], [0, 1.4, -12]],
  [13.8, [0.1, 1.6, -5.0], [-0.4, 1.3, -14], 'lin'],
  [16.4, [0.0, 1.6, -6.6], [0.3, 1.2, -14], 'lin'],
  [19.8, [0.1, 1.6, -8.8], [0, 1.4, -20], 'lin'],
  [22.4, [0.1, 1.6, -10.2], [0, 1.3, -20]],
  [23.2, [0.1, 1.6, -10.3], [0.3, 0.95, -11.0]],
  [24.4, [0.1, 1.6, -10.5], [0, 1.4, -20]],
  [28.2, [-0.4, 1.6, -18.6], [-5, 1.3, -28], 'lin'],
  [30.8, [-4.4, 1.58, -27.8], [-5.5, 1.25, -30.8]],
  [31.6, [-5.35, 1.62, -29.4], [-5.5, 0.95, -31.2]],
  [36.8, [-5.35, 1.58, -29.45], [-5.5, 0.95, -31.2]],
  [39.4, [-5.2, 1.6, -29.4], [-5.3, 0.95, -31.2]],
  [40.6, [-2.25, 1.6, -29.4], [-2.2, 0.95, -31.2]],
  [42.4, [-2.25, 1.58, -29.45], [-2.2, 0.95, -31.2]],
  [43.4, [-1.4, 1.6, -27.5], [0, 1.4, -15]],
  [45.2, [0.0, 1.6, -20.5], [0, 1.5, -8], 'lin'],
];
const CK_INT2 = [ // after the hard cut near the stairs
  [45.2, [0.1, 1.6, -9.0], [0, 1.6, 3]],
  [48.2, [0.0, 1.62, -0.8], [0, 2.8, 5], 'lin'],
  [50.4, [0.0, 4.2, 4.6], [0, 4.6, 9], 'lin'],
];
const CK_EXT_B = [
  [T_OUT, [30, 1.55, -38], [52, 22, -86]],
  [64, [31.5, 1.6, -41], [54, 23, -86]],
];
function interpKeys(keys, t) {
  if (t <= keys[0][0]) return [V(...keys[0][1]), V(...keys[0][2])];
  for (let i = 1; i < keys.length; i++) {
    const [t1, p1, l1, mode] = keys[i];
    if (t <= t1) {
      const [t0, p0, l0] = keys[i - 1];
      const k0 = (t - t0) / (t1 - t0), k = mode === 'lin' ? k0 : ease(k0);
      return [V(...p0).lerp(V(...p1), k), V(...l0).lerp(V(...l1), k)];
    }
  }
  const l = keys[keys.length - 1]; return [V(...l[1]), V(...l[2])];
}
const WADE = [[7.4, 22.4, 0.55], [24.4, 30.8, 0.6], [43.4, 48.2, 1.0]]; // [start,end,intensity]
export const STEP_HZ = 1.7;
function wadeAmount(t) { let a = 0; for (const [s, e, k] of WADE) a = Math.max(a, k * sstep(s, s + 0.4, t) * (1 - sstep(e - 0.3, e, t))); return a; }
function camState(t) {
  if (t < T_IN) return interpKeys(CK_EXT_A, t);
  if (t < 45.2) return interpKeys(CK_INT, t);
  if (t < T_OUT) return interpKeys(CK_INT2, t);
  return interpKeys(CK_EXT_B, t);
}
export function waterLevel(t) { return 0.62 - 0.12 * sstep(38, 50, t); }
export function doseRate(t) {
  if (t < T_IN || t >= T_OUT) return 2.1 + 0.3 * Math.sin(t * 3.1);
  const base = 3 + 41 * sstep(6, 30, t) - 22 * sstep(43, 50, t);
  return base * (1 + 0.12 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 23));
}

// ---------------------------------------------------------------- colleagues
const BRO_K = [[4.0, -0.45, 2.2], [7.4, -0.5, -3.0], [13.8, -0.6, -8.0], [19.8, -0.4, -12.6], [22.4, -0.4, -13.4], [24.4, -0.4, -13.6], [27.4, -0.7, -21.6], [28.6, -2.6, -23.6], [30.8, -4.4, -28.3], [39.4, -4.4, -28.3], [40.6, -1.0, -28.6], [42.6, -1.0, -28.6], [43.4, -0.8, -26.5], [45.2, 0.1, -17.5]];
const COL_K = [[4.0, 0.6, 3.9], [7.4, 0.55, -2.6], [13.8, 0.6, -7.4], [19.8, 0.6, -11.6], [24.4, 0.6, -12.6], [28.2, -0.6, -21.6], [30.8, -6.3, -29.35], [41.6, -6.3, -29.35], [43.4, -1.2, -26.0], [45.2, 0.6, -18.5]];
const BRO_K2 = [[45.2, -0.5, -5.2], [48.2, 0.45, 2.8], [50.4, 0.45, 5.6]];
const COL_K2 = [[45.2, 0.6, -6.4], [48.2, -0.35, 1.4], [50.4, -0.3, 4.4]];
function pathAt(keys, t) {
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], v: V(0, 0, -1), sp: 0 };
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, x0, z0] = keys[i - 1], [t1, x1, z1] = keys[i];
    const k = (t - t0) / (t1 - t0);
    const d = V(x1 - x0, 0, z1 - z0); const sp = d.length() / (t1 - t0);
    return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), v: d.normalize(), sp };
  }
  const l = keys[keys.length - 1]; return { x: l[1], z: l[2], v: V(0, 0, -1), sp: 0 };
}
function floorY(z) { if (z <= 0.4) return 0; return Math.min(3.0, Math.ceil((z - 0.4) / 0.46) * 0.3); }
const headingCache = new Map();
function placeColleague(p, keys, keys2, t, role) {
  const pa = (t < 45.2 || !keys2) ? pathAt(keys, t) : pathAt(keys2, t);
  const y = floorY(pa.z);
  p.root.position.set(pa.x, y, pa.z);
  let rotY = Math.atan2(-pa.v.x, -pa.v.z);
  const moving = pa.sp > 0.15;
  if (!moving) rotY = (t > 30.8 && t < 42.6) ? 0 : (headingCache.get(role) ?? 0);
  headingCache.set(role, rotY);
  const run = clamp(pa.sp / 1.4, 0, 1) * (moving ? 1 : 0);
  const o = { rotY, run: run * 0.8, phase: t * Math.PI * (pa.sp > 2.5 ? 3.2 : 1.8) + (role === 'b' ? 0 : 1.7), armR: 1.25, headX: 0 };
  // working at the valves
  const atV1 = t > 31.0 && t < 39.4 && role !== 'b', atV2 = t > 40.8 && t < 42.6 && role === 'b';
  const holding = role === 'b' && t > 31.0 && t < 39.4;
  if (atV1 || atV2) {
    const tug = 0.12 * Math.sin(t * (t < 36.8 ? 9 : 4));
    Object.assign(o, { armL: 1.45 + tug, armR: 1.45 - tug, armLz: -0.25, armRz: 0.25, lean: -0.25 - Math.abs(tug), run: 0 });
  }
  if (holding) Object.assign(o, { armR: 1.0, headX: 0.15, rotY: 0.35 });
  if (t >= 48.2 && t < T_OUT) Object.assign(o, { lean: -0.35 });
  pose(p, o);
  return { rotY, pos: p.root.position, run };
}
function colleagueTorch(tc, p, t, aimOverride) {
  p.tg.updateMatrixWorld(); const o = V(); p.tg.getWorldPosition(o);
  const f = V(-Math.sin(p.root.rotation.y), -0.22, -Math.cos(p.root.rotation.y)).normalize();
  const aim = aimOverride || o.clone().addScaledVector(f, 6).add(V(0.4 * Math.sin(t * 1.3), 0.2 * Math.sin(t * 0.9), 0));
  setBeam(tc.b, tc.l, o, aim, 0.32, 0.45);
  tc.l.intensity = 2.6; tc.g.position.copy(o);
}

// ---------------------------------------------------------------- update
function shake(t) { let s = 0; if (t > 31 && t < 36.8) s += 0.012; if (t > 36.8 && t < 37.3) s += 0.03 * (1 - (t - 36.8) / 0.5); return s; }
export function myTorchOn(t) {
  if (t < 16.4 || t > 23.7) return 1;
  if (t < 16.9) return (Math.sin(t * 61) > 0.2 && Math.sin(t * 17) > -0.3) ? 1 : 0;
  if (t > 23.25) return Math.sin(t * 53) > 0 ? 1 : 0;
  return 0;
}
export function update(t) {
  const interior = t >= T_IN && t < T_OUT;
  INT.visible = interior; EXT.visible = !interior;
  bro.root.visible = col.root.visible = true;
  [myTorch, broTorch, cTorch].forEach(tc => { tc.b.visible = tc.g.visible = interior; tc.l.visible = interior; });

  const [pos, look] = camState(t);
  const wade = wadeAmount(t);
  const phase = t * Math.PI * STEP_HZ * (t > 43.4 ? 1.7 : 1);
  const bob = V(Math.sin(phase) * 0.04 * wade, Math.abs(Math.sin(phase)) * 0.07 * wade - 0.03 * wade, 0);
  const hh = V(Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.02, Math.sin(t * 1.3) * 0.04 + Math.sin(t * 0.55) * 0.03, 0);
  const sh = shake(t);
  camera.position.copy(pos).add(bob);
  if (t > 48.2 && t < T_OUT) camera.position.y += 0.05 * Math.abs(Math.sin(t * 11));
  const lk = look.clone().add(hh).add(V(Math.sin(t * 71) * sh * 3, Math.sin(t * 53) * sh * 3, 0));
  camera.up.set(Math.sin(phase * 0.5) * 0.02 * wade + Math.sin(t * 0.7) * 0.012, 1, 0).normalize();
  camera.lookAt(lk); camera.updateMatrixWorld();
  sky.position.copy(camera.position);

  if (interior) {
    scene.fog.color.set('#0b1611'); scene.fog.density = 0.045;
    hemi.color.set('#2c4a3c'); hemi.groundColor.set('#050806'); hemi.intensity = 1.5; sun.intensity = 0;
    bloom.strength = 0.55; bloom.threshold = 0.9;
  } else {
    const dawn = t >= T_OUT ? sstep(T_OUT, 60, t) * 0.65 + 0.2 : 0;
    skyMat.uniforms.dawn.value = dawn;
    scene.fog.color.copy(C('#15232c').lerp(C('#5a4a48'), dawn)); scene.fog.density = 0.0065;
    hemi.color.copy(C('#3a5868').lerp(C('#9aa6b8'), dawn)); hemi.groundColor.set('#141612'); hemi.intensity = 1.3 + dawn * 0.9; sun.intensity = 0.7 + dawn * 1.0;
    bloom.strength = 0.6; bloom.threshold = 0.85;
  }

  // ---- exterior animation
  if (!interior) {
    fireLight.intensity = 2500 * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.7));
    smokes.forEach(sm => {
      const age = (t * 0.05 + sm.off) % 1;
      sm.s.position.set(58 - age * 30 + Math.sin(age * 5 + sm.wob) * 2, 28 + age * 70, -84 + age * 10);
      sm.s.scale.setScalar(8 + age * 40);
      const fireLit = 1 - clamp(age * 2.5);
      sm.s.material.color.copy(C('#3a3c40').lerp(C('#ff8a40'), fireLit * 0.8));
      sm.s.material.opacity = 0.65 * Math.min(1, age * 8) * (1 - age);
    });
    truckLights.forEach((g, i) => g.visible = ((t * 2.2 + i * 0.37) % 1) < 0.5);
    // helicopter pass in the ending, dropping sand
    const hk = clamp((t - 50.4) / 13.6);
    heli.position.set(lerp(10, 95, hk), 48 + Math.sin(t * 0.6) * 0.8, -84 + Math.sin(hk * 3) * 3); heli.rotation.set(0.05, -Math.PI * 0.02, -0.08);
    heli.visible = t >= T_OUT; heli.userData.rotor.rotation.y = t * 28;
    heli.userData.light.visible = (t % 1) < 0.15;
    const dropping = t > 53.5 && t < 59.5;
    for (let i = 0; i < sandN; i++) {
      const age = ((t * 1.3 + i / sandN * 3) % 3) / 3;
      const t0 = t - age * 2.3;
      if (!dropping || t0 < 53.5) { dummy.scale.setScalar(0); dummy.updateMatrix(); sand.setMatrixAt(i, dummy.matrix); continue; }
      const hx = lerp(10, 95, clamp((t0 - 50.4) / 13.6));
      dummy.position.set(hx + (i % 7 - 3) * 0.3, 46 - 0.5 * 9.8 * (age * 2.3) ** 2, -84 + ((i * 13) % 9 - 4) * 0.3);
      dummy.scale.setScalar(dummy.position.y < 22 ? 0 : 1); dummy.updateMatrix(); sand.setMatrixAt(i, dummy.matrix);
    }
    sand.instanceMatrix.needsUpdate = true;
    // colleagues outside
    if (t < T_IN) {
      [[bro, -1.2, 0], [col, 1.4, 1.6]].forEach(([p, dx, dz], i) => {
        const z = lerp(14, 4, t / 4) + dz;
        p.root.position.set(50 + dx, 0, z);
        pose(p, { rotY: 0.12, run: 0.55, phase: t * Math.PI * 1.8 + i * 1.5, armR: 0.3 });
      });
    } else {
      bro.root.position.set(33.2, 0, -43.2); pose(bro, { rotY: -2.7, hipY: 0.5, legs: 1.4, knee: 2.0, lean: -0.55, armL: 0.9, armR: 0.5, headX: -0.4 });
      col.root.position.set(28.2, 0, -42.6); pose(col, { rotY: Math.PI + 0.65, armR: 0.2, armL: 0.25, headX: 0.35 });
    }
  }

  // ---- interior animation
  let aimLeft = null;
  if (interior) {
    const wl = waterLevel(t);
    // water ripples
    const arr = WATER.attributes.position.array;
    const movers = [[camera.position.x, camera.position.z, wade], [bro.root.position.x, bro.root.position.z, 1], [col.root.position.x, col.root.position.z, 1]];
    const vort = sstep(37, 39, t) * (1 - sstep(48, 52, t));
    for (let i = 0; i < arr.length; i += 3) {
      const x = waterBase[i], z = waterBase[i + 2];
      let y = wl + 0.012 * Math.sin(1.7 * x + 2.1 * t) + 0.01 * Math.sin(2.3 * z - 1.6 * t + x);
      for (const [mx, mz, k] of movers) { const d = Math.hypot(x - mx, z - mz); if (d < 3) y += 0.028 * k * Math.exp(-d * 1.4) * Math.sin(9 * d - 7 * t); }
      if (vort > 0) { const d = Math.hypot(x + 3.8, z + 30.2); if (d < 3) y -= vort * 0.06 * Math.exp(-d * 1.2) * (1 + 0.3 * Math.sin(6 * Math.atan2(z + 30.2, x + 3.8) + 5 * t)); }
      arr[i + 1] = y;
    }
    WATER.attributes.position.needsUpdate = true; WATER.computeVertexNormals();
    mirror.position.y = wl - 0.01; mirror.material.uniforms.time.value = t;
    debris.forEach(d => {
      let x = d.x, z = d.z;
      if (vort > 0) { x = lerp(d.x, -3.8 + Math.cos(t + d.ph) * 0.8, vort * 0.4); z = lerp(d.z, -30.2 + Math.sin(t + d.ph) * 0.8, vort * 0.4 * (d.z < -18 ? 1 : 0)); }
      d.b.position.set(x + 0.1 * Math.sin(t * 0.4 + d.ph), wl + 0.02 + 0.015 * Math.sin(t * 1.7 + d.ph), z + 0.15 * Math.sin(t * 0.3 + d.ph));
      d.b.rotation.set(0.05 * Math.sin(t * 1.3 + d.ph), d.ry + 0.1 * t * (vort > 0 ? 3 : 0.3), 0.05 * Math.sin(t + d.ph));
    });
    const fl = (Math.sin(t * 47) * Math.sin(t * 3.3) > 0.35 || (t % 2.3) < 0.08) ? 0.1 : 1;
    tube.intensity = 2.0 * fl; tubeMesh.material.color.setRGB(2.2 * fl + 0.1, 2.6 * fl + 0.1, 2.3 * fl + 0.1);
    swingLamp.rotation.x = 0.35 * Math.sin(t * 1.4); swingLamp.rotation.z = 0.12 * Math.sin(t * 1.1);
    redLamps.forEach((r, i) => { const on = i === 1 ? (t % 1.4) < 0.7 : 1; r.pl.intensity = 1.2 * on; r.g.visible = !!on; });
    steams.forEach(s => {
      const age = (t * 0.35 + s.off) % 1;
      s.s.position.copy(s.base).add(V(s.dir * age * 0.9, -age * 0.25 + age * age * 0.6, age * 0.2));
      s.s.scale.setScalar(0.3 + age * 1.6); s.s.material.opacity = 0.35 * Math.min(1, age * 6) * (1 - age) * clamp((s.s.position.distanceTo(camera.position) - 0.9) / 1.5);
    });
    // valves
    VALVES[0].wheel.rotation.z = (t > 31 && t < 36.8 ? 0.03 * Math.sin(t * 23) : 0) - 2.6 * sstep(36.8, 39.2, t) - 0.25 * sstep(33.6, 36.4, t) * (t < 36.8 ? Math.abs(Math.sin(t * 2)) : 1);
    VALVES[1].wheel.rotation.z = -3.4 * sstep(40.9, 42.4, t);

    const B = placeColleague(bro, BRO_K, BRO_K2, t, 'b');
    const Cc = placeColleague(col, COL_K, COL_K2, t, 'c');
    colleagueTorch(broTorch, bro, t, (t > 31 && t < 39.4) ? V(-5.4, 1.0, -30.8) : null);
    colleagueTorch(cTorch, col, t, (t > 31 && t < 39.4) ? V(-5.8, 0.8, -30.7) : (t > 40.6 && t < 42.6 ? V(-2.2, 1.0, -30.8) : null));
    aimLeft = B;
  } else {
    [myTorch, broTorch, cTorch].forEach(tc => tc.l.intensity = 0);
  }

  updateArms(t, wade, phase, interior);
  updateMotes(t, interior);
  return { interior };
}

function camLocal(x, y, z) { return camera.localToWorld(V(x, y, z)); }
function rimPoint(v, ang) { const w = v.wheel; w.updateMatrixWorld(); return w.localToWorld(V(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, 0.17)); }
function updateArms(t, wade, phase, interior) {
  const show = interior;
  [armR, armL].forEach(a => { a.sleeve.visible = a.cuff.visible = a.hand.visible = show; });
  myTorchMesh.visible = show;
  if (!show) return;
  const breathe = Math.sin(t * 1.7) * 0.01;
  const s = Math.sin(phase);
  let R = camLocal(0.2, -0.27 + breathe + 0.03 * Math.abs(s) * wade, -0.46 - 0.04 * s * wade);
  let L = camLocal(-0.3, -0.5 + breathe, -0.36);
  // stairs: left hand on the wall
  if (t < 7.6) { const k = sstep(4.2, 4.8, t) * (1 - sstep(7.0, 7.6, t)); L = L.lerp(V(-CW + 0.05, camera.position.y - 0.25, camera.position.z - 0.5), k); }
  // shaking the dead torch
  if (t > 22.6 && t < 24.4) { const k = sstep(22.6, 23.0, t) * (1 - sstep(23.9, 24.4, t)); R = R.lerp(camLocal(0.08 + 0.05 * Math.sin(t * 30) * (t < 23.5 ? 1 : 0), -0.33, -0.42), k); L = L.lerp(camLocal(-0.06, -0.38, -0.4), k * 0.8); }
  // valve work: both hands on the rim
  let chest = 0;
  const v1 = sstep(30.4, 31.2, t) * (1 - sstep(39.2, 39.7, t));
  const v2 = sstep(40.6, 41.0, t) * (1 - sstep(42.4, 42.9, t));
  if (v1 > 0 || v2 > 0) {
    const v = v1 > 0 ? VALVES[0] : VALVES[1], k = Math.max(v1, v2);
    const rot = v.wheel.rotation.z;
    const regrip = (a) => a + (((-rot) % (Math.PI / 2)));
    R = R.lerp(rimPoint(v, regrip(-0.55)), k); L = L.lerp(rimPoint(v, regrip(Math.PI + 0.55)), k);
    chest = k;
  }
  // running out: arms pumping, torch swinging
  if (t > 43.4) { R = camLocal(0.22, -0.3 + 0.06 * Math.abs(s), -0.44 - 0.1 * s); L = camLocal(-0.24, -0.36 + 0.06 * Math.abs(s), -0.4 + 0.1 * s); }
  const shR = SH_R.clone().lerp(V(0.36, -0.7, -0.25), chest), shL = SH_L.clone().lerp(V(-0.36, -0.7, -0.25), chest);
  placeArm(armR, shR, R); placeArm(armL, shL, L);

  // torch in right hand, pointing where you look (moves to the chest at the valves)
  const fwd = V(); camera.getWorldDirection(fwd);
  myTorchMesh.visible = chest < 0.5;
  myTorchMesh.position.copy(R).addScaledVector(fwd, 0.08); myTorchMesh.lookAt(myTorchMesh.position.clone().sub(fwd.clone().add(V(0, -0.05, 0))));
  myTorchMesh.position.copy(R).addScaledVector(fwd, 0.06);
  const on = myTorchOn(t);
  const origin = chest > 0.5 ? camLocal(0.06, -0.25, -0.05) : myTorchMesh.localToWorld(V(0, 0, -0.18)).addScaledVector(fwd, 0.12);
  const aim = origin.clone().addScaledVector(fwd, 8).add(V(0, -0.4, 0));
  setBeam(myTorch.b, myTorch.l, origin, aim, 0.38, (chest > 0.5 ? 0.08 : 0.32) * on);
  myTorch.l.intensity = (chest > 0.5 ? 1.4 : 3.4) * on; myTorch.g.visible = false;
  lens.material.color.setRGB(3 * on + 0.05, 2.8 * on + 0.05, 2.4 * on + 0.05); lensGlow.visible = !!on && chest < 0.5;
}
const dummy = new THREE.Object3D();
function updateMotes(t, interior) {
  motes.visible = interior; if (!interior) return;
  const c = camera.position, f = V(); camera.getWorldDirection(f);
  const on = myTorchOn(t);
  const wrap = (v, s) => ((v % s) + s) % s - s / 2;
  for (let i = 0; i < MOTES; i++) {
    const [a, b, cc, sp] = moteSeed[i];
    const x = c.x + wrap(a * 100 + Math.sin(t * 0.3 * sp + i) * 0.4 + t * 0.05 - c.x, 6);
    const y = clamp(c.y + wrap(b * 100 + t * 0.03 * (sp - 0.5) - c.y, 3.2), waterLevel(t) + 0.05, CEIL - 0.05);
    const z = c.z + wrap(cc * 100 + Math.cos(t * 0.25 * sp + i) * 0.4 - c.z, 6);
    motePos[i * 3] = x; motePos[i * 3 + 1] = y; motePos[i * 3 + 2] = z;
    const d = V(x - c.x, y - c.y, z - c.z); const dist = d.length(); const cos = d.dot(f) / (dist + 1e-6);
    const lit = (on * Math.pow(clamp((cos - 0.88) / 0.12), 2) * clamp(1.6 - dist * 0.25)) + 0.06;
    moteCol[i * 3] = moteCol[i * 3 + 1] = lit * 0.8; moteCol[i * 3 + 2] = lit * 0.7;
  }
  moteGeo.attributes.position.needsUpdate = true; moteGeo.attributes.color.needsUpdate = true;
}

// ---------------------------------------------------------------- 2D overlay
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const grain = [0, 1, 2, 3].map(i => {
  const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d');
  const d = g.createImageData(360, 640); const r = rng(50 + i);
  for (let j = 0; j < d.data.length; j += 4) { const v = r() * 255; d.data[j] = d.data[j + 1] = d.data[j + 2] = v; d.data[j + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
});
const SERIF = '"Liberation Serif", "Times New Roman", serif';
const SANS = 'Inter, "Liberation Sans", sans-serif';
const RED = '#e5121c';
function parseRich(s) { return s.split(/(\*[^*]+\*)/).filter(Boolean).map(p => p.startsWith('*') ? { t: p.slice(1, -1), red: true } : { t: p, red: false }); }
function richLines(s, maxW) {
  const words = []; parseRich(s).forEach(seg => seg.t.split(/(\s+)/).filter(x => x.length).forEach(w => words.push({ t: w, red: seg.red })));
  const lines = [[]]; let w = 0;
  for (const wd of words) {
    const ww = ctx.measureText(wd.t).width;
    if (w + ww > maxW && wd.t.trim() && lines[lines.length - 1].length) { lines.push([]); w = 0; }
    if (!lines[lines.length - 1].length && !wd.t.trim()) continue;
    lines[lines.length - 1].push(wd); w += ww;
  }
  return lines;
}
function drawRich(s, cx, y, size, alpha, lineH, maxW = 600) {
  ctx.font = `${size}px ${SERIF}`; ctx.textBaseline = 'alphabetic';
  richLines(s, maxW).forEach((ln, li) => {
    const total = ln.reduce((a, w) => a + ctx.measureText(w.t).width, 0);
    let x = cx - total / 2;
    for (const wd of ln) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.shadowColor = wd.red ? 'rgba(255,40,40,0.55)' : 'rgba(255,255,255,0.45)'; ctx.shadowBlur = size * 0.45;
      ctx.fillStyle = wd.red ? RED : '#f4f4f2'; ctx.fillText(wd.t, x, y + li * lineH);
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1; ctx.fillText(wd.t, x, y + li * lineH);
      ctx.restore(); x += ctx.measureText(wd.t).width;
    }
  });
}
function spaced(text, x, y, size, weight, color, spacing, align = 'left', alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${weight} ${size}px ${SANS}`; ctx.letterSpacing = spacing + 'px';
  ctx.fillStyle = color; ctx.textAlign = align; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6;
  ctx.fillText(text, x, y); ctx.restore();
}
function fadeIO(t, a, b, f = 0.28) { return sstep(a, a + f, t) * (1 - sstep(b - f, b, t)); }

function drawOverlay(t, lang) {
  const S = STORY[lang];
  ctx.drawImage(renderer.domElement, 0, 0);
  // greenish grade inside
  if (t >= T_IN && t < T_OUT) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(70,120,80,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.2, W / 2, H * 0.5, H * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.68)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.06; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grain[Math.floor(t * 30) % 4], 0, 0, W, H); ctx.restore();

  let black = 1 - sstep(0, 0.7, t);
  black = Math.max(black, sstep(3.55, 4.0, t) * (1 - sstep(4.0, 4.6, t)));
  black = Math.max(black, sstep(45.05, 45.2, t) * (1 - sstep(45.2, 45.35, t)));
  black = Math.max(black, sstep(63.0, 64, t));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
  const white = sstep(49.5, T_OUT, t) * (1 - sstep(T_OUT, 51.6, t));
  if (white > 0) { ctx.fillStyle = `rgba(255,255,250,${white})`; ctx.fillRect(0, 0, W, H); }
  const endK = sstep(57.1, 58.0, t);
  if (endK > 0) { ctx.fillStyle = `rgba(4,8,8,${0.74 * endK})`; ctx.fillRect(0, 0, W, H); }

  const ta = fadeIO(t, 0.3, 3.9, 0.4);
  if (ta > 0) { drawRich(S.title[0], W / 2, 362, 39, ta, 0); drawRich(S.title[1], W / 2, 410, 39, ta, 0); }
  const ha = fadeIO(t, 4.3, 57.4, 0.5) * (1 - black) * (1 - white);
  if (ha > 0) {
    spaced(S.hudLabel, 66, 506, 15, 700, 'rgba(255,255,255,0.88)', 3.4, 'left', ha);
    const rate = doseRate(t);
    ctx.save(); ctx.globalAlpha = ha; ctx.font = `46px ${SERIF}`; ctx.fillStyle = rate > 30 ? '#ffd9d0' : '#fbfbf8';
    ctx.shadowColor = rate > 30 ? 'rgba(255,60,40,0.55)' : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 14;
    ctx.fillText(`${rate.toFixed(1)} R/h`, 64, 563); ctx.restore();
    const sub = S.sub.find(([a, b]) => t >= a && t < b);
    if (sub) spaced(sub[2], 66, 594, 13, 600, 'rgba(255,255,255,0.55)', 3.2, 'left', ha * fadeIO(t, sub[0], sub[1], 0.2));
  }
  for (const [a, b, s] of S.captions) { const al = fadeIO(t, a, b, 0.25); if (al > 0) drawRich(s, W / 2, 884, 30, al, 38); }
  if (endK > 0) {
    const E = S.end, a = sstep(57.3, 58.3, t) * (1 - sstep(63.0, 64, t));
    spaced(E.kicker, W / 2, 418, 12, 600, 'rgba(255,255,255,0.55)', 4.5, 'center', a);
    ctx.save(); ctx.globalAlpha = a; ctx.font = `46px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#f6f6f2';
    ctx.shadowColor = 'rgba(255,255,255,0.3)'; ctx.shadowBlur = 16; ctx.fillText(E.title[0], W / 2, 478); ctx.fillText(E.title[1], W / 2, 530); ctx.restore();
    ctx.save(); ctx.globalAlpha = a * 0.82; ctx.font = `19px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#d9d9d6';
    E.body.forEach((l, i) => ctx.fillText(l, W / 2, 590 + i * 27)); ctx.restore();
    const qy = 590 + E.body.length * 27 + 42;
    drawRich(E.question, W / 2, qy, 26, sstep(58.5, 59.3, t) * (1 - sstep(63, 64, t)), 0);
    const ba = sstep(59.1, 59.9, t) * (1 - sstep(63, 64, t));
    ctx.save(); ctx.globalAlpha = ba; ctx.font = `800 13px ${SANS}`; ctx.letterSpacing = '4.5px'; const bw = ctx.measureText(E.brand).width; ctx.letterSpacing = '0px';
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(W / 2 + 8 - bw / 2 - 14, qy + 50, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    spaced(E.brand, W / 2 + 8, qy + 55, 13, 800, 'rgba(255,255,255,0.85)', 4.5, 'center', ba);
  }
}

// ---------------------------------------------------------------- API for the renderer
export async function renderFrame(t, langs = ['en'], quality = 0.92) {
  update(t); composer.render();
  const res = {};
  for (const lang of langs) { drawOverlay(t, lang); res[lang] = out.toDataURL('image/jpeg', quality); }
  return res;
}
window.renderFrame = renderFrame; window.DURATION = DURATION;
Promise.all([document.fonts.load(`30px ${SERIF}`), document.fonts.load(`700 15px ${SANS}`), document.fonts.load(`800 15px ${SANS}`), document.fonts.load('bold 20px "DejaVu Sans"')])
  .then(() => { window.sceneReady = true; });
