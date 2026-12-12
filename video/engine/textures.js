// Procedural canvas textures (plaster, wood, bricks, tiles, asphalt, grass, roof, fabric)
// and helpers for world-scaled UVs, so surfaces get structure instead of flat colour.
import * as THREE from 'three';

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const hex = (c) => '#' + new THREE.Color(c).getHexString();
const shade = (c, l) => hex(new THREE.Color(c).offsetHSL(0, 0, l));

const cache = new Map();
function make(key, size, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size;
  seed = 1 + [...key].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t); return t;
}
function speckle(g, n, size, col, a, r = 2) { g.fillStyle = col; for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillRect(rnd() * size, rnd() * size, r * rnd() + 1, r * rnd() + 1); } g.globalAlpha = 1; }
function blotch(g, n, size, col, a, r) { for (let i = 0; i < n; i++) { const x = rnd() * size, y = rnd() * size, rr = r * (0.4 + rnd()); const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } g.globalAlpha = 1; }

export const TEX = {
  plaster: (c) => make('plaster' + c, 512, (g, s) => { g.fillStyle = hex(c); g.fillRect(0, 0, s, s); blotch(g, 30, s, shade(c, -0.035), 0.22, 120); blotch(g, 20, s, shade(c, 0.03), 0.22, 90); speckle(g, 5000, s, shade(c, -0.1), 0.18, 2); }),
  wood: (c) => make('wood' + c, 512, (g, s) => {
    const n = 6, ph = s / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(c, (rnd() - 0.5) * 0.07); g.fillRect(0, i * ph, s, ph);
      g.strokeStyle = shade(c, -0.08); g.globalAlpha = 0.35; g.lineWidth = 1.5;
      for (let k = 0; k < 9; k++) { const y = i * ph + rnd() * ph; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= s; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + k) * 2.5); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = shade(c, -0.22); g.fillRect(0, i * ph, s, 3);
      const cut = rnd() * s; g.fillRect(cut, i * ph, 3, ph);
    }
  }),
  bricks: (c, mortar = 0xcfc6b8) => make('bricks' + c + mortar, 512, (g, s) => {
    g.fillStyle = hex(mortar); g.fillRect(0, 0, s, s);
    const rows = 8, bh = s / rows, bw = s / 4;
    for (let r = 0; r < rows; r++) for (let k = -1; k < 5; k++) {
      const x = k * bw + (r % 2 ? bw / 2 : 0);
      g.fillStyle = shade(c, (rnd() - 0.5) * 0.12); g.fillRect(x + 4, r * bh + 4, bw - 8, bh - 8);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 4, r * bh + bh - 9, bw - 8, 5);
    }
    speckle(g, 3000, s, '#000', 0.15, 2);
  }),
  tiles: (c, c2) => make('tiles' + c + c2, 256, (g, s) => {
    const h = s / 2;
    g.fillStyle = hex(c); g.fillRect(0, 0, s, s); g.fillStyle = hex(c2 ?? c); g.fillRect(0, 0, h, h); g.fillRect(h, h, h, h);
    g.strokeStyle = shade(c, -0.18); g.lineWidth = 4; g.strokeRect(0, 0, h, h); g.strokeRect(h, 0, h, h); g.strokeRect(0, h, h, h); g.strokeRect(h, h, h, h);
    speckle(g, 800, s, '#000', 0.08, 2);
  }),
  asphalt: (c) => make('asphalt' + c, 512, (g, s) => { g.fillStyle = hex(c); g.fillRect(0, 0, s, s); speckle(g, 14000, s, '#000', 0.35, 2); speckle(g, 6000, s, '#fff', 0.12, 2); blotch(g, 12, s, shade(c, -0.06), 0.5, 100); }),
  grass: (c) => make('grass' + c, 256, (g, s) => { g.fillStyle = hex(c); g.fillRect(0, 0, s, s); speckle(g, 6000, s, shade(c, 0.1), 0.6, 3); speckle(g, 6000, s, shade(c, -0.12), 0.6, 3); }),
  roof: (c) => make('roof' + c, 256, (g, s) => {
    g.fillStyle = hex(c); g.fillRect(0, 0, s, s);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 9; k++) { g.fillStyle = shade(c, (rnd() - 0.5) * 0.08); g.fillRect(k * 32 + (r % 2) * 16 - 16, r * 32, 30, 30); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(k * 32 + (r % 2) * 16 - 16, r * 32 + 26, 30, 5); }
  }),
  fabric: (c) => make('fabric' + c, 256, (g, s) => { g.fillStyle = hex(c); g.fillRect(0, 0, s, s); g.strokeStyle = shade(c, -0.07); g.globalAlpha = 0.5; for (let i = 0; i < s; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.stroke(); } for (let i = 0; i < s; i += 4) { g.beginPath(); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); } g.globalAlpha = 1; }),
  carpet: (c) => make('carpet' + c, 256, (g, s) => { g.fillStyle = hex(c); g.fillRect(0, 0, s, s); speckle(g, 9000, s, shade(c, -0.1), 0.5, 2); speckle(g, 5000, s, shade(c, 0.08), 0.4, 2); }),
};

// world-scaled planar UVs: mode 'xy' (walls), 'xz' (floors), 'zy'
export function planarUV(geo, mode = 'xy', scale = 1, off = [0, 0, 0]) {
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + off[0], y = pos.getY(i) + off[1], z = pos.getZ(i) + off[2];
    const [u, v] = mode === 'xz' ? [x, -z] : mode === 'zy' ? [z, y] : [x, y];
    uv.setXY(i, u / scale, v / scale);
  }
  uv.needsUpdate = true;
  return geo;
}

const mcache = new Map();
export function texMat(kind, color, extra = {}) {
  const key = kind + color + JSON.stringify(extra);
  if (!mcache.has(key)) {
    const map = Array.isArray(color) ? TEX[kind](...color) : TEX[kind](color);
    mcache.set(key, new THREE.MeshStandardMaterial({ map, roughness: kind === 'asphalt' ? 0.6 : 0.85, ...extra }));
  }
  return mcache.get(key);
}
