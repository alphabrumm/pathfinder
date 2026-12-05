// Tests für den Rechenkern: node tools/test-rechenweg.mjs
import * as K from '../core/pfrwcore.js';
let fail = 0, n = 0;
const eq = (name, got, want) => { n++; if (got !== want) { fail++; console.log(`✗ ${name}\n    erhalten: ${got}\n    erwartet: ${want}`); } };
const S = s => K.toText(K.simplify(K.parseExpr(s)));
const E = s => K.parseEq(s);
const U = s => K.parseUnit(s);
const Q = (v, u) => K.qty(K.N(K.rParse(v)), U(u));

// Parsen und Text
eq('parse 1', K.eqText(E('3x + 5 = 11')), '3x + 5 = 11');
eq('parse 2', K.toText(K.parseExpr('E_kin')), 'Ekin');
eq('parse 3', K.eqText(E('v = s/t')), 'v = s/t');
eq('parse 4', K.toText(K.parseExpr('2(x+3)')), '2(x + 3)');
eq('parse 5', K.toText(K.parseExpr('1/2*m*v^2')), '1/2·m·v²');
eq('parse 6', K.toText(K.parseExpr('-x^2')), '−x²');
eq('parse 7', K.toText(K.parseExpr('sqrt(2*h/g)')), '√(2h/g)');
eq('parse Δ', K.eqText(E('a = Δv/Δt')), 'a = Δv/Δt');
let threw = false; try { K.parseExpr('3 +'); } catch (e) { threw = true; } eq('parse Fehler', threw, true);

// Vereinfachen
eq('simp 1', S('3x + 5 - 5'), '3x');
eq('simp 2', S('11 - 5'), '6');
eq('simp 3', S('6/3'), '2');
eq('simp 4', S('3x/3'), 'x');
eq('simp 5', S('2(x+3)'), '2x + 6');
eq('simp 6', S('x + x + 2x'), '4x');
eq('simp 7', S('1/2 + 1/3'), '5/6');
eq('simp 8', S('0,5 + 0,25'), '0,75');
eq('simp 9', S('(x+1)(x-1)'), 'x² − 1');
eq('simp 10', S('s/t*t'), 's');
eq('simp 11', S('x/3 + x/6'), 'x/2');
eq('simp 12', S('sqrt(16)'), '4');
eq('simp 13', S('sqrt(x^2)'), 'x');
eq('simp 14', S('sqrt(8)^2'), '8');
eq('simp 15', S('2^3'), '8');
eq('simp 16', S('x - x'), '0');
eq('simp 17', S('-(x - 3)'), '−x + 3');
eq('simp 18', S('a*b/a'), 'b');

// Einheiten
eq('unit text', K.unitText(U('m/s²').f), 'm/s²');
eq('unit text 2', K.unitText(U('kg*m/s^2').f), 'kg·m/s²');
eq('einheit 1', K.toText(K.simplify(K.frac(Q('120', 'm'), Q('8', 's')))), '15 m/s');
eq('einheit 2', K.toText(K.simplify(K.add([Q('3', 'm'), Q('5', 'm')]))), '8 m');
eq('einheit 3', K.toText(K.simplify(K.mul([Q('2', 'kg'), Q('9,81', 'N/kg')]))), '19,62 N');
eq('einheit 4', K.toText(K.simplify(K.frac(Q('100', 'm'), Q('7', 's')))), '14,29 m/s');
eq('umrechnen 1', K.toText(K.convert(Q('15', 'm/s'), 'km/h')), '54 km/h');
eq('umrechnen 2', K.toText(K.convert(Q('2,5', 'km'), 'm')), '2500 m');
eq('umrechnen falsch', K.convert(Q('2,5', 'km'), 's'), null);
eq('gleich m/s km/h', K.sameExpr(Q('15', 'm/s'), Q('54', 'km/h')), true);
eq('gleich N', K.sameExpr(Q('1', 'N'), Q('1', 'kg*m/s^2')), true);
eq('ungleich', K.sameExpr(Q('15', 'm/s'), Q('15', 'km/h')), false);
eq('unitsLike', K.unitsLike(U('m/s').f).join(','), 'm/s,km/h');

