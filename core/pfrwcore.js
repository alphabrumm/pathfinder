/* pathfinder – Rechenkern für den „Rechenweg“ (ohne DOM, auch in Node testbar).
   Terme als Baum, exakte Bruchrechnung, Vereinfachen über Polynome, Einheiten, Äquivalenz zweier Gleichungen,
   Umformungen (Term/Faktor auf die andere Seite, Operation auf beiden Seiten, Einsetzen) und die Darstellung als HTML.
   Knoten: {t:'n',r,ap?} Zahl · {t:'v',n} Variable · {t:'U',f:[[Einheit,Exp]]} Einheit · {t:'+',a} · {t:'*',a} · {t:'neg',x}
           {t:'/',n,d,inl?} Bruch (inl: mit „:“ geschrieben) · {t:'^',b,e} · {t:'sqrt',x} */

/* ================= Brüche (BigInt) ================= */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export const R = (p, q = 1n) => { p = BigInt(p); q = BigInt(q); if (q === 0n) throw new Error('Division durch 0'); if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return { p: p / g, q: q / g }; };
const R0 = R(0), R1 = R(1);
const rAdd = (a, b) => R(a.p * b.q + b.p * a.q, a.q * b.q), rMul = (a, b) => R(a.p * b.p, a.q * b.q), rNeg = a => ({ p: -a.p, q: a.q });
const rDiv = (a, b) => R(a.p * b.q, a.q * b.p), rEq = (a, b) => a.p === b.p && a.q === b.q, rIsZero = a => a.p === 0n, rIsOne = a => a.p === 1n && a.q === 1n;
const rAbs = a => (a.p < 0n ? rNeg(a) : a), rSign = a => (a.p < 0n ? -1 : a.p > 0n ? 1 : 0);
export const rNum = a => { const s = a.p < 0n ? -1 : 1, p = a.p < 0n ? -a.p : a.p; const ip = p / a.q, rest = p % a.q; return s * (Number(ip) + Number(rest) / Number(a.q)); };
const rPowInt = (a, k) => { let out = R1; const base = k < 0 ? rDiv(R1, a) : a; for (let i = 0; i < Math.abs(k); i++) out = rMul(out, base); return out; };
/** „12,5“, „0.25“, „3e8“, „1,6·10^-19“ → Bruch (die Zehnerpotenz-Schreibweise entsteht z. B. bei vorgegebenen Größen aus numText) */
export function rParse(s) {
  const m = String(s).trim().replace(/\s*[·*×]\s*10\^\(?([+\-−]?\d+)\)?$/, (_, x) => 'e' + x.replace('−', '-')).replace(',', '.').match(/^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i); if (!m || (!m[2] && !m[3])) throw new Error('Das ist keine Zahl: ' + s);
  const dec = m[3] || ''; let r = R(BigInt((m[2] || '0') + dec), 10n ** BigInt(dec.length)); if (m[1]) r = rNeg(r);
  const e = +(m[4] || 0); return e ? rMul(r, rPowInt(R(10), e)) : r;
}
export const rFloat = x => { if (!isFinite(x)) throw new Error('Das lässt sich nicht berechnen'); return rParse(x.toPrecision(12).replace(/\.?0+(e|$)/, '$1')); };
const isqrt = n => { if (n < 0n) return null; if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x * x === n ? x : null; };
const rSqrt = a => { if (a.p < 0n) return null; const p = isqrt(a.p), q = isqrt(a.q); return p !== null && q !== null ? R(p, q) : null; };
/** endet die Dezimalzahl nach höchstens k Stellen? */
const decPlaces = a => { let q = a.q, k = 0; while (q % 10n === 0n) { q /= 10n; k++; } let k2 = 0, k5 = 0; while (q % 2n === 0n) { q /= 2n; k2++; } while (q % 5n === 0n) { q /= 5n; k5++; } return q === 1n ? k + Math.max(k2, k5) : -1; };

/* ================= Knoten ================= */
export const N = (r, ap) => ({ t: 'n', r: typeof r === 'object' && r && 'p' in r ? r : typeof r === 'number' && !Number.isInteger(r) ? rFloat(r) : R(r), ...(ap ? { ap: 1 } : {}) });
export const V = n => ({ t: 'v', n });
export const U = f => ({ t: 'U', f });
export const neg = x => (x.t === 'neg' ? x.x : x.t === 'n' && x.r.p < 0n ? N(rNeg(x.r), x.ap) : { t: 'neg', x });
export const frac = (n, d, inl) => ({ t: '/', n, d, ...(inl ? { inl: 1 } : {}) });
export const pow = (b, e) => ({ t: '^', b, e });
export const sqrt = x => ({ t: 'sqrt', x });
export const add = a => { const L = []; for (const x of a) { if (x.t === '+') L.push(...x.a); else L.push(x); } return L.length === 1 ? L[0] : { t: '+', a: L }; };
export const mul = a => { const L = []; for (const x of a) { if (x.t === '*' && !x.q) L.push(...x.a); else L.push(x); } return L.length === 1 ? L[0] : { t: '*', a: L }; };
/** Größe: Zahl mit Einheit – bleibt in Produkten als ein Stück zusammen */
export const qty = (n, u) => ({ t: '*', a: [n, u], q: 1 });
const isQ = x => x.t === '*' && x.q;
export const kids = x => (x.t === '+' || x.t === '*' ? x.a : x.t === 'neg' || x.t === 'sqrt' ? [x.x] : x.t === '/' ? [x.n, x.d] : x.t === '^' ? [x.b, x.e] : []);
export const withKids = (x, k) => (x.t === '+' ? add(k) : x.t === '*' ? (x.q && k.length === 2 && k[1].t === 'U' ? qty(k[0], k[1]) : mul(k)) : x.t === 'neg' ? neg(k[0]) : x.t === 'sqrt' ? sqrt(k[0]) : x.t === '/' ? frac(k[0], k[1], x.inl) : x.t === '^' ? pow(k[0], k[1]) : x);
export const clone = x => JSON.parse(JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? { $b: v.toString() } : v)), (k, v) => (v && typeof v === 'object' && '$b' in v ? BigInt(v.$b) : v));
/** Baum ↔ JSON (BigInt als Text) – für den gespeicherten Stand */
export const pack = x => JSON.parse(JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? v.toString() + 'n' : v)));
export const unpack = x => JSON.parse(JSON.stringify(x), (k, v) => (typeof v === 'string' && /^-?\d+n$/.test(v) ? BigInt(v.slice(0, -1)) : v));
export const getAt = (x, path) => { for (const i of path) { x = kids(x)[i]; if (!x) return null; } return x; };
export function setAt(x, path, y) { if (!path.length) return y; const k = kids(x).slice(); k[path[0]] = setAt(k[path[0]], path.slice(1), y); return withKids(x, k); }
export const walk = (x, fn) => { fn(x); kids(x).forEach(k => walk(k, fn)); };
export const varsOf = x => { const s = new Set(); walk(x, n => { if (n.t === 'v') s.add(n.n); }); return [...s]; };
export const hasUnits = x => { let u = false; walk(x, n => { if (n.t === 'U') u = true; }); return u; };
export const mapTree = (x, fn) => { const y = fn(x); if (y) return y; const k = kids(x); return k.length ? withKids(x, k.map(c => mapTree(c, fn))) : x; };
/** Variable überall durch einen Term ersetzen */
export const substitute = (x, name, expr) => mapTree(x, n => (n.t === 'v' && n.n === name ? clone(expr) : null));

/* ================= Einheiten ================= */
const B = (f, m = 0, kg = 0, s = 0, A = 0, K = 0, mol = 0) => ({ f, b: { m, kg, s, A, K, mol } });
export const UNITS = {
  m: B(1, 1), km: B(1000, 1), dm: B(.1, 1), cm: B(.01, 1), mm: B(.001, 1), 'µm': B(1e-6, 1), nm: B(1e-9, 1),
  s: B(1, 0, 0, 1), ms: B(.001, 0, 0, 1), min: B(60, 0, 0, 1), h: B(3600, 0, 0, 1), d: B(86400, 0, 0, 1),
  kg: B(1, 0, 1), g: B(.001, 0, 1), mg: B(1e-6, 0, 1), t: B(1000, 0, 1),
  N: B(1, 1, 1, -2), kN: B(1000, 1, 1, -2), J: B(1, 2, 1, -2), kJ: B(1000, 2, 1, -2), MJ: B(1e6, 2, 1, -2), Wh: B(3600, 2, 1, -2), kWh: B(3.6e6, 2, 1, -2),
  W: B(1, 2, 1, -3), kW: B(1000, 2, 1, -3), MW: B(1e6, 2, 1, -3), Pa: B(1, -1, 1, -2), hPa: B(100, -1, 1, -2), bar: B(1e5, -1, 1, -2),
  A: B(1, 0, 0, 0, 1), mA: B(.001, 0, 0, 0, 1), V: B(1, 2, 1, -3, -1), mV: B(.001, 2, 1, -3, -1), kV: B(1000, 2, 1, -3, -1),
  'Ω': B(1, 2, 1, -3, -2), 'kΩ': B(1000, 2, 1, -3, -2), C: B(1, 0, 0, 1, 1), Hz: B(1, 0, 0, -1), l: B(.001, 3), ml: B(1e-6, 3),
  K: B(1, 0, 0, 0, 0, 1), mol: B(1, 0, 0, 0, 0, 0, 1), '%': B(.01), '°': B(Math.PI / 180),
};
/** häufige Einheiten für Auswahl und Umrechnen */
export const UNIT_LIST = ['m', 'km', 'cm', 'mm', 'dm', 's', 'min', 'h', 'kg', 'g', 't', 'm/s', 'km/h', 'm/s²', 'N', 'kN', 'J', 'kJ', 'kWh', 'W', 'kW', 'Pa', 'hPa', 'bar', 'V', 'A', 'mA', 'Ω', 'C', 'Hz',
  'm²', 'cm²', 'dm²', 'km²', 'm³', 'cm³', 'dm³', 'l', 'ml', 'kg/m³', 'g/cm³', 'N/kg', 'N/m', 'N/cm', 'J/kg', 'Nm', '%', 'K', 'mol'];
