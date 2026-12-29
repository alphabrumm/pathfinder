// probe-Apps: kleine HTML-Apps (z. B. „Zellaufbau“), die links neben einem Lernpfad laufen.
// Eine probe-App ist EINE HTML-Datei. Sie enthält ihren Steckbrief als
//   <script type="application/json" id="probe-app">{ "name": …, "events": [ … ] }</script>
// und läuft in einem abgeschotteten Rahmen (sandbox="allow-scripts", eigener Ursprung, Content-Security-Policy ohne Netz):
// kein Zugriff auf probe, keine Verbindungen nach außen. Sie spricht nur per postMessage mit dem Player:
//
//   App → Player  { type:'probe-app', action:'ready', v:1 }                    sobald sie bereit ist (wiederholen, bis load kommt)
//   Player → App  { type:'probe-app', action:'load', state, readonly }         gespeicherter Stand (null = neu) bzw. nur ansehen
//   App → Player  { type:'probe-app', action:'state', state, summary? }        nach Änderungen; state = kleines JSON (≤ 200 kB),
//                                                                             summary = { pct, text } für die Lehrkraft
//   App → Player  { type:'probe-app', action:'event', name, data? }           etwas ist passiert – App-Aufgaben im Lernpfad prüfen das
//   Player → App  { type:'probe-app', action:'flush', req }                   sofort „state“ mit req schicken
//   App → Player  { type:'probe-app', action:'error', msg }                   (vom Player eingesetzter Fehlermelder)
//   Player → App  { type:'probe-app', action:'task', task:{ id, title, vorlage, pruefung } }   (v2) eine App-Aufgabe wird geöffnet:
//                                                                             Vorlage laden (Text oder data:-URL), Prüfung merken
//                                                                             (v6) task.bild: Bild der Aufgabe („Bild: …“) als data:-URL, für Apps, die
//                                                                             ein Bild der Lehrkraft zeigen (z. B. „Diagramme“, Vorlage „typ: bild“)
//   Player → App  { type:'probe-app', action:'bilder', bilder:{ id: data:-URL } }   (v6) Bilder aller Aufgaben beim Ansehen eines Standes (dann kommt
//                                                                             kein „task“) – Bilder gehören nie in den Stand
//   App → Player  { type:'probe-app', action:'solved', task: id }             (v2) die geöffnete Aufgabe ist gelöst (Prüfung erfüllt)
//   Player → App  load mit exam: true                                         (v3, Prüfungsmodus) in einer Prüfung: KEINE Rückmeldung, ob etwas
//                                                                             richtig ist; „task“ kommt ohne Prüfung (Lösungen nie auf Schüler-Geräten)
//   Player → App  { type:'probe-app', action:'check', req, task:{ id, vorlage, pruefung } }   (v3) Bewertung bei der Lehrkraft: Prüfung am
//                                                                             geladenen Stand auswerten, NICHTS verändern (auch bei readonly)
//   App → Player  { type:'probe-app', action:'checked', req, ok, score?, note? }   ok = erfüllt; score 0–1 für Teilpunkte; note = kurze Begründung
//   Steckbrief „pruefungsmodus“: true – die App kann exam und check (nur solche Apps gibt es in Prüfungen)
//   Player → App  { type:'probe-app', action:'loesung', task:{ id, title, vorlage, pruefung, loesung } }   (v4) Lösungsansicht der Lehrkraft:
//                                                                             die Musterlösung der Aufgabe schreibgeschützt zeigen – aus „loesung“
//                                                                             (```loesung-Block, Format im Steckbrief) bzw. sonst aus der Prüfung.
//                                                                             NICHTS speichern, keinen Stand melden; danach kommt kein „task“.
//   App → Player  { type:'probe-app', action:'loesung-ok', task: id, ok, note? }   (v4) Lösung gezeigt (ok) bzw. warum nicht (note)
//   Steckbrief „loesungsansicht“: true – die App kann „loesung“; „loesung“ (Format des Lösungsblocks), „loesungBeispiel“
//   Lösungen kommen nie auf Schüler-Geräte: der Player schickt „loesung“ nur in der Lösungsansicht des Editors und in der Korrektur.
//   Player → App  { type:'probe-app', action:'text', req, task:{ id, vorlage, pruefung } }   (v5) Korrektur: den geladenen Stand als lesbaren Text
//                                                                             (z. B. für die KI-Korrektur) – ändert nichts, nur bei der Lehrkraft
//   App → Player  { type:'probe-app', action:'text-ok', req, text }               text ≤ 12 000 Zeichen (Tabellen, Diagramme, Code … in Worten)
//   Steckbrief „korrekturtext“: true – die App kann „text“
//
// Steckbrief (Pflicht: name, events): name, icon (ein Emoji), beschreibung, fach (leer = alle Fächer), jg (z. B. "5-7"), version,
// events: [{ name, text }], summary (was „pct“ bedeutet), layout ('geteilt' | 'nur-app'), regeln (Hinweise für die KI, die den
// Lernpfad dazu schreibt), lernpfad (optional: pathfinder-Dokument als eingebauter Beispiel-Lernpfad),
// vorlagen (v2: wie eine Vorlage aussieht, z. B. „GeoGebra-Befehle, einer pro Zeile“), pruefung (v2: wie eine Prüfung geschrieben wird),
// vorlageBeispiel / pruefungBeispiel (v2: je ein Beispiel – der probe-Check probiert es aus).

export const PAPP_VERSION = 2;
const MAX_HTML = 12e6, MAX_STATE = 2e5; // App bis 12 MB (z. B. mit Musik- oder Bilddaten)
/** keine Verbindungen nach außen: nur eingebettete Daten (data:, blob:) */
export const PAPP_CSP = "default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Design der App („theme“ im Steckbrief): Lernpfade zur App sehen aus wie die App ----------
 * Nur feste Bausteine, kein freies CSS (das könnte Aufgaben verdecken, Lösungen zeigen oder etwas nachladen).
 *   "theme": { "palette": "Meer" | "Hack" | "Lumi"            (statt eigener Farben) oder
 *              "farben": { "hell": { "hintergrund", "flaeche", "schrift", "linien", "akzent1", "akzent2", "knoepfe"?, "kopf"?: [1–3], "kopfschrift"? }, "dunkel": { … }? },
 *              "stationen": "eckig | rund | skizziert", "bausteine": "leicht rund, Schatten, getönt", "knoepfe": "Pille, gefüllt",
 *              "schrift": "Pixel | schlicht | elegant | Handwriting | eigene",
 *              "eigeneSchrift": { "name", "datei": "data:font/woff2;base64,…" (≤ 250 KB), "lizenz": freie Lizenz (z. B. SIL Open Font License 1.1), "quelle", "gewicht"? },
 *              "trenner": "Linie | Doppelt | Gestrichelt | Punkte | Welle | keiner", "muster": "Punkte | Raster | keins | ein Zeichen",
 *              "deko": "Motiv für die Dekorationen der KI, z. B. herunterhängende Kabel, Platinen" }
 * → m.theme (Werte wie doc.design; pathfinder: themeToDesign) */
const nrm = s => String(s || '').trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const TW = { // wie DESIGN_WORDS in pftext.js
  shape: { eckig: 'eckig', rund: 'rund', skizziert: 'skizze', skizze: 'skizze' },
  corner: { eckig: 'eckig', 'leicht rund': 'leicht', leicht: 'leicht', rund: 'rund', 'stark rund': 'rund' },
  frame: { 'ohne rahmen': 'keiner', 'kein rahmen': 'keiner', keiner: 'keiner', ohne: 'keiner', duenn: 'duenn', kraeftig: 'kraeftig', schatten: 'schatten', pixel: 'pixel' },
  fill: { flaeche: 'flaeche', weiss: 'flaeche', durchsichtig: 'transparent', transparent: 'transparent', getoent: 'getoent' },
  btn: { eckig: 'eckig', rund: 'rund', pille: 'pille' }, btnStyle: { gefuellt: 'gefuellt', umrandet: 'umrandet', pixel: 'pixel' },
};
const twords = (v, keys, bad) => { const o = {}; for (const w of String(v || '').split(/\s*[,;·]\s*|\s+und\s+/)) { const x = nrm(w); if (!x) continue; const k = keys.find(k => TW[k][x] && !(k in o)) || keys.find(k => TW[k][x]); if (k) o[k] = TW[k][x]; else bad.push(w.trim()); } return o; };
/** Namen der Farbpaletten (wie PALETTES in pathfinder.js) */
export const PAL_NAMES = ['Pastell', 'Meer', 'Wald', 'Sonnenuntergang', 'Lavendel', 'Bonbon', 'Papier', 'Schiefer', 'Retro-Arcade', 'Nacht', 'Tafel', 'Terminal', 'Comic', 'Bauplan', 'Synthwave', 'Aquarell', 'Weihnachten'];
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const rgb = h => { h = h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const FONT_LIC = /open font licen[cs]e|\bofl\b|apache|ubuntu font licen[cs]e|\bcc0\b|public domain|gemeinfrei|\bmit\b|bitstream vera|gust font/i;
/** normalisiertes Design der App → Angaben für doc.design (wie themeToDesign in pathfinder.js; PAL_NAMES hat die Reihenfolge von PALETTES) */
export function themeDesign(th) {
  if (!th) return null; const d = {};
  if (th.colors) { d.theme = 'eigen'; d.colors = JSON.parse(JSON.stringify(th.colors)); }
  else if (th.palette === 'grid' || th.palette === 'lumi' || ['notiz', 'zeitung', 'chat', 'album', 'forscher', 'karte', 'level'].includes(th.palette)) d.theme = th.palette;
  else if (th.palette && PAL_NAMES.includes(th.palette)) { d.pal = PAL_NAMES.indexOf(th.palette); d.theme = 'standard'; }
  for (const k of ['shape', 'corner', 'frame', 'fill', 'btn', 'btnStyle', 'divider', 'pattern', 'font']) if (th[k]) d[k] = th[k];
  if (th.fontFile) d.fontFile = { ...th.fontFile };
  return Object.keys(d).length ? d : null;
}
export const MAX_FONT = 256000; // eigene Schrift: höchstens 250 KB (steckt in jedem Lernpfad mit der App)
export function normTheme(t, errors = [], warnings = []) {
  if (t == null) return null;
  const E = x => errors.push('Design der App („theme“): ' + x), W = x => warnings.push('Design der App („theme“): ' + x);
  if (typeof t !== 'object' || Array.isArray(t)) { E('muss ein Objekt { … } sein.'); return null; }
  t = { ...t }; // häufige Verwechslungen der KI großzügig verstehen
  if (!t.farben && !t.colors && (t.hell || t.dunkel)) { t.farben = { ...(t.hell ? { hell: t.hell } : {}), ...(t.dunkel ? { dunkel: t.dunkel } : {}) }; delete t.hell; delete t.dunkel; }
  for (const [a, b] of [['station', 'stationen'], ['baustein', 'bausteine'], ['knopf', 'knoepfe'], ['font', 'schrift'], ['trennstrich', 'trenner']]) if (t[a] != null && t[b] == null) { t[b] = t[a]; delete t[a]; }
  const th = {}, bad = [];
  const F = t.farben || t.colors;
  if (F && typeof F === 'object') {
    const KEYS = [['hintergrund', 'bg'], ['flaeche', 'surface'], ['schrift', 'ink'], ['linien', 'line'], ['akzent1', 'a1'], ['akzent2', 'a2']];
    const one = (c, mode) => {
      if (!c || typeof c !== 'object') return null;
      const g = k => { const v = c[k] ?? c[k.replace('ae', 'ä').replace('oe', 'ö')]; return typeof v === 'string' ? v.trim() : v; }, o = {};
      for (const [k, ik] of KEYS) { const v = g(k) ?? c[ik]; if (!HEX.test(v || '')) { E(`Farbe „${k}“ (${mode}) fehlt oder ist keine Hex-Farbe wie #1f6f8b.`); return null; } o[ik] = v.toLowerCase(); }
      const kn = g('knoepfe') ?? c.a3; if (kn != null) { if (HEX.test(kn)) o.a3 = kn.toLowerCase(); else W(`„knoepfe“ (${mode}) ist keine Hex-Farbe – Akzent 2 wird genommen.`); }
      const kp = c.kopf; if (kp != null) { const L = (Array.isArray(kp) ? kp : [kp]).filter(x => HEX.test(x)).slice(0, 3); if (L.length) o.kopf = L.map(x => x.toLowerCase()); else W(`„kopf“ (${mode}) braucht 1–3 Hex-Farben.`); }
      const ks = g('kopfschrift') ?? c.kopfInk; if (ks != null && HEX.test(ks)) o.kopfInk = ks.toLowerCase();
      // Lesbarkeit: Schrift auf Hintergrund und Fläche (WCAG: 4,5 : 1)
      for (const [x, n] of [['bg', 'Hintergrund'], ['surface', 'Fläche']]) { const k = contrast(o.ink, o[x]); if (k < 3) E(`Schrift und ${n} (${mode}) haben zu wenig Kontrast (${k.toFixed(1)} : 1, mindestens 4,5 : 1) – Schüler können das kaum lesen.`); else if (k < 4.5) W(`Schrift und ${n} (${mode}) haben wenig Kontrast (${k.toFixed(1)} : 1, empfohlen mindestens 4,5 : 1).`); }
      if (contrast(o.a1, o.surface) < 3) W(`Akzent 1 (${mode}, für Überschriften und Links) hebt sich kaum von der Fläche ab.`);
      if (o.kopf && o.kopfInk && contrast(o.kopfInk, o.kopf[1] || o.kopf[0]) < 3) W(`Kopfschrift und Kopf (${mode}) haben wenig Kontrast.`);
      return o;
    };
    const l = F.hell ? one(F.hell, 'hell') : null, d = F.dunkel ? one(F.dunkel, 'dunkel') : null;
    if (!F.hell && !F.dunkel) E('„farben“ braucht „hell“ und/oder „dunkel“.');
    if (l && lum(l.bg) < .18) W('„hell“ hat einen dunklen Hintergrund – gemeint ist der helle Modus.');
    if (d && lum(d.bg) > .4) W('„dunkel“ hat einen hellen Hintergrund – gemeint ist der dunkle Modus.');
    if (l || d) th.colors = { ...(l ? { l } : {}), ...(d ? { d } : {}) };
  } else if (t.palette) {
    const p = nrm(t.palette);
    if (p === 'hack') th.palette = 'grid'; else if (p === 'lumi') th.palette = 'lumi'; else if (p === 'notizbuch' || p === 'notiz') th.palette = 'notiz'; else if (p === 'zeitung') th.palette = 'zeitung'; else if (p === 'chat') th.palette = 'chat'; else if (p === 'stickeralbum' || p === 'album') th.palette = 'album'; else if (p === 'forscherheft' || p === 'forscher') th.palette = 'forscher'; else if (p === 'schatzkarte' || p === 'karte') th.palette = 'karte'; else if (p === 'levelauswahl' || p === 'level-auswahl' || p === 'level') th.palette = 'level';
    else { const n = PAL_NAMES.find(x => nrm(x) === p); if (n) th.palette = n; else E(`Farbpalette „${t.palette}“ gibt es nicht. Möglich: ${PAL_NAMES.join(', ')}, Hack, Lumi, Notizbuch, Zeitung, Chat, Stickeralbum, Forscherheft, Schatzkarte, Level-Auswahl – oder eigene „farben“.`); }
  }
  if (t.stationen) Object.assign(th, twords(t.stationen, ['shape'], bad));
  if (t.bausteine) Object.assign(th, twords(t.bausteine, ['corner', 'frame', 'fill'], bad));
  const kn = t.knoepfe ?? t['knöpfe']; if (kn) Object.assign(th, twords(kn, ['btn', 'btnStyle'], bad));
  if (bad.length) W(`unbekannte Angaben (werden nicht beachtet): ${bad.join(', ')}. Möglich – stationen: eckig | rund | skizziert; bausteine: eckig | leicht rund | rund, ohne Rahmen | dünn | kräftig | Schatten | Pixel, Fläche | durchsichtig | getönt; knoepfe: eckig | rund | Pille, gefüllt | umrandet | Pixel.`);
  const tr = nrm(t.trenner); if (tr) { if (['linie', 'doppelt', 'gestrichelt', 'punkte', 'welle', 'keiner'].includes(tr)) th.divider = tr; else W('„trenner“: Linie, Doppelt, Gestrichelt, Punkte, Welle oder keiner.'); }
  if (t.muster) { const mu = nrm(t.muster); th.pattern = ['punkte', 'raster', 'keins'].includes(mu) ? mu : [...String(t.muster).trim()].slice(0, 2).join(''); }
  const sf = nrm(t.schrift);
  if (sf) {
    const FN = { pixel: 'pixel', schlicht: 'schlicht', elegant: 'elegant', handwriting: 'hand', handschrift: 'hand', hand: 'hand', eigene: 'eigen', eigen: 'eigen' };
    const hit = FN[sf] || Object.keys(FN).find(k => new RegExp(`\\b${k}\\b`).test(sf)) && FN[Object.keys(FN).find(k => new RegExp(`\\b${k}\\b`).test(sf))];
    if (!hit) W('„schrift“ ist genau eines der Wörter Pixel, schlicht, elegant, Handwriting oder eigene – keine CSS-Schriftliste; wird nicht beachtet.'); else th.font = hit;
  }
  const es = t.eigeneSchrift;
  if (es || th.font === 'eigen') {
    const src = String(es?.datei || es?.src || '').trim(), lic = String(es?.lizenz || '').trim(), q = String(es?.quelle || '').trim();
    const ok = [];
    if (!es) E('„schrift“: eigene – dann gehört „eigeneSchrift“ mit Datei, Lizenz und Quelle in den Steckbrief.');
    else if (!/^data:font\/woff2;base64,[A-Za-z0-9+/]+=*$/.test(src)) E('„eigeneSchrift.datei“ muss eine eingebettete WOFF2-Schrift sein: data:font/woff2;base64,…');
    else {
      const b64 = src.slice(src.indexOf(',') + 1), bytes = Math.floor(b64.length * 3 / 4) - (b64.match(/=*$/)[0].length);
      let magic = ''; try { magic = atob(b64.slice(0, 8)).slice(0, 4); } catch (e) { }
      if (magic !== 'wOF2') E('„eigeneSchrift.datei“ ist keine WOFF2-Schrift.');
      else if (bytes > MAX_FONT) E(`Die eigene Schrift ist zu groß (${Math.round(bytes / 1024)} KB, höchstens 250 KB) – sie steckt in jedem Lernpfad mit der App. Tipp: nur lateinische Zeichen samt Umlauten (Subset) und nur eine Schriftstärke.`);
      else ok.push(1);
      if (!lic) E('Bei der eigenen Schrift fehlt die Lizenz („eigeneSchrift.lizenz“). Erlaubt sind nur freie Schriften (z. B. SIL Open Font License) – gekaufte Schriften dürfen nicht weitergegeben werden.');
      else if (!FONT_LIC.test(lic)) E(`Die Lizenz der eigenen Schrift („${lic.slice(0, 60)}“) ist keine bekannte freie Lizenz. Erlaubt sind z. B. SIL Open Font License, Apache 2.0, Ubuntu Font Licence, CC0, MIT.`);
      else ok.push(1);
      if (!q) E('Bei der eigenen Schrift fehlt die Herkunft („eigeneSchrift.quelle“, z. B. die Seite des Schriftprojekts).'); else ok.push(1);
    }
    if (ok.length === 3) { th.font = 'eigen'; th.fontFile = { name: String(es.name || 'eigene Schrift').trim().slice(0, 40), src, lizenz: lic.slice(0, 120), quelle: q.slice(0, 200), ...(+es.gewicht >= 100 && +es.gewicht <= 900 ? { w: Math.round(+es.gewicht / 100) * 100 } : {}) }; }
    else if (th.font === 'eigen') delete th.font;
  }
  if (t.deko) th.motiv = String(t.deko).trim().slice(0, 300);
  for (const k of Object.keys(t)) if (!['palette', 'farben', 'colors', 'stationen', 'bausteine', 'knoepfe', 'knöpfe', 'schrift', 'eigeneSchrift', 'trenner', 'muster', 'deko', 'css', 'style'].includes(k)) W(`unbekanntes Feld „${k}“ – wird nicht beachtet.`);
  if (t.css || t.style) E('freies CSS („css“/„style“) ist nicht erlaubt – nur die festen Angaben (farben, stationen, bausteine, knoepfe, schrift, trenner, muster, deko).');
  return Object.keys(th).length ? th : null;
}

/** Steckbrief aus dem HTML lesen und prüfen → { m, errors, warnings } */
export function readManifest(html) {
  const errors = [], warnings = [];
  const g = String(html || '').match(/<script[^>]*id=["']probe-app["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!g) return { m: null, errors: ['Der Steckbrief fehlt: <script type="application/json" id="probe-app">{ … }</script>'], warnings };
  let raw; try { raw = JSON.parse(g[1]); } catch (e) { return { m: null, errors: ['Der Steckbrief ist kein gültiges JSON: ' + e.message], warnings }; }
  return normManifest(raw, errors, warnings);
}
/** Höchstlängen im Steckbrief (Zeichen). Was darüber liegt, käme nicht bei der KI an – der probe-Check warnt davor. */
const LIM = { beschreibung: 1000, fach: 80, regeln: 16000, vorlagen: 9000, pruefung: 5000, loesung: 3000, ereignis: 300 };
export function normManifest(raw, errors = [], warnings = []) {
  const s = (v, n) => String(v ?? '').trim().slice(0, n);
  for (const k of Object.keys(LIM)) { const n = k === 'ereignis' ? Math.max(0, ...(Array.isArray(raw?.events) ? raw.events : []).map(e => String(e?.text ?? '').trim().length)) : String(raw?.[k] ?? '').trim().length;
    if (n > LIM[k]) warnings.push(`Steckbrief: „${k}“ ist zu lang (${n} Zeichen, höchstens ${LIM[k]}) – das Ende wird abgeschnitten und kommt bei der KI nicht an.`); }
  const m = {
    name: s(raw?.name, 60), icon: s(raw?.icon, 8) || '🧩', beschreibung: s(raw?.beschreibung, LIM.beschreibung), fach: s(raw?.fach, LIM.fach), jg: s(raw?.jg, 12),
    version: s(raw?.version, 20) || '1', summary: s(raw?.summary, 200), layout: raw?.layout === 'nur-app' ? 'nur-app' : 'geteilt', regeln: s(raw?.regeln, LIM.regeln),
    events: (Array.isArray(raw?.events) ? raw.events : []).slice(0, 40).map(e => ({ name: s(e?.name, 40).replace(/[^a-z0-9_-]/gi, '-').toLowerCase(), text: s(e?.text, LIM.ereignis) })).filter(e => e.name),
    ...(raw?.lernpfad && typeof raw.lernpfad === 'object' && Array.isArray(raw.lernpfad.stations) ? { lernpfad: raw.lernpfad } : {}),
    ...(typeof (raw?.demo ?? raw?.lernpfadText) === 'string' && (raw.demo ?? raw.lernpfadText).trim() ? { lernpfadText: (raw.demo ?? raw.lernpfadText).slice(0, 60000) } : {}), // Demo-Lernpfad im pathfinder-Textformat („demo“, früher „lernpfadText“)
    vorlagen: s(raw?.vorlagen, LIM.vorlagen), pruefung: s(raw?.pruefung, LIM.pruefung), vorlageBeispiel: s(raw?.vorlageBeispiel, 4000), pruefungBeispiel: s(raw?.pruefungBeispiel, 400),
    pruefungsmodus: raw?.pruefungsmodus === true, mikrofon: raw?.mikrofon === true, speicher: raw?.speicher === true,
    korrekturtext: typeof raw?.korrekturtext === 'boolean' ? raw.korrekturtext : undefined, // (v5) Stand als Text für die Korrektur (fehlt: unbekannt, dann fragen)
    loesungsansicht: raw?.loesungsansicht === true, loesung: s(raw?.loesung, LIM.loesung), loesungBeispiel: s(raw?.loesungBeispiel, 4000), // (v4) Musterlösung in der App zeigen
  };
  if (m.pruefungsmodus && !m.pruefung) errors.push('„pruefungsmodus“: true braucht „pruefung“ (das Format der Bedingung, die die App bei der Bewertung auswertet).');
  { const th = normTheme(raw?.theme, errors, warnings); if (th) m.theme = th; }
  if (!m.name) errors.push('Im Steckbrief fehlt „name“.');
  if (!m.lernpfad && !m.lernpfadText) errors.push('Die App bringt keinen Demo-Lernpfad mit („demo“ im Steckbrief): Jede probe-App braucht einen kleinen Lernpfad, der ihre Grundfunktionen vorstellt.');
  if (!m.events.length && !m.pruefung) errors.push('Die App meldet nichts, was der Lernpfad prüfen kann: Im Steckbrief stehen weder Ereignisse („events“) noch Prüfungen („pruefung“).');
  if (!m.loesungsansicht && (m.pruefung || m.vorlagen)) warnings.push('Die App kann keine Lösungsansicht („loesungsansicht“: true, Nachricht „loesung“) – die Lehrkraft sieht die Musterlösung dann nicht in der App.');
  if (m.vorlagen && !m.vorlageBeispiel) warnings.push('Im Steckbrief steht „vorlagen“, aber kein „vorlageBeispiel“ – der probe-Check kann das Laden einer Vorlage nicht ausprobieren.');
  if (!m.beschreibung) warnings.push('Im Steckbrief fehlt eine „beschreibung“ – die KI weiß dann wenig über die App.');
  return { m, errors, warnings };
}

/** Demo-Lernpfad der App als pathfinder-Dokument → { doc, errors } (Steckbrief: lernpfad oder demo/lernpfadText) */
export async function demoDoc(m) {
  if (m?.lernpfad) return { doc: JSON.parse(JSON.stringify(m.lernpfad)), errors: [] };
  if (!m?.lernpfadText) return { doc: null, errors: ['kein Demo-Lernpfad'] };
  const T = await import('./pftext.js'), uid = () => Math.random().toString(36).slice(2, 10);
  const emptyDoc = (form = 'lernpfad') => ({ v: 2, id: uid(), form, design: { pal: 0, font: 'pixel', shape: 'eckig', hero: 'keins', heroImg: '' }, kicker: '', title: '', subtitle: '', goals: [], rank: '', anim: {}, typeLines: [],
    stations: [{ id: uid(), title: '', sub: '', check: false, blocks: [{ id: uid(), type: 'text', html: '' }] }], cert: { on: true, need: 'immer', pct: 80, text: 'hat den Lernpfad mit folgendem Ergebnis bearbeitet:', show: { zeit: true, tipps: true, quiz: true, xp: true } } });
  const r = T.parseText(m.lernpfadText, { plugins: [pappPlugin], palettes: [{ n: 'Standard' }], figures: {}, uid, emptyDoc, isCheck: () => false, appName: 'probe', attachments: {}, files: {} });
  const D = themeDesign(m.theme); if (D && r.doc && !r.errors?.length) Object.assign(r.doc.design, D); // die Demo zeigt das Design der App
  return { doc: r.errors?.length ? null : r.doc, errors: (r.errors || []).map(e => typeof e === 'string' ? e : `Zeile ${e.n}: ${e.m}`) };
}
/** passt die App zum Fach? (fach im Steckbrief: leer = alle Fächer, sonst Liste mit Kommas) */
export function appFitsFach(m, fach) {
  const L = String(m?.fach || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  return !L.length || !fach || L.includes(String(fach).trim().toLowerCase());
}
/** passt die App zur Jahrgangsstufe? (jg: „5“, „5-7“, „ab 8“; leer = alle) */
export function appFitsJg(m, jg) {
  const n = +jg || 0, s = String(m?.jg || '').trim(); if (!n || !s) return true;
  const r = s.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})/); if (r) return n >= +r[1] && n <= +r[2];
  const a = s.match(/ab\s*(\d{1,2})/i); if (a) return n >= +a[1];
  const e = s.match(/^(\d{1,2})$/); return e ? n === +e[1] : true;
}
/* ---------- probe-Apps mit eigener Adresse (große Apps wie QPad, FlowPad) ----------
   Statt der ganzen App steckt in probe nur ein kleines HTML mit Steckbrief und Adresse. mountApp öffnet dann die Adresse
   (mit ?probeapp=1) in einem Rahmen mit eigenem Ursprung – die App bringt ihre Dateien, Datenbanken und ihren Speicher selbst mit.
   Protokoll, Stand, Vorlagen, Prüfungsmodus und Demo sind dieselben; Meldungen gehen nur an bzw. von diesem Ursprung. */
