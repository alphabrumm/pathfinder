// XSS-Fuzz für pathfinder: jedes Textfeld eines Dokuments bekommt eine Marke; ausgeführte Marken = ungefilterte Stelle.
// Aufruf: node tools/test-xss.mjs [dokument.json …]   (DEBUG=1 zeigt die Feldpfade)
// Braucht Playwright (npm i -g playwright bzw. npx playwright install chromium). Ohne Angabe laufen die Beispiele aus beispiele/.
// Jede Ausführung ist eine Lücke: Feld in RICH_KEYS/SRC_KEYS/WORT_KEYS (core/pathfinder.js, safeDoc) aufnehmen oder die Stelle mit esc()/safeHtml() schließen.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
let chromium; try { ({ chromium } = await import('playwright')); } catch (e) { try { ({ chromium } = createRequire(path.join(execSync('npm root -g').toString().trim(), '/'))('playwright')); } catch (e2) { console.error('Playwright fehlt: npm i -g playwright && npx playwright install chromium'); process.exit(2); } }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'beispiele')).filter(f => f.endsWith('.json') && f !== 'index.json').map(f => path.join(root, 'beispiele', f));
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const PLAYER = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="core/pathfinder.css"><body class="pf-player"><div class="app"><section class="lpwrap"><div class="lp-scroll" id="scroll"><div class="lp" id="lp"></div></div></section></div>
<script type="module">import { startPathFinder } from './core/pathfinder.js'; window.__api = startPathFinder({ player: true, doc: window.__DOC, storage: 'fz' });</script>`;
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  if (u === '/player.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(PLAYER); }
  const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f);
  if (u === '/core/pathfinder.js') b = Buffer.from(b.toString('utf8') + '\nexport const __CORE = CORE;\n');
  if (u === '/index.html') b = Buffer.from(b.toString('utf8').replace('startPathFinder({', 'window.__api = startPathFinder({ ...(window.__DOC ? { doc: window.__DOC } : {}), '));
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}`;
const SKIP = new Set(['type', 'id', 'kind', 'size', 'lang', 'after', 'app', 'form', 'side', 'font', 'anim', 'event', 'ansForm', 'heftBg', 'heftFont', 'theme', 'shape', 'hero', 'corner', 'frame', 'btn', 'btnStyle', 'pages', 'appSide', 'view', 'guide', 'need', 'k', 'ka', 'kb', 'ps', 'pattern', 'divider', 'fill', 'layout']);
function poison(doc, what = 'text') { const paths = []; const walk = (o, p) => { for (const k of Object.keys(o)) { const v = o[k], pp = p + '.' + k;
    if (typeof v === 'string') { const sk = SKIP.has(k) && !Array.isArray(o); if (what === 'text' ? sk : what === 'typ' ? (k !== 'type' && k !== 'form') : (!sk || k === 'type' || k === 'form')) continue; paths.push(pp); const tag = `"'><img src=x onerror=__x(${paths.length - 1},origin)>`; o[k] = /^data:/.test(v) ? 'x' + tag : v + tag; }
    else if (v && typeof v === 'object') walk(v, Array.isArray(v) ? p + '.' + k : pp); } };
  walk(doc, ''); return paths; }
