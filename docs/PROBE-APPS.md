# probe-Apps

Eine **probe-App** ist eine kleine, eigenständige Lern-App (eine einzige HTML-Datei), die im Modul Unterricht von probe
**links neben einem Lernpfad oder einer Challenge** läuft. Die App meldet Ereignisse („Zellkern richtig beschriftet“);
**App-Aufgaben** im Lernpfad sind gelöst, wenn ein bestimmtes Ereignis (ggf. mehrmals) gemeldet wurde.

Code: `core/pfpapp.js` (Protokoll, Sandbox, probe-Check, Block „App-Aufgabe“, Prompt für KIs).
Große Apps mit eigenem Layout (JPad, später QPad, FlowPad) nutzen weiter das pf-app-Protokoll (`docs/APP-AUFGABEN.md`).

## Steckbrief

Steht in der App-Datei:

```html
<script type="application/json" id="probe-app">
{ "name": "Zellaufbau", "icon": "🔬", "beschreibung": "Tier- und Pflanzenzelle beschriften",
  "fach": "Natur und Technik, Biologie", "jg": "5-8", "version": 1,
  "events": [ { "name": "zellkern-richtig", "text": "Zellkern richtig beschriftet" } ],
  "regeln": "Hinweise für eine KI, die einen Lernpfad zur App baut",
  "demo": "… PFLICHT: kleiner Demo-Lernpfad im PathFinder-Textformat …" }
</script>
```

- `fach`: Komma-Liste (leer = alle Fächer), `jg`: „5-8“, „ab 11“, „7“ (leer = alle).
- **Demo-Lernpfad (Pflicht):** `demo` (früher `lernpfadText`; Textformat mit `### App-Aufgabe`, `Ereignis:`, `Anzahl:`, ```` ```vorlage ```` und `Prüfung:`)
  oder `lernpfad` (Dokument). 1–2 Stationen, die **alle Funktionen** der App kurz vorstellen (jede Art von Bedienung, Ansicht bzw. Modus,
  Vorlagen und Prüfung, falls vorhanden; gleichartige Ereignisse vertritt ein Beispiel). Der probe-Check verlangt mindestens eine App-Aufgabe
  mit Ereignis, mit Vorlage bzw. mit Prüfung (je nachdem, was die App kann) und nennt Ereignis-Arten ohne Beispiel als Hinweis.
  Die App-Aufgaben der Demo (`appDemoTasks`, höchstens 4) stehen als **Beispiele** in jedem KI-Prompt für Lernpfade mit der App; probe zeigt ihn mit „▶ Demo“
  (links die App, rechts die Demo, nichts wird gespeichert). Der probe-Check meldet einen Fehler, wenn die Demo fehlt, sich nicht lesen
  lässt oder Ereignisse benutzt, die nicht im Steckbrief stehen; `demoDoc(m)` liefert sie als PathFinder-Dokument.

## Protokoll (postMessage, `type: 'probe-app'`)

| Richtung | action | Daten |
|---|---|---|
| App → probe | `ready` | – |
| probe → App | `load` | `state` (oder `null`), `readonly` |
| App → probe | `state` | `state` (JSON, klein halten), `summary {pct, text}` |
| App → probe | `event` | `name`, `data` (optional) |
| probe → App | `flush` | `req` → App antwortet mit `state` und demselben `req` |
| App → probe | `error` | `msg` (wird vom Rahmen auch selbst gemeldet) |
| probe → App | `task` (v2) | `task {id, title, vorlage, pruefung}` – eine App-Aufgabe wird geöffnet („▶ In der App öffnen“) |
| App → probe | `solved` (v2) | `task` – die Prüfung der geöffneten Aufgabe ist erfüllt |

### Vorlagen und Prüfungen (v2)

Apps, deren Aufgaben unterschiedliche Ausgangslagen brauchen (Konstruktionen, Datensätze, Startwerte), beschreiben im Steckbrief
`vorlagen` (Format der Vorlage), `pruefung` (Format der Prüfung) und je ein Beispiel (`vorlageBeispiel`, `pruefungBeispiel`).
Die Vorlage steckt in der App-Aufgabe (Textformat: ```` ```vorlage ```` -Block und `Prüfung:`; im Editor auch als Datei, z. B. `.ggb`
als data:-URL) – sie liegt also im Lernpfad, nicht im Internet. Beispiel: Zellaufbau, Vorlage `pflanzenzelle`,
Prüfung `zellwand, vakuole, chloroplast`.

## Sicherheit

- Die App läuft in `<iframe sandbox="allow-scripts" srcdoc>` (eigener, leerer Ursprung: kein Zugriff auf probe, Cookies, Speicher).
- In die Datei wird eine CSP ohne Netz eingesetzt (`PAPP_CSP`): keine Verbindungen, keine Bilder/Schriften von außen.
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
Im KI-Dialog von PathFinder (Schritt 2) erscheinen passende Apps (Fach/Jahrgangsstufe) als „Als …-Projekt realisieren“
(`opts.kiApps`), die Regeln der App kommen über `appPromptRules` in den Lernpfad-Prompt.

## Im PathFinder Play (probe, `play.html`)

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
- `appFixPrompt(res)` (probe-Check-Fehler) verlangt ebenfalls nur Änderungsblöcke.
- `setManifest(html, patch)` ändert Felder des Steckbriefs (`undefined` löscht ein Feld) – für Steckbrief-Formular und Demo-Editor.

## Geteilte Ansicht: App ein-/ausblenden, Breite ziehen

- Je Station im Textformat direkt unter der Stationszeile: `App: ausblenden` (Lernpfad in voller Breite, z. B. für Zuordnen oder
  Lückentexte) oder `App: einblenden`. Ohne Angabe erscheint die App von selbst, sobald eine Station mit App-Aufgabe beginnt.
  Im Editor: ⚙ der Station → „App links in dieser Station“. Gespeichert als `station.appView` (`'aus'` | `'ein'`).
- PathFinder meldet eingebettet jede neue aktuelle Station über `host.onStation({ id, app, hasApp }, { editing })`; gibt der Host `true`
  zurück (Breite geändert), bleibt die Station an ihrer Stelle stehen.
- probe (`app/split.js`): Trennlinie mit Griff zwischen App und Lernpfad – ziehen (App mind. 320 px, Lernpfad mind. 300 px, an den Rand
  gezogen = ausblenden), Doppeltippen = zurück auf 55 %, Pfeiltasten; Knöpfe ‹ / › blenden App bzw. Lernpfad aus, eine Lasche holt sie
  zurück. Nach Handbedienung ändert der Lernpfad 4 s lang nichts von selbst; „In der App öffnen“ blendet die App immer ein.
- Deshalb verlangt der App-Prompt eine **flexible Größe** (320 px bis volle Breite, SVG mit viewBox, Flexbox/Grid mit Umbruch, auf
  `resize` reagieren).
