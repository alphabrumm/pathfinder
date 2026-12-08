#!/usr/bin/env node
// Erzeugt aus core/pftext.js (Textformat, Aufgabenstile, Prompt) die Doku zum Prüfungsformat und den Claude-Skill.
//   node tools/doku.mjs          → schreibt docs/PRUEFUNGSFORMAT.md und docs/skill/probe-pruefung/SKILL.md
//   node tools/doku.mjs --check  → meldet nur, ob die Dateien veraltet sind (Exit-Code 1)
// Nach jeder Änderung am Prüfungsformat ausführen und den Skill in Claude aktualisieren.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(join(root, 'core/pftext.js'));
const pfSrc = readFileSync(join(root, 'core/pathfinder.js'), 'utf8'), build = (pfSrc.match(/PF_BUILD = '([^']+)'/) || [])[1] || '?';
const palettes = [...pfSrc.matchAll(/^  \{ n: '([^']+)', l: \{/gm)].map(m => ({ n: m[1] })); // Farbpaletten wie im Editor
const env = { emptyDoc: () => ({ stations: [], design: {} }), palettes, figures: [], uid: () => 'x', plugins: [], isCheck: () => true, appName: 'probe' };

// Spezifikation = der „Prompt für externe KI“ aus probe, ohne die Rückfrage am Anfang
const full = T.promptFor({ art: 'pruefung', ask: true }, env);
const spec = full.slice(full.indexOf('Du erstellst eine DIGITALE PRÜFUNG')).trim();
const styles = T.EXAM_STYLES.map(s => `| ${s[1]} | ${s[3].replace(/\|/g, '\\|')} |`).join('\n');

const LADEN = `1. In probe eine **neue Prüfung** anlegen (Klasse, Fach, Art, Zeit) – der Editor (PathFinder) öffnet sich.
2. **Fertige Prüfung laden** wählen und den Text einfügen oder die Datei \`pruefung.txt\` wählen
   (Bilder als zusätzliche Dateien oder im Abschnitt \`## Anhang\`). probe prüft den Text sofort und zeigt Fehler mit Zeilennummer.
3. **Als neue Prüfung öffnen**, im Editor Aufgaben und Punkte kontrollieren, fertigstellen.

Weitere Wege: Im „…“-Menü des Editors sichert **Diese Prüfung sichern** eine Prüfung als \`.probe.json\` (mit Lösungen).
Diese Datei lädt man ebenfalls über **Fertige Prüfung laden** – sie wird eine neue, eigenständige Prüfung (z. B. Nachschrift).
Unter „Prompt für externe KI anzeigen“ zeigt probe genau die Spezifikation aus diesem Dokument zum Kopieren.`;

const BEWERTUNG = `probe bewertet nach der Abgabe; die Schüler bekommen während der Prüfung keine Rückmeldung.

| Aufgabenart | automatisch bewertet nach |
| --- | --- |
| Quiz | je Frage richtig/falsch |
| Lückentext | je Lücke; ohne Wortbank tolerant (Groß/Klein egal, Alternativen mit \`\\|\`); bei \`[[a]] = [[b]]\` zählt auch die vertauschte Reihenfolge |
| Zuordnen | je Paar |
| Aufgabe mit \`Antwort:\` | richtig/falsch (Zahl oder Wort, Alternativen mit \`\\|\`) |
| Markieren | je Zielwort; jedes fälschlich markierte Wort zählt als zusätzlicher Fehler |
| Sortieren | je Begriff |
| Satzpuzzle, Reihenfolge | je Teil an richtiger Stelle (längste richtige Teilfolge), beste der erlaubten Lösungen |
| Freitext | von der Lehrkraft, mit Erwartungshorizont |
| Handschrift | von der Lehrkraft am Foto der Lösung, mit Erwartungshorizont |
| JPad | ohne \`Erwartung:\` automatisch je Prüfung (Ausgabe des letzten Programmlaufs, jeder \`Muss:\`-Code); mit \`Erwartung:\` von der Lehrkraft – die Prüfungen sind dann nur Hinweise |
| App-Aufgabe (probe-App) | nach der Abgabe bei der Lehrkraft: die App wertet ihre \`Prüfung:\` am Stand der Schülerin aus (Anteil 0–100 % → Teilpunkte); mit \`Erwartung:\` bewertet die Lehrkraft, die Prüfung der App ist nur ein Vorschlag |
| Experiment | je Teil: verschiedene Werte für die untersuchte Größe, faire Messreihe (nur diese Größe verändert), jede Auswertungslücke; die Hypothese wird nur festgehalten |

**Teilpunkte:** Ohne Angabe Punkte der Aufgabe × Anteil richtiger Teile, auf halbe Punkte abgerundet.
Mit Angaben „(x P)“ hinter den Teilen (Fragen, Lücken, Paare, Markier-Gruppen, Sortier-Begriffe, Reihenfolge-/Satzpuzzle-Teile) bringt jeder
richtige Teil genau seine Punkte; Teile ohne Angabe teilen sich den Rest gleichmäßig. Beim Markieren mit Teilpunkten kostet jede falsche
Markierung \`Abzug:\` Punkte (Standard 0,5), nie unter 0. Die Schüler sehen nur die Punkte der ganzen Aufgabe.
Die Lehrkraft kann nachträglich weitere Antworten akzeptieren, Punkte überschreiben oder Aufgaben streichen.
**Notenschlüssel** (Standard, anpassbar): ab 20 % Note 5, 40 % Note 4, 55 % Note 3, 70 % Note 2, 85 % Note 1.`;

const APPS = `In Prüfungen sind auch **App-Aufgaben** mit probe-Apps möglich – nur mit Apps, die einen **Prüfungsmodus** haben
(eingebaut: Zellaufbau, Textwerkstatt, Quellen-Werkbank, Mathe-Skillbox, Chemie-Toolbox, Texte & Folien, Inspector Music;
für Informatik FlowPad, QPad, HyperPad und wEOS; eigene Apps nach dem probe-Check). Die App öffnet sich
bildschirmfüllend mit „‹ Zurück zur Prüfung“ und zeigt in der Prüfung keine Rückmeldung.

\`\`\`\`text
### App-Aufgabe: Formel umstellen
Stelle die Formel nach t um.
App: skillbox
\`\`\`vorlage
umstellen: v = s / t
nach: t
\`\`\`
Prüfung: gelöst; fehler: 1
Punkte: 2
\`\`\`\`

- \`App:\` Kennung oder Name der App (z. B. \`skillbox\`, \`zellaufbau\`, \`textwerkstatt\`, \`quellenwerkbank\` oder der Name einer eigenen App).
- \`vorlage\`: was die App lädt – sehen die Schüler, also **keine Lösungen** hineinschreiben. \`Prüfung:\`: Bedingung im Format der App –
  bleibt bei der Lehrkraft und darf Lösungen enthalten. Die Formate stehen im Steckbrief der App (probe → Unterricht → probe-Apps);
  wählt man im KI-Dialog von probe die App, stehen sie im Prompt.
- Keine \`Ereignis:\`-, \`Tipp:\`-, \`Lösung:\`- oder \`XP:\`-Zeilen; optional \`Erwartung: Teilaspekt (Punkte)\` für eine Bewertung von Hand.
- Die Lehrkraft sieht die Prüfung im Editor mit **„✓ Lösung“** (neben „Vorschau“) so, wie die Schüler sie sehen – alle Aufgaben richtig
  ausgefüllt, darunter Erwartungen, Musterlösungen und die \`Prüfung:\` der App-Aufgaben.

**Informatik-Apps (eigene Adresse, Prüfungsmodus):** \`Prüfung:\` hat jeweils eine oder mehrere Bedingungen, verbunden mit „ && “ –
Teilpunkte = Anteil erfüllter Bedingungen.

- **FlowPad** (\`App: flowpad\`, Tabellenkalkulation und Datenflussdiagramme). Vorlage: \`Tabelle: Name\`, die Tabelle ab A1 als Zeilen
  „| Kopf | Kopf |“ bzw. „| Wert | 0,9 | |“ (leere Zellen leer lassen) und/oder einzelne Zellen „B6: 10%“, optional
  „Format: B2:B4 eur; B6 pct“ (eur, pct, d1, d2, int), „Stil: A1:E1 kopf; B6 eingabe“, „Breite: A 110“, „Bearbeitbar: D2:E4“; dazu
  „Zelle: D2“, „Modus: formel | diagramm“, „Diagramm: leer“ (Diagramm bauen) oder „Diagramm: =Formel“ (fertiges Diagramm zum Lesen).
  Prüfung: „D2: =B2*C2“ – D2 rechnet wie die Musterformel (Formel oder Diagramm; mit vielen Testwerten, jede gleichwertige Formel zählt,
  abgetippte Ergebnisse nicht); „(formel)“ dahinter: nur die Formel in der Zelle, „(diagramm)“: nur ein Diagramm in Schulnotation.
  Beispiel: \`Prüfung: D2: =B2*C2 (formel) && E2: =D2-D2*B6 (diagramm)\`
- **QPad** (\`App: qpad\`, SQL). Vorlage: erste Zeile „Datenbank: name“ (pausenkiosk, chinook, terra, world1, schule1, benutzer_buch oder
  „leer“), danach optional SQL als Anfang (nie die Lösung). Prüfung: eine SELECT-Abfrage (die zuletzt ausgeführte Abfrage muss dasselbe
  Ergebnis liefern; Zeilenreihenfolge nur mit order by), „daten: SELECT … [=> Wert]“ (für insert/update/delete/create), „muss: Wort“.
- **HyperPad** (\`App: hyperpad\`, HTML/CSS). Vorlage: Startdateien, je Datei eine Zeile „--- index.html“ bzw. „--- style.css“ und ihr
  Inhalt (nur Gerüst). Prüfung: „element: ul > li >= 3“, „text: …“, „stil: h1 color = darkred“, „link: seite2.html“, „datei: style.css“, „fehlerfrei“.
- **wEOS** (\`App: weos\`, EOS). Vorlage: Startprogramm (nie die Lösung). Prüfung: „fehlerfrei“, „objekte: KREIS >= 3“,
  „objekt: RECHTECK füllfarbe = rot, breite = 100“, „variable: n = 5“, „code: wiederhole“.`;

const PROBE = `- **Was:** Prüfungsplattform für iPads im Klassenzimmer (probe.pandapy.de, Repo alphabrumm/probe), PHP + SQLite auf Webspace.
  Prüfungen entstehen im eingebetteten PathFinder (nur Format „Prüfung“). Schüler brauchen kein Konto (QR-Code + Einlass-PIN).
- **Rollen:** Admin (Konten, Fachschaften, Schuljahresende), Fachleitung (Respizienz), Lehrkraft.
- **Prüfungsarten:** Schulaufgabe, Kurzarbeit, AKL, Übungsprüfung.
- **Durchführung:** Live-Liste, Zeit verlängern, automatische Abgabe, Schließen; nach dem Schließen keine Nachreichung übers Netz,
  bei Netzausfall Notfall-Abgabe per Datei (AirDrop an die Lehrkraft).
- **Datenschutz:** Alles wird im Browser verschlüsselt (WebCrypto, ECDH P-256 je Lehrkraft). Schüler-Geräte bekommen nur eine
  Fassung **ohne Lösungen**; Lösungen, Antworten und Klassenliste liegen nur verschlüsselt auf dem Server.
- **Auswertung:** Notenschlüssel per Regler, Freitext bewerten, Ergebnisseiten mit Ergebniscode, Prüfungsprotokoll (PDF).
- **Respizienz:** Lehrkraft reicht bei der Fachleitung ein (für sie verschlüsselt) → Rückfrage ⇄ erneut eingereicht → abgezeichnet;
  Archiv-Export verschlüsselt für Fachleitung, Admins und optional eine Passphrase.`;

const doc = `# Prüfungsformat für probe

> Automatisch erzeugt mit \`node tools/doku.mjs\` aus \`core/pftext.js\` (PathFinder ${build}). Nicht von Hand ändern.

Prüfungen für [probe](https://github.com/alphabrumm/probe) sind Texte im **PathFinder-Textformat** mit \`Art: Prüfung\`.
Jede KI kann sie schreiben; probe liest sie ohne Nacharbeit ein. Der Claude-Skill „probe-pruefung“
([docs/skill/probe-pruefung/SKILL.md](skill/probe-pruefung/SKILL.md)) enthält dieselbe Spezifikation.

## In probe laden

${LADEN}

## Aufgabenarten

| Aufgabenart | so im Text |
| --- | --- |
${styles}

## Spezifikation

Identisch mit dem „Prompt für externe KI“ in probe (dort zusätzlich mit Rückfrage nach Fach, Klasse, Thema, Zeit, Aufgabenarten, Material).

\`\`\`\`text
${spec}
\`\`\`\`

## App-Aufgaben (probe-Apps)

${APPS}

## Bewertung in probe

${BEWERTUNG}

## probe kurz erklärt

${PROBE}

## Pflege

Wer am Prüfungsformat etwas ändert (neue Aufgabenart, Regeln im Prompt, Bewertung), führt danach \`node tools/doku.mjs\` aus,
committet die erzeugten Dateien und aktualisiert den Skill „probe-pruefung“ in Claude.
`;

const skill = `---
name: probe-pruefung
description: Digitale Prüfungen für probe (probe.pandapy.de) im PathFinder-Textformat erstellen, prüfen oder überarbeiten und Fragen zu probe beantworten – bei Schulaufgaben, Kurzarbeiten, Stegreifaufgaben oder Tests, die in probe laufen sollen.
---

# probe-Prüfungen

Erzeugt aus alphabrumm/pathfinder (\`tools/doku.mjs\`, PathFinder ${build}). Die Spezifikation unten ist dieselbe, die probe
als „Prompt für externe KI“ anzeigt. Weicht etwas vom aktuellen probe-Verhalten ab, gilt der Code in alphabrumm/pathfinder
(\`core/pftext.js\`, \`core/pfsplit.js\`).

## Arbeitsweise

1. **Angaben klären.** Fehlt etwas davon, frage in EINER kurzen Nachricht nach: Fach, Jahrgangsstufe und Schulart; Thema bzw.
   Lernbereich (gern mit Lehrplanbezug) und Inhalte; Bearbeitungszeit; gewünschte Aufgabenarten (Liste unten anbieten);
   Anteil der Anforderungsbereiche (Vorschlag 40/40/20); Arbeitsmaterial (Arbeitsblätter, Hefteinträge, Fotos). Was schon
   genannt wurde, nicht erneut fragen. Liegt Material vor, darauf aufbauen und nichts prüfen, was weder im Material noch im
   Lehrplanbezug vorkommt.
2. **Prüfung schreiben** – exakt nach der Spezifikation unten.
3. **Selbst prüfen**, bevor du sie ausgibst: jede Aufgabe hat \`Punkte:\`; Freitext-Erwartungen und Teilpunkte „(x P)“ ergeben in Summe die Punkte;
   jede gewählte Aufgabenart kommt vor; keine Lösung steht im Aufgabentext; Umfang passt zur Bearbeitungszeit
   (grob 1 Punkt je Minute bei geschlossenen Aufgaben, mehr Zeit für Freitext); Anhang-Verweise \`anhang:name\` existieren.
4. **Ausgeben:** Kannst du Dateien erzeugen, liefere \`pruefung.txt\` als Datei und nenne in einer Zeile Gesamtpunkte und
   Aufgabenzahl. Sonst den kompletten Text in EINEM Codeblock (vier Backticks, \`text\`), ohne Text davor oder danach.
5. **Überarbeiten:** Bekommst du eine bestehende Prüfung (Text oder \`.probe.json\`), ändere nur das Gewünschte und gib die
   vollständige Prüfung wieder im Textformat aus. Bei Fehlermeldungen aus probe („Zeile n: …“) genau diese Stellen korrigieren.

## In probe laden

${LADEN}

## Spezifikation

${spec}

## App-Aufgaben (probe-Apps)

${APPS}

## Bewertung in probe

${BEWERTUNG}

## probe kurz erklärt

${PROBE}
`;

const out = [['docs/PRUEFUNGSFORMAT.md', doc], ['docs/skill/probe-pruefung/SKILL.md', skill]];
if (process.argv.includes('--check')) {
  const old = out.filter(([p, c]) => !existsSync(join(root, p)) || readFileSync(join(root, p), 'utf8') !== c).map(([p]) => p);
  if (old.length) { console.log('Veraltet: ' + old.join(', ') + ' → node tools/doku.mjs'); process.exit(1); }
  console.log('Doku und Skill sind aktuell.');
} else {
  for (const [p, c] of out) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), c); console.log('geschrieben: ' + p + ' (' + c.length + ' Zeichen)'); }
}
