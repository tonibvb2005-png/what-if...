// Deterministic player: window.setup(timeline) then window.renderAt(t) per frame.
import * as kit from './kit.js';
import { resolve, mix } from './face.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
const { THREE } = kit;

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 720), H = +(q.get('h') || 1280), FPS = +(q.get('fps') || 30);
document.documentElement.style.setProperty('--W', W + 'px');
document.documentElement.style.setProperty('--H', H + 'px');

function makeView(id, w, h) {
  const canvas = document.getElementById(id);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h, true); r.setPixelRatio(1);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.15;
  r.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(40, w / h, 0.05, 300);
  const comp = new EffectComposer(r);
  const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp);
  // ambient occlusion: soft contact darkening in creases, under chins, where bodies meet floors and walls
  const ao = new GTAOPass(rp.scene, cam, w, h);
  ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  ao.blendIntensity = 0.85; comp.addPass(ao);
  const bokeh = new BokehPass(rp.scene, cam, { focus: 3, aperture: 0.004, maxblur: 0.01 }); comp.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.35, 0.6, 0.82); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  return { canvas, r, cam, comp, rp, ao, bokeh, bloom, w, h };
}
const views = [makeView('c0', W, H), makeView('c1', W, H / 2), makeView('c2', W, H / 2)];
const mb = document.getElementById('mb'); mb.width = W; mb.height = H; const mbg = mb.getContext('2d');

let TL, story;
const built = new Map();
function getSet(name, args = {}) {
  const key = name + JSON.stringify(args);
  if (!built.has(key)) {
    const scene = new THREE.Scene();
    const env = story.setups[name](kit, scene, args) || {};
    const ups = [];
    scene.traverse(o => { if (o.userData.update) ups.push(o.userData.update); });
    // shading: less flat ambient light so key/rim lights model the round forms
    scene.traverse(o => { if (o.isHemisphereLight) o.intensity *= 0.42; if (o.isDirectionalLight && o.castShadow) { o.shadow.mapSize.set(2048, 2048); o.shadow.radius = 4; o.shadow.bias = -0.0004; o.shadow.normalBias = 0.02; } });
    built.set(key, { scene, chars: {}, cams: {}, ...env, _updaters: ups });
  }
  return built.get(key);
}

const easeIO = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function noise(t, s) { return Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 5.3 + s * 0.7) * 0.1; }

// face keyframes: 'sad' | {preset,...} | [{at, ...}, ...] blended over `blend` seconds
function faceAt(v, local) {
  if (!Array.isArray(v)) return resolve(v);
  let cur = resolve(v[0]);
  for (let i = 1; i < v.length; i++) {
    const k = clamp01((local - v[i].at) / (v[i].blend ?? 0.3));
    if (k <= 0) break;
    cur = mix(cur, resolve(v[i]), easeIO(k));
  }
  return cur;
}
function animAt(v, local) {
  if (!Array.isArray(v)) return v || {};
  let cur = { ...v[0] };
  for (let i = 1; i < v.length; i++) if (local >= v[i].at) cur = { ...cur, ...v[i], _since: v[i].at };
  return cur;
}
function resolveCam(set, cam) {
  if (typeof cam === 'string') return { ...set.cams[cam] };
  const base = cam?.base ? set.cams[cam.base] : {};
  return { ...base, ...cam };
}

