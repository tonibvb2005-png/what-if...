// Inhalte der App: Bücher, Lesewege, Gebete. Psalmen im Text nach Vulgata-Zählung (Ps 22 = heute Ps 23).
// Buch: [Kürzel, Datei, Kapitel, Name]
const BOOK_GROUPS = [
  ['Altes Testament', [
    ['Die fünf Bücher Mose', [['Gen',1,50,'Genesis'],['Ex',2,40,'Exodus'],['Lev',3,27,'Levitikus'],['Num',4,36,'Numeri'],['Dtn',5,34,'Deuteronomium']]],
    ['Geschichte Israels', [['Jos',6,24,'Josua'],['Ri',7,21,'Richter'],['Rut',8,4,'Rut'],['1 Sam',9,31,'1. Samuel'],['2 Sam',10,24,'2. Samuel'],['1 Kön',11,22,'1. Könige'],['2 Kön',12,25,'2. Könige'],['1 Chr',13,29,'1. Chronik'],['2 Chr',14,36,'2. Chronik'],['Esra',15,10,'Esra'],['Neh',16,13,'Nehemia'],['Tob',69,14,'Tobit'],['Jdt',67,16,'Judit'],['Est',17,16,'Ester'],['1 Makk',72,16,'1. Makkabäer'],['2 Makk',73,15,'2. Makkabäer']]],
    ['Weisheit und Psalmen', [['Ijob',18,42,'Ijob'],['Ps',19,150,'Psalmen'],['Spr',20,31,'Sprichwörter'],['Koh',21,12,'Kohelet'],['Hld',22,8,'Hohelied'],['Weish',68,19,'Weisheit'],['Sir',70,51,'Jesus Sirach']]],
    ['Propheten', [['Jes',23,66,'Jesaja'],['Jer',24,52,'Jeremia'],['Klgl',25,5,'Klagelieder'],['Bar',71,6,'Baruch'],['Ez',26,48,'Ezechiel'],['Dan',27,14,'Daniel'],['Hos',28,14,'Hosea'],['Joel',29,3,'Joel'],['Am',30,9,'Amos'],['Obd',31,1,'Obadja'],['Jona',32,4,'Jona'],['Mi',33,7,'Micha'],['Nah',34,3,'Nahum'],['Hab',35,3,'Habakuk'],['Zef',36,3,'Zefanja'],['Hag',37,2,'Haggai'],['Sach',38,14,'Sacharja'],['Mal',39,4,'Maleachi']]]]],
  ['Neues Testament', [
    ['Evangelien und Apostelgeschichte', [['Mt',40,28,'Matthäus'],['Mk',41,16,'Markus'],['Lk',42,24,'Lukas'],['Joh',43,21,'Johannes'],['Apg',44,28,'Apostelgeschichte']]],
    ['Briefe des Paulus', [['Röm',45,16,'Römer'],['1 Kor',46,16,'1. Korinther'],['2 Kor',47,13,'2. Korinther'],['Gal',48,6,'Galater'],['Eph',49,6,'Epheser'],['Phil',50,4,'Philipper'],['Kol',51,4,'Kolosser'],['1 Thess',52,5,'1. Thessalonicher'],['2 Thess',53,3,'2. Thessalonicher'],['1 Tim',54,6,'1. Timotheus'],['2 Tim',55,4,'2. Timotheus'],['Tit',56,3,'Titus'],['Phlm',57,1,'Philemon']]],
    ['Weitere Briefe und Offenbarung', [['Hebr',58,13,'Hebräer'],['Jak',59,5,'Jakobus'],['1 Petr',60,5,'1. Petrus'],['2 Petr',61,3,'2. Petrus'],['1 Joh',62,5,'1. Johannes'],['2 Joh',63,1,'2. Johannes'],['3 Joh',64,1,'3. Johannes'],['Jud',65,1,'Judas'],['Offb',66,22,'Offenbarung']]]]],
];