const okUrl = u => /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/)[^\s"'<>]*$/.test(String(u || ''));
/** Steckbrief + Adresse als kleines HTML (wird wie eine App-Datei behandelt: readManifest, mountApp, Prüfungen, Material) */
export function urlAppHtml(url, manifest) {
  if (!okUrl(url)) throw new Error('Ungültige Adresse der App: ' + url);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="probe-app-url" content="${esc(url)}"><title>${esc(manifest?.name || 'App')}</title>`
    + `<script type="application/json" id="probe-app">${JSON.stringify(manifest || {}).replace(/</g, '\\u003c')}</script></head><body></body></html>`;
}
/** Adresse einer probe-App mit eigener Adresse (sonst '') */
export function appUrlOf(html) {
  const m = String(html || '').slice(0, 1500).match(/<meta\s+name=["']probe-app-url["']\s+content=["']([^"']+)["']/i);
  const u = m ? m[1].replace(/&amp;/g, '&') : ''; return okUrl(u) ? u : '';
}
/* Große eingebaute Apps (mehrere MB, z. B. Inspector Music) reisen nicht ganz in Lernpfaden und Prüfungen mit, sondern als Verweis
   auf ihre Datei beim Host (z. B. probe: apps/inspector-music.html) – sonst sprengen sie die Upload-Grenze des Webspace.
   Die App läuft trotzdem abgeschottet wie jede probe-App; mountApp holt die Datei. */
const okFile = f => /^[a-z0-9][a-z0-9_\/.-]*\.(html?|php\?[a-z0-9_=&.-]+)$/i.test(String(f || '')) && !/\.\.|\/\//.test(f); // Datei oder Ausgabe des Hosts (probe: appfile.php?id=…)
/** Steckbrief + Dateiverweis als kleines HTML (manifest: Objekt oder JSON-Text) */
export function fileAppHtml(file, manifest) {
  if (!okFile(file)) throw new Error('Ungültiger Dateiname der App: ' + file);
  const j = typeof manifest === 'string' ? manifest : JSON.stringify(manifest || {});
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="probe-app-file" content="${esc(file)}"><title>App</title>`
    + `<script type="application/json" id="probe-app">${j.replace(/<\//g, '<\\/')}</script></head><body></body></html>`;
}
/** Datei einer App mit Verweis (sonst '') */
export function appFileOf(html) {
  const m = String(html || '').slice(0, 1500).match(/<meta\s+name=["']probe-app-file["']\s+content=["']([^"']+)["']/i);
  const f = m ? m[1].replace(/&amp;/g, '&') : ''; return okFile(f) ? f : '';
}
/** vollständiges HTML einer App (Verweis auflösen; base = Adresse, gegen die die Datei aufgelöst wird) */
export async function appFullHtml(html, base) {
  const f = appFileOf(html); if (!f) return html;
  const r = await fetch(new URL(f, base || document.baseURI).href); if (!r.ok) throw new Error(`Die App ließ sich nicht laden (HTTP ${r.status}).`);
  return r.text();
}

/** Adresse austauschen (z. B. Testinstanz statt live) */
export const withAppUrl = (html, url) => okUrl(url) && appUrlOf(html) ? String(html).replace(/(<meta\s+name=["']probe-app-url["']\s+content=["'])[^"']+/i, (m, a) => a + esc(url)) : html;

/** HTML für den abgeschotteten Rahmen: Netzsperre (CSP) und Fehlermelder ganz vorn einsetzen */
export function sandboxHtml(html) {
  const head = `<meta http-equiv="Content-Security-Policy" content="${PAPP_CSP}"><meta name="viewport" content="width=device-width, initial-scale=1">`
    + `<script>(function(){var r=function(m){try{parent.postMessage({type:'probe-app',action:'error',msg:String(m)},'*')}catch(x){}};`
    + `addEventListener('error',function(e){r(e.message||e)});addEventListener('unhandledrejection',function(e){r('Unbehandelter Fehler: '+((e.reason&&e.reason.message)||e.reason))});`
    + `addEventListener('securitypolicyviolation',function(e){r('Gesperrt (nicht erlaubt in probe-Apps): '+(e.blockedURI||e.violatedDirective))});`
    + `window.alert=window.confirm=window.prompt=function(){r('alert/confirm/prompt sind in probe-Apps nicht erlaubt');return null};`
    // Tastatur (iPad): Rahmen wird kleiner → Eingabefeld sichtbar halten; hat Safari eine nicht scrollbare App in sich verschoben, zurücksetzen
    + `var kt,kb=function(){clearTimeout(kt);kt=setTimeout(function(){ks();setTimeout(ks,350)},120)},ks=function(){try{var a=document.activeElement,d=document.documentElement,b=document.body;`
    + `if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA)$/.test(a.tagName))&&!/^(checkbox|radio|range|button|color|file)$/.test(a.type||'')){var q=a.getBoundingClientRect();if(q.top<0||q.bottom>innerHeight)a.scrollIntoView({block:'nearest'})}`
    + `if(b&&(getComputedStyle(b).overflowY==='hidden'||getComputedStyle(d).overflowY==='hidden')){d.scrollTop=0;b.scrollTop=0}}catch(x){}};`
    + `addEventListener('resize',kb);addEventListener('focusin',function(){setTimeout(kb,450)})})();</script>`;
  const h = String(html || '');
  if (/<head[^>]*>/i.test(h)) return h.replace(/<head[^>]*>/i, m => m + head);
  if (/<html[^>]*>/i.test(h)) return h.replace(/<html[^>]*>/i, m => m + '<head>' + head + '</head>');
  return '<!doctype html><html><head>' + head + '</head><body>' + h + '</body></html>';
}

/* ---------- Tastatur am iPad: Seite bleibt stehen (wie kbWatch in pfapp.js für JPad) ----------
 * Tippt man in einer App in ein Textfeld, schiebt Safari die ganze Seite nach oben – auch ein festes Fenster (Demo, App neben dem Lernpfad);
 * unten kommt dann die Seite dahinter zum Vorschein. Sobald Safari fertig ist, wird sie zurückgeschoben. Verdeckt eine Bildschirmtastatur
 * den unteren Teil (über 80 px; die Leiste einer Hardware-Tastatur ist niedriger), wird das Fenster so lange kleiner, damit das Feld sichtbar
 * bleibt. Gilt nur für Rahmen aus mountApp in einem festen Fenster bzw. einer Seite, die selbst nicht scrollt. */
const kbFrames = new Set(); let kbOn = false;
function kbGuard(ifr) {
  kbFrames.add(ifr); const vv = globalThis.visualViewport; if (kbOn || !vv) return; kbOn = true;
  const base = { x: scrollX, y: scrollY }; let t = null, small = null, n = 0;
  const focused = () => { const a = document.activeElement; for (const f of kbFrames) if (!f.isConnected) kbFrames.delete(f); return a && kbFrames.has(a) ? a : null; };
  const rootOf = el => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return e;
    return document.body.scrollHeight <= innerHeight + 2 ? document.body : null; };
  const restore = () => { if (small) { small.el.style.height = small.h; small.el.style.bottom = small.b; small = null; dispatchEvent(new Event('resize')); } };
  const settle = () => {
    const f = focused(), el = small?.el || (f && rootOf(f)); if (!f || !el || vv.scale > 1.02) { restore(); return; }
    const hidden = innerHeight - vv.height, h = hidden > 80 ? Math.round(vv.height - Math.max(0, el.getBoundingClientRect().top)) : 0;
    if ((scrollX !== base.x || scrollY !== base.y || vv.offsetTop > 0.5) && n++ < 8) { scrollTo(base.x, base.y + (scrollY === base.y ? 1 : 0)); scrollTo(base.x, base.y); }
    if (h > 120) { if (!small) small = { el, h: el.style.height, b: el.style.bottom }; const v = h + 'px'; if (el.style.height !== v) { el.style.height = v; el.style.bottom = 'auto'; dispatchEvent(new Event('resize')); } } else restore();
  };
  const change = () => { if (!focused()) { if (small) restore(); else if (vv.offsetTop < 0.5) { base.x = scrollX; base.y = scrollY; } n = 0; return; } clearTimeout(t); t = setTimeout(() => { settle(); setTimeout(settle, 350); }, 260); };
  vv.addEventListener('resize', change); vv.addEventListener('scroll', change); addEventListener('scroll', change, { passive: true });
  addEventListener('blur', () => { n = 0; if (!small && vv.offsetTop < 0.5) { base.x = scrollX; base.y = scrollY; } }); // Fokus wandert in die App: Safari schiebt erst danach
  addEventListener('focus', () => setTimeout(change, 60));
}

/**
 * App in einen Rahmen setzen.
 *   el        Element, in das der Rahmen kommt (füllt es aus)
 *   html      die App
 *   state     gespeicherter Stand (oder null)
 *   readonly  nur ansehen (Lehrkraft, beendete Einheit)
 *   onState   (state, summary) => …   onEvent (name, data) => …   onError msg => …   onReady () => …
 * Gibt { frame, load(state, readonly), flush(ms) → Promise<{state, summary}|null>, destroy() } zurück.
 */
/* Dienste des Players für Apps (v4): Vorlesen mit den Stimmen des Geräts und Aufnehmen mit dem Mikrofon. Der abgeschottete Rahmen
   (Ursprung „null“) darf selbst kein Mikrofon öffnen und auf manchen Geräten nicht sprechen – das übernimmt der Player. Aufnahmen bleiben
   im Arbeitsspeicher: Der Player gibt sie als Blob an die App und behält nichts; gespeichert oder gesendet wird nichts. */
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley|Junior|Ralph|Fred|Kathy)\b/i;
const voicesNow = () => new Promise(ok => { const v = speechSynthesis.getVoices(); if (v.length) return ok(v); const t = setTimeout(() => ok(speechSynthesis.getVoices()), 1500);
  speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); ok(speechSynthesis.getVoices()); }, { once: true }); });
/** Stimmen für eine Sprache (de, en-GB …), beste zuerst: genaue Region, Premium/Enhanced, auf dem Gerät */
export async function appVoices(lang = '') {
  if (typeof speechSynthesis === 'undefined') return [];
  const L = String(lang).toLowerCase().replace('_', '-'), base = L.split('-')[0], all = (await voicesNow()).filter(v => !NOVELTY.test(v.name));
  const sc = v => { const vl = v.lang.toLowerCase().replace('_', '-'); return (vl === L ? 4 : 0) + (/premium|enhanced|erweitert|neural|natural/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0); };
  return all.filter(v => v.lang.toLowerCase().replace('_', '-').split('-')[0] === base).sort((a, b) => sc(b) - sc(a));
}
let ttsPrimed = false; // iPad: Sprache muss einmal durch eine Berührung freigeschaltet werden – jede Berührung im Player zählt
if (typeof document !== 'undefined') document.addEventListener('pointerdown', () => { if (ttsPrimed || typeof speechSynthesis === 'undefined') return; ttsPrimed = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } }, { capture: true });
/* Speicher des Players für Apps mit "speicher": true (z. B. Aufnahmen eines Podcasts): IndexedDB des Players, je App getrennt.
   Nur auf diesem Gerät – die App muss ihre Nutzer zum Sichern (Export) anhalten. */
