// Koepfe, Oberkoerper und Haende. Koordinaten: Gesichtsmitte 0,0; Kinn bei y=225.
const FIG = {
  jonas: { skin: '#d9a283', dark: '#7d4540', mid: '#b97a63', light: '#f6cfae', lip: '#b56a5f', lipD: '#84433f', iris: '#5b7f8c', brow: '#3a2620', hair: ['#35231a', '#3e2a20', '#462f24', '#4d3528'], jaw: 0 },
  opa: { skin: '#dcae95', dark: '#7a4843', mid: '#bd8672', light: '#f7d8c2', lip: '#b17a70', lipD: '#87524d', iris: '#6b8290', brow: '#a9a5a4', hair: ['#8f8e93', '#a3a2a7', '#b4b3b7', '#c4c3c6'], jaw: 0 },
  oma: { skin: '#e6bda6', dark: '#7f4c46', mid: '#c48e7a', light: '#fbe0cc', lip: '#b8736c', lipD: '#87484a', iris: '#6f8796', brow: '#a8a09c', hair: ['#9b989c', '#b0adb0', '#c2bfc1', '#d2cfd0'], jaw: 0, mantel: '#6a4a62' },
  lena: { skin: '#e2ae91', dark: '#8a4a45', mid: '#c58570', light: '#fcd9bf', lip: '#c4686a', lipD: '#96474c', iris: '#5f8068', brow: '#5a3b27', hair: ['#5f3f27', '#6d4a2f', '#785436', '#835e3e'], jaw: 0 },
  jesus: { skin: '#b97d58', dark: '#55291f', mid: '#96593f', light: '#e6b080', lip: '#9a574a', lipD: '#643029', iris: '#5a3520', brow: '#24140f', hair: ['#2a1a14', '#32201a', '#39251c', '#3f2a20'], jaw: 6 }
};
const JONAS_GESICHT = [[0, -262], [-92, -236], [-140, -160], [-149, -70], [-148, -8], [-143, 44], [-134, 92], [-117, 136], [-84, 174], [-46, 200], [0, 208], [46, 200], [84, 174], [117, 136], [134, 92], [143, 44], [148, -8], [149, -70], [140, -160], [92, -236]];
const LENA_GESICHT = [[0, -262], [-90, -236], [-136, -160], [-145, -70], [-144, -8], [-138, 44], [-126, 92], [-104, 138], [-70, 178], [-34, 203], [0, 209], [34, 203], [70, 178], [104, 138], [126, 92], [138, 44], [144, -8], [145, -70], [136, -160], [90, -236]];
const LE = w => w === 'lena' || w === 'oma'; // Frauen teilen den Kopfbau
function faceShape(j, who) { if (who === 'opa') return S(JONAS_GESICHT.map(([x, y]) => [x * (y > 60 && y < 190 ? .955 : 1), y])); if (LE(who)) return S(LENA_GESICHT); if (who === 'jonas') return S(JONAS_GESICHT); return S([[0, -262], [-92, -236], [-142, -160], [-151, -70], [-149, 15], [-140, 85], [-116 - j, 150], [-66, 206], [0, 226], [66, 206], [116 + j, 150], [140, 85], [149, 15], [151, -70], [142, -160], [92, -236]]); }
// key: Lichtfarbe, side: Seite des Lichts (-1 links, 1 rechts), yaw: Kopfdrehung -1..1
function buildHead(who, { scale = 1.6, side = 1, key = '#ffd9a0', rim = '#7fa6ff', shade = .3, yaw = 0, licht = 'zimmer' } = {}) {
  const F = FIG[who], w = 760 * scale, h = 1000 * scale;
  GLANZ = who === 'opa' || who === 'oma' ? '#e4e3e8' : '#c08a62'; const back = layer(w, h), face = layer(w, h), front = layer(w, h);
  for (const g of [back, face, front]) { g.translate(w / 2, 420 * scale); g.scale(scale, scale); }
  const y = yaw * 24, shape = faceShape(F.jaw, who), sh = -side, jung = who !== 'jesus', jo = who === 'jonas' || who === 'opa', opa = who === 'opa' || who === 'oma', le = LE(who), nb = le ? .86 : 1;
  if (le) { // langes, leicht gewelltes Haar hinter dem Gesicht
    fill(back, S([[0, -300], [-108, -284], [-168, -200], [-182, -60], [-184, 90], [-196, 240], [-200, 400], [-150, 470], [-60, 430], [60, 430], [150, 470], [200, 400], [196, 240], [184, 90], [182, -60], [168, -200], [108, -284]]), mix(F.hair[0], '#000000', .4));
    const r = rng(18); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const u = i / 12, ph = u * 1.6 + r() * .6, len = 440 + r() * 90, x = lerp(196, 70, u), pts = []; for (let k = 0; k <= 9; k++) { const q = k / 9; pts.push([s * (x * (.92 + q * .12) + Math.sin(q * 6 + ph) * (4 + 11 * q)), lerp(-120, len, q)]); } lock(back, pts, 46 + r() * 12, mix(F.hair[0], '#000000', .22), r); }
    shadeHair(back, side, F.hair[2], []);
  } else if (who === 'jesus') { // Haar hinter dem Gesicht, schulterlang
    fill(back, S([[0, -300], [-110, -284], [-176, -200], [-192, -60], [-190, 90], [-196, 220], [-170, 310], [-90, 300], [90, 300], [170, 310], [196, 220], [190, 90], [192, -60], [176, -200], [110, -284]]), mix(F.hair[0], '#000000', .3));
    const r = rng(17);
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const u = i / 14, ph = u * 2.2 + r() * .7, len = 300 + r() * 80, x = lerp(204, 84, u); const pts = [];
      for (let k = 0; k <= 9; k++) { const q = k / 9; pts.push([s * (x * (.9 + q * .16) + Math.sin(q * 9 + ph) * (7 + 19 * q)), lerp(-120, len, q)]); } lock(back, pts, 44 + r() * 14, mix(F.hair[0], '#000000', .18), r); }
    shadeHair(back, side, F.hair[2], []);
  } else for (const s of [-1, 1]) { const e = S([[s * 143, -34], [s * 163, -50], [s * 177, -28], [s * 172, 18], [s * 158, 52], [s * 143, 50]]); fill(back, e, mix(F.skin, F.dark, s === side ? .12 : .5)); line(back, L([[s * 152, -26], [s * 166, -26], [s * 163, 8], [s * 153, 26]]), rgba(F.dark, .6), 4); }
  const g = face;
  fill(g, shape, F.skin);
  inside(g, shape, () => {
    // grosse Lichtfuehrung
    g.fillStyle = hgrad(g, side * 165, -side * 165, [[0, rgba(key, .12)], [.38, rgba(key, .02)], [.62, rgba(F.dark, .2 * shade)], [1, rgba(F.dark, .95 * shade)]]); g.fillRect(-200, -300, 400, 560);
    soft(g, S([[sh * 34 + y, -70], [sh * 168, -110], [sh * 175, 250], [sh * 10, 250], [sh * 44, 160], [sh * 76, 100], [sh * 104, 40], [sh * 60, -10]]), rgba(F.dark, .5 * shade), 16);
    if (who === 'jesus') soft(g, S([[-170, 175], [-90, 192], [0, 214], [90, 192], [170, 175], [160, 260], [-160, 260]]), rgba(F.dark, .5), 14); // Kinnunterseite
    soft(g, S([[-160, -270], [160, -270], [150, -170], [0, -205], [-150, -170]]), rgba(F.dark, .6), 14); // Haaransatz
    soft(g, S([[side * 78, 30], [side * 130, 0], [side * 126, 70], [side * 90, 92]]), rgba(F.light, .55), 16);
    soft(g, S([[-50 + y, -165], [50 + y, -165], [62 + y, -100], [-46 + y, -100]]), rgba(F.light, .35), 20);
    for (const s of [-1, 1]) soft(g, ell(s * 92 + y * .6, 74, 40, 28), rgba('#c4574a', le ? .26 : .18), 14); // Wangen
    // Augenhoehlen
    for (const s of [-1, 1]) soft(g, S([[s * 24 + y, -42], [s * 66 + y, -54], [s * 112 + y * .6, -34], [s * 108 + y * .6, 8], [s * 66 + y, 26], [s * 30 + y, 12]]), rgba(F.dark, s === side ? .38 : .5), 10);
  });
  // Nase
  const ny = y * 1.7;
  soft(g, S([[sh * 10 + y, -40], [sh * 17 + ny, 20], [sh * 34 + ny, 80], [sh * 20 + ny, 98], [sh * 6 + ny, 60], [sh * 4 + y, 0]]), rgba(F.dark, .5), 6);
  soft(g, S([[-26 + ny, 94], [0 + ny, 106], [26 + ny, 94], [16 + ny, 112], [-16 + ny, 112]]), rgba(F.dark, .55), 5);
  soft(g, L([[side * 3 + y, -34], [side * 4 + ny, 24], [side * 2 + ny, 62]]), rgba(F.light, .6), 5, 9);
  soft(g, ell(side * 5 + ny, 78, 11, 9), rgba(F.light, .75), 5);
  for (const s of [-1, 1]) { soft(g, taper([[s * 20 * nb + ny, 97], [s * 29 * nb + ny, 94], [s * 33 * nb + ny, 82], [s * 27 * nb + ny, 68]], 6, .6), rgba(F.dark, le ? .5 : .8), 1); soft(g, ell(s * 13 * nb + ny, 96, 9, 4, s * -.25), rgba('#2a100e', .85), 1.6); }
  // Philtrum, Mundwinkel, Falten
  soft(g, L([[ny, 112], [ny, 126]]), rgba(F.dark, .3), 3, 6);
  for (const s of [-1, 1]) soft(g, L([[s * 38 + ny, 88], [s * 58 + y, 116], [s * 62 + y, 140]]), rgba(F.dark, le ? .1 : .32), 4, 5);
  if (jo) inside(g, shape, () => { // nur ein weicher Bartschatten, keine Striche
    soft(g, S([[-150, 84], [-108, 104], [-70, 118], [-40, 112], [0, 116], [40, 112], [70, 118], [108, 104], [150, 84], [120, 240], [-120, 240]]), rgba('#4a2f2c', .2), 16); soft(g, L([[-140, 60], [-117, 138], [-84, 176], [-44, 204], [0, 212], [44, 204], [84, 176], [117, 138], [140, 60]]), rgba(F.dark, .3), 12, 14); });
  // Stirn
  if (who === 'jesus') for (const o of [0, 26]) soft(g, L([[-60 + y, -118 - o], [y, -124 - o], [60 + y, -118 - o]]), rgba(F.dark, .16), 3, 4);
  if (opa) { const f = (p, a2, b2, w2) => { soft(g, L(p), rgba(F.dark, a2), b2, w2); soft(g, L(p.map(([x, y2]) => [x, y2 + 5])), rgba(F.light, a2 * .6), b2, w2); }; for (const [o, a2] of [[0, .4], [24, .36], [47, .26]]) f([[-78 + y, -100 - o], [-30 + y, -108 - o], [16 + y, -104 - o], [76 + y, -101 - o]], a2, 2.6, 4);
    for (const q2 of [-1, 1]) { f([[q2 * 36 + ny, 84], [q2 * 58 + y, 112], [q2 * 66 + y, 146], [q2 * 62 + y, 166]], .5, 3, 5); for (const [dy, l2] of [[-12, 24], [2, 27], [15, 22]]) f([[q2 * 101 + y * .6, dy * .7], [q2 * (101 + l2) + y * .6, dy * 1.9]], .34, 1.8, 3); f([[q2 * 38 + y, 24], [q2 * 62 + y, 36], [q2 * 92 + y, 26]], .42, 3, 4); f([[q2 * 42 + y, 33], [q2 * 66 + y, 46], [q2 * 90 + y, 37]], .24, 3, 4); soft(g, S([[q2 * 96, 84], [q2 * 120, 90], [q2 * 108, 140], [q2 * 80, 146]]), rgba(F.dark, .3), 12); f([[q2 * 10 + y, -66], [q2 * 12 + y, -46]], .34, 2, 3.4); } }
  // Hautstruktur
  inside(g, shape, () => { const r = rng(77); for (let i = 0; i < 3600; i++) { g.fillStyle = rgba(r() < .5 ? F.dark : F.light, .03 + r() * .05); g.fill(ell(-160 + r() * 320, -250 + r() * 480, .8 + r() * 1.1, .8 + r())); } });
  if (who === 'jesus') { // Bart
    inside(g, S([[-160, 20], [160, 20], [170, 300], [-170, 300]]), () => {
      const beard = S([[-150, 32], [-134, 78], [-104, 118], [-60 + y, 116], [-34 + ny, 110], [ny, 119], [34 + ny, 110], [60 + y, 116], [104, 118], [134, 78], [150, 32], [146, 110], [124, 176], [82, 232], [36, 268], [0, 276], [-36, 268], [-82, 232], [-124, 176], [-146, 110]]);
      soft(g, beard, rgba(F.hair[0], .9), 5);
      for (const s of [-1, 1]) { strands(g, [[s * 148, 40], [s * 146, 100], [s * 118, 180], [s * 50, 262]], [[s * 108, 120], [s * 92, 150], [s * 62, 200], [s * 14, 272]], 260, F.hair, { w: 5, jit: 9, seed: 31 + s });
        strands(g, [[s * 62 + y, 158], [s * 58 + y, 190], [s * 30, 240], [s * 12, 276]], [[y, 176], [y * .5, 200], [s * 3, 240], [0, 282]], 150, F.hair, { w: 5, jit: 8, seed: 41 + s });
        strands(g, [[ny + s * 3, 112], [s * 34 + ny, 114], [s * 66 + y, 136], [s * 78 + y, 172]], [[ny + s * 3, 126], [s * 30 + ny, 128], [s * 56 + y, 142], [s * 70 + y, 176]], 130, F.hair, { w: 5, jit: 4, seed: 51 + s }); }
    });
  }
  // Kantenlicht auf der Schattenseite
  if (who !== 'jesus') inside(g, shape, () => soft(g, L([[sh * 146, -150], [sh * 152, -60], [sh * 150, 20], [sh * 141, 88], [sh * 126, 120]]), rgba(rim, .22), 8, 9));
  // Haar vorn
  const q = front;
  if (le) { const r = rng(30), px = -26 + y * .4; // Scheitel leicht seitlich, Haar faellt ueber die Schultern
    for (const s of [-1, 1]) {
      fill(q, S([[px, -302], [s * 80, -292], [s * 150, -226], [s * 172, -110], [s * 176, 60], [s * 148, 60], [s * 140, -40], [s * 118, -124], [lerp(px, s * 118, .5), -178], [px, -214]]), F.hair[0]);
      const n = 16; for (let i = 0; i < n; i++) { const u = i / (n - 1), ph = .8 + u * 1.3 + r() * .5, end = lerp(505, 470, u) + (r() - .5) * 70, top = [[px - s * 3, lerp(-300, -216, u)], [lerp(px, s * lerp(168, 128, u), .5), lerp(-292, -188, u)], [s * lerp(160, 116, u), lerp(-214, -128, u)], [s * lerp(182, 139, u), lerp(-80, -34, u)]], pts = [...top];
        for (let k = 1; k <= 8; k++) { const e = k / 8; pts.push([s * (lerp(184, 143, u) + Math.sin(e * 1.9) * 16 + e * e * lerp(26, -34, u) + Math.sin(e * 5.6 + ph) * (3 + 11 * e)), lerp(lerp(-80, -34, u), end, e)]); }
        lock(q, pts, lerp(38, 31, u) + r() * 7, F.hair[1 + Math.floor(r() * 3)], r); } }
    shadeHair(q, side, F.hair[2], [[[[side * 30, -266], [side * 96, -240], [side * 144, -164], [side * 158, -70]], 44, .5], [[[side * 172, 60], [side * 178, 160], [side * 172, 260]], 30, .3], [[[-side * 60, -258], [-side * 104, -226], [-side * 142, -160]], 32, .18]]);
  } else if (who === 'jesus') { const r = rng(29);
    for (const s of [-1, 1]) {
      fill(q, S([[y * .4, -300], [s * 84, -292], [s * 156, -226], [s * 180, -110], [s * 176, 0], [s * 150, 0], [s * 142, -70], [s * 112, -142], [s * 56, -192], [y * .4, -216]]), F.hair[0]);
      // Locken vom Scheitel nach aussen: aussen zuerst, am Gesicht zuletzt
      const n = 17; for (let i = 0; i < n; i++) { const u = i / (n - 1), ph = 1.2 + u * 1.7 + r() * .5, end = lerp(330, 250, u) + (r() - .5) * 90;
        const top = [[y * .4 - s * 3, lerp(-300, -222, u)], [s * lerp(92, 48, u), lerp(-290, -200, u)], [s * lerp(166, 112, u), lerp(-214, -138, u)], [s * lerp(190, 142, u), lerp(-90, -52, u)]], pts = [...top];
        for (let k = 1; k <= 7; k++) { const e = k / 7; pts.push([s * (lerp(192, 150, u) + e * lerp(18, 26, u) + Math.sin(e * 8.4 + ph) * (8 + 17 * e)), lerp(lerp(-90, -52, u), end, e)]); }
        lock(q, pts, lerp(40, 34, u) + r() * 8, F.hair[1 + Math.floor(r() * 3)], r); }
    }
    shadeHair(q, side, F.hair[2], [[[[side * 30, -262], [side * 100, -236], [side * 150, -160], [side * 164, -70]], 46, .42], [[[side * 178, 40], [side * 184, 110], [side * 178, 170]], 34, .25], [[[-side * 40, -262], [-side * 100, -232], [-side * 146, -160]], 34, .14]]);
  } else { const r = rng(12);
    fill(q, S([[-150, -44], [-160, -120], [-156, -204], [-118, -268], [-40, -304], [44, -306], [118, -270], [158, -204], [162, -120], [150, -44], [143, -92], [134, -146], [104, -178], [50, -190], [-10, -194], [-70, -186], [-118, -160], [-138, -110]]), F.hair[0]);
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const u = i / 15, x = lerp(160, 146, r()), y0 = lerp(-196, -92, u); lock(q, [[s * (x - 22), y0 - 34], [s * (x + 3), y0 + 6], [s * (x + 3), y0 + 36], [s * (x - 7), y0 + 62]], 19, F.hair[1], r); }
    // Deckhaar in Reihen, von hinten nach vorn, weich zur Seite fallend
    for (let row = 0; row < 6; row++) { const v = row / 5, n = 13; for (let i = 0; i < n; i++) { const u = (i + (row % 2) * .5) / n, a = lerp(-1.12, 1.0, u), R = lerp(128, 142, v), x = Math.sin(a) * R + (r() - .5) * 12, y0 = lerp(-248, -178, v) + (1 - Math.cos(a)) * lerp(96, 50, v) + (r() - .5) * 10, k = lerp(1, .5, Math.max(0, u - .5) * 2) * (.85 + r() * .35);
      lock(q, [[x - 6, y0 + 6], [x + 1, y0 - 30 * k], [x + 26 * k, y0 - 56 * k], [x + 62 * k, y0 - 58 * k], [x + 92 * k, y0 - 32 * k], [x + 104 * k, y0 - 2 * k]], 34 * (.7 + .3 * k), F.hair[1 + Math.floor(r() * 3)], r); } }
    shadeHair(q, side, F.hair[2], [[side > 0 ? [[20, -282], [80, -274], [128, -226], [148, -160]] : [[-20, -282], [-80, -274], [-128, -226], [-148, -160]], 60, .38]]);
  }
  if (jo) { const z = rng(9), H = [[-146, 10], [-145, -40], [-141, -92], [-131, -128], [-106, -154], [-70, -166], [-28, -170], [18, -174], [62, -172], [102, -160], [130, -130], [141, -92], [145, -40], [146, 10]], yl = x => { for (let k = 1; k < H.length; k++) if (x <= H[k][0]) { const u = (x - H[k - 1][0]) / (H[k][0] - H[k - 1][0]); return lerp(H[k - 1][1], H[k][1], u); } return 0; };
    fill(q, S([...H, [152, -60], [158, -150], [120, -230], [0, -260], [-120, -230], [-158, -150], [-152, -60]], .9), F.hair[1]);
    // vordere Straehnen wachsen am Haaransatz und fallen zur Seite
    for (let i = 0; i < 30; i++) { const x = lerp(-126, 122, (i + z() * .6) / 30), y0 = yl(x) + 6; lock(q, [[x - 4, y0], [x + 2, y0 - 26], [x + 22, y0 - 50], [x + 50, y0 - 60], [x + 74, y0 - 50]].map(([a, b]) => [Math.min(a, 150), b]), 24, F.hair[1 + Math.floor(z() * 2)], z); }
    q.save(); q.globalCompositeOperation = 'destination-out'; const HW = H.map(([a, b], i) => [a, b + (i > 3 && i < 11 ? [5, -4, 6, -3, 4, -5, 3][i - 4] : 0)]); soft(q, S([...HW, [140, 90], [0, 120], [-140, 90]], .9), '#000', 2.6); q.restore();
  }
  const lt = LICHT[licht](side), rel = q => { q.translate(w / 2, 420 * scale); q.scale(scale, scale); const up = (p, a, b, l) => soft(q, p, `rgba(255,255,255,${a})`, b, l), dn = (p, a, b, l) => soft(q, p, `rgba(0,0,0,${a})`, b, l);
    up(ell(y, -130, 105, 80), .22, 34); for (const s of [-1, 1]) { up(ell(s * 98 + y * .6, 48, 44, 34), .38, 20); dn(ell(s * 64 + y, -6, 46, 26), .55, 13); up(L([[s * 26 + y, -46], [s * 66 + y, -58], [s * 108 + y * .6, -40]]), .34, 10, 16); up(ell(s * 64 + y, -8, 25, 14), .4, 8); dn(ell(s * 92 + y * .4, 118, 34, 40), .3, 20); up(ell(s * 20 + ny, 86, 13, 12), .4, 6); }
    up(S([[-9 + y, -46], [9 + y, -46], [12 + ny, 20], [20 + ny, 78], [0 + ny, 98], [-20 + ny, 78], [-12 + ny, 20]]), .75, 8); up(ell(ny, 78, 17, 15), .55, 8); dn(ell(ny, 108, 30, 9), .4, 7); up(ell(ny * .85, 137, 40, 9), .3, 6); up(ell(ny * .85, 156, 32, 9), .36, 6); dn(ell(ny * .85, jung ? 170 : 178, 34, 7), jung ? .28 : .4, 8); if (who === 'jesus') up(ell(y * .5, 202, 40, 22), .4, 14); else up(ell(y * .6, 186, 32, 15), .22, 14); };
  // Rundung aus einer etwas groesseren Form rechnen, damit an der Kieferkante kein heller Saum entsteht
  let form = null; if (jung) { form = layer(face.canvas.width, face.canvas.height); const cx = w / 2, cy = 395 * scale, k = 1.1; form.setTransform(k, 0, 0, k, cx - cx * k, cy - cy * k); form.drawImage(face.canvas, 0, 0); form = form.canvas; }
  const kf = lichtkarte(face.canvas, jung ? { ...lt, rim: lt.rim.map(v => v * .45), sp: lt.sp * .7 } : lt, { rad: jung ? [150 * scale, 90 * scale] : [120 * scale, 40 * scale], tief: .8, form, relief: rel, rk: scale * .62, haut: 1 }); if (who === 'jesus') { // Bart behaelt seine Farbe
    const bz = S([[-160, 34], [-128, 92], [-60 + y, 112], [ny, 114], [60 + y, 112], [128, 92], [160, 34], [160, 300], [-160, 300]]); for (const [k, op, a] of [['mul', 'saturation', .9], ['add', 'destination-out', .75]]) { const z = kf[k].getContext('2d'); z.setTransform(scale, 0, 0, scale, w / 2, 420 * scale); z.globalAlpha = a; z.globalCompositeOperation = op; const lip = new Path2D(bz); soft(z, lip, '#777777', 8); z.globalAlpha = 1; z.setTransform(1, 0, 0, 1, 0, 0); if (k === 'mul') { z.globalCompositeOperation = 'destination-in'; z.drawImage(face.canvas, 0, 0); } } }
  const ohr = jo ? { rad: [16 * scale] } : { rad: [90 * scale, 14 * scale], tief: .7 };
  belichte(back.canvas, jo ? lt : haarlicht(lt), ohr); { const hl = haarlicht(lt); belichte(front.canvas, hl, { rad: [70 * scale, 16 * scale], tief: .8 }); if (jo) { q.save(); q.globalCompositeOperation = 'source-atop'; soft(q, L([[-144, -20], [-141, -92], [-131, -128], [-106, -154], [-70, -166], [-28, -171], [18, -174], [62, -172], [102, -160], [130, -130], [141, -92], [144, -20]]), rgba(mix(F.hair[0], '#000000', .35), .85), 4, 11); q.restore(); } }
  if (who === 'oma') for (const c of [back, front]) { c.save(); c.globalCompositeOperation = 'destination-out'; soft(c, S([[-420, 176], [-190, 196], [-130, 168], [0, 300], [130, 168], [190, 196], [420, 176], [420, 760], [-420, 760]], .6), '#000', 7); c.restore(); } // kinnlang
  // Haar wirft Schatten auf das Gesicht
  { const f = face.getTransform(); face.save(); face.setTransform(1, 0, 0, 1, 0, 0); face.globalCompositeOperation = 'source-atop'; face.filter = `brightness(0) blur(${9 * scale}px)`; face.globalAlpha = .5; face.drawImage(front.canvas, -side * 5 * scale, (licht === 'feuer' ? -2 : 12) * scale); face.restore(); }
  return { kf, who, F, scale, side, key, rim, yaw, y, ny, back: back.canvas, face: face.canvas, front: front.canvas, ox: w / 2, oy: 420 * scale, shade };
}
// Augen, Brauen und Mund werden je Bild gezeichnet.
// st: blick [x,y], lid 0 offen..1 zu, brow (Sorge) -1..1, mund 0..1, smile -1..1
function drawHead(g, hd, { blick = [0, 0], lid = 0, brow = 0, mund = 0, smile = 0, rund = .4 } = {}) {
  const { F, y, ny, side, scale } = hd, le = LE(hd.who), put = c => g.drawImage(c, -hd.ox / scale, -hd.oy / scale, c.width / scale, c.height / scale);
  put(hd.face);
  for (const s of [-1, 1]) {
    const cx = s * 64 + y, cy = -8, far = 1 - Math.max(0, s * hd.yaw) * .14, wd = (le ? 36 : 33) * far, up = lerp(le ? 16.5 : 14, -5, lid), dn = 11 + smile * -1.5;
    const almond = new Path2D(); almond.moveTo(cx - s * wd, cy + 5); almond.bezierCurveTo(cx - s * wd * .45, cy - up * 1.25, cx + s * wd * .45, cy - up * 1.3, cx + s * wd, cy - 1); almond.bezierCurveTo(cx + s * wd * .5, cy + dn * 1.15, cx - s * wd * .4, cy + dn * 1.25, cx - s * wd, cy + 5);
    if (lid < .92) { fill(g, almond, s === side ? '#efe4da' : '#c9bfc4');
      inside(g, almond, () => { const ix = cx + blick[0] * 11, iy = cy - 1 + blick[1] * 8;
        const q = g.createRadialGradient(ix, iy + 4, 2, ix, iy, 16); q.addColorStop(0, mix(F.iris, '#ffffff', .22)); q.addColorStop(.7, F.iris); q.addColorStop(1, mix(F.iris, '#000000', .65)); g.fillStyle = q; g.fill(ell(ix, iy, 15.5, 15.5)); fill(g, ell(ix, iy, 7, 7), '#0c0708');
        soft(g, L([[cx - s * wd, cy - 4], [cx, cy - up], [cx + s * wd, cy - 8]]), 'rgba(40,16,20,.55)', 4, 13);
        fill(g, ell(ix + side * 5, iy - 5, 3.6, 3.6), 'rgba(255,250,240,.95)'); fill(g, ell(ix - side * 5, iy + 6, 2, 2), 'rgba(255,240,220,.4)'); fill(g, ell(cx - s * (wd - 4), cy + 4, 4, 3), 'rgba(190,110,100,.7)'); }); }
    else fill(g, almond, mix(F.skin, F.dark, .35));
    // Lid
    const lidP = new Path2D(); lidP.moveTo(cx - s * wd, cy + 5); lidP.bezierCurveTo(cx - s * wd * .45, cy - up * 1.25, cx + s * wd * .45, cy - up * 1.3, cx + s * (wd + 4), cy - 3); 
    const skinLid = new Path2D(); skinLid.moveTo(cx - s * (wd + 2), cy + 3); skinLid.bezierCurveTo(cx - s * wd * .5, cy - 29, cx + s * wd * .5, cy - 31, cx + s * (wd + 5), cy - 6); skinLid.lineTo(cx + s * (wd + 4), cy - 3); skinLid.bezierCurveTo(cx + s * wd * .45, cy - up * 1.3, cx - s * wd * .45, cy - up * 1.25, cx - s * wd, cy + 5); skinLid.closePath();
    fill(g, skinLid, mix(F.skin, F.dark, s === side ? .26 : .5));
    line(g, L([[cx - s * (wd - 2), cy - 8], [cx - s * 8, cy - 25], [cx + s * 14, cy - 25], [cx + s * (wd + 6), cy - 9]]), rgba(F.dark, .6), 2.4);
    line(g, lidP, '#1b0d0d', le ? 5.6 : 4.6);
    if (le) for (const [k, l] of [[.84, 6], [1, 9]]) { const X = cx + s * wd * k, Y = cy - 1 - up * (1 - k) * 1.5; line(g, L([[X, Y], [X + s * l * .6, Y - l * .35], [X + s * l, Y - l * .75]]), '#1b0d0d', 2.2); }
    line(g, L([[cx - s * (wd - 6), cy + 9], [cx, cy + dn + 3], [cx + s * (wd - 2), cy + 3]]), rgba(F.dark, .6), 2);
    soft(g, L([[cx - s * 24, cy + 22], [cx, cy + 28], [cx + s * 24, cy + 20]]), rgba(F.dark, .3), 3, 4);
    // Braue
    const b = brow + (hd.who === 'jesus' ? .38 : le ? .3 : 0), A = [[cx - s * 36, -44 - b * 17], [cx - s * 4, -57 - b * 3], [cx + s * 28, -56 + b * 3], [cx + s * 48, -43 + b * 8]], B = (le ? [[cx - s * 34, -36 - b * 17], [cx - s * 2, -49 - b * 3], [cx + s * 28, -50 + b * 3], [cx + s * 46, -41 + b * 8]] : [[cx - s * 34, -30 - b * 17], [cx - s * 2, -44 - b * 3], [cx + s * 28, -47 + b * 3], [cx + s * 46, -41 + b * 8]]);
    soft(g, S([...A, ...[...B].reverse()], .8), rgba(F.brow, .75), 2.5);
    strands(g, A, B, 60, [F.brow, F.hair[1]], { w: 4, jit: 2.5, seed: 100 + s });
  }
  // Mund
  const o = mund * 21, w = (le ? 41 : 46) - rund * mund * 9 + smile * 6, my = 146, vo = le ? 1.2 : 0, up = smile * 5, x0 = ny * .85;
  const top = [[x0 - w, my - up], [x0 - 20, my - 1 - o * .16], [x0, my + 1 - o * .16], [x0 + 20, my - 1 - o * .16], [x0 + w, my - up]];
  const bot = [[x0 + w * .55, my + 2 + o * .85], [x0, my + 3 + o], [x0 - w * .55, my + 2 + o * .85]];
  if (mund > .04) { const m = S([...top, ...bot], .9); fill(g, m, '#2b0f12'); inside(g, m, () => { fill(g, rect(x0 - 26, my - 6, 52, 8 + o * .2, 3), '#d9cdc2'); soft(g, ell(x0, my + o + 5, 24, 9), '#8a3f3f', 3); }); }
  const lipU = S([...top.map(p => p), [x0 + 24, my - 10 - vo * .5 - o * .2], [x0 + 9, my - 15 - vo * .6 - o * .2], [x0, my - 12 - vo * .4 - o * .2], [x0 - 9, my - 15 - vo * .6 - o * .2], [x0 - 24, my - 10 - vo * .5 - o * .2]], .8);
  fill(g, lipU, rgba(F.lipD, .8));
  const lipL = S([[x0 - w + 5, my - up + 2], [x0 - w * .5, my + 3 + o * .85], [x0, my + 4 + o], [x0 + w * .5, my + 3 + o * .85], [x0 + w - 5, my - up + 2], [x0 + 24, my + 14 + vo * .7 + o], [x0, my + 19 + vo + o], [x0 - 24, my + 14 + vo * .7 + o]], .8);
  fill(g, lipL, rgba(F.lip, .85)); soft(g, ell(x0 + side * 8, my + 10 + o, 15, 3.5), rgba(F.light, .5), 2.5);
  if (mund <= .04) line(g, L(top), rgba('#33120f', .85), 3);
  soft(g, L([[x0 - 26, my + 27 + o], [x0, my + 31 + o], [x0 + 26, my + 27 + o]]), rgba(F.dark, .4), 4, 6);
  if (hd.who === 'jesus') for (const s of [-1, 1]) strands(g, [[x0 + s * 6, 122], [x0 + s * 28, 124], [x0 + s * 52, 136], [x0 + s * 64, 158]], [[x0 + s * 4, 131], [x0 + s * 26, 135], [x0 + s * 46, 143], [x0 + s * 58, 162]], 40, F.hair, { w: 4, jit: 3, seed: 121 + s });
  g.save(); g.globalCompositeOperation = 'multiply'; put(hd.kf.mul); g.globalCompositeOperation = 'lighter'; put(hd.kf.add); g.restore();
  put(hd.front);
}
// Hals und Schultern; Ursprung wie Kopf
function buildBust(who, { scale = 1.6, side = 1, key = '#ffd9a0', rim = '#7fa6ff', shade = .3, licht = 'zimmer', roh = false } = {}) {
  const F = FIG[who], w = 1300 * scale, h = 1440 * scale, g = layer(w, h), sh = -side; g.translate(w / 2, 20 * scale); g.scale(scale, scale);
  const neck = S([[-88, 60], [88, 60], [90, 220], [110, 300], [170, 345], [0, 460], [-170, 345], [-110, 300], [-90, 220]], .7);
  const hals = who !== 'jesus' ? S([[-76, 60], [76, 60], [78, 200], [90, 278], [170, 345], [0, 460], [-170, 345], [-90, 278], [-78, 200]], .7) : neck;
  fill(g, hals, F.skin); inside(g, hals, () => { if (who !== 'jesus') soft(g, S([[-150, 60], [150, 60], [118, 196], [60, 250], [0, 266], [-60, 250], [-118, 196]]), rgba('#3a1a1e', .8), 9); g.fillStyle = hgrad(g, side * 120, -side * 120, [[0, rgba(key, .25)], [.45, rgba(F.dark, .25)], [1, rgba(F.dark, .95 * shade)]]); g.fillRect(-220, 0, 440, 500);
    soft(g, S([[-150, 100], [150, 100], [120, 230], [40, 296], [-40, 296], [-120, 230]]), rgba(F.dark, .85), 18);
    for (const s of [-1, 1]) soft(g, L([[s * 80, 220], [s * 44, 320], [s * 16, 372]]), rgba(F.dark, .35), 7, 12); soft(g, L([[-150, 366], [-60, 376], [-16, 390]]), rgba(F.light, .3), 6, 8); soft(g, L([[150, 366], [60, 376], [16, 390]]), rgba(F.light, .3), 6, 8); });
  const cloth = (p, col, dk, lt, folds) => { fill(g, p, col); inside(g, p, () => { g.fillStyle = hgrad(g, side * 420, -side * 420, [[0, rgba(key, .1)], [.4, rgba(key, .02)], [.6, rgba(dk, .12)], [1, rgba(dk, .4)]]); g.fillRect(-700, 0, 1400, 1500); g.fillStyle = vgrad(g, 500, 950, [[0, rgba(dk, 0)], [1, rgba(dk, .75)]]); g.fillRect(-700, 0, 1400, 1500);
    folds.forEach((f, i) => { soft(g, taper(f, 38 + i % 3 * 12, .1), rgba(dk, .42), 11); soft(g, taper(f.map(([x, y]) => [x + side * 24, y - 4]), 24, .1), rgba(lt, .26), 9); }); soft(g, p, rgba(rim, 0), 1); }); };
  if (LE(who)) {
    const p = S([[-100, 272], [-180, 318], [-292, 372], [-372, 462], [-414, 690], [-436, 1420], [436, 1420], [414, 690], [372, 462], [292, 372], [180, 318], [100, 272], [80, 330], [0, 396], [-80, 330]], .8);
    cloth(p, F.mantel || '#51624f', '#101c1c', '#a9bda0', [[[-230, 430], [-262, 570], [-250, 770]], [[230, 430], [262, 570], [250, 770]], [[-330, 560], [-300, 700], [-330, 900]], [[330, 560], [300, 700], [330, 900]]]);
    for (const s of [-1, 1]) { const k = S([[s * 60, 470], [s * 176, 380], [s * 236, 440], [s * 210, 620], [s * 96, 800], [s * 14, 900], [s * 6, 760]], .7); soft(g, k, 'rgba(6,12,14,.5)', 12, 14); fill(g, k, s === side ? mix(F.mantel || '#51624f', '#ffffff', .07) : mix(F.mantel || '#51624f', '#000000', .12)); } line(g, L([[8, 880], [10, 1420]]), 'rgba(8,14,14,.6)', 6); for (const y of [980, 1130, 1280]) { fill(g, ell(58, y, 19, 19), '#2f2620'); fill(g, ell(54, y - 5, 7, 5), 'rgba(255,240,220,.35)'); }
    // Strickschal: zwei Lagen und ein Ende
    const strick = (z, l) => { g.save(); g.globalCompositeOperation = 'source-atop'; soft(g, z, 'rgba(10,10,16,.6)', 10, 18); g.restore(); fill(g, z, '#cdb898'); inside(g, z, () => { for (const [a, b, n] of l) for (let i = 0; i <= n; i++) { const u = i / n, m = k => [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)], c = a.map((_, k) => m(k)); line(g, L(c), 'rgba(92,66,48,.34)', 4); g.save(); g.translate(0, -5); line(g, L(c), 'rgba(255,244,222,.2)', 3); g.restore(); } }); };
    strick(S([[-60, 420], [40, 436], [62, 600], [74, 830], [-52, 838], [-70, 620]], .6), [[[[-70, 430], [-76, 620], [-58, 840]], [[52, 430], [70, 620], [80, 840]], 9]]); for (let i = 0; i < 9; i++) line(g, L([[-46 + i * 14, 832], [-48 + i * 14.5, 872 + i % 3 * 6]]), '#bda684', 6);
    strick(S([[-128, 262], [-60, 330], [0, 348], [60, 330], [128, 262], [172, 330], [160, 412], [80, 466], [0, 478], [-80, 466], [-160, 412], [-172, 330]], .9), [[[[-128, 262], [-60, 334], [0, 350], [60, 334], [128, 262]], [[-190, 400], [-90, 470], [0, 486], [90, 470], [190, 400]], 7]]);
    strick(S([[-78, 196], [-56, 262], [0, 284], [56, 262], [78, 196], [112, 210], [146, 262], [140, 316], [72, 362], [0, 374], [-72, 362], [-140, 316], [-146, 262], [-112, 210]], .9), [[[[-84, 196], [-56, 264], [0, 286], [56, 264], [84, 196]], [[-150, 306], [-80, 368], [0, 382], [80, 368], [150, 306]], 6]]);
  } else if (who === 'opa') { // Schlafanzug
    const p = S([[-104, 272], [-190, 316], [-312, 374], [-396, 470], [-440, 700], [-460, 1420], [460, 1420], [440, 700], [396, 470], [312, 374], [190, 316], [104, 272], [70, 360], [0, 470], [-70, 360]], .8); cloth(p, '#a9bccb', '#2b3a50', '#eaf2f8', [[[-230, 420], [-270, 560], [-250, 760]], [[230, 420], [270, 560], [250, 760]], [[-110, 520], [-130, 660], [-80, 820]], [[130, 540], [110, 690], [140, 840]]]);
    inside(g, p, () => { for (let i = -9; i < 10; i++) line(g, L([[i * 44, 300], [i * 50, 700], [i * 53, 1420]]), 'rgba(70,96,128,.32)', 4); line(g, L([[0, 470], [4, 1420]]), 'rgba(50,70,100,.5)', 5); for (const y of [560, 700, 840]) { fill(g, ell(20, y, 11, 11), '#f2f0ea'); fill(g, ell(20, y, 3, 3), '#8593a6'); } });
    for (const s of [-1, 1]) { const k = S([[s * 92, 262], [s * 150, 296], [s * 176, 372], [s * 96, 452], [s * 4, 476], [s * 62, 370]], .5); soft(g, k, 'rgba(30,44,66,.5)', 8, 10); fill(g, k, s === side ? '#bccddb' : '#9fb2c2'); line(g, k, 'rgba(70,96,128,.45)', 3); }
  } else if (who === 'jonas') {
    const p = S([[-112, 268], [-200, 316], [-330, 372], [-420, 470], [-470, 700], [-490, 1420], [490, 1420], [470, 700], [420, 470], [330, 372], [200, 316], [112, 268], [92, 330], [0, 396], [-92, 330]], .8);
    cloth(p, '#4d6270', '#101a30', '#9db6c4', [[[-250, 420], [-290, 560], [-270, 760]], [[250, 420], [290, 560], [270, 760]], [[-120, 470], [-150, 620], [-90, 800]], [[140, 500], [110, 660], [150, 840]], [[-380, 560], [-340, 700], [-380, 900]], [[380, 560], [340, 700], [380, 900]]]);
    // Kapuze und Kordeln
    for (const s of [-1, 1]) { const k = S([[s * 100, 232], [s * 168, 262], [s * 214, 330], [s * 170, 402], [s * 70, 446], [s * 4, 452], [s * 8, 408], [s * 74, 366], [s * 98, 300]], .9); fill(g, k, s === side ? '#5f7886' : '#2c3a4c'); inside(g, k, () => { soft(g, L([[s * 98, 240], [s * 96, 320], [s * 60, 388], [s * 4, 420]]), 'rgba(10,16,32,.75)', 8, 20); soft(g, L([[s * 170, 270], [s * 196, 330], [s * 150, 396]]), rgba(s === side ? key : rim, .4), 6, 8); });
      soft(g, L([[s * 210, 336], [s * 168, 412], [s * 60, 458]]), 'rgba(8,14,28,.6)', 7, 12); line(g, L([[s * 46, 446], [s * 52, 540], [s * 44, 640]]), '#c9d3d6', 7); line(g, L([[s * 44, 636], [s * 44, 662]]), '#8d989c', 10); }
  } else {
    const p = S([[-118, 280], [-220, 322], [-350, 380], [-440, 490], [-480, 720], [-500, 1420], [500, 1420], [480, 720], [440, 490], [350, 380], [220, 322], [118, 280], [84, 360], [0, 430], [-84, 360]], .8);
    cloth(p, '#d8c9ac', '#4a3436', '#fff6df', [[[-70, 420], [-60, 560], [-90, 800]], [[60, 420], [70, 580], [40, 820]], [[0, 470], [-6, 620], [14, 860]], [[-170, 380], [-190, 560], [-170, 800]], [[170, 400], [200, 580], [190, 860]], [[330, 430], [350, 600], [310, 900]]]);
    line(g, L([[-108, 292], [-80, 366], [0, 432], [80, 366], [108, 292]]), rgba('#7b5b46', .9), 9); line(g, L([[-108, 286], [-80, 360], [0, 426], [80, 360], [108, 286]]), '#efe2c4', 5);
    const m = S([[-190, 300], [-300, 340], [-430, 440], [-500, 700], [-520, 1420], [160, 1420], [60, 860], [-60, 690], [-150, 520], [-190, 400]], .85); // Mantel
    soft(g, L([[-150, 340], [-120, 520], [-20, 700], [110, 880]]), 'rgba(40,20,24,.6)', 16, 30);
    cloth(m, '#8a3a34', '#2a0f1c', '#e08a68', [[[-250, 360], [-280, 560], [-130, 820]], [[-330, 420], [-350, 640], [-230, 940]], [[-210, 400], [-200, 560], [-50, 800]], [[-410, 520], [-430, 720], [-360, 980]]]);
  }
  // Kopfschatten auf Hals und Brust, Stoffstruktur
  g.save(); g.globalCompositeOperation = 'source-atop'; soft(g, ell(-side * 40, 210, 170, 150), 'rgba(12,8,22,.42)', 40); const r = rng(5); for (let i = 0; i < 5000; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect(-520 + r() * 1040, 270 + r() * 1100, 2 + r() * 9, 1.6); } g.restore();
  if (!roh) belichte(g.canvas, stofflicht(LICHT[licht](side)), { rad: [150 * scale, 34 * scale], tief: .75, relief: q => faltenrelief(q, who, w / 2, 20 * scale, scale), rk: scale * .24, haut: 0 });
  return { c: g.canvas, ox: w / 2, oy: 20 * scale, scale };
}
function drawBust(g, b) { g.drawImage(b.c, -b.ox / b.scale, -b.oy / b.scale, b.c.width / b.scale, b.c.height / b.scale); }
function drawBack(g, hd) { g.drawImage(hd.back, -hd.ox / hd.scale, -hd.oy / hd.scale, hd.back.width / hd.scale, hd.back.height / hd.scale); }

