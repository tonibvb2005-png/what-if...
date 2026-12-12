// Folge 02 – "Fahrerflucht"
// Dein Sohn hat betrunken ein Kind angefahren. Die Polizei steht vor der Tür. Er schüttelt den Kopf.

const YOU = { skin: 'mid', hair: 'short', hairColor: 0x3b2619, shirt: 0x5b6f8f, pants: 0x3a4257, seed: 1.3 };
const SON = { skin: 'light', hair: 'short', hoodie: true, hairColor: 0x17110d, shirt: 0xb23a3a, pants: 0x262b36, shoes: 0x1c1c1c, seed: 4.1 };
const MIA = { skin: 'light', hair: 'pigtails', tee: true, noBelt: true, hairColor: 0x7a4a26, shirt: 0xf29bc0, pants: 0x6fa8dc, shoes: 0xf2f2f2, scale: 0.56, tie: 0xffd23f, seed: 2.7 };
const MOM = { skin: 'light', hair: 'long', sweater: true, hairColor: 0xc99a52, shirt: 0x7fb6a0, pants: 0x3c4a63, seed: 0.6 };
const COP = { skin: 'tan', hat: 'police', shirt: 0x2c4a7a, pants: 0x1f2c45, shoes: 0x141414, vest: 0x1b2d4f, seed: 3.3 };

const LABELS = {
  labels: {
    top: { title: 'LÜGEN', sub: 'Mias Mutter erfährt es nie', color: '#e03131', delay: 0.05 },
    bottom: { title: 'AUSLIEFERN', sub: 'dein Sohn: 10 Jahre Haft', color: '#2a5bd7', delay: 1.0 },
  },
  pill: { text: '+ Folgen für Teil 2', delay: 2.0 },
};