const appDb = () => new Promise((ok, no) => { const r = indexedDB.open('probe-app-speicher', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const appTx = async (mode, fn) => { const db = await appDb(); return new Promise((ok, no) => { const t = db.transaction('f', mode), st = t.objectStore('f'); let out; const r = fn(st); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => { db.close(); ok(out); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); };
const SHEET_CSS = 'position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:6;width:min(440px,calc(100% - 24px));background:#fff;color:#18203a;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:16px;font:15px/1.4 system-ui,sans-serif';
const SHEET_BTN = 'min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #cfd5e3;background:#eef0f7;color:#18203a;font:600 15px system-ui,sans-serif;cursor:pointer';
/** Speicher der Apps leeren, deren Schlüssel mit prefix beginnen (z. B. „demo:“ nach einer Demo im Player; PF_STORE_PREFIX setzt der Player) */
export async function clearAppStore(prefix) {
  if (!prefix || typeof indexedDB === 'undefined') return 0;
  const keys = (await appTx('readonly', st => st.getAllKeys())).filter(x => typeof x === 'string' && x.startsWith(prefix));
  if (keys.length) await appTx('readwrite', st => { for (const k of keys) st.delete(k); });
  return keys.length;
}
function appServices(el, post, allowMic, store = null) {
  let rec = null, cur = null, ind = null, sheet = null;
  const place = () => { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; };
  /** Leiste des Players über der App: Teilen/Herunterladen bzw. Link öffnen braucht eine Berührung im Player selbst (iPad) */
  const showSheet = (title, text, btns, onClose) => { sheet?.remove(); place(); const d = sheet = document.createElement('div'); d.setAttribute('role', 'dialog'); d.style.cssText = SHEET_CSS;
    const b = document.createElement('b'); b.textContent = title; b.style.cssText = 'display:block;font-size:17px;margin-bottom:4px'; d.appendChild(b);
    if (text) { const p = document.createElement('p'); p.textContent = text; p.style.cssText = 'margin:0 0 12px;color:#556'; d.appendChild(p); }
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end'; d.appendChild(row);
    for (const [label, fn, pri] of [...btns, ['Schließen', () => { onClose?.(); }]]) { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.style.cssText = SHEET_BTN + (pri ? ';background:#2b46b5;color:#fff;border-color:#2b46b5' : '');
      x.onclick = async () => { const keep = await fn(); if (!keep) { d.remove(); if (sheet === d) sheet = null; } }; row.appendChild(x); }
    el.appendChild(d); };
  async function file(m) {
    if (m.cmd !== 'offer' || !(m.blob instanceof Blob)) return;
    const name = String(m.name || 'datei').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 120), f = new File([m.blob], name, { type: m.blob.type || 'application/octet-stream' }), mb = (m.blob.size / 1048576).toFixed(1).replace('.', ',');
    const btns = [];
    if (navigator.canShare?.({ files: [f] })) btns.push(['Teilen …', async () => { try { await navigator.share({ files: [f], title: name }); post({ action: 'file', req: m.req, event: 'shared' }); } catch (e) { if (e.name === 'AbortError') return true; post({ action: 'file', req: m.req, event: 'error', msg: 'Teilen hat nicht geklappt.' }); } }, true]);
    btns.push(['Herunterladen', () => { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); post({ action: 'file', req: m.req, event: 'downloaded' }); }, !btns.length]);
    showSheet(String(m.title || 'Datei bereit').slice(0, 80), `${name} · ${mb} MB${m.text ? ' – ' + String(m.text).slice(0, 200) : ''}`, btns, () => post({ action: 'file', req: m.req, event: 'closed' }));
  }
  function link(m) {
    let u; try { u = new URL(String(m.url || '')); } catch (e) { return post({ action: 'link', req: m.req, event: 'error', msg: 'Ungültiger Link.' }); }
    if (u.protocol !== 'https:') return post({ action: 'link', req: m.req, event: 'error', msg: 'Nur Links mit https:// lassen sich öffnen.' });
    showSheet(String(m.title || 'Seite öffnen').slice(0, 80), `${u.host}${m.text ? ' – ' + String(m.text).slice(0, 200) : ''}`, [['Öffnen', () => { window.open(u.href, '_blank', 'noopener'); post({ action: 'link', req: m.req, event: 'opened' }); }, true]], () => post({ action: 'link', req: m.req, event: 'closed' }));
  }
  async function stor(m) {
    const ans = x => post({ action: 'store', req: m.req, ...x });
    if (!store?.ok()) return ans({ ok: false, msg: 'Speichern ist hier nicht möglich.' });
    const k = store.ns + '/' + String(m.key || '').slice(0, 160);
    try {
      if (m.cmd === 'put') { await appTx('readwrite', st => st.put(m.value, k)); if (!store.persisted) { store.persisted = true; navigator.storage?.persist?.().catch(() => { }); } return ans({ ok: true }); }
      if (m.cmd === 'get') return ans({ ok: true, value: await appTx('readonly', st => st.get(k)) ?? null });
      if (m.cmd === 'del') { await appTx('readwrite', st => st.delete(k)); return ans({ ok: true }); }
      if (m.cmd === 'list') { const keys = (await appTx('readonly', st => st.getAllKeys())).filter(x => typeof x === 'string' && x.startsWith(store.ns + '/' + String(m.key || ''))).map(x => x.slice(store.ns.length + 1));
        let est = null; try { est = await navigator.storage?.estimate?.(); } catch (e) { } return ans({ ok: true, keys, usage: est?.usage ?? null, quota: est?.quota ?? null }); }
    } catch (e) { return ans({ ok: false, msg: e?.name === 'QuotaExceededError' ? 'Der Speicher des Geräts ist voll.' : 'Speichern hat nicht geklappt.' }); }
  }
  const stopRec = (send = true) => { if (!rec) return; const r = rec; rec = null; clearTimeout(r.tm); r.send = send; try { r.mr.state !== 'inactive' ? r.mr.stop() : r.done(); } catch (e) { r.done(); } };
  const mark = on => { if (on) { if (ind) return; if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      ind = document.createElement('div'); ind.setAttribute('role', 'status'); ind.textContent = '● Aufnahme läuft';
      ind.style.cssText = 'position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:5;background:#b3261e;color:#fff;font:600 13px system-ui,sans-serif;padding:4px 12px;border-radius:999px;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.3)';
      el.appendChild(ind); } else { ind?.remove(); ind = null; } };
  async function tts(m) {
    if (typeof speechSynthesis === 'undefined') return post({ action: 'tts', req: m.req, id: m.id, event: 'error', msg: 'Dieses Gerät kann nicht vorlesen.' });
    if (m.cmd === 'voices') { const v = await appVoices(m.lang); return post({ action: 'tts', req: m.req, event: 'voices', voices: v.slice(0, 30).map(x => ({ name: x.name, lang: x.lang, local: !!x.localService })) }); }
    if (m.cmd === 'stop') { cur = null; speechSynthesis.cancel(); return; }
    if (m.cmd === 'speak') {
      const v = await appVoices(m.lang), u = new SpeechSynthesisUtterance(String(m.text ?? '').slice(0, 3000)), id = m.id; cur = id;
      u.lang = String(m.lang || v[0]?.lang || ''); u.voice = v.find(x => x.name === m.voice) || v[0] || null; u.rate = Math.max(.4, Math.min(1.6, +m.rate || 1));
      u.onstart = () => post({ action: 'tts', id, event: 'start' }); u.onend = () => { if (cur === id) cur = null; post({ action: 'tts', id, event: 'end' }); };
      u.onerror = e => post({ action: 'tts', id, event: e.error === 'interrupted' || e.error === 'canceled' ? 'end' : 'error', msg: String(e.error || '') });
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
  }
  async function mic(m) {
    if (m.cmd === 'stop') return stopRec(true);
    if (m.cmd === 'cancel') return stopRec(false);
    if (m.cmd !== 'start' || rec) return;
    if (!allowMic()) return post({ action: 'mic', event: 'error', msg: 'Hier ist keine Aufnahme möglich.' });
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { return post({ action: 'mic', event: 'error', msg: e.name === 'NotAllowedError' ? 'Das Mikrofon ist nicht erlaubt. Erlaube es in Safari (aA → Website-Einstellungen → Mikrofon) und versuche es nochmal.' : 'Das Mikrofon lässt sich nicht öffnen.' }); }
    const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t)), mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined), parts = [], t0 = Date.now();
    const r = rec = { mr, send: true, tm: null, done: () => { if (r.fin) return; r.fin = true; stream.getTracks().forEach(t => t.stop()); mark(false); if (rec === r) rec = null;
      if (r.send && parts.length) post({ action: 'mic', event: 'data', blob: new Blob(parts, { type: mr.mimeType || mime || 'audio/mp4' }), ms: Date.now() - t0 }); else post({ action: 'mic', event: 'stop' }); } };
    mr.ondataavailable = e => { if (e.data?.size) parts.push(e.data); }; mr.onstop = r.done;
    mr.start(); mark(true); r.tm = setTimeout(() => stopRec(true), Math.max(1, Math.min(600, +m.max || 30)) * 1000); post({ action: 'mic', event: 'start' });
    if (m.level) try { const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(), buf = new Float32Array(1024); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); ac.resume?.().catch(() => { });
      const iv = setInterval(() => { if (r.fin) { clearInterval(iv); ac.close().catch(() => { }); return; } an.getFloatTimeDomainData(buf); let q = 0; for (const v of buf) q += v * v; post({ action: 'mic', event: 'level', level: Math.min(1, Math.sqrt(q / buf.length) * 4) }); }, 120); } catch (e) { }
  }
  return { tts, mic, file, link, store: stor, destroy() { stopRec(false); sheet?.remove(); if (cur) { cur = null; try { speechSynthesis.cancel(); } catch (e) { } } } };
}