// Falten als Hoehenbild: Taeler und Ruecken im Stoff
function faltenrelief(q, who, ox, oy, sc) { q.translate(ox, oy); q.scale(sc, sc); const r = rng(who === 'jonas' ? 21 : 22), f = (p, w, a) => { soft(q, taper(p, w, .1), `rgba(0,0,0,${a})`, 7); soft(q, taper(p.map(([x, y]) => [x + w * .8, y]), w, .1), `rgba(255,255,255,${a * .8})`, 8); };
  for (const s of [-1, 1]) { f([[s * 300, 420], [s * 285, 600], [s * 300, 860]], 40, .55); f([[s * 400, 560], [s * 360, 640], [s * 330, 660]], 30, .4); f([[s * 440, 700], [s * 390, 760], [s * 340, 770]], 30, .4); for (let i = 0; i < 5; i++) { const x = s * (40 + i * 48 + r() * 20), y = 470 + r() * 160; f([[x, y], [x + (r() - .5) * 50, y + 160], [x + (r() - .5) * 90, y + 360]], 20 + r() * 20, .3 + r() * .2); } }
  if (who === 'jesus') for (let i = 0; i < 7; i++) f([[-230 + i * 22, 340 + i * 10], [-250 + i * 34, 540], [-160 + i * 52, 860]], 24, .5);
  else for (const s of [-1, 1]) { soft(q, L([[s * 150, 280], [s * 190, 340], [s * 140, 400], [s * 20, 440]]), 'rgba(255,255,255,.6)', 12, 44); soft(q, L([[s * 230, 330], [s * 190, 420], [s * 60, 480]]), 'rgba(0,0,0,.6)', 8, 16); } }
