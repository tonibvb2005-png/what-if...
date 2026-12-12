// Primitive helpers: cached materials, outlined meshes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';


// ---------- materials ----------
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts }));
  }
  return matCache.get(key);
}
export const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1a1210, side: THREE.BackSide });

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
export const rbox = (w, h, d, r, c, o) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), c, o);
export const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
export const sph = (r, c, o) => mesh(new THREE.SphereGeometry(r, 32, 24), c, o);
export const cap = (r, l, c, o) => mesh(new THREE.CapsuleGeometry(r, l, 8, 16), c, o);
export function at(obj, x = 0, y = 0, z = 0, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }
