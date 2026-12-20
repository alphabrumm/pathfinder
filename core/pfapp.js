// pathfinder – App-Aufgaben: Programmieren in einer eigenen Web-App (JPad, später QPad, FlowPad) innerhalb einer Prüfung.
//
// Die App läuft in einem Vollbild-Fenster über der Prüfung (iframe). Die Prüfung hält den Stand (Dateien, letzter
// Programmlauf) als Antwort der Aufgabe; die App ist nur das Werkzeug. Ablauf (postMessage, Protokoll „pf-app“ v1):
//
//   App-Adresse + ?pfapp=1   → App startet im Prüfungsmodus (ohne Projektliste, Lernpfade, Dateien sichern)
//   App  → Prüfung  { type:'pf-app', action:'ready', app:'jpad', v:1 }                    (wiederholt, bis „load“ kommt)
//   Prüfung → App   { type:'pf-app', action:'load', task, title, files:[{name,text}], readonly, info?:{ html } }
//                   info.html = Aufgabenstellung als ganze HTML-Seite; die App zeigt sie neben dem Code (JPad: Reiter „Aufgabe“)
//   App  → Prüfung  { type:'pf-app', action:'state', task, files, run?:{ output, error } } (nach Änderungen, nach jedem Lauf)
//   Prüfung → App   { type:'pf-app', action:'flush', req }  → App antwortet sofort mit „state“ (req zurück)
//   Prüfung → App   { type:'pf-app', action:'stop' }        → laufendes Programm anhalten (Fenster geschlossen)
//
//   Außerhalb von Prüfungen (Unterricht, Autor) zusätzlich &pfprefs=1: die App lässt ihre Einstellungen von der Seite merken
//   (Safari: Speicher im Rahmen einer anderen Adresse ist flüchtig). App → { action:'prefs-get', req } → { action:'prefs', req, data:{k:v} };
//   App → { action:'prefs-set', data:{k:v} } (vollständiger Stand, nur Strings, ≤ 64 KB, keine Projekte). JPad: src/jpad/PfPrefs.ts.
//
// Neue App anbinden: Eintrag in APPS, App versteht ?pfapp=1 und die Meldungen oben. Bewertung: pfsplit.js (appParts).

export const APP_PROTOCOL = 1;
/** Bekannte Apps. url = Standardadresse; die Plattform kann sie überschreiben (z. B. Testinstanz). */
export const APPS = {
  jpad: { n: 'JPad', ic: '☕', lang: 'java', what: 'Java', url: 'https://jpad.pandapy.de/', main: 'Hauptprogramm' },
  qpad: { n: 'QPad', ic: '🗄', lang: 'sql', what: 'SQL', url: '', main: 'Abfrage' },
  flowpad: { n: 'FlowPad', ic: '🔀', lang: 'text', what: 'Flussdiagramm', url: '', main: 'Programm' },
};
export const appDef = (app, urls) => { const d = APPS[app] || { n: app, ic: '▶', lang: 'text', what: app, url: '', main: 'Datei' }; return { ...d, url: (urls && urls[app]) || d.url }; };

