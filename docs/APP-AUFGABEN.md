# App-Aufgaben in Prüfungen (JPad, QPad, FlowPad)

Eine App-Aufgabe lässt Schüler in einer eigenen Web-App arbeiten (z. B. Java in JPad), während sie eine Prüfung in probe
schreiben. Die App öffnet sich als Vollbild-Fenster über der Prüfung (iframe). Die **Prüfung hält den Stand**: Dateien und
letzter Programmlauf sind die Antwort der Aufgabe und werden wie alle Antworten verschlüsselt gespeichert und abgegeben.
Die App ist nur das Werkzeug und speichert nichts, was die Prüfung braucht.

## Bausteine

| Teil | Datei | Aufgabe |
| --- | --- | --- |
| Textformat | `core/pftext.js` (`appSection`) | `### JPad: Titel` mit `Ausgabe:`, `Vergleich:`, `Muss:`, `Erwartung:`, `Projekt:`, ```` ```java start Name ```` , ```` ```java lösung ```` |
| Baustein `app` | `core/pathfinder.js` | Editor (⚙-Formular, „In JPad ausprobieren“), Schüleransicht, Antwort speichern, Protokoll; `appBase`: Aufgaben mit gleichem `Projekt:` starten mit einer Kopie des Stands der Aufgabe davor und haben danach ihren eigenen Stand (Hinweis + „Code von dort übernehmen“, wenn die Aufgabe davor später geändert wurde). Erst eine echte Änderung oder ein Programmlauf macht eine Aufgabe „beantwortet“ (`codeSig`). |
| Fenster + Protokoll | `core/pfapp.js` | `APPS` (Name, Symbol, Standardadresse), `openApp`, `flushApp`, `closeApp` |
| Bewertung | `core/pfsplit.js` | Schülerfassung ohne erwartete Ausgabe/Pflicht-Code/Musterlösung; `appParts`, `appText`, `appMode` |
| Plattform | probe | Adressen (`config.local.php` → `apps`), Abgabe holt den letzten Stand, Auswertung zeigt Code und öffnet ihn in der App |

## Protokoll „pf-app“ (Version 1)

Die App wird mit `?pfapp=1` geöffnet und spricht per `postMessage` mit der Prüfung:

| Richtung | Meldung | Bedeutung |
| --- | --- | --- |
| App → Prüfung | `{ type:'pf-app', action:'ready', app, v:1 }` | App bereit (wiederholen, bis `load` kommt) |
| Prüfung → App | `{ action:'load', task, title, files:[{name,text}], readonly, info? }` | Aufgabe laden; Dateien ersetzen den Inhalt. `info.html` = Aufgabenstellung als HTML-Seite (`taskPage` in pfapp.js; beim gemeinsamen Projekt alle Aufgaben, die geöffnete hervorgehoben) – die App zeigt sie neben dem Code (JPad: Reiter „Aufgabe“) |
| App → Prüfung | `{ action:'state', task, files, run? }` | nach Änderungen (gebündelt) und nach jedem Lauf: `run = { output, error }` |
| App → Unterricht | `state` zusätzlich mit `progress?` | hat das Projekt einen Lernpfad: Fortschritt wie pathfinders `progSummary` – `{ pct, solved, total, mins, st:[{ id, t, n, of, v, tips, sols }] }`; probe zeigt ihn als Leiste (Schüler und Lehrkraft). JPad rechnet ihn aus dem gespeicherten Stand des Lernpfads aus |
| Prüfung → App | `{ action:'flush', req }` | sofort `state` mit demselben `req` schicken (vor Abgabe/Schließen) |
| Prüfung → App | `{ action:'stop' }` | laufendes Programm anhalten (Fenster geschlossen) |

