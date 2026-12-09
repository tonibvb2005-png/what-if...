// "POV: You're escaping East Berlin" – low-poly first-person night scene.
// Everything is a pure function of time t so frames can be rendered offline.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { STORY } from './story.js';

export const W = 720, H = 1280, DURATION = 64;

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
  const key = hex + JSON.stringify(opts);
  if (!matCache[key]) matCache[key] = new THREE.MeshLambertMaterial({ color: hex, flatShading: true, ...opts });
  return matCache[key];
}
function basic(r, g, b, opts = {}) { const m = new THREE.MeshBasicMaterial(opts); m.color.setRGB(r, g, b); return m; }
function box(w, h, d, m, x = 0, y = 0, z = 0, parent) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = radialTex([[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,255,255,0.6)'], [0.45, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]);
const poolTex = radialTex([[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
function glow(r, g, b, size, parent, pos) {
  const m = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  m.color.setRGB(r, g, b);
  const s = new THREE.Sprite(m); s.scale.setScalar(size); if (pos) s.position.copy(pos);
  (parent || scene).add(s); return s;
}

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.id = 'gl'; document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, W / H, 0.04, 900);
scene.add(camera);
const fill = new THREE.PointLight(C('#9fb2ff'), 2.2, 9, 1.3); camera.add(fill); fill.position.set(0, 0.3, 0.2);

const FOG_NIGHT = C('#0c1d47'), FOG_RED = C('#2a0c0a');
scene.fog = new THREE.FogExp2(FOG_NIGHT.clone(), 0.021);

const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.75, 0.55, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- sky
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    top: { value: C('#030817') }, hor: { value: C('#1d3a7a') }, warm: { value: C('#6b4a3a') },
    red: { value: C('#4a120c') }, flare: { value: 0 },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top,hor,warm,red; uniform float flare; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){
      float h=vDir.y;
      vec3 c=mix(hor,top,smoothstep(-0.05,0.55,h));
      float w=pow(max(0.,-vDir.z),4.)*exp(-max(h,0.)*9.);
      c+=warm*w*0.8;
      vec3 rc=red*(0.55+0.6*(1.-smoothstep(0.,0.7,h)));
      c=mix(c,rc,flare*0.85);
      vec3 q=floor(vDir*380.); float s=hash(q);
      if(s>0.9975 && h>0.08) c+=vec3(0.5,0.55,0.7)*(s-0.9975)*400.*(1.-flare*0.8);
      gl_FragColor=vec4(c,1.0);
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), skyMat);
sky.renderOrder = -10; scene.add(sky);
const moon = glow(1.2, 1.3, 1.6, 34, scene, V(-150, 170, -330));
const moonCore = glow(2.0, 2.1, 2.4, 9, scene, V(-150, 170, -330));

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight(C('#4a6ad0'), C('#0c1020'), 1.25); scene.add(hemi);
const moonLight = new THREE.DirectionalLight(C('#a8bcff'), 0.55);
moonLight.position.set(-150, 170, -330); scene.add(moonLight);
const HEMI_SKY = C('#4a6ad0'), HEMI_RED = C('#a83222');

// ---------------------------------------------------------------- ground
const WALL1_Z = 0, WALL2_Z = -56;
{
  const r = rng(7);
  const g = new THREE.PlaneGeometry(500, 500, 170, 170); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, -r() * 0.12 - 0.02);
  g.computeVertexNormals();
  const snow = new THREE.Mesh(g, mat('#c3cde0')); snow.receiveShadow = true; scene.add(snow);

  const sg = new THREE.PlaneGeometry(400, 55.6, 220, 44); sg.rotateX(-Math.PI / 2);
  const sp = sg.attributes.position; const cols = [];
  for (let i = 0; i < sp.count; i++) {
    sp.setY(i, r() * 0.05);
    const v = 0.9 + r() * 0.14;
    cols.push(0.62 * v, 0.585 * v, 0.52 * v);
  }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  sg.computeVertexNormals();
  const strip = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  strip.position.set(0, 0.03, -28.1); strip.receiveShadow = true; scene.add(strip);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 4, 1, 1).rotateX(-Math.PI / 2), mat('#34363d'));
  road.position.set(0, 0.1, -21.5); road.receiveShadow = true; scene.add(road);
  // road slabs seams
  for (let x = -60; x < 60; x += 2) box(0.04, 0.01, 4, mat('#26272c'), x, 0.11, -21.5, scene).castShadow = false;
}

// ---------------------------------------------------------------- walls
{
  // hinterland wall (east side)
  for (let x = -100; x < 100; x += 3) {
    box(3.0, 2.2, 0.26, mat('#7f858f'), x, 1.1, WALL1_Z, scene);
    box(0.05, 2.2, 0.3, mat('#5d626b'), x + 1.5, 1.1, WALL1_Z, scene);
    box(3.0, 0.08, 0.34, mat('#6a6f78'), x, 2.24, WALL1_Z, scene);
  }
  // border wall: L-segments + pipe
  const segM = mat('#a6aab2'), segM2 = mat('#9a9ea7');
  for (let x = -120, i = 0; x < 120; x += 1.2, i++) {
    box(1.18, 3.6, 0.22, i % 2 ? segM : segM2, x, 1.8, WALL2_Z, scene);
    box(1.18, 0.12, 1.2, segM2, x, 0.06, WALL2_Z - 0.7, scene); // foot (west side)
  }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 240, 10).rotateZ(Math.PI / 2), mat('#b5b9c0'));
  pipe.position.set(0, 3.72, WALL2_Z); pipe.castShadow = pipe.receiveShadow = true; scene.add(pipe);
  // graffiti on the west face
  const r = rng(99), gcols = ['#d0342c', '#2f6fd6', '#e8c22a', '#38a35b', '#e05fa8', '#f08a24', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const x = -18 + r() * 36, y = 0.4 + r() * 2.6, w = 0.3 + r() * 1.4, h = 0.15 + r() * 0.8;
    const m = mat(gcols[Math.floor(r() * gcols.length)]);
    const b = box(w, h, 0.02, m, x, y, WALL2_Z - 0.125 - r() * 0.005, scene); b.rotation.z = (r() - 0.5) * 0.5; b.castShadow = false;
  }
}

// trip wire (signal wire) at z=-14
const TRIP_Z = -14;
for (let x = -60; x <= 60; x += 3.2) box(0.07, 0.62, 0.07, mat('#55504a'), x, 0.31, TRIP_Z, scene);
for (const y of [0.28, 0.5]) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 120, 4).rotateZ(Math.PI / 2), basic(0.55, 0.55, 0.6));
  w.position.set(0, y, TRIP_Z); scene.add(w);
}

// tank traps (czech hedgehogs)
{
  const r = rng(3), m = mat('#4b413c');
  for (let i = 0; i < 70; i++) {
    const x = -45 + r() * 90, z = -29 - r() * 18;
    if (Math.abs(x - 0.1) < 2.2) continue;
    const g = new THREE.Group(); g.position.set(x, 0.55, z); g.rotation.y = r() * 3;
    const a = box(1.7, 0.14, 0.14, m, 0, 0, 0, g); a.rotation.z = 0.6;
    const b = box(1.7, 0.14, 0.14, m, 0, 0, 0, g); b.rotation.z = -0.6; b.rotation.y = 1.2;
    const c = box(0.14, 1.5, 0.14, m, 0, 0, 0, g); c.rotation.x = 0.7;
    scene.add(g);
  }
}

// lamps along the strip
const lampLights = []; let flickLamp;
for (const z of [-26.5, -50]) {
  for (let x0 = -84; x0 <= 84; x0 += 14) {
    const x = z < -40 ? x0 + 7 : x0;
    box(0.14, 7, 0.14, mat('#3d3f45'), x, 3.5, z, scene);
    box(0.12, 0.12, 1.2, mat('#3d3f45'), x, 7, z + 0.5, scene);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.5), basic(6, 3.6, 1.4)); head.position.set(x, 6.92, z + 1.0); scene.add(head);
    const lg = glow(1.6, 0.85, 0.35, 3.2, scene, V(x, 6.8, z + 1.0)); if (x === -28 && z === -26.5) flickLamp = lg;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(6.5, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, opacity: 0.22 }));
    pool.material.color.setRGB(1.0, 0.55, 0.22);
    pool.position.set(x, 0.16, z + 1); scene.add(pool);
    if (Math.abs(x) <= 14) {
      const pl = new THREE.PointLight(C('#ffae5a'), 70, 26, 2); pl.position.set(x, 6.6, z + 1); scene.add(pl); lampLights.push(pl);
    }
  }
}

