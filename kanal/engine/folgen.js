// Regie der Folgen 02 bis 05. Jede Einstellung: [Beginn, Zeichnung]
const st_ = id => Z[id].start, en_ = id => Z[id].ende, folge = l => l.map((x, i) => [x[0], l[i + 1] ? l[i + 1][0] : P.dauer, x[1]]);
// Nahaufnahme vor unscharfem Hintergrund
function nah(g, t, a, b, who, set, side, bild, st = {}, { s = 1.38, x = 0, z = 0, schein = null } = {}) { g.save(); cam(g, t, a, b, 1.08, 1.13, side * 40, 0, side * 20, 0); bild(g); g.restore(); if (schein) glow(g, 540 + side * 560, 700, 900, schein[0], schein[1]); g.save(); cam(g, t, a, b, 1, 1.05 + z); person(g, who, set, side, 540 + x, 760, s, t, st, side * .4); g.restore(); }
// Zwei Personen nebeneinander, von vorn
function zwei(g, t, a, b, wer, set, bild, stA = {}, stB = {}, geh = 0) { g.save(); if (geh) cam(g, t, a, b, 1.14, 1.04, 0, 0, 0, 0, 900); else cam(g, t, a, b, 1.05, 1.1); bild(g); g.restore(); const ph = t * 5.2, w = k => geh ? -Math.abs(Math.cos(ph + k)) * 13 : 0; g.save(); if (!geh) cam(g, t, a, b, 1, 1.03); person(g, 'jesus', set, -1, 795, 800, .92, t, { smile: .25, blick: [-.55, .1], ...stB }, -.75, w(.5)); person(g, wer, set, 1, 300, 850, .92, t, { blick: [.55, -.1], brow: .5, ...stA }, .75, w(0)); g.restore(); }
// Von hinten durch den Garten
function gartenGang(g, t, a, b, dawn, wer) { g.save(); cam(g, t, a, b, 1.02, 1.02 + .062 * (b - a), 0, 0, 0, 0, 1040); g.drawImage(gartenBild(dawn), 0, 0); g.restore(); const ph = t * 5.2, M = dawn ? 'M' : ''; const n = wer.length; wer.forEach((k, i) => { const x = n > 1 ? [395, 685][i] : 540; drawBackFig(g, BF[k + M], x, 1590, k === 'C' ? 650 : 628, ph + i * 1.2); }); if (dawn) glow(g, 540, 960, 800, '#ffdf9a', .28); }
const tiefGarten = g => { g.fillStyle = 'rgba(6,10,34,.18)'; g.fillRect(0, 0, W, H); };

