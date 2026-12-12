# Stil-Bibel – Moral-Dilemma-Shorts (Deutsch)

Analyse der beiden Referenzvideos (38 s und 47,5 s, 9:16) und die Regeln, nach denen jede Folge gebaut wird.

## 1. Skript-Formel (das Herzstück)

Jede Folge ist **ein einziges Dilemma in der Du-Perspektive**, ca. **100–125 Wörter**, gesprochen in **35–45 s**.

| Takt | Zeit | Funktion | Referenz-Beispiel |
|---|---|---|---|
| 1. Hook | 0–4 s | Schock-Satz, der die ganze Situation enthält. Beginnt mit „Dein/Deine…“. | „Dein kleiner Bruder sitzt für deine Drogen im Knast. Und dort bringen sie ihn um.“ |
| 2. Rückblende | 4–15 s | 3–5 sehr kurze Sätze, je ein Bild. Konkrete Zahlen und Details. | „Im Schrank: zwei Kilo. Deine.“ / „Sie war fünf.“ |
| 3. Gegenwart | 15–22 s | „Jetzt…“ – die Szene, in der entschieden wird. Körperliche Details. | „Blaues Auge, gebrochene Hand.“ |
| 4. Geflüstertes Zitat | 22–27 s | „Er flüstert:“ + ein Satz, der alles verschärft. | „Wenn ich tot bin, findest du sie nie.“ |
| 5. Preis beider Optionen | 27–32 s | Was jede Wahl kostet, je ein Satz. | „Deine Tochter lernt dann laufen ohne dich.“ |
| 6. Zeitdruck | 31–34 s | Unterbrechung von außen. | „Der Wärter ruft: Besuchszeit vorbei!“ / „Dein Handy vibriert.“ |
| 7. Frage | letzte 2 s | „X… oder Y?“ – nie beantwortet. | „Gestehst du… oder lässt du ihn drin?“ |
| 8. Endkarte | +3–4 s | Split-Screen, Labels, „+ Folgen für Teil 2“. | |

Sprachregeln: Präsens. Sätze mit 2–9 Wörtern. Viele Fragmente („Deine.“ „Allein.“). Keine Adjektiv-Ketten, keine Erklärungen, keine Moral. Zahlen ausschreiben (TTS + Untertitel). Beide Optionen müssen weh tun – keine richtige Antwort.

## 2. Stimme & Ton

- Männlicher Erzähler, tief (~110 Hz), ruhig-ernst, **schnell**: ≈ 3,2 Wörter/s, Pausen nur 0,1–0,4 s. Kein Atemholen zwischen den Sätzen.
- Zitate spricht derselbe Erzähler (keine Figurenstimmen).
- **Keine Musik im Video**: Die traurige Musik legt der Kanal in TikTok selbst darunter (story `music: { off: true }`).
- Lautheit: −14 LUFS integriert.
- Wenige, **realistische** SFX, die zu dem passen, was man sieht (Tür: Schnappschloss + Knarren; Regen nur, wenn er im Bild ist). Kein unerklärliches Rauschen. Dumpfer Schlag am Anfang und bei der Frage.

## 3. Schnitt & Kamera

- **Schnitt alle 1,5–3 s**, jeder Satz = mindestens ein neues Bild.
- **Übergänge = Whip-Pans mit starker Bewegungsunschärfe**: Die Kamera reißt in die neue Einstellung hinein und kommt dann zur Ruhe (Ease-out). Dazwischen harte Schnitte mit kurzem Zoom-„Punch“ auf Schockmomente.
- **Tiefenunschärfe** in Nah- und Großaufnahmen: Hintergrund weich, Gesicht scharf. Schärfeverlagerung für Enthüllungen (Vordergrund-Kopf unscharf, Figur dahinter scharf).
- Jede Einstellung hat eine **erzählende Kamerabewegung** (`move` im Shot): `pushIn`/`slowPush` (Druck, Nähe), `tiltUp` (von den nassen Schuhen hoch zum Gesicht), `truckL/R` (seitlich am Beweisstück entlang), `craneDown` (von oben auf das Bett), `orbitL/R` (Erinnerung, Unruhe), `pullOut` (Einsamkeit), `snap` (Schock-Zoom), `handheld` (Nachrichten, Panik). Schärfeverlagerung mit `rack: { from: 'figur' }` für Enthüllungen.
- Lange Sätze bekommen **Inserts** (Hände, Beweisstück), damit kein Bild länger als ≈ 2,5 s steht.
- Einstellungsgrößen: überwiegend Nah/Groß aufs Gesicht (Kopf füllt 60–90 % der Bildbreite), dazwischen Über-die-Schulter, Detail-Inserts (Koffer, Pistole, Kuchen, Karten) und 1–2 Totalen pro Video.
- Gesicht der Hauptperson am Ende mit Träne – emotionaler Höhepunkt kurz vor der Frage.

