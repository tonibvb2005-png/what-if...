// Koepfe, Oberkoerper und Haende. Koordinaten: Gesichtsmitte 0,0; Kinn bei y=225.
const FIG = {
  jonas: { skin: '#d9a283', dark: '#7d4540', mid: '#b97a63', light: '#f6cfae', lip: '#b56a5f', lipD: '#84433f', iris: '#5b7f8c', brow: '#3a2620', hair: ['#35231a', '#3e2a20', '#462f24', '#4d3528'], jaw: 0 },
  jesus: { skin: '#b97d58', dark: '#55291f', mid: '#96593f', light: '#e6b080', lip: '#9a574a', lipD: '#643029', iris: '#5a3520', brow: '#24140f', hair: ['#2a1a14', '#32201a', '#39251c', '#3f2a20'], jaw: 6 }
};
function faceShape(j) { return S([[0, -262], [-92, -236], [-142, -160], [-151, -70], [-149, 15], [-140, 85], [-116 - j, 150], [-66, 206], [0, 226], [66, 206], [116 + j, 150], [140, 85], [149, 15], [151, -70], [142, -160], [92, -236]]); }
// key: Lichtfarbe, side: Seite des Lichts (-1 links, 1 rechts), yaw: Kopfdrehung -1..1
function buildHead(who, { scale = 1.6, side = 1, key = '#ffd9a0', rim = '#7fa6ff', shade = .75, yaw = 0 } = {}) {
  const F = FIG[who], w = 760 * scale, h = 1000 * scale;
  const back = layer(w, h), face = layer(w, h), front = layer(w, h);
  for (const g of [back, face, front]) { g.translate(w / 2, 420 * scale); g.scale(scale, scale); }
  const y = yaw * 24, shape = faceShape(F.jaw), sh = -side;
  if (who === 'jesus') { // Haar hinter dem Gesicht, schulterlang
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
    g.fillStyle = hgrad(g, side * 165, -side * 165, [[0, rgba(key, .42)], [.38, rgba(key, .06)], [.62, rgba(F.dark, .2 * shade)], [1, rgba(F.dark, .95 * shade)]]); g.fillRect(-200, -300, 400, 560);
    soft(g, S([[sh * 34 + y, -70], [sh * 168, -110], [sh * 175, 250], [sh * 10, 250], [sh * 44, 160], [sh * 76, 100], [sh * 104, 40], [sh * 60, -10]]), rgba(F.dark, .5 * shade), 16);
    soft(g, S([[-170, 175], [-90, 192], [0, 214], [90, 192], [170, 175], [160, 260], [-160, 260]]), rgba(F.dark, .5), 14); // Kinnunterseite
    soft(g, S([[-160, -270], [160, -270], [150, -170], [0, -205], [-150, -170]]), rgba(F.dark, .6), 14); // Haaransatz
    soft(g, S([[side * 78, 30], [side * 130, 0], [side * 126, 70], [side * 90, 92]]), rgba(F.light, .55), 16);
    soft(g, S([[-50 + y, -165], [50 + y, -165], [62 + y, -100], [-46 + y, -100]]), rgba(F.light, .35), 20);
    for (const s of [-1, 1]) soft(g, ell(s * 92 + y * .6, 74, 40, 28), rgba('#c4574a', .18), 14); // Wangen
    // Augenhoehlen
    for (const s of [-1, 1]) soft(g, S([[s * 24 + y, -42], [s * 66 + y, -54], [s * 112 + y * .6, -34], [s * 108 + y * .6, 8], [s * 66 + y, 26], [s * 30 + y, 12]]), rgba(F.dark, s === side ? .38 : .5), 10);
  });
  // Nase
  const ny = y * 1.7;
  soft(g, S([[sh * 10 + y, -40], [sh * 17 + ny, 20], [sh * 34 + ny, 80], [sh * 20 + ny, 98], [sh * 6 + ny, 60], [sh * 4 + y, 0]]), rgba(F.dark, .5), 6);
  soft(g, S([[-26 + ny, 94], [0 + ny, 106], [26 + ny, 94], [16 + ny, 112], [-16 + ny, 112]]), rgba(F.dark, .55), 5);
  soft(g, L([[side * 3 + y, -34], [side * 4 + ny, 24], [side * 2 + ny, 62]]), rgba(F.light, .6), 5, 9);
  soft(g, ell(side * 5 + ny, 78, 11, 9), rgba(F.light, .75), 5);
  for (const s of [-1, 1]) { soft(g, taper([[s * 20 + ny, 97], [s * 29 + ny, 94], [s * 33 + ny, 82], [s * 27 + ny, 68]], 6, .6), rgba(F.dark, .8), 1); soft(g, ell(s * 13 + ny, 96, 9, 4, s * -.25), rgba('#2a100e', .85), 1.6); }
  // Philtrum, Mundwinkel, Falten
  soft(g, L([[ny, 112], [ny, 126]]), rgba(F.dark, .3), 3, 6);
  for (const s of [-1, 1]) soft(g, L([[s * 38 + ny, 88], [s * 58 + y, 116], [s * 62 + y, 140]]), rgba(F.dark, .32), 4, 5);
  if (who === 'jonas') inside(g, shape, () => { soft(g, S([[-150, 70], [-104, 118], [-52, 118], [0, 116], [52, 118], [104, 118], [150, 70], [120, 260], [-120, 260]]), rgba('#4a2f2c', .24), 12); // Bartschatten
    const r = rng(4); for (let i = 0; i < 900; i++) { const a = r() * Math.PI, R = r(); const x = Math.cos(a) * (60 + 78 * R), yy = 100 + Math.sin(a) * (70 + 55 * R); g.globalAlpha = .2; line(g, L([[x, yy], [x + (r() - .5) * 2, yy + 5]]), F.brow, 1.4); } g.globalAlpha = 1; });
  // Stirn
  if (who === 'jesus') for (const o of [0, 26]) soft(g, L([[-60 + y, -118 - o], [y, -124 - o], [60 + y, -118 - o]]), rgba(F.dark, .16), 3, 4);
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
  if (who !== 'jesus') inside(g, shape, () => soft(g, L([[sh * 146, -150], [sh * 152, -60], [sh * 150, 20], [sh * 141, 88], [sh * 118, 152]]), rgba(rim, .5), 5, 9));
  // Haar vorn
  const q = front;
  if (who === 'jesus') { const r = rng(29);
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
  return { who, F, scale, side, key, rim, yaw, y, ny, back: back.canvas, face: face.canvas, front: front.canvas, ox: w / 2, oy: 420 * scale, shade };
}
// Augen, Brauen und Mund werden je Bild gezeichnet.
// st: blick [x,y], lid 0 offen..1 zu, brow (Sorge) -1..1, mund 0..1, smile -1..1
function drawHead(g, hd, { blick = [0, 0], lid = 0, brow = 0, mund = 0, smile = 0, rund = .4 } = {}) {
  const { F, y, ny, side, scale } = hd, put = c => g.drawImage(c, -hd.ox / scale, -hd.oy / scale, c.width / scale, c.height / scale);
  put(hd.face);
  for (const s of [-1, 1]) {
    const cx = s * 64 + y, cy = -8, far = 1 - Math.max(0, s * hd.yaw) * .14, wd = 33 * far, up = lerp(14, -5, lid), dn = 11 + smile * -1.5;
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
    line(g, lidP, '#1b0d0d', 4.6);
    line(g, L([[cx - s * (wd - 6), cy + 9], [cx, cy + dn + 3], [cx + s * (wd - 2), cy + 3]]), rgba(F.dark, .6), 2);
    soft(g, L([[cx - s * 24, cy + 22], [cx, cy + 28], [cx + s * 24, cy + 20]]), rgba(F.dark, .3), 3, 4);
    // Braue
    const b = brow + (hd.who === 'jesus' ? .38 : 0), A = [[cx - s * 36, -44 - b * 17], [cx - s * 4, -57 - b * 3], [cx + s * 28, -56 + b * 3], [cx + s * 48, -43 + b * 8]], B = [[cx - s * 34, -30 - b * 17], [cx - s * 2, -44 - b * 3], [cx + s * 28, -47 + b * 3], [cx + s * 46, -41 + b * 8]];
    soft(g, S([...A, ...[...B].reverse()], .8), rgba(F.brow, .75), 2.5);
    strands(g, A, B, 60, [F.brow, F.hair[1]], { w: 4, jit: 2.5, seed: 100 + s });
  }
  // Mund
  const o = mund * 21, w = 46 - rund * mund * 9 + smile * 6, my = 146, up = smile * 5, x0 = ny * .85;
  const top = [[x0 - w, my - up], [x0 - 20, my - 1 - o * .16], [x0, my + 1 - o * .16], [x0 + 20, my - 1 - o * .16], [x0 + w, my - up]];
  const bot = [[x0 + w * .55, my + 2 + o * .85], [x0, my + 3 + o], [x0 - w * .55, my + 2 + o * .85]];
  if (mund > .04) { const m = S([...top, ...bot], .9); fill(g, m, '#2b0f12'); inside(g, m, () => { fill(g, rect(x0 - 26, my - 6, 52, 8 + o * .2, 3), '#d9cdc2'); soft(g, ell(x0, my + o + 5, 24, 9), '#8a3f3f', 3); }); }
  const lipU = S([...top.map(p => p), [x0 + 26, my - 11 - o * .2], [x0 + 9, my - 15 - o * .2], [x0, my - 12 - o * .2], [x0 - 9, my - 15 - o * .2], [x0 - 26, my - 11 - o * .2]], .8);
  fill(g, lipU, rgba(F.lipD, .8));
  const lipL = S([[x0 - w + 5, my - up + 2], [x0 - w * .5, my + 3 + o * .85], [x0, my + 4 + o], [x0 + w * .5, my + 3 + o * .85], [x0 + w - 5, my - up + 2], [x0 + 26, my + 14 + o], [x0, my + 19 + o], [x0 - 26, my + 14 + o]], .8);
  fill(g, lipL, rgba(F.lip, .85)); soft(g, ell(x0 + side * 8, my + 10 + o, 15, 3.5), rgba(F.light, .5), 2.5);
  if (mund <= .04) line(g, L(top), rgba('#33120f', .85), 3);
  soft(g, L([[x0 - 26, my + 27 + o], [x0, my + 31 + o], [x0 + 26, my + 27 + o]]), rgba(F.dark, .4), 4, 6);
  if (hd.who === 'jesus') for (const s of [-1, 1]) strands(g, [[x0 + s * 6, 122], [x0 + s * 28, 124], [x0 + s * 52, 136], [x0 + s * 64, 158]], [[x0 + s * 4, 131], [x0 + s * 26, 135], [x0 + s * 46, 143], [x0 + s * 58, 162]], 40, F.hair, { w: 4, jit: 3, seed: 121 + s });
  put(hd.front);
}
// Hals und Schultern; Ursprung wie Kopf
function buildBust(who, { scale = 1.6, side = 1, key = '#ffd9a0', rim = '#7fa6ff', shade = .75 } = {}) {
  const F = FIG[who], w = 1300 * scale, h = 1440 * scale, g = layer(w, h), sh = -side; g.translate(w / 2, 20 * scale); g.scale(scale, scale);
  const neck = S([[-88, 60], [88, 60], [90, 220], [110, 300], [170, 345], [0, 460], [-170, 345], [-110, 300], [-90, 220]], .7);
  fill(g, neck, F.skin); inside(g, neck, () => { g.fillStyle = hgrad(g, side * 120, -side * 120, [[0, rgba(key, .25)], [.45, rgba(F.dark, .25)], [1, rgba(F.dark, .95 * shade)]]); g.fillRect(-220, 0, 440, 500);
    soft(g, S([[-150, 100], [150, 100], [120, 230], [40, 296], [-40, 296], [-120, 230]]), rgba(F.dark, .85), 18);
    for (const s of [-1, 1]) soft(g, L([[s * 80, 220], [s * 44, 320], [s * 16, 372]]), rgba(F.dark, .35), 7, 12); soft(g, L([[-150, 366], [-60, 376], [-16, 390]]), rgba(F.light, .3), 6, 8); soft(g, L([[150, 366], [60, 376], [16, 390]]), rgba(F.light, .3), 6, 8); });
  const cloth = (p, col, dk, lt, folds) => { fill(g, p, col); inside(g, p, () => { g.fillStyle = hgrad(g, side * 420, -side * 420, [[0, rgba(key, .38)], [.4, rgba(key, .04)], [.6, rgba(dk, .3)], [1, rgba(dk, .95)]]); g.fillRect(-700, 0, 1400, 1500); g.fillStyle = vgrad(g, 500, 950, [[0, rgba(dk, 0)], [1, rgba(dk, .75)]]); g.fillRect(-700, 0, 1400, 1500);
    folds.forEach((f, i) => { soft(g, taper(f, 38 + i % 3 * 12, .1), rgba(dk, .42), 11); soft(g, taper(f.map(([x, y]) => [x + side * 24, y - 4]), 24, .1), rgba(lt, .26), 9); }); soft(g, p, rgba(rim, 0), 1); }); };
  if (who === 'jonas') {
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
  return { c: g.canvas, ox: w / 2, oy: 20 * scale, scale };
}
function drawBust(g, b) { g.drawImage(b.c, -b.ox / b.scale, -b.oy / b.scale, b.c.width / b.scale, b.c.height / b.scale); }
function drawBack(g, hd) { g.drawImage(hd.back, -hd.ox / hd.scale, -hd.oy / hd.scale, hd.back.width / hd.scale, hd.back.height / hd.scale); }