// ---------- 02 Gebet ----------
FOLGEN['02_gebet'] = () => { const s = st_, e = en_, w = wortStart, gb = d => g => g.drawImage(gartenB(d), 0, 0);
  const zimmer = (g, t, a, b, warm, who, st, z = [1, 1.05]) => { cam(g, t, a, b, z[0], z[1], 0, 0, 0, 0, 1050); g.drawImage(cache('kl' + warm, W, H, q => klinik(q, warm)), 0, 0); if (who) { g.save(); g.beginPath(); g.rect(-200, 0, 1500, 1340); g.clip(); person(g, who, warm ? 'warm' : 'mond', 1, 650, 850, .62, t, st, -.55); g.restore(); } g.drawImage(cache('kb' + warm, W, H, q => { klinikBett(q, warm); }), 0, 0); };
  const klB = warm => g => g.drawImage(unscharf('klb' + warm, q => { klinik(q, warm); }, 5), 0, 0), knie = (g, t, a, b, z0, z1, x = 0, y = 0) => { cam(g, t, a, b, z0, z1, x, y, x, y, 1200); g.drawImage(gartenBild(0), 0, 0); glow(g, 600, 1150, 560, '#a9bfff', .2); kniend(g, 460, 1500, .92); };
  return folge([
    [0, (g, t, a, b) => zimmer(g, t, a, b, 0, 'jonas', { blick: [-.5, .8], lid: .25, brow: .9, smile: -.4, rot: -.03 }, [1.06, 1.12])],
    [w('j1', 'warum') - .06, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, klB(0), { brow: .95, blick: [.15, -.5], smile: -.5 })],
    [s('c1') - .15, (g, t, a, b) => nah(g, t, a, b, 'jesus', 'warm', -1, klB(0), { smile: .15, blick: [-.4, .1], brow: .3 }, { schein: ['#ffd9a0', .16] })],
    [s('j2') - .15, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, klB(0), { brow: .95, blick: [-.2, .55], lid: .14, smile: -.5 }, { s: 1.46 })],
    [w('j2', 'Er') - .1, (g, t, a, b) => zimmer(g, t, a, b, 0, null, {}, [1.02, 1.1])],
    [s('c2') - .25, (g, t, a, b) => nah(g, t, a, b, 'jesus', 'warm', -1, klB(0), { smile: .05, blick: [-.4, .1], brow: .5 }, { schein: ['#ffd9a0', .16], s: 1.46 })],
    [s('j3') - .15, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, klB(0), { brow: .7, blick: [.45, -.05], smile: -.7 }, { s: 1.5, z: .03 })],
    [s('c3') - .25, (g, t, a, b) => gartenGang(g, t, a, b, 0, ['J', 'C'])],
    [w('c3', 'Aber') - .1, (g, t, a, b) => nah(g, t, a, b, 'jesus', 'mond', -1, gb(0), { smile: 0, blick: [-.3, .15], brow: .45 })],
    [s('j4') - .15, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, gb(0), { brow: .8, blick: [.55, -.05] })],
    [s('c4') - .15, (g, t, a, b) => knie(g, t, a, b, 1, 1.08)],
    [w('c4', 'Vater') - .12, (g, t, a, b) => { g.save(); knie(g, t, a, b, 1.55, 1.68, 30, 120); g.restore(); stelle(g, t, a + .3, b, 'Matthäus 26,39'); }],
    [s('j5') - .12, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, gb(0), { brow: .85, blick: [.55, 0] }, { s: 1.44 })],
    [s('c5') - .15, (g, t, a, b) => { cam(g, t, a, b, 1, 1.07, 0, 0, 0, 0, 1000); golgota(g, t); }],
    [s('j6') - .3, (g, t, a, b) => nah(g, t, a, b, 'jonas', 'mond', 1, gb(0), { brow: .95, blick: [-.25, .7], lid: .25, smile: -.5 }, { s: 1.42 })],
    [s('c6') - .15, (g, t, a, b) => nah(g, t, a, b, 'jesus', 'mond', -1, gb(0), { smile: .2, blick: [-.45, .05], brow: .35 }, { s: 1.52, z: .03 })],
    [s('j7') - .3, (g, t, a, b) => zwei(g, t, a, b, 'jonas', 'mond', gb(0), { brow: .95, blick: [.4, .35], smile: -.3 }, {}, 1)],
    [s('c7') - .25, (g, t, a, b) => { amBett(g, t, a, b); dust(g, t, 26, '#ffe0a8', .5); }],
    [s('j8') - .35, (g, t, a, b) => zwei(g, t, a, b, 'jonas', 'morgen', gb(1), { brow: .8, blick: [.55, -.1], smile: .1 }, { smile: .4 }, 1)],
    [s('c8') - .15, (g, t, a, b) => nah(g, t, a, b, 'jesus', 'morgen', -1, gb(1), { smile: .75, blick: [-.4, .05], brow: .25 })],
    [w('c8', 'Bis') - .1, (g, t, a, b) => { g.save(); gartenGang(g, t, a, b, 1, ['J', 'C']); g.restore(); stelle(g, t, a + .1, b, 'Matthäus 28,20'); }],
    [e('c8') + 1.0, (g, t, a) => ende(g, t, a, 'Hast du gebetet und', 'keine Antwort bekommen?')]
  ]); };

