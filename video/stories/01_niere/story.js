// Folge 01 – "Die Niere"
// Format: Du-Perspektive, Schock-Hook, Rückblende in kurzen Schlägen, Gegenwart,
// geflüstertes Zitat als Twist, Einsatz beider Seiten, Zeitdruck, Entscheidungsfrage.

const YOU = { skin: 'mid', hair: 'short', hairColor: 0x4a2e1d, shirt: 0x2f5d4e, pants: 0x2b3550, blinkOffset: 0.7 };
const DAD_OLD = { skin: 'sick', hair: 'short', hairColor: 0xe2ddd4, shirt: 0x9fc3e0, sleeves: false, pants: 0x9fc3e0, blinkOffset: 1.9 };
const DAD_YOUNG = { skin: 'mid', hair: 'short', hairColor: 0x3b2418, shirt: 0x6b4a33, pants: 0x30343c, shoes: 0x2a2a2a, blinkOffset: 1.3 };
const KID = { skin: 'mid', hair: 'short', hairColor: 0x4a2e1d, shirt: 0xe8a531, pants: 0x34507a, scale: 0.62, blinkOffset: 0.2 };

const F = {
  dadSick: { eyes: 'half', mouth: 'frown', sick: true, stache: '#bdb6aa', blush: false },
  dadCry: { eyes: 'sad', mouth: 'wobble', sick: true, tear: 'right', stache: '#bdb6aa', blush: false, look: [0, 0.3] },
  dadYoung: { eyes: 'open', mouth: 'flat', stache: '#3b2418', look: [0.6, 0] },
  youShock: { eyes: 'wide', mouth: 'o' },
  youSad: { eyes: 'sad', mouth: 'frown' },
  youCry: { eyes: 'sad', mouth: 'wobble', tear: 'left' },
  youFlat: { eyes: 'half', mouth: 'flat' },
  kidHope: { eyes: 'open', mouth: 'smile', look: [0.7, -0.2] },
  kidCry: { eyes: 'sad', mouth: 'wobble', tear: 'right', look: [0, 0.4] },
};

