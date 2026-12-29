// pathfinder – Digitale Prüfung: Zerlegen in Schülerfassung und Lösungsschlüssel, Bewerten mit Teilpunkten.
//   splitExam(doc)                 → { student, key, warnings }
//   gradeExam(key, answers, opt)   → { items, total, max, pct, pending }
//   gradeFor(pct) / pointsFor(pct) → Note 1–6 bzw. 0–15 Punkte nach Notenschlüssel
// Kein DOM, keine Bibliothek: läuft im Browser (Editor, Prüfungsplattform) und in Node (Tests).
//
// Antworten (answers[blockId]) – so speichert sie der Prüfungsmodus des Abspielers:
//   quiz  { Fragennummer: Options-Schlüssel k }
//   gap   { Lückennummer: Text bzw. gezogener Begriff }
//   match { Schlüssel kb der rechten Karte: Schlüssel ka der gezogenen linken Karte }
//   task  Text (kurze Antwort, wenn die Aufgabe ein Ergebnis hat, sonst Freitext)
//   essay Text
//   widget (Experiment) { rows:[{ s:[Wert-Nr. je Größe], y }], sel:[…], h:{ h0: Begriff }, e:{ e0: Begriff } } – Messungen, Hypothese, Auswertung
//   app   { files:[{name,text}], sig, at, run:{ output, error, at, sig } } – Stand aus der App (JPad …), siehe pfapp.js;
//         Aufgaben mit demselben „project“ teilen sich den Stand (er steht dann bei jeder dieser Aufgaben)
//   apptask (probe-App) { state, summary:{ pct, text }, at } – Stand aus der App; bewertet wird nach der Abgabe bei der Lehrkraft:
//         die App wertet die Prüfung am Stand aus (opt.appCheck { id: { ok, score, note } }, siehe pfpapp.js „check“)

export const EXAM_TYPES = new Set(['task', 'quiz', 'gap', 'match', 'essay', 'mark', 'sort', 'order', 'app', 'widget', 'apptask']);
/** Bausteine ohne Lösungen, die unverändert in die Schülerfassung dürfen */
const SAFE_TYPES = new Set(['text', 'info', 'image', 'table', 'reveal', 'file', 'code', 'uml', 'html']);
/** Standard-Notenschlüssel (wie im Abitur): ab 20 % Note 5, ab 40 % Note 4, ab 55 % Note 3, ab 70 % Note 2, ab 85 % Note 1 */
export const GRADE_KEY = [20, 40, 55, 70, 85];
/** Abitur-Tabelle für 0–15 Punkte: ab x % gibt es 1, 2, … 15 Punkte */
export const POINTS_KEY = [20, 27, 33, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];

const GAP_RE = /\[\[(.+?)\]\]/g;
/** Lückentext ohne Antworten (für die Schüler-Geräte): [[…]] im Text und ⟦…⟧ im Attribut data-tex einer Formel mit Lücken */
/** Bild beschriften: nur Bild und Lage der Felder (die Begriffe stehen als Lücken in html) */
const labOf = l => ({ img: String(l?.img || ''), z: (l?.z || []).map(z => ({ x: +z.x || 0, y: +z.y || 0, ...(z.px != null ? { px: +z.px || 0, py: +z.py || 0 } : {}) })) });
const noAns = h => String(h || '').replace(GAP_RE, '[[…]]').replace(/\u27e6[^\u27e7]*\u27e7/g, '\u27e6…\u27e7');
const clone = o => JSON.parse(JSON.stringify(o));
const strip = h => String(h ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function rnd(n) {
  const c = globalThis.crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] % n;
  return Math.floor(Math.random() * n);
}
/** zufälliger Schlüssel (8 Zeichen, ohne verwechselbare Zeichen) */
export function rid() { const A = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 8; i++) s += A[rnd(A.length)]; return s; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const ptsOf = b => Math.max(0, +(b.pts ?? 1) || 0);
/** Lücken eines Lückentexts: je Lücke die erlaubten Antworten */
export const gapAnswers = html => [...String(html || '').matchAll(GAP_RE)].map(m => m[1].split('|').map(s => s.trim()));
/** Lückenpaare, die zusammen eine ganze Gleichung bilden („[[3x]] = [[9]]“, davor nichts außer z. B. „I + II:“, dahinter Zeilenende):
 *  dort ist auch die vertauschte Reihenfolge richtig (9 = 3x). Liefert [[i, j], …] */