/** kurzer Prüfwert über die Dateien (zeigt, ob nach dem letzten Lauf noch geändert wurde) */
export function filesSig(files) {
  let h = 0x811c9dc5; const s = JSON.stringify((files || []).map(f => [f.name, f.text]));
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
/** Prüfwert nur über den Inhalt: leere Dateien und Leerzeichen am Zeilenende zählen nicht (zeigt, ob wirklich etwas geändert wurde) */
export function codeSig(files) {
  return filesSig((files || []).map(f => ({ name: String(f.name || '').toLowerCase(), text: String(f.text || '').replace(/[ \t]+$/gm, '').replace(/\s+$/, '') })).filter(f => f.text));
}
const MAX_FILES = 40, MAX_TEXT = 200000, MAX_OUT = 20000;
/** Meldung der App bereinigen (nur Text, Größen begrenzt) */
export function cleanFiles(files) {
  let total = 0;
  return (Array.isArray(files) ? files : []).slice(0, MAX_FILES).map(f => ({ name: String(f?.name ?? '').slice(0, 80), text: String(f?.text ?? '') }))
    .filter(f => { total += f.text.length; return total <= MAX_TEXT; });
}

const CSS = `
.pfapp-ov{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#222)}
/* Symbol vom Home-Bildschirm mit durchsichtiger Statusleiste: 100 % ist dort um die Statusleiste zu niedrig – unten blieb ein Streifen */
@media (display-mode: standalone){.pfapp-ov{bottom:min(0px,calc(100% - 100vh))}}
.pfapp-ov[hidden]{display:none}
.pfapp-bar{display:flex;align-items:center;gap:10px;padding:6px 10px;padding-top:calc(6px + env(safe-area-inset-top,0px));background:var(--pfapp-bg,var(--surface-2,#f1f1f4));color:var(--pfapp-fg,inherit);border-bottom:1px solid var(--line,#ddd);font:600 15px/1.3 -apple-system,system-ui,sans-serif}
.pfapp-bar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pfapp-bar .s{font-weight:400;font-size:13px;color:var(--pfapp-fg2,var(--ink-2,#666));white-space:nowrap}
.pfapp-bar button{font:600 15px -apple-system,system-ui,sans-serif;border:0;border-radius:10px;padding:9px 14px;background:var(--a1,#3157f5);color:#fff;cursor:pointer;min-height:40px}
.pfapp-bar .pf-clock{font:700 15px ui-monospace,Menlo,monospace;padding:3px 9px;border-radius:8px;background:var(--surface,#fff);color:var(--ink,#222);border:1px solid var(--line,#ddd);white-space:nowrap}
.pfapp-bar .pf-clock.warn{background:#e8961e;color:#18203a;border-color:#e8961e}
.pfapp-bar.pf-back [data-close]{order:-1}
html.pfapp-btn .pfapp-bar.pf-back [data-close]{background:var(--pfapp-btn-bg);color:var(--pfapp-btn-fg);border:var(--pfapp-btn-bw,1px) solid var(--pfapp-btn-bd,transparent);border-radius:var(--pfapp-btn-r,8px);font-family:var(--pfapp-btn-ff,inherit);font-weight:var(--pfapp-btn-fw,600)}
.pfapp-bar button.alt{background:transparent;color:var(--a1,#3157f5);border:1px solid currentColor}
.pfapp-body{position:relative;flex:1;min-height:0}
.pfapp-ov.pf-inbar{padding-top:env(safe-area-inset-top,0px)}
.pfapp-ov.pf-compact.pf-inbar .pfapp-bar{position:absolute;z-index:2;top:calc(env(safe-area-inset-top,0px) + var(--pfib-top));left:var(--pfib-l);right:var(--pfib-r);height:var(--pfib-h);min-height:0;padding:0 8px;background:transparent;border:0;pointer-events:none;overflow:hidden}
.pfapp-ov.pf-inbar .pfapp-bar>*{pointer-events:auto;flex-shrink:0;white-space:nowrap}
.pfapp-ov.pf-inbar .pfapp-bar>.t{flex-shrink:1}
.pfapp-ov.pf-inbar .pfapp-bar .s{max-width:none}
.pfapp-ov.pf-inbar .pfapp-bar .t{visibility:hidden}
.pfapp-ov.pf-compact.pf-inbar .pfapp-bar button{font-size:13px;padding:5px 12px;min-height:30px}
.pfapp-ov.pf-inbar.pf-ib-off .pfapp-bar{visibility:hidden}
.pfapp-ov.pf-ib1 .pfapp-bar .s:not([data-note]){display:none}
.pfapp-ov.pf-ib1 .pfapp-bar .s[data-note]{flex-shrink:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.pfapp-ov.pf-ib2 .pfapp-bar .pf-prog>b,.pfapp-ov.pf-ib2 .pfapp-bar [data-ib-drop]{display:none}
.pfapp-bar .pf-prog{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;white-space:nowrap;color:var(--pfapp-fg2,var(--ink-2,#666))}
.pfapp-bar .pf-prog[hidden]{display:none}
.pfapp-bar .pf-prog>span{position:relative;width:56px;height:6px;border-radius:3px;background:rgba(127,127,127,.28);overflow:hidden}
.pfapp-bar .pf-prog>span>i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--a1,#3157f5);transition:width .3s}
.pfapp-bar .s{overflow:hidden;text-overflow:ellipsis;max-width:38vw}
@media (max-width:700px){.pfapp-bar .pf-prog>b{display:none}}
.pfapp-body iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.pfapp-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:24px;text-align:center;background:var(--bg,#fff);font:16px/1.4 -apple-system,system-ui,sans-serif}
.pfapp-msg[hidden]{display:none}
.pfapp-ov.pf-compact .pfapp-bar{gap:8px;padding:3px 8px;padding-top:calc(3px + env(safe-area-inset-top,0px));font:600 13px/1.2 -apple-system,system-ui,sans-serif;min-height:26px}
.pfapp-ov.pf-compact .pfapp-bar .s{font-size:11.5px}
.pfapp-ov.pf-compact .pfapp-bar button{font:600 12.5px -apple-system,system-ui,sans-serif;padding:3px 10px;min-height:22px;border-radius:7px}
.pfapp-msg button{font:600 15px -apple-system,system-ui,sans-serif;border:0;border-radius:10px;padding:10px 16px;background:var(--a1,#3157f5);color:#fff}
`;

let OV = null; // ein Fenster für alle App-Aufgaben; je App-Adresse ein iframe, das offen bleibt (App lädt nur einmal)
const frames = new Map();
let cur = null; // { task, frame, onState, readonly }
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Fortschritt, den eine App aus ihrem Lernpfad meldet (wie pathfinders progSummary) – nur Zahlen und kurze Texte übernehmen */
function progressOf(p) {
  if (!p || typeof p !== 'object' || typeof p.pct !== 'number' || !isFinite(p.pct)) return null;
  const n = (x, max = 1e6) => Math.max(0, Math.min(max, Math.round(+x || 0)));
  return { pct: n(p.pct, 100), solved: n(p.solved), total: n(p.total), mins: n(p.mins),
    st: (Array.isArray(p.st) ? p.st : []).slice(0, 80).map(s => ({ id: String(s?.id ?? '').slice(0, 40), t: String(s?.t ?? '').slice(0, 80), n: n(s?.n), of: n(s?.of), v: !!s?.v, tips: n(s?.tips), sols: n(s?.sols) })) };
}
function overlay() {
  if (OV) return OV;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'pfapp-ov'; el.hidden = true;
  el.innerHTML = `<div class="pfapp-bar"><span class="t" data-t></span><span class="pf-prog" data-prog hidden title="Dein Fortschritt"><span><i></i></span><b></b></span><span class="s" data-s></span><span class="pf-clock" data-pf-clock hidden></span><button data-close>✓ Fertig</button></div><div class="pfapp-body" data-body><div class="pfapp-msg" data-msg hidden></div></div>`;
  (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(el);
  el.querySelector('[data-close]').onclick = () => closeApp();
  addEventListener('message', onMessage);
  OV = el; kbWatch();
  new MutationObserver(inbarSoon).observe(el.querySelector('.pfapp-bar'), { childList: true, subtree: true, characterData: true }); addEventListener('resize', inbarSoon);
  return el;
}
/* Bildschirmtastatur (iPad): Die App im Rahmen sieht die Tastatur nicht – ihr visualViewport bleibt gleich groß –, Safari schiebt aber
   die ganze Seite nach oben (Kopfleiste weg, Hilfsleiste der App unter der Tastatur). Deshalb misst die Seite selbst: nach dem Einfahren
   (0,45 s Ruhe) die Seite zurück nach oben schieben und der App melden, wie viel unten von der Tastatur verdeckt ist
   ({ action:'keyboard', offset } in Pixeln des Rahmens, 0 = zu). JPad: src/jpad/KeyBar.ts setzt damit --keyboard-offset. */
let kbLast = -1, kbSend = () => { };
function kbWatch() {
  const vv = window.visualViewport; if (!vv) return;
  let t = null;
  const send = () => {
    if (!OV || OV.hidden || !cur?.frame?.ready) return;
    const r = cur.frame.ifr.getBoundingClientRect(), raw = Math.round(r.bottom - (vv.offsetTop + vv.height));
    const off = raw > 80 ? raw : 0; // darunter: Home-Bildschirm-Streifen, Kurzbefehlsleiste der Hardware-Tastatur – keine Tastatur
    if (off === kbLast) return; kbLast = off;
    post(cur.frame, { type: 'pf-app', action: 'keyboard', offset: off });
  };
  kbSend = send;
  const settle = () => {
    t = null; if (!OV || OV.hidden) return;
    if (scrollY || scrollX || vv.offsetTop > 0.5 || document.documentElement.scrollTop || document.body.scrollTop || OV.scrollTop) {
      scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; OV.scrollTop = 0;
      const b = OV.querySelector('.pfapp-body'); if (b) b.scrollTop = 0;
    }
    requestAnimationFrame(send);
  };
  const change = () => { if (!OV || OV.hidden) return; send(); clearTimeout(t); t = setTimeout(settle, 450); };
  vv.addEventListener('resize', change); vv.addEventListener('scroll', change);
}
/* Einstellungen der Apps (Theme, Schriftgröße …) stellvertretend merken: Safari gibt einer App im Rahmen einer anderen
   Adresse nur flüchtigen Speicher (nach dem Schließen leer). Nur außerhalb von Prüfungen (mode gesetzt), Kennzeichen &pfprefs=1.
   Liegt im App-Speicher des Players (IndexedDB probe-app-speicher, wie pfpapp.js) unter PF_STORE_PREFIX – Demo/Leih wird mit gelöscht. */
const PREFS_MAX = 64000;
const prefsDb = () => new Promise((ok, no) => { const r = indexedDB.open('probe-app-speicher', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function prefsTx(mode, fn) { const db = await prefsDb(); return new Promise((ok, no) => { const t = db.transaction('f', mode); let out; const r = fn(t.objectStore('f')); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => { db.close(); ok(out); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); }
const prefsKey = app => (globalThis.PF_STORE_PREFIX || '') + 'prefs:' + app;
function cleanPrefs(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const out = {}; let n = 0, size = 0;
  for (const [k, v] of Object.entries(d)) { if (typeof v !== 'string' || k.length > 120 || ++n > 300) continue; size += k.length + v.length; if (size > PREFS_MAX) return null; out[k] = v; }
  return out;
}
function frameFor(url, mode, app) {
  const key = url + (mode ? '#' + mode : '');
  let f = frames.get(key);
  if (f) return f;
  const ifr = document.createElement('iframe');
  ifr.src = url + (url.includes('?') ? '&' : '?') + 'pfapp=' + (mode || APP_PROTOCOL) + (mode && app ? '&pfprefs=1' : ''); // mode 'unterricht': Lernmodus (probe, Modul Unterricht)
  ifr.allow = 'clipboard-read; clipboard-write; fullscreen';
  ifr.title = 'App';
  ifr.hidden = true;
  OV.querySelector('[data-body]').appendChild(ifr);
  f = { url, key, app: mode && app ? String(app) : '', origin: new URL(url, location.href).origin, ifr, ready: false, waiters: [], reqs: {} };
  frames.set(key, f);
  return f;
}
function post(f, m) { try { f.ifr.contentWindow.postMessage(m, f.origin); } catch (e) { } }
function onMessage(e) {
  const m = e.data; if (!m || m.type !== 'pf-app') return;
  const f = [...frames.values()].find(x => x.ifr.contentWindow === e.source && x.origin === e.origin); if (!f) return;
  if (m.action === 'ready') {
    if (!f.ready) { f.ready = true; f.waiters.splice(0).forEach(w => w()); }
    if (cur?.frame === f && !cur.loaded) sendLoad();
    return;
  }
  if (m.action === 'prefs-get' && f.app) {
    const ans = data => post(f, { type: 'pf-app', action: 'prefs', req: String(m.req || ''), data: data || {} });
    prefsTx('readonly', st => st.get(prefsKey(f.app))).then(ans, () => ans(null));
    return;
  }
  if (m.action === 'prefs-set' && f.app) { const d = cleanPrefs(m.data); if (d) prefsTx('readwrite', st => st.put(d, prefsKey(f.app))).catch(() => { }); return; }
  if (m.action === 'slots') { // freier Bereich in der Kopfleiste der App (Pixel im Rahmen) → dort liegen „‹ Übersicht“ und Stand/Fortschritt
    const n = x => Number.isFinite(+x) ? Math.round(+x) : NaN, sl = { top: n(m.top), h: n(m.h), left: n(m.left), right: n(m.right), w: n(m.w) };
    f.slots = Object.values(sl).every(Number.isFinite) && sl.h >= 24 && sl.h <= 120 && sl.right > sl.left && sl.w >= sl.right ? { ...sl, off: m.off === true } : null;
    if (cur?.frame === f) inbarApply();
    return;
  }
  if (m.action === 'chrome') { // Farbe der Kopfleiste der App → Statusleisten-Streifen und App-Leiste der Seite als ein Band
    const ok = c => typeof c === 'string' && c.length < 60 && /^(rgba?\([\d.,\s%/]+\)|#[0-9a-f]{3,8})$/i.test(c.trim());
    const len = x => typeof x === 'string' && /^\d{1,2}(\.\d+)?px$/.test(x.trim()) ? x.trim() : '', font = x => typeof x === 'string' && x.length < 200 && /^[\w\s"',.-]+$/.test(x) ? x : '';
    const b = m.btn && typeof m.btn === 'object' ? m.btn : null;
    const btn = b && ok(b.bg) && ok(b.fg) ? { bg: b.bg.trim(), fg: b.fg.trim(), bd: ok(b.bd) ? b.bd.trim() : '', bw: len(b.bw), r: len(b.r), ff: font(b.ff), fw: /^[1-9]00$/.test(String(b.fw)) ? String(b.fw) : '' } : null;
    f.chrome = ok(m.bg) ? { bg: m.bg.trim(), fg: ok(m.fg) ? m.fg.trim() : '', btn } : null;
    if (cur?.frame === f && OV && !OV.hidden) chromeApply(f.chrome);
    return;
  }
  if (m.action === 'cursor') { if (m.req && f.reqs[m.req]) { const w = f.reqs[m.req]; delete f.reqs[m.req]; w(m); } return; }
  if (m.action === 'state') {
    if (m.req && f.reqs[m.req]) { const w = f.reqs[m.req]; delete f.reqs[m.req]; w(m); }
    if (!cur || cur.frame !== f || m.task !== cur.task || cur.readonly) return;
    const files = cleanFiles(m.files), sig = filesSig(files);
    const st = { files, sig, at: Date.now() };
    if (typeof m.lernpfadHtml === 'string' && m.lernpfadHtml.length < 2e7) { st.lernpfadHtml = m.lernpfadHtml; st.lernpfadTitle = String(m.lernpfadTitle || '').slice(0, 200); } // JPad-Lernumgebung (probe)
    if (m.run && typeof m.run === 'object') st.run = { output: String(m.run.output ?? '').slice(0, MAX_OUT), error: !!m.run.error, at: Date.now(), sig };
    const pr = progressOf(m.progress); if (pr) st.progress = pr; // Fortschritt im Lernpfad der App (JPad) – probe zeigt ihn als Leiste
    cur.onState?.(st);
    status(st);
  }
}
function status(st) {
  const el = OV?.querySelector('[data-s]'); if (!el) return;
  el.toggleAttribute('data-note', !!cur?.note);
  if (cur?.note) { el.textContent = cur.note; return; }
  el.textContent = st?.run ? `▶ zuletzt ausgeführt ${new Date(st.run.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}` : st ? '✓ gespeichert' : '';
}
function sendLoad() {
  if (!cur) return; cur.loaded = true;
  post(cur.frame, { type: 'pf-app', action: 'load', ...(cur.extra || {}), task: cur.task, title: cur.title, files: cur.files, readonly: !!cur.readonly, ...(cur.info ? { info: cur.info } : {}) });
  kbLast = -1; kbSend(); // Stand der Tastatur gleich mitgeben (Rahmen bleibt offen – sonst gälte noch der alte Wert)
}
/** Live-Ansicht (Unterricht): neuen Stand in die offene, schreibgeschützte App schicken, ohne sie neu zu laden */
export function updateApp(files) {
  if (!cur?.loaded || !cur.readonly) return;
  post(cur.frame, { type: 'pf-app', action: 'files', task: cur.task, files: cleanFiles(files) });
}
/** Unterricht: schreibgeschützt umschalten (Lehrkraft übernimmt bzw. gibt zurück); text = Hinweis in der App */
export function setAppReadonly(on, text = '') {
  if (!cur) return; cur.readonly = !!on;
  if (cur.loaded) post(cur.frame, { type: 'pf-app', action: 'readonly', task: cur.task, on: !!on, text });
}
/** Unterricht: Kommentare der Lehrkraft [{ id, file, line, text, snip }] */
export function appComments(list) { if (cur?.loaded) post(cur.frame, { type: 'pf-app', action: 'comments', task: cur.task, list: list || [] }); }
/** Unterricht: Datei, Zeile und Zeilentext an der Cursorposition der App */
export function appCursor(ms = 1500) {
  if (!cur?.frame?.ready) return Promise.resolve(null);
  const f = cur.frame, req = 'c' + Math.random().toString(36).slice(2);
  return new Promise(ok => { const t = setTimeout(() => { delete f.reqs[req]; ok(null); }, ms); f.reqs[req] = m => { clearTimeout(t); ok(m); }; post(f, { type: 'pf-app', action: 'cursor', req, task: cur.task }); });
}
/** Kopfleiste des App-Fensters (z. B. für eigene Knöpfe) */
export const appBar = () => OV?.querySelector('.pfapp-bar') || null;
/** Zeile rechts in der Kopfleiste selbst setzen (z. B. „zuletzt geändert …“) */
export function appStatus(text) { const el = OV?.querySelector('[data-s]'); if (el) el.textContent = text || ''; }

/**
 * App-Fenster öffnen.
 *   app       'jpad' | 'qpad' | 'flowpad'
 *   url       Adresse der App (sonst Standard aus APPS)
 *   task      Kennung der Aufgabe (Meldungen anderer Aufgaben werden ignoriert)
 *   title     Text in der Kopfleiste
 *   files     Ausgangsstand [{ name, text }]
 *   readonly  nur ansehen und ausführen (z. B. Lehrkraft bei der Korrektur): Änderungen werden nicht gemeldet
 *   onState   (stand) => …  bei jeder Änderung: { files, sig, at, run? }
 *   onClose   () => …
 *   info      { html } – Aufgabenstellung als HTML-Seite, die die App neben dem Code anzeigt (optional)
 *   mode      'unterricht' – Lernmodus der App (probe, Modul Unterricht: mit Lernpfad und Hilfen); sonst Prüfungsmodus
 *   extra     weitere Felder der load-Meldung (Unterricht: jcode, project, observe; Lernumgebung bauen: lernpfadDoc)
 *   flushMs   so lange wartet „Fertig“ auf den letzten Stand (Standard 800 ms)
 */
export function openApp({ app, url, task, title = '', files = [], readonly = false, onState, onClose, closeLabel, info, mode, extra, flushMs, progress } = {}) {
  const d = appDef(app, url ? { [app]: url } : null);
  overlay();
  if (cur) closeApp(true);
  const msg = OV.querySelector('[data-msg]');
  OV.querySelector('[data-t]').textContent = `${d.ic} ${d.n}${title ? ' · ' + title : ''}`;
  OV.querySelector('[data-close]').textContent = closeLabel || (readonly ? 'Schließen' : '✓ Fertig – zurück zur Prüfung');
  OV.querySelector('.pfapp-bar').classList.toggle('pf-back', /^\s*‹/.test(closeLabel || '')); // „‹ Übersicht“ links wie im Lernpfad, „✓ Fertig“ bleibt rechts
  OV.classList.toggle('pf-compact', !!mode); // Unterricht: flache Kopfleiste – mehr Platz für die App
  status(null); appProgress(progress);
  // im Vollbild muss das Fenster im Vollbild-Element liegen, sonst ist es unsichtbar
  const host = document.fullscreenElement || document.webkitFullscreenElement || document.body;
  if (OV.parentElement !== host) host.appendChild(OV);
  OV.hidden = false; kbLast = -1;
  if (!d.url) { msg.hidden = false; msg.innerHTML = `<b>${esc(d.n)} ist ${mode ? 'hier' : 'für Prüfungen'} noch nicht eingerichtet.</b><span>Bitte gib deiner Lehrkraft Bescheid.</span>`; cur = null; return { close: closeApp }; }
  const f = frameFor(d.url, mode, app);
  frames.forEach(x => { x.ifr.hidden = x !== f; }); chromeApply(f.chrome); inbarApply();
  cur = { task, title, files: cleanFiles(files), readonly, onState, onClose, frame: f, loaded: false, extra: extra || null, flushMs: flushMs || 800, info: info && typeof info.html === 'string' && info.html.length < 4e6 ? { html: info.html } : null };
  if (f.ready) sendLoad();
  else {
    msg.hidden = false; msg.innerHTML = `<span>${esc(d.n)} wird geladen …</span>`;
    const me = cur, t = setTimeout(() => {
      if (cur !== me || f.ready) return;
      msg.innerHTML = `<b>${esc(d.n)} antwortet nicht.</b><span>Prüfe die Internetverbindung. ${mode ? 'Dein bisheriger Stand ist gespeichert.' : 'Deine bisherigen Antworten sind gespeichert.'}</span><button data-retry>Nochmal versuchen</button>`;
      msg.querySelector('[data-retry]').onclick = () => { frames.delete(f.key); f.ifr.remove(); closeApp(true); openApp({ app, url, task, title, files: me.files, readonly, onState, onClose, closeLabel, info, mode, extra, flushMs }); };
    }, 25000);
    f.waiters.push(() => { clearTimeout(t); if (cur === me) msg.hidden = true; });
  }
  if (f.ready) msg.hidden = true;
  return { close: closeApp, flush: flushApp };
}
/** aktuellen Stand sofort von der App holen (z. B. vor der Abgabe); wartet höchstens ms */
export function flushApp(ms = 1500) {
  if (!cur?.frame?.ready || cur.readonly) return Promise.resolve();
  const f = cur.frame, req = 'f' + Math.random().toString(36).slice(2);
  return new Promise(ok => { const t = setTimeout(() => { delete f.reqs[req]; ok(); }, ms); f.reqs[req] = () => { clearTimeout(t); ok(); }; post(f, { type: 'pf-app', action: 'flush', req, task: cur.task }); });
}
/** Fenster schließen (der Stand wurde laufend gemeldet; vorher noch einmal holen) */
export async function closeApp(silent = false) {
  if (!OV || OV.hidden) return;
  const c = cur;
  if (c && !silent) await flushApp(c.flushMs || 800);
  if (c) post(c.frame, { type: 'pf-app', action: 'stop' });
  if (cur === c) cur = null;
  OV.hidden = true; chromeApply(null); inbarApply();
  if (!silent) c?.onClose?.();
}
export const appOpen = () => !!OV && !OV.hidden;
/* Farben der App (action 'chrome') auf <html>: --pfapp-bg, --pfapp-fg, --pfapp-fg2 (gedämpft), Klasse pfapp-light bei hellem Grund.
   Die Seite (probe play.html) färbt damit Streifen über der Statusleiste und App-Leiste; ohne Meldung gelten ihre eigenen Farben. */
/* Im Unterricht (pf-compact) ohne eigene Zeile: Hat die App ihren freien Bereich gemeldet ('slots'), liegt die Kopfleiste der Seite
   durchsichtig darüber – „‹ zum Kurs“ links, Stand und Fortschritt rechts. Zu schmal → erst „gespeichert“ weg (pf-ib1), dann die Zahlen
   (pf-ib2, Seite markiert Weglassbares mit data-ib-drop), sonst wieder die eigene Zeile. Nie in Prüfungen, nicht im Fenster-Modus (pf-fenster). */
let ibT = null;
function inbarApply() {
  if (!OV) return;
  const f = cur?.frame, sl = f?.slots, bar = OV.querySelector('.pfapp-bar'), off = () => OV.classList.remove('pf-inbar', 'pf-ib1', 'pf-ib2', 'pf-ib-off');
  if (OV.hidden || !sl || !OV.classList.contains('pf-compact') || document.documentElement.classList.contains('pf-fenster')) return off();
  const st = OV.style;
  st.setProperty('--pfib-top', sl.top + 'px'); st.setProperty('--pfib-h', sl.h + 'px'); st.setProperty('--pfib-l', sl.left + 'px'); st.setProperty('--pfib-r', Math.max(0, sl.w - sl.right) + 'px');
  OV.classList.add('pf-inbar'); OV.classList.remove('pf-ib1', 'pf-ib2'); OV.classList.toggle('pf-ib-off', !!sl.off); // Menü der App offen: Leiste weg
  const fits = () => bar.scrollWidth <= bar.clientWidth + 1;
  if (fits()) return; OV.classList.add('pf-ib1'); if (fits()) return; OV.classList.add('pf-ib2'); if (fits()) return; off();
}
const inbarSoon = () => { clearTimeout(ibT); ibT = setTimeout(inbarApply, 50); };
function chromeApply(c) {
  const r = document.documentElement, st = r.style;
  const BV = ['--pfapp-btn-bg', '--pfapp-btn-fg', '--pfapp-btn-bd', '--pfapp-btn-bw', '--pfapp-btn-r', '--pfapp-btn-ff', '--pfapp-btn-fw'];
  BV.forEach(k => st.removeProperty(k)); r.classList.remove('pfapp-btn');
  if (!c) { ['--pfapp-bg', '--pfapp-fg', '--pfapp-fg2'].forEach(k => st.removeProperty(k)); r.classList.remove('pfapp-light', 'pfapp-chrome'); return; }
  const b = c.btn; if (b) { [b.bg, b.fg, b.bd, b.bw, b.r, b.ff, b.fw].forEach((v, i) => { if (v) st.setProperty(BV.at(i), v); }); r.classList.add('pfapp-btn'); }
  const n = s => (s.match(/[\d.]+/g) || []).map(Number), hex = s => { let h = s.slice(1); if (h.length < 6) h = [...h.slice(0, 3)].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const rgb = x => x.startsWith('#') ? hex(x) : n(x).slice(0, 3), [R, G, B] = rgb(c.bg), lum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255, light = lum > 0.55;
  const fg = c.fg || (light ? 'rgb(24, 32, 58)' : 'rgb(255, 255, 255)'), [fr, fgc, fb] = rgb(fg);
  st.setProperty('--pfapp-bg', c.bg); st.setProperty('--pfapp-fg', fg); st.setProperty('--pfapp-fg2', `rgba(${fr}, ${fgc}, ${fb}, .72)`);
  r.classList.toggle('pfapp-light', light); r.classList.add('pfapp-chrome');
}
/** Kleiner Fortschrittsbalken in der Kopfleiste ({ done, total }; null = aus) – z. B. Challenge mit JPad-Aufgaben */
export function appProgress(p) {
  const el = OV?.querySelector('[data-prog]'); if (!el) return;
  const t = Math.max(0, Number(p?.total) || 0), d = Math.min(t, Math.max(0, Number(p?.done) || 0));
  el.hidden = !t; if (!t) return;
  el.querySelector('i').style.width = Math.round(100 * d / t) + '%'; el.querySelector('b').textContent = `${d}/${t}`;
  el.title = `Dein Fortschritt: ${d} von ${t} Aufgaben gelöst`;
}
/** Kurze Meldung in der Kopfleiste statt „✓ gespeichert“ (z. B. „✓ gelöst“); '' = wieder normal */
export function appNote(text) { if (!cur) return; cur.note = String(text || '').slice(0, 160); const el = OV?.querySelector('[data-s]'); if (el) { el.textContent = cur.note; el.title = cur.note; el.toggleAttribute('data-note', !!cur.note); } }

/**
 * Aufgabenstellung als eigenständige HTML-Seite für die App (läuft dort in einem abgeschotteten iframe).
 * tasks: [{ title, html, img, pts, current }] – meist nur die geöffnete Aufgabe; note: Hinweis darüber (z. B. „baut auf … auf“)
 */
export function taskPage({ head = '', project = '', tasks = [], note = '' } = {}) {
  const one = tasks.length === 1;
  const card = (t, i) => `<section class="t${t.current ? ' cur' : ''}"${t.current ? ' id="aktuell"' : ''}><h2>${one ? '' : `<span class="n">${i + 1}</span>`}${esc(t.title || 'Aufgabe')}${t.pts != null ? `<span class="p">${String(t.pts).replace('.', ',')} P.</span>` : ''}</h2>`
    + `${t.current && !one ? '<div class="now">▶ gerade geöffnet</div>' : ''}${t.img ? `<img src="${esc(t.img)}" alt="">` : ''}<div class="b">${t.html || ''}</div></section>`;
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root{color-scheme:light dark;--bg:#fff;--ink:#1d1f27;--ink2:#5d6275;--line:#e3e5ee;--acc:#3157f5;--soft:#eef2ff;--code:#f2f3f7}
@media (prefers-color-scheme:dark){:root{--bg:#161821;--ink:#eceef6;--ink2:#a3a8bb;--line:#2c3040;--acc:#8ea6ff;--soft:#1f2640;--code:#232634}}
body{margin:0;padding:14px 16px 40px;background:var(--bg);color:var(--ink);font:16px/1.5 -apple-system,system-ui,sans-serif}
.k{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2);margin-bottom:10px}
.pr{font-size:13px;color:var(--ink2);margin:-4px 0 12px}
.t{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:0 0 12px}
.t.cur{border:2px solid var(--acc);background:var(--soft)}
h2{font-size:17px;margin:2px 0 6px;display:flex;gap:8px;align-items:baseline}
.n{display:inline-flex;min-width:1.5em;justify-content:center;border-radius:6px;background:var(--line);font-size:13px;padding:0 4px}
.cur .n{background:var(--acc);color:#fff}
.p{margin-left:auto;font-size:13px;font-weight:600;color:var(--ink2);white-space:nowrap}
.now{font-size:13px;font-weight:700;color:var(--acc);margin-bottom:4px}
img{max-width:100%;border-radius:8px}
code,pre{font-family:ui-monospace,Menlo,monospace;font-size:.92em;background:var(--code);border-radius:5px}
code{padding:1px 4px} pre{padding:8px 10px;overflow-x:auto;white-space:pre-wrap}
p{margin:.4em 0}
</style></head><body>${head ? `<div class="k">${esc(head)}</div>` : ''}${note ? `<div class="pr">${esc(note)}</div>` : project && !one ? `<div class="pr">🔗 Projekt „${esc(project)}“</div>` : ''}
${tasks.map(card).join('')}
<script>var a=document.getElementById('aktuell');if(a&&a.previousElementSibling)a.scrollIntoView({block:'start'});</script></body></html>`;
}
