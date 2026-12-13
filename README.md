# Editor für pathfinder-Lernpfade

pathfinder ist ein Editor für interaktive Lernpfade: Stationen mit Texten, Infokästen, Bildern, Aufgaben,
Quiz, Lückentexten, Zuordnungen, Sperren, Seiten (Weiter/Zurück) und Zertifikat – direkt im Browser bearbeitet, so wie die Schüler
die Seite später sehen. Gebaut für das iPad (mit oder ohne Tastatur).

* **Alles lokal:** kein Login, kein Server, keine Daten an Dritte. Lernpfade werden im Browser gespeichert.
* **Design zum Zusammenklicken:** Lernpfad oder Challenge, 10 Farbpaletten, 3 Schriftstile, runde oder eckige Stationen,
  eigenes Kopfbild, Textanimationen; Bausteine mit eckigen, leicht oder stark runden Ecken, ohne Rahmen, dünn, kräftig, mit Schatten oder
  Pixel-Schatten, Knöpfe als Pille, gefüllt, umrandet oder im Pixel-Stil; eigene Farben (z. B. aus dem Design einer probe-App);
  **Deko** in einem schmalen Streifen neben Stationen und Bausteinen (z. B. herunterhängende Kabel, von der KI gezeichnet).
* **KI-Tools:** Lernpfad, Challenge oder Prüfung erstellen (mit Bereich **Aussehen**: Theme, Schrift, freie Wünsche – verbindlich ist für
  die KI nur das Format, gestalten darf sie frei), **Lernpfad mit KI anpassen** (ganzer Lernpfad, eine Station oder ein Inhalt; die Fremd-KI
  schickt nur Änderungen – ERSETZE/ÄNDERE/NEU/LÖSCHE/NEUE STATION/KOPFBILD wie beim KI-Assistenten; vorher wird die bisherige Fassung als
  Version gesichert, ⋯ → Versionen, höchstens drei, nicht in Exporten) und **Fremden Lernpfad importieren** (HTML, Text, Markdown direkt im
  Prompt; PDF, Word oder sehr große Dateien lädt die Lehrkraft in der KI hoch). „Fertigen Lernpfad laden“ leitet Fremdes dorthin weiter.
* **Export** (⋯ → Export) als eigenständige HTML-Datei für Moodle/ByCS (läuft offline, Fortschritt im Browser) und als
  **SCORM-1.2-Lernpaket** für die Aktivität „Lernpaket“: Moodle speichert den Fortschritt und erhält Punkte, Bestanden/nicht bestanden,
  Bearbeitungszeit und die gelösten Aufgaben. App-Bausteine (z. B. FlowPad-Aufgaben) werden dabei zur Selbstkontrolle umgewandelt.

## Widgets und schrittweises Aufdecken (Lernpfad, Challenge)

* **Widget „Experiment“** (`### Widget: Experiment`, Baustein 🔬): führt Schritt für Schritt durch **Hypothese → Experiment → Auswertung → Schlussfolgerung**.
  Die Hypothese ist ein Lückentext, in dem jede Wahl zählt; im Experiment wählen die Schüler die Werte der Größen
  (`Größe: Kraft F in N = Isaac 30, Anne 60 | fest`), messen, und das Ergebnis wird aus der Rechenvorschrift berechnet
  (`Ergebnis: Δv in m/s = F · Δt / m`). Messprotokoll und Diagramm entstehen dabei; „| fest“ sperrt Größen für eine faire Messreihe.
  Nach der Messung wird die Hypothese verglichen, die Auswertung ist ein Lückentext, die Schlussfolgerung erscheint als Merksatz.
  `Animation: Wagen` zeigt eine Pixelfigur, die einen Wagen anschiebt (braucht Größen in N, kg und s).
* **Eigenes Widget** (`### Widget: HTML`, Baustein 🧩): eigenes HTML mit Skripten, läuft geschützt in einem Rahmen (sandbox, ohne
  Zugriff auf die Seite), passt seine Höhe selbst an und behält seinen Zustand beim Neuzeichnen. Mit `Erledigt: ja` zählt es als
  Aufgabe – das HTML ruft `pfDone()` auf.
