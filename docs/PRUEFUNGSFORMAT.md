# Prüfungsformat für probe

> Automatisch erzeugt mit `node tools/doku.mjs` aus `core/pftext.js` (pathfinder 2026-12-16b). Nicht von Hand ändern.

Prüfungen für [probe](https://github.com/alphabrumm/probe) sind Texte im **pathfinder-Textformat** mit `Art: Prüfung`.
Jede KI kann sie schreiben; probe liest sie ohne Nacharbeit ein. Der Claude-Skill „probe-pruefung“
([docs/skill/probe-pruefung/SKILL.md](skill/probe-pruefung/SKILL.md)) enthält dieselbe Spezifikation.

## In probe laden

1. In probe eine **neue Prüfung** anlegen (Klasse, Fach, Art, Zeit) – der Editor (pathfinder) öffnet sich.
2. **Fertige Prüfung laden** wählen und den Text einfügen oder die Datei `pruefung.txt` wählen
   (Bilder als zusätzliche Dateien oder im Abschnitt `## Anhang`). probe prüft den Text sofort und zeigt Fehler mit Zeilennummer.
3. **Als neue Prüfung öffnen**, im Editor Aufgaben und Punkte kontrollieren, fertigstellen.

Weitere Wege: Im „…“-Menü des Editors sichert **Diese Prüfung sichern** eine Prüfung als `.probe.json` (mit Lösungen).
Diese Datei lädt man ebenfalls über **Fertige Prüfung laden** – sie wird eine neue, eigenständige Prüfung (z. B. Nachschrift).
Unter „Prompt für externe KI anzeigen“ zeigt probe genau die Spezifikation aus diesem Dokument zum Kopieren.

## Aufgabenarten

| Aufgabenart | so im Text |
| --- | --- |
| Multiple Choice | „### Quiz“ – Fragen mit genau einer richtigen Antwort und plausiblen falschen Antworten |
| Lückentext mit Begriffen | „### Lückentext“ mit „Wortbank: ja“ und zwei bis drei Ablenkern unter „Extra:“; Formeln mit Lücken als $…[[…]]…$, Formel-Begriffe als [[$…$]] |
| Bild beschriften | „### Beschriften“: ein selbst gezeichnetes SVG (Schaubild, Gerät, Aufbau, Diagramm – ohne die gesuchten Beschriftungen) im Anhang als „Bild: anhang:name“, darunter je Feld eine Zeile „- Begriff @ x% y%“ (Mittelpunkt des Feldes in Prozent von Breite und Höhe des Bildes; Felder nicht übereinander, mindestens 12 % Abstand); zeigt das Feld mit einer Linie auf eine Stelle, „- Begriff @ x% y% -> x% y%“ (Feld auf freier Fläche, Pfeilspitze an der Stelle); 3 bis 8 Felder, unter „Extra:“ zwei bis drei Ablenker; Begriffe auch als Formel $…$ |
| Lückentext zum Eintippen | „### Lückentext“ ohne Wortbank (Schüler tippen; eindeutige Fachbegriffe, alle richtigen Schreibweisen mit \| angeben) |
| Zuordnen | „### Zuordnen“ mit vier bis sechs Paaren |
| Lösungsschritte mit Drag & Drop | „### Lückentext“ mit „Wortbank: ja“: ein Rechenweg (z. B. ein Gleichungssystem mit I und II) Schritt für Schritt, jeder Schritt in einer eigenen Zeile; Terme, Zahlen und Rechenzeichen sind Lücken [[…]], unter „Extra:“ zwei bis drei falsche Bausteine als Ablenker; in Mathe/Physik mit Brüchen, Wurzeln, Ableitungen o. Ä. die Gleichungen als Formel $…$ mit Lücken darin ($\frac{[[2x]]}{3} = [[4]]$) bzw. Begriffe als Formel [[$\frac{1}{2}$]] und Ablenker als $…$; Malpunkt · statt *, Hochzahlen als ² und ³, negative Zahlen ohne Leerzeichen nach dem Minus; möglichst nur eine Seite einer Gleichung als Lücke (z. B. „3x = [[9]]“) – stehen beide Seiten ganz als Lücken da („[[3x]] = [[9]]“), wird auch die vertauschte Reihenfolge als richtig gewertet |
| Rechnen / kurze Antwort | „### Aufgabe“ mit „Antwort:“ (Zahl ohne Einheit oder ein Wort; mehrere richtige mit \| trennen) – die erwartete Einheit steht im Auftrag |
| Im Text markieren | „### Markieren: Arbeitsauftrag“ mit einem kurzen Text; die richtigen Wörter stehen in {{…}} (3–6 Zielwörter; im Text auch ähnliche Wörter, die NICHT markiert werden dürfen) |
| In Gruppen sortieren | „### Sortieren“ mit 2–4 Gruppen und je 2–5 eindeutig zuzuordnenden Begriffen (je Zeile „Gruppe: Begriff, Begriff“) |
| Satzpuzzle | „### Satzpuzzle“ – ein Satz in einer Zeile, Teile mit „ / “ getrennt (feste Wendungen wie „to London“ als ein Teil); jede weitere korrekte Wortstellung als Zeile „Auch richtig: …“ mit denselben Teilen; das erste Wort klein schreiben (außer Namen und „I“), ohne Satzzeichen am Ende – pathfinder schreibt den Satzanfang selbst groß |
| Textpuzzle (Reihenfolge) | „### Reihenfolge“ – 4–6 Abschnitte, Sätze oder Dialogzeilen, je Zeile einer, in der richtigen Reihenfolge; die Reihenfolge muss eindeutig sein (Signalwörter, Handlungsablauf) |
| Experiment (Erkenntnisgewinnung) | „### Widget: Experiment“ – die Schüler planen und messen selbst: „Frage:“, „Untersuche: <Symbol der untersuchten Größe>“, zwei bis drei „Größe:“-Zeilen mit je 3 Werten OHNE „\| fest“ (die faire Messreihe zu planen ist Teil der Leistung), „Ergebnis:“ mit physikalisch richtiger Rechenvorschrift, „Auswertung:“ als Lückentext (Je-desto-Satz, Proportionalität) mit zwei Ablenkern unter „Extra:“; keine „Hypothese:“- und „Schlussfolgerung:“-Zeilen – die Hypothese mit Begründung davor als „### Freitext“, eine Vorhersage danach als „### Aufgabe“ mit „Antwort:“; Punkte: 2 für die Messreihe plus 1 je Auswertungslücke |
| Freitext | „### Freitext“ mit Erwartungshorizont aus mehreren Zeilen „Erwartung: … (Punkte)“ |
| Handschriftliche Aufgabe | „### Handschrift: Titel“ – eine kleine Aufgabe, die die Schüler auf Papier lösen (Rechnung, Skizze, Diagramm) und dann fotografieren; Erwartungshorizont aus mehreren Zeilen „Erwartung: … (Punkte)“ und eine Musterlösung in Zeilen „Lösung: …“ (Formeln in LaTeX zwischen $…$); Platz für eine halbe Seite, nicht mehr |
| Programmieren in JPad | „### JPad: Titel“ – die Schüler programmieren in JPad (Java): kurzer Auftrag, Startcode als ```java start Klassenname … ``` (optional, je Datei ein Block), „Ausgabe:“ mit der erwarteten Programmausgabe (Teil der Ausgabe genügt) und/oder „Muss:“ für Pflicht-Code (z. B. while); Musterlösung als ```java lösung … ``` (sieht nur die Lehrkraft). Ohne „Erwartung:“-Zeilen wird automatisch nach Ausgabe und Pflicht-Code bewertet; mit „Erwartung: … (Punkte)“ bewertet die Lehrkraft. Java wie in JPad üblich: println() und print() ohne System.out, Wrapper-Typen Integer, Double, Boolean, Character statt int, double, boolean, char |

## Spezifikation

Identisch mit dem „Prompt für externe KI“ in probe (dort zusätzlich mit Rückfrage nach Fach, Klasse, Thema, Zeit, Aufgabenarten, Material).

````text
Du erstellst eine DIGITALE PRÜFUNG (Leistungsnachweis) für die Plattform pathfinder (App: probe). Die Schüler bearbeiten sie am iPad ohne Rückmeldung; bewertet wird erst nach der Abgabe – geschlossene Aufgaben automatisch, Freitexte von der Lehrkraft.

THEMA, FACH, ZIELGRUPPE, UMFANG: laut Antwort der Lehrkraft auf deine Rückfrage

REGELN
- WICHTIG – alles in EINEN kopierbaren Textblock: Der komplette Lernpfad samt Anhang mit allen Grafiken steht in einem einzigen Codeblock, damit die Lehrkraft nur einmal kopieren und einfügen muss. Beginne den Block mit vier Backticks und „text“ (````text) und beende ihn mit vier Backticks (````), damit Code-Beispiele darin den Block nicht vorzeitig schließen. Kein Text davor oder danach, nichts auf mehrere Blöcke oder Nachrichten verteilen.
- Halte dich exakt an das unten beschriebene pathfinder-Textformat, damit der Lernpfad ohne Nacharbeit eingelesen werden kann.
- Formelzeichen und Rechnungen immer echt setzen: Indizes und Hochzahlen mit _ und ^ (mehrere Zeichen IMMER in { }: v_{Anfang}, E_{kin}, m/s^2, 10^{-3}); Brüche, Wurzeln und Rechenterme als LaTeX in $…$ (z. B. $v = \frac{\Delta s}{\Delta t}$, $F = m \cdot a$). Nie „v_Anfang“ ohne Klammern, nie „m/s2“ oder „x2“ statt einer Hochzahl, nie „a/b“ für einen Bruch in einer Formel. Prüfe vor der Ausgabe jede Formel und jedes Formelzeichen daraufhin – auch in Quiz-Antworten, Tipps und Lösungen.
- Wenn du Dateien zum Herunterladen erzeugen kannst, liefere denselben Inhalt zusätzlich als eine Textdatei „pruefung.txt“.
- Sprache: Deutsch, Schüler werden mit „du“ angesprochen, kurze Sätze.
- Schreibe im Kopf die Zeile „Kopfzeile: <Fach> · <Jahrgangsstufe>“ (mit den Angaben der Lehrkraft).
- Schreibe im Kopf die Zeile „Art: Prüfung“ – KEINE Lernziele („Ziele:“) im Kopf.
- KEINE Erklärungen, Merkkästen, Figuren, Tipps, Lösungen zum Aufdecken oder Sperren – nur kurze Arbeitsanweisungen, Material (Texte, Tabellen, Abbildungen) und Aufgaben.
- Gliedere die Prüfung in Stationen als Teilaufgaben oder Themenblöcke (z. B. „## Station: Teil A | Grundwissen“).
- Gib JEDER Aufgabe (Aufgabe, Quiz, Lückentext, Zuordnen, Markieren, Sortieren, Satzpuzzle, Reihenfolge, Freitext, Handschrift, JPad) eine Zeile „Punkte: n“. Die Punkte spiegeln den Aufwand; ein Quiz bekommt etwa 1 Punkt je Frage, ein Lückentext etwa 1 Punkt je Lücke oder je zwei Lücken, Markieren und Sortieren etwa 1 Punkt je zwei Wörter bzw. Begriffe, ein Satzpuzzle 1–2 Punkte.
- Teilpunkte: Sind die Teile einer Aufgabe verschieden schwer (z. B. zwei leichte und vier schwerere Zuordnungen), gib jedem Teil seine Punkte mit „(x P)“ in ganzen oder halben Punkten – die Summe muss genau „Punkte:“ ergeben. Gleich schwere Teile brauchen keine Angabe. Beim Markieren kostet jede falsche Markierung 0,5 P („Abzug: n“ ändert das).
- Rechenaufgaben mit eindeutigem Ergebnis als „### Aufgabe“ mit „Antwort:“ (Zahl, ohne Einheit, mehrere richtige mit | trennen) – sie werden automatisch bewertet. Schreibe die erwartete Einheit in den Auftrag. Ist das Ergebnis ein Bruch, der genau so dastehen soll (z. B. vollständig gekürzt), schreibe „Antwort: 2/3“ und darunter „Eingabe: Bruch“ – dann tippen die Schüler Zähler und Nenner in zwei Felder übereinander.
- Offene Aufgaben (erklären, begründen, beschreiben, beurteilen) als „### Freitext“ mit Erwartungshorizont: mehrere Zeilen „Erwartung: … (Punkte)“; die Summe ergibt die Punkte der Aufgabe.
- AUFGABENARTEN – verwende die Arten, die die Lehrkraft gewählt hat, und zwar JEDE mindestens einmal; ohne Vorgabe eine abwechslungsreiche, zum Thema passende Auswahl (Lösungsschritte nur bei Rechenwegen):
  • Multiple Choice: „### Quiz“ – Fragen mit genau einer richtigen Antwort und plausiblen falschen Antworten
  • Lückentext mit Begriffen: „### Lückentext“ mit „Wortbank: ja“ und zwei bis drei Ablenkern unter „Extra:“; Formeln mit Lücken als $…[[…]]…$, Formel-Begriffe als [[$…$]]
  • Bild beschriften: „### Beschriften“: ein selbst gezeichnetes SVG (Schaubild, Gerät, Aufbau, Diagramm – ohne die gesuchten Beschriftungen) im Anhang als „Bild: anhang:name“, darunter je Feld eine Zeile „- Begriff @ x% y%“ (Mittelpunkt des Feldes in Prozent von Breite und Höhe des Bildes; Felder nicht übereinander, mindestens 12 % Abstand); zeigt das Feld mit einer Linie auf eine Stelle, „- Begriff @ x% y% -> x% y%“ (Feld auf freier Fläche, Pfeilspitze an der Stelle); 3 bis 8 Felder, unter „Extra:“ zwei bis drei Ablenker; Begriffe auch als Formel $…$
  • Lückentext zum Eintippen: „### Lückentext“ ohne Wortbank (Schüler tippen; eindeutige Fachbegriffe, alle richtigen Schreibweisen mit | angeben)
  • Zuordnen: „### Zuordnen“ mit vier bis sechs Paaren
  • Lösungsschritte mit Drag & Drop: „### Lückentext“ mit „Wortbank: ja“: ein Rechenweg (z. B. ein Gleichungssystem mit I und II) Schritt für Schritt, jeder Schritt in einer eigenen Zeile; Terme, Zahlen und Rechenzeichen sind Lücken [[…]], unter „Extra:“ zwei bis drei falsche Bausteine als Ablenker; in Mathe/Physik mit Brüchen, Wurzeln, Ableitungen o. Ä. die Gleichungen als Formel $…$ mit Lücken darin ($\frac{[[2x]]}{3} = [[4]]$) bzw. Begriffe als Formel [[$\frac{1}{2}$]] und Ablenker als $…$; Malpunkt · statt *, Hochzahlen als ² und ³, negative Zahlen ohne Leerzeichen nach dem Minus; möglichst nur eine Seite einer Gleichung als Lücke (z. B. „3x = [[9]]“) – stehen beide Seiten ganz als Lücken da („[[3x]] = [[9]]“), wird auch die vertauschte Reihenfolge als richtig gewertet
  • Rechnen / kurze Antwort: „### Aufgabe“ mit „Antwort:“ (Zahl ohne Einheit oder ein Wort; mehrere richtige mit | trennen) – die erwartete Einheit steht im Auftrag
  • Im Text markieren: „### Markieren: Arbeitsauftrag“ mit einem kurzen Text; die richtigen Wörter stehen in {{…}} (3–6 Zielwörter; im Text auch ähnliche Wörter, die NICHT markiert werden dürfen)
  • In Gruppen sortieren: „### Sortieren“ mit 2–4 Gruppen und je 2–5 eindeutig zuzuordnenden Begriffen (je Zeile „Gruppe: Begriff, Begriff“)
  • Satzpuzzle: „### Satzpuzzle“ – ein Satz in einer Zeile, Teile mit „ / “ getrennt (feste Wendungen wie „to London“ als ein Teil); jede weitere korrekte Wortstellung als Zeile „Auch richtig: …“ mit denselben Teilen; das erste Wort klein schreiben (außer Namen und „I“), ohne Satzzeichen am Ende – pathfinder schreibt den Satzanfang selbst groß
  • Textpuzzle (Reihenfolge): „### Reihenfolge“ – 4–6 Abschnitte, Sätze oder Dialogzeilen, je Zeile einer, in der richtigen Reihenfolge; die Reihenfolge muss eindeutig sein (Signalwörter, Handlungsablauf)
  • Experiment (Erkenntnisgewinnung): „### Widget: Experiment“ – die Schüler planen und messen selbst: „Frage:“, „Untersuche: <Symbol der untersuchten Größe>“, zwei bis drei „Größe:“-Zeilen mit je 3 Werten OHNE „| fest“ (die faire Messreihe zu planen ist Teil der Leistung), „Ergebnis:“ mit physikalisch richtiger Rechenvorschrift, „Auswertung:“ als Lückentext (Je-desto-Satz, Proportionalität) mit zwei Ablenkern unter „Extra:“; keine „Hypothese:“- und „Schlussfolgerung:“-Zeilen – die Hypothese mit Begründung davor als „### Freitext“, eine Vorhersage danach als „### Aufgabe“ mit „Antwort:“; Punkte: 2 für die Messreihe plus 1 je Auswertungslücke
  • Freitext: „### Freitext“ mit Erwartungshorizont aus mehreren Zeilen „Erwartung: … (Punkte)“
  • Handschriftliche Aufgabe: „### Handschrift: Titel“ – eine kleine Aufgabe, die die Schüler auf Papier lösen (Rechnung, Skizze, Diagramm) und dann fotografieren; Erwartungshorizont aus mehreren Zeilen „Erwartung: … (Punkte)“ und eine Musterlösung in Zeilen „Lösung: …“ (Formeln in LaTeX zwischen $…$); Platz für eine halbe Seite, nicht mehr
  • Programmieren in JPad: „### JPad: Titel“ – die Schüler programmieren in JPad (Java): kurzer Auftrag, Startcode als ```java start Klassenname … ``` (optional, je Datei ein Block), „Ausgabe:“ mit der erwarteten Programmausgabe (Teil der Ausgabe genügt) und/oder „Muss:“ für Pflicht-Code (z. B. while); Musterlösung als ```java lösung … ``` (sieht nur die Lehrkraft). Ohne „Erwartung:“-Zeilen wird automatisch nach Ausgabe und Pflicht-Code bewertet; mit „Erwartung: … (Punkte)“ bewertet die Lehrkraft. Java wie in JPad üblich: println() und print() ohne System.out, Wrapper-Typen Integer, Double, Boolean, Character statt int, double, boolean, char
- Anforderungsbereiche: wie von der Lehrkraft angegeben, sonst etwa 40 % der Punkte Reproduktion (AFB I), 40 % Anwendung und Transfer (AFB II), 20 % Problemlösen und Beurteilen (AFB III); von leicht nach schwer.
- Nur für JPad-Aufgaben (Informatik): JAVA IN JPAD – diese Regeln gelten für den GESAMTEN Java-Code (Startcode, Lösungen, Beispiele, erwartete Ausgaben):
  - Nur die Datentypen String, Integer, Double, Boolean und Character – NIE int, double, boolean, char, long oder float. Kommazahlen mit Punkt (4.5).
  - Ausgabe mit println(…) bzw. print(…) – NIE System.out.println. Text und Werte mit + verbinden; Leerzeichen stehen in den Anführungszeichen.
  - Hauptprogramm: Die Anweisungen stehen direkt in der Datei „Hauptprogramm“ – ohne Klasse, ohne main-Methode, ohne import. Kleine Hilfsmethoden dürfen dort direkt stehen („void begruessen(String name) { … }“).
  - Jede Klasse in einer eigenen Datei, die genau wie die Klasse heißt (class Schaf → Datei Schaf); Klassennamen groß, Attribute, Methoden und Variablen klein, deutsche Namen in camelCase; Ja/Nein-Attribute beginnen mit „ist“ (istGeschoren).
  - Sichtbarkeit nach Jahrgangsstufe: bis Jahrgangsstufe 10 OHNE public/private (Klassen, Attribute, Methoden, Konstruktoren; Attribute von außen direkt mit dem Punkt setzen, keine Getter/Setter); ab Jahrgangsstufe 11 Attribute „private“, Methoden, Konstruktoren, Getter und Setter „public“, Klassen selbst ohne „public“.
  - Im Konstruktor Attribute mit this setzen („this.name = name;“); bei Vererbung („class Dackel extends Hund“) steht super(…) als erste Zeile des Konstruktors.
  - Wiederholungen mit while und einem Integer-Zähler – keine for-Schleife. Hoch- und Runterzählen ausgeschrieben („i = i + 1;“) – kein ++, --, += oder -=.
  - Bedingungen mit Vergleichsoperatoren (==, !=, <, <=, >, >=); Boolean-Werte ausgeschrieben vergleichen („if (istStubenrein == true)“).
  - Arrays: „Schaf[] herde = new Schaf[5];“, Index ab 0, Länge mit herde.length, Durchlauf mit while.
  - Zufall NUR mit der JPad-Bibliothek: Random.randint(von, bis) für ganze Zahlen (beide Grenzen eingeschlossen) und Random.randdouble(von, bis) für Kommazahlen – NIE Math.random() oder new Random().
  - Grafik (nur wenn es zum Thema passt): Zeichenfläche 800 × 600; Hintergrund „Sprite himmel = new Sprite(400, 300, SpriteLibrary.Background, 2); himmel.setAsBackgroundImage();“; eigene Figuren als „class Vogel extends Sprite“ mit „super(x, y, SpriteLibrary.Bird, 0);“, Methoden scale(…), move(dx, dy), setImageIndex(…), getCenterX(); Pause mit SystemTools.pause(Millisekunden).
  - Einrückung mit 3 Leerzeichen; kurze Kommentare mit //.
- Quizfragen mit genau einer richtigen Antwort und plausiblen falschen Antworten; Rückmeldungen nach // sind nicht nötig.
- Lückentexte ohne Wortbank werden tolerant bewertet (Groß/Klein egal); mehrdeutige Lücken vermeiden oder alle richtigen Antworten mit | angeben.
- Aufgaben mit eindeutiger Lösung bekommen eine „Antwort:“-Zeile, damit sie automatisch geprüft werden.
- Bilder und Animationen: Zeichne passende Abbildungen selbst als SVG – im Abschnitt ## Anhang am Ende als „name: <svg …> … </svg>“, oben mit anhang:name einbinden. SVG darf animiert sein (<animate>, <animateTransform>, <animateMotion> oder CSS-@keyframes in <style> innerhalb des SVG). Immer viewBox angeben, gut lesbare Schrift (font-family="sans-serif"), keine Skripte, keine externen Links, Schriften oder Bilder. Lieber wenige, aussagekräftige Grafiken (z. B. Schaubild, Ablauf, Beispiel-Tabelle) als Deko.
- Rasterbilder (PNG, GIF, JPG) nur als data:image/…;base64,…, und nur wenn du die Datei wirklich erzeugt hast (z. B. mit einem Code-Werkzeug) – niemals Base64 ausdenken. Sonst ein Bild-Platzhalter: ![Beschreibung]()
- Keine Bilder aus dem Internet.
- Innerhalb eines ###-Abschnitts (Aufgabe, Quiz, Lückentext, Zuordnen …) keine Bild-Zeilen und keine Infokästen: Sie beenden den Abschnitt. Bilder und Kästen gehören davor oder dahinter (bei Aufgaben stattdessen „Bild: anhang:name“). Normaler Text nach einem Abschnitt steht nach einer Leerzeile.
- Im Lückentext ist JEDE [[Lücke]] eine Antwort, die Schüler einsetzen müssen – Arbeitsanweisungen ohne Lücken als normalen Text vor den Abschnitt schreiben.

AUSSEHEN – den Lehrkräften und Schülern ist ein ansprechendes Aussehen wichtig
- Verbindlich ist nur, was in den REGELN und im Format unten steht (welche Elemente in welchem Format) – sonst wird die Prüfung nicht korrekt eingelesen.
- Darüber hinaus hast du bei der Gestaltung FREIHEIT und sollst sie nutzen: passende Farben und Schrift, ein ruhiges Kopfbild und klare, sachliche Abbildungen (SVG) – in einer Prüfung aber keine Figuren, Infokästen oder Geschichten, die ablenken oder etwas verraten – passend zum Thema und zum Alter.
- Farbe: Wähle die Farbpalette, die am besten zum Thema passt, und schreibe sie im Kopf als „Farbe: …“ (möglich: Pastell, Meer, Wald, Sonnenuntergang, Lavendel, Bonbon, Papier, Schiefer, Retro-Arcade, Nacht, Tafel, Terminal).
- Schrift: Wähle die passende Schrift (Pixel, schlicht, elegant oder Handwriting) und schreibe sie im Kopf als „Schrift: …“.
- LESBAR IN HELL UND DUNKEL: Je nach Gerät erscheint die Prüfung im hellen ODER im dunklen Modus. Alles, was du selbst färbst – SVG-Grafiken im Anhang, Kopfbild, HTML in eigenen Widgets –, muss in BEIDEN Modi gut lesbar sein: Schrift und Linien in SVGs immer auf einer eigenen, deckenden Fläche (z. B. ein helles Rechteck dahinter und dunkle Schrift darauf) oder in mittleren, kräftigen Farben, die auf Weiß und auf Fast-Schwarz wirken – nie hellgrau, weiß oder schwarz auf durchsichtigem Grund; Kontrast mindestens 4,5 : 1 zur eigenen Fläche; in HTML-Widgets Farben für den dunklen Modus mit @media (prefers-color-scheme: dark) anpassen oder einen eigenen Hintergrund setzen. PRÜFE am Ende jedes Bild in Gedanken einmal auf weißem und einmal auf fast schwarzem Grund und bessere nach, was verschwindet.

FORMAT (pathfinder-Text):
# Titel des Lernpfads
Untertitel: kurze Unterzeile
Kopfzeile: Fach · 7. Klasse    (optional: kleine Zeile über dem Titel)
Art: Lernpfad            (oder: Challenge, Prüfung)
Farbe: Pastell | Meer | Wald | Sonnenuntergang | Lavendel | Bonbon | Papier | Schiefer | Retro-Arcade | Nacht | Tafel | Terminal
Schrift: Pixel | schlicht | elegant | Handwriting
Stationen: eckig | rund | skizziert   (optional: Form der Stationsnummern)
Bausteine: leicht rund, Schatten     (optional, kombinierbar: Ecken eckig | leicht rund | rund · Rahmen ohne Rahmen | dünn | kräftig | Schatten | Pixel · Fläche Fläche | durchsichtig | getönt)
Knöpfe: Pille, gefüllt               (optional: Form eckig | rund | Pille · Stil gefüllt | umrandet | Pixel)
Kopfbild: anhang:logo          (optional, Bild aus dem Anhang)
Kopfbild-Art: klein | groß | Hintergrund | kein
Titel-Animation: tippen | einblenden | glitch | leuchten   (optional, ebenso Untertitel-Animation)

Aufdecken: schrittweise        (optional, nicht in Prüfungen: in allen Stationen erscheint der nächste Baustein erst, wenn die Aufgabe davor gelöst ist)

## Station: Titel der Station | kurze Unterzeile
## Station: Titel | Unterzeile {ausgeblendet}   (ganze Station ausgeblendet: Schüler sehen sie nicht, sie zählt nicht – die übrigen werden neu durchnummeriert)
Animation: einblenden          (optional, direkt nach der Stationszeile: Animation des Stationstitels)
Aufdecken: schrittweise        (optional, direkt nach der Stationszeile: nur in dieser Station Schritt für Schritt aufdecken)
Stations-Deko: anhang:ranke | rechts   (optional, nicht in Prüfungen und Befragungen: Schmuck im schmalen Streifen neben der Station – rechts oder links)
Normaler Text. Leerzeile = neuer Absatz. **fett**, *kursiv*, `Code`, Listen mit „- “.
Sparsam hervorheben: [Text]{rot} (auch orange, grün, blau, lila, grau), [Text]{markiert} (auch markiert-grün, -blau, -rosa), [Text]{groß} (auch klein, sehr-groß), [Text]{unterstrichen} – kombinierbar: [Text]{rot groß}.
Indizes und Hochzahlen: v_A, v_{Anfang}, m/s^2, 10^{-3}   (ein Zeichen ohne Klammern, mehrere IMMER in { }: v_{Anfang}, E_{kin}, nicht v_Anfang)
Formeln (LaTeX): $v = \frac{\Delta s}{\Delta t}$ im Text, $$F = m \cdot a$$ als eigene, zentrierte Zeile.
  Befehle: \frac{Zähler}{Nenner}, \sqrt{x}, \sqrt[3]{x}, x^{2}, x_{1}, \cdot, \times, \pm, \approx, \neq, \le, \ge, \Rightarrow, \to,
  griechische Buchstaben (\alpha, \Delta, \varphi, \Omega …), \vec{v}, \overline{AB}, \text{m/s}, 30^\circ, \infty, \sum_{i=1}^{n}, \int_a^b, \lim_{x \to 0}, \left( … \right), \mathbb{R}, \sin.
[Überschrift 1] Zwischenüberschrift   (auch [Überschrift 2] und [Überschrift 3]: kleinere Überschriften innerhalb einer Station)

[Merke] Wichtiger Merksatz.          (auch: [Tipp], [Achtung], [Begriff: Wort], [Regel], [Abschluss])
[Figur: Aha] Eine Figur sagt etwas.  (Figuren: Nachdenken, Aha, Achtung – davor optional „Smiley“ oder „Pixel“ für einen anderen Stil – und Ente, eine Pixel-Ente namens „Debbie Debug“)
[Figur: Ente | Quak] Eine eingebaute Figur mit eigenem Namen (nach „|“) – nutze den Namen dann auch im Text.
[Figur: anhang:roboter | Robo] Eigene Figur mit Bild aus dem Anhang und Namen.
{ausgeblendet}           (eigene Zeile vor einem Baustein: Schüler sehen ihn nicht, er zählt nicht)
Deko: anhang:kabel | rechts   (eigene Zeile vor einem Baustein, nicht in Prüfungen und Befragungen: Schmuck im schmalen Streifen neben diesem Baustein)
{tippen} Text mit Animation (vor einem Absatz oder Infokasten: {tippen}, {einblenden}, {glitch}, {leuchten})

![Bildunterschrift](anhang:diagramm)        Bild aus dem Anhang (mit „| klein“ nach der Unterschrift kleiner)

### Aufgabe: Titel
Auftrag für die Schüler.
Antwort: 12,60          (optional: genaue Antwort → wird automatisch geprüft; Zahl oder kurzes Wort)
Eingabe: Bruch          (optional zu „Antwort: 2/3“: zwei Felder – Zähler, Bruchstrich, Nenner; geprüft wird genau diese Form, 4/6 ist also nicht 2/3)
Tipp: erster Tipp       (beliebig viele Tipp-Zeilen, vom kleinen zum großen Tipp)
Lösung: Musterlösung
Bild: anhang:skizze     (optional: Bild zur Aufgabe, klein; „Bild: anhang:skizze | groß“ = ganze Breite)
                        („Tipp (verborgen):“ bzw. „Lösung (verborgen):“ = nur für die Lehrkraft, Schüler sehen sie nicht)
XP: 20

### Quiz
Lies den **Text** und kreuze an.   (optional: Text vor der ersten Frage = Einführungstext, mit Formatierung und $Formeln$)
? Frage
[x] richtige Antwort // Rückmeldung (optional)
[ ] falsche Antwort // warum falsch
? zweite Frage …
Mischen: nein           (optional, bei Quiz, Lückentext mit Wortbank, Zuordnen, Sortieren, Reihenfolge, Satzpuzzle: Standard ist,
                         dass jedes Kind Fragen, Antworten, Karten und Teile in eigener Reihenfolge sieht – „nein“ = für alle gleich,
                         z. B. wenn Fragen aufeinander aufbauen; im Kopf „Mischen: nein“ gilt für den ganzen Pfad)

### Lückentext: Titel
Einführung: **Ergänze** die Lücken.   (optional: Einführungstext über dem Lückentext, z. B. der Arbeitsauftrag)
Satz mit [[Lücke]] und [[Antwort|andere erlaubte Antwort]].
$\Delta t = \frac{[[\Delta s]]}{[[v]]}$   (optional: Lücken mitten in einer Formel – die Antwort ist dann selbst LaTeX)
Ableitung: $f'(x) =$ [[$3x^{2}$]]   (optional: Begriff als Formel – $…$ innerhalb der Lücke)
Wortbank: ja            (optional: Begriffe zum Ziehen; Formel-Begriffe erscheinen als Formel)
Extra: Ablenker, $x^{3}$   (optional: falsche Begriffe in der Wortbank, auch als Formel $…$)
Hefteintrag: ja         (optional: gestaltet wie eine Heftseite mit dem Titel als Überschrift – gut für einen Screenshot ins Heft;
                         statt „ja“ auch Hintergrund und Schrift, z. B. „kariert, Handschrift“: liniert | kariert | ohne Linien, Pixel | Standard | Elegant | Handschrift)
Frei: ja                (optional, z. B. für eine Hypothese: jede Wahl zählt; die Wortbank zeigt alle Möglichkeiten aus [[a|b|c]])

### Beschriften: Titel     (Bild beschriften: Begriffe auf Felder in einem Bild ziehen)
Bild: anhang:name       (Pflicht: SVG im Anhang oder eingebettetes Bild – ohne die gesuchten Beschriftungen)
Ziehe die Begriffe an die richtige Stelle.   (optional: Arbeitsauftrag)
- Begriff @ 30% 20%                 (je Feld eine Zeile: Mittelpunkt des Feldes in Prozent von Breite und Höhe des Bildes)
- Begriff|andere Schreibweise @ 70% 15% -> 55% 40%   (optional „-> x% y%“: das Feld zeigt mit einer Linie auf diese Stelle)
- $F_G$ @ 50% 85%                   (Begriffe auch als Formel)
Extra: Ablenker, Ablenker   (optional: falsche Begriffe)
Wortbank: nein          (optional: Schüler tippen die Begriffe selbst ein, statt sie zu ziehen)

### Zuordnen: Ordne zu
Ordne jeder **Größe** ihre Einheit zu.   (optional: Text vor den Paaren = Arbeitsauftrag, mit Formatierung und $Formeln$)
Begriff -> Erklärung
Begriff -> Erklärung

### Markieren: Markiere alle Verben im simple past.
Yesterday I {{went}} to the park and {{played}} football. It is sunny today.
                        (die richtigen Wörter in {{…}}; Schüler tippen sie im Text an – mehrere Wörter: {{has been}})

### Sortieren: Sortiere die Wörter.
regular verbs: play, watch, visit
irregular verbs: go, see, buy
                        (je Zeile eine Gruppe „Gruppe: Begriff, Begriff“; Schüler sehen alle Begriffe gemischt)

### Satzpuzzle: Bring die Wörter in die richtige Reihenfolge.
I / have / never / been / to London
Auch richtig: never / have / I / been / to London   (optional: weitere korrekte Reihenfolgen mit denselben Teilen; Satzanfang klein, ohne Schlusspunkt – pathfinder schreibt ihn groß)

### Reihenfolge: Bring die Geschichte in die richtige Reihenfolge.
- Tom woke up early.
- He had breakfast.
- Then he went to school.
                        (je Zeile ein Abschnitt oder eine Dialogzeile, in der richtigen Reihenfolge – Schüler sehen sie gemischt)

### Freitext: Titel       (in Prüfungen; in Challenges ohne XP: offene Antwort, die die Lehrkraft ansieht bzw. bewertet)
Aufgabenstellung.
Erwartung: erster Teilaspekt der erwarteten Antwort (2)   (Erwartungshorizont, Zahl in Klammern = Punkte)
Erwartung: zweiter Teilaspekt (1)
Zeilen: 6               (optional: Höhe des Antwortfelds)

### Handschrift: Titel     (in Prüfungen; in Challenges ohne XP: Lösung auf Papier oder in der Notiz-App – die Schüler fotografieren sie bzw. machen ein Bildschirmfoto, probe macht daraus ein Schwarz-Weiß-Bild)
Aufgabenstellung (eine kleine Aufgabe: Rechnung, Skizze, Diagramm).
Erwartung: Teilaspekt (2)   (Erwartungshorizont wie beim Freitext, die Lehrkraft bewertet)
Lösung: $F = m \cdot a = 2\,\text{kg} \cdot 3\,\text{m/s}^2 = 6\,\text{N}$   (Musterlösung, auch mehrere Zeilen; Formeln in LaTeX zwischen $…$ – sehen die Schüler nie, nur Lehrkraft, Respizienz und Ergebnisseite)

### JPad: Titel         (nur in Prüfungen: Programmieraufgabe, die Schüler in JPad bearbeiten)
Arbeitsauftrag.
Ausgabe: Start in 3 2 1  (optional: was das Programm ausgeben soll; mehrzeilig als ```text ausgabe … ```; mehrere Ausgabe-Zeilen = Lösungsalternativen, jede zählt als richtig)
Vergleich: enthält | tolerant | gleich   (Standard: enthält – wörtlich, nur Leerzeichen und Zeilenumbrüche zählen nicht; tolerant: auch Groß/Klein und Satzzeichen egal, Zahlen gerundet auf die Nachkommastellen der Ausgabe)
Muss: while              (optional, mehrfach: muss im Code vorkommen)
Erwartung: Teilaspekt (2)   (optional: Erwartungshorizont – dann bewertet die Lehrkraft, die Prüfungen oben sind nur Hinweise)
Projekt: Rakete          (optional: JPad-Aufgaben mit demselben Projekt bauen aufeinander auf – jede startet mit einer Kopie des Codes der Aufgabe davor und wird mit ihrem eigenen Stand bewertet; Startcode nur bei der ersten)
```java start Rakete
Startcode (optional, je Datei ein Block; Name nach „start“, sonst Klassenname bzw. Hauptprogramm)
```
```java lösung
Musterlösung (nur für die Lehrkraft)
```
Punkte: 6               (ohne Erwartungshorizont: Punkte × Anteil erfüllter Prüfungen)

Punkte: 2               (in jeder Aufgabe, jedem Quiz, Lückentext, Zuordnen, Markieren, Sortieren, Satzpuzzle, jeder Reihenfolge oder JPad-Aufgabe: Punkte für diese Aufgabe)
Teilpunkte (optional): „(1 P)“ hinter einem Teil – „? Frage (1 P)“, „links -> rechts (0,5 P)“, „[[Antwort]] (1 P)“, „{{Wort}} (1 P)“,
                        „Gruppe: Begriff (1 P), Begriff“, „- Abschnitt (1 P)“, „Teil (0,5 P) / Teil / Teil“; Teile ohne Angabe teilen sich den Rest
Abzug: 0,5              (Markieren mit Teilpunkten: Punkte je falscher Markierung, Standard 0,5)

### Aufdecken: Mehr erfahren
Text, der erst nach Antippen erscheint.

### Widget: Experiment     (Lernpfad: Schritt für Schritt Hypothese → Experiment → Auswertung → Schlussfolgerung mit Rückmeldung;
                          Prüfung: alles auf einmal ohne Rückmeldung – bewertet werden die Messreihe und die Auswertung, keine Schlussfolgerung)
Frage: Wie hängt Δv von der Kraft ab?
Hypothese: Wenn stärker geschoben wird, dann [[wird Δv größer|wird Δv kleiner|bleibt Δv gleich]].
                        (jede Wahl zählt; die erste Möglichkeit ist das, was die Messung zeigt – sie wird nach dem Messen verglichen)
Größe: Kraft F in N = Isaac 30, Anne 60, Vater 90      (Name, Symbol, Einheit = Werte zum Auswählen, gern mit Namen)
Größe: Masse m in kg = 30 (leer), 60 (1 Sack) | fest   („| fest“: bleibt in dieser Messreihe gleich – faire Messreihe)
Größe: Einwirkungsdauer Δt in s = 1, 2, 3 | fest
Untersuche: F            (optional: Symbol der untersuchten Größe; sonst die erste Größe ohne „| fest“)
Ergebnis: Zusatzgeschwindigkeit Δv in m/s = F · Δt / m   (Rechenvorschrift mit den Symbolen, + − · / und Klammern)
Animation: Wagen        (optional: Wagen wird angeschoben – braucht Größen in N, kg und s; ohne: Messanzeige)
Auswertung: Je größer die Kraft, desto [[größer]] ist Δv.   (Lückentext nach dem Messen, mehrere Zeilen möglich)
Extra: kleiner, halb    (Ablenker für die Auswertung)
Schlussfolgerung: Δv ist proportional zur Kraft.   (erscheint am Ende als Merksatz)
XP: 30

### Widget: HTML | Titel    (nicht in Prüfungen; eigene kleine Web-App, läuft geschützt in einem Rahmen und passt ihre Höhe selbst an)
Erledigt: ja            (optional: zählt als Aufgabe – das HTML ruft pfDone() auf, wenn die Schüler fertig sind)
                        (Eingaben in Feldern – input, textarea, select – merkt pathfinder selbst und trägt sie beim Neuladen wieder ein,
                         danach kommen „input“/„change“; eigenen Zustand speichert pfSave(objekt), zurück kommt er mit dem Ereignis „pfstate“ als event.detail)
```html
<button onclick="pfDone()">Fertig</button>
```

### UML: Klassenname
- attribut: Typ
+ methode()

```java
Programmcode (Sprache nach den drei Backticks)
```
(```java ohne-knopf: Code nur zum Anschauen, ohne Knopf zum Übernehmen – z. B. wenn er schon im Projekt steht oder eine Aufgabe verraten würde)

| Kopf | Kopf |
| --- | --- |
| Zelle | Zelle |


## Anhang               (immer ganz am Ende, im selben Textblock: Bilder, auf die oben mit anhang:name verwiesen wird)
diagramm: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160">
  …  (SVG darf über mehrere Zeilen gehen, endet mit </svg>)
</svg>
foto: data:image/png;base64,iVBORw0KGgo…
````

## App-Aufgaben (probe-Apps)

In Prüfungen sind auch **App-Aufgaben** mit probe-Apps möglich – nur mit Apps, die einen **Prüfungsmodus** haben
(eingebaut: Zellaufbau, Textwerkstatt, Quellen-Werkbank, Mathe-Skillbox, Chemie-Toolbox, Texte & Folien, Inspector Music;
für Informatik FlowPad, QPad, HyperPad und wEOS; eigene Apps nach dem probe-Check). Die App öffnet sich
bildschirmfüllend mit „‹ Zurück zur Prüfung“ und zeigt in der Prüfung keine Rückmeldung.

````text
### App-Aufgabe: Formel umstellen
Stelle die Formel nach t um.
App: skillbox
```vorlage
umstellen: v = s / t
nach: t
```
Prüfung: gelöst; fehler: 1
Punkte: 2
````

- `App:` Kennung oder Name der App (z. B. `skillbox`, `zellaufbau`, `textwerkstatt`, `quellenwerkbank` oder der Name einer eigenen App).
- `vorlage`: was die App lädt – sehen die Schüler, also **keine Lösungen** hineinschreiben. `Prüfung:`: Bedingung im Format der App –
  bleibt bei der Lehrkraft und darf Lösungen enthalten. Die Formate stehen im Steckbrief der App (probe → Unterricht → probe-Apps);
  wählt man im KI-Dialog von probe die App, stehen sie im Prompt.
- Keine `Ereignis:`-, `Tipp:`-, `Lösung:`- oder `XP:`-Zeilen; optional `Erwartung: Teilaspekt (Punkte)` für eine Bewertung von Hand.
- Die Lehrkraft sieht die Prüfung im Editor mit **„✓ Lösung“** (neben „Vorschau“) so, wie die Schüler sie sehen – alle Aufgaben richtig
  ausgefüllt, darunter Erwartungen, Musterlösungen und die `Prüfung:` der App-Aufgaben.

**Informatik-Apps (eigene Adresse, Prüfungsmodus):** `Prüfung:` hat jeweils eine oder mehrere Bedingungen, verbunden mit „ && “ –
Teilpunkte = Anteil erfüllter Bedingungen.

- **FlowPad** (`App: flowpad`, Tabellenkalkulation und Datenflussdiagramme). Vorlage: `Tabelle: Name`, die Tabelle ab A1 als Zeilen
  „| Kopf | Kopf |“ bzw. „| Wert | 0,9 | |“ (leere Zellen leer lassen) und/oder einzelne Zellen „B6: 10%“, optional
  „Format: B2:B4 eur; B6 pct“ (eur, pct, d1, d2, int), „Stil: A1:E1 kopf; B6 eingabe“, „Breite: A 110“, „Bearbeitbar: D2:E4“; dazu
  „Zelle: D2“, „Modus: formel | diagramm“, „Diagramm: leer“ (Diagramm bauen) oder „Diagramm: =Formel“ (fertiges Diagramm zum Lesen).
  Prüfung: „D2: =B2*C2“ – D2 rechnet wie die Musterformel (Formel oder Diagramm; mit vielen Testwerten, jede gleichwertige Formel zählt,
  abgetippte Ergebnisse nicht); „(formel)“ dahinter: nur die Formel in der Zelle, „(diagramm)“: nur ein Diagramm in Schulnotation.
  Beispiel: `Prüfung: D2: =B2*C2 (formel) && E2: =D2-D2*B6 (diagramm)`
- **QPad** (`App: qpad`, SQL). Vorlage: erste Zeile „Datenbank: name“ (pausenkiosk, chinook, terra, world1, schule1, benutzer_buch oder
  „leer“), danach optional SQL als Anfang (nie die Lösung). Prüfung: eine SELECT-Abfrage (die zuletzt ausgeführte Abfrage muss dasselbe
  Ergebnis liefern; Zeilenreihenfolge nur mit order by), „daten: SELECT … [=> Wert]“ (für insert/update/delete/create), „muss: Wort“.
- **HyperPad** (`App: hyperpad`, HTML/CSS). Vorlage: Startdateien, je Datei eine Zeile „--- index.html“ bzw. „--- style.css“ und ihr
  Inhalt (nur Gerüst). Prüfung: „element: ul > li >= 3“, „text: …“, „stil: h1 color = darkred“, „link: seite2.html“, „datei: style.css“, „fehlerfrei“.
- **wEOS** (`App: weos`, EOS). Vorlage: Startprogramm (nie die Lösung). Prüfung: „fehlerfrei“, „objekte: KREIS >= 3“,
  „objekt: RECHTECK füllfarbe = rot, breite = 100“, „variable: n = 5“, „code: wiederhole“.

## Bewertung in probe

probe bewertet nach der Abgabe; die Schüler bekommen während der Prüfung keine Rückmeldung.

| Aufgabenart | automatisch bewertet nach |
| --- | --- |
| Quiz | je Frage richtig/falsch |
| Lückentext | je Lücke; ohne Wortbank tolerant (Groß/Klein egal, Alternativen mit `\|`); bei `[[a]] = [[b]]` zählt auch die vertauschte Reihenfolge |
| Zuordnen | je Paar |
| Aufgabe mit `Antwort:` | richtig/falsch (Zahl oder Wort, Alternativen mit `\|`) |
| Markieren | je Zielwort; jedes fälschlich markierte Wort zählt als zusätzlicher Fehler |
| Sortieren | je Begriff |
| Satzpuzzle, Reihenfolge | je Teil an richtiger Stelle (längste richtige Teilfolge), beste der erlaubten Lösungen |
| Freitext | von der Lehrkraft, mit Erwartungshorizont |
| Handschrift | von der Lehrkraft am Foto der Lösung, mit Erwartungshorizont |
| JPad | ohne `Erwartung:` automatisch je Prüfung (Ausgabe des letzten Programmlaufs, jeder `Muss:`-Code); mit `Erwartung:` von der Lehrkraft – die Prüfungen sind dann nur Hinweise |
| App-Aufgabe (probe-App) | nach der Abgabe bei der Lehrkraft: die App wertet ihre `Prüfung:` am Stand der Schülerin aus (Anteil 0–100 % → Teilpunkte); mit `Erwartung:` bewertet die Lehrkraft, die Prüfung der App ist nur ein Vorschlag |
| Experiment | je Teil: verschiedene Werte für die untersuchte Größe, faire Messreihe (nur diese Größe verändert), jede Auswertungslücke; die Hypothese wird nur festgehalten |

**Teilpunkte:** Ohne Angabe Punkte der Aufgabe × Anteil richtiger Teile, auf halbe Punkte abgerundet.
Mit Angaben „(x P)“ hinter den Teilen (Fragen, Lücken, Paare, Markier-Gruppen, Sortier-Begriffe, Reihenfolge-/Satzpuzzle-Teile) bringt jeder
richtige Teil genau seine Punkte; Teile ohne Angabe teilen sich den Rest gleichmäßig. Beim Markieren mit Teilpunkten kostet jede falsche
Markierung `Abzug:` Punkte (Standard 0,5), nie unter 0. Die Schüler sehen nur die Punkte der ganzen Aufgabe.
Die Lehrkraft kann nachträglich weitere Antworten akzeptieren, Punkte überschreiben oder Aufgaben streichen.
**Notenschlüssel** (Standard, anpassbar): ab 20 % Note 5, 40 % Note 4, 55 % Note 3, 70 % Note 2, 85 % Note 1.

## probe kurz erklärt

- **Was:** Prüfungsplattform für iPads im Klassenzimmer (probe.pandapy.de, Repo alphabrumm/probe), PHP + SQLite auf Webspace.
  Prüfungen entstehen im eingebetteten pathfinder (nur Format „Prüfung“). Schüler brauchen kein Konto (QR-Code + Einlass-PIN).
- **Rollen:** Admin (Konten, Fachschaften, Schuljahresende), Fachleitung (Respizienz), Lehrkraft.
- **Prüfungsarten:** Schulaufgabe, Kurzarbeit, AKL, Übungsprüfung.
- **Durchführung:** Live-Liste, Zeit verlängern, automatische Abgabe, Schließen; nach dem Schließen keine Nachreichung übers Netz,
  bei Netzausfall Notfall-Abgabe per Datei (AirDrop an die Lehrkraft).
- **Datenschutz:** Alles wird im Browser verschlüsselt (WebCrypto, ECDH P-256 je Lehrkraft). Schüler-Geräte bekommen nur eine
  Fassung **ohne Lösungen**; Lösungen, Antworten und Klassenliste liegen nur verschlüsselt auf dem Server.
- **Auswertung:** Notenschlüssel per Regler, Freitext bewerten, Ergebnisseiten mit Ergebniscode, Prüfungsprotokoll (PDF).
- **Respizienz:** Lehrkraft reicht bei der Fachleitung ein (für sie verschlüsselt) → Rückfrage ⇄ erneut eingereicht → abgezeichnet;
  Archiv-Export verschlüsselt für Fachleitung, Admins und optional eine Passphrase.

## Pflege

Wer am Prüfungsformat etwas ändert (neue Aufgabenart, Regeln im Prompt, Bewertung), führt danach `node tools/doku.mjs` aus,
committet die erzeugten Dateien und aktualisiert den Skill „probe-pruefung“ in Claude.