export function gapSwaps(html) {
  const s = String(html || '').replace(/&nbsp;|\u00a0/g, ' '), m = [...s.matchAll(/\[\[(.+?)\]\]/g)], out = [];
  const startOk = t => { t = t.replace(/\s+$/, ''); return !t || /(<(?!\/?su[bp]\b)[^>]*>|[:;,|⇒⇔→])$/.test(t); };
  const endOk = t => { t = t.replace(/^\s+/, ''); return !t || /^(<(?!su[bp]\b)|[,;.|⇒⇔→])/.test(t); };
  for (let i = 0; i + 1 < m.length; i++) {
    const a = m[i], b = m[i + 1], ea = a.index + a[0].length, eb = b.index + b[0].length;
    if (/^\s*=\s*$/.test(s.slice(ea, b.index)) && startOk(s.slice(0, a.index)) && endOk(s.slice(eb))) { out.push([i, i + 1]); i++; }
  }
  return out;
}
/** je Lücke richtig/falsch; ok(i, v) prüft Antwort v für Lücke i. Vertauschte Seiten einer Gleichung zählen als richtig. */
export function gapOks(html, n, given, ok) {
  const r = Array.from({ length: n }, (_, i) => ok(i, given?.[i]));
  for (const [i, j] of gapSwaps(html)) if (!(r[i] && r[j]) && ok(i, given?.[j]) && ok(j, given?.[i])) r[i] = r[j] = true;
  return r;
}
/** Formel-Begriffe ($\Delta s$, $3x^{2}$) für den Vergleich mit Getipptem flach machen: „Δs“, „3x^2“ (wie texFlat in pathfinder.js) */
const TEXF = { Delta: 'Δ', delta: 'δ', alpha: 'α', beta: 'β', gamma: 'γ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', omega: 'ω', Omega: 'Ω', varphi: 'φ', phi: 'φ', theta: 'θ', eta: 'η', cdot: '·', times: '×', pm: '±', infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', to: '→', sqrt: '√' };
export const texFlat = s => { s = String(s ?? '').replace(/[\u2212\u2010\u2011\u2012\u2013\u2014\uFE63\uFF0D]/g, '-'); return s.includes('$') ? s.replace(/\$/g, '').replace(/\\(left|right|displaystyle|,|;|:|!| )/g, '').replace(/\\([a-zA-Z]+)/g, (m, c) => TEXF[c] ?? c).replace(/[{}]/g, '') : s; };
export const normAns = s => texFlat(s).trim().toLowerCase().replace(/\s+/g, '').replace(',', '.');
/** Antwort prüfen: Text ohne Groß/Klein und Leerzeichen, Zahlen auch mit Komma und kleinen Rundungsunterschieden (wie im Lernpfad) */
export function isAnswer(expected, v) {
  if (String(v ?? '').trim() === '') return false;
  const num = x => { const t = String(x).trim().replace(/\s|€|%/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return /^[-+]?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
  return String(expected || '').split('|').some(e => { e = texFlat(e); v = texFlat(v); const a = num(e), b = num(v); if (!isNaN(a) && !isNaN(b)) return Math.abs(a - b) <= Math.max(1e-9, Math.abs(a) * 1e-9, 0.005); return normAns(e) === normAns(v); });
}
/** Markieren: Wörter des Textes (wie markParse in pathfinder.js) und die Indizes der Zielwörter in {{…}} */
export function markWords(html) {
  const words = [], targets = [], tgroups = []; let on = false, g = -1; // tgroups: Nummer der {{…}}-Gruppe je Zielwort (für Teilpunkte)
  for (const part of String(html || '').split(/(<[^>]*>)/)) {
    if (part.startsWith('<')) continue;
    for (const m of part.matchAll(/&[#\w]+;|\{\{|\}\}|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)) {
      if (m[0] === '{{') { on = true; g++; } else if (m[0] === '}}') on = false; else if (m[0][0] !== '&') { if (on) { targets.push(words.length); tgroups.push(g); } words.push(m[0]); }
    }
  }
  return { words, targets, tgroups };
}

/* ---------- Teilpunkte (nur Prüfungen) ----------
   b.tp: Punkte je Teil in fester Reihenfolge (null = ohne Angabe) – Quiz: Fragen · Lückentext: Lücken · Zuordnen: Paare ·
   Markieren: {{…}}-Gruppen · Sortieren: Begriffe (Gruppe für Gruppe) · Reihenfolge/Satzpuzzle: Teile der Lösung.
   Teile ohne Angabe teilen sich den Rest gleichmäßig. Markieren mit Teilpunkten: jede falsche Markierung kostet b.abzug (Standard 0,5).
   Ohne b.tp (und beim Markieren ohne b.abzug) bleibt es bei der alten Regel: Punkte × Anteil richtiger Teile, auf halbe Punkte abgerundet. */
export const TP_TYPES = new Set(['quiz', 'gap', 'match', 'mark', 'sort', 'order']);
export const TP_ABZUG = 0.5;
/** „Text (1,5 P)“ → [„Text“, 1.5]; ohne Angabe [Text, null]. Das „P“ ist Pflicht (echte Klammern im Text bleiben stehen). */
export const TP_RE = /\s*\((\d+(?:[.,]\d+)?)\s*(?:P|Pkt|Punkte?)\.?\)\s*$/i;
export function tpCut(t) { const m = String(t ?? '').match(TP_RE); return m ? [String(t).slice(0, m.index).trimEnd(), parseFloat(m[1].replace(',', '.'))] : [String(t ?? ''), null]; }
export const tpFmt = w => w == null ? '' : ` (${String(+(+w).toFixed(2)).replace('.', ',')} P)`;
/** Punkte je Teil: Angaben übernehmen, der Rest wird gleichmäßig auf die Teile ohne Angabe verteilt */
export function tpResolve(tp, n, pts) {
  const g = Array.from({ length: n }, (_, i) => { const v = tp?.[i]; return v == null || v === '' || isNaN(+v) ? null : Math.max(0, +v); });
  const S = g.reduce((a, v) => a + (v ?? 0), 0), u = g.filter(v => v == null).length, share = u ? Math.max(0, (+pts || 0) - S) / u : 0;
  return g.map(v => v ?? share);
}
/** gleichmäßige Verteilung in halben Punkten (Vorschlag im Editor): größere Anteile auf die hinteren Teile, Summe = pts */
export function tpHalves(pts, n) {
  if (!n) return []; const H = Math.round((+pts || 0) * 2), base = Math.floor(H / n), rest = H - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i >= n - rest ? 1 : 0)) / 2);
}
const ordNorm = t => strip(t).replace(/\s+/g, ' ').trim().toLowerCase();
/** längste gemeinsame Teilfolge: welche Stellen der Lösung sol stehen in der Eingabe g in richtiger Reihenfolge? */
function lcsHits(sol, g) {
  const n = sol.length, m = g.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = sol[i] === g[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const hit = new Array(n).fill(false); let i = 0, j = 0;
  while (i < n && j < m) { if (sol[i] === g[j]) { hit[i] = true; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  return hit;
}
/** Teilpunkte: auf halbe Punkte abrunden */
export const halfFloor = x => Math.floor(x * 2 + 1e-9) / 2;

/* ---------- App-Aufgaben (JPad …): Ausgabe und Pflicht-Code prüfen ---------- */
const APP_NAMES = { jpad: 'JPad', qpad: 'QPad', flowpad: 'FlowPad' };
export const appName = a => APP_NAMES[a] || a || 'App';
const normOut = s => String(s ?? '').replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
const squash = s => normOut(s).replace(/\s+/g, ' ');
/** Kommentare weglassen, damit „Muss: while“ nicht schon in einem Kommentar erfüllt ist */
const noComments = (s, sql) => { s = String(s ?? '').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"'\\])\/\/[^\n]*/g, '$1'); return sql ? s.replace(/--[^\n]*/g, ' ') : s; };
/* Vergleich „tolerant“ (wie in pfjpad.js): Groß/Klein, Leerzeichen, Zeilenumbrüche und Satzzeichen zählen nicht; Zahlen gelten als
 * gleich, wenn sie auf die Nachkommastellen der Musterausgabe gerundet übereinstimmen (3.3333 ≈ 3.33, 4.0 = 4, aber 5.4 ≠ 5). */
const outTok = s => String(s ?? '').toLowerCase().match(/-?\d+(?:\.\d+)?|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}.,;:!?'"„“”‚‘’«»()\[\]\-–—…]/gu) || [];
const isNumTok = t => /^-?\d+(?:\.\d+)?$/.test(t);
const tokEq = (w, g) => {
  if (!isNumTok(w) || !isNumTok(g)) return w === g;
  const d = (w.split('.')[1] || '').length;
  return Math.abs(+g - +w) <= (d ? 0.5 * 10 ** -d : 0) + 1e-9;
};
const tolerantHas = (out, want) => {
  const W = outTok(want), O = outTok(out);
  if (!W.length) return true;
  for (let i = 0; i + W.length <= O.length; i++) if (W.every((w, j) => tokEq(w, O[i + j]))) return true;
  return false;
};
/** Vergleichsart einer App-Aufgabe in Prüfungen: 'enthaelt' (Standard, wörtlich), 'tolerant' oder 'gleich' – die Lehrkraft wählt sie je Aufgabe */
export const appCmp = c => c === 'gleich' || c === 'tolerant' ? c : 'enthaelt';
const outOk = (out, want, mode) => mode === 'gleich' ? normOut(out) === normOut(want) : mode === 'tolerant' ? tolerantHas(out, want) : squash(out).includes(squash(want));
const CMP_LABEL = { gleich: 'Ausgabe (genau)', enthaelt: 'Ausgabe enthält', tolerant: 'Ausgabe enthält (tolerant)' };
/** Teilprüfungen einer App-Aufgabe: Ausgabe (enthält / tolerant / genau gleich, mit Lösungsalternativen) und Pflicht-Code */
export function appParts(t, a) {
  const parts = [], run = a?.run, code = noComments((a?.files || []).map(f => f.text).join('\n'), t.app === 'qpad');
  const wants = [t.expect || '', ...(t.expectAlt || [])].map(String).filter(w => w.trim());
  if (wants.length) {
    const mode = appCmp(t.compare), out = run?.output ?? '';
    const ok = !!run && !run.error && wants.some(w => outOk(out, w, mode));
    const given = !run ? 'Programm nie ausgeführt' : run.error ? 'mit Fehler abgebrochen' : (squash(out).slice(0, 80) + (squash(out).length > 80 ? '…' : '')) || '(keine Ausgabe)';
    parts.push({ label: CMP_LABEL[mode], given, ok, expected: wants.map(squash).join(' oder ') });
  }
  for (const n of (t.needs || []).filter(Boolean)) { const ok = code.includes(n); parts.push({ label: `Code enthält „${n}“`, given: ok ? 'ja' : 'nein', ok, expected: 'ja' }); }
  return parts;
}
/** Stand einer App-Aufgabe als lesbarer Text (Korrektur, Protokoll, Ergebnisseite) */
export function appText(a) {
  const files = a?.files || [];
  if (!files.length) return '';
  let s = files.map(f => (files.length > 1 ? `// ── ${f.name} ──\n` : '') + String(f.text).replace(/\s+$/, '')).join('\n\n');
  const r = a.run;
  if (r) s += `\n\n▶ Letzter Programmlauf${r.error ? ' (mit Fehler abgebrochen)' : ''}:\n${String(r.output || '').replace(/\s+$/, '') || '(keine Ausgabe)'}`;
  else s += '\n\n▶ Programm wurde nie ausgeführt.';
  if (r && a.sig && r.sig && r.sig !== a.sig) s += '\n⚠ Der Code wurde nach diesem Programmlauf noch geändert.';
  return s;
}
/** Wie wird eine App-Aufgabe bewertet? 'rubric' (Lehrkraft mit Erwartungshorizont), 'auto' (Ausgabe/Pflicht-Code), 'free' (Lehrkraft) */
export const appMode = t => (t.rubric || []).length ? 'rubric' : (t.expect || (t.expectAlt || []).some(w => String(w).trim()) || (t.needs || []).some(Boolean)) ? 'auto' : 'free';

/** Art der Bewertung eines Prüfungsbausteins */
export function taskKind(b) {
  if (b.type === 'task') return b.answer || b.short ? 'short' : 'free';
  if (b.type === 'essay') return 'free';
  if (b.type === 'app') return 'app';
  if (b.type === 'apptask' || b.type === 'papp') return 'papp';
  return b.type;
}
/** Kurzer Titel einer Aufgabe für Listen und Protokolle */
export function taskTitle(b) {
  if (b.title && strip(b.title)) return strip(b.title);
  if (b.type === 'quiz') return (b.qs || []).length > 1 ? `Quiz (${b.qs.length} Fragen)` : strip(b.qs?.[0]?.q).slice(0, 60) || 'Quiz';
  if (b.type === 'gap') return b.lab ? 'Bild beschriften' : 'Lückentext';
  if (b.type === 'match') return 'Zuordnen';
  if (b.type === 'essay') return b.hand ? 'Handschriftliche Aufgabe' : 'Freitext';
  if (b.type === 'mark') return 'Markieren';
  if (b.type === 'sort') return 'Sortieren';
  if (b.type === 'order') return b.words ? 'Satzpuzzle' : 'Reihenfolge';
  if (b.type === 'app') return `${appName(b.app)}-Aufgabe`;
  if (b.type === 'apptask' || b.type === 'papp') return 'App-Aufgabe';
  if (b.type === 'widget' || b.type === 'experiment') return 'Experiment';
  return strip(b.html).slice(0, 60) || 'Aufgabe';
}

/** Stabile Schlüssel für Antwortoptionen und Zuordnungskarten (ändert das Dokument) */
export function ensureKeys(doc) {
  for (const s of doc.stations || []) for (const b of s.blocks || []) {
    if (b.type === 'quiz') for (const q of b.qs || []) for (const o of q.opts || []) o.k = o.k || rid();
    if (b.type === 'match') for (const p of b.pairs || []) { p.ka = p.ka || rid(); p.kb = p.kb || rid(); if (p.ka === p.kb) p.kb = rid(); }
  }
  return doc;
}

/**
 * Prüfung zerlegen. Die Schülerfassung enthält alle Inhalte und Aufgabenstellungen, aber keine Lösung:
 * keine richtigen Antworten, Rückmeldungen, Tipps, Musterlösungen oder Erwartungshorizonte; Antwortoptionen gemischt.
 * Der Lösungsschlüssel enthält alles, was zum Bewerten nötig ist.
 */
export function splitExam(doc) {
  const d = ensureKeys(clone(doc)), warnings = [], tasks = [];
  const student = {
    v: d.v, id: d.id, form: 'pruefung', design: d.design, kicker: d.kicker || '', title: d.title || '', subtitle: d.subtitle || '',
    goals: [], rank: '', anim: d.anim || {}, typeLines: d.typeLines || [], pointsOn: true, ...(d.pages === 'stationen' ? { pages: 'stationen' } : {}),
    cert: { ...(d.cert || {}), on: false }, exam: { student: true }, stations: []
  };
  for (const s of d.stations || []) {
    if (s.hide) continue; // ausgeblendeter Teil: weder für Schüler noch in der Bewertung (die übrigen werden neu durchnummeriert)
    const out = { id: s.id, title: s.title || '', sub: s.sub || '', nr: s.nr || '', check: false, anim: s.anim || '', blocks: [] };
    for (const b of s.blocks || []) {
      if (b.hide) continue; // ausgeblendet: weder für Schüler noch in der Bewertung
      const pts = ptsOf(b), title = taskTitle(b);
      const tpx = TP_TYPES.has(b.type) && (Array.isArray(b.tp) || (b.type === 'mark' && b.abzug != null)) ? { tp: Array.isArray(b.tp) ? b.tp.map(v => v == null || v === '' ? null : +v) : [], ...(b.type === 'mark' ? { abzug: b.abzug != null ? +b.abzug : TP_ABZUG } : {}) } : {}; // Teilpunkte (nur im Schlüssel)
      if (b.type === 'quiz') {
        out.blocks.push({ id: b.id, type: 'quiz', pts, ...(b.html ? { html: b.html } : {}), qs: (b.qs || []).map(q => ({ q: q.q || '', opts: shuffle((q.opts || []).map(o => ({ k: o.k, t: o.t || '' }))) })) });
        tasks.push({ id: b.id, type: 'quiz', pts, title, ...tpx, qs: (b.qs || []).map(q => ({ q: q.q || '', ok: (q.opts || []).filter(o => o.ok).map(o => o.k), opts: (q.opts || []).map(o => ({ k: o.k, t: o.t || '', ok: !!o.ok, fb: o.fb || '' })) })) });
        if ((b.qs || []).some(q => !(q.opts || []).some(o => o.ok))) warnings.push(`Quiz „${title}“: eine Frage hat keine richtige Antwort.`);
      } else if (b.type === 'gap') {
        const gaps = gapAnswers(b.html), x = { id: b.id, type: 'gap', pts, title: b.title || '', sub: b.sub || '', ...(b.intro ? { intro: b.intro } : {}), heft: !!b.heft, heftBg: b.heftBg || '', heftFont: b.heftFont || '', bank: !!b.bank, html: noAns(b.html), ...(b.lab ? { lab: labOf(b.lab) } : {}) };
        if (b.bank) x.words = shuffle(gaps.map(g => g[0]).concat(b.extra || []));
        out.blocks.push(x);
        tasks.push({ id: b.id, type: 'gap', pts, title, ...tpx, bank: !!b.bank, html: b.html || '', gaps, ...(b.lab ? { lab: labOf(b.lab) } : {}) });
        if (!gaps.length) warnings.push(b.lab ? `Bild beschriften „${title}“ hat kein Feld.` : `Lückentext „${title}“ hat keine Lücke.`);
        if (b.lab && !b.lab.img) warnings.push(`Bild beschriften „${title}“ hat kein Bild.`);
      } else if (b.type === 'match') {
        const P = b.pairs || [];
        out.blocks.push({ id: b.id, type: 'match', pts, title: b.title || '', ...(b.html ? { html: b.html } : {}), left: shuffle(P.map(p => ({ k: p.ka, t: p.a || '' }))), right: shuffle(P.map(p => ({ k: p.kb, t: p.b || '' }))) });
        tasks.push({ id: b.id, type: 'match', pts, title, ...tpx, pairs: P.map(p => ({ a: p.a || '', b: p.b || '', ka: p.ka, kb: p.kb })) });
      } else if (b.type === 'mark') {
        const { words, targets, tgroups } = markWords(b.html);
        out.blocks.push({ id: b.id, type: 'mark', pts, title: b.title || '', html: String(b.html || '').replace(/\{\{|\}\}/g, '') });
        tasks.push({ id: b.id, type: 'mark', pts, title, ...tpx, words, targets, tgroups });
        if (!targets.length) warnings.push(`Markieren „${title}“ hat kein Zielwort {{…}}.`);
      } else if (b.type === 'sort') {
        const items = []; (b.groups || []).forEach((g, gi) => (g.items || []).forEach(t => { if (String(t).trim()) items.push({ k: rid(), t: String(t), g: gi }); }));
        const groups = (b.groups || []).map(g => g.name || '');
        out.blocks.push({ id: b.id, type: 'sort', pts, title: b.title || '', gnames: groups, sitems: shuffle(items.map(x => ({ k: x.k, t: x.t }))) });
        tasks.push({ id: b.id, type: 'sort', pts, title, ...tpx, groups, items });
        if (groups.length < 2 || !items.length) warnings.push(`Sortieren „${title}“ braucht mindestens zwei Gruppen mit Begriffen.`);
      } else if (b.type === 'order') {
        const pool = (b.items || []).map(t => ({ k: rid(), t: String(t) }));
        out.blocks.push({ id: b.id, type: 'order', pts, title: b.title || '', words: !!b.words, opool: shuffle(pool) });
        tasks.push({ id: b.id, type: 'order', pts, title, ...tpx, words: !!b.words, pool, items: (b.items || []).map(String), alts: (b.alts || []).map(a => a.map(String)) });
        if (pool.length < 2) warnings.push(`${b.words ? 'Satzpuzzle' : 'Reihenfolge'} „${title}“ braucht mindestens zwei Teile.`);
      } else if (b.type === 'task') {
        const short = !!b.answer;
        out.blocks.push({ id: b.id, type: 'task', pts, title: b.title || '', html: b.html || '', img: b.img || '', ...(b.imgSize === 'gross' ? { imgSize: 'gross' } : {}), ...(short ? { short: true, answerPh: b.answerPh || '', ...(b.ansForm === 'bruch' ? { ansForm: 'bruch' } : {}) } : {}) });
        tasks.push({ id: b.id, type: 'task', pts, title, short, answer: b.answer || '', solution: b.solution || '' });
      } else if (b.type === 'essay') {
        out.blocks.push({ id: b.id, type: 'essay', pts, title: b.title || '', html: b.html || '', img: b.img || '', ...(b.imgSize === 'gross' ? { imgSize: 'gross' } : {}), lines: b.lines || 6, ...(b.hand ? { hand: true } : {}) });
        tasks.push({ id: b.id, type: 'essay', pts, title, rubric: (b.rubric || []).map(r => ({ t: r.t || '', p: +r.p || 0 })), solution: b.solution || '', ...(b.hand ? { hand: true } : {}) });
      } else if (b.type === 'app') {
        // Startcode gehört zur Aufgabe; erwartete Ausgabe, Pflicht-Code, Erwartungshorizont und Musterlösung nicht
        const files = (b.files || []).filter(f => f && (f.text || '').trim()).map(f => ({ name: String(f.name || ''), text: String(f.text) }));
        out.blocks.push({ id: b.id, type: 'app', pts, app: b.app || 'jpad', title: b.title || '', html: b.html || '', img: b.img || '', ...(b.imgSize === 'gross' ? { imgSize: 'gross' } : {}), files, ...(b.project ? { project: String(b.project) } : {}) });
        const t = { id: b.id, type: 'app', pts, title, app: b.app || 'jpad', expect: b.expect || '', expectAlt: (b.expectAlt || []).map(String).filter(w => w.trim()), compare: appCmp(b.compare), needs: (b.needs || []).filter(Boolean), rubric: (b.rubric || []).map(r => ({ t: r.t || '', p: +r.p || 0 })), solution: b.solution || '', files };
        tasks.push(t);
        if (appMode(t) === 'free') warnings.push(`${title}: ohne erwartete Ausgabe, Pflicht-Code oder Erwartungshorizont – du bewertest sie nach der Abgabe von Hand.`);
      } else if (b.type === 'apptask') {
        // probe-App: Vorlage gehört zur Aufgabe; Prüfung (Lösung) und Erwartungshorizont nur im Schlüssel. Die App selbst legt probe
        // in student.papps ab (sie steckt nicht im Dokument).
        out.blocks.push({ id: b.id, type: 'apptask', pts, title: b.title || '', html: b.html || '', img: b.img || '', ...(b.imgSize === 'gross' || b.imgSize === 'app' ? { imgSize: b.imgSize } : {}), app: String(b.app || ''), vorlage: String(b.vorlage || '') });
        const rubric = (b.rubric || []).map(r => ({ t: r.t || '', p: +r.p || 0 }));
        tasks.push({ id: b.id, type: 'papp', pts, title, app: String(b.app || ''), vorlage: String(b.vorlage || ''), ...(b.img && b.imgSize === 'app' ? { bild: b.img } : {}), pruefung: String(b.pruefung || ''), ...(b.appsol ? { loesung: String(b.appsol) } : {}), rubric }); // loesung: Musterlösung für die Lösungsansicht der App (nur im Schlüssel)
        if (!b.app) warnings.push(`${title}: keine App gewählt.`);
        if (!String(b.pruefung || '').trim() && !rubric.length) warnings.push(`${title}: ohne Prüfung und Erwartungshorizont – du bewertest sie nach der Abgabe von Hand.`);
      } else if (b.type === 'widget' && b.kind === 'experiment') {
        // Schülerfassung: Größen und Rechenvorschrift (zum Messen nötig), Auswertung ohne Antworten, keine Schlussfolgerung
        const V = (b.vars || []).map(v => ({ name: v.name || '', sym: v.sym || '', unit: v.unit || '', opts: (v.opts || []).map(o => ({ l: o.l || '', v: +o.v })), fixed: !!v.fixed, ...(v.fix ? { fix: v.fix } : {}) }));
        const main = b.main != null && V[b.main] ? b.main : Math.max(0, V.findIndex(v => !v.fixed)), egaps = gapAnswers(b.evalHtml);
        out.blocks.push({ id: b.id, type: 'widget', kind: 'experiment', pts, title: b.title || '', intro: b.intro || '', hyp: b.hyp || '', vars: V, res: { name: b.res?.name || '', sym: b.res?.sym || '', unit: b.res?.unit || '', f: b.res?.f || '' }, anim: b.anim || '', main,
          evalHtml: noAns(b.evalHtml), ewords: shuffle(egaps.map(g => g[0]).concat(b.extra || [])) });
        tasks.push({ id: b.id, type: 'experiment', pts, title: b.title ? strip(b.title) : 'Experiment', vars: V, main, need: Math.min(3, V[main]?.opts.length || 0), res: { name: b.res?.name || '', sym: b.res?.sym || '', unit: b.res?.unit || '' }, egaps, hyp: b.hyp || '', evalHtml: b.evalHtml || '' });
        if (!V.length) warnings.push(`Experiment „${title}“ hat keine Größen.`);
        if (V[main]?.fixed) warnings.push(`Experiment „${title}“: Die untersuchte Größe ist „fest“ – die Schüler können sie nicht verändern.`);
      } else if (SAFE_TYPES.has(b.type) || b.type === 'heading') {
        const c = clone(b); delete c.anim; out.blocks.push(c);
      } else if (b.type === 'page') {
        out.blocks.push({ id: b.id, type: 'page' }); // Seitenumbruch
      } else if (b.type === 'lock') {
        // Sperren gibt es in Prüfungen nicht
      } else warnings.push(`Baustein „${b.type}“ wird in Prüfungen nicht unterstützt und fehlt in der Schülerfassung.`);
    }
    if (!out.blocks.length) out.blocks.push({ id: rid(), type: 'text', html: '' });
    student.stations.push(out);
  }
  if (!tasks.length) warnings.push('Die Prüfung enthält keine Aufgabe.');
  // Teilaufgaben mischen (je Kind auf dem Gerät): „Mischen: nein“ für den ganzen Pfad bzw. je Baustein mitgeben
  if (d.nomix) student.nomix = true;
  const nm = new Set((d.stations || []).flatMap(s => (s.blocks || []).filter(b => b.nomix).map(b => b.id)));
  if (nm.size) for (const s of student.stations) for (const b of s.blocks) if (nm.has(b.id)) b.nomix = true;
  return { student, key: { v: 1, docId: d.id, title: strip(d.title), tasks }, warnings };
}

/**
 * Bewerten. opt (alles optional):
 *   manual   { id: Punkte }               – Punkte der Lehrkraft für Freitext
 *   override { id: Punkte }               – Neubewertung einer automatisch bewerteten Aufgabe
 *   accept   { id: { Lücke/Frage: [Antworten] } } – zusätzlich akzeptierte Antworten (Lücke bzw. kurze Antwort: Schlüssel 0)
 *   drop     [ids]                        – Aufgaben aus der Wertung nehmen
 */
export function gradeExam(key, answers = {}, opt = {}) {
  const drop = new Set(opt.drop || []);
  const items = key.tasks.map(t => {
    const a = answers?.[t.id], acc = opt.accept?.[t.id] || {};
    const it = { id: t.id, type: t.type, kind: taskKind(t), title: t.title, max: t.pts, pts: 0, auto: true, open: false, parts: [] };
    if (t.type === 'quiz') {
      t.qs.forEach((q, qi) => {
        const g = a?.[qi], o = q.opts.find(x => x.k === g);
        const ok = q.ok.includes(g) || (o && (acc[qi] || []).includes(o.k));
        it.parts.push({ label: t.qs.length > 1 ? strip(q.q) || `Frage ${qi + 1}` : 'Antwort', given: o ? strip(o.t) : '', ok: !!ok, expected: q.opts.filter(x => x.ok).map(x => strip(x.t)).join(' oder ') });
      });
    } else if (t.type === 'gap') {
      const oks = gapOks(t.html, t.gaps.length, a, (i, g) => { g = g ?? ''; const all = t.gaps[i].concat(acc[i] || []); return String(g).trim() !== '' && (t.bank ? all.some(x => normAns(x) === normAns(g)) : isAnswer(all.join('|'), g)); });
      t.gaps.forEach((alts, i) => it.parts.push({ label: `${t.lab ? 'Feld' : 'Lücke'} ${i + 1}`, given: String(a?.[i] ?? ''), ok: oks[i], expected: alts.join(' oder ') }));
    } else if (t.type === 'match') {
      t.pairs.forEach(p => {
        const g = a?.[p.kb], got = t.pairs.find(x => x.ka === g);
        it.parts.push({ label: strip(p.b), given: got ? strip(got.a) : '', ok: g === p.ka, expected: strip(p.a) });
      });
    } else if (t.type === 'mark') {
      const sel = new Set(Object.keys(a || {}).filter(k => a[k]).map(Number)), tg = new Set(t.targets);
      t.targets.forEach((i, j) => it.parts.push({ label: t.words[i], given: sel.has(i) ? 'markiert' : 'nicht markiert', ok: sel.has(i), expected: 'markieren', tg: t.tgroups?.[j] ?? j }));
      [...sel].filter(i => !tg.has(i)).sort((x, y) => x - y).forEach(i => it.parts.push({ label: t.words[i] ?? `Wort ${i + 1}`, given: 'markiert', ok: false, expected: 'nicht markieren', wrong: true }));
    } else if (t.type === 'sort') {
      t.items.forEach(x => { const g = a?.[x.k]; it.parts.push({ label: strip(x.t), given: g != null ? strip(t.groups[g] ?? '') : '', ok: g === x.g, expected: strip(t.groups[x.g]) }); });
    } else if (t.type === 'order') {
      const byK = Object.fromEntries(t.pool.map(x => [x.k, x.t])), seq = (Array.isArray(a) ? a : []).map(k => byK[k]).filter(x => x != null), g = seq.map(ordNorm);
      let best = null;
      for (const s of [t.items, ...(t.alts || [])]) { const hit = lcsHits(s.map(ordNorm), g), n = hit.filter(Boolean).length; if (!best || n > best.n) best = { s, hit, n }; }
      const used = new Set(), idx = x => { const i = t.items.findIndex((y, j) => !used.has(j) && ordNorm(y) === ordNorm(x)); used.add(i); return i; }; // Teil der Lösung (für Teilpunkte bei „Auch richtig“)
      best.s.forEach((x, i) => { const p = g.indexOf(ordNorm(x)); it.parts.push({ label: strip(x), given: p < 0 ? '' : `an Stelle ${p + 1}`, ok: best.hit[i], expected: `an Stelle ${i + 1}`, ti: idx(x) }); });
      it.answer = seq.map(strip).join(t.words ? ' ' : ' | ').replace(/^./, c => t.words ? c.toUpperCase() : c);
    } else if (t.type === 'task' && t.short) {
      const g = typeof a === 'string' ? a : '';
      it.parts.push({ label: 'Antwort', given: g, ok: isAnswer([t.answer].concat(acc[0] || []).join('|'), g), expected: String(t.answer).split('|').join(' oder ') });
    } else if (t.type === 'app') {
      it.text = appText(a); it.app = t.app; it.files = a?.files || [];
      it.parts = appParts(t, a);
      if (appMode(t) !== 'auto') {
        it.auto = false;
        const m = opt.manual?.[t.id];
        if (m == null) { it.open = true; it.pts = null; } else it.pts = Math.max(0, Math.min(t.pts, +m || 0));
        // Vorschlag aus den automatischen Prüfungen (nur Hilfe für die Lehrkraft)
        if (it.parts.length) it.suggest = halfFloor(t.pts * it.parts.filter(p => p.ok).length / it.parts.length);
      }
    } else if (t.type === 'papp') {
      // probe-App: Ergebnis der Prüfung der App (bei der Lehrkraft ausgewertet) → Punkte × Anteil; mit Erwartungshorizont bewertet die Lehrkraft
      const c = opt.appCheck?.[t.id], has = a && a.state != null;
      it.app = t.app; it.text = has ? (a.summary?.text || 'in der App bearbeitet') : ''; it.papp = true;
      if (t.pruefung) it.parts.push({ label: `Prüfung der App (${t.pruefung.length > 70 ? t.pruefung.slice(0, 68) + ' …' : t.pruefung})`, given: !has ? 'nicht bearbeitet' : c ? `${Math.round(c.score * 100)} %${c.note ? ' – ' + c.note : ''}` : 'wird geprüft …', ok: has && !!c && c.score >= 1, expected: '', score: has && c ? c.score : 0 });
      const manual = (t.rubric || []).length || !t.pruefung;
      if (manual) {
        it.auto = false; const m = opt.manual?.[t.id];
        if (m == null) { it.open = true; it.pts = null; } else it.pts = Math.max(0, Math.min(t.pts, +m || 0));
        if (has && c) it.suggest = halfFloor(t.pts * c.score);
      } else if (has && !c) { it.auto = false; it.open = true; it.pts = null; it.checking = true; } // Prüfung der App steht noch aus
      // sonst automatisch: Teilpunkte nach score (unten)
    } else if (t.type === 'experiment') {
      const rows = (a?.rows || []).filter(r => Array.isArray(r?.s)), mv = t.main, V = t.vars, need = t.need || 1, mvar = V[mv] || { name: 'Größe', opts: [] };
      const val = (i, oi) => { const v = V[i], o = v?.opts[oi]; return o ? `${String(o.v).replace('.', ',')}${v.unit ? ' ' + v.unit : ''}` : '?'; };
      const distinct = new Set(rows.map(r => r.s[mv])).size;
      // fair: eine Gruppe von Messungen, in der alle anderen Größen gleich sind und die untersuchte Größe genug verschiedene Werte hat
      const groups = new Map(); rows.forEach(r => { const k = r.s.filter((_, i) => i !== mv).join(','); if (!groups.has(k)) groups.set(k, new Set()); groups.get(k).add(r.s[mv]); });
      const fairN = Math.max(0, ...[...groups.values()].map(g => g.size));
      it.parts.push({ label: `Messungen mit verschiedenen Werten für ${mvar.name}`, given: `${distinct} verschiedene Werte`, ok: distinct >= need, expected: `mindestens ${need}` });
      it.parts.push({ label: `Faire Messreihe (nur ${mvar.name} verändert)`, given: rows.length ? (fairN >= need ? 'ja' : `nein – höchstens ${fairN} Werte bei sonst gleichen Größen`) : 'keine Messung', ok: fairN >= need, expected: `${need} Werte, alle anderen Größen gleich` });
      t.egaps.forEach((alts, i) => { const g = a?.e?.['e' + i], all = alts.concat(acc['e' + i] || acc[i] || []); it.parts.push({ label: `Auswertung, Lücke ${i + 1}`, given: String(g ?? ''), ok: g != null && String(g).trim() !== '' && all.some(x => normAns(x) === normAns(g)), expected: alts.join(' oder ') }); });
      const fill = (html, ph, got) => { let i = 0; return strip(String(html || '').replace(GAP_RE, () => { const v = got?.[ph + i++]; return ` [${v != null && String(v).trim() ? v : '___'}] `; })); };
      it.text = [/\[\[/.test(t.hyp) ? 'Hypothese (ohne Punkte): ' + fill(t.hyp, 'h', a?.h) : '', rows.length ? 'Messungen:\n' + rows.map((r, k) => `${k + 1}) ${r.s.map((oi, i) => `${V[i]?.sym} = ${val(i, oi)}`).join(', ')} → ${t.res.sym} = ${String(Math.round(r.y * 100) / 100).replace('.', ',')}${t.res.unit ? ' ' + t.res.unit : ''}`).join('\n') : 'Keine Messung.'].filter(Boolean).join('\n');
    } else { // Freitext: bewertet die Lehrkraft
      it.auto = false; it.text = typeof a === 'string' ? a : '';
      // Handschrift: Foto als Schwarz-Weiß-Bild (nur data:image); als Text steht nur ein Hinweis da (z. B. für KI-Hilfen und Protokolle)
      if (t.hand) { const img = a && typeof a === 'object' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(a.img || '') ? a.img : ''; it.hand = true; it.img = img; it.text = img ? '[Handschriftliche Lösung als Foto]' : ''; }
      const m = opt.manual?.[t.id];
      if (m == null) { it.open = true; it.pts = null; } else it.pts = Math.max(0, Math.min(t.pts, +m || 0));
    }
    if (it.auto && t.tp && TP_TYPES.has(t.type)) tpGrade(t, it);
    else if (it.auto) {
      const n = it.parts.length, good = it.parts.reduce((s, p) => s + (p.score != null ? p.score : p.ok ? 1 : 0), 0); // score: Teilpunkte (App-Prüfung)
      it.pts = n ? halfFloor(t.pts * good / n) : 0;
    }
    // Auf Papier weitergearbeitet: die Lehrkraft hat ein Foto der Lösung ergänzt (answers.__paper[id], Schwarz-Weiß-Scan). Dann zählt die Aufgabe wie eine
    // handschriftliche: Foto statt digitaler Antwort, Punkte nur von Hand (keine automatische Bewertung, keine KI); die digitale Antwort bleibt für die Lehrkraft sichtbar.
    const pp = answers?.__paper?.[t.id];
    if (typeof pp === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(pp)) {
      const prev = it.hand ? '' : String(it.text || it.answer || it.parts.map(q => `${q.label}: ${q.given || '–'}`).join('\n') || '');
      for (const k of ['suggest', 'checking', 'abzug', 'answer', 'papp', 'files']) delete it[k];
      Object.assign(it, { hand: true, paper: true, img: pp, auto: false, parts: [], text: '[Auf Papier ergänzte Lösung als Foto]', ...(prev ? { digital: prev } : {}) });
      const m = opt.manual?.[t.id]; if (m == null) { it.open = true; it.pts = null; } else { it.open = false; it.pts = Math.max(0, Math.min(t.pts, +m || 0)); }
    }
    if (opt.override?.[t.id] != null) { it.pts = Math.max(0, Math.min(t.pts, +opt.override[t.id] || 0)); it.open = false; it.overridden = true; }
    if (drop.has(t.id)) { it.dropped = true; it.max = 0; it.pts = 0; it.open = false; }
    return it;
  });
  const total = items.reduce((s, x) => s + (x.pts || 0), 0), max = items.reduce((s, x) => s + x.max, 0);
  return { items, total, max, pct: max ? 100 * total / max : 0, pending: items.filter(x => x.open).length };
}

/** Teilpunkte vergeben: jeder richtige Teil bringt seine Punkte (p.w = möglich, p.got = erreicht); Markieren: Abzug je falscher Markierung */
function tpGrade(t, it) {
  const P = it.parts;
  if (t.type === 'mark') {
    const G = (t.tgroups || []).length ? Math.max(...t.tgroups) + 1 : t.targets.length, W = tpResolve(t.tp, G, t.pts), size = new Array(G).fill(0);
    P.forEach(p => { if (!p.wrong) size[p.tg] = (size[p.tg] || 0) + 1; });
    P.forEach(p => { p.w = p.wrong ? 0 : (W[p.tg] || 0) / (size[p.tg] || 1); });
  } else {
    const n = t.type === 'order' ? t.items.length : P.length, W = tpResolve(t.tp, n, t.pts);
    P.forEach((p, i) => { p.w = W[t.type === 'order' ? p.ti : i] || 0; });
  }
  let sum = 0; P.forEach(p => { p.got = p.ok ? p.w : 0; sum += p.got; });
  const wrong = P.filter(p => p.wrong).length; if (t.type === 'mark' && wrong) { it.abzug = wrong * (t.abzug ?? TP_ABZUG); sum -= it.abzug; }
  it.tp = true; it.pts = halfFloor(Math.max(0, Math.min(t.pts, sum)));
}

/** Note 1–6 nach Notenschlüssel (Grenzen in Prozent, aufsteigend: ab key[0] % Note 5 … ab key[4] % Note 1) */
export function gradeFor(pct, key = GRADE_KEY) { let n = 6; key.forEach((g, i) => { if (pct >= g - 1e-9) n = 5 - i; }); return n; }
/** 0–15 Punkte nach Abitur-Tabelle (Grenzen in Prozent, aufsteigend für 1 … 15 Punkte) */
export function pointsFor(pct, key = POINTS_KEY) { let n = 0; key.forEach((g, i) => { if (pct >= g - 1e-9) n = i + 1; }); return n; }
