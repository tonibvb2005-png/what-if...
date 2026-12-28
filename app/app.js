{
const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const PATHS = { musik: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>', heute: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>', lesen: '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',
  wege: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"/>', gebete: '<path d="M12 3v18M6.5 8.5h11"/>', merken: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  fragen: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M10 9a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9M12 13.6v.1"/>', send: '<path d="M12 19V5M6 11l6-6 6 6"/>', stop: '<path d="M7 7h10v10H7z"/>',
  ton: '<path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5v14l11-7z"/>', zu: '<path d="m6 6 12 12M18 6 6 18"/>', noten: '<circle cx="7" cy="18" r="2.6"/><circle cx="17" cy="16" r="2.6"/><path d="M9.6 18V6l10-2v12"/>',
  back: '<path d="m15 5-7 7 7 7"/>', go: '<path d="m9 5 7 7-7 7"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', dice: '<path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3"/>', check: '<path d="m5 13 4 4L19 7"/>', search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/>', size: '<path d="M3 18 8 6l5 12M5 14h6M15 18l3-7 3 7M16 16h4"/>' };
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;

// ---------- Bibel ----------
const BOOKS = new Map(BOOK_GROUPS.flatMap(t => t[1].flatMap(g => g[1])).map(b => [b[0], b])), ORDER = [...BOOKS.keys()], cache = {};
const load = code => cache[code] ||= fetch(`data/bible/${BOOKS.get(code)[1]}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete cache[code]; throw e; });
// Psalmen: heutige Zählung zuerst, Vulgata-Zählung des Textes in Klammern
const psalm = c => c <= 8 || c >= 148 ? `${c}` : c === 9 ? '9–10 (9)' : c === 113 ? '114–115 (113)' : c === 114 || c === 115 ? `116 (${c})` : c >= 146 ? `147 (${c})` : `${c + 1} (${c})`;
const chap = (b, c) => b === 'Ps' ? `Psalm ${psalm(c)}` : `${BOOKS.get(b)[3]} ${c}`;
const refName = (b, c, v, z) => `${chap(b, c)}, ${v}${z && z !== v ? '–' + z : ''}`;
const parse = s => { const [, b, c, v, z] = s.match(/^(.+) (\d+)(?:,(\d+)(?:-(\d+))?)?$/); return { b, c: +c, v: v ? +v : 0, z: z ? +z : v ? +v : 0 }; };
let VERSES = null; const versesReady = fetch('data/verses.json').then(r => r.json()).then(v => VERSES = v);

// ---------- Rosettenfenster in der Farbe des Kirchenjahres ----------
const GLASS = { grün: ['#1f8a4c', '#5cc27a', '#0f5e3a'], violett: ['#7a37a8', '#b06fd8', '#4d1f78'], weiß: ['#f3c64a', '#fff0bd', '#d8951c'], rot: ['#c81e3f', '#f0637a', '#8a0f2c'], rosa: ['#e07aa6', '#f7b5cf', '#b54a7c'] };
function rose(color, evening) {
  const A = GLASS[color], B = ['#2450c8', '#4f86ee', '#173a96'], R = ['#b3173f', '#dd4664', '#861030'], p = (r, a) => [r * Math.sin(a), -r * Math.cos(a)].map(x => x.toFixed(1)).join(' ');
  let s = ''; const T = Math.PI * 2;
  const ring = (n, r0, r1, set, off = 0) => { for (let i = 0; i < n; i++) { const a = T * (i + off) / n, b = T * (i + 1 + off) / n; s += `<path d="M${p(r0, a)}L${p(r1, a)}A${r1} ${r1} 0 0 1 ${p(r1, b)}L${p(r0, b)}A${r0} ${r0} 0 0 0 ${p(r0, a)}" fill="${set[i % set.length]}"/>`; } };
  const petals = (n, r0, r1, w, set, off = 0) => { for (let i = 0; i < n; i++) { const a = T * (i + off) / n, m = r0 + (r1 - r0) * .68; s += `<path d="M${p(r0, a)}C${p(m, a - w)} ${p(r1, a - w)} ${p(r1, a)}C${p(r1, a + w)} ${p(m, a + w)} ${p(r0, a)}" fill="${set[i % set.length]}"/><path d="M${p(r0 + 5, a)}L${p(r1, a)}" stroke-width=".7"/>`; } };
  const discs = (n, r, q, set, off = 0) => { for (let i = 0; i < n; i++) { const [x, y] = p(r, T * (i + off) / n).split(' '); s += `<circle cx="${x}" cy="${y}" r="${q}" fill="${set[i % set.length]}"/><path d="M${x - q} ${y}h${2 * q}M${x} ${y - q}v${2 * q}" stroke-width=".6"/>`; } };
  ring(48, 86, 97, [B[2], R[0], B[0], A[0]]); ring(24, 52, 86, [B[0], B[2]]); discs(12, 75, 8.6, [A[0], R[1]], .5); petals(12, 34, 84, .2, [A[0], A[1]]);
  ring(24, 30, 36, [R[0], B[1]]); ring(12, 12, 30, [B[2], B[0]], .5); petals(12, 11, 30, .23, [R[0], A[1]]); s += `<circle r="11.5" fill="${A[1]}"/><path d="M0-8V8M-5.5-2.5h11" stroke-width="2.6"/>`;
  return `<svg class="rose" viewBox="-104 -104 208 208" aria-hidden="true"><defs><radialGradient id="glow"><stop offset="0" stop-color="${evening ? '#ffb060' : '#fffbe0'}" stop-opacity="${evening ? .35 : .6}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#050a24" stop-opacity="${evening ? .62 : .3}"/></radialGradient></defs><circle r="103" fill="#2d3a72"/><circle r="99.5" fill="#060a1e"/><g stroke="#060a1e" stroke-width="1.7" stroke-linejoin="round">${s}</g><circle r="98" fill="url(#glow)"/></svg>`;
}
const beams = color => { const A = GLASS[color]; return `<svg class="beams" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${[A[1], '#4f86ee', '#dd4664'].map((c, i) => `<linearGradient id="b${i}" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}</defs><path d="M30 20 44 20 30 100-4 100z" fill="url(#b1)"/><path d="M44 20h12l10 80H34z" fill="url(#b0)"/><path d="M56 20h14l34 80H70z" fill="url(#b2)"/></svg>`; };
const pane = c => `<svg class="pane" viewBox="0 0 52 66" aria-hidden="true"><path d="M2 64V26C2 14 14 5 26 2c12 3 24 12 24 24v38z" fill="var(--${c})"/><path d="M26 2v62M2 28h48M2 46h48M2 28 26 8l24 20M2 64l24-18 24 18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><circle cx="26" cy="28" r="8" fill="#fff" fill-opacity=".85"/></svg>`;

// ---------- Bilder: Gemälde aus freien Museumssammlungen ----------
const img = k => `<img src="bilder/${k}.jpg" alt="" loading="lazy" decoding="async">`;
const tile = (k, title, sub, attr, bar) => `<button class="tile" ${attr}>${img(k)}<span class="cap"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}${bar == null ? '' : `<span class="bar"><i style="width:${bar}%"></i></span>`}</span></button>`;
const banner = (k, title, sub = '') => `<div class="banner">${img(k)}<div class="cap"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
const credit = k => `<p class="soft small credit">Bild: ${PICS[k][0]}, ${PICS[k][1]}</p>`;
const bigCard = (k, small, title, sub, btn, attr) => `<button class="tile wide" ${attr}>${img(k)}<span class="cap"><span>${small}</span><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}<span class="btn">${btn}</span></span></button>`;
const GROUP_PICS = ['mose', 'koenige', 'weisheit', 'propheten', 'evangelium', 'paulus', 'offenbarung'], GROUPS = BOOK_GROUPS.flatMap(t => t[1]);
const groupPic = b => GROUP_PICS[GROUPS.findIndex(g => g[1].some(x => x[0] === b))];
const PLAN_PICS = { start: 'evangelium', story: 'noah', trost: 'petrus', psalm: 'mond', nt: 'offenbarung' };
const MUSIC_PICS = ['noah', 'taufe', 'feld', 'mond', 'gebet', 'musik', 'krippe', 'kreuz'], PRAYER_PICS = ['gebet', 'feld', 'verkuendigung', 'taufe', 'petrus', 'kreuz'];

// ---------- Die Bibel von vorne bis hinten ----------
const CHAPTERS = [...BOOKS.values()].reduce((a, b) => a + b[2], 0), pos = () => store.get('s:pos') || 'Gen 1';
const readIn = b => Array.from({ length: BOOKS.get(b)[2] }, (_, i) => +!!store.get(`c:${b} ${i + 1}`)).reduce((a, x) => a + x, 0), readAll = () => ORDER.reduce((a, b) => a + readIn(b), 0);
const nextOf = (b, c) => c < BOOKS.get(b)[2] ? [b, c + 1] : ORDER[ORDER.indexOf(b) + 1] ? [ORDER[ORDER.indexOf(b) + 1], 1] : null;
const prevOf = (b, c) => c > 1 ? [b, c - 1] : ORDER.indexOf(b) > 0 ? [ORDER[ORDER.indexOf(b) - 1], BOOKS.get(ORDER[ORDER.indexOf(b) - 1])[2]] : null;
function markRead(ref) { store.set('c:' + ref, 1); if (ref === pos()) { const r = parse(ref), n = nextOf(r.b, r.c); if (n) store.set('s:pos', n.join(' ')); if (store.get('s:pos')) store.set('s:plan', 'bibel'); } }
const bibleCard = () => { const r = parse(pos()), n = readAll(); return bigCard(groupPic(r.b), `Von vorne bis hinten, ${n} von ${CHAPTERS} Kapiteln`, chap(r.b, r.c), '', n ? 'Weiterlesen' : 'Beginnen', 'data-do="bibel"'); };

// ---------- Fortschritt ----------
const steps = p => p.steps.map((_, i) => store.get(`d:${p.id}:${i}`) != null);
const nextStep = p => { const i = steps(p).indexOf(false); return i < 0 ? p.steps.length - 1 : i; };
const count = p => steps(p).filter(Boolean).length;
const refLabel = s => { const l = s.split(';').map(parse); return l.length > 6 ? '' : l.map(r => r.v ? refName(r.b, r.c, r.v, r.z) : chap(r.b, r.c)).join(' · '); };

// ---------- Ansichten ----------
let view = { n: 'heute' }, trail = [], pick = null, tst = 'nt', drawn = 0;
const TABS = [['heute', 'Heute'], ['wege', 'Guide'], ['lesen', 'Bibel'], ['fragen', 'Fragen'], ['gebete', 'Gebete'], ['musik', 'Musik'], ['merken', 'Gemerkt']];
function show(v, back) { if (!back) { view.y = scrollY; trail.push(view); } view = v; draw(); scrollTo(0, back ? v.y || 0 : 0); }
function goBack() { const v = trail.pop(); if (v) show(v, true); else tab('heute'); }
function tab(n) { trail = []; view = { n }; pick = null; draw(); scrollTo(0, 0); if (location.hash !== '#' + n) history.replaceState(null, '', '#' + n); }
function draw() {
  const me = ++drawn; document.documentElement.style.setProperty('--size', (store.get('s:size') || 19) + 'px');
  $('#tabs').hidden = view.n === 'rosenkranz'; $('#tabs').style.display = view.n === 'rosenkranz' ? 'none' : '';
  const root = trail[0]?.n || view.n;
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}"${k === root ? ' aria-current="page"' : ''}>${ico(k)}${l}</button>`).join('');
  if (reader.now && reader.now.view !== view) reader.stop();
  VIEWS[view.n](() => me === drawn); readUi();
}
const head = (title, right = '') => `<header class="head"><div><button class="icon" data-do="back" aria-label="Zurück">${ico('back')}</button><span class="mid">${title}</span>${right || '<span class="icon"></span>'}</div></header>`;
const verseNow = () => pick || VERSES[verseSlot(new Date()).slot % VERSES.length];
const key = (b, c, v) => `${b} ${c},${v}`;

const VIEWS = {
  heute() {
    if (!VERSES) { main.innerHTML = `<div class="hero" style="min-height:70vh"></div>`; versesReady.then(() => view.n === 'heute' && draw(), () => main.innerHTML = '<p class="wrap empty">Der Vers konnte nicht geladen werden. Prüfe deine Verbindung und öffne die App noch einmal.</p>'); return; }
    const now = new Date(), { evening } = verseSlot(now), cd = churchDay(now), hl = saintOf(now), song = songOf(now), v = verseNow(), [b, c, a, z, t] = v, fav = store.get('f:' + key(b, c, a));
    const free = store.get('s:plan') === 'bibel', cur = PLANS.find(p => p.id === store.get('s:plan')) || PLANS[0], i = nextStep(cur), st = cur.steps[i], done = count(cur), my = MYSTERY_BY_DAY[now.getDay()];
    main.innerHTML = `<div class="hero">${beams(cd.color)}${rose(cd.color, evening)}<div class="wrap">
      <p class="day"><b>${esc(cd.name || cd.season)}</b>${now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <blockquote${t.length > 150 ? ' class="long"' : ''}>${esc(t)}</blockquote>
      <button class="ref" data-open="${key(b, c, a)}" data-to="${z}">${refName(b, c, a, z)}</button>
      <div class="acts"><button data-do="fav" class="${fav ? 'on' : ''}" aria-pressed="${!!fav}">${ico('merken')}${fav ? 'Gemerkt' : 'Merken'}</button><button data-do="copyv">${ico('copy')}Kopieren</button><button data-do="random">${ico('dice')}Zufallsvers</button><button data-do="read" class="rd">${ico('ton')}Vorlesen</button></div>
      <p class="next">${pick ? '<button data-do="unpick" style="text-decoration:underline;min-height:32px">Zurück zum Vers des Tages</button>' : evening ? 'Dein Vers für den Abend. Um 6 Uhr kommt der nächste.' : 'Dein Vers für den Tag. Um 18 Uhr kommt der nächste.'}</p></div></div>
    <div class="wrap">${installHint()}<section><h2>${free || done ? 'Weiterlesen' : 'Wie möchtest du lesen?'}</h2>${free ? bibleCard() : done ? bigCard(PLAN_PICS[cur.id], `${cur.title}, ${done} von ${cur.steps.length} gelesen`, st[1], st[2] || '', 'Jetzt lesen', `data-step="${cur.id}:${i}"`) : `<div class="tiles">${tile('mose', 'Von vorne bis hinten', 'Beginne bei Genesis 1', 'data-do="bibel"')}${tile('evangelium', 'Mit Guide', 'Schritt für Schritt geführt', 'data-tab="wege"')}</div>`}</section>
    <section><h2>Entdecken</h2><div class="tiles">${tile('lilien', 'Rosenkranz', 'Heute: ' + MYSTERIES[my][0].split(' ')[0], `data-rosary="${my}"`)}${tile('ambrosius', 'Fragen', 'Zu Glaube und Bibel', 'data-tab="fragen"')}${tile('musik', 'Musik', 'Hip-Hop, Gospel, Klassik', 'data-tab="musik"')}${tile('hieronymus', 'Heilige', 'Finde deinen Namenstag', 'data-go="heilige"')}</div></section>
    <section><h2>${hl.today ? 'Heute im Kalender' : 'Nächster Gedenktag'}</h2><button class="saint" data-saint="${dkey(hl.date)}">${DAY_PICS[dkey(hl.date)] ? img(DAY_PICS[dkey(hl.date)]) : pane(SCOL[hl.date.getDate() % 5])}<span class="t"><b>${hl.s[0]}</b><span class="soft">${hl.today ? '' : dlong(hl.date) + ', '}${hl.s[1]}</span><span class="txt">${esc(hl.s[2])}</span></span></button></section>
    <section><h2>Heute beten</h2><div class="rows"><button data-prayer="${evening ? 'Am Abend' : 'Am Morgen'}">${pane(evening ? 'violet' : 'gold')}<span class="t"><b>${evening ? 'Abendgebet' : 'Morgengebet'}</b><span>Eine ruhige Minute</span></span>${ico('go')}</button>
      <a href="https://schott.erzabtei-beuron.de/" target="_blank" rel="noopener">${pane('ruby')}<span class="t"><b>Lesungen der heutigen Messe</b><span>Öffnet das Schott-Messbuch der Erzabtei Beuron</span></span>${ico('go')}</a></div></section>
    <section><h2>Lied des Tages</h2><div class="rows">${songRow(song)}<button data-tab="musik"><span class="t"><b>Alle Lieder nach Genre</b></span>${ico('go')}</button></div></section></div>`;
  },
  wege() {
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Dein Guide durch die Bibel</h1><p>Wähle einen Weg. Du liest Schritt für Schritt, und die App merkt sich, wo du bist.</p></div><div class="tiles one">${PLANS.map(p => tile(PLAN_PICS[p.id], p.title, `${p.sub}<br>${count(p)} von ${p.steps.length} Schritten`, `data-plan="${p.id}"`, count(p) / p.steps.length * 100)).join('')}</div><section><h2>Lieber ohne Guide?</h2>${bibleCard()}</section></div></div>`;
  },
  plan() {
    const p = PLANS.find(p => p.id === view.id), d = steps(p), n = nextStep(p);
    main.innerHTML = head(p.title) + `${banner(PLAN_PICS[p.id], p.title, p.sub)}<div class="wrap" style="--c:var(--${p.color})"><div class="top" style="padding-top:16px"><p>${count(p)} von ${p.steps.length} Schritten geschafft.</p><button class="btn wide" style="margin-top:16px;background:var(--c)" data-step="${p.id}:${n}">${count(p) ? 'Weiterlesen' : 'Beginnen'}: ${p.steps[n][1]}</button></div>
      <ol class="steps">${p.steps.map((s, i) => `<li><button class="${d[i] ? 'done' : i === n ? 'now' : ''}" data-step="${p.id}:${i}"><span class="n">${d[i] ? ico('check') : i + 1}</span><span><b>${s[1]}</b><span>${s[2] ? refLabel(s[0]) : ''}</span></span></button></li>`).join('')}</ol></div>`;
  },
  schritt(live) {
    const p = PLANS.find(p => p.id === view.id), s = p.steps[view.i], refs = s[0].split(';').map(parse), done = store.get(`d:${p.id}:${view.i}`) != null;
    main.innerHTML = head(`${view.i + 1} von ${p.steps.length}`, sizeBtn()) + `<div class="wrap" style="--c:var(--${p.color})"><div class="why"><h2>${s[1]}</h2><p>${s[2]}</p></div><div class="text" id="text"><p class="empty">Text wird geladen …</p></div><button class="btn wide" id="done" style="margin-top:28px;background:var(--c)" data-do="done">${ico('check')}${done ? 'Gelesen, weiter' : 'Als gelesen abhaken'}</button><button class="btn quiet wide" style="margin-top:12px" data-ask="${s[0]}" data-label="${s[1]}"${aiOn() ? '' : ' hidden'}>${ico('fragen')}Über diesen Text sprechen</button></div>`;
    fill(refs, live);
  },
  lesen() {
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Die Bibel</h1><p>Alle 73 Bücher der katholischen Bibel.</p></div><form class="search" id="find">${ico('search')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Wort oder Stelle, z. B. Joh 3,16" aria-label="Bibel durchsuchen"></form><div id="res"></div><div id="shelf"></div></div>`;
    if (view.q) { $('#q').value = view.q; search(view.q); } else shelf();
  },
  buch() {
    const b = BOOKS.get(view.b);
    main.innerHTML = head(b[3]) + banner(groupPic(view.b), b[3], `${readIn(view.b)} von ${b[2]} ${view.b === 'Ps' ? 'Psalmen' : 'Kapiteln'} gelesen`) + `<div class="wrap"><p class="soft" style="margin:18px 0">Wähle ${view.b === 'Ps' ? 'einen Psalm' : 'ein Kapitel'}. Blau heißt: schon gelesen.</p><div class="nums" ${view.b === 'Ps' ? 'style="grid-template-columns:repeat(auto-fill,minmax(98px,1fr))"' : ''}>${Array.from({ length: b[2] }, (_, i) => `<button data-open="${view.b} ${i + 1}" class="${store.get(`c:${view.b} ${i + 1}`) ? 'read' : ''}">${view.b === 'Ps' ? psalm(i + 1) : i + 1}</button>`).join('')}</div>${view.b === 'Ps' ? '<p class="soft small" style="margin-top:16px">Diese Übersetzung zählt die Psalmen nach der Vulgata. Vorne steht die heute übliche Nummer, in Klammern die alte.</p>' : ''}${told(view.b).length ? `<button class="btn quiet wide" style="margin-top:24px" data-heft="${view.b}">${ico('lesen')}Deine Zusammenfassungen (${told(view.b).length})</button>` : ''}${credit(groupPic(view.b))}</div>`;
  },
  kapitel(live) {
    const { b, c } = view, me = `${b} ${c}`, prev = prevOf(b, c), next = nextOf(b, c), name = chap(b, c), before = prev && prev[0] === b && store.get('z:' + prev.join(' ')), three = [c - 2, c - 1, c].map(x => `${b} ${x}`).join(';');
    main.innerHTML = head(name, sizeBtn()) + `<div class="wrap">${before ? `<p class="before"><b>Zuletzt in ${chap(...prev)}</b>${esc(before)}</p>` : ''}<div class="text" id="text"><p class="empty">Text wird geladen …</p></div>
      <section class="recap"><h2>Was ist passiert?</h2><p class="soft">Fass das Kapitel in zwei, drei Sätzen zusammen. So bleibt es im Kopf, und beim nächsten Kapitel siehst du es oben wieder.</p><textarea id="mem" maxlength="1500" placeholder="In diesem Kapitel …" aria-label="Deine Zusammenfassung">${esc(store.get('z:' + me) || '')}</textarea>
      ${aiOn() ? `<button class="btn wide" data-do="check">${ico('check')}Von Claude prüfen lassen</button><div class="chips"><button data-ask="${me}" data-label="${name}" data-say="Geh dieses Kapitel noch einmal mit mir durch: Erzähl mir der Reihe nach in einfachen Worten, was passiert, und sag mir am Ende in einem Satz, was ich mir merken soll.">Noch einmal durchgehen</button><button data-ask="${me}" data-label="${name}" data-say="${QUIZ}">Stell mir Fragen</button>${c > 2 ? `<button data-ask="${three}" data-label="${name} und die zwei davor" data-say="Fass mir diese drei Kapitel als eine zusammenhängende Geschichte zusammen, damit ich den roten Faden behalte.">Die letzten 3 Kapitel</button>` : ''}<button data-ask="${me}" data-label="${name}">Eigene Frage</button></div><p class="soft small" style="margin-top:10px">Gespräche mit Claude zählen zu deinem Claude-Kontingent.</p>` : ''}${told().length ? '<button class="lk" style="min-height:44px;margin-top:6px" data-go="heft">Alle deine Zusammenfassungen ansehen</button>' : ''}</section>
      <button class="btn wide" style="margin-top:32px" ${next ? `data-turn="${next.join(' ')}" data-read="${me}"` : 'data-do="lastread"'}>${ico('check')}${next ? `Gelesen, weiter zu ${chap(...next)}` : 'Gelesen, du bist am Ende der Bibel'}</button>
      <div class="pn" style="margin-top:12px">${prev ? `<button class="btn quiet" data-turn="${prev.join(' ')}">Zurück: ${chap(...prev)}</button>` : ''}${me === pos() && store.get('s:plan') === 'bibel' ? '' : `<button class="btn quiet" data-do="setpos">${ico('merken')}Lesezeichen hier</button>`}</div></div>`;
    store.set('s:last', me); fill([{ b, c, v: 0 }], live, view.v, view.z);
  },
  fragen() {
    const old = chats.all().filter(c => c.msgs.length), q = view.q || '', found = q ? findAnswers(q) : [];
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Frag nach</h1><p>Zu vielen Fragen gibt es hier schon eine Antwort, kostenlos und ohne KI.</p></div>${composer('Deine Frage')}
      ${q ? `<section><h2>${found.length ? 'Das passt zu deiner Frage' : 'Dazu habe ich noch keine fertige Antwort'}</h2>${found.length ? `<div class="rows">${found.map(ansRow).join('')}</div>` : '<p class="soft">Versuche es mit einem anderen Wort, zum Beispiel „Beichte“ oder „Angst“, oder stöbere in den Themen.</p>'}
        ${aiOn() ? `<button class="btn wide" style="margin-top:18px" data-do="askai">${ico('fragen')}Claude genau das fragen</button><p class="soft small" style="margin-top:8px">Zählt zu deinem eigenen Claude-Kontingent.</p>` : ''}<button class="btn quiet wide" style="margin-top:12px" data-do="topics">Alle Themen zeigen</button></section>`
      : `${[...new Set(ANSWERS.map(a => a[0]))].map(g => `<details${view.g === g ? ' open' : ''} data-g="${g}"><summary>${g}<span class="soft small">${ANSWERS.filter(a => a[0] === g).length} Fragen</span></summary><div class="rows">${ANSWERS.map((a, i) => a[0] === g ? ansRow(i) : '').join('')}</div></details>`).join('')}
      ${old.length ? `<section><h2>Deine Gespräche mit Claude</h2><div class="rows">${old.map(c => `<div><button class="t" data-chat="${c.id}"><b>${esc(c.msgs[0].content.slice(0, 90))}</b><span>${esc(c.label || 'Allgemeine Frage')}</span></button><button class="soft small" style="min-height:44px" data-delchat="${c.id}">Löschen</button></div>`).join('')}</div></section>` : ''}
      <p class="soft small" style="margin-top:28px">Die Antworten fassen die katholische Lehre in einfachen Worten zusammen. ${aiOn() ? 'Wenn du nachfragen oder diskutieren willst, kannst du mit Claude sprechen, einer KI. Sie kann sich irren. Jeder nutzt dabei sein eigenes Claude-Kontingent, und Gespräche bleiben auf diesem Gerät. ' : ''}Ein Gespräch mit einem Priester ersetzt beides nicht.</p>`}</div>`;
    if (q) { $('#frage').value = q; grow(); }
  },
  antwort() {
    const [g, q, a] = ANSWERS[view.i], more = ANSWERS.map((x, i) => i).filter(i => i !== view.i && ANSWERS[i][0] === g).slice(0, 4);
    main.innerHTML = head(g, readBtn()) + `<div class="wrap"><h1 style="margin:26px 0 16px;font-size:30px">${q}</h1><div class="msg ai">${linkRefs(a)}</div>${aiOn() ? `<button class="btn quiet wide" data-do="deeper">${ico('fragen')}Mit Claude darüber sprechen</button>` : ''}<section><h2>Verwandte Fragen</h2><div class="rows">${more.map(ansRow).join('')}</div></section></div>`;
  },
  heiliger() {
    const s = SAINTS[view.k], ks = Object.keys(SAINTS), i = ks.indexOf(view.k), d = kdate(view.k), to = n => ks[(i + n + ks.length) % ks.length];
    main.innerHTML = head(dlong(d), readBtn()) + (DAY_PICS[view.k] ? banner(DAY_PICS[view.k], s[0], s[1]) + '<div class="wrap" style="padding-top:22px">' : `<div class="wrap"><div class="big">${pane(SCOL[d.getDate() % 5])}<h1>${s[0]}</h1><p class="soft">${s[1]}</p></div>`) + `<p class="prayer" style="white-space:normal">${linkRefs(s[2])}</p>
      <div class="pn" style="margin-bottom:12px"><button class="btn quiet" data-swap="${to(-1)}">${dlong(kdate(to(-1)))}</button><button class="btn quiet" data-swap="${to(1)}">${dlong(kdate(to(1)))}</button></div><button class="btn wide" data-go="heilige">Namenstag suchen</button>${DAY_PICS[view.k] ? credit(DAY_PICS[view.k]) : ''}</div>`;
  },
  heilige() {
    main.innerHTML = head('Heilige') + `<div class="wrap"><label class="search" style="margin-top:18px">${ico('search')}<input id="name" type="search" autocomplete="off" placeholder="Name, z. B. Anna oder Martin" aria-label="Heilige suchen"></label><div id="names"></div></div>`; names('');
  },
  musik() {
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Musik</h1><p>Wähle ein Genre. Jedes Lied öffnet sich in Spotify.</p></div><label class="search">${ico('search')}<input id="mq" type="search" autocomplete="off" placeholder="Lied oder Künstler suchen" aria-label="Lieder durchsuchen"></label><div id="mres"></div><div id="genres"><div class="tiles" style="margin-top:18px">${MUSIC.map((m, i) => tile(MUSIC_PICS[i], m[0], `${m[2].length} Lieder`, `data-music="${i}"`)).join('')}</div><button class="heft" data-music="k">${ico('noten')}<span class="t"><b>Künstler</b><span>${ARTISTS.length} zum Reinhören</span></span>${ico('go')}</button><section><h2>Lied des Tages</h2><div class="rows">${songRow(songOf(new Date()))}</div></section></div></div>`;
  },
  lieder() {
    const f = view.f || '', ok = x => !f || x === f, art = view.i === 'k', m = art ? ['Künstler', '', ARTISTS] : MUSIC[view.i], lang = x => art ? x[1] : x[2], k = art ? 'katharina' : MUSIC_PICS[view.i], has = new Set(m[2].map(lang)), L = [['', 'Alles'], ['d', 'Deutsch'], ['e', 'Englisch'], ['l', 'Andere']].filter(x => !x[0] || has.has(x[0]));
    main.innerHTML = head(m[0]) + banner(k, m[0]) + `<div class="wrap">${L.length > 2 ? `<div class="seg">${L.map(([k, l]) => `<button data-lang="${k || '-'}" aria-pressed="${k === f}">${l}</button>`).join('')}</div>` : ''}<div class="rows" style="margin-top:10px">${m[2].filter(x => ok(lang(x))).map(x => songRow(art ? [x[0], '', x[1], x[2]] : x)).join('')}</div>${credit(k)}</div>`;
  },
  chat() {
    const c = chats.get(view.id); if (!c) return tab('fragen');
    main.innerHTML = head(esc(c.label || 'Gespräch')) + `<div class="wrap talk"><div id="msgs">${c.msgs.map(bubble).join('')}</div>${c.msgs.length ? '' : `<h1 style="font-size:28px;margin:24px 0 8px">Was möchtest du wissen?</h1><p class="soft" style="margin-bottom:16px">Claude kennt ${c.ans ? 'die Antwort' : 'den Text'}, ${c.ans ? 'die' : 'den'} du gerade gelesen hast.</p><div class="chips">${c.ans ? `<button data-q="Das überzeugt mich noch nicht ganz. Was spricht dagegen, und wie antwortet die Kirche darauf?">Das überzeugt mich nicht</button><button data-q="Kannst du mir das mit einem Beispiel aus dem Alltag erklären?">Gib mir ein Beispiel</button>` : `<button data-q="Erkläre mir diese Stelle in einfachen Worten.">Erkläre es mir einfach</button><button data-fill="Ich habe es so verstanden: ">Habe ich es richtig verstanden?</button><button data-q="Was kann diese Stelle für mein Leben heute bedeuten?">Was heißt das für mich heute?</button><button data-q="${QUIZ}">Stell du mir Fragen dazu</button><button data-q="Was ist der geschichtliche Hintergrund dieser Stelle?">Was ist der Hintergrund?</button>`}</div>`}<p id="fail" role="alert"></p>${composer(c.msgs.length ? 'Antworte oder frag weiter' : 'Deine Frage oder Meinung')}</div>`;
    status();
  },
  gebete() {
    const my = MYSTERY_BY_DAY[new Date().getDay()];
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Gebete</h1><p>Zum Mitbeten, Lernen und Wiederfinden.</p></div>${bigCard('lilien', 'Perle für Perle geführt', 'Rosenkranz beten', 'Heute: ' + MYSTERIES[my][0], 'Beginnen', `data-rosary="${my}"`)}
      <h3 class="g">Andere Geheimnisse</h3><div class="books">${Object.entries(MYSTERIES).filter(([k]) => k !== my).map(([k, m]) => `<button data-rosary="${k}">${m[0].split(' ')[0]}</button>`).join('')}</div>
      <section><h2>Alle Gebete</h2><div class="tiles">${PRAYERS.map(([g, l], i) => tile(PRAYER_PICS[i], g, l.length > 1 ? `${l.length} Gebete` : l[0][0], `data-prayers="${i}"`)).join('')}</div></section></div>`;
  },
  gebetgruppe() {
    const [g, l] = PRAYERS[view.i], k = PRAYER_PICS[view.i];
    main.innerHTML = head(g) + banner(k, g) + `<div class="wrap"><div class="rows">${l.map(p => `<button data-prayer="${p[0]}"><span class="t"><b>${p[0]}</b></span>${ico('go')}</button>`).join('')}</div>${credit(k)}</div>`;
  },
  gebet() {
    const p = PRAYERS.flatMap(g => g[1]).find(p => p[0] === view.p);
    main.innerHTML = head('Gebet', readBtn()) + `<div class="wrap"><h1 style="margin:26px 0 ${p[2] ? 8 : 20}px">${p[0]}</h1>${p[2] ? `<p class="soft" style="margin-bottom:20px">${p[2]}</p>` : ''}<p class="prayer">${p[1]}</p></div>`;
  },
  rosenkranz() {
    const [name, five] = MYSTERIES[view.m], B = beads(five), i = view.i, x = B[i], last = i === B.length - 1;
    main.innerHTML = `<div class="rosary">${head(name)}<div class="wrap">${ring(i, B)}<h2>${x.h}</h2><p class="say">${x.t}</p><div class="foot"><button class="btn quiet" data-do="beadback" ${i ? '' : 'style="visibility:hidden"'}>Zurück</button><button class="btn" data-do="bead">${last ? 'Fertig' : 'Weiter'}</button></div></div></div>`;
  },
  heft() {
    const all = told(), books = ORDER.filter(b => told(b).length);
    main.innerHTML = head('Mein Bibelheft') + `<div class="wrap"><div class="top" style="padding-top:20px"><h1>Mein Bibelheft</h1><p>${all.length ? `Die Bibel in deinen Worten. ${all.length === 1 ? 'Ein Kapitel hast' : `${all.length} Kapitel hast`} du schon zusammengefasst.` : 'Hier sammeln sich deine Zusammenfassungen, Kapitel für Kapitel. Am Ende hast du die ganze Bibel in deinen eigenen Worten.'}</p></div>${all.length ? `<label class="search">${ico('search')}<input id="hq" type="search" autocomplete="off" placeholder="Im Heft suchen" aria-label="Zusammenfassungen durchsuchen"></label><div id="hres"></div><div id="hbooks"><div class="tiles" style="margin-top:20px">${books.map(b => tile(groupPic(b), BOOKS.get(b)[3], `${told(b).length} von ${BOOKS.get(b)[2]} Kapiteln`, `data-heft="${b}"`, told(b).length / BOOKS.get(b)[2] * 100)).join('')}</div><button class="btn quiet wide" style="margin-top:20px" data-do="copyall">${ico('copy')}Alles kopieren</button><p class="soft small" style="margin-top:8px">So kannst du dein Heft zum Beispiel in der Notizen-App sichern.</p></div>` : bibleCard()}</div>`;
  },
  heftbuch() {
    const b = view.b, l = told(b), books = ORDER.filter(x => told(x).length), i = books.indexOf(b), to = (x, t) => x ? `<button class="btn quiet" data-heftto="${x}">${t}${BOOKS.get(x)[3]}</button>` : '';
    main.innerHTML = head(BOOKS.get(b)[3], readBtn()) + banner(groupPic(b), BOOKS.get(b)[3], `In deinen Worten, ${l.length} von ${BOOKS.get(b)[2]} Kapiteln`) + `<div class="wrap">${l.map(k => `<article class="sum"><h2>${chap(b, parse(k).c)}</h2><p>${esc(store.get('z:' + k))}</p><div><button class="lk" data-open="${k}">Kapitel lesen</button><button class="lk" data-sum="${k}">Bearbeiten</button></div></article>`).join('') || '<p class="empty">Zu diesem Buch hast du noch nichts geschrieben.</p>'}<div class="pn">${to(books[i - 1], 'Zurück: ')}${i < 0 ? '' : to(books[i + 1], 'Weiter: ')}</div></div>`;
  },
  merken() {
    const fav = store.keys('f:'), mk = store.keys('h:'), nt = store.keys('n:');
    const list = (keys, f) => keys.map(k => { const r = parse(k.slice(2)); return `<button data-open="${k.slice(2)}"><span class="t"><b>${refName(r.b, r.c, r.v)}</b><span>${esc(f(store.get(k)))}</span></span>${ico('go')}</button>`; }).join('');
    const sec = (t, ks, f) => ks.length ? `<section><h2>${t}</h2><div class="rows">${list(ks, f)}</div></section>` : '';
    main.innerHTML = `<div class="wrap"><div class="top"><h1>Gemerkt</h1></div>${fav.length + mk.length + nt.length + told().length ? '' : '<p class="empty">Hier sammeln sich deine Lieblingsverse, Markierungen und Notizen. Tippe beim Lesen auf einen Vers, um ihn festzuhalten.</p><button class="btn" data-open="Joh 1">Johannes 1 öffnen</button>'}${told().length ? `<section style="margin-top:0">${heftCard()}</section>` : ''}${sec('Lieblingsverse', fav, String)}${sec('Notizen', nt, String)}${sec('Markiert', mk, String)}
      <section><h2>Über den Text</h2><p class="soft">Bibeltext: Allioli-Bibel, bearbeitet von Augustin Arndt SJ, 6. Auflage, Regensburg 1914, gedruckt mit Approbation des Apostolischen Stuhles. Der Text ist über 100 Jahre alt, manche Wörter klingen deshalb ungewohnt. In der Messe hörst du die Einheitsübersetzung. Digitalisierung: Michael Ullinger, vulgata.info.</p></section><section><h2>Sichern und übertragen</h2><p class="soft">${aiOn() ? 'Hier nimmst du deinen Stand in eine andere Fassung der App mit.' : 'Deine Notizen, Zusammenfassungen und Lesezeichen liegen nur auf diesem Gerät. Kopiere ab und zu eine Sicherung, zum Beispiel in deine Notizen-App.'}</p><div class="duo" style="margin-top:14px"><button class="btn quiet" data-do="backup">Kopieren</button><button class="btn quiet" data-do="restore">Einspielen</button></div></section><section><details><summary>Über die Bilder</summary><p class="soft">Alle Gemälde sind gemeinfrei. Die Museen stellen sie frei zur Verfügung.</p><div class="rows">${Object.values(PICS).map(p => `<div><span class="t"><b>${p[0]}</b><span>${p[1]}, ${p[2]}</span></span></div>`).join('')}</div></details></section>${aiOn() ? '' : '<p class="soft" style="margin-top:28px;display:flex;gap:24px"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></p>'}</div>`;
  },
};
const told = b => store.keys('z:').map(k => k.slice(2)).filter(k => !b || parse(k).b === b).sort((x, y) => { const p = parse(x), q = parse(y); return ORDER.indexOf(p.b) - ORDER.indexOf(q.b) || p.c - q.c; });
const toldRow = k => { const r = parse(k); return `<button data-open="${k}"><span class="t"><b>${chap(r.b, r.c)}</b><span>${esc(store.get('z:' + k))}</span></span>${ico('go')}</button>`; };
const heftCard = () => { const l = told(), r = parse(l.at(-1)); return `<button class="heft" data-go="heft">${ico('lesen')}<span class="t"><b>Mein Bibelheft</b><span>${l.length === 1 ? 'Eine Zusammenfassung' : `${l.length} Zusammenfassungen`}, bis ${chap(r.b, r.c)}</span></span>${ico('go')}</button>`; };
function songSearch(q) {
  const w = simple(q.trim()), hit = w ? MUSIC.flatMap(m => m[2]).filter(x => simple(`${x[0]} ${x[1]} ${x[3]}`).includes(w)) : [];
  $('#genres').hidden = !!w; $('#mres').innerHTML = !w ? '' : `<div class="rows" style="margin-top:10px">${hit.map(x => songRow(x)).join('')}</div>${hit.length ? '' : '<p class="empty">Das habe ich nicht in der Sammlung.</p>'}<a class="btn quiet wide" style="margin-top:16px" target="_blank" rel="noopener" href="${spotify(q.trim())}">In Spotify suchen</a>`;
}
function heftSearch(q) {
  const w = simple(q.trim()), hit = w ? told().filter(k => { const r = parse(k); return simple(chap(r.b, r.c) + ' ' + store.get('z:' + k)).includes(w); }) : [];
  $('#hbooks').hidden = !!w; $('#hres').innerHTML = !w ? '' : hit.length ? `<div class="rows" style="margin-top:10px">${hit.map(toldRow).join('')}</div>` : '<p class="empty">Dazu steht nichts in deinem Heft.</p>';
}
function editSum(k) {
  const r = parse(k); sheet.innerHTML = `<h3>${chap(r.b, r.c)}</h3><textarea id="sumtext" maxlength="1500" style="min-height:180px;margin-top:12px" aria-label="Deine Zusammenfassung"></textarea><button class="btn wide" data-s="save">Fertig</button>`;
  $('#sumtext').value = store.get('z:' + k) || ''; sheet.onclick = e => { if (e.target === sheet || e.target.closest('[data-s]')) sheet.close(); };
  sheet.onclose = () => { const v = $('#sumtext').value.trim() || null, y = scrollY; if (v !== store.get('z:' + k)) store.set('z:' + k, v); draw(); scrollTo(0, y); }; sheet.showModal();
}
const QUIZ = 'Stell mir nacheinander drei Fragen zu diesem Text, immer eine auf einmal, und sag mir nach jeder Antwort, ob ich es richtig verstanden habe.';
const songRow = (x, c = 'cobalt') => `<a href="${spotify(x[0], x[1])}" target="_blank" rel="noopener"><span class="pane ic" style="background:var(--${c})">${ico('play')}</span><span class="t"><b>${x[0]}</b><span>${[esc(x[1]).replace(' Tenebrae', ''), x[3]].filter(Boolean).join('. ')}</span></span></a>`;
const ansRow = i => `<button data-ans="${i}"><span class="t"><b>${ANSWERS[i][1]}</b></span>${ico('go')}</button>`;
const aiOn = () => !!window.claude;
const SCOL = ['ruby', 'cobalt', 'gold', 'violet', 'green'], dkey = d => `${d.getMonth() + 1}-${d.getDate()}`, kdate = k => { const [m, d] = k.split('-'); return new Date(2024, m - 1, d); }, dlong = d => d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
function names(q) {
  const w = simple(q.trim()), by = {}; for (const k in SAINTS) if (!w || simple(SAINTS[k][0]).includes(w)) (by[k.split('-')[0]] ||= []).push(k);
  $('#names').innerHTML = Object.keys(by).length ? Object.entries(by).map(([m, l]) => `<h3 class="g">${new Date(2024, m - 1, 1).toLocaleDateString('de-DE', { month: 'long' })}</h3><div class="rows">${l.map(k => `<button data-saint="${k}"><span class="num">${k.split('-')[1]}.</span><span class="t"><b>${SAINTS[k][0]}</b><span>${SAINTS[k][1]}</span></span></button>`).join('')}</div>`).join('') : '<p class="empty">Diesen Namen habe ich nicht in der Sammlung. Versuche eine andere Schreibweise, zum Beispiel „Johannes“ statt „Hans“.</p>';
}

// ---------- Vorlesen ----------
function readLines() {
  const L = t => t.split(/\n+/).filter(Boolean).map(text => ({ text }));
  if (view.n === 'heute') { const [b, c, a, z, t] = verseNow(); return [{ text: t }, { text: refName(b, c, a, z).replace(/ \(\d+\)/, '') }]; }
  if (view.n === 'antwort') return [{ text: ANSWERS[view.i][1] }, ...L(ANSWERS[view.i][2].replace(/ \((?:\d )?[A-Z][a-zäöü]+ \d[^)]*\)/g, ''))];
  if (view.n === 'heiliger') { const s = SAINTS[view.k]; return [{ text: `${s[0]}. ${s[1]}.` }, { text: s[2] }]; }
  if (view.n === 'heftbuch') return [...document.querySelectorAll('.sum')].flatMap(e => [{ text: e.querySelector('h2').textContent.replace(/ \(\d+\)/, '') }, ...L(e.querySelector('p').textContent)]);
  if (view.n === 'gebet') return $('.prayer').textContent.split(/\n\s*\n/).map(t => ({ text: t.replace(/\n/g, ' ') }));
  return [...document.querySelectorAll('#text h2, #text .v')].map(e => e.matches('h2') ? { text: e.textContent.replace(/ \(\d+\)/, '') } : { v: e.dataset.v, text: [...e.childNodes].filter(n => n.nodeType === 3 || n.matches('mark')).map(n => n.textContent).join('') });
}
function readUi() {
  const r = reader.now, bar = $('#read'); document.querySelectorAll('.rd').forEach(b => b.hidden = !reader.can());
  document.querySelectorAll('.v.say').forEach(e => e.classList.remove('say'));
  if (!r) { bar.hidden = true; return; }
  if (bar.hidden || bar.dataset.p !== String(r.paused) || bar.dataset.r !== String(reader.rate)) { bar.hidden = false; bar.dataset.p = r.paused; bar.dataset.r = reader.rate; bar.innerHTML = `<button data-do="rtoggle">${ico(r.paused ? 'play' : 'pause')}${r.paused ? 'Weiter' : 'Pause'}</button><button data-do="rspeed" aria-label="Tempo ändern">Tempo ${String(reader.rate).replace('.', ',')}</button><button data-do="rstop">${ico('zu')}Beenden</button>`; }
  const k = r.lines[r.i]?.v, el = k && [...document.querySelectorAll('.v')].find(e => e.dataset.v === k); if (!el) return; el.classList.add('say');
  if (r.seen !== k) { r.seen = k; const b = el.getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 140) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
}
reader.on(readUi);
const readBtn = () => `<button class="icon rd" data-do="read" aria-label="Vorlesen">${ico('ton')}</button>`;
const sizeBtn = () => readBtn() + `<button class="icon" data-do="size" aria-label="Schriftgröße ändern">${ico('size')}</button>`;
function shelf() {
  const last = store.get('s:last'), t = BOOK_GROUPS[tst === 'at' ? 0 : 1], r = last && parse(last);
  const off = tst === 'at' ? 0 : BOOK_GROUPS[0][1].length;
  $('#shelf').innerHTML = `<div style="margin-top:16px">${bibleCard()}</div>${told().length ? heftCard() : ''}${r && last !== pos() ? `<button class="btn quiet wide" style="margin-top:12px" data-open="${last}">Zuletzt geöffnet: ${chap(r.b, r.c)}</button>` : ''}<div class="seg"><button data-tst="nt" aria-pressed="${tst === 'nt'}">Neues Testament</button><button data-tst="at" aria-pressed="${tst === 'at'}">Altes Testament</button></div>${t[1].map(([g, l], i) => `<div class="banner in">${img(GROUP_PICS[off + i])}<div class="cap"><h2>${g}</h2></div></div><div class="books">${l.map(b => { const n = readIn(b[0]); return `<button data-book="${b[0]}">${b[3]}${n ? `<span class="soft small"> ${n === b[2] ? 'fertig' : `${n} von ${b[2]}`}</span>` : ''}</button>`; }).join('')}</div>`).join('')}`;
}
async function fill(refs, live, hit, to) {
  try {
    const parts = await Promise.all(refs.map(async r => [r, (await load(r.b))[r.c - 1]])); if (!live()) return;
    $('#text').innerHTML = parts.map(([r, vs]) => `<h2>${chap(r.b, r.c)}</h2>` + vs.filter(v => !r.v || v[0] >= r.v && v[0] <= r.z).map(([n, t]) => verseHtml(r.b, r.c, n, t, hit && n >= hit && n <= (to || hit))).join('')).join('');
    if (hit) $('.v.hit')?.scrollIntoView({ block: 'center' });
  } catch { if (live()) $('#text').innerHTML = '<p class="empty">Der Text konnte nicht geladen werden. Prüfe deine Verbindung.</p><button class="btn quiet" data-do="again">Noch einmal versuchen</button>'; }
}
const verseHtml = (b, c, n, t, hit) => { const k = key(b, c, n), note = store.get('n:' + k); return `<span class="v${store.get('h:' + k) ? ' m' : ''}${hit ? ' hit' : ''}" data-v="${k}" role="button" tabindex="0"><sup>${n}</sup>${esc(t)}${note ? `<span class="note">${esc(note)}</span>` : ''}</span>`; };

// ---------- Suche: Stelle (Joh 3,16) oder Wörter ----------
let run = 0;
const plain = s => s.toLowerCase().replace(/ß/g, 'ss');
function findRef(q) {
  const m = q.trim().match(/^((?:\d\.?\s*)?[a-zäöüß.]+(?:\s+[a-zäöüß]+)?)\s*(\d+)(?:\s*[,:]\s*(\d+))?/i); if (!m) return null;
  const n = s => plain(s).replace(/[\s.]/g, ''), w = n(m[1]), b = [...BOOKS.values()].find(b => n(b[0]) === w || n(b[3]) === w) || (w === 'psalm' ? BOOKS.get('Ps') : w.length > 2 && [...BOOKS.values()].find(b => n(b[3]).startsWith(w)));
  if (!b) return null; let c = +m[2];
  if (b[0] === 'Ps') c = c <= 9 || c >= 148 ? c : c === 10 ? 9 : c <= 113 ? c - 1 : c <= 115 ? 113 : c === 116 ? 114 : c === 147 ? 146 : c - 1; // heutige → alte Zählung
  return c >= 1 && c <= b[2] ? { b: b[0], c, v: +m[3] || 0 } : null;
}
async function search(q) {
  const me = ++run, res = $('#res'), words = plain(q).split(/\s+/).filter(w => w.length > 1), r = findRef(q);
  if (r) return show({ n: 'kapitel', b: r.b, c: r.c, v: r.v });
  $('#shelf').innerHTML = ''; if (!words.length) { res.innerHTML = ''; return shelf(); }
  const hits = []; let total = 0, seen = 0; const order = [...ORDER.slice(46), ...ORDER.slice(0, 46)];
  try {
    for (let i = 0; i < order.length; i += 8) {
      const part = order.slice(i, i + 8), data = await Promise.all(part.map(load)); if (me !== run || !res.isConnected) return;
      data.forEach((B, j) => B.forEach((C, ci) => C.forEach(([n, t]) => { const l = plain(t); if (words.every(w => l.includes(w))) { total++; if (hits.length < 80) hits.push([part[j], ci + 1, n, t]); } })));
      seen += part.length; res.innerHTML = `<p class="soft" style="margin:16px 0">${seen} von 73 Büchern durchsucht, ${total} Treffer</p>`;
    }
  } catch { res.innerHTML = '<p class="empty">Die Suche wurde unterbrochen. Prüfe deine Verbindung und suche noch einmal.</p>'; return; }
  const re = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ss/g, '(?:ss|ß)')).join('|')})`, 'gi');
  res.innerHTML = `<p class="soft" style="margin:16px 0">${total ? `${total} Treffer${total > 80 ? ', die ersten 80 werden gezeigt' : ''}` : 'Kein Treffer. Der Text ist von 1914, versuche ein älteres Wort oder nur den Wortstamm.'}</p><div class="rows">${hits.map(([b, c, n, t]) => `<button data-open="${key(b, c, n)}"><span class="t"><b>${refName(b, c, n)}</b><span>${t.split(re).map((x, i) => i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)).join('')}</span></span></button>`).join('')}</div><button class="btn quiet" style="margin-top:18px" data-do="clear">Zurück zur Übersicht</button>`;
}