* **Experiment in Prüfungen:** Dort erscheint alles auf einmal, ohne Rückmeldung, Sperren und Schlussfolgerung. Bewertet werden
  automatisch die Messreihe (genug verschiedene Werte für die untersuchte Größe, fair: nur diese Größe verändert) und die
  Auswertung je Lücke; die Hypothese wird nur festgehalten. `Untersuche: F` legt die untersuchte Größe fest; Größen ohne „| fest“
  lassen, damit das Planen Teil der Leistung ist. Die Schülerfassung enthält die Rechenvorschrift (zum Messen nötig), aber keine
  Antworten der Auswertung. Hypothese mit Begründung am besten als Freitext davor, eine Vorhersage als Aufgabe mit `Antwort:` danach.
* **Schrittweise aufdecken** (`Aufdecken: schrittweise` im Kopf oder direkt nach einer Stationszeile, ⚙ Station): Der nächste
  Baustein erscheint erst, wenn die Aufgabe davor gelöst ist.
* **Einordnung** (⚙ Allgemein → Einordnung): Fach, Jahrgangsstufe und Lernbereich im LehrplanPLUS werden im Lernpfad gespeichert
  (`doc.meta = { fach, jg, lb, lbt }`, nicht angezeigt). Der KI-Dialog trägt sie beim Anlegen selbst ein; bei bestehenden Lernpfaden
  lassen sie sich dort ergänzen, auch im Originaldesign. probe nutzt sie, um „Meine Lernpfade“ zu ordnen.
* **Java-Projekt** (Host-Option `jpad: { create(doc) }`, z. B. probe, Modul Unterricht): Im KI-Dialog gibt es bei Art „Lernpfad“ und Fach
  Informatik die Umsetzung „Als Java-Projekt realisieren“ (daneben „Als SQL-Projekt …“ und „Als Tabellen-Projekt …“, noch ohne Funktion;
  höchstens eine). Java: Prompt mit Programmier-Aufgaben, Baustein aus `core/pfjpad.js` = Kopie von JPad
  `public/editor/jpad-plugin.js`. Der fertige Lernpfad geht an `create(doc)` – der Host
  öffnet damit JPad im Modus `?pfapp=autor` (Code und Lernpfad-Editor nebeneinander). Der Startdialog in probe sagt jetzt „Neuer Lernpfad“
  statt „Neue Prüfung“, wenn nur Lernpfade und Challenges erlaubt sind.
* **Tipps nacheinander:** Bei Aufgaben mit mehreren Tipps lässt sich der nächste Tipp erst öffnen, wenn der vorige offen war,
  und frühestens **2 Minuten** danach (Countdown neben „Tipp 2“). Die Zeiten werden mit dem Fortschritt gespeichert; das gilt auch
  im Originaldesign. Im Editor und in der gelösten Vorschau sind alle Tipps frei.
* **Freie Lücken** (`Frei: ja` im Lückentext): jede Wahl zählt, die Wortbank zeigt alle Möglichkeiten aus `[[a|b|c]]` – z. B. für Hypothesen.
* **Indizes und Hochzahlen** im Text: `v_A`, `v_{End}`, `m/s^2`, `10^{-3}`.
* Normaler Text nach einem Quiz, Lückentext usw. ist erlaubt: Er steht nach einer Leerzeile und beendet den Abschnitt.

## Rechenweg (Lernpfad, Challenge)

An Aufgaben mit Ergebnis („Antwort:“) erscheint in MINT-Fächern der Knopf **Rechenweg**. Schüler notieren dort Gegeben und
Gesucht als Chips, holen Formeln (aus der Aufgabe oder der eingebauten Sammlung nach Fach und Jahrgangsstufe) und formen
Gleichungen um, statt jede Zeile neu zu schreiben: Term über das Gleichheitszeichen ziehen, Operation auf beiden Seiten,
antippen und zusammenfassen, Werte einsetzen, Formel in Formel einsetzen, Einheit umrechnen. Jede Zeile trägt ihren
Vermerk („| − 5“); das Ergebnis lässt sich ins Antwortfeld übernehmen. Der Rechenweg wird mit dem Arbeitsstand
gespeichert (`prog.rw`) und ist für die Lehrkraft im Nur-Lesen sichtbar. Nicht in Prüfungen und Befragungen.

- **Ansicht** (`Rechenweg: fenster | geteilt | aus`): schwebendes Fenster (verschieben, Größe ändern, zur Pille einklappen)
  oder geteilte Ansicht neben dem Lernpfad (im Hochformat darunter). Ohne Angabe: geteilt ab 900 px Breite, sonst Fenster.