// ---------------------------------------------------------------- buildings
function building(x, z, w, d, h, facing, litChance, warm, seed) {
  const r = rng(seed);
  box(w, h, d, mat(warm ? '#3a3a44' : '#2c3140'), x, h / 2, z, scene);
  box(w + 0.3, 0.4, d + 0.3, mat('#22252e'), x, h + 0.2, z, scene);
  const faceZ = z + facing * (d / 2 + 0.03);
  const wins = [];
  for (let fy = 1.8; fy < h - 1; fy += 2.8) for (let fx = -w / 2 + 1.2; fx < w / 2 - 0.8; fx += 2.2) {
    const lit = r() < litChance;
    wins.push([x + fx, fy, lit, r()]);
  }
  const geo = new THREE.PlaneGeometry(1.1, 1.4);
  for (const [wx, wy, lit, q] of wins) {
    let m;
    if (lit) m = warm ? basic(1.15 + q * 0.5, 0.72 + q * 0.2, 0.3) : basic(0.8, 0.75, 0.5);
    else m = basic(0.03, 0.04, 0.07);
    const p = new THREE.Mesh(geo, m); p.position.set(wx, wy, faceZ); if (facing < 0) p.rotation.y = Math.PI; scene.add(p);
  }
}
{
  const r = rng(11);
  for (let x = -90; x < 90; x += 22) building(x + r() * 4, 22 + r() * 6, 18, 10, 12 + r() * 10, -1, 0.12, false, Math.floor(r() * 1e6));
  for (let x = -100; x < 100; x += 20) building(x + r() * 4, -92 - r() * 6, 16, 10, 9 + r() * 12, 1, 0.45, true, Math.floor(r() * 1e6));
  for (let x = -110; x < 110; x += 26) building(x + r() * 6, -125 - r() * 10, 20, 12, 16 + r() * 16, 1, 0.4, true, Math.floor(r() * 1e6));
  // west street lamps (warm)
  for (let x = -40; x <= 40; x += 10) {
    box(0.1, 4.5, 0.1, mat('#2a2a2e'), x, 2.25, -66, scene);
    glow(2.2, 1.4, 0.6, 3.5, scene, V(x, 4.5, -66));
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3 }));
    pool.material.color.setRGB(1, 0.65, 0.3); pool.position.set(x, 0.02, -66); scene.add(pool);
  }
  // a couple of neon signs in the West
  const n1 = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2), basic(4, 0.4, 0.8)); n1.position.set(-14, 7, -86.9); scene.add(n1);
  const n2 = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.0), basic(0.4, 2.4, 4)); n2.position.set(19, 5.5, -86.9); scene.add(n2);
}

// ---------------------------------------------------------------- watchtowers
function tower(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 8.6, 8), mat('#8d9199')); shaft.position.y = 4.3; shaft.castShadow = true; g.add(shaft);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.6, 2.4, 8), mat('#7b8089')); cab.position.y = 9.8; cab.castShadow = true; g.add(cab);
  const win = new THREE.Mesh(new THREE.CylinderGeometry(1.77, 1.7, 0.85, 8, 1, true), basic(1.3, 1.25, 0.95)); win.position.y = 10.2; g.add(win);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.25, 8), mat('#5e626a')); roof.position.y = 11.1; g.add(roof);
  box(0.6, 0.5, 0.7, mat('#3a3c42'), 0, 11.5, 0, g);
  scene.add(g); return g;
}
const TOWER = V(16, 0, -36), TOWER2 = V(-46, 0, -34);
tower(TOWER.x, TOWER.z); tower(TOWER2.x, TOWER2.z);
const towerWin = glow(1.0, 0.95, 0.7, 6, scene, V(TOWER.x, 10.2, TOWER.z));

// ---------------------------------------------------------------- searchlights
function makeBeam(color) {
  const geo = new THREE.CylinderGeometry(1, 0.03, 1, 28, 1, true);
  geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: color }, strength: { value: 1 } },
    vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ vT=position.z; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float strength; varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float a=strength*f*pow(1.0-vT,1.4)*0.55; gl_FragColor=vec4(col*a,1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; scene.add(mesh); return mesh;
}
const spot = new THREE.SpotLight(C('#e4ecff'), 5200, 160, 0.105, 0.45, 2);
spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 2; spot.shadow.camera.far = 160; spot.shadow.bias = -0.0004;
scene.add(spot); scene.add(spot.target);
const beam = makeBeam(C('#c9d8ff'));
const spot2 = new THREE.SpotLight(C('#e4ecff'), 3000, 140, 0.09, 0.5, 2); scene.add(spot2); scene.add(spot2.target);
const beam2 = makeBeam(C('#b9c8f0'));
const SPOT_O = V(TOWER.x, 11.9, TOWER.z), SPOT2_O = V(TOWER2.x, 11.9, TOWER2.z);
const spotHead = glow(3, 3.2, 3.6, 3, scene, SPOT_O); const spotHead2 = glow(2.5, 2.6, 3, 2.6, scene, SPOT2_O);
function setBeam(b, light, origin, aim, angle, strength) {
  light.position.copy(origin); light.target.position.copy(aim);
  const d = aim.clone().sub(origin); const len = d.length() * 1.35;
  b.position.copy(origin); b.lookAt(origin.clone().add(d));
  const rad = Math.tan(angle) * len; b.scale.set(rad, rad, len);
  b.material.uniforms.strength.value = strength;
}

// ---------------------------------------------------------------- people
function person({ coat, pants, skin = '#d9a07c', hat = 'cap', hatCol = '#3a3530' }) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; const hips = new THREE.Group(); hips.position.y = 0.9; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  box(0.46, 0.66, 0.27, mat(coat), 0, 0.33, 0, torso);
  box(0.48, 0.2, 0.29, mat(coat), 0, -0.02, 0, torso); // coat skirt
  const head = new THREE.Group(); head.position.y = 0.78; torso.add(head);
  box(0.23, 0.26, 0.24, mat(skin), 0, 0, 0, head);
  if (hat === 'cap') { box(0.27, 0.08, 0.28, mat(hatCol), 0, 0.15, 0.0, head); box(0.24, 0.03, 0.12, mat(hatCol), 0, 0.12, -0.17, head); }
  else { const h = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat(hatCol)); h.position.y = 0.06; h.castShadow = true; head.add(h); }
  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * 0.3, 0.6, 0); torso.add(a);
    box(0.13, 0.6, 0.14, mat(coat), 0, -0.3, 0, a);
    const hand = box(0.1, 0.12, 0.1, mat(skin), 0, -0.66, 0, a); a.userData.hand = hand; return a;
  });
  const legs = [-1, 1].map(s => {
    const l = new THREE.Group(); l.position.set(s * 0.12, 0, 0); hips.add(l);
    box(0.17, 0.86, 0.19, mat(pants), 0, -0.43, 0, l);
    box(0.17, 0.08, 0.28, mat('#1c1b1d'), 0, -0.86, -0.05, l); return l;
  });
  scene.add(root);
  return { root, hips, torso, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] };
}
function pose(p, o) {
  const ph = o.phase || 0, run = o.run || 0;
  p.root.rotation.set(o.tilt || 0, o.rotY || 0, 0);
  p.hips.position.y = (o.hipY ?? 0.9) + run * 0.06 * Math.abs(Math.sin(ph));
  p.torso.rotation.x = o.lean ?? -0.28 * run;
  p.head.rotation.set(o.headX || 0, o.headY || 0, 0);
  const s = Math.sin(ph) * run;
  p.legL.rotation.x = (o.legs ?? 0) + (o.legL || 0) + 0.85 * s; p.legR.rotation.x = (o.legs ?? 0) + (o.legR || 0) - 0.85 * s;
  p.armL.rotation.set((o.armL ?? 0) - 0.9 * s, 0, o.armLz || 0.08);
  p.armR.rotation.set((o.armR ?? 0) + 0.9 * s, 0, o.armRz || -0.08);
}

const bro = person({ coat: '#7a6048', pants: '#4a5060', hatCol: '#3a3632' });
const guards = [0, 1].map(() => person({ coat: '#5d6650', pants: '#4b5242', hat: 'helmet', hatCol: '#4e5644' }));
guards.forEach(g => { const rif = box(0.06, 0.06, 0.9, mat('#1e1e20'), 0, -0.5, -0.3, g.armR); rif.rotation.x = 0.2; });
const guardLights = guards.map(() => glow(2.5, 2.5, 2.2, 1.2));
// tower guard silhouette (only upper body visible in window)
const tguard = person({ coat: '#4a5240', pants: '#3a4033', hat: 'helmet', hatCol: '#3f4636' });
tguard.root.position.set(TOWER.x - 0.6, 8.55, TOWER.z + 1.65);

// dog
const dog = new THREE.Group(); scene.add(dog);
{
  const m = mat('#2c2622');
  box(0.75, 0.3, 0.26, m, 0, 0.55, 0, dog);
  box(0.28, 0.24, 0.22, m, 0.47, 0.72, 0, dog);
  box(0.16, 0.12, 0.14, m, 0.66, 0.68, 0, dog);
  box(0.05, 0.12, 0.05, m, 0.42, 0.9, 0.07, dog); box(0.05, 0.12, 0.05, m, 0.42, 0.9, -0.07, dog);
  const t = box(0.3, 0.05, 0.05, m, -0.48, 0.7, 0, dog); t.rotation.z = 0.6;
  dog.userData.legs = [[0.28, 0.09], [0.28, -0.09], [-0.28, 0.09], [-0.28, -0.09]].map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0.45, z); dog.add(g); box(0.07, 0.45, 0.07, m, 0, -0.22, 0, g); return g;
  });
}

// ladder
const ladder = new THREE.Group(); scene.add(ladder);
{
  const m = mat('#7a5a38');
  box(0.06, 4.0, 0.06, m, -0.22, 2.0, 0, ladder); box(0.06, 4.0, 0.06, m, 0.22, 2.0, 0, ladder);
  for (let i = 0; i < 13; i++) box(0.44, 0.04, 0.05, m, 0, 0.15 + i * 0.3, 0, ladder);
}
const LAD_BOTTOM = V(0.3, 0, -54.6), LAD_ANGLE = -Math.atan2(1.26, 3.79);
const LAD_DIR = V(0, Math.cos(LAD_ANGLE), Math.sin(LAD_ANGLE));
function ladderPlaced() { ladder.position.copy(LAD_BOTTOM); ladder.rotation.set(LAD_ANGLE, 0, 0); }
function rungWorld(i, side) { ladder.updateMatrixWorld(); return ladder.localToWorld(V(side * 0.13, 0.17 + i * 0.3, 0.05)); }

