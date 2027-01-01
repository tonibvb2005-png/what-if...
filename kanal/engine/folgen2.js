// Regie der Folgen 06 bis 10
// Kurzform fuer Nahaufnahmen vor einem festen Ort: bild(g, t), Licht je Person
const naeher = (bild, licht, danach) => (who, st, o = {}) => (g, t, a, b) => { const side = who === 'jesus' ? -1 : 1; nah(g, t, a, b, who, typeof licht === 'string' ? licht : licht[who], side, q => bild(q, t), st, o); if (danach) danach(g, t, who); };
const mitStelle = (f, text, d = .15) => (g, t, a, b) => { g.save(); f(g, t, a, b); g.restore(); stelle(g, t, a + d, b, text); };

// ---------- 06 Leid ----------
FOLGEN['06_leid'] = () => { const s = st_, e = en_, w = wortStart; BF.LB = backSit('lena', { side: 1, licht: 'mond' }); BF.CB = backSit('jesus', { side: 1, licht: 'mond' }); BF.FB = backSit('oma', { side: -1, licht: 'mond' });
  const lichtzug = (g, t) => { const k = Math.pow(.5 + .5 * Math.sin(t * 1.9), 4); glow(g, 1150 - (t * 420 % 1500), 700, 700, '#ffb45e', .05 + .16 * k); }, N = naeher(busNah, { lena: 'mond', jesus: 'warm' }, lichtzug), beide = [[1, -.98, BF.CB], [1, -.52, BF.LB]], frau = [4, .52, BF.FB, 3];
  return folge([
    [0, N('lena', { brow: .9, blick: [-.3, .6], lid: .2, smile: -.5 }, { s: 1.34 })],
    [w('l1', 'warum') - .06, N('lena', { brow: .95, blick: [.35, -.2], smile: -.5 }, { s: 1.46, z: .02 })],
    [s('c1') - .25, (g, t, a, b) => bus(g, t, a, b, [1.5, 1.6], [420, 860], beide)],
    [s('l2') - .15, (g, t, a, b) => nachrichten(g, t, a, b)],
    [w('l2', 'Ich') - .1, N('lena', { brow: .9, blick: [-.35, .6], lid: .25, smile: -.6 }, { s: 1.44 })],
    [s('c2') - .15, N('jesus', { smile: -.1, blick: [-.4, .1], brow: .6 }, { s: 1.42 })],
    [s('l3') - .12, N('lena', { brow: .2, blick: [.5, 0], smile: -1 }, { s: 1.56, z: .03 })],
    [s('c3') - .2, N('jesus', { smile: .2, blick: [-.45, .05], brow: .35 })],
    [w('c3', 'Manche') - .12, (g, t, a, b) => { cam(g, t, a, b, 1, 1.07, 0, 0, 0, 0, 1000); ruinen(g, t); }],
    [s('l4') - .15, N('lena', { brow: 1, blick: [.5, .05], smile: -.6 }, { s: 1.46, z: .02 })],
    [s('c4') - .15, N('jesus', { smile: 0, blick: [-.45, .15], brow: .55, lid: .08 }, { s: 1.44 })],
    [s('l5') - .15, N('lena', { brow: .95, blick: [-.3, .5], lid: .2, smile: -.5 }, { s: 1.5 })],
    [s('c5') - .2, N('jesus', { smile: .1, blick: [-.4, .1], brow: .45 }, { s: 1.5 })],
    [w('c5', 'Am') - .1, mitStelle((g, t, a, b) => { cam(g, t, a, b, 1, 1.16, 0, 0, 0, 60, 950); golgota(g, t); }, 'Matthäus 27,46', 1)],
    [s('l6') - .15, N('lena', { brow: .8, blick: [.5, -.05], smile: 0 }, { s: 1.44 })],
    [s('c6') - .15, N('jesus', { smile: .45, blick: [-.4, .05], brow: .35 }, { s: 1.44 })],
    [w('c6', 'Und') - .1, mitStelle((g, t, a, b) => { cam(g, t, a, b, 1, 1.08); scheibe(g, t * .5, seg(t, a, a + 1.6)); }, 'Offenbarung 21,4', .3)],
    [s('l7') - .15, N('lena', { brow: .7, blick: [.45, 0], smile: -.1 })],
    [s('c7') - .2, (g, t, a, b) => bus(g, t, a, b, [1.5, 2.1], [560, 840], [frau])],
    [w('c7', 'weint') - .5, N('jesus', { smile: .25, blick: [.5, 0], brow: .4 }, { s: 1.4 })],
    [s('l8') - .2, N('lena', { brow: .55, blick: [.35, .5], smile: .6 }, { s: 1.4 })],
    [e('l8') + .25, (g, t, a, b) => bus(g, t, a, b, [1.5, 1.62], [700, 850], [[1, .98, BF.FB, 1.2], [1, .52, BF.LB]])],
    [e('l8') + 1.9, (g, t, a) => ende(g, t, a, 'Was macht dich', 'gerade traurig?')]
  ]); };