- **Bedienung (alle Stufen gleich):** Unter jeder Zahl und Variable hängt eine Kugel an einem Stab (immer sichtbar; die Formel selbst ist
  nicht antippbar). Kugel auf Kugel derselben Seite ziehen koppelt; zum Umformen zuerst die Rechenart wählen (+ − · : ² √), dann eine
  Kugel an die gewünschte Stelle ziehen (Live-Vorschau über der Zeile, Klammern je nach Zugweite, die Rechnung gilt für beide Seiten).
  Eine gekoppelte Kugel antippen: „Vereinfachen“ (Klammern ausmultiplizieren), „Ausklammern“ (eindeutig: sofort; sonst wird die
  Kopplung grau, ihre Teile werden Kugeln, man koppelt den Faktor und tippt OK), „Zusammenfassen“ (trivial: sofort; sonst schwebendes
  Eingabefeld mit Ziffern und den Variablen der Kopplung). Gegeben/Gesucht wählt man aus einer Vorschlagsliste unter der Pille.
- **Führung** (`halb | geführt | frei`, ohne Angabe: halb): *halb* – Zahlen (auch mit Einheiten) und gleichartige Terme rechnet die App
  nach dem Loslassen aus (gelbes Blinken); *geführt* – wie halb, dazu schlägt die App den nächsten Schritt vor (Kopplung angelegt,
  Rechenart vorgewählt, Kugel pulsiert; auch „Werte einsetzen“/„Einheit“); *frei* – nur Zahlen werden ausgerechnet, Zusammenfassen tippen
  die Schüler selbst, eigene Zeilen und neue Zahlen sind möglich.
- **Koppeln statt Markieren (alle Stufen):** Jede Kugel steht für einen Teil; mehrere Teile nimmt man zusammen, indem man eine Kugel
  auf eine andere derselben Seite zieht (z. B. 2 auf (x + 3) → „2(x + 3)“, dann Vereinfachen). Antippen wählt genau eine Kugel.
  Kopplungen gehören zur Zeile (`L.g` im Stand) und werden in neue Zeilen übernommen, bis man entkoppelt.
- **Rechenwege fürs Heft:** Gibt es Rechenweg-Aufgaben, steht am Ende automatisch ein Download: alle Aufgaben mit Aufgabenstellung,
  Gegeben/Gesucht und sauber gesetztem Rechenweg („=“ untereinander, Ergebnis doppelt unterstrichen) als A4-PDF (`heftPdf` in
  `core/pfrechenweg.js`, ohne Bibliothek: das gesetzte HTML wird in PDF-Befehle übersetzt).
- Im Kopf gilt die Angabe für den ganzen Lernpfad, an der Aufgabe für diese Aufgabe; dort auch `Rechenweg-Start:`,
  `Rechenweg-Gegeben:`, `Rechenweg-Gesucht:`, `Rechenweg-Formel:` und `Rechenweg-Sammlung: aus`.
- Technik: `core/pfrwcore.js` (Rechenkern ohne DOM: Termbaum, exakte Brüche, Einheiten, Vergleich zweier Gleichungen;
  Tests: `node tools/test-rechenweg.mjs`) und `core/pfrechenweg.js` (Oberfläche). Beide werden erst beim Öffnen geladen
  und im exportierten Lernpfad nur mitgeliefert, wenn er Rechenaufgaben enthält.

## Befragung

Vierte Art neben Lernpfad, Challenge und Prüfung (`doc.form = 'befragung'`, 📂 Dokumente → ＋ Neue Befragung): Umfragen,
Fragebögen, Selbstreflexion und Gesprächsbögen – Fragen ohne richtig oder falsch, ohne Punkte. Bausteine: **Skala**,
**Auswahl**, **Mehrfachauswahl**, **Ja/Nein**, **Raster** (mehrere Aussagen auf derselben Skala), **Offene Frage**, **Datum**,
**Einwilligung** (Weitergabe an die nächste Klassleitung) – dazu Text, Infokästen, Bilder, Tabellen; jede Station ist ein
Abschnitt. Je Frage optional „Hinweis“ und „Weitergabe“ (für Gesprächsbögen). Textformat: `### Skala:`, `### Auswahl:`,
`### Mehrfachauswahl:`, `### Ja/Nein:`, `### Raster:` (`Spalten: …`), `### Offene Frage:` (`Zeilen: n`), `### Datum:`,
`### Einwilligung:`; die KI erstellt Befragungen über KI-Tools → **Umfrage erstellen** (eigener Dialog: Titel, Zielgruppe,
was befragt werden soll, Material). Neue Befragungen bekommen den Stil **„Lumi“**
(wie die Lumi-Coaching-App: Nachthimmel mit Pixel-Sternen, Papierblatt, animierte Pixel-Eule als Kopfbild; immer hell;
wählbar unter ⚙ Einstellungen → Farbpalette). Eingebettet (`forms: ['befragung']`, z. B. probe) gibt es „Abschicken“
(`host.submit`), Vorlagen im Startdialog (`opts.vorlagen`) und in `core/pfsurvey.js` `answersFromSvy`/`surveyStats` für die Auswertung. Ausgefüllt wird in probe: `core/pfsurvey.js` →
`surveySpec(doc)` macht daraus die Vorlage (Fragen, Statistik-Felder, Einwilligung). Tests: `node tools/test-survey.mjs`.