// ---------------------------------------------------------------- first-person arms
const SLEEVE = mat('#3e4c68'), CUFF = mat('#2f3a50'), SKIN = mat('#e0a27a');
function fpArm() {
  const sg = new THREE.BoxGeometry(0.095, 0.095, 1); sg.translate(0, 0, 0.5);
  const sleeve = new THREE.Mesh(sg, SLEEVE);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.07), CUFF);
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.05, 0.12), SKIN); palm.position.z = 0.07; hand.add(palm);
  const fing = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.07), SKIN); fing.position.set(0, -0.012, 0.155); fing.rotation.x = 0.35; hand.add(fing);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.07), SKIN); thumb.position.set(0.055, 0.0, 0.07); thumb.rotation.y = -0.5; hand.add(thumb);
  scene.add(sleeve, cuff, hand);
  return { sleeve, cuff, hand, thumb };
}
const armR = fpArm(), armL = fpArm(); armL.thumb.position.x = -0.055; armL.thumb.rotation.y = 0.5;
const SH_R = V(0.25, -0.34, 0.28), SH_L = V(-0.25, -0.34, 0.28);
function placeArm(a, shoulderLocal, handWorld, roll) {
  const sh = camera.localToWorld(shoulderLocal.clone());
  const d = handWorld.clone().sub(sh); const len = Math.max(0.05, d.length() - 0.03);
  a.sleeve.position.copy(sh); a.sleeve.lookAt(handWorld); a.sleeve.scale.set(1, 1, len);
  const wrist = sh.clone().add(d.clone().setLength(len));
  a.cuff.position.copy(wrist); a.cuff.quaternion.copy(a.sleeve.quaternion);
  a.hand.position.copy(wrist); a.hand.quaternion.copy(a.sleeve.quaternion); a.hand.rotateZ(roll || 0);
}

// ---------------------------------------------------------------- snow
const SNOW_N = 2200, SNOW_BOX = V(26, 18, 26);
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(SNOW_N * 6); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowSeed = []; { const r = rng(5); for (let i = 0; i < SNOW_N; i++) snowSeed.push([r(), r(), r(), 0.7 + r() * 0.6]); }
const snowMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.6, fog: true }); snowMat.color.setRGB(1.0, 1.05, 1.15);
const snow = new THREE.LineSegments(snowGeo, snowMat); snow.frustumCulled = false; scene.add(snow);
const WIND = V(1.6, -3.2, 0.8);
function updateSnow(t, cam) {
  const wrap = (v, s) => ((v % s) + s) % s - s / 2;
  for (let i = 0; i < SNOW_N; i++) {
    const [a, b, c, sp] = snowSeed[i];
    const px = a * 1000 + WIND.x * sp * t - cam.x, py = b * 1000 + WIND.y * sp * t - cam.y, pz = c * 1000 + WIND.z * sp * t - cam.z;
    const x = cam.x + wrap(px, SNOW_BOX.x), y = cam.y + wrap(py, SNOW_BOX.y), z = cam.z + wrap(pz, SNOW_BOX.z);
    const k = 0.05 * sp; const j = i * 6;
    snowPos[j] = x; snowPos[j + 1] = y; snowPos[j + 2] = z;
    snowPos[j + 3] = x + WIND.x * k; snowPos[j + 4] = y + WIND.y * k; snowPos[j + 5] = z + WIND.z * k;
  }
  snowGeo.attributes.position.needsUpdate = true;
}

// ---------------------------------------------------------------- particles (impacts)
export const SHOTS = [31.0, 31.55, 32.4, 33.25, 35.9, 37.0, 38.3, 42.3, 43.6];
const MAXP = 700;
const puffMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#b3a994', flatShading: true }), MAXP);
puffMesh.frustumCulled = false; scene.add(puffMesh);
const sparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basic(6, 4, 1.5), 300); sparkMesh.frustumCulled = false; scene.add(sparkMesh);
const muzzle = glow(4, 3, 1.2, 0.01);
const impacts = [];
const dummy = new THREE.Object3D();

