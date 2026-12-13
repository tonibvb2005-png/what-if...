// Episode 03 – "POV: You're the radio operator on the Titanic".
// Low-poly first-person scene, every frame a pure function of time t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STORY, KEYING } from './story.js';

export const W = 720, H = 1280, DURATION = 64;
const T_IN = 4.4, T_OUT = 46.6;   // radio room between these times
const T_B2 = 49.5, T_B3 = 52.35, T_B4 = 54.95;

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
function basic(r, g, b, opts = {}) { const m = new THREE.MeshBasicMaterial(opts); m.color.setRGB(r, g, b); return m; }
let PARENT = null;
function box(w, h, d, m, x = 0, y = 0, z = 0, parent) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  (parent || PARENT || scene).add(mesh); return mesh;
}
function cyl(r, len, m, axis, x, y, z, seg = 10, parent, r2) {
  const g = new THREE.CylinderGeometry(r, r2 ?? r, len, seg);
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
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texMat(hex, tex, ru, rv, opts = {}) {
  const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ru, rv);
  const { rough = 0.8, metal = 0, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color: hex, map: t, roughness: rough, metalness: metal, flatShading: true, ...rest });
}
// procedural textures
const TEX = {
  grime: canvasTex(256, 256, (g) => {
    const r = rng(3); g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 256, rad = 8 + r() * 40, a = 0.04 + r() * 0.08;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(60,55,45,${a})`); gr.addColorStop(1, 'rgba(60,55,45,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  }),
  panel: canvasTex(256, 256, (g) => { // white enamelled tongue-and-groove panelling
    g.fillStyle = '#efeee8'; g.fillRect(0, 0, 256, 256); const r = rng(5);
    for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(70,60,45,0.35)'; g.fillRect(x, 0, 2, 256); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 2, 0, 1, 256); }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,80,60,${0.03 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 4 + r() * 30, 4 + r() * 60); }
  }),
  wood: canvasTex(256, 256, (g) => { // mahogany grain
    g.fillStyle = '#c9a080'; g.fillRect(0, 0, 256, 256); const r = rng(7);
    for (let i = 0; i < 90; i++) { const y = r() * 256; g.strokeStyle = `rgba(${60 + r() * 40},${30 + r() * 20},${15},${0.15 + r() * 0.25})`; g.lineWidth = 0.6 + r() * 2.2;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3 * r()); g.stroke(); }
  }),
  floor: canvasTex(256, 256, (g) => { // linoleum tiles
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#b9aa8c' : '#7a3a2c'; g.fillRect(i * 32, j * 32, 32, 32); }
    const r = rng(9); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6); }
  }),
  plank: canvasTex(256, 256, (g) => { // teak deck planks with dark caulking
    g.fillStyle = '#b59a74'; g.fillRect(0, 0, 256, 256); const r = rng(11);
    for (let y = 0; y < 256; y += 16) { g.fillStyle = `rgba(${90 + r() * 40},${70 + r() * 30},${45},0.35)`; g.fillRect(0, y, 256, 16); g.fillStyle = '#2a241c'; g.fillRect(0, y, 256, 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = '#2a241c'; g.fillRect(r() * 256, Math.floor(r() * 16) * 16, 2, 16); }
  }),
};

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.id = 'gl'; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, W / H, 0.03, 3000); scene.add(camera);
scene.fog = new THREE.FogExp2(C('#05070c'), 0.002);
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.5, 0.85); composer.addPass(bloom);
composer.addPass(new OutputPass());

const INT = new THREE.Group(), EXT = new THREE.Group(); scene.add(INT, EXT);
const hemi = new THREE.HemisphereLight(C('#203048'), C('#05060a'), 0.4); scene.add(hemi);
const starlight = new THREE.DirectionalLight(C('#9fb4e0'), 0); starlight.position.set(40, 120, 60); scene.add(starlight);

// ================================================================ EXTERIOR
// sky: moonless, very clear night (as reported), plus a dawn variant
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { dawn: { value: 0 } },
  vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform float dawn; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){
      float h=vDir.y;
      vec3 nTop=vec3(0.004,0.007,0.018), nHor=vec3(0.02,0.03,0.05);
      vec3 dTop=vec3(0.10,0.16,0.30), dHor=vec3(0.95,0.55,0.38);
      vec3 top=mix(nTop,dTop,dawn), hor=mix(nHor,dHor,dawn);
      vec3 c=mix(hor,top,smoothstep(-0.02,0.45,h));
      float sunGlow=pow(max(0.,dot(normalize(vDir),normalize(vec3(-0.6,0.05,-0.8)))),18.)*dawn; c+=vec3(1.0,0.6,0.35)*sunGlow*1.4;
      // milky way band
      float band=exp(-pow(dot(vDir,normalize(vec3(0.3,0.55,0.78))),2.)*22.);
      vec3 q=floor(vDir*520.); float s=hash(q);
      float star=step(0.9972,s)*(s-0.9972)*420.;
      float dim=step(0.985,s)*band*0.08;
      c+=(vec3(0.75,0.8,1.0)*star+vec3(0.6,0.65,0.8)*dim+vec3(0.025,0.03,0.045)*band)*(1.-dawn)*smoothstep(0.0,0.12,h);
      gl_FragColor=vec4(c,1.0);
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), skyMat); sky.renderOrder = -10; EXT.add(sky);

// sea: a mirror (flat calm that night) with a faint swell
const sea = new Reflector(new THREE.PlaneGeometry(6000, 6000), {
  textureWidth: 360, textureHeight: 640, color: new THREE.Color(0.42, 0.46, 0.52),
  shader: {
    name: 'SeaMirror',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, tint: { value: new THREE.Color(0.004, 0.007, 0.012) } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 color; uniform vec3 tint; uniform sampler2D tDiffuse; uniform float time; varying vec4 vUv; varying vec3 vW;
      void main(){
        vec2 off = 0.004 * vec2(sin(vW.x * 0.35 + time * 0.9) + 0.6 * sin(vW.z * 0.9 - time * 1.3 + vW.x * 0.2),
                                sin(vW.z * 0.42 + time * 0.8) + 0.6 * sin(vW.x * 1.1 + time * 1.5));
        vec4 base = texture2DProj(tDiffuse, vec4(vUv.xy + off * vUv.w, vUv.zw));
        gl_FragColor = vec4(base.rgb * color + tint, 1.0);
      }`,
  },
});
sea.rotation.x = -Math.PI / 2; EXT.add(sea);

