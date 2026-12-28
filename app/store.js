// Merkt sich Fortschritt, Lieblingsverse und Notizen. Immer auf dem Gerät;
// läuft die App in Claude, zusätzlich im privaten Speicher der angemeldeten Person.
const store = (() => {
  const KEY = 'wort-und-licht', subs = [];
  let items = {}, ref = null, timer = 0, writing = false, dirty = false;
  try { items = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };
  const merge = other => { // je Eintrag gewinnt der jüngste Stand
    let theirs = false, ours = false;
    for (const k in other) if (!items[k] || other[k].t > items[k].t) { items[k] = other[k]; theirs = true; }
    for (const k in items) if (!other[k] || items[k].t > other[k].t) ours = true;
    return { theirs, ours };
  };
  async function push() {
    if (!ref || writing) { dirty = true; return; }
    writing = true; dirty = false;
    try {
      const s = await ref.get();
      if (s.exists) merge(JSON.parse(s.data().json));
      if (!s.metadata?.fromCache) await ref.set({ json: JSON.stringify(items) });
      local();
    } catch { /* bleibt auf dem Gerät, nächster Versuch bei der nächsten Änderung */ }
    writing = false; if (dirty) later();
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(push, 800); };
  (async () => {
    try {
      const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
      const id = db && user && await user.id(); if (!id) return;
      ref = db.doc(`data/users/${id}/stand`);
      ref.onSnapshot(s => {
        const r = merge(s.exists ? JSON.parse(s.data().json) : {});
        if (r.theirs) { local(); subs.forEach(f => f()); }
        if (r.ours && !s.metadata?.fromCache) later();
      }, () => {});
    } catch {}
  })();
  return {
    get: k => items[k]?.v ?? null,
    set(k, v) { items[k] = { v, t: Date.now() }; local(); later(); },
    keys: p => Object.keys(items).filter(k => k.startsWith(p) && items[k].v != null).sort((a, b) => items[b].t - items[a].t),
    onSync: f => subs.push(f),
    dump: () => JSON.stringify(items),
    // Sicherung einspielen: je Eintrag gewinnt der jüngste Stand. ok prüft jeden Eintrag.
    restore(text, ok) {
      const other = {}, raw = JSON.parse(text), max = Date.now(); let n = 0;
      for (const k in raw) if (raw[k] && Number.isFinite(raw[k].t) && ok(k, raw[k].v ?? null)) { other[k] = { v: raw[k].v ?? null, t: Math.min(raw[k].t, max) }; n++; }
      if (n) { merge(other); local(); later(); } return n;
    },
  };
})();