// Gleichungen vergleichen
const rel = (a, b, o) => K.relate(E(a), E(b), o);
eq('rel 1', rel('3x + 5 = 11', '3x = 6'), 'ok');
eq('rel 2', rel('3x = 6', 'x = 2'), 'ok');
eq('rel 3', rel('3x = 6', 'x = 3'), 'falsch');
eq('rel 4', rel('v = s/t', 's = v*t'), 'ok');
eq('rel 5', rel('v = s/t', 't = s/v'), 'ok');
eq('rel 6', rel('v = s/t', 't = v/s'), 'falsch');
eq('rel 7', rel('E = 1/2*m*v^2', 'v = sqrt(2*E/m)', { pos: true }), 'ok');
eq('rel 8', rel('x^2 = 9', 'x = 3'), 'teil');
eq('rel 9', rel('x^2 = 9', 'x = 3', { pos: true }), 'ok');
eq('rel 10', rel('x = 3', 'x^2 = 9'), 'mehr');
eq('rel 11', rel('2(x + 3) = 10', '2x + 6 = 10'), 'ok');
eq('rel 12', rel('x/2 + 1 = 4', 'x + 2 = 8'), 'ok');
eq('rel 13', rel('a^2 + b^2 = c^2', 'c = sqrt(a^2 + b^2)', { pos: true }), 'ok');
eq('rel 14', rel('3x + 5 = 11', '3x + 5 = 11'), 'ok');
eq('rel 15', rel('3x + 5 = 11', '3x = 16'), 'falsch');
eq('rel Einheit', K.relate(K.EQ(K.V('v'), K.frac(Q('120', 'm'), Q('8', 's'))), K.EQ(K.V('v'), Q('15', 'm/s'))), 'ok');
eq('rel Einheit km/h', K.relate(K.EQ(K.V('v'), Q('15', 'm/s')), K.EQ(K.V('v'), Q('54', 'km/h'))), 'ok');
eq('rel Einheit falsch', K.relate(K.EQ(K.V('v'), Q('15', 'm/s')), K.EQ(K.V('v'), Q('15', 's'))), 'falsch');

// Umformungen
const mv = (s, side, path) => { const r = K.moveAcross(E(s), side, path); return r.err !== undefined ? 'ERR ' + r.err : K.eqText(r.eq) + '  ' + r.note; };
eq('move 1', mv('3x + 5 = 11', 'l', [1]), '3x = 11 − 5  | − 5');
eq('move 2', mv('3x = 6', 'l', [0]), 'x = 6/3  | : 3');
eq('move 3', mv('v = s/t', 'r', [1]), 'v·t = s  | · t');
eq('move 4', mv('3x - 5 = 11', 'l', [1]), '3x = 11 + 5  | + 5');
eq('move 5', mv('2x + 3 = 11', 'l', [0, 0]), 'ERR Bring zuerst den ganzen Summanden auf die andere Seite.');
eq('move 6', mv('v·t = s', 'l', [0]), 't = s/v  | : v');
eq('move 7', mv('x = 5', 'l', []), '0 = 5 − x  | − x');
eq('move 8', mv('E = 1/2*m*v^2', 'r', [1]), 'E/m = 1/2·v²  | : m');
eq('op 1', K.eqText(K.applyOp(E('3x + 5 = 11'), '-', K.N(5))), '3x + 5 − 5 = 11 − 5');
eq('op 2', K.eqText(K.applyOp(E('3x = 6'), ':', K.N(3))), '3x/3 = 6/3');
eq('op 3', K.eqText(K.applyOp(E('x + 1 = 4'), '*', K.N(2))), '(x + 1)·2 = 4·2');
eq('op vorne 1', K.eqText(K.applyOp(E('a = b*c'), '*', K.N(2), true)), '2a = 2b·c');
eq('op vorne 2', K.eqText(K.applyOp(E('x + 1 = 4'), '*', K.N(2), true)), '2(x + 1) = 2·4');
eq('op vorne 3', K.eqText(K.applyOp(E('E = 1/2*m*v^2'), '*', K.N(2), true)), '2E = 2·1/2·m·v²');
eq('op note', K.opNote(':', K.N(3)), '| : 3');
eq('subst', K.eqText({ l: K.V('v'), r: K.substitute(K.parseExpr('s/t'), 's', Q('120', 'm')) }), 'v = 120 m/t');
eq('solvedFor', K.solvedFor(E('v = s/t')), 'v');
eq('solvedFor none', K.solvedFor(E('v*t = s*v')), null);
const res = K.resultOf(K.EQ(K.V('v'), Q('15', 'm/s'))); eq('result', res && `${res.name} ${res.value} ${res.unit}`, 'v 15 m/s');
eq('result none', K.resultOf(E('v = s/t')), null);