function ruinen(g, t) { g.drawImage(cache('rui', W, H, g => { g.fillStyle = vgrad(g, 0, 1250, [[0, '#1a1a2c'], [.6, '#5a4048'], [1, '#c07a54']]); g.fillRect(0, 0, W, H); glow(g, 700, 1130, 700, '#ff8a4a', .6); const r = rng(44), haus = (y, hh, bw, c, rd) => { for (let x = -40; x < W + 40;) { const w = bw * (.7 + r() * .6), h = hh * (.5 + r() * .6), Y = y - h, p = new Path2D(); p.moveTo(x, H); p.lineTo(x, Y + r() * 60); for (let i = 1; i < 6; i++) p.lineTo(x + w * i / 6, Y + r() * hh * .34); p.lineTo(x + w, Y + r() * 90); p.lineTo(x + w, H); p.closePath(); fill(g, p, c); inside(g, p, () => { soft(g, L([[x, Y], [x, y]]), rgba(rd, .4), 4, 7); for (let a = x + 20; a < x + w - 24; a += 46) for (let b = Y + 70; b < y - 30; b += 74) if (r() < .6) { g.fillStyle = r() < .5 ? 'rgba(210,130,90,.4)' : 'rgba(10,8,18,.6)'; g.fillRect(a, b, 22, 36); } }); x += w + r() * 30; } }; haus(1200, 330, 150, '#3c2e3c', '#ff9a5a'); haus(1330, 420, 230, '#241c2a', '#e07a4a'); g.fillStyle = vgrad(g, 1290, H, [[0, '#2a1f28'], [1, '#08070f']]); g.beginPath(); g.moveTo(0, 1330); for (let x = 0; x <= W; x += 26) g.lineTo(x, 1326 - r() * 46); g.lineTo(W, H); g.lineTo(0, H); g.fill(); }), 0, 0); for (let i = 0; i < 16; i++) { const u = (t * .05 + i / 16) % 1; soft(g, ell(200 + i % 3 * 330 + Math.sin(i * 3) * 50 + u * 130, 1040 - u * 800, 90 + u * 190, 70 + u * 110), `rgba(26,20,30,${.3 * Math.sin(u * Math.PI)})`, 30); } glow(g, 560, 1130, 420, '#ffb070', .75); figur(g, 500, 1345, .78, { arme: [[.3, .5], [.1, .3]], kopf: .25, lehn: .06, c: '#0c0812' }); figur(g, 622, 1350, .46, { kind: 1, dir: -1, kopf: -.1, arme: [[.9, .2], [.1, .2]], c: '#0c0812' }); dust(g, t, 24, '#ffb070', .5); }