// ---------- 03 Zweifel ----------
FOLGEN['03_zweifel'] = () => { const s = st_, e = en_, w = wortStart, kb = g => { g.drawImage(unscharf('kib', q => kirche(q), 5), 0, 0); };
  const flack = (g, t) => glow(g, 540, 1500, 1000, '#ffae5e', .07 + .04 * flick(t));
  const K1 = { L: 'l' }, L_ = (st, o) => (g, t, a, b) => { nah(g, t, a, b, 'lena', 'zimmer', 1, kb, st, o); flack(g, t); }, C_ = (st, o) => (g, t, a, b) => { nah(g, t, a, b, 'jesus', 'zimmer', -1, kb, st, o); flack(g, t); };
  // Lena (und Jesus) in der Bank, von hinten
  const lage = teil => cache('ki' + teil, 2960, H * 2, q => { q.scale(2, 2); q.translate(400, 0); kirche(q, teil, 2); });
  const bankreihe = (g, t, a, b, z = [1.5, 1.6]) => { const u = clamp((t - a) / (b - a)), k = lerp(z[0], z[1], u); g.translate(540, 900); g.scale(k, k); g.translate(-232, -880); g.drawImage(lage('hinten'), -400, 0, 1480, H); const at = wob(t, 1.2) * .6, sitz = (c, x, h) => { const m = h / 950; g.save(); g.translate(x, 1042 + 378 * m + at * .4); g.scale(m, m); g.drawImage(c, -310, -1090, 620, 1140); g.restore(); }; sitz(BF.CS, 22, 470); sitz(BF.LS, 166, 446); g.drawImage(lage('vorn'), -400, 0, 1480, H); kirchlicht(g); };
  const oben = (g, t, a, b) => { cam(g, t, a, b, 1, 1.05); g.fillStyle = '#1c1220'; g.fillRect(0, 0, W, H); g.drawImage(unscharf('saal', saal, 3), 0, 0); };
  return folge([
    [0, L_({ brow: .9, blick: [-.1, .55], lid: .18, smile: -.4 }, { s: 1.32 })],
    [w('l1', 'ich') - .06, L_({ brow: .95, blick: [.3, -.25], smile: -.5 }, { s: 1.44, z: .03 })],
    [s('c1') - .15, C_({ smile: .55, blick: [-.45, .05], brow: .25 })],
    [s('l2') - .2, (g, t, a, b) => bankreihe(g, t, a, b)],
    [w('l2', 'Nur') - .12, L_({ brow: .9, blick: [-.3, .5], lid: .2, smile: -.5 }, { s: 1.44 })],
    [s('c2') - .15, C_({ smile: .4, blick: [-.4, .05], brow: .2 }, { s: 1.44 })],
    [s('l3') - .12, L_({ brow: .7, blick: [.5, 0], smile: 0 })],
    [s('c3') - .15, (g, t, a, b) => { oben(g, t, a, b); person(g, 'jesus', 'feuer', -1, 660, 800, .92, t, { smile: .3, blick: [-.7, .1], brow: .25 }, -.5); thomas(g, t); glow(g, 120, 620, 700, '#ffb45e', .2 + .06 * flick(t)); }],
    [w('c3', 'Ich') - .1, (g, t, a, b) => { g.drawImage(unscharf('saal', saal, 3), 0, 0); g.save(); cam(g, t, a, b, 1, 1.09, 0, 20, 0, 0, 860); g.translate(540, 980); g.rotate(-.04 + wob(t, .7) * .008); g.scale(1.08, 1.08); palm(g, 'feuer', -1); g.restore(); glow(g, 200, 700, 900, '#ffb060', .14 + flick(t) * .05); stelle(g, t, a + .3, b, 'Johannes 20,27'); dust(g, t, 22, '#ffd48a', .5); }],
    [s('l4') - .2, L_({ brow: .95, blick: [.5, .1], smile: -.4 }, { s: 1.42 })],
    [s('c4') - .15, C_({ smile: .5, blick: [-.45, .05], brow: .25 })],
    [w('c4', 'Ein') - .1, (g, t, a, b) => { cam(g, t, a, b, 1, 1.07, 0, 0, 0, 0, 1250); vaterKind(g, t, 0); }],
    [w('c4', 'Ich') - .1, (g, t, a, b) => { g.save(); cam(g, t, a, b, 1.5, 1.62, 190, -20, 190, -20, 1250); vaterKind(g, t, 0); g.restore(); stelle(g, t, a + .1, b, 'Markus 9,24'); }],
    [s('l5') - .15, L_({ brow: .7, blick: [.5, -.05], smile: .1 })],
    [s('c5') - .15, C_({ smile: .45, blick: [-.4, .05], brow: .3 }, { s: 1.46, z: .02 })],
    [s('l6') - .15, L_({ brow: .6, blick: [.5, 0], smile: .1 }, { s: 1.44 })],
    [s('c6') - .12, (g, t, a, b) => { cam(g, t, a, b, 1.02, 1.1, 0, 0, 0, 0, 1250); vaterKind(g, t, 1); }],
    [e('c6') + .35, (g, t, a, b) => { g.drawImage(unscharf('kib', q => kirche(q), 5), 0, 0); g.save(); cam(g, t, a, b, 1.02, 1.1, 0, -60, 0, -80, 1450); lichter(g, t, seg(t, a + .75, a + 1.3), 1080, 5); const k = seg(t, a, a + .6) * (1 - seg(t, a + 1.5, a + 2.1)), x = lerp(1250, 703, k), y = lerp(1200, 1372, k); g.strokeStyle = '#f0dcb8'; g.lineWidth = 13; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 560, y - 230); g.stroke(); flamme(g, x - 3, y + 2, 1, t); g.restore(); }],
    [w('l7', 'Ich') - .15, (g, t, a, b) => { kb(g); g.save(); cam(g, t, a, b, 1, 1.05); person(g, 'lena', 'feuer', 1, 540, 700, 1.24, t, { brow: .8, lid: t > w('l7', 'Hilf') - .2 ? seg(t, w('l7', 'Hilf') - .2, w('l7', 'Hilf') + .2) : .1, blick: [-.1, .4], smile: .1 }, .3); lichter(g, t, 1, 1560); g.restore(); glow(g, 540, 1500, 900, '#ff9a48', .16 + .06 * flick(t)); }],
    [s('c7') - .25, (g, t, a, b) => { zwei(g, t, a, b, 'lena', 'feuer', kb, { brow: .4, smile: .8, blick: [.55, -.1] }, { smile: .75 }); g.save(); lichter(g, t, 1, 1600); g.restore(); glow(g, 540, 1500, 900, '#ff9a48', .14 + .06 * flick(t)); }],
    [e('c7') + .3, (g, t, a, b) => bankreihe(g, t, a, b, [1.6, 1.42])],
    [e('c7') + 1.2, (g, t, a) => ende(g, t, a, 'Hast du auch', 'manchmal Zweifel?')]
  ]); };