// ---------- Rosenkranz ----------
function beads(five) {
  const ave = x => `${P.ave}, <em>${x}</em>.\n\n${P.aveEnd}`;
  return [{ h: 'Kreuz: Glaubensbekenntnis', t: 'Im Namen des Vaters und des Sohnes\nund des Heiligen Geistes. Amen.\n\n' + P.credo, k: 'x' }, { h: 'Ehre sei dem Vater', t: P.ehre }, { h: 'Vaterunser', t: P.vater + ' Amen.', k: 'g' },
    ...['der in uns den Glauben vermehre', 'der in uns die Hoffnung stärke', 'der in uns die Liebe entzünde'].map((x, i) => ({ h: `Ave Maria, ${i + 1} von 3`, t: ave(x), k: 's' })), { h: 'Ehre sei dem Vater', t: P.ehre },
    ...five.flatMap((x, g) => [{ h: `${g + 1}. Geheimnis: Vaterunser`, t: `Jesus, <em>${x}</em>\n\n${P.vater} Amen.`, k: 'G' }, ...Array.from({ length: 10 }, (_, i) => ({ h: `${g + 1}. Geheimnis: Ave ${i + 1} von 10`, t: ave(x), k: 'S' })), { h: 'Ehre sei dem Vater', t: `${P.ehre}\n\n${P.fatima}` }]),
    { h: 'Zum Abschluss', t: PRAYERS[2][1][1][1] + '\n\nIm Namen des Vaters und des Sohnes\nund des Heiligen Geistes. Amen.' }];
}
function ring(i, B) {
  let s = '', big = B.map((x, j) => [x, j]).filter(([x]) => x.k === 'G' || x.k === 'S'), small = B.map((x, j) => [x, j]).filter(([x]) => 'xgs'.includes(x.k || '-'));
  const cur = [...big, ...small].map(x => x[1]).filter(j => j <= i).reduce((a, b) => Math.max(a, b), 0), dot = (x, y, r, j) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${j === cur ? r + 2.4 : r}" fill="${j === cur ? '#ffd57a' : j < cur ? '#dd4664' : '#4a5ea8'}"/>`;
  big.forEach(([x, j], n) => { const a = Math.PI + (n + .5) / big.length * Math.PI * 2; s += dot(110 + 88 * Math.sin(a), 96 - 88 * Math.cos(a), x.k === 'G' ? 5.4 : 3.5, j); });
  const Y = [246, 230, 219, 210, 201]; small.forEach(([x, j], n) => { s += x.k === 'x' ? `<path d="M110 240v28M101 249h18" stroke="${j === cur ? '#ffd57a' : '#dd4664'}" stroke-width="5" stroke-linecap="round"/>` : dot(110, Y[n], x.k === 'g' ? 4.6 : 3, j); });
  return `<svg class="ring" viewBox="0 0 220 272" role="img" aria-label="Perle ${i + 1} von ${B.length}"><circle cx="110" cy="96" r="88" fill="none" stroke="#33448a"/><path d="M110 184v56" stroke="#33448a"/>${s}</svg>`;
}

