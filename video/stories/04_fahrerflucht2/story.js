// Folge 04 – "Fahrerflucht – Teil 2"
// Die Zuschauer haben entschieden: Du lügst. Drei Wochen später wird dein Nachbar für die Tat deines Sohnes verhaftet.
// Aufbau: Rückblick aus Teil 1 als Einstieg, Tages-Montage (Tag 9, Tag 21), Wendung, Schweigen oder Gestehen.
import EP2 from '../02_fahrerflucht/story.js';

const YOU = { skin: 'mid', hair: 'short', hairColor: 0x3b2619, shirt: 0x5b6f8f, pants: 0x3a4257, seed: 1.3 };
const SON = { skin: 'light', hair: 'short', hoodie: true, hairColor: 0x17110d, shirt: 0xb23a3a, pants: 0x262b36, shoes: 0x1c1c1c, seed: 4.1 };
const COP = { skin: 'tan', hat: 'police', shirt: 0x2c4a7a, pants: 0x1f2c45, shoes: 0x141414, vest: 0x1b2d4f, seed: 3.3 };
const COP2 = { ...COP, skin: 'light', seed: 6.6 };
const BECKER = { skin: 'light', hair: 'short', hairColor: 0x5a4530, tee: true, shirt: 0x7d8a6e, pants: 0x3a3f4a, shoes: 0x2a2a2a, seed: 5.5 };
const LINA = { skin: 'light', hair: 'long', tee: true, noBelt: true, hairColor: 0xc99a52, shirt: 0xf3b6d0, pants: 0xe8d6f0, shoes: 0xf1c8a6, scale: 0.52, seed: 8.8 };
const MECH = { skin: 'tan', hair: 'short', hairColor: 0x111111, shirt: 0x3a4a5a, pants: 0x2a3340, seed: 7.7, vest: 0x2f3b48 };

const POLL = { q: 'Was tust du?', a: [{ t: 'Für ihn lügen', p: 73, win: true }, { t: 'Ihn ausliefern', p: 27 }], delay: 0.15 };
// son's left hand rests on your shoulder
const SHOULDER = [[0.02, -0.1, -0.18, 0.2], [-1.4, 0.12, -0.3, 0]];
const LABELS = {
  labels: {
    top: { title: 'SCHWEIGEN', sub: 'Herr Becker: 10 Jahre', color: '#e03131', delay: 0.05 },
    bottom: { title: 'GESTEHEN', sub: 'dein Sohn: 10 Jahre', color: '#2a5bd7', delay: 1.0 },
  },
  pill: { text: '+ Folgen für Teil 3', delay: 2.0 },
};
const DOOR = { v: 'door', open: true };