// ---------------------------------------------------------------- the ship (bow towards -z)
const SHIP = new THREE.Group(); EXT.add(SHIP);
PARENT = SHIP;
const HULL_TOP = 15, BOAT_DECK = 20;
function halfBeam(z) { // plan-view half width
  if (z < -95) return 14 * Math.sqrt(clamp((z + 132) / 37)) + 0.3;
  if (z > 105) return 14 * Math.sqrt(clamp((132 - z) / 27)) + 1.5;
  return 14;
}
function hullGeo(y0, y1, inset = 0) {
  const sh = new THREE.Shape(); const N = 60;
  for (let i = 0; i <= N; i++) { const z = -132 + i * 264 / N; sh[i ? 'lineTo' : 'moveTo'](Math.max(0.2, halfBeam(z) - inset), -z); }
  for (let i = N; i >= 0; i--) { const z = -132 + i * 264 / N; sh.lineTo(-Math.max(0.2, halfBeam(z) - inset), -z); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;
}
const SHIP_LIT = []; // materials that switch off when the power dies
{
  const hull = new THREE.Mesh(hullGeo(-12, HULL_TOP), mat('#101011', { rough: 0.5 })); hull.castShadow = hull.receiveShadow = true; SHIP.add(hull);
  const anti = new THREE.Mesh(hullGeo(-12, 0.4, -0.05), mat('#5a1c14', { rough: 0.6 })); SHIP.add(anti); // red antifouling below the waterline
  const white = new THREE.Mesh(hullGeo(HULL_TOP, BOAT_DECK - 0.1, 1.2), mat('#e6e2d6', { rough: 0.6 })); white.castShadow = white.receiveShadow = true; SHIP.add(white);
  const deck = new THREE.Mesh(hullGeo(BOAT_DECK - 0.1, BOAT_DECK, 1.0), texMat('#ffffff', TEX.plank, 2, 30, { rough: 0.75 })); deck.receiveShadow = true; SHIP.add(deck);
  box(1.0, 0.5, 260, mat('#e6e2d6', { rough: 0.6 }), 0, HULL_TOP, 0).visible = false;
  // windows / portholes: rows of lit openings on hull + superstructure
  const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.9) }); SHIP_LIT.push(winMat);
  const rows = [[6.5, 1.4], [9.5, 1.4], [12.5, 1.4], [16.5, 2.2], [18.4, 2.2]];
  const cnt = rows.length * 2 * 110; const wins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 1, 1), winMat, cnt);
  const d = new THREE.Object3D(); let k = 0; const r = rng(21);
  for (const [y, s] of rows) for (const side of [-1, 1]) for (let i = 0; i < 110; i++) {
    const z = -100 + i * 2.0 + (r() - 0.5) * 0.3; const on = r() > 0.18;
    const hb = halfBeam(z) - (y > HULL_TOP ? 1.2 : 0);
    d.position.set(side * (hb + 0.03), y, z); d.scale.set(1, y > HULL_TOP ? 0.9 : 0.45, y > HULL_TOP ? s * 0.6 : 0.45);
    if (!on) d.scale.setScalar(0); d.updateMatrix(); wins.setMatrixAt(k++, d.matrix);
  }
  SHIP.add(wins);
  // deckhouses on the boat deck (white) with lit windows
  const dh = mat('#e9e6dc', { rough: 0.55 });
  for (const [z0, z1, hw] of [[-92, -62, 7], [-58, -12, 6], [-6, 40, 6], [46, 86, 6.5]]) {
    box(hw * 2, 3, z1 - z0, dh, 0, BOAT_DECK + 1.5, (z0 + z1) / 2);
    box(hw * 2 + 0.4, 0.15, z1 - z0 + 0.4, mat('#8a8070'), 0, BOAT_DECK + 3.05, (z0 + z1) / 2);
    for (let z = z0 + 1.5; z < z1 - 1; z += 2.6) for (const s of [-1, 1]) {
      const w = box(0.06, 1.0, 1.1, winMat, s * (hw + 0.02), BOAT_DECK + 1.7, z); w.castShadow = false;
    }
  }
  // bridge wing + wheelhouse
  box(28, 0.3, 4, dh, 0, BOAT_DECK + 3.1, -93);
  box(8, 2.6, 4, dh, 0, BOAT_DECK + 4.5, -93);
  for (let x = -3; x <= 3; x += 1.5) box(0.9, 0.9, 0.05, winMat, x, BOAT_DECK + 4.9, -95.05).castShadow = false;
  // four funnels (buff, black tops), raked aft
  const buff = mat('#c58a3a', { rough: 0.55 }), black = mat('#121212', { rough: 0.5 });
  SHIP.userData.funnels = [];
  for (const z of [-60, -37, -14, 9]) {
    const f = new THREE.Group(); f.position.set(0, BOAT_DECK + 3, z); f.rotation.x = -0.1; SHIP.add(f);
    const a = cyl(3.2, 22, buff, null, 0, 11, 0, 16, f); a.scale.z = 1.35;
    const b = cyl(3.25, 4.5, black, null, 0, 24.2, 0, 16, f); b.scale.z = 1.35;
    for (const yy of [4, 9, 14, 19]) { const ring = cyl(3.28, 0.25, mat('#9a6a2a'), null, 0, yy, 0, 16, f); ring.scale.z = 1.35; }
    SHIP.userData.funnels.push(f);
  }
  // masts + wireless aerial between them
  cyl(0.45, 60, mat('#a88d63'), null, 0, BOAT_DECK + 25, -118, 8); cyl(0.45, 58, mat('#a88d63'), null, 0, BOAT_DECK + 24, 112, 8);
  for (const dx of [-0.8, 0.8]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 230, 3), mat('#333')); a.rotation.x = Math.PI / 2 - 0.004; a.position.set(dx, BOAT_DECK + 52, -3); SHIP.add(a); }
  // railings along the boat deck edge
  const railM = mat('#e6e2d6', { rough: 0.5 });
  for (const s of [-1, 1]) {
    box(0.08, 0.08, 200, railM, s * 12.9, BOAT_DECK + 1.1, -10); box(0.05, 0.05, 200, railM, s * 12.9, BOAT_DECK + 0.6, -10);
    for (let z = -110; z < 90; z += 1.8) box(0.05, 1.1, 0.05, railM, s * 12.9, BOAT_DECK + 0.55, z).castShadow = false;
  }
}
// lifeboats on davits (stowed until the ending)
const BOATS = new THREE.Group(); SHIP.add(BOATS);
function lifeboat(parent, upturned = false) {
  const g = new THREE.Group(); parent.add(g);
  const hullM = mat('#ece8dc', { rough: 0.55, side: THREE.DoubleSide }), woodM = texMat('#ffffff', TEX.wood, 1, 1, { rough: 0.6 });
  const sh = new THREE.Shape(); const pts = 14;
  for (let i = 0; i <= pts; i++) { const u = i / pts, z = -4.5 + u * 9, w = 1.15 * Math.sqrt(Math.max(0.02, 1 - Math.pow(z / 4.6, 2))); sh[i ? 'lineTo' : 'moveTo'](w, z); }
  for (let i = pts; i >= 0; i--) { const u = i / pts, z = -4.5 + u * 9, w = 1.15 * Math.sqrt(Math.max(0.02, 1 - Math.pow(z / 4.6, 2))); sh.lineTo(-w, z); }
  const gh = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false }); gh.rotateX(Math.PI / 2); gh.translate(0, 1.0, 0);
  const h = new THREE.Mesh(gh, hullM); h.castShadow = h.receiveShadow = true; g.add(h);
  const inner = box(1.9, 0.08, 8, woodM, 0, 0.6, 0, g);
  for (let z = -3; z <= 3; z += 1.5) box(2.0, 0.06, 0.3, woodM, 0, 0.75, z, g);
  box(0.12, 0.15, 9.1, mat('#8a6a40'), 0, 0, 0, g); // keel
  if (upturned) { g.rotation.z = Math.PI; }
  return g;
}
for (const side of [-1, 1]) for (const z of [-82, -70, -58, 30, 42, 54, 66]) {
  const b = lifeboat(BOATS); b.position.set(side * 11.7, BOAT_DECK + 1.6, z);
  for (const dz of [-3.8, 3.8]) { const dv = cyl(0.12, 3.2, mat('#d8d4c8'), null, side * 12.4, BOAT_DECK + 1.6, z + dz, 6, BOATS); dv.rotation.z = side * 0.25; }
}
// deck lamps (lights near the camera in the deck shots)
const deckLamps = [];
for (const z of [-50, -30, -10]) {
  const pl = new THREE.PointLight(C('#ffcf8a'), 40, 30, 2); pl.position.set(9.5, BOAT_DECK + 2.7, z); SHIP.add(pl);
  box(0.25, 0.35, 0.25, basic(3, 2.2, 1.2), 6.2, BOAT_DECK + 2.7, z).castShadow = false;
  deckLamps.push({ pl, g: glow(1.8, 1.3, 0.7, 1.6, SHIP, V(6.3, BOAT_DECK + 2.7, z)) });
}
const deckSpot = new THREE.SpotLight(C('#ffd9a0'), 120, 40, 0.9, 0.6, 2); deckSpot.position.set(6.6, BOAT_DECK + 2.8, -22);
deckSpot.castShadow = true; deckSpot.shadow.mapSize.set(1024, 1024); deckSpot.shadow.bias = -0.0005; SHIP.add(deckSpot); deckSpot.target.position.set(12, BOAT_DECK, -24); SHIP.add(deckSpot.target);
// two passengers at the rail watching the iceberg go by
PARENT = null;

// ---------------------------------------------------------------- iceberg(s)
function icebergGeo(seed, sx, sy, sz) {
  const g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position; const r = rng(seed);
  const n = []; for (let i = 0; i < 12; i++) n.push([V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.12 + r() * 0.25]);
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i)); let k = 1;
    for (const [d, a] of n) k += a * Math.pow(Math.max(0, v.dot(d)), 3);
    v.multiplyScalar(k); if (v.y > 0.2) v.y *= 1.25 + 0.5 * Math.max(0, v.x);
    p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  g.computeVertexNormals(); return g;
}
const iceM = new THREE.MeshStandardMaterial({ color: '#eef3f5', roughness: 0.5, flatShading: true, emissive: new THREE.Color('#2a3a48') });
const berg = new THREE.Mesh(icebergGeo(31, 16, 17, 24), iceM); berg.castShadow = berg.receiveShadow = true; EXT.add(berg);
const dawnBergs = [];
{ const r = rng(77); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(icebergGeo(40 + i, 10 + r() * 30, 8 + r() * 26, 12 + r() * 30), iceM); EXT.add(m); dawnBergs.push(m); m.position.set(-900 + r() * 1700, -2, -600 - r() * 900); } }

// ---------------------------------------------------------------- after the sinking: overturned collapsible, debris, boats, Carpathia
const RAFT = new THREE.Group(); EXT.add(RAFT); RAFT.position.set(46, 0, -48); RAFT.rotation.y = -0.5;
{ const b = lifeboat(RAFT, true); b.position.y = 0.55; }
const debris = [];
{ const r = rng(55); for (let i = 0; i < 26; i++) {
  const kind = i % 3; const m = kind === 0 ? box(2.2 + r() * 2, 0.15, 0.3, mat('#6a5232'), 0, 0, 0, EXT) : kind === 1 ? box(0.6, 0.12, 1.4, mat('#7a5a38'), 0, 0, 0, EXT) : box(0.5, 0.3, 0.7, mat('#d8d2c0'), 0, 0, 0, EXT);
  debris.push({ m, x: 46 + (r() - 0.5) * 60, z: -48 + (r() - 0.5) * 70, ph: r() * 6, ry: r() * 3 }); } }
const farBoats = [];
for (const [x, z, flare] of [[-40, -160, 0], [120, -240, 1], [10, -330, 0], [170, -120, 0]]) {
  const g = new THREE.Group(); EXT.add(g); g.position.set(x, 0.3, z); g.rotation.y = x * 0.01;
  lifeboat(g); const lantern = glow(2.2, 1.6, 0.8, 2.2, g, V(0, 2.0, 2));
  farBoats.push({ g, lantern, flare });
}
const flareLight = new THREE.PointLight(C('#55ff7a'), 0, 400, 1.5); flareLight.position.set(120, 3, -240); EXT.add(flareLight);
const flareGlow = glow(0.6, 3.5, 1.0, 10, EXT, V(120, 3, -240));
const CARP = new THREE.Group(); EXT.add(CARP); CARP.position.set(-180, 0, -760); CARP.rotation.y = 0.9;
{
  box(14, 10, 160, mat('#101112'), 0, 3, 0, CARP); box(10, 5, 70, mat('#d9d2c2'), 0, 10, 0, CARP);
  const f = cyl(3, 16, mat('#b8462a'), null, 0, 20, 5, 12, CARP); cyl(3.05, 4, mat('#111'), null, 0, 26, 5, 12, CARP);
  for (let z = -70; z < 70; z += 4) glow(2.4, 1.8, 1.0, 5, CARP, V(7.2, 5, z));
}
// foam where the sea climbs the deck
const foam = [];
for (let i = 0; i < 26; i++) { const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }); m.color.set('#dfe8ee'); const sp = new THREE.Sprite(m); EXT.add(sp); foam.push(sp); }
// your breath in the cold air
const breath = [];
for (let i = 0; i < 6; i++) { const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, fog: false }); m.color.set('#c8ccd2'); const s = new THREE.Sprite(m); scene.add(s); breath.push(s); }

