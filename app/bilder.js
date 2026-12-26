// Gemälde aus den gemeinfreien Sammlungen zweier Museen: [Titel, Künstler, Museum]
const PICS = {
 "mose": [ "Die Engel erscheinen Abraham", "Francesco Guardi", "Cleveland Museum of Art"],
 "koenige": [ "König Salomo empfängt die Königin von Saba", "Antwerpener Meister", "Art Institute of Chicago"],
 "weisheit": [ "Ijob", "Spanisch, 17. Jahrhundert", "Art Institute of Chicago"],
 "propheten": [ "Früher Morgen nach einem Sturm auf See", "Winslow Homer", "Cleveland Museum of Art"],
 "evangelium": [ "Christus empfängt die Kinder", "Sébastien Bourdon", "Art Institute of Chicago"],
 "paulus": [ "Das Innere des Pantheons in Rom", "Giovanni Paolo Panini", "Cleveland Museum of Art"],
 "offenbarung": [ "Landschaft mit Johannes auf Patmos", "Nicolas Poussin", "Art Institute of Chicago"],
 "krippe": [ "Die Geburt Christi", "Fra Bartolommeo", "Art Institute of Chicago"],
 "noah": [ "Noach am Vorabend der Sintflut", "John Linnell", "Cleveland Museum of Art"],
 "mond": [ "Point Judith im Mondlicht", "Martin Johnson Heade", "Cleveland Museum of Art"],
 "feld": [ "Tobias und der Engel", "Jean Charles Cazin", "Art Institute of Chicago"],
 "magier": [ "Anbetung der Könige", "Geertgen tot Sint Jans", "Cleveland Museum of Art"],
 "maria": [ "Maria mit Kind und Engel", "Sandro Botticelli", "Art Institute of Chicago"],
 "gebet": [ "Betender alter Mann", "Rembrandt", "Cleveland Museum of Art"],
 "verkuendigung": [ "Die Verkündigung", "Jean Hey", "Art Institute of Chicago"],
 "taufe": [ "Taufe Christi", "Jacopo Tintoretto", "Cleveland Museum of Art"],
 "petrus": [ "Der reuige Petrus", "Georges de La Tour", "Cleveland Museum of Art"],
 "kreuz": [ "Christus am Kreuz", "El Greco", "Cleveland Museum of Art"],
 "georg": [ "Der heilige Georg", "Bernat Martorell", "Art Institute of Chicago"],
 "musik": [ "Musizierende Familie", "Pieter de Hooch", "Cleveland Museum of Art"],
 "kirche": [ "Inneres einer Kirche", "Emanuel de Witte", "Cleveland Museum of Art"],
 "ostern": [ "Die Auferstehung Christi", "Johann König", "Cleveland Museum of Art"],
 "nazaret": [ "Christus und Maria in Nazaret", "Francisco de Zurbarán", "Cleveland Museum of Art"],
 "lilien": [ "Die Verkündigung", "George Hitchcock", "Art Institute of Chicago"],
 "hieronymus": [ "Der heilige Hieronymus", "Jusepe de Ribera", "Cleveland Museum of Art"],
 "ambrosius": [ "Der heilige Ambrosius", "Francisco de Goya", "Cleveland Museum of Art"],
 "franziskus": [ "Maria erscheint dem heiligen Franziskus", "Luca Giordano", "Cleveland Museum of Art"],
 "katharina": [ "Katharina von Siena und der Bettler", "Giovanni di Paolo", "Cleveland Museum of Art"],
 "tobias": [ "Tobias und der Engel", "Francesco Guardi", "Cleveland Museum of Art"]
};
// Tage mit eigenem Bild
const DAY_PICS = { '1-1': 'maria', '1-6': 'magier', '3-25': 'verkuendigung', '4-23': 'georg', '4-29': 'katharina', '5-1': 'nazaret', '3-19': 'nazaret', '6-29': 'petrus', '8-15': 'maria', '9-8': 'maria', '9-12': 'maria', '9-14': 'kreuz', '9-29': 'tobias', '9-30': 'hieronymus', '10-2': 'tobias', '10-4': 'franziskus', '12-7': 'ambrosius', '12-24': 'krippe', '12-25': 'krippe' };