const SUP = { '²': 2, '³': 3, '⁴': 4 };
/** „km/h“, „m/s²“, „kg*m/s^2“, „Nm“, „J/(kg*K)“ → Einheiten-Knoten (null, wenn unbekannt) */
export function parseUnit(s) {
  s = String(s || '').trim().replace(/\s+/g, '').replace(/μ/g, 'µ').replace(/Ohm/gi, 'Ω'); if (!s) return null;
  const parts = s.split('/'), f = [];
  for (let i = 0; i < parts.length; i++) {
    for (let tok of parts[i].replace(/[()]/g, '').split(/[*·]/)) {
      if (!tok || tok === '1') continue; let e = 1; const m = tok.match(/^(.*?)(?:\^(-?\d+)|([²³⁴]))$/); if (m) { tok = m[1]; e = m[2] ? +m[2] : SUP[m[3]]; }
      const names = UNITS[tok] ? [tok] : tok === 'Nm' ? ['N', 'm'] : tok === 'Ws' ? ['W', 's'] : tok === 'As' ? ['A', 's'] : null; if (!names) return null;
      for (const n of names) { const old = f.find(x => x[0] === n), d = (i ? -1 : 1) * e; if (old) old[1] += d; else f.push([n, d]); }
    }
  }
  const g = f.filter(x => x[1]); return g.length ? U(g) : null;
}
export const unitText = f => { const e = k => (k === 1 ? '' : k === 2 ? '²' : k === 3 ? '³' : '^' + k); const up = f.filter(x => x[1] > 0).map(x => x[0] + e(x[1])), dn = f.filter(x => x[1] < 0).map(x => x[0] + e(-x[1])); return (up.join('·') || (dn.length ? '1' : '')) + (dn.length ? '/' + (dn.length > 1 && false ? '(' + dn.join('·') + ')' : dn.join('/')) : ''); };
/** Dimension und Faktor einer Einheit (in SI-Grundeinheiten) */
export function unitBase(f) { let k = 1; const b = { m: 0, kg: 0, s: 0, A: 0, K: 0, mol: 0 }; for (const [n, e] of f) { const u = UNITS[n]; if (!u) continue; k *= u.f ** e; for (const d in b) b[d] += u.b[d] * e; } return { f: k, b }; }
const sameDim = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
/** passende Einheiten zum Umrechnen */
export const unitsLike = f => { const d = unitBase(f).b; return UNIT_LIST.filter(s => { const u = parseUnit(s); return u && sameDim(unitBase(u.f).b, d); }); };

/* ================= Polynome (Laurent) und Quotienten ================= */
// Poly: Map Schlüssel → { c: Bruch, m: [[Atom, Exp]] }; Atome: 'v:x' Variable, 'u:m' Einheit, 'q:…' Wurzel, 'f:…' sonstiges
const ATOMS = new Map(); // 'q:…' → Radikand (Quotient), 'f:…' → Knoten
const mKey = m => m.map(x => x[0] + '^' + x[1]).join('*');
const mMul = (a, b) => { const o = new Map(a); for (const [k, e] of b) o.set(k, (o.get(k) || 0) + e); return [...o].filter(x => x[1]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)); };
const pOf = (c, m = []) => { const p = new Map(); if (!rIsZero(c)) p.set(mKey(m), { c, m }); return p; };
const pAdd = (a, b) => { const o = new Map(a); for (const [k, t] of b) { const x = o.get(k); if (!x) o.set(k, t); else { const c = rAdd(x.c, t.c); if (rIsZero(c)) o.delete(k); else o.set(k, { c, m: t.m }); } } return o; };
const pMul = (a, b) => { let o = new Map(); if (a.size * b.size > 4000) throw new Error('Der Term ist zu groß'); for (const x of a.values()) for (const y of b.values()) { const m = mMul(x.m, y.m), k = mKey(m), c = rMul(x.c, y.c), old = o.get(k); if (!old) o.set(k, { c, m }); else { const s = rAdd(old.c, c); if (rIsZero(s)) o.delete(k); else o.set(k, { c: s, m }); } } return o; };
const pNeg = a => { const o = new Map(); for (const [k, t] of a) o.set(k, { c: rNeg(t.c), m: t.m }); return o; };
const pIsZero = a => a.size === 0, pOne = () => pOf(R1);
const pIsOne = a => a.size === 1 && a.has('') && rIsOne(a.get('').c);
const pKey = a => [...a.keys()].sort().map(k => { const t = a.get(k); return t.c.p + '/' + t.c.q + '#' + k; }).join('+');
const qKey = q => pKey(q.n) + '|' + pKey(q.d);
/** Quotient ordnen: einzelner Nenner-Term wird in den Zähler gezogen; Wurzel-Atome mit Exponent ≥ 2 aufgelöst */
function qNorm(n, d) {
  if (pIsZero(d)) throw new Error('Division durch 0');
  if (pIsZero(n)) return { n, d: pOne() };
  if (d.size === 1) { const t = [...d.values()][0], inv = pOf(rDiv(R1, t.c), t.m.map(x => [x[0], -x[1]])); n = pMul(n, inv); d = pOne(); }
  for (const P of [n, d]) for (const t of P.values()) for (const [a, e] of t.m) if (a.startsWith('q:') && Math.abs(e) >= 2) return qSqrtFix(n, d);
  return { n, d };
}
function qSqrtFix(n, d) {
  const fix = P => { let acc = { n: new Map(), d: pOne() }; for (const t of P.values()) { let term = { n: pOf(t.c, t.m.filter(x => !(x[0].startsWith('q:') && Math.abs(x[1]) >= 2)).concat(t.m.filter(x => x[0].startsWith('q:') && Math.abs(x[1]) >= 2).map(x => [x[0], x[1] % 2])).filter(x => x[1]).sort((x, y) => (x[0] < y[0] ? -1 : 1))), d: pOne() };
    for (const [a, e] of t.m) if (a.startsWith('q:') && Math.abs(e) >= 2) term = qMul(term, qPow(ATOMS.get(a), Math.trunc(e / 2))); acc = qAdd(acc, term); } return acc; };
  return qDiv(fix(n), fix(d));
}
const qAdd = (a, b) => (pKey(a.d) === pKey(b.d) ? qNorm(pAdd(a.n, b.n), a.d) : qNorm(pAdd(pMul(a.n, b.d), pMul(b.n, a.d)), pMul(a.d, b.d)));
const qMul = (a, b) => qNorm(pMul(a.n, b.n), pMul(a.d, b.d));
const qDiv = (a, b) => { if (pIsZero(b.n)) throw new Error('Division durch 0'); return qNorm(pMul(a.n, b.d), pMul(a.d, b.n)); };
const qNeg = a => ({ n: pNeg(a.n), d: a.d });
const qPow = (a, k) => { let o = { n: pOne(), d: pOne() }; if (Math.abs(k) > 12) throw new Error('Der Exponent ist zu groß'); const b = k < 0 ? qDiv(o, a) : a; for (let i = 0; i < Math.abs(k); i++) o = qMul(o, b); return o; };
const qConst = q => (pIsOne(q.d) && (q.n.size === 0 || (q.n.size === 1 && q.n.has(''))) ? (q.n.get('')?.c || R0) : null);
const qAtom = (key, e = 1) => ({ n: pOf(R1, [[key, e]]), d: pOne() });
function qSqrt(q, o) {
  if (pIsOne(q.d) && q.n.size === 1) { // Wurzel aus einem einzelnen Term: gerade Exponenten herausziehen
    const t = [...q.n.values()][0]; if (rSign(t.c) < 0) throw new Error('Wurzel aus einer negativen Zahl');
    let out = [], rest = [], c = rSqrt(t.c), cIn = R1;
    if (c === null) { if (o.approx && !t.m.some(x => !x[0].startsWith('u:'))) c = rFloat(Math.sqrt(rNum(t.c))), o.used = true; else { c = R1; cIn = t.c; } }
    for (const [a, e] of t.m) { const h = Math.trunc(e / 2), r = e - 2 * h; if (h) out.push([a, h]); if (r) rest.push([a, r]); }
    let res = { n: pOf(c, out), d: pOne() };
    if (rest.length || !rIsOne(cIn)) { const inner = { n: pOf(cIn, rest), d: pOne() }, key = 'q:' + qKey(inner); ATOMS.set(key, inner); res = qMul(res, qAtom(key)); }
    return res;
  }
  if (pIsZero(q.n)) return q;
  const key = 'q:' + qKey(q); ATOMS.set(key, q); return qAtom(key);
}
/** Baum → Quotient zweier Polynome. o.base: Einheiten in SI-Grundeinheiten umrechnen; o.approx: Wurzeln ausrechnen */
export function toQ(x, o = {}) {
  switch (x.t) {
    case 'n': return { n: pOf(x.r), d: pOne() };
    case 'v': return qAtom('v:' + x.n);
    case 'U': { let q = { n: pOne(), d: pOne() }; for (const [n, e] of x.f) { if (o.base && UNITS[n]) { const u = UNITS[n]; let b = { n: pOf(rFloat(u.f), Object.entries(u.b).filter(k => k[1]).map(k => ['u:' + k[0], k[1]]).sort((p, r) => (p[0] < r[0] ? -1 : 1))), d: pOne() }; q = qMul(q, qPow(b, e)); } else q = qMul(q, qPow(qAtom('u:' + n), e)); } return q; }
    case '+': return x.a.map(k => toQ(k, o)).reduce(qAdd);
    case '*': return x.a.map(k => toQ(k, o)).reduce(qMul);
    case 'neg': return qNeg(toQ(x.x, o));
    case '/': return qDiv(toQ(x.n, o), toQ(x.d, o));
    case 'sqrt': return qSqrt(toQ(x.x, o), o);
    case '^': {
      const e = qConst(toQ(x.e, o)), b = toQ(x.b, o);
      if (e && e.q === 1n) return qPow(b, Number(e.p));
      if (e && e.q === 2n) return qPow(qSqrt(b, o), Number(e.p));
      const bc = qConst(b); if (e && bc && o.approx) { o.used = true; return { n: pOf(rFloat(Math.pow(rNum(bc), rNum(e)))), d: pOne() }; }
      const key = 'f:' + qKey(b) + '^' + qKey(toQ(x.e, o)); ATOMS.set(key, x); return qAtom(key);
    }
  }
  throw new Error('Unbekannter Term');
}
const DEG = m => m.reduce((n, x) => n + (x[0].startsWith('v:') ? x[1] : 0), 0);
function termTree(t, o) {
  const up = [], dn = [], un = []; let c = rAbs(t.c);
  for (const [a, e] of t.m) {
    if (a.startsWith('u:')) { un.push([a.slice(2), e]); continue; }
    const base = a.startsWith('v:') ? V(a.slice(2)) : a.startsWith('q:') ? sqrt(fromQ(ATOMS.get(a), o)) : clone(ATOMS.get(a));
    const k = Math.abs(e), node = k === 1 ? base : pow(base, N(k)); (e > 0 ? up : dn).push(node);
  }
  const dec = o.dec || un.length || t.ap, places = decPlaces(c);
  let num = [], den = dn.slice(); const apx = o.used && (places < 0 || places > 6);
  if (c.q === 1n || apx || (!o.frac && places >= 0) || dec) { if (!rIsOne(c) || !up.length) num.push(N(c, apx ? 1 : 0)); }
  else { if (c.p !== 1n || !up.length) num.push(N(R(c.p))); den.unshift(N(R(c.q))); }
  num.push(...up);
  let val = den.length ? frac(mul(num.length ? num : [N(1)]), mul(den)) : mul(num);
  if (un.length) val = val.t === 'n' ? qty(val, U(un)) : mul([val, U(un)]);
  return rSign(t.c) < 0 ? neg(val) : val;
}
function polyTree(p, o) {
  if (pIsZero(p)) return N(0);
  const T = [...p.values()].sort((a, b) => DEG(b.m) - DEG(a.m) || (mKey(a.m) < mKey(b.m) ? -1 : 1));
  return add(T.map(t => termTree(t, o)));
}
/** Quotient → Baum */
export function fromQ(q, o = {}) { return pIsOne(q.d) ? polyTree(q.n, o) : frac(polyTree(q.n, o), polyTree(q.d, o)); }
/** Term vereinfachen (ausmultiplizieren, zusammenfassen, kürzen, ausrechnen). o.approx rechnet Wurzeln aus. */
export function simplify(x, o = {}) { let decimals = false; walk(x, n => { if (n.t === 'n' && n.r.q !== 1n) decimals = true; }); const oo = { approx: !!o.approx, dec: o.dec ?? hasUnits(x), frac: !decimals }; return fromQ(toQ(x, oo), oo); }
export const isZero = x => { try { return pIsZero(toQ(x, { base: true }).n); } catch (e) { return false; } };