// ---------- Gespräch ----------
let busy = null; // { id, ctl } solange eine Antwort läuft
const composer = ph => `<form class="ask-form" id="ask"><textarea id="frage" rows="1" maxlength="4000" placeholder="${ph}" aria-label="${ph}"></textarea><button class="icon" id="send" aria-label="Senden">${ico('send')}</button></form>`;
// Bibelstellen in Antworten werden antippbar
const REF = new RegExp(`(^|[^\\wäöüß])(${[...BOOKS.values()].flatMap(b => [b[0], b[3]]).concat('Psalm').sort((a, b) => b.length - a.length).map(x => x.replace(/\./g, '\\.')).join('|')}) (\\d{1,3})(?:,\\s?(\\d{1,3}))?(?!\\d)`, 'g');
const linkRefs = t => esc(t.replace(/\*\*/g, '')).replace(REF, (m, p, b, c, v) => { const r = findRef(`${b} ${c}${v ? ',' + v : ''}`); return r && (v || b !== b.toLowerCase()) ? `${p}<button class="lk" data-open="${r.b} ${r.c}${r.v ? ',' + r.v : ''}">${m.slice(p.length)}</button>` : m; }).replace(/(<button class="lk".*?<\/button>)([).,;:]+)/g, '<span class="nb">$1$2</span>');
const bubble = m => `<div class="msg ${m.role === 'user' ? 'me' : 'ai'}">${m.role === 'user' ? esc(m.content) : linkRefs(m.content)}</div>`;
function status() { const on = busy && busy.id === view.id, b = $('#send'); if (!b) return; b.innerHTML = ico(on ? 'stop' : 'send'); b.setAttribute('aria-label', on ? 'Antwort anhalten' : 'Senden'); if (on && !$('#live')) { $('#msgs').insertAdjacentHTML('beforeend', '<div class="msg ai" id="live"></div>'); live(); } }
function live() { const el = $('#live'); if (el && busy) el.textContent = busy.text || 'Denkt nach …'; }
function startChat(refs, label, ans) { const c = chats.add(refs, label); if (ans != null) c.ans = label; show({ n: 'chat', id: c.id }); }
async function passageOf(refs) { return (await Promise.all(refs.split(';').map(parse).map(async r => { const vs = (await load(r.b))[r.c - 1], solo = r.v && r.v === r.z && !refs.includes(';') && !refs.includes('-'); return `${chap(r.b, r.c)}${solo ? ` (gefragt ist Vers ${r.v})` : ''}\n` + vs.filter(v => !r.v || solo || v[0] >= r.v && v[0] <= r.z).map(v => v[0] + ' ' + v[1]).join('\n'); }))).join('\n\n'); }
const FAIL = { missing: 'Fragen funktioniert nur, wenn du die App in Claude öffnest und angemeldet bist.', not_granted: 'Damit Claude antworten kann, musst du es beim Nachfragen erlauben. Sende die Frage noch einmal.', rate_limited: 'Dein Claude-Kontingent ist gerade aufgebraucht. Versuche es später noch einmal.' };
async function send(text, toAi) {
  text = text.trim(); if (!text) return;
  if (view.n === 'fragen' && !toAi) { view = { n: 'fragen', q: text }; trail = []; draw(); scrollTo(0, 0); return; }
  if (busy) return toast('Claude antwortet noch im anderen Gespräch');
  if (view.n !== 'chat') { const c = chats.add('', ''); show({ n: 'chat', id: c.id }); }
  const c = chats.get(view.id), me = busy = { id: c.id, ctl: new AbortController(), text: '' }, here = () => view.n === 'chat' && view.id === c.id;
  c.msgs.push({ role: 'user', content: text }); draw(); $('.msg.me:last-of-type, #live')?.scrollIntoView({ block: 'center' });
  let fail = '';
  try {
    const passage = c.refs ? await passageOf(c.refs) : '', own = c.ans && ANSWERS.find(a => a[1] === c.ans);
    const out = await askClaude(c, passage, own ? `${own[1]}\n${own[2]}` : '', t => { me.text = t; if (here()) live(); }, me.ctl.signal);
    me.text = out.text; if (!me.text) throw {};
  } catch (e) { if (!me.ctl.signal.aborted) { fail = FAIL[e?.code] || 'Die Antwort kam nicht an. Prüfe deine Verbindung und sende die Frage noch einmal.'; } if (e?.text) me.text = e.text; }
  if (busy === me) busy = null;
  if (me.text) c.msgs.push({ role: 'assistant', content: me.text }); else c.msgs.pop(); // ohne Antwort kommt die Frage zurück ins Feld
  chats.save();
  if (here()) { const y = scrollY; draw(); scrollTo(0, y); if (!me.text) { $('#frage').value = text; grow(); } if (fail) $('#fail').textContent = fail; }
}
const grow = () => { const f = $('#frage'); if (f) { f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight, 180) + 'px'; } };
document.addEventListener('input', e => { if (e.target.id === 'frage') grow(); if (e.target.id === 'name') names(e.target.value); if (e.target.id === 'mq') songSearch(e.target.value); if (e.target.id === 'hq') heftSearch(e.target.value); if (e.target.id === 'mem') store.set(`z:${view.b} ${view.c}`, e.target.value.trim() || null); });

