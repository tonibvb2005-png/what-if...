// Musikvorschläge: [Titel, Interpret oder Komponist, Sprache, Hinweis]. d = Deutsch, e = Englisch, l = Latein und ohne Worte
const MUSIC = [
['Hip-Hop', 'ruby', [
  ['God Is', 'Kanye West', 'e', 'Vom Album Jesus Is King, ein großes Danke an Gott'],
  ['Use This Gospel', 'Kanye West', 'e', 'Bitte um Schutz auf dem Weg'],
  ['Selah', 'Kanye West', 'e', 'Halleluja mit Chor und Wucht'],
  ['I’ll Find You', 'Lecrae', 'e', 'Hip-Hop für schwere Zeiten, mit Tori Kelly'],
  ['Melodie', 'Symba', 'd', 'Dank und Bitte an Gott, mitten in Berlin. Beginnt mit einem Schimpfwort'],
  ['Amen Bruder', 'O’Bros', 'd', 'Deutscher Rap von zwei Brüdern aus München'],
  ['Follow God', 'Kanye West', 'e', 'Kurz und schnell, auch vom Album Jesus Is King'],
  ['Good Day', 'Forrest Frank', 'e', 'Gute Laune und Dankbarkeit'],
  ['UP!', 'Forrest Frank', 'e', 'Energie für den Tag, mit Connor Price'],
  ['Coming In Hot', 'Andy Mineo Lecrae', 'e', 'Zwei Rapper mit viel Bass'],
  ['Tell the World', 'Lecrae', 'e', 'Von der Erlösung erzählen, mit Mali Music']]],
['Gospel', 'gold', [
  ['Revelation 19:1', 'Sunday Service Choir', 'e', 'Der Chor aus Kanyes Sunday Service singt Offb 19,1'],
  ['Father I Stretch My Hands', 'Pastor T.L. Barrett', 'e', 'Das Original, das Kanye gesampelt hat'],
  ['I Smile', 'Kirk Franklin', 'e', 'Lächeln, obwohl es regnet'],
  ['Take Me to the King', 'Tamela Mann', 'e', 'Müde zu Jesus kommen'],
  ['Every Praise', 'Hezekiah Walker', 'e', 'Gospelchor zum Mitklatschen'],
  ['Oh Happy Day', 'The Edwin Hawkins Singers', 'e', 'Der Gospelklassiker über die Taufe'],
  ['Up Above My Head', 'Sister Rosetta Tharpe', 'e', 'Gospel mit E-Gitarre, Wurzel des Rock’n’Roll']]],
['Moderner Lobpreis', 'cobalt', [
  ['Hard Fought Hallelujah', 'Brandon Lake', 'e', 'Gott loben, wenn es Kraft kostet'],
  ['Lege deine Sorgen nieder', 'Sefora Nelson', 'd', 'Alles bei Gott ablegen'],
  ['Mittelpunkt', 'Outbreakband', 'd', 'Jesus in die Mitte stellen'],
  ['Weil du es sagst', 'Outbreakband', 'd', 'Vertrauen auf Gottes Wort'],
  ['Du machst alles neu', 'Koenige & Priester', 'd', 'Deutscher Pop über einen Neuanfang'],
  ['Anker in der Zeit', 'Albert Frey', 'd', 'Ein Lied, das viele Gemeinden singen'],
  ['Herr, ich komme zu dir', 'Albert Frey', 'd', 'Ruhig, zum Ankommen im Gebet'],
  ['Wo ich auch stehe', 'Albert Frey', 'd', 'Nah an Psalm 139'],
  ['What a Beautiful Name', 'Hillsong Worship', 'e', 'Der Name Jesu'],
  ['Oceans', 'Hillsong UNITED', 'e', 'Petrus geht auf dem Wasser'],
  ['10,000 Reasons', 'Matt Redman', 'e', 'Nach Psalm 103'],
  ['Goodness of God', 'Bethel Music', 'e', 'Rückblick auf Gottes Güte'],
  ['Way Maker', 'Leeland', 'e', 'Gott bahnt Wege'],
  ['Praise', 'Elevation Worship', 'e', 'Laut und voller Energie'],
  ['Graves into Gardens', 'Elevation Worship', 'e', 'Aus Gräbern werden Gärten'],
  ['How Great Is Our God', 'Chris Tomlin', 'e', 'Weltweit gesungen'],
  ['Lord, I Need You', 'Matt Maher', 'e', 'Von einem katholischen Musiker'],
  ['Gratitude', 'Brandon Lake', 'e', 'Nur ein Halleluja zu geben']]],
['Trost und Hoffnung', 'violet', [
  ['Von guten Mächten', 'Siegfried Fietz', 'd', 'Dietrich Bonhoeffers Text aus der Haft'],
  ['Der Herr segne dich', 'Martin Pepper', 'd', 'Ein gesungener Segen'],
  ['It Is Well', 'Bethel Music', 'e', 'Frieden mitten im Sturm'],
  ['Even If', 'MercyMe', 'e', 'Hoffen, auch wenn es nicht gut ausgeht'],
  ['Scars in Heaven', 'Casting Crowns', 'e', 'Für Trauernde'],
  ['You Say', 'Lauren Daigle', 'e', 'Wer du in Gottes Augen bist'],
  ['I Can Only Imagine', 'MercyMe', 'e', 'Wie es bei Gott sein wird'],
  ['I Shall Not Want', 'Audrey Assad', 'e', 'Nach Psalm 23, sehr ruhig'],
  ['Amazing Grace', 'Judy Collins', 'e', 'Das Lied eines bekehrten Sklavenhändlers']]],
['Stille und Gebet', 'green', [
  ['Laudate omnes gentes', 'Taizé', 'l', 'Lobt den Herrn, alle Völker'],
  ['Nada te turbe', 'Taizé', 'l', 'Spanisch, nach Teresa von Ávila: Nichts soll dich ängstigen'],
  ['Ubi caritas', 'Taizé', 'l', 'Wo Liebe ist, da ist Gott'],
  ['Bless the Lord', 'Taizé', 'e', 'Kurz und immer wieder von vorn'],
  ['Be Still, My Soul', 'Libera', 'e', 'Knabenchor, sei still, meine Seele'],
  ['Salve Regina', 'Benedictine Monks of Santo Domingo de Silos', 'l', 'Gregorianischer Choral'],
  ['Spiegel im Spiegel', 'Arvo Pärt', 'l', 'Ohne Worte, gut beim Beten']]],
['Klassische Kirchenmusik', 'gold', [
  ['Großer Gott, wir loben dich', '', 'd', 'Das bekannteste deutsche Kirchenlied'],
  ['Jesus bleibet meine Freude', 'Johann Sebastian Bach', 'd', 'Aus der Kantate BWV 147'],
  ['Wachet auf, ruft uns die Stimme', 'Johann Sebastian Bach', 'd', 'Die klugen Jungfrauen aus Mt 25'],
  ['Lobe den Herren', 'Johann Sebastian Bach', 'd', 'Festlich, mit Chor'],
  ['Hallelujah aus Messiah', 'Georg Friedrich Händel', 'e', 'Das berühmteste Halleluja'],
  ['Ave verum corpus', 'Wolfgang Amadeus Mozart', 'l', 'Drei Minuten über den Leib Christi'],
  ['Panis angelicus', 'César Franck', 'l', 'Brot der Engel, nach Thomas von Aquin'],
  ['Locus iste', 'Anton Bruckner', 'l', 'Dieser Ort ist von Gott geschaffen'],
  ['In paradisum', 'Gabriel Fauré', 'l', 'Aus dem Requiem: Engel geleiten dich'],
  ['Ave Maria', 'Franz Schubert', 'd', 'Oft bei Hochzeiten zu hören']]],
['Advent und Weihnachten', 'ruby', [
  ['Stille Nacht', 'Regensburger Domspatzen', 'd', 'Zum ersten Mal 1818 in Oberndorf gesungen'],
  ['Es ist ein Ros entsprungen', 'Michael Praetorius', 'd', 'Der Spross aus der Wurzel Jesse'],
  ['Tochter Zion', 'Georg Friedrich Händel', 'd', 'Dein König kommt zu dir'],
  ['Transeamus usque Bethlehem', 'Joseph Schnabel', 'l', 'Lasst uns nach Betlehem gehen'],
  ['O Holy Night', 'Nat King Cole', 'e', 'Die Nacht, in der alles neu wird'],
  ['Mary, Did You Know?', 'Pentatonix', 'e', 'Fragen an Maria, a cappella'],
  ['O Come, O Come Emmanuel', 'for KING & COUNTRY', 'e', 'Alter Adventsgesang, neu gespielt'],
  ['Adeste Fideles', 'Andrea Bocelli', 'l', 'Herbei, o ihr Gläubigen']]],
['Fastenzeit und Ostern', 'violet', [
  ['O Haupt voll Blut und Wunden', 'Johann Sebastian Bach', 'd', 'Aus der Matthäuspassion'],
  ['Stabat Mater', 'Giovanni Battista Pergolesi', 'l', 'Maria unter dem Kreuz'],
  ['Miserere mei, Deus', 'Gregorio Allegri Tenebrae', 'l', 'Psalm 51, mit dem berühmten hohen C'],
  ['Were You There', 'Johnny Cash', 'e', 'Warst du dabei, als sie ihn kreuzigten?'],
  ['Christ ist erstanden', 'Mainzer Domchor', 'd', 'Eines der ältesten deutschen Osterlieder'],
  ['Living Hope', 'Phil Wickham', 'e', 'Lebendige Hoffnung'],
  ['Glorious Day', 'Passion', 'e', 'Aus dem Grab ins Leben'],
  ['Christ Is Risen', 'Matt Maher', 'e', 'Osterjubel']]],
];
const ARTISTS = [
  ['O’Bros', 'd', 'Christlicher Rap aus München'], ['Outbreakband', 'd', 'Junger Lobpreis'], ['Koenige & Priester', 'd', 'Pop mit klarer Botschaft'], ['Albert Frey', 'd', 'Lieder zum Beten'], ['Sefora Nelson', 'd', 'Singer-Songwriterin, sehr persönlich'],
  ['Sunday Service Choir', 'e', 'Der Gospelchor um Kanye West'], ['Lecrae', 'e', 'Hip-Hop über Glaube und Zweifel'], ['Kirk Franklin', 'e', 'Gospel, der modern klingt'], ['Forrest Frank', 'e', 'Gut gelaunter Pop und Hip-Hop'], ['Maverick City Music', 'e', 'Lobpreis trifft Gospel'],
  ['Matt Maher', 'e', 'Katholischer Songwriter'], ['Audrey Assad', 'e', 'Leise Gebete am Klavier'], ['Brandon Lake', 'e', 'Rau und kraftvoll'],
  ['Taizé', 'l', 'Einfache Gesänge zum Wiederholen'], ['Regensburger Domspatzen', 'd', 'Knabenchor mit tausendjähriger Geschichte'], ['Arvo Pärt', 'l', 'Musik aus Stille'],
];
const spotify = (t, a = '') => 'https://open.spotify.com/search/' + encodeURIComponent(`${t} ${a}`.trim());
// Lied des Tages: im Advent, an Weihnachten, in der Fasten- und Osterzeit aus der passenden Liste
function songOf(date) {
  const s = churchDay(date), w = s.season + ' ' + (s.name || ''), n = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  const pool = /Advent|Weihnacht/.test(w) ? MUSIC[6][2] : /Fasten|Oster|Kar/.test(w) && n % 2 ? MUSIC[7][2] : MUSIC.slice(0, 6).flatMap(g => g[2]);
  const st = pool.length === 8 ? 3 : 37; return pool[n * st % pool.length];
}
if (typeof module !== 'undefined') module.exports = { MUSIC, ARTISTS };
