// Tagesvers-Takt und Kirchenjahr (Deutschland). Reine Funktionen, ohne Seite testbar.
const dayNo = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Zwei Verse am Tag: ab 6 Uhr und ab 18 Uhr. Das Widget rechnet genauso.
function verseSlot(now) {
  const h = now.getHours(), day = dayNo(now);
  const evening = h < 6 || h >= 18;
  const slot = (h < 6 ? day - 1 : day) * 2 + (evening ? 1 : 0);
  return { slot, evening };
}

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
}
const advent1 = y => { const x = new Date(y, 11, 25); return addDays(x, -((x.getDay() || 7) + 21)); };

const FIXED = { // 'Monat-Tag': [Name, Farbe]
  '1-1': ['Hochfest der Gottesmutter Maria', 'weiß'], '1-6': ['Erscheinung des Herrn', 'weiß'], '2-2': ['Darstellung des Herrn', 'weiß'],
  '3-19': ['Heiliger Josef', 'weiß'], '3-25': ['Verkündigung des Herrn', 'weiß'], '4-25': ['Heiliger Markus', 'rot'], '5-3': ['Heilige Philippus und Jakobus', 'rot'],
  '6-24': ['Geburt Johannes des Täufers', 'weiß'], '6-29': ['Heilige Petrus und Paulus', 'rot'], '7-3': ['Heiliger Thomas', 'rot'], '7-22': ['Heilige Maria Magdalena', 'weiß'],
  '7-25': ['Heiliger Jakobus', 'rot'], '8-6': ['Verklärung des Herrn', 'weiß'], '8-10': ['Heiliger Laurentius', 'rot'], '8-15': ['Mariä Aufnahme in den Himmel', 'weiß'],
  '9-8': ['Mariä Geburt', 'weiß'], '9-14': ['Kreuzerhöhung', 'rot'], '9-29': ['Heilige Erzengel Michael, Gabriel und Rafael', 'weiß'], '10-2': ['Heilige Schutzengel', 'weiß'],
  '10-4': ['Heiliger Franz von Assisi', 'weiß'], '10-7': ['Unsere Liebe Frau vom Rosenkranz', 'weiß'], '11-1': ['Allerheiligen', 'weiß'], '11-2': ['Allerseelen', 'violett'],
  '11-11': ['Heiliger Martin', 'weiß'], '11-19': ['Heilige Elisabeth', 'weiß'], '11-30': ['Heiliger Andreas', 'rot'], '12-6': ['Heiliger Nikolaus', 'violett'],
  '12-8': ['Mariä Empfängnis', 'weiß'], '12-25': ['Weihnachten, Geburt des Herrn', 'weiß'], '12-26': ['Heiliger Stephanus', 'rot'],
  '12-27': ['Heiliger Johannes, Evangelist', 'weiß'], '12-28': ['Unschuldige Kinder', 'rot'],
};
const TOP = ['1-1', '1-6', '2-2', '6-24', '6-29', '8-6', '8-15', '9-14', '11-1', '11-2', '12-25']; // gehen einem Sonntag im Jahreskreis vor

// → { name, season, color } ; name ist leer an gewöhnlichen Werktagen
function churchDay(date) {
  const y = date.getFullYear(), n = dayNo(date), dow = date.getDay(), E = dayNo(easter(y)), o = n - E;
  const A = dayNo(advent1(y)), xmas = dayNo(new Date(y, 11, 25)), epi = new Date(y, 0, 6);
  const baptism = dayNo(addDays(epi, 7 - epi.getDay())), key = `${date.getMonth() + 1}-${date.getDate()}`, fix = FIXED[key];
  let season, color, name = '';
  if (n >= xmas || n <= baptism) [season, color] = ['Weihnachtszeit', 'weiß'];
  else if (n >= A) [season, color] = ['Advent', 'violett'];
  else if (o >= -46 && o < 0) [season, color] = o < -3 ? ['Fastenzeit', 'violett'] : ['Die drei österlichen Tage', o === -1 ? 'weiß' : o === -2 ? 'rot' : 'weiß'];
  else if (o >= 0 && o <= 49) [season, color] = ['Osterzeit', 'weiß'];
  else [season, color] = ['Jahreskreis', 'grün'];
  const mov = { '-46': ['Aschermittwoch', 'violett'], '-7': ['Palmsonntag', 'rot'], '-3': ['Gründonnerstag', 'weiß'], '-2': ['Karfreitag', 'rot'], '-1': ['Karsamstag', 'violett'], 0: ['Ostersonntag', 'weiß'], 1: ['Ostermontag', 'weiß'], 7: ['Sonntag der göttlichen Barmherzigkeit', 'weiß'], 39: ['Christi Himmelfahrt', 'weiß'], 49: ['Pfingsten', 'rot'], 50: ['Pfingstmontag', 'rot'], 56: ['Dreifaltigkeitssonntag', 'weiß'], 60: ['Fronleichnam', 'weiß'], 68: ['Heiligstes Herz Jesu', 'weiß'] }[o];
  const set = ([a, b]) => { name = a; color = b; };
  if (mov) set(mov);
  else if (n === baptism) set(['Taufe des Herrn', 'weiß']);
  else if (n === A - 7) set(['Christkönigssonntag', 'weiß']);
  else if (dow === 0 && !(fix && (TOP.includes(key)) && !['Advent', 'Fastenzeit', 'Osterzeit'].includes(season))) {
    if (season === 'Advent') set([`${(n - A) / 7 + 1}. Adventssonntag`, (n - A) / 7 === 2 ? 'rosa' : 'violett']);
    else if (season === 'Fastenzeit') set([`${(o + 42) / 7 + 1}. Fastensonntag`, o === -21 ? 'rosa' : 'violett']);
    else if (season === 'Osterzeit') name = `${o / 7 + 1}. Sonntag der Osterzeit`;
    else if (season === 'Weihnachtszeit') name = n > xmas ? 'Fest der Heiligen Familie' : '2. Sonntag nach Weihnachten';
    else name = (o < 0 ? (n - baptism) / 7 + 1 : 34 - (A - 7 - n) / 7) + '. Sonntag im Jahreskreis';
  } else if (fix && !(o >= -7 && o <= 7)) set(fix); // in Kar- und Osterwoche fallen Feste aus
  return { name, season, color };
}
if (typeof module !== 'undefined') module.exports = { verseSlot, easter, advent1, churchDay, dayNo };