export default {
  id: '02_fahrerflucht',
  title: 'Fahrerflucht',
  voice: 'de-DE-ConradNeural',
  rate: '+16%',
  music: { off: true, mood: 'tense', bpm: 68 }, // no music: the sad TikTok sound is added in the app
  lines: [
    { text: 'Dein Sohn hat letzte Nacht ein Kind angefahren.', shots: [
      { setup: 'world', args: { v: 'car' }, cam: 'carFront', move: ['pushIn', 'handheld'], punch: true, sfx: ['boom'] },
      { at: 5, setup: 'world', args: { v: 'talk' }, cam: 'sonClose', move: 'slowPush', whip: 'right', faces: { son: 'scared' }, anim: { son: { shiver: 1, arms: 'cross', lookAt: 'you' } } },
    ] },
    { text: 'Und ist einfach weitergefahren.', shots: [
      { setup: 'world', args: { v: 'drive' }, cam: 'drive', grade: 'cold', whip: 'left', sfx: 'car' },
    ] },
    { text: 'Um drei Uhr hörst du die Haustür.', shots: [
      { setup: 'world', args: { v: 'return' }, cam: 'hallDoor', move: ['slowPush', 'handheld'], sfx: [{ type: 'creak', delay: 0.05 }, { type: 'rain', delay: 0.15, gain: 0.8 }], overlay: { clock: { text: '03:12', delay: 0.1 } },
        anim: { son: { pose: 'walk', path: { from: [-2.0, 0, -6.4], to: [-2.0, 0, -3.6] }, pathStart: 0.5, pathDur: 1.8, shiver: 0.5 } }, faces: { son: 'scared' } },
    ] },
    { text: 'Er ist klatschnass. Er zittert.', shots: [
      { setup: 'world', args: { v: 'talk' }, cam: 'sonBody', move: 'tiltUp', whip: 'in', faces: { son: 'scared' }, anim: { son: { shiver: 1, arms: 'cross', lookAt: 'you', headDown: 0.15 } } },
      { at: 3, setup: 'world', args: { v: 'talk' }, cam: 'sonHands', move: ['snap', 'handheld'], faces: { son: { preset: 'scared', look: [0.3, 0.4] } }, anim: { son: { shiver: 1.6, arms: 'cross', headDown: 0.25 } } },
    ] },
    { text: 'Die Stoßstange ist eingedrückt. Am Scheinwerfer: Blut.', shots: [
      { setup: 'world', args: { v: 'car' }, cam: 'carSide', move: 'truckL', whip: 'right' },
      { at: 3, setup: 'world', args: { v: 'car' }, cam: 'carFront', move: ['snap', 'pushIn'] },
      { at: 4, setup: 'world', args: { v: 'car' }, cam: 'carBlood', move: ['snap', 'pushIn'], punch: true, sfx: 'thud' },
    ] },
    { text: 'Er flüstert:', shots: [
      { setup: 'world', args: { v: 'talk' }, cam: 'sonECU', move: 'slowPush', faces: { son: [{ preset: 'scared' }, { at: 0.4, preset: 'cry' }] }, anim: { son: { shiver: 0.6, lookAt: 'you' } } },
    ] },
    { text: 'Papa, ich hatte getrunken. Bitte. Die sperren mich zehn Jahre weg.', shots: [
      { setup: 'world', args: { v: 'talk' }, cam: 'sonClose', move: 'orbitL', talk: 'son', faces: { son: 'plead' }, anim: { son: { arms: 'plead', lookAt: 'you', shiver: 0.4 } } },
      { at: 4, setup: 'world', args: { v: 'talk' }, cam: 'sonHands', move: 'snap', talk: 'son', faces: { son: 'plead' }, anim: { son: { arms: 'plead', lookAt: 'you', shiver: 0.4 } } },
      { at: 5, setup: 'world', args: { v: 'talk' }, cam: 'youClose', move: 'snap', rack: { from: 'son', at: 0.1, dur: 0.5 }, faces: { you: [{ preset: 'shock' }, { at: 0.8, preset: 'numb', blend: 0.6 }] }, anim: { you: { lookAt: 'son' } } },
      { at: 9, setup: 'world', args: { v: 'talk' }, cam: 'sonECU', move: 'pushIn', talk: 'son', faces: { son: { preset: 'plead', tearBoth: true } }, anim: { son: { arms: 'plead', lookAt: 'you' } } },
    ] },
    { text: 'Am Morgen: Blaulicht vor dem Nachbarhaus.', shots: [
      { setup: 'world', args: { v: 'morning' }, cam: 'window', move: 'pushIn', whip: 'right', sfx: 'siren', faces: { you: 'worried' }, anim: { you: { lookAt: [2, 1.2, -13] } } },
      { at: 4, setup: 'world', args: { v: 'morning' }, cam: 'scene', move: 'slowPush', faces: { cop2: 'stern' } },
    ] },
    { text: 'Es ist Mia. Sechs Jahre alt.', shots: [
      { setup: 'world', args: { v: 'morning' }, cam: 'bike', move: 'pushIn', punch: true },
      { at: 3, setup: 'world', args: { v: 'flashMia' }, cam: 'miaClose', move: 'orbitR', grade: 'flashback', flash: true, faces: { mia: 'happy' }, anim: { mia: { arms: 'tray', lookAt: 'you' } } },
    ] },
    { text: 'Letzte Woche hat sie dir noch Kekse gebracht.', shots: [
      { setup: 'world', args: { v: 'flashMia' }, cam: 'otsMia', move: 'truckR', grade: 'flashback', faces: { mia: 'smile', you: 'smile' }, anim: { mia: { arms: 'tray', lookAt: 'you' }, you: { lookAt: 'mia', headDown: 0.1 } } },
      { at: 5, setup: 'world', args: { v: 'flashMia' }, cam: 'cookies', move: 'pushIn', grade: 'flashback', faces: { mia: 'happy' }, anim: { mia: { arms: 'tray', lookAt: 'you' } } },
    ] },
    { text: 'Jetzt liegt sie im Koma.', shots: [
      { setup: 'icu', cam: 'wide', move: 'craneDown', sfx: 'beep', whip: 'in', overlay: { stamp: { text: 'KOMA', delay: 0.5 } } },
      { at: 3, setup: 'icu', cam: 'face', move: 'slowPush' },
    ] },
    { text: 'Ihre Mutter weint in die Kameras: Wer hat etwas gesehen?', shots: [
      { setup: 'world', args: { v: 'news' }, cam: 'momClose', move: 'handheld', faces: { mom: 'cry' }, anim: { mom: { lookAt: 'cam', headDown: 0.1 } }, overlay: { news: { title: '6-Jährige angefahren', sub: 'Fahrer flüchtig – Polizei sucht Zeugen' } } },
      { at: 6, setup: 'world', args: { v: 'news' }, cam: 'momECU', move: ['handheld', 'pushIn'], talk: 'mom', faces: { mom: { preset: 'plead', tearBoth: true } }, anim: { mom: { lookAt: 'cam' } }, overlay: { news: { title: '6-Jährige angefahren', sub: 'Fahrer flüchtig – Polizei sucht Zeugen' } } },
    ] },
    { text: 'Dann klingelt es. Die Polizei.', shots: [
      { setup: 'world', args: { v: 'door', open: false }, cam: 'hallDoor', move: 'pushIn', sfx: 'doorbell', whip: 'left', faces: { you: 'worried' } },
      { at: 3, setup: 'world', args: { v: 'door', open: true }, cam: 'otsCop', move: 'snap', punch: true, faces: { cop: 'stern', you: 'worried' }, anim: { cop: { lookAt: 'you' }, you: { lookAt: 'cop' } } },
    ] },
    { text: 'Haben Sie letzte Nacht etwas gehört?', shots: [
      { setup: 'world', args: { v: 'door', open: true }, cam: 'copClose', move: 'slowPush', talk: 'cop', faces: { cop: 'stern' }, anim: { cop: { lookAt: 'you', arms: 'clipboard' } } },
    ] },
    { text: 'Hinter dir auf der Treppe steht dein Sohn.', shots: [
      { setup: 'world', args: { v: 'door', open: true }, cam: 'reveal', move: 'slowPush', rack: { from: 'you', at: 0.9, dur: 0.7 }, whip: 'right', faces: { son: 'scared', you: 'numb' }, anim: { son: { lookAt: 'you', shiver: 0.5 }, you: { lookAt: 'cop' } } },
    ] },
    { text: 'Er schüttelt langsam den Kopf.', shots: [
      { setup: 'world', args: { v: 'door', open: true }, cam: 'sonStairs', move: 'pushIn', faces: { son: { preset: 'plead', tearBoth: true } }, anim: { son: [{ lookAt: 'you' }, { at: 0.35, shake: 0.7, lookAt: 'you' }] } },
    ] },
    { text: 'Lügst du für ihn… oder lieferst du ihn aus?', hold: 3.6, shots: [
      { setup: 'world', args: { v: 'door', open: true }, cam: 'youECU', move: ['slowPush', 'handheld'], faces: { you: [{ preset: 'numb' }, { at: 0.6, preset: 'cry', blend: 0.8 }] }, anim: { you: { lookAt: 'cop', headDown: 0.1 } } },
      { at: 4, sfx: 'boom', split: {
        top: { setup: 'world', args: { v: 'door', open: true }, cam: 'splitCop', faces: { cop: 'stern', you: 'cry' }, anim: { cop: { lookAt: 'you', arms: 'clipboard' }, you: { lookAt: 'cop' } } },
        bottom: { setup: 'world', args: { v: 'door', open: true }, cam: 'sonStairs', faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: { lookAt: 'you', arms: 'plead' } } },
      }, overlay: LABELS },
    ] },
  ],

  setups: {
    // One neighbourhood: your house (interior + brick facade), street, Mia's house opposite.
    world(kit, scene, args) {
      const { THREE } = kit;
      const v = args.v;
      const night = ['car', 'drive', 'return', 'talk'].includes(v);
      const day = v === 'flashMia';
      kit.sky(scene, { night, top: day ? 0x6fb0ec : night ? undefined : 0x9db4c8, bottom: day ? 0xf6e7c8 : night ? undefined : 0xdfe3e6 });
      scene.fog = new THREE.Fog(night ? 0x1a2040 : 0xcfd8de, 25, 80);
      const hemi = new THREE.HemisphereLight(night ? 0x5a6ab8 : 0xe8f0ff, night ? 0x1a1426 : 0x6b5a4a, night ? 0.75 : 1.15); scene.add(hemi);
      const sun = new THREE.DirectionalLight(night ? 0x8fa2ff : day ? 0xffe2b0 : 0xf2f4ff, night ? 0.35 : day ? 2.4 : 1.4);
      sun.position.set(-12, 18, -16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.radius = 3;
      scene.add(sun);

      // ---- your house: back wall (z=-4.5) is the street facade with door + window ----
      const H = 4.2;
      scene.add(kit.room({ w: 9, d: 9, h: H, wall: 0xe8dcc4, lower: 0x8a6a52, stripe: 0xf4efe6, floor: 'wood', floorColor: 0x9a6b45, exterior: true, brick: 0xa4563c,
        openings: { back: [{ x: -2.0, y: 0, w: 1.2, h: 3.0 }, { x: 1.8, y: 1.0, w: 2.0, h: 1.6 }] } }));
      const win = kit.windowIn({ w: 2.0, h: 1.6 }); win.position.set(1.8, 1.0, -4.52); scene.add(win);
      const door = kit.doorLeaf({ w: 1.2, h: 3.0, color: 0x2f5d8a, window: true }); door.position.set(-2.0, 0, -4.46); scene.add(door);
      const doorOpen = args.v === 'flashMia' || args.open ? -1.6 : 0; door.userData.pivot.rotation.y = doorOpen;
      // stairs climb away from the front door (toward the back wall), so a figure standing on them is seen whole from the hall
      const stairs = kit.stairs({ steps: 13, color: 0x8a5a3a, rail: false }); stairs.position.set(-3.75, 0, -0.14); stairs.rotation.y = Math.PI; scene.add(stairs);
      const couch = kit.couch(0x8a4b3a); couch.position.set(3.4, 0, 1.0); couch.rotation.y = -Math.PI / 2; scene.add(couch);
      const rug = kit.box(2.6, 0.02, 3.2, kit.texMat('carpet', 0x7a5a8a)); rug.position.set(2.0, 0.01, 1.0); scene.add(rug);
      const lampOn = night || v === 'door';
      const lamp = kit.lamp(0xffd49a, lampOn ? 7 : 2); lamp.position.set(0.6, 3.9, -0.5); scene.add(lamp);
      for (const [x, y, c] of [[0.6, 2.4, 0xd8b07a], [-0.6, 2.2, 0x9ab0c8], [3.6, 2.3, 0xc8a0a0]]) { const f = kit.box(0.7, 0.55, 0.04, 0x3a2a1e, { outline: 0.03 }); f.position.set(x, y, 4.45); scene.add(f); const p = kit.box(0.58, 0.43, 0.02, c); p.position.set(x, y, 4.42); scene.add(p); }
      for (const x of [-0.9, -0.6]) { const j = kit.cap(0.2, 0.5, x < -0.7 ? 0x6b4a33 : 0x3a5a7a, { outline: 0.04 }); j.position.set(x, 1.7, -4.25); scene.add(j); }
      const plant = kit.cyl(0.25, 0.2, 0.5, 0xc0704a, { outline: 0.04 }); plant.position.set(3.9, 0.25, -3.9); scene.add(plant);
      const leaves = kit.sph(0.55, 0x3f7a45, { outline: 0.03 }); leaves.position.set(3.9, 0.95, -3.9); scene.add(leaves);
      const shoeRack = kit.box(1.0, 0.5, 0.35, 0x6b4a33, { outline: 0.03 }); shoeRack.position.set(-3.3, 0.25, -4.1); scene.add(shoeRack);
      // driveway + your car (dented, blood)
      const drive = kit.box(3.4, 0.04, 6, kit.texMat('asphalt', 0x55575e)); drive.position.set(6.8, 0.0, -7.6); scene.add(drive);
      const car = kit.car({ color: 0x2f4f7a, dent: true, blood: true }); car.position.set(6.8, 0, -7.7); scene.add(car);
      const path = kit.box(1.4, 0.05, 3.4, kit.texMat('tiles', [0xc8c0b4, 0xb9b1a4])); path.position.set(-2.0, 0.01, -6.3); scene.add(path);
      // street + neighbourhood
      kit.street(scene, { len: 90, night, z: -12, width: 7 });
      const mias = kit.house({ w: 7, brick: 0xc9b08f, roof: 0x5a3f36, door: 0xc0392b, night, lit: night ? 0.3 : 0 }); mias.position.set(2.5, 0, -20); scene.add(mias);
      for (const [x, b, r] of [[-8, 0x8f4a36, 0x3d4250], [12.5, 0xb36a4f, 0x4b4f57], [-17, 0xa08a70, 0x3d4250]]) { const hh = kit.house({ w: 7, brick: b, roof: r, night, lit: night ? 0.5 : 0, door: 0x2f6b4f }); hh.position.set(x, 0, -20); scene.add(hh); }
      for (const x of [-10.5, 15]) { const hh = kit.house({ w: 7, brick: 0x9a5a44, night, lit: 0.4 }); hh.position.set(x, 0, -4.5); hh.rotation.y = Math.PI; scene.add(hh); }
      for (const [x, z, ry] of [[-6, -8.3, 0], [9, -8.3, 0], [-1, -15.8, Math.PI], [14, -15.8, Math.PI]]) { const l = kit.streetLamp({ on: night }); l.position.set(x, 0, z); l.rotation.y = ry + Math.PI / 2; scene.add(l); }
      for (const [x, z] of [[-5, -6], [10.5, -6.5], [-5.5, -18], [8, -18], [-13, -6]]) { const tr = kit.tree({ h: 3.4 }); tr.position.set(x, 0, z); scene.add(tr); }
      for (const [x, z, l] of [[-0.5, -17.6, 4], [5.5, -17.6, 4]]) { const hd = kit.hedge(l); hd.position.set(x, 0, z); scene.add(hd); }
      if (night) { const rn = kit.rainBox({ x: [-20, 22], z: [-26, -4.8], count: 1400 }); scene.add(rn); }

      const chars = {}, cams = {};
      const add = (name, cfg, x, z, ry, y = 0) => { const c = kit.character(cfg); c.root.position.set(x, y, z); c.root.rotation.y = ry; scene.add(c.root); chars[name] = c; return c; };
      let update;

      if (v === 'car') {
        Object.assign(cams, {
          carFront: { pos: [5.3, 1.4, -3.7], look: [6.9, 0.55, -5.7], fov: 46, push: 0.18 },
          carSide: { pos: [8.9, 1.3, -4.3], look: [6.9, 0.6, -5.9], fov: 46, push: 0.15 },
          dent: { pos: [5.5, 1.0, -3.7], look: [6.55, 0.42, -5.6], fov: 38, push: 0.12, aperture: 0.0025 },
          carBlood: { pos: [6.9, 0.9, -4.45], look: [7.18, 0.45, -5.55], fov: 42, push: 0.2, aperture: 0.005 },
        });
        const torch = new THREE.SpotLight(0xffffff, 25, 8, 0.4, 0.5, 1.2); torch.position.set(6.2, 1.6, -3.8); torch.target.position.set(7.2, 0.6, -5.6); scene.add(torch, torch.target);
      }
      if (v === 'drive') {
        car.visible = false;
        const moving = kit.car({ color: 0x2f4f7a, dent: true, headlights: true, tail: true }); moving.rotation.y = -Math.PI / 2; scene.add(moving);
        update = (t, local) => { moving.position.set(4 - local * 9, 0, -10.6); moving.userData.wheels.forEach(w => w.rotation.x = -local * 20); };
        cams.drive = { pos: [9.5, 1.0, -9.2], look: [-6, 1.0, -10.8], fov: 46, push: 0.05, shake: 0.03 };
      }
      if (v === 'return' || v === 'talk') {
        const son = add('son', SON, -1.5, -2.7, 0.75);
        if (v === 'talk') { const you = add('you', YOU, 0.6, -0.8, 0); kit.face(you, son); kit.face(son, you); }
        if (v === 'return') {
          son.root.rotation.y = 0;
          update = (t, local) => { door.userData.pivot.rotation.y = -1.6 * Math.min(1, Math.max(0, (local - 0.1) / 0.6)) ** 0.7; };
          cams.hallDoor = { pos: [-0.4, 1.6, 1.4], look: [-2.0, 1.5, -4.5], fov: 46, push: 0.12 };
        } else {
          Object.assign(cams, {
            sonClose: kit.camOn(son, { dist: 3.0, side: 0.9, fov: 46 }),
            sonECU: kit.camOn(son, { dist: 2.2, side: 0.35, fov: 44, push: 0.15 }),
            sonHands: kit.camOn(son, { dist: 1.7, side: 0.5, dy: -0.55, lookDy: -0.7, fov: 42, push: 0.1, aperture: 0.006 }),
            sonBody: kit.camOn(son, { dist: 5.2, side: 1.3, dy: -0.5, lookDy: -0.8, fov: 46, push: 0.15 }),
            youClose: kit.camOn(chars.you, { dist: 3.0, side: -0.9, fov: 46 }),
          });
        }
      }
      if (v === 'morning' || v === 'news') {
        const pc = kit.car({ police: true }); pc.position.set(1.5, 0, -13.4); pc.rotation.y = Math.PI / 2; scene.add(pc);
        const bikeY = new THREE.Group(); bikeY.position.set(-0.6, 0.08, -11.2); bikeY.rotation.y = 0.6; scene.add(bikeY); const bike = kidsBike(kit); bike.rotation.x = Math.PI / 2 - 0.12; bikeY.add(bike);
        for (const [x, z] of [[-2.8, -9.2], [3.8, -9.2]]) { const p = kit.cyl(0.04, 0.04, 1.0, 0xe8e8e8); p.position.set(x, 0.5, z); scene.add(p); }
        const tape = kit.box(6.6, 0.12, 0.01, tapeMat(kit)); tape.position.set(0.5, 0.92, -9.2); scene.add(tape);
        const cop2 = add('cop2', COP, 3.6, -15.4, -0.4);
        if (v === 'morning') {
          const you = add('you', YOU, 1.8, -3.5, Math.PI);
          Object.assign(cams, {
            window: { pos: [2.7, 2.35, -1.5], look: [1.3, 1.45, -13.4], fov: 50, push: 0.1, focus: [1.5, 1, -13], aperture: 0.002 },
            scene: { pos: [-2.6, 1.7, -8.2], look: [1.6, 1.0, -13.2], fov: 46, push: 0.12 },
            bike: { pos: [1.3, 1.5, -8.9], look: [-0.5, 0.35, -11.2], fov: 44, push: 0.2, aperture: 0.004 },
          });
          void you;
        } else {
          const mom = add('mom', MOM, 2.4, -16.9, 0);
          for (const [x, y, z, c, ry, sl, sk] of [[-0.45, 1.75, 0.6, 0xd62828, 0.5, 0x2b2f3a, 0xe8b48f], [0.5, 1.8, 0.62, 0x2a5bd7, -0.5, 0x6b4a33, 0xc98e66], [0.05, 1.55, 0.7, 0xf2c94c, 0, 0x4a5a3a, 0xf1c8a6]]) {
            const m = micro(kit, c, sl, sk, x < 0 ? -1 : 1); m.position.set(2.4 + x, y, -16.9 + z); m.rotation.y = ry; scene.add(m);
          }
          Object.assign(cams, {
            momClose: kit.camOn(mom, { dist: 3.0, side: 0.5, fov: 44 }),
            momECU: kit.camOn(mom, { dist: 2.2, side: 0.2, fov: 44, push: 0.15 }),
          });
        }
        update = (t) => pc.userData.update(t);
      }
      if (v === 'flashMia') {
        const you = add('you', YOU, -2.0, -3.2, Math.PI);
        const mia = add('mia', MIA, -2.0, -5.15, 0);
        const plate = new THREE.Group();
        plate.add(kit.cyl(0.28, 0.28, 0.03, 0xffffff, { outline: 0.05 }));
        for (let i = 0; i < 6; i++) { const ck = kit.cyl(0.08, 0.08, 0.035, 0xc98b4a, { outline: 0.06 }); ck.position.set(Math.cos(i) * 0.14, 0.03 + (i % 2) * 0.03, Math.sin(i) * 0.14); plate.add(ck); }
        // rests on top of both hands, recomputed every frame from the real hand positions
        mia.upper.add(plate);
        const hv = [new THREE.Vector3(), new THREE.Vector3()];
        const prevU = update;
        update = (t, local) => {
          prevU?.(t, local);
          mia.root.updateMatrixWorld(true);
          mia.hands.forEach((h, i) => { h.getWorldPosition(hv[i]); mia.upper.worldToLocal(hv[i]); });
          plate.position.set((hv[0].x + hv[1].x) / 2, Math.max(hv[0].y, hv[1].y) + 0.1, (hv[0].z + hv[1].z) / 2 + 0.06);
        };
        Object.assign(cams, {
          miaClose: kit.camOn(mia, { dist: 2.0, side: 0.8, dy: 0.35, lookDy: 0, fov: 46 }),
          otsMia: kit.overShoulder(you, mia, { back: 1.0, side: -1.05, up: 0.55, fov: 46, lookDy: -0.2 }),
          cookies: { pos: [-1.4, 1.9, -3.8], look: [-2.0, 1.05, -4.6], fov: 44, push: 0.18 },
        });
      }
      if (v === 'door') {
        const you = add('you', YOU, -1.9, -2.3, Math.PI);
        const son = add('son', SON, -3.75, -0.0, Math.PI, 0);
        stairs.updateMatrixWorld(true); const st = stairs.localToWorld(new THREE.Vector3(...stairs.userData.stepTop(3))); son.root.position.copy(st);
        chars.cop = null; delete chars.cop;
        const cop = add('cop', COP, -2.0, -5.6, 0);
        const clip = kit.box(0.32, 0.42, 0.03, 0x7a5a3a, { outline: 0.05 });
        const paper = kit.box(0.27, 0.34, 0.01, 0xf4f1ea); paper.position.set(0, -0.02, 0.018); clip.add(paper);
        // 'clipboard' arms: board rests on both hands (hand centres ≈ (±0.18, 0.46, 0.47) in upper space);
        // any other arm pose: he holds it in his right hand, hanging at his side.
        const placeClip = () => {
          if (cop.state?.arms === 'clipboard') {
            if (clip.parent !== cop.upper) cop.upper.add(clip);
            cop.root.updateMatrixWorld(true);
            const a = new THREE.Vector3(), b = new THREE.Vector3();
            cop.hands[0].getWorldPosition(a); cop.hands[1].getWorldPosition(b); cop.upper.worldToLocal(a); cop.upper.worldToLocal(b);
            clip.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.09, (a.z + b.z) / 2 + 0.04); clip.rotation.set(-1.2, 0, 0);
          } else {
            if (clip.parent !== cop.hands[1]) cop.hands[1].add(clip);
            clip.position.set(0.02, -0.2, 0.1); clip.rotation.set(0, Math.PI / 2, 0);
          }
        };
        placeClip();
        const prevUpdate = update;
        update = (t, local) => { prevUpdate?.(t, local); placeClip(); };
        Object.assign(cams, {
          hallDoor: { pos: [-0.5, 1.9, 0.6], look: [-2.0, 1.5, -4.5], fov: 46, push: 0.1 },
          otsCop: kit.overShoulder(you, cop, { back: 1.0, side: -0.95, up: 0.35, fov: 46 }),
          copClose: { pos: [-2.2, 2.2, -3.0], look: [-2.0, 1.95, -5.6], fov: 46, push: 0.12 },
          // your face sharp in the foreground, your son on the stairs behind you; focus pulls from you to him
          reveal: { pos: [1.6, 2.2, -3.95], look: [-1.75, 2.45, -1.7], fov: 60, push: 0.1, focus: [-3.75, 3.05, 0.82], aperture: 0.004 },
          sonStairs: { pos: [-3.25, 2.85, -1.35], look: [-3.75, 2.95, 0.82], fov: 46, push: 0.12 },
          youECU: { pos: [-1.6, 2.1, -4.15], look: [-1.9, 1.95, -2.3], fov: 46, push: 0.12 },
          splitCop: { pos: [-0.7, 2.3, -0.8], look: [-2.1, 1.8, -5.4], fov: 50, push: 0.06 },
        });
      }
      return { chars, cams, bloom: night ? 0.55 : 0.4, fill: night ? 0.8 : 0.85, update };
    },

    // Intensivstation: Mia im Koma
    icu(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x1d2a3a);
      scene.add(new THREE.HemisphereLight(0x9fc0e8, 0x1a2030, 0.9));
      const key = new THREE.DirectionalLight(0xcfe2ff, 1.2); key.position.set(-2, 6, 3); key.castShadow = true; scene.add(key);
      scene.add(kit.room({ w: 7, d: 7, h: 3.4, wall: 0x9ec0c4, lower: 0x5f878d, stripe: 0x3f6f78, floor: 'tiles', floorColor: 0xc8cfd2, floor2: 0xb5bdc0,
        openings: { back: [{ x: 1.8, y: 1.0, w: 1.6, h: 1.3 }] } }));
      const win = kit.windowIn({ w: 1.6, h: 1.3, blinds: true }); win.position.set(1.8, 1.0, -3.52); scene.add(win);
      kit.sky(scene, { top: 0x7f9fc0, bottom: 0xd0d8e0 });
      const bed = kit.bed({ back: false, pillow: false, blanket: null }); scene.add(bed);
      // Mia lies ON the mattress, head end slightly raised like a hospital bed. lie = pivot at her feet; its -z points to her head.
      const lie = new THREE.Group(); lie.position.set(0, 0.86, 0.42); lie.rotation.x = 0.3; scene.add(lie);
      const mia = kit.character(MIA); mia.root.rotation.x = -Math.PI / 2; lie.add(mia.root);
      const pillow = kit.rbox(0.95, 0.2, 0.5, 0.08, 0xffffff, { outline: 0.02 }); pillow.position.set(0, -0.36, -1.08); lie.add(pillow);
      const duvet = kit.rbox(1.2, 0.48, 0.9, 0.16, 0xf2c6d8, { outline: 0.01 }); duvet.position.set(0, -0.07, -0.33); lie.add(duvet);
      const fold = kit.rbox(1.18, 0.1, 0.16, 0.045, 0xffffff, { outline: 0.02 }); fold.position.set(0, 0.15, -0.7); lie.add(fold);
      const mon = kit.monitor(); mon.position.set(0.95, 0, -0.9); mon.rotation.y = -0.6; scene.add(mon);
      const iv = kit.ivPole(); iv.position.set(-0.9, 0, -0.6); scene.add(iv);
      const bunny = kit.sph(0.16, 0xf7e6ee, { outline: 0.06 }); bunny.position.set(-0.4, 1.12, -0.5); scene.add(bunny);
      for (const s of [-1, 1]) { const ear = kit.cap(0.05, 0.16, 0xf7e6ee, { outline: 0.08 }); ear.position.set(-0.4 + s * 0.07, 1.32, -0.5); scene.add(ear); }
      const tube = kit.tube(1.4); tube.position.set(0, 3.33, 0); scene.add(tube);
      return {
        chars: { mia }, faces: { mia: { preset: 'sleep', bandage: true } }, anim: { mia: { pose: 'lie', arms: 'lie' } }, bloom: 0.5, fill: 0.7,
        cams: {
          wide: { pos: [2.4, 2.7, 2.6], look: [0, 1.0, -0.3], fov: 46, push: 0.12 },
          face: { pos: [0.6, 2.45, 0.85], look: [0, 1.12, -0.66], fov: 40, push: 0.15, aperture: 0.005 },
        },
        update: (t) => mon.userData.update(t),
      };
    },
  },
};