## 4. 3D-Look

- Figuren: **riesiger Kugelkopf**, Kapsel-Körper mit **Ellbogen und Knien**, Fäustlings-Hände mit Daumen, Schuhe mit Sohle. Kleidung mit Stoffstruktur und Details (Kapuze + Bändel + Bauchtasche, Hemdkragen + Knopfleiste, Rundhals, Gürtel, Jeans, Weste mit Abzeichen). Einfache glatte Frisuren. Dunkle Outline.
- Gesichter sind **flach gezeichnete 2D-Elemente** auf dem Kopf, die vom Szenenlicht mitschattiert werden: große weiße Augen mit schwarzer Kontur, Lidstellung zeigt Emotion (halb geschlossen = müde/traurig, weit = Schock), rosa Wangen, kleiner Haken als Nase, einfacher Strich-Mund. Extras: Tränen (hellblau), Veilchen (lila), Schweiß.
- Licht: **sichtbare Schattierung** – das Engine-Licht-Rig setzt pro Einstellung ein weiches Führungslicht seitlich-oben (Licht- und Schattenseite an jedem Kopf), schwaches Fülllicht und Kantenlicht; dazu Ambient Occlusion (Kontaktschatten unter Kinn, an Armen, auf dem Boden). Lampen mit Bloom, warmes Fensterlicht, leichte Vignette. Pastellige, leicht entsättigte Farben.
- Welten: einfache Box-Räume mit **zweifarbiger Wand + Zierstreifen** (z. B. mint/petrol mit gelbem Streifen), Fliesen- oder Holzboden, wenige klare Requisiten. Nachts: Dunkelblau/Lila, warmes Fenster- und Laternenlicht, Regen.

- Mimik entsteht vor allem über **Oberlid-Stellung + Augenbrauen** (traurig: äußere Lidkante hängt, innere Braue hoch; böse/selbstgefällig: innere Lidkante tief, breites Grinsen mit Zähnen). Ausdrücke gehen weich ineinander über, Figuren blinzeln, Augen zucken, Lippen bewegen sich mit der Stimme.
- Bewegung: Atmen, Gewichtsverlagerung, Kopf folgt dem Gesprächspartner, Nicken/Kopfschütteln, Zittern, Gehen mit Wippen und Armschwung.
- Welten haben **Struktur**: Ziegel, Holzdielen, Putz, Asphalt, Rasen; Fenster und Türen sind echte Öffnungen mit Blick nach draußen (Straße, Häuser, Laternen, Bäume, Regen, Blaulicht).

## 5. Grafik-Overlays

- **Untertitel**: 1–2 Wörter gleichzeitig, weiß, extrafett (Nunito Black), dicke schwarze Kontur, Bildmitte. Mit Satzzeichen.
- **Stempel** für harte Fakten: schräg, rot umrandet, weißer Grund („3 JAHRE“, „FREIGESPROCHEN“).
- **UI-Karten**: Chatnachricht, eingehender Anruf, Vermisstenplakat, Gedankenblase.
- **Endkarte**: Split-Screen oben/unten. Oben rotes Label (Option A + Konsequenz), unten blaues Label (Option B + Konsequenz), rote Pille „+ Folgen für Teil 2“ auf der Trennlinie.

## 6. Themen-Pool (Dilemmata)

Familie gegen Gerechtigkeit, Schuld gegen Freiheit, eigenes Kind gegen fremdes Kind, Rache gegen Wahrheit, Loyalität gegen Gesetz. Immer: eine verletzte, unschuldige Person (Kind, Bruder, Mutter) und ein Detail, das man nicht vergisst (Kuschelhase, Karten, Kerzen).