const browser = await chromium.launch(); let bad = 0;
async function run(label, doc, url, steps, what) { const paths = poison(doc, what); const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } }); const page = await ctx.newPage(); const hit = new Set(), errs = [];
  const box = new Set(); await page.exposeFunction('__x', (i, o) => { (o === 'null' ? box : hit).add(i); }); // Ursprung „null“ = abgeschotteter Rahmen (gewollt) page.on('pageerror', e => errs.push(String(e.message).slice(0, 140))); page.on('dialog', d => d.dismiss().catch(() => { }));
  await page.addInitScript(d => { window.__DOC = d; }, doc);
  await page.goto(base + url); await page.waitForTimeout(1500);
  for (const s of steps) { try { await s(page); } catch (e) { errs.push('Schritt: ' + String(e.message).slice(0, 100)); } await page.waitForTimeout(500); }
  const keys = {}; for (const i of hit) { const k = paths[i].replace(/\.\d+/g, '').split('.').slice(-2).join('.'); keys[k] = (keys[k] || 0) + 1; }
  if (process.env.DEBUG && hit.size) console.log('   ', [...hit].map(i => paths[i]).slice(0, 40).join('  ')); console.log(`${hit.size ? '✗' : '✓'} ${label}: ${paths.length} Felder markiert, ${hit.size} ausgeführt${box.size ? ` (${box.size} nur im abgeschotteten Rahmen)` : ''}${hit.size ? ' → ' + Object.entries(keys).map(([k, n]) => `${k}×${n}`).join(', ') : ''}${errs.length ? ` · Fehler: ${[...new Set(errs)].slice(0, 3).join(' | ')}` : ''}`);
  bad += hit.size; await ctx.close(); }
// alles Antippbare der Reihe nach antippen (Tipps, Lösungen, Antworten, Aufklappen, Stationen)
const clickAll = sel => async page => { for (let round = 0; round < 3; round++) { const n = await page.locator(sel).count(); for (let i = 0; i < Math.min(n, 400); i++) { try { await page.locator(sel).nth(i).click({ timeout: 300, force: true }); } catch (e) { } } } };
const CLICK = '#lp button, #lp summary, #lp [data-act], #lp [data-opt], #lp label, #lp [data-sid], #lp [data-tip], #lp [data-sol]';
const preview = async page => { await page.keyboard.press('Control+p').catch(() => { }); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Vorschau/.test(x.textContent || x.title || '')); b?.click(); }); };
const docs = [];
// künstliches Dokument: ein Baustein jeder Art des Kerns
{ const ctx = await browser.newContext(); const page = await ctx.newPage(); await page.goto(base + '/'); await page.waitForTimeout(1200);
  const all = await page.evaluate(async () => { const M = await import('./core/pathfinder.js'); const out = []; for (const [t, d] of Object.entries(M.__CORE)) { try { const b = d.make(); out.push({ type: d.alias || t, id: 'b' + out.length, ...b }); } catch (e) { } } return out; });
  await ctx.close();
  for (const b of all) { // leere Listen füllen, damit auch Teilfelder markiert werden
    for (const [k, v] of Object.entries(b)) if (Array.isArray(v) && !v.length) b[k] = ['x']; if ('html' in b && !b.html) b.html = 'Text'; if ('title' in b && !b.title) b.title = 'Titel'; }
  for (const form of (process.env.FORMS || "lernpfad,pruefung,befragung").split(",")) docs.push(['Alle Bausteine (' + form + ')', { v: 2, id: 'fz', form, title: 'T', subtitle: 'S', kicker: 'K', goals: ['Ziel'], rank: 'R', stations: [{ id: 's1', title: 'Station', sub: 'Sub', blocks: JSON.parse(JSON.stringify(all)) }] }]); }
for (const f of files) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); const doc = d.doc?.stations ? d.doc : d.stations ? d : null; if (doc) docs.push([path.basename(f).slice(0, 40), doc]); }
for (const [name, doc] of docs) { const c = () => JSON.parse(JSON.stringify(doc));
  await run(name + ' · Editor', c(), '/', [clickAll('#lp [data-bact], #lp summary')]);
  await run(name + ' · Vorschau', c(), '/', [preview, clickAll(CLICK)]);
  await run(name + ' · Schülerseite', c(), '/player.html', [clickAll(CLICK)]);
  for (const w of ['einst', 'typ']) { await run(name + ' · ' + w + ' · Editor', c(), '/', [], w); await run(name + ' · ' + w + ' · Vorschau', c(), '/', [preview], w); await run(name + ' · ' + w + ' · Schülerseite', c(), '/player.html', [], w); } }
await browser.close(); srv.close(); console.log(bad ? `\n✗ ${bad} ungefilterte Ausführungen` : '\n✓ keine Ausführung'); process.exit(bad ? 1 : 0);
