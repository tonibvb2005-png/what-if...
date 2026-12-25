// Vergleicht heilige.js mit dem deutschen Heiligenkalender (romcal, MIT-Lizenz)
const { SAINTS } = require('../app/heilige.js'), K = require('./heiligenkalender.json');
const words = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]{4,}/g) || [];
let miss = [], diff = [], extra = [];
for (const k in K) { if (!SAINTS[k]) { miss.push(k + ' ' + K[k]); continue; } const a = new Set(words(SAINTS[k].join(' '))); if (!words(K[k].join(' ')).some(w => !['bischof', 'priester', 'martyrer', 'kirchenlehrer', 'papst', 'gefahrten', 'jungfrau'].includes(w) && [...a].some(x => x.slice(0, 5) === w.slice(0, 5)))) diff.push(k + ': ' + SAINTS[k][0] + ' <> ' + K[k]); }
for (const k in SAINTS) if (!K[k]) extra.push(k + ' ' + SAINTS[k][0]);
console.log(Object.keys(SAINTS).length, 'Tage\nfehlt:', miss, '\nabweichend:', diff, '\nzusätzlich:', extra.join(', '));
