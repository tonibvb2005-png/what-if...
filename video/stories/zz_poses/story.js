// Test bench (not an episode): every arm pose / body pose side by side, for checking the rig.
const POSES = ['idle', 'cross', 'plead', 'hold', 'tray', 'clipboard', 'phone', 'cover', 'wave', 'point'];
export default {
  title: 'pose test', lines: [],
  setups: {
    bench(kit, scene, args) {
      const { THREE } = kit;
      scene.background = new THREE.Color(0xd8d2c8);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x887766, 1.0));
      const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 8, 6); sun.castShadow = true; scene.add(sun);
      const fl = kit.box(30, 0.1, 10, 0xb9a98f); fl.position.y = -0.05; scene.add(fl);
      const chars = {}, anim = {}, faces = {};
      const all = args.set === 'body' ? ['stand', 'walk', 'walk2', 'run', 'sit', 'kneel'] : POSES;
      const list = args.part === 1 ? all.slice(0, 5) : args.part === 2 ? all.slice(5) : all;
      list.forEach((p, i) => {
        const cfg = [{ shirt: 0xb23a3a, hoodie: true, hairColor: 0x17110d, skin: 'light' }, { shirt: 0x5b6f8f, hairColor: 0x3b2619 }, { skin: 'tan', hat: 'police', shirt: 0x2c4a7a, pants: 0x1f2c45, shoes: 0x141414, vest: 0x1b2d4f }][i % 3];
        const c = kit.character({ ...cfg, seed: i });
        c.root.position.set((i - (list.length - 1) / 2) * 1.6, 0, 0); scene.add(c.root);
        chars['c' + i] = c;
        anim['c' + i] = args.set === 'body' ? { pose: p === 'walk2' ? 'walk' : p } : { arms: p };
        if (p === 'walk2') anim['c' + i].gait = 1;
      });
      const n = list.length;
      return { chars, anim, faces, dof: false, cams: {
        front: { pos: [0, 1.9, 6.2], look: [0, 1.3, 0], fov: 50, push: 0 },
        side: { pos: [5.5, 1.9, 3.2], look: [0, 1.3, 0], fov: 50, push: 0 },
        three: { pos: [-3.5, 2.0, 5.0], look: [0, 1.3, 0], fov: 50, push: 0 },
      } };
    },
  },
};