/* ================= Zahlenwerte ================= */
const UB = { m: 1.37, kg: 2.11, s: 0.83, A: 1.61, K: 2.9, mol: 1.19 }; // feste „Werte“ der Grundeinheiten für Zahlenproben
const CONST = { 'π': Math.PI, e: Math.E };
export function evalNum(x, env = {}) {
  switch (x.t) {
    case 'n': return rNum(x.r);
    case 'v': return x.n in env ? env[x.n] : x.n in CONST ? CONST[x.n] : NaN;
    case 'U': return x.f.reduce((v, [n, e]) => { const u = UNITS[n]; if (!u) return NaN; let b = u.f; for (const d in u.b) b *= UB[d] ** u.b[d]; return v * b ** e; }, 1);
    case '+': return x.a.reduce((s, k) => s + evalNum(k, env), 0);
    case '*': return x.a.reduce((s, k) => s * evalNum(k, env), 1);
    case 'neg': return -evalNum(x.x, env);
    case '/': return evalNum(x.n, env) / evalNum(x.d, env);
    case 'sqrt': return Math.sqrt(evalNum(x.x, env));
    case '^': return Math.pow(evalNum(x.b, env), evalNum(x.e, env));
  }
  return NaN;
}
/** sind zwei Terme gleich viel wert? */
export function sameExpr(a, b) {
  try { if (pIsZero(toQ(add([a, neg(b)]), { base: true }).n)) return true; } catch (e) { }
  const vs = [...new Set([...varsOf(a), ...varsOf(b)])].filter(v => !(v in CONST)); let ok = 0;
  for (let i = 0; i < 6; i++) { const env = {}; vs.forEach((v, k) => env[v] = 0.7 + ((i * 7 + k * 3) % 11) * 0.37); const x = evalNum(a, env), y = evalNum(b, env); if (!isFinite(x) || !isFinite(y)) continue; if (Math.abs(x - y) > 1e-7 * (Math.abs(x) + Math.abs(y) + 1e-9)) return false; ok++; }
  return ok >= 3;
}

/* ================= Gleichungen vergleichen ================= */
const rnd = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
function rootsOf(f, pos) {
  // Stützstellen logarithmisch von 10^-9 bis 10^12 (bei Bedarf auch negativ), damit auch große und kleine Werte gefunden werden
  const n = 700, xs = []; for (let i = 0; i <= n; i++) xs.push(10 ** (-9 + 21 * i / n) * 1.0137); const grid = pos ? xs : [...xs.map(x => -x).reverse(), 0, ...xs];
  const out = []; let px = grid[0], pv = f(px);
  for (let i = 1; i < grid.length; i++) {
    const x = grid[i], v = f(x);
    if (isFinite(v) && isFinite(pv) && (v === 0 || (v > 0) !== (pv > 0))) { let a = px, b = x, fa = pv; for (let k = 0; k < 60; k++) { const m = (a + b) / 2, fm = f(m); if (!isFinite(fm)) break; if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } const r = (a + b) / 2; const h = Math.abs(r) * 1e-3 + 1e-12; if (Math.abs(f(r)) <= 1e-6 * (Math.abs(f(r + h)) + Math.abs(f(r - h))) + 1e-300) out.push(r); }
    px = x; pv = v;
  }
  return out;
}
function implies(A, B, pos, tol = 1e-6) { // jede Lösung von A erfüllt B? (true/false/null = nicht entscheidbar)
  const vs = [...new Set([...varsOf(A.l), ...varsOf(A.r)])].filter(v => !(v in CONST)), all = [...new Set([...vs, ...varsOf(B.l), ...varsOf(B.r)])].filter(v => !(v in CONST));
  const holds = (E, env) => { const l = evalNum(E.l, env), r = evalNum(E.r, env); return isFinite(l) && isFinite(r) && Math.abs(l - r) <= tol * (Math.abs(l) + Math.abs(r)) + 1e-9; };
  if (!vs.length) { const env = {}; all.forEach((v, i) => env[v] = 1.3 + i); return holds(A, env) ? holds(B, env) : true; }
  const rand = rnd(4711); let tested = 0;
  for (let i = 0; i < 4 * vs.length && tested < 8; i++) {
    const z = vs[i % vs.length], env = {}; all.forEach(v => env[v] = (pos || rand() < .6 ? 1 : -1) * (0.4 + rand() * 3.1));
    const f = x => { env[z] = x; return evalNum(A.l, env) - evalNum(A.r, env); };
    for (const r of rootsOf(f, pos)) { env[z] = r; if (!holds(A, env)) continue; tested++; if (!holds(B, env)) return false; }
  }
  return tested ? true : null;
}
/** Verhältnis zweier Gleichungen: 'ok' gleichwertig · 'mehr' die neue hat zusätzliche Lösungen · 'teil' ihr fehlen Lösungen ·
    'falsch' · 'unklar'. o.pos: alle Größen sind positiv (Physik). */