export default {
  id: '01_niere',
  title: 'Die Niere',
  voice: 'de-DE-ConradNeural',
  rate: '+18%',
  lines: [
    { text: 'Dein Vater hat dich verlassen, als du acht warst.', shots: [
      { setup: 'hosp', cam: 'dadClose', faces: { dad: { ...F.dadSick, look: [0, 0] } }, punch: true, sfx: 'boom' },
      { at: 5, setup: 'hosp', cam: 'ots', faces: { dad: F.dadSick } },
    ] },
    { text: 'Jetzt braucht er deine Niere.', shots: [
      { setup: 'hosp', cam: 'youClose', faces: { you: F.youShock }, punch: true },
    ] },
    { text: 'Er ging an deinem Geburtstag.', shots: [
      { setup: 'flashDoor', cam: 'wide', grade: 'flashback', flash: true, sfx: 'whoosh' },
    ] },
    { text: 'Du hast die ganze Nacht am Fenster gewartet. Mit Kuchen. Acht Kerzen.', shots: [
      { setup: 'flashWin', cam: 'back', grade: 'flashback', sfx: 'rain' },
      { at: 7, setup: 'flashWin', cam: 'cake', grade: 'flashback' },
      { at: 9, setup: 'flashWin', cam: 'kidFace', grade: 'flashback', faces: { kid: F.kidHope } },
    ] },
    { text: 'Er kam nie zurück.', shots: [
      { setup: 'flashWin', args: { out: true }, cam: 'kidFace', grade: 'flashback', faces: { kid: F.kidCry }, punch: true },
    ] },
    { text: 'Zwanzig Jahre später ruft das Krankenhaus an.', shots: [
      { setup: 'sofa', cam: 'phone', faces: { you: { eyes: 'open', mouth: 'flat', look: [0.4, 0.6] } }, overlay: { call: { name: 'Klinikum St. Marien', sub: 'Mobil' } }, sfx: 'buzz', flash: true },
    ] },
    { text: 'Seine Nieren versagen. Ohne Spender: drei Monate.', shots: [
      { setup: 'corridor', cam: 'doc', talk: 'doc', faces: { doc: { eyes: 'half', mouth: 'flat' } } },
      { at: 3, setup: 'corridor', cam: 'doc2', talk: 'doc', faces: { doc: { eyes: 'half', mouth: 'flat' } }, overlay: { stamp: { text: '3 MONATE', delay: 0.6 } } },
    ] },
    { text: 'Seine neue Familie passt nicht. Nur du.', shots: [
      { setup: 'corridor', cam: 'ots', talk: 'doc', faces: { doc: { eyes: 'half', mouth: 'flat' }, you: F.youFlat } },
      { at: 5, setup: 'corridor', cam: 'you', faces: { you: F.youShock }, punch: true, overlay: { stamp: { text: 'NUR DU', top: '25%' } } },
    ] },
    { text: 'Jetzt liegt er vor dir. Gelb, dünn, voller Schläuche.', shots: [
      { setup: 'hosp', cam: 'wide', faces: { dad: F.dadSick, you: F.youFlat }, sfx: 'beep' },
      { at: 5, setup: 'hosp', cam: 'dadClose', faces: { dad: F.dadSick } },
      { at: 7, setup: 'hosp', cam: 'iv', faces: { dad: F.dadSick } },
    ] },
    { text: 'Er flüstert:', shots: [
      { setup: 'hosp', cam: 'dadXClose', faces: { dad: { ...F.dadCry, tear: false, eyes: 'half' } } },
    ] },
    { text: 'Ich hab dir jedes Jahr eine Karte geschrieben. Und nie abgeschickt.', rate: '+8%', shots: [
      { setup: 'hosp', cam: 'dadXClose', talk: 'dad', faces: { dad: F.dadCry } },
      { at: 8, setup: 'hosp', cam: 'youClose', faces: { you: F.youCry } },
    ] },
    { text: 'Neben dem Bett: zwanzig Karten.', shots: [
      { setup: 'hosp', cam: 'cards', punch: true },
      { at: 3, setup: 'hosp', cam: { base: 'cards', push: 0.25 }, overlay: { card: { title: 'Zum 9. Geburtstag', color: '#e46f9a', msgs: [{ text: 'Es tut mir so leid, mein Junge.' }, { text: 'Ich vermisse dich jeden Tag. – Papa', at: 0.5 }] } } },
    ] },
    { text: 'Zuhause wartet dein Sohn. Er ist zwei.', shots: [
      { setup: 'home', cam: 'wide', faces: { son: { eyes: 'open', mouth: 'grin', look: [-0.5, -0.4] }, wife: { eyes: 'open', mouth: 'smile', look: [0.5, 0.5] } } },
      { at: 4, setup: 'home', cam: 'son', faces: { son: { eyes: 'open', mouth: 'grin' } } },
    ] },
    { text: 'Wenn bei der Operation was schiefgeht, wächst er ohne Papa auf.', shots: [
      { setup: 'home', cam: 'son', faces: { son: { eyes: 'open', mouth: 'smile', look: [0, -0.3] } } },
      { at: 5, setup: 'hosp', cam: 'youClose', faces: { you: { ...F.youSad, tear: 'right' } } },
    ] },
    { text: 'Die Schwester kommt rein: Wir brauchen heute eine Antwort.', shots: [
      { setup: 'hosp', args: { nurse: true }, cam: 'door', sfx: 'door' },
      { at: 4, setup: 'hosp', args: { nurse: true }, cam: 'nurse', talk: 'nurse', faces: { nurse: { eyes: 'half', mouth: 'flat' } } },
    ] },
    { text: 'Rettest du ihn… oder lässt du ihn gehen?', hold: 3.6, shots: [
      { sfx: 'boom', split: {
        top: { setup: 'hosp', cam: 'splitTop', faces: { dad: F.dadCry, you: F.youCry } },
        bottom: { setup: 'exit', cam: 'walk' },
      }, overlay: {
        labels: {
          top: { title: 'SPENDEN', sub: 'dein Leben für seins riskieren', color: '#e03131', delay: 0.1 },
          bottom: { title: 'GEHEN LASSEN', sub: 'er stirbt ohne dich', color: '#2a5bd7', delay: 1.2 },
        },
        pill: { text: '+ Folgen für Teil 2', delay: 2.4 },
      } },
    ] },
  ],

  setups: {
    // Krankenzimmer: Vater im Bett, du stehst daneben
    hosp(kit, scene, args) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x8fb5aa);
      kit.lights(scene, { warm: 0xfff1de, key: [-2, 6, 4], intensity: 2.0, amb: 1.1 });
      scene.add(kit.room({ w: 9, d: 10, h: 3.6, wall: 0xa8cdbf, lower: 0x6e9a90, stripe: 0xe0b04a, floor: 0xd8d2c4, tiles: 0xc9c2b2 }));
      const tube = kit.tube(1.8); tube.position.set(0, 3.53, -1); scene.add(tube);
      const win = kit.windowFrame({ w: 1.8, h: 1.4, blinds: true, emissive: 0xffc98a }); win.position.set(-1.4, 2.0, -4.93); scene.add(win);
      const sun = new THREE.PointLight(0xffb070, 5, 8, 1.2); sun.position.set(-1.4, 2.3, -4.0); scene.add(sun);
      const bed = kit.bed({ raised: 0.55 }); bed.position.set(0, 0, -2.8); scene.add(bed);
      const dad = kit.character(DAD_OLD); dad.pose('sit');
      dad.root.position.set(0, 0.62, -3.15); dad.root.rotation.x = -0.32; scene.add(dad.root);
      const iv = kit.ivPole(); iv.position.set(-0.95, 0, -3.0); scene.add(iv);
      const mon = kit.monitor(); mon.position.set(1.0, 0, -3.7); mon.rotation.y = -0.5; scene.add(mon);
      const side = kit.table({ w: 0.6, d: 0.5, h: 0.7, color: 0xd8d0c0 }); side.position.set(1.1, 0, -2.5); scene.add(side);
      const cards = kit.cardBox(); cards.position.set(1.1, 0.74, -2.5); cards.rotation.y = -0.5; scene.add(cards);
      const you = kit.character(YOU); you.root.position.set(1.4, 0, 0.6); scene.add(you.root);
      kit.face(you, dad); you.root.rotation.y += 0.15;
      const door = kit.door({ color: 0xd9d4c8, open: args.nurse ? -1.2 : 0, light: true }); door.position.set(3.0, 0, 4.94); door.rotation.y = Math.PI; scene.add(door);
      const chars = { dad, you };
      if (args.nurse) {
        const nurse = kit.character({ skin: 'tan', shirt: 0x5fb7b4, pants: 0x5fb7b4, hair: 'bun', hairColor: 0x2a1a12, blinkOffset: 2.4 });
        nurse.root.position.set(2.9, 0, 3.4); scene.add(nurse.root); kit.face(nurse, you); chars.nurse = nurse;
      }
      // dad's arm with IV line resting on blanket
      dad.arms[0].rotation.x = -0.9; dad.arms[1].rotation.x = -0.9;
      const cams = {
        dadClose: kit.camOn(dad, { dist: 3.2, dy: 0.25, side: 0.6, fov: 46 }),
        dadXClose: kit.camOn(dad, { dist: 2.3, dy: 0.1, side: 0.2, fov: 44, push: 0.15 }),
        youClose: kit.camOn(you, { dist: 3.0, side: -0.9, fov: 46 }),
        ots: kit.overShoulder(you, dad, { back: 1.6, side: 1.35, up: 0.35, fov: 44 }),
        wide: { pos: [3.6, 3.3, 4.0], look: [0, 1.3, -2.6], fov: 50, push: 0.06 },
        iv: { pos: [-0.3, 2.0, -1.1], look: [-0.95, 1.7, -3.0], fov: 44, push: 0.15 },
        cards: { pos: [0.5, 1.6, -1.2], look: [1.1, 0.95, -2.5], fov: 44, push: 0.12 },
        door: { pos: [-0.8, 2.1, -1.0], look: [2.9, 1.6, 4.0], fov: 44, push: 0.08 },
        splitTop: { pos: [-1.8, 2.6, 0.6], look: [0.5, 1.8, -2.4], fov: 50, push: 0.08 },
      };
      if (chars.nurse) cams.nurse = kit.camOn(chars.nurse, { dist: 3.0, side: 0.7, fov: 46 });
      const sit = { you: F.youFlat, dad: F.dadSick, nurse: { eyes: 'half', mouth: 'flat' } };
      const mon_u = mon.userData.update;
      return { chars, cams, faces: sit, bloom: 0.45, update: (t) => mon_u(t) };
    },

    // Rückblende: Vater geht mit Koffer durch die Haustür, Kind sieht zu
    flashDoor(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x6a5240);
      kit.lights(scene, { warm: 0xffd9a8, key: [3, 6, 2], intensity: 1.6, amb: 0.9 });
      scene.add(kit.room({ w: 7, d: 8, h: 3.4, wall: 0xd9c3a0, lower: 0x9a6f4b, stripe: 0xf2e1c0, floor: 0x8c6646 }));
      const door = kit.door({ color: 0x7a4b2e, open: -1.3, light: true }); door.position.set(0, 0, -3.95); scene.add(door);
      const dad = kit.character(DAD_YOUNG); dad.pose('walk'); scene.add(dad.root);
      const sc = kit.suitcase(); sc.position.set(0, -0.58, 0.12); dad.arms[1].add(sc);
      const kid = kit.character(KID); kid.root.position.set(0.9, 0, 2.0); kid.root.rotation.y = Math.PI; scene.add(kid.root);
      const lamp = kit.lamp(0xffe0a8, 4); lamp.position.set(0, 3.2, 0); scene.add(lamp);
      return {
        chars: { dad, kid }, faces: { kid: { eyes: 'wide', mouth: 'o' }, dad: F.dadYoung },
        cams: { wide: { pos: [2.0, 2.4, 4.4], look: [-0.2, 1.3, -2.6], fov: 46, push: 0.12 } },
        update: (t, local) => { dad.root.position.set(0, 0, -1.2 - local * 0.9); dad.root.rotation.y = Math.PI; },
      };
    },

    // Rückblende: Kind wartet nachts am Fenster mit Kuchen, Regen draußen
    flashWin(kit, scene, args) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x141a33);
      kit.lights(scene, { day: false, warm: 0x8aa0ff, key: [-4, 5, -6], intensity: 0.8, amb: 1.2 });
      scene.add(kit.room({ w: 6, d: 6, h: 3.2, wall: 0x6f6aa8, lower: 0x4a4580, stripe: 0x8f88c8, floor: 0x5a4a6a }));
      const win = kit.windowFrame({ w: 2.2, h: 1.6, night: true }); win.position.set(0, 1.85, -2.95); scene.add(win);
      const tbl = kit.table({ w: 1.6, d: 0.8, h: 0.78, color: 0x8a5a3a }); tbl.position.set(0, 0, -2.2); scene.add(tbl);
      const ck = kit.cake({ candles: 8, lit: args.out ? 0 : 1 }); ck.position.set(0.35, 0.82, -2.2); scene.add(ck);
      const kid = kit.character(KID); kid.pose('sit'); kid.root.position.set(-0.3, 0.5, -0.7); kid.root.rotation.y = Math.PI * 0.92; scene.add(kid.root);
      const stool = kit.box(0.5, 0.5, 0.5, 0x6b4a33); stool.position.set(-0.3, 0.25, -0.65); scene.add(stool);
      const drops = kit.rain(scene, { count: 300, area: 8, center: [0, 0, -6] });
      const moon = new THREE.PointLight(0x8fa8ff, 2, 7); moon.position.set(0, 2.2, -3.8); scene.add(moon);
      if (args.out) { kid.head.rotation.x = 0.25; }
      return {
        chars: { kid }, faces: { kid: args.out ? F.kidCry : F.kidHope }, bloom: 0.6, fill: 0.7,
        cams: {
          back: { pos: [0.7, 1.9, 1.6], look: [-0.1, 1.4, -2.6], fov: 46, push: 0.15 },
          cake: { pos: [1.0, 1.5, -1.2], look: [0.35, 0.95, -2.2], fov: 44, push: 0.2 },
          kidFace: { pos: [0.4, 1.6, -2.45], look: [-0.3, 1.45, -0.75], fov: 48, push: 0.12 },
        },
        update: (t) => { drops(t); ck.userData.update(t); },
      };
    },

    // Gegenwart: du auf dem Sofa, Handy klingelt
    sofa(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x2b2f45);
      kit.lights(scene, { day: false, warm: 0xffd7a0, key: [2, 5, 3], intensity: 1.4, amb: 0.8 });
      scene.add(kit.room({ w: 7, d: 7, h: 3.2, wall: 0x56607e, lower: 0x3d4561, stripe: 0x8a93b5, floor: 0x6b5a4a }));
      const c = kit.couch(0x8a4b3a); c.position.set(0, 0, -2.6); scene.add(c);
      const you = kit.character(YOU); you.pose('sit'); you.root.position.set(0, 0.45, -2.45); scene.add(you.root);
      const ph = kit.phoneProp(); ph.position.set(0, -0.62, 0.12); you.arms[1].add(ph);
      you.arms[1].rotation.x = -1.4; you.arms[1].rotation.z = 0.35;
      const lamp = kit.lamp(0xffd49a, 5); lamp.position.set(-1.8, 2.4, -2.4); scene.add(lamp);
      const tv = kit.box(1.6, 0.9, 0.08, new THREE.MeshBasicMaterial({ color: 0x3a6ea8 })); tv.position.set(0, 1.4, 3.4); scene.add(tv);
      return {
        chars: { you }, faces: { you: F.youFlat },
        cams: { phone: { pos: [1.0, 2.4, 0.5], look: [0, 1.6, -2.45], fov: 46, push: 0.14 } },
      };
    },

    // Klinikflur: Arzt erklärt
    corridor(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0xbfd5d0);
      kit.lights(scene, { warm: 0xfff6ea, key: [1, 6, 3], intensity: 1.8, amb: 1.2 });
      scene.add(kit.room({ w: 5, d: 18, h: 3.4, wall: 0xd7e6e1, lower: 0x7fa9a0, stripe: 0x4b8f86, floor: 0xcfd6d6, tiles: 0xbcc5c5 }));
      for (const z of [-4, 0, 4]) { const t = kit.tube(1.2); t.position.set(0, 3.33, z); scene.add(t); }
      for (const z of [-3, 3]) { const d = kit.door({ color: 0xe0ddd2 }); d.position.set(-2.45, 0, z); d.rotation.y = Math.PI / 2; scene.add(d); }
      const doc = kit.character({ skin: 'tan', hair: 'bald', shirt: 0xf2f2f2, pants: 0x5c7a8f, collar: 0x5fb7b4, blinkOffset: 1.1 });
      doc.pose('clipboard'); doc.root.position.set(0, 0, -2); scene.add(doc.root);
      const clip = kit.box(0.35, 0.45, 0.03, 0x8a6a3a, { outline: 0.05 }); clip.position.set(0, 1.1, 0.45); clip.rotation.x = -0.5; doc.root.add(clip);
      const you = kit.character(YOU); you.root.position.set(0.2, 0, 1.8); scene.add(you.root);
      kit.face(doc, you); kit.face(you, doc);
      return {
        chars: { doc, you }, faces: { doc: { eyes: 'half', mouth: 'flat' }, you: F.youFlat }, bloom: 0.5,
        cams: {
          doc: kit.camOn(doc, { dist: 3.2, side: 1.3, fov: 44 }),
          doc2: kit.camOn(doc, { dist: 2.6, side: -0.9, fov: 44 }),
          ots: kit.overShoulder(you, doc, { back: 1.5, side: -0.9, up: 0.3, fov: 44 }),
          you: kit.camOn(you, { dist: 3.0, side: 0.9, fov: 46, push: 0.18 }),
        },
      };
    },

    // Zuhause: Partnerin mit dem zweijährigen Sohn
    home(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0xf0d9b5);
      kit.lights(scene, { warm: 0xffe4b8, key: [-3, 6, 4], intensity: 2.2, amb: 1.2 });
      scene.add(kit.room({ w: 7, d: 7, h: 3.2, wall: 0xf1d7a8, lower: 0xd59a6a, stripe: 0xffffff, floor: 0xb98a5e }));
      const win = kit.windowFrame({ w: 1.8, h: 1.4, emissive: 0xfff0c8 }); win.position.set(0.8, 1.9, -3.43); scene.add(win);
      const wife = kit.character({ skin: 'light', hair: 'long', hairColor: 0x3a2418, shirt: 0xb04a5a, pants: 0x30405a, blinkOffset: 0.4 });
      wife.pose('hold'); wife.root.position.set(-0.3, 0, -1.2); wife.root.rotation.y = 0.25; scene.add(wife.root);
      const son = kit.character({ skin: 'mid', hair: 'curly', hairColor: 0x5a3a24, shirt: 0x8fd0f0, pants: 0xf2c94c, scale: 0.42, blinkOffset: 2.0 });
      son.root.position.set(0.32, 0.88, 0.42); son.root.rotation.y = 0.1; wife.root.add(son.root);
      son.legs.forEach(l => l.rotation.x = -1.2);
      const toy = kit.sph(0.18, 0xe03131, { outline: 0.05 }); toy.position.set(1.0, 0.18, 0.3); scene.add(toy);
      return {
        chars: { wife, son }, faces: { wife: { eyes: 'open', mouth: 'smile' }, son: { eyes: 'open', mouth: 'grin' } }, bloom: 0.5,
        cams: {
          wide: { pos: [1.6, 2.3, 3.2], look: [-0.25, 1.7, -1.0], fov: 46, push: 0.12 },
          son: { pos: [1.3, 2.05, 1.1], look: [0.15, 1.85, -0.75], fov: 40, push: 0.15 },
        },
        update: (t) => { son.root.rotation.z = Math.sin(t * 2) * 0.05; },
      };
    },

    // Du gehst den Flur entlang weg (Rückenansicht)
    exit(kit, scene) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0x9fb4b4);
      kit.lights(scene, { warm: 0xdfe8ff, key: [1, 6, -3], intensity: 1.4, amb: 1.0 });
      scene.add(kit.room({ w: 4, d: 16, h: 3.2, wall: 0xc8d8d4, lower: 0x6f9890, stripe: 0x4b8f86, floor: 0xbfc6c6, tiles: 0xadb5b5 }));
      for (const z of [-6, -2, 2]) { const t = kit.tube(1.2); t.position.set(0, 3.13, z); scene.add(t); }
      const exitDoor = kit.door({ color: 0xd0d0c8, open: -1.1, light: true }); exitDoor.position.set(0, 0, -7.95); scene.add(exitDoor);
      const you = kit.character(YOU); you.pose('walk'); you.root.rotation.y = Math.PI; scene.add(you.root);
      return {
        chars: { you }, faces: { you: F.youSad }, bloom: 0.6,
        cams: { walk: { pos: [0.6, 2.3, 4.5], look: [0, 1.6, -4], fov: 42, push: 0.05 } },
        update: (t, local) => { you.root.position.set(0, 0, 1.5 - local * 0.8); },
      };
    },
  },
};