function saal(g) { g.fillStyle = hgrad(g, 0, W, [[0, '#8a5836'], [.5, '#553526'], [1, '#22151f']]); g.fillRect(0, 0, W, H); const r = rng(9); for (let y = 0; y < 1500; y += 96) for (let x = -60 + y % 192 * .8; x < W; x += 180 + r() * 50) { g.fillStyle = `rgba(${r() < .5 ? '20,8,10' : '255,200,140'},${.05 + r() * .09})`; g.fill(rect(x, y, 170, 88, 8)); } g.fillStyle = '#120c18'; g.fill(S([[760, 760], [760, 420], [830, 320], [900, 420], [900, 760]], .5)); g.fillStyle = 'rgba(80,100,170,.4)'; g.fill(S([[772, 748], [772, 426], [830, 338], [888, 426], [888, 748]], .5)); g.fillStyle = '#3a231c'; g.fillRect(0, 700, 260, 26); g.fillStyle = '#b06a3c'; g.fill(ell(120, 676, 62, 24)); glow(g, 178, 630, 420, '#ffc070', .9); fill(g, ell(178, 636, 9, 24), '#fff0c4'); g.fillStyle = vgrad(g, 1350, H, [[0, '#2a1a1c'], [1, '#0d080f']]); g.fillRect(0, 1350, W, 600); }
// Thomas von hinten, dunkel im Vordergrund
function thomas(g, t) { const c = cache('tho', 700, 1200, q => { q.translate(350, 380); fill(q, S([[-70, 130], [-110, 210], [-260, 280], [-330, 420], [-340, 820], [340, 820], [330, 420], [250, 280], [110, 210], [70, 130]], .9), '#5a5140'); const r = rng(6); fill(q, S([[-112, 60], [-128, -60], [-100, -170], [0, -218], [100, -170], [128, -60], [112, 60], [80, 170], [0, 200], [-80, 170]], .95), '#33231d'); for (let i = 0; i < 26; i++) { const o = i / 25 - .5, p = [[o * 30, -212], [o * 190, -160], [o * 256, -50]]; for (let k = 1; k < 6; k++) p.push([o * 250 + Math.sin(k * 1.4 + i) * 9, -50 + k * (42 + r() * 6)]); lock(q, p, 38, ['#3a2820', '#33231d', '#412d24'][i % 3], r); } belichte(q.canvas, stofflicht(LICHT.feuer(-1)), { rad: [90, 24], D: 2 }); }); g.save(); g.filter = 'blur(2.5px)'; g.drawImage(c, -110 + wob(t, .8) * 4, 700 + wob(t, 1.1) * 3, 760, 1303); g.restore(); }
// Vater mit Kind vor Jesus: 0 = er ruft, 1 = das Kind steht auf
function vaterKind(g, t, k) { abendland(g, t); const br = Math.sin(t * 1.4) * .03; for (const [x, y, s, d] of [[60, 1350, .5, 1], [150, 1362, .54, 1], [960, 1352, .52, -1], [1040, 1366, .56, -1]]) figur(g, x, y, s, { dir: d, haar: x % 4 ? 1 : 2, arme: [[.1, .5], [.05, .3]] });
  if (!k) { figur(g, 420, 1470, .86, { knie: 1, lehn: -.06 + br, kopf: -.28, bart: 1, arme: [[1.75 + br, .45], [1.5 + br, .5]] }); figur(g, 270, 1480, .5, { kind: 1, dir: 1, knie: 1, lehn: .5, kopf: .4, arme: [[.3, .2], [.2, .2]] }); figur(g, 720, 1470, .98, { haar: 2, bart: 1, dir: -1, lehn: .05, kopf: .2, arme: [[1.0, .3], [.15, .3]] }); }
  else { figur(g, 380, 1470, .86, { knie: 1, lehn: .12, kopf: -.1, bart: 1, arme: [[1.35 + br, .25], [1.1 + br, .4]] }); figur(g, 560, 1475, .52, { kind: 1, dir: 1, kopf: -.3, arme: [[1.9, .2], [.2, .3]] }); figur(g, 730, 1470, .98, { haar: 2, bart: 1, dir: -1, lehn: .1, kopf: .25, arme: [[.72, .1], [.2, .3]] }); glow(g, 600, 1240, 420, '#ffe6b0', .4); } }