## Digitale Prüfung

Neben „Lernpfad“ und „Challenge“ gibt es das Format **Digitale Prüfung** (`doc.form = 'pruefung'`, 📂 Dokumente → ＋ Neue digitale Prüfung
oder ⚙ Einstellungen → Art). Es ist die Grundlage für die Prüfungsplattform **probe**:

* Eine neue Prüfung beginnt mit der Wahl: **aus einem Lernpfad** (Aufgaben übernehmen oder von der KI neue Aufgaben zu seinem Inhalt
  schreiben lassen), **mit KI**, **leer** oder als **fertige Prüfung laden** (Text im pathfinder-Format einfügen oder Datei wählen,
  z. B. von einer externen KI). Der Lernpfad selbst bleibt unverändert. Dort gibt es auch einen allgemeinen **Prompt für externe KI**:
  Die KI fragt zuerst nach Fach, Jahrgangsstufe, Thema, Zeit, Aufgabenarten und Material und liefert dann eine einlesbare Prüfung
  (`promptFor({ art: 'pruefung', ask: true }, env)`).
* `index.html?nur=pruefung` zeigt pathfinder so, wie er in probe eingebettet ist: nur Prüfungen, Lernpfade werden beim Öffnen zur Prüfung.
* Vorgaben für den KI-Dialog: `?fach=Physik&jg=8&min=45` (statt `jg` auch `klasse=8b`, dazu `kopf=…` für die Kopfzeile) bzw.
  `startPathFinder({ ki: { fach, jg, min, kopf } })` – Fach, Jahrgangsstufe und Umfang sind dann schon ausgefüllt.
* Eingebettet: `startPathFinder({ forms: ['pruefung'], doc, startDialog: true, lernpfadStorage: 'pathfinder', examFromLernpfad: false (ohne Start „Aus einem Lernpfad“), host: { saved(doc), done(doc), doneLabel } })`
* Schreibgeschützt: `readOnly: true` (optional `readOnlyLabel`) – Bearbeiten-Ansicht mit Lösungen und Punkten ohne Werkzeuge, nichts lässt sich ändern, nichts wird gespeichert; die Vorschau zum Ausprobieren bleibt
  – `saved` bekommt jede Änderung, der Knopf „✓ Fertig“ ruft `done` auf (vorher Prüfung auf fehlende Lösungen); „Dokumente“ ist dann ausgeblendet.
* Ohne probe: ⋯ → Export → „Prüfungsdatei für probe (.json)“; die Datei lässt sich über 📂 Dokumente → Datei öffnen wieder laden.

* Punkte für jede Aufgabe, keine Tipps, Lösungen, Sperren oder Zertifikat. Neuer Baustein **Freitext** mit Erwartungshorizont
  (Teilaspekte mit Punkten). Aufgaben mit Ergebnis werden automatisch bewertet, Aufgaben ohne Ergebnis und Freitexte von der Lehrkraft.
* In der Vorschau (und bei Schülern) gibt es **keine Rückmeldung**: Die Antworten werden nur erfasst (`prog.ans`).
  „Abgeben“ zeigt im Editor eine Probe-Auswertung, ein „Protokoll (PDF)“ mit allen Antworten und Prüfcode entsteht jederzeit offline.