export function relate(A, B, o = {}) {
  try {
    const fa = toQ(add([A.l, neg(A.r)]), { base: true }).n, fb = toQ(add([B.l, neg(B.r)]), { base: true }).n;
    if (pIsZero(fa) && pIsZero(fb)) return 'ok';
    if (fa.size === fb.size && fa.size) {
      const ka = [...fa.keys()].sort(), kb = [...fb.keys()].sort(), ta = fa.get(ka[0]), tb = fb.get(kb[0]);
      const ratio = pOf(rDiv(ta.c, tb.c), mMul(ta.m, tb.m.map(x => [x[0], -x[1]])));
      if (pIsZero(pAdd(fa, pNeg(pMul(fb, ratio))))) return 'ok';
    }
  } catch (e) { }
  const pos = !!o.pos || hasUnits(A.l) || hasUnits(A.r) || hasUnits(B.l) || hasUnits(B.r);
  let rounded = pos; for (const x of [A.l, A.r, B.l, B.r]) walk(x, n => { if (n.t === 'n' && (n.ap || decPlaces(rAbs(n.r)) >= 2)) rounded = true; });
  const tol = o.tol || (rounded ? 3e-3 : 1e-6), ab = implies(A, B, pos, tol), ba = implies(B, A, pos, tol);
  if (ab === null && ba === null) return 'unklar';
  if (ab !== false && ba !== false) return 'ok';
  if (ab === true && ba === false) return 'mehr';
  if (ba === true && ab === false) return 'teil';
  return 'falsch';
}

/* ================= Umformungen ================= */
export const EQ = (l, r) => ({ l, r });
const other = s => (s === 'l' ? 'r' : 'l');
/** Operation auf beiden Seiten (noch nicht vereinfacht). op: '+', '-', '*', ':', 'sq', 'sqrt' */
/** x : t – steht x schon als Bruch da, kommt t in den Nenner (a/b : t = a/(b·t)); so sieht man gleich, was sich weghebt */
const divInto = (x, t) => (x.t === '/' && !x.inl ? frac(clone(x.n), mul([clone(x.d), clone(t)])) : x.t === 'neg' && x.x.t === '/' && !x.x.inl ? neg(frac(clone(x.x.n), mul([clone(x.x.d), clone(t)]))) : frac(x, clone(t)));
export function applyOp(eq, op, t, vorne) { // vorne: Faktor davor schreiben (2·a statt a·2)
  const f = x => (op === '+' ? add([x, clone(t)]) : op === '-' ? add([x, neg(clone(t))]) : op === '*' ? (vorne ? mul([clone(t), x]) : mul([x, clone(t)])) : op === ':' ? divInto(x, t) : op === 'sq' ? pow(x, N(2)) : sqrt(x));
  return EQ(f(eq.l), f(eq.r));
}
export const opNote = (op, t) => (op === 'sq' ? '| ²' : op === 'sqrt' ? '| √' : '| ' + ({ '+': '+ ', '-': '− ', '*': '· ', ':': ': ' })[op] + toText(t, true));
/** Was lässt sich mit dem Knoten am Pfad (auf Seite s) über das Gleichheitszeichen bringen?
    → { kind: 'add' | 'mul' | 'div', term, rest } oder { err } */
export function moveInfo(eq, s, path) {
  const side = eq[s]; if (!path.length) return side.t === 'n' && rIsZero(side.r) ? { err: 'Hier steht schon 0.' } : { kind: 'add', term: side, rest: N(0) };
  if (side.t === '+') { if (path.length === 1) return { kind: 'add', term: side.a[path[0]], rest: add(side.a.filter((_, i) => i !== path[0])) }; return { err: 'Bring zuerst den ganzen Summanden auf die andere Seite.' }; }
  let core = side, sign = false, p = path.slice(); if (core.t === 'neg') { if (p[0] !== 0) return { err: '' }; core = core.x; sign = true; p.shift(); if (!p.length) return { kind: 'add', term: side, rest: N(0) }; }
  const wrap = x => (sign ? neg(x) : x);
  if (core.t === '*' && p.length === 1) return { kind: 'mul', term: core.a[p[0]], rest: wrap(mul(core.a.filter((_, i) => i !== p[0]))) };
  if (core.t === '/') {
    const inNum = p[0] === 0, part = inNum ? core.n : core.d, q = p.slice(1);
    if (!q.length) return inNum ? (core.n.t === 'n' && rIsOne(core.n.r) ? { err: '' } : { kind: 'mul', term: core.n, rest: wrap(frac(N(1), core.d)) }) : { kind: 'div', term: core.d, rest: wrap(core.n) };
    if (part.t === '*' && q.length === 1) { const rest = mul(part.a.filter((_, i) => i !== q[0])); return inNum ? { kind: 'mul', term: part.a[q[0]], rest: wrap(frac(rest, core.d)) } : { kind: 'div', term: part.a[q[0]], rest: wrap(frac(core.n, rest)) }; }
  }
  return { err: 'Das lässt sich so nicht auf die andere Seite bringen.' };
}
/** Term über das Gleichheitszeichen bringen → { eq, note } oder { err } */
export function moveAcross(eq, s, path) {
  const m = moveInfo(eq, s, path); if (m.err !== undefined) return m; const o = other(s), t = m.term, out = {};
  if (m.kind === 'add') { const minus = t.t !== 'neg' && !(t.t === 'n' && t.r.p < 0n); out[s] = m.rest; out[o] = eq[o].t === 'n' && rIsZero(eq[o].r) ? neg(clone(t)) : add([eq[o], neg(clone(t))]); return { eq: EQ(out.l, out.r), note: '| ' + (minus ? '− ' : '+ ') + toText(minus ? t : neg(t), true) }; }
  if (m.kind === 'mul') { out[s] = m.rest; out[o] = frac(eq[o], clone(t)); return { eq: EQ(out.l, out.r), note: '| : ' + toText(t, true) }; }
  out[s] = m.rest; out[o] = mul([eq[o], clone(t)]); return { eq: EQ(out.l, out.r), note: '| · ' + toText(t, true) };
}
/** ist die Gleichung nach einer Variable aufgelöst (x = Term ohne x)? → Name */
export function solvedFor(eq) { for (const [a, b] of [[eq.l, eq.r], [eq.r, eq.l]]) if (a.t === 'v' && !varsOf(b).includes(a.n)) return a.n; return null; }
export const solvedSide = (eq, name) => (eq.l.t === 'v' && eq.l.n === name ? eq.r : eq.r.t === 'v' && eq.r.n === name ? eq.l : null);
/** steht da ein Ergebnis „x = Zahl Einheit“? → { name, value, unit } */
export function resultOf(eq) {
  const name = solvedFor(eq); if (!name) return null; const side = solvedSide(eq, name); if (varsOf(side).some(v => !(v in CONST))) return null;
  let unit = null, val = side; const strip = x => { if (x.t === 'U') { unit = x; return N(1); } if (x.t === '*') { const u = x.a.find(k => k.t === 'U'); if (u) { unit = u; return mul(x.a.filter(k => k !== u)); } } if (x.t === 'neg') return neg(strip(x.x)); return x; };
  val = strip(side); if (hasUnits(val)) return null; const v = evalNum(val); if (!isFinite(v)) return null;
  return { name, value: v, unit: unit ? unitText(unit.f) : '', exact: val.t === 'n' || (val.t === 'neg' && val.x.t === 'n') };
}
/** Größe in eine andere Einheit umrechnen: Knoten „Zahl · Einheit“ → neuer Knoten */
/** Herleitung einer Umrechnung Schritt für Schritt (für „Umwandlung verfolgen“): Einheiten auflösen, kürzen, Zahlen ausrechnen, in die Zieleinheit.
    → [{ up, dn, note, kind }] – up/dn: Glieder im Zähler/Nenner, { n: Zahl } oder { u: Name, e: Hochzahl }, neu: true (gerade eingesetzt), weg: true (wird gekürzt); null, wenn es nichts herzuleiten gibt */
const DEFS = { N: [1, [['kg', 1], ['m', 1], ['s', -2]]], J: [1, [['N', 1], ['m', 1]]], W: [1, [['J', 1], ['s', -1]]], Pa: [1, [['N', 1], ['m', -2]]], Hz: [1, [['s', -1]]], C: [1, [['A', 1], ['s', 1]]],
  V: [1, [['W', 1], ['A', -1]]], 'Ω': [1, [['V', 1], ['A', -1]]], Wh: [1, [['W', 1], ['h', 1]]], l: [1, [['dm', 3]]],
  km: [1000, [['m', 1]]], dm: [.1, [['m', 1]]], cm: [.01, [['m', 1]]], mm: [.001, [['m', 1]]], 'µm': [1e-6, [['m', 1]]], nm: [1e-9, [['m', 1]]],
  min: [60, [['s', 1]]], h: [3600, [['s', 1]]], d: [86400, [['s', 1]]], ms: [.001, [['s', 1]]], g: [.001, [['kg', 1]]], mg: [1e-6, [['kg', 1]]], t: [1000, [['kg', 1]]],
  kN: [1000, [['N', 1]]], kJ: [1000, [['J', 1]]], MJ: [1e6, [['J', 1]]], kWh: [1000, [['Wh', 1]]], kW: [1000, [['W', 1]]], MW: [1e6, [['W', 1]]], hPa: [100, [['Pa', 1]]], bar: [1e5, [['Pa', 1]]],
  mA: [.001, [['A', 1]]], mV: [.001, [['V', 1]]], kV: [1000, [['V', 1]]], 'kΩ': [1000, [['Ω', 1]]], ml: [.001, [['l', 1]]] };