// Narrative camera moves, applied on top of a named camera: shot.move = 'pushIn' | ['tiltUp', 'handheld'] ...
const MOVES = {
  pushIn: () => ({ push: 0.3, ease: 'io' }),
  slowPush: () => ({ push: 0.14, ease: 'io' }),
  pullOut: (C) => ({ pos: lerp3(C.pos, C.look, 0.32), toPos: C.pos, toLook: C.look, ease: 'io' }),
  craneDown: (C) => ({ pos: [C.pos[0], C.pos[1] + 1.3, C.pos[2]], toPos: lerp3(C.pos, C.look, 0.08), look: [C.look[0], C.look[1] + 0.5, C.look[2]], toLook: C.look, ease: 'io' }),
  craneUp: (C) => ({ pos: [C.pos[0], C.pos[1] - 0.7, C.pos[2]], toPos: [C.pos[0], C.pos[1] + 0.7, C.pos[2]], toLook: C.look, ease: 'io' }),
  tiltUp: (C) => ({ look: [C.look[0], C.look[1] - 1.4, C.look[2]], toLook: C.look, toPos: lerp3(C.pos, C.look, 0.12), ease: 'io' }),
  tiltDown: (C) => ({ look: [C.look[0], C.look[1] + 1.0, C.look[2]], toLook: C.look, toPos: C.pos, ease: 'io' }),
  orbitL: () => ({ orbit: 0.5, ease: 'io' }),
  orbitR: () => ({ orbit: -0.5, ease: 'io' }),
  truckL: (C) => truck(C, 1), truckR: (C) => truck(C, -1),
  handheld: () => ({ shake: 0.035 }),
  snap: () => ({ snap: 0.45 }),
};
function truck(C, d) {
  const f = [C.look[0] - C.pos[0], C.look[2] - C.pos[2]], n = Math.hypot(...f) || 1, r = [-f[1] / n, f[0] / n];
  const off = (k) => [C.pos[0] + r[0] * k, C.pos[1], C.pos[2] + r[1] * k];
  return { pos: off(-0.7 * d), toPos: off(0.7 * d), toLook: C.look, ease: 'io' };
}
function applyMoves(C, move) {
  for (const m of [].concat(move || [])) Object.assign(C, MOVES[m]?.(C) || {});
  return C;
}