// ---------- 04 Silvester ----------
FOLGEN['04_silvester'] = () => { const s = st_, e = en_, w = wortStart, mitternacht = e('c7') + .25;
  const him = d => g => { g.drawImage(blickB(), 0, 0); }, hint = (d, a0) => (g, t) => { g.drawImage(blickB(), 0, 0); feuerwerkB(g, t, d, a0); };
  const puls = (g, t, k) => { glow(g, 900, 500, 1000, '#ff7f9f', k * (.5 + .5 * Math.sin(t * 5.1)) * .16); glow(g, 100, 500, 1000, '#7fa6ff', k * (.5 + .5 * Math.sin(t * 3.7 + 2)) * .16); };
  const P1 = (who, st, o = {}, d = .8, a0) => (g, t, a, b) => { const side = who === 'jonas' ? 1 : -1; nah(g, t, a, b, who, 'stadt', side, q => hint(d, a0)(q, t), st, o); if (who === 'jonas') atem(g, t, 560, 930, 1, 1); puls(g, t, d > 1.5 ? 1 : .5); };
  const dach = (g, t, a, b, beide, d, z = [1, 1.06], a0) => { cam(g, t, a, b, z[0], z[1], 0, 0, 0, 0, 1000); g.drawImage(blickBild(), 0, 0); feuerwerk(g, t, d, 1, a0); dachrand(g); if (beide) drawBackFig(g, BF.C, lerp(beide === 2 ? 900 : 700, 700, seg(t, a, a + 1.1)), 1720, 720, t * 5.2, { geh: beide === 2 ? 1 - seg(t, a + .55, a + 1.25) : 0 }); drawBackFig(g, BF.J, 400, 1725, 696, 0, { geh: 0 }); puls(g, t, d > 1.5 ? .9 : .4); };
  const zettel = (g, t, a) => handy(g, t, a, e('j2') + .3, 'jonas', 'stadt', q => { q.fillStyle = '#fbf7ea'; q.fillRect(-300, -600, 600, 1200); q.fillStyle = '#c9912e'; q.font = '600 26px Figtree'; q.fillText('‹ Notizen', -262, -520); q.fillStyle = '#1f2030'; q.font = '800 46px Figtree'; q.fillText('Neues Jahr', -262, -430); q.font = '500 25px Figtree'; q.fillStyle = '#8a8674'; q.fillText('Was, wenn …', -262, -384); const l = [['Januar', 'ich die Prüfung verhaue?'], ['Februar', 'das Geld nicht reicht?'], ['März', 'ich wieder allein bin?']]; l.forEach(([m, x], i) => { const k = seg(t, a + .05 + i * .42, a + .4 + i * .42), y = -290 + i * 150; q.globalAlpha = k; q.fillStyle = '#c9912e'; q.font = '800 32px Figtree'; q.fillText(m, -262, y); q.fillStyle = '#1f2030'; q.font = '600 37px Figtree'; q.fillText(x, -262, y + 50); q.globalAlpha = 1; q.fillStyle = 'rgba(31,32,48,.12)'; q.fillRect(-262, y + 80, 524, 2); }); if (Math.sin(t * 7) > 0) { q.fillStyle = '#c9912e'; q.fillRect(-262, 136, 4, 46); } });
  const knie = (g, t, a, b, z0, z1, x = 0, y = 0) => { cam(g, t, a, b, z0, z1, x, y, x, y, 1200); g.drawImage(gartenBild(0), 0, 0); glow(g, 600, 1150, 560, '#a9bfff', .2); kniend(g, 460, 1500, .92); };
  return folge([
    [0, P1('jonas', { brow: .8, blick: [-.2, .3], smile: -.4 }, {}, 1.2)],
    [w('j1', 'Angst') - .06, P1('jonas', { brow: .95, blick: [.1, -.3], smile: -.5 }, { s: 1.5, z: .02 }, 1.2)],
    [s('c1') - .3, (g, t, a, b) => dach(g, t, a, b, 2, 1.3)],
    [s('j2') - .15, (g, t, a) => { blurred(g, q => { q.drawImage(blickBild(), 0, 0); feuerwerk(q, t, 1); }, 6); zettel(g, t, a); }],
    [s('c2') - .12, P1('jesus', { smile: .6, blick: [-.45, .05], brow: .25 })],
    [s('j3') - .2, P1('jonas', { brow: .5, blick: [.5, .05], smile: .3 }, { s: 1.42 })],
    [s('c3') - .2, (g, t, a, b) => { zwei(g, t, a, b, 'jonas', 'stadt', q => hint(.8)(q, t), { brow: .6, blick: [.55, -.05] }, { smile: .3 }); puls(g, t, .5); }],
    [s('j4') - .15, P1('jonas', { brow: .5, blick: [-.3, -.2], smile: -.1 }, {}, .8)],
    [s('c4') - .15, P1('jesus', { smile: .4, blick: [-.4, .05], brow: .3 }, { s: 1.44 })],
    [w('c4', 'Der') - .12, (g, t, a, b) => { g.save(); dach(g, t, a, b, 1, 1.2, [1.03, 1.1]); g.restore(); stelle(g, t, a + .1, b, 'Matthäus 6,34'); }],
    [s('j5') - .15, P1('jonas', { brow: .2, blick: [.5, .1], smile: -.7 }, { s: 1.42 })],
    [s('c5') - .2, (g, t, a, b) => knie(g, t, a, b, 1, 1.07)],
    [s('j6') - .15, P1('jonas', { brow: .75, blick: [.55, -.05] }, { s: 1.42 })],
    [s('c6') - .15, (g, t, a, b) => knie(g, t, a, b, 1.55, 1.62, 30, 120)],
    [w('c6', 'Und') - .1, (g, t, a, b) => gartenGang(g, t, a, b, 0, ['C'])],
    [w('c6', 'Nur') - .1, P1('jesus', { smile: .4, blick: [-.4, .05], brow: .25 }, { s: 1.44 })],
    [s('j7') - .2, P1('jonas', { brow: .95, blick: [.5, .05], smile: -.4 }, { s: 1.5, z: .02 })],
    [s('c7') - .15, P1('jesus', { smile: .8, blick: [-.4, .05], brow: .25 }, { s: 1.42 })],
    [mitternacht, (g, t, a, b) => dach(g, t, a, b, 1, 4.5, [1.02, 1.05])],
    [s('j8') - .2, P1('jonas', { brow: .3, blick: [.5, -.1], smile: .9 }, {}, 3)],
    [s('c8') - .15, (g, t, a, b) => { zwei(g, t, a, b, 'jonas', 'stadt', q => hint(3)(q, t), { brow: .3, smile: .9, blick: [.55, -.1] }, { smile: .85 }); puls(g, t, 1); }],
    [e('c8') + .2, (g, t, a, b) => dach(g, t, a, b, 1, 5, [1.08, 1.0])],
    [e('c8') + 1.35, (g, t, a) => ende(g, t, a, 'Was macht dir im neuen', 'Jahr am meisten Sorgen?')]
  ]); };

