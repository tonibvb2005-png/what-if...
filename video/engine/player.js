// Deterministic player: window.setup(timeline) then window.renderAt(t) per frame.
import * as kit from './kit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const { THREE } = kit;

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 720), H = +(q.get('h') || 1280);
document.documentElement.style.setProperty('--W', W + 'px');
document.documentElement.style.setProperty('--H', H + 'px');

function makeView(id, w, h) {
  const canvas = document.getElementById(id);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h, true); r.setPixelRatio(1);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.15;
  r.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(40, w / h, 0.05, 200);
  const comp = new EffectComposer(r);
  const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.35, 0.6, 0.82); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  return { canvas, r, cam, comp, rp, w, h };
}
const views = [makeView('c0', W, H), makeView('c1', W, H / 2), makeView('c2', W, H / 2)];

let TL, story;
const built = new Map();
function getSet(name, args = {}) {
  const key = name + JSON.stringify(args);
  if (!built.has(key)) {
    const scene = new THREE.Scene();
    const env = story.setups[name](kit, scene, args);
    built.set(key, { scene, ...env });
  }
  return built.get(key);
}

const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function noise(t, s) { return Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 5.3 + s * 0.7) * 0.1; }

function drawShot(view, shot, t, local, dur) {
  const set = getSet(shot.setup, shot.args);
  const camDef = typeof shot.cam === 'string' ? set.cams[shot.cam] : { ...(set.cams[shot.cam?.base] || {}), ...shot.cam };
  const k = ease(Math.min(1, local / Math.max(dur, 0.01)));
  let pos = camDef.pos, look = camDef.look;
  if (camDef.toPos || camDef.toLook) { pos = lerp3(pos, camDef.toPos || pos, k); look = lerp3(look, camDef.toLook || look, k); }
  else {
    const push = camDef.push ?? 0.1; // default slow push-in toward the subject
    pos = lerp3(pos, look, push * (local / Math.max(dur, 0.01)));
  }
  const sh = camDef.shake ?? 0.012;
  const c = view.cam;
  c.fov = camDef.fov || 40; c.aspect = view.w / view.h; c.updateProjectionMatrix();
  c.position.set(pos[0] + noise(t, 1) * sh, pos[1] + noise(t, 2) * sh, pos[2] + noise(t, 3) * sh * 0.5);
  c.lookAt(look[0] + noise(t, 4) * sh * 0.6, look[1] + noise(t, 5) * sh * 0.6, look[2]);
  if (camDef.roll) c.rotation.z += camDef.roll;
  // characters: faces, talking, poses from shot
  for (const [n, ch] of Object.entries(set.chars || {})) {
    ch.talk = shot.talk === n;
    if (shot.faces?.[n]) ch.setFace(shot.faces[n]);
    else if (set.faces?.[n]) ch.setFace(set.faces[n]);
    ch.update(t);
  }
  // soft key/fill light from the camera so faces read clearly (like the references)
  if (!set.fillLight) {
    set.fillLight = new THREE.DirectionalLight(0xfff4ea, set.fill ?? 0.9);
    set.scene.add(set.fillLight, set.fillLight.target);
  }
  set.fillLight.position.set(pos[0] + 0.6, pos[1] + 1.2, pos[2]);
  set.fillLight.target.position.set(look[0], look[1], look[2]);
  set.update?.(t, local, shot, dur);
  view.rp.scene = set.scene;
  view.comp.passes[1].strength = shot.bloom ?? set.bloom ?? 0.35;
  view.comp.render();
}

function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }

function overlays(shot, local, ov) {
  ov.innerHTML = '';
  if (TL.watermark) ov.appendChild(el(`<div class="wm">${TL.watermark}</div>`));
  const o = shot.overlay || {};
  if (o.stamp && local >= (o.stamp.delay || 0)) {
    const lt = local - (o.stamp.delay || 0);
    const s = el(`<div class="stamp ${o.stamp.color || ''}">${o.stamp.text}</div>`);
    const sc = lt < 0.12 ? 2.2 - lt / 0.12 * 1.2 : 1;
    s.style.transform = `translate(-50%,-50%) rotate(${o.stamp.rot ?? -8}deg) scale(${sc})`;
    if (o.stamp.top) s.style.top = o.stamp.top;
    ov.appendChild(s);
  }
  if (o.card) {
    const msgs = o.card.msgs.filter(m => local >= (m.at || 0)).map(m => `<div class="msg">${m.text}</div>`).join('');
    const c = el(`<div class="card"><div class="hd"><div class="av" style="background:${o.card.color || '#6b4a33'}"></div>${o.card.title}</div>${msgs}</div>`);
    const pop = Math.min(1, local / 0.15); c.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * pop})`; c.style.opacity = pop;
    ov.appendChild(c);
  }
  if (o.call) {
    const wob = Math.sin(local * 40) * (Math.floor(local * 2) % 2 ? 0 : 1.2);
    const c = el(`<div class="call"><div class="sb">eingehender Anruf</div><div class="nm">${o.call.name}</div><div class="sb">${o.call.sub || ''}</div><div class="bt"><i style="background:#e5484d"></i><i style="background:#30a46c"></i></div></div>`);
    c.style.transform = `translateX(-50%) rotate(${wob}deg)`;
    ov.appendChild(c);
  }
  if (o.labels) {
    const appear = (d) => Math.max(0, Math.min(1, (local - d) / 0.18));
    for (const [pos, L] of Object.entries(o.labels)) {
      const a = appear(L.delay || 0); if (!a) continue;
      const lab = el(`<div class="label"><div class="t" style="background:${L.color}">${L.title}</div><div class="s">${L.sub}</div></div>`);
      lab.style[pos === 'top' ? 'top' : 'bottom'] = pos === 'top' ? '1.2%' : '1.2%';
      lab.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * a})`; lab.style.opacity = a;
      ov.appendChild(lab);
    }
    if (o.pill && local >= (o.pill.delay || 0)) ov.appendChild(el(`<div class="pill">${o.pill.text}</div>`));
  }
}

window.setup = async (timeline) => {
  TL = timeline;
  story = (await import(`../stories/${TL.story}/story.js?v=${Date.now()}`)).default;
  await document.fonts.load('900 40px Nunito'); await document.fonts.load('800 40px Nunito');
  // pre-build all sets so the first frames do not stall
  for (const s of TL.shots) { if (s.setup) getSet(s.setup, s.args); if (s.split) { getSet(s.split.top.setup, s.split.top.args); getSet(s.split.bottom.setup, s.split.bottom.args); } }
  return true;
};

window.renderAt = (t) => {
  const shot = TL.shots.find(s => t >= s.start && t < s.end) || TL.shots[TL.shots.length - 1];
  const local = t - shot.start, dur = shot.end - shot.start;
  const [v0, v1, v2] = views;
  const split = !!shot.split;
  v0.canvas.style.display = split ? 'none' : 'block';
  v1.canvas.style.display = v2.canvas.style.display = split ? 'block' : 'none';
  document.getElementById('divider').style.display = split ? 'block' : 'none';
  if (split) {
    drawShot(v1, { ...shot.split.top, start: shot.start }, t, local, dur);
    drawShot(v2, { ...shot.split.bottom, start: shot.start }, t, local, dur);
  } else drawShot(v0, shot, t, local, dur);
  // grade
  const stage = document.getElementById('stage');
  const g = shot.grade || 'none';
  const filt = { none: '', flashback: 'sepia(.55) saturate(.85) contrast(1.05) brightness(1.03)', cold: 'saturate(.8) hue-rotate(-8deg) brightness(.95)', dark: 'brightness(.85) saturate(.9)' }[g] || '';
  for (const v of views) v.canvas.style.filter = filt;
  // punch-in on cut
  const punch = shot.punch ? Math.max(0, 1 - local / 0.22) * 0.09 : 0;
  for (const v of views) v.canvas.style.transform = `scale(${1 + punch})`;
  document.getElementById('flash').style.opacity = shot.flash ? Math.max(0, 0.8 - local * 5) : 0;
  overlays(shot, local, document.getElementById('ov'));
  const cap = TL.captions.find(c => t >= c.start && t < c.end);
  const capEl = document.getElementById('cap');
  if (cap) {
    const lt = t - cap.start; const sc = lt < 0.08 ? 0.86 + lt / 0.08 * 0.14 : 1;
    capEl.innerHTML = `<span style="transform:scale(${sc})">${cap.text}</span>`;
    capEl.style.top = split ? '45%' : (TL.captionTop || '50%');
  } else capEl.innerHTML = '';
  return true;
};
window.ready = true;