const TRACE_BASE = new Set(['m', 'kg', 's', 'A', 'K', 'mol']);
const fz = v => String(+(+v).toPrecision(10)).replace('.', ',');
export function unitTrace(value, fromF, toF) {
  if ([...fromF, ...toF].some(([n]) => !UNITS[n] || n === '%' || n === '°')) return null;
  const a = unitBase(fromF), b = unitBase(toF); if (!sameDim(a.b, b.b) || !isFinite(+value)) return null;
  const st = [], clean = L => L.map(x => ({ ...x, neu: false, weg: false })), push = (up, dn, note, kind) => st.push({ up, dn, note, kind });
  let up = [{ n: +value }, ...fromF.filter(x => x[1] > 0).map(([u, e]) => ({ u, e }))], dn = fromF.filter(x => x[1] < 0).map(([u, e]) => ({ u, e: -e }));
  push(clean(up), clean(dn), '', 'start');
  const want = new Set(toF.map(x => x[0]));
  for (let guard = 0; guard < 20; guard++) { // eine Einheit nach der anderen auflösen (die Zieleinheiten bleiben stehen)
    let side = up, i = up.findIndex(x => x.u && DEFS[x.u] && !want.has(x.u)); if (i < 0) { side = dn; i = dn.findIndex(x => x.u && DEFS[x.u] && !want.has(x.u)); } if (i < 0) break;
    const t = side[i], [k, def] = DEFS[t.u], other = side === up ? dn : up, ins = [], insO = [];
    if (k !== 1) for (let j = 0; j < t.e; j++) ins.push({ n: k, neu: true });
    for (const [u2, e2] of def) (e2 > 0 ? ins : insO).push({ u: u2, e: Math.abs(e2) * t.e, neu: true });
    const S2 = clean(side); S2.splice(i, 1, ...ins); const O2 = [...clean(other), ...insO];
    const note = `1 ${t.u} = ${fz(k)} ${unitText(def)}`;
    if (side === up) { up = S2; dn = O2; } else { dn = S2; up = O2; }
    const nf = L => [...L.filter(x => x.n !== undefined), ...L.filter(x => x.n === undefined)]; up = nf(up); dn = nf(dn); // Zahlen vorne: 2·1000·3600 J·s/s
    push(up, dn, note, 'auf');
  }
  // kürzen: gleiche Einheiten zusammenfassen bzw. gegeneinander kürzen
  const cnt = new Map(); [...up, ...dn].forEach(x => x.u && cnt.set(x.u, (cnt.get(x.u) || 0) + 1));
  if ([...cnt.values()].some(c => c > 1)) {
    const mark = L => L.map(x => ({ ...x, neu: false, weg: !!x.u && cnt.get(x.u) > 1 })); push(mark(up), mark(dn), 'kürzen', 'weg');
    const ex = new Map(); up.forEach(x => x.u && ex.set(x.u, (ex.get(x.u) || 0) + x.e)); dn.forEach(x => x.u && ex.set(x.u, (ex.get(x.u) || 0) - x.e));
    const order = [...new Set([...up, ...dn].filter(x => x.u).map(x => x.u))];
    up = [...up.filter(x => !x.u).map(x => ({ ...x })), ...order.filter(u => ex.get(u) > 0).map(u => ({ u, e: ex.get(u), neu: true }))];
    dn = [...dn.filter(x => !x.u).map(x => ({ ...x })), ...order.filter(u => ex.get(u) < 0).map(u => ({ u, e: -ex.get(u), neu: true }))];
    push(clean(up).map((x, j) => ({ ...x, neu: !!x.u && !!up[j].neu })), clean(dn).map((x, j) => ({ ...x, neu: !!x.u && !!dn[j].neu })), 'gekürzt', 'kurz');
  }
  // Zahlen ausrechnen
  const nums = [...up, ...dn].filter(x => x.n !== undefined);
  if (nums.length > 1) { const v = up.filter(x => x.n !== undefined).reduce((p, x) => p * x.n, 1) / dn.filter(x => x.n !== undefined).reduce((p, x) => p * x.n, 1);
    up = [{ n: v, neu: true }, ...clean(up.filter(x => x.u))]; dn = clean(dn.filter(x => x.u)); push(up, dn, 'ausgerechnet', 'zahl'); }
  // in die Zieleinheit
  const curF = [...up.filter(x => x.u).map(x => [x.u, x.e]), ...dn.filter(x => x.u).map(x => [x.u, -x.e])], cur = unitBase(curF), same = unitText(curF) === unitText(toF);
  if (!same) { const f = cur.f / b.f, v = (up.find(x => x.n !== undefined)?.n ?? 1) * f;
    push([{ n: v, neu: true }, ...toF.filter(x => x[1] > 0).map(([u, e]) => ({ u, e, neu: true }))], toF.filter(x => x[1] < 0).map(([u, e]) => ({ u, e: -e, neu: true })),
      Math.abs(f - 1) < 1e-12 ? `1 ${unitText(curF) || '1'} = 1 ${unitText(toF)}` : `1 ${unitText(curF)} = ${fz(f)} ${unitText(toF)}`, 'ziel'); }
  return st.length > 1 ? st : null;
}
export function convert(x, target) {
  const u = parseUnit(target); if (!u) return null; let unit = null; walk(x, n => { if (n.t === 'U') unit = unit || n; }); if (!unit) return null;
  const a = unitBase(unit.f), b = unitBase(u.f); if (!sameDim(a.b, b.b)) return null;
  const val = evalNum(mapTree(x, n => (n.t === 'U' ? N(1) : null))); if (!isFinite(val)) return null;
  return qty(N(rFloat(val * a.f / b.f)), u);
}