// ---------- 07 Sonntag ----------
FOLGEN['07_sonntag'] = () => { const s = st_, e = en_, w = wortStart, Z1 = [[1.36, 1.42], 330, 20], Z2 = [[1.5, 1.58], 360, 20];
  const bett = (st, z = Z1) => (g, t, a, b) => bettMorgen(g, t, a, b, ...z, st), zu2 = (st, c) => (g, t, a, b) => bettMorgen(g, t, a, b, [1, 1.05], 0, 0, st, c), N = naeher(g => g.drawImage(unscharf('mob', morgenzimmer, 4), 0, 0), 'morgen'), kb = g => g.drawImage(unscharf('kib', q => kirche(q), 5), 0, 0);
  return folge([
    [0, bett({ lid: .62, brow: .3, blick: [.1, .3], smile: -.3 })],
    [w('j1', 'jeden') - .06, bett({ lid: .4, brow: .6, blick: [.3, -.1], smile: -.4 }, Z2)],
    [s('c1') - .3, zu2({ lid: .5, brow: .3, blick: [.6, 0], smile: -.2 }, { smile: .8, blick: [-.65, .35], brow: .25 })],
    [s('j2') - .15, bett({ lid: .7, brow: .5, blick: [0, .3], smile: -.4 })],
    [w('j2', 'Und') - .1, bett({ lid: .35, brow: .5, blick: [.5, -.1], smile: .1 }, Z2)],
    [s('c2') - .15, N('jesus', { smile: .55, blick: [-.45, .1], brow: .25 })],
    [s('j3') - .15, bett({ lid: .3, brow: .8, blick: [.5, -.1], smile: .7 })],
    [s('c3') - .15, N('jesus', { smile: .35, blick: [-.4, .1], brow: .25 }, { s: 1.44 })],
    [w('c3', 'Bist') - .15, N('jesus', { smile: .9, blick: [-.5, .1], brow: .5 }, { s: 1.56, z: .02 })],
    [s('j4') - .15, bett({ lid: .25, brow: .5, blick: [-.6, .2], smile: -.2 }, Z2)],
    [s('c4') - .2, (g, t, a, b) => abendmahl(g, t, a, b)],
    [w('c4', 'Tut') - .35, mitStelle(brotNah, 'Lukas 22,19', .1)],
    [s('j5') - .15, bett({ lid: .15, brow: .6, blick: [.55, -.05], smile: 0 })],
    [s('c5') - .15, N('jesus', { smile: .6, blick: [-.45, .1], brow: .35 })],
    [w('c5', 'Jeden') - .15, (g, t, a, b) => { cam(g, t, a, b, 1.0, 1.3, 0, 0, 0, 40, 820); g.drawImage(cache('kiw', W * 1.5, H * 1.5, q => { q.scale(1.5, 1.5); kirche(q); }), 0, 0, W, H); glow(g, 540, 780, 420, '#ffdf9a', .3); dust(g, t, 24, '#ffe0a8', .5); }],
    [s('j6') - .15, bett({ lid: .3, brow: .9, blick: [-.3, .5], smile: -.5 }, Z2)],
    [s('c6') - .3, (g, t, a, b) => bankSicht(g, t, a, b, [1.5, 1.62], [[BF.CS, 22, 470]])],
    [s('j7') - .2, bett({ lid: .15, brow: .9, blick: [.5, 0], smile: -.3 })],
    [s('c7') - .15, N('jesus', { smile: .5, blick: [-.45, .1], brow: .25 }, { s: 1.42 })],
    [w('c7', 'Da') - .1, N('jesus', { smile: 1, blick: [-.4, .05], brow: .3 }, { s: 1.56, z: .02 })],
    [s('j8') - .2, bett({ lid: 0, brow: .7, blick: [.5, .2], smile: .9 })],
    [e('j8') + .2, (g, t, a, b) => { cam(g, t, a, b, 1, 1.06, 0, 0, 0, 0, 1100); g.drawImage(cache('por', W, H, portal), 0, 0); const u = (t - a) / (b - a); drawBackFig(g, BF.JM, 540, lerp(1760, 1600, u), lerp(640, 560, u), t * 5.2); glow(g, 540, 1050, 600, '#ffd48a', .25); schnee(g, t, 46, .7); }],
    [e('j8') + 2.1, (g, t, a) => ende(g, t, a, 'Wann warst du zuletzt', 'in der Kirche?')]
  ]); };