// Ganze Figur, sitzend, von vorn: aufrechter Ruecken, Unterarme auf den Oberschenkeln, Haende gefaltet
function buildSit(who, { side = 1, key, rim, scale = .75, licht = 'feuer' } = {}) {
  const F = FIG[who], jo = who === 'jonas', w = 1300 * scale, h = 2080 * scale, g = layer(w, h); g.translate(w / 2, 20 * scale); g.scale(scale, scale); const LH = LICHT[licht](side), LT = stofflicht(LH);
  // leicht vorgebeugt: Oberkoerper wirkt von vorn etwas kuerzer
  const my = y => y < 440 ? y : y < 900 ? 440 + (y - 440) * .7 : y - 138, M = p => p.map(([x, y]) => [x, my(y)]), S = (p, k = 1) => spline(M(p), true, k), L = (p, k = 1) => spline(M(p), false, k), taper = (p, a, b) => window.taper(M(p), a, b), rect = (x, y, a, b, r) => window.rect(x, my(y), a, b, r);
  const teil = (zeichne, o) => { const q = layer(w, h); q.translate(w / 2, 20 * scale); q.scale(scale, scale); zeichne(q); belichte(q.canvas, o.haut ? LH : LT, { D: 2, ...o, rad: (o.rad || [70, 20]).map(v => v * scale) }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = `brightness(0) blur(${16 * scale}px)`; g.globalAlpha = .55; g.drawImage(q.canvas, -side * 8 * scale, 12 * scale); g.restore(); g.drawImage(q.canvas, 0, 0); g.restore(); };
  // Oberkoerper und Oberarme aus einem Stueck, Arme liegen locker an
  teil(q => { const b = buildBust(who, { side, key, rim, scale, roh: true }); q.save(); q.clip(S([[-160, -40], [160, -40], [180, 280], [330, 330], [452, 430], [480, 640], [474, 820], [440, 930], [350, 940], [300, 1060], [310, 1180], [-310, 1180], [-300, 1060], [-350, 940], [-440, 930], [-474, 820], [-480, 640], [-452, 430], [-330, 330], [-180, 280]], .95)); drawBust(q, b); q.restore(); q.save(); q.globalCompositeOperation = 'source-atop'; for (const s of [-1, 1]) soft(q, taper([[s * 316, 560], [s * 322, 740], [s * 330, 960]], 40, .3), 'rgba(6,5,16,.6)', 9); q.restore(); }, { rad: [130, 40], tief: .85, relief: q => { faltenrelief(q, who, w / 2, 20 * scale, scale); for (const s of [-1, 1]) { soft(q, L([[s * 316, 540], [s * 322, 740], [s * 334, 960]]), 'rgba(0,0,0,.9)', 16, 30); soft(q, L([[s * 396, 460], [s * 402, 700], [s * 396, 900]]), 'rgba(255,255,255,.8)', 28, 60); } }, rk: scale * .34 });
  const st = jo ? '#343d5c' : '#cbb999', nah = jo ? '#4d6270' : null;
  const ell = (x, y, a, b) => window.ell(x, y, a, b), falten = (q, l) => l.forEach(([p, b]) => { soft(q, taper(p, b, .1), 'rgba(0,0,0,.6)', 7); soft(q, taper(p.map(([x, y]) => [x + b * .9, y]), b, .1), 'rgba(255,255,255,.5)', 8); }), rl = l => q => { q.translate(w / 2, 20 * scale); q.scale(scale, scale); falten(q, l); };
  if (jo) for (const s of [-side, side]) {
    // Schuh, Unterschenkel, Knie mit verkuerztem Oberschenkel
    teil(q => { fill(q, S([[s * 150, 1800], [s * 290, 1800], [s * 318, 1880], [s * 316, 1936], [s * 134, 1936], [s * 132, 1880]]), '#d6cec2'); fill(q, rect(s * 225 - 96, 1916, 192, 30, 12), '#efe9dd'); for (let i = 0; i < 4; i++) line(q, L([[s * 190, 1822 + i * 20], [s * 262, 1816 + i * 20]]), '#8d8a92', 7); }, { rad: [50, 16] });
    teil(q => { fill(q, S([[s * 4, 1010], [s * 160, 960], [s * 300, 1000], [s * 352, 1100], [s * 350, 1230], [s * 322, 1420], [s * 306, 1640], [s * 298, 1846], [s * 150, 1850], [s * 146, 1640], [s * 132, 1420], [s * 112, 1270], [s * 50, 1170]], .95), st); q.save(); q.globalCompositeOperation = 'source-atop'; soft(q, L([[s * 130, 1310], [s * 230, 1350], [s * 330, 1300]]), 'rgba(4,5,18,.5)', 22, 50); q.restore(); }, { rad: [90, 30], relief: q => { q.translate(w / 2, 20 * scale); q.scale(scale, scale); soft(q, ell(s * 236, my(1130), 88, 88), 'rgba(255,255,255,.75)', 30); falten(q, [[[[s * 40, 1040], [s * 110, 1090], [s * 180, 1085]], 24], [[[s * 60, 1110], [s * 110, 1150], [s * 170, 1160]], 18], [[[s * 180, 1300], [s * 230, 1390], [s * 220, 1560]], 24], [[[s * 160, 1760], [s * 220, 1795], [s * 290, 1780]], 22], [[[s * 290, 1680], [s * 230, 1720], [s * 160, 1710]], 20]]); }, rk: scale * .42 });
  } else {
    for (const s of [-1, 1]) teil(q => { fill(q, S([[s * 120, 1850], [s * 262, 1850], [s * 286, 1916], [s * 270, 1940], [s * 116, 1940], [s * 104, 1916]]), F.skin); fill(q, rect(s * 192 - 98, 1926, 196, 20, 8), '#3a241a'); line(q, L([[s * 110, 1890], [s * 190, 1874], [s * 280, 1892]]), '#4a2f20', 15); }, { rad: [44, 14] });
    // Gewand ueber den Knien, faellt bis zu den Knoecheln
    teil(q => fill(q, S([[0, 1010], [-170, 960], [-316, 1000], [-370, 1120], [-360, 1290], [-352, 1560], [-372, 1860], [-200, 1896], [0, 1872], [200, 1896], [372, 1860], [352, 1560], [360, 1290], [370, 1120], [316, 1000], [170, 960]], .95), st), { rad: [120, 40], relief: q => { q.translate(w / 2, 20 * scale); q.scale(scale, scale); for (const s of [-1, 1]) soft(q, ell(s * 230, my(1120), 110, 100), 'rgba(255,255,255,.75)', 36); soft(q, S([[-70, 1060], [70, 1060], [90, 1400], [60, 1880], [-60, 1880], [-90, 1400]]), 'rgba(0,0,0,.6)', 34); falten(q, [[[[-240, 1230], [-250, 1500], [-280, 1860]], 34], [[[-150, 1220], [-160, 1520], [-150, 1870]], 28], [[[150, 1220], [170, 1500], [150, 1870]], 30], [[[250, 1240], [262, 1500], [290, 1860]], 34], [[[-20, 1160], [-30, 1500], [-40, 1860]], 30], [[[-180, 1040], [0, 1130], [180, 1050]], 26]]); }, rk: scale * .22 });
  }
  // Arme: Oberarm haengt locker, Ellbogen neben der Taille, Unterarm liegt auf dem Oberschenkel
  for (const s of [-side, side]) { const col = jo ? '#4d6270' : (s < 0 ? '#8a3a34' : '#d8c9ac');
    teil(q => fill(q, S([[s * 446, 800], [s * 458, 900], [s * 380, 986], [s * 230, 1062], [s * 96, 1104], [s * 70, 1010], [s * 200, 950], [s * 330, 850]], .95), col), { rad: [66, 22], relief: rl([[[[s * 380, 860], [s * 340, 920], [s * 350, 970]], 20], [[[s * 270, 920], [s * 240, 980], [s * 250, 1030]], 18], [[[s * 160, 980], [s * 140, 1030], [s * 150, 1070]], 16]]), rk: scale * .3 }); }
  // Haende, Finger ineinandergelegt
  teil(q => { fill(q, S([[-104, 1010], [-40, 994], [40, 994], [104, 1010], [96, 1096], [40, 1136], [-40, 1136], [-96, 1096]]), F.skin); }, { rad: [44, 16], haut: 1 });
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, yy = 1016 + i * 14; teil(q => { fill(q, S([[s * 78, yy - 14], [-s * 26, yy - 5], [-s * 50, yy + 8], [-s * 28, yy + 20], [s * 78, yy + 16]]), F.skin); }, { rad: [15], tief: 1.1, haut: 1 }); }
  for (const s of [-1, 1]) teil(q => fill(q, S([[s * 66, 1000], [s * 20, 978], [-s * 14, 984], [-s * 18, 1002], [s * 16, 1012], [s * 62, 1034]]), F.skin), { rad: [16], tief: 1.1, haut: 1 });
  return { c: g.canvas, ox: w / 2, oy: 20 * scale, scale };
}
