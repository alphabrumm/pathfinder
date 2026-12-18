/* Operatoren (Arbeitsaufträge wie „Berechne“, „Begründe“, „Ordne … zu“) – ein Katalog für pathfinder und probe.
 *  - pathfinder hebt Operatoren in Aufgabentexten und Einführungstexten für Schüler fett hervor: boldOps(root) – Titel nie
 *  - probe erklärt sie in Prüfungen der Jgst. 5–7 im Baustein „Pfadi sagt“: findOps(text, fach)
 * Erkannt werden die Du-Form („Berechne“), die Sie-Form am Wortanfang groß („Berechnen Sie“) und trennbare Verben nur
 * mit ihrem Teil im selben Satz („Ordne … zu“). Plural-Formen („berechnet“) sind zu oft Partizipien und zählen nicht.
 * Reine Funktionen ohne Abhängigkeiten – im exportierten Lernpfad steckt die Datei als <script id="pf-ops">. */

/** [Anzeige, Du-Formen, Sie-Formen (Infinitiv), Partikel oder '', Erklärung, { Fach-Stichwort: eigene Erklärung }, nur am Satzanfang] */
export const OPS = [
  ['Nenne', 'nenne', 'nennen', '', 'Zähle auf, ohne zu erklären – Stichworte reichen.'],
  ['Gib an', 'gib', 'geben', 'an', 'Schreib das Gesuchte kurz hin, ohne Begründung.'],
  ['Notiere', 'notiere', 'notieren', '', 'Schreib es kurz auf – Stichworte reichen.'],
  ['Beschreibe', 'beschreibe', 'beschreiben', '', 'Sag genau und geordnet in eigenen Worten, was du siehst oder was passiert – noch ohne zu erklären, warum.',
    { physik: 'Sag genau in eigenen Worten, was du siehst oder beobachtest – noch ohne zu erklären, warum.', chemie: 'Sag genau in eigenen Worten, was du siehst oder beobachtest – noch ohne zu erklären, warum.' }],
  ['Erkläre', 'erkläre', 'erklären', '', 'Mach verständlich, wie oder warum etwas so ist – mit Regeln, Gesetzen oder Ursachen.'],
  ['Erläutere', 'erläutere', 'erläutern', '', 'Erkläre ausführlich und mit einem Beispiel.'],
  ['Begründe', 'begründe', 'begründen', '', 'Schreib, warum etwas so ist oder stimmt – mit „weil …“.'],
  ['Vergleiche', 'vergleiche', 'vergleichen', '', 'Stell Gemeinsamkeiten und Unterschiede gegenüber.'],
  ['Berechne', 'berechne', 'berechnen', '', 'Rechne mit einem Rechenweg, den man nachvollziehen kann, und schreib das Ergebnis mit Einheit.',
    { mathe: 'Rechne mit einem Rechenweg, den man nachvollziehen kann, und schreib das Ergebnis deutlich hin.' }],
  ['Bestimme', 'bestimme', 'bestimmen', '', 'Finde das Ergebnis auf einem Weg deiner Wahl (rechnen, ablesen, zeichnen) und schreib den Weg auf.'],
  ['Ermittle', 'ermittle', 'ermitteln', '', 'Finde das Ergebnis auf einem Weg deiner Wahl und schreib den Weg auf.'],
  ['Löse', 'löse', 'lösen', '', 'Finde die Lösung und schreib den Lösungsweg auf.'],
  ['Schätze', 'schätze', 'schätzen', '', 'Gib einen ungefähren Wert an, ohne genau zu rechnen.'],
  ['Überprüfe', 'überprüfe|prüfe', 'überprüfen|prüfen', '', 'Schau nach, ob etwas stimmt, und schreib auf, wie du das herausgefunden hast.'],
  ['Zeige', 'zeige', 'zeigen', '', 'Weise mit einer Rechnung oder Begründung nach, dass etwas stimmt.'],
  ['Beweise', 'beweise', 'beweisen', '', 'Zeig mit logischen Schritten, dass eine Aussage immer stimmt.', null, true],
  ['Leite her', 'leite', 'leiten', 'her', 'Zeig Schritt für Schritt, wie man aus bekannten Gesetzen zu einem Ergebnis kommt.'],
  ['Wende an', 'wende', 'wenden', 'an', 'Benutze eine Regel oder ein Verfahren in der neuen Aufgabe.'],
  ['Zeichne', 'zeichne', 'zeichnen', '', 'Zeichne sauber und genau, gerade Linien mit Lineal oder Geodreieck.'],
  ['Skizziere', 'skizziere', 'skizzieren', '', 'Zeichne nur das Wichtigste, vereinfacht und übersichtlich.'],
  ['Konstruiere', 'konstruiere', 'konstruieren', '', 'Zeichne ganz genau mit Zirkel und Geodreieck, Schritt für Schritt.'],
  ['Beschrifte', 'beschrifte', 'beschriften', '', 'Schreib die passenden Fachbegriffe an die Teile der Abbildung.'],
  ['Kennzeichne', 'kennzeichne', 'kennzeichnen', '', 'Mach die gesuchten Stellen deutlich sichtbar, z. B. durch Markieren oder Beschriften.'],
  ['Erstelle', 'erstelle', 'erstellen', '', 'Fertige etwas Geordnetes an, z. B. eine Tabelle, ein Diagramm oder eine Übersicht.'],
  ['Ordne zu', 'ordne', 'ordnen', 'zu', 'Bring zusammen, was zusammengehört.'],
  ['Verbinde', 'verbinde', 'verbinden', '', 'Zieh Linien zwischen dem, was zusammengehört.'],
  ['Kreuze an', 'kreuze', 'kreuzen', 'an', 'Mach ein Kreuz bei der richtigen Antwort.'],
  ['Ergänze', 'ergänze|vervollständige', 'ergänzen|vervollständigen', '', 'Füll die Lücken oder fehlenden Teile passend aus.'],
  ['Stelle dar', 'stelle|stell', 'stellen', 'dar', 'Zeig einen Zusammenhang geordnet, z. B. als Text, Tabelle, Skizze oder Diagramm.'],
  ['Werte aus', 'werte', 'werten', 'aus', 'Lies aus Messwerten, Tabelle oder Diagramm heraus, was sie zeigen, und fasse es zusammen.'],
  ['Führe durch', 'führe', 'führen', 'durch', 'Mach den Versuch nach Anleitung und halte fest, was passiert.'],
  ['Fasse zusammen', 'fasse|fass', 'fassen', 'zusammen', 'Gib das Wichtigste kurz und in eigenen Worten wieder.'],
  ['Arbeite heraus', 'arbeite', 'arbeiten', 'heraus', 'Such im Material die passenden Aussagen und gib sie in eigenen Worten wieder.'],
  ['Ordne ein', 'ordne', 'ordnen', 'ein', 'Zeig, wohin etwas gehört, z. B. in eine Zeit oder einen größeren Zusammenhang.'],
  ['Belege', 'belege', 'belegen', '', 'Zeig mit einer Textstelle (Zeile) oder einem Beispiel, dass deine Aussage stimmt.', null, true],
  ['Zitiere', 'zitiere', 'zitieren', '', 'Schreib die Textstelle wörtlich ab – in Anführungszeichen und mit Zeilenangabe.'],
  ['Untersuche', 'untersuche', 'untersuchen', '', 'Schau genau nach, worauf die Aufgabe dich hinweist, und schreib auf, was du findest.'],
  ['Analysiere', 'analysiere', 'analysieren', '', 'Untersuche etwas genau nach bestimmten Gesichtspunkten und stell die Ergebnisse geordnet dar.'],
  ['Charakterisiere', 'charakterisiere', 'charakterisieren', '', 'Beschreibe die typischen Eigenschaften einer Person oder Sache und belege sie.'],
  ['Deute', 'deute', 'deuten', '', 'Erkläre, was etwas bedeutet.'],
  ['Interpretiere', 'interpretiere', 'interpretieren', '', 'Erkläre, was etwas bedeutet, und begründe deine Deutung mit dem Material.'],
  ['Diskutiere', 'diskutiere', 'diskutieren', '', 'Wäge Argumente dafür und dagegen ab und komm zu einem begründeten Ergebnis.'],
  ['Erörtere', 'erörtere', 'erörtern', '', 'Wäge das Für und Wider gründlich ab und zieh ein begründetes Fazit.'],
  ['Beurteile', 'beurteile', 'beurteilen', '', 'Prüfe eine Aussage und sag mit Gründen, ob sie stimmt.'],
  ['Bewerte', 'bewerte', 'bewerten', '', 'Sag deine eigene Meinung und begründe sie.'],
  ['Nimm Stellung', 'nimm', 'nehmen', 'stellung', 'Sag deine Meinung und begründe sie.'],
  ['Gestalte', 'gestalte', 'gestalten', '', 'Schreib oder entwirf etwas Eigenes nach den Vorgaben der Aufgabe.'],
  ['Entwirf', 'entwirf|entwerfe', 'entwerfen', '', 'Plane etwas Neues und stell es in Grundzügen dar.'],
  ['Entwickle', 'entwickle', 'entwickeln', '', 'Erarbeite Schritt für Schritt eine eigene Lösung oder Idee.'],
  ['Verfasse', 'verfasse', 'verfassen', '', 'Schreib einen eigenen Text nach den Vorgaben der Aufgabe.'],
  ['Formuliere', 'formuliere', 'formulieren', '', 'Schreib es in eigenen Worten als ganzen Satz.'],
  ['Beantworte', 'beantworte', 'beantworten', '', 'Antworte auf die Frage, am besten in ganzen Sätzen.'],
  ['Übersetze', 'übersetze', 'übersetzen', '', 'Gib den Text genau und in gutem Deutsch wieder.'],
  ['Markiere', 'markiere|unterstreiche', 'markieren|unterstreichen', '', 'Heb die passenden Stellen deutlich hervor.'],
].map(([name, du, sie, part, txt, fx, start]) => ({ name, du: du.split('|'), sie: sie.split('|'), part, txt, fx: fx || null, start: !!start }));