// Leseweg-Schritt: [Stellen, Titel, Worum es geht]. Mehrere Stellen mit ; getrennt.
const PLANS = [
  { id: 'start', title: 'Jesus kennenlernen', sub: 'Der beste Einstieg, wenn du neu anfängst', color: 'ruby', steps: [
    ['Joh 1,1-18','Am Anfang war das Wort','Johannes beginnt nicht in Betlehem, sondern vor aller Zeit: Gott selbst wird Mensch.'],
    ['Lk 1,26-56','Maria sagt Ja','Der Engel kommt zu Maria. Achte auf ihre Frage und ihre Antwort. Hier steht auch das Magnificat.'],
    ['Lk 2,1-40','Die Geburt in Betlehem','Der Retter der Welt liegt in einer Futterkrippe, und Hirten erfahren es zuerst.'],
    ['Mt 3','Die Taufe im Jordan','Jesus stellt sich in eine Reihe mit den Sündern. Der Vater bekennt sich zu ihm.'],
    ['Mt 4','Versuchung und erste Jünger','Vierzig Tage Wüste, dann der Ruf an einfache Fischer: Folge mir.'],
    ['Joh 2,1-11','Die Hochzeit zu Kana','Das erste Zeichen Jesu geschieht auf Bitten seiner Mutter.'],
    ['Mt 5','Die Bergpredigt: Seligpreisungen','Jesus dreht um, was als Glück gilt. Welche Seligpreisung trifft dich?'],
    ['Mt 6','Die Bergpredigt: Beten und Vertrauen','Hier lehrt Jesus das Vaterunser und sagt, warum wir uns nicht sorgen müssen.'],
    ['Mt 7','Die Bergpredigt: Auf Fels gebaut','Hören allein reicht nicht. Es geht darum, danach zu leben.'],
    ['Mk 2','Er vergibt Sünden','Vier Freunde decken ein Dach ab. Jesus heilt zuerst das Herz, dann den Körper.'],
    ['Lk 7,36-50','Die Sünderin','Eine Frau weint zu seinen Füßen. Wem viel vergeben wird, der liebt viel.'],
    ['Lk 8,4-15','Der Sämann','Vier Böden, ein Samen. Welcher Boden bist du gerade?'],
    ['Mk 4,35-40','Der Sturm auf dem See','Die Jünger haben Angst, Jesus schläft. Eine Stelle für unruhige Tage.'],
    ['Lk 10,25-42','Der barmherzige Samariter','Wer ist mein Nächster? Danach: Marta, die schafft, und Maria, die zuhört.'],
    ['Lk 15','Der verlorene Sohn','Vielleicht das schönste Gleichnis. So sieht Gott dich an, wenn du umkehrst.'],
    ['Joh 4,1-42','Die Frau am Brunnen','Jesus spricht mit einer, der alle ausweichen, und bietet ihr lebendiges Wasser an.'],
    ['Joh 6,22-71','Das Brot des Lebens','Grundlage für den katholischen Glauben an die Eucharistie. Viele gehen weg, Petrus bleibt.'],
    ['Mt 16,13-28','Du bist Petrus','Jesus baut seine Kirche und spricht zum ersten Mal vom Kreuz.'],
    ['Lk 9,28-36','Die Verklärung','Ein kurzer Blick auf die Herrlichkeit, bevor der Weg nach Jerusalem führt.'],
    ['Joh 10,1-18','Der gute Hirt','Er kennt die Seinen und gibt sein Leben für sie.'],
    ['Joh 11,1-45','Lazarus','Jesus weint. Und dann ruft er den Toten heraus.'],
    ['Joh 13','Die Fußwaschung','Der Herr kniet vor seinen Jüngern und gibt ihnen ein neues Gebot.'],
    ['Lk 22,1-38','Das letzte Abendmahl','Dies ist mein Leib. Bei jeder Messe hörst du diese Worte.'],
    ['Joh 14','Der Weg, die Wahrheit, das Leben','Abschiedsworte, die trösten: Euer Herz bange nicht.'],
    ['Joh 15','Der Weinstock','Bleibt in mir. Was bedeutet das für deinen Alltag?'],
    ['Lk 22,39-71','Getsemani','Jesus hat Angst und betet trotzdem: Nicht mein Wille, sondern deiner.'],
    ['Lk 23','Das Kreuz','Lies langsam. Achte auf das, was Jesus am Kreuz zum Schächer sagt.'],
    ['Joh 20','Der Stein ist weg','Maria Magdalena, Petrus, Thomas: Drei Menschen begegnen dem Auferstandenen.'],
    ['Lk 24,13-53','Der Weg nach Emmaus','Sie erkennen ihn am Brotbrechen. So ist es bis heute.'],
    ['Apg 2','Pfingsten','Der Heilige Geist kommt, und die Kirche beginnt. Jetzt geht die Geschichte mit dir weiter.'] ] },
  { id: 'story', title: 'Die große Geschichte', sub: 'Der rote Faden von der Schöpfung bis zur Offenbarung', color: 'cobalt', steps: [
    ['Gen 1;Gen 2','Schöpfung','Alles ist gut, und der Mensch ist Gottes Abbild.'],
    ['Gen 3','Der Bruch','Der Mensch misstraut Gott. Schon hier (Vers 15) steht das erste Versprechen der Rettung.'],
    ['Gen 6;Gen 7;Gen 8;Gen 9,1-17','Noach und der Bund','Gericht und Neuanfang, besiegelt mit dem Regenbogen.'],
    ['Gen 12,1-9;Gen 15','Abraham wird gerufen','Gott beginnt seine Rettung mit einem einzelnen Menschen, der vertraut.'],
    ['Gen 22,1-19','Abraham und Isaak','Eine schwere Stelle. Christen sehen darin ein Vorbild für den Vater, der seinen Sohn hingibt.'],
    ['Gen 28,10-22;Gen 32,22-32','Jakob','Einer, der betrügt und mit Gott ringt, wird zum Stammvater Israels.'],
    ['Gen 37;Gen 39','Josef wird verkauft','Von den Brüdern verraten, im Gefängnis vergessen, und doch nicht verlassen.'],
    ['Gen 45;Gen 50,15-25','Josef vergibt','Gott macht aus Bösem Gutes.'],
    ['Ex 1;Ex 2;Ex 3','Mose am Dornbusch','Gott hört den Schrei seines Volkes und nennt seinen Namen.'],
    ['Ex 12;Ex 14','Pascha und Durchzug','Das Blut des Lammes rettet. Das Abendmahl Jesu knüpft genau hier an.'],
    ['Ex 16;Ex 19;Ex 20','Manna und Zehn Gebote','Brot vom Himmel und ein Bund am Sinai.'],
    ['Ex 32;Ex 34,1-10','Das goldene Kalb','So schnell vergisst das Volk. Gott bleibt barmherzig.'],
    ['Dtn 6;Dtn 30,11-20','Höre, Israel','Wähle das Leben. Jesus nennt dies das wichtigste Gebot.'],
    ['Jos 1;Jos 24,14-28','Ins verheißene Land','Sei stark und mutig.'],
    ['Rut 1;Rut 2;Rut 3;Rut 4','Rut','Eine Fremde bleibt treu und wird zur Urgroßmutter Davids.'],
    ['1 Sam 3;1 Sam 16','Samuel und David','Rede, Herr. Gott sieht das Herz an, nicht das Äußere.'],
    ['1 Sam 17','David und Goliat','Ein Hirtenjunge vertraut mehr als ein ganzes Heer.'],
    ['2 Sam 7;2 Sam 11;2 Sam 12,1-14','Davids Bund und Fall','Verheißung eines ewigen Königs. Und ein König, der schwer sündigt und bereut.'],
    ['Ps 50;Ps 22','Davids Gebete','Das Gebet der Reue und das Gebet des Vertrauens.'],
    ['1 Kön 3;1 Kön 8,1-30','Salomo und der Tempel','Weisheit als Geschenk, und ein Haus für Gottes Gegenwart.'],
    ['1 Kön 18;1 Kön 19,1-18','Elija','Feuer auf dem Karmel, dann Erschöpfung. Gott kommt im leisen Säuseln.'],
    ['Jes 6;Jes 9,1-7','Jesaja sieht den Kommenden','Ein Kind ist uns geboren, siebenhundert Jahre vor Betlehem.'],
    ['Jes 52,13-15;Jes 53','Der leidende Gottesknecht','Lies das Kapitel und denke dabei an den Karfreitag.'],
    ['Jer 1;Jer 31,31-34','Jeremia und der neue Bund','Gott will sein Gesetz ins Herz schreiben.'],
    ['Ez 36,24-28;Ez 37,1-14','Die Totengebeine','Im Exil scheint alles tot. Gottes Geist macht lebendig.'],
    ['Dan 3;Dan 6','Treue im Exil','Feuerofen und Löwengrube.'],
    ['Tob 5;Tob 12','Tobit und Rafael','Ein Engel als Weggefährte. Dieses Buch fehlt in evangelischen Bibeln.'],
    ['2 Makk 7','Die sieben Brüder','Glaube an die Auferstehung, kurz vor der Zeit Jesu.'],
    ['Lk 1','Die Zeit ist erfüllt','Zacharias, Elisabet und Maria: Das lange Warten endet.'],
    ['Lk 2','Jesus wird geboren','Das Versprechen aus Genesis 3 wird wahr.'],
    ['Mk 1','Das Reich Gottes ist nahe','Kehrt um und glaubt an das Evangelium.'],
    ['Mt 26','Der neue Bund','Abendmahl, Getsemani, Gefangennahme: Jesus ist das wahre Paschalamm.'],
    ['Mt 27','Kreuzigung','Der Vorhang im Tempel zerreißt. Der Weg zu Gott ist offen.'],
    ['Mt 28','Auferstehung','Der Tod hat nicht das letzte Wort.'],
    ['Apg 1;Apg 2','Himmelfahrt und Pfingsten','Die Kirche wird gesendet.'],
    ['Apg 9,1-31','Aus Saulus wird Paulus','Der größte Gegner wird zum größten Boten.'],
    ['Röm 8','Leben im Geist','Nichts kann uns von der Liebe Gottes trennen.'],
    ['1 Kor 13;1 Kor 15,1-28','Liebe und Auferstehung','Worauf es ankommt und worauf wir hoffen.'],
    ['Offb 1;Offb 12','Der Sieg über das Böse','Christus in Herrlichkeit und die Frau, mit der Sonne bekleidet.'],
    ['Offb 21;Offb 22','Alles wird neu','Das Ziel der Geschichte: Gott wohnt bei den Menschen.'] ] },
  { id: 'trost', title: 'Wenn es schwer ist', sub: 'Zwei Wochen Halt bei Angst, Trauer und Zweifel', color: 'gold', steps: [
    ['Ps 22','Der Herr ist mein Hirt','Lies ihn zweimal: einmal schnell, einmal ganz langsam.'],
    ['Mt 11,25-30','Kommt zu mir','Jesus lädt nicht die Starken ein, sondern die Müden.'],
    ['Ps 90','Unter dem Schutz Gottes','Dieser Psalm wird in der Kirche jeden Sonntagabend gebetet.'],
    ['Jes 43,1-7','Du bist mein','Ersetze Jakob und Israel durch deinen eigenen Namen.'],
    ['Ps 41','Durst nach Gott','Auch Traurigkeit ist ein Gebet.'],
    ['Mk 4,35-40','Mitten im Sturm','Jesus ist mit im Boot.'],
    ['Röm 8,18-39','Nichts kann uns trennen','Paulus schreibt das als einer, der viel gelitten hat.'],
    ['Ps 129','Aus der Tiefe','Ein kurzer Schrei, der in Hoffnung endet.'],
    ['1 Kön 19,1-13','Elija kann nicht mehr','Gott schickt erst Schlaf und Essen, dann ein Wort.'],
    ['Joh 11,17-44','Jesus weint','Gott steht nicht über deiner Trauer, er steht darin.'],
    ['Joh 20,24-29','Thomas zweifelt','Jesus schickt den Zweifler nicht weg.'],
    ['2 Kor 12,7-10','Kraft in der Schwachheit','Meine Gnade genügt dir.'],
    ['Phil 4,4-13','Sorgt euch nicht','Paulus schreibt diese Freude aus dem Gefängnis.'],
    ['Offb 21,1-7','Alle Tränen getrocknet','So endet Gottes Geschichte mit uns.'] ] },
  { id: 'psalm', title: 'Beten mit den Psalmen', sub: 'Ein Psalm für jede Lebenslage', color: 'violet', steps: [
    ['Ps 1','Zwei Wege','Der Eingang zum Psalmenbuch: der Baum am Wasser.'],
    ['Ps 8','Staunen','Bete ihn draußen unter dem Nachthimmel.'],
    ['Ps 12','Wie lange noch?','Klagen ist erlaubt.'],
    ['Ps 18','Die Himmel erzählen','Gott spricht in der Schöpfung und in seinem Wort.'],
    ['Ps 21','Warum hast du mich verlassen','Jesus betet diesen Psalm am Kreuz. Er endet im Lob.'],
    ['Ps 26','Mein Licht und mein Heil','Gegen die Angst.'],
    ['Ps 31','Vergeben','Wie gut es tut, Schuld auszusprechen. Passt vor der Beichte.'],
    ['Ps 33','Kostet und seht','Dank nach überstandener Not.'],
    ['Ps 45','Gott ist unsere Zuflucht','Seid still und erkennt.'],
    ['Ps 50','Erbarme dich','Das Bußgebet der Kirche, jeden Freitag im Stundengebet.'],
    ['Ps 62','Sehnsucht am Morgen','Ein Morgengebet.'],
    ['Ps 102','Lobe den Herrn, meine Seele','Zähle auf, wofür du dankbar bist.'],
    ['Ps 120','Ich hebe meine Augen auf','Für Reisen und neue Wege.'],
    ['Ps 138','Du kennst mich','Gott kennt dich ganz, und das ist gut.'],
    ['Ps 150','Alles lobe den Herrn','Der große Schlussakkord.'] ] },
  { id: 'nt', title: 'Das Neue Testament in 90 Tagen', sub: 'Etwa drei Kapitel am Tag, alle 27 Bücher', color: 'green', auto: true },
];
{ // Neues Testament gleichmäßig auf 90 Tage verteilen
  const ch = BOOK_GROUPS[1][1].flatMap(g => g[1]).flatMap(b => Array.from({ length: b[2] }, (_, i) => [b, i + 1]));
  const p = PLANS.find(p => p.auto);
  p.steps = Array.from({ length: 90 }, (_, d) => {
    const part = ch.slice(Math.round(d * ch.length / 90), Math.round((d + 1) * ch.length / 90));
    const names = []; for (const [b, c] of part) { const l = names.at(-1); l && l[0] === b[3] ? l[2] = c : names.push([b[3], c, c]); }
    return [part.map(([b, c]) => b[0] + ' ' + c).join(';'), names.map(([n, a, z]) => n + ' ' + (a === z ? a : a + '–' + z)).join(', '), ''];
  });
}