// ================================================================ RADIO ROOM (interior)
// room-local frame: floor at y 0, x -2..2 (door on the port side, x = -2), z -1.5 (desk wall) .. 1.5
const ROOM = new THREE.Group(); INT.add(ROOM); ROOM.position.set(0, 0, 0); ROOM.rotation.order = 'XZY';
PARENT = ROOM;
const RW = 2, RD = 1.5, RH = 2.5, DESK_Y = 0.76;
const panelM = (u, v) => texMat('#d9d1bf', TEX.panel, u, v, { rough: 0.45 });
const woodM = (u = 1, v = 1) => texMat('#9a6a4c', TEX.wood, u, v, { rough: 0.42 });
const brass = mat('#b48c3c', { rough: 0.32, metal: 0.9 }), ebonite = mat('#141414', { rough: 0.3 });
{
  box(2 * RW, 0.06, 2 * RD, texMat('#ffffff', TEX.floor, 4, 3, { rough: 0.35 }), 0, -0.03, 0);
  box(2 * RW, 0.08, 2 * RD, panelM(4, 3), 0, RH + 0.04, 0).castShadow = false;
  for (let z = -1.2; z <= 1.2; z += 0.8) box(2 * RW, 0.1, 0.12, mat('#e8e6de', { rough: 0.5 }), 0, RH - 0.05, z);
  box(2 * RW, RH, 0.1, panelM(4, 1), 0, RH / 2, -RD - 0.05);           // desk wall (forward)
  box(2 * RW, RH, 0.1, panelM(4, 1), 0, RH / 2, RD + 0.05);            // aft wall
  // starboard wall (x=+2) with a window
  box(0.1, RH, 1.1, panelM(1, 1), RW + 0.05, RH / 2, -0.95); box(0.1, RH, 1.5, panelM(1.5, 1), RW + 0.05, RH / 2, 0.75);
  box(0.1, 1.05, 0.9, panelM(1, 0.4), RW + 0.05, 0.525, 0.4 - 0.85); box(0.1, 0.65, 0.9, panelM(1, 0.3), RW + 0.05, RH - 0.325, -0.45 + 0.05);
  // port wall (x=-2) with the door opening z 0.5..1.3, height 2.05
  box(0.1, RH, 2.0, panelM(2, 1), -RW - 0.05, RH / 2, -0.5); box(0.1, RH, 0.2, panelM(0.2, 1), -RW - 0.05, RH / 2, 1.4);
  box(0.1, RH - 2.05, 0.8, panelM(0.8, 0.2), -RW - 0.05, 2.05 + (RH - 2.05) / 2, 0.9);
  for (const z of [0.47, 1.33]) box(0.14, 2.08, 0.06, woodM(), -RW - 0.05, 1.04, z); box(0.14, 0.06, 0.92, woodM(), -RW - 0.05, 2.07, 0.9);
  // skirting
  for (const [w, d, x, z] of [[2 * RW, 0.02, 0, -RD + 0.01], [2 * RW, 0.02, 0, RD - 0.01], [0.02, 2 * RD, RW - 0.01, 0]]) box(w, 0.12, d, woodM(), x, 0.06, z).castShadow = false;
}
// door leaf (hinged at z=1.3 on the port wall, opens inwards)
const doorPivot = new THREE.Group(); doorPivot.position.set(-RW, 0, 1.3); ROOM.add(doorPivot);
{ box(0.05, 2.02, 0.8, woodM(1, 2), 0.03, 1.01, -0.4, doorPivot); const kn = cyl(0.03, 0.06, brass, 'x', 0.1, 1.0, -0.72, 8, doorPivot); }
// corridor beyond the door (dim)
box(0.05, 2.4, 1.6, mat('#d9d5c8', { rough: 0.6 }), -RW - 1.6, 1.2, 0.9); box(1.6, 0.05, 1.6, mat('#6a3a2a'), -RW - 0.8, 0.0, 0.9); box(1.6, 0.05, 1.6, mat('#d9d5c8'), -RW - 0.8, 2.4, 0.9);
box(1.6, 2.4, 0.05, mat('#d9d5c8', { rough: 0.6 }), -RW - 0.8, 1.2, 0.1); box(1.6, 2.4, 0.05, mat('#d9d5c8', { rough: 0.6 }), -RW - 0.8, 1.2, 1.7);
const corrLight = new THREE.PointLight(C('#ffd9a0'), 1.2, 5, 2); corrLight.position.set(-RW - 0.8, 2.2, 0.9); ROOM.add(corrLight);
// outside the window: boat deck, railing, lamp, sky
{
  box(6, 0.05, 6, texMat('#ffffff', TEX.plank, 2, 2), RW + 3, -0.02, -0.4);
  const railM = mat('#e6e2d6', { rough: 0.5 });
  box(0.06, 0.06, 6, railM, RW + 3.6, 1.1, -0.4); box(0.05, 0.05, 6, railM, RW + 3.6, 0.6, -0.4);
  for (let z = -3; z < 2.6; z += 0.9) box(0.05, 1.1, 0.05, railM, RW + 3.6, 0.55, z);
  const boatOut = lifeboat(ROOM); boatOut.position.set(RW + 3.0, 1.7, -0.9); boatOut.scale.setScalar(0.9);
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#020308'); gr.addColorStop(1, '#0a0f1a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const r = rng(4); for (let i = 0; i < 500; i++) { const a = r(); g.fillStyle = `rgba(220,225,255,${a * a})`; g.fillRect(r() * 512, r() * 200, 1.2, 1.2); }
  }), fog: false }));
  skyPlane.position.set(RW + 14, 4, -0.4); skyPlane.rotation.y = -Math.PI / 2; ROOM.add(skyPlane);
}
const outLamp = new THREE.PointLight(C('#ffcf8a'), 2.0, 6, 2); outLamp.position.set(RW + 2.2, 2.3, -1.6); ROOM.add(outLamp);
box(0.2, 0.3, 0.2, basic(3, 2.2, 1.2), RW + 2.2, 2.3, -1.75).castShadow = false; glow(1.8, 1.3, 0.7, 1.0, ROOM, V(RW + 2.2, 2.3, -1.6));
// window frame + glass
{ const fm = woodM(); box(0.12, 0.06, 0.96, fm, RW, 1.05, -0.45); box(0.12, 0.06, 0.96, fm, RW, 1.85, -0.45); box(0.12, 0.86, 0.06, fm, RW, 1.45, -0.92); box(0.12, 0.86, 0.06, fm, RW, 1.45, 0.02); box(0.12, 0.04, 0.9, fm, RW, 1.45, -0.45);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#223040', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.18 }));
  glass.position.set(RW + 0.01, 1.45, -0.45); glass.rotation.y = -Math.PI / 2; ROOM.add(glass); }

// desk + apparatus
{
  box(2.8, 0.05, 0.75, woodM(2, 1), -0.2, DESK_Y, -RD + 0.38);
  box(2.8, 0.14, 0.03, woodM(2, 0.3), -0.2, DESK_Y - 0.09, -RD + 0.76);
  for (const x of [-1.55, 1.15]) box(0.06, DESK_Y, 0.06, woodM(), x, DESK_Y / 2, -RD + 0.72);
  box(0.5, DESK_Y - 0.1, 0.7, woodM(1, 1), 1.0, (DESK_Y - 0.1) / 2, -RD + 0.38); // drawer pedestal (right, under your side)
  for (const y of [0.18, 0.42]) box(0.42, 0.02, 0.01, mat('#3a2418'), 1.0, y, -RD + 0.74);
  // shelf + apparatus on the desk against the wall
  box(2.8, 0.04, 0.3, woodM(2, 0.4), -0.2, 1.55, -RD + 0.15);
  // multiple tuner: wooden case with black ebonite face, brass knobs
  box(0.62, 0.36, 0.28, woodM(), -0.7, DESK_Y + 0.2, -RD + 0.16); box(0.56, 0.3, 0.01, ebonite, -0.7, DESK_Y + 0.2, -RD + 0.305);
  for (const [x, y] of [[-0.88, 0.28], [-0.7, 0.28], [-0.52, 0.28], [-0.82, 0.12], [-0.58, 0.12]]) cyl(0.03, 0.03, brass, 'z', x, DESK_Y + y, -RD + 0.32, 10);
  // magnetic detector: two brass reels with a moving iron band
  box(0.36, 0.05, 0.2, woodM(), 0.05, DESK_Y + 0.05, -RD + 0.2);
  const reels = [];
  for (const x of [-0.07, 0.17]) { const r = cyl(0.06, 0.02, brass, 'z', x, DESK_Y + 0.15, -RD + 0.22, 12); reels.push(r); }
  box(0.25, 0.005, 0.01, mat('#444', { metal: 0.6, rough: 0.4 }), 0.05, DESK_Y + 0.21, -RD + 0.22);
  ROOM.userData.reels = reels;
  // switchboard with meters on the wall above
  box(0.7, 0.55, 0.04, mat('#2a2a28', { rough: 0.3 }), 0.55, 1.95, -RD + 0.02);
  for (const x of [0.38, 0.72]) { cyl(0.07, 0.03, brass, 'z', x, 2.05, -RD + 0.05, 14); const f = new THREE.Mesh(new THREE.CircleGeometry(0.058, 14), mat('#e8e2cc', { rough: 0.6 })); f.position.set(x, 2.05, -RD + 0.067); ROOM.add(f); }
  for (const x of [0.35, 0.5, 0.65, 0.8]) box(0.03, 0.08, 0.03, brass, x, 1.8, -RD + 0.06);
  // log books, message pads, inkwell, tea cup
  box(0.3, 0.06, 0.22, mat('#4a2018', { rough: 0.7 }), -1.3, DESK_Y + 0.055, -RD + 0.25); box(0.3, 0.05, 0.22, mat('#20304a', { rough: 0.7 }), -1.28, DESK_Y + 0.11, -RD + 0.26);
  cyl(0.035, 0.05, mat('#151515', { rough: 0.2 }), null, -0.25, DESK_Y + 0.05, -RD + 0.3, 8);
}
const cup = new THREE.Group(); ROOM.add(cup); cup.position.set(0.95, DESK_Y + 0.025, -0.95);
{ cyl(0.08, 0.01, mat('#f0ede4', { rough: 0.25 }), null, 0, 0, 0, 14, cup); cyl(0.045, 0.08, mat('#f0ede4', { rough: 0.25 }), null, 0, 0.045, 0, 14, cup, 0.035);
  const tea = cyl(0.041, 0.002, mat('#5a3010', { rough: 0.05 }), null, 0, 0.075, 0, 14, cup); cup.userData.tea = tea; }