// \b kennt in JavaScript keine Umlaute („übersetze“) – Wortgrenzen über Buchstaben-Klassen
const L0 = '(?<![\\p{L}\\d])', L1 = '(?![\\p{L}\\d])', START = '(?<=^|[.!?:;]\\s*|\\n\\s*|^\\s*\\d+[.)]\\s*)';
const PART = o => new RegExp(`^[^.!?]*?${L0}${o.part}${L1}`, 'iu');
let RX = null;
/** je Operator zwei Muster: Du-Form (groß/klein egal) und Sie-Form (nur „Berechnen Sie“, nicht „… nennen sie“) */
const rx = () => RX || (RX = OPS.map(o => ({ o, pr: o.part ? PART(o) : null, res: [
  new RegExp(`${o.start ? START : L0}(?:${o.du.join('|')})${L1}`, 'giu'),
  new RegExp(`${o.start ? START : L0}(?:${o.sie.map(x => x[0].toUpperCase() + x.slice(1)).join('|')})\\s+Sie${L1}`, 'gu')] })));
const each = (re, t, fn) => { re.lastIndex = 0; let m; while ((m = re.exec(t))) if (fn(m) === false) break; };

/** Operatoren in einem Text (ohne HTML), in der Reihenfolge des ersten Auftretens; fach wählt Fach-Varianten der Erklärung */
export function findOps(text, fach = '') {
  const t = String(text || ''), f = String(fach).toLowerCase(), out = [];
  for (const { o, res, pr } of rx()) {
    let at = -1;
    for (const re of res) each(re, t, m => { if (!pr || pr.test(t.slice(m.index + m[0].length))) { if (at < 0 || m.index < at) at = m.index; return false; } });
    if (at < 0) continue;
    const eigen = o.fx && Object.entries(o.fx).find(([k]) => f.includes(k) || (k === 'mathe' && f.includes('mathematik')));
    out.push({ name: o.name, txt: eigen ? eigen[1] : o.txt, at });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Operatoren im DOM fett hervorheben (<b class="pf-op">). Läuft nur über Textknoten; skip: Selektor für Bereiche, die
 *  unberührt bleiben (Titel, Antwortknöpfe, Karten, Eingaben …). Gibt die Zahl der Hervorhebungen zurück. */
export function boldOps(root, skip = '') {
  const SK = '.pf-op, input, textarea, select, button, code, pre, .katex, [contenteditable="true"]' + (skip ? ', ' + skip : '');
  const W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() && !n.parentElement?.closest(SK) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const nodes = []; while (W.nextNode()) nodes.push(W.currentNode);
  let n = 0;
  for (const node of nodes) {
    const t = node.nodeValue, hits = [];
    // Satz-Kontext für Partikel: Text des umgebenden Absatzes ab dem Treffer
    const blockText = () => { const b = node.parentElement?.closest('p, li, div, td, th, h1, h2, h3, h4'); return b ? b.textContent : t; };
    for (const { o, res, pr } of rx()) for (const re of res) each(re, t, m => {
      if (pr) { const bt = blockText(), i = bt.indexOf(t) + m.index; if (!pr.test(bt.slice(Math.max(0, i) + m[0].length))) return;
        const pm = new RegExp(`${L0}${o.part}${L1}`, 'iu').exec(t.slice(m.index + m[0].length).split(/[.!?]/)[0]); if (pm) hits.push([m.index + m[0].length + pm.index, pm[0].length]); }
      hits.push([m.index, m[0].length]);
    });
    if (!hits.length) continue;
    hits.sort((a, b) => a[0] - b[0]);
    const frag = document.createDocumentFragment(); let p = 0;
    for (const [i, len] of hits) { if (i < p) continue; if (i > p) frag.append(t.slice(p, i)); const u = document.createElement('b'); u.className = 'pf-op'; u.textContent = t.slice(i, i + len); frag.append(u); p = i + len; n++; }
    if (p < t.length) frag.append(t.slice(p));
    node.replaceWith(frag);
  }
  return n;
}

/* ---------- „Pfadi sagt“: Operatoren einer Prüfung erklärt (probe, Jgst. 5–10) ----------
 * Ein Figur-Baustein oben im ersten Teil: „So sind die Arbeitsaufträge gemeint:“ und je ein Satz zu jedem Operator,
 * der in den Aufgaben vorkommt. Gelöscht bleibt gelöscht (doc.pfadiOps = 'aus'); von Hand geänderter Text bleibt stehen
 * (autoHtml ≠ html); sonst passt pfadiOps() ihn an die Aufgaben an. Gibt true zurück, wenn sich doc geändert hat. */
const plainText = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ');
const isOpsBlock = b => b?.auto === 'operatoren';
/** Text aller Aufgaben, jedes Textfeld als eigene Zeile (ohne Pfadi-Baustein, Figuren und ausgeblendete Bausteine) */
export function taskText(doc) {
  const out = [], walk = v => { if (typeof v === 'string') { if (!/^(data:|https?:|blob:)/.test(v)) out.push(plainText(v)); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!/^(id|img|src|type|kind|k|ka|kb|app|autoHtml)$/.test(k)) walk(x); };
  for (const s of doc.stations || []) for (const b of s.blocks || []) if (!b.hide && !s.hide && !isOpsBlock(b) && !(b.type === 'info' && b.kind === 'figur')) walk(b);
  return out.join('\n');
}
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const opsHtml = L => `<p><b>So sind die Arbeitsaufträge gemeint:</b></p><ul>${L.map(o => `<li><b>${escH(o.name)}:</b> ${escH(o.txt)}</li>`).join('')}</ul>`;
export function pfadiOps(doc, { fach = '', img = '' } = {}) {
  if (!doc || doc.pfadiOps === 'aus') return false;
  const st = doc.stations || []; if (!st.length) return false;
  let alt = null; for (const s of st) { const i = (s.blocks || []).findIndex(isOpsBlock); if (i >= 0) { alt = { s, i, b: s.blocks[i] }; break; } }
  if (!alt && doc.pfadiOps === 'an') { doc.pfadiOps = 'aus'; return true; } // war schon drin und wurde gelöscht: nicht wieder anlegen
  if (alt && alt.b.html !== alt.b.autoHtml) return false; // von der Lehrkraft geändert: so lassen
  const L = findOps(taskText(doc), fach);
  if (!L.length) { if (!alt) return false; alt.s.blocks.splice(alt.i, 1); delete doc.pfadiOps; return true; }
  const h = opsHtml(L); if (alt && alt.b.html === h) return false;
  const b = { id: alt ? alt.b.id : 'ops' + Math.random().toString(36).slice(2, 8), type: 'info', kind: 'figur', title: '', html: h, autoHtml: h, img: img || alt?.b.img || '', name: 'Pfadi', auto: 'operatoren' };
  if (alt) alt.s.blocks[alt.i] = b; else (st[0].blocks = st[0].blocks || []).unshift(b);
  doc.pfadiOps = 'an';
  return true;
}