const P = {
  vater: 'Vater unser im Himmel,\ngeheiligt werde dein Name.\nDein Reich komme.\nDein Wille geschehe,\nwie im Himmel, so auf Erden.\nUnser tägliches Brot gib uns heute.\nUnd vergib uns unsere Schuld,\nwie auch wir vergeben unsern Schuldigern.\nUnd führe uns nicht in Versuchung,\nsondern erlöse uns von dem Bösen.',
  ave: 'Gegrüßet seist du, Maria, voll der Gnade,\nder Herr ist mit dir.\nDu bist gebenedeit unter den Frauen,\nund gebenedeit ist die Frucht deines Leibes, Jesus',
  aveEnd: 'Heilige Maria, Mutter Gottes,\nbitte für uns Sünder\njetzt und in der Stunde unseres Todes.\nAmen.',
  ehre: 'Ehre sei dem Vater und dem Sohn\nund dem Heiligen Geist.\nWie im Anfang, so auch jetzt und alle Zeit\nund in Ewigkeit. Amen.',
  credo: 'Ich glaube an Gott,\nden Vater, den Allmächtigen,\nden Schöpfer des Himmels und der Erde,\nund an Jesus Christus,\nseinen eingeborenen Sohn, unsern Herrn,\nempfangen durch den Heiligen Geist,\ngeboren von der Jungfrau Maria,\ngelitten unter Pontius Pilatus,\ngekreuzigt, gestorben und begraben,\nhinabgestiegen in das Reich des Todes,\nam dritten Tage auferstanden von den Toten,\naufgefahren in den Himmel;\ner sitzt zur Rechten Gottes,\ndes allmächtigen Vaters;\nvon dort wird er kommen,\nzu richten die Lebenden und die Toten.\nIch glaube an den Heiligen Geist,\ndie heilige katholische Kirche,\nGemeinschaft der Heiligen,\nVergebung der Sünden,\nAuferstehung der Toten\nund das ewige Leben. Amen.',
  fatima: 'O mein Jesus, verzeih uns unsere Sünden,\nbewahre uns vor dem Feuer der Hölle,\nführe alle Seelen in den Himmel,\nbesonders jene, die deiner Barmherzigkeit\nam meisten bedürfen. Amen.',
};
const PRAYERS = [
  ['Grundgebete', [
    ['Kreuzzeichen','Im Namen des Vaters\nund des Sohnes\nund des Heiligen Geistes. Amen.'],
    ['Vaterunser', P.vater + '\n\nDenn dein ist das Reich und die Kraft\nund die Herrlichkeit in Ewigkeit. Amen.'],
    ['Ave Maria', P.ave + '.\n\n' + P.aveEnd],
    ['Ehre sei dem Vater', P.ehre],
    ['Glaubensbekenntnis', P.credo]]],
  ['Durch den Tag', [
    ['Am Morgen','Herr, ich danke dir für diesen neuen Tag.\nAlles, was ich heute denke, sage und tue,\nalles, was mich freut und was mir schwerfällt,\nlege ich in deine Hände.\nLeite mich und lass mich denen Gutes tun,\ndie mir begegnen. Amen.'],
    ['Der Engel des Herrn','Der Engel des Herrn brachte Maria die Botschaft,\nund sie empfing vom Heiligen Geist.\nGegrüßet seist du, Maria …\n\nMaria sprach: Siehe, ich bin die Magd des Herrn;\nmir geschehe nach deinem Wort.\nGegrüßet seist du, Maria …\n\nUnd das Wort ist Fleisch geworden\nund hat unter uns gewohnt.\nGegrüßet seist du, Maria …\n\nBitte für uns, heilige Gottesmutter,\ndass wir würdig werden der Verheißungen Christi.','Traditionell um 6, 12 und 18 Uhr, wenn die Glocken läuten.'],
    ['Vor dem Essen','Komm, Herr Jesus, sei unser Gast\nund segne, was du uns bescheret hast. Amen.'],
    ['Nach dem Essen','Dir sei, o Gott, für Speis und Trank,\nfür alles Gute Lob und Dank.\nDu gabst, du willst auch künftig geben.\nDich preise unser ganzes Leben. Amen.'],
    ['Am Abend','Herr, der Tag geht zu Ende.\nIch danke dir für alles Gute.\nWo ich gefehlt habe, vergib mir.\nBehüte alle, die ich lieb habe,\nund alle, die heute Nacht einsam oder krank sind.\nIn deine Hände lege ich meinen Geist. Amen.']]],
  ['Maria und die Heiligen', [
    ['Unter deinen Schutz und Schirm','Unter deinen Schutz und Schirm\nfliehen wir, o heilige Gottesgebärerin.\nVerschmähe nicht unser Gebet in unsern Nöten,\nsondern erlöse uns jederzeit von allen Gefahren,\no du glorreiche und gebenedeite Jungfrau,\nunsere Frau, unsere Mittlerin, unsere Fürsprecherin.\nVersöhne uns mit deinem Sohne,\nempfiehl uns deinem Sohne,\nstelle uns vor deinem Sohne. Amen.','Das älteste bekannte Mariengebet.'],
    ['Salve Regina','Sei gegrüßt, o Königin,\nMutter der Barmherzigkeit,\nunser Leben, unsre Wonne\nund unsre Hoffnung, sei gegrüßt!\nZu dir rufen wir verbannte Kinder Evas;\nzu dir seufzen wir trauernd und weinend\nin diesem Tal der Tränen.\nWohlan denn, unsre Fürsprecherin,\nwende deine barmherzigen Augen uns zu,\nund nach diesem Elend zeige uns Jesus,\ndie gebenedeite Frucht deines Leibes.\nO gütige, o milde, o süße Jungfrau Maria.'],
    ['Zum heiligen Erzengel Michael','Heiliger Erzengel Michael,\nverteidige uns im Kampfe;\ngegen die Bosheit und die Nachstellungen des Teufels\nsei unser Schutz.\nGott gebiete ihm, so bitten wir flehentlich.\nDu aber, Fürst der himmlischen Heerscharen,\nstoße den Satan und die anderen bösen Geister,\ndie in der Welt umherschleichen,\num die Seelen zu verderben,\ndurch die Kraft Gottes in die Hölle. Amen.'],
    ['Zum Schutzengel','Heiliger Schutzengel mein,\nlass mich dir empfohlen sein.\nIn allen Nöten steh mir bei\nund halte mich von Sünden frei.\nAn diesem Tag (in dieser Nacht), ich bitte dich,\nbeschütze und bewahre mich. Amen.']]],
  ['Heiliger Geist und Eucharistie', [
    ['Komm, Heiliger Geist','Komm, Heiliger Geist,\nerfülle die Herzen deiner Gläubigen\nund entzünde in ihnen das Feuer deiner Liebe.\n\nSende aus deinen Geist, und alles wird neu geschaffen,\nund du wirst das Angesicht der Erde erneuern.','Gut vor dem Bibellesen.'],
    ['Seele Christi','Seele Christi, heilige mich.\nLeib Christi, rette mich.\nBlut Christi, tränke mich.\nWasser der Seite Christi, wasche mich.\nLeiden Christi, stärke mich.\nO guter Jesus, erhöre mich.\nBirg in deinen Wunden mich.\nVon dir lass nimmer scheiden mich.\nVor dem bösen Feind beschütze mich.\nIn meiner Todesstunde rufe mich,\nzu dir zu kommen heiße mich,\nmit deinen Heiligen zu loben dich\nin deinem Reiche ewiglich. Amen.','Nach dem Empfang der Kommunion.']]],
  ['Beichte und Umkehr', [
    ['Reuegebet','Mein Gott, aus ganzem Herzen\nbereue ich alle meine Sünden,\nnicht nur wegen der gerechten Strafen,\ndie ich dafür verdient habe,\nsondern vor allem, weil ich dich beleidigt habe,\ndas höchste Gut, das würdig ist,\nüber alles geliebt zu werden.\nDarum nehme ich mir fest vor,\nmit Hilfe deiner Gnade nicht mehr zu sündigen\nund die Gelegenheiten zur Sünde zu meiden. Amen.'],
    ['So geht die Beichte','1. Besinne dich. Bitte den Heiligen Geist um Klarheit: Wie stand es um meine Beziehung zu Gott, zu anderen, zu mir selbst?\n\n2. Bereue. Du musst nichts fühlen, es genügt, dass du es ehrlich anders willst.\n\n3. Beginne: „Im Namen des Vaters und des Sohnes und des Heiligen Geistes. Meine letzte Beichte war vor …“\n\n4. Sag, was dich belastet. Einfach und ehrlich. Wenn du unsicher bist, sag es dem Priester, er hilft dir.\n\n5. Höre zu, nimm die Buße an, die der Priester dir aufgibt, und bete das Reuegebet.\n\n6. Empfange die Lossprechung und antworte: „Amen.“\n\n7. Danke Gott und verrichte die Buße.'],
    ['Fragen zur Gewissenserforschung','Nehme ich mir Zeit für Gott? War ich sonntags in der Messe?\n\nHabe ich etwas anderes wichtiger genommen als Gott: Geld, Anerkennung, Bequemlichkeit?\n\nBegegne ich meiner Familie mit Achtung und Geduld?\n\nHabe ich jemanden verletzt, mit Worten oder Taten? Trage ich jemandem etwas nach?\n\nWar ich ehrlich? Habe ich schlecht über andere geredet?\n\nHabe ich etwas genommen, das mir nicht gehört?\n\nWar ich treu und achtsam in Liebe und Sexualität?\n\nWo hätte ich helfen können und habe weggesehen?']]],
];
const STATIONS = ['Jesus wird zum Tod verurteilt','Jesus nimmt das Kreuz auf seine Schultern','Jesus fällt zum ersten Mal unter dem Kreuz','Jesus begegnet seiner Mutter','Simon von Cyrene hilft Jesus das Kreuz tragen','Veronika reicht Jesus das Schweißtuch','Jesus fällt zum zweiten Mal unter dem Kreuz','Jesus begegnet den weinenden Frauen','Jesus fällt zum dritten Mal unter dem Kreuz','Jesus wird seiner Kleider beraubt','Jesus wird an das Kreuz genagelt','Jesus stirbt am Kreuz','Jesus wird vom Kreuz abgenommen und in den Schoß seiner Mutter gelegt','Der Leichnam Jesu wird in das Grab gelegt'];
PRAYERS.push(['Andachten', [['Kreuzweg', 'Zu jeder Station:\nWir beten dich an, Herr Jesus Christus, und preisen dich.\nDenn durch dein heiliges Kreuz hast du die Welt erlöst.\n\n' + STATIONS.map((s, i) => `${i + 1}. ${s}`).join('\n\n'), 'Besonders in der Fastenzeit und an Freitagen.']]]);

