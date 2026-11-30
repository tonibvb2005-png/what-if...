# Folge 17 – Die Mittagsfrau (neuer, längerer Stil nach Referenz-Analyse)

**Was die Referenzvideos besser machen (und hier umgesetzt wird):**
- **Länge ~2:20 statt 50 s** – eine echte Geschichte in 4 Akten: Ort/Zeit → Regel → Begleiter bricht die Regel und verschwindet → Nacht/Stunden mit Uhrzeiten → Rettung → Twist, der ein frühes Detail aufgreift.
- **Sehr kurze Sätze** (2–6 Wörter), fast jeder Satz ist ein eigener Schnitt (~50 Schnitte pro Video, alle 2–3 s).
- **Begleiter mit Namen**, der lacht („Ist doch nur …“) und verschwindet → Zuschauer weiß, die Regel ist echt.
- **Regel als Merkspruch** + Zettel/Schild in der Welt + „REGEL NR. 1“-Karte mit Warnband.
- **Uhrzeit-Sprünge** („Ein Uhr. … Drei Uhr. … Fünf Uhr vierzig.“) – jede Stufe näher.
- **Falsche Rettung + Twist**: Ein früh gezeigtes Detail kommt am Ende zurück.
- **Riesige Gesichts-Nahaufnahmen** (Augen, Schweiß, Hand vor dem Mund) zwischen den Gruselbildern.
- **Monster detailreich und dunkel**, glühende Augen, nur in Teilen gezeigt (Hut, Hand, Silhouette im Blitz).
- **Wetter/Licht**: Regen, Nebel, Blitze, warmes Innenlicht gegen kaltes Draußen.
- **Mitmach-Sticker** in der Mitte („Folg, sonst …“, „Schick das jemandem, den du opfern würdest“).

Die Mittagsfrau stammt aus der sorbischen und ostdeutschen Sage (Spreewald/Lausitz): Eine Frau in Weiß mit Sichel, die in der Mittagshitze auf den Feldern erscheint. Sie stellt Fragen. Wer verstummt, bevor die Glocke eins schlägt, verliert den Kopf. Keine Blutdarstellung – nur Andeutung.

---

## A) Sprechskript für ElevenLabs (Modell: Eleven v3 · Stability: Natural)

### 1) Erzähler → `erzaehler.mp3` · Stimme: Leon Stern
```
[quiet, ominous] Eines dieser Monster ist ausgebrochen. [pause] [slightly teasing] Mal sehen, wer es ist.
[long pause]
[low, serious] Die Mittagsfrau. [pause] Aus dem Spreewald.
[long pause]
[calm] Sommerferien bei Oma. [pause] Zweiunddreißig Grad.
[pause] Du und deine Cousine Lena helft auf dem Feld.
[pause] Oma ist im Dorf. [pause] Bis eins. [pause] Kein Netz.
[long pause]
[calm] Am Feldrand steht ein altes Holzkreuz. [pause] Darauf ein Spruch.
[long pause]
[slow, ominous] Wer mit ihr spricht, behält den Kopf. [pause] Wer schweigt, verliert ihn.
[long pause]
[quiet] Jeder hier kennt die Regel.
[pause] Wenn sie fragt: [pause] Antworte. [pause] Bis die Glocke eins schlägt.
[long pause]
[tense] Zwölf Uhr. [pause] Die Luft flimmert.
[pause] Die Grillen hören auf.
[long pause]
[whispering] Und zwischen den Ähren steht jemand.
[long pause]
[low] Ganz in Weiß. [pause] Ein Schleier vor dem Gesicht. [pause] In der Hand eine Sichel.
[long pause]
[low, ominous] Die Mittagsfrau.
[long pause]
[teasing] Lena lacht. [pause] Das ist doch nur eine Vogelscheuche.
[long pause]
[tense] Die Frau kommt näher. [pause] Langsam. [pause] Ohne Schatten.
[long pause]
[whispering] Sie fragt Lena etwas.
[pause] Lena verdreht die Augen. [pause] Und sagt nichts.
[long pause]
[quiet, dread] Ein Rascheln. [pause] Ein Zischen.
[pause] Dann ist Lena weg.
[long pause]
[whispering] Nur ihr Strohhut liegt im Weizen.
[long pause]
[urgent, quiet] Also redest du. [pause] Egal was. [pause] Hauptsache, du redest.
[long pause]
[tense] Zwölf Uhr zwanzig. [pause] Sie steht direkt vor dir.
[pause] Sie fragt, wie Weizen wächst.
[pause] Du erzählst. [pause] Alles, was du weißt.
[long pause]
[tense] Zwölf Uhr vierzig. [pause] Dein Mund ist trocken.
[pause] Die Sichel kratzt über den Boden.
[long pause]
[whispering, scared] Zwölf Uhr achtundfünfzig. [pause] Dir fällt nichts mehr ein.
[pause] Also zählst du. [pause] Eins. [pause] Zwei. [pause] Drei.
[long pause]
[slowly, relieved] Dann schlägt die Glocke. [pause] Eins.
[pause] Die Frau ist weg.
[long pause]
[relieved] Du rennst nach Hause. [pause] Oma steht in der Küche.
[pause] Du erzählst ihr alles.
[long pause]
[confused, slow] Oma wird ganz blass.
[long pause]
[whispering, chilling] Dann zeigt sie auf die Kirchturmuhr. [pause] Die steht seit Jahren still.
[long pause]
[whispering] Hinter dir kratzt etwas über den Boden.
[long pause]
[normal, friendly] Hättest du weitergeredet? [pause] Schreib es in die Kommentare.
```