// ---------------------------------------------------------------- camera path
const CK = [
  [0.0, [-6.5, 7.0, 9.0], [4, 1.0, -32]],
  [2.9, [-3.4, 4.6, 5.6], [2, 1.2, -30], 'lin'],
  [3.9, [0.3, 1.1, 1.35], [0.1, 2.7, -10]],
  [5.0, [0.3, 2.5, 0.45], [0.2, 1.4, -10]],
  [6.0, [0.3, 2.65, -0.05], [0.6, 0.6, -12]],
  [7.0, [0.3, 1.0, -1.0], [1.5, 0.8, -14]],
  [9.2, [0.2, 0.95, -1.9], [-3.6, 0.2, -5.2]],
  [11.4, [0.1, 0.95, -2.6], [-3.4, 0.3, -7.2]],
  [12.8, [0.0, 0.95, -3.0], [12, 6, -30]],
  [14.4, [0.0, 0.9, -3.5], [7, 3.5, -28]],
  [15.2, [0.0, 0.45, -3.8], [3, 1.8, -22]],
  [18.8, [0.0, 0.42, -3.9], [1, 1.4, -22]],
  [19.7, [0.0, 1.45, -4.6], [0, 1.2, -22]],
  [24.4, [0.0, 1.55, -14.2], [-0.5, 1.1, -30], 'lin'],
  [25.6, [0.1, 1.5, -15.2], [5, 22, -31]],
  [27.4, [0.1, 1.5, -15.7], [7, 17, -33]],
  [28.4, [0.0, 1.55, -17.6], [-7, 1.0, -30]],
  [31.0, [0.1, 1.55, -25.5], [7, 5, -40], 'lin'],
  [34.0, [0.2, 1.55, -34.0], [1, 2.2, -50], 'lin'],
  [39.6, [0.3, 1.45, -54.05], [0.3, 3.4, -56], 'lin'],
];
const LADDER_T0 = 39.6, LADDER_T1 = 44.2, CLIMB_C = 2.3, CLIMB_STEPS = 7;
function climbC(t) {
  const u = clamp((t - LADDER_T0) / (LADDER_T1 - LADDER_T0)) * CLIMB_STEPS;
  const n = Math.min(Math.floor(u), CLIMB_STEPS - 1), f = u - n;
  return CLIMB_C * (n + ease(clamp(f * 1.25))) / CLIMB_STEPS;
}
function ladderEye(c) { return LAD_BOTTOM.clone().addScaledVector(LAD_DIR, c).add(V(0, 1.45, 0.55)); }
const CK2 = [
  [LADDER_T1, ladderEye(CLIMB_C).toArray(), [0.1, 3.95, -56.0]],
  [45.6, [0.9, 4.6, -55.95], [0.9, -1.2, -80]],
  [49.4, [0.9, 4.66, -56.0], [0.0, -0.5, -72]],
  [50.4, [0.9, 1.0, -57.9], [0.9, -1.5, -62]],
];
const CK3 = [
  [50.4, [2.6, 0.6, -65.5], [-2.5, 3.4, -55]],
  [64.0, [2.3, 0.65, -66.2], [-2.3, 4.0, -55]],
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
const RUNS = [[19.8, 24.5], [27.9, 39.5]];
export const STEP_HZ = 2.6;
function runAmount(t) { let a = 0; for (const [s, e] of RUNS) a = Math.max(a, sstep(s, s + 0.5, t) * (1 - sstep(e - 0.4, e, t))); return a; }
function camState(t) {
  let pos, look;
  if (t < LADDER_T0) [pos, look] = interpKeys(CK, t);
  else if (t < LADDER_T1) {
    pos = ladderEye(climbC(t));
    look = V(0.3, 3.4, -56).lerp(V(0.1, 3.95, -56.0), sstep(LADDER_T0, 41.2, t));
  } else if (t < 50.4) [pos, look] = interpKeys(CK2, t);
  else[pos, look] = interpKeys(CK3, t);
  return { pos, look };
}

// ---------------------------------------------------------------- brother
const BRO_CLIMB0 = 37.0, BRO_CLIMB1 = 38.7;
function carriedLadder(bpos) {
  ladder.position.set(bpos.x + 0.38, 1.0, bpos.z - 2.0); ladder.rotation.set(Math.PI / 2, Math.PI / 2, 0);
}
function updateBrother(t) {
  const p = V(), o = { rotY: 0 };
  let ladderMode = 'ground';
  const phase = t * Math.PI * STEP_HZ;
  if (t < 4.0) { p.set(-0.95, 0, 0.95); Object.assign(o, { hipY: 0.5, legs: 1.25, lean: -0.45, armL: 0.5, armR: 0.5, headX: -0.25 }); }
  else if (t < 5.4) {
    const k = (t - 4.0) / 1.4;
    p.set(-0.95, 1.95 * Math.sin(Math.PI * clamp(k * 1.1)), lerp(0.45, -0.75, ease(k)));
    Object.assign(o, { hipY: 0.8, legs: 0.6 + 0.4 * Math.sin(k * 9), lean: -0.7, armL: Math.PI - 0.6 * k * 3, armR: Math.PI - 0.6 * k * 3 });
  } else if (t < 14.4) {
    // lands, then crawls on hands and knees toward the hidden ladder, pauses to watch the tower
    const k0 = sstep(5.6, 6.6, t);
    const mv = sstep(6.6, 7.0, t) * (1 - sstep(11.9, 12.4, t));
    const cz = lerp(-1.6, -5.0, clamp((t - 6.6) / 5.8));
    const cph = (t - 6.6) * 5.4;
    p.set(lerp(-1.0, -2.0, clamp((t - 6) / 3)), 0, cz + 0.035 * Math.sin(cph * 2) * mv);
    Object.assign(o, {
      hipY: lerp(0.5, 0.62, k0) + 0.025 * Math.abs(Math.sin(cph)) * mv,
      lean: lerp(-0.5, -1.38, k0),
      legs: lerp(1.25, -0.95, k0), legL: 0.28 * Math.sin(cph) * mv, legR: -0.28 * Math.sin(cph) * mv,
      armL: lerp(0.6, 1.38, k0) - 0.38 * Math.sin(cph) * mv, armR: lerp(0.6, 1.38, k0) + 0.38 * Math.sin(cph) * mv,
      headX: lerp(-0.2, 1.05, k0) + (t > 12.4 ? 0.15 : 0), headY: t > 12.2 ? -0.6 * sstep(12.2, 12.8, t) : 0, rotY: 0.08,
    });
  } else if (t < 19.0) {
    const k = sstep(14.4, 15.1, t);
    p.set(-2.0, 0.12 * k, lerp(-5.0, -4.4, k));
    Object.assign(o, { tilt: -1.5 * k, hipY: lerp(0.62, 0.9, k), legs: lerp(-0.95, 0, k), lean: lerp(-1.38, 0, k), armL: lerp(1.38, 2.6, k), armR: lerp(1.38, 2.6, k), headX: lerp(1.05, 0.9, k) });
  } else if (t < 19.7) {
    const k = sstep(19.0, 19.7, t);
    p.set(lerp(-2.0, -1.4, k), 0.12 * (1 - k), lerp(-4.4, -4.8, k));
    Object.assign(o, { tilt: -1.5 * (1 - k), hipY: 0.5 + 0.4 * k, legs: 0, armL: 2.6 * (1 - k), armR: 2.6 * (1 - k), headX: 0.9 * (1 - k) });
    ladderMode = k > 0.6 ? 'carry' : 'ground';
  } else if (t < 34.9) {
    // running with the ladder
    let z;
    if (t < 24.6) z = lerp(-4.8, -18.2, (t - 19.7) / 4.9);
    else if (t < 26.2) z = lerp(-18.2, -19.4, ease((t - 24.6) / 1.6));
    else z = lerp(-19.4, -52.6, (t - 26.2) / 8.7);
    const x = t < 26.2 ? lerp(-1.3, -1.0, clamp((t - 19.7) / 5)) : lerp(-1.0, -0.08, clamp((t - 26.2) / 8.7));
    p.set(x, 0, z);
    const running = (t < 24.9 || t > 26.0) ? 1 - 0.6 * sstep(34.4, 34.9, t) : 0.15;
    Object.assign(o, { run: running, phase: phase * 1.15, headX: (t > 24.9 && t < 26.2) ? 0.8 : 0, armR: -0.3, armRz: -0.5 });
    if (t > 24.9 && t < 26.2) o.rotY = 0.3;
    ladderMode = 'carry';
  } else if (t < 35.5) {
    // drops the foot of the ladder at the wall and walks back to its top end
    const k = sstep(34.9, 35.5, t);
    const th = lerp(Math.PI / 2, 1.33, k);
    ladder.position.copy(V(-0.08 + 0.38, 1.0, -54.6).lerp(LAD_BOTTOM, k)); ladder.rotation.set(th, Math.PI / 2, 0);
    p.set(lerp(-0.08, 0.3, k), 0, lerp(-52.6, -50.45, k));
    Object.assign(o, { run: 0.5 * Math.sin(Math.PI * k), phase: t * 14, armL: 0.9, armR: 0.9, lean: -0.35 * k, rotY: 0 });
    ladderMode = 'custom';
  } else if (t < BRO_CLIMB0) {
    // walks the ladder up, hand over hand, until it leans on the wall
    const k = sstep(35.5, 36.9, t);
    const th = lerp(1.33, LAD_ANGLE, k);
    ladder.position.copy(LAD_BOTTOM); ladder.rotation.set(th, Math.PI / 2 * (1 - sstep(0.3, 0.9, k)), 0);
    const u = clamp(2.0 / (4 * Math.max(0.05, Math.cos(th))), 0.5, 1);
    const H = LAD_BOTTOM.clone().add(V(0, Math.cos(th), Math.sin(th)).multiplyScalar(4 * u));
    const sw = Math.sin(t * 16);
    p.set(0.3, 0, Math.max(-54.35, H.z + 0.32));
    const up = lerp(0.9, Math.PI - 0.25, clamp((H.y - 0.9) / 1.15));
    Object.assign(o, { armL: up + 0.12 * sw, armR: up - 0.12 * sw, lean: lerp(-0.35, 0.05, k), run: 0.35 * (1 - k), phase: t * 12, headX: 0.5 * k });
    ladderMode = 'custom';
  } else if (t < BRO_CLIMB1) {
    const k = (t - BRO_CLIMB0) / (BRO_CLIMB1 - BRO_CLIMB0);
    const f = LAD_BOTTOM.clone().addScaledVector(LAD_DIR, 3.0 * k); f.z += 0.3; f.x = 0.25;
    p.copy(f); ladderMode = 'placed';
    Object.assign(o, { armL: Math.PI - 0.3 + 0.35 * Math.sin(t * 9), armR: Math.PI - 0.3 - 0.35 * Math.sin(t * 9), legs: 0.3, phase: t * 9, run: 0.4, lean: -0.25 });
  } else if (t < 45.6) {
    // lies flat on the wall top, reaching down for you
    const k = sstep(BRO_CLIMB1, 39.4, t);
    p.copy(V(0.25, 2.9, -55.2).lerp(V(-1.45, 4.12, -56.0), k)); ladderMode = 'placed';
    const reach = sstep(40.6, 41.6, t) * (1 - sstep(44.7, 45.3, t));
    Object.assign(o, { tilt: -1.5 * k, rotY: -Math.PI / 2 * k, legs: 0, lean: 0, armL: lerp(2.6, 1.3, k), armR: lerp(2.6, Math.PI / 2, k), armRz: lerp(0.1, 0.55 + 0.1 * Math.sin(t * 2.5), reach), headX: 0.6 * k });
  } else if (t < 46.8) {
    const k = sstep(45.6, 46.8, t);
    p.copy(V(-1.45, 4.12, -56.0).lerp(V(-0.6, 0, -58.2), k * k)); p.y += Math.sin(Math.PI * k) * 0.5; ladderMode = 'placed';
    Object.assign(o, { tilt: -1.5 * (1 - k), rotY: lerp(-Math.PI / 2, -Math.PI, k), legs: 0.4 * k, armL: 2.0, armR: 2.0 });
  } else if (t < 50.4) {
    p.set(-0.6, 0, lerp(-58.2, -60.8, sstep(46.8, 47.8, t))); ladderMode = 'placed';
    Object.assign(o, { rotY: Math.PI, armL: Math.PI - 0.5 + 0.4 * Math.sin(t * 7), armR: Math.PI - 0.6, headX: -0.5 });
  } else {
    p.set(-0.9, 0, -61.8); ladderMode = 'placed';
    Object.assign(o, { rotY: Math.PI * 0.85, headX: -0.6, armL: 0.1, armR: 0.3, hipY: 0.55, legs: 1.3, lean: -0.1 });
  }
  bro.root.position.copy(p); pose(bro, o);
  if (ladderMode === 'ground') { ladder.position.set(-2.7, 0.08, -3.4); ladder.rotation.set(-Math.PI / 2, 0, 0.1); }
  else if (ladderMode === 'carry') carriedLadder(p);
  else if (ladderMode === 'custom') { /* set above */ }
  else ladderPlaced();
}

// ---------------------------------------------------------------- guards & dog
function updateGuards(t) {
  const k = clamp((t - 27.6) / 12.4);
  guards.forEach((g, i) => {
    const x = lerp(-36 - i * 2.2, -8 - i * 1.5, k), z = -21.0 - i * 0.9;
    g.root.position.set(x, 0, z);
    const running = t > 27.6 && t < 40 ? 1 : 0;
    const aim = t >= 40;
    pose(g, { rotY: aim ? -Math.PI / 2 + 0.7 : -Math.PI / 2, run: running, phase: t * Math.PI * 2.9 + i * 1.3, armR: aim ? 1.4 : undefined });
    guardLights[i].position.set(x + 0.4, 1.2, z - 0.3);
    guardLights[i].visible = t > 27.6;
    guardLights[i].scale.setScalar(1.1 + 0.2 * Math.sin(t * 13 + i));
  });
  const dx = lerp(-33, -4, clamp((t - 27.6) / 10)); dog.position.set(dx, 0, -21.6); dog.visible = t > 27.6;
  dog.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 22 + (i % 2) * Math.PI + (i > 1 ? 0.8 : 0)) * 0.7);
  pose(tguard, { rotY: Math.PI * 0.82, armR: 1.4, armL: 1.2 });
}