// ---------- 08 Vergeben ----------
FOLGEN['08_vergeben'] = () => { const s = st_, e = en_, w = wortStart, N = naeher((g, t) => { g.drawImage(seeB(), 0, 0); glitzern(g, t, 40); }, 'morgen');
  const petrus = (g, t, a, b, z) => { cam(g, t, a, b, ...z, 1300); abendland(g, t, { hell: 1, weg: 1 }); const br = Math.sin(t * 1.5) * .04; for (const [x, y, q, d] of [[90, 1400, .58, 1], [190, 1420, .62, 1], [985, 1410, .6, -1]]) figur(g, x, y, q, { dir: d, haar: 1, bart: x > 100 ? 1 : 0, stab: x === 985, arme: [[.25, .5], [.05, .3]] }); figur(g, 365, 1560, .96, { dir: 1, bart: 1, haar: 1, lehn: .05, arme: [[.5 + br, .7], [.1, .4]] }); figur(g, 735, 1560, 1.0, { dir: -1, bart: 1, haar: 2, lehn: -.02, arme: [[.2 - br, .6], [.05, .3]] }); };
  return folge([
    [0, N('lena', { brow: .8, blick: [-.3, .6], lid: .2, smile: -.5 }, { s: 1.32 })],
    [w('l1', 'wie') - .06, N('lena', { brow: .9, blick: [.35, -.2], smile: -.5 }, { s: 1.44, z: .02 })],
    [s('c1') - .3, (g, t, a, b) => amSee(g, t, a, b, [1, 1.05])],
    [s('l2') - .15, N('lena', { brow: .3, blick: [-.4, .4], smile: -.9 }, { s: 1.42 })],
    [w('l2', 'was') - .1, (g, t, a, b) => steinHand(g, t, a, b)],
    [s('c2') - .2, N('jesus', { smile: -.1, blick: [-.4, .1], brow: .5 })],
    [s('l3') - .15, N('lena', { brow: .7, blick: [.5, -.05], smile: .2 }, { s: 1.44 })],
    [s('c3') - .2, (g, t, a, b) => petrus(g, t, a, b, [1.0, 1.06, 0, 0, 0, 0])],
    [w('c3', 'Ich') - .15, mitStelle((g, t, a, b) => petrus(g, t, a, b, [1.5, 1.6, -60, 60, -60, 60]), 'Matthäus 18,22')],
    [s('l4') - .15, N('lena', { brow: .9, blick: [-.3, .6], lid: .25, smile: -.7 }, { s: 1.5 })],
    [s('c4') - .15, N('jesus', { smile: .25, blick: [-.45, .1], brow: .35 })],
    [w('c4', 'Es', 1) - .1, N('jesus', { smile: .35, blick: [-.4, .05], brow: .3 }, { s: 1.54, z: .02 })],
    [s('l5') - .2, (g, t, a, b) => steinHand(g, t, a, b)],
    [s('c5') - .15, N('jesus', { smile: .5, blick: [-.45, .05], brow: .25 })],
    [w('c5', 'Das') - .15, (g, t, a, b) => amSee(g, t, a, b, [1.28, 1.34])],
    [s('l6') - .15, N('lena', { brow: .95, blick: [.5, 0], smile: -.4 }, { s: 1.44 })],
    [s('c6') - .15, N('jesus', { smile: .35, blick: [-.4, .05], brow: .15 }, { s: 1.5 })],
    [s('l7') - .15, N('lena', { brow: .7, blick: [.5, -.05], smile: 0 })],
    [s('c7') - .15, N('jesus', { smile: .6, blick: [-.45, .1], brow: .3 })],
    [s('l8') - .35, N('lena', { brow: .7, lid: 1, smile: .1 }, { s: 1.4, z: .03 })],
    [w('l8', 'Auch') - .2, (g, t, a, b) => steinUfer(g, t, a, b)],
    [e('l8') + .2, (g, t, a, b) => amSee(g, t, a, b, [1.1, 1.0], 1)],
    [e('l8') + 1.7, (g, t, a) => ende(g, t, a, 'Wem fällt es dir', 'schwer zu vergeben?')]
  ]); };

