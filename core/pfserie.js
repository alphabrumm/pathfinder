// pathfinder – Serie: mehrere Lernzeiten eines Lernbereichs (und die Prüfung dazu) mit einem einzigen Auftrag an eine KI erzeugen.
//   serienPrompt(o, env) → Auftrag als Text (die Regeln stehen nur einmal darin; bei mehreren Teilen lädt man ihn als Datei hoch)
//   splitSerie(antwort)  → [{ id, kind: 'lz' | 'pr', text, ganz }] – je Kennung der letzte vollständige Teil, egal in wie vielen Nachrichten oder Dateien er kam
// Der Prompt passt fast immer, die Antwort nicht: Ein ganzer Lernbereich sprengt eine KI-Antwort. Deshalb liefert die KI Teil für Teil,
// eingerahmt von „=== LERNZEIT <Kennung> ===“ und „=== ENDE <Kennung> ===“. Fehlt das ENDE, ist der Teil abgeschnitten.
// Jeder Teil hat innen genau die Form, die splitExtras (pftext.js) kennt: Lernpfad bzw. Challenge, dann === CHALLENGE ===, === PLENUM ===, === PRESI ===.
import { promptFor, formatHelp, lookRules, plenumRules, presiRules } from './pftext.js';

const MARK = /^[\s>*_#`]*={3,}\s*(LERNZEIT|PR(?:Ü|UE|U)FUNG|ENDE)\s*:?\s+([a-z0-9-]{2,24})\s*={3,}[\s*_`]*$/i;
const FENCE = /^\s*(`{3,}|~{3,})[\w-]*\s*$/;
/** Zäune, die den ganzen Teil einrahmen (stehen je nach KI innerhalb oder außerhalb der Marken), weg – Code-Beispiele im Teil bleiben */
function unfence(L) {
  const a = L.findIndex(l => l.trim()); if (a < 0) return '';
  let b = L.length - 1; while (b > a && !L[b].trim()) b--;
  if (FENCE.test(L[a])) { L = L.slice(a + 1, FENCE.test(L[b]) ? b : b + 1); return L.join('\n').trim(); }
  L = L.slice(a, b + 1); // öffnender Zaun stand vor der Marke: ein einzelner schließender bleibt übrig
  if (FENCE.test(L[L.length - 1]) && L.filter(l => FENCE.test(l)).length % 2 === 1) L = L.slice(0, -1);
  return L.join('\n').trim();
}
/** Antwort(en) der KI zerlegen; Text außerhalb der Marken („Weiter mit …?“) fällt weg */
export function splitSerie(src) {
  const out = new Map(); let cur = null;
  const add = ganz => { if (!cur) return; const text = unfence(cur.L), alt = out.get(cur.id); if (text && (ganz || !alt?.ganz)) { out.delete(cur.id); out.set(cur.id, { id: cur.id, kind: cur.kind, text, ganz }); } cur = null; };
  for (const l of String(src || '').replace(/\r\n?/g, '\n').split('\n')) {
    const m = l.match(MARK);
    if (!m) { cur?.L.push(l); continue; }
    const id = m[2].toLowerCase();
    if (/^ENDE$/i.test(m[1])) { if (cur && cur.id === id) add(true); continue; } // ENDE eines anderen Teils: nichts anfangen damit
    add(false); cur = { id, kind: /^LERNZEIT$/i.test(m[1]) ? 'lz' : 'pr', L: [] };
  }
  add(false);
  return [...out.values()];
}

const ST = m => m >= 80 ? '6–7 Stationen' : m >= 55 ? 'etwa 5 Stationen' : m >= 40 ? 'etwa 4 Stationen' : m >= 25 ? '3 Stationen' : '2 Stationen';
/**
 * Auftrag für die KI.
 * o = { fach, jg, lbTitel, lehrplan, inhalte: [], kompetenzen: [], kbereiche: [], std,
 *       faden: [Zeilen des ganzen Lernbereichs in der Reihenfolge des Plans],
 *       teile: [{ id, kind: 'lz', nr, art: 'lernpfad' | 'challenge', t, min, z, k, a } | { id, kind: 'pr', art: 'Kurzarbeit', t, min, stoff: [Zeilen], lb: [Kompetenzen der Lernbereiche] }],
 *       verlauf: Text (gehaltene Lernzeiten des Kurses), schon: Text (fertige Lernpakete des Lernbereichs), extra, material: true,
 *       presi, fahrplan, schnell (Standard: alle an), presiFmt, look, appRules, mix,
 *       folien: { id, app, name } = genau eine Schülerpräsentation (Speed-Präsentation) in der Lernzeit mit dieser Kennung | 'keine' = ausdrücklich keine | leer = nichts dazu sagen }
 */
export function serienPrompt(o, env) {
  const T = o.teile, LZ = T.filter(x => x.kind === 'lz'), PR = T.filter(x => x.kind === 'pr'), KERN = LZ.some(x => x.art !== 'challenge'), UEB = LZ.some(x => x.art === 'challenge');
  const presi = o.presi !== false, plan = o.fahrplan !== false, schnell = o.schnell !== false, one = T.length === 1;
  const klasse = o.jg ? `Gymnasium in Bayern, Jahrgangsstufe ${o.jg}` : '', kopf = [o.fach, o.jg ? o.jg + '. Klasse' : ''].filter(Boolean).join(' · '), min0 = LZ[0]?.min || 90;
  const base = { fach: o.fach || '', jg: o.jg || 0, klasse, kopf, thema: '–', umfang: '–', lehrplan: o.lehrplan || '', extra: o.extra || '', look: o.look || {}, mix: o.mix, teile: true };
  const R = art => promptFor({ ...base, art, ...(art !== 'pruefung' && o.appRules ? { appRules: o.appRules } : {}) }, env);
  const RL = KERN ? R('lernpfad') : null, RC = UEB || (schnell && LZ.length) ? R('challenge') : null, RP = PR.length ? R('pruefung') : null, RA = RL || RC || RP;
  const mark = x => `=== ${x.kind === 'pr' ? 'PRÜFUNG' : 'LERNZEIT'} ${x.id} ===`, ende = x => `=== ENDE ${x.id} ===`;
  const FO = o.folien && o.folien !== 'keine' && LZ.some(x => x.id === o.folien.id) ? o.folien : null;
  // Die Lernzeit steht fest (nicht „such dir eine aus“): Die KI liefert Teil für Teil und verliert sonst den Überblick, ob es schon eine gab
  const folien = FO ? `
SCHÜLERPRÄSENTATION – GENAU EINE (Speed-Präsentation)
- Die Schüler erstellen in diesem Lernbereich genau einmal eigene Folien: in LERNZEIT ${FO.id}, ${LZ.find(x => x.id === FO.id).art === 'challenge' ? 'in der Haupt-Challenge' : 'im Lernpfad'}${schnell ? ', nicht in der Challenge für Schnellere' : ''}. In allen anderen Aufträgen gibt es keine Aufgabe, in der sie Folien erstellen oder eine Präsentation halten.
- Form: eine einzige „### App-Aufgabe“ mit „${FO.name}“ (Zeile „App: ${FO.app}“), Vorlage „art: präsentation“ nur mit der Titelfolie, dazu „Prüfung: folien: n“ mit der verlangten Zahl der Folien (2 bis 4, Titelfolie mitgezählt); höchstens zwei Fachbegriffe mit „enthält:“.
- Klein halten: 2–4 Folien, zusammen etwa 15 Minuten, allein oder zu zweit. Thema ist ein eng umrissenes Stück aus dem Stoff dieser Lernzeit (z. B. ein Versuch, ein Begriff, ein Beispiel aus dem Alltag). Sag im Arbeitsauftrag, was auf welche Folie gehört: Stichpunkte statt Sätze, höchstens ein Bild (eigenes Foto vom Versuch oder von einer Skizze, keine Personen).
- Zum Schluss stellen sie ihre Folien in einer Minute der Nachbarbank vor. Plane die Zeit ein und lass dafür eine andere Aufgabe dieser Lernzeit weg.
` : o.folien === 'keine' && LZ.length ? `
KEINE SCHÜLERPRÄSENTATIONEN: In keiner Aufgabe erstellen die Schüler Folien oder halten eine Präsentation. Die Presi der Lehrkraft ist davon nicht betroffen.
` : '';
  const haupt = x => x.art === 'challenge' ? 'die Haupt-Challenge' : 'der Lernpfad';
  const auftrag = (x, i) => x.kind === 'pr' ? `AUFTRAG ${i + 1} – PRÜFUNG (Kennung ${x.id})
Art: ${x.art}${x.t ? `\nThema: ${x.t}` : ''}
Bearbeitungszeit: ${x.min} Minuten
Prüfungsstoff – NUR diese Lernzeiten (sie liegen im Plan vor der Prüfung):
${x.stoff?.length ? x.stoff.map(l => '- ' + l).join('\n') : '- die Lernzeiten, die im roten Faden vor der Prüfung stehen'}${x.lb?.length ? `\nKompetenzerwartungen dazu (Kurzfassung): ${x.lb.join('; ')}` : ''}
Prüfe nichts, was erst nach der Prüfung drankommt. Neue Aufgaben, Zahlen und Beispiele – keine Aufgabe aus den Lernpaketen übernehmen.`
    : `AUFTRAG ${i + 1} – LERNZEIT ${x.nr} (Kennung ${x.id})
Thema: ${x.t}
Art: ${x.art === 'challenge' ? 'ÜBUNGSZEIT – Challenge (kein neuer Stoff: übt und vertieft, was in den Lernzeiten davor erarbeitet wurde)' : 'KERNZEIT – Lernpfad (neuer Stoff)'}
Dauer: ${x.min} Minuten – ${haupt(x)} mit passend vielen Stationen (${ST(x.min)})${x.z ? `\nZiel: ${x.z}` : ''}${x.k ? `\nKern (Aufgabe oder Experiment): ${x.k}` : ''}${x.a ? `\nAnschluss an die nächste Lernzeit: ${x.a}` : ''}${FO?.id === x.id ? '\nPflicht in dieser Lernzeit: die eine Speed-Präsentation der Schüler (siehe SCHÜLERPRÄSENTATION)' : ''}`;
  const teilForm = x => [mark(x), ...(x.kind === 'pr' ? ['<die Prüfung im pathfinder-Textformat, mit Anhang>'] : [`<${KERN && UEB ? 'der Lernpfad bzw. in einer Übungszeit die Haupt-Challenge' : haupt(x)} im pathfinder-Textformat, mit Anhang>`, ...(schnell ? ['=== CHALLENGE ===', '<Challenge für Schnellere>'] : []), ...(plan ? ['=== PLENUM ===', '<Fahrplan der Stunde>'] : []), ...(presi ? ['=== PRESI ===', '<das ganze HTML der Presi>'] : [])]), ende(x)].join('\n');
  const was = [LZ.length ? `${LZ.length === 1 ? 'eine Lernzeit' : LZ.length + ' Lernzeiten'}` : '', PR.length ? `${PR.length === 1 ? 'eine Prüfung' : PR.length + ' Prüfungen'}` : ''].filter(Boolean).join(' und ');
  const X = LZ.length ? [schnell ? `- === CHALLENGE === – CHALLENGE FÜR SCHNELLERE: für alle, die früher fertig sind. Etwa 15 Minuten, 2–3 Stationen, abwechslungsreich, mit Tipps und Lösungen, eigener Kopf („# Titel“, „Art: Challenge“, „Kopfzeile: …“), wenn nötig eigener „## Anhang“, kein Kopfbild. In einer KERNZEIT übt sie nur, was der Lernpfad dieser Lernzeit beibringt. In einer ÜBUNGSZEIT ist sie anspruchsvoller als die Haupt-Challenge (Transfer, Knobeln, neue Zusammenhänge) und wiederholt keine ihrer Aufgaben.` : '',
    plan ? `- === PLENUM === – FAHRPLAN DER STUNDE nach diesen Regeln (die Minuten aus dem Auftrag haben Vorrang):\n${plenumRules({ min: min0, vorher: 'aus der Lernzeit, die im roten Faden direkt davor steht – bei der ersten aus BISHER IM KURS bzw. dem Vorwissen', challenge: schnell ? true : '', fach: o.fach, klasse })}` : '',
    presi ? `- === PRESI === – kurze PRESI nach diesen Regeln; das HTML steht direkt hinter der Zeile, ohne eigenen Codeblock:\n${presiRules({ min: min0, vorher: 'Nimm sie aus der Lernzeit, die im roten Faden direkt davor steht (bei der ersten aus BISHER IM KURS bzw. dem Vorwissen).', gebiet: o.lbTitel, challenge: schnell, fmt: o.presiFmt, fach: o.fach, klasse })}` : ''].filter(Boolean) : [];
  return `AUFTRAG FÜR EINE KI: ${was.toUpperCase()} FÜR DEN LERNBEREICH „${o.lbTitel}“
Du erstellst Unterrichtsmaterial für die Plattform probe (Format: pathfinder-Text). Die Schüler arbeiten am iPad. Es ${LZ.length + PR.length === 1 ? 'entsteht' : 'entstehen'} ${was}, aufeinander aufbauend, in einem Guss: gleiche Begriffe, Formelzeichen, Figuren und Bildsprache.
${o.fach ? 'FACH: ' + o.fach + '\n' : ''}${klasse ? 'ZIELGRUPPE: ' + klasse + '\n' : ''}
${o.material ? `ZUERST – ARBEITSMATERIAL DER LEHRKRAFT
Die Lehrkraft gibt dir eigenes Material mit (Arbeitsblätter, Hefteinträge, Folien, Fotos). Prüfe, bevor du anfängst, ob es da ist. Fehlt es: erstelle noch nichts, bitte kurz darum und warte. Liegt es vor: ${(RL || RC || RP).matRule}

` : ''}SO LIEFERST DU
${one ? '1. Schreibe den Auftrag in EINE Antwort.' : `1. Arbeite die ${T.length} Aufträge unten der Reihe nach ab – JEDEN VOLLSTÄNDIG, keinen kürzer als den ersten. Kürze nie, um alles in eine Antwort zu bekommen.
2. Kannst du Dateien erzeugen? Dann schreibe je Auftrag eine Textdatei, benannt nach der Kennung (z. B. „${T[0].id}.txt“), und gib am Ende alle Dateien aus. Prüfe jede Datei, bevor du sie auslieferst.
3. Kannst du keine Dateien erzeugen? Dann schreibe in jede Antwort GENAU EINEN Auftrag und höre danach auf. Schreibt die Lehrkraft „weiter“, folgt der nächste.`}
${one ? 2 : 4}. Jeder Auftrag steht in einem eigenen Codeblock: Er beginnt mit vier Backticks und „text“ (\`\`\`\`text) und endet mit vier Backticks (\`\`\`\`). Darin genau diese Form – die Zeilen mit === unverändert und mit der richtigen Kennung, sonst findet probe den Platz im Plan nicht:

${[LZ[0], PR[0]].filter(Boolean).map(teilForm).join('\n\n')}

${one ? 3 : 5}. Die Zeile „=== ENDE … ===“ ist Pflicht: Fehlt sie, gilt der Teil als abgeschnitten. Reicht der Platz nicht, brich nicht mittendrin ab, sondern beginne diesen Auftrag in der nächsten Antwort neu.

DER LERNBEREICH
${o.lehrplan ? 'Lehrplanbezug: ' + o.lehrplan + '\n' : ''}${o.std ? `Stundenrahmen: ${o.std} Unterrichtsstunden\n` : ''}${o.inhalte?.length ? 'Inhalte laut Lehrplan: ' + o.inhalte.join('; ') + '\n' : ''}${o.kompetenzen?.length ? 'Kompetenzerwartungen (Kurzfassung): ' + o.kompetenzen.join('; ') + '\n' : ''}${o.kbereiche?.length && LZ.length ? `Kompetenzbereiche des Fachs: ${o.kbereiche.join('; ')} – setze je Lernzeit höchstens zwei als Schwerpunkt, wechsle über die Lernzeiten ab und schreibe sie im Kopf als Zeile „Kompetenzen: …“ (Namen wörtlich, mit Komma getrennt).\n` : ''}
ROTER FADEN (der ganze Lernbereich in der Reihenfolge des Plans):
${o.faden.join('\n')}
- Jede Lernzeit baut auf denen davor auf, wiederholt deren Stoff nur kurz und nimmt nichts vorweg, was später kommt.
${UEB ? '- KERNZEITEN bringen Neues bei, ÜBUNGSZEITEN üben und vertiefen es – ohne neuen Stoff.\n' : ''}${o.verlauf ? `
BISHER IM KURS (schon gehalten – daran anknüpfen, nichts davon neu erarbeiten):
${o.verlauf}
` : ''}${o.schon ? `
SCHON FERTIG (Lernpakete dieses Lernbereichs, die es gibt – nicht noch einmal erstellen, Begriffe übernehmen):
${o.schon}
` : ''}${o.extra?.trim() ? `
WEITERE WÜNSCHE DER LEHRKRAFT (gelten für alle Aufträge und gehen allen Regeln vor):
${o.extra.trim()}
` : ''}
${T.map(auftrag).join('\n\n')}

REGELN FÜR ALLES
${RA.regA}${RA.regB}${RA.regC}${PR.length && LZ.length ? '- Kopfbild, Tipps, Rückmeldungen und Deko gelten nur für Lernpfad und Challenge, nicht für die Prüfung.\n' : ''}- Vor der Ausgabe je Auftrag prüfen: Hat jede ###-Aufgabe das richtige Format? Gibt es zu jedem anhang:name einen Eintrag im Anhang desselben Textes? Stimmt jede Lösung? Rechne jede Rechnung nach.
${RL ? `
REGELN FÜR DEN LERNPFAD (Kernzeit)
${RL.artRules}` : ''}${RC ? `
REGELN FÜR JEDE CHALLENGE${UEB ? ' (Haupt-Challenge einer Übungszeit' + (schnell ? ' und Challenge für Schnellere)' : ')') : ' (hier: Challenge für Schnellere)'}
${RC.artRules}` : ''}${folien}${RP ? `
REGELN FÜR DIE PRÜFUNG
${RP.artRules}- Aufgabenarten abwechslungsreich und zum Stoff passend; die Punkte passen zur Bearbeitungszeit (Richtwert: etwa ein Punkt je Minute).
` : ''}${X.length ? `
WAS ZU JEDER LERNZEIT GEHÖRT (hinter ${KERN && UEB ? 'dem Lernpfad bzw. der Haupt-Challenge' : UEB ? 'der Haupt-Challenge' : 'dem Lernpfad'}, jeweils eingeleitet durch die eigene Zeile)
${UEB ? '- In einer ÜBUNGSZEIT steht überall, wo die folgenden Regeln „Lernpfad“ sagen, die Haupt-Challenge.\n' : ''}${X.join('\n')}
` : ''}
${lookRules(o.look || {}, env, KERN ? 'lernpfad' : LZ.length ? 'challenge' : 'pruefung')}${LZ.length > 1 ? '- EINHEITLICH: Alle Lernzeiten dieses Lernbereichs haben dieselbe Farbe, Schrift und denselben Zeichenstil; das Kopfbild zeigt jeweils das eigene Thema.\n' : ''}
${formatHelp({ ...env, appRules: '', withApp: !!o.appRules, withJpad: false, fach: o.fach || '' }, PR.length ? (LZ.length ? 'serie' : 'pruefung') : KERN ? 'lernpfad' : 'challenge')}`;
}
/** Startsatz für die Zwischenablage, wenn der Auftrag als Datei hochgeladen wird */
export const serienStart = (n, datei) => `In der angehängten Datei „${datei}“ steht ein vollständiger Auftrag mit ${n} Teilen. Lies sie ganz und fang gleich mit dem ersten Teil an. Halte dich genau an „SO LIEFERST DU“: jeder Teil vollständig, mit den Zeilen === … === und der richtigen Kennung. Kannst du Dateien erzeugen, liefere je Teil eine Textdatei; sonst ein Teil je Antwort, ich schreibe dann „weiter“.`;
