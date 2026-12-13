// Folge 03 – "Der Notruf"
// Du bist Disponent in der Leitstelle. Ein Notruf: deine eigene Tochter, im Auto, das von der Brücke gerutscht ist.
// Dann Leitung zwei: ein brennender Schulbus, vierzehn Kinder. Du hast genau ein Rettungsteam.
// Aufbau (anders als Folge 02): Echtzeit-Kaltstart im Anruf, zwei Schauplätze im Wechsel, Countdown, Entscheidung am Funkknopf.

const DAD = { skin: 'mid', hair: 'short', hairColor: 0x2a1d14, shirt: 0x2c3a52, pants: 0x262b36, shoes: 0x1c1c1c, seed: 1.9 };
const LEA = { skin: 'light', hair: 'pigtails', hoodie: true, hairColor: 0x6b4226, shirt: 0xf0a640, pants: 0x4a6fa5, shoes: 0xf2f2f2, scale: 0.62, tie: 0x2a9d8f, seed: 2.2 };
const MOM = { skin: 'light', hair: 'long', sweater: true, hairColor: 0x8a5a32, shirt: 0x8f6fae, pants: 0x3c4a63, seed: 0.8 };
const COL1 = { skin: 'tan', hair: 'short', hairColor: 0x111111, shirt: 0x4a5a6a, pants: 0x2a2f38, seed: 5.1 };
const COL2 = { skin: 'light', hair: 'bun', hairColor: 0xb07a3a, shirt: 0x6a3a4a, pants: 0x2a2f38, seed: 6.3 };
const KIDS = [
  { skin: 'light', hair: 'short', tee: true, noBelt: true, hairColor: 0xd9a54a, shirt: 0x3a86d6, pants: 0x2f3e57, scale: 0.55, seed: 7.1 },
  { skin: 'tan', hair: 'pigtails', tee: true, noBelt: true, hairColor: 0x1d130c, shirt: 0xe0457b, pants: 0x3c4a63, scale: 0.52, seed: 8.4 },
  { skin: 'mid', hair: 'short', tee: true, noBelt: true, hairColor: 0x2a1d14, shirt: 0x3fae6a, pants: 0x262b36, scale: 0.54, seed: 9.2 },
  { skin: 'light', hair: 'long', tee: true, noBelt: true, hairColor: 0x7a4a26, shirt: 0xf2c94c, pants: 0x4a6fa5, scale: 0.5, seed: 3.9 },
];

const HUD1 = { lines: [{ n: 1, label: 'LEITUNG 1', sub: 'Kind · weint', color: '#30a46c', wave: true, t0: 3 }] };
const hud = (t0, two = false, d2 = 0) => ({ lines: [{ n: 1, label: 'LEITUNG 1', sub: 'Kind · Auto im Fluss', color: '#30a46c', wave: true, t0 },
  ...(two ? [{ n: 2, label: 'LEITUNG 2', sub: 'Schulbus · Brand', color: '#e5484d', blink: true, delay: d2, t0: 0 }] : [])] });
const ETA_B = { label: 'BRÜCKE', val: '3 MIN', color: '#4c86ff' };
const ETA_S = { label: 'BUS', val: '4 MIN', color: '#ff4d4d' };
const LABELS = {
  labels: {
    top: { title: 'LEA', sub: 'deine Tochter', color: '#2a5bd7', delay: 0.05 },
    bottom: { title: 'DER BUS', sub: '14 fremde Kinder', color: '#e03131', delay: 1.0 },
  },
  pill: { text: '+ Folgen für Teil 2', delay: 2.0 },
};
// water level inside the car (world y), per shot: [from, to] over the shot
const W_LOW = [0.36, 0.42], W_MID = [0.5, 0.6], W_NECK = [0.7, 0.78], W_CHIN = [0.8, 0.84];
// Lea holds the phone at her ear (the big head needs a raised upper arm)
const EAR = [[0.02, -0.1, -0.18, 0.2], [-1.5, 0.7, -2.0, -0.5]];