// ---------- Vers antippen ----------
function openVerse(k) {
  const r = parse(k); load(r.b).then(B => {
    const t = B[r.c - 1].find(v => v[0] === r.v)[1], h = store.get('h:' + k), f = store.get('f:' + k);
    sheet.innerHTML = `<h3>${refName(r.b, r.c, r.v)}</h3><p class="q">${esc(t)}</p><div class="duo"><button class="btn quiet" data-s="mark">${h ? 'Markierung entfernen' : 'Markieren'}</button><button class="btn quiet" data-s="fav">${f ? 'Nicht mehr merken' : 'Merken'}</button></div><button class="btn quiet wide" style="margin-bottom:12px" data-s="ask"${aiOn() ? '' : ' hidden'}>${ico('fragen')}Dazu eine Frage stellen</button><label for="note" class="soft">Deine Notiz</label><textarea id="note" placeholder="Was sagt dir dieser Vers?"></textarea><div class="duo" style="margin:0"><button class="btn quiet" data-s="copy">Kopieren</button><button class="btn" data-s="save">Fertig</button></div>`;
    $('#note').value = store.get('n:' + k) || '';
    const saveNote = () => { const v = $('#note').value.trim() || null; if (v !== store.get('n:' + k)) store.set('n:' + k, v); };
    const again = () => { const el = [...document.querySelectorAll('.v')].find(e => e.dataset.v === k); if (el) el.outerHTML = verseHtml(r.b, r.c, r.v, t, el.classList.contains('hit')); else draw(); };
    sheet.onclick = e => { const a = e.target.closest('[data-s]')?.dataset.s; if (!a && e.target !== sheet) return;
      if (a === 'mark') store.set('h:' + k, h ? null : t); if (a === 'fav') store.set('f:' + k, f ? null : t); if (a === 'copy') copy(t, refName(r.b, r.c, r.v)); sheet.close(); if (a === 'ask') startChat(k, refName(r.b, r.c, r.v)); };
    sheet.onclose = () => { saveNote(); if (view.n !== 'chat') again(); }; sheet.showModal();
  });
}
let tt; const toast = s => { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 1800); };
const copy = (t, r) => navigator.clipboard.writeText(`„${t}“\n${r}`).then(() => toast('Vers kopiert'), () => toast('Kopieren ist hier nicht möglich'));