Regeln für die App im Prüfungsmodus:
- `state` nur an die Herkunft (`origin`) der `load`-Meldung schicken, nie an `*`.
- Keine Projektliste, kein Öffnen/Sichern von Dateien, keine Lernpfade, keine Links zu Lösungen.
- Eigenes, verstecktes Arbeitsprojekt; das „aktuelle Projekt“ der App außerhalb der Prüfung bleibt unverändert.
- `readonly`: Anzeigen und Ausführen erlaubt, aber keine `state`-Meldungen (Lehrkraft bei der Korrektur).

## Unterricht (probe, Modul Unterricht)

Dieselbe Anbindung dient auch dem Unterricht: `openApp({ …, mode: 'unterricht', extra })` öffnet die App mit `?pfapp=unterricht`
(Lernmodus: Lernpfad und Hilfen bleiben) in einem eigenen iframe. `extra` wird in die `load`-Meldung übernommen:

| Feld | Bedeutung |
| --- | --- |
| `jcode` | JPad lädt das Projekt hinter dem JCode selbst (Startcode, Lernpfad, Sprites) |
| `project`, `projectKey` | Projektdatei (Format der Online-IDE) statt JCode |
| `observe` | Live-Ansicht der Lehrkraft: gesperrter Editor, keine `state`-Meldungen |

Mitgeschickte `files` gehen vor dem Startcode. Live-Ansicht: `updateApp(files)` schickt `{ action:'files', task, files }` an die
offene, schreibgeschützte App, die nur die geänderten Stellen ersetzt; `appStatus(text)` setzt die Zeile rechts in der Kopfleiste.
Bearbeiten und Kommentieren: `setAppReadonly(on, text)` (→ `readonly`), `appComments(list)` (→ `comments`), `appCursor()` (→ `cursor`,
liefert Datei, Zeile und Zeilentext), `appBar()` für eigene Knöpfe in der Kopfleiste.

### Farbe der Kopfleiste (`chrome`)

Die App meldet `{ type:'pf-app', action:'chrome', bg, fg }` (CSS-Farben ihrer Kopfleiste) beim Start, nach jedem `load` und bei jedem
Wechsel von Theme oder Skin. `pfapp.js` setzt damit auf `<html>` `--pfapp-bg`, `--pfapp-fg`, `--pfapp-fg2` (gedämpft) und bei hellem Grund
die Klasse `pfapp-light`; beim Schließen wird alles zurückgesetzt. probe färbt damit den Streifen über der Statusleiste und die
App-Leiste als ein Band. Apps ohne diese Meldung behalten die Farben der Seite. JPad: `src/jpad/PfChrome.ts`.

### Leiste in der Kopfleiste der App (`slots`)

Im Unterricht (mode gesetzt, nicht in Prüfungen, nicht im Fenster-Modus) meldet die App den freien Bereich ihrer Kopfleiste:
`{ type:'pf-app', action:'slots', top, h, left, right, w }` (Pixel im Rahmen). `pfapp.js` legt dann seine Kopfleiste durchsichtig dort
hinein (`pf-inbar`): „‹ Übersicht“ links, Stand und Fortschritt rechts; die eigene Zeile entfällt. Zu schmal → erst „gespeichert“ weg
(`pf-ib1`; Meldungen wie „✓ gelöst“ bleiben, notfalls gekürzt), dann die Zahlen (`pf-ib2`, Weglassbares mit `data-ib-drop`), sonst
wieder die eigene Zeile. JPad: `src/jpad/PfChrome.ts`.

### Bildschirmtastatur (`keyboard`)

Im Rahmen sieht eine App die Bildschirmtastatur des iPads nicht: ihr `visualViewport` bleibt gleich groß, Safari schiebt
stattdessen die ganze Seite hoch. `pfapp.js` misst deshalb selbst, schiebt die Seite 0,45 s nach dem Einfahren zurück nach oben
und meldet `{ type:'pf-app', action:'keyboard', offset }` – so viele Pixel unten im Rahmen verdeckt die Tastatur (0 = zu,
unter 80 px zählt nicht). Auch mit jedem `load`, weil der Rahmen offen bleibt. JPad: `src/jpad/KeyBar.ts` (setzt damit
`--keyboard-offset` und `keyboard-open`).