export default {
  id: '03_notruf',
  title: 'Der Notruf',
  voice: 'de-DE-ConradNeural',
  rate: '+16%',
  music: { off: true },
  lines: [
    { text: 'Leitstelle. Notruf eins-eins-zwei.', shots: [
      { setup: 'dispatch', args: { m: 0 }, cam: 'wide', move: 'craneDown', sfx: 'dispatch', faces: { dad: 'calm' }, anim: { dad: { pose: 'sit', arms: 'desk', lookAt: [0, 2.0, -0.6] } } },
      { at: 1, setup: 'dispatch', args: { m: 0 }, cam: 'dadSide', move: ['snap', 'slowPush'], talk: 'dad', faces: { dad: 'calm' }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0, 2.0, -0.6] } } },
    ] },
    { text: 'Am Telefon: ein Mädchen. Sie weint.', shots: [
      { setup: 'dispatch', args: { m: 0 }, cam: 'ots', move: 'pushIn', overlay: { hud: HUD1 }, faces: { dad: 'worried' }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0, 2.0, -0.6] } } },
      { at: 3, setup: 'car', cam: 'leaPhone', move: ['slowPush', 'handheld'], water: W_LOW, sfx: { type: 'underwater', gain: 0.6 }, faces: { lea: { preset: 'cry', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.8, headDown: 0.1 }, mom: { pose: 'sit', arms: 'limp', headDown: 0.6 } } },
      { at: 4, setup: 'under', cam: 'car', move: 'craneDown', grade: 'cold' },
    ] },
    { text: 'Papa? Bist du das?', shots: [
      { setup: 'car', cam: 'leaClose', move: 'pushIn', talk: 'lea', water: W_LOW, faces: { lea: { preset: 'plead', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.6 }, mom: { pose: 'sit', arms: 'limp', headDown: 0.6 } } },
      { off: 1.55, setup: 'dispatch', args: { m: 0 }, cam: 'dadECU', move: ['snap', 'slowPush'], faces: { dad: [{ preset: 'worried' }, { at: 0.15, preset: 'shock' }] }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0, 2.0, -0.6] } }, overlay: { hud: HUD1 } },
      { at: 1, setup: 'car', cam: 'leaECU', move: 'slowPush', talk: 'lea', water: W_LOW, faces: { lea: { preset: 'plead', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.6 }, mom: { pose: 'sit', arms: 'limp', headDown: 0.6 } } },
    ] },
    { text: 'Es ist deine Tochter. Lea. Neun Jahre.', shots: [
      { setup: 'dispatch', args: { m: 0 }, cam: 'photo', move: 'pushIn', rack: { from: [-1.2, 0.85, 0.35], at: 0.15, dur: 0.6 }, faces: { dad: 'shock' }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [-0.95, 0.9, 0.05] } } },
      { at: 4, setup: 'flash', cam: 'lea', move: 'orbitR', grade: 'flashback', flash: true, faces: { lea: 'happy' }, anim: { lea: { arms: 'wave', lookAt: 'cam' } } },
    ] },
    { text: 'Mamas Auto ist von der Brücke gerutscht. Mama antwortet nicht mehr.', shots: [
      { setup: 'bridge', cam: 'wide', move: 'slowPush', whip: 'right', grade: 'cold' },
      { at: 4, setup: 'bridge', cam: 'down', move: ['craneDown', 'handheld'], grade: 'cold' },
      { at: 7, setup: 'car', cam: 'momLea', move: 'truckR', water: W_LOW, faces: { lea: { preset: 'scared', tearBoth: true }, mom: 'sleep' }, anim: { lea: { pose: 'sit', arms: 'reach', lookAt: [-0.55, 1.6, -0.2], shiver: 1 }, mom: { pose: 'sit', arms: 'limp', headDown: 0.3, tilt: 0.35 } } },
    ] },
    { text: 'Das Wasser steigt.', shots: [
      { setup: 'car', cam: 'leaPhone', move: ['slowPush', 'handheld'], sfx: 'underwater', water: [0.42, 0.62], faces: { lea: { preset: 'scared', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 1.2, headDown: -0.08 } } },
    ] },
    { text: 'Dann leuchtet Leitung zwei.', shots: [
      { setup: 'dispatch', args: { m: 1 }, cam: 'dadSide', move: ['snap', 'handheld'], sfx: 'alarm', overlay: { hud: hud(14, true, 0.3) }, faces: { dad: [{ preset: 'worried' }, { at: 0.4, preset: 'shock' }] }, anim: { dad: [{ pose: 'sit', arms: 'headset', lookAt: [0, 2.0, -0.6] }, { at: 0.35, lookAt: [0.95, 1.5, -0.35] }] } },
      { at: 2, setup: 'dispatch', args: { m: 1 }, cam: 'mapECU', move: 'pushIn', overlay: { hud: hud(15, true, 0) } },
    ] },
    { text: 'Ein Schulbus. Umgekippt. Er brennt. Vierzehn Kinder.', shots: [
      { setup: 'bus', cam: 'wide', move: 'slowPush', whip: 'left', sfx: 'fire' },
      { at: 2, setup: 'bus', cam: 'low', move: 'truckL' },
      { at: 4, setup: 'bus', cam: 'flames', move: ['snap', 'handheld'], sfx: { type: 'fire', delay: 0.6, gain: 0.8 } },
      { at: 5, setup: 'bus', cam: 'kids', move: ['pushIn', 'handheld'], punch: true, overlay: { stamp: { text: '14 KINDER', delay: 0.25 } },
        faces: { k0: { preset: 'cry', tearBoth: true }, k1: 'scared', k2: { preset: 'plead', tearBoth: true }, k3: 'scared' },
        anim: { k0: { arms: 'glass', shiver: 1 }, k1: { arms: 'cross', shiver: 1 }, k2: { arms: 'glass', shiver: 1 }, k3: { arms: 'cover', shiver: 1 } } },
    ] },
    { text: 'Du hast genau ein Rettungsteam.', shots: [
      { setup: 'dispatch', args: { m: 2 }, cam: 'mapECU', move: 'pushIn', overlay: { hud: hud(19, true, 0) } },
      { at: 3, setup: 'dispatch', args: { m: 2 }, cam: 'dadECU', move: 'slowPush', faces: { dad: 'numb' }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0, 1.6, -0.6], headDown: 0.1 } } },
    ] },
    { text: 'Die Brücke: drei Minuten. Der Bus: vier.', shots: [
      { setup: 'under', cam: 'side', move: 'truckL', overlay: { eta: { items: [{ ...ETA_B, delay: 0.25 }] } } },
      { at: 4, setup: 'bus', cam: 'wide2', move: 'pushIn', overlay: { eta: { items: [ETA_B, { ...ETA_S, delay: 0.25 }] } } },
    ] },
    { text: 'Für beide reicht es nicht.', shots: [
      { setup: 'dispatch', args: { m: 3 }, cam: 'wide', move: 'craneDown', faces: { dad: { preset: 'cry', tearBoth: true } }, anim: { dad: { pose: 'sit', arms: 'desk', headDown: 0.3 } } },
    ] },
    { text: 'Lea hustet. Das Wasser ist an ihrem Hals.', shots: [
      { setup: 'car', cam: 'leaClose', move: 'handheld', water: W_NECK, faces: { lea: { preset: 'scared', tearBoth: true } }, anim: { lea: [{ pose: 'sit', arms: EAR, shiver: 1.4 }, { at: 0.25, shake: 1 }] } },
      { at: 2, setup: 'car', cam: 'surface', move: ['slowPush', 'handheld'], water: W_NECK, faces: { lea: { preset: 'scared', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 1.2, headDown: -0.12 } } },
    ] },
    { text: 'Dann sagt sie ganz leise:', shots: [
      { setup: 'dispatch', args: { m: 3 }, cam: 'dadECU', move: 'pushIn', faces: { dad: [{ preset: 'numb' }, { at: 0.6, preset: 'cry' }] }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0, 1.6, -0.6] } }, overlay: { hud: hud(31, true, 0) } },
      { at: 4, off: 0.75, setup: 'car', cam: 'surface', move: 'slowPush', water: W_CHIN, faces: { lea: { preset: 'cry', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 1.2, headDown: -0.12 } } },
    ] },
    { text: 'Papa… rette die anderen. Ich bin doch tapfer.', shots: [
      { setup: 'car', cam: 'leaECU', move: 'slowPush', talk: 'lea', water: W_CHIN, faces: { lea: { preset: 'cry', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.7 } } },
      { at: 4, setup: 'dispatch', args: { m: 3 }, cam: 'dadECU', move: 'slowPush', faces: { dad: { preset: 'cry', tearBoth: true } }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: [0.4, 1.6, -0.6], headDown: 0.15 } } },
      { at: 7, setup: 'car', cam: 'leaECU', move: 'pushIn', talk: 'lea', water: W_CHIN, faces: { lea: { preset: 'smile', tearBoth: true, blend: 0.55 } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.5 } } },
    ] },
    { text: 'Dein Finger liegt auf dem Funkknopf.', shots: [
      { setup: 'dispatch', args: { m: 3, hand: true }, cam: 'button', move: 'slowPush' },
      { at: 4, setup: 'dispatch', args: { m: 3 }, cam: 'wide', move: 'slowPush', faces: { dad: { preset: 'cry', tearBoth: true } }, anim: { dad: { pose: 'sit', arms: 'desk', lookAt: [1.1, 0.9, 0.4], headDown: 0.1 } } },
    ] },
    { text: 'Wohin schickst du sie?', hold: 3.6, shots: [
      { setup: 'dispatch', args: { m: 3 }, cam: 'dadECU', move: ['slowPush', 'handheld'], faces: { dad: { preset: 'cry', tearBoth: true } }, anim: { dad: { pose: 'sit', arms: 'headset', lookAt: 'cam' } } },
      { at: 2, sfx: 'boom', split: {
        top: { setup: 'car', cam: 'leaClose', water: W_CHIN, faces: { lea: { preset: 'plead', tearBoth: true } }, anim: { lea: { pose: 'sit', arms: EAR, shiver: 0.8 } } },
        bottom: { setup: 'bus', cam: 'kids', faces: { k0: { preset: 'cry', tearBoth: true }, k1: 'scared', k2: { preset: 'plead', tearBoth: true }, k3: 'scared' }, anim: { k0: { arms: 'glass', shiver: 1 }, k1: { arms: 'cross', shiver: 1 }, k2: { arms: 'glass', shiver: 1 }, k3: { arms: 'cover', shiver: 1 } } },
      }, overlay: LABELS },
    ] },
  ],

  setups: {
    // ---------------- Leitstelle: dark control room, you at your desk with headset ----------------
    dispatch(kit, scene, args) {
      const { THREE } = kit;
      const m = args.m || 0;
      scene.background = new THREE.Color(0x0b101b);
      scene.fog = new THREE.Fog(0x0b101b, 8, 22);
      scene.add(new THREE.HemisphereLight(0x5f7fb8, 0x141820, 0.5));
      const top = new THREE.DirectionalLight(0x9fb8ff, 0.5); top.position.set(-3, 7, 4); top.castShadow = true; top.shadow.mapSize.set(2048, 2048); scene.add(top);
      scene.add(kit.room({ w: 12, d: 12, h: 4.2, wall: 0x1f2838, lower: 0x161d2a, stripe: 0x2d3b55, floor: 'carpet', floorColor: 0x262c38 }));
      // big wall map behind the desks
      const map = mapScreen(kit, m, 1024, 576);
      const wall = kit.box(7.2, 4.05, 0.08, new THREE.MeshBasicMaterial({ map: map.tex })); wall.position.set(0, 2.15, -5.85); scene.add(wall);
      const wf = kit.box(7.4, 4.25, 0.06, 0x0a0d14); wf.position.set(0, 2.15, -5.9); scene.add(wf);
      const wl = new THREE.PointLight(0x5a8cff, 6, 9, 1.4); wl.position.set(0, 2.2, -4.6); scene.add(wl);

      const chars = {};
      const add = (name, cfg, x, z, ry) => { const c = kit.character(cfg); c.root.position.set(x, 0, z); c.root.rotation.y = ry; scene.add(c.root); chars[name] = c; return c; };
      const dad = add('dad', DAD, 0, 1.15, Math.PI);
      headset(kit, dad);
      const desk = (x, z, n = 3, main = false) => {
        const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
        const top = kit.box(3.2, 0.07, 1.05, 0x3a3f4a, { outline: 0.02 }); top.position.set(0, 0.7, 0); g.add(top);
        const front = kit.box(3.2, 0.62, 0.05, 0x22262e); front.position.set(0, 0.35, -0.5); g.add(front);
        for (const s of [-1, 1]) { const leg = kit.box(0.05, 0.68, 1.0, 0x22262e); leg.position.set(s * 1.55, 0.34, 0); g.add(leg); }
        const scr = [];
        for (let i = 0; i < n; i++) {
          const a = (i - (n - 1) / 2);
          const mon = new THREE.Group(); mon.position.set(a * 0.95, 0.735, -0.25 + Math.abs(a) * 0.12); mon.rotation.y = -a * 0.35; g.add(mon);
          const st = kit.box(0.06, 0.3, 0.06, 0x15171c); st.position.y = 0.15; mon.add(st);
          const fr = kit.box(0.9, 0.56, 0.05, 0x101217, { outline: 0.02 }); fr.position.y = 0.58; mon.add(fr);
          const sc = main && i === 1 ? map : main && i === 0 ? callList(kit, m) : main && i === 2 ? radioScreen(kit, m) : filler(kit, i + x);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.5), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false })); face.position.set(0, 0.58, 0.027); mon.add(face);
          scr.push(sc);
        }
        return { g, scr };
      };
      const main = desk(0, 0.05, 3, true);
      const chair = officeChair(kit, 0x1b1e24); chair.position.set(0, 0, 1.25); chair.rotation.y = Math.PI; scene.add(chair);
      // screen glow on your face; turns red when line 2 lights up
      const glow = new THREE.PointLight(0x9cc4ff, 1.1, 4, 1.6); glow.position.set(0, 1.45, 0.1); scene.add(glow);
      const alarm = new THREE.PointLight(0xff2a2a, 0, 5, 1.4); alarm.position.set(0.6, 1.9, 0.2); scene.add(alarm);
      // colleagues at the neighbouring desks
      for (const [x, cfg, n] of [[-3.7, COL1, 'c1'], [3.7, COL2, 'c2']]) {
        desk(x, 0.05, 2);
        add(n, cfg, x, 1.15, Math.PI);
        const ch = officeChair(kit, 0x1b1e24); ch.position.set(x, 0, 1.25); ch.rotation.y = Math.PI; scene.add(ch);
        const gl = new THREE.PointLight(0x9cc4ff, 1.6, 3, 1.6); gl.position.set(x, 1.65, 0.1); scene.add(gl);
      }
      // desk things: radio console with the red push-to-talk button, coffee, photo of Lea
      const con = new THREE.Group(); con.position.set(1.05, 0.735, 0.38); con.rotation.y = -0.25; scene.add(con);
      con.add(at(kit.box(0.5, 0.08, 0.34, 0x2a2e36, { outline: 0.03 }), 0, 0.04, 0));
      const btnM = new THREE.MeshStandardMaterial({ color: 0xd62828, emissive: 0xff2020, emissiveIntensity: 0.6, roughness: 0.4 });
      const btn = kit.cyl(0.075, 0.08, 0.05, btnM, { outline: 0.05 }); btn.position.set(0.08, 0.1, 0.03); con.add(btn);
      const ring = kit.cyl(0.095, 0.095, 0.02, 0x15171c); ring.position.set(0.08, 0.085, 0.03); con.add(ring);
      con.add(at(label(kit, 'FUNK', 0.16, 0.05), 0.08, 0.086, 0.12, 0, -Math.PI / 2));
      for (let i = 0; i < 4; i++) { const l = kit.box(0.04, 0.015, 0.04, new THREE.MeshStandardMaterial({ color: 0x30a46c, emissive: i === 1 && m ? 0xff2a2a : 0x30ff8a, emissiveIntensity: 1.2 })); l.position.set(-0.16, 0.09, -0.1 + i * 0.07); con.add(l); }
      const mug = kit.cyl(0.07, 0.065, 0.15, 0xe8e4da, { outline: 0.05 }); mug.position.set(-1.2, 0.81, 0.35); scene.add(mug);
      const photo = new THREE.Group(); photo.position.set(-0.95, 0.735, 0.12); photo.rotation.y = 0.45; scene.add(photo);
      const pf = kit.box(0.34, 0.42, 0.03, 0x6b4a33, { outline: 0.04 }); pf.position.y = 0.21; pf.rotation.x = -0.15; photo.add(pf);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), new THREE.MeshStandardMaterial({ map: leaPhoto(kit), roughness: 0.5 })); pic.position.set(0, 0.215, 0.018); pic.rotation.x = -0.15; photo.add(pic);
      // close-up hand on the button (only in the insert)
      if (args.hand) { const h = handProp(kit, DAD); h.position.set(0.08, 0.16, 0.12); con.add(h); con.userData.hand = h; }
      const cams = {
        wide: { pos: [3.6, 2.7, -1.9], look: [0, 1.35, 0.9], fov: 50, focus: [0, 1.6, 1.29], aperture: 0.002 },
        dadSide: { pos: [2.0, 1.95, -0.45], look: [0, 1.58, 1.29], fov: 44, aperture: 0.004 },
        dadECU: { pos: [0.9, 2.0, -1.0], look: [0, 1.62, 1.29], fov: 42, push: 0.1, aperture: 0.005 },
        ots: { pos: [1.75, 2.0, 2.3], look: [-0.2, 1.25, -0.2], fov: 44, focus: [0, 1.32, -0.2], aperture: 0.004 },
        mapECU: { pos: [0.05, 1.33, 0.72], look: [0, 1.32, -0.25], fov: 44, dof: false },
        photo: { pos: [-0.62, 1.1, 0.72], look: [-0.95, 0.95, 0.12], fov: 40, focus: [-0.95, 0.95, 0.14], aperture: 0.006 },
        top: { pos: [1.3, 3.1, -0.9], look: [0, 1.45, 1.2], fov: 48, aperture: 0.003 },
        button: { pos: [1.55, 1.2, 0.0], look: [1.12, 0.85, 0.42], fov: 40, focus: [1.12, 0.86, 0.42], aperture: 0.006 },
      };
      const sb = new THREE.Vector3();
      return {
        chars, cams, bloom: 0.55, fill: 0.55, rim: 1.1,
        faces: { c1: 'calm', c2: 'worried' },
        anim: { c1: { pose: 'sit', arms: 'desk', lookAt: [-3.7, 1.6, -0.6] }, c2: { pose: 'sit', arms: 'headset', lookAt: [3.7, 1.6, -0.6] } },
        update(t, local) {
          map.draw(t); main.scr[0].draw(t); main.scr[2].draw(t);
          const on = m >= 1 && Math.floor(t * 3) % 2 === 0;
          alarm.intensity = m === 1 ? (on ? 2.2 : 0.2) : 0;
          glow.color.set(m === 1 && on ? 0xffc8c8 : 0x9cc4ff);
          btnM.emissiveIntensity = 0.3 + 0.15 * Math.sin(t * 6);
          if (con.userData.hand) { const h = con.userData.hand; h.position.y = 0.16 + Math.sin(t * 23) * 0.003 + Math.sin(t * 31) * 0.002 - Math.min(1, local / 2.2) * 0.02; }
          // seat: keep the chair under the sitting hips
          dad.legs[0].getWorldPosition(sb); chair.position.y = 0;
        },
      };
    },

    // ---------------- Car interior, sinking: Lea in the back, mum unconscious at the wheel ----------------
    car(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x06202e);
      scene.fog = new THREE.FogExp2(0x0a3448, 0.09);
      scene.add(new THREE.HemisphereLight(0x3f8fb0, 0x061018, 0.55));
      const moon = new THREE.DirectionalLight(0x7fc4e0, 0.6); moon.position.set(3, 8, -2); moon.castShadow = true; scene.add(moon);
      // car shell (faces -z); scaled to the big-headed characters
      const g = new THREE.Group(); scene.add(g);
      const IN = 0x3a3d44, TRIM = 0x24262b;
      const floor = kit.box(3.0, 0.1, 4.4, 0x1c1d21); floor.position.set(0, -0.05, 0.4); g.add(floor);
      const roof = kit.box(3.0, 0.08, 3.6, 0x55585f, { outline: 0.01 }); roof.position.set(0, 2.55, 0.6); g.add(roof);
      const WB = 1.05, WT = 2.15;
      for (const s of [-1, 1]) {
        const low = kit.box(0.1, WB, 4.4, IN, { outline: 0.01 }); low.position.set(s * 1.5, WB / 2, 0.4); g.add(low);
        const up = kit.box(0.1, 2.6 - WT, 3.6, IN); up.position.set(s * 1.5, (WT + 2.6) / 2, 0.6); g.add(up);
        for (const z of [-1.2, 0.55, 2.4]) { const p = kit.box(0.14, WT - WB, 0.16, TRIM, { outline: 0.02 }); p.position.set(s * 1.48, (WB + WT) / 2, z); g.add(p); }
        const door = kit.box(0.04, 0.5, 1.2, 0x2e3036); door.position.set(s * 1.44, 0.75, -0.3 + (s > 0 ? 1.4 : 0)); g.add(door);
        const handle = kit.box(0.04, 0.05, 0.22, 0x8a8f99); handle.position.set(s * 1.42, 0.95, 1.4); g.add(handle);
      }
      const back = kit.box(3.0, 2.6, 0.1, IN); back.position.set(0, 1.3, 2.65); g.add(back);
      const rwin = kit.box(2.2, 0.7, 0.04, new THREE.MeshStandardMaterial({ color: 0x0d3a50, emissive: 0x0a4560, emissiveIntensity: 0.6 })); rwin.position.set(0, 1.85, 2.59); g.add(rwin);
      const dash = kit.box(3.0, 0.5, 0.7, 0x1e1f23, { outline: 0.02 }); dash.position.set(0, 0.95, -1.75); g.add(dash);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 28), kit.mat(0x15161a)); wheel.position.set(-0.6, 1.35, -1.25); wheel.rotation.x = -0.5; g.add(wheel);
      const ws = kit.box(3.0, 1.1, 0.04, new THREE.MeshStandardMaterial({ color: 0x0b3346, transparent: true, opacity: 0.35, roughness: 0.1 })); ws.position.set(0, 1.75, -1.85); ws.rotation.x = -0.45; g.add(ws);
      const cracks = crackPlane(kit, 1.1, 0.8); cracks.position.set(-0.4, 1.8, -1.82); cracks.rotation.x = -0.45; g.add(cracks);
      // seats
      const seatC = 0x4a4f5a;
      const drv = new THREE.Group(); drv.position.set(-0.6, 0, -0.15); g.add(drv);
      drv.add(at(kit.rbox(0.95, 0.22, 0.85, 0.08, seatC, { outline: 0.02 }), 0, 0.2, 0));
      drv.add(at(kit.rbox(0.95, 1.35, 0.2, 0.08, seatC, { outline: 0.02 }), 0, 0.95, 0.5));
      const bench = new THREE.Group(); bench.position.set(0, 0, 1.75); g.add(bench);
      bench.add(at(kit.rbox(2.8, 0.22, 0.85, 0.08, seatC, { outline: 0.02 }), 0, 0.2, 0));
      bench.add(at(kit.rbox(2.8, 1.25, 0.22, 0.08, seatC, { outline: 0.02 }), 0, 0.9, 0.5));
      const belt = kit.box(0.08, 1.2, 0.02, 0x15161a); belt.position.set(0.6, 1.05, 1.5); belt.rotation.z = 0.55; g.add(belt);
      const chars = {};
      const mom = kit.character(MOM); mom.root.position.set(-0.6, 0.08, -0.15); mom.root.rotation.y = Math.PI; g.add(mom.root); chars.mom = mom;
      const lea = kit.character(LEA); lea.root.position.set(0.6, 0.12, 1.65); lea.root.rotation.y = Math.PI; g.add(lea.root); chars.lea = lea;
      const phone = kit.phoneProp(); phone.scale.setScalar(1.4); lea.hands[1].add(phone); phone.position.set(0, 0.1, 0.02); phone.rotation.set(0, 0, 0);
      const scr = kit.box(0.08, 0.15, 0.005, new THREE.MeshStandardMaterial({ color: 0x1c3a4a, emissive: 0x6fb8e0, emissiveIntensity: 0.25 })); scr.position.set(0, 0, -0.01); phone.add(scr);
      const pl = new THREE.PointLight(0x9fd0ff, 0.5, 1.6, 1.5); pl.position.set(0.55, 1.25, 1.0); g.add(pl);
      // flickering dome light
      const momFill = new THREE.PointLight(0x9fd0ff, 0.9, 2.2, 1.5); momFill.position.set(-0.2, 1.15, -1.1); g.add(momFill);
      const dome = new THREE.PointLight(0xffd9a0, 3.2, 5, 1.4); dome.position.set(0, 2.35, 0.6); g.add(dome);
      const domeM = new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffe0a8, emissiveIntensity: 1 });
      const domeB = kit.box(0.3, 0.04, 0.18, domeM); domeB.position.set(0, 2.5, 0.6); g.add(domeB);
      // water inside the car
      const wM = new THREE.MeshStandardMaterial({ color: 0x1f6b8a, transparent: true, opacity: 0.55, roughness: 0.12, metalness: 0.1, depthWrite: false });
      const water = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1, 4.3), wM); water.renderOrder = 2; g.add(water);
      const sM = new THREE.MeshStandardMaterial({ color: 0x5fb3d0, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3, emissive: 0x0d4a63, emissiveIntensity: 0.5, side: THREE.DoubleSide, depthWrite: false });
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 4.3, 30, 40), sM); surf.rotation.x = -Math.PI / 2; surf.renderOrder = 3; g.add(surf);
      const sp = surf.geometry.attributes.position, base = sp.array.slice();
      const bub = bubbles(kit, 70, [-1.4, 1.4], [-1.7, 2.6], 0.1, 3.5);
      g.add(bub);
      // outside: dark water with drifting particles
      const motes = bubbles(kit, 120, [-6, 6], [-8, 6], -1, 5, 0.025, 0x9fd8ef); scene.add(motes);
      const cams = {
        leaPhone: { pos: [0.0, 1.45, -0.35], look: [0.55, 0.98, 1.58], fov: 48, aperture: 0.004 },
        leaClose: { pos: [0.32, 1.22, 0.12], look: [0.6, 1.06, 1.58], fov: 44, aperture: 0.005 },
        leaECU: { pos: [0.46, 1.17, 0.42], look: [0.6, 1.1, 1.58], fov: 42, aperture: 0.006 },
        momLea: { pos: [0.55, 1.5, -1.72], look: [-0.55, 1.5, -0.4], fov: 64, focus: [-0.6, 1.5, -0.45], aperture: 0.003 },
        waterLine: { pos: [1.35, 0.85, 0.95], look: [0.55, 0.75, 1.62], fov: 50, aperture: 0.003 },
        surface: { pos: [0.36, 0.9, 0.45], look: [0.6, 0.98, 1.58], fov: 44, aperture: 0.005 },
      };
      let level = 0.6;
      return {
        chars, cams, bloom: 0.6, fill: 0.5, rim: 1.2, keySide: -1,
        update(t, local, shot, dur) {
          const w = shot?.water || [0.6, 0.6];
          level = w[0] + (w[1] - w[0]) * Math.min(1, local / Math.max(dur || 1, 0.01));
          water.scale.y = level + 0.1; water.position.set(0, (level - 0.1) / 2, 0.4);
          surf.position.set(0, level, 0.4);
          for (let i = 0; i < sp.count; i++) {
            const x = base[i * 3], y = base[i * 3 + 1];
            sp.setZ(i, Math.sin(x * 4 + t * 2.2) * 0.012 + Math.sin(y * 3.3 - t * 1.7) * 0.01);
          }
          sp.needsUpdate = true; surf.geometry.computeVertexNormals();
          bub.userData.update(t, level); motes.userData.update(t);
          const fl = (Math.sin(t * 37) + Math.sin(t * 13.3) > 1.2) || (t % 2.3 < 0.12) ? 0.15 : 1;
          dome.intensity = 3.2 * fl; domeM.emissiveIntensity = fl;
        },
      };
    },

    // ---------------- Bridge at night: broken railing, the car nose-down in the river ----------------
    bridge(kit, scene) {
      const { THREE } = kit;
      kit.sky(scene, { night: true });
      scene.fog = new THREE.Fog(0x101a30, 18, 70);
      scene.add(new THREE.HemisphereLight(0x4a5f9a, 0x0a0e18, 0.6));
      const moon = new THREE.DirectionalLight(0x9fb4ff, 0.8); moon.position.set(-10, 20, -8); moon.castShadow = true;
      Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60 }); moon.shadow.mapSize.set(2048, 2048); scene.add(moon);
      const river = riverWater(kit, 120, 60); scene.add(river);
      for (const s of [-1, 1]) { const bank = kit.box(120, 2, 14, kit.texMat('grass', 0x22331f)); bank.position.set(0, -0.6, s * 26); scene.add(bank); }
      // bridge deck along x, 5 m above the water
      const deck = kit.box(60, 0.6, 5, kit.texMat('asphalt', 0x3c3f46)); deck.position.set(0, 5, -6); scene.add(deck);
      const under = kit.box(60, 0.8, 5.2, 0x5a5e66, { outline: 0.005 }); under.position.set(0, 4.4, -6); scene.add(under);
      for (const x of [-18, 0.5, 18]) { const p = kit.box(1.4, 5, 3, 0x6a6e76, { outline: 0.01 }); p.position.set(x + 9, 1.9, -6); scene.add(p); }
      // railing on the river side (z = -3.6) with a torn gap around x = 0
      const railM = 0xb8bec8;
      for (let x = -30; x <= 30; x += 1.5) {
        if (Math.abs(x) < 2.2) continue;
        const post = kit.box(0.12, 1.1, 0.12, railM, { outline: 0.03 }); post.position.set(x, 5.85, -3.65); scene.add(post);
      }
      for (const [a, b] of [[-30, -2.2], [2.2, 30]]) for (const y of [6.3, 5.85]) { const r = kit.box(b - a, 0.1, 0.1, railM, { outline: 0.02 }); r.position.set((a + b) / 2, y, -3.65); scene.add(r); }
      const bent = kit.box(2.6, 0.1, 0.1, railM, { outline: 0.02 }); bent.position.set(2.6, 5.6, -2.6); bent.rotation.set(0.3, 0.9, -0.5); scene.add(bent);
      const bent2 = kit.box(2.0, 0.1, 0.1, railM, { outline: 0.02 }); bent2.position.set(-2.6, 5.3, -2.9); bent2.rotation.set(-0.2, -0.8, 0.7); scene.add(bent2);
      for (const x of [-14, 6, 22]) { const l = kit.streetLamp({ on: true }); l.position.set(x, 5.3, -8.2); l.rotation.y = -Math.PI / 2; scene.add(l); }
      // the car: nose down in the water, rear sticking out, hazard lights
      const car = kit.car({ color: 0x8a2f3a, tail: true }); car.scale.setScalar(1.6);
      const cg = new THREE.Group(); cg.position.set(0.3, -0.4, -0.2); cg.rotation.set(0, 0.25, 0); scene.add(cg);
      car.rotation.x = 0.72; car.position.set(0, 0, 0); cg.add(car);
      const hz = [];
      for (const s of [-1, 1]) { const l = new THREE.PointLight(0xffa020, 0, 6, 1.5); l.position.set(s * 1.3, 3.2, -2.4); cg.add(l); hz.push(l); }
      const ripples = rippleRings(kit, 5); ripples.position.set(0.3, 0.02, 0.6); scene.add(ripples);
      const bub = bubbles(kit, 40, [-1.5, 2.0], [-0.6, 1.8], -0.2, 0.25, 0.06, 0xbfe8ff); scene.add(bub);
      return {
        chars: {}, bloom: 0.7, fill: 0.6,
        cams: {
          wide: { pos: [7, 1.8, 10.5], look: [0.3, 2.0, -1], fov: 46, push: 0.08, aperture: 0.002 },
          down: { pos: [1.6, 8.4, -4.6], look: [0.4, 0.2, 1.2], fov: 52, aperture: 0.002 },
        },
        update(t) {
          river.userData.update(t); ripples.userData.update(t); bub.userData.update(t, 0.05);
          const on = Math.floor(t * 1.6) % 2 === 0; hz.forEach(l => l.intensity = on ? 5 : 0);
        },
      };
    },

    // ---------------- Under water: the car sinking, headlights into the murk ----------------
    under(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x041824);
      scene.fog = new THREE.FogExp2(0x062a3a, 0.075);
      scene.add(new THREE.HemisphereLight(0x3f9fc0, 0x02080c, 0.7));
      const sun = new THREE.DirectionalLight(0x9fe0ff, 0.9); sun.position.set(2, 12, 3); sun.castShadow = true; scene.add(sun);
      const car = kit.car({ color: 0x8a2f3a, headlights: true }); car.scale.setScalar(1.6);
      const cg = new THREE.Group(); cg.position.set(0, 3.0, 0); scene.add(cg);
      car.rotation.x = 0.55; cg.add(car);
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 40, 40), new THREE.MeshStandardMaterial({ color: 0x2f8fb0, emissive: 0x1a6f90, emissiveIntensity: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      surf.rotation.x = -Math.PI / 2; surf.position.y = 8.5; scene.add(surf);
      const bed = kit.box(80, 0.4, 80, 0x1a2a22); bed.position.y = -2.2; scene.add(bed);
      for (let i = 0; i < 26; i++) { const r = kit.sph(0.3 + Math.random() * 0.7, 0x243a30); r.position.set((Math.random() - 0.5) * 30, -2, (Math.random() - 0.5) * 30 - 6); r.scale.y = 0.5; scene.add(r); }
      // light shafts from the surface
      const rays = [];
      for (let i = 0; i < 6; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(1.2 + Math.random(), 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        c.position.set(-6 + i * 2.6, 2, -4 - (i % 3) * 3); c.rotation.z = 0.15; scene.add(c); rays.push(c);
      }
      const bub = bubbles(kit, 90, [-2.5, 2.5], [-4, 4], 3.5, 8.5, 0.06, 0xd8f4ff); scene.add(bub);
      const motes = bubbles(kit, 160, [-12, 12], [-12, 10], -1, 8, 0.025, 0x8fc8d8); scene.add(motes);
      return {
        chars: {}, bloom: 0.75, fill: 0.45,
        cams: {
          car: { pos: [6.5, 4.6, 8.5], look: [0, 3.4, 0.5], fov: 50, aperture: 0.002 },
          side: { pos: [-8.5, 3.6, 4.5], look: [0, 3.6, 0], fov: 48, aperture: 0.002 },
        },
        update(t, local) {
          cg.position.y = 3.0 - local * 0.15; cg.rotation.z = Math.sin(t * 0.6) * 0.03;
          bub.userData.update(t, 8.5); motes.userData.update(t);
          rays.forEach((r, i) => r.material.opacity = 0.045 + 0.025 * Math.sin(t * 0.9 + i * 1.7));
        },
      };
    },

    // ---------------- School bus on its side, burning, children behind the windscreen ----------------
    bus(kit, scene) {
      const { THREE } = kit;
      kit.sky(scene, { night: true });
      scene.fog = new THREE.Fog(0x1a1420, 20, 70);
      scene.add(new THREE.HemisphereLight(0x50608f, 0x140c0a, 0.45));
      const moon = new THREE.DirectionalLight(0x8fa2ff, 0.4); moon.position.set(-10, 18, 10); scene.add(moon);
      kit.street(scene, { len: 120, night: true, z: 0, width: 12 });
      for (const [x, z] of [[-16, -12], [-8, -14], [6, -13], [15, -12], [-20, 10], [18, 11]]) { const tr = kit.tree({ h: 5, color: 0x203a22 }); tr.position.set(x, 0, z); scene.add(tr); }
      const rail = kit.box(30, 0.35, 0.15, 0x9aa0aa, { outline: 0.02 }); rail.position.set(-12, 0.75, -6.8); scene.add(rail);
      const railB = kit.box(6, 0.35, 0.15, 0x9aa0aa, { outline: 0.02 }); railB.position.set(5.5, 0.6, -5.6); railB.rotation.set(0.2, -0.6, 0.15); scene.add(railB);
      // bus: length 15 along x, lying on its right side: local +y (roof) faces the camera (+z)
      const BL = 15, BW = 5.4, BH = 6.4;
      const bus = new THREE.Group(); scene.add(bus);
      const body = new THREE.Group(); body.rotation.x = -Math.PI / 2; body.position.set(0, BW / 2, 5.0); bus.add(body);
      const yel = kit.mat(0xf2b01e, { roughness: 0.5 });
      const sooty = kit.mat(0x2a2420, { roughness: 0.9 });
      // body built in bus space: x along length, y up (roof), z across (left side = -z faces the sky after tipping)
      const sideM = yel;
      const floorB = kit.box(BL, 0.2, BW, 0x30333a, { outline: 0.01 }); floorB.position.set(0, 0.7, 0); body.add(floorB);
      const chassis = kit.box(BL - 1.2, 0.3, BW - 0.8, 0x1e2024, { outline: 0.01 }); chassis.position.set(0, 0.5, 0); body.add(chassis);
      for (const x of [-BL / 2 + 2.5, BL / 2 - 2.5]) { const ax = kit.cyl(0.15, 0.15, BW + 0.2, 0x2a2c30); ax.rotation.x = Math.PI / 2; ax.position.set(x, 0.55, 0); body.add(ax); }
      const tank = kit.box(2.2, 0.35, 1.2, 0x34373d, { outline: 0.02 }); tank.position.set(-1, 0.32, 1.2); body.add(tank);
      const exh = kit.cyl(0.12, 0.12, 4, 0x55585e); exh.rotation.z = Math.PI / 2; exh.position.set(-4.5, 0.35, -1.6); body.add(exh);
      const roof = kit.box(BL, 0.25, BW, sideM, { outline: 0.01 }); roof.position.set(0, BH, 0); body.add(roof);
      const skirt = kit.box(BL, 1.3, BW, sideM, { outline: 0.01 }); skirt.position.set(0, 1.4, 0); body.add(skirt);
      const stripe = kit.box(BL + 0.02, 0.25, BW + 0.02, 0x1a1a1a); stripe.position.set(0, 2.1, 0); body.add(stripe);
      for (const s of [-1, 1]) {
        const top = kit.box(BL, 1.0, 0.15, sideM, { outline: 0.01 }); top.position.set(0, BH - 0.6, s * BW / 2); body.add(top);
        for (let i = 0; i <= 6; i++) { const p = kit.box(0.35, BH - 3.4, 0.16, sideM); p.position.set(-BL / 2 + 0.3 + i * (BL - 0.6) / 6, (2.2 + BH - 1.1) / 2, s * BW / 2); body.add(p); }
        const glass = kit.box(BL - 0.4, BH - 3.4, 0.05, new THREE.MeshStandardMaterial({ color: 0x251a14, emissive: 0xff6a1a, emissiveIntensity: s > 0 ? 0.55 : 0.2, roughness: 0.2 }));
        glass.position.set(0, (2.2 + BH - 1.1) / 2, s * (BW / 2 - 0.03)); body.add(glass);
      }
      // rear (engine, burning) closed; front with a big windscreen we can see through
      const rear = kit.box(0.2, BH - 0.6, BW, sooty, { outline: 0.01 }); rear.position.set(-BL / 2, BH / 2 + 0.3, 0); body.add(rear);
      const fr = kit.box(0.25, 1.6, BW, sideM, { outline: 0.01 }); fr.position.set(BL / 2, 1.4, 0); body.add(fr);
      const frTop = kit.box(0.25, 0.6, BW, sideM); frTop.position.set(BL / 2, BH - 0.2, 0); body.add(frTop);
      for (const z of [-BW / 2 + 0.15, 0, BW / 2 - 0.15]) { const p = kit.box(0.26, BH - 2.6, 0.25, sideM); p.position.set(BL / 2, BH / 2 + 0.6, z); body.add(p); }
      const ws = kit.box(0.04, BH - 2.6, BW - 0.3, new THREE.MeshStandardMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false })); ws.position.set(BL / 2 + 0.05, BH / 2 + 0.6, 0); body.add(ws);
      const cr = crackPlane(kit, 2.2, 1.7); cr.material.opacity = 0.55; cr.position.set(BL / 2 + 0.08, BH / 2 + 1.6, -1.5); cr.rotation.y = Math.PI / 2; body.add(cr);
      const sign = label(kit, 'SCHULBUS', 2.6, 0.55, '#111', '#f2d230'); sign.position.set(BL / 2 + 0.14, BH - 0.2, 0); sign.rotation.y = Math.PI / 2; body.add(sign);
      for (const s of [-1, 1]) { const hl = kit.box(0.06, 0.35, 0.6, new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 1.8 })); hl.position.set(BL / 2 + 0.14, 1.2, s * (BW / 2 - 0.6)); body.add(hl); }
      for (const [x, z] of [[-BL / 2 + 2.5, 1], [BL / 2 - 2.5, 1], [-BL / 2 + 2.5, -1], [BL / 2 - 2.5, -1]]) {
        const w = kit.cyl(0.95, 0.95, 0.6, 0x151515, { outline: 0.03 }, 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.6, z * (BW / 2 + 0.1)); body.add(w);
      }
      // interior warm fire light + kids standing on the (now floor) right side wall, looking out of the windscreen
      const inLight = new THREE.PointLight(0xff7a2a, 10, 14, 1.4); inLight.position.set(3.5, 2.6, 1.2); bus.add(inLight);
      const kidL = new THREE.PointLight(0xffc48a, 6, 6, 1.5); kidL.position.set(8.6, 2.2, 1.2); bus.add(kidL);
      const chars = {};
      const kp = [[6.7, -0.25, -0.15], [6.3, 0.7, 0.1], [6.6, 1.65, 0.1], [5.9, 2.6, 0.3]];
      KIDS.forEach((cfg, i) => { const c = kit.character(cfg); const [x, z, r] = kp[i]; c.root.position.set(x, 0.12, z); c.root.rotation.y = Math.PI / 2 + r; scene.add(c.root); chars['k' + i] = c; });
      // fire at the rear and out of the upper (sky-facing) windows
      const fire = flames(kit, [
        [-7.3, 0.4, 1.0, 2.0], [-7.2, 2.4, 3.0, 2.2], [-5.5, 5.3, 1.0, 2.4], [-3.2, 5.3, 2.2, 2.0], [-0.8, 5.3, 0.8, 1.4], [-6.0, 5.3, -0.5, 1.8],
      ]);
      scene.add(fire);
      const smoke = smokeCol(kit, [-5, 7, 1]); scene.add(smoke);
      const sparks = bubbles(kit, 80, [-8.5, -0.5], [-1, 3], 5, 16, 0.035, 0xffb060, true); scene.add(sparks);
      const front = new THREE.PointLight(0xff8a3a, 10, 18, 1.3); front.position.set(10, 3, 7); scene.add(front);
      const glowL = new THREE.PointLight(0xff6a1a, 30, 26, 1.3); glowL.position.set(-5, 7, 6); scene.add(glowL);
      return {
        chars, bloom: 0.8, fill: 0.55, rim: 1.3, keySide: -1,
        cams: {
          wide: { pos: [20, 4, 5], look: [0, 2.7, 1.5], fov: 48, push: 0.08, aperture: 0.0015 },
          wide2: { pos: [-16, 6, 14], look: [-2, 3, 1.5], fov: 50, push: 0.08, aperture: 0.0015 },
          low: { pos: [13, 0.7, 6.5], look: [4, 3.0, 1.5], fov: 54, aperture: 0.002 },
          flames: { pos: [3, 9, 12], look: [-4.5, 6, 1], fov: 46, aperture: 0.002 },
          kids: { pos: [11.2, 1.5, 1.2], look: [6.4, 1.15, 1.2], fov: 46, focus: [6.5, 1.15, 1.2], aperture: 0.004 },
        },
        update(t) {
          fire.userData.update(t); smoke.userData.update(t); sparks.userData.update(t, 16);
          const f = 0.75 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29 + 1);
          glowL.intensity = 30 * f; inLight.intensity = 10 * (0.8 + 0.2 * Math.sin(t * 23));
        },
      };
    },

    // ---------------- Flash: Lea on a summer day ----------------
    flash(kit, scene) {
      const { THREE } = kit;
      kit.sky(scene, { top: 0x6fb0ec, bottom: 0xf6e7c8 });
      scene.add(new THREE.HemisphereLight(0xe8f0ff, 0x6b5a4a, 1.1));
      const sun = new THREE.DirectionalLight(0xffe2b0, 2.4); sun.position.set(-8, 14, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
      const grass = kit.box(80, 0.2, 80, kit.texMat('grass', 0x5f9a45)); grass.position.y = -0.1; scene.add(grass);
      for (const [x, z] of [[-5, -7], [4, -9], [9, -5], [-10, -3]]) { const tr = kit.tree({ h: 4 }); tr.position.set(x, 0, z); scene.add(tr); }
      const lea = kit.character(LEA); scene.add(lea.root);
      const kite = kit.box(0.6, 0.6, 0.02, 0xe03131, { outline: 0.04 }); kite.position.set(1.4, 4.2, -2); kite.rotation.z = Math.PI / 4; scene.add(kite);
      return {
        chars: { lea }, bloom: 0.45, fill: 0.9,
        cams: { lea: { pos: [0.6, 1.4, 2.6], look: [0, 1.15, 0], fov: 46, aperture: 0.004 } },
      };
    },
  },
};