export function mountApp(el, { html, state = null, readonly = false, exam = false, maxState = 0, bilder = null, onState, onEvent, onSolved, onError, onReady, onRoState } = {}) {
  const maxSt = Math.max(MAX_STATE, +maxState || 0); // größerer Stand nur für Werkzeuge der Lehrkraft (z. B. Präsentation fürs Plenum mit Bildern)
  const ifr = document.createElement('iframe'), url = appUrlOf(html);
  // Kopie der App beim Host selbst (z. B. probe.pandapy.de/flowpad/ – nur diese Domain gibt das MDM frei): gleicher Ursprung wie der Host, daher abgeschottet
  // (sandbox ohne allow-same-origin) – sonst sähe die App den Browserspeicher des Hosts. Ihr Ursprung ist dann „null“, erkannt wird sie am Fenster.
  const local = !!url && new URL(url, location.href).origin === location.origin, origin = url && !local ? new URL(url).origin : '*';
  ifr.setAttribute('title', 'App');
  ifr.style.cssText = 'border:0;width:100%;height:100%;display:block;background:#fff';
  if (url) { if (local) ifr.setAttribute('sandbox', 'allow-scripts allow-modals allow-downloads'); ifr.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen'); ifr.src = url + (url.includes('?') ? '&' : '?') + 'probeapp=1'; } // App mit eigener Adresse
  else if (appFileOf(html)) { ifr.setAttribute('sandbox', 'allow-scripts'); appFullHtml(html).then(h => { ifr.srcdoc = sandboxHtml(h); }).catch(e => onError?.(e.message + ' Prüfe die Internetverbindung.')); } // große eingebaute App: Datei holen
  else { ifr.setAttribute('sandbox', 'allow-scripts'); ifr.srcdoc = sandboxHtml(html); }
  el.appendChild(ifr); kbGuard(ifr);
  let cur = { state, readonly }, loaded = false, reqs = {}, solMode = false, solWait = null; // solMode: Lösungsansicht – die App zeigt die Musterlösung, ihr Stand zählt nicht
  const post = m => { try { ifr.contentWindow?.postMessage({ type: 'probe-app', ...m }, origin); } catch (e) { } };
  let man = null; try { man = readManifest(html).m; } catch (e) { }
  const micOk = () => !!man?.mikrofon && !cur.readonly && !exam && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  const storeOk = () => !!man?.speicher && !cur.readonly && !exam && typeof indexedDB !== 'undefined';
  const svc = appServices(el, post, micOk, { ok: storeOk, ns: (globalThis.PF_STORE_PREFIX || '') + 'app:' + String(man?.name || 'app').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').slice(0, 40) }),
    caps = () => ({ tts: typeof speechSynthesis !== 'undefined', mic: micOk(), store: storeOk(), file: !cur.readonly, link: !cur.readonly });
  const on = ev => {
    if (ev.source !== ifr.contentWindow) return; // der Rahmen hat keinen eigenen Ursprung („null“) – erkannt wird er am Fenster
    if (url && !local && ev.origin !== origin) return; // App mit eigener Adresse: nur Meldungen von ihrem Ursprung
    const m = ev.data; if (!m || m.type !== 'probe-app') return;
    if (m.action === 'ready') { if (!loaded) { loaded = true; onReady?.(); } if (bilder && Object.keys(bilder).length) post({ action: 'bilder', bilder }); post({ action: 'load', state: cur.state, readonly: !!cur.readonly, caps: caps(), ...(exam ? { exam: true } : {}), ...(maxSt > MAX_STATE ? { maxState: maxSt } : {}) }); return; }
    if (m.action === 'tts') { svc.tts(m); return; }
    if (m.action === 'mic') { svc.mic(m); return; }
    if (m.action === 'store') { svc.store(m); return; }
    if (m.action === 'file' && !cur.readonly) { svc.file(m); return; }
    if (m.action === 'link' && !cur.readonly) { svc.link(m); return; }
    if (m.action === 'checked') { const w = reqs[m.req]; if (w) { delete reqs[m.req]; w({ ok: !!m.ok, score: m.score == null ? (m.ok ? 1 : 0) : Math.max(0, Math.min(1, +m.score || 0)), note: String(m.note ?? '').slice(0, 200) }); } return; }
    if (m.action === 'text-ok') { const w = reqs[m.req]; if (w) { delete reqs[m.req]; w(String(m.text ?? '').slice(0, 12000)); } return; }
    if (m.action === 'loesung-ok') { const w = solWait; solWait = null; w?.({ ok: !!m.ok, note: String(m.note ?? '').slice(0, 200) }); return; }
    if (m.action === 'state' && solMode && !m.req) return; // Lösungsansicht: nichts speichern
    if (m.action === 'state') {
      let st = m.state; try { if (JSON.stringify(st ?? null).length > maxSt) { onError?.(`Der Stand der App ist zu groß (über ${Math.round(maxSt / 1000)} kB) und wird nicht gespeichert.`); return; } } catch (e) { return; }
      const sum = m.summary && typeof m.summary === 'object' ? { pct: Math.max(0, Math.min(100, +m.summary.pct || 0)), text: String(m.summary.text ?? '').slice(0, 120) } : null;
      if (m.req && reqs[m.req]) { const w = reqs[m.req]; delete reqs[m.req]; w({ state: st, summary: sum }); }
      if (!cur.readonly) { cur.state = st; onState?.(st, sum); } else if (!m.req) onRoState?.();
      return;
    }
    if (m.action === 'event' && !cur.readonly && !exam) { onEvent?.(String(m.name ?? '').slice(0, 40).toLowerCase(), m.data); return; }
    if (m.action === 'solved' && !cur.readonly && !exam) { onSolved?.(String(m.task ?? '').slice(0, 40)); return; }
    if (m.action === 'error') onError?.(String(m.msg ?? '').slice(0, 300));
  };
  addEventListener('message', on);
  return {
    frame: ifr,
    /** App hat sich gemeldet („ready“) – erst dann kommen Aufgaben an (sonst merken und bei onReady schicken) */
    get ready() { return loaded; },
    load(state, readonly = cur.readonly) { cur = { state, readonly }; if (readonly) svc.mic({ cmd: 'cancel' }); if (loaded) post({ action: 'load', state, readonly: !!readonly, caps: caps(), ...(exam ? { exam: true } : {}) }); },
    /** (v3) Prüfung am geladenen Stand auswerten → { ok, score, note } oder null (keine Antwort) */
    check(t, ms = 3000) { if (!loaded) return Promise.resolve(null); const req = 'c' + Math.random().toString(36).slice(2); return new Promise(ok => { const tm = setTimeout(() => { delete reqs[req]; ok(null); }, ms); reqs[req] = v => { clearTimeout(tm); ok(v); }; post({ action: 'check', req, task: { id: String(t.id), vorlage: String(t.vorlage || ''), pruefung: String(t.pruefung || '') } }); }); },
    /** (v5) Stand als Text für die Korrektur (nur Lehrkraft) → Promise<string> bzw. null (App kann das nicht / keine Antwort).
     *  Ältere Steckbriefe (z. B. in schon fertigen Prüfungen) kennen „korrekturtext“ nicht – dann wird trotzdem gefragt. */
    text(t, ms = 3000) { if (!loaded || man?.korrekturtext === false) return Promise.resolve(null); const req = 't' + Math.random().toString(36).slice(2); return new Promise(ok => { const tm = setTimeout(() => { delete reqs[req]; ok(null); }, ms); reqs[req] = v => { clearTimeout(tm); ok(v); }; post({ action: 'text', req, task: { id: String(t.id), vorlage: String(t.vorlage || ''), pruefung: String(t.pruefung || '') } }); }); },
    /** (v4) Lösungsansicht: Musterlösung schreibgeschützt zeigen (nur Lehrkraft) → Promise { ok, note } bzw. null (keine Antwort) */
    loesung(t, ms = 4000) {
      if (!loaded) return Promise.resolve(null); solMode = true;
      return new Promise(ok => { const tm = setTimeout(() => { if (solWait) { solWait = null; ok(null); } }, ms); solWait = v => { clearTimeout(tm); ok(v); };
        post({ action: 'loesung', task: { id: String(t.id), title: String(t.title || ''), vorlage: String(t.vorlage || ''), pruefung: String(t.pruefung || ''), loesung: String(t.loesung || ''), ...bildOf(t.bild) } }); });
    },
    /** App-Aufgabe öffnen (v2): Vorlage laden, Prüfung merken */
    task(t) { solMode = false; if (loaded && !cur.readonly) post({ action: 'task', task: { id: String(t.id), title: String(t.title || ''), vorlage: String(t.vorlage || ''), pruefung: String(t.pruefung || ''), ...bildOf(t.bild),
      // Werkzeuge der Lehrkraft (z. B. Präsentation fürs Plenum in „Texte & Folien“): Bilder aus dem Lernpfad, gleich präsentieren, Punkte nacheinander
      ...(Array.isArray(t.bilder) && t.bilder.length ? { bilder: t.bilder.filter(b => b && /^data:image\//.test(String(b.src || ''))).slice(0, 60).map(b => ({ name: String(b.name || '').slice(0, 60), label: String(b.label || b.name || '').slice(0, 80), src: String(b.src) })) } : {}),
      ...(t.praesentieren ? { praesentieren: true } : {}), ...(t.animiert ? { animiert: true } : {}),
      // Plenumstafel: Kurs, Fach, Design (nach dem pathfinder-Theme) und die Schriften des pathfinder-Themes als data:-Adressen
      ...(t.tafel && typeof t.tafel === 'object' ? { tafel: { kurs: String(t.tafel.kurs || '').slice(0, 60), fach: String(t.tafel.fach || '').slice(0, 60), design: /^[a-z]{2,12}$/.test(String(t.tafel.design || '')) ? t.tafel.design : 'album',
        ...(+t.tafel.t0 > 0 ? { t0: +t.tafel.t0 } : {}), ...(t.tafel.still ? { still: true } : {}), // t0: Startzeit des Ablaufs (ms), still: Fahrplan auf Schülergeräten (alles sichtbar)
        fonts: Object.fromEntries(Object.entries(t.tafel.fonts || {}).filter(([k, v]) => /^[a-z]{1,20}$/.test(k) && /^data:font\/|^data:application\/(x-)?font/.test(String(v))).slice(0, 4)) } } : {}) } }); },
    get ready() { return loaded; },
    flush(ms = 800) { if (!loaded) return Promise.resolve(null); const req = 'f' + Math.random().toString(36).slice(2); return new Promise(ok => { const t = setTimeout(() => { delete reqs[req]; ok(null); }, ms); reqs[req] = v => { clearTimeout(t); ok(v); }; post({ action: 'flush', req }); }); },
    get state() { return cur.state; },
    destroy() { svc.destroy(); removeEventListener('message', on); ifr.remove(); },
  };
}

/**
 * probe-Check: Steckbrief, Größe, Netzzugriffe (Quelltext), dann ein Probelauf im Rahmen: meldet sich die App,
 * nimmt sie einen Stand an, gibt es Fehler? → { ok, errors, warnings, m }
 */
export async function checkApp(html, { timeout = 7000 } = {}) {
  const h = String(html || ''), { m, errors, warnings } = readManifest(h);
  if (!/<(html|body|script|div|svg|canvas)/i.test(h)) errors.push('Das sieht nicht nach einer HTML-Seite aus.');
  if (h.length > MAX_HTML) errors.push(`Die App ist zu groß (${Math.round(h.length / 1e6 * 10) / 10} MB, höchstens 12 MB).`);
  if (/<(script|link|img|iframe|audio|video|source)[^>]+(src|href)\s*=\s*["']?(https?:)?\/\//i.test(h)) errors.push('Die App lädt etwas aus dem Internet (src/href mit http…). probe-Apps müssen alles selbst enthalten (Bilder als data:, keine Bibliotheken von außen).');
  if (/@import\s+url\(\s*["']?https?:/i.test(h) || /url\(\s*["']?https?:/i.test(h)) errors.push('Die App lädt Schriften oder Bilder aus dem Internet (CSS url(http…)).');
  if (/\bfetch\s*\(|XMLHttpRequest|new\s+WebSocket|navigator\.sendBeacon|\bimport\s*\(\s*["'`]https?:|new\s+Worker\s*\(/.test(h)) errors.push('Die App versucht Netzwerkzugriffe oder lädt Code nach (fetch, XMLHttpRequest, import(…), Worker …) – in probe-Apps ist das gesperrt.');
  if (/localStorage|sessionStorage|indexedDB|document\.cookie/.test(h)) errors.push('Die App nutzt Browser-Speicher (localStorage, Cookies …) – den gibt es im Player nicht. Den Stand nur über „state“ an den Player melden.');
  if (/\b(alert|confirm|prompt)\s*\(/.test(h)) warnings.push('Die App ruft alert(), confirm() oder prompt() auf – das ist gesperrt; Meldungen bitte in der App selbst anzeigen.');
  if (/window\.open\s*\(|top\.location|parent\.location|target=["']_blank/.test(h)) errors.push('Die App öffnet Fenster oder Seiten (window.open, target="_blank", top.location) – das ist in probe-Apps gesperrt.');
  if (!/probe-app/.test(h.replace(/<script[^>]*id=["']probe-app["'][\s\S]*?<\/script>/i, ''))) errors.push('Die App spricht das probe-Protokoll nicht (postMessage mit type „probe-app“: ready, load, state, event).');
  // Hinweise (kein Mangel, kein Korrektur-Prompt): z. B. kein Prüfungsmodus – für Entdecker- und Mal-Apps ganz normal
  const infos = [];
  if (m && !m.pruefungsmodus) infos.push('Ohne Prüfungsmodus – die App läuft in Lernpfaden und Challenges, aber nicht in Prüfungen.');
  if (m && !m.theme && !errors.some(e => /„theme“/.test(e))) warnings.push('Die App bringt kein Design für ihre Lernpfade mit („theme“ im Steckbrief: Farben, Formen, Deko-Motiv) – Lernpfade dazu sehen dann anders aus als die App.');
  if (errors.length && errors.some(e => /HTML-Seite|zu groß/.test(e))) return { ok: false, errors, warnings, infos, m };
  // Demo-Lernpfad: lesbar und nur mit Ereignissen der App
  if (m && (m.lernpfad || m.lernpfadText)) {
    const D = await demoDoc(m).catch(e => ({ doc: null, errors: [e.message] }));
    if (!D.doc) errors.push('Der Demo-Lernpfad („demo“) lässt sich nicht lesen: ' + D.errors.slice(0, 3).join(' · '));
    else {
      const T = D.doc.stations.flatMap(s => s.blocks).filter(b => b.type === 'apptask');
      // alle Funktionen vorstellen: Vorlagen und Prüfung (falls vorhanden) mindestens einmal; Ereignisse, die nirgends vorkommen, als Hinweis
      if (m.events.length && T.length && !T.some(b => b.event)) errors.push('Der Demo-Lernpfad zeigt kein Ereignis der App – mindestens eine App-Aufgabe mit „Ereignis:“ gehört hinein.');
      if (m.vorlagen && !T.some(b => b.vorlage)) errors.push('Die App kann Vorlagen, aber der Demo-Lernpfad zeigt keine – eine App-Aufgabe mit ```vorlage-Block gehört hinein.');
      if (m.pruefung && !T.some(b => b.pruefung)) errors.push('Die App kann selbst prüfen, aber der Demo-Lernpfad zeigt es nicht – eine App-Aufgabe mit „Prüfung:“ gehört hinein.');
      // Arten von Ereignissen: gleicher letzter ODER erster Wortteil gilt als gleichartig (zellkern-richtig ~ zellwand-richtig, subtraktiv-gelb ~ subtraktiv-rot)
      const parts = n => String(n).toLowerCase().split(/[-_]/).filter(Boolean), used = T.filter(b => b.event).map(b => parts(b.event));
      const covered = e => { const p = parts(e.name); return used.some(u => u.join('-') === p.join('-') || (p.length > 1 && u.length > 1 && (u[0] === p[0] || u[u.length - 1] === p[p.length - 1]))); };
      const missE = m.events.filter(e => !covered(e));
      if (missE.length) warnings.push(`Der Demo-Lernpfad stellt nicht alle Funktionen vor – keine App-Aufgabe zu: ${missE.map(e => e.name).slice(0, 6).join(', ')}. Jede Art von Ereignis gehört (kurz) in die Demo.`);
      if (!D.doc.design?.heroImg) warnings.push('Der Demo-Lernpfad hat kein Kopfbild („Kopfbild: anhang:kopf“ mit einem SVG im „## Anhang“).');
      if (!T.length) warnings.push('Der Demo-Lernpfad hat keine „### App-Aufgabe“ – er sollte zeigen, wie die App mit dem Lernpfad zusammenarbeitet.');
      const bad = [...new Set(T.filter(b => b.event && !m.events.some(e => e.name === b.event)).map(b => b.event))];
      if (bad.length) errors.push('Der Demo-Lernpfad verwendet Ereignisse, die nicht im Steckbrief stehen: ' + bad.join(', '));
    }
  }
  // Probelauf
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-3000px;top:0;width:1024px;height:700px;opacity:0;pointer-events:none';
  document.body.appendChild(box);
  const errs = [], states = [], events = [];
  let ready = false, ro = 0;
  const app = mountApp(box, { html: h, onReady: () => { ready = true; }, onState: (s, sum) => states.push({ s, sum }), onEvent: n => events.push(n), onError: e => errs.push(e), onRoState: () => ro++ });
  const until = (f, ms) => new Promise(ok => { const t0 = Date.now(), iv = setInterval(() => { if (f() || Date.now() - t0 > ms) { clearInterval(iv); ok(f()); } }, 100); });
  const wait = ms => new Promise(r => setTimeout(r, ms)), js = v => { try { return JSON.stringify(v ?? null); } catch (e) { return '?'; } };
  await until(() => ready, timeout);
  if (!ready) errors.push(`Die App meldet sich nicht (keine Nachricht „ready“ innerhalb von ${Math.round(timeout / 1000)} s). Sie muss beim Start „ready“ schicken.`);
  else {
    await wait(900);
    // 1. Stand abfragen (flush) – nötig zum Speichern und für die Live-Ansicht der Lehrkraft
    const f = await app.flush(1500);
    if (!f) errors.push('Die App antwortet nicht auf „flush“ (sofort „state“ mit derselben „req“ schicken) – ohne das gehen Stände verloren.');
    else {
      // 2. Vorlage laden (v2), falls die App Vorlagen kann
      if (m?.vorlagen && m.vorlageBeispiel) {
        const n0 = errs.length; app.task({ id: 'probe-check', title: 'probe-Check', vorlage: m.vorlageBeispiel, pruefung: m.pruefungBeispiel || '' }); await wait(1500);
        if (errs.length > n0) errors.push('Beim Laden des Vorlage-Beispiels aus dem Steckbrief meldet die App einen Fehler.');
      }
      // 3. gespeicherten Stand wieder laden – schreibgeschützt (so sieht ihn die Lehrkraft) – und erneut abfragen: muss gleich bleiben
      const g = await app.flush(1500);
      if (g && g.state != null) {
        app.load(g.state, true); await wait(800);
        const h2 = await app.flush(1500);
        if (!h2) errors.push('Nach dem Laden eines gespeicherten Stands antwortet die App nicht mehr auf „flush“.');
        else if (js(h2.state) !== js(g.state)) warnings.push('Die App gibt einen geladenen Stand nicht unverändert zurück – Schüler finden ihre Arbeit evtl. nicht so wieder, wie sie sie verlassen haben.');
        const n1 = ro; await wait(600);
        if (ro > n1 + 1) warnings.push('Die App meldet im Nur-Ansehen-Modus (readonly) Änderungen – dort darf sich nichts verändern.');
        // 4. Prüfungsmodus (v3): Bewertung am geladenen Stand – Antwort „checked“, ohne den Stand zu ändern
        if (m?.pruefungsmodus) {
          const c = await app.check({ id: 'probe-check', vorlage: m.vorlageBeispiel || '', pruefung: m.pruefungBeispiel || '' }, 2500);
          if (!c) errors.push('Die App gibt „pruefungsmodus“ an, antwortet aber nicht auf „check“ (sofort { action: \'checked\', req, ok, score } schicken).');
          const h3 = await app.flush(1500); if (h3 && js(h3.state) !== js(g.state)) errors.push('Die App verändert bei „check“ ihren Stand – die Bewertung darf nichts verändern.');
        }
        // 5. Lösungsansicht (v4): Musterlösung zeigen – Antwort „loesung-ok“ (danach ist die App im Lösungsmodus: zuletzt prüfen)
        if (m?.loesungsansicht) {
          const r = await app.loesung({ id: 'probe-check', title: 'probe-Check', vorlage: m.vorlageBeispiel || '', pruefung: m.pruefungBeispiel || '', loesung: m.loesungBeispiel || '' }, 2500);
          if (!r) errors.push('Die App gibt „loesungsansicht“ an, antwortet aber nicht auf „loesung“ (sofort { action: \'loesung-ok\', task, ok, note } schicken).');
          else if (!r.ok) warnings.push('Die App kann die Musterlösung zum Beispiel aus dem Steckbrief nicht zeigen' + (r.note ? ': ' + r.note : '.'));
        }
      } else if (g && g.state == null) warnings.push('Die App meldet als Stand „null“ – dann kann der Player nichts speichern.');
    }
  }
  app.destroy(); box.remove();
  for (const e of [...new Set(errs)].slice(0, 5)) errors.push('Fehler beim Start der App: ' + e);
  const unknown = [...new Set(events)].filter(n => m && !m.events.some(e => e.name === n));
  if (unknown.length) warnings.push('Die App meldet Ereignisse, die nicht im Steckbrief stehen: ' + unknown.join(', '));
  return { ok: !errors.length, errors, warnings, infos, m };
}

/** flaches, graues Puzzle-Symbol (App ohne eigenes Symbol) – färbt sich mit der Schrift (currentColor) */
export const PUZZLE_SVG = '<svg class="pa-puz" viewBox="0 0 24 24" width="1.05em" height="1.05em" aria-hidden="true"><path fill="currentColor" d="M10 2.5a2.5 2.5 0 0 1 2.5 2.5v1H16a1 1 0 0 1 1 1v3.5h1a2.5 2.5 0 0 1 0 5h-1V19a1 1 0 0 1-1 1h-3.5v-1a2.5 2.5 0 0 0-5 0v1H4a1 1 0 0 1-1-1v-3.5h1a2.5 2.5 0 0 0 0-5H3V7a1 1 0 0 1 1-1h3.5V5A2.5 2.5 0 0 1 10 2.5z"/></svg>';
/** stilisiertes Klassendiagramm für Apps mit dem Symbol 🗂 (probe-App „Diagramme“) – gleiche Form wie „klassen“ in probe app/icons.js */
export const KLASSEN_SVG = '<svg class="pa-puz" viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M5.5 2h13v7h-13zM5.5 5.2h13M12 9l-3 3.8h6zM12 12.8v2.4M6 18v-2.8h12v2.8M2.8 18h6.4v4H2.8zM14.8 18h6.4v4h-6.4z"/></svg>';
/** Kennzeichen einer App-Aufgabe: Symbol und Name der App, sonst Puzzle und „App“ (lange Namen gekürzt, bleibt einzeilig) */
export const appTag = (icon, name) => { const n = String(name || '').trim() || 'App';
  return `${/^🗂/u.test(String(icon || '').trim()) ? KLASSEN_SVG : icon && !/^🧩$/u.test(String(icon).trim()) ? `<span class="pa-ic">${esc(String(icon).trim().slice(0, 8))}</span>` : PUZZLE_SVG} <span class="pa-nm" title="${esc(n)}">${esc(n.length > 22 ? n.slice(0, 21) + '…' : n)}</span>`; };

/** (v4) Musterlösung in einer verbundenen App zeigen; meldet, wenn die App das nicht kann oder nicht antwortet */
export async function showLoesung(app, t, say = () => { }) {
  const r = await app.loesung(t);
  if (!r) say('Diese App zeigt keine Musterlösung an (sie kennt die Lösungsansicht noch nicht).');
  else if (!r.ok) say('Die App konnte die Musterlösung nicht zeigen' + (r.note ? ': ' + esc(r.note) : '.'));
  return r;
}

/* ---------- Baustein „App-Aufgabe“ für den Lernpfad neben der App ---------- */
/**
 * Host für startPathFinder: verbindet den Lernpfad mit der App.
 *   events   Ereignisse aus dem Steckbrief (für das Formular)
 * host.event(name) aufrufen, wenn die App ein Ereignis meldet – passende App-Aufgaben werden gelöst.
 */
export function createAppHost({ events = [], name = 'App', vorlagen = '', icon = '' } = {}) {
  let api = null, app = null; const count = {};
  const done = b => { if (api.mode === 'preview' || !api.E()) api.solve(b.id); else api.toast(`✓ App: „${esc(b.title || 'App-Aufgabe')}“ wäre jetzt gelöst (in der Vorschau zählt es)`); };
  return {
    name, icon, appEvents: events, appVorlagen: vorlagen,
    attach(a) { api = a; },
    /** die App (mountApp) bzw. eine Funktion, die Aufgaben an sie schickt (v2) */
    link(a) { app = a; },
    /** App-Aufgabe in der App öffnen: Vorlage laden, Prüfung mitgeben */
    task(b, o = {}) { if (!app) { api?.toast('Die App ist hier nicht verbunden.'); return; }
      const t = { id: b.id, title: b.title || '', vorlage: b.vorlage || '', pruefung: b.pruefung || '', ...(o.loesung ? { loesung: b.appsol || '' } : {}), ...(b.img ? { bild: b.img } : {}) };
      if (typeof app === 'function') return app(t, o);
      if (o.loesung) return showLoesung(app, t, m => api?.toast(m, 6000));
      app.task(t); },
    /** die App meldet: Aufgabe gelöst (ihre Prüfung ist erfüllt) */
    solved(id) {
      if (!api) return;
      const b = api.doc.stations.flatMap(s => s.blocks).find(x => x.type === 'apptask' && x.id === id);
      if (b && !api.prog.solved[b.id]) done(b);
    },
    event(n, appId) { // appId: welche App meldet (Lernpfad mit mehreren Apps daneben) – sonst gilt das Ereignis für alle App-Aufgaben
      if (!api) return;
      const ck = appId ? appId + ':' + n : n; count[ck] = (count[ck] || 0) + 1; n = String(n);
      const open = api.doc.stations.flatMap(s => s.blocks).filter(b => b.type === 'apptask' && b.event === n && (!appId || !b.app || b.app === appId) && !api.prog.solved[b.id]);
      if (appId) { for (const b of open) if (count[ck] >= (+b.count || 1)) done(b); return; }
      for (const b of open) if (count[n] >= (+b.count || 1)) done(b);
    },
  };
}
/** App einer App-Aufgabe im normalen Lernpfad (b.app): eingepackt im Lernpfad (doc.apps) oder aus der Liste des Hosts (Editor) */
const lpAppId = (id, x) => !id || x.doc?.form === 'pruefung' ? null : (x.doc?.apps?.[id] || (x.host.lpApps || []).find(a => a.id === id) || (x.host.lpApps ? { id, name: id, icon: '' } : null));
const lpApp = (b, x) => lpAppId(b.app, x);
/** zweite App daneben (nur normaler Lernpfad / Challenge, nicht dieselbe wie die erste) */
const lpApp2 = (b, x) => b.app2 && b.app2 !== b.app ? lpAppId(b.app2, x) : null;
export const pappPlugin = {
  id: 'papp', name: 'probe-App',
  css: '.pa-vorlage{font:12.5px/1.4 ui-monospace,Menlo,monospace;background:var(--surface-2,#f3f3f3);padding:8px;border-radius:8px;white-space:pre-wrap;overflow-x:auto;margin-top:8px}',
  blocks: {
    apptask: {
      n: 'App-Aufgabe', ic: '🧩', g: 'App', h: 'Gelöst, wenn die App ein bestimmtes Ereignis meldet oder die Prüfung zur Vorlage erfüllt ist', openForm: true,
      make: () => ({ title: '', html: '', event: '', count: 1, vorlage: '', pruefung: '', xp: 20, tips: [], solution: '', solHide: true, img: '' }),
      check: () => true,
      label: b => b.title || 'die App-Aufgabe',
      render(b, x) {
        if (x.doc?.form === 'pruefung') { // Prüfung (Bearbeiten): welche App, Vorlage und Bedingung
          const A = (x.host.examApps || []).find(a => a.id === b.app) || x.doc.papps?.[b.app];
          let h = x.taskCard(b, { hint: A ? `Die Schüler bearbeiten die Aufgabe in „${esc(A.name)}“ (ohne Rückmeldung). Bewertet wird nach der Abgabe: ${(b.rubric || []).length ? 'du mit dem Erwartungshorizont (Prüfung der App als Vorschlag)' : b.pruefung ? 'die App prüft die Bedingung' : 'von dir'}.` : '⚙ → App wählen, Vorlage und Prüfung eintragen', whereHtml: appTag(A?.icon, A?.name) });
          if (x.E()) h = h.replace(/<\/div>$/, `<pre class="pa-vorlage">${b.vorlage ? 'Vorlage:\n' + esc(b.vorlage.length > 400 ? b.vorlage.slice(0, 400) + ' …' : b.vorlage) : ''}${b.pruefung ? `${b.vorlage ? '\n' : ''}Prüfung (nur für dich): ${esc(b.pruefung)}` : ''}</pre></div>`);
          return h;
        }
        const A = lpApp(b, x), A2 = A ? lpApp2(b, x) : null, evs = A ? (A.m?.events || A.events || []) : (x.host.appEvents || []); // A: eigene App dieser Aufgabe (öffnet sich neben dem Lernpfad); A2: zweite App daneben
        const ev = evs.find(e => e.name === b.event), task = !!(b.vorlage || b.pruefung);
        const hint = b.event ? `Die App${A ? '' : ' links'} prüft: ${esc(ev?.text || b.event)}${+b.count > 1 ? ` (${+b.count}×)` : ''}.`
          : task ? (b.pruefung ? 'Öffne die Aufgabe in der App – die App prüft deine Lösung.' : 'Öffne die Aufgabe in der App.') : '⚙ → Ereignis der App wählen oder Vorlage/Prüfung eintragen';
        const solBtn = x.solvedView && (task || b.appsol) ? `<button class="lp-btn alt" data-run="sol" title="Die App zeigt die Musterlösung (nur ansehen)">✓ Lösung in der App</button>` : ''; // Lösungsansicht der Lehrkraft
        const nm = A ? esc(A.name) + (A2 ? ' + ' + esc(A2.name) : '') : '';
        const buttons = solBtn ? solBtn : !(task || A) ? '' : !x.prog.solved[b.id] ? `<button class="lp-btn" data-run="open">▶ ${A ? `${nm} öffnen` : 'In der App öffnen'}</button>`
          : A ? `<button class="lp-btn alt" data-run="view" title="Die App mit deinen Eintragungen wieder öffnen">👁 ${nm} ansehen</button>` : ''; // gelöst: App mit dem Stand des Kindes öffnen, ohne die Vorlage neu zu laden
        let h = x.taskCard(b, { hint, buttons, whereHtml: A ? appTag(A.icon, A.name) + (A2 ? ' ' + appTag(A2.icon, A2.name) : '') : appTag(x.host.icon, x.host.name) });
        if ((task || (A2 && b.vorlage2)) && x.E()) h = h.replace(/<\/div>$/, `<pre class="pa-vorlage">${b.vorlage ? 'Vorlage:\n' + esc(b.vorlage.length > 400 ? b.vorlage.slice(0, 400) + ' …' : b.vorlage) : ''}${b.pruefung ? `${b.vorlage ? '\n' : ''}Prüfung: ${esc(b.pruefung)}` : ''}${A2 && b.vorlage2 ? `${b.vorlage || b.pruefung ? '\n' : ''}Vorlage für ${esc(A2.name)}:\n${esc(b.vorlage2.length > 300 ? b.vorlage2.slice(0, 300) + ' …' : b.vorlage2)}` : ''}</pre></div>`);
        return h;
      },
      run(a, b, x) { if (a === 'open' || a === 'view' || a === 'sol') x.host.task ? x.host.task(b, a === 'sol' ? { loesung: true } : { view: a === 'view' }) : x.toast('Die App ist hier nicht verbunden.'); }, // sol: Lösungsansicht – Musterlösung in der App // view: nur ansehen (gelöste Aufgabe), Vorlage nicht neu laden
      exportAs: b => ({ type: 'task', id: b.id, title: b.title, html: b.html || '' }),
      form: [
        { k: 'title', l: 'Titel', t: 'text' },
        { k: 'app', l: 'App', t: 'pa-lpapp' },
        { k: 'event', l: 'Gelöst, wenn die App meldet …', t: 'pa-event' },
        { k: 'count', l: 'Wie oft? (meist 1)', t: 'number' },
        { k: 'vorlage', l: 'Vorlage für die App (optional – wird beim Öffnen der Aufgabe in die App geladen)', t: 'pa-vorlage', rows: 6 },
        { k: 'pruefung', l: 'Prüfung (optional – die App meldet „gelöst“, wenn sie erfüllt ist)', t: 'text' },
        { k: 'appsol', l: 'Musterlösung für die App (optional – die App zeigt sie in der Lösungsansicht; leer = aus der Prüfung)', t: 'pa-loesung', rows: 4 },
        { k: 'app2', l: 'Zweite App daneben (optional – beide Apps öffnen sich nebeneinander, z. B. ein Messprotokoll; gelöst wird die Aufgabe über die erste App)', t: 'pa-lpapp2' },
        { k: 'vorlage2', l: 'Vorlage für die zweite App (optional)', t: 'pa-vorlage', of: 'app2', rows: 4, show: b => !!b.app2 },
        { k: 'img', l: 'Bild oder GIF zur Aufgabe (optional)', t: 'image' }, { k: 'imgSize', l: 'Größe des Bildes', t: 'select', o: [['', 'klein'], ['gross', 'groß – ganze Breite des Bausteins'], ['app', 'nur in der App (für Apps, die Bilder zeigen, z. B. „Diagramme“)']], show: b => !!b.img },
        { k: 'tips', l: 'Tipps (werden nacheinander aufgedeckt)', t: 'list', ph: 'Tipp', vis: 'tipsHide' },
        { k: 'solution', l: 'Lösung zum Aufdecken (leer = keine)', t: 'text' },
        { k: 'solHide', l: 'Lösung für Schüler sichtbar', t: 'shown', show: b => !!b.solution },
        { k: 'xp', l: 'XP', t: 'number' },
      ],
      inExam: true, // in Prüfungen (nur Apps mit Prüfungsmodus, Liste vom Host: host.examApps)
      examForm: [
        { k: 'title', l: 'Titel', t: 'text' },
        { k: 'app', l: 'App', t: 'pa-app' },
        { k: 'vorlage', l: 'Vorlage für die App (wird beim Öffnen der Aufgabe geladen – keine Lösungen hineinschreiben)', t: 'pa-vorlage', rows: 6 },
        { k: 'pruefung', l: 'Prüfung – Bedingung, mit der die App nach der Abgabe bewertet (Schüler sehen sie nie)', t: 'text' },
        { k: 'appsol', l: 'Musterlösung für die App (optional – die App zeigt sie in der Lösungsansicht und der Korrektur; leer = aus der Prüfung; Schüler sehen sie nie)', t: 'pa-loesung', rows: 4 },
        { k: 'rubric', l: 'Erwartungshorizont (optional – dann bewertest du selbst, die Prüfung der App ist ein Vorschlag)', t: 'rubric' },
        { k: 'img', l: 'Bild oder GIF zur Aufgabe (optional – steht auch neben der App bei der Aufgabenstellung)', t: 'image' }, { k: 'imgSize', l: 'Größe des Bildes', t: 'select', o: [['', 'klein'], ['gross', 'groß – ganze Breite des Bausteins'], ['app', 'nur in der App (für Apps, die Bilder zeigen, z. B. „Diagramme“)']], show: b => !!b.img },
      ],
    },
  },
  fields: {
    'pa-app': {
      html(f, v, b, x) {
        const A = x.host.examApps || [];
        if (!A.length) return `<label>${esc(f.l)}<span class="help">Keine App mit Prüfungsmodus verfügbar.</span></label>`;
        const cur = A.find(a => a.id === v);
        return `<label>${esc(f.l)}<select data-k="${f.k}">${cur ? '' : '<option value="">– App wählen –</option>'}${A.map(a => `<option value="${esc(a.id)}"${a.id === v ? ' selected' : ''}>${esc((a.icon || '🧩') + ' ' + a.name)}</option>`).join('')}</select>`
          + `${cur?.pruefung ? `<span class="help">Prüfung in dieser App: ${esc(cur.pruefung)}</span>` : ''}</label>`;
      },
    },
    'pa-vorlage': {
      html(f, v, b, x) {
        const two = f.of === 'app2', ea = two ? null : (x.host.examApps || []).find(a => a.id === b.app), LA = ea ? null : two ? lpApp2(b, x) : lpApp(b, x), vf = ea ? ea.vorlagen : LA ? (LA.m?.vorlagen || LA.vorlagen || '') : two ? '' : x.host.appVorlagen, fmt = vf ? `<span class="help">${esc(vf)}</span>` : '';
        return `<label>${esc(f.l)}${fmt}<textarea class="mono" data-k="${f.k}" rows="${f.rows || 5}" spellcheck="false" autocapitalize="off">${esc(v || '')}</textarea></label>
          <div class="row"><button class="take" data-pafile="${f.k}">⤒ Datei als Vorlage (z. B. .ggb)</button>${v && x.host.task ? `<button class="take" data-patry="1">▶ In der App ausprobieren</button>` : ''}</div>`;
      },
      click(d, b, draw, x) {
        if (d.patry) { x.host.task?.(b); return; }
        if (!d.pafile) return;
        const inp = document.createElement('input'); inp.type = 'file';
        inp.onchange = () => { const f = inp.files[0]; if (!f) return; if (f.size > 1.5e6) { x.toast('Die Datei ist zu groß (höchstens 1,5 MB).'); return; }
          const r = new FileReader(); r.onload = () => { b[d.pafile] = String(r.result); draw(); x.toast(`„${esc(f.name)}“ als Vorlage übernommen`); };
          if (/^text\/|json|xml|csv/.test(f.type) || /\.(txt|csv|json|xml)$/i.test(f.name)) r.readAsText(f); else r.readAsDataURL(f); };
        inp.click();
      },
    },
    'pa-loesung': { // (v4) Musterlösung im Format der App (```loesung) – nur für Lösungsansicht und Korrektur
      html(f, v, b, x) {
        const ea = (x.host.examApps || []).find(a => a.id === b.app), LA = ea ? null : lpApp(b, x), M = ea || LA?.m || LA || null;
        const fmt = M ? (M.loesungsansicht ? (M.loesung ? `<span class="help">${esc(M.loesung)}</span>` : '') : `<span class="help">⚠ Diese App kann noch keine Musterlösung zeigen.</span>`) : '';
        return `<label>${esc(f.l)}${fmt}<textarea class="mono" data-k="${f.k}" rows="${f.rows || 4}" spellcheck="false" autocapitalize="off">${esc(v || '')}</textarea></label>`;
      },
    },
    'pa-lpapp2': { // normaler Lernpfad / Challenge: zweite App neben der ersten (nicht dieselbe); Werte überträgt man von Hand
      html(f, v, b, x) {
        const A = (x.host.lpApps || []).filter(a => a.id !== b.app); if (!b.app || (!A.length && !v)) return '';
        return `<label>${esc(f.l)}<select data-k="${f.k}"><option value="">– keine –</option>${A.map(a => `<option value="${esc(a.id)}"${a.id === v ? ' selected' : ''}>${esc((a.icon || '🧩') + ' ' + a.name)}</option>`).join('')}${v && !A.some(a => a.id === v) ? `<option value="${esc(v)}" selected>${esc(v)}</option>` : ''}</select></label>`;
      },
    },
    'pa-lpapp': { // normaler Lernpfad: welche App öffnet diese Aufgabe (neben dem Lernpfad); im Lernpfad + App ohne Auswahl
      html(f, v, b, x) {
        const A = x.host.lpApps || []; if (!A.length && !v) return '';
        return `<label>${esc(f.l)}<select data-k="${f.k}"><option value="">– App wählen –</option>${A.map(a => `<option value="${esc(a.id)}"${a.id === v ? ' selected' : ''}>${esc((a.icon || '🧩') + ' ' + a.name)}</option>`).join('')}${v && !A.some(a => a.id === v) ? `<option value="${esc(v)}" selected>${esc(v)}</option>` : ''}</select><span class="help">Die App öffnet sich neben dem Lernpfad, bis „Erledigt“ getippt wird.</span></label>`;
      },
    },
    'pa-event': {
      html(f, v, b, x) {
        const LA = lpApp(b, x), E = LA ? (LA.m?.events || LA.events || []) : (x.host.appEvents || []), has = E.some(e => e.name === v);
        return `<label>${esc(f.l)}<select data-k="${f.k}"><option value="">– Ereignis wählen –</option>${E.map(e => `<option value="${esc(e.name)}"${e.name === v ? ' selected' : ''}>${esc(e.text || e.name)} (${esc(e.name)})</option>`).join('')}${v && !has ? `<option value="${esc(v)}" selected>${esc(v)} (nicht im Steckbrief)</option>` : ''}</select></label>`;
      },
    },
  },
  text: {
    'app-aufgabe': {
      n: 'App-Aufgabe', type: 'apptask', alias: ['appaufgabe', 'app'], keys: ['ereignis', 'anzahl', 'vorlage', 'pruefung', 'tipp', 'loesung', 'xp', 'punkte', 'erwartung', 'app', 'daneben', 'bild'], fences: true,
      helpIf: env => env.withApp !== false, // im KI-Prompt nur, wenn der Lernpfad zu einer App gehört
      help: `### App-Aufgabe: Titel
Arbeitsauftrag: was die Schüler in der App tun sollen (ein, zwei Sätze).
Bild: anhang:name               (optional: Bild zur Aufgabe aus dem Anhang, „| groß“ für die ganze Breite – erscheint in der Aufgabe und in Prüfungen neben der App; „| app“ = nur in der App, wenn deren Vorlage ein Bild zeigen kann)
Ereignis: name-des-ereignisses  (ein Ereignis aus der Liste der App oben – genau so geschrieben)
Anzahl: 1                       (optional: wie oft das Ereignis kommen muss)
Tipp: …
XP: 20
– nur wenn die App Vorlagen bzw. Prüfungen kann (steht dann bei der App) – statt oder neben „Ereignis:“:
\`\`\`vorlage
(Inhalt der Vorlage genau im Format der App – wird beim Öffnen der Aufgabe in die App geladen)
\`\`\`
Prüfung: …                      (Bedingung im Format der App; die App meldet „gelöst“, wenn sie erfüllt ist)
\`\`\`loesung
(optional, nur wenn die App eine Lösungsansicht hat: Musterlösung im Lösungsformat der App – die Lehrkraft sieht sie in der App)
\`\`\`
– optional, nur in Lernpfaden und Challenges und nur, wenn die Aufgabe wirklich zwei der oben genannten Apps gleichzeitig braucht (z. B. messen und Messwerte protokollieren):
Daneben: kennung-der-zweiten-app (öffnet sich neben der ersten App; die Schüler übertragen Werte von Hand; gelöst wird die Aufgabe über Ereignis/Prüfung der ersten App)
\`\`\`vorlage daneben
(optional: Vorlage für die zweite App, genau in deren Format)
\`\`\`
– in einer Prüfung: keine Ereignisse, Tipps oder XP, dafür „App: kennung-der-app“, „Punkte: n“ und immer Vorlage und Prüfung (die App bewertet danach bei der Lehrkraft,
  Teilpunkte möglich); optional „Erwartung: Teilaspekt (Punkte)“ – dann bewertet die Lehrkraft selbst, die Prüfung der App ist nur ein Vorschlag`,
      make(S, H) {
        const v2 = (S.code || []).find(c => c.lang === 'vorlage' && c.tag === 'daneben'), vf = (S.code || []).find(c => c !== v2 && (c.lang === 'vorlage' || /^vorlage$/i.test(c.tag))), lf = (S.code || []).find(c => c.lang === 'loesung' || c.lang === 'lösung' || /^l(oe|ö)sung$/i.test(c.tag || ''));
        const b = { type: 'apptask', title: S.title, html: H.md(S.body), event: (S.one('ereignis') || '').trim().toLowerCase(), count: S.num('anzahl', 1),
          vorlage: vf ? vf.code : (S.one('vorlage') || '').trim(), pruefung: (S.one('pruefung') || '').trim(),
          xp: S.num('xp', 20), tips: S.all('tipp').map(H.inline || (t => t)), solution: S.one('loesung') ? (H.inline || (t => t))(S.one('loesung')) : '', img: '' };
        const rub = S.all('erwartung').map(x => { const m = x.match(/^(.*?)\s*\((\d+(?:[.,]\d+)?)\s*(?:P\.?|Punkte?)?\)\s*$/i); return m ? { t: m[1].trim(), p: parseFloat(m[2].replace(',', '.')) } : { t: x.trim(), p: 1 }; }).filter(r => r.t);
        if (rub.length) { b.rubric = rub; b.pts = rub.reduce((a, r) => a + r.p, 0); }
        const aid = (S.one('app') || '').trim(); if (aid) b.app = aid; // Prüfung: welche probe-App (Kennung oder Name)
        const a2 = (S.one('daneben') || '').trim(); if (a2) { b.app2 = a2; if (v2?.code.trim()) b.vorlage2 = v2.code; } // zweite App neben der ersten (Lernpfad, Challenge)
        { const v = S.one('bild'); if (v && H.img) { const m = String(v).match(/^(.*?)\s*\|\s*(gro(?:ß|ss)|klein|(?:nur )?(?:in der )?app)\s*$/i), src = H.img(m ? m[1] : v, S.line); if (src) { b.img = src; if (m && /^gro/i.test(m[2])) b.imgSize = 'gross'; else if (m && /app$/i.test(m[2])) b.imgSize = 'app'; } } } // Bild zur Aufgabe
        if (lf && lf.code.trim()) b.appsol = lf.code.replace(/\s+$/, ''); // (v4) Musterlösung für die Lösungsansicht der App
        if (!b.event && !b.pruefung && !rub.length) H.warn(S.line, `App-Aufgabe „${S.title}“: Es fehlt „Ereignis:“ oder „Prüfung:“ – sonst kann die App sie nicht lösen.`);
        return H.hideDefaults ? H.hideDefaults(b, S) : b;
      },
      toText(b, { md, ref }) {
        return [`### App-Aufgabe: ${md(b.title || '')}`, md(b.html || ''), b.img && ref ? `Bild: ${ref(b.img, 'bild')}${b.imgSize === 'gross' ? ' | groß' : b.imgSize === 'app' ? ' | app' : ''}` : '', b.app ? `App: ${b.app}` : '', b.event ? `Ereignis: ${b.event}` : '', +b.count > 1 ? `Anzahl: ${+b.count}` : '',
          b.vorlage ? '```vorlage\n' + b.vorlage + '\n```' : '', b.pruefung ? `Prüfung: ${b.pruefung}` : '', b.appsol ? '```loesung\n' + b.appsol + '\n```' : '',
          b.app2 ? `Daneben: ${b.app2}` : '', b.app2 && b.vorlage2 ? '```vorlage daneben\n' + b.vorlage2 + '\n```' : '',
          ...(b.rubric || []).map(r => `Erwartung: ${r.t} (${String(r.p).replace('.', ',')})`),
          ...(b.tips || []).map(t => `Tipp: ${md(t)}`), b.solution ? `Lösung: ${md(b.solution)}` : '', b.app && b.xp == null ? '' : `XP: ${b.xp ?? 20}`].filter(Boolean).join('\n');
      },
    },
  },
};

/** Bild der Aufgabe für die App (v6): nur eingebettete Bilder */
const bildOf = src => /^data:image\//.test(String(src || '')) ? { bild: String(src) } : {};
/** Bilder aller App-Aufgaben einer App im Lernpfad → { Aufgaben-Kennung: data:-URL } (appId leer: alle) */
export const bilderOf = (doc, appId = '') => Object.fromEntries((doc?.stations || []).flatMap(s => s.blocks || []).filter(b => b.type === 'apptask' && b.img && (!appId || !b.app || b.app === appId)).map(b => [b.id, b.img]));

/** Regeln für die KI, die zu einer App den Lernpfad schreibt (kommt in den Prompt) */
export function appPromptRules(m, { block = false, id = '' } = {}) {
  let ex = m?.demoTasks ?? appDemoTasks(m);
  // App per Baustein: in jedes Beispiel die Zeile „App: <Kennung>“ direkt unter den Arbeitsauftrag setzen
  if (ex && block && id) ex = ex.split(/\n\n(?=###)/).map(t => { const L = t.split('\n'); let k = L.findIndex((l, i) => i > 0 && /^(Ereignis|Prüfung|Tipp|Lösung|Anzahl)\s*:|^```vorlage/i.test(l)); if (k < 0) k = L.length; L.splice(k, 0, `App: ${id}`); return L.join('\n'); }).join('\n\n');
  return appPromptRaw(m, block).replace(/\n{2,}/g, '\n') + (ex ? `- BEISPIELE aus der Demo der App (so sehen gute App-Aufgaben für „${m.name}“ aus – Format und Ereignisse übernehmen, Inhalte zum Thema neu schreiben):\n${ex.split('\n').map(l => '    ' + l).join('\n')}\n` : '');
}
/** Regeln für die KI, die eine PRÜFUNG mit App-Aufgaben schreibt (nur Apps mit Prüfungsmodus) */
export function appExamRules(m) {
  return `PRÜFUNG MIT DER APP „${m.name}“: In App-Aufgaben arbeiten die Schüler in der App „${m.name}“${m.beschreibung ? ` – ${String(m.beschreibung).trim().replace(/[.!]+$/, '')}` : ''}. Sie öffnet sich bildschirmfüllend, die Schüler kehren mit „Zurück zur Prüfung“ zurück; die App zeigt in der Prüfung keine Rückmeldung.
- Schreibe dafür „### App-Aufgabe“-Abschnitte (Format unten) mit kurzem Arbeitsauftrag, der Zeile „App: ${m.id || m.name}“, Vorlage (\`\`\`vorlage-Block), „Prüfung:“-Zeile und „Punkte: n“ – KEINE „Ereignis:“-, „Tipp:“-, „Lösung:“- oder „XP:“-Zeilen.
- Die VORLAGE sehen die Schüler – keine Lösungen hineinschreiben. Format: ${m.vorlagen || '(siehe Beschreibung der App)'}${m.vorlageBeispiel ? `\n  Beispiel:\n${m.vorlageBeispiel.split('\n').map(l => '    ' + l).join('\n')}` : ''}
- Die PRÜFUNG sehen die Schüler nie: Die App wertet sie nach der Abgabe am Stand der Schüler aus (Teilpunkte möglich). Format: ${m.pruefung || '(siehe App)'}${m.pruefungBeispiel ? ` – Beispiel: Prüfung: ${m.pruefungBeispiel}` : ''}
${m.loesungsansicht ? `- MUSTERLÖSUNG FÜR DIE APP: Gib jeder App-Aufgabe mit Vorlage bzw. „Prüfung:“ einen \`\`\`loesung-Block mit der vollständigen Musterlösung – die Lehrkraft sieht sie in der Lösungsansicht in der App, Schüler nie. Format: ${m.loesung || '(siehe App)'}${m.loesungBeispiel ? `\n  Beispiel:\n${m.loesungBeispiel.split('\n').map(l => '    ' + l).join('\n')}` : ''}
` : ''}- Für Teile, die die App nicht prüfen kann, zusätzlich Zeilen „Erwartung: Teilaspekt (Punkte)“ – dann bewertet die Lehrkraft und die Prüfung der App ist nur ein Vorschlag.
- Jede App-Aufgabe prüft eine klar umrissene Fertigkeit; wie viele Punkte auf App-Aufgaben entfallen, steht in den Regeln oben.
${m.regeln ? m.regeln.split('\n').map(l => l.trim() ? `- ${l.replace(/^[-•]\s*/, '')}` : '').filter(Boolean).join('\n') + '\n' : ''}`;
}
/** App-Aufgaben aus dem Demo-Lernpfad als kurzer Text (Beispiele für den KI-Prompt; höchstens 4 und etwa 2500 Zeichen, ohne Bilder) */
export function appDemoTasks(m) {
  let secs = [];
  if (m?.lernpfadText) {
    const L = String(m.lernpfadText).split('\n'); let cur = null, fence = false;
    for (const l of L) {
      if (/^```/.test(l)) fence = !fence;
      if (!fence && /^###\s*App-Aufgabe/i.test(l)) { cur = [l]; secs.push(cur); continue; }
      if (cur && !fence && (/^##/.test(l) || /^\[/.test(l) || /^!\[/.test(l))) { cur = null; continue; }
      if (cur && !/^XP:/i.test(l)) cur.push(l);
    }
    secs = secs.map(s => s.join('\n').trim());
  } else if (m?.lernpfad?.stations) {
    const md = t => String(t || '').replace(/<[^>]+>/g, '').trim();
    secs = m.lernpfad.stations.flatMap(s => s.blocks).filter(b => b.type === 'apptask').map(b => [`### App-Aufgabe: ${md(b.title)}`, md(b.html), b.event ? `Ereignis: ${b.event}` : '', b.vorlage ? '```vorlage\n' + b.vorlage + '\n```' : '', b.pruefung ? `Prüfung: ${b.pruefung}` : '', b.appsol ? '```loesung\n' + b.appsol + '\n```' : ''].filter(Boolean).join('\n'));
  }
  let out = '', n = 0;
  for (const s of secs) { if (n >= 4 || out.length + s.length > 2500) break; out += (out ? '\n\n' : '') + s; n++; }
  return out;
}
function appPromptRaw(m, block = false) {
  return `${block ? `APP „${m.name}“: Die interaktive App „${m.name}“${m.beschreibung ? ` (${String(m.beschreibung).trim().replace(/[.!]+$/, '')})` : ''} öffnet sich neben dem Lernpfad, sobald die Schüler in einer App-Aufgabe „▶ ${m.name} öffnen“ tippen, und schließt mit „Erledigt“; ihr Stand bleibt erhalten.`
    : `APP-LERNUMGEBUNG „${m.name}“: Neben dem Lernpfad läuft die interaktive App „${m.name}“${m.beschreibung ? ` – ${String(m.beschreibung).trim().replace(/[.!]+$/, '')}` : ''}.`}
- Baue in die Stationen „### App-Aufgabe“-Abschnitte (Format siehe unten): Die Schüler tun etwas in der App, die App meldet ein Ereignis, und die Aufgabe ist gelöst.
${m.events.length ? `- Verwende NUR diese Ereignisse der App (Name genau so schreiben):
${m.events.map(e => `  • ${e.name} – ${e.text || ''}`).join('\n')}` : '- Die App meldet keine festen Ereignisse – App-Aufgaben arbeiten hier mit Vorlage und Prüfung.'}
${m.vorlagen ? `- VORLAGEN: Diese App lädt zu jeder App-Aufgabe eine Vorlage (\`\`\`vorlage-Block in der App-Aufgabe). Format: ${m.vorlagen}${m.vorlageBeispiel ? `
  Beispiel:
${m.vorlageBeispiel.split('\n').map(l => '    ' + l).join('\n')}` : ''}
- Gib jeder App-Aufgabe, in der die Schüler etwas Neues in der App tun, eine passende Vorlage – genau im Format der App.` : ''}
${m.pruefung ? `- PRÜFUNG: Die App prüft selbst, ob eine App-Aufgabe gelöst ist („Prüfung:“-Zeile). Format: ${m.pruefung}${m.pruefungBeispiel ? ` – Beispiel: Prüfung: ${m.pruefungBeispiel}` : ''}
- App-Aufgaben mit „Prüfung:“ brauchen kein „Ereignis:“. Die Prüfung muss zur Vorlage und zum Arbeitsauftrag passen und eindeutig erfüllbar sein.` : ''}
${m.loesungsansicht ? `- MUSTERLÖSUNG FÜR DIE APP: Gib jeder App-Aufgabe mit Vorlage bzw. „Prüfung:“ einen \`\`\`loesung-Block mit der vollständigen Musterlösung – die Lehrkraft sieht sie in der Lösungsansicht in der App, Schüler nie. Format: ${m.loesung || '(siehe App)'}${m.loesungBeispiel ? `\n  Beispiel:\n${m.loesungBeispiel.split('\n').map(l => '    ' + l).join('\n')}` : ''}
` : ''}- Erkläre im Lernpfad, was die Schüler in der App tun sollen (die App selbst erklärt wenig); wo es passt und die Lehrkraft nichts anderes vorgibt, ergänze kurze Verständnisfragen.
${block ? '' : `- Stationen ohne App-Aufgabe, in denen konzentriert etwas anderes bearbeitet wird (Zuordnen, Sortieren, Lückentext …), bekommen direkt unter der Stationszeile „App: ausblenden“ – der Lernpfad nutzt dann die volle Breite. Sobald eine Station mit App-Aufgabe beginnt, erscheint die App von selbst; „App: einblenden“ zeigt sie auch ohne App-Aufgabe (z. B. wenn die App erklärt wird).
`}- Je App-Aufgabe genau eine Zeile „Ereignis:“ (oder Vorlage und „Prüfung:“); eine App-Aufgabe prüft genau eine Sache.
${m.regeln ? m.regeln.split('\n').map(l => l.trim() ? `- ${l.replace(/^[-•]\s*/, '')}` : '').filter(Boolean).join('\n') + '\n' : ''}`;
}

/** Beschreibung von „theme“ (Design der App für ihre Lernpfade) – für den Bau- und den Änderungs-Prompt */
export const THEME_SPEC = `DESIGN DER APP FÜR IHRE LERNPFADE (Feld „theme“ im Steckbrief, empfohlen): Lernpfade und Challenges zu dieser App übernehmen es,
damit Lernpfad und App wie aus einem Guss aussehen (die Lehrkraft kann es danach anpassen). Nur diese festen Angaben – KEIN freies CSS:
   "theme": {
     "farben": {
       "hell":   { "hintergrund": "#…", "flaeche": "#…", "schrift": "#…", "linien": "#…", "akzent1": "#…", "akzent2": "#…",
                   "knoepfe": "#…", "kopf": ["#…", "#…"], "kopfschrift": "#…" },
       "dunkel": { … dieselben Felder … }
     },
     "stationen": "eckig | rund | skizziert",
     "bausteine": "Ecken, Rahmen, Fläche – z. B. \"leicht rund, Schatten, Fläche\" (Ecken: eckig | leicht rund | rund; Rahmen: ohne Rahmen | dünn | kräftig | Schatten | Pixel; Fläche: Fläche | durchsichtig | getönt)",
     "knoepfe": "Form, Stil – z. B. \"Pille, gefüllt\" (Form: eckig | rund | Pille; Stil: gefüllt | umrandet | Pixel)",
     "schrift": "Pixel | schlicht | elegant | Handwriting | eigene",
     "trenner": "Linie | Doppelt | Gestrichelt | Punkte | Welle | keiner",
     "muster": "Punkte | Raster | keins | ein Emoji",
     "deko": "Motiv für Dekorationen neben Stationen und Bausteinen, z. B. \"herunterhängende Kabel, kleine Platinen, Lötstellen\""
   }
   - Farben als Hex (#1f6f8b), passend zu den Farben der App. „hintergrund“ = Seite, „flaeche“ = Aufgabenkarten, „schrift“ = Text (Kontrast zu
     hintergrund und flaeche mindestens 4,5 : 1), „linien“ = Rahmen, „akzent1“ = Überschriften und Links, „akzent2“ = zweite Akzentfarbe,
     „knoepfe“ = Knöpfe (optional), „kopf“ = 1–3 Farben für den Verlauf im Kopf (optional), „kopfschrift“ = Schrift im Kopf (optional).
     „dunkel“ ist optional – fehlt es, erscheinen die Lernpfade immer hell (fehlt „hell“, immer dunkel).
   - Statt eigener Farben geht auch eine Palette: "palette": "Meer" (oder Hack, Lumi, Notizbuch, Zeitung, Chat, Stickeralbum, Forscherheft, Schatzkarte, Level-Auswahl, Pastell, Wald, Nacht, Terminal, Bauplan …).
   - Alle Felder sind optional; weglassen, was nicht passt.
   - Eigene Schrift (nur wenn sie wirklich zur App gehört): "schrift": "eigene" und
     "eigeneSchrift": { "name": "…", "datei": "data:font/woff2;base64,…", "lizenz": "SIL Open Font License 1.1", "quelle": "https://…" } –
     EINE eingebettete WOFF2-Datei, höchstens 250 KB (nur lateinische Zeichen samt Umlauten, eine Schriftstärke), nur mit freier Lizenz
     (SIL Open Font License, Apache 2.0, Ubuntu Font Licence, CC0, MIT) und mit Herkunft – sonst lehnt der probe-Check sie ab.
     Sie gilt für Überschriften. Kein ausgedachtes Base64: Wenn du die Schriftdatei nicht wirklich hast, lass die eigene Schrift weg.
   - NUR die oben genannten Felder (palette oder farben, stationen, bausteine, knoepfe, schrift, eigeneSchrift, trenner, muster, deko) –
     KEINE weiteren (kein name, beschreibung, css, style, station, baustein, knopf …), Farben nur unter "farben" → "hell"/"dunkel".
     „schrift“ ist genau eines der Wörter Pixel, schlicht, elegant, Handwriting oder eigene – keine CSS-Schriftliste.
   - Vollständiges, gültiges Beispiel:
     "theme": {
       "farben": {
         "hell":   { "hintergrund": "#f4f7fb", "flaeche": "#ffffff", "schrift": "#1f2a37", "linien": "#d9e0ea",
                     "akzent1": "#3157f5", "akzent2": "#2b6a1c", "knoepfe": "#3157f5", "kopf": ["#e8eeff", "#e9f6df"], "kopfschrift": "#1f2a37" },
         "dunkel": { "hintergrund": "#141a24", "flaeche": "#1d2533", "schrift": "#e8edf5", "linien": "#33405a",
                     "akzent1": "#8ea7ff", "akzent2": "#8fd17a", "knoepfe": "#6f8dff", "kopf": ["#1e2a4a", "#1f3322"], "kopfschrift": "#e8edf5" }
       },
       "stationen": "rund", "bausteine": "leicht rund, dünn, Fläche", "knoepfe": "rund, gefüllt",
       "schrift": "schlicht", "trenner": "Punkte", "muster": "Punkte",
       "deko": "Papierkante, Bleistift, Textmarker-Strich"
     }`;

/** Das vollständige Regelwerk einer probe-App (was sie darf, was sie muss, Steckbrief, Demo, Design, Selbstprüfung) – eine Quelle
 *  für den Bau-, den Prüf- und den Korrektur-Prompt, damit keiner veraltet */
/** Fächer mit Formelzeichen und Rechnungen – nur dort braucht die App die Regeln zu sub/sup/MathML (ohne Fach: alle Regeln) */
const mintFach = f => !String(f || '').trim() || /mathe|physik|chemie|biolog|informatik|natur|\bnut\b|technik|astronom|mint/i.test(f);
export function appRules({ fach = '', jg = '' } = {}) {
  const mint = mintFach(fach);
  return `DIE APP DARF NICHT (sie läuft in einem abgeschotteten Rahmen ohne Internet – alles davon ist dort gesperrt und lässt die App scheitern)
- etwas aus dem Internet laden: keine Bibliotheken, Skripte, CDNs, Webfonts, Bilder, Videos, iframes oder Karten von außen,
  kein fetch, XMLHttpRequest, WebSocket, import() von URLs, keine Web Worker aus Dateien. Alles steckt in dieser EINEN Datei.
- sich auf Werkzeuge stützen, die nur online laufen (z. B. GeoGebra, Desmos, YouTube, Google Maps, Three.js vom CDN). Wenn die Idee so ein
  Werkzeug braucht: das Nötige selbst bauen (SVG, Canvas, eigenes kleines JavaScript) oder weglassen – und in „regeln“ ehrlich notieren,
  was die App kann und was nicht.
- Browser-Speicher benutzen (localStorage, sessionStorage, IndexedDB, Cookies) – den Stand verwaltet der Player.
- alert(), confirm(), prompt(), window.open, Links mit target="_blank", Formulare, die etwas senden, oder top/parent.location.
- Namen, Fotos oder andere personenbezogene Daten abfragen.
- JavaScript-Code zur Laufzeit erzeugen: kein eval(), kein new Function(), kein setTimeout mit Text – das ist gesperrt.

ERLAUBT
- WebAssembly (z. B. ein Synthesizer, eine Physik- oder Noten-Engine), wenn das Modul IN der Datei steckt: als Base64 in einem
  <script>-Block, dekodiert und mit WebAssembly.instantiate(bytes, imports) gestartet – kein Nachladen einer .wasm-Datei, kein fetch,
  kein instantiateStreaming. Bei Emscripten: mit -sSINGLE_FILE=1 bauen und prüfen, dass der Startcode kein eval/new Function benutzt.
  Das Modul zählt zu den 12 MB.
- Eingebettete Bilder, Töne und Schriften als data:-URL, Canvas, SVG, Web Audio, Pointer-Events, CSS-Animationen.
- Vorlesen und Aufnehmen ÜBER DEN PLAYER (der Rahmen darf selbst kein Mikrofon öffnen): „load“ bringt caps { tts, mic }.
  Vorlesen: send({ action: 'tts', cmd: 'speak', id, text, lang: 'en-GB', rate: 0.8 }) → Antworten { action: 'tts', id, event: 'start' | 'end' | 'error' };
  cmd: 'stop' bricht ab; cmd: 'voices', lang, req → { event: 'voices', voices: [{ name, lang, local }] }.
  Aufnehmen (nur mit "mikrofon": true im Steckbrief, nicht bei readonly): send({ action: 'mic', cmd: 'start', max: 20 }) / cmd: 'stop' / 'cancel'
  → { action: 'mic', event: 'start' | 'data' (blob, ms) | 'stop' | 'error' (msg) }. Die Aufnahme nur abspielen (URL.createObjectURL) –
  NIE in „state“ ablegen oder weitergeben.
- Große Daten (z. B. Aufnahmen) im Speicher des Players (nur mit "speicher": true): send({ action: 'store', cmd: 'put' | 'get' | 'del' | 'list',
  key, value, req }) → { action: 'store', req, ok, value | keys }. Liegt NUR auf diesem Gerät – die Nutzer müssen eine Projektdatei sichern.
- Dateien teilen/herunterladen und https-Links öffnen ÜBER DEN PLAYER: send({ action: 'file', cmd: 'offer', blob, name, title, text, req })
  bzw. send({ action: 'link', url, title, req }) → Antwort { req, event: 'shared' | 'downloaded' | 'opened' | 'closed' | 'error' }.
  Dateien öffnen darf die App selbst mit <input type="file">.

DIE APP MUSS
1. Das probe-Protokoll sprechen (window.parent.postMessage, alle Nachrichten mit type: 'probe-app') – nimm dafür genau dieses Gerüst
   und fülle die mit ★ markierten Stellen:

   <script>
   let state = null, readonly = false, loaded = false, task = null, exam = false;
   const send = m => parent.postMessage(Object.assign({ type: 'probe-app' }, m), '*');
   const hi = setInterval(() => { if (!loaded) send({ action: 'ready', v: 2 }); else clearInterval(hi); }, 1000); send({ action: 'ready', v: 2 });
   addEventListener('message', e => {
     const m = e.data; if (!m || m.type !== 'probe-app') return;
     if (m.action === 'load') { loaded = true; readonly = !!m.readonly; exam = !!m.exam; state = m.state || neuerStand(); zeigeStand(); }
     if (m.action === 'flush') send({ action: 'state', state, summary: zusammenfassung(), req: m.req });
     if (m.action === 'task') { task = m.task; ladeVorlage(task); }                  // nur wenn die App Vorlagen kann (siehe 4.)
     if (m.action === 'check') { const r = bewerte(m.task); send({ action: 'checked', req: m.req, ok: r.ok, score: r.score, note: r.note }); } // Prüfungsmodus (12.)
     if (m.action === 'loesung') { const r = zeigeLoesung(m.task); send({ action: 'loesung-ok', task: m.task.id, ok: r.ok, note: r.note }); } // Lösungsansicht (13.)
   });
   function speichern() { if (!readonly) send({ action: 'state', state, summary: zusammenfassung() }); }   // nach JEDER Änderung aufrufen
   function ereignis(name) { if (!readonly) send({ action: 'event', name }); }       // Namen genau wie im Steckbrief
   function geloest() { if (!readonly && !exam && task) send({ action: 'solved', task: task.id }); } // die Prüfung der geöffneten Aufgabe ist erfüllt
   function bewerte(t) { /* ★ Prüfung t.pruefung am Stand zur Vorlage t.vorlage auswerten – NICHTS ändern */ return { ok: false, score: 0, note: '' }; }   // nur mit Prüfungsmodus (12.)
   function zeigeLoesung(t) { /* ★ Musterlösung zur Vorlage t.vorlage zeigen – aus t.loesung bzw. sonst aus t.pruefung; schreibgeschützt, NICHT speichern */ return { ok: false, note: '' }; } // 13.
   function neuerStand() { return { /* ★ Anfangszustand */ }; }
   function zeigeStand() { /* ★ die GANZE Ansicht aus state aufbauen – auch Auswahl, Modus, offene Ansicht */ }
   function zusammenfassung() { return { pct: /* ★ 0–100 */ 0, text: /* ★ z. B. '5 von 8 richtig' */ '' }; }
   </script>
   Kann die App keine Vorlagen (4b) und keinen Prüfungsmodus (12.), lässt du die Zeilen zu „task“, „check“ und „loesung“ sowie
   ladeVorlage/bewerte/zeigeLoesung ersatzlos weg; geloest() bleibt nur, wenn die App selbst Aufgaben prüft. Die Variablen in der ersten Zeile und alle übrigen Zeilen bleiben
   stehen; ergänzen darfst du (z. B. in zeigeStand() einen geladenen Stand prüfen und reparieren).

2. Den Stand vollständig in „state“ halten (kleines JSON, deutlich unter 200 kB, keine Bilder darin – Zeichnungen, Malspuren oder Kleckse als
   Liste kleiner Objekte mit gerundeten Koordinaten und einer Obergrenze, z. B. die letzten 300 Striche, nie als Canvas-Bild oder data:-URL): Wird ein gespeicherter Stand geladen,
   sieht alles genau so aus wie vorher – das gilt auch für die Lehrkraft, die so live zuschaut. Gibt man der App einen geladenen Stand
   wieder ab („flush“), muss er unverändert zurückkommen.
3. Bei readonly (Nur ansehen: Lehrkraft, beendete Einheit) nichts verändern lassen: Eingaben, Ziehen und Knöpfe sperren (sichtbar, z. B.
   abgeblendet), keine „state“-, „event“- oder „solved“-Nachrichten schicken.
4. Prüfbares melden – mindestens eines davon:
   a) Ereignisse: 3–10 sinnvolle Ereignisse („event“) für Momente, die eine App-Aufgabe prüfen kann (z. B. „zellkern-richtig“, „alle-richtig“).
      Namen klein, ohne Leerzeichen und Umlaute, Aufbau „was-art“: gleichartige Ereignisse teilen den LETZTEN Wortteil (zellkern-richtig,
      zellwand-richtig; gelb-gemischt, gruen-gemischt) – daran erkennt der probe-Check die Arten. Das Ereignis kommt in dem Moment,
      in dem es eintritt (z. B. beim Loslassen), und darf bei jeder Wiederholung erneut kommen.
   b) Vorlagen und Prüfungen (wenn Aufgaben unterschiedliche Ausgangslagen brauchen, z. B. Konstruktionen, Datensätze, Startwerte):
      Bei „task“ lädt die App task.vorlage (Text in einem Format, das DU festlegst und im Steckbrief beschreibst – oder eine data:-URL
      einer Datei) und merkt sich task.pruefung (eine Bedingung in einem Format, das DU festlegst). Ist die Bedingung erfüllt: geloest().
      Der Stand jeder Aufgabe bleibt erhalten (z. B. state.aufgaben[task.id]), damit man zurückkehren kann.
5. Einen sichtbaren „Neu beginnen“-Knopf (setzt den Stand zurück, mit Rückfrage IN der App).
6. iPad-tauglich: Bedienung mit dem Finger (Pointer-Events: pointerdown/pointermove/pointerup, touch-action: none auf Zieh-Flächen), große
   Ziele (mind. 44 px), kein Scrollen der ganzen Seite nötig, keine Information nur per Mausüber.
   FLEXIBLE GRÖSSE: Die Breite ändert sich während der Arbeit – Schüler und Lehrkraft ziehen die Trennlinie zum Lernpfad zwischen etwa
   320 px und voller Bildschirmbreite (bis 1400 px), Höhe 500–1000 px. Alles muss dann sichtbar und bedienbar bleiben: Grafiken als SVG mit
   viewBox (skalieren mit), Layout mit Flexbox/Grid und Umbruch (schmal: untereinander, breit: nebeneinander), keine festen Pixelbreiten
   über 320 px, auf „resize“ reagieren statt Größen nur beim Start zu berechnen (Canvas neu zeichnen). Der Stand bleibt dabei erhalten.
   PLATZ NUTZEN: Die Hauptfläche (Zeichen- oder Malfläche, Grafik, Spielfeld) füllt den freien Platz (flex: 1) – kein festes Seitenverhältnis
   mit leeren Rändern oben und unten. Den App-Namen nicht noch einmal als große Überschrift zeigen: Der Player zeigt ihn schon im Kopf.
7. Deutsch, Schüler werden mit „du“ angesprochen, kurze Texte; die App erklärt nur das Nötigste (Erklärungen stehen im Lernpfad).
   Klare, freundliche Gestaltung, gut lesbar, auch für Farbenblinde unterscheidbar (nicht nur Rot/Grün). Wo Farbe selbst das Thema ist
   (Farben mischen, Malen, Licht), bekommt jede Farbe zusätzlich ihren Namen oder ein Kürzel (am Knopf, am Klecks, an der Lampe).
   HELL UND DUNKEL: Viele iPads stehen auf dunklem Modus. Entweder die App gestaltet sich mit @media (prefers-color-scheme: dark) um, oder sie
   setzt bewusst überall eigene Hintergründe (dann bleibt sie hell). Nie dunkle Schrift auf geerbtem dunklem Hintergrund oder umgekehrt;
   jede Schrift hat mindestens 4,5 : 1 Kontrast zu ihrem Hintergrund – in BEIDEN Modi; Grafiken (SVG) mit eigener Fläche oder in Farben, die auf
   beiden Hintergründen lesbar sind.
${mint ? `   Formelzeichen und Einheiten ECHT setzen: in der App mit HTML <sub>/<sup> (v<sub>Anfang</sub>, m/s<sup>2</sup>, E<sub>kin</sub>), Brüche und
   Formeln als MathML (<math><mi>v</mi><mo>=</mo><mfrac><mrow><mi mathvariant="normal">Δ</mi><mi>s</mi></mrow><mrow><mi mathvariant="normal">Δ</mi><mi>t</mi></mrow></mfrac></math>) –
   nie „v_Anfang“, „m/s2“ oder „Δs/Δt“ als bloßen Text. Auch in Beschriftungen von SVG-Grafiken: <tspan baseline-shift="sub" font-size="70%">.` : ''}
8. Robust: keine Fehler in der Konsole; unbekannte oder leere Stände führen zu einem sauberen Neustart statt zu einem Absturz.
   GRÖSSE: die ganze Datei höchstens 12 MB, so klein wie möglich (jedes Schüler-iPad lädt sie). Daten, die die App braucht (Töne, Musik,
   Bilder, Tabellen), stehen IN der Datei: Grafiken möglichst als SVG, Fotos als WebP/JPEG, Töne als kurze, komprimierte MP3/OGG als
   data:-URL (Base64) – oder per Web Audio selbst erzeugt; keine unnötig langen Aufnahmen.
9. Den Steckbrief im HTML (genau so, gültiges JSON):
   <script type="application/json" id="probe-app">
   { "name": "…", "icon": "ein Emoji", "beschreibung": "1–2 Sätze, was man in der App tut", "fach": "${fach}", "jg": "${jg}", "version": "1",
     "events": [ { "name": "kurzer-name", "text": "was dieses Ereignis bedeutet" } ],
     "summary": "was der Fortschritt in Prozent bedeutet",
     "regeln": "Hinweise für die KI, die später Lernpfade zur App schreibt: was die App kann und was nicht, Fachbegriffe, Bedienung",
     "vorlagen": "nur bei 4b: Format der Vorlage, genau genug, dass eine andere KI gültige Vorlagen schreiben kann",
     "vorlageBeispiel": "nur bei 4b: eine vollständige, gültige Beispiel-Vorlage",
     "pruefung": "nur bei 4b: Format der Prüfung",
     "pruefungBeispiel": "nur bei 4b: eine gültige Beispiel-Prüfung zur Beispiel-Vorlage",
     "loesungsansicht": true,   (nur bei 4b, siehe 13.)
     "loesung": "nur bei 4b: Format der Musterlösung (\`\`\`loesung-Block) – oder dass sie aus der Prüfung entsteht",
     "loesungBeispiel": "nur bei 4b: eine gültige Musterlösung zur Beispiel-Vorlage",
     "demo": "PFLICHT: der Demo-Lernpfad (siehe 10.) als JSON-Text, Zeilenumbrüche als \\n",
     "theme": { … siehe 11. … } }
   </script>
   Felder, die nicht zutreffen, weglassen. Der probe-Check lädt das Vorlage-Beispiel und den Demo-Lernpfad zur Probe.
10. Einen kleinen DEMO-LERNPFAD mitbringen (Pflicht, Feld „demo“): Lehrkräfte öffnen ihn mit „Demo“, um die App kennenzulernen.
   Die Demo stellt ALLE Funktionen der App vor – kurz und knapp: jede Art von Bedienung und jedes Werkzeug, jede Ansicht bzw. jeden Modus,
   Vorlagen und Prüfung (falls die App sie kann) mindestens einmal; gleichartige Ereignisse (z. B. „zellkern-richtig“, „zellwand-richtig“)
   vertritt EIN Beispiel. 1–2 Stationen: je Funktion ein, zwei Sätze Erklärung und eine „### App-Aufgabe“ (meist 3–6), höchstens ein kurzes
   Quiz. Die Demo ist zugleich das Vorbild, nach dem die KI später Lernpfade für die App baut. Format (pathfinder-Textformat):
   # Titel der Demo
   Art: Lernpfad
   Kopfbild: anhang:kopf
   Kopfbild-Art: klein          (oder: Hintergrund)
${mint ? `   (Formelzeichen im Demo-Text: v_{Anfang}, E_{kin}, m/s^2 – mehrere Zeichen IMMER in { }; Formeln als LaTeX in $…$, z. B. $v = \\frac{\\Delta s}{\\Delta t}$;
    im JSON-Text des Steckbriefs wird jeder Backslash verdoppelt: "$v = \\\\frac{s}{t}$")
` : ''}   ## Station: Titel der Station
   Kurzer Erklärtext (Markdown, **fett** erlaubt).
   ### App-Aufgabe: Titel
   Arbeitsauftrag in einem Satz.
   Ereignis: name-aus-events     (genau EIN Ereignis je App-Aufgabe)
   Tipp: kleiner Hinweis
   XP: 10
   (bei Vorlagen statt oder neben „Ereignis:“ einen Block \`\`\`vorlage … \`\`\` und eine Zeile „Prüfung: …“)
   ### Quiz
   ? Frage
   [x] richtige Antwort
   [ ] falsche Antwort
   ## Anhang
   kopf: <svg viewBox="0 0 200 200" …>…</svg>
   Das Kopfbild ist Pflicht: ein selbst gezeichnetes SVG, das zur App passt – bei „klein“ ein klares quadratisches Motiv (viewBox 0 0 200 200),
   bei „Hintergrund“ eine breite, ruhige Szene (viewBox 0 0 1200 400, gedeckte Farben); kein Logo, keine Schrift, keine externen Quellen.
   Gern 1–2 Dekorationen im Motiv der App: „Stations-Deko: anhang:name | rechts“ unter der Stationszeile oder „Deko: anhang:name | rechts“ vor
   einem Baustein, als schmales, hochkantes SVG im Anhang (viewBox="0 0 80 300", oben bündig, ohne Text).
   SVG IM DEMO-TEXT: Attribute in EINFACHEN Anführungszeichen (<svg viewBox='0 0 200 200'><circle cx='100' cy='100' r='60' fill='#e33'/></svg>),
   dann muss im JSON nichts maskiert werden; xmlns kann wegbleiben. Am sichersten: den Demo-Lernpfad erst als normalen Text schreiben und ihn
   dann mit JSON.stringify-Regeln (\\n für Zeilenumbrüche, \\" für doppelte Anführungszeichen) in das Feld „demo“ setzen.
11. ${THEME_SPEC}
12. PRÜFUNGSMODUS (optional, Steckbrief „pruefungsmodus“: true – nur dann kann die App in Prüfungen eingesetzt werden; braucht Vorlagen und
   „pruefung“ aus 4b). Nur einbauen, wenn die App prüfbare Ergebnisse hat (Konstruktion, Rechnung, Zuordnung); eine Entdecker-, Mal- oder
   Experimentier-App lässt ihn weg – das ist kein Mangel: In einer Prüfung kommt „load“ mit exam: true. Dann zeigt die App KEINE Rückmeldung, ob etwas richtig ist (kein ✓/✗,
   keine Farben für richtig/falsch, keine Lösungen, keine Punkte), schickt kein „solved“ – die Schüler arbeiten, die App speichert nur den Stand.
   Die Aufgabe kommt per „task“ mit Vorlage, aber OHNE Prüfung (Lösungen gelangen nie auf Schüler-Geräte). Bewertet wird nach der Abgabe bei der
   Lehrkraft: Der Player lädt den Stand (readonly) und schickt { action: 'check', req, task: { id, vorlage, pruefung } }. Die App wertet die
   Prüfung am geladenen Stand aus (bewerte(), siehe Gerüst), ändert dabei NICHTS und antwortet sofort mit { action: 'checked', req, ok, score, note }:
   ok = erfüllt, score = 0–1 für Teilpunkte (z. B. 3 von 4 Teilen richtig = 0.75), note = kurze Begründung für die Lehrkraft. Hat der Stand zur
   Vorlage noch nichts (nicht bearbeitet): ok false, score 0. Die Prüfungs-Bedingung kann dafür auch Lösungen enthalten, die sonst in der Vorlage
   stünden – beschreibe das in „pruefung“.
13. LÖSUNGSANSICHT (Pflicht, sobald die App Vorlagen bzw. eine Prüfung kann – Steckbrief „loesungsansicht“: true, „loesung“, „loesungBeispiel“):
   Die Lehrkraft will in der Lösungsansicht und bei der Korrektur die Musterlösung IN DER APP sehen. Dafür schickt der Player (nur bei der
   Lehrkraft, nie auf Schülergeräten) { action: 'loesung', task: { id, title, vorlage, pruefung, loesung } }. Die App lädt die Vorlage und zeigt
   darauf die vollständige Musterlösung (zeigeLoesung(), siehe Gerüst) – gut erkennbar als Lösung (z. B. Band „Musterlösung“), schreibgeschützt,
   ohne zu speichern (kein „state“, kein „event“, kein „solved“) – und antwortet sofort mit { action: 'loesung-ok', task: id, ok, note }.
   Woraus: aus „loesung“ (eigener Block in der App-Aufgabe, Format in „loesung“ beschreiben – z. B. die fertigen Einträge, Anweisungen oder Schritte),
   und wenn der leer ist, so gut es geht aus der Prüfung (z. B. Musterformeln, Sollwerte, richtige Zuordnungen). Geht beides nicht: ok false und
   in note kurz, was fehlt.

BEVOR DU ANTWORTEST – prüfe selbst:
- Kein „http“ in src, href oder url(); kein fetch/XMLHttpRequest/localStorage/alert in deinem Code.
- „ready“ kommt sofort und wiederholt sich, bis „load“ kam; „flush“ wird immer sofort mit derselben req beantwortet.
- Jede Änderung ruft speichern() auf; zeigeStand() baut aus einem geladenen Stand die komplette Ansicht.
- readonly sperrt alles; alle Ereignisnamen stehen genau so im Steckbrief.
- Der Demo-Lernpfad steht im Steckbrief („demo“), ist gültiges JSON (Zeilenumbrüche als \\n, Anführungszeichen maskiert) und benutzt nur Ereignisse aus „events“.
${mint ? `- Kein Formelzeichen steht als „v_Anfang“, „m/s2“ oder „a/b“ da – in der App <sub>/<sup>/MathML, im Demo-Text v_{Anfang} und $…$.
` : ''}- Alles, was die Lehrkraft beschrieben hat (Funktionen, Gestaltung, Animationen), ist sichtbar umgesetzt.
- „theme“ passt zu den Farben der App, Schrift hat genug Kontrast – im hellen UND im dunklen Modus –, kein freies CSS darin.
- Die App selbst ist im hellen und im dunklen Modus des iPads lesbar (prefers-color-scheme), keine Schrift auf zu ähnlichem Hintergrund.
- Falls Prüfungsmodus: bei exam: true keine Rückmeldung richtig/falsch; „check“ wird sofort mit „checked“ beantwortet und ändert den Stand nicht.
- Falls Vorlagen/Prüfung: „loesung“ zeigt die Musterlösung zum Beispiel aus „loesungBeispiel“, antwortet sofort mit „loesung-ok“ und speichert nichts.
`;
}

/** Prompt für eine andere KI, die eine neue probe-App baut („＋ Eigene probe-App“). Enthält den vollständigen Vertrag:
 *  was die App können MUSS und was sie NICHT darf – sonst läuft sie im Player nicht oder ist für die Lehrkraft nicht beobachtbar. */
export function appBuildPrompt({ name = '', fach = '', jg = '', beschreibung = '', ideen = '', pruefung = true } = {}) {
  return `Du baust eine PROBE-APP: eine kleine, interaktive Lern-App als EINE HTML-Datei für iPads im Unterricht (Plattform probe/pathfinder).
Im Unterricht läuft sie links neben einem Lernpfad oder einer Challenge. Der Lernpfad erklärt und stellt Aufgaben („App-Aufgaben“);
die App ist die Fläche zum Ausprobieren und meldet dem Lernpfad, was die Schüler tun. Die Lehrkraft sieht den Stand jedes Schülers live
(die App wird bei ihr mit dem gespeicherten Stand schreibgeschützt geöffnet). Die App wird nach dem Erstellen automatisch geprüft
(„probe-Check“) – hält sie sich nicht an die Regeln unten, wird sie abgelehnt.

DIE APP
- Name: ${name || '[Name der App]'}
- Fach: ${fach || 'alle Fächer'}${jg ? `, Jahrgangsstufe ${jg}` : ''}
- Was sie können soll: ${beschreibung || '[Beschreibung]'}
${ideen ? `- Hinweise der Lehrkraft: ${ideen}\n` : ''}${pruefung
    ? `- In Prüfungen einsetzbar: JA – der Prüfungsmodus (12.) ist hier Pflicht: Steckbrief „pruefungsmodus“: true, Vorlagen und „pruefung“ (4b), bewerte() vollständig,
  dazu die Lösungsansicht (13.): zeigeLoesung() vollständig.
  Hat die Idee von sich aus kein prüfbares Ergebnis, gib der App zusätzlich eine kleine prüfbare Aufgabenform (z. B. etwas beschriften, zuordnen,
  einstellen, messen oder berechnen), die eine Vorlage stellt und bewerte() auswerten kann. Geht das wirklich nicht, lass den Prüfungsmodus weg und
  schreib den Grund in „regeln“.\n`
    : '- In Prüfungen einsetzbar: NEIN – keinen Prüfungsmodus einbauen (12. entfällt, „pruefungsmodus“ nicht setzen).\n'}- WICHTIG: Was die Lehrkraft hier beschreibt, ist das Herzstück – auch Wünsche zu Gestaltung, Animation und Stimmung (z. B. „schöne
  Animation“, „wie ein Malkasten“) sind Pflicht, keine Deko. Setze sie sichtbar und liebevoll um; die Regeln unten sagen nur, WIE die App
  technisch gebaut sein muss. Kann etwas davon technisch nicht gehen, schreib es ehrlich in „regeln“.

${appRules({ fach, jg })}
AUSGABE
- Die komplette HTML-Datei in EINEM Codeblock (oder als Datei „app.html“), ohne Text davor oder danach.`;
}

/* ---------- Bestehende App ändern: Prompt mit dem VOLLSTÄNDIGEN Code, Antwort als Änderungsblöcke (kein Neubau, wenig KI-Kosten) ---------- */
const EDIT_FORMAT = `ANTWORTFORMAT – nur Änderungsblöcke, NICHT die ganze Datei (spart Zeit und Kosten):
<<<<<<< SUCHEN
(zusammenhängende Zeilen, exakt aus dem aktuellen Code kopiert – mit denselben Einrückungen, so viele, dass die Stelle eindeutig ist)
=======
(die neuen Zeilen an ihrer Stelle)
>>>>>>> ERSETZEN
- So viele Blöcke wie nötig, jeder ändert genau eine Stelle; der SUCHEN-Teil kommt im Code genau einmal vor.
- Einfügen: eine Nachbarzeile suchen und zusammen mit den neuen Zeilen ersetzen. Löschen: den ERSETZEN-Teil leer lassen.
- Alle Blöcke zusammen in EINEM Codeblock; davor höchstens ein Satz, was du geändert hast.
- Nur wenn sich mehr als etwa die Hälfte der Datei ändern müsste: stattdessen die komplette Datei in einem Codeblock.`;

/** Prompt für eine andere KI: eine bestehende probe-App gezielt ändern. Enthält den kompletten Code, damit die KI nichts neu erfinden muss. */
/** Fach und Jahrgang aus dem Steckbrief (für das Regelwerk im Änderungs-Prompt) */
function steckbriefOf(html) {
  try { const m = String(html).match(/<script[^>]*id=["']probe-app["'][^>]*>([\s\S]*?)<\/script>/i), j = m ? JSON.parse(m[1]) : {}; return { fach: j.fach || '', jg: j.jg || '' }; } catch (e) { return {}; }
}
export function appEditPrompt(html, wunsch = '') {
  const fence = '`'.repeat(Math.max(4, ...[...String(html).matchAll(/`{3,}/g)].map(x => x[0].length + 1)));
  return `Du überarbeitest eine bestehende PROBE-APP: eine kleine Lern-App als EINE HTML-Datei für iPads, die im Unterricht neben einem Lernpfad läuft.
Unten steht der VOLLSTÄNDIGE aktuelle Code. Ändere NUR, was für den Wunsch der Lehrkraft nötig ist – alles andere bleibt Zeichen für Zeichen gleich.
Baue die App NICHT neu und räume nichts „nebenbei“ auf.

ÄNDERUNGSWUNSCH DER LEHRKRAFT:
${String(wunsch).trim() || '(bitte hier eintragen)'}

DAS MUSS SO BLEIBEN (sonst lehnt der probe-Check die App ab):
- Eine Datei, nichts aus dem Internet (keine http-Adressen in src/href/url(), kein fetch/XMLHttpRequest/WebSocket), kein localStorage/IndexedDB/Cookies, kein window.open, kein alert/confirm/prompt.
- Das probe-Protokoll (postMessage mit type 'probe-app': ready, load, state, flush, event, task, solved) und das readonly-Verhalten bleiben, wie sie sind.
- Steckbrief <script type="application/json" id="probe-app">: Ereignisnamen nicht umbenennen und nicht entfernen – vorhandene Lernpfade benutzen sie; neue Ereignisse dürfen dazukommen (dann auch in „events“ eintragen). Erhöhe „version“ um 1.
- Gespeicherte Stände der bisherigen Fassung müssen weiter geladen werden können: neue Felder im Stand bekommen einen Standardwert, alte Felder werden weiter verstanden.
- Wenn sich Bedienung oder Ereignisse ändern, passe den Demo-Lernpfad („demo“ im Steckbrief) mit an. Der Steckbrief bleibt gültiges JSON.

AUCH DAS GEHÖRT ZUR ÄNDERUNG (der probe-Check prüft es wie bei einer neuen App – fehlt etwas, gibt es eine zweite Runde):
- Jede NEUE Art von Ereignis bekommt im Demo-Lernpfad eine kurze „### App-Aufgabe“ mit „Ereignis: name“ (gleichartige Ereignisse, die den letzten
  Wortteil teilen, z. B. lampe-durchgebrannt und sicherung-durchgebrannt, vertritt EIN Beispiel). Neue Namen klein, ohne Umlaute, Aufbau „was-art“; höchstens 10 Ereignisse.
- Neue Bedienung, neue Werkzeuge, Ansichten oder Modi: in der Demo kurz erklären und in „regeln“ und „beschreibung“ nachtragen; „summary“ anpassen, falls sich der Fortschritt ändert.
- Alle übrigen Regeln des Regelwerks unten gelten auch für alles, was du neu einbaust (iPad, flexible Größe, hell/dunkel, Formelzeichen, readonly, speichern()).
${/design|theme|farbe|deko|schrift|aussehen|einheitlich/i.test(wunsch) ? '\n' + THEME_SPEC + '\n   Die Demo („demo“) übernimmt das Design automatisch – darin keine Zeilen „Farbe:“, „Schrift:“, „Bausteine:“, „Knöpfe:“; gern 1–2 Dekorationen („Deko: anhang:name | rechts“, SVG im „## Anhang“ der Demo).\n' : ''}
DAS VOLLSTÄNDIGE REGELWERK FÜR PROBE-APPS (gilt für alles, was du änderst oder neu einbaust):
${appRules(steckbriefOf(html))}
${EDIT_FORMAT}

AKTUELLER CODE (vollständig):
${fence}html
${html}
${fence}`;
}

/** Korrektur-Prompt, wenn der probe-Check Fehler findet: an dieselbe KI zurückgeben (sie kennt den Code aus der Unterhaltung) */
export function appFixPrompt(res) {
  return `Der probe-Check hat deine probe-App geprüft und diese Punkte gefunden. Korrigiere GENAU diese Punkte und halte dich an das
vollständige Regelwerk unten. Ändere nichts anderes – baue die App nicht neu.
${checkList(res)}
Beziehe dich auf die zuletzt von dir ausgegebene Fassung der Datei.

DAS VOLLSTÄNDIGE REGELWERK FÜR PROBE-APPS
${appRules({ fach: res?.m?.fach || '', jg: res?.m?.jg || '' })}

${EDIT_FORMAT}`;
}
const checkList = res => `${res?.errors?.length ? `\nFEHLER (müssen weg):\n${res.errors.map(e => '- ' + e).join('\n')}\n` : ''}${res?.warnings?.length ? `\nHINWEISE (bitte auch beheben):\n${res.warnings.map(e => '- ' + e).join('\n')}\n` : ''}`;
/** Prüf-Prompt: die KI gleicht eine bestehende App mit dem VOLLSTÄNDIGEN Regelwerk ab (Code und Ergebnis des probe-Checks dabei)
 *  und antwortet mit Änderungsblöcken – z. B. für Apps, die vor neuen Regeln gebaut wurden */
export function appCheckPrompt(html, res = null) {
  const fence = '`'.repeat(Math.max(4, ...[...String(html).matchAll(/`{3,}/g)].map(x => x[0].length + 1)));
  const m = res?.m || readManifest(html).m || {};
  return `Du prüfst eine bestehende PROBE-APP (eine Lern-App als EINE HTML-Datei für iPads, Plattform probe/pathfinder) gegen das
vollständige Regelwerk unten und passt sie an, wo sie davon abweicht. Die App ist aufwändig gebaut: Funktionen, Aussehen und
Bedienung bleiben, wie sie sind – ändere NUR, was gegen eine Regel verstößt oder fehlt.

SO GEHST DU VOR
1. Gehe das Regelwerk Punkt für Punkt durch und vergleiche es mit dem Code unten: Darf-nicht-Liste, Erlaubtes, Protokoll (ready, load,
   state, flush, event, task, solved), readonly, Stand in „state“, Neu-beginnen-Knopf, Größe, Formelzeichen, Steckbrief (gültiges JSON),
   Demo-Lernpfad (alle Funktionen, nur Ereignisse aus „events“), Design („theme“, nur die festen Felder).
2. Behebe alle Fehler und Hinweise des probe-Checks (unten) – sie haben Vorrang.
3. Ereignisnamen nicht umbenennen oder entfernen (vorhandene Lernpfade benutzen sie); neue dürfen dazukommen. Gespeicherte Stände der
   bisherigen Fassung müssen weiter geladen werden können. Erhöhe „version“ im Steckbrief um 1.
4. Schreibe vor die Änderungsblöcke eine kurze Liste (höchstens 10 Zeilen), was du geändert hast und warum.

ERGEBNIS DES PROBE-CHECKS
${res ? (res.errors.length || res.warnings.length ? checkList(res) : '\n(keine Fehler oder Hinweise – prüfe trotzdem alles gegen das Regelwerk)\n') : '\n(noch nicht geprüft)\n'}
DAS VOLLSTÄNDIGE REGELWERK FÜR PROBE-APPS
${appRules({ fach: m.fach || '', jg: m.jg || '' })}

${EDIT_FORMAT}

AKTUELLER CODE (vollständig):
${fence}html
${html}
${fence}`;
}

/** Rückfrage, wenn Änderungsblöcke nicht passen */
export function appBlocksFixPrompt(errors) {
  return `Einige deiner Änderungsblöcke ließen sich nicht anwenden, deshalb wurde KEINE Änderung übernommen:
${errors.map(e => '- ' + e).join('\n')}
Gib bitte ALLE Änderungsblöcke noch einmal aus – der SUCHEN-Teil muss jeweils genau so (gleiche Zeilen, gleiche Einrückung) und genau einmal im
aktuellen Code vorkommen. Beziehe dich auf den Code aus meiner ersten Nachricht (nicht auf eine geänderte Fassung).
${EDIT_FORMAT}`;
}

/** Antwort einer KI lesen: komplette Datei oder Änderungsblöcke (SUCHEN/ERSETZEN) auf base anwenden → { html, kind: 'datei'|'bloecke', n, errors } */
export function readAppAnswer(text, base = '') {
  let t = String(text || '').replace(/\r\n?/g, '\n');
  if (/^<{5,}\s*SUCHEN/m.test(t)) return applyEdits(base, t);
  t = t.replace(/^[\s\S]*?^`{3,}[\w-]*[ \t]*\n(?=[\s\S]*<(?:!doctype|html))/im, '').replace(/\n`{3,}[\s\S]*$/, '').trim();
  return { html: t, kind: 'datei', n: 0, errors: t ? [] : ['Die Antwort ist leer.'] };
}
/** Änderungsblöcke anwenden – alles oder nichts */
export function applyEdits(base, text) {
  const B = [...String(text).replace(/\r\n?/g, '\n').matchAll(/^<{5,}[ \t]*SUCHEN[ \t]*\n([\s\S]*?)\n?^={5,}[ \t]*\n([\s\S]*?)\n?^>{5,}[ \t]*ERSETZEN[ \t]*$/gm)];
  if (!B.length) return { html: '', kind: 'bloecke', n: 0, errors: ['Keine vollständigen Änderungsblöcke gefunden (<<<<<<< SUCHEN … ======= … >>>>>>> ERSETZEN).'] };
  if (!base) return { html: '', kind: 'bloecke', n: B.length, errors: ['Änderungsblöcke brauchen die bisherige Fassung der App – füge zuerst die komplette Datei ein.'] };
  let html = String(base).replace(/\r\n?/g, '\n'); const errors = [];
  const count = (h, s) => { let n = 0, i = -1; while ((i = h.indexOf(s, i + 1)) >= 0) n++; return n; };
  B.forEach(([, find, repl], i) => {
    const first = (find.split('\n').find(l => l.trim()) || '').trim().slice(0, 70);
    if (!find.trim()) { errors.push(`Block ${i + 1}: der SUCHEN-Teil ist leer.`); return; }
    let n = count(html, find);
    if (n === 1) { html = repl === '' && count(html, find + '\n') === 1 ? html.replace(find + '\n', '') : html.replace(find, () => repl); return; }
    if (n === 0) { // Ersatz: Zeilen ohne Leerzeichen am Ende vergleichen und Einrückung tolerieren
      const lines = html.split('\n'), F = find.split('\n').map(l => l.trim()), hits = [];
      for (let k = 0; k + F.length <= lines.length; k++) if (F.every((f, j) => lines[k + j].trim() === f)) hits.push(k);
      if (hits.length === 1) { const k = hits[0], ind = (lines[k].match(/^\s*/) || [''])[0], ind0 = (find.match(/^[ \t]*/) || [''])[0];
        const R = repl === '' ? [] : repl.split('\n').map(l => l.startsWith(ind0) ? ind + l.slice(ind0.length) : l);
        lines.splice(k, F.length, ...R); html = lines.join('\n'); return; }
      n = hits.length;
    }
    errors.push(n === 0 ? `Block ${i + 1} („${first}“): der SUCHEN-Teil kommt im Code nicht vor.` : `Block ${i + 1} („${first}“): der SUCHEN-Teil kommt ${n}-mal vor – nicht eindeutig.`);
  });
  return errors.length ? { html: '', kind: 'bloecke', n: B.length, errors } : { html, kind: 'bloecke', n: B.length, errors: [] };
}
/** Steckbrief in der App-Datei ändern (Felder überschreiben; undefined löscht ein Feld) */
export function setManifest(html, patch) {
  const re = /(<script[^>]*id=["']probe-app["'][^>]*>)([\s\S]*?)(<\/script>)/i, g = String(html).match(re);
  if (!g) throw new Error('Der Steckbrief fehlt.');
  const raw = JSON.parse(g[2]);
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete raw[k]; else raw[k] = v; }
  const json = JSON.stringify(raw, null, 2).replace(/<\/(script)/gi, '<\\/$1');
  return String(html).replace(re, (x, a, b, c) => a + '\n' + json + '\n' + c);
}