// ---------- 09 Gott ----------
FOLGEN['09_gott'] = () => { const s = st_, e = en_, w = wortStart, N = naeher((g, t) => { g.drawImage(himmelB(), 0, 0); }, 'mond', (g, t, who) => { if (who === 'jonas') atem(g, t, 560, 930, 1, 1); }), W_ = naeher(g => { g.drawImage(himmelB(), 0, 0); glow(g, 540, 640, 1000, '#ffcf8a', .45); }, 'warm');
  return folge([
    [0, N('jonas', { brow: .7, blick: [-.2, .4], lid: .12, smile: -.3 }, { s: 1.32 })],
    [w('j1', 'woher') - .06, N('jonas', { brow: .85, blick: [.35, -.2], smile: -.3 }, { s: 1.44, z: .02 })],
    [s('c1') - .3, (g, t, a, b) => huegel(g, t, lerp(980, 120, seg(t, a + .55, b + .5)), 'steh')],
    [s('j2') - .15, N('jonas', { brow: .6, blick: [.1, -.8], smile: -.1 }, { s: 1.42 })],
    [s('c2') - .15, N('jesus', { smile: .5, blick: [-.4, .05], brow: .25 })],
    [w('c2', 'Aber') - .15, mitStelle((g, t, a, b) => { g.translate(540, 900); g.rotate(-.05 + (t - a) * .012); g.translate(-540, -900); huegel(g, t, 380 - (t - a) * 24, '', lerp(1.25, 1.45, (t - a) / (b - a))); g.setTransform(1, 0, 0, 1, 0, 0); schnuppe(g, t, a + 1.5); }, 'Römer 1,20', .4)],
    [s('j3') - .15, N('jonas', { brow: .4, blick: [.5, 0], smile: -.5 }, { s: 1.44 })],
    [s('c3') - .15, N('jesus', { smile: .6, blick: [-.45, .05], brow: .3 }, { s: 1.42 })],
    [s('j4') - .2, (g, t, a, b) => zwei(g, t, a, b, 'jonas', 'mond', q => q.drawImage(himmelB(), 0, 0), { brow: .9, blick: [.55, 0], smile: -.5 }, { smile: .3 })],
    [s('c4') - .15, N('jesus', { smile: .2, blick: [-.4, .05], brow: .35 }, { s: 1.46 })],
    [s('j5') - .15, N('jonas', { brow: .1, blick: [.5, -.05], smile: -.6 }, { s: 1.5, z: .02 })],
    [w('j5', 'Das') - .12, N('jonas', { brow: .75, blick: [-.25, .5], lid: .15, smile: 0 }, { s: 1.4 })],
    [s('c5') - .15, N('jesus', { smile: .55, blick: [-.45, .1], brow: .35 })],
    [s('j6') - .2, (g, t, a, b) => huegel(g, t, lerp(980, 900, (t - a) / (b - a)), 'sitz', 1.08)],
    [s('c6') - .2, mitStelle(W_('jesus', { smile: .7, blick: [-.2, 0], brow: .3 }, { s: 1.5, z: .04 }), 'Johannes 14,9', .3)],
    [s('j7') - .15, N('jonas', { brow: .8, blick: [.5, -.05], smile: .2 }, { s: 1.44 })],
    [s('c7') - .15, (g, t, a, b) => buch(g, t, a, b)],
    [w('c7', 'Und') - .1, N('jesus', { smile: .5, blick: [-.4, .05], brow: .3 }, { s: 1.44 })],
    [s('j8') - .2, N('jonas', { brow: .5, blick: [.5, -.1], smile: .7 })],
    [s('c8') - .2, (g, t, a, b) => { huegel(g, t, lerp(980, 700, seg(t, a + .6, b + .6)), 'sitz'); schnuppe(g, t, a + 1.3, 940, 300); }],
    [e('c8') + 1.4, (g, t, a) => ende(g, t, a, 'Was lässt dich', 'an Gott glauben?')]
  ]); };