export default {
  id: '04_fahrerflucht2',
  title: 'Fahrerflucht – Teil 2',
  voice: 'de-DE-ConradNeural',
  rate: '+16%',
  music: { off: true },
  lines: [
    // Rückblick: Ton und Bilder aus Teil 1
    { text: 'Dein Sohn hat letzte Nacht ein Kind angefahren.', shots: [
      { setup: 'world', args: { v: 'car' }, cam: 'carFront', move: ['pushIn', 'handheld'], punch: true, grade: 'cold', sfx: 'boom', overlay: { stamp: { text: 'TEIL 1', delay: 0.1, color: 'blue' } } },
      { at: 3, setup: 'world', args: { v: 'car' }, cam: 'carSide', move: 'truckL', grade: 'cold' },
      { at: 5, setup: 'world', args: { v: 'talk' }, cam: 'sonECU', move: 'snap', grade: 'cold', faces: { son: { preset: 'plead', tearBoth: true } }, anim: { son: { shiver: 1, arms: 'cross', lookAt: 'you' } } },
    ] },
    { text: 'Jetzt liegt sie im Koma.', shots: [
      { setup: 'icu', cam: 'face', move: 'slowPush', sfx: 'beep', grade: 'cold', overlay: { stamp: { text: 'MIA · KOMA', delay: 0.2 } } },
    ] },
    { text: 'Dann klingelt es. Die Polizei.', shots: [
      { setup: 'world', args: DOOR, cam: 'otsCop', move: 'pushIn', sfx: 'doorbell', punch: true, grade: 'cold', faces: { cop: 'stern', you: 'worried' }, anim: { cop: { lookAt: 'you', arms: 'clipboard' }, you: { lookAt: 'cop' } } },
      { at: 3, setup: 'world', args: DOOR, cam: 'youECU', move: 'snap', grade: 'cold', faces: { you: 'scared' }, anim: { you: { lookAt: 'cop' } } },
    ] },
    { text: 'Ihr habt entschieden: Du lügst.', shots: [
      { setup: 'world', args: DOOR, cam: 'copClose', move: ['snap', 'slowPush'], grade: 'cold', sfx: 'boom', flash: true, overlay: { stamp: { text: 'TEIL 2', delay: 0.1, color: 'blue' } }, faces: { cop: 'stern' }, anim: { cop: { lookAt: 'you', arms: 'clipboard' } } },
      { at: 3, setup: 'world', args: DOOR, cam: 'youECU', move: 'pushIn', faces: { you: 'numb' }, anim: { you: { lookAt: 'cop', headDown: 0.05 } } },
    ] },
    { text: 'Nein. Ich habe nichts gehört.', shots: [
      { setup: 'world', args: DOOR, cam: 'youECU', move: 'slowPush', talk: 'you', faces: { you: { preset: 'worried', blend: 0.7 } }, anim: { you: { lookAt: 'cop' } } },
      { at: 2, setup: 'world', args: DOOR, cam: 'sonStairs', move: 'pushIn', faces: { son: { preset: 'scared', tearBoth: true } }, anim: { son: { lookAt: 'you', shiver: 0.4 } } },
    ] },
    { text: 'Der Polizist nickt. Und geht.', shots: [
      { setup: 'world', args: DOOR, cam: 'copClose', move: 'slowPush', faces: { cop: 'stern' }, anim: { cop: [{ lookAt: 'you', arms: 'clipboard' }, { at: 0.35, lookAt: 'you', arms: 'clipboard', headDown: 0.3 }, { at: 0.7, lookAt: 'you', arms: 'clipboard', headDown: 0 }] } },
      { at: 3, setup: 'world', args: DOOR, cam: { pos: [-0.6, 2.0, -11.2], look: [-2.0, 1.7, -5.0], fov: 46, aperture: 0.003 }, move: 'slowPush', faces: { you: 'numb', cop: 'stern' }, anim: { you: { lookAt: [-2, 1.6, -8] }, cop: { pose: 'walk', ry: Math.PI, path: { from: [-2.0, 0, -5.6], to: [-2.0, 0, -9.4] }, pathStart: 0.15, pathDur: 1.9 } } },
    ] },
    { text: 'Dein Sohn bricht weinend auf der Treppe zusammen.', shots: [
      { setup: 'world', args: { v: 'door', open: false }, cam: 'reveal', move: ['slowPush', 'handheld'], faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: [{ shiver: 0.8, lookAt: 'you' }, { at: 0.5, pose: 'sit', arms: 'cover', shiver: 1, headDown: 0.3 }] } },
      { at: 4, setup: 'world', args: { v: 'door', open: false }, cam: { base: 'sonStairs', pos: [-3.0, 2.7, -2.1], look: [-3.75, 2.35, 0.82] }, move: 'slowPush', faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: { pose: 'sit', arms: 'cover', shiver: 1, headDown: 0.3 } } },
    ] },
    { text: 'In derselben Nacht bringt ihr das Auto weg. Zweihundert Kilometer. Bar bezahlt.', shots: [
      { setup: 'world', args: { v: 'drive' }, cam: 'drive', grade: 'cold', whip: 'left', sfx: 'car' },
      { at: 8, setup: 'highway', cam: 'road', move: 'truckR', grade: 'cold', overlay: { clock: { text: '200 KM', delay: 0.1 } } },
      { at: 10, setup: 'garage', cam: 'cash', move: ['snap', 'pushIn'], faces: { you: 'numb', mech: 'smug' }, anim: { you: { arms: 'cash', lookAt: 'mech' }, mech: { arms: 'cash', lookAt: 'you' } } },
    ] },
    { text: 'Tag neun: Die Stoßstange ist neu. Das Blut ist weg.', shots: [
      { setup: 'garage', cam: 'wide', move: 'craneDown', sfx: 'wrench', overlay: { clock: { text: 'TAG 9', delay: 0.05 } }, faces: { mech: 'calm' }, anim: { mech: { arms: 'hold', lookAt: [0, 0.8, 1.9] } } },
      { at: 3, setup: 'garage', cam: 'bumper', move: 'truckL', overlay: { clock: { text: 'TAG 9' } } },
      { at: 6, setup: 'garage', cam: 'light', move: 'pushIn', overlay: { clock: { text: 'TAG 9' } } },
    ] },
    { text: 'Tag einundzwanzig: Mia wacht auf.', shots: [
      { setup: 'icu', cam: 'wide', move: 'slowPush', sfx: 'beep', overlay: { clock: { text: 'TAG 21', delay: 0.05 } } },
      { at: 2, setup: 'icu', cam: 'face', move: 'slowPush', faces: { mia: [{ preset: 'sleep', bandage: true }, { at: 0.5, preset: 'numb', bandage: true }, { at: 1.0, preset: 'calm', bandage: true }] }, overlay: { clock: { text: 'TAG 21' } } },
    ] },
    { text: 'Ihr erstes Wort: Blau. Das Auto war blau.', shots: [
      { setup: 'icu', cam: 'face', move: 'pushIn', talk: 'mia', faces: { mia: { preset: 'scared', bandage: true, look: [-0.4, 0.1] } } },
      { at: 3, setup: 'world', args: { v: 'car' }, cam: 'carFront', move: ['snap', 'pushIn'], punch: true, sfx: 'thud', grade: 'flashback' },
      { at: 5, setup: 'world', args: { v: 'talk' }, cam: 'youClose', move: 'slowPush', faces: { you: { preset: 'shock', blend: 0.7 } }, anim: { you: { lookAt: 'son', headDown: 0.1 } } },
    ] },
    { text: 'Dann, am Morgen: Blaulicht. Schon wieder.', shots: [
      { setup: 'street', cam: 'police', move: 'pushIn', whip: 'right', sfx: 'siren', anim: { becker: { path: { from: [12.6, 0, -18.4], to: [12.6, 0, -18.4] } }, cop: { path: { from: [12.1, 0, -16.9], to: [12.1, 0, -16.9] }, ry: Math.PI }, cop2: { path: { from: [13.1, 0, -16.9], to: [13.1, 0, -16.9] }, ry: Math.PI } } },
      { at: 4, setup: 'street', cam: 'youDoor', move: ['snap', 'slowPush'], faces: { you: 'scared' }, anim: { you: { lookAt: [9.5, 1.4, -14] }, becker: { path: { from: [12.6, 0, -18.4], to: [12.6, 0, -18.4] } }, cop: { path: { from: [12.1, 0, -16.9], to: [12.1, 0, -16.9] }, ry: Math.PI }, cop2: { path: { from: [13.1, 0, -16.9], to: [13.1, 0, -16.9] }, ry: Math.PI } } },
    ] },
    { text: 'Aber sie klingeln nicht bei dir.', shots: [
      { setup: 'street', cam: 'acrossWide', move: 'truckR', faces: { cop: 'stern', cop2: 'stern' }, anim: { cop: { pose: 'walk', path: { from: [9.4, 0, -12.2], to: [11.6, 0, -16.2] }, pathDur: 2.0, ry: Math.PI * 0.85 }, cop2: { pose: 'walk', path: { from: [10.6, 0, -12.2], to: [13.2, 0, -16.2] }, pathDur: 2.0, ry: Math.PI * 0.85 }, becker: { path: { from: [12.6, 0, -18.4], to: [12.6, 0, -18.4] } } } },
      { at: 4, setup: 'street', cam: 'youECU', move: 'snap', faces: { you: { preset: 'worried', blend: 0.8 } }, anim: { you: { lookAt: [11, 1.4, -16] }, becker: { path: { from: [12.6, 0, -18.4], to: [12.6, 0, -18.4] } }, cop: { path: { from: [11.6, 0, -16.2], to: [11.6, 0, -16.2] } }, cop2: { path: { from: [13.2, 0, -16.2], to: [13.2, 0, -16.2] } } } },
    ] },
    { text: 'Sie führen Herrn Becker ab. Deinen Nachbarn.', shots: [
      { setup: 'street', cam: 'arrest', move: 'slowPush', faces: { becker: 'scared', cop: 'stern', cop2: 'stern' }, anim: {
        becker: { pose: 'walk', arms: 'back', path: { from: [12.4, 0, -16.6], to: [10.4, 0, -14.9] }, pathDur: 2.4, ry: -0.86, lookAt: [-2, 1.8, -6] },
        cop: { pose: 'walk', arms: 'hold', path: { from: [11.45, 0, -17.7], to: [9.45, 0, -16.0] }, pathDur: 2.4, ry: -0.86 },
        cop2: { pose: 'walk', path: { from: [13.35, 0, -15.5], to: [11.35, 0, -13.8] }, pathDur: 2.4, ry: -0.86 } } },
      { at: 5, setup: 'street', cam: 'beckerClose', move: 'pushIn', faces: { becker: { preset: 'plead', tearBoth: true } }, anim: { becker: { arms: 'back', ry: -0.86, lookAt: 'cop' }, cop: { arms: 'hold', ry: -0.86 }, cop2: { ry: -0.86 } } },
    ] },
    { text: 'Er fährt denselben blauen Wagen. Und er war in der Nacht allein zu Hause.', shots: [
      { setup: 'street', cam: 'beckerCar', move: 'truckL' },
      { at: 3, setup: 'street', cam: 'beckerCarClose', move: ['snap', 'pushIn'] },
      { at: 5, setup: 'street', cam: 'beckerClose', move: 'slowPush', talk: 'becker', faces: { becker: { preset: 'plead', tearBoth: true } }, anim: { becker: { arms: 'back', ry: -0.86, lookAt: 'cop' }, cop: { arms: 'hold', ry: -0.86, lookAt: 'becker' }, cop2: { ry: -0.86 } } },
      { at: 9, setup: 'street', cam: 'youECU', move: ['snap', 'slowPush'], faces: { you: { preset: 'worried', blend: 0.9 } }, anim: { you: { lookAt: [10.4, 1.6, -14.9], headDown: 0.05 } } },
    ] },
    { text: 'Er schreit: Ich war das nicht!', shots: [
      { setup: 'street', cam: 'beckerClose', move: ['snap', 'handheld'], punch: true, talk: 'becker', faces: { becker: { preset: 'angry', tearBoth: true } }, anim: { becker: { arms: 'back', ry: -0.86, lookAt: [-2, 1.8, -6], shake: 0.6 }, cop: { arms: 'hold', ry: -0.86, lookAt: 'becker' }, cop2: { ry: -0.86 } } },
    ] },
    { text: 'Seine Tochter rennt barfuß hinter dem Polizeiauto her.', shots: [
      { setup: 'chase', cam: 'wide', move: 'truckL', sfx: { type: 'car', gain: 0.6 }, faces: { lina: { preset: 'cry', tearBoth: true } }, anim: { lina: { pose: 'run', arms: 'reach', path: { from: [12.6, 0, -15.6], to: [6.0, 0, -14.2] }, pathDur: 3.2, pathEase: 'linear', ry: -1.36 } } },
      { at: 3, setup: 'chase', cam: 'feet', move: 'handheld', faces: { lina: { preset: 'cry', tearBoth: true } }, anim: { lina: { pose: 'run', arms: 'reach', path: { from: [9.2, 0, -14.9], to: [7.4, 0, -14.5] }, pathDur: 2.0, pathEase: 'linear', ry: -1.36 } } },
    ] },
    { text: 'Er dreht sich um. Und sieht direkt zu dir.', shots: [
      { setup: 'window', cam: 'side', move: 'slowPush', faces: { becker: { preset: 'cry', tearBoth: true } }, anim: { becker: [{ pose: 'sit', arms: 'back', lookAt: [-3, 1.7, 0] }, { at: 0.6, lookAt: 'cam' }] } },
      { at: 4, setup: 'window', cam: 'ecu', move: 'pushIn', faces: { becker: { preset: 'plead', tearBoth: true } }, anim: { becker: { pose: 'sit', arms: 'back', lookAt: 'cam' } } },
      { at: 7, setup: 'street', cam: 'youECU', move: ['snap', 'slowPush'], faces: { you: { preset: 'shock', blend: 0.8 } }, anim: { you: { lookAt: 'cam' } } },
    ] },
    { text: 'Ihm drohen zehn Jahre.', shots: [
      { setup: 'chase', cam: 'lina', move: 'slowPush', sfx: 'thud', overlay: { stamp: { text: '10 JAHRE', delay: 0.35 } }, faces: { lina: { preset: 'cry', tearBoth: true } }, anim: { lina: { arms: 'cover', ry: -1.36, shiver: 0.8 } } },
    ] },
    { text: 'Die zehn Jahre deines Sohnes.', shots: [
      { setup: 'street', cam: 'sonClose', move: 'slowPush', faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: { lookAt: [9.5, 1.4, -14], shiver: 0.6 }, you: { lookAt: [9.5, 1.4, -14] } } },
    ] },
    { text: 'Dein Sohn legt die Hand auf deine Schulter: Papa. Bitte.', shots: [
      { setup: 'street', cam: 'twoShot', move: 'slowPush', faces: { you: 'numb', son: 'plead' }, anim: { you: { lookAt: [9.5, 1.4, -14] }, son: [{ lookAt: 'you' }, { at: 0.5, arms: SHOULDER, lookAt: 'you' }] } },
      { at: 4, setup: 'street', cam: 'hand', move: 'pushIn', anim: { you: { lookAt: [9.5, 1.4, -14] }, son: { arms: SHOULDER, lookAt: 'you' } } },
      { at: 8, setup: 'street', cam: { base: 'twoShot', pos: [-1.3, 2.2, -9.6], look: [-1.5, 1.95, -5.9], fov: 30 }, move: 'slowPush', talk: 'son', faces: { son: { preset: 'plead', tearBoth: true } }, anim: { son: { arms: SHOULDER, lookAt: 'you' }, you: { lookAt: [9.5, 1.4, -14] } } },
    ] },
    { text: 'Lass ihn nicht für mich ins Gefängnis gehen.', shots: [
      { setup: 'street', cam: { base: 'twoShot', pos: [-1.3, 2.2, -9.6], look: [-1.5, 1.95, -5.9], fov: 30 }, move: 'slowPush', talk: 'son', faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: { arms: SHOULDER, lookAt: 'you', shiver: 0.4 }, you: { lookAt: [9.5, 1.4, -14] } } },
      { at: 5, setup: 'street', cam: 'youECU', move: 'pushIn', faces: { you: { preset: 'cry', blend: 0.7 } }, anim: { son: { arms: SHOULDER, lookAt: 'you' }, you: { lookAt: 'son', headDown: 0.12 } } },
    ] },
    { text: 'Schweigst du weiter… oder rettest du einen Unschuldigen?', hold: 3.6, shots: [
      { setup: 'street', cam: 'youECU', move: ['slowPush', 'handheld'], faces: { you: { preset: 'cry', tearBoth: true } }, anim: { son: { arms: SHOULDER, lookAt: 'you' }, you: { lookAt: 'cam' } } },
      { at: 3, sfx: 'boom', split: {
        top: { setup: 'window', cam: 'ecu', faces: { becker: { preset: 'cry', tearBoth: true } }, anim: { becker: { pose: 'sit', arms: 'back', lookAt: 'cam' } } },
        bottom: { setup: 'street', cam: 'sonClose', faces: { son: { preset: 'cry', tearBoth: true } }, anim: { son: { arms: SHOULDER, lookAt: 'you' }, you: { lookAt: [9.5, 1.4, -14] } } },
      }, overlay: LABELS },
    ] },
  ],

  setups: {
    // house, street, neighbourhood from part 1 (door, drive, talk variants)
    world: EP2.setups.world,
    icu: EP2.setups.icu,

    // morning after three weeks: police in front of Becker's house across the street
    street(kit, scene, args) {
      const { THREE } = kit;
      const base = EP2.setups.world(kit, scene, { v: 'street' });
      const chars = base.chars, cams = base.cams;
      const add = (name, cfg, x, z, ry) => { const c = kit.character(cfg); c.root.position.set(x, 0, z); c.root.rotation.y = ry; scene.add(c.root); chars[name] = c; return c; };
      const pc = kit.car({ police: true }); pc.position.set(8.0, 0, -12.3); pc.rotation.y = -Math.PI / 2; scene.add(pc);
      const pc2 = kit.car({ police: true }); pc2.position.set(16.5, 0, -11.2); pc2.rotation.y = -Math.PI / 2; scene.add(pc2);
      const blue = kit.car({ color: 0x2f4f7a }); blue.position.set(15.9, 0, -17.9); scene.add(blue);
      const drive = kit.box(3.2, 0.04, 4.4, kit.texMat('asphalt', 0x5a5c62)); drive.position.set(15.9, 0.01, -17.9); scene.add(drive);
      const you = add('you', YOU, -2.0, -6.0, Math.PI);
      const son = add('son', SON, -1.0, -5.75, -2.62);
      add('becker', BECKER, 10.4, -14.9, -0.86);
      add('cop', COP, 9.8, -15.5, -0.86);
      add('cop2', COP2, 11.2, -14.5, -0.86);
      const neighbours = [[3.4, -9.0, 0.3, { skin: 'light', hair: 'bun', hairColor: 0x8a8a8a, sweater: true, shirt: 0x8f6f5a, pants: 0x3c4a63, seed: 9.9 }], [5.6, -9.2, -0.2, { skin: 'mid', hair: 'short', hairColor: 0x222222, shirt: 0x4a6a8a, pants: 0x2a2f38, seed: 2.9 }]];
      neighbours.forEach(([x, z, r, cfg], i) => { const c = add('n' + i, cfg, x, z, Math.PI + r); kit.face(c, chars.becker); });
      Object.assign(cams, {
        police: { pos: [4.2, 1.4, -9.4], look: [8.4, 1.1, -12.6], fov: 48, aperture: 0.003 },
        youDoor: kit.camOn(you, { dist: 3.0, side: -0.6, fov: 46, aperture: 0.004 }),
        youECU: kit.camOn(you, { dist: 2.2, side: -0.35, fov: 44, aperture: 0.005 }),
        acrossWide: { pos: [-1.0, 2.6, -8.2], look: [11.5, 1.6, -15.5], fov: 50, focus: [11, 1.6, -15], aperture: 0.002 },
        arrest: { pos: [6.0, 3.6, -9.4], look: [11.0, 1.6, -15.6], fov: 48, aperture: 0.003 },
        beckerClose: { pos: [8.5, 2.05, -13.7], look: [10.4, 1.85, -14.9], fov: 46, aperture: 0.005 },
        beckerCar: { pos: [13.2, 1.5, -12.2], look: [15.9, 0.8, -16.4], fov: 46, aperture: 0.003 },
        beckerCarClose: { pos: [14.6, 0.95, -13.9], look: [15.6, 0.6, -15.9], fov: 40, aperture: 0.004 },
        twoShot: { pos: [-1.2, 2.2, -10.2], look: [-1.5, 1.85, -5.9], fov: 44, aperture: 0.003 },
        hand: { pos: [-0.3, 2.2, -8.0], look: [-1.65, 1.65, -6.05], fov: 36, aperture: 0.005 },
        sonClose: { pos: [-2.6, 2.05, -8.9], look: [-1.0, 1.95, -5.75], fov: 34, aperture: 0.004 },
      });
      return { ...base, chars, cams, faces: { n0: 'worried', n1: 'shock' }, anim: { becker: { arms: 'back' }, n0: { arms: 'cover' }, n1: { arms: 'cross' } },
        update: (t, local) => { base.update?.(t, local); pc.userData.update(t); pc2.userData.update(t); } };
    },

    // the police car drives off, Becker's little daughter runs after it barefoot
    chase(kit, scene) {
      const base = EP2.setups.world(kit, scene, { v: 'street' });
      const chars = base.chars;
      const pc = kit.car({ police: true, tail: true }); pc.rotation.y = -Math.PI / 2; scene.add(pc);
      const lina = kit.character(LINA); lina.root.position.set(8.0, 0, -14.6); lina.root.rotation.y = -1.36; scene.add(lina.root); chars.lina = lina;
      const cop = kit.character(COP2); cop.root.position.set(13.4, 0, -15.6); cop.root.rotation.y = -1.2; scene.add(cop.root); chars.cop = cop;
      return { ...base, chars, faces: { cop: 'stern' }, anim: { cop: { lookAt: 'lina' } },
        cams: {
          wide: { pos: [3.0, 1.6, -9.4], look: [8.5, 1.0, -14.2], fov: 50, aperture: 0.003 },
          feet: { pos: [5.6, 0.6, -16.0], look: [8.0, 0.35, -14.6], fov: 46, aperture: 0.005 },
          lina: { pos: [6.6, 1.3, -12.1], look: [8.0, 1.0, -14.6], fov: 44, aperture: 0.005 },
        },
        update(t, local, shot) {
          pc.userData.update(t);
          const x = shot?.cam === 'lina' ? -6 : 8.5 - local * 3.4;
          pc.position.set(x, 0, -13.2); pc.userData.wheels.forEach(w => w.rotation.x = -local * 6);
        },
      };
    },

    // insert: Becker in the back of the police car, behind the side window
    window(kit, scene) {
      const { THREE } = kit;
      kit.sky(scene, { top: 0x9db4c8, bottom: 0xdfe3e6 });
      scene.add(new THREE.HemisphereLight(0xe8f0ff, 0x4a4a4a, 0.8));
      const sun = new THREE.DirectionalLight(0xf2f4ff, 1.0); sun.position.set(4, 8, 6); sun.castShadow = true; scene.add(sun);
      const road = kit.box(40, 0.1, 40, kit.texMat('asphalt', 0x55575e)); road.position.y = -0.05; scene.add(road);
      // car body slice: door panel, window frame, roof; interior dark
      const white = kit.mat(0xe8ecef, { roughness: 0.4 });
      const door = kit.box(3.4, 1.25, 0.12, white, { outline: 0.01 }); door.position.set(0, 0.95, 0.4); scene.add(door);
      const stripe = kit.box(3.42, 0.22, 0.13, 0x1f4fa8); stripe.position.set(0, 1.05, 0.4); scene.add(stripe);
      const roof = kit.box(3.4, 0.12, 2.2, white, { outline: 0.01 }); roof.position.set(0, 2.75, -0.5); scene.add(roof);
      for (const x of [-1.65, 1.65]) { const p = kit.box(0.14, 1.2, 0.14, 0x1c1c1c); p.position.set(x, 2.15, 0.4); scene.add(p); }
      const sill = kit.box(3.4, 0.05, 0.14, 0x1c1c1c); sill.position.set(0, 1.58, 0.4); scene.add(sill);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.15), new THREE.MeshPhysicalMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false }));
      glass.position.set(0, 2.15, 0.42); scene.add(glass);
      const back = kit.box(3.4, 2.8, 0.1, 0x22252b); back.position.set(0, 1.4, -1.6); scene.add(back);
      const seat = kit.rbox(2.6, 0.25, 0.9, 0.08, 0x2a2c31, { outline: 0.02 }); seat.position.set(0, 0.55, -0.75); scene.add(seat);
      const seatB = kit.rbox(2.6, 1.3, 0.2, 0.08, 0x2a2c31); seatB.position.set(0, 1.3, -1.25); scene.add(seatB);
      const becker = kit.character(BECKER); becker.root.position.set(0.2, 0.43, -0.7); scene.add(becker.root);
      const inL = new THREE.PointLight(0xdfe8ff, 0.3, 3.5, 1.5); inL.position.set(0.8, 2.6, -0.2); scene.add(inL);
      const bl = new THREE.PointLight(0x3a6bff, 0, 6, 1.2); bl.position.set(-1.5, 3.2, 1.2); scene.add(bl);
      return {
        chars: { becker }, bloom: 0.45, fill: 0.5,
        cams: {
          side: { pos: [-1.6, 2.05, 3.2], look: [0.15, 1.85, -0.6], fov: 44, focus: [0.2, 1.85, -0.6], aperture: 0.004 },
          ecu: { pos: [0.05, 1.95, 2.1], look: [0.2, 1.85, -0.6], fov: 42, focus: [0.2, 1.85, -0.6], aperture: 0.005 },
        },
        update(t) { const ph = (t * 2.6) % 1; bl.intensity = ph < 0.25 || (ph > 0.35 && ph < 0.5) ? 5 : 0; },
      };
    },

    // country road at night, the car on its way to a workshop far away
    highway(kit, scene) {
      const { THREE } = kit;
      kit.sky(scene, { night: true });
      scene.fog = new THREE.Fog(0x101a30, 15, 70);
      scene.add(new THREE.HemisphereLight(0x5a6ab8, 0x1a1426, 0.6));
      const moon = new THREE.DirectionalLight(0x8fa2ff, 0.4); moon.position.set(-10, 18, 6); scene.add(moon);
      kit.street(scene, { len: 160, night: true, z: 0, width: 7 });
      for (let i = 0; i < 24; i++) { const tr = kit.tree({ h: 3 + (i % 3), color: 0x203a22 }); tr.position.set(-70 + i * 6, 0, (i % 2 ? -7 : 7) + (i % 3)); scene.add(tr); }
      const car = kit.car({ color: 0x2f4f7a, dent: true, headlights: true, tail: true }); car.rotation.y = -Math.PI / 2; scene.add(car);
      return {
        chars: {}, bloom: 0.6, fill: 0.6,
        cams: { road: { pos: [6, 1.2, 4.2], look: [0, 0.8, 0.6], fov: 44, shake: 0.03, aperture: 0.003 } },
        update(t, local) { car.position.set(2 - local * 2.2, 0, 1.2); car.userData.wheels.forEach(w => w.rotation.x = -local * 18); },
      };
    },

    // workshop 200 km away: new bumper, cash payment
    garage(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x1e2024);
      scene.add(new THREE.HemisphereLight(0xdfe6f0, 0x3a3328, 0.8));
      const key = new THREE.DirectionalLight(0xfff1e0, 0.9); key.position.set(3, 8, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
      scene.add(kit.room({ w: 12, d: 10, h: 4.6, wall: 0xb8b2a4, lower: 0x5a5a5a, stripe: 0xe0b04a, floor: 'tiles', floorColor: 0x8a8d90, floor2: 0x7d8083 }));
      for (const x of [-3, 0, 3]) { const t = kit.tube(2.2); t.position.set(x, 4.5, 0); scene.add(t); const l = new THREE.PointLight(0xf2f6ff, 6, 9, 1.4); l.position.set(x, 4.2, 0); scene.add(l); }
      const car = kit.car({ color: 0x2f4f7a }); car.scale.setScalar(1.4); car.position.set(0, 0, -0.6); scene.add(car);
      const old = kit.box(2.6, 0.26, 0.2, 0x2a2a2e, { outline: 0.03 }); old.position.set(-3.4, 0.13, 2.2); old.rotation.set(0, 0.6, Math.PI / 2 - 0.2); scene.add(old);
      const bench = kit.box(2.4, 0.9, 0.7, 0x6a4a35, { outline: 0.02 }); bench.position.set(-4.6, 0.45, -3.8); scene.add(bench);
      for (let i = 0; i < 6; i++) { const tl = kit.box(0.08, 0.5, 0.04, 0x9aa0a8); tl.position.set(-5.4 + i * 0.3, 2.0, -4.9); scene.add(tl); }
      const tyres = kit.cyl(0.5, 0.5, 0.3, 0x151515, { outline: 0.03 }); tyres.position.set(4.6, 0.15, -3.6); scene.add(tyres);
      const t2 = tyres.clone(); t2.position.y = 0.45; scene.add(t2);
      const chars = {};
      const you = kit.character(YOU); you.root.position.set(-3.4, 0, 3.0); scene.add(you.root); chars.you = you;
      const mech = kit.character(MECH); mech.root.position.set(-2.0, 0, 3.0); scene.add(mech.root); chars.mech = mech;
      kit.face(you, mech); kit.face(mech, you);
      const cash = new THREE.Group();
      for (let i = 0; i < 5; i++) { const b = kit.box(0.3, 0.012, 0.15, 0x7fae86, { outline: 0.08 }); b.position.y = i * 0.014; b.rotation.y = i * 0.05; cash.add(b); }
      const band = kit.box(0.06, 0.08, 0.16, 0xf2e6c8); band.position.y = 0.03; cash.add(band);
      you.hands[1].add(cash); cash.position.set(0, -0.1, 0.08); cash.rotation.set(0, 0, Math.PI / 2);
      return {
        chars, bloom: 0.35, fill: 0.85,
        cams: {
          wide: { pos: [4.8, 3.3, 4.3], look: [0, 1.0, -0.4], fov: 52, aperture: 0.002 },
          bumper: { pos: [1.6, 0.9, 3.2], look: [0, 0.5, 2.2], fov: 42, aperture: 0.004 },
          light: { pos: [2.6, 1.4, 4.3], look: [0.3, 0.8, 2.0], fov: 44, focus: [0.3, 0.8, 2.0], aperture: 0.003 },
          cash: { pos: [-2.7, 2.1, 4.9], look: [-2.7, 1.5, 3.0], fov: 46, aperture: 0.004 },
        },
      };
    },
  },
};