function drawShot(view, shot, t, local, dur) {
  const set = getSet(shot.setup, shot.args);
  const C = applyMoves(resolveCam(set, shot.cam), shot.move);
  const k = (C.ease === 'io' ? easeIO : easeOut)(clamp01(local / Math.max(dur, 0.01)));
  let pos = C.pos, look = C.look;
  if (C.toPos || C.toLook) { pos = lerp3(pos, C.toPos || pos, k); look = lerp3(look, C.toLook || look, k); }
  else pos = lerp3(pos, look, (C.push ?? 0.1) * k);
  if (C.orbit) {
    const a = C.orbit * (k - 0.5), dx = pos[0] - look[0], dz = pos[2] - look[2];
    pos = [look[0] + dx * Math.cos(a) - dz * Math.sin(a), pos[1], look[2] + dx * Math.sin(a) + dz * Math.cos(a)];
  }
  const wh = shot.whip, WD = 0.3;
  const whipK = wh && local < WD ? 1 - easeOut(local / WD) : 0;
  const c = view.cam;
  c.fov = (C.fov || 40) * (1 + (C.snap || 0) * (1 - easeOut(clamp01(local / 0.22)))); c.aspect = view.w / view.h; c.updateProjectionMatrix();
  const sh = C.shake ?? 0.014;
  c.position.set(pos[0] + noise(t, 1) * sh, pos[1] + noise(t, 2) * sh, pos[2] + noise(t, 3) * sh * 0.5);
  const L = new THREE.Vector3(look[0] + noise(t, 4) * sh * 0.6, look[1] + noise(t, 5) * sh * 0.6, look[2]);
  if (whipK) {
    const dir = L.clone().sub(c.position);
    if (wh === 'left' || wh === 'right') dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), (wh === 'left' ? 1 : -1) * whipK * 0.9);
    else if (wh === 'up' || wh === 'down') { const ax = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize(); dir.applyAxisAngle(ax, (wh === 'up' ? -1 : 1) * whipK * 0.6); }
    else if (wh === 'in') c.position.addScaledVector(dir.clone().normalize(), -whipK * 2.5);
    L.copy(c.position).add(dir);
  }
  c.lookAt(L);
  if (C.roll) c.rotation.z += C.roll;
  const env = TL.env ? TL.env[Math.max(0, Math.min(TL.env.length - 1, Math.round(t * FPS)))] || 0 : 0;
  for (const [n, ch] of Object.entries(set.chars)) {
    const a = animAt(shot.anim?.[n] ?? set.anim?.[n], local);
    const st = { ...a };
    if (typeof st.lookAt === 'string') st.lookAt = st.lookAt === 'cam' ? c.position.toArray() : set.chars[st.lookAt] ? kit.headPos(set.chars[st.lookAt]) : null;
    if (st.shake) st.shakeT = local - (a._since || 0);
    st.face = faceAt(shot.faces?.[n] ?? set.faces?.[n] ?? 'neutral', local);
    st.talk = shot.talk === n ? clamp01(env * 1.8) : 0;
    if (a.path) {
      const pk = (a.pathEase === 'linear' ? (x) => x : easeIO)(clamp01((local - (a.pathStart || 0)) / (a.pathDur || dur)));
      ch.root.position.set(...lerp3(a.path.from, a.path.to, pk));
      // legs only move while the character actually travels; before/after the path they stand still,
      // and the stride grows/shrinks with the eased speed so there is no walking on the spot.
      if (st.pose === 'walk' || st.pose === 'run') {
        const u = (local - (a.pathStart || 0)) / (a.pathDur || dur);
        if (u <= 0 || u >= 1) st.pose = 'stand';
        else st.gait = Math.min(1, (a.pathEase === 'linear' ? 1 : 6 * u * (1 - u) / 1.5) * 1.35);
      }
    }
    if (a.ry !== undefined) ch.root.rotation.y = a.ry;
    ch.state = st;
    ch.root.updateMatrixWorld(true);
    ch.update(t);
  }
  // camera-relative lighting rig (like a film set): a soft key from the side and above gives every face and
  // body a light and a shadow side, a weak frontal fill keeps the shadow side readable, a rim separates
  // characters from the background.
  if (!set.rig) {
    const mk = (c) => { const l = new THREE.DirectionalLight(c, 1); set.scene.add(l, l.target); return l; };
    set.rig = { key: mk(0xfff1e0), fill: mk(0xdde8ff), rim: mk(0xffe2c4) };
  }
  {
    const P = new THREE.Vector3(...pos), L = new THREE.Vector3(...look);
    const fwd = L.clone().sub(P).setY(0).normalize(), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const side = shot.keySide ?? C.keySide ?? set.keySide ?? 1, F = set.fill ?? 0.9;
    const put = (l, v, k) => { l.position.copy(L).add(v); l.target.position.copy(L); l.intensity = k; };
    put(set.rig.key, right.clone().multiplyScalar(4 * side).add(fwd.clone().multiplyScalar(-2.5)).add(new THREE.Vector3(0, 4.5, 0)), F * 1.7);
    put(set.rig.fill, fwd.clone().multiplyScalar(-4).add(right.clone().multiplyScalar(-1.5 * side)).add(new THREE.Vector3(0, 1, 0)), F * 0.22);
    put(set.rig.rim, fwd.clone().multiplyScalar(4).add(right.clone().multiplyScalar(-2 * side)).add(new THREE.Vector3(0, 3, 0)), F * (set.rim ?? 0.8));
  }
  set._updaters.forEach(u => u(t, local));
  set.update?.(t, local, shot, dur);
  view.rp.scene = set.scene; view.bokeh.scene = set.scene; view.ao.scene = set.scene;
  view.bloom.strength = shot.bloom ?? set.bloom ?? 0.35;
  const dofOn = C.dof ?? set.dof ?? true;
  view.bokeh.enabled = dofOn;
  if (dofOn) {
    // rack focus: shot.rack = { from: [x,y,z] | charName, at, dur } pulls focus from `from` to the camera's subject
    let fp = new THREE.Vector3(...(C.focus || look));
    const rk = shot.rack || C.rack;
    if (rk) {
      const from = new THREE.Vector3(...(typeof rk.from === 'string' ? kit.headPos(set.chars[rk.from]) : rk.from));
      fp = from.lerp(fp, easeIO(clamp01((local - (rk.at ?? 0.3)) / (rk.dur ?? 0.6))));
    }
    view.bokeh.uniforms.focus.value = c.position.distanceTo(fp);
    view.bokeh.uniforms.aperture.value = C.aperture ?? set.aperture ?? 0.003;
    view.bokeh.uniforms.maxblur.value = 0.012;
  }
  view.comp.render();
}