// ---------- 10 Himmel ----------
FOLGEN['10_himmel'] = () => { const s = st_, e = en_, w = wortStart, N = naeher((g, t) => { g.drawImage(friedhofB(), 0, 0); schnee(g, t, 60, .7); }, { lena: 'mond', jesus: 'warm' }, (g, t, who) => { glow(g, 540, 1750, 900, '#ff9a5a', .14 + .04 * flick(t)); if (who === 'lena') atem(g, t, 560, 930, 1, 1); });
  return folge([
    [0, N('lena', { brow: .95, blick: [-.25, .6], lid: .2, smile: -.5 }, { s: 1.34 })],
    [w('l1', 'kommt') - .06, (g, t, a, b) => grabNah(g, t, a, b)],
    [w('l1', 'Sie') - .12, N('lena', { brow: 1, blick: [.4, -.1], smile: -.5 }, { s: 1.46, z: .02 })],
    [s('c1') - .25, (g, t, a, b) => amGrab(g, t, a, b, [1, 1.05], 2)],
    [s('l2') - .2, (g, t, a, b) => omasKueche(g, t, a, b)],
    [w('l2', 'Aber') - .12, N('lena', { brow: .9, blick: [-.3, .5], lid: .2, smile: -.3 }, { s: 1.42 })],
    [s('c2') - .2, mitStelle((g, t, a, b) => sterndeuter(g, t, a, b), 'Matthäus 2,1–2', .5)],
    [w('c2', 'Aber') - .15, N('jesus', { smile: .5, blick: [-.4, .05], brow: .3 }, { s: 1.44 })],
    [s('l3') - .12, N('lena', { brow: .85, blick: [.5, 0], smile: -.2 }, { s: 1.44 })],
    [s('c3') - .15, N('jesus', { smile: .15, blick: [-.45, .1], brow: .4 })],
    [w('c3', 'Aber') - .15, mitStelle(N('jesus', { smile: .6, blick: [-.4, .05], brow: .35 }, { s: 1.54, z: .03 }), '1 Timotheus 2,4', .3)],
    [s('l4') - .15, N('lena', { brow: .5, blick: [.5, -.05], smile: -.1 })],
    [s('c4') - .15, mitStelle(N('jesus', { smile: .35, blick: [-.4, .05], brow: .15 }, { s: 1.46 }), 'Johannes 14,6', .5)],
    [w('c4', 'Aber') - .15, (g, t, a, b) => { cam(g, t, a, b, 1, 1.14, 0, 0, 0, 0, 1000); g.drawImage(blickBild(), 0, 0); schnee(g, t, 70, .7); const r = rng(6); for (let i = 0; i < 12; i++) glow(g, 60 + r() * 960, 1090 + r() * 300, 120, '#ffd08a', .8 * seg(t, a + .2 + i * .15, a + .7 + i * .15)); }],
    [s('l5') - .15, N('lena', { brow: .8, blick: [.5, -.1], smile: .3 }, { s: 1.46, z: .02 })],
    [s('c5') - .15, N('jesus', { smile: .7, blick: [-.4, .05], brow: .3 })],
    [s('l6') - .15, N('lena', { brow: .9, blick: [.5, .05], smile: 0 }, { s: 1.5 })],
    [s('c6') - .15, N('jesus', { smile: .95, blick: [-.35, .05], brow: .35 }, { s: 1.5, z: .03 })],
    [s('l7') - .25, N('lena', { brow: .7, lid: .9, blick: [-.1, .5], smile: .5 }, { s: 1.4 })],
    [e('l7') + .2, (g, t, a, b) => amGrab(g, t, a, b, [1.0, 1.04], 2, seg(t, a, a + 1.2))],
    [e('l7') + 2, (g, t, a) => ende(g, t, a, 'Für wen', 'hoffst du?')]
  ]); };
