// pathfinder – Formeln: ein kleiner LaTeX-Teil (Schulmathematik und -physik) → MathML, ohne Bibliotheken und ohne DOM.
// Textformat: $\frac{\Delta s}{\Delta t}$ im Text, $$…$$ als abgesetzte Formel. Im Editor: Knopf „∑“ in der Formatleiste.
// Gespeichert wird <span class="pf-tex" data-tex="…" contenteditable="false"><math>…</math></span>; die MathML wird beim
// Bereinigen immer neu aus data-tex erzeugt (nie aus fremdem HTML übernommen).

const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
const OPS = { cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', equiv: '≡', sim: '∼',
  propto: '∼', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⇔', mapsto: '↦', uparrow: '↑', downarrow: '↓',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', setminus: '∖', perp: '⊥', parallel: '∥', angle: '∠', triangle: '△', circ: '∘',
  cdots: '⋯', ldots: '…', dots: '…', vert: '|', mid: '|', lt: '<', gt: '>', ast: '∗', star: '⋆', forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
  '{': '{', '}': '}', '%': '%', '#': '#', '&': '&', '_': '_', '$': '$', lbrace: '{', rbrace: '}', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉' };
const IDENT = { infty: '∞', emptyset: '∅', varnothing: '∅', partial: '∂', nabla: '∇', hbar: 'ℏ', ell: 'ℓ', degree: '°', prime: '′', aleph: 'ℵ' };
const LARGE = { sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮', bigcup: '⋃', bigcap: '⋂' };
const FUNCS = ['sin', 'cos', 'tan', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'lg', 'exp', 'lim', 'max', 'min', 'sup', 'inf', 'det', 'dim', 'ggT', 'kgV', 'mod'];
const BB = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', P: 'ℙ' };
const SPACE = { ',': '0.17em', ':': '0.22em', ';': '0.28em', ' ': '0.25em', quad: '1em', qquad: '2em', '!': '-0.17em' };
const ACCENT = { vec: '→', overrightarrow: '→', bar: '‾', overline: '‾', hat: '^', widehat: '^', tilde: '~', dot: '˙', ddot: '¨' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** LaTeX → MathML (String). Unbekannte Befehle erscheinen rot, damit man sie sieht. */
export function tex2mml(src, display = false) {
  const s = String(src || '').trim(); let i = 0, idx = 0; // idx > 0: in einem Index/einer Hochzahl – Wörter dort aufrecht (v_{Anfang})
  const peek = () => s[i];
  const skip = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  const cmd = () => { // nach „\“
    i++; if (i >= s.length) return '';
    if (/[a-zA-Z]/.test(s[i])) { let n = ''; while (i < s.length && /[a-zA-Z]/.test(s[i])) n += s[i++]; return n; }
    return s[i++];
  };
  const group = () => { // {…} oder ein einzelnes Atom als Argument
    skip(); if (peek() === '{') { i++; const r = list('}'); i++; return row(r); }
    const a = atom(); return a ?? '<mrow></mrow>';
  };
  const rawArg = () => { skip(); if (peek() !== '{') { return s[i++] || ''; } let d = 0, o = ''; i++; while (i < s.length) { const c = s[i++]; if (c === '{') d++; else if (c === '}') { if (!d) break; d--; } o += c; } return o; };
  const row = a => a.length === 1 ? a[0] : `<mrow>${a.join('')}</mrow>`;
  const mo = (c, extra = '') => `<mo${extra}>${esc(c)}</mo>`;
  function atom() {
    skip(); if (i >= s.length) return null; const c = s[i];
    if (c === '{') { i++; const r = list('}'); i++; return row(r); }
    if (c === '}') return null;
    if (c === '\\') {
      const n = cmd();
      if (n === 'frac' || n === 'dfrac' || n === 'tfrac' || n === 'cfrac') { const a = group(), b = group(); return `<mfrac>${a}${b}</mfrac>`; }
      if (n === 'sqrt') { skip(); if (peek() === '[') { i++; let k = ''; while (i < s.length && s[i] !== ']') k += s[i++]; i++; return `<mroot>${group()}${tex2inner(k)}</mroot>`; } return `<msqrt>${group()}</msqrt>`; }
      if (n === 'text' || n === 'mathrm' || n === 'textrm' || n === 'mbox' || n === 'operatorname') { const t = rawArg(); return n === 'text' || n === 'mbox' || n === 'textrm' ? `<mtext>${esc(t)}</mtext>` : `<mi mathvariant="normal">${esc(t)}</mi>`; }
      if (n === 'mathbf' || n === 'textbf' || n === 'boldsymbol') return `<mrow mathvariant="bold" style="font-weight:bold">${group()}</mrow>`;
      if (n === 'mathbb') { const t = rawArg(); return `<mi mathvariant="normal">${esc([...t].map(x => BB[x] || x).join(''))}</mi>`; }
      if (ACCENT[n]) { const a = group(); return `<mover accent="true">${a}<mo stretchy="${n === 'overline' || n === 'overrightarrow' || n === 'widehat' ? 'true' : 'false'}">${ACCENT[n]}</mo></mover>`; }
      if (n === 'underline') return `<munder>${group()}<mo stretchy="true">_</mo></munder>`;
      if (n === 'left' || n === 'right' || n === 'big' || n === 'Big' || n === 'bigl' || n === 'bigr' || n === 'Bigl' || n === 'Bigr') { skip(); let d = s[i] === '\\' ? cmd() : s[i++]; d = OPS[d] ?? d; return d === '.' ? '' : mo(d, ' stretchy="true"'); }
      if (n in GREEK) return /[A-Z]/.test(n[0]) ? `<mi mathvariant="normal">${GREEK[n]}</mi>` : `<mi>${GREEK[n]}</mi>`;
      if (n in LARGE) return mo(LARGE[n], ' largeop="true"');
      if (n in OPS) return mo(OPS[n]);
      if (n in IDENT) return `<mi mathvariant="normal">${IDENT[n]}</mi>`;
      if (FUNCS.includes(n)) return `<mi mathvariant="normal">${n}</mi><mo>&#x2061;</mo>`;
      if (n in SPACE) return `<mspace width="${SPACE[n]}"></mspace>`;
      if (n === '\\' || n === 'newline') return '<mspace linebreak="newline"></mspace>';
      if (n === 'displaystyle' || n === 'textstyle' || n === 'limits' || n === 'nolimits') return '';
      return `<merror><mtext>\\${esc(n)}</mtext></merror>`;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) { let n = ''; while (i < s.length && (/[0-9.]/.test(s[i]) || (s[i] === ',' && /[0-9]/.test(s[i + 1] || '') && /[0-9]/.test(n.slice(-1))))) n += s[i++]; return `<mn>${esc(n)}</mn>`; }
    if (/\p{L}/u.test(c)) { if (idx && /\p{L}/u.test(s[i + 1] || '')) { let w = ''; while (i < s.length && /\p{L}/u.test(s[i])) w += s[i++]; return `<mi mathvariant="normal">${esc(w)}</mi>`; } i++; return `<mi>${esc(c)}</mi>`; }
    if ((c === '[' && s[i + 1] === '[') || c === '\u27e6') { // Lücke in der Formel: [[…]] (gespeichert als ⟦…⟧) – jede Möglichkeit wird zur Formel $…$
      const op = c === '[' ? 2 : 1, cl = c === '[' ? ']]' : '\u27e7', e = s.indexOf(cl, i + op);
      if (e > 0) { const alts = s.slice(i + op, e).split('|').map(x => x.trim()).filter(Boolean).map(x => /^\$.*\$$/.test(x) ? x : `$${x}$`); i = e + cl.length;
        return `<mtext class="pf-tgap">${esc(`[[${alts.join('|')}]]`)}</mtext>`; }
    }
    i++;
    if (c === "'") return '<mo>′</mo>';
    if (c === '~') return '<mspace width="0.25em"></mspace>';
    if (c === '-') return '<mo>−</mo>';
    if (c === '*') return '<mo>·</mo>';
    if (c === '&') return '';
    return mo(c, /[()[\]|]/.test(c) ? ' stretchy="false"' : '');
  }
  function list(end) {
    const out = [];
    while (i < s.length) {
      skip(); if (s[i] === end) break; if (i >= s.length) break;
      if (s[i] === '^' || s[i] === '_') { // Index/Hochzahl ohne Grundzeichen
        out.push('<mrow></mrow>');
      }
      let a = out.length && (s[i] === '^' || s[i] === '_') ? out.pop() : atom();
      if (a === null) { if (s[i] === '}' && end !== '}') { i++; continue; } break; }
      let sub = null, sup = null;
      for (;;) { skip(); if (s[i] === '_' && sub == null) { i++; idx++; sub = group(); idx--; } else if (s[i] === '^' && sup == null) { i++; idx++; sup = group(); idx--; } else break; }
      const big = /largeop|lim<|max<|min</.test(a), under = /<mi mathvariant="normal">(lim|max|min)<\/mi>/.test(a);
      if (under && (sub || sup)) { const f = a.replace(/<mo>&#x2061;<\/mo>$/, ''); a = `<munder>${f}${sub || '<mrow></mrow>'}</munder><mo>&#x2061;</mo>`; }
      else if (sub && sup) a = big && display ? `<munderover>${a}${sub}${sup}</munderover>` : `<msubsup>${a}${sub}${sup}</msubsup>`;
      else if (sub) a = big && display ? `<munder>${a}${sub}</munder>` : `<msub>${a}${sub}</msub>`;
      else if (sup) a = big && display ? `<mover>${a}${sup}</mover>` : `<msup>${a}${sup}</msup>`;
      out.push(a);
    }
    return out;
  }
  function tex2inner(t) { return tex2mml(t).replace(/^<math[^>]*>|<\/math>$/g, ''); }
  const body = list(null);
  return `<math${display ? ' display="block"' : ''} displaystyle="true"><mrow>${body.join('')}</mrow></math>`; // Brüche auch im Text gut lesbar (wie \dfrac)
}

/** gespeicherte Form einer Formel (im Text, im Editor, im Player) */
/** Lücken in Formeln: im Attribut data-tex als ⟦…⟧ (dort darf kein „[[“ stehen – sonst zählte die Lücke doppelt), im Textformat als [[…]] */
export const texGapIn = t => String(t).replace(/\[\[/g, '\u27e6').replace(/\]\]/g, '\u27e7');
export const texGapOut = t => String(t).replace(/\u27e6/g, '[[').replace(/\u27e7/g, ']]');
export function texSpan(tex, display = false) {
  return `<span class="pf-tex${display ? ' pf-texb' : ''}" data-tex="${esc(texGapIn(tex))}"${display ? ' data-display="1"' : ''} contenteditable="false">${tex2mml(tex, display)}</span>`;
}

/** $…$ und $$…$$ in einem Text finden: ersetzt durch Platzhalter-Funktion f(tex, display) */
export const TEX_RE = /\$\$([^$]+?)\$\$|\$([^\s$](?:[^$\n]*?[^\s$\\])?)\$(?!\d)/g;
export function texReplace(s, f) { return String(s).replace(TEX_RE, (m, b, a) => f(b != null ? b.trim() : a, b != null)); }

/** die gängigsten Befehle für die Knöpfe im Formel-Dialog: [Einfügen, Anzeige, Titel] */
export const TEX_CHIPS = [
  ['\\frac{}{}', 'a⁄b', 'Bruch \\frac{Zähler}{Nenner}'], ['^{}', 'x²', 'Hochzahl ^{…}'], ['_{}', 'xᵢ', 'Index _{…}'], ['\\sqrt{}', '√', 'Wurzel \\sqrt{…}'], ['\\sqrt[3]{}', '∛', 'n-te Wurzel \\sqrt[n]{…}'],
  ['\\cdot ', '·', 'Malpunkt \\cdot'], ['\\times ', '×', 'Kreuz \\times'], ['\\div ', '÷', 'geteilt \\div'], ['\\pm ', '±', 'plus/minus \\pm'], ['\\approx ', '≈', 'ungefähr \\approx'],
  ['\\neq ', '≠', 'ungleich \\neq'], ['\\le ', '≤', 'kleiner gleich \\le'], ['\\ge ', '≥', 'größer gleich \\ge'], ['\\Rightarrow ', '⇒', 'daraus folgt \\Rightarrow'], ['\\to ', '→', 'Pfeil \\to'],
  ['\\Delta ', 'Δ', 'Delta \\Delta'], ['\\alpha ', 'α', '\\alpha'], ['\\beta ', 'β', '\\beta'], ['\\varphi ', 'φ', '\\varphi'], ['\\lambda ', 'λ', '\\lambda'], ['\\rho ', 'ρ', '\\rho'], ['\\pi ', 'π', '\\pi'], ['\\Omega ', 'Ω', '\\Omega'],
  ['\\vec{}', 'v→', 'Vektor \\vec{v}'], ['\\overline{}', 'x̄', 'Strich \\overline{…}'], ['\\text{}', 'Text', 'Wort in der Formel \\text{m/s}'], ['^\\circ', '°', 'Grad ^\\circ'], ['\\infty ', '∞', 'unendlich \\infty'],
  ['\\sum_{i=1}^{n} ', '∑', 'Summe \\sum_{i=1}^{n}'], ['\\int_{a}^{b} ', '∫', 'Integral \\int_{a}^{b}'], ['\\lim_{x \\to \\infty} ', 'lim', 'Grenzwert \\lim_{x \\to \\infty}'], ['\\left( \\right)', '( )', 'große Klammern \\left( … \\right)'],
  ['\\mathbb{R}', 'ℝ', 'Zahlenmenge \\mathbb{R}'], ['\\sin ', 'sin', '\\sin, \\cos, \\tan, \\log, \\ln'],
];

/** Spickzettel neben dem Formel-Dialog: [Gruppe, [[Anzeige-LaTeX, Erklärung, Einfügen?], …], kompakt?]
 *  Jeder Eintrag ist EIN Befehl und wird per Antippen eingefügt (Einfügen: mit leeren { } – die Schreibmarke landet in der ersten Klammer). */
export const TEX_SHEET = [
  ['Grundrechnen', [['a \\cdot b', 'mal (Punkt)', '\\cdot '], ['a \\times b', 'mal (Kreuz)', '\\times '], ['a \\div b', 'geteilt', '\\div '], ['\\frac{a}{b}', 'Bruch', '\\frac{}{}'], ['a \\pm b', 'plus/minus', '\\pm '], ['\\left( \\frac{a}{b} \\right)', 'große Klammern', '\\left( \\right)'], ['\\%', 'Prozent', '\\%']]],
  ['Potenzen & Wurzeln', [['x^{2}', 'Hochzahl', '^{}'], ['x_{1}', 'Index', '_{}'], ['v_{Anfang}', 'Wort-Index', '_{}'], ['\\sqrt{x}', 'Wurzel', '\\sqrt{}'], ['\\sqrt[3]{x}', 'n-te Wurzel', '\\sqrt[3]{}']]],
  ['Vergleichen & Pfeile', [['\\neq', 'ungleich', '\\neq '], ['\\approx', 'ungefähr', '\\approx '], ['\\le', 'kleiner gleich', '\\le '], ['\\ge', 'größer gleich', '\\ge '], ['\\Rightarrow', 'daraus folgt', '\\Rightarrow '], ['\\Leftrightarrow', 'genau dann', '\\Leftrightarrow '], ['\\to', 'Pfeil, gegen', '\\to '], ['\\sim', 'proportional', '\\sim ']]],
  ['Griechisch', ['alpha', 'beta', 'gamma', 'delta', 'Delta', 'varepsilon', 'eta', 'vartheta', 'lambda', 'mu', 'pi', 'rho', 'sigma', 'tau', 'varphi', 'omega', 'Omega', 'Sigma'].map(n => ['\\' + n, '', '\\' + n + ' ']), true],
  ['Physik', [['\\vec{F}', 'Vektor', '\\vec{}'], ['\\Delta t', 'Differenz', '\\Delta '], ['\\text{m/s}', 'Einheit als Text', '\\text{}'], ['30^\\circ', 'Grad', '^\\circ'], ['\\overline{AB}', 'Strecke', '\\overline{}'], ['\\infty', 'unendlich', '\\infty ']]],
  ['Mehr', [['\\sum_{i=1}^{n}', 'Summe', '\\sum_{}^{} '], ['\\int_{a}^{b}', 'Integral', '\\int_{}^{} '], ['\\lim_{x \\to 0}', 'Grenzwert', '\\lim_{} '], ['\\mathbb{R}', 'Zahlenmenge', '\\mathbb{}'], ['\\sin', 'Winkelfunktion', '\\sin '], ['\\cos', '', '\\cos '], ['\\tan', '', '\\tan '], ['\\log', 'Logarithmus', '\\log '], ['\\ln', '', '\\ln ']]],
];