* `core/pfsplit.js` zerlegt eine Prüfung in eine **Schülerfassung ohne Lösungen** und einen **Lösungsschlüssel** (`splitExam`)
  und bewertet Antworten mit Teilpunkten, auf halbe Punkte abgerundet (`gradeExam`); dazu der Notenschlüssel (`gradeFor`, `pointsFor`).
  Tests: `node tools/test-pfsplit.mjs`.
* Abspielen für die Plattform: `startPathFinder({ player: true, doc: schuelerfassung, answers, host: { onAnswer, submit, studentName, examToken } })`.
* Textformat und KI-Prompts kennen „Art: Prüfung“, „### Freitext“ mit „Erwartung: … (Punkte)“ und „Punkte: n“ je Aufgabe.
* HTML- und SCORM-Export sind für Prüfungen gesperrt, weil die Datei die Lösungen enthielte.
* **App-Aufgaben mit probe-Apps** (nur in probe, nur Apps mit Prüfungsmodus): die App öffnet sich bildschirmfüllend mit „‹ Zurück zur Prüfung“,
  zeigt keine Rückmeldung und reist mit der Prüfung; nach der Abgabe wertet die App ihre `Prüfung:` bei der Lehrkraft aus (Teilpunkte).
  Im KI-Dialog lässt sich die App wählen; beim Laden eines Lernpfads werden seine App-Aufgaben übernommen. Details: [docs/PROBE-APPS.md](docs/PROBE-APPS.md).

**Prüfungsformat:** [docs/PRUEFUNGSFORMAT.md](docs/PRUEFUNGSFORMAT.md) beschreibt Textformat, Aufgabenarten und Bewertung.
Dieselbe Spezifikation steckt im Claude-Skill [probe-pruefung](docs/skill/probe-pruefung/SKILL.md). Beides erzeugt
`node tools/doku.mjs` aus `core/pftext.js` – nach jeder Formatänderung ausführen und den Skill in Claude aktualisieren.

## Kern und Erweiterungen

`core/pathfinder.js` ist der Kern und kennt keine App. Apps wie **FlowPad**, **JPad** oder **QPad** binden den Kern ein
(als Git-Submodul) und stecken eigene Bausteine als Erweiterung dazu – etwa FlowPad seine Rechenblätter und
Formel-/Diagramm-Aufgaben:

```js
import { startPathFinder } from './vendor/pathfinder/core/pathfinder.js';
startPathFinder({ plugins: [flowpadPlugin], host: { /* Verbindung zur App */ }, storage: 'flowpad.lernpfade' });
```

Eine Erweiterung ist ein Objekt `{ id, name, blocks, fields, migrate, css }` – Details stehen oben in `core/pathfinder.js`.
Bausteine einer App, die gerade nicht geladen ist, zeigt pathfinder als Kasten „braucht FlowPad“ an; nichts geht verloren.

## Vorhandene Lernpfade übernehmen (Originaldesign)

📂 Öffnen → **HTML-Lernpfad importieren** übernimmt eine fertige Lernpfad-Seite. Das Aussehen bleibt genau wie im
Original (Farben, Schriften, Bilder, Animationen, eigene Skripte), die Inhalte werden Bausteine: Absätze, Listen und
Zwischenüberschriften als Text, `.note` als Infokasten, `.task` als Aufgabe, `.code[data-src]` als Code,
`.quiz[data-quiz]` als Quiz, Bilder mit Bildunterschrift als Bild. Interaktive Teile mit eigener Logik (z. B. Labore)
bleiben HTML-Bausteine. Quelltexte und Quizfragen stehen in der Seite als `const SRC = {…}` und `const QUIZ = {…}`;
pathfinder liest sie dort und schreibt sie beim Export zurück.

Erwartet wird der Aufbau `<section class="station">` mit `.station-head` (Nummer, `<small>`, `<h2>`) und `.done-row`.
Die exportierte Datei ist wieder die ursprüngliche Seite und enthält das Dokument (`#pf-doc`), damit sie sich später
erneut in pathfinder öffnen lässt. Code: `core/pfskin.js`.

## Bauen und veröffentlichen

```
node tools/build.mjs dist     # fertige App nach dist/
```

Jeder Push auf `main` veröffentlicht auf GitHub Pages (Settings → Pages → Source = „GitHub Actions“).
Auf den eigenen Webspace kommt ein getesteter Stand mit `git push origin main:live`
(Repository-Secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_DIR`).

Schriften: Atkinson Hyperlegible, Pixelify Sans (SIL OFL, in `fonts/`).
