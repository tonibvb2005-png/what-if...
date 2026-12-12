# ElevenLabs-Skript – Folge 02 „Fahrerflucht“

## Einstellungen

| Einstellung | Wert |
|---|---|
| Modell | **Eleven v3** (versteht die Tags in eckigen Klammern) |
| Stimme | tiefe, ruhige deutsche Männerstimme, Erzähler / Hörbuch, leicht rau, kein Radio-Sprecher-Ton |
| Stability | **Natural** (bzw. 0,45–0,55) |
| Speed | 1,05–1,1 (Ziel: ganzes Skript in **38–42 s**) |
| Format | MP3 44,1 kHz |

**Wichtig:** Den Text unten **unverändert** einfügen (die Tags in eckigen Klammern werden nicht gesprochen). Wenn du Wörter änderst, sag mir Bescheid, damit Untertitel und Schnitt passen. Alle Rollen (Sohn, Mutter, Polizist) spricht **derselbe Erzähler**, nur leiser bzw. anders betont, genau wie in den Referenzvideos.

## Welche Stimme? → Eigene Kanalstimme mit „Voice Design“ erstellen (empfohlen)

Eine eigene Stimme ist besser als eine Stimme aus der Bibliothek: Sie gehört nur deinem Kanal, sie klingt in jeder Folge gleich, und kein anderer TikTok-Kanal nutzt sie. Du erstellst sie **einmal** und nimmst sie danach für alle Folgen.

1. ElevenLabs → **Voices** → **Create a Voice** → **Voice Design**.
2. Diese Beschreibung einfügen (Englisch versteht Voice Design am zuverlässigsten):

```
A deep, calm German male narrator in his late 40s. Native German speaker with standard High German pronunciation, no accent. Warm, slightly husky, low-pitched voice with a serious, intimate tone, like an audiobook narrator telling a dark true-crime story late at night. Speaks slowly and deliberately, with quiet emotional weight and natural pauses. Close-mic, dry studio recording, no reverb, no background noise.
```

3. Als Vorschautext diesen Satz aus der Folge nehmen: „Dein Sohn hat letzte Nacht ein Kind angefahren. Und ist einfach weitergefahren. Um drei Uhr hörst du die Haustür.“
4. Wenn die Option angeboten wird: **Loudness** mittel, **Guidance** eher hoch (ca. 40–50 %).
5. **Generate** → aus den drei Vorschlägen den **tiefsten und ruhigsten** wählen. Er soll nicht nach Werbung oder Radio klingen. Gefällt dir keiner, einfach nochmal generieren.
6. Speichern, z. B. unter dem Namen **„Dilemma Erzähler“**. Ab jetzt immer diese Stimme mit Modell **Eleven v3**.

Daran erkennst du die richtige Stimme: tiefe Tonlage (etwa wie ein Hörbuch-Thriller), ruhig, eher gesprochen als „vorgelesen“, und bei `[whispers]` wird sie leise und brüchig, ohne komisch zu klingen.

**Alternative: Voice Library.** Unter **Voices → Explore** filtern: Language **German**, Gender **Male**, Age **Middle-aged**, Use case **Narrative & Story** bzw. **Audiobook**. Dann nach „deep“ oder „calm“ suchen und die Stimme mit `[whispers]` testen. Nachteil: Andere Kanäle können dieselbe Stimme benutzen.

## Zum Einkopieren

```
[serious] Dein Sohn hat letzte Nacht ein Kind angefahren.
Und ist einfach weitergefahren.
[slowly] Um drei Uhr hörst du die Haustür.
Er ist klatschnass. Er zittert.
Die Stoßstange ist eingedrückt. [pause] Am Scheinwerfer: Blut.
[whispers] Er flüstert:
[whispers][crying] Papa, ich hatte getrunken. Bitte. Die sperren mich zehn Jahre weg.
[serious] Am Morgen: Blaulicht vor dem Nachbarhaus.
Es ist Mia. Sechs Jahre alt.
[sad] Letzte Woche hat sie dir noch Kekse gebracht.
[sad] Jetzt liegt sie im Koma.
Ihre Mutter weint in die Kameras: [desperate] Wer hat etwas gesehen?
[pause] Dann klingelt es. Die Polizei.
[calm] Haben Sie letzte Nacht etwas gehört?
[whispers] Hinter dir auf der Treppe steht dein Sohn.
[sad] Er schüttelt langsam den Kopf.
[slowly][serious] Lügst du für ihn… oder lieferst du ihn aus?
```

## Regie pro Satz

| # | Satz | Wie |
|---|---|---|
| 1 | Dein Sohn hat letzte Nacht ein Kind angefahren. | Hook. Ruhig, aber schwer. Betonung auf **Kind**. Kein Drama, wie eine Nachricht, die man nicht glauben will. |
| 2 | Und ist einfach weitergefahren. | Kurz nachsetzen, fast tonlos. **einfach** leicht betont. |
| 3 | Um drei Uhr hörst du die Haustür. | Langsamer, gedämpft, Spannung. |
| 4 | Er ist klatschnass. Er zittert. | Zwei kurze Schläge, kleine Pause dazwischen. |
| 5 | Die Stoßstange ist eingedrückt. Am Scheinwerfer: Blut. | Pause vor **Blut**, das Wort fallen lassen. |
| 6 | Er flüstert: | Leise, nah am Mikro. |
| 7 | Papa, ich hatte getrunken. Bitte. Die sperren mich zehn Jahre weg. | Geflüstert, verzweifelt, brüchig. **Bitte** fast gebrochen. |
| 8 | Am Morgen: Blaulicht vor dem Nachbarhaus. | Zurück zur Erzählstimme, sachlich. |
| 9 | Es ist Mia. Sechs Jahre alt. | **Mia** weich, dann Pause. |
| 10 | Letzte Woche hat sie dir noch Kekse gebracht. | Warm, traurig, ein Hauch Lächeln. |
| 11 | Jetzt liegt sie im Koma. | Leise, schwer. |
| 12 | Ihre Mutter weint in die Kameras: Wer hat etwas gesehen? | Die Frage verzweifelt, flehend. |
| 13 | Dann klingelt es. Die Polizei. | Kurze Pause davor. **Die Polizei** trocken. |
| 14 | Haben Sie letzte Nacht etwas gehört? | Ruhig, freundlich-neutral, wie ein Beamter. |
| 15 | Hinter dir auf der Treppe steht dein Sohn. | Halb geflüstert, Spannung. |
| 16 | Er schüttelt langsam den Kopf. | Langsam sprechen, wie die Bewegung. |
| 17 | Lügst du für ihn… oder lieferst du ihn aus? | Die Frage an den Zuschauer. Pause nach **ihn**. Ende nicht hochziehen, ernst. |

## Danach

Die fertige Datei als **voice.mp3** schicken. Ich lege sie in `stories/02_fahrerflucht/`, und die Pipeline synchronisiert Untertitel, Schnitte und Lippenbewegungen automatisch auf deine Aufnahme.
