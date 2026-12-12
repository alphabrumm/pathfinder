// PathFinder – einheitlicher KI-Baustein: „Prompt kopieren“ → Hinweis im Dialog → Antwort einfügen.
// Gilt für alle Stellen, an denen PathFinder, probe und Play einen Prompt für eine externe KI erzeugen.
//   kiBtn('Prompt kopieren', { cls: 'lp-btn alt', attrs: 'data-copy="prompt"' })   Knopf mit KI-Symbol, fette Schrift
//   kiSteps({ copy, file, send, answer })                                             nummerierte Schritte 1–3 (wo Kopieren und Antwort auf einer Seite stehen)
//   await kiCopy(btn, text, { answer, wait, hint, next, file })                       kopieren und den Hinweis direkt darunter zeigen
// Kein Fenster und keine kurze Meldung: Auf dem iPad wechselt man zur KI-App und zurück – der Hinweis steht dann noch da.
// Farben über --ki-c, --ki-bg, --ki-line (probe setzt sein Pink, PathFinder hat Lila); hell und dunkel.

export const KI_ICON = '<svg class="ki-ico" viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true"><path fill="currentColor" d="M10 2.5l1.7 5.3a3 3 0 0 0 1.9 1.9L19 11.5l-5.4 1.8a3 3 0 0 0-1.9 1.9L10 20.5l-1.7-5.3a3 3 0 0 0-1.9-1.9L1 11.5l5.4-1.8a3 3 0 0 0 1.9-1.9z"/><path fill="currentColor" d="M19 1.5l.8 2.2a1.4 1.4 0 0 0 .8.8l2.2.8-2.2.8a1.4 1.4 0 0 0-.8.8l-.8 2.2-.8-2.2a1.4 1.4 0 0 0-.8-.8l-2.2-.8 2.2-.8a1.4 1.4 0 0 0 .8-.8z"/></svg>';
const OK_ICON = '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CSS = `
:where(:root) { --ki-c: #6b3fd4; --ki-bg: #f3eeff; --ki-line: #c9b8f5; --ki-ok: #2f7d52; --ki-okbg: #e2f3ea; }
@media (prefers-color-scheme: dark) { :where(:root) { --ki-c: #cdb9ff; --ki-bg: #2b2444; --ki-line: #5d4b9a; --ki-ok: #7fdca5; --ki-okbg: #183326; } }
.ki-cp { display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700 !important; color: var(--ki-c) !important; border-color: var(--ki-line) !important; }
.ki-cp[hidden] { display: none; }
.ki-cp .ki-ico, .ki-cp svg { width: 1.1em; height: 1.1em; flex: none; }
.ki-cp.ki-ok { color: var(--ki-ok) !important; border-color: color-mix(in srgb, var(--ki-ok) 45%, transparent) !important; }
.ki-lnk { background: none; border: 0; padding: 4px 2px; margin: 0; font: inherit; font-size: 14px; font-weight: 400; color: var(--ki-c); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; white-space: nowrap; }
.ki-st { list-style: none; margin: 4px 0 8px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ki-st > li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding-left: 34px; position: relative; min-height: 26px; }
.ki-st > li > .ki-n { position: absolute; left: 0; top: 50%; translate: 0 -50%; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: color-mix(in srgb, currentColor 12%, transparent); font-size: 13px; font-weight: 700; }
.ki-st > li:has(> .ki-cp) > .ki-n, .ki-st > li:has(> .ki-note) > .ki-n { top: 10px; translate: none; }
.ki-st > li.ki-done > .ki-n { background: var(--ki-okbg); color: var(--ki-ok); }
.ki-st > li.ki-now > .ki-n { background: var(--ki-c); color: var(--ki-bg); }
.ki-st > li.ki-now { font-weight: 700; }
.ki-st > li > .ki-note { flex-basis: 100%; }
.ki-note { margin: 8px 0 4px; padding: 10px 12px; border-radius: 10px; background: var(--ki-bg); color: var(--ki-c); font-size: 14.5px; line-height: 1.45; font-weight: 400; text-align: left; }
.ki-note p { margin: 0 0 6px; } .ki-note p:last-child { margin: 0; }
.ki-note b { color: inherit; }
.ki-note textarea { width: 100%; margin: 6px 0 0; font: 12px/1.4 ui-monospace, Menlo, monospace; }
.ki-note .ki-nx { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 8px; }
.ki-next { outline: 2px solid var(--ki-c); outline-offset: 1px; }
`;
export function kiCss(doc = document) {
  if (doc.getElementById('pf-ki-css')) return;
  const s = doc.createElement('style'); s.id = 'pf-ki-css'; s.textContent = CSS; doc.head.appendChild(s);
}

/** Knopf „Prompt kopieren“ (cls: Knopf-Klassen der Umgebung, z. B. 'btn' in probe, 'lp-btn alt' in PathFinder) */
export function kiBtn(label = 'Prompt kopieren', { cls = 'btn', attrs = '' } = {}) {
  kiCss(); return `<button type="button" class="${cls} ki-cp" ${attrs}>${KI_ICON}<span>${label}</span></button>`;
}
/** kleiner Link „als Datei“ neben dem Knopf */
export const kiFile = (attrs = '', label = 'als Datei') => `<button type="button" class="ki-lnk" ${attrs}>${label}</button>`;
/** Schritte 1–3: copy = Knopf (+ Datei-Link), send/answer = Texte */
export function kiSteps({ copy, file = '', send = 'In deiner KI einfügen und abschicken.', answer = 'Die ganze Antwort hier einfügen:' } = {}) {
  kiCss();
  return `<ol class="ki-st"><li><span class="ki-n">1</span>${copy}${file}</li><li><span class="ki-n">2</span><span>${send}</span></li><li data-kians><span class="ki-n">3</span><span>${answer}</span></li></ol>`;
}

async function toClip(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) { } ta.remove(); return ok;
  }
}

/**
 * Prompt kopieren und den Hinweis zeigen.
 * opts.answer  Antwortfeld: wird hervorgehoben und ins Bild geholt
 * opts.wait    „die Fragen erstellt hat“ → „Wenn deine KI die Fragen erstellt hat, …“
 * opts.hint    zusätzlicher Satz (HTML), z. B. „Lade dort auch die Datei … hoch.“
 * opts.next    { label, fn, cls }: Knopf im Hinweis, z. B. „Weiter: Antwort einfügen ›“ (Assistenten mit eigenem Schritt für die Antwort)
 * opts.file    Funktion: Prompt als Datei speichern (Angebot, wenn das Kopieren nicht geht)
 * opts.kind    true: für Kinder (ohne Namen von KIs)
 * opts.at      Element, unter dem der Hinweis steht (Standard: Schritt bzw. Knopfzeile des Knopfs); opts.before: darüber
 * Rückgabe: true, wenn kopiert
 */
export async function kiCopy(btn, text, opts = {}) {
  kiCss();
  const ok = await toClip(text);
  const li = btn.closest('.ki-st > li'), host = opts.at || li || btn.closest('.ki-btns, .btns, .u-endbtns') || btn;
  let note = li ? li.querySelector(':scope > .ki-note') : host.nextElementSibling?.classList.contains('ki-note') ? host.nextElementSibling : null;
  if (!note) { note = document.createElement('div'); note.className = 'ki-note'; note.setAttribute('role', 'status'); if (li) li.appendChild(note); else if (opts.before) host.before(note); else host.after(note); }
  const kis = opts.kind ? 'deiner KI' : 'deiner KI (z. B. ByLKI oder Claude)';
  const then = opts.wait ? `Wenn deine KI ${opts.wait}, kopiere ihre ganze Antwort` : 'Ist die KI fertig, kopiere ihre ganze Antwort';
  const nx = (opts.next ? `<button type="button" class="${opts.next.cls || 'btn pri'}" data-kinext>${esc(opts.next.label)}</button>` : '') + (!ok && opts.file ? kiFile('data-kifile', 'Prompt als Datei speichern') : '');
  if (ok) {
    if (!btn.dataset.kiLabel) btn.dataset.kiLabel = btn.innerHTML;
    btn.innerHTML = `${OK_ICON}<span>Kopiert</span>`; btn.classList.add('ki-ok'); btn.title = 'Nochmal kopieren';
    if (!btn.nextElementSibling?.matches('[data-kiagain]')) { btn.insertAdjacentHTML('afterend', kiFile('data-kiagain', 'nochmal kopieren')); btn.nextElementSibling.onclick = () => btn.click(); }
    li?.classList.add('ki-done');
    note.innerHTML = `<p><b>Der Prompt ist in der Zwischenablage.</b> Wechsle zu ${kis}, füge ihn ein und schicke ihn ab. ${then}${opts.next ? ' und komm hierher zurück.' : '.'}</p>${opts.hint ? `<p>${opts.hint}</p>` : ''}${nx ? `<div class="ki-nx">${nx}</div>` : ''}`;
  } else {
    note.innerHTML = `<p><b>Kopieren ging nicht.</b> Der Prompt ist hier markiert – kopiere ihn mit ⌘C bzw. Strg+C (auf dem iPad: lange tippen → Kopieren). Dann in ${kis} einfügen und abschicken.</p>${opts.hint ? `<p>${opts.hint}</p>` : ''}<textarea readonly rows="5">${esc(text)}</textarea>${nx ? `<div class="ki-nx">${nx}</div>` : ''}`;
    const ta = note.querySelector('textarea'); ta.focus(); ta.select();
  }
  const nb = note.querySelector('[data-kinext]'); if (nb) nb.onclick = () => opts.next.fn();
  const fb = note.querySelector('[data-kifile]'); if (fb) fb.onclick = () => opts.file();
  const A = opts.answer;
  if (A) {
    A.classList.add('ki-next'); A.addEventListener('input', () => A.classList.remove('ki-next'), { once: true });
    const step = A.closest('.ki-st')?.querySelector('[data-kians]') || btn.closest('.ki-st')?.querySelector('[data-kians]'); step?.classList.add('ki-now');
    if (ok) setTimeout(() => A.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
  } else { btn.closest('.ki-st')?.querySelector('[data-kians]')?.classList.add('ki-now'); setTimeout(() => note.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50); }
  return ok;
}
/** Knopf wieder auf den Anfang (z. B. wenn sich die Eingaben geändert haben) */
export function kiReset(btn) {
  if (!btn?.dataset.kiLabel) return;
  btn.innerHTML = btn.dataset.kiLabel; btn.classList.remove('ki-ok'); btn.removeAttribute('title'); delete btn.dataset.kiLabel;
  if (btn.nextElementSibling?.matches('[data-kiagain]')) btn.nextElementSibling.remove();
}