// Zeichen-Liste hin und zurück
for (const s of ['3x + 5 = 11', 'v = s/t', 'E_kin = 1/2*m*v^2', 'x = (a + b)/(c - d)', 'c = sqrt(a^2 + b^2)', '2(x + 3) - 4 = -x']) {
  const e = E(s), back = K.parseLine([...K.toTokens(e.l), { k: 'o', v: '=' }, ...K.toTokens(e.r)]).eq; eq('tokens ' + s, K.eqText(back), K.eqText(e));
}
const tk = K.toTokens(K.frac(Q('120', 'm'), Q('8', 's'))); eq('tokens Einheit', K.toText(K.parseTokens(tk)), '120 m/(8 s)');

eq('Wurzel Term', K.toText(K.simplify(K.parseExpr('sqrt(E/(m*v^2))'), { approx: true })), '√(E/m)/v');
eq('Wurzel halb', K.toText(K.simplify(K.parseExpr('sqrt(2*E/m)'), { approx: true })), '√(2E/m)');
eq('Größe bindet', K.toText(K.parseTokens([{ k: 'n', v: '120' }, { k: 'U', f: [['m', 1]] }, { k: 'o', v: '/' }, { k: 'n', v: '8' }, { k: 'U', f: [['s', 1]] }])), '120 m/(8 s)');
eq('rel groß', K.relate(K.EQ(K.V('v'), Q('15', 'm/s')), K.EQ(K.V('v'), Q('12015', 'm/s'))), 'falsch');
eq('rel groß ok', K.relate(K.EQ(K.V('s'), Q('2,5', 'km')), K.EQ(K.V('s'), Q('2500', 'm'))), 'ok');
eq('rel klein', K.relate(E('x = 0,000002'), E('1000000x = 2')), 'ok');
eq('rel quadratisch', rel('x^2 - 5x + 6 = 0', '(x - 2)(x - 3) = 0'), 'ok');
eq('rel quadratisch teil', rel('x^2 - 5x + 6 = 0', 'x = 2'), 'teil');
{ const e = K.EQ(Q('84', 'cm²'), K.substitute(K.parseExpr('a*b'), 'b', Q('7', 'cm'))); eq('Größe bleibt', K.eqText(e), '84 cm² = a·7 cm');
  const m = K.moveAcross(e, 'r', [1]); eq('Größe ziehen', K.eqText(m.eq) + '  ' + m.note, '84 cm²/(7 cm) = a  | : 7 cm'); eq('Größe rechnen', K.toText(K.simplify(m.eq.l)), '12 cm');
  eq('Größe src', K.eqText(K.fromSrc(K.eqSrc(e)).eq), '84 cm² = a·7 cm'); }
// Kurztext für den Stand
for (const s of ['3x + 5 = 11', 'x = (a + b)/(c - d)', 'c = sqrt(a^2 + b^2)', 'x/3 = -0,5', 'x = 2^(-1)']) { const e = E(s); eq('src ' + s, K.eqText(K.fromSrc(K.eqSrc(e)).eq), K.eqText(e)); }
{ const e = K.EQ(K.V('v'), K.frac(Q('100', 'm'), Q('7', 's'))), s = K.EQ(K.V('v'), K.simplify(e.r)); eq('src Einheit', K.eqSrc(e), 'v = 100 [m] / ( 7 [s] )'); eq('src exakt', K.relate(e, K.fromSrc(K.eqSrc(s)).eq), 'ok');
  eq('gerundet ok', K.relate(e, K.EQ(K.V('v'), Q('14,29', 'm/s'))), 'ok'); eq('gerundet falsch', K.relate(e, K.EQ(K.V('v'), Q('14,9', 'm/s'))), 'falsch'); }
{ const w = K.simplify(K.parseExpr('sqrt(2*9,81*5)'), { approx: true }); eq('Wurzel ungefähr', K.toText(w), '9,905'); eq('Wurzel src', K.toText(K.fromSrc(K.toSrc(w)).expr), '9,905'); }
// Speichern
const packed = JSON.stringify(K.pack(E('x/3 = 0,5'))); eq('pack', K.eqText(K.unpack(JSON.parse(packed))), 'x/3 = 0,5');
// Größen
const q1 = K.parseQuantity('s = 120 m'); eq('Größe 1', q1 && `${q1.sym} ${K.rNum(q1.val)} ${K.unitText(q1.unit)}`, 's 120 m');
const q2 = K.parseQuantity('v in km/h'); eq('Größe 2', q2 && `${q2.sym} ${K.unitText(q2.unit)}`, 'v km/h');
const q3 = K.parseQuantity('E_kin = 2,5 kJ'); eq('Größe 3', q3 && q3.sym, 'E_kin');
eq('Größe 4', K.parseQuantity('t')?.sym, 't');
// Sammlung: jede Formel lässt sich lesen
for (const f of K.FORMELN) { try { K.parseEq(f.f); n++; } catch (e) { fail++; console.log('✗ Formel ' + f.f + ': ' + e.message); } }
eq('Sammlung Physik 8', K.formelnFuer('Physik', 8)[0].fach, 'Physik');
// HTML
eq('html', K.toHtml(K.parseExpr('3x'), 'l').replace(/<[^>]+>/g, ''), '3x');
eq('html Bruch', /rw-f/.test(K.eqHtml(E('v = s/t'))), true);

