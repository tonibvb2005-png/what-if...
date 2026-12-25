// Vorlesen: mit der Stimme von Claude, sonst mit der eingebauten Stimme des Geräts.
const reader = (() => {
  let tts = null, off = false, cur = null, rate = 1, subs = [];
  const synth = window.speechSynthesis, tell = () => subs.forEach(f => f(cur));
  const ready = Promise.resolve(window.claude?.use?.('tts')).then(t => { if (!t) return; tts = t; t.onLine(({ id }) => { if (cur?.own && id != null) at(+id); }); t.onState(({ state }) => { if (cur?.own && (state === 'paused' || state === 'speaking') && cur.paused !== (state === 'paused')) { cur.paused = state === 'paused'; tell(); } }); tell(); }).catch(() => {});
  const end = me => { if (cur === me) { cur = null; tell(); } };
  function at(i) { if (!cur) return; cur.i = i; if (cur.own && i >= cur.sent - 4) more(cur); tell(); }
  function more(me) { // lange Kapitel in kleinen Portionen, damit beim Abbrechen nichts verschwendet wird
    const part = me.lines.slice(me.sent, me.sent + 12); if (!part.length) return; const first = !me.sent, base = me.sent; me.sent += part.length;
    const l = part.map((x, j) => ({ text: x.text.slice(0, 1900), id: String(base + j), language: 'de' }));
    (first ? tts.speak(l, { rate }) : tts.add(l)).then(() => me.sent >= me.lines.length && base + part.length === me.lines.length && end(me), e => fail(me, e));
  }
  function fail(me, e) { if (cur !== me) return; end(me); const c = e?.code; if (c === 'not_granted') off = true; if (c === 'rate_limited' && synth) tts = null;
    me.onFail?.(c === 'not_granted' ? 'Vorlesen ist ausgeschaltet' : c === 'rate_limited' ? (synth ? 'Tippe noch einmal für die Gerätestimme' : 'Gerade nicht möglich, bitte später') : c === 'busy' ? 'Beende zuerst die Spracheingabe' : /stop|abort|cancel|replaced/.test(c || '') ? '' : 'Vorlesen hat nicht geklappt'); tell(); }
  function device(me) {
    const run = me.run = (me.run || 0) + 1, x = me.lines[me.i]; if (!x) return end(me); tell();
    const u = me.u = new SpeechSynthesisUtterance(x.text); u.lang = 'de-DE'; u.rate = rate; const v = synth.getVoices().find(v => v.lang.replace('_', '-').startsWith('de')); if (v) u.voice = v;
    u.onend = () => { if (cur === me && me.run === run && !me.paused) { me.i++; device(me); } }; u.onerror = e => { if (cur === me && me.run === run && !/interrupted|canceled/.test(e.error)) fail(me, {}); }; synth.speak(u);
  }
  const stop = () => { const me = cur; if (!me) return; cur = null; if (me.own) { try { Promise.resolve(tts?.stop()).catch(() => {}); } catch {} } else synth.cancel(); tell(); };
  addEventListener('pagehide', stop);
  return {
    ready, can: () => !off && !!(tts || synth), on: f => subs.push(f), get now() { return cur; }, get rate() { return rate; }, stop,
    start(lines, onFail) { stop(); if (off) return; cur = { lines, i: 0, sent: 0, own: !!tts, paused: false, onFail }; tell(); if (cur.own) more(cur); else { synth.cancel(); device(cur); } },
    toggle() { const me = cur; if (!me) return; me.paused = !me.paused; if (me.own) Promise.resolve(me.paused ? tts.pause() : tts.resume()).catch(() => {}); else if (me.paused) { me.run++; synth.cancel(); } else device(me); tell(); },
    speed() { const l = [.85, 1, 1.2, 1.4]; rate = l[(l.indexOf(rate) + 1) % l.length]; if (cur?.own) { try { Promise.resolve(tts.setRate(rate)).catch(() => {}); } catch {} } else if (cur && !cur.paused) { cur.run++; synth.cancel(); device(cur); } tell(); },
  };
})();
