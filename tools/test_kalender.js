const assert = require('assert'), { churchDay: c, easter, verseSlot } = require('../app/kalender.js');
const n = (y, m, d) => c(new Date(y, m - 1, d));
assert.equal(easter(2027).toDateString(), new Date(2027, 2, 28).toDateString());
assert.equal(easter(2026).toDateString(), new Date(2026, 3, 5).toDateString());
const T = [[2026,12,25,'Weihnachten, Geburt des Herrn','weiß'],[2026,12,26,'Heiliger Stephanus','rot'],[2026,12,27,'Fest der Heiligen Familie','weiß'],[2027,1,10,'Taufe des Herrn','weiß'],
  [2027,1,17,'2. Sonntag im Jahreskreis','grün'],[2027,2,10,'Aschermittwoch','violett'],[2027,2,14,'1. Fastensonntag','violett'],[2027,3,7,'4. Fastensonntag','rosa'],[2027,3,21,'Palmsonntag','rot'],
  [2027,3,25,'Gründonnerstag','weiß'],[2027,3,26,'Karfreitag','rot'],[2027,5,6,'Christi Himmelfahrt','weiß'],[2027,5,16,'Pfingsten','rot'],[2027,5,27,'Fronleichnam','weiß'],
  [2027,11,21,'Christkönigssonntag','weiß'],[2027,11,28,'1. Adventssonntag','violett'],[2026,11,29,'1. Adventssonntag','violett'],[2026,12,13,'3. Adventssonntag','rosa'],[2027,8,15,'Mariä Aufnahme in den Himmel','weiß'],[2027,11,14,'33. Sonntag im Jahreskreis','grün']];
for (const [y, m, d, name, col] of T) { const r = n(y, m, d); assert.deepEqual([r.name, r.color], [name, col], `${y}-${m}-${d} ${JSON.stringify(r)}`); }
const s = (d, h) => verseSlot(new Date(2026, 11, d, h));
assert.equal(s(25, 7).slot, s(25, 17).slot); assert.equal(s(25, 18).slot, s(25, 7).slot + 1); assert.equal(s(26, 5).slot, s(25, 18).slot); assert.equal(s(26, 6).slot, s(25, 18).slot + 1);
console.log('Kalender in Ordnung');