// Umwandlung verfolgen (Herleitung der Einheit)
const TR = (v, a, b) => { const T = K.unitTrace(v, U(a).f, U(b).f); if (!T) return 'null'; const f = L => L.map(x => x.n !== undefined ? String(+x.n.toPrecision(8)) : x.u + (x.e > 1 ? '^' + x.e : '')).join('·'); const z = T[T.length - 1]; return T.length + ': ' + f(z.up) + (z.dn.length ? '/' + f(z.dn) : ''); };
eq('trace N·s/kg', TR(2, 'N*s/kg', 'm/s'), '4: 2·m/s');
eq('trace km/h', TR(18, 'km/h', 'm/s'), '4: 5·m/s');
eq('trace m/s→km/h', TR(5, 'm/s', 'km/h'), '2: 18·km/h');
eq('trace g', TR(500, 'g', 'kg'), '3: 0.5·kg');
eq('trace Notiz', K.unitTrace(2, U('N*s/kg').f, U('m/s').f)[1].note, '1 N = 1 kg·m/s²');

// Terme: zerlegen, wegheben, kürzen, erweitern
{ const FV = s => K.fracView(K.parseExpr(s)), FT = v => K.toText(K.fracBuild(v));
  let v = K.splitAt(K.splitAt(FV('12/18'), 'n', 0, K.primes(12)), 'd', 0, K.primes(18));
  eq('term zerlegt', FT(v), '2·2·3/(2·3·3)');
  const v2 = K.fracView(K.termOf(K.toSrc(K.fracBuild(v)))); eq('term Quelle stabil', v2.n.length + '/' + v2.d.length, '3/3');
  const P = K.cancelPairs(v2); eq('term Paare', JSON.stringify(P), '[[0,0],[2,1]]');
  const r = K.dropAt(v2, P.map(x => x[0]), P.map(x => x[1])); eq('term weggehoben', FT(r), '2/3'); eq('term gekürzt?', K.isReduced(r), true);
  eq('term nicht gekürzt', K.isReduced(FV('6/4')), false);
  eq('term kürzen mit', FT(K.reduceBy(FV('12/18'), 6)), '2/3');
  let thr = ''; try { K.reduceBy(FV('12/18'), 4); } catch (e) { thr = e.message; } eq('term kürzen falsch', thr, '18 ist nicht durch 4 teilbar.');
  eq('term erweitern', FT(K.expandBy(FV('2/3'), 4)), '8/12');
  eq('term Variablen', K.isReduced(FV('6x^2/(9x*y)')), false);
  eq('term Variablen gleich', K.canCancel(FV('6x^2/(9x*y)'), 1, 1), true);
  eq('term zusammenfassen', FT(K.tidy(FV('2*3/(2*2)'))), '6/4');
  eq('term Zerlegungen', K.splits(36).map(x => x.join('·')).join(' '), '2·18 3·12 4·9 6·6');
  eq('term zusammengesetzt', K.isComposite(K.N(9)) + '/' + K.isComposite(K.N(7)), 'true/false');
  eq('term Nenner', String(K.denomCoef(FV('8/12'))), '12');
  eq('term Kette', K.termChainText([{ src: '12 / 18' }, { src: '2 / 3' }]), '12/18 = 2/3'); }
{ const F = s => K.toText(K.flatFrac(K.parseExpr(s)));
  eq('Doppelbruch 1', F('((F*Δt)/5)/Δt/Δt'), 'F·Δt/(5Δt·Δt)'); eq('Doppelbruch 2', F('a/(b/c)'), 'a·c/b');
  eq('Doppelbruch erkannt', K.hasNestedFrac(K.parseExpr('(a/b)/c')) + '/' + K.hasNestedFrac(K.parseExpr('a/b')), 'true/false'); }
console.log(fail ? `${fail} von ${n} Tests fehlgeschlagen` : `Alle ${n} Tests bestanden`);
process.exit(fail ? 1 : 0);