/* ================= Text → Baum ================= */
const GREEK = 'αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΦΨΩ';
const NAME = new RegExp(`^(Δ?[A-Za-z${GREEK}])(?:_\\{([^}]+)\\}|_([A-Za-z0-9${GREEK}]+))?`);
/** Text („3x + 5 = 11“, „E_kin = 1/2*m*v^2“, „sqrt(2*h/g)“) → Zeichen-Liste */
export function tokenize(s) {
  const T = []; s = String(s).replace(/\\cdot|·|×/g, '*').replace(/÷/g, ':').replace(/−|–/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/\\sqrt/g, 'sqrt').replace(/\\pi/g, 'π');
  for (let i = 0; i < s.length;) {
    const c = s[i], rest = s.slice(i); let m;
    if (/\s/.test(c)) { i++; continue; }
    if ((m = rest.match(/^\d+(?:[.,]\d+)?/))) { T.push({ k: 'n', v: m[0] }); i += m[0].length; continue; }
    if ((m = rest.match(/^(sqrt|wurzel)/i))) { T.push({ k: 'f', v: 'sqrt' }); i += m[0].length; continue; }
    if ((m = rest.match(NAME))) { T.push({ k: 'v', v: m[1] + (m[2] || m[3] ? '_' + (m[2] || m[3]) : '') }); i += m[0].length; continue; }
    if ('+-*:/^()='.includes(c)) { T.push({ k: 'o', v: c }); i++; continue; }
    throw new Error('Unbekanntes Zeichen: ' + c);
  }
  return T;
}
/** Zeichen-Liste → Term. Zeichen: {k:'n',v} Zahl · {k:'v',v} Variable · {k:'U',f} Einheit · {k:'o',v} + - * : / ^ ( ) · {k:'f',v:'sqrt'} */
export function parseTokens(T) {
  let i = 0; const peek = () => T[i], isO = v => T[i] && T[i].k === 'o' && T[i].v === v;
  const expr = () => { const L = [term()]; while (isO('+') || isO('-')) { const o = T[i++].v, t = term(); L.push(o === '-' ? neg(t) : t); } return add(L); };
  const startsAtom = () => { const t = peek(); return t && (t.k === 'n' || t.k === 'v' || t.k === 'U' || t.k === 'f' || (t.k === 'o' && t.v === '(')); };
  const term = () => {
    if (isO('-')) { i++; return neg(term()); } // „−20x“ ist −(20x), nicht (−20)·x
    let x = unary();
    for (;;) {
      if (isO('*')) { i++; x = mul([x, unary()]); }
      else if (isO('/')) { i++; x = frac(x, unary()); }
      else if (isO(':')) { i++; x = frac(x, unary(), true); }
      else if (startsAtom()) { const prev = T[i - 1], t = peek(); if (prev && prev.k === 'n' && t.k === 'n') throw new Error('Zwischen zwei Zahlen fehlt ein Rechenzeichen'); x = mul([x, power()]); }
      else return x;
    }
  };
  const unary = () => { if (isO('-')) { i++; return neg(unary()); } if (isO('+')) { i++; return unary(); } return power(); };
  const power = () => { const b = atom(); if (isO('^')) { i++; const e = isO('-') ? (i++, neg(atom())) : atom(); return pow(b, e); } return b; };
  const atom = () => {
    const t = T[i++]; if (!t) throw new Error('Hier fehlt noch etwas');
    if (t.k === 'n') { const n = N(rParse(t.v), t.ap); if (T[i] && T[i].k === 'U') { const u = T[i++]; return qty(n, U(u.f.map(x => x.slice()))); } return n; } // „8 s“ gehört zusammen
    if (t.k === 'v') return V(t.v);
    if (t.k === 'U') return U(t.f.map(x => x.slice()));
    if (t.k === 'f') { if (!isO('(')) throw new Error('Nach der Wurzel fehlt die Klammer'); i++; const x = expr(); if (!isO(')')) throw new Error('Eine Klammer ist nicht geschlossen'); i++; return sqrt(x); }
    if (t.k === 'o' && t.v === '(') { const x = expr(); if (!isO(')')) throw new Error('Eine Klammer ist nicht geschlossen'); i++; return x; }
    throw new Error(t.v === ')' ? 'Eine Klammer ist zu viel' : 'Hier fehlt eine Zahl oder Variable');
  };
  if (!T.length) throw new Error('Hier steht noch nichts');
  const x = expr(); if (i < T.length) throw new Error(isO(')') ? 'Eine Klammer ist zu viel' : isO('=') ? 'Nur ein Gleichheitszeichen' : 'Das verstehe ich nicht');
  return x;
}
/** Zeichen-Liste → Gleichung { l, r } (genau ein „=“) oder Term (kein „=“) */
export function parseLine(T) {
  const at = T.findIndex(t => t.k === 'o' && t.v === '='); if (at < 0) return { expr: parseTokens(T) };
  if (T.slice(at + 1).some(t => t.k === 'o' && t.v === '=')) throw new Error('Nur ein Gleichheitszeichen je Zeile');
  return { eq: EQ(parseTokens(T.slice(0, at)), parseTokens(T.slice(at + 1))) };
}
export const parseEq = s => { const r = parseLine(tokenize(s)); if (!r.eq) throw new Error('Das ist keine Gleichung'); return r.eq; };
export const parseExpr = s => parseTokens(tokenize(s));
/** „s = 120 m“, „t = 8,5 s“, „v in km/h“ → { sym, val?, unit? } */
export function parseQuantity(s) {
  s = String(s).trim(); let m = s.match(/^(.+?)\s*=\s*(-?\d+(?:[.,]\d+)?(?:\s*[·*]\s*10\^\(?-?\d+\)?)?)\s*(.*)$/);
  if (m) { const nm = m[1].trim().match(NAME); if (!nm || nm[0] !== m[1].trim()) return null; const num = m[2].replace(/\s*[·*]\s*10\^\(?(-?\d+)\)?/, 'e$1'); const u = m[3].trim() ? parseUnit(m[3]) : null; if (m[3].trim() && !u) return null; return { sym: tokenize(nm[0])[0].v, val: rParse(num), unit: u ? u.f : null }; }
  m = s.match(/^(.+?)(?:\s+in\s+(.+))?$/); const nm = m && m[1].trim().match(NAME); if (!nm || nm[0] !== m[1].trim()) return null;
  const u = m[2] ? parseUnit(m[2]) : null; return { sym: tokenize(nm[0])[0].v, unit: u ? u.f : null };
}
/** Baum → Zeichen-Liste (zum Weiterbearbeiten einer Zeile) */
const decStr = a => { const places = decPlaces(a); if (places < 0 || places > 15) return null; const ip = a.p / a.q; let fr = '', rest = a.p % a.q; for (let i = 0; i < places; i++) { rest *= 10n; fr += (rest / a.q).toString(); rest %= a.q; } return ip.toString() + (fr ? ',' + fr : ''); };
export function toTokens(x, exact) {
  const O = v => ({ k: 'o', v }), par = L => [O('('), ...L, O(')')], prec = n => (n.t === '+' ? 1 : n.t === 'neg' ? 2 : n.t === '*' || n.t === '/' ? 3 : 5);
  const toTokens_ = n => toTokens(n, exact), sub = (n, min) => ((n.t === 'n' && n.r.p < 0n ? 2 : prec(n)) < min ? par(toTokens_(n)) : toTokens_(n));
  switch (x.t) {
    case 'n': { if (x.r.p < 0n) return [O('-'), ...toTokens_(N(rNeg(x.r), x.ap))]; const d = decStr(x.r), s = exact ? d : x.ap || (d && d.length > 9) || !d ? (+rNum(x.r).toPrecision(4)).toString().replace('.', ',') : d; if (exact && x.ap && s) return [{ k: 'n', v: s, ap: 1 }];
      return s && /^[\d,]+$/.test(s) ? [{ k: 'n', v: s }] : par([{ k: 'n', v: String(x.r.p) }, O('/'), { k: 'n', v: String(x.r.q) }]); }
    case 'v': return [{ k: 'v', v: x.n }];
    case 'U': return [{ k: 'U', f: x.f.map(f => f.slice()) }];
    case '+': return x.a.flatMap((k, i) => (k.t === 'neg' ? [O('-'), ...sub(k.x, 2)] : [...(i ? [O('+')] : []), ...sub(k, 2)]));
    case 'neg': return [O('-'), ...sub(x.x, 3)];
    case '*': return x.a.flatMap((k, i) => { const L = isQ(k) ? toTokens_(k) : sub(k, k.t === '/' ? 4 : 3), prev = x.a[i - 1]; const needDot = i && !(k.t === 'U') && (L[0].k === 'n' || (prev && lastIsLetter(prev) && L[0].k !== 'o')); return [...(needDot ? [O('*')] : []), ...L]; });
    case '/': return [...sub(x.n, 3), O(x.inl ? ':' : '/'), ...sub(x.d, 4)];
    case '^': return [...sub(x.b, 5), O('^'), ...((x.e.t === 'n' && x.e.r.p >= 0n) || x.e.t === 'v' ? toTokens_(x.e) : par(toTokens_(x.e)))];
    case 'sqrt': return [{ k: 'f', v: 'sqrt' }, ...par(toTokens_(x.x))];
  }
  return [];
}
/** Gleichung/Term ↔ kurzer Text für den gespeicherten Stand (exakt) */
export const toSrc = x => toTokens(x, true).map(t => (t.k === 'n' ? t.v + (t.ap ? '~' : '') : t.k === 'U' ? '[' + unitText(t.f) + ']' : t.k === 'f' ? 'sqrt' : t.v)).join(' ');
export const eqSrc = eq => toSrc(eq.l) + ' = ' + toSrc(eq.r);
export const srcTokens = s => String(s).split(' ').filter(Boolean).map(w => (/^\d/.test(w) ? { k: 'n', v: w.replace('~', ''), ...(w.endsWith('~') ? { ap: 1 } : {}) } : w[0] === '[' ? { k: 'U', f: (parseUnit(w.slice(1, -1)) || U([])).f } : w === 'sqrt' ? { k: 'f', v: 'sqrt' } : w.length === 1 && '+-*:/^()='.includes(w) ? { k: 'o', v: w } : { k: 'v', v: w }));
export const fromSrc = s => parseLine(srcTokens(s));
const lastIsLetter = n => n.t === 'v' || n.t === '^' || n.t === 'sqrt' || (n.t === '*' && lastIsLetter(n.a[n.a.length - 1])) || n.t === '+' || n.t === '/';