// ---------- 05 Vergebung ----------
FOLGEN['05_vergebung'] = () => { const s = st_, e = en_, w = wortStart, pb = g => g.drawImage(parkB(), 0, 0);
  const N = (who, st, o = {}) => (g, t, a, b) => { nah(g, t, a, b, who, 'morgen', who === 'lena' ? 1 : -1, q => { pb(q); schnee(q, t, 80, .8); }, st, o); if (who === 'lena') atem(g, t, 560, 930, 1, 1); schnee(g, t + 40, 9, .7); };
  const sitzen = (g, t, a, b, z = [1, 1.06], beide = 1) => { cam(g, t, a, b, z[0], z[1], 0, 0, 0, 0, 1150); g.drawImage(parkBild(), 0, 0); bank(g, 1420, 0); const at = wob(t, 1.2) * 1.2, sitz = (c, x, h) => { const k = h / 950; g.save(); g.translate(x, 1452 + 398 * .95 * k + at * .4); g.scale(k, k); g.drawImage(c, -310, -1090, 620, 1140); g.restore(); }; if (beide) sitz(BF.CP ||= backSit('jesus', { side: 1, licht: 'morgen' }), 730, 1000); sitz(BF.LP ||= backSit('lena', { side: 1, licht: 'morgen' }), 370, 960); bank(g, 1420, 1); schnee(g, t, 90, .85); };
  const chat = (g, t, a, b) => { blurred(g, q => q.drawImage(parkBild(), 0, 0), 7); handy(g, t, a, b, 'lena', 'morgen', q => { q.fillStyle = '#eef0f7'; q.fillRect(-300, -600, 600, 1200); q.fillStyle = '#ffffff'; q.fillRect(-300, -600, 600, 176); q.fillStyle = '#c99a86'; q.fill(ell(-214, -490, 40, 40)); q.fillStyle = '#fff'; q.font = '800 40px Figtree'; q.textAlign = 'center'; q.fillText('M', -214, -476); q.textAlign = 'left'; q.fillStyle = '#1b2036'; q.font = '800 38px Figtree'; q.fillText('Mia', -152, -494); q.font = '500 25px Figtree'; q.fillStyle = '#767d95'; q.fillText('meine Schwester', -152, -458); const pille = (y, x) => { q.font = '600 24px Figtree'; const k = q.measureText(x).width + 40; q.fillStyle = '#d5d9e8'; q.fill(rect(-k / 2, y - 30, k, 44, 22)); q.fillStyle = '#5c637c'; q.textAlign = 'center'; q.fillText(x, 0, y); q.textAlign = 'left'; }; pille(-376, 'vor einem Jahr'); q.fillStyle = '#ffffff'; q.fill(rect(-262, -330, 390, 100, 26)); q.fillStyle = '#1b2036'; q.font = '600 33px Figtree'; q.fillText('Wie konntest du das', -236, -288); q.fillText('sagen?', -236, -248); q.fillStyle = '#ffffff'; q.fill(rect(-262, -210, 330, 66, 26)); q.fillStyle = '#1b2036'; q.fillText('Meld dich nicht mehr.', -240, -166, 290); const k = seg(t, w('l2', 'Seit') - .2, w('l2', 'Seit') + .3); q.globalAlpha = k; pille(-70, 'Seitdem keine Nachrichten'); q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.fill(rect(-270, 430, 540, 78, 39)); q.fillStyle = '#9aa0b5'; q.font = '500 30px Figtree'; q.fillText('Nachricht schreiben', -236, 480); }, .3); schnee(g, t, 40, .7); };
  const anruf = (g, t, a, b) => { blurred(g, q => q.drawImage(parkBild(), 0, 0), 7); handy(g, t, a, b, 'lena', 'morgen', q => { q.fillStyle = vgrad(q, -600, 600, [[0, '#2c3a63'], [1, '#141a33']]); q.fillRect(-300, -600, 600, 1200); for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3) % 1; q.globalAlpha = (1 - u) * .4; q.strokeStyle = '#ffd9b0'; q.lineWidth = 4; q.stroke(ell(0, -180, 110 + u * 130, 110 + u * 130)); } q.globalAlpha = 1; q.fillStyle = '#c99a86'; q.fill(ell(0, -180, 108, 108)); q.textAlign = 'center'; q.fillStyle = '#fff'; q.font = '800 100px Figtree'; q.fillText('M', 0, -146); q.font = '800 58px Figtree'; q.fillText('Mia', 0, 40); q.font = '500 32px Figtree'; q.fillStyle = '#c3cbe6'; q.fillText('wird angerufen' + '.'.repeat(1 + Math.floor(t * 2.4) % 3), 0, 92); q.textAlign = 'left'; q.fillStyle = '#e0465a'; q.fill(ell(0, 390, 66, 66)); q.save(); q.translate(0, 394); q.rotate(2.36); line(q, L([[-26, -12], [-14, 10], [14, 10], [26, -12]]), '#fff', 14); q.restore(); }, .3); schnee(g, t, 40, .7); };
  const heimweg = (g, t, a, b, z, naeher) => { cam(g, t, a, b, z[0], z[1], z[2] || 0, z[3] || 0, z[2] || 0, z[3] || 0, 1300); abendland(g, t, { haus: 1, weg: 1, hell: 1 }); if (naeher === 0) figur(g, lerp(330, 380, (t - a) / (b - a)), 1580, .84, { geh: t * 3.6, weit: .7, lehn: .2, kopf: .25, haar: 1, bart: 1, stab: 1, arme: [[.45, .6], [-.1, .3]] });
      if (naeher === 1) { figur(g, 330, 1590, .84, { lehn: .1, kopf: -.05, bart: 1, stab: 1, arme: [[.45, .6], [0, .3]] }); figur(g, lerp(900, 640, seg(t, a, b)), lerp(1300, 1500, seg(t, a, b)), lerp(.44, .72, seg(t, a, b)), { dir: -1, geh: t * 9, weit: 1.35, lehn: .24, bart: 1, haar: 1, arme: [[1.45, .15], [1.05, .3]] }); }
      if (naeher === 2) { figur(g, 448, 1570, .9, { lehn: .16, kopf: .3, bart: 0, arme: [[1.1, .5], [.9, .6]] }); figur(g, 622, 1572, .94, { dir: -1, lehn: .14, kopf: .12, bart: 1, arme: [[1.2, .35], [.85, .5]] }); glow(g, 540, 1250, 460, '#ffe8b8', .4); } };
  return folge([
    [0, N('lena', { brow: .9, blick: [-.15, .55], lid: .18, smile: -.4 }, { s: 1.32 })],
    [w('l1', 'kannst') - .06, N('lena', { brow: .95, blick: [.35, -.25], smile: -.4 }, { s: 1.44, z: .02 })],
    [s('c1') - .3, (g, t, a, b) => sitzen(g, t, a, b)],
    [s('l2') - .15, N('lena', { brow: .9, blick: [-.2, .5], lid: .15, smile: -.5 })],
    [w('l2', 'das') - .1, chat],
    [s('c2') - .2, N('jesus', { smile: .1, blick: [-.45, .1], brow: .5 })],
    [s('l3') - .15, N('lena', { brow: .5, blick: [-.4, .5], lid: .2, smile: -.8 }, { s: 1.46 })],
    [s('c3') - .2, N('jesus', { smile: .35, blick: [-.2, -.2], brow: .25 })],
    [w('c3', 'Er') - .1, (g, t, a, b) => heimweg(g, t, a, b, [1.08, 1.0], 0)],
    [w('c3', 'Knecht') - .7, (g, t, a, b) => heimweg(g, t, a, b, [1.7, 1.78, 250, -110], 0)],
    [s('l4') - .12, N('lena', { brow: .7, blick: [.5, 0] })],
    [s('c4') - .12, (g, t, a, b) => heimweg(g, t, a, b, [1.06, 1.0], 1)],
    [s('l5') - .15, N('lena', { brow: .7, blick: [.5, -.05], smile: .1 }, { s: 1.42 })],
    [s('c5') - .15, (g, t, a, b) => { g.save(); heimweg(g, t, a, b, [1.2, 1.32], 2); g.restore(); stelle(g, t, a + .1, b, 'Lukas 15,20'); }],
    [s('l6') - .25, N('lena', { brow: .85, blick: [.5, -.05], smile: .3 }, { s: 1.44, z: .02 })],
    [s('c6') - .2, N('jesus', { smile: .3, blick: [-.4, .05], brow: .35 }, { s: 1.4 })],
    [w('c6', 'Ja') - .15, N('jesus', { smile: .75, blick: [-.35, .05], brow: .3 }, { s: 1.6, z: .03 })],
    [s('l7') - .25, (g, t, a, b) => { zwei(g, t, a, b, 'lena', 'morgen', pb, { brow: .9, blick: [.55, -.05], smile: -.2 }, { smile: .3 }); schnee(g, t + 40, 12, .7); }],
    [s('c7') - .15, N('jesus', { smile: .15, blick: [-.4, .05], brow: .45 })],
    [w('c7', 'Aber') - .1, (g, t, a, b) => sitzen(g, t, a, b, [1.12, 1.18])],
    [e('c7') + .3, anruf],
    [s('l8') - .35, (g, t, a, b) => { g.save(); cam(g, t, a, b, 1.08, 1.13); pb(g); g.restore(); g.save(); cam(g, t, a, b, 1, 1.05); const es = w('l8', 'Es'); person(g, 'lena', 'morgen', 1, 560, 760, 1.32, t, { brow: .95, blick: [.2, .25], smile: lerp(-.1, .5, seg(t, es + .6, es + 1.6)), lid: seg(t, es - .5, es - .2) * (1 - seg(t, es + .2, es + .5)) * .8 }, .4); amOhr(g, 560, 760, 1.32, t, 'morgen'); g.restore(); atem(g, t, 580, 930, 1, 1); schnee(g, t + 40, 12, .7); }],
    [e('l8') + .25, (g, t, a, b) => sitzen(g, t, a, b, [1.06, 1.0])],
    [e('l8') + 1.35, (g, t, a) => ende(g, t, a, 'Wen würdest du', 'heute gern anrufen?')]
  ]); };
