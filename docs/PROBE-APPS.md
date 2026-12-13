# probe-Apps

Eine **probe-App** ist eine kleine, eigenständige Lern-App (eine einzige HTML-Datei), die im Modul Unterricht von probe
**neben einem Lernpfad oder einer Challenge** (Standard: Lernpfad links, App rechts) läuft. Die App meldet Ereignisse („Zellkern richtig beschriftet“);
**App-Aufgaben** im Lernpfad sind gelöst, wenn ein bestimmtes Ereignis (ggf. mehrmals) gemeldet wurde.

Code: `core/pfpapp.js` (Protokoll, Sandbox, probe-Check, Block „App-Aufgabe“, Prompt für KIs).
Große Apps mit eigener Adresse (QPad, FlowPad) sind ebenfalls probe-Apps – siehe „Apps mit eigener Adresse“ unten. JPad nutzt weiter das pf-app-Protokoll (`docs/APP-AUFGABEN.md`).

## Steckbrief

Steht in der App-Datei:

```html
<script type="application/json" id="probe-app">
{ "name": "Zellaufbau", "icon": "🔬", "beschreibung": "Tier- und Pflanzenzelle beschriften",
  "fach": "Natur und Technik, Biologie", "jg": "5-8", "version": 1,
  "events": [ { "name": "zellkern-richtig", "text": "Zellkern richtig beschriftet" } ],
  "regeln": "Hinweise für eine KI, die einen Lernpfad zur App baut",
  "demo": "… PFLICHT: kleiner Demo-Lernpfad im pathfinder-Textformat …" }
</script>
```