const MYSTERIES = {
  freudenreich: ['Freudenreiche Geheimnisse', ['den du, o Jungfrau, vom Heiligen Geist empfangen hast','den du, o Jungfrau, zu Elisabet getragen hast','den du, o Jungfrau, geboren hast','den du, o Jungfrau, im Tempel aufgeopfert hast','den du, o Jungfrau, im Tempel wiedergefunden hast']],
  lichtreich: ['Lichtreiche Geheimnisse', ['der von Johannes getauft worden ist','der sich bei der Hochzeit in Kana offenbart hat','der uns das Reich Gottes verkündet hat','der auf dem Berg verklärt worden ist','der uns die Eucharistie geschenkt hat']],
  schmerzhaft: ['Schmerzhafte Geheimnisse', ['der für uns Blut geschwitzt hat','der für uns gegeißelt worden ist','der für uns mit Dornen gekrönt worden ist','der für uns das schwere Kreuz getragen hat','der für uns gekreuzigt worden ist']],
  glorreich: ['Glorreiche Geheimnisse', ['der von den Toten auferstanden ist','der in den Himmel aufgefahren ist','der uns den Heiligen Geist gesandt hat','der dich, o Jungfrau, in den Himmel aufgenommen hat','der dich, o Jungfrau, im Himmel gekrönt hat']],
};
const MYSTERY_BY_DAY = ['glorreich','freudenreich','schmerzhaft','glorreich','lichtreich','schmerzhaft','freudenreich'];