function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
const pop = (local, delay = 0, d = 0.16) => clamp01((local - delay) / d);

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
    const p = pop(local, o.card.delay || 0); c.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * p})`; c.style.opacity = p;
    ov.appendChild(c);
  }
  if (o.call) {
    const wob = Math.sin(local * 40) * (Math.floor(local * 2) % 2 ? 0 : 1.2);
    const c = el(`<div class="call"><div class="sb">eingehender Anruf</div><div class="nm">${o.call.name}</div><div class="sb">${o.call.sub || ''}</div><div class="bt"><i style="background:#e5484d"></i><i style="background:#30a46c"></i></div></div>`);
    c.style.transform = `translateX(-50%) rotate(${wob}deg)`;
    ov.appendChild(c);
  }
  if (o.news) {
    const p = pop(local, o.news.delay || 0, 0.25);
    const n = el(`<div class="news"><div class="live"><b>●</b> LIVE</div><div class="nb"><div class="nt">${o.news.title}</div><div class="ns">${o.news.sub}</div></div></div>`);
    n.style.transform = `translateX(${(1 - p) * -110}%)`;
    ov.appendChild(n);
    ov.appendChild(el('<div class="scan"></div>'));
  }
  if (o.clock) {
    const p = pop(local, o.clock.delay || 0);
    const c = el(`<div class="clock">${o.clock.text}</div>`); c.style.opacity = p; c.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * p})`;
    ov.appendChild(c);
  }
  if (o.hud) {
    // control-room call panel: one row per phone line, call timer, live waveform from the voice envelope
    const tg = shot.start + local;
    const rows = o.hud.lines.filter(L => local >= (L.delay || 0)).map(L => {
      const secs = Math.max(0, (L.t0 || 0) + local - (L.delay || 0));
      const tm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
      const on = !L.blink || Math.floor((local - (L.delay || 0)) * 3) % 2 === 0;
      let bars = '';
      if (L.wave) for (let i = 0; i < 18; i++) {
        const e = TL.env ? TL.env[Math.max(0, Math.min(TL.env.length - 1, Math.round((tg - i * 0.03) * FPS)))] || 0 : 0;
        const h = 8 + 92 * Math.min(1, e * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + tg * 9))));
        bars += `<i style="height:${h.toFixed(0)}%"></i>`;
      }
      return `<div class="row${L.blink ? ' alert' : ''}" style="--c:${L.color};opacity:${on ? 1 : 0.35}"><b>${L.n}</b><div class="lt"><div class="ln">${L.label}</div><div class="ls">${L.sub || ''}</div></div>${L.wave ? `<div class="wv">${bars}</div>` : ''}<div class="tm">${tm}</div></div>`;
    }).join('');
    const p = pop(local, o.hud.delay || 0, 0.2);
    const h = el(`<div class="hud"><div class="hh">LEITSTELLE · NOTRUF 112</div>${rows}</div>`);
    h.style.opacity = p; h.style.transform = `translateX(-50%) translateY(${(1 - p) * -30}%)`;
    ov.appendChild(h);
  }
  if (o.eta) {
    const items = o.eta.items.filter(L => local >= (L.delay || 0)).map(L => {
      const a = pop(local, L.delay || 0, 0.15);
      return `<div class="et" style="--c:${L.color};transform:scale(${0.7 + 0.3 * a});opacity:${a}"><div class="en">${L.label}</div><div class="ev">${L.val}</div></div>`;
    }).join('');
    ov.appendChild(el(`<div class="eta">${items}</div>`));
  }
  if (o.poll) {
    // TikTok-style poll result card; bars fill up after the card pops in
    const P = o.poll, p0 = pop(local, P.delay || 0, 0.2);
    const k = Math.min(1, Math.max(0, (local - (P.delay || 0) - 0.2) / 0.7));
    const ease = 1 - Math.pow(1 - k, 3);
    const rows = P.a.map(a => `<div class="pr${a.win ? ' win' : ''}"><i style="width:${(a.p * ease).toFixed(1)}%"></i><span>${a.t}</span><b>${Math.round(a.p * ease)}%</b></div>`).join('');
    const c = el(`<div class="poll"><div class="pq">${P.q}</div>${rows}</div>`);
    c.style.opacity = p0; c.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * p0})`;
    ov.appendChild(c);
  }
  if (o.labels) {
    for (const [pos, L] of Object.entries(o.labels)) {
      const a = pop(local, L.delay || 0, 0.18); if (!a) continue;
      const lab = el(`<div class="label"><div class="t" style="background:${L.color}">${L.title}</div><div class="s">${L.sub}</div></div>`);
      lab.style[pos === 'top' ? 'top' : 'bottom'] = '1.2%';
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
  for (const s of TL.shots) { if (s.setup) getSet(s.setup, s.args); if (s.split) { getSet(s.split.top.setup, s.split.top.args); getSet(s.split.bottom.setup, s.split.bottom.args); } }
  return true;
};

function renderFrame(t) {
  const shot = TL.shots.find(s => t >= s.start && t < s.end) || TL.shots[TL.shots.length - 1];
  const local = t - shot.start, dur = shot.end - shot.start;
  const [v0, v1, v2] = views;
  if (shot.split) {
    drawShot(v1, { ...shot.split.top, start: shot.start }, t, local, dur);
    drawShot(v2, { ...shot.split.bottom, start: shot.start }, t, local, dur);
  } else drawShot(v0, shot, t, local, dur);
  return { shot, local };
}

window.renderAt = (t) => {
  const { shot, local } = renderFrame(t);
  const split = !!shot.split;
  const [v0, v1, v2] = views;
  // motion blur during whip transitions: running average of sub-frames
  const blurOn = !split && !!shot.whip && local < 0.3;
  if (blurOn) {
    const N = 7, span = 1.5 / FPS;
    mbg.globalAlpha = 1; mbg.drawImage(v0.canvas, 0, 0);
    for (let i = 1; i < N; i++) { const tt = t - span * i / N; if (tt < shot.start) break; renderFrame(tt); mbg.globalAlpha = 1 / (i + 1); mbg.drawImage(v0.canvas, 0, 0); }
    mbg.globalAlpha = 1;
  }
  mb.style.display = blurOn ? 'block' : 'none';
  v0.canvas.style.display = split || blurOn ? 'none' : 'block';
  v1.canvas.style.display = v2.canvas.style.display = split ? 'block' : 'none';
  document.getElementById('divider').style.display = split ? 'block' : 'none';
  const filt = { none: '', flashback: 'sepia(.5) saturate(.85) contrast(1.05) brightness(1.04)', cold: 'saturate(.75) hue-rotate(-10deg) brightness(.97)', dark: 'brightness(.85) saturate(.9)', bw: 'grayscale(1) contrast(1.1)' }[shot.grade || 'none'] || '';
  const punch = shot.punch ? Math.max(0, 1 - local / 0.22) * 0.09 : 0;
  for (const c of [v0.canvas, v1.canvas, v2.canvas, mb]) { c.style.filter = filt; c.style.transform = `scale(${1 + punch})`; }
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