- `fach`: Komma-Liste (leer = alle Fächer), `jg`: „5-8“, „ab 11“, „7“ (leer = alle).
- **Demo-Lernpfad (Pflicht):** `demo` (früher `lernpfadText`; Textformat mit `### App-Aufgabe`, `Ereignis:`, `Anzahl:`, ```` ```vorlage ```` und `Prüfung:`)
  oder `lernpfad` (Dokument). 1–2 Stationen, die **alle Funktionen** der App kurz vorstellen (jede Art von Bedienung, Ansicht bzw. Modus,
  Vorlagen und Prüfung, falls vorhanden; gleichartige Ereignisse vertritt ein Beispiel). Der probe-Check verlangt mindestens eine App-Aufgabe
  mit Ereignis, mit Vorlage bzw. mit Prüfung (je nachdem, was die App kann) und nennt Ereignis-Arten ohne Beispiel als Hinweis.
  Die App-Aufgaben der Demo (`appDemoTasks`, höchstens 4) stehen als **Beispiele** in jedem KI-Prompt für Lernpfade mit der App; probe zeigt ihn mit „▶ Demo“
  (links die App, rechts die Demo, nichts wird gespeichert). Der probe-Check meldet einen Fehler, wenn die Demo fehlt, sich nicht lesen
  lässt oder Ereignisse benutzt, die nicht im Steckbrief stehen; `demoDoc(m)` liefert sie als pathfinder-Dokument.

### Design der App für ihre Lernpfade (`theme`)

Lernpfade und Challenges zu einer App übernehmen ihr Design, damit Lernpfad und App wie aus einem Guss aussehen. Nur feste Angaben,
**kein freies CSS** (das könnte Aufgaben verdecken, Lösungen sichtbar machen oder etwas nachladen):

```json
"theme": {
  "farben": { "hell":   { "hintergrund": "#f4f7fb", "flaeche": "#ffffff", "schrift": "#1f2a37", "linien": "#d9e0ea",
                          "akzent1": "#3157f5", "akzent2": "#2b6a1c", "knoepfe": "#3157f5", "kopf": ["#e8eeff", "#e9f6df"], "kopfschrift": "#1f2a37" },
              "dunkel": { … } },
  "stationen": "rund", "bausteine": "leicht rund, dünn, Fläche", "knoepfe": "rund, gefüllt",
  "schrift": "schlicht", "trenner": "Punkte", "muster": "Punkte",
  "deko": "Motiv für die Dekorationen, z. B. Papierkante, Bleistift, Textmarker-Strich"
}
```

- Statt `farben` geht `"palette": "Meer"` (oder Hack, Lumi, Notizbuch, Zeitung, Chat, Stickeralbum, Forscherheft, Schatzkarte, Level-Auswahl …). Fehlt `dunkel`, erscheinen die Lernpfade immer hell (und umgekehrt).
  Aus den sechs Grundfarben errechnet pathfinder alle Töne (`themeCols`).
- Werte wie im Textformat: `bausteine` = Ecken (eckig | leicht rund | rund), Rahmen (ohne Rahmen | dünn | kräftig | Schatten | Pixel),
  Fläche (Fläche | durchsichtig | getönt); `knoepfe` = Form (eckig | rund | Pille), Stil (gefüllt | umrandet | Pixel).
- **Eigene Schrift** (für Überschriften): `"schrift": "eigene"` und `"eigeneSchrift": { "name", "datei": "data:font/woff2;base64,…", "lizenz", "quelle" }` –
  eine eingebettete WOFF2-Datei bis 250 KB, nur mit freier Lizenz (SIL OFL, Apache 2.0, Ubuntu Font Licence, CC0, MIT) und Herkunft.
- Der probe-Check prüft alles (`normTheme`): Hex-Farben, Kontrast Schrift/Hintergrund und Schrift/Fläche (Fehler unter 3 : 1, Hinweis unter 4,5 : 1),
  bekannte Wörter, WOFF2-Kennung, Größe und Lizenz der Schrift; `css`/`style` ist ein Fehler. Ohne `theme` gibt es einen Hinweis.
- Wirkung: neue Lernpfade zur App (KI, Gerüst, leer) starten im Design der App (`opts.kiApp.theme` → `themeToDesign`); im KI-Dialog ist unter
  „Aussehen“ „Design der App“ vorgewählt, der Prompt nennt die Farben und das Deko-Motiv. Die Demo erscheint im Design der App.
  In ⚙ Einstellungen → Aussehen passt die Lehrkraft alles an (eigene Farben, Bausteine, Knöpfe); „🧩 Design der App übernehmen“ stellt es wieder her.
  Bestehende Lernpfade bleiben, wie sie sind.

### Dekorationen

`Stations-Deko: anhang:name | rechts` (unter der Stationszeile) bzw. `Deko: anhang:name | links` (vor einem Baustein) setzt ein Bild in einen
schmalen Streifen (72 px) neben dem Inhalt; es hängt oben an der Station bzw. am Baustein (z. B. Kabel, Ranken). Angezeigt als `<img>` – ein
SVG darin kann keine Skripte ausführen und nichts nachladen. Unter 560 px Lernpfad-Breite (z. B. neben einer App) wird der Streifen ausgeblendet.
Nicht in Prüfungen und Befragungen. Im Editor: ⚙ der Station bzw. des Bausteins → „Deko“.

## Protokoll (postMessage, `type: 'probe-app'`)

| Richtung | action | Daten |
|---|---|---|
| App → probe | `ready` | – |
| probe → App | `load` | `state` (oder `null`), `readonly`, `exam` (v3: Prüfung – keine Rückmeldung) |
| App → probe | `state` | `state` (JSON, klein halten), `summary {pct, text}` |
| App → probe | `event` | `name`, `data` (optional) |
| probe → App | `flush` | `req` → App antwortet mit `state` und demselben `req` |
| App → probe | `error` | `msg` (wird vom Rahmen auch selbst gemeldet) |
| probe → App | `task` (v2) | `task {id, title, vorlage, pruefung}` – eine App-Aufgabe wird geöffnet („▶ In der App öffnen“) |
| App → probe | `solved` (v2) | `task` – die Prüfung der geöffneten Aufgabe ist erfüllt |
| probe → App | `check` (v3) | `req`, `task {id, vorlage, pruefung}` – Prüfung am geladenen Stand auswerten, **ohne** ihn zu ändern |
| App → probe | `checked` (v3) | `req`, `ok`, `score` (0–1, Teilpunkte), `note` (kurz, für die Lehrkraft) |
| probe → App | `load` (v4) | zusätzlich `caps {tts, mic}` – welche Dienste des Players die App nutzen darf |
| App → probe | `tts` (v4) | `cmd: 'speak'` (`id`, `text`, `lang`, `rate`, `voice`), `'stop'`, `'voices'` (`lang`, `req`) |
| probe → App | `tts` (v4) | `id` + `event: 'start' \| 'end' \| 'error'`; bzw. `req` + `event: 'voices'`, `voices [{name, lang, local}]` |
| App → probe | `mic` (v4) | `cmd: 'start'` (`max` Sekunden, höchstens 60), `'stop'`, `'cancel'` – nur mit `"mikrofon": true` im Steckbrief |
| probe → App | `mic` (v4) | `event: 'start' \| 'data'` (`blob`, `ms`) `\| 'level'` (`level` 0–1, mit `level: true` beim Start) `\| 'stop' \| 'error'` (`msg`) |
| App → probe | `store` (v4) | `cmd: 'put' \| 'get' \| 'del' \| 'list'`, `key`, `value` (auch Blobs), `req` – nur mit `"speicher": true` |
| probe → App | `store` (v4) | `req`, `ok`, `value` bzw. `keys` (+ `usage`, `quota`), `msg` |
| App → probe | `file` (v4) | `cmd: 'offer'`, `blob`, `name`, `title`, `text`, `req` – der Player bietet „Teilen …“ und „Herunterladen“ an |
| App → probe | `link` (v4) | `url` (nur https), `title`, `text`, `req` – der Player bietet „Öffnen“ an |
| probe → App | `file` / `link` (v4) | `req`, `event: 'shared' \| 'downloaded' \| 'opened' \| 'closed' \| 'error'` |

### Vorlesen und Aufnehmen über den Player (v4)

Der abgeschottete Rahmen hat den Ursprung „null“: Er darf **kein Mikrofon** öffnen (Chromium und Safari: SecurityError) und auf manchen Geräten
nicht sprechen. Der Player (`appServices` in `mountApp`) übernimmt beides:

- **Vorlesen** mit den Stimmen des Geräts (`appVoices(lang)`: genaue Region, Premium/Enhanced und auf dem Gerät zuerst, Spaß-Stimmen
  von Apple ausgeblendet). Das iPad schaltet Sprache erst nach einer Berührung frei – jede Berührung im Player zählt (leere Äußerung).
  Apps versuchen zuerst selbst zu sprechen und nehmen den Player, wenn das nicht startet.
- **Aufnehmen** nur für Apps mit `"mikrofon": true` im Steckbrief, nicht schreibgeschützt und nicht in Prüfungen. Der Player zeigt über
  der App „● Aufnahme läuft“ (die App kann das nicht verdecken), beendet nach `max` Sekunden, gibt die Aufnahme als Blob an die App,
  schließt das Mikrofon sofort und behält nichts. Die App spielt sie ab (`URL.createObjectURL`, CSP `media-src blob:`) und legt sie nie in `state`.

- **Speicher** nur für Apps mit `"speicher": true` (nicht schreibgeschützt, nicht in Prüfungen): IndexedDB des Players
  (`probe-app-speicher`), je App getrennt (`app:<name>/…`), bittet beim ersten Speichern um dauerhaften Speicher. Nur auf diesem Gerät –
  die App muss ihre Nutzer deutlich zum Sichern einer Projektdatei anhalten (Podcast-Studio: Hinweis bei jedem Start, Anzeige „nicht gesichert“).
- **Teilen/Herunterladen und Links:** Teilen (`navigator.share`) und neue Fenster brauchen auf dem iPad eine Berührung im Player selbst –
  der Rahmen darf ohnehin keine Downloads und keine Pop-ups. Der Player zeigt deshalb eine Leiste über der App („Teilen …“, „Herunterladen“,
  bzw. „Öffnen“ für https-Links, z. B. einen Abgabe-Ordner) und meldet, was geschah. Dateien öffnen darf die App selbst (`<input type="file">`).

### Vorlagen und Prüfungen (v2)

Apps, deren Aufgaben unterschiedliche Ausgangslagen brauchen (Konstruktionen, Datensätze, Startwerte), beschreiben im Steckbrief
`vorlagen` (Format der Vorlage), `pruefung` (Format der Prüfung) und je ein Beispiel (`vorlageBeispiel`, `pruefungBeispiel`).
Die Vorlage steckt in der App-Aufgabe (Textformat: ```` ```vorlage ```` -Block und `Prüfung:`; im Editor auch als Datei, z. B. `.ggb`
als data:-URL) – sie liegt also im Lernpfad, nicht im Internet. Beispiel: Zellaufbau, Vorlage `pflanzenzelle`,
Prüfung `zellwand, vakuole, chloroplast`.