// message pad + pencil (your side)
const PAD_POS = V(0.66, DESK_Y + 0.03, -0.98);
const padCanvas = document.createElement('canvas'); padCanvas.width = 256; padCanvas.height = 320;
const padTex = new THREE.CanvasTexture(padCanvas); padTex.colorSpace = THREE.SRGBColorSpace;
const pad = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.26), [mat('#e8e2d0'), mat('#e8e2d0'), new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.9 }), mat('#e8e2d0'), mat('#e8e2d0'), mat('#e8e2d0')]);
pad.position.copy(PAD_POS); pad.receiveShadow = true; ROOM.add(pad);
let padState = -1;
function drawPad(n) { // reveals the written reply letter by letter
  if (n === padState) return; padState = n;
  const g = padCanvas.getContext('2d'); g.fillStyle = '#efe9d6'; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#b02020'; g.font = 'bold 15px "DejaVu Sans"'; g.fillText('MARCONI INTERNATIONAL', 18, 26); g.fillRect(16, 34, 224, 2);
  g.fillStyle = 'rgba(80,90,120,0.35)'; for (let y = 64; y < 310; y += 26) g.fillRect(14, y, 228, 1);
  const lines = ['FROM CARPATHIA', 'COMING AS QUICKLY', 'AS POSSIBLE', 'EXPECT TO BE THERE', 'IN FOUR HOURS'];
  g.fillStyle = '#1c2a4a'; g.font = 'italic 19px "DejaVu Serif"'; let left = n;
  lines.forEach((l, i) => { if (left <= 0) return; g.fillText(l.slice(0, left), 18, 60 + i * 26); left -= l.length; });
  padTex.needsUpdate = true;
}
drawPad(0);
// wall clock above the desk
const CLOCK_POS = V(-0.05, 1.95, -RD + 0.02);
const clock = new THREE.Group(); clock.position.copy(CLOCK_POS); ROOM.add(clock);
{
  cyl(0.19, 0.05, woodM(), 'z', 0, 0, 0.02, 24, clock);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.165, 32), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(256, 256, (g) => {
    g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#151515'; g.font = 'bold 30px "DejaVu Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 118 - 1, 128 - Math.cos(a) * 118 - 1, 2, i % 5 ? 2 : 6); }
  }) }));
  face.position.z = 0.046; clock.add(face);
}
const hourHand = new THREE.Group(), minHand = new THREE.Group(); hourHand.position.z = 0.05; minHand.position.z = 0.054; clock.add(hourHand, minHand);
box(0.014, 0.09, 0.004, mat('#111'), 0, 0.04, 0, hourHand); box(0.009, 0.135, 0.004, mat('#111'), 0, 0.06, 0, minHand);
// silent cabinet window (spark gap behind glass)
{
  box(0.5, 0.42, 0.03, woodM(), 1.45, 1.35, -RD + 0.03);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.32), new THREE.MeshStandardMaterial({ color: '#0a0c10', roughness: 0.05, metalness: 0.3 })); g.position.set(1.45, 1.35, -RD + 0.05); ROOM.add(g);
}
const sparkGlow = glow(0.8, 1.3, 3.5, 0.55, ROOM, V(1.45, 1.35, -RD + 0.07));
const sparkLight = new THREE.PointLight(C('#8fb0ff'), 0, 5, 2); sparkLight.position.set(1.4, 1.4, -RD + 0.3); ROOM.add(sparkLight);
// coat hooks with a jacket and lifebelts (cork blocks)
box(0.9, 0.06, 0.04, woodM(), 1.4, 1.75, RD - 0.02);
function lifebelt(parent) {
  const g = new THREE.Group(); parent.add(g); const cork = mat('#efe9d8', { rough: 0.95 }), tape = mat('#c9c0a8', { rough: 0.9 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { box(0.11, 0.12, 0.07, cork, s * 0.11, -0.08 - i * 0.13, -0.15, g); box(0.11, 0.12, 0.07, cork, s * 0.11, -0.08 - i * 0.13, 0.15, g); }
  for (const s of [-1, 1]) box(0.05, 0.02, 0.34, tape, s * 0.13, 0.0, 0, g);
  box(0.36, 0.03, 0.025, tape, 0, -0.36, -0.19, g);
  return g;
}
const hookBelt = lifebelt(ROOM); hookBelt.position.set(1.65, 1.72, RD - 0.24); hookBelt.rotation.y = Math.PI / 2;
const myBelt = lifebelt(ROOM); // the one you take
const BELT_HOOK = V(1.25, 1.72, RD - 0.24);
// lights: ceiling bowl (spot, shadowed), desk lamp with green shade
const ceil = new THREE.SpotLight(C('#ffd7a0'), 14, 9, 1.2, 0.8, 2); ceil.position.set(0, RH - 0.25, -0.1); ceil.target.position.set(0, 0, -0.2);
ceil.castShadow = true; ceil.shadow.mapSize.set(1024, 1024); ceil.shadow.bias = -0.0004; ceil.shadow.camera.near = 0.1; ROOM.add(ceil, ceil.target);
const ceilFill = new THREE.PointLight(C('#ffd7a0'), 2.2, 7, 2); ceilFill.position.set(0, RH - 0.5, 0.2); ROOM.add(ceilFill);
const bulbMat = basic(3, 2.4, 1.5);
{ cyl(0.02, 0.15, mat('#222'), null, 0, RH - 0.08, -0.1, 6); const bowl = cyl(0.2, 0.12, mat('#eae3d0', { rough: 0.4, side: THREE.DoubleSide }), null, 0, RH - 0.2, -0.1, 16, ROOM, 0.08); box(0.06, 0.06, 0.06, bulbMat, 0, RH - 0.26, -0.1).castShadow = false; }
const ceilGlow = glow(1.6, 1.3, 0.8, 0.5, ROOM, V(0, RH - 0.27, -0.1));
const lampPivot = new THREE.Group(); lampPivot.position.set(-0.3, 1.53, -RD + 0.2); ROOM.add(lampPivot);
const deskLight = new THREE.SpotLight(C('#ffe0b0'), 6, 3, 0.9, 0.7, 2); deskLight.castShadow = true; deskLight.shadow.mapSize.set(512, 512); deskLight.shadow.bias = -0.0005;
deskLight.position.set(-0.3, 1.42, -RD + 0.42); deskLight.target.position.set(-0.3, DESK_Y, -0.9); ROOM.add(deskLight, deskLight.target);
{ const shade = cyl(0.13, 0.12, mat('#1d5a32', { rough: 0.25, side: THREE.DoubleSide }), null, 0, -0.08, 0.22, 16, lampPivot, 0.05); shade.rotation.x = 0.5;
  cyl(0.012, 0.25, brass, null, 0, 0.0, 0.1, 6, lampPivot).rotation.x = 1.2;
  box(0.04, 0.04, 0.04, bulbMat, 0, -0.12, 0.26, lampPivot).castShadow = false; }
const lampGlow = glow(1.5, 1.2, 0.7, 0.18, lampPivot, V(0, -0.13, 0.27));
// water (only at the very end): a horizontal sheet in the world frame
const roomWaterMat = new THREE.MeshStandardMaterial({ color: '#0f1d22', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.86, envMapIntensity: 0.8 });
const RWATER = new THREE.PlaneGeometry(8, 5, 40, 25); RWATER.rotateX(-Math.PI / 2);
const roomWaterBase = RWATER.attributes.position.array.slice();
const roomWater = new THREE.Mesh(RWATER, roomWaterMat); roomWater.position.set(-1, 0, 0.3); INT.add(roomWater);
const gush = [];
for (let i = 0; i < 10; i++) { const m = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }); m.color.set('#d6e2e6'); const s = new THREE.Sprite(m); ROOM.add(s); gush.push(s); }
// rolling pencil (falls off the desk when the ship lists)
const loosePencil = cyl(0.006, 0.16, mat('#c8a030', { rough: 0.5 }), 'x', 0, 0, 0, 6, ROOM);
PARENT = null;