### Einstellungen der App merken (`&pfprefs=1`)

Safari gibt einer App, die im Rahmen einer anderen Adresse läuft (jpad.pandapy.de in probe.pandapy.de – auch innerhalb
von pandapy.de), nur **flüchtigen** Speicher: localStorage und IndexedDB sind nach dem Schließen von pathfinder leer.
Außerhalb von Prüfungen hängt `pfapp.js` deshalb `&pfprefs=1` an die Adresse und hält die Einstellungen stellvertretend:

| Richtung | Meldung |
|---|---|
| App → Seite | `{ type:'pf-app', action:'prefs-get', req }` beim Start, vor dem Aufbau der Oberfläche (höchstens 1,5 s warten) |
| Seite → App | `{ type:'pf-app', action:'prefs', req, data:{ schlüssel: 'wert' } }` |
| App → Seite | `{ type:'pf-app', action:'prefs-set', data:{…} }` vollständiger Stand bei jeder Änderung |

Nur Strings, höchstens 300 Schlüssel und 64 KB, **keine Projekte** (die hält die Seite selbst). Gespeichert im App-Speicher
des Players (IndexedDB `probe-app-speicher`, Schlüssel `<PF_STORE_PREFIX>prefs:<app>`), also auch bei Demo und Leih-iPads
mit der Sitzung gelöscht. JPad: `src/jpad/PfPrefs.ts` (spiegelt `jpad.*`/`jpadblox.*` außer Projekten).

## Neue App anbinden

QPad und FlowPad sind inzwischen **probe-Apps mit eigener Adresse** (`docs/PROBE-APPS.md`): In Prüfungen schreibt man sie als
`### App-Aufgabe` mit `App: qpad` bzw. `App: flowpad`, Vorlage und `Prüfung:` – die App bewertet nach der Abgabe selbst. Die Abschnitte
`### QPad:` und `### FlowPad:` dieses Protokolls bleiben ungenutzt. Für eine weitere App im Stil von JPad:

1. **pfapp.js**: Eintrag in `APPS` mit Standardadresse (`url`), Sprache und Name der Startdatei (`main`).
2. **pftext.js**: Abschnitt gibt es schon (`### QPad:`, `### FlowPad:`); falls die App andere Startdateien hat, `appFileName` anpassen.
3. **pfsplit.js**: Bewertung über Ausgabe und Pflicht-Code passt für textbasierte Apps; für SQL ggf. eine eigene Prüfung
   (z. B. Ergebnistabelle statt Textausgabe) als weiteren Teil in `appParts` – die App schickt dann `run.output` als Text der Tabelle.
4. **pathfinder.js**: Auswahl im ⚙-Formular „App“ freischalten (Hinweis „noch nicht verfügbar“ entfernen), ggf. `EXAM_STYLES` in
   `pftext.js` um die App ergänzen und `node tools/doku.mjs` ausführen (Skill „probe-pruefung“ aktualisieren).
5. **App**: Prüfungsmodus `?pfapp` wie in JPad (`src/jpad/App.ts`, Abschnitt „Prüfungsmodus“): `ready` senden, `load` übernehmen,
   `state` nach Änderungen und Läufen, `flush`/`stop` beantworten.
6. **Testen**: zuerst auf der Testinstanz von probe (`git push origin <zweig>:test`), die die Test-Fassung der App öffnet
   (Adresse über die Repository-Variable bzw. `config.deploy.php`); erst danach live.

Ein Ersatz-App-Skelett zum Testen ohne echte App: eine HTML-Seite, die `ready` schickt, bei `load` die Dateien in ein Textfeld
schreibt und bei Eingabe bzw. „Run“ `state` (mit `run`) zurückschickt – so lässt sich die ganze Kette in probe prüfen.