// ---------------------------------------------------------------- flare
const FLARE_T = 25.2;
const flareLight = new THREE.PointLight(C('#ff4a22'), 0, 0, 2); scene.add(flareLight);
const flareGlow = glow(4, 1.2, 0.5, 6); const flareCore = glow(6, 5, 4, 1.4);
const flareTrail = [0, 1, 2, 3, 4, 5].map(() => glow(2, 0.8, 0.4, 0.8));
function flarePos(t) {
  const L = V(TOWER.x - 2, 1, -22.5), A = V(7, 32, -32);
  if (t < 26.6) { const k = clamp((t - FLARE_T) / 1.4); const e = 1 - Math.pow(1 - k, 2.2); return L.clone().lerp(A, e); }
  const d = t - 26.6; return V(7 + d * 0.2 + Math.sin(d * 0.8) * 0.3, Math.max(6, 32 - d * 0.75), -32 + d * 0.1);
}
function flareAmount(t) { return sstep(FLARE_T, FLARE_T + 0.6, t) * (1 - 0.55 * sstep(52, 60, t)); }

// ---------------------------------------------------------------- living world
const softTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = rng(77);
  for (let i = 0; i < 60; i++) {
    const x = 30 + r() * 196, y = 60 + r() * 136, rad = 30 + r() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const smokeTex = radialTex([[0, 'rgba(255,255,255,0.8)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);

// third watchtower far right with its own sweeping light
const TOWER3 = V(64, 0, -38); tower(TOWER3.x, TOWER3.z);
const SPOT3_O = V(TOWER3.x, 11.9, TOWER3.z);
const spot3 = new THREE.SpotLight(C('#e4ecff'), 2600, 140, 0.09, 0.5, 2); scene.add(spot3); scene.add(spot3.target);
const beam3 = makeBeam(C('#b9c8f0')); glow(2.5, 2.6, 3, 2.6, scene, SPOT3_O);

// snow caps + barbed wire on the hinterland wall
box(200, 0.06, 0.36, mat('#d6deeb'), 0, 2.31, WALL1_Z, scene).castShadow = false;
{
  const pts = [];
  for (let x = -60; x < 60; x += 0.25) {
    const y = 2.55 + 0.08 * Math.sin(x * 9.3), z = WALL1_Z + 0.05 * Math.cos(x * 13.1);
    const y2 = 2.55 + 0.08 * Math.sin((x + 0.25) * 9.3), z2 = WALL1_Z + 0.05 * Math.cos((x + 0.25) * 13.1);
    pts.push(x, y, z, x + 0.25, y2, z2, x, y + 0.12, z, x + 0.25, y2 + 0.12, z2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.LineBasicMaterial({ color: '#7c7f86' }); scene.add(new THREE.LineSegments(g, m));
  for (let x = -60; x < 60; x += 3) { const b = box(0.04, 0.45, 0.04, mat('#3a3a3e'), x, 2.5, WALL1_Z, scene); b.castShadow = false; }
}

// bare winter trees
function tree(x, z, h, seed) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z);
  const m = mat('#2a2421');
  const trunk = box(0.25, h, 0.25, m, 0, h / 2, 0, g); trunk.rotation.z = (r() - 0.5) * 0.1;
  for (let i = 0; i < 7; i++) {
    const y = h * (0.45 + r() * 0.5), l = 0.8 + r() * 1.6;
    const b = new THREE.Group(); b.position.set(0, y, 0); b.rotation.set((r() - 0.5) * 1.2, r() * 6.3, 0.7 + r() * 0.5); g.add(b);
    box(0.1, l, 0.1, m, 0, l / 2, 0, b);
    const tw = box(0.06, l * 0.5, 0.06, m, 0, l * 0.8, 0, b); tw.rotation.z = -0.6; tw.position.x = 0.1;
    const sn = box(0.12, 0.03, 0.12, mat('#cfd7e6'), 0, l * 0.98, 0, b); sn.castShadow = false;
  }
  scene.add(g); return g;
}
{
  const r = rng(21);
  for (let i = 0; i < 22; i++) tree(-40 + r() * 80, 4 + r() * 12, 5 + r() * 4, i + 100);
  for (let i = 0; i < 18; i++) tree(-50 + r() * 100, -61 - r() * 3 - (i % 2) * 11, 5 + r() * 5, i + 300);
}

// low-poly cars
function car(color, x, z, rotY) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
  box(3.4, 0.6, 1.5, mat(color), 0, 0.55, 0, g);
  box(1.8, 0.5, 1.35, mat(color), -0.2, 1.1, 0, g);
  box(1.6, 0.4, 1.38, basic(0.04, 0.05, 0.08), -0.2, 1.1, 0, g).castShadow = false;
  box(1.85, 0.05, 1.4, mat('#cfd7e6'), -0.2, 1.37, 0, g).castShadow = false; // snow on roof
  const wheels = [];
  for (const [wx, wz] of [[1.1, 0.72], [1.1, -0.72], [-1.1, 0.72], [-1.1, -0.72]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8).rotateX(Math.PI / 2), mat('#141414')); w.position.set(wx, 0.3, wz); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels;
  scene.add(g); return g;
}
// parked Trabants in the East
car('#8a9a8c', -11, 6.2, 0.05); car('#b9a77a', -4.6, 6.4, -0.03); car('#6d7f9a', 7.5, 6.0, 0.02);
// old East street lamp behind you
box(0.12, 5, 0.12, mat('#2a2a2e'), -8.5, 2.5, 4.2, scene);
glow(1.4, 1.0, 0.55, 3.0, scene, V(-8.5, 5.0, 4.2));
{ const pl = new THREE.PointLight(C('#ffc080'), 35, 18, 2); pl.position.set(-8.5, 4.8, 4.2); scene.add(pl); }

// West street traffic
const westCars = [['#c23a2e', -68.4, 1, 0], ['#e6e3da', -71.6, -1, 0.35], ['#2f5fae', -68.4, 1, 0.6], ['#f0c23a', -71.6, -1, 0.85]].map(([col, z, dir, off]) => {
  const c = car(col, 0, z, dir > 0 ? Math.PI : 0);
  const hl = glow(2.4, 2.2, 1.6, 1.8), tl = glow(2.2, 0.15, 0.1, 1.0);
  return { c, z, dir, off, hl, tl };
});
box(400, 0.02, 7, mat('#2c2d33'), 0, 0.01, -70, scene).castShadow = false;

// observation platform in the West with people watching
const PX = -3.4, PZ = -59.7;
{
  const m = mat('#5b4632');
  box(3.2, 0.15, 2.0, m, PX, 2.2, PZ, scene);
  for (const [dx, dz] of [[-1.5, -0.9], [1.5, -0.9], [-1.5, 0.9], [1.5, 0.9]]) box(0.12, 2.2, 0.12, m, PX + dx, 1.1, PZ + dz, scene);
  box(3.2, 0.08, 0.08, m, PX, 3.2, PZ + 0.95, scene);
  for (let i = 0; i < 6; i++) box(1.0, 0.08, 0.35, m, PX - 2.1, 0.35 * i + 0.2, PZ - 0.9 - i * 0.36, scene);
}
const watchers = [[PX - 0.9, '#4a5a7a'], [PX + 0.1, '#7a4a42'], [PX + 1.0, '#5a6a50']].map(([x, col], i) => {
  const w = person({ coat: col, pants: '#2e3138', hatCol: '#2a2a2a', hat: i === 1 ? 'helmet' : 'cap' });
  w.root.position.set(x, 2.28, PZ + 0.3); return w;
});
const watcherTorch = glow(3, 2.8, 2.2, 1.0);

// factory chimney with blinking aircraft light and smoke
box(3, 46, 3, mat('#3b3a40'), 88, 23, -150, scene);
const chimLight = glow(4, 0.3, 0.2, 3.5, scene, V(88, 46.5, -150));
const smokes = [];
function smokeColumn(base, n, scale, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, fog: true });
    m.color.set('#59627a');
    const s = new THREE.Sprite(m); scene.add(s);
    smokes.push({ s, base, off: i / n, scale, wob: r() * 6 });
  }
}
smokeColumn(V(88, 46, -150), 16, 7, 1);
for (const [x, z] of [[-30, -96], [12, -94], [44, -128], [-62, -130]]) {
  box(0.8, 2.2, 0.8, mat('#3b3a40'), x, 20, z, scene);
  smokeColumn(V(x, 21, z), 10, 3.2, x + 500);
}
for (const [x, z] of [[-24, 26], [10, 24], [33, 28]]) { box(0.8, 2.5, 0.8, mat('#3b3a40'), x, 22, z, scene); smokeColumn(V(x, 23.5, z), 10, 3.2, x + 900); }

// drifting ground mist
const mists = [];
{
  const r = rng(33);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: 0.09, fog: true });
    m.color.setRGB(0.75, 0.82, 1.0);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(26, 7), m);
    pl.rotation.x = -Math.PI / 2 + 0.05;
    const z = 6 - i * 5.0;
    scene.add(pl); mists.push({ pl, x0: r() * 60 - 30, y: 0.15 + r() * 0.3, z, sp: 0.4 + r() * 0.5 });
  }
}

// aircraft passing high above
const plane = glow(2, 2, 2, 1.4), planeRed = glow(3, 0.2, 0.2, 1.2);