const okEntry = (k, v) => {
  const m = k.match(/^([a-z]):(.+)$/); if (!m || v !== null && !['string', 'number'].includes(typeof v)) return false;
  const ref = s => { const r = /^(?:\d )?[A-Za-zÄÖÜäöüß]+ \d+(?:,\d+)?$/.test(s) && parse(s), b = r && BOOKS.get(r.b); return !!b && r.c >= 1 && r.c <= b[2]; };
  if ('cfhnz'.includes(m[1])) return ref(m[2]);
  if (m[1] === 'd') { const [id, i] = m[2].split(':'); return !!PLANS.find(p => p.id === id)?.steps[i]; }
  return m[1] === 's' && (v === null || m[2] === 'size' ? v === null || [17, 19, 22, 26].includes(v) : m[2] === 'plan' ? v === 'bibel' || PLANS.some(p => p.id === v) : m[2] === 'hint' ? v === 1 : (m[2] === 'pos' || m[2] === 'last') && ref(String(v)));
};
let ask4 = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask4 = e; if (view.n === 'heute') draw(); });
const installed = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const installHint = () => aiOn() || installed() || store.get('s:hint') || !isApple && !ask4 ? '' : `<div class="install"><h2>Leg dir die App auf den Home-Bildschirm</h2>${isApple ? '<p class="soft">Dann öffnet sie sich im Vollbild, läuft ohne Internet und behält deine Notizen zuverlässiger.</p><ol><li>Tippe im Browser auf Teilen, das Quadrat mit dem Pfeil nach oben.</li><li>Wähle „Zum Home-Bildschirm“.</li><li>Tippe auf „Hinzufügen“.</li></ol>' : '<p class="soft">Dann öffnet sie sich im Vollbild und läuft ohne Internet.</p><button class="btn" data-do="install">Installieren</button>'}<button class="btn quiet" data-do="nohint">Nicht mehr zeigen</button></div>`;
const DO = {
  install() { ask4?.prompt(); ask4 = null; }, nohint() { store.set('s:hint', 1); draw(); },
  backup() { navigator.clipboard.writeText('WortUndLicht1:' + store.dump()).then(() => toast('Sicherung kopiert'), () => toast('Kopieren ist hier nicht möglich')); },
  restore() {
    sheet.innerHTML = `<h3>Sicherung einspielen</h3><p class="soft" style="margin:6px 0 12px">Füge hier deine kopierte Sicherung ein. Was schon da ist, bleibt erhalten. Gibt es einen Eintrag doppelt, gilt der neuere.</p><textarea id="bak" aria-label="Sicherung"></textarea><p id="bakfail" role="alert" style="color:var(--link);margin-bottom:12px"></p><div class="duo" style="margin:0"><button class="btn quiet" data-s="no">Abbrechen</button><button class="btn" data-s="go">Einspielen</button></div>`;
    sheet.onclose = null; sheet.onclick = e => {
      const a = e.target.closest('[data-s]')?.dataset.s; if (a === 'no' || e.target === sheet) return sheet.close(); if (a !== 'go') return;
      let n = 0; try { n = store.restore($('#bak').value.trim().replace(/^WortUndLicht1:/, ''), okEntry); } catch {}
      if (!n) { $('#bakfail').textContent = 'Das ist keine vollständige Sicherung. Kopiere sie noch einmal und füge sie ganz ein.'; return; }
      sheet.close(); draw(); toast('Sicherung eingespielt');
    }; sheet.showModal();
  },
  copyall() { const t = ORDER.filter(b => told(b).length).map(b => told(b).map(k => `${chap(b, parse(k).c)}\n${store.get('z:' + k)}`).join('\n\n')).join('\n\n\n'); navigator.clipboard.writeText('Mein Bibelheft\n\n' + t).then(() => toast('Heft kopiert'), () => toast('Kopieren ist hier nicht möglich')); },
  bibel() { store.set('s:plan', 'bibel'); store.set('s:pos', pos()); const r = parse(pos()); show({ n: 'kapitel', b: r.b, c: r.c }); },
  setpos() { store.set('s:pos', `${view.b} ${view.c}`); store.set('s:plan', 'bibel'); const y = scrollY; $('[data-do=setpos]').remove(); scrollTo(0, y); toast('Hier liest du weiter'); },
  lastread() { markRead(`${view.b} ${view.c}`); toast('Als gelesen markiert'); },
  check() { const t = $('#mem').value.trim(); if (!t) { $('#mem').focus(); return toast('Schreib zuerst, was passiert ist'); } if (busy) return toast('Claude antwortet noch im anderen Gespräch'); startChat(`${view.b} ${view.c}`, chap(view.b, view.c)); send(`So habe ich das Kapitel verstanden:\n${t}\n\nStimmt das? Was fehlt oder ist anders?`); },
  read() { if (reader.now) return reader.stop(); const l = readLines(); if (!l.length) return toast('Der Text lädt noch'); reader.start(l, m => m && toast(m)); if (reader.now) { reader.now.view = view; } },
  rtoggle: () => reader.toggle(), rspeed: () => reader.speed(), rstop: () => reader.stop(),
  askai() { send(view.q, true); }, topics() { view = { n: 'fragen' }; draw(); scrollTo(0, 0); }, deeper() { startChat('', ANSWERS[view.i][1], view.i); },
  back: goBack, again: draw, unpick() { pick = null; draw(); }, clear() { view.q = ''; run++; draw(); },
  random() { let v; do v = VERSES[Math.floor(Math.random() * VERSES.length)]; while (v === verseNow()); pick = v; draw(); scrollTo(0, 0); },
  fav() { const [b, c, a, , t] = verseNow(), k = 'f:' + key(b, c, a), on = store.get(k); store.set(k, on ? null : t); draw(); toast(on ? 'Nicht mehr gemerkt' : 'Gemerkt'); },
  copyv() { const [b, c, a, z, t] = verseNow(); copy(t, refName(b, c, a, z)); },
  size() { const l = [17, 19, 22, 26], n = l[(l.indexOf(store.get('s:size') || 19) + 1) % 4]; store.set('s:size', n); document.documentElement.style.setProperty('--size', n + 'px'); },
  done() { const p = PLANS.find(p => p.id === view.id); store.set(`d:${p.id}:${view.i}`, 1); store.set('s:plan', p.id); for (const r of p.steps[view.i][0].split(';').map(parse)) if (!r.v) markRead(`${r.b} ${r.c}`);
    const l = steps(p).indexOf(false); if (l < 0) { toast('Weg geschafft'); return goBack(); } toast('Abgehakt'); view = { n: 'schritt', id: p.id, i: view.i + 1 < p.steps.length && !steps(p)[view.i + 1] ? view.i + 1 : l }; draw(); scrollTo(0, 0); },
  bead() { if (view.i + 1 >= beads(MYSTERIES[view.m][1]).length) return goBack(); view.i++; draw(); scrollTo(0, 0); navigator.vibrate?.(8); },
  beadback() { view.i--; draw(); scrollTo(0, 0); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-do],[data-tab],[data-open],[data-turn],[data-plan],[data-step],[data-book],[data-tst],[data-prayer],[data-rosary],[data-v],[data-ask],[data-q],[data-fill],[data-chat],[data-delchat],[data-go],[data-saint],[data-swap],[data-ans],[data-lang],[data-music],[data-prayers],[data-heft],[data-heftto],[data-sum]'); if (!el || sheet.contains(el)) return; const d = el.dataset;
  if (d.do) DO[d.do](); else if (d.heft) show({ n: 'heftbuch', b: d.heft }); else if (d.heftto) { view = { n: 'heftbuch', b: d.heftto }; draw(); scrollTo(0, 0); } else if (d.sum) editSum(d.sum); else if (d.music) show({ n: 'lieder', i: d.music }); else if (d.prayers) show({ n: 'gebetgruppe', i: +d.prayers }); else if (d.go) show({ n: d.go }); else if (d.saint) show({ n: 'heiliger', k: d.saint }); else if (d.swap) { view = { n: 'heiliger', k: d.swap }; draw(); scrollTo(0, 0); } else if (d.ans) { const g = el.closest('details')?.dataset.g; if (g) view.g = g; show({ n: 'antwort', i: +d.ans }); }
  else if (d.lang) { view.f = d.lang === '-' ? '' : d.lang; draw(); } else if (d.tab) tab(d.tab); else if (d.plan) show({ n: 'plan', id: d.plan }); else if (d.book) show({ n: 'buch', b: d.book });
  else if (d.step) { const [id, i] = d.step.split(':'); show({ n: 'schritt', id, i: +i }); } else if (d.open) { const r = parse(d.open); show({ n: 'kapitel', b: r.b, c: r.c, v: r.v, z: +d.to || r.v }); }
  else if (d.turn) { if (d.read) markRead(d.read); const r = parse(d.turn); view = { n: 'kapitel', b: r.b, c: r.c }; draw(); scrollTo(0, 0); }
  else if (d.tst) { tst = d.tst; shelf(); } else if (d.prayer) show({ n: 'gebet', p: d.prayer }); else if (d.rosary) show({ n: 'rosenkranz', m: d.rosary, i: 0 }); else if (d.v) openVerse(d.v);
  else if (d.ask) { if (d.say && busy) toast('Claude antwortet noch im anderen Gespräch'); else { startChat(d.ask, d.label); if (d.say) send(d.say); } } else if (d.q) send(d.q); else if (d.chat) show({ n: 'chat', id: d.chat }); else if (d.delchat) { chats.remove(d.delchat); draw(); }
  else if (d.fill) { const f = $('#frage'); f.value = d.fill; f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.v')) { e.preventDefault(); openVerse(e.target.dataset.v); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'ask') { if (busy && view.n === 'chat') { if (busy.id === view.id) busy.ctl.abort(); else toast('Claude antwortet noch im anderen Gespräch'); } else send($('#frage').value); return; } const q = $('#q').value; $('#q').blur(); view.q = q; search(q); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && view.n === 'heute') draw(); });
setInterval(() => { if (view.n === 'heute' && !pick && VERSES) { const s = verseSlot(new Date()).slot; if (s !== lastSlot) { lastSlot = s; draw(); } } }, 30000); let lastSlot = verseSlot(new Date()).slot;
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== view.n) tab(h); });
store.onSync(() => { if (!sheet.open && !['schritt', 'kapitel', 'rosenkranz', 'chat', 'fragen', 'heilige', 'musik', 'lieder', 'antwort', 'heft'].includes(view.n) && !reader.now && document.activeElement?.id !== 'q') draw(); });
tab(TABS.some(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'heute');
try { if (!window.claude) navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {}
}