### Prüfungsmodus (v3)

Apps mit `"pruefungsmodus": true` im Steckbrief lassen sich in **digitalen Prüfungen** verwenden (andere nicht). Die App-Aufgabe
öffnet die App bildschirmfüllend mit „‹ Zurück zur Prüfung“; die App reist mit der Prüfung (`student.papps`, auf dem Gerät in
IndexedDB, damit die Prüfung auch offline weiterläuft) – Lösungen nicht: die `Prüfung:` steht nur im Lösungsschlüssel.

- `load` mit `exam: true`: keine Rückmeldung, ob etwas richtig ist (keine Häkchen, „Prüfen“-Knöpfe, Lösungsgraphen, `solved`;
  probe ignoriert in der Prüfung `event` und `solved`). Die Zusammenfassung (`summary.text`) beschreibt nur, was bearbeitet wurde.
- Nach der Abgabe lädt probe bei der Lehrkraft jeden Stand schreibgeschützt in die App und fragt mit `check` nach; die Antwort
  `checked {score, note}` ergibt die Teilpunkte (`Punkte × score`, auf halbe Punkte abgerundet). Das Ergebnis wird mit einer
  Prüfsumme von Stand und Prüfung zwischengespeichert (`g.appcheck`) und nur bei Änderungen neu berechnet. Mit `Erwartung:`-Zeilen
  bewertet die Lehrkraft selbst; die Prüfung der App ist dann ein Vorschlag.