// ---------------------------------------------------------------- helpers
function at(o, x, y, z, ry = 0, rx = 0) { o.position.set(x, y, z); o.rotation.y = ry; if (rx) o.rotation.x = rx; return o; }

function canvasTex(kit, w, h) {
  const { THREE } = kit;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return { c, g: c.getContext('2d'), tex };
}

function label(kit, text, w, h, fg = '#fff', bg = null) {
  const { THREE } = kit;
  const { g, tex } = canvasTex(kit, 512, Math.round(512 * h / w));
  const H = Math.round(512 * h / w);
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 512, H); }
  g.fillStyle = fg; g.font = `900 ${Math.round(H * 0.72)}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, H / 2 + 2);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: !bg, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
}

// control-room map: river, the bridge (blue pin), later the bus (red pin), your one team (green) in between
function mapScreen(kit, m, W = 840, H = 500) {
  const s = canvasTex(kit, W, H);
  s.draw = (t) => {
    const g = s.g, k = W / 840;
    g.fillStyle = '#0a1424'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1b2c48'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 40 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 40 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = '#1f5a8a'; g.lineWidth = 46 * k; g.beginPath(); g.moveTo(-20, 120 * k); g.bezierCurveTo(260 * k, 80 * k, 330 * k, 330 * k, 860 * k, 300 * k); g.stroke();
    g.strokeStyle = '#3a4a66'; g.lineWidth = 12 * k;
    for (const [a, b, c, d] of [[180, 0, 200, 500], [0, 400, 840, 380], [520, 0, 560, 500], [0, 220, 840, 200]]) { g.beginPath(); g.moveTo(a * k, b * k); g.lineTo(c * k, d * k); g.stroke(); }
    const pin = (x, y, col, txt, blink) => {
      const on = !blink || Math.floor(t * 3) % 2 === 0;
      const r = (14 + 10 * ((t * 1.2) % 1)) * k;
      g.strokeStyle = col; g.globalAlpha = 1 - ((t * 1.2) % 1); g.lineWidth = 4 * k; g.beginPath(); g.arc(x * k, y * k, r * 2, 0, 7); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = on ? col : '#333'; g.beginPath(); g.arc(x * k, y * k, 14 * k, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = `900 ${26 * k}px Nunito, sans-serif`; g.fillText(txt, x * k + 24 * k, y * k - 14 * k);
    };
    pin(190, 165, '#4c86ff', 'BRÜCKE', false);
    if (m >= 1) pin(610, 395, '#ff4d4d', 'BUS · 14 KINDER', true);
    if (m >= 2) {
      g.setLineDash([14 * k, 10 * k]); g.lineWidth = 5 * k;
      g.strokeStyle = '#4c86ff'; g.beginPath(); g.moveTo(400 * k, 250 * k); g.lineTo(190 * k, 165 * k); g.stroke();
      g.strokeStyle = '#ff4d4d'; g.beginPath(); g.moveTo(400 * k, 250 * k); g.lineTo(610 * k, 395 * k); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#30a46c'; g.fillRect(380 * k, 232 * k, 40 * k, 36 * k); g.fillStyle = '#fff'; g.font = `900 ${22 * k}px Nunito, sans-serif`; g.fillText('RTW 1', 372 * k, 300 * k);
    }
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `800 ${20 * k}px Nunito, sans-serif`; g.fillText('EINSATZKARTE', 18 * k, 30 * k);
    s.tex.needsUpdate = true;
  };
  s.draw(0);
  return s;
}
function callList(kit, m) {
  const s = canvasTex(kit, 420, 250);
  s.draw = (t) => {
    const g = s.g; g.fillStyle = '#0d1626'; g.fillRect(0, 0, 420, 250);
    g.font = '900 22px Nunito, sans-serif'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('ANRUFE', 14, 30);
    const row = (y, col, txt, on = true) => { g.fillStyle = on ? col : '#222'; g.fillRect(14, y, 392, 46); g.fillStyle = '#fff'; g.font = '900 24px Nunito, sans-serif'; g.fillText(txt, 26, y + 31); };
    row(50, '#1f7a4c', 'L1  112  ● AKTIV');
    if (m >= 1) row(108, '#b3262b', 'L2  112  ● WARTET', Math.floor(t * 3) % 2 === 0);
    s.tex.needsUpdate = true;
  };
  s.draw(0); return s;
}
function radioScreen(kit, m) {
  const s = canvasTex(kit, 420, 250);
  s.draw = (t) => {
    const g = s.g; g.fillStyle = '#0d1626'; g.fillRect(0, 0, 420, 250);
    g.font = '900 22px Nunito, sans-serif'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('FUNK · TEAMS', 14, 30);
    g.fillStyle = '#1f7a4c'; g.fillRect(14, 50, 392, 46); g.fillStyle = '#fff'; g.font = '900 24px Nunito, sans-serif'; g.fillText('RTW 1   FREI', 26, 81);
    for (let i = 0; i < 3; i++) { g.fillStyle = '#2a2f3a'; g.fillRect(14, 108 + i * 44, 392, 36); g.fillStyle = '#8a93a6'; g.font = '800 20px Nunito, sans-serif'; g.fillText(`RTW ${i + 2}   IM EINSATZ`, 26, 133 + i * 44); }
    s.tex.needsUpdate = true;
  };
  s.draw(0); return s;
}
function filler(kit, seed) {
  const s = canvasTex(kit, 420, 250);
  const g = s.g; g.fillStyle = '#0d1626'; g.fillRect(0, 0, 420, 250);
  for (let i = 0; i < 7; i++) { g.fillStyle = ['#1f3a5f', '#2a2f3a', '#1f7a4c'][(i + Math.floor(Math.abs(seed))) % 3]; g.fillRect(14, 16 + i * 32, 140 + ((i * 97 + seed * 31) % 240), 22); }
  s.draw = () => {}; return s;
}
function leaPhoto(kit) {
  const { tex, g } = canvasTex(kit, 280, 360);
  const sky = g.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, '#7fbdf0'); sky.addColorStop(1, '#f6e7c8'); g.fillStyle = sky; g.fillRect(0, 0, 280, 360);
  g.fillStyle = '#5f9a45'; g.fillRect(0, 270, 280, 90);
  g.fillStyle = '#f0a640'; g.beginPath(); g.ellipse(140, 330, 80, 70, 0, 0, 7); g.fill();
  g.fillStyle = '#6b4226'; for (const x of [62, 218]) { g.beginPath(); g.arc(x, 170, 30, 0, 7); g.fill(); }
  g.beginPath(); g.arc(140, 165, 86, 0, 7); g.fill();
  g.fillStyle = '#f4cfb0'; g.beginPath(); g.arc(140, 180, 78, 0, 7); g.fill();
  g.fillStyle = '#6b4226'; g.beginPath(); g.ellipse(140, 120, 80, 36, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#222'; for (const x of [112, 168]) { g.beginPath(); g.ellipse(x, 178, 8, 11, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#8a2a2a'; g.lineWidth = 6; g.beginPath(); g.arc(140, 200, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = 'rgba(240,120,120,.45)'; for (const x of [92, 188]) { g.beginPath(); g.arc(x, 205, 13, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.font = '900 30px Nunito, sans-serif'; g.fillText('Lea ♥ 9', 18, 345);
  return tex;
}

function headset(kit, ch) {
  const { THREE } = kit;
  const R = 0.56, c = 0x1a1c22;
  const band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.06, 0.035, 8, 32, Math.PI), kit.mat(c)); band.position.set(0, 0.02, -0.04); ch.head.add(band);
  for (const s of [-1, 1]) { const cup = kit.cyl(0.17, 0.17, 0.1, c, { outline: 0.05 }); cup.rotation.z = Math.PI / 2; cup.position.set(s * R * 1.04, -0.02, -0.02); ch.head.add(cup); }
  const boom = kit.cap(0.022, 0.5, c); boom.position.set(-R * 0.86, -0.25, 0.3); boom.rotation.set(1.05, 0, 0.35); ch.head.add(boom);
  const mic = kit.sph(0.05, 0x2a2c33, { outline: 0.06 }); mic.position.set(-R * 0.62, -0.38, 0.55); ch.head.add(mic);
}

function officeChair(kit, col) {
  const { THREE } = kit;
  const g = new THREE.Group();
  g.add(at(kit.rbox(0.9, 0.14, 0.85, 0.06, col, { outline: 0.02 }), 0, 0.2, 0));
  g.add(at(kit.rbox(0.85, 1.25, 0.14, 0.06, col, { outline: 0.02 }), 0, 0.95, -0.42));
  return g;
}

// a hand + sleeve resting over the red button (close-up insert): index finger extended
function handProp(kit, cfg) {
  const { THREE } = kit;
  const g = new THREE.Group();
  const sk = 0xc98e66;
  const palm = kit.sph(0.1, sk, { outline: 0.06 }); palm.scale.set(1.0, 0.55, 1.2); palm.position.set(0, 0.03, 0.12); g.add(palm);
  const finger = kit.cap(0.028, 0.13, sk, { outline: 0.1 }); finger.rotation.x = Math.PI / 2 - 0.4; finger.position.set(0, -0.01, -0.03); g.add(finger);
  for (const x of [-0.05, 0.04, 0.08]) { const f = kit.cap(0.026, 0.05, sk, { outline: 0.1 }); f.rotation.x = Math.PI / 2 + 0.9; f.position.set(x, -0.0, 0.02); g.add(f); }
  const thumb = kit.cap(0.028, 0.06, sk, { outline: 0.1 }); thumb.position.set(-0.09, 0.0, 0.09); thumb.rotation.set(1.2, 0, 0.8); g.add(thumb);
  const cuff = kit.cyl(0.085, 0.085, 0.07, cfg.shirt); cuff.rotation.x = Math.PI / 2 - 0.25; cuff.position.set(0, 0.06, 0.26); g.add(cuff);
  const sleeve = kit.cap(0.09, 0.7, cfg.shirt, { outline: 0.04 }); sleeve.rotation.x = Math.PI / 2 - 0.3; sleeve.position.set(0.02, 0.2, 0.7); g.add(sleeve);
  return g;
}

function crackPlane(kit, w, h) {
  const { THREE } = kit;
  const { g, tex } = canvasTex(kit, 512, 384);
  g.strokeStyle = 'rgba(230,240,255,.75)'; g.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(300, 170); let x = 300, y = 170; const a = i * 0.45; for (let k = 0; k < 5; k++) { x += Math.cos(a + (k % 2 ? 0.3 : -0.3)) * 50; y += Math.sin(a + (k % 2 ? 0.3 : -0.3)) * 40; g.lineTo(x, y); } g.stroke(); }
  for (const r of [30, 60]) { g.beginPath(); g.arc(300, 170, r, 0, 7); g.stroke(); }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
}

// rising particles: bubbles (water), drifting motes, or sparks (glow = additive)
function bubbles(kit, n, xr, zr, y0, y1, r = 0.04, color = 0xcff0ff, glow = false) {
  const { THREE } = kit;
  const geo = new THREE.SphereGeometry(1, 8, 6);
  const m = glow ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    : new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2, emissive: color, emissiveIntensity: 0.25, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false;
  const seeds = Array.from({ length: n }, () => [xr[0] + Math.random() * (xr[1] - xr[0]), zr[0] + Math.random() * (zr[1] - zr[0]), Math.random(), r * (0.4 + Math.random()), 0.4 + Math.random()]);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  im.userData.update = (t, top = y1) => {
    const H = Math.max(0.05, top - y0);
    seeds.forEach(([x, z, ph, rr, sp], i) => {
      const u = (ph + t * sp * (glow ? 0.12 : 0.18)) % 1;
      p.set(x + Math.sin(t * 2 + i) * 0.05, y0 + u * H, z + Math.cos(t * 1.7 + i) * 0.05);
      sc.setScalar(rr * (glow ? 1 - u : 1)); M.compose(p, q, sc); im.setMatrixAt(i, M);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  im.userData.update(0);
  return im;
}

function flames(kit, spots) {
  const { THREE } = kit;
  const g = new THREE.Group(); const parts = [];
  const mk = (col, op) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const outer = mk(0xff5a14, 0.32), mid = mk(0xff9a2a, 0.36), core = mk(0xffe07a, 0.42);
  spots.forEach(([x, y, z, s], j) => {
    for (let i = 0; i < 6; i++) {
      for (const [mt, k] of [[outer, 1], [mid, 0.7], [core, 0.4]]) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.35 * s * k, 1.6 * s * k, 10, 1, true), mt);
        const ox = (Math.random() - 0.5) * s * 0.9, oz = (Math.random() - 0.5) * s * 0.9;
        c.position.set(x + ox, y + 0.8 * s * k, z + oz); g.add(c); parts.push([c, Math.random() * 6, 0.8 * s * k, y, s * k]);
      }
    }
  });
  g.userData.update = (t) => parts.forEach(([c, ph, hy, y, s]) => {
    const f = 0.75 + 0.25 * Math.sin(t * 13 + ph) + 0.15 * Math.sin(t * 27 + ph * 2);
    c.scale.set(1 + 0.1 * Math.sin(t * 9 + ph), f, 1 + 0.1 * Math.cos(t * 11 + ph)); c.position.y = y + hy * f;
    c.rotation.y = t * 0.5 + ph;
  });
  return g;
}
function smokeCol(kit, [x, y, z]) {
  const { THREE } = kit;
  const g = new THREE.Group(); const parts = [];
  for (let i = 0; i < 28; i++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x1c1a1c, transparent: true, opacity: 0.55, roughness: 1, depthWrite: false });
    const s = kit.sph(1, m); g.add(s); parts.push([s, Math.random(), (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3]);
  }
  g.userData.update = (t) => parts.forEach(([s, ph, ox, oz]) => {
    const u = (ph + t * 0.07) % 1;
    s.position.set(x + ox + u * 4, y + u * 14, z + oz - u * 2); s.scale.setScalar(1 + u * 3.5); s.material.opacity = 0.6 * (1 - u) * Math.min(1, u * 6);
  });
  g.userData.update(0);
  return g;
}
function riverWater(kit, w, d) {
  const { THREE } = kit;
  const geo = new THREE.PlaneGeometry(w, d, 120, 60);
  const m = new THREE.MeshStandardMaterial({ color: 0x0f2a40, roughness: 0.18, metalness: 0.5 });
  const mesh = new THREE.Mesh(geo, m); mesh.rotation.x = -Math.PI / 2; mesh.receiveShadow = true;
  const p = geo.attributes.position, b = p.array.slice();
  mesh.userData.update = (t) => { for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; p.setZ(i, Math.sin(x * 0.5 + t * 1.2) * 0.06 + Math.sin(y * 0.7 - t * 0.9) * 0.05); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return mesh;
}
function rippleRings(kit, n) {
  const { THREE } = kit;
  const g = new THREE.Group(); const rs = [];
  for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.4, depthWrite: false })); r.rotation.x = -Math.PI / 2; g.add(r); rs.push(r); }
  g.userData.update = (t) => rs.forEach((r, i) => { const u = (t * 0.35 + i / n) % 1; r.scale.setScalar(2 + u * 6); r.material.opacity = 0.14 * (1 - u); });
  return g;
}