// ---------------------------------------------------------------- people
function person(o) {
  const { jacket = '#1d2330', shirt = '#e9e6dc', trousers = '#1a1d24', skin = '#d6a07e', hair = '#2e241c',
    waistcoat = null, cap = null, beard = false, headphones = false, coat = false } = o;
  const jm = mat(jacket, { rough: 0.85 }), sm = mat(shirt, { rough: 0.9 }), tm = mat(trousers, { rough: 0.85 }), sk = mat(skin, { rough: 0.65 });
  const shoe = mat('#0d0d0d', { rough: 0.3 }), hm = mat(hair, { rough: 0.9 });
  const upper = waistcoat ? sm : jm; // shirt sleeves if only a waistcoat
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const hips = new THREE.Group(); hips.position.y = 0.9; root.add(hips);
  box(0.38, 0.2, 0.24, tm, 0, 0.02, 0, hips);
  const torso = new THREE.Group(); hips.add(torso);
  box(0.4, 0.62, 0.24, waistcoat ? sm : jm, 0, 0.36, 0, torso);
  if (waistcoat) { box(0.41, 0.42, 0.245, mat(waistcoat, { rough: 0.8 }), 0, 0.27, 0, torso); for (let i = 0; i < 4; i++) box(0.02, 0.02, 0.01, brass, 0, 0.15 + i * 0.08, -0.126, torso); }
  else {
    box(0.12, 0.16, 0.245, sm, 0, 0.58, -0.004, torso); box(0.05, 0.08, 0.25, mat('#111'), 0, 0.57, -0.006, torso); // shirt front + tie
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(0.025, 0.025, 0.01, mat('#d8b040', { metal: 0.8, rough: 0.35 }), s * 0.09, 0.2 + i * 0.12, -0.125, torso);
    box(0.41, 0.05, 0.25, jm, 0, 0.66, 0, torso);
  }
  if (coat) box(0.42, 0.45, 0.25, jm, 0, -0.12, 0, torso); // long coat skirt
  box(0.12, 0.08, 0.12, sk, 0, 0.71, 0, torso);
  box(0.17, 0.05, 0.15, sm, 0, 0.68, -0.005, torso); // collar
  const head = new THREE.Group(); head.position.y = 0.86; torso.add(head);
  box(0.21, 0.25, 0.23, sk, 0, 0, 0, head);
  box(0.226, 0.07, 0.245, hm, 0, 0.11, 0.005, head); box(0.226, 0.16, 0.05, hm, 0, 0.04, 0.1, head); // smooth short hair
  for (const sx of [-1, 1]) { box(0.035, 0.022, 0.01, mat('#151515'), sx * 0.05, 0.03, -0.117, head); box(0.05, 0.012, 0.01, hm, sx * 0.05, 0.062, -0.117, head); box(0.02, 0.05, 0.04, sk, sx * 0.112, 0.0, 0.0, head); }
  box(0.04, 0.06, 0.03, sk, 0, -0.01, -0.125, head); // nose
  box(0.07, 0.012, 0.01, mat('#7a4a3a'), 0, -0.07, -0.117, head); // mouth
  if (beard) { box(0.215, 0.12, 0.08, mat('#e8e4dc', { rough: 1 }), 0, -0.09, -0.09, head); box(0.08, 0.02, 0.02, mat('#e8e4dc'), 0, -0.04, -0.125, head); }
  if (cap === 'captain') {
    box(0.25, 0.06, 0.27, mat('#f2f0ea', { rough: 0.6 }), 0, 0.17, 0, head); box(0.235, 0.05, 0.25, mat('#111', { rough: 0.4 }), 0, 0.13, 0, head);
    box(0.2, 0.012, 0.09, mat('#0a0a0a', { rough: 0.2 }), 0, 0.11, -0.15, head); box(0.06, 0.03, 0.01, mat('#d8b040', { metal: 0.8, rough: 0.35 }), 0, 0.14, -0.128, head);
  }
  if (headphones) {
    box(0.24, 0.025, 0.04, mat('#202020', { rough: 0.4 }), 0, 0.16, 0, head);
    for (const s of [-1, 1]) { box(0.02, 0.1, 0.03, mat('#202020'), s * 0.12, 0.08, 0, head); cyl(0.045, 0.03, mat('#151515', { rough: 0.3 }), 'x', s * 0.125, 0.0, 0, 12, head); }
  }
  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * 0.25, 0.6, 0); torso.add(a);
    box(0.11, 0.34, 0.12, upper, 0, -0.17, 0, a);
    const fa = new THREE.Group(); fa.position.y = -0.33; a.add(fa);
    box(0.1, 0.25, 0.11, upper, 0, -0.12, 0, fa);
    box(0.105, 0.04, 0.115, sm, 0, -0.26, 0, fa); // cuff
    const hand = box(0.085, 0.11, 0.05, sk, 0, -0.34, 0, fa);
    a.userData.fa = fa; a.userData.hand = hand; return a;
  });
  const legs = [-1, 1].map(s => {
    const l = new THREE.Group(); l.position.set(s * 0.1, 0, 0); hips.add(l);
    box(0.15, 0.46, 0.17, tm, 0, -0.22, 0, l);
    const shin = new THREE.Group(); shin.position.y = -0.44; l.add(shin);
    box(0.14, 0.42, 0.15, tm, 0, -0.2, 0, shin);
    box(0.12, 0.07, 0.27, shoe, 0, -0.42, -0.05, shin);
    l.userData.shin = shin; return l;
  });
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { root, hips, torso, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] };
}
function pose(p, o) {
  const ph = o.phase || 0, run = o.run || 0;
  p.root.rotation.set(o.tilt || 0, o.rotY || 0, 0);
  p.hips.position.y = (o.hipY ?? 0.9) + run * 0.04 * Math.abs(Math.sin(ph));
  p.torso.rotation.set(o.lean ?? -0.1 * run, o.twist || 0, o.side || 0);
  p.head.rotation.set(o.headX || 0, o.headY || 0, o.headZ || 0);
  const s = Math.sin(ph) * run, c = Math.cos(ph) * run;
  p.legL.rotation.set((o.legs ?? 0) + 0.55 * s, 0, o.splay || 0); p.legR.rotation.set((o.legs ?? 0) - 0.55 * s, 0, -(o.splay || 0));
  const kn = o.knee ?? 0;
  p.legL.userData.shin.rotation.x = -(kn + 0.05 + 0.8 * Math.max(0, c));
  p.legR.userData.shin.rotation.x = -(kn + 0.05 + 0.8 * Math.max(0, -c));
  p.armL.rotation.set((o.armL ?? 0) - 0.4 * s, o.armLy || 0, o.armLz ?? 0.08);
  p.armR.rotation.set((o.armR ?? 0) + 0.4 * s, o.armRy || 0, o.armRz ?? -0.08);
  p.armL.userData.fa.rotation.x = o.elbowL ?? 0.15 + 0.4 * run;
  p.armR.userData.fa.rotation.x = o.elbowR ?? 0.15 + 0.4 * run;
}
// the senior operator (seated at the key), the Captain (in the doorway)
const senior = person({ shirt: '#ece9df', waistcoat: '#1e2430', trousers: '#1b1f28', hair: '#2a2018', headphones: true }); ROOM.add(senior.root);
const captain = person({ jacket: '#151b2a', trousers: '#151b2a', skin: '#d8a888', hair: '#e6e2da', beard: true, cap: 'captain', coat: true }); ROOM.add(captain.root);
// passengers at the rail (exterior, opening shot) and men on the upturned boat
const pax = [person({ jacket: '#2a2a2e', coat: true, hair: '#3a2a20' }), person({ jacket: '#4a3a32', coat: true, skin: '#e0b090', hair: '#6a4a2a' })];
pax.forEach(p => SHIP.add(p.root));
const raftMen = [person({ jacket: '#1d2330', coat: true, hair: '#2a2a2a' }), person({ jacket: '#2b2a28', coat: true, hair: '#4a3a2a' }), person({ jacket: '#1b1e26', coat: true, hair: '#20201c' })];
raftMen.forEach(p => RAFT.add(p.root));

// senior's seated keying pose; the key sits exactly under his right hand
const SEN_POS = V(-0.45, 0, -0.42);
function seniorPose(t, extra = {}) {
  senior.root.position.copy(SEN_POS);
  pose(senior, Object.assign({ rotY: 0.05, hipY: 0.5, legs: 1.45, knee: 1.45, lean: -0.12, armR: 0.6, armRz: -0.05, elbowR: 1.3, armL: 0.5, armLz: 0.2, elbowL: 0.9, armLy: 0.3, headX: 0.12 }, extra));
}
const keyGroup = new THREE.Group(); ROOM.add(keyGroup);
const keyLever = new THREE.Group(); keyGroup.add(keyLever);
{
  box(0.09, 0.02, 0.16, woodM(), 0, 0.01, 0, keyGroup); box(0.02, 0.04, 0.02, brass, 0, 0.03, 0.03, keyGroup);
  box(0.014, 0.012, 0.15, brass, 0, 0, 0, keyLever); cyl(0.022, 0.012, ebonite, null, 0, 0.012, -0.065, 12, keyLever);
  keyLever.position.set(0, 0.05, 0.02);
}
seniorPose(0); senior.root.updateMatrixWorld(true);
{ const hp = V(); senior.armR.userData.hand.getWorldPosition(hp); const loc = ROOM.worldToLocal(hp.clone());
  keyGroup.position.set(loc.x, DESK_Y + 0.025, loc.z - 0.02); }

