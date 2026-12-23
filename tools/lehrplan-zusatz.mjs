// Erzeugt core/pflpzusatz.js aus tools/lehrplan/zusatz.txt und kompetenzbereiche.txt.
// zusatz.txt: je Lehrplanseite ein Block „@ <Pfad wie in URL()>“, darunter Zeilen NUMMER|STUNDEN|KOMPETENZEN
//   STUNDEN = Stundenrichtwert („ca. X Std.“) oder „-“; KOMPETENZEN = eigene Kurzfassungen der Kompetenzerwartungen, mit „; “ getrennt
//   (keine wörtlichen Zitate aus dem LehrplanPLUS; „-“ oder leer = noch nicht hinterlegt).
// kompetenzbereiche.txt: Fach|P: kennung=Name; … (prozessbezogene Kompetenzen; die Kennung steht in gespeicherten Lernpfaden – nie ändern, nur den Namen)|G: Gegenstandsbereiche bzw. Basiskonzepte (Namen laut Fachprofil).
// Aufruf: node tools/lehrplan-zusatz.mjs   (meldet, was noch fehlt)
import { readFileSync, writeFileSync } from 'node:fs';
import { LP, URL, FAECHER, eigeneSeite } from '../core/pflehrplan.js';
const dir = new globalThis.URL('./lehrplan/', import.meta.url), pages = {}; let cur = null;
for (const l of readFileSync(new globalThis.URL('zusatz.txt', dir), 'utf8').split('\n')) {
  if (l.startsWith('@ ')) { cur = pages[l.slice(2).trim()] = {}; continue; }
  if (!cur || !l.trim() || l.startsWith('#')) continue;
  const [nr, std, ko = ''] = l.split('|');
  cur[nr.trim()] = [/^\d+$/.test(std.trim()) ? +std : null, ko.trim() && ko.trim() !== '-' ? ko.split(';').map(s => s.trim()).filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1)) : []];
}
const Z = {}, fehlt = { seite: [], std: 0, ko: 0, n: 0 };
for (const f of FAECHER) for (const j of Object.keys(LP[f])) {
  // Fassungen mit eigener Lehrplanseite (z. B. Informatik 11: NTG / spät beginnend) bekommen einen eigenen Eintrag „Fach|Jgst|Gruppe“
  const eig = [...new Set(LP[f][j].map(x => x[3]))].filter(g => eigeneSeite(f, j, g));
  for (const g of LP[f][j].some(x => !eigeneSeite(f, j, x[3])) ? [null, ...eig] : eig) {
  const p = pages[URL(f, +j, g || '').split('/gymnasium/')[1]]; if (!p) { fehlt.seite.push(f + ' ' + j + (g ? ` (${g})` : '')); continue; }
  const o = {};
  for (const [nr, , , gr] of LP[f][j]) {
    if (g ? gr !== g : eig.includes(gr)) continue;
    fehlt.n++; let a = p[nr]; const top = p[nr.split('.')[0]];
    // Steht der Lernbereich bei uns ohne Unterpunkte, auf der Seite aber mit (3.1, 3.2 …): je Unterpunkt die ersten Kompetenzen übernehmen
    if (a && !a[1].length && !LP[f][j].some(x => x[0].startsWith(nr + '.'))) { const u = Object.keys(p).filter(k => k.startsWith(nr + '.')); a = [a[0], u.flatMap(k => p[k][1].slice(0, u.length > 3 ? 1 : 2))]; }
    if (a) o[nr] = a[1].length ? a : [a[0]];
    if (!a || a[0] == null) { if (top && top[0] != null && nr.includes('.')) o[nr.split('.')[0]] = [top[0]]; else if (!a || a[0] == null) fehlt.std++; }
    if (!a || !a[1].length) fehlt.ko++;
  }
  if (Object.keys(o).length) Z[f + '|' + j + (g ? '|' + g : '')] = o;
  }
}
const B = {};
for (const l of readFileSync(new globalThis.URL('kompetenzbereiche.txt', dir), 'utf8').split('\n')) {
  const [f, p, g] = l.split('|'); if (!g) continue;
  const li = s => s.replace(/^[PG]:\s*/, '').split(';').map(x => x.trim()).filter(Boolean);
  const ps = li(p).map(x => { const i = x.indexOf('='); if (i < 1) throw new Error(`kompetenzbereiche.txt: „${x}“ braucht eine feste Kennung (kennung=Name)`); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
  B[f.trim()] = { p: ps.map(x => x[1]), pid: ps.map(x => x[0]), g: li(g) };
}
writeFileSync(new globalThis.URL('../core/pflpzusatz.js', import.meta.url),
`// ERZEUGT von tools/lehrplan-zusatz.mjs – nicht von Hand ändern (Quelle: tools/lehrplan/*.txt).
// LehrplanPLUS Bayern, Gymnasium: Stundenrichtwerte, Kompetenzerwartungen als eigene Kurzfassungen (keine wörtlichen Zitate) und
// Kompetenzbereiche je Fach (Namen laut Fachprofil). Stand der Übernahme: ${new Date().toISOString().slice(0, 10)}.
// ZUSATZ['Fach|Jgst'][Nummer] = [Stundenrichtwert oder null, [Kompetenzen]];  BEREICHE[Fach] = { p: prozessbezogen (Namen), pid: ihre festen Kennungen, g: Gegenstandsbereiche }
export const ZUSATZ = ${JSON.stringify(Z).replace(/"([^"]+\|\d+(?:\|[^"]+)?)":\{/g, '\n  "$1":{').replace(/\}$/, '\n}')};
export const BEREICHE = ${JSON.stringify(B, null, 1)};
`);
console.log(`Fach/Jahrgang mit Daten: ${new Set(Object.keys(Z).map(k => k.split('|').slice(0, 2).join('|'))).size} von ${FAECHER.reduce((n, f) => n + Object.keys(LP[f]).length, 0)}; Lernbereiche: ${fehlt.n}, ohne Stundenrichtwert ${fehlt.std}, ohne Kompetenzen ${fehlt.ko}; Kompetenzbereiche: ${Object.keys(B).length} von ${FAECHER.length} Fächern`);
if (process.argv.includes('--fehlt')) console.log('Noch ohne Seite:', fehlt.seite.join(', '));