// flickering windows: TVs and lights switching
const tvWins = [];
{
  const r = rng(61), geo = new THREE.PlaneGeometry(1.1, 1.4);
  for (let i = 0; i < 26; i++) {
    const west = i % 2 === 0;
    const m = new THREE.MeshBasicMaterial(); const p = new THREE.Mesh(geo, m);
    if (west) p.position.set(-60 + r() * 120, 1.8 + Math.floor(r() * 5) * 2.8, -86.9);
    else { p.position.set(-60 + r() * 120, 1.8 + Math.floor(r() * 4) * 2.8, 16.9); p.rotation.y = Math.PI; }
    p.position.x = Math.round(p.position.x / 2.2) * 2.2 + 0.4;
    scene.add(p); tvWins.push({ m, kind: r() < 0.5 ? 'tv' : 'switch', seed: r() * 100, west });
  }
}

// border patrol walking the road with flashlights before the alarm
const patrol = [0, 1].map(() => person({ coat: '#5d6650', pants: '#4b5242', hat: 'helmet', hatCol: '#4e5644' }));
patrol.forEach(g => { const rif = box(0.06, 0.06, 0.9, mat('#1e1e20'), 0, -0.5, -0.3, g.armL); rif.rotation.x = 0.2; });
const torches = patrol.map(() => {
  const l = new THREE.SpotLight(C('#fff2d0'), 60, 22, 0.32, 0.6, 2); scene.add(l); scene.add(l.target);
  return { l, b: makeBeam(C('#fff2d0')), g: glow(3, 2.8, 2.2, 0.9) };
});

// kennel run dog on a cable
const dog2 = dog.clone(true); scene.add(dog2);
dog2.userData.legs = dog2.children.filter(c => c.type === 'Group');
{ const w = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 30, 4).rotateZ(Math.PI / 2), basic(0.4, 0.4, 0.45)); w.position.set(-12, 2.2, -43); scene.add(w); }
const leash = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 3).translate(0, 0.5, 0), basic(0.3, 0.3, 0.3)); scene.add(leash);

// patrol jeep with headlights
const jeep = car('#4d5544', 60, -21.2, 0); jeep.scale.set(1.15, 1.2, 1.15);
const jeepLights = [-0.5, 0.5].map(dz => {
  const l = new THREE.SpotLight(C('#fff0c8'), 220, 45, 0.33, 0.55, 2); scene.add(l); scene.add(l.target);
  return { l, dz, g: glow(4, 3.6, 2.6, 1.6), b: makeBeam(C('#ffe9c0')) };
});
const jeepTail = [glow(3, 0.2, 0.1, 0.9), glow(3, 0.2, 0.1, 0.9)];
const jeepBlue = glow(0.3, 0.7, 4, 1.5);

function jeepX(t) { const k = clamp((t - 27.0) / 10.5); return lerp(62, 7, 1 - Math.pow(1 - k, 2.2)); }

function updateWorld(t, fa) {
  // third tower beam
  const a3 = V(40 + 22 * Math.sin(0.27 * t + 2), 0, -32 + 14 * Math.sin(0.19 * t + 1));
  setBeam(beam3, spot3, SPOT3_O, a3, 0.09, 0.55);
  // tower guard follows his searchlight
  tguard.root.rotation.y = Math.atan2(-(spot.target.position.x - TOWER.x), -(spot.target.position.z - TOWER.z));

  // smoke
  for (const sm of smokes) {
    const age = (t * 0.06 + sm.off) % 1;
    sm.s.position.set(sm.base.x + age * 14 + Math.sin(age * 5 + sm.wob) * 0.8, sm.base.y + age * 12, sm.base.z + age * 3);
    sm.s.scale.setScalar(sm.scale * (0.5 + age * 2.2));
    sm.s.material.opacity = 0.5 * Math.min(1, age * 6) * (1 - age);
  }
  // mist drift
  for (const m of mists) {
    const x = ((m.x0 + t * m.sp + 60) % 120) - 60;
    m.pl.position.set(camera.position.x + x * 0.5, m.y + 0.1 * Math.sin(t * 0.3 + m.x0), m.z);
    m.pl.material.opacity = (0.07 + 0.03 * Math.sin(t * 0.4 + m.x0)) * (1 - sstep(1.4, 2.6, camera.position.y));
  }
  // aircraft blink
  const pp = V(-220 + 7 * t, 95, -300 + 1.5 * t);
  plane.position.copy(pp); planeRed.position.copy(pp).add(V(1.2, 0, 0));
  plane.visible = (t % 1.3) < 0.12; planeRed.visible = ((t + 0.6) % 1.3) < 0.15;
  chimLight.visible = (t % 2.0) < 1.0;
  // windows
  for (const w of tvWins) {
    if (w.kind === 'tv') {
      const f = 0.55 + 0.45 * Math.abs(Math.sin(t * 7.3 + w.seed) * Math.sin(t * 2.1 + w.seed * 2));
      w.m.color.setRGB(0.35 * f, 0.55 * f, 1.4 * f);
    } else {
      const on = Math.sin(t * 0.21 + w.seed) > 0.1;
      if (w.west) w.m.color.setRGB(on ? 1.3 : 0.03, on ? 0.8 : 0.04, on ? 0.35 : 0.07);
      else w.m.color.setRGB(on ? 0.85 : 0.03, on ? 0.8 : 0.04, on ? 0.55 : 0.07);
    }
  }
  // West traffic
  for (const wc of westCars) {
    const x = ((wc.off * 160 + t * 9 * wc.dir) % 160 + 160) % 160 - 80;
    wc.c.position.set(x, 0, wc.z);
    wc.c.userData.wheels.forEach(w => w.rotation.z = -t * 30 * wc.dir);
    wc.hl.position.set(x + wc.dir * 1.8, 0.6, wc.z); wc.tl.position.set(x - wc.dir * 1.8, 0.6, wc.z);
  }
  // watchers on the platform: one waves a torch once the flare is up
  watchers.forEach((w, i) => {
    const excited = sstep(26, 28, t);
    pose(w, { rotY: 0, armR: i === 1 ? lerp(0.2, Math.PI - 0.4 + 0.5 * Math.sin(t * 6), excited) : 0.15 + 0.1 * Math.sin(t + i), armL: i === 0 ? 1.2 * excited : 0.1, headX: -0.15 });
  });
  watchers[1].armR.userData.hand.updateMatrixWorld(); watchers[1].armR.userData.hand.getWorldPosition(watcherTorch.position);
  watcherTorch.visible = t > 26;

  // patrol on the road: strolls right, turns back and runs at the alarm
  patrol.forEach((g, i) => {
    let x, rotY, run = 0, ph = t * Math.PI * 1.6 + i;
    if (t < 24) { x = lerp(-6, 26, t / 24) + i * 1.4; rotY = -Math.PI / 2; run = 0.45; }
    else if (t < 26.5) { x = 26 + i * 1.4; rotY = -Math.PI / 2 + Math.PI * sstep(25.4, 26.3, t); }
    else { x = lerp(26, 9, clamp((t - 26.5) / 9)) + i * 1.4; rotY = Math.PI / 2; run = t < 35.5 ? 1 : 0; ph = t * Math.PI * 2.8 + i; }
    const z = -22.6 + i * 0.7;
    g.root.position.set(x, 0, z);
    pose(g, { rotY, run, phase: ph, armR: run < 0.6 ? 1.1 : undefined });
    const tc = torches[i];
    const fwd = V(-Math.sin(rotY), 0, -Math.cos(rotY));
    const o = V(x, 1.25, z).addScaledVector(fwd, 0.4);
    const aim = o.clone().addScaledVector(fwd, 6).add(V(1.8 * Math.sin(t * 1.3 + i * 2), -1.25, 1.5 * Math.cos(t * 0.9 + i)));
    if (t > 35.5) aim.copy(V(camera.position.x, 0, camera.position.z));
    setBeam(tc.b, tc.l, o, aim, 0.3, 0.35);
    tc.g.position.copy(o);
  });

  // kennel dog
  const dxk = -12 + 9 * Math.sin(t * (t > 26 ? 1.1 : 0.35));
  dog2.position.set(dxk, 0, -43); dog2.rotation.y = Math.cos(t * (t > 26 ? 1.1 : 0.35)) > 0 ? 0 : Math.PI;
  dog2.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t * (t > 26 ? 22 : 9) + (i % 2) * Math.PI) * 0.6);
  leash.position.set(dxk + 0.4 * (dog2.rotation.y ? -1 : 1), 0.75, -43); leash.scale.set(1, 1.45, 1);

  // patrol jeep
  const jx = jeepX(t), moving = t > 27 && t < 37.5;
  jeep.position.set(jx, 0, -21.2); jeep.rotation.y = 0; jeep.visible = t > 26.5;
  jeep.userData.wheels.forEach(w => w.rotation.z = moving ? t * 25 : 0);
  jeepLights.forEach(j => {
    const o = V(jx - 2.0, 0.75, -21.2 + j.dz);
    const turn = sstep(36.5, 38.5, t);
    const aim = V(jx - 22, 0, -21.2 + j.dz).lerp(V(camera.position.x, 0.5, camera.position.z), turn * 0.6);
    setBeam(j.b, j.l, o, aim, 0.33, jeep.visible ? 0.4 : 0);
    j.l.intensity = jeep.visible ? 220 : 0;
    j.g.position.copy(o); j.g.visible = jeep.visible;
  });
  jeepTail.forEach((g, i) => { g.position.set(jx + 2.0, 0.7, -21.2 + (i ? 0.55 : -0.55)); g.visible = jeep.visible; });
  jeepBlue.position.set(jx, 1.75, -21.2); jeepBlue.visible = jeep.visible && (t * 2.5) % 1 < 0.5;

  // one tired lamp flickers
  flickLamp.visible = !(Math.sin(t * 13.1) * Math.sin(t * 3.7) > 0.55);
}