- Lösungen, die eine App für die Rückmeldung im Lernpfad aus der Vorlage liest (z. B. Quellen-Werkbank: Deutungen, Karteikarte,
  Aussage), gehören in Prüfungen **in die `Prüfung:`-Zeile** – die Vorlage sehen die Schüler-Geräte.
- probe-Check: Mit Prüfungsmodus muss die App auf `check` mit dem Prüfungsbeispiel innerhalb von 2,5 s antworten und darf
  ihren Stand dabei nicht ändern; ohne Prüfungsmodus gibt es einen Hinweis. Beim Bearbeiten einer eigenen App prüft probe sie
  mit den aktuellen Regeln und bietet bei Fehlern oder Hinweisen einen **Korrektur-Prompt** (Regeln + ganzer Code) an.

### Lösungsansicht (v4)

Apps mit `"loesungsansicht": true` zeigen der Lehrkraft die **Musterlösung in der App**: in der Lösungsansicht des Editors („Lösung“,
Lernpfad, Challenge und Prüfung) mit „✓ Lösung in der App“ bzw. „✓ Lösung zeigen“ und in der Korrektur einer Prüfung („Musterlösung in der App“).

- Player → App `{ action: 'loesung', task: { id, title, vorlage, pruefung, loesung } }`: Vorlage laden und darauf die Musterlösung
  zeigen – schreibgeschützt, deutlich als Lösung erkennbar, **ohne** zu speichern (kein `state`, `event`, `solved`; der Player verwirft
  Stände in diesem Modus ohnehin). Antwort sofort: `{ action: 'loesung-ok', task: id, ok, note? }`.