/* ================= Darstellung ================= */
/** Zahl als Text mit Komma; nicht abbrechende Brüche gerundet (4 geltende Ziffern) */
export function numText(r, o = {}) {
  const neg_ = r.p < 0n, a = rAbs(r), places = decPlaces(a); let s;
  const x = rNum(a);
  if (x !== 0 && (x >= 1e7 || x < 1e-4)) { const e = Math.floor(Math.log10(x)), mant = x / 10 ** e; s = (+mant.toPrecision(4)).toString().replace('.', ',') + '·10^' + e; }
  else if (places >= 0 && places <= 6 && !o.ap) { const ip = a.p / a.q; let fr = ''; let rest = a.p % a.q; for (let i = 0; i < places; i++) { rest *= 10n; fr += (rest / a.q).toString(); rest %= a.q; } s = ip.toString() + (fr ? ',' + fr : ''); }
  else if (o.ap || o.dec) s = (+x.toPrecision(4)).toString().replace('.', ',');
  else if (places >= 0) s = (+x.toPrecision(8)).toString().replace('.', ',');
  else s = a.p + '/' + a.q;
  return (neg_ ? '−' : '') + s;
}
const prec = n => (n.t === '+' ? 1 : n.t === 'neg' ? 2 : n.t === '*' ? 3 : n.t === '/' ? (n.inl ? 3 : 6) : n.t === 'n' && n.r.p < 0n ? 2 : 6);
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nameHtml = n => { const [b, sub] = n.split('_'); return `<i>${escH(b)}</i>${sub ? `<sub>${escH(sub)}</sub>` : ''}`; };
const numHtml = s => s.replace(/·10\^(-?\d+)/, (_, e) => `·10<sup>${e.replace('-', '−')}</sup>`);
/** Baum → HTML. Jeder Knoten ist ein <span class="rw-n" data-p="Pfad">; pre: Pfad-Vorsatz (z. B. „l“ für die linke Seite) */
export function toHtml(x, pre = '', o = {}) {
  const dec = o.dec;
  const go = (n, p, min) => {
    let h; const kid = (k, i, m) => go(k, p + '.' + i, m);
    switch (n.t) {
      case 'n': h = numHtml(numText(n.r, { ap: n.ap, dec })); break;
      case 'v': h = nameHtml(n.n); break;
      case 'U': h = `<span class="rw-u">${escH(unitText(n.f))}</span>`; break;
      case '+': h = n.a.map((k, i) => (k.t === 'neg' ? `<span class="rw-o">${i ? ' − ' : '−'}</span>${go(k.x, p + '.' + i + '.0', 2).replace('class="rw-n', `class="rw-n" data-neg="1" data-pp="${p}.${i}`)}` : (i ? '<span class="rw-o"> + </span>' : '') + kid(k, i, 2))).join(''); break;
      case 'neg': h = '<span class="rw-o">−</span>' + kid(n.x, 0, 3); break;
      case '*': h = n.a.map((k, i) => { const prev = n.a[i - 1], dot = i && k.t !== 'U' && !(prev.t === 'n' && (k.t === 'v' || k.t === 'sqrt' || (k.t === '^' && k.b.t === 'v') || k.t === '+')) && !(prev.t === '+' && k.t === '+'); return (dot ? '<span class="rw-o">·</span>' : k.t === 'U' ? ' ' : '') + kid(k, i, isQ(k) ? 0 : k.t === '/' && !k.inl ? 3 : 4); }).join(''); break;
      case '/': h = n.inl ? kid(n.n, 0, 4) + '<span class="rw-o"> : </span>' + kid(n.d, 1, 4) : `<span class="rw-f"><span class="rw-fn">${kid(n.n, 0, 0)}</span><span class="rw-fd">${kid(n.d, 1, 0)}</span></span>`; break;
      case '^': h = go(n.b, p + '.0', n.b.t === 'v' || (n.b.t === 'n' && n.b.r.p >= 0n) || n.b.t === 'sqrt' ? 0 : 7) + `<sup>${kid(n.e, 1, 0)}</sup>`; break;
      case 'sqrt': h = `<span class="rw-q">√<span class="rw-qi">${kid(n.x, 0, 0)}</span></span>`; break;
    }
    if (prec(n) < min) h = '(' + h + ')';
    return `<span class="rw-n" data-p="${p}">${h}</span>`;
  };
  return go(x, pre, 0);
}
export const eqHtml = (eq, o = {}) => { const dec = o.dec ?? (hasUnits(eq.l) || hasUnits(eq.r)); return `<span class="rw-s" data-s="l">${toHtml(eq.l, 'l', { dec })}</span><span class="rw-eq"> = </span><span class="rw-s" data-s="r">${toHtml(eq.r, 'r', { dec })}</span>`; };
/** Baum → einfacher Text (für Vermerke und die Lehrersicht) */
export function toText(x, top) {
  const go = (n, min) => {
    let s;
    switch (n.t) {
      case 'n': s = numText(n.r, { ap: n.ap, dec: true }); break;
      case 'v': s = n.n.replace('_', ''); break;
      case 'U': s = unitText(n.f); break;
      case '+': s = n.a.map((k, i) => (k.t === 'neg' ? (i ? ' − ' : '−') + go(k.x, 2) : (i ? ' + ' : '') + go(k, 2))).join(''); break;
      case 'neg': s = '−' + go(n.x, 3); break;
      case '*': s = n.a.map((k, i) => { const prev = n.a[i - 1]; return (i ? (k.t === 'U' ? ' ' : prev.t === 'n' && k.t !== 'n' && k.t !== '/' && !isQ(k) ? '' : '·') : '') + go(k, isQ(k) ? 0 : 4); }).join(''); break;
      case '/': s = go(n.n, 3) + (n.inl ? ' : ' : '/') + go(n.d, 5); break;
      case '^': s = go(n.b, 6) + (n.e.t === 'n' && n.e.r.q === 1n && n.e.r.p === 2n ? '²' : n.e.t === 'n' && n.e.r.p === 3n && n.e.r.q === 1n ? '³' : '^' + go(n.e, 6)); break;
      case 'sqrt': s = '√(' + go(n.x, 0) + ')'; break;
    }
    const pr = n.t === '/' ? 4 : prec(n); return pr < min ? '(' + s + ')' : s;
  };
  return go(x, top ? 0 : 0);
}
export const eqText = eq => toText(eq.l) + ' = ' + toText(eq.r);

/* ================= Formelsammlung ================= */
// [Fach, Jahrgangsstufe von, bis, Name, Formel, Größen]
export const FORMELN = [
  ['Physik', 7, 13, 'Geschwindigkeit', 'v = s/t', 'v Geschwindigkeit, s Strecke, t Zeit'],
  ['Physik', 7, 13, 'Dichte', 'ρ = m/V', 'ρ Dichte, m Masse, V Volumen'],
  ['Physik', 7, 13, 'Gewichtskraft', 'F_G = m*g', 'F_G Gewichtskraft, m Masse, g Ortsfaktor'],
  ['Physik', 7, 13, 'Hookesches Gesetz', 'F = D*s', 'F Kraft, D Federhärte, s Dehnung'],
  ['Physik', 8, 13, 'Beschleunigung', 'a = Δv/Δt', 'a Beschleunigung, Δv Geschwindigkeitsänderung, Δt Zeitspanne'],
  ['Physik', 8, 13, 'Newton: Kraft', 'F = m*a', 'F Kraft, m Masse, a Beschleunigung'],
  ['Physik', 8, 13, 'Kraftstoß', 'F*Δt = m*Δv', 'F Kraft, Δt Zeitspanne, m Masse, Δv Geschwindigkeitsänderung'],
  ['Physik', 8, 13, 'Arbeit', 'W = F*s', 'W Arbeit, F Kraft, s Weg'],
  ['Physik', 8, 13, 'Höhenenergie', 'E_pot = m*g*h', 'E_pot Höhenenergie, m Masse, g Ortsfaktor, h Höhe'],
  ['Physik', 8, 13, 'Bewegungsenergie', 'E_kin = 1/2*m*v^2', 'E_kin Bewegungsenergie, m Masse, v Geschwindigkeit'],
  ['Physik', 8, 13, 'Leistung', 'P = W/t', 'P Leistung, W Arbeit, t Zeit'],
  ['Physik', 8, 13, 'Wirkungsgrad', 'η = E_nutz/E_zu', 'η Wirkungsgrad, E_nutz genutzte Energie, E_zu zugeführte Energie'],
  ['Physik', 8, 13, 'Druck', 'p = F/A', 'p Druck, F Kraft, A Fläche'],
  ['Physik', 8, 13, 'Widerstand', 'R = U/I', 'R Widerstand, U Spannung, I Stromstärke'],
  ['Physik', 8, 13, 'Elektrische Leistung', 'P = U*I', 'P Leistung, U Spannung, I Stromstärke'],
  ['Physik', 8, 13, 'Elektrische Energie', 'E = P*t', 'E Energie, P Leistung, t Zeit'],
  ['Physik', 9, 13, 'Bewegung mit konstanter Beschleunigung', 's = 1/2*a*t^2', 's Strecke, a Beschleunigung, t Zeit'],
  ['Physik', 9, 13, 'Geschwindigkeit bei Beschleunigung', 'v = a*t', 'v Geschwindigkeit, a Beschleunigung, t Zeit'],
  ['Physik', 9, 13, 'Innere Energie', 'ΔE = c*m*ΔT', 'ΔE Energieänderung, c spezifische Wärmekapazität, m Masse, ΔT Temperaturänderung'],
  ['Physik', 10, 13, 'Wellen', 'c = λ*f', 'c Ausbreitungsgeschwindigkeit, λ Wellenlänge, f Frequenz'],
  ['Physik', 10, 13, 'Periodendauer', 'T = 1/f', 'T Periodendauer, f Frequenz'],
  ['Physik', 10, 13, 'Kreisbewegung', 'v = 2*π*r/T', 'v Bahngeschwindigkeit, r Radius, T Umlaufdauer'],
  ['Physik', 10, 13, 'Zentripetalkraft', 'F_Z = m*v^2/r', 'F_Z Zentripetalkraft, m Masse, v Geschwindigkeit, r Radius'],
  ['Mathematik', 5, 13, 'Rechteck: Fläche', 'A = a*b', 'A Flächeninhalt, a Länge, b Breite'],
  ['Mathematik', 5, 13, 'Rechteck: Umfang', 'U = 2*a + 2*b', 'U Umfang, a Länge, b Breite'],
  ['Mathematik', 5, 13, 'Quader: Volumen', 'V = a*b*c', 'V Volumen, a Länge, b Breite, c Höhe'],
  ['Mathematik', 6, 13, 'Dreieck: Fläche', 'A = 1/2*g*h', 'A Flächeninhalt, g Grundseite, h Höhe'],
  ['Mathematik', 6, 13, 'Prozentrechnung', 'W = p*G', 'W Prozentwert, p Prozentsatz, G Grundwert'],
  ['Mathematik', 7, 13, 'Trapez: Fläche', 'A = 1/2*(a + c)*h', 'A Flächeninhalt, a und c parallele Seiten, h Höhe'],
  ['Mathematik', 7, 13, 'Prisma: Volumen', 'V = G*h', 'V Volumen, G Grundfläche, h Höhe'],
  ['Mathematik', 8, 13, 'Kreis: Umfang', 'U = 2*π*r', 'U Umfang, r Radius'],
  ['Mathematik', 8, 13, 'Kreis: Fläche', 'A = π*r^2', 'A Flächeninhalt, r Radius'],
  ['Mathematik', 8, 13, 'Lineare Funktion', 'y = m*x + t', 'y Funktionswert, m Steigung, t y-Achsenabschnitt'],
  ['Mathematik', 9, 13, 'Satz des Pythagoras', 'a^2 + b^2 = c^2', 'a und b Katheten, c Hypotenuse'],
  ['Mathematik', 9, 13, 'Zylinder: Volumen', 'V = π*r^2*h', 'V Volumen, r Radius, h Höhe'],
  ['Mathematik', 10, 13, 'Kugel: Volumen', 'V = 4/3*π*r^3', 'V Volumen, r Radius'],
  ['Chemie', 8, 13, 'Stoffmenge', 'n = m/M', 'n Stoffmenge, m Masse, M molare Masse'],
  ['Chemie', 9, 13, 'Konzentration', 'c = n/V', 'c Stoffmengenkonzentration, n Stoffmenge, V Volumen'],
].map(([fach, von, bis, name, f, gr]) => ({ fach, von, bis, name, f, gr }));
export const KONSTANTEN = [['g', '9,81', 'N/kg', 'Ortsfaktor'], ['π', '3,1416', '', 'Kreiszahl']];
export const MINT = /mathe|physik|chemie|informatik|natur|technik|nut\b|biologie/i;
/** Formeln der Sammlung für Fach und Jahrgangsstufe (ohne Angabe: alle des Fachs bzw. alle) */
export function formelnFuer(fach, jg) { const f = String(fach || '').toLowerCase(), j = parseInt(jg, 10) || 0; const L = FORMELN.filter(x => (!j || (j >= x.von && j <= x.bis))); const mine = L.filter(x => f.includes(x.fach.toLowerCase().slice(0, 5))); return mine.length ? [...mine, ...L.filter(x => !mine.includes(x))] : L; }

/* ================= Terme: Brüche zerlegen, wegheben, kürzen, erweitern (Werkstatt „+ Term“) =================
   Ein Bruch wird als Faktorliste für Zähler und Nenner gesehen: { sg, n: [Knoten], d: [Knoten] }; x^k (k ≤ 6) zählt als k-mal x. */
const isIntN = x => x && x.t === 'n' && x.r.q === 1n;
const facList = x => {
  if (x.t === '*' && !x.q) return x.a.flatMap(facList);
  if (x.t === '^' && x.b.t === 'v' && isIntN(x.e) && x.e.r.p > 1n && x.e.r.p <= 6n) return Array.from({ length: Number(x.e.r.p) }, () => V(x.b.n));
  if (isIntN(x) && x.r.p === 1n) return [];
  return [x];
};
/** Bruch → Faktoransicht (null, wenn der Term kein einzelner Bruch ist) */
export function fracView(x) {
  let sg = 1; while (x.t === 'neg') { sg = -sg; x = x.x; }
  if (x.t !== '/') return null;
  return { sg, n: facList(x.n), d: facList(x.d) };
}
/** Faktoransicht → Baum (Zahlen zuerst bleibt der Reihenfolge des Schülers überlassen) */
export function fracBuild(v) {
  const side = L => (L.length ? mul(L.map(clone)) : N(1));
  const x = v.d.length ? frac(side(v.n), side(v.d)) : side(v.n);
  return v.sg < 0 ? neg(x) : x;
}
export const facKey = x => toSrc(x);
const bigOf = x => (isIntN(x) ? x.r.p : null);
/** Primfaktoren einer natürlichen Zahl (bis 10^9) */
export function primes(n) { n = BigInt(n); const L = []; if (n < 2n) return L; for (let p = 2n; p * p <= n; p += p === 2n ? 1n : 2n) { while (n % p === 0n) { L.push(p); n /= p; } if (L.length > 40) break; } if (n > 1n) L.push(n); return L; }
/** Zerlegungen a · b einer Zahl (2 ≤ a ≤ b) */
export function splits(n) { n = BigInt(n); const L = []; for (let a = 2n; a * a <= n && L.length < 8; a++) if (n % a === 0n) L.push([a, n / a]); return L; }
export const isComposite = x => { const p = bigOf(x); return p != null && p > 3n && primes(p).length > 1; };
const cloneV = v => ({ sg: v.sg, n: v.n.map(clone), d: v.d.map(clone) });
/** Zahl an Stelle i (Seite 'n'/'d') durch Faktoren ersetzen: parts = Liste natürlicher Zahlen mit Produkt = Zahl */
export function splitAt(v, side, i, parts) {
  const p = bigOf(v[side][i]); if (p == null) throw new Error('Nur Zahlen lassen sich zerlegen.');
  if (parts.reduce((a, b) => a * BigInt(b), 1n) !== (p < 0n ? -p : p)) throw new Error('Das ergibt nicht ' + p + '.');
  const o = cloneV(v); o[side].splice(i, 1, ...parts.map((q, k) => N(k === 0 && p < 0n ? -BigInt(q) : BigInt(q)))); return o;
}
/** Faktor i im Zähler gegen Faktor j im Nenner wegheben (müssen gleich sein) */
export const canCancel = (v, i, j) => !!v.n[i] && !!v.d[j] && facKey(v.n[i]) === facKey(v.d[j]);
export function cancelPairs(v, xn = [], xd = []) { // noch mögliche Paare (ohne schon durchgestrichene)
  const out = [], usedD = new Set(xd); for (let i = 0; i < v.n.length; i++) { if (xn.includes(i)) continue; const j = v.d.findIndex((f, k) => !usedD.has(k) && facKey(f) === facKey(v.n[i])); if (j >= 0) { out.push([i, j]); usedD.add(j); } } return out;
}
export const dropAt = (v, xn, xd) => ({ sg: v.sg, n: v.n.filter((_, i) => !xn.includes(i)).map(clone), d: v.d.filter((_, i) => !xd.includes(i)).map(clone) });
const coefOf = L => L.reduce((a, f) => (isIntN(f) ? a * f.r.p : a), 1n);
const restOf = L => L.filter(f => !isIntN(f));
const withCoef = (c, L) => (c === 1n && L.length ? L : [N(c), ...L]);
/** Zahlen je Seite zu einer Zahl zusammenfassen */
export const tidy = v => ({ sg: v.sg, n: withCoef(coefOf(v.n), restOf(v.n).map(clone)), d: withCoef(coefOf(v.d), restOf(v.d).map(clone)) });
/** mit k kürzen (Zahlenanteil von Zähler und Nenner muss durch k teilbar sein) */
export function reduceBy(v, k) {
  k = BigInt(k); if (k < 2n) throw new Error('Kürze mit einer Zahl ab 2.');
  const cn = coefOf(v.n), cd = coefOf(v.d);
  if (cn % k !== 0n || cd % k !== 0n) throw new Error(cn % k !== 0n ? `${cn} ist nicht durch ${k} teilbar.` : `${cd} ist nicht durch ${k} teilbar.`);
  return { sg: v.sg, n: withCoef(cn / k, restOf(v.n).map(clone)), d: withCoef(cd / k, restOf(v.d).map(clone)) };
}
/** mit k erweitern */
export function expandBy(v, k) { k = BigInt(k); if (k < 2n) throw new Error('Erweitere mit einer Zahl ab 2.'); return { sg: v.sg, n: withCoef(coefOf(v.n) * k, restOf(v.n).map(clone)), d: withCoef(coefOf(v.d) * k, restOf(v.d).map(clone)) }; }
/** vollständig gekürzt? (Zahlen teilerfremd, kein gemeinsamer Faktor) */
export function isReduced(v) {
  if (!v.d.length) return true; const g = gcd(coefOf(v.n), coefOf(v.d)); if (g > 1n) return false;
  const kn = restOf(v.n).map(facKey), kd = new Set(restOf(v.d).map(facKey)); return !kn.some(k => kd.has(k));
}
/** Zahlenanteil des Nenners (für „erweitern auf …“) */
export const denomCoef = v => (v.d.length ? coefOf(v.d) : 1n);
/** Term-Werkstatt: ein Schritt als Text (für Übersichten) */
export const termChainText = steps => steps.map(s => { try { return toText(parseTokens(srcTokens(s.src))); } catch (e) { return '?'; } }).join(' = ');
export const termOf = src => parseTokens(srcTokens(src));

/* ================= Doppelbrüche: (a/b)/c → a/(b·c), a/(b/c) → (a·c)/b – nichts gekürzt, damit danach gleiche Faktoren sichtbar wegheben ================= */
const isFr = n => n && n.t === '/';
/** steckt ein Bruch im Zähler oder Nenner eines Bruchs (auch als Faktor eines Produkts)? */
export function hasNestedFrac(x) {
  let f = false; const inner = y => isFr(y) || (y.t === '*' && !y.q && y.a.some(isFr)) || (y.t === 'neg' && inner(y.x));
  walk(x, n => { if (isFr(n) && (inner(n.n) || inner(n.d))) f = true; }); return f;
}
/** Doppelbrüche zu einem Bruch zusammenfassen (Summen: je Summand; Minuszeichen bleiben vorne) */
export function flatFrac(x) {
  if (x.t === '+') return add(x.a.map(flatFrac));
  if (x.t === 'neg') return neg(flatFrac(x.x));
  if (!isFr(x) && !(x.t === '*' && !x.q && x.a.some(isFr))) return clone(x);
  let sg = 1;
  const fac = y => {
    if (y.t === 'neg') { sg = -sg; return fac(y.x); }
    if (isFr(y)) { const a = fac(y.n), b = fac(y.d); return { n: [...a.n, ...b.d], d: [...a.d, ...b.n] }; }
    if (y.t === '*' && !y.q) { const r = { n: [], d: [] }; for (const k of y.a) { const q = fac(k); r.n.push(...q.n); r.d.push(...q.d); } return r; }
    if (y.t === 'n' && y.r.q === 1n && y.r.p === 1n) return { n: [], d: [] };
    return { n: [clone(y)], d: [] };
  };
  const r = fac(x), side = L => (L.length ? mul(L) : N(1)), out = r.d.length ? frac(side(r.n), side(r.d)) : side(r.n);
  return sg < 0 ? neg(out) : out;
}
