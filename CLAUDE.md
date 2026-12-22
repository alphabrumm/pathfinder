# Hinweise für Claude

- **Prüfungsformat geändert?** (neue Aufgabenart, Regeln in `promptFor`/`formatHelp`, Bewertung in `core/pfsplit.js`)
  → `node tools/doku.mjs` ausführen, `docs/PRUEFUNGSFORMAT.md` und `docs/skill/probe-pruefung/SKILL.md` mitcommitten
  und dem Nutzer den aktualisierten Skill „probe-pruefung“ zum Speichern vorschlagen. `node tools/doku.mjs --check` zeigt, ob etwas veraltet ist.
- probe (alphabrumm/probe) bindet pathfinder als Untermodul `vendor/pathfinder` ein; Änderungen hier erreichen probe erst nach
  Aktualisieren des Untermoduls dort.
- Änderungen direkt auf `main` committen und pushen (Wunsch des Nutzers, keine eigenen Zweige nötig); FTP-Deploy (`main:live`) nur auf „Go FTP“.
- Syntax prüfen: Datei nach `/tmp/x.mjs` kopieren, `node --check`. Tests: `node tools/test-pfsplit.mjs`.
- **Fremdes HTML nie ungefiltert anzeigen:** Lernpfade kommen auch von anderen (geteilt, importiert, vom Server). `migrate()` filtert jedes Dokument mit `safeDoc()` (DOMPurify steckt in `core/pathfinder.js`); an der Anzeige gilt `safeHtml()` für HTML-Felder, `esc()` für alles andere, `safeSrc()` für Bildadressen. Tags entfernen nur mit `plain()` (`<template>`), nie mit einem losen `div.innerHTML`. Freies HTML (HTML-Baustein, Originaldesign, Widgets) läuft nur in Rahmen mit `sandbox` ohne `allow-same-origin`. Nach Änderungen an Bausteinen, an der Darstellung oder an neuen Feldern: `node tools/test-xss.mjs` (braucht Playwright) – jede gemeldete Ausführung ist eine Lücke.
- Rechenweg (`core/pfrwcore.js`, `core/pfrechenweg.js`): nach Änderungen am Rechenkern `node tools/test-rechenweg.mjs`; das Werkzeug gilt nicht für Prüfungen (dort erst nach ausdrücklichem Wunsch freischalten, ohne Rückmeldung).
- **Dunkelmodus:** Jede neue oder geänderte Oberfläche (Editor, Dialoge, Player, Apps, Rechenweg) im hellen UND dunklen Modus prüfen (Playwright mit `colorScheme: 'dark'`) – keine festen hellen Hintergründe mit geerbter Schrift; Farben aus den Variablen bzw. `currentColor` ableiten.
- **Prüfungsablauf-Dokument** (Claude-Doc „probe · So laufen Prüfungen ab“, https://claude.ai/artifact/Jxvj7EwRcfuQb99RzVUiVp, Doc-ID 917a5fd7-fb86-4810-8e1c-f453c4c9a3e3): Ändert sich technisch oder im Ablauf etwas an Prüfungen
  (Vorbereitung, Durchführung, Auswertung, individuelle Challenges, Freigabe, Respizienz, Archiv, Schülersicht, Speicherorte/Tabellen/Schlüssel/Status),
  das Dokument im selben Arbeitsgang mit den Docs-Werkzeugen aktualisieren (Wunsch des Nutzers). Fehlen die Docs-Werkzeuge, den Nutzer darauf hinweisen.
- **LehrplanPLUS-Zusatz** (`core/pflpzusatz.js`, erzeugt): Stundenrichtwerte, Kompetenzen (eigene Kurzfassungen, nie wörtlich) und Kompetenzbereiche je Fach. Quelle sind `tools/lehrplan/zusatz.txt` und `kompetenzbereiche.txt`; nach Änderungen `node tools/lehrplan-zusatz.mjs --fehlt` ausführen und mitcommitten (zeigt, welche Fächer/Jahrgänge noch fehlen). `lernbereiche()` liefert dazu `std`, `stdLb` und `ko`; `kompetenzbereiche(fach)`, `stundenrichtwerte(fach, jgst)`. Die Kurzfassungen stammen aus einer automatischen Zusammenfassung der Lehrplanseiten und sind noch nicht fachlich gegengelesen.