- Quelle: der optionale ```` ```loesung ````-Block der App-Aufgabe (Feld `appsol`, Format im Steckbrief `loesung`, Beispiel `loesungBeispiel`);
  ist er leer, baut die App die Lösung so gut es geht aus der `Prüfung:` (z. B. Musterformeln). Geht beides nicht: `ok: false` mit `note`.
- In Prüfungen stehen `pruefung` und `loesung` nur im Lösungsschlüssel (`key.tasks[].loesung`) – nie in der Schülerfassung. `loesung` schickt
  der Player nur bei der Lehrkraft (Editor-Lösungsansicht, Korrektur).
- Bau-Prompt (Regel 13.) und probe-Check verlangen die Lösungsansicht, sobald eine App Vorlagen bzw. eine Prüfung kann.

## Apps mit eigener Adresse (QPad, FlowPad)

Große Apps, die nicht in eine einzige Datei passen (Datenbanken, Web-Worker, eigene Vorlagen), laufen unter ihrer eigenen Adresse.
In probe steckt dann statt der App nur ein kleines HTML mit Steckbrief und Adresse (`urlAppHtml(url, steckbrief)`, Adresse in
`<meta name="probe-app-url">`); alles andere – `readManifest`, Material „Lernpfad + App“, Prüfungen (`student.papps`), Demo – bleibt gleich.

- `mountApp` erkennt die Adresse (`appUrlOf`) und öffnet `adresse?probeapp=1` in einem Rahmen mit eigenem Ursprung (kein `sandbox`, kein `srcdoc`);
  Meldungen gehen nur an diesen Ursprung und werden nur von ihm angenommen. `withAppUrl(html, url)` tauscht die Adresse aus (Testinstanz).
- Die App erkennt `?probeapp` (und dass sie in einem Rahmen läuft), meldet `ready` bis `load` kommt und hält **keinen eigenen Stand**:
  keine Projektliste, keine Dateien, keine Lernpfade – probe speichert, was sie mit `state` meldet.
- Steckbrief: `probe-app.json` neben der App (per CORS abrufbar); probe nimmt ihn von dort und sonst eine mitgelieferte Kopie (`apps/<id>.json`).
- In Prüfungen braucht die App Netz (wie JPad); der Stand liegt trotzdem verschlüsselt in der Prüfung.
- **Kopie beim Host** (probe: `flowpad/` – in Prüfungen gibt das MDM nur die Domain von probe frei): Liegt die Adresse auf dem Ursprung des Hosts,
  setzt `mountApp` den Rahmen auf `sandbox="allow-scripts allow-modals allow-downloads"` (ohne `allow-same-origin`) – sonst sähe die App den
  Browserspeicher des Hosts (Schlüssel). Ihr Ursprung ist dann „null“: Meldungen erkennt `mountApp` am Fenster und schickt an `*`; die App muss
  ohne localStorage/IndexedDB/Service Worker auskommen, und der Host muss ihre Dateien mit `Access-Control-Allow-Origin: *` ausliefern
  (Modul-Skripte, Schriften, JSON aus einem „null“-Ursprung).
- Kein probe-Check (die App ist kein eingefügter Code); die App ist für die Einhaltung der Regeln selbst verantwortlich
  (keine Lösungen im Prüfungsmodus, `check` ohne Änderung des Stands).

## Stand als Text für die Korrektur (v5)

Für die KI-Korrektur (und zum Lesen für die Lehrkraft) fragt der Player bei der Lehrkraft `{ action: 'text', req, task: { id, vorlage, pruefung } }`;
die App antwortet mit `{ action: 'text-ok', req, text }` – der geladene Stand in Worten (Tabellen mit Formeln und Werten, Diagramme mit ihren
Bausteinen, Code …, höchstens 12 000 Zeichen). Ändert nichts. Steckbrief `"korrekturtext": true`; `mountApp(…).text(task)` liefert den Text
bzw. `null`. probe holt ihn in der Auswertung zusammen mit der Prüfung der App ab und legt ihn verschlüsselt in der Bewertung ab.

## Große eingebaute Apps als Dateiverweis

Eingebaute Apps des Hosts (probe: `apps/*.html`, z. B. Inspector Music mit 6 MB) reisen in Lernpfaden, Einheiten und Prüfungen nur als
kleines HTML mit Steckbrief und Dateiverweis (`fileAppHtml(datei, steckbrief)`, `<meta name="probe-app-file">`). `mountApp` holt die
Datei (`appFullHtml`) und setzt sie wie jede probe-App abgeschottet in den Rahmen; probe legt sie auf Schülergeräten bei Prüfungen
zusätzlich vollständig in IndexedDB ab (offline). Sonst würde ein Lernpfad bzw. eine Prüfung mit der App die Upload-Grenze des Webspace sprengen.

Der Verweis darf auch auf eine Ausgabe des Hosts zeigen (`name.php?id=…`, ohne `..` und `//`): probe verweist auf `appfile.php?id=<app>`,
das die von einem Admin für alle geänderte Fassung ausliefert, sonst die mitgelieferte Datei. So erreichen Änderungen eines Admins
auch schon gebaute Lernpfade, Einheiten und Prüfungen.

## Sicherheit

- Die App läuft in `<iframe sandbox="allow-scripts" srcdoc>` (eigener, leerer Ursprung: kein Zugriff auf probe, Cookies, Speicher).
- In die Datei wird eine CSP ohne Netz eingesetzt (`PAPP_CSP`): keine Verbindungen, keine Bilder/Schriften von außen, kein `eval`/`new Function`.
  **WebAssembly ist erlaubt** (`'wasm-unsafe-eval'`, iPadOS ≥ 16), wenn das Modul in der Datei steckt (Base64 → `WebAssembly.instantiate`;
  Emscripten mit `-sSINGLE_FILE=1`) – es kann ebenso wenig ins Netz wie die App selbst.
- **probe-Check** (`checkApp`): Größe (≤ 12 MB), Steckbrief, keine externen Quellen, kein `fetch`/`XMLHttpRequest`/`WebSocket`,
  kein `localStorage`/`indexedDB`, Protokoll vorhanden, Testlauf im versteckten Rahmen (meldet `ready`, keine Fehler).

## Vertrag für eigene Apps

`appBuildPrompt` gibt der bauenden KI den vollständigen Vertrag mit: was die App **nicht darf** (nichts aus dem Internet, keine
Online-Werkzeuge wie GeoGebra/Desmos – stattdessen selbst bauen oder weglassen und in `regeln` vermerken –, kein Browser-Speicher,
keine Pop-ups) und was sie **muss** (Protokoll nach festem Gerüst, Stand vollständig wiederherstellbar, readonly, Prüfbares melden,
iPad-tauglich, Steckbrief) plus eine Selbstprüfung. Der probe-Check prüft das statisch und im Probelauf (ready, flush, Vorlage-Beispiel,
Stand schreibgeschützt laden und unverändert zurückbekommen, CSP-Verstöße, Fehler). Bei Fehlern erzeugt `appFixPrompt(res)` einen
Korrektur-Prompt für dieselbe KI.

## Eigene App mit KI

`appBuildPrompt({name, fach, jg, beschreibung, ideen})` liefert einen vollständigen Prompt für eine externe KI.
Die Antwort (HTML) wird in probe eingefügt, geprüft und als eigene App der Lehrkraft gespeichert.
Im KI-Dialog von pathfinder (Schritt 2) erscheinen passende Apps (Fach/Jahrgangsstufe) als „Als …-Projekt realisieren“
(`opts.kiApps`), die Regeln der App kommen über `appPromptRules` in den Lernpfad-Prompt.

## In der Schüler-App pathfinder (probe, `play.html`)

- **Lernpfad + App** (`form: 'papp'`, `{ app: {id, m, html}, lernpfad }`): links `mountApp`, rechts `startPathFinder` mit `pappPlugin`
  und `createAppHost`. Gespeichert wird `{ app: {state, summary}, sum, prog }`.
- Beendete Einheiten öffnet der Player mit `readonly: true` (nichts lösen, nichts melden); private Kopien mit `progress: …` und eigener
  Dokument-ID, damit sich der Stand nicht mit dem der Einheit mischt.

## Apps anpassen (Änderungsblöcke statt Neubau)

Damit eine kleine Änderung nicht zum Neubau der App führt (und KI-Kosten spart), arbeitet „App anpassen“ mit dem **vollständigen Code**:

- `appEditPrompt(html, wunsch)` – Prompt für eine andere KI: Änderungswunsch, was gleich bleiben muss (Protokoll, keine Netzwerkzugriffe,
  Ereignisnamen, ladbare alte Stände, `version` + 1, Demo mitpflegen) und der **komplette aktuelle Code**. Die KI antwortet nur mit
  Änderungsblöcken; die komplette Datei nur, wenn sich mehr als etwa die Hälfte ändern müsste:

  ```
  <<<<<<< SUCHEN
  (exakt kopierte Zeilen aus dem aktuellen Code)
  =======
  (neue Zeilen)
  >>>>>>> ERSETZEN
  ```
- `readAppAnswer(text, base)` erkennt komplette Datei oder Blöcke; `applyEdits(base, text)` setzt die Blöcke ein – alles oder nichts.
  Jeder SUCHEN-Teil muss genau einmal vorkommen (Ersatz: zeilenweise ohne Einrückung verglichen). Passen Blöcke nicht, liefert
  `appBlocksFixPrompt(errors)` die Rückfrage an die KI.
- `appFixPrompt(res)` (probe-Check-Fehler) verlangt ebenfalls nur Änderungsblöcke und enthält das **vollständige Regelwerk** (`appRules`).
- `appCheckPrompt(html, res)` („🔎 Prüf-Prompt“): die KI gleicht eine bestehende App Punkt für Punkt mit dem vollständigen Regelwerk ab
  (Code und Ergebnis des probe-Checks dabei) und ändert nur, was gegen eine Regel verstößt – z. B. für Apps, die vor neuen Regeln gebaut wurden.
- `appRules({ fach, jg })` ist die eine Quelle des Regelwerks (darf nicht, erlaubt, muss, Steckbrief, Demo, Design, Selbstprüfung) für
  Bau-, Prüf- und Korrektur-Prompt.
- `setManifest(html, patch)` ändert Felder des Steckbriefs (`undefined` löscht ein Feld) – für Steckbrief-Formular und Demo-Editor.

## Geteilte Ansicht: App ein-/ausblenden, Breite ziehen

- Je Station im Textformat direkt unter der Stationszeile: `App: ausblenden` (Lernpfad in voller Breite, z. B. für Zuordnen oder
  Lückentexte) oder `App: einblenden`. Ohne Angabe erscheint die App von selbst, sobald eine Station mit App-Aufgabe beginnt.
  Im Editor: ⚙ der Station → „App in dieser Station“. Gespeichert als `station.appView` (`'aus'` | `'ein'`).
- pathfinder meldet eingebettet jede neue aktuelle Station über `host.onStation({ id, app, hasApp }, { editing })`; gibt der Host `true`
  zurück (Breite geändert), bleibt die Station an ihrer Stelle stehen.
- probe (`app/split.js`): Trennlinie mit Griff zwischen App und Lernpfad – ziehen (App mind. 320 px, Lernpfad mind. 300 px, an den Rand
  gezogen = ausblenden), Doppeltippen = zurück auf 55 %, Pfeiltasten; Knöpfe ‹ / › blenden App bzw. Lernpfad aus, eine Lasche holt sie
  zurück. Nach Handbedienung ändert der Lernpfad 4 s lang nichts von selbst; „In der App öffnen“ blendet die App immer ein.
- Deshalb verlangt der App-Prompt eine **flexible Größe** (320 px bis volle Breite, SVG mit viewBox, Flexbox/Grid mit Umbruch, auf
  `resize` reagieren).