### 2) Lena → `lena.mp3` · eine Zeile · Stimme: junges Mädchen (z. B. **Lily** oder Voice Design: *„Freches Mädchen, 13 Jahre, Standarddeutsch“*)
```
[laughing, mocking] Das ist doch nur eine Vogelscheuche!
```

### 3) Mittagsfrau → `mittagsfrau.mp3` · zwei Zeilen · Voice Design:
*„Sehr leise, heisere, alte Frauenstimme, langsam, flüsternd, unheimlich, Standarddeutsch.“*
```
[whispering, slow, raspy] Sag mir... [pause] wie wächst der Weizen?
[long pause]
[whispering, very close, sweet] Rede weiter, Kind.
```

**Wo die Zeilen kommen:**
| Zeile | kommt nach … |
|---|---|
| Lena: „Das ist doch nur eine Vogelscheuche!“ | Erzähler: „Lena lacht.“ (ersetzt seinen Satz im Video) |
| Mittagsfrau: „Sag mir … wie wächst der Weizen?“ | „Sie steht direkt vor dir.“ |
| Mittagsfrau: „Rede weiter, Kind.“ | „Hinter dir kratzt etwas über den Boden.“ (letzter Schreck) |

---

## B) Szenenplan (Kurz)

| Akt | Bilder | Einblendungen |
|---|---|---|
| Hook (0–4 s) | Roulette, danach **großes Monsterbild** mit Name + „AUS DEM SPREEWALD“ | – |
| Ort | Bauernhof in praller Sonne, flimmernde Luft, Weizenfeld, Holzkreuz mit Schild | `SPREEWALD · 32 °C`, Uhr `11:40 UHR`, `KEIN NETZ` |
| Regel | Nahaufnahme Schild am Kreuz (geschnitzt), dann **REGEL NR. 1** mit Warnband: „ANTWORTE, BIS DIE GLOCKE EINS SCHLÄGT“ | – |
| Erscheinen | Weizen bewegt sich ohne Wind, weiße Gestalt im Hitzeflimmern, Sichel blitzt in der Sonne, **kein Schatten** | Uhr `12:00` |
| Lena | Lena lacht (Nahaufnahme), verdreht Augen, Weizen raschelt, Zischen → leeres Feld, Strohhut fällt | Sticker „Folg, sonst fragt sie dich als Nächstes 👉“ |
| Reden | Riesige Nahaufnahme: dein Gesicht, Schweiß, trockene Lippen · Schleier ganz nah, Sichel kratzt | `12:20` → `12:40` → `12:58` |
| Glocke | Kirchturm in der Ferne, Glocke schlägt, Frau verschwindet im Flimmern | `13:00` |
| Twist | Küche bei Oma, Oma wird blass, zeigt aus dem Fenster: Kirchturmuhr **steht still**, Spinnweben · Kratzen hinter dir, Schleier im Türrahmen · **Stinger** | Sticker „Schick das jemandem, der nie still ist“ |
| Ende | Frage + End-Card | – |

## C) Beschreibung für TikTok
```
Sie fragt dich etwas. Wenn du schweigst, verlierst du deinen Kopf. 🌾🔪

Hättest du weitergeredet? 👇

Folge @interestingstuff – nächste Runde Horror Roulette 🎰

#horror #gruselig #mittagsfrau #sagen #spreewald #gruselgeschichte #horrorroulette #horrortok #fy
```