function kidsBike(kit) {
  const { THREE } = kit;
  const g = new THREE.Group();
  for (const x of [-0.45, 0.45]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 24), kit.mat(0x222222)); w.position.set(x, 0.24, 0); g.add(w); }
  const f = kit.box(0.9, 0.06, 0.06, 0xff6fae, { outline: 0.08 }); f.position.set(0, 0.42, 0); f.rotation.z = 0.1; g.add(f);
  const s = kit.box(0.06, 0.35, 0.06, 0xff6fae, { outline: 0.08 }); s.position.set(-0.15, 0.55, 0); g.add(s);
  const seat = kit.box(0.22, 0.05, 0.12, 0xffffff, { outline: 0.06 }); seat.position.set(-0.15, 0.74, 0); g.add(seat);
  const bar = kit.box(0.05, 0.05, 0.45, 0x333333); bar.position.set(0.42, 0.72, 0); g.add(bar);
  const basket = kit.box(0.22, 0.16, 0.26, 0xffffff, { outline: 0.06 }); basket.position.set(0.62, 0.62, 0); g.add(basket);
  return g;
}
function tapeMat(kit) {
  const { THREE } = kit;
  const c = document.createElement('canvas'); c.width = 512; c.height = 32; const g = c.getContext('2d');
  for (let x = 0; x < 512; x += 32) { g.fillStyle = (x / 32) % 2 ? '#111' : '#f2d230'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 16, 32); g.lineTo(x - 16, 32); g.fill(); }
  g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.fillText('POLIZEIABSPERRUNG', 160, 22);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide });
}
function micro(kit, color, sleeve = 0x3a3f4a, skin = 0xe8b48f, side = 1) {
  const { THREE } = kit;
  const g = new THREE.Group();
  const handle = kit.cyl(0.035, 0.03, 0.5, 0x1a1a1a, { outline: 0.06 }); handle.rotation.x = Math.PI / 2 - 0.3; g.add(handle);
  const foam = kit.sph(0.09, 0x2a2a2a, { outline: 0.06 }); foam.position.set(0, 0.07, -0.25); g.add(foam);
  const flag = kit.box(0.14, 0.12, 0.14, color, { outline: 0.05 }); flag.position.set(0, 0.05, -0.12); g.add(flag);
  // a reporter's hand grips the end of the handle; the arm reaches in from outside the frame
  const hand = kit.sph(0.085, skin, { outline: 0.06 }); hand.scale.set(1, 0.85, 1.25); hand.position.set(0, -0.06, 0.17); g.add(hand);
  const thumb = kit.cap(0.03, 0.05, skin, { outline: 0.1 }); thumb.position.set(-0.06 * side, -0.01, 0.13); thumb.rotation.set(0.9, 0, 0); g.add(thumb);
  const cuff = kit.cyl(0.075, 0.075, 0.05, 0xf2f0ea); cuff.position.set(0, -0.12, 0.29); cuff.rotation.x = Math.PI / 2 - 0.55; g.add(cuff);
  const arm = kit.cap(0.075, 0.9, sleeve, { outline: 0.05 }); arm.position.set(0.12 * side, -0.38, 0.72); arm.rotation.set(Math.PI / 2 - 0.55, 0, -0.25 * side); g.add(arm);
  return g;
}
