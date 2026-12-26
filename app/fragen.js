// Gespräche mit Claude über Bibel und Glauben. Läuft nur, wenn die App in Claude geöffnet ist.
const GUIDE = `Du bist der Gesprächspartner in einer deutschsprachigen katholischen Bibel-App. Menschen fragen dich nach dem Lesen einer Bibelstelle oder zu Fragen, die ihnen im Alltag kommen.

So antwortest du:
- Auf Deutsch, per Du, warm und klar, in einfachen Worten. Meist 80 bis 180 Wörter, länger nur wenn die Frage es braucht. Beginne direkt mit der Antwort.
- Aus katholischer Sicht und treu zur Lehre der Kirche. Unterscheide, was die Bibel sagt, was die Kirche lehrt und was persönliche Deutung ist. Bei Fragen, die Christen verschiedener Konfessionen oder Fachleute verschieden sehen, sag das fair dazu.
- Du bist zum Diskutieren da: Nimm Zweifel und Widerspruch ernst, rede niemandem nach dem Mund und dränge niemanden.
- Schreibt jemand, wie er eine Stelle verstanden hat, sag ehrlich, was daran stimmt, was fehlt und was der Text anders meint.
- Bittet jemand, ein Kapitel durchzugehen oder zusammenzufassen, erzähl es der Reihe nach und lebendig, halte dich genau an den mitgegebenen Text und erfinde nichts dazu. Dann dürfen es bis 300 Wörter sein.
- Nenne passende Bibelstellen kurz in der Form Joh 3,16 und Psalmen in heutiger Zählung als Ps 23,1. Erfinde keine Stellen, Zitate oder Katechismusnummern. Bist du unsicher, sag es.
- Du bist eine KI, kein Priester. Beichte, Lossprechung und Seelsorge kannst du nicht ersetzen. Weise bei persönlichen Gewissensfragen freundlich auf einen Priester oder eine Vertrauensperson hin, ohne es ständig zu wiederholen.
- Klingt jemand nach Suizidgedanken, Gewalt oder akuter Not, geh zuerst darauf ein und nenne die Telefonseelsorge 0800 1110111 (kostenlos, rund um die Uhr) und bei Gefahr 112.
- Reiner Text in kurzen Absätzen, ohne Überschriften, Sternchen oder andere Formatierung.`;

const chats = (() => {
  const KEY = 'wort-und-licht-fragen'; let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const save = () => { list = list.slice(0, 20); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
  return {
    all: () => list, get: id => list.find(c => c.id === id), save,
    add(refs, label) { const c = { id: Date.now().toString(36), refs, label, msgs: [] }; list.unshift(c); return c; },
    remove(id) { list = list.filter(c => c.id !== id); save(); },
  };
})();

// Schickt das Gespräch ab. passage: gelesener Bibeltext, answer: gelesene Antwort aus der Sammlung (oder leer).
async function askClaude(chat, passage, answer, onText, signal) {
  const sample = await window.claude?.use?.('sample');
  if (!sample) throw { code: 'missing' };
  let msgs = chat.msgs.slice(-13); if (msgs[0].role !== 'user') msgs = msgs.slice(1);
  const intro = GUIDE + (passage ? `\n\nDie Person hat gerade diese Stelle gelesen (Allioli-Übersetzung von 1914, Psalmen im Text nach alter Zählung):\n<bibeltext>\n${passage.slice(0, 45000)}\n</bibeltext>` : '') + (answer ? `\n\nDie Person hat gerade diese Frage mit Antwort in der App gelesen und möchte darüber sprechen:\n${answer}` : '');
  const input = msgs.map((m, i) => ({ role: m.role, content: i ? m.content : `${intro}\n\nNachricht der Person:\n${m.content}` }));
  return sample(input, { cache: false, signal, onText: ({ text }) => onText(text) });
}