// ---------------------------------------------------------------- first-person arms (shirt sleeves, bare hands)
const SLEEVE = mat('#e8e5dc', { rough: 0.95 }), CUFF = mat('#f2f0ea', { rough: 0.9 }), SKIN = mat('#d39c7a', { rough: 0.65 });
const SLEEVE_WET = mat('#22262c', { rough: 0.5 });
function fpArm() {
  const sg = new THREE.BoxGeometry(0.095, 0.095, 1); sg.translate(0, 0, 0.5);
  const sleeve = new THREE.Mesh(sg, SLEEVE);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), CUFF);
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.035, 0.1), SKIN); palm.position.z = 0.06; hand.add(palm);
  const fing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.07), SKIN); fing.position.set(0, -0.01, 0.135); fing.rotation.x = 0.4; hand.add(fing);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.06), SKIN); thumb.position.set(-0.045, 0.0, 0.08); thumb.rotation.y = 0.5; hand.add(thumb);
  [sleeve, cuff, palm, fing, thumb].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
  scene.add(sleeve, cuff, hand); return { sleeve, cuff, hand, thumb };
}
const armR = fpArm(), armL = fpArm(); armL.thumb.position.x = 0.045; armL.thumb.rotation.y = -0.5;
const myPencil = cyl(0.005, 0.15, mat('#c8a030', { rough: 0.5 }), 'z', 0, 0, 0, 6, armR.hand); myPencil.position.set(0.0, -0.025, 0.12); myPencil.rotation.x = 0.5;
function placeArm(a, shoulderLocal, handWorld) {
  const sh = camera.localToWorld(shoulderLocal.clone());
  const d = handWorld.clone().sub(sh); const len = Math.max(0.05, d.length() - 0.03);
  a.sleeve.position.copy(sh); a.sleeve.lookAt(handWorld); a.sleeve.scale.set(1, 1, len);
  const wrist = sh.clone().add(d.clone().setLength(len));
  a.cuff.position.copy(wrist).addScaledVector(d.clone().normalize(), -0.03); a.cuff.quaternion.copy(a.sleeve.quaternion);
  a.hand.position.copy(wrist); a.hand.quaternion.copy(a.sleeve.quaternion);
}
const SH_R = V(0.22, -0.42, 0.05), SH_L = V(-0.22, -0.42, 0.05);
// the mirror must not see the first-person body
{
  const own = () => [armR.sleeve, armR.cuff, armR.hand, armL.sleeve, armL.cuff, armL.hand, ...breath];
  const orig = sea.onBeforeRender;
  sea.onBeforeRender = function (...args) { const o = own(), v = o.map(x => x.visible); o.forEach(x => (x.visible = false)); orig.apply(this, args); o.forEach((x, i) => (x.visible = v[i])); };
}

