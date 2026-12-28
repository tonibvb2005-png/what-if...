// Cartoon storytelling video: 3D world (World3D) + 2D puppets (Puppet) + overlays.
(function () {
  const W = 1080, H = 1920, GROUND = 1400;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const P = (t, a, b) => clamp((t - a) / (b - a));
  const eo = x => 1 - Math.pow(1 - x, 3);
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eb = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const lerp = (a, b, x) => a + (b - a) * x;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const OUT = '#1b1035';
  const cv = document.getElementById('c2d'), ctx = cv.getContext('2d');
  const ov = document.getElementById('ov');
  function el(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || ov).appendChild(e); return e; }

  // ---------- cast ----------
  const CH = {
    hero:   { skin: '#ffd2b0', shirt: '#1655d6', trim: '#ffffff', pants: '#2b2f4a', shoes: '#16162a', hair: 'spiky', hairColor: '#4a2a14', number: '9', bw: 1, scale: 1, blinkPh: 0 },
    mike:   { skin: '#c98d63', shirt: '#e8364f', trim: '#ffd1d8', pants: '#3b3355', shoes: '#16162a', hair: 'bald', beard: true, hairColor: '#3a2212', bw: 1.32, scale: .97, blinkPh: 1.3 },
    jay:    { skin: '#ffe0c7', shirt: '#20c56a', trim: '#d9ffe8', pants: '#26324d', shoes: '#16162a', hair: 'cap', capColor: '#ffd400', hairColor: '#d08a30', bw: .9, scale: 1.04, blinkPh: 2.1 },
    bookie: { skin: '#ffd9b8', shirt: '#ffffff', vest: '#6a2bd1', bowtie: '#e8364f', trim: '#ffffff', pants: '#222', shoes: '#111', hair: 'slick', hairColor: '#1d1d1d', mustache: true, glasses: true, bw: 1.1, scale: 1, blinkPh: .7 }
  };

  // ---------- bet configuration (per spec; defaults = Leicester) ----------
  const BET = () => Object.assign({ top: 'TITLE ODDS 2015/16', team: 'LEICESTER CITY', odds: '5000 / 1', cur: '£', stake: 1000, mult: 5000, slip: '5000/1', champ: ['LEICESTER CITY', 'CHAMPIONS!'] }, (spec && spec.bet) || {});
  // ---------- sets ----------
  function neonText(txt, x, y, size, color, glow, t) {
    ctx.font = `900 ${size}px Inter Display`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = glow; ctx.shadowBlur = 30; ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.shadowBlur = 0;
  }
  function drawBookiesBack(t, fx) {
    if (fx.hideSign) return;
    const x = -330, y = 730, sw = 560, sh = 220;
    ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 190, y - sh / 2); ctx.lineTo(x - 190, y - 420); ctx.moveTo(x + 190, y - sh / 2); ctx.lineTo(x + 190, y - 420); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - sw / 2, y - sh / 2, sw, sh, 18); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - sw / 2 + 16, y - sh / 2 + 16, sw - 32, sh - 32, 10); ctx.lineWidth = 5; ctx.strokeStyle = '#e0b84a'; ctx.stroke();
    txt(BET().top, x, y - 64, 28, '#e0b84a', 800);
    txt(BET().team, x, y - 26, 40, '#ffffff', 900);
    const pulse = fx.signPulse != null ? Math.sin(P(fx.lt, fx.signPulse, fx.signPulse + .6) * Math.PI) : 0;
    ctx.save(); ctx.translate(x, y + 48); ctx.scale(1 + pulse * .2, 1 + pulse * .2);
    txt(BET().odds, 0, 0, 92, '#ff5a4f', 900); ctx.restore();
  }
  function drawCounter() {
    const x0 = -620, x1 = -60, top = 1130;
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x0, top + 30, x1 - x0, GROUND - top - 10, 14); ctx.fillStyle = '#9a6238'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(x0 + 30 + i * 172, top + 70, 150, 170, 10); ctx.fillStyle = '#8a5530'; ctx.fill(); ctx.stroke(); }
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(x0 - 30, top, x1 - x0 + 60, 44, 12); ctx.fillStyle = '#c07e4a'; ctx.fill(); ctx.stroke();
  }
  function drawSofa() {
    const x0 = -470, x1 = 470;
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x0 + 30, 1010, x1 - x0 - 60, 220, 50); ctx.fillStyle = '#34539a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x0, 1170, x1 - x0, 170, 40); ctx.fillStyle = '#3f62ad'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x0 - 40, 1100, 110, 260, 40); ctx.fillStyle = '#2d4886'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x1 - 70, 1100, 110, 260, 40); ctx.fillStyle = '#2d4886'; ctx.fill(); ctx.stroke();
  }
  const TVX = -1150, TVY = 880, TVW = 860, TVH = 520;
  function drawTV(t, card, lt, d) {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.moveTo(TVX - 150, TVY + TVH / 2); ctx.lineTo(TVX - 220, GROUND); ctx.moveTo(TVX + 150, TVY + TVH / 2); ctx.lineTo(TVX + 220, GROUND); ctx.lineWidth = 16; ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(TVX - TVW / 2 - 26, TVY - TVH / 2 - 26, TVW + 52, TVH + 52, 34); ctx.fillStyle = '#20233a'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(TVX - TVW / 2, TVY - TVH / 2, TVW, TVH, 14); ctx.clip();
    ctx.translate(TVX - TVW / 2, TVY - TVH / 2);
    if (typeof card === 'function') card(t, lt, d); else drawCard(card, t, lt, d);
    // scanline shine
    const g = ctx.createLinearGradient(0, 0, TVW, TVH); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, TVW, TVH);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(TVX - TVW / 2, TVY - TVH / 2, TVW, TVH, 14); ctx.stroke();
  }
  function txt(s, x, y, size, color = '#fff', weight = 900, align = 'center', strokeW = 0) {
    ctx.font = `${weight} ${size}px Inter Display`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    if (strokeW) { ctx.lineWidth = strokeW; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  function cardBg(c1, c2) {
    const g = ctx.createLinearGradient(0, 0, 0, TVH); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, TVW, TVH);
    ctx.beginPath(); ctx.roundRect(24, 22, 110, 44, 10); ctx.fillStyle = '#ef3b5c'; ctx.fill(); txt('LIVE', 79, 45, 28);
  }
  function drawCard(card, t, lt, d) {
    const f = lt / d;
    if (card === 'ranieri') {
      cardBg('#0d2a8a', '#06134a');
      txt('NEW MANAGER', TVW / 2, 105, 40, '#ffd400', 800);
      txt('CLAUDIO RANIERI', TVW / 2, 175, 78, '#fff', 900, 'center', 0);
      const k = eb(P(lt, d * .31, d * .31 + .4));
      if (k > 0) {
        ctx.save(); ctx.translate(TVW / 2, 360); ctx.scale(k, k);
        ctx.beginPath(); ctx.roundRect(-330, -95, 660, 190, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.arc(-260, -30, 40, 0, Math.PI * 2); ctx.fillStyle = '#1d9bf0'; ctx.fill();
        txt('G', -260, -30, 44, '#fff');
        txt('Gary Lineker', -200, -48, 34, '#1b1035', 900, 'left'); txt('@GaryLineker', -200, -12, 28, '#6b6b80', 600, 'left');
        txt('"Claudio Ranieri? Really?"', 0, 52, 50, '#1b1035', 900);
        ctx.restore();
      }
    } else if (card === 'vardy') {
      cardBg('#0d2a8a', '#06134a');
      txt('JAMIE VARDY', TVW / 2, 100, 60, '#fff');
      const n = Math.max(1, Math.min(11, Math.ceil(lerp(0, 11, P(lt, d * .12, d * .57)))));
      const pop = 1 + .15 * Math.max(0, Math.sin((lt * 11 / (d * .5)) * Math.PI * 2)) * (n < 11 ? 1 : 0);
      ctx.save(); ctx.translate(TVW / 2, 250); ctx.scale(pop, pop); txt(String(n), 0, 0, 190, '#ffd400', 900, 'center', 14); ctx.restore();
      txt('GAMES IN A ROW WITH A GOAL', TVW / 2, 370, 38, '#fff', 800);
      for (let i = 0; i < 11; i++) {
        const x = TVW / 2 + (i - 5) * 64, on = i < n;
        ctx.beginPath(); ctx.arc(x, 445, 24, 0, Math.PI * 2); ctx.fillStyle = on ? '#fff' : 'rgba(255,255,255,.15)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
        if (on) { ctx.beginPath(); ctx.arc(x, 445, 9, 0, Math.PI * 2); ctx.fillStyle = OUT; ctx.fill(); }
      }
      if (n === 11) txt('NEW RECORD!', TVW / 2, 175, 44, '#ff5c8a', 900, 'center', 0);
    } else if (card === 'table') {
      cardBg('#7a0f22', '#2b0610');
      txt('PREMIER LEAGUE · CHRISTMAS 2015', TVW / 2, 100, 36, '#ffd166', 800);
      const k = eb(P(lt, d * .1, d * .1 + .45));
      ctx.save(); ctx.translate(TVW / 2, 250); ctx.scale(k, k);
      ctx.beginPath(); ctx.roundRect(-370, -70, 740, 140, 24); ctx.fillStyle = '#1655d6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
      txt('1', -310, 0, 80, '#ffd400'); txt('LEICESTER CITY', 30, 0, 66, '#fff');
      ctx.restore();
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.roundRect(TVW / 2 - 330, 360 + i * 70, 660, 50, 14); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); txt(String(i + 2), TVW / 2 - 290, 385 + i * 70, 32, 'rgba(255,255,255,.5)'); }
      txt('TOP OF THE LEAGUE', TVW / 2, 175, 40, '#fff', 800);
    } else if (card === 'city') {
      cardBg('#2a0d5c', '#0d0524');
      txt('6 FEB 2016 · FULL TIME', TVW / 2, 100, 36, '#ffd400', 800);
      score('MAN CITY', 1, 3, 'LEICESTER', '#6cabdd', '#1655d6', lt, d, null);
    } else if (card === 'chelsea') {
      cardBg('#2a0d5c', '#0d0524');
      const late = f > .73, ft = f > .9;
      txt(ft ? 'FULL TIME' : 'LIVE · 2 MAY 2016', TVW / 2, 100, 40, ft ? '#ffd400' : '#fff', 800);
      score('CHELSEA', late ? 2 : 1, 2, 'TOTTENHAM', '#034694', '#ffffff', lt, d, late ? d * .73 : null);
      if (ft) txt('LEICESTER ARE CHAMPIONS!', TVW / 2, 445, 44, '#ffd400', 900, 'center', 0);
    } else if (card === 'blank') {
      cardBg('#14162a', '#07080f');
    } else if (card === 'champions') {
      const fl = Math.sin(t * 12) > 0;
      cardBg(fl ? '#1655d6' : '#0d2a8a', '#06134a');
      txt(BET().champ[0], TVW / 2, 200, 84, '#fff'); txt(BET().champ[1], TVW / 2, 320, BET().champ[1].length > 12 ? 70 : 110, '#ffd400', 900, 'center', 10);
    }
  }
  function score(a, ga, gb, b, ca, cb, lt, d, flashAt) {
    const y = 240;
    ctx.beginPath(); ctx.roundRect(40, y - 120, TVW - 80, 250, 30); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.arc(150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = ca; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(TVW - 150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = cb; ctx.fill(); ctx.stroke();
    txt(a, 150, y + 70, 36, '#fff'); txt(b, TVW - 150, y + 70, 36, '#fff');
    let k = 1; if (flashAt != null) k = 1 + .5 * Math.max(0, 1 - (lt - flashAt) / .5);
    ctx.save(); ctx.translate(TVW / 2, y + 10); ctx.scale(k, k); txt(`${ga} – ${gb}`, 0, 0, 120, '#ffd400', 900, 'center', 12); ctx.restore();
  }

  // ---------- money rain (2D, front) ----------
  const notes = [...Array(60)].map((_, i) => ({ x: (i * 397) % 1300 - 110, v: 260 + (i * 71) % 260, ph: (i * 0.37) % 6.28, s: .8 + (i % 5) * .12, y0: (i * 613) % 2200 }));
  function moneyRain(t, amt) {
    if (amt <= 0) return;
    ctx.save(); ctx.globalAlpha = amt;
    for (const n of notes) {
      const y = ((n.y0 + t * n.v) % 2300) - 250, x = n.x + Math.sin(t * 2 + n.ph) * 40;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + n.ph) * .8); ctx.scale(n.s, n.s * Math.abs(Math.cos(t * 4 + n.ph)) + .2);
      ctx.beginPath(); ctx.roundRect(-50, -26, 100, 52, 6); ctx.fillStyle = '#4cc26a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
      txt(BET().cur, 0, 2, 34, '#1e5c30');
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- shots ----------
  const TV = { x: TVX, y: 930, z: 1.13 }, G = { x: 0, y: 985, z: 1.25 }, G2 = { x: 0, y: 995, z: 1.33 };
  const BOOK = { x: -135, y: 990, z: 1.15 };
  const HERO_CU = { x: 60, y: 1050, z: 1.7 };
  const FR = { x: 1390, y: 985, z: 1.25 };
  const room = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } };
  const bookies = { bookie: { x: -330 }, hero: { x: 60 }, mike: { x: 1250 }, jay: { x: 1530 } };
  const SHOTS = {
    hook: {
      bright: 1,
      set: 'bookies', cast: bookies, noCaption: true,
      title: ['WHAT IF YOU BET', '<span class="gold">£1,000</span>', 'ON LEICESTER?'], titleSize: [96, 200, 104],
      fx: { hideSign: true }, cam: [[0, { x: 90, y: 1000, z: 1.35 }], [1, { x: 90, y: 1000, z: 1.45 }]],
      acts: {
        hero: [[0, { e: 'confident', p: 'holdCashUp', propR: 'cashFan' }], [.55, { e: 'wink' }]],
        bookie: [[0, { e: 'smirk', m: { lookX: 1 } }]]
      }
    },
    bet: {
      set: 'bookies', cast: bookies, tag: 'AUGUST 2015', fx: { signPulse: .75 },
      cam: [[0, BOOK], [1, { x: -120, y: 990, z: 1.22 }]],
      acts: {
        hero: [[0, { e: 'happy', m: { lookX: -1 }, propL: 'cash' }], [.3, { p: 'giveL' }], [.46, { p: 'idle', propL: null, e: 'confident', m: { lookX: -.6 } }], [.62, { p: 'giveL', propL: null }], [.75, { p: 'hips', propL: null, e: 'confident', m: { lookX: 0 } }]],
        bookie: [[0, { e: 'neutral', m: { lookX: 1 } }], [.4, { e: 'surprised', p: 'takeR', propR: 'cash' }], [.52, { e: 'giggle', p: 'bellyLaugh', propR: null, m: { laugh: .5, lookX: 1 } }], [.62, { e: 'smirk', p: 'takeR', propR: 'slip', m: { laugh: 0 } }], [.74, { p: 'idle', propR: null }]],
        mike: [[0, { e: 'smirk', m: { lookX: -1 } }]], jay: [[0, { e: 'smirk', m: { lookX: -1 } }]]
      },
      propFix: { hero: [[.74, 'slip']] }
    },
    laugh: {
      set: 'bookies', cast: bookies,
      cam: [[0, { x: -120, y: 990, z: 1.22 }], [.05, { x: -120, y: 990, z: 1.22 }], [.18, FR], [1, { x: 1390, y: 990, z: 1.38 }]],
      acts: {
        hero: [[0, { e: 'confident', p: 'hips', propL: 'slip' }]],
        bookie: [[0, { e: 'smirk', m: { lookX: 1 } }]],
        mike: [[0, { e: 'giggle', m: { lookX: -1 } }], [.18, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1, lookX: -.4 } }]],
        jay: [[0, { e: 'smirk', m: { lookX: -1 } }], [.2, { e: 'laugh', p: 'pointL', m: { laugh: 1, lookX: -1 } }], [.62, { p: 'bellyLaugh', po: { lean: 10 } }]]
      }
    },
    confident: {
      set: 'bookies', cast: bookies, fx: { hideSign: true },
      cam: [[0, { x: 1390, y: 990, z: 1.38 }], [.08, { x: 1390, y: 990, z: 1.38 }], [.26, HERO_CU], [1, { x: 60, y: 1050, z: 1.85 }]],
      acts: {
        hero: [[0, { e: 'confident', p: 'hips', propL: 'slip', m: { lookX: 1 } }], [.3, { m: { lookX: 0 } }], [.46, { e: 'wink', p: 'thumbsUpR', handR: 'thumb', propL: 'slip' }]],
        bookie: [[0, { e: 'smirk', m: { lookX: 1 } }]],
        mike: [[0, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1 } }]], jay: [[0, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1 } }]]
      }
    },
    ranieri: {
      bright: 1,
      set: 'room', cast: room, tag: 'THE NEW MANAGER', card: 'ranieri',
      cam: [[0, TV], [.55, TV], [.66, G], [1, G2]],
      acts: {
        hero: [[0, { e: 'neutral', m: { lookX: -1 } }], [.66, { e: 'confident', p: 'crossed', m: { lookX: 0 } }]],
        mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.62, { e: 'laugh', p: 'pointR', m: { laugh: .8, lookX: 1 } }]],
        jay: [[0, { e: 'giggle', m: { lookX: -1 } }], [.64, { e: 'laugh', p: 'pointL', m: { laugh: .8, lookX: -1 } }]]
      }
    },
    vardy: {
      set: 'room', cast: room, tag: 'NOVEMBER 2015', card: 'vardy',
      cam: [[0, TV], [.58, TV], [.68, G], [1, G2]],
      acts: {
        hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.68, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { jump: .45, lookX: 0 } }]],
        mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.68, { e: 'surprised', m: { lookX: 1 } }], [.84, { e: 'worried', p: 'crossed' }]],
        jay: [[0, { e: 'giggle', m: { lookX: -1 } }], [.7, { e: 'surprised', m: { lookX: -1 } }], [.86, { e: 'nervous', p: 'nervous' }]]
      }
    },
    christmas: {
      set: 'room', cast: room, tag: 'CHRISTMAS 2015', card: 'table',
      cam: [[0, TV], [.48, TV], [.58, G], [1, G2]],
      acts: {
        hero: [[0, { e: 'happy', hat: 'santa', m: { lookX: -1 } }], [.58, { e: 'ecstatic', p: 'cheer', m: { dance: 1, lookX: 0 } }]],
        mike: [[0, { e: 'surprised', hat: 'santa', m: { lookX: -1 } }], [.58, { e: 'nervous', p: 'nervous', m: { lookX: 1, tremble: .5 } }]],
        jay: [[0, { e: 'surprised', hat: 'santa', m: { lookX: -1 } }], [.6, { e: 'worried', p: 'crossed', m: { lookX: -1, tremble: .4 } }]]
      }
    },
    city: {
      bright: .86,
      set: 'room', cast: room, tag: 'FEBRUARY 2016', card: 'city',
      cam: [[0, TV], [.5, TV], [.6, G], [1, G2]],
      acts: {
        hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.6, { e: 'ecstatic', p: 'cheer', m: { jump: 1, lookX: 0 } }]],
        mike: [[0, { e: 'tense', m: { lookX: -1 } }], [.6, { e: 'shock', p: 'handsOnHead', m: { lookX: -1, tremble: .6 } }]],
        jay: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1 } }], [.62, { e: 'tense', p: 'nervous', m: { lookX: -1, tremble: 1 } }]]
      }
    },
    cashout: {
      bright: .8,
      set: 'room', cast: { mike: { x: -240 }, hero: { x: 0 }, jay: { x: 240 } }, card: 'off', phone: true,
      cam: [[0, G], [.25, { x: 0, y: 1030, z: 1.5 }], [.86, { x: 0, y: 1030, z: 1.5 }], [.97, G2], [1, G2]],
      acts: {
        hero: [[0, { e: 'surprised', p: 'phone', propR: 'phoneRing', m: { lookY: .6 } }], [.25, { e: 'focused', propR: 'phone' }], [.8, { e: 'confident', m: { no: 1, lookY: 0 } }], [.9, { e: 'wink', p: 'crossed', propR: null, m: { no: 0 } }]],
        mike: [[0, { e: 'surprised', m: { lookX: 1 } }], [.5, { e: 'pleading', p: 'pleading', po: { lean: 9 }, m: { lookX: 1, tremble: .4 } }], [.9, { e: 'despair', p: 'handsOnHead', m: { lookX: 1 } }]],
        jay: [[0, { e: 'surprised', m: { lookX: -1 } }], [.52, { e: 'pleading', p: 'pleading', po: { lean: -9 }, m: { lookX: -1 } }], [.91, { e: 'despair', p: 'handsOnHead', m: { lookX: -1, tremble: .5 } }]]
      }
    },
    chelsea: {
      bright: .7,
      set: 'room', cast: room, tag: '2 MAY 2016', card: 'chelsea',
      cam: [[0, TV], [.28, TV], [.38, G], [.62, { x: 0, y: 1010, z: 1.45 }], [.72, TV], [1, { x: TVX, y: 930, z: 1.2 }]],
      acts: {
        hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .4 } }]],
        mike: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1, tremble: .7 } }]],
        jay: [[0, { e: 'worried', p: 'nervous', m: { lookX: -1, tremble: .7 } }]]
      }
    },
    champions: {
      bright: 1.12, conf: 1,
      set: 'room', cast: room, card: 'champions', minDur: 4.6, shake: 1, flash: true,
      cam: [[0, { x: 0, y: 985, z: 1.35 }], [1, { x: 0, y: 985, z: 1.2 }]],
      acts: {
        hero: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]],
        mike: [[0, { e: 'shock', p: 'handsOnHead', m: { lookX: 1 } }]],
        jay: [[0, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }], [.45, { e: 'shock', p: 'faint', m: { lookX: 0 } }]]
      }
    },
    payout: {
      bright: 1.06, conf: .64,
      set: 'bookies', cast: { bookie: { x: -330 }, hero: { x: 60 }, mike: { x: 330 }, jay: { x: 580 } }, counter: true, captionTop: 640, fx: { hideSign: true },
      cam: [[0, { x: 110, y: 1010, z: .92 }], [1, { x: 110, y: 1000, z: .98 }]],
      acts: {
        bookie: [[0, { e: 'nervous', m: { lookX: 1, tremble: .6 } }], [.45, { e: 'despair', p: 'giveBagR', propR: 'bag' }], [.62, { p: 'idle', propR: null, e: 'despair' }]],
        hero: [[0, { e: 'confident', p: 'hips', m: { lookX: -1 } }], [.62, { e: 'ecstatic', p: 'holdBag', propR: 'bag', m: { jump: .6, lookX: 0 } }]],
        mike: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1 } }], [.7, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]],
        jay: [[0, { e: 'tense', m: { lookX: -1 } }], [.72, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]]
      },
      rain: .64
    },
    cta: {
      bright: 1.08, conf: 1,
      set: 'bookies', cast: { bookie: { x: -330 }, hero: { x: 60 }, mike: { x: 330 }, jay: { x: 580 } }, noCaption: true, minDur: 4.5, fx: { hideSign: true },
      title: ['WHAT WOULD YOU DO', 'WITH <span class="gold">£5,000,000</span>?'], titleSize: [84, 84], follow: 'FOLLOW FOR MORE WHAT IFs',
      cam: [[0, { x: 110, y: 1000, z: .98 }], [1, { x: 110, y: 1000, z: 1.03 }]],
      acts: {
        bookie: [[0, { e: 'despair', m: { lookX: 1 } }]],
        hero: [[0, { e: 'happy', p: 'waveR', propL: 'cash', m: { wave: 1 } }]],
        mike: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]],
        jay: [[0, { e: 'happy', p: 'cheer', m: { dance: .8 } }]]
      },
      rain: 0
    }
  };


  // ---------- quiz: guess the player ----------
  const PAT = { plain: 0 };
  function crest(x, y, c, sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    const sh = new Path2D(); sh.moveTo(-34, -40); sh.lineTo(34, -40); sh.lineTo(34, 2); sh.quadraticCurveTo(34, 30, 0, 44); sh.quadraticCurveTo(-34, 30, -34, 2); sh.closePath();
    ctx.fillStyle = c.c1; ctx.fill(sh);
    ctx.save(); ctx.clip(sh); ctx.fillStyle = c.c2;
    if (c.p === 'stripes') for (let k = -3; k <= 3; k += 2) ctx.fillRect(k * 11 - 5.5, -45, 11, 95);
    else if (c.p === 'sash') { ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(-10, -45); ctx.lineTo(10, -45); ctx.lineTo(40, -10); ctx.lineTo(40, 20); ctx.lineTo(-40, -10 + 30); ctx.closePath(); ctx.fill(); }
    else if (c.p === 'band') ctx.fillRect(-40, -8, 80, 18);
    else if (c.p === 'vband') ctx.fillRect(-12, -45, 24, 95);
    else if (c.p === 'half') ctx.fillRect(0, -45, 40, 95);
    else if (c.p === 'chief') ctx.fillRect(-40, -45, 80, 24);
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke(sh);
    const fs = c.t.length > 2 ? 22 : 30;
    ctx.font = `900 ${fs}px Inter Display`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.strokeText(c.t, 0, 4); ctx.fillStyle = c.tc || '#fff'; ctx.fillText(c.t, 0, 4);
    ctx.restore();
  }
  function ring(x, y, r, p, num) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 14, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.strokeStyle = '#ffd400'; ctx.lineCap = 'round'; ctx.stroke();
    txt(String(num), x, y + 4, r * .9, '#fff', 900, 'center', 0);
  }
  const silCv = document.createElement('canvas'); silCv.width = W; silCv.height = H; const silCtx = silCv.getContext('2d');
  function silhouette(ch, st, t, glow) {
    silCtx.setTransform(1, 0, 0, 1, 0, 0); silCtx.clearRect(0, 0, W, H);
    silCtx.setTransform(ctx.getTransform());
    Puppet.draw(silCtx, ch, st, t);
    silCtx.setTransform(1, 0, 0, 1, 0, 0);
    silCtx.globalCompositeOperation = 'source-in'; silCtx.fillStyle = '#150d33'; silCtx.fillRect(0, 0, W, H); silCtx.globalCompositeOperation = 'source-over';
    const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.shadowColor = glow || '#c9b8ff'; ctx.shadowBlur = 26; ctx.drawImage(silCv, 0, 0); ctx.shadowBlur = 0;
    ctx.setTransform(m);
  }
  const STUDIO = { x: 540, y: 960, z: 1 };
  const quizDur = s => .7 + s.clubs.length * .7 + .5 + (s.countdown || 5) + .3;
  const playerCh = (pl, x, y, scale) => Object.assign({ skin: '#ffd2b0', trim: '#ffffff', pants: '#1f2236', shoes: '#16162a', hairColor: '#2a1a10', bw: 1, blinkPh: x * .01 }, pl, { x, y, scale });
  Object.assign(SHOTS, {
    qhook: {
      set: 'studio', cast: {}, cam: [[0, STUDIO], [1, STUDIO]], noCaption: true, bright: 1,
      dur: () => 3.2,
      draw(s, lt, d, t) {
        const q = k => eo(P(lt, .1 + k * .2, .32 + k * .2));
        ctx.save(); ctx.translate(540, 560); ctx.scale(lerp(2, 1, q(0)), lerp(2, 1, q(0))); ctx.globalAlpha = q(0); txt('GUESS THE', 0, 0, 120, '#fff', 900, 'center', 18); ctx.restore();
        ctx.save(); ctx.translate(540, 690); ctx.scale(lerp(2, 1, q(1)), lerp(2, 1, q(1))); ctx.globalAlpha = q(1); txt('PLAYER', 0, 0, 170, '#ffd400', 900, 'center', 20); ctx.restore();
        const k = eb(P(lt, .8, 1.2)); ctx.save(); ctx.translate(540, 830); ctx.scale(k, k); ctx.globalAlpha = clamp(k);
        ctx.beginPath(); ctx.roundRect(-250, -40, 500, 80, 40); ctx.fillStyle = '#ef3b5c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
        txt('HARD MODE · 3 PLAYERS', 0, 3, 40, '#fff'); ctx.restore();
        s.players.forEach((pl, i) => {
          const a = eb(P(lt, 1.1 + i * .25, 1.5 + i * .25));
          const ch = playerCh(pl, 230 + i * 310, 1560 + (1 - a) * 500, .85);
          silhouette(ch, Puppet.stateAt([[0, { e: 'neutral', p: i === 1 ? 'hips' : 'crossed' }]], lt, d), t);
          ctx.globalAlpha = clamp(a); txt('?', 230 + i * 310, 1560 - 300 + (1 - a) * 500, 110, '#ffd400', 900, 'center', 14); ctx.globalAlpha = 1;
        });
        txt('CAN YOU GET ALL 3?', 540, 950, 56, '#fff', 900, 'center', 12);
      }
    },
    qboard: {
      set: 'studio', cast: {}, cam: [[0, STUDIO], [1, STUDIO]], noCaption: true, bright: .95,
      dur: quizDur,
      draw(s, lt, d, t) {
        const n = s.clubs.length, rowH = 102, top = 470;
        const k0 = eb(P(lt, 0, .35));
        txt(`PLAYER ${s.num} / 3`, 540, 255, 46, '#ffd400', 900, 'center', 10);
        ctx.save(); ctx.translate(540, 335); ctx.scale(k0, k0); txt('WHO IS HE?', 0, 0, 92, '#fff', 900, 'center', 16); ctx.restore();
        const ph = eo(P(lt, .15, .5));
        ctx.save(); ctx.globalAlpha = ph;
        ctx.beginPath(); ctx.roundRect(70, top - 30, 940, n * rowH + 50, 30); ctx.fillStyle = 'rgba(20,14,48,.92)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(84, top - 16, 912, n * rowH + 22, 22); ctx.lineWidth = 4; ctx.strokeStyle = '#e0b84a'; ctx.stroke();
        ctx.restore();
        s.clubs.forEach((c, i) => {
          const st = .7 + i * .7, k = eo(P(lt, st, st + .35)), y = top + i * rowH + rowH / 2 - 8;
          if (k <= 0) return;
          ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 160, 0);
          if (i) { ctx.beginPath(); ctx.moveTo(160, y - rowH + 40); ctx.lineTo(160, y - 40); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(224,184,74,.6)'; ctx.stroke(); }
          crest(160, y, c, 1.15 * (1 + .25 * Math.sin(P(lt, st, st + .3) * Math.PI)));
          txt(c.club, 236, y + 2, 54, '#fff', 900, 'left');
          if (c.loan) { ctx.font = '900 54px Inter Display'; const w = ctx.measureText(c.club).width; ctx.beginPath(); ctx.roundRect(252 + w, y - 20, 96, 40, 20); ctx.fillStyle = '#7b5cff'; ctx.fill(); txt('LOAN', 300 + w, y + 2, 24, '#fff'); }
          txt(String(c.year), 975, y + 2, 40, 'rgba(255,255,255,.7)', 800, 'right');
          ctx.restore();
        });
        const cd = s.countdown || 5, ts = .7 + n * .7 + .5;
        const rk = eb(P(lt, ts - .4, ts));
        if (rk > 0) {
          const ry = top + n * rowH + 140;
          ctx.save(); ctx.translate(540, ry); ctx.scale(rk * (1 + .07 * Math.max(0, Math.sin((lt - ts) * Math.PI * 2))), rk);
          ring(0, 0, 82, P(lt, ts, ts + cd), lt < ts ? cd : Math.max(0, Math.ceil(cd - (lt - ts)))); ctx.restore();
          txt('COMMENT YOUR GUESS 👇', 540, ry + 125, 40, '#fff', 800, 'center', 10);
        }
      }
    },
    qreveal: {
      set: 'studio', cast: {}, cam: [[0, STUDIO], [1, STUDIO]], noCaption: true, bright: 1.1, conf: .05, flash: true,
      dur: () => 4.2,
      draw(s, lt, d, t) {
        const pl = s.player;
        const up = eb(P(lt, .05, .5));
        const ch = playerCh(pl.look, 540, 1640 + (1 - up) * 700, 1.25);
        const st = Puppet.stateAt([[0, { e: 'happy', p: 'idle' }], [.18, { e: 'wink', p: pl.pose || 'thumbsUpR', handR: 'thumb', m: { jump: .25 } }]], lt, d);
        Puppet.draw(ctx, ch, st, t);
        const k = eo(P(lt, .1, .35));
        txt("IT'S...", 540, 255, 46, '#ffd400', 900, 'center', 10);
        const lines = pl.name.split('|');
        lines.forEach((ln, i) => {
          const q = eo(P(lt, .15 + i * .18, .37 + i * .18));
          ctx.save(); ctx.translate(540, 360 + i * 120); ctx.scale(lerp(2.2, 1, q), lerp(2.2, 1, q)); ctx.globalAlpha = q;
          txt(ln, 0, 0, i ? 120 : 92, i ? '#ffd400' : '#fff', 900, 'center', 18); ctx.restore();
        });
        const f = eo(P(lt, .8, 1.2));
        ctx.save(); ctx.globalAlpha = f; ctx.translate(0, (1 - f) * 30);
        ctx.beginPath(); ctx.roundRect(110, 560 + (lines.length - 1) * 120 - 10, 860, 90, 24); ctx.fillStyle = 'rgba(20,14,48,.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
        txt(pl.fact, 540, 560 + (lines.length - 1) * 120 + 35, 36, '#fff', 800, 'center');
        ctx.restore();
      }
    },
    qcta: {
      set: 'studio', cast: {}, cam: [[0, STUDIO], [1, STUDIO]], noCaption: true, bright: 1.05, conf: 1,
      dur: () => 4.5,
      draw(s, lt, d, t) {
        const q = k => eo(P(lt, .1 + k * .2, .32 + k * .2));
        ctx.save(); ctx.translate(540, 360); ctx.globalAlpha = q(0); txt('HOW MANY', 0, 0, 110, '#fff', 900, 'center', 18); ctx.restore();
        ctx.save(); ctx.translate(540, 480); ctx.globalAlpha = q(1); txt('DID YOU GET?', 0, 0, 110, '#ffd400', 900, 'center', 18); ctx.restore();
        const b = eb(P(lt, .7, 1.1)); ctx.save(); ctx.translate(540, 630); ctx.scale(b * (1 + .04 * Math.sin(lt * 8)), b);
        ctx.beginPath(); ctx.roundRect(-300, -48, 600, 96, 48); ctx.fillStyle = '#fe2c55'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
        txt('＋ FOLLOW FOR EPISODE 2', 0, 3, 42, '#fff'); ctx.restore();
        s.players.forEach((pl, i) => {
          const ch = playerCh(pl, 230 + i * 310, 1600, .85);
          Puppet.draw(ctx, ch, Puppet.stateAt([[0, { e: i === 1 ? 'ecstatic' : 'happy', p: i === 1 ? 'cheer' : 'waveR', m: { wave: i === 1 ? 0 : 1, jump: i === 1 ? .4 : 0 } }]], lt, d), t);
        });
      }
    }
  });


  // ---------- Istanbul 2005 story ----------
  let CUR = null;                       // scene being drawn (for cue lookups)
  const cue = (name, def) => CUR && CUR.cues && CUR.cues[name] != null ? CUR.cues[name] : def * (CUR ? CUR.duration : 1);
  function scoreCard(top, steps, extra) {
    // steps: [[cueName|null, defFrac, ga, gb, label]]
    return (t, lt, d) => {
      cardBg('#7a0f22', '#2b0610');
      let ga = steps[0][2], gb = steps[0][3], label = steps[0][4], at = -9;
      for (const [cn, df, a, b, lb] of steps) { const tt = cn ? cue(cn, df) : df * d; if (lt >= tt) { ga = a; gb = b; label = lb; at = tt; } }
      txt(top, TVW / 2, 100, 34, '#ffd400', 800);
      const y = 240;
      ctx.beginPath(); ctx.roundRect(40, y - 120, TVW - 80, 250, 30); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
      ctx.beginPath(); ctx.arc(150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = '#d81e2c'; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(150, y - 20, 45, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#111'; for (let k = -2; k <= 2; k += 2) ctx.fillRect(150 + k * 14 - 7, y - 70, 14, 100); ctx.restore();
      ctx.beginPath(); ctx.arc(TVW - 150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = '#c8102e'; ctx.fill(); ctx.stroke();
      txt('AC MILAN', 150, y + 70, 36, '#fff'); txt('LIVERPOOL', TVW - 150, y + 70, 36, '#fff');
      const k = 1 + .5 * Math.max(0, 1 - (lt - at) / .5);
      ctx.save(); ctx.translate(TVW / 2, y + 10); ctx.scale(k, k); txt(`${ga} – ${gb}`, 0, 0, 120, '#ffd400', 900, 'center', 12); ctx.restore();
      if (label) { const kk = eb(P(lt, at, at + .35)); ctx.save(); ctx.translate(TVW / 2, 445); ctx.scale(kk, kk); txt(label, 0, 0, 50, '#fff', 900, 'center', 10); ctx.restore(); }
      if (extra) extra(t, lt, d);
    };
  }
  function textCard(lines, bg = ['#0b3d2e', '#04150f']) {
    return (t, lt, d) => {
      cardBg(bg[0], bg[1]);
      lines.forEach(([txtv, size, color, cn, df], i) => {
        const tt = cn ? cue(cn, df) : (df || 0) * d; const k = eb(P(lt, tt, tt + .35)); if (k <= 0) return;
        ctx.save(); ctx.translate(TVW / 2, 130 + i * 120); ctx.scale(k, k);
        if (txtv === 'DUDEK_DANCE') ctx.rotate(Math.sin(t * 9) * .12);
        txt(txtv === 'DUDEK_DANCE' ? "DUDEK'S DANCE" : txtv, 0, 0, size, color, 900, 'center', 8); ctx.restore();
      });
    };
  }
  function drawBus(t) {
    const x0 = 1150, x1 = 1950, top = 600, bot = GROUND - 40;
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x0, top, x1 - x0, bot - top, 40); ctx.fillStyle = '#ffcf4a'; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const wx = x0 + 50 + i * 370, wy = top + 60;
      ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, 330, 260, 24); ctx.clip();
      const g = ctx.createLinearGradient(0, wy, 0, wy + 260); g.addColorStop(0, '#1d1f4a'); g.addColorStop(1, '#5a3a6a'); ctx.fillStyle = g; ctx.fillRect(wx, wy, 330, 260);
      for (let k = 0; k < 14; k++) { const bx = wx + ((k * 97 - t * 260) % 700 + 700) % 700 - 180, bh = 60 + (k * 37) % 120; ctx.fillStyle = '#2a2448'; ctx.fillRect(bx, wy + 260 - bh, 60, bh); ctx.fillStyle = 'rgba(255,220,140,.8)'; ctx.fillRect(bx + 14, wy + 260 - bh + 16, 10, 12); }
      ctx.restore(); ctx.beginPath(); ctx.roundRect(wx, wy, 330, 260, 24); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x0 + 400, top); ctx.lineTo(x0 + 400, bot); ctx.lineWidth = 14; ctx.strokeStyle = '#b7bccf'; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x0 + 60, bot - 220, 260, 160, 30); ctx.fillStyle = '#3f62ad'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    txt((CUR && CUR.sh.busLabel) || 'BUS HOME', x0 + 400, top + 32, 34, OUT, 900);
  }
  function musicNotes(t, xs) {
    xs.forEach((x, i) => { for (let k = 0; k < 3; k++) { const ph = (t * .6 + k / 3 + i * .17) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI);
      txt(k % 2 ? '♪' : '♫', x + Math.sin(t * 2 + k) * 40 + (k - 1) * 50, 860 - ph * 260, 64, '#ffd400', 900, 'center', 8); } });
    ctx.globalAlpha = 1;
  }
  const IROOM = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } };
  const IG = { x: 0, y: 985, z: 1.25 }, IG2 = { x: 0, y: 995, z: 1.33 };
  const panTV = (a, b) => [[0, TV], [a, TV], [b, IG], [1, IG2]];
  Object.assign(SHOTS, {
    ihook: {
      set: 'room', cast: IROOM, noCaption: true, bright: .95,
      title: ['WHAT IF YOU LEFT', 'AT <span class="gold">HALF-TIME</span>?'], titleSize: [92, 110],
      cam: [[0, { x: 0, y: 1010, z: 1.15 }], [1, { x: 0, y: 1000, z: 1.25 }]], card: 'off',
      acts: { hero: [[0, { e: 'confident', m: { lookX: 0 } }]], mike: [[0, { e: 'smirk', p: 'crossed', m: { lookX: 1 } }], [.5, { e: 'neutral', p: 'idle', propR: 'coat', m: { lookX: 1 } }]], jay: [[0, { e: 'happy', m: { lookX: -1 } }]] }
    },
    iintro: {
      set: 'room', cast: IROOM, tag: '25 MAY 2005', bright: 1,
      card: textCard([['CHAMPIONS LEAGUE FINAL', 40, '#ffd400', null, .05], ['ISTANBUL', 96, '#fff', null, .15], ['AC MILAN vs LIVERPOOL', 54, '#fff', null, .45]], ['#0b2a7a', '#06134a']),
      cam: panTV(.62, .72),
      acts: { hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.72, { e: 'ecstatic', p: 'cheer', m: { lookX: 0, jump: .4 } }]], mike: [[0, { e: 'happy', m: { lookX: -1 } }], [.72, { e: 'happy', p: 'fistPumpR', handR: 'fist', m: { lookX: 1 } }]], jay: [[0, { e: 'happy', m: { lookX: -1 } }], [.74, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]] }
    },
    imaldini: {
      set: 'room', cast: IROOM, tag: '1st MINUTE', bright: .95,
      card: scoreCard('CHAMPIONS LEAGUE FINAL', [[null, 0, 0, 0, ''], ['goal', .5, 1, 0, 'MALDINI']]),
      cam: [[0, TV], [.66, TV], [.76, IG], [1, IG2]],
      acts: { hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.76, { e: 'shock', p: 'handsOnHead', m: { lookX: 0 } }]], mike: [[0, { e: 'happy', m: { lookX: -1 } }], [.76, { e: 'shock', m: { lookX: -1 } }]], jay: [[0, { e: 'happy', m: { lookX: -1 } }], [.78, { e: 'surprised', p: 'nervous', m: { lookX: -1 } }]] }
    },
    icrespo: {
      set: 'room', cast: IROOM, bright: .82,
      card: scoreCard('CHAMPIONS LEAGUE FINAL', [[null, 0, 1, 0, ''], ['g2', .25, 2, 0, 'CRESPO'], ['g3', .5, 3, 0, 'CRESPO AGAIN'], ['ht', .68, 3, 0, 'HALF-TIME']]),
      cam: [[0, TV], [.72, TV], [.8, IG], [1, IG2]],
      acts: { hero: [[0, { e: 'worried', m: { lookX: -1 } }], [.8, { e: 'despair', m: { lookX: -1 } }]], mike: [[0, { e: 'worried', m: { lookX: -1 } }], [.8, { e: 'despair', p: 'handsOnHead', m: { lookX: -1 } }]], jay: [[0, { e: 'worried', m: { lookX: -1 } }], [.82, { e: 'despair', p: 'crossed', m: { lookX: -1, tremble: .4 } }]] }
    },
    ileave: {
      set: 'room', cast: IROOM, bright: .8, card: scoreCard('HALF-TIME', [[null, 0, 3, 0, '']]),
      cam: [[0, IG], [1, { x: -120, y: 990, z: 1.2 }]],
      move: { mike: [[0, -270], ['leave', .45, -270], [1, -1250]] },
      acts: {
        mike: [[0, { e: 'focused', ex: { mouthCurve: -.4 }, p: 'idle', m: { lookX: 0, no: .6 } }], [.4, { e: 'focused', ex: { mouthCurve: -.4 }, p: 'idle', propR: 'coat', m: { lookX: -1, no: 0 } }], [.5, { m: { walk: 1, lookX: -1 } }]],
        hero: [[0, { e: 'despair', m: { lookX: -1 } }], [.45, { e: 'surprised', m: { lookX: -1 } }]], jay: [[0, { e: 'despair', m: { lookX: -1 } }], [.5, { e: 'worried', m: { lookX: -1 } }]]
      }
    },
    isinging: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, bright: .9, card: 'off',
      cam: [[0, { x: -120, y: 990, z: 1.2 }], [.4, { x: 20, y: 1010, z: 1.45 }], [1, { x: 20, y: 1000, z: 1.3 }]],
      notesFrom: 'sing',
      acts: { hero: [[0, { e: 'confident', m: { lookX: 0 } }], ['sing', .5, { e: 'happy', p: 'cheer', m: { sing: 1 } }]], jay: [[0, { e: 'surprised', m: { lookX: -1 } }], ['sing', .55, { e: 'happy', p: 'cheer', m: { sing: 1 } }]] }
    },
    igerrard: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, tag: "54'", bright: .95,
      card: scoreCard('SECOND HALF', [[null, 0, 3, 0, ''], ['goal', .55, 3, 1, 'GERRARD!']]),
      cam: [[0, TV], [.7, TV], [.8, { x: 20, y: 985, z: 1.3 }], [1, { x: 20, y: 995, z: 1.38 }]],
      acts: { hero: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1 } }], [.8, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { lookX: 0, jump: .4 } }]], jay: [[0, { e: 'tense', m: { lookX: -1 } }], [.8, { e: 'happy', p: 'cheer', m: { lookX: -1 } }]] }
    },
    ismicer: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, tag: "56'", bright: 1,
      card: scoreCard('SECOND HALF', [[null, 0, 3, 1, ''], ['goal', .6, 3, 2, 'ŠMICER!']]),
      cam: [[0, TV], [.72, TV], [.82, { x: 20, y: 985, z: 1.3 }], [1, { x: 20, y: 995, z: 1.38 }]],
      acts: { hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.82, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'surprised', m: { lookX: -1 } }], [.82, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]] }
    },
    ialonso: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, tag: "60'", bright: 1.05,
      card: scoreCard('SECOND HALF', [[null, 0, 3, 2, ''], ['pen', .1, 3, 2, 'PENALTY!'], ['saved', .37, 3, 2, 'SAVED...'], ['goal', .55, 3, 3, 'ALONSO! 3–3']]),
      cam: [[0, TV], [.62, TV], [.72, { x: 20, y: 985, z: 1.25 }], [1, { x: 20, y: 990, z: 1.15 }]],
      acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .5 } }], [.72, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1, tremble: .5 } }], [.72, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] }
    },
    idudek: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, tag: 'EXTRA TIME', bright: .78,
      card: textCard([['SHEVCHENKO...', 70, '#fff', 'shot', .2], ['DOUBLE SAVE!', 96, '#ffd400', 'save', .7], ['JERZY DUDEK', 54, '#fff', 'save', .72]], ['#2a0d5c', '#0d0524']),
      cam: [[0, TV], [.78, TV], [.86, { x: 20, y: 990, z: 1.35 }], [1, { x: 20, y: 990, z: 1.4 }]],
      acts: { hero: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1, tremble: .6 } }], [.86, { e: 'shock', p: 'handsOnHead', m: { lookX: 0 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { lookX: -1, tremble: .6 } }], [.86, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]] }
    },
    ipens: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, tag: 'PENALTIES', bright: .7,
      card: textCard([['DUDEK_DANCE', 84, '#ffd400', 'dance', .2], ['SHEVCHENKO', 70, '#fff', 'step', .7], ['STEPS UP...', 54, '#fff', 'step', .72]], ['#2a0d5c', '#0d0524']),
      cam: [[0, TV], [.55, TV], [.65, { x: 20, y: 1000, z: 1.45 }], [1, { x: 20, y: 1005, z: 1.6 }]],
      acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .8 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { lookX: -1, tremble: .8 } }]] }
    },
    isaved: {
      set: 'room', cast: { hero: { x: -120 }, jay: { x: 170 } }, bright: 1.12, conf: 1, flash: true, shake: 1, card: 'off',
      cam: [[0, { x: 20, y: 985, z: 1.3 }], [1, { x: 20, y: 985, z: 1.15 }]],
      acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] }
    },
    imate: {
      set: 'room', cast: { mike: { x: 1550 } }, bright: 1, bus: true, card: 'off',
      title: ['FOLLOW FOR MORE', '<span class="gold">WHAT IFs</span>'], titleSize: [84, 110], titleAt: 'follow',
      cam: [[0, { x: 1550, y: 990, z: 1.3 }], [1, { x: 1550, y: 1000, z: 1.4 }]],
      acts: { mike: [[0, { e: 'neutral', p: 'phone', propR: 'radio', m: { lookX: -.5 } }], ['radio', .45, { e: 'shock', p: 'phone', propR: 'radio', m: { lookX: 0 } }], ['follow', .75, { e: 'despair', p: 'handsOnHead', propR: null, m: { lookX: 0 } }]] }
    }
  });


  // ---------- Istanbul v2: stadium, pitch action, bus ----------
  Object.assign(CH, {
    maldini:   { skin: '#f0c19a', shirt: '#d81e2c', stripes: '#111111', trim: '#fff', number: '3', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#3a2414', bw: 1, blinkPh: .4 },
    crespo:    { skin: '#f0c19a', shirt: '#d81e2c', stripes: '#111111', trim: '#fff', pants: '#ffffff', shoes: '#111', hair: 'spiky', hairColor: '#2a1a10', stubble: true, bw: 1, blinkPh: .9 },
    shevchenko:{ skin: '#ffd9b8', shirt: '#d81e2c', stripes: '#111111', trim: '#fff', number: '7', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1, blinkPh: 1.7 },
    dida:      { skin: '#6b4430', shirt: '#3a3f52', trim: '#ffd400', number: '1', pants: '#3a3f52', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.05, blinkPh: 2.2 },
    gerrard:   { skin: '#ffd2b0', shirt: '#c8102e', trim: '#fff', number: '8', pants: '#c8102e', shoes: '#111', hair: 'short', hairColor: '#6a4a2a', bw: 1, blinkPh: .2 },
    smicer:    { skin: '#ffd9b8', shirt: '#c8102e', trim: '#fff', pants: '#c8102e', shoes: '#111', hair: 'slick', hairColor: '#4a3020', bw: 1, blinkPh: 1.1 },
    alonso:    { skin: '#f0c19a', shirt: '#c8102e', trim: '#fff', number: '14', pants: '#c8102e', shoes: '#111', hair: 'short', hairColor: '#2a1a10', beard: true, bw: 1, blinkPh: 2.6 },
    dudek:     { skin: '#ffd9b8', shirt: '#2fbf71', trim: '#111', number: '1', pants: '#1f2236', shoes: '#111', hair: 'short', hairColor: '#7a5a3a', bw: 1.05, blinkPh: 1.5 }
  });
  Object.assign(Puppet.POSES, {});
  const KP = { lA: 62, lE: -25, rA: 62, rE: -25, lL: 16, lK: -18, rL: 16, rK: -18 };          // keeper ready
  const DIVE_L = { lA: 170, lE: 5, rA: 150, rE: 10, lL: 20, rL: 30, lean: -78 };
  const DIVE_R = { lA: 150, lE: 10, rA: 170, rE: 5, lL: 30, rL: 20, lean: 78 };
  const KICK = { lL: 70, lK: -15, rL: 6, lA: 40, rA: 50, rE: -20 };
  const GOAL = { x0: -640, x1: -60, top: 980 };
  function drawGoalBack() {
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.45)';
    for (let x = GOAL.x0 + 20; x < GOAL.x1; x += 34) { ctx.beginPath(); ctx.moveTo(x, GOAL.top + 10); ctx.lineTo(x + 20, GROUND - 30); ctx.stroke(); }
    for (let y = GOAL.top + 30; y < GROUND - 20; y += 34) { ctx.beginPath(); ctx.moveTo(GOAL.x0 + 10, y); ctx.lineTo(GOAL.x1 - 10, y + 6); ctx.stroke(); }
  }
  function drawGoalFront() {
    ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.moveTo(GOAL.x0, GROUND); ctx.lineTo(GOAL.x0, GOAL.top); ctx.lineTo(GOAL.x1, GOAL.top); ctx.lineTo(GOAL.x1, GROUND); ctx.stroke();
    ctx.lineWidth = 12; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  function drawBall(x, y, t, spin = 1, sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.save(); ctx.translate(0, GROUND - y + 4); ctx.scale(1, .25); ctx.beginPath(); ctx.arc(0, 0, 26 * Math.max(.3, 1 - (GROUND - y) / 900), 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); ctx.restore();
    ctx.rotate(t * 8 * spin);
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); } ctx.closePath(); ctx.fillStyle = OUT; ctx.fill();
    ctx.restore();
  }
  // ball path: keys [[time, x, y, arc]]; arc lifts the segment ending at that key
  function ballPos(keys, lt) {
    if (lt <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], moving: false };
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, xa, ya] = keys[i], [tb, xb, yb, arc] = keys[i + 1];
      if (lt <= tb) { const u = (lt - ta) / (tb - ta || 1); return { x: lerp(xa, xb, u), y: lerp(ya, yb, u) - Math.sin(u * Math.PI) * (arc || 0), moving: true }; }
    }
    const k = keys[keys.length - 1]; return { x: k[1], y: k[2], moving: false };
  }
  function scoreboard(txtScore, label) {
    const x = -330, y = 680;
    ctx.beginPath(); ctx.roundRect(x - 220, y - 52, 440, 104, 18); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - 206, y - 38, 412, 76, 12); ctx.lineWidth = 4; ctx.strokeStyle = '#e0b84a'; ctx.stroke();
    txt(txtScore, x, y + 2, 46, '#fff', 900);
    if (label) txt(label, x, y + 82, 32, '#ffd400', 900, 'center', 8);
  }
  function drawRailing() {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(-1600, 1210, 3400, 40, 14); ctx.fillStyle = '#c9ced8'; ctx.fill(); ctx.stroke();
    const rl = (spec && spec.railing) || { color: '#c8102e', text: "YOU'LL NEVER WALK ALONE" };
    ctx.beginPath(); ctx.roundRect(-1600, 1250, 3400, 260, 0); ctx.fillStyle = rl.color; ctx.fill(); ctx.stroke();
    ctx.font = '900 56px Inter Display'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rl.textColor || '#fff';
    for (let x = -1650; x < 1800; x += 1100) ctx.fillText(rl.text, x, 1330);
  }
  const PITCH = { x: -60, y: 820, z: 1.0 }, STANDS = { x: 0, y: 985, z: 1.22 }, STANDS2 = { x: 0, y: 995, z: 1.32 };
  const FANS = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } }, FANS2 = { hero: { x: -120 }, jay: { x: 170 } };
  const cueT = (n, df) => cue(n, df);
  // cuts: [{ at: [cueName|null, defFrac] | frac, set, cam, cast, acts, move, ball, score, label, extra }]
  const pitchCut = o => Object.assign({ set: 'pitch', cam: [[0, PITCH], [1, Object.assign({}, PITCH, { z: PITCH.z + .04 })]] }, o);
  const standsCut = o => Object.assign({ set: 'stands', cam: [[0, STANDS], [1, STANDS2]] }, o);
  Object.assign(SHOTS, {
    ihook: { set: 'stands', noCaption: true, bright: 1, title: ['WHAT IF YOU LEFT', 'AT <span class="gold">HALF-TIME</span>?'], titleSize: [92, 110],
      cuts: [standsCut({ at: 0, cam: [[0, { x: 0, y: 1000, z: 1.1 }], [1, { x: 0, y: 995, z: 1.2 }]], cast: FANS,
        acts: { hero: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: .6 } }]], mike: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }]], jay: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .5 } }]] } })] },
    iintro: { set: 'pitch', tag: '25 MAY 2005', bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { gerrard: { x: 260, scale: .8 }, maldini: { x: -330, scale: .8 } }, score: 'MIL 0 – 0 LIV', label: 'ISTANBUL',
          acts: { gerrard: [[0, { e: 'focused', p: 'hips', m: { lookX: -1 } }]], maldini: [[0, { e: 'confident', p: 'crossed', m: { lookX: 1 } }]] }, ball: [[0, -30, 1385]] }),
        standsCut({ at: .58, cast: FANS, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .4 } }]], mike: [[0, { e: 'happy', p: 'fistPumpR', handR: 'fist' }]], jay: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { dance: .6 } }]] } })] },
    imaldini: { set: 'pitch', tag: '1st MINUTE', bright: .95,
      cuts: [
        pitchCut({ at: 0, cast: { maldini: { x: 300, scale: .8 }, dudek: { x: -340, scale: .78 } },
          score: lt => lt < cue('goal', .5) ? 'MIL 0 – 0 LIV' : 'MIL 1 – 0 LIV', label: lt => lt >= cue('goal', .5) ? 'MALDINI' : '',
          ball: () => { const g = cue('goal', .5); return [[0, 900, 700], [g - .9, 230, 1380, 260], [g, -380, 1120, 120], [g + .5, -420, 1385, 40]]; },
          acts: () => { const g = cue('goal', .5); return {
            maldini: [[0, { e: 'focused', p: 'idle', m: { lookX: 1 } }], [(g - 1.1) / CUR.duration, { m: { lookX: -1 } }], [(g - .95) / CUR.duration, { p: 'idle', po: KICK }], [(g + .2) / CUR.duration, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .6 } }]],
            dudek: [[0, { e: 'focused', p: 'idle', po: KP, m: { lookX: 1 } }], [(g - .5) / CUR.duration, { e: 'shock', p: 'idle', po: DIVE_L, m: { dy: -60 } }], [(g + .6) / CUR.duration, { e: 'despair', p: 'idle', po: { lean: -88, lA: 160, rA: 160 }, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .78, cast: FANS, acts: { hero: [[0, { e: 'shock', p: 'handsOnHead' }]], mike: [[0, { e: 'shock', m: { lookX: 1 } }]], jay: [[0, { e: 'surprised', p: 'nervous' }]] } })] },
    icrespo: { set: 'pitch', bright: .9,
      cuts: [
        pitchCut({ at: 0, cast: { crespo: { x: 280, scale: .8 }, dudek: { x: -340, scale: .78 } },
          score: lt => lt < cue('g2', .25) ? 'MIL 1 – 0 LIV' : lt < cue('g3', .5) ? 'MIL 2 – 0 LIV' : 'MIL 3 – 0 LIV',
          label: lt => lt >= cue('ht', .68) ? 'HALF-TIME' : lt >= cue('g2', .25) ? 'CRESPO' : '',
          ball: () => { const a = cue('g2', .25), b = cue('g3', .5); return [[0, 210, 1385], [a - .1, 210, 1385], [a + .25, -470, 1080, 60], [a + .7, -500, 1385, 30], [b - .6, 200, 1385], [b - .1, 200, 1385], [b + .25, -200, 1150, 80], [b + .7, -230, 1385, 30]]; },
          acts: () => { const a = cue('g2', .25), b = cue('g3', .5), D = CUR.duration; return {
            crespo: [[0, { e: 'focused', m: { lookX: -1 } }], [(a - .15) / D, { po: KICK }], [(a + .3) / D, { e: 'happy', p: 'fistPumpR', po: {}, handR: 'fist' }], [(b - .2) / D, { e: 'focused', p: 'idle', po: KICK }], [(b + .3) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .5 } }]],
            dudek: [[0, { e: 'tense', po: KP, m: { lookX: 1 } }], [(a + .05) / D, { e: 'shock', po: DIVE_L, m: { dy: -50 } }], [(a + .7) / D, { e: 'despair', po: KP, m: { dy: 0 } }], [(b + .05) / D, { e: 'shock', po: DIVE_R, m: { dy: -40 } }], [(b + .7) / D, { e: 'despair', p: 'handsOnHead', po: {}, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .74, cast: FANS, bright: .8, acts: { hero: [[0, { e: 'despair' }]], mike: [[0, { e: 'despair', p: 'handsOnHead' }]], jay: [[0, { e: 'despair', p: 'crossed', m: { tremble: .4 } }]] } })] },
    ileave: { set: 'stands', bright: .78,
      cuts: [standsCut({ at: 0, cam: [[0, STANDS], [1, { x: -140, y: 990, z: 1.18 }]], cast: FANS,
        move: { mike: [[0, -270], ['leave', .45, -270], [1, -1300]] },
        acts: { mike: [[0, { e: 'focused', ex: { mouthCurve: -.4 }, m: { no: .6 } }], ['leave', .42, { propR: 'coat', m: { no: 0, lookX: -1 } }], ['leave', .5, { m: { walk: 1, lookX: -1 } }]],
                hero: [[0, { e: 'despair', m: { lookX: -1 } }], ['leave', .45, { e: 'surprised', m: { lookX: -1 } }]], jay: [[0, { e: 'despair', m: { lookX: -1 } }], ['leave', .5, { e: 'worried', m: { lookX: -1 } }]] } })] },
    isinging: { set: 'stands', bright: .9, notesFrom: 'sing',
      cuts: [standsCut({ at: 0, cam: [[0, { x: -140, y: 990, z: 1.18 }], [.4, { x: 20, y: 1005, z: 1.45 }], [1, { x: 20, y: 1000, z: 1.32 }]], cast: FANS2,
        acts: { hero: [[0, { e: 'confident', m: { lookX: 0 } }], ['sing', .5, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }]], jay: [[0, { e: 'surprised', m: { lookX: -1 } }], ['sing', .55, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }]] } })] },
    igerrard: { set: 'pitch', tag: "54'", bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { gerrard: { x: -180, scale: .8 }, dida: { x: -380, scale: .78 } },
          score: lt => lt < cue('goal', .55) ? 'MIL 3 – 0 LIV' : 'MIL 3 – 1 LIV', label: lt => lt >= cue('goal', .55) ? 'GERRARD!' : '',
          ball: () => { const g = cue('goal', .55); return [[0, 900, 1385], [g - 1.2, 700, 1385], [g - .25, -180, 980, 380], [g + .05, -520, 1100, 20], [g + .5, -540, 1385, 20]]; },
          acts: () => { const g = cue('goal', .55), D = CUR.duration; return {
            gerrard: [[0, { e: 'focused', m: { lookX: 1 } }], [(g - .55) / D, { e: 'focused', p: 'cheer', m: { jump: 1, lookX: 1 } }], [(g + .1) / D, { e: 'ecstatic', p: 'cheer', m: { jump: .3, lookX: 0 } }]],
            dida: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(g - .15) / D, { e: 'shock', po: DIVE_L, m: { dy: -50 } }], [(g + .6) / D, { e: 'despair', po: KP, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .74, cast: FANS2, acts: { hero: [[0, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { jump: .5 } }]], jay: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }]] } })] },
    ismicer: { set: 'pitch', tag: "56'", bright: 1.02,
      cuts: [
        pitchCut({ at: 0, cast: { smicer: { x: 360, scale: .8 }, dida: { x: -380, scale: .78 } },
          score: lt => lt < cue('goal', .6) ? 'MIL 3 – 1 LIV' : 'MIL 3 – 2 LIV', label: lt => lt >= cue('goal', .6) ? 'ŠMICER!' : '',
          ball: () => { const g = cue('goal', .6); return [[0, 340, 1385], [g - .8, 340, 1385], [g, -580, 1250, 90], [g + .4, -600, 1385, 20]]; },
          acts: () => { const g = cue('goal', .6), D = CUR.duration; return {
            smicer: [[0, { e: 'focused', m: { lookX: -1 } }], [(g - .85) / D, { po: KICK }], [(g + .1) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .6 } }]],
            dida: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(g - .35) / D, { e: 'shock', po: DIVE_L, m: { dy: -30 } }], [(g + .6) / D, { e: 'despair', po: KP, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .76, cast: FANS2, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8 } }]] } })] },
    ialonso: { set: 'pitch', tag: "60'", bright: 1.05,
      cuts: [
        pitchCut({ at: 0, cast: { alonso: { x: 260, scale: .8 }, dida: { x: -350, scale: .78 } },
          move: { alonso: [[0, 260], ['saved', .37, 260], ['goal', .55, -60]] },
          score: lt => lt < cue('goal', .55) ? 'MIL 3 – 2 LIV' : 'MIL 3 – 3 LIV',
          label: lt => lt >= cue('goal', .55) ? 'ALONSO! 3–3' : lt >= cue('saved', .37) ? 'SAVED...' : lt >= cue('pen', .1) ? 'PENALTY!' : '',
          ball: () => { const s1 = cue('saved', .37), g = cue('goal', .55); return [[0, 120, 1385], [s1 - .35, 120, 1385], [s1, -470, 1180, 40], [s1 + .6, -130, 1385, 120], [g - .2, -130, 1385], [g + .15, -330, 1080, 60], [g + .6, -360, 1385, 20]]; },
          acts: () => { const s1 = cue('saved', .37), g = cue('goal', .55), D = CUR.duration; return {
            alonso: [[0, { e: 'focused', m: { lookX: -1 } }], [(s1 - .45) / D, { po: KICK }], [(s1 + .1) / D, { e: 'shock', p: 'idle', po: {}, m: { walk: 1 } }], [(g - .3) / D, { e: 'focused', po: KICK, m: { walk: 0 } }], [(g + .2) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: 1 } }]],
            dida: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(s1 - .25) / D, { e: 'focused', po: DIVE_L, m: { dy: -40 } }], [(s1 + .5) / D, { e: 'shock', po: { lean: -85, lA: 160, rA: 160 }, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .76, cast: FANS2, bright: 1.08, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] } })] },
    idudek: { set: 'pitch', tag: 'EXTRA TIME', bright: .85,
      cuts: [
        pitchCut({ at: 0, cast: { shevchenko: { x: 60, scale: .8 }, dudek: { x: -340, scale: .78 } }, score: 'MIL 3 – 3 LIV', label: lt => lt >= cue('save', .7) ? 'DOUBLE SAVE!' : '',
          ball: () => { const s1 = cue('save', .7); return [[0, 500, 900], [s1 - 1.0, -20, 1385, 200], [s1 - .7, -330, 1150, 30], [s1 - .35, -120, 1300, 60], [s1, -330, 1060, 30], [s1 + .6, -420, 600, 120]]; },
          acts: () => { const s1 = cue('save', .7), D = CUR.duration; return {
            shevchenko: [[0, { e: 'focused', m: { lookX: 1 } }], [(s1 - 1.0) / D, { po: KICK, m: { lookX: -1 } }], [(s1 - .45) / D, { e: 'focused', p: 'idle', po: KICK }], [(s1 + .2) / D, { e: 'shock', p: 'handsOnHead', po: {} }]],
            dudek: [[0, { e: 'tense', po: KP, m: { lookX: 1 } }], [(s1 - .8) / D, { e: 'focused', po: DIVE_R, m: { dy: -20 } }], [(s1 - .25) / D, { e: 'shock', po: { lA: 160, rA: 160, lean: 20 }, m: { dy: -60 } }], [(s1 + .6) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { dy: 0 } }]] }; } }),
        standsCut({ at: .84, cast: FANS2, acts: { hero: [[0, { e: 'shock', p: 'handsOnHead' }]], jay: [[0, { e: 'shock', p: 'handsOnHead' }]] } })] },
    ipens: { set: 'pitch', tag: 'PENALTIES', bright: .8,
      cuts: [
        pitchCut({ at: 0, cast: { dudek: { x: -340, scale: .78 }, shevchenko: { x: 360, scale: .8 } }, score: 'MIL 2 – 3 LIV', label: 'PENALTIES',
          move: { shevchenko: [[0, 360], ['step', .7, 360], [1, 220]] },
          ball: [[0, 100, 1385]],
          acts: { dudek: [[0, { e: 'wink', po: KP, m: { dance: 1, lookX: 1 } }], ['step', .72, { e: 'focused', po: KP, m: { dance: .4, lookX: 1 } }]], shevchenko: [[0, { e: 'neutral', m: { lookX: -1 } }], ['step', .7, { e: 'focused', m: { walk: .7, lookX: -1 } }]] } }),
        standsCut({ at: ['step', .7, .25], cam: [[0, { x: 20, y: 1000, z: 1.45 }], [1, { x: 20, y: 1005, z: 1.6 }]], cast: FANS2, bright: .7,
          acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { tremble: .8 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { tremble: .8 } }]] } })] },
    isaved: { set: 'pitch', bright: 1.12, flash: false,
      cuts: [
        pitchCut({ at: 0, cast: { dudek: { x: -340, scale: .78 }, shevchenko: { x: 220, scale: .8 } }, score: 'MIL 2 – 3 LIV', label: 'SAVED!',
          ball: [[0, 100, 1385], [.25, 100, 1385], [.6, -470, 1250, 40], [1.1, -250, 1385, 120]],
          acts: { shevchenko: [[0, { e: 'focused', po: KICK, m: { lookX: -1 } }], [.12, { e: 'despair', p: 'handsOnHead', po: {} }]], dudek: [[0, { e: 'focused', po: DIVE_L, m: { dy: -40 } }], [.3, { e: 'ecstatic', p: 'cheer', po: {}, m: { dy: 0, jump: 1 } }]] } }),
        standsCut({ at: .26, cast: FANS2, conf: 1, shake: 1, flash: true, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] } })] }
  });


  // ---------- Barça 2014/15 story ----------
  const BARCA = { shirt: '#a50044', stripes: '#004d98', trim: '#ffd400', pants: '#004d98', shoes: '#111' };
  Object.assign(CH, {
    messi:   Object.assign({}, BARCA, { skin: '#f0c19a', number: '10', hair: 'short', hairColor: '#4a2f1c', stubble: true, bw: .95, blinkPh: .3 }),
    suarez:  Object.assign({}, BARCA, { skin: '#e8b08a', number: '9', hair: 'slick', hairColor: '#1d1410', stubble: true, bw: 1, blinkPh: 1.4 }),
    neymar:  Object.assign({}, BARCA, { skin: '#c98d63', number: '11', hair: 'spiky', hairColor: '#c9a46a', bw: .92, blinkPh: 2.3 }),
    rakitic: Object.assign({}, BARCA, { skin: '#ffd9b8', number: '4', hair: 'slick', hairColor: '#c9a46a', bw: 1, blinkPh: .8 }),
    terstegen: { skin: '#ffd9b8', shirt: '#ffcc00', trim: '#111', number: '1', pants: '#111', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1.05, blinkPh: 1.9 },
    boateng: { skin: '#6b4430', shirt: '#dc052d', trim: '#fff', number: '17', pants: '#dc052d', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.1, blinkPh: .5 },
    neuer:   { skin: '#ffd9b8', shirt: '#2fbf71', trim: '#111', number: '1', pants: '#1f2236', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1.1, blinkPh: 2.7 },
    athletic1: { skin: '#f0c19a', shirt: '#ee2523', stripes: '#ffffff', trim: '#111', pants: '#111', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1, blinkPh: .1 },
    athletic2: { skin: '#e8b08a', shirt: '#ee2523', stripes: '#ffffff', trim: '#111', pants: '#111', shoes: '#111', hair: 'spiky', hairColor: '#1d1410', bw: 1, blinkPh: 1.1 },
    athletic3: { skin: '#ffd9b8', shirt: '#ee2523', stripes: '#ffffff', trim: '#111', pants: '#111', shoes: '#111', hair: 'buzz', hairColor: '#3a2414', bw: 1.05, blinkPh: 2.1 },
    morata:  { skin: '#f0c19a', shirt: '#ffffff', stripes: '#111111', trim: '#e0b84a', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1, blinkPh: .6 },
    buffon:  { skin: '#f0c19a', shirt: '#5b6070', trim: '#ffd400', number: '1', pants: '#5b6070', shoes: '#111', hair: 'short', hairColor: '#2a1a10', stubble: true, bw: 1.1, blinkPh: 1.6 },
    sociedad: { skin: '#f0c19a', shirt: '#0067b1', stripes: '#ffffff', trim: '#fff', pants: '#ffffff', shoes: '#111', hair: 'spiky', hairColor: '#2a1a10', bw: 1, blinkPh: 1.2 }
  });
  function drawDugout() {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(60, 1020, 720, 400, [60, 60, 0, 0]); ctx.fillStyle = 'rgba(200,225,255,.28)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(60, 1240, 720, 180, 0); ctx.fillStyle = '#20284e'; ctx.fill(); ctx.stroke();
    txt('BENCH', 420, 1330, 54, '#ffffff', 900);
  }
  function trophy(x, y, sc, t, label) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 8); ctx.scale(sc, sc);
    ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.fillStyle = '#ffcc33';
    ctx.beginPath(); ctx.moveTo(-60, -120); ctx.lineTo(60, -120); ctx.quadraticCurveTo(60, -20, 14, 0); ctx.lineTo(14, 40); ctx.lineTo(-14, 40); ctx.lineTo(-14, 0); ctx.quadraticCurveTo(-60, -20, -60, -120); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-70, -80, 26, Math.PI * .5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(70, -80, 26, -Math.PI * .5, Math.PI * .5); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-46, 40, 92, 30, 6); ctx.fillStyle = '#7a4a1a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-24, -90, 10, 24, .3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    txt(label, 0, 110, 34, '#fff', 900, 'center', 8);
    ctx.restore();
  }
  const MSN = { messi: { x: -60, scale: .8 }, suarez: { x: -300, scale: .8 }, neymar: { x: 180, scale: .8 } };
  const BFANS = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } }, BFANS2 = { hero: { x: -120 }, jay: { x: 170 } };
  const BROOM = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } };
  const MIKE_GREEN = { shirt: '#2fae5a', stripes: null, trim: '#d9ffe8', number: null };
  const BROOM_AFTER = { mike: Object.assign({ x: -270 }, MIKE_GREEN), hero: { x: 0 }, jay: { x: 270 } };
  const kickAt = (who, ft, D) => [[0, { e: 'focused', m: { lookX: -1 } }], [(ft - .15) / D, { po: KICK }], [(ft + .3) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .6 } }]];
  const keeperDive = (ft, D, dir = DIVE_L) => [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(ft + .05) / D, { e: 'shock', po: dir, m: { dy: -40 } }], [(ft + .7) / D, { e: 'despair', po: KP, m: { dy: 0 } }]];
  const shotBall = (ft, fromX, toX, toY) => [[0, fromX, 1385], [ft - .05, fromX, 1385], [ft + .35, toX, toY, 70], [ft + .8, toX - 20, 1385, 20]];
  Object.assign(SHOTS, {
    bhook: { set: 'stands', noCaption: true, title: ['WHAT IF YOU GAVE UP', 'ON <span class="gold">BARÇA</span>?'], titleSize: [84, 130],
      cuts: [standsCut({ at: 0, cam: [[0, { x: 0, y: 1000, z: 1.1 }], [1, { x: 0, y: 995, z: 1.2 }]], cast: BFANS,
        acts: { hero: [[0, { e: 'confident', p: 'crossed' }]], mike: [[0, { e: 'despair', p: 'handsOnHead' }]], jay: [[0, { e: 'worried', p: 'nervous' }]] } })] },
    bsociedad: { set: 'pitch', tag: '4 JANUARY 2015', bright: .9,
      cuts: [
        pitchCut({ at: 0, cast: { sociedad: { x: 330, scale: .8 }, terstegen: { x: -340, scale: .78 } }, score: lt => lt < cue('goal', .2) ? 'RSO 0 – 0 FCB' : 'RSO 1 – 0 FCB',
          ball: () => shotBall(cue('goal', .2) - .35, 210, -430, 1150), acts: () => ({ sociedad: kickAt('sociedad', cue('goal', .2) - .35, CUR.duration), terstegen: keeperDive(cue('goal', .2) - .35, CUR.duration) }) }),
        pitchCut({ at: ['bench', .5], cam: [[0, { x: 420, y: 960, z: 1.15 }], [1, { x: 420, y: 960, z: 1.22 }]], cast: { messi: { x: 280, scale: .85 }, neymar: { x: 560, scale: .85 } }, score: 'RSO 1 – 0 FCB', label: 'MESSI & NEYMAR ON THE BENCH',
          acts: { messi: [[0, { e: 'focused', ex: { mouthCurve: -.4 }, p: 'crossed', m: { lookX: -1 } }]], neymar: [[0, { e: 'worried', p: 'crossed', m: { lookX: -1 } }]] }, front: 'dugout' })] },
    bcrisis: { set: 'room', cast: BROOM, bright: .85, tag: '5 JANUARY 2015',
      card: textCard([['BREAKING NEWS', 40, '#ff5a4f', null, .02], ['MESSI MISSES TRAINING', 54, '#fff', null, .15], ['WANTS TO LEAVE?', 64, '#ffd400', null, .4], ['SPORTING DIRECTOR SACKED', 44, '#fff', null, .62]], ['#2a0d5c', '#0d0524']),
      cam: [[0, TV], [.78, TV], [.88, { x: 0, y: 985, z: 1.25 }], [1, { x: 0, y: 995, z: 1.32 }]],
      acts: { hero: [[0, { e: 'surprised', m: { lookX: -1 } }], [.88, { e: 'focused', p: 'crossed', m: { lookX: -1 } }]], mike: [[0, { e: 'worried', m: { lookX: -1 } }], [.88, { e: 'despair', p: 'handsOnHead', m: { lookX: -1 } }]], jay: [[0, { e: 'worried', m: { lookX: -1 } }], [.88, { e: 'shock', m: { lookX: -1 } }]] } },
    bsell: { set: 'room', cast: BROOM, bright: .9, card: 'off', looks: { mike: [['sell', .45, MIKE_GREEN]] },
      cam: [[0, { x: -150, y: 990, z: 1.35 }], [1, { x: -150, y: 995, z: 1.45 }]],
      acts: { mike: [[0, { e: 'angry', ex: { anger: 0, teeth: 0, mouthOpen: .05 }, m: { lookX: 0 } }], ['sell', .45, { e: 'angry', p: 'holdCashUp', propR: 'shirt10', m: { lookX: 0 } }]], hero: [[0, { e: 'neutral', m: { lookX: -1 } }], ['sell', .5, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]], jay: [[0, { e: 'neutral', m: { lookX: -1 } }]] } },
    bkeep: { set: 'room', cast: BROOM_AFTER, bright: .95, card: textCard([['THE SECRET WEAPON', 46, '#ffd400', 'weapon', .5], ['M · S · N', 120, '#fff', 'three', .78]], ['#2a0d5c', '#0d0524']),
      cam: [[0, { x: 0, y: 1040, z: 1.6 }], [.4, { x: 0, y: 1040, z: 1.6 }], [.5, TV], [1, TV]],
      acts: { hero: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 0 } }], [.35, { e: 'wink' }]], mike: [[0, { e: 'smirk', p: 'crossed' }]], jay: [[0, { e: 'neutral' }]] } },
    bmsn: { set: 'pitch', tag: '2014/15', bright: 1.05,
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -60, y: 900, z: 1.15 }], [1, { x: -60, y: 905, z: 1.2 }]], cast: MSN, score: '', label: '',
        acts: { messi: [[0, { e: 'confident', p: 'crossed' }]], suarez: [[0, { e: 'smirk', p: 'hips' }], ['bite', .5, { e: 'happy', ex: { teeth: 1, mouthOpen: .5, mouthCurve: .9 } }]], neymar: [[0, { e: 'wink', p: 'thumbsUpR', handR: 'thumb' }]] },
        extra: lt => { const k = eb(P(lt, cue('bite', .5), cue('bite', .5) + .4)); if (k > 0) { ctx.save(); ctx.translate(-300, 760); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-200, -40, 400, 80, 40); ctx.fillStyle = '#ef3b5c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt('4-MONTH BAN (2014)', 0, 3, 34, '#fff'); ctx.restore(); } } })] },
    bbayern: { set: 'pitch', tag: 'SEMI-FINAL · BAYERN', bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { boateng: { x: 90, scale: .82 }, messi: { x: 300, scale: .8 }, neuer: { x: -340, scale: .8 } },
          move: { messi: [[0, 300], ['skip', .4, 60], ['chip', .62, -120]] },
          score: lt => lt < cue('chip', .62) + .4 ? 'FCB 1 – 0 BAY' : 'FCB 2 – 0 BAY', label: lt => lt >= cue('chip', .62) + .4 ? 'MESSI!' : '',
          ball: () => { const sk = cue('skip', .4), ch = cue('chip', .62); return [[0, 240, 1385], [sk, 90, 1385], [ch - .1, -170, 1385], [ch + .45, -430, 1040, 330], [ch + .9, -450, 1385, 20]]; },
          acts: () => { const sk = cue('skip', .4), ch = cue('chip', .62), D = CUR.duration; return {
            messi: [[0, { e: 'focused', m: { walk: .8, lookX: -1 } }], [(ch - .15) / D, { po: KICK, m: { walk: 0 } }], [(ch + .5) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .5 } }]],
            boateng: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(sk - .1) / D, { e: 'shock', p: 'faint', po: { lean: 72 }, m: { lookX: 1 } }]],
            neuer: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(ch + .05) / D, { e: 'shock', po: { lA: 170, rA: 170, lE: 0, rE: 0 }, m: { dy: -50 } }], [(ch + .7) / D, { e: 'despair', p: 'handsOnHead', po: {}, m: { dy: 0 } }]] }; } })] },
    bdouble: { set: 'pitch', tag: 'MAY 2015', bright: 1.05,
      cuts: [
        pitchCut({ at: 0, cast: MSN, score: 'LA LIGA', label: 'CHAMPIONS!', acts: { messi: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]], suarez: [[0, { e: 'happy', p: 'cheer', m: { dance: .7 } }]], neymar: [[0, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { jump: .4 } }]] },
          extra: (lt, t) => trophy(230, 560, .95, t, 'LA LIGA') }),
        pitchCut({ at: ['cup', .4], cast: { athletic1: { x: 300, scale: .8 }, athletic2: { x: 80, scale: .8 }, athletic3: { x: -150, scale: .8 }, messi: { x: 520, scale: .8 } },
          move: { messi: [['cup', .4, 520], ['cupgoal', .85, -150]] }, score: lt => lt < cue('cupgoal', .85) ? 'FCB 0 – 0 ATH' : 'FCB 1 – 0 ATH', label: 'COPA DEL REY FINAL',
          ball: () => { const g = cue('cupgoal', .85), st = cue('cup', .4); return [[st, 460, 1385], [g - .1, -140, 1385], [g + .3, -470, 1200, 40], [g + .7, -490, 1385, 20]]; },
          acts: () => { const D = CUR.duration, st = cue('cup', .4), g = cue('cupgoal', .85), pass = k => st + (g - st) * k; return {
            messi: [[0, { e: 'focused', m: { walk: 1, lookX: -1 } }], [(g - .15) / D, { po: KICK, m: { walk: 0 } }], [(g + .3) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .5 } }]],
            athletic1: [[0, { e: 'focused', po: KP }], [pass(.2) / D, { e: 'shock', p: 'faint', po: {} }]],
            athletic2: [[0, { e: 'focused', po: KP }], [pass(.45) / D, { e: 'shock', p: 'faint', po: { lean: 72 } }]],
            athletic3: [[0, { e: 'focused', po: KP }], [pass(.7) / D, { e: 'shock', p: 'faint', po: {} }]] }; } })] },
    bberlin: { set: 'stands', tag: '6 JUNE 2015 · BERLIN', bright: .85,
      cuts: [standsCut({ at: 0, cast: BFANS2, cam: [[0, { x: 20, y: 1000, z: 1.4 }], [1, { x: 20, y: 1005, z: 1.55 }]], acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }]], jay: [[0, { e: 'nervous', p: 'nervous', m: { tremble: .5 } }]] } })] },
    bfinal: { set: 'pitch', tag: 'CHAMPIONS LEAGUE FINAL', bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { rakitic: { x: 300, scale: .8 }, buffon: { x: -340, scale: .8 } }, score: lt => lt < cue('rak', .08) + .35 ? 'JUV 0 – 0 FCB' : 'JUV 0 – 1 FCB', label: lt => lt >= cue('rak', .08) + .35 ? 'RAKITIĆ' : '',
          ball: () => shotBall(cue('rak', .08), 180, -440, 1130), acts: () => ({ rakitic: kickAt('rakitic', cue('rak', .08), CUR.duration), buffon: keeperDive(cue('rak', .08), CUR.duration) }) }),
        pitchCut({ at: ['mor', .3, -.4], cast: { morata: { x: 300, scale: .8 }, terstegen: { x: -340, scale: .78 } }, score: lt => lt < cue('mor', .3) + .35 ? 'JUV 0 – 1 FCB' : 'JUV 1 – 1 FCB', label: lt => lt >= cue('mor', .3) + .35 ? 'MORATA' : '',
          ball: () => shotBall(cue('mor', .3), 180, -250, 1200), acts: () => ({ morata: kickAt('morata', cue('mor', .3), CUR.duration), terstegen: keeperDive(cue('mor', .3), CUR.duration, DIVE_R) }) }),
        pitchCut({ at: ['sua', .55, -.4], cast: { suarez: { x: 280, scale: .8 }, buffon: { x: -340, scale: .8 } }, score: lt => lt < cue('sua', .55) + .35 ? 'JUV 1 – 1 FCB' : 'JUV 1 – 2 FCB', label: lt => lt >= cue('sua', .55) + .35 ? 'SUÁREZ' : '',
          ball: () => shotBall(cue('sua', .55), 160, -480, 1250), acts: () => ({ suarez: kickAt('suarez', cue('sua', .55), CUR.duration), buffon: keeperDive(cue('sua', .55), CUR.duration) }) }),
        pitchCut({ at: ['ney', .78, -.4], cast: { neymar: { x: 280, scale: .8 }, buffon: { x: -340, scale: .8 } }, score: lt => lt < cue('ney', .78) + .35 ? 'JUV 1 – 2 FCB' : 'JUV 1 – 3 FCB', label: lt => lt >= cue('ney', .78) + .35 ? "NEYMAR 90+7'" : '',
          ball: () => shotBall(cue('ney', .78), 160, -200, 1100), acts: () => ({ neymar: kickAt('neymar', cue('ney', .78), CUR.duration), buffon: keeperDive(cue('ney', .78), CUR.duration, DIVE_R) }) })] },
    btreble: { set: 'stands', bright: 1.12,
      cuts: [standsCut({ at: 0, cast: BFANS2, conf: 1, shake: 1, flash: true, cam: [[0, { x: 20, y: 985, z: 1.25 }], [1, { x: 20, y: 985, z: 1.15 }]],
        acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] },
        extraTop: (lt, t) => { ['LIGA', 'COPA', 'UCL'].forEach((l, i) => { const k = eb(P(lt, .3 + i * .25, .7 + i * .25)); if (k > 0) trophy(-280 + i * 300, 770, .6 * k, t, l); }); } })] },
    bgoals: { set: 'pitch', bright: 1.05,
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -60, y: 900, z: 1.15 }], [1, { x: -60, y: 905, z: 1.2 }]], cast: MSN, score: '', label: '',
        acts: { messi: [[0, { e: 'happy', p: 'cheer' }]], suarez: [[0, { e: 'happy', p: 'fistPumpR', handR: 'fist' }]], neymar: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]] },
        extra: lt => { const v = Math.round(lerp(0, 122, eo(P(lt, .3, cue('num', .7))))); txt(String(v), -60, 660, 220, '#ffd400', 900, 'center', 18); txt('GOALS', -60, 800, 70, '#fff', 900, 'center', 12); } })] },
    bmate: { set: 'room', cast: { mike: Object.assign({ x: -200 }, MIKE_GREEN), jay: { x: 150 } }, bright: 1, card: 'off',
      title: ['FOLLOW FOR MORE', '<span class="gold">WHAT IFs</span>'], titleSize: [84, 110], titleAt: 'follow',
      cam: [[0, { x: -30, y: 990, z: 1.3 }], [1, { x: -30, y: 995, z: 1.38 }]],
      acts: { mike: [[0, { e: 'pleading', p: 'takeR', propR: 'shirt100', m: { lookX: 1 } }], ['follow', .75, { e: 'despair', p: 'handsOnHead', propR: null }]], jay: [[0, { e: 'smirk', p: 'crossed', m: { lookX: -1, no: .8 } }]] } }
  });


  // ---------- Remontada 2017 story ----------
  const PSG = { shirt: '#0b2a5b', band: '#da291c', trim: '#ffffff', pants: '#0b2a5b', shoes: '#111' };
  Object.assign(CH, {
    cavani:  Object.assign({}, PSG, { skin: '#f0c19a', number: '9', hair: 'slick', hairColor: '#1d1410', stubble: true, bw: 1, blinkPh: .7 }),
    psgA:    Object.assign({}, PSG, { skin: '#f0c19a', number: '11', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: 1.3 }),
    kurzawa: Object.assign({}, PSG, { skin: '#8a5a3c', number: '20', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: 2.1 }),
    wallA:   Object.assign({}, PSG, { skin: '#e8b08a', hair: 'short', hairColor: '#2a1a10', bw: 1.05, blinkPh: .4 }),
    wallB:   Object.assign({}, PSG, { skin: '#6b4430', hair: 'buzz', hairColor: '#120a05', bw: 1.1, blinkPh: 1.8 }),
    trapp:   { skin: '#ffd9b8', shirt: '#ff8c1a', trim: '#111', number: '1', pants: '#111', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1.05, blinkPh: 2.4 },
    sergi:   Object.assign({}, BARCA, { skin: '#f0c19a', number: '20', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: .9 })
  });
  const RF = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } }, RF2 = { hero: { x: -120 }, jay: { x: 170 } };
  const goalCut = (at, scorer, keeper, kickF, score0, score1, label, toX = -440, toY = 1130, dive = DIVE_L, sx = 300) => pitchCut({ at,
    cast: { [scorer]: { x: sx, scale: .8 }, [keeper]: { x: -340, scale: .78 } },
    score: lt => lt < kickF() + .35 ? score0 : score1, label: lt => lt >= kickF() + .35 ? label : '',
    ball: () => shotBall(kickF(), sx - 120, toX, toY),
    acts: () => ({ [scorer]: kickAt(scorer, kickF(), CUR.duration), [keeper]: keeperDive(kickF(), CUR.duration, dive) }) });
  Object.assign(SHOTS, {
    rhook: { set: 'stands', noCaption: true, title: ['<span class="gold">LA REMONTADA</span>', 'WHAT IF YOU LEFT', 'AT <span class="gold">3–1</span>?'], titleSize: [104, 84, 140],
      cuts: [standsCut({ at: 0, cam: [[0, { x: 0, y: 1000, z: 1.1 }], [1, { x: 0, y: 995, z: 1.2 }]], cast: RF,
        acts: { hero: [[0, { e: 'confident', p: 'cheer', propR: 'scarf' }]], mike: [[0, { e: 'angry', p: 'crossed' }]], jay: [[0, { e: 'nervous', p: 'nervous' }]] } })] },
    rparis: { set: 'pitch', tag: '14 FEB 2017 · PARIS', bright: .85,
      cuts: [
        pitchCut({ at: 0, cast: { psgA: { x: 300, scale: .8 }, terstegen: { x: -340, scale: .78 } },
          score: lt => { const n = Math.min(4, Math.floor(P(lt, .6, CUR.duration * .62) * 4.999)); return `PSG ${n} – 0 FCB`; }, label: lt => lt > CUR.duration * .62 ? 'FIRST LEG' : '',
          ball: () => shotBall(.6, 180, -430, 1140), acts: () => ({ psgA: kickAt('psgA', .6, CUR.duration), terstegen: keeperDive(.6, CUR.duration) }) }),
        standsCut({ at: .72, cast: RF, bright: .75, acts: { hero: [[0, { e: 'worried' }]], mike: [[0, { e: 'despair', p: 'handsOnHead' }]], jay: [[0, { e: 'despair', p: 'crossed' }]] } })] },
    rnobody: { set: 'room', cast: BROOM, bright: .85, card: textCard([['TEAMS THAT CAME BACK', 44, '#fff', null, .05], ['FROM 4–0 IN THE UCL', 44, '#fff', null, .12], ['0', 170, '#ffd400', null, .35]], ['#0b2a5b', '#06132e']),
      cam: [[0, TV], [.62, TV], [.72, { x: 0, y: 985, z: 1.25 }], [1, { x: 0, y: 995, z: 1.32 }]],
      acts: { hero: [[0, { e: 'neutral', m: { lookX: -1 } }], [.72, { e: 'confident', p: 'crossed', m: { lookX: 0 } }]], mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.72, { e: 'focused', ex: { mouthCurve: -.4 }, p: 'crossed', m: { lookX: 1, no: .7 } }]], jay: [[0, { e: 'worried', m: { lookX: -1 } }]] } },
    rthree: { set: 'pitch', tag: '8 MARCH 2017 · CAMP NOU', bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { suarez: { x: -180, scale: .8 }, trapp: { x: -380, scale: .78 } }, score: lt => lt < cue('s1', .12) + .3 ? 'FCB 0 – 0 PSG' : 'FCB 1 – 0 PSG', label: lt => lt >= cue('s1', .12) + .3 ? "SUÁREZ 3'" : '',
          ball: () => { const g = cue('s1', .12); return [[0, 700, 1385], [g - .6, 600, 1385], [g - .05, -180, 980, 330], [g + .3, -520, 1100, 20], [g + .7, -540, 1385, 20]]; },
          acts: () => { const g = cue('s1', .12), D = CUR.duration; return { suarez: [[0, { e: 'focused', m: { lookX: 1 } }], [(g - .35) / D, { p: 'cheer', m: { jump: 1 } }], [(g + .2) / D, { e: 'ecstatic', p: 'cheer', m: { jump: .3 } }]], trapp: keeperDive(g - .1, D) }; } }),
        pitchCut({ at: ['og', .45, -.6], cast: { kurzawa: { x: -150, scale: .8 }, trapp: { x: -380, scale: .78 } }, score: lt => lt < cue('og', .45) + .2 ? 'FCB 1 – 0 PSG' : 'FCB 2 – 0 PSG', label: lt => lt >= cue('og', .45) + .2 ? 'OWN GOAL!' : '',
          ball: () => { const g = cue('og', .45); return [[0, 400, 1385], [g - .2, -90, 1385], [g + .2, -470, 1250, 30], [g + .6, -490, 1385, 10]]; },
          acts: () => { const g = cue('og', .45), D = CUR.duration; return { kurzawa: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(g - .2) / D, { e: 'shock', po: KICK }], [(g + .3) / D, { e: 'despair', p: 'handsOnHead', po: {} }]], trapp: [[0, { e: 'focused', po: KP }], [(g + .25) / D, { e: 'angry', p: 'handsOnHead', po: {} }]] }; } }),
        goalCut(['pen', .75, -.6], 'messi', 'trapp', () => cue('pen', .75), 'FCB 2 – 0 PSG', 'FCB 3 – 0 PSG', 'MESSI (PEN)', -480, 1200, DIVE_R, 260)] },
    rcavani: { set: 'pitch', bright: .85,
      cuts: [
        goalCut(0, 'cavani', 'terstegen', () => cue('goal', .15), 'FCB 3 – 0 PSG', 'FCB 3 – 1 PSG', 'CAVANI', -300, 1180, DIVE_R),
        pitchCut({ at: ['need', .45], cam: [[0, { x: -60, y: 820, z: 1.0 }], [1, { x: -60, y: 820, z: 1.0 }]], cast: {}, score: 'FCB 3 – 1 PSG', label: 'AGG 3–5',
          extra: lt => { const k = eb(P(lt, cue('need', .45), cue('need', .45) + .4)); if (k > 0) { ctx.save(); ctx.translate(-60, 1050); ctx.scale(k, k); txt('NEED 3 MORE', 0, 0, 110, '#ffd400', 900, 'center', 16); txt('IN 30 MINUTES', 0, 120, 70, '#fff', 900, 'center', 12); ctx.restore(); } } })] },
    rleave: { set: 'stands', bright: .72,
      cuts: [standsCut({ at: 0, cam: [[0, STANDS], [1, { x: -140, y: 990, z: 1.18 }]], cast: RF,
        move: { mike: [[0, -270], ['leave', .5, -270], [1, -1300]] },
        acts: { mike: [[0, { e: 'angry', m: { no: .6 } }], ['leave', .45, { propR: 'scarf', m: { no: 0, lookX: -1 } }], ['leave', .55, { m: { walk: 1, lookX: -1 } }]],
                hero: [[0, { e: 'despair', m: { lookX: -1 } }], ['leave', .5, { e: 'surprised', m: { lookX: -1 } }]], jay: [[0, { e: 'despair', m: { lookX: -1 } }]] } })] },
    rstay: { set: 'stands', bright: .8, minDur: 2.6,
      cuts: [standsCut({ at: 0, cast: RF2, cam: [[0, { x: -120, y: 1030, z: 1.6 }], [1, { x: -120, y: 1030, z: 1.7 }]], acts: { hero: [[0, { e: 'focused', p: 'crossed' }], [.4, { e: 'confident', p: 'crossed' }]], jay: [[0, { e: 'worried' }]] } })] },
    rfk: { set: 'pitch', tag: "88'", bright: .95,
      cuts: [
        pitchCut({ at: 0, cast: { wallA: { x: -40, scale: .8 }, wallB: { x: 80, scale: .8 }, neymar: { x: 420, scale: .8 }, trapp: { x: -380, scale: .78 } },
          score: lt => lt < cue('goal', .6) ? 'FCB 3 – 1 PSG' : 'FCB 4 – 1 PSG', label: lt => lt >= cue('goal', .6) ? 'NEYMAR FREE KICK!' : '',
          ball: () => { const g = cue('goal', .6); return [[0, 300, 1385], [g - .6, 300, 1385], [g, -560, 1020, 420], [g + .4, -580, 1385, 20]]; },
          acts: () => { const g = cue('goal', .6), D = CUR.duration; return {
            neymar: [[0, { e: 'focused', m: { lookX: -1 } }], [(g - .7) / D, { po: KICK }], [(g + .1) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .6 } }]],
            wallA: [[0, { e: 'tense', p: 'nervous', m: { lookX: 1 } }], [(g - .4) / D, { e: 'tense', p: 'nervous', m: { jump: .8 } }], [(g + .2) / D, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]],
            wallB: [[0, { e: 'tense', p: 'nervous', m: { lookX: 1 } }], [(g - .4) / D, { e: 'tense', p: 'nervous', m: { jump: .8 } }], [(g + .2) / D, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]],
            trapp: keeperDive(g - .3, D) }; } }),
        standsCut({ at: .8, cast: RF2, acts: { hero: [[0, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { jump: .5 } }]], jay: [[0, { e: 'surprised', p: 'cheer' }]] } })] },
    rpen: { set: 'pitch', tag: "90+1'", bright: 1,
      cuts: [
        goalCut(0, 'neymar', 'trapp', () => cue('goal', .55), 'FCB 4 – 1 PSG', 'FCB 5 – 1 PSG', 'NEYMAR (PEN)', -180, 1220, DIVE_L, 260),
        standsCut({ at: .8, cast: RF2, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]] } })] },
    rchip: { set: 'pitch', tag: "90+5'", bright: .8,
      cuts: [
        pitchCut({ at: 0, cast: { neymar: { x: 420, scale: .8 }, sergi: { x: -150, scale: .8 }, trapp: { x: -380, scale: .78 } }, score: 'FCB 5 – 1 PSG', label: 'LAST CHANCE',
          ball: () => { const c = cue('chip', .55); return [[0, 330, 1385], [c, 330, 1385], [CUR.duration, -120, 1100, 360]]; },
          acts: () => { const c = cue('chip', .55), D = CUR.duration; return { neymar: [[0, { e: 'focused', m: { lookX: -1 } }], [(c - .1) / D, { po: KICK }], [(c + .4) / D, { e: 'tense', p: 'pleading', po: {} }]], sergi: [[0, { e: 'focused', m: { lookX: 1, walk: .6 } }], [(c + .2) / D, { e: 'focused', p: 'cheer', m: { lookX: 1, walk: 0 } }]], trapp: [[0, { e: 'tense', po: KP, m: { lookX: 1 } }]] }; } }),
        standsCut({ at: ['chip', .55, .4], cast: RF2, bright: .7, cam: [[0, { x: 20, y: 1000, z: 1.45 }], [1, { x: 20, y: 1005, z: 1.6 }]], acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { tremble: .8 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { tremble: .8 } }]] } })] },
    rgoal: { set: 'pitch', bright: 1.12,
      cuts: [
        pitchCut({ at: 0, cast: { sergi: { x: -150, scale: .8 }, trapp: { x: -380, scale: .78 } }, score: lt => lt < .35 ? 'FCB 5 – 1 PSG' : 'FCB 6 – 1 PSG', label: lt => lt >= .35 ? 'SERGI ROBERTO!' : '',
          ball: [[0, -120, 1100], [.35, -470, 1180, 20], [.8, -490, 1385, 10]],
          acts: { sergi: [[0, { e: 'focused', po: KICK, m: { dy: -40 } }], [.08, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: 1, dy: 0 } }]], trapp: [[0, { e: 'shock', po: DIVE_R, m: { dy: -30 } }], [.15, { e: 'despair', po: { lean: 85, lA: 160, rA: 160 }, m: { dy: 0 } }]] } }),
        standsCut({ at: .3, cast: RF2, conf: 1, shake: 1, flash: true, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]] } })] },
    rgreat: { set: 'pitch', bright: 1.08,
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -60, y: 900, z: 1.15 }], [1, { x: -60, y: 905, z: 1.2 }]], cast: { suarez: { x: -330, scale: .8 }, messi: { x: -120, scale: .8 }, neymar: { x: 90, scale: .8 }, sergi: { x: 300, scale: .8 } }, score: '', label: '',
        acts: { messi: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], suarez: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]], neymar: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }]], sergi: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]] },
        extra: (lt, t) => { const k = eb(P(lt, .2, .6)); ctx.save(); ctx.translate(-60, 640); ctx.scale(k, k); txt('6 – 1', 0, 0, 200, '#ffd400', 900, 'center', 18); txt('AGG 6 – 5', 0, 140, 64, '#fff', 900, 'center', 12); ctx.restore(); } })] },
    rmate: { set: 'room', cast: { mike: { x: 1550 } }, bright: 1, bus: true, busLabel: 'METRO', card: 'off',
      title: ['FOLLOW FOR MORE', '<span class="gold">WHAT IFs</span>'], titleSize: [84, 110], titleAt: 'follow',
      cam: [[0, { x: 1550, y: 990, z: 1.3 }], [1, { x: 1550, y: 1000, z: 1.4 }]],
      acts: { mike: [[0, { e: 'neutral', propR: 'scarf', m: { lookX: -.5 } }], ['noise', .4, { e: 'shock', p: 'handsOnHead', propR: null, m: { lookX: 0, tremble: .5 } }], ['follow', .75, { e: 'despair', p: 'handsOnHead' }]] },
      extraRoom: (lt, t) => { const k = P(lt, cue('noise', .4), cue('noise', .4) + .3); if (k > 0 && lt < cue('follow', .75)) { ctx.save(); ctx.globalAlpha = k; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(1250, 820, 60 + i * 40 + (t * 80 % 40), -.9, .9); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd400'; ctx.stroke(); } txt('ROAR!', 1290, 700, 60, '#ffd400', 900, 'center', 10); ctx.restore(); } } }
  });


  // ---------- Greece Euro 2004 story ----------
  function teamScore(top, A, cA, B, cB, steps, bg = ['#0b2a7a', '#06134a']) {
    return (t, lt, d) => {
      cardBg(bg[0], bg[1]);
      let ga = steps[0][2], gb = steps[0][3], label = steps[0][4], at = -9;
      for (const [cn, df, a, b, lb] of steps) { const tt = cn ? cue(cn, df) : df * d; if (lt >= tt) { ga = a; gb = b; label = lb; at = tt; } }
      txt(top, TVW / 2, 100, 34, '#ffd400', 800);
      const y = 240;
      ctx.beginPath(); ctx.roundRect(40, y - 120, TVW - 80, 250, 30); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
      ctx.beginPath(); ctx.arc(150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = cA; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(TVW - 150, y - 20, 48, 0, Math.PI * 2); ctx.fillStyle = cB; ctx.fill(); ctx.stroke();
      txt(A, 150, y + 70, 36, '#fff'); txt(B, TVW - 150, y + 70, 36, '#fff');
      const k = 1 + .5 * Math.max(0, 1 - (lt - at) / .5);
      ctx.save(); ctx.translate(TVW / 2, y + 10); ctx.scale(k, k); txt(`${ga} – ${gb}`, 0, 0, 120, '#ffd400', 900, 'center', 12); ctx.restore();
      if (label) { const kk = eb(P(lt, at, at + .35)); ctx.save(); ctx.translate(TVW / 2, 445); ctx.scale(kk, kk); txt(label, 0, 0, 46, '#fff', 900, 'center', 10); ctx.restore(); }
    };
  }
  const GRE = '#0d5eaf', POR = '#c8102e', FRA = '#1f3a93', CZE = '#d7141a';
  const reactPan = (a, b) => [[0, TV], [a, TV], [b, G], [1, G2]];
  Object.assign(SHOTS, {
    gotto: { set: 'room', cast: room, tag: 'THE COACH',
      card: textCard([['GREECE · EURO 2004', 40, '#ffd400', null, .03], ['OTTO REHHAGEL', 70, '#fff', null, .1], ['THE PLAN:', 40, '#ffd400', 'plan', .5], ['DEFEND · DEFEND · DEFEND', 46, '#fff', 'defend', .65]], ['#0b2a7a', '#06134a']),
      cam: reactPan(.78, .86),
      acts: { hero: [[0, { e: 'neutral', m: { lookX: -1 } }], [.86, { e: 'confident', p: 'crossed', m: { lookX: 0 } }]],
              mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.86, { e: 'laugh', p: 'pointR', m: { laugh: .8, lookX: 1 } }]],
              jay: [[0, { e: 'giggle', m: { lookX: -1 } }], [.86, { e: 'laugh', p: 'bellyLaugh', m: { laugh: .8 } }]] } },
    gopener: { set: 'room', cast: room, tag: '12 JUNE 2004 · PORTO',
      card: teamScore('OPENING GAME', 'PORTUGAL', POR, 'GREECE', GRE, [[null, 0, 0, 0, ''], ['win', .6, 1, 2, 'FULL TIME']]),
      cam: reactPan(.68, .76),
      acts: { hero: [[0, { e: 'happy', m: { lookX: -1 } }], [.76, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist', m: { jump: .4, lookX: 0 } }]],
              mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.76, { e: 'surprised', m: { lookX: 1 } }]], jay: [[0, { e: 'giggle', m: { lookX: -1 } }], [.78, { e: 'surprised', m: { lookX: -1 } }]] } },
    gfrance: { set: 'room', cast: room, tag: 'QUARTER-FINAL',
      card: teamScore('vs THE CHAMPIONS', 'FRANCE', FRA, 'GREECE', GRE, [[null, 0, 0, 0, ''], ['goal', .6, 0, 1, 'CHARISTEAS!']]),
      cam: reactPan(.7, .78),
      acts: { hero: [[0, { e: 'tense', m: { lookX: -1 } }], [.78, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]],
              mike: [[0, { e: 'smirk', m: { lookX: -1 } }], [.78, { e: 'worried', p: 'crossed', m: { lookX: -1 } }]], jay: [[0, { e: 'neutral', m: { lookX: -1 } }], [.8, { e: 'nervous', p: 'nervous', m: { lookX: -1 } }]] } },
    gczech: { set: 'room', cast: room, tag: 'SEMI-FINAL', bright: .9,
      card: teamScore('EXTRA TIME', 'GREECE', GRE, 'CZECH REP.', CZE, [[null, 0, 0, 0, ''], ['goal', .55, 1, 0, 'DELLAS! SILVER GOAL']]),
      cam: reactPan(.72, .8),
      acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .4 } }], [.8, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]],
              mike: [[0, { e: 'tense', m: { lookX: -1 } }], [.8, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]], jay: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1 } }], [.82, { e: 'nervous', p: 'nervous', m: { lookX: -1, tremble: .7 } }]] } },
    gfinal: { set: 'room', cast: room, tag: '4 JULY 2004 · LISBON', bright: .72,
      card: teamScore('EURO 2004 FINAL', 'PORTUGAL', POR, 'GREECE', GRE, [[null, 0, 0, 0, 'RONALDO · FIGO · 62,000 FANS']]),
      cam: [[0, TV], [.5, TV], [.62, { x: 0, y: 1010, z: 1.45 }], [1, { x: 0, y: 1015, z: 1.55 }]],
      acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .5 } }]], mike: [[0, { e: 'tense', p: 'nervous', m: { lookX: -1, tremble: .7 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { lookX: -1, tremble: .7 } }]] } },
    ggoal: { set: 'room', cast: room, tag: "57'", bright: .8,
      card: teamScore('EURO 2004 FINAL', 'PORTUGAL', POR, 'GREECE', GRE, [[null, 0, 0, 0, 'CORNER...'], ['goal', .6, 0, 1, 'CHARISTEAS!']]),
      cam: [[0, TV], [.7, TV], [.78, G], [1, G2]],
      acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { lookX: -1, tremble: .6 } }], [.78, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]],
              mike: [[0, { e: 'tense', m: { lookX: -1 } }], [.78, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }]], jay: [[0, { e: 'tense', m: { lookX: -1 } }], [.78, { e: 'shock', m: { lookX: -1 } }]] } }
  });


  // ---------- Greece: the final in the stadium ----------
  Object.assign(CH, {
    charisteas: { skin: '#f0c19a', shirt: '#0d5eaf', trim: '#ffffff', number: '9', pants: '#0d5eaf', shoes: '#111', hair: 'short', hairColor: '#2a1a10', stubble: true, bw: 1.05, blinkPh: .5 },
    ronaldo:    { skin: '#e8b08a', shirt: '#c8102e', trim: '#0f8a3c', number: '17', pants: '#0f8a3c', shoes: '#111', hair: 'spiky', hairColor: '#3a2414', bw: .92, blinkPh: 1.2 },
    figo:       { skin: '#f0c19a', shirt: '#c8102e', trim: '#0f8a3c', number: '7', pants: '#0f8a3c', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', stubble: true, bw: 1, blinkPh: 2.0 },
    ricardo:    { skin: '#f0c19a', shirt: '#2b2f3a', trim: '#ffd400', number: '1', pants: '#2b2f3a', shoes: '#111', hair: 'buzz', hairColor: '#2a1a10', bw: 1.05, blinkPh: 2.6 }
  });
  const GFANS = { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } };
  Object.assign(SHOTS, {
    gfinal2: { set: 'stands', tag: '4 JULY 2004 · LISBON', bright: .78,
      cuts: [
        standsCut({ at: 0, cast: GFANS, cam: [[0, { x: 0, y: 995, z: 1.25 }], [1, { x: 0, y: 1000, z: 1.35 }]],
          acts: { hero: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }]], mike: [[0, { e: 'tense', p: 'nervous', m: { tremble: .6 } }]], jay: [[0, { e: 'worried', p: 'nervous', m: { tremble: .6 } }]] } }),
        pitchCut({ at: ['stars', .5], cast: { ronaldo: { x: -120, scale: .82 }, figo: { x: 180, scale: .82 } }, score: 'POR 0 – 0 GRE', label: 'EURO 2004 FINAL',
          acts: { ronaldo: [[0, { e: 'confident', p: 'hips', m: { lookX: 1 } }]], figo: [[0, { e: 'focused', p: 'crossed', m: { lookX: -1 } }]] } })] },
    ggoal2: { set: 'pitch', tag: "57'", bright: 1,
      cuts: [
        pitchCut({ at: 0, cast: { charisteas: { x: -170, scale: .82 }, ricardo: { x: -380, scale: .78 } },
          score: lt => lt < cue('goal', .62) ? 'POR 0 – 0 GRE' : 'POR 0 – 1 GRE', label: lt => lt >= cue('goal', .62) ? 'CHARISTEAS!' : 'CORNER...',
          ball: () => { const g = cue('goal', .62); return [[0, 980, 1385], [g - 1.3, 900, 1385], [g - .25, -170, 975, 420], [g + .05, -470, 1110, 20], [g + .5, -490, 1385, 20]]; },
          acts: () => { const g = cue('goal', .62), D = CUR.duration; return {
            charisteas: [[0, { e: 'focused', m: { lookX: 1 } }], [(g - .55) / D, { e: 'focused', p: 'cheer', m: { jump: 1, lookX: 1 } }], [(g + .1) / D, { e: 'ecstatic', p: 'cheer', m: { jump: .4, lookX: 0 } }]],
            ricardo: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(g - .2) / D, { e: 'shock', po: { lA: 170, rA: 170, lE: 0, rE: 0 }, m: { dy: -50 } }], [(g + .6) / D, { e: 'despair', p: 'handsOnHead', po: {}, m: { dy: 0 } }]] }; } }),
        standsCut({ at: ['goal', .62, .45], cast: GFANS, acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], mike: [[0, { e: 'shock', p: 'handsOnHead' }]], jay: [[0, { e: 'shock', p: 'cheer' }]] } })] },
    gchamp: { set: 'stands', bright: 1.12, minDur: 4.6,
      cuts: [standsCut({ at: 0, cast: GFANS, conf: 1, shake: 1, flash: true, cam: [[0, { x: 0, y: 985, z: 1.2 }], [1, { x: 0, y: 985, z: 1.1 }]],
        acts: { hero: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }]], mike: [[0, { e: 'shock', p: 'handsOnHead', m: { lookX: 1 } }]], jay: [[0, { e: 'shock', p: 'handsOnHead', m: { lookX: -1 } }], [.45, { e: 'shock', p: 'faint', m: { lookX: 0 } }]] },
      })] }
  });


  // ---------- Bert Trautmann story ----------
  Object.assign(CH, {
    trautmann: { skin: '#ffd9b8', shirt: '#3a3f52', trim: '#ffd400', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#d8b46a', bw: 1.05, blinkPh: .6 },
    soldier:   { skin: '#ffd9b8', shirt: '#5b5f3a', trim: '#3f4228', pants: '#5b5f3a', shoes: '#2a2116', hair: 'cap', capColor: '#5b5f3a', hairColor: '#d8b46a', bw: 1.05, blinkPh: .6 },
    tommy:     { skin: '#f0c19a', shirt: '#9a8a55', trim: '#6b5f38', pants: '#9a8a55', shoes: '#2a2116', hair: 'cap', capColor: '#7a6d40', hairColor: '#3a2414', bw: 1, blinkPh: 1.4 },
    striker:   { skin: '#f0c19a', shirt: '#ffffff', trim: '#1f4fa8', pants: '#1f4fa8', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1, blinkPh: 2.2 }
  });
  function impact(x, y, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(t * 2);
    ctx.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 26 : 62; const a = i / 16 * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#e8243b'; ctx.stroke(); ctx.restore();
  }
  function fence() {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    for (let x = -900; x <= 900; x += 260) { ctx.beginPath(); ctx.roundRect(x - 14, 820, 28, 600, 6); ctx.fillStyle = '#6b4a2a'; ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = '#9aa0ad'; ctx.lineWidth = 4;
    for (let y = 860; y < 1300; y += 80) { ctx.beginPath(); for (let x = -900; x <= 900; x += 20) ctx.lineTo(x, y + Math.sin(x * .1) * 6); ctx.stroke(); }
    ctx.fillStyle = '#9aa0ad'; for (let y = 860; y < 1300; y += 80) for (let x = -890; x <= 900; x += 60) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  }
  function xray(t, k) {
    ctx.save(); ctx.translate(0, 820); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-300, -330, 600, 660, 26); ctx.fillStyle = '#0d1b33'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#c9ced8'; ctx.stroke();
    ctx.fillStyle = 'rgba(190,220,255,.85)';
    ctx.beginPath(); ctx.ellipse(0, -200, 120, 105, 0, 0, Math.PI * 2); ctx.fill();          // skull
    ctx.fillStyle = '#0d1b33'; ctx.beginPath(); ctx.ellipse(-42, -205, 26, 22, 0, 0, Math.PI * 2); ctx.ellipse(42, -205, 26, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(190,220,255,.85)';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.roundRect(-34, -80 + i * 52, 68, 40, 10); ctx.fill(); }        // vertebrae
    ctx.beginPath(); ctx.moveTo(-260, 260); ctx.quadraticCurveTo(0, 170, 260, 260); ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(190,220,255,.85)'; ctx.stroke(); // shoulders
    const pulse = .6 + .4 * Math.sin(t * 8);
    ctx.strokeStyle = `rgba(255,40,60,${pulse})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-40, 76); ctx.lineTo(-10, 96); ctx.lineTo(-24, 110); ctx.lineTo(16, 128); ctx.lineTo(4, 140); ctx.lineTo(44, 158); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 118, 80, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
  }
  const NECK = { lA: 40, lE: -168, rA: 40, rE: -168 };
  const TP = { x: -60, y: 820, z: 1.0 };
  const STUDIO2 = { x: 0, y: 985, z: 1.25 };
  const saveSeq = (times) => {      // keeper saves at given times: alternate dives
    const ball = [[0, 400, 1385]], acts = [[0, { e: 'focused', po: KP, m: { lookX: 1 } }]];
    times.forEach((tt, i) => {
      const left = i % 2 === 0; ball.push([tt - .45, 300, 1385], [tt, left ? -470 : -210, 1150, 80], [tt + .35, 380, 1385, 120]);
      acts.push([tt - .25, { e: 'focused', po: left ? DIVE_L : DIVE_R, m: { dy: -50 } }], [tt + .25, { e: 'confident', po: KP, m: { dy: 0 } }]);
    });
    return { ball, acts };
  };
  Object.assign(SHOTS, {
    tcold: { set: 'pitch', noCaption: true, bright: .95, titleFast: true,
      title: ['HE WON A CUP FINAL', 'WITH A <span class="gold">BROKEN NECK</span>'], titleSize: [80, 96],
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -340, y: 980, z: 1.35 }], [1, { x: -340, y: 980, z: 1.55 }]], cast: { trautmann: { x: -340, scale: .85 } }, score: '', label: '',
        acts: { trautmann: [[0, { e: 'tense', ex: { mouthCurve: -.4 }, p: 'idle', po: NECK, m: { tremble: .6 } }]] },
        extra: (lt, t) => impact(-345, 1400 - 375 * .85, t, (.7 + .3 * Math.sin(lt * 10)) * .9) })] },
    tnot: { set: 'pitch', bright: 1,
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -340, y: 1000, z: 1.55 }], [1, { x: -340, y: 950, z: 2.1 }]], cast: { trautmann: { x: -340, scale: .85 } }, score: '', label: '',
        acts: { trautmann: [[0, { e: 'tense', po: NECK }], [.45, { e: 'wink', p: 'idle', po: {} }]] },
        extra: (lt, t) => { const k = eb(P(lt, .5, .8)); if (k > 0) txt('?', -180, 760, 200 * k, '#ffd400', 900, 'center', 16); } })] },
    tsoldier: { set: 'studio', bright: .85, sepia: true, tag: 'WORLD WAR II',
      cam: [[0, STUDIO2], [1, { x: 0, y: 990, z: 1.35 }]], cast: { soldier: { x: 0 } },
      acts: { soldier: [[0, { e: 'focused', p: 'idle', m: { lookX: 0 } }]] } },
    tcaptured: { set: 'studio', bright: .8, sepia: true, tag: '1945',
      cam: [[0, STUDIO2], [1, { x: 0, y: 990, z: 1.3 }]], cast: { soldier: { x: -160 }, tommy: { x: 240 } }, front: 'fence', afterFence: ['tommy'],
      acts: { soldier: [[0, { e: 'worried', p: 'cheer', m: { lookX: 1 } }], ['camp', .55, { e: 'despair', p: 'idle', m: { lookX: 0 } }]], tommy: [[0, { e: 'focused', p: 'pointL', m: { lookX: -1 } }], ['camp', .55, { e: 'focused', p: 'crossed' }]] },
      frontFrom: ['camp', .55], label: 'POW CAMP · ENGLAND' },
    tstay: { set: 'pitch', bright: .95, tag: 'AFTER THE WAR',
      cuts: [pitchCut({ at: 0, cast: { trautmann: { x: -340, scale: .8 } }, score: '', label: '',
        ball: () => saveSeq([CUR.duration * .62]).ball, acts: () => ({ trautmann: saveSeq([CUR.duration * .62]).acts.map(([tt, k]) => [tt / CUR.duration, k]) }) })] },
    tprotest: { set: 'stands', bright: .8, tag: '1949 · MANCHESTER CITY',
      cuts: [standsCut({ at: 0, cast: { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } },
        acts: { mike: [[0, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]], hero: [[0, { e: 'angry', p: 'crossed' }]], jay: [[0, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] },
        extraTop: (lt, t) => { const k = eb(P(lt, .3, .6)); if (k > 0) { ctx.save(); ctx.translate(0, 760); ctx.rotate(Math.sin(t * 3) * .05); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-260, -60, 520, 120, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); txt('NOT IN OUR GOAL!', 0, 4, 50, '#e8243b', 900); ctx.restore(); } } })] },
    tsaves: { set: 'pitch', bright: 1,
      cuts: [pitchCut({ at: 0, cast: { trautmann: { x: -340, scale: .8 }, striker: { x: 360, scale: .8 } }, score: '', label: 'SAVE · SAVE · SAVE',
        ball: () => { const D = CUR.duration; return saveSeq([cue('s1', .3), cue('s2', .55), cue('s3', .8)]).ball; },
        acts: () => { const D = CUR.duration, sq = saveSeq([cue('s1', .3), cue('s2', .55), cue('s3', .8)]); return { trautmann: sq.acts.map(([tt, k]) => [tt / D, k]), striker: [[0, { e: 'focused', po: KICK, m: { lookX: -1 } }], [.9, { e: 'despair', p: 'handsOnHead', po: {} }]] }; } })] },
    tcheers: { set: 'stands', bright: 1.05,
      cuts: [standsCut({ at: 0, cast: { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } },
        acts: { mike: [[0, { e: 'neutral', p: 'crossed' }], [.35, { e: 'happy', p: 'cheer', propR: 'scarf' }]], hero: [[0, { e: 'surprised' }], [.3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], jay: [[0, { e: 'neutral' }], [.4, { e: 'happy', p: 'cheer', propR: 'scarf' }]] } })] },
    tfinal: { set: 'pitch', tag: '5 MAY 1956 · WEMBLEY', bright: .95,
      cuts: [pitchCut({ at: 0, cast: { striker: { x: 360, scale: .8 }, trautmann: { x: -340, scale: .8 } }, score: 'MCI 3 – 1 BIR', label: "FA CUP FINAL · 75'",
        move: { striker: [[0, 360], ['knee', .75, -120]], trautmann: [[0, -340], ['knee', .75, -230]] },
        ball: () => { const k = cue('knee', .75); return [[0, 300, 1385], [k - .1, -150, 1385], [k + .5, -220, 1385]]; },
        acts: () => { const k = cue('knee', .75), D = CUR.duration; return {
          striker: [[0, { e: 'focused', m: { walk: 1, lookX: -1 } }], [(k - .05) / D, { e: 'shock', po: KICK, m: { walk: 0 } }], [(k + .4) / D, { e: 'shock', p: 'faint', po: { lean: 70 } }]],
          trautmann: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(k - .3) / D, { e: 'focused', po: DIVE_R, m: { dy: -10 } }], [(k + .15) / D, { e: 'despair', po: { lean: 85, lA: 40, lE: -168, rA: 40, rE: -168 }, m: { dy: 30 } }]] }; },
        extra: (lt, t) => { const k = cue('knee', .75); impact(-200, 1240, t, lt > k ? eb(P(lt, k, k + .25)) * (1 - P(lt, k + 1.2, k + 1.6)) : 0); } })] },
    tplayon: { set: 'pitch', bright: .75,
      cuts: [
        pitchCut({ at: 0, cast: { trautmann: { x: -300, scale: .85 } }, score: 'MCI 3 – 1 BIR', label: 'NO SUBSTITUTES IN 1956', cam: [[0, { x: -170, y: 950, z: 1.25 }], [1, { x: -170, y: 960, z: 1.38 }]],
          acts: { trautmann: [[0, { e: 'despair', po: { lean: 85, lA: 40, lE: -168, rA: 40, rE: -168 }, m: { dy: 30 } }], ['up', .5, { e: 'tense', ex: { mouthCurve: -.5 }, p: 'idle', po: NECK, m: { dy: 0, tremble: .8 } }], ['up', .7, { e: 'focused', po: KP, m: { tremble: .5 } }]] } })] },
    twin: { set: 'pitch', bright: 1.05,
      cuts: [
        pitchCut({ at: 0, cast: { trautmann: { x: -340, scale: .8 }, striker: { x: 360, scale: .8 } }, score: lt => lt < CUR.duration * .45 ? 'MCI 3 – 1 BIR' : 'FULL TIME 3 – 1', label: lt => lt < CUR.duration * .45 ? 'ANOTHER SAVE!' : 'CITY WIN THE CUP!',
          ball: () => saveSeq([CUR.duration * .22]).ball, acts: () => { const D = CUR.duration; return { trautmann: saveSeq([D * .22]).acts.map(([tt, k]) => [tt / D, k]).concat([[.45, { e: 'ecstatic', p: 'cheer', po: {}, m: { dy: 0 } }]]), striker: [[0, { e: 'focused', po: KICK }], [.4, { e: 'despair', p: 'handsOnHead', po: {} }]] }; } }),
        standsCut({ at: .55, cast: { mike: { x: -270 }, hero: { x: 0 }, jay: { x: 270 } }, conf: 1, flash: true, acts: { mike: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], hero: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: 1 } }]], jay: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: 1 } }]] } })] },
    txray: { set: 'studio', bright: .7, tag: '3 DAYS LATER', cast: {},
      cam: [[0, STUDIO], [1, { x: 540, y: 960, z: 1.05 }]],
      draw: (s, lt, d, t) => { ctx.save(); ctx.translate(540, 0); xray(t, eb(P(lt, .1, .5))); ctx.restore(); const k = eb(P(lt, cue('truth', .5), cue('truth', .5) + .4)); if (k > 0) { ctx.save(); ctx.translate(540, 1300); ctx.scale(k, k); txt('BROKEN NECK', 0, 0, 120, '#ff3b4f', 900, 'center', 16); ctx.restore(); } } },
    tlegend: { set: 'stands', bright: 1.08, title: ['FOLLOW FOR MORE', '<span class="gold">FOOTBALL STORIES</span>'], titleSize: [80, 92], titleAt: 'follow',
      cuts: [standsCut({ at: 0, cast: { mike: { x: -270 }, trautmann: { x: 0 }, jay: { x: 270 } },
        acts: { trautmann: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }]], mike: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }]], jay: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { dance: .5 } }]] },
        extraTop: (lt, t) => { const k = eb(P(lt, .3, .7)); if (k > 0 && lt < cue('follow', .7)) { ctx.save(); ctx.translate(0, 700); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-250, -50, 500, 100, 50); ctx.fillStyle = '#6cabdd'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); txt('CLUB LEGEND', 0, 4, 56, '#fff', 900, 'center', 8); ctx.restore(); } } })] }
  });


  // ---------- Pickles 1966 story ----------
  Object.assign(CH, {
    thief:  { skin: '#e8c9a8', shirt: '#2b2b33', trim: '#4a4a55', pants: '#1d1d24', shoes: '#111', hair: 'slick', hairColor: '#111', mustache: true, bw: 1, blinkPh: .3 },
    police: { skin: '#f0c19a', shirt: '#1b2348', trim: '#c9ced8', pants: '#1b2348', shoes: '#111', hair: 'helmet', hairColor: '#3a2414', bw: 1.05, blinkPh: 1.5 },
    moore:  { skin: '#ffd9b8', shirt: '#d81e2c', trim: '#ffffff', number: '6', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#d8b46a', bw: 1, blinkPh: .9 }
  });
  window.drawJulesRimet = function (c, x, y, sc, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc); c.lineWidth = 6; c.strokeStyle = OUT; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-46, 0); c.lineTo(46, 0); c.lineTo(38, 34); c.lineTo(-38, 34); c.closePath(); c.fillStyle = '#2346a8'; c.fill(); c.stroke();
    const g = c.createLinearGradient(-40, -170, 40, 0); g.addColorStop(0, '#fff2a8'); g.addColorStop(.5, '#ffc928'); g.addColorStop(1, '#b07a10'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-14, -60, -8, -95); c.lineTo(8, -95); c.quadraticCurveTo(14, -60, 22, 0); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, -90); c.quadraticCurveTo(-70, -110, -64, -165); c.quadraticCurveTo(-40, -130, -6, -120); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(8, -90); c.quadraticCurveTo(70, -110, 64, -165); c.quadraticCurveTo(40, -130, 6, -120); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-40, -150); c.lineTo(40, -150); c.lineTo(28, -112); c.lineTo(-28, -112); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-12, -132, 6, 14, .2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
    c.restore();
  };
  // side-view cartoon dog (black & white collie mix)
  function drawDog(x, y, sc, st, t) {
    const trot = st.trot ? Math.sin(t * 13) : 0, wag = Math.sin(t * (st.wagFast ? 26 : 12)) * .5;
    ctx.save(); ctx.translate(x, y - (st.jump ? Math.abs(Math.sin(t * 6)) * 90 : 0)); ctx.scale(sc * (st.flip ? -1 : 1), sc);
    ctx.save(); ctx.scale(1, .22); ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,0,30,.3)'; ctx.fill(); ctx.restore();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const leg = (lx, ph) => { const a = (st.trot ? Math.sin(t * 13 + ph) * .5 : 0); ctx.beginPath(); ctx.moveTo(lx, -60); ctx.lineTo(lx + Math.sin(a) * 40, -4); ctx.lineWidth = 26; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#ffffff'; ctx.stroke(); };
    leg(-46, Math.PI); leg(40, 0);
    // tail
    ctx.beginPath(); ctx.moveTo(-66, -82); ctx.quadraticCurveTo(-110, -110 + wag * 40, -100, -150 + wag * 50); ctx.lineWidth = 22; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#1d1d24'; ctx.stroke();
    // body
    ctx.beginPath(); ctx.ellipse(0, -84, 78, 40, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#1d1d24'; ctx.beginPath(); ctx.ellipse(-20, -110, 50, 30, .2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -84, 78, 40, 0, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    leg(-24, 0); leg(60, Math.PI);
    if (st.bow) { ctx.beginPath(); ctx.moveTo(62, -112); ctx.lineTo(44, -126); ctx.lineTo(44, -98); ctx.closePath(); ctx.moveTo(62, -112); ctx.lineTo(80, -126); ctx.lineTo(80, -98); ctx.closePath(); ctx.fillStyle = '#e8243b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
    if (st.medal) { ctx.beginPath(); ctx.moveTo(48, -104); ctx.lineTo(62, -60); ctx.lineTo(76, -104); ctx.lineWidth = 6; ctx.strokeStyle = '#2346a8'; ctx.stroke(); ctx.beginPath(); ctx.arc(62, -54, 14, 0, Math.PI * 2); ctx.fillStyle = '#ffc928'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
    // head
    const hy = st.sniff ? -60 + Math.sin(t * 16) * 6 : -132, hx = st.sniff ? 92 : 78;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(st.sniff ? .5 : (st.tilt ? Math.sin(t * 2) * .25 : 0));
    ctx.beginPath(); ctx.ellipse(30, 10, 30, 20, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#1d1d24'; ctx.beginPath(); ctx.ellipse(-12, -14, 28, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-18, -26); ctx.quadraticCurveTo(-46, -10, -34, 22); ctx.quadraticCurveTo(-20, 6, -6, -24); ctx.closePath(); ctx.fillStyle = '#1d1d24'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(56, 4, 9, 0, Math.PI * 2); ctx.fillStyle = OUT; ctx.fill();
    ctx.beginPath(); ctx.arc(10, -6, 8, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.beginPath(); ctx.arc(12, -6, 5, 0, Math.PI * 2); ctx.fillStyle = OUT; ctx.fill();
    if (st.tongue) { ctx.beginPath(); ctx.ellipse(36, 34 + Math.sin(t * 10) * 3, 9, 15, .2, 0, Math.PI * 2); ctx.fillStyle = '#ff6b8a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }
  function glassCase(x, full, t, broken) {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x - 150, 1120, 300, 280, 10); ctx.fillStyle = '#6b4a2a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - 170, 1100, 340, 30, 8); ctx.fillStyle = '#8a6238'; ctx.fill(); ctx.stroke();
    if (full) window.drawJulesRimet(ctx, x, 1060, 1.3, t);
    ctx.beginPath(); ctx.roundRect(x - 150, 760, 300, 340, 8); ctx.fillStyle = 'rgba(200,230,255,.18)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#d9e8ff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 110, 790); ctx.lineTo(x - 60, 790); ctx.lineTo(x - 130, 1000); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
    if (!full) { ctx.save(); ctx.globalAlpha = .9; txt('?', x, 980, 120, 'rgba(255,255,255,.7)', 900); ctx.restore(); }
  }
  function stamp(textv, x, y, k, rot = -.15, color = '#e8243b') {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(2.2, 1, k), lerp(2.2, 1, k)); ctx.globalAlpha = clamp(k * 2);
    ctx.font = '900 84px Inter Display'; const w = ctx.measureText(textv).width;
    ctx.beginPath(); ctx.roundRect(-w / 2 - 30, -62, w + 60, 124, 16); ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    txt(textv, 0, 4, 84, color, 900); ctx.restore();
  }
  function newspaper(x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate((1 - k) * Math.PI * 4 - .06); ctx.scale(k, k);
    ctx.beginPath(); ctx.rect(-300, -380, 600, 760); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke();
    txt('THE DAILY NEWS', 0, -320, 48, OUT, 900); ctx.fillStyle = OUT; ctx.fillRect(-270, -285, 540, 6);
    txt('WORLD CUP', 0, -200, 92, '#c8102e', 900); txt('STOLEN!', 0, -100, 110, '#c8102e', 900);
    ctx.fillStyle = 'rgba(27,16,53,.25)'; for (let i = 0; i < 9; i++) { ctx.fillRect(-270, -20 + i * 40, 250, 14); ctx.fillRect(20, -20 + i * 40, 250, 14); }
    ctx.restore();
  }
  function ransomNote(x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(.08); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-260, -160); ctx.lineTo(250, -170); ctx.lineTo(262, 150); ctx.lineTo(-250, 160); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    const word = (w, yy, size) => { let xx = -(w.length * size * .62) / 2; for (const ch of w) { const bg = ['#ffd400', '#7fd8ff', '#ff9ab0', '#c9f27a', '#ffffff'][(ch.charCodeAt(0) + w.length) % 5]; ctx.save(); ctx.translate(xx + size * .3, yy); ctx.rotate(((ch.charCodeAt(0) % 7) - 3) * .05); ctx.fillStyle = bg; ctx.fillRect(-size * .3, -size * .48, size * .6, size * .9); txt(ch, 0, 2, size * .7, OUT, 900); ctx.restore(); xx += size * .62; } };
    word('£15,000', -50, 96); word('OR ELSE', 80, 70);
    ctx.restore();
  }
  function hedge(x0, x1) {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    for (let x = x0; x <= x1; x += 90) { ctx.beginPath(); ctx.arc(x, 1300 - ((x * 7) % 40), 90, 0, Math.PI * 2); ctx.fillStyle = (x / 90) % 2 ? '#2f8f4a' : '#287a40'; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(x0 - 90, 1300, x1 - x0 + 180, 100); ctx.fillStyle = '#287a40'; ctx.fill();
  }
  function lamp(x) {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.rect(x - 12, 700, 24, 700); ctx.fillStyle = '#2b2f3a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - 50, 640, 100, 80, 14); ctx.fillStyle = '#ffe9a8'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha = .18; ctx.beginPath(); ctx.moveTo(x - 50, 720); ctx.lineTo(x - 260, 1400); ctx.lineTo(x + 260, 1400); ctx.lineTo(x + 50, 720); ctx.fillStyle = '#ffe9a8'; ctx.fill(); ctx.restore();
  }
  function bundle(x, y, open, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.roundRect(-70, -60, 140, 60, 10); ctx.fillStyle = '#e8e1cf'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = 'rgba(27,16,53,.3)'; for (let i = 0; i < 3; i++) ctx.fillRect(-55, -48 + i * 16, 110, 6);
    ctx.beginPath(); ctx.moveTo(-70, -30); ctx.lineTo(70, -30); ctx.lineWidth = 5; ctx.strokeStyle = '#8a6238'; ctx.stroke();
    ctx.restore();
  }
  const ST = { x: 0, y: 985, z: 1.25 };
  const dogAt = (lt, keys) => { let st = keys[0][1]; for (const [tt, k] of keys) if (lt >= tt) st = Object.assign({}, st, k); return st; };
  Object.assign(SHOTS, {
    pcold: { set: 'studio', noCaption: true, titleFast: true, bright: 1.05, cast: {}, title: ['A DOG SAVED', 'THE <span class="gold">WORLD CUP</span>'], titleSize: [110, 120],
      cam: [[0, { x: 0, y: 1110, z: 1.55 }], [1, { x: 0, y: 1110, z: 1.7 }]],
      draw2: (s, lt, d, t) => { window.drawJulesRimet(ctx, 165, 1400, 1.7, t); drawDog(-110, 1400, 1.75, { tongue: true, wag: true }, t); } },
    pserious: { set: 'studio', bright: 1, cast: {},
      cam: [[0, { x: -40, y: 1150, z: 1.9 }], [1, { x: -40, y: 1150, z: 2.15 }]],
      draw2: (s, lt, d, t) => { window.drawJulesRimet(ctx, 150, 1400, 1.5, t); drawDog(-110, 1400, 1.5, { tongue: lt > d * .4, tilt: true }, t); ctx.save(); ctx.translate(-40, 1010); ctx.scale(.5, .5); stamp('TRUE STORY', 0, 0, eo(P(lt, d * .45, d * .45 + .3))); ctx.restore(); } },
    pexhibit: { set: 'studio', tag: 'MARCH 1966 · LONDON', bright: 1, cast: { mike: { x: -340 }, jay: { x: 360 } },
      cam: [[0, ST], [1, { x: 0, y: 990, z: 1.32 }]],
      acts: { mike: [[0, { e: 'happy', m: { lookX: 1 } }]], jay: [[0, { e: 'surprised', m: { lookX: -1 } }]] },
      draw2: (s, lt, d, t) => { glassCase(0, true, t); ctx.beginPath(); ctx.roundRect(-260, 610, 520, 90, 14); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#e0b84a'; ctx.stroke(); txt('WORLD CUP EXHIBITION', 0, 657, 40, '#fff', 900); } },
    pstolen: { set: 'studio', bright: .75, cast: {},
      cam: [[0, ST], [1, { x: 0, y: 990, z: 1.3 }]],
      draw2: (s, lt, d, t) => {
        const gone = lt > d * .35;
        glassCase(0, !gone, t);
        if (lt < d * .55) { const tx = lerp(-60, 900, eio(P(lt, d * .3, d * .55))); silhouette(Object.assign({}, CH.thief, { x: tx, y: GROUND, scale: 1 }), Puppet.stateAt([[0, { e: 'smirk', p: 'holdCashUp', propR: 'cup', m: { walk: 1 } }]], lt, d), t, '#ff5a4f'); }
        stamp('STOLEN!', 0, 820, eo(P(lt, d * .5, d * .5 + .3)));
      } },
    pnews: { set: 'studio', bright: .9, cast: {},
      cam: [[0, STUDIO], [1, { x: 540, y: 960, z: 1.04 }]],
      draw: (s, lt, d, t) => { const r = cue('ransom', .5); newspaper(540, 900, eb(P(lt, .1, .7)) * (1 - P(lt, r - .2, r)), t); ransomNote(540, 900, eb(P(lt, r, r + .4))); } },
    phandover: { set: 'street', bright: .7, cast: { police: { x: -150 }, thief: { x: 150 } },
      cam: [[0, ST], [1, { x: 0, y: 990, z: 1.3 }]],
      acts: { police: [[0, { e: 'focused', p: 'pointR', m: { lookX: 1 } }], [.3, { e: 'confident', p: 'takeR', m: { lookX: 1 } }]], thief: [[0, { e: 'shock', p: 'cheer', m: { lookX: -1 } }], [.5, { e: 'despair', p: 'cheer' }]] },
      draw2: (s, lt, d, t) => { lamp(-520); stamp('TROPHY STILL MISSING', 0, 760, eo(P(lt, cue('missing', .65), cue('missing', .65) + .3)), -.1); } },
    pwalk: { set: 'street', tag: 'ONE WEEK LATER', bright: .95, cast: { hero: { x: -200 } },
      cam: [[0, ST], [1, { x: 120, y: 990, z: 1.25 }]],
      move: { hero: [[0, -420], [1, 180]] },
      acts: { hero: [[0, { e: 'happy', m: { walk: 1, lookX: 1 } }]] },
      draw2: (s, lt, d, t) => { lamp(-620); const dx = lerp(-180, 420, lt / d); drawDog(dx, 1400, 1.4, { trot: true, tongue: true }, t); const k = eb(P(lt, cue('name', .75), cue('name', .75) + .35)); if (k > 0) { ctx.save(); ctx.translate(dx + 40, 1080); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-150, -46, 300, 92, 46); ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); txt('PICKLES', 0, 4, 56, OUT, 900); ctx.restore(); } } },
    psniff: { set: 'street', bright: .9, cast: { hero: { x: -260 } },
      cam: [[0, { x: 150, y: 1000, z: 1.3 }], [1, { x: 260, y: 1050, z: 1.6 }]],
      acts: { hero: [[0, { e: 'surprised', m: { lookX: 1 } }]] },
      draw2: (s, lt, d, t) => { hedge(380, 920); const pk = cue('pkg', .55); if (lt > pk) bundle(470, 1400, false, t); drawDog(250, 1400, 1.4, { sniff: true, wagFast: true }, t); const k = eb(P(lt, pk, pk + .3)); if (k > 0) txt('!', 470, 1180, 140 * k, '#ffd400', 900, 'center', 14); } },
    popen: { set: 'street', bright: 1, cast: { hero: { x: 100 } },
      cam: [[0, { x: 120, y: 1040, z: 1.5 }], [1, { x: 120, y: 1060, z: 1.65 }]],
      acts: { hero: [[0, { e: 'focused', p: 'takeR', m: { lookY: .6 } }], ['find', .6, { e: 'shock', p: 'holdCashUp', propR: 'cup', m: { lookY: 0 } }], ['find', .75, { e: 'ecstatic', p: 'holdCashUp', propR: 'cup', m: { jump: .4 } }]] },
      draw2: (s, lt, d, t) => { hedge(500, 900); const f = cue('find', .6); if (lt < f) bundle(330, 1250, false, t); drawDog(-180, 1400, 1.4, { tongue: lt > f, jump: lt > f + .3, wagFast: lt > f }, t);
        const k = P(lt, f, f + .5); if (k > 0) { ctx.save(); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(270, 900, 120 + k * 500, 0, Math.PI * 2); ctx.fillStyle = '#fff6c0'; ctx.fill(); ctx.restore(); } } },
    pwembley: { set: 'pitch', tag: '30 JULY 1966 · WEMBLEY', bright: 1.1,
      cuts: [pitchCut({ at: 0, cam: [[0, { x: -60, y: 930, z: 1.2 }], [1, { x: -60, y: 930, z: 1.3 }]], conf: 1, cast: { moore: { x: -60, scale: .85 } }, score: 'ENG 4 – 2 FRG', label: 'WORLD CHAMPIONS!',
        acts: { moore: [[0, { e: 'ecstatic', p: 'holdCashUp', propR: 'cup', m: { jump: .3 } }]] } })] },
    pparty: { set: 'studio', bright: 1.1, conf: 1, cast: {},
      cam: [[0, { x: 0, y: 1080, z: 1.4 }], [1, { x: 0, y: 1080, z: 1.5 }]],
      draw2: (s, lt, d, t) => {
        ctx.beginPath(); ctx.roundRect(-240, 1300, 480, 100, 12); ctx.fillStyle = '#e0b84a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
        drawDog(0, 1300, 1.5, { tongue: true, bow: lt > cue('party', .75), medal: lt > cue('medal', .3), wag: true }, t);
        [['MEDAL', 'medal', .3, -260], ['MOVIE ROLE', 'movie', .5, 0], ['PARTY INVITE', 'party', .75, 260]].forEach(([l, n, df, x]) => { const k = eb(P(lt, cue(n, df), cue(n, df) + .35)); if (k > 0) { ctx.save(); ctx.translate(x, 820); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-125, -40, 250, 80, 40); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt(l, 0, 4, 34, OUT, 900); ctx.restore(); } });
      } },
    pend: { set: 'street', bright: 1, cast: { hero: { x: -200 } }, title: ['FOLLOW FOR MORE', '<span class="gold">FOOTBALL STORIES</span>'], titleSize: [80, 92], titleAt: 'follow',
      cam: [[0, ST], [1, { x: 0, y: 990, z: 1.32 }]],
      acts: { hero: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }]] },
      draw2: (s, lt, d, t) => { lamp(-620); drawDog(130, 1400, 1.5, { tongue: true, wag: true }, t); window.drawJulesRimet(ctx, 330, 1400, 1.2, t); } }
  });


  // ---------- flat daylight style ("Why it sucks being a ...") ----------
  Object.assign(CH, {
    max:     { skin: '#f0c19a', shirt: '#2fbf71', trim: '#111', number: '1', pants: '#1f2236', shoes: '#111', hair: 'spiky', hairColor: '#4a2a14', gloves: '#ff8c1a', bw: 1, blinkPh: .4 },
    kidR:    { skin: '#ffd9b8', shirt: '#e8364f', trim: '#fff', number: '9', pants: '#fff', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: .95, blinkPh: 1.1 },
    kidY:    { skin: '#8a5a3c', shirt: '#ffd400', trim: '#111', number: '10', pants: '#111', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: .95, blinkPh: 2.0 },
    kidB:    { skin: '#e8b08a', shirt: '#1f6fe0', trim: '#fff', number: '7', pants: '#fff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: .95, blinkPh: .7 },
    coach:   { skin: '#e8b08a', shirt: '#1c2c5b', trim: '#ffd400', pants: '#1c2c5b', shoes: '#111', hair: 'cap', capColor: '#1c2c5b', hairColor: '#3a2414', stubble: true, bw: 1.2, blinkPh: 1.6 },
    dad:     { skin: '#f0c19a', shirt: '#5a6a8a', trim: '#fff', pants: '#2b2f4a', shoes: '#111', hair: 'short', hairColor: '#4a2a14', beard: false, stubble: true, bw: 1.1, blinkPh: 2.4 },
    striker: Object.assign({}, CH.striker || {}, { skin: '#ffd9b8', shirt: '#1f6fe0', trim: '#fff', number: '9', pants: '#fff', shoes: '#111', hair: 'slick', hairColor: '#e0c060', bw: 1, blinkPh: 2.2 }),
    opp:     { skin: '#c98d63', shirt: '#e8364f', trim: '#fff', number: '11', pants: '#e8364f', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: 1.3 }
  });
  const R7 = (seed) => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  function skyDay(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#4fbaf5'); g.addColorStop(1, '#bfe8ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(900, 330, 70, 0, Math.PI * 2); ctx.fillStyle = '#ffe14d'; ctx.fill();
    ctx.fillStyle = '#fff';
    [[120, 250, 1], [520, 180, 1.2], [760, 420, .9], [300, 520, .8]].forEach(([x, y, k], i) => { const xx = ((x + t * 12 * (1 + i * .3)) % 1300) - 100; ctx.save(); ctx.translate(xx, y); ctx.scale(k, k); for (const [cx, cy, r] of [[0, 0, 40], [45, -18, 50], [95, 0, 40], [48, 14, 42]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); });
  }
  function stripes(top, c1, c2) {
    ctx.fillStyle = c1; ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = c2; for (let i = 0; i < 12; i++) { ctx.beginPath(); const x0 = i * 180 - 540, x1 = x0 + 90; ctx.moveTo(540 + (x0 - 540) * .35, top); ctx.lineTo(540 + (x1 - 540) * .35, top); ctx.lineTo(540 + (x1 - 540) * 2.2, H); ctx.lineTo(540 + (x0 - 540) * 2.2, H); ctx.closePath(); ctx.fill(); }
  }
  function birds(t, y0) { ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = ((t * (60 + i * 12) + i * 300) % (W + 200)) - 100, y = y0 + i * 40 + Math.sin(t * 2 + i) * 12, f = Math.sin(t * 9 + i) * 8; ctx.beginPath(); ctx.moveTo(x - 16, y - f); ctx.quadraticCurveTo(x - 6, y - 8, x, y); ctx.quadraticCurveTo(x + 6, y - 8, x + 16, y - f); ctx.stroke(); } }
  function blimp(t) {
    const x = ((t * 45) % (W + 700)) - 350, y = 420 + Math.sin(t * .8) * 8;
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 55, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-140, -10); ctx.lineTo(-190, -50); ctx.lineTo(-190, 40); ctx.lineTo(-140, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-40, 50, 80, 26, 8); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.stroke();
    txt('FOOTBALLPAGE', 0, 2, 26, OUT, 900); ctx.restore();
  }
  function bgPark(t) {
    skyDay(t); birds(t, 230);
    ctx.fillStyle = '#7fd36a'; ctx.fillRect(0, 900, W, 140);
    const r = R7(5); for (let x = -40; x < W + 60; x += 70) { const h = 70 + r() * 50; ctx.fillStyle = '#5b3a24'; ctx.fillRect(x - 6, 920 - 10, 12, 40); ctx.beginPath(); ctx.arc(x, 900 - h * .3, h * .55, 0, Math.PI * 2); ctx.fillStyle = r() < .5 ? '#3f9a46' : '#358a3d'; ctx.fill(); }
    // spectators on the touchline (parents, a dog), bobbing
    const r2 = R7(8), cols = ['#e8364f', '#1f6fe0', '#ffd400', '#2fae9a', '#c96a9a', '#5a6a8a'];
    for (let i = 0; i < 16; i++) { const x = 30 + i * 66 + r2() * 20, b = Math.sin(t * 3 + i) * 3, cheer = Math.sin(t * 1.3 + i * .8) > .85;
      ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.roundRect(x - 14, 990 + b, 28, 40, 8); ctx.fill();
      ctx.fillStyle = ['#ffd9b8', '#c98d63', '#e8b08a', '#8a5a3c'][i % 4]; ctx.beginPath(); ctx.arc(x, 980 + b, 11, 0, Math.PI * 2); ctx.fill();
      if (cheer) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 12, 995 + b); ctx.lineTo(x - 18, 968 + b); ctx.moveTo(x + 12, 995 + b); ctx.lineTo(x + 18, 968 + b); ctx.stroke(); } }
    const dx = ((t * 80) % (W + 200)) - 100; ctx.fillStyle = '#c98a3c'; ctx.beginPath(); ctx.ellipse(dx, 1022, 22, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(dx + 20, 1012, 9, 0, Math.PI * 2); ctx.fill();
    // little goal + cones + ball bag far side
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(880, 1040); ctx.lineTo(880, 990); ctx.lineTo(1010, 990); ctx.lineTo(1010, 1040); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.6)'; for (let x = 890; x < 1010; x += 12) { ctx.beginPath(); ctx.moveTo(x, 990); ctx.lineTo(x, 1040); ctx.stroke(); }
    ctx.fillStyle = '#e8f5e0'; ctx.fillRect(0, 1036, W, 6);
    stripes(1040, '#4caf50', '#43a047');
    for (const x of [90, 170, 250]) { ctx.beginPath(); ctx.moveTo(x - 14, 1080); ctx.lineTo(x, 1052); ctx.lineTo(x + 14, 1080); ctx.closePath(); ctx.fillStyle = '#ff8c1a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  function crowdBand(top, bot, night) {
    const t = TNOW;
    // roof + trusses
    ctx.fillStyle = night ? '#0b0f24' : '#3a4566'; ctx.fillRect(0, top - 70, W, 70);
    ctx.strokeStyle = night ? '#1e2440' : '#56628a'; ctx.lineWidth = 6; for (let x = 0; x < W + 60; x += 90) { ctx.beginPath(); ctx.moveTo(x, top - 70); ctx.lineTo(x + 45, top); ctx.lineTo(x + 90, top - 70); ctx.stroke(); }
    ctx.fillStyle = night ? '#141a36' : '#2b3a6b'; ctx.fillRect(0, top, W, bot - top);
    const r = R7(11), pal = night ? ((spec && spec.nightCrowd) || ['#3a4a8a', '#6a7ab0', '#8a3040', '#c9c9d9']) : ((spec && CUR && CUR.sh && CUR.sh.clubCrowd && spec.flatCrowd) || ['#e8364f', '#1f6fe0', '#ffd400', '#ffffff', '#ff8c1a', '#2fbf71']);
    const wave = ((t * 420) % (W + 500)) - 250;           // Mexican wave sweeping across
    let row = 0;
    for (let y = top + 18; y < bot - 10; y += 26, row++) for (let x = (row % 2) * 11; x < W; x += 22) {
      const c = pal[Math.floor(r() * pal.length)], ph = r() * 6.28, up = Math.max(0, 1 - Math.abs(x - wave) / 90);
      const b = Math.sin(t * 4 + ph) * 1.6 - up * 9;
      ctx.fillStyle = c; ctx.fillRect(x, y + b, 14, 16);
      ctx.fillStyle = night ? '#8a7a6a' : '#f0c19a'; ctx.beginPath(); ctx.arc(x + 7, y - 4 + b, 6, 0, Math.PI * 2); ctx.fill();
      if (up > .4) { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 1, y + b); ctx.lineTo(x - 2, y - 14 + b); ctx.moveTo(x + 13, y + b); ctx.lineTo(x + 16, y - 14 + b); ctx.stroke(); }
    }
    // waving flags + held-up scarves
    const fr = R7(4);
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 120 + fr() * 40, y = top + 40 + fr() * (bot - top - 120), c1 = pal[i % pal.length], c2 = pal[(i + 2) % pal.length];
      if (i % 3 === 2) { ctx.strokeStyle = c1; ctx.lineWidth = 7; ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(x - 40 + k * 10, y + Math.sin(t * 5 + k * .7 + i) * 4); ctx.stroke(); continue; }
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x, y - 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 40);
      for (let k = 0; k <= 6; k++) ctx.lineTo(x + k * 10, y - 40 + Math.sin(t * 6 + k * .9 + i) * 5);
      for (let k = 6; k >= 0; k--) ctx.lineTo(x + k * 10, y - 10 + Math.sin(t * 6 + k * .9 + i) * 5);
      ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.stroke();
    }
    // camera flashes in the crowd
    const fl = R7(Math.floor(t * 6)); for (let i = 0; i < 3; i++) if (fl() < .5) { const x = fl() * W, y = top + fl() * (bot - top); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 5 + fl() * 4, 0, Math.PI * 2); ctx.fill(); }
  }
  function adStrip(y) {
    const t = TNOW, msgs = ['FOOTBALLPAGE.TV', '#WHYITSUCKS', (spec && spec.adText) || 'FOLLOW FOR MORE', 'TAG A FRIEND 👇'];
    ctx.fillStyle = '#0d1126'; ctx.fillRect(0, y, W, 56);
    const off = (t * 160) % 1600;
    for (let k = -1; k < 3; k++) { const x0 = k * 1600 - off; msgs.forEach((m, i) => { const x = x0 + i * 400, on = (Math.floor(t * 2) + i) % 2; ctx.fillStyle = on ? '#ffd400' : '#1f6fe0'; ctx.fillRect(x + 8, y + 8, 384, 40); txt(m, x + 200, y + 29, 24, on ? '#0d1126' : '#ffffff', 900); }); }
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < W; x += 6) ctx.fillRect(x, y, 2, 56);
  }
  function pitchside(t, night) {
    // photographers + steward along the touchline, corner flag
    for (const [x, flip] of [[70, 1], [1000, -1]]) { const y = 1215; ctx.fillStyle = night ? '#2b2f3a' : '#3a3f52'; ctx.beginPath(); ctx.roundRect(x - 18, y - 40, 36, 44, 8); ctx.fill(); ctx.fillStyle = '#f0c19a'; ctx.beginPath(); ctx.arc(x, y - 52, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(x + flip * 6, y - 60, flip * 26, 16); ctx.fillRect(x + flip * 30, y - 58, flip * 14, 12);
      if (Math.sin(t * 2.3 + x) > .96) { ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x + flip * 44, y - 52, 16, 0, Math.PI * 2); ctx.fill(); } }
    const cx = 1050, cy = 1260; ctx.strokeStyle = '#ddd'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 70); for (let k = 0; k <= 4; k++) ctx.lineTo(cx - k * 9, cy - 70 + Math.sin(t * 6 + k) * 4); for (let k = 4; k >= 0; k--) ctx.lineTo(cx - k * 9, cy - 46 + Math.sin(t * 6 + k) * 4); ctx.closePath(); ctx.fillStyle = '#ffd400'; ctx.fill();
  }
  function bgStadium(t, night) {
    if (night) { const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#060a1e'); g.addColorStop(1, '#16204a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sr = R7(17); ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) { const x = sr() * W, y = sr() * 600, tw = .5 + .5 * Math.sin(t * 3 + i); ctx.globalAlpha = tw; ctx.fillRect(x, y, 3, 3); } ctx.globalAlpha = 1;
      for (const x of [140, 940]) { ctx.fillStyle = '#2b2f3a'; ctx.fillRect(x - 6, 260, 12, 300); ctx.fillStyle = '#fff8d0'; ctx.fillRect(x - 70, 220, 140, 50); ctx.save(); ctx.globalAlpha = .12 + .03 * Math.sin(t * 2 + x); ctx.beginPath(); ctx.moveTo(x - 70, 270); ctx.lineTo(x - 300, 1500); ctx.lineTo(x + 300, 1500); ctx.lineTo(x + 70, 270); ctx.fillStyle = '#fff8d0'; ctx.fill(); ctx.restore(); }
    } else { skyDay(t); blimp(t); birds(t, 260);
      for (const x of [110, 970]) { ctx.fillStyle = '#56628a'; ctx.fillRect(x - 6, 470, 12, 200); ctx.fillStyle = '#e8eefc'; ctx.fillRect(x - 55, 440, 110, 40); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeRect(x - 55, 440, 110, 40); } }
    crowdBand(720, 1100, night); adStrip(1100);
    stripes(1156, night ? '#2e8f45' : '#4caf50', night ? '#29803e' : '#43a047');
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 1180, W, 5);
    // pitch markings for depth: centre circle + halfway line, sprinkler mist in daylight
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 1720, 420, 150, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(540, 1185); ctx.lineTo(540, H); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(540, 1720, 14, 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    pitchside(t, night);
  }
  function bgCar(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#ffd08a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c96a5a'; [[60, 760, 140], [220, 700, 120], [360, 800, 160], [560, 720, 130], [720, 780, 150], [900, 690, 140]].forEach(([x, y, w]) => ctx.fillRect(x, y, w, 1300 - y));
    ctx.fillStyle = '#4a4f62'; ctx.fillRect(0, 1300, W, H - 1300);
    ctx.fillStyle = '#ffffff'; for (let x = -((t * 400) % 200); x < W; x += 200) ctx.fillRect(x, 1560, 100, 14);
  }
  function car(x, y) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-400, 120); ctx.lineTo(-400, -20); ctx.quadraticCurveTo(-380, -60, -300, -70); ctx.lineTo(-230, -230); ctx.quadraticCurveTo(-215, -260, -170, -260); ctx.lineTo(230, -260); ctx.quadraticCurveTo(270, -260, 290, -220); ctx.lineTo(340, -70); ctx.quadraticCurveTo(400, -60, 400, 0); ctx.lineTo(400, 120); ctx.closePath();
    const bodyPath = new Path2D(); bodyPath.moveTo(-400, 120); bodyPath.lineTo(-400, -60); bodyPath.lineTo(400, -60); bodyPath.lineTo(400, 120); bodyPath.closePath();
    ctx.fillStyle = '#2f6fd6'; ctx.fill(bodyPath);
    ctx.beginPath(); ctx.moveTo(-300, -70); ctx.lineTo(-230, -230); ctx.quadraticCurveTo(-215, -260, -170, -260); ctx.lineTo(230, -260); ctx.quadraticCurveTo(270, -260, 290, -220); ctx.lineTo(340, -70); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -255); ctx.lineTo(10, -65); ctx.lineWidth = 14; ctx.stroke(); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-400, -70, 800, 190, 40); ctx.fillStyle = '#2f6fd6'; ctx.fill(); ctx.stroke();
    for (const wx of [-240, 240]) { ctx.beginPath(); ctx.arc(wx, 120, 70, 0, Math.PI * 2); ctx.fillStyle = '#2b2f3a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(wx, 120, 28, 0, Math.PI * 2); ctx.fillStyle = '#c9ced8'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function bgDark(t) {
    ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .28; ctx.beginPath(); ctx.moveTo(470, 0); ctx.lineTo(610, 0); ctx.lineTo(860, 1550); ctx.lineTo(220, 1550); ctx.closePath(); ctx.fillStyle = '#ffe9a8'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(540, 1490, 330, 60, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,233,168,.25)'; ctx.fill();
    [[110, 700], [230, 980], [130, 1250], [930, 760], [850, 1040], [960, 1300], [300, 520], [780, 500]].forEach(([x, y], i) => { const bl = ((t + i * .7) % 3.1) < .15 ? .1 : 1; for (const dx of [-16, 16]) { ctx.beginPath(); ctx.ellipse(x + dx, y, 12, 16 * bl, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(x + dx + 3, y + 2, 5 * bl, 0, Math.PI * 2); ctx.fillStyle = '#05060f'; ctx.fill(); } });
  }
  function bgPurple(t) {
    ctx.fillStyle = '#3b2a8a'; ctx.fillRect(0, 0, W, H);
    const r = R7(3); for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(r() * W, r() * H, 6 + r() * 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,90,110,.6)'; ctx.fill(); }
  }
  function bubble(x, y, textv, k = 1, tailDx = -30) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.font = '900 40px Inter Display'; const w = ctx.measureText(textv).width + 50;
    ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 84, 24); ctx.moveTo(tailDx - 16, 32); ctx.lineTo(tailDx, 70); ctx.lineTo(tailDx + 18, 32);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    txt(textv, 0, -6, 40, OUT, 900); ctx.restore();
  }
  function statCard(x, y, title, rows, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const h = 90 + rows.length * 62;
    ctx.beginPath(); ctx.roundRect(-210, 0, 420, h, 22); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    txt(title, 0, 48, 36, OUT, 900);
    rows.forEach(([l, v, ok], i) => { const yy = 110 + i * 62; ctx.beginPath(); ctx.arc(-160, yy, 20, 0, Math.PI * 2); ctx.fillStyle = ok ? '#2fbf71' : '#e8364f'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); txt(ok ? '✓' : '✗', -160, yy + 2, 26, '#fff', 900); txt(l, -120, yy, 34, OUT, 800, 'left'); txt(String(v), 180, yy, 38, OUT, 900, 'right'); });
    ctx.restore();
  }
  function pill(x, y, textv, k, bg = '#ffd400', fg = OUT, size = 44) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${size}px Inter Display`; const w = ctx.measureText(textv).width + 60;
    ctx.beginPath(); ctx.roundRect(-w / 2, -size * .9, w, size * 1.8, size * .9); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); txt(textv, 0, 3, size, fg, 900); ctx.restore();
  }
  function phone(x, y, k, comments, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-190, -330, 380, 660, 46); ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.beginPath(); ctx.roundRect(-170, -300, 340, 600, 30); ctx.fillStyle = '#fff'; ctx.fill();
    txt('COMMENTS', 0, -260, 30, OUT, 900);
    comments.forEach(([u, c, at], i) => { if (t < at) return; const yy = -190 + i * 110; ctx.beginPath(); ctx.arc(-130, yy, 22, 0, Math.PI * 2); ctx.fillStyle = ['#e8364f', '#1f6fe0', '#ffd400', '#2fbf71'][i % 4]; ctx.fill(); txt(u, -96, yy - 16, 22, '#6b6b80', 700, 'left'); txt(c, -96, yy + 14, 28, OUT, 900, 'left'); });
    ctx.restore();
  }
  function headline(x, y, k, title, line) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(.06); ctx.scale(k, k);
    ctx.beginPath(); ctx.rect(-230, -300, 460, 600); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    txt('THE DAILY GOAL', 0, -250, 34, OUT, 900); ctx.fillStyle = OUT; ctx.fillRect(-200, -222, 400, 5);
    txt(title, 0, -160, title.length > 11 ? 50 : 62, '#c8102e', 900); txt(line, 0, -90, 30, OUT, 800);
    ctx.beginPath(); ctx.rect(-180, -40, 360, 260); ctx.fillStyle = '#cfd6e0'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  function rain(t) { ctx.strokeStyle = 'rgba(200,220,255,.55)'; ctx.lineWidth = 3; const r = R7(9); for (let i = 0; i < 120; i++) { const x = r() * W, y = ((r() * H + t * 1400) % H); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 36); ctx.stroke(); } }
  const FC = { x: 0, y: 900, z: 1 };
  const int3 = () => Math.round(1400 - 1.4 * 553 * .8);
  let CASTX = {};
  const castXNow = n => CASTX[n] != null ? CASTX[n] : 0;
  const kidPark = (age) => ({ 6: .62, 8: .7, 11: .8, 13: .86, 15: .94, 17: 1 })[age];
  const keeperGoal = (xL, xR, top) => { ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(xL, GROUND); ctx.lineTo(xL, top); ctx.lineTo(xR, top); ctx.lineTo(xR, GROUND); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.6)'; for (let x = xL + 25; x < xR; x += 30) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, GROUND); ctx.stroke(); } for (let y = top + 25; y < GROUND; y += 30) { ctx.beginPath(); ctx.moveTo(xL, y); ctx.lineTo(xR, y); ctx.stroke(); } };
  Object.assign(SHOTS, {
    whook: { set: 'flat', flat: (t) => bgStadium(t, false), noCaption: false, titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING A', '<span class="box">GOALKEEPER</span>'], titleSize: [70, 104],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { striker: { x: 260, scale: .55, y: 1180 }, max: { x: -40, scale: 1 } },
      acts: { max: [[0, { e: 'despair', p: 'idle' }]], striker: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] } },
    wsix: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -320, scale: .62 }, kidY: { x: -60, scale: .62 }, kidB: { x: 200, scale: .62 }, max: { x: 400, scale: .62 }, coach: { x: 420, scale: 1 } },
      move: { max: [[0, 420], ['coach', .62, 420], [1, -360]] },
      acts: { kidR: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]], kidY: [[0, { e: 'happy', p: 'fistPumpR', handR: 'fist', m: { jump: .4 } }]], kidB: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]],
              max: [[0, { e: 'neutral', p: 'idle', m: { walk: .5 } }], ['coach', .62, { e: 'surprised', m: { walk: 1, lookX: -1 } }]], coach: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }], ['coach', .62, { e: 'focused', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt, t) => { const k = eb(P(lt, .3, .6)); bubble(-320, 820, 'I SCORE!', k); bubble(-40, 760, 'ME! ME!', eb(P(lt, .5, .8))); bubble(220, 830, 'STRIKER!', eb(P(lt, .7, 1))); const c = cue('coach', .62); pill(210, 690, '⬅ GOALKEEPER', eb(P(lt, c + .3, c + .6)), '#fff'); }, castOrder: ['coach', 'kidR', 'kidY', 'kidB', 'max'], hideCast: { coach: [0, .55] } },
    weight: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235, bright: .9,
      cam: [[0, FC], [1, { x: 0, y: 920, z: 1.1 }]], cast: { max: { x: 0, scale: .7 } },
      acts: { max: [[0, { e: 'neutral', p: 'crossed', m: { tremble: .4 } }], [.5, { e: 'worried', p: 'crossed', m: { tremble: 1 } }]] },
      back: () => keeperGoal(-520, 520, 858),
      extra: (lt, t) => { pill(330, 720, '40:00', eb(P(lt, .2, .5)), '#fff'); const k = P(lt, .4, .7); if (k > 0) { ctx.save(); ctx.globalAlpha = .7 * (0.5 + .5 * Math.sin(t * 3)); ctx.beginPath(); ctx.arc(70, 990 - (t * 20 % 30), 22, 0, Math.PI * 2); ctx.arc(95, 975 - (t * 20 % 30), 16, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); } } },
    wcar: { set: 'flat', flat: bgCar, age: 'AFTER THE GAME', captionTop: 1650,
      cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, max: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'happy', m: { lookX: 1 } }]], max: [[0, { e: 'neutral', m: { lookX: -1 } }], ['twice', .7, { e: 'despair', m: { lookX: 0 } }]] },
      front: (lt, t) => { car(20, 1330); bubble(-160, 800, 'DID YOU SAVE ANYTHING?', eb(P(lt, .2, .5)), 40); statCard(300, 400, 'YOUR GAME', [['TOUCHES', 2, false]], eb(P(lt, cue('twice', .7), cue('twice', .7) + .4))); } },
    weleven: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 11', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { max: { x: -300, scale: .8 }, opp: { x: 360, scale: .8 } },
      back: () => keeperGoal(-960, 360, 780),
      ball: () => { const D = CUR.duration; return saveSeq([D * .15, D * .3, D * .45]).ball.concat([[D * .58, 300, 1385], [D * .66, -360, 1150, 60], [D * .9, -400, 1385, 20]]); },
      acts: () => { const D = CUR.duration, sq = saveSeq([D * .15, D * .3, D * .45]); return { max: sq.acts.map(([tt, k]) => [tt / D, k]).concat([[.6, { e: 'shock', po: DIVE_R, m: { dy: -40 } }], [.75, { e: 'despair', p: 'handsOnHead', po: {}, m: { dy: 0 } }]]), opp: [[0, { e: 'focused', po: KICK, m: { lookX: -1 } }], [.7, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .6 } }]] }; },
      extra: (lt, t) => { const D = CUR.duration, n = Math.min(10, Math.floor(P(lt, 0, D * .5) * 10.99)); statCard(260, 330, 'YOUR GAME', [['SAVES', n, true], ['RESULT', lt > D * .66 ? '0-1' : '0-0', lt <= D * .66]], 1); } },
    weyes: { set: 'flat', flat: bgDark, captionTop: 1650, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { max: { x: 0, scale: .8 } },
      acts: { max: [[0, { e: 'worried', p: 'nervous', m: { tremble: .4 } }]] }, extra: (lt) => pill(0, 640, 'EVERYONE LOOKS AT YOU', eb(P(lt, .2, .5)), '#e8364f', '#fff', 40) },
    wface: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 13', captionTop: 1235,
      cam: [[0, FC], [1, { x: -120, y: 930, z: 1.15 }]], cast: { max: { x: -200, scale: .86 }, kidR: { x: 300, scale: .8 }, kidB: { x: 480, scale: .8 } },
      back: () => keeperGoal(-880, 480, 734),
      ball: () => { const f = cue('face', .45); return [[0, 330, 1385], [f - .35, 330, 1385], [f, -200, 1400 - 470 * .86, 30], [f + .5, 200, 1385, 140]]; },
      acts: () => { const f = cue('face', .45), D = CUR.duration; return { max: [[0, { e: 'focused', po: KP }], [f / D, { e: 'shock', squint: 1, po: { lean: -12 }, ex: { squint: 1 } }], [(f + .5) / D, { e: 'despair', p: 'idle', po: {}, m: { tremble: .4 } }]], kidR: [[0, { e: 'focused', po: KICK, m: { lookX: -1 } }], [(f + .4) / D, { e: 'laugh', p: 'bellyLaugh', po: {}, m: { laugh: 1 } }]], kidB: [[0, { e: 'neutral', m: { lookX: -1 } }], [(f + .45) / D, { e: 'laugh', p: 'pointL', m: { laugh: 1, lookX: -1 } }]] }; },
      extra: (lt, t) => { const f = cue('face', .45); impact(-200, 1400 - 465 * .86, t, lt > f ? eb(P(lt, f, f + .2)) * (1 - P(lt, f + .8, f + 1.1)) : 0); pill(-200, 720, 'IT COUNTS AS A SAVE ✓', eb(P(lt, f + .6, f + .9)), '#2fbf71', '#fff', 36); } },
    wrain: { set: 'flat', flat: (t) => { bgStadium(t, true); }, age: 'AGE 15', captionTop: 1235, bright: .8,
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.05 }]], cast: { kidR: { x: 300, scale: .5, y: 1200 }, kidY: { x: 430, scale: .5, y: 1200 }, kidB: { x: 360, scale: .5, y: 1190 }, max: { x: -180, scale: .94 } },
      acts: { kidR: [[0, { e: 'happy', m: { walk: 1 } }]], kidY: [[0, { e: 'happy', m: { walk: 1 } }]], kidB: [[0, { e: 'ecstatic', p: 'cheer' }]], max: [[0, { e: 'focused', po: { lA: 160, lE: 10, rA: 160, rE: 10 } }], [.5, { e: 'focused', po: DIVE_L, m: { dy: -40 } }], [.7, { e: 'focused', po: { lA: 160, lE: 10, rA: 160, rE: 10 }, m: { dy: 0 } }]] },
      back: () => keeperGoal(-900, 540, 672),
      extra: (lt, t) => { rain(t); pill(-260, 700, 'ALONE', eb(P(lt, cue('alone', .8), cue('alone', .8) + .3)), '#fff'); statCard(300, 330, 'CROSSES', [['CAUGHT', Math.floor(P(lt, 0, CUR.duration) * 30), true]], 1); } },
    wslip: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 17', captionTop: 1235,
      cam: [[0, FC], [1, { x: -200, y: 930, z: 1.15 }]], cast: { max: { x: -300, scale: 1 }, opp: { x: 360, scale: .85 } },
      back: () => keeperGoal(-1000, 400, 625),
      ball: () => { const s1 = cue('slip', .65); return [[0, 400, 1385], [s1 - .9, 300, 1385], [s1, -300, 1385, 30], [s1 + .6, -460, 1385, 0]]; },
      acts: () => { const s1 = cue('slip', .65), D = CUR.duration; return { max: [[0, { e: 'confident', po: KP }], [(s1 - .3) / D, { e: 'focused', po: { lA: 60, lE: -40, rA: 60, rE: -40, lL: 20, rL: 20, lK: -30, rK: -30 } }], [s1 / D, { e: 'shock', po: { lA: 80, lE: 0, rA: 80, rE: 0 } }], [(s1 + .5) / D, { e: 'despair', p: 'handsOnHead', po: {} }]], opp: [[0, { e: 'neutral', m: { lookX: -1 } }], [(s1 + .5) / D, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]] }; },
      extra: (lt, t) => { const s1 = cue('slip', .65); scoreboard(lt < s1 + .5 ? 'HOME 1 – 0 AWAY' : 'HOME 1 – 1 AWAY', "90:00"); if (lt > s1 + .5) pill(300, 900, 'GOAL!', eb(P(lt, s1 + .5, s1 + .8)), '#e8364f', '#fff', 56); } },
    wname: { set: 'flat', flat: bgPurple, captionTop: 1650, cam: [[0, STUDIO], [1, STUDIO]], cast: {},
      draw: (s, lt, d, t) => { pill(540, 300, 'NOW EVERYONE KNOWS YOUR NAME', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); phone(330, 1000, eb(P(lt, .2, .5)), [['@fan_99', 'who is #1??', .5], ['@coach_k', 'bench him', 1.1], ['@ultra77', 'BUTTERFINGERS 😂', 1.7]], lt); headline(780, 1050, eb(P(lt, 1.2, 1.6)), 'BUTTERFINGERS!', 'Keeper drops it in 90th min'); } },
    whero: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { striker: { x: 0, scale: 1 } },
      acts: { striker: [[0, { e: 'confident', p: 'hips' }], ['one', .55, { e: 'ecstatic', p: 'cheer', m: { jump: .7 } }]] },
      extra: (lt, t) => { statCard(0, 330, 'STRIKER', [['MISSES', Math.min(10, Math.floor(P(lt, .1, cue('one', .55)) * 10.99)), false], ['GOALS', lt > cue('one', .55) ? 1 : 0, true]], 1); pill(0, 810, 'HERO 🏆', eb(P(lt, cue('hero', .8), cue('hero', .8) + .35)), '#2fbf71', '#fff', 56); } },
    wvillain: { set: 'flat', flat: bgDark, captionTop: 1650, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { max: { x: 0, scale: 1 } },
      acts: { max: [[0, { e: 'neutral', p: 'idle' }], ['drop', .5, { e: 'despair', p: 'handsOnHead', m: { tremble: .3 } }]] },
      extra: (lt, t) => { statCard(0, 330, 'GOALKEEPER', [['SAVES', Math.min(10, Math.floor(P(lt, .1, cue('drop', .5)) * 10.99)), true], ['MISTAKES', lt > cue('drop', .5) ? 1 : 0, false]], 1); pill(0, 810, 'VILLAIN', eb(P(lt, cue('villain', .8), cue('villain', .8) + .35)), '#e8364f', '#fff', 56); } },
    wtag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, conf: 0,
      cam: [[0, FC], [1, FC]], cast: { max: { x: -170, scale: 1 }, kidB: { x: 200, scale: 1 } },
      acts: { max: [[0, { e: 'surprised', m: { lookX: 1 } }], [.4, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 1 } }]], kidB: [[0, { e: 'happy', p: 'takeR', m: { lookX: -1 } }]] },
      extra: (lt, t) => { pill(0, 520, '@ TAG YOUR GOALKEEPER', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(240, 790, 'THANK YOU.', eb(P(lt, cue('thanks', .6), cue('thanks', .6) + .35)), -40); } }
  });


  // ---------- "Why it sucks being a defender" ----------
  Object.assign(CH, {
    leo:    { skin: '#c98d63', shirt: '#1f6fe0', trim: '#ffffff', number: '4', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.25, blinkPh: .5 },
    ref:    { skin: '#f0c19a', shirt: '#111111', trim: '#ffd400', pants: '#111111', shoes: '#111', hair: 'bald', hairColor: '#3a2414', bw: 1.1, blinkPh: 1.9 },
    winger: { skin: '#ffd9b8', shirt: '#e8364f', trim: '#fff', number: '7', pants: '#e8364f', shoes: '#111', hair: 'spiky', hairColor: '#e0c060', bw: .85, blinkPh: 2.6 }
  });
  const SLIDE = { lean: 62, lL: 75, lK: 0, rL: 10, rK: -60, lA: 120, lE: 20, rA: 40, rE: -30 };
  function speedLines(x, y, t, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k * .8; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const yy = y - 420 + i * 70, l = 120 + ((i * 53 + t * 900) % 160); ctx.beginPath(); ctx.moveTo(x + 80, yy); ctx.lineTo(x + 80 + l, yy); ctx.stroke(); } ctx.restore(); }
  function viewsPhone(x, y, k, lt, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-210, -380, 420, 760, 50); ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.beginPath(); ctx.roundRect(-188, -350, 376, 700, 34); ctx.fillStyle = '#0f0f14'; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-188, -350, 376, 470, 34); ctx.clip(); ctx.fillStyle = '#43a047'; ctx.fillRect(-190, -350, 380, 470);
    ctx.fillStyle = '#4caf50'; for (let i = -3; i < 4; i++) ctx.fillRect(i * 80, -350, 40, 470);
    const bx = -150 + ((lt * 260) % 300); ctx.beginPath(); ctx.arc(bx, 40, 16, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    txt('NUTMEG 😂', 0, -270, 46, '#fff', 900, 'center', 10); ctx.restore();
    const v = Math.round(lerp(0, 10000000, Math.pow(P(lt, .4, cue('views', 1.4) + .6), 2)));
    txt('👁 ' + v.toLocaleString('en-US'), 0, 190, 44, '#fff', 900);
    txt('views', 0, 240, 28, 'rgba(255,255,255,.6)', 700);
    txt('"bro got cooked 💀"', 0, 310, 28, '#ffd400', 800);
    ctx.restore();
  }
  Object.assign(SHOTS, {
    dhook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING A', '<span class="box">DEFENDER</span>'], titleSize: [70, 104],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { striker: { x: 270, scale: .55, y: 1180 }, leo: { x: -40, scale: 1 } },
      acts: { leo: [[0, { e: 'despair', p: 'crossed' }]], striker: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] } },
    dsix: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -330, scale: .58 }, kidY: { x: -120, scale: .58 }, leo: { x: 120, scale: .8 }, coach: { x: 400, scale: 1 } },
      acts: { kidR: [[0, { e: 'happy', p: 'cheer', m: { jump: .4 } }]], kidY: [[0, { e: 'happy', p: 'idle', m: { dance: .5 } }]], leo: [[0, { e: 'neutral', m: { lookX: 1 } }], ['coach', .6, { e: 'surprised', m: { lookX: 1 } }]], coach: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }], ['coach', .6, { e: 'focused', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt, t) => { const c = cue('coach', .6); pill(130, 650, 'TALLEST KID', eb(P(lt, cue('tall', .35), cue('tall', .35) + .3)), '#fff', OUT, 38); bubble(170, 760, 'JUST STAND AT THE BACK!', eb(P(lt, c + .2, c + .5)), 200); } },
    dcorner: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 9', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { leo: { x: 300, scale: .8 } },
      move: { leo: [[0, 360], ['up', .3, -60], ['back', .72, -60], [1, 520]] },
      acts: { leo: [[0, { e: 'happy', m: { walk: 1, lookX: -1 } }], ['up', .32, { e: 'ecstatic', p: 'cheer', m: { walk: 0, lookX: 0 } }], ['never', .55, { e: 'surprised', p: 'idle', m: { lookX: 1 } }], ['back', .72, { e: 'despair', p: 'idle', m: { walk: 1, lookX: 1 } }]] },
      back: () => keeperGoal(-1000, -200, int3()),
      ball: () => { const n = cue('never', .5); return [[0, 1200, 1385], [n - 1.2, 1200, 1385], [n + .2, -900, 700, 500]]; },
      extra: (lt) => { const n = cue('never', .55); if (lt > n) txt('?', 30, 760, 140 * eb(P(lt, n, n + .3)), '#ffd400', 900, 'center', 14); } },
    dtackle: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 12', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { winger: { x: 260, scale: .86 }, leo: { x: -260, scale: .86 } },
      move: { leo: [[0, -320], ['slide', .35, 120]] },
      ball: () => { const sl = cue('slide', .35); return [[0, 160, 1385], [sl, 160, 1385], [sl + .5, -500, 1385, 60]]; },
      acts: () => { const sl = cue('slide', .35), D = CUR.duration; return { leo: [[0, { e: 'focused', m: { walk: 1 } }], [(sl - .2) / D, { e: 'focused', po: SLIDE, m: { walk: 0, dy: 40 } }], [(sl + 1) / D, { e: 'confident', p: 'hips', po: {}, m: { dy: 0 } }]], winger: [[0, { e: 'confident', m: { lookX: -1 } }], [(sl + .1) / D, { e: 'shock', p: 'handsOnHead' }]] }; },
      extra: (lt) => { const sl = cue('slide', .35); pill(-60, 650, 'CLEAN BALL ✓', eb(P(lt, sl + .5, sl + .8)), '#2fbf71', '#fff', 40); pill(-60, 800, '👏 0', eb(P(lt, cue('claps', .75), cue('claps', .75) + .3)), '#fff', OUT, 50); } },
    dshadow: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 14', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { opp: { x: 120, scale: .9 }, leo: { x: -200, scale: .92 }, ref: { x: 400, scale: .95 } },
      acts: () => { const f = cue('fall', .25), y = cue('yellow', .7), D = CUR.duration; return {
        opp: [[0, { e: 'focused', m: { walk: 1 } }], [f / D, { e: 'shock', p: 'faint', po: { lean: -75 }, m: { walk: 0 } }], [(f + .6) / D, { e: 'despair', p: 'faint', po: { lean: -88 } }]],
        leo: [[0, { e: 'focused', p: 'idle' }], [(f + .2) / D, { e: 'surprised', p: 'shrug' }], [y / D, { e: 'pleading', p: 'pleading' }]],
        ref: [[0, { e: 'neutral', m: { lookX: -1 } }], [cue('pen', .45) / D, { e: 'focused', p: 'pointL', m: { lookX: -1 } }], [y / D, { e: 'focused', p: 'holdCashUp', propR: 'yellow', m: { lookX: -1 } }]] }; },
      extra: (lt) => { const y = cue('yellow', .7); pill(400, 650, 'PENALTY!', eb(P(lt, cue('pen', .45), cue('pen', .45) + .3)), '#e8364f', '#fff', 46); bubble(-200, 760, "I DIDN'T TOUCH HIM!", eb(P(lt, y + .2, y + .5)), 30); } },
    dclean: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 16', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { leo: { x: -230, scale: .96 }, max: { x: 260, scale: .96 } },
      acts: { leo: [[0, { e: 'confident', p: 'hips' }], ['motm', .7, { e: 'despair', p: 'crossed' }]], max: [[0, { e: 'neutral' }], ['keeper', .88, { e: 'ecstatic', p: 'holdCashUp', propR: 'cup' }]] },
      extra: (lt, t) => { statCard(-230, 300, 'YOUR GAME', [['SHOTS FACED', 0, true], ['CLEAN SHEET', '✓', true]], eb(P(lt, .2, .5))); const m = cue('motm', .7); if (lt > m) { const k = eb(P(lt, m, m + .35)); ctx.save(); ctx.translate(260, 560); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-170, -110, 340, 220, 22); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); txt('MAN OF THE MATCH', 0, -60, 30, OUT, 900); txt(lt > cue('keeper', .88) ? 'THE GOALKEEPER' : '?', 0, 30, lt > cue('keeper', .88) ? 36 : 110, '#e8364f', 900); ctx.restore(); } } },
    dwinger: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 17', captionTop: 1235,
      cam: [[0, FC], [1, { x: -80, y: 920, z: 1.1 }]], cast: { leo: { x: -100, scale: 1 }, winger: { x: 420, scale: .86 } },
      move: { winger: [[0, 520], ['blink', .55, 150], [1, -700]] },
      ball: () => { const b = cue('legs', .75); return [[0, 400, 1385], [b - .6, 60, 1385], [b, -100, 1390], [b + .5, -500, 1385]]; },
      acts: () => { const b = cue('legs', .75), D = CUR.duration; return { leo: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [cue('blink', .55) / D, { e: 'neutral', ex: { eyeOpen: .1 }, po: KP }], [b / D, { e: 'shock', p: 'handsOnHead', po: { lL: 20, rL: 20 }, m: { lookX: -1 } }]], winger: [[0, { e: 'confident', m: { walk: 1, lookX: -1 } }], [(b + .2) / D, { e: 'wink', p: 'cheer', m: { walk: 1 } }]] }; },
      extra: (lt, t) => { const wx = castXNow('winger'); speedLines(wx, 1400, t, lt > .3 ? 1 : 0); pill(-100, 650, 'NUTMEGGED', eb(P(lt, cue('legs', .75) + .2, cue('legs', .75) + .5)), '#e8364f', '#fff', 46); } },
    dviews: { set: 'flat', flat: bgPurple, captionTop: 1700, cam: [[0, STUDIO], [1, STUDIO]], cast: {},
      draw: (s, lt, d, t) => { pill(540, 280, 'ONE NUTMEG', eb(P(lt, 0, .3)), '#ffd400', OUT, 44); viewsPhone(540, 960, 1.35 * eb(P(lt, .1, .4)), lt, t); } },
    dnothing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { leo: { x: 0, scale: 1 } },
      acts: { leo: [[0, { e: 'neutral', p: 'hips' }], ['nothing', .7, { e: 'neutral', p: 'shrug' }]] },
      extra: (lt) => { statCard(0, 280, 'YOUR SEASON', [['TACKLES', Math.round(lerp(0, 84, P(lt, .2, 1.6))), true], ['BLOCKS', Math.round(lerp(0, 37, P(lt, .4, 1.8))), true], ['CLEAN SHEETS', Math.round(lerp(0, 12, P(lt, .6, 2))), true]], 1); pill(0, 830, 'NOTHING HAPPENED', eb(P(lt, cue('nothing', .7), cue('nothing', .7) + .35)), '#fff', OUT, 44); } },
    dclap: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { leo: { x: 0, scale: 1 } },
      acts: { leo: [[0, { e: 'neutral', p: 'idle' }], [.5, { e: 'despair', p: 'crossed' }]] }, extra: (lt) => pill(0, 640, '👏 0', eb(P(lt, .3, .6)), '#fff', OUT, 60) },
    dtag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { leo: { x: -170, scale: 1 }, max: { x: 210, scale: .96 } },
      acts: { leo: [[0, { e: 'surprised', m: { lookX: 1 } }], [.45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 1 } }]], max: [[0, { e: 'happy', p: 'takeR', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR DEFENDER', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(240, 790, 'WE SEE YOU.', eb(P(lt, cue('see', .6), cue('see', .6) + .35)), -40); } }
  });


  // ---------- "Why it sucks being a midfielder" ----------
  Object.assign(CH, {
    nico: { skin: '#e8b08a', shirt: '#7b3ff2', trim: '#ffffff', number: '8', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: .8 },
    nine: { skin: '#ffd9b8', shirt: '#7b3ff2', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#e0c060', bw: 1, blinkPh: 1.7 },
    mate: { skin: '#8a5a3c', shirt: '#7b3ff2', trim: '#ffffff', number: '5', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.05, blinkPh: 2.3 }
  });
  function highlightPhone(x, y, k, lt) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-210, -380, 420, 760, 50); ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.beginPath(); ctx.roundRect(-188, -350, 376, 700, 34); ctx.fillStyle = '#0f0f14'; ctx.fill();
    txt('SEASON HIGHLIGHTS', 0, -300, 30, '#fff', 900);
    for (let i = 0; i < 5; i++) { const yy = -230 + i * 110; ctx.beginPath(); ctx.roundRect(-165, yy, 330, 92, 14); ctx.fillStyle = '#2b2f4a'; ctx.fill();
      ctx.beginPath(); ctx.roundRect(-155, yy + 10, 110, 72, 8); ctx.fillStyle = '#43a047'; ctx.fill(); txt('▶', -100, yy + 46, 30, '#fff', 900);
      txt('GOAL #9', 40, yy + 30, 28, '#fff', 900); txt('feat. 0 assists', 40, yy + 62, 20, 'rgba(255,255,255,.55)', 700); }
    ctx.restore();
  }
  Object.assign(SHOTS, {
    mhook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING A', '<span class="box">MIDFIELDER</span>'], titleSize: [70, 104],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { nine: { x: 270, scale: .55, y: 1180 }, nico: { x: -40, scale: 1 } },
      acts: { nico: [[0, { e: 'despair', p: 'hips', m: { tremble: .2 } }]], nine: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] } },
    mseven: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { nico: { x: -180, scale: .66 }, coach: { x: 330, scale: 1 } },
      move: { nico: [['run', .7, -180], [.8, 420], [.9, -420], [1, 300]] },
      acts: { nico: [[0, { e: 'neutral', m: { lookX: 1 } }], ['know', .45, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }], ['run', .7, { e: 'focused', m: { walk: 1.2 } }]], coach: [[0, { e: 'confident', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(240, 760, '"BOX TO BOX!"', eb(P(lt, cue('box', .2), cue('box', .2) + .35)), 80); const k = eb(P(lt, cue('know', .45), cue('know', .45) + .3)); if (k > 0 && lt < cue('run', .7)) txt('?', -180, 860, 140 * k, '#ffd400', 900, 'center', 14); } },
    mten: { set: 'flat', flat: bgPark, age: 'AGE 10', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { nico: { x: -220, scale: .74 }, nine: { x: 220, scale: .74 } },
      acts: { nico: [[0, { e: 'tense', ex: { sweat: 1, mouthOpen: .5 }, p: 'hips', m: { tremble: .3 } }]], nine: [[0, { e: 'confident', p: 'idle' }], ['drink', .65, { e: 'happy', p: 'holdCashUp', propR: 'bottle' }]] },
      extra: (lt) => { statCard(-220, 300, 'DISTANCE', [['YOU', Math.round(lerp(0, 12, P(lt, .2, cue('two', .4)))) + ' KM', true]], eb(P(lt, .1, .4))); statCard(220, 300, 'DISTANCE', [['STRIKER', lt > cue('two', .4) ? '2 KM' : '…', false]], eb(P(lt, cue('two', .4) - .2, cue('two', .4) + .2))); pill(220, 780, 'FIRST DRINK 💧', eb(P(lt, cue('drink', .65), cue('drink', .65) + .3)), '#fff', OUT, 36); } },
    mtwelve: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 12', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { mate: { x: -400, scale: .8 }, nico: { x: -100, scale: .86 }, nine: { x: 180, scale: .8 }, coach: { x: 420, scale: .92 } },
      ball: () => { const sw = cue('side', .6); return [[0, 60, 1385], [sw, 60, 1385], [sw + .6, -330, 1385]]; },
      acts: { mate: [[0, { e: 'neutral', p: 'idle' }]], nine: [[0, { e: 'neutral', p: 'crossed' }]], nico: [[0, { e: 'focused', m: { lookX: 0 } }], ['look', .3, { e: 'worried', m: { lookX: 1 } }], ['side', .6, { e: 'neutral', po: KICK, m: { lookX: -1 } }], ['side', .7, { e: 'despair', po: {} }]], coach: [[0, { e: 'neutral', m: { lookX: -1 } }], ['coach', .82, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 650, 'NOBODY MOVING', eb(P(lt, cue('look', .35), cue('look', .35) + .3)) * (1 - P(lt, cue('side', .6), cue('side', .6) + .2)), '#fff', OUT, 38); bubble(250, 760, 'BE MORE CREATIVE!', eb(P(lt, cue('coach', .82), cue('coach', .82) + .3)), 170); } },
    mkicked: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 14', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { nico: { x: -120, scale: .9 }, opp: { x: 180, scale: .9 }, ref: { x: 430, scale: .95 } },
      acts: () => { const D = CUR.duration, ks = [cue('k1', .25), cue('k2', .4), cue('k3', .52)]; const a = [[0, { e: 'focused', p: 'idle' }]]; ks.forEach(k => { a.push([k / D, { e: 'shock', p: 'faint', po: { lean: -70 } }], [(k + .45) / D, { e: 'angry', p: 'idle', po: {} }]); }); a.push([cue('ref', .8) / D, { e: 'pleading', p: 'pleading' }]);
        const o = [[0, { e: 'smirk', m: { lookX: -1 } }]]; ks.forEach(k => o.push([(k - .2) / D, { e: 'smirk', po: KICK }], [(k + .3) / D, { e: 'smirk', po: {} }]));
        return { nico: a, opp: o, ref: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }], [cue('ref', .8) / D, { e: 'confident', p: 'waveR', m: { wave: 1, lookX: -1 } }]] }; },
      extra: (lt, t) => { [cue('k1', .25), cue('k2', .4), cue('k3', .52)].forEach(k => impact(-60, 1250, t, lt > k ? eb(P(lt, k, k + .15)) * (1 - P(lt, k + .35, k + .5)) * .7 : 0)); bubble(430, 760, 'PLAY ON!', eb(P(lt, cue('ref', .8), cue('ref', .8) + .3)), 0); } },
    mgoal: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 16', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { nico: { x: 300, scale: .86 }, max: { x: -760, scale: .8 }, mate: { x: -100, scale: .8 }, nine: { x: 120, scale: .8 } },
      back: () => keeperGoal(-1080, -380, int3()),
      ball: () => { const s1 = cue('shoot', .2); return [[0, 220, 1385], [s1, 220, 1385], [s1 + .7, -460, 830, 360], [s1 + 1.2, -500, 1385, 30]]; },
      acts: () => { const s1 = cue('shoot', .2), D = CUR.duration, pi = cue('pass', .62); return {
        nico: [[0, { e: 'focused', m: { lookX: -1 } }], [(s1 - .1) / D, { po: KICK }], [(s1 + .8) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { jump: .7 } }], [pi / D, { e: 'surprised', p: 'shrug', m: { jump: 0 } }]],
        mate: [[0, { e: 'neutral', m: { lookX: 1 } }], [(s1 + .8) / D, { e: 'ecstatic', p: 'cheer' }], [pi / D, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]],
        nine: [[0, { e: 'neutral', m: { lookX: 1 } }], [(s1 + .8) / D, { e: 'surprised', p: 'cheer' }], [pi / D, { e: 'angry', p: 'pleading', m: { lookX: 1 } }]] }; },
      extra: (lt) => { const s1 = cue('shoot', .2); pill(-500, 650, 'TOP CORNER!', eb(P(lt, s1 + .7, s1 + 1)) * (1 - P(lt, cue('pass', .62) - .3, cue('pass', .62))), '#2fbf71', '#fff', 44); const pi = cue('pass', .62); bubble(-100, 800, 'PASS IT!', eb(P(lt, pi + .1, pi + .35)), 0); bubble(160, 730, 'PASS IT!!', eb(P(lt, pi + .25, pi + .5)), -40); } },
    massists: { set: 'flat', flat: bgPurple, age: 'AGE 17', captionTop: 1700, cam: [[0, STUDIO], [1, STUDIO]], cast: {},
      draw: (s, lt, d, t) => { statCard(540, 300, 'YOUR SEASON', [['ASSISTS', Math.round(lerp(0, 15, P(lt, .2, cue('hl', .45)))), true]], eb(P(lt, 0, .3))); highlightPhone(540, 1060, 1.3 * eb(P(lt, cue('hl', .45), cue('hl', .45) + .4)), lt); } },
    mthing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { mate: { x: -330, scale: .86 }, nico: { x: 0, scale: .9 }, nine: { x: 330, scale: .86 } },
      acts: { mate: [[0, { e: 'happy', p: 'pointR', m: { lookX: 1 } }], ['ball', .7, { e: 'focused', p: 'cheer', m: { jump: .4 } }]], nine: [[0, { e: 'happy', p: 'pointL', m: { lookX: -1 } }], ['ball', .7, { e: 'focused', p: 'cheer', m: { jump: .4 } }]], nico: [[0, { e: 'neutral', p: 'hips' }]] },
      extra: (lt) => { bubble(-330, 760, 'ME!', eb(P(lt, cue('ball', .7), cue('ball', .7) + .3)), 0); bubble(330, 760, 'TO ME!', eb(P(lt, cue('ball', .7) + .15, cue('ball', .7) + .45)), 0); } },
    mjob: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { nico: { x: 0, scale: 1 } },
      acts: { nico: [[0, { e: 'tense', ex: { sweat: 1 }, p: 'hips', m: { tremble: .3 } }]] }, extra: (lt) => pill(0, 640, 'NOBODY WANTS YOUR JOB', eb(P(lt, .3, .6)), '#ffd400', OUT, 40) },
    mtag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { nico: { x: -170, scale: 1 }, leo: { x: 220, scale: .96 } },
      acts: { nico: [[0, { e: 'tense', ex: { sweat: .8 }, m: { lookX: 1 } }], [.45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 1 } }]], leo: [[0, { e: 'happy', p: 'takeR', propR: 'bottle', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR MIDFIELDER', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(240, 790, 'YOU EARNED THIS.', eb(P(lt, cue('ran', .6), cue('ran', .6) + .35)), -40); } }
  });


  // ---------- "Why it sucks being a striker" ----------
  Object.assign(CH, {
    rico: { skin: '#f0c19a', shirt: '#e8364f', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'spiky', hairColor: '#2a1a10', bw: .95, blinkPh: .2 },
    defA: { skin: '#c98d63', shirt: '#1f6fe0', trim: '#fff', number: '4', pants: '#fff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.2, blinkPh: 1.0 },
    defB: { skin: '#ffd9b8', shirt: '#1f6fe0', trim: '#fff', number: '5', pants: '#fff', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1.2, blinkPh: 1.6 },
    defC: { skin: '#e8b08a', shirt: '#1f6fe0', trim: '#fff', number: '6', pants: '#fff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1.2, blinkPh: 2.4 },
    lino: { skin: '#f0c19a', shirt: '#ffd400', trim: '#111', pants: '#111', shoes: '#111', hair: 'bald', hairColor: '#3a2414', bw: 1.05, blinkPh: .9 }
  });
  function offsideFlag(x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.15 + Math.sin(t * 10) * .08);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#c9ced8'; ctx.stroke();
    ctx.beginPath(); ctx.rect(0, -260, 120, 90); ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = '#e8364f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) ctx.fillRect(i * 30, -260 + j * 30, 30, 30);
    ctx.restore();
  }
  Object.assign(SHOTS, {
    shook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING A', '<span class="box">STRIKER</span>'], titleSize: [70, 104],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { leo: { x: 280, scale: .58, y: 1180 }, rico: { x: -40, scale: 1 } },
      acts: { rico: [[0, { e: 'despair', p: 'handsOnHead' }]], leo: [[0, { e: 'smirk', p: 'crossed' }]] } },
    ssix: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -330, scale: .6 }, rico: { x: 0, scale: .62 }, kidY: { x: 320, scale: .6 } },
      acts: { rico: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]], kidR: [[0, { e: 'happy', p: 'cheer' }], ['love', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], kidY: [[0, { e: 'happy', p: 'cheer' }], ['love', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] },
      extra: (lt) => { statCard(0, 300, 'TODAY', [['GOALS', Math.round(lerp(0, 10, P(lt, .2, cue('ten', .5)))), true]], eb(P(lt, .1, .4))); if (lt > cue('love', .7)) ['❤️', '❤️', '❤️'].forEach((h, i) => txt(h, -200 + i * 200, 760 - ((lt * 120 + i * 40) % 140), 70, '#e8364f', 900)); } },
    snine: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 9', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { defA: { x: -330, scale: .8 }, rico: { x: 0, scale: .72 }, defB: { x: 300, scale: .8 }, defC: { x: 120, scale: .82 } },
      move: { rico: [['three', .4, 0], [1, -160]], defA: [['three', .4, -330], [1, -400]], defB: [['three', .4, 300], [1, 140]], defC: [['three', .4, 520], [1, 0]] },
      acts: { rico: [[0, { e: 'happy' }], ['three', .45, { e: 'worried', p: 'nervous', m: { walk: .6 } }]], defA: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], ['three', .4, { e: 'focused', po: KP, m: { walk: .6, lookX: 1 } }]], defB: [[0, { e: 'focused', po: KP, m: { lookX: -1 } }], ['three', .4, { e: 'focused', po: KP, m: { walk: .6, lookX: -1 } }]], defC: [[0, { e: 'smirk', po: KP, m: { lookX: -1 } }], ['three', .4, { e: 'smirk', po: KP, m: { walk: .6, lookX: -1 } }]] },
      extra: (lt) => pill(0, 650, '3 DEFENDERS ON YOU', eb(P(lt, cue('three', .4) + .3, cue('three', .4) + .6)), '#e8364f', '#fff', 40) },
    scar: { set: 'flat', flat: bgCar, age: 'AGE 11', captionTop: 1650,
      cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, rico: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'happy', m: { lookX: 1 } }], ['dad', .6, { e: 'focused', p: 'pointR', ex: { mouthOpen: .4 }, m: { lookX: 1 } }]], rico: [[0, { e: 'happy', m: { lookX: -1 } }], ['dad', .65, { e: 'despair', m: { lookX: 0 } }]] },
      front: (lt) => { car(20, 1330); statCard(260, 300, 'YOUR GAME', [['GOALS', 2, true], ['EASY MISSES', lt > cue('miss', .3) ? 1 : 0, false]], eb(P(lt, .1, .4))); bubble(-160, 800, 'WHY DID YOU MISS THAT ONE?', eb(P(lt, cue('dad', .6), cue('dad', .6) + .35)), 40); } },
    snopass: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 13', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { rico: { x: 300, scale: .86 }, nico: { x: -150, scale: .82 }, coach: { x: -400, scale: .9 } },
      ball: () => [[0, -200, 1385], [CUR.duration * .3, -320, 1385], [CUR.duration * .55, -120, 1385]],
      acts: { rico: [[0, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: -1 } }], ['once', .45, { e: 'despair', p: 'pleading', m: { lookX: -1 } }], ['coach', .75, { e: 'shock', p: 'idle' }]], nico: [[0, { e: 'focused', m: { lookX: -1 } }]], coach: [[0, { e: 'neutral', m: { lookX: 1 } }], ['coach', .75, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]] },
      extra: (lt) => { pill(300, 650, 'TOUCHES: 0', eb(P(lt, cue('once', .45), cue('once', .45) + .3)), '#fff', OUT, 40); bubble(-180, 760, "WHY AREN'T YOU INVOLVED?", eb(P(lt, cue('coach', .75), cue('coach', .75) + .3)), -220); pill(380, 420, '80:00', eb(P(lt, .2, .5)), '#fff', OUT, 40); } },
    spen: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235,
      cam: [[0, FC], [.7, { x: -150, y: 920, z: 1.1 }], [1, { x: -150, y: 920, z: 1.12 }]], cast: { max: { x: -330, scale: .82 }, rico: { x: 250, scale: .9 } },
      back: () => keeperGoal(-900, 240, int3()),
      ball: () => { const k = cue('bar', .7); return [[0, 60, 1385], [k - .6, 60, 1385], [k, -330, int3() + 8, 200], [k + .6, 200, 1385, 300]]; },
      acts: () => { const k = cue('bar', .7), D = CUR.duration; return { rico: [[0, { e: 'tense', ex: { sweat: .8 }, m: { lookX: -1 } }], [(k - .7) / D, { e: 'focused', po: KICK }], [(k + .2) / D, { e: 'shock', p: 'handsOnHead', po: {} }]], max: [[0, { e: 'focused', po: KP, m: { lookX: 1 } }], [(k - .3) / D, { e: 'focused', po: DIVE_L, m: { dy: -40 } }], [(k + .5) / D, { e: 'ecstatic', p: 'cheer', po: {}, m: { dy: 0 } }]] }; },
      extra: (lt, t) => { const k = cue('bar', .7); scoreboard('HOME 0 – 0 AWAY', "90+3'"); impact(-330, int3(), t, lt > k ? eb(P(lt, k, k + .15)) * (1 - P(lt, k + .5, k + .7)) : 0); pill(-330, 760, 'CROSSBAR!', eb(P(lt, k + .1, k + .4)), '#e8364f', '#fff', 46); } },
    shat: { set: 'flat', flat: bgPurple, age: 'AGE 16', captionTop: 1700, cam: [[0, STUDIO], [1, STUDIO]], cast: {},
      draw: (s, lt, d, t) => { const n = cue('next', .4); pill(540, 300, lt < n ? 'HAT-TRICK! ⚽⚽⚽' : 'NEXT WEEK: 0 GOALS', 1, lt < n ? '#2fbf71' : '#e8364f', '#fff', 46); if (lt < n) { for (let i = 0; i < 3; i++) { const k = eb(P(lt, .2 + i * .25, .5 + i * .25)); if (k > 0) drawBall(330 + i * 210, 980, 0, 1, k * 2.4); } ctx.save(); ctx.translate(540, 1250); const kk = eb(P(lt, .9, 1.2)); ctx.scale(kk, kk); txt('3 GOALS', 0, 0, 110, '#ffd400', 900, 'center', 14); ctx.restore(); }
        phone(540, 1000, eb(P(lt, n, n + .4)), [['@fan_99', 'flop 😴', cue('flop', .6)], ['@coach_k', 'bench him', cue('flop', .6) + .6], ['@ultra77', 'SELL HIM', cue('flop', .6) + 1.2]], lt); } },
    soffside: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 17', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { rico: { x: -100, scale: .96 }, lino: { x: 420, scale: .9 } },
      move: { rico: [['run', .35, -100], ['off', .8, 160]] },
      acts: { rico: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['run', .35, { e: 'ecstatic', p: 'cheer', m: { walk: 1 } }], ['off', .8, { e: 'despair', p: 'handsOnHead', m: { walk: 0 } }]], lino: [[0, { e: 'neutral', m: { lookX: -1 } }], ['off', .78, { e: 'focused', p: 'holdCashUp', m: { lookX: -1 } }]] },
      extra: (lt, t) => { const o = cue('off', .8); scoreboard(lt < o ? 'HOME 1 – 0 AWAY' : 'HOME 0 – 0 AWAY', "90+5'"); pill(0, 850, 'WINNER!', eb(P(lt, .1, .4)) * (1 - P(lt, o - .2, o)), '#2fbf71', '#fff', 50); offsideFlag(455, 1400 - 420 * .9, lt > o ? eb(P(lt, o, o + .3)) : 0, t); pill(160, 650, 'OFFSIDE', eb(P(lt, o + .1, o + .4)), '#e8364f', '#fff', 56); } },
    sthing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { leo: { x: -330, scale: .9 }, rico: { x: 0, scale: .92 }, nico: { x: 330, scale: .9 } },
      acts: { leo: [[0, { e: 'happy', p: 'hips' }]], nico: [[0, { e: 'happy', p: 'hips' }]], rico: [[0, { e: 'neutral', p: 'idle' }]] },
      extra: (lt) => { pill(-330, 700, '90 MIN', eb(P(lt, cue('ninety', .7), cue('ninety', .7) + .3)), '#fff', OUT, 40); pill(330, 700, '90 MIN', eb(P(lt, cue('ninety', .7) + .1, cue('ninety', .7) + .4)), '#fff', OUT, 40); } },
    ssecond: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { rico: { x: 0, scale: 1 } },
      acts: { rico: [[0, { e: 'worried', p: 'nervous', m: { tremble: .3 } }]] }, extra: (lt) => pill(0, 640, '1 SECOND', eb(P(lt, .3, .6)), '#e8364f', '#fff', 60) },
    stag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { rico: { x: -170, scale: 1 }, nico: { x: 220, scale: .96 } },
      acts: { rico: [[0, { e: 'worried', m: { lookX: 1 } }], [.45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 1 } }]], nico: [[0, { e: 'happy', p: 'takeR', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR STRIKER', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(240, 790, 'NEXT ONE GOES IN.', eb(P(lt, cue('next', .6), cue('next', .6) + .35)), -40); } }
  });


  // ---------- "Why it sucks being the captain" ----------
  Object.assign(CH, {
    theo: { skin: '#ffd2b0', shirt: '#0f8a5c', trim: '#ffffff', number: '6', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#6a4a2a', bw: 1.05, blinkPh: .6, armband: true },
    tA: { skin: '#c98d63', shirt: '#0f8a5c', trim: '#fff', number: '11', pants: '#fff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: .95, blinkPh: 1.2 },
    tB: { skin: '#ffd9b8', shirt: '#0f8a5c', trim: '#fff', number: '7', pants: '#fff', shoes: '#111', hair: 'spiky', hairColor: '#c9a46a', bw: .95, blinkPh: 2.0 },
    tC: { skin: '#e8b08a', shirt: '#0f8a5c', trim: '#fff', number: '9', pants: '#fff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1, blinkPh: 2.6 },
    oppCap: { skin: '#e8b08a', shirt: '#e8364f', trim: '#fff', number: '4', pants: '#e8364f', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1.05, blinkPh: 1.8, armband: true }
  });
  function cones(x, y) { for (let i = 0; i < 5; i++) { const cx = x + i * 70 - (i % 2) * 20, cy = y - i * 6; ctx.beginPath(); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx, cy - 46); ctx.lineTo(cx + 26, cy); ctx.closePath(); ctx.fillStyle = '#ff8c1a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); } }
  function ballBag(x, y) { ctx.beginPath(); ctx.ellipse(x, y - 70, 80, 90, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(30,40,70,.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); for (const [dx, dy] of [[-30, -70], [25, -95], [10, -40]]) drawBall(x + dx, y + dy, 0, 1, .9); }
  const TEAM = { tA: { x: -360, scale: .86 }, tB: { x: 360, scale: .86 } };
  Object.assign(SHOTS, {
    chook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING THE', '<span class="box">CAPTAIN</span>'], titleSize: [66, 104],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { rico: { x: 280, scale: .58, y: 1180 }, theo: { x: -40, scale: 1 } },
      acts: { theo: [[0, { e: 'despair', p: 'crossed' }]], rico: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] } },
    ceight: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -360, scale: 1 }, theo: { x: -60, scale: .66 }, ref: { x: 200, scale: .95 }, oppCap: { x: 420, scale: .66 } },
      acts: { coach: [[0, { e: 'happy', p: 'giveL', propL: 'armband', m: { lookX: 1 } }], ['honour', .3, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]],
              theo: [[0, { e: 'surprised', m: { lookX: -1 } }], ['honour', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }], ['toss', .6, { e: 'focused', p: 'idle', m: { lookX: 1 } }], ['lose', .85, { e: 'despair', p: 'idle', m: { lookX: 1 } }]],
              ref: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }], ['toss', .6, { e: 'neutral', p: 'idle', propR: 'coin' }], ['lose', .85, { e: 'neutral', p: 'pointR', propR: null, m: { lookX: 1 } }]],
              oppCap: [[0, { e: 'neutral', m: { lookX: -1 } }], ['lose', .85, { e: 'ecstatic', p: 'fistPumpR', handR: 'fist' }]] },
      extra: (lt) => { pill(-60, 680, 'AN HONOUR? ✨', eb(P(lt, cue('honour', .3), cue('honour', .3) + .3)) * (1 - P(lt, cue('toss', .6) - .2, cue('toss', .6))), '#fff', OUT, 40); pill(200, 650, 'COIN TOSS: LOST', eb(P(lt, cue('lose', .85), cue('lose', .85) + .3)), '#e8364f', '#fff', 40); } },
    celeven: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 11', captionTop: 1235, bright: .85,
      cam: [[0, FC], [.6, FC], [1, { x: 0, y: 960, z: 1.25 }]], cast: { tA: { x: -360, scale: .82 }, coach: { x: -120, scale: .95 }, theo: { x: 140, scale: .84 }, tB: { x: 380, scale: .82 } },
      acts: { coach: [[0, { e: 'despair', p: 'handsOnHead' }], ['say', .4, { e: 'focused', p: 'pointR', m: { lookX: 1 } }]], theo: [[0, { e: 'despair' }], ['stare', .78, { e: 'nervous', p: 'nervous', m: { tremble: .5 } }]], tA: [[0, { e: 'despair', p: 'crossed' }], ['stare', .78, { e: 'neutral', m: { lookX: 1 } }]], tB: [[0, { e: 'despair', p: 'crossed' }], ['stare', .78, { e: 'neutral', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard('HOME 0 – 5 AWAY', 'HALF-TIME'); bubble(-60, 760, 'CAPTAIN, SAY SOMETHING.', eb(P(lt, cue('say', .4), cue('say', .4) + .3)), -60); } },
    cthirteen: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 13', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { tC: { x: -320, scale: .86 }, ref: { x: 60, scale: .95 }, theo: { x: 360, scale: .88 } },
      move: { theo: [['come', .5, 360], ['card', .8, 230]] },
      acts: { tC: [[0, { e: 'angry', p: 'pointR', ex: { mouthOpen: .7 }, m: { lookX: 1, tremble: .5 } }], ['card', .8, { e: 'smirk', p: 'crossed' }]],
              ref: [[0, { e: 'neutral', m: { lookX: -1 } }], ['come', .5, { e: 'angry', p: 'pointR', m: { lookX: 1 } }], ['card', .8, { e: 'focused', p: 'holdCashUp', propR: 'yellow', m: { lookX: 1 } }]],
              theo: [[0, { e: 'worried', m: { lookX: -1 } }], ['come', .5, { e: 'surprised', m: { walk: .7, lookX: -1 } }], ['card', .8, { e: 'despair', p: 'idle', m: { walk: 0 } }]] },
      extra: (lt) => { bubble(-180, 760, 'REF!! NEVER A FOUL!', eb(P(lt, .2, .5)) * (1 - P(lt, cue('come', .5) - .1, cue('come', .5))), 0); bubble(60, 760, 'CAPTAIN! COME HERE.', eb(P(lt, cue('come', .5), cue('come', .5) + .3)), -40); } },
    cfifteen: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235, bright: .8,
      cam: [[0, FC], [1, { x: 0, y: 920, z: 1.1 }]], cast: { theo: { x: 0, scale: .92 }, tA: { x: 380, scale: .55, y: 1200 }, tB: { x: 470, scale: .55, y: 1200 } },
      move: { tA: [[0, 380], ['home', .35, 900]], tB: [[0, 470], ['home', .35, 1000]] },
      acts: { tA: [[0, { e: 'happy', m: { walk: 1 } }]], tB: [[0, { e: 'happy', m: { walk: 1 } }]], theo: [[0, { e: 'neutral', m: { lookX: 1 } }], ['bibs', .5, { e: 'despair', p: 'holdBag', propR: 'bibs' }]] },
      extra: (lt) => { const b = cue('bibs', .5); if (lt < cue('cones', .7)) cones(-480, 1400); if (lt < cue('balls', .82)) ballBag(330, 1400); pill(0, 650, 'ALONE', eb(P(lt, cue('alone', .92), cue('alone', .92) + .3)), '#fff', OUT, 50); } },
    csixteen: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16', captionTop: 1235, bright: .75,
      cam: [[0, FC], [.6, FC], [1, { x: 0, y: 940, z: 1.22 }]], cast: { tA: { x: -380, scale: .84 }, tC: { x: -150, scale: .84 }, theo: { x: 90, scale: .88 }, tB: { x: 360, scale: .84 } },
      acts: { tA: [[0, { e: 'worried', p: 'crossed', m: { no: .8 } }], ['look', .65, { e: 'neutral', m: { lookX: 1 } }]], tC: [[0, { e: 'worried', p: 'nervous', m: { no: .8 } }], ['look', .65, { e: 'neutral', m: { lookX: 1 } }]], tB: [[0, { e: 'worried', p: 'crossed', m: { no: .8 } }], ['look', .65, { e: 'neutral', m: { lookX: -1 } }]], theo: [[0, { e: 'tense' }], ['look', .65, { e: 'nervous', ex: { sweat: 1 }, p: 'nervous', m: { tremble: .5 } }]] },
      extra: (lt) => { scoreboard('PENALTIES 4 – 4', 'KICK 5 OF 5'); bubble(-260, 880, 'NOT ME.', eb(P(lt, .3, .6)) * (1 - P(lt, cue('look', .65) - .2, cue('look', .65))), 0); bubble(360, 880, 'NOPE.', eb(P(lt, .6, .9)) * (1 - P(lt, cue('look', .65) - .2, cue('look', .65))), 0); const k = eb(P(lt, cue('look', .65), cue('look', .65) + .3)); if (k > 0) { ctx.save(); ctx.translate(40, 820); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, -40); ctx.lineTo(20, -40); ctx.closePath(); ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.restore(); pill(90, 700, 'THE ARMBAND 👀', k, '#ffd400', OUT, 40); } } },
    cseventeen: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 17', captionTop: 1235, conf: 1,
      cam: [[0, FC], [1, FC]], cast: { theo: { x: -150, scale: .92 }, rico: { x: 200, scale: .9 } },
      acts: { theo: [[0, { e: 'ecstatic', p: 'holdBag', propR: null, m: { jump: .3 } }], ['take', .72, { e: 'shock', p: 'idle', m: { jump: 0 } }], ['take', .85, { e: 'despair', p: 'crossed' }]], rico: [[0, { e: 'happy', p: 'cheer' }], ['take', .72, { e: 'ecstatic', p: 'holdBag', m: { lookX: 0 } }]] },
      extra: (lt, t) => { const tk = cue('take', .72), x = lt < tk ? -150 : lerp(-150, 200, eio(P(lt, tk, tk + .35))); trophy(x, 1400 - 553 * .92 - 230, 1.1, t, 'CUP'); pill(-150, 520, '1 SECOND', eb(P(lt, cue('one', .55), cue('one', .55) + .3)) * (1 - P(lt, tk, tk + .2)), '#fff', OUT, 40); if (lt > tk + .4) { ctx.save(); ctx.translate(340, 600); const k = eb(P(lt, tk + .4, tk + .7)); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-110, -60, 220, 120, 16); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt('📸', 0, 4, 64, OUT, 900); ctx.restore(); } } },
    cthing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { tA: { x: -350, scale: .86 }, theo: { x: 0, scale: .92 }, tB: { x: 350, scale: .86 } },
      acts: { tA: [[0, { e: 'neutral' }], ['team', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], tB: [[0, { e: 'neutral' }], ['team', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], theo: [[0, { e: 'neutral', p: 'hips' }], ['team', .7, { e: 'happy', p: 'cheer' }]] },
      extra: (lt) => pill(0, 640, 'WIN = THE TEAM 🏆', eb(P(lt, cue('team', .7), cue('team', .7) + .3)), '#2fbf71', '#fff', 46) },
    cyou: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { theo: { x: 0, scale: 1 } },
      acts: { theo: [[0, { e: 'despair', p: 'idle' }]] }, extra: (lt) => pill(0, 640, 'LOSS = YOU', eb(P(lt, cue('you', .55), cue('you', .55) + .3)), '#e8364f', '#fff', 56) },
    ctag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { tA: { x: -380, scale: .88 }, theo: { x: -100, scale: 1 }, nico: { x: 170, scale: .92 }, leo: { x: 420, scale: .92 } },
      acts: { theo: [[0, { e: 'worried', m: { lookX: 1 } }], [.45, { e: 'happy', p: 'cheer' }]], tA: [[0, { e: 'happy', p: 'pointR' }]], nico: [[0, { e: 'happy', p: 'pointL', m: { lookX: -1 } }]], leo: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR CAPTAIN', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(240, 790, "WE'VE GOT YOU.", eb(P(lt, cue('got', .6), cue('got', .6) + .35)), -60); } }
  });


  // ---------- "Why it sucks being the coach" / "... the referee" ----------
  Object.assign(CH, {
    gran: { skin: '#f0c19a', shirt: '#c96a9a', trim: '#fff', pants: '#5a4a6a', shoes: '#111', hair: 'short', hairColor: '#d9d9e0', glasses: true, bw: 1.15, blinkPh: .5 },
    mum:  { skin: '#e8b08a', shirt: '#2fae9a', trim: '#fff', pants: '#2b2f4a', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: 1.05, blinkPh: 1.4 },
    kidG: { skin: '#ffd9b8', shirt: '#0f8a5c', trim: '#fff', number: '3', pants: '#fff', shoes: '#111', hair: 'spiky', hairColor: '#c9a46a', bw: .95, blinkPh: 2.2 }
  });
  function groupChat(x, y, k, lt, msgs) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-210, -380, 420, 760, 50); ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.beginPath(); ctx.roundRect(-188, -350, 376, 700, 34); ctx.fillStyle = '#e9f5e9'; ctx.fill();
    ctx.fillStyle = '#2fbf71'; ctx.beginPath(); ctx.roundRect(-188, -350, 376, 80, [34, 34, 0, 0]); ctx.fill(); txt('U9 PARENTS (40)', 0, -310, 28, '#fff', 900);
    msgs.forEach(([who, m, at], i) => { if (lt < at) return; const yy = -230 + i * 105; ctx.beginPath(); ctx.roundRect(-170, yy - 34, 300, 84, 16); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.1)'; ctx.stroke(); txt(who, -152, yy - 12, 20, '#2fbf71', 800, 'left'); txt(m, -152, yy + 20, 24, OUT, 800, 'left'); });
    ctx.restore();
  }
  function phonesUp(t, k) { if (k <= 0) return; for (let i = 0; i < 9; i++) { const x = -480 + i * 120, y = 1120 + (i % 2) * 40 + Math.sin(t * 2 + i) * 6; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-26, -46, 52, 92, 8); ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.beginPath(); ctx.roundRect(-20, -38, 40, 70, 4); ctx.fillStyle = (Math.floor(t * 2 + i) % 2) ? '#fff' : '#ff3b4f'; ctx.fill(); ctx.restore(); } }
  function splitCrowd(lt, cl, cr) { pill(-280, 520, cl, 1, '#e8364f', '#fff', 34); pill(280, 520, cr, 1, '#1f6fe0', '#fff', 34); }
  const COACH = { x: 0, scale: 1 };
  Object.assign(SHOTS, {
    // ===== COACH =====
    kohook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING THE', '<span class="box">COACH</span>'], titleSize: [66, 110],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { theo: { x: 290, scale: .58, y: 1180 }, coach: { x: -40, scale: 1 } },
      acts: { coach: [[0, { e: 'despair', p: 'handsOnHead' }]], theo: [[0, { e: 'happy', p: 'cheer' }]] } },
    kovol: { set: 'flat', flat: bgPark, age: 'YEAR 1', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -230, scale: 1 } },
      acts: { coach: [[0, { e: 'surprised', p: 'cheer' }], ['own', .4, { e: 'neutral', p: 'holdBag', propR: 'bibs' }], ['chat', .72, { e: 'despair', p: 'phone', propR: 'phoneRing' }]] },
      extra: (lt, t) => { pill(-230, 650, 'NOBODY ELSE? 🙋', eb(P(lt, .2, .5)) * (1 - P(lt, cue('own', .4) - .2, cue('own', .4))), '#fff', OUT, 40); if (lt > cue('own', .4)) cones(-80, 1400); statCard(270, 330, 'YOU OWN', [['BIBS', 20, true], ['CONES', 30, true], ['PARENTS', lt > cue('chat', .72) ? 40 : 0, false]], eb(P(lt, cue('own', .4), cue('own', .4) + .3))); } },
    kosat: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'SATURDAY 7:00', captionTop: 1235, bright: .7,
      cam: [[0, FC], [1, { x: -60, y: 920, z: 1.08 }]], cast: { coach: { x: 160, scale: 1 } },
      back: () => keeperGoal(-780, 100, int3()),
      acts: { coach: [[0, { e: 'focused', p: 'holdBag', m: { walk: .6 } }], ['nets', .5, { e: 'tense', ex: { sweat: .6 }, p: 'cheer', m: { walk: 0 } }], ['rain', .85, { e: 'despair', p: 'cheer', m: { tremble: .5 } }]] },
      extra: (lt, t) => { pill(160, 650, 'FIRST ONE THERE', eb(P(lt, .3, .6)), '#fff', OUT, 38); if (lt > cue('rain', .82)) rain(t); } },
    koparents: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'MATCH DAY', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { mum: { x: -380, scale: .95 }, dad: { x: -130, scale: .95 }, coach: { x: 130, scale: 1 }, gran: { x: 380, scale: .92 } },
      acts: { coach: [[0, { e: 'focused', p: 'crossed' }], ['parents', .6, { e: 'nervous', ex: { sweat: 1 }, p: 'nervous' }]], mum: [[0, { e: 'neutral' }], ['parents', .6, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]], dad: [[0, { e: 'neutral' }], ['parents', .6, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]], gran: [[0, { e: 'neutral' }], ['parents', .6, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { statCard(0, 300, 'THE MATHS', [['PLAYERS', 15, true], ['POSITIONS', 11, false]], eb(P(lt, .1, .4))); const k = cue('parents', .6); bubble(-330, 860, 'MY KID STARTS!', eb(P(lt, k, k + .3)), -40); bubble(-120, 720, 'WHY IS HE ON THE BENCH?', eb(P(lt, k + .2, k + .5)), 0); bubble(320, 800, 'MY GRANDSON!', eb(P(lt, k + .4, k + .7)), 50); } },
    koflip: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: 0, scale: 1 } },
      acts: { coach: [[0, { e: 'despair', p: 'handsOnHead' }], ['win', .5, { e: 'happy', p: 'cheer' }], ['great', .8, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => { const w = cue('win', .5); scoreboard(lt < w ? 'HOME 0 – 3 AWAY' : 'HOME 3 – 0 AWAY', lt < w ? 'LOST' : 'WON'); pill(0, 860, lt < w ? '"BAD TACTICS."' : '"GREAT PLAYERS."', eb(P(lt, lt < w ? cue('bad', .3) : cue('great', .8), (lt < w ? cue('bad', .3) : cue('great', .8)) + .3)), lt < w ? '#e8364f' : '#2fbf71', '#fff', 46); } },
    kodad: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'SECOND HALF', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -230, scale: 1 }, dad: { x: 260, scale: 1 } },
      acts: { coach: [[0, { e: 'focused', p: 'pointR', ex: { mouthOpen: .5 } }], ['louder', .7, { e: 'angry', p: 'crossed' }]], dad: [[0, { e: 'neutral', m: { lookX: -1 } }], ['dad', .35, { e: 'angry', p: 'pointL', ex: { mouthOpen: 1, mouthW: 1.3 }, m: { lookX: -1, tremble: .5 } }]] },
      extra: (lt) => { bubble(-230, 760, 'HOLD YOUR POSITION!', eb(P(lt, .1, .4)), 0); const k = cue('dad', .35); ctx.save(); const s2 = lt > cue('louder', .7) ? 1.35 : 1; ctx.translate(260, 700); ctx.scale(s2, s2); bubble(0, 0, 'ATTAAACK!!!', eb(P(lt, k, k + .3)), 0); ctx.restore(); } },
    kospeech: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'HALF-TIME', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -360, scale: .66 }, kidG: { x: -150, scale: .66 }, coach: { x: 120, scale: 1 }, kidY: { x: 390, scale: .66 } },
      acts: { coach: [[0, { e: 'confident', p: 'pointR', ex: { mouthOpen: .4 } }], ['orange', .7, { e: 'despair', p: 'idle' }]], kidR: [[0, { e: 'neutral' }]], kidY: [[0, { e: 'neutral', m: { lookX: -1 } }]], kidG: [[0, { e: 'neutral', m: { lookX: 1 } }], ['orange', .7, { e: 'happy', p: 'waveR', m: { wave: 1 } }]] },
      extra: (lt) => { pill(120, 560, '📋 TACTICS · PRESSING · SHAPE', eb(P(lt, .2, .5)) * (1 - P(lt, cue('orange', .7) - .2, cue('orange', .7))), '#fff', OUT, 30); bubble(-150, 860, 'CAN WE HAVE ORANGE SLICES?', eb(P(lt, cue('orange', .7), cue('orange', .7) + .3)), 0); } },
    kophoto: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'END OF SEASON', captionTop: 1235, conf: 1,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -380, scale: .7 }, kidG: { x: -170, scale: .7 }, kidY: { x: 40, scale: .7 }, kidB: { x: 250, scale: .7 }, coach: { x: 450, scale: 1 } },
      move: { coach: [[0, 0], ['photo', .45, 0], ['cam', .78, 470]] },
      acts: { kidR: [[0, { e: 'ecstatic', p: 'cheer' }]], kidG: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }]], kidY: [[0, { e: 'ecstatic', p: 'holdBag', propR: 'cup' }]], kidB: [[0, { e: 'ecstatic', p: 'cheer' }]], coach: [[0, { e: 'ecstatic', p: 'cheer' }], ['cam', .78, { e: 'neutral', p: 'holdCashUp', propR: 'camera', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, 'LEAGUE CHAMPIONS 🏆', eb(P(lt, .1, .4)), '#2fbf71', '#fff', 44); const c = cue('cam', .78); if (lt > c + .2) { const a = 1 - P(lt, c + .2, c + .5); if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(-2000, -2000, 5000, 5000); } } } },
    kothing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { coach: { x: 0, scale: 1 } },
      acts: { coach: [[0, { e: 'neutral', p: 'hips' }]] },
      extra: (lt) => statCard(0, 330, 'YOUR SALARY', [['MONEY', '€0', false], ['THANK YOUS', lt > cue('thanks', .75) ? 0 : '…', false]], eb(P(lt, cue('money', .55), cue('money', .55) + .3))) },
    koagain: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'NEXT SATURDAY 7:00', captionTop: 1700, bright: .75, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { coach: { x: 0, scale: 1 } },
      acts: { coach: [[0, { e: 'happy', p: 'holdBag', propR: 'bibs', m: { walk: .5 } }]] }, extra: (lt) => pill(0, 640, '❤️', eb(P(lt, .6, .9)), '#fff', OUT, 60) },
    kotag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -380, scale: .7 }, coach: { x: -120, scale: 1 }, kidG: { x: 150, scale: .7 }, kidY: { x: 380, scale: .7 } },
      acts: { coach: [[0, { e: 'surprised' }], [.45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], kidR: [[0, { e: 'happy', p: 'cheer' }]], kidG: [[0, { e: 'happy', p: 'cheer', m: { jump: .3 } }]], kidY: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR COACH', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(220, 790, 'THANK YOU, COACH!', eb(P(lt, cue('thanks', .6), cue('thanks', .6) + .35)), -60); } },
    // ===== REFEREE =====
    rfhook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING THE', '<span class="box">REFEREE</span>'], titleSize: [66, 110],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { tC: { x: 290, scale: .58, y: 1180 }, ref: { x: -40, scale: 1 } },
      acts: { ref: [[0, { e: 'despair', p: 'crossed' }]], tC: [[0, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] } },
    rffirst: { set: 'flat', flat: bgPark, age: 'FIRST GAME · U9', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { ref: { x: -200, scale: 1 }, gran: { x: 280, scale: .95 } },
      acts: { ref: [[0, { e: 'happy', p: 'holdCashUp', propR: 'whistle' }], ['blind', .65, { e: 'shock', p: 'idle' }]], gran: [[0, { e: 'neutral', m: { lookX: -1 } }], ['blind', .6, { e: 'angry', p: 'pointL', ex: { mouthOpen: 1 }, m: { lookX: -1, tremble: .4 } }]] },
      extra: (lt) => bubble(280, 760, 'ARE YOU BLIND, REF?!', eb(P(lt, cue('blind', .6), cue('blind', .6) + .3)), 0) },
    rffree: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { ref: { x: 0, scale: 1 } },
      acts: { ref: [[0, { e: 'focused', p: 'pointR' }], ['dont', .55, { e: 'neutral', p: 'waveR', m: { wave: 1 } }]] },
      extra: (lt) => { const d2 = cue('dont', .55); if (lt < d2) { pill(0, 650, 'FREE KICK ✓', 1, '#fff', OUT, 40); bubble(-300, 820, 'BOOO!', eb(P(lt, cue('hate1', .3), cue('hate1', .3) + .3)), 0); splitCrowd(lt, '😡 HOME', '😊 AWAY'); } else { pill(0, 650, 'PLAY ON ✗', 1, '#fff', OUT, 40); bubble(300, 820, 'BOOO!', eb(P(lt, cue('hate2', .85), cue('hate2', .85) + .3)), 0); splitCrowd(lt, '😊 HOME', '😡 AWAY'); } } },
    rfrun: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { ref: { x: -150, scale: 1 } },
      move: { ref: [[0, -350], [1, 250]] },
      acts: { ref: [[0, { e: 'tense', ex: { sweat: 1 }, m: { walk: 1.2 } }]] },
      extra: (lt) => { statCard(220, 320, 'DISTANCE', [['RUN', Math.round(lerp(0, 10, P(lt, .2, cue('pass', .6)))) + ' KM', true], ['PASSES TO YOU', 0, false]], eb(P(lt, .1, .4))); } },
    rfdecisions: { set: 'flat', flat: bgPurple, captionTop: 1700, cam: [[0, STUDIO], [1, STUDIO]], cast: {},
      draw: (s, lt, d, t) => { statCard(540, 380, 'YOUR GAME', [['DECISIONS', Math.round(lerp(0, 100, P(lt, .2, cue('right', .45)))), true], ['CORRECT', lt > cue('right', .45) ? 99 : '…', true], ['WRONG', lt > cue('one', .8) ? 1 : '…', false]], 1.3 * eb(P(lt, 0, .3))); if (lt > cue('one', .8)) { phone(540, 1240, .95 * eb(P(lt, cue('one', .8), cue('one', .8) + .3)), [['@fan_99', 'THAT ONE CALL 😡', cue('one', .8)], ['@ultra77', 'worst ref ever', cue('one', .8) + .4]], lt); } } },
    rfpen: { set: 'flat', flat: (t) => bgStadium(t, true), age: "90+4'", captionTop: 1235,
      cam: [[0, FC], [.5, FC], [1, { x: 0, y: 960, z: 1.2 }]], cast: { tA: { x: -380, scale: .86 }, tB: { x: -170, scale: .86 }, ref: { x: 30, scale: 1 }, tC: { x: 250, scale: .86 }, oppCap: { x: 440, scale: .86 } },
      move: { tA: [[0, -560], ['mob', .55, -330]], tB: [[0, -420], ['mob', .55, -160]], tC: [[0, 420], ['mob', .55, 220]], oppCap: [[0, 600], ['mob', .55, 390]] },
      acts: () => { const m = cue('mob', .55), D = CUR.duration, mob = { e: 'angry', p: 'pointR', ex: { mouthOpen: 1 }, m: { tremble: .6 } }, mobL = Object.assign({}, mob, { p: 'pointL' });
        return { ref: [[0, { e: 'focused', p: 'pointR' }], [m / D, { e: 'shock', p: 'idle', m: { tremble: .3 } }]], tA: [[0, { e: 'neutral', m: { walk: 1 } }], [m / D, mob]], tB: [[0, { e: 'neutral', m: { walk: 1 } }], [m / D, mob]], tC: [[0, { e: 'neutral', m: { walk: 1 } }], [m / D, mobL]], oppCap: [[0, { e: 'neutral', m: { walk: 1 } }], [m / D, mobL]] }; },
      extra: (lt) => { pill(30, 620, 'PENALTY!', eb(P(lt, cue('pen', .2), cue('pen', .2) + .3)), '#e8364f', '#fff', 50); const m = cue('mob', .55); ['NEVER!', 'DIVE!', 'REF!!', 'NO WAY!'].forEach((b, i) => bubble([-320, -150, 170, 340][i], 760 + (i % 2) * 70, b, eb(P(lt, m + i * .12, m + i * .12 + .25)), 0)); } },
    rfvar: { set: 'flat', flat: (t) => bgStadium(t, true), captionTop: 1235, bright: .8,
      cam: [[0, FC], [1, FC]], cast: { ref: { x: 0, scale: 1 } },
      acts: { ref: [[0, { e: 'worried', p: 'shrug' }], ['phones', .6, { e: 'nervous', ex: { sweat: 1 }, p: 'nervous' }]] },
      extra: (lt, t) => { pill(0, 620, 'VAR ✗  REPLAY ✗', eb(P(lt, .1, .4)), '#fff', OUT, 40); phonesUp(t, eb(P(lt, cue('phones', .6), cue('phones', .6) + .4))); } },
    rfcar: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AFTER THE GAME', captionTop: 1235, bright: .6,
      cam: [[0, FC], [1, { x: 100, y: 920, z: 1.06 }]], cast: { ref: { x: -300, scale: .95 }, dad: { x: 520, scale: .6, y: 1200 } },
      move: { ref: [[0, -400], [1, 200]] },
      acts: { ref: [[0, { e: 'neutral', p: 'idle', m: { walk: 1 } }], ['shout', .55, { e: 'surprised', p: 'idle', m: { walk: 0, lookX: 1 } }], ['sure', .8, { e: 'worried', p: 'shrug', m: { lookX: 1 } }]], dad: [[0, { e: 'neutral' }], ['shout', .55, { e: 'smirk', p: 'waveR', m: { wave: 1 } }]] },
      extra: (lt) => { pill(-300, 640, 'ALONE', eb(P(lt, cue('alone', .3), cue('alone', .3) + .3)) * (1 - P(lt, cue('shout', .55) - .2, cue('shout', .55))), '#fff', OUT, 44); bubble(230, 900, '"GET HOME SAFE, REF!"', eb(P(lt, cue('shout', .55), cue('shout', .55) + .3)), 230); if (lt > cue('sure', .8)) txt('?', 120, 820, 120 * eb(P(lt, cue('sure', .8), cue('sure', .8) + .3)), '#ffd400', 900, 'center', 14); } },
    rfthing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { tA: { x: -360, scale: .86 }, ref: { x: 0, scale: 1 }, oppCap: { x: 360, scale: .86 } },
      acts: { ref: [[0, { e: 'confident', p: 'holdCashUp', propR: 'whistle' }]], tA: [[0, { e: 'happy', p: 'idle', m: { lookX: 1 } }]], oppCap: [[0, { e: 'happy', p: 'idle', m: { lookX: -1 } }]] },
      extra: (lt) => pill(0, 640, 'NO REF = NO GAME', eb(P(lt, cue('nogame', .65), cue('nogame', .65) + .3)), '#ffd400', OUT, 46) },
    rfforget: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { ref: { x: 0, scale: 1 } },
      acts: { ref: [[0, { e: 'despair', p: 'idle' }]] }, extra: (lt) => pill(0, 640, 'FORGOTTEN', eb(P(lt, .3, .6)), '#fff', OUT, 56) },
    rftag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { theo: { x: -380, scale: .9 }, ref: { x: -100, scale: 1 }, oppCap: { x: 180, scale: .9 }, rico: { x: 420, scale: .9 } },
      acts: { ref: [[0, { e: 'surprised' }], [.45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], theo: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }]], oppCap: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: -1 } }]], rico: [[0, { e: 'happy', p: 'cheer' }]] },
      extra: (lt) => { pill(0, 520, '@ TAG A REFEREE', eb(P(lt, .1, .45)), '#ffd400', OUT, 50); bubble(250, 790, 'THANKS FOR THE GAME!', eb(P(lt, cue('thanks', .6), cue('thanks', .6) + .35)), -100); } }
  });

  CH.aaron = { skin: '#f0c19a', shirt: '#1e5bd6', trim: '#ffffff', pants: '#1e5bd6', shoes: '#111', hair: 'short', hairColor: '#3a2414', bw: 1.05, blinkPh: 1.1 };

  // ---------- "Why it sucks being the assistant coach" (feat. Aaron) ----------
  function aaronTag(x, sc, lt, y) { pill(x, (y || GROUND) - 553 * sc - 70, 'AARON · HELPER COACH', eb(P(lt, .1, .4)), '#034694', '#fff', 30); }
  Object.assign(SHOTS, {
    ahook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING THE', '<span class="box">ASSISTANT COACH</span>'], titleSize: [62, 84],
      cam: [[0, FC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { coach: { x: 300, scale: .62, y: 1180 }, aaron: { x: -40, scale: 1 } },
      acts: { aaron: [[0, { e: 'despair', p: 'holdBag', propR: 'bottles' }]], coach: [[0, { e: 'confident', p: 'crossed' }]] },
      extra: (lt) => aaronTag(-40, 1, lt) },
    aday: { set: 'flat', flat: bgPark, age: 'DAY 1', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -230, scale: 1 }, aaron: { x: 220, scale: .98 } },
      acts: { coach: [[0, { e: 'happy', p: 'pointR', m: { lookX: 1 } }]], aaron: [[0, { e: 'ecstatic', p: 'cheer', m: { lookX: -1 } }], ['bottles', .65, { e: 'neutral', p: 'holdBag', propR: 'bottles', m: { lookX: 0 } }]] },
      extra: (lt) => { aaronTag(220, .98, lt); bubble(-230, 760, "YOU'LL HELP WITH TACTICS!", eb(P(lt, .3, .6)) * (1 - P(lt, cue('bottles', .65) - .2, cue('bottles', .65))), 60); pill(220, 560, 'TACTICS? 💧💧💧', eb(P(lt, cue('bottles', .65), cue('bottles', .65) + .3)), '#fff', OUT, 36); } },
    acones: { set: 'flat', flat: bgPark, age: 'TRAINING', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { aaron: { x: -230, scale: .98 }, coach: { x: 260, scale: 1 } },
      acts: { aaron: [[0, { e: 'focused', p: 'idle', m: { walk: .5 } }], ['drill', .3, { e: 'confident', p: 'hips' }], ['match', .75, { e: 'shock', p: 'handsOnHead' }]], coach: [[0, { e: 'neutral', p: 'crossed' }], ['match', .75, { e: 'happy', p: 'waveR', m: { wave: 1 } }]] },
      extra: (lt) => { if (lt < cue('match', .75) + .5) { for (let i = 0; i < 4; i++) cones(-500 + i * 260, 1180 + (i % 2) * 40); } statCard(-230, 300, 'PERFECT DRILL', [['CONES', Math.round(lerp(0, 40, P(lt, .2, cue('drill', .3) + .8))), true]], eb(P(lt, .1, .4))); bubble(260, 760, "LET'S JUST PLAY A MATCH!", eb(P(lt, cue('match', .75), cue('match', .75) + .3)), 0); aaronTag(-230, .98, lt); } },
    aidea: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'MATCH DAY', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { aaron: { x: -250, scale: .98 }, coach: { x: 220, scale: 1 } },
      acts: { aaron: [[0, { e: 'happy', p: 'pointR', m: { lookX: 1 } }], ['no', .3, { e: 'despair', p: 'idle' }], ['clap', .82, { e: 'angry', p: 'crossed' }]], coach: [[0, { e: 'neutral', m: { lookX: -1 } }], ['no', .3, { e: 'neutral', p: 'idle', m: { no: 1, lookX: -1 } }], ['same', .6, { e: 'confident', p: 'pointR', ex: { mouthOpen: .8 }, m: { no: 0, lookX: 1 } }], ['clap', .82, { e: 'ecstatic', p: 'cheer' }]] },
      extra: (lt) => { aaronTag(-250, .98, lt); bubble(-250, 760, 'PRESS HIGHER! 💡', eb(P(lt, .1, .4)) * (1 - P(lt, cue('no', .3), cue('no', .3) + .2)), 0); bubble(220, 760, 'NO.', eb(P(lt, cue('no', .3), cue('no', .3) + .2)) * (1 - P(lt, cue('same', .6) - .2, cue('same', .6))), 0); bubble(220, 760, 'PRESS HIGHER!!', eb(P(lt, cue('same', .6), cue('same', .6) + .3)), 0); pill(220, 560, '👏👏👏', eb(P(lt, cue('clap', .82), cue('clap', .82) + .3)), '#fff', OUT, 50); } },
    aboard: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'HALF-TIME', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -420, scale: .64 }, coach: { x: -160, scale: 1 }, aaron: { x: 170, scale: .98 }, kidG: { x: 420, scale: .64 } },
      acts: { coach: [[0, { e: 'confident', p: 'pointR', ex: { mouthOpen: .6 } }]], aaron: [[0, { e: 'neutral' }], ['board', .55, { e: 'neutral', p: 'holdCashUp', propR: 'board' }]], kidR: [[0, { e: 'neutral', m: { lookX: 1 } }]], kidG: [[0, { e: 'neutral', m: { lookX: -1 } }]] },
      extra: (lt) => { aaronTag(170, .98, lt); pill(-160, 560, 'THE BIG SPEECH 🎤', eb(P(lt, .2, .5)), '#fff', OUT, 36); } },
    asick: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'COACH IS SICK 🤒', captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { aaron: { x: -60, scale: 1 } },
      acts: { aaron: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['lose', .45, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { aaronTag(-60, 1, lt); pill(-60, 450, 'IN CHARGE! 🧢', eb(P(lt, .3, .6)) * (1 - P(lt, cue('lose', .45) - .2, cue('lose', .45))), '#2fbf71', '#fff', 40); if (lt > cue('lose', .45)) scoreboard('HOME 0 – 1 AWAY', 'FULL TIME'); if (lt > cue('chat', .7)) groupChat(270, 760, .62 * eb(P(lt, cue('chat', .7), cue('chat', .7) + .3)), lt, [['Mum of #9', 'bring the real coach back', cue('chat', .7)], ['Dad of #3', '👍👍', cue('chat', .7) + .6]]); } },
    acup: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'CUP FINAL', captionTop: 1235, conf: 1,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -220, scale: 1 }, aaron: { x: 260, scale: .98 } },
      move: { aaron: [['bibs', .7, 260], [1, 420]] },
      acts: { coach: [[0, { e: 'ecstatic', p: 'cheer' }], ['interview', .45, { e: 'confident', p: 'hips' }]], aaron: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['bibs', .7, { e: 'neutral', p: 'holdBag', propR: 'bibs', m: { walk: .6, jump: 0 } }]] },
      extra: (lt, t) => { aaronTag(castXNow('aaron') || 260, .98, lt); pill(0, 520, 'CUP WINNERS 🏆', eb(P(lt, .1, .4)), '#2fbf71', '#fff', 44); const iv = cue('interview', .45); if (lt > iv) { ctx.save(); ctx.translate(-470, 1000); const k = eb(P(lt, iv, iv + .3)); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -120); ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -140, 26, 0, Math.PI * 2); ctx.fillStyle = '#2b2f3a'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); pill(-220, 620, '🎤 INTERVIEW', eb(P(lt, iv, iv + .3)), '#fff', OUT, 36); } } },
    athing: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, FC], [1, FC]], cast: { coach: { x: -220, scale: 1 }, aaron: { x: 230, scale: .98 } },
      acts: { coach: [[0, { e: 'neutral', p: 'hips' }], ['his', .4, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['yours', .85, { e: 'smirk', p: 'pointR', m: { lookX: 1 } }]], aaron: [[0, { e: 'neutral', p: 'hips' }], ['yours', .85, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { aaronTag(230, .98, lt); pill(-220, 560, 'GOOD IDEA = HIS 💡', eb(P(lt, cue('his', .4), cue('his', .4) + .3)), '#2fbf71', '#fff', 32); pill(230, 560, 'BAD RESULT = YOURS', eb(P(lt, cue('yours', .85), cue('yours', .85) + .3)), '#e8364f', '#fff', 32); } },
    atag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, conf: .2,
      cam: [[0, FC], [1, FC]], cast: { kidR: { x: -420, scale: .66 }, aaron: { x: -140, scale: 1 }, coach: { x: 160, scale: .98 }, kidG: { x: 420, scale: .66 } },
      acts: { aaron: [[0, { e: 'surprised' }], [.25, { e: 'ecstatic', p: 'cheer', m: { jump: .3 } }]], coach: [[0, { e: 'happy', p: 'pointL', m: { lookX: -1 } }]], kidR: [[0, { e: 'happy', p: 'cheer' }]], kidG: [[0, { e: 'happy', p: 'cheer', m: { jump: .3 } }]] },
      extra: (lt) => { aaronTag(-140, 1, lt); pill(0, 420, 'SHOUT-OUT TO AARON 🧢', eb(P(lt, .1, .45)), '#ffd400', OUT, 44); pill(0, 560, '@ TAG YOUR HELPER COACH', eb(P(lt, cue('tag', .7), cue('tag', .7) + .3)), '#fff', OUT, 36); } }
  });


  // ---------- "Why it sucks being the sub" ----------
  CH.ben = { skin: '#f0c19a', shirt: '#ffb000', trim: '#1b1035', number: '14', pants: '#1b1035', shoes: '#111', hair: 'spiky', hairColor: '#8a4a1c', bw: .95, blinkPh: .7 };
  CH.sY9 = { skin: '#ffd9b8', shirt: '#ffb000', trim: '#1b1035', number: '9', pants: '#1b1035', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1, blinkPh: 1.5 };
  CH.sY10 = { skin: '#8a5a3c', shirt: '#ffb000', trim: '#1b1035', number: '10', pants: '#1b1035', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: .95, blinkPh: 2.2 };
  function bench(x, w) {
    ctx.lineWidth = 7; ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x - w / 2, 1200, w, 40, 10); ctx.fillStyle = '#9a6238'; ctx.fill(); ctx.stroke();
    for (const dx of [-w / 2 + 40, w / 2 - 40]) { ctx.beginPath(); ctx.rect(x + dx - 12, 1240, 24, 160); ctx.fillStyle = '#5a3a24'; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(x - w / 2 - 30, 900, w + 60, 60, [30, 30, 0, 0]); ctx.fillStyle = 'rgba(200,225,255,.35)'; ctx.fill(); ctx.stroke();
  }
  function blanket(x, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.roundRect(x - 120, 1150, 240, 230, 50); ctx.fillStyle = '#6a7ab0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); ctx.strokeStyle = '#8a9ad0'; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 110, 1190 + i * 50); ctx.lineTo(x + 110, 1190 + i * 50); ctx.stroke(); } ctx.restore(); }
  function snow(t) { const r = R7(13); ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 140; i++) { const x = (r() * W + Math.sin(t + i) * 20), y = ((r() * H + t * 160) % H); ctx.beginPath(); ctx.arc(x, y, 3 + r() * 4, 0, Math.PI * 2); ctx.fill(); } }
  function subBoard(x, y, k, t) {
    if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.roundRect(-190, -90, 380, 180, 20); ctx.fillStyle = '#111'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    txt('14', -95, -10, 90, '#2fbf71', 900); txt('9', 95, -10, 90, '#e8364f', 900); txt('⇄', 0, -10, 60, '#fff', 900); txt("89'", 0, 60, 34, '#ffd400', 900);
    ctx.beginPath(); ctx.moveTo(0, 90); ctx.lineTo(0, 200); ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
  }
  const SC = { x: 0, y: 900, z: 1 };
  Object.assign(SHOTS, {
    subhook: { set: 'flat', flat: (t) => bgStadium(t, false), titleFast: true, captionTop: 1235,
      title: ['WHY IT SUCKS BEING THE', '<span class="box">SUB</span>'], titleSize: [66, 120],
      cam: [[0, SC], [1, { x: 0, y: 900, z: 1.04 }]], cast: { sY9: { x: 300, scale: .58, y: 1180 }, ben: { x: -40, scale: .92, y: 1460 } },
      back: () => bench(-40, 520), acts: { ben: [[0, { e: 'despair', p: 'crossed' }]], sY9: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] } },
    subseven: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { sY9: { x: -340, scale: .62 }, sY10: { x: -110, scale: .62 }, kidB: { x: 120, scale: .62 }, ben: { x: 360, scale: .62 } },
      acts: { sY9: [[0, { e: 'happy', p: 'cheer' }]], sY10: [[0, { e: 'happy', p: 'cheer' }]], kidB: [[0, { e: 'happy', p: 'cheer' }]], ben: [[0, { e: 'happy' }], ['yours', .7, { e: 'surprised', p: 'shrug', m: { lookY: .5 } }]] },
      extra: (lt) => pill(360, 650, '#14 = SUB 😐', eb(P(lt, cue('yours', .7), cue('yours', .7) + .3)), '#fff', OUT, 40) },
    subnine: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 9', captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { ben: { x: 0, scale: .72 } },
      move: { ben: [[0, -220], [.25, 220], [.5, -220], [.75, 220], [1, 0]] },
      acts: { ben: [[0, { e: 'focused', m: { walk: 1 } }], ['second', .65, { e: 'despair', m: { walk: 1 } }]] },
      extra: (lt) => { const s2 = cue('second', .65); pill(0, 600, lt < s2 ? '1ST HALF: WARMING UP 🏃' : '2ND HALF: WARMING UP 🏃', 1, lt < s2 ? '#fff' : '#ffd400', OUT, 36); } },
    subcar: { set: 'flat', flat: bgCar, age: 'AGE 11', captionTop: 1650,
      cam: [[0, SC], [1, SC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, ben: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'happy', m: { lookX: 1 } }]], ben: [[0, { e: 'happy', m: { lookX: -1 } }], ['play', .55, { e: 'despair' }]] },
      front: (lt) => { car(20, 1330); statCard(0, 300, 'AWAY GAME', [['DRIVE', '2 HOURS', true], ['YOU PLAYED', lt > cue('play', .55) ? '4 MIN' : '…', false]], eb(P(lt, .1, .4))); pill(0, 640, '(INCL. STOPPAGE TIME)', eb(P(lt, cue('incl', .8), cue('incl', .8) + .3)), '#fff', OUT, 32); } },
    subcold: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 13', captionTop: 1235, bright: .7,
      cam: [[0, SC], [1, SC]], cast: { sY9: { x: 330, scale: .6, y: 1190 }, sY10: { x: 470, scale: .6, y: 1190 }, ben: { x: -160, scale: .86, y: 1450 } },
      back: () => bench(-160, 460),
      acts: { ben: [[0, { e: 'worried', m: { tremble: 1 } }]], sY9: [[0, { e: 'tense', ex: { sweat: 1 }, m: { walk: 1 } }]], sY10: [[0, { e: 'tense', ex: { sweat: 1 }, m: { walk: 1 } }]] },
      extra: (lt, t) => { blanket(-160, 1); snow(t); pill(400, 760, 'SWEATING 🥵', eb(P(lt, cue('sweat', .75), cue('sweat', .75) + .3)), '#e8364f', '#fff', 34); pill(-160, 560, '🥶 -2°C', eb(P(lt, .2, .5)), '#fff', OUT, 40); } },
    subbottle: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 15', captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { coach: { x: 260, scale: 1 }, ben: { x: -180, scale: .9 } },
      acts: { coach: [[0, { e: 'neutral', p: 'crossed' }], ['look', .3, { e: 'neutral', m: { lookX: -1 } }], ['bottle', .8, { e: 'neutral', p: 'takeR', m: { lookX: -1 } }]], ben: [[0, { e: 'neutral', m: { lookX: 1 } }], ['jump', .5, { e: 'ecstatic', p: 'cheer', m: { jump: 1, lookX: 1 } }], ['bottle', .8, { e: 'despair', p: 'giveBagR', propR: 'bottle', m: { jump: 0 } }]] },
      extra: (lt) => bubble(260, 760, 'PASS ME THE WATER BOTTLE.', eb(P(lt, cue('bottle', .8), cue('bottle', .8) + .3)), 60) },
    sublate: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 16', captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { ben: { x: -60, scale: .9 }, ref: { x: 330, scale: .95 } },
      move: { ben: [[0, -460], ['on', .4, -460], ['touch', .65, -60]] },
      ball: () => { const tc = cue('touch', .65); return [[0, 300, 1385], [tc - .5, 300, 1385], [tc, 0, 1385], [tc + .5, 120, 1385]]; },
      acts: { ben: [[0, { e: 'happy', p: 'cheer' }], ['on', .4, { e: 'ecstatic', m: { walk: 1 } }], ['touch', .65, { e: 'focused', po: KICK, m: { walk: 0 } }], ['whistle', .9, { e: 'shock', p: 'handsOnHead', po: {} }]], ref: [[0, { e: 'neutral', m: { lookX: -1 } }], ['whistle', .9, { e: 'neutral', p: 'holdCashUp', propR: 'whistle' }]] },
      extra: (lt, t) => { subBoard(330, 560, eb(P(lt, .1, .4)) * (1 - P(lt, cue('touch', .65) - .3, cue('touch', .65))), t); pill(0, 560, 'FULL TIME', eb(P(lt, cue('whistle', .9), cue('whistle', .9) + .3)), '#e8364f', '#fff', 50); } },
    subwinner: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 17', captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { ben: { x: -120, scale: .92 }, coach: { x: 290, scale: 1 } },
      acts: { ben: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['next', .55, { e: 'despair', p: 'crossed', m: { jump: 0 } }]], coach: [[0, { e: 'happy', p: 'cheer' }], ['team', .8, { e: 'confident', p: 'pointL', m: { lookX: -1 } }]] },
      back: (lt) => { if (lt > cue('next', .55)) bench(-120, 460); },
      extra: (lt) => { const n = cue('next', .55); pill(-120, 560, 'WINNER! ⚽', eb(P(lt, .3, .6)) * (1 - P(lt, n - .2, n)), '#2fbf71', '#fff', 46); pill(-120, 560, 'NEXT WEEK: BENCH', eb(P(lt, n, n + .3)), '#fff', OUT, 40); bubble(90, 760, "DON'T CHANGE A WINNING TEAM!", eb(P(lt, cue('team', .8), cue('team', .8) + .3)), 200); } },
    subready: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, SC], [1, SC]], cast: { ben: { x: 0, scale: .95 } },
      acts: { ben: [[0, { e: 'confident', p: 'hips', m: { walk: .5 } }]] },
      extra: (lt) => pill(0, 560, 'ALWAYS READY ✓', eb(P(lt, cue('ready', .65), cue('ready', .65) + .3)), '#2fbf71', '#fff', 46) },
    subnobody: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, SC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { ben: { x: 0, scale: 1 } },
      acts: { ben: [[0, { e: 'despair', p: 'idle' }]] }, extra: (lt) => pill(0, 640, "NOBODY'S READY FOR YOU", eb(P(lt, .1, .4)), '#fff', OUT, 40) },
    subtag: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235,
      cam: [[0, SC], [1, SC]], cast: { sY9: { x: -360, scale: .9 }, ben: { x: -60, scale: 1 }, sY10: { x: 230, scale: .9 } },
      acts: { ben: [[0, { e: 'surprised' }], [.35, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], sY9: [[0, { e: 'happy', p: 'pointR' }]], sY10: [[0, { e: 'happy', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 520, '@ TAG YOUR SUB', eb(P(lt, .1, .4)), '#ffd400', OUT, 50); bubble(230, 790, 'NEVER GIVE UP!', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), -60); } }
  });


  // ---------- club roulette + "Why it sucks being a <club> fan" ----------
  const CLUBS = [
    { n: 'CHELSEA', t: 'CFC', c1: '#034694', c2: '#ffffff', p: 'plain' }, { n: 'ARSENAL', t: 'AFC', c1: '#ef0107', c2: '#ffffff', p: 'chief' },
    { n: 'LIVERPOOL', t: 'LFC', c1: '#c8102e', c2: '#ffffff', p: 'plain' }, { n: 'MAN CITY', t: 'MCFC', c1: '#6cabdd', c2: '#ffffff', p: 'plain' },
    { n: 'MAN UNITED', t: 'MUFC', c1: '#da291c', c2: '#fbe122', p: 'plain', tc: '#fbe122' }, { n: 'REAL MADRID', t: 'RM', c1: '#ffffff', c2: '#e0b84a', p: 'chief', tc: '#e0b84a' },
    { n: 'BARCELONA', t: 'FCB', c1: '#a50044', c2: '#004d98', p: 'stripes', tc: '#ffd400' }, { n: 'BAYERN', t: 'FCB', c1: '#dc052d', c2: '#0066b2', p: 'half' },
    { n: 'DORTMUND', t: 'BVB', c1: '#fde100', c2: '#111111', p: 'band', tc: '#111' }, { n: 'JUVENTUS', t: 'J', c1: '#ffffff', c2: '#111111', p: 'stripes', tc: '#e0b84a' },
    { n: 'AC MILAN', t: 'ACM', c1: '#d81e2c', c2: '#111111', p: 'stripes' }, { n: 'PSG', t: 'PSG', c1: '#004170', c2: '#da291c', p: 'vband' },
    { n: 'INTER', t: 'I', c1: '#0b4ea2', c2: '#111111', p: 'stripes' }, { n: 'KAA GENT', t: 'KAAG', c1: '#0b4ea2', c2: '#ffffff', p: 'band' }, { n: 'TOTTENHAM', t: 'THFC', c1: '#ffffff', c2: '#132257', p: 'chief', tc: '#132257' },
    { n: 'KV MECHELEN', t: 'KVM', c1: '#ffd400', c2: '#e30613', p: 'stripes', tc: '#111' }, { n: 'CLUB BRUGGE', t: 'CB', c1: '#0a5eb0', c2: '#111111', p: 'stripes' },
    { n: 'NEWCASTLE', t: 'NUFC', c1: '#ffffff', c2: '#111111', p: 'stripes' }, { n: 'ANDERLECHT', t: 'RSCA', c1: '#4b2a84', c2: '#ffffff', p: 'chief' },
    { n: 'KRC GENK', t: 'KRC', c1: '#0055a4', c2: '#ffffff', p: 'vband', tc: '#ffffff' }, { n: 'HULL CITY', t: 'HULL', c1: '#f5a12d', c2: '#111111', p: 'stripes' }, { n: 'ANTWERP', t: 'RAFC', c1: '#d8102e', c2: '#ffffff', p: 'sash' },
    { n: 'BEERSCHOT', t: 'KB', c1: '#5b2d86', c2: '#ffffff', p: 'half' }, { n: 'LEEDS UNITED', t: 'LUFC', c1: '#ffffff', c2: '#1d428a', p: 'chief', tc: '#1d428a' }, { n: 'SK BEVEREN', t: 'SKB', c1: '#ffd400', c2: '#1f4fa0', p: 'band' },
    { n: 'UNION SG', t: 'USG', c1: '#ffd400', c2: '#1f3f8a', p: 'half' }, { n: 'BENFICA', t: 'SLB', c1: '#e30613', c2: '#ffffff', p: 'chief' },
    { n: 'SINT-TRUIDEN', t: 'STVV', c1: '#ffd400', c2: '#0a2a6e', p: 'vband' }, { n: 'SPORTING', t: 'SCP', c1: '#00843d', c2: '#ffffff', p: 'band', tc: '#111' },
    { n: 'WESTERLO', t: 'KVCW', c1: '#ffd400', c2: '#1f4fa0', p: 'chief' }, { n: 'PORTO', t: 'FCP', c1: '#ffffff', c2: '#0047ab', p: 'stripes' }, { n: 'SHAKHTAR', t: 'FCSD', c1: '#f47a20', c2: '#111111', p: 'stripes' },
    { n: 'STANDARD LIÈGE', t: 'SL', c1: '#d81e2c', c2: '#ffffff', p: 'chief' }, { n: 'BOLOGNA', t: 'BFC', c1: '#a6192e', c2: '#1a2d6b', p: 'half' },
    { n: 'TELSTAR', t: 'TEL', c1: '#ffffff', c2: '#1e5aa8', p: 'band' }, { n: 'EVERTON', t: 'EFC', c1: '#003399', c2: '#ffffff', p: 'chief' }, { n: 'FCSB', t: 'FCSB', c1: '#d71920', c2: '#1f3f8a', p: 'half' }, { n: 'NORWICH', t: 'NCFC', c1: '#fff200', c2: '#00a650', p: 'band' },
    { n: 'LEVSKI', t: 'PFCL', c1: '#1a4fa0', c2: '#ffffff', p: 'band' }, { n: 'ACADÉMICA', t: 'AAC', c1: '#111111', c2: '#ffffff', p: 'chief' }, { n: 'NAPOLI', t: 'SSCN', c1: '#12a0d7', c2: '#ffffff', p: 'chief' },
    { n: 'VITESSE', t: 'SBV', c1: '#ffd400', c2: '#111111', p: 'stripes' }, { n: 'FIORENTINA', t: 'ACF', c1: '#4f2683', c2: '#ffffff', p: 'chief' },
    { n: 'ADO DEN HAAG', t: 'ADO', c1: '#00a650', c2: '#ffd400', p: 'half' }, { n: 'LECCE', t: 'USL', c1: '#ffd400', c2: '#d0021b', p: 'stripes' },
    { n: 'WILLEM II', t: 'W II', c1: '#d0021b', c2: '#1a3fa0', p: 'stripes' }, { n: 'CRYSTAL PALACE', t: 'CPFC', c1: '#1b458f', c2: '#c4122e', p: 'stripes' },
    { n: 'RODA JC', t: 'RJC', c1: '#ffd400', c2: '#111111', p: 'band' }, { n: 'WOLVES', t: 'WWFC', c1: '#fdb913', c2: '#231f20', p: 'chief' },
    { n: 'RKC WAALWIJK', t: 'RKC', c1: '#ffe600', c2: '#1a3fa0', p: 'half' }, { n: 'BRIGHTON', t: 'BHA', c1: '#0057b8', c2: '#ffffff', p: 'stripes' },
    { n: 'MAMELODI SUNDOWNS', t: 'MSFC', c1: '#ffd400', c2: '#00843d', p: 'sash' }, { n: 'LEICESTER CITY', t: 'LCFC', c1: '#003090', c2: '#fdbe11', p: 'chief' },
    { n: 'GENOA', t: 'GFC', c1: '#a2182b', c2: '#0d1e4c', p: 'half' }, { n: 'SUNDERLAND', t: 'SAFC', c1: '#eb172b', c2: '#ffffff', p: 'stripes' },
    { n: 'DINAMO BUCURESTI', t: 'DIN', c1: '#d1121b', c2: '#ffffff', p: 'band' }, { n: 'PLYMOUTH ARGYLE', t: 'PAFC', c1: '#00553e', c2: '#ffffff', p: 'chief' },
    { n: 'ORLANDO PIRATES', t: 'OPFC', c1: '#111111', c2: '#ffffff', p: 'chief' }, { n: 'REAL MADRID', t: 'RMA', c1: '#ffffff', c2: '#febe10', p: 'sash' },
    { n: 'AEK ATHENS', t: 'AEK', c1: '#ffd400', c2: '#111111', p: 'chief' }, { n: 'IPSWICH TOWN', t: 'ITFC', c1: '#0044a9', c2: '#ffffff', p: 'half' },
    { n: 'JUVENTUS', t: 'JUV', c1: '#ffffff', c2: '#111111', p: 'stripes' }, { n: 'NEC NIJMEGEN', t: 'NEC', c1: '#d4001a', c2: '#008a3e', p: 'half' },
    { n: 'WEST HAM', t: 'WHU', c1: '#7a263a', c2: '#1bb1e7', p: 'chief' }, { n: 'AJAX', t: 'AFC', c1: '#ffffff', c2: '#d2122e', p: 'vband' },
    { n: 'NOTTINGHAM FOREST', t: 'NFFC', c1: '#dd0000', c2: '#ffffff', p: 'chief' }, { n: 'PSV EINDHOVEN', t: 'PSV', c1: '#e3001b', c2: '#ffffff', p: 'stripes' },
    { n: 'OSIJEK', t: 'NKO', c1: '#ffffff', c2: '#1f5fbf', p: 'half' }, { n: 'ASTON VILLA', t: 'AVFC', c1: '#670e36', c2: '#95bfe5', p: 'chief' },
    { n: 'HAJDUK SPLIT', t: 'HNK', c1: '#ffffff', c2: '#d8232a', p: 'half' }, { n: 'CARDIFF CITY', t: 'CCFC', c1: '#0070b5', c2: '#ffffff', p: 'band' },
    { n: 'CSKA SOFIA', t: 'CSKA', c1: '#d1121b', c2: '#ffffff', p: 'chief' }, { n: 'BRENTFORD', t: 'BFC', c1: '#e30613', c2: '#ffffff', p: 'stripes' },
    { n: 'FORTUNA SITTARD', t: 'FOR', c1: '#ffd700', c2: '#00843d', p: 'vband' }, { n: 'MIDDLESBROUGH', t: 'MFC', c1: '#e11b22', c2: '#ffffff', p: 'band' },
    { n: 'COVENTRY CITY', t: 'COV', c1: '#5bb6ea', c2: '#ffffff', p: 'chief' }, { n: 'LUDOGORETS', t: 'LUDO', c1: '#00843d', c2: '#ffffff', p: 'band' },
    { n: 'JAGIELLONIA', t: 'JAG', c1: '#ffd200', c2: '#d6001c', p: 'half' }, { n: 'FULHAM', t: 'FFC', c1: '#ffffff', c2: '#111111', p: 'chief' },
    { n: 'PEC ZWOLLE', t: 'PEC', c1: '#0057b8', c2: '#ffffff', p: 'band' }, { n: 'HERTHA BERLIN', t: 'BSC', c1: '#005ca9', c2: '#ffffff', p: 'stripes' }
  ];
  function rouletteOrder(seed) { const r = R7(seed || 7), a = CLUBS.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // float position (index under the pointer) at local time lt
  function rpos(lt, cfg) {
    const N = cfg.order.length, ti = cfg.order.findIndex(c => c.n === cfg.target);
    if (!cfg.land) return lt * 7 + (cfg.seed || 0);
    const T1 = cfg.spin * .8, start = ti - N * 3 - 1.6, near = ti - .9;
    if (lt <= T1) return lerp(start, near, eo(lt / T1));
    if (lt <= T1 + .25) return near;
    return lerp(near, ti, eb(P(lt, T1 + .25, cfg.spin)));
  }
  function roulette(lt, cfg, y = 560) {
    const N = cfg.order.length, pos = rpos(lt, cfg), landed = cfg.land && lt >= cfg.spin;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.roundRect(-20, y - 105, W + 40, 210, 0); ctx.fillStyle = 'rgba(15,18,40,.78)'; ctx.fill();
    ctx.fillStyle = '#ffd400'; ctx.fillRect(0, y - 109, W, 6); ctx.fillRect(0, y + 103, W, 6);
    for (let k = Math.floor(pos) - 4; k <= Math.floor(pos) + 4; k++) {
      const x = 540 + (k - pos) * 190, c = cfg.order[((k % N) + N) % N], d = Math.abs(x - 540) / 540;
      const sc = (1.25 - d * .45) * (landed && Math.abs(x - 540) < 20 ? 1 + .12 * Math.sin(P(lt, cfg.spin, cfg.spin + .4) * Math.PI) : 1);
      ctx.globalAlpha = 1 - Math.min(.65, d * .9); crest(x, y, c, sc * 1.35); ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.arc(540, y, 98, 0, Math.PI * 2); ctx.lineWidth = 10; ctx.strokeStyle = landed ? '#ffd400' : '#e8364f'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(540, y - 135); ctx.lineTo(515, y - 175); ctx.lineTo(565, y - 175); ctx.closePath(); ctx.fillStyle = '#e8364f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
  }
  function confetti2d(t, k, cols) { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const r = R7(21); for (let i = 0; i < 160; i++) { const x = r() * W + Math.sin(t * 2 + i) * 30, y = ((r() * H * .9 + t * (300 + r() * 200)) % (H + 100)) - 100; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.globalAlpha = k; ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); } ctx.restore(); }
  function scrTitle(l1, l2, k2, col2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); txt(l1, 540, 250, 66, '#fff', 900, 'center', 16); if (l2) { ctx.translate(540, 360); const k = k2 == null ? 1 : k2; ctx.scale(lerp(1.8, 1, eo(Math.min(1, k))), lerp(1.8, 1, eo(Math.min(1, k)))); ctx.globalAlpha = Math.min(1, k * 2); const fz = l2.length > 14 ? 62 : 92; ctx.font = `900 ${fz}px Inter Display`; const w = ctx.measureText(l2).width + 70; ctx.beginPath(); ctx.roundRect(-w / 2, -fz * .67, w, fz * 1.35, 20); ctx.fillStyle = col2 || '#ffd400'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke(); txt(l2, 0, 4, fz, col2 && col2 !== '#ffd400' && col2 !== '#ffffff' ? '#fff' : OUT, 900); } ctx.restore(); }
  for (let i = 0; i < 11; i++) CH['k' + i] = { skin: ['#ffd9b8', '#c98d63', '#e8b08a', '#8a5a3c', '#f0c19a'][i % 5], shirt: '#034694', trim: '#fff', number: String([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11][i]), pants: '#fff', shoes: '#111', hair: ['spiky', 'short', 'buzz', 'slick'][i % 4], hairColor: ['#2a1a10', '#c9a46a', '#120a05', '#6a4a2a'][i % 4], bw: .95, blinkPh: i * .3 };
  CH.finn = { skin: '#ffd9b8', shirt: '#b9bec9', trim: '#8a8f9c', pants: '#2b2f4a', shoes: '#111', hair: 'spiky', hairColor: '#6a4a2a', bw: 1, blinkPh: .4 };
  const FANKIT = () => (spec && spec.fanKit) || { shirt: '#034694', trim: '#ffffff', pants: '#ffffff' };
  const ROUL = s => ({ order: rouletteOrder(s.seed), target: s.club || 'CHELSEA', spin: s.cues && s.cues.land != null ? s.cues.land : 2.4, land: true, seed: s.seed });
  function shirtProp(x, y, k, label, num) { if (k <= 0) return; const K = FANKIT(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const sh = new Path2D(); sh.moveTo(-80, -150); sh.lineTo(-140, -110); sh.lineTo(-115, -60); sh.lineTo(-88, -72); sh.lineTo(-88, 60); sh.lineTo(88, 60); sh.lineTo(88, -72); sh.lineTo(115, -60); sh.lineTo(140, -110); sh.lineTo(80, -150); sh.quadraticCurveTo(0, -120, -80, -150); sh.closePath(); ctx.fillStyle = K.shirt; ctx.fill(sh); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(sh); txt(label, 0, -70, 30, K.trim, 900); txt(num, 0, 0, 80, K.trim, 900, 'center', 8); ctx.restore(); }
  Object.assign(SHOTS, {
    fanhook: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, clubCrowd: false,
      cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: 1 } },
      looks: { finn: [['land', .55, null]] },
      acts: { finn: [[0, { e: 'surprised', p: 'idle', m: { lookY: -.5 } }], ['land', .55, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }]] },
      extra: (lt, t) => { const s = CUR, cfg = ROUL(s), L = cfg.spin; roulette(lt, cfg); scrTitle('WHY IT SUCKS BEING ' + ((spec && spec.article) || 'A'), lt < L ? '. . .' : (s.club || 'CHELSEA') + ' FAN', lt < L ? 1 : P(lt, L, L + .3), lt < L ? '#ffffff' : ((spec && spec.titleBg) || FANKIT().shirt)); confetti2d(t, P(lt, L, L + .2), [FANKIT().shirt, '#ffffff', '#ffd400']); } },
    fan7: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .66 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'holdCashUp', m: { jump: .3 } }], ['sold', .45, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['newshirt', .62, { e: 'happy', p: 'holdCashUp' }], ['again', .78, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { shirtProp(200, 1100, eb(P(lt, .2, .5)), 'STAR', '10'); const ag = cue('again', .78); pill(200, 820, lt < ag ? 'NEXT SEASON: SOLD 💸' : 'SOLD TOO 💸💸', eb(P(lt, cue('sold', .45), cue('sold', .45) + .3)), '#e8364f', '#fff', 36); if (lt > ag - .4) shirtProp(200, 1100, 1, 'STAR 2', '11'); } },
    fan9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .74 }, coach: { x: 230, scale: 1 } },
      looks: { coach: [['new', .6, { capColor: '#e8364f', skin: '#c98d63', hairColor: '#120a05' }]] },
      acts: { finn: [[0, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: 1 } }], ['new', .6, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]], coach: [[0, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: -1 } }], ['new', .6, { e: 'confident', p: 'crossed', m: { lookX: -1 } }], ['teacher', .7, { e: 'neutral', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { const n = cue('new', .6); statCard(230, 300, 'MANAGERS', [['THIS SEASON', lt < n ? 1 : 2, lt < n]], eb(P(lt, .1, .4))); pill(230, 780, 'NEW MANAGER 🎄', eb(P(lt, n, n + .3)) * (1 - P(lt, cue('teacher', .7) - .2, cue('teacher', .7))), '#fff', OUT, 36); bubble(230, 760, 'FAVOURITE MANAGER?', eb(P(lt, cue('teacher', .7), cue('teacher', .7) + .3)) * (1 - P(lt, cue('week', .88) - .1, cue('week', .88))), 60); bubble(-260, 860, "THIS WEEK'S? 🤷", eb(P(lt, cue('week', .88), cue('week', .88) + .3)), 0); } },
    fan12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [.5, FC], [1, { x: 0, y: 940, z: .82 }]],
      cast: Object.fromEntries([...Array(11)].map((_, i) => ['k' + i, { x: -600 + i * 120, scale: .62 }])),
      extra: (lt) => { pill(0, 560, '📸 DRONE REQUIRED', eb(P(lt, cue('wide', .5), cue('wide', .5) + .3)), '#fff', OUT, 40); } },
    fan14: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'neutral' }], ['dad', .45, { e: 'ecstatic', p: 'cheer' }], ['twelfth', .85, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'happy' }], ['twelfth', .85, { e: 'despair', p: 'crossed' }], ['nice', .9, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { const tw = cue('twelfth', .85); statCard(0, 280, 'TRANSFERS', [['SPENT', (v => v >= 1000 ? '€1 BILLION' : '€' + v + 'M')(Math.round(lerp(0, 1000, P(lt, .2, cue('dad', .45))))), true]], eb(P(lt, .1, .4))); bubble(-230, 760, "WE'LL WIN EVERYTHING!", eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)) * (1 - P(lt, tw - .2, tw)), 60); pill(0, 660, 'FINAL TABLE: 12TH 😐', eb(P(lt, tw, tw + .3)), '#e8364f', '#fff', 40); pill(0, 820, 'AT LEAST THE SHIRTS ARE NICE 👕', eb(P(lt, cue('nice', .9), cue('nice', .9) + .3)), '#fff', OUT, 32); } },
    fan16: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16 · MUNICH', captionTop: 1235, bright: .8, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .6 } }], ['win', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: 1 } }], ['expect', .85, { e: 'neutral', ex: { mouthCurve: -.3 }, p: 'crossed', propR: null, m: { jump: 0 } }]] },
      extra: (lt, t) => { const w = cue('win', .7), ex = cue('expect', .85); scoreboard(lt < w ? 'PENALTIES 3 – 3' : 'PENALTIES 4 – 3', lt < w ? 'CHAMPIONS LEAGUE FINAL' : 'CHAMPIONS OF EUROPE 🏆'); confetti2d(t, P(lt, w, w + .2) * (1 - P(lt, ex, ex + .3)), [FANKIT().shirt, '#ffffff', '#ffd400']); pill(0, 820, 'TERRIBLE. NOW YOU EXPECT IT 😩', eb(P(lt, ex, ex + .3)), '#fff', OUT, 34); } },
    fan17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'idle' }], ['loan', .72, { e: 'shock', p: 'handsOnHead' }], ['item', .88, { e: 'wink', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => { shirtProp(240, 1120, eb(P(lt, .2, .5)), 'NEW GUY', '7'); statCard(240, 300, 'CONTRACT', [['YEARS', 8, true]], eb(P(lt, cue('eight', .5), cue('eight', .5) + .3))); pill(240, 760, 'JANUARY: ON LOAN ✈️', eb(P(lt, cue('loan', .72), cue('loan', .72) + .3)), '#e8364f', '#fff', 36); pill(240, 880, "COLLECTOR'S ITEM 🏷️", eb(P(lt, cue('item', .88), cue('item', .88) + .3)), '#ffd400', OUT, 34); } },
    fanthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'hips' }]] },
      extra: (lt) => { [['MANAGER', 'mgr', .4], ['PLAYERS', 'pl', .6], ['OWNER', 'own', .8]].forEach(([l, n, f], i) => pill(-300 + i * 300, 560, l + ' 🔄', eb(P(lt, cue(n, f), cue(n, f) + .3)), '#fff', OUT, 34)); } },
    fancolour: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['boring', .5, { e: 'wink', p: 'holdCashUp', propR: 'scarf' }]] },
      extra: (lt) => pill(0, 640, 'NEVER BORING 😎', eb(P(lt, cue('boring', .5), cue('boring', .5) + .3)), FANKIT().shirt, '#fff', 50) },
    fanout: { set: 'flat', flat: (t) => bgStadium(t, false), captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['next', .45, { e: 'surprised', p: 'shrug', m: { lookY: -.5 } }]] },
      extra: (lt, t) => { const n = cue('next', .45); if (lt < n) { scrTitle('@ TAG ' + ((spec && spec.article) || 'A') + ' ' + (CUR.club || 'CHELSEA') + ' FAN', (spec && spec.tagLine) || 'STILL RECOVERING 🩹', 1, '#ffffff'); } else { roulette(lt - n, Object.assign(ROUL(CUR), { land: false, seed: 3 })); scrTitle('NEXT: WHY IT SUCKS BEING A', '. . . FAN? 👇', 1, '#ffffff'); } } }
  });


  // ---------- indoor / city flat sets (less pitch, more locations) ----------
  function floor(y, c1, c2) { ctx.fillStyle = c1; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = c2; for (let x = -200; x < W + 200; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.lineTo(x + 60 + (x - 540) * .9, H); ctx.lineTo(x + (x - 540) * .9, H); ctx.closePath(); ctx.fill(); } ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(0, y, W, 14); }
  function bgLiving(t, tv) {
    ctx.fillStyle = '#f2d9b8'; ctx.fillRect(0, 0, W, 1250); ctx.fillStyle = '#ead0ad'; for (let x = 0; x < W; x += 80) ctx.fillRect(x, 0, 40, 1250);
    // window with drifting clouds
    ctx.save(); ctx.beginPath(); ctx.rect(70, 260, 260, 300); ctx.clip(); ctx.fillStyle = '#7fc6f5'; ctx.fillRect(70, 260, 260, 300); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const x = ((t * 20 + i * 140) % 420) + 20; ctx.beginPath(); ctx.arc(x, 330 + i * 70, 26, 0, 7); ctx.arc(x + 30, 320 + i * 70, 32, 0, 7); ctx.fill(); } ctx.restore();
    ctx.lineWidth = 12; ctx.strokeStyle = '#fff'; ctx.strokeRect(70, 260, 260, 300); ctx.beginPath(); ctx.moveTo(200, 260); ctx.lineTo(200, 560); ctx.stroke();
    // lamp + plant
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(946, 640, 8, 600); ctx.beginPath(); ctx.moveTo(900, 640); ctx.lineTo(1000, 640); ctx.lineTo(975, 560); ctx.lineTo(925, 560); ctx.closePath(); ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.save(); ctx.globalAlpha = .18 + .05 * Math.sin(t * 3); ctx.beginPath(); ctx.moveTo(925, 640); ctx.lineTo(820, 1000); ctx.lineTo(1080, 1000); ctx.lineTo(975, 640); ctx.fillStyle = '#ffe9a8'; ctx.fill(); ctx.restore();
    // TV
    ctx.fillStyle = '#20233a'; ctx.beginPath(); ctx.roundRect(330, 330, 420, 270, 18); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(348, 348, 384, 234, 8); ctx.clip(); ctx.fillStyle = '#1b5e2f'; ctx.fillRect(348, 348, 384, 234); ctx.fillStyle = '#227a3a'; for (let x = 348; x < 732; x += 48) ctx.fillRect(x, 348, 24, 234); if (tv) tv(540, 465); ctx.restore();
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(470, 600, 140, 20);
    floor(1250, '#b98a5a', '#a87a4a');
    ctx.beginPath(); ctx.ellipse(540, 1480, 420, 80, 0, 0, 7); ctx.fillStyle = '#c94f6a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function bgClass(t, board) {
    ctx.fillStyle = '#cfe6d6'; ctx.fillRect(0, 0, W, 1250);
    ctx.fillStyle = '#2f4a3a'; ctx.beginPath(); ctx.roundRect(140, 300, 800, 380, 12); ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = '#8a5a34'; ctx.stroke();
    if (board) board(540, 490); ctx.fillStyle = '#fff'; ctx.fillRect(820, 690, 60, 10);
    // clock ticking
    ctx.beginPath(); ctx.arc(980, 200, 56, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); const a = Math.floor(t) * Math.PI / 30; ctx.beginPath(); ctx.moveTo(980, 200); ctx.lineTo(980 + Math.sin(a) * 44, 200 - Math.cos(a) * 44); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(980, 200); ctx.lineTo(980 + 26, 200); ctx.lineWidth = 7; ctx.stroke();
    // pennants
    for (let i = 0; i < 9; i++) { const x = 60 + i * 120, y = 160 + Math.sin(t * 2 + i) * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 100, y); ctx.lineTo(x + 50, y + 60); ctx.closePath(); ctx.fillStyle = ['#e8364f', '#ffd400', '#1f6fe0', '#2fbf71'][i % 4]; ctx.fill(); }
    floor(1250, '#d8c3a0', '#cbb390');
    for (const x of [140, 940]) { ctx.fillStyle = '#c98a3c'; ctx.beginPath(); ctx.roundRect(x - 110, 1300, 220, 30, 6); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillRect(x - 100, 1330, 12, 120); ctx.fillRect(x + 88, 1330, 12, 120); }
  }
  function bgFood(t) {
    ctx.fillStyle = '#2b2f4a'; ctx.fillRect(0, 0, W, 1250);
    // hanging lights swinging
    for (let i = 0; i < 5; i++) { const x = 120 + i * 210, sw = Math.sin(t * 1.5 + i) * 12; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sw, 170); ctx.stroke(); ctx.beginPath(); ctx.arc(x + sw, 190, 26, Math.PI, 0); ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.save(); ctx.globalAlpha = .12; ctx.beginPath(); ctx.moveTo(x + sw - 26, 190); ctx.lineTo(x + sw - 120, 700); ctx.lineTo(x + sw + 120, 700); ctx.lineTo(x + sw + 26, 190); ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.restore(); }
    // counters
    const shops = [['🧀 THE CHEESE ROOM', '#ffd400', OUT], ['🍔 BURGERS', '#e8364f', '#fff'], ['🍺 BREWERY', '#2fbf71', '#fff']];
    shops.forEach(([n, bg, fg], i) => { const x = 60 + i * 340; ctx.beginPath(); ctx.roundRect(x, 520, 300, 70, 10); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt(n, x + 150, 556, 30, fg, 900); ctx.fillStyle = '#d9c3a0'; ctx.fillRect(x, 600, 300, 260); ctx.strokeRect(x, 600, 300, 260); });
    for (let i = 0; i < 4; i++) { const x = 120 + i * 50; ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x + 40, 700); ctx.lineTo(x + 20, 660); ctx.closePath(); ctx.fillStyle = '#ffcf4a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
    // fans walking past
    for (let i = 0; i < 6; i++) { const x = ((t * (60 + i * 15) + i * 220) % (W + 200)) - 100, y = 1000; ctx.fillStyle = i % 2 ? '#ffffff' : '#132257'; ctx.beginPath(); ctx.roundRect(x - 22, y - 60, 44, 70, 12); ctx.fill(); ctx.fillStyle = '#f0c19a'; ctx.beginPath(); ctx.arc(x, y - 78, 18, 0, 7); ctx.fill(); }
    floor(1250, '#8a8f9c', '#7d828f');
  }
  function bgAirport(t) {
    ctx.fillStyle = '#e8eefc'; ctx.fillRect(0, 0, W, 1250);
    ctx.fillStyle = '#9fd2f5'; ctx.fillRect(0, 380, W, 520); ctx.fillStyle = '#c9ced8'; ctx.fillRect(0, 820, W, 80);
    const px = ((t * 160) % (W + 600)) - 300, py = 760 - Math.max(0, px - 300) * .35;
    ctx.save(); ctx.translate(px, py); ctx.rotate(-Math.min(.3, Math.max(0, px - 300) * .0012)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-140, -26, 280, 52, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-70, 70); ctx.lineTo(-30, 70); ctx.lineTo(30, 0); ctx.closePath(); ctx.fillStyle = '#dc052d'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, -20); ctx.lineTo(-150, -70); ctx.lineTo(-110, -70); ctx.lineTo(-90, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    for (let x = 0; x <= W; x += 180) { ctx.fillStyle = '#5a6a8a'; ctx.fillRect(x - 6, 380, 12, 520); }
    // departures board
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(160, 120, 760, 220, 14); ctx.fill(); txt('DEPARTURES', 540, 160, 32, '#ffd400', 900);
    [['MUNICH', 'BOARDING', '#2fbf71'], ['MADRID', 'ON TIME', '#fff'], ['BILBAO', 'ON TIME', '#fff']].forEach(([c, st, col], i) => { const fl = (Math.floor(t * 3) + i) % 7 === 0; txt(fl ? '------' : c, 300, 210 + i * 42, 28, '#fff', 800, 'left'); txt(st, 880, 210 + i * 42, 28, col, 800, 'right'); });
    floor(1250, '#d8dce6', '#ccd0da');
  }
  function bgCityNight(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, '#0a0f2e'); g.addColorStop(1, '#2a1b4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // fireworks
    for (let i = 0; i < 3; i++) { const ph = (t * .6 + i / 3) % 1, x = 200 + i * 340, y = 300 + i * 40, r = ph * 170, c = ['#ffffff', '#ffd400', '#7fd8ff'][i]; ctx.globalAlpha = 1 - ph; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    // skyline with lit windows
    const r = R7(31); for (let x = 0; x < W; x += 110) { const h = 260 + r() * 260; ctx.fillStyle = '#1c1640'; ctx.fillRect(x, 1250 - h, 100, h); for (let wy = 1250 - h + 20; wy < 1230; wy += 44) for (let wx = x + 14; wx < x + 90; wx += 30) if (r() < .55) { ctx.fillStyle = 'rgba(255,220,140,.85)'; ctx.fillRect(wx, wy, 14, 20); } }
    // jumping crowd silhouettes
    for (let i = 0; i < 14; i++) { const x = 40 + i * 76, j = Math.abs(Math.sin(t * 5 + i)) * 18; ctx.fillStyle = '#0d0a24'; ctx.beginPath(); ctx.roundRect(x - 22, 1190 - j, 44, 80, 12); ctx.fill(); ctx.beginPath(); ctx.arc(x, 1172 - j, 18, 0, 7); ctx.fill(); ctx.strokeStyle = '#0d0a24'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 18, 1200 - j); ctx.lineTo(x - 30, 1150 - j); ctx.moveTo(x + 18, 1200 - j); ctx.lineTo(x + 30, 1150 - j); ctx.stroke(); }
    floor(1250, '#3a3550', '#332e48');
  }
  function lasagne(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 20, 120, 30, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#e8473a' : '#f5d58a'; ctx.fillRect(-80, -40 + i * 14, 160, 14); } ctx.strokeRect(-80, -40, 160, 56); ctx.restore(); }
  const FK = () => FANKIT();
  Object.assign(SHOTS, {
    sp7: { set: 'flat', flat: (t, lt) => bgLiving(t, (x, y) => { const L = cue('lose', .9); txt(lt < L ? 'LAST DAY OF THE SEASON' : 'WEST HAM 2–1 SPURS', x, y - 50, 26, '#fff', 900, 'center', 6); txt(lt < L ? 'WIN = CHAMPIONS LEAGUE' : 'FULL TIME', x, y + 10, 24, lt < L ? '#ffd400' : '#ff5a6a', 900, 'center', 6); }), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .66 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['food', .7, { e: 'shock', p: 'handsOnHead' }], ['lose', .9, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { const la = cue('lasagne', .5); lasagne(230, 1160, eb(P(lt, la, la + .3))); pill(230, 1000, 'LASAGNE 🍝', eb(P(lt, la, la + .3)) * (1 - P(lt, cue('food', .7) - .1, cue('food', .7))), '#fff', OUT, 34); pill(230, 1000, 'FOOD POISONING 🤢', eb(P(lt, cue('food', .7), cue('food', .7) + .3)), '#2fbf71', '#fff', 34); } },
    sp10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('CALENDAR', x, y - 120, 36, '#fff', 800); txt('ST TOTTERINGHAM\'S DAY 🎉', x, y - 30, 40, '#ffd400', 900); const k = P(lt, cue('every', .8), cue('every', .8) + .4); if (k > 0) { ctx.globalAlpha = k; txt('(ALMOST) EVERY YEAR', x, y + 60, 34, '#fff', 800); ctx.globalAlpha = 1; } }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { kidR: { x: -350, scale: .64 }, finn: { x: 0, scale: .66 }, k1: { x: 340, scale: .64 } }, looks: { k1: [[null, 0, { shirt: '#ef0107', trim: '#fff', number: '14' }]] },
      acts: { kidR: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]], k1: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['every', .8, { e: 'despair', p: 'handsOnHead' }]] } },
    sp13: { set: 'flat', flat: (t, lt) => bgLiving(t, (x, y) => { const L = cue('lose', .6); txt('CHAMPIONS LEAGUE FINAL · MADRID', x, y - 60, 20, '#ffd400', 900, 'center', 5); txt(lt < L ? 'SPURS 0–0 LIVERPOOL' : 'SPURS 0–2 LIVERPOOL', x, y, 32, '#fff', 900, 'center', 6); }), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .4 } }], ['lose', .6, { e: 'despair', p: 'idle', m: { jump: 0 } }], ['hey', .85, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => pill(0, 760, 'BUT HEY… YOU GOT THERE 👍', eb(P(lt, cue('hey', .85), cue('hey', .85) + .3)), '#fff', OUT, 34) },
    sp15: { set: 'flat', flat: bgFood, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -60, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['cheese', .45, { e: 'happy', p: 'holdCashUp' }], ['trophy', .7, { e: 'surprised', p: 'shrug' }], ['ahead', .85, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => { statCard(300, 300, 'NEW STADIUM', [['COST', '£1 BILLION+', true], ['CHEESE ROOM', '✓', true], ['TROPHY ROOM', lt > cue('trophy', .7) ? '…' : '', false]], eb(P(lt, .1, .4))); pill(-60, 900, "LET'S NOT GET AHEAD OF OURSELVES", eb(P(lt, cue('ahead', .85), cue('ahead', .85) + .3)), '#fff', OUT, 28); } },
    sp16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .9 }, k8: { x: 260, scale: .9 } },
      looks: { k8: [[null, 0, { shirt: '#ffffff', trim: '#132257', number: '10', pants: '#132257' }], ['bayern', .45, { shirt: '#dc052d', trim: '#fff', number: '9', pants: '#dc052d' }]] },
      move: { k8: [[0, 260], ['bayern', .45, 260], [1, 560]] },
      acts: { finn: [[0, { e: 'worried', p: 'waveR', m: { wave: 1, lookX: 1 } }], ['nothing', .82, { e: 'surprised', p: 'shrug' }]], k8: [[0, { e: 'neutral', m: { lookX: 1 } }], ['bayern', .45, { e: 'happy', p: 'waveR', m: { walk: .8, wave: 1, lookX: 1 } }]] },
      extra: (lt) => pill(0, 760, 'EVEN BAYERN WIN NOTHING 🤯', eb(P(lt, cue('nothing', .82), cue('nothing', .82) + .3)), '#e8364f', '#fff', 34) },
    sp17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .92 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['win', .4, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['how', .75, { e: 'surprised', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { const w = cue('win', .4); if (lt > w && lt < cue('how', .75)) trophy(0, 1400 - 553 * .92 - 250, 1.1, t, 'EUROPA LEAGUE'); confetti2d(t, P(lt, w, w + .2) * (1 - P(lt, cue('how', .75), cue('how', .75) + .3)), ['#ffffff', '#132257', '#ffd400']); bubble(160, 760, 'HOW DO WE CELEBRATE?? 🤔', eb(P(lt, cue('how', .75), cue('how', .75) + .3)), -100); } },
    spthing: { set: 'flat', flat: bgFood, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .92 } },
      acts: { finn: [[0, { e: 'neutral', p: 'hips', m: { tremble: .2 } }]] }, extra: (lt) => pill(0, 760, 'NEVER EASY 😮‍💨', eb(P(lt, cue('easy', .6), cue('easy', .6) + .3)), '#fff', OUT, 44) },
    spworth: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }], ['prob', .75, { e: 'neutral', ex: { mouthCurve: -.2 }, p: 'shrug' }]] },
      extra: (lt) => { pill(0, 640, 'ALL WORTH IT 💙', eb(P(lt, .3, .6)) * (1 - P(lt, cue('prob', .75) - .1, cue('prob', .75))), '#132257', '#fff', 46); pill(0, 640, '…PROBABLY 🤷', eb(P(lt, cue('prob', .75), cue('prob', .75) + .3)), '#fff', OUT, 46); } }
  });


  // ---------- Arsenal + Man United fan episodes ----------
  CH.grandpa = { skin: '#f0c19a', shirt: '#7a5236', trim: '#e8d8b8', pants: '#3a3f52', shoes: '#111', hair: 'bald', hairColor: '#ddd', mustache: true, glasses: true, bw: 1.15, blinkPh: 2.7 };
  CH.ronaldo7 = { skin: '#d9a57a', shirt: '#da291c', trim: '#fff', number: '7', pants: '#fff', shoes: '#111', hair: 'slick', hairColor: '#1d1410', bw: 1, blinkPh: .8 };
  CH.spursMate = { skin: '#ffd9b8', shirt: '#ffffff', trim: '#132257', number: '10', pants: '#132257', shoes: '#111', hair: 'short', hairColor: '#c9a46a', bw: 1, blinkPh: 1.9 };
  function shelf(y, n, kind, lt, t0, step) { ctx.fillStyle = '#7a5236'; ctx.fillRect(40, y, 470, 18); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.strokeRect(40, y, 470, 18);
    for (let i = 0; i < n; i++) { const k = eb(P(lt, t0 + i * step, t0 + i * step + .25)); if (k <= 0) continue; const x = 80 + (i % 7) * 64;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      if (kind === 'cup') { ctx.beginPath(); ctx.moveTo(-18, -60); ctx.lineTo(18, -60); ctx.quadraticCurveTo(18, -24, 4, -18); ctx.lineTo(4, -6); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.lineTo(-4, -6); ctx.lineTo(-4, -18); ctx.quadraticCurveTo(-18, -24, -18, -60); ctx.closePath(); ctx.fillStyle = '#ffc928'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-10, -70); ctx.lineTo(0, -40); ctx.lineTo(10, -70); ctx.lineWidth = 6; ctx.strokeStyle = '#ef0107'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -28, 18, 0, 7); ctx.fillStyle = '#c9ced8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); txt('2', 0, -26, 18, OUT, 900); }
      ctx.restore(); } }
  function bucket(x, y, t) { ctx.beginPath(); ctx.moveTo(x - 50, y - 80); ctx.lineTo(x + 50, y - 80); ctx.lineTo(x + 38, y); ctx.lineTo(x - 38, y); ctx.closePath(); ctx.fillStyle = '#9aa0ad'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - 80, 50, 12, 0, 0, 7); ctx.fillStyle = '#5ab4f0'; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; ctx.fillStyle = '#5ab4f0'; ctx.beginPath(); ctx.ellipse(x, y - 700 + ph * 600, 9, 14, 0, 0, 7); ctx.fill(); } }
  function planeBanner(t, lt, t0, text) { if (lt < t0) return; const x = W + 200 - (lt - t0) * 330, y = 300; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 80, y); ctx.lineTo(x + 140, y); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x - 60, y - 22, 140, 44, 22); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 46); ctx.lineTo(x + 50, y); ctx.closePath(); ctx.fillStyle = '#da291c'; ctx.fill(); ctx.stroke();
    ctx.font = '900 46px Inter Display'; const w = ctx.measureText(text).width + 50, bx = x + 140, wv = Math.sin(t * 6) * 6; ctx.beginPath(); ctx.moveTo(bx, y - 34 + wv); ctx.lineTo(bx + w, y - 34 - wv); ctx.lineTo(bx + w, y + 34 - wv); ctx.lineTo(bx, y + 34 + wv); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); txt(text, bx + w / 2, y + 2, 46, '#e8364f', 900); ctx.restore(); }
  function banner(x, y, text, k) { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(k, 1); ctx.font = '900 48px Inter Display'; const w = ctx.measureText(text).width + 60; ctx.beginPath(); ctx.rect(-w / 2, -40, w, 80); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt(text, 0, 2, 48, '#da291c', 900); ctx.restore(); }
  const tvLines = (lines) => (x, y) => lines.forEach(([tx, sz, col], i) => txt(tx, x, y - 60 + i * 50, sz, col, 900, 'center', 6));
  Object.assign(SHOTS, {
    ar6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['INVINCIBLES', 30, '#ffd400'], ['2003/04', 26, '#fff'], ['UNBEATEN ✓', 28, '#7dff9a']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['again', .6, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['again', .6, { e: 'neutral', ex: { eyeOpen: .6 }, p: 'crossed' }]] },
      extra: (lt) => { bubble(-250, 760, 'THE INVINCIBLES, SON!', eb(P(lt, .2, .5)), 0); pill(200, 980, 'EVERY. SUNDAY. 🔁', eb(P(lt, cue('again', .6), cue('again', .6) + .3)), '#fff', OUT, 34); } },
    ar9: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['UCL FINAL · PARIS', 24, '#ffd400'], [lt < cue('red', .4) ? 'ARSENAL 0–0 BARÇA' : (lt < cue('lose', .65) ? "🟥 KEEPER OFF 18'" : 'ARSENAL 1–2 BARÇA'), 28, '#fff']])), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .74 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['red', .4, { e: 'shock', p: 'handsOnHead' }], ['lose', .65, { e: 'despair' }], ['hey', .85, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => pill(0, 760, 'BUT HEY… GREAT ATMOSPHERE 👍', eb(P(lt, cue('hey', .85), cue('hey', .85) + .3)), '#fff', OUT, 32) },
    ar12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FINAL TABLE', x, y - 120, 34, '#fff', 800); txt('1. LEICESTER 🦊', x, y - 40, 44, '#7fd8ff', 900); txt('2. ARSENAL', x, y + 30, 44, '#fff', 900); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .72 } },
      acts: { finn: [[0, { e: 'neutral' }], ['behind', .35, { e: 'shock', p: 'handsOnHead' }], ['that', .7, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => pill(0, 760, '5000/1 LEICESTER 😭', eb(P(lt, cue('that', .7), cue('that', .7) + .3)), '#e8364f', '#fff', 36) },
    ar14: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('DAYS AT THE TOP', x, y - 110, 36, '#fff', 800); txt(String(Math.round(lerp(0, 248, P(lt, .3, cue('parade', .55))))), x, y, 130, '#ffd400', 900); }), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'happy' }], ['parade', .55, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }], ['second', .85, { e: 'despair', p: 'handsOnHead', m: { dance: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('parade', .55), cue('parade', .55) + .2) * (1 - P(lt, cue('second', .85), cue('second', .85) + .2)), ['#ef0107', '#ffffff', '#ffd400']); pill(0, 760, 'PARADE PLANNED 🎉', eb(P(lt, cue('parade', .55), cue('parade', .55) + .3)) * (1 - P(lt, cue('second', .85) - .1, cue('second', .85))), '#2fbf71', '#fff', 36); pill(0, 760, 'FINAL: 2ND 🥈', eb(P(lt, cue('second', .85), cue('second', .85) + .3)), '#e8364f', '#fff', 40); } },
    ar1516: { set: 'flat', flat: (t, lt) => { bgLiving(t, tvLines([['FINAL TABLE', 26, '#ffd400'], ['2ND 🥈', 40, '#fff']])); }, age: 'AGE 15–16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .8 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['silver', .7, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { shelf(1000, 3, 'medal', lt, cue('m1', .1), Math.max(.3, (cue('m2', .4) - cue('m1', .1)) / 1.2)); pill(-200, 680, 'NICKNAME: "SILVER" 🥈', eb(P(lt, cue('silver', .7), cue('silver', .7) + .3)), '#c9ced8', OUT, 34); } },
    ar17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['THE MANAGER:', 24, '#ffd400'], ['"TRUST THE PROCESS"', 26, '#fff']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { finn: { x: -330, scale: .8 }, dad: { x: 0, scale: .95 }, grandpa: { x: 330, scale: .92 } },
      acts: { finn: [[0, { e: 'neutral' }], ['f', .4, { e: 'focused', p: 'thumbsUpR', handR: 'thumb' }]], dad: [[0, { e: 'neutral' }], ['d', .6, { e: 'focused', p: 'thumbsUpR', handR: 'thumb' }]], grandpa: [[0, { e: 'neutral' }], ['g', .8, { e: 'tense', p: 'thumbsUpR', handR: 'thumb', m: { tremble: .4 } }]] },
      extra: (lt) => [['f', .4, -330], ['d', .6, 0], ['g', .8, 330]].forEach(([n, f, x]) => pill(x, 820, 'TRUSTING ✓', eb(P(lt, cue(n, f), cue(n, f) + .3)), '#2fbf71', '#fff', 28)) },
    arthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }]] }, extra: (lt) => pill(0, 560, 'SO CLOSE 🤏', eb(P(lt, cue('close', .6), cue('close', .6) + .3)), '#fff', OUT, 50) },
    arnext: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'pleading', p: 'pleading' }], ['next', .6, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => pill(0, 640, 'NEXT SEASON. DEFINITELY. 😤', eb(P(lt, cue('next', .6), cue('next', .6) + .3)), '#ef0107', '#fff', 40) },
    mu6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['TROPHY CABINET', 26, '#ffd400'], ['13 TITLES · 1 MANAGER', 24, '#fff']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -300, scale: 1 }, finn: { x: -60, scale: .66 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'surprised', m: { lookX: 1 } }], ['normal', .75, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { shelf(1000, 7, 'cup', lt, .3, .12); shelf(880, 6, 'cup', lt, 1.2, .12); pill(-60, 900, 'THIS IS NORMAL 😎', eb(P(lt, cue('normal', .75), cue('normal', .75) + .3)), '#fff', OUT, 32); } },
    mu9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['plane', .65, { e: 'surprised', p: 'shrug', m: { lookY: -1 } }]] },
      extra: (lt, t) => { banner(540, 930, 'THE CHOSEN ONE', eb(P(lt, cue('banner', .3), cue('banner', .3) + .4))); planeBanner(t, lt, cue('plane', .65), 'WRONG ONE'); } },
    mu12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('MANAGERS', x, y - 130, 32, '#fff', 800); for (let i = 0; i < 4; i++) { if (lt > .4 + i * Math.max(.3, (cue('again2', .5) - .4) / 3)) txt('NEW GUY ✗', x - 170 + (i % 2) * 340, y - 50 + Math.floor(i / 2) * 70, 34, '#fff', 800); } }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -100, scale: .72 }, coach: { x: 260, scale: .95 } },
      acts: { finn: [[0, { e: 'neutral' }], ['gaffer', .8, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: 1 } }]], coach: [[0, { e: 'neutral', m: { lookX: -1 } }]] },
      extra: (lt) => bubble(-100, 860, 'ALRIGHT, GAFFER! 👋', eb(P(lt, cue('gaffer', .8), cue('gaffer', .8) + .3)), 0) },
    mu14: { set: 'flat', flat: bgAirport, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .8 }, ronaldo7: { x: 220, scale: .92 } },
      move: { ronaldo7: [[0, 700], ['back', .2, 220], ['leave', .65, 220], [1, -800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['leave', .65, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }]], ronaldo7: [[0, { e: 'confident', m: { walk: 1, lookX: -1 } }], ['back', .25, { e: 'confident', p: 'cheer', m: { walk: 0 } }], ['leave', .65, { e: 'neutral', m: { walk: 1, lookX: -1 } }]] },
      extra: (lt) => { pill(220, 640, 'THE KING IS HOME 👑', eb(P(lt, cue('king', .4), cue('king', .4) + .3)) * (1 - P(lt, cue('leave', .65) - .1, cue('leave', .65))), '#ffd400', OUT, 34); pill(0, 640, '📺 AFTER A TV INTERVIEW', eb(P(lt, cue('tv', .85), cue('tv', .85) + .3)), '#e8364f', '#fff', 32); } },
    mu16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .86 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .4, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'despair' }], ['you', .7, { e: 'neutral', p: 'pointL', m: { lookY: -1 } }]] },
      extra: (lt, t) => { rain(t); bucket(220, 1400, t); scoreboard('FINAL TABLE: 15TH', 'OUCH'); bubble(-250, 760, 'WE WON THE TREBLE!', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)) * (1 - P(lt, cue('you', .7) - .1, cue('you', .7))), 0); bubble(220, 820, "IT DIDN'T RAIN INSIDE!", eb(P(lt, cue('you', .7), cue('you', .7) + .3)), 0); } },
    mu17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .86 }, spursMate: { x: 230, scale: .9 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['lose', .55, { e: 'despair', p: 'handsOnHead' }]], spursMate: [[0, { e: 'tense' }], ['lose', .55, { e: 'ecstatic', p: 'holdBag', m: { jump: .5 } }], ['mate', .75, { e: 'smirk', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt, t) => { pill(0, 560, 'EUROPA LEAGUE FINAL', 1, '#fff', OUT, 34); pill(0, 650, 'TOTTENHAM 1–0 UNITED', eb(P(lt, cue('lose', .55), cue('lose', .55) + .3)), '#e8364f', '#fff', 34); bubble(230, 790, 'DID YOU SEE THE FINAL? 😁', eb(P(lt, cue('mate', .75), cue('mate', .75) + .3)), 0); } },
    muthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 200, scale: .9 } },
      acts: { dad: [[0, { e: 'confident', p: 'holdBag' }]], finn: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-200, 560, 'DAD: GLORY YEARS 🏆', eb(P(lt, cue('glory', .6), cue('glory', .6) + .3)), '#ffd400', OUT, 32) },
    mubucket: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: -120, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['bucket', .6, { e: 'smirk', p: 'pointR', m: { lookX: 1 } }]] },
      extra: (lt, t) => { pill(-120, 640, 'YOU: STORIES 📖', eb(P(lt, .1, .4)), '#fff', OUT, 40); if (lt > cue('bucket', .6)) { bucket(240, 1400, t); pill(240, 1080, '+ A BUCKET 🪣', eb(P(lt, cue('bucket', .6), cue('bucket', .6) + .3)), '#da291c', '#fff', 34); } } }
  });


  // ---------- KAA Gent ----------
  CH.kevin = { skin: '#ffd9b8', shirt: '#0b4ea2', trim: '#ffffff', number: '7', pants: '#ffffff', shoes: '#111', hair: 'spiky', hairColor: '#e08a3c', bw: .9, blinkPh: 1.2 };
  CH.realKid = { skin: '#e8b08a', shirt: '#ffffff', trim: '#e0b84a', number: '10', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: 2.1 };
  CH.barcaKid = { skin: '#c98d63', shirt: '#a50044', stripes: '#004d98', trim: '#ffd400', number: '9', pants: '#004d98', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: .95, blinkPh: .6 };
  function wrongName(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.06); ctx.beginPath(); ctx.roundRect(-150, -50, 300, 100, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); txt('GENK', 0, 4, 64, OUT, 900); ctx.beginPath(); ctx.moveTo(-110, -30); ctx.lineTo(110, 30); ctx.lineWidth = 12; ctx.strokeStyle = '#e8364f'; ctx.stroke(); ctx.restore(); }
  Object.assign(SHOTS, {
    ge6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('WHY "BUFFALOS"?', x, y - 90, 46, '#fff', 900); const k = P(lt, cue('circus', .8), cue('circus', .8) + .4); if (k > 0) { ctx.globalAlpha = k; txt('🎪 A CIRCUS · 1906', x, y + 20, 48, '#ffd400', 900); ctx.globalAlpha = 1; } }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { barcaKid: { x: -350, scale: .64 }, finn: { x: 0, scale: .66 }, realKid: { x: 350, scale: .64 } },
      acts: { barcaKid: [[0, { e: 'happy', p: 'cheer' }]], realKid: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'neutral' }], ['buff', .4, { e: 'confident', p: 'cheer', propR: 'scarf' }], ['nobody', .6, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { bubble(-350, 860, 'BARÇA!', eb(P(lt, .2, .5)), 0); bubble(350, 860, 'REAL!', eb(P(lt, .35, .65)), 0); bubble(0, 860, 'THE BUFFALOS! 🦬', eb(P(lt, cue('buff', .4), cue('buff', .4) + .3)), 0); } },
    ge8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .64 }, kevin: { x: 160, scale: .64 } },
      move: { kevin: [[0, 160], ['leave', .5, 160], ['world', .78, 760]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['leave', .5, { e: 'shock', p: 'handsOnHead' }], ['world', .78, { e: 'despair', p: 'idle' }]], kevin: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['leave', .5, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(160, 650, 'LOCAL KID: KEVIN ⭐', eb(P(lt, cue('kevin', .3), cue('kevin', .3) + .3)) * (1 - P(lt, cue('leave', .5) - .1, cue('leave', .5))), '#fff', OUT, 34); pill(300, 650, '➡ GENK', eb(P(lt, cue('leave', .5), cue('leave', .5) + .3)) * (1 - P(lt, cue('world', .78) - .1, cue('world', .78))), '#1f6fe0', '#fff', 40); pill(0, 650, 'WORLD CLASS 🌍', eb(P(lt, cue('world', .78), cue('world', .78) + .3)), '#ffd400', OUT, 40); } },
    ge12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }]] },
      extra: (lt, t) => { trophy(0, 1400 - 553 * .86 - 250, 1.05, t, 'CHAMPIONS 2015'); confetti2d(t, 1, ['#0b4ea2', '#ffffff', '#ffd400']); pill(0, 380, 'FIRST TITLE. EVER. 🏆', eb(P(lt, cue('first', .45), cue('first', .45) + .3)), '#ffd400', OUT, 40); pill(0, 470, 'AFTER 100+ YEARS', eb(P(lt, cue('years', .75), cue('years', .75) + .3)), '#fff', OUT, 36); } },
    ge13: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { k3: { x: -230, scale: .9 }, finn: { x: 220, scale: .88 } },
      looks: { k3: [[null, 0, { shirt: '#c96a5a', trim: '#fff', number: null, pants: '#2b2f4a' }]] },
      acts: { k3: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['genk', .55, { e: 'neutral', p: 'crossed' }], ['its', .85, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard('UCL · LAST 16 ✓', ''); bubble(-230, 760, 'CONGRATS, GENK!', eb(P(lt, cue('genk', .55), cue('genk', .55) + .3)), 0); wrongName(220, 760, eb(P(lt, cue('its', .85), cue('its', .85) + .3))); } },
    ge15: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('LEAGUE TABLE', x, y - 120, 32, '#fff', 800); txt('1. GENT', x - 120, y - 30, 48, '#fff', 900); const h = lt > cue('half', .55); txt(h ? '30 PTS' : '60 PTS', x + 210, y - 30, 48, h ? '#ff8a8a' : '#7dff9a', 900); if (h) txt('✂️ ÷ 2', x, y + 60, 50, '#ffd400', 900); }), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['half', .55, { e: 'shock', p: 'handsOnHead' }], ['play', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => pill(0, 760, 'WELCOME TO THE PLAY-OFFS 🙃', eb(P(lt, cue('play', .85), cue('play', .85) + .3)), '#fff', OUT, 32) },
    ge17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('win', .6) ? [['CUP FINAL', 26, '#ffd400'], ['GENT vs ANDERLECHT', 26, '#fff'], ['PENALTIES…', 26, '#fff']] : [['CUP FINAL', 26, '#ffd400'], ['GENT WIN! 🏆', 34, '#7dff9a']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -120, scale: .8 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }], ['win', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['text', .8, { e: 'angry', p: 'phone', propR: 'phone', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .6), cue('win', .6) + .2) * (1 - P(lt, cue('text', .8), cue('text', .8) + .3)), ['#0b4ea2', '#ffffff']); if (lt > cue('text', .8)) phone(260, 1000, .62 * eb(P(lt, cue('text', .8), cue('text', .8) + .3)), [['Friend', 'Well done, Genk! 🎉', cue('text', .8) + .2]], lt); } },
    gething: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['spell', .7, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { const s0 = cue('spell', .7); ['GENK?', 'GHENT?', 'GANT?'].forEach((w, i) => bubble(-300 + i * 300, 640 + (i % 2) * 70, w, eb(P(lt, s0 + i * .2, s0 + i * .2 + .25)), 0)); } },
    gebuff: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'idle' }], ['buff', .6, { e: 'confident', p: 'holdCashUp', propR: 'scarf' }]] },
      extra: (lt) => pill(0, 640, 'THE BUFFALOS 🦬💙', eb(P(lt, cue('buff', .6), cue('buff', .6) + .3)), '#0b4ea2', '#fff', 48) }
  });

  // ---------- KV Mechelen ----------
  CH.andKid = { skin: '#e8b08a', shirt: '#4b2a84', trim: '#ffffff', number: '10', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: 2.1 };
  CH.bruKid = { skin: '#c98d63', shirt: '#0b4ea2', stripes: '#111111', trim: '#ffffff', number: '9', pants: '#111111', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: .95, blinkPh: .6 };
  function beMap(x, y, lt) { const k = P(lt, cue('between', .55), cue('between', .55) + .4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(x - 280, y + 30); ctx.lineTo(x + 280, y + 30); ctx.stroke(); ctx.setLineDash([]);
    [['BRUSSELS', -280, '#fff'], ['MECHELEN', 0, '#ffd400'], ['ANTWERP', 280, '#fff']].forEach(([n, dx, c], i) => { const on = i !== 1 || k > 0; if (!on) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx, y + 30, i === 1 ? 16 + 6 * Math.sin(lt * 8) * k : 12, 0, 7); ctx.fill(); txt(n, x + dx, y - 20, i === 1 ? 34 : 28, c, 900); }); }
  Object.assign(SHOTS, {
    me6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('WHO DO YOU SUPPORT?', x, y - 90, 44, '#fff', 900); const k = P(lt, cue('nobody', .75), cue('nobody', .75) + .4); if (k > 0) { ctx.globalAlpha = k; txt('"MALINWA" = ??? 🤷', x, y + 20, 48, '#ffd400', 900); ctx.globalAlpha = 1; } }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { andKid: { x: -350, scale: .64 }, finn: { x: 0, scale: .66 }, bruKid: { x: 350, scale: .64 } },
      acts: { andKid: [[0, { e: 'happy', p: 'cheer' }], ['nobody', .75, { e: 'surprised', p: 'shrug' }]], bruKid: [[0, { e: 'happy', p: 'cheer' }], ['nobody', .75, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'neutral' }], ['mal', .45, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { bubble(-350, 860, 'ANDERLECHT!', eb(P(lt, .2, .5)), 0); bubble(350, 860, 'CLUB BRUGGE!', eb(P(lt, .35, .65)), 0); bubble(0, 860, 'MALINWA! 💛❤️', eb(P(lt, cue('mal', .45), cue('mal', .45) + .3)), 0); } },
    me8: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1988 · CUP WINNERS\' CUP', 22, '#ffd400'], ['MECHELEN 1–0 AJAX', 26, '#fff'], ['🏆', 30, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['every', .6, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['every', .6, { e: 'neutral', ex: { eyeOpen: .6 }, p: 'crossed' }]] },
      extra: (lt) => { bubble(-200, 760, '1988, SON! 🏆', eb(P(lt, .2, .5)), 0); pill(200, 980, 'EVERY. SINGLE. DAY. 🔁', eb(P(lt, cue('every', .6), cue('every', .6) + .3)), '#fff', OUT, 32); } },
    me11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .74 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .45, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['dad', .45, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 }, m: { lookX: -1 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(0, 760, 'IN 1988, THIS NEVER HAPPENED.', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); } },
    me12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['cup', .3, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['ban', .8, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt, t) => { const C0 = cue('cup', .3), B = cue('ban', .8); pill(0, 380, '2ND DIVISION 🙃', eb(P(lt, .1, .4)), '#fff', OUT, 36); if (lt > C0) { trophy(0, 1400 - 553 * .86 - 250, 1.05, t, 'BELGIAN CUP'); confetti2d(t, 1 - P(lt, B, B + .3), ['#ffd400', '#e30613', '#ffffff']); }
        pill(0, 470, 'FINAL: vs GENT 🦬', eb(P(lt, cue('gent', .5), cue('gent', .5) + .3)) * (1 - P(lt, cue('sorry', .65), cue('sorry', .65) + .1)), '#0b4ea2', '#fff', 36); pill(0, 470, 'SORRY, GENT FANS 😅', eb(P(lt, cue('sorry', .65), cue('sorry', .65) + .3)) * (1 - P(lt, B - .1, B)), '#fff', OUT, 36); pill(0, 470, '🚫 BANNED FROM EUROPE', eb(P(lt, B, B + .3)), '#e8364f', '#fff', 40); } },
    me14: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => beMap(x, y, lt)), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { andKid: { x: -340, scale: .74 }, finn: { x: 0, scale: .76 }, bruKid: { x: 340, scale: .74 } },
      acts: { andKid: [[0, { e: 'surprised', m: { lookX: 1 } }], ['still', .8, { e: 'surprised', p: 'shrug' }]], bruKid: [[0, { e: 'surprised', m: { lookX: -1 } }], ['still', .8, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'neutral' }], ['between', .55, { e: 'confident', p: 'pointL', m: { lookY: -1 } }], ['still', .8, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { bubble(-180, 840, 'WHERE IS MECHELEN?', eb(P(lt, cue('where', .2), cue('where', .2) + .3)) * (1 - P(lt, cue('still', .8) - .1, cue('still', .8))), 0); bubble(-340, 840, '???', eb(P(lt, cue('still', .8), cue('still', .8) + .3)), 0); bubble(340, 840, '???', eb(P(lt, cue('still', .8) + .1, cue('still', .8) + .4)), 0); } },
    me17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('five', .65) ? [['1988', 34, '#ffd400'], ['MECHELEN 1–0 AJAX', 26, '#fff']] : [['1988 (DAD VERSION)', 22, '#ffd400'], ['MECHELEN 5–0 AJAX', 26, '#7dff9a']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .84 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR', m: { lookX: 1 } }], ['five', .65, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }], ['five', .65, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-250, 700, 'STORY #4,382 📖', eb(P(lt, .2, .5)), '#fff', OUT, 32); bubble(-250, 800, 'FIVE-NIL, SON!', eb(P(lt, cue('five', .65), cue('five', .65) + .3)), 0); pill(200, 880, '(IT WAS 1–0)', eb(P(lt, cue('five', .65) + .3, cue('five', .65) + .6)), '#e8364f', '#fff', 30); } },
    mething: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['best', .6, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, 'BEST SEASON: 1988', eb(P(lt, cue('best', .6), cue('best', .6) + .3)), '#ffd400', OUT, 44); pill(0, 610, 'YOU: NOT BORN 👶', eb(P(lt, cue('best', .6) + .3, cue('best', .6) + .6)), '#fff', OUT, 40); } },
    mekids: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'idle' }], ['kids', .45, { e: 'confident', p: 'pointR' }], ['every', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 560, 'FUTURE DAD 🧔 · 1988 STORIES', eb(P(lt, cue('kids', .45), cue('kids', .45) + .3)), '#ffd400', OUT, 36); pill(0, 650, 'EVERY. SINGLE. DAY. 🔁', eb(P(lt, cue('every', .75), cue('every', .75) + .3)), '#fff', OUT, 40); } }
  });

  // ---------- Liverpool ----------
  CH.lpCap = { skin: '#f0c19a', shirt: '#c8102e', trim: '#ffffff', number: '8', pants: '#c8102e', shoes: '#111', hair: 'buzz', hairColor: '#4a2a14', armband: true, bw: 1.05, blinkPh: 1.1 };
  CH.boss = { skin: '#f0c19a', shirt: '#111111', trim: '#c8102e', pants: '#111111', shoes: '#111', hair: 'cap', capColor: '#111111', hairColor: '#d8b46a', stubble: true, glasses: true, bw: 1.15, blinkPh: 1.6 };
  function trophyRow(x, y, n, won, lt, t0) { for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * 150; txt('🏆', cx, y, 90, '#fff', 900); if (lt > t0 && i >= won) { const k = P(lt, t0 + (i - won) * .15, t0 + (i - won) * .15 + .2); ctx.strokeStyle = '#e8364f'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 50 * k, y - 50 * k); ctx.lineTo(cx + 50 * k, y + 50 * k); ctx.moveTo(cx + 50 * k, y - 50 * k); ctx.lineTo(cx - 50 * k, y + 50 * k); ctx.stroke(); } } }
  Object.assign(SHOTS, {
    lp7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { lpCap: { x: -230, scale: .9 }, finn: { x: 240, scale: .66 } },
      acts: { lpCap: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['slip', .55, { e: 'shock', p: 'faint', po: { lean: 72 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['slip', .55, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['dad', .8, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard('1ST · 3 LEFT', ''); pill(-230, 1000, '🍌 SLIP', eb(P(lt, cue('slip', .55), cue('slip', .55) + .3)), '#ffd400', OUT, 40); pill(240, 760, 'DAD: 🤐 NO COMMENT', eb(P(lt, cue('dad', .8), cue('dad', .8) + .3)), '#fff', OUT, 30); } },
    lp11: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('throw', .55) ? [['UCL FINAL · KYIV', 24, '#ffd400'], ['LIVERPOOL 0–0 REAL', 26, '#fff']] : [['UCL FINAL · KYIV', 24, '#ffd400'], ['LIVERPOOL 0–1 REAL 😱', 26, '#ff8a8a']])), age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .74 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['throw', .55, { e: 'shock', p: 'handsOnHead' }], ['either', .8, { e: 'despair', p: 'crossed' }]], finn: [[0, { e: 'tense', p: 'pleading', propR: 'scarf' }], ['throw', .55, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(200, 760, 'KEEPER → THEIR STRIKER 🤦', eb(P(lt, cue('throw', .55), cue('throw', .55) + .3)), '#e8364f', '#fff', 30); pill(-250, 700, 'DAD: 🤐 STILL NO COMMENT', eb(P(lt, cue('either', .8), cue('either', .8) + .3)), '#fff', OUT, 28); } },
    lp12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { const S = cue('second', .75); txt('POINTS', x, y - 120, 34, '#fff', 800); txt(String(Math.round(lerp(0, 97, P(lt, .1, cue('amazing', .45))))), x, y - 10, 130, '#ffd400', 900); if (lt > S) txt('FINAL: 2ND 🥈', x, y + 110, 48, '#ff8a8a', 900); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'happy' }], ['amazing', .45, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['second', .75, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('amazing', .45), cue('amazing', .45) + .2) * (1 - P(lt, cue('second', .75), cue('second', .75) + .2)), ['#c8102e', '#ffffff', '#ffd400']); pill(0, 760, '1 POINT BEHIND 🤏', eb(P(lt, cue('second', .75) + .2, cue('second', .75) + .5)), '#e8364f', '#fff', 36); } },
    lp13: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CHAMPIONS! 🏆', 30, '#ffd400'], ['AFTER 30 YEARS', 24, '#fff'], [lt > cue('fans', .45) ? 'EMPTY STADIUM 🏟️' : '', 24, '#ff8a8a']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -120, scale: .8 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['fans', .45, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['sofa', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .7 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('fans', .45), cue('fans', .45) + .2) + P(lt, cue('sofa', .75), cue('sofa', .75) + .2), ['#c8102e', '#ffffff']); pill(-120, 760, 'SOFA PARADE 🛋️🎉', eb(P(lt, cue('sofa', .75), cue('sofa', .75) + .3)), '#fff', OUT, 34); } },
    lp15: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('THE QUADRUPLE CHASE', x, y - 120, 36, '#fff', 800); trophyRow(x, y + 10, 4, 2, lt, cue('two', .45)); if (lt > cue('two', .45) + .4) txt('2 / 4', x, y + 120, 44, '#ffd400', 900); }), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .8 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['dad', .75, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['two', .45, { e: 'happy', p: 'cheer' }], ['dad', .75, { e: 'surprised', p: 'shrug', m: { lookX: -1 } }]] },
      extra: (lt) => bubble(-250, 760, 'DISAPPOINTING. 😤', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), 0) },
    lp17: { set: 'flat', flat: bgAirport, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .82 }, boss: { x: 220, scale: 1 } },
      move: { boss: [[0, 220], ['bye', .15, 220], ['next', .5, 820]] },
      acts: { boss: [[0, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: -1 } }], ['bye', .2, { e: 'happy', p: 'waveR', m: { wave: 1, walk: 1 } }]], finn: [[0, { e: 'despair', p: 'idle', m: { tremble: .5 } }], ['next', .5, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6, tremble: 0 } }], ['guilty', .8, { e: 'nervous', p: 'nervous', m: { jump: 0 } }]] },
      extra: (lt, t) => { pill(220, 600, 'THE MANAGER LEAVES 👋', eb(P(lt, .1, .4)) * (1 - P(lt, cue('next', .5) - .1, cue('next', .5))), '#fff', OUT, 32); if (lt < cue('next', .5)) for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i / 2) % 1; ctx.fillStyle = '#5ab4f0'; ctx.beginPath(); ctx.ellipse(-260 + (i ? 40 : -40), 1400 - 553 * .82 + 40 + ph * 120, 8, 13, 0, 0, 7); ctx.fill(); }
        confetti2d(t, P(lt, cue('next', .5), cue('next', .5) + .2) * (1 - P(lt, cue('guilty', .8), cue('guilty', .8) + .2)), ['#c8102e', '#ffffff', '#ffd400']); pill(0, 600, 'CHAMPIONS ANYWAY 🏆', eb(P(lt, cue('next', .5), cue('next', .5) + .3)) * (1 - P(lt, cue('guilty', .8) - .1, cue('guilty', .8))), '#ffd400', OUT, 38); pill(-260, 700, '…GUILTY 😬', eb(P(lt, cue('guilty', .8), cue('guilty', .8) + .3)), '#fff', OUT, 36); } },
    lpthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['hurt', .6, { e: 'tense', p: 'pleading' }]] },
      extra: (lt) => pill(0, 560, 'EVEN THE GOOD DAYS HURT 🙃', eb(P(lt, cue('hurt', .6), cue('hurt', .6) + .3)), '#fff', OUT, 40) },
    lpwalk: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 }, dad: { x: -800, scale: 1 }, grandpa: { x: 800, scale: .95 } },
      move: { dad: [[0, -800], ['want', .5, -800], [1, -330]], grandpa: [[0, 800], ['want', .5, 800], [1, 330]] },
      acts: { finn: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }], ['want', .55, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]], dad: [[0, { e: 'ecstatic', p: 'pointR', m: { walk: 1, lookX: 1 } }]], grandpa: [[0, { e: 'ecstatic', p: 'pointL', m: { walk: 1, lookX: -1 } }]] },
      extra: (lt) => { pill(0, 560, 'YNWA ❤️', eb(P(lt, .1, .4)), '#c8102e', '#fff', 52); bubble(-330, 760, 'ISTANBUL, SON!', eb(P(lt, cue('want', .55) + .5, cue('want', .55) + .8)), 0); } }
  });

  // ---------- Club Brugge ----------
  CH.cercle = { skin: '#f0c19a', shirt: '#1a8a3a', stripes: '#111111', trim: '#111111', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: 1, blinkPh: 1.3 };
  CH.utdKid = { skin: '#e8b08a', shirt: '#da291c', trim: '#ffffff', number: '7', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: 2.1 };
  function tears(x, y, t) { for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i / 2) % 1; ctx.fillStyle = '#5ab4f0'; ctx.beginPath(); ctx.ellipse(x + (i ? 40 : -40), y + ph * 120, 8, 13, 0, 0, 7); ctx.fill(); } }
  Object.assign(SHOTS, {
    cb6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('YOUR CLUB:', x, y - 90, 40, '#fff', 800); txt('"CLUB"', x, y + 10, 90, '#7fd8ff', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { realKid: { x: -300, scale: .64 }, finn: { x: 60, scale: .66 }, barcaKid: { x: 380, scale: .64 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['what', .5, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]], barcaKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['what', .5, { e: 'surprised', p: 'shrug', m: { lookX: -1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['just', .8, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { bubble(-300, 860, 'CLUB WHAT?', eb(P(lt, cue('what', .5), cue('what', .5) + .3)), 0); bubble(60, 860, 'JUST CLUB. 😎', eb(P(lt, cue('just', .8), cue('just', .8) + .3)), 0); } },
    cb8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .7 }, cercle: { x: 230, scale: .95 } },
      acts: { finn: [[0, { e: 'neutral', m: { lookX: 1 } }], ['moods', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], cercle: [[0, { e: 'neutral', m: { lookX: -1 } }], ['moods', .75, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 560, 'SHARED STADIUM 🏟️', eb(P(lt, .1, .4)), '#fff', OUT, 40); pill(-230, 760, '💙🖤 CLUB', eb(P(lt, cue('seats', .5), cue('seats', .5) + .3)), '#0a5eb0', '#fff', 32); pill(230, 680, '💚🖤 CERCLE', eb(P(lt, cue('seats', .5) + .15, cue('seats', .5) + .45)), '#1a8a3a', '#fff', 32); } },
    cb9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW STADIUM 🏗️', x, y - 110, 44, '#fff', 900); const S = cue('still', .75); if (lt < S) txt('OPENING: NEXT YEAR', x, y, 46, '#7dff9a', 900); else { const yr = 2016 + Math.min(10, Math.floor((lt - S) * 9)); txt(String(yr), x, y - 20, 70, '#ffd400', 900); txt('STILL "NEXT YEAR"', x, y + 70, 40, '#ff8a8a', 900); } }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .72 } },
      acts: { finn: [[0, { e: 'happy' }], ['next', .45, { e: 'ecstatic', p: 'cheer' }], ['still', .75, { e: 'despair', p: 'idle' }]] } },
    cb12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['hate', .75, { e: 'surprised', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { trophy(0, 1400 - 553 * .86 - 250, 1.05, t, 'CHAMPIONS'); confetti2d(t, 1 - P(lt, cue('hate', .75), cue('hate', .75) + .3), ['#0a5eb0', '#111111', '#ffffff']); pill(0, 380, 'AGAIN. 🏆🏆🏆', eb(P(lt, cue('again', .45), cue('again', .45) + .3)), '#ffd400', OUT, 40);
        const H = cue('hate', .75); [['BORING!', -330, 720], ['AGAIN?!', 330, 760], ['BOOO 👎', -300, 900], ['BOUGHT IT?', 320, 940]].forEach(([w, x, y], i) => bubble(x, y, w, eb(P(lt, H + i * .15, H + i * .15 + .25)), 0)); } },
    cb14: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['EUROPEAN FINALS', 24, '#ffd400'], [lt > cue('both', .4) ? '1976 vs LIVERPOOL ✗' : '', 22, '#ff8a8a'], [lt > cue('both', .4) + .3 ? '1978 vs LIVERPOOL ✗' : '', 22, '#ff8a8a']])), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .8 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }], ['lost', .6, { e: 'despair' }], ['pl', .8, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['lost', .6, { e: 'worried', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-250, 700, 'PREMIER LEAGUE? ❌📺', eb(P(lt, cue('pl', .8), cue('pl', .8) + .3)), '#e8364f', '#fff', 30) },
    cb17: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['villa', .6, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['back', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('villa', .6) ? 'GIANT: OUT ✓' : 'vs ASTON VILLA', ''); pill(0, 640, '✈️ BACK TO BELGIUM', eb(P(lt, cue('back', .85), cue('back', .85) + .3)), '#fff', OUT, 38); } },
    cbthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'holdBag' }], ['sorry', .65, { e: 'pleading', p: 'pleading' }]] },
      extra: (lt) => pill(0, 560, 'SYMPATHY: 0 🙄', eb(P(lt, cue('sorry', .65), cue('sorry', .65) + .3)), '#fff', OUT, 44) },
    cbstad: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['troph', .5, { e: 'confident', p: 'cheer', propR: 'scarf' }], ['stad', .8, { e: 'nervous', p: 'nervous' }]] },
      extra: (lt) => { pill(0, 560, 'TROPHIES 🏆 ✓', eb(P(lt, cue('troph', .5), cue('troph', .5) + .3)), '#0a5eb0', '#fff', 44); pill(0, 650, 'NEW STADIUM: SOON™ 🏗️', eb(P(lt, cue('stad', .8), cue('stad', .8) + .3)), '#fff', OUT, 38); } }
  });

  // ---------- Man City ----------
  Object.assign(SHOTS, {
    mc5: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 5', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['goal', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['dad', .85, { e: 'ecstatic', p: 'handsOnHead', m: { jump: 0, tremble: .5 } }]], finn: [[0, { e: 'neutral' }], ['goal', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .7 } }], ['think', .6, { e: 'confident', p: 'hips', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('goal', .3) ? "93:20" : 'GOAL! 🏆', ''); confetti2d(t, P(lt, cue('win', .45), cue('win', .45) + .2), ['#6cabdd', '#ffffff', '#ffd400']); pill(230, 860, 'FOOTBALL = EASY 😎', eb(P(lt, cue('think', .6), cue('think', .6) + .3)), '#fff', OUT, 32); if (lt > cue('dad', .85)) tears(-230, 1400 - 553 + 60, t); pill(-200, 560, 'DAD: 😭 FOR A WEEK', eb(P(lt, cue('dad', .85), cue('dad', .85) + .3)), '#6cabdd', '#fff', 30); } },
    mc8: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1999 · THIRD DIVISION', 22, '#ffd400'], ['PLAY-OFF FINAL', 24, '#fff'], ['vs GILLINGHAM 🌧️', 24, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }], ['gill', .5, { e: 'tense', p: 'pleading' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['you', .75, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-250, 760, 'THIRD DIVISION, SON!', eb(P(lt, .2, .5)), 0); pill(200, 980, 'SURE, DAD 🙄', eb(P(lt, cue('you', .75), cue('you', .75) + .3)), '#fff', OUT, 34); } },
    mc12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('ALL OF ENGLAND ✓', x, y - 110, 40, '#fff', 900); trophyRow(x, y + 20, 3, 3, lt, 99); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { utdKid: { x: -300, scale: .74 }, finn: { x: 120, scale: .76 } },
      acts: { utdKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['glory', .45, { e: 'smirk', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['glory', .45, { e: 'surprised', m: { lookX: -1 } }], ['live', .75, { e: 'angry', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-300, 820, 'GLORY HUNTER! 🏹', eb(P(lt, cue('glory', .45), cue('glory', .45) + .3)), 0); pill(120, 840, '📍 I LIVE IN MANCHESTER', eb(P(lt, cue('live', .75), cue('live', .75) + .3)), '#6cabdd', '#fff', 30); } },
    mc14: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .84 }, utdKid: { x: 260, scale: .84 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .5, { e: 'despair', p: 'handsOnHead' }]], utdKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['laugh', .75, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1, lookX: -1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .5) ? 'UCL FINAL!' : 'CITY 0–1 CHELSEA', ''); bubble(260, 800, 'HAHAHA 😂 (FOR A YEAR)', eb(P(lt, cue('laugh', .75), cue('laugh', .75) + .3)), 0); } },
    mc16: { set: 'flat', flat: bgCityNight, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { utdKid: { x: -280, scale: .86 }, finn: { x: 180, scale: .86 } },
      acts: { utdKid: [[0, { e: 'neutral', p: 'crossed', m: { lookX: 1 } }], ['bought', .55, { e: 'smirk', p: 'crossed', m: { lookX: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['bought', .55, { e: 'neutral', p: 'holdBag', m: { jump: 0 } }], ['counts', .8, { e: 'confident', p: 'holdBag' }]] },
      extra: (lt, t) => { trophy(180, 1400 - 553 * .86 - 250, 1, t, 'TREBLE'); confetti2d(t, 1, ['#6cabdd', '#ffffff', '#ffd400']); bubble(-280, 760, 'BOUGHT IT. 💰', eb(P(lt, cue('bought', .55), cue('bought', .55) + .3)), 0); pill(180, 420, 'STILL COUNTS. 😎', eb(P(lt, cue('counts', .8), cue('counts', .8) + .3)), '#6cabdd', '#fff', 40); } },
    mc17: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('TITLES IN A ROW', x, y - 120, 36, '#fff', 800); txt(String(Math.max(1, Math.min(4, 1 + Math.floor(P(lt, .2, cue('hist', .45)) * 3.99)))), x, y + 10, 140, '#7fd8ff', 900); }), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -150, scale: .8 }, utdKid: { x: 300, scale: .8 } },
      acts: { finn: [[0, { e: 'happy' }], ['hist', .45, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['boring', .75, { e: 'despair', p: 'idle', m: { jump: 0 } }]], utdKid: [[0, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('hist', .45), cue('hist', .45) + .2) * (1 - P(lt, cue('boring', .75), cue('boring', .75) + .2)), ['#6cabdd', '#ffffff']); pill(-150, 760, 'HISTORIC! 📜', eb(P(lt, cue('hist', .45), cue('hist', .45) + .3)) * (1 - P(lt, cue('boring', .75) - .1, cue('boring', .75))), '#ffd400', OUT, 36); bubble(300, 820, 'BORING. 🥱', eb(P(lt, cue('boring', .75), cue('boring', .75) + .3)), 0); } },
    mcthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['win', .45, { e: 'happy', p: 'cheer' }], ['lose', .65, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt, t) => { pill(0, 520, 'WIN = BORING 🥱', eb(P(lt, cue('win', .45), cue('win', .45) + .3)), '#fff', OUT, 40); pill(0, 610, 'LOSE = PARTY 🎉', eb(P(lt, cue('lose', .65), cue('lose', .65) + .3)), '#e8364f', '#fff', 40); pill(0, 700, '(FOR EVERYONE ELSE)', eb(P(lt, cue('party', .85), cue('party', .85) + .3)), '#fff', OUT, 32); confetti2d(t, P(lt, cue('lose', .65), cue('lose', .65) + .2), ['#da291c', '#034694', '#ef0107', '#c8102e']); } },
    mcgill: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf', m: { lookY: -1 } }], ['never', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .6 } }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['never', .6, { e: 'happy', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-200, 560, '1999 · GILLINGHAM 🌧️', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(-200, 650, 'NEVER BORED 😁', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), '#6cabdd', '#fff', 40); } }
  });

  // ---------- Newcastle ----------
  CH.burnley = { skin: '#e8b08a', shirt: '#6c1d45', trim: '#99d6ea', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: 1.05, blinkPh: 1.4 };
  CH.striker14 = { skin: '#d9a57a', shirt: '#ffffff', stripes: '#111111', trim: '#111111', number: '14', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1.05, blinkPh: .8 };
  const SKIN = { shirt: '#ffd9b8', trim: '#ffd9b8', stripes: null, number: null };
  Object.assign(SHOTS, {
    nc6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('lose', .5) ? [['1996', 34, '#ffd400'], ['12 POINTS CLEAR ✓', 26, '#7dff9a']] : [['1996', 34, '#ffd400'], ['FINAL: 2ND 🥈', 28, '#ff8a8a']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['lose', .5, { e: 'despair', p: 'handsOnHead' }], ['love', .8, { e: 'neutral', ex: { eyeOpen: 0 }, p: 'idle' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['lose', .5, { e: 'shock', m: { lookX: -1 } }], ['love', .8, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-250, 760, '"I WOULD LOVE IT!" 💤', eb(P(lt, cue('love', .8), cue('love', .8) + .3)), 0); } },
    nc7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .7 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['shop', .45, { e: 'surprised', p: 'shrug' }], ['owner', .75, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { const S = cue('shop', .45); banner(540, 560, "ST JAMES' PARK", eb(P(lt, .1, .4)) * (1 - P(lt, S - .1, S))); banner(540, 560, 'SPORTS SHOP ARENA 🛒', eb(P(lt, S, S + .3))); pill(0, 680, 'OWNER: SAME GUY 🤔', eb(P(lt, cue('owner', .75), cue('owner', .75) + .3)), '#fff', OUT, 36); } },
    nc8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .7 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .5, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['dad', .5, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 }, m: { lookX: -1 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(0, 760, 'CHARACTER BUILDING! 💪', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); } },
    nc13: { set: 'flat', flat: bgCityNight, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .8 }, burnley: { x: 260, scale: .92 } },
      move: { burnley: [[0, 800], ['sign', .55, 800], [.85, 260]] },
      acts: { finn: [[0, { e: 'happy' }], ['fin', .35, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['sign', .55, { e: 'surprised', p: 'shrug', m: { jump: 0, lookX: 1 } }]], burnley: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1, lookX: -1 } }]] },
      extra: (lt, t) => { pill(0, 400, 'RICHEST CLUB IN THE WORLD 💰', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); confetti2d(t, P(lt, cue('fin', .35), cue('fin', .35) + .2) * (1 - P(lt, cue('sign', .55), cue('sign', .55) + .2)), ['#ffd400', '#ffffff', '#111111']); pill(260, 700, 'BIG SIGNING: FROM BURNLEY', eb(P(lt, cue('sign', .55) + .4, cue('sign', .55) + .7)), '#6c1d45', '#fff', 30); } },
    nc16: { set: 'flat', flat: bgCityNight, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -330, scale: 1 }, finn: { x: 0, scale: .8 }, grandpa: { x: 330, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .55, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }]], grandpa: [[0, { e: 'neutral', p: 'crossed' }], ['gran', .8, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt, t) => { trophy(0, 1400 - 553 * .8 - 250, 1, t, 'LEAGUE CUP'); confetti2d(t, 1, ['#111111', '#ffffff', '#ffd400']); pill(0, 380, 'FIRST TROPHY IN 70 YEARS 🏆', eb(P(lt, cue('first', .3), cue('first', .3) + .3)), '#ffd400', OUT, 36); if (lt > cue('dad', .55)) tears(-330, 1400 - 553 + 60, t); bubble(170, 760, 'TOOK YOU LONG ENOUGH.', eb(P(lt, cue('gran', .8), cue('gran', .8) + .3)), 0); } },
    nc17: { set: 'flat', flat: bgPark, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -250, scale: .66 }, striker14: { x: 180, scale: .72 } },
      looks: { striker14: [['signs', .55, { shirt: '#c8102e', stripes: null, trim: '#ffffff', pants: '#c8102e' }]] },
      move: { striker14: [[0, 180], ['signs', .6, 180], [1, 800]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['strike', .3, { e: 'shock', p: 'handsOnHead' }], ['final', .8, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]], striker14: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['strike', .3, { e: 'smirk', p: 'crossed' }], ['signs', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(180, 640, 'ON STRIKE ✊', eb(P(lt, cue('strike', .3), cue('strike', .3) + .3)) * (1 - P(lt, cue('signs', .6) - .1, cue('signs', .6))), '#e8364f', '#fff', 36); pill(0, 640, '➡ LIVERPOOL', eb(P(lt, cue('signs', .6), cue('signs', .6) + .3)) * (1 - P(lt, cue('final', .8) - .1, cue('final', .8))), '#c8102e', '#fff', 40); pill(0, 640, '(THE TEAM YOU BEAT 🙃)', eb(P(lt, cue('final', .8), cue('final', .8) + .3)), '#fff', OUT, 34); } },
    ncthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['wait', .55, { e: 'happy', p: 'holdBag' }]] },
      extra: (lt) => pill(0, 560, '70 YEARS ⏳ = 1 CUP 🏆', eb(P(lt, cue('wait', .55), cue('wait', .55) + .3)), '#fff', OUT, 44) },
    ncparty: { set: 'flat', flat: bgCityNight, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      postLooks: { finn: [['shirt', .55, SKIN]], dad: [['shirt', .55, SKIN]], grandpa: [['shirt', .55, Object.assign({}, SKIN, { shirt: '#f0c19a', trim: '#f0c19a' })]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['march', .8, { e: 'tense', p: 'cheer', m: { tremble: .6 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['march', .8, { e: 'tense', p: 'cheer', propR: 'scarf', m: { tremble: .6, jump: 0 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .5 } }], ['march', .8, { e: 'tense', p: 'cheer', m: { tremble: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('march', .8), cue('march', .8) + .3), ['#111111', '#ffffff']); if (lt > cue('march', .8)) snow(t); pill(0, 420, 'SHIRTLESS 🕺', eb(P(lt, cue('shirt', .55), cue('shirt', .55) + .3)) * (1 - P(lt, cue('march', .8) - .1, cue('march', .8))), '#fff', OUT, 40); pill(0, 420, '🥶 IN MARCH · 3°C', eb(P(lt, cue('march', .8), cue('march', .8) + .3)), '#7fd8ff', OUT, 40); } }
  });

  // ---------- Anderlecht ----------
  CH.legend = { skin: '#6b4430', shirt: '#4b2a84', trim: '#ffffff', number: '4', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', armband: true, stubble: true, bw: 1.15, blinkPh: 1.7 };
  Object.assign(SHOTS, {
    an6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }], ['titles', .4, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }], ['believe', .8, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }]] },
      extra: (lt) => { scoreboard('34 TITLES 🏆', ''); bubble(-230, 760, 'BIGGEST IN BELGIUM! 💜', eb(P(lt, .2, .5)), 0); pill(230, 860, 'BELIEVES IT ✓', eb(P(lt, cue('believe', .8), cue('believe', .8) + .3)), '#4b2a84', '#fff', 30); } },
    an8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FINAL TABLE', x, y - 120, 34, '#fff', 800); txt('1. ???', x, y - 40, 40, '#c9ced8', 800); txt('2. ???', x, y + 10, 40, '#c9ced8', 800); txt('3. ANDERLECHT', x, y + 70, 46, '#ffd400', 900); }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .7 } },
      acts: { dad: [[0, { e: 'neutral', m: { lookY: -1 } }], ['emerg', .55, { e: 'shock', p: 'handsOnHead', m: { tremble: .5 } }]], finn: [[0, { e: 'neutral' }], ['emerg', .55, { e: 'surprised', p: 'shrug', m: { lookX: -1 } }]] },
      extra: (lt, t) => { const E = cue('emerg', .55); if (lt > E && Math.floor(t * 4) % 2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(232,54,79,.18)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } pill(-250, 700, '🚨 NATIONAL EMERGENCY 🚨', eb(P(lt, E + .2, E + .5)), '#e8364f', '#fff', 30); } },
    an10: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['EUROPE 2019/20', 24, '#ffd400'], ['ANDERLECHT: ❌', 28, '#ff8a8a'], ['FIRST TIME IN 50+ YEARS', 20, '#fff']])), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['house', .6, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'worried', m: { lookX: -1 } }]] },
      extra: (lt) => { blanket(-230, P(lt, cue('house', .6), cue('house', .6) + .4)); pill(-230, 700, 'DAD: 🏠 NOT LEAVING', eb(P(lt, cue('house', .6), cue('house', .6) + .3)), '#fff', OUT, 30); } },
    an11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { legend: { x: -150, scale: .95 }, finn: { x: 280, scale: .72 } },
      acts: { legend: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['pick', .6, { e: 'smirk', p: 'pointL' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['obv', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(-150, 560, '© CAPTAIN', eb(P(lt, cue('cap', .3), cue('cap', .3) + .3)), '#fff', OUT, 34); pill(-150, 640, '📋 MANAGER', eb(P(lt, cue('man', .45), cue('man', .45) + .3)), '#4b2a84', '#fff', 34); pill(-150, 720, 'TEAM SHEET: 1. ME ✓', eb(P(lt, cue('pick', .6), cue('pick', .6) + .3)), '#ffd400', OUT, 32); } },
    an14: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('lose', .45) ? [['CUP FINAL', 26, '#ffd400'], ['ANDERLECHT vs GENT', 24, '#fff'], ['PENALTIES…', 24, '#fff']] : [['CUP FINAL', 26, '#ffd400'], ['GENT WIN 🦬', 30, '#ff8a8a']])), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -150, scale: .8 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }], ['lose', .45, { e: 'despair', p: 'handsOnHead', m: { tremble: 0 } }], ['some', .7, { e: 'smirk', p: 'idle' }], ['small', .9, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => { pill(170, 640, 'MEANWHILE IN GENT:', eb(P(lt, cue('some', .7), cue('some', .7) + .3)), '#0b4ea2', '#fff', 30); bubble(170, 730, 'CONGRATS, GENK!', eb(P(lt, cue('some', .7) + .2, cue('some', .7) + .5)), 0); wrongName(170, 860, .7 * eb(P(lt, cue('some', .7) + .5, cue('some', .7) + .8))); } },
    an17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'neutral' }], ['who', .8, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'neutral' }], ['win', .5, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .5), cue('win', .5) + .2), ['#ffd400', '#1f4fa0']); pill(0, 400, 'BRUSSELS 📍', eb(P(lt, .1, .4)), '#fff', OUT, 36); pill(0, 490, 'CHAMPIONS: UNION 💛💙', eb(P(lt, cue('win', .5), cue('win', .5) + .3)), '#ffd400', '#1f4fa0', 38); bubble(-250, 760, 'WHO? 🤨', eb(P(lt, cue('who', .8), cue('who', .8) + .3)), 0); } },
    anthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['hist', .4, { e: 'confident', p: 'hips' }], ['dusty', .7, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 520, 'HISTORY: HUGE 📚', eb(P(lt, cue('hist', .4), cue('hist', .4) + .3)), '#4b2a84', '#fff', 40); pill(0, 610, 'RECENT TROPHIES: 🕸️', eb(P(lt, cue('dusty', .7), cue('dusty', .7) + .3)), '#fff', OUT, 40); } },
    anbig: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'neutral', m: { lookX: 1 } }], ['check', .6, { e: 'focused', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(220, 560, 'STILL THE BIGGEST 💜', eb(P(lt, .1, .4)), '#4b2a84', '#fff', 36); pill(-200, 640, 'DAD, 7:00 AM: STILL? ✓', eb(P(lt, cue('check', .6), cue('check', .6) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- KRC Genk ----------
  CH.salzKid = { skin: '#ffd9b8', shirt: '#ffffff', trim: '#d8102e', number: '9', pants: '#d8102e', shoes: '#111', hair: 'slick', hairColor: '#f0d27a', bw: 1.1, blinkPh: .9 };
  CH.gkStar = { skin: '#5a3a26', shirt: '#0055a4', trim: '#ffffff', number: '10', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.05, blinkPh: 1.4 };
  Object.assign(SHOTS, {
    gk6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('GENT ✗', x - 170, y - 20, 70, '#ff8a8a', 900); txt('GENK ✓', x + 170, y - 20, 70, '#7dff9a', 900); txt('WITH A K!', x, y + 90, 40, '#ffd400', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { realKid: { x: -330, scale: .64 }, finn: { x: 30, scale: .66 }, barcaKid: { x: 370, scale: .64 } },
      acts: { realKid: [[0, { e: 'happy', p: 'cheer', m: { lookX: 1 } }]], barcaKid: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb', m: { lookX: -1 } }]], finn: [[0, { e: 'neutral' }], ['k', .4, { e: 'angry', p: 'pointL', m: { lookX: -1 } }], ['now', .8, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { bubble(-330, 860, 'GO GENT! 💙', eb(P(lt, .2, .5)), 0); bubble(30, 860, 'GENK. WITH A K! 😤', eb(P(lt, cue('k', .4), cue('k', .4) + .3)), 0); pill(0, 380, 'SORRY, GENT FANS 🦬🤝', eb(P(lt, cue('now', .8), cue('now', .8) + .3)), '#0b4ea2', '#fff', 34); } },
    gk8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .64 }, utdKid: { x: 200, scale: .7 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['try', .6, { e: 'nervous', p: 'nervous' }]], utdKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['try', .6, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1, lookX: -1 } }]] },
      extra: (lt) => { pill(0, 560, 'NICKNAME: THE SMURFS 💙', eb(P(lt, .2, .5)), '#5ab4f0', '#fff', 38); bubble(200, 760, 'THE SMURFS?! 😂', eb(P(lt, cue('try', .6), cue('try', .6) + .3)), 0); } },
    gk11: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .78 }, salzKid: { x: 220, scale: .95 } },
      move: { salzKid: [[0, 800], ['young', .5, 800], [.72, 220]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['young', .5, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['before', .85, { e: 'despair', p: 'idle' }]], salzKid: [[0, { e: 'confident', m: { walk: 1, lookX: -1 } }], [.72, { e: 'ecstatic', p: 'fistPumpR', m: { walk: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('first', .3) ? 'CHAMPIONS ✓' : 'UCL vs SALZBURG', ''); pill(220, 620, '⚽⚽⚽ HAT-TRICK', eb(P(lt, cue('young', .5) + .5, cue('young', .5) + .8)), '#e8364f', '#fff', 34); pill(220, 710, '⏱️ BEFORE HALF-TIME', eb(P(lt, cue('before', .85), cue('before', .85) + .3)), '#fff', OUT, 32); } },
    gk12: { set: 'flat', flat: bgAirport, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .76 }, gkStar: { x: 200, scale: .95 } },
      move: { gkStar: [[0, 200], ['leave', .6, 200], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'holdCashUp', propR: 'shirt10' }], ['week', .4, { e: 'happy', p: 'holdCashUp', propR: 'shirt10' }], ['leave', .6, { e: 'shock', p: 'holdCashUp', propR: 'shirt10' }]], gkStar: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['leave', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(-260, 640, 'NEW SHIRT! 😍', eb(P(lt, .2, .5)) * (1 - P(lt, cue('week', .4) - .1, cue('week', .4))), '#fff', OUT, 34); pill(-260, 640, '+ 1 WEEK', eb(P(lt, cue('week', .4), cue('week', .4) + .3)) * (1 - P(lt, cue('leave', .6) - .1, cue('leave', .6))), '#fff', OUT, 34); pill(0, 640, '✈️ ➡ ASTON VILLA', eb(P(lt, cue('leave', .6), cue('leave', .6) + .3)), '#670e36', '#fff', 40); } },
    gk14: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('THE ACADEMY 🎓', x, y - 120, 40, '#fff', 900); if (lt > cue('keep', .3)) txt(lt > cue('leave', .6) ? 'KEEPER ⭐ → ✈️' : 'KEEPER ⭐', x, y - 30, 44, '#7fd8ff', 900); if (lt > cue('mid', .45)) txt(lt > cue('leave', .6) + .2 ? 'MIDFIELDER ⭐ → ✈️' : 'MIDFIELDER ⭐', x, y + 40, 44, '#7fd8ff', 900); }), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -180, scale: .78 }, coach: { x: 240, scale: .95 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['leave', .6, { e: 'despair', p: 'handsOnHead' }]], coach: [[0, { e: 'neutral' }], ['biz', .8, { e: 'confident', p: 'holdCashUp', propR: 'cash' }]] },
      extra: (lt) => pill(240, 660, 'BUSINESS MODEL 📈💰', eb(P(lt, cue('biz', .8), cue('biz', .8) + .3)), '#2fbf71', '#fff', 34) },
    gk15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['min', .5, { e: 'tense', p: 'pleading', m: { jump: 0, tremble: .6 } }], ['volley', .65, { e: 'shock', p: 'handsOnHead', m: { tremble: 0 } }], ['anw', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('volley', .65) ? (lt < cue('min', .5) ? 'GENK 2–1 · 🏆?' : "90+4' · 2–1") : 'GENK 2–2 😱', ''); pill(0, 640, '🏆 ANTWERP', eb(P(lt, cue('anw', .85), cue('anw', .85) + .3)), '#e8364f', '#fff', 40); pill(0, 730, '(IN YOUR STADIUM)', eb(P(lt, cue('anw', .85) + .3, cue('anw', .85) + .6)), '#fff', OUT, 32); } },
    gkthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['raise', .6, { e: 'pleading', p: 'pleading' }]] },
      extra: (lt) => pill(0, 560, 'SUPERSTARS → OTHER CLUBS 🎁', eb(P(lt, cue('raise', .6), cue('raise', .6) + .3)), '#fff', OUT, 40) },
    gkplayed: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CHAMPIONS LEAGUE', 24, '#ffd400'], ['⭐ GOAL! ⭐', 32, '#7dff9a']])), captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -120, scale: .82 } },
      acts: { finn: [[0, { e: 'happy', m: { lookX: 1 } }], ['he', .45, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['six', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { bubble(-120, 780, 'HE PLAYED FOR US! 💙', eb(P(lt, cue('he', .45), cue('he', .45) + .3)), 0); pill(-120, 880, '(FOR 6 MONTHS)', eb(P(lt, cue('six', .8), cue('six', .8) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Hull City ----------
  CH.owner = { skin: '#e8b08a', shirt: '#2b2f4a', trim: '#ffffff', pants: '#2b2f4a', shoes: '#111', hair: 'slick', hairColor: '#c9ced8', bowtie: '#f5a12d', bw: 1.2, blinkPh: 1.2 };
  Object.assign(SHOTS, {
    hu5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { if (lt < cue('fans', .4)) txt('HULL CITY', x, y - 10, 80, '#fff', 900); else { txt('HULL CITY', x, y - 50, 56, '#c9ced8', 900); ctx.strokeStyle = '#e8364f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 180, y - 50); ctx.lineTo(x + 180, y - 50); ctx.stroke(); txt('HULL TIGERS? 🐯', x, y + 50, 60, '#ffd400', 900); } }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]],
      cast: { finn: { x: -320, scale: .6 }, dad: { x: -90, scale: .95 }, owner: { x: 280, scale: 1 } },
      acts: { owner: [[0, { e: 'confident', p: 'pointL', m: { lookY: -1 } }], ['again', .8, { e: 'smirk', p: 'hips' }]], dad: [[0, { e: 'neutral', m: { lookX: 1 } }], ['fans', .4, { e: 'angry', p: 'crossed', m: { lookX: 1 } }]], finn: [[0, { e: 'neutral' }], ['fans', .4, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { bubble(-90, 760, 'NO! 🙅', eb(P(lt, cue('fans', .4), cue('fans', .4) + .3)), 0); pill(-300, 940, 'THE FA: NO. ❌', eb(P(lt, cue('fa', .6), cue('fa', .6) + .3)), '#fff', OUT, 36); pill(280, 700, '🔁 ASKS AGAIN', eb(P(lt, cue('again', .8), cue('again', .8) + .3)), '#f5a12d', OUT, 34); } },
    hu6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('lose', .75) ? [['FA CUP FINAL', 26, '#ffd400'], ["HULL 2–0 ARSENAL", 26, '#7dff9a'], ["8'", 24, '#fff']] : [['FA CUP FINAL', 26, '#ffd400'], ['HULL 2–3 ARSENAL', 26, '#ff8a8a'], ['AET', 24, '#fff']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .62 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }], ['lose', .75, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lose', .75, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .5), cue('win', .5) + .2) * (1 - P(lt, cue('lose', .75), cue('lose', .75) + .2)), ['#f5a12d', '#111111']); pill(200, 960, 'WINNING THE CUP! 🏆', eb(P(lt, cue('win', .5), cue('win', .5) + .3)) * (1 - P(lt, cue('lose', .75) - .1, cue('lose', .75))), '#f5a12d', OUT, 30); } },
    hu7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('YOUR LEAGUE', x, y - 120, 34, '#fff', 800); [['r1', .2, 'AGE 7 ⬇️', '#ff8a8a'], ['prom', .45, 'AGE 8 ⬆️', '#7dff9a'], ['r2', .65, 'AGE 9 ⬇️', '#ff8a8a']].forEach(([c, f, s, col], i) => { if (lt > cue(c, f)) txt(s, x, y - 40 + i * 70, 50, col, 900); }); }), age: 'AGE 7–9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .74 } },
      acts: { finn: [[0, { e: 'despair', m: { dy: 0 } }], ['prom', .45, { e: 'ecstatic', p: 'cheer', m: { jump: .7 } }], ['r2', .65, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }], ['unpack', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { if (lt > cue('unpack', .85)) { const k = eb(P(lt, cue('unpack', .85), cue('unpack', .85) + .3)); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(260, 1400 - i * 90); ctx.scale(k, k); ctx.fillStyle = '#c9965a'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillRect(-80, -90, 160, 90); ctx.strokeRect(-80, -90, 160, 90); ctx.restore(); } } pill(0, 760, '📦 STOPPED UNPACKING', eb(P(lt, cue('unpack', .85), cue('unpack', .85) + .3)), '#fff', OUT, 34); } },
    hu12: { set: 'flat', flat: bgCar, age: 'AGE 12', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'focused', m: { lookX: 1 } }], ['rain', .85, { e: 'despair' }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['rain', .85, { e: 'despair' }]] },
      front: (lt, t) => { car(20, 1330); pill(0, 420, 'LEAGUE ONE 🚗', eb(P(lt, .1, .4)), '#fff', OUT, 38); pill(-200, 560, '📍 ACCRINGTON', eb(P(lt, cue('acc', .5), cue('acc', .5) + .3)), '#f5a12d', OUT, 34); pill(200, 650, '📍 BURTON', eb(P(lt, cue('bur', .65), cue('bur', .65) + .3)), '#f5a12d', OUT, 34); if (lt > cue('rain', .85)) { rain(t); pill(0, 760, '🌧️ RAIN', eb(P(lt, cue('rain', .85), cue('rain', .85) + .3)), '#7fd8ff', OUT, 40); } } },
    hu14: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('tv', .4) ? [['NEW OWNER 🇹🇷', 26, '#ffd400'], ['TV STAR ⭐', 26, '#fff']] : [['📺 TURKISH TV', 24, '#ffd400'], ['HULL CITY LIVE', 26, '#fff']])), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { gran: { x: -230, scale: .95 }, finn: { x: 220, scale: .78 } },
      acts: { gran: [[0, { e: 'happy' }], ['nan', .75, { e: 'surprised', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }], ['tv', .4, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['nan', .75, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => bubble(-230, 760, 'WHICH CHANNEL?! 📺❓', eb(P(lt, cue('nan', .75), cue('nan', .75) + .3)), 0) },
    huthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', m: { jump: 1 } }], ['lift', .7, { e: 'smirk', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt) => { pill(0, 520, '⬆️ ⬇️ ⬆️ ⬇️', eb(P(lt, cue('up', .3), cue('up', .3) + .3)), '#fff', OUT, 48); pill(0, 620, "🛗 IT'S A LIFT", eb(P(lt, cue('lift', .7), cue('lift', .7) + .3)), '#f5a12d', OUT, 44); } },
    hucity: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['no', .45, { e: 'angry', p: 'crossed' }], ['city', .75, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 480, '"HULL TIGERS"? ❌', eb(P(lt, .1, .4)), '#fff', OUT, 40); pill(0, 570, 'NO. 🙅', eb(P(lt, cue('no', .45), cue('no', .45) + .3)), '#e8364f', '#fff', 40); pill(0, 660, 'CITY TILL WE DIE 🧡🖤', eb(P(lt, cue('city', .75), cue('city', .75) + .3)), '#f5a12d', OUT, 44); } }
  });

  // ---------- Royal Antwerp ----------
  Object.assign(SHOTS, {
    aw6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['men', .5, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }], ['const', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { scoreboard('OLDEST · Nº 1', ''); const M = cue('men', .5); [[-330, 760], [-130, 700], [-260, 880]].forEach(([x, y], i) => bubble(x, y, 'Nº 1!', eb(P(lt, M + i * .2, M + i * .2 + .25)), 0)); pill(230, 860, '🔁 CONSTANTLY', eb(P(lt, cue('const', .8), cue('const', .8) + .3)), '#fff', OUT, 30); } },
    aw8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('OLDEST CLUB ✓', x, y - 70, 54, '#7dff9a', 900); if (lt > cue('div', .45)) txt('DIVISION: 2 ⬇️', x, y + 40, 54, '#ff8a8a', 900); }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .68 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }], ['div', .45, { e: 'shock', p: 'handsOnHead' }], ['dad', .75, { e: 'despair', p: 'crossed' }]], finn: [[0, { e: 'happy' }], ['div', .45, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => pill(-230, 700, 'DAD: 🤐', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 40) },
    aw9: { set: 'flat', flat: bgCityNight, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dad', .6, { e: 'ecstatic', p: 'pointR', m: { jump: 0, lookX: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['dad', .6, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 }, m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#d8102e', '#ffffff']); pill(0, 400, 'PROMOTED! ⬆️ AFTER 13 YEARS', eb(P(lt, .1, .4)), '#2fbf71', '#fff', 34); bubble(-230, 760, 'Nº 1!! OLDEST CLUB!', eb(P(lt, cue('dad', .6), cue('dad', .6) + .3)), 0); } },
    aw12: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['BELGIAN CUP', 26, '#ffd400'], ['WINNERS 🏆', 30, '#7dff9a']])), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .74 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['dad', .45, { e: 'neutral', p: 'crossed' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['dad', .45, { e: 'neutral', p: 'idle', m: { jump: 0, lookX: -1 } }]] },
      extra: (lt) => bubble(-250, 760, 'LAST TITLE: 1957 🙄', eb(P(lt, cue('dad', .45) + .5, cue('dad', .45) + .8)), 0) },
    aw15: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .6 } }], ['volley', .4, { e: 'shock', p: 'handsOnHead', m: { tremble: 0 } }], ['champ', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8 } }], ['sorry', .85, { e: 'smirk', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('volley', .4) ? "90+4' · 2–1 GENK" : 'GENK 2–2 RAFC', ''); confetti2d(t, P(lt, cue('champ', .6), cue('champ', .6) + .2), ['#d8102e', '#ffffff', '#ffd400']); pill(0, 560, 'CHAMPIONS! 🏆 AFTER 66 YEARS', eb(P(lt, cue('champ', .6), cue('champ', .6) + .3)), '#d8102e', '#fff', 34); pill(0, 650, 'SORRY, GENK FANS 💙😅', eb(P(lt, cue('sorry', .85), cue('sorry', .85) + .3)), '#0055a4', '#fff', 34); } },
    aw16: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['beat', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8 } }], ['last', .75, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('beat', .3) ? 'UCL vs BARÇA' : 'RAFC 3–2 BARÇA', ''); confetti2d(t, P(lt, cue('beat', .3), cue('beat', .3) + .2) * (1 - P(lt, cue('last', .75), cue('last', .75) + .2)), ['#d8102e', '#ffffff']); pill(0, 620, 'GROUP: 4TH (LAST) 🙃', eb(P(lt, cue('last', .75), cue('last', .75) + .3)), '#fff', OUT, 36); } },
    awthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['wait', .65, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, 'OLDEST CLUB ✓', eb(P(lt, cue('old', .4), cue('old', .4) + .3)), '#d8102e', '#fff', 42); pill(0, 610, '66 YEARS TO WIN IT ⏳', eb(P(lt, cue('wait', .65), cue('wait', .65) + .3)), '#fff', OUT, 40); } },
    aw94: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'neutral' }], ['min', .45, { e: 'ecstatic', p: 'cheer' }], ['dad', .75, { e: 'ecstatic', p: 'cheer', m: { jump: .8, tremble: .5 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['dad', .75, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 560, "90+4' 🤯", eb(P(lt, cue('min', .45), cue('min', .45) + .3)), '#d8102e', '#fff', 52); pill(-200, 660, 'DAD: STILL NOT CALM', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Barcelona ----------
  CH.b10 = { skin: '#ffd9b8', shirt: '#a50044', stripes: '#004d98', trim: '#ffd400', number: '10', pants: '#004d98', shoes: '#111', hair: 'short', hairColor: '#5a3a20', stubble: true, bw: .92, blinkPh: .5 };
  CH.b11 = { skin: '#e8b08a', shirt: '#a50044', stripes: '#004d98', trim: '#ffd400', number: '11', pants: '#004d98', shoes: '#111', hair: 'spiky', hairColor: '#120a05', bw: .95, blinkPh: 1.5 };
  CH.bKid = { skin: '#8a5a3c', shirt: '#a50044', stripes: '#004d98', trim: '#ffd400', number: '19', pants: '#004d98', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: .9, blinkPh: 1.1 };
  CH.mum = { skin: '#f0c19a', shirt: '#2fbf71', trim: '#ffffff', pants: '#3a3f52', shoes: '#111', hair: 'short', hairColor: '#7a3a1a', bw: 1, blinkPh: 2.2 };
  function bgMountain(t) { const g = ctx.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, '#7fc6f5'); g.addColorStop(1, '#dff1ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const x = ((t * 18 + i * 380) % (W + 300)) - 150; ctx.beginPath(); ctx.arc(x, 220 + i * 50, 50, 0, 7); ctx.arc(x + 55, 200 + i * 50, 60, 0, 7); ctx.arc(x + 110, 225 + i * 50, 45, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6aa86a'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 1250); ctx.lineTo(540, 520); ctx.lineTo(1130, 1250); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8e2d0'; ctx.beginPath(); ctx.roundRect(390, 470, 300, 110, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#a50044'; ctx.fillRect(410, 500, 260, 16); ctx.fillStyle = '#004d98'; ctx.fillRect(410, 530, 260, 16);
    floor(1250, '#7cc46a', '#6ab45a'); }
  Object.assign(SHOTS, {
    bc7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { b10: { x: -330, scale: .8 }, b11: { x: -110, scale: .86 }, barcaKid: { x: 110, scale: .9 }, finn: { x: 340, scale: .6 } },
      acts: { b10: [[0, { e: 'neutral' }], ['m', .3, { e: 'ecstatic', p: 'cheer' }]], b11: [[0, { e: 'neutral' }], ['n', .4, { e: 'ecstatic', p: 'cheer' }]], barcaKid: [[0, { e: 'neutral' }], ['s', .5, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['normal', .8, { e: 'confident', p: 'hips', m: { jump: 0 } }]] },
      extra: (lt) => { pill(0, 460, 'TREBLE 🏆🏆🏆', eb(P(lt, .1, .4)), '#ffd400', OUT, 44); [['m', .3, -330], ['n', .4, -110], ['s', .5, 110]].forEach(([c, f, x]) => pill(x, 600, '⭐', eb(P(lt, cue(c, f), cue(c, f) + .3)), '#fff', OUT, 40)); pill(340, 900, 'NORMAL 😎', eb(P(lt, cue('normal', .8), cue('normal', .8) + .3)), '#fff', OUT, 30); } },
    bc10: { set: 'flat', flat: (t, lt) => { const A = cue('anf', .35), B = cue('bay', .65); bgLiving(t, tvLines(lt < A ? [['ROME', 26, '#ffd400'], ['ROMA 3–0 BARÇA', 26, '#ff8a8a']] : lt < B ? [['ANFIELD', 26, '#ffd400'], ['LIVERPOOL 4–0 BARÇA', 22, '#ff8a8a'], [lt > cue('corner', .5) ? 'CORNER TAKEN QUICKLY 🏃' : '', 18, '#fff']] : [['LISBON', 26, '#ffd400'], ['BARÇA 2–8 BAYERN', 26, '#ff8a8a']])); }, age: 'AGE 10–12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -120, scale: .74 } },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['anf', .35, { e: 'despair', p: 'handsOnHead' }], ['bay', .65, { e: 'despair', p: 'idle', m: { tremble: .5 } }], ['stop', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 }, m: { tremble: 0 } }]] },
      extra: (lt) => pill(-120, 760, '📵 STOPPED CHECKING', eb(P(lt, cue('stop', .85), cue('stop', .85) + .3)), '#fff', OUT, 32) },
    bc13: { set: 'flat', flat: bgAirport, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .78 }, b10: { x: 200, scale: .86 } },
      move: { b10: [[0, 200], ['because', .7, 200], [1, 700]] },
      acts: { finn: [[0, { e: 'despair', p: 'idle', m: { tremble: .4 } }]], b10: [[0, { e: 'despair', p: 'waveR', m: { wave: 1 } }], ['because', .7, { e: 'despair', p: 'waveR', m: { wave: 1, walk: 1 } }]] },
      extra: (lt, t) => { tears(200, 1400 - 553 * .86 + 50, t); pill(0, 600, 'NOT HIS CHOICE 😢', eb(P(lt, cue('not', .4), cue('not', .4) + .3)), '#fff', OUT, 36); pill(0, 690, 'REASON: 💸 NO MONEY', eb(P(lt, cue('because', .7), cue('because', .7) + .3)), '#e8364f', '#fff', 36); } },
    bc14: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FUTURE TV MONEY 📺', x, y - 80, 46, '#7fd8ff', 900); txt('⬇', x, y - 10, 46, '#fff', 900); txt('PLAYERS NOW ⚽', x, y + 60, 46, '#7dff9a', 900); }), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .78 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }], ['dad', .5, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'neutral' }], ['card', .8, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-250, 760, '"ECONOMIC LEVERS" 🧠', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); pill(200, 860, '💳 CREDIT CARD', eb(P(lt, cue('card', .8), cue('card', .8) + .3)), '#fff', OUT, 32); } },
    bc15: { set: 'flat', flat: bgMountain, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .8 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['lose', .55, { e: 'shock', p: 'handsOnHead' }], ['yes', .8, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 380, '🏔️ HOME GAMES: ON A MOUNTAIN', eb(P(lt, .1, .4)), '#fff', OUT, 32); pill(0, 700, 'ANTWERP 3–2 BARÇA', eb(P(lt, cue('lose', .55), cue('lose', .55) + .3)), '#d8102e', '#fff', 40); pill(0, 790, 'YES. ANTWERP. 🔴⚪', eb(P(lt, cue('yes', .8), cue('yes', .8) + .3)), '#fff', OUT, 36); } },
    bc17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['BEST PLAYER IN THE WORLD', 18, '#ffd400'], ['AGE: 17 ⭐', 30, '#fff']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { mum: { x: -250, scale: .98 }, finn: { x: 200, scale: .84 } },
      acts: { mum: [[0, { e: 'neutral', m: { lookX: 1 } }], ['mum', .7, { e: 'angry', p: 'hips', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['same', .45, { e: 'surprised' }], ['mum', .7, { e: 'nervous', p: 'nervous' }]] },
      extra: (lt) => { pill(200, 860, 'SAME AGE AS YOU 😳', eb(P(lt, cue('same', .45), cue('same', .45) + .3)), '#fff', OUT, 30); bubble(-250, 760, 'AND YOU? 🤨', eb(P(lt, cue('mum', .7), cue('mum', .7) + .3)), 0); } },
    bcthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['drama', .65, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { pill(0, 520, 'PLAYERS 💸 ❌', eb(P(lt, cue('pay', .35), cue('pay', .35) + .3)), '#fff', OUT, 40); pill(0, 610, 'DRAMA 🎭 ✓', eb(P(lt, cue('drama', .65), cue('drama', .65) + .3)), '#a50044', '#fff', 44); } },
    bcacad: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: -200, scale: 1 }, bKid: { x: 230, scale: .78 } },
      move: { bKid: [[0, 800], ['kid', .3, 800], ['kid', .3, 800], [.6, 230]] },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['kid', .3, { e: 'happy', m: { lookX: 1 } }], ['more', .75, { e: 'confident', p: 'cheer', propR: 'scarf' }]], bKid: [[0, { e: 'confident', m: { walk: 1, lookX: -1 } }], [.6, { e: 'ecstatic', p: 'cheer', m: { walk: 0 } }]] },
      extra: (lt) => { pill(230, 560, 'ACADEMY KID 🎓⭐', eb(P(lt, cue('kid', .3) + .4, cue('kid', .3) + .7)), '#ffd400', OUT, 32); pill(0, 470, 'MÉS QUE UN CLUB 💙❤️', eb(P(lt, cue('more', .75), cue('more', .75) + .3)), '#a50044', '#fff', 40); } }
  });

  // ---------- Beerschot ----------
  CH.rafcKid = { skin: '#ffd9b8', shirt: '#d8102e', trim: '#ffffff', number: '7', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#4a2a14', bw: 1, blinkPh: .7 };
  function cow(x, y, k, t) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#fff';
    [-60, -20, 30, 70].forEach(lx => { ctx.fillRect(lx, -20, 18, 70); ctx.strokeRect(lx, -20, 18, 70); });
    ctx.beginPath(); ctx.ellipse(0, -60, 110, 60, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; [[-40, -80, 26], [30, -50, 20], [60, -90, 14]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); });
    const hy = -100 + Math.sin(t * 3) * 4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-120, hy, 42, 36, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f3a6b8'; ctx.beginPath(); ctx.ellipse(-135, hy + 18, 26, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-128, hy - 10, 5, 0, 7); ctx.arc(-108, hy - 10, 5, 0, 7); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    bs5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { const G = cue('gone', .35), S = cue('start', .65); if (lt < G) txt('BEERSCHOT 💜', x, y, 70, '#fff', 900); else if (lt < S) txt('BANKRUPT ❌', x, y, 80, '#ff8a8a', 900); else { txt('RESTART:', x, y - 50, 44, '#fff', 800); txt('DIVISION 4', x, y + 30, 70, '#ffd400', 900); } }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .58 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['gone', .35, { e: 'shock', p: 'handsOnHead' }], ['start', .65, { e: 'confident', p: 'cheer', propR: 'scarf' }]], finn: [[0, { e: 'happy' }], ['gone', .35, { e: 'despair' }], ['start', .65, { e: 'confident', p: 'cheer' }]] } },
    bs8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -250, scale: .64 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['cow', .75, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { pill(0, 560, 'AWAY: VILLAGE FC 🏡', eb(P(lt, .1, .4)), '#fff', OUT, 38); cow(220, 1380, .9 * eb(P(lt, cue('one', .45), cue('one', .45) + .3)), t); pill(220, 1100, 'COW: 1 FAN MORE 🐄', eb(P(lt, cue('cow', .75), cue('cow', .75) + .3)), '#ffd400', OUT, 32); } },
    bs11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .74 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['two', .7, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('two', .7), cue('two', .7) + .2), ['#5b2d86', '#ffffff']); scoreboard(lt < cue('two', .7) ? 'DIVISION 1 ⬆️' : '18TH · LAST ⬇️', ''); pill(0, 560, '+ 2 YEARS', eb(P(lt, cue('two', .7), cue('two', .7) + .3)), '#fff', OUT, 36); } },
    bs13: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('PURPLE + WHITE 💜🤍', x, y - 20, 54, '#fff', 900); }), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -300, scale: .74 }, finn: { x: 200, scale: .76 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['and', .4, { e: 'happy', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'confident', p: 'hips' }], ['worse', .75, { e: 'angry', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-300, 860, 'ANDERLECHT? 💜', eb(P(lt, cue('and', .4), cue('and', .4) + .3)), 0); pill(200, 880, 'WORSE THAN RELEGATION 😤', eb(P(lt, cue('worse', .75), cue('worse', .75) + .3)), '#e8364f', '#fff', 28); } },
    bs15: { set: 'flat', flat: bgCityNight, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { rafcKid: { x: -250, scale: .9 }, finn: { x: 230, scale: .86 } },
      acts: { rafcKid: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .5 } }], ['card', .7, { e: 'smirk', p: 'pointR', m: { jump: 0, lookX: 1 } }]], finn: [[0, { e: 'neutral' }], ['win', .4, { e: 'happy', p: 'holdBag' }], ['cute', .85, { e: 'angry', p: 'holdBag' }]] },
      extra: (lt, t) => { trophy(-250, 1400 - 553 * .9 - 250, 1.05, t, 'LEAGUE'); confetti2d(t, 1, ['#d8102e', '#ffffff']); if (lt > cue('win', .4)) trophy(230, 1400 - 553 * .86 - 120, .45, t, 'DIV 2'); pill(0, 420, '💌 "CUTE."', eb(P(lt, cue('cute', .85), cue('cute', .85) + .3)), '#fff', OUT, 44); } },
    bs17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['home', .6, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 600, '🏠 DIVISION 2 = HOME', eb(P(lt, cue('home', .6), cue('home', .6) + .3)), '#fff', OUT, 38); } },
    bsthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'idle' }], ['showed', .6, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, 'CLUB: 💀', eb(P(lt, cue('died', .4), cue('died', .4) + .3)), '#fff', OUT, 40); pill(0, 610, 'FANS: STILL HERE 💜', eb(P(lt, cue('showed', .6), cue('showed', .6) + .3)), '#5b2d86', '#fff', 40); } },
    bsstill: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['s1', .55, { e: 'confident', p: 'cheer', propR: 'scarf' }], ['s3', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { [['bank', .1, '💸 BANKRUPT'], ['fourth', .2, '4️⃣ FOURTH DIVISION'], ['rel', .35, '⬇️⬇️ RELEGATED TWICE']].forEach(([c, f, s], i) => pill(-0, 380 + i * 80, s, eb(P(lt, cue(c, f), cue(c, f) + .25)) * (1 - P(lt, cue('s1', .55) - .1, cue('s1', .55))), '#fff', OUT, 34)); [['s1', .55, 'STILL HERE ✓'], ['s2', .7, 'STILL PURPLE 💜'], ['s3', .85, 'STILL NOT ANDERLECHT 😤']].forEach(([c, f, s], i) => pill(0, 380 + i * 80, s, eb(P(lt, cue(c, f), cue(c, f) + .25)), '#5b2d86', '#fff', 36)); } }
  });

  // ---------- Leeds United ----------
  Object.assign(SHOTS, {
    ld5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['LEAGUE ONE', 26, '#ffd400'], ['(DIVISION 3)', 22, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .58 } },
      acts: { dad: [[0, { e: 'neutral' }], ['dad', .35, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['game', .75, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => { bubble(-150, 760, 'CHAMPIONS LEAGUE! ✨', eb(P(lt, cue('dad', .35), cue('dad', .35) + .3)), 0); pill(200, 940, '🎮 A VIDEO GAME?', eb(P(lt, cue('game', .75), cue('game', .75) + .3)), '#fff', OUT, 30); } },
    ld9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('MANAGERS', x, y - 130, 32, '#fff', 800); const n = Math.min(6, Math.floor(P(lt, .3, cue('stop', .55)) * 6.99)); for (let i = 0; i < n; i++) txt('#' + (i + 1) + ' ✗', x - 220 + (i % 3) * 220, y - 50 + Math.floor(i / 3) * 80, 44, '#ff8a8a', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -180, scale: .72 }, owner: { x: 240, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral' }], ['stop', .55, { e: 'despair', p: 'shrug' }]], owner: [[0, { e: 'confident', p: 'pointL' }], ['owner', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => bubble(240, 760, 'WHO? 🤷', eb(P(lt, cue('owner', .85), cue('owner', .85) + .3)), 0) },
    ld13: { set: 'flat', flat: bgPark, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -280, scale: .7 }, coach: { x: 230, scale: .9 } },
      acts: { finn: [[0, { e: 'happy' }], ['caught', .45, { e: 'shock', p: 'handsOnHead' }], ['hour', .85, { e: 'neutral', ex: { eyeOpen: .4 }, p: 'idle' }]], coach: [[0, { e: 'focused', m: { lookX: 1 } }], ['caught', .45, { e: 'surprised', p: 'shrug' }], ['press', .65, { e: 'confident', p: 'pointL' }]] },
      front: (lt, t) => { if (lt < cue('caught', .45) + .3) { const x = 230, y = 1330; ctx.save(); ctx.fillStyle = '#3f8a3a'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; [[-90, 0, 80], [0, -30, 95], [90, 0, 80]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a, y + b, r, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.restore(); } },
      extra: (lt) => { pill(230, 600, '🕵️ THE SPY', eb(P(lt, cue('spy', .2), cue('spy', .2) + .3)) * (1 - P(lt, cue('caught', .45) - .1, cue('caught', .45))), '#fff', OUT, 34); pill(230, 600, '🚨 CAUGHT', eb(P(lt, cue('caught', .45), cue('caught', .45) + .3)) * (1 - P(lt, cue('press', .65) - .1, cue('press', .65))), '#e8364f', '#fff', 38); pill(0, 600, '📊 HOW SPYING WORKS', eb(P(lt, cue('press', .65), cue('press', .65) + .3)), '#ffd400', OUT, 36); pill(0, 690, '⏱️ 1 HOUR', eb(P(lt, cue('hour', .85), cue('hour', .85) + .3)), '#fff', OUT, 36); } },
    ld15: { set: 'flat', flat: bgCityNight, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['fans', .45, { e: 'shock', p: 'handsOnHead' }], ['party', .75, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['fans', .45, { e: 'surprised', p: 'shrug', m: { jump: 0 } }], ['party', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .7 } }]] },
      extra: (lt, t) => { pill(0, 400, 'PROMOTED! ⬆️ AFTER 16 YEARS', eb(P(lt, .1, .4)), '#ffcd00', '#1d428a', 32); pill(0, 490, '🏟️ STADIUM: CLOSED', eb(P(lt, cue('fans', .45), cue('fans', .45) + .3)) * (1 - P(lt, cue('party', .75) - .1, cue('party', .75))), '#fff', OUT, 34); pill(0, 490, '🎉 PARTY OUTSIDE', eb(P(lt, cue('party', .75), cue('party', .75) + .3)), '#1d428a', '#fff', 38); confetti2d(t, 1 - P(lt, cue('fans', .45), cue('fans', .45) + .2) + P(lt, cue('party', .75), cue('party', .75) + .2), ['#ffcd00', '#1d428a', '#ffffff']); } },
    ld17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }], ['safe', .45, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7, tremble: 0 } }], ['next', .75, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('next', .75) ? (lt < cue('safe', .45) ? 'LAST DAY…' : 'SAFE ✓') : 'NEXT YEAR: ⬇️', ''); confetti2d(t, P(lt, cue('safe', .45), cue('safe', .45) + .2) * (1 - P(lt, cue('next', .75), cue('next', .75) + .2)), ['#ffcd00', '#1d428a', '#ffffff']); } },
    ldthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['comp', .7, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { pill(0, 520, '"DIRTY LEEDS" 😈', eb(P(lt, cue('dirty', .4), cue('dirty', .4) + .3)), '#fff', OUT, 42); pill(0, 610, '= COMPLIMENT ✓', eb(P(lt, cue('comp', .7), cue('comp', .7) + .3)), '#ffcd00', '#1d428a', 40); } },
    ldmot: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'neutral' }], ['mot', .7, { e: 'confident', p: 'cheer', m: { walk: 1 } }]], finn: [[0, { e: 'neutral', p: 'idle' }], ['mot', .7, { e: 'confident', p: 'cheer', propR: 'scarf', m: { walk: 1 } }]], grandpa: [[0, { e: 'neutral' }], ['mot', .7, { e: 'confident', p: 'cheer', m: { walk: 1 } }]] },
      extra: (lt) => { [['up', .1, '⬆️ UP'], ['down', .2, '⬇️ DOWN'], ['spied', .35, '🕵️ SPIED ON'], ['sold', .5, '💸 SOLD OUT']].forEach(([c, f, s], i) => pill(-240 + (i % 2) * 480, 420 + Math.floor(i / 2) * 90, s, eb(P(lt, cue(c, f), cue(c, f) + .25)) * (1 - P(lt, cue('mot', .7) - .1, cue('mot', .7))), '#fff', OUT, 34)); pill(0, 460, 'MARCHING ON TOGETHER 💛💙', eb(P(lt, cue('mot', .7), cue('mot', .7) + .3)), '#ffcd00', '#1d428a', 40); } }
  });

  // ---------- SK Beveren ----------
  CH.civA = { skin: '#5a3a26', shirt: '#ffd400', trim: '#1f4fa0', number: '6', pants: '#1f4fa0', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: .4 };
  CH.civB = { skin: '#6b4430', shirt: '#ffd400', trim: '#1f4fa0', number: '10', pants: '#1f4fa0', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: 1.3 };
  Object.assign(SHOTS, {
    bv6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('WAASLAND-BEVEREN', x, y - 40, 56, '#fff', 900); if (lt > cue('nobody', .4)) txt('📍 WAASLAND = ???', x, y + 50, 44, '#ffd400', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .66 }, grandpa: { x: 230, scale: .95 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['nobody', .4, { e: 'surprised', p: 'shrug' }]], grandpa: [[0, { e: 'neutral', m: { lookX: -1 } }], ['not', .75, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => bubble(230, 760, 'LOCAL: NO IDEA 🤷', eb(P(lt, cue('not', .75), cue('not', .75) + .3)), 0) },
    bv8: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CHAMPIONS', 24, '#ffd400'], ['1979 🏆 · 1984 🏆', 26, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['keeper', .4, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['check', .65, { e: 'focused', p: 'phone', propR: 'phone' }], ['born', .85, { e: 'surprised', p: 'phone', propR: 'phone', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-160, 760, 'OUR KEEPER → BAYERN! 🧤', eb(P(lt, cue('keeper', .4), cue('keeper', .4) + .3)), 0); pill(200, 960, '📱 1982…', eb(P(lt, cue('check', .65), cue('check', .65) + .3)), '#fff', OUT, 30); } },
    bv10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🇨🇮 THE IVORY COAST XI', x, y - 60, 46, '#fff', 900); if (lt > cue('one', .4)) txt('⭐ → UCL WINNER (BARÇA)', x, y + 40, 40, '#ffd400', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { civA: { x: -360, scale: .72 }, civB: { x: -140, scale: .74 }, finn: { x: 220, scale: .7 } },
      acts: { civA: [[0, { e: 'happy', p: 'cheer' }]], civB: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['one', .4, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy' }], ['think', .65, { e: 'smirk', p: 'crossed' }], ['not', .85, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt) => pill(220, 860, "HE'S NOT. 😳", eb(P(lt, cue('not', .85), cue('not', .85) + .3)), '#fff', OUT, 32) },
    bv13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .76 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .45, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['dad', .45, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 }, m: { lookX: -1 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(0, 760, 'IN 1979, THIS NEVER HAPPENED.', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); } },
    bv14: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['NEW NAME:', 24, '#ffd400'], ['SK BEVEREN ✓', 30, '#7dff9a']])), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .78 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['actual', .7, { e: 'ecstatic', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['actual', .7, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-230, 640, '🛒 NEW SCARF?', eb(P(lt, cue('scarf', .45), cue('scarf', .45) + .3)) * (1 - P(lt, cue('actual', .7) - .1, cue('actual', .7))), '#fff', OUT, 32); pill(-230, 640, '🧣 OLD ONE (1984)', eb(P(lt, cue('actual', .7), cue('actual', .7) + .3)), '#ffd400', '#1f4fa0', 32); } },
    bv17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'confident', p: 'cheer' }], ['isnt', .55, { e: 'despair' }], ['again', .8, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['isnt', .55, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { scoreboard('DIVISION 2', ''); bubble(-250, 780, 'THIS IS OUR YEAR! 💪', eb(P(lt, cue('our', .3), cue('our', .3) + .3)) * (1 - P(lt, cue('isnt', .55) - .1, cue('isnt', .55))), 0); bubble(-250, 780, 'THIS IS OUR YEAR! 🔁', eb(P(lt, cue('again', .8), cue('again', .8) + .3)), 0); pill(220, 860, "IT ISN'T. 🙃", eb(P(lt, cue('isnt', .55), cue('isnt', .55) + .3)), '#fff', OUT, 30); } },
    bvthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['now', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, 'HISTORY: LEGENDARY 📜', eb(P(lt, cue('hist', .4), cue('hist', .4) + .3)), '#ffd400', '#1f4fa0', 40); pill(0, 610, 'PRESENT: DIVISION 2 🙃', eb(P(lt, cue('now', .7), cue('now', .7) + .3)), '#fff', OUT, 40); } },
    bvscarf: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['fits', .55, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(-200, 560, '🧣 OLDER THAN YOU', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 470, 'YELLOW & BLUE FOREVER 💛💙', eb(P(lt, cue('forever', .8), cue('forever', .8) + .3)), '#ffd400', '#1f4fa0', 38); } }
  });

  // ---------- Bayern Munich ----------
  CH.kane9 = { skin: '#ffd9b8', shirt: '#dc052d', trim: '#ffffff', number: '9', pants: '#dc052d', shoes: '#111', hair: 'short', hairColor: '#6a4a2a', bw: 1.05, blinkPh: 1.6 };
  CH.lederA = { skin: '#f0c19a', shirt: '#f4f4f4', trim: '#2f7a3a', pants: '#6b4a2a', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: 1, blinkPh: .9 };
  CH.lederB = { skin: '#e8b08a', shirt: '#f4f4f4', trim: '#2f7a3a', pants: '#6b4a2a', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.05, blinkPh: 2.0 };
  Object.assign(SHOTS, {
    by4: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 4', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading', m: { tremble: .4 } }], ['lose', .55, { e: 'despair', p: 'handsOnHead', m: { tremble: 0 } }], ['inc', .8, { e: 'neutral', p: 'crossed' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['lose', .55, { e: 'despair' }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .55) ? 'FINAL · 🏠 HOME' : 'LOST ON PENS', ''); pill(0, 560, 'DAD: "THE INCIDENT" 🤐', eb(P(lt, cue('inc', .8), cue('inc', .8) + .3)), '#fff', OUT, 30); } },
    by5: { set: 'flat', flat: bgCityNight, age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .6 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#dc052d', '#ffffff', '#ffd400']); pill(0, 380, 'TREBLE 🏆🏆🏆', eb(P(lt, .1, .4)), '#ffd400', OUT, 44); pill(-230, 700, 'INCIDENT: FORGOTTEN ✓', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), '#fff', OUT, 30); pill(-230, 790, '(FOR 1 WEEK)', eb(P(lt, cue('week', .8), cue('week', .8) + .3)), '#e8364f', '#fff', 30); } },
    by10: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['BUNDESLIGA', 24, '#ffd400'], ['🏆 BAYERN. AGAIN.', 26, '#fff']])), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { mum: { x: -250, scale: .98 }, finn: { x: 200, scale: .72 } },
      acts: { mum: [[0, { e: 'neutral', m: { lookX: 1 } }], ['right', .85, { e: 'happy' }]], finn: [[0, { e: 'neutral', p: 'phone', propR: 'phone' }], ['yes', .6, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => { bubble(-250, 760, 'DID BAYERN WIN? 🤔', eb(P(lt, cue('ask', .2), cue('ask', .2) + .3)), 0); bubble(200, 860, 'YES. (DIDN\'T CHECK)', eb(P(lt, cue('yes', .6), cue('yes', .6) + .3)), 0); pill(0, 380, 'CORRECT ✓', eb(P(lt, cue('right', .85), cue('right', .85) + .3)), '#2fbf71', '#fff', 40); } },
    by12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .76 }, barcaKid: { x: 230, scale: .78 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['worth', .8, { e: 'smirk', p: 'hips', m: { jump: 0 } }]], barcaKid: [[0, { e: 'despair', p: 'handsOnHead' }], ['friend', .45, { e: 'angry', p: 'crossed', m: { lookX: 1 } }]] },
      extra: (lt) => { scoreboard('8–2 vs BARÇA', ''); pill(230, 820, '🤐 SILENT FOR 1 MONTH', eb(P(lt, cue('friend', .45), cue('friend', .45) + .3)), '#a50044', '#fff', 28); pill(-200, 760, 'WORTH IT ✓', eb(P(lt, cue('worth', .8), cue('worth', .8) + .3)), '#fff', OUT, 34); } },
    by15: { set: 'flat', flat: bgAirport, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -280, scale: .82 }, kane9: { x: 60, scale: .95 }, spursMate: { x: 800, scale: .86 } },
      move: { kane9: [[0, 700], [.25, 60]], spursMate: [[0, 800], ['spurs', .85, 800], [1, 330]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['zero', .45, { e: 'despair', p: 'handsOnHead' }]], kane9: [[0, { e: 'happy', m: { walk: 1, lookX: -1 } }], [.25, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }], ['zero', .45, { e: 'despair', p: 'idle' }]], spursMate: [[0, { e: 'smirk', m: { walk: 1, lookX: -1 } }]] },
      extra: (lt) => { pill(60, 600, 'TROPHIES: 0 🙃', eb(P(lt, cue('zero', .45), cue('zero', .45) + .3)), '#fff', OUT, 34); pill(0, 400, 'LEVERKUSEN: CHAMPIONS · UNBEATEN', eb(P(lt, cue('lev', .65), cue('lev', .65) + .3)), '#111', '#e32221', 26); } },
    by16: { set: 'flat', flat: bgPark, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { lederA: { x: -300, scale: .9 }, lederB: { x: -60, scale: .92 }, finn: { x: 260, scale: .74 } },
      acts: { lederA: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], lederB: [[0, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'neutral' }], ['save', .75, { e: 'smirk', p: 'phone', propR: 'phone' }]] },
      extra: (lt, t) => { if (Math.floor(lt * 3) % 3 === 0 && lt > .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } pill(-180, 560, '📸 LEDERHOSEN SHOOT', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(-180, 650, 'EVERY. SINGLE. YEAR. 🔁', eb(P(lt, cue('every', .45), cue('every', .45) + .3)), '#dc052d', '#fff', 32); pill(260, 760, 'SAVED 📲', eb(P(lt, cue('save', .75), cue('save', .75) + .3)), '#fff', OUT, 30); } },
    bything: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['second', .45, { e: 'shock', p: 'handsOnHead' }], ['first', .75, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { pill(0, 520, '2ND = CRISIS 🚨', eb(P(lt, cue('second', .45), cue('second', .45) + .3)), '#e8364f', '#fff', 42); pill(0, 610, '1ST = EXPECTED 😐', eb(P(lt, cue('first', .75), cue('first', .75) + .3)), '#fff', OUT, 42); } },
    byboring: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['one', .45, { e: 'despair', p: 'idle' }], ['missed', .75, { e: 'pleading', p: 'pleading' }]] },
      extra: (lt) => { pill(0, 470, '"BORING" 🥱', eb(P(lt, .1, .4)), '#fff', OUT, 42); pill(0, 560, '1 SEASON: 0 TROPHIES', eb(P(lt, cue('one', .45), cue('one', .45) + .3)), '#e8364f', '#fff', 36); pill(0, 650, 'WE MISSED BORING 🥲', eb(P(lt, cue('missed', .75), cue('missed', .75) + .3)), '#dc052d', '#fff', 40); } }
  });

  // ---------- Union Saint-Gilloise ----------
  CH.unStar = { skin: '#c98d63', shirt: '#ffd400', stripes: '#1f3f8a', trim: '#1f3f8a', number: '10', pants: '#1f3f8a', shoes: '#111', hair: 'spiky', hairColor: '#120a05', bw: 1, blinkPh: 1.2 };
  Object.assign(SHOTS, {
    un6: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -220, scale: .95 }, finn: { x: 230, scale: .64 } },
      acts: { grandpa: [[0, { e: 'neutral' }], ['gran', .4, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['year', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { pill(0, 560, 'DIVISION 2 ⬇️', eb(P(lt, .1, .4)), '#fff', OUT, 40); bubble(-220, 760, '60 GAMES UNBEATEN! 💪', eb(P(lt, cue('gran', .4), cue('gran', .4) + .3)), 0); pill(-220, 860, '(IN 1935)', eb(P(lt, cue('year', .8), cue('year', .8) + .3)), '#e8364f', '#fff', 30); } },
    un10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER 🇬🇧', x, y - 60, 50, '#fff', 900); if (lt > cue('brighton', .4)) txt('ALSO OWNS: BRIGHTON 🐦', x, y + 40, 42, '#7fd8ff', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .7 }, unStar: { x: 200, scale: .92 } },
      move: { unStar: [[0, 200], ['now', .65, 200], [1, 800]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['now', .65, { e: 'despair', p: 'handsOnHead' }]], unStar: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['now', .65, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => pill(200, 640, '➡ BRIGHTON 🐦', eb(P(lt, cue('now', .65), cue('now', .65) + .3)), '#0057b8', '#fff', 36) },
    un13: { set: 'flat', flat: bgCityNight, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 220, scale: .8 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['scarf', .55, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['wash', .85, { e: 'surprised', m: { jump: 0, lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#1f3f8a']); pill(0, 400, 'PROMOTED! ⬆️ AFTER 48 YEARS', eb(P(lt, .1, .4)), '#ffd400', '#1f3f8a', 34); pill(-230, 700, '🧼 TO WASH IT', eb(P(lt, cue('wash', .85), cue('wash', .85) + .3)), '#fff', OUT, 32); } },
    un14: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { const PO = cue('po', .55), S = cue('second', .8); txt('LEAGUE TABLE', x, y - 120, 32, '#fff', 800); txt(lt < S ? '1. UNION ✓' : '2. UNION 🥈', x, y - 30, 56, lt < S ? '#7dff9a' : '#ff8a8a', 900); if (lt > PO) txt('🔄 PLAY-OFFS', x, y + 60, 44, '#ffd400', 900); }), age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'happy' }], ['champ', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['po', .55, { e: 'surprised', p: 'shrug', m: { jump: 0 } }], ['second', .8, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt, t) => confetti2d(t, P(lt, cue('champ', .3), cue('champ', .3) + .2) * (1 - P(lt, cue('po', .55), cue('po', .55) + .2)), ['#ffd400', '#1f3f8a']) },
    un16: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CUP FINAL', 24, '#ffd400'], ['UNION 1–0 ANTWERP', 24, '#7dff9a'], ['🏆', 30, '#fff']])), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 220, scale: .82 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'cheer' }], ['gran', .75, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['gran', .75, { e: 'surprised', m: { jump: 0, lookX: -1 } }]] },
      extra: (lt) => { pill(220, 640, 'FIRST TROPHY IN 60 YEARS 🏆', eb(P(lt, cue('first', .45), cue('first', .45) + .3)), '#ffd400', '#1f3f8a', 28); bubble(-230, 760, 'NICE. NOW THE LEAGUE.', eb(P(lt, cue('gran', .75), cue('gran', .75) + .3)), 0); } },
    un17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .84 }, andKid: { x: 250, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['say', .85, { e: 'confident', p: 'hips', m: { jump: 0 } }]], andKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['who', .6, { e: 'surprised', p: 'shrug', m: { lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#1f3f8a', '#ffffff']); pill(0, 560, 'CHAMPIONS! 🏆 AFTER 90 YEARS', eb(P(lt, .1, .4)), '#ffd400', '#1f3f8a', 34); bubble(250, 780, 'WHO? 🤨', eb(P(lt, cue('who', .6), cue('who', .6) + .3)), 0); bubble(-200, 760, 'THE CHAMPIONS. 😎', eb(P(lt, cue('say', .85), cue('say', .85) + .3)), 0); } },
    unthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['new', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '90 YEARS OF WAITING ⏳', eb(P(lt, cue('wait', .4), cue('wait', .4) + .3)), '#ffd400', '#1f3f8a', 40); pill(0, 610, 'EVERYONE: "NEW CLUB?" 🤔', eb(P(lt, cue('new', .7), cue('new', .7) + .3)), '#fff', OUT, 38); } },
    ungran: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { grandpa: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }], ['long', .75, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-200, 560, 'GRANDAD: ALWAYS KNEW ✓', eb(P(lt, cue('knew', .4), cue('knew', .4) + .3)), '#ffd400', '#1f3f8a', 32); pill(-200, 650, '(NOT THIS LONG ⏳)', eb(P(lt, cue('long', .75), cue('long', .75) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Benfica ----------
  CH.bfStar = { skin: '#e8b08a', shirt: '#e30613', trim: '#ffffff', number: '8', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1, blinkPh: 1.4 };
  function eagle(x, y, sc, t, shake) { ctx.save(); ctx.translate(x + (shake ? Math.sin(t * 40) * 4 : 0), y); ctx.scale(sc, sc); const f = Math.sin(t * 9) * .5; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#7a5236';
    for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.rotate(f); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(70, -50, 150, -10); ctx.lineTo(120, 10); ctx.lineTo(90, 0); ctx.lineTo(60, 15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 10, 28, 45, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -35, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.moveTo(-6, -32); ctx.lineTo(14, -26); ctx.lineTo(-4, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-6, -40, 4, 0, 7); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    bf4: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('check', .8) ? [['1962 · THE CURSE 🔮', 22, '#ffd400'], ['"100 YEARS: NO', 22, '#fff'], ['EUROPEAN TROPHY"', 22, '#fff']] : [['EUROPEAN FINALS', 22, '#ffd400'], ['✗ ✗ ✗ ✗ ✗ ✗ ✗ ✗', 26, '#ff8a8a']])), age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .56 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }], ['laugh', .65, { e: 'laugh', m: { laugh: 1 } }], ['check', .8, { e: 'shock', p: 'handsOnHead', m: { laugh: 0 } }]] },
      extra: (lt) => bubble(-250, 760, 'THE CURSE… 🔮', eb(P(lt, .2, .5)), 0) },
    bf5: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 5', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .62 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['min', .4, { e: 'tense', p: 'pleading', m: { jump: 0, tremble: .6 } }], ['lose', .75, { e: 'despair', p: 'handsOnHead', m: { tremble: 0 } }]] },
      extra: (lt) => scoreboard(lt < cue('lose', .75) ? (lt < cue('min', .4) ? 'EL FINAL · 1–1' : "90+3' · 1–1") : "90+3' · 1–2 ✗", '') },
    bf6: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .62 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .6, { e: 'despair', p: 'handsOnHead' }], ['curse', .8, { e: 'tense', p: 'idle' }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['lose', .6, { e: 'despair' }]] },
      extra: (lt) => { scoreboard(lt < cue('pens', .35) ? 'EL FINAL AGAIN!' : lt < cue('lose', .6) ? 'PENALTIES…' : 'LOST ON PENS ✗', ''); bubble(-230, 760, '(whisper) THE CURSE… 🔮', eb(P(lt, cue('curse', .8), cue('curse', .8) + .3)), 0); } },
    bf11: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('BEST YOUNG PLAYER', x, y - 80, 38, '#fff', 800); txt('SOLD: €100M+ 💰', x, y + 10, 60, '#7dff9a', 900); }), age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -280, scale: .72 }, owner: { x: 30, scale: 1 }, coach: { x: 320, scale: .95 } },
      acts: { finn: [[0, { e: 'despair', p: 'idle' }]], owner: [[0, { e: 'happy', p: 'holdCashUp', propR: 'cash' }], ['party', .6, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]], coach: [[0, { e: 'happy' }], ['party', .6, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('party', .6), cue('party', .6) + .2), ['#e30613', '#ffffff', '#ffd400']); pill(180, 640, '🎉 LIKE A TITLE', eb(P(lt, cue('party', .6), cue('party', .6) + .3)), '#e30613', '#fff', 34); } },
    bf15: { set: 'flat', flat: bgAirport, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .82 }, bfStar: { x: 200, scale: .92 } },
      looks: { bfStar: [['sold', .4, { shirt: '#034694', trim: '#ffffff', pants: '#034694' }]] },
      move: { bfStar: [[0, 200], ['sold', .45, 200], ['acad', .75, 800]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['sold', .4, { e: 'despair', p: 'handsOnHead' }], ['acad', .75, { e: 'neutral', p: 'crossed' }]], bfStar: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['sold', .45, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 600, '➡ CHELSEA · €100M+', eb(P(lt, cue('sold', .4), cue('sold', .4) + .3)), '#034694', '#fff', 36); pill(0, 690, 'CHELSEA ACADEMY? 🎓', eb(P(lt, cue('acad', .75), cue('acad', .75) + .3)), '#fff', OUT, 36); } },
    bf17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['LIGA PORTUGAL', 24, '#ffd400'], ['SPORTING 💚', 28, '#7dff9a'], [lt > cue('twice', .4) ? 'CHAMPIONS × 2' : 'CHAMPIONS', 24, '#fff']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['stop', .75, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { headline(-230, 980, .38 * (1 - P(lt, cue('stop', .75), cue('stop', .75) + .2)), 'SPORTING CHAMPIONS', 'AGAIN'); pill(-230, 700, '📰 ❌ NO MORE NEWS', eb(P(lt, cue('stop', .75), cue('stop', .75) + .3)), '#fff', OUT, 30); } },
    bfeagle: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .9 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { lookY: -1 } }], ['nervous', .7, { e: 'tense', p: 'pleading', m: { lookY: -1 } }]] },
      extra: (lt, t) => { const a = t * 1.3; eagle(Math.cos(a) * 320, 520 + Math.sin(a) * 80, .9, t, lt > cue('nervous', .7)); pill(0, 360, '🦅 REAL EAGLE', eb(P(lt, cue('eagle', .2), cue('eagle', .2) + .3)), '#fff', OUT, 36); pill(0, 360 + 90, 'IN FINALS: 😰', eb(P(lt, cue('nervous', .7), cue('nervous', .7) + .3)), '#e30613', '#fff', 36); } },
    bfcurse: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { lookY: -1 } }], ['only', .75, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { eagle(Math.sin(t * 1.5) * 200, 420, .8, t, false); pill(0, 600, 'EVERY. SINGLE. GAME. 🦅', eb(P(lt, cue('every', .45), cue('every', .45) + .3)), '#e30613', '#fff', 36); pill(0, 690, '⏳ CURSE ENDS: 2062', eb(P(lt, cue('only', .75), cue('only', .75) + .3)), '#fff', OUT, 36); } }
  });

  // ---------- Sint-Truiden ----------
  CH.jpA = { skin: '#f3d2b0', shirt: '#ffd400', trim: '#0a2a6e', number: '15', pants: '#0a2a6e', shoes: '#111', hair: 'slick', hairColor: '#120a05', bw: .95, blinkPh: .8 };
  CH.jpB = { skin: '#f0c9a6', shirt: '#ffd400', trim: '#0a2a6e', number: '3', pants: '#0a2a6e', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: 1.9 };
  Object.assign(SHOTS, {
    su6: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .66 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['can', .55, { e: 'surprised', p: 'shrug' }], ['least', .85, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { pill(0, 440, '🍎 🍐 FRUIT CITY', eb(P(lt, .1, .4)), '#fff', OUT, 40); pill(0, 530, 'NICKNAME: THE CANARIES 🐤', eb(P(lt, cue('can', .55), cue('can', .55) + .3)), '#ffd400', '#0a2a6e', 36); pill(0, 620, "AT LEAST IT'S YELLOW 💛", eb(P(lt, cue('least', .85), cue('least', .85) + .3)), '#fff', OUT, 34); } },
    su7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .7, { e: 'ecstatic', p: 'holdCashUp', m: { dance: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#0a2a6e']); scoreboard('DIVISION 1 ⬆️', ''); pill(0, 560, "🍐 DAD'S CELEBRATION", eb(P(lt, cue('dad', .7), cue('dad', .7) + .3)), '#c9e86a', OUT, 30); } },
    su9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER 🇯🇵', x, y - 20, 64, '#fff', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -330, scale: 1 }, jpA: { x: -60, scale: .9 }, jpB: { x: 160, scale: .92 }, finn: { x: 380, scale: .7 } },
      move: { jpA: [[0, 900], ['japan', .3, 900], [.55, -60]], jpB: [[0, 1000], ['japan', .3, 1000], [.6, 160]] },
      acts: { dad: [[0, { e: 'neutral' }], ['dad', .6, { e: 'ecstatic', p: 'cheer' }]], jpA: [[0, { e: 'happy', m: { walk: 1, lookX: -1 } }], [.55, { e: 'happy', p: 'waveR', m: { walk: 0, wave: 1 } }]], jpB: [[0, { e: 'happy', m: { walk: 1, lookX: -1 } }], [.6, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }]], finn: [[0, { e: 'surprised' }], ['every', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { bubble(-330, 760, 'GANBATTE! 💪', eb(P(lt, cue('dad', .6), cue('dad', .6) + .3)), 0); const E = cue('every', .85); [['(BREAKFAST) GANBATTE!', -150, 640], ['(PARKING) GANBATTE!', 150, 700]].forEach(([s, x, y], i) => bubble(x, y, s, eb(P(lt, E + i * .3, E + i * .3 + .25)), 0)); } },
    su11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .72 }, jpA: { x: 200, scale: .92 } },
      move: { jpA: [[0, 200], ['leave', .4, 200], ['win', .65, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['leave', .4, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['not', .85, { e: 'despair', p: 'idle' }]], jpA: [[0, { e: 'ecstatic', p: 'fistPumpR' }], ['leave', .4, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(200, 600, '⚽ ⚽ ⚽ ⚽', eb(P(lt, .2, .5)) * (1 - P(lt, cue('leave', .4) - .1, cue('leave', .4))), '#fff', OUT, 40); pill(0, 560, '➡ GERMANY 🇩🇪', eb(P(lt, cue('leave', .4), cue('leave', .4) + .3)), '#fff', OUT, 38); pill(0, 650, '🏆 EUROPA LEAGUE', eb(P(lt, cue('win', .65), cue('win', .65) + .3)), '#ff8a1a', '#fff', 38); pill(0, 740, '(NOT WITH YOU) 🙃', eb(P(lt, cue('not', .85), cue('not', .85) + .3)), '#fff', OUT, 32); } },
    su15: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['EX-STVV PLAYER', 22, '#ffd400'], ['➡ LIVERPOOL 🔴', 28, '#fff']])), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .8 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }], ['dad', .4, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'happy' }], ['twice', .8, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-250, 760, 'I DISCOVERED HIM! 🔍', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)), 0); pill(200, 880, '(SAW HIM TWICE)', eb(P(lt, cue('twice', .8), cue('twice', .8) + .3)), '#fff', OUT, 30); } },
    su17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['STVV 📱', 26, '#ffd400'], ['頑張って！', 30, '#fff']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'focused', p: 'phone', propR: 'phone' }], ['none', .45, { e: 'surprised', p: 'phone', propR: 'phone' }], ['likes', .75, { e: 'happy', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 560, '📱 INSTAGRAM: 🇯🇵', eb(P(lt, .1, .4)), '#fff', OUT, 36); pill(0, 650, 'UNDERSTOOD: 0%', eb(P(lt, cue('none', .45), cue('none', .45) + .3)), '#e8364f', '#fff', 34); pill(0, 740, 'LIKES: 📈 RECORD', eb(P(lt, cue('likes', .75), cue('likes', .75) + .3)), '#2fbf71', '#fff', 34); } },
    suthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'shrug' }], ['tokyo', .7, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, '🇧🇪 SMALL CLUB', eb(P(lt, cue('small', .4), cue('small', .4) + .3)), '#fff', OUT, 40); pill(0, 610, '🇯🇵 BIG IN TOKYO', eb(P(lt, cue('tokyo', .7), cue('tokyo', .7) + .3)), '#ffd400', '#0a2a6e', 42); } },
    suyellow: { set: 'flat', flat: bgCityNight, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['pear', .8, { e: 'smirk', p: 'shrug', m: { jump: 0 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .4 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#0a2a6e', '#ffffff']); pill(0, 420, '🐤 LIKE A CANARY', eb(P(lt, cue('canary', .55), cue('canary', .55) + .3)), '#ffd400', '#0a2a6e', 40); pill(0, 510, '🍐 OR A RIPE PEAR', eb(P(lt, cue('pear', .8), cue('pear', .8) + .3)), '#c9e86a', OUT, 38); } }
  });

  // ---------- Sporting CP ----------
  CH.scpStar = { skin: '#f0c19a', shirt: '#00843d', trim: '#ffffff', number: '9', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#3a2414', bw: 1.1, blinkPh: 1.3 };
  CH.bfKid = { skin: '#e8b08a', shirt: '#e30613', trim: '#ffffff', number: '10', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .95, blinkPh: 2.1 };
  Object.assign(SHOTS, {
    sg5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['ACADEMY 🦁', 26, '#ffd400'], ['RONALDO ⭐', 28, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .58 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['check', .5, { e: 'focused', p: 'phone', propR: 'phone' }], ['one', .7, { e: 'smirk', p: 'phone', propR: 'phone' }]] },
      extra: (lt) => { bubble(-250, 760, 'OUR ACADEMY! 🦁', eb(P(lt, .2, .5)), 0); pill(200, 920, '1 SEASON → MANCHESTER ✈️', eb(P(lt, cue('one', .7), cue('one', .7) + .3)), '#fff', OUT, 26); } },
    sg8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('ACADEMY 🎓', x, y - 100, 44, '#fff', 900); txt("BALLON D'OR 🏆 × 2", x, y - 10, 54, '#ffd400', 900); if (lt > cue('both', .6)) txt('WON: SOMEWHERE ELSE 🙃', x, y + 80, 40, '#ff8a8a', 900); }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .7 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['both', .6, { e: 'despair', p: 'shrug' }]] } },
    sg12: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['LIGA PORTUGAL', 24, '#ffd400'], ['BENFICA 🦅 CHAMPIONS', 22, '#ff8a8a']])), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .74 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .5, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['years', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { bubble(-250, 760, 'NEXT YEAR! 🔁', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); pill(200, 880, '× 19 YEARS', eb(P(lt, cue('years', .8), cue('years', .8) + .3)), '#fff', OUT, 34); } },
    sg13: { set: 'flat', flat: bgCityNight, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .5, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#00843d', '#ffffff']); pill(0, 400, 'CHAMPIONS! 🦁 AFTER 19 YEARS', eb(P(lt, .1, .4)), '#00843d', '#fff', 34); if (lt > cue('dad', .5)) tears(-230, 1400 - 553 + 60, t); } },
    sg16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .82 }, boss: { x: 200, scale: 1 } },
      looks: { boss: [[null, 0, { shirt: '#00843d', trim: '#ffffff', pants: '#111111', capColor: '#00843d' }], ['go', .2, { shirt: '#da291c', trim: '#fbe122', pants: '#111111', capColor: '#da291c' }]] },
      move: { boss: [[0, 200], ['go', .25, 200], ['still', .6, 800]] },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['still', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['utd', .85, { e: 'smirk', p: 'crossed', m: { jump: 0 } }]], boss: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['go', .25, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt, t) => { pill(0, 560, '➡ MAN UNITED (MID-SEASON!)', eb(P(lt, .1, .4)) * (1 - P(lt, cue('still', .6) - .1, cue('still', .6))), '#da291c', '#fff', 30); confetti2d(t, P(lt, cue('still', .6), cue('still', .6) + .2), ['#00843d', '#ffffff']); pill(0, 560, '🏆 CHAMPIONS ANYWAY', eb(P(lt, cue('still', .6), cue('still', .6) + .3)), '#00843d', '#fff', 36); pill(0, 650, 'UNITED: 15TH 🙃', eb(P(lt, cue('utd', .85), cue('utd', .85) + .3)), '#fff', OUT, 36); } },
    sg17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .78 }, scpStar: { x: 200, scale: .95 } },
      looks: { scpStar: [['leave', .6, { shirt: '#ef0107', trim: '#ffffff', pants: '#ffffff' }]] },
      move: { scpStar: [[0, 200], ['leave', .6, 200], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['leave', .6, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]], scpStar: [[0, { e: 'confident', p: 'fistPumpR' }], ['leave', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { scoreboard('GOALS: ' + Math.round(lerp(0, 54, P(lt, .2, cue('leave', .6) - .3))), ''); pill(0, 600, '➡ ARSENAL', eb(P(lt, cue('ars', .8), cue('ars', .8) + .3)), '#ef0107', '#fff', 40); } },
    sgthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['pat', .7, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 520, 'ACADEMY: WORLD-CLASS ✓', eb(P(lt, cue('acad', .4), cue('acad', .4) + .3)), '#00843d', '#fff', 38); pill(0, 610, 'PATIENCE: EVEN BETTER 🧘', eb(P(lt, cue('pat', .7), cue('pat', .7) + .3)), '#fff', OUT, 38); } },
    sglion: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: -170, scale: 1 }, bfKid: { x: 250, scale: .84 } },
      acts: { finn: [[0, { e: 'neutral', p: 'idle' }], ['roar', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], bfKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['esp', .75, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 480, '🦁 ROAAAR!', eb(P(lt, cue('roar', .3), cue('roar', .3) + .3)), '#00843d', '#fff', 52); pill(250, 760, 'BENFICA FAN: 🙉', eb(P(lt, cue('esp', .75), cue('esp', .75) + .3)), '#e30613', '#fff', 30); } }
  });

  // ---------- Westerlo ----------
  Object.assign(SHOTS, {
    we6: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .66 }, realKid: { x: 220, scale: .68 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['beer', .8, { e: 'angry', p: 'crossed' }]], realKid: [[0, { e: 'neutral', m: { lookX: -1 } }], ['beer', .8, { e: 'happy', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(0, 440, '🏡 VILLAGE CLUB', eb(P(lt, .1, .4)), '#fff', OUT, 40); pill(0, 530, '"THE LITTLE TUB" 🛁', eb(P(lt, cue('tub', .5), cue('tub', .5) + .3)), '#ffd400', '#1f4fa0', 38); bubble(220, 780, "ISN'T THAT A BEER? 🍺", eb(P(lt, cue('beer', .8), cue('beer', .8) + .3)), 0); } },
    we8: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['BELGIAN CUP', 24, '#ffd400'], ['2001 🏆', 34, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['xmas', .45, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['fun', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { [['xmas', .45, '🎄 2001!', -330, 700], ['bday', .65, '🎂 2001!', -120, 640], ['fun', .85, '⚰️ 2001!', -300, 860]].forEach(([c, f, s, x, y]) => bubble(x, y, s, eb(P(lt, cue(c, f), cue(c, f) + .3)), 0)); } },
    we9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .68 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .45, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['dad', .45, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 }, m: { lookX: -1 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(0, 760, 'IN 2001, THIS NEVER HAPPENED.', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); } },
    we12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER 💰', x, y - 50, 60, '#fff', 900); if (lt > cue('promise', .4)) txt('"BIG PLANS!" ✨', x, y + 50, 48, '#ffd400', 900); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -90, scale: .72 }, owner: { x: 260, scale: 1 } },
      acts: { owner: [[0, { e: 'confident', p: 'pointL' }], ['promise', .4, { e: 'ecstatic', p: 'cheer' }]], dad: [[0, { e: 'neutral' }], ['dad', .7, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'surprised' }], ['dad', .7, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-320, 700, '🧣 JUST IN CASE', eb(P(lt, cue('dad', .7), cue('dad', .7) + .3)), '#ffd400', '#1f4fa0', 30) },
    we14: { set: 'flat', flat: bgPark, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -300, scale: .78 }, finn: { x: 0, scale: .66 }, grandpa: { x: 300, scale: .74 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .4 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#1f4fa0']); pill(0, 440, 'CHAMPIONS · DIVISION 2 🏆', eb(P(lt, .1, .4)), '#ffd400', '#1f4fa0', 36); pill(0, 530, '🎉 VILLAGE PARTY', eb(P(lt, cue('party', .6), cue('party', .6) + .3)), '#fff', OUT, 36); pill(0, 620, '(BOTH STREETS)', eb(P(lt, cue('both', .85), cue('both', .85) + .3)), '#e8364f', '#fff', 32); } },
    we15: { set: 'flat', flat: bgCar, age: 'AGE 15', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'happy', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['cows', .7, { e: 'smirk', m: { lookX: -1 } }]] },
      front: (lt, t) => { car(20, 1330); pill(0, 420, '🚌 AWAY AT ANDERLECHT', eb(P(lt, .1, .4)), '#fff', OUT, 36); pill(0, 510, 'PASSENGERS: THE WHOLE VILLAGE', eb(P(lt, cue('bus', .4), cue('bus', .4) + .3)), '#ffd400', '#1f4fa0', 30); cow(330, 1250, .55 * eb(P(lt, cue('cows', .7), cue('cows', .7) + .3)), t); pill(300, 980, '🐄 SOMEONE STAYED HOME', eb(P(lt, cue('cows', .7) + .2, cue('cows', .7) + .5)), '#fff', OUT, 28); } },
    wething: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['beer', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '⚽ REAL CLUB ✓', eb(P(lt, cue('real', .4), cue('real', .4) + .3)), '#ffd400', '#1f4fa0', 40); pill(0, 610, '🍺 "IS THAT A BEER?"', eb(P(lt, cue('beer', .7), cue('beer', .7) + .3)), '#fff', OUT, 38); } },
    wetub: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['mostly', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🛁 THE LITTLE TUB', eb(P(lt, .1, .4)), '#ffd400', '#1f4fa0', 40); pill(0, 560, 'EVERY SEAT = A FRIEND 💛', eb(P(lt, cue('every', .5), cue('every', .5) + .3)), '#fff', OUT, 36); pill(0, 650, '(NOT MANY SEATS)', eb(P(lt, cue('mostly', .8), cue('mostly', .8) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- FC Porto ----------
  CH.oldCap = { skin: '#d9a57a', shirt: '#ffffff', stripes: '#0047ab', trim: '#0047ab', number: '3', pants: '#0047ab', shoes: '#111', hair: 'short', hairColor: '#b9bec9', stubble: true, armband: true, bw: 1.1, blinkPh: 1.4 };
  Object.assign(SHOTS, {
    po6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['2004', 30, '#ffd400'], ['CHAMPIONS LEAGUE 🏆', 22, '#7dff9a']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .64 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['left', .65, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['left', .65, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-250, 760, 'WE WON IT! 🏆', eb(P(lt, .2, .5)) * (1 - P(lt, cue('left', .65) - .1, cue('left', .65))), 0); pill(0, 600, 'COACH ➡ CHELSEA 🔵', eb(P(lt, cue('left', .65), cue('left', .65) + .3)), '#034694', '#fff', 38); } },
    po7: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['2011', 30, '#ffd400'], ['EUROPA LEAGUE 🏆', 24, '#7dff9a']])), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['left', .55, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['pattern', .85, { e: 'focused', p: 'crossed', m: { lookX: 1 } }]] },
      extra: (lt) => { pill(0, 600, 'COACH #2 ➡ CHELSEA 🔵', eb(P(lt, cue('left', .55), cue('left', .55) + .3)), '#034694', '#fff', 36); pill(200, 900, '🤔 PATTERN?', eb(P(lt, cue('pattern', .85), cue('pattern', .85) + .3)), '#fff', OUT, 32); } },
    po13: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['TRANSFER NEWS', 24, '#ffd400'], ['WINGER ➡ LIVERPOOL 🔴', 22, '#fff']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['meme', .75, { e: 'despair', p: 'phone', propR: 'phone' }]] },
      extra: (lt) => { pill(0, 640, '📅 IN JANUARY 🙃', eb(P(lt, cue('jan', .45), cue('jan', .45) + .3)), '#fff', OUT, 36); pill(0, 730, '📱 SOURCE: A MEME 😂', eb(P(lt, cue('meme', .75), cue('meme', .75) + .3)), '#ffd400', OUT, 34); } },
    po15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .76 }, oldCap: { x: 180, scale: 1 } },
      move: { oldCap: [[0, 180], ['fast', .7, 180], [1, 420]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['fast', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], oldCap: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['fast', .7, { e: 'focused', m: { walk: 1.6 } }]] },
      extra: (lt) => { pill(180, 560, 'CAPTAIN · AGE 41 👴', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(180, 650, "🚗 OLDER THAN DAD'S CAR", eb(P(lt, cue('car', .45), cue('car', .45) + .3)) * (1 - P(lt, cue('fast', .7) - .1, cue('fast', .7))), '#ffd400', OUT, 30); pill(180, 650, '⚡ FASTEST DEFENDER', eb(P(lt, cue('fast', .7), cue('fast', .7) + .3)), '#0047ab', '#fff', 32); } },
    po16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('PRESIDENT: 42 YEARS 👑', x, y - 60, 46, '#fff', 900); if (lt > cue('lost', .5)) txt('ELECTION: LOST ❌', x, y + 30, 50, '#ff8a8a', 900); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: 1 }, finn: { x: 230, scale: .82 } },
      looks: { grandpa: [[null, 0, { shirt: '#2b2f4a', trim: '#0047ab', pants: '#2b2f4a' }]] },
      acts: { grandpa: [[0, { e: 'confident', p: 'holdCashUp' }], ['lost', .5, { e: 'shock', p: 'handsOnHead' }]], finn: [[0, { e: 'neutral' }], ['to', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => pill(0, 760, 'WINNER: EX-COACH (CHELSEA) 🔵', eb(P(lt, cue('to', .8), cue('to', .8) + .3)), '#034694', '#fff', 30) },
    pothing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['take', .7, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 520, 'GREAT TEAM ✓', eb(P(lt, cue('build', .4), cue('build', .4) + .3)), '#0047ab', '#fff', 42); pill(0, 610, 'CHELSEA: TAKES THE COACH 🔵', eb(P(lt, cue('take', .7), cue('take', .7) + .3)), '#034694', '#fff', 36); } },
    polondon: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: -220, scale: .92 }, boss: { x: 230, scale: 1 } },
      looks: { boss: [[null, 0, { shirt: '#034694', trim: '#ffffff', pants: '#034694', capColor: '#034694' }]] },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed', m: { lookX: 1 } }], ['london', .8, { e: 'smirk', p: 'shrug' }]], boss: [[0, { e: 'happy', p: 'waveR', m: { wave: 1, lookX: -1 } }]] },
      extra: (lt) => { bubble(230, 760, 'PORTO = BEST JOB EVER! 💙', eb(P(lt, .3, .6)), 0); pill(230, 560, '📍 LONDON', eb(P(lt, cue('london', .8), cue('london', .8) + .3)), '#034694', '#fff', 40); } }
  });

  // ---------- Shakhtar Donetsk ----------
  CH.brA = { skin: '#8a5a3c', shirt: '#f47a20', stripes: '#111111', trim: '#111111', number: '7', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: .6 };
  CH.brB = { skin: '#c98d63', shirt: '#f47a20', stripes: '#111111', trim: '#111111', number: '10', pants: '#111111', shoes: '#111', hair: 'spiky', hairColor: '#120a05', bw: 1, blinkPh: 1.6 };
  Object.assign(SHOTS, {
    sk1: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['2009', 30, '#ffd400'], ['UEFA CUP 🏆', 28, '#7dff9a']])), age: 'AGE 1', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .4 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'surprised', m: { walk: .6 } }]] },
      extra: (lt) => pill(230, 1060, '👶 LEARNING TO WALK', eb(P(lt, cue('walk', .55), cue('walk', .55) + .3)), '#fff', OUT, 30) },
    sk6: { set: 'flat', flat: bgCar, age: 'AGE 6', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'worried', m: { lookX: 1 } }]], finn: [[0, { e: 'worried', m: { lookX: -1 } }], ['cant', .8, { e: 'despair' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '🧳 LEAVING HOME', eb(P(lt, .1, .4)), '#fff', OUT, 38); pill(0, 510, '🏟️ STADIUM: STILL STANDING', eb(P(lt, cue('stand', .5), cue('stand', .5) + .3)), '#f47a20', OUT, 32); pill(0, 600, "…YOU CAN'T GO THERE 💔", eb(P(lt, cue('cant', .8), cue('cant', .8) + .3)), '#fff', OUT, 32); } },
    sk10: { set: 'flat', flat: bgPark, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { brA: { x: -280, scale: .86 }, brB: { x: -50, scale: .88 }, finn: { x: 250, scale: .7 } },
      acts: { brA: [[0, { e: 'happy', p: 'cheer' }], ['snow', .45, { e: 'tense', p: 'crossed', m: { tremble: .8 } }]], brB: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['snow', .45, { e: 'tense', p: 'crossed', m: { tremble: .8 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['dont', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { if (lt > cue('snow', .45)) snow(t); pill(0, 440, '🇧🇷 HALF THE TEAM', eb(P(lt, .1, .4)), '#ffd400', OUT, 38); pill(0, 530, '❄️ FIRST SNOW EVER', eb(P(lt, cue('snow', .45), cue('snow', .45) + .3)), '#fff', OUT, 36); pill(-160, 620, '🥶 NOT A FAN', eb(P(lt, cue('dont', .8), cue('dont', .8) + .3)), '#7fd8ff', OUT, 34); } },
    sk14: { set: 'flat', flat: bgAirport, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .8 }, brB: { x: 200, scale: .92 } },
      looks: { brB: [['sold', .35, { shirt: '#034694', stripes: null, trim: '#ffffff', pants: '#034694' }]] },
      move: { brB: [[0, 200], ['sold', .4, 200], ['slow', .7, 420]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['sold', .35, { e: 'shock', p: 'handsOnHead' }], ['slow', .7, { e: 'smirk', p: 'crossed' }]], brB: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['sold', .4, { e: 'happy', m: { walk: .5 } }], ['slow', .7, { e: 'tense', m: { walk: .3 } }]] },
      extra: (lt) => { pill(0, 600, '➡ CHELSEA · €100M', eb(P(lt, cue('sold', .35), cue('sold', .35) + .3)), '#034694', '#fff', 36); pill(0, 690, '🐢 NEVER THAT FAST AGAIN', eb(P(lt, cue('slow', .7), cue('slow', .7) + .3)), '#fff', OUT, 32); } },
    sk15: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['ham', .4, { e: 'surprised', p: 'shrug' }], ['crowd', .75, { e: 'happy', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { scoreboard(lt < cue('ham', .4) ? 'UCL · HOME 🏠' : '🏠 = HAMBURG', ''); pill(0, 600, '40,000 GERMANS ⚽❤️', eb(P(lt, cue('crowd', .75), cue('crowd', .75) + .3)), '#fff', OUT, 36); } },
    sk16: { set: 'flat', flat: bgCityNight, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['without', .5, { e: 'happy', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#f47a20', '#111111', '#ffffff']); pill(0, 400, 'CHAMPIONS OF UKRAINE 🏆', eb(P(lt, .1, .4)), '#f47a20', OUT, 36); pill(0, 490, '🏟️ GAMES AT HOME: 0', eb(P(lt, cue('without', .5), cue('without', .5) + .3)), '#fff', OUT, 34); pill(0, 580, '(FOR 10 YEARS)', eb(P(lt, cue('ten', .8), cue('ten', .8) + .3)), '#e8364f', '#fff', 32); } },
    skthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'shrug' }], ['home', .7, { e: 'pleading', p: 'pleading' }]] },
      extra: (lt) => { pill(0, 500, '📍 LVIV · KYIV · HAMBURG…', eb(P(lt, cue('every', .4), cue('every', .4) + .3)), '#fff', OUT, 36); pill(0, 590, '🏠 HOME: NOT YET', eb(P(lt, cue('home', .7), cue('home', .7) + .3)), '#f47a20', OUT, 40); } },
    skhome: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['home', .5, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => pill(0, 520, '🧡🖤 STILL HOME', eb(P(lt, cue('home', .5), cue('home', .5) + .3)), '#f47a20', OUT, 46) }
  });

  // ---------- AC Milan ----------
  CH.interKid = { skin: '#ffd9b8', shirt: '#0b4ea2', stripes: '#111111', trim: '#111111', number: '10', pants: '#111111', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1, blinkPh: 1.2 };
  CH.lion11 = { skin: '#f0c19a', shirt: '#d81e2c', stripes: '#111111', trim: '#111111', number: '11', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', stubble: true, bw: 1.2, blinkPh: .9 };
  Object.assign(SHOTS, {
    mi6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('tenth', .7) ? [['CHAMPIONS LEAGUE', 22, '#ffd400'], ['🏆 × 7', 34, '#fff']] : [['SERIE A', 24, '#ffd400'], ['MILAN: 10TH 🙃', 28, '#ff8a8a']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .64 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['tenth', .7, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['tenth', .7, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => bubble(-250, 760, 'SEVEN! 🏆×7', eb(P(lt, .2, .5)) * (1 - P(lt, cue('tenth', .7) - .1, cue('tenth', .7))), 0) },
    mi9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER ❓', x, y - 50, 60, '#fff', 900); if (lt > cue('gone', .55)) txt('💸 MONEY: GONE', x, y + 50, 50, '#ff8a8a', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .72 }, owner: { x: 220, scale: 1 } },
      move: { owner: [[0, 220], ['he', .8, 220], [1, 800]] },
      acts: { finn: [[0, { e: 'happy' }], ['gone', .55, { e: 'shock', p: 'handsOnHead' }]], owner: [[0, { e: 'confident', p: 'holdCashUp', propR: 'cash' }], ['gone', .55, { e: 'nervous', p: 'nervous' }], ['he', .8, { e: 'nervous', m: { walk: 1.4 } }]] },
      extra: (lt) => pill(0, 700, '🏃 …AND SO IS HE', eb(P(lt, cue('he', .8), cue('he', .8) + .3)), '#fff', OUT, 34) },
    mi11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .7 }, lion11: { x: 160, scale: 1.05 } },
      acts: { finn: [[0, { e: 'surprised' }], ['nobody', .8, { e: 'nervous', p: 'nervous' }]], lion11: [[0, { e: 'confident', p: 'crossed' }], ['lion', .5, { e: 'confident', p: 'fistPumpR' }]] },
      extra: (lt) => { pill(160, 540, 'AGE: 38 👴', eb(P(lt, .1, .4)), '#fff', OUT, 36); bubble(160, 640, "I'M A LION 🦁", eb(P(lt, cue('lion', .5), cue('lion', .5) + .3)), 0); pill(-240, 860, 'NOBODY ARGUES 😶', eb(P(lt, cue('nobody', .8), cue('nobody', .8) + .3)), '#fff', OUT, 30); } },
    mi14: { set: 'flat', flat: bgCityNight, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .84 }, interKid: { x: 250, scale: .84 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], interKid: [[0, { e: 'despair', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#d81e2c', '#111111', '#ffffff']); pill(0, 400, 'SCUDETTO! 🏆 AFTER 11 YEARS', eb(P(lt, .1, .4)), '#d81e2c', '#fff', 34); pill(250, 760, '🤐 INTER FRIEND', eb(P(lt, cue('inter', .55), cue('inter', .55) + .3)), '#0b4ea2', '#fff', 30); pill(250, 850, '(FOR ONE SUMMER)', eb(P(lt, cue('summer', .8), cue('summer', .8) + .3)), '#fff', OUT, 28); } },
    mi15: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .84 }, interKid: { x: 250, scale: .86 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['lose', .5, { e: 'despair', p: 'handsOnHead' }]], interKid: [[0, { e: 'tense' }], ['lose', .5, { e: 'ecstatic', p: 'cheer' }], ['text', .75, { e: 'smirk', p: 'phone', propR: 'phone', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .5) ? 'UCL SEMI · DERBY' : 'LOST BOTH ✗✗', ''); pill(250, 760, '📱 "0–3 AGG." EVERY MAY', eb(P(lt, cue('text', .75), cue('text', .75) + .3)), '#0b4ea2', '#fff', 26); } },
    mi16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .86 }, interKid: { x: 250, scale: .86 } },
      acts: { finn: [[0, { e: 'despair', p: 'idle' }], ['derby', .75, { e: 'despair', p: 'handsOnHead' }]], interKid: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]] },
      extra: (lt) => { scoreboard('INTER ⭐⭐ 🏆', ''); pill(0, 560, '…BY BEATING YOU', eb(P(lt, cue('by', .45), cue('by', .45) + .3)), '#fff', OUT, 36); pill(0, 650, '…IN THE DERBY 💀', eb(P(lt, cue('derby', .75), cue('derby', .75) + .3)), '#e8364f', '#fff', 36); } },
    mithing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['inter', .7, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 520, '🏆 × 7', eb(P(lt, cue('seven', .4), cue('seven', .4) + .3)), '#d81e2c', '#fff', 48); pill(0, 610, 'STILL: "BUT INTER…" 🙉', eb(P(lt, cue('inter', .7), cue('inter', .7) + .3)), '#0b4ea2', '#fff', 36); } },
    miderby: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['unless', .8, { e: 'tense', p: 'pleading' }]] },
      extra: (lt, t) => { confetti2d(t, .5, ['#d81e2c', '#111111']); pill(0, 500, 'SAN SIRO · DERBY NIGHT 🔥', eb(P(lt, .1, .4)), '#d81e2c', '#fff', 36); pill(0, 590, 'NOTHING LIKE IT ❤️🖤', eb(P(lt, cue('nothing', .45), cue('nothing', .45) + .3)), '#fff', OUT, 36); pill(0, 680, '(UNLESS YOU LOSE)', eb(P(lt, cue('unless', .8), cue('unless', .8) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- Standard Liège ----------
  Object.assign(SHOTS, {
    lg1: { set: 'flat', flat: bgCityNight, age: 'AGE 1', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .4 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dad', .5, { e: 'ecstatic', p: 'pointR', m: { jump: 0, lookX: 1 } }]], finn: [[0, { e: 'despair' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#d81e2c', '#ffffff']); pill(0, 400, 'CHAMPIONS 🏆', eb(P(lt, .1, .4)), '#d81e2c', '#fff', 40); tears(230, 1400 - 553 * .4 + 30, t); bubble(-230, 760, 'TEARS OF JOY! 🥹', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); pill(230, 1050, '🦷 TEETHING', eb(P(lt, cue('teeth', .8), cue('teeth', .8) + .3)), '#fff', OUT, 30); } },
    lg6: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['TRANSFER NEWS', 22, '#ffd400'], ['CAPTAIN ➡ ANDERLECHT 💜', 20, '#fff']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .64 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['pw', .45, { e: 'angry', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-230, 680, '🔒 NEW WI-FI PASSWORD', eb(P(lt, cue('pw', .45), cue('pw', .45) + .3)), '#fff', OUT, 30); pill(-230, 770, '🤬 #@!%&*', eb(P(lt, cue('say', .8), cue('say', .8) + .3)), '#e8364f', '#fff', 34); } },
    lg8: { set: 'flat', flat: bgCityNight, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .7 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .45, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['still', .8, { e: 'neutral', p: 'holdBag', m: { jump: 0 } }]] },
      extra: (lt, t) => { trophy(220, 1400 - 553 * .7 - 230, .9, t, 'CUP'); confetti2d(t, 1, ['#d81e2c', '#ffffff']); bubble(-230, 760, 'NEXT YEAR, THE TITLE! 💪', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); pill(0, 400, '🔁 STILL SAYING IT', eb(P(lt, cue('still', .8), cue('still', .8) + .3)), '#fff', OUT, 34); } },
    lg12: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { andKid: { x: -230, scale: .8 }, finn: { x: 230, scale: .8 } },
      acts: { andKid: [[0, { e: 'nervous', p: 'nervous', m: { tremble: .8 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['sat', .7, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { pill(-230, 700, 'AWAY TEAM: "HELL" 🔥', eb(P(lt, .2, .5)), '#d81e2c', '#fff', 30); pill(230, 700, 'YOU: "SATURDAY" 😎', eb(P(lt, cue('sat', .7), cue('sat', .7) + .3)), '#fff', OUT, 30); } },
    lg15: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNERS 🇺🇸', x, y - 50, 60, '#fff', 900); if (lt > cue('money', .5)) txt('💸 MONEY PROBLEMS', x, y + 50, 50, '#ff8a8a', 900); }), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: -50, scale: .8 }, owner: { x: 280, scale: 1 } },
      acts: { owner: [[0, { e: 'confident', p: 'holdCashUp', propR: 'cash' }], ['money', .5, { e: 'nervous', p: 'nervous' }]], dad: [[0, { e: 'neutral' }], ['dad', .75, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'happy' }], ['money', .5, { e: 'shock' }]] },
      extra: (lt) => bubble(-280, 760, "THEY DON'T GET FOOTBALL.", eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), 0) },
    lg17: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['TALENT SOLD ✈️', 24, '#ffd400'], ['AGAIN.', 28, '#fff']])), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'despair' }], ['buy', .45, { e: 'angry', p: 'holdCashUp', propR: 'shirt10' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['burn', .8, { e: 'shock', m: { lookX: -1 } }]] },
      extra: (lt, t) => { if (lt > cue('burn', .8)) for (let i = 0; i < 5; i++) { const ph = (t * 2 + i / 5) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = i % 2 ? '#ff8a1a' : '#ffd400'; ctx.beginPath(); ctx.ellipse(-230 + Math.sin(i * 3) * 30, 760 - ph * 120, 18 * (1 - ph) + 6, 30 * (1 - ph) + 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } pill(-230, 600, '🔥 (JUST TO BURN IT)', eb(P(lt, cue('burn', .8), cue('burn', .8) + .3)), '#e8364f', '#fff', 30); } },
    lgthing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['none', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🔊 LOUDEST IN BELGIUM', eb(P(lt, cue('loud', .4), cue('loud', .4) + .3)), '#d81e2c', '#fff', 40); pill(0, 610, '🏆 LAST TITLE: AGE 1', eb(P(lt, cue('none', .7), cue('none', .7) + .3)), '#fff', OUT, 38); } },
    lgsat: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['except', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, .5, ['#d81e2c', '#ffffff']); pill(0, 470, 'SCLESSIN · SATURDAY 🔥', eb(P(lt, .1, .4)), '#d81e2c', '#fff', 36); pill(0, 560, 'NOWHERE ELSE ❤️', eb(P(lt, cue('nowhere', .45), cue('nowhere', .45) + .3)), '#fff', OUT, 38); pill(0, 650, '(EXCEPT 1ST PLACE)', eb(P(lt, cue('except', .8), cue('except', .8) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- Bologna ----------
  CH.blA = { skin: '#f0c19a', shirt: '#a6192e', stripes: '#1a2d6b', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#c9a464', bw: 1.1, blinkPh: .7 };
  CH.blB = { skin: '#e8b08a', shirt: '#a6192e', stripes: '#1a2d6b', trim: '#ffffff', number: '33', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1.05, blinkPh: 1.8 };
  function pasta(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 20, 120, 40, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#f3c75a'; ctx.lineWidth = 7; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-50 + i * 12, 0, 30 + (i % 3) * 6, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } ctx.fillStyle = '#c8321e'; ctx.beginPath(); ctx.ellipse(0, -18, 50, 20, 0, 0, 7); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    bl5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🍝 SPAGHETTI BOLOGNESE', x, y - 60, 44, '#fff', 900); if (lt > cue('which', .4)) txt('❌ NOT FROM BOLOGNA', x, y + 30, 44, '#ff8a8a', 900); }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -330, scale: .64 }, finn: { x: 0, scale: .62 }, barcaKid: { x: 330, scale: .64 } },
      acts: { realKid: [[0, { e: 'happy' }], ['nobody', .75, { e: 'surprised', p: 'shrug' }]], barcaKid: [[0, { e: 'happy' }], ['nobody', .75, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['nobody', .75, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pasta(0, 860, .6 * eb(P(lt, .2, .5))); bubble(-330, 860, 'BOLOGNA FC? 🤷', eb(P(lt, cue('nobody', .75), cue('nobody', .75) + .3)), 0); } },
    bl6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 220, scale: .64 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .4, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['last', .75, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(-250, 760, '7× CHAMPIONS! 🏆', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)), 0); pill(220, 880, '(LAST: 1964)', eb(P(lt, cue('last', .75), cue('last', .75) + .3)), '#e8364f', '#fff', 30); } },
    bl7: { set: 'flat', flat: bgCityNight, age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .66 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#a6192e', '#1a2d6b']); pill(0, 400, 'PROMOTED! ⬆️', eb(P(lt, .1, .4)), '#a6192e', '#fff', 40); pill(-230, 680, '🥟 TORTELLINI PARTY', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), '#ffd400', OUT, 30); pill(-230, 770, '(FOR EVERYTHING) 🥟', eb(P(lt, cue('every', .8), cue('every', .8) + .3)), '#fff', OUT, 28); } },
    bl16a: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .84 }, coach: { x: 220, scale: .95 } },
      looks: { coach: [[null, 0, { shirt: '#1a2d6b', trim: '#a6192e', pants: '#1a2d6b', capColor: '#a6192e' }], ['juve', .7, { shirt: '#ffffff', trim: '#111111', pants: '#111111', capColor: '#111111' }]] },
      move: { coach: [[0, 220], ['juve', .75, 220], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['juve', .7, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }]], coach: [[0, { e: 'confident', p: 'fistPumpR' }], ['juve', .75, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('juve', .7), cue('juve', .7) + .2), ['#a6192e', '#1a2d6b', '#ffd400']); pill(0, 500, '⭐ CHAMPIONS LEAGUE! AFTER 60 YEARS', eb(P(lt, .1, .4)), '#1a2d6b', '#fff', 28); pill(220, 600, 'GENIUS 🧠', eb(P(lt, cue('genius', .4), cue('genius', .4) + .3)) * (1 - P(lt, cue('juve', .7) - .1, cue('juve', .7))), '#fff', OUT, 34); pill(0, 600, '➡ JUVENTUS ⚪⚫', eb(P(lt, cue('juve', .7), cue('juve', .7) + .3)), '#111', '#fff', 36); } },
    bl16b: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -300, scale: .84 }, blA: { x: 60, scale: .95 }, blB: { x: 300, scale: .95 } },
      looks: { blA: [['man', .3, { shirt: '#da291c', stripes: null, trim: '#fbe122', pants: '#ffffff' }]], blB: [['lon', .55, { shirt: '#ef0107', stripes: null, trim: '#ffffff', pants: '#ffffff' }]] },
      move: { blA: [[0, 60], ['man', .35, 60], [.75, 800]], blB: [[0, 300], ['lon', .6, 300], [1, 900]] },
      acts: { finn: [[0, { e: 'happy' }], ['man', .3, { e: 'shock', p: 'handsOnHead' }], ['shirts', .8, { e: 'despair', p: 'crossed' }]], blA: [[0, { e: 'happy' }], ['man', .35, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], blB: [[0, { e: 'happy' }], ['lon', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 560, '➡ MANCHESTER 🔴', eb(P(lt, cue('man', .3), cue('man', .3) + .3)), '#da291c', '#fff', 34); pill(0, 650, '➡ LONDON 🔴', eb(P(lt, cue('lon', .55), cue('lon', .55) + .3)), '#ef0107', '#fff', 34); pill(-300, 740, 'SHIRTS: ❌', eb(P(lt, cue('shirts', .8), cue('shirts', .8) + .3)), '#fff', OUT, 30); } },
    bl17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .75, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }]] },
      extra: (lt, t) => { trophy(220, 1400 - 553 * .84 - 240, .95, t, 'COPPA ITALIA'); confetti2d(t, 1, ['#a6192e', '#1a2d6b', '#ffd400']); pill(0, 380, 'vs MILAN ✓', eb(P(lt, cue('mil', .3), cue('mil', .3) + .3)), '#fff', OUT, 34); pill(0, 470, 'FIRST TROPHY IN 50 YEARS', eb(P(lt, cue('first', .5), cue('first', .5) + .3)), '#a6192e', '#fff', 30); if (lt > cue('dad', .75)) tears(-230, 1400 - 553 + 60, t); pill(-230, 700, '🥟😭', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 40); } },
    blthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['club', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🍝 SAUCE: WORLD-FAMOUS', eb(P(lt, cue('sauce', .4), cue('sauce', .4) + .3)), '#ffd400', OUT, 38); pill(0, 610, '⚽ CLUB: ???', eb(P(lt, cue('club', .7), cue('club', .7) + .3)), '#fff', OUT, 38); } },
    blanthem: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['almost', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '⭐ CL ANTHEM · BOLOGNA', eb(P(lt, .1, .4)), '#1a2d6b', '#fff', 36); pill(0, 560, 'BETTER THAN PASTA ✓', eb(P(lt, cue('better', .55), cue('better', .55) + .3)), '#a6192e', '#fff', 36); pill(0, 650, '(ALMOST) 🍝', eb(P(lt, cue('almost', .85), cue('almost', .85) + .3)), '#fff', OUT, 34); } }
  });

  // ---------- Telstar ----------
  CH.ajaxKid = { skin: '#ffd9b8', shirt: '#ffffff', trim: '#d2122e', number: '10', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#c9a464', bw: .95, blinkPh: 1.1 };
  function satellite(x, y, sc, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * .8) * .2); ctx.scale(sc, sc); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillStyle = '#c9ced8'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1e5aa8'; for (const s of [-1, 1]) { ctx.fillRect(s * 44 + (s < 0 ? -80 : 0), -16, 80, 32); ctx.strokeRect(s * 44 + (s < 0 ? -80 : 0), -16, 80, 32); } ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -64); ctx.stroke(); ctx.fillStyle = '#e8364f'; ctx.beginPath(); ctx.arc(0, -66, 7, 0, 7); ctx.fill(); ctx.restore(); }
  function factory(t) { ctx.save(); ctx.fillStyle = '#6a6f82'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; [[-420, 120], [-330, 160]].forEach(([x, h]) => { ctx.fillRect(x, 1000 - h - 200, 50, h + 200); ctx.strokeRect(x, 1000 - h - 200, 50, h + 200); }); ctx.fillRect(-470, 900, 260, 100); ctx.strokeRect(-470, 900, 260, 100); for (let i = 0; i < 4; i++) { const ph = (t * .5 + i / 4) % 1; ctx.globalAlpha = .5 * (1 - ph); ctx.fillStyle = '#d8dbe4'; ctx.beginPath(); ctx.arc(-305 + ph * 260, 620 - ph * 120, 24 + ph * 40, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore(); }
  Object.assign(SHOTS, {
    te6: { set: 'flat', flat: bgCityNight, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .66 } },
      acts: { finn: [[0, { e: 'happy', p: 'pointR', m: { lookY: -1 } }], ['div', .75, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { satellite(Math.cos(t * .6) * 300, 330 + Math.sin(t * .6) * 40, .9, t); pill(0, 520, '🛰️ NAMED AFTER A SATELLITE', eb(P(lt, .2, .5)), '#fff', OUT, 34); pill(0, 610, '🛰️ STILL UP THERE ✓', eb(P(lt, cue('sat', .5), cue('sat', .5) + .3)), '#1e5aa8', '#fff', 34); pill(0, 700, '⚽ CLUB: DIVISION 2 ⬇️', eb(P(lt, cue('div', .75), cue('div', .75) + .3)), '#e8364f', '#fff', 34); } },
    te8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 200, scale: .66 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['wind', .45, { e: 'surprised', p: 'shrug' }], ['season', .8, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { factory(t); pill(0, 440, '🏭 NEXT TO A STEEL FACTORY', eb(P(lt, .1, .4)), '#fff', OUT, 32); if (lt > cue('wind', .45)) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const x = ((t * 600 + i * 230) % 1300) - 650; ctx.beginPath(); ctx.moveTo(x, 760 + i * 60); ctx.lineTo(x + 90, 760 + i * 60); ctx.stroke(); } } pill(0, 530, '💨 BALL: SIDEWAYS', eb(P(lt, cue('wind', .45), cue('wind', .45) + .3)), '#7fd8ff', OUT, 32); pill(0, 620, '📉 SEASON: SIDEWAYS', eb(P(lt, cue('season', .8), cue('season', .8) + .3)), '#fff', OUT, 32); } },
    te10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FRIENDS: AJAX ⭐ CL', x, y - 60, 46, '#fff', 900); if (lt > cue('jong', .5)) txt('YOU: vs JONG AJAX 👶', x, y + 40, 44, '#ffd400', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { ajaxKid: { x: -260, scale: .74 }, finn: { x: 220, scale: .72 } },
      acts: { ajaxKid: [[0, { e: 'confident', p: 'cheer' }], ['kids', .8, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1 } }]], finn: [[0, { e: 'neutral' }], ['jong', .5, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(220, 860, '(THEIR KIDS) 🙃', eb(P(lt, cue('kids', .8), cue('kids', .8) + .3)), '#fff', OUT, 30) },
    te14: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 220, scale: .76 } },
      acts: { grandpa: [[0, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['gran', .5, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('DIVISION 2 🔁', ''); bubble(-250, 780, 'NEXT YEAR! 💪', eb(P(lt, cue('gran', .5), cue('gran', .5) + .3)), 0); pill(-250, 880, '(SINCE 1978)', eb(P(lt, cue('gran', .5) + .4, cue('gran', .5) + .7)), '#e8364f', '#fff', 30); } },
    te17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 220, scale: .84 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['gran', .6, { e: 'smirk', p: 'crossed' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffffff', '#1e5aa8']); pill(0, 400, 'PROMOTED! ⬆️ AFTER 47 YEARS', eb(P(lt, .1, .4)), '#1e5aa8', '#fff', 34); bubble(-230, 760, 'I TOLD YOU. 😌', eb(P(lt, cue('gran', .6), cue('gran', .6) + .3)), 0); pill(-230, 860, '(HE WAS 20 THEN)', eb(P(lt, cue('was', .85), cue('was', .85) + .3)), '#fff', OUT, 28); } },
    tething: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'pointR', m: { lookY: -1 } }], ['up', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🛰️ SATELLITE NAME ✓', eb(P(lt, cue('sat', .4), cue('sat', .4) + .3)), '#fff', OUT, 38); pill(0, 610, '⬆️ 47 YEARS TO GO UP', eb(P(lt, cue('up', .7), cue('up', .7) + .3)), '#1e5aa8', '#fff', 38); } },
    telions: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { finn: { x: 0, scale: 1 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['proud', .75, { e: 'happy', p: 'pointR', m: { lookY: -1 } }]] },
      extra: (lt, t) => { pill(0, 560, '🦁 WHITE LIONS: BACK', eb(P(lt, .1, .4)), '#fff', OUT, 40); if (lt > cue('proud', .75)) { satellite(200, 380, .8 * eb(P(lt, cue('proud', .75), cue('proud', .75) + .4)), t); pill(200, 480, '🛰️ 💖 PROUD', eb(P(lt, cue('proud', .75) + .2, cue('proud', .75) + .5)), '#1e5aa8', '#fff', 32); } } }
  });

  // ---------- Everton ----------
  CH.roo = { skin: '#f0c19a', shirt: '#003399', trim: '#ffffff', number: '10', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#7a5236', bw: 1.25, blinkPh: 1.2 };
  Object.assign(SHOTS, {
    ev5: { set: 'flat', flat: bgAirport, age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .64 }, coach: { x: 200, scale: .95 } },
      looks: { coach: [[null, 0, { shirt: '#003399', trim: '#ffffff', pants: '#003399', capColor: '#003399' }], ['go', .15, { shirt: '#da291c', trim: '#fbe122', pants: '#111111', capColor: '#da291c' }], ['back', .55, { shirt: '#003399', trim: '#ffffff', pants: '#003399', capColor: '#003399' }]] },
      move: { coach: [[0, 200], ['go', .2, 200], ['twelve', .4, 800], ['back', .55, 800], ['best', .75, 200]] },
      acts: { finn: [[0, { e: 'happy' }], ['go', .2, { e: 'shock', p: 'handsOnHead' }], ['back', .55, { e: 'surprised' }], ['best', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], coach: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['go', .2, { e: 'happy', m: { walk: 1 } }], ['back', .55, { e: 'happy', m: { walk: 1, lookX: -1 } }], ['best', .75, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }]] },
      extra: (lt) => { pill(0, 560, '➡ MAN UNITED', eb(P(lt, cue('go', .2), cue('go', .2) + .3)) * (1 - P(lt, cue('twelve', .4) - .1, cue('twelve', .4))), '#da291c', '#fff', 36); pill(0, 560, '+12 YEARS · 🔄🔄🔄 MANAGERS', eb(P(lt, cue('twelve', .4), cue('twelve', .4) + .3)) * (1 - P(lt, cue('best', .75) - .1, cue('best', .75))), '#fff', OUT, 30); pill(0, 560, '✅ STILL THE BEST ONE', eb(P(lt, cue('best', .75), cue('best', .75) + .3)), '#003399', '#fff', 34); } },
    ev9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .7 }, roo: { x: 180, scale: 1 } },
      move: { roo: [[0, 180], ['usa', .7, 180], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['usa', .7, { e: 'despair', p: 'handsOnHead' }]], roo: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['city', .4, { e: 'ecstatic', p: 'fistPumpR' }], ['usa', .7, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(180, 560, '🏠 HE’S HOME!', eb(P(lt, .1, .4)) * (1 - P(lt, cue('city', .4) - .1, cue('city', .4))), '#003399', '#fff', 34); pill(180, 560, '⚽ vs MAN CITY!', eb(P(lt, cue('city', .4), cue('city', .4) + .3)) * (1 - P(lt, cue('usa', .7) - .1, cue('usa', .7))), '#6cabdd', '#fff', 34); pill(0, 560, '➡ AMERICA 🇺🇸', eb(P(lt, cue('usa', .7), cue('usa', .7) + .3)), '#fff', OUT, 38); } },
    ev14: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .6 } }], ['win', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8, tremble: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('win', .6) ? 'EFC 0–2 PALACE' : 'EFC 3–2 PALACE', ''); confetti2d(t, P(lt, cue('win', .6), cue('win', .6) + .2), ['#003399', '#ffffff']); pill(0, 600, '🏃🏃🏃 PITCH INVASION', eb(P(lt, cue('fans', .8), cue('fans', .8) + .3)), '#003399', '#fff', 34); } },
    ev15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading', m: { tremble: .7 } }], ['safe', .55, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .9 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['safe', .55, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { scoreboard(lt < cue('safe', .55) ? 'FINAL DAY · 1–0' : 'SAFE ✓', ''); pill(0, 560, "DAD'S HEART: 💓📈", eb(P(lt, cue('heart', .8), cue('heart', .8) + .3)), '#e8364f', '#fff', 30); } },
    ev16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('POINTS', x, y - 110, 36, '#fff', 800); txt(String(-Math.round(lerp(0, 10, P(lt, .2, cue('spend', .45))))), x, y, 130, '#ff8a8a', 900); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .78 } },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['bad', .75, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 760, '💸 SPENT TOO MUCH', eb(P(lt, cue('spend', .45), cue('spend', .45) + .3)), '#fff', OUT, 34); pill(0, 850, '…ON NOT-SO-GOOD PLAYERS 🙃', eb(P(lt, cue('bad', .75), cue('bad', .75) + .3)), '#e8364f', '#fff', 28); } },
    ev17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'neutral', p: 'idle' }], ['dad', .5, { e: 'despair', p: 'idle', m: { tremble: .4 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['mostly', .85, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt, t) => { pill(0, 400, '🏟️ GOODISON → NEW STADIUM 🌊', eb(P(lt, .1, .4)), '#003399', '#fff', 30); if (lt > cue('dad', .5)) tears(-230, 1400 - 553 + 60, t); pill(-230, 700, '(MOSTLY OTHER REASONS)', eb(P(lt, cue('mostly', .85), cue('mostly', .85) + .3)), '#fff', OUT, 26); } },
    evthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['party', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, '🏆 NEIGHBOURS: TROPHIES', eb(P(lt, cue('nb', .4), cue('nb', .4) + .3)), '#c8102e', '#fff', 36); pill(0, 610, '🎉 YOU: SURVIVAL PARTIES', eb(P(lt, cue('party', .7), cue('party', .7) + .3)), '#003399', '#fff', 36); } },
    evsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['alleg', .85, { e: 'smirk', p: 'shrug', m: { sing: 0 } }]] },
      extra: (lt) => { pill(0, 470, '🎶 LOUDEST FANS', eb(P(lt, .1, .4)), '#fff', OUT, 38); pill(0, 560, 'NIL SATIS NISI OPTIMUM', eb(P(lt, cue('motto', .5), cue('motto', .5) + .3)), '#003399', '#fff', 32); pill(0, 650, '(ALLEGEDLY) 🙃', eb(P(lt, cue('alleg', .85), cue('alleg', .85) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- FCSB ----------
  Object.assign(SHOTS, {
    fs5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1986 · EUROPEAN CUP FINAL', 18, '#ffd400'], ['PENALTIES', 24, '#fff'], ['🧤'.repeat(Math.max(0, Math.min(4, Math.floor(P(lt, cue('four', .45), cue('four', .45) + 1.2) * 4.99)))), 30, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .62 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR', m: { lookX: 1 } }], ['four', .45, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['like', .8, { e: 'focused', po: { lA: 160, rA: 160, lean: -20 }, m: { jump: 0 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['like', .8, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => pill(0, 640, 'DAD = THE KEEPER (APPARENTLY) 🧤', eb(P(lt, cue('like', .8), cue('like', .8) + .3)), '#fff', OUT, 28) },
    fs9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { const N = cue('now', .55); if (lt < N) txt('STEAUA ⭐', x, y - 10, 80, '#fff', 900); else { txt('STEAUA', x, y - 60, 50, '#c9ced8', 900); ctx.strokeStyle = '#e8364f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 140, y - 60); ctx.lineTo(x + 140, y - 60); ctx.stroke(); txt('FCSB', x, y + 40, 80, '#ffd400', 900); } }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .72 } },
      acts: { dad: [[0, { e: 'neutral' }], ['court', .35, { e: 'shock', p: 'handsOnHead' }], ['dad', .8, { e: 'angry', p: 'cheer' }]], finn: [[0, { e: 'happy' }], ['now', .55, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 220, '⚖️ IN COURT', eb(P(lt, cue('court', .35), cue('court', .35) + .3)), '#fff', OUT, 34); bubble(-230, 760, '"STEAUA!!!" 📣', eb(P(lt, cue('dad', .8), cue('dad', .8) + .3)), 0); } },
    fs11: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('2 CLUBS · 1 HISTORY', x, y - 110, 40, '#fff', 900); if (lt > cue('name', .35)) txt('CLUB A: THE NAME 📛', x, y - 20, 42, '#c9ced8', 900); if (lt > cue('fans', .55)) txt('CLUB B: THE FANS 👥', x, y + 60, 42, '#ffd400', 900); }), age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .74 } },
      acts: { finn: [[0, { e: 'surprised', p: 'shrug' }], ['guess', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => pill(0, 760, 'CLUB B = YOU 😉', eb(P(lt, cue('guess', .85), cue('guess', .85) + .3)), '#d71920', '#fff', 36) },
    fs13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { coach: { x: -240, scale: .95 }, owner: { x: 230, scale: 1 } },
      acts: { coach: [[0, { e: 'confident', p: 'pointR' }], ['not', .35, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }], ['phone', .75, { e: 'despair', p: 'phone', propR: 'phone' }]], owner: [[0, { e: 'confident', p: 'crossed' }], ['phone', .7, { e: 'angry', p: 'phone', propR: 'phone' }]] },
      extra: (lt) => { pill(0, 560, 'OWNER > COACH 👔', eb(P(lt, cue('not', .35), cue('not', .35) + .3)), '#fff', OUT, 36); bubble(230, 760, '📞 "PLAY HIM!"', eb(P(lt, cue('phone', .75), cue('phone', .75) + .3)), 0); } },
    fs16: { set: 'flat', flat: bgCityNight, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { owner: { x: -260, scale: 1 }, coach: { x: 30, scale: .95 }, finn: { x: 300, scale: .82 } },
      acts: { owner: [[0, { e: 'ecstatic', p: 'cheer' }], ['own', .5, { e: 'confident', p: 'pointL' }]], coach: [[0, { e: 'happy', p: 'cheer' }], ['nod', .8, { e: 'neutral', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#d71920', '#1f3f8a', '#ffd400']); pill(0, 400, 'CHAMPIONS! 🏆', eb(P(lt, .1, .4)), '#d71920', '#fff', 40); bubble(-260, 760, 'MY TACTICS! 🧠', eb(P(lt, cue('own', .5), cue('own', .5) + .3)), 0); pill(30, 700, 'COACH: *nods* 🙂', eb(P(lt, cue('nod', .8), cue('nod', .8) + .3)), '#fff', OUT, 28); } },
    fs17: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lyon', .8, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lyon', .8) ? 'EL · LAST 16 ✓' : 'vs LYON 🦁', ''); pill(0, 600, '🌙 BUCHAREST IS DREAMING', eb(P(lt, cue('dream', .5), cue('dream', .5) + .3)) * (1 - P(lt, cue('lyon', .8) - .1, cue('lyon', .8))), '#1f3f8a', '#fff', 32); pill(0, 600, '…DREAM OVER 💤', eb(P(lt, cue('lyon', .8) + .2, cue('lyon', .8) + .5)), '#fff', OUT, 34); } },
    fsthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['name', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🏆 EUROPEAN CUP ✓', eb(P(lt, cue('cup', .4), cue('cup', .4) + .3)), '#d71920', '#fff', 40); pill(0, 610, '📛 OWN NAME: ❌', eb(P(lt, cue('name', .7), cue('name', .7) + .3)), '#fff', OUT, 40); } },
    fspens: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'confident', p: 'cheer', propR: 'scarf' }], ['tried', .8, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '🧤🧤🧤🧤 SEVILLE 1986', eb(P(lt, .1, .4)), '#ffd400', OUT, 38); pill(0, 560, '⚖️ NO COURT CAN TAKE IT', eb(P(lt, cue('court', .45), cue('court', .45) + .3)), '#1f3f8a', '#fff', 34); pill(0, 650, '(THEY TRIED)', eb(P(lt, cue('tried', .8), cue('tried', .8) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- PSG ----------
  CH.pgA = { skin: '#ffd9b8', shirt: '#004170', trim: '#da291c', number: '30', pants: '#004170', shoes: '#111', hair: 'short', hairColor: '#5a3a20', stubble: true, bw: .92, blinkPh: .5 };
  CH.pgB = { skin: '#c98d63', shirt: '#004170', trim: '#da291c', number: '10', pants: '#004170', shoes: '#111', hair: 'spiky', hairColor: '#f0d27a', bw: .95, blinkPh: 1.5 };
  CH.pgC = { skin: '#6b4430', shirt: '#004170', trim: '#da291c', number: '7', pants: '#004170', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: 2.1 };
  Object.assign(SHOTS, {
    pg3: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNERS 💰', x, y - 20, 70, '#fff', 900); }), age: 'AGE 3', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .5 } },
      acts: { finn: [[0, { e: 'surprised' }], ['money', .4, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['easy', .8, { e: 'confident', p: 'hips', m: { jump: 0 } }]] },
      extra: (lt, t) => { if (lt > cue('money', .4)) for (let i = 0; i < 14; i++) { const ph = (t * .6 + i / 14) % 1; { const bx = -480 + ((i * 77) % 960), by = 300 + ph * 1000; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 3 + i) * .6); ctx.fillStyle = '#7fd07a'; ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.fillRect(-36, -18, 72, 36); ctx.strokeRect(-36, -18, 72, 36); txt('€', 0, 2, 26, '#1f6b2a', 900); ctx.restore(); } } pill(0, 820, '"CHAMPIONS LEAGUE? EASY." 😎', eb(P(lt, cue('easy', .8), cue('easy', .8) + .3)), '#fff', OUT, 28); } },
    pg8: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['LIGUE 1', 24, '#ffd400'], ['CHAMPIONS 🏆', 28, '#fff'], ['(AGAIN)', 22, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 200, scale: .68 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['dad', .7, { e: 'neutral', p: 'idle', m: { lookX: -1 } }]] },
      extra: (lt) => bubble(-120, 760, 'NOW THE CHAMPIONS LEAGUE.', eb(P(lt, cue('dad', .7), cue('dad', .7) + .3)), 0) },
    pg9a: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['second', .5, { e: 'shock', p: 'handsOnHead' }], ['dad', .8, { e: 'despair', p: 'crossed' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['second', .5, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('second', .5) ? 'PSG 4–0 BARÇA' : 'BARÇA 6–1 PSG', ''); pill(0, 560, 'DAD: 🤐 FOR A WEEK', eb(P(lt, cue('dad', .8), cue('dad', .8) + .3)), '#fff', OUT, 30); } },
    pg9b: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .7 }, pgB: { x: 160, scale: .95 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['roll', .6, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]], pgB: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['roll', .6, { e: 'shock', p: 'faint', po: { lean: 72 } }]] },
      extra: (lt) => { pill(0, 560, '💸 €222,000,000', eb(P(lt, .1, .4)), '#004170', '#fff', 40); pill(160, 760, '🌀 ROLLING…', eb(P(lt, cue('roll', .6), cue('roll', .6) + .3)), '#fff', OUT, 34); pill(160, 850, '(ON THE GRASS)', eb(P(lt, cue('grass', .85), cue('grass', .85) + .3)), '#2fbf71', '#fff', 30); } },
    pg11: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['dad', .75, { e: 'angry', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { scoreboard('PSG 1–3 UNITED', ''); pill(0, 560, '👶 UNITED: TEENAGERS', eb(P(lt, .1, .4)), '#da291c', '#fff', 34); pill(0, 650, '🏠 AT HOME', eb(P(lt, cue('home', .5), cue('home', .5) + .3)), '#fff', OUT, 34); pill(-230, 760, '📱 UNFOLLOWED: FOOTBALL', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 26); } },
    pg12: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .8 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lose', .55, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .55) ? 'UCL FINAL!' : 'LOST 0–1', ''); pill(0, 600, '⚽ SCORER: YOUR OWN ACADEMY 🎓', eb(P(lt, cue('acad', .8), cue('acad', .8) + .3)), '#e8364f', '#fff', 28); } },
    pg13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { pgA: { x: -330, scale: .82 }, pgB: { x: -100, scale: .88 }, pgC: { x: 130, scale: .92 }, finn: { x: 370, scale: .72 } },
      acts: { pgA: [[0, { e: 'ecstatic', p: 'cheer' }], ['out', .75, { e: 'despair', p: 'idle' }]], pgB: [[0, { e: 'ecstatic', p: 'cheer' }], ['out', .75, { e: 'despair', p: 'idle' }]], pgC: [[0, { e: 'ecstatic', p: 'cheer' }], ['out', .75, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['out', .75, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 560, '🔥 BEST ATTACK EVER', eb(P(lt, cue('best', .4), cue('best', .4) + .3)) * (1 - P(lt, cue('out', .75) - .1, cue('out', .75))), '#004170', '#fff', 36); pill(0, 560, 'OUT: LAST 16 🙃', eb(P(lt, cue('out', .75), cue('out', .75) + .3)), '#fff', OUT, 38); } },
    pg16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { pgA: { x: -60, scale: .82 }, pgB: { x: 160, scale: .88 }, pgC: { x: 370, scale: .92 }, finn: { x: -320, scale: .82 } },
      move: { pgA: [[0, -60], [.35, 900]], pgB: [[0, 160], [.4, 1000]], pgC: [[0, 370], [.45, 1100]] },
      acts: { pgA: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], pgB: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], pgC: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], finn: [[0, { e: 'despair', p: 'idle' }], ['next', .65, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8 } }]] },
      extra: (lt, t) => { pill(0, 560, '"IT\'S OVER FOR PSG" 💀', eb(P(lt, cue('over', .4), cue('over', .4) + .3)) * (1 - P(lt, cue('next', .65) - .1, cue('next', .65))), '#fff', OUT, 34); confetti2d(t, P(lt, cue('next', .65), cue('next', .65) + .2), ['#004170', '#da291c', '#ffd400']); pill(0, 560, '🏆 CHAMPIONS LEAGUE!', eb(P(lt, cue('next', .65), cue('next', .65) + .3)), '#ffd400', OUT, 40); pill(0, 650, 'FINAL: 5–0', eb(P(lt, cue('five', .85), cue('five', .85) + .3)), '#004170', '#fff', 36); } },
    pgthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'surprised', p: 'shrug' }], ['kids', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, '💸 SUPERSTARS: BILLIONS', eb(P(lt, cue('spent', .4), cue('spent', .4) + .3)), '#fff', OUT, 38); pill(0, 610, '🏆 WON IT WITH: KIDS', eb(P(lt, cue('kids', .7), cue('kids', .7) + .3)), '#004170', '#fff', 38); } },
    pgparis: { set: 'flat', flat: bgCityNight, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .86 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['dad', .75, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#004170', '#da291c', '#ffffff']); pill(0, 400, 'ICI C\'EST PARIS 🔴🔵', eb(P(lt, cue('ici', .45), cue('ici', .45) + .3)), '#004170', '#fff', 40); pill(-230, 700, '"NOW THE CL" ✅ DONE', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Norwich City ----------
  CH.chef = { skin: '#f0c19a', shirt: '#ffffff', trim: '#fff200', pants: '#2b2f4a', shoes: '#111', hair: 'short', hairColor: '#e0c07a', bw: 1, blinkPh: 1.7 };
  CH.ipsKid = { skin: '#ffd9b8', shirt: '#0033a0', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#4a2a14', bw: 1, blinkPh: 1.1 };
  Object.assign(SHOTS, {
    nw5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1993 · UEFA CUP', 22, '#ffd400'], ['BAYERN 1–2 NORWICH', 22, '#7dff9a'], ['🐤', 30, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .62 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'pointR', m: { lookX: 1 } }], ['scarf', .75, { e: 'confident', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-150, 760, 'IN MUNICH! 🇩🇪', eb(P(lt, .2, .5)) * (1 - P(lt, cue('scarf', .75) - .1, cue('scarf', .75))), 0); pill(-230, 700, '🧣 STILL WEARING IT', eb(P(lt, cue('scarf', .75), cue('scarf', .75) + .3)), '#fff200', '#00a650', 30); } },
    nw7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { chef: { x: 0, scale: .95 } },
      acts: { chef: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['mic', .4, { e: 'ecstatic', p: 'holdCashUp', propR: 'mic' }]] },
      extra: (lt) => { pill(0, 560, '👩‍🍳 OWNER: TV CHEF', eb(P(lt, .1, .4)), '#fff', OUT, 36); bubble(0, 700, '"LET\'S BE HAVING YOU!" 🎤', eb(P(lt, cue('mic', .4), cue('mic', .4) + .3)), 0); pill(0, 460, '📱 STILL A MEME', eb(P(lt, cue('meme', .75), cue('meme', .75) + .3)), '#00a650', '#fff', 34); } },
    nw11: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['dream', .5, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .8 } }], ['last', .8, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('last', .8) ? 'NCFC 3–2 MAN CITY' : 'FINAL: 20TH ⬇️', ''); confetti2d(t, P(lt, cue('dream', .5), cue('dream', .5) + .2) * (1 - P(lt, cue('last', .8), cue('last', .8) + .2)), ['#fff200', '#00a650']); pill(0, 600, '🏆 WIN EVERYTHING?!', eb(P(lt, cue('dream', .5), cue('dream', .5) + .3)) * (1 - P(lt, cue('last', .8) - .1, cue('last', .8))), '#fff200', '#00a650', 34); } },
    nw13: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('YOUR LEAGUE', x, y - 120, 34, '#fff', 800); [['p1', .1, '⬆️', '#7dff9a'], ['r1', .2, '⬇️', '#ff8a8a'], ['p2', .3, '⬆️', '#7dff9a'], ['r2', .4, '⬇️', '#ff8a8a']].forEach(([c, f, s, col], i) => { if (lt > cue(c, f)) txt(s, x - 240 + i * 160, y, 90, col, 900); }); }), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .76 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }], ['wait', .85, { e: 'neutral', p: 'idle', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'surprised', m: { lookY: -1 } }], ['dad', .65, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(-230, 700, '👕 NO MORE PL SHIRTS', eb(P(lt, cue('dad', .65), cue('dad', .65) + .3)), '#fff', OUT, 28); pill(-230, 790, '⏳ JUST WAITS', eb(P(lt, cue('wait', .85), cue('wait', .85) + .3)), '#fff200', '#00a650', 30); } },
    nw16: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { ipsKid: { x: -230, scale: .86 }, finn: { x: 230, scale: .84 } },
      acts: { ipsKid: [[0, { e: 'neutral' }], ['ips', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .7 } }]], finn: [[0, { e: 'neutral' }], ['ips', .3, { e: 'despair', p: 'crossed' }], ['lose', .55, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .55) ? 'PLAY-OFFS…' : 'PLAY-OFFS: 0–4 ✗', ''); pill(0, 560, 'IPSWICH: PROMOTED ⬆️', eb(P(lt, cue('ips', .3), cue('ips', .3) + .3)), '#0033a0', '#fff', 30); pill(0, 650, '📱 DAD: DELETED EVERYTHING', eb(P(lt, cue('dad', .85), cue('dad', .85) + .3)), '#fff', OUT, 26); } },
    nw17: { set: 'flat', flat: bgPark, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -230, scale: .8 }, finn: { x: 230, scale: .82 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['updown', .8, { e: 'laugh', p: 'bellyLaugh', m: { laugh: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['yellow', .5, { e: 'confident', p: 'hips' }], ['updown', .8, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { bubble(-230, 760, 'WHY "CANARIES"? 🐤', eb(P(lt, cue('ask', .2), cue('ask', .2) + .3)) * (1 - P(lt, cue('updown', .8) - .1, cue('updown', .8))), 0); pill(230, 780, "💛 BECAUSE WE'RE YELLOW", eb(P(lt, cue('yellow', .5), cue('yellow', .5) + .3)), '#fff200', '#00a650', 28); bubble(-230, 760, '…UP AND DOWN? ⬆️⬇️😂', eb(P(lt, cue('updown', .8), cue('updown', .8) + .3)), 0); } },
    nwthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['season', .75, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '✅ BEAT BAYERN · BEAT CITY', eb(P(lt, cue('beat', .4), cue('beat', .4) + .3)), '#00a650', '#fff', 36); pill(0, 610, '❌ …FOR A WHOLE SEASON', eb(P(lt, cue('season', .75), cue('season', .75) + .3)), '#fff', OUT, 36); } },
    nwsong: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['even', .8, { e: 'smirk', p: 'shrug', m: { sing: 0 } }]] },
      extra: (lt) => { pill(0, 470, '🎶 OLDEST FOOTBALL SONG', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 560, '"ON THE BALL, CITY!"', eb(P(lt, cue('song', .55), cue('song', .55) + .3)), '#fff200', '#00a650', 36); pill(0, 650, "(EVEN WHEN YOU'RE NOT)", eb(P(lt, cue('even', .8), cue('even', .8) + .3)), '#e8364f', '#fff', 30); } }
  });

  // ---------- Borussia Dortmund ----------
  CH.doA = { skin: '#ffd9b8', shirt: '#fde100', trim: '#111111', number: '10', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: .92, blinkPh: .9 };
  CH.doB = { skin: '#f0c19a', shirt: '#fde100', trim: '#111111', number: '9', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1.05, blinkPh: 1.6 };
  const BAYERN = { shirt: '#dc052d', trim: '#ffffff', pants: '#dc052d' };
  Object.assign(SHOTS, {
    do3: { set: 'flat', flat: bgCityNight, age: 'AGE 3', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .48 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['normal', .6, { e: 'confident', p: 'hips' }], ['isnt', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#fde100', '#111111']); pill(0, 400, 'CHAMPIONS 🏆🏆 (2×)', eb(P(lt, .1, .4)), '#fde100', OUT, 40); pill(220, 960, '"THIS IS NORMAL" 😎', eb(P(lt, cue('normal', .6), cue('normal', .6) + .3)) * (1 - P(lt, cue('isnt', .85) - .1, cue('isnt', .85))), '#fff', OUT, 28); pill(220, 960, "IT ISN'T. 🙃", eb(P(lt, cue('isnt', .85), cue('isnt', .85) + .3)), '#e8364f', '#fff', 30); } },
    do5: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 5', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .64 }, doA: { x: 180, scale: .9 } },
      looks: { doA: [['then', .75, BAYERN]] },
      move: { doA: [[0, 180], ['then', .8, 180], [1, 800]] },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['lose', .5, { e: 'despair', p: 'handsOnHead' }]], doA: [[0, { e: 'tense' }], ['lose', .5, { e: 'despair' }], ['then', .8, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .5) ? 'FINAL vs FCB' : 'LOST 1–2 ✗', ''); pill(0, 600, '➡ BAYERN 🔴', eb(P(lt, cue('then', .75), cue('then', .75) + .3)), '#dc052d', '#fff', 38); } },
    do6: { set: 'flat', flat: bgAirport, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -100, scale: .64 }, doB: { x: 200, scale: .95 } },
      looks: { doB: [[null, 0, BAYERN]] },
      move: { doB: [[0, 200], [.6, 800]] },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['dad', .7, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'despair' }]], doB: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(100, 600, '➡ BAYERN · €0 (FREE)', eb(P(lt, cue('free', .35), cue('free', .35) + .3)), '#dc052d', '#fff', 34); bubble(-200, 760, 'MUNICH = "THE SHOP" 🛒', eb(P(lt, cue('dad', .7), cue('dad', .7) + .3)), 0); } },
    do9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('TEEN SUPERSTAR ⭐', x, y - 90, 46, '#fff', 900); const n = (lt > cue('sell', .4) ? 1 : 0) + (lt > cue('sold2', .85) ? 1 : 0); if (n) txt('SOLD: €100M+ × ' + n, x, y + 10, 50, '#7dff9a', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .72 }, doA: { x: 200, scale: .82 } },
      looks: { doA: [['again', .6, { number: '11', hair: 'spiky', hairColor: '#c9a464', skin: '#c98d63' }]] },
      move: { doA: [[0, 200], ['sell', .4, 200], ['again', .55, 800], ['again', .6, 200], ['sold2', .85, 200], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['sell', .4, { e: 'despair', p: 'handsOnHead' }], ['again', .6, { e: 'happy', p: 'cheer' }], ['sold2', .85, { e: 'despair', p: 'idle' }]], doA: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['sell', .4, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }], ['again', .6, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }], ['sold2', .85, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => pill(-260, 860, '🔁 AGAIN.', eb(P(lt, cue('sold2', .85), cue('sold2', .85) + .3)), '#fff', OUT, 32) },
    do15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['draw', .6, { e: 'shock', p: 'handsOnHead' }], ['bay', .8, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['draw', .6, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('draw', .6) ? 'WIN = CHAMPIONS' : 'DRAW 2–2 😱', ''); pill(0, 600, 'BAYERN: CHAMPIONS 🙄', eb(P(lt, cue('bay', .8), cue('bay', .8) + .3)), '#dc052d', '#fff', 34); } },
    do16: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .65, { e: 'despair', p: 'handsOnHead' }], ['a2', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .65) ? 'FINAL · WEMBLEY' : 'LOST 0–2 ✗', ''); pill(0, 600, '🔁 AGAIN!', eb(P(lt, cue('a1', .4), cue('a1', .4) + .3)) * (1 - P(lt, cue('a2', .85) - .1, cue('a2', .85))), '#fde100', OUT, 38); pill(0, 600, '🔁 AGAIN.', eb(P(lt, cue('a2', .85), cue('a2', .85) + .3)), '#fff', OUT, 38); } },
    dothing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['fcb', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🏗️ BEST TEAM IN GERMANY', eb(P(lt, cue('build', .4), cue('build', .4) + .3)), '#fde100', OUT, 38); pill(0, 610, '…FOR BAYERN 🛒', eb(P(lt, cue('fcb', .7), cue('fcb', .7) + .3)), '#dc052d', '#fff', 40); } },
    dowall: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['pain', .85, { e: 'tense', p: 'pleading', m: { sing: 0 } }]] },
      extra: (lt) => { pill(0, 470, '💛🖤 THE YELLOW WALL', eb(P(lt, .1, .4)), '#fde100', OUT, 38); pill(0, 560, 'ECHTE LIEBE ❤️', eb(P(lt, cue('echte', .55), cue('echte', .55) + .3)), '#111', '#fde100', 38); pill(0, 650, '(VERY PAINFUL)', eb(P(lt, cue('pain', .85), cue('pain', .85) + .3)), '#e8364f', '#fff', 32); } }
  });

  // ---------- Levski Sofia ----------
  CH.cskaKid = { skin: '#ffd9b8', shirt: '#d0021b', trim: '#ffffff', number: '8', pants: '#d0021b', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1, blinkPh: 1.3 };
  CH.ludoKid = { skin: '#e8b08a', shirt: '#00843d', trim: '#ffffff', number: '13', pants: '#00843d', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: .7 };
  Object.assign(SHOTS, {
    lv1: { set: 'flat', flat: bgCityNight, age: 'AGE 1', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .4 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'happy' }], ['last', .75, { e: 'surprised' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#1a4fa0', '#ffffff']); pill(0, 400, 'CHAMPIONS 🏆 (2009)', eb(P(lt, .1, .4)), '#1a4fa0', '#fff', 38); pill(230, 1050, '🧦 EATING SOCKS', eb(P(lt, cue('socks', .4), cue('socks', .4) + .3)), '#fff', OUT, 28); pill(0, 490, '⏳ LAST ONE FOR A LONG TIME', eb(P(lt, cue('last', .75), cue('last', .75) + .3)), '#fff', OUT, 30); } },
    lv4: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('CHAMPIONS:', x, y - 110, 36, '#fff', 800); const n = Math.min(13, Math.floor(P(lt, cue('last', .65), cue('last', .65) + 1.4) * 13.99)); txt('RAZGRAD 🌿 ×' + Math.max(1, n), x, y - 20, 60, '#7dff9a', 900); }), age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -300, scale: 1 }, finn: { x: -70, scale: .56 }, ludoKid: { x: 260, scale: .9 } },
      acts: { dad: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['last', .65, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'neutral' }]], ludoKid: [[0, { e: 'ecstatic', p: 'cheer' }]] },
      extra: (lt) => bubble(-300, 760, "DON'T WORRY. IT WON'T LAST.", eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)) * (1 - P(lt, cue('last', .65) - .1, cue('last', .65))), 0) },
    lv10: { set: 'flat', flat: bgPark, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { cskaKid: { x: -230, scale: .8 }, finn: { x: 230, scale: .76 } },
      acts: { cskaKid: [[0, { e: 'smirk', p: 'pointR', m: { lookX: 1 } }], ['change', .85, { e: 'nervous', p: 'nervous' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['never', .6, { e: 'confident', p: 'pointL', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-230, 760, 'WE HAVE MORE TITLES 😏', eb(P(lt, .2, .5)) * (1 - P(lt, cue('never', .6) - .1, cue('never', .6))), 0); bubble(230, 760, 'NEVER RELEGATED. 😎', eb(P(lt, cue('never', .6), cue('never', .6) + .3)) * (1 - P(lt, cue('change', .85) - .1, cue('change', .85))), 0); bubble(-230, 760, '…SO, THE WEATHER? 🌤️', eb(P(lt, cue('change', .85), cue('change', .85) + .3)), 0); } },
    lv12: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['LEVSKI 💸', 26, '#ffd400'], ['NO MONEY ❌', 26, '#ff8a8a'], [lt > cue('fans', .5) ? 'FANS SAVE THE CLUB 💙' : '', 20, '#7dff9a']])), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -60, scale: .72 }, gran: { x: 250, scale: .95 } },
      acts: { dad: [[0, { e: 'worried' }], ['dad', .75, { e: 'confident', p: 'holdCashUp', propR: 'cash' }]], finn: [[0, { e: 'worried' }], ['fans', .5, { e: 'happy' }]], gran: [[0, { e: 'neutral' }], ['gran', .88, { e: 'confident', p: 'holdCashUp', propR: 'cash' }]] },
      extra: (lt, t) => { if (lt < cue('fans', .5) && Math.floor(t * 3) % 2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } pill(-320, 680, '🎂 BIRTHDAY MONEY', eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 28); pill(250, 680, '👵 PENSION', eb(P(lt, cue('gran', .88), cue('gran', .88) + .3)), '#1a4fa0', '#fff', 30); } },
    lv14: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .4, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['better', .7, { e: 'ecstatic', p: 'pointR', m: { jump: 0, lookX: 1 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['win', .4, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['hasnt', .88, { e: 'smirk', p: 'crossed', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('win', .4) ? 'CUP FINAL vs CSKA' : 'LEVSKI 1–0 CSKA', ''); confetti2d(t, P(lt, cue('win', .4), cue('win', .4) + .2), ['#1a4fa0', '#ffffff']); bubble(-230, 760, 'BETTER THAN A TITLE! 🏆', eb(P(lt, cue('better', .7), cue('better', .7) + .3)), 0); pill(230, 880, '(13 YEARS…)', eb(P(lt, cue('hasnt', .88), cue('hasnt', .88) + .3)), '#fff', OUT, 30); } },
    lv16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('"THIS IS THE YEAR"', x, y - 60, 50, '#fff', 900); const n = Math.min(15, Math.floor(P(lt, cue('year', .4), cue('times', .8) + .3) * 15.99)); if (n) txt('|'.repeat(n) + '  ×' + n, x, y + 40, 50, '#ffd400', 900); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .82 } },
      acts: { dad: [[0, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] } },
    lv17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'despair', p: 'idle', ex: { eyeOpen: .5 } }], ['still', .6, { e: 'happy', p: 'cheer', propR: 'scarf' }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['still', .6, { e: 'happy', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(-230, 680, 'DAD: 😩 TIRED', eb(P(lt, .2, .5)), '#fff', OUT, 30); pill(0, 560, '🏟️ EVERY. SINGLE. GAME.', eb(P(lt, cue('still', .6), cue('still', .6) + .3)), '#1a4fa0', '#fff', 34); } },
    lvthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['never', .6, { e: 'confident', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, '🏆 TITLES: (LONG AGO)', eb(P(lt, cue('none', .3), cue('none', .3) + .3)), '#fff', OUT, 38); pill(0, 610, '⬇️ RELEGATIONS: 0 💙', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), '#1a4fa0', '#fff', 40); } },
    lvblue: { set: 'flat', flat: bgDark, captionTop: 1700, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.08 }]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'holdCashUp', propR: 'scarf' }], ['tired', .85, { e: 'despair', p: 'idle', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'confident', p: 'cheer', propR: 'scarf' }], ['tired', .85, { e: 'despair', p: 'idle', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 470, '💙 BLUE = PERSONALITY', eb(P(lt, cue('pers', .45), cue('pers', .45) + .3)), '#1a4fa0', '#fff', 38); pill(0, 560, '(AN EXHAUSTED ONE) 😮‍💨', eb(P(lt, cue('tired', .85), cue('tired', .85) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Inter Milan ----------
  CH.miKid = { skin: '#f0c19a', shirt: '#d81e2c', stripes: '#111111', trim: '#111111', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: 1, blinkPh: 1.8 };
  CH.ixA = { skin: '#f0c19a', shirt: '#0b4ea2', stripes: '#111111', trim: '#111111', number: '2', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: .9 };
  CH.ixB = { skin: '#6b4430', shirt: '#0b4ea2', stripes: '#111111', trim: '#111111', number: '9', pants: '#111111', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.25, blinkPh: 1.4 };
  const COAT = { shirt: '#2b2f4a', trim: '#2b2f4a', pants: '#2b2f4a', capColor: '#2b2f4a' };
  Object.assign(SHOTS, {
    ix2: { set: 'flat', flat: bgCar, age: 'AGE 2', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { boss: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      looks: { boss: [[null, 0, COAT]] },
      acts: { boss: [[0, { e: 'happy', p: 'cheer' }], ['cry', .35, { e: 'despair', m: { tremble: .4 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['real', .65, { e: 'shock' }]] },
      front: (lt, t) => { car(20, 1330); if (lt > cue('cry', .35)) tears(-150, 1100, t); pill(0, 420, 'TREBLE 🏆🏆🏆', eb(P(lt, .1, .4)), '#0b4ea2', '#fff', 40); pill(0, 510, '😭 COACH CRIES IN A CAR', eb(P(lt, cue('cry', .35), cue('cry', .35) + .3)), '#fff', OUT, 32); pill(0, 600, '➡ REAL MADRID (THAT NIGHT)', eb(P(lt, cue('real', .65), cue('real', .65) + .3)), '#e0b84a', OUT, 30); } },
    ix8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNERS 🇨🇳', x, y - 40, 60, '#fff', 900); if (lt > cue('dad', .45)) txt('国际米兰 加油!', x, y + 50, 46, '#ffd400', 900); }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'neutral' }], ['dad', .45, { e: 'confident', p: 'cheer' }]], finn: [[0, { e: 'happy' }], ['badly', .85, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-230, 680, '(BADLY) 😬', eb(P(lt, cue('badly', .85), cue('badly', .85) + .3)), '#fff', OUT, 32) },
    ix13: { set: 'flat', flat: bgAirport, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -300, scale: .82 }, ixA: { x: 40, scale: .9 }, ixB: { x: 280, scale: 1 } },
      move: { ixA: [[0, 40], ['sell', .5, 40], [.85, 900]], ixB: [[0, 280], ['same', .7, 280], [1, 1000]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['sell', .5, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }]], ixA: [[0, { e: 'ecstatic', p: 'cheer' }], ['sell', .5, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], ixB: [[0, { e: 'ecstatic', p: 'cheer' }], ['same', .7, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('sell', .5), cue('sell', .5) + .2), ['#0b4ea2', '#111111']); pill(0, 560, 'SCUDETTO! 🏆 AFTER 11 YEARS', eb(P(lt, .1, .4)) * (1 - P(lt, cue('sell', .5) - .1, cue('sell', .5))), '#0b4ea2', '#fff', 32); pill(0, 560, '💸 SOLD · SOLD', eb(P(lt, cue('sell', .5), cue('sell', .5) + .3)), '#fff', OUT, 38); pill(0, 650, '(SAME SUMMER)', eb(P(lt, cue('same', .7), cue('same', .7) + .3)), '#e8364f', '#fff', 30); } },
    ix15: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .4, { e: 'despair', p: 'handsOnHead' }], ['dad', .65, { e: 'angry', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['lose', .4, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .4) ? 'FINAL vs CITY' : 'LOST 0–1', ''); bubble(-230, 760, 'WE PLAYED BETTER! 😤', eb(P(lt, cue('dad', .65), cue('dad', .65) + .3)), 0); pill(230, 880, '(STILL SAYS IT)', eb(P(lt, cue('still', .88), cue('still', .88) + .3)), '#fff', OUT, 28); } },
    ix16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .86 }, miKid: { x: 250, scale: .86 } },
      move: { miKid: [[0, 250], ['move', .7, 250], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }]], miKid: [[0, { e: 'despair', p: 'handsOnHead' }], ['move', .7, { e: 'despair', p: 'holdBag', propR: 'bag', m: { walk: 1 } }]] },
      extra: (lt, t) => { scoreboard('DERBY 🏆', ''); confetti2d(t, 1, ['#0b4ea2', '#111111']); pill(0, 560, '⭐⭐ SECOND STAR', eb(P(lt, cue('star', .4), cue('star', .4) + .3)), '#0b4ea2', '#fff', 38); pill(250, 760, '🎒 NEW SCHOOL (ALLEGEDLY)', eb(P(lt, cue('move', .7), cue('move', .7) + .3)), '#fff', OUT, 26); } },
    ix17: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .6, { e: 'despair', p: 'handsOnHead' }], ['stop', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .6, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .6) ? 'FINAL vs PSG' : 'LOST 0–5 💀', ''); pill(0, 560, '"WE PLAYED BETTER" ❌', eb(P(lt, cue('stop', .85), cue('stop', .85) + .3)), '#e8364f', '#fff', 28); } },
    ixthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['heart', .7, { e: 'tense', p: 'pleading', m: { tremble: .6 } }]] },
      extra: (lt) => { pill(0, 520, '🎢 NEVER BORING', eb(P(lt, cue('bore', .4), cue('bore', .4) + .3)), '#0b4ea2', '#fff', 40); pill(0, 610, '💓 HEART: CAN\'T TAKE IT', eb(P(lt, cue('heart', .7), cue('heart', .7) + .3)), '#e8364f', '#fff', 36); } },
    ixderby: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['final', .85, { e: 'smirk', p: 'shrug', m: { sing: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, .5, ['#0b4ea2', '#111111']); pill(0, 470, 'SAN SIRO · DERBY 💙🖤', eb(P(lt, .1, .4)), '#0b4ea2', '#fff', 38); pill(0, 560, 'NOTHING BETTER ✓', eb(P(lt, cue('nothing', .55), cue('nothing', .55) + .3)), '#fff', OUT, 36); pill(0, 650, '(EXCEPT A FINAL. SOMEDAY.)', eb(P(lt, cue('final', .85), cue('final', .85) + .3)), '#e8364f', '#fff', 28); } }
  });

  // ---------- Académica ----------
  const CAPE = { shirt: '#111111', trim: '#111111' };
  Object.assign(SHOTS, {
    am4: { set: 'flat', flat: bgCityNight, age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .56 } },
      looks: { dad: [[null, 0, CAPE]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['cry', .45, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['grad', .8, { e: 'smirk', p: 'holdBag', m: { jump: 0 } }]] },
      extra: (lt, t) => { trophy(220, 1400 - 553 * .56 - 220, .8, t, 'TAÇA'); confetti2d(t, 1, ['#111111', '#ffffff']); pill(0, 380, 'CUP WINNERS · vs SPORTING ✓', eb(P(lt, .1, .4)), '#111', '#fff', 32); if (lt > cue('cry', .45)) tears(-230, 1400 - 553 + 60, t); pill(-230, 700, '🎓 GRADUATED 20 YEARS AGO', eb(P(lt, cue('grad', .8), cue('grad', .8) + .3)), '#fff', OUT, 26); } },
    am6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('PLAYERS = STUDENTS 🎓', x, y - 50, 50, '#fff', 900); if (lt > cue('exam', .4)) txt('📝 EXAMS ON MATCHDAY', x, y + 40, 44, '#ffd400', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'neutral' }], ['joke', .65, { e: 'laugh', m: { laugh: 1 } }], ['not', .85, { e: 'shock', m: { laugh: 0 } }]] },
      extra: (lt) => pill(230, 880, "HE'S NOT JOKING 😳", eb(P(lt, cue('not', .85), cue('not', .85) + .3)), '#fff', OUT, 28) },
    am8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .68 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .65, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['fun', .4, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 560, '🖤 ALL BLACK = FUNERAL?', eb(P(lt, cue('fun', .4), cue('fun', .4) + .3)), '#111', '#fff', 34); bubble(-230, 760, 'NOT FUNNY. 😠', eb(P(lt, cue('dad', .65), cue('dad', .65) + .3)), 0); pill(230, 880, '(A LITTLE FUNNY)', eb(P(lt, cue('little', .88), cue('little', .88) + .3)), '#fff', OUT, 28); } },
    am10: { set: 'flat', flat: bgPark, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['still', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { pill(0, 560, 'DIVISION 2 ⬇️', eb(P(lt, .1, .4)), '#fff', OUT, 38); bubble(-110, 760, 'ONE SEASON. THEN WE\'RE BACK!', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)), 0); pill(230, 860, '🔁 STILL SAYING IT', eb(P(lt, cue('still', .8), cue('still', .8) + .3)), '#fff', OUT, 28); } },
    am14: { set: 'flat', flat: bgCar, age: 'AGE 14', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'despair', m: { lookX: 1 } }]], finn: [[0, { e: 'despair', m: { lookX: -1 } }], ['maps', .7, { e: 'surprised', p: 'phone', propR: 'phone' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, 'RELEGATED · DIVISION 3 ⬇️', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 510, '📍 GOOGLE MAPS: NOT FOUND ❓', eb(P(lt, cue('maps', .7), cue('maps', .7) + .3)), '#e8364f', '#fff', 30); } },
    am17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -340, scale: .82 }, finn: { x: -60, scale: .84 }, barcaKid: { x: 230, scale: .82 }, grandpa: { x: 420, scale: .9 } },
      looks: { realKid: [[null, 0, CAPE]], barcaKid: [[null, 0, CAPE]] },
      acts: { realKid: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], barcaKid: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]], grandpa: [[0, { e: 'neutral', p: 'phone', propR: 'phone' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#111111', '#ffffff']); pill(0, 380, 'PROMOTED! ⬆️ DIVISION 2', eb(P(lt, .1, .4)), '#111', '#fff', 36); pill(-120, 470, '🎓 STUDENTS: PARTY 🎉', eb(P(lt, cue('well', .6), cue('well', .6) + .3)), '#fff', OUT, 30); pill(200, 560, '📚 EVERYONE ELSE: STUDYING', eb(P(lt, cue('rest', .85), cue('rest', .85) + .3)), '#ffd400', OUT, 26); } },
    amthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['home', .7, { e: 'nervous', p: 'nervous' }]] },
      extra: (lt) => { pill(0, 520, '🏛️ OLDER THAN MOST TEAMS', eb(P(lt, cue('old', .4), cue('old', .4) + .3)), '#111', '#fff', 38); pill(0, 610, '📚 STILL DOING HOMEWORK', eb(P(lt, cue('home', .7), cue('home', .7) + .3)), '#fff', OUT, 38); } },
    amcape: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      looks: { dad: [[null, 0, CAPE]] },
      acts: { dad: [[0, { e: 'happy', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['even', .82, { e: 'smirk', p: 'shrug', m: { sing: 0 } }]] },
      extra: (lt) => { pill(0, 470, '🖤 BLACK CAPES · SINGING', eb(P(lt, .1, .4)), '#111', '#fff', 36); pill(0, 560, 'NOTHING LIKE IT 🇵🇹', eb(P(lt, cue('nothing', .55), cue('nothing', .55) + .3)), '#fff', OUT, 36); pill(0, 650, '(SCOREBOARD DISAGREES)', eb(P(lt, cue('even', .82), cue('even', .82) + .3)), '#e8364f', '#fff', 30); } }
  });

  // ---------- Napoli ----------
  CH.npA = { skin: '#f0c19a', shirt: '#12a0d7', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#2a1a10', stubble: true, bw: 1.05, blinkPh: 1.1 };
  function mural(x, y, t) { ctx.save(); ctx.fillStyle = '#e9d8b4'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillRect(x - 260, y - 220, 520, 420); ctx.strokeRect(x - 260, y - 220, 520, 420); ctx.fillStyle = '#12a0d7'; ctx.beginPath(); ctx.arc(x, y - 30, 120, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.arc(x, y - 80, 80, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#d9a57a'; ctx.beginPath(); ctx.arc(x, y - 40, 62, 0, 7); ctx.fill(); ctx.stroke(); txt('10', x, y + 140, 70, '#12a0d7', 900); ctx.restore(); }
  Object.assign(SHOTS, {
    np4: { set: 'flat', flat: (t) => { bgCityNight(t); mural(540, 560, t); }, age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR', m: { lookY: -1 } }], ['pray', .5, { e: 'neutral', p: 'pleading', ex: { eyeOpen: 0 } }]], finn: [[0, { e: 'surprised', m: { lookY: -1 } }], ['every', .8, { e: 'neutral', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-230, 700, '🙏 EVERY. SINGLE. TIME.', eb(P(lt, cue('every', .8), cue('every', .8) + .3)), '#12a0d7', '#fff', 28) },
    np8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .7 }, npA: { x: 180, scale: 1 } },
      looks: { npA: [['juve', .55, { shirt: '#ffffff', stripes: '#111111', trim: '#111111', pants: '#111111' }]] },
      move: { npA: [[0, 180], ['juve', .6, 180], ['mat', .85, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['juve', .55, { e: 'shock', p: 'handsOnHead' }], ['mat', .85, { e: 'angry', p: 'crossed' }]], npA: [[0, { e: 'ecstatic', p: 'fistPumpR' }], ['juve', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(180, 560, '⚽ 36 GOALS · RECORD', eb(P(lt, .1, .4)) * (1 - P(lt, cue('juve', .55) - .1, cue('juve', .55))), '#12a0d7', '#fff', 34); pill(0, 560, '➡ JUVENTUS ⚪⚫', eb(P(lt, cue('juve', .55), cue('juve', .55) + .3)), '#111', '#fff', 36); pill(0, 650, "🚪 DAD'S NEW DOORMAT", eb(P(lt, cue('mat', .85), cue('mat', .85) + .3)), '#fff', OUT, 32); } },
    np10: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('lose', .5) ? [['SERIE A', 24, '#ffd400'], ['NAPOLI: 91 PTS 🔥', 24, '#7dff9a']] : [['OTHER GAME 📺', 24, '#ffd400'], ['TITLE: GONE 💔', 26, '#ff8a8a']])), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .5, { e: 'shock', p: 'handsOnHead' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .5, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => pill(0, 560, '🏨 …IN A HOTEL', eb(P(lt, cue('hotel', .85), cue('hotel', .85) + .3)), '#fff', OUT, 36) },
    np15: { set: 'flat', flat: bgCityNight, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['paint', .6, { e: 'ecstatic', p: 'holdCashUp', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }]] },
      extra: (lt, t) => { if (lt > cue('paint', .6)) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(18,160,215,' + (.25 * P(lt, cue('paint', .6), cue('paint', .6) + .5)) + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); } confetti2d(t, 1, ['#12a0d7', '#ffffff']); pill(0, 380, 'CHAMPIONS! AFTER 33 YEARS 🏆', eb(P(lt, .1, .4)), '#12a0d7', '#fff', 32); pill(-230, 680, '🎨 HOUSE: BLUE', eb(P(lt, cue('paint', .6), cue('paint', .6) + .3)), '#fff', OUT, 30); pill(-230, 770, '🐕 …AND THE DOG', eb(P(lt, cue('dog', .85), cue('dog', .85) + .3)), '#12a0d7', '#fff', 30); } },
    np16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('CHAMPIONS → ' + (lt > cue('tenth', .35) ? '10TH 🙃' : '?'), x, y - 60, 52, '#fff', 900); const n = Math.min(3, Math.floor(P(lt, cue('coach', .55), cue('coach', .55) + 1) * 3.99)); if (n) txt('COACHES: ' + '👔'.repeat(n), x, y + 40, 46, '#ffd400', 900); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .78 } },
      acts: { finn: [[0, { e: 'surprised' }], ['tenth', .35, { e: 'despair', p: 'handsOnHead' }]] } },
    np17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .86 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dad', .65, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }], ['nothing', .88, { e: 'smirk', p: 'holdBag', m: { jump: 0 } }]] },
      extra: (lt, t) => { trophy(220, 1400 - 553 * .86 - 240, .95, t, 'SCUDETTO'); confetti2d(t, 1, ['#12a0d7', '#ffffff']); bubble(-230, 760, 'SEE? NORMAL. 😎', eb(P(lt, cue('dad', .65), cue('dad', .65) + .3)), 0); pill(0, 380, '(NOTHING IS NORMAL)', eb(P(lt, cue('nothing', .88), cue('nothing', .88) + .3)), '#fff', OUT, 30); } },
    npthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'surprised', p: 'shrug' }], ['win', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 520, '🎢 NEVER NORMAL', eb(P(lt, cue('never', .4), cue('never', .4) + .3)), '#12a0d7', '#fff', 40); pill(0, 610, '…NOT EVEN WINNING 🏆', eb(P(lt, cue('win', .7), cue('win', .7) + .3)), '#fff', OUT, 38); } },
    npcity: { set: 'flat', flat: (t) => { bgCityNight(t); }, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .86 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['sorry', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, .5, ['#12a0d7', '#ffffff']); pill(0, 380, '🏙️ THE CITY = THE STADIUM', eb(P(lt, .1, .4)), '#12a0d7', '#fff', 32); pill(0, 470, 'EVERY STREET · EVERY WALL', eb(P(lt, cue('street', .45), cue('street', .45) + .3)), '#fff', OUT, 32); pill(0, 560, '🍕 EVERY PIZZA', eb(P(lt, cue('pizza', .65), cue('pizza', .65) + .3)), '#ffd400', OUT, 36); pill(0, 650, '(SORRY, REST OF ITALY)', eb(P(lt, cue('sorry', .85), cue('sorry', .85) + .3)), '#e8364f', '#fff', 28); } }
  });

  // ---------- Vitesse ----------
  CH.viA = { skin: '#ffd9b8', shirt: '#034694', trim: '#ffffff', number: '8', pants: '#034694', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: .95, blinkPh: .8 };
  CH.viB = { skin: '#c98d63', shirt: '#034694', trim: '#ffffff', number: '11', pants: '#034694', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: 1.6 };
  const VIK = { shirt: '#ffd400', stripes: '#111111', trim: '#111111', pants: '#111111' };
  Object.assign(SHOTS, {
    vi7: { set: 'flat', flat: (t, lt) => { bgPark(t); const k = P(lt, .3, cue('sun', .45) + .4); ctx.save(); ctx.translate(-260 + k * 420 + 540, 1180); ctx.fillStyle = '#4fae4a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.fillRect(-200, -60, 400, 120); ctx.strokeRect(-200, -60, 400, 120); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); ctx.restore(); }, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -300, scale: .66 }, finn: { x: 330, scale: .66 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['friends', .65, { e: 'smirk', p: 'crossed', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', p: 'pointL' }], ['not', .88, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { pill(0, 440, '🏟️ PITCH SLIDES OUTSIDE ☀️', eb(P(lt, cue('sun', .45), cue('sun', .45) + .3)), '#ffd400', OUT, 32); bubble(-300, 860, 'LIAR! 🤨', eb(P(lt, cue('friends', .65), cue('friends', .65) + .3)), 0); bubble(330, 860, 'NOT LYING. 😎', eb(P(lt, cue('not', .88), cue('not', .88) + .3)), 0); } },
    vi9a: { set: 'flat', flat: bgAirport, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -320, scale: .72 }, viA: { x: 0, scale: .9 }, viB: { x: 250, scale: .92 } },
      looks: { viA: [[null, 0, VIK], ['back', .55, { shirt: '#034694', stripes: null, trim: '#ffffff', pants: '#034694' }]], viB: [[null, 0, VIK], ['back', .55, { shirt: '#034694', stripes: null, trim: '#ffffff', pants: '#034694' }]] },
      move: { viA: [[0, 0], ['back', .6, 0], [.9, 900]], viB: [[0, 250], ['back', .6, 250], [.95, 1000]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['back', .55, { e: 'despair', p: 'idle' }]], viA: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['back', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], viB: [[0, { e: 'confident', p: 'cheer' }], ['back', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 560, '🔵 ON LOAN FROM CHELSEA', eb(P(lt, .1, .4)) * (1 - P(lt, cue('back', .55) - .1, cue('back', .55))), '#034694', '#fff', 34); pill(0, 560, '↩️ BACK AFTER 1 YEAR', eb(P(lt, cue('back', .55), cue('back', .55) + .3)), '#fff', OUT, 34); pill(0, 650, '🏨 CHELSEA YOUTH HOSTEL', eb(P(lt, cue('hostel', .85), cue('hostel', .85) + .3)), '#ffd400', OUT, 32); } },
    vi9b: { set: 'flat', flat: bgCityNight, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 220, scale: .74 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['gran', .6, { e: 'happy', p: 'idle', m: { tremble: .4 } }]], finn: [[0, { e: 'ecstatic', p: 'holdBag', m: { jump: .6 } }]] },
      extra: (lt, t) => { trophy(220, 1400 - 553 * .74 - 230, .9, t, 'DUTCH CUP'); confetti2d(t, 1, ['#ffd400', '#111111']); pill(0, 380, 'FIRST BIG TROPHY IN 125 YEARS', eb(P(lt, .1, .4)), '#ffd400', OUT, 30); bubble(-230, 760, 'WORTH THE WAIT. 🥲', eb(P(lt, cue('gran', .6), cue('gran', .6) + .3)), 0); pill(-230, 860, '(HIS WHOLE LIFE)', eb(P(lt, cue('life', .85), cue('life', .85) + .3)), '#fff', OUT, 28); } },
    vi15: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('POINTS', x, y - 110, 36, '#fff', 800); txt(String(-Math.round(lerp(0, 18, P(lt, cue('ded', .3), cue('ded', .3) + 1.2)))), x, y, 130, '#ff8a8a', 900); }), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'worried' }], ['check', .55, { e: 'focused', p: 'phone', propR: 'phone' }], ['still', .88, { e: 'despair', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 760, '💸 MONEY PROBLEMS', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(-230, 680, '📱 CHECKS AGAIN…', eb(P(lt, cue('again', .72), cue('again', .72) + .3)), '#fff', OUT, 28); pill(0, 850, 'STILL LAST 🙃', eb(P(lt, cue('still', .88), cue('still', .88) + .3)), '#e8364f', '#fff', 34); } },
    vi16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .84 }, owner: { x: 250, scale: 1 } },
      acts: { finn: [[0, { e: 'despair', p: 'handsOnHead' }]], owner: [[0, { e: 'neutral', p: 'crossed' }], ['by', .7, { e: 'focused', p: 'holdCashUp', propR: 'cash' }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 560, '⚽ BY OPPONENTS? ❌', eb(P(lt, cue('not', .4), cue('not', .4) + .3)), '#fff', OUT, 34); pill(250, 680, '🧮 BY ACCOUNTANTS', eb(P(lt, cue('by', .7), cue('by', .7) + .3)), '#ffd400', OUT, 30); } },
    vi17: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER? 🤔', x, y - 100, 50, '#fff', 900); const n = Math.min(4, Math.floor(P(lt, cue('some', .35), cue('nobody', .75)) * 4.99)); for (let i = 0; i < n; i++) txt('BUYER #' + (i + 1) + ' ❌', x - 170 + (i % 2) * 340, y - 10 + Math.floor(i / 2) * 70, 40, '#ff8a8a', 900); }), age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['nobody', .75, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(0, 760, '🔁 EVERY WEEK. NOBODY BUYS.', eb(P(lt, cue('nobody', .75), cue('nobody', .75) + .3)), '#fff', OUT, 32) },
    vithing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['slide', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🏟️ SLIDING PITCH ✓', eb(P(lt, cue('pitch', .4), cue('pitch', .4) + .3)), '#ffd400', OUT, 40); pill(0, 610, '📉 SLIDING CLUB', eb(P(lt, cue('slide', .7), cue('slide', .7) + .3)), '#fff', OUT, 40); } },
    viyellow: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer', m: { sing: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { sing: 1 } }], ['who', .85, { e: 'smirk', p: 'shrug', m: { sing: 0 } }]] },
      extra: (lt) => { pill(0, 470, '💛🖤 STANDS: STILL FULL', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); pill(0, 560, 'VITESSE FOREVER', eb(P(lt, cue('forever', .6), cue('forever', .6) + .3)), '#111', '#ffd400', 38); pill(0, 650, '(WHOEVER OWNS IT THIS WEEK)', eb(P(lt, cue('who', .85), cue('who', .85) + .3)), '#e8364f', '#fff', 28); } }
  });

  // ---------- Fiorentina ----------
  CH.fiA = { skin: '#f0c19a', shirt: '#4f2683', trim: '#ffffff', number: '10', pants: '#ffffff', shoes: '#111', hair: 'slick', hairColor: '#2a1a10', bw: 1, blinkPh: .7 };
  CH.fiB = { skin: '#ffd9b8', shirt: '#4f2683', trim: '#ffffff', number: '25', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#4a2a14', bw: .95, blinkPh: 1.3 };
  CH.fiC = { skin: '#f0c19a', shirt: '#4f2683', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1.15, blinkPh: 2.0 };
  const JUVE = { shirt: '#ffffff', stripes: '#111111', trim: '#111111', pants: '#111111' };
  function duomo(t) { ctx.save(); ctx.fillStyle = '#c0583a'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(700, 980, 150, 170, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#efe6d2'; ctx.fillRect(540, 980, 320, 120); ctx.strokeRect(540, 980, 320, 120); ctx.fillRect(680, 790, 40, 30); ctx.strokeRect(680, 790, 40, 30); ctx.fillStyle = '#efe6d2'; ctx.fillRect(280, 760, 70, 340); ctx.strokeRect(280, 760, 70, 340); ctx.restore(); }
  const transfer = (who, n, extraTxt) => ({ looks: { [who]: [['go', .35, JUVE]] }, move: { [who]: [[0, 180], ['go', .4, 180], [.85, 900]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['go', .35, { e: 'shock', p: 'handsOnHead' }], [.8, { e: 'despair', p: 'idle' }]], [who]: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['go', .4, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 560, '➡ JUVENTUS ⚪⚫ #' + n, eb(P(lt, cue('go', .35), cue('go', .35) + .3)), '#111', '#fff', 36); if (extraTxt) pill(-260, 760, extraTxt, eb(P(lt, cue('dad', .75), cue('dad', .75) + .3)), '#fff', OUT, 28); } });
  Object.assign(SHOTS, {
    fi5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1990', 30, '#ffd400'], ['STAR ➡ JUVENTUS', 24, '#fff'], [lt > cue('riot', .55) ? '🔥 CITY RIOTS 🔥' : '', 22, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .62 } },
      acts: { dad: [[0, { e: 'neutral', p: 'pointR', m: { lookX: 1 } }], ['angry', .8, { e: 'angry', p: 'crossed', m: { tremble: .4 } }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-230, 700, 'DAD: STILL ANGRY 😤', eb(P(lt, cue('angry', .8), cue('angry', .8) + .3)), '#4f2683', '#fff', 30) },
    fi9: Object.assign({ set: 'flat', flat: bgAirport, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .72 }, fiA: { x: 180, scale: .92 } } }, transfer('fiA', 1)),
    fi12: Object.assign({ set: 'flat', flat: bgPark, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -380, scale: .9 }, finn: { x: -160, scale: .7 }, fiB: { x: 180, scale: .92 } } }, transfer('fiB', 2, '👕 NO MORE NAMES ON SHIRTS')),
    fi13: Object.assign({ set: 'flat', flat: (t) => { bgStadium(t, false); }, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -380, scale: .9 }, finn: { x: -160, scale: .74 }, fiC: { x: 180, scale: 1 } } }, transfer('fiC', 3, '😮‍💨 USED TO IT')),
    fi15: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['FINALS 2×', 26, '#ffd400'], [lt > cue('l1', .4) ? 'CUP: LOST ❌' : '', 22, '#ff8a8a'], [lt > cue('l2', .75) ? "EUROPE: LOST 90' ❌" : '', 20, '#ff8a8a']])), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['l1', .4, { e: 'despair' }], ['euro', .55, { e: 'ecstatic', p: 'cheer' }], ['l2', .75, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['l2', .75, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => pill(0, 560, '🥈🥈', eb(P(lt, cue('l2', .75) + .3, cue('l2', .75) + .6)), '#c9ced8', OUT, 50) },
    fi16: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['dad', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .5 } }], ['lose', .6, { e: 'despair', p: 'handsOnHead', m: { tremble: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .6) ? 'EXTRA TIME…' : "LOST · 116' ❌", ''); pill(0, 560, 'DAD: 😐 NO REACTION', eb(P(lt, cue('dad', .8), cue('dad', .8) + .3)), '#fff', OUT, 34); } },
    fithing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['juve', .5, { e: 'angry', p: 'crossed' }], ['silver', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '⭐ YOUR STARS → JUVENTUS', eb(P(lt, cue('juve', .5), cue('juve', .5) + .3)), '#111', '#fff', 36); pill(0, 610, '🥈🥈🥈 SILVER COLLECTION', eb(P(lt, cue('silver', .8), cue('silver', .8) + .3)), '#c9ced8', OUT, 36); } },
    fiart: { set: 'flat', flat: (t) => { bgCityNight(t); duomo(t); }, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 0, scale: .86 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['art', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 400, '🎨 FLORENCE · MOST BEAUTIFUL CITY', eb(P(lt, .1, .4)), '#4f2683', '#fff', 28); pill(0, 490, 'FORZA VIOLA 💜', eb(P(lt, cue('forza', .55), cue('forza', .55) + .3)), '#fff', OUT, 40); pill(0, 580, '(EVEN THE LOSSES = ART)', eb(P(lt, cue('art', .85), cue('art', .85) + .3)), '#e8364f', '#fff', 30); } }
  });

  // ---------- ADO Den Haag ----------
  function stork(x, y, sc, t) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); const f = Math.sin(t * 6) * .4; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillStyle = '#ffffff';
    for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.rotate(f); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(80, -50, 160, -10); ctx.lineTo(150, 10); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(120, -20); ctx.lineTo(160, -10); ctx.lineTo(150, 10); ctx.lineTo(115, 5); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 10, 50, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-62, -8, 16, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(-76, -10); ctx.lineTo(-130, -2); ctx.lineTo(-76, -2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(30, 30); ctx.lineTo(90, 50); ctx.moveTo(30, 34); ctx.lineTo(90, 60); ctx.stroke(); ctx.restore(); }
  Object.assign(SHOTS, {
    dh6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('DEN HAAG 🏛️', x, y - 120, 44, '#fff', 900); txt('GOVERNMENT ✓ PARLIAMENT ✓ KING ✓', x, y - 40, 32, '#7dff9a', 900); if (lt > cue('cap', .55)) txt('CAPITAL: ❌', x, y + 40, 48, '#ff8a8a', 900); if (lt > cue('ams', .8)) txt('(AMSTERDAM 🙄)', x, y + 110, 36, '#ffd400', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .66 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['cap', .55, { e: 'surprised', p: 'shrug' }], ['ams', .8, { e: 'angry', p: 'crossed' }]] } },
    dh7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -240, scale: .66 }, finn: { x: 240, scale: .66 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['nobody', .85, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['say', .65, { e: 'confident', p: 'pointR' }]] },
      extra: (lt) => { banner(540, 560, 'JEANS STADIUM 👖', eb(P(lt, .1, .4))); bubble(-240, 860, 'WHERE DO YOU WATCH?', eb(P(lt, cue('ask', .4), cue('ask', .4) + .3)) * (1 - P(lt, cue('nobody', .85) - .1, cue('nobody', .85))), 0); bubble(240, 860, '"IN THE JEANS." 👖', eb(P(lt, cue('say', .65), cue('say', .65) + .3)), 0); bubble(-240, 860, '??? 🤨', eb(P(lt, cue('nobody', .85), cue('nobody', .85) + .3)), 0); } },
    dh9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW OWNER 🇨🇳', x, y - 70, 54, '#fff', 900); txt('"EUROPE!" ✨', x, y + 10, 44, '#ffd400', 900); if (lt > cue('ninth', .55)) txt('FINAL: 9TH 🙃', x, y + 90, 46, '#ff8a8a', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .72 }, owner: { x: 220, scale: 1 } },
      move: { owner: [[0, 220], ['home', .8, 220], [1, 800]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['ninth', .55, { e: 'despair', p: 'idle' }]], owner: [[0, { e: 'confident', p: 'cheer' }], ['ninth', .55, { e: 'nervous', p: 'nervous' }], ['home', .8, { e: 'nervous', p: 'waveR', m: { walk: 1, wave: 1 } }]] } },
    dh13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .45, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['count', .8, { e: 'smirk', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(-230, 760, 'ONE YEAR. THEN BACK! ☝️', eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); pill(0, 560, '🔢 DAD: BAD AT COUNTING', eb(P(lt, cue('count', .8), cue('count', .8) + .3)), '#fff', OUT, 32); } },
    dh14: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .55, { e: 'despair', p: 'handsOnHead' }], ['bury', .8, { e: 'despair', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['lose', .55, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .55) ? 'PLAY-OFF FINAL ✓' : 'LOST ON PENS ✗', ''); pill(0, 560, '🪦 SCARF: BURIED IN GARDEN', eb(P(lt, cue('bury', .8), cue('bury', .8) + .3)), '#fff', OUT, 32); } },
    dh17: { set: 'flat', flat: bgPark, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: .9 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['dig', .5, { e: 'ecstatic', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['mud', .8, { e: 'smirk', p: 'crossed', m: { jump: 0, lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#00a650', '#ffd400']); pill(0, 440, 'CHAMPIONS · PROMOTED ⬆️', eb(P(lt, .1, .4)), '#00a650', '#fff', 36); pill(-230, 680, '⛏️ SCARF: DUG UP', eb(P(lt, cue('dig', .5), cue('dig', .5) + .3)), '#fff', OUT, 30); pill(0, 530, '🟫 VERY MUDDY (STILL WEARS IT)', eb(P(lt, cue('mud', .8), cue('mud', .8) + .3)), '#7a5236', '#fff', 28); } },
    dhthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['four', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🏛️ RUNS THE COUNTRY ✓', eb(P(lt, cue('runs', .4), cue('runs', .4) + .3)), '#00a650', '#fff', 38); pill(0, 610, '⬆️ PROMOTION: 4 YEARS', eb(P(lt, cue('four', .7), cue('four', .7) + .3)), '#fff', OUT, 38); } },
    dhstork: { set: 'flat', flat: bgPark, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: .9 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR', m: { lookY: -1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { lookY: -1 } }], ['some', .82, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { stork(-500 + ((lt * 160) % 1100), 420 + Math.sin(t * 2) * 20, .8, t); pill(0, 560, '🐦 THE STORKS COME BACK', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 650, '💚💛 EVERY SPRING', eb(P(lt, cue('green', .5), cue('green', .5) + .3)), '#00a650', '#fff', 34); pill(0, 740, '(SOME SPRINGS ARE LONG)', eb(P(lt, cue('some', .82), cue('some', .82) + .3)), '#e8364f', '#fff', 28); } }
  });

  // ---------- Lecce ----------
  Object.assign(SHOTS, {
    lc5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('DIVISION 3 ⬇️', x, y - 70, 56, '#ff8a8a', 900); const n = Math.min(7, Math.floor(P(lt, .3, cue('dad', .5)) * 7.99)); if (n) txt('YEAR ' + n + ' / 7', x, y + 20, 50, '#fff', 900); }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .58 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .5, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'neutral' }], ['twelve', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt) => { bubble(-230, 760, 'BACK SOON! 💪', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); pill(0, 560, "(YOU'RE 12 WHEN IT HAPPENS)", eb(P(lt, cue('twelve', .85), cue('twelve', .85) + .3)), '#fff', OUT, 28); } },
    lc10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('YOUR LEAGUE', x, y - 120, 34, '#fff', 800); [['p1', .15, 'AGE 10 ⬆️', '#7dff9a'], ['p2', .4, 'AGE 11 ⬆️ SERIE A!', '#7dff9a'], ['rel', .7, 'AGE 12 ⬇️', '#ff8a8a']].forEach(([c, f, s, col], i) => { if (lt > cue(c, f)) txt(s, x, y - 40 + i * 65, 44, col, 900); }); }), age: 'AGE 10–12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .74 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['p2', .4, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['rel', .7, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => pill(0, 760, '⚡ SPEEDRUN', eb(P(lt, cue('speed', .88), cue('speed', .88) + .3)), '#ffd400', OUT, 40) },
    lc14: { set: 'flat', flat: bgCityNight, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['flip', .75, { e: 'smirk', p: 'holdCashUp', propR: 'scarf' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#d0021b']); pill(0, 400, 'PROMOTED. AGAIN. ⬆️', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); pill(-230, 680, '🧣 OLD SCARF · FLIPPED 🔄', eb(P(lt, cue('flip', .75), cue('flip', .75) + .3)), '#fff', OUT, 28); } },
    lc15: { set: 'flat', flat: bgCar, age: 'AGE 15', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'neutral', m: { lookX: 1 } }], ['lose', .5, { e: 'despair' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['lose', .5, { e: 'despair' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '🚌 TO MILAN: 9 HOURS', eb(P(lt, .1, .4)) * (1 - P(lt, cue('back', .8) - .1, cue('back', .8))), '#fff', OUT, 34); pill(0, 510, '⚽ LOST IN 90 MINUTES', eb(P(lt, cue('lose', .5), cue('lose', .5) + .3)), '#e8364f', '#fff', 32); pill(0, 420, '🚌 HOME: 9 HOURS AGAIN 😩', eb(P(lt, cue('back', .8), cue('back', .8) + .3)), '#ffd400', OUT, 32); } },
    lc16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['safe', .4, { e: 'ecstatic', p: 'cheer', m: { jump: .8 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['safe', .4, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['six', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { scoreboard(lt < cue('safe', .4) ? 'LAST DAY…' : 'SAFE ✓', ''); confetti2d(t, P(lt, cue('safe', .4), cue('safe', .4) + .2), ['#ffd400', '#d0021b']); pill(0, 470, '🏆 (LIKE A CL WIN)', eb(P(lt, cue('dad', .6), cue('dad', .6) + .3)), '#fff', OUT, 28); pill(0, 560, 'FINAL: 16TH 🙃', eb(P(lt, cue('six', .85), cue('six', .85) + .3)), '#fff', OUT, 36); } },
    lc17: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading', m: { tremble: .8 } }], ['safe', .5, { e: 'ecstatic', p: 'handsOnHead', m: { tremble: .6 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['safe', .5, { e: 'happy', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { scoreboard(lt < cue('safe', .5) ? 'LAST DAY. AGAIN…' : 'SAFE AGAIN ✓', ''); pill(0, 560, '💌 HEART DOCTOR: XMAS CARD', eb(P(lt, cue('doc', .8), cue('doc', .8) + .3)), '#fff', OUT, 30); } },
    lcthing: { set: 'flat', flat: bgPark, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'hips' }], ['show', .7, { e: 'tense', p: 'pleading' }]] },
      extra: (lt) => { pill(0, 520, '🏖️ PARADISE ✓', eb(P(lt, cue('para', .4), cue('para', .4) + .3)), '#ffd400', OUT, 40); pill(0, 610, '📺 SURVIVAL SHOW, EVERY SEASON', eb(P(lt, cue('show', .7), cue('show', .7) + .3)), '#d0021b', '#fff', 32); } },
    lcparty: { set: 'flat', flat: bgCityNight, captionTop: 1600, cam: [[0, FC], [1, { x: 0, y: 930, z: 1.06 }]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .5 } }], ['anyway', .8, { e: 'smirk', p: 'shrug', m: { dance: 0 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .4 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#d0021b']); pill(0, 400, '🌅 SALENTO: PARTY TILL SUNRISE', eb(P(lt, cue('party', .45), cue('party', .45) + .3)), '#ffd400', OUT, 30); pill(0, 490, "(THEY'D PARTY ANYWAY)", eb(P(lt, cue('anyway', .8), cue('anyway', .8) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Willem II ----------
  CH.w2def = { skin: '#f0c19a', shirt: '#d0021b', stripes: '#1a3fa0', trim: '#ffffff', number: '4', pants: '#1a3fa0', shoes: '#111', hair: 'bald', hairColor: '#7a7a7a', stubble: true, bw: 1.2, blinkPh: 2.0 };
  function coaster(t) { ctx.save(); ctx.strokeStyle = '#7a5236'; ctx.lineWidth = 10; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = 700 + Math.sin(x / 120) * 140; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.lineWidth = 4; for (let x = 0; x <= W; x += 60) { const y = 700 + Math.sin(x / 120) * 140; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 1150); ctx.stroke(); } const cx = (t * 260) % W, cy = 700 + Math.sin(cx / 120) * 140; ctx.fillStyle = '#d0021b'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(cx - 40, cy - 46, 80, 40, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function dutchFlag(x, y, t) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-130, -120); ctx.lineTo(-130, 260); ctx.stroke(); ['#ae1c28', '#ffffff', '#21468b'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const xx = -130 + k * 13, yy = -120 + i * 50 + Math.sin(t * 4 + k * .5) * 8; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } for (let k = 20; k >= 0; k--) { const xx = -130 + k * 13, yy = -70 + i * 50 + Math.sin(t * 4 + k * .5) * 8; ctx.lineTo(xx, yy); } ctx.closePath(); ctx.fill(); }); ctx.restore(); }
  Object.assign(SHOTS, {
    w23: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('YOUR LEAGUE', x, y - 120, 34, '#fff', 800); [['r1', .1, 'AGE 3 ⬇️', '#ff8a8a'], ['p1', .3, 'AGE 4 ⬆️', '#7dff9a'], ['r2', .5, 'AGE 5 ⬇️', '#ff8a8a'], ['p2', .7, 'AGE 6 ⬆️', '#7dff9a']].forEach(([c, f, s, col], i) => { if (lt > cue(c, f)) txt(s, x - 170 + (i % 2) * 340, y - 30 + Math.floor(i / 2) * 80, 46, col, 900); }); }), age: 'AGE 3–6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .52 } },
      acts: { finn: [[0, { e: 'despair' }], ['p1', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['r2', .5, { e: 'despair', m: { jump: 0 } }], ['p2', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['count', .88, { e: 'focused', p: 'pointR', m: { jump: 0 } }]] },
      extra: (lt) => pill(0, 760, '🔢 1, 2, 1, 2…', eb(P(lt, cue('count', .88), cue('count', .88) + .3)), '#fff', OUT, 34) },
    w27: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -240, scale: .66 }, w2def: { x: 200, scale: 1 } },
      move: { w2def: [[0, 200], ['some', .7, 200], [1, 280]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['some', .7, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]], w2def: [[0, { e: 'confident', p: 'hips' }], ['some', .7, { e: 'tense', m: { walk: .25, tremble: .3 } }]] },
      extra: (lt) => { pill(0, 520, '👑 NAMED AFTER A KING', eb(P(lt, cue('king', .3), cue('king', .3) + .3)), '#d0021b', '#fff', 36); pill(0, 610, '(200 YEARS AGO)', eb(P(lt, cue('old', .5), cue('old', .5) + .3)), '#fff', OUT, 32); pill(200, 720, '🐢 DEFENDERS: SAME SPEED', eb(P(lt, cue('some', .7), cue('some', .7) + .3)), '#fff', OUT, 28); } },
    w28: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1999', 30, '#ffd400'], ['CHAMPIONS LEAGUE ⭐', 22, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .68 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['check', .4, { e: 'focused', p: 'phone', propR: 'phone' }], ['bad', .85, { e: 'smirk', p: 'phone', propR: 'phone' }]] },
      extra: (lt) => { bubble(-230, 760, 'CHAMPIONS LEAGUE! ⭐', eb(P(lt, .2, .5)), 0); pill(220, 860, '(BEFORE YOU WERE BORN)', eb(P(lt, cue('born', .6), cue('born', .6) + .3)), '#fff', OUT, 26); pill(0, 560, "📉 IT DIDN'T GO WELL", eb(P(lt, cue('bad', .85), cue('bad', .85) + .3)), '#e8364f', '#fff', 34); } },
    w210: { set: 'flat', flat: (t) => { bgPark(t); coaster(t); }, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .72 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['club', .6, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 420, '🎡 BIGGEST FUNFAIR IN THE COUNTRY', eb(P(lt, .1, .4)), '#fff', OUT, 30); pill(0, 510, '🎢 BIGGEST ROLLERCOASTER: THE CLUB', eb(P(lt, cue('club', .6), cue('club', .6) + .3)), '#d0021b', '#fff', 28); } },
    w214: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .45, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['lot', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(-230, 760, "WE'LL BE BACK! 💪", eb(P(lt, cue('dad', .45), cue('dad', .45) + .3)), 0); pill(0, 560, '🔁 (SAID IT A LOT)', eb(P(lt, cue('lot', .8), cue('lot', .8) + .3)), '#fff', OUT, 32); } },
    w216: { set: 'flat', flat: bgCityNight, age: 'AGE 16–17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['a17', .6, { e: 'despair', p: 'handsOnHead', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['a17', .6, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('a17', .6), cue('a17', .6) + .2), ['#d0021b', '#ffffff', '#1a3fa0']); pill(0, 400, 'AGE 16: CHAMPIONS ⬆️', eb(P(lt, .1, .4)), '#1a3fa0', '#fff', 36); pill(0, 490, 'AGE 17: RELEGATED ⬇️', eb(P(lt, cue('a17', .6), cue('a17', .6) + .3)), '#e8364f', '#fff', 36); pill(0, 580, '🎢 THE RIDE CONTINUES', eb(P(lt, cue('ride', .85), cue('ride', .85) + .3)), '#fff', OUT, 34); } },
    w2thing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['ride', .7, { e: 'tense', p: 'pleading', m: { tremble: .4 } }]] },
      extra: (lt) => { pill(0, 520, '👑 NAMED AFTER A KING', eb(P(lt, cue('king', .4), cue('king', .4) + .3)), '#1a3fa0', '#fff', 38); pill(0, 610, '🎢 LIVES LIKE A ROLLERCOASTER', eb(P(lt, cue('ride', .7), cue('ride', .7) + .3)), '#d0021b', '#fff', 34); } },
    w2flag: { set: 'flat', flat: (t) => { bgStadium(t, false); dutchFlag(800, 560, t); }, clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 120, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['never', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(-100, 470, '❤️🤍💙 RED · WHITE · BLUE', eb(P(lt, cue('flag', .5), cue('flag', .5) + .3)), '#fff', OUT, 32); pill(-100, 560, '(THE FLAG NEVER GETS RELEGATED)', eb(P(lt, cue('never', .8), cue('never', .8) + .3)), '#e8364f', '#fff', 26); } }
  });

  // ---------- Crystal Palace ----------
  CH.cpW = { skin: '#6b4430', shirt: '#1b458f', stripes: '#c4122e', trim: '#ffffff', number: '11', pants: '#1b458f', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: .9 };
  CH.cpS = { skin: '#8a5a3c', shirt: '#1b458f', stripes: '#c4122e', trim: '#ffffff', number: '7', pants: '#1b458f', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: .95, blinkPh: 1.5 };
  const UTD = { shirt: '#da291c', stripes: null, trim: '#fbe122', pants: '#ffffff' }, PAL = { shirt: '#1b458f', stripes: '#c4122e', trim: '#ffffff', pants: '#1b458f' };
  Object.assign(SHOTS, {
    cp5: { set: 'flat', flat: bgAirport, age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .6 }, cpW: { x: 200, scale: .92 } },
      looks: { cpW: [['go', .2, UTD], ['two', .5, PAL]] },
      move: { cpW: [[0, 200], ['go', .2, 200], ['two', .45, 900], ['two', .5, 900], ['nobody', .75, 200]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['go', .2, { e: 'shock', p: 'handsOnHead' }], ['nobody', .75, { e: 'ecstatic', p: 'cheer' }]], cpW: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['go', .2, { e: 'happy', m: { walk: 1 } }], ['two', .5, { e: 'happy', m: { walk: 1, lookX: -1 } }], ['nobody', .75, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }]] },
      extra: (lt) => { pill(0, 560, '➡ MAN UNITED', eb(P(lt, cue('go', .2), cue('go', .2) + .3)) * (1 - P(lt, cue('two', .45) - .1, cue('two', .45))), '#da291c', '#fff', 36); pill(0, 560, '+2 YEARS · ↩️ BACK', eb(P(lt, cue('two', .45), cue('two', .45) + .3)), '#1b458f', '#fff', 36); pill(0, 650, "UNITED: 🤷 DIDN'T NOTICE", eb(P(lt, cue('nobody', .75), cue('nobody', .75) + .3)), '#fff', OUT, 30); } },
    cp8: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { boss: { x: -220, scale: .95 }, finn: { x: 240, scale: .7 } },
      looks: { boss: [[null, 0, { shirt: '#2b2f4a', trim: '#2b2f4a', pants: '#2b2f4a', capColor: '#2b2f4a' }]] },
      acts: { boss: [[0, { e: 'tense', p: 'crossed' }], ['dance', .4, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }], ['lose', .7, { e: 'despair', p: 'idle', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lose', .7, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .7) ? 'FA CUP FINAL · 1–0' : 'LOST · AET', ''); pill(0, 470, '🕺 MANAGER DANCE', eb(P(lt, cue('dance', .4), cue('dance', .4) + .3)), '#fff', OUT, 30); pill(0, 560, '📱 STILL ON THE INTERNET', eb(P(lt, cue('net', .88), cue('net', .88) + .3)), '#1b458f', '#fff', 32); } },
    cp10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('LONDON 📍', x - 220, y - 30, 40, '#fff', 900); txt('BRIGHTON 🐦', x + 220, y - 30, 40, '#7fd8ff', 900); if (lt > cue('miles', .55)) { txt('⟵ 50 MILES ⟶', x, y + 50, 40, '#ffd400', 900); } }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -250, scale: .74 }, finn: { x: 220, scale: .74 } },
      acts: { realKid: [[0, { e: 'neutral', m: { lookX: 1 } }], ['friends', .35, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]], finn: [[0, { e: 'angry', p: 'crossed' }], ['hate', .88, { e: 'angry', p: 'crossed', m: { tremble: .4 } }]] },
      extra: (lt) => { bubble(-250, 820, 'WHY BRIGHTON? 🤔', eb(P(lt, cue('friends', .35), cue('friends', .35) + .3)), 0); pill(220, 860, '😤 JUST HATE THEM', eb(P(lt, cue('hate', .88), cue('hate', .88) + .3)), '#c4122e', '#fff', 30); } },
    cp16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .8 }, cpS: { x: 220, scale: .92 } },
      looks: { cpS: [['go', .25, { shirt: '#dc052d', stripes: null, trim: '#ffffff', pants: '#dc052d' }]] },
      move: { cpS: [[0, 220], ['go', .3, 220], ['buy', .6, 900]] },
      acts: { dad: [[0, { e: 'neutral' }], ['buy', .6, { e: 'angry', p: 'holdCashUp' }]], finn: [[0, { e: 'happy' }], ['go', .25, { e: 'despair', p: 'handsOnHead' }]], cpS: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['go', .3, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(100, 560, '➡ BAYERN MUNICH', eb(P(lt, cue('go', .25), cue('go', .25) + .3)), '#dc052d', '#fff', 34); pill(-200, 620, '🔥 GARDEN BONFIRE', eb(P(lt, cue('burn', .85), cue('burn', .85) + .3)), '#e8364f', '#fff', 28); },
      front: (lt, t) => { const k = eb(P(lt, cue('buy', .6), cue('buy', .6) + .3)); if (!k) return; ctx.save(); ctx.translate(-195, 870); ctx.scale(k, k); ctx.fillStyle = '#dc052d'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-70, -15); ctx.lineTo(-55, 5); ctx.lineTo(-40, -5); ctx.lineTo(-40, 50); ctx.lineTo(40, 50); ctx.lineTo(40, -5); ctx.lineTo(55, 5); ctx.lineTo(70, -15); ctx.lineTo(40, -40); ctx.lineTo(15, -40); ctx.quadraticCurveTo(0, -28, -15, -40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '900 30px Inter Display'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10', 0, 12); if (lt > cue('burn', .85)) for (let i = 0; i < 7; i++) { const ph = (t * 2 + i / 7) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = i % 2 ? '#ff8a1a' : '#ffd400'; ctx.beginPath(); ctx.ellipse(Math.sin(i * 3) * 40, 40 - ph * 120, 20 * (1 - ph) + 6, 32 * (1 - ph) + 8, 0, 0, 7); ctx.fill(); } ctx.restore(); } },
    cp17: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['letter', .7, { e: 'surprised', p: 'phone', propR: 'phone', m: { jump: 0 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['down', .85, { e: 'despair', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { scoreboard(lt < cue('win', .3) ? 'FA CUP FINAL vs CITY' : 'FA CUP: WON 🏆', ''); confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2) * (1 - P(lt, cue('letter', .7), cue('letter', .7) + .3)), ['#1b458f', '#c4122e', '#ffd400']); pill(0, 520, '+ BEAT LIVERPOOL 🛡️', eb(P(lt, cue('lfc', .5), cue('lfc', .5) + .3)), '#c8102e', '#fff', 34); pill(0, 610, '✉️ PAPERWORK', eb(P(lt, cue('letter', .7), cue('letter', .7) + .3)), '#fff', OUT, 34); pill(0, 430, '⬇️ MOVED DOWN A COMPETITION', eb(P(lt, cue('down', .85), cue('down', .85) + .3)), '#e8364f', '#fff', 30); } },
    cpthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['paper', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🏆 FINALLY WON SOMETHING', eb(P(lt, cue('won', .4), cue('won', .4) + .3)), '#1b458f', '#fff', 36); pill(0, 610, '📄 THE PAPERWORK WON TOO', eb(P(lt, cue('paper', .7), cue('paper', .7) + .3)), '#fff', OUT, 36); } },
    cpeagle: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR', m: { lookY: -1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf', m: { lookY: -1 } }], ['conf', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { const a = t * 1.2; eagle(Math.cos(a) * 320, 470 + Math.sin(a) * 60, .8, t, false); pill(0, 620, '🦅 A REAL EAGLE', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 710, '❤️💙 SOUTH LONDON', eb(P(lt, cue('south', .55), cue('south', .55) + .3)), '#1b458f', '#fff', 34); pill(0, 800, '(CONFUSED ABOUT EUROPE) 🤔', eb(P(lt, cue('conf', .85), cue('conf', .85) + .3)), '#e8364f', '#fff', 28); } }
  });

  // ---------- Roda JC ----------
  function headframe(x, y, t) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-30, -300); ctx.lineTo(30, -300); ctx.lineTo(90, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(70, -80); ctx.moveTo(-50, -170); ctx.lineTo(50, -170); ctx.moveTo(-75, -80); ctx.lineTo(50, -170); ctx.moveTo(75, -80); ctx.lineTo(-50, -170); ctx.stroke(); ctx.translate(0, -320); ctx.rotate(t * 1.5); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 46); ctx.stroke(); } ctx.restore(); }
  function borderSign(x, y) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 160); ctx.stroke(); ctx.fillStyle = '#1f4aa8'; ctx.beginPath(); ctx.roundRect(-130, -70, 260, 80, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(0, -46, 16, 0, 7); ctx.stroke(); txt('DEUTSCHLAND', 0, -14, 30, '#fff', 900); ctx.restore(); }
  CH.rdOwner = { skin: '#f0c19a', shirt: '#2b2f4a', trim: '#ffd400', pants: '#2b2f4a', shoes: '#111', hair: 'slick', hairColor: '#111', glasses: true, bw: 1.2, blinkPh: 1.1 };
  const AJAX = { shirt: '#ffffff', stripes: null, trim: '#d2122e', pants: '#ffffff' };
  Object.assign(SHOTS, {
    rd4: { set: 'flat', flat: (t) => { bgStadium(t, false); borderSign(930, 640); }, clubCrowd: true, age: 'AGE 4', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 200, scale: .58 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['half', .7, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]] },
      extra: (lt) => { pill(-60, 470, '📍 KERKRADE', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); pill(-60, 560, '🚶 GERMANY: A FEW MINUTES', eb(P(lt, cue('close', .4), cue('close', .4) + .3)), '#fff', OUT, 30); pill(-60, 650, '🚶🚶🚶 OVER THE BORDER', eb(P(lt, cue('half', .7), cue('half', .7) + .3)), '#111', '#ffd400', 30); } },
    rd6: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['RODA JC', 34, '#ffd400'], ['HALL OF FAME', 24, '#fff']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -270, scale: 1 }, finn: { x: 270, scale: .62 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['mil', .75, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { const k = eb(P(lt, cue('cups', .3), cue('cups', .3) + .3)); if (k) { ctx.save(); ctx.globalAlpha = k; trophy(-70, 860, .7, t, '1997'); trophy(80, 860, .7, t, '2000'); ctx.restore(); } pill(0, 520, '🏆 2 DUTCH CUPS', eb(P(lt, cue('cups', .3), cue('cups', .3) + .3)), '#ffd400', OUT, 36); pill(0, 610, '📅 LAST MILLENNIUM', eb(P(lt, cue('mil', .75), cue('mil', .75) + .3)), '#fff', OUT, 34); } },
    rd8: { set: 'flat', flat: (t) => { bgPark(t); headframe(820, 1160, t); }, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -260, scale: .95 }, finn: { x: 170, scale: .68 } },
      acts: { grandpa: [[0, { e: 'confident', p: 'pointR' }], ['closed', .5, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['dig', .7, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(-100, 470, '⛏️ THE MINES', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); pill(-100, 560, '🔒 CLOSED', eb(P(lt, cue('closed', .5), cue('closed', .5) + .3)), '#e8364f', '#fff', 34); pill(-100, 650, '📉 THE CLUB: STILL DIGGING', eb(P(lt, cue('dig', .7), cue('dig', .7) + .3)), '#111', '#ffd400', 30); } },
    rd10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('WORD OF THE DAY:', x, y - 80, 36, '#fff', 800); if (lt > cue('lic', .55)) txt('"LICENCE" ✅', x, y, 60, '#ffd400', 900); if (lt > cue('cl', .8)) txt('(CHAMPIONS LEAGUE: LATER)', x, y + 70, 30, '#ff8a8a', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .72 } },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['lic', .55, { e: 'focused', p: 'pointR' }]] },
      extra: (lt) => pill(0, 760, '💸 ALMOST BANKRUPT · AGAIN', eb(P(lt, .1, .4)), '#e8364f', '#fff', 32) },
    rd12: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .7, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['emmen', .4, { e: 'surprised', p: 'shrug' }], ['lose', .7, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { if (lt > cue('lose', .7)) rain(t); scoreboard(lt < cue('lose', .7) ? 'PLAY-OFF: EMMEN' : 'LOST ⬇️', ''); pill(0, 560, '😳 EMMEN?!', eb(P(lt, cue('emmen', .4), cue('emmen', .4) + .3)), '#fff', OUT, 36); pill(0, 470, '👋 BYE, EREDIVISIE', eb(P(lt, cue('bye', .85), cue('bye', .85) + .3)), '#e8364f', '#fff', 34); } },
    rd14: { set: 'flat', flat: bgCityNight, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { rdOwner: { x: 200, scale: 1 }, finn: { x: -240, scale: .8 } },
      move: { rdOwner: [[0, 200], ['later', .65, 200], ['later', .8, 900]] },
      acts: { rdOwner: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['prom', .35, { e: 'ecstatic', p: 'cheer' }], ['later', .65, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['later', .7, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]] },
      extra: (lt) => { bubble(200, 700, 'EREDIVISIE IN 2 YEARS! 🚀', eb(P(lt, cue('prom', .35), cue('prom', .35) + .3)) * (1 - P(lt, cue('later', .65), cue('later', .7))), 0); pill(0, 520, '⏳ 2 YEARS LATER…', eb(P(lt, cue('later', .65), cue('later', .65) + .3)), '#fff', OUT, 34); pill(0, 610, '🔍 MISSING: 1 OWNER', eb(P(lt, cue('find', .85), cue('find', .85) + .3)), '#ffd400', OUT, 34); } },
    rd16: { set: 'flat', flat: bgPark, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -300, scale: .82 }, finn: { x: 30, scale: .84 }, barcaKid: { x: 330, scale: .82 } },
      looks: { realKid: [[null, 0, AJAX]], barcaKid: [[null, 0, AJAX]] },
      acts: { realKid: [[0, { e: 'happy', p: 'cheer' }]], barcaKid: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['ajax', .4, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '⬇️ 2ND DIVISION · AGAIN', eb(P(lt, .1, .4)), '#e8364f', '#fff', 34); pill(0, 560, '⚪🔴 FRIENDS: "AJAX FANS"', eb(P(lt, cue('ajax', .4), cue('ajax', .4) + .3)), '#fff', OUT, 30); pill(0, 650, '📍 AMSTERDAM: NEVER BEEN', eb(P(lt, cue('never', .8), cue('never', .8) + .3)), '#ffd400', OUT, 30); } },
    rdthing: { set: 'flat', flat: (t) => { bgPark(t); headframe(820, 1160, t); }, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -60, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['dig', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(-60, 520, '⛏️ MINING TOWN', eb(P(lt, cue('mine', .4), cue('mine', .4) + .3)), '#ffd400', OUT, 38); pill(-60, 610, '📉 STILL DIGGING', eb(P(lt, cue('dig', .7), cue('dig', .7) + .3)), '#111', '#ffd400', 36); } },
    rdsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['wait', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '💛🖤 YELLOW & BLACK', eb(P(lt, .1, .4)), '#ffd400', OUT, 36); pill(0, 560, 'TOUGH · LOUD · LOYAL', eb(P(lt, cue('tough', .5), cue('tough', .5) + .3)), '#111', '#ffd400', 34); pill(0, 650, '⏳ STILL WAITING', eb(P(lt, cue('wait', .85), cue('wait', .85) + .3)), '#fff', OUT, 34); } }
  });

  // ---------- Wolves ----------
  function moon(x, y) { ctx.save(); ctx.fillStyle = '#fff4c2'; ctx.shadowColor = '#fff4c2'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(x, y, 70, 0, 7); ctx.fill(); ctx.restore(); }
  CH.wvA = { skin: '#d9a27a', shirt: '#fdb913', trim: '#231f20', number: '10', pants: '#231f20', shoes: '#111', hair: 'short', hairColor: '#2a1a10', bw: 1, blinkPh: .4 };
  CH.wvB = { skin: '#8a5a3c', shirt: '#fdb913', trim: '#231f20', number: '9', pants: '#231f20', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.05, blinkPh: 1.6 };
  const WOLFKIT = { shirt: '#fdb913', stripes: null, trim: '#231f20', pants: '#231f20' };
  Object.assign(SHOTS, {
    wv5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['1954', 32, '#fdb913'], ['"CHAMPIONS OF', 22, '#fff'], ['THE WORLD"', 22, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .6 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['check', .45, { e: 'focused', p: 'phone', propR: 'phone' }], ['friendly', .85, { e: 'smirk', p: 'phone', propR: 'phone' }]] },
      extra: (lt) => { bubble(-130, 760, 'CHAMPIONS OF THE WORLD! 🌍', eb(P(lt, .3, .6)), 0); pill(150, 520, '📰 (A NEWSPAPER SAID SO)', eb(P(lt, cue('paper', .6), cue('paper', .6) + .3)), '#fff', OUT, 30); pill(150, 610, '🤝 AFTER A FRIENDLY', eb(P(lt, cue('friendly', .85), cue('friendly', .85) + .3)), '#fdb913', OUT, 30); } },
    wv7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('1984 → 1986', x, y - 110, 34, '#fff', 800); [['DIVISION 1', 0], ['⬇️ DIVISION 2', .2], ['⬇️ DIVISION 3', .3], ['⬇️ DIVISION 4', .4]].forEach(([s, f], i) => { if (lt > cue('fell', .2) + f * 4) txt(s, x, y - 50 + i * 52, 42, i ? '#ff8a8a' : '#7dff9a', 900); }); }), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 250, scale: .64 } },
      acts: { dad: [[0, { e: 'neutral' }], ['dad', .65, { e: 'despair', p: 'crossed' }]], finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['dad', .65, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => pill(-250, 760, '🤐 NO COMMENT', eb(P(lt, cue('talk', .85), cue('talk', .85) + .3)), '#fff', OUT, 30) },
    wv9: { set: 'flat', flat: bgPark, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .7 }, realKid: { x: 250, scale: .7 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['argue', .55, { e: 'angry', p: 'crossed' }], ['orange', .85, { e: 'despair', p: 'shrug' }]], realKid: [[0, { e: 'happy' }], ['else', .3, { e: 'smirk', p: 'pointR', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-220, 520, '🟡 GOLD', eb(P(lt, .1, .4)) * (1 - P(lt, cue('orange', .85) - .1, cue('orange', .85))), '#fdb913', OUT, 40); pill(-220, 520, '🟠 ORANGE', eb(P(lt, cue('orange', .85), cue('orange', .85) + .3)), '#ff8a1a', OUT, 40); bubble(250, 780, 'ORANGE! 🍊', eb(P(lt, cue('else', .3), cue('else', .3) + .3)), 0); } },
    wv11: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['obri', .85, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['mgr', .3, { e: 'happy', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('mgr', .3), cue('mgr', .3) + .3), ['#fdb913', '#231f20', '#fdb913']); scoreboard('PROMOTED ⬆️', ''); pill(0, 470, 'PORTUGUESE MANAGER', eb(P(lt, cue('mgr', .3), cue('mgr', .3) + .3)), '#006600', '#fff', 32); pill(0, 560, '+ PLAYERS + AGENT', eb(P(lt, cue('agent', .6), cue('agent', .6) + .3)), '#d0021b', '#fff', 32); bubble(-60, 790, 'OBRIGADO! 🙏', eb(P(lt, cue('obri', .85), cue('obri', .85) + .3)), 0); } },
    wv13: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['EUROPA LEAGUE QF', 24, '#fff'], [lt < cue('late', .7) ? 'WOLVES 0–0 SEVILLA' : 'WOLVES 0–1 SEVILLA', 28, '#fdb913'], ['🏟️ NO FANS', 22, '#ff8a8a']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .7 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['empty', .4, { e: 'tense', p: 'pleading' }], ['late', .7, { e: 'despair', p: 'handsOnHead' }], ['cry', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { if (lt > cue('cry', .85)) tears(0, 840, t); pill(0, 880, '🔇 NOBODY HEARD YOU CRY', eb(P(lt, cue('cry', .85), cue('cry', .85) + .3)), '#fff', OUT, 30); } },
    wv15: { set: 'flat', flat: bgCar, age: 'AGE 15', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'neutral', m: { lookX: 1 } }], ['never', .6, { e: 'smirk' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['never', .6, { e: 'smirk', m: { lookX: -1 } }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '😤 RIVAL: WEST BROM', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 510, '📍 10 MILES AWAY', eb(P(lt, cue('miles', .3), cue('miles', .3) + .3)), '#fdb913', OUT, 32); pill(0, 600, '🚫 NEVER BEEN (ON PURPOSE)', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), '#e8364f', '#fff', 30); } },
    wv16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -320, scale: .82 }, wvA: { x: -40, scale: .92 }, wvB: { x: 150, scale: .95 }, boss: { x: 340, scale: .95 } },
      looks: { boss: [[null, 0, { shirt: '#231f20', trim: '#fdb913', pants: '#231f20', capColor: '#231f20' }]] },
      move: { wvA: [[0, -40], ['leave', .2, -40], ['next', .3, 900]], wvB: [[0, 150], ['next', .3, 150], ['mgr', .45, 900]], boss: [[0, 340], ['mgr', .45, 340], ['proj', .7, 900]] },
      acts: { finn: [[0, { e: 'happy' }], ['leave', .2, { e: 'shock', p: 'handsOnHead' }], ['proj', .8, { e: 'despair', p: 'shrug' }]], wvA: [[0, { e: 'happy' }], ['leave', .2, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], wvB: [[0, { e: 'happy' }], ['next', .3, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], boss: [[0, { e: 'neutral', p: 'crossed' }], ['mgr', .45, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 470, '✈️ 1… ✈️ 2… ✈️ MANAGER', eb(P(lt, cue('mgr', .45), cue('mgr', .45) + .3)), '#fff', OUT, 32); pill(0, 560, '📋 "A PROJECT"', eb(P(lt, cue('proj', .8), cue('proj', .8) + .3)), '#fdb913', OUT, 36); } },
    wvthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['now', .65, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 520, '🌍 CHAMPIONS OF THE WORLD', eb(P(lt, cue('champ', .4), cue('champ', .4) + .3)), '#fdb913', OUT, 36); pill(0, 610, '😅 NOW: BEAT WEST BROM', eb(P(lt, cue('now', .65), cue('now', .65) + .3)), '#fff', OUT, 36); } },
    wvhowl: { set: 'flat', flat: (t) => { bgStadium(t, true); moon(860, 260); }, clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      looks: { dad: [[null, 0, WOLFKIT]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { lookY: -1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { lookY: -1 } }], ['orange', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '🐺 AWOOOOO!', eb(P(lt, cue('howl', .4), cue('howl', .4) + .3)), '#fdb913', OUT, 40); pill(0, 560, '💛🖤 MOLINEUX', eb(P(lt, .1, .4)), '#231f20', '#fdb913', 34); pill(0, 650, "(IT'S GOLD.)", eb(P(lt, cue('orange', .85), cue('orange', .85) + .3)), '#fff', OUT, 34); } }
  });

  // ---------- RKC Waalwijk ----------
  function shoe(x, y, sc, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col || '#7a4a2a'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-50, -30); ctx.lineTo(-10, -30); ctx.quadraticCurveTo(0, -5, 45, 0); ctx.quadraticCurveTo(60, 5, 55, 20); ctx.lineTo(-50, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#222'; ctx.fillRect(-52, 14, 108, 8); ctx.restore(); }
  function thinIce(t) { bgMountain(t); ctx.save(); ctx.fillStyle = '#cfefff'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillRect(0, 1250, W, H - 1250); ctx.strokeStyle = '#5aa0c8'; ctx.lineWidth = 4; [[200, 1330, 340, 1420, 300, 1520], [700, 1300, 620, 1410, 760, 1500], [480, 1600, 560, 1700, 420, 1800]].forEach(([a, b, c, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.stroke(); }); ctx.restore(); }
  CH.rkDef = { skin: '#f0c19a', shirt: '#ffe600', trim: '#1a3fa0', number: '4', pants: '#1a3fa0', shoes: '#111', hair: 'short', hairColor: '#c08a3a', bw: 1.15, blinkPh: 1.9 };
  const W2 = { shirt: '#d0021b', stripes: '#1a3fa0', trim: '#ffffff', pants: '#1a3fa0' };
  Object.assign(SHOTS, {
    rk4: { set: 'flat', flat: bgPark, age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -330, scale: .6 }, finn: { x: -60, scale: .6 }, dad: { x: 260, scale: 1 } },
      acts: { realKid: [[0, { e: 'surprised', p: 'shrug', m: { lookX: 1 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['dad', .4, { e: 'neutral', m: { lookX: 1 } }], ['help', .8, { e: 'despair', p: 'shrug' }]], dad: [[0, { e: 'neutral', m: { lookX: -1 } }], ['dad', .4, { e: 'confident', p: 'pointR', m: { lookX: -1 } }]] },
      extra: (lt) => { bubble(-220, 820, "WHERE'S WAALWIJK? 🤔", eb(P(lt, .2, .5)), 0); bubble(260, 680, 'NEAR TILBURG! 👉', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)), 0); pill(0, 470, '🤷 STILL NO IDEA', eb(P(lt, cue('help', .8), cue('help', .8) + .3)), '#ffe600', OUT, 34); } },
    rk6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('R K C =', x, y - 80, 56, '#ffe600', 900); if (lt > cue('roman', .45)) { txt('ROMAN CATHOLIC', x, y - 5, 42, '#fff', 900); txt('COMBINATION', x, y + 45, 42, '#fff', 900); } if (lt > cue('still', .75)) txt('???', x, y + 105, 44, '#ff8a8a', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .64 } },
      acts: { finn: [[0, { e: 'focused', p: 'pointR' }], ['still', .75, { e: 'surprised', p: 'shrug' }]] } },
    rk8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .68 }, rkDef: { x: 200, scale: 1 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['lose', .6, { e: 'shock', p: 'handsOnHead' }]], rkDef: [[0, { e: 'confident', p: 'crossed' }], ['lose', .6, { e: 'shock', p: 'shrug', m: { tremble: .3 } }]] },
      extra: (lt, t) => { pill(0, 470, '👞 SHOE TOWN', eb(P(lt, .1, .4)), '#ffe600', OUT, 36); const k = P(lt, cue('lose', .6), cue('lose', .6) + .9); if (k > 0) shoe(200 + k * 260, 1330 - Math.sin(k * Math.PI) * 600, 1, k * 9, '#111'); pill(0, 560, '🥾 DEFENDERS: LOSING THEM', eb(P(lt, cue('lose', .6), cue('lose', .6) + .3)), '#1a3fa0', '#fff', 30); } },
    rk10: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['away', .8, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['away', .8, { e: 'tense', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 470, '🏟️ 7,000 PEOPLE', eb(P(lt, .1, .4)), '#ffe600', OUT, 36); pill(0, 560, '📢 AWAY END: LOUDER', eb(P(lt, cue('away', .8), cue('away', .8) + .3)), '#e8364f', '#fff', 34); } },
    rk12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .76 }, realKid: { x: 230, scale: .76 } },
      looks: { realKid: [[null, 0, W2]] },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['next', .7, { e: 'despair', p: 'idle', m: { jump: 0 } }]], realKid: [[0, { e: 'confident', p: 'crossed' }], ['win', .3, { e: 'despair', p: 'handsOnHead' }], ['next', .7, { e: 'smirk', p: 'pointR', m: { lookX: -1 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2) * (1 - P(lt, cue('next', .7), cue('next', .7) + .3)), ['#ffe600', '#1a3fa0', '#ffffff']); scoreboard(lt < cue('win', .3) ? 'DERBY DAY' : lt < cue('next', .7) ? 'DERBY: WON ✅' : 'TABLE: 18TH ⬇️', ''); pill(0, 470, '1 WEEK LATER…', eb(P(lt, cue('next', .7), cue('next', .7) + .3)), '#fff', OUT, 34); } },
    rk14: { set: 'flat', flat: bgCityNight, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['same', .8, { e: 'despair', p: 'handsOnHead', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['same', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('same', .8), cue('same', .8) + .2), ['#ffe600', '#1a3fa0', '#ffffff']); pill(0, 470, '✅ SURVIVED · LAST DAY', eb(P(lt, .1, .4)), '#ffe600', OUT, 36); pill(0, 560, '🎉 WHOLE TOWN PARTY', eb(P(lt, cue('celeb', .45), cue('celeb', .45) + .3)), '#1a3fa0', '#fff', 34); pill(0, 650, '🔁 NEXT SEASON: SAME', eb(P(lt, cue('same', .8), cue('same', .8) + .3)), '#e8364f', '#fff', 34); } },
    rk16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'despair' }], ['dad', .4, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['table', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); bubble(-230, 790, 'SMALL CLUB, BIG HEART ❤️', eb(P(lt, cue('dad', .4), cue('dad', .4) + .3)), 0); pill(0, 470, '❤️ HEART: FINE', eb(P(lt, cue('heart', .65), cue('heart', .65) + .3)), '#fff', OUT, 34); pill(0, 560, '📉 TABLE: NOT FINE', eb(P(lt, cue('table', .85), cue('table', .85) + .3)), '#e8364f', '#fff', 34); } },
    rkthing: { set: 'flat', flat: thinIce, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .9 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['ice', .7, { e: 'tense', p: 'pleading', m: { tremble: .5 } }]] },
      extra: (lt, t) => { if (lt < cue('ice', .7)) { shoe(-300, 700, 1.4, -.2, '#7a4a2a'); shoe(300, 760, 1.4, .2, '#111'); } pill(0, 470, '👞 SHOE TOWN', eb(P(lt, cue('shoes', .4), cue('shoes', .4) + .3)), '#ffe600', OUT, 38); pill(0, 560, '🧊 THIN ICE', eb(P(lt, cue('ice', .7), cue('ice', .7) + .3)), '#7fd8ff', OUT, 38); } },
    rksing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['nobody', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '💛💙 7,000 = 70,000', eb(P(lt, .2, .5)), '#ffe600', OUT, 36); pill(0, 560, 'LOUD · PROUD · BRABANT', eb(P(lt, cue('loud', .5), cue('loud', .5) + .3)), '#1a3fa0', '#fff', 34); pill(0, 650, '📍 (NOBODY ASKS)', eb(P(lt, cue('nobody', .85), cue('nobody', .85) + .3)), '#fff', OUT, 34); } }
  });

  // ---------- Brighton ----------
  function bgBeach(t) { const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#7fc6f5'); g.addColorStop(1, '#dff1ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(860, 230, 70, 0, 7); ctx.fill(); ctx.fillStyle = '#2b8fd6'; ctx.fillRect(0, 900, W, 330); ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 5; for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 960 + r * 70 + Math.sin(x / 60 + t * 2 + r) * 8; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#e8e2d0'; ctx.fillRect(560, 830, 520, 34); ctx.strokeRect(560, 830, 520, 34); for (let x = 590; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, 864); ctx.lineTo(x, 1000); ctx.stroke(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(820, 740, 160, 90, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0057b8'; ctx.beginPath(); ctx.moveTo(810, 745); ctx.lineTo(900, 690); ctx.lineTo(990, 745); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f1d9a0'; ctx.fillRect(0, 1230, W, H - 1230); ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(0, 1230); ctx.lineTo(W, 1230); ctx.stroke(); }
  function gull(x, y, sc, t, chips) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); const f = Math.sin(t * 12) * .6; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillStyle = '#9aa3ad'; [-1, 1].forEach(s => { ctx.save(); ctx.scale(s, 1); ctx.rotate(-f * .6); ctx.beginPath(); ctx.moveTo(10, -5); ctx.quadraticCurveTo(60, -50, 110, -20); ctx.quadraticCurveTo(60, -10, 10, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(34, -14, 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(40, -18, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.moveTo(50, -12); ctx.lineTo(74, -6); ctx.lineTo(50, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); if (chips) { ctx.fillStyle = '#ffd94a'; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(76, -4); ctx.rotate(-.4 + i * .25); ctx.fillRect(0, -3, 34, 7); ctx.strokeRect(0, -3, 34, 7); ctx.restore(); } } ctx.restore(); }
  function shirtIcon(x, y, k, col, stripe, stamp) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(-80, -20); ctx.lineTo(-60, 5); ctx.lineTo(-45, -5); ctx.lineTo(-45, 60); ctx.lineTo(45, 60); ctx.lineTo(45, -5); ctx.lineTo(60, 5); ctx.lineTo(80, -20); ctx.lineTo(40, -50); ctx.lineTo(15, -50); ctx.quadraticCurveTo(0, -36, -15, -50); ctx.closePath(); ctx.fill(); if (stripe) { ctx.save(); ctx.clip(); ctx.fillStyle = stripe; for (let i = -60; i < 80; i += 36) ctx.fillRect(i, -60, 16, 130); ctx.restore(); } ctx.stroke(); if (stamp) { ctx.rotate(-.25); ctx.strokeStyle = '#e8364f'; ctx.lineWidth = 6; ctx.strokeRect(-62, -20, 124, 44); txt(stamp, 0, 2, 32, '#e8364f', 900); } ctx.restore(); }
  CH.bhA = { skin: '#8a5a3c', shirt: '#0057b8', stripes: '#ffffff', trim: '#ffffff', number: '25', pants: '#0057b8', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: .6 };
  const CHELSEA = { shirt: '#034694', stripes: null, trim: '#ffffff', pants: '#034694' };
  Object.assign(SHOTS, {
    bh5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['1983 · CUP FINAL', 26, '#fff'], ['90th MINUTE', 30, '#ffd400']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'neutral' }], ['smith', .4, { e: 'ecstatic', p: 'cheer' }], ['didnt', .6, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['smith', .4, { e: 'ecstatic', p: 'cheer' }], ['didnt', .6, { e: 'shock' }], ['rel', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { bubble(-150, 760, 'AND SMITH MUST SCORE! ⚽', eb(P(lt, cue('smith', .4), cue('smith', .4) + .3)) * (1 - P(lt, cue('didnt', .6), cue('didnt', .6) + .2)), 0); pill(0, 560, "❌ HE DIDN'T", eb(P(lt, cue('didnt', .6), cue('didnt', .6) + .3)), '#e8364f', '#fff', 36); pill(0, 650, '⬇️ SAME SEASON: RELEGATED', eb(P(lt, cue('rel', .85), cue('rel', .85) + .3)), '#fff', OUT, 30); } },
    bh7: { set: 'flat', flat: bgCar, age: 'AGE 7', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { grandpa: [[0, { e: 'neutral', m: { lookX: 1 } }], ['sold', .4, { e: 'despair' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['sold', .4, { e: 'shock', m: { lookX: -1 } }], ['miles', .85, { e: 'despair' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '🏟️ STADIUM: SOLD', eb(P(lt, cue('sold', .4), cue('sold', .4) + .3)), '#e8364f', '#fff', 34); pill(0, 510, '📍 HOME GAMES: GILLINGHAM', eb(P(lt, cue('gill', .65), cue('gill', .65) + .3)), '#fff', OUT, 30); pill(0, 600, '🚗 70 MILES… EVERY "HOME" GAME', eb(P(lt, cue('miles', .85), cue('miles', .85) + .3)), '#0057b8', '#fff', 28); } },
    bh9: { set: 'flat', flat: bgBeach, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -60, scale: .72 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['steal', .4, { e: 'shock', p: 'handsOnHead' }], ['angry', .85, { e: 'angry', p: 'crossed', m: { tremble: .3 } }]] },
      extra: (lt, t) => { const k = P(lt, cue('steal', .4), cue('steal', .4) + 1.6); if (k > 0 && k < 1) gull(-500 + k * 1100, 700 + Math.sin(k * Math.PI) * 200, 1.1, t, k > .45); else if (k >= 1) gull(330, 520 + Math.sin(t * 2) * 15, 1, t, true); pill(-60, 470, '🍟 → 🐦', eb(P(lt, cue('steal', .4) + .6, cue('steal', .4) + .9)), '#fff', OUT, 40); pill(-60, 380, '(CLUB MASCOT)', eb(P(lt, cue('mascot', .65), cue('mascot', .65) + .3)), '#0057b8', '#fff', 32); pill(-60, 820, '😤 NOT ALLOWED TO BE ANGRY', eb(P(lt, cue('angry', .85), cue('angry', .85) + .3)), '#ffd400', OUT, 28); } },
    bh11: { set: 'flat', flat: bgAirport, age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -250, scale: .74 }, bhA: { x: 200, scale: .92 } },
      looks: { bhA: [['sold', .65, CHELSEA]] },
      move: { bhA: [[0, 200], ['sold', .7, 200], ['sold', .95, 900]] },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['buy', .4, { e: 'ecstatic', p: 'cheer' }], ['sold', .7, { e: 'shock', p: 'handsOnHead' }]], bhA: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['sold', .7, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { shirtIcon(-250, 760, .8 * eb(P(lt, cue('buy', .4), cue('buy', .4) + .3)), '#0057b8', '#ffffff', lt > cue('sold', .7) + .4 ? 'SOLD' : ''); pill(0, 470, '⭐ BRILLIANT YOUNG PLAYER', eb(P(lt, .2, .5)), '#0057b8', '#fff', 32); pill(0, 560, '➡ CHELSEA · £100M', eb(P(lt, cue('sold', .7), cue('sold', .7) + .3)), '#034694', '#fff', 34); } },
    bh13: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['CLUB SHOP', 30, '#fff'], ['🛒', 30, '#fff']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .76 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['sold1', .3, { e: 'shock', p: 'handsOnHead' }], ['sold2', .6, { e: 'despair', p: 'shrug' }], ['blank', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { shirtIcon(-300, 640, eb(P(lt, .1, .4)), '#0057b8', '#ffffff', lt > cue('sold1', .3) ? 'SOLD' : ''); shirtIcon(0, 640, eb(P(lt, cue('next', .45), cue('next', .45) + .3)), '#0057b8', '#ffffff', lt > cue('sold2', .6) ? 'SOLD' : ''); shirtIcon(300, 640, eb(P(lt, cue('blank', .85), cue('blank', .85) + .3)), '#0057b8', '#ffffff', ''); pill(300, 760, 'NO NAME ✅', eb(P(lt, cue('blank', .85), cue('blank', .85) + .3)), '#ffd400', OUT, 28); } },
    bh15: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .86 }, realKid: { x: 230, scale: .84 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['friends', .7, { e: 'angry', p: 'crossed', m: { jump: 0 } }]], realKid: [[0, { e: 'neutral' }], ['friends', .7, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('friends', .7), cue('friends', .7) + .3), ['#0057b8', '#ffffff', '#ffd400']); scoreboard('EUROPA LEAGUE ⭐', ''); bubble(230, 800, "ISN'T BRIGHTON A BEACH? 🏖️", eb(P(lt, cue('friends', .7), cue('friends', .7) + .3)), 0); } },
    bh16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('BRIGHTON 🐦', x - 220, y - 30, 40, '#7fd8ff', 900); txt('PALACE 🦅', x + 220, y - 30, 40, '#ff8a8a', 900); if (lt > cue('miles', .45)) txt('⟵ 50 MILES ⟶', x, y + 50, 40, '#ffd400', 900); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -250, scale: .84 }, realKid: { x: 250, scale: .84 } },
      looks: { realKid: [[null, 0, PAL]] },
      acts: { finn: [[0, { e: 'angry', p: 'crossed' }], ['palace', .8, { e: 'surprised', p: 'shrug' }]], realKid: [[0, { e: 'angry', p: 'crossed' }], ['palace', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => pill(0, 820, '🤷 NEITHER SIDE KNOWS WHY', eb(P(lt, cue('palace', .8), cue('palace', .8) + .3)), '#fff', OUT, 30) },
    bhthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['better', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 470, '💸 SELLS EVERY STAR', eb(P(lt, cue('sell', .4), cue('sell', .4) + .3)), '#e8364f', '#fff', 36); pill(0, 560, '📈 …AND GETS BETTER', eb(P(lt, cue('better', .7), cue('better', .7) + .3)), '#0057b8', '#fff', 36); } },
    bhamex: { set: 'flat', flat: bgBeach, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 160, scale: .9 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['pie', .7, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt, t) => { pill(0, 420, '☀️ THE AMEX · SEA AIR', eb(P(lt, .1, .4)), '#0057b8', '#fff', 34); pill(0, 510, '💙 BEST PLACE IN THE WORLD', eb(P(lt, cue('best', .5), cue('best', .5) + .3)), '#fff', OUT, 32); const k = P(lt, cue('pie', .7), cue('pie', .7) + 1.4); if (k > 0 && k < 1) gull(600 - k * 1200, 700 + Math.sin(k * Math.PI) * 150, 1.1, t, k > .5); pill(0, 600, '🥧 → 🐦', eb(P(lt, cue('pie', .7) + .6, cue('pie', .7) + .9)), '#ffd400', OUT, 38); } }
  });

  // ---------- Mamelodi Sundowns ----------
  function rugbyPosts(x, y) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x - 70, y); ctx.lineTo(x - 70, y - 300); ctx.moveTo(x + 70, y); ctx.lineTo(x + 70, y - 300); ctx.moveTo(x - 70, y - 110); ctx.lineTo(x + 70, y - 110); ctx.stroke(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  function vuvuzela(x, y, rot, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 8) * .05); ctx.fillStyle = '#ffd400'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(140, -24); ctx.lineTo(140, 24); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#00843d'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(150 + i * 18, -20 - i * 6); ctx.lineTo(150 + i * 18, 20 + i * 6); ctx.stroke(); } ctx.restore(); }
  const CHIEFS = { shirt: '#ffc20e', stripes: null, trim: '#111111', pants: '#111111' }, PIRATES = { shirt: '#111111', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  Object.assign(SHOTS, {
    ms4: { set: 'flat', flat: bgPark, age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .58 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .7 } }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['look', .45, { e: 'focused', m: { lookX: 1 } }], ['pta', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { bubble(-150, 760, "WE ARE THE BRAZILIANS! 🕺", eb(P(lt, .3, .6)), 0); pill(0, 470, '💛💙💚 YELLOW · BLUE · GREEN', eb(P(lt, cue('look', .45), cue('look', .45) + .3)), '#ffd400', OUT, 30); pill(0, 560, '📍 PRETORIA, SOUTH AFRICA', eb(P(lt, cue('pta', .8), cue('pta', .8) + .3)), '#fff', OUT, 32); } },
    ms6: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['LEAGUE TABLE', 26, '#fff'], ['1ST 🏆', 34, '#ffd400']])), age: 'AGE 6–8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 280, scale: .62 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['post', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { [['a6', .1, '6'], ['a7', .4, '7'], ['a8', .6, '8']].forEach(([c, f, s], i) => { const st = c === 'a6' ? .2 : cue(c, f); const k = eb(P(lt, st, st + .3)); if (k) { ctx.save(); ctx.globalAlpha = k; trophy(-330 + i * 160, 900, .6, t, 'AGE ' + s); ctx.restore(); } }); pill(-170, 600, '📦 TROPHY DELIVERY', eb(P(lt, cue('post', .85), cue('post', .85) + .3)), '#ffd400', OUT, 32); } },
    ms9: { set: 'flat', flat: bgPark, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -320, scale: .7 }, finn: { x: 0, scale: .7 }, barcaKid: { x: 320, scale: .7 } },
      looks: { realKid: [[null, 0, CHIEFS]], barcaKid: [[null, 0, PIRATES]] },
      acts: { realKid: [[0, { e: 'confident', p: 'cheer' }], ['plastic', .8, { e: 'smirk', p: 'pointR', m: { lookX: 1 } }]], barcaKid: [[0, { e: 'confident', p: 'cheer' }], ['plastic', .8, { e: 'smirk', p: 'pointR', m: { lookX: -1 } }]], finn: [[0, { e: 'happy' }], ['plastic', .8, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '💛 CHIEFS  ·  🏴‍☠️ PIRATES', eb(P(lt, .3, .6)), '#fff', OUT, 32); pill(0, 560, '👥 MILLIONS OF FANS', eb(P(lt, cue('mil', .55), cue('mil', .55) + .3)), '#111', '#ffd400', 32); bubble(0, 720, '"PLASTIC!" 🧴', eb(P(lt, cue('plastic', .8), cue('plastic', .8) + .3)), 0); } },
    ms11: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('AFRICAN CHAMPIONS LEAGUE', x, y - 110, 30, '#fff', 800); [['c1', '11'], ['c2', '12'], ['c3', '13']].forEach(([c, a], i) => { if (lt > cue(c, .1)) txt('AGE ' + a + ': SO CLOSE ❌', x, y - 45 + i * 55, 42, '#ff8a8a', 900); }); }), age: 'AGE 11–13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .72 } },
      acts: { finn: [[0, { e: 'tense', p: 'pleading' }], ['c1', .1, { e: 'despair', p: 'handsOnHead' }], ['c2', .1, { e: 'despair', p: 'idle' }], ['c3', .1, { e: 'despair', p: 'shrug' }], ['almost', .75, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => pill(0, 770, 'ALMOST · PRESQUE · QUASE · FAST · BIJNA', eb(P(lt, cue('almost', .75), cue('almost', .75) + .3)), '#ffd400', OUT, 24) },
    ms14: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['three', .5, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['four', .8, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['three', .5, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['four', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('three', .5), cue('three', .5) + .2) * (1 - P(lt, cue('four', .8), cue('four', .8) + .2)), ['#ffd400', '#00843d', '#1e40a0']); scoreboard(lt < cue('three', .5) ? 'vs DORTMUND' : lt < cue('four', .8) ? 'SUN 3–3 BVB' : 'SUN 3–4 BVB', ''); pill(0, 470, '🌎 CLUB WORLD CUP · USA', eb(P(lt, .1, .4)), '#fff', OUT, 32); } },
    ms15: { set: 'flat', flat: (t) => { bgStadium(t, false); rugbyPosts(170, 1250); rugbyPosts(910, 1250); }, clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .82 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['away', .7, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🏉 A RUGBY STADIUM', eb(P(lt, cue('rugby', .4), cue('rugby', .4) + .3)), '#1e40a0', '#fff', 34); pill(0, 560, '🙃 HOME = AWAY', eb(P(lt, cue('away', .7), cue('away', .7) + .3)), '#ffd400', OUT, 36); } },
    ms16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]], finn: [[0, { e: 'neutral', p: 'idle', ex: { eyeOpen: .6 } }], ['noteven', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { scoreboard('CHAMPIONS 🏆', ''); pill(0, 470, '👏 NOBODY CLAPS', eb(P(lt, cue('nobody', .5), cue('nobody', .5) + .3)), '#fff', OUT, 36); pill(0, 560, '😐 NOT EVEN YOU', eb(P(lt, cue('noteven', .85), cue('noteven', .85) + .3)), '#ffd400', OUT, 34); } },
    msthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['credit', .7, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '🏆 WIN EVERYTHING AT HOME', eb(P(lt, cue('win', .4), cue('win', .4) + .3)), '#ffd400', OUT, 34); pill(0, 560, '🙄 CREDIT: 0', eb(P(lt, cue('credit', .7), cue('credit', .7) + .3)), '#fff', OUT, 36); } },
    msdance: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: 1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: 1 } }], ['ninety', .85, { e: 'smirk', p: 'shrug', m: { dance: 0 } }]] },
      extra: (lt, t) => { if (lt > cue('vuv', .3)) { vuvuzela(-480, 640, -.3, t); vuvuzela(480, 640, Math.PI + .3, t); } pill(0, 400, '💛 THE STANDS DANCE', eb(P(lt, .1, .4)), '#ffd400', OUT, 34); pill(0, 490, '📯 VUVUZELAS', eb(P(lt, cue('vuv', .3), cue('vuv', .3) + .3)), '#00843d', '#fff', 34); pill(0, 580, '🌴 PRETORIA = RIO', eb(P(lt, cue('rio', .55), cue('rio', .55) + .3)), '#1e40a0', '#fff', 34); pill(0, 670, '⏱️ (90 MINUTES)', eb(P(lt, cue('ninety', .85), cue('ninety', .85) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Leicester City ----------
  function crown(x, y, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = '#ffd400'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-50, 30); ctx.lineTo(-55, -25); ctx.lineTo(-25, 5); ctx.lineTo(0, -35); ctx.lineTo(25, 5); ctx.lineTo(55, -25); ctx.lineTo(50, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8364f'; [-30, 0, 30].forEach(a => { ctx.beginPath(); ctx.arc(a, 16, 6, 0, 7); ctx.fill(); }); ctx.restore(); }
  function carPark(t) { bgCityNight(t); ctx.save(); ctx.fillStyle = '#4a4f5e'; ctx.fillRect(0, 1180, W, H - 1180); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; for (let x = 60; x < W; x += 190) { ctx.beginPath(); ctx.moveTo(x, 1200); ctx.lineTo(x - 40, 1420); ctx.stroke(); } ctx.fillStyle = '#1f6fe0'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(860, 820, 130, 130, 18); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(925, 950); ctx.lineTo(925, 1180); ctx.stroke(); txt('P', 925, 890, 90, '#fff', 900); ctx.restore(); }
  function crispBag(x, y, sc, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = '#e8364f'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-70, -100); ctx.lineTo(70, -100); ctx.quadraticCurveTo(85, 0, 70, 100); ctx.lineTo(-70, 100); ctx.quadraticCurveTo(-85, 0, -70, -100); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 34, 0, 0, 7); ctx.fill(); ctx.stroke(); txt('CRISPS', 0, 4, 22, OUT, 900); ctx.restore(); }
  CH.leiV = { skin: '#f0c19a', shirt: '#003090', trim: '#ffffff', number: '9', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#8a8a8a', stubble: true, bw: 1, blinkPh: 1.2 };
  CH.leiD = { skin: '#c98d63', shirt: '#003090', trim: '#fdbe11', number: '5', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1.2, blinkPh: .8 };
  Object.assign(SHOTS, {
    lei3: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 3', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .5 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['every', .85, { e: 'confident', p: 'hips', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#003090', '#ffffff', '#fdbe11']); scoreboard('CHAMPIONS 🏆', ''); pill(0, 470, '🎲 ODDS: 5000–1', eb(P(lt, cue('odds', .45), cue('odds', .45) + .3)), '#fdbe11', OUT, 36); pill(0, 560, '📅 EVERY YEAR, RIGHT?', eb(P(lt, cue('every', .85), cue('every', .85) + .3)), '#fff', OUT, 32); } },
    lei4: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CHAMPIONS?', 30, '#fff'], [lt < cue('a5', .5) ? 'AGE 4: ❌' : 'AGE 5: ❌', 34, '#ff8a8a']])), age: 'AGE 4–5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .56 } },
      acts: { finn: [[0, { e: 'surprised', p: 'shrug' }], ['a5', .5, { e: 'despair', p: 'idle' }]] } },
    lei6: { set: 'flat', flat: carPark, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -200, scale: .62 } },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['unl', .7, { e: 'smirk', p: 'pointR' }]] },
      extra: (lt) => { crown(180, 1280, 1.2 * eb(P(lt, .3, .6))); pill(0, 470, '👑 A KING. UNDER A CAR PARK.', eb(P(lt, .3, .6)), '#fdbe11', OUT, 32); pill(0, 560, '🥈 2ND MOST UNLIKELY THING', eb(P(lt, cue('unl', .7), cue('unl', .7) + .3)), '#fff', OUT, 30); } },
    lei8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8–10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer' }], ['a10', .65, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['a10', .65, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { const rel = lt > cue('a10', .65); if (rel) rain(t); else confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2), ['#003090', '#ffffff', '#fdbe11']); scoreboard(lt < cue('win', .3) ? 'FA CUP FINAL' : rel ? 'RELEGATED ⬇️' : 'FA CUP WON 🏆', ''); if (lt > cue('cry', .4)) tears(-230, 830, t); pill(0, 470, rel ? '😭 DAD CRIES AGAIN' : '😭 DAD CRIES', eb(P(lt, cue(rel ? 'cry2' : 'cry', rel ? .85 : .4), cue(rel ? 'cry2' : 'cry', rel ? .85 : .4) + .3)), '#fff', OUT, 32); } },
    lei11: { set: 'flat', flat: bgCityNight, age: 'AGE 11–12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .76 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['a12', .6, { e: 'despair', p: 'handsOnHead', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['a12', .6, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('a12', .6), cue('a12', .6) + .2), ['#003090', '#ffffff', '#fdbe11']); pill(0, 470, 'AGE 11: PROMOTED ⬆️', eb(P(lt, .1, .4)), '#003090', '#fff', 36); pill(0, 560, 'AGE 12: RELEGATED ⬇️', eb(P(lt, cue('a12', .6), cue('a12', .6) + .3)), '#e8364f', '#fff', 36); } },
    lei12: { set: 'flat', flat: bgAirport, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -250, scale: .78 }, leiV: { x: 200, scale: .95 } },
      move: { leiV: [[0, 200], ['check', .35, 200], ['check', .5, 900]] },
      acts: { finn: [[0, { e: 'despair', p: 'pleading' }], ['check', .5, { e: 'focused', p: 'phone', propR: 'phone' }], ['nobody', .85, { e: 'surprised', p: 'phone', propR: 'phone' }]], leiV: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['check', .35, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 470, '💙 13 YEARS · THANK YOU', eb(P(lt, .1, .4)), '#003090', '#fff', 34); pill(0, 560, '📋 SQUAD: ??? ??? ???', eb(P(lt, cue('nobody', .85), cue('nobody', .85) + .3)), '#fff', OUT, 32); } },
    lei15: { set: 'flat', flat: bgPark, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .84 }, leiD: { x: 220, scale: 1 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['crumb', .7, { e: 'despair', p: 'handsOnHead' }]], leiD: [[0, { e: 'confident', p: 'crossed' }], ['crumb', .7, { e: 'shock', p: 'shrug', m: { tremble: .6 } }]] },
      extra: (lt, t) => { crispBag(0, 760, eb(P(lt, .2, .5)), Math.sin(t * 2) * .1); pill(0, 470, '🥔 FAMOUS CRISPS', eb(P(lt, .2, .5)), '#fdbe11', OUT, 34); pill(0, 560, '🧱 DEFENCE: CRUMBLING', eb(P(lt, cue('crumb', .7), cue('crumb', .7) + .3)), '#e8364f', '#fff', 28); } },
    leithing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['poss', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '✨ DID THE IMPOSSIBLE', eb(P(lt, cue('imp', .4), cue('imp', .4) + .3)), '#003090', '#fff', 36); pill(0, 560, '😩 NOW: THE POSSIBLE', eb(P(lt, cue('poss', .7), cue('poss', .7) + .3)), '#fff', OUT, 36); } },
    leipub: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['2016', 40, '#fdbe11'], ['🏆 CHAMPIONS', 26, '#fff']])), captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .5 } }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['got', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 560, '🍺🎶 STILL SINGING ABOUT 2016', eb(P(lt, .3, .6)), '#003090', '#fff', 30); pill(0, 650, '💙 RIGHT TO', eb(P(lt, cue('right', .6), cue('right', .6) + .3)), '#fdbe11', OUT, 34); pill(0, 740, "(IT'S ALL WE'VE GOT)", eb(P(lt, cue('got', .85), cue('got', .85) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Genoa ----------
  function stumps(x, y) { ctx.save(); ctx.fillStyle = '#f1d9a0'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; [-30, 0, 30].forEach(d => { ctx.beginPath(); ctx.roundRect(x + d - 7, y - 170, 14, 170, 5); ctx.fill(); ctx.stroke(); }); ctx.fillRect(x - 40, y - 182, 80, 10); ctx.strokeRect(x - 40, y - 182, 80, 10); ctx.restore(); }
  CH.gnEng = { skin: '#f0c19a', shirt: '#ffffff', trim: '#a2182b', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#7a4a20', mustache: true, bw: 1.05, blinkPh: 2.2 };
  const SAMP = { shirt: '#1b5faa', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  Object.assign(SHOTS, {
    gn4: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['LAST TITLE:', 26, '#fff'], ['1924 🏆', 40, '#ffd400']])), age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -300, scale: 1 }, finn: { x: 0, scale: .58 }, grandpa: { x: 300, scale: .95 } },
      acts: { dad: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['yr', .5, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['ask', .3, { e: 'focused', m: { lookX: -1 } }], ['gp', .8, { e: 'surprised', m: { lookX: 1 } }]], grandpa: [[0, { e: 'happy' }], ['gp', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { bubble(-220, 760, 'OLDEST CLUB IN ITALY! 🇮🇹', eb(P(lt, .3, .6)), 0); pill(300, 880, '👴 NOT EVEN BORN', eb(P(lt, cue('gp', .8), cue('gp', .8) + .3)), '#fff', OUT, 26); } },
    gn6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('10 TITLES = ⭐ ON THE SHIRT', x, y - 100, 32, '#fff', 800); const n = Math.min(9, Math.floor(P(lt, cue('nine', .3), cue('nine', .3) + .8) * 9.99)); for (let i = 0; i < 10; i++) txt(i < n ? '★' : '☆', x - 270 + i * 60, y - 10, 54, i < n ? '#ffd400' : (i === 9 ? '#ff8a8a' : '#556'), 900); if (lt > cue('hund', .7)) txt('SINCE 1924…', x, y + 70, 40, '#ff8a8a', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .64 } },
      acts: { finn: [[0, { e: 'focused', p: 'pointR' }], ['nine', .3, { e: 'happy' }], ['hund', .7, { e: 'despair', p: 'shrug' }]] } },
    gn8: { set: 'flat', flat: (t) => { bgPark(t); stumps(860, 1250); }, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { gnEng: { x: -240, scale: 1 }, finn: { x: 120, scale: .66 } },
      acts: { gnEng: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['cricket', .45, { e: 'happy', p: 'pointR' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['sure', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🇬🇧 FOUNDED 1893 BY ENGLISHMEN', eb(P(lt, .1, .4)), '#fff', OUT, 30); pill(0, 560, '🏏 …FOR CRICKET', eb(P(lt, cue('cricket', .45), cue('cricket', .45) + .3)), '#a2182b', '#fff', 34); pill(0, 650, '⚽ STILL A WORK IN PROGRESS', eb(P(lt, cue('sure', .8), cue('sure', .8) + .3)), '#0d1e4c', '#fff', 30); } },
    gn10: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .74 }, realKid: { x: 230, scale: .74 } },
      looks: { realKid: [[null, 0, SAMP]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['hate', .8, { e: 'angry', p: 'crossed', m: { lookX: 1 } }]], realKid: [[0, { e: 'confident', p: 'cheer' }], ['hate', .8, { e: 'angry', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard('DERBY DAY ⚔️', ''); pill(0, 470, '🏟️ SAME STADIUM', eb(P(lt, cue('share', .35), cue('share', .35) + .3)), '#fff', OUT, 34); pill(0, 560, '🪑 SAME SEATS', eb(P(lt, cue('seats', .6), cue('seats', .6) + .3)), '#fff', OUT, 32); pill(0, 380, '😤 PURE HATE', eb(P(lt, cue('hate', .8), cue('hate', .8) + .3)), '#e8364f', '#fff', 36); } },
    gn12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'despair' }], ['pesto', .45, { e: 'happy', p: 'pointR' }], ['anx', .8, { e: 'tense', p: 'pleading', m: { tremble: .5 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 470, '🌿 PESTO', eb(P(lt, cue('pesto', .45), cue('pesto', .45) + .3)), '#2fbf71', '#fff', 34); pill(0, 560, '⛵ COLUMBUS', eb(P(lt, cue('col', .6), cue('col', .6) + .3)), '#fff', OUT, 34); pill(0, 380, '😰 YOUR CLUB: ANXIETY', eb(P(lt, cue('anx', .8), cue('anx', .8) + .3)), '#a2182b', '#fff', 34); } },
    gn13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .78 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['worry', .8, { e: 'tense', p: 'pleading', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('worry', .8), cue('worry', .8) + .3), ['#a2182b', '#0d1e4c', '#ffffff']); scoreboard('PROMOTED ⬆️', ''); pill(0, 470, '🎶 GRADINATA NORD', eb(P(lt, cue('north', .5), cue('north', .5) + .3)), '#a2182b', '#fff', 34); pill(0, 380, '😰 NEXT YEAR…', eb(P(lt, cue('worry', .8), cue('worry', .8) + .3)), '#fff', OUT, 34); } },
    gn15: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['SAMPDORIA', 30, '#7fb8ff'], ['⬇️ SERIE C?', 34, '#ff8a8a']])), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .82 } },
      acts: { finn: [[0, { e: 'surprised', m: { lookY: -1 } }], ['dont', .45, { e: 'neutral', p: 'crossed' }], ['loud', .8, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { dance: .7 } }]] },
      extra: (lt) => { pill(0, 560, "😐 YOU DON'T CELEBRATE", eb(P(lt, cue('dont', .45), cue('dont', .45) + .3)), '#fff', OUT, 30); pill(0, 650, '🤫 (NOT OUT LOUD)', eb(P(lt, cue('loud', .8), cue('loud', .8) + .3)), '#a2182b', '#fff', 32); } },
    gnthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['tenth', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🥇 THE FIRST · 1893', eb(P(lt, cue('first', .4), cue('first', .4) + .3)), '#a2182b', '#fff', 36); pill(0, 560, '⏳ STILL WAITING FOR No. 10', eb(P(lt, cue('tenth', .7), cue('tenth', .7) + .3)), '#0d1e4c', '#fff', 32); } },
    gnsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['patient', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '❤️💙 GRADINATA NORD', eb(P(lt, .2, .5)), '#a2182b', '#fff', 34); pill(0, 470, '💘 OLDEST LOVE IN ITALY', eb(P(lt, cue('older', .5), cue('older', .5) + .3)), '#fff', OUT, 34); pill(0, 560, '⏳ (AND MOST PATIENT)', eb(P(lt, cue('patient', .85), cue('patient', .85) + .3)), '#0d1e4c', '#fff', 32); } }
  });

  // ---------- Sunderland ----------
  function tvCamera(x, y, t) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, 260); ctx.moveTo(0, 0); ctx.lineTo(60, 260); ctx.moveTo(0, 0); ctx.lineTo(0, 260); ctx.stroke(); ctx.fillStyle = '#2b2f4a'; ctx.beginPath(); ctx.roundRect(-80, -80, 140, 80, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#556'; ctx.beginPath(); ctx.roundRect(60, -64, 50, 48, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = Math.sin(t * 6) > 0 ? '#ff3b3b' : '#661111'; ctx.beginPath(); ctx.arc(-55, -60, 9, 0, 7); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    snd4: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 4–6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .58 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['easy', .85, { e: 'confident', p: 'hips', m: { jump: 0 } }]] },
      extra: (lt, t) => { const n = lt > cue('w3', .5) ? 3 : lt > cue('w2', .3) ? 2 : 1; scoreboard('DERBY WINS: ' + n, ''); confetti2d(t, .7, ['#eb172b', '#ffffff', '#111111']); pill(0, 470, '⚽ EASY GAME', eb(P(lt, cue('easy', .85), cue('easy', .85) + .3)), '#fff', OUT, 34); } },
    snd8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('PREMIER LEAGUE', x, y - 90, 44, '#7dff9a', 900); if (lt > cue('r1', .1)) txt('⬇️ CHAMPIONSHIP', x, y - 20, 44, '#ff8a8a', 900); if (lt > cue('r2', .4)) txt('⬇️ LEAGUE ONE', x, y + 50, 44, '#ff8a8a', 900); }), age: 'AGE 8–9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .68 } },
      acts: { finn: [[0, { e: 'neutral' }], ['r1', .1, { e: 'despair', p: 'handsOnHead' }], ['two', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(0, 770, '📉 2 DIVISIONS · 2 YEARS', eb(P(lt, cue('two', .8), cue('two', .8) + .3)), '#e8364f', '#fff', 32) },
    snd9: { set: 'flat', flat: bgPark, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -60, scale: .7 } },
      acts: { finn: [[0, { e: 'surprised', m: { lookX: 1 } }], ['world', .45, { e: 'despair', p: 'handsOnHead' }], ['net', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { tvCamera(300, 1080, t); pill(0, 470, '🎥 CAMERA CREW', eb(P(lt, .1, .4)), '#fff', OUT, 34); pill(0, 560, '🌍 THE WHOLE WORLD WATCHES', eb(P(lt, cue('world', .45), cue('world', .45) + .3)), '#eb172b', '#fff', 30); pill(0, 650, '📺 STREAMING NOW', eb(P(lt, cue('net', .8), cue('net', .8) + .3)), '#111', '#fff', 32); } },
    snd10: { set: 'flat', flat: bgCar, age: 'AGE 10', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'focused', m: { lookX: 1 } }], ['map', .5, { e: 'surprised' }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['gp', .7, { e: 'smirk' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '⬇️ LEAGUE ONE AWAY DAY', eb(P(lt, .1, .4)), '#fff', OUT, 32); pill(0, 510, '🗺️ WHERE ARE WE?', eb(P(lt, cue('map', .5), cue('map', .5) + .3)), '#ffd400', OUT, 32); pill(0, 600, '👴 "FA CUP 1973!"', eb(P(lt, cue('gp', .7), cue('gp', .7) + .3)), '#eb172b', '#fff', 32); } },
    snd10b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 10–11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lost', .3, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['lost', .3, { e: 'despair', p: 'idle' }], ['s2', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { if (lt > cue('lost', .3)) rain(t); scoreboard(lt < cue('lost', .3) ? 'PLAY-OFF FINAL' : 'LOST ✗', ''); pill(0, 470, '📍 STILL LEAGUE ONE', eb(P(lt, cue('a11', .55), cue('a11', .55) + .3)), '#fff', OUT, 34); pill(0, 380, '🎬 SEASON 2', eb(P(lt, cue('s2', .85), cue('s2', .85) + .3)), '#111', '#fff', 36); } },
    snd13: { set: 'flat', flat: bgCityNight, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['div', .8, { e: 'smirk', p: 'shrug', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['div', .8, { e: 'smirk', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('div', .8), cue('div', .8) + .3), ['#eb172b', '#ffffff', '#111111']); pill(0, 470, '⬆️ PROMOTED!', eb(P(lt, .1, .4)), '#eb172b', '#fff', 38); pill(0, 560, '🔁 BACK TO THE CHAMPIONSHIP', eb(P(lt, cue('back', .55), cue('back', .55) + .3)), '#fff', OUT, 30); pill(0, 650, '(WHERE IT ALL WENT WRONG)', eb(P(lt, cue('div', .8), cue('div', .8) + .3)), '#111', '#fff', 28); } },
    snd16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['last', .4, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dad', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]], finn: [[0, { e: 'tense', p: 'pleading' }], ['last', .4, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('last', .4), cue('last', .4) + .2), ['#eb172b', '#ffffff', '#ffd400']); scoreboard(lt < cue('last', .4) ? 'PLAY-OFF FINAL' : 'PROMOTED ⬆️', ''); if (lt > cue('dad', .8)) tears(-230, 830, t); pill(0, 470, '⏱️ LAST-MINUTE WINNER', eb(P(lt, cue('last', .4), cue('last', .4) + .3)), '#ffd400', OUT, 34); pill(0, 560, '😭 DAD: 7 DAYS OF TEARS', eb(P(lt, cue('dad', .8), cue('dad', .8) + .3)), '#fff', OUT, 32); } },
    sndthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['film', .7, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { pill(0, 470, '📉 FELL FURTHER THAN ANYONE', eb(P(lt, cue('fell', .4), cue('fell', .4) + .3)), '#e8364f', '#fff', 32); pill(0, 560, '🎥 …ALL ON CAMERA', eb(P(lt, cue('film', .7), cue('film', .7) + .3)), '#fff', OUT, 34); } },
    sndlight: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['nufc', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🔴⚪ STADIUM OF LIGHT', eb(P(lt, .1, .4)), '#eb172b', '#fff', 34); pill(0, 470, '🔊 LOUDEST IN ENGLAND', eb(P(lt, cue('loud', .5), cue('loud', .5) + .3)), '#fff', OUT, 34); pill(0, 560, '(NEWCASTLE: 🙈)', eb(P(lt, cue('nufc', .85), cue('nufc', .85) + .3)), '#111', '#fff', 32); } }
  });

  // ---------- Dinamo Bucuresti ----------
  function sirens(t) { ctx.save(); for (let i = 0; i < 6; i++) { const on = Math.sin(t * 10 + i) > 0; ctx.fillStyle = on ? (i % 2 ? '#ff3b3b' : '#3b7bff') : 'rgba(0,0,0,0)'; ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(90 + i * 180, 520 + (i % 2) * 30, 26, 0, 7); ctx.fill(); } ctx.restore(); }
  function ghostStadium(x, y, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([16, 12]); ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 260, 90, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - 60, 260, 90, 0, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 260, y); ctx.lineTo(x - 260, y - 60); ctx.moveTo(x + 260, y); ctx.lineTo(x + 260, y - 60); ctx.stroke(); ctx.restore(); }
  const STEAUA = { shirt: '#1d4fa0', stripes: null, trim: '#e8364f', pants: '#1d4fa0' };
  Object.assign(SHOTS, {
    dbc4: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['TITLES: 18 🏆', 30, '#fff'], ['LAST: 2007', 30, '#ff8a8a']])), age: 'AGE 4', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .58 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }], ['yr', .7, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['ask', .5, { e: 'focused', m: { lookX: -1 } }], ['born', .88, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { const k = eb(P(lt, cue('eighteen', .3), cue('eighteen', .3) + .3)); if (k) { ctx.save(); ctx.globalAlpha = k; trophy(-60, 900, .55, t, '×18'); ctx.restore(); } pill(0, 660, '👶 BEFORE YOU WERE BORN', eb(P(lt, cue('born', .88), cue('born', .88) + .3)), '#d1121b', '#fff', 32); } },
    dbc6: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['1984 · SEMI-FINAL', 26, '#fff'], ['vs LIVERPOOL', 30, '#ff8a8a']])), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .62 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['lfc', .4, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['sunday', .85, { e: 'neutral', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { bubble(-150, 760, 'EUROPEAN CUP SEMI-FINAL! 🏆', eb(P(lt, .3, .6)), 0); pill(0, 660, '📅 EVERY. SINGLE. SUNDAY.', eb(P(lt, cue('sunday', .85), cue('sunday', .85) + .3)), '#fff', OUT, 32); } },
    dbc7: { set: 'flat', flat: (t) => { bgStadium(t, true); sirens(t); }, clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -300, scale: 1 }, finn: { x: 0, scale: .64 }, realKid: { x: 300, scale: .66 } },
      looks: { realKid: [[null, 0, STEAUA]] },
      acts: { dad: [[0, { e: 'tense', p: 'crossed', ex: { eyeOpen: .5 }, m: { tremble: .3 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], realKid: [[0, { e: 'angry', p: 'crossed', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard('ETERNAL DERBY', ''); pill(0, 470, '😵 DAD: 3 DAYS NO SLEEP', eb(P(lt, cue('sleep', .5), cue('sleep', .5) + .3)), '#fff', OUT, 32); pill(0, 380, '🚓 NEITHER HAS THE POLICE', eb(P(lt, cue('police', .85), cue('police', .85) + .3)), '#1d4fa0', '#fff', 30); } },
    dbc8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🏟️ NEW STADIUM', x, y - 100, 40, '#fff', 900); [['a8', 0, 'AGE 8: ANNOUNCED'], ['a10', .1, 'AGE 10: ANNOUNCED'], ['a12', .1, 'AGE 12: ANNOUNCED']].forEach(([c, f, s], i) => { if (c === 'a8' ? lt > .4 : lt > cue(c, f)) txt(s, x, y - 35 + i * 52, 38, '#ffd400', 900); }); }), age: 'AGE 8–12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .7 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['a10', .1, { e: 'neutral' }], ['a12', .1, { e: 'despair', p: 'shrug' }], ['inv', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { ghostStadium(0, 800, eb(P(lt, cue('inv', .85), cue('inv', .85) + .3))); pill(0, 680, '👻 THE INVISIBLE STADIUM', eb(P(lt, cue('inv', .85), cue('inv', .85) + .3)), '#fff', OUT, 30); } },
    dbc13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['joke', .6, { e: 'happy', p: 'shrug' }], ['nobody', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['nobody', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 470, '❗ FIRST TIME IN HISTORY', eb(P(lt, cue('first', .35), cue('first', .35) + .3)), '#d1121b', '#fff', 32); bubble(-150, 790, "IT'S A JOKE 😅", eb(P(lt, cue('joke', .6), cue('joke', .6) + .3)), 0); pill(0, 380, '😐 NOBODY LAUGHS', eb(P(lt, cue('nobody', .85), cue('nobody', .85) + .3)), '#fff', OUT, 34); } },
    dbc14: { set: 'flat', flat: bgCityNight, age: 'AGE 14–15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .8 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['a15', .5, { e: 'tense', p: 'pleading', m: { dance: 0, tremble: .4 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['a15', .5, { e: 'tense', p: 'pleading', m: { jump: 0, tremble: .4 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('a15', .5), cue('a15', .5) + .2), ['#d1121b', '#ffffff', '#d1121b']); pill(0, 470, 'AGE 14: PROMOTED ⬆️', eb(P(lt, .1, .4)), '#d1121b', '#fff', 36); pill(0, 560, 'AGE 15: RELEGATION PLAY-OFF', eb(P(lt, cue('a15', .5), cue('a15', .5) + .3)), '#fff', OUT, 30); pill(0, 650, '💔 YOUR HEART: ✗', eb(P(lt, cue('heart', .85), cue('heart', .85) + .3)), '#e8364f', '#fff', 32); } },
    dbc16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['dad', .5, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['not', .75, { e: 'smirk', p: 'crossed' }], ['enjoy', .88, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]] },
      extra: (lt) => { scoreboard('NEAR TOP ⬆️', ''); bubble(-150, 790, 'THE GOOD OLD DAYS ARE BACK!', eb(P(lt, cue('dad', .5), cue('dad', .5) + .3)), 0); pill(0, 470, "(THEY'RE NOT)", eb(P(lt, cue('not', .75), cue('not', .75) + .3)), '#fff', OUT, 34); pill(0, 380, '🤫 LET HIM ENJOY IT', eb(P(lt, cue('enjoy', .88), cue('enjoy', .88) + .3)), '#d1121b', '#fff', 32); } },
    dbcthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['paper', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '📜 HUGE HISTORY', eb(P(lt, cue('hist', .4), cue('hist', .4) + .3)), '#d1121b', '#fff', 36); pill(0, 560, '📄 STADIUM: ON PAPER', eb(P(lt, cue('paper', .7), cue('paper', .7) + .3)), '#fff', OUT, 36); } },
    dbcsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['steaua', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🔴⚪ THE PELUZA', eb(P(lt, .2, .5)), '#d1121b', '#fff', 34); pill(0, 470, '🔊 LOUDEST IN ROMANIA', eb(P(lt, cue('loud', .5), cue('loud', .5) + .3)), '#fff', OUT, 34); pill(0, 560, '(STEAUA: "NO!")', eb(P(lt, cue('steaua', .8), cue('steaua', .8) + .3)), '#1d4fa0', '#fff', 32); } }
  });

  // ---------- Plymouth Argyle ----------
  function ship(x, y, sc, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.scale(sc, sc); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.lineTo(110, 60); ctx.lineTo(-120, 60); ctx.closePath(); ctx.fill(); ctx.stroke(); [-60, 40].forEach(mx => { ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, -200); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(mx - 60, -180); ctx.quadraticCurveTo(mx, -150, mx + 60, -180); ctx.lineTo(mx + 55, -40); ctx.quadraticCurveTo(mx, -20, mx - 55, -40); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.restore(); }
  CH.pymM = { skin: '#f0c19a', shirt: '#2b2f4a', trim: '#00553e', pants: '#2b2f4a', shoes: '#111', hair: 'buzz', hairColor: '#5a3a20', bw: 1.3, blinkPh: .5 };
  Object.assign(SHOTS, {
    pym2: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['BREAKING', 24, '#ff8a8a'], ['ADMINISTRATION ⚠️', 26, '#fff']])), age: 'AGE 2', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .44 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['dad', .7, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'happy' }], ['you', .45, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(220, 900, '👶 ???', eb(P(lt, cue('you', .45), cue('you', .45) + .3)), '#fff', OUT, 32); pill(-230, 720, '👨 ALSO ???', eb(P(lt, cue('dad', .7), cue('dad', .7) + .3)), '#fff', OUT, 32); } },
    pym5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('BIGGEST CITY IN ENGLAND', x, y - 80, 38, '#fff', 900); if (lt > cue('never', .5)) { txt('WITHOUT A', x, y - 20, 38, '#ff8a8a', 900); txt('TOP-FLIGHT CLUB', x, y + 35, 38, '#ff8a8a', 900); } }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { coach: { x: -280, scale: .95 }, finn: { x: 220, scale: .6 } },
      acts: { coach: [[0, { e: 'happy', p: 'pointR' }], ['fun', .8, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'focused' }], ['never', .5, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(-200, 720, '🎉 FUN FACT!', eb(P(lt, cue('fun', .8), cue('fun', .8) + .3)), '#ffd400', OUT, 34) },
    pym7: { set: 'flat', flat: bgCar, age: 'AGE 7', captionTop: 1650, cam: [[0, FC], [1, FC]], cast: { dad: { x: -150, scale: .5, y: 1380 }, finn: { x: 190, scale: .42, y: 1360 } },
      acts: { dad: [[0, { e: 'focused', m: { lookX: 1 } }], ['lose', .65, { e: 'despair' }]], finn: [[0, { e: 'ecstatic' }], ['hrs', .4, { e: 'neutral', ex: { eyeOpen: .6 } }], ['lose', .65, { e: 'despair' }]] },
      front: (lt) => { car(20, 1330); pill(0, 420, '🚌 TO CARLISLE', eb(P(lt, cue('carl', .25), cue('carl', .25) + .3)), '#00553e', '#fff', 34); pill(0, 510, '⏱️ 8 HOURS', eb(P(lt, cue('hrs', .4), cue('hrs', .4) + .3)), '#fff', OUT, 34); pill(0, 600, '❌ LOST', eb(P(lt, cue('lose', .65), cue('lose', .65) + .3)), '#e8364f', '#fff', 34); pill(0, 690, '🚌 8 HOURS BACK 😩', eb(P(lt, cue('back', .85), cue('back', .85) + .3)), '#ffd400', OUT, 32); } },
    pym9: { set: 'flat', flat: (t) => { bgBeach(t); }, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .7 } },
      acts: { finn: [[0, { e: 'happy', p: 'pointR' }], ['why', .6, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { ship(-20 + P(lt, .2, 5) * 220, 1010, .7, t); pill(0, 470, '⛵ MAYFLOWER · 1620', eb(P(lt, .3, .6)), '#fff', OUT, 34); pill(0, 380, '➡ AMERICA', eb(P(lt, cue('why', .3), cue('why', .3) + .3)), '#1f6fe0', '#fff', 32); pill(0, 560, '🤔 PROBABLY AN AWAY GAME', eb(P(lt, cue('away', .8), cue('away', .8) + .3)), '#00553e', '#fff', 30); } },
    pym11: { set: 'flat', flat: bgCityNight, age: 'AGE 11–14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 220, scale: .78 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['ticket', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#00553e', '#ffffff', '#111111']); pill(0, 380, 'AGE 11: PROMOTED ⬆️', eb(P(lt, .1, .4)), '#00553e', '#fff', 34); pill(0, 470, 'AGE 14: CHAMPIONS 🏆', eb(P(lt, cue('a14', .3), cue('a14', .3) + .3)), '#ffd400', OUT, 34); pill(0, 560, '🎟️ SEASON TICKET FOR LIFE', eb(P(lt, cue('ticket', .85), cue('ticket', .85) + .3)), '#fff', OUT, 30); } },
    pym15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .8 }, pymM: { x: 220, scale: 1 } },
      move: { pymM: [[0, 220], ['gone', .5, 220], ['gone', .8, 900]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['gone', .7, { e: 'shock', p: 'handsOnHead' }]], pymM: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['gone', .5, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 470, '🌟 A LEGEND AS MANAGER!', eb(P(lt, cue('legend', .3), cue('legend', .3) + .3)), '#ffd400', OUT, 32); pill(0, 380, '⏳ 6 MONTHS LATER… GONE', eb(P(lt, cue('gone', .6), cue('gone', .6) + .3)), '#fff', OUT, 32); } },
    pym16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['rel', .75, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['rel', .75, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { const rel = lt > cue('rel', .75); if (rel) rain(t); else confetti2d(t, 1, ['#00553e', '#ffffff', '#ffd400']); scoreboard(rel ? 'RELEGATED ⬇️' : 'ARGYLE 1–0 LFC', ''); pill(0, 470, '🏆 FA CUP GIANT-KILLING!', eb(P(lt, .2, .5)) * (1 - P(lt, cue('rel', .75) - .1, cue('rel', .75))), '#00553e', '#fff', 32); pill(0, 470, '📅 3 MONTHS LATER…', eb(P(lt, cue('rel', .75), cue('rel', .75) + .3)), '#fff', OUT, 34); } },
    pymthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['succ', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🗺️ FURTHEST FROM EVERYONE', eb(P(lt, cue('far', .4), cue('far', .4) + .3)), '#00553e', '#fff', 32); pill(0, 560, '🏆 …INCLUDING SUCCESS', eb(P(lt, cue('succ', .7), cue('succ', .7) + .3)), '#fff', OUT, 34); } },
    pympark: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['far', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '💚 HOME PARK', eb(P(lt, .2, .5)), '#00553e', '#fff', 36); pill(0, 470, '🎶 BEST PLACE IN THE COUNTRY', eb(P(lt, cue('best', .5), cue('best', .5) + .3)), '#fff', OUT, 30); pill(0, 560, '📍 (REALLY, REALLY FAR AWAY)', eb(P(lt, cue('far', .85), cue('far', .85) + .3)), '#ffd400', OUT, 28); } }
  });

  // ---------- Orlando Pirates ----------
  function skullFlag(x, y, t, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc || 1, sc || 1); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, -60); ctx.lineTo(-90, 240); ctx.stroke(); ctx.fillStyle = '#111'; ctx.beginPath(); for (let k = 0; k <= 16; k++) { const xx = -90 + k * 12, yy = -60 + Math.sin(t * 4 + k * .5) * 7; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } for (let k = 16; k >= 0; k--) { const xx = -90 + k * 12, yy = 60 + Math.sin(t * 4 + k * .5) * 7; ctx.lineTo(xx, yy); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -8, 22, 0, 7); ctx.fill(); ctx.fillRect(-6, 8, 24, 14); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-2, -10, 6, 0, 7); ctx.arc(14, -10, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-26, 26); ctx.lineTo(38, 46); ctx.moveTo(38, 26); ctx.lineTo(-26, 46); ctx.stroke(); ctx.restore(); }
  const CHIEFS2 = { shirt: '#ffc20e', stripes: null, trim: '#111111', pants: '#111111' }, SUNDOWNS = { shirt: '#ffd400', stripes: null, trim: '#00843d', pants: '#1e40a0' };
  Object.assign(SHOTS, {
    orp2: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 2–3', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .42 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'happy' }], ['rem', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#111111', '#ffffff', '#111111']); scoreboard(lt < cue('a3', .3) ? 'TREBLE 🏆🏆🏆' : 'TREBLE AGAIN!', ''); pill(0, 470, '🔁 BACK-TO-BACK TREBLES', eb(P(lt, cue('b2b', .55), cue('b2b', .55) + .3)), '#111', '#fff', 32); pill(230, 860, '👶 REMEMBERS: 0', eb(P(lt, cue('rem', .85), cue('rem', .85) + .3)), '#fff', OUT, 26); } },
    orp5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('SOWETO DERBY', x, y - 100, 40, '#fff', 900); if (lt > cue('founded', .3)) { txt('1970: CHIEFS FOUNDED', x, y - 30, 36, '#ffc20e', 900); txt('BY AN EX-PIRATE 🏴‍☠️', x, y + 20, 36, '#ffc20e', 900); } if (lt > cue('bro', .55)) txt('= LITTLE BROTHER 👶', x, y + 80, 38, '#7dff9a', 900); }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 230, scale: .58 } },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }], ['dad2', .8, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'focused' }], ['bro', .55, { e: 'smirk', p: 'hips' }], ['dad2', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => pill(0, 760, '🤫 NOT AT THEIR STADIUM', eb(P(lt, cue('dad2', .8), cue('dad2', .8) + .3)), '#111', '#fff', 30) },
    orp7: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['1995', 40, '#ffd400'], ['AFRICAN CHAMPIONS', 22, '#fff']])), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .64 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['tears', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['week', .7, { e: 'neutral', ex: { eyeOpen: .55 } }]] },
      extra: (lt, t) => { if (lt > cue('tears', .85)) tears(-250, 810, t); pill(0, 660, '🥇 FIRST IN SOUTH AFRICA', eb(P(lt, cue('first', .45), cue('first', .45) + .3)), '#111', '#fff', 30); pill(0, 750, '📅 EVERY. WEEK.', eb(P(lt, cue('week', .7), cue('week', .7) + .3)), '#fff', OUT, 32); } },
    orp9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('LEAGUE CHAMPIONS', x, y - 110, 36, '#fff', 800); [['a9', '9'], ['a10', '10'], ['a11', '11']].forEach(([c, a], i) => { if (c === 'a9' ? lt > .4 : lt > cue(c, .1)) txt('AGE ' + a + ': SUNDOWNS ☀️', x, y - 45 + i * 55, 40, '#ffd400', 900); }); }), age: 'AGE 9–11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .7 } },
      acts: { finn: [[0, { e: 'despair' }], ['a10', .1, { e: 'despair', p: 'handsOnHead' }], ['party', .8, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => pill(0, 770, '🎂 THEIR BIRTHDAY PARTY?', eb(P(lt, cue('party', .8), cue('party', .8) + .3)), '#ffd400', OUT, 30) },
    orp13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13–14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .78 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['league', .8, { e: 'despair', p: 'shrug', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['league', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('league', .8), cue('league', .8) + .3), ['#111111', '#ffffff', '#ffd400']); scoreboard(lt < cue('win2', .55) ? 'CUP WON 🏆' : 'CUP WON 🏆🏆', ''); pill(0, 470, 'THE LEAGUE? → SUNDOWNS ☀️', eb(P(lt, cue('league', .8), cue('league', .8) + .3)), '#ffd400', OUT, 30); } },
    orp15: { set: 'flat', flat: bgPark, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .8 }, realKid: { x: 250, scale: .8 } },
      looks: { realKid: [[null, 0, SUNDOWNS]] },
      acts: { finn: [[0, { e: 'neutral' }], ['you', .45, { e: 'confident', p: 'pointR' }], ['barely', .9, { e: 'despair', p: 'shrug' }]], realKid: [[0, { e: 'smirk', p: 'crossed' }], ['alive', .7, { e: 'smirk', p: 'pointR', m: { lookX: -1 } }]] },
      extra: (lt) => { pill(-230, 680, '📅 LAST LEAGUE: 2012', eb(P(lt, cue('you', .45), cue('you', .45) + .3)), '#111', '#fff', 28); bubble(250, 760, 'WERE YOU EVEN ALIVE? 🤔', eb(P(lt, cue('alive', .7), cue('alive', .7) + .3)), 0); pill(0, 470, '😅 BARELY', eb(P(lt, cue('barely', .9), cue('barely', .9) + .3)), '#fff', OUT, 36); } },
    orp16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['still', .8, { e: 'despair', p: 'shrug', m: { dance: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['still', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('still', .8), cue('still', .8) + .3), ['#111111', '#ffffff', '#111111']); scoreboard('BEAT THEM ✅', ''); pill(0, 470, '🎉 ALL OF SOWETO', eb(P(lt, cue('city', .45), cue('city', .45) + .3)), '#111', '#fff', 34); pill(0, 380, '🏆 LEAGUE: STILL SUNDOWNS', eb(P(lt, cue('still', .8), cue('still', .8) + .3)), '#ffd400', OUT, 30); } },
    orpthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['exc', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { pill(0, 470, '🏆🏆🏆 EVERY CUP', eb(P(lt, cue('cups', .4), cue('cups', .4) + .3)), '#111', '#fff', 36); pill(0, 560, '❌ …EXCEPT THE LEAGUE', eb(P(lt, cue('exc', .7), cue('exc', .7) + .3)), '#fff', OUT, 34); } },
    orpsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['hurts', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { skullFlag(-330, 300, t, .8); skullFlag(380, 300, t, .8); pill(0, 470, '🏴‍☠️ ONCE A PIRATE…', eb(P(lt, cue('once', .5), cue('once', .5) + .3)), '#111', '#fff', 34); pill(0, 560, '…ALWAYS A PIRATE', eb(P(lt, cue('once', .5) + .5, cue('once', .5) + .8)), '#fff', OUT, 34); pill(0, 650, '(EVEN WHEN IT HURTS)', eb(P(lt, cue('hurts', .85), cue('hurts', .85) + .3)), '#e8364f', '#fff', 30); } }
  });

  // ---------- Real Madrid ----------
  function goldBall(x, y, k, t) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#e9b949'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#b8862a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 70, -.8, .8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke(); ctx.fillStyle = '#7a5236'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillRect(-50, 70, 100, 40); ctx.strokeRect(-50, 70, 100, 40); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-25, -28, 14, 0, 7); ctx.fill(); ctx.restore(); }
  function emptyChairs(x, y) { ctx.save(); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillStyle = '#c9a56a'; for (let i = 0; i < 4; i++) { const cx = x + i * 110; ctx.fillRect(cx, y, 80, 16); ctx.strokeRect(cx, y, 80, 16); ctx.fillRect(cx + 4, y - 80, 14, 80); ctx.strokeRect(cx + 4, y - 80, 14, 80); ctx.beginPath(); ctx.moveTo(cx + 10, y + 16); ctx.lineTo(cx + 10, y + 70); ctx.moveTo(cx + 72, y + 16); ctx.lineTo(cx + 72, y + 70); ctx.stroke(); } ctx.restore(); }
  CH.rmdS = { skin: '#6b4430', shirt: '#ffffff', trim: '#febe10', number: '9', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: .3 };
  Object.assign(SHOTS, {
    rmd5: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 5', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['cry', .6, { e: 'despair', p: 'cheer', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['normal', .85, { e: 'confident', p: 'hips' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffffff', '#febe10', '#00529f']); scoreboard('LA DÉCIMA 🏆', ''); if (lt > cue('cry', .6)) tears(-230, 830, t); pill(0, 470, '😭 DAD CRIES', eb(P(lt, cue('cry', .6), cue('cry', .6) + .3)), '#fff', OUT, 34); pill(0, 380, '🤷 NORMAL, RIGHT?', eb(P(lt, cue('normal', .85), cue('normal', .85) + .3)), '#febe10', OUT, 32); } },
    rmd7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('CHAMPIONS LEAGUE', x, y - 110, 38, '#fff', 800); [['a7', '7'], ['a8', '8'], ['a9', '9']].forEach(([c, a], i) => { if (c === 'a7' ? lt > .4 : lt > cue(c, .1)) txt('AGE ' + a + ': 🏆 WON', x, y - 45 + i * 55, 42, '#febe10', 900); }); }), age: 'AGE 7–9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .68 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['a8', .1, { e: 'happy' }], ['a9', .1, { e: 'neutral', p: 'crossed' }], ['bored', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .4 } }]] },
      extra: (lt) => pill(0, 770, '🥱 BORED AT FINALS', eb(P(lt, cue('bored', .8), cue('bored', .8) + .3)), '#fff', OUT, 32) },
    rmd10: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['LA LIGA', 28, '#fff'], ['2ND PLACE', 34, '#ff8a8a']])), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .66 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }]], finn: [[0, { e: 'neutral', m: { lookX: -1 } }], ['sack', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🚨 "A CRISIS"', eb(P(lt, cue('crisis', .35), cue('crisis', .35) + .3)), '#e8364f', '#fff', 34); pill(0, 750, '📰 "A DISASTER"', eb(P(lt, cue('dis', .6), cue('dis', .6) + .3)), '#fff', OUT, 34); pill(0, 840, '👋 MANAGER: SACKED', eb(P(lt, cue('sack', .85), cue('sack', .85) + .3)), '#111', '#fff', 32); } },
    rmd13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading', m: { tremble: .3 } }], ['win', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]], finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .3 } }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['heart', .7, { e: 'despair', p: 'idle', m: { tremble: .5 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2), ['#ffffff', '#febe10', '#00529f']); scoreboard(lt < cue('chel', .2) ? 'vs PSG: 0–1' : lt < cue('city', .4) ? 'vs CHELSEA: ✗' : lt < cue('win', .3) ? 'vs CITY: ✗' : 'WON ALL 3 ✅', ''); pill(0, 470, '💓 HEART: STILL RECOVERING', eb(P(lt, cue('heart', .7), cue('heart', .7) + .3)), '#e8364f', '#fff', 30); } },
    rmd15: { set: 'flat', flat: bgAirport, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .8 }, rmdS: { x: 900, scale: .95 } },
      move: { rmdS: [[0, 900], [.05, 900], ['seven', .3, 230]] },
      acts: { dad: [[0, { e: 'surprised' }], ['fin', .55, { e: 'ecstatic', p: 'cheer' }], ['every', .85, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'happy' }], ['every', .85, { e: 'smirk', p: 'shrug' }]], rmdS: [[0, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }], ['seven', .3, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }]] },
      extra: (lt) => { pill(100, 470, '⭐ FINALLY SIGNED', eb(P(lt, .3, .6)), '#febe10', OUT, 34); pill(100, 560, '⏳ AFTER 7 YEARS', eb(P(lt, cue('seven', .3), cue('seven', .3) + .3)), '#fff', OUT, 32); bubble(-320, 760, 'FINALLY!! 🙌', eb(P(lt, cue('fin', .55), cue('fin', .55) + .3)), 0); pill(100, 650, '(SAID IT EVERY SUMMER)', eb(P(lt, cue('every', .85), cue('every', .85) + .3)), '#00529f', '#fff', 28); } },
    rmd15b: { set: 'flat', flat: bgCityNight, age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -260, scale: .82 } },
      acts: { finn: [[0, { e: 'happy', p: 'pleading' }], ['nowin', .3, { e: 'shock', p: 'handsOnHead' }], ['pride', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { goldBall(200, 700, eb(P(lt, .1, .4)) * .9, t); if (lt > cue('noshow', .55)) emptyChairs(40, 1180); pill(0, 470, "🏆 BALLON D'OR NIGHT", eb(P(lt, .1, .4)), '#febe10', OUT, 34); pill(0, 380, '🪑 YOUR CLUB: NO-SHOW', eb(P(lt, cue('noshow', .55), cue('noshow', .55) + .3)), '#fff', OUT, 32); pill(0, 290, '😤 PRIDE… OR TANTRUM?', eb(P(lt, cue('pride', .8), cue('pride', .8) + .3)), '#e8364f', '#fff', 30); } },
    rmd16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'despair' }], ['statue', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { scoreboard('TROPHIES: 2 🏆', ''); pill(0, 470, '📰 "WORST SEASON EVER"', eb(P(lt, cue('worst', .45), cue('worst', .45) + .3)), '#e8364f', '#fff', 32); pill(0, 380, '🗿 OTHER CLUBS: STATUE', eb(P(lt, cue('statue', .8), cue('statue', .8) + .3)), '#fff', OUT, 32); } },
    rmdthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['nobody', .7, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 470, '🏆 WIN EVERYTHING', eb(P(lt, cue('win', .4), cue('win', .4) + .3)), '#febe10', OUT, 36); pill(0, 560, '😤 NOBODY HAPPY', eb(P(lt, cue('nobody', .7), cue('nobody', .7) + .3)), '#fff', OUT, 36); } },
    rmdbern: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['neigh', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🤍 THE BERNABÉU', eb(P(lt, .2, .5)), '#fff', OUT, 36); pill(0, 470, '🔥 THE COMEBACK', eb(P(lt, cue('come', .4), cue('come', .4) + .3)), '#febe10', OUT, 34); pill(0, 560, '🏠 NEIGHBOURS: 🤫', eb(P(lt, cue('neigh', .85), cue('neigh', .85) + .3)), '#00529f', '#fff', 32); } }
  });

  // ---------- AEK Athens ----------
  const OLY = { shirt: '#d40f14', stripes: '#ffffff', trim: '#ffffff', pants: '#ffffff' };
  function runTrack(y) { ctx.save(); ctx.fillStyle = '#c4553a'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillRect(-700, y, 1400, 130); ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(700, y); ctx.moveTo(-700, y + 130); ctx.lineTo(700, y + 130); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-700, y + i * 26); ctx.lineTo(700, y + i * 26); ctx.stroke(); } ctx.restore(); }
  function eagleFlag(x, y, t, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc || 1, sc || 1); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-110, -70); ctx.lineTo(-110, 260); ctx.stroke(); ctx.fillStyle = '#ffd400'; ctx.beginPath(); for (let k = 0; k <= 18; k++) { const xx = -110 + k * 12, yy = -70 + Math.sin(t * 4 + k * .5) * 7; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } for (let k = 18; k >= 0; k--) { const xx = -110 + k * 12, yy = 80 + Math.sin(t * 4 + k * .5) * 7; ctx.lineTo(xx, yy); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; ctx.translate(-2, 4); ctx.beginPath(); ctx.ellipse(0, 10, 16, 30, 0, 0, 7); ctx.fill(); [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * 10, -6); ctx.lineTo(s * 70, -40); ctx.lineTo(s * 62, -10); ctx.lineTo(s * 74, 0); ctx.lineTo(s * 58, 18); ctx.lineTo(s * 14, 22); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(s * 16, -30, 11, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * 24, -34); ctx.lineTo(s * 36, -28); ctx.lineTo(s * 24, -24); ctx.fill(); }); ctx.beginPath(); ctx.moveTo(-14, 36); ctx.lineTo(0, 56); ctx.lineTo(14, 36); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    aek5: { set: 'flat', flat: bgPark, age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'happy' }], ['quiet', .4, { e: 'despair', p: 'idle' }], ['used', .65, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'pointR' }], ['quiet', .4, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { ghostStadium(0, 640, P(lt, cue('used', .65), cue('used', .65) + .4)); pill(0, 400, '🏟️ WHERE IS OUR STADIUM?', eb(P(lt, cue('ask', .2), cue('ask', .2) + .3)), '#ffd400', OUT, 30); pill(0, 490, '🤐 …', eb(P(lt, cue('quiet', .4), cue('quiet', .4) + .3)), '#fff', OUT, 36); pill(0, 790, '"WE USED TO HAVE ONE"', eb(P(lt, cue('used', .65), cue('used', .65) + .3)), '#111', '#fff', 30); } },
    aek7: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'confident', p: 'cheer' }], ['twelve', .5, { e: 'neutral', p: 'crossed' }]], finn: [[0, { e: 'happy' }], ['track', .7, { e: 'neutral', p: 'hips', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { if (lt > cue('track', .7)) runTrack(1030); scoreboard('OLYMPIC STADIUM', ''); pill(0, 380, '💺 80,000 SEATS', eb(P(lt, cue('eighty', .35), cue('eighty', .35) + .3)), '#fff', OUT, 34); pill(0, 470, '👥 12,000 FANS', eb(P(lt, cue('twelve', .5), cue('twelve', .5) + .3)), '#ffd400', OUT, 34); pill(0, 560, '🏃 + A RUNNING TRACK', eb(P(lt, cue('track', .7), cue('track', .7) + .3)), '#c4553a', '#fff', 32); } },
    aek8: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['OLYMPIACOS', 30, '#ff8a8a'], ['CHAMPIONS 🏆', 30, '#fff']])), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['next', .4, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'despair' }], ['since', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '🔁 AGAIN.', eb(P(lt, cue('again', .3), cue('again', .3) + .3)), '#d40f14', '#fff', 36); pill(0, 750, '🗣️ "NEXT YEAR."', eb(P(lt, cue('next', .4), cue('next', .4) + .3)), '#ffd400', OUT, 34); pill(0, 840, '📅 SAID SINCE 1994', eb(P(lt, cue('since', .8), cue('since', .8) + .3)), '#fff', OUT, 32); } },
    aek9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('AEK: RELEGATED ⬇️', x, y - 100, 40, '#fff', 900); if (lt > cue('first', .3)) txt('FIRST TIME EVER', x, y - 40, 36, '#ffd400', 900); if (lt > cue('not', .5)) txt('DIVISION 2? ✗', x, y + 15, 36, '#ff8a8a', 900); if (lt > cue('third', .6)) txt('DIVISION 3 😱', x, y + 70, 40, '#7dff9a', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -220, scale: .66 }, realKid: { x: 240, scale: .66 } },
      looks: { realKid: [[null, 0, OLY]] },
      acts: { finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['third', .6, { e: 'despair', p: 'handsOnHead', m: { tremble: .3 } }], ['trip', .85, { e: 'despair', p: 'shrug' }]], realKid: [[0, { e: 'smirk', p: 'crossed' }], ['third', .6, { e: 'laugh', p: 'pointL' }]] },
      extra: (lt) => pill(0, 780, '🚌 SCHOOL TRIP: BIGGER STADIUM', eb(P(lt, cue('trip', .85), cue('trip', .85) + .3)), '#ffd400', OUT, 28) },
    aek11: { set: 'flat', flat: bgPark, age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .74 }, realKid: { x: 250, scale: .74 } },
      looks: { realKid: [[null, 0, OLY]] },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['left', .5, { e: 'confident', p: 'hips' }], ['never2', .8, { e: 'angry', p: 'crossed' }]], realKid: [[0, { e: 'neutral', p: 'crossed' }], ['left', .5, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 400, '⬆️ BACK IN THE TOP FLIGHT', eb(P(lt, cue('back', .2), cue('back', .2) + .3)), '#ffd400', OUT, 30); pill(0, 490, '🙄 "YOU NEVER LEFT"', eb(P(lt, cue('left', .5), cue('left', .5) + .3)), '#fff', OUT, 32); bubble(250, 760, 'WHO? 🤷', eb(P(lt, cue('never2', .8), cue('never2', .8) + .3)), 0); } },
    aek14: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .82 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dadc', .5, { e: 'despair', p: 'cheer', m: { jump: 0 } }]], grandpa: [[0, { e: 'happy', p: 'cheer' }], ['gpc', .65, { e: 'despair', p: 'cheer' }], ['rem', .85, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd400', '#111111', '#ffd400']); scoreboard('CHAMPIONS 🏆', ''); if (lt > cue('dadc', .5)) tears(-320, 830, t); if (lt > cue('gpc', .65)) tears(320, 850, t); pill(0, 470, '⏳ FIRST IN 24 YEARS', eb(P(lt, cue('first', .3), cue('first', .3) + .3)), '#ffd400', OUT, 34); pill(0, 380, '🤔 THE LAST ONE? NO IDEA', eb(P(lt, cue('rem', .85), cue('rem', .85) + .3)), '#fff', OUT, 30); } },
    aek14b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .82 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['zero', .6, { e: 'despair', p: 'idle' }], ['val', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['zero', .6, { e: 'despair', p: 'idle' }], ['val', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { if (lt > cue('zero', .6)) rain(t); scoreboard(lt < cue('six', .4) ? 'CL GROUP ⭐' : lt < cue('zero', .6) ? 'GAMES: 6' : 'POINTS: 0', ''); pill(0, 470, '⭐ CHAMPIONS LEAGUE', eb(P(lt, .2, .5)), '#1b2a6b', '#fff', 34); pill(0, 380, '📈 "VALUABLE"', eb(P(lt, cue('val', .85), cue('val', .85) + .3)), '#fff', OUT, 34); } },
    aek18: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 18', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .92 } },
      acts: { dad: [[0, { e: 'surprised', p: 'cheer' }], ['again', .45, { e: 'despair', p: 'cheer' }], ['dbl', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['run', .9, { e: 'neutral', p: 'shrug', m: { jump: 0 } }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['dbl', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('dbl', .7), cue('dbl', .7) + .2), ['#ffd400', '#111111', '#ffd400']); if (lt > cue('again', .45) && lt < cue('run', .9)) tears(-230, 830, t); scoreboard(lt < cue('dbl', .7) ? 'NEW HOME 🏟️' : 'DOUBLE 🏆🏆', ''); pill(0, 470, '🏟️ FINALLY: A NEW HOME', eb(P(lt, cue('home', .3), cue('home', .3) + .3)), '#ffd400', OUT, 32); pill(0, 380, '💧 TEARS LEFT: 0', eb(P(lt, cue('run', .9), cue('run', .9) + .3)), '#fff', OUT, 32); } },
    aekthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'hips' }], ['lose', .4, { e: 'despair', p: 'shrug' }], ['sing', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 380, '🏟️ LOST THE STADIUM', eb(P(lt, cue('lose', .4), cue('lose', .4) + .3)), '#fff', OUT, 32); pill(0, 470, '⬇️ DIVISION 3', eb(P(lt, cue('fall', .55), cue('fall', .55) + .3)), '#e8364f', '#fff', 32); pill(0, 560, '📣 STILL THE LOUDEST', eb(P(lt, cue('sing', .75), cue('sing', .75) + .3)), '#ffd400', OUT, 34); } },
    aekeagle: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .92 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['run', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { eagleFlag(-320, 290, t, .8); eagleFlag(390, 290, t, .8); pill(0, 380, '🦅 THE EAGLE FLIES', eb(P(lt, .2, .5)), '#ffd400', OUT, 34); pill(0, 470, '💛🖤 YELLOW & BLACK', eb(P(lt, cue('yellow', .4), cue('yellow', .4) + .3)), '#111', '#ffd400', 34); pill(0, 560, '🏃 RUNNING TRACK? NO THANKS', eb(P(lt, cue('run', .85), cue('run', .85) + .3)), '#fff', OUT, 28); } }
  });

  // ---------- Ipswich Town ----------
  const NOR = { shirt: '#fff200', stripes: null, trim: '#00a650', pants: '#00a650' };
  function tractor(x, y, sc, t) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#1f4fbf'; ctx.beginPath(); ctx.roundRect(-120, -90, 170, 70, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-10, -190, 110, 120, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.roundRect(8, -172, 74, 60, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#333'; ctx.fillRect(-100, -130, 14, 40); ctx.strokeRect(-100, -130, 14, 40); [[60, -10, 62], [-90, 10, 36]].forEach(([wx, wy, r]) => { ctx.save(); ctx.translate(wx, wy); ctx.rotate(t * 3); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(0, 0, r * .45, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(-3, -r * .9, 6, r * .5); ctx.restore(); }); ctx.restore(); }
  Object.assign(SHOTS, {
    ipw5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('table', .5) ? tvLines([['1981', 40, '#ffd400'], ['UEFA CUP 🏆', 28, '#fff']]) : tvLines([['CHAMPIONSHIP', 26, '#fff'], ['14TH 😐', 36, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }], ['won', .3, { e: 'ecstatic', p: 'cheer' }], ['four', .8, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['won', .3, { e: 'ecstatic', p: 'cheer' }], ['four', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🏆 WON IN EUROPE!', eb(P(lt, cue('won', .3), cue('won', .3) + .3)), '#0044a9', '#fff', 34); pill(0, 750, '😐 TODAY: 14TH', eb(P(lt, cue('four', .8), cue('four', .8) + .3)), '#fff', OUT, 34); } },
    ipw6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('IPSWICH HISTORY', x, y - 100, 40, '#fff', 900); if (lt > cue('champ', .4)) txt('1962: ENGLISH CHAMPIONS 🏆', x, y - 35, 32, '#ffd400', 900); if (lt > cue('wc', .6)) txt('THEN: WORLD CUP 🌍', x, y + 20, 34, '#7dff9a', 900); if (lt > cue('lose', .85)) txt('TODAY: L vs ROTHERHAM', x, y + 75, 32, '#ff8a8a', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -260, scale: .95 }, finn: { x: 230, scale: .6 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['champ', .4, { e: 'ecstatic', p: 'cheer' }], ['lose', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused' }], ['wc', .6, { e: 'surprised' }], ['lose', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(0, 780, '🏠 HOME. TO ROTHERHAM.', eb(P(lt, cue('lose', .85), cue('lose', .85) + .3)), '#fff', OUT, 30) },
    ipw7: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .62 }, realKid: { x: 250, scale: .66 } },
      looks: { realKid: [[null, 0, NOR]] },
      acts: { finn: [[0, { e: 'despair', p: 'handsOnHead' }], ['cousin', .6, { e: 'despair', p: 'idle', m: { lookX: 1 } }]], realKid: [[0, { e: 'neutral', p: 'crossed' }], ['prem', .8, { e: 'laugh', p: 'cheer' }]] },
      extra: (lt, t) => { if (lt < cue('cousin', .6)) rain(t); pill(0, 400, '⬇️ RELEGATED: LEAGUE ONE', eb(P(lt, cue('rel', .2), cue('rel', .2) + .3)), '#e8364f', '#fff', 30); pill(0, 490, '📅 FIRST SINCE THE 1950s', eb(P(lt, cue('first', .45), cue('first', .45) + .3)), '#fff', OUT, 30); bubble(250, 760, 'PREMIER LEAGUE 😎', eb(P(lt, cue('prem', .8), cue('prem', .8) + .3)), 0); } },
    ipw8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .66 } },
      acts: { dad: [[0, { e: 'confident', p: 'hips' }], ['acc', .8, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['famous', .5, { e: 'ecstatic', p: 'cheer' }], ['acc', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .55 } }]] },
      extra: (lt, t) => { const k = eb(P(lt, .2, .5)); shirtIcon(300, 640, k * 1.1, '#0044a9', null, null); if (k > .5) txt('🎸', 300, 640, 60, '#fff', 900); if (lt > cue('acc', .8)) scoreboard('ACCRINGTON', ''); pill(-60, 380, '🎸 SPONSOR: ED SHEERAN', eb(P(lt, .2, .5)), '#fff', OUT, 30); pill(-60, 470, '🌍 MOST FAMOUS SINGER', eb(P(lt, cue('famous', .5), cue('famous', .5) + .3)), '#ffd400', OUT, 30); } },
    ipw10: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 10–11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['week', .85, { e: 'neutral', p: 'idle', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['week', .85, { e: 'smirk', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('week', .85), cue('week', .85) + .3), ['#0044a9', '#ffffff', '#0044a9']); scoreboard(lt < cue('a11', .3) ? 'PROMOTED ⬆️' : 'PROMOTED ⬆️⬆️', ''); pill(0, 470, '🔁 BACK-TO-BACK!', eb(P(lt, cue('b2b', .45), cue('b2b', .45) + .3)), '#0044a9', '#fff', 36); pill(0, 380, '🧠 1981? FORGOTTEN', eb(P(lt, cue('forg', .65), cue('forg', .65) + .3)), '#fff', OUT, 32); pill(0, 290, '…FOR A WEEK', eb(P(lt, cue('week', .85), cue('week', .85) + .3)), '#ffd400', OUT, 32); } },
    ipw12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: 180, scale: .82 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['tw', .4, { e: 'despair', p: 'cheer' }], ['shirt', .6, { e: 'happy', p: 'holdCashUp' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['shirt', .6, { e: 'happy', p: 'pointR' }], ['flag', .9, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { shirtIcon(-260, 640, eb(P(lt, cue('shirt', .6), cue('shirt', .6) + .25)) * .9, '#0044a9', null, null); const k2 = eb(P(lt, cue('scarf', .75), cue('scarf', .75) + .25)), k3 = eb(P(lt, cue('flag', .9), cue('flag', .9) + .25)); if (k2 > 0) txt('🧣', 0, 650, 130 * k2, '#fff', 900); if (k3 > 0) txt('🚩', 260, 650, 130 * k3, '#fff', 900); pill(0, 380, '⚽ PREMIER LEAGUE!', eb(P(lt, .1, .4)), '#0044a9', '#fff', 36); pill(0, 470, '⏳ AFTER 22 YEARS', eb(P(lt, cue('tw', .4), cue('tw', .4) + .3)), '#fff', OUT, 32); } },
    ipw12b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .82 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'despair', p: 'idle', propR: 'scarf' }], ['tag', .8, { e: 'neutral', p: 'idle', propR: 'scarf', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 470, '⚡ STRAIGHT BACK DOWN', eb(P(lt, cue('straight', .5), cue('straight', .5) + .3)), '#e8364f', '#fff', 32); pill(0, 380, '🏷️ PRICE TAG: STILL ON', eb(P(lt, cue('tag', .8), cue('tag', .8) + .3)), '#fff', OUT, 32); } },
    ipw13: { set: 'flat', flat: bgPark, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .78 }, realKid: { x: 250, scale: .78 } },
      looks: { realKid: [[null, 0, NOR]] },
      acts: { finn: [[0, { e: 'neutral' }], ['ins', .5, { e: 'angry', p: 'crossed' }], ['comp', .8, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], realKid: [[0, { e: 'laugh', p: 'pointL' }], ['comp', .8, { e: 'surprised', p: 'idle' }]] },
      extra: (lt, t) => { tractor(-700 + lt * 220, 1010, .7, t); bubble(250, 760, 'TRACTOR BOYS! 😂', eb(P(lt, cue('tb', .25), cue('tb', .25) + .3)), 0); pill(0, 400, '😤 AN INSULT?', eb(P(lt, cue('ins', .5), cue('ins', .5) + .3)), '#fff', OUT, 34); pill(0, 490, '🚜 A COMPLIMENT ✅', eb(P(lt, cue('comp', .8), cue('comp', .8) + .3)), '#0044a9', '#fff', 34); } },
    ipwthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['bel', .8, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 380, '🏆 WON EUROPE', eb(P(lt, cue('eur', .4), cue('eur', .4) + .3)), '#0044a9', '#fff', 34); pill(0, 470, '🏆 WON ENGLAND', eb(P(lt, cue('eng', .6), cue('eng', .6) + .3)), '#0044a9', '#fff', 34); pill(0, 560, '🙄 UNDER 40s: "SURE."', eb(P(lt, cue('bel', .8), cue('bel', .8) + .3)), '#fff', OUT, 32); } },
    ipwportman: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['nor', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '💙 PORTMAN ROAD', eb(P(lt, .2, .5)), '#0044a9', '#fff', 36); pill(0, 470, '🎶 THE WHOLE TOWN SINGS', eb(P(lt, cue('sings', .35), cue('sings', .35) + .3)), '#fff', OUT, 32); pill(0, 560, '🚫 NORWICH', eb(P(lt, cue('nor', .9), cue('nor', .9) + .3)), '#fff200', '#00a650', 34); } }
  });

  // ---------- Juventus ----------
  const NAP = { shirt: '#12a0d7', stripes: null, trim: '#ffffff', pants: '#ffffff' }, JUVK = { shirt: '#ffffff', stripes: '#111111', trim: '#111111', pants: '#ffffff' };
  CH.juvS = { skin: '#d9a37a', shirt: '#ffffff', stripes: '#111111', trim: '#111111', number: '7', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: .8 };
  Object.assign(SHOTS, {
    juv2: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 2–10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .5 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['nine', .6, { e: 'confident', p: 'hips', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['rum', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#111111', '#ffffff', '#111111']); scoreboard(lt < cue('ag1', .3) ? 'TITLE 🏆' : lt < cue('ag2', .45) ? 'TITLE 🏆🏆' : lt < cue('nine', .6) ? 'TITLE 🏆🏆🏆' : '9 IN A ROW', ''); pill(0, 470, '🥈 2ND PLACE = A RUMOUR', eb(P(lt, cue('rum', .85), cue('rum', .85) + .3)), '#fff', OUT, 32); } },
    juv5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['2006', 40, '#ffd400'], ['SERIE B 😱', 30, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .58 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['buf', .5, { e: 'happy', p: 'cheer' }], ['loy', .7, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['scan', .9, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '⬇️ SENT TO SERIE B', eb(P(lt, cue('serie', .3), cue('serie', .3) + .3)), '#e8364f', '#fff', 32); pill(0, 750, '🧤 BUFFON STAYED', eb(P(lt, cue('buf', .5), cue('buf', .5) + .3)), '#fff', OUT, 32); pill(0, 840, lt < cue('scan', .9) ? '❤️ DAD: "LOYALTY"' : '🚨 EVERYONE: "SCANDAL"', eb(P(lt, cue('loy', .7), cue('loy', .7) + .3)), '#111', '#fff', 30); } },
    juv5b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 5–7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .62 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { grandpa: [[0, { e: 'tense', p: 'pleading' }], ['l1', .3, { e: 'despair', p: 'idle' }], ['seven', .7, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'tense', p: 'pleading', m: { tremble: .3 } }], ['l1', .3, { e: 'despair', p: 'idle', m: { tremble: 0 } }], ['l2', .55, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt, t) => { if (lt > cue('l1', .3)) rain(t); scoreboard(lt < cue('l1', .3) ? 'UCL FINAL ⭐' : lt < cue('l2', .55) ? 'FINAL: LOST' : lt < cue('seven', .7) ? 'FINAL 2: LOST' : 'FINALS LOST: 7', ''); pill(0, 470, '📜 A FAMILY RECIPE', eb(P(lt, cue('rec', .9), cue('rec', .9) + .3)), '#fff', OUT, 32); } },
    juv8: { set: 'flat', flat: bgAirport, age: 'AGE 8–11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .66 }, juvS: { x: 900, scale: .95 } },
      looks: { finn: [[null, 0, JUVK]] },
      move: { juvS: [[0, 900], [.05, 900], ['fin', .3, 230], ['leaves', .6, 230], ['stays', .75, 950]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['leaves', .6, { e: 'shock', p: 'handsOnHead' }], ['stays', .75, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['leaves', .6, { e: 'surprised', p: 'waveR' }], ['stays', .75, { e: 'despair', p: 'shrug' }]], juvS: [[0, { e: 'confident', p: 'waveR', m: { walk: 1, wave: 1 } }], ['fin', .3, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { walk: 0 } }], ['leaves', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(100, 470, '⭐ SUPERSTAR SIGNED', eb(P(lt, .2, .5)), '#111', '#fff', 34); pill(100, 560, '🎯 MISSION: WIN THE UCL', eb(P(lt, cue('fin', .3), cue('fin', .3) + .3)), '#fff', OUT, 30); pill(100, 650, '👋 AGE 11: GONE', eb(P(lt, cue('leaves', .6), cue('leaves', .6) + .3)), '#e8364f', '#fff', 30); pill(100, 380, '🏆 UCL: STILL 0', eb(P(lt, cue('stays', .75), cue('stays', .75) + .3)), '#ffd400', OUT, 30); } },
    juv12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('SERIE A', x, y - 110, 40, '#fff', 900); txt('YEAR 1: 4TH 🎒', x, y - 45, 38, '#ffd400', 900); if (lt > cue('an1', .55)) txt('GAP YEAR 2 🎒', x, y + 10, 38, '#ffd400', 900); if (lt > cue('an2', .8)) txt('GAP YEAR 3 🎒', x, y + 65, 38, '#ff8a8a', 900); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 230, scale: .74 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { dad: [[0, { e: 'confident', p: 'pointR' }], ['an2', .8, { e: 'nervous', p: 'shrug' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['an2', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .45 } }]] },
      extra: (lt) => pill(0, 780, '🎒 "JUST A GAP YEAR"', eb(P(lt, cue('gap', .35), cue('gap', .35) + .3)), '#fff', OUT, 32) },
    juv13: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['JUVENTUS', 28, '#fff'], ['−10 POINTS', 36, '#ff8a8a']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .76 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['reads', .45, { e: 'focused', p: 'phone', propR: 'phone' }], ['und', .85, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'shock' }], ['und', .85, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 660, '📉 −10 POINTS', eb(P(lt, cue('ten', .25), cue('ten', .25) + .3)), '#e8364f', '#fff', 34); pill(0, 750, '📄 READ IT TWICE', eb(P(lt, cue('twice', .6), cue('twice', .6) + .3)), '#fff', OUT, 32); pill(0, 840, '🤷 STILL NO IDEA', eb(P(lt, cue('und', .85), cue('und', .85) + .3)), '#111', '#fff', 32); } },
    juv15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, coach: { x: 250, scale: .98 } },
      looks: { coach: [[null, 0, { shirt: '#111111', stripes: null, trim: '#ffffff', pants: '#111111' }], ['three2', .45, { shirt: '#3a3f52', stripes: null, trim: '#ffffff', pants: '#3a3f52' }], ['three3', .6, { shirt: '#ffffff', stripes: null, trim: '#111111', pants: '#111111' }]] },
      acts: { dad: [[0, { e: 'surprised' }], ['stops', .7, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }], ['guy', .9, { e: 'smirk', p: 'pointR' }]], coach: [[0, { e: 'confident', p: 'waveR' }], ['three2', .45, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['three3', .6, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { scoreboard(lt < cue('three2', .45) ? 'MANAGER #1' : lt < cue('three3', .6) ? 'MANAGER #2' : 'MANAGER #3', ''); pill(0, 470, '🔁 3 MANAGERS, 1 YEAR', eb(P(lt, cue('three', .3), cue('three', .3) + .3)), '#111', '#fff', 32); pill(0, 380, '🙉 NAMES: NOT LEARNED', eb(P(lt, cue('stops', .7), cue('stops', .7) + .3)), '#fff', OUT, 30); pill(0, 290, '🆕 "THE NEW GUY"', eb(P(lt, cue('guy', .9), cue('guy', .9) + .3)), '#ffd400', OUT, 32); } },
    juv16: { set: 'flat', flat: bgPark, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .86 }, realKid: { x: 250, scale: .56 } },
      looks: { finn: [[null, 0, JUVK]], realKid: [[null, 0, NAP]] },
      acts: { finn: [[0, { e: 'neutral', p: 'crossed' }], ['never', .6, { e: 'despair', p: 'shrug' }], ['normal', .9, { e: 'shock', p: 'handsOnHead' }]], realKid: [[0, { e: 'happy', p: 'cheer' }], ['normal', .9, { e: 'smirk', p: 'pointL' }]] },
      extra: (lt) => { pill(0, 400, '💙 COUSIN: NAPOLI', eb(P(lt, cue('nap', .3), cue('nap', .3) + .3)), '#12a0d7', '#fff', 32); pill(0, 490, '👀 NEVER SEEN JUVE WIN IT', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), '#fff', OUT, 30); bubble(250, 800, 'A NORMAL CLUB? 🤔', eb(P(lt, cue('normal', .9), cue('normal', .9) + .3)), 0); } },
    juvthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['hates', .45, { e: 'angry', p: 'crossed' }], ['laughs', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🏆 WIN = HATED 😠', eb(P(lt, cue('hates', .45), cue('hates', .45) + .3)), '#111', '#fff', 36); pill(0, 560, '❌ LOSE = LAUGHED AT 😂', eb(P(lt, cue('laughs', .8), cue('laughs', .8) + .3)), '#fff', OUT, 34); } },
    juvfino: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, JUVK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['fourth', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🦓 BIANCONERI', eb(P(lt, .2, .5)), '#fff', OUT, 36); pill(0, 470, '🎶 FINO ALLA FINE', eb(P(lt, cue('fino', .45), cue('fino', .45) + .3)), '#111', '#fff', 34); pill(0, 560, '🏁 "THE END" = 4TH', eb(P(lt, cue('fourth', .9), cue('fourth', .9) + .3)), '#ffd400', OUT, 32); } }
  });

  // ---------- NEC Nijmegen ----------
  const NECKIT = { shirt: '#d4001a', stripes: '#008a3e', trim: '#111111', pants: '#111111' }, VIT = { shirt: '#ffd400', stripes: '#111111', trim: '#111111', pants: '#ffffff' }, PSVK = { shirt: '#e3001b', stripes: '#ffffff', trim: '#ffffff', pants: '#111111' };
  Object.assign(SHOTS, {
    nec5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['UEFA CUP 2008', 26, '#fff'], ['NEC 🇳🇱 IN EUROPE', 26, '#7dff9a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }], ['spa', .45, { e: 'ecstatic', p: 'fistPumpR' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['ele', .7, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '🌍 NEC IN EUROPE!', eb(P(lt, cue('eu', .3), cue('eu', .3) + .3)), '#d4001a', '#fff', 34); pill(0, 750, '🔁 STORY #11', eb(P(lt, cue('ele', .7), cue('ele', .7) + .3)), '#fff', OUT, 32); pill(0, 840, '📅 …TODAY', eb(P(lt, cue('today', .9), cue('today', .9) + .3)), '#111', '#fff', 32); } },
    nec6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['one', .45, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'despair' }], ['once', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { if (lt < cue('once', .8)) rain(t); scoreboard('RELEGATED ⬇️', ''); pill(0, 470, '🗣️ "1 YEAR & WE\'RE BACK"', eb(P(lt, cue('one', .45), cue('one', .45) + .3)), '#fff', OUT, 30); pill(0, 380, '✅ FOR ONCE: RIGHT', eb(P(lt, cue('once', .8), cue('once', .8) + .3)), '#008a3e', '#fff', 32); } },
    nec7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .62 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['tix', .5, { e: 'happy', p: 'holdCashUp', m: { jump: 0 } }], ['heart', .9, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#d4001a', '#008a3e', '#111111']); scoreboard('PROMOTED ⬆️', ''); pill(0, 470, '🎟️ SEASON TICKET', eb(P(lt, cue('tix', .5), cue('tix', .5) + .3)), '#fff', OUT, 32); pill(0, 380, '🧣 NEW SCARF', eb(P(lt, cue('scarf', .7), cue('scarf', .7) + .3)), '#d4001a', '#fff', 32); pill(0, 290, '❤️ NEW HEART', eb(P(lt, cue('heart', .9), cue('heart', .9) + .3)), '#008a3e', '#fff', 32); } },
    nec9: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['EREDIVISIE', 26, '#fff'], ['NEC: ⬇️ AGAIN', 30, '#ff8a8a']])), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { mum: { x: -330, scale: .95 }, dad: { x: -90, scale: 1 }, finn: { x: 250, scale: .66 } },
      acts: { mum: [[0, { e: 'neutral', p: 'crossed' }], ['mum', .85, { e: 'angry', p: 'pointR' }]], dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['inv', .65, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['mum', .85, { e: 'nervous', p: 'shrug' }]], finn: [[0, { e: 'despair' }], ['mum', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 660, '🎟️ TICKET: KEPT', eb(P(lt, cue('keeps', .4), cue('keeps', .4) + .3)), '#fff', OUT, 32); pill(0, 750, '📈 DAD: "AN INVESTMENT"', eb(P(lt, cue('inv', .65), cue('inv', .65) + .3)), '#008a3e', '#fff', 30); pill(0, 840, '🙄 MUM: "A PROBLEM"', eb(P(lt, cue('mum', .85), cue('mum', .85) + .3)), '#e8364f', '#fff', 30); } },
    nec13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .78 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading', m: { tremble: .4 } }], ['since', .85, { e: 'ecstatic', p: 'cheer', m: { tremble: 0, jump: .5 } }]], finn: [[0, { e: 'tense', p: 'nervous', m: { tremble: .3 } }], ['since', .85, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { tremble: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('since', .85), cue('since', .85) + .2), ['#d4001a', '#008a3e', '#111111']); scoreboard(lt < cue('ninety', .4) ? 'PLAY-OFFS' : lt < cue('extra', .6) ? "90'  😰" : lt < cue('since', .85) ? 'EXTRA TIME' : 'PROMOTED ⬆️', ''); pill(0, 470, '⏱️ 90 MIN OF STRESS', eb(P(lt, cue('ninety', .4), cue('ninety', .4) + .3)), '#fff', OUT, 32); pill(0, 380, '🧍 DAD: STILL STANDING', eb(P(lt, cue('since', .85), cue('since', .85) + .3)), '#d4001a', '#fff', 30); } },
    nec16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .5, { e: 'despair', p: 'handsOnHead' }], ['five', .75, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'happy', p: 'pleading' }], ['lose', .5, { e: 'despair', p: 'idle' }], ['ach', .9, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { if (lt < cue('lose', .5)) trophy(0, 560, .7 * eb(P(lt, .2, .5)), t); else rain(t); scoreboard(lt < cue('lose', .5) ? 'CUP FINAL 🏆' : 'LOST 0–1', ''); pill(0, 380, '5️⃣ FINALS LOST: 5', eb(P(lt, cue('five', .75), cue('five', .75) + .3)), '#fff', OUT, 32); pill(0, 470, '🏅 "AN ACHIEVEMENT"', eb(P(lt, cue('ach', .9), cue('ach', .9) + .3)), '#d4001a', '#fff', 32); } },
    nec17: { set: 'flat', flat: bgCityNight, age: 'AGE 17', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .88 }, realKid: { x: 250, scale: .86 } },
      looks: { finn: [[null, 0, NECKIT]], realKid: [[null, 0, VIT]] },
      acts: { finn: [[0, { e: 'surprised' }], ['never', .6, { e: 'happy', p: 'cheer' }], ['empty', .85, { e: 'neutral', p: 'idle' }]], realKid: [[0, { e: 'despair', p: 'handsOnHead' }], ['derby', .45, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 380, '💸 VITESSE: BANKRUPT', eb(P(lt, cue('bank', .3), cue('bank', .3) + .3)), '#ffd400', OUT, 32); pill(0, 470, '🚫 NO MORE DERBY', eb(P(lt, cue('derby', .45), cue('derby', .45) + .3)), '#fff', OUT, 32); pill(0, 560, '✅ NEVER LOSE AGAIN', eb(P(lt, cue('never', .6), cue('never', .6) + .3)), '#008a3e', '#fff', 32); pill(0, 650, '😶 …WEIRDLY EMPTY', eb(P(lt, cue('empty', .85), cue('empty', .85) + .3)), '#111', '#fff', 30); } },
    necfriends: { set: 'flat', flat: bgPark, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { barcaKid: { x: -340, scale: .82 }, finn: { x: 0, scale: .86 }, realKid: { x: 340, scale: .82 } },
      looks: { finn: [[null, 0, NECKIT]], barcaKid: [[null, 0, AJAX]], realKid: [[null, 0, PSVK]] },
      acts: { barcaKid: [[0, { e: 'happy', p: 'cheer' }], ['know', .6, { e: 'surprised', p: 'shrug' }]], realKid: [[0, { e: 'happy', p: 'cheer' }], ['know', .6, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['old', .85, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { pill(0, 400, '🏆🏆🏆 WON EVERYTHING', eb(P(lt, cue('won', .3), cue('won', .3) + .3)), '#fff', OUT, 32); bubble(250, 760, 'NIJMEGEN? WHERE? 🤔', eb(P(lt, cue('know', .6), cue('know', .6) + .3)), 0); pill(0, 490, '🏛️ OLDEST CITY IN NL', eb(P(lt, cue('old', .85), cue('old', .85) + .3)), '#d4001a', '#fff', 32); } },
    necthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, NECKIT]] },
      acts: { finn: [[0, { e: 'neutral', p: 'hips' }], ['final', .55, { e: 'despair', p: 'shrug' }], ['proud', .85, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 380, '⬆️⬇️ UP & DOWN', eb(P(lt, cue('up', .3), cue('up', .3) + .3)), '#fff', OUT, 34); pill(0, 470, '❌ EVERY FINAL LOST', eb(P(lt, cue('final', .55), cue('final', .55) + .3)), '#e8364f', '#fff', 32); pill(0, 560, '❤️ STILL PROUD', eb(P(lt, cue('proud', .85), cue('proud', .85) + .3)), '#008a3e', '#fff', 34); } },
    necgoffert: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, NECKIT]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['trophy', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🏟️ DE GOFFERT', eb(P(lt, .2, .5)), '#fff', OUT, 36); pill(0, 470, '🔴🟢⚫ FLAGS UP', eb(P(lt, cue('flags', .45), cue('flags', .45) + .3)), '#111', '#fff', 34); pill(0, 560, '🏆 TROPHIES: 0 (SO FAR)', eb(P(lt, cue('trophy', .9), cue('trophy', .9) + .3)), '#ffd400', OUT, 30); } }
  });

  // ---------- West Ham ----------
  const WHUK = { shirt: '#7a263a', stripes: null, trim: '#1bb1e7', pants: '#ffffff' }, ARSK = { shirt: '#ef0107', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  CH.whuS = { skin: '#f0c19a', shirt: '#7a263a', trim: '#1bb1e7', number: '41', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#3a2412', bw: 1, blinkPh: .6 };
  function bubbles(t, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; const r = R7(41); for (let i = 0; i < 18; i++) { const x = r() * 1000 - 500, sp = 80 + r() * 90, rad = 18 + r() * 30, y = 1050 - ((t * sp + r() * 900) % 900); ctx.fillStyle = 'rgba(190,235,255,.35)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 14, y, rad, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 14 - rad * .35, y - rad * .35, rad * .18, 0, 7); ctx.fill(); } ctx.restore(); }
  Object.assign(SHOTS, {
    whu5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['1966', 40, '#ffd400'], ['WORLD CUP 🏆', 28, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['same', .8, { e: 'confident', p: 'crossed' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['eng', .55, { e: 'confident', p: 'pointL' }], ['same', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '⚒️ "WEST HAM WON IT"', eb(P(lt, cue('wc', .3), cue('wc', .3) + .3)), '#7a263a', '#fff', 32); pill(0, 750, '🏴 "ENGLAND DID…"', eb(P(lt, cue('eng', .55), cue('eng', .55) + .3)), '#fff', OUT, 32); pill(0, 840, '🤝 "SAME THING."', eb(P(lt, cue('same', .8), cue('same', .8) + .3)), '#1bb1e7', OUT, 32); } },
    whu6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'despair', p: 'waveR' }], ['big', .4, { e: 'surprised' }], ['bino', .85, { e: 'focused', p: 'pleading' }]], finn: [[0, { e: 'despair', p: 'waveR' }], ['fur', .6, { e: 'neutral', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { if (lt > cue('fur', .6)) runTrack(1030); pill(0, 290, '👋 BYE, UPTON PARK', eb(P(lt, .2, .5)), '#7a263a', '#fff', 32); pill(0, 380, '🏟️ BIGGER…', eb(P(lt, cue('big', .4), cue('big', .4) + .3)), '#fff', OUT, 32); pill(0, 470, '📏 …FURTHER FROM THE PITCH', eb(P(lt, cue('fur', .6), cue('fur', .6) + .3)), '#1bb1e7', OUT, 30); pill(0, 560, '🔭 DAD: BINOCULARS', eb(P(lt, cue('bino', .85), cue('bino', .85) + .3)), '#111', '#fff', 30); } },
    whu8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .68 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['fade', .7, { e: 'shock' }], ['warn', .9, { e: 'nervous', p: 'shrug' }]] },
      extra: (lt, t) => { bubbles(t, P(lt, cue('bub', .3), cue('bub', .3) + .4) * (1 - P(lt, cue('fade', .7), cue('fade', .7) + .6))); pill(0, 400, '🎶 THE CLUB SONG', eb(P(lt, cue('song', .15), cue('song', .15) + .3)), '#7a263a', '#fff', 32); pill(0, 490, '🫧 …ABOUT BUBBLES', eb(P(lt, cue('bub', .3), cue('bub', .3) + .3)), '#1bb1e7', OUT, 32); pill(0, 580, '💀 "FADE AND DIE"', eb(P(lt, cue('fade', .7), cue('fade', .7) + .3)), '#111', '#fff', 32); pill(0, 670, '⚠️ A WARNING?', eb(P(lt, cue('warn', .9), cue('warn', .9) + .3)), '#ffd400', OUT, 30); } },
    whu12: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('lose', .6) ? tvLines([['EUROPE', 26, '#fff'], ['SEMI-FINAL ⭐', 30, '#ffd400']]) : tvLines([['SEMI-FINAL', 26, '#fff'], ['OUT ❌', 36, '#ff8a8a']])), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['books', .35, { e: 'happy', p: 'phone', propR: 'phone' }], ['lose', .6, { e: 'despair', p: 'handsOnHead' }], ['conf', .85, { e: 'despair', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['lose', .6, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 660, '✈️ FLIGHT TO THE FINAL: BOOKED', eb(P(lt, cue('books', .35), cue('books', .35) + .3)), '#fff', OUT, 28); pill(0, 750, '❌ LOST', eb(P(lt, cue('lose', .6), cue('lose', .6) + .3)), '#e8364f', '#fff', 34); pill(0, 840, '📧 BOOKING: STILL SAVED', eb(P(lt, cue('conf', .85), cue('conf', .85) + .3)), '#111', '#fff', 30); } },
    whu13: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .8 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['prague', .55, { e: 'despair', p: 'cheer', m: { jump: 0 } }]], grandpa: [[0, { e: 'happy', p: 'cheer' }], ['home', .7, { e: 'despair', p: 'cheer' }], ['wrong', .9, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#7a263a', '#1bb1e7', '#ffffff']); scoreboard('CHAMPIONS 🏆', ''); if (lt > cue('prague', .55)) tears(-320, 830, t); if (lt > cue('home', .7)) tears(320, 850, t); pill(0, 470, '⏳ FIRST IN 43 YEARS', eb(P(lt, cue('first', .3), cue('first', .3) + .3)), '#7a263a', '#fff', 34); pill(0, 380, '📺 GRANDPA: WRONG CHANNEL', eb(P(lt, cue('wrong', .9), cue('wrong', .9) + .3)), '#fff', OUT, 30); } },
    whu13b: { set: 'flat', flat: bgAirport, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .8 }, whuS: { x: 230, scale: .95 } },
      looks: { whuS: [[null, 0, { shirt: '#7a263a', stripes: null, trim: '#1bb1e7', pants: '#ffffff' }], ['ars', .3, ARSK]] },
      move: { whuS: [[0, 230], ['ars', .3, 230], ['mil', .5, 950]] },
      acts: { dad: [[0, { e: 'neutral' }], ['ars', .3, { e: 'shock', p: 'handsOnHead' }], ['shirt', .8, { e: 'neutral', p: 'idle' }]], finn: [[0, { e: 'happy' }], ['ars', .3, { e: 'shock' }], ['name', .9, { e: 'smirk', p: 'shrug' }]], whuS: [[0, { e: 'neutral', p: 'waveR' }], ['ars', .3, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { shirtIcon(-320, 620, eb(P(lt, cue('shirt', .8), cue('shirt', .8) + .25)) * .9, '#7a263a', null, null); pill(100, 380, '🔴 SOLD TO ARSENAL', eb(P(lt, cue('ars', .3), cue('ars', .3) + .3)), '#ef0107', '#fff', 32); pill(100, 470, '💸 £100M+', eb(P(lt, cue('mil', .5), cue('mil', .5) + .3)), '#fff', OUT, 34); pill(100, 560, '👕 NEW SHIRT: NO NAME', eb(P(lt, cue('name', .9), cue('name', .9) + .3)), '#1bb1e7', OUT, 30); } },
    whu15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, coach: { x: 250, scale: .98 } },
      looks: { coach: [[null, 0, { shirt: '#111111', stripes: null, trim: '#7a263a', pants: '#111111' }], ['next', .45, { shirt: '#3a3f52', stripes: null, trim: '#1bb1e7', pants: '#3a3f52' }]] },
      move: { coach: [[0, 250], ['jan', .3, 250], ['next', .45, 950], ['sep', .65, 250], ['names', .85, 950]] },
      acts: { dad: [[0, { e: 'neutral' }], ['jan', .3, { e: 'surprised', p: 'waveR' }], ['names', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], coach: [[0, { e: 'confident', p: 'hips' }], ['jan', .3, { e: 'despair', p: 'idle', m: { walk: 1 } }], ['sep', .65, { e: 'confident', p: 'waveR', m: { walk: 0 } }], ['sep', .7, { e: 'despair', p: 'idle', m: { walk: 1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('sep', .65) ? 'SACKED: JAN' : 'SACKED: SEPT', ''); pill(0, 470, '🚪 MANAGER: SACKED', eb(P(lt, cue('jan', .3), cue('jan', .3) + .3)), '#e8364f', '#fff', 32); pill(0, 380, '🚪 NEXT ONE: SACKED', eb(P(lt, cue('sep', .65), cue('sep', .65) + .3)), '#e8364f', '#fff', 32); pill(0, 290, '🙉 NAMES: NOT LEARNED', eb(P(lt, cue('names', .85), cue('names', .85) + .3)), '#fff', OUT, 30); } },
    whu16: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('THE TABLE ⬆️', x, y - 110, 38, '#fff', 900); [['20.  ???', '#ff8a8a'], ['19.  ???', '#ff8a8a'], ['18.  ???', '#ff8a8a'], ['17.  WEST HAM 😬', '#ffd400']].forEach(([s, c], i) => { if (lt > cue('bottom', .4) - 1.2 + i * .35) txt(s, x, y - 50 + i * 48, 36, c, 900); }); }), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .86 } },
      acts: { finn: [[0, { e: 'nervous', p: 'nervous' }], ['fast', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => pill(0, 780, "⚡ IT'S FASTER", eb(P(lt, cue('fast', .85), cue('fast', .85) + .3)), '#fff', OUT, 34) },
    whuthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['fight', .75, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 470, '🏆 EUROPE: WON', eb(P(lt, cue('eur', .4), cue('eur', .4) + .3)), '#7a263a', '#fff', 36); pill(0, 560, '⬇️ 2 YEARS LATER: RELEGATION FIGHT', eb(P(lt, cue('fight', .75), cue('fight', .75) + .3)), '#fff', OUT, 28); } },
    whububbles: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['fade', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { bubbles(t, 1 - P(lt, cue('fade', .85), cue('fade', .85) + .5)); pill(0, 380, '🫧 THE BUBBLES FLY', eb(P(lt, .2, .5)), '#1bb1e7', OUT, 34); pill(0, 470, '🎶 THE EAST END SINGS', eb(P(lt, cue('sings', .35), cue('sings', .35) + .3)), '#7a263a', '#fff', 32); pill(0, 560, '💀 …FADE AND DIE', eb(P(lt, cue('fade', .85), cue('fade', .85) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Ajax ----------
  const AJXK = { shirt: '#ffffff', stripes: null, trim: '#d2122e', pants: '#ffffff' }, MUNK = { shirt: '#da291c', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  CH.ajxA = { skin: '#f0c19a', shirt: '#ffffff', trim: '#d2122e', number: '4', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#d8b46a', bw: 1, blinkPh: .2 };
  CH.ajxB = { skin: '#e8b08a', shirt: '#ffffff', trim: '#d2122e', number: '21', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#3a2412', bw: 1, blinkPh: 1.1 };
  CH.ajxC = { skin: '#6b4430', shirt: '#ffffff', trim: '#d2122e', number: '10', pants: '#ffffff', shoes: '#111', hair: 'buzz', hairColor: '#120a05', bw: 1, blinkPh: 1.7 };
  CH.ajxW = { skin: '#b07a52', shirt: '#ffffff', trim: '#d2122e', number: '11', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: .95, blinkPh: .9 };
  Object.assign(SHOTS, {
    ajx5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('AJAX 🏆', x, y - 110, 40, '#fff', 900); if (lt > cue('three', .2)) txt('1971–73: 🏆🏆🏆', x, y - 45, 38, '#ffd400', 900); if (lt > cue('dad', .4)) txt('1995: 🏆', x, y + 10, 38, '#ffd400', 900); if (lt > cue('third', .75)) txt('TODAY: 3RD', x, y + 70, 40, '#ff8a8a', 900); }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -280, scale: .95 }, finn: { x: 230, scale: .56 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['third', .75, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused' }], ['dad', .4, { e: 'ecstatic', p: 'cheer' }], ['third', .75, { e: 'surprised' }], ['nl', .9, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(0, 780, '🇳🇱 …IN THE NETHERLANDS', eb(P(lt, cue('nl', .9), cue('nl', .9) + .3)), '#fff', OUT, 30) },
    ajx7: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .45, { e: 'despair', p: 'idle' }], ['tog', .75, { e: 'confident', p: 'pointR' }], ['dont', .95, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['lose', .45, { e: 'despair' }]] },
      extra: (lt, t) => { if (lt > cue('lose', .45)) rain(t); scoreboard(lt < cue('lose', .45) ? 'EL FINAL ⭐' : 'vs UTD: 0–2', ''); pill(0, 470, '👶 YOUNGEST TEAM EVER', eb(P(lt, cue('young', .25), cue('young', .25) + .3)), '#fff', OUT, 32); pill(0, 380, '🤝 "THEY\'LL STAY TOGETHER"', eb(P(lt, cue('tog', .75), cue('tog', .75) + .3)), '#d2122e', '#fff', 28); pill(0, 290, "❌ THEY DON'T", eb(P(lt, cue('dont', .95), cue('dont', .95) + .3)), '#111', '#fff', 32); } },
    ajx9: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('min', .65) ? tvLines([['vs SPURS', 26, '#fff'], ['3–0 UP 😍', 36, '#7dff9a']]) : tvLines([["95'", 30, '#fff'], ['OUT 💔', 36, '#ff8a8a']])), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .66 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['books', .45, { e: 'happy', p: 'phone', propR: 'phone' }], ['min', .65, { e: 'shock', p: 'handsOnHead' }], ['refund', .9, { e: 'despair', p: 'phone', propR: 'phone' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['min', .65, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 660, '✈️ MADRID: BOOKED', eb(P(lt, cue('books', .45), cue('books', .45) + .3)), '#fff', OUT, 32); pill(0, 750, '⏱️ 95TH MINUTE', eb(P(lt, cue('min', .65), cue('min', .65) + .3)), '#e8364f', '#fff', 32); pill(0, 840, '💸 REFUND: PENDING', eb(P(lt, cue('refund', .9), cue('refund', .9) + .3)), '#111', '#fff', 30); } },
    ajx9b: { set: 'flat', flat: bgAirport, age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -360, scale: .66 }, ajxA: { x: -110, scale: .9 }, ajxB: { x: 120, scale: .9 }, ajxC: { x: 350, scale: .9 } },
      looks: { finn: [[null, 0, AJXK]] },
      move: { ajxA: [[0, -110], ['cap', .2, -110], ['mid', .4, 1000]], ajxB: [[0, 120], ['mid', .4, 120], ['whole', .6, 1000]], ajxC: [[0, 350], ['whole', .6, 350], ['names', .85, 1000]] },
      acts: { finn: [[0, { e: 'happy' }], ['cap', .2, { e: 'surprised', p: 'waveR' }], ['whole', .6, { e: 'despair', p: 'handsOnHead' }], ['names', .85, { e: 'despair', p: 'shrug' }]], ajxA: [[0, { e: 'happy', p: 'waveR' }], ['cap', .2, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], ajxB: [[0, { e: 'happy' }], ['mid', .4, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], ajxC: [[0, { e: 'happy' }], ['whole', .6, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 380, '👋 CAPTAIN: GONE', eb(P(lt, cue('cap', .2), cue('cap', .2) + .3)), '#fff', OUT, 30); pill(0, 470, '👋 MIDFIELDER: GONE', eb(P(lt, cue('mid', .4), cue('mid', .4) + .3)), '#fff', OUT, 30); pill(0, 560, '👋 EVERYONE: GONE', eb(P(lt, cue('whole', .6), cue('whole', .6) + .3)), '#d2122e', '#fff', 30); pill(0, 650, '👕 SHIRTS: NO NAMES', eb(P(lt, cue('names', .85), cue('names', .85) + .3)), '#111', '#fff', 30); } },
    ajx12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -330, scale: 1 }, coach: { x: 110, scale: .98 }, ajxW: { x: 340, scale: .9 } },
      looks: { coach: [[null, 0, { shirt: '#111111', stripes: null, trim: '#d2122e', pants: '#111111' }], ['leaves', .3, MUNK]], ajxW: [[null, 0, { shirt: '#ffffff', stripes: null, trim: '#d2122e', pants: '#ffffff' }], ['wing', .5, MUNK]] },
      move: { coach: [[0, 110], ['ninety', .7, 110], ['laughs', .9, 1000]], ajxW: [[0, 340], ['ninety', .7, 340], ['laughs', .9, 1100]] },
      acts: { dad: [[0, { e: 'surprised' }], ['ninety', .7, { e: 'shock' }], ['laughs', .9, { e: 'laugh', p: 'bellyLaugh' }]], coach: [[0, { e: 'confident', p: 'waveR' }], ['ninety', .7, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], ajxW: [[0, { e: 'happy' }], ['ninety', .7, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 380, '✈️ MANAGER → MAN UTD', eb(P(lt, cue('leaves', .3), cue('leaves', .3) + .3)), '#da291c', '#fff', 30); pill(0, 470, '🏃 + YOUR BEST WINGER', eb(P(lt, cue('wing', .5), cue('wing', .5) + .3)), '#fff', OUT, 30); pill(0, 560, '💰 €95 MILLION', eb(P(lt, cue('ninety', .7), cue('ninety', .7) + .3)), '#ffd400', OUT, 32); pill(0, 650, '😂 DAD: STILL LAUGHING', eb(P(lt, cue('laughs', .9), cue('laughs', .9) + .3)), '#111', '#fff', 30); } },
    ajx13: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['EREDIVISIE', 26, '#fff'], ['LAST: AJAX 😱', 30, '#ff8a8a']])), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -340, scale: 1 }, grandpa: { x: -90, scale: .95 }, finn: { x: 250, scale: .76 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['stops', .6, { e: 'despair', p: 'crossed', m: { lookX: 1 } }]], grandpa: [[0, { e: 'neutral' }], ['mis', .85, { e: 'confident', p: 'pointL' }]], finn: [[0, { e: 'shock' }], ['mis', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '⬇️ LAST. FIRST TIME EVER', eb(P(lt, cue('first', .35), cue('first', .35) + .3)), '#e8364f', '#fff', 30); pill(0, 750, '🙈 DAD: NOT LOOKING', eb(P(lt, cue('stops', .6), cue('stops', .6) + .3)), '#fff', OUT, 30); pill(0, 840, '🤔 GRANDPA: "A TYPO?"', eb(P(lt, cue('mis', .85), cue('mis', .85) + .3)), '#111', '#fff', 30); } },
    ajx15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { dad: [[0, { e: 'confident', p: 'hips' }], ['party', .4, { e: 'ecstatic', p: 'cheer', m: { dance: .6 } }], ['psv', .65, { e: 'shock', p: 'handsOnHead', m: { dance: 0 } }], ['canc', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['psv', .65, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('party', .4), cue('party', .4) + .2) * (1 - P(lt, cue('psv', .65), cue('psv', .65) + .3)), ['#ffffff', '#d2122e', '#ffffff']); scoreboard(lt < cue('psv', .65) ? 'LEAD: +9 ✅' : 'PSV CHAMPS', ''); pill(0, 470, '🎉 PARTY: PLANNED', eb(P(lt, cue('party', .4), cue('party', .4) + .3)), '#fff', OUT, 32); pill(0, 380, '🏆 PSV: CHAMPIONS', eb(P(lt, cue('psv', .65), cue('psv', .65) + .3)), '#e3001b', '#fff', 32); pill(0, 290, '❌ PARTY CANCELLED (AGAIN)', eb(P(lt, cue('canc', .85), cue('canc', .85) + .3)), '#111', '#fff', 28); } },
    ajxthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['else', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '⭐ BEST PLAYERS: MADE HERE', eb(P(lt, cue('make', .4), cue('make', .4) + .3)), '#d2122e', '#fff', 32); pill(0, 560, '🏆 TROPHIES: SOMEWHERE ELSE', eb(P(lt, cue('else', .8), cue('else', .8) + .3)), '#fff', OUT, 30); } },
    ajxarena: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, AJXK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['pack', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🏟️ THE ARENA', eb(P(lt, .2, .5)), '#fff', OUT, 36); pill(0, 470, '❤️🤍 THE YOUNGSTERS', eb(P(lt, cue('young', .35), cue('young', .35) + .3)), '#d2122e', '#fff', 34); pill(0, 560, '🧳 …ALREADY PACKING', eb(P(lt, cue('pack', .9), cue('pack', .9) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Nottingham Forest ----------
  const NFOK = { shirt: '#dd0000', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  Object.assign(SHOTS, {
    nfo5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('table', .6) ? tvLines([['1979 & 1980', 30, '#ffd400'], ['EUROPEAN CUP 🏆🏆', 24, '#fff']]) : tvLines([['CHAMPIONSHIP', 26, '#fff'], ['15TH 😐', 36, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['twice', .35, { e: 'ecstatic', p: 'cheer' }], ['fif', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['twice', .35, { e: 'ecstatic', p: 'cheer' }], ['fif', .85, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🏆🏆 TWICE. IN A ROW.', eb(P(lt, cue('twice', .35), cue('twice', .35) + .3)), '#dd0000', '#fff', 32); pill(0, 750, '😐 TODAY: 15TH', eb(P(lt, cue('fif', .85), cue('fif', .85) + .3)), '#fff', OUT, 32); } },
    nfo6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FOREST TROPHY CABINET', x, y - 110, 34, '#fff', 900); if (lt > cue('more', .3)) { txt('EUROPEAN CUPS: 2 🏆🏆', x, y - 40, 38, '#ffd400', 900); txt('LEAGUE TITLES: 1 🏆', x, y + 20, 38, '#ff8a8a', 900); } }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -270, scale: .95 }, finn: { x: 230, scale: .6 } },
      acts: { grandpa: [[0, { e: 'happy' }], ['normal', .6, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'focused', p: 'pointL' }], ['more', .3, { e: 'surprised' }], ['lying', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => pill(0, 780, lt < cue('lying', .85) ? '👴 GRANDPA: "NORMAL."' : '👩‍🏫 TEACHER: "LIAR."', eb(P(lt, cue('normal', .6), cue('normal', .6) + .3)), lt < cue('lying', .85) ? '#dd0000' : '#fff', lt < cue('lying', .85) ? '#fff' : OUT, 30) },
    nfo9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, coach: { x: 250, scale: .98 } },
      looks: { coach: [[null, 0, { shirt: '#111111', stripes: null, trim: '#dd0000', pants: '#111111' }], ['m2', .2, { shirt: '#3a3f52', stripes: null, trim: '#ffffff', pants: '#3a3f52' }], ['m3', .3, { shirt: '#dd0000', stripes: null, trim: '#ffffff', pants: '#111111' }], ['m4', .4, { shirt: '#ffffff', stripes: null, trim: '#dd0000', pants: '#3a3f52' }]] },
      acts: { dad: [[0, { e: 'neutral' }], ['m4', .4, { e: 'surprised' }], ['out', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], coach: [[0, { e: 'confident', p: 'waveR' }], ['m2', .2, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['m3', .3, { e: 'confident', p: 'hips' }], ['m4', .4, { e: 'happy', p: 'waveR' }]] },
      extra: (lt) => { scoreboard(lt < cue('m2', .2) ? 'MANAGER #1' : lt < cue('m3', .3) ? 'MANAGER #2' : lt < cue('m4', .4) ? 'MANAGER #3' : 'MANAGER #4', ''); pill(0, 470, '🔁 4 MANAGERS, 2 YEARS', eb(P(lt, cue('m4', .4), cue('m4', .4) + .3)), '#dd0000', '#fff', 32); pill(0, 380, '📖 PROGRAMME: OUT OF DATE', eb(P(lt, cue('out', .85), cue('out', .85) + .3)), '#fff', OUT, 30); } },
    nfo13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .76 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dadc', .7, { e: 'despair', p: 'cheer', m: { jump: 0 } }]], grandpa: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer' }], ['gp', .6, { e: 'despair', p: 'cheer' }]], finn: [[0, { e: 'tense', p: 'nervous' }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['you', .85, { e: 'despair', p: 'cheer', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2), ['#dd0000', '#ffffff', '#dd0000']); scoreboard(lt < cue('win', .3) ? 'WEMBLEY 🏟️' : 'PROMOTED ⬆️', ''); if (lt > cue('gp', .6)) tears(320, 850, t); if (lt > cue('dadc', .7)) tears(-320, 830, t); if (lt > cue('you', .85)) tears(0, 960, t); pill(0, 470, '⏳ AFTER 23 YEARS', eb(P(lt, cue('tw', .45), cue('tw', .45) + .3)), '#dd0000', '#fff', 34); pill(0, 380, '😭😭😭 EVERYONE', eb(P(lt, cue('you', .85), cue('you', .85) + .3)), '#fff', OUT, 32); } },
    nfo13b: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('NEW SIGNINGS', x, y - 100, 40, '#fff', 900); const n = Math.max(0, Math.min(30, Math.floor((lt - cue('signs', .2)) * 14))); if (n > 0) txt('✍️ ' + n, x, y - 10, 90, n >= 30 ? '#ff8a8a' : '#ffd400', 900); }), age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { coach: { x: -260, scale: .95 }, finn: { x: 230, scale: .76 } },
      acts: { coach: [[0, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['mgr', .85, { e: 'surprised', p: 'shrug' }]], finn: [[0, { e: 'happy' }], ['thirty2', .4, { e: 'shock', p: 'handsOnHead' }], ['list', .65, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => pill(0, 780, lt < cue('mgr', .85) ? '📋 YOU NEED A LIST' : '📋 …SO DOES THE MANAGER', eb(P(lt, cue('list', .65), cue('list', .65) + .3)), '#fff', OUT, 30) },
    nfo15: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['FOREST', 28, '#fff'], ['−4 POINTS', 36, '#ff8a8a']])), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .82 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['reads', .55, { e: 'focused', p: 'phone', propR: 'phone' }], ['fin', .8, { e: 'ecstatic', p: 'fistPumpR' }]], finn: [[0, { e: 'shock' }], ['tweets', .4, { e: 'surprised' }], ['fin', .8, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '📉 −4 POINTS', eb(P(lt, cue('four', .2), cue('four', .2) + .3)), '#e8364f', '#fff', 34); pill(0, 750, '📱 CLUB TWEETS AT THE REF', eb(P(lt, cue('tweets', .4), cue('tweets', .4) + .3)), '#fff', OUT, 30); pill(0, 840, '🗣️ "FINALLY, SOMEONE SAID IT"', eb(P(lt, cue('fin', .8), cue('fin', .8) + .3)), '#dd0000', '#fff', 28); } },
    nfo16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['eu', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], grandpa: [[0, { e: 'happy' }], ['attic', .85, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], finn: [[0, { e: 'happy', p: 'cheer' }], ['eu', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('eu', .3), cue('eu', .3) + .2), ['#dd0000', '#ffffff', '#ffd400']); scoreboard(lt < cue('eu', .3) ? '7TH ✅' : 'EUROPE! 🌍', ''); pill(0, 470, '⏳ FIRST IN 30 YEARS', eb(P(lt, cue('thirty', .55), cue('thirty', .55) + .3)), '#dd0000', '#fff', 34); pill(0, 380, "🧣 GRANDPA'S OLD SCARF", eb(P(lt, cue('attic', .85), cue('attic', .85) + .3)), '#fff', OUT, 30); } },
    nfo16b: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, coach: { x: 250, scale: .98 } },
      looks: { coach: [[null, 0, { shirt: '#111111', stripes: null, trim: '#dd0000', pants: '#111111' }], ['three', .3, { shirt: '#3a3f52', stripes: null, trim: '#ffffff', pants: '#3a3f52' }], ['days', .5, { shirt: '#ffffff', stripes: null, trim: '#dd0000', pants: '#3a3f52' }]] },
      move: { coach: [[0, 250], ['days', .5, 250], ['milk', .8, 950]] },
      acts: { dad: [[0, { e: 'surprised' }], ['milk', .8, { e: 'smirk', p: 'shrug' }]], coach: [[0, { e: 'confident', p: 'waveR' }], ['days', .5, { e: 'despair', p: 'idle', m: { walk: 1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('days', .5) ? 'MANAGER #2' : 'DAY 39 ❌', ''); pill(0, 470, '🔁 3 MANAGERS, 2 MONTHS', eb(P(lt, cue('three', .3), cue('three', .3) + .3)), '#dd0000', '#fff', 32); pill(0, 380, '📅 ONE LASTED 39 DAYS', eb(P(lt, cue('days', .5), cue('days', .5) + .3)), '#fff', OUT, 32); pill(0, 290, '🥛 MILK LASTS LONGER', eb(P(lt, cue('milk', .8), cue('milk', .8) + .3)), '#fff', OUT, 32); } },
    nfothing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['staying', .8, { e: 'nervous', p: 'nervous' }]] },
      extra: (lt) => { pill(0, 470, '🏆🏆 CONQUERED EUROPE', eb(P(lt, cue('twice', .45), cue('twice', .45) + .3)), '#dd0000', '#fff', 34); pill(0, 560, '😬 STILL: "ARE WE STAYING UP?"', eb(P(lt, cue('staying', .8), cue('staying', .8) + .3)), '#fff', OUT, 28); } },
    nforiver: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }], ['clough', .85, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['clough', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🌳 THE CITY GROUND', eb(P(lt, .2, .5)), '#dd0000', '#fff', 36); pill(0, 470, '🎶 MULL OF KINTYRE', eb(P(lt, cue('mull', .35), cue('mull', .35) + .3)), '#fff', OUT, 34); pill(0, 560, '👴 "CLOUGH WOULD\'VE SORTED IT"', eb(P(lt, cue('clough', .85), cue('clough', .85) + .3)), '#111', '#fff', 28); } }
  });

  // ---------- PSV ----------
  const LIVK = { shirt: '#c8102e', stripes: null, trim: '#ffffff', pants: '#c8102e' };
  CH.psvS = { skin: '#c98f6a', shirt: '#e3001b', stripes: '#ffffff', trim: '#ffffff', number: '22', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#120a05', bw: 1, blinkPh: .4 };
  CH.psvT = { skin: '#f0c19a', shirt: '#e3001b', stripes: '#ffffff', trim: '#ffffff', number: '11', pants: '#111111', shoes: '#111', hair: 'short', hairColor: '#3a2412', bw: 1, blinkPh: 1.3 };
  Object.assign(SHOTS, {
    psv5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['1988', 40, '#ffd400'], ['EUROPEAN CUP 🏆', 26, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['tactics', .6, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['without', .4, { e: 'surprised' }], ['luck', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🤝 KNOCKOUT WINS: 0', eb(P(lt, cue('without', .4), cue('without', .4) + .3)), '#e3001b', '#fff', 32); pill(0, 750, '🧠 DAD: "TACTICS"', eb(P(lt, cue('tactics', .6), cue('tactics', .6) + .3)), '#fff', OUT, 32); pill(0, 840, '🍀 EVERYONE: "LUCK"', eb(P(lt, cue('luck', .85), cue('luck', .85) + .3)), '#111', '#fff', 32); } },
    psv6: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .6 }, barcaKid: { x: 250, scale: .62 } },
      looks: { barcaKid: [[null, 0, AJXK]] },
      acts: { finn: [[0, { e: 'neutral' }], ['farm', .25, { e: 'surprised' }], ['only', .6, { e: 'confident', p: 'hips' }], ['sun', .85, { e: 'ecstatic', p: 'cheer' }]], barcaKid: [[0, { e: 'laugh', p: 'pointL' }], ['sun', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { bubble(250, 760, 'BOEREN! 🚜', eb(P(lt, cue('farm', .25), cue('farm', .25) + .3)) * (lt < cue('sun', .85) ? 1 : 0), 0); pill(0, 400, '👨 "ONLY IF YOU LOSE TO FARMERS"', eb(P(lt, cue('only', .6), cue('only', .6) + .3)), '#fff', OUT, 26); pill(0, 490, '✅ SUNDAY: AJAX BEATEN', eb(P(lt, cue('sun', .85), cue('sun', .85) + .3)), '#e3001b', '#fff', 32); } },
    psv9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9–10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .66 }, psvS: { x: 230, scale: .95 } },
      looks: { psvS: [[null, 0, { shirt: '#e3001b', stripes: '#ffffff', trim: '#ffffff', pants: '#111111' }], ['nap', .55, NAP]] },
      move: { psvS: [[0, 230], ['nap', .55, 230], ['biz', .8, 950]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['sold', .4, { e: 'shock' }], ['biz', .8, { e: 'confident', p: 'crossed' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['sold', .4, { e: 'despair', p: 'idle' }]], psvS: [[0, { e: 'ecstatic', p: 'cheer' }], ['nap', .55, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('sold', .4), cue('sold', .4) + .3), ['#e3001b', '#ffffff', '#e3001b']); scoreboard(lt < cue('sold', .4) ? 'CHAMPIONS 🏆' : 'SOLD 💸', ''); pill(0, 470, '💙 → NAPOLI', eb(P(lt, cue('nap', .55), cue('nap', .55) + .3)), '#12a0d7', '#fff', 34); pill(0, 380, '💼 "THE BUSINESS MODEL"', eb(P(lt, cue('biz', .8), cue('biz', .8) + .3)), '#fff', OUT, 30); } },
    psv13: { set: 'flat', flat: bgCityNight, age: 'AGE 13', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -330, scale: 1 }, finn: { x: -90, scale: .8 }, psvT: { x: 250, scale: .95 } },
      looks: { psvT: [[null, 0, { shirt: '#e3001b', stripes: '#ffffff', trim: '#ffffff', pants: '#111111' }], ['liv', .3, LIVK]] },
      move: { psvT: [[0, 250], ['jan', .45, 250], ['race', .7, 950]] },
      acts: { dad: [[0, { e: 'neutral' }], ['liv', .3, { e: 'shock', p: 'handsOnHead' }], ['stops', .85, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'happy' }], ['liv', .3, { e: 'shock' }], ['race', .7, { e: 'despair', p: 'idle' }]], psvT: [[0, { e: 'neutral' }], ['jan', .45, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt, t) => { snow(t); pill(0, 380, '🔴 SOLD TO LIVERPOOL', eb(P(lt, cue('liv', .3), cue('liv', .3) + .3)), '#c8102e', '#fff', 32); pill(0, 470, '❄️ IN JANUARY', eb(P(lt, cue('jan', .45), cue('jan', .45) + .3)), '#fff', OUT, 32); pill(0, 560, '🏁 MID TITLE RACE', eb(P(lt, cue('race', .7), cue('race', .7) + .3)), '#fff', OUT, 32); pill(0, 650, '💼 BUSINESS MODEL? ❌', eb(P(lt, cue('stops', .85), cue('stops', .85) + .3)), '#111', '#fff', 30); } },
    psv15: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .4 } }], ['out', .7, { e: 'despair', p: 'idle', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .5 } }], ['out', .7, { e: 'despair', p: 'shrug', m: { jump: 0 } }]] },
      extra: (lt, t) => { if (lt > cue('out', .7)) rain(t); else confetti2d(t, P(lt, cue('best', .3), cue('best', .3) + .2), ['#e3001b', '#ffffff', '#e3001b']); scoreboard(lt < cue('champ', .5) ? 'WINS: ' + Math.max(1, Math.min(17, Math.floor(lt * 8))) : lt < cue('out', .7) ? 'UCL R16 ⭐' : 'R16: OUT ❌', ''); pill(0, 470, '🏆 BEST START EVER', eb(P(lt, cue('best', .3), cue('best', .3) + .3)), '#e3001b', '#fff', 34); pill(0, 380, "🌍 EUROPE DOESN'T CARE", eb(P(lt, cue('care', .9), cue('care', .9) + .3)), '#fff', OUT, 30); } },
    psv16: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('win', .6) ? tvLines([['EREDIVISIE', 26, '#fff'], ['AJAX +9 😬', 34, '#ff8a8a']]) : tvLines([['EREDIVISIE', 26, '#fff'], ['PSV 🏆', 38, '#7dff9a']])), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['win', .6, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['party', .9, { e: 'laugh', p: 'bellyLaugh', m: { jump: 0 } }]], finn: [[0, { e: 'despair' }], ['win', .6, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .6), cue('win', .6) + .2), ['#e3001b', '#ffffff', '#e3001b']); pill(0, 660, '⏳ 5 GAMES LEFT', eb(P(lt, cue('five', .3), cue('five', .3) + .3)), '#fff', OUT, 32); pill(0, 750, '🏆 PSV CHAMPIONS!', eb(P(lt, cue('win', .6), cue('win', .6) + .3)), '#e3001b', '#fff', 34); pill(0, 840, '🎉 AJAX PARTY: CANCELLED', eb(P(lt, cue('party', .9), cue('party', .9) + .3)), '#111', '#fff', 30); } },
    psv17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { boss: { x: -330, scale: .95 }, finn: { x: 0, scale: .9 }, coach: { x: 330, scale: .95 } },
      looks: { coach: [[null, 0, { shirt: '#3a3f52', stripes: null, trim: '#ffffff', pants: '#3a3f52' }]] },
      acts: { boss: [[0, { e: 'focused', p: 'phone', propR: 'phone' }], ['best', .85, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], coach: [[0, { e: 'focused', p: 'phone', propR: 'phone' }], ['best', .85, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['leave', .55, { e: 'despair', p: 'idle' }], ['best', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🕵️ SCOUTS > AWAY FANS', eb(P(lt, cue('scouts', .3), cue('scouts', .3) + .3)), '#111', '#fff', 32); pill(0, 470, '👋 THEY TAKE A PLAYER', eb(P(lt, cue('leave', .55), cue('leave', .55) + .3)), '#fff', OUT, 32); pill(0, 560, '⭐ USUALLY THE BEST ONE', eb(P(lt, cue('best', .85), cue('best', .85) + .3)), '#e3001b', '#fff', 30); } },
    psvthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['not', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🏆 LEAGUE: EVERY OTHER YEAR', eb(P(lt, cue('league', .4), cue('league', .4) + .3)), '#e3001b', '#fff', 30); pill(0, 560, '🌍 OUTSIDE NL: 🤷', eb(P(lt, cue('not', .8), cue('not', .8) + .3)), '#fff', OUT, 34); } },
    psvlights: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['year', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '💡 PHILIPS STADION', eb(P(lt, .2, .5)), '#fff', OUT, 36); pill(0, 470, '🎶 ALL OF EINDHOVEN SINGS', eb(P(lt, cue('sings', .35), cue('sings', .35) + .3)), '#e3001b', '#fff', 32); pill(0, 560, '✈️ PLAYERS: 1 YEAR', eb(P(lt, cue('year', .9), cue('year', .9) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Osijek ----------
  const OSIK = { shirt: '#ffffff', stripes: null, trim: '#1f5fbf', pants: '#1f5fbf' }, DZG = { shirt: '#0033a0', stripes: null, trim: '#ffffff', pants: '#0033a0' };
  Object.assign(SHOTS, {
    osi5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('striker', .5) ? tvLines([['1998 WORLD CUP', 24, '#fff'], ['GOLDEN BOOT 👟', 28, '#ffd400']]) : tvLines([['YOUR STRIKER:', 24, '#fff'], ['INJURED 🤕', 34, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['boot', .3, { e: 'ecstatic', p: 'cheer' }], ['inj', .7, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['boot', .3, { e: 'ecstatic', p: 'cheer' }], ['again', .9, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '👟 GOLDEN BOOT!', eb(P(lt, cue('boot', .3), cue('boot', .3) + .3)), '#1f5fbf', '#fff', 34); pill(0, 750, '🤕 INJURED', eb(P(lt, cue('inj', .7), cue('inj', .7) + .3)), '#fff', OUT, 34); pill(0, 840, '🔁 AGAIN.', eb(P(lt, cue('again', .9), cue('again', .9) + .3)), '#111', '#fff', 32); } },
    osi7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('CROATIAN CHAMPIONS', x, y - 110, 36, '#fff', 900); [['a7', '7'], ['a8', '8'], ['a9', '9']].forEach(([c, a], i) => { if (c === 'a7' ? lt > .4 : lt > cue(c, .1)) txt('AGE ' + a + ': DINAMO', x, y - 45 + i * 55, 40, '#7fb2ff', 900); }); }), age: 'AGE 7–9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .66 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { finn: [[0, { e: 'neutral' }], ['a8', .1, { e: 'despair', p: 'crossed' }], ['word', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => pill(0, 780, '📖 DINAMO = "CHAMPION"', eb(P(lt, cue('word', .85), cue('word', .85) + .3)), '#0033a0', '#fff', 32) },
    osi9: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .66 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['next', .65, { e: 'despair', p: 'idle', m: { jump: 0 } }], ['counts', .9, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'tense' }], ['win', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['next', .65, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .3), cue('win', .3) + .2) * (1 - P(lt, cue('next', .65), cue('next', .65) + .3)), ['#1f5fbf', '#ffffff', '#1f5fbf']); scoreboard(lt < cue('win', .3) ? 'vs PSV ⚔️' : lt < cue('next', .65) ? 'vs PSV: 2 WINS' : 'NEXT ROUND: ❌', ''); pill(0, 470, '🏠✈️ HOME & AWAY!', eb(P(lt, cue('away', .45), cue('away', .45) + .3)), '#1f5fbf', '#fff', 34); pill(0, 380, '👨 "IT STILL COUNTS"', eb(P(lt, cue('counts', .9), cue('counts', .9) + .3)), '#fff', OUT, 32); } },
    osi10: { set: 'flat', flat: bgPark, age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 230, scale: .68 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'neutral' }], ['why', .55, { e: 'nervous' }], ['weather', .85, { e: 'happy', p: 'pointR', m: { lookX: 1 } }]], finn: [[0, { e: 'surprised' }], ['why', .55, { e: 'focused', p: 'pleading' }], ['weather', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 400, '🏆 EVEN RIJEKA: CHAMPIONS', eb(P(lt, cue('rij', .3), cue('rij', .3) + .3)), '#fff', OUT, 30); pill(0, 490, '❓ "WHY NOT US?"', eb(P(lt, cue('why', .55), cue('why', .55) + .3)), '#1f5fbf', '#fff', 32); pill(0, 580, '🌦️ "NICE WEATHER, EH?"', eb(P(lt, cue('weather', .85), cue('weather', .85) + .3)), '#ffd400', OUT, 30); } },
    osi12: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['TROPHY CABINET', 22, '#fff'], ['COUNT: 1', 34, '#ffd400']])), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 300, scale: .76 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }], ['sun', .85, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'neutral', p: 'crossed' }], ['sun', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { trophy(0, 790, .55 * eb(P(lt, .2, .5)), t, 'CUP 1999'); pill(0, 660, '🏆 1999. JUST THE ONE.', eb(P(lt, cue('nine', .45), cue('nine', .45) + .3)), '#1f5fbf', '#fff', 30); pill(0, 900, '🧹 DUSTED EVERY SUNDAY', eb(P(lt, cue('sun', .85), cue('sun', .85) + .3)), '#fff', OUT, 30); } },
    osi15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .84 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['cries', .55, { e: 'despair', p: 'cheer' }]], grandpa: [[0, { e: 'neutral', p: 'crossed' }], ['misses', .75, { e: 'despair', p: 'idle' }], ['rain', .9, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { if (lt > cue('rain', .9)) rain(t); scoreboard('NEW STADIUM 🏟️', ''); if (lt > cue('cries', .55)) tears(-320, 830, t); pill(0, 470, '🏟️ SEATS, ROOF, EVERYTHING', eb(P(lt, cue('roof', .35), cue('roof', .35) + .3)), '#1f5fbf', '#fff', 30); pill(0, 380, '👴 MISSES THE RAIN ☔', eb(P(lt, cue('rain', .9), cue('rain', .9) + .3)), '#fff', OUT, 32); } },
    osi16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['next', .5, { e: 'confident', p: 'pointR' }]], grandpa: [[0, { e: 'neutral' }], ['gp', .75, { e: 'smirk', p: 'pointL' }]], finn: [[0, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { scoreboard('DINAMO: 1ST', ''); pill(0, 470, '🗣️ DAD: "NEXT YEAR."', eb(P(lt, cue('next', .5), cue('next', .5) + .3)), '#fff', OUT, 32); pill(0, 380, '👴 "SAID THAT IN 1992."', eb(P(lt, cue('gp', .75), cue('gp', .75) + .3)), '#1f5fbf', '#fff', 30); } },
    osithing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['bel', .8, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 470, '🥈 BEHIND DINAMO: EVERY YEAR', eb(P(lt, cue('every', .4), cue('every', .4) + .3)), '#0033a0', '#fff', 30); pill(0, 560, '☀️ EVERY SUMMER: BELIEVE', eb(P(lt, cue('bel', .8), cue('bel', .8) + .3)), '#fff', OUT, 30); } },
    osikohorta: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, OSIK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['any', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🔵⚪ THE KOHORTA SINGS', eb(P(lt, .2, .5)), '#1f5fbf', '#fff', 34); pill(0, 470, '🌾 ALL OF SLAVONIA', eb(P(lt, cue('slav', .4), cue('slav', .4) + .3)), '#fff', OUT, 34); pill(0, 560, '🏆 …DINAMO WINS ANYWAY', eb(P(lt, cue('any', .85), cue('any', .85) + .3)), '#0033a0', '#fff', 30); } }
  });

  // ---------- Aston Villa ----------
  const AVLK = { shirt: '#670e36', stripes: null, trim: '#95bfe5', pants: '#ffffff' }, MCIK = { shirt: '#6cabdd', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  CH.avlS = { skin: '#f0c19a', shirt: '#670e36', trim: '#95bfe5', number: '10', pants: '#ffffff', shoes: '#111', hair: 'short', hairColor: '#3a2412', bw: 1, blinkPh: .5 };
  Object.assign(SHOTS, {
    avl5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('table', .6) ? tvLines([['1982', 40, '#ffd400'], ['EUROPEAN CUP 🏆', 26, '#fff']]) : tvLines([['PREMIER LEAGUE', 24, '#fff'], ['18TH 😬', 36, '#ff8a8a']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['one', .4, { e: 'ecstatic', p: 'cheer' }], ['rel', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['one', .4, { e: 'ecstatic', p: 'cheer' }], ['rel', .85, { e: 'shock', p: 'handsOnHead' }]] },
      extra: (lt) => { pill(0, 660, '🏆 1–0 vs BAYERN', eb(P(lt, cue('one', .4), cue('one', .4) + .3)), '#670e36', '#fff', 34); pill(0, 750, '😬 TODAY: RELEGATION FIGHT', eb(P(lt, cue('rel', .85), cue('rel', .85) + .3)), '#fff', OUT, 30); } },
    avl7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['char', .8, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['char', .8, { e: 'surprised', p: 'shrug' }]] },
      extra: (lt, t) => { rain(t); scoreboard(lt < cue('sev', .3) ? 'RELEGATED ⬇️' : 'POINTS: 17', ''); pill(0, 470, '📉 WORST SEASON EVER', eb(P(lt, cue('worst', .55), cue('worst', .55) + .3)), '#e8364f', '#fff', 32); pill(0, 380, '💪 "CHARACTER BUILDING"', eb(P(lt, cue('char', .8), cue('char', .8) + .3)), '#fff', OUT, 30); } },
    avl9: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 9–10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .68 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .3, { e: 'despair', p: 'idle' }], ['a10', .5, { e: 'tense', p: 'pleading' }], ['win', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['built', .9, { e: 'confident', p: 'thumbsUpR', handR: 'thumb', m: { jump: 0 } }]], finn: [[0, { e: 'tense' }], ['lose', .3, { e: 'despair' }], ['win', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { if (lt > cue('lose', .3) && lt < cue('a10', .5)) rain(t); confetti2d(t, P(lt, cue('win', .7), cue('win', .7) + .2), ['#670e36', '#95bfe5', '#ffffff']); scoreboard(lt < cue('lose', .3) ? 'WEMBLEY 🏟️' : lt < cue('a10', .5) ? 'WEMBLEY: LOST' : lt < cue('win', .7) ? 'WEMBLEY #2' : 'PROMOTED ⬆️', ''); pill(0, 470, '💪 CHARACTER: BUILT', eb(P(lt, cue('built', .9), cue('built', .9) + .3)), '#670e36', '#fff', 32); } },
    avl12: { set: 'flat', flat: bgAirport, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .76 }, avlS: { x: 230, scale: .95 } },
      looks: { avlS: [[null, 0, { shirt: '#670e36', stripes: null, trim: '#95bfe5', pants: '#ffffff' }], ['city', .3, MCIK]] },
      move: { avlS: [[0, 230], ['city', .3, 230], ['back', .7, 950]] },
      acts: { dad: [[0, { e: 'neutral' }], ['city', .3, { e: 'shock', p: 'handsOnHead' }], ['back', .7, { e: 'confident', p: 'waveR' }], ['doesnt', .95, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'happy' }], ['city', .3, { e: 'shock' }], ['doesnt', .95, { e: 'despair', p: 'shrug' }]], avlS: [[0, { e: 'neutral', p: 'waveR' }], ['city', .3, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(100, 380, '🩵 SOLD TO MAN CITY', eb(P(lt, cue('city', .3), cue('city', .3) + .3)), '#6cabdd', OUT, 32); pill(100, 470, '💸 £100 MILLION', eb(P(lt, cue('hund', .5), cue('hund', .5) + .3)), '#fff', OUT, 32); pill(100, 560, '👨 "HE\'LL COME BACK"', eb(P(lt, cue('back', .7), cue('back', .7) + .3)), '#670e36', '#fff', 30); pill(100, 650, "❌ HE DOESN'T", eb(P(lt, cue('doesnt', .95), cue('doesnt', .95) + .3)), '#111', '#fff', 30); } },
    avl12b: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, coach: { x: 250, scale: .98 } },
      looks: { coach: [[null, 0, { shirt: '#c8102e', stripes: null, trim: '#ffffff', pants: '#111111' }]] },
      move: { coach: [[0, 250], ['eleven', .4, 250], ['gone', .6, 950]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['gone', .6, { e: 'despair', p: 'idle' }], ['scarf', .85, { e: 'neutral', p: 'cheer', propR: 'scarf' }]], coach: [[0, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }], ['eleven', .4, { e: 'neutral', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('eleven', .4) ? 'NEW MANAGER ⭐' : 'MONTH 11: 👋', ''); pill(0, 470, '🔴 A LIVERPOOL LEGEND', eb(P(lt, .2, .5)), '#c8102e', '#fff', 32); pill(0, 380, '👋 11 MONTHS: GONE', eb(P(lt, cue('gone', .6), cue('gone', .6) + .3)), '#fff', OUT, 32); pill(0, 290, '🧣 DAD KEEPS THE SCARF', eb(P(lt, cue('scarf', .85), cue('scarf', .85) + .3)), '#670e36', '#fff', 30); } },
    avl15: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .84 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['bay', .5, { e: 'tense', p: 'pleading' }], ['win', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], grandpa: [[0, { e: 'happy', p: 'cheer' }], ['seen', .9, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['bay', .5, { e: 'tense', p: 'nervous' }], ['win', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .7), cue('win', .7) + .2), ['#670e36', '#95bfe5', '#ffffff']); scoreboard(lt < cue('bay', .5) ? 'UCL ⭐' : lt < cue('win', .7) ? 'vs BAYERN' : '1–0 ✅', ''); pill(0, 470, '⏳ FIRST IN 41 YEARS', eb(P(lt, cue('forty', .3), cue('forty', .3) + .3)), '#670e36', '#fff', 34); pill(0, 380, '👴 "I\'VE SEEN THIS BEFORE"', eb(P(lt, cue('seen', .9), cue('seen', .9) + .3)), '#fff', OUT, 30); } },
    avl16: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('out', .45) ? tvLines([['QUARTER-FINAL', 24, '#fff'], ['SO CLOSE…', 30, '#ffd400']]) : tvLines([['QUARTER-FINAL', 24, '#fff'], ['OUT 💔', 36, '#ff8a8a']])), age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .86 } },
      acts: { grandpa: [[0, { e: 'tense', p: 'pleading' }], ['out', .45, { e: 'neutral', p: 'crossed' }], ['whole', .7, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'tense', p: 'nervous' }], ['out', .45, { e: 'despair', p: 'handsOnHead' }], ['right', .9, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 660, '👴 "WE WON THE WHOLE THING"', eb(P(lt, cue('whole', .7), cue('whole', .7) + .3)), '#670e36', '#fff', 28); pill(0, 750, '😒 ANNOYINGLY: RIGHT', eb(P(lt, cue('right', .9), cue('right', .9) + .3)), '#fff', OUT, 32); } },
    avlthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['three', .75, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🏆 CHAMPIONS OF EUROPE', eb(P(lt, cue('champ', .4), cue('champ', .4) + .3)), '#670e36', '#fff', 34); pill(0, 560, '⬇️ 3 YEARS IN THE CHAMPIONSHIP', eb(P(lt, cue('three', .75), cue('three', .75) + .3)), '#fff', OUT, 28); } },
    avlholte: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['ticket', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { if (lt > cue('king', .75)) crown(0, 640, .9 * eb(P(lt, cue('king', .75), cue('king', .75) + .3))); pill(0, 380, '🏟️ VILLA PARK', eb(P(lt, .2, .5)), '#670e36', '#fff', 36); pill(0, 470, '🦁 THE HOLTE END SINGS', eb(P(lt, cue('holte', .35), cue('holte', .35) + .3)), '#95bfe5', OUT, 32); pill(0, 560, '👑 FUTURE KING: NO TICKET', eb(P(lt, cue('ticket', .9), cue('ticket', .9) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Hajduk Split ----------
  const HJDK = { shirt: '#ffffff', stripes: null, trim: '#d8232a', pants: '#123a87' };
  function flares(t, k) { if (k <= 0) return; ctx.save(); for (let i = 0; i < 8; i++) { const x = -455 + i * 130, y = 800 + (i % 2) * 34; for (let j = 0; j < 4; j++) { const ph = (t * .35 + j / 4 + i * .13) % 1; ctx.globalAlpha = .28 * k * (1 - ph); ctx.fillStyle = '#c9c4cc'; ctx.beginPath(); ctx.arc(x + Math.sin(t + j + i) * 25, y - 40 - ph * 520, 30 + ph * 70, 0, 7); ctx.fill(); } const g = ctx.createRadialGradient(x, y, 4, x, y, 90); g.addColorStop(0, 'rgba(255,90,40,.9)'); g.addColorStop(1, 'rgba(255,40,20,0)'); ctx.globalAlpha = k * (.75 + .25 * Math.sin(t * 17 + i)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y - 6, 9 + Math.sin(t * 23 + i) * 3, 0, 7); ctx.fill(); } ctx.restore(); }
  function bgPoljud(t) {
    skyDay(t);
    ctx.fillStyle = '#2b8fd6'; ctx.fillRect(0, 930, W, 300); ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 5; for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 1000 + r * 70 + Math.sin(x / 60 + t * 2 + r) * 8; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 6;
    ctx.fillStyle = '#123a87'; ctx.beginPath(); ctx.moveTo(110, 930); ctx.lineTo(110, 800); ctx.quadraticCurveTo(540, 700, 970, 800); ctx.lineTo(970, 930); ctx.closePath(); ctx.fill(); ctx.stroke();
    const r = R7(11); for (let i = 0; i < 260; i++) { const x = 130 + r() * 820, y = 805 + r() * 115; ctx.fillStyle = r() < .55 ? '#ffffff' : (r() < .5 ? '#d8232a' : '#7fb2ff'); ctx.fillRect(x, y + Math.sin(t * 6 + i) * 2, 9, 9); }
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(60, 820); ctx.quadraticCurveTo(540, 470, 1020, 820); ctx.lineTo(1020, 780); ctx.quadraticCurveTo(540, 400, 60, 780); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; for (let i = 1; i < 16; i++) { const f = i / 16, x = 60 + f * 960, y1 = 780 - Math.sin(f * Math.PI) * 190, y2 = 820 - Math.sin(f * Math.PI) * 175; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); }
    floor(1230, '#5cbf4f', '#52b346');
  }
  function flagBoxes(k, labels) { if (k <= 0) return; labels.forEach((l, i) => { const kk = eb(P(k * labels.length, i, i + 1)); if (kk <= 0) return; const x = -120 + (i % 3) * 120, y = 780 - Math.floor(i / 3) * 95; ctx.save(); ctx.translate(x, y); ctx.scale(kk, kk); ctx.fillStyle = '#c8955a'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillRect(-55, -42, 110, 84); ctx.strokeRect(-55, -42, 110, 84); txt('🚩 ' + l, 0, 4, 24, OUT, 900); ctx.restore(); }); }
  Object.assign(SHOTS, {
    hjd5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('pub', .45) ? tvLines([['1911', 40, '#ffd400'], ['FOUNDED BY STUDENTS 🎓', 22, '#fff']]) : tvLines([['1911 · PRAGUE 🇨🇿', 26, '#ffd400'], ['IN A PUB 🍺', 32, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['pub', .45, { e: 'ecstatic', p: 'cheer' }], ['explains', .85, { e: 'surprised', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['pub', .45, { e: 'surprised' }], ['explains', .85, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🎓 STUDENTS', eb(P(lt, cue('students', .3), cue('students', .3) + .3)), '#123a87', '#fff', 34); pill(0, 750, '🍺 IN A PUB', eb(P(lt, cue('pub', .45), cue('pub', .45) + .3)), '#ffd400', OUT, 34); pill(0, 840, '💡 EXPLAINS A LOT', eb(P(lt, cue('explains', .85), cue('explains', .85) + .3)), '#fff', OUT, 32); } },
    hjd7: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 230, scale: .64 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'neutral' }], ['two', .3, { e: 'nervous', p: 'shrug' }], ['any', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'focused', p: 'pleading' }], ['born', .55, { e: 'shock' }], ['any', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 400, '❓ "LAST LEAGUE TITLE?"', eb(P(lt, .3, .6)), '#fff', OUT, 32); pill(0, 490, '🏆 2005', eb(P(lt, cue('two', .3), cue('two', .3) + .3)), '#123a87', '#fff', 40); pill(0, 580, '👶 NOT EVEN BORN', eb(P(lt, cue('born', .55), cue('born', .55) + .3)), '#fff', OUT, 32); pill(0, 670, '⏳ "ANY YEAR NOW"', eb(P(lt, cue('any', .85), cue('any', .85) + .3)), '#d8232a', '#fff', 32); } },
    hjd8: { set: 'flat', flat: bgBeach, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -120, scale: .7 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { finn: [[0, { e: 'despair', p: 'idle' }], ['photo', .45, { e: 'angry', p: 'idle', propR: 'phone' }], ['sea', .85, { e: 'smirk', p: 'idle', propR: 'phone' }]] },
      extra: (lt, t) => { gull(300, 520 + Math.sin(t * 2) * 15, .9, t, false); pill(-60, 380, '🏆 DINAMO. AGAIN.', eb(P(lt, .3, .6)), '#0033a0', '#fff', 34); pill(-60, 470, '📱 ZAGREB KID: 🏆📸', eb(P(lt, cue('photo', .45), cue('photo', .45) + .3)), '#fff', OUT, 30); pill(-60, 560, '📱 YOU: 🌊☀️📸', eb(P(lt, cue('sea', .85), cue('sea', .85) + .3)), '#ffd400', OUT, 32); } },
    hjd10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('UEFA CUP SEMI-FINAL', x, y - 100, 34, '#fff', 900); if (lt > cue('tott', .35)) txt('1984 · vs TOTTENHAM', x, y - 40, 36, '#ffd400', 900); if (lt > cue('away', .5)) txt('OUT ON AWAY GOALS ❌', x, y + 20, 34, '#ff8a8a', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 240, scale: .7 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointL' }], ['away', .5, { e: 'angry', p: 'crossed', m: { tremble: .3 } }], ['abolished', .88, { e: 'angry', p: 'pointR', m: { tremble: .5 } }]], finn: [[0, { e: 'focused' }], ['away', .5, { e: 'surprised' }], ['abolished', .88, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 780, '😤 STILL NOT FORGIVEN', eb(P(lt, cue('forgiven', .7), cue('forgiven', .7) + .3)), '#d8232a', '#fff', 32); pill(0, 870, '🗑️ RULE ABOLISHED: 2021', eb(P(lt, cue('abolished', .88), cue('abolished', .88) + .3)), '#fff', OUT, 30); } },
    hjd12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 230, scale: .76 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['shouting', .85, { e: 'angry', p: 'pointR', m: { tremble: .3 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'slip' }], ['managers', .5, { e: 'surprised', p: 'idle' }], ['shouting', .85, { e: 'angry', p: 'pointL', m: { tremble: .3 } }]] },
      extra: (lt) => { pill(0, 380, '🪪 CLUB MEMBER!', eb(P(lt, cue('member', .2), cue('member', .2) + .3)), '#123a87', '#fff', 34); pill(0, 470, '🤝 OWNED BY THE FANS', eb(P(lt, cue('belongs', .35), cue('belongs', .35) + .3)), '#fff', OUT, 32); pill(0, 560, '👔 100,000 MANAGERS', eb(P(lt, cue('managers', .5), cue('managers', .5) + .3)), '#d8232a', '#fff', 34); const s = cue('shouting', .85); [['4-4-2!', -380, 690], ['3-5-2!', 380, 700], ['ATTACK!', -300, 800], ['SUB HIM!', 330, 810], ['PARK THE BUS!', 0, 680]].forEach(([b, x, y], i) => bubble(x, y, b, eb(P(lt, s + i * .15, s + i * .15 + .25)), 0)); } },
    hjd14: { set: 'flat', flat: bgCityNight, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .82 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['imagine', .85, { e: 'surprised', p: 'idle', m: { jump: 0 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['imagine', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'cup', m: { jump: .6 } }], ['imagine', .85, { e: 'focused', p: 'idle', propR: 'cup', m: { jump: 0 } }]] },
      extra: (lt, t) => { flares(t, 1 - P(lt, cue('imagine', .85), cue('imagine', .85) + .5)); confetti2d(t, 1 - P(lt, cue('imagine', .85), cue('imagine', .85) + .5), ['#ffffff', '#123a87', '#d8232a']); pill(0, 380, '🏆 CROATIAN CUP!', eb(P(lt, .2, .5)), '#123a87', '#fff', 36); pill(0, 470, '🔥 FLARES · 🎆 FIREWORKS', eb(P(lt, cue('flares', .45), cue('flares', .45) + .3)), '#fff', OUT, 30); pill(0, 560, '🌊 INTO THE HARBOUR!', eb(P(lt, cue('harbour', .6), cue('harbour', .6) + .3)), '#2b8fd6', '#fff', 32); pill(0, 650, '🤔 …IMAGINE THE LEAGUE', eb(P(lt, cue('imagine', .85), cue('imagine', .85) + .3)), '#ffd400', OUT, 32); } },
    hjd15: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 230, scale: .82 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .55, { e: 'despair', p: 'handsOnHead' }], ['further', .9, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .55, { e: 'shock', p: 'handsOnHead' }], ['further', .9, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .55) ? 'U19 FINAL ⭐' : 'FINAL: 0–5', ''); pill(0, 470, '🌟 THE FUTURE: BRIGHT!', eb(P(lt, cue('bright', .3), cue('bright', .3) + .3)) * (1 - P(lt, cue('lose', .55), cue('lose', .55) + .2)), '#ffd400', OUT, 32); pill(0, 470, '🔭 THE FUTURE: FURTHER AWAY', eb(P(lt, cue('further', .9), cue('further', .9) + .3)), '#fff', OUT, 30); } },
    hjd16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .86 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['home', .2, { e: 'despair', p: 'handsOnHead' }]], grandpa: [[0, { e: 'tense' }], ['home', .2, { e: 'angry', p: 'crossed' }]], finn: [[0, { e: 'tense', p: 'nervous' }], ['home', .2, { e: 'despair', p: 'idle' }], ['stadium', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { scoreboard(lt < cue('home', .2) ? 'EUROPE 🌍' : 'HOME: 0–1 ❌', ''); pill(0, 470, '🏘️ THEIR TOWN: 27,000', eb(P(lt, cue('town', .55), cue('town', .55) + .3)), '#fff', OUT, 32); pill(0, 380, '🏟️ YOUR STADIUM: 34,000', eb(P(lt, cue('stadium', .85), cue('stadium', .85) + .3)), '#123a87', '#fff', 32); } },
    hjd17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -220, scale: 1 }, finn: { x: 240, scale: .88 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['may', .45, { e: 'despair', p: 'idle', propR: null }], ['other', .88, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['may', .45, { e: 'despair', p: 'handsOnHead' }], ['other', .88, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { if (lt < cue('may', .45)) snow(t); scoreboard(lt < cue('may', .45) ? '🎄 1ST: HAJDUK' : 'MAY: 🏆 ❌', ''); pill(0, 470, '🚩 NEW FLAG!', eb(P(lt, cue('flag', .25), cue('flag', .25) + .3)) * (1 - P(lt, cue('may', .45), cue('may', .45) + .2)), '#fff', OUT, 34); pill(0, 470, '📦 BACK IN THE BOX', eb(P(lt, cue('box', .7), cue('box', .7) + .3)), '#c8955a', OUT, 32); flagBoxes(P(lt, cue('other', .88), cue('other', .88) + 1.2), ['2006', '2010', '2014', '2019', '2021', '2025']); } },
    hjdthing: { set: 'flat', flat: bgPoljud, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['sell', .8, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { gull(-330, 330 + Math.sin(t * 2) * 12, .7, t, false); pill(0, 380, '🏆 LAST TITLE: 2005', eb(P(lt, cue('thousand', .4), cue('thousand', .4) + .3)), '#123a87', '#fff', 34); pill(0, 470, '🏟️ STILL SOLD OUT', eb(P(lt, cue('sell', .8), cue('sell', .8) + .3)), '#fff', OUT, 34); } },
    hjdtorcida: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, HJDK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }], ['forever', .65, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['titles', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { flares(t, P(lt, .1, .8)); pill(0, 290, '🔥 TORCIDA · SINCE 1950', eb(P(lt, .2, .5)), '#d8232a', '#fff', 34); pill(0, 380, '🌊 ALL OF DALMATIA', eb(P(lt, cue('dalmatia', .4), cue('dalmatia', .4) + .3)), '#fff', OUT, 34); pill(0, 470, '♾️ HAJDUK LIVES FOREVER', eb(P(lt, cue('forever', .65), cue('forever', .65) + .3)), '#123a87', '#fff', 34); pill(0, 560, "🏆 …THE TITLES DON'T", eb(P(lt, cue('titles', .9), cue('titles', .9) + .3)), '#ffd400', OUT, 32); } }
  });

  // ---------- Cardiff City ----------
  const CDFK = { shirt: '#0070b5', stripes: null, trim: '#ffffff', pants: '#ffffff' }, CDFR = { shirt: '#d0021b', stripes: null, trim: '#111111', pants: '#111111' };
  function yoyo(x, y, ph, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; const yy = y + (1 - Math.abs(Math.cos(ph * Math.PI))) * 260; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x, yy); ctx.stroke(); ctx.lineWidth = 6; ctx.fillStyle = '#0070b5'; ctx.beginPath(); ctx.arc(x, yy, 42, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, yy, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  Object.assign(SHOTS, {
    cdf5: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('FA CUP WINNERS', x, y - 100, 38, '#fff', 900); txt('1927 🏆', x, y - 40, 44, '#ffd400', 900); if (lt > cue('only', .3)) txt('ONLY CLUB OUTSIDE ENGLAND', x, y + 20, 28, '#7fd8ff', 900); }), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointL' }], ['only', .3, { e: 'ecstatic', p: 'cheer' }], ['either', .9, { e: 'nervous', p: 'shrug' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['like', .5, { e: 'happy', p: 'pleading' }], ['either', .9, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 780, '❓ "WHAT WAS IT LIKE?"', eb(P(lt, cue('like', .5), cue('like', .5) + .3)), '#fff', OUT, 32); pill(0, 870, "👴 HE WASN'T BORN EITHER", eb(P(lt, cue('either', .9), cue('either', .9) + .3)), '#0070b5', '#fff', 30); } },
    cdf7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['pens', .45, { e: 'tense', p: 'pleading' }], ['lose', .65, { e: 'despair', p: 'handsOnHead' }], ['moral', .88, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['pens', .45, { e: 'tense', p: 'nervous' }], ['lose', .65, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('pens', .45) ? 'vs LIVERPOOL' : lt < cue('lose', .65) ? 'PENALTIES 😰' : 'LOST ON PENS', ''); pill(0, 470, '🏟️ FIRST WEMBLEY FINAL!', eb(P(lt, .2, .5)), '#0070b5', '#fff', 32); pill(0, 380, '🏅 "MORAL VICTORY"', eb(P(lt, cue('moral', .88), cue('moral', .88) + .3)), '#fff', OUT, 32); } },
    cdf7b: { set: 'flat', flat: bgPark, age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .64 }, grandpa: { x: 240, scale: .95 } },
      looks: { grandpa: [[null, 0, CDFK]] }, postLooks: { finn: [['red', .3, CDFR]] },
      acts: { finn: [[0, { e: 'happy' }], ['red', .3, { e: 'shock', p: 'handsOnHead' }], ['blue2', .6, { e: 'despair', p: 'shrug' }]], grandpa: [[0, { e: 'neutral' }], ['red', .3, { e: 'angry', p: 'crossed' }], ['anyway', .75, { e: 'confident', p: 'hips' }]] },
      extra: (lt) => { pill(0, 400, '🔵 ➡ 🔴 NEW KIT', eb(P(lt, cue('red', .3), cue('red', .3) + .3)), '#d0021b', '#fff', 34); pill(0, 490, '🐦 BLUEBIRDS… IN RED', eb(P(lt, cue('bluebirds', .5), cue('bluebirds', .5) + .3)), '#fff', OUT, 32); pill(0, 580, '👴 WEARS BLUE ANYWAY', eb(P(lt, cue('anyway', .75), cue('anyway', .75) + .3)), '#0070b5', '#fff', 32); pill(0, 670, '📅 FOR 3 YEARS', eb(P(lt, cue('three', .92), cue('three', .92) + .3)), '#ffd400', OUT, 32); } },
    cdf8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .68 } },
      postLooks: { finn: [['x', 0, CDFR]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['swansea', .55, { e: 'shock', p: 'handsOnHead', m: { jump: 0 } }], ['losing', .9, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['swansea', .55, { e: 'shock', p: 'idle', m: { jump: 0 } }], ['losing', .9, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('swansea', .55), cue('swansea', .55) + .4), ['#d0021b', '#ffffff', '#0070b5']); scoreboard(lt < cue('swansea', .55) ? 'CHAMPIONS 🏆' : 'SWANSEA: 🏆', ''); pill(0, 470, '⬆️ PREMIER LEAGUE!', eb(P(lt, cue('premier', .3), cue('premier', .3) + .3)), '#d0021b', '#fff', 34); pill(0, 380, '🦢 SWANSEA WIN AT WEMBLEY', eb(P(lt, cue('swansea', .55), cue('swansea', .55) + .3)), '#fff', OUT, 30); pill(0, 290, '😩 FEELS LIKE LOSING', eb(P(lt, cue('losing', .9), cue('losing', .9) + .3)), '#111', '#fff', 30); } },
    cdf9: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['PREMIER LEAGUE', 24, '#fff'], ['20TH ⬇️', 36, '#ff8a8a']])), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 240, scale: .7 } },
      postLooks: { finn: [['x', 0, CDFR]] },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['beat', .5, { e: 'confident', p: 'pointR' }], ['every', .8, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['beat', .5, { e: 'neutral' }], ['every', .8, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '⬇️ RELEGATED', eb(P(lt, .2, .5)), '#d0021b', '#fff', 34); pill(0, 750, '👨 "AT LEAST WE BEAT SWANSEA"', eb(P(lt, cue('beat', .5), cue('beat', .5) + .3)), '#fff', OUT, 28); pill(0, 840, '📅 EVERY DAY. FOR A YEAR.', eb(P(lt, cue('every', .8), cue('every', .8) + .3)), '#0070b5', '#fff', 30); } },
    cdf13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13–14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .82 }, mum: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['a14', .35, { e: 'despair', p: 'handsOnHead' }], ['yoyo', .6, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['a14', .35, { e: 'despair', p: 'idle' }]], mum: [[0, { e: 'neutral', p: 'crossed' }], ['waste', .85, { e: 'angry', p: 'pointL' }]] },
      extra: (lt, t) => { scoreboard(lt < cue('a14', .35) ? 'PROMOTED ⬆️' : 'RELEGATED ⬇️', ''); yoyo(0, 470, lt * .7, P(lt, cue('yoyo', .6), cue('yoyo', .6) + .3)); pill(0, 380, '🪀 YO-YO CLUB', eb(P(lt, cue('yoyo', .6), cue('yoyo', .6) + .3)), '#0070b5', '#fff', 32); pill(0, 290, '👩 "WASTE OF A SEASON TICKET"', eb(P(lt, cue('waste', .85), cue('waste', .85) + .3)), '#fff', OUT, 28); } },
    cdf19: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 19', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .98 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['yoyos', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'shock', p: 'handsOnHead' }], ['third', .65, { e: 'despair', p: 'idle' }], ['yoyos', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { rain(t); scoreboard('LEAGUE ONE 📉', ''); pill(0, 470, '🏙️ THE CAPITAL OF WALES…', eb(P(lt, cue('capital', .45), cue('capital', .45) + .3)), '#fff', OUT, 30); pill(0, 380, '3️⃣ …IN THE THIRD TIER', eb(P(lt, cue('third', .65), cue('third', .65) + .3)), '#d0021b', '#fff', 30); yoyo(0, 560, lt * .7, P(lt, cue('yoyos', .85), cue('yoyos', .85) + .3)); } },
    cdfthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['remind', .75, { e: 'smirk', p: 'pointR' }]] },
      extra: (lt, t) => { trophy(0, 640, .5 * eb(P(lt, cue('cup', .3), cue('cup', .3) + .3)), t, 'FA CUP 1927'); pill(0, 380, '🗓️ NEARLY 100 YEARS AGO', eb(P(lt, cue('hundred', .5), cue('hundred', .5) + .3)), '#0070b5', '#fff', 32); pill(0, 470, '📢 …FOR ANOTHER 100', eb(P(lt, cue('remind', .75), cue('remind', .75) + .3)), '#fff', OUT, 32); } },
    cdfayatollah: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .96 }, grandpa: { x: 320, scale: .95 } },
      looks: { finn: [[null, 0, CDFK]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'handsOnHead' }], [.12, { e: 'ecstatic', p: 'cheer' }], [.2, { e: 'ecstatic', p: 'handsOnHead' }], [.28, { e: 'ecstatic', p: 'cheer' }], [.36, { e: 'ecstatic', p: 'handsOnHead' }], [.44, { e: 'happy', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'handsOnHead' }], [.16, { e: 'happy', p: 'cheer' }], [.24, { e: 'happy', p: 'handsOnHead' }], [.32, { e: 'happy', p: 'cheer' }], [.4, { e: 'happy', p: 'handsOnHead' }], [.48, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'handsOnHead' }], [.14, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], [.22, { e: 'ecstatic', p: 'handsOnHead' }], [.3, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], [.38, { e: 'ecstatic', p: 'handsOnHead' }], [.46, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['swansea', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🙌 THE AYATOLLAH', eb(P(lt, .2, .5)), '#0070b5', '#fff', 36); pill(0, 470, '🐉 30,000 SING FOR WALES', eb(P(lt, cue('wales', .4), cue('wales', .4) + .3)), '#d0021b', '#fff', 32); pill(0, 560, "🦢 NOT EVEN SWANSEA'S 🏆", eb(P(lt, cue('swansea', .9), cue('swansea', .9) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- CSKA Sofia ----------
  const CSKK = { shirt: '#d1121b', stripes: null, trim: '#ffffff', pants: '#ffffff' }, LEVK = { shirt: '#1a4fa0', stripes: null, trim: '#ffffff', pants: '#1a4fa0' };
  CH.cskB = { skin: '#e8b48c', shirt: '#d1121b', trim: '#ffffff', number: '48', pants: '#d1121b', shoes: '#111', hair: 'short', hairColor: '#1a1a1a', bw: .8, blinkPh: .3 };
  Object.assign(SHOTS, {
    csk5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('liverpool', .3) ? tvLines([['EUROPEAN CUP', 24, '#fff'], ['CSKA ⚔️', 36, '#ff8a8a']]) : tvLines([['1982', 40, '#ffd400'], ['LIVERPOOL: OUT ✅', 26, '#fff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['liverpool', .3, { e: 'ecstatic', p: 'cheer' }], ['week', .85, { e: 'happy', p: 'pointR', m: { talk: 1 } }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['liverpool', .3, { e: 'ecstatic', p: 'cheer' }], ['week', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '👑 THEY WERE THE CHAMPIONS!', eb(P(lt, cue('champions', .45), cue('champions', .45) + .3)), '#d1121b', '#fff', 30); pill(0, 750, '📅 1982', eb(P(lt, cue('nineteen', .65), cue('nineteen', .65) + .3)), '#fff', OUT, 34); pill(0, 840, '🔁 EVERY WEEK SINCE', eb(P(lt, cue('week', .85), cue('week', .85) + .3)), '#111', '#fff', 30); } },
    csk6: { set: 'flat', flat: bgMountain, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: 0, scale: .6 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['village', .55, { e: 'neutral', p: 'shrug' }], ['goat', .85, { e: 'surprised', p: 'pointR' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['goat', .85, { e: 'shock', m: { lookX: 1 } }]] },
      extra: (lt, t) => { cow(330, 1250, .7 * eb(P(lt, cue('goat', .85), cue('goat', .85) + .3)), t); pill(0, 380, '💸 BANKRUPT', eb(P(lt, cue('bankrupt', .15), cue('bankrupt', .15) + .3)), '#111', '#fff', 36); pill(0, 470, '3️⃣ THIRD DIVISION', eb(P(lt, cue('third', .35), cue('third', .35) + .3)), '#d1121b', '#fff', 34); pill(0, 560, '🏡 AWAY: A VILLAGE', eb(P(lt, cue('village', .55), cue('village', .55) + .3)), '#fff', OUT, 32); pill(330, 1000, "🐐 (IT'S A GOAT)", eb(P(lt, cue('goat', .85) + .2, cue('goat', .85) + .5)), '#ffd400', OUT, 28); } },
    csk7: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['back', .6, { e: 'ecstatic', p: 'pointR', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'cup', m: { jump: .6 } }], ['still', .85, { e: 'neutral', p: 'idle', propR: 'cup', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('still', .85), cue('still', .85) + .4), ['#d1121b', '#ffffff', '#d1121b']); scoreboard(lt < cue('still', .85) ? 'CUP WINNERS 🏆' : 'LEAGUE: 3RD DIV', ''); pill(0, 470, '3️⃣ AS A THIRD-DIVISION CLUB!', eb(P(lt, cue('third', .3), cue('third', .3) + .3)), '#fff', OUT, 30); pill(0, 380, '👨 "WE\'RE BACK!"', eb(P(lt, cue('back', .6), cue('back', .6) + .3)), '#d1121b', '#fff', 32); } },
    csk9: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('WHO IS THE REAL CSKA?', x, y - 100, 34, '#fff', 900); if (lt > cue('two', .25)) txt('CSKA  vs  CSKA', x, y - 30, 48, '#ff8a8a', 900); if (lt > cue('court', .5)) txt('⚖️ SEE YOU IN COURT', x, y + 30, 30, '#ffd400', 900); }), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -320, scale: .7 }, cskB: { x: -60, scale: .75 }, realKid: { x: 280, scale: .72 } },
      looks: { realKid: [[null, 0, LEVK]] },
      acts: { finn: [[0, { e: 'surprised' }], ['court', .5, { e: 'angry', p: 'pointR' }]], cskB: [[0, { e: 'neutral' }], ['court', .5, { e: 'angry', p: 'pointL' }]], realKid: [[0, { e: 'neutral', p: 'crossed' }], ['neither', .9, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => bubble(280, 780, '"NEITHER." 😏', eb(P(lt, cue('neither', .9), cue('neither', .9) + .3)), 0) },
    csk10: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['CHAMPIONS:', 24, '#fff'], ['LUDOGORETS 🟢', 30, '#7ee08a']])), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 240, scale: .7 } },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['three', .55, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['map', .85, { e: 'focused', p: 'idle', propR: 'phone' }]] },
      extra: (lt) => { pill(0, 660, '🔁 AGAIN.', eb(P(lt, cue('again', .3), cue('again', .3) + .3)), '#00843d', '#fff', 34); pill(0, 750, '📅 EVERY YEAR SINCE YOU WERE 3', eb(P(lt, cue('three', .55), cue('three', .55) + .3)), '#fff', OUT, 28); pill(0, 840, '🗺️ …WHERE?', eb(P(lt, cue('map', .85), cue('map', .85) + .3)), '#ffd400', OUT, 32); } },
    csk12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12–13', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .8 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }], ['loser', .6, { e: 'angry', p: 'pointR' }], ['best', .88, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['a13', .3, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { scoreboard(lt < cue('a13', .3) ? 'FINAL: 2ND 🥈' : 'AGAIN: 2ND 🥈', ''); pill(0, 470, '🥈 "THE FIRST LOSER"', eb(P(lt, cue('loser', .6), cue('loser', .6) + .3)), '#fff', OUT, 32); pill(0, 380, '🤷 "BEST WE\'VE GOT"', eb(P(lt, cue('best', .88), cue('best', .88) + .3)), '#d1121b', '#fff', 32); } },
    csk14: { set: 'flat', flat: bgPark, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: 260, scale: .82 } },
      acts: { dad: [[0, { e: 'shock', p: 'handsOnHead' }], ['soon', .45, { e: 'happy', p: 'pointR' }], ['heard', .9, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'shock' }], ['title', .7, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { ghostStadium(0, 760, eb(P(lt, cue('soon', .45), cue('soon', .45) + .4))); pill(0, 380, '🏚️ OLD STADIUM: GONE', eb(P(lt, cue('knock', .15), cue('knock', .15) + .3)), '#111', '#fff', 32); pill(0, 470, '🏗️ NEW ONE: COMING SOON', eb(P(lt, cue('soon', .45), cue('soon', .45) + .3)), '#ffd400', OUT, 32); pill(0, 560, '🏆 NEXT TITLE: COMING SOON', eb(P(lt, cue('title', .7), cue('title', .7) + .3)), '#d1121b', '#fff', 30); } },
    csk16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['feb', .85, { e: 'happy', p: 'cheer', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['feb', .85, { e: 'neutral', p: 'crossed', m: { jump: 0 } }]] },
      extra: (lt, t) => { snow(t); confetti2d(t, 1 - P(lt, cue('feb', .85), cue('feb', .85) + .4), ['#d1121b', '#ffffff', '#d1121b']); scoreboard('CSKA 1–0 LEVSKI', ''); pill(0, 470, '🎉 BEST DAY OF THE YEAR', eb(P(lt, cue('best', .5), cue('best', .5) + .3)), '#d1121b', '#fff', 32); pill(0, 380, "📅 IT'S FEBRUARY", eb(P(lt, cue('feb', .85), cue('feb', .85) + .3)), '#fff', OUT, 34); } },
    cskthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['none', .75, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { trophy(0, 640, .5 * eb(P(lt, cue('titles', .3), cue('titles', .3) + .3)), t, 'RECORD CHAMPIONS'); pill(0, 380, '🏆 MOST TITLES IN BULGARIA', eb(P(lt, cue('titles', .3), cue('titles', .3) + .3)), '#d1121b', '#fff', 30); pill(0, 470, '📅 LAST ONE: 2008', eb(P(lt, cue('none', .75), cue('none', .75) + .3)), '#fff', OUT, 34); } },
    cskarmy: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['ludo', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt, t) => { flares(t, P(lt, .1, .8)); pill(0, 290, '🔴 SOFIA TURNS RED', eb(P(lt, cue('red', .25), cue('red', .25) + .3)), '#d1121b', '#fff', 34); pill(0, 380, '🎖️ THE ARMY SINGS', eb(P(lt, cue('army', .45), cue('army', .45) + .3)), '#fff', OUT, 34); pill(0, 470, '🟢 …LUDOGORETS AGAIN', eb(P(lt, cue('ludo', .9), cue('ludo', .9) + .3)), '#00843d', '#fff', 32); } }
  });

  // ---------- Brentford ----------
  const BREK = { shirt: '#e30613', stripes: '#ffffff', trim: '#111111', pants: '#111111' };
  CH.breA = { skin: '#c68a5e', shirt: '#e30613', stripes: '#ffffff', trim: '#111', number: '19', pants: '#111', shoes: '#111', hair: 'short', hairColor: '#111', bw: .9, blinkPh: .2 };
  CH.breB = { skin: '#f0c19a', shirt: '#e30613', stripes: '#ffffff', trim: '#111', number: '6', pants: '#111', shoes: '#111', hair: 'short', hairColor: '#c9a06a', bw: 1, blinkPh: .7 };
  function pubCorners(k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#4caf50'; ctx.fillRect(-220, 560, 440, 260); ctx.strokeRect(-220, 560, 440, 260); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(-200, 580, 400, 220); ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(0, 800); ctx.stroke(); ctx.restore(); [[-260, 540], [260, 540], [-260, 840], [260, 840]].forEach(([x, y], i) => pill(x, y, '🍺 PUB', eb(P(k * 4, i, i + 1)), '#ffd400', OUT, 26)); }
  function bees(t, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; for (let i = 0; i < 6; i++) { const x = -420 + ((t * 120 + i * 170) % 840), y = 300 + i * 60 + Math.sin(t * 4 + i) * 30; ctx.fillStyle = '#ffd400'; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 22, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 14, 5, 28); ctx.fillRect(x + 5, y - 13, 5, 26); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(x - 4, y - 20, 9, 13, -.4, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  Object.assign(SHOTS, {
    bre5: { set: 'flat', flat: bgPark, age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['after', .85, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'happy', m: { lookX: -1 } }], ['why', .6, { e: 'surprised', p: 'pleading' }]] },
      extra: (lt) => { pubCorners(P(lt, cue('pub', .3), cue('pub', .3) + 1.2)); pill(0, 380, '🏟️ GRIFFIN PARK', eb(P(lt, .2, .5)), '#e30613', '#fff', 34); pill(0, 940, '🍻 "AFTER THE GAME"', eb(P(lt, cue('after', .85), cue('after', .85) + .3)), '#fff', OUT, 30); } },
    bre6: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .2, { e: 'despair', p: 'handsOnHead' }], ['all', .88, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'tense' }], ['lose', .2, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { if (lt > cue('lose', .2)) rain(t); scoreboard(lt < cue('lose', .2) ? 'PLAY-OFF SEMI' : 'LOST ❌', ''); pill(0, 470, '📋 PLAY-OFFS WON: 0 / 9', eb(P(lt, cue('nine', .65), cue('nine', .65) + .3)), '#fff', OUT, 32); pill(0, 380, '👨 BEEN TO ALL NINE', eb(P(lt, cue('all', .88), cue('all', .88) + .3)), '#e30613', '#fff', 32); } },
    bre8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('TRANSFER MODEL 📊', x, y - 100, 34, '#fff', 900); if (lt > cue('spread', .35)) { txt('xG 1.73 · PPDA 9.2', x, y - 40, 32, '#7fd8ff', 900); txt('BUY ✅  SELL 💰', x, y + 15, 32, '#ffd400', 900); } }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -240, scale: .95 }, finn: { x: 240, scale: .66 } },
      acts: { grandpa: [[0, { e: 'neutral' }], ['witch', .65, { e: 'angry', p: 'pointL', m: { tremble: .3 } }], ['works', .9, { e: 'shock', p: 'handsOnHead' }]], finn: [[0, { e: 'surprised' }], ['works', .9, { e: 'ecstatic', p: 'cheer' }]] },
      extra: (lt) => { pill(0, 780, '🎲 OWNER: A PRO GAMBLER', eb(P(lt, cue('gambler', .15), cue('gambler', .15) + .3)), '#e30613', '#fff', 30); pill(0, 870, '🔮 "WITCHCRAFT!"', eb(P(lt, cue('witch', .65), cue('witch', .65) + .3)), '#6a3fa0', '#fff', 32); pill(0, 960, '✅ IT WORKS', eb(P(lt, cue('works', .9), cue('works', .9) + .3)), '#fff', OUT, 32); } },
    bre11: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('fulham', .7) ? tvLines([['WEMBLEY', 26, '#fff'], ['FANS: 0 🏟️', 32, '#ffd400']]) : tvLines([['PLAY-OFF FINAL', 22, '#fff'], ['FULHAM 2–1 ❌', 32, '#ff8a8a']])), age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 240, scale: .76 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['nobody', .2, { e: 'despair', p: 'idle' }], ['empty', .5, { e: 'tense', p: 'pleading' }], ['fulham', .7, { e: 'despair', p: 'handsOnHead' }], ['saw', .92, { e: 'neutral', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['nobody', .2, { e: 'surprised' }], ['fulham', .7, { e: 'despair', p: 'idle' }], ['saw', .92, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 660, '🏟️ NEW STADIUM!', eb(P(lt, .15, .45)), '#e30613', '#fff', 34); pill(0, 750, '🚫 NOBODY ALLOWED IN', eb(P(lt, cue('nobody', .2), cue('nobody', .2) + .3)), '#fff', OUT, 30); pill(0, 840, '🙈 AT LEAST NOBODY SAW IT', eb(P(lt, cue('saw', .92), cue('saw', .92) + .3)), '#111', '#fff', 28); } },
    bre12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .8 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['win', .15, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], grandpa: [[0, { e: 'tense' }], ['win', .15, { e: 'ecstatic', p: 'cheer' }], ['cries', .75, { e: 'despair', p: 'cheer' }]], finn: [[0, { e: 'tense', p: 'nervous' }], ['win', .15, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lit', .95, { e: 'smirk', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('win', .15), cue('win', .15) + .2), ['#e30613', '#ffffff', '#111111']); if (lt > cue('cries', .75)) tears(320, 830, t); scoreboard(lt < cue('win', .15) ? 'WEMBLEY #2' : lt < cue('arsenal', .55) ? 'PROMOTED ⬆️' : '2–0 vs ARSENAL', ''); pill(0, 470, '⏳ FIRST TIME IN 74 YEARS!', eb(P(lt, cue('seventy', .35), cue('seventy', .35) + .3)), '#e30613', '#fff', 32); pill(0, 380, '👴 WAITED HIS WHOLE LIFE', eb(P(lt, cue('cries', .75) + .4, cue('cries', .75) + .7)), '#fff', OUT, 30); pill(0, 290, '…LITERALLY.', eb(P(lt, cue('lit', .95), cue('lit', .95) + .3)), '#111', '#fff', 30); } },
    bre13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13–14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .84 } },
      acts: { finn: [[0, { e: 'nervous' }], ['ninth', .3, { e: 'ecstatic', p: 'cheer' }], ['a14', .45, { e: 'nervous', p: 'idle' }], ['stay', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['experts', .92, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { const a = cue('a14', .45); scoreboard(lt < cue('ninth', .3) ? 'PUNDITS: ⬇️' : lt < a ? 'FINISHED: 9TH' : lt < cue('stay', .75) ? 'PUNDITS: ⬇️' : 'STAYED UP ✅', ''); pill(0, 470, '📺 "THEY\'LL GO DOWN"', eb(P(lt, .2, .5)) * (1 - P(lt, cue('ninth', .3), cue('ninth', .3) + .2)) + eb(P(lt, a + .3, a + .6)) * (1 - P(lt, cue('stay', .75), cue('stay', .75) + .2)), '#fff', OUT, 32); pill(0, 380, '🤓 THE EXPERTS NEVER LEARN', eb(P(lt, cue('experts', .92), cue('experts', .92) + .3)), '#e30613', '#fff', 30); } },
    bre16: { set: 'flat', flat: bgAirport, age: 'AGE 16', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -360, scale: .9 }, coach: { x: -110, scale: .95 }, breA: { x: 110, scale: .95 }, breB: { x: 330, scale: .95 } },
      looks: { coach: [[null, 0, { shirt: '#e30613', stripes: null, trim: '#111', pants: '#111' }], ['tott', .15, { shirt: '#132257', stripes: null, trim: '#ffffff', pants: '#132257' }]], breA: [['mun', .35, MUNK]], breB: [['ars', .55, ARSK]] },
      move: { coach: [[0, -110], ['tott', .15, -110], ['mun', .35, 900]], breA: [[0, 110], ['mun', .35, 110], ['ars', .55, 950]], breB: [[0, 330], ['ars', .55, 330], ['summer', .7, 1000]] },
      acts: { finn: [[0, { e: 'neutral' }], ['tott', .15, { e: 'shock', p: 'handsOnHead' }], ['summer', .7, { e: 'despair', p: 'idle' }], ['shop', .95, { e: 'angry', p: 'crossed' }]], coach: [[0, { e: 'neutral' }], ['tott', .15, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], breA: [[0, { e: 'neutral' }], ['mun', .35, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], breB: [[0, { e: 'neutral' }], ['ars', .55, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 380, '✈️ MANAGER → TOTTENHAM', eb(P(lt, cue('tott', .15), cue('tott', .15) + .3)), '#132257', '#fff', 30); pill(0, 470, '✈️ STRIKER → MAN UNITED', eb(P(lt, cue('mun', .35), cue('mun', .35) + .3)), '#da291c', '#fff', 30); pill(0, 560, '✈️ CAPTAIN → ARSENAL', eb(P(lt, cue('ars', .55), cue('ars', .55) + .3)), '#ef0107', '#fff', 30); pill(0, 680, '🛒 BRENTFORD: NOW A SHOP', eb(P(lt, cue('shop', .95), cue('shop', .95) + .3)), '#ffd400', OUT, 32); } },
    brething: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['shopping', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '⏳ 74 YEARS WAITING', eb(P(lt, cue('seventy', .35), cue('seventy', .35) + .3)), '#e30613', '#fff', 34); pill(0, 470, '🛒 BIG CLUBS SHOP HERE', eb(P(lt, cue('shopping', .8), cue('shopping', .8) + .3)), '#fff', OUT, 34); } },
    brejude: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .96 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['buy', .9, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { bees(t, P(lt, cue('bees', .45), cue('bees', .45) + .4)); pill(0, 380, '🎶 NA NA NA NANANANA… HEY JUDE', eb(P(lt, cue('jude', .2), cue('jude', .2) + .3)), '#e30613', '#fff', 28); pill(0, 470, '🐝 BEES BEAT A BIG BOY', eb(P(lt, cue('bees', .45), cue('bees', .45) + .3)), '#ffd400', OUT, 32); pill(0, 560, '🛒 …NEXT SUMMER: SOLD', eb(P(lt, cue('buy', .9), cue('buy', .9) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Fortuna Sittard ----------
  const FORK = { shirt: '#ffd700', stripes: null, trim: '#00843d', pants: '#00843d' };
  CH.forA = { skin: '#f0c19a', shirt: '#ffd700', trim: '#00843d', number: '10', pants: '#00843d', shoes: '#111', hair: 'short', hairColor: '#c9a06a', bw: .85, blinkPh: .4 };
  CH.forB = { skin: '#c68a5e', shirt: '#ffd700', trim: '#00843d', number: '7', pants: '#00843d', shoes: '#111', hair: 'short', hairColor: '#111', bw: .85, blinkPh: .8 };
  Object.assign(SHOTS, {
    for5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('table', .4) ? tvLines([['FORTUNA =', 26, '#fff'], ['GODDESS OF LUCK 🍀', 26, '#7ee08a']]) : tvLines([['TABLE:', 24, '#fff'], ['2ND DIVISION 😐', 30, '#ffd400']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['table', .4, { e: 'nervous', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['second', .6, { e: 'despair', p: 'idle' }], ['never', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '🍀 THE GODDESS OF LUCK', eb(P(lt, cue('goddess', .2), cue('goddess', .2) + .3)), '#00843d', '#fff', 32); pill(0, 750, '📉 SECOND DIVISION', eb(P(lt, cue('second', .6), cue('second', .6) + .3)), '#fff', OUT, 32); pill(0, 840, '🚫 SHE’S NEVER BEEN TO SITTARD', eb(P(lt, cue('never', .85), cue('never', .85) + .3)), '#111', '#fff', 28); } },
    for7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🇳🇱  SITTARD  🇩🇪', x, y - 100, 40, '#fff', 900); if (lt > cue('five', .3)) { ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 120, y - 40); ctx.lineTo(x + 120, y - 40); ctx.stroke(); txt('← 5 KM →', x, y - 40, 34, '#ffd400', 900); } if (lt > cue('germany', .5)) txt('GERMANY 🇩🇪 < EREDIVISIE', x, y + 25, 30, '#7fd8ff', 900); }), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 240, scale: .64 } },
      acts: { dad: [[0, { e: 'neutral' }], ['petrol', .7, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['first', .9, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'focused' }], ['five', .3, { e: 'surprised' }], ['first', .9, { e: 'neutral', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 780, '⛽ CHEAP PETROL', eb(P(lt, cue('petrol', .7), cue('petrol', .7) + .3)), '#fff', OUT, 32); pill(0, 870, '⚽ …AND FIRST DIVISION FOOTBALL', eb(P(lt, cue('first', .9), cue('first', .9) + .3)), '#ffd700', OUT, 28); } },
    for8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .66 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }], ['long', .7, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['long', .7, { e: 'neutral', p: 'shrug', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { scoreboard('2ND DIV · YEAR 14', ''); pill(0, 470, '📅 14 YEARS IN A ROW', eb(P(lt, cue('fourteenth', .35), cue('fourteenth', .35) + .3)), '#fff', OUT, 32); pill(0, 380, '🏗️ "LONG-TERM PROJECT"', eb(P(lt, cue('long', .7), cue('long', .7) + .3)), '#00843d', '#fff', 32); } },
    for9: { set: 'flat', flat: bgCityNight, age: 'AGE 9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .7 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['thirty', .8, { e: 'smirk', p: 'cheer', propR: 'scarf', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, 1, ['#ffd700', '#00843d', '#ffffff']); pill(0, 380, '⬆️ PROMOTED!', eb(P(lt, .1, .4)), '#00843d', '#fff', 38); pill(0, 470, '⏳ AFTER 16 YEARS', eb(P(lt, cue('sixteen', .3), cue('sixteen', .3) + .3)), '#fff', OUT, 32); pill(0, 560, '🎉 ALL 37,000 OF THEM', eb(P(lt, cue('thirty', .8), cue('thirty', .8) + .3)), '#ffd700', OUT, 32); } },
    for9b: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['RODA JC', 28, '#ffd400'], ['RELEGATED ⬇️', 30, '#ff8a8a']])), age: 'AGE 9', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 260, scale: .7 } },
      acts: { dad: [[0, { e: 'happy' }], ['derby', .45, { e: 'despair', p: 'idle' }], ['anyway', .7, { e: 'ecstatic', p: 'cheer', m: { talk: 1 } }]], finn: [[0, { e: 'happy' }], ['anyway', .7, { e: 'surprised' }], ['kitchen', .9, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { if (lt > cue('anyway', .7)) musicNotes(t, [-200]); pill(0, 660, '🚫 NO LIMBURG DERBY', eb(P(lt, cue('derby', .45), cue('derby', .45) + .3)), '#fff', OUT, 32); pill(0, 750, '🎤 DAD SINGS ANYWAY', eb(P(lt, cue('anyway', .7), cue('anyway', .7) + .3)), '#00843d', '#fff', 32); pill(0, 840, '🍳 ALONE. IN THE KITCHEN.', eb(P(lt, cue('kitchen', .9), cue('kitchen', .9) + .3)), '#ffd700', OUT, 30); } },
    for10: { set: 'flat', flat: bgAirport, age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -350, scale: 1 }, finn: { x: -130, scale: .72 }, forA: { x: 120, scale: .85 }, forB: { x: 330, scale: .85 } },
      move: { forA: [[0, 120], ['sold', .2, 120], ['second', .4, 950]], forB: [[0, 330], ['second', .4, 330], ['stepping', .6, 1000]] },
      acts: { dad: [[0, { e: 'neutral' }], ['stepping', .6, { e: 'confident', p: 'pointR' }], ['everyone', .92, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'happy' }], ['sold', .2, { e: 'shock', p: 'handsOnHead' }], ['who', .8, { e: 'surprised', p: 'pleading' }]], forA: [[0, { e: 'neutral' }], ['sold', .2, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]], forB: [[0, { e: 'neutral' }], ['second', .4, { e: 'happy', p: 'waveR', m: { walk: 1, wave: 1 } }]] },
      extra: (lt) => { pill(0, 380, '✈️ BEST YOUNG PLAYER: SOLD', eb(P(lt, cue('sold', .2), cue('sold', .2) + .3)), '#fff', OUT, 28); pill(0, 470, '✈️ SECOND BEST: SOLD', eb(P(lt, cue('second', .4), cue('second', .4) + .3)), '#fff', OUT, 28); pill(0, 560, '🪨 "A STEPPING STONE"', eb(P(lt, cue('stepping', .6), cue('stepping', .6) + .3)), '#00843d', '#fff', 30); pill(0, 650, '🙃 "FOR EVERYONE ELSE"', eb(P(lt, cue('everyone', .92), cue('everyone', .92) + .3)), '#ffd700', OUT, 30); } },
    for13: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 13–14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .82 } },
      acts: { dad: [[0, { e: 'neutral' }], ['cel', .25, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['a14', .5, { e: 'neutral', m: { jump: 0 } }], ['cel2', .72, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'neutral' }], ['cel', .25, { e: 'surprised', p: 'idle' }], ['staying', .88, { e: 'happy', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { const c1 = cue('cel', .25), a = cue('a14', .5), c2 = cue('cel2', .72); confetti2d(t, P(lt, c1, c1 + .2) * (1 - P(lt, a, a + .3)) + P(lt, c2, c2 + .2), ['#ffd700', '#00843d', '#ffffff']); scoreboard(lt < a ? 'FINAL: 15TH' : 'AGAIN: 15TH', ''); pill(0, 470, '🏆 "LIKE WE WON THE LEAGUE!"', eb(P(lt, c1, c1 + .3)), '#fff', OUT, 30); pill(0, 380, '✅ STAYING UP = THE LEAGUE', eb(P(lt, cue('staying', .88), cue('staying', .88) + .3)), '#00843d', '#fff', 30); } },
    for15: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['point', .25, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['frames', .45, { e: 'happy', p: 'idle', propR: 'slip', m: { jump: 0 } }], ['lost', .92, { e: 'despair', p: 'idle', propR: 'slip' }]], finn: [[0, { e: 'tense' }], ['point', .25, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lost', .92, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { scoreboard(lt < cue('point', .25) ? 'vs AJAX' : 'FORTUNA 1–1 AJAX', ''); pill(0, 470, '🖼️ TICKET: FRAMED', eb(P(lt, cue('frames', .45), cue('frames', .45) + .3)), '#ffd700', OUT, 32); pill(0, 380, '🎫 1999 CUP FINAL vs AJAX', eb(P(lt, cue('cup', .65), cue('cup', .65) + .3)), '#fff', OUT, 30); pill(0, 290, '❌ LOST.', eb(P(lt, cue('lost', .92), cue('lost', .92) + .3)), '#111', '#fff', 32); } },
    forthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['waiting', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🍀 GODDESS OF LUCK', eb(P(lt, cue('goddess', .35), cue('goddess', .35) + .3)), '#00843d', '#fff', 34); pill(0, 470, '⏳ STILL WAITING FOR SOME', eb(P(lt, cue('waiting', .8), cue('waiting', .8) + .3)), '#fff', OUT, 32); } },
    forsing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['germany', .88, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '💚💛 GREEN & YELLOW', eb(P(lt, cue('green', .2), cue('green', .2) + .3)), '#00843d', '#fff', 34); pill(0, 470, '🎶 ALL OF SITTARD SINGS', eb(P(lt, cue('sings', .4), cue('sings', .4) + .3)), '#ffd700', OUT, 32); pill(0, 560, '🇩🇪 GERMANY > TOP HALF', eb(P(lt, cue('germany', .88), cue('germany', .88) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Middlesbrough ----------
  const BORK = { shirt: '#e11b22', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  function bgBridge(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, '#0b1435'); g.addColorStop(1, '#3a2a5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = R7(5); for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (.4 + .6 * Math.abs(Math.sin(t * 2 + i))) + ')'; ctx.fillRect(r() * W, r() * 600, 3, 3); }
    ctx.fillStyle = '#1d3b6e'; ctx.fillRect(0, 1000, W, 230); ctx.strokeStyle = 'rgba(127,216,255,.5)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 1050 + k * 60 + Math.sin(x / 50 + t * 2 + k) * 6; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.strokeStyle = '#4fa3ff'; ctx.lineWidth = 8; ctx.shadowColor = '#4fa3ff'; ctx.shadowBlur = 18;
    [[140, 260], [940, 820]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a - 60, 1010); ctx.lineTo(a, 380); ctx.lineTo(a + 60, 1010); ctx.stroke(); for (let y = 440; y < 1000; y += 80) { const w = 60 * (y - 380) / 630; ctx.beginPath(); ctx.moveTo(a - w, y); ctx.lineTo(a + w, y + 70); ctx.moveTo(a + w, y); ctx.lineTo(a - w, y + 70); ctx.stroke(); } });
    ctx.beginPath(); ctx.rect(40, 360, 1000, 50); ctx.stroke(); for (let x = 40; x < 1040; x += 50) { ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x + 50, 410); ctx.stroke(); }
    const gx = 260 + (Math.sin(t * .4) * .5 + .5) * 560; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 40, 410); ctx.lineTo(gx - 40, 960); ctx.moveTo(gx + 40, 410); ctx.lineTo(gx + 40, 960); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#e11b22'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.fillRect(gx - 70, 950, 140, 40); ctx.strokeRect(gx - 70, 950, 140, 40);
    floor(1230, '#3a3550', '#332e48');
  }
  Object.assign(SHOTS, {
    mfc5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('hundred', .4) ? tvLines([['2004', 40, '#ffd400'], ['LEAGUE CUP 🏆', 28, '#fff']]) : tvLines([['WAITED:', 24, '#fff'], ['128 YEARS ⏳', 34, '#ffd400']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: 280, scale: .56 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }], ['hundred', .4, { e: 'confident', p: 'hips' }], ['is', .95, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['forever', .85, { e: 'shock' }], ['is', .95, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { trophy(0, 790, .5 * eb(P(lt, cue('one', .15), cue('one', .15) + .3)), t, '2004'); pill(0, 660, '🏆 ONE CUP', eb(P(lt, cue('one', .15), cue('one', .15) + .3)), '#e11b22', '#fff', 34); pill(0, 900, '♾️ "FOREVER?" — IT IS.', eb(P(lt, cue('is', .95), cue('is', .95) + .3)), '#111', '#fff', 30); } },
    mfc6: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['sevilla', .55, { e: 'tense', p: 'pleading' }], ['four', .7, { e: 'despair', p: 'handsOnHead' }], ['speak', .9, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .4 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['four', .7, { e: 'shock' }], ['speak', .9, { e: 'neutral' }]] },
      extra: (lt, t) => { if (lt > cue('four', .7)) rain(t); scoreboard(lt < cue('sevilla', .55) ? 'UEFA CUP FINAL' : lt < cue('four', .7) ? 'vs SEVILLA' : 'SEVILLA 4–0', ''); pill(0, 470, '🔥 TWO CRAZY COMEBACKS', eb(P(lt, cue('comebacks', .3), cue('comebacks', .3) + .3)), '#e11b22', '#fff', 32); pill(0, 380, '🤐 SILENT ALL EVENING', eb(P(lt, cue('speak', .9), cue('speak', .9) + .3)), '#fff', OUT, 32); } },
    mfc7: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('1997', x, y - 105, 44, '#ffd400', 900); if (lt > cue('finals', .25)) txt('CUP FINAL ❌  CUP FINAL ❌', x, y - 45, 30, '#fff', 900); if (lt > cue('relegated', .45)) txt('RELEGATED ⬇️ (−3 PTS)', x, y + 10, 32, '#ff8a8a', 900); }), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -230, scale: .95 }, finn: { x: 240, scale: .64 } },
      acts: { grandpa: [[0, { e: 'neutral', p: 'pointL' }], ['relegated', .45, { e: 'angry', p: 'crossed', m: { tremble: .3 } }], ['headache', .9, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'focused' }], ['flu', .75, { e: 'shock' }], ['headache', .9, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 780, '🤒 BECAUSE OF THE FLU', eb(P(lt, cue('flu', .75), cue('flu', .75) + .3)), '#fff', OUT, 32); pill(0, 870, '🤕 HEADACHE EVERY MAY', eb(P(lt, cue('headache', .9), cue('headache', .9) + .3)), '#e11b22', '#fff', 30); } },
    mfc10: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 10–11', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .72 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['rel', .45, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['rel', .45, { e: 'shock', p: 'idle', m: { jump: 0 } }], ['shirt', .85, { e: 'despair', p: 'idle', propR: null }]] },
      extra: (lt, t) => { confetti2d(t, 1 - P(lt, cue('rel', .45), cue('rel', .45) + .3), ['#e11b22', '#ffffff', '#e11b22']); if (lt > cue('rel', .45)) rain(t); scoreboard(lt < cue('rel', .45) ? 'PROMOTED ⬆️' : 'RELEGATED ⬇️', ''); pill(0, 470, '⬆️ PREMIER LEAGUE!', eb(P(lt, .15, .45)) * (1 - P(lt, cue('rel', .45), cue('rel', .45) + .2)), '#e11b22', '#fff', 34); pill(0, 470, '👕 SHIRT: STILL IN THE BAG', eb(P(lt, cue('shirt', .85), cue('shirt', .85) + .3)), '#fff', OUT, 30); } },
    mfc12: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('a13', .3) ? tvLines([['PLAY-OFFS', 26, '#fff'], ['OUT ❌', 36, '#ff8a8a']]) : tvLines([['CHAMPIONSHIP', 24, '#fff'], ['MID-TABLE 😐', 32, '#ffd400']])), age: 'AGE 12–14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, finn: { x: 240, scale: .8 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['a13', .3, { e: 'neutral' }], ['best', .7, { e: 'ecstatic', p: 'cheer' }], ['convince', .92, { e: 'nervous', p: 'cheer' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['a14', .5, { e: 'neutral', p: 'crossed' }], ['convince', .92, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 660, '🌍 "BEST LEAGUE IN THE WORLD!"', eb(P(lt, cue('best', .7), cue('best', .7) + .3)), '#e11b22', '#fff', 28); pill(0, 750, '🤥 CONVINCING HIMSELF', eb(P(lt, cue('convince', .92), cue('convince', .92) + .3)), '#fff', OUT, 30); } },
    mfc16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['hotel', .6, { e: 'happy', p: 'idle', propR: 'phone' }], ['chelsea', .8, { e: 'tense', p: 'idle', propR: 'phone' }], ['cancels', .95, { e: 'despair', p: 'idle', propR: 'phone' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['chelsea', .8, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('united', .2), cue('united', .2) + .2) * (1 - P(lt, cue('chelsea', .8), cue('chelsea', .8) + .3)), ['#e11b22', '#ffffff', '#e11b22']); scoreboard(lt < cue('united', .2) ? 'FA CUP 🏆' : lt < cue('tottenham', .45) ? 'MAN UTD: OUT ✅' : lt < cue('chelsea', .8) ? 'SPURS: OUT ✅' : 'CHELSEA: ❌', ''); pill(0, 470, '🏟️ AT OLD TRAFFORD!', eb(P(lt, cue('old', .3), cue('old', .3) + .3)) * (1 - P(lt, cue('hotel', .6), cue('hotel', .6) + .2)), '#fff', OUT, 32); pill(0, 470, '🏨 WEMBLEY HOTEL: BOOKED', eb(P(lt, cue('hotel', .6), cue('hotel', .6) + .3)) * (1 - P(lt, cue('cancels', .95), cue('cancels', .95) + .2)), '#e11b22', '#fff', 30); pill(0, 470, '❌ HOTEL: CANCELLED', eb(P(lt, cue('cancels', .95), cue('cancels', .95) + .3)), '#111', '#fff', 32); } },
    mfc17: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['lose', .2, { e: 'despair', p: 'handsOnHead' }], ['next', .6, { e: 'confident', p: 'pointR' }]], grandpa: [[0, { e: 'tense' }], ['lose', .2, { e: 'neutral', p: 'crossed' }], ['gp', .8, { e: 'smirk', p: 'pointL' }]], finn: [[0, { e: 'tense', p: 'nervous' }], ['lose', .2, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { if (lt > cue('lose', .2)) rain(t); scoreboard(lt < cue('lose', .2) ? 'PLAY-OFF SEMI' : 'LOST ❌', ''); pill(0, 470, '👨 "NEXT YEAR."', eb(P(lt, cue('next', .6), cue('next', .6) + .3)), '#fff', OUT, 32); pill(0, 380, '👴 "SINCE 1997."', eb(P(lt, cue('gp', .8), cue('gp', .8) + .3)), '#e11b22', '#fff', 32); } },
    mfcthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['another', .7, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { trophy(0, 640, .5 * eb(P(lt, cue('trophy', .4), cue('trophy', .4) + .3)), t, '2004'); pill(0, 380, '⏳ 128 YEARS → 1 TROPHY', eb(P(lt, cue('trophy', .4), cue('trophy', .4) + .3)), '#e11b22', '#fff', 32); pill(0, 470, '📅 NEXT ONE: 2132?', eb(P(lt, cue('another', .7), cue('another', .7) + .3)), '#fff', OUT, 32); } },
    mfcbridge: { set: 'flat', flat: bgBridge, captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .92 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['parmo', .7, { e: 'happy', p: 'idle' }], ['reliable', .92, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 470, '🎶 THE RIVERSIDE SINGS', eb(P(lt, cue('riverside', .15), cue('riverside', .15) + .3)), '#e11b22', '#fff', 32); pill(0, 560, '🌉 THE TRANSPORTER BRIDGE', eb(P(lt, cue('transporter', .3), cue('transporter', .3) + .3)), '#fff', OUT, 30); pill(0, 650, '🥙 PARMO + 🙏 HOPE', eb(P(lt, cue('parmo', .7), cue('parmo', .7) + .3)), '#ffd400', OUT, 32); pill(0, 740, '✅ PARMO: MORE RELIABLE', eb(P(lt, cue('reliable', .92), cue('reliable', .92) + .3)), '#fff', OUT, 30); } }
  });

  // ---------- Coventry City ----------
  const COVK = { shirt: '#5bb6ea', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  function roadSign(x, y, text, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#7a7a7a'; ctx.fillRect(-8, 60, 16, 260); ctx.strokeRect(-8, 60, 16, 260); ctx.fillStyle = '#00703c'; ctx.beginPath(); ctx.roundRect(-230, -70, 460, 140, 14); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-218, -58, 436, 116, 10); ctx.stroke(); txt(text, 0, 4, 40, '#fff', 900); ctx.restore(); }
  Object.assign(SHOTS, {
    cov5: { set: 'flat', flat: (t, lt) => bgLiving(t, lt < cue('else', .55) ? tvLines([['1987 FA CUP 🏆', 30, '#ffd400'], ['vs TOTTENHAM', 24, '#fff']]) : tvLines([['ALSO WON:', 24, '#fff'], ['1987 FA CUP 🏆', 30, '#ffd400']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['wembley', .4, { e: 'ecstatic', p: 'cheer' }], ['again', .85, { e: 'happy', p: 'pointR' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['else', .55, { e: 'happy', p: 'pleading' }], ['again', .85, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 660, '🏟️ AT WEMBLEY!', eb(P(lt, cue('wembley', .4), cue('wembley', .4) + .3)), '#5bb6ea', '#fff', 34); pill(0, 750, '❓ "WHAT ELSE?"', eb(P(lt, cue('else', .55), cue('else', .55) + .3)), '#fff', OUT, 32); pill(0, 840, '🔁 …THE FA CUP. AGAIN.', eb(P(lt, cue('again', .85), cue('again', .85) + .3)), '#111', '#fff', 30); } },
    cov8: { set: 'flat', flat: bgPark, age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: -60, scale: .66 } },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['north', .4, { e: 'neutral', p: 'pointR' }], ['away', .7, { e: 'happy', p: 'thumbsUpR', handR: 'thumb' }], ['every', .9, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'surprised' }], ['north', .4, { e: 'shock', m: { lookX: 1 } }], ['every', .9, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { roadSign(270, 640, '⬆ NORTHAMPTON 35', .8 * eb(P(lt, cue('north', .4), cue('north', .4) + .3))); pill(0, 380, '🏠💸 CAN\'T PAY THE RENT', eb(P(lt, cue('rent', .2), cue('rent', .2) + .3)), '#fff', OUT, 30); pill(0, 470, '🏟️ HOME GAMES: NORTHAMPTON', eb(P(lt, cue('north', .4), cue('north', .4) + .3)), '#5bb6ea', '#fff', 30); pill(0, 560, '🚗 AWAY DAY. EVERY WEEK.', eb(P(lt, cue('every', .9), cue('every', .9) + .3)), '#111', '#fff', 30); } },
    cov12: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .76 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['wembley', .35, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['dvd', .85, { e: 'happy', p: 'idle', m: { jump: 0 } }]], finn: [[0, { e: 'despair', p: 'idle' }], ['wembley', .35, { e: 'ecstatic', p: 'cheer', propR: 'cup' }], ['nobody', .65, { e: 'neutral', p: 'idle', propR: 'cup' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('wembley', .35), cue('wembley', .35) + .2), ['#5bb6ea', '#ffffff', '#5bb6ea']); scoreboard(lt < cue('wembley', .35) ? '⬇️ 4TH TIER' : 'WEMBLEY: WON 🏆', ''); pill(0, 470, '🤷 A CUP NOBODY KNOWS', eb(P(lt, cue('nobody', .65), cue('nobody', .65) + .3)), '#fff', OUT, 32); pill(0, 380, '📀 DAD BUYS THE DVD', eb(P(lt, cue('dvd', .85), cue('dvd', .85) + .3)), '#5bb6ea', '#fff', 32); } },
    cov14: { set: 'flat', flat: bgAirport, age: 'AGE 14', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .82 } },
      acts: { grandpa: [[0, { e: 'neutral' }], ['holiday', .6, { e: 'surprised', p: 'pointR' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['two', .9, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🏟️ HOME GAMES: BIRMINGHAM', eb(P(lt, cue('brum', .35), cue('brum', .35) + .3)), '#5bb6ea', '#fff', 30); pill(0, 470, '🏖️ "IS THE CLUB ON HOLIDAY?"', eb(P(lt, cue('holiday', .6), cue('holiday', .6) + .3)), '#fff', OUT, 28); pill(0, 560, '📅 FOR 2 YEARS', eb(P(lt, cue('two', .9), cue('two', .9) + .3)), '#ffd400', OUT, 32); } },
    cov15: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['PTS PER GAME 🧮', 22, '#fff'], ['CHAMPIONS ✅', 32, '#7ee08a']])), age: 'AGE 15', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -250, scale: 1 }, finn: { x: 240, scale: .84 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['calc', .3, { e: 'focused', p: 'idle', propR: 'phone' }], ['calc2', .9, { e: 'ecstatic', p: 'cheer', propR: 'phone' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['fans', .55, { e: 'despair', p: 'idle' }], ['calc2', .9, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('calc2', .9), cue('calc2', .9) + .2) * .5, ['#5bb6ea', '#ffffff', '#5bb6ea']); pill(0, 660, '🧮 DECIDED BY CALCULATOR', eb(P(lt, cue('calc', .3), cue('calc', .3) + .3)), '#5bb6ea', '#fff', 30); pill(0, 750, '🚫 NO FANS · NO TROPHY LIFT', eb(P(lt, cue('fans', .55), cue('fans', .55) + .3)), '#fff', OUT, 28); pill(0, 840, '🎉🧮 DAD + CALCULATOR', eb(P(lt, cue('calc2', .9), cue('calc2', .9) + .3)), '#ffd400', OUT, 30); } },
    cov18: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 18', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .98 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['pens', .45, { e: 'tense', p: 'pleading' }], ['lose', .65, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['pens', .45, { e: 'tense', p: 'nervous' }], ['luton', .9, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard(lt < cue('pens', .45) ? 'PLAY-OFF FINAL' : lt < cue('lose', .65) ? 'PENALTIES 😰' : 'LOST ❌', ''); pill(0, 470, '⬆️ 1 GAME FROM THE PREM!', eb(P(lt, cue('one', .25), cue('one', .25) + .3)), '#5bb6ea', '#fff', 30); pill(0, 380, '🍊 …TO LUTON.', eb(P(lt, cue('luton', .9), cue('luton', .9) + .3)), '#f78f1e', '#fff', 34); } },
    cov18b: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 18', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .98 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['three', .25, { e: 'ecstatic', p: 'cheer' }], ['winner', .4, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['var', .5, { e: 'tense', p: 'pleading', m: { jump: 0 } }], ['offside', .6, { e: 'angry', p: 'handsOnHead' }], ['pens', .85, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['three', .25, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['winner', .4, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }], ['var', .5, { e: 'tense', p: 'nervous', m: { jump: 0 } }], ['offside', .6, { e: 'shock', p: 'handsOnHead' }], ['pens', .85, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('winner', .4), cue('winner', .4) + .2) * (1 - P(lt, cue('var', .5), cue('var', .5) + .2)), ['#5bb6ea', '#ffffff', '#5bb6ea']); scoreboard(lt < cue('three', .25) ? 'MAN UTD 3–0' : lt < cue('winner', .4) ? '3–3 !!' : lt < cue('var', .5) ? '3–4 !!!' : lt < cue('offside', .6) ? 'VAR CHECK 📺' : lt < cue('pens', .85) ? 'OFFSIDE ❌' : 'LOST ON PENS', ''); pill(0, 470, '🦶 BY A TOENAIL', eb(P(lt, cue('toenail', .72), cue('toenail', .72) + .3)), '#fff', OUT, 34); pill(0, 380, '🔁 AGAIN.', eb(P(lt, cue('again', .95), cue('again', .95) + .3)), '#111', '#fff', 32); } },
    covthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'neutral', p: 'shrug' }], ['home', .8, { e: 'happy', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt) => { pill(0, 290, '🏟️ COVENTRY', eb(P(lt, cue('three', .35), cue('three', .35) + .3)), '#5bb6ea', '#fff', 30); pill(0, 380, '🏟️ NORTHAMPTON', eb(P(lt, cue('three', .35) + .2, cue('three', .35) + .5)), '#fff', OUT, 30); pill(0, 470, '🏟️ BIRMINGHAM', eb(P(lt, cue('three', .35) + .4, cue('three', .35) + .7)), '#fff', OUT, 30); pill(0, 560, '🏠 STILL HOME', eb(P(lt, cue('home', .8), cue('home', .8) + .3)), '#ffd400', OUT, 34); } },
    covsong: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .98 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['cabinet', .92, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, '🩵 THE SKY BLUE SONG', eb(P(lt, cue('sky', .2), cue('sky', .2) + .3)), '#5bb6ea', '#fff', 34); pill(0, 470, '🐎 LADY GODIVA: NOTHING ON', eb(P(lt, cue('godiva', .7), cue('godiva', .7) + .3)), '#fff', OUT, 30); pill(0, 560, '🏆 …JUST LIKE OUR CABINET', eb(P(lt, cue('cabinet', .92), cue('cabinet', .92) + .3)), '#111', '#fff', 30); } }
  });

  // ---------- Ludogorets ----------
  const LUDK = { shirt: '#00843d', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  Object.assign(SHOTS, {
    lud5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines([['CLUB HISTORY', 24, '#fff'], ['⏱️ 0:04', 36, '#ffd400']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'pointR' }], ['four', .3, { e: 'neutral', p: 'shrug' }], ['nobody', .6, { e: 'despair', p: 'idle' }], ['believes', .88, { e: 'surprised', p: 'cheer' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['four', .3, { e: 'surprised' }], ['believes', .88, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { pill(0, 660, '⏱️ TAKES 4 SECONDS', eb(P(lt, cue('four', .3), cue('four', .3) + .3)), '#00843d', '#fff', 32); pill(0, 750, '3️⃣ 3RD DIVISION · NOBODY CAME', eb(P(lt, cue('nobody', .6), cue('nobody', .6) + .3)), '#fff', OUT, 28); pill(0, 840, '🤯 NOW: NOBODY BELIEVES IT', eb(P(lt, cue('believes', .88), cue('believes', .88) + .3)), '#111', '#fff', 28); } },
    lud5b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 5', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .56 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['sent', .25, { e: 'shock', p: 'handsOnHead' }], ['saves', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }], ['moon', .9, { e: 'happy', p: 'pointR', m: { jump: 0 } }]], finn: [[0, { e: 'tense' }], ['sent', .25, { e: 'shock' }], ['saves', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('saves', .7), cue('saves', .7) + .2), ['#00843d', '#ffffff', '#00843d']); scoreboard(lt < cue('sent', .25) ? 'UCL PLAY-OFF · PENS' : lt < cue('gloves', .5) ? 'GOALKEEPER: 🟥' : lt < cue('saves', .7) ? 'DEFENDER IN GOAL 🧤' : '2 SAVES! ✅', ''); pill(0, 470, '🚫 NO SUBS LEFT', eb(P(lt, cue('subs', .4), cue('subs', .4) + .3)) * (1 - P(lt, cue('saves', .7), cue('saves', .7) + .2)), '#fff', OUT, 32); pill(0, 470, '⭐ CHAMPIONS LEAGUE!', eb(P(lt, cue('saves', .7) + .3, cue('saves', .7) + .6)), '#00843d', '#fff', 34); pill(0, 380, '🌕 "LIKE THE MOON LANDING"', eb(P(lt, cue('moon', .9), cue('moon', .9) + .3)), '#fff', OUT, 30); } },
    lud6: { set: 'flat', flat: bgPark, age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -280, scale: 1 }, finn: { x: -60, scale: .6 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }], ['sofia', .4, { e: 'neutral', p: 'pointR' }], ['four', .6, { e: 'despair', p: 'shrug' }]], finn: [[0, { e: 'surprised' }], ['sofia', .4, { e: 'shock', m: { lookX: 1 } }], ['more', .85, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { roadSign(270, 640, '⬅ SOFIA 330 km', .8 * eb(P(lt, cue('sofia', .4), cue('sofia', .4) + .3))); pill(0, 380, '🏟️ TOO SMALL FOR THE UCL', eb(P(lt, cue('small', .2), cue('small', .2) + .3)), '#fff', OUT, 30); pill(0, 470, '🚗 HOME GAMES: 4 HOURS AWAY', eb(P(lt, cue('four', .6), cue('four', .6) + .3)), '#00843d', '#fff', 30); pill(0, 560, '🏙️ MORE FANS FROM SOFIA', eb(P(lt, cue('more', .85), cue('more', .85) + .3)), '#111', '#fff', 30); } },
    lud7: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['two', .3, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['lose', .6, { e: 'despair', p: 'handsOnHead', m: { jump: 0 } }], ['scared', .88, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'happy' }], ['two', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }], ['lose', .6, { e: 'despair', p: 'idle', m: { jump: 0 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('two', .3), cue('two', .3) + .2) * (1 - P(lt, cue('lose', .6), cue('lose', .6) + .2)), ['#00843d', '#ffffff', '#00843d']); scoreboard(lt < cue('two', .3) ? 'vs ARSENAL' : lt < cue('lose', .6) ? "2–0 (15')" : 'FINAL: 2–3 ❌', ''); pill(0, 470, '😅 "AT LEAST WE SCARED THEM"', eb(P(lt, cue('scared', .88), cue('scared', .88) + .3)), '#fff', OUT, 30); } },
    lud8: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('📅 CALENDAR', x, y - 100, 34, '#fff', 900); txt('MAY: 🏆 WIN LEAGUE', x, y - 40, 32, '#7ee08a', 900); if (lt > cue('calendar', .85)) txt('…CELEBRATE ✅', x, y + 15, 32, '#ffd400', 900); }), age: 'AGE 8', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .68 }, realKid: { x: 230, scale: .68 } },
      acts: { finn: [[0, { e: 'happy', p: 'cheer' }], ['celebrate', .55, { e: 'neutral' }], ['calendar', .85, { e: 'confident', p: 'pointL' }]], realKid: [[0, { e: 'neutral', p: 'crossed' }], ['celebrate', .55, { e: 'smirk', p: 'pointL' }]] },
      extra: (lt) => { pill(0, 780, '🏆 AGAIN.', eb(P(lt, cue('again', .25), cue('again', .25) + .3)), '#00843d', '#fff', 34); bubble(230, 700, '"DO YOU EVEN CELEBRATE?"', eb(P(lt, cue('celebrate', .55), cue('celebrate', .55) + .3)), 0); } },
    lud10: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -80, scale: .72 }, coach: { x: 250, scale: .98 }, boss: { x: 1200, scale: .98 } },
      move: { coach: [[0, 250], ['sacked', .2, 250], ['new', .4, 1200]], boss: [[0, 1200], ['sacked', .2, 1200], ['new', .4, 250], ['sacked2', .6, 250], ['beautiful', .85, 1200]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['sacked', .2, { e: 'surprised' }], ['beautiful', .85, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['sacked', .2, { e: 'shock' }], ['sacked2', .6, { e: 'despair', p: 'shrug' }]], coach: [[0, { e: 'ecstatic', p: 'cheer', propR: 'cup' }], ['sacked', .2, { e: 'despair', p: 'idle', propR: null, m: { walk: 1 } }]], boss: [[0, { e: 'happy', p: 'cheer', propR: 'cup', m: { walk: 1 } }], ['new', .4, { e: 'ecstatic', p: 'cheer', propR: 'cup', m: { walk: 0 } }], ['sacked2', .6, { e: 'despair', p: 'idle', propR: null, m: { walk: 1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('sacked', .2) ? 'CHAMPIONS 🏆' : lt < cue('sacked2', .6) ? 'MANAGER #2 🏆' : 'MANAGER #3 ❓', ''); pill(0, 470, '❌ SACKED', eb(P(lt, cue('sacked', .2), cue('sacked', .2) + .3)) * (1 - P(lt, cue('new', .4), cue('new', .4) + .2)), '#111', '#fff', 34); pill(0, 470, '❌ ALSO SACKED', eb(P(lt, cue('sacked2', .6), cue('sacked2', .6) + .3)), '#111', '#fff', 34); pill(0, 380, '💅 "IT HAS TO BE BEAUTIFUL"', eb(P(lt, cue('beautiful', .85), cue('beautiful', .85) + .3)), '#fff', OUT, 30); } },
    lud12: { set: 'flat', flat: bgCityNight, age: 'AGE 12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -300, scale: .8 }, finn: { x: 0, scale: .82 }, barcaKid: { x: 300, scale: .8 } },
      looks: { realKid: [[null, 0, CSKK]], barcaKid: [[null, 0, LEVK]] },
      acts: { realKid: [[0, { e: 'neutral' }], ['csk', .3, { e: 'smirk', p: 'pointR' }]], barcaKid: [[0, { e: 'neutral' }], ['lev', .5, { e: 'smirk', p: 'pointL' }]], finn: [[0, { e: 'happy' }], ['csk', .3, { e: 'neutral' }], ['gp', .8, { e: 'smirk', p: 'hips' }]] },
      extra: (lt) => { bubble(-300, 700, '"VILLAGE!" 🐄', eb(P(lt, cue('csk', .3), cue('csk', .3) + .3)), 0); bubble(300, 700, '"VILLAGE!" 🚜', eb(P(lt, cue('lev', .5), cue('lev', .5) + .3)), 0); pill(0, 380, '👴 "WON EVERY TITLE SINCE THEY LAST DID"', eb(P(lt, cue('gp', .8), cue('gp', .8) + .3)), '#00843d', '#fff', 24); } },
    lud14: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 14', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'happy', p: 'cheer' }], ['watch', .55, { e: 'neutral', p: 'idle', ex: { eyeOpen: .5 } }], ['puzzle', .85, { e: 'focused', p: 'idle', propR: 'board' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['watch', .55, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .4 } }]] },
      extra: (lt) => { scoreboard(lt < cue('watch', .55) ? 'APRIL: CHAMPIONS 🏆' : 'MAY: 😴', ''); pill(0, 470, '😴 …AND NOW WE WATCH', eb(P(lt, cue('watch', .55), cue('watch', .55) + .3)), '#fff', OUT, 32); pill(0, 380, '🧩 DAD BRINGS A PUZZLE', eb(P(lt, cue('puzzle', .85), cue('puzzle', .85) + .3)), '#00843d', '#fff', 32); } },
    lud16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['out', .3, { e: 'despair', p: 'handsOnHead' }]], finn: [[0, { e: 'tense' }], ['out', .3, { e: 'despair', p: 'idle' }], ['map', .9, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { scoreboard(lt < cue('out', .3) ? 'UCL QUALIFIER' : 'OUT ❌', ''); pill(0, 470, '🏆 14 TITLES IN A ROW', eb(P(lt, cue('fourteen', .6), cue('fourteen', .6) + .3)), '#00843d', '#fff', 32); pill(0, 380, '🗺️ "WHERE IS RAZGRAD?"', eb(P(lt, cue('map', .9), cue('map', .9) + .3)), '#fff', OUT, 32); } },
    ludthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['deserved', .8, { e: 'angry', p: 'crossed' }]] },
      extra: (lt, t) => { trophy(0, 640, .5 * eb(P(lt, cue('every', .4), cue('every', .4) + .3)), t, '14 IN A ROW'); pill(0, 380, '🏆 EVERY SINGLE YEAR', eb(P(lt, cue('every', .4), cue('every', .4) + .3)), '#00843d', '#fff', 32); pill(0, 470, '🙄 "YOU DIDN\'T DESERVE IT"', eb(P(lt, cue('deserved', .8), cue('deserved', .8) + .3)), '#fff', OUT, 30); } },
    ludeagles: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .9 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['boring', .92, { e: 'neutral', p: 'shrug', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { const a = t * .8; eagle(Math.cos(a) * 320, 240 + Math.sin(a) * 60, .7, t, false); pill(0, 380, '🦅 THE EAGLES FLY', eb(P(lt, cue('eagles', .15), cue('eagles', .15) + .3)), '#00843d', '#fff', 34); pill(0, 470, '💚🤍 ALL OF RAZGRAD', eb(P(lt, cue('razgrad', .3), cue('razgrad', .3) + .3)), '#fff', OUT, 32); pill(0, 560, '🏆 EVERY. SINGLE. YEAR.', eb(P(lt, cue('every', .7), cue('every', .7) + .3)), '#00843d', '#fff', 32); pill(0, 650, '🥱 …A BIT BORING', eb(P(lt, cue('boring', .92), cue('boring', .92) + .3)), '#111', '#fff', 32); } }
  });

  // ---------- Jagiellonia ----------
  const JAGK = { shirt: '#ffd200', stripes: null, trim: '#d6001c', pants: '#d6001c' }, LEGK = { shirt: '#ffffff', stripes: null, trim: '#008540', pants: '#ffffff' };
  function bison(x, y, sc, t) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.strokeStyle = OUT; ctx.lineWidth = 6; const b = Math.sin(t * 2) * 3; ctx.fillStyle = '#5a3a22'; [-90, -40, 50, 100].forEach(lx => { ctx.fillRect(lx - 12, 20, 24, 90); ctx.strokeRect(lx - 12, 20, 24, 90); }); ctx.fillStyle = '#6e4a2c'; ctx.beginPath(); ctx.ellipse(10, 0 + b, 140, 75, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a2e18'; ctx.beginPath(); ctx.ellipse(-70, -35 + b, 85, 70, -.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-150, 0 + b, 55, 48, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(-175, -40 + b, 22, Math.PI * .9, Math.PI * 1.6); ctx.stroke(); ctx.beginPath(); ctx.arc(-125, -40 + b, 22, Math.PI * 1.4, Math.PI * .1); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-165, -5 + b, 7, 0, 7); ctx.fill(); ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-165, -5 + b, 3.5, 0, 7); ctx.fill(); ctx.restore(); }
  Object.assign(SHOTS, {
    jag5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['LEAGUE TITLES:', 24, '#fff'], ['0', 48, '#ffd200']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'neutral', p: 'pointR' }], ['yes', .88, { e: 'happy', p: 'shrug' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['normal', .6, { e: 'surprised', p: 'pleading' }], ['yes', .88, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 660, '📅 IN 90 YEARS', eb(P(lt, cue('ninety', .35), cue('ninety', .35) + .3)), '#d6001c', '#fff', 34); pill(0, 750, '❓ "IS THAT NORMAL?"', eb(P(lt, cue('normal', .6), cue('normal', .6) + .3)), '#fff', OUT, 32); pill(0, 840, '👴 "FOR US? YES."', eb(P(lt, cue('yes', .88), cue('yes', .88) + .3)), '#ffd200', OUT, 32); } },
    jag8: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8–9', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .66 } },
      acts: { dad: [[0, { e: 'despair', p: 'idle' }], ['silver', .7, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['matches', .9, { e: 'confident', p: 'hips' }]], finn: [[0, { e: 'despair', p: 'idle' }], ['a9', .4, { e: 'despair', p: 'shrug' }], ['matches', .9, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { scoreboard(lt < cue('a9', .4) ? '2ND · LEGIA 1ST' : 'AGAIN: 2ND 🥈', ''); pill(0, 470, '🥈 DAD BUYS A SILVER SCARF', eb(P(lt, cue('silver', .7), cue('silver', .7) + .3)), '#c0c0c0', OUT, 30); pill(0, 380, '✨ "MATCHES EVERYTHING"', eb(P(lt, cue('matches', .9), cue('matches', .9) + .3)), '#fff', OUT, 30); } },
    jag10: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 10', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .7 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['score', .4, { e: 'shock', p: 'handsOnHead' }], ['stares', .7, { e: 'neutral', p: 'idle', ex: { eyeOpen: .8 } }]], finn: [[0, { e: 'tense' }], ['score', .4, { e: 'despair', p: 'idle' }], ['cleaners', .9, { e: 'surprised', m: { lookX: -1 } }]] },
      extra: (lt) => { scoreboard(lt < cue('score', .4) ? "CUP FINAL · 90+5'" : 'LOST 0–1 ❌', ''); pill(0, 470, '😶 DAD: STILL STARING', eb(P(lt, cue('stares', .7), cue('stares', .7) + .3)), '#fff', OUT, 32); pill(0, 380, '🧹 "SIR, WE\'RE CLOSING."', eb(P(lt, cue('cleaners', .9), cue('cleaners', .9) + .3)), '#ffd200', OUT, 30); } },
    jag11: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🇵🇱 MAP OF POLAND', x, y - 100, 34, '#fff', 900); txt('WARSAW ●  ·  ·  ·  → ● BIAŁYSTOK', x, y - 40, 28, '#7fd8ff', 900); if (lt > cue('everything', .88)) txt('🧭 EAST OF EVERYTHING', x, y + 15, 30, '#ffd200', 900); }), age: 'AGE 11', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { finn: { x: -230, scale: .74 }, realKid: { x: 230, scale: .74 } },
      looks: { realKid: [[null, 0, LEGK]] },
      acts: { finn: [[0, { e: 'happy' }], ['east', .45, { e: 'confident', p: 'pointR' }], ['everything', .88, { e: 'smirk', p: 'shrug' }]], realKid: [[0, { e: 'surprised', p: 'shrug' }], ['what', .7, { e: 'smirk', p: 'pointL' }]] },
      extra: (lt) => { bubble(230, 720, '"WHERE?"', eb(P(lt, cue('where', .25), cue('where', .25) + .3)) * (1 - P(lt, cue('what', .7), cue('what', .7) + .2)), 0); bubble(-230, 720, '"IN THE EAST."', eb(P(lt, cue('east', .45), cue('east', .45) + .3)) * (1 - P(lt, cue('everything', .88), cue('everything', .88) + .2)), 0); bubble(230, 720, '"EAST OF WHAT?"', eb(P(lt, cue('what', .7), cue('what', .7) + .3)), 0); } },
    jag12: { set: 'flat', flat: bgPark, age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -360, scale: 1 }, finn: { x: -150, scale: .76 }, grandpa: { x: 370, scale: .92 } },
      acts: { dad: [[0, { e: 'neutral' }], ['famous', .55, { e: 'smirk', p: 'pointR' }]], finn: [[0, { e: 'surprised', m: { lookX: 1 } }], ['trophies', .9, { e: 'despair', p: 'shrug' }]], grandpa: [[0, { e: 'neutral', p: 'crossed' }], ['trophies', .9, { e: 'happy', p: 'pointL' }]] },
      extra: (lt, t) => { bison(130, 1100, .62 * eb(P(lt, cue('bison', .25), cue('bison', .25) + .3)), t); pill(0, 380, '🦬 MOST FAMOUS: A BISON', eb(P(lt, cue('bison', .25), cue('bison', .25) + .3)), '#6e4a2c', '#fff', 32); pill(0, 470, '⭐ MORE FAMOUS THAN THE CLUB', eb(P(lt, cue('famous', .55), cue('famous', .55) + .3)), '#fff', OUT, 30); pill(0, 560, '🏆 MORE TROPHIES TOO', eb(P(lt, cue('trophies', .9), cue('trophies', .9) + .3)), '#ffd200', OUT, 32); } },
    jag15: { set: 'flat', flat: bgCityNight, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -360, scale: 1 }, finn: { x: -120, scale: .86 }, grandpa: { x: 130, scale: .95 }, mum: { x: 370, scale: .92 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .6 } }]], grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['die', .7, { e: 'happy', p: 'idle' }], ['roof', .92, { e: 'shock', p: 'idle' }]], mum: [[0, { e: 'happy', p: 'cheer' }], ['roof', .92, { e: 'angry', p: 'pointL' }]] },
      extra: (lt, t) => { flares(t, 1); confetti2d(t, 1, ['#ffd200', '#d6001c', '#ffffff']); pill(0, 290, '🏆 CHAMPIONS OF POLAND!', eb(P(lt, .1, .4)), '#d6001c', '#fff', 36); pill(0, 380, '⏳ FIRST TIME IN 104 YEARS', eb(P(lt, cue('hundred', .3), cue('hundred', .3) + .3)), '#ffd200', OUT, 30); pill(0, 470, '👴 "I CAN DIE HAPPY"', eb(P(lt, cue('die', .7), cue('die', .7) + .3)), '#fff', OUT, 30); pill(0, 560, '👵 "FIX THE ROOF FIRST."', eb(P(lt, cue('roof', .92), cue('roof', .92) + .3)), '#111', '#fff', 30); } },
    jag15b: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 15', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .86 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .6, { e: 'despair', p: 'handsOnHead' }], ['sun', .9, { e: 'angry', p: 'pointR', m: { lookY: -1 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .6, { e: 'despair', p: 'idle' }]] },
      extra: (lt, t) => { const k = eb(P(lt, cue('arctic', .35), cue('arctic', .35) + .5)); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#ffd94a'; ctx.shadowColor = '#ffd94a'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(330, 250, 70, 0, 7); ctx.fill(); ctx.restore(); } scoreboard(lt < cue('lose', .6) ? 'UCL QUALIFIER ⭐' : 'OUT ❌', ''); pill(0, 470, '❄️ ABOVE THE ARCTIC CIRCLE', eb(P(lt, cue('arctic', .35), cue('arctic', .35) + .3)), '#fff', OUT, 30); pill(0, 380, '☀️ "IT\'S THE MIDNIGHT SUN!"', eb(P(lt, cue('sun', .9), cue('sun', .9) + .3)), '#ffd200', OUT, 30); } },
    jag16: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 16', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['out', .5, { e: 'despair', p: 'handsOnHead' }], ['seville', .75, { e: 'happy', p: 'idle', propR: 'phone' }], ['angrily', .92, { e: 'angry', p: 'crossed', m: { tremble: .3 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['out', .5, { e: 'despair', p: 'idle' }], ['angrily', .92, { e: 'smirk', p: 'shrug', propR: null }]] },
      extra: (lt) => { scoreboard(lt < cue('betis', .35) ? 'UECL QUARTER-FINAL' : lt < cue('out', .5) ? 'vs REAL BETIS' : 'OUT ❌', ''); pill(0, 470, '🏆 FURTHEST IN YEARS!', eb(P(lt, cue('further', .2), cue('further', .2) + .3)) * (1 - P(lt, cue('out', .5), cue('out', .5) + .2)), '#ffd200', OUT, 32); pill(0, 470, '✈️ HOLIDAY: SEVILLE', eb(P(lt, cue('seville', .75), cue('seville', .75) + .3)), '#fff', OUT, 32); pill(0, 380, '😠 STARING AT THEIR STADIUM', eb(P(lt, cue('angrily', .92), cue('angrily', .92) + .3)), '#d6001c', '#fff', 30); } },
    jagthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'despair', p: 'shrug' }], ['glorious', .75, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]] },
      extra: (lt, t) => { trophy(0, 640, .5 * eb(P(lt, cue('glorious', .75), cue('glorious', .75) + .3)), t, '2024'); pill(0, 380, '😂 100 YEARS OF JOKES', eb(P(lt, cue('laughed', .35), cue('laughed', .35) + .3)), '#fff', OUT, 32); pill(0, 470, '🏆 ONE GLORIOUS SEASON', eb(P(lt, cue('glorious', .75), cue('glorious', .75) + .3)), '#d6001c', '#fff', 32); } },
    jagbison: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -340, scale: 1 }, finn: { x: -60, scale: .9 }, grandpa: { x: 200, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['bison', .88, { e: 'smirk', p: 'pointR' }]] },
      extra: (lt, t) => { flares(t, P(lt, .1, .8)); bison(400, 1130, .6 * eb(P(lt, cue('bison', .88), cue('bison', .88) + .3)), t); pill(0, 380, '💛❤️ YELLOW & RED', eb(P(lt, cue('yellow', .2), cue('yellow', .2) + .3)), '#ffd200', OUT, 34); pill(0, 470, '🦬 THE PRIDE OF PODLASIE', eb(P(lt, cue('pride', .4), cue('pride', .4) + .3)), '#d6001c', '#fff', 32); pill(0, 560, '🦬 …EVEN THE BISON', eb(P(lt, cue('bison', .88), cue('bison', .88) + .3)), '#fff', OUT, 32); } }
  });

  // ---------- Fulham ----------
  function bgCottage(t, sunset) {
    if (sunset) { const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#3b2a6b'); g.addColorStop(.6, '#ff7e5f'); g.addColorStop(1, '#ffd29a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(780, 760, 90, 0, 7); ctx.fill(); } else skyDay(t);
    ctx.fillStyle = sunset ? '#e07a5f' : '#3f7fbf'; ctx.fillRect(0, 820, W, 140); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 860 + k * 50 + Math.sin(x / 50 + t * 2 + k) * 5; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillStyle = '#a3472f'; ctx.fillRect(260, 960, 820, 150); ctx.strokeRect(260, 960, 820, 150); const r = R7(3); for (let i = 0; i < 160; i++) { ctx.fillStyle = r() < .6 ? '#ffffff' : '#111111'; ctx.fillRect(280 + r() * 780, 990 + r() * 100, 9, 9); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(40, 940, 200, 170); ctx.strokeRect(40, 940, 200, 170); ctx.fillStyle = OUT; [[40, 990, 200, 8], [40, 1040, 200, 8], [90, 940, 8, 170], [180, 940, 8, 170]].forEach(([a, b, c, d]) => ctx.fillRect(a, b, c, d)); ctx.fillStyle = '#7a3b2a'; ctx.beginPath(); ctx.moveTo(25, 945); ctx.lineTo(140, 860); ctx.lineTo(255, 945); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd94a'; ctx.fillRect(120, 1060, 40, 50); ctx.strokeRect(120, 1060, 40, 50);
    floor(1110, '#5cbf4f', '#52b346');
  }
  Object.assign(SHOTS, {
    ful5: { set: 'flat', flat: (t) => bgCottage(t, false), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: 80, scale: .95 }, finn: { x: 320, scale: .56 } },
      acts: { grandpa: [[0, { e: 'happy', p: 'cheer' }], ['points', .75, { e: 'happy', p: 'pointL' }], ['small', .92, { e: 'nervous', p: 'pointL' }]], finn: [[0, { e: 'ecstatic' }], ['trophies', .55, { e: 'happy', p: 'pleading' }], ['small', .92, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt) => { pill(0, 380, '🌊 RIGHT BY THE THAMES', eb(P(lt, cue('river', .2), cue('river', .2) + .3)), '#3f7fbf', '#fff', 32); pill(0, 470, '❓ "WHERE ARE THE TROPHIES?"', eb(P(lt, cue('trophies', .55), cue('trophies', .55) + .3)), '#fff', OUT, 30); pill(-320, 790, '🏠 VERY SMALL', eb(P(lt, cue('small', .92), cue('small', .92) + .3)), '#111', '#fff', 30); } },
    ful6: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 6', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .6 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['atletico', .45, { e: 'tense', p: 'pleading', m: { jump: 0 } }], ['lose', .65, { e: 'despair', p: 'handsOnHead' }], ['back', .82, { e: 'confident', p: 'pointR' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .65, { e: 'despair', p: 'idle' }], ['waiting', .95, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('juve', .2), cue('juve', .2) + .2) * (1 - P(lt, cue('atletico', .45), cue('atletico', .45) + .3)), ['#ffffff', '#111111', '#d6001c']); scoreboard(lt < cue('juve', .2) ? 'EUROPA LEAGUE' : lt < cue('atletico', .45) ? 'JUVENTUS 4–1 ✅' : lt < cue('lose', .65) ? 'FINAL · AET' : 'ATLÉTICO 2–1 ❌', ''); pill(0, 470, '👨 "WE\'LL BE BACK."', eb(P(lt, cue('back', .82), cue('back', .82) + .3)), '#fff', OUT, 32); pill(0, 380, '⏳ STILL WAITING', eb(P(lt, cue('waiting', .95), cue('waiting', .95) + .3)), '#111', '#fff', 32); } },
    ful7: { set: 'flat', flat: (t) => bgCottage(t, false), age: 'AGE 7', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -300, scale: .95 }, finn: { x: 330, scale: .62 } },
      acts: { grandpa: [[0, { e: 'neutral', p: 'crossed' }], ['one', .45, { e: 'surprised', p: 'pointR' }], ['nostatue', .92, { e: 'angry', p: 'crossed', m: { tremble: .3 } }]], finn: [[0, { e: 'surprised', m: { lookX: -1 } }], ['nostatue', .92, { e: 'smirk', p: 'shrug' }]] },
      extra: (lt) => { const k = eb(P(lt, cue('statue', .15), cue('statue', .15) + .4)); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#9aa3ad'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.fillRect(-60, 900, 120, 200); ctx.strokeRect(-60, 900, 120, 200); txt('🕺', 0, 820, 140, '#fff', 900); ctx.restore(); } pill(0, 380, '🗿 A MICHAEL JACKSON STATUE', eb(P(lt, cue('statue', .15), cue('statue', .15) + .3)), '#fff', OUT, 30); pill(0, 470, '1️⃣ HE CAME TO ONE GAME', eb(P(lt, cue('one', .45), cue('one', .45) + .3)), '#111', '#fff', 30); pill(0, 560, '👴 2,000 GAMES · NO STATUE', eb(P(lt, cue('nostatue', .92), cue('nostatue', .92) + .3)), '#d6001c', '#fff', 30); } },
    ful10: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('MANAGERS THIS SEASON', x, y - 100, 32, '#fff', 900); const n = lt < cue('three', .15) + .3 ? 1 : lt < cue('three', .15) + .6 ? 2 : 3; txt('👔'.repeat(n), x, y - 35, 52, '#fff', 900); if (lt > cue('relegated', .7)) txt('RESULT: RELEGATED ⬇️', x, y + 25, 30, '#ff8a8a', 900); }), age: 'AGE 10', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 240, scale: .72 } },
      acts: { dad: [[0, { e: 'surprised' }], ['cheese', .45, { e: 'shock', p: 'handsOnHead' }], ['relegated', .7, { e: 'despair', p: 'idle' }]], finn: [[0, { e: 'surprised' }], ['cheese', .45, { e: 'surprised', p: 'shrug' }], ['help', .92, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 780, '🧀 "PUT CHEESE ON YOUR KNEE"', eb(P(lt, cue('cheese', .45), cue('cheese', .45) + .3)), '#ffd200', OUT, 30); pill(0, 870, "🧀❌ THE CHEESE DIDN'T HELP", eb(P(lt, cue('help', .92), cue('help', .92) + .3)), '#fff', OUT, 30); } },
    ful14: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 14–17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .9 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['a15', .25, { e: 'despair', p: 'handsOnHead' }], ['a16', .45, { e: 'ecstatic', p: 'cheer' }], ['a17', .62, { e: 'despair', p: 'handsOnHead' }], ['return', .9, { e: 'focused', p: 'idle', propR: 'slip' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['a15', .25, { e: 'despair', p: 'idle' }], ['a16', .45, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['a17', .62, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { const up = lt < cue('a15', .25) || (lt >= cue('a16', .45) && lt < cue('a17', .62)); scoreboard(up ? 'PROMOTED ⬆️' : 'RELEGATED ⬇️', ''); yoyo(0, 470, lt * .9, P(lt, .3, .6) * (1 - P(lt, cue('return', .9), cue('return', .9) + .2))); pill(0, 470, '🎟️ SEASON TICKET: RETURN?', eb(P(lt, cue('return', .9), cue('return', .9) + .3)), '#fff', OUT, 30); } },
    ful18: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 18', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -340, scale: 1 }, finn: { x: -90, scale: .96 }, mum: { x: 300, scale: .92 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }], ['neutral', .4, { e: 'tense', p: 'pleading', m: { jump: 0 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['neutral', .4, { e: 'tense', p: 'nervous', propR: null }]], mum: [[0, { e: 'happy', p: 'cheer' }], ['mum', .6, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .6 } }], ['heart', .9, { e: 'happy', p: 'idle' }]] },
      extra: (lt) => { scoreboard('PREMIER LEAGUE ⬆️', ''); pill(300, 640, '😐 NEUTRAL SECTION', eb(P(lt, cue('neutral', .4), cue('neutral', .4) + .3)), '#fff', OUT, 28); pill(0, 470, '👩 MUM SITS THERE NOW', eb(P(lt, cue('mum', .6), cue('mum', .6) + .3)), '#111', '#fff', 30); pill(0, 380, '❤️ "BETTER FOR MY HEART"', eb(P(lt, cue('heart', .9), cue('heart', .9) + .3)), '#d6001c', '#fff', 30); } },
    ful20: { set: 'flat', flat: (t) => bgCottage(t, false), age: 'AGE 20', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -200, scale: 1 }, finn: { x: 250, scale: .98 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['signing', .85, { e: 'confident', p: 'thumbsUpR', handR: 'thumb' }]], finn: [[0, { e: 'happy', p: 'cheer', propR: 'scarf' }], ['signing', .85, { e: 'smirk', p: 'crossed', propR: null }]] },
      extra: (lt, t) => { confetti2d(t, .5 * (1 - P(lt, cue('five', .45), cue('five', .45) + .5)), ['#ffffff', '#111111', '#d6001c']); pill(0, 380, '🏟️ NEW STAND: OPEN!', eb(P(lt, .15, .45)), '#111', '#fff', 34); pill(0, 470, '🏗️ 5 YEARS TO BUILD', eb(P(lt, cue('five', .45), cue('five', .45) + .3)), '#fff', OUT, 32); pill(0, 560, '✍️ "BEST SIGNING IN A DECADE"', eb(P(lt, cue('signing', .85), cue('signing', .85) + .3)), '#ffd200', OUT, 28); } },
    fulthing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['single', .8, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 380, "📜 LONDON'S OLDEST PRO CLUB", eb(P(lt, cue('oldest', .35), cue('oldest', .35) + .3)), '#111', '#fff', 30); pill(0, 470, '🏆 MAJOR TROPHIES: 0', eb(P(lt, cue('single', .8), cue('single', .8) + .3)), '#fff', OUT, 34); } },
    fulthames: { set: 'flat', flat: (t) => bgCottage(t, true), captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .96 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['shame', .75, { e: 'neutral', p: 'shrug', propR: null }], ['what', .92, { e: 'surprised', p: 'shrug', propR: null }]] },
      extra: (lt) => { pill(0, 290, '🌅 SUNSET OVER THE THAMES', eb(P(lt, cue('thames', .2), cue('thames', .2) + .3)), '#3b2a6b', '#fff', 32); pill(0, 380, '🏟️ MOST BEAUTIFUL GROUND', eb(P(lt, cue('beautiful', .55), cue('beautiful', .55) + .3)), '#fff', OUT, 32); pill(0, 470, '🏆 THE TROPHY CABINET…', eb(P(lt, cue('shame', .75), cue('shame', .75) + .3)), '#111', '#fff', 30); pill(0, 560, '🤔 …WHAT CABINET?', eb(P(lt, cue('what', .92), cue('what', .92) + .3)), '#ffd200', OUT, 32); } }
  });

  // ---------- Zwolle ----------
  const ZWOK = { shirt: '#0057b8', stripes: null, trim: '#ffffff', pants: '#ffffff' };
  function coinStack(x, y, n, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = OUT; ctx.lineWidth = 4; for (let c = 0; c < 3; c++) for (let i = 0; i < n - c * 2; i++) { ctx.fillStyle = i % 2 ? '#e0a83a' : '#f2c14e'; ctx.beginPath(); ctx.ellipse(x + (c - 1) * 90, y - i * 16, 38, 13, 0, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  Object.assign(SHOTS, {
    zwo5: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('name', .35) ? [['CLUB NEWS', 24, '#fff'], ['BANKRUPT 💸', 40, '#ff8a8a']] : lt < cue('back', .5) ? [['NEW NAME:', 24, '#fff'], ['FC ZWOLLE', 40, '#7fd8ff']] : [['NEW NAME:', 24, '#fff'], ['PEC ZWOLLE 🔁', 40, '#7fd8ff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'neutral', p: 'pointR' }], ['depends', .88, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['called', .7, { e: 'surprised', p: 'pleading' }], ['depends', .88, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 660, '❓ "WHAT ARE WE CALLED?"', eb(P(lt, cue('called', .7), cue('called', .7) + .3)), '#fff', OUT, 32); pill(0, 750, '👴 "DEPENDS ON THE YEAR."', eb(P(lt, cue('depends', .88), cue('depends', .88) + .3)), '#0057b8', '#fff', 32); } },
    zwo6: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('💙 THE BLUE FINGERS', x, y - 90, 36, '#7fd8ff', 900); txt('🪙 + 🪙 + 🪙 + 🪙 + 🪙 …', x, y - 30, 32, '#fff', 900); if (lt > cue('coins', .45) + .8) txt('👆 = 💙', x, y + 25, 34, '#7fd8ff', 900); }), age: 'AGE 6', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 240, scale: .62 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }], ['wallet', .75, { e: 'nervous', p: 'idle', propR: 'cash' }]], finn: [[0, { e: 'focused', m: { lookX: -1 } }], ['coins', .45, { e: 'surprised' }], ['changed', .92, { e: 'smirk', p: 'crossed' }]] },
      extra: (lt) => { coinStack(0, 1180, 6, eb(P(lt, cue('coins', .45), cue('coins', .45) + .4))); pill(0, 780, "👛 DAD'S WALLET: STILL COUNTING", eb(P(lt, cue('wallet', .75), cue('wallet', .75) + .3)), '#f2c14e', OUT, 30); pill(0, 870, '🤏 NOTHING HAS CHANGED', eb(P(lt, cue('changed', .92), cue('changed', .92) + .3)), '#fff', OUT, 30); } },
    zwo8: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -340, scale: 1 }, finn: { x: -80, scale: .62 }, grandpa: { x: 260, scale: .95 } },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['stopped', .45, { e: 'shock', p: 'handsOnHead' }], ['fiveone', .7, { e: 'ecstatic', p: 'cheer', m: { jump: .6 } }]], finn: [[0, { e: 'tense', propR: 'scarf' }], ['fiveone', .7, { e: 'ecstatic', p: 'cheer', propR: 'scarf', m: { jump: .7 } }]], grandpa: [[0, { e: 'nervous', p: 'crossed' }], ['fiveone', .7, { e: 'ecstatic', p: 'cheer' }], ['cries', .88, { e: 'despair', p: 'handsOnHead' }]] },
      extra: (lt, t) => { const f = cue('fireworks', .35); flares(t, P(lt, f, f + .3) * (1 - P(lt, cue('fiveone', .7) - .3, cue('fiveone', .7)))); confetti2d(t, P(lt, cue('fiveone', .7), cue('fiveone', .7) + .2), ['#0057b8', '#ffffff', '#7fd8ff']); scoreboard(lt < f ? 'CUP FINAL vs AJAX' : lt < cue('fiveone', .7) ? 'STOPPED 🎆' : 'PEC 5–1 AJAX ✅', ''); trophy(400, 640, .45 * eb(P(lt, cue('fiveone', .7) + .3, cue('fiveone', .7) + .6)), t, 'CUP 2014'); pill(0, 470, '😭 GRANDPA MISSES THE TROPHY LIFT', eb(P(lt, cue('cries', .88), cue('cries', .88) + .3)), '#fff', OUT, 28); } },
    zwo8b: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .62 } },
      looks: { dad: [['tshirt', .7, { shirt: '#ffffff', trim: '#0057b8' }]] },
      acts: { dad: [[0, { e: 'tense', p: 'pleading' }], ['again', .45, { e: 'ecstatic', p: 'cheer' }], ['tshirt', .7, { e: 'smirk', p: 'hips' }]], finn: [[0, { e: 'tense', propR: 'scarf' }], ['again', .45, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['tshirt', .7, { e: 'happy', p: 'pointL' }]] },
      extra: (lt, t) => { confetti2d(t, P(lt, cue('again', .45), cue('again', .45) + .2) * .7, ['#0057b8', '#ffffff']); scoreboard(lt < cue('again', .45) ? 'SUPER CUP vs AJAX' : 'WON AGAIN ✅', ''); trophy(0, 640, .4 * eb(P(lt, cue('again', .45), cue('again', .45) + .3)) * (1 - P(lt, cue('tshirt', .7) - .2, cue('tshirt', .7))), t, 'SUPER CUP'); pill(0, 470, '👕 "AJAX? NEVER HEARD OF THEM."', eb(P(lt, cue('tshirt', .7), cue('tshirt', .7) + .3)), '#fff', OUT, 30); } },
    zwo8c: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .62 } },
      looks: { dad: [[null, 0, { shirt: '#ffffff', trim: '#0057b8' }]] },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }], ['lose', .45, { e: 'despair', p: 'handsOnHead' }], ['bed', .9, { e: 'neutral', p: 'idle', ex: { eyeOpen: .4 } }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['lose', .45, { e: 'despair', p: 'idle', propR: null }], ['bed', .9, { e: 'smirk', p: 'crossed', propR: null }]] },
      extra: (lt) => { scoreboard(lt < cue('lose', .45) ? 'EUROPA LEAGUE ⭐' : 'OUT ❌', ''); pill(0, 470, '👕 STILL WEARS THE SHIRT', eb(P(lt, cue('tshirt', .7), cue('tshirt', .7) + .3)), '#fff', OUT, 30); pill(0, 380, '😴 …AS PYJAMAS', eb(P(lt, cue('bed', .9), cue('bed', .9) + .3)), '#111', '#fff', 32); } },
    zwo12: { set: 'flat', flat: (t, lt) => bgClass(t, (x, y) => { txt('🏪 PEC ZWOLLE SHOP WINDOW', x, y - 90, 32, '#fff', 900); txt('🏷️ #10   🏷️ #9   🏷️ #7', x, y - 30, 34, '#ffd200', 900); if (lt > cue('leave', .55)) txt('SOLD ✅ SOLD ✅ SOLD ✅', x, y + 25, 28, '#7fff9a', 900); }), age: 'AGE 12', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -240, scale: 1 }, finn: { x: 240, scale: .74 } },
      acts: { dad: [[0, { e: 'neutral', p: 'crossed' }], ['leave', .55, { e: 'despair', p: 'idle' }], ['window', .9, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'surprised' }], ['leave', .55, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { pill(0, 780, '👀 SCOUTS EVERYWHERE', eb(P(lt, cue('watches', .25), cue('watches', .25) + .3)), '#fff', OUT, 30); pill(0, 870, '🏪 "WE\'RE A SHOP WINDOW."', eb(P(lt, cue('window', .9), cue('window', .9) + .3)), '#0057b8', '#fff', 30); } },
    zwo16: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 16–17', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: -60, scale: .9 }, grandpa: { x: 280, scale: .95 } },
      acts: { finn: [[0, { e: 'despair', p: 'idle' }], ['a17', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }]], grandpa: [[0, { e: 'despair', p: 'handsOnHead' }], ['a17', .3, { e: 'ecstatic', p: 'cheer' }], ['coins', .88, { e: 'happy', p: 'pointL' }]] },
      extra: (lt, t) => { scoreboard(lt < cue('a17', .3) ? 'RELEGATED ⬇️' : 'PROMOTED ⬆️', ''); confetti2d(t, P(lt, cue('a17', .3), cue('a17', .3) + .2) * .6, ['#0057b8', '#ffffff']); pill(0, 470, '👴 "BIGGEST THING SINCE THE COINS"', eb(P(lt, cue('coins', .88), cue('coins', .88) + .3)), '#f2c14e', OUT, 28); } },
    zwothing: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['remembers', .85, { e: 'despair', p: 'shrug' }]] },
      extra: (lt, t) => { const k = eb(P(lt, cue('twice', .35), cue('twice', .35) + .3)); trophy(-330, 700, .38 * k, t, 'CUP'); trophy(330, 700, .38 * k, t, 'SUPER CUP'); pill(0, 380, '🏆🏆 BEAT AJAX TWICE IN ONE SUMMER', k, '#0057b8', '#fff', 28); pill(0, 470, '🤷 NOBODY REMEMBERS', eb(P(lt, cue('remembers', .85), cue('remembers', .85) + .3)), '#fff', OUT, 32); } },
    zwosing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .96 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['buy', .9, { e: 'smirk', p: 'shrug', propR: null }]] },
      extra: (lt, t) => { musicNotes(t, [-320, 0, 320]); pill(0, 380, '💙🤍 BLUE AND WHITE', eb(P(lt, cue('blue', .15), cue('blue', .15) + .3)), '#0057b8', '#fff', 34); pill(0, 470, "🎶 LIKE IT'S 2014 AGAIN", eb(P(lt, cue('fourteen', .4), cue('fourteen', .4) + .3)), '#fff', OUT, 32); pill(0, 560, '🏷️ FOR SALE · NO OFFERS', eb(P(lt, cue('buy', .9), cue('buy', .9) + .3)), '#111', '#fff', 30); } }
  });

  // ---------- Hertha ----------
  const HERK = { shirt: '#005ca9', stripes: null, trim: '#ffffff', pants: '#ffffff' }, UNIK = { shirt: '#d4011d', stripes: null, trim: '#ffffff', pants: '#d4011d' };
  Object.assign(SHOTS, {
    her5: { set: 'flat', flat: (t) => bgLiving(t, tvLines([['GERMAN CHAMPIONS', 24, '#fff'], ['🏆 HERTHA', 40, '#7fd8ff']])), age: 'AGE 5', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { grandpa: { x: -250, scale: .95 }, finn: { x: 230, scale: .56 } },
      acts: { grandpa: [[0, { e: 'ecstatic', p: 'cheer' }], ['thirtyone', .45, { e: 'happy', p: 'pointR' }], ['dad', .9, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'ecstatic', p: 'cheer' }], ['when', .25, { e: 'surprised', p: 'pleading' }], ['dad', .9, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { pill(0, 660, '📅 1931', eb(P(lt, cue('thirtyone', .45), cue('thirtyone', .45) + .3)), '#005ca9', '#fff', 40); pill(0, 750, '❓ "WERE YOU THERE?"', eb(P(lt, cue('there', .65), cue('there', .65) + .3)), '#fff', OUT, 32); pill(0, 840, '👴 "NOT EVEN MY DAD WAS."', eb(P(lt, cue('dad', .9), cue('dad', .9) + .3)), '#111', '#fff', 30); } },
    her7: { set: 'flat', flat: (t) => bgStadium(t, true), age: 'AGE 7', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .64 } },
      acts: { dad: [[0, { e: 'happy', p: 'pointR' }], ['tuesday', .5, { e: 'neutral', p: 'crossed' }], ['crisps', .9, { e: 'surprised', m: { lookX: 1 } }]], finn: [[0, { e: 'ecstatic', propR: 'scarf' }], ['tuesday', .5, { e: 'neutral', propR: null }], ['crisps', .9, { e: 'surprised', m: { lookX: 1 } }]] },
      extra: (lt) => { scoreboard('ATTENDANCE: 🤏', ''); pill(0, 380, '🏟️ 74,000 SEATS', eb(P(lt, cue('seats', .25), cue('seats', .25) + .3)), '#005ca9', '#fff', 34); pill(0, 470, '📅 A TUESDAY NIGHT', eb(P(lt, cue('tuesday', .5), cue('tuesday', .5) + .3)), '#fff', OUT, 32); bubble(230, 560, '🥔 *CRUNCH*', eb(P(lt, cue('crisps', .9), cue('crisps', .9) + .3)), 0); } },
    her8: { set: 'flat', flat: (t) => bgStadium(t, false), age: 'AGE 8', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { realKid: { x: -420, scale: .7 }, barcaKid: { x: 410, scale: .7 }, dad: { x: -170, scale: .9 }, finn: { x: 100, scale: .62 } },
      looks: { realKid: [[null, 0, { shirt: '#e32219', trim: '#111', pants: '#111' }]], barcaKid: [[null, 0, { shirt: '#1d9053', stripes: null, trim: '#fff', pants: '#fff' }]] },
      acts: { realKid: [[0, { e: 'ecstatic', p: 'cheer' }]], barcaKid: [[0, { e: 'focused', p: 'pleading' }]], dad: [[0, { e: 'neutral', p: 'crossed' }], ['renting', .85, { e: 'smirk', p: 'shrug' }]], finn: [[0, { e: 'neutral' }], ['watch', .55, { e: 'despair', p: 'idle' }]] },
      extra: (lt) => { scoreboard('CUP FINAL · BERLIN', ''); pill(0, 380, '🏆 IN YOUR STADIUM', eb(P(lt, cue('final', .2), cue('final', .2) + .3)), '#005ca9', '#fff', 32); pill(0, 470, '👀 WITHOUT YOU', eb(P(lt, cue('watch', .55), cue('watch', .55) + .3)), '#fff', OUT, 32); pill(0, 560, '🏠 "RENTING OUT THE LIVING ROOM"', eb(P(lt, cue('renting', .85), cue('renting', .85) + .3)), '#111', '#fff', 28); } },
    her10: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 10–12', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -230, scale: 1 }, finn: { x: 230, scale: .74 } },
      acts: { dad: [[0, { e: 'despair', p: 'handsOnHead' }], ['a11', .3, { e: 'ecstatic', p: 'cheer' }], ['a12', .55, { e: 'despair', p: 'handsOnHead' }], ['pencil', .88, { e: 'focused', p: 'idle', propR: 'slip' }]], finn: [[0, { e: 'despair' }], ['a11', .3, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['a12', .55, { e: 'despair', p: 'shrug', propR: null }]] },
      extra: (lt) => { const up = lt >= cue('a11', .3) && lt < cue('a12', .55); scoreboard(up ? 'PROMOTED ⬆️' : 'RELEGATED ⬇️', ''); yoyo(0, 470, lt * .9, P(lt, .3, .6) * (1 - P(lt, cue('pencil', .88) - .3, cue('pencil', .88)))); pill(0, 470, '✏️ SEASON TICKET: IN PENCIL', eb(P(lt, cue('pencil', .88), cue('pencil', .88) + .3)), '#fff', OUT, 30); } },
    her19: { set: 'flat', flat: bgCityNight, age: 'AGE 19', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -330, scale: 1 }, finn: { x: -90, scale: .92 }, boss: { x: 260, scale: 1 } },
      move: { boss: [[0, 820], ['million', .05, 820], ['million', .2, 260]] },
      acts: { boss: [[0, { e: 'confident', p: 'idle', propR: 'cash' }], ['big', .35, { e: 'happy', p: 'cheer', propR: 'cash' }], ['facebook', .88, { e: 'surprised', p: 'shrug' }]], dad: [[0, { e: 'surprised' }], ['big', .35, { e: 'ecstatic', p: 'cheer' }], ['facebook', .88, { e: 'shock', p: 'handsOnHead' }]], finn: [[0, { e: 'surprised' }], ['big', .35, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['facebook', .88, { e: 'despair', p: 'idle', propR: null }]] },
      extra: (lt) => { pill(0, 290, '💶 €374 MILLION', eb(P(lt, cue('million', .15), cue('million', .15) + .3)), '#ffd200', OUT, 36); pill(0, 380, '🏙️ "BIG CITY CLUB!"', eb(P(lt, cue('big', .35), cue('big', .35) + .3)), '#005ca9', '#fff', 34); pill(0, 470, '🛒 NEW PLAYERS · NEW MANAGERS', eb(P(lt, cue('players', .55), cue('players', .55) + .3)), '#fff', OUT, 28); pill(0, 560, '📱 MANAGER QUITS ON FACEBOOK', eb(P(lt, cue('facebook', .88), cue('facebook', .88) + .3)), '#1877f2', '#fff', 28); } },
    her23: { set: 'flat', flat: (t) => bgStadium(t, false), clubCrowd: true, age: 'AGE 23', captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: -60, scale: .96 }, boss: { x: 280, scale: 1 } },
      move: { boss: [[0, 280], ['investor', .3, 280], ['investor', .5, 820]] },
      acts: { boss: [[0, { e: 'nervous', p: 'shrug' }], ['investor', .3, { e: 'happy', p: 'waveR', m: { wave: 1 } }]], dad: [[0, { e: 'despair', p: 'idle' }], ['relegated', .6, { e: 'despair', p: 'handsOnHead' }], ['elversberg', .9, { e: 'neutral', p: 'crossed', ex: { eyeOpen: .5 } }]], finn: [[0, { e: 'despair' }], ['relegated', .6, { e: 'despair', p: 'shrug' }]] },
      extra: (lt) => { scoreboard(lt < cue('relegated', .6) ? 'BUNDESLIGA' : 'RELEGATED ⬇️', ''); pill(0, 380, '💸 MONEY: GONE', eb(P(lt, cue('money', .1), cue('money', .1) + .3)), '#fff', OUT, 32); pill(0, 470, '🚶 INVESTOR: GONE', eb(P(lt, cue('investor', .3), cue('investor', .3) + .3)), '#fff', OUT, 32); pill(0, 560, '📍 NEXT AWAY GAME: ELVERSBERG', eb(P(lt, cue('elversberg', .9), cue('elversberg', .9) + .3)), '#111', '#fff', 28); } },
    herunion: { set: 'flat', flat: (t, lt) => bgLiving(t, tvLines(lt < cue('champions', .55) ? [['BERLIN DERBY', 24, '#fff'], ['😂', 48, '#fff']] : [['UNION BERLIN', 24, '#ff8a8a'], ['⭐ CHAMPIONS LEAGUE', 32, '#fff']])), age: 'AGE 23', captionTop: 1600, cam: [[0, FC], [1, FC]], cast: { dad: { x: -260, scale: 1 }, realKid: { x: 260, scale: .9 } },
      looks: { realKid: [[null, 0, UNIK]] },
      acts: { dad: [[0, { e: 'smirk', p: 'pointR' }], ['laugh', .3, { e: 'happy', p: 'crossed' }], ['champions', .55, { e: 'shock', p: 'handsOnHead' }], ['flat', .9, { e: 'despair', p: 'idle' }]], realKid: [[0, { e: 'happy', p: 'waveR', m: { wave: 1 } }], ['champions', .55, { e: 'ecstatic', p: 'cheer', m: { jump: .5 } }]] },
      extra: (lt) => { pill(0, 660, '😂 THE CLUB YOU LAUGHED AT', eb(P(lt, cue('laugh', .3), cue('laugh', .3) + .3)), '#fff', OUT, 30); pill(0, 750, '⭐ UNION: CHAMPIONS LEAGUE', eb(P(lt, cue('champions', .55), cue('champions', .55) + .3)), '#d4011d', '#fff', 30); pill(0, 840, "🛋️ DAD HASN'T LEFT THE FLAT", eb(P(lt, cue('flat', .9), cue('flat', .9) + .3)), '#111', '#fff', 30); } },
    herthing: { set: 'flat', flat: bgCityNight, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { finn: { x: 0, scale: .96 } },
      acts: { finn: [[0, { e: 'confident', p: 'hips' }], ['union', .8, { e: 'angry', p: 'crossed' }]] },
      extra: (lt) => { pill(0, 380, '🏙️ BIGGEST CITY IN GERMANY', eb(P(lt, cue('biggest', .35), cue('biggest', .35) + .3)), '#005ca9', '#fff', 32); pill(0, 470, '🙅 "NO, NOT UNION."', eb(P(lt, cue('union', .8), cue('union', .8) + .3)), '#fff', OUT, 34); } },
    hersing: { set: 'flat', flat: (t) => bgStadium(t, true), clubCrowd: true, captionTop: 1235, cam: [[0, FC], [1, FC]], cast: { dad: { x: -320, scale: 1 }, finn: { x: 0, scale: .96 }, grandpa: { x: 320, scale: .95 } },
      acts: { dad: [[0, { e: 'ecstatic', p: 'cheer' }]], grandpa: [[0, { e: 'happy', p: 'cheer' }]], finn: [[0, { e: 'ecstatic', p: 'cheer', propR: 'scarf' }], ['binoculars', .9, { e: 'focused', p: 'idle', propR: null }]] },
      extra: (lt, t) => { musicNotes(t, [-320, 0, 320]); pill(0, 380, '💙 OSTKURVE: FULL', eb(P(lt, cue('ostkurve', .15), cue('ostkurve', .15) + .3)), '#005ca9', '#fff', 34); pill(0, 470, '🎶 "NUR NACH HAUSE…"', eb(P(lt, cue('nur', .35), cue('nur', .35) + .3)), '#fff', OUT, 32); pill(0, 560, '🔭 BINOCULARS REQUIRED', eb(P(lt, cue('binoculars', .9), cue('binoculars', .9) + .3)), '#111', '#fff', 30); } }
  });

  // ---------- timeline ----------
  let spec, scenes = [], total = 0;
  function camAt(keys, lt, d) {
    const f = lt / d;
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [fa, a] = keys[i], [fb, b] = keys[i + 1];
      if (f <= fb) { const x = eio((f - fa) / (fb - fa)); return { x: lerp(a.x, b.x, x), y: lerp(a.y, b.y, x), z: lerp(a.z, b.z, x) }; }
    }
    return keys[keys.length - 1][1];
  }
  function tokens(text) {
    const out = []; let on = false;
    for (let w of text.split(/\s+/).filter(Boolean)) { let k = on; if (w.startsWith('*')) { k = true; on = true; w = w.slice(1); } if (w.endsWith('*')) { on = false; w = w.slice(0, -1); } out.push({ w, k }); }
    return out;
  }
  window.setup = async function (sp) {
    spec = sp; total = 0;
    World3D.init(document.getElementById('gl'), { crowd: spec.crowd });
    if (spec.chars) for (const n in spec.chars) Object.assign(CH[n], spec.chars[n]);
    window.BETCFG = { cur: BET().cur, slip: BET().slip };
    window.SCARF = spec.scarf || null;
    for (const s of spec.scenes) {
      const base = SHOTS[s.shot]; if (!base) throw new Error('unknown shot ' + s.shot);
      const sh = s.override ? Object.assign({}, base, s.override) : base;
      s.sh = sh;
      const toks = tokens(s.text || '');
      s.duration = s.duration || (sh.dur ? sh.dur(s) : Math.max(sh.minDur || 0, toks.length / 2.5 + .9));
      s._start = total; total += s.duration; s._end = total;
      // overlay elements
      const root = el('div', null, null); root.style.display = 'none'; s._ov = root;
      if (sh.tag) s._tag = el('div', 'tag', `<span>${esc(sh.tag)}</span>`, root);
      if (sh.age) s._tag = el('div', 'agetag', `<span>${esc(sh.age)}</span>`, root);
      if (sh.title) {
        s._title = el('div', 'title', null, root);
        s._tl = sh.title.map((h, i) => { const d = el('div', null, h, s._title); d.style.fontSize = (sh.titleSize[i] || 100) + 'px'; return d; });
        if (sh.sub) s._sub = el('div', 'sub', esc(sh.sub), s._title);
        if (sh.follow) s._follow = el('div', 'follow', '＋ ' + esc(sh.follow), s._title);
      }
      if (sh.counter) { s._cnt = el('div', 'title', null, root); s._cntL = el('div', 'sub', `${BET().cur}${BET().stake.toLocaleString('en-US')} × ${BET().mult} =`, s._cnt); s._cntN = el('div', 'gold', BET().cur + '0', s._cnt); s._cntN.style.fontSize = '150px'; }
      if (sh.phone) {
        s._ph = el('div', 'phoneui', `<div class="who">📞 INCOMING CALL · THE BOOKIES</div><div class="q">CASH OUT YOUR BET?</div><div class="btns"><div class="b y">YES</div><div class="b n">NO</div></div>`, root);
      }
      if (!sh.noCaption) {
        s._cap = el('div', 'cap', null, root);
        if (sh.captionTop) s._cap.style.top = sh.captionTop + 'px';
        const wts = toks.map(t => t.w.length + 3), tot = wts.reduce((a, b) => a + b, 0) || 1;
        let acc = 0; const t0 = .12, t1 = s.duration - .3;
        toks.forEach((t, i) => { t.t = s.wordTimes && s.wordTimes[i] != null ? s.wordTimes[i] : t0 + (acc / tot) * (t1 - t0); acc += wts[i]; });
        s._chunks = []; let cur = [];
        toks.forEach(t => { const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && (cur.length >= 3 || len + t.w.length > 15)) { s._chunks.push(cur); cur = []; } cur.push(t); if (/[.!?,:;]$/.test(t.w)) { s._chunks.push(cur); cur = []; } });
        if (cur.length) s._chunks.push(cur);
        s._active = -1;
      }
    }
    window.sceneStarts = spec.scenes.map(s => s._start);
    window.sfxEvents = buildSfx();
    await document.fonts.ready;
    return total;
  };

  // ---------- sound effects (times in seconds, gain in dB) ----------
  function buildSfx() {
    const ev = [], add = (t, name, db) => { if (t >= 0) ev.push({ t: +t.toFixed(3), name, db }); };
    let C;
    spec.scenes.forEach((s, i) => {
      const sh = s.sh, st = s._start, d = s.duration, next = spec.scenes[i + 1];
      C = (n, df) => s.cues && s.cues[n] != null ? s.cues[n] : df * d;
      // camera pans
      if (sh.cam) for (let k = 0; k < sh.cam.length - 1; k++) {
        const [fa, a] = sh.cam[k], [fb, b] = sh.cam[k + 1];
        if (Math.abs(b.x - a.x) > 500) add(st + fa * d - .05, (fb - fa) * d > .7 ? 'whoosh_long' : 'whoosh', -15);
      }
      // hard cuts inside a shot
      if (sh.cuts) sh.cuts.forEach((c, k) => { if (k) add(st + cutStart(s, c) - .1, 'whoosh_soft', -19); });
      // scene changes
      if (next) {
        if (setOf(next, 'first') !== setOf(s, 'last')) add(s._end - .35, 'whoosh_long', -15);
        else if (sh.cam && next.sh.cam && !(next.sh.cam[0][1].x === sh.cam[sh.cam.length - 1][1].x)) add(s._end - .12, 'whoosh_soft', -21);
      }
      if (sh.tag) add(st + .05, 'pop', -19);
      const at = (f, name, db) => add(st + f * d, name, db);
      switch (s.shot) {
        case 'hook': sh.title.forEach((_, k) => add(st + .1 + k * .22 + .18, 'thump', -13)); add(st + .55 * d, 'sparkle', -19); break;
        case 'bet': at(.4, 'kaching', -17); at(.75, 'ding', -17); break;
        case 'confident': at(.46, 'sparkle', -16); break;
        case 'ranieri': add(st + d * .31, 'pop', -16); break;
        case 'vardy': for (let k = 1; k <= 11; k++) add(st + d * .12 + (k - 1) / 11 * d * .45, 'tick', -17); at(.57, 'ding', -17); break;
        case 'christmas': add(st + d * .1, 'pop', -16); at(.58, 'sparkle', -18); break;
        case 'city': add(st + .1, 'whistle', -22); break;
        case 'cashout': add(st + .05, 'ring', -16); add(st + 1.7, 'ring', -18); at(.86, 'click', -13); break;
        case 'chelsea': for (let x = .1; x < d * .7; x += .85) add(st + x, 'heartbeat', -13); at(.73, 'thump', -12); at(.9, 'whistle', -18); break;
        case 'champions': add(st, 'thump', -10); add(st + .02, 'cheer', -13); break;
        case 'payout': at(.62, 'thump', -12); at(.66, 'coins', -18); for (let k = 0; k < 10; k++) add(st + d * (.52 + k * .021), 'tick', -21); at(.74, 'kaching', -13); break;
        case 'cta': add(st + .9, 'pop', -14); add(st + .2, 'coins', -22); break;
        case 'qhook': add(st + .3, 'thump', -12); add(st + .5, 'thump', -12); add(st + .9, 'pop', -15); for (let k = 0; k < 3; k++) add(st + 1.2 + k * .25, 'whoosh_soft', -20); break;
        case 'qboard': {
          add(st + .05, 'pop', -16);
          s.clubs.forEach((_, k) => add(st + .7 + k * .7, 'pop', -17));
          const ts = st + .7 + s.clubs.length * .7 + .5, cd = s.countdown || 5;
          for (let k = 0; k < cd; k++) add(ts + k, 'tick', k >= cd - 2 ? -12 : -15);
          break;
        }
        case 'qreveal': add(st, 'thump', -10); add(st + .05, 'sparkle', -15); add(st + .1, 'cheer', -22); break;
        case 'qcta': add(st + .1, 'thump', -13); add(st + .75, 'pop', -14); break;
        case 'ihook': add(st + .28, 'thump', -13); add(st + .5, 'thump', -13); break;
        case 'iintro': add(st + .3, 'pop', -16); break;
        case 'imaldini': add(st + C('goal', .5), 'thump', -12); break;
        case 'icrespo': add(st + C('g2', .25), 'thump', -13); add(st + C('g3', .5), 'thump', -12); add(st + C('ht', .68), 'whistle', -20); break;
        case 'ileave': add(st + C('leave', .45), 'whoosh_soft', -18); break;
        case 'igerrard': case 'ismicer': add(st + C('goal', .55), 'thump', -11); add(st + C('goal', .55) + .05, 'cheer', -18); break;
        case 'ialonso': add(st + C('pen', .1), 'whistle', -22); add(st + C('saved', .37), 'thump', -14); add(st + C('goal', .55), 'thump', -10); add(st + C('goal', .55) + .05, 'cheer', -15); break;
        case 'idudek': add(st + C('save', .7), 'thump', -11); add(st + C('save', .7) + .1, 'sparkle', -16); break;
        case 'ipens': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -13); break;
        case 'isaved': add(st, 'thump', -9); add(st + .02, 'cheer', -11); break;
        case 'bhook': add(st + .28, 'thump', -13); add(st + .5, 'thump', -13); break;
        case 'bsociedad': add(st + C('goal', .2), 'thump', -14); break;
        case 'bcrisis': add(st + .1, 'pop', -16); add(st + .4 * d, 'thump', -15); break;
        case 'bsell': add(st + C('sell', .45), 'kaching', -18); break;
        case 'bkeep': add(st + C('three', .6), 'sparkle', -15); break;
        case 'bmsn': add(st + C('bite', .5), 'pop', -14); break;
        case 'bbayern': add(st + C('skip', .4), 'whoosh_soft', -18); add(st + C('chip', .62) + .4, 'thump', -11); add(st + C('chip', .62) + .45, 'cheer', -17); break;
        case 'bdouble': add(st + .2, 'sparkle', -16); add(st + C('cupgoal', .85) + .3, 'thump', -11); add(st + C('cupgoal', .85) + .35, 'cheer', -17); break;
        case 'bberlin': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -15); break;
        case 'bfinal': [['rak', .08], ['mor', .3], ['sua', .55], ['ney', .78]].forEach(([n, df]) => add(st + C(n, df) + .35, 'thump', -12)); add(st + C('ney', .78) + .4, 'cheer', -16); break;
        case 'btreble': add(st, 'thump', -9); add(st + .02, 'cheer', -11); [0, 1, 2].forEach(i => add(st + .4 + i * .25, 'pop', -14)); break;
        case 'bgoals': for (let k = 0; k < 12; k++) add(st + .3 + k * .12, 'tick', -19); add(st + C('num', .7), 'ding', -15); break;
        case 'bmate': add(st + C('follow', .75) + .1, 'pop', -14); break;
        case 'rhook': add(st + .28, 'thump', -13); add(st + .5, 'thump', -13); add(st + .72, 'thump', -13); break;
        case 'rparis': for (let k = 0; k < 4; k++) add(st + .6 + k * (d * .62 - .6) / 4 + .3, 'thump', -15); break;
        case 'rnobody': add(st + .35 * d, 'thump', -14); break;
        case 'rthree': add(st + C('s1', .12) + .3, 'thump', -12); add(st + C('og', .45) + .2, 'thump', -12); add(st + C('pen', .75) + .35, 'thump', -12); add(st + C('pen', .75) + .4, 'cheer', -18); break;
        case 'rcavani': add(st + C('goal', .15) + .35, 'thump', -13); add(st + C('need', .45), 'heartbeat', -14); add(st + C('need', .45) + .85, 'heartbeat', -14); break;
        case 'rleave': add(st + C('leave', .5), 'whoosh_soft', -18); break;
        case 'rfk': add(st + C('goal', .6), 'thump', -11); add(st + C('goal', .6) + .05, 'cheer', -16); break;
        case 'rpen': add(st + C('goal', .55) + .35, 'thump', -11); add(st + C('goal', .55) + .4, 'cheer', -15); break;
        case 'rchip': for (let x = .1; x < d - .1; x += .85) add(st + x, 'heartbeat', -12); break;
        case 'rgoal': add(st + .35, 'thump', -9); add(st + .38, 'cheer', -10); break;
        case 'rgreat': add(st + .2, 'sparkle', -15); break;
        case 'rmate': add(st + C('noise', .4), 'cheer', -20); add(st + C('follow', .75) + .1, 'pop', -14); break;
        case 'gotto': add(st + C('defend', .65), 'thump', -15); break;
        case 'gopener': add(st + C('win', .6), 'thump', -12); add(st + C('win', .6) + .1, 'whistle', -20); break;
        case 'gfrance': case 'ggoal': add(st + C('goal', .6), 'thump', -11); add(st + C('goal', .6) + .05, 'cheer', -17); break;
        case 'gczech': add(st + C('goal', .55), 'thump', -11); add(st + C('goal', .55) + .05, 'cheer', -17); break;
        case 'gfinal': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -14); break;
        case 'gfinal2': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -14); break;
        case 'ggoal2': add(st + C('goal', .62), 'thump', -10); add(st + C('goal', .62) + .05, 'cheer', -14); break;
        case 'gchamp': add(st, 'thump', -9); add(st + .02, 'cheer', -11); break;
        case 'tcold': add(st, 'thump', -9); break;
        case 'tnot': add(st + d * .5, 'pop', -15); break;
        case 'tcaptured': add(st + C('camp', .55), 'thump', -14); break;
        case 'tstay': add(st + d * .62, 'thump', -15); break;
        case 'tprotest': add(st + .3, 'thump', -14); break;
        case 'tsaves': [['s1', .3], ['s2', .55], ['s3', .8]].forEach(([n, f]) => add(st + C(n, f), 'thump', -13)); break;
        case 'tcheers': add(st + d * .3, 'cheer', -17); break;
        case 'tfinal': add(st + C('knee', .75), 'thump', -8); break;
        case 'tplayon': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -13); break;
        case 'twin': add(st + d * .22, 'thump', -12); add(st + d * .45, 'whistle', -17); add(st + d * .55, 'cheer', -12); break;
        case 'txray': add(st + .1, 'whoosh_soft', -18); add(st + C('truth', .5), 'thump', -10); break;
        case 'tlegend': add(st + .3, 'sparkle', -15); add(st + C('follow', .7) + .1, 'pop', -14); break;
        case 'pcold': add(st, 'thump', -9); add(st + .3, 'sparkle', -14); break;
        case 'pserious': add(st + d * .45, 'thump', -12); break;
        case 'pexhibit': add(st + .3, 'sparkle', -17); break;
        case 'pstolen': add(st + d * .3, 'whoosh_soft', -15); add(st + d * .5, 'thump', -10); break;
        case 'pnews': add(st + .1, 'whoosh', -15); add(st + .7, 'thump', -12); add(st + C('ransom', .5), 'thump', -12); break;
        case 'phandover': add(st + .2, 'whistle', -20); add(st + C('missing', .65), 'thump', -12); break;
        case 'pwalk': add(st + C('name', .75), 'pop', -13); break;
        case 'psniff': add(st + C('pkg', .55), 'pop', -12); for (let x = .3; x < d; x += .85) add(st + x, 'heartbeat', -16); break;
        case 'popen': add(st + C('find', .6), 'thump', -9); add(st + C('find', .6) + .05, 'sparkle', -12); break;
        case 'pwembley': add(st, 'thump', -10); add(st + .05, 'cheer', -11); break;
        case 'pparty': [['medal', .3], ['movie', .5], ['party', .75]].forEach(([n, f]) => add(st + C(n, f), 'pop', -13)); break;
        case 'pend': add(st + C('follow', .7) + .1, 'pop', -14); break;
        case 'whook': add(st, 'thump', -10); break;
        case 'wsix': add(st + C('coach', .62), 'whistle', -18); break;
        case 'wcar': add(st + .2 * d, 'pop', -15); add(st + C('twice', .7), 'pop', -14); break;
        case 'weleven': [.15, .3, .45].forEach(f => add(st + d * f, 'thump', -15)); add(st + d * .66, 'thump', -11); break;
        case 'weyes': add(st + .2, 'heartbeat', -14); add(st + 1.05, 'heartbeat', -14); break;
        case 'wface': add(st + C('face', .45), 'thump', -8); break;
        case 'wslip': add(st + C('slip', .65), 'thump', -10); add(st + C('slip', .65) + .55, 'cheer', -16); break;
        case 'wname': add(st + .5, 'pop', -16); add(st + 1.1, 'pop', -16); add(st + 1.7, 'pop', -16); add(st + 1.3, 'whoosh', -15); break;
        case 'whero': add(st + C('one', .55), 'cheer', -17); add(st + C('hero', .8), 'ding', -15); break;
        case 'wvillain': add(st + C('drop', .5), 'thump', -12); add(st + C('villain', .8), 'thump', -10); break;
        case 'wtag': add(st + .1, 'pop', -14); add(st + C('thanks', .6), 'sparkle', -16); break;
        case 'dhook': add(st, 'thump', -10); break;
        case 'dsix': add(st + C('coach', .6) + .2, 'pop', -15); break;
        case 'dcorner': add(st + C('never', .5) - 1.2, 'whistle', -22); add(st + C('never', .55), 'pop', -15); break;
        case 'dtackle': add(st + C('slide', .35), 'whoosh_soft', -14); add(st + C('slide', .35) + .1, 'thump', -12); add(st + C('claps', .75), 'tick', -16); break;
        case 'dshadow': add(st + C('fall', .25), 'thump', -14); add(st + C('pen', .45), 'whistle', -16); add(st + C('yellow', .7), 'pop', -13); break;
        case 'dclean': add(st + C('motm', .7), 'pop', -14); add(st + C('keeper', .88), 'ding', -15); break;
        case 'dwinger': add(st + .3, 'whoosh', -15); add(st + C('legs', .75), 'whoosh_soft', -12); break;
        case 'dviews': for (let k = 0; k < 12; k++) add(st + .5 + k * .12, 'tick', -20); add(st + C('views', 1.4) + .6, 'ding', -14); break;
        case 'dnothing': add(st + C('nothing', .7), 'pop', -15); break;
        case 'dclap': add(st + .3, 'tick', -16); break;
        case 'dtag': add(st + .1, 'pop', -14); add(st + C('see', .6), 'sparkle', -16); break;
        case 'mhook': add(st, 'thump', -10); break;
        case 'mseven': add(st + C('box', .2), 'whistle', -20); add(st + C('run', .7), 'whoosh_soft', -16); break;
        case 'mten': for (let k = 0; k < 10; k++) add(st + .3 + k * .12, 'tick', -20); add(st + C('drink', .65), 'pop', -15); break;
        case 'mtwelve': add(st + C('side', .6), 'thump', -16); add(st + C('coach', .82), 'pop', -14); break;
        case 'mkicked': [['k1', .25], ['k2', .4], ['k3', .52]].forEach(([n, f]) => add(st + C(n, f), 'thump', -11)); add(st + C('ref', .8), 'whistle', -18); break;
        case 'mgoal': add(st + C('shoot', .2), 'thump', -13); add(st + C('shoot', .2) + .7, 'cheer', -15); add(st + C('pass', .62) + .1, 'pop', -14); add(st + C('pass', .62) + .25, 'pop', -14); break;
        case 'massists': for (let k = 0; k < 15; k++) add(st + .2 + k * .1, 'tick', -20); add(st + C('hl', .45), 'whoosh_soft', -16); break;
        case 'mthing': add(st + C('ball', .7), 'pop', -15); break;
        case 'mjob': add(st + .3, 'heartbeat', -14); break;
        case 'mtag': add(st + .1, 'pop', -14); add(st + C('ran', .6), 'sparkle', -16); break;
        case 'shook': add(st, 'thump', -10); break;
        case 'ssix': for (let k = 0; k < 10; k++) add(st + .2 + k * .12, 'tick', -19); add(st + C('love', .7), 'cheer', -18); break;
        case 'snine': add(st + C('three', .4), 'whoosh_soft', -16); add(st + C('three', .4) + .3, 'pop', -14); break;
        case 'scar': add(st + C('miss', .3), 'pop', -15); add(st + C('dad', .6), 'pop', -14); break;
        case 'snopass': add(st + C('once', .45), 'pop', -15); add(st + C('coach', .75), 'pop', -14); break;
        case 'spen': add(st + .2, 'heartbeat', -14); add(st + 1.05, 'heartbeat', -14); add(st + C('bar', .7), 'thump', -8); add(st + C('bar', .7) + .02, 'ding', -12); break;
        case 'shat': add(st + .1, 'cheer', -17); add(st + C('next', .4), 'whoosh', -15); [0, .6, 1.2].forEach(o => add(st + C('flop', .6) + o, 'pop', -15)); break;
        case 'soffside': add(st + .1, 'cheer', -15); add(st + C('off', .8), 'whistle', -14); break;
        case 'sthing': add(st + C('ninety', .7), 'pop', -16); break;
        case 'ssecond': add(st + .3, 'heartbeat', -13); break;
        case 'stag': add(st + .1, 'pop', -14); add(st + C('next', .6), 'sparkle', -16); break;
        case 'chook': add(st, 'thump', -10); break;
        case 'ceight': add(st + C('honour', .3), 'sparkle', -16); add(st + C('toss', .6), 'whoosh_soft', -18); add(st + C('lose', .85), 'pop', -14); break;
        case 'celeven': add(st + C('say', .4), 'pop', -15); add(st + C('stare', .78), 'heartbeat', -14); break;
        case 'cthirteen': add(st + .2, 'pop', -16); add(st + C('come', .5), 'whistle', -16); add(st + C('card', .8), 'pop', -13); break;
        case 'cfifteen': add(st + .1, 'whistle', -20); [['bibs', .5], ['cones', .7], ['balls', .82]].forEach(([n, f]) => add(st + C(n, f), 'pop', -16)); break;
        case 'csixteen': for (let x = .2; x < d - .2; x += .85) add(st + x, 'heartbeat', -14); add(st + C('look', .65), 'thump', -13); break;
        case 'cseventeen': add(st, 'cheer', -14); add(st + C('take', .72), 'whoosh_soft', -14); add(st + C('take', .72) + .4, 'pop', -14); break;
        case 'cthing': add(st + C('team', .7), 'cheer', -18); break;
        case 'cyou': add(st + C('you', .55), 'thump', -12); break;
        case 'ctag': add(st + .1, 'pop', -14); add(st + C('got', .6), 'sparkle', -16); break;
        case 'kohook': case 'rfhook': add(st, 'thump', -10); break;
        case 'kovol': add(st + C('own', .4), 'pop', -15); add(st + C('chat', .72), 'ring', -18); break;
        case 'kosat': add(st + C('nets', .5), 'thump', -16); break;
        case 'koparents': [0, .2, .4].forEach(o => add(st + C('parents', .6) + o, 'pop', -15)); break;
        case 'koflip': add(st + C('bad', .3), 'thump', -14); add(st + C('win', .5), 'whoosh_soft', -16); add(st + C('great', .8), 'ding', -15); break;
        case 'kodad': add(st + C('dad', .35), 'pop', -14); add(st + C('louder', .7), 'thump', -13); break;
        case 'kospeech': add(st + C('orange', .7), 'pop', -14); break;
        case 'kophoto': add(st, 'cheer', -15); add(st + C('cam', .78) + .2, 'sparkle', -14); break;
        case 'kothing': add(st + C('money', .55), 'pop', -15); break;
        case 'koagain': add(st + .1, 'whistle', -22); break;
        case 'kotag': case 'rftag': add(st + .1, 'pop', -14); add(st + C('thanks', .6), 'sparkle', -16); break;
        case 'rffirst': add(st + .2, 'whistle', -18); add(st + C('blind', .6), 'pop', -14); break;
        case 'rffree': add(st + .1, 'whistle', -18); add(st + C('hate1', .3), 'pop', -15); add(st + C('hate2', .85), 'pop', -15); break;
        case 'rfrun': for (let k = 0; k < 10; k++) add(st + .2 + k * .14, 'tick', -20); break;
        case 'rfdecisions': for (let k = 0; k < 12; k++) add(st + .2 + k * .12, 'tick', -20); add(st + C('one', .8), 'thump', -13); break;
        case 'rfpen': add(st + C('pen', .2), 'whistle', -14); add(st + C('mob', .55), 'whoosh', -14); break;
        case 'rfvar': add(st + C('phones', .6), 'sparkle', -17); break;
        case 'rfcar': add(st + C('shout', .55), 'pop', -15); break;
        case 'rfthing': add(st + C('nogame', .65), 'ding', -15); break;
        case 'rfforget': add(st + .3, 'heartbeat', -14); break;
        case 'ahook': add(st, 'thump', -10); break;
        case 'aday': add(st + C('bottles', .65), 'pop', -15); break;
        case 'acones': for (let k = 0; k < 10; k++) add(st + .2 + k * .1, 'tick', -20); add(st + C('match', .75), 'whistle', -18); break;
        case 'aidea': add(st + C('no', .3), 'pop', -15); add(st + C('same', .6), 'pop', -13); add(st + C('clap', .82), 'cheer', -17); break;
        case 'aboard': add(st + C('board', .55), 'pop', -15); break;
        case 'asick': add(st + .3, 'sparkle', -16); add(st + C('lose', .45), 'whistle', -17); add(st + C('chat', .7), 'ring', -18); break;
        case 'acup': add(st, 'cheer', -14); add(st + C('interview', .45), 'pop', -15); add(st + C('bibs', .7), 'pop', -15); break;
        case 'athing': add(st + C('his', .4), 'ding', -15); add(st + C('yours', .85), 'thump', -13); break;
        case 'atag': add(st + .1, 'sparkle', -14); add(st + C('tag', .7), 'pop', -14); break;
        case 'subhook': add(st, 'thump', -10); break;
        case 'subseven': add(st + C('yours', .7), 'pop', -14); break;
        case 'subnine': add(st + C('second', .65), 'whistle', -20); break;
        case 'subcar': add(st + C('play', .55), 'pop', -14); add(st + C('incl', .8), 'pop', -15); break;
        case 'subcold': add(st + C('sweat', .75), 'pop', -15); break;
        case 'subbottle': add(st + C('jump', .5), 'whoosh_soft', -16); add(st + C('bottle', .8), 'pop', -13); break;
        case 'sublate': add(st + C('on', .4), 'whistle', -20); add(st + C('touch', .65), 'thump', -15); add(st + C('whistle', .9), 'whistle', -13); break;
        case 'subwinner': add(st + .3, 'cheer', -14); add(st + C('next', .55), 'whoosh_soft', -15); add(st + C('team', .8), 'pop', -14); break;
        case 'subready': add(st + C('ready', .65), 'ding', -15); break;
        case 'subnobody': add(st + .1, 'heartbeat', -14); break;
        case 'subtag': add(st + .1, 'pop', -14); add(st + C('never', .6), 'sparkle', -16); break;
        case 'fanhook': { const cfg = ROUL(s); let last = Math.floor(rpos(0, cfg)); for (let x = 0; x <= cfg.spin; x += .01) { const q = Math.floor(rpos(x, cfg)); if (q !== last) { add(st + x, 'tick', -16); last = q; } } add(st + cfg.spin, 'thump', -9); add(st + cfg.spin + .05, 'cheer', -14); break; }
        case 'fan7': add(st + C('sold', .65), 'pop', -14); break;
        case 'fan9': add(st + C('new', .6), 'whoosh_soft', -15); break;
        case 'fan12': add(st + C('wide', .5), 'sparkle', -16); break;
        case 'fan14': for (let k = 0; k < 10; k++) add(st + .2 + k * .12, 'tick', -20); add(st + C('dad', .45), 'pop', -15); add(st + C('twelfth', .85), 'thump', -13); break;
        case 'fan16': for (let x = .2; x < C('win', .7); x += .85) add(st + x, 'heartbeat', -14); add(st + C('win', .7), 'cheer', -12); add(st + C('expect', .85), 'pop', -14); break;
        case 'fan17': add(st + C('eight', .5), 'pop', -15); add(st + C('loan', .72), 'whoosh_soft', -14); add(st + C('item', .88), 'sparkle', -15); break;
        case 'fanthing': [['mgr', .4], ['pl', .6], ['own', .8]].forEach(([n, f]) => add(st + C(n, f), 'pop', -15)); break;
        case 'fancolour': add(st + C('boring', .5), 'sparkle', -14); break;
        case 'fanout': add(st + .1, 'pop', -14); for (let x = C('next', .45); x < d; x += .14) add(st + x, 'tick', -20); break;
        case 'sp7': add(st + C('lasagne', .5), 'pop', -15); add(st + C('food', .7), 'thump', -13); add(st + C('lose', .9), 'whistle', -17); break;
        case 'sp10': add(st + .2, 'cheer', -18); add(st + C('every', .8), 'pop', -14); break;
        case 'sp13': add(st + C('lose', .6), 'thump', -13); add(st + C('hey', .85), 'pop', -15); break;
        case 'sp15': add(st + C('cheese', .45), 'sparkle', -16); add(st + C('ahead', .85), 'pop', -14); break;
        case 'sp16': add(st + C('bayern', .45), 'whoosh_long', -15); add(st + C('nothing', .82), 'thump', -12); break;
        case 'sp17': add(st + C('win', .4), 'cheer', -12); add(st + C('how', .75), 'pop', -14); break;
        case 'spthing': add(st + C('easy', .6), 'pop', -15); break;
        case 'spworth': add(st + .3, 'sparkle', -15); add(st + C('prob', .75), 'pop', -14); break;
        case 'ar6': add(st + .2, 'pop', -16); add(st + C('again', .6), 'pop', -15); break;
        case 'ar9': add(st + C('red', .4), 'whistle', -14); add(st + C('lose', .65), 'thump', -13); add(st + C('hey', .85), 'pop', -15); break;
        case 'ar12': add(st + C('behind', .35), 'thump', -13); add(st + C('that', .7), 'pop', -14); break;
        case 'ar14': for (let k = 0; k < 12; k++) add(st + .3 + k * .12, 'tick', -20); add(st + C('parade', .55), 'cheer', -15); add(st + C('second', .85), 'thump', -11); break;
        case 'ar1516': [['m1', .1], ['m2', .4]].forEach(([n, f]) => add(st + C(n, f), 'pop', -15)); add(st + C('silver', .7), 'ding', -15); break;
        case 'ar17': [['f', .4], ['d', .6], ['g', .8]].forEach(([n, f]) => add(st + C(n, f), 'pop', -15)); break;
        case 'arthing': add(st + C('close', .6), 'pop', -15); break;
        case 'arnext': add(st + C('next', .6), 'sparkle', -14); break;
        case 'mu6': for (let k = 0; k < 13; k++) add(st + (k < 7 ? .3 + k * .12 : 1.2 + (k - 7) * .12), 'tick', -19); add(st + C('normal', .75), 'pop', -15); break;
        case 'mu9': add(st + C('banner', .3), 'cheer', -17); add(st + C('plane', .65), 'whoosh_long', -14); break;
        case 'mu12': add(st + C('gaffer', .8), 'pop', -14); break;
        case 'mu14': add(st + C('king', .4), 'cheer', -15); add(st + C('leave', .65), 'whoosh_soft', -14); add(st + C('tv', .85), 'thump', -13); break;
        case 'mu16': add(st + C('dad', .4), 'pop', -15); add(st + C('you', .7), 'pop', -14); break;
        case 'mu17': add(st + C('lose', .55), 'thump', -12); add(st + C('mate', .75), 'pop', -14); break;
        case 'muthing': add(st + C('glory', .6), 'ding', -15); break;
        case 'mubucket': add(st + C('bucket', .6), 'pop', -14); break;
        case 'ge6': add(st + .2, 'pop', -16); add(st + C('buff', .4), 'pop', -14); add(st + C('circus', .8), 'sparkle', -15); break;
        case 'ge8': add(st + C('kevin', .3), 'sparkle', -16); add(st + C('leave', .5), 'whoosh_soft', -15); add(st + C('world', .78), 'ding', -14); break;
        case 'ge12': add(st, 'cheer', -14); add(st + C('first', .45), 'pop', -14); break;
        case 'ge13': add(st + C('genk', .55), 'pop', -14); add(st + C('its', .85), 'thump', -12); break;
        case 'ge15': add(st + C('half', .55), 'whoosh_soft', -13); add(st + C('play', .85), 'pop', -15); break;
        case 'ge17': for (let x = .2; x < C('win', .6); x += .85) add(st + x, 'heartbeat', -15); add(st + C('win', .6), 'cheer', -13); add(st + C('text', .8), 'ring', -17); break;
        case 'gething': [0, .2, .4].forEach(o => add(st + C('spell', .7) + o, 'pop', -15)); break;
        case 'me6': add(st + .2, 'pop', -16); add(st + C('mal', .45), 'pop', -14); add(st + C('nobody', .75), 'pop', -15); break;
        case 'me8': add(st + .2, 'pop', -15); add(st + C('every', .6), 'whoosh_soft', -15); break;
        case 'me11': add(st, 'thump', -12); add(st + C('dad', .45), 'pop', -15); break;
        case 'me12': add(st + C('cup', .3), 'cheer', -14); add(st + C('sorry', .65), 'pop', -15); add(st + C('ban', .8), 'thump', -12); break;
        case 'me14': add(st + C('where', .2), 'pop', -15); add(st + C('between', .55), 'ding', -15); add(st + C('still', .8), 'pop', -15); break;
        case 'me17': add(st + .2, 'pop', -15); add(st + C('five', .65), 'sparkle', -14); break;
        case 'mething': add(st + C('best', .6), 'pop', -14); break;
        case 'mekids': add(st + C('kids', .45), 'pop', -15); add(st + C('every', .75), 'sparkle', -14); break;
        case 'lp7': add(st, 'cheer', -16); add(st + C('slip', .55), 'thump', -11); add(st + C('dad', .8), 'pop', -15); break;
        case 'lp11': for (let x = .2; x < C('throw', .55); x += .85) add(st + x, 'heartbeat', -15); add(st + C('throw', .55), 'thump', -11); add(st + C('either', .8), 'pop', -15); break;
        case 'lp12': for (let x = .1; x < C('amazing', .45); x += .12) add(st + x, 'tick', -20); add(st + C('amazing', .45), 'cheer', -14); add(st + C('second', .75), 'thump', -12); break;
        case 'lp13': add(st, 'cheer', -14); add(st + C('fans', .45), 'thump', -12); add(st + C('sofa', .75), 'pop', -14); break;
        case 'lp15': add(st + C('two', .45), 'whoosh_soft', -14); add(st + C('dad', .75), 'pop', -14); break;
        case 'lp17': add(st + .1, 'whoosh_soft', -15); add(st + C('next', .5), 'cheer', -13); add(st + C('guilty', .8), 'pop', -15); break;
        case 'lpthing': add(st + C('hurt', .6), 'pop', -14); break;
        case 'lpwalk': add(st + .1, 'sparkle', -15); add(st + C('want', .5), 'whoosh_soft', -15); break;
        case 'cb6': add(st + C('what', .5), 'pop', -15); add(st + C('just', .8), 'pop', -14); break;
        case 'cb8': add(st + .1, 'pop', -15); add(st + C('moods', .75), 'cheer', -15); break;
        case 'cb9': add(st + C('next', .45), 'ding', -15); for (let x = C('still', .75); x < C('still', .75) + 1.1; x += .11) add(st + x, 'tick', -20); break;
        case 'cb12': add(st, 'cheer', -14); add(st + C('again', .45), 'pop', -14); [0, .15, .3, .45].forEach(o => add(st + C('hate', .75) + o, 'pop', -16)); break;
        case 'cb14': add(st + C('both', .4), 'thump', -14); add(st + C('both', .4) + .3, 'thump', -14); add(st + C('pl', .8), 'pop', -15); break;
        case 'cb17': add(st, 'cheer', -15); add(st + C('villa', .6), 'thump', -12); add(st + C('back', .85), 'whoosh_soft', -14); break;
        case 'cbthing': add(st + C('sorry', .65), 'pop', -14); break;
        case 'cbstad': add(st + C('troph', .5), 'sparkle', -14); add(st + C('stad', .8), 'pop', -15); break;
        case 'mc5': for (let x = .1; x < C('goal', .3); x += .85) add(st + x, 'heartbeat', -15); add(st + C('goal', .3), 'cheer', -13); add(st + C('think', .6), 'pop', -15); add(st + C('dad', .85), 'pop', -15); break;
        case 'mc8': add(st + .2, 'pop', -15); add(st + C('you', .75), 'pop', -15); break;
        case 'mc12': add(st + C('glory', .45), 'pop', -14); add(st + C('live', .75), 'thump', -13); break;
        case 'mc14': add(st, 'cheer', -16); add(st + C('lose', .5), 'thump', -12); add(st + C('laugh', .75), 'pop', -15); break;
        case 'mc16': add(st, 'cheer', -14); add(st + C('bought', .55), 'kaching', -15); add(st + C('counts', .8), 'pop', -14); break;
        case 'mc17': for (let x = .2; x < C('hist', .45); x += .3) add(st + x, 'pop', -17); add(st + C('hist', .45), 'cheer', -14); add(st + C('boring', .75), 'pop', -15); break;
        case 'mcthing': add(st + C('win', .45), 'pop', -15); add(st + C('lose', .65), 'cheer', -16); break;
        case 'mcgill': add(st + .1, 'pop', -15); add(st + C('never', .6), 'sparkle', -14); break;
        case 'nc6': add(st + .2, 'pop', -15); add(st + C('lose', .5), 'thump', -12); add(st + C('love', .8), 'pop', -15); break;
        case 'nc7': add(st + .1, 'pop', -15); add(st + C('shop', .45), 'kaching', -15); add(st + C('owner', .75), 'pop', -15); break;
        case 'nc8': add(st, 'thump', -12); add(st + C('dad', .5), 'pop', -15); break;
        case 'nc13': add(st + .1, 'coins', -15); add(st + C('fin', .35), 'cheer', -14); add(st + C('sign', .55), 'whoosh_soft', -15); break;
        case 'nc16': add(st, 'cheer', -13); add(st + C('first', .3), 'sparkle', -15); add(st + C('gran', .8), 'pop', -15); break;
        case 'nc17': add(st + C('strike', .3), 'thump', -13); add(st + C('signs', .6), 'whoosh_soft', -14); add(st + C('final', .8), 'pop', -15); break;
        case 'ncthing': add(st + C('wait', .55), 'pop', -14); break;
        case 'ncparty': add(st, 'cheer', -14); add(st + C('shirt', .55), 'whoosh_soft', -15); add(st + C('march', .8), 'pop', -14); break;
        case 'an6': add(st, 'cheer', -16); add(st + .2, 'pop', -15); add(st + C('believe', .8), 'pop', -15); break;
        case 'an8': add(st + C('emerg', .55), 'ring', -15); break;
        case 'an10': add(st, 'thump', -13); add(st + C('house', .6), 'whoosh_soft', -15); break;
        case 'an11': add(st + C('cap', .3), 'pop', -15); add(st + C('man', .45), 'pop', -15); add(st + C('pick', .6), 'ding', -15); break;
        case 'an14': for (let x = .2; x < C('lose', .45); x += .85) add(st + x, 'heartbeat', -15); add(st + C('lose', .45), 'thump', -12); add(st + C('some', .7), 'pop', -15); break;
        case 'an17': add(st + C('win', .5), 'cheer', -15); add(st + C('who', .8), 'pop', -14); break;
        case 'anthing': add(st + C('hist', .4), 'pop', -15); add(st + C('dusty', .7), 'whoosh_soft', -15); break;
        case 'anbig': add(st + .1, 'sparkle', -15); add(st + C('check', .6), 'pop', -15); break;
        case 'gk6': add(st + .2, 'pop', -15); add(st + C('k', .4), 'thump', -13); add(st + C('now', .8), 'pop', -15); break;
        case 'gk8': add(st + .2, 'pop', -15); add(st + C('try', .6), 'pop', -14); break;
        case 'gk11': add(st, 'cheer', -15); add(st + C('first', .3), 'whistle', -16); [0, .5, 1].forEach(o => add(st + C('young', .5) + .3 + o * .3, 'thump', -14)); add(st + C('before', .85), 'pop', -15); break;
        case 'gk12': add(st + .2, 'sparkle', -15); add(st + C('leave', .6), 'whoosh_long', -14); break;
        case 'gk14': add(st + C('keep', .3), 'pop', -15); add(st + C('mid', .45), 'pop', -15); add(st + C('leave', .6), 'whoosh_soft', -15); add(st + C('biz', .8), 'kaching', -14); break;
        case 'gk15': for (let x = C('min', .5); x < C('volley', .65); x += .7) add(st + x, 'heartbeat', -15); add(st + C('volley', .65), 'thump', -11); add(st + C('anw', .85), 'pop', -15); break;
        case 'gkthing': add(st + C('raise', .6), 'pop', -14); break;
        case 'gkplayed': add(st + C('he', .45), 'cheer', -16); add(st + C('six', .8), 'pop', -15); break;
        case 'hu5': add(st + C('fans', .4), 'pop', -14); add(st + C('fa', .6), 'thump', -14); add(st + C('again', .8), 'pop', -15); break;
        case 'hu6': add(st, 'cheer', -14); add(st + C('lose', .75), 'thump', -11); break;
        case 'hu7': add(st + C('r1', .2), 'whoosh_soft', -15); add(st + C('prom', .45), 'ding', -15); add(st + C('r2', .65), 'whoosh_soft', -15); add(st + C('unpack', .85), 'pop', -15); break;
        case 'hu12': add(st + C('acc', .5), 'pop', -15); add(st + C('bur', .65), 'pop', -15); add(st + C('rain', .85), 'whoosh_soft', -16); break;
        case 'hu14': add(st + .2, 'sparkle', -15); add(st + C('nan', .75), 'pop', -15); break;
        case 'huthing': add(st + C('up', .3), 'pop', -15); add(st + C('lift', .7), 'ding', -14); break;
        case 'hucity': add(st + C('no', .45), 'thump', -13); add(st + C('city', .75), 'cheer', -15); break;
        case 'aw6': add(st + .2, 'pop', -15); [0, .2, .4].forEach(o => add(st + C('men', .5) + o, 'pop', -16)); add(st + C('const', .8), 'pop', -15); break;
        case 'aw8': add(st + C('div', .45), 'thump', -12); add(st + C('dad', .75), 'pop', -15); break;
        case 'aw9': add(st, 'cheer', -14); add(st + C('dad', .6), 'pop', -15); break;
        case 'aw12': add(st, 'cheer', -15); add(st + C('dad', .45) + .5, 'pop', -15); break;
        case 'aw15': for (let x = .2; x < C('volley', .4); x += .7) add(st + x, 'heartbeat', -15); add(st + C('volley', .4), 'thump', -11); add(st + C('champ', .6), 'cheer', -12); add(st + C('sorry', .85), 'pop', -15); break;
        case 'aw16': add(st + C('beat', .3), 'cheer', -13); add(st + C('last', .75), 'thump', -13); break;
        case 'awthing': add(st + C('old', .4), 'pop', -15); add(st + C('wait', .65), 'pop', -15); break;
        case 'aw94': add(st + C('min', .45), 'cheer', -14); add(st + C('dad', .75), 'pop', -15); break;
        case 'bc7': add(st, 'cheer', -15); ['m', 'n', 's'].forEach((c, i) => add(st + C(c, .3 + i * .1), 'sparkle', -16)); add(st + C('normal', .8), 'pop', -15); break;
        case 'bc10': add(st, 'thump', -13); add(st + C('anf', .35), 'thump', -13); add(st + C('bay', .65), 'thump', -12); add(st + C('stop', .85), 'click', -14); break;
        case 'bc13': add(st + .1, 'whoosh_long', -16); add(st + C('because', .7), 'kaching', -16); break;
        case 'bc14': add(st + C('dad', .5), 'ding', -15); add(st + C('card', .8), 'kaching', -15); break;
        case 'bc15': add(st + .1, 'pop', -15); add(st + C('lose', .55), 'thump', -12); add(st + C('yes', .8), 'pop', -15); break;
        case 'bc17': add(st + C('same', .45), 'pop', -15); add(st + C('mum', .7), 'thump', -14); break;
        case 'bcthing': add(st + C('pay', .35), 'pop', -15); add(st + C('drama', .65), 'sparkle', -14); break;
        case 'bcacad': add(st + C('kid', .3), 'whoosh_soft', -15); add(st + C('more', .75), 'cheer', -15); break;
        case 'bs5': add(st + C('gone', .35), 'thump', -12); add(st + C('start', .65), 'ding', -15); break;
        case 'bs8': add(st + .1, 'pop', -15); add(st + C('one', .45), 'pop', -14); add(st + C('cow', .75), 'pop', -15); break;
        case 'bs11': add(st, 'cheer', -14); add(st + C('two', .7), 'thump', -12); break;
        case 'bs13': add(st + C('and', .4), 'pop', -15); add(st + C('worse', .75), 'thump', -14); break;
        case 'bs15': add(st, 'cheer', -16); add(st + C('win', .4), 'ding', -16); add(st + C('cute', .85), 'pop', -14); break;
        case 'bs17': add(st, 'thump', -12); add(st + C('home', .6), 'pop', -15); break;
        case 'bsthing': add(st + C('died', .4), 'thump', -15); add(st + C('showed', .6), 'cheer', -16); break;
        case 'bsstill': ['bank', 'fourth', 'rel'].forEach((c, i) => add(st + C(c, .1 + i * .12), 'pop', -16)); ['s1', 's2', 's3'].forEach((c, i) => add(st + C(c, .55 + i * .15), 'pop', -14)); break;
        case 'ld5': add(st + C('dad', .35), 'sparkle', -15); add(st + C('game', .75), 'pop', -15); break;
        case 'ld9': for (let i = 0; i < 6; i++) add(st + .3 + i * Math.max(.15, (C('stop', .55) - .3) / 6), 'pop', -17); add(st + C('owner', .85), 'pop', -15); break;
        case 'ld13': add(st + C('spy', .2), 'whoosh_soft', -16); add(st + C('caught', .45), 'ring', -15); add(st + C('press', .65), 'ding', -15); add(st + C('hour', .85), 'tick', -16); break;
        case 'ld15': add(st, 'cheer', -14); add(st + C('fans', .45), 'thump', -13); add(st + C('party', .75), 'cheer', -13); break;
        case 'ld17': for (let x = .2; x < C('safe', .45); x += .8) add(st + x, 'heartbeat', -15); add(st + C('safe', .45), 'cheer', -13); add(st + C('next', .75), 'thump', -12); break;
        case 'ldthing': add(st + C('dirty', .4), 'pop', -15); add(st + C('comp', .7), 'ding', -15); break;
        case 'ldmot': ['up', 'down', 'spied', 'sold'].forEach((c, i) => add(st + C(c, .1 + i * .13), 'pop', -16)); add(st + C('mot', .7), 'cheer', -15); break;
        case 'bv6': add(st + C('nobody', .4), 'pop', -15); add(st + C('not', .75), 'pop', -15); break;
        case 'bv8': add(st + C('keeper', .4), 'sparkle', -15); add(st + C('check', .65), 'click', -15); add(st + C('born', .85), 'pop', -15); break;
        case 'bv10': add(st + .2, 'pop', -16); add(st + C('one', .4), 'sparkle', -14); add(st + C('not', .85), 'thump', -14); break;
        case 'bv13': add(st, 'thump', -12); add(st + C('dad', .45), 'pop', -15); break;
        case 'bv14': add(st + .1, 'ding', -15); add(st + C('actual', .7), 'pop', -14); break;
        case 'bv17': add(st + C('our', .3), 'pop', -15); add(st + C('isnt', .55), 'thump', -14); add(st + C('again', .8), 'pop', -15); break;
        case 'bvthing': add(st + C('hist', .4), 'sparkle', -15); add(st + C('now', .7), 'pop', -15); break;
        case 'bvscarf': add(st + .1, 'pop', -15); add(st + C('forever', .8), 'cheer', -15); break;
        case 'by4': for (let x = .2; x < C('lose', .55); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .55), 'thump', -11); add(st + C('inc', .8), 'pop', -15); break;
        case 'by5': add(st, 'cheer', -13); add(st + C('dad', .45), 'ding', -15); add(st + C('week', .8), 'pop', -15); break;
        case 'by10': add(st + C('ask', .2), 'pop', -15); add(st + C('yes', .6), 'pop', -15); add(st + C('right', .85), 'ding', -14); break;
        case 'by12': add(st, 'cheer', -14); add(st + C('friend', .45), 'pop', -15); add(st + C('worth', .8), 'sparkle', -15); break;
        case 'by15': add(st + .1, 'whoosh_soft', -15); add(st + C('zero', .45), 'thump', -12); add(st + C('lev', .65), 'cheer', -16); add(st + C('spurs', .85), 'pop', -15); break;
        case 'by16': [.4, 1.4, 2.4].forEach(x => add(st + x, 'click', -14)); add(st + C('every', .45), 'pop', -15); add(st + C('save', .75), 'pop', -15); break;
        case 'bything': add(st + C('second', .45), 'ring', -15); add(st + C('first', .75), 'pop', -15); break;
        case 'byboring': add(st + C('one', .45), 'thump', -14); add(st + C('missed', .75), 'pop', -14); break;
        case 'un6': add(st + .1, 'pop', -15); add(st + C('gran', .4), 'pop', -15); add(st + C('year', .8), 'thump', -14); break;
        case 'un10': add(st + C('brighton', .4), 'ding', -15); add(st + C('now', .65), 'whoosh_soft', -14); break;
        case 'un13': add(st, 'cheer', -14); add(st + C('wash', .85), 'pop', -15); break;
        case 'un14': add(st + C('champ', .3), 'cheer', -14); add(st + C('po', .55), 'whoosh_soft', -14); add(st + C('second', .8), 'thump', -12); break;
        case 'un16': add(st, 'cheer', -15); add(st + C('first', .45), 'sparkle', -15); add(st + C('gran', .75), 'pop', -15); break;
        case 'un17': add(st, 'cheer', -13); add(st + C('who', .6), 'pop', -15); add(st + C('say', .85), 'pop', -14); break;
        case 'unthing': add(st + C('wait', .4), 'tick', -16); add(st + C('new', .7), 'pop', -15); break;
        case 'ungran': add(st + C('knew', .4), 'sparkle', -15); add(st + C('long', .75), 'pop', -15); break;
        case 'bf4': add(st + .2, 'whoosh_long', -17); add(st + C('laugh', .65), 'pop', -15); add(st + C('check', .8), 'thump', -12); break;
        case 'bf5': for (let x = C('min', .4); x < C('lose', .75); x += .7) add(st + x, 'heartbeat', -15); add(st + C('lose', .75), 'thump', -11); break;
        case 'bf6': for (let x = C('pens', .35); x < C('lose', .6); x += .7) add(st + x, 'heartbeat', -15); add(st + C('lose', .6), 'thump', -11); add(st + C('curse', .8), 'whoosh_soft', -16); break;
        case 'bf11': add(st + .1, 'kaching', -14); add(st + C('party', .6), 'cheer', -14); break;
        case 'bf15': add(st + C('sold', .4), 'kaching', -15); add(st + C('acad', .75), 'pop', -15); break;
        case 'bf17': add(st + C('twice', .4), 'thump', -14); add(st + C('stop', .75), 'whoosh_soft', -15); break;
        case 'bfeagle': add(st + C('eagle', .2), 'whoosh_long', -15); add(st + C('nervous', .7), 'pop', -15); break;
        case 'bfcurse': add(st + C('every', .45), 'sparkle', -15); add(st + C('only', .75), 'tick', -15); break;
        case 'su6': add(st + .1, 'pop', -15); add(st + C('can', .55), 'pop', -15); add(st + C('least', .85), 'pop', -15); break;
        case 'su7': add(st, 'cheer', -14); add(st + C('dad', .7), 'pop', -15); break;
        case 'su9': add(st + C('japan', .3), 'whoosh_soft', -15); add(st + C('dad', .6), 'pop', -14); [0, .3].forEach(o => add(st + C('every', .85) + o, 'pop', -16)); break;
        case 'su11': add(st, 'cheer', -16); add(st + C('leave', .4), 'whoosh_soft', -14); add(st + C('win', .65), 'sparkle', -15); add(st + C('not', .85), 'pop', -15); break;
        case 'su15': add(st + C('dad', .4), 'pop', -15); add(st + C('twice', .8), 'pop', -15); break;
        case 'su17': add(st + .1, 'click', -15); add(st + C('none', .45), 'thump', -15); add(st + C('likes', .75), 'ding', -15); break;
        case 'suthing': add(st + C('small', .4), 'pop', -15); add(st + C('tokyo', .7), 'sparkle', -14); break;
        case 'suyellow': add(st, 'cheer', -15); add(st + C('canary', .55), 'pop', -15); add(st + C('pear', .8), 'pop', -15); break;
        case 'sg5': add(st + .2, 'pop', -15); add(st + C('check', .5), 'click', -15); add(st + C('one', .7), 'whoosh_soft', -15); break;
        case 'sg8': add(st + .2, 'sparkle', -15); add(st + C('both', .6), 'thump', -14); break;
        case 'sg12': add(st + C('dad', .5), 'pop', -15); add(st + C('years', .8), 'tick', -15); break;
        case 'sg13': add(st, 'cheer', -13); add(st + C('dad', .5), 'pop', -16); break;
        case 'sg16': add(st + .1, 'whoosh_long', -15); add(st + C('still', .6), 'cheer', -13); add(st + C('utd', .85), 'pop', -15); break;
        case 'sg17': for (let x = .2; x < C('leave', .6) - .3; x += .12) add(st + x, 'tick', -21); add(st + C('leave', .6), 'whoosh_soft', -14); add(st + C('ars', .8), 'pop', -15); break;
        case 'sgthing': add(st + C('acad', .4), 'sparkle', -15); add(st + C('pat', .7), 'pop', -15); break;
        case 'sglion': add(st + C('roar', .3), 'cheer', -13); add(st + C('esp', .75), 'pop', -15); break;
        case 'we6': add(st + .1, 'pop', -15); add(st + C('tub', .5), 'pop', -15); add(st + C('beer', .8), 'pop', -14); break;
        case 'we8': ['xmas', 'bday', 'fun'].forEach((c, i) => add(st + C(c, .45 + i * .2), 'pop', -15)); break;
        case 'we9': add(st, 'thump', -12); add(st + C('dad', .45), 'pop', -15); break;
        case 'we12': add(st + C('promise', .4), 'sparkle', -15); add(st + C('dad', .7), 'pop', -15); break;
        case 'we14': add(st, 'cheer', -13); add(st + C('party', .6), 'pop', -15); add(st + C('both', .85), 'pop', -15); break;
        case 'we15': add(st + .1, 'pop', -15); add(st + C('bus', .4), 'pop', -15); add(st + C('cows', .7), 'pop', -14); break;
        case 'wething': add(st + C('real', .4), 'pop', -15); add(st + C('beer', .7), 'pop', -15); break;
        case 'wetub': add(st + .1, 'pop', -15); add(st + C('every', .5), 'sparkle', -15); add(st + C('mostly', .8), 'pop', -15); break;
        case 'po6': add(st, 'cheer', -15); add(st + C('left', .65), 'whoosh_long', -14); break;
        case 'po7': add(st, 'cheer', -15); add(st + C('left', .55), 'whoosh_long', -14); add(st + C('pattern', .85), 'ding', -15); break;
        case 'po13': add(st, 'thump', -13); add(st + C('jan', .45), 'pop', -15); add(st + C('meme', .75), 'pop', -15); break;
        case 'po15': add(st + .1, 'pop', -15); add(st + C('car', .45), 'pop', -15); add(st + C('fast', .7), 'whoosh', -14); break;
        case 'po16': add(st + C('lost', .5), 'thump', -12); add(st + C('to', .8), 'pop', -15); break;
        case 'pothing': add(st + C('build', .4), 'pop', -15); add(st + C('take', .7), 'whoosh_soft', -14); break;
        case 'polondon': add(st + .3, 'pop', -15); add(st + C('london', .8), 'ding', -15); break;
        case 'sk1': add(st, 'cheer', -15); add(st + C('walk', .55), 'pop', -15); break;
        case 'sk6': add(st + .1, 'whoosh_soft', -16); add(st + C('stand', .5), 'pop', -16); break;
        case 'sk10': add(st + .1, 'pop', -15); add(st + C('snow', .45), 'whoosh_soft', -14); add(st + C('dont', .8), 'pop', -15); break;
        case 'sk14': add(st + C('sold', .35), 'kaching', -14); add(st + C('slow', .7), 'pop', -15); break;
        case 'sk15': add(st, 'cheer', -15); add(st + C('ham', .4), 'pop', -15); add(st + C('crowd', .75), 'cheer', -14); break;
        case 'sk16': add(st, 'cheer', -13); add(st + C('without', .5), 'pop', -15); add(st + C('ten', .8), 'pop', -15); break;
        case 'skthing': add(st + C('every', .4), 'pop', -15); add(st + C('home', .7), 'pop', -15); break;
        case 'skhome': add(st + C('home', .5), 'sparkle', -14); break;
        case 'mi6': add(st + .2, 'pop', -15); add(st + C('tenth', .7), 'thump', -13); break;
        case 'mi9': add(st + .1, 'kaching', -15); add(st + C('gone', .55), 'thump', -13); add(st + C('he', .8), 'whoosh', -14); break;
        case 'mi11': add(st + .1, 'pop', -15); add(st + C('lion', .5), 'thump', -13); add(st + C('nobody', .8), 'pop', -15); break;
        case 'mi14': add(st, 'cheer', -13); add(st + C('inter', .55), 'pop', -15); add(st + C('summer', .8), 'pop', -15); break;
        case 'mi15': for (let x = .2; x < C('lose', .5); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .5), 'thump', -12); add(st + C('text', .75), 'ring', -16); break;
        case 'mi16': add(st, 'cheer', -16); add(st + C('by', .45), 'pop', -15); add(st + C('derby', .75), 'thump', -13); break;
        case 'mithing': add(st + C('seven', .4), 'sparkle', -15); add(st + C('inter', .7), 'pop', -15); break;
        case 'miderby': add(st, 'cheer', -14); add(st + C('nothing', .45), 'pop', -15); add(st + C('unless', .8), 'thump', -14); break;
        case 'lg1': add(st, 'cheer', -14); add(st + C('dad', .5), 'pop', -15); add(st + C('teeth', .8), 'pop', -15); break;
        case 'lg6': add(st, 'thump', -13); add(st + C('pw', .45), 'click', -14); add(st + C('say', .8), 'pop', -14); break;
        case 'lg8': add(st, 'cheer', -14); add(st + C('dad', .45), 'pop', -15); add(st + C('still', .8), 'tick', -15); break;
        case 'lg12': add(st, 'cheer', -13); add(st + C('sat', .7), 'pop', -15); break;
        case 'lg15': add(st + .1, 'kaching', -15); add(st + C('money', .5), 'thump', -13); add(st + C('dad', .75), 'pop', -15); break;
        case 'lg17': add(st + .1, 'whoosh_soft', -15); add(st + C('buy', .45), 'kaching', -16); add(st + C('burn', .8), 'whoosh', -14); break;
        case 'lgthing': add(st, 'cheer', -15); add(st + C('loud', .4), 'pop', -15); add(st + C('none', .7), 'thump', -14); break;
        case 'lgsat': add(st, 'cheer', -13); add(st + C('nowhere', .45), 'pop', -15); add(st + C('except', .8), 'pop', -15); break;
        case 'bl5': add(st + .2, 'pop', -15); add(st + C('which', .4), 'thump', -14); add(st + C('nobody', .75), 'pop', -15); break;
        case 'bl6': add(st, 'thump', -12); add(st + C('dad', .4), 'pop', -15); add(st + C('last', .75), 'pop', -15); break;
        case 'bl7': add(st, 'cheer', -14); add(st + C('dad', .45), 'pop', -15); add(st + C('every', .8), 'pop', -15); break;
        case 'bl16a': add(st, 'cheer', -13); add(st + C('genius', .4), 'sparkle', -15); add(st + C('juve', .7), 'whoosh_long', -14); break;
        case 'bl16b': add(st + C('man', .3), 'whoosh_soft', -15); add(st + C('lon', .55), 'whoosh_soft', -15); add(st + C('shirts', .8), 'pop', -15); break;
        case 'bl17': add(st, 'cheer', -13); add(st + C('mil', .3), 'pop', -15); add(st + C('first', .5), 'sparkle', -15); add(st + C('dad', .75), 'pop', -15); break;
        case 'blthing': add(st + C('sauce', .4), 'pop', -15); add(st + C('club', .7), 'pop', -15); break;
        case 'blanthem': add(st, 'cheer', -14); add(st + C('better', .55), 'ding', -15); add(st + C('almost', .85), 'pop', -15); break;
        case 'te6': add(st + .2, 'sparkle', -16); add(st + C('sat', .5), 'ding', -15); add(st + C('div', .75), 'thump', -14); break;
        case 'te8': add(st + .1, 'pop', -15); add(st + C('wind', .45), 'whoosh_long', -14); add(st + C('season', .8), 'pop', -15); break;
        case 'te10': add(st + .2, 'pop', -16); add(st + C('jong', .5), 'thump', -14); add(st + C('kids', .8), 'pop', -15); break;
        case 'te14': add(st, 'thump', -13); add(st + C('gran', .5), 'pop', -15); break;
        case 'te17': add(st, 'cheer', -13); add(st + C('gran', .6), 'pop', -15); add(st + C('was', .85), 'pop', -15); break;
        case 'tething': add(st + C('sat', .4), 'sparkle', -15); add(st + C('up', .7), 'pop', -15); break;
        case 'telions': add(st, 'cheer', -15); add(st + C('proud', .75), 'sparkle', -14); break;
        case 'ev5': add(st + C('go', .2), 'whoosh_long', -15); add(st + C('twelve', .4), 'tick', -16); add(st + C('back', .55), 'whoosh_soft', -15); add(st + C('best', .75), 'ding', -15); break;
        case 'ev9': add(st, 'cheer', -15); add(st + C('city', .4), 'cheer', -13); add(st + C('usa', .7), 'whoosh_soft', -14); break;
        case 'ev14': for (let x = .2; x < C('win', .6); x += .75) add(st + x, 'heartbeat', -15); add(st + C('win', .6), 'cheer', -12); add(st + C('fans', .8), 'pop', -15); break;
        case 'ev15': for (let x = .2; x < C('safe', .55); x += .7) add(st + x, 'heartbeat', -15); add(st + C('safe', .55), 'cheer', -13); add(st + C('heart', .8), 'pop', -15); break;
        case 'ev16': for (let x = .2; x < C('spend', .45); x += .15) add(st + x, 'tick', -20); add(st + C('spend', .45), 'thump', -13); add(st + C('bad', .75), 'pop', -15); break;
        case 'ev17': add(st + .1, 'pop', -15); add(st + C('dad', .5), 'whoosh_soft', -16); add(st + C('mostly', .85), 'pop', -15); break;
        case 'evthing': add(st + C('nb', .4), 'pop', -15); add(st + C('party', .7), 'cheer', -15); break;
        case 'evsing': add(st, 'cheer', -13); add(st + C('motto', .5), 'sparkle', -15); add(st + C('alleg', .85), 'pop', -15); break;
        case 'fs5': add(st + .2, 'pop', -15); [0, .3, .6, .9].forEach(o => add(st + C('four', .45) + o, 'thump', -15)); add(st + C('like', .8), 'pop', -15); break;
        case 'fs9': add(st + C('court', .35), 'thump', -13); add(st + C('now', .55), 'whoosh_soft', -15); add(st + C('dad', .8), 'pop', -14); break;
        case 'fs11': add(st + C('name', .35), 'pop', -15); add(st + C('fans', .55), 'pop', -15); add(st + C('guess', .85), 'ding', -15); break;
        case 'fs13': add(st + C('not', .35), 'pop', -15); add(st + C('phone', .75), 'ring', -14); break;
        case 'fs16': add(st, 'cheer', -13); add(st + C('own', .5), 'pop', -15); add(st + C('nod', .8), 'pop', -16); break;
        case 'fs17': add(st, 'cheer', -14); add(st + C('dream', .5), 'sparkle', -15); add(st + C('lyon', .8), 'thump', -12); break;
        case 'fsthing': add(st + C('cup', .4), 'sparkle', -15); add(st + C('name', .7), 'thump', -14); break;
        case 'fspens': add(st + .1, 'pop', -15); add(st + C('court', .45), 'thump', -14); add(st + C('tried', .8), 'pop', -15); break;
        case 'pg3': add(st + .1, 'pop', -15); add(st + C('money', .4), 'coins', -13); add(st + C('easy', .8), 'pop', -15); break;
        case 'pg8': add(st, 'cheer', -16); add(st + C('dad', .7), 'pop', -15); break;
        case 'pg9a': add(st, 'cheer', -14); add(st + C('second', .5), 'thump', -11); add(st + C('dad', .8), 'pop', -15); break;
        case 'pg9b': add(st + .1, 'kaching', -14); add(st + C('roll', .6), 'whoosh', -14); add(st + C('grass', .85), 'pop', -15); break;
        case 'pg11': add(st, 'thump', -13); add(st + C('home', .5), 'pop', -15); add(st + C('dad', .75), 'click', -14); break;
        case 'pg12': add(st, 'cheer', -15); add(st + C('lose', .55), 'thump', -12); add(st + C('acad', .8), 'pop', -15); break;
        case 'pg13': add(st, 'cheer', -14); add(st + C('best', .4), 'sparkle', -15); add(st + C('out', .75), 'thump', -12); break;
        case 'pg16': add(st + .1, 'whoosh_long', -15); add(st + C('over', .4), 'pop', -15); add(st + C('next', .65), 'cheer', -12); add(st + C('five', .85), 'pop', -15); break;
        case 'pgthing': add(st + C('spent', .4), 'kaching', -15); add(st + C('kids', .7), 'cheer', -15); break;
        case 'pgparis': add(st, 'cheer', -13); add(st + C('ici', .45), 'sparkle', -15); add(st + C('dad', .75), 'ding', -15); break;
        case 'nw5': add(st + .2, 'pop', -15); add(st + C('scarf', .75), 'pop', -15); break;
        case 'nw7': add(st + .1, 'pop', -15); add(st + C('mic', .4), 'cheer', -15); add(st + C('meme', .75), 'ding', -15); break;
        case 'nw11': add(st, 'cheer', -14); add(st + C('dream', .5), 'sparkle', -15); add(st + C('last', .8), 'thump', -12); break;
        case 'nw13': ['p1', 'r1', 'p2', 'r2'].forEach((c, i) => add(st + C(c, .1 + i * .1), i % 2 ? 'whoosh_soft' : 'ding', -15)); add(st + C('dad', .65), 'pop', -15); add(st + C('wait', .85), 'tick', -16); break;
        case 'nw16': add(st + C('ips', .3), 'cheer', -16); add(st + C('lose', .55), 'thump', -12); add(st + C('dad', .85), 'click', -15); break;
        case 'nw17': add(st + C('ask', .2), 'pop', -15); add(st + C('yellow', .5), 'pop', -15); add(st + C('updown', .8), 'pop', -14); break;
        case 'nwthing': add(st + C('beat', .4), 'sparkle', -15); add(st + C('season', .75), 'thump', -14); break;
        case 'nwsong': add(st, 'cheer', -14); add(st + C('song', .55), 'sparkle', -15); add(st + C('even', .8), 'pop', -15); break;
        case 'do3': add(st, 'cheer', -13); add(st + C('normal', .6), 'pop', -15); add(st + C('isnt', .85), 'pop', -15); break;
        case 'do5': for (let x = .2; x < C('lose', .5); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .5), 'thump', -12); add(st + C('then', .75), 'whoosh_soft', -14); break;
        case 'do6': add(st + .1, 'whoosh_long', -15); add(st + C('free', .35), 'pop', -15); add(st + C('dad', .7), 'pop', -15); break;
        case 'do9': add(st + C('sell', .4), 'kaching', -14); add(st + C('again', .6), 'sparkle', -15); add(st + C('sold2', .85), 'kaching', -14); break;
        case 'do15': add(st, 'cheer', -13); add(st + C('draw', .6), 'thump', -11); add(st + C('bay', .8), 'pop', -15); break;
        case 'do16': add(st, 'cheer', -14); add(st + C('a1', .4), 'pop', -15); add(st + C('lose', .65), 'thump', -12); add(st + C('a2', .85), 'pop', -15); break;
        case 'dothing': add(st + C('build', .4), 'pop', -15); add(st + C('fcb', .7), 'kaching', -15); break;
        case 'dowall': add(st, 'cheer', -12); add(st + C('echte', .55), 'sparkle', -15); add(st + C('pain', .85), 'pop', -15); break;
        case 'lv1': add(st, 'cheer', -14); add(st + C('socks', .4), 'pop', -15); add(st + C('last', .75), 'tick', -15); break;
        case 'lv4': add(st + C('dad', .4), 'pop', -15); for (let i = 0; i < 13; i++) add(st + C('last', .65) + i * .1, 'tick', -20); break;
        case 'lv10': add(st + .2, 'pop', -15); add(st + C('never', .6), 'pop', -14); add(st + C('change', .85), 'pop', -15); break;
        case 'lv12': add(st, 'thump', -13); add(st + C('fans', .5), 'sparkle', -15); add(st + C('dad', .75), 'kaching', -15); add(st + C('gran', .88), 'kaching', -15); break;
        case 'lv14': for (let x = .2; x < C('win', .4); x += .8) add(st + x, 'heartbeat', -15); add(st + C('win', .4), 'cheer', -12); add(st + C('better', .7), 'pop', -15); add(st + C('hasnt', .88), 'pop', -15); break;
        case 'lv16': for (let i = 0; i < 15; i++) add(st + C('year', .4) + i * Math.max(.08, (C('times', .8) + .3 - C('year', .4)) / 15), 'tick', -20); break;
        case 'lv17': add(st + .2, 'pop', -15); add(st + C('still', .6), 'cheer', -15); break;
        case 'lvthing': add(st + C('none', .3), 'pop', -15); add(st + C('never', .6), 'sparkle', -14); break;
        case 'lvblue': add(st + C('pers', .45), 'sparkle', -15); add(st + C('tired', .85), 'pop', -15); break;
        case 'ix2': add(st, 'cheer', -22); add(st + C('cry', .35), 'whoosh_soft', -16); add(st + C('real', .65), 'whoosh_long', -14); break;
        case 'ix8': add(st + .1, 'pop', -15); add(st + C('dad', .45), 'ding', -15); add(st + C('badly', .85), 'pop', -15); break;
        case 'ix13': add(st, 'cheer', -22); add(st + C('sell', .5), 'kaching', -14); add(st + C('same', .7), 'kaching', -14); break;
        case 'ix15': for (let x = .2; x < C('lose', .4); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .4), 'thump', -12); add(st + C('dad', .65), 'pop', -15); break;
        case 'ix16': add(st, 'cheer', -22); add(st + C('star', .4), 'sparkle', -15); add(st + C('move', .7), 'whoosh_soft', -15); break;
        case 'ix17': add(st, 'cheer', -22); add(st + C('lose', .6), 'thump', -11); add(st + C('stop', .85), 'pop', -15); break;
        case 'ixthing': add(st + C('bore', .4), 'pop', -15); add(st + C('heart', .7), 'heartbeat', -13); break;
        case 'ixderby': add(st, 'cheer', -22); add(st + C('nothing', .55), 'pop', -15); add(st + C('final', .85), 'pop', -15); break;
        case 'am4': add(st, 'cheer', -22); add(st + C('cry', .45), 'pop', -16); add(st + C('grad', .8), 'pop', -15); break;
        case 'am6': add(st + .2, 'pop', -15); add(st + C('exam', .4), 'ding', -15); add(st + C('not', .85), 'thump', -14); break;
        case 'am8': add(st, 'thump', -13); add(st + C('fun', .4), 'pop', -15); add(st + C('dad', .65), 'pop', -15); add(st + C('little', .88), 'pop', -16); break;
        case 'am10': add(st + .1, 'pop', -15); add(st + C('dad', .4), 'pop', -15); add(st + C('still', .8), 'tick', -16); break;
        case 'am14': add(st + .1, 'thump', -14); add(st + C('maps', .7), 'pop', -15); break;
        case 'am17': add(st, 'cheer', -22); add(st + C('well', .6), 'pop', -15); add(st + C('rest', .85), 'pop', -15); break;
        case 'amthing': add(st + C('old', .4), 'pop', -15); add(st + C('home', .7), 'pop', -15); break;
        case 'amcape': add(st, 'cheer', -22); add(st + C('nothing', .55), 'sparkle', -15); add(st + C('even', .82), 'pop', -15); break;
        case 'np4': add(st + .2, 'sparkle', -16); add(st + C('pray', .5), 'whoosh_soft', -17); add(st + C('every', .8), 'pop', -15); break;
        case 'np8': add(st, 'cheer', -22); add(st + C('juve', .55), 'thump', -13); add(st + C('mat', .85), 'pop', -15); break;
        case 'np10': add(st + .2, 'pop', -15); add(st + C('lose', .5), 'thump', -12); add(st + C('hotel', .85), 'pop', -15); break;
        case 'np15': add(st, 'cheer', -22); add(st + C('paint', .6), 'whoosh_soft', -15); add(st + C('dog', .85), 'pop', -15); break;
        case 'np16': add(st + C('tenth', .35), 'thump', -13); for (let i = 0; i < 3; i++) add(st + C('coach', .55) + i * .33, 'pop', -16); break;
        case 'np17': add(st, 'cheer', -22); add(st + C('dad', .65), 'pop', -15); add(st + C('nothing', .88), 'pop', -15); break;
        case 'npthing': add(st + C('never', .4), 'pop', -15); add(st + C('win', .7), 'sparkle', -15); break;
        case 'npcity': add(st, 'cheer', -24); add(st + C('street', .45), 'pop', -16); add(st + C('pizza', .65), 'pop', -15); add(st + C('sorry', .85), 'pop', -15); break;
        case 'vi7': add(st + C('sun', .45), 'whoosh_long', -15); add(st + C('friends', .65), 'pop', -15); add(st + C('not', .88), 'pop', -15); break;
        case 'vi9a': add(st + .1, 'pop', -15); add(st + C('back', .55), 'whoosh_soft', -15); add(st + C('hostel', .85), 'ding', -15); break;
        case 'vi9b': add(st, 'cheer', -22); add(st + C('gran', .6), 'pop', -15); add(st + C('life', .85), 'pop', -16); break;
        case 'vi15': for (let i = 0; i < 18; i++) add(st + C('ded', .3) + i * .066, 'tick', -21); add(st + C('again', .72), 'click', -15); add(st + C('still', .88), 'thump', -14); break;
        case 'vi16': add(st, 'thump', -13); add(st + C('not', .4), 'pop', -15); add(st + C('by', .7), 'kaching', -15); break;
        case 'vi17': for (let i = 0; i < 4; i++) add(st + C('some', .35) + i * Math.max(.2, (C('nobody', .75) - C('some', .35)) / 4), 'pop', -17); add(st + C('nobody', .75), 'thump', -14); break;
        case 'vithing': add(st + C('pitch', .4), 'whoosh_soft', -15); add(st + C('slide', .7), 'whoosh_soft', -15); break;
        case 'viyellow': add(st, 'cheer', -22); add(st + C('forever', .6), 'sparkle', -15); add(st + C('who', .85), 'pop', -15); break;
        case 'fi5': add(st + .2, 'pop', -15); add(st + C('riot', .55), 'thump', -13); add(st + C('angry', .8), 'pop', -15); break;
        case 'fi9': case 'fi12': case 'fi13': add(st + C('go', .35), 'whoosh_long', -15); add(st + C('dad', .75), 'pop', -16); break;
        case 'fi15': add(st + C('l1', .4), 'thump', -13); add(st + C('euro', .55), 'pop', -15); add(st + C('l2', .75), 'thump', -12); break;
        case 'fi16': for (let x = .2; x < C('lose', .6); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .6), 'thump', -12); add(st + C('dad', .8), 'pop', -16); break;
        case 'fithing': add(st + C('juve', .5), 'pop', -15); add(st + C('silver', .8), 'pop', -15); break;
        case 'fiart': add(st + .1, 'sparkle', -16); add(st + C('forza', .55), 'cheer', -22); add(st + C('art', .85), 'pop', -15); break;
        case 'dh6': add(st + .2, 'pop', -16); add(st + C('cap', .55), 'thump', -14); add(st + C('ams', .8), 'pop', -15); break;
        case 'dh7': add(st + .1, 'pop', -15); add(st + C('ask', .4), 'pop', -15); add(st + C('say', .65), 'pop', -15); add(st + C('nobody', .85), 'pop', -15); break;
        case 'dh9': add(st + .1, 'sparkle', -16); add(st + C('ninth', .55), 'thump', -14); add(st + C('home', .8), 'whoosh_soft', -15); break;
        case 'dh13': add(st, 'thump', -12); add(st + C('dad', .45), 'pop', -15); add(st + C('count', .8), 'pop', -15); break;
        case 'dh14': for (let x = .2; x < C('lose', .55); x += .8) add(st + x, 'heartbeat', -15); add(st + C('lose', .55), 'thump', -12); add(st + C('bury', .8), 'whoosh_soft', -15); break;
        case 'dh17': add(st, 'cheer', -22); add(st + C('dig', .5), 'pop', -15); add(st + C('mud', .8), 'pop', -15); break;
        case 'dhthing': add(st + C('runs', .4), 'pop', -15); add(st + C('four', .7), 'pop', -15); break;
        case 'dhstork': add(st + .1, 'whoosh_soft', -16); add(st + C('green', .5), 'sparkle', -15); add(st + C('some', .82), 'pop', -15); break;
        case 'lc5': for (let i = 0; i < 7; i++) add(st + .3 + i * Math.max(.12, (C('dad', .5) - .3) / 7), 'tick', -19); add(st + C('dad', .5), 'pop', -15); add(st + C('twelve', .85), 'pop', -15); break;
        case 'lc10': add(st + C('p1', .15), 'ding', -15); add(st + C('p2', .4), 'cheer', -22); add(st + C('rel', .7), 'thump', -13); add(st + C('speed', .88), 'whoosh', -14); break;
        case 'lc14': add(st, 'cheer', -22); add(st + C('flip', .75), 'whoosh_soft', -15); break;
        case 'lc15': add(st + .1, 'pop', -15); add(st + C('lose', .5), 'thump', -13); add(st + C('back', .8), 'pop', -15); break;
        case 'lc16': for (let x = .2; x < C('safe', .4); x += .8) add(st + x, 'heartbeat', -15); add(st + C('safe', .4), 'cheer', -22); add(st + C('dad', .6), 'pop', -15); add(st + C('six', .85), 'pop', -15); break;
        case 'lc17': for (let x = .2; x < C('safe', .5); x += .7) add(st + x, 'heartbeat', -15); add(st + C('safe', .5), 'cheer', -22); add(st + C('doc', .8), 'ding', -15); break;
        case 'lcthing': add(st + C('para', .4), 'sparkle', -15); add(st + C('show', .7), 'pop', -15); break;
        case 'lcparty': add(st, 'cheer', -23); add(st + C('party', .45), 'sparkle', -15); add(st + C('anyway', .8), 'pop', -15); break;
        case 'w23': ['r1', 'p1', 'r2', 'p2'].forEach((c, i) => add(st + C(c, .1 + i * .2), i % 2 ? 'ding' : 'whoosh_soft', -15)); add(st + C('count', .88), 'pop', -15); break;
        case 'w27': add(st + C('king', .3), 'sparkle', -15); add(st + C('old', .5), 'pop', -16); add(st + C('some', .7), 'pop', -15); break;
        case 'w28': add(st + .2, 'pop', -15); add(st + C('check', .4), 'click', -15); add(st + C('bad', .85), 'thump', -14); break;
        case 'w210': add(st + .1, 'pop', -15); add(st + C('club', .6), 'whoosh_long', -14); break;
        case 'w214': add(st, 'thump', -12); add(st + C('dad', .45), 'pop', -15); add(st + C('lot', .8), 'pop', -15); break;
        case 'w216': add(st, 'cheer', -22); add(st + C('a17', .6), 'thump', -12); add(st + C('ride', .85), 'whoosh', -15); break;
        case 'w2thing': add(st + C('king', .4), 'sparkle', -15); add(st + C('ride', .7), 'whoosh_soft', -15); break;
        case 'w2flag': add(st, 'cheer', -23); add(st + C('flag', .5), 'pop', -15); add(st + C('never', .8), 'pop', -15); break;
        case 'cp5': add(st + C('go', .2), 'whoosh_soft', -15); add(st + C('two', .45), 'whoosh_soft', -15); add(st + C('nobody', .75), 'pop', -15); break;
        case 'cp8': add(st, 'cheer', -22); add(st + C('dance', .4), 'pop', -15); add(st + C('lose', .7), 'thump', -12); add(st + C('net', .88), 'pop', -15); break;
        case 'cp10': add(st + C('friends', .35), 'pop', -15); add(st + C('miles', .55), 'ding', -15); add(st + C('hate', .88), 'thump', -14); break;
        case 'cp16': add(st + C('go', .25), 'whoosh_long', -15); add(st + C('buy', .6), 'kaching', -15); add(st + C('burn', .85), 'whoosh', -14); break;
        case 'cp17': add(st + C('win', .3), 'cheer', -21); add(st + C('lfc', .5), 'sparkle', -15); add(st + C('letter', .7), 'ding', -15); add(st + C('down', .85), 'thump', -13); break;
        case 'cpthing': add(st + C('won', .4), 'sparkle', -15); add(st + C('paper', .7), 'pop', -15); break;
        case 'cpeagle': add(st + .1, 'whoosh_long', -15); add(st + C('south', .55), 'cheer', -23); add(st + C('conf', .85), 'pop', -15); break;
        case 'rd4': add(st + .1, 'pop', -15); add(st + C('close', .4), 'whoosh_soft', -15); add(st + C('half', .7), 'pop', -15); break;
        case 'rd6': add(st + C('cups', .3), 'sparkle', -15); add(st + C('mil', .75), 'pop', -15); break;
        case 'rd8': add(st + .1, 'pop', -15); add(st + C('closed', .5), 'thump', -13); add(st + C('dig', .7), 'whoosh', -15); break;
        case 'rd10': add(st + .1, 'thump', -13); add(st + C('lic', .55), 'ding', -15); add(st + C('cl', .8), 'pop', -16); break;
        case 'rd12': add(st + C('emmen', .4), 'pop', -15); add(st + C('lose', .7), 'thump', -12); add(st + C('bye', .85), 'whoosh_soft', -15); break;
        case 'rd14': add(st + C('prom', .35), 'sparkle', -15); add(st + C('later', .65), 'whoosh_long', -15); add(st + C('find', .85), 'pop', -15); break;
        case 'rd16': add(st + .1, 'thump', -14); add(st + C('ajax', .4), 'pop', -15); add(st + C('never', .8), 'pop', -15); break;
        case 'rdthing': add(st + C('mine', .4), 'pop', -15); add(st + C('dig', .7), 'whoosh_soft', -15); break;
        case 'rdsing': add(st, 'cheer', -22); add(st + C('tough', .5), 'pop', -15); add(st + C('wait', .85), 'pop', -15); break;
        case 'wv5': add(st + .3, 'pop', -15); add(st + C('check', .45), 'click', -15); add(st + C('paper', .6), 'pop', -15); add(st + C('friendly', .85), 'pop', -15); break;
        case 'wv7': [0, .8, 1.2, 1.6].forEach((f, i) => add(st + C('fell', .2) + f, i ? 'thump' : 'pop', -15)); add(st + C('talk', .85), 'pop', -15); break;
        case 'wv9': add(st + .1, 'pop', -15); add(st + C('else', .3), 'pop', -15); add(st + C('orange', .85), 'ding', -15); break;
        case 'wv11': add(st, 'cheer', -22); add(st + C('mgr', .3), 'pop', -15); add(st + C('agent', .6), 'kaching', -15); add(st + C('obri', .85), 'pop', -15); break;
        case 'wv13': add(st + C('empty', .4), 'whoosh_soft', -15); add(st + C('late', .7), 'thump', -12); add(st + C('cry', .85), 'pop', -16); break;
        case 'wv15': add(st + .1, 'pop', -15); add(st + C('miles', .3), 'pop', -15); add(st + C('never', .6), 'thump', -14); break;
        case 'wv16': add(st + C('leave', .2), 'whoosh_soft', -15); add(st + C('next', .3), 'whoosh_soft', -15); add(st + C('mgr', .45), 'whoosh_long', -15); add(st + C('proj', .8), 'pop', -15); break;
        case 'wvthing': add(st + C('champ', .4), 'sparkle', -15); add(st + C('now', .65), 'pop', -15); break;
        case 'wvhowl': add(st, 'cheer', -22); add(st + C('howl', .4), 'whoosh_long', -15); add(st + C('orange', .85), 'pop', -15); break;
        case 'rk4': add(st + .2, 'pop', -15); add(st + C('dad', .4), 'pop', -15); add(st + C('help', .8), 'thump', -15); break;
        case 'rk6': add(st + C('roman', .45), 'ding', -15); add(st + C('still', .75), 'pop', -15); break;
        case 'rk8': add(st + .1, 'pop', -15); add(st + C('lose', .6), 'whoosh', -14); break;
        case 'rk10': add(st, 'cheer', -23); add(st + C('away', .8), 'pop', -15); break;
        case 'rk12': add(st + C('win', .3), 'cheer', -22); add(st + C('next', .7), 'thump', -13); break;
        case 'rk14': add(st, 'cheer', -22); add(st + C('celeb', .45), 'pop', -15); add(st + C('same', .8), 'thump', -13); break;
        case 'rk16': add(st, 'thump', -12); add(st + C('dad', .4), 'pop', -15); add(st + C('heart', .65), 'pop', -15); add(st + C('table', .85), 'thump', -14); break;
        case 'rkthing': add(st + C('shoes', .4), 'pop', -15); add(st + C('ice', .7), 'whoosh_soft', -15); break;
        case 'rksing': add(st, 'cheer', -22); add(st + C('loud', .5), 'pop', -15); add(st + C('nobody', .85), 'pop', -15); break;
        case 'bh5': add(st + C('smith', .4), 'cheer', -23); add(st + C('didnt', .6), 'thump', -12); add(st + C('rel', .85), 'whoosh_soft', -15); break;
        case 'bh7': add(st + C('sold', .4), 'kaching', -15); add(st + C('gill', .65), 'pop', -15); add(st + C('miles', .85), 'whoosh', -15); break;
        case 'bh9': add(st + C('steal', .4), 'whoosh_long', -14); add(st + C('mascot', .65), 'pop', -15); add(st + C('angry', .85), 'thump', -15); break;
        case 'bh11': add(st + C('buy', .4), 'kaching', -15); add(st + C('sold', .7), 'whoosh_long', -15); break;
        case 'bh13': add(st + C('sold1', .3), 'thump', -14); add(st + C('next', .45), 'pop', -15); add(st + C('sold2', .6), 'thump', -14); add(st + C('blank', .85), 'ding', -15); break;
        case 'bh15': add(st, 'cheer', -22); add(st + C('friends', .7), 'pop', -15); break;
        case 'bh16': add(st + C('miles', .45), 'ding', -15); add(st + C('palace', .8), 'pop', -15); break;
        case 'bhthing': add(st + C('sell', .4), 'kaching', -15); add(st + C('better', .7), 'sparkle', -15); break;
        case 'bhamex': add(st + C('best', .5), 'sparkle', -15); add(st + C('pie', .7), 'whoosh_long', -14); break;
        case 'ms4': add(st + .3, 'pop', -15); add(st + C('look', .45), 'pop', -16); add(st + C('pta', .8), 'ding', -15); break;
        case 'ms6': add(st + .2, 'sparkle', -16); add(st + C('a7', .4), 'sparkle', -16); add(st + C('a8', .6), 'sparkle', -16); add(st + C('post', .85), 'ding', -15); break;
        case 'ms9': add(st + .3, 'pop', -15); add(st + C('mil', .55), 'pop', -15); add(st + C('plastic', .8), 'thump', -14); break;
        case 'ms11': ['c1', 'c2', 'c3'].forEach(c => add(st + C(c, .1), 'thump', -14)); add(st + C('almost', .75), 'pop', -15); break;
        case 'ms14': add(st + C('three', .5), 'cheer', -22); add(st + C('four', .8), 'thump', -12); break;
        case 'ms15': add(st + C('rugby', .4), 'whistle', -18); add(st + C('away', .7), 'pop', -15); break;
        case 'ms16': add(st + C('nobody', .5), 'pop', -16); add(st + C('noteven', .85), 'pop', -15); break;
        case 'msthing': add(st + C('win', .4), 'sparkle', -15); add(st + C('credit', .7), 'thump', -15); break;
        case 'msdance': add(st, 'cheer', -22); add(st + C('vuv', .3), 'whoosh', -16); add(st + C('rio', .55), 'pop', -15); add(st + C('ninety', .85), 'pop', -15); break;
        case 'lei3': add(st, 'cheer', -22); add(st + C('odds', .45), 'ding', -15); add(st + C('every', .85), 'pop', -15); break;
        case 'lei4': add(st + .2, 'thump', -15); add(st + C('a5', .5), 'thump', -15); break;
        case 'lei6': add(st + .3, 'sparkle', -15); add(st + C('unl', .7), 'pop', -15); break;
        case 'lei8': add(st + C('win', .3), 'cheer', -22); add(st + C('a10', .65), 'thump', -12); break;
        case 'lei11': add(st, 'cheer', -22); add(st + C('a12', .6), 'thump', -12); break;
        case 'lei12': add(st + C('check', .35), 'whoosh_long', -15); add(st + C('check', .5), 'click', -15); add(st + C('nobody', .85), 'pop', -15); break;
        case 'lei15': add(st + .2, 'pop', -15); add(st + C('crumb', .7), 'thump', -13); break;
        case 'leithing': add(st + C('imp', .4), 'sparkle', -15); add(st + C('poss', .7), 'thump', -15); break;
        case 'leipub': add(st + .3, 'cheer', -24); add(st + C('right', .6), 'pop', -15); add(st + C('got', .85), 'pop', -15); break;
        case 'gn4': add(st + .3, 'pop', -15); add(st + C('yr', .5), 'ding', -15); add(st + C('gp', .8), 'pop', -15); break;
        case 'gn6': add(st + C('nine', .3), 'sparkle', -15); add(st + C('hund', .7), 'thump', -14); break;
        case 'gn8': add(st + .1, 'pop', -15); add(st + C('cricket', .45), 'pop', -15); add(st + C('sure', .8), 'pop', -15); break;
        case 'gn10': add(st, 'cheer', -23); add(st + C('share', .35), 'pop', -15); add(st + C('seats', .6), 'pop', -15); add(st + C('hate', .8), 'thump', -13); break;
        case 'gn12': add(st, 'thump', -12); add(st + C('pesto', .45), 'pop', -15); add(st + C('col', .6), 'pop', -15); add(st + C('anx', .8), 'heartbeat', -15); break;
        case 'gn13': add(st, 'cheer', -22); add(st + C('north', .5), 'pop', -15); add(st + C('worry', .8), 'heartbeat', -15); break;
        case 'gn15': add(st + C('dont', .45), 'pop', -15); add(st + C('loud', .8), 'cheer', -24); break;
        case 'gnthing': add(st + C('first', .4), 'sparkle', -15); add(st + C('tenth', .7), 'tick', -15); break;
        case 'gnsing': add(st, 'cheer', -22); add(st + C('older', .5), 'sparkle', -15); add(st + C('patient', .85), 'pop', -15); break;
        case 'snd4': add(st, 'cheer', -22); add(st + C('w2', .3), 'ding', -15); add(st + C('w3', .5), 'ding', -15); add(st + C('easy', .85), 'pop', -15); break;
        case 'snd8': add(st + C('r1', .1), 'thump', -13); add(st + C('r2', .4), 'thump', -12); add(st + C('two', .8), 'pop', -15); break;
        case 'snd9': add(st + .1, 'click', -14); add(st + C('world', .45), 'pop', -15); add(st + C('net', .8), 'ding', -15); break;
        case 'snd10': add(st + .1, 'pop', -15); add(st + C('map', .5), 'pop', -15); add(st + C('gp', .7), 'sparkle', -15); break;
        case 'snd10b': add(st + C('lost', .3), 'thump', -12); add(st + C('a11', .55), 'pop', -15); add(st + C('s2', .85), 'click', -14); break;
        case 'snd13': add(st, 'cheer', -22); add(st + C('back', .55), 'pop', -15); add(st + C('div', .8), 'pop', -15); break;
        case 'snd16': add(st + C('last', .4), 'cheer', -21); add(st + C('dad', .8), 'pop', -15); break;
        case 'sndthing': add(st + C('fell', .4), 'whoosh_long', -15); add(st + C('film', .7), 'click', -14); break;
        case 'sndlight': add(st, 'cheer', -22); add(st + C('loud', .5), 'pop', -15); add(st + C('nufc', .85), 'pop', -15); break;
        case 'dbc4': add(st + C('eighteen', .3), 'sparkle', -15); add(st + C('yr', .7), 'ding', -15); add(st + C('born', .88), 'pop', -15); break;
        case 'dbc6': add(st + .3, 'pop', -15); add(st + C('lfc', .4), 'cheer', -24); add(st + C('sunday', .85), 'pop', -15); break;
        case 'dbc7': add(st, 'cheer', -23); add(st + C('sleep', .5), 'pop', -15); add(st + C('police', .85), 'whistle', -18); break;
        case 'dbc8': add(st + .4, 'ding', -15); add(st + C('a10', .1), 'pop', -15); add(st + C('a12', .1), 'pop', -15); add(st + C('inv', .85), 'whoosh_soft', -15); break;
        case 'dbc13': add(st, 'thump', -12); add(st + C('first', .35), 'pop', -15); add(st + C('joke', .6), 'pop', -15); add(st + C('nobody', .85), 'thump', -15); break;
        case 'dbc14': add(st, 'cheer', -22); add(st + C('a15', .5), 'heartbeat', -14); add(st + C('heart', .85), 'thump', -14); break;
        case 'dbc16': add(st + C('dad', .5), 'cheer', -24); add(st + C('not', .75), 'pop', -15); add(st + C('enjoy', .88), 'pop', -15); break;
        case 'dbcthing': add(st + C('hist', .4), 'sparkle', -15); add(st + C('paper', .7), 'whoosh_soft', -15); break;
        case 'dbcsing': add(st, 'cheer', -22); add(st + C('loud', .5), 'pop', -15); add(st + C('steaua', .8), 'pop', -15); break;
        case 'pym2': add(st + .1, 'thump', -13); add(st + C('you', .45), 'pop', -15); add(st + C('dad', .7), 'pop', -15); break;
        case 'pym5': add(st + C('never', .5), 'thump', -14); add(st + C('fun', .8), 'ding', -15); break;
        case 'pym7': add(st + C('carl', .25), 'pop', -15); add(st + C('hrs', .4), 'tick', -15); add(st + C('lose', .65), 'thump', -13); add(st + C('back', .85), 'pop', -15); break;
        case 'pym9': add(st + .3, 'whoosh_long', -16); add(st + C('why', .3), 'pop', -15); add(st + C('away', .8), 'pop', -15); break;
        case 'pym11': add(st, 'cheer', -22); add(st + C('a14', .3), 'sparkle', -15); add(st + C('ticket', .85), 'kaching', -15); break;
        case 'pym15': add(st + C('legend', .3), 'sparkle', -15); add(st + C('gone', .6), 'whoosh_long', -15); break;
        case 'pym16': add(st, 'cheer', -22); add(st + C('rel', .75), 'thump', -12); break;
        case 'pymthing': add(st + C('far', .4), 'whoosh_soft', -15); add(st + C('succ', .7), 'pop', -15); break;
        case 'pympark': add(st, 'cheer', -22); add(st + C('best', .5), 'pop', -15); add(st + C('far', .85), 'pop', -15); break;
        case 'orp2': add(st, 'cheer', -22); add(st + C('a3', .3), 'sparkle', -15); add(st + C('b2b', .55), 'pop', -15); add(st + C('rem', .85), 'pop', -15); break;
        case 'orp5': add(st + C('founded', .3), 'ding', -15); add(st + C('bro', .55), 'pop', -15); add(st + C('dad2', .8), 'thump', -15); break;
        case 'orp7': add(st + .2, 'sparkle', -15); add(st + C('first', .45), 'pop', -15); add(st + C('week', .7), 'pop', -15); break;
        case 'orp9': add(st + .4, 'thump', -15); add(st + C('a10', .1), 'thump', -15); add(st + C('a11', .1), 'thump', -15); add(st + C('party', .8), 'pop', -15); break;
        case 'orp13': add(st, 'cheer', -22); add(st + C('win2', .55), 'sparkle', -15); add(st + C('league', .8), 'thump', -13); break;
        case 'orp15': add(st + C('you', .45), 'pop', -15); add(st + C('alive', .7), 'pop', -15); add(st + C('barely', .9), 'pop', -15); break;
        case 'orp16': add(st, 'cheer', -22); add(st + C('city', .45), 'pop', -15); add(st + C('still', .8), 'thump', -13); break;
        case 'orpthing': add(st + C('cups', .4), 'sparkle', -15); add(st + C('exc', .7), 'thump', -15); break;
        case 'orpsing': add(st, 'cheer', -22); add(st + C('once', .5), 'pop', -15); add(st + C('hurts', .85), 'pop', -15); break;
        case 'rmd5': add(st, 'cheer', -22); add(st + C('cry', .6), 'pop', -15); add(st + C('normal', .85), 'pop', -15); break;
        case 'rmd7': add(st + .4, 'sparkle', -16); add(st + C('a8', .1), 'sparkle', -16); add(st + C('a9', .1), 'sparkle', -16); add(st + C('bored', .8), 'pop', -15); break;
        case 'rmd10': add(st, 'thump', -13); add(st + C('crisis', .35), 'whistle', -18); add(st + C('dis', .6), 'pop', -15); add(st + C('sack', .85), 'whoosh', -15); break;
        case 'rmd13': add(st + C('chel', .2), 'heartbeat', -15); add(st + C('city', .4), 'heartbeat', -15); add(st + C('win', .3), 'cheer', -21); add(st + C('heart', .7), 'heartbeat', -15); break;
        case 'rmd15': add(st + .3, 'sparkle', -15); add(st + C('seven', .3), 'pop', -15); add(st + C('fin', .55), 'cheer', -24); add(st + C('every', .85), 'pop', -15); break;
        case 'rmd15b': add(st + .1, 'sparkle', -15); add(st + C('nowin', .3), 'thump', -14); add(st + C('noshow', .55), 'pop', -15); add(st + C('pride', .8), 'pop', -15); break;
        case 'rmd16': add(st, 'thump', -13); add(st + C('worst', .45), 'pop', -15); add(st + C('statue', .8), 'pop', -15); break;
        case 'rmdthing': add(st + C('win', .4), 'sparkle', -15); add(st + C('nobody', .7), 'thump', -15); break;
        case 'rmdbern': add(st, 'cheer', -22); add(st + C('come', .4), 'whoosh_long', -15); add(st + C('neigh', .85), 'pop', -15); break;
        case 'aek5': add(st + C('ask', .2), 'pop', -15); add(st + C('quiet', .4), 'tick', -16); add(st + C('used', .65), 'whoosh_soft', -15); break;
        case 'aek7': add(st + C('eighty', .35), 'pop', -15); add(st + C('twelve', .5), 'thump', -15); add(st + C('track', .7), 'whistle', -18); break;
        case 'aek8': add(st, 'thump', -13); add(st + C('again', .3), 'thump', -14); add(st + C('next', .4), 'pop', -15); add(st + C('since', .8), 'pop', -15); break;
        case 'aek9': add(st + .2, 'thump', -13); add(st + C('first', .3), 'pop', -15); add(st + C('not', .5), 'pop', -15); add(st + C('third', .6), 'thump', -13); add(st + C('trip', .85), 'pop', -15); break;
        case 'aek11': add(st + C('back', .2), 'sparkle', -15); add(st + C('left', .5), 'pop', -15); add(st + C('never2', .8), 'pop', -15); break;
        case 'aek14': add(st, 'cheer', -22); add(st + C('first', .3), 'sparkle', -15); add(st + C('dadc', .5), 'pop', -15); add(st + C('gpc', .65), 'pop', -15); add(st + C('rem', .85), 'pop', -15); break;
        case 'aek14b': add(st + .2, 'sparkle', -15); add(st + C('six', .4), 'pop', -15); add(st + C('zero', .6), 'thump', -13); add(st + C('val', .85), 'pop', -15); break;
        case 'aek18': add(st + C('home', .3), 'sparkle', -15); add(st + C('again', .45), 'pop', -15); add(st + C('dbl', .7), 'cheer', -22); add(st + C('run', .9), 'pop', -15); break;
        case 'aekthing': add(st + C('lose', .4), 'thump', -15); add(st + C('fall', .55), 'thump', -15); add(st + C('sing', .75), 'sparkle', -15); break;
        case 'aekeagle': add(st, 'cheer', -22); add(st + C('yellow', .4), 'whoosh_long', -15); add(st + C('run', .85), 'pop', -15); break;
        case 'ipw5': add(st + C('won', .3), 'sparkle', -15); add(st + C('table', .5), 'click', -15); add(st + C('four', .8), 'thump', -14); break;
        case 'ipw6': add(st + C('champ', .4), 'ding', -15); add(st + C('wc', .6), 'sparkle', -15); add(st + C('lose', .85), 'thump', -14); break;
        case 'ipw7': add(st + C('rel', .2), 'thump', -13); add(st + C('first', .45), 'pop', -15); add(st + C('cousin', .6), 'pop', -15); add(st + C('prem', .8), 'pop', -15); break;
        case 'ipw8': add(st + .2, 'sparkle', -15); add(st + C('famous', .5), 'pop', -15); add(st + C('acc', .8), 'thump', -15); break;
        case 'ipw10': add(st, 'cheer', -22); add(st + C('a11', .3), 'sparkle', -15); add(st + C('b2b', .45), 'pop', -15); add(st + C('forg', .65), 'pop', -15); add(st + C('week', .85), 'pop', -15); break;
        case 'ipw12': add(st + .1, 'sparkle', -15); add(st + C('tw', .4), 'pop', -15); add(st + C('shirt', .6), 'kaching', -16); add(st + C('scarf', .75), 'pop', -15); add(st + C('flag', .9), 'pop', -15); break;
        case 'ipw12b': add(st, 'thump', -13); add(st + C('straight', .5), 'whoosh', -15); add(st + C('tag', .8), 'pop', -15); break;
        case 'ipw13': add(st + C('tb', .25), 'pop', -15); add(st + C('ins', .5), 'thump', -15); add(st + C('comp', .8), 'sparkle', -15); break;
        case 'ipwthing': add(st + C('eur', .4), 'sparkle', -15); add(st + C('eng', .6), 'sparkle', -15); add(st + C('bel', .8), 'thump', -15); break;
        case 'ipwportman': add(st, 'cheer', -22); add(st + C('sings', .35), 'whoosh_long', -15); add(st + C('nor', .9), 'pop', -15); break;
        case 'juv2': add(st, 'cheer', -22); add(st + C('ag1', .3), 'sparkle', -16); add(st + C('ag2', .45), 'sparkle', -16); add(st + C('nine', .6), 'ding', -15); add(st + C('rum', .85), 'pop', -15); break;
        case 'juv5': add(st, 'thump', -13); add(st + C('serie', .3), 'pop', -15); add(st + C('buf', .5), 'sparkle', -15); add(st + C('scan', .9), 'whistle', -18); break;
        case 'juv5b': add(st + C('l1', .3), 'thump', -13); add(st + C('l2', .55), 'thump', -13); add(st + C('seven', .7), 'pop', -15); add(st + C('rec', .9), 'pop', -15); break;
        case 'juv8': add(st + .2, 'sparkle', -15); add(st + C('fin', .3), 'pop', -15); add(st + C('leaves', .6), 'whoosh', -15); add(st + C('stays', .75), 'thump', -14); break;
        case 'juv12': add(st + C('gap', .35), 'pop', -15); add(st + C('an1', .55), 'pop', -15); add(st + C('an2', .8), 'thump', -14); break;
        case 'juv13': add(st, 'thump', -13); add(st + C('ten', .25), 'whistle', -18); add(st + C('twice', .6), 'pop', -15); add(st + C('und', .85), 'pop', -15); break;
        case 'juv15': add(st + C('three', .3), 'whoosh', -15); add(st + C('three2', .45), 'whoosh', -15); add(st + C('three3', .6), 'whoosh', -15); add(st + C('stops', .7), 'pop', -15); add(st + C('guy', .9), 'pop', -15); break;
        case 'juv16': add(st + C('nap', .3), 'pop', -15); add(st + C('never', .6), 'pop', -15); add(st + C('normal', .9), 'pop', -15); break;
        case 'juvthing': add(st + C('hates', .45), 'thump', -15); add(st + C('laughs', .8), 'pop', -15); break;
        case 'juvfino': add(st, 'cheer', -22); add(st + C('fino', .45), 'whoosh_long', -15); add(st + C('fourth', .9), 'pop', -15); break;
        case 'nec5': add(st + C('eu', .3), 'sparkle', -15); add(st + C('spa', .45), 'pop', -15); add(st + C('ele', .7), 'pop', -15); add(st + C('today', .9), 'pop', -15); break;
        case 'nec6': add(st, 'thump', -13); add(st + C('one', .45), 'pop', -15); add(st + C('once', .8), 'ding', -15); break;
        case 'nec7': add(st, 'cheer', -22); add(st + C('tix', .5), 'kaching', -16); add(st + C('scarf', .7), 'pop', -15); add(st + C('heart', .9), 'heartbeat', -15); break;
        case 'nec9': add(st, 'thump', -13); add(st + C('keeps', .4), 'pop', -15); add(st + C('inv', .65), 'pop', -15); add(st + C('mum', .85), 'pop', -15); break;
        case 'nec13': add(st + .2, 'heartbeat', -15); add(st + C('ninety', .4), 'tick', -16); add(st + C('extra', .6), 'whistle', -18); add(st + C('since', .85), 'cheer', -22); break;
        case 'nec16': add(st + .2, 'sparkle', -15); add(st + C('lose', .5), 'thump', -13); add(st + C('five', .75), 'pop', -15); add(st + C('ach', .9), 'pop', -15); break;
        case 'nec17': add(st + C('bank', .3), 'thump', -14); add(st + C('derby', .45), 'pop', -15); add(st + C('never', .6), 'sparkle', -15); add(st + C('empty', .85), 'whoosh_soft', -15); break;
        case 'necfriends': add(st + C('won', .3), 'sparkle', -15); add(st + C('know', .6), 'pop', -15); add(st + C('old', .85), 'ding', -15); break;
        case 'necthing': add(st + C('up', .3), 'whoosh', -15); add(st + C('final', .55), 'thump', -15); add(st + C('proud', .85), 'sparkle', -15); break;
        case 'necgoffert': add(st, 'cheer', -22); add(st + C('flags', .45), 'whoosh_long', -15); add(st + C('trophy', .9), 'pop', -15); break;
        case 'whu5': add(st + C('wc', .3), 'sparkle', -15); add(st + C('eng', .55), 'pop', -15); add(st + C('same', .8), 'pop', -15); break;
        case 'whu6': add(st + .2, 'whoosh_soft', -15); add(st + C('big', .4), 'pop', -15); add(st + C('fur', .6), 'whoosh', -15); add(st + C('bino', .85), 'pop', -15); break;
        case 'whu8': add(st + C('song', .15), 'sparkle', -15); add(st + C('bub', .3), 'pop', -16); add(st + C('fade', .7), 'thump', -14); add(st + C('warn', .9), 'pop', -15); break;
        case 'whu12': add(st, 'cheer', -23); add(st + C('books', .35), 'click', -14); add(st + C('lose', .6), 'thump', -13); add(st + C('conf', .85), 'pop', -15); break;
        case 'whu13': add(st, 'cheer', -22); add(st + C('first', .3), 'sparkle', -15); add(st + C('prague', .55), 'pop', -15); add(st + C('home', .7), 'pop', -15); add(st + C('wrong', .9), 'pop', -15); break;
        case 'whu13b': add(st + C('ars', .3), 'whoosh', -15); add(st + C('mil', .5), 'kaching', -16); add(st + C('name', .9), 'pop', -15); break;
        case 'whu15': add(st + C('jan', .3), 'whoosh', -15); add(st + C('sep', .65), 'whoosh', -15); add(st + C('names', .85), 'pop', -15); break;
        case 'whu16': add(st + C('bottom', .4), 'tick', -16); add(st + C('fast', .85), 'pop', -15); break;
        case 'whuthing': add(st + C('eur', .4), 'sparkle', -15); add(st + C('fight', .75), 'thump', -14); break;
        case 'whububbles': add(st, 'cheer', -22); add(st + C('sings', .35), 'whoosh_long', -15); add(st + C('fade', .85), 'pop', -15); break;
        case 'ajx5': add(st + C('three', .2), 'sparkle', -15); add(st + C('dad', .4), 'sparkle', -15); add(st + C('third', .75), 'thump', -14); add(st + C('nl', .9), 'pop', -15); break;
        case 'ajx7': add(st + C('young', .25), 'pop', -15); add(st + C('lose', .45), 'thump', -13); add(st + C('tog', .75), 'pop', -15); add(st + C('dont', .95), 'pop', -15); break;
        case 'ajx9': add(st, 'cheer', -23); add(st + C('books', .45), 'click', -14); add(st + C('min', .65), 'thump', -13); add(st + C('refund', .9), 'pop', -15); break;
        case 'ajx9b': add(st + C('cap', .2), 'whoosh', -15); add(st + C('mid', .4), 'whoosh', -15); add(st + C('whole', .6), 'whoosh', -15); add(st + C('names', .85), 'pop', -15); break;
        case 'ajx12': add(st + C('leaves', .3), 'whoosh', -15); add(st + C('wing', .5), 'pop', -15); add(st + C('ninety', .7), 'kaching', -16); add(st + C('laughs', .9), 'pop', -15); break;
        case 'ajx13': add(st, 'thump', -13); add(st + C('first', .35), 'pop', -15); add(st + C('stops', .6), 'pop', -15); add(st + C('mis', .85), 'pop', -15); break;
        case 'ajx15': add(st + C('party', .4), 'cheer', -23); add(st + C('psv', .65), 'thump', -13); add(st + C('canc', .85), 'pop', -15); break;
        case 'ajxthing': add(st + C('make', .4), 'sparkle', -15); add(st + C('else', .8), 'thump', -15); break;
        case 'ajxarena': add(st, 'cheer', -22); add(st + C('young', .35), 'whoosh_long', -15); add(st + C('pack', .9), 'pop', -15); break;
        case 'nfo5': add(st + C('twice', .35), 'sparkle', -15); add(st + C('table', .6), 'click', -15); add(st + C('fif', .85), 'thump', -14); break;
        case 'nfo6': add(st + C('more', .3), 'ding', -15); add(st + C('normal', .6), 'pop', -15); add(st + C('lying', .85), 'pop', -15); break;
        case 'nfo9': add(st + C('m2', .2), 'whoosh', -16); add(st + C('m3', .3), 'whoosh', -16); add(st + C('m4', .4), 'whoosh', -16); add(st + C('out', .85), 'pop', -15); break;
        case 'nfo13': add(st + .2, 'heartbeat', -15); add(st + C('win', .3), 'cheer', -22); add(st + C('tw', .45), 'sparkle', -15); add(st + C('you', .85), 'pop', -15); break;
        case 'nfo13b': add(st + C('signs', .2), 'tick', -16); add(st + C('thirty2', .4), 'ding', -15); add(st + C('list', .65), 'pop', -15); add(st + C('mgr', .85), 'pop', -15); break;
        case 'nfo15': add(st, 'thump', -13); add(st + C('four', .2), 'whistle', -18); add(st + C('tweets', .4), 'click', -14); add(st + C('fin', .8), 'pop', -15); break;
        case 'nfo16': add(st + C('eu', .3), 'cheer', -22); add(st + C('thirty', .55), 'sparkle', -15); add(st + C('attic', .85), 'pop', -15); break;
        case 'nfo16b': add(st + C('three', .3), 'whoosh', -15); add(st + C('days', .5), 'whoosh', -15); add(st + C('milk', .8), 'pop', -15); break;
        case 'nfothing': add(st + C('twice', .45), 'sparkle', -15); add(st + C('staying', .8), 'heartbeat', -15); break;
        case 'nforiver': add(st, 'cheer', -22); add(st + C('mull', .35), 'whoosh_long', -15); add(st + C('clough', .85), 'pop', -15); break;
        case 'psv5': add(st + .2, 'sparkle', -15); add(st + C('without', .4), 'pop', -15); add(st + C('tactics', .6), 'pop', -15); add(st + C('luck', .85), 'pop', -15); break;
        case 'psv6': add(st + C('farm', .25), 'pop', -15); add(st + C('only', .6), 'pop', -15); add(st + C('sun', .85), 'sparkle', -15); break;
        case 'psv9': add(st, 'cheer', -22); add(st + C('sold', .4), 'thump', -14); add(st + C('nap', .55), 'whoosh', -15); add(st + C('biz', .8), 'kaching', -16); break;
        case 'psv13': add(st + C('liv', .3), 'thump', -14); add(st + C('jan', .45), 'whoosh', -15); add(st + C('race', .7), 'pop', -15); add(st + C('stops', .85), 'pop', -15); break;
        case 'psv15': add(st + .2, 'tick', -16); add(st + C('best', .3), 'cheer', -23); add(st + C('out', .7), 'thump', -13); add(st + C('care', .9), 'pop', -15); break;
        case 'psv16': add(st, 'thump', -14); add(st + C('five', .3), 'tick', -16); add(st + C('win', .6), 'cheer', -22); add(st + C('party', .9), 'pop', -15); break;
        case 'psv17': add(st + C('scouts', .3), 'click', -15); add(st + C('leave', .55), 'whoosh', -15); add(st + C('best', .85), 'pop', -15); break;
        case 'psvthing': add(st + C('league', .4), 'sparkle', -15); add(st + C('not', .8), 'thump', -15); break;
        case 'psvlights': add(st, 'cheer', -22); add(st + C('sings', .35), 'whoosh_long', -15); add(st + C('year', .9), 'pop', -15); break;
        case 'osi5': add(st + C('boot', .3), 'sparkle', -15); add(st + C('striker', .5), 'click', -15); add(st + C('inj', .7), 'thump', -14); add(st + C('again', .9), 'pop', -15); break;
        case 'osi7': add(st + .4, 'thump', -15); add(st + C('a8', .1), 'thump', -15); add(st + C('a9', .1), 'thump', -15); add(st + C('word', .85), 'pop', -15); break;
        case 'osi9': add(st + C('win', .3), 'cheer', -22); add(st + C('away', .45), 'sparkle', -15); add(st + C('next', .65), 'thump', -13); add(st + C('counts', .9), 'pop', -15); break;
        case 'osi10': add(st + C('rij', .3), 'pop', -15); add(st + C('why', .55), 'pop', -15); add(st + C('weather', .85), 'whoosh_soft', -15); break;
        case 'osi12': add(st + .2, 'sparkle', -15); add(st + C('nine', .45), 'ding', -15); add(st + C('sun', .85), 'pop', -15); break;
        case 'osi15': add(st, 'cheer', -22); add(st + C('roof', .35), 'pop', -15); add(st + C('cries', .55), 'pop', -15); add(st + C('rain', .9), 'pop', -15); break;
        case 'osi16': add(st, 'thump', -14); add(st + C('next', .5), 'pop', -15); add(st + C('gp', .75), 'pop', -15); break;
        case 'osithing': add(st + C('every', .4), 'thump', -15); add(st + C('bel', .8), 'sparkle', -15); break;
        case 'osikohorta': add(st, 'cheer', -22); add(st + C('slav', .4), 'whoosh_long', -15); add(st + C('any', .85), 'pop', -15); break;
        case 'avl5': add(st + C('one', .4), 'sparkle', -15); add(st + C('table', .6), 'click', -15); add(st + C('rel', .85), 'thump', -14); break;
        case 'avl7': add(st, 'thump', -13); add(st + C('sev', .3), 'pop', -15); add(st + C('worst', .55), 'thump', -14); add(st + C('char', .8), 'pop', -15); break;
        case 'avl9': add(st + C('lose', .3), 'thump', -13); add(st + C('a10', .5), 'heartbeat', -15); add(st + C('win', .7), 'cheer', -22); add(st + C('built', .9), 'pop', -15); break;
        case 'avl12': add(st + C('city', .3), 'whoosh', -15); add(st + C('hund', .5), 'kaching', -16); add(st + C('back', .7), 'pop', -15); add(st + C('doesnt', .95), 'thump', -15); break;
        case 'avl12b': add(st + .2, 'sparkle', -15); add(st + C('gone', .6), 'whoosh', -15); add(st + C('scarf', .85), 'pop', -15); break;
        case 'avl15': add(st, 'cheer', -23); add(st + C('bay', .5), 'heartbeat', -15); add(st + C('win', .7), 'cheer', -22); add(st + C('seen', .9), 'pop', -15); break;
        case 'avl16': add(st + .2, 'heartbeat', -15); add(st + C('out', .45), 'thump', -13); add(st + C('whole', .7), 'pop', -15); add(st + C('right', .9), 'pop', -15); break;
        case 'avlthing': add(st + C('champ', .4), 'sparkle', -15); add(st + C('three', .75), 'thump', -15); break;
        case 'avlholte': add(st, 'cheer', -22); add(st + C('holte', .35), 'whoosh_long', -15); add(st + C('king', .75), 'sparkle', -15); add(st + C('ticket', .9), 'pop', -15); break;
        case 'hjd5': add(st + C('students', .3), 'pop', -15); add(st + C('pub', .45), 'pop', -15); add(st + C('prague', .6), 'ding', -15); add(st + C('explains', .85), 'pop', -15); break;
        case 'hjd7': add(st + C('two', .3), 'ding', -15); add(st + C('born', .55), 'thump', -15); add(st + C('any', .85), 'pop', -15); break;
        case 'hjd8': add(st + .3, 'thump', -15); add(st + C('photo', .45), 'click', -14); add(st + C('sea', .85), 'click', -14); add(st + C('sea', .85) + .2, 'sparkle', -16); break;
        case 'hjd10': add(st + C('tott', .35), 'pop', -15); add(st + C('away', .5), 'thump', -14); add(st + C('forgiven', .7), 'pop', -15); add(st + C('abolished', .88), 'pop', -15); break;
        case 'hjd12': add(st + C('member', .2), 'ding', -15); add(st + C('belongs', .35), 'pop', -15); add(st + C('managers', .5), 'pop', -15); add(st + C('shouting', .85), 'cheer', -24); break;
        case 'hjd14': add(st, 'cheer', -22); add(st + C('flares', .45), 'whoosh_long', -15); add(st + C('harbour', .6), 'pop', -15); add(st + C('imagine', .85), 'pop', -15); break;
        case 'hjd15': add(st, 'cheer', -23); add(st + C('bright', .3), 'sparkle', -15); add(st + C('lose', .55), 'thump', -13); add(st + C('further', .9), 'pop', -15); break;
        case 'hjd16': add(st + C('home', .2), 'thump', -13); add(st + C('town', .55), 'pop', -15); add(st + C('stadium', .85), 'pop', -15); break;
        case 'hjd17': add(st, 'cheer', -23); add(st + C('flag', .25), 'pop', -15); add(st + C('may', .45), 'thump', -13); add(st + C('box', .7), 'pop', -15); add(st + C('other', .88), 'pop', -15); break;
        case 'hjdthing': add(st + C('thousand', .4), 'thump', -15); add(st + C('sell', .8), 'sparkle', -15); break;
        case 'hjdtorcida': add(st, 'cheer', -22); add(st + C('dalmatia', .4), 'whoosh_long', -15); add(st + C('forever', .65), 'sparkle', -15); add(st + C('titles', .9), 'pop', -15); break;
        case 'cdf5': add(st + .2, 'sparkle', -15); add(st + C('only', .3), 'ding', -15); add(st + C('like', .5), 'pop', -15); add(st + C('either', .9), 'pop', -15); break;
        case 'cdf7': add(st, 'cheer', -23); add(st + C('pens', .45), 'heartbeat', -15); add(st + C('lose', .65), 'thump', -13); add(st + C('moral', .88), 'pop', -15); break;
        case 'cdf7b': add(st + C('red', .3), 'whoosh', -15); add(st + C('bluebirds', .5), 'pop', -15); add(st + C('anyway', .75), 'pop', -15); add(st + C('three', .92), 'pop', -15); break;
        case 'cdf8': add(st, 'cheer', -22); add(st + C('premier', .3), 'sparkle', -15); add(st + C('swansea', .55), 'thump', -13); add(st + C('losing', .9), 'pop', -15); break;
        case 'cdf9': add(st + .2, 'thump', -14); add(st + C('beat', .5), 'pop', -15); add(st + C('every', .8), 'pop', -15); break;
        case 'cdf13': add(st, 'cheer', -23); add(st + C('a14', .35), 'thump', -13); add(st + C('yoyo', .6), 'whoosh', -15); add(st + C('waste', .85), 'pop', -15); break;
        case 'cdf19': add(st, 'thump', -13); add(st + C('capital', .45), 'pop', -15); add(st + C('third', .65), 'thump', -15); add(st + C('yoyos', .85), 'whoosh', -15); break;
        case 'cdfthing': add(st + C('cup', .3), 'sparkle', -15); add(st + C('hundred', .5), 'pop', -15); add(st + C('remind', .75), 'pop', -15); break;
        case 'cdfayatollah': add(st, 'cheer', -22); add(st + C('wales', .4), 'whoosh_long', -15); add(st + C('swansea', .9), 'pop', -15); break;
        case 'csk5': add(st + C('liverpool', .3), 'sparkle', -15); add(st + C('champions', .45), 'pop', -15); add(st + C('nineteen', .65), 'ding', -15); add(st + C('week', .85), 'pop', -15); break;
        case 'csk6': add(st + C('bankrupt', .15), 'thump', -13); add(st + C('third', .35), 'thump', -15); add(st + C('village', .55), 'pop', -15); add(st + C('goat', .85), 'pop', -14); break;
        case 'csk7': add(st, 'cheer', -22); add(st + C('third', .3), 'pop', -15); add(st + C('back', .6), 'pop', -15); add(st + C('still', .85), 'thump', -15); break;
        case 'csk9': add(st + C('two', .25), 'pop', -15); add(st + C('court', .5), 'thump', -14); add(st + C('neither', .9), 'pop', -15); break;
        case 'csk10': add(st + C('again', .3), 'thump', -15); add(st + C('three', .55), 'pop', -15); add(st + C('map', .85), 'click', -15); break;
        case 'csk12': add(st + .2, 'thump', -15); add(st + C('a13', .3), 'thump', -15); add(st + C('loser', .6), 'pop', -15); add(st + C('best', .88), 'pop', -15); break;
        case 'csk14': add(st + C('knock', .15), 'thump', -13); add(st + C('soon', .45), 'sparkle', -15); add(st + C('title', .7), 'pop', -15); add(st + C('heard', .9), 'pop', -15); break;
        case 'csk16': add(st, 'cheer', -22); add(st + C('best', .5), 'pop', -15); add(st + C('feb', .85), 'pop', -15); break;
        case 'cskthing': add(st + C('titles', .3), 'sparkle', -15); add(st + C('none', .75), 'thump', -15); break;
        case 'cskarmy': add(st, 'cheer', -22); add(st + C('red', .25), 'whoosh_long', -15); add(st + C('army', .45), 'pop', -15); add(st + C('ludo', .9), 'pop', -15); break;
        case 'bre5': add(st + .2, 'sparkle', -15); add(st + C('pub', .3), 'pop', -15); add(st + C('why', .6), 'pop', -15); add(st + C('after', .85), 'pop', -15); break;
        case 'bre6': add(st + C('lose', .2), 'thump', -13); add(st + C('nine', .65), 'pop', -15); add(st + C('all', .88), 'pop', -15); break;
        case 'bre8': add(st + C('gambler', .15), 'kaching', -16); add(st + C('spread', .35), 'click', -15); add(st + C('witch', .65), 'sparkle', -15); add(st + C('works', .9), 'ding', -15); break;
        case 'bre11': add(st + .15, 'sparkle', -15); add(st + C('nobody', .2), 'thump', -15); add(st + C('fulham', .7), 'thump', -13); add(st + C('saw', .92), 'pop', -15); break;
        case 'bre12': add(st + C('win', .15), 'cheer', -22); add(st + C('seventy', .35), 'sparkle', -15); add(st + C('arsenal', .55), 'ding', -15); add(st + C('cries', .75), 'pop', -15); add(st + C('lit', .95), 'pop', -15); break;
        case 'bre13': add(st + C('ninth', .3), 'ding', -15); add(st + C('stay', .75), 'ding', -15); add(st + C('experts', .92), 'pop', -15); break;
        case 'bre16': add(st + C('tott', .15), 'whoosh', -15); add(st + C('mun', .35), 'whoosh', -15); add(st + C('ars', .55), 'whoosh', -15); add(st + C('shop', .95), 'kaching', -16); break;
        case 'brething': add(st + C('seventy', .35), 'pop', -15); add(st + C('shopping', .8), 'kaching', -16); break;
        case 'brejude': add(st, 'cheer', -22); add(st + C('jude', .2), 'whoosh_long', -15); add(st + C('bees', .45), 'sparkle', -15); add(st + C('buy', .9), 'kaching', -16); break;
        case 'for5': add(st + C('goddess', .2), 'sparkle', -15); add(st + C('table', .4), 'click', -15); add(st + C('second', .6), 'thump', -15); add(st + C('never', .85), 'pop', -15); break;
        case 'for7': add(st + C('five', .3), 'pop', -15); add(st + C('germany', .5), 'ding', -15); add(st + C('petrol', .7), 'pop', -15); add(st + C('first', .9), 'pop', -15); break;
        case 'for8': add(st, 'thump', -15); add(st + C('fourteenth', .35), 'pop', -15); add(st + C('long', .7), 'pop', -15); break;
        case 'for9': add(st, 'cheer', -22); add(st + C('sixteen', .3), 'sparkle', -15); add(st + C('thirty', .8), 'pop', -15); break;
        case 'for9b': add(st + C('roda', .2), 'thump', -15); add(st + C('derby', .45), 'pop', -15); add(st + C('anyway', .7), 'sparkle', -15); add(st + C('kitchen', .9), 'pop', -15); break;
        case 'for10': add(st + C('sold', .2), 'whoosh', -15); add(st + C('second', .4), 'whoosh', -15); add(st + C('stepping', .6), 'pop', -15); add(st + C('everyone', .92), 'pop', -15); break;
        case 'for13': add(st + C('cel', .25), 'cheer', -23); add(st + C('a14', .5), 'thump', -15); add(st + C('cel2', .72), 'cheer', -23); add(st + C('staying', .88), 'pop', -15); break;
        case 'for15': add(st + C('point', .25), 'cheer', -22); add(st + C('frames', .45), 'pop', -15); add(st + C('cup', .65), 'pop', -15); add(st + C('lost', .92), 'thump', -14); break;
        case 'forthing': add(st + C('goddess', .35), 'sparkle', -15); add(st + C('waiting', .8), 'pop', -15); break;
        case 'forsing': add(st, 'cheer', -22); add(st + C('sings', .4), 'whoosh_long', -15); add(st + C('germany', .88), 'pop', -15); break;
        case 'mfc5': add(st + C('one', .15), 'sparkle', -15); add(st + C('hundred', .4), 'ding', -15); add(st + C('forever', .85), 'pop', -15); add(st + C('is', .95), 'thump', -15); break;
        case 'mfc6': add(st, 'cheer', -23); add(st + C('comebacks', .3), 'sparkle', -15); add(st + C('four', .7), 'thump', -13); add(st + C('speak', .9), 'pop', -15); break;
        case 'mfc7': add(st + C('finals', .25), 'thump', -15); add(st + C('relegated', .45), 'thump', -14); add(st + C('flu', .75), 'pop', -15); add(st + C('headache', .9), 'pop', -15); break;
        case 'mfc10': add(st, 'cheer', -22); add(st + C('rel', .45), 'thump', -13); add(st + C('shirt', .85), 'pop', -15); break;
        case 'mfc12': add(st + .2, 'thump', -14); add(st + C('a13', .3), 'click', -15); add(st + C('best', .7), 'pop', -15); add(st + C('convince', .92), 'pop', -15); break;
        case 'mfc16': add(st + C('united', .2), 'cheer', -22); add(st + C('tottenham', .45), 'cheer', -23); add(st + C('hotel', .6), 'ding', -15); add(st + C('chelsea', .8), 'thump', -13); add(st + C('cancels', .95), 'pop', -15); break;
        case 'mfc17': add(st + C('lose', .2), 'thump', -13); add(st + C('next', .6), 'pop', -15); add(st + C('gp', .8), 'pop', -15); break;
        case 'mfcthing': add(st + C('trophy', .4), 'sparkle', -15); add(st + C('another', .7), 'pop', -15); break;
        case 'mfcbridge': add(st, 'cheer', -23); add(st + C('transporter', .3), 'whoosh_long', -15); add(st + C('parmo', .7), 'pop', -15); add(st + C('reliable', .92), 'pop', -15); break;
        case 'cov5': add(st + C('wembley', .4), 'sparkle', -15); add(st + C('else', .55), 'pop', -15); add(st + C('again', .85), 'pop', -15); break;
        case 'cov8': add(st + C('rent', .2), 'thump', -15); add(st + C('north', .4), 'pop', -15); add(st + C('away', .7), 'pop', -15); add(st + C('every', .9), 'pop', -15); break;
        case 'cov12': add(st, 'thump', -13); add(st + C('wembley', .35), 'cheer', -22); add(st + C('nobody', .65), 'pop', -15); add(st + C('dvd', .85), 'pop', -15); break;
        case 'cov14': add(st + C('brum', .35), 'whoosh', -15); add(st + C('holiday', .6), 'pop', -15); add(st + C('two', .9), 'pop', -15); break;
        case 'cov15': add(st, 'cheer', -23); add(st + C('calc', .3), 'click', -14); add(st + C('fans', .55), 'thump', -15); add(st + C('calc2', .9), 'click', -14); break;
        case 'cov18': add(st, 'cheer', -23); add(st + C('pens', .45), 'heartbeat', -15); add(st + C('lose', .65), 'thump', -13); add(st + C('luton', .9), 'pop', -15); break;
        case 'cov18b': add(st + C('three', .25), 'cheer', -22); add(st + C('winner', .4), 'cheer', -21); add(st + C('var', .5), 'heartbeat', -14); add(st + C('offside', .6), 'thump', -13); add(st + C('toenail', .72), 'pop', -15); add(st + C('pens', .85), 'thump', -15); break;
        case 'covthing': add(st + C('three', .35), 'pop', -15); add(st + C('three', .35) + .2, 'pop', -15); add(st + C('three', .35) + .4, 'pop', -15); add(st + C('home', .8), 'sparkle', -15); break;
        case 'covsong': add(st, 'cheer', -22); add(st + C('sky', .2), 'whoosh_long', -15); add(st + C('godiva', .7), 'pop', -15); add(st + C('cabinet', .92), 'pop', -15); break;
        case 'lud5': add(st + C('four', .3), 'ding', -15); add(st + C('nobody', .6), 'thump', -15); add(st + C('believes', .88), 'pop', -15); break;
        case 'lud5b': add(st + C('sent', .25), 'thump', -13); add(st + C('gloves', .5), 'heartbeat', -15); add(st + C('saves', .7), 'cheer', -21); add(st + C('moon', .9), 'pop', -15); break;
        case 'lud6': add(st + C('small', .2), 'pop', -15); add(st + C('sofia', .4), 'pop', -15); add(st + C('four', .6), 'whoosh', -15); add(st + C('more', .85), 'pop', -15); break;
        case 'lud7': add(st + C('two', .3), 'cheer', -22); add(st + C('lose', .6), 'thump', -13); add(st + C('scared', .88), 'pop', -15); break;
        case 'lud8': add(st + C('again', .25), 'pop', -15); add(st + C('celebrate', .55), 'pop', -15); add(st + C('calendar', .85), 'ding', -15); break;
        case 'lud10': add(st, 'cheer', -23); add(st + C('sacked', .2), 'thump', -14); add(st + C('new', .4), 'cheer', -24); add(st + C('sacked2', .6), 'thump', -14); add(st + C('beautiful', .85), 'sparkle', -15); break;
        case 'lud12': add(st + C('csk', .3), 'pop', -15); add(st + C('lev', .5), 'pop', -15); add(st + C('gp', .8), 'ding', -15); break;
        case 'lud14': add(st, 'cheer', -23); add(st + C('watch', .55), 'pop', -15); add(st + C('puzzle', .85), 'pop', -15); break;
        case 'lud16': add(st + C('out', .3), 'thump', -13); add(st + C('fourteen', .6), 'pop', -15); add(st + C('map', .9), 'pop', -15); break;
        case 'ludthing': add(st + C('every', .4), 'sparkle', -15); add(st + C('deserved', .8), 'pop', -15); break;
        case 'ludeagles': add(st, 'cheer', -22); add(st + C('razgrad', .3), 'whoosh_long', -15); add(st + C('every', .7), 'ding', -15); add(st + C('boring', .92), 'pop', -15); break;
        case 'jag5': add(st + C('ninety', .35), 'thump', -15); add(st + C('normal', .6), 'pop', -15); add(st + C('yes', .88), 'pop', -15); break;
        case 'jag8': add(st, 'thump', -15); add(st + C('a9', .4), 'thump', -15); add(st + C('silver', .7), 'sparkle', -15); add(st + C('matches', .9), 'pop', -15); break;
        case 'jag10': add(st, 'heartbeat', -15); add(st + C('score', .4), 'thump', -13); add(st + C('stares', .7), 'pop', -16); add(st + C('cleaners', .9), 'pop', -15); break;
        case 'jag11': add(st + C('where', .25), 'pop', -15); add(st + C('east', .45), 'pop', -15); add(st + C('what', .7), 'pop', -15); add(st + C('everything', .88), 'ding', -15); break;
        case 'jag12': add(st + C('bison', .25), 'thump', -15); add(st + C('famous', .55), 'pop', -15); add(st + C('trophies', .9), 'pop', -15); break;
        case 'jag15': add(st, 'cheer', -21); add(st + C('hundred', .3), 'sparkle', -15); add(st + C('die', .7), 'pop', -15); add(st + C('roof', .92), 'pop', -15); break;
        case 'jag15b': add(st, 'cheer', -23); add(st + C('arctic', .35), 'whoosh', -15); add(st + C('lose', .6), 'thump', -13); add(st + C('sun', .9), 'pop', -15); break;
        case 'jag16': add(st, 'cheer', -23); add(st + C('betis', .35), 'heartbeat', -15); add(st + C('out', .5), 'thump', -13); add(st + C('seville', .75), 'whoosh', -15); add(st + C('angrily', .92), 'pop', -15); break;
        case 'jagthing': add(st + C('laughed', .35), 'pop', -15); add(st + C('glorious', .75), 'sparkle', -15); break;
        case 'jagbison': add(st, 'cheer', -22); add(st + C('pride', .4), 'whoosh_long', -15); add(st + C('bison', .88), 'pop', -15); break;
        case 'ful5': add(st + C('river', .2), 'sparkle', -16); add(st + C('trophies', .55), 'pop', -15); add(st + C('small', .92), 'pop', -15); break;
        case 'ful6': add(st + C('juve', .2), 'cheer', -22); add(st + C('atletico', .45), 'heartbeat', -15); add(st + C('lose', .65), 'thump', -13); add(st + C('back', .82), 'pop', -15); add(st + C('waiting', .95), 'pop', -15); break;
        case 'ful7': add(st + C('statue', .15), 'sparkle', -15); add(st + C('one', .45), 'pop', -15); add(st + C('nostatue', .92), 'thump', -15); break;
        case 'ful10': add(st + C('three', .15), 'pop', -15); add(st + C('three', .15) + .3, 'pop', -15); add(st + C('three', .15) + .6, 'pop', -15); add(st + C('cheese', .45), 'ding', -15); add(st + C('relegated', .7), 'thump', -14); add(st + C('help', .92), 'pop', -15); break;
        case 'ful14': add(st, 'cheer', -23); add(st + C('a15', .25), 'thump', -15); add(st + C('a16', .45), 'cheer', -23); add(st + C('a17', .62), 'thump', -15); add(st + C('return', .9), 'pop', -15); break;
        case 'ful18': add(st, 'cheer', -22); add(st + C('neutral', .4), 'pop', -15); add(st + C('mum', .6), 'pop', -15); add(st + C('heart', .9), 'pop', -15); break;
        case 'ful20': add(st, 'cheer', -23); add(st + C('five', .45), 'pop', -15); add(st + C('signing', .85), 'ding', -15); break;
        case 'fulthing': add(st + C('oldest', .35), 'sparkle', -15); add(st + C('single', .8), 'thump', -15); break;
        case 'fulthames': add(st, 'cheer', -23); add(st + C('beautiful', .55), 'sparkle', -15); add(st + C('shame', .75), 'pop', -15); add(st + C('what', .92), 'pop', -15); break;
        case 'zwo5': add(st + C('name', .35), 'pop', -15); add(st + C('back', .5), 'pop', -15); add(st + C('called', .7), 'pop', -15); add(st + C('depends', .88), 'ding', -15); break;
        case 'zwo6': add(st + C('coins', .45), 'kaching', -16); add(st + C('wallet', .75), 'pop', -15); add(st + C('changed', .92), 'pop', -15); break;
        case 'zwo8': add(st, 'heartbeat', -15); add(st + C('fireworks', .35), 'thump', -14); add(st + C('fiveone', .7), 'cheer', -21); add(st + C('cries', .88), 'pop', -15); break;
        case 'zwo8b': add(st, 'heartbeat', -16); add(st + C('again', .45), 'cheer', -22); add(st + C('tshirt', .7), 'pop', -15); break;
        case 'zwo8c': add(st, 'cheer', -23); add(st + C('lose', .45), 'thump', -13); add(st + C('tshirt', .7), 'pop', -15); add(st + C('bed', .9), 'pop', -15); break;
        case 'zwo12': add(st + C('watches', .25), 'pop', -15); add(st + C('leave', .55), 'kaching', -16); add(st + C('window', .9), 'ding', -15); break;
        case 'zwo16': add(st, 'thump', -15); add(st + C('a17', .3), 'cheer', -22); add(st + C('coins', .88), 'kaching', -16); break;
        case 'zwothing': add(st + C('twice', .35), 'sparkle', -15); add(st + C('remembers', .85), 'thump', -15); break;
        case 'zwosing': add(st, 'cheer', -22); add(st + C('fourteen', .4), 'sparkle', -15); add(st + C('buy', .9), 'pop', -15); break;
        case 'her5': add(st + C('thirtyone', .45), 'sparkle', -15); add(st + C('there', .65), 'pop', -15); add(st + C('dad', .9), 'pop', -15); break;
        case 'her7': add(st + C('seats', .25), 'whoosh', -16); add(st + C('tuesday', .5), 'pop', -15); add(st + C('crisps', .9), 'click', -12); break;
        case 'her8': add(st, 'cheer', -24); add(st + C('final', .2), 'sparkle', -15); add(st + C('watch', .55), 'pop', -15); add(st + C('renting', .85), 'ding', -15); break;
        case 'her10': add(st, 'thump', -15); add(st + C('a11', .3), 'cheer', -23); add(st + C('a12', .55), 'thump', -15); add(st + C('pencil', .88), 'pop', -15); break;
        case 'her19': add(st + C('million', .15), 'kaching', -15); add(st + C('big', .35), 'cheer', -23); add(st + C('players', .55), 'pop', -15); add(st + C('facebook', .88), 'ding', -15); break;
        case 'her23': add(st + C('money', .1), 'whoosh', -15); add(st + C('investor', .3), 'whoosh_soft', -15); add(st + C('relegated', .6), 'thump', -13); add(st + C('elversberg', .9), 'pop', -15); break;
        case 'herunion': add(st + C('laugh', .3), 'pop', -15); add(st + C('champions', .55), 'sparkle', -15); add(st + C('flat', .9), 'thump', -15); break;
        case 'herthing': add(st + C('biggest', .35), 'sparkle', -15); add(st + C('union', .8), 'pop', -15); break;
        case 'hersing': add(st, 'cheer', -22); add(st + C('nur', .35), 'whoosh_long', -15); add(st + C('binoculars', .9), 'pop', -15); break;
        case 'gebuff': add(st + C('buff', .6), 'sparkle', -14); break;
        case 'imate': add(st + .1, 'whoosh_soft', -20); add(st + C('follow', .75) + .1, 'pop', -14); break;
      }
    });
    return ev.sort((a, b) => a.t - b.t);
  }

  function updateOverlay(s, lt, d) {
    const sh = s.sh;
    if (s._tag) { const k = eb(P(lt, .05, .4)); s._tag.style.transform = `scale(${k})`; s._tag.style.opacity = clamp(k); }
    if (s._title) {
      const t0 = sh.titleAt ? cue(sh.titleAt, .7) : (sh.titleFast ? -.25 : 0);
      if (sh.titleAt && s._cap) s._cap.style.opacity = lt < t0 ? 1 : 0;
      s._tl.forEach((e, i) => { const st = t0 + .1 + i * .22, q = eo(P(lt, st, st + .22)); e.style.opacity = clamp(q * 3); e.style.transform = `scale(${lerp(2.2, 1, q)}) rotate(${(1 - q) * -6}deg)`; });
      if (s._sub) s._sub.style.opacity = P(lt, d * .55, d * .55 + .3);
      if (s._follow) { const k = eb(P(lt, .9, 1.3)); s._follow.style.transform = `scale(${k * (1 + .05 * Math.sin(lt * 8))})`; s._follow.style.opacity = clamp(k); }
    }
    if (s._cnt) {
      s._cntL.style.opacity = P(lt, d * .28, d * .28 + .3);
      const v = P(lt, d * .52, d * .73), k = eo(v);
      const B = BET(), val = v <= 0 ? 0 : Math.round(lerp(B.stake, B.stake * B.mult, k * k));
      s._cntN.textContent = B.cur + val.toLocaleString('en-US');
      s._cntN.style.opacity = P(lt, d * .5, d * .53);
      const pop = P(lt, d * .73, d * .81); s._cntN.style.transform = `scale(${1 + Math.sin(pop * Math.PI) * .25})`;
      if (s._cap) s._cap.style.opacity = lt < d * .5 ? 1 : 0;
    }
    if (s._ph) {
      const f = lt / d, k = eb(P(f, .1, .2)), out = P(f, .9, .95);
      s._ph.style.transform = `scale(${k * (1 - out)}) rotate(${Math.sin(lt * 40) * (f < .25 ? 2 : 0)}deg)`;
      s._ph.style.opacity = clamp(k) * (1 - out);
      const n = s._ph.querySelector('.n'), y = s._ph.querySelector('.y');
      const press = P(f, .86, .9); n.style.transform = `scale(${1 + Math.sin(press * Math.PI) * .2})`; n.style.boxShadow = press > 0 ? '0 0 0 10px #ffd400' : 'none';
      y.style.opacity = f > .86 ? .35 : 1;
    }
    if (s._cap) {
      let idx = 0; s._chunks.forEach((ch, i) => { if (lt >= ch[0].t - .05) idx = i; });
      if (idx !== s._active) { s._active = idx; s._cap.innerHTML = ''; s._spans = s._chunks[idx].map(t => { const e = el('span', null, esc(t.w), s._cap); e._t = t.t; return e; }); }
      const ch = s._chunks[idx]; const pop = eb(P(lt, ch[0].t - .05, ch[0].t + .12));
      s._cap.style.transform = `scale(${lerp(.75, 1, pop)})`;
      s._spans.forEach((e, i) => { const next = s._spans[i + 1] ? s._spans[i + 1]._t : Infinity; const on = lt >= e._t && lt < next; e.classList.toggle('on', on); e.style.transform = `scale(${on ? 1.1 : 1}) rotate(${on ? -2 : 0}deg)`; });
    }
  }

  // resolve the active cut of a multi-cut shot
  function cutStart(s, c) {
    if (typeof c.at === 'number') return c.at * s.duration;
    const [n, df, off] = c.at; return (s.cues && s.cues[n] != null ? s.cues[n] : df * s.duration) + (off || 0);
  }
  function activeCut(s, lt) {
    const cs = s.sh.cuts; let k = 0;
    for (let i = 0; i < cs.length; i++) if (lt >= cutStart(s, cs[i])) k = i;
    const t0 = cutStart(s, cs[k]), t1 = k + 1 < cs.length ? cutStart(s, cs[k + 1]) : s.duration;
    return { cut: cs[k], t0, t1, k };
  }
  const setOf = (s, which) => s.sh.cuts ? s.sh.cuts[which === 'first' ? 0 : s.sh.cuts.length - 1].set : s.sh.set;

  let TNOW = 0;
  window.frame = function (t) {
    TNOW = t;
    let idx = spec.scenes.findIndex(s => t < s._end); if (idx < 0) idx = spec.scenes.length - 1;
    const s = spec.scenes[idx], lt = t - s._start, d = s.duration;
    CUR = s;
    let sh = s.sh, clt = lt, cd = d, cutK = 0;
    if (sh.cuts) {
      const ac = activeCut(s, lt); cutK = ac.k;
      sh = Object.assign({}, s.sh, ac.cut); clt = lt - ac.t0; cd = Math.max(.1, ac.t1 - ac.t0);
      if (typeof sh.acts === 'function') sh.acts = sh.acts();
      if (typeof sh.ball === 'function') sh.ball = sh.ball();
    }
    spec.scenes.forEach((x, i) => { x._ov.style.display = i === idx ? 'block' : 'none'; });
    const prev = spec.scenes[idx - 1], next = spec.scenes[idx + 1];
    let cam = camAt(sh.cam, clt, cd);
    if (spec.punch && s.cues) { let last = -9; for (const k in s.cues) { const ct = s.cues[k]; if (ct <= lt && ct > last) last = ct; } if (s.wordTimes && s.wordTimes[0] != null && lt < .25) last = 0; const k = 1 - P(lt - last, 0, .35); if (k > 0) cam = Object.assign({}, cam, { z: cam.z * (1 + .07 * eo(k)) }); }
    const shake = sh.shake ? Math.max(0, 1 - clt / 1.5) * 14 : 0;
    const br = sh.bright != null ? sh.bright : 1;
    const pbr = !sh.cuts && prev && prev.sh.set === sh.set ? (prev.sh.bright != null ? prev.sh.bright : 1) : br;
    const conf = sh.conf ? (sh.conf < 1 ? P(lt, sh.conf * d, sh.conf * d + .4) : 1) : 0;
    { const f = sh.sepia ? 'sepia(.85) saturate(.75) contrast(1.05)' : ''; document.getElementById('gl').style.filter = f; cv.style.filter = f; }
    World3D.frame(t, { x: cam.x, y: cam.y, z: cam.z }, sh.set, { bright: lerp(pbr, br, eio(P(lt, 0, .8))), conf, crowd: conf ? 9 : 2, crowdAmp: conf ? 3 : 1 });
    // 2D
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    if (sh.flat) sh.flat(t, lt, d);
    ctx.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z + Math.sin(t * 50) * shake, H / 2 - cam.y * cam.z + Math.cos(t * 43) * shake);
    const toF = k => typeof k[0] === 'string' ? [cue(k[0], k[1]) / d, k[2]] : k;
    const states = {}, castX = {};
    if (typeof sh.acts === 'function') sh = Object.assign({}, sh, { acts: sh.acts() });
    if (typeof sh.ball === 'function') sh = Object.assign({}, sh, { ball: sh.ball() });
    for (const name in sh.cast) states[name] = Puppet.stateAt(((sh.acts || {})[name] || [[0, {}]]).map(toF), lt, d);
    if (sh.move) for (const n in sh.move) {
      const ks = sh.move[n].map(k => typeof k[0] === 'string' ? [cue(k[0], k[1]) / d, k[2]] : k);
      let x = ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (lt / d >= ks[i][0]) x = lerp(ks[i][1], ks[i + 1][1], eio(P(lt / d, ks[i][0], ks[i + 1][0])));
      castX[n] = x;
    }
    CASTX = castX;
    if (sh.propFix) for (const n in sh.propFix) for (const [f, pr] of sh.propFix[n]) if (lt >= f * d) states[n].propL = pr;
    const drawC = name => { if (!sh.cast[name]) return; const c = Object.assign({}, CH[name], sh.cast[name], { y: sh.cast[name].y || GROUND }, castX[name] != null ? { x: castX[name] } : {});
      if (sh.looks && sh.looks[name]) for (const [n, df, ov] of sh.looks[name]) if (n === null || lt >= cue(n, df)) Object.assign(c, ov || FANKIT());
      if (name === 'finn' && s.shot !== 'fanhook') Object.assign(c, FANKIT()); if (sh.postLooks && sh.postLooks[name]) for (const [n, df, ov] of sh.postLooks[name]) if (lt >= cue(n, df)) Object.assign(c, ov); Puppet.draw(ctx, c, states[name], t); };
    if (sh.draw) {
      sh.draw(s, lt, d, t);
    } else if (sh.set === 'flat') {
      if (sh.back) sh.back(lt, t);
      const order = sh.castOrder || Object.keys(sh.cast || {});
      order.forEach(n => { if (sh.hideCast && sh.hideCast[n] && lt / d >= sh.hideCast[n][0] && lt / d < sh.hideCast[n][1]) return; const c = sh.cast[n]; if (c && c.y) { const keep = GROUND; } drawC(n); });
      if (sh.ball) { const b = ballPos(sh.ball, lt); drawBall(b.x, b.y, b.moving ? t : 0); }
      if (sh.front) sh.front(lt, t);
      if (s.guest) {
        // guest cameo requested by a viewer: own character + name tag
        const g = s.guest, gx = g.move ? lerp(g.move[0], g.move[1], eio(P(lt / d, g.move[2] || 0, g.move[3] || 1))) : g.x;
        const gc = Object.assign({}, CH[g.char || 'aaron'], { x: gx, y: g.y || GROUND, scale: g.scale || .95 });
        Puppet.draw(ctx, gc, Puppet.stateAt((g.acts || [[0, {}]]).map(toF), lt, d), t);
        const k = eb(P(lt, g.tagAt || .1, (g.tagAt || .1) + .35));
        pill(gx, (g.y || GROUND) - 553 * (g.scale || .95) - 70, g.tag || 'AARON · HELPER COACH', k, '#034694', '#fff', 30);
      }
      if (sh.extra) sh.extra(lt, t);
    } else if (sh.set === 'street') {
      Object.keys(sh.cast || {}).forEach(drawC);
      if (sh.draw2) sh.draw2(s, lt, d, t);
    } else if (sh.set === 'studio' && sh.draw2) {
      if (sh.set === 'studio' && s.shot === 'pexhibit') sh.draw2(s, lt, d, t);
      Object.keys(sh.cast || {}).forEach(drawC);
      if (s.shot !== 'pexhibit') sh.draw2(s, lt, d, t);
    } else if (sh.set === 'studio') {
      const after = sh.afterFence || [];
      Object.keys(sh.cast || {}).filter(n => !after.includes(n)).forEach(drawC);
      if (sh.front === 'fence' && (!sh.frontFrom || lt >= cue(sh.frontFrom[0], sh.frontFrom[1]))) fence();
      after.forEach(drawC);
      if (sh.label && sh.frontFrom && lt >= cue(sh.frontFrom[0], sh.frontFrom[1])) { const k = eb(P(lt, cue(sh.frontFrom[0], sh.frontFrom[1]), cue(sh.frontFrom[0], sh.frontFrom[1]) + .4)); ctx.save(); ctx.translate(0, 760); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-290, -50, 580, 100, 14); ctx.fillStyle = '#1c2238'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#e0b84a'; ctx.stroke(); txt(sh.label, 0, 4, 44, '#fff', 900); ctx.restore(); }
    } else if (sh.set === 'pitch') {
      // the whole goal sits behind the players so nobody walks "through" a post
      drawGoalBack();
      drawGoalFront();
      Object.keys(sh.cast).forEach(drawC);
      if (sh.front === 'dugout') drawDugout();
      if (sh.ball) { const b = ballPos(sh.ball, lt); drawBall(b.x, b.y, b.moving ? t : 0); }
      if (sh.extra) sh.extra(lt, t);
      const sc = typeof sh.score === 'function' ? sh.score(lt) : sh.score, lb = typeof sh.label === 'function' ? sh.label(lt) : sh.label;
      if (sc) scoreboard(sc, lb);
    } else if (sh.set === 'stands') {
      Object.keys(sh.cast).forEach(drawC);
      drawRailing();
      if (sh.extraTop) sh.extraTop(clt, t);
      if (sh.notesFrom && lt > cue(sh.notesFrom, .5)) musicNotes(t, Object.keys(sh.cast).map(n => sh.cast[n].x));
    } else if (sh.set === 'bookies') {
      drawBookiesBack(t, Object.assign({ lt: lt / d }, sh.fx || {}));
      drawC('bookie'); drawCounter();
      ['hero', 'mike', 'jay'].forEach(drawC);
    } else {
      drawTV(t, sh.card === 'off' ? 'blank' : sh.card, lt, d);
      drawSofa();
      if (sh.bus) drawBus(t);
      ['mike', 'jay', 'hero'].forEach(drawC);
      if (sh.extraRoom) sh.extraRoom(lt, t);
      if (sh.notesFrom && lt > cue(sh.notesFrom, .5)) musicNotes(t, Object.keys(sh.cast).map(n => sh.cast[n].x));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const rain = sh.rain != null ? (sh.rain > 0 ? P(lt, sh.rain * d, sh.rain * d + .3) : 1) : 0;
    moneyRain(t, rain);
    if (sh.flash) { const a = .85 * (1 - P(clt, 0, .3)); if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); } }
    // hard cut inside a shot: tiny white blink
    if (s.sh.cuts && cutK > 0 && clt < .08) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, W, H); }
    // iris wipe between sets
    let iris = 1;
    if (next && setOf(next, 'first') !== setOf(s, 'last')) iris = Math.min(iris, 1 - eio(P(lt, d - .3, d)));
    if (prev && setOf(prev, 'last') !== setOf(s, 'first')) iris = Math.min(iris, eio(P(lt, 0, .3)));
    if (iris < 1) {
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * .55, Math.max(1, iris * 1250), 0, Math.PI * 2, true);
      ctx.fillStyle = OUT; ctx.fill('evenodd');
    }
    updateOverlay(s, lt, d);
  };
})();