// ---------------------------------------------------------------- update
const tmpL = V(), tmpR = V();
function shotShake(t) { let s = 0; for (const ts of SHOTS) if (t > ts) s += Math.exp(-(t - ts) * 10) * (t - ts < 1.5 ? 1 : 0); return s; }

export function update(t) {
  const cs = camState(t);
  const run = runAmount(t);
  const phase = t * Math.PI * STEP_HZ;
  const bob = V(Math.sin(phase) * 0.035 * run, Math.abs(Math.sin(phase)) * 0.06 * run - 0.03 * run, 0);
  // handheld + breathing
  const hh = V(Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.02, Math.sin(t * 1.3) * 0.04 + Math.sin(t * 0.55) * 0.03, 0);
  const sh = shotShake(t);
  const jump = sstep(49.6, 50.4, t);
  camera.position.copy(cs.pos).add(bob);
  // climbing jolts
  if (t > LADDER_T0 && t < LADDER_T1) camera.position.y += 0.02 * Math.sin(t * 9);
  const look = cs.look.clone().add(hh).add(V(Math.sin(t * 71) * sh * 0.35, Math.sin(t * 53) * sh * 0.35, 0));
  camera.up.set(Math.sin(phase * 0.5) * 0.018 * run + Math.sin(t * 0.7) * 0.01 + jump * 0.15, 1, 0).normalize();
  camera.lookAt(look);
  camera.updateMatrixWorld();

  sky.position.copy(camera.position);

  // ---- flare & colour mood
  const fa = flareAmount(t);
  const fp = flarePos(t);
  const flick = 0.85 + 0.15 * Math.sin(t * 37) * Math.sin(t * 23.3);
  flareLight.position.copy(fp); flareLight.intensity = fa * 2600 * flick;
  [flareGlow, flareCore].forEach(s => { s.position.copy(fp); s.visible = t > FLARE_T; });
  flareGlow.scale.setScalar(7 * flick); flareCore.scale.setScalar(1.6 * flick);
  flareTrail.forEach((s, i) => { const tt = t - 0.08 * (i + 1); s.position.copy(flarePos(Math.max(FLARE_T, tt))); s.visible = t > FLARE_T && t < 27; s.scale.setScalar(0.9 - i * 0.12); });
  const mood = fa;
  scene.fog.color.copy(FOG_NIGHT).lerp(FOG_RED, mood);
  hemi.color.copy(HEMI_SKY).lerp(HEMI_RED, mood * 0.85);
  hemi.intensity = lerp(1.25, 0.9, mood);
  moonLight.intensity = lerp(0.55, 0.2, mood);
  skyMat.uniforms.flare.value = mood;
  moon.material.opacity = moonCore.material.opacity = 1 - mood * 0.8;
  scene.fog.density = lerp(0.021, 0.024, mood);

  // ---- searchlights
  const base = cs.pos;
  const A = t < 25 ? 16 : lerp(16, 2.2, sstep(25, 27, t));
  let aim = V(base.x + A * Math.sin(0.42 * (t - 16.4)), 0, base.z - 1 + 3 * Math.sin(0.3 * t));
  if (t > 25) {
    const chase = V(base.x + 3.4 * Math.sin(1.1 * t), 0.0, base.z - 1.5 + 2.6 * Math.cos(0.8 * t));
    aim.lerp(chase, sstep(25, 27, t));
  }
  if (t > 39.5 && t < 50.4) aim = V(4.2 + 3.2 * Math.sin(t * 0.8), 1.2 + Math.sin(t * 0.7), -55.4);
  if (t >= 50.4) aim = V(10 * Math.sin(0.35 * t), 9, -54);
  setBeam(beam, spot, SPOT_O, aim, 0.105, 0.75);
  const aim2 = V(-28 + 22 * Math.sin(0.31 * t + 1), 0, -30 + 12 * Math.sin(0.23 * t));
  setBeam(beam2, spot2, SPOT2_O, aim2, 0.09, 0.6);

  // ---- characters
  updateBrother(t);
  updateGuards(t);
  updateWorld(t, fa);

  // ---- shots, muzzle flash, impacts
  muzzle.visible = false;
  for (const ts of SHOTS) if (t >= ts && t < ts + 0.07) { muzzle.visible = true; muzzle.position.set(TOWER.x - 0.9, 10.2, TOWER.z + 1.9); muzzle.scale.setScalar(2.4); }
  let pi = 0, si = 0;
  const offs = [V(1.3, 0, -2.6), V(-0.9, 0, -1.7), V(0.7, 0, -3.3), V(-1.5, 0, -2.2), V(1.1, 0, -2.0), V(-0.6, 0, -2.8), V(1.6, 0, -1.5)];
  SHOTS.forEach((ts, i) => {
    const dt = t - ts - 0.05; if (dt < 0 || dt > 1.2) return;
    const wall = ts > 42;
    const r = rng(100 + i);
    let origin;
    if (wall) origin = V(i === 7 ? 1.0 : -0.4, i === 7 ? 3.1 : 3.4, WALL2_Z + 0.12);
    else { const c = camState(ts).pos; origin = V(c.x, 0.05, c.z).add(offs[i % offs.length]); }
    for (let n = 0; n < 26 && pi < MAXP; n++) {
      const v = wall ? V((r() - 0.5) * 2.5, r() * 2, 0.5 + r() * 2) : V((r() - 0.5) * 2.2, 2 + r() * 3.5, (r() - 0.5) * 2.2);
      const g = -9.8;
      const p = origin.clone().addScaledVector(v, dt); p.y += 0.5 * g * dt * dt;
      if (!wall) p.y = Math.max(0.03, p.y);
      const s = (0.05 + r() * 0.08) * (1 - dt / 1.2);
      dummy.position.copy(p); dummy.rotation.set(r() * 6 + dt * 5, r() * 6, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
      puffMesh.setMatrixAt(pi++, dummy.matrix);
    }
    if (dt < 0.25) for (let n = 0; n < 14 && si < 300; n++) {
      const v = V((r() - 0.5) * 6, r() * 5, (r() - 0.2) * 5);
      const p = origin.clone().addScaledVector(v, dt);
      dummy.position.copy(p); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.025, 0.025, 0.025 + 0.1 * (1 - dt * 4)); dummy.lookAt(p.clone().add(v)); dummy.updateMatrix();
      sparkMesh.setMatrixAt(si++, dummy.matrix);
    }
  });
  dummy.scale.setScalar(0); dummy.updateMatrix();
  for (; pi < MAXP; pi++) puffMesh.setMatrixAt(pi, dummy.matrix);
  for (; si < 300; si++) sparkMesh.setMatrixAt(si, dummy.matrix);
  puffMesh.instanceMatrix.needsUpdate = true; sparkMesh.instanceMatrix.needsUpdate = true;
  puffMesh.material.color.set(t > 42 ? '#9da1a8' : '#b3a994');

  // ---- first-person arms
  updateArms(t, run, phase);

  updateSnow(t, camera.position);
  return { fa, aim, run };
}