// ---------------------------------------------------------------- time, clock, morse
const CLOCK_KEYS = [[0, 39.3], [4.4, 40], [10.2, 52], [10.4, 75], [21.6, 85], [27.2, 95], [29.8, 99], [30.0, 160], [35.4, 166], [35.6, 190], [46.6, 197], [49.5, 198], [52.35, 200], [54.9, 203], [55.0, 310], [64, 312]];
export function shipMinutes(t) { // minutes after 23:00 on 14 April 1912
  for (let i = 1; i < CLOCK_KEYS.length; i++) if (t <= CLOCK_KEYS[i][0]) { const [a, ma] = CLOCK_KEYS[i - 1], [b, mb] = CLOCK_KEYS[i]; return lerp(ma, mb, (t - a) / (b - a)); }
  return CLOCK_KEYS[CLOCK_KEYS.length - 1][1];
}
function timeString(t) {
  const m = Math.floor(shipMinutes(t)); const h24 = (23 + Math.floor(m / 60)) % 24, mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12; return `${h12}:${String(mm).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
}
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const KEY_EVENTS = KEYING.map(([t0, t1, text, u]) => {
  const ev = []; let tt = t0;
  for (const word of text.split(' ')) { for (const ch of word) { for (const sym of MORSE[ch]) { const d = (sym === '.' ? 1 : 3) * u; ev.push([tt, tt + d]); tt += d + u; } tt += 2 * u; } tt += 4 * u; }
  return ev.filter(([a]) => a < t1);
}).flat();
export function keyDown(t) { for (const [a, b] of KEY_EVENTS) if (t >= a && t < b) return 1; return 0; }

// ---------------------------------------------------------------- camera paths
// [t, pos, look, mode]; INT keys are in room-local coordinates, EXT_A / B1 in ship-local, the rest world
const CK_A = [[0, [9.4, 21.65, -14], [17, 21.5, -80]], [T_IN, [9.4, 21.65, -17.5], [21, 21.2, -80], 'lin']];
const CK_INT = [
  [T_IN, [0.7, 1.24, 0.3], [-0.1, 0.95, -1.3]],
  [7.4, [0.68, 1.22, 0.18], [-0.12, 0.95, -1.3], 'lin'],
  [7.9, [0.3, 1.28, -0.88], [-0.45, 1.3, -0.5]],
  [10.2, [0.28, 1.27, -0.86], [-0.45, 1.3, -0.5], 'lin'],
  [10.75, [0.4, 1.21, -0.05], [-2.1, 1.55, 0.9]],
  [13.0, [0.3, 1.21, -0.02], [-2.1, 1.58, 0.9], 'lin'],
  [15.8, [0.12, 1.22, 0.05], [-2.1, 1.6, 0.9], 'lin'],
  [16.25, [0.3, 1.16, -0.48], [-0.33, 0.8, -1.05]],
  [18.6, [0.27, 1.13, -0.55], [-0.33, 0.8, -1.05], 'lin'],
  [19.0, [0.32, 1.3, -0.9], [-0.45, 1.3, -0.5]],
  [21.4, [0.3, 1.29, -0.88], [-0.45, 1.3, -0.5], 'lin'],
  [21.85, [0.62, 1.22, -0.42], [0.66, 0.78, -0.98]],
  [24.2, [0.6, 1.2, -0.48], [0.66, 0.78, -0.98], 'lin'],
  [24.7, [0.35, 1.22, -0.25], [-0.05, 1.9, -1.5]],
  [27.2, [0.25, 1.3, -0.45], [-0.05, 1.92, -1.5], 'lin'],
  [29.8, [0.12, 1.45, -0.85], [-0.05, 1.94, -1.5], 'lin'],
  [30.2, [0.75, 1.22, -0.3], [0.65, 0.78, -0.95]],
  [32.6, [0.72, 1.2, -0.32], [0.2, 0.78, -0.95], 'lin'],
  [33.0, [0.65, 1.25, 0.35], [-0.4, 1.15, -1.2]],
  [35.4, [0.6, 1.24, 0.2], [-0.4, 1.12, -1.2], 'lin'],
  [35.85, [0.3, 1.22, 0.0], [-2.1, 1.58, 0.9]],
  [38.2, [0.2, 1.22, 0.02], [-2.1, 1.6, 0.9], 'lin'],
  [38.6, [0.22, 1.3, -0.95], [-0.45, 1.3, -0.5]],
  [41.0, [0.2, 1.29, -0.92], [-0.45, 1.3, -0.5], 'lin'],
  [41.5, [0.45, 1.66, 0.65], [-0.45, 1.1, -0.45]],
  [43.8, [0.4, 1.64, 0.55], [-0.45, 1.1, -0.45], 'lin'],
  [44.3, [0.1, 1.6, 0.25], [-1.9, 0.3, 0.9]],
  [T_OUT, [0.05, 1.62, 0.3], [-1.9, 0.25, 0.9], 'lin'],
];
const CK_B1 = [[T_OUT, [9.6, 21.62, -36], [9.0, 20.6, -72]], [T_B2, [9.7, 21.65, -31], [9.0, 20.2, -60], 'lin']];
const CK_B2 = [[T_B2, [43.6, 1.25, -46.6], [5, 14, -20]], [T_B3, [43.4, 1.22, -46.8], [2, 8, -30], 'lin']];
const CK_B3 = [[T_B3, [43.4, 1.2, -46.8], [-30, 2, -200]], [T_B4, [43.3, 1.2, -46.9], [20, 3, -260], 'lin']];
const CK_B4 = [[T_B4, [43.4, 1.22, -46.8], [-180, 8, -900]], [64, [43.2, 1.22, -47.0], [-230, 12, -1100], 'lin']];
function interpKeys(keys, t) {
  if (t <= keys[0][0]) return [V(...keys[0][1]), V(...keys[0][2])];
  for (let i = 1; i < keys.length; i++) {
    const [t1, p1, l1, mode] = keys[i];
    if (t <= t1) { const [t0, p0, l0] = keys[i - 1]; const k0 = (t - t0) / (t1 - t0), k = mode === 'lin' ? k0 : ease(k0); return [V(...p0).lerp(V(...p1), k), V(...l0).lerp(V(...l1), k)]; }
  }
  const l = keys[keys.length - 1]; return [V(...l[1]), V(...l[2])];
}

// ---------------------------------------------------------------- ship attitude over time
function shipAttitude(t) {
  if (t < T_OUT) return { pitch: 0, y: 0, z: 0 };
  if (t < T_B2) { // B1: bow down, water climbing the boat deck towards you
    const k = (t - T_OUT) / (T_B2 - T_OUT); const th = -0.12; const zw = lerp(-78, -40, ease(k));
    return { pitch: th, y: -(BOAT_DECK * Math.cos(th) - zw * Math.sin(th)), zw };
  }
  const k = clamp((t - T_B2) / (T_B3 - T_B2)); const th = lerp(-0.2, -0.36, ease(k));
  const zw = lerp(-30, 10, k);
  return { pitch: th, y: -(BOAT_DECK * Math.cos(th) - zw * Math.sin(th)) - 2, zw };
}
export function roomTilt(t) { const k = sstep(30.0, 33.0, t) + 0.6 * sstep(35.6, 46, t); return { x: -0.07 * k, z: 0.06 * k }; }
export function power(t) { // 1 = full electric light
  if (t < 32.8) return 1;
  const base = lerp(1, 0.42, sstep(32.8, 35.0, t)) - 0.12 * sstep(40, 46, t);
  const flick = (Math.sin(t * 37) * Math.sin(t * 5.3) > 0.55) ? 0.45 : 1;
  return base * (t < 35.4 ? flick : 1);
}
const roomWaterLevel = t => lerp(-0.3, 0.32, sstep(44.2, 46.6, t));

// ---------------------------------------------------------------- update
export function update(t) {
  const interior = t >= T_IN && t < T_OUT;
  INT.visible = interior; EXT.visible = !interior;
  scene.environment = interior ? roomEnv : null; scene.environmentIntensity = 0.18;

  // ---- ship + exterior state
  const att = shipAttitude(t);
  SHIP.rotation.set(att.pitch, 0, 0); SHIP.position.set(0, att.y, 0);
  SHIP.visible = t < T_B3;
  BOATS.visible = t < T_OUT;
  pax.forEach(p => (p.root.visible = t < T_IN));
  RAFT.visible = t >= T_B2; debris.forEach(d => (d.m.visible = t >= T_B2));
  farBoats.forEach(b => (b.g.visible = t >= T_B3));
  CARP.visible = dawnBergs[0].visible = t >= T_B4; dawnBergs.forEach(b => (b.visible = t >= T_B4));
  berg.visible = t < T_IN;

  // ---- camera
  let pos, look, up = V(0, 1, 0);
  if (t < T_IN) { [pos, look] = interpKeys(CK_A, t); SHIP.updateMatrixWorld(true); pos = SHIP.localToWorld(pos); look = SHIP.localToWorld(look); }
  else if (interior) {
    const tl = roomTilt(t); ROOM.rotation.set(tl.x, 0, tl.z); ROOM.updateMatrixWorld(true);
    [pos, look] = interpKeys(CK_INT, t);
    // shudder at 11:40
    const sh = sstep(4.8, 5.0, t) * (1 - sstep(5.0, 6.4, t));
    pos.add(V(Math.sin(t * 61) * 0.006 * sh, Math.sin(t * 47) * 0.008 * sh, 0));
    pos = ROOM.localToWorld(pos); look = ROOM.localToWorld(look);
    up = V(0, 1, 0).applyQuaternion(ROOM.quaternion).lerp(V(0, 1, 0), 0.55).normalize();
  } else if (t < T_B2) { [pos, look] = interpKeys(CK_B1, t); SHIP.updateMatrixWorld(true); pos = SHIP.localToWorld(pos); look = SHIP.localToWorld(look); up = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), att.pitch * 0.5); }
  else {
    [, look] = interpKeys(t < T_B3 ? CK_B2 : t < T_B4 ? CK_B3 : CK_B4, t);
    raftBob(t); RAFT.updateMatrixWorld(true);
    pos = RAFT.localToWorld(V(0.05, 1.42, 3.1)); look.y += 0.4 * Math.sin(t * 0.8); up = V(0.025 * Math.sin(t * 0.9), 1, 0).normalize();
  }
  const hh = V(Math.sin(t * 0.9) * 0.012 + Math.sin(t * 2.3) * 0.005, Math.sin(t * 1.3) * 0.01 + Math.sin(t * 0.55) * 0.008, 0);
  camera.position.copy(pos); camera.up.copy(up); camera.lookAt(look.clone().add(hh.multiplyScalar(interior ? 1 : 6))); camera.updateMatrixWorld();
  sky.position.copy(camera.position);

  // ---- lighting / atmosphere per segment
  const lit = t < 51.2 ? 1 : (t < 51.6 ? ((Math.sin(t * 40) > 0) ? 0.6 : 0.1) : 0);
  const shipPower = t < T_OUT ? 1 : lit;
  for (const m of [SHIP_LITm()]) m.color.setRGB(2.2 * shipPower, 1.6 * shipPower, 0.9 * shipPower);
  deckLamps.forEach(d => { d.pl.intensity = 40 * shipPower; d.g.visible = shipPower > 0.05; });
  deckSpot.intensity = 120 * shipPower;
  if (interior) {
    const pw = power(t);
    scene.fog.color.set('#0a0805'); scene.fog.density = 0.02;
    hemi.color.set('#6a5a48'); hemi.groundColor.set('#1a120c'); hemi.intensity = 0.22 * pw + 0.04;
    const warm = C('#ffd7a0').lerp(C('#ff8a3a'), 1 - pw);
    ceil.color.copy(warm); ceil.intensity = 3.2 * pw * pw; ceilFill.color.copy(warm); ceilFill.intensity = 0.7 * pw * pw;
    deskLight.color.copy(warm); deskLight.intensity = 1.1 * pw * pw;
    bulbMat.color.setRGB(3 * pw, 2.4 * pw * pw, 1.5 * pw * pw * pw);
    ceilGlow.material.color.setRGB(1.6 * pw, 1.3 * pw * pw, 0.8 * pw * pw); lampGlow.material.color.setRGB(1.5 * pw, 1.2 * pw * pw, 0.7 * pw * pw);
    corrLight.intensity = 1.2 * pw; outLamp.intensity = 2.0 * pw;
    bloom.strength = 0.55; bloom.threshold = 0.85; starlight.intensity = 0;
  } else {
    const dawn = t >= T_B4 ? 0.35 + 0.5 * sstep(T_B4, 62, t) : 0;
    skyMat.uniforms.dawn.value = dawn;
    scene.fog.color.copy(C('#05070c').lerp(C('#6a5a60'), dawn)); scene.fog.density = 0.0009 + dawn * 0.0004;
    hemi.color.copy(C('#1c2a44').lerp(C('#a0a8c0'), dawn)); hemi.groundColor.copy(C('#04050a').lerp(C('#3a3030'), dawn)); hemi.intensity = 0.9 + dawn * 1.6; starlight.intensity = 0.6 + dawn * 1.2;
    sea.material.uniforms.tint.value.copy(C('#010204').lerp(C('#3a4a5a'), dawn * 0.5)); sea.material.uniforms.time.value = t;
    bloom.strength = 0.7; bloom.threshold = 0.8;
    iceM.emissive.copy(C('#2a3a48').lerp(C('#1a1210'), dawn));
  }

  // ---- exterior animation
  if (!interior) {
    // iceberg sliding past to starboard (the ship moves forward)
    const k = t / T_IN; berg.position.set(27, -4, lerp(-110, -52, k)); berg.rotation.y = 0.6;
    pax[0].root.position.set(12.25, BOAT_DECK, -34); pose(pax[0], { rotY: -Math.PI / 2 + 0.3, armL: 0.35, armR: 0.35, elbowL: 0.6, elbowR: 0.6, armLz: 0.2, armRz: -0.2, headY: 0.3 });
    pax[1].root.position.set(12.25, BOAT_DECK, -35.0); pose(pax[1], { rotY: -Math.PI / 2 + 0.2, armL: 0.4, elbowL: 0.7, armR: 0.1, headY: 0.4, headX: 0.1 });
    // men on the upturned boat (kneeling / crouching on the keel), bobbing with it
    raftBob(t);
    const rp = [[0.1, -2.9, 0.3], [-0.15, -1.2, -0.5], [0.12, 0.6, 0.9]];
    raftMen.forEach((p, i) => { const [x, z, ry] = rp[i]; p.root.position.set(x, 0.6, z);
      pose(p, { rotY: ry, hipY: 0.5, legs: 0.15, knee: 1.55, lean: 0.25, armL: 0.75, armR: 0.7, elbowL: 0.9, elbowR: 0.8, armLz: 0.25, armRz: -0.25, headX: 0.15 + 0.05 * Math.sin(t + i), headY: 0.2 * Math.sin(t * 0.3 + i) }); });
    debris.forEach(d => { d.m.position.set(d.x + 0.3 * Math.sin(t * 0.2 + d.ph), 0.05 + 0.04 * Math.sin(t * 1.1 + d.ph), d.z); d.m.rotation.set(0.05 * Math.sin(t + d.ph), d.ry, 0.04 * Math.sin(t * 0.8 + d.ph)); });
    farBoats.forEach((b, i) => { b.g.position.y = 0.3 + 0.08 * Math.sin(t * 0.8 + i); b.lantern.material.opacity = 0.8 + 0.2 * Math.sin(t * 9 + i); });
    const fl = t >= T_B3 && t < T_B4 ? 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7) : 0;
    flareLight.intensity = 9000 * fl; flareGlow.visible = fl > 0; flareGlow.scale.setScalar(8 + 3 * fl);
    const b1 = t >= T_OUT && t < T_B2;
    foam.forEach((f, i) => { f.visible = b1; if (!b1) return; const x = -12 + (i % 13) * 2 + Math.sin(t * 2 + i) * 0.4, zz = att.zw + (i < 13 ? 0 : 1.6) + Math.sin(t * 3 + i * 1.7) * 0.5;
      const w = SHIP.localToWorld(V(x, BOAT_DECK, zz)); f.position.set(w.x, 0.15 + 0.1 * Math.sin(t * 4 + i), w.z); f.scale.set(2.6, 0.7, 1); f.material.opacity = 0.55 + 0.2 * Math.sin(t * 5 + i); });
    // funnel one tears loose as the bow goes under
    const ft = sstep(T_B2 + 0.6, T_B2 + 2.0, t); SHIP.userData.funnels[0].rotation.x = -0.1 - 1.2 * ft;
    // breath in the cold
    breath.forEach((s, i) => {
      const per = 3.2, age = ((t - T_OUT + i * per / breath.length * 0) % per) / per; const on = t >= T_OUT && i === 0;
      const a2 = ((t + i * 0.53) % per) / per;
      s.visible = t >= T_OUT && i < 3; if (!s.visible) return;
      const base = camLocal(0.0, -0.12, -0.45 - a2 * 0.5); s.position.copy(base).add(V(0, a2 * 0.15, 0));
      s.scale.setScalar(0.15 + a2 * 0.5); s.material.opacity = (t >= T_B2 ? 0.22 : 0.12) * Math.sin(Math.PI * Math.min(1, a2 * 1.6)) * (a2 < 0.6 ? 1 : 0);
    });
  } else breath.forEach(s => (s.visible = false));

  // ---- interior animation
  if (interior) {
    const tl = roomTilt(t);
    // seated senior: keying with his right hand
    const kd = keyDown(t);
    const laugh = sstep(7.8, 8.2, t) * (1 - sstep(9.4, 9.9, t));
    const lifeOn = sstep(41.4, 42.8, t);
    seniorPose(t, { elbowR: 1.3 - 0.07 * kd, headX: 0.12 - 0.18 * laugh + 0.05 * Math.sin(t * 7) * laugh, headY: 0.35 * laugh, headZ: 0.05 * laugh, lean: -0.12 - 0.06 * sstep(38, 39, t) });
    keyLever.rotation.x = -0.06 * kd;
    // spark gap: blue flashes while the key is down
    const sp = kd * (0.7 + 0.3 * Math.sin(t * 300));
    sparkLight.intensity = 2.2 * sp; sparkGlow.visible = sp > 0; sparkGlow.material.color.setRGB(0.8 * sp, 1.3 * sp, 3.5 * sp);
    ROOM.userData.reels.forEach(r => (r.rotation.y = t * 1.6));
    const mins = shipMinutes(t); minHand.rotation.z = -(mins % 60) / 60 * Math.PI * 2; hourHand.rotation.z = -((11 + mins / 60) % 12) / 12 * Math.PI * 2;
    // the door: opens for the Captain, open after that
    const door = sstep(10.3, 11.0, t) * (1 - sstep(16.0, 16.6, t)) + sstep(35.5, 36.1, t);
    doorPivot.rotation.y = -1.35 * Math.min(1, door);
    const capOn = (t > 10.5 && t < 16.2) || (t > 35.8 && t < 41.5);
    captain.root.visible = capOn;
    captain.root.position.set(-RW - 0.12, 0, 0.9);
    const talk = (t > 13.3 && t < 15.6) || (t > 35.9 && t < 38.0) ? 1 : 0;
    pose(captain, { rotY: -Math.PI / 2, armR: 0.25 + 0.25 * talk * (0.5 + 0.5 * Math.sin(t * 3)), elbowR: 0.5 + 0.3 * talk, armL: 0.05, headX: -0.05 + 0.04 * talk * Math.sin(t * 6), headY: 0.1 });
    // tea cup ripples during the shudder, cup slides when the ship lists
    const sh = sstep(4.8, 5.0, t) * (1 - sstep(5.0, 6.4, t));
    cup.userData.tea.position.y = 0.075 + 0.003 * Math.sin(t * 90) * sh; cup.rotation.z = 0.02 * Math.sin(t * 70) * sh;
    cup.position.x = 0.95 - 0.12 * sstep(30.5, 33, t);
    // ceiling lamp hangs plumb (counter the room tilt) and swings
    // pencil: rolls to port along the desk and drops off at the edge
    const pr = Math.pow(clamp((t - 30.4) / 2.6), 1.6);
    loosePencil.position.set(lerp(1.05, -0.2, pr), DESK_Y + 0.031, -0.86); loosePencil.rotation.set(-pr * 30, 0, 0); loosePencil.rotation.order = 'ZYX'; loosePencil.visible = true;
    // the reply being written
    const wr = clamp((t - 21.9) / 2.0); drawPad(Math.floor(wr * 74) + (t > 24.2 ? 74 : 0));
    // water at the end
    roomWater.visible = t > 44.0; roomWater.position.y = roomWaterLevel(t);
    if (roomWater.visible) {
      const arr = RWATER.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) { const x = roomWaterBase[i] - 1, z = roomWaterBase[i + 2] + 0.3; const d = Math.hypot(x + 2, z - 0.9);
        arr[i + 1] = 0.012 * Math.sin(3 * x + 4 * t) + 0.01 * Math.sin(4 * z - 3 * t) + 0.04 * Math.exp(-d * 1.5) * Math.sin(9 * d - 10 * t); }
      RWATER.attributes.position.needsUpdate = true; RWATER.computeVertexNormals();
    }
    gush.forEach((s, i) => { const on = t > 44.0; s.visible = on; if (!on) return; const a = ((t * 1.4 + i / gush.length) % 1);
      s.position.set(-RW + 0.1 + a * 1.2, 0.05 + 0.35 * (1 - a) * Math.sin(a * Math.PI), 0.9 + (i % 3 - 1) * 0.25 + a * 0.2); s.scale.setScalar(0.15 + a * 0.4); s.material.opacity = 0.35 * (1 - a); });
    // lifebelt: from the hook into your hands, onto his shoulders
    const take = sstep(41.2, 41.9, t), onHim = sstep(42.0, 42.9, t);
    myBelt.visible = t > 41.2; hookBelt.visible = t < 41.2;
    if (t <= 41.2) myBelt.position.set(9, 9, 9);
    else {
      senior.torso.updateMatrixWorld(true);
      const shoulders = ROOM.worldToLocal(senior.torso.localToWorld(V(0, 0.72, 0)));
      const carried = ROOM.worldToLocal(camLocal(0, -0.25, -0.45));
      const p = BELT_HOOK.clone().lerp(carried, take).lerp(shoulders, onHim);
      myBelt.position.copy(p); myBelt.rotation.set(0, lerp(Math.PI / 2, 0.05, take), 0);
    }
  }

  updateArms(t, interior);
}

function SHIP_LITm() { return SHIP_LIT[0]; }
function raftBob(t) { RAFT.position.y = 0.05 * Math.sin(t * 0.9); RAFT.rotation.set(0.015 * Math.sin(t * 0.7), -0.5, 0.025 * Math.sin(t * 0.9 + 0.5)); }
function camLocal(x, y, z) { return camera.localToWorld(V(x, y, z)); }
function updateArms(t, interior) {
  const showInt = interior && ((t > T_IN && t < 7.5) || (t > 21.7 && t < 24.3) || (t > 41.2 && t < 44.0)), showRaft = t >= T_B2;
  const show = showInt || showRaft;
  [armR, armL].forEach(a => { a.sleeve.visible = a.cuff.visible = a.hand.visible = show; a.sleeve.material = showRaft ? SLEEVE_WET : SLEEVE; });
  myPencil.visible = interior && t < 30;
  if (!show) return;
  const breathe = Math.sin(t * 1.7) * 0.006;
  let R, L;
  if (showRaft) { // gripping the keel of the upturned boat
    RAFT.updateMatrixWorld(true);
    R = RAFT.localToWorld(V(0.13, 0.66, 2.55 + 0.02 * Math.sin(t * 2))); L = RAFT.localToWorld(V(-0.13, 0.66, 2.5));
    placeArm(armR, V(0.24, -0.45, 0.05), R); placeArm(armL, V(-0.24, -0.45, 0.05), L);
    return;
  }
  const loc = (v) => ROOM.localToWorld(v.clone());
  // default: right hand writing on the pad, left hand resting on the desk edge
  const wx = 0.03 * Math.sin(t * 9) * Math.sin(t * 2.1), wz = 0.015 * Math.sin(t * 5.3);
  const writing = (t > 4.8 && t < 7.5) || (t > 21.9 && t < 24.0);
  R = loc(V(PAD_POS.x + 0.02 + (writing ? wx : 0), DESK_Y + 0.07, PAD_POS.z + 0.05 + (writing ? wz : 0)));
  L = loc(V(0.1, DESK_Y + 0.05 + breathe, -0.78));
  // lifebelt: both hands carry it and pull the straps over his shoulders
  if (t > 41.2 && t < 44.2) {
    myBelt.updateMatrixWorld(true);
    const k = sstep(41.2, 41.5, t) * (1 - sstep(43.6, 44.2, t));
    R = R.lerp(myBelt.localToWorld(V(0.17, -0.05, 0.0)), k); L = L.lerp(myBelt.localToWorld(V(-0.17, -0.05, 0.0)), k);
  }
  // bracing on the desk as the room tilts, then backing away from the water
  if (t > 44.2) { R = camLocal(0.2, -0.38, -0.42); L = camLocal(-0.22, -0.4, -0.4); }
  placeArm(armR, SH_R, R); placeArm(armL, SH_L, L);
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
function dip(t, a, b) { const m = (a + b) / 2; return sstep(a, m, t) * (1 - sstep(m, b, t)); }

function drawOverlay(t, lang) {
  const S = STORY[lang];
  ctx.drawImage(renderer.domElement, 0, 0);
  const interior = t >= T_IN && t < T_OUT;
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = interior ? 'rgba(150,110,60,0.3)' : (t >= T_B4 ? 'rgba(150,110,120,0.2)' : 'rgba(50,80,130,0.3)'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.2, W / 2, H * 0.5, H * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.66)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.06; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grain[Math.floor(t * 30) % 4], 0, 0, W, H); ctx.restore();

  let black = 1 - sstep(0, 0.7, t);
  black = Math.max(black, dip(t, 3.95, 4.85));
  black = Math.max(black, dip(t, T_OUT - 0.18, T_OUT + 0.18));
  black = Math.max(black, dip(t, T_B2 - 0.2, T_B2 + 0.2));
  black = Math.max(black, dip(t, T_B3 - 0.3, T_B3 + 0.3));
  black = Math.max(black, dip(t, T_B4 - 0.45, T_B4 + 0.45));
  black = Math.max(black, sstep(63.0, 64, t));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
  const endK = sstep(57.1, 58.0, t);
  if (endK > 0) { ctx.fillStyle = `rgba(6,8,12,${0.72 * endK})`; ctx.fillRect(0, 0, W, H); }

  const ta = fadeIO(t, 0.3, 3.9, 0.4);
  if (ta > 0) { drawRich(S.title[0], W / 2, 362, 37, ta, 0); drawRich(S.title[1], W / 2, 410, 39, ta, 0); }
  const ha = fadeIO(t, 4.6, 57.4, 0.5) * (1 - black);
  if (ha > 0) {
    spaced(S.hudLabel, 66, 506, 15, 700, 'rgba(255,255,255,0.88)', 3.4, 'left', ha);
    const late = t > 27 && t < 55;
    ctx.save(); ctx.globalAlpha = ha; ctx.font = `46px ${SERIF}`; ctx.fillStyle = late ? '#ffd9d0' : '#fbfbf8';
    ctx.shadowColor = late ? 'rgba(255,60,40,0.55)' : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 14;
    ctx.fillText(timeString(t), 64, 563); ctx.restore();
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
Promise.all([document.fonts.load(`30px ${SERIF}`), document.fonts.load(`700 15px ${SANS}`), document.fonts.load(`800 15px ${SANS}`), document.fonts.load('bold 20px "DejaVu Sans"'), document.fonts.load('italic 19px "DejaVu Serif"')])
  .then(() => { window.sceneReady = true; });