function camLocal(x, y, z) { return camera.localToWorld(V(x, y, z)); }
function updateArms(t, run, phase) {
  const breathe = Math.sin(t * 1.7) * 0.01;
  let R = camLocal(0.21, -0.36 + breathe, -0.4), L = camLocal(-0.27, -0.44 + breathe, -0.34);
  let rollR = -0.2, rollL = 0.2;
  const blendTo = (a, b, k) => a.clone().lerp(b, k);
  // climb first wall
  if (t > 3.7 && t < 6.6) {
    const k = sstep(3.7, 4.4, t) * (1 - sstep(5.6, 6.4, t));
    R = blendTo(R, V(0.62, 2.31, 0.1), k); L = blendTo(L, V(0.0, 2.31, 0.1), k);
    rollR = lerp(rollR, 0, k); rollL = lerp(rollL, 0, k);
  }
  // crouched in strip: one hand on the sand
  if (t >= 6.6 && t < 14.6) {
    const k = sstep(6.6, 7.4, t) * (1 - sstep(14.2, 14.8, t));
    R = blendTo(R, camLocal(0.2, -0.5, -0.5), k);
    L = blendTo(L, camLocal(-0.22, -0.52, -0.48), k * 0.7);
  }
  // prone: hands flat on sand
  if (t >= 14.6 && t < 19.9) {
    const k = sstep(14.6, 15.3, t) * (1 - sstep(19.0, 19.8, t));
    const c = camera.position, f = V(); camera.getWorldDirection(f); f.y = 0; f.normalize();
    const rt = V(-f.z, 0, f.x);
    const pr = V(c.x, 0.08, c.z).addScaledVector(f, 0.5).addScaledVector(rt, 0.2);
    const pl = V(c.x, 0.08, c.z).addScaledVector(f, 0.55).addScaledVector(rt, -0.22);
    R = blendTo(R, pr, k); L = blendTo(L, pl, k);
  }
  // running swing
  if (run > 0.01) {
    const s = Math.sin(phase * 0.5 * 2);
    R = blendTo(R, camLocal(0.24, -0.33 + 0.05 * Math.abs(s), -0.42 - 0.12 * s), run);
    L = blendTo(L, camLocal(-0.24, -0.33 + 0.05 * Math.abs(s), -0.42 + 0.12 * s), run);
  }
  // ladder
  if (t >= LADDER_T0 - 0.5 && t < 45.0) {
    const k = sstep(LADDER_T0 - 0.5, LADDER_T0, t) * (1 - sstep(44.4, 45.0, t));
    const c = climbC(Math.min(t, LADDER_T1));
    const handRung = (offset, side) => {
      const u = (c + offset) / 0.6; const b = Math.floor(u), f = u - b;
      const ra = rungWorld(Math.min(12, 2 * b + (side > 0 ? 0 : 1)), side), rb = rungWorld(Math.min(12, 2 * b + 2 + (side > 0 ? 0 : 1)), side);
      const m = sstep(0.7, 1, f); const p = ra.lerp(rb, m); p.z += Math.sin(m * Math.PI) * 0.12; return p;
    };
    R = blendTo(R, handRung(1.6, 1), k); L = blendTo(L, handRung(1.35, -1), k);
    rollR = lerp(rollR, 0, k); rollL = lerp(rollL, 0, k);
    // reach for brother's hand
    const rk = sstep(41.6, 42.4, t) * (1 - sstep(44.4, 45.0, t));
    if (rk > 0) { bro.armR.userData.hand.updateMatrixWorld(); const bh = V(); bro.armR.userData.hand.getWorldPosition(bh); R = R.lerp(bh.add(V(0, -0.05, 0.05)), rk); }
  }
  // on top of the wall
  if (t >= 44.6 && t < 49.6) {
    const k = sstep(44.8, 45.5, t) * (1 - sstep(49.3, 49.7, t));
    R = blendTo(R, V(1.22, 3.9, -56.18), k); L = blendTo(L, V(0.58, 3.9, -56.18), k);
  }
  // jump: arms fly up
  if (t >= 49.4) {
    const k = sstep(49.4, 49.9, t);
    R = blendTo(R, camLocal(0.32, -0.05, -0.42), k); L = blendTo(L, camLocal(-0.32, -0.02, -0.42), k);
  }
  const hide = t > 50.4 || t < 3.45;
  [armR, armL].forEach(a => { a.sleeve.visible = a.cuff.visible = a.hand.visible = !hide; });
  placeArm(armR, SH_R, R, rollR); placeArm(armL, SH_L, L, rollL);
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
  const lines = richLines(s, maxW);
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, w) => a + ctx.measureText(w.t).width, 0);
    let x = cx - total / 2;
    for (const wd of ln) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = wd.red ? 'rgba(255,40,40,0.55)' : 'rgba(255,255,255,0.45)'; ctx.shadowBlur = size * 0.45;
      ctx.fillStyle = wd.red ? RED : '#f4f4f2';
      ctx.fillText(wd.t, x, y + li * lineH);
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
      ctx.fillText(wd.t, x, y + li * lineH);
      ctx.restore();
      x += ctx.measureText(wd.t).width;
    }
  });
}
function spaced(text, x, y, size, weight, color, spacing, align = 'left', alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${weight} ${size}px ${SANS}`; ctx.letterSpacing = spacing + 'px';
  ctx.fillStyle = color; ctx.textAlign = align; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6;
  ctx.fillText(text, x, y); ctx.restore();
}
function fadeIO(t, a, b, f = 0.28) { return sstep(a, a + f, t) * (1 - sstep(b - f, b, t)); }

function drawOverlay(t, lang, info) {
  const S = STORY[lang];
  ctx.drawImage(renderer.domElement, 0, 0);
  // searchlight glare when the beam is on you
  const camG = V(camera.position.x, 0, camera.position.z);
  const glare = clamp(1 - info.aim.distanceTo(camG) / 4.5) * (t < 25 ? 1 : 0.3) * (t > 39.5 && t < 50.4 ? 0.6 : 1);
  if (glare > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(190,210,255,${0.5 * glare})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // shot flash
  for (const ts of SHOTS) { const d = t - ts; if (d > 0 && d < 0.12) { ctx.fillStyle = `rgba(255,230,200,${0.12 * (1 - d / 0.12)})`; ctx.fillRect(0, 0, W, H); } }
  // grade: vignette
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // grain
  ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(grain[Math.floor(t * 30) % 4], 0, 0, W, H); ctx.restore();

  // fades to black
  let black = 1 - sstep(0, 0.7, t);
  black = Math.max(black, sstep(50.0, 50.5, t) * (1 - sstep(51.0, 52.4, t)));
  black = Math.max(black, sstep(63.0, 64, t));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }

  // end-card dim
  const endK = sstep(56.9, 57.8, t);
  if (endK > 0) { ctx.fillStyle = `rgba(4,6,12,${0.72 * endK})`; ctx.fillRect(0, 0, W, H); }

  // title
  const ta = fadeIO(t, 0.3, 4.0, 0.4);
  if (ta > 0) {
    drawRich(S.title[0], W / 2, 362, 39, ta, 0);
    drawRich(S.title[1], W / 2, 410, 39, ta, 0);
  }
  // HUD
  const ha = fadeIO(t, 4.0, 57.2, 0.5) * (1 - black);
  if (ha > 0) {
    const dist = Math.max(0, camera.position.z - WALL2_Z - (t > 45 ? 99 : 0));
    const val = t > 50.4 ? 0 : dist;
    spaced(S.hudLabel, 66, 506, 15, 700, 'rgba(255,255,255,0.88)', 3.4, 'left', ha);
    ctx.save(); ctx.globalAlpha = ha; ctx.font = `46px ${SERIF}`; ctx.fillStyle = '#fbfbf8';
    ctx.shadowColor = 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 14;
    ctx.fillText(`${val.toFixed(1)} m`, 64, 563); ctx.restore();
    const sub = S.sub.find(([a, b]) => t >= a && t < b);
    if (sub) spaced(sub[2], 66, 594, 13, 600, 'rgba(255,255,255,0.55)', 3.2, 'left', ha * fadeIO(t, sub[0], sub[1], 0.2));
  }
  // captions
  for (const [a, b, s] of S.captions) {
    const al = fadeIO(t, a, b, 0.25);
    if (al > 0) drawRich(s, W / 2, 884, 30, al, 38);
  }
  // end card
  if (endK > 0) {
    const E = S.end, a = sstep(57.2, 58.2, t) * (1 - sstep(63.0, 64, t));
    spaced(E.kicker, W / 2, 418, 12, 600, 'rgba(255,255,255,0.55)', 4.5, 'center', a);
    ctx.save(); ctx.globalAlpha = a; ctx.font = `46px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#f6f6f2';
    ctx.shadowColor = 'rgba(255,255,255,0.3)'; ctx.shadowBlur = 16;
    ctx.fillText(E.title[0], W / 2, 478); ctx.fillText(E.title[1], W / 2, 530); ctx.restore();
    ctx.save(); ctx.globalAlpha = a * 0.82; ctx.font = `19px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#d9d9d6';
    E.body.forEach((l, i) => ctx.fillText(l, W / 2, 590 + i * 27)); ctx.restore();
    const qy = 590 + E.body.length * 27 + 42;
    drawRich(E.question, W / 2, qy, 26, sstep(58.4, 59.2, t) * (1 - sstep(63, 64, t)), 0);
    const ba = sstep(59.0, 59.8, t) * (1 - sstep(63, 64, t));
    ctx.save(); ctx.globalAlpha = ba; ctx.fillStyle = RED; ctx.font = `800 13px ${SANS}`; ctx.letterSpacing = '4.5px'; const bw = ctx.measureText(E.brand).width; ctx.letterSpacing = '0px'; ctx.beginPath(); ctx.arc(W / 2 + 8 - bw / 2 - 14, qy + 50, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    spaced(E.brand, W / 2 + 8, qy + 55, 13, 800, 'rgba(255,255,255,0.85)', 4.5, 'center', ba);
  }
}

// ---------------------------------------------------------------- API for the renderer
export async function renderFrame(t, langs = ['en'], quality = 0.92) {
  const info = update(t);
  composer.render();
  const res = {};
  for (const lang of langs) { drawOverlay(t, lang, info); res[lang] = out.toDataURL('image/jpeg', quality); }
  return res;
}
window.renderFrame = renderFrame;
window.DURATION = DURATION;
Promise.all([document.fonts.load(`30px ${SERIF}`), document.fonts.load(`700 15px ${SANS}`), document.fonts.load(`800 15px ${SANS}`)])
  .then(() => { window.sceneReady = true; });

// ---------------------------------------------------------------- stills for channel art (no overlay)
export async function renderCustom(t, w, h, pos, look, fov = 50) {
  update(t);
  [armR, armL].forEach(a => { a.sleeve.visible = a.cuff.visible = a.hand.visible = false; });
  camera.position.set(...pos); camera.up.set(0, 1, 0); camera.lookAt(V(...look));
  camera.fov = fov; camera.aspect = w / h; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sky.position.copy(camera.position); updateSnow(t, camera.position);
  renderer.setSize(w, h); composer.setSize(w, h);
  composer.render();
  const url = renderer.domElement.toDataURL('image/png');
  renderer.setSize(W, H); composer.setSize(W, H); camera.fov = 74; camera.aspect = W / H; camera.updateProjectionMatrix();
  return url;
}
window.renderCustom = renderCustom;
