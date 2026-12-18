/* pathfinder – „Rechenweg“: Werkzeug zum Dokumentieren von Rechenwegen an Rechenaufgaben.
   Gegeben/Gesucht als Chips, Formeln (aus der Aufgabe und aus der Sammlung), darunter der Rechenweg als Zeilenfolge.
   Jede Zeile entsteht aus einer früheren: Term über das Gleichheitszeichen ziehen, Operation auf beiden Seiten,
   koppeln (Kugel auf Kugel), antippen und zusammenfassen, Werte einsetzen – oder (Führung „frei“) selbst schreiben; die App prüft dann nur.
   Zwei Darstellungen: schwebendes Fenster und geteilte Ansicht neben dem Lernpfad.
   Aufruf: openRechenweg({ dock, theme, view, guide, title, text, cfg, state, readonly, feedback, onChange, onResult, onClose, where })
   where(): { cover: true } = geteilte Ansicht legt sich über den ganzen dock-Bereich (daneben ist eine App offen); sonst { side: 'links'|'rechts' } (Standard rechts) */
/*<rw-kern>*/ // Rechenkern laden: neben dieser Datei (mit derselben Versionsangabe) – im exportierten Lernpfad aus der Datei selbst
const K = await import(globalThis.__pfRwCore || new URL('pfrwcore.js' + (new URL(import.meta.url).search || ''), import.meta.url).href);
export const core = K; /*</rw-kern>*/

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const uid = () => Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const P = {
  x: '<path d="M6 6l12 12M18 6 6 18"/>', min: '<path d="M5 18h14"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  pen: '<path d="m15 4 5 5-11 11H4v-5z"/>', pin: '<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3z"/><path d="M12 14v6"/>', win: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="11" y="10" width="8" height="7" rx="1" fill="currentColor" fill-opacity=".3"/>',
  split: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>', book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  waage: '<path d="M12 3.5v16.5M8 20h8M4.5 7h15"/><circle cx="12" cy="3.5" r="1.1" fill="currentColor" stroke="none"/><path d="M4.5 7 2 13m2.5-6L7 13M19.5 7 17 13m2.5-6L22 13"/><path d="M1.8 13h5.4a2.7 2.2 0 0 1-5.4 0zM16.8 13h5.4a2.7 2.2 0 0 1-5.4 0z"/>',
  bookatom: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><circle cx="12.3" cy="8.6" r="1" fill="currentColor" stroke="none"/><ellipse cx="12.3" cy="8.6" rx="4.3" ry="1.7" stroke-width="1.3"/><ellipse cx="12.3" cy="8.6" rx="4.3" ry="1.7" stroke-width="1.3" transform="rotate(60 12.3 8.6)"/><ellipse cx="12.3" cy="8.6" rx="4.3" ry="1.7" stroke-width="1.3" transform="rotate(-60 12.3 8.6)"/>',
  stil: '<path d="M12 3l2.2 5.3L20 9l-4.3 3.8L17 19l-5-3-5 3 1.3-6.2L4 9l5.8-.7z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2.5 12 2.5 12s3.5 7 9.5 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  turtle: '<path d="M3.5 15.5c0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8z"/><path d="M20.5 13.5h1a1.7 1.7 0 0 0 0-3.4h-.6"/><path d="M6.5 15.5v2.5M17.5 15.5v2.5"/><path d="M8.5 9.2l2 6.3M15.5 9.2l-2 6.3"/><path d="M3.5 15.5l-1.5 1.5"/>',
  runner: '<circle cx="15" cy="4.5" r="1.9"/><path d="M14 8.5l-3.2 4.3 3 2.4-1.3 5.8"/><path d="M14 8.5l2.8 3.2 3.2-.9"/><path d="M14 8.5L9.6 9.6 7.4 12.6"/><path d="M10.8 12.8L7.6 16.4 4 16.4"/>',
  hare: '<path d="M4 18.5c0-3.6 3-6.5 7-6.5h2.6c2.8 0 5 1.6 5.6 4l1.8.5-.4 2z"/><path d="M14.6 12l-1.4-7.6c1.8.2 3 2.2 3 4.4"/><path d="M17.2 12.6l1.6-6.8c1.5.6 1.8 2.6.9 4.8"/><circle cx="18.2" cy="14.6" r=".6" fill="currentColor"/><path d="M4 18.5l-1.6-.6"/>', unlink: '<rect x="2" y="14.25" width="10" height="5.5" rx="2.75" transform="rotate(-45 7 17)"/><rect x="12" y="4.25" width="10" height="5.5" rx="2.75" transform="rotate(-45 17 7)"/><path d="M9.8 9.8 8.3 8.3M14.2 14.2l1.5 1.5"/>', warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v5M12 17.5v.5"/>', swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>', back: '<path d="M21 6H9l-6 6 6 6h12zM17 9l-6 6M11 9l6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>', sum: '<path d="M6 8h12M6 16h12"/><path d="m9 12 3-2v4z" fill="currentColor"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h4M8 16h2M12 16h4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', grip: '<circle cx="9" cy="7" r="1.3" fill="currentColor"/><circle cx="15" cy="7" r="1.3" fill="currentColor"/><circle cx="9" cy="12" r="1.3" fill="currentColor"/><circle cx="15" cy="12" r="1.3" fill="currentColor"/><circle cx="9" cy="17" r="1.3" fill="currentColor"/><circle cx="15" cy="17" r="1.3" fill="currentColor"/>',
  size: '<path d="M20 10v10H10M20 20 9 9"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', unit: '<path d="M4 17h16M4 17V9M8 17v-4M12 17V9M16 17v-4M20 17V9"/>',
};
const ic = n => `<svg class="rw-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

export const RW_CSS = `
.rw { --rbg: #f6f5fb; --rcard: #fff; --rink: #1f2233; --rink2: #646a82; --rline: #d8dbe8; --racc: #4f46e5; --rgood: #15803d; --rbad: #b91c1c; --rwarn: #b45309;
  position: fixed; z-index: 900; display: flex; flex-direction: column; background: var(--rbg); color: var(--rink); font: 16px/1.4 -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; box-sizing: border-box; overflow: hidden; }
.rw *, .rw *::before { box-sizing: border-box; }
.rw [hidden] { display: none !important; }
.rw button { font: inherit; color: inherit; }
.rw-fenster { border-radius: 16px; border: 1.5px solid var(--rline); box-shadow: 0 14px 50px rgba(15, 18, 50, .32); }
.rw-geteilt { border-left: 2px solid var(--rline); }
.rw-voll { position: absolute; inset: 0; z-index: auto; }
.rw-geteilt.rw-links { border-left: 0; border-right: 2px solid var(--rline); } .rw-geteilt.rw-cover { border-left: 0; }
.rw-geteilt.rw-unten { border-left: 0; border-top: 2px solid var(--rline); box-shadow: 0 -6px 24px rgba(15, 18, 50, .14); }
.rw-ic { width: 22px; height: 22px; flex: none; }
.rw-hd { display: flex; align-items: center; gap: 4px; padding: 4px 6px 4px 10px; background: var(--racc); color: #fff; flex: none; touch-action: none; }
.rw-fenster .rw-hd { cursor: move; }
.rw-spds { display: inline-flex; gap: 2px; padding: 2px; margin-right: 6px; border-radius: 999px; background: rgba(255,255,255,.16); }
.rw .rw-sp { width: 34px; height: 30px; padding: 0; border: 0; border-radius: 999px; background: transparent; color: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; opacity: .75; }
.rw .rw-sp .rw-ic { width: 20px; height: 20px; } .rw .rw-sp[aria-pressed="true"] { background: #fff; color: var(--racc); opacity: 1; }
/* Vorschau „Schritt für Schritt“ (🐢): pulsierender Knopf, jeder Druck zeigt den nächsten Auflösungsschritt */
.rw-prev .rw-step { flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 14px; border-radius: 999px; border: 0; background: #f59e0b; color: #2b2300; font: inherit; font-weight: 800; font-size: 15px; cursor: pointer; animation: rwstep 1.3s ease-in-out infinite; }
.rw-prev .rw-step .rw-ic { width: 16px; height: 16px; } .rw-prev .rw-step.ok { background: #16a34a; color: #fff; }
@keyframes rwstep { 0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, .55); transform: scale(1); } 50% { box-shadow: 0 0 0 8px rgba(245, 158, 11, 0); transform: scale(1.05); } }
@media (prefers-reduced-motion: reduce) { .rw-prev .rw-step { animation: none; } }
.rw-hd b { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; }
.rw-hb { width: 44px; height: 40px; border: 0; border-radius: 10px; background: transparent; color: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.rw-hb:hover { background: rgba(255,255,255,.18); }
.rw-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 8px 10px 14px; }
.rw-sec { margin-bottom: 8px; }
.rw-lab { font-size: 11.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--rink2); margin: 0 0 3px; }
.rw-chips { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; padding: 8px 8px 0 0; }
.rw-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 38px; padding: 2px 10px; border-radius: 999px; border: 1.5px solid var(--rline); background: var(--rcard); cursor: pointer; font-size: 15.5px; white-space: nowrap; }
.rw-gg.one { grid-template-columns: 1fr; }
.rw .rw-ul.rw-xmark { background: transparent !important; border: 2.5px solid; border-radius: 8px; pointer-events: none; }
.rw-xq { text-align: center; margin: 2px 0 10px; } .rw-xch { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.rw-xc { justify-content: center; min-height: 64px; } .rw-xc.no { opacity: .5; border-color: var(--rbad); text-decoration: line-through; }
.rw-xwhy { min-height: 20px; margin-top: 8px; font-size: 14px; color: var(--rbad); }
.rw .rw-b.cancel { position: relative; margin-left: 12px; background: color-mix(in srgb, #f43f5e 13%, var(--rcard)); border-color: color-mix(in srgb, #f43f5e 38%, var(--rline)); color: color-mix(in srgb, #be123c 70%, var(--rink)); }
.rw .rw-b.both { background: color-mix(in srgb, #22c55e 13%, var(--rcard)); border-color: color-mix(in srgb, #16a34a 38%, var(--rline)); color: color-mix(in srgb, #15803d 70%, var(--rink)); }
.rw .rw-b.cancel::before { content: ''; position: absolute; left: -9px; top: 18%; bottom: 18%; width: 1.5px; border-radius: 1px; background: var(--rline); pointer-events: none; }
.rw-chip.fo.pinned { position: relative; padding-left: 8px; background: color-mix(in srgb, #fde68a 40%, var(--rcard)); }
.rw-pinn { position: absolute; left: 50%; top: -11px; transform: translateX(-50%) rotate(18deg); color: #dc2626; display: inline-flex; pointer-events: none; } .rw-pinn .rw-ic { width: 17px; height: 17px; fill: #ef4444; stroke: #7f1d1d; stroke-width: 1.6; }
.rw-pinpop { animation: rwpinpop calc(.45s * var(--rwsp, 1)) ease-out; } @keyframes rwpinpop { 0% { transform: translateY(-14px) scale(1.12) rotate(-4deg); opacity: .3; } 70% { transform: translateY(2px) rotate(1deg); } 100% { transform: none; opacity: 1; } }

.rw-ldel { color: var(--rink2); } .rw-ldel .rw-ic { width: 16px; height: 16px; }
.rw-shint { font-size: 13px; color: var(--rink2); margin: 0 2px 6px; }
.rw-fv { display: inline-flex; align-items: center; gap: 9px; margin-left: 8px; } .rw-fv > span { position: relative; font: italic 600 14px "Times New Roman", Times, serif; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; border: 1.2px solid var(--rline); color: var(--rink2); }
.rw-fv > span :is(span, i, b) { border: 0 !important; background: none !important; padding: 0; margin: 0; } /* Symbol selbst ohne eigenen Rahmen */
.rw-fv > span.g { border: 1.2px solid #0e7490; color: #0e7490; background: color-mix(in srgb, #0e7490 12%, transparent); } .rw-fv > span.s { border: 1.2px dashed #b45309; color: #b45309; background: color-mix(in srgb, #b45309 12%, transparent); margin-left: 6px; }
.rw-fv > span.g::after, .rw-fv > span.s::after { position: absolute; top: -6px; right: -6px; width: 12px; height: 12px; border-radius: 50%; font: 700 9px/12px system-ui, sans-serif; text-align: center; color: #fff; font-style: normal; }
.rw-fv > span.g::after { content: "✓"; background: #16a34a; } .rw-fv > span.s::after { content: "?"; background: #b45309; }
.rw-chip.fo.fit { border-color: var(--rgood); box-shadow: 0 0 0 2px color-mix(in srgb, var(--rgood) 35%, transparent); }
.rw-chip.geg { border-color: #0e7490; } .rw-chip.ges { border-color: #b45309; border-style: dashed; } .rw-chip.fo { border-radius: 10px; }
.rw-chip.add { border-style: dashed; color: var(--rink2); padding: 2px 9px; } .rw-chip.sug { border-style: dotted; color: var(--rink2); font-size: 14px; min-height: 32px; }
.rw-chip { position: relative; } /* Entfernen: weißes Minus im zart grauen Kreis rechts oben (kein „x“, das wie eine Variable aussieht) */
.rw .rw-chip .del { position: absolute; top: -9px; right: -9px; width: 22px; height: 22px; padding: 0; border-radius: 50%; border: 2px solid var(--rcard); background: #a3a8b8; box-shadow: 0 1px 3px rgba(0,0,0,.18); cursor: pointer; z-index: 2; }
.rw .rw-chip .del::before { content: ''; position: absolute; left: 50%; top: 50%; width: 10px; height: 2.5px; border-radius: 2px; background: #fff; transform: translate(-50%, -50%); }
.rw .rw-chip .del::after { content: ''; position: absolute; inset: -11px; } /* größere Trefferfläche */

.rw-gg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } @container (max-width: 380px) { .rw-gg { grid-template-columns: 1fr; } }
.rw-typing .rw-fo, .rw-typing .rw-gesbox, .rw-typing .rw-chip.add, .rw-typing .rw-chip.sug, .rw-typing .rw-chip .del { display: none; } .rw-typing .rw-gg { grid-template-columns: 1fr; }
.rw-lines { display: flex; flex-direction: column; gap: 4px; }
.rw-line { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 12px; border: 2px solid transparent; background: var(--rcard); cursor: pointer; min-height: 46px; }
.rw-line.act { border-color: var(--racc); cursor: default; display: block; position: relative; padding: 4px 8px 6px; }
.rw-ah { display: flex; align-items: center; gap: 6px; min-height: 30px; font-size: 13px; color: var(--rink2); }
.rw-ah .note { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; } .rw-ah .sp { flex: 1; }
.rw-ah .st { display: inline-flex; } .rw-ah .st.ok { color: var(--rgood); } .rw-ah .st.falsch { color: var(--rbad); } .rw-ah .st.teil, .rw-ah .st.mehr, .rw-ah .st.unklar { color: var(--rwarn); } .rw-ah .st .rw-ic { width: 18px; height: 18px; }
.rw-zm { display: inline-flex; align-items: center; gap: 2px; flex: none; }
.rw .rw-zb { min-width: 36px; height: 32px; padding: 0 7px; border-radius: 9px; border: 1.5px solid var(--rline); background: var(--rbg); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font: 700 17px -apple-system, system-ui, sans-serif; color: var(--rink); }
.rw .rw-zb[data-z="sticks"] { font-size: 13px; padding: 0 9px; }
.rw .rw-zb.on { background: var(--racc); border-color: var(--racc); color: var(--rcard); } .rw-zb .rw-ic { width: 18px; height: 18px; }
.rw-zp { font-size: 12.5px; font-weight: 700; color: var(--rink2); min-width: 42px; text-align: center; }
.rw-stage { position: relative; }
/* ----- Rechenwaage ----- */
.rw-waage .rw-prev { display: none !important; } /* keine Vorschau: die Rechnung fällt direkt in beide Schalen */
.rw-waage .rw-line.act .rw-stage { padding-top: 52px; }
.rw-waage .rw-line.act .rw-stage > .rw-eqn { display: flex; align-items: flex-end; justify-content: space-around; gap: 12px; position: relative; z-index: 1; overflow: visible; padding-bottom: 14px; }
.rw-waage .rw-line.act .rw-stage > .rw-eqn > .rw-s { position: relative; padding: 0 14px 8px; text-shadow: 0 0 3px var(--rcard), 0 0 3px var(--rcard), 0 0 6px var(--rcard); } /* Fäden laufen hinter der Schrift */
.rw-waage .rw-line.act .rw-stage > .rw-eqn > .rw-s::after { content: ""; position: absolute; left: -12px; right: -12px; bottom: -14px; height: 26px; border: 3px solid var(--racc); border-top: 0; border-radius: 0 0 50% 50% / 0 0 100% 100%; background: color-mix(in srgb, var(--racc) 12%, transparent); z-index: -1; }
.rw-waage .rw-line.act .rw-stage > .rw-eqn > .rw-eq { align-self: center; padding: 0 6px; border-radius: 999px; background: var(--rcard); }
.rw-scale { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: 0; }
.rw-scale line { stroke: var(--rink2); stroke-width: 1.5; stroke-linecap: round; } .rw-scale .beam { stroke: var(--racc); stroke-width: 5; } .rw-scale .pil { stroke: var(--rink2); stroke-width: 4; opacity: .55; }
.rw-scale .needle { stroke: var(--racc); stroke-width: 2.5; } .rw-scale .piv { fill: var(--rcard); stroke: var(--racc); stroke-width: 3; } .rw-scale .foot { fill: var(--rink2); opacity: .4; }
.rw-scale .str { transform-box: view-box; }
.rw-settle > .rw-eqn > .rw-s { animation: rwsettle calc(1.5s * var(--rwsp, 1)) ease-in-out calc(.55s * var(--rwsp, 1)) both; }
.rw-settle .rw-scale .str line:nth-child(n) { animation: rwsettlestr calc(1.5s * var(--rwsp, 1)) ease-in-out calc(.55s * var(--rwsp, 1)) both; }
@keyframes rwsettle { 0%, 100% { transform: none; } 22% { transform: translateY(9px); } 48% { transform: translateY(-3px); } 72% { transform: translateY(2px); } }
@keyframes rwsettlestr { 0%, 100% { transform: none; } 22% { transform: translateY(4px); } 48% { transform: translateY(-1.5px); } 72% { transform: translateY(1px); } }
.rw .rw-wb[aria-pressed="true"] { background: #fff; color: var(--racc); }
.rw-b.wpulse { animation: rwpulse calc(1.6s * var(--rwsp, 1)) ease-in-out infinite; } @media (prefers-reduced-motion: reduce) { .rw-b.wpulse, .rw-settle > .rw-eqn > .rw-s, .rw-settle .rw-scale line { animation: none; } }
.rw-line.act .rw-eqn { line-height: 1.45; padding: 4px 2px; }
.rw-line.act .why { display: block; }
.rw-stk { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
.rw-ul { position: absolute; height: 4px; border-radius: 2px; opacity: .55; pointer-events: none; }
.rw .rw-gp { position: absolute; transform: translate(-50%, -50%); border-radius: 50%; border: 0; padding: 0 4px; display: flex; align-items: center; justify-content: center; color: #fff; cursor: grab; touch-action: none; opacity: .82;
  font: italic 600 13px/1 "Times New Roman", Times, Georgia, serif; white-space: nowrap; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
.rw .rw-gp.kid { opacity: .78; color: #1c1f2e; } .rw .rw-gp.sel { opacity: 1; box-shadow: 0 0 0 3px #fde68a, 0 2px 8px rgba(0,0,0,.3); } .rw-gp.dragsrc { opacity: .3; }
.rw-line .no { font-size: 12px; color: var(--rink2); font-weight: 700; }
.rw-line .side { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; font-size: 13px; color: var(--rink2); white-space: nowrap; }
.rw-line .side .st { display: inline-flex; } .rw-line .st.ok { color: var(--rgood); } .rw-line .st.falsch { color: var(--rbad); } .rw-line .st.teil, .rw-line .st.mehr, .rw-line .st.unklar { color: var(--rwarn); }
.rw-line .st .rw-ic { width: 18px; height: 18px; }
.rw-line .why { grid-column: 2 / 4; font-size: 13px; color: var(--rwarn); } .rw-line .why.falsch { color: var(--rbad); }
.rw-empty { color: var(--rink2); font-size: 14.5px; padding: 10px 4px; }
.rw-eqn { font: 21px/1.5 "Times New Roman", Times, Georgia, serif; overflow-x: auto; padding: 2px 0; white-space: nowrap; -webkit-overflow-scrolling: touch; }
.rw-line.act.manip .rw-eqn { touch-action: none; }
.rw-eqn i { font-style: italic; } .rw-eqn sub { font-size: .62em; font-style: normal; } .rw-eqn sup { font-size: .7em; }
.rw-u { font: .8em -apple-system, system-ui, "Segoe UI", Arial, sans-serif; }
.rw-f { display: inline-grid; grid-template-rows: 1fr 1fr; vertical-align: middle; text-align: center; margin: 0 2px; } /* gleich hohe Hälften: der Hauptbruchstrich steht immer auf Höhe des „=“ */
.rw-f > .rw-fn { align-self: end; } .rw-f > .rw-fd { align-self: start; }
.rw-fn > .rw-f, .rw-fd > .rw-f, .rw-fn > .rw-n > .rw-f, .rw-fd > .rw-n > .rw-f { font-size: .82em; } /* Bruch im Bruch kleiner – (m/Δt)/Δt ist so klar von m/(Δt/Δt) zu unterscheiden */
.rw-fn { padding: 0 3px 1px; border-bottom: 1.6px solid currentColor; } .rw-fd { padding: 1px 3px 0; }
.rw-q { display: inline-flex; align-items: center; vertical-align: middle; } .rw-qi { display: inline-block; border-top: 1.6px solid currentColor; padding: 1px 2px 0; margin-left: 1px; }
.rw-line.act.manip .rw-n { border-radius: 5px; }
.rw-stage .rw-n, .rw-prev .rw-n { display: inline-block; } /* Kasten umfasst auch Zähler und Nenner (Auswahl, Griffe, gelber Rahmen der Vorschau) */
.rw-n.sel { background: #fde68a; color: #1f2233; box-shadow: 0 0 0 2px #f59e0b; }
.rw-n.dragsrc { opacity: .35; }
.rw-s.drop { background: rgba(79, 70, 229, .16); border-radius: 8px; box-shadow: 0 0 0 2px var(--racc); }
.rw-ghost { position: fixed; z-index: 990; pointer-events: none; padding: 2px 10px; border-radius: 10px; background: #fde68a; color: #1f2233; box-shadow: 0 6px 18px rgba(0,0,0,.3); font: 21px/1.5 "Times New Roman", Times, serif; transform: translate(-50%, -130%); white-space: nowrap; }
.rw-skw { position: fixed; z-index: 990; width: 0; height: 0; pointer-events: none; }
.rw-skw .gq { position: absolute; left: 0; transform: translateX(-50%); padding: 0 8px; border-radius: 10px; background: #fde68a; color: #1f2233; box-shadow: 0 0 0 2px #f59e0b, 0 6px 18px rgba(0,0,0,.3); font-family: "Times New Roman", Times, serif; line-height: 1.4; white-space: nowrap; }
.rw-skw > i { position: absolute; left: -1px; width: 2.5px; border-radius: 2px; }
.rw-skw > b { position: absolute; border-radius: 999px; display: flex; align-items: center; justify-content: center; color: #fff; font: italic 600 13px/1 "Times New Roman", Times, serif; box-shadow: 0 0 0 3px #fde68a, 0 4px 12px rgba(0,0,0,.3); }
.rw-b.op.pulse { background: var(--racc); border-color: var(--racc); color: var(--rcard); animation: rwpulse calc(1.6s * var(--rwsp, 1)) ease-in-out infinite; }
@keyframes rwpulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, .5); transform: scale(1); } 50% { box-shadow: 0 0 0 8px rgba(99, 102, 241, 0); transform: scale(1.06); } }
@media (prefers-reduced-motion: reduce) { .rw-b.op.pulse { animation: none; } }
.rw-hint { flex-basis: 100%; font-size: 13.5px; color: var(--rink2); padding: 0 2px 2px; }
.rw-chipn { min-height: 44px; padding: 0 14px; border-radius: 12px; background: #fde68a; color: #1f2233; box-shadow: 0 0 0 2px #f59e0b; display: inline-flex; align-items: center; font: 20px "Times New Roman", Times, serif; cursor: grab; touch-action: none; }
.rw-prev { margin: 2px 0 6px; padding: 4px 8px; border-radius: 10px; border: 2px dashed #f59e0b; background: rgba(253, 230, 138, .16); display: flex; align-items: center; gap: 8px; min-height: 44px; }
.rw-prev .lab { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: #b45309; flex: none; }
.rw-prev .rw-eqn { flex: 1; min-width: 0; } .rw-prev .off { color: var(--rink2); font-size: 14px; }
.rw-prev .hl { background: #fde68a; color: #1f2233; border-radius: 5px; box-shadow: 0 0 0 2px #f59e0b; } .rw-prev .hlw { box-shadow: 0 0 0 2px rgba(245, 158, 11, .55); border-radius: 6px; }
/* ruhiger als mehrfaches Blinken: einmal aufblitzen, dann einmal langsam pulsieren – gleiche Gesamtdauer wie früher (3 × .42 s) */
.rw-stage .rw-u.facf { animation: rwfacf calc(1.26s * var(--rwsp, 1)) ease-in-out; border-radius: 6px; }
.rw-stage .rw-n.facf { animation: rwfacf calc(1.26s * var(--rwsp, 1)) ease-in-out; border-radius: 6px; }
@keyframes rwfacf { 10% { background: rgba(45, 212, 191, .7); box-shadow: 0 0 0 5px rgba(45, 212, 191, .5); color: #0f3d3a; } 32% { background: rgba(45, 212, 191, .25); box-shadow: 0 0 0 2px rgba(45, 212, 191, .2); color: #0f3d3a; } 66% { background: rgba(45, 212, 191, .55); box-shadow: 0 0 0 4px rgba(45, 212, 191, .4); color: #0f3d3a; } }
.rw-ffly { position: fixed; z-index: 996; pointer-events: none; padding: 0 2px; border-radius: 6px; background: rgba(45, 212, 191, .55); color: #0f3d3a; transition: transform calc(.55s * var(--rwsp, 1)) cubic-bezier(.4, 0, .2, 1), opacity calc(.55s * var(--rwsp, 1)); white-space: nowrap; }
.rw-stage .rw-n.calc { animation: rwcalc1 calc(1.26s * var(--rwsp, 1)) ease-in-out; border-radius: 6px; }
@keyframes rwcalc { 50% { color: #2b2300; background: rgba(253, 230, 138, .9); box-shadow: 0 0 0 4px rgba(253, 230, 138, .55); transform: scale(1.08); } }
@keyframes rwcalc1 { 10% { color: #2b2300; background: rgba(253, 230, 138, .95); box-shadow: 0 0 0 5px rgba(253, 230, 138, .6); transform: scale(1.08); } 32% { color: #2b2300; background: rgba(253, 230, 138, .35); box-shadow: 0 0 0 2px rgba(253, 230, 138, .25); transform: scale(1); } 66% { color: #2b2300; background: rgba(253, 230, 138, .8); box-shadow: 0 0 0 4px rgba(253, 230, 138, .45); transform: scale(1.04); } }
.rw-stage .rw-eqn.calcin { animation: rwcalcin calc(.45s * var(--rwsp, 1)) ease-out; }
.rw-xf { position: fixed; z-index: 60; margin: 0; pointer-events: none; overflow: visible; transform-origin: 0 0; } /* Überblenden: das Ergebnis der Vorschau gleitet in die neue Zeile */
@keyframes rwcalcin { 0% { opacity: .2; filter: blur(3px); } 100% { opacity: 1; filter: none; } }
.rw-dd { position: absolute; z-index: 30; width: 260px; max-height: 330px; overflow: auto; background: var(--rcard); color: var(--rink); border: 1px solid var(--rline); border-radius: 14px; box-shadow: 0 12px 32px rgba(0,0,0,.28); padding: 6px; }
.rw-dd .dh { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--rink2); padding: 4px 8px 6px; display: flex; align-items: center; gap: 8px; }
.rw-dlt { margin-left: auto; min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1.5px solid var(--rline); background: var(--rcard); color: var(--rink); font: inherit; font-size: 13px; font-weight: 700; letter-spacing: 0; text-transform: none; cursor: pointer; }
.rw-dlt[aria-pressed="true"] { background: var(--racc); border-color: var(--racc); color: #fff; } .rw-dd.dl .dsym::before { content: 'Δ'; }
.rw-drop { display: inline-block; animation: rwdrop calc(.95s * var(--rwsp, 1)) cubic-bezier(.3, .7, .4, 1) both; border-radius: 5px; }
.rw-o.rw-drop { white-space: pre; }
@keyframes rwdrop { 0% { opacity: 0; transform: translateY(-1.7em); } 45% { opacity: 1; transform: translateY(0); background: rgba(253, 230, 138, .9); color: #2b2300; } 62% { transform: translateY(-.32em); } 78% { transform: translateY(0); } 88% { transform: translateY(-.08em); } 100% { transform: none; background: transparent; } }
.rw-b.no { animation: rwcalc calc(.45s * var(--rwsp, 1)) 2; }
.rw-chip.geg.open { border-style: dashed; border-color: var(--rwarn); } .rw-chip .q { color: var(--rwarn); font-weight: 700; }
.rw-flr { display: flex; align-items: stretch; border-bottom: 1px solid var(--rline); } .rw-flr .rw-fl { border-bottom: 0; flex: 1; min-width: 0; }
.rw-pin { flex: none; width: 46px; border: 0; background: transparent; color: var(--rink2); cursor: pointer; opacity: .55; } .rw-pin[aria-pressed="true"] { color: var(--racc); opacity: 1; } .rw-pin .rw-ic { width: 20px; height: 20px; }
.rw .rw-ddi { display: flex; align-items: baseline; gap: 8px; width: 100%; min-height: 44px; padding: 6px 10px; border: 0; border-radius: 10px; background: transparent; color: inherit; text-align: left; cursor: pointer; font: 15px -apple-system, system-ui, sans-serif; }
.rw .rw-ddi:hover, .rw .rw-ddi:active { background: var(--rsoft, rgba(99,102,241,.1)); } .rw .rw-ddi small { margin-left: auto; color: var(--rink2); font-size: 12px; } .rw .rw-ddi.done { opacity: .4; } .rw .rw-ddi.more { color: var(--racc); font-weight: 600; }
.rw-ddn { padding: 8px 10px; color: var(--rink2); font-size: 14px; }
.rw-kb.pad { position: absolute; z-index: 25; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(340px, 94%); border-radius: 20px; padding: 12px 12px 10px; box-shadow: 0 16px 44px rgba(10, 12, 40, .35); border: 1px solid var(--rline); background: var(--rcard); }
.rw-kb.pad .rw-keys { grid-template-columns: repeat(4, 1fr); gap: 8px; }
.rw-kb.flt { position: absolute; z-index: 25; right: 10px; width: min(300px, calc(100% - 20px)); border-radius: 18px; padding: 10px 10px 8px; border: 1px solid var(--rline); background: var(--rcard); box-shadow: 0 14px 40px rgba(10, 12, 40, .32); animation: rwkbin calc(.22s * var(--rwsp, 1)) ease-out; } /* kompaktes Pad: schwebt rechts unten an der Zeile */
.rw-kb.flt .rw-keys { grid-template-columns: repeat(5, 1fr); gap: 6px; } .rw-kb.flt .rw-k { min-height: 44px; border-radius: 12px; font-size: 18px; } .rw-kb.flt .rw-k.sm { font-size: 13.5px; }
.rw-vg { display: contents; }
.rw-kb.flt .rw-vars { flex-direction: column; align-items: stretch; overflow: visible; gap: 6px; } .rw-kb.flt .rw-vg { display: flex; flex-wrap: wrap; gap: 4px; } /* schwebend: Größen oben, Strich, Einheiten darunter */
.rw-kb.flt .rw-vsep { width: auto; height: 2px; margin: 0 2px; align-self: stretch; } .rw-kb.flt .rw-in { min-height: 40px; font-size: 18px; } .rw-kb.flt .rw-pv { min-height: 0; margin: 2px; } .rw-kb.flt .rw-kq { font-size: 13px; }
.rw-kbh { position: relative; display: flex; align-items: center; gap: 8px; margin: -6px -4px 6px; padding: 14px 2px 2px 8px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.rw-kbh .q { flex: 1; min-width: 0; font-size: 13px; color: var(--rink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rw-kbh::before { content: ''; position: absolute; top: 4px; left: 50%; width: 40px; height: 5px; margin-left: -20px; border-radius: 3px; background: var(--rline); } /* Griff: immer mittig über der Kopfzeile */
.rw-kbh .rw-kx { flex: none; width: 36px; height: 36px; border-radius: 50%; border: 0; background: transparent; color: var(--rink2); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.rw-kbh .rw-kx:hover { background: var(--rbg); } .rw-kb.drag .rw-kbh { cursor: grabbing; } .rw-kb.drag { animation: none; }
.rw-k.w5 { grid-column: span 5; }
.rw-ph { display: inline-block; min-width: .7em; text-align: center; color: var(--racc); font-weight: 700; animation: rwph calc(1.1s * var(--rwsp, 1)) ease-in-out infinite; } .rw-ph2 { color: var(--rink2); opacity: .55; font-size: .85em; }
@keyframes rwph { 50% { opacity: .2; transform: scale(.85); } }
.rw-kb.up { animation: rwkbup calc(.28s * var(--rwsp, 1)) ease-out; }
@keyframes rwkbin { from { opacity: 0; transform: translateY(10px) scale(.96); } }
@keyframes rwkbup { from { opacity: .3; transform: translateY(28px); } }
.rw-kb.pad .rw-k { min-height: 48px; border-radius: 14px; font-size: 19px; }
.rw-kb.pad .rw-k.w2 { grid-column: span 2; }
.rw-kb.pad .rw-kq { font-size: 15px; }
.rw-prev .rw-n.calc { animation: rwcalc1 calc(.84s * var(--rwsp, 1)) ease-in-out; border-radius: 6px; }
.rw-prev .rw-eqn { position: relative; z-index: 0; }
.rw-pair { position: absolute; z-index: -1; pointer-events: none; border-radius: 10px; background: rgba(196, 181, 253, .45); border: 2px solid #a78bfa; box-shadow: 0 0 0 3px rgba(196, 181, 253, .35); animation: rwpair calc(1s * var(--rwsp, 1)) ease-in-out; }
@keyframes rwpair { 10% { box-shadow: 0 0 0 7px rgba(196, 181, 253, .6); } 32% { box-shadow: 0 0 0 2px rgba(196, 181, 253, .25); } 66% { box-shadow: 0 0 0 6px rgba(196, 181, 253, .45); } }
.rw-stage .rw-eqn.rw-wegb { position: relative; z-index: 0; } /* Wegheben: lavendelfarbene Rahmen um das Paar in der Zeile */
.rw-hlb.still { animation: none; } /* beim Ziehen wird die Vorschau laufend neu gezeichnet: ohne Animation, sonst flimmert sie */
.rw-prev .rw-hlt, .rw-prev .rw-hlt * { color: #2b2300; } /* dunkle Schrift auf Gelb bzw. Lavendel – auch im Dunkelmodus lesbar */
.rw-hlb { position: absolute; z-index: -1; pointer-events: none; border-radius: 7px; background: #fde68a; box-shadow: 0 0 0 2px #f59e0b; animation: rwhlb calc(.35s * var(--rwsp, 1)) ease-out; }
@keyframes rwhlb { from { opacity: 0; transform: scale(.7); } }
.rw-pair.z { animation: rwpairz calc(.6s * var(--rwsp, 1)) ease-in forwards; }
@keyframes rwpairz { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.45); } }
.rw-prev .rw-n.pz { animation: rwpz calc(.55s * var(--rwsp, 1)) ease-out forwards; border-radius: 6px; }
@keyframes rwpz { 0% { background: rgba(253, 230, 138, .9); } 70% { opacity: 1; } 100% { opacity: .15; transform: scale(.6); } }
.rw-ltools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 4px -4px 0; padding: 8px 4px 2px; border-top: 1px dashed var(--rline); min-height: 52px; }
.rw-ltools .rw-hint { flex-basis: 100%; margin: 0; font-size: 13px; color: var(--rink2); }
.rw-ltools:empty { display: none; }
.rw-mfly { position: fixed; z-index: 995; transform: translate(-50%, -50%); border-radius: 999px; display: flex; align-items: center; justify-content: center; color: #fff; font: italic 600 13px/1 "Times New Roman", serif; pointer-events: none; transition: transform calc(.32s * var(--rwsp, 1)) cubic-bezier(.5, 0, .3, 1), opacity calc(.32s * var(--rwsp, 1)); box-shadow: 0 2px 8px rgba(0,0,0,.25); }
.rw .rw-gp.cpl { z-index: 7; box-shadow: 0 0 0 3px #fde68a, 0 8px 18px rgba(0,0,0,.3); transition: none; }
.rw .rw-gp.cpl-tg { transform: translate(-50%, -50%) scale(1.22); box-shadow: 0 0 0 4px #fde68a, 0 0 18px 6px rgba(253, 230, 138, .75); }
.rw .rw-gp.cpl-no { opacity: .45; }
.rw .rw-gp.grey { opacity: .28; filter: grayscale(1); cursor: default; }
.rw .rw-gp.sug { animation: rwsug calc(1.3s * var(--rwsp, 1)) ease-in-out infinite; }
@keyframes rwsug { 50% { box-shadow: 0 0 0 5px #fde68a, 0 0 16px 4px rgba(253, 230, 138, .8); } }
.rw .rw-b.op.sug:not(.pulse) { box-shadow: 0 0 0 3px #fde68a; animation: rwsugb calc(1.3s * var(--rwsp, 1)) ease-in-out infinite; }
.rw .rw-b.sug:not(.op) { box-shadow: 0 0 0 3px #fde68a; animation: rwsugb calc(1.3s * var(--rwsp, 1)) ease-in-out infinite; }
@keyframes rwsugb { 50% { box-shadow: 0 0 0 5px #fde68a; } }
.rw .rw-gp.merged { animation: rwmerge calc(.5s * var(--rwsp, 1)) cubic-bezier(.3, 1.6, .5, 1); }
@keyframes rwmerge { 0% { transform: translate(-50%, -50%) scale(.3); } 60% { transform: translate(-50%, -50%) scale(1.18); box-shadow: 0 0 0 8px rgba(253, 230, 138, .7); } 100% { transform: translate(-50%, -50%) scale(1); } }
.rw .rw-unl { position: absolute; transform: translateY(-50%); z-index: 6; min-height: 40px; padding: 0 12px; border-radius: 999px; border: 0; background: var(--rink); color: var(--rcard); display: inline-flex; align-items: center; gap: 6px; font: 650 14px -apple-system, system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.3); cursor: pointer; white-space: nowrap; }
.rw .rw-unl .rw-ic { width: 18px; height: 18px; }
.rw-slot { position: absolute; width: 4px; border-radius: 2px; background: #f59e0b; pointer-events: none; z-index: 3; }
.rw-n.scope { background: rgba(253, 230, 138, .45); border-radius: 6px; box-shadow: 0 0 0 2px rgba(245, 158, 11, .6); }
.rw-n.usel { background: #fde68a; color: #1f2233; border-radius: 6px; box-shadow: 0 0 0 2px #f59e0b; }
.rw-line.act.frei .rw-stage .rw-eq { padding: 0 1.1em; } /* Platz zum Ablegen vor und hinter dem „=“ */
.rw-tools { flex: none; display: flex; flex-wrap: wrap; gap: 5px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px)); border-top: 1.5px solid var(--rline); background: var(--rcard); align-items: center; }
.rw-b { min-width: 44px; min-height: 44px; padding: 0 11px; border-radius: 11px; border: 1.5px solid var(--rline); background: var(--rcard); display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-weight: 650; font-size: 15px; white-space: nowrap; }
.rw-b.op { font: 700 21px "Times New Roman", Times, serif; padding: 0 6px; }
.rw-b.pri { background: var(--racc); border-color: var(--racc); color: var(--rcard); }
.rw-b.good { background: var(--rgood); border-color: var(--rgood); color: #fff; }
.rw-b:disabled { opacity: .38; cursor: default; }
.rw-gap { flex: 1; }
.rw-msgw { flex: none; position: relative; height: 0; z-index: 8; } /* Hinweis schwebt über dem Rand, nichts verrutscht */
.rw-msg { position: absolute; left: 8px; right: 8px; bottom: 6px; border-radius: 8px; box-shadow: 0 3px 12px rgba(0,0,0,.18); pointer-events: none; padding: 5px 12px; font-size: 14px; font-weight: 650; background: #fef3c7; color: #78350f; } .rw-msg.bad { background: #fee2e2; color: #7f1d1d; } .rw-msg.ok { background: #dcfce7; color: #14532d; }
.rw-kb { flex: none; border-top: 1.5px solid var(--rline); background: var(--rcard); padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px)); }
.rw-kq { font-size: 14px; color: var(--rink2); margin-bottom: 3px; display: flex; gap: 6px; align-items: baseline; flex-wrap: wrap; } .rw-kq .rw-eqn { font-size: 18px; display: inline-block; }
.rw-in { display: flex; flex-wrap: wrap; align-items: center; gap: 1px; min-height: 46px; padding: 4px 8px; border: 2px solid var(--racc); border-radius: 11px; background: var(--rbg); font: 20px/1.4 "Times New Roman", Times, serif; cursor: text; }
.rw-tk { padding: 2px 2px; border-radius: 4px; min-width: 9px; text-align: center; } .rw-tk.o { padding: 2px 5px; }
.rw-car { width: 2px; height: 26px; background: var(--racc); margin: 0 -1px; animation: rwblink calc(1s * var(--rwsp, 1)) steps(2) infinite; } @keyframes rwblink { 50% { opacity: 0; } }
.rw-pv { min-height: 34px; margin: 4px 2px; display: flex; align-items: center; gap: 8px; } .rw-pv .err { font-size: 13.5px; color: var(--rink2); }
.rw-keys { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; margin-top: 4px; }
.rw-k { min-height: 44px; border-radius: 9px; border: 1.5px solid var(--rline); background: var(--rbg); font: 600 18px -apple-system, system-ui, "Segoe UI", Arial, sans-serif; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0 2px; }
.rw-k.v { font: italic 20px "Times New Roman", Times, serif; background: var(--rcard); border-color: var(--racc); }
.rw-k.o { font-size: 21px; } .rw-k.w2 { grid-column: span 2; } .rw-k.on { background: var(--racc); color: #fff; border-color: var(--racc); }
.rw-k.ok { background: var(--rgood); border-color: var(--rgood); color: #fff; } .rw-k.sm { font-size: 14px; }
.rw-vars { display: flex; gap: 4px; overflow-x: auto; padding: 4px 0 2px; -webkit-overflow-scrolling: touch; align-items: center; } .rw-vars .rw-k { flex: none; min-width: 44px; padding: 0 9px; }
.rw-vsep { flex: none; align-self: stretch; width: 2px; margin: 4px 6px; border-radius: 2px; background: var(--rline); }
.rw-vars .rw-k.ru { border-radius: 999px; min-width: 44px; height: 44px; padding: 0 10px; font: 500 15px -apple-system, system-ui, "Segoe UI", Arial, sans-serif; } /* Einheiten als Kreise (lange als Kapsel) */
.rw-k.w3 { grid-column: span 3; }
.rw-pop { position: absolute; left: 8px; right: 8px; bottom: 8px; max-height: 76%; z-index: 9; background: var(--rcard); border: 1.5px solid var(--rline); border-radius: 14px; box-shadow: 0 10px 40px rgba(0,0,0,.3); display: flex; flex-direction: column; overflow: hidden; }
.rw-pop .ph { display: flex; align-items: center; padding: 4px 4px 4px 12px; font-weight: 750; border-bottom: 1.5px solid var(--rline); } .rw-pop .ph span { flex: 1; } .rw-pop .ph .rw-hb { color: var(--rink); }
.rw-pop .pb { overflow-y: auto; padding: 8px; -webkit-overflow-scrolling: touch; }
.rw-fl { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 6px 8px; border: 0; border-bottom: 1px solid var(--rline); background: transparent; cursor: pointer; min-height: 52px; }
.rw-fl .rw-eqn { font-size: 19px; flex: none; min-width: 120px; } .rw-fl small { color: var(--rink2); font-size: 12.5px; white-space: normal; display: block; } .rw-fl b { font-size: 14px; display: block; }
.rw-grp { font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--racc); margin: 8px 4px 2px; }
.rw-ugrid { display: flex; flex-wrap: wrap; gap: 6px; }
.rw-trk { display: flex; align-items: center; gap: 10px; margin: 0 4px 10px; font-size: 15px; cursor: pointer; min-height: 44px; }
.rw-trk input { width: 22px; height: 22px; accent-color: var(--racc); }
.rw-stage.rw-tracing .rw-stk, .rw-stage.rw-tracing .rw-gp, .rw-stage.rw-tracing .rw-ul, .rw-stage.rw-tracing .rw-unl { visibility: hidden; }
.rw-trn { display: inline-block; border-radius: 4px; animation: rwtrn calc(.9s * var(--rwsp, 1)) ease-out both; }
@keyframes rwtrn { 0% { opacity: 0; transform: translateY(-.6em); } 40% { opacity: 1; transform: none; background: rgba(253, 230, 138, .95); color: #2b2300; } 100% { background: rgba(253, 230, 138, .45); color: #2b2300; } }
.rw-trx { text-decoration: line-through; text-decoration-thickness: 2px; text-decoration-color: #e11d48; animation: rwtrx calc(.9s * var(--rwsp, 1)) ease-out both; }
@keyframes rwtrx { from { text-decoration-color: transparent; } }
.rw-trstep { font-size: 13px; color: var(--rink2); }
.rw-rs { position: absolute; right: 0; bottom: 0; width: 34px; height: 34px; display: flex; align-items: flex-end; justify-content: flex-end; padding: 3px; color: var(--rink2); touch-action: none; cursor: nwse-resize; z-index: 4; }
.rw-div { position: absolute; left: -9px; top: 0; bottom: 0; width: 18px; cursor: col-resize; touch-action: none; z-index: 4; }
.rw-links .rw-div { left: auto; right: -9px; } .rw-cover .rw-div { display: none; }
.rw-unten .rw-div { left: 0; right: 0; top: -9px; bottom: auto; width: auto; height: 18px; cursor: row-resize; }
.rw-pill { position: fixed; z-index: 900; right: 14px; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); min-height: 48px; padding: 0 16px; border-radius: 999px; border: 0; background: #4f46e5; color: #fff; font: 700 15px -apple-system, system-ui, "Segoe UI", Arial, sans-serif; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 8px 26px rgba(15, 18, 50, .35); cursor: pointer; }
.rw-body { container-type: inline-size; }
/* Terme (Werkstatt „+ Term“) und Term-Pad */
.rw-tcard { background: var(--rcard); border: 2px solid transparent; border-radius: 12px; padding: 6px 8px; margin-bottom: 6px; cursor: pointer; }
.rw-tcard.act { border-color: var(--racc); cursor: default; }
.rw-tchain { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font: 21px/1.5 "Times New Roman", Times, Georgia, serif; }
.rw-tcard.act .rw-tchain { font-size: 27px; }
.rw-tst { display: inline-flex; flex-direction: column; align-items: center; } .rw-tst .nt { font: 11.5px -apple-system, system-ui, sans-serif; color: var(--rink2); white-space: nowrap; margin-top: -2px; }
.rw-tst.bad .rw-tm { color: var(--rbad); } .rw-tst .rw-tm { display: inline-flex; align-items: center; }
.rw-tchain i { font-style: italic; } .rw-tchain sup { font-size: .65em; } .rw-tchain sub { font-size: .6em; }
.rw-tf { position: relative; display: inline-block; padding: 0 1px; border-radius: 9px; }
.rw-tf[data-tfa] { cursor: grab; touch-action: none; padding: 0 7px; margin: 3px 1px; box-shadow: inset 0 0 0 1.5px var(--rline); }
.rw-tf[data-tfa].num { background: color-mix(in srgb, var(--rgood) 15%, transparent); } .rw-tf[data-tfa].var { background: color-mix(in srgb, var(--racc) 16%, transparent); } .rw-tf[data-tfa].oth { background: color-mix(in srgb, var(--rwarn) 14%, transparent); }
.rw-tf.sel { box-shadow: 0 0 0 3px #fde68a !important; } .rw-tf.hit { box-shadow: 0 0 0 3px var(--rgood) !important; } .rw-tf.drag { opacity: .35; }
.rw-tf.x { opacity: .6; } .rw-tx { position: absolute; left: -1px; right: -1px; top: 52%; height: 2px; border-radius: 1px; background: var(--rbad, #b91c1c); }
.rw-tf.shake { animation: rwshake calc(.35s * var(--rwsp, 1)); } @keyframes rwshake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
.rw-tf.pop { animation: rwtpop calc(.3s * var(--rwsp, 1)) ease-out; } @keyframes rwtpop { 0% { transform: scale(.6); opacity: .2; } 100% { transform: none; opacity: 1; } }
.rw-tghost { position: fixed; z-index: 1000; pointer-events: none; transform: translate(-50%, -70%) scale(1.15); font: 27px "Times New Roman", Times, serif; color: #1f2233; background: #fde68a; border-radius: 10px; padding: 0 9px; box-shadow: 0 8px 20px rgba(0,0,0,.3); }
.rw-tghost i { font-style: italic; }
.rw-ttools { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; align-items: center; }
.rw-thint { font-size: 13px; color: var(--rink2); margin-top: 4px; } .rw-tok { color: var(--rgood); font-weight: 700; font-size: 13.5px; display: inline-flex; align-items: center; gap: 3px; } .rw-tok .rw-ic { width: 18px; height: 18px; }
.rw-tgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .rw-tgrid .rw-b { font: 600 18px "Times New Roman", Times, serif; } .rw-tgrid .rw-b.wide { grid-column: span 4; font: 650 15px -apple-system, system-ui, sans-serif; }
.rw-tpad { flex: none; border-top: 1.5px solid var(--rline); background: var(--rcard); padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px)); }
.rw-tpad .rw-kq { font-size: 13px; color: var(--rink2); margin: 0 2px 4px; }
.rw-tpad .rw-keys { grid-template-columns: repeat(6, 1fr); } .rw-tpad .rw-k.w2 { grid-column: span 2; } .rw-tpad .rw-k.w3 { grid-column: span 3; } .rw-tpad .rw-k.w6 { grid-column: span 6; } .rw-tpad .rw-k.on { background: var(--racc); border-color: var(--racc); color: #fff; }
.rw-tpad .rw-k.ok { background: var(--racc); border-color: var(--racc); color: #fff; } .rw-tpad .rw-k.sm { font-size: 14px; }
.rw-tin { display: flex; flex-wrap: wrap; align-items: center; min-height: 66px; padding: 6px 10px; border: 2px solid var(--racc); border-radius: 11px; background: var(--rbg); font: 25px/1.25 "Times New Roman", Times, serif; cursor: text; overflow-x: auto; }
.rw-tin i { font-style: italic; } .rw-tin sup { font-size: .62em; } .rw-tin .rw-f { margin: 0 3px; } .rw-tin .rw-car { height: 1.05em; }
.tp-row { display: inline-flex; align-items: center; justify-content: center; min-height: 1.1em; }
.tp-slot { display: inline-block; min-width: 16px; height: .95em; border: 1.5px dashed var(--rink2); border-radius: 4px; opacity: .65; } .tp-slot.on { border-color: var(--racc); opacity: 1; }
.tp-t { padding: 0 1px; } .rw-tpad .rw-pv { min-height: 22px; margin: 4px 2px 0; font-size: 13.5px; } .rw-tpad .rw-pv .err { color: var(--rbad); }
/* Stil „Heft“: Punktpapier mit bunten Sticker-Punkten, weiße Kärtchen mit dicken Rändern und harten Schatten, Überschriften als Klebeband.
   Bewusst nichts gekippt – das lenkt beim Rechnen nur ab. */
.rw.rw-heft { --hb: #1a1a2e; --hsh: #1a1a2e; --hdot1: color-mix(in srgb, #f15bb5 22%, transparent); --hdot2: color-mix(in srgb, #4cc9f0 24%, transparent); --hcard: #fff; --hgeg: #e3f6fb; --hges: #fff4c2; --hfo: #e9fbf2; --htape1: #ffd6e5; --htape2: #c9f2ff; --htape3: #d9f7c9; --htape4: #ffe9a8; --hhand: "Chalkboard SE", "Marker Felt", "Comic Sans MS", "Segoe Print", cursive; }
@media (prefers-color-scheme: dark) { .rw.rw-heft.rw-auto { --hb: #0b0b16; --hsh: #05050c; --hcard: #22253a; --hgeg: #173643; --hges: #3d3518; --hfo: #183a2c; --htape1: #6b3550; --htape2: #255466; --htape3: #345a2a; --htape4: #6a5622; --hdot1: color-mix(in srgb, #f15bb5 16%, transparent); --hdot2: color-mix(in srgb, #4cc9f0 16%, transparent); } }
.rw.rw-heft { border-color: var(--hb); }
.rw-heft .rw-body { background-color: var(--rbg); background-image: radial-gradient(var(--hdot1) 2px, transparent 2.6px), radial-gradient(var(--hdot2) 2px, transparent 2.6px); background-size: 40px 40px; background-position: 0 0, 20px 20px; padding: 12px 12px 18px; }
.rw-heft .rw-lab { display: inline-block; font: 700 13.5px/1.25 var(--hhand); letter-spacing: 0; text-transform: none; color: var(--rink); background: var(--htape1); padding: 2px 10px 3px; margin: 0 0 6px -4px; box-shadow: 1px 1px 0 rgba(0,0,0,.12); clip-path: polygon(3% 0, 97% 4%, 100% 50%, 98% 100%, 2% 96%, 0 50%); }
.rw-heft .rw-gg > div:nth-child(2) .rw-lab, .rw-heft .rw-gesbox .rw-lab { background: var(--htape4); }
.rw-heft .rw-fo .rw-lab { background: var(--htape3); }
.rw-heft .rw-sec:not(.rw-gg):not(.rw-fo) > .rw-lab { background: var(--htape2); }
.rw-heft .rw-gg { gap: 12px; margin-bottom: 14px; }
.rw-heft .rw-gg > div { background: var(--hcard); border: 2.5px solid var(--hb); border-radius: 14px; padding: 6px 9px 9px; box-shadow: 4px 4px 0 var(--hsh); }
.rw-heft .rw-gg > div:nth-child(2), .rw-heft .rw-gg > .rw-gesbox { background: var(--hges); }
.rw-heft .rw-gg.one > div:not(.rw-gesbox) { background: var(--hgeg); }
.rw-heft .rw-fo { background: var(--hfo); border: 2.5px solid var(--hb); border-radius: 14px; padding: 6px 9px 9px; box-shadow: 4px 4px 0 var(--hsh); margin-bottom: 14px; }
.rw-heft .rw-chip { border: 2px solid var(--hb); box-shadow: 2px 2px 0 var(--hsh); background: var(--hcard); }
.rw-heft .rw-chip.geg { border-color: #0e7490; } .rw-heft .rw-chip.ges { border-color: #b45309; } .rw-heft .rw-chip.add { box-shadow: none; border-style: dashed; }
.rw-heft .rw-chip.fo.fit { border-color: var(--rgood); box-shadow: 2px 2px 0 var(--rgood); }
.rw-heft .rw-lines { gap: 9px; }
.rw-heft .rw-line { background: var(--hcard); border: 2.5px solid var(--hb); box-shadow: 3px 3px 0 var(--hsh); }

.rw-heft .rw-line.act { transform: none; border-color: var(--racc); box-shadow: 5px 5px 0 var(--racc); }
.rw-heft .rw-empty { font-family: var(--hhand); }
.rw-heft .rw-tcard { border: 2.5px solid var(--hb); box-shadow: 3px 3px 0 var(--hsh); background: var(--hcard); }
.rw-heft .rw-tcard.act { transform: none; border-color: var(--racc); box-shadow: 5px 5px 0 var(--racc); }
.rw-heft .rw-tools { border-top: 2.5px solid var(--hb); }
.rw-heft .rw-b { border: 2px solid var(--hb); box-shadow: 2px 2px 0 var(--hsh); }
.rw-heft .rw-b:active { transform: translate(2px, 2px); box-shadow: none; }
.rw-heft .rw-b.pri, .rw-heft .rw-b.good { box-shadow: 2px 2px 0 var(--hsh); }
.rw-heft .rw-hd { border-bottom: 2.5px solid var(--hb); }
.rw-heft .rw-hd b { font-family: var(--hhand); font-size: 16.5px; }
.rw-heft .rw-k { border: 2px solid var(--hb); box-shadow: 2px 2px 0 var(--hsh); }
.rw-heft .rw-msg { border: 2px solid var(--hb); box-shadow: 3px 3px 0 var(--hsh); }
@media (prefers-color-scheme: dark) { .rw.rw-auto { --rbg: #14161f; --rcard: #1d2030; --rink: #e8eaf4; --rink2: #a3a9c2; --rline: #343a55; --racc: #6366f1; --rgood: #22a559; --rbad: #ef6b6b; --rwarn: #e0a94a; } }
`;

/* ---------- kleine Ablage für Fenstergröße und -lage (IndexedDB, je Gerät) ---------- */
/*<rw-ablage>*/ const UI = (() => {
  let dbp = null; const open = () => dbp || (dbp = new Promise(ok => { try { const r = indexedDB.open('pf-rechenweg', 1); r.onupgradeneeded = () => r.result.createObjectStore('ui'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }));
  return { get: async k => { const db = await open(); if (!db) return null; return new Promise(ok => { try { const q = db.transaction('ui').objectStore('ui').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } }); },
    set: async (k, v) => { const db = await open(); if (!db) return; try { db.transaction('ui', 'readwrite').objectStore('ui').put(v, k); } catch (e) { } } };
})(); /*</rw-ablage>*/

const GUIDES = { frei: 'frei', halb: 'halb', gefuehrt: 'gefuehrt', 'geführt': 'gefuehrt' };
const WHY = { falsch: 'Passt nicht zu einer früheren Zeile – rechne nach.', teil: 'Achtung: Hier geht eine Lösung verloren.', mehr: 'Achtung: Diese Zeile hat mehr Lösungen als die vorige.', unklar: 'Konnte nicht geprüft werden.' };
const qNode = g => { const n = K.N(K.rParse(g.v)), u = g.u ? K.parseUnit(g.u) : null; return u ? K.qty(n, u) : n; };
const symHtml = s => K.toHtml(K.V(s));
const gegHtml = g => `<span class="rw-eqn" style="font-size:17px;padding:0">${symHtml(g.s)} = ${K.toHtml(qNode(g), '', { dec: true })}</span>`;

export function openRechenweg(o = {}) {
  if (!document.getElementById('pf-rw-css')) { const st = document.createElement('style'); st.id = 'pf-rw-css'; st.textContent = RW_CSS; document.head.appendChild(st); }
  const cfg = o.cfg || {}, readonly = !!o.readonly, feedback = o.feedback !== false, guide = GUIDES[String(o.guide || '').toLowerCase()] || 'halb', manip = !readonly, FREI = guide === 'frei', GEF = guide === 'gefuehrt';
  let WAAGE = false; // „Rechenwaage“: Gleichung in den Schalen einer Waage; nichts wird hinübergezogen – jede Rechnung gilt für beide Schalen (umschaltbar, s. u.)
  const ANG = String(cfg.angaben || '').toLowerCase(), ZUS = ANG === 'zusammenstellen', SYMB = ANG === 'symbole', AFREI = ANG === 'frei'; // Gegeben/Gesucht: wie viel der Lernpfad vorgibt
  let view = o.view === 'voll' ? 'voll' : 'geteilt'; // voll: füllt das Element o.mount (probe-App „Rechenweg“)
  const ev = n => { if (!readonly) try { o.onEvent?.(n); } catch (e) { } };
  /* ----- Stand ----- */
  const fresh = () => {
    const S = { v: 1, geg: [], ges: [], gp: [], lines: [], act: null }; // gp: Angaben, die noch Größe oder Wert brauchen
    if (!ZUS) for (const t of cfg.geg || []) { const q = K.parseQuantity(t); if (q && q.val) { const g = { s: q.sym, v: K.numText(q.val).replace('−', '-'), u: q.unit ? K.unitText(q.unit) : '' }; if (SYMB) S.gp.push({ ...g, s: '' }); else S.geg.push(g); } }
    if (SYMB && !S.gp.length) angaben().forEach(x => S.gp.push({ s: '', v: x.v, u: x.u })); // nur Symbole wählen: Werte aus dem Text
    if (!ZUS) for (const t of cfg.ges || []) { const q = K.parseQuantity(t); if (q) S.ges.push({ s: q.sym, u: q.unit ? K.unitText(q.unit) : '' }); }
    if (cfg.start) try { const q = K.parseQuantity(cfg.start), eq = q && q.val && q.unit ? K.EQ(K.V(q.sym), K.qty(K.N(q.val), K.U(q.unit))) : K.parseEq(cfg.start); /* „v = 8 m/s“ beginnt mit einer Größe */ S.lines.push({ id: uid(), src: K.eqSrc(eq), k: 'start', note: 'Aufgabe' }); S.act = S.lines[0].id; } catch (e) { }
    if (cfg.term) try { const x = K.parseExpr(cfg.term); S.terms = [{ id: uid(), k: 'start', ziel: cfg.ziel || '', steps: [{ src: K.toSrc(x), note: 'Aufgabe' }] }]; } catch (e) { }
    return S;
  };
  const okState = s => s && s.v === 1 && Array.isArray(s.lines) && Array.isArray(s.geg) && Array.isArray(s.ges);
  let S = okState(o.state) ? JSON.parse(JSON.stringify(o.state)) : fresh(); if (!Array.isArray(S.gp)) S.gp = []; if (!Array.isArray(S.terms)) S.terms = []; if (!Array.isArray(S.fpins)) S.fpins = [];
  const TM = !!cfg.term;
  const REIHE = /^f/i.test(cfg.reihe || '') ? 'formeln' : /^g/i.test(cfg.reihe || '') ? 'gesucht' : ''; // Rechenweg-Reihenfolge: Formeln zuerst | Gesucht → Formeln → Gegeben // Term-Aufgabe (Rechenweg-Term): oben nichts zu Gegeben/Gesucht/Formeln
  const undo = []; let sel = [], msgT = 0, kb = null, popEl = null;
  /* Ansicht der aktuellen Zeile: Vergrößerung (1,5 bis 3) und Stäbe mit Griffen – je Gerät gemerkt */
  const ZOOMS = [1.5, 1.75, 2, 2.5, 3], BASE = 21;
  /* Führung „frei“: erst die Operation wählen, dann ziehen (+ − · :) oder antippen (² √). fop: gewählte Operation, chip: neue Zahl,
     draft: Entwurf aus Chip-Ablagen (wird mit ✓ übernommen), usel: Auswahl für ² und √, fprev: Live-Vorschau beim Ziehen */
  let fop = null, chip = null, draft = null, usel = [], fprev = null, groups = [], openG = -1, shiftA = null; // groups: gekoppelte Elemente der aktuellen Zeile
  const gReset = () => { groups = []; openG = -1; shiftA = null; };
  const fReset = () => { const hadDraft = !!draft; fop = null; chip = null; draft = null; usel = []; fprev = null; if (hadDraft) loadG(); };
  let pref = { zoom: 1.5, sticks: true, speed: 'schnell', ...(o.prefs || {}) }; pref.zoom = ZOOMS.includes(+pref.zoom) ? +pref.zoom : 1.5;
  { const jg = parseInt(o.jg || cfg.jg, 10) || 0; WAAGE = typeof pref.waage === 'boolean' ? pref.waage : typeof o.waage === 'boolean' ? o.waage : !(jg >= 11); } // Standard: Waage bis Jahrgangsstufe 10, ab 11 die Zieh-Variante; eigene Wahl (⚖ oben) geht vor
  pref.speed = { lang: 'schritt', normal: 'schnell' }[pref.speed] || (['schritt', 'schnell', 'aus'].includes(pref.speed) ? pref.speed : 'schnell'); // frühere Stufen umdeuten
  // Vorschau: 🐢 schritt = nach dem Loslassen jeden Auflösungsschritt per Knopf „▶ Schritt“; 🐇 schnell = läuft zügig durch; aus = keine Vorschau, die Zeile kommt sofort
  const SPEEDS = { schritt: 1, schnell: 1, aus: .6 }, spf = () => SPEEDS[pref.speed] || 1, dur = ms => Math.round(ms * spf()); // Animationsgeschwindigkeit
  const applySpeed = () => { el.style.setProperty('--rwsp', spf()); document.documentElement.style.setProperty('--rwsp', spf()); el.querySelectorAll('[data-spd]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spd === pref.speed))); if (pref.speed === 'aus' && !draft && !fop) el.querySelectorAll('.rw-prev').forEach(x => { x.hidden = true; }); };
  const spdHtml = cls => `<span class="${cls}" role="group" aria-label="Vorschau beim Umformen">${[['schritt', 'turtle', 'Vorschau Schritt für Schritt (mit „▶ Schritt“)'], ['schnell', 'hare', 'Vorschau schnell durchspielen'], ['aus', 'eyeoff', 'Vorschau aus']].map(([k, i, t]) => `<button class="rw-sp" data-spd="${k}" title="${t}" aria-label="${t}" aria-pressed="${pref.speed === k}">${ic(i)}</button>`).join('')}</span>`;
  const savePref = () => { UI.set('prefs', pref); try { o.onPrefs?.({ ...pref }); } catch (e) { } };
  const cache = new Map();
  const eqOf = L => { if (!L) return null; if (!cache.has(L.src)) { try { cache.set(L.src, K.fromSrc(L.src).eq || null); } catch (e) { cache.set(L.src, null); } } return cache.get(L.src); };
  const actLine = () => S.lines.find(l => l.id === S.act) || S.lines[S.lines.length - 1] || null;
  const snap = () => { undo.push(JSON.stringify(S)); if (undo.length > 80) undo.shift(); };
  const changed = () => { if (!readonly) try { o.onChange?.(JSON.parse(JSON.stringify(S))); } catch (e) { } };
  const hasUnitsCtx = () => S.geg.some(g => g.u) || S.ges.some(g => g.u) || S.lines.some(l => /\[/.test(l.src));

  /* ----- Aufbau ----- */
  const el = document.createElement('div'); el.className = 'rw'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', WAAGE ? 'Rechenwaage' : 'Rechenweg'); if (WAAGE) el.classList.add('rw-waage');
  el.innerHTML = `<div class="rw-hd"><span style="display:inline-flex;opacity:.8">${ic('calc')}</span><b><span class="rw-nm">${WAAGE ? 'Rechenwaage' : 'Rechenweg'}</span>${o.title ? ' · ' + esc(o.title) : ''}</b>
      ${o.readonly ? '' : `<button class="rw-hb rw-wb" data-a="waage" aria-pressed="${WAAGE}" title="Rechenwaage an/aus – Gleichung in den Schalen einer Waage" aria-label="Rechenwaage">${ic('waage')}</button>`}${o.readonly ? '' : spdHtml('rw-spds')}<button class="rw-hb" data-a="stil" title="Stil: schlicht oder Heft">${ic('stil')}</button><button class="rw-hb" data-a="view" hidden></button><button class="rw-hb" data-a="mini" title="Einklappen">${ic('min')}</button><button class="rw-hb" data-a="close" title="Schließen">${ic('x')}</button></div>
    <div class="rw-body"></div><div class="rw-msgw"><div class="rw-msg" hidden></div></div><div class="rw-tools"></div><div class="rw-kb" hidden></div>
    <span class="rw-rs" data-rs>${ic('size')}</span><span class="rw-div" data-div></span>`;
  (o.mount || document.body).appendChild(el);
  const $ = (s, r) => (r || el).querySelector(s), $$ = (s, r) => Array.from((r || el).querySelectorAll(s));
  const body = $('.rw-body'), tools = $('.rw-tools'), kbEl = $('.rw-kb'), msgEl = $('.rw-msg');
  // Farben des Lernpfads übernehmen
  try { const cs = getComputedStyle(o.theme || document.documentElement), g = n => cs.getPropertyValue(n).trim(); const m = { '--rbg': '--bg', '--rcard': '--surface', '--rink': '--ink', '--rink2': '--ink-2', '--rline': '--line', '--racc': '--a1' }; el.classList.add('rw-auto'); for (const k in m) { const v = g(m[k]); if (v) el.style.setProperty(k, v); } } catch (e) { el.classList.add('rw-auto'); } // fehlt eine Farbe, gilt die eigene (passend zu hell/dunkel)
  // Stil „Heft“: Wahl des Kindes (pref.stil) – sonst automatisch bei verspielten Lernpfad-Designs (Notizbuch, Stickeralbum, Forscherheft …)
  const autoHeft = () => { try { const th = (o.theme || document.documentElement).closest?.('[data-theme]')?.dataset.theme || document.querySelector('.lp[data-theme]')?.dataset.theme || ''; return ['notiz', 'album', 'forscher', 'karte', 'level'].includes(th); } catch (e) { return false; } };
  const applyStil = () => { const st = o.stil || pref.stil || (autoHeft() ? 'heft' : ''); el.classList.toggle('rw-heft', st === 'heft'); };
  const say = (t, k) => { clearTimeout(msgT); msgEl.textContent = t || ''; msgEl.className = 'rw-msg' + (k ? ' ' + k : ''); msgEl.hidden = !t; if (t) msgT = setTimeout(() => { msgEl.hidden = true; }, k === 'bad' ? 6000 : 4200); };

  /* ----- Lage: Fenster und geteilte Ansicht ----- */
  let geo = { x: null, y: null, w: 440, h: 660, split: .46, splitB: .5 }, pill = null, dockPrev = null;
  const dockEl = o.dock || null;
  function undock() { if (dockEl && dockPrev) { dockEl.style.paddingRight = dockPrev.r; dockEl.style.paddingBottom = dockPrev.b; dockEl.style.paddingLeft = dockPrev.l; dockPrev = null; } }
  const where = () => { try { return (typeof o.where === 'function' && o.where()) || {}; } catch (e) { return {}; } };
  function place() {
    if (view === 'voll') { el.classList.add('rw-voll'); $('.rw-hd').hidden = true; $('[data-rs]').hidden = true; $('[data-div]').hidden = true; return; }
    const vw = innerWidth, vh = innerHeight; $('[data-a="view"]').innerHTML = ic(view === 'geteilt' ? 'win' : 'split');
    el.classList.toggle('rw-fenster', view === 'fenster'); el.classList.toggle('rw-geteilt', view === 'geteilt'); $('[data-rs]').hidden = view !== 'fenster'; $('[data-div]').hidden = view !== 'geteilt';
    if (view === 'fenster') {
      undock(); el.classList.remove('rw-unten');
      const w = clamp(geo.w, 300, vw - 12), h = clamp(geo.h, 300, vh - 12), x = clamp(geo.x == null ? vw - w - 14 : geo.x, 6 - w + 120, vw - 120), y = clamp(geo.y == null ? vh - h - 64 : geo.y, 4, vh - 60);
      Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', right: '', bottom: '' });
    } else {
      const r = dockEl ? (() => { const b = dockEl.getBoundingClientRect(); return { left: b.left, top: b.top, right: Math.min(b.right, vw), bottom: Math.min(b.bottom, vh) }; })() : { left: 0, top: 0, right: vw, bottom: vh };
      const wh = where(), cover = !!wh.cover, links = !cover && wh.side === 'links';
      const W = r.right - r.left, H = r.bottom - r.top, unten = !cover && W < 700; el.classList.toggle('rw-unten', unten); el.classList.toggle('rw-cover', cover); el.classList.toggle('rw-links', links && !unten);
      if (dockEl && !dockPrev) dockPrev = { r: dockEl.style.paddingRight, b: dockEl.style.paddingBottom, l: dockEl.style.paddingLeft };
      if (cover) { Object.assign(el.style, { left: r.left + 'px', width: W + 'px', top: r.top + 'px', height: H + 'px' }); if (dockEl) { dockEl.style.paddingRight = dockPrev.r; dockEl.style.paddingBottom = dockPrev.b; dockEl.style.paddingLeft = dockPrev.l; } } // neben einer App: über dem Lernpfad
      else if (unten) { const h = Math.round(clamp(geo.splitB, .3, .75) * H); Object.assign(el.style, { left: r.left + 'px', width: W + 'px', top: (r.bottom - h) + 'px', height: h + 'px' }); if (dockEl) { dockEl.style.paddingRight = dockPrev.r; dockEl.style.paddingLeft = dockPrev.l; dockEl.style.paddingBottom = h + 'px'; } }
      else { const w = Math.round(clamp(geo.split, .3, .65) * W); Object.assign(el.style, { left: (links ? r.left : r.right - w) + 'px', width: w + 'px', top: r.top + 'px', height: H + 'px' }); if (dockEl) { dockEl.style.paddingBottom = dockPrev.b; dockEl.style.paddingRight = links ? dockPrev.r : w + 'px'; dockEl.style.paddingLeft = links ? w + 'px' : dockPrev.l; } }
    }
  }
  const saveGeo = () => UI.set('geo', geo);
  UI.get('geo').then(g => { if (g && typeof g === 'object') { geo = { ...geo, ...g }; if (el.isConnected && !pill) place(); } });
  if (!o.prefs) UI.get('prefs').then(p => { if (p && typeof p === 'object') { pref = { ...pref, ...p }; pref.speed = { lang: 'schritt', normal: 'schnell' }[pref.speed] || (['schritt', 'schnell', 'aus'].includes(pref.speed) ? pref.speed : 'schnell'); if (!ZOOMS.includes(+pref.zoom)) pref.zoom = 1.5; applySpeed(); applyStil(); if (typeof pref.waage === 'boolean' && pref.waage !== WAAGE) { setWaage(pref.waage); return; } if (el.isConnected) draw(); } }); // gemerkte Wahl (⚖) des Kindes
  const onResize = () => { if (el.isConnected && !pill) { place(); layoutAct(); placeKb(); } }; addEventListener('resize', onResize);
  let dockW = 0; const dockRO = dockEl && typeof ResizeObserver === 'function' ? new ResizeObserver(() => { const w = Math.round(dockEl.getBoundingClientRect().width); if (w !== dockW) { dockW = w; onResize(); } }) : null; dockRO?.observe(dockEl); // App daneben geöffnet/geschlossen, Griff verschoben
  body.addEventListener('scroll', () => { if (kb) placeKb(); }, { passive: true });
  // schwebendes Pad am Griff (Kopfzeile) verschieben
  kbEl.addEventListener('pointerdown', e => {
    const hd = e.target.closest('[data-kbh]') || (e.target === kbEl && e.clientY - kbEl.getBoundingClientRect().top < 24 ? kbEl.querySelector('[data-kbh]') : null); // ganzer oberer Rand
    if (!hd || e.target.closest('.rw-kx') || !kbEl.classList.contains('flt')) return;
    e.preventDefault(); const er = el.getBoundingClientRect(), kr = kbEl.getBoundingClientRect(), ox = e.clientX - kr.left, oy = e.clientY - kr.top; kbEl.classList.add('drag');
    try { hd.setPointerCapture(e.pointerId); } catch (er2) { }
    const mv = ev2 => { kbPos = { x: ev2.clientX - er.left - ox, y: ev2.clientY - er.top - oy }; placeKb(); };
    const up = () => { kbEl.classList.remove('drag'); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
  });
  function setMini(on) {
    if (on && !pill) { undock(); el.style.display = 'none'; pill = document.createElement('button'); pill.className = 'rw-pill'; pill.innerHTML = ic('calc') + 'Rechenweg'; pill.onclick = () => setMini(false); (o.mount || document.body).appendChild(pill); }
    else if (!on && pill) { pill.remove(); pill = null; el.style.display = ''; place(); }
  }
  function close() { if (kb) kbClose(); if (tPad) tpClose(); removeEventListener('resize', onResize); dockRO?.disconnect(); document.removeEventListener('keydown', onKey, true); undock(); pill?.remove(); el.remove(); try { o.onClose?.(); } catch (e) { } }
  // Fenster ziehen, Größe ändern, Teiler verschieben
  let dragW = null;
  el.addEventListener('pointerdown', e => {
    const hd = e.target.closest('.rw-hd'), rs = e.target.closest('[data-rs]'), dv = e.target.closest('[data-div]');
    if (e.target.closest('.rw-hb, .rw-sp')) return;
    if (view === 'fenster' && (hd || rs)) { const b = el.getBoundingClientRect(); dragW = { k: rs ? 'rs' : 'mv', sx: e.clientX, sy: e.clientY, x: b.left, y: b.top, w: b.width, h: b.height }; }
    else if (view === 'geteilt' && dv) dragW = { k: 'dv' };
    if (dragW) { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (er) { } }
  });
  el.addEventListener('pointermove', e => {
    if (!dragW) return; e.preventDefault();
    if (dragW.k === 'mv') { geo.x = dragW.x + e.clientX - dragW.sx; geo.y = dragW.y + e.clientY - dragW.sy; }
    else if (dragW.k === 'rs') { geo.w = dragW.w + e.clientX - dragW.sx; geo.h = dragW.h + e.clientY - dragW.sy; geo.x = dragW.x; geo.y = dragW.y; }
    else { const b = dockEl ? dockEl.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight }; if (el.classList.contains('rw-unten')) geo.splitB = (Math.min(b.bottom, innerHeight) - e.clientY) / (Math.min(b.bottom, innerHeight) - b.top); else if (el.classList.contains('rw-links')) geo.split = (e.clientX - b.left) / (Math.min(b.right, innerWidth) - b.left); else geo.split = (Math.min(b.right, innerWidth) - e.clientX) / (Math.min(b.right, innerWidth) - b.left); }
    place();
  });
  const endW = () => { if (dragW) { dragW = null; saveGeo(); } }; el.addEventListener('pointerup', endW); el.addEventListener('pointercancel', endW);

  /* ----- Zeichnen ----- */
  const pinFormeln = () => S.fpins.map(x => { try { return { name: x.name || '', eq: K.parseEq(x.f), pin: x.f }; } catch (e) { return null; } }).filter(Boolean);
  const allFormeln = () => [...taskFormeln(), ...pinFormeln()];
  const taskFormeln = () => (cfg.formeln || []).map(f => { try { const m = String(f).split('::'); const eq = K.parseEq(m[m.length - 1]); return { name: m.length > 1 ? m[0].trim() : '', eq }; } catch (e) { return null; } }).filter(Boolean);
  /* Größen nach Dimension der Einheit: [Basis, Zeichen, Name, Standardeinheit] */
  const DIMS = [[{ m: 1 }, ['s', 'h', 'l', 'd', 'r'], 'Strecke', 'm'], [{ s: 1 }, ['t', 'T'], 'Zeit', 's'], [{ m: 1, s: -1 }, ['v'], 'Geschwindigkeit', 'm/s'], [{ m: 1, s: -2 }, ['a', 'g'], 'Beschleunigung', 'm/s²'],
    [{ kg: 1 }, ['m'], 'Masse', 'kg'], [{ kg: 1, m: 1, s: -2 }, ['F'], 'Kraft', 'N'], [{ kg: 1, m: 2, s: -2 }, ['E', 'W'], 'Energie', 'J'], [{ kg: 1, m: 2, s: -3 }, ['P'], 'Leistung', 'W'], [{ kg: 1, m: -1, s: -2 }, ['p'], 'Druck', 'Pa'],
    [{ kg: 1, m: -3 }, ['ρ'], 'Dichte', 'kg/m³'], [{ m: 3 }, ['V'], 'Volumen', 'm³'], [{ m: 2 }, ['A'], 'Fläche', 'm²'], [{ s: -1 }, ['f'], 'Frequenz', 'Hz'], [{ A: 1 }, ['I'], 'Stromstärke', 'A'],
    [{ kg: 1, m: 2, s: -3, A: -1 }, ['U'], 'Spannung', 'V'], [{ kg: 1, m: 2, s: -3, A: -2 }, ['R'], 'Widerstand', 'Ω'], [{ A: 1, s: 1 }, ['Q'], 'Ladung', 'C'], [{ K: 1 }, ['T', 'ϑ'], 'Temperatur', 'K']];
  const WORDS = { Geschwindigkeit: /schnell|geschwindigkeit|tempo/i, Strecke: /weit|strecke|weg\b|entfernung|höhe|lang\b|länge/i, Zeit: /lange|dauer|zeit|wann/i, Beschleunigung: /beschleunig/i, Kraft: /kraft/i, Masse: /masse|schwer/i, Energie: /energie|arbeit/i, Leistung: /leistung/i, Druck: /druck/i, Dichte: /dichte/i };
  const dimOf = u => { try { const b = K.unitBase(K.parseUnit(u).f).b; return DIMS.find(d => Object.keys(b).every(k => (b[k] || 0) === (d[0][k] || 0))) || null; } catch (e) { return null; } };
  const baseSym = s => String(s || '').replace(/^Δ/, '').replace(/_.*$/, ''), symDim = s => DIMS.find(d => d[1].includes(baseSym(s))) || null; // Δt ist eine Zeit
  const withD = (s, dl) => (dl && !String(s).startsWith('Δ') ? 'Δ' + s : s), itemSym = s => `<span class="dsym"></span>${symHtml(s)}`;
  const setGeg = q => { const j = S.geg.findIndex(g => g.s === q.s); if (j >= 0) S.geg[j] = q; else S.geg.push(q); };
  /** Größen zum Auswählen (Lernpfad: cfg.groessen, sonst je Dimension das übliche Zeichen); passende zur Einheit zuerst */
  function grList(u) {
    let L = (cfg.groessen || []).map(x => String(x).trim()).filter(Boolean); if (!L.length) L = DIMS.map(d => d[1][0]);
    const D = u ? dimOf(u) : null, it = [...new Set(L)].map(sy => { const d = symDim(sy); return { s: sy, name: d ? (sy.startsWith('Δ') ? 'Delta ' : '') + d[2] : '', fit: !D || !d || d === D }; });
    return D ? [...it.filter(x => x.fit), ...it.filter(x => !x.fit)] : it;
  }
  /** Größe wählen (mit Schalter „Δ Delta“) */
  function pickSym(anchor, title, u, cb) { const L = grList(u); dropdown(anchor, title, L.map(x => `<span class="rw-eqn" style="font-size:18px;padding:0">${itemSym(x.s)}</span>${x.name ? `<small>${esc(x.name)}</small>` : ''}`), (i, b, dl) => { if (i < 0) return; closePop(); cb(withD(L[i].s, dl)); }, '', { delta: true }); }
  /** Wert aus der Angabe für eine offene Größe wählen (alle Zahlen mit Einheit aus dem Text, auch überflüssige) */
  function pickVal(anchor, i) {
    const g = S.gp[i], A = angaben(); if (!g) return;
    dropdown(anchor, `Welcher Wert gehört zu ${g.s}?`, A.map(x => `<span class="rw-eqn" style="font-size:17px;padding:0">${K.toHtml(qNode(x), '', { dec: true })}</span>`), j => {
      if (j < 0) return; const x = A[j], d = symDim(g.s), dv = dimOf(x.u); closePop();
      if (feedback && d && dv && d !== dv) { say(`${x.v} ${x.u} ist ${dv[2] === 'Zeit' ? 'eine' : 'eine Angabe für'} ${dv[2]} – passt nicht zu ${g.s} (${d[2]}).`, 'warn'); return; }
      snap(); S.gp.splice(i, 1); setGeg({ s: g.s, v: x.v, u: x.u }); changed(); draw(); ev('gegeben-notiert'); });
  }
  /** alle Zahlen mit Einheit aus dem Aufgabentext */
  function angaben() { const out = [], seen = new Set(); for (const m of String(o.text || '').matchAll(/(\d+(?:[.,]\d+)?)\s*([A-Za-zµΩ°%][A-Za-zµΩ\/²³^0-9·*]*)?/g)) { let u = m[2] || ''; while (u && !K.parseUnit(u)) u = u.slice(0, -1); if (!u) continue; const v = m[1].replace('.', ','), uu = K.unitText(K.parseUnit(u).f), key = v + '|' + uu; if (seen.has(key)) continue; seen.add(key); out.push({ v, u: uu }); if (out.length >= 14) break; } return out; }
  /** gewünschte Einheit aus dem Text („… in km/h“), wenn sie zur Größe passt */
  const wantUnit = s => { const w = (String(o.text || '').match(/\bin\s+([A-Za-zµΩ°/²³]+)\s*(?:an|\?|\.|$)/) || [])[1]; return w && K.parseUnit(w) && dimOf(w) && dimOf(w) === symDim(s) ? K.unitText(K.parseUnit(w).f) : ''; };
  /** Gegeben-Pille in eine andere Einheit umrechnen: Zeilen „v = 36 m/s“ → „v = 36 · 3,6 km/h“ → „v = 129,6 km/h“ bleiben als Nachweis; die Pille zeigt den neuen Wert */
  function convPill(i, to) {
    const g = S.geg[i]; if (!g || !g.u) return; const n = qNode(g), y = K.convert(n, to); if (!y) return;
    const mode = String(cfg.umrechnen || '').toLowerCase() || (FREI ? 'vorschrift' : 'direkt');
    const go = () => { const eq0 = K.EQ(K.V(g.s), n); let un = null; K.walk(n, x => { if (x.t === 'U') un = un || x; });
      addLine(eq0, 'Angabe', 'ansatz'); S.geg[i] = { s: g.s, v: K.numText(y.a[0].r).replace('−', '-'), u: to }; convertAnim(eq0, pkey('r', []), n, un, to); };
    if (mode !== 'vorschrift') return go();
    const f = K.unitBase(K.parseUnit(g.u).f).f / K.unitBase(K.parseUnit(to).f).f, F = f >= 1 ? f : 1 / f, fm = v => String(+v.toPrecision(10)).replace('.', ','), ok = (f >= 1 ? '·' : ':') + ' ' + fm(F);
    const pool = [3.6, 10, 60, 100, 1000, 3600].filter(x => Math.abs(x - F) > 1e-9), d1 = pool[(Math.round(F * 7) + 1) % pool.length];
    const C = [ok, (f >= 1 ? ':' : '·') + ' ' + fm(F), '· ' + fm(d1), ': ' + fm(d1)].sort((a, b) => (a + b).length % 3 - (b + a).length % 3 || a.localeCompare(b));
    popup(`${g.s} umrechnen: ${g.u} → ${to}`, `<p style="margin:4px 6px 10px">Wie rechnest du ${esc(g.v)} ${esc(g.u)} in ${esc(to)} um?</p><div class="rw-ugrid">${C.map(c => `<button class="rw-b" data-cv="${esc(c)}">${esc(g.v)} ${esc(c)}</button>`).join('')}</div>`, e => {
      const b = e.target.closest('[data-cv]'); if (!b) return; if (b.dataset.cv === ok) { closePop(); go(); return; }
      b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say(`Noch nicht. Überlege: Wird die Zahl in ${to} größer oder kleiner als in ${g.u}?`, 'warn'); });
  }
  /** Vorschläge für „Gegeben“: Werte aus dem Text mit passender Größe */
  function gegList() { const out = []; for (const sg of suggestions()) { const d = dimOf(sg.u), syms = d ? d[1] : []; syms.forEach((sy, i) => { if (!S.geg.some(g => g.s === sy)) out.push({ s: sy, v: sg.v, u: sg.u, main: i === 0, name: d[2] }); }); } return out.sort((a, b) => b.main - a.main).slice(0, 10); }
  /** Vorschläge für „Gesucht“: Größen aus Formeln/Gleichung und Text, mit der verlangten Einheit */
  function gesList() {
    const t = String(o.text || ''), want = (t.match(/\bin\s+([A-Za-zµΩ°/²³]+)\s*(?:an|\?|\.|$)/) || [])[1], wd = want && K.parseUnit(want) ? dimOf(want) : null, out = [], add = (s2, u, why) => { if (out.some(x => x.s === s2 && x.u === u) || S.ges.some(g => g.s === s2) || S.geg.some(g => g.s === s2)) return; out.push({ s: s2, u, why }); };
    if (wd) wd[1].forEach(sy => add(sy, K.unitText(K.parseUnit(want).f), wd[2]));
    for (const d of DIMS) if (WORDS[d[2]] && WORDS[d[2]].test(t)) d[1].slice(0, 1).forEach(sy => add(sy, wd && wd === d ? K.unitText(K.parseUnit(want).f) : d[3], d[2]));
    const vs = new Set(); taskFormeln().forEach(f => [...K.varsOf(f.eq.l), ...K.varsOf(f.eq.r)].forEach(v => vs.add(v))); S.lines.forEach(l => { const e = eqOf(l); if (e) [...K.varsOf(e.l), ...K.varsOf(e.r)].forEach(v => vs.add(v)); });
    for (const v of vs) { const d = symDim(v); add(v, d ? d[3] : '', d ? (String(v).startsWith('Δ') ? 'Delta ' : '') + d[2] : ''); }
    return out.slice(0, 10);
  }
  /** kleine Liste direkt unter einer Pille */
  function dropdown(anchor, title, items, onPick, more, dopt = {}) {
    closePop(); const r = anchor.getBoundingClientRect(), er = el.getBoundingClientRect(); popEl = document.createElement('div'); popEl.className = 'rw-dd'; let dl = false;
    popEl.innerHTML = `<div class="dh"><span>${esc(title)}</span>${dopt.delta ? '<button class="rw-dlt" data-dlt aria-pressed="false" title="Delta vor die Größe setzen (Δt, Δv …)">Δ Delta</button>' : ''}</div>${items.length ? items.map((it, i) => `<button class="rw-ddi" data-i="${i}">${it}</button>`).join('') : '<div class="rw-ddn">Keine Vorschläge.</div>'}${more ? `<button class="rw-ddi more" data-more="1">${esc(more)}</button>` : ''}`;
    popEl.style.left = Math.max(6, Math.min(r.left - er.left, er.width - 270)) + 'px'; popEl.style.top = (r.bottom - er.top + 6) + 'px'; el.appendChild(popEl);
    popEl.addEventListener('click', e => { const t0 = e.target.closest('[data-dlt]'); if (t0) { dl = !dl; t0.setAttribute('aria-pressed', String(dl)); popEl.classList.toggle('dl', dl); return; } const b = e.target.closest('[data-i]'); if (b) { onPick(+b.dataset.i, b, dl); return; } if (e.target.closest('[data-more]')) { closePop(); more && onPick(-1); } });
    setTimeout(() => { const off = e => { if (popEl && !popEl.contains(e.target) && !anchor.contains(e.target)) { closePop(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }
  function suggestions() { // Zahlen mit Einheit aus dem Aufgabentext (nur mit Führung)
    if (!manip || !o.text) return []; const out = [], seen = new Set(S.geg.map(g => g.v + '|' + g.u));
    for (const m of String(o.text).matchAll(/(\d+(?:[.,]\d+)?)\s*([A-Za-zµΩ°%][A-Za-zµΩ/²³^0-9·*]*)?/g)) { let u = m[2] || ''; while (u && !K.parseUnit(u)) u = u.slice(0, -1); if (!u) continue; const v = m[1].replace('.', ','), key = v + '|' + K.unitText(K.parseUnit(u).f); if (seen.has(key)) continue; seen.add(key); out.push({ v, u: K.unitText(K.parseUnit(u).f) }); if (out.length >= 8) break; }
    return out;
  }
  function draw() {
    applySug();
    const A = actLine(), TF = allFormeln(), dec = hasUnitsCtx();
    let h = '';
    const showGG = S.geg.length || S.ges.length || (!readonly && !TM);
    const gegH = `<div><div class="rw-lab">Gegeben</div><div class="rw-chips">${S.geg.map((g, i) => `<span class="rw-chip geg" data-geg="${i}" role="button">${gegHtml(g)}${readonly ? '' : `<button class="del" data-gdel="${i}" aria-label="Entfernen" title="Entfernen"></button>`}</span>`).join('')}${(S.gp || []).map((g, i) => `<span class="rw-chip geg open" data-gpend="${i}" role="button" title="${g.s ? 'Wert aus der Angabe wählen' : 'Größe wählen'}"><span class="rw-eqn" style="font-size:17px;padding:0">${g.s ? symHtml(g.s) : '<span class="q">?</span>'} = ${g.v !== '' ? K.toHtml(qNode(g), '', { dec: true }) : '<span class="q">?</span>'}</span>${readonly ? '' : `<button class="del" data-gpenddel="${i}" aria-label="Entfernen" title="Entfernen"></button>`}</span>`).join('')}${readonly ? '' : `<button class="rw-chip add" data-a="geg" aria-label="Gegebene Größe hinzufügen">${ic('plus')}</button>`}</div></div>`;
    const gesH = `<div class="rw-gesbox"><div class="rw-lab">Gesucht</div><div class="rw-chips">${S.ges.map((g, i) => `<span class="rw-chip ges"><span class="rw-eqn" style="font-size:17px;padding:0">${symHtml(g.s)}${g.u ? ` <span class="rw-u">in ${esc(g.u)}</span>` : ''}</span>${readonly ? '' : `<button class="del" data-sdel="${i}" aria-label="Entfernen" title="Entfernen"></button>`}</span>`).join('')}${readonly ? '' : `<button class="rw-chip add" data-a="ges" aria-label="Gesuchte Größe hinzufügen">${ic('plus')}</button>`}</div></div>`;
    // Formeln: zu jeder Formel ihre Größen – gegeben (blau), gesucht (orange), fehlt noch (gestrichelt); „passt“, wenn sie das Gesuchte nur aus Gegebenem liefert
    const gS = new Set(S.geg.map(g => g.s)), sS = new Set(S.ges.map(g => g.s));
    const fvH = f => { if (!S.geg.length && !S.ges.length) return { h: '', fit: false }; const V = [...new Set([...K.varsOf(f.eq.l), ...K.varsOf(f.eq.r)])], miss = V.filter(v => !gS.has(v) && !sS.has(v)), want = V.filter(v => sS.has(v));
      return { fit: !FREI && want.length === 1 && !miss.length, h: `<span class="rw-fv">${[...V.filter(v => gS.has(v)), ...V.filter(v => sS.has(v)), ...V.filter(v => !gS.has(v) && !sS.has(v))].map(v => `<span class="${gS.has(v) ? 'g' : sS.has(v) ? 's' : ''}" title="${esc(v)}: ${gS.has(v) ? 'gegeben' : sS.has(v) ? 'gesucht' : 'noch unbekannt'}">${symHtml(v)}</span>`).join('')}</span>` }; };
    const foH = !readonly && !TM ? `<div class="rw-sec rw-fo"><div class="rw-lab">${REIHE === 'formeln' ? 'Welche Formeln passen zur Aufgabe?' : 'Formeln'}</div><div class="rw-chips">${TF.map((f, i) => { const fv = fvH(f); return `<span class="rw-chip fo${fv.fit ? ' fit' : ''}${f.pin ? ' pinned' : ''}" data-tf="${i}" role="button" tabindex="0" title="${esc(f.name ? f.name + ' – ' : '')}antippen: als neue Zeile in den Rechenweg${fv.fit ? ' · passt: liefert das Gesuchte aus Gegebenem' : ''}">${f.pin ? `<i class="rw-pinn" aria-hidden="true">${ic('pin')}</i>` : ''}<span class="rw-eqn" style="font-size:17px;padding:0">${K.eqHtml(f.eq)}</span>${fv.h}${f.pin ? `<button class="del" data-fpdel="${esc(f.pin)}" aria-label="Nicht mehr anpinnen" title="Nicht mehr anpinnen"></button>` : ''}</span>`; }).join('')}${cfg.nur && TF.length ? '' : `<button class="rw-chip add" data-a="sammlung">${ic(el.classList.contains('rw-heft') ? 'bookatom' : 'book')} Sammlung</button>`}</div></div>` : '';
    if (REIHE === 'gesucht') h += (showGG ? `<div class="rw-sec rw-gg one">${gesH}</div>` : '') + foH + (showGG ? `<div class="rw-sec rw-gg one">${gegH}</div>` : '');
    else if (REIHE === 'formeln') h += foH + (showGG ? `<div class="rw-sec rw-gg">${gegH}${gesH}</div>` : '');
    else h += (showGG ? `<div class="rw-sec rw-gg">${gegH}${gesH}</div>` : '') + foH;
    const noLines = !S.lines.length && S.terms.length; // nur Terme: kein leerer Rechenweg darüber
    h += `<div class="rw-sec"${noLines ? ' hidden' : ''}><div class="rw-lab">Rechenweg</div><div class="rw-lines">`;
    if (!S.lines.length) h += `<div class="rw-empty">${readonly ? 'Kein Rechenweg notiert.' : 'Noch leer. Wähle eine Formel oder schreibe unten deine erste Gleichung.'}</div>`;
    S.lines.forEach((L, i) => {
      const eq = eqOf(L), act = A && L.id === A.id, st = feedback ? L.st : null;
      const shown = act && draft ? draft : act && calcShow && calcShow.id === L.id ? calcShow.eq : eq, eqh = shown ? K.eqHtml(shown, { dec: dec || undefined }) : '<i>?</i>', stIc = st ? `<span class="st ${st}">${ic(st === 'ok' ? 'check' : st === 'falsch' ? 'x' : 'warn')}</span>` : '';
      if (act) { const zi = ZOOMS.indexOf(pref.zoom);
        h += `<div class="rw-line act${manip ? ' manip' : ''}${manip ? ' frei sticks' : ''}" data-line="${L.id}"><div class="rw-ah"><span class="no">${i + 1}</span>${L.note ? `<span class="note">${esc(L.note)}</span>` : ''}${stIc}<span class="sp"></span>
          ${readonly ? '' : `<button class="rw-zb rw-ldel" data-ldel="${L.id}" title="Zeile löschen" aria-label="Zeile löschen">${ic('trash')}</button>`}<span class="rw-zm">${zi > 0 ? `<button class="rw-zb" data-z="-" title="Kleiner" aria-label="Kleiner">−</button><span class="rw-zp">${Math.round(pref.zoom * 100)} %</span>` : ''}${zi < ZOOMS.length - 1 ? `<button class="rw-zb" data-z="+" title="Größer" aria-label="Größer">+</button>` : ''}</span></div>
          ${manip ? `<div class="rw-prev"${draft || usel.length || fop ? '' : ' hidden'}><span class="lab">${draft ? 'Entwurf' : 'Vorschau'}</span><div class="rw-eqn">${draft ? '' : '<span class="off">Die Vorschau erscheint hier, sobald du ziehst.</span>'}</div></div>` : ''}<div class="rw-stage"><div class="rw-eqn">${eqh}</div></div>${st && st !== 'ok' ? `<span class="why ${st}">${WHY[st]}</span>` : ''}${manip ? '<div class="rw-ltools"></div>' : ''}</div>`; return; }
      h += `<div class="rw-line" data-line="${L.id}"><span class="no">${i + 1}</span><div class="rw-eqn">${eqh}</div>
        <span class="side">${L.note ? `<span>${esc(L.note)}</span>` : ''}${st ? `<span class="st ${st}">${ic(st === 'ok' ? 'check' : st === 'falsch' ? 'x' : 'warn')}</span>` : ''}</span>${st && st !== 'ok' ? `<span class="why ${st}">${WHY[st]}</span>` : ''}</div>`;
    });
    h += '</div></div>' + termsHtml();
    const top = body.scrollTop; body.innerHTML = h; body.scrollTop = top;
    if (A && manip) for (const p of usel) { const n = body.querySelector(`.rw-line.act [data-pp="${p}"]`) || body.querySelector(`.rw-line.act [data-p="${p}"]`); n?.classList.add('usel'); }
    if (A && manip) for (const p of sel) { const n = body.querySelector(`.rw-line.act [data-pp="${p}"]`) || body.querySelector(`.rw-line.act [data-p="${p}"]`); n?.classList.add('sel'); }
    layoutAct(); if (usel.length) showPrev(unaryEq(), null);
    showTrace(); if (wegOn) body.querySelector('.rw-line.act .rw-stage')?.classList.add('rw-tracing'); drawTools();
    if (body.scrollTop !== top) body.scrollTop = top; // erst nach dem Aufbau der Kugeln ist der Bereich wieder so hoch wie vorher – sonst springt die Ansicht nach oben
  }
  /* ----- Terme („+ Term“): Bruch zerlegen, Faktoren wegheben, kürzen, erweitern oder selbst umformen – jeder Schritt wird geprüft ----- */
  let tAct = S.terms.length ? S.terms[S.terms.length - 1].id : null, tSel = null, tPad = null, tDrag = null, tNoClick = 0;
  const tFind = () => S.terms.find(t => t.id === tAct) || null;
  const tTree = st => { try { return K.termOf(st.src); } catch (e) { return null; } };
  const tLast = T => T.steps[T.steps.length - 1];
  const tViewOf = st => { const x = tTree(st); return x ? K.fracView(x) : null; };
  const tPar = (f, h) => (f.t === '+' || (f.t === 'n' && f.r.p < 0n) || f.t === 'neg' ? `(${h})` : h);
  const zielOf = T => { const z = String(T.ziel || '').toLowerCase(), m = z.match(/^erweitern\D*(\d+)?/); return /^k/.test(z) ? { k: 'kuerzen', say: 'Kürze vollständig.' } : m ? { k: 'erweitern', d: m[1] ? BigInt(m[1]) : null, say: m[1] ? `Erweitere auf den Nenner ${m[1]}.` : 'Erweitere den Bruch.' } : /^v/.test(z) ? { k: 'vereinfachen', say: 'Vereinfache den Term.' } : null; };
  /** erreicht der letzte Schritt das Ziel der Aufgabe? */
  function tDone(T) {
    const st = tLast(T), v = tViewOf(st), z = zielOf(T); if (st.st === 'falsch' || T.steps.length < 2) return false;
    if (!z || z.k === 'vereinfachen') return false;
    if (z.k === 'kuerzen') return !!v && !(st.xn || []).length && K.isReduced(v);
    if (z.k === 'erweitern') return !!v && z.d != null && K.denomCoef(v) === z.d;
    return false;
  }
  function tStepHtml(st, live) {
    const x = tTree(st); if (!x) return '<i>?</i>'; const v = K.fracView(x), xn = st.xn || [], xd = st.xd || [];
    if (!v || (!live && !xn.length && !xd.length)) return K.toHtml(x, '', { dec: K.hasUnits(x) });
    const chips = (s, L, X) => (L.length ? L.map((f, i) => {
      const struck = X.includes(i), sel = live && tSel && tSel.s === s && tSel.i === i, cls = 'rw-tf ' + (f.t === 'n' ? 'num' : f.t === 'v' ? 'var' : 'oth') + (struck ? ' x' : '') + (sel ? ' sel' : '');
      return (i ? '<span class="rw-o">·</span>' : '') + `<span class="${cls}"${live && !struck ? ` data-tfa="${s}${i}"` : ''}>${tPar(f, K.toHtml(f))}${struck ? '<i class="rw-tx"></i>' : ''}</span>`;
    }).join('') : '<span class="rw-tf">1</span>');
    return (v.sg < 0 ? '<span class="rw-o">−</span>' : '') + `<span class="rw-f"><span class="rw-fn">${chips('n', v.n, xn)}</span><span class="rw-fd">${chips('d', v.d, xd)}</span></span>`;
  }
  const tChain = (T, live) => T.steps.map((st, i) => { const last = i === T.steps.length - 1, nt = st.note && !/^(Aufgabe|Term)$/.test(st.note) ? st.note : '';
    return `${i ? '<span class="rw-o"> = </span>' : ''}<span class="rw-tst${st.st === 'falsch' && feedback ? ' bad' : ''}"><span class="rw-tm">${tStepHtml(st, live && last)}</span>${nt ? `<span class="nt">${esc(nt)}</span>` : ''}</span>`; }).join('');
  function termsHtml() {
    if (!S.terms.length) return '';
    if (!tFind()) tAct = S.terms[S.terms.length - 1].id;
    let h = `<div class="rw-sec" data-terms><div class="rw-lab">${S.terms.length === 1 ? 'Term' : 'Terme'}</div>`;
    for (const T of S.terms) {
      const act = !readonly && T.id === tAct;
      if (!act) { h += `<div class="rw-tcard" data-tcard="${T.id}"><div class="rw-tchain">${tChain(T, false)}</div></div>`; continue; }
      const st = tLast(T), bad = st.st === 'falsch', v = bad ? null : tViewOf(st), z = zielOf(T), pend = (st.xn || []).length, done = tDone(T); let b = '';
      const sf = tSel && v ? v[tSel.s][tSel.i] : null;
      if (v && pend) b += `<button class="rw-b pri" data-ta="rest">${ic('pen')} Rest hinschreiben</button>`;
      if (v && !pend && sf && K.isComposite(sf)) b += `<button class="rw-b pri" data-ta="split">Zerlegen</button>`;
      if (v && !pend) b += `<button class="rw-b" data-ta="kmit">Kürzen mit …</button><button class="rw-b" data-ta="emit">Erweitern mit …</button>`;
      if (v && !pend && (v.n.filter(f => f.t === 'n').length > 1 || v.d.filter(f => f.t === 'n').length > 1)) b += `<button class="rw-b" data-ta="tidy">${ic('sum')} Zahlen ausrechnen</button>`;
      if (!pend) b += `<button class="rw-b" data-ta="type">${ic('pen')} Schritt schreiben</button>`;
      if (v && !pend && (!z || z.k === 'kuerzen')) b += `<button class="rw-b" data-ta="check" title="Ist der Bruch vollständig gekürzt?">Gekürzt?</button>`;
      if (o.onResult && !pend && st.st !== 'falsch' && T.steps.length > 1 && (!z || done)) b += `<button class="rw-b good" data-ta="result">${ic('check')} Ergebnis übernehmen</button>`;
      b += `<button class="rw-b" data-ta="undo" title="Rückgängig"${undo.length ? '' : ' disabled'}>${ic('undo')}</button>`;
      if (T.k !== 'start') b += `<button class="rw-b" data-ta="del" title="Term entfernen">${ic('trash')}</button>`;
      const hint = bad ? 'Dieser Schritt stimmt nicht – mach ihn rückgängig oder schreibe ihn neu.' : done ? `<span class="rw-tok">${ic('check')} ${z.k === 'kuerzen' ? 'Vollständig gekürzt!' : 'Geschafft!'}</span>`
        : pend ? 'Weiter wegheben – oder „Rest hinschreiben“.'
        : v ? `${z ? esc(z.say) + ' ' : ''}Tippe eine Zahl an, um sie zu zerlegen. Ziehe einen Faktor auf denselben Faktor auf der anderen Seite des Bruchstrichs – dann heben sich beide weg.`
        : `${z ? esc(z.say) + ' ' : ''}Schreibe den nächsten Schritt – die App prüft, ob er gleich viel wert ist.`;
      h += `<div class="rw-tcard act" data-tcur="${T.id}"><div class="rw-tchain">${tChain(T, !bad)}</div><div class="rw-ttools">${b}</div><div class="rw-thint">${hint}</div></div>`;
    }
    return h + '</div>';
  }
  /** neuen Schritt anhängen (note: Vermerk); ok: geprüft */
  function tPush(T, x, note, st) {
    T.steps.push({ src: K.toSrc(x), note, ...(st ? { st } : {}) }); tSel = null; changed(); draw();
    if (tDone(T)) { const z = zielOf(T); say(z.k === 'kuerzen' ? '✓ Vollständig gekürzt!' : '✓ Geschafft!', 'ok'); ev('term-ziel'); }
    requestAnimationFrame(() => body.querySelector('[data-tcur] .rw-tst:last-child')?.scrollIntoView({ block: 'nearest', inline: 'end' }));
  }
  function tRest(T) { const st = tLast(T), v = tViewOf(st); if (!v) return; tPush(T, K.fracBuild(K.dropAt(v, st.xn || [], st.xd || [])), 'weggehoben'); ev('term-weggehoben'); }
  function tCancel(T, i, j) { // Zähler-Faktor i gegen Nenner-Faktor j
    const st = tLast(T), v = tViewOf(st); if (!v) return;
    if (!K.canCancel(v, i, j)) { const a = K.toText(v.n[i]), b = K.toText(v.d[j]); say(`${a} und ${b} sind verschieden – wegheben geht nur bei gleichen Faktoren.${K.isComposite(v.n[i]) || K.isComposite(v.d[j]) ? ' Zerlege zuerst.' : ''}`, 'warn');
      for (const k of [`n${i}`, `d${j}`]) { const n = body.querySelector(`[data-tfa="${k}"]`); n?.classList.remove('shake'); void n?.offsetWidth; n?.classList.add('shake'); } tSel = null; return; }
    snap(); st.xn = [...(st.xn || []), i]; st.xd = [...(st.xd || []), j]; tSel = null;
    if (!K.cancelPairs(v, st.xn, st.xd).length) { changed(); tRest(T); return; } // nichts mehr gleich: Rest gleich hinschreiben
    changed(); draw();
  }
  function tSplit(T, parts) {
    const st = tLast(T), v = tViewOf(st); if (!v || !tSel) return; let nv; try { nv = K.splitAt(v, tSel.s, tSel.i, parts); } catch (e) { say(e.message, 'bad'); return; }
    snap(); const x = K.fracBuild(nv); closePop();
    if (st.note === 'zerlegt' && T.steps.length > 1) { st.src = K.toSrc(x); tSel = null; changed(); draw(); } else tPush(T, x, 'zerlegt');
    ev('term-zerlegt');
  }
  function tNumPick(title, go) {
    const N = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25, 50, 100];
    popup(title, `<div class="rw-tgrid">${N.map(n => `<button class="rw-b" data-n="${n}">${n}</button>`).join('')}<button class="rw-b wide" data-n="?">andere Zahl …</button></div>`, e => {
      const b = e.target.closest('[data-n]'); if (!b) return; closePop();
      if (b.dataset.n === '?') return tpOpen({ q: title, ok(x) { if (x.t !== 'n' || x.r.q !== 1n || x.r.p < 2n) return 'Gib eine natürliche Zahl ab 2 ein.'; return go(x.r.p); } });
      go(BigInt(b.dataset.n));
    });
  }
  function tAct2(a) {
    const T = tFind(); if (!T || readonly) return; const st = tLast(T), v = st.st === 'falsch' ? null : tViewOf(st);
    if (a === 'undo') return act('undo');
    if (a === 'del') { snap(); S.terms = S.terms.filter(t => t !== T); tAct = S.terms.length ? S.terms[S.terms.length - 1].id : null; tSel = null; changed(); draw(); return; }
    if (a === 'rest') return snap(), tRest(T);
    if (a === 'split') { const f = v && tSel && v[tSel.s][tSel.i]; if (!f || f.t !== 'n') return; const n = f.r.p < 0n ? -f.r.p : f.r.p, P = K.primes(n), SP = K.splits(n);
      const opt = SP.map(([p, q]) => ({ h: `${p} · ${q}`, parts: [p, q] })); if (P.length > 2) opt.push({ h: `Primfaktoren: ${P.join(' · ')}`, parts: P });
      return popup(`${n} zerlegen`, `<div class="rw-tgrid">${opt.map((x, i) => `<button class="rw-b${i === opt.length - 1 && P.length > 2 ? ' wide' : ''}" data-i="${i}" style="grid-column:span 2">${esc(x.h)}</button>`).join('')}</div>`, e => { const b = e.target.closest('[data-i]'); if (b) tSplit(T, opt[+b.dataset.i].parts); }); }
    if (a === 'kmit') return tNumPick('Kürzen mit …', k => { let nv; try { nv = K.reduceBy(v, k); } catch (e) { say(e.message, 'warn'); return e.message; } snap(); tPush(T, K.fracBuild(nv), `gekürzt mit ${k}`); ev('term-gekuerzt'); });
    if (a === 'emit') return tNumPick('Erweitern mit …', k => { let nv; try { nv = K.expandBy(v, k); } catch (e) { say(e.message, 'warn'); return e.message; } snap(); tPush(T, K.fracBuild(nv), `erweitert mit ${k}`); ev('term-erweitert'); });
    if (a === 'tidy') { snap(); tPush(T, K.fracBuild(K.tidy(v)), 'ausgerechnet'); return; }
    if (a === 'check') { if (!v) return; if (K.isReduced(v)) say('✓ Vollständig gekürzt – Zähler und Nenner haben keinen gemeinsamen Teiler mehr.', 'ok'); else say('Da geht noch was: Zähler und Nenner haben noch einen gemeinsamen Teiler.', 'warn'); ev('term-pruefen'); return; }
    if (a === 'type') { const good = [...T.steps].reverse().find(y => y.st !== 'falsch') || st, x0 = tTree(good); return tpOpen({ q: 'Nächster Schritt – schreibe den Term um', init: tTree(st) || x0, ok(x) { const okk = x0 ? K.sameExpr(x0, x) : false; snap(); tPush(T, x, 'umgeformt', feedback ? (okk ? 'ok' : 'falsch') : null); if (feedback && !okk) say('Dieser Term ist nicht gleich viel wert wie der vorige – rechne nach.', 'bad'); ev('term-umgeformt'); } }); }
    if (a === 'result') { const x = tTree(st); if (!x) return; try { o.onResult(K.toText(x).replace(/\s+/g, ''), ''); say('Ergebnis in das Antwortfeld übernommen.', 'ok'); } catch (e) { } return; }
  }
  function tTap(s, i) { // Faktor antippen: auswählen; zweiter Faktor auf der anderen Seite: wegheben
    const T = tFind(); if (!T) return;
    if (tSel && tSel.s === s && tSel.i === i) tSel = null;
    else if (tSel && tSel.s !== s) { const n = s === 'n' ? i : tSel.i, d = s === 'd' ? i : tSel.i; return tCancel(T, n, d); }
    else tSel = { s, i };
    draw();
  }
  // Klicks im Bereich der Terme gehören nur der Werkstatt (vor dem allgemeinen Klick-Verteiler)
  el.addEventListener('click', e => {
    const t = e.target, box = t.closest('[data-terms]'); if (!box || kb || tPad) return; e.stopPropagation();
    if (Date.now() - tNoClick < 400) return;
    const c = t.closest('[data-tcard]'); if (c && !readonly) { tAct = c.dataset.tcard; tSel = null; draw(); return; }
    const b = t.closest('[data-ta]'); if (b && !b.disabled) { tAct2(b.dataset.ta); return; }
    const f = t.closest('[data-tfa]'); if (f) { tTap(f.dataset.tfa[0], +f.dataset.tfa.slice(1)); return; }
    if (tSel) { tSel = null; draw(); }
  }, true);
  // Ziehen: Faktor auf den gleichen Faktor der anderen Seite → wegheben
  body.addEventListener('pointerdown', e => {
    const f = e.target.closest('[data-tfa]'); if (!f || readonly || kb || tPad) return; e.stopPropagation();
    tDrag = { k: f.dataset.tfa, el: f, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, over: null };
    try { f.setPointerCapture(e.pointerId); } catch (er) { }
  }, true);
  body.addEventListener('pointermove', e => {
    const D = tDrag; if (!D || e.pointerId !== D.id) return; e.stopPropagation();
    if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return; D.on = true; D.g = document.createElement('div'); D.g.className = 'rw-tghost'; D.g.innerHTML = D.el.innerHTML; document.body.appendChild(D.g); D.el.classList.add('drag'); }
    e.preventDefault(); D.g.style.left = e.clientX + 'px'; D.g.style.top = e.clientY + 'px';
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-tfa]'), ok = hit && hit.dataset.tfa[0] !== D.k[0] ? hit : null;
    if (D.over !== ok) { D.over?.classList.remove('hit'); ok?.classList.add('hit'); D.over = ok; }
  }, true);
  const tUp = e => {
    const D = tDrag; if (!D || e.pointerId !== D.id) return; tDrag = null; e.stopPropagation();
    D.g?.remove(); D.el.classList.remove('drag'); D.over?.classList.remove('hit');
    if (!D.on) return; tNoClick = Date.now();
    if (e.type === 'pointercancel' || !D.over) return;
    const a = D.k, b = D.over.dataset.tfa, n = a[0] === 'n' ? +a.slice(1) : +b.slice(1), d = a[0] === 'd' ? +a.slice(1) : +b.slice(1); const T = tFind(); if (T) tCancel(T, n, d);
  };
  body.addEventListener('pointerup', tUp, true); body.addEventListener('pointercancel', tUp, true);

  /* ----- Term-Pad: Eingabe wie am Taschenrechner – a/b legt einen Bruch an (Zähler oben), ▲ ▼ wechselt, ◀ ▶ wandert durch Zähler, Nenner, Hochzahl ----- */
  const tpEl = document.createElement('div'); tpEl.className = 'rw-tpad'; tpEl.hidden = true; kbEl.before(tpEl);
  const SL = { fr: ['n', 'd'], pw: ['e'], rt: ['x'] };
  const tO = v => ({ k: 'o', v });
  function tpFrom(n, min = 0) { // Baum → Eingabe (zum Weiterschreiben des letzten Schritts)
    const par = (L, p) => (p < min ? [tO('('), ...L, tO(')')] : L);
    switch (n.t) {
      case 'n': { if (n.r.p < 0n) return par([tO('-'), ...tpFrom(K.N({ p: -n.r.p, q: n.r.q }), 3)], 2); if (n.r.q === 1n) return [{ k: 'n', v: String(n.r.p) }]; const s = K.numText(n.r); return /^[\d,]+$/.test(s) ? [{ k: 'n', v: s }] : [{ k: 'fr', n: [{ k: 'n', v: String(n.r.p) }], d: [{ k: 'n', v: String(n.r.q) }] }]; }
      case 'v': return [{ k: 'v', v: n.n }];
      case 'U': return [{ k: 'U', f: n.f.map(x => x.slice()) }];
      case '+': return par(n.a.flatMap((k, i) => (k.t === 'neg' ? [tO('-'), ...tpFrom(k.x, 2)] : [...(i ? [tO('+')] : []), ...tpFrom(k, 2)])), 1);
      case 'neg': return par([tO('-'), ...tpFrom(n.x, 3)], 2);
      case '*': return par(n.a.flatMap((k, i) => { const L = tpFrom(k, 3); if (!i || k.t === 'U') return L; const prev = n.a[i - 1]; return prev.t === 'n' && L[0].k !== 'n' && L[0].k !== 'fr' ? L : [tO('*'), ...L]; }), 3);
      case '/': return n.inl ? par([...tpFrom(n.n, 4), tO(':'), ...tpFrom(n.d, 4)], 3) : [{ k: 'fr', n: tpFrom(n.n), d: tpFrom(n.d) }];
      case '^': return [...tpFrom(n.b, 5), { k: 'pw', e: tpFrom(n.e) }];
      case 'sqrt': return [{ k: 'rt', x: tpFrom(n.x) }];
    }
    return [];
  }
  const tpNeed = r => { if (!r.length) throw new Error('Ein Feld ist noch leer.'); return tpTok(r); };
  const tpTok = row => row.flatMap(it => (it.k === 'fr' ? [tO('('), tO('('), ...tpNeed(it.n), tO(')'), tO('/'), tO('('), ...tpNeed(it.d), tO(')'), tO(')')]
    : it.k === 'pw' ? [tO('^'), tO('('), ...tpNeed(it.e), tO(')')] : it.k === 'rt' ? [{ k: 'f', v: 'sqrt' }, tO('('), ...tpNeed(it.x), tO(')')] : [{ ...it }]));
  const tpParse = () => { try { if (!tPad.root.length) return { err: '' }; const x = K.parseTokens(tpTok(tPad.root)); return { val: x }; } catch (e) { return { err: e.message }; } };
  function tpParents() { const M = new Map(), walk = r => r.forEach((it, idx) => { for (const s of SL[it.k] || []) { M.set(it[s], { row: r, idx, it, s }); walk(it[s]); } }); walk(tPad.root); return M; }
  function tpOpen(k) {
    if (kb) kbClose(); closePop(); const root = k.init ? tpFrom(k.init) : [];
    tPad = { q: k.q || '', ok: k.ok, root, cur: { row: root, i: root.length }, abc: false, err: '' }; tpEl.hidden = false;
    document.addEventListener('keydown', tpKeyDown, true); tpDraw(); drawTools();
  }
  function tpClose() { tPad = null; tpEl.hidden = true; tpEl.innerHTML = ''; document.removeEventListener('keydown', tpKeyDown, true); drawTools(); }
  function tpDraw() {
    const P = tPad; if (!P) return; const rows = [];
    const car = '<span class="rw-car"></span>';
    const tokH = it => it.k === 'n' ? it.v : it.k === 'v' ? symHtml(it.v) : it.k === 'U' ? `<span class="rw-u"> ${esc(K.unitText(it.f))}</span>` : ({ '*': '·', '-': '−', ':': ' : ', '+': ' + ' })[it.v] || esc(it.v);
    const row = r => { const id = rows.push(r) - 1, on = P.cur.row === r;
      if (!r.length && r !== P.root) return `<span class="tp-row" data-tr="${id}"><span class="tp-slot${on ? ' on' : ''}" data-tr="${id}"></span>${on ? car : ''}</span>`;
      return `<span class="tp-row" data-tr="${id}">${r.map((it, i) => (on && P.cur.i === i ? car : '') + (it.k === 'fr' ? `<span class="rw-f"><span class="rw-fn">${row(it.n)}</span><span class="rw-fd">${row(it.d)}</span></span>`
        : it.k === 'pw' ? `<sup>${row(it.e)}</sup>` : it.k === 'rt' ? `<span class="rw-q">√<span class="rw-qi">${row(it.x)}</span></span>` : `<span class="tp-t" data-tt="${id}:${i}">${tokH(it)}</span>`)).join('')}${on && P.cur.i >= r.length ? car : ''}</span>`; };
    const inH = row(P.root); P.rows = rows; const r = tpParse();
    const K8 = (l, k, c = '', t = '') => `<button class="rw-k ${c}" data-tk="${esc(k)}"${t ? ` title="${esc(t)}" aria-label="${esc(t)}"` : ''}>${l}</button>`;
    const AB = '<span style="font-size:15px">a/b</span>';
    let keys;
    if (P.abc) keys = 'abcdefghijklmnopqrstuvwxyz'.split('').map(c => K8(`<i style="font-family:'Times New Roman',serif">${c}</i>`, 'v:' + c, 'v')).join('') + K8('π', 'v:π', 'v') + K8('123', 'abc', 'sm on') + K8(ic('back'), 'bs', '', 'Löschen') + K8(ic('check'), 'ok', 'ok w3', 'Fertig');
    else keys = K8('7', '7') + K8('8', '8') + K8('9', '9') + K8('+', 'o:+', 'o') + K8('−', 'o:-', 'o') + K8(ic('back'), 'bs', '', 'Löschen')
      + K8('4', '4') + K8('5', '5') + K8('6', '6') + K8('·', 'o:*', 'o') + K8(':', 'o::', 'o') + K8('(', 'o:(', 'o')
      + K8('1', '1') + K8('2', '2') + K8('3', '3') + K8(AB, 'fr', 'on', 'Bruch: Zähler oben, Nenner unten') + K8('x²', 'sq', '', 'Quadrat') + K8(')', 'o:)', 'o')
      + K8('0', '0') + K8(',', ',') + K8('xⁿ', 'pw', '', 'Hochzahl') + K8('√', 'rt', '', 'Wurzel') + K8(ic('left'), 'left', '', 'nach links') + K8(ic('right'), 'right', '', 'nach rechts')
      + K8('<i style="font-family:\'Times New Roman\',serif">x</i>', 'v:x', 'v') + K8('<i style="font-family:\'Times New Roman\',serif">y</i>', 'v:y', 'v') + K8('abc', 'abc', 'sm', 'Buchstaben') + K8('▲', 'up', '', 'in den Zähler') + K8('▼', 'down', '', 'in den Nenner') + K8('Abbrechen', 'esc', 'sm')
      + K8(ic('check'), 'ok', 'ok w6', 'Fertig');
    tpEl.innerHTML = `<div class="rw-kq">${esc(P.q)}</div><div class="rw-tin" data-tin>${inH}</div><div class="rw-pv"><span class="err">${esc(P.err || (P.root.length ? r.err || '' : ''))}</span></div><div class="rw-keys">${keys}</div>`;
  }
  function tpKey(key) {
    const P = tPad; if (!P) return; const c = P.cur, r = c.row, ins = it => { r.splice(c.i, 0, it); c.i++; }, prev = () => r[c.i - 1]; P.err = '';
    const M = tpParents();
    if (/^[0-9]$/.test(key)) { const p = prev(); if (p && p.k === 'n') p.v += key; else ins({ k: 'n', v: key }); }
    else if (key === ',') { const p = prev(); if (p && p.k === 'n') { if (!p.v.includes(',')) p.v += ','; } else ins({ k: 'n', v: '0,' }); }
    else if (key.startsWith('o:')) ins(tO(key.slice(2)));
    else if (key.startsWith('v:')) ins({ k: 'v', v: key.slice(2) });
    else if (key === 'fr') { // wie am Taschenrechner: was direkt davor steht (6x, (a+b), x²) wird der Zähler – sonst leerer Bruch, Cursor im Zähler
      let j = c.i; const atom = it => it && (it.k === 'n' || it.k === 'v' || it.k === 'pw' || it.k === 'rt' || it.k === 'U');
      for (;;) { const it = r[j - 1]; if (atom(it)) { j--; continue; } if (it && it.k === 'o' && it.v === ')') { let d = 0, q = j - 1; for (; q >= 0; q--) { const y = r[q]; if (y.k === 'o' && y.v === ')') d++; else if (y.k === 'o' && y.v === '(' && !--d) break; } if (q < 0) break; j = q; continue; } break; }
      if (j < c.i && r[j].k !== 'pw') { const num = r.splice(j, c.i - j); if (num.length > 2 && num[0].k === 'o' && num[0].v === '(' && num[num.length - 1].k === 'o' && num[num.length - 1].v === ')') { let d = 0, whole = true; num.forEach((y, q) => { if (y.k === 'o' && y.v === '(') d++; else if (y.k === 'o' && y.v === ')' && !--d && q < num.length - 1) whole = false; }); if (whole) num.splice(0, 1), num.pop(); } // (a+b) a/b → Zähler a+b
        const f = { k: 'fr', n: num, d: [] }; r.splice(j, 0, f); P.cur = { row: f.d, i: 0 }; }
      else { const f = { k: 'fr', n: [], d: [] }; ins(f); P.cur = { row: f.n, i: 0 }; } }
    else if (key === 'sq') ins({ k: 'pw', e: [{ k: 'n', v: '2' }] });
    else if (key === 'pw') { const f = { k: 'pw', e: [] }; ins(f); P.cur = { row: f.e, i: 0 }; }
    else if (key === 'rt') { const f = { k: 'rt', x: [] }; ins(f); P.cur = { row: f.x, i: 0 }; }
    else if (key === 'right') {
      if (c.i < r.length) { const it = r[c.i], sl = SL[it.k]; if (sl) P.cur = { row: it[sl[0]], i: 0 }; else c.i++; }
      else { const pa = M.get(r); if (pa) { const sl = SL[pa.it.k], k = sl.indexOf(pa.s); P.cur = k < sl.length - 1 ? { row: pa.it[sl[k + 1]], i: 0 } : { row: pa.row, i: pa.idx + 1 }; } }
    } else if (key === 'left') {
      if (c.i > 0) { const it = r[c.i - 1], sl = SL[it.k]; if (sl) { const rr = it[sl[sl.length - 1]]; P.cur = { row: rr, i: rr.length }; } else c.i--; }
      else { const pa = M.get(r); if (pa) { const sl = SL[pa.it.k], k = sl.indexOf(pa.s); if (k > 0) { const rr = pa.it[sl[k - 1]]; P.cur = { row: rr, i: rr.length }; } else P.cur = { row: pa.row, i: pa.idx }; } }
    } else if (key === 'up' || key === 'down') {
      let rr = r, pa; while ((pa = M.get(rr))) { if (pa.it.k === 'fr' && pa.s === (key === 'down' ? 'n' : 'd')) { const to = pa.it[key === 'down' ? 'd' : 'n']; P.cur = { row: to, i: Math.min(rr === r ? c.i : to.length, to.length) }; break; } rr = pa.row; }
    } else if (key === 'bs') {
      if (c.i > 0) { const it = r[c.i - 1];
        if (it.k === 'n' && it.v.length > 1) it.v = it.v.slice(0, -1);
        else if (SL[it.k] && SL[it.k].some(s => it[s].length)) { const rr = it[SL[it.k][SL[it.k].length - 1]]; P.cur = { row: rr, i: rr.length }; }
        else { r.splice(c.i - 1, 1); c.i--; } }
      else { const pa = M.get(r); if (pa) { const it = pa.it;
        if (SL[it.k].every(s => !it[s].length)) { pa.row.splice(pa.idx, 1); P.cur = { row: pa.row, i: pa.idx }; }
        else if (it.k === 'fr' && pa.s === 'd' && !it.d.length) { pa.row.splice(pa.idx, 1, ...it.n); P.cur = { row: pa.row, i: pa.idx + it.n.length }; } // Bruch wieder auflösen
        else if (it.k === 'fr' && pa.s === 'd') P.cur = { row: it.n, i: it.n.length };
        else P.cur = { row: pa.row, i: pa.idx }; } }
    } else if (key === 'abc') P.abc = !P.abc;
    else if (key === 'esc') return tpClose();
    else if (key === 'ok') { const x = tpParse(); if (!x.val) { P.err = x.err || 'Hier steht noch nichts.'; return tpDraw(); } const res = P.ok(x.val); if (typeof res === 'string') { if (tPad === P) { P.err = res; tpDraw(); } return; } if (tPad === P) tpClose(); return; }
    if (P.abc && key.startsWith('v:')) P.abc = false;
    tpDraw();
  }
  function tpKeyDown(e) {
    if (!tPad || !el.isConnected || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; let key = null;
    if (/^[0-9]$/.test(k)) key = k; else if (k === ',' || k === '.') key = ','; else if ('+-():'.includes(k)) key = 'o:' + k; else if (k === '*') key = 'o:*'; else if (k === '/') key = 'fr'; else if (k === '^') key = 'pw';
    else if (k === 'Backspace') key = 'bs'; else if (k === 'ArrowLeft') key = 'left'; else if (k === 'ArrowRight') key = 'right'; else if (k === 'ArrowUp') key = 'up'; else if (k === 'ArrowDown') key = 'down'; else if (k === 'Enter') key = 'ok'; else if (k === 'Escape') key = 'esc'; else if (/^[a-zA-Zπ]$/.test(k)) key = 'v:' + k;
    if (key) { e.preventDefault(); e.stopPropagation(); tpKey(key); }
  }
  tpEl.addEventListener('click', e => {
    e.stopPropagation(); const P = tPad; if (!P) return; const t = e.target;
    const k = t.closest('[data-tk]'); if (k) { tpKey(k.dataset.tk); return; }
    const tt = t.closest('[data-tt]'); if (tt) { const [ri, i] = tt.dataset.tt.split(':').map(Number), b = tt.getBoundingClientRect(); P.cur = { row: P.rows[ri], i: i + (e.clientX > b.left + b.width / 2 ? 1 : 0) }; tpDraw(); return; }
    const tr = t.closest('[data-tr]'); if (tr) { const rr = P.rows[+tr.dataset.tr]; P.cur = { row: rr, i: rr.length }; tpDraw(); return; }
    if (t.closest('[data-tin]')) { P.cur = { row: P.root, i: P.root.length }; tpDraw(); }
  });
  /* Bewegliche Teile einer Seite: Summanden; sonst Faktoren, Zähler/Nenner (bzw. deren Faktoren). kids: Teile eines Summanden (nur zum Auswählen) */
  const isProd = x => x.t === '*' && !x.q;
  function partsOf(x, p) {
    if (x.t === 'neg') return partsOf(x.x, [...p, 0]);
    if (isProd(x)) return x.a.map((c, i) => ({ p: [...p, i], node: c }));
    if (x.t === '/' && !x.inl) return [0, 1].flatMap(k => { const part = k ? x.d : x.n; if (isProd(part)) return part.a.map((c, i) => ({ p: [...p, k, i], node: c })); if (!k && part.t === 'n' && part.r.p === 1n && part.r.q === 1n) return []; return [{ p: [...p, k], node: part }]; });
    return [];
  }
  function unitsOf(eq, s) {
    const X = eq[s];
    if (X.t === '+') return X.a.map((c, i) => ({ p: [i], node: c, kids: partsOf(c, [i]) }));
    const L = partsOf(X, []); return L.length ? L.map(u => ({ ...u, kids: [] })) : [{ p: [], node: X, kids: [] }];
  }
  const PAL = ['#4f46e5', '#0f8a6a', '#d0582c', '#c0367a', '#2f7fd6', '#a76a00', '#6d28d9', '#0e7490'];
  const pkey = (s, p) => s + (p.length ? '.' + p.join('.') : '');
  const nodeEl = (st, key) => st.querySelector(`[data-pp="${key}"]`) || st.querySelector(`[data-p="${key}"]`);
  /** aktuelle Zeile einpassen (Vergrößerung, höchstens so breit wie der Platz) und Stäbe mit Griffen setzen */
  /** Rechenwaage: Balken, Säule und Fäden hinter der Gleichung; die Schalen sind die beiden Seiten selbst (CSS) */
  function drawScale(stage, eqn) {
    const sb = stage.getBoundingClientRect(), sides = ['l', 'r'].map(s2 => eqn.querySelector(`:scope > .rw-s[data-s="${s2}"]`)), eqs = eqn.querySelector(':scope > .rw-eq'); if (sides.some(x => !x) || !eqs) return;
    const R = sides.map(x => x.getBoundingClientRect()), E = eqn.getBoundingClientRect(), Q = eqs.getBoundingClientRect(), X = v => v - sb.left + stage.scrollLeft, Y = v => v - sb.top;
    const cx = X((Q.left + Q.right) / 2), top = Y(Math.min(R[0].top, R[1].top)), by = Math.max(10, top - 40), base = Y(E.bottom) + 8, rim = R.map(r => Y(r.bottom) + 2), ends = R.map(r => X((r.left + r.right) / 2));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'rw-scale'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<line class="pil" x1="${cx}" y1="${by}" x2="${cx}" y2="${base}"/><path class="foot" d="M${cx - 30} ${base + 8} L${cx - 14} ${base} L${cx + 14} ${base} L${cx + 30} ${base + 8} Z"/>`
      + R.map((r, i) => `<g class="str s${i ? 'r' : 'l'}"><line x1="${ends[i]}" y1="${by}" x2="${X(r.left) - 12}" y2="${rim[i]}"/><line x1="${ends[i]}" y1="${by}" x2="${X(r.right) + 12}" y2="${rim[i]}"/></g>`).join('')
      + `<line class="beam" x1="${ends[0]}" y1="${by}" x2="${ends[1]}" y2="${by}"/><circle class="piv" cx="${cx}" cy="${by}" r="6"/><line class="needle" x1="${cx}" y1="${by}" x2="${cx}" y2="${by - 16}"/>`;
    stage.insertBefore(svg, stage.firstChild);
  }
  function layoutAct() {
    const line = body.querySelector('.rw-line.act'); if (!line) return; const stage = line.querySelector('.rw-stage'), eqn = stage && stage.querySelector('.rw-eqn'); if (!stage || !eqn) return;
    let fs = BASE * pref.zoom; eqn.style.fontSize = fs + 'px';
    for (let i = 0; i < 12 && eqn.scrollWidth > eqn.clientWidth + 1 && fs > BASE; i++) { fs = Math.max(BASE, fs * .9); eqn.style.fontSize = fs + 'px'; }
    stage.querySelectorAll('.rw-stk, .rw-ul, .rw-gp, .rw-scale').forEach(x => x.remove()); stage.style.paddingBottom = '';
    if (WAAGE) drawScale(stage, eqn);
    const A = actLine(), eq = draft || eqOf(A); if (!eq || !manip) return;
    const sb = stage.getBoundingClientRect(), d = Math.round(40 + 8 * (pref.zoom - 1.5)), gap = 8, units = []; let kids = [];
    { // Griffe: einzelne Teile (in „frei“ jedes Element) und gekoppelte Gruppen; eine geöffnete Gruppe zeigt ihre Teile gestrichelt
      freiHandles(eq).forEach(h => units.push({ key: h.key, s: h.s, node: h.node, el: h.el, gi: h.gi, kids: h.kids || [] })); units.forEach((u, i) => { u.col = PAL[i % PAL.length]; });
      const og = units.find(u => u.gi != null && u.gi === openG);
      if (factorM) { // Ausklammern: Kopplung grau, ihre Elemente als einzelne Kugeln, gewählter Faktor als eine Kugel
        units.forEach(u => { u.grey = 1; u.nodrag = 1; }); const s2 = factorM.s, P = [...factorM.picked];
        kids = factorM.atoms.filter(p => !factorM.picked.has(p.join('.'))).map(p => ({ key: pkey(s2, p), s: s2, node: K.getAt(eq[s2], p), el: [pkey(s2, p)], col: '#64748b', kid: 1 }));
        if (P.length) { const ps = P.map(k => k.split('.').map(Number)); kids.push({ key: 'fac', s: s2, node: ps.length === 1 ? K.getAt(eq[s2], ps[0]) : K.mul(ps.map(p => K.getAt(eq[s2], p))), el: ps.map(p => pkey(s2, p)), col: '#d97706', kid: 1, fac: 1 }); }
      }
      else if (og) kids = gAtoms(eq, groups[openG]).map(p => ({ key: pkey(og.s, p), s: og.s, node: K.getAt(eq[og.s], p), el: [pkey(og.s, p)], col: og.col, kid: 1, nodrag: 1 }));
    }
    const geom = L => L.map(u => { const els = (u.el || [u.key]).map(k => nodeEl(stage, k)).filter(Boolean); if (!els.length) return null; const R = els.map(n => n.getBoundingClientRect()), l = Math.min(...R.map(r => r.left)), rr = Math.max(...R.map(r => r.right)), bt = Math.max(...R.map(r => r.bottom));
      return { ...u, x: (l + rr) / 2 - sb.left, l: l - sb.left, w: rr - l, b: bt - sb.top }; }).filter(Boolean);
    const G = geom(units), GK = geom(kids); if (!G.length) return;
    const eqBottom = Math.max(...G.map(g => g.b)) + 2; G.forEach(g => { g.b = eqBottom; }); GK.forEach(g => { g.b = eqBottom; });
    const GAP = 12, rowY = k => eqBottom + 22 + d / 2 + k * (d + GAP); // Reihen ganz übereinander, nie überlappend
    const all = [...G, ...GK];
    // Griffe erst bauen und messen, dann so legen, dass sie sich nie berühren
    for (const g of all) {
      const b = document.createElement('button'); b.className = 'rw-gp' + (g.kid ? ' kid' : '') + (sel.includes(g.key) || (g.gi != null && g.gi === openG) ? ' sel' : '') + (g.nodrag ? ' nodrag' : '') + (g.grey ? ' grey' : '') + (g.fac ? ' fac' : '') + (sugKey && g.key === sugKey ? ' sug' : ''); b.dataset.gp = g.key; b.dataset.col = g.kid && !g.fac ? mixCol(g.col) : g.col;
      let t = K.toText(g.node); if (t.length > 6) t = t.slice(0, 5) + '…'; b.textContent = t; b.title = K.toText(g.node);
      const dd = g.kid ? Math.round(d * .82) : d; b.style.cssText = `left:0;top:0;visibility:hidden;min-width:${dd}px;height:${dd}px;max-width:${dd * 1.9}px;background:${g.kid && !g.fac ? mixCol(g.col) : g.col};border-radius:${dd / 2}px;font-size:${Math.round(dd * .34)}px`;
      stage.appendChild(b); g.btn = b;
    }
    all.forEach(g => { g.gw = Math.max(g.btn.offsetWidth, g.kid ? d * .82 : d); });
    // Staffeln: abwechselnd obere/untere Reihe (verschieden lange Stäbe). Ein Griff darf weder einen anderen Griff berühren
    // noch von einem Stab durchstochen werden; passt er nirgends an seine Stelle, weicht er seitlich aus (Stab mit Knick).
    const SW = stage.clientWidth;
    const P = [], NR = 3; // alle schon gelegten Griffe (Reihen absolut), auch die der geöffneten Teile
    const place = (L, rows0) => {
      const free = (gx, r, half) => P.every(q => { const qh = q.gw / 2;
        if (q.r === r) return gx + half + GAP <= q.gx - qh || gx - half - GAP >= q.gx + qh; // gleiche Reihe: nebeneinander mit Abstand
        if (q.r < r) return Math.abs(gx - q.gx) >= qh + 8;                                   // mein Stab läuft an q vorbei
        return Math.abs(q.gx - gx) >= half + 8; });                                          // qs Stab läuft an mir vorbei
      [...L].sort((a, b) => a.x - b.x).forEach((g, i) => { const half = g.gw / 2, lo = half + 2, hi = Math.max(lo, SW - half - 2), pref = [i % 2, 1 - i % 2, 2]; let best = null;
        for (let sh = 0; sh <= 600 && !best; sh += 4) for (const dir of sh ? [1, -1] : [1]) { const gx = g.x + dir * sh; if (gx < lo || gx > hi) continue;
          for (const r of pref) if (free(gx, rows0 + r, half)) { best = { gx, r }; break; } if (best) break; }
        if (!best) best = { gx: Math.min(hi, Math.max(lo, g.x)), r: NR - 1 };
        g.gx = best.gx; g.row = rows0 + best.r; P.push({ gx: g.gx, r: g.row, gw: g.gw }); });
      return Math.max(1, ...L.map(g => g.row - rows0 + 1)); };
    const nKid = GK.length ? place(GK, 0) : 0, nTop = place(G, nKid);
    const unl = openG >= 0 && !factorM ? 1 : 0; // eigene Reihe für „Entkoppeln“ unter allen Griffen
    const H = rowY(nKid + nTop - 1 + unl) + d / 2 + 6 - (eqBottom - 0); stage.style.paddingBottom = Math.max(0, H - (stage.clientHeight - eqBottom)) + 'px';
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'rw-stk'); svg.setAttribute('width', stage.clientWidth); svg.setAttribute('height', stage.clientHeight + 4);
    for (const g of all) {
      const gy = rowY(g.row), path = document.createElementNS(NS, 'path'), knee = g.b + Math.min(14, (gy - g.b) / 3);
      path.setAttribute('d', Math.abs(g.gx - g.x) < .5 ? `M${g.x} ${g.b + 2} V${gy - d / 2}` : `M${g.x} ${g.b + 2} V${knee} L${g.gx} ${knee + 8} V${gy - d / 2}`);
      path.setAttribute('fill', 'none'); path.setAttribute('stroke', g.col); path.setAttribute('stroke-width', g.kid ? 1.5 : 2); path.setAttribute('opacity', g.kid ? .75 : .7); if (g.kid) path.setAttribute('stroke-dasharray', '4 4');
      path.dataset.gp = g.key; svg.appendChild(path);
      if (!g.kid) { const ul = document.createElement('span'); ul.className = 'rw-ul'; ul.style.cssText = `left:${g.l}px;width:${g.w}px;top:${g.b}px;background:${g.col}`; stage.appendChild(ul); }
      const b = g.btn; b.dataset.len = Math.round(gy - g.b); b.dataset.ax = g.x; b.dataset.ay = g.b + 2; b.style.left = g.gx + 'px'; b.style.top = gy + 'px'; b.style.visibility = '';
    }
    stage.insertBefore(svg, stage.firstChild); svg.setAttribute('height', stage.scrollHeight);
    // Kreuz-Kopplung: die gekoppelten Teile in der Formel in der Farbe ihrer Kugel umrahmen (sie liegen nicht nebeneinander)
    for (const g of G) { if (g.gi == null || !groups[g.gi] || !groups[g.gi].x) continue; for (const k of g.el) { const n = nodeEl(stage, k); if (!n) continue; const r = n.getBoundingClientRect(), m = document.createElement('span'); m.className = 'rw-ul rw-xmark'; m.style.cssText = `left:${r.left - sb.left - 4}px;top:${r.top - sb.top - 2}px;width:${r.width + 8}px;height:${r.height + 4}px;border-color:${g.col}`; stage.appendChild(m); } }
    if (openG >= 0 && !factorM) { const og = all.find(g => g.gi === openG); if (og) { const u = document.createElement('button'); u.className = 'rw-unl'; u.dataset.a = 'unlink'; u.innerHTML = ic('unlink') + 'Entkoppeln'; u.style.top = rowY(nKid + nTop) + 'px'; stage.appendChild(u); u.style.left = Math.max(4, Math.min(og.gx - u.offsetWidth / 2, stage.clientWidth - u.offsetWidth - 4)) + 'px'; } }
  }
  const mixCol = c => { const n = parseInt(c.slice(1), 16), m = v => Math.round(v + (255 - v) * .35); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; };
  const toEnd = () => { requestAnimationFrame(() => { const a = body.querySelector('.rw-line.act'); if (!a) return; const r = a.getBoundingClientRect(), br = body.getBoundingClientRect();
    // nur den Rechenweg-Bereich scrollen, nie die ganze Seite (scrollIntoView zog im Lernpfad die Seite mit)
    let d = 0; if (r.height > br.height - 12 || r.bottom > br.bottom - 6) d = r.bottom - br.bottom + 6; else if (r.top < br.top + 6) d = r.top - br.top - 6;
    if (d) body.scrollTop += d; }); };
  function drawTools() {
    el.classList.toggle('rw-typing', !!kb || !!tPad); const lt0 = body.querySelector('.rw-line.act .rw-ltools'); if (lt0) lt0.hidden = !!kb; if (kb || tPad) { tools.hidden = true; return; } tools.hidden = false;
    if (readonly) { tools.innerHTML = `<span class="rw-empty" style="padding:4px">Nur ansehen · ${S.lines.length} ${S.lines.length === 1 ? 'Zeile' : 'Zeilen'}</span>`; return; }
    const A = actLine(), eq = eqOf(A); let h = `<button class="rw-b" data-a="undo" title="Rückgängig"${undo.length ? '' : ' disabled'}>${ic('undo')}</button>`;
    if (trace) { // Umwandlung verfolgen: Schritt für Schritt bis zur Zieleinheit
      const T = trace, last = T.i >= T.steps.length - 1, note = T.steps[T.i].note;
      h = `<button class="rw-b pri" data-a="trnext">${last ? `${ic('check')} Fertig – in ${esc(T.to)}` : 'Nächster Schritt'}</button><button class="rw-b cancel" data-a="trx">Abbrechen</button>`
        + `<span class="rw-hint"><span class="rw-trstep">Schritt ${T.i} von ${T.steps.length - 1}</span>${note ? ` · ${esc(note)}` : ''}</span>`;
    } else if (manip && eq && factorM) { // Ausklammern: Faktor koppeln, dann OK
      h += `<span class="rw-hint">Kopple die Teile, die du ausklammern willst (Kugel auf Kugel) – eine einzelne Kugel tippst du an.</span>`;
      h += `<button class="rw-b good" data-a="factok"${factorM.picked.size ? '' : ' disabled'}>${ic('check')} OK</button><button class="rw-b cancel" data-a="factx">Abbrechen</button>`;
    } else if (manip && eq) {
      const OPS = [['+', '+'], ['-', '−'], ['*', '·'], [':', ':'], ['sq', 'x²'], ['sqrt', '√']], sg = GEF && !fop ? suggestion() : null;
      h += OPS.map(([k, n]) => `<button class="rw-b op${fop === k ? ' pulse' : ''}${sg && sg.op === k ? ' sug' : ''}" data-fop="${k}" title="${({ '+': 'Plus', '-': 'Minus', '*': 'Mal', ':': 'Geteilt', sq: 'Quadrieren', sqrt: 'Wurzel ziehen' })[k]}">${n}</button>`).join('');
      if (fop) {
        if (WAAGE) { const W = { '+': 'Auf beiden Seiten addieren …', '-': 'Auf beiden Seiten subtrahieren …', '*': 'Auf beiden Seiten multiplizieren mit …', ':': 'Auf beiden Seiten dividieren durch …', sq: 'Auf beiden Seiten quadrieren', sqrt: 'Auf beiden Seiten die Wurzel ziehen' }[fop];
          h += `<button class="rw-b both" data-a="beide" title="${fop === 'sq' || fop === 'sqrt' ? 'Jetzt ausführen' : 'Wert eingeben'}">${ic('waage')} ${W}</button><button class="rw-b cancel" data-a="fx">Abbrechen</button>`
            + `<span class="rw-hint">${fop === 'sq' || fop === 'sqrt' ? 'Tippe auf den Knopf – die Rechnung gilt für beide Schalen.' : 'Tippe auf eine Kugel, um ihren Term zu nehmen – oder auf den Knopf, um einen Wert einzugeben. Die Rechnung kommt in beide Schalen.'}</span>`;
        } else {
        if (!draft && !chip && !usel.length) h += `<button class="rw-b both" data-a="beide" title="Auf beiden Seiten dieselbe Rechnung">${ic('waage')} ${{ '+': 'Beide Seiten addieren …', '-': 'Beide Seiten subtrahieren …', '*': 'Beide Seiten multiplizieren mit …', ':': 'Beide Seiten dividieren durch …', sq: 'Beide Seiten quadrieren', sqrt: 'Auf beiden Seiten die Wurzel ziehen' }[fop] || 'Beide Seiten …'}</button>`;
        if (FREI && fop !== 'sq' && fop !== 'sqrt') h += chip ? `<span class="rw-chipn" data-chip title="Ziehe die Zahl in die Gleichung">${K.toHtml(chip, '', { dec: K.hasUnits(chip) })}</span>` : `<button class="rw-b" data-a="fchip">${ic('plus')} neue Zahl</button>`;
        if (draft || usel.length) h += `<button class="rw-b good" data-a="fok">${ic('check')} Übernehmen</button>`;
        h += `<button class="rw-b cancel" data-a="fx">Abbrechen</button>`;
        h += `<span class="rw-hint">${fop === 'sq' || fop === 'sqrt' ? 'Tippe an, was ' + (fop === 'sq' ? 'quadriert' : 'unter die Wurzel') + ' soll – noch einmal tippen nimmt mehr dazu.' : chip ? 'Ziehe die gelbe Zahl an die Stelle, wo sie hin soll – auch nacheinander auf beide Seiten.' : 'Zieh eine Kugel an die Stelle, wo sie hin soll – die Rechnung gilt für beide Seiten. Ganz nach rechts gezogen kommt mehr in die Klammer.'}</span>`;
        }
      } else if (openG >= 0 && groups[openG] && groups[openG].x) { // Kreuz-Kopplung: nur Zusammenfassen
        const R = crossCalc(crossParts(eq, groups[openG]));
        h += R ? `<button class="rw-b pri" data-a="xfold">${ic('sum')} Zusammenfassen</button><span class="rw-hint">${GEF ? 'Die App fasst nur die gekoppelten Teile zusammen – an ihrer Stelle.' : 'Du wählst, was übrig bleibt – nur die gekoppelten Teile ändern sich.'}</span>`
          : `<span class="rw-hint">Diese Faktoren haben nichts gemeinsam – entkoppeln und andere Kugeln aufeinanderziehen.</span>`;
      } else if (sel.length) {
        const T = selTarget(eq), x = T && T.target, many = sel.length > 1 || openG >= 0;
        if (x && !FREI && canExpand(x)) h += `<button class="rw-b pri" data-a="expand">${ic('sum')} Vereinfachen</button>`;
        else if (x && !FREI && K.hasNestedFrac(x)) h += `<button class="rw-b pri" data-a="flat" title="Bruch im Bruch zu einem einzigen Bruch machen">${ic('sum')} Zu einem Bruch zusammenfassen</button>`;
        else if (x && !FREI && foldsTo(x)) h += `<button class="rw-b pri" data-a="fold">${ic('sum')} Zusammenfassen</button>`;
        else if (x && !FREI && factorOf(x)) h += `<button class="rw-b pri" data-a="factor">${ic('sum')} Ausklammern</button>`;
        else if (x && selPairs(eq).length) h += `<button class="rw-b pri" data-a="weg">${ic('sum')} Wegheben</button>`;
        else if (x && (many || FREI) && !atomic(x)) h += `<button class="rw-b pri" data-a="combine">${ic('sum')} Zusammenfassen …</button>`;
        const selVar = sel.length === 1 ? nodeAt(eq, sel[0]) : null;
        if (selVar && selVar.t === 'v' && S.geg.some(g => g.s === selVar.n)) h += `<button class="rw-b pri" data-a="wert1">Wert einsetzen</button>`; // gegebene Größe: ihr Wert
        if (selVar && selVar.t === 'v' && replacements(selVar.n, A).some(r => r.note !== 'Wert eingesetzt')) h += `<button class="rw-b" data-a="replace">${ic('arrow')} Ersetzen</button>`; // andere Gleichung für dieselbe Größe
        if (sel.length === 1 && qtyPath(eq, sel[0])) h += `<button class="rw-b${sg && sg.btn === 'unit' ? ' sug' : ''}" data-a="unit">${ic('unit')} Einheit</button>`;
      } else {
        if (S.geg.some(g => K.varsOf(eq.l).concat(K.varsOf(eq.r)).includes(g.s))) h += `<button class="rw-b${sg && sg.btn === 'werte' ? ' sug' : ''}" data-a="werte">Werte einsetzen</button>`;
        h += `<button class="rw-b" data-a="swap" title="Seiten tauschen">${ic('swap')}</button>`;
        if (A) h += `<span class="rw-hint">${sg && sg.say ? esc(sg.say) : 'Kugel auf eine Kugel derselben Seite ziehen koppelt beide. Zum Verschieben erst eine Rechenart wählen.'}</span>`;
      }
    }
    const lt = body.querySelector('.rw-line.act .rw-ltools'); if (lt) { lt.innerHTML = h; h = ''; } // Zeilenleiste: Rückgängig, Rechenarten, Knöpfe zur Auswahl, Hinweis
    h += `<span class="rw-gap"></span>`;
    const res = eq ? K.resultOf(eq) : null;
    if (res && o.onResult && (!S.ges.length || S.ges.some(g => g.s === res.name))) h += `<button class="rw-b good" data-a="result">${ic('check')} Ergebnis übernehmen</button>`;
    if (A && FREI && !fop) h += `<button class="rw-b${manip ? '' : ' pri'}" data-a="next">${ic('pen')} Nächste Zeile</button>`;
    if (!fop && !factorM) h += `<button class="rw-b${S.lines.length && manip ? '' : !A && !S.terms.length ? ' pri' : ''}" data-a="new">${ic('plus')} ${S.lines.length ? 'Gleichung' : 'Gleichung schreiben'}</button>`;
    if (!fop && !factorM) h += `<button class="rw-b" data-a="term" title="Einen Term oder Bruch eingeben – mit Bruchtaste wie am Taschenrechner">${ic('plus')} Term</button>`;
    tools.innerHTML = h; tools.hidden = !/data-a=/.test(h); // unten nur, was nicht zur Zeile gehört (Gleichung, Ergebnis, Nächste Zeile)
  }
  /* ----- „frei“: Ablagestellen, neue Gleichung bauen, Vorschau ----- */
  const PH = () => ({ t: 'ph' });
  function dropPh(x) { // Platzhalter (verschobener Teil) entfernen und den Baum glätten
    switch (x.t) {
      case 'ph': case 'ph1': return null;
      case '+': { const L = x.a.map(dropPh).filter(Boolean); return !L.length ? null : L.length === 1 ? L[0] : K.add(L); }
      case '*': { if (x.q) return x; const L = x.a.map(dropPh).filter(Boolean); return !L.length ? (x.a.some(y => y.t === 'ph1') ? K.N(1) : null) : L.length === 1 ? L[0] : K.mul(L); }
      case 'neg': { const y = x.x.t === 'ph1' ? K.N(1) : dropPh(x.x); return y ? { t: 'neg', x: y } : null; }
      case '/': { const n = dropPh(x.n), d = dropPh(x.d); return !n && !d ? null : !d ? n : K.frac(n || K.N(1), d, x.inl); }
      case '^': { const b = dropPh(x.b); return b ? K.pow(b, dropPh(x.e) || K.N(1)) : null; }
      case 'sqrt': { const y = dropPh(x.x); return y ? K.sqrt(y) : null; }
    }
    return x;
  }
  const findPath = (x, target, p = []) => { if (x === target) return p; const k = K.kids(x); for (let i = 0; i < k.length; i++) { const r = findPath(k[i], target, [...p, i]); if (r) return r; } return null; };
  const summandsOf = (eq, s) => (eq[s].t === '+' ? eq[s].a.map((x, i) => ({ x, key: s + '.' + i })) : [{ x: eq[s], key: s }]);
  /* Elemente in „frei“: jede Zahl, Variable, Größe, Potenz und Wurzel einzeln; gekoppelte Gruppen = Knoten oder Teilmenge der Kinder einer Summe/eines Produkts */
  function atomsOf(x, p = []) {
    if (x.t === 'n' || x.t === 'v' || x.t === 'U' || x.t === '^' || x.t === 'sqrt' || (x.t === '*' && x.q)) return [p];
    if (x.t === 'neg') return atomsOf(x.x, [...p, 0]);
    return K.kids(x).flatMap((k, i) => atomsOf(k, [...p, i]));
  }
  const pre = (a, b) => a.length <= b.length && a.every((v, i) => v === b[i]);
  /** Grund-Griffe: in „frei“ jedes Element, sonst die Teile (Summanden, Faktoren, Zähler/Nenner) */
  const baseUnits = eq => ['l', 'r'].flatMap(s2 => atomsOf(eq[s2]).map(p => ({ s: s2, p, kids: [] })));
  const covers = (g, s2, p) => g.s === s2 && pre(g.pp, p) && (g.x ? g.x.some(r => pre([...g.pp, ...r], p)) : !g.idx || (p.length > g.pp.length && g.idx.includes(p[g.pp.length])));
  const gAtoms = (eq, g) => (g.x ? g.x.map(r => [...g.pp, ...r]) : baseUnits(eq).filter(b => covers(g, b.s, b.p)).map(b => b.p));
  const gNode = (eq, g) => { if (g.x) return crossNode(eq, g); const par = K.getAt(eq[g.s], g.pp); if (!g.idx) return par; const L = g.idx.map(i => par.a[i]); return L.length === 1 ? L[0] : par.t === '+' ? K.add(L) : K.mul(L); };
  const gSrc = g => (g.x ? g.x.map(r => pkey(g.s, [...g.pp, ...r])) : g.idx ? g.idx.map(i => pkey(g.s, [...g.pp, i])) : [pkey(g.s, g.pp)]);
  /** Griffe in „frei“: freie Elemente und Gruppen → { key, s, node, src: [Pfade], el: [Pfade für die Lage], atoms } */
  function freiHandles(eq) {
    const out = [];
    for (const { s: s2, p, kids } of baseUnits(eq)) { if (groups.some(g => covers(g, s2, p))) continue; out.push({ key: pkey(s2, p), s: s2, node: K.getAt(eq[s2], p), src: [pkey(s2, p)], el: [pkey(s2, p)], atoms: [p], kids }); }
    groups.forEach((g, i) => out.push({ key: 'g' + i, gi: i, s: g.s, node: gNode(eq, g), src: gSrc(g), el: gSrc(g), atoms: gAtoms(eq, g) }));
    return out;
  }
  /** zwei (oder mehr) Griffe koppeln → kleinster zusammenhängender Teil, der alle enthält */
  function couple(eq, keys, dry) {
    const H = freiHandles(eq), hs = keys.map(k => H.find(h => h.key === k)).filter(Boolean); if (hs.length < 2) return false;
    if (new Set(hs.map(h => h.s)).size > 1) { if (!dry) say('Koppeln geht nur auf einer Seite des „=“.'); return false; }
    const s2 = hs[0].s, atoms = hs.flatMap(h => h.atoms); let lca = atoms[0].slice(); for (const a of atoms) { let i = 0; while (i < lca.length && i < a.length && lca[i] === a[i]) i++; lca = lca.slice(0, i); }
    let node = K.getAt(eq[s2], lca), g;
    if ((node.t === '+' || (node.t === '*' && !node.q)) && atoms.every(a => a.length > lca.length)) { const ix = atoms.map(a => a[lca.length]), lo = Math.min(...ix), hi = Math.max(...ix), idx = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k); g = { s: s2, pp: lca, idx: idx.length === node.a.length ? null : idx }; }
    else g = { s: s2, pp: lca, idx: null };
    { const rel = atoms.map(a => a.slice(lca.length)), pos = rel.map(r => facPos(node, r)), wide = baseUnits(eq).filter(b => covers(g, b.s, b.p)).length > atoms.length;
      if (wide && rel.every(r => r.length) && pos.every(v => v != null) && (node.t === '/' || (node.t === '*' && !node.q)) && crossCalc(crossParts(eq, { s: s2, pp: lca, x: rel }))) g = { s: s2, pp: lca, x: rel }; }
    if (dry) return g;
    const mine = gAtoms(eq, g).map(a => a.join('.'));
    groups = groups.filter(o => !(o.s === s2 && gAtoms(eq, o).every(a => mine.includes(a.join('.'))))); groups.push(g); openG = -1; sel = []; saveG(); return groups.length - 1;
  }
  /* ---------- Kreuz-Kopplung: nur die Faktoren, die aufeinandergezogen wurden – auch über den Bruchstrich (Δt⁷ oben, Δt⁸ unten).
     Die Gleichung bleibt stehen; „Zusammenfassen“ ersetzt jeden Teil an seiner Stelle (wie Durchstreichen im Heft). ---------- */
  /** Lage eines Faktors unter dem gemeinsamen Knoten: +1 Zähler, −1 Nenner; null, wenn Summen, Wurzeln … dazwischen liegen */
  function facPos(root, rel) { let x = root, sg = 1; for (let i = 0; i < rel.length; i++) { const k = rel[i];
      if (x.t === '/') { if (k === 1) sg = -sg; } else if (!((x.t === '*' && !x.q) || x.t === 'neg')) return null; x = K.kids(x)[k]; } return sg; }
  const intN = x => x.t === 'n' && x.r.q === 1n;
  /** Bestandteile einer Kreuz-Kopplung: je Faktor Lage, Zahl, Basis/Hochzahl */
  function crossParts(eq, g) { const root = K.getAt(eq[g.s], g.pp); return g.x.map(r => { const n = K.getAt(root, r), B = powBase(n); return { r, n, pos: facPos(root, r), num: intN(n) ? n.r.p : null, b: B ? B.b : null, e: B ? B.e : 0 }; }); }
  const prodN = L => L.reduce((a, b) => a * b, 1n), absB = v => (v < 0n ? -v : v);
  const pw = (b, e) => (e === 1 ? K.V(b) : K.pow(K.V(b), K.N(e)));
  const fracOf = (U, D) => (D.length ? K.frac(mulOf(U), mulOf(D)) : mulOf(U));
  /** gekoppelter Teil als Bruch (Anzeige und Kugel) */
  function crossNode(eq, g) { const P = crossParts(eq, g); return fracOf(P.filter(q => q.pos > 0).map(q => q.n), P.filter(q => q.pos < 0).map(q => q.n)); }
  /** richtiges Ergebnis: { up: [Knoten im Zähler], dn: [Knoten im Nenner] } oder null (nichts zusammenzufassen) */
  function crossCalc(P) {
    const U = P.filter(q => q.pos > 0), D = P.filter(q => q.pos < 0);
    const nu = U.filter(q => q.num != null), nd = D.filter(q => q.num != null);
    let a = prodN(nu.map(q => q.num)), b = prodN(nd.map(q => q.num)); const gg = gcdI(a, b) || 1n; if (nu.length || nd.length) { a /= gg; b /= gg; }
    const E = new Map(); for (const q of P) if (q.num == null && q.b) E.set(q.b, (E.get(q.b) || 0) + q.pos * q.e);
    const rest = q => q.num == null && !q.b;
    const up = [], dn = []; if ((nu.length || nd.length) && a !== 1n) up.push(K.N(Number(a))); if ((nu.length || nd.length) && b !== 1n) dn.push(K.N(Number(b)));
    [...E].forEach(([bb, e]) => { if (e > 0) up.push(pw(bb, e)); else if (e < 0) dn.push(pw(bb, -e)); });
    U.filter(rest).forEach(q => up.push(q.n)); D.filter(rest).forEach(q => dn.push(q.n));
    const before = K.toSrc(fracOf(U.map(q => q.n), D.map(q => q.n))), after = K.toSrc(fracOf(up, dn));
    return before === after ? null : { up, dn, a, b, E, nums: nu.length + nd.length };
  }
  /** typische Kürzungsfehler als Auswahl (in „halb“ und „frei“): { node, ok, why } */
  function crossChoices(P, R) {
    const right = fracOf(R.up, R.dn), out = [{ node: right, ok: true }], seen = new Set([K.toSrc(right)]);
    const add = (node, why) => { const k = K.toSrc(node); if (seen.has(k) || out.length >= 4) return; seen.add(k); out.push({ node, ok: false, why }); };
    const U = P.filter(q => q.pos > 0), D = P.filter(q => q.pos < 0);
    if (!D.length) { // nur Malnehmen (kein Bruchstrich dazwischen): typische Fehler beim Zusammenfassen
      const rep2 = (bb, n) => fracOf(R.up.map(x => ((x.t === 'v' && x.n === bb) || (x.t === '^' && x.b.n === bb) ? n : x)), []);
      [...R.E].forEach(([bb, e]) => { const L = P.filter(q => q.b === bb); add(rep2(bb, K.mul([K.N(e), K.V(bb)])), L.every(q => q.e === 1) ? `Gleiche Faktoren ergeben eine Potenz: ${bb} · ${bb} = ${bb}², nicht 2${bb}.` : 'Bei gleicher Basis werden die Hochzahlen addiert – sie kommen nicht als Zahl davor.');
        const pr = L.reduce((x, q) => x * q.e, 1); if (L.some(q => q.e > 1) && pr !== e) add(rep2(bb, pw(bb, pr)), 'Beim Malnehmen werden die Hochzahlen addiert, nicht multipliziert.');
        add(rep2(bb, K.V(bb)), `${bb} kommt mehrmals vor – das muss in der Hochzahl stehen.`); });
      const nn = U.filter(q => q.num != null).map(q => q.num); if (nn.length > 1) { const sm = nn.reduce((x, y) => x + y, 0n); add(fracOf(R.up.map(x => (intN(x) ? K.N(Number(sm)) : x)), []), 'Zahlen werden hier malgenommen, nicht addiert.'); }
      return out.sort(() => Math.random() - .5); }
    if (R.dn.length || R.up.length) add(fracOf(R.dn, R.up), 'Falsch herum: Was im Nenner stärker vorkommt, bleibt auch im Nenner stehen.');
    const sumE = []; [...R.E.keys()].forEach(bb => { const t = P.filter(q => q.b === bb && q.num == null).reduce((x, q) => x + q.e, 0); if (t) sumE.push(pw(bb, t)); });
    if (sumE.length && U.some(q => q.b) && D.some(q => q.b)) add(fracOf(sumE, []), 'Beim Teilen werden die Hochzahlen abgezogen, nicht addiert.');
    if (R.up.length || R.dn.length) add(K.N(1), 'Es kürzt sich nicht alles weg – zähle die Faktoren in Zähler und Nenner genau.');
    if (R.nums) { const a0 = prodN(U.filter(q => q.num != null).map(q => q.num)), b0 = prodN(D.filter(q => q.num != null).map(q => q.num)), g0 = gcdI(a0, b0);
      if (g0 > 1n) { let p = 2n; while (g0 % p) p++; if (p < g0) { const up = R.up.map(n => (intN(n) ? K.N(Number(a0 / p)) : n)), dn = R.dn.map(n => (intN(n) ? K.N(Number(b0 / p)) : n));
        if (!R.up.some(intN) && a0 / p !== 1n) up.unshift(K.N(Number(a0 / p))); if (!R.dn.some(intN) && b0 / p !== 1n) dn.unshift(K.N(Number(b0 / p)));
        add(fracOf(up, dn), `Noch nicht fertig gekürzt: ${a0 / p} und ${b0 / p} haben noch einen gemeinsamen Teiler.`); } }
      if (a0 > b0 && b0 > 0n) add(K.N(Number(a0 - b0)), 'Kürzen heißt teilen, nicht abziehen.'); }
    [[...R.E.keys()][0]].filter(Boolean).forEach(bb => { if (out.length < 4) add(fracOf(R.up.filter(n => !(n.t === 'v' && n.n === bb) && !(n.t === '^' && n.b.n === bb)), R.dn.filter(n => !(n.t === 'v' && n.n === bb) && !(n.t === '^' && n.b.n === bb))), `${bb} kürzt sich nicht ganz weg – die Hochzahlen sind verschieden.`); });
    return out.sort(() => Math.random() - .5);
  }
  /** neue Seite: erster Faktor im Zähler/Nenner bekommt das Ergebnis, die anderen fallen weg; danach „· 1“ und „/1“ aufräumen */
  function crossApply(eq, g, R) {
    const P = crossParts(eq, g), U = P.filter(q => q.pos > 0), D = P.filter(q => q.pos < 0); let side = eq[g.s];
    const put = (L, res) => L.forEach((q, i) => { side = K.setAt(side, [...g.pp, ...q.r], i === 0 && res.length ? mulOf(res) : K.N(1)); });
    put(U, R.up); put(D, R.dn);
    const one = x => x.t === 'n' && x.r.p === 1n && x.r.q === 1n;
    const clean = x => { const k = K.kids(x).map(clean); let y = k.length ? K.withKids(x, k) : x;
      if (y.t === '*' && !y.q) { const L = y.a.filter(z => !one(z)); y = !L.length ? K.N(1) : L.length === 1 ? L[0] : K.mul(L); }
      if (y.t === '/' && one(y.d)) y = y.n; return y; };
    side = clean(side);
    return g.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side);
  }
  /** Stellen des Ergebnisses in der neuen Zeile (für den Lavendel-Rahmen) */
  function findKeys(eq, s2, nodes) { const out = [], used = new Set(); for (const n of nodes) { const t = K.toSrc(n); let hit = null; const walk = (x, p) => { if (hit) return; const k = p.join('.'); if (!used.has(k) && K.toSrc(x) === t) { hit = p; return; } K.kids(x).forEach((c, i) => walk(c, [...p, i])); }; walk(eq[s2], []); if (hit) { used.add(hit.join('.')); out.push(pkey(s2, hit)); } } return out; }
  /** Zusammenfassen einer Kreuz-Kopplung: geführt sofort, sonst Auswahl mit typischen Fehlern */
  function crossFold() {
    const A = actLine(), eq = eqOf(A), g = groups[openG]; if (!eq || !g || !g.x) return;
    const P = crossParts(eq, g), R = crossCalc(P); if (!R) { say('Hier lässt sich nichts zusammenfassen – diese Faktoren haben nichts gemeinsam. Entkoppeln und andere Kugeln aufeinanderziehen.', 'warn'); return; }
    const go = () => { const n = crossApply(eq, g, R), from = gSrc(g), side = g.s; groups.splice(openG, 1); openG = -1; sel = []; saveG(); closePop(); snap();
      const to = findKeys(n, side, [...R.up, ...R.dn]); powFlow(eq, { eq: n, from, to }, P.some(q => q.pos < 0) ? 'gekürzt' : 'zusammengefasst', FREI ? 'frei' : 'op', null, feedback ? 'ok' : null); ev('kreuz-zusammengefasst'); };
    if (GEF) return go();
    const C = crossChoices(P, R), part = `<span class="rw-eqn" style="font-size:22px">${K.toHtml(crossNode(eq, g))}</span>`;
    popup('Was bleibt übrig?', `<div class="rw-xq">${part} <span class="rw-o">=</span> ?</div><div class="rw-xch">${C.map((c, i) => `<button class="rw-b rw-xc" data-xc="${i}"><span class="rw-eqn" style="font-size:22px">${K.toHtml(c.node)}</span></button>`).join('')}</div><div class="rw-xwhy" aria-live="polite"></div>`, e => {
      const b = e.target.closest('[data-xc]'); if (!b || b.disabled) return; const c = C[+b.dataset.xc];
      if (c.ok) return go();
      b.disabled = true; b.classList.add('no'); const w = popEl && popEl.querySelector('.rw-xwhy'); if (w) w.textContent = c.why; ev('kuerzen-fehler'); });
  }
  /* Kopplungen gehören zur Zeile (L.g) und bleiben bestehen, bis sie entkoppelt werden */
  const validG = (eq, g) => { const X = eq && eq[g.s], n = X && K.getAt(X, g.pp); if (!n) return false; if (g.x) { try { return g.x.length >= 2 && g.x.every(r => { const a = K.getAt(n, r); return a && atomsOf(a).length === 1 && facPos(n, r) != null; }); } catch (e) { return false; } } if (g.idx && !((n.t === '+' || (n.t === '*' && !n.q)) && g.idx.every(i => i < n.a.length) && g.idx.length >= 2)) return false; return gAtoms(eq, g).length >= 2; };
  function saveG() { const A = actLine(); if (!A || draft) return; if (groups.length) A.g = groups.map(g => ({ s: g.s, pp: g.pp.slice(), idx: g.idx ? g.idx.slice() : null, ...(g.x ? { x: g.x.map(r => r.slice()) } : {}) })); else delete A.g; changed(); }
  function loadG() { const A = actLine(), eq = A && eqOf(A); groups = []; openG = -1; if (!eq || !Array.isArray(A.g)) return; for (const g of A.g) if (g && validG(eq, g) && !groups.some(o => o.s === g.s && gAtoms(eq, o).some(a => covers(g, g.s, a)))) groups.push({ s: g.s, pp: g.pp.slice(), idx: g.idx ? g.idx.slice() : null, ...(g.x ? { x: g.x.map(r => r.slice()) } : {}) }); }
  const normT = x => K.toText(x && x.t === 'neg' ? x.x : x);
  /** Kopplungen der alten Zeile in der neuen wiederfinden (gleicher Inhalt); mv: { gi, to } = gezogene Kopplung und Zielseite */
  function remapG(e0, gs, e1, mv) {
    if (!e0 || !e1 || !gs.length) return [];
    const cand = []; const walk = (s2, x, p) => { if (x.t !== 'neg') cand.push({ s: s2, pp: p, idx: null, t: normT(x) }); /* „−5x“: gekoppelt bleibt das 5x darin */
      if ((x.t === '+' || (x.t === '*' && !x.q)) && x.a.length > 2) for (let i = 0; i < x.a.length; i++) for (let j = i + 1; j < x.a.length; j++) if (j - i + 1 < x.a.length) { const L = x.a.slice(i, j + 1); cand.push({ s: s2, pp: p, idx: L.map((_, k) => i + k), t: normT(x.t === '+' ? K.add(L) : K.mul(L)) }); }
      K.kids(x).forEach((k, i) => walk(s2, k, [...p, i])); };
    walk('l', e1.l, []); walk('r', e1.r, []);
    const out = [];
    gs.forEach((g, i) => { if (g.x) return; /* Kreuz-Kopplung gilt nur für ihre Zeile */ let t; try { t = normT(gNode(e0, g)); } catch (e) { return; }
      const side = mv && mv.gi === i && mv.to ? mv.to : g.s, same = c => c.pp.join('.') === g.pp.join('.') && String(c.idx) === String(g.idx);
      const ok = cand.filter(c => c.t === t && validG(e1, c) && !out.some(o => o.s === c.s && gAtoms(e1, o).some(a => covers(c, c.s, a))));
      const best = ok.find(c => c.s === side && same(c)) || ok.find(c => c.s === side) || ok[0];
      if (best) out.push({ s: best.s, pp: best.pp, idx: best.idx }); });
    return out;
  }
  let lastMove = null;
  /** Knoten unter dem Finger → Griff (Element oder Gruppe) */
  function handleOf(eq, key) { const q = splitP(key); for (const h of freiHandles(eq)) if (h.s === q.s && h.atoms.some(a => pre(a, q.path))) return h; return null; }
  /** Ablagestelle unter dem Finger: { s, mode: 'on' | 'gap' | 'before' | 'end', j, k } oder null */
  function dropTarget(cx, cy, base) {
    const line = body.querySelector('.rw-line.act'), stage = line?.querySelector('.rw-stage'), eqs = line?.querySelector('.rw-stage .rw-eq'); if (!stage || !eqs) return null;
    const lr = line.getBoundingClientRect(); if (cy < lr.top - 30 || cy > lr.bottom + 30 || cx < lr.left - 20 || cx > lr.right + 20) return null;
    const er = eqs.getBoundingClientRect(), s = cx < er.left + er.width / 2 ? 'l' : 'r', S0 = summandsOf(base, s);
    const R = S0.map(u => { const n = nodeEl(stage, u.key); return n ? n.getBoundingClientRect() : null; }); if (R.some(r => !r)) return null;
    const n = R.length, fs = parseFloat(stage.querySelector('.rw-eqn').style.fontSize) || BASE;
    if (cx < R[0].left) return { s, mode: 'before', x: R[0].left - 3 };
    for (let j = 0; j < n; j++) if (cx >= R[j].left && cx <= R[j].right) return { s, mode: 'on', j, x: R[j].right + 2, from: j, to: j };
    if (cx > R[n - 1].right) {
      const extra = cx - R[n - 1].right, room = s === 'l' ? Math.max(12, er.left + er.width / 2 - R[n - 1].right) : fs * 1.8 * n, step = Math.max(8, room / n);
      const k = Math.max(1, Math.min(n, 1 + Math.floor(extra / step))); /* links reicht der Bereich bis zur Mitte des „=“ */ return { s, mode: 'end', k, x: R[n - 1].right + 3, from: n - k, to: n - 1 };
    }
    for (let j = 0; j < n - 1; j++) if (cx > R[j].right && cx < R[j + 1].left) return { s, mode: 'gap', j, x: (R[j].right + R[j + 1].left) / 2, from: j, to: j };
    return null;
  }
  /** neue Gleichung: operand mit op an der Stelle tg einfügen; srcKey (Pfad) wird an der alten Stelle entfernt */
  /** Hebt sich der gezogene Teil auf seiner Seite durch die Operation weg? → 'ph' (Summand fällt weg), 'ph1' (Faktor wird 1) oder null */
  function cancels(S, paths, op) {
    if (op === '+' || op === '-') {
      const neg = []; for (const p of paths) { let node = S, rest = p; if (S.t === '+') { if (!p.length) return paths.length === 1 && op === '-' ? 'ph' : null; /* ganze Seite abgezogen */ node = S.a[p[0]]; rest = p.slice(1); }
        if (rest.length === 0) neg.push(node.t === 'neg'); else if (rest.length === 1 && rest[0] === 0 && node.t === 'neg') neg.push(true); else return null; }
      if (paths.length > 1) return op === '-' ? 'ph' : null; return (op === '+') === neg[0] ? 'ph' : null;
    }
    let b = S, pre = []; if (b.t === 'neg') { b = b.x; pre = [0]; }
    if (b.t === '/') { if (op === '*') { b = b.d; pre = [...pre, 1]; } else { b = b.n; pre = [...pre, 0]; } } else if (op === '*') return null;
    for (const p of paths) { if (p.length < pre.length || pre.some((v, i) => p[i] !== v)) return null; const r = p.slice(pre.length);
      if (!(r.length === 0 || (r.length === 1 && b.t === '*' && !b.q))) return null; }
    return 'ph1';
  }
  /** eigene Seite mit derselben Rechnung direkt neben dem gezogenen Teil: „2x + 12“ → „2x − 2x + 12“, „3x“ → „3x : 3“; hl = Pfade des Neuen */
  function pendSide(S0, paths, op, operand) {
    const t = K.clone(operand);
    if (op === '+' || op === '-') { const ins = op === '+' ? t : { t: 'neg', x: t };
      if (S0.t === '+' && paths.length && paths.every(q => q.length)) { const i = Math.max(...paths.map(q => q[0])); return { side: { t: '+', a: [...S0.a.slice(0, i + 1), ins, ...S0.a.slice(i + 1)] }, hl: [[i + 1]] }; }
      const a = [...(S0.t === '+' ? S0.a : [S0]), ins]; return { side: { t: '+', a }, hl: [[a.length - 1]] }; }
    if (op === ':') return { side: K.frac(S0, t), hl: [[1]] };
    const a = [...(S0.t === '*' && !S0.q ? S0.a : [S0]), t]; return { side: { t: '*', a }, hl: [[a.length - 1]] };
  }
  function buildFrei(base, tg, op, operand, srcKeys) {
    let animCancel = null, at = 0;
    let L0 = base.l, R0 = base.r, srcIns = null; const sq = (srcKeys || []).map(splitP), sside = sq.length ? sq[0].s : null;
    if (sside && sside !== tg.s) { // über das „=“: dieselbe Rechnung auf der eigenen Seite
      const S = base[sside], c = cancels(S, sq.map(q => q.path), op); let S2 = S; animCancel = c;
      if (c) for (const q of sq) S2 = K.setAt(S2, q.path, c === 'ph1' ? { t: 'ph1' } : PH());
      else { const P = pendSide(S, sq.map(q => q.path), op, operand); S2 = P.side; srcIns = true; }
      if (sside === 'l') L0 = S2; else R0 = S2;
    } else for (const q of sq) { if (q.s === 'l') L0 = K.setAt(L0, q.path, PH()); else R0 = K.setAt(R0, q.path, PH()); }
    const work = { l: L0, r: R0 }, X = work[tg.s], L = X.t === '+' ? X.a.slice() : [X], n = L.length, t = K.clone(operand); let wrap = t;
    if (op === '+' || op === '-') {
      const tt = op === '-' ? { t: 'neg', x: t } : t; at = tg.mode === 'before' ? 0 : tg.mode === 'end' ? n : tg.j + 1; L.splice(at, 0, tt); wrap = tt;
    } else {
      if (tg.mode === 'before') { if (L[0].t === 'ph') return null; L[0] = op === '*' ? K.mul([t, L[0]]) : K.frac(L[0], t); wrap = L[0]; }
      else { const a = tg.from, b = tg.to, part = L.slice(a, b + 1); if (part.length === 1 && part[0].t === 'ph') return null;
        const G = part.length === 1 ? part[0] : K.add(part), neg1 = G.t === 'neg';
        const core = op === '*' ? K.mul([neg1 ? G.x : G, t]) : K.frac(neg1 ? G.x : G, t), node = neg1 ? { t: 'neg', x: core } : core;
        L.splice(a, b - a + 1, node); wrap = part.length > 1 ? core : null; }
    }
    work[tg.s] = L.length === 1 ? L[0] : K.add(L);
    const fin = x => (x.t === 'ph1' ? K.N(1) : dropPh(x) || K.N(0));
    const eq = K.EQ(fin(work.l), fin(work.r)), F = eq[tg.s], tHl = []; // Pfade des Neuen auf der Zielseite (gelb)
    if (op === '+' || op === '-') { if (F.t === '+' && F.a.length === L.length) tHl.push([at]); }
    else { const p0 = L.length === 1 ? [] : [tg.mode === 'before' ? 0 : tg.from]; let nd = K.getAt(F, p0), pp = p0; if (nd && nd.t === 'neg') { pp = [...pp, 0]; nd = nd.x; }
      const k = t.t === '*' && !t.q ? t.a.length : 1;
      if (nd && nd.t === '/') tHl.push([...pp, 1]); else if (nd && nd.t === '*') for (let j = 0; j < k; j++) tHl.push([...pp, tg.mode === 'before' && op === '*' ? j : nd.a.length - k + j]); }
    return { eq, ins: t, wrap, srcIns, tHl: tHl.map(q => pkey(tg.s, q)), anim: sside && sside !== tg.s ? { s: sside, S0: base[sside], paths: sq.map(q => q.path), op, operand, cancel: animCancel } : null };
  }
  const unaryEq = () => { const A = actLine(); let e = draft || eqOf(A); if (!e) return null; for (const k of usel) { const q = splitP(k), n = K.getAt(e[q.s], q.path); if (!n) continue; const y = fop === 'sq' ? K.pow(n, K.N(2)) : K.sqrt(n); e = q.s === 'l' ? K.EQ(K.setAt(e.l, q.path, y), e.r) : K.EQ(e.l, K.setAt(e.r, q.path, y)); } return e; };
  function showPrev(res, tg) {
    const pv = body.querySelector('.rw-line.act .rw-prev'), stage = body.querySelector('.rw-line.act .rw-stage'); if (!pv) return;
    stage?.querySelectorAll('.rw-slot').forEach(x => x.remove()); stage?.querySelectorAll('.rw-n.scope').forEach(x => x.classList.remove('scope'));
    const box = pv.querySelector('.rw-eqn'), lab = pv.querySelector('.lab');
    if (pref.speed === 'aus' && !draft && !fop) { pv.hidden = true; return; } // Vorschau aus (der Entwurf aus Chips bleibt sichtbar)
    if (!res) { pv.hidden = !(draft || fop || fprev); lab.textContent = draft ? 'Entwurf' : 'Vorschau'; box.style.fontSize = ''; box.innerHTML = `<span class="off">${fprev ? 'Hier loslassen bricht ab.' : 'Die Vorschau erscheint hier, sobald du ziehst.'}</span>`; if (draft && !fprev) { box.innerHTML = K.eqHtml(draft, { dec: hasUnitsCtx() || undefined }); box.style.fontSize = Math.round(BASE * Math.max(1.2, pref.zoom * .8)) + 'px'; } return; }
    pv.hidden = false; lab.textContent = 'Vorschau'; let eq = res.eq || res, blink = [], pair = null, pairZ = false;
    // Vorschau-Animation (eigene Seite): richtige Rechenart → „− 4 + 4“ blinkt, wird 0 und verschwindet; sonst blinkt, was sich zusammenrechnet (− 4 − 4 → − 8)
    let hl = res.hl || [];
    if (res.anim) { const A = res.anim, key = A.s + '|' + A.paths.map(p => p.join('.')).join(',') + '|' + A.op; if (!pva || pva.key !== key) { pvaStop(); pva = { key, ph: 0, t: [] }; } // beim Ziehen nur „dieselbe Rechnung auf beiden Seiten“ – ausgerechnet wird erst nach dem Loslassen (pvaRun)
      hl = res.tHl || []; try { const ph = pvaPhase(res, pva.ph); if (ph) { eq = ph.eq; blink = ph.blink || []; pair = ph.pair || null; pairZ = !!ph.z; hl = [...hl, ...(ph.hl || [])]; } } catch (er) { } }
    else pvaStop(); // zurück auf der eigenen Seite: beim nächsten Hinüberziehen neu
    box.innerHTML = K.eqHtml(eq, { dec: hasUnitsCtx() || undefined }); box.style.fontSize = Math.round(BASE * Math.max(1.2, pref.zoom * .8)) + 'px';
    const mark = (obj, cls) => { if (!obj) return; for (const s2 of ['l', 'r']) { const p = findPath(eq[s2], obj); if (p) { const n = box.querySelector(`[data-pp="${pkey(s2, p)}"]`) || box.querySelector(`[data-p="${pkey(s2, p)}"]`); n?.classList.add(cls); return; } } };
    if (res.ins && !res.tHl?.length) mark(res.ins, 'hl'); if (res.wrap) mark(res.wrap, 'hlw');
    hl.forEach(k => { const n = box.querySelector(`[data-pp="${k}"]`) || box.querySelector(`[data-p="${k}"]`); if (!n) return; // Rechenzeichen und Term in einem gelben Kasten: „− 2x“
      const o = n.previousElementSibling, els = [n, ...(o && o.classList.contains('rw-o') && /[+−\-·:]/.test(o.textContent) ? [o] : [])], bb = box.getBoundingClientRect(), R = els.map(x => { const tn = x.classList.contains('rw-o') && x.firstChild; if (tn && tn.nodeType === 3) { const i = tn.data.search(/\S/); if (i >= 0) { const rg = document.createRange(); rg.setStart(tn, i); rg.setEnd(tn, i + 1); return rg.getBoundingClientRect(); } } return x.getBoundingClientRect(); }); // beim Zeichen nur das Zeichen, nicht die Leerzeichen
      const l = Math.min(...R.map(r => r.left)), t = Math.min(...R.map(r => r.top)), r2 = Math.max(...R.map(r => r.right)), b2 = Math.max(...R.map(r => r.bottom)), f = document.createElement('span');
      els.forEach(x => x.classList.add('rw-hlt')); f.className = 'rw-hlb' + (fd ? ' still' : ''); f.style.cssText = `left:${l - bb.left - 3}px;top:${t - bb.top - 2}px;width:${r2 - l + 6}px;height:${b2 - t + 4}px`; box.appendChild(f); });
    blink.forEach(k => { const n = box.querySelector(`[data-pp="${k}"]`) || box.querySelector(`[data-p="${k}"]`); n?.classList.add('calc'); });
    if (pair) { const els = pair.map(k => box.querySelector(`[data-pp="${k}"]`) || box.querySelector(`[data-p="${k}"]`)).filter(Boolean); if (els.length) { const pre = els[0].previousElementSibling; if (pre && pre.classList.contains('rw-o') && /[−-]/.test(pre.textContent)) els.unshift(pre); /* das Minus gehört zum Paar */ els.forEach(x => x.classList.add('rw-hlt')); const bb = box.getBoundingClientRect(), R = els.map(n => n.getBoundingClientRect()), l = Math.min(...R.map(r => r.left)), t = Math.min(...R.map(r => r.top)), r2 = Math.max(...R.map(r => r.right)), b2 = Math.max(...R.map(r => r.bottom));
      const f = document.createElement('span'); f.className = 'rw-pair' + (pairZ ? ' z' : ''); f.style.cssText = `left:${l - bb.left - 5}px;top:${t - bb.top - 3}px;width:${r2 - l + 10}px;height:${b2 - t + 6}px`; box.appendChild(f); } }
    pv.querySelector('.rw-step')?.remove();
    if (pva?.step && res.anim && pva.res === res) { const last = pva.ph >= pva.max, b = document.createElement('button'); b.type = 'button'; b.className = 'rw-step' + (last ? ' ok' : ''); b.innerHTML = last ? `${ic('check')} Übernehmen` : `${ic('play')} Schritt`; b.title = last ? 'Die Zeile in den Rechenweg übernehmen' : 'Nächsten Schritt zeigen';
      b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); pva?.step?.(); }; pv.appendChild(b); }
    if (tg && stage) { const sb = stage.getBoundingClientRect(), eqn = stage.querySelector('.rw-eqn').getBoundingClientRect(), bar = document.createElement('span'); bar.className = 'rw-slot'; bar.style.cssText = `left:${tg.x - sb.left - 2}px;top:${eqn.top - sb.top + 2}px;height:${eqn.height - 4}px`; stage.appendChild(bar);
      if (tg.from != null && (fop === '*' || fop === ':')) { const S0 = summandsOf(draft || eqOf(actLine()), tg.s); for (let j = tg.from; j <= tg.to; j++) nodeEl(stage, S0[j].key)?.classList.add('scope'); } }
  }
  let pva = null; // Vorschau-Animation: { key, ph (0 gelb auf beiden Seiten, 1 Paar, 2 Paar als 0/1, 3 fertig), t: Zeitgeber }
  const pvaStop = () => { if (pva) pva.t.forEach(clearTimeout); pva = null; };
  /** nach dem Loslassen: die Vorschau rechnet Schritt für Schritt aus (Paar blinkt, wird 0 bzw. 1, fertig), dann kommt die Zeile in den Rechenweg; Antippen überspringt */
  /** Überblenden statt sofort umspringen: Abbild der Vorschau festhalten … */
  function grabPrev() { const e = body.querySelector('.rw-line.act .rw-prev:not([hidden]) .rw-eqn'); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; const c = e.cloneNode(true); c.querySelectorAll('.rw-hlb, .rw-pair, .rw-step').forEach(x => x.remove()); c.querySelectorAll('.calc, .rw-hlt, .pz').forEach(x => x.classList.remove('calc', 'rw-hlt', 'pz')); return { c, r, fs: parseFloat(getComputedStyle(e).fontSize) || BASE }; }
  /** … und in die neue Zeile gleiten lassen, während diese einblendet (ohne Vorschau: nur einblenden) */
  function flyIn(g) {
    const t = body.querySelector('.rw-line.act .rw-stage .rw-eqn') || [...body.querySelectorAll('.rw-line .rw-eqn')].pop(); if (!t) return;
    const ms = dur(520), tr = t.getBoundingClientRect();
    t.style.transition = 'none'; t.style.opacity = '0'; void t.offsetWidth; t.style.transition = `opacity ${ms}ms ease`; requestAnimationFrame(() => { t.style.opacity = ''; }); setTimeout(() => { t.style.transition = ''; }, ms + 50);
    if (!g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { c, r, fs } = g, k = (parseFloat(getComputedStyle(t).fontSize) || fs) / fs; c.className = 'rw-eqn rw-xf'; c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;font-size:${fs}px;opacity:1`; el.appendChild(c);
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = `transform ${ms}ms ease, opacity ${ms}ms ease`; c.style.transform = `translate(${tr.left - r.left}px, ${tr.top + (tr.height - r.height * k) / 2 - r.top}px) scale(${k})`; c.style.opacity = '0'; }));
    setTimeout(() => c.remove(), ms + 80);
  }
  function pvaRun(res, commit) {
    const A = res.anim, key = A.s + '|' + A.paths.map(p => p.join('.')).join(',') + '|' + A.op; pvaStop(); pva = { key, ph: 0, t: [] }; showPrev(res, null);
    let done = false; const finish = () => { if (done) return; done = true; if (facAnim) facAnim.timers.forEach(clearTimeout); facAnim = null; pvaStop(); const g = grabPrev(); commit(); flyIn(g); };
    facAnim = { timers: [], finish, t0: Date.now() };
    if (pref.speed === 'aus') { finish(); return; } // keine Vorschau: gleich in den Rechenweg (neue Zeile blendet ein)
    if (pref.speed === 'schritt') { pva.res = res; pva.max = A.cancel ? 3 : 2; pva.step = () => { if (!pva || pva.key !== key) return; if (pva.ph >= pva.max) { finish(); return; } pva.ph++; showPrev(res, null); }; showPrev(res, null); return; } // jeder Druck auf „▶ Schritt“: nächster Schritt
    [450, 1150, 1750].forEach((ms, i) => facAnim.timers.push(setTimeout(() => { if (pva && pva.key === key) { pva.ph = i + 1; showPrev(res, null); } }, dur(ms))));
    facAnim.timers.push(setTimeout(finish, dur(2350)));
  }
  /** Gleichung der Vorschau je Phase: 0 = ohne Wegheben (Paar blinkt), 1 = Paar als 0 bzw. 1, 2 = Ergebnis (bzw. zusammengerechnet) */
  function pvaPhase(res, ph) {
    const A = res.anim;
    if (ph === 0) { const P = pendSide(A.S0, A.paths, A.op, A.operand), eq = A.s === 'l' ? K.EQ(P.side, res.eq.r) : K.EQ(res.eq.l, P.side); return { eq, hl: P.hl.map(q => pkey(A.s, q)) }; } // erst: dieselbe Rechnung auf beiden Seiten, gelb
    return pvaStep(res, A.cancel ? ph - 1 : ph);
  }
  function pvaStep(res, ph) {
    const A = res.anim, eq = res.eq, s2 = A.s, put = side => (s2 === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side)), K2 = p => pkey(s2, p);
    if (A.cancel) { // Herauskürzen: das Paar steht zusammen, ein gemeinsamer Rahmen (lavendel) zieht sich zu 0 bzw. 1 zusammen
      if (ph >= 2) return { eq };
      const add = A.op === '+' || A.op === '-', t = K.clone(A.operand), S0 = A.S0, P = A.paths, one = P.length === 1 ? P[0] : null;
      if (add) {
        const ins = A.op === '+' ? t : { t: 'neg', x: t }, i = one && S0.t === '+' ? one[0] : null;
        if (S0.t === '+' && i != null) { if (ph === 1) return { eq: put(K.setAt(S0, [i], K.N(0))), pair: [K2([i])], z: 1 }; const L = [...S0.a.slice(0, i + 1), ins, ...S0.a.slice(i + 1)]; return { eq: put(K.add(L)), pair: [K2([i]), K2([i + 1])] }; }
        if (S0.t !== '+') { if (ph === 1) return { eq: put(K.N(0)), pair: [s2], z: 1 }; return { eq: put(K.add([S0, ins])), pair: [K2([0]), K2([1])] }; }
        if (ph === 1) { let S1 = S0; P.forEach(p => { S1 = K.setAt(S1, p.slice(0, 1), K.N(0)); }); return { eq: put(S1), pair: P.map(p => K2(p.slice(0, 1))), z: 1 }; }
        const full = K.add([...S0.a, ins]); return { eq: put(full), pair: [...P.map(p => K2(p.slice(0, 1))), K2([full.a.length - 1])] };
      }
      // Punktrechnung: 3x : 3 → (3 : 3)·x → 1·x; x/3 · 3 → x · 3/3 → x · 1
      if (A.op === ':' && one) { const sub = one.length ? K.getAt(S0, one) : S0; if (ph === 1) return { eq: put(one.length ? K.setAt(S0, one, K.N(1)) : K.N(1)), pair: [K2(one)], z: 1 }; return { eq: put(one.length ? K.setAt(S0, one, K.frac(K.clone(sub), t, true)) : K.frac(S0, t, true)), pair: [K2(one)] }; }
      if (A.op === '*' && one && S0.t === '/' && one.length === 1 && one[0] === 1) { if (ph === 1) return { eq: put(K.mul([S0.n, K.N(1)])), pair: [K2([1])], z: 1 }; return { eq: put(K.mul([S0.n, K.frac(t, S0.d)])), pair: [K2([1])] }; }
      const full = A.op === '*' ? K.mul([S0, t]) : K.frac(S0, t); return ph === 1 ? { eq } : { eq: put(full) };
    }
    const m = []; const f = foldC(eq[s2], [s2], m, !FREI); if (!m.length) return null; if (ph >= 2) return { eq: put(f) }; return { eq, blink: m.map(p => p.join('.')) };
  }
  /** Zeiger für „frei“ mit gewählter Operation: ziehen (+ − · :) oder antippen (² √) */
  let fd = null;
  function freiDown(e, src) {
    if (facAnim) { facAnim.finish(); return; }
    if (calcShow) { calcEnd(); if (src.grip) { const k = src.grip.dataset.gp; src = { ...src, grip: body.querySelector(`.rw-line.act .rw-gp[data-gp="${k}"]`) }; if (!src.grip) return; } } // Animation beenden: Griffe sind danach neu gezeichnet
    const A = actLine(), base = draft || eqOf(A); if (!base) return;
    if (!src.chip) { const h = src.key && /^g\d+$/.test(src.key) ? freiHandles(base).find(x => x.key === src.key) : src.key ? handleOf(base, src.key) : null; if (!h) return; src = { ...src, key: h.key, h }; }
    if (fd) return;
    e.preventDefault(); fd = { ...src, sx: e.clientX, sy: e.clientY, on: false, id: e.pointerId, base };
    document.addEventListener('pointermove', freiMove, { passive: false }); document.addEventListener('pointerup', freiUp); document.addEventListener('pointercancel', freiCancel);
  }
  function freiUnit(base, key) { // getippter Knoten → beweglicher Teil (Summand, Faktor, Zähler/Nenner)
    const keys = new Set(); for (const s2 of ['l', 'r']) unitsOf(base, s2).forEach(u => { keys.add(pkey(s2, u.p)); u.kids.forEach(k => keys.add(pkey(s2, k.p))); });
    let q = splitP(key), p = q.path.slice(); while (p.length && !keys.has(pkey(q.s, p))) p.pop(); return pkey(q.s, p);
  }
  function freiMove(e) {
    if (!fd || e.pointerId !== fd.id) return;
    if (!fd.on) { if (Math.hypot(e.clientX - fd.sx, e.clientY - fd.sy) < 9 || fop === 'sq' || fop === 'sqrt' || (WAAGE && fop)) return; // Waage: mit Rechenart wird nur getippt
      if (!fop) { // Koppelmodus: nur die Kugel wandert, ihr Stab zieht mit; auf eine Kugel derselben Seite fallen lassen = koppeln
        if (fd.chip || !fd.h) { freiEnd(); return; }
        const g = body.querySelector(`.rw-line.act .rw-gp[data-gp="${fd.h.key}"]`); if (!g || g.classList.contains('nodrag')) { say('Wähle zuerst unten eine Rechenart (+ − · : x² √), dann ziehen. Zum Koppeln die Stäbe einblenden.'); freiEnd(); return; }
        const r0 = g.getBoundingClientRect(); fd.on = true; fd.cpl = true; fd.grip = g; fd.ox = fd.sx - (r0.left + r0.width / 2); fd.oy = fd.sy - (r0.top + r0.height / 2); fd.gx0 = parseFloat(g.style.left); fd.gy0 = parseFloat(g.style.top);
        fd.path = body.querySelector(`.rw-line.act .rw-stk path[data-gp="${fd.h.key}"]`); g.classList.add('cpl'); body.querySelector('.rw-line.act')?.classList.add('dragging');
      }
      if (fd.cpl) { freiCplMove(e); return; }
      fd.on = true; const base = fd.base;
      if (!fd.chip) { const h = freiHandles(base).find(x => x.key === fd.key) || fd.h; fd.h = h; fd.srcKeys = h.src; fd.side = h.s; fd.operand = h.node.t === 'neg' ? h.node.x : h.node; }
      else fd.operand = chip;
      const st0 = body.querySelector('.rw-line.act .rw-stage'); fd.srcEls = fd.chip ? [] : fd.srcKeys.map(k => nodeEl(st0, k)).filter(Boolean); fd.srcEls.forEach(x => x.classList.add('dragsrc')); fd.grip?.classList.add('dragsrc');
      body.querySelector('.rw-line.act')?.classList.add('dragging'); fprev = true;
      // Kopf am Griff mit Rechenzeichen: „+5“, „−2x“, „·(x + 3)“
      const opS = ({ '+': '+', '-': '−', '*': '·', ':': ':' })[fop] || '', inner = K.toHtml(fd.operand, '', { dec: hasUnitsCtx() }), brk = fd.operand.t === '+' || (fd.operand.t === 'neg' && fop !== '+');
      const termH = opS ? `<span class="rw-o" style="margin-right:1px">${opS}</span>${brk ? '(' + inner + ')' : inner}` : inner; fd.ghost = document.createElement('div');
      if (fd.grip) { const g = fd.grip, gr = g.getBoundingClientRect(), dd = gr.height, len = +g.dataset.len || 60, col = g.dataset.col || '#4f46e5', fsz = body.querySelector('.rw-line.act .rw-stage .rw-eqn')?.style.fontSize || '21px';
        fd.ox = fd.sx - (gr.left + gr.width / 2); fd.oy = fd.sy - (gr.top + gr.height / 2);
        fd.ghost.className = 'rw-skw'; fd.ghost.innerHTML = `<span class="gq" style="bottom:${len + 4}px;font-size:${fsz}">${termH}</span><i style="bottom:${dd / 2}px;height:${Math.max(4, len + 4 - dd / 2)}px;background:${col}"></i><b style="width:${gr.width}px;height:${dd}px;left:${-gr.width / 2}px;top:${-dd / 2}px;background:${col};font-size:${Math.round(dd * .34)}px">${esc(g.textContent)}</b>`; }
      else { fd.ghost.className = 'rw-ghost'; fd.ghost.innerHTML = termH; }
      document.body.appendChild(fd.ghost);
    }
    if (fd.cpl) { freiCplMove(e); return; }
    e.preventDefault(); fd.ghost.style.left = (e.clientX - (fd.ox || 0)) + 'px'; fd.ghost.style.top = (e.clientY - (fd.oy || 0)) + 'px';
    const tg = dropTarget(e.clientX - (fd.ox || 0), fd.grip ? e.clientY - (fd.oy || 0) - (+fd.grip.dataset.len || 0) : e.clientY, fd.base); let res = null;
    if (tg && !fd.chip && '+-*:'.includes(fop) && tg.s === fd.side) { // noch auf der eigenen Seite: dort steht die Rechnung schon gelb neben dem Teil
      try { const P = pendSide(fd.base[fd.side], fd.srcKeys.map(k => splitP(k).path), fop, fd.operand); res = { own: true, eq: fd.side === 'l' ? K.EQ(P.side, fd.base.r) : K.EQ(fd.base.l, P.side), hl: P.hl.map(q => pkey(fd.side, q)) }; } catch (er) { res = null; }
      fd.res = res; fd.tg = tg; showPrev(res, null); if (res) body.querySelector('.rw-line.act .rw-prev .lab').textContent = 'Vorschau – zieh über das „=“'; return; }
    if (tg) try { res = buildFrei(fd.base, tg, fop, fd.operand, fd.chip ? null : fd.srcKeys); } catch (er) { res = null; }
    if (res && !fd.chip && K.eqSrc(res.eq) === K.eqSrc(fd.base)) res = null;
    fd.res = res; fd.tg = tg; showPrev(res, res ? tg : null);
  }
  function freiCplMove(e) {
    e.preventDefault(); const g = fd.grip, st = g.parentElement, sb = st.getBoundingClientRect(), cx = e.clientX - (fd.ox || 0), cy = e.clientY - (fd.oy || 0), x = cx - sb.left + st.scrollLeft, y = cy - sb.top + st.scrollTop, hh = g.offsetHeight / 2;
    g.style.left = x + 'px'; g.style.top = y + 'px';
    if (fd.path) fd.path.setAttribute('d', `M${g.dataset.ax} ${g.dataset.ay} L${x} ${y - hh}`);
    // Ziel: eine andere Kugel derselben Seite unter der gezogenen
    let tg = null, bd = 1e9; for (const o of st.querySelectorAll('.rw-gp')) { if (o === g || o.classList.contains('nodrag')) continue; const r = o.getBoundingClientRect(); if (cx > r.left - 6 && cx < r.right + 6 && cy > r.top - 6 && cy < r.bottom + 6) { const dd = Math.hypot(cx - (r.left + r.right) / 2, cy - (r.top + r.bottom) / 2); if (dd < bd) { bd = dd; tg = o; } } }
    let ok = null; if (tg) { const gr = couple(fd.base, [fd.h.key, tg.dataset.gp], true); if (gr) ok = gr; }
    st.querySelectorAll('.rw-gp.cpl-tg, .rw-gp.cpl-no').forEach(o => o.classList.remove('cpl-tg', 'cpl-no'));
    fd.cplTo = ok ? tg.dataset.gp : null;
    if (tg) tg.classList.add(ok ? 'cpl-tg' : 'cpl-no');
    if (ok) say('Loslassen koppelt zu „' + K.toText(gNode(fd.base, ok)) + '“'); else if (tg) say('Koppeln geht nur mit Teilen derselben Seite des „=“.'); else say('');
  }
  function freiEnd() { document.removeEventListener('pointermove', freiMove); document.removeEventListener('pointerup', freiUp); document.removeEventListener('pointercancel', freiCancel);
    const d = fd; fd = null; fprev = null; pvaStop(); if (!d) return null; d.ghost?.remove(); (d.srcEls || []).forEach(x => x.classList.remove('dragsrc')); d.grip?.classList.remove('dragsrc'); body.querySelector('.rw-line.act')?.classList.remove('dragging'); return d; }
  function freiCancel() { freiEnd(); draw(); }
  function freiUp(e) {
    if (!fd || e.pointerId !== fd.id) return; const d = freiEnd(); const A = actLine();
    if (d.cpl) { // Koppelmodus: auf einer passenden Kugel losgelassen → koppeln, sonst zurück
      if (!d.cplTo) { say(''); draw(); return; }
      const base = draft || eqOf(A), from = gripPos([d.h.key, d.cplTo]); const gi = couple(base, [d.h.key, d.cplTo]); say(''); draw(); if (gi !== false) mergeAnim(from, 'g' + gi); return;
    }
    if (!d.on) {
      if (d.chip) { draw(); return; }
      const base = draft || eqOf(A), h = d.h; if (!h) return;
      if (WAAGE && fop) { if (fop === 'sq' || fop === 'sqrt') { say('Tippe auf den Knopf – quadriert bzw. gewurzelt wird immer die ganze Schale.'); return; } // Waage: angetippte Kugel = Wert für beide Schalen
        const h2 = freiHandles(base).find(x => x.key === h.key) || h, n0 = h2.node || (h2.gi != null ? gNode(base, h2.gi) : null); if (!n0) return;
        const op = fop, t = n0.t === 'neg' ? n0.x : n0; fReset(); draw(); const msg = bothApply(op, K.clone(t)); if (typeof msg === 'string') say(msg); return; }
      if (fop === 'sq' || fop === 'sqrt') { // ² und √: antippen wählt aus, noch einmal = mehr dazunehmen
        if (h.gi != null && groups[h.gi].x) { say('Erst zusammenfassen – oder entkoppeln.'); return; }
        if (h.gi != null && groups[h.gi].idx) { say('Diese Kopplung ist kein ganzer Term – koppele so, dass ein ganzer Summand oder eine ganze Seite entsteht.'); return; }
        const k = h.src[0], q = splitP(k);
        const hit = usel.find(x => x === k || k.startsWith(x + '.')); 
        if (hit) { const hq = splitP(hit); usel = usel.filter(x => x !== hit); if (hq.path.length) { let up = hq.path.slice(0, -1); const par = K.getAt((draft || eqOf(A))[hq.s], up); if (par && par.t === 'neg' && up.length) up = up.slice(0, -1); usel.push(pkey(hq.s, up)); } }
        else { usel = usel.filter(x => !x.startsWith(k + '.') && !k.startsWith(x + '.')); usel.push(k); }
        draw(); return; }
      // sonst: Gruppe antippen öffnet sie (Einzelteile, „Entkoppeln“); Element antippen wählt es zum Zusammenfassen
      if (h.gi != null) { if (openG === h.gi) { openG = -1; sel = []; } else { openG = h.gi; sel = h.src.slice(); } draw(); toEnd(); return; }
      openG = -1; sel = sel.length === 1 && sel[0] === h.key ? [] : [h.key]; draw(); return;
    }
    if (!d.res) { draw(); return; }
    if (d.res.own) { draw(); say('Zum Umformen über das „=“ auf die andere Seite ziehen.'); return; }
    if (d.chip) { draft = d.res.eq; gReset(); draw(); say('Noch eine Stelle? Sonst mit „Übernehmen“ in den Rechenweg.'); return; }
    const note = opNoteFree(fop, d.operand, d.side, d.tg), commit = () => { snap(); fReset(); lastMove = d.h && d.h.gi != null ? { gi: d.h.gi, to: d.tg.s } : null; addLine(d.res.eq, note, 'frei', A.id); ev('term-gezogen'); };
    if (d.res.anim) { pvaRun(d.res, commit); return; } const g = grabPrev(); commit(); flyIn(g);
  }
  const gripPos = keys => keys.map(k => { const g = body.querySelector(`.rw-line.act .rw-gp[data-gp="${k}"]`); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, bg: g.style.background, t: g.textContent }; }).filter(Boolean);
  function mergeAnim(from, key) {
    const g = body.querySelector(`.rw-line.act .rw-gp[data-gp="${key}"]`); if (!g) return; const r = g.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    g.classList.add('merged');
    for (const f of from) { const c = document.createElement('div'); c.className = 'rw-mfly'; c.textContent = f.t; c.style.cssText = `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;background:${f.bg}`; document.body.appendChild(c);
      requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = `translate(calc(-50% + ${cx - f.x}px), calc(-50% + ${cy - f.y}px)) scale(.4)`; c.style.opacity = '0'; })); setTimeout(() => c.remove(), dur(420)); }
  }
  const opNoteFree = (op, t, side, tg) => { const tx = K.toText(t, true), sym = ({ '+': '+ ', '-': '− ', '*': '· ', ':': ': ' })[op] + (t.t === '+' && op !== '+' && !/^\(/.test(tx) ? '(' + tx + ')' : tx); return side && tg && side !== tg.s ? '| ' + sym : sym + ' verschoben'; };
  /* ----- Pfade: „l.0.1“ → Seite und Indexliste ----- */
  const splitP = p => { const a = String(p).split('.'); return { s: a[0], path: a.slice(1).map(Number) }; };
  const nodeAt = (eq, p) => { const q = splitP(p); return K.getAt(eq[q.s], q.path); };
  /** Pfad der Größe (Zahl mit Einheit), zu der der Knoten gehört – oder null */
  const qtyPath = (eq, p) => { const q = splitP(p); for (let path = q.path.slice(), i = 0; i < 2; i++, path = path.slice(0, -1)) { const n = K.getAt(eq[q.s], path); if (n && K.hasUnits(n) && !K.varsOf(n).length) return q.s + (path.length ? '.' + path.join('.') : ''); if (!path.length) break; } return null; };
  const pathOf = t => { const n = t.closest('.rw-n'); return n ? (n.dataset.pp || n.dataset.p) : null; };

  /* ----- Zeilen anlegen und prüfen ----- */
  const gegSub = x => S.geg.reduce((t, g) => K.substitute(t, g.s, qNode(g)), x);
  /** passt die neue Gleichung zu einer früheren Zeile (auch mit eingesetzten Werten oder einer eingesetzten Formel)? */
  function judge(eq, baseId) {
    const prior = S.lines.filter(l => eqOf(l)); if (!prior.length) return null;
    const base = prior.find(l => l.id === baseId) || prior[prior.length - 1], cands = [base, ...prior.filter(l => l !== base).slice(-7).reverse()], pos = hasUnitsCtx() || K.hasUnits(eq.l) || K.hasUnits(eq.r);
    const defs = [...prior.map(eqOf), ...taskFormeln().map(f => f.eq)].map(e => { const n = K.solvedFor(e); return n ? { n, x: K.solvedSide(e, n), e } : null; }).filter(Boolean);
    const both = (E, f) => K.EQ(f(E.l), f(E.r));
    const variants = [x => x]; if (S.geg.length) variants.push(gegSub);
    for (const d of defs.slice(-8)) { variants.push(x => K.substitute(x, d.n, d.x)); if (S.geg.length) variants.push(x => gegSub(K.substitute(x, d.n, d.x))); }
    let first = null;
    for (const c of cands) { const ce = eqOf(c); for (let i = 0; i < variants.length; i++) { let r; try { const a = both(ce, variants[i]), b = both(eq, variants[i]); if (i && K.isZero(K.add([b.l, K.neg(b.r)])) ) continue; r = K.relate(a, b, { pos }); } catch (e) { r = 'unklar'; } if (first === null) first = r; if (r === 'ok') return 'ok'; if (i === 0 && c === base && (r === 'teil' || r === 'mehr')) return r; } }
    return first || 'unklar';
  }
  /* Triviale Rechnungen mit Zahlen (+ − · :) ausrechnen → { eq, paths: [vorher markierte Stellen] } oder null */
  /* Zahlen (auch mit Einheiten) und – außer in „frei“ – gleichartige Terme (5x − 25x, 72x² + 3x²) */
  const isC = x => x.t === 'n' || x.t === 'U' || (x.t === 'neg' && isC(x.x)) || (x.t === 'sqrt' && isC(x.x)) || (x.t === '^' && isC(x.b) && isC(x.e)) || (x.t === '+' && x.a.every(isC)) || (x.t === '*' && x.a.every(isC)) || (x.t === '/' && isC(x.n) && isC(x.d));
  const hasOp = x => x.t === '+' || x.t === 'sqrt' || x.t === '^' || (x.t === '*' && !x.q && !(x.a.length === 2 && x.a[0].t === 'n' && x.a[1].t === 'U')) || (x.t === 'neg' ? hasOp(x.x) : x.t === '/' ? true : false); /* 8/2 → 4; ein Bruch, der keine ganze Zahl ergibt (6/8), bleibt (siehe fracNN) */
  const intLike = x => x.t === 'n' || (x.t === 'neg' && x.x.t === 'n');
  const fracNN = x => x.t === '/' && intLike(x.n) && intLike(x.d);
  /** Monom → Schlüssel des Variablenteils ('' = Zahl) oder null; Einheiten zählen wie Zahlen nur mit gleicher Einheit */
  function monoKey(x) {
    switch (x.t) {
      case 'n': return ''; case 'v': return x.n + '^1'; case 'neg': return monoKey(x.x);
      case '^': return x.b.t === 'v' && x.e.t === 'n' ? x.b.n + '^' + K.toText(x.e) : null;
      case 'U': return '[' + K.unitText(x.f) + ']';
      case '*': { const ks = []; for (const f of x.a) { const k = monoKey(f); if (k == null) return null; if (k) ks.push(k); } return ks.sort().join('·'); }
      case '/': return isC(x.d) && !K.hasUnits(x.d) ? monoKey(x.n) : null;
    }
    return null;
  }
  const isMono = x => monoKey(x) != null;
  function foldC(x, p, marks, like) {
    if (isC(x)) { if (intLike(x) || !hasOp(x)) return x; let v; try { v = normNeg(simp(x)); } catch (e) { return x; }
      if (K.toSrc(v) === K.toSrc(x)) return x; if (intLike(v) || hasOp(x) && !fracNN(x)) { marks.push(p); return v; } return x; }
    if (x.t === '+' || (x.t === '*' && !x.q)) {
      let a = x.a.map((y, i) => foldC(y, [...p, i], marks, like));
      // Zahlen zusammenfassen (Summe: auch gleichartige Terme)
      const groupsBy = new Map(); a.forEach((y, i) => { const k = x.t === '+' ? (like ? monoKey(y) : (isC(y) ? '' : null)) : (isC(y) ? '' : null); if (k == null) return; if (!groupsBy.has(k)) groupsBy.set(k, []); groupsBy.get(k).push(i); });
      for (const [, ci] of groupsBy) { if (ci.length < 2) continue; const C = x.t === '+' ? K.add(ci.map(i => a[i])) : K.mul(ci.map(i => a[i])); let v; try { v = normNeg(simp(C)); } catch (e) { v = null; }
        if (v && (x.t === '*' || isMono(v) || isC(v))) { ci.forEach(i => marks.push([...p, i])); a = a.map((y, i) => (i === ci[0] ? v : ci.includes(i) ? null : y)); } }
      a = a.filter(Boolean); a = a.filter(y => !(a.length > 1 && (x.t === '+' ? K.isZero(y) : y.t === 'n' && K.toText(y) === '1')));
      if (x.t === '*' && like && a.length > 1 && a.every(isMono) && a.filter(y => !isC(y)).length === 1 && !a.some(y => K.hasUnits(y))) { /* mit Einheit bleibt „25 m/s · t“ stehen */ // 3·4x → 12x (Exponent bleibt)
        const C = K.mul(a); let v; try { v = normNeg(simp(C)); } catch (e) { v = null; } if (v && isMono(v) && K.toSrc(v) !== K.toSrc(C)) { marks.push(p); return v; } }
      return a.length === 1 ? a[0] : x.t === '+' ? K.add(a) : K.mul(a);
    }
    if (x.t === 'neg') { const y = foldC(x.x, [...p, 0], marks, like); return y === x.x ? x : { t: 'neg', x: y }; }
    if (x.t === 'sqrt' && like && x.x.t === '^' && x.x.b.t === 'v' && x.x.e.t === 'n' && K.toText(x.x.e) === '2') { marks.push(p); return x.x.b; } // √(x²) → x (Schulmathematik: positive Lösung)
    if (x.t === '/') { const n = foldC(x.n, [...p, 0], marks, like), d = foldC(x.d, [...p, 1], marks, like);
      if (like && isC(d) && !K.hasUnits(d) && isMono(n) && !isC(n)) { let v; try { v = normNeg(simp(K.frac(n, d))); } catch (e) { v = null; } if (v && isMono(v) && v.t !== '/' && K.toSrc(v) !== K.toSrc(K.frac(n, d))) { marks.push(p); return v; } } // 15x/5 → 3x
      return n === x.n && d === x.d ? x : K.frac(n, d, x.inl); }
    return x;
  }
  /** (−20)·x → −20x */
  const normNeg = v => { if (v && v.t === '*' && !v.q && v.a[0].t === 'neg' && v.a[0].x.t === 'n') return { t: 'neg', x: K.mul([v.a[0].x, ...v.a.slice(1)]) }; if (v && v.t === '*' && !v.q && v.a[0].t === 'n' && v.a[0].r.p < 0n) return { t: 'neg', x: K.mul([K.N(Number(-v.a[0].r.p) / Number(v.a[0].r.q)), ...v.a.slice(1)]) }; if (v && v.t === 'n' && v.r.p < 0n) return { t: 'neg', x: K.N(Number(-v.r.p) / Number(v.r.q)) }; return v; };
  /* Gleiche Faktoren zu Potenzen: m·m·m → m³, t·3a·2t → 3·2·a·t² (dann 6at²). Zahlen nach vorn, Variablen alphabetisch.
     marks: Pfade der zusammengefassten Faktoren (vorher), outs: Pfade der neuen Potenzen (nachher) */
  const powBase = y => (y.t === 'v' ? { b: y.n, e: 1 } : y.t === '^' && y.b.t === 'v' && y.e.t === 'n' && y.e.r.q === 1n && y.e.r.p > 0n ? { b: y.b.n, e: Number(y.e.r.p) } : null);
  function powC(x, p, marks, outs) {
    const sub = (y, i) => powC(y, [...p, i], marks, outs);
    if (x.t === '*' && !x.q) {
      const a = x.a.map(sub); if (a.some(y => y.t === 'U' || (y.t === '*' && y.q))) return a.some((y, i) => y !== x.a[i]) ? K.mul(a) : x; // mit Einheiten nicht
      const G = new Map(); a.forEach((y, i) => { const B = powBase(y); if (!B) return; if (!G.has(B.b)) G.set(B.b, []); G.get(B.b).push(i); });
      const multi = [...G].filter(([, ix]) => ix.length > 1); if (!multi.length) return a.some((y, i) => y !== x.a[i]) ? K.mul(a) : x;
      multi.forEach(([, ix]) => ix.forEach(i => marks.push([...p, i])));
      const nums = a.filter(y => isC(y)), vars = [], rest = [], seen = new Set();
      a.forEach(y => { if (isC(y)) return; const B = powBase(y); if (!B) { rest.push(y); return; } if (seen.has(B.b)) return; seen.add(B.b); const ix = G.get(B.b), e = ix.reduce((s2, j) => s2 + powBase(a[j]).e, 0); vars.push({ b: B.b, n: e === 1 ? K.V(B.b) : K.pow(K.V(B.b), K.N(e)), hit: ix.length > 1 }); });
      vars.sort((u, v) => u.b.localeCompare(v.b, 'de'));
      const L = [...nums, ...vars.map(v => v.n), ...rest];
      if (L.length === 1) outs.push(p); else vars.forEach((v, i) => { if (v.hit) outs.push([...p, nums.length + i]); });
      return K.mul(L);
    }
    if (x.t === '+') { const a = x.a.map(sub); return a.some((y, i) => y !== x.a[i]) ? K.add(a) : x; }
    if (x.t === 'neg') { const y = powC(x.x, [...p, 0], marks, outs); return y === x.x ? x : { t: 'neg', x: y }; }
    if (x.t === '/') { const n = powC(x.n, [...p, 0], marks, outs), d = powC(x.d, [...p, 1], marks, outs); return n === x.n && d === x.d ? x : K.frac(n, d, x.inl); }
    return x;
  }
  function powEq(eq) { const m = [], o = []; const l = powC(eq.l, ['l'], m, o), r = powC(eq.r, ['r'], m, o); return m.length ? { eq: K.EQ(l, r), from: m.map(q => q.join('.')), to: o.map(q => q.join('.')) } : null; }
  /** Schritt für Schritt: gleiche Faktoren lavendel umrahmt → ziehen sich zur Potenz zusammen (lavendel) → Zahlen ausrechnen (gelb); gespeichert wird nur das Ergebnis */
  function powFlow(eq0, P, note, k, baseId, st) {
    const f = foldEq(P.eq), fin = f ? f.eq : P.eq;
    noFold = true; let L; try { L = addLine(fin, note, k, baseId, st); } finally { noFold = false; } if (!L) return;
    if (facAnim) facAnim.finish(); ev('potenz-zusammengefasst');
    const T = [], show = (eq, after) => { calcShow = { id: L.id, eq, paths: [] }; wegOn = true; draw(); after && after(); };
    const boxes = (keys, z) => { const st0 = body.querySelector('.rw-line.act .rw-stage'), eqn = st0 && st0.querySelector('.rw-eqn'); if (!eqn) return; eqn.classList.add('rw-wegb'); const bb = eqn.getBoundingClientRect();
      keys.forEach(kk => { const n = nodeEl(st0, kk); if (!n) return; n.classList.add('rw-hlt'); const r = n.getBoundingClientRect(), fb = document.createElement('span'); fb.className = 'rw-pair' + (z ? ' z' : ''); fb.style.cssText = `left:${r.left - bb.left - 5}px;top:${r.top - bb.top - 3}px;width:${r.width + 10}px;height:${r.height + 6}px`; eqn.appendChild(fb); }); };
    const end = () => { T.forEach(clearTimeout); wegOn = false; calcShow = null; facAnim = null; draw(); };
    let tm = 0; const at = (ms, fn) => { tm += ms; T.push(setTimeout(() => { if (facAnim && facAnim.weg === L.id) fn(); }, dur(tm))); };
    facAnim = { timers: T, finish: end, t0: Date.now(), weg: L.id };
    show(eq0, () => boxes(P.from));
    at(900, () => show(eq0, () => boxes(P.from, true)));
    at(650, () => show(P.eq, () => boxes(P.to)));
    if (f) at(1000, () => show(P.eq, () => { const st0 = body.querySelector('.rw-line.act .rw-stage'); f.paths.forEach(k2 => st0 && nodeEl(st0, k2)?.classList.add('calc')); }));
    at(f ? 1300 : 900, end);
    return L;
  }
  function foldEq(eq) { const m = [], like = !FREI; const l = foldC(eq.l, ['l'], m, like), r = foldC(eq.r, ['r'], m, like); return m.length ? { eq: K.EQ(l, r), paths: m.map(q => q.join('.')) } : null; }
  let trace = null; // Umwandlung verfolgen: { steps, i, eq, p, n, u, to } – die Herleitung läuft in der aktiven Zeile
  let calcShow = null, calcT = 0, noFold = false; // { id, eq (vorher), paths }
  function calcEnd() { if (!calcShow) return; clearTimeout(calcT); const id = calcShow.id; calcShow = null; draw();
    body.querySelectorAll(`.rw-line[data-line="${id}"] .rw-stage .rw-eqn`).forEach(x => { x.classList.remove('calcin'); void x.offsetWidth; x.classList.add('calcin'); }); }
  function addLine(eq, note, k, baseId, st) {
    if ((k === 'frei' || k === 'op') && manip && !noFold && !FREI) { const P = powEq(eq); if (P) return powFlow(eq, P, note, k, baseId, st); }
    if ((k === 'frei' || k === 'op') && manip && !noFold) { const f = foldEq(eq); if (f) { const id0 = S.lines.length; noFold = true; try { addLine(f.eq, note, k, baseId, st); } finally { noFold = false; } const L1 = S.lines[S.lines.length - 1];
      if (S.lines.length > id0) { calcShow = { id: L1.id, eq, paths: f.paths }; draw(); const st0 = body.querySelector('.rw-line.act .rw-stage'); f.paths.forEach(k2 => st0 && nodeEl(st0, k2)?.classList.add('calc')); clearTimeout(calcT); calcT = setTimeout(calcEnd, dur(1300)); } return; } }
    const A0 = actLine(), e0 = A0 && eqOf(A0), mv = lastMove; lastMove = null; let g1 = []; try { g1 = remapG(e0, groups, eq, mv); } catch (er) { g1 = []; }
    const L = { id: uid(), src: K.eqSrc(eq), k: k || 'op' }; if (note) L.note = note; if (g1.length) L.g = g1; groups = g1.map(g => ({ ...g })); openG = -1; shiftA = null;
    if (st) L.st = st; else if (feedback && (k === 'frei')) { const j = judge(eq, baseId); if (j) L.st = j; }
    S.lines.push(L); S.act = L.id; sel = []; changed(); draw(); toEnd();
    if (L.st === 'ok' && k === 'frei') ev('zeile-richtig'); const res = K.resultOf(eq); if (res && L.st !== 'falsch' && (!S.ges.length || S.ges.some(g => g.s === res.name))) ev('ergebnis');
    return L;
  }
  /** Zahl und Einheit bleiben zusammen: 1200·a·kg → 1200 kg · a */
  const fixQ = x => K.mapTree(x, n => { if (n.t === '*' && !n.q) { const nums = n.a.filter(k => k.t === 'n'), us = n.a.filter(k => k.t === 'U'), rest = n.a.filter(k => k.t !== 'n' && k.t !== 'U');
    if (us.length && nums.length === 1 && rest.length) return K.mul([K.qty(nums[0], us.length === 1 ? us[0] : K.U(us.flatMap(u => u.f))), ...rest.map(fixQ)]); } return null; });
  const simp = x => fixQ(K.simplify(x, { approx: hasUnitsCtx() || K.hasUnits(x) }));
  const simpEq = eq => K.EQ(simp(eq.l), simp(eq.r));
  /** nach einer Umformung: mit voller Führung rechnet die App gleich aus */
  function derived(eq, note, raw) { snap(); try { addLine(eq, note, 'op', null, feedback ? 'ok' : null); } catch (e) { undo.pop(); say(e.message, 'bad'); } }

  /* ----- Aktionen ----- */
  function replacements(name, A) { // womit lässt sich die Variable ersetzen?
    const out = []; const g = S.geg.find(x => x.s === name); if (g) out.push({ label: gegHtml(g), node: qNode(g), note: 'Wert eingesetzt' });
    const srcs = [...S.lines.filter(l => l !== A).map((l, i) => ({ eq: eqOf(l), tag: 'Zeile ' + (S.lines.indexOf(l) + 1) })), ...taskFormeln().map(f => ({ eq: f.eq, tag: f.name || 'Formel' }))];
    const seen = new Set();
    for (const s of srcs) { if (!s.eq || K.solvedFor(s.eq) !== name) continue; const x = K.solvedSide(s.eq, name), key = K.toSrc(x); if (seen.has(key)) continue; const own = eqOf(A) && K.solvedFor(eqOf(A)) === name ? K.solvedSide(eqOf(A), name) : null; if (own && K.toSrc(own) === key) continue; /* nicht durch sich selbst ersetzen */ seen.add(key); out.push({ label: `<span class="rw-eqn" style="font-size:18px">${K.eqHtml(K.EQ(K.V(name), x))}</span><small>${esc(s.tag)}</small>`, node: x, note: 'eingesetzt' }); }
    return out;
  }
  /** ausgewählte Kugel(n) → { target, apply(y) → neue Seite, s } */
  /** Gegenpaar innerhalb der Auswahl (gekoppelte Kugeln): beide Teile müssen ausgewählt sein */
  function selPairs(eq) {
    if (!sel.length) return []; const q = sel.map(splitP), s2 = q[0].s; if (q.some(x => x.s !== s2)) return [];
    const inSel = kk => sel.some(z => kk === z || kk.startsWith(z + '.'));
    const pp = q.length === 1 ? q[0].path : q[0].path.slice(0, -1); // gemeinsamer Oberbaum der Auswahl
    let sub = pp, pr = null; for (let d = pp.length; d >= 0 && !pr; d--) { sub = pp.slice(0, d); const nd = K.getAt(eq[s2], sub); const f2 = nd && findPair(nd); if (f2) { const full = { ...f2, p: [...sub, ...f2.p] }; if (pairKeys(s2, full).every(inSel) || pairKeys(s2, full).every(kk => sel.some(z => z.startsWith(kk) || kk.startsWith(z)))) pr = full; } }
    return pr ? [{ s: s2, pr }] : [];
  }
  function selTarget(eq) {
    if (!sel.length) return null; const q = sel.map(splitP), s2 = q[0].s;
    if (q.length === 1) { const target = K.getAt(eq[s2], q[0].path); return target ? { s: s2, target, apply: y => K.setAt(eq[s2], q[0].path, y) } : null; }
    const pp = q[0].path.slice(0, -1), par = K.getAt(eq[s2], pp); if (!par || !par.a) return null; const idx = q.map(x => x.path[x.path.length - 1]).sort((a, b) => a - b);
    const target = par.t === '+' ? K.add(idx.map(i => par.a[i])) : K.mul(idx.map(i => par.a[i]));
    return { s: s2, target, apply: y => { const kidsNew = par.a.filter((_, i) => !idx.includes(i)), drop = kidsNew.length && y.t === 'n' && (par.t === '+' ? y.r.p === 0n : y.r.p === 1n && y.r.q === 1n); if (!drop) kidsNew.splice(idx[0], 0, y); return K.setAt(eq[s2], pp, par.t === '+' ? K.add(kidsNew) : K.mul(kidsNew)); } };
  }
  const atomic = x => x.t === 'n' || x.t === 'v' || x.t === 'U' || (x.t === '*' && x.q) || (x.t === 'neg' && atomic(x.x));
  /** enthält eine Klammer, die sich auflösen lässt (Summe unter einem Produkt, Bruch, Minus oder einer Potenz) */
  function canExpand(x, par) { if (x.t === '+' && par && par.t !== '+') return true; return K.kids(x).some(k => canExpand(k, x)); }
  /** Monom → { c: Zahl (Knoten), v: { Variable: Hochzahl } } oder null */
  function monoOf(x) {
    if (x.t === 'n') return { c: x, v: {} }; if (x.t === 'v') return { c: K.N(1), v: { [x.n]: 1 } };
    if (x.t === '^' && x.b.t === 'v' && x.e.t === 'n' && x.e.r.q === 1n && x.e.r.p > 0n) return { c: K.N(1), v: { [x.b.n]: Number(x.e.r.p) } };
    if (x.t === 'neg') { const m = monoOf(x.x); return m && { c: K.neg(m.c), v: m.v }; }
    if (x.t === '*' && !x.q) { let c = K.N(1); const v = {}; for (const f of x.a) { const m = monoOf(f); if (!m) return null; c = simp(K.mul([c, m.c])); for (const k in m.v) v[k] = (v[k] || 0) + m.v[k]; } return { c, v }; }
    return null;
  }
  const gcdI = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  /** gemeinsamer Faktor einer Summe → { f: Knoten, trivial } oder null (kein gemeinsamer Faktor) */
  function factorOf(x) {
    if (x.t !== '+' || x.a.length < 2 || !K.varsOf(x).length) return null; const M = x.a.map(monoOf); if (M.some(m => !m || m.c.t === 'neg' ? !m || m.c.x.t !== 'n' || m.c.x.r.q !== 1n : m.c.t !== 'n' || m.c.r.q !== 1n)) return null;
    const ci = m => (m.c.t === 'neg' ? m.c.x.r.p : m.c.r.p); let g = 0n; M.forEach(m => { g = gcdI(g, ci(m)); });
    const vars = Object.keys(M[0].v).filter(k => M.every(m => m.v[k])), pw = {}; vars.forEach(k => { pw[k] = Math.min(...M.map(m => m.v[k])); });
    const parts = []; if (g > 1n) parts.push(K.N(Number(g))); vars.forEach(k => parts.push(pw[k] === 1 ? K.V(k) : K.pow(K.V(k), K.N(pw[k]))));
    if (!parts.length) return null; const trivial = parts.length === 1 && (parts[0].t === 'n' || parts[0].t === 'v');
    return { f: parts.length === 1 ? parts[0] : K.mul(parts), trivial };
  }
  /** Summe durch Faktor F teilen → ausgeklammerte Form oder null, wenn F nicht in jedem Summanden steckt */
  function factorOut(x, F) {
    const Q = []; for (const t of x.a) { let q; try { q = simp(K.frac(t, F)); } catch (e) { return null; } let bad = false; K.walk(q, n => { if (n.t === '/' && K.varsOf(n.d).length) bad = true; if (n.t === '^' && n.e.t === 'neg') bad = true; }); if (bad) return null; Q.push(q); }
    return K.mul([F, K.add(Q)]);
  }
  /** lässt sich die Auswahl trivial ausrechnen (Zahlen, gleichartige Terme)? → Ergebnis oder null */
  function foldsTo(x) { const m = []; let y; try { y = foldC(x, [], m, true); } catch (e) { return null; } if (!m.length || K.toSrc(y) === K.toSrc(x)) return null; try { if (K.toSrc(normNeg(simp(y))) !== K.toSrc(y)) return null; } catch (e) { return null; } return y; } // nur, wenn danach nichts mehr zu tun bleibt (sonst Eingabefeld)
  /** eine Zeile mit „vorher“-Ansicht zeigen: die Stellen blinken gelb und lösen sich dann zum neuen Stand auf */
  function showCalc(eqBefore, paths) { const L1 = actLine(); if (!L1 || !paths.length) return; calcShow = { id: L1.id, eq: eqBefore, paths }; draw(); const st0 = body.querySelector('.rw-line.act .rw-stage'); paths.forEach(k2 => st0 && nodeEl(st0, k2)?.classList.add('calc')); clearTimeout(calcT); calcT = setTimeout(calcEnd, dur(1300)); }
  /** Doppelbruch → ein Bruch (nichts gekürzt: danach sieht man, was sich weghebt) */
  function flatSel() { const A = actLine(), eq = eqOf(A), T = eq && selTarget(eq); if (!T) return; const y = K.flatFrac(T.target), side = T.apply(y), n = T.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side), keys = sel.slice();
    snap(); sel = []; openG = -1; noFold = true; try { addLine(n, 'zu einem Bruch', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eq, keys); ev('zusammengefasst'); }
  function foldSel() { const A = actLine(), eq = eqOf(A), T = eq && selTarget(eq); if (!T) return; const y = foldsTo(T.target); if (!y) return; const side = T.apply(y), n = T.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side), keys = sel.slice();
    snap(); sel = []; openG = -1; noFold = true; try { addLine(n, 'zusammengefasst', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eq, keys); ev('zusammengefasst'); }
  /* Ausmultiplizieren: 1. Faktor vor der Klammer blinkt türkis, 2. er wandert zu jedem Summanden (Zwischenzeile „2·x + 2·3“),
     3. was sich ausrechnen lässt, blinkt gelb und wird zur nächsten Zeile. Sonst (z. B. (a + b)(c + d)): Auswahl blinkt, dann Ergebnis. */
  function expandSel() {
    { const A0 = actLine(), e0 = A0 && eqOf(A0); if (e0 && sel.length === 1) { const q = splitP(sel[0]); if (q.path.length) { const par = K.getAt(e0[q.s], q.path.slice(0, -1)); if (par && par.t === 'neg') sel = [pkey(q.s, q.path.slice(0, -1))]; } } } // −3(2x − 4): das Minus wird mit ausmultipliziert
    const A = actLine(), eq = eqOf(A), T = eq && selTarget(eq); if (!T) return; const X = T.target, ng = X.t === 'neg', core = ng ? X.x : X, keys = sel.slice();
    const fallback = () => { let y; try { y = simp(X); } catch (e) { say(e.message, 'bad'); return; } if (K.toSrc(y) === K.toSrc(X)) { say('Hier gibt es nichts zu vereinfachen.'); return; }
      const side = T.apply(y), n = T.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side); snap(); sel = []; openG = -1; noFold = true; try { addLine(n, 'vereinfacht', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eq, keys); ev('zusammengefasst'); };
    const sums = core.t === '*' && !core.q ? core.a.map((c, i) => (c.t === '+' ? i : -1)).filter(i => i >= 0) : [];
    if (sums.length !== 1 || core.a.length < 2) return fallback();
    const si = sums[0], Ff = core.a.filter((_, i) => i !== si), S2 = core.a[si];
    // Schlüssel der Faktoren in der aktuellen Zeile
    let fkeys; if (keys.length === 1) { const p = splitP(keys[0]).path, cp = ng ? [...p, 0] : p; fkeys = core.a.map((_, i) => i).filter(i => i !== si).map(i => pkey(T.s, [...cp, i])); } else fkeys = keys.filter(k => { const n = K.getAt(eq[splitP(k).s], splitP(k).path); return n && n.t !== '+'; });
    const D = S2.a.map(t => { const tn = t.t === 'neg', tc = tn ? t.x : t, m = { t: '*', a: [...Ff.map(f => K.clone(f)), ...(tc.t === '*' && !tc.q ? tc.a : [tc])] }; return (tn !== ng) ? { t: 'neg', x: m } : m; });
    const sideD = T.apply(K.add(D)), eqD = T.s === 'l' ? K.EQ(sideD, eq.r) : K.EQ(eq.l, sideD);
    const nf = []; D.forEach(d => { const p = findPath(eqD[T.s], d); if (!p) return; const inner = d.t === 'neg' ? [...p, 0] : p; Ff.forEach((_, j) => nf.push(pkey(T.s, [...inner, j]))); });
    const st = () => body.querySelector('.rw-line.act .rw-stage'); let stage = 0;
    const step2 = () => { stage = 2; const S0 = st(), from = S0 ? fkeys.map(k => nodeEl(S0, k)).filter(Boolean).map(n => n.getBoundingClientRect()) : [], html = S0 && fkeys.length ? fkeys.map(k => nodeEl(S0, k)?.innerHTML || '').join('') : '';
      noFold = true; try { addLine(eqD, 'ausmultipliziert', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; }
      const S1 = st(); if (!S1 || !from.length) return; const fr = from.reduce((a, r) => ({ left: Math.min(a.left, r.left), top: Math.min(a.top, r.top) }), { left: 1e9, top: 1e9 });
      const groupsN = []; for (let i = 0; i < nf.length; i += Ff.length) groupsN.push(nf.slice(i, i + Ff.length).map(k => nodeEl(S1, k)).filter(Boolean));
      groupsN.forEach(els => { if (!els.length) return; const r = els[0].getBoundingClientRect(), c = document.createElement('div'); c.className = 'rw-ffly'; c.innerHTML = html; const cs = getComputedStyle(els[0]);
        c.style.cssText = `left:${fr.left}px;top:${fr.top}px;font:${cs.font};`; document.body.appendChild(c); els.forEach(x => { x.style.visibility = 'hidden'; });
        requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = `translate(${r.left - fr.left}px, ${r.top - fr.top}px)`; }));
        facAnim && facAnim.timers.push(setTimeout(() => { c.remove(); els.forEach(x => { x.style.visibility = ''; x.classList.add('facf'); }); }, dur(600))); }); };
    const step3 = () => { stage = 3; document.querySelectorAll('.rw-ffly').forEach(x => x.remove()); const f = foldEq(eqD); facAnim = null; if (f) addLine(eqD, 'zusammengefasst', 'op', null, feedback ? 'ok' : null); ev('zusammengefasst'); };
    snap(); sel = []; openG = -1; draw();
    const finish = () => { if (!facAnim) return; facAnim.timers.forEach(clearTimeout); const fa = facAnim; facAnim = { timers: [], finish: () => {} }; if (stage < 2) step2(); facAnim = fa; facAnim.timers = []; step3(); if (calcShow) calcEnd(); };
    facAnim = { timers: [], finish, t0: Date.now() };
    const S0 = st(); fkeys.forEach(k => S0 && nodeEl(S0, k)?.classList.add('facf'));
    facAnim.timers.push(setTimeout(() => { if (facAnim) step2(); }, dur(1300)));
    facAnim.timers.push(setTimeout(() => { if (facAnim) step3(); }, dur(2700)));
  }

  /* ----- „geführt“: nächster Schritt als Vorschlag (Kopplung angelegt, Rechenart vorgewählt, Kugel pulsiert) ----- */
  let sugDone = '', sugKey = null;
  const sameG = (g, c) => g.s === c.s && g.pp.join('.') === c.pp.join('.') && String(g.idx) === String(c.idx) && JSON.stringify(g.x || null) === JSON.stringify(c.x || null);
  /** Teil (Pfad) als Kugel: einzelnes Element → sein Schlüssel; sonst Kopplung nötig */
  function ballFor(eq, s2, path) { let p = path, n = K.getAt(eq[s2], p); if (n && n.t === 'neg') { p = [...p, 0]; n = n.x; } const at = atomsOf(n, p); return at.length === 1 ? { key: pkey(s2, at[0]) } : { couple: { s: s2, pp: p, idx: null } }; }
  function suggestion() {
    const A = actLine(), eq = A && eqOf(A); if (!eq) return null;
    const vs = [...new Set([...K.varsOf(eq.l), ...K.varsOf(eq.r)])], T = (S.ges[0] && S.ges[0].s) || cfg.ges?.[0]?.split(/[\s=]/)[0] || (vs.length === 1 ? vs[0] : vs.includes('x') ? 'x' : null); if (!T) return null;
    const has = x => K.varsOf(x).includes(T), tl = has(eq.l), tr = has(eq.r); if (!tl && !tr) return null;
    const move = (s2, path, node) => { const neg = node.t === 'neg'; return { ...ballFor(eq, s2, path), op: neg ? '+' : '-', say: 'Bring den Teil ohne ' + T + ' auf die andere Seite.' }; };
    if (tl && tr) { const X = eq.r; if (X.t === '+') { const i = X.a.findIndex(has); return { ...move('r', [i], X.a[i]), say: 'Bring alles mit ' + T + ' auf die linke Seite.' }; } return { ...ballFor(eq, 'r', []), op: X.t === 'neg' ? '+' : '-', say: 'Bring alles mit ' + T + ' auf die linke Seite.' }; }
    const S2 = tl ? 'l' : 'r', O = tl ? 'r' : 'l', X = eq[S2];
    if (X.t === 'v' && X.n === T) { // freigestellt
      if (S2 === 'r') return { btn: 'swap', say: 'Tausche die Seiten, damit ' + T + ' links steht.' };
      if (S.geg.some(g => K.varsOf(eq[O]).includes(g.s))) return { btn: 'werte', say: 'Setze jetzt die gegebenen Werte ein.' };
      const g = S.ges.find(x => x.s === T), r = K.resultOf(eq); if (g && g.u && r && r.unit && r.unit !== g.u) { const qp = qtyPath(eq, O); return { key: qp ? pkey(O, splitP(qp).path) : null, btn: 'unit', say: 'Tippe die Kugel an und rechne in ' + g.u + ' um.' }; }
      return r ? { say: 'Geschafft – übernimm das Ergebnis.' } : null; }
    if (X.t === '+') { const j = X.a.findIndex(y => !has(y)); if (j >= 0) return move(S2, [j], X.a[j]);
      return { couple: { s: S2, pp: [], idx: null }, btn: 'factor', say: 'Tippe die gekoppelte Kugel an und klammere ' + T + ' aus.' }; }
    if (X.t === '*' && !X.q) { const idx = X.a.map((y, i) => (has(y) ? -1 : i)).filter(i => i >= 0); if (!idx.length) return null;
      const b = idx.length === 1 ? ballFor(eq, S2, [idx[0]]) : { couple: { s: S2, pp: [], idx } }; return { ...b, op: ':', say: 'Teile durch den Faktor vor ' + T + '.' }; }
    if (X.t === '/') return { ...ballFor(eq, S2, [1]), op: '*', say: 'Multipliziere mit dem Nenner.' };
    if (X.t === '^' && X.e.t === 'n' && K.toText(X.e) === '2') return { op: 'sqrt', say: 'Ziehe auf beiden Seiten die Wurzel (beide Seiten antippen).' };
    if (X.t === 'sqrt') return { op: 'sq', say: 'Quadriere beide Seiten (beide Seiten antippen).' };
    return null;
  }
  function applySug() {
    sugKey = null; if (!GEF || !manip || factorM || draft) return; const A = actLine(), eq = A && eqOf(A); if (!eq) return;
    const sg = suggestion(); if (!sg) return; const id = A.id + '|' + A.src;
    if (sg.couple && validG(eq, sg.couple)) { let i = groups.findIndex(g => sameG(g, sg.couple)); if (i < 0 && sugDone !== id && !groups.some(o => o.s === sg.couple.s && gAtoms(eq, o).some(a => covers(sg.couple, sg.couple.s, a)))) { groups.push({ ...sg.couple, pp: sg.couple.pp.slice() }); i = groups.length - 1; saveG(); } if (i >= 0) sugKey = 'g' + i; }
    else if (sg.key) sugKey = sg.key;
    if (sugDone !== id) { sugDone = id; if (sg.op && !fop) fop = sg.op; }
  }
  let factorM = null; // { s, keys (Summanden), atoms: [Pfade], picked: Set(Pfad-Schlüssel), sum }
  function factorSel() {
    const A = actLine(), eq = eqOf(A), T = eq && selTarget(eq); if (!T) return; const fo = factorOf(T.target); if (!fo) { say('Hier gibt es keinen gemeinsamen Faktor.'); return; }
    if (fo.trivial) { factorAnimate(eq, T, fo.f); return; }
    openG = -1; const sp = sel.map(splitP); factorM = { s: sp[0].s, sel: sel.slice(), atoms: baseUnits(eq).filter(b => b.s === sp[0].s && sp.some(q => pre(q.path, b.p))).map(b => b.p), picked: new Set() };
    say('Kopple, was du ausklammern willst – dann OK.'); draw(); toEnd();
  }
  /* Ausklammern in zwei Zeilen mit Animation: 1. jeder Summand als „Faktor · Rest“ (Geändertes blinkt gelb), 2. der gemeinsame Faktor
     blinkt türkis, 3. die Faktoren gleiten nach vorn und verschmelzen → „F(…)“. Antippen überspringt. */
  let facAnim = null;
  function factorAnimate(eq, T, F) {
    const y = factorOut(T.target, F); if (!y) return; const Ff = F.t === '*' && !F.q ? F.a : [F], note = K.toText(F) + ' ausgeklammert';
    // Zerlegung bauen: Summand → Faktor · Rest (Minus bleibt außen)
    const D = T.target.a.map(t => { const ng = t.t === 'neg', core = ng ? t.x : t; let q; try { q = normNeg(simp(K.frac(core, F))); } catch (e) { return null; }
      const qn = q.t === 'neg', qc = qn ? q.x : q, qf = qc.t === 'n' && K.toText(qc) === '1' ? [] : qc.t === '*' && !qc.q ? qc.a : [qc];
      const m = { t: '*', a: [...Ff.map(f => K.clone(f)), ...qf] }, node = qf.length || Ff.length > 1 ? m : K.clone(Ff[0]); return { node: (ng !== qn) ? { t: 'neg', x: node } : node, changed: K.toSrc(node) !== K.toSrc(core), n: Ff.length }; });
    if (D.some(d => !d)) return;
    const sideD = T.apply(K.add(D.map(d => d.node))), eqD = T.s === 'l' ? K.EQ(sideD, eq.r) : K.EQ(eq.l, sideD);
    const sideY = T.apply(y), eqY = T.s === 'l' ? K.EQ(sideY, eq.r) : K.EQ(eq.l, sideY);
    // Pfade der Summanden und der Faktoren in der Zerlegung
    const marks = [], facs = []; D.forEach(d => { const p = findPath(eqD[T.s], d.node); if (!p) return; const pk = pkey(T.s, p); if (d.changed) marks.push(pk); const inner = d.node.t === 'neg' ? [...p, 0] : p;
      if (d.node.t === 'neg' ? d.node.x.t === '*' : d.node.t === '*') for (let j = 0; j < d.n; j++) facs.push(pkey(T.s, [...inner, j])); else facs.push(pkey(T.s, inner)); });
    snap(); sel = []; openG = -1; noFold = true; try { addLine(eqD, 'zerlegt', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; }
    const A = actLine(); if (!A) return; const st = () => body.querySelector('.rw-line.act .rw-stage');
    const finish = () => { if (!facAnim) return; facAnim.timers.forEach(clearTimeout); document.querySelectorAll('.rw-ffly').forEach(x => x.remove()); facAnim = null; addLine(eqY, note, 'op', null, feedback ? 'ok' : null); ev('zusammengefasst');
      const e2 = st()?.querySelector('.rw-eqn'); if (e2) { e2.classList.remove('calcin'); void e2.offsetWidth; e2.classList.add('calcin'); } };
    facAnim = { timers: [], finish, t0: Date.now() };
    const at = (ms, f) => facAnim.timers.push(setTimeout(() => { if (facAnim) f(); }, dur(ms)));
    marks.forEach(k => st() && nodeEl(st(), k)?.classList.add('calc'));
    at(1300, () => { const S2 = st(); if (!S2) return; S2.querySelectorAll('.rw-n.calc').forEach(x => x.classList.remove('calc')); facs.forEach(k => nodeEl(S2, k)?.classList.add('facf')); });
    at(2400, () => { const S2 = st(); if (!S2) return finish(); const els = facs.map(k => nodeEl(S2, k)).filter(Boolean); if (!els.length) return finish();
      const first = nodeEl(S2, pkey(T.s, findPath(eqD[T.s], D[0].node) || [])) || els[0], tx = first.getBoundingClientRect().left;
      els.forEach((n, i) => { const r = n.getBoundingClientRect(), c = document.createElement('div'); c.className = 'rw-ffly'; c.innerHTML = n.innerHTML; const cs = getComputedStyle(n);
        c.style.cssText = `left:${r.left}px;top:${r.top}px;font:${cs.font};`; document.body.appendChild(c); n.style.visibility = 'hidden';
        const dx = tx - r.left + (i % Ff.length) * 0 - 6; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = `translate(${dx}px, 0)`; c.style.opacity = i >= Ff.length ? '0' : '1'; })); });
    });
    at(3000, finish);
  }
  function factorDown(e, gp) {
    const k = gp.dataset.gp; if (gp.classList.contains('grey')) return; e.preventDefault();
    const st = gp.parentElement, r0 = gp.getBoundingClientRect(), ox = e.clientX - (r0.left + r0.width / 2), oy = e.clientY - (r0.top + r0.height / 2), x0 = parseFloat(gp.style.left), y0 = parseFloat(gp.style.top); let moved = false, tg = null;
    const path = st.querySelector(`.rw-stk path[data-gp="${k}"]`);
    const mv = ev2 => { if (!moved && Math.hypot(ev2.clientX - e.clientX, ev2.clientY - e.clientY) < 9) return; moved = true; ev2.preventDefault();
      const sb = st.getBoundingClientRect(), cx = ev2.clientX - ox, cy = ev2.clientY - oy, x = cx - sb.left, y = cy - sb.top; gp.style.left = x + 'px'; gp.style.top = y + 'px'; gp.classList.add('cpl');
      if (path) path.setAttribute('d', `M${gp.dataset.ax} ${gp.dataset.ay} L${x} ${y - gp.offsetHeight / 2}`);
      tg = null; st.querySelectorAll('.rw-gp.cpl-tg').forEach(o => o.classList.remove('cpl-tg'));
      let bd = 1e9; for (const o of st.querySelectorAll('.rw-gp.kid')) { if (o === gp) continue; const r = o.getBoundingClientRect(); if (cx > r.left - 6 && cx < r.right + 6 && cy > r.top - 6 && cy < r.bottom + 6) { const dd = Math.hypot(cx - (r.left + r.right) / 2, cy - (r.top + r.bottom) / 2); if (dd < bd) { bd = dd; tg = o; } } } if (tg) tg.classList.add('cpl-tg'); };
    const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      const pk = key => key === 'fac' ? null : splitP(key).path.join('.');
      if (!moved) { if (k === 'fac') factorM.picked.clear(); else factorM.picked.add(pk(k)); draw(); toEnd(); return; }
      if (tg) { const from = gripPos([k, tg.dataset.gp]); [k, tg.dataset.gp].forEach(x => { const p = pk(x); if (p != null) factorM.picked.add(p); }); draw(); toEnd(); mergeAnim(from, 'fac'); return; }
      draw(); };
    document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }
  function factorOk() {
    const A = actLine(), eq = eqOf(A); if (!factorM || !eq) return; const save = sel; sel = factorM.sel; const T = selTarget(eq); sel = save; if (!T) { factorM = null; draw(); return; }
    const P = [...factorM.picked].map(k => k.split('.').map(Number)).sort((a, b) => (a.join('.') < b.join('.') ? -1 : 1)), F = P.length === 1 ? K.getAt(eq[factorM.s], P[0]) : K.mul(P.map(p => K.getAt(eq[factorM.s], p)));
    const Fc = F.t === 'neg' ? F.x : F, y = factorOut(T.target, Fc); if (!y) { say('„' + K.toText(Fc) + '“ steckt nicht in jedem Summanden – wähle einen anderen Faktor.', 'bad'); return; }
    factorM = null; sel = []; factorAnimate(eq, T, Fc);
  }
  function combine() {
    const A = actLine(), eq = eqOf(A); if (!eq) return;
    if (!sel.length) { // nur mit voller Führung: alles vereinfachen
      let n; try { n = simpEq(eq); } catch (e) { say(e.message, 'bad'); return; }
      if (K.eqSrc(n) === K.eqSrc(eq)) { say('Hier gibt es nichts mehr zu vereinfachen.'); return; } snap(); addLine(n, 'vereinfacht', 'op', null, feedback ? 'ok' : null); ev('zusammengefasst'); return;
    }
    const q = sel.map(splitP), s = q[0].s; let target, apply;
    if (q.length === 1) { target = K.getAt(eq[s], q[0].path); apply = y => K.setAt(eq[s], q[0].path, y); }
    else { const pp = q[0].path.slice(0, -1), par = K.getAt(eq[s], pp), idx = q.map(x => x.path[x.path.length - 1]).sort((a, b) => a - b); target = par.t === '+' ? K.add(idx.map(i => par.a[i])) : K.mul(idx.map(i => par.a[i]));
      apply = y => { const kidsNew = par.a.filter((_, i) => !idx.includes(i)), drop = kidsNew.length && y.t === 'n' && (par.t === '+' ? y.r.p === 0n : y.r.p === 1n && y.r.q === 1n); if (!drop) kidsNew.splice(idx[0], 0, y); /* „+ 0“ und „· 1“ fallen weg */ return K.setAt(eq[s], pp, par.t === '+' ? K.add(kidsNew) : K.mul(kidsNew)); }; }
    const done = (y, note) => { const side = apply(y), n = s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side); snap(); addLine(n, note, 'op', null, feedback ? 'ok' : null); ev('zusammengefasst'); };
    kbOpen({ mode: 'expr', pad: { vars: K.varsOf(target) }, q: `<span class="rw-eqn">${K.toHtml(target, '', { dec: hasUnitsCtx() })}</span> =`, units: K.hasUnits(target), ok(x) { if (!K.sameExpr(target, x) && !approxSame(target, x)) return 'Das stimmt noch nicht. Rechne nochmal nach.'; if (K.toSrc(x) === K.toSrc(target)) return 'Fasse zusammen oder rechne aus.'; done(x, 'zusammengefasst'); } });
  }
  const approxSame = (a, b) => { try { return K.relate(K.EQ(K.V('z_0'), a), K.EQ(K.V('z_0'), b), { pos: false, tol: 3e-3 }) === 'ok' && K.hasUnits(a) === K.hasUnits(b); } catch (e) { return false; } };
  /* ---------- Wegheben: Gegenpaare (+ b − b, m im Zähler und Nenner, √(v²), (√x)²) erkennen, mit Animation entfernen ---------- */
  const isTwo = x => x && x.t === 'n' && x.r && x.r.p === 2n && x.r.q === 1n;
  const facs = x => (x.t === '*' && !x.q ? x.a : [x]), mulOf = L => (!L.length ? K.N(1) : L.length === 1 ? L[0] : K.mul(L));
  /** erstes Gegenpaar in einem Teilbaum → { kind, p, i, j, k } (Pfade relativ zum Teilbaum) */
  function findPair(x, p = []) {
    if (!x || typeof x !== 'object') return null;
    if (x.t === '+') for (let i = 0; i < x.a.length; i++) for (let j = i + 1; j < x.a.length; j++) { const A = x.a[i], B = x.a[j];
      if ((A.t === 'neg') !== (B.t === 'neg') && K.sameExpr(A.t === 'neg' ? A.x : A, B.t === 'neg' ? B.x : B)) return { kind: 'add', p, i, j }; }
    if (x.t === '/' && !x.inl) { const nf = facs(x.n), df = facs(x.d); for (let i = 0; i < nf.length; i++) for (let j = 0; j < df.length; j++) if (K.sameExpr(nf[i], df[j])) return { kind: 'mul', p, i: nf.length > 1 ? i : -1, j: df.length > 1 ? j : -1 }; }
    if (x.t === '*' && !x.q) for (let k = 0; k < x.a.length; k++) { const F = x.a[k]; if (F.t !== '/' || F.inl) continue; const df = facs(F.d);
      for (let i = 0; i < x.a.length; i++) if (i !== k) for (let j = 0; j < df.length; j++) if (K.sameExpr(x.a[i], df[j])) return { kind: 'mulf', p, i, k, j: df.length > 1 ? j : -1 }; }
    if ((x.t === 'sqrt' && x.x.t === '^' && isTwo(x.x.e)) || (x.t === '^' && x.b.t === 'sqrt' && isTwo(x.e))) return { kind: 'root', p };
    const K2 = K.kids(x); for (let i = 0; i < K2.length; i++) { const r = findPair(K2[i], [...p, i]); if (r) return r; }
    return null;
  }
  /** Paar entfernen (z: statt zu entfernen 0 bzw. 1 hinschreiben – Zwischenbild der Animation) */
  function dropPair(side, pr, z) {
    const x = K.getAt(side, pr.p); let y;
    if (pr.kind === 'add') { if (z) { const L = x.a.slice(); L[pr.i] = K.N(0); L.splice(pr.j, 1); y = K.add(L); } else { const L = x.a.filter((_, k) => k !== pr.i && k !== pr.j); y = !L.length ? K.N(0) : L.length === 1 ? L[0] : K.add(L); } }
    else if (pr.kind === 'mul') { const nf = facs(x.n).slice(), df = facs(x.d).slice();
      if (z) { nf[Math.max(pr.i, 0)] = K.N(1); df[Math.max(pr.j, 0)] = K.N(1); y = K.frac(mulOf(nf), mulOf(df)); }
      else { nf.splice(Math.max(pr.i, 0), 1); df.splice(Math.max(pr.j, 0), 1); y = df.length ? K.frac(mulOf(nf), mulOf(df)) : mulOf(nf); } }
    else if (pr.kind === 'mulf') { const L = x.a.slice(), F = L[pr.k], df = facs(F.d).slice();
      if (z) { L[pr.i] = K.N(1); df[Math.max(pr.j, 0)] = K.N(1); L[pr.k] = K.frac(F.n, mulOf(df)); y = K.mul(L); }
      else { df.splice(Math.max(pr.j, 0), 1); L[pr.k] = df.length ? K.frac(F.n, mulOf(df)) : F.n; L.splice(pr.i, 1); y = mulOf(L); } }
    else y = x.t === 'sqrt' ? x.x.b : x.b.x;
    return K.setAt(side, pr.p, y);
  }
  /** Schlüssel der Paar-Elemente (für die Rahmen) bzw. der 0/1 im Zwischenbild */
  function pairKeys(s2, pr, z) {
    const P = pr.p;
    if (pr.kind === 'add') return z ? [pkey(s2, [...P, pr.i])] : [pkey(s2, [...P, pr.i]), pkey(s2, [...P, pr.j])];
    if (pr.kind === 'mul') return [pkey(s2, pr.i < 0 ? [...P, 0] : [...P, 0, pr.i]), pkey(s2, pr.j < 0 ? [...P, 1] : [...P, 1, pr.j])];
    if (pr.kind === 'mulf') return [pkey(s2, [...P, pr.i]), pkey(s2, pr.j < 0 ? [...P, pr.k, 1] : [...P, pr.k, 1, pr.j])];
    return [pkey(s2, P)];
  }
  /** Gegenpaare einer Gleichung (je Seite das erste; nur in den Teilbäumen unter „within“, falls angegeben) */
  function eqPairs(eq, within) {
    const out = [];
    for (const s2 of ['l', 'r']) { const roots = within ? within.filter(w => w.s === s2).map(w => w.path) : [[]];
      for (const r0 of roots) { const sub = K.getAt(eq[s2], r0); const pr = sub && findPair(sub); if (pr) { out.push({ s: s2, pr: { ...pr, p: [...r0, ...pr.p] } }); break; } } }
    return out;
  }
  let wegOn = false;
  /** Wegheben mit Animation: Rechnung (fällt hinein) → Paar lavendel → 0 bzw. 1 → weg → Zahlen ausrechnen; gespeichert wird nur das Ergebnis */
  function wegFlow(eq1, P, note, k, drop, within) {
    const A0 = actLine(); let eqD = eq1; for (const x of P) eqD = x.s === 'l' ? K.EQ(dropPair(eqD.l, x.pr), eqD.r) : K.EQ(eqD.l, dropPair(eqD.r, x.pr));
    for (let g = 0; g < 6; g++) { const Q = eqPairs(eqD, within && null); if (!Q.length || within) break; for (const x of Q) eqD = x.s === 'l' ? K.EQ(dropPair(eqD.l, x.pr), eqD.r) : K.EQ(eqD.l, dropPair(eqD.r, x.pr)); } // weitere Paare gleich mit
    let eqZ = eq1; P.forEach(x => { if (x.pr.kind !== 'root') eqZ = x.s === 'l' ? K.EQ(dropPair(eqZ.l, x.pr, true), eqZ.r) : K.EQ(eqZ.l, dropPair(eqZ.r, x.pr, true)); });
    const f = foldEq(eqD), fin = f ? f.eq : eqD;
    snap(); noFold = true; let L; try { L = addLine(fin, note, k, A0 && A0.id, feedback ? 'ok' : null); } finally { noFold = false; } if (!L) return;
    ev('weggehoben'); if (facAnim) facAnim.finish();
    const T = [], show = (eq, after) => { calcShow = { id: L.id, eq, paths: [] }; wegOn = true; draw(); after && after(); };
    const boxes = (keys, z) => { const st0 = body.querySelector('.rw-line.act .rw-stage'), eqn = st0 && st0.querySelector('.rw-eqn'); if (!eqn) return; eqn.classList.add('rw-wegb'); const bb = eqn.getBoundingClientRect();
      keys.forEach(kk => { const n = nodeEl(st0, kk); if (!n) return; const els = [n], pre = n.previousElementSibling; if (pre && pre.classList.contains('rw-o') && /[+−-]/.test(pre.textContent) && !z) els.unshift(pre);
        els.forEach(e2 => e2.classList.add('rw-hlt')); const R = els.map(e2 => e2.getBoundingClientRect()), l = Math.min(...R.map(r => r.left)), t = Math.min(...R.map(r => r.top)), r2 = Math.max(...R.map(r => r.right)), b2 = Math.max(...R.map(r => r.bottom));
        const fb = document.createElement('span'); fb.className = 'rw-pair' + (z ? ' z' : ''); fb.style.cssText = `left:${l - bb.left - 5}px;top:${t - bb.top - 3}px;width:${r2 - l + 10}px;height:${b2 - t + 6}px`; eqn.appendChild(fb); }); };
    const end = () => { T.forEach(clearTimeout); wegOn = false; calcShow = null; facAnim = null; draw(); };
    let tm = 0; const at = (ms, fn) => { tm += ms; T.push(setTimeout(() => { if (facAnim && facAnim.weg === L.id) fn(); }, dur(tm))); };
    facAnim = { timers: T, finish: end, t0: Date.now(), weg: L.id };
    show(eq1, () => { if (drop) dropIn(drop.op, drop.t, true); });
    at(drop ? 1100 : 250, () => { const st0 = body.querySelector('.rw-line.act .rw-stage'); st0 && st0.querySelectorAll('.rw-drop').forEach(e2 => e2.classList.remove('rw-drop')); boxes(P.flatMap(x => pairKeys(x.s, x.pr))); });
    if (P.some(x => x.pr.kind !== 'root')) at(900, () => show(eqZ, () => boxes(P.filter(x => x.pr.kind !== 'root').flatMap(x => pairKeys(x.s, x.pr, true)), true)));
    at(800, () => show(eqD, () => { if (f) { const st0 = body.querySelector('.rw-line.act .rw-stage'); f.paths.forEach(k2 => st0 && nodeEl(st0, k2)?.classList.add('calc')); } }));
    at(f ? 1300 : 500, end);
    return L;
  }
  /** „Beide Seiten“: die neue Rechnung fällt auf beiden Seiten von oben hinein (mit Rechenzeichen) */
  function dropIn(op, t, own) {
    const A = actLine(); if (!A) return; const shown = calcShow && calcShow.id === A.id ? calcShow.eq : eqOf(A), st0 = body.querySelector('.rw-line.act .rw-stage'); if (!shown || !st0) return;
    const nt = op === '*' && t.t === '*' && !t.q ? t.a.length : op === '+' && t.t === '+' ? t.a.length : 1, D = [];
    ['l', 'r'].forEach((s2, si) => { const x = shown[s2]; let idx = [];
      if (op === '*' && x.t === '*') idx = [...Array(Math.min(nt, x.a.length)).keys()]; else if ((op === '+' || op === '-') && x.t === '+') idx = [...Array(Math.min(nt, x.a.length)).keys()].map(i => x.a.length - nt + i); else if (op === ':' && x.t === '/') idx = [1];
      const els = idx.map(i => nodeEl(st0, pkey(s2, [i]))).filter(Boolean); if (!els.length) return;
      if (op === '*') { const o = els[els.length - 1].nextElementSibling; if (o && o.classList.contains('rw-o')) els.push(o); } else if (op !== ':') { const o = els[0].previousElementSibling; if (o && o.classList.contains('rw-o')) els.unshift(o); }
      els.forEach(e => { e.style.animationDelay = `calc(${si * .16}s * var(--rwsp, 1))`; D.push(e); }); });
    if (!D.length) return;
    if (!own && calcShow && calcShow.id === A.id) { clearTimeout(calcT); const P = calcShow.paths; st0.querySelectorAll('.calc').forEach(e => e.classList.remove('calc')); calcT = setTimeout(() => { if (!calcShow) return; const s1 = body.querySelector('.rw-line.act .rw-stage'); P.forEach(k2 => s1 && nodeEl(s1, k2)?.classList.add('calc')); calcT = setTimeout(calcEnd, dur(1300)); }, dur(1150)); } // erst hineinfallen, dann ausrechnen
    D.forEach(e => e.classList.add('rw-drop'));
  }
  function doOp(op) {
    const A = actLine(), eq = eqOf(A); if (!eq) return;
    if (op === 'sq' || op === 'sqrt') { const e1 = K.applyOp(eq, op), P = !FREI && manip ? eqPairs(e1) : []; if (P.length) wegFlow(e1, P, K.opNote(op), 'op'); else derived(e1, K.opNote(op)); ev('operation'); ev('beide-seiten'); return; }
    kbOpen({ mode: 'expr', q: `Auf beiden Seiten <b style="font:700 19px serif">${{ '+': '+', '-': '−', '*': '·', ':': ':' }[op]}</b>`, units: hasUnitsCtx(), ok: t => bothApply(op, t) });
  }
  /** dieselbe Rechnung (op, t) auf beiden Seiten – Eingabe über die Tastatur oder (Rechenwaage) eine angetippte Kugel */
  function bothApply(op, t) {
    const A = actLine(), eq = eqOf(A); if (!eq) return;
    if (op === ':' && K.isZero(t)) return 'Durch 0 kann man nicht teilen.'; if (op === '*' && K.isZero(t)) return 'Mal 0 macht aus jeder Gleichung 0 = 0.'; const n = S.lines.length, e1 = K.applyOp(eq, op, t, true), P = !FREI && manip ? eqPairs(e1) : [];
    if (P.length) { wegFlow(e1, P, K.opNote(op, t), 'op', { op, t }); ev('operation'); ev('beide-seiten'); return; } // halb/geführt: was sich aufhebt, hebt die App mit Animation weg
    derived(e1, K.opNote(op, t)); if (S.lines.length === n) return; ev('operation'); ev('beide-seiten'); setTimeout(() => { dropIn(op, t); settle(); }, 0);
  }
  /** Rechenwaage: beide Schalen federn gleich tief ein – gleiches Gewicht auf beiden Seiten, die Waage bleibt im Gleichgewicht */
  /** zwischen Waage und Zieh-Variante wechseln (Knopf ⚖ oben, setPrefs({ waage })) */
  function setWaage(v) { WAAGE = !!v; el.classList.toggle('rw-waage', WAAGE); el.setAttribute('aria-label', WAAGE ? 'Rechenwaage' : 'Rechenweg'); const nm = el.querySelector('.rw-nm'); if (nm) nm.textContent = WAAGE ? 'Rechenwaage' : 'Rechenweg'; el.querySelectorAll('[data-a="waage"]').forEach(b => b.setAttribute('aria-pressed', String(WAAGE))); fReset(); draw(); }
  function settle() { if (!WAAGE) return; const st0 = body.querySelector('.rw-line.act .rw-stage'); if (!st0) return; st0.classList.remove('rw-settle'); void st0.offsetWidth; st0.classList.add('rw-settle'); setTimeout(() => st0.classList.remove('rw-settle'), dur(1700)); }
  function act(a, btn) {
    if (facAnim) facAnim.finish();
    const A = actLine(), eq = eqOf(A);
    if (a === 'close') return close();
    if (a === 'mini') return setMini(true);
    if (a === 'view') return; // nur noch geteilte Ansicht (das schwebende Fenster gibt es nicht mehr)
    if (readonly) return;
    if (a === 'undo' && trace) { trace = null; draw(); return; }
    if (a === 'stil') { const on = el.classList.contains('rw-heft'); pref.stil = on ? 'schlicht' : 'heft'; savePref(); applyStil(); draw(); say(on ? 'Stil: schlicht' : 'Stil: Heft', ''); return; }
    if (a === 'term') { tpOpen({ q: 'Neuer Term – Bruchtaste a/b wie am Taschenrechner, ▲▼ wechselt zwischen Zähler und Nenner', ok(x) { snap(); const T = { id: uid(), steps: [{ src: K.toSrc(x), note: 'Term' }] }; S.terms.push(T); tAct = T.id; tSel = null; changed(); draw(); ev('term-neu'); } }); return; }
    if (a === 'undo') { if (undo.length) { S = JSON.parse(undo.pop()); sel = []; fReset(); loadG(); calcShow = null; clearTimeout(calcT); if (kb) kbClose(); changed(); draw(); } return; }
    if (a === 'geg' && btn && !btn.dataset.kb && AFREI) return act('geg', { dataset: { kb: 1 } });
    if (a === 'geg' && btn && !btn.dataset.kb && ZUS) return pickSym(btn, 'Welche Größe ist gegeben?', '', sy => { snap(); S.gp.push({ s: sy, v: '', u: '' }); changed(); draw(); const i = S.gp.length - 1; setTimeout(() => { const pe = el.querySelector(`[data-gpend="${i}"]`); if (pe) pickVal(pe, i); }, 0); });
    if (a === 'geg' && btn && !btn.dataset.kb) { const L = gegList(); return dropdown(btn, 'Was ist gegeben?', L.map(x => `<span class="rw-eqn" style="font-size:17px;padding:0">${itemSym(x.s)} = ${K.toHtml(qNode(x), '', { dec: true })}</span><small>${esc(x.name)}</small>`), (i, b, dl) => { if (i < 0) { act('geg', { dataset: { kb: 1 } }); return; } const x = L[i]; snap(); setGeg({ s: withD(x.s, dl), v: x.v, u: x.u }); changed(); ev('gegeben-notiert'); b.disabled = true; b.classList.add('done'); draw(); }, FREI || !L.length ? 'Eigene eingeben …' : '', { delta: true }); }
    if (a === 'geg') return kbOpen({ mode: 'geg', q: 'Gegeben: Größe = Wert Einheit', units: true, ok(q) { snap(); const i = S.geg.findIndex(g => g.s === q.s); if (i >= 0) S.geg[i] = q; else S.geg.push(q); changed(); draw(); ev('gegeben-notiert'); } });
    if (a === 'ges' && btn && !btn.dataset.kb && AFREI) return act('ges', { dataset: { kb: 1 } });
    if (a === 'ges' && btn && !btn.dataset.kb && ZUS) return pickSym(btn, 'Was ist gesucht?', '', sy => { snap(); if (!S.ges.some(g => g.s === sy)) S.ges.push({ s: sy, u: wantUnit(sy) }); changed(); draw(); ev('gesucht-notiert'); });
    if (a === 'ges' && btn && !btn.dataset.kb) { const L = gesList(); return dropdown(btn, 'Was ist gesucht?', L.map(x => `<span class="rw-eqn" style="font-size:18px;padding:0">${itemSym(x.s)}</span>${x.u ? ` <span class="rw-u">in ${esc(x.u)}</span>` : ''}${x.why ? `<small>${esc(x.why)}</small>` : ''}`), (i, b, dl) => { if (i < 0) { act('ges', { dataset: { kb: 1 } }); return; } const x = L[i], sy = withD(x.s, dl); closePop(); snap(); if (!S.ges.some(g => g.s === sy)) S.ges.push({ s: sy, u: x.u }); changed(); draw(); ev('gesucht-notiert'); }, FREI || !L.length ? 'Eigene eingeben …' : '', { delta: true }); }
    if (a === 'ges') return kbOpen({ mode: 'ges', q: 'Gesucht: Größe (und Einheit)', units: true, ok(q) { snap(); if (!S.ges.some(g => g.s === q.s)) S.ges.push(q); changed(); draw(); ev('gesucht-notiert'); } });
    if (a === 'sammlung') return openSammlung();
    if (a === 'new') return kbOpen({ mode: 'eq', q: 'Neue Gleichung', units: hasUnitsCtx(), ok(e) { snap(); addLine(e, S.lines.length ? 'Ansatz' : '', 'ansatz'); } });
    if (a === 'next') { if (!eq) return; return kbOpen({ mode: 'eq', q: 'Nächste Zeile', units: hasUnitsCtx(), tokens: [...K.toTokens(eq.l), { k: 'o', v: '=' }, ...K.toTokens(eq.r)], ok(e) { if (K.eqSrc(e) === K.eqSrc(eq)) return 'Das ist dieselbe Zeile – forme sie um.'; snap(); addLine(e, '', 'frei', A.id); } }); }
    if (!eq) return;
    if (a === 'unlink') { if (openG >= 0) { groups.splice(openG, 1); openG = -1; sel = []; saveG(); draw(); } return; }
    if (a === 'fx') { fReset(); draw(); return; }
    if (a === 'trnext') return traceNext();
    if (a === 'trx') { trace = null; draw(); return; }
    if (a === 'beide') { const op = fop; fReset(); draw(); return doOp(op); }
    if (a === 'waage') { if (readonly) return; }
    if (a === 'waage') { pref.waage = !WAAGE; savePref(); setWaage(pref.waage); say(WAAGE ? 'Rechenwaage: Rechnungen kommen in beide Schalen.' : 'Rechenweg: Kugeln über das „=“ ziehen.', ''); return; }
    if (a === 'fchip') return kbOpen({ mode: 'expr', q: 'Neue Zahl oder neuer Term zum Hineinziehen', units: hasUnitsCtx(), ok(x) { chip = x; draw(); } });
    if (a === 'fok') { const A2 = actLine(), e2 = usel.length ? unaryEq() : draft; if (!e2) return; const note = usel.length ? K.opNote(fop) : K.opNote(fop, chip); snap(); fReset(); addLine(e2, note, 'frei', A2 && A2.id); ev('operation'); return; }
    if (a === 'xfold') return crossFold();
    if (a === 'weg') { const P = selPairs(eq); if (!P.length) return; sel = []; openG = -1; wegFlow(eq, P, 'weggehoben', FREI ? 'frei' : 'op', null, true); return; }
    if (a === 'combine') return combine();
    if (a === 'expand') return expandSel();
    if (a === 'fold') return foldSel();
    if (a === 'flat') return flatSel();
    if (a === 'factor') return factorSel();
    if (a === 'factok') return factorOk();
    if (a === 'factx') { factorM = null; say(''); draw(); return; }
    if (a === 'swap') { snap(); addLine(K.EQ(eq.r, eq.l), 'Seiten getauscht', 'op', null, feedback ? 'ok' : null); return; }
    if (a === 'werte') { const n = K.EQ(gegSub(eq.l), gegSub(eq.r)); if (K.eqSrc(n) === K.eqSrc(eq)) return; derived(n, 'Werte eingesetzt', true); ev('werte-eingesetzt'); return; }
    if (a === 'result') { const r = K.resultOf(eq); if (!r) return; let v = r.value; const g = S.ges.find(x => x.s === r.name); if (g && g.u && r.unit && g.u !== r.unit) { const a1 = K.unitBase(K.parseUnit(r.unit).f), b1 = K.unitBase(K.parseUnit(g.u).f); v = v * a1.f / b1.f; } try { o.onResult((+v.toPrecision(6)).toString().replace('.', ','), g?.u || r.unit); say('Ergebnis in das Antwortfeld übernommen.', 'ok'); } catch (e) { } return; }
    if (a === 'wert1') { const n = nodeAt(eq, sel[0]), g = n && S.geg.find(x => x.s === n.n); if (!g) return; sel = []; derived(K.EQ(K.substitute(eq.l, g.s, qNode(g)), K.substitute(eq.r, g.s, qNode(g))), 'Wert eingesetzt', true); ev('werte-eingesetzt'); return; }
    if (a === 'replace') { const p = sel[0], n = nodeAt(eq, p); const R = replacements(n.n, A).filter(r => r.note !== 'Wert eingesetzt'); if (!R.length) return; const go = r => { const q = splitP(p), side = K.setAt(eq[q.s], q.path, K.clone(r.node)); closePop(); derived(q.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side), r.note, true); ev(r.note === 'Wert eingesetzt' ? 'werte-eingesetzt' : 'formel-eingesetzt'); }; if (R.length === 1) return go(R[0]);
      popup('Ersetzen durch', R.map((r, i) => `<button class="rw-fl" data-i="${i}">${r.label}</button>`).join(''), e => { const b = e.target.closest('[data-i]'); if (b) go(R[+b.dataset.i]); }); return; }
    if (a === 'unit') { const p = qtyPath(eq, sel[0]); if (!p) return; const n = nodeAt(eq, p); let u = null; K.walk(n, x => { if (x.t === 'U') u = u || x; }); const L = K.unitsLike(u.f).filter(x => x !== K.unitText(u.f)); if (!L.length) { say('Dafür ist keine andere Einheit hinterlegt.'); return; }
      popup('Umrechnen in', `${readonly ? '' : `<label class="rw-trk"><input type="checkbox" data-trk${pref.trace ? ' checked' : ''}> Umwandlung verfolgen <small style="color:var(--rink2)">– Schritt für Schritt bis zur Zieleinheit</small></label>`}<div class="rw-ugrid">${L.map(x => `<button class="rw-b" data-u="${esc(x)}">${esc(x)}</button>`).join('')}</div>`, e => {
        const tk = e.target.closest('[data-trk]'); if (tk) { pref.trace = tk.checked; savePref(); return; }
        const b = e.target.closest('[data-u]'); if (!b) return; closePop(); if (!(pref.trace && startTrace(eq, p, n, u, b.dataset.u))) convertAnim(eq, p, n, u, b.dataset.u); }); return; }
  }
  /* Einheit umrechnen in zwei Zeilen: 1. Einheit blinkt türkis, Zwischenzeile „v = 8 · 3,6 km/h“ (Vermerk „1 m/s = 3,6 km/h“),
     2. die Rechnung blinkt gelb und wird zu „v = 28,8 km/h“. Faktor 1 (kg·m/s² → N): eine Zeile, nur die Einheit blinkt. */
  const trNum = v => String(+(+v).toPrecision(10)).replace('.', ',');
  /** ein Schritt der Herleitung als Größe: Zahl und Einheiten, mit Bruchstrich, wenn etwas im Nenner steht */
  function traceHtml(stp) {
    const it = x => { const c = x.neu ? ' rw-trn' : x.weg ? ' rw-trx' : ''; return x.n !== undefined ? `<span class="rw-num${c}">${esc(trNum(x.n))}</span>` : `<span class="rw-u${c}">${esc(x.u)}${x.e > 1 ? `<sup>${x.e}</sup>` : ''}</span>`; };
    const row = L => L.map((x, i) => (i ? (L[i - 1].n !== undefined && x.u ? ' ' : '<span class="rw-o">·</span>') : '') + it(x)).join('') || '1';
    return stp.dn.length ? `<span class="rw-f"><span class="rw-fn">${row(stp.up)}</span><span class="rw-fd">${row(stp.dn)}</span></span>` : row(stp.up);
  }
  function startTrace(eq, p, n, u, to) {
    const tu = K.parseUnit(to), val = n.t === '*' && n.q ? n.a[0] : null; if (!tu || !val) return false; let v; try { v = K.evalNum(val); } catch (e) { return false; } if (!isFinite(v)) return false;
    const steps = K.unitTrace(v, u.f, tu.f); if (!steps) return false;
    trace = { steps, i: 1, eq, p, n, u, to }; sel = []; draw(); ev('umwandlung-verfolgt'); return true;
  }
  function showTrace() { if (!trace) return; const st0 = body.querySelector('.rw-line.act .rw-stage'), ne = st0 && nodeEl(st0, trace.p); if (!ne) return; st0.classList.add('rw-tracing'); ne.innerHTML = traceHtml(trace.steps[trace.i]); }
  function traceNext() { if (!trace) return; if (trace.i < trace.steps.length - 1) { trace.i++; draw(); return; }
    const T = trace; trace = null; convertAnim(T.eq, T.p, T.n, T.u, T.to, true); }
  function convertAnim(eq, p, n, u, to, quick) {
    const y = K.convert(simp(n), to); if (!y) return; const q = splitP(p), put = x => { const side = K.setAt(eq[q.s], q.path, x); return q.s === 'l' ? K.EQ(side, eq.r) : K.EQ(eq.l, side); };
    const from = K.unitText(u.f), tu = K.parseUnit(to), f = K.unitBase(u.f).f / K.unitBase(tu.f).f, fmt = v => String(+v.toPrecision(10)).replace('.', ','), nice = v => Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6;
    const val = n.t === '*' && n.q ? n.a[0] : null; snap(); sel = [];
    if (Math.abs(f - 1) < 1e-12 || !val || quick) { noFold = true; try { addLine(put(y), Math.abs(f - 1) < 1e-12 ? `1 ${from} = 1 ${to}` : 'umgerechnet', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eq, [p]); ev('einheit-umgerechnet'); return; }
    const mulBy = f >= 1, F = mulBy ? f : 1 / f; if (!nice(F)) { noFold = true; try { addLine(put(y), 'umgerechnet', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eq, [p]); ev('einheit-umgerechnet'); return; }
    const TU = K.U(tu.f), mid = mulBy ? K.mul([K.clone(val), K.N(F), TU]) : K.mul([K.frac(K.clone(val), K.N(F), true), TU]), eqZ = put(mid), note = mulBy ? `1 ${from} = ${fmt(F)} ${to}` : `1 ${to} = ${fmt(F)} ${from}`;
    const st = () => body.querySelector('.rw-line.act .rw-stage'); let stage = 0;
    const step2 = () => { stage = 2; noFold = true; try { addLine(eqZ, note, 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } const S1 = st(); const fp = pkey(q.s, mulBy ? [...q.path, 1] : [...q.path, 0, 1]), fe = S1 && nodeEl(S1, fp); fe && (fe.querySelector(':scope > .rw-n') || fe).classList.add('facf'); }; // der Umrechnungsfaktor leuchtet
    const step3 = () => { stage = 3; facAnim = null; noFold = true; try { addLine(put(y), 'umgerechnet', 'op', null, feedback ? 'ok' : null); } finally { noFold = false; } showCalc(eqZ, [p]); ev('einheit-umgerechnet'); };
    const finish = () => { if (!facAnim) return; facAnim.timers.forEach(clearTimeout); if (stage < 2) step2(); step3(); if (calcShow) calcEnd(); };
    facAnim = { timers: [], finish, t0: Date.now() }; draw();
    const S0 = st(), qe = S0 && nodeEl(S0, p); qe && (qe.querySelector('.rw-u') || qe).classList.add('facf');
    facAnim.timers.push(setTimeout(() => { if (facAnim) step2(); }, dur(1300)));
    facAnim.timers.push(setTimeout(() => { if (facAnim) step3(); }, dur(2700)));
  }
  function openSammlung() {
    const L = K.formelnFuer(cfg.fach, cfg.jg), pins = Array.isArray(pref.pins) ? pref.pins : []; let h = '', grp = '';
    const row = i => { const f = L[i]; let eqh = ''; try { eqh = K.eqHtml(K.parseEq(f.f)); } catch (e) { return ''; } const on = pins.includes(f.f);
      return `<div class="rw-flr"><button class="rw-fl" data-i="${i}"><span class="rw-eqn">${eqh}</span><span><b>${esc(f.name)}</b><small>${esc(f.gr)}</small></span></button>${readonly ? '' : `<button class="rw-pin" data-pin="${i}" aria-pressed="${on}" title="${on ? 'Nicht mehr merken' : 'Merken – steht dann oben in der Sammlung'}" aria-label="${on ? 'Nicht mehr merken' : 'Merken'}">${ic('stil')}</button>`}</div>`; };
    const P = L.map((f, i) => i).filter(i => pins.includes(L[i].f)); h = `<div class="rw-shint">Tippe eine Formel an – sie wird neben die Sammlung gepinnt. Von dort holst du sie mit einem Tipp in den Rechenweg.</div>`;
    if (P.length) h += `<div class="rw-grp">Gemerkt</div>${P.map(row).join('')}`; // gemerkte Formeln oben
    for (let i = 0; i < L.length; i++) { const f = L[i]; if (f.fach !== grp) { grp = f.fach; h += `<div class="rw-grp">${esc(grp)}</div>`; } h += row(i); }
    h += `<div class="rw-grp">Konstanten</div><div class="rw-ugrid">${K.KONSTANTEN.map((c, i) => `<button class="rw-b" data-c="${i}">${esc(c[0])} = ${esc(c[1])} ${esc(c[2])}</button>`).join('')}</div>`;
    popup('Formelsammlung', h, e => { const pn = e.target.closest('[data-pin]'); if (pn) { const f = L[+pn.dataset.pin], P2 = new Set(pins); if (P2.has(f.f)) P2.delete(f.f); else P2.add(f.f); pref.pins = [...P2]; savePref(); const sc = popEl?.querySelector('.pb')?.scrollTop || 0; openSammlung(); const pb = popEl?.querySelector('.pb'); if (pb) pb.scrollTop = sc; return; }
      const b = e.target.closest('[data-i]'), c = e.target.closest('[data-c]');
      if (b) { const f = L[+b.dataset.i]; closePop(); if (S.fpins.some(x => x.f === f.f) || taskFormeln().some(x => K.eqSrc(x.eq) === K.eqSrc(K.parseEq(f.f)))) { say('Diese Formel steht schon oben – tippe sie dort an.'); return; }
        snap(); S.fpins.push({ f: f.f, name: f.name }); changed(); draw(); say('Angepinnt – tippe die Formel an, um sie als neue Zeile zu übernehmen.', 'ok'); ev('formel-angepinnt');
        requestAnimationFrame(() => { const n = body.querySelectorAll('.rw-chip.fo.pinned'); n[n.length - 1]?.classList.add('rw-pinpop'); }); }
      else if (c) { const k = K.KONSTANTEN[+c.dataset.c]; closePop(); snap(); const i = S.geg.findIndex(g => g.s === k[0]); const q = { s: k[0], v: k[1], u: k[2] }; if (i >= 0) S.geg[i] = q; else S.geg.push(q); changed(); draw(); } });
  }
  function popup(title, html, onClick) { closePop(); popEl = document.createElement('div'); popEl.className = 'rw-pop'; popEl.innerHTML = `<div class="ph"><span>${esc(title)}</span><button class="rw-hb" data-pclose aria-label="Schließen">${ic('x')}</button></div><div class="pb">${html}</div>`; el.appendChild(popEl); popEl.addEventListener('click', e => { if (e.target.closest('[data-pclose]')) return closePop(); onClick(e); }); }
  function closePop() { popEl?.remove(); popEl = null; }

  /* ----- Formel-Tastatur ----- */
  const GREEKK = ['α', 'β', 'γ', 'Δ', 'η', 'λ', 'μ', 'π', 'ρ', 'φ', 'ω'];
  function ctxVars() { const s = new Set(); S.geg.forEach(g => s.add(g.s)); S.ges.forEach(g => s.add(g.s)); S.lines.forEach(l => { const e = eqOf(l); if (e) [...K.varsOf(e.l), ...K.varsOf(e.r)].forEach(v => s.add(v)); }); taskFormeln().forEach(f => [...K.varsOf(f.eq.l), ...K.varsOf(f.eq.r)].forEach(v => s.add(v))); return [...s].slice(0, 16); }
  function kbOpen(k) { if (tPad) tpClose(); closePop(); kb = { tokens: [], car: 0, abc: 0, idx: false, err: '', ...k }; kb.tokens = (k.tokens || []).map(t => ({ ...t })); kb.car = kb.tokens.length; if (kb.mode === 'eq' && !kb.tokens.length) { kb.tokens = [{ k: 'o', v: '=' }]; kb.car = 0; } /* das „=“ steht schon da */ if ((kb.mode === 'geg' || kb.mode === 'ges') && !kb.tokens.length && k.abc === undefined && !gegVars(ctxVars()).length) kb.abc = 1; /* Gegeben/Gesucht ohne Vorschläge: mit den Buchstaben beginnen (sonst kompakt mit den Größen) */ if (kb.abc) kb.full = true; /* mit Buchstaben: volles Pad unten */ kbEl.hidden = false; kbDraw(); drawTools(); }
  function kbClose() { kb = null; kbEl.hidden = true; kbEl.innerHTML = ''; kbEl.classList.remove('flt', 'up'); kbEl.style.bottom = ''; drawTools(); }
  const tkHtml = t => (t.k === 'n' ? esc(t.v) : t.k === 'v' ? symHtml(t.v) : t.k === 'U' ? `<span class="rw-u">${esc(K.unitText(t.f))}</span>` : t.k === 'f' ? '√' : ({ '*': '·', '-': '−', '/': '/', '^': '^' })[t.v] || esc(t.v));
  function kbParse() { // → { val } oder { err }
    const T = kb.tokens; if (!T.length || T.every(t => t.k === 'o' && t.v === '=')) return { err: '' };
    try {
      if (kb.mode === 'eq') { const r = K.parseLine(T); if (!r.eq) return { err: 'Es fehlt das Gleichheitszeichen.' }; return { val: r.eq, html: K.eqHtml(r.eq) }; }
      if (kb.mode === 'expr') { if (T.some(t => t.k === 'o' && t.v === '=')) return { err: 'Hier nur ein Term, kein „=“.' }; const x = K.parseTokens(T); return { val: x, html: K.toHtml(x, '', { dec: K.hasUnits(x) }) }; }
      if (kb.mode === 'geg') { if (T[0].k !== 'v' || !T[1] || T[1].v !== '=') return { err: 'So: s = 120 m' }; let rest = T.slice(2), u = ''; if (rest.length && rest[rest.length - 1].k === 'U') { u = K.unitText(rest.pop().f); } if (!rest.length) return { err: 'Es fehlt der Wert.' }; const x = K.parseTokens(rest); if (K.varsOf(x).length || K.hasUnits(x)) return { err: 'Der Wert muss eine Zahl sein.' }; const v = K.evalNum(x); if (!isFinite(v)) return { err: 'Der Wert muss eine Zahl sein.' };
        const vt = rest.length === 1 && rest[0].k === 'n' ? rest[0].v : (rest.length === 2 && rest[0].v === '-' && rest[1].k === 'n' ? '-' + rest[1].v : String(+v.toPrecision(10)).replace('.', ',')); const q = { s: T[0].v, v: vt, u }; return { val: q, html: gegHtml(q) }; }
      if (kb.mode === 'ges') { if (T[0].k !== 'v' || T.length > 2 || (T[1] && T[1].k !== 'U')) return { err: 'So: v  oder  v und eine Einheit' }; const q = { s: T[0].v, u: T[1] ? K.unitText(T[1].f) : '' }; return { val: q, html: symHtml(q.s) + (q.u ? ` <span class="rw-u">in ${esc(q.u)}</span>` : '') }; }
    } catch (e) { return { err: e.message }; }
    return { err: '' };
  }
  /** Einheiten passend zu den Größen der oberen Leiste (Grundeinheit, zwei gängige, dazu die bei Gegeben und in der Gleichung) – höchstens 8 */
  function padUnits(V) {
    const out = [], add = u => { if (u && !out.includes(u) && K.parseUnit(u)) out.push(u); };
    S.geg.forEach(g => add(g.u)); S.ges.forEach(g => add(g.u)); if (kb && (kb.mode === 'geg' || kb.mode === 'ges')) try { angaben().forEach(a2 => add(a2.u)); } catch (er) { }
    const A = actLine(), e = A && eqOf(A); if (e) [e.l, e.r].forEach(n => K.walk(n, x => { if (x.t === 'U') add(K.unitText(x.f)); }));
    V.forEach(v => { const d = symDim(v); if (d) add(d[3]); }); // erst die Grundeinheit jeder Größe (F → N), dann gängige weitere
    V.forEach(v => { const d = symDim(v); if (!d) return; try { K.unitsLike(K.parseUnit(d[3]).f).slice(0, 3).forEach(add); } catch (er) { } });
    const vn = new Set(V.map(v => String(v).replace(/^Δ/, ''))); return out.filter(u => !(vn.has(u) && (u === 't' || u === 'd' || u === 'l'))).slice(0, 8); // seltene Einheiten, die wie eine Größe heißen, weglassen (t = Tonne neben t = Zeit); m, s, h bleiben
  }
  const shuffle = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function kbDraw() {
    if (!kb) return; const r = kbParse(), V = ctxVars();
    const K8 = (label, key, cls = '', title = '') => `<button class="rw-k ${cls}" data-key="${esc(key)}"${title ? ` title="${esc(title)}" aria-label="${esc(title)}"` : ''}>${label}</button>`;
    let keys = '';
    if (kb.abc) { const L = kb.abc === 3 ? GREEKK : 'abcdefghijklmnopqrstuvwxyz'.split('').map(c => (kb.abc === 2 ? c.toUpperCase() : c));
      keys = L.map(c => K8(c, 'v:' + c, 'v')).join('') + K8('abc', 'abc:1', 'sm' + (kb.abc === 1 ? ' on' : '')) + K8('ABC', 'abc:2', 'sm' + (kb.abc === 2 ? ' on' : '')) + K8('αβγ', 'abc:3', 'sm' + (kb.abc === 3 ? ' on' : '')) + K8('Index', 'idx', 'sm' + (kb.idx ? ' on' : ''), 'Tiefgestellt schreiben') + K8('=', 'o:=', 'o') + K8('123', 'abc:0', 'sm') + K8(ic('back'), 'bs', '', 'Löschen') + K8('Abbrechen', 'esc', 'sm w2');
    } else if (!kb.full && !kb.pad) { // kompakt (schwebend rechts unten an der Zeile): Ziffern, Grundrechenarten, Größen und Einheiten oben – „mehr …“ zeigt das ganze Pad unten
      const eqm = !(kb.mode === 'expr' || kb.mode === 'gap'), MORE = c => K8('mehr …', 'more', 'sm ' + c, 'Alle Tasten: Buchstaben, Klammern, Bruch, Hochzahl, Wurzel, Einheiten'), OK = c => K8(ic('check'), 'ok', 'ok ' + c, 'Fertig');
      if (kb.mode === 'ges') keys = K8('Δ', 'v:Δ', 'v', 'Delta (Δt, Δv …)') + K8(ic('back'), 'bs', '', 'Löschen') + MORE('w3') + OK('w5'); // Gesucht: Größe (mit Δ) und Einheit
      else if (kb.mode === 'geg') keys = K8('7', '7') + K8('8', '8') + K8('9', '9') + K8('Δ', 'v:Δ', 'v', 'Delta (Δt, Δv …)') + K8(ic('back'), 'bs', '', 'Löschen') // Gegeben: „s = 120 m“ – das „=“ setzt die App
        + K8('4', '4') + K8('5', '5') + K8('6', '6') + K8('−', 'o:-', 'o', 'Minus (negativer Wert)') + K8(',', ',')
        + K8('1', '1') + K8('2', '2') + K8('3', '3') + K8('0', '0', 'w2') + MORE('w3') + OK('w2');
      else keys = K8('7', '7') + K8('8', '8') + K8('9', '9') + K8('+', 'o:+', 'o') + K8('−', 'o:-', 'o') + K8('4', '4') + K8('5', '5') + K8('6', '6') + K8('·', 'o:*', 'o') + K8(':', 'o::', 'o')
        + K8('1', '1') + K8('2', '2') + K8('3', '3') + K8('0', '0') + K8(',', ',') + (eqm ? K8('=', 'o:=', 'o') + K8(ic('back'), 'bs', '', 'Löschen') : K8(ic('back'), 'bs', 'w2', 'Löschen')) + MORE(eqm ? 'w2' : 'w2') + OK('');
    } else keys = K8('7', '7') + K8('8', '8') + K8('9', '9') + K8('+', 'o:+', 'o') + K8('−', 'o:-', 'o') + K8('(', 'o:(', 'o') + K8(')', 'o:)', 'o') + K8(ic('back'), 'bs', '', 'Löschen')
      + K8('4', '4') + K8('5', '5') + K8('6', '6') + K8('·', 'o:*', 'o') + K8(':', 'o::', 'o') + K8('<span style="font-size:14px">a/b</span>', 'o:/', '', 'Bruch') + K8('x²', 'sq', '', 'Quadrat') + K8('xⁿ', 'o:^', '', 'Hoch')
      + K8('1', '1') + K8('2', '2') + K8('3', '3') + K8('0', '0') + K8(',', ',') + K8('√', 'sqrt', '', 'Wurzel') + K8('=', 'o:=', 'o') + K8('abc', 'abc:1', 'sm', 'Buchstaben')
      + K8(ic('left'), 'left', '', 'nach links') + K8(ic('right'), 'right', '', 'nach rechts') + (kb.units ? K8('Einheit', 'unit', 'sm w2') : '<span class="w2" style="grid-column:span 2"></span>') + K8('Abbrechen', 'esc', 'sm w2') + K8(ic('check'), 'ok', 'ok w2', 'Fertig');
    if (kb.abc) keys += K8(ic('check'), 'ok', 'ok w2', 'Fertig');
    if (kb.pad && !kb.abc) { // schwebendes Pad: Ziffern, Vorzeichen, die Variablen der Kopplung, Hochzahl
      const pv = (kb.pad.vars || []).map(v => K8(symHtml(v), 'v:' + v, 'v')).join('');
      keys = K8('7', '7') + K8('8', '8') + K8('9', '9') + K8(ic('back'), 'bs', '', 'Löschen') + K8('4', '4') + K8('5', '5') + K8('6', '6') + K8('−', 'o:-', 'o') + K8('1', '1') + K8('2', '2') + K8('3', '3') + K8('+', 'o:+', 'o')
        + K8('0', '0') + K8(',', ',') + K8('xⁿ', 'o:^', '', 'Hochzahl') + K8('<span style="font-size:13px">a/b</span>', 'o:/', '', 'Bruch') + pv + (kb.units ? K8('Einheit', 'unit', 'sm w2') : '') + K8('Abbrechen', 'esc', 'sm w2') + K8(ic('check'), 'ok', 'ok w2', 'Fertig');
      kbEl.classList.add('pad'); } else kbEl.classList.remove('pad');
    const fl0 = !kb.full && !kb.pad && !kb.abc;
    kbEl.innerHTML = `${fl0 ? `<div class="rw-kbh" data-kbh><span class="q">${kb.q || ''}</span><button class="rw-kx" data-key="esc" aria-label="Abbrechen" title="Abbrechen">${ic('x')}</button></div>` : `<div class="rw-kq">${kb.q || ''}</div>`}
      <div class="rw-in" data-in>${inHtml()}</div>
      <div class="rw-pv">${r.html ? `<span class="rw-eqn">${r.html}</span>` : ''}<span class="err">${esc(kb.err || (kb.tokens.length && !((kb.mode === 'geg' || kb.mode === 'ges') && !kb.abc) ? r.err || '' : ''))}</span></div>
      ${(V.length || kb.units) && !kb.pad ? padRow(kb.mode === 'geg' || kb.mode === 'ges' ? gegVars(V) : V) : ''}
      <div class="rw-keys">${keys}</div>`;
    const flt = !kb.full && !kb.pad && !kb.abc; kbEl.classList.toggle('flt', flt); if (kb.grow) { kb.grow = false; kbEl.classList.remove('up'); void kbEl.offsetWidth; kbEl.classList.add('up'); }
    placeKb(); requestAnimationFrame(placeKb);
  }
  /** kompaktes Pad: rechts unten an der aktiven Zeile (im sichtbaren Bereich) */
  let kbPos = null; // Lage des schwebenden Pads, wenn der Schüler es verschoben hat (gilt, solange die Aufgabe offen ist)
  function placeKb() {
    if (!kb || !kbEl.classList.contains('flt')) { kbEl.style.bottom = ''; kbEl.style.left = ''; kbEl.style.top = ''; kbEl.style.right = ''; return; }
    const er = el.getBoundingClientRect(), h = kbEl.offsetHeight, w = kbEl.offsetWidth, br = body.getBoundingClientRect();
    if (kbPos) { const x = Math.max(4, Math.min(kbPos.x, er.width - w - 4)), y = Math.max(4, Math.min(kbPos.y, er.height - h - 4)); Object.assign(kbEl.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' }); return; } // vom Schüler verschoben
    kbEl.style.left = ''; kbEl.style.top = ''; kbEl.style.right = '';
    const line = kb.mode === 'geg' || kb.mode === 'ges' ? body.querySelector('.rw-gg') : body.querySelector('.rw-line.act');
    const lb = line ? Math.min(line.getBoundingClientRect().bottom, br.bottom) : br.bottom;
    // Platz unter der Zeile: direkt darunter (die Gleichung bleibt frei); sonst rechts unten an der Zeile, nach oben wachsend
    const below = er.bottom - lb - 6 - h; kbEl.style.bottom = (below >= 8 ? below : Math.max(8, Math.min(er.bottom - lb - 6, er.height - h - 8))) + 'px';
  }
  /** Gegeben „Größe = Wert Einheit“ und Gesucht „Größe in Einheit“: Größe immer links, das „=“ setzt die App und lässt sich nicht löschen → true, wenn erledigt */
  function gegKey(key) {
    const T = kb.tokens, isSym = key.startsWith('v:') && key !== 'v:Δ', eq = () => T.findIndex(t => t.k === 'o' && t.v === '='), left = () => { const e = eq(); return e < 0 ? (kb.mode === 'ges' ? T.filter(t => t.k === 'v') : T.slice()) : T.slice(0, e); };
    const dPend = () => { const L = left(); return L.length === 1 && L[0].k === 'v' && L[0].v === 'Δ'; };
    if (key === 'v:Δ') { const L = left(), v0 = L.find(t => t.k === 'v'); if (!v0) { T.unshift({ k: 'v', v: 'Δ', pre: 1 }); kb.car = T.length; } else if (v0.v === 'Δ') { T.splice(T.indexOf(v0), 1); kb.car = Math.min(kb.car, T.length); } else v0.v = v0.v.startsWith('Δ') ? v0.v.slice(1) : 'Δ' + v0.v; return true; }
    if (isSym) { const n = key.slice(2), d = dPend(), vt = { k: 'v', v: d && !n.startsWith('Δ') ? 'Δ' + n : n };
      if (kb.mode === 'ges') { const i = T.findIndex(t => t.k === 'v'); if (i >= 0) T.splice(i, 1, vt); else T.unshift(vt); kb.car = T.length; return true; }
      const e = eq(); if (e < 0) { T.length = 0; T.push(vt, { k: 'o', v: '=' }); } else T.splice(0, e, vt); kb.car = T.length; return true; }
    if (kb.mode === 'ges') { if (key.startsWith('u:')) { const pu = K.parseUnit(key.slice(2)); if (!pu) return true; const i = T.findIndex(t => t.k === 'U'); if (i >= 0) T.splice(i, 1, { k: 'U', f: pu.f }); else T.push({ k: 'U', f: pu.f }); kb.car = T.length; return true; }
      if (key === 'bs') { if (T.length) { T.pop(); kb.car = T.length; } return true; } return false; }
    const isVal = /^[0-9]$/.test(key) || key === ',' || key === 'o:-' || key.startsWith('u:');
    if (isVal && eq() < 0) { const L = left(); T.length = 0; T.push(...L.filter(t => t.k === 'v'), { k: 'o', v: '=' }); kb.car = T.length; return false; } // Wert zuerst: steht rechts vom „=“, links pulsiert das ?
    if (key === 'o:=') { if (eq() < 0) { T.push({ k: 'o', v: '=' }); kb.car = T.length; } return true; }
    if (key === 'bs') { const e = eq(); if (e >= 0 && kb.car === e + 1) { T.splice(0, e); kb.car = T.findIndex(t => t.k === 'o' && t.v === '=') + 1; if (T.length === 1) { T.length = 0; kb.car = 0; } return true; } } // das „=“ bleibt; Löschen davor nimmt die Größe weg
    return false;
  }
  /** Eingabefeld; bei Gegeben/Gesucht mit pulsierenden Platzhaltern: „? = ?“ bzw. „? in ?“ */
  function inHtml() {
    const T = kb.tokens, car = i => (i === kb.car ? '<span class="rw-car"></span>' : ''), tk = (t, i) => car(i) + `<span class="rw-tk ${t.k === 'o' ? 'o' : ''}" data-ti="${i}">${tkHtml(t)}</span>`, PH = '<span class="rw-ph">?</span>';
    const end = kb.car >= T.length ? '<span class="rw-car"></span>' : '';
    if (kb.mode === 'geg' && !kb.abc) {
      const e = T.findIndex(t => t.k === 'o' && t.v === '='), hasSym = (e < 0 ? T : T.slice(0, e)).some(t => t.k === 'v' && t.v !== 'Δ');
      if (e < 0) return T.map(tk).join('') + (hasSym ? '' : PH) + end;
      return T.slice(0, e).map(tk).join('') + (hasSym ? '' : PH) + tk(T[e], e) + T.slice(e + 1).map((t, j) => tk(t, e + 1 + j)).join('') + (e === T.length - 1 ? end + PH : end);
    }
    if (kb.mode === 'ges' && !kb.abc) {
      const hasSym = T.some(t => t.k === 'v' && t.v !== 'Δ'), u = T.findIndex(t => t.k === 'U');
      return T.map((t, i) => (i === u ? '<span class="rw-tk o"> in </span>' : '') + tk(t, i)).join('') + (hasSym ? '' : PH) + end + (u < 0 ? '<span class="rw-ph2"> in ?</span>' : '');
    }
    return fracIn();
  }
  /** Eingabezeile mit Brüchen wie im Heft: „a / (b)“ erscheint als Bruch, die Klammern um Zähler und Nenner sind unsichtbar.
   *  Der Cursor bleibt ein Zeichen-Index; kb.hid merkt sich die unsichtbaren Zeichen (Pfeiltasten springen darüber). */
  function fracIn() {
    const T = kb.tokens, C = kb.car, hid = new Set(); kb.hid = hid;
    const isO = (j, vs) => j != null && T[j] && T[j].k === 'o' && vs.includes(T[j].v);
    const build = (from, to) => { const L = []; for (let j = from; j < to; j++) { if (isO(j, ['('])) { let d = 0, k = j; for (; k < to; k++) { if (isO(k, ['('])) d++; else if (isO(k, [')']) && !--d) break; } if (k < to) { L.push({ g: 1, o: j, c: k, items: build(j + 1, k) }); j = k; continue; } } L.push({ t: j }); } return L; };
    const io = (it, vs) => it && it.t != null && isO(it.t, vs);
    const fr = L => { L = L.map(it => (it.g ? { ...it, items: fr(it.items) } : it));
      for (let p = 0; p < L.length; p++) { if (!io(L[p], ['/'])) continue;
        let s0 = p; while (s0 > 0 && !io(L[s0 - 1], ['+', '-', '=', '/'])) s0--; if (s0 > 0 && io(L[s0 - 1], ['/'])) continue; // a/b/c: erst der linke Bruch
        let e = p + 1; if (io(L[e], ['-'])) e++; if (L[e] && L[e].t != null && T[L[e].t].k === 'f' && L[e + 1]?.g) e++; e = Math.min(e + 1, L.length); if (io(L[e], ['^'])) e = Math.min(e + 2, L.length);
        const f = { f: 1, num: L.slice(s0, p), bar: L[p].t, den: L.slice(p + 1, e) }; L.splice(s0, e - s0, f); p = s0; }
      return L; };
    const car = j => (j === C ? '<span class="rw-car"></span>' : '');
    const tk = j => car(j) + `<span class="rw-tk ${T[j].k === 'o' ? 'o' : ''}" data-ti="${j}">${tkHtml(T[j])}</span>`;
    const hide = j => { hid.add(j); return car(j); };
    const slot = j => (j === C ? '' : `<span class="tp-slot" data-tslot="${j}"></span>`);
    const rr = L => L.map(it => (it.f ? frH(it) : it.g ? tk(it.o) + rr(it.items) + tk(it.c) : tk(it.t))).join('');
    const side = (L, at) => { if (L.length === 1 && L[0].g) { const g = L[0]; return hide(g.o) + (g.items.length ? rr(g.items) : slot(g.c)) + hide(g.c); } return L.length ? rr(L) : slot(at); };
    const frH = f => `<span class="rw-f"><span class="rw-fn">${side(f.num, f.bar)}${hide(f.bar)}</span><span class="rw-fd">${side(f.den, f.bar + 1)}</span></span>`;
    const L = fr(build(0, T.length)), eqAt = L.findIndex(it => io(it, ['=']));
    if (kb.mode === 'eq' && eqAt >= 0) { const l = L.slice(0, eqAt), r = L.slice(eqAt + 1); return (l.length ? rr(l) : slot(0)) + tk(L[eqAt].t) + (r.length ? rr(r) : slot(T.length)) + (C >= T.length ? '<span class="rw-car"></span>' : ''); }
    return rr(L) + (C >= T.length ? '<span class="rw-car"></span>' : '');
  }
  const fracKeys = () => kb && kb.mode !== 'geg' && kb.mode !== 'ges';
  /** Größen für Gegeben/Gesucht: die der Lernpfad vorgibt (Rechenweg-Größen), sonst die aus Formeln und Rechenweg */
  const gegVars = V => (Array.isArray(cfg.groessen) && cfg.groessen.length ? cfg.groessen.slice(0, 10) : V);
  /** obere Leiste: links die Größen, rechts (Trennstrich) die passenden Einheiten als Kreise – beim Öffnen gemischt, danach fest */
  function padRow(V) {
    if (!kb.mix) kb.mix = { v: shuffle(V), u: kb.units ? shuffle(padUnits(V)) : [] };
    const v = kb.mix.v.filter(x => V.includes(x)), u = kb.mix.u; if (!v.length && !u.length) return '';
    return `<div class="rw-vars"><span class="rw-vg">${v.map(x => `<button class="rw-k v" data-key="v:${esc(x)}">${symHtml(x)}</button>`).join('')}</span>${v.length && u.length ? '<span class="rw-vsep" aria-hidden="true"></span>' : ''}<span class="rw-vg">${u.map(x => `<button class="rw-k ru" data-key="u:${esc(x)}" title="Einheit ${esc(x)}">${esc(x)}</button>`).join('')}</span></div>`;
  }
  function kbKey(key) {
    if (!kb) return; const T = kb.tokens, ins = t => { T.splice(kb.car, 0, t); kb.car++; }, prev = () => T[kb.car - 1]; kb.err = '';
    if ((kb.mode === 'geg' || kb.mode === 'ges') && !kb.abc && gegKey(key)) { kbDraw(); return; }
    if (/^[0-9]$/.test(key)) { const p = prev(); if (kb.idx && p && p.k === 'v') p.v = p.v.includes('_') ? p.v + key : p.v + '_' + key; else if (p && p.k === 'n') p.v += key; else ins({ k: 'n', v: key }); }
    else if (key === ',') { const p = prev(); if (p && p.k === 'n') { if (!p.v.includes(',')) p.v += ','; } else ins({ k: 'n', v: '0,' }); }
    else if (key === 'o:/' && fracKeys()) { kb.idx = false; const p = prev(), O = v => ({ k: 'o', v }), hasNum = p && !(p.k === 'o' && ['+', '-', '*', ':', '=', '(', '/', '^'].includes(p.v)) && p.k !== 'f'; // wie am Taschenrechner: was davor steht, wird der Zähler
      if (hasNum) { T.splice(kb.car, 0, O('/'), O('('), O(')')); kb.car += 2; } else { T.splice(kb.car, 0, O('('), O(')'), O('/'), O('('), O(')')); kb.car += 1; } }
    else if (key === 'o:=' && kb.mode === 'eq' && T.some(t => t.k === 'o' && t.v === '=')) kb.car = T.findIndex(t => t.k === 'o' && t.v === '=') + 1; // „=“ steht schon da: auf die rechte Seite
    else if (key.startsWith('o:')) { kb.idx = false; ins({ k: 'o', v: key.slice(2) }); if (key === 'o:=' && kb.mode === 'geg') kb.abc = 0; /* nach „=“ kommt die Zahl */ }
    else if (key.startsWith('v:')) { const n = key.slice(2), p = prev(); if (kb.idx && p && p.k === 'v' && n.length === 1) p.v = p.v.includes('_') ? p.v + n : p.v + '_' + n; else if (n === 'Δ') ins({ k: 'v', v: 'Δ', pre: 1 }); else if (p && p.k === 'v' && p.pre) { p.v += n; delete p.pre; } else ins({ k: 'v', v: n }); }
    else if (key === 'sq') { ins({ k: 'o', v: '^' }); ins({ k: 'n', v: '2' }); }
    else if (key === 'more') { kb.full = true; kb.grow = true; }
    else if (key.startsWith('u:')) { const pu = K.parseUnit(key.slice(2)); if (pu) ins({ k: 'U', f: pu.f }); }
    else if (key === 'sqrt') { ins({ k: 'f', v: 'sqrt' }); ins({ k: 'o', v: '(' }); }
    else if (key === 'bs' && fracKeys() && kb.hid && kb.hid.has(kb.car - 1)) { // unsichtbare Bruch-Klammer: leeres Feld samt Bruch entfernen, sonst nur hineinwandern
      const j = kb.car - 1, t = T[j], isO = (i, v) => T[i] && T[i].k === 'o' && T[i].v === v;
      if (t.v === '(' && isO(j + 1, ')')) { T.splice(j, 2); kb.car = j;
        if (isO(j - 1, '/')) { T.splice(j - 1, 1); kb.car = j - 1; if (isO(j - 2, ')')) { let d = 0, q = j - 2; for (; q >= 0; q--) { if (isO(q, ')')) d++; else if (isO(q, '(') && !--d) break; } if (q >= 0) { T.splice(j - 2, 1); T.splice(q, 1); kb.car = j - 3; } } } // Nenner leer: Bruch auflösen
        else if (isO(j, '/')) { T.splice(j, 1); if (isO(j, '(') && isO(j + 1, ')')) T.splice(j, 2); } } // leerer Zähler eines leeren Bruchs
      else kb.car = j; }
    else if (key === 'bs' && kb.mode === 'eq' && prev() && prev().k === 'o' && prev().v === '=') kb.car--; // das „=“ bleibt stehen
    else if (key === 'bs') { const p = prev(); if (!p) return; if (p.k === 'n' && p.v.length > 1) p.v = p.v.slice(0, -1); else if (p.k === 'v' && p.v.includes('_')) { p.v = p.v.slice(0, -1); if (p.v.endsWith('_')) p.v = p.v.slice(0, -1); } else { T.splice(kb.car - 1, 1); kb.car--; } }
    else if (key === 'left') { kb.car = Math.max(0, kb.car - 1); while (kb.hid && kb.car > 0 && kb.hid.has(kb.car) && kb.hid.has(kb.car - 1) && T[kb.car].v !== ')') kb.car--; } // über unsichtbare Bruch-Zeichen springen, in ein Feld hinein anhalten
    else if (key === 'right') { kb.car = Math.min(T.length, kb.car + 1); while (kb.hid && kb.car < T.length && kb.hid.has(kb.car - 1) && kb.hid.has(kb.car) && T[kb.car - 1].v !== '(') kb.car++; }
    else if (key.startsWith('abc:')) { kb.abc = +key.slice(4); if (!kb.abc) kb.idx = false; }
    else if (key === 'idx') kb.idx = !kb.idx;
    else if (key === 'unit') { popup('Einheit', `<div class="rw-ugrid">${K.UNIT_LIST.map(u => `<button class="rw-b" data-u="${esc(u)}">${esc(u)}</button>`).join('')}</div>`, e => { const b = e.target.closest('[data-u]'); if (!b) return; closePop(); ins({ k: 'U', f: K.parseUnit(b.dataset.u).f }); kbDraw(); }); return; }
    else if (key === 'esc') return kbClose();
    else if (key === 'ok') { const r = kbParse(); if (!r.val) { kb.err = r.err || 'Hier steht noch nichts.'; return kbDraw(); } const k = kb; const res = k.ok(r.val); if (typeof res === 'string') { if (kb === k) { kb.err = res; kbDraw(); } return; } if (kb === k) kbClose(); return; }
    kbDraw();
  }
  function onKey(e) { // echte Tastatur
    if (!kb || !el.isConnected || pill || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; let key = null;
    if (/^[0-9]$/.test(k)) key = k; else if (k === ',' || k === '.') key = ','; else if ('+-()=^/:'.includes(k)) key = 'o:' + k; else if (k === '*') key = 'o:*'; else if (k === 'Backspace') key = 'bs'; else if (k === 'ArrowLeft') key = 'left'; else if (k === 'ArrowRight') key = 'right'; else if (k === 'Enter') key = 'ok'; else if (k === 'Escape') key = 'esc'; else if (/^[A-Za-z]$/.test(k)) key = 'v:' + k; else if (k === '_') key = 'idx';
    if (key) { e.preventDefault(); e.stopPropagation(); kbKey(key); }
  }
  document.addEventListener('keydown', onKey, true);

  /* ----- Tippen und Ziehen in der aktiven Zeile ----- */
  let drag = null;
  body.addEventListener('pointerdown', e => {
    if (facAnim) { facAnim.finish(); return; } // Antippen überspringt die Ausklammer-Animation
    if (!manip || kb) return; const line = e.target.closest('.rw-line.act'), gp = e.target.closest('[data-gp]'); if (!line || !gp) return; // nur die Kugeln sind anfassbar
    if (factorM) { factorDown(e, gp); return; }
    if (gp.classList.contains('nodrag')) return; freiDown(e, { key: gp.dataset.gp, grip: gp }); return;
    if (gp) e.preventDefault();
    if (gp && gp.classList.contains('nodrag')) return;
    drag = { p: gp ? gp.dataset.gp : n.dataset.pp || n.dataset.p, grip: gp || null, kid: !!(gp && gp.classList.contains('kid')), sx: e.clientX, sy: e.clientY, on: false, id: e.pointerId };
  });
  body.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const A = actLine(), eq = eqOf(A); if (!eq) return;
    if (!drag.on) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 9) return;
      if (FREI) { drag = null; say('Wähle zuerst unten, wie du rechnen willst: + − · : x² oder √ – dann ziehen.'); return; }
      // gekoppelte Kugel: als Ganzes; sonst: was lässt sich bewegen? vom angefassten Knoten aus nach oben suchen
      let info = null, path, msg = '', q;
      const gh = /^g\d+$/.test(drag.p) ? freiHandles(eq).find(x => x.key === drag.p) : null; drag.h = gh || (drag.kid ? null : handleOf(eq, drag.p));
      if (gh) { const g = groups[gh.gi]; q = { s: g.s, path: g.pp }; path = g.pp; if (g.x) msg = 'Gekoppelte Faktoren aus Zähler und Nenner: erst zusammenfassen oder entkoppeln.'; else if (g.idx) { drag.multi = g.idx.map(i => [...g.pp, i]); info = { term: gh.node }; } else { const m = K.moveInfo(eq, g.s, g.pp); if (m.err === undefined) info = m; else msg = m.err; } }
      else { q = splitP(drag.p); path = q.path;
        for (let p = q.path.slice(); ; p = p.slice(0, -1)) { const m = K.moveInfo(eq, q.s, p); if (m.err === undefined) { info = m; path = p; break; } if (!msg && m.err) msg = m.err; if (!p.length) break; } }
      drag.on = true; drag.s = q.s; drag.path = path; drag.info = info; drag.msg = msg;
      const src = body.querySelector(`.rw-line.act [data-pp="${q.s}${path.length ? '.' + path.join('.') : ''}"]`) || body.querySelector(`.rw-line.act [data-p="${q.s}${path.length ? '.' + path.join('.') : ''}"]`);
      drag.src = src; src?.classList.add('dragsrc'); drag.grip?.classList.add('dragsrc'); const termH = info ? K.toHtml(info.term, '', { dec: hasUnitsCtx() }) : (src ? src.innerHTML : '');
      drag.ghost = document.createElement('div');
      if (drag.grip) { // am Griff: der Teil sitzt oben auf dem Stab und wandert mit Stab und Griff
        const g = drag.grip, gr = g.getBoundingClientRect(), dd = gr.height, len = +g.dataset.len || 60, col = g.dataset.col || '#4f46e5', fsz = body.querySelector('.rw-line.act .rw-stage .rw-eqn')?.style.fontSize || '21px';
        drag.ox = drag.sx - (gr.left + gr.width / 2); drag.oy = drag.sy - (gr.top + gr.height / 2);
        body.querySelectorAll(`.rw-stk path[data-gp="${g.dataset.gp}"]`).forEach(x => x.style.opacity = '.15');
        drag.ghost.className = 'rw-skw'; drag.ghost.innerHTML = `<span class="gq" style="bottom:${len + 4}px;font-size:${fsz}">${termH}</span><i style="bottom:${dd / 2}px;height:${Math.max(4, len + 4 - dd / 2)}px;background:${col}"></i><b style="width:${gr.width}px;height:${dd}px;left:${-gr.width / 2}px;top:${-dd / 2}px;background:${col};font-size:${Math.round(dd * .34)}px">${esc(g.textContent)}</b>`;
      } else { drag.ghost.className = 'rw-ghost'; drag.ghost.innerHTML = termH; }
      document.body.appendChild(drag.ghost);
      try { body.setPointerCapture(e.pointerId); } catch (er) { }
    }
    e.preventDefault(); drag.ghost.style.left = (e.clientX - (drag.ox || 0)) + 'px'; drag.ghost.style.top = (e.clientY - (drag.oy || 0)) + 'px';
    // über einer Kugel derselben Seite: koppeln statt verschieben
    drag.cplTo = null; const bx = e.clientX - (drag.ox || 0), by = e.clientY - (drag.oy || 0), st0 = body.querySelector('.rw-line.act .rw-stage');
    st0?.querySelectorAll('.rw-gp.cpl-tg, .rw-gp.cpl-no').forEach(o => o.classList.remove('cpl-tg', 'cpl-no'));
    if (drag.grip && drag.h && st0) { for (const o of st0.querySelectorAll('.rw-gp')) { if (o === drag.grip || o.classList.contains('kid')) continue; const r = o.getBoundingClientRect(); if (bx > r.left - 6 && bx < r.right + 6 && by > r.top - 6 && by < r.bottom + 6) {
        const gr = couple(eq, [drag.h.key, o.dataset.gp], true); o.classList.add(gr ? 'cpl-tg' : 'cpl-no'); if (gr) { drag.cplTo = o.dataset.gp; say('Loslassen koppelt zu „' + K.toText(gNode(eq, gr)) + '“'); } break; } } }
    if (!drag.cplTo && drag.cplSaid !== false) { say(''); } drag.cplSaid = !!drag.cplTo;
    const other = body.querySelector(`.rw-line.act .rw-s[data-s="${drag.s === 'l' ? 'r' : 'l'}"]`), eqs = body.querySelector('.rw-line.act .rw-eq'); if (!other || !eqs) return;
    const mid = eqs.getBoundingClientRect(), cx = mid.left + mid.width / 2; drag.over = !drag.cplTo && (drag.s === 'l' ? e.clientX > cx : e.clientX < cx); other.classList.toggle('drop', !!drag.over && !!drag.info);
  }, { passive: false });
  const endDrag = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return; const d = drag; drag = null; d.ghost?.remove(); d.src?.classList.remove('dragsrc'); d.grip?.classList.remove('dragsrc'); $$('.rw-s.drop', body).forEach(x => x.classList.remove('drop'));
    const A = actLine(), eq = eqOf(A); if (!eq) return;
    $$('.rw-gp.cpl-tg, .rw-gp.cpl-no', body).forEach(o => o.classList.remove('cpl-tg', 'cpl-no'));
    if (!d.on) { // Antippen: genau eine Kugel (Teil oder Kopplung) auswählen – mehrere Teile koppelt man durch Ziehen
      const H = freiHandles(eq), h = /^g\d+$/.test(d.p) ? H.find(x => x.key === d.p) : null;
      if (h) { if (openG === h.gi) { openG = -1; sel = []; } else { openG = h.gi; sel = h.src.slice(); } draw(); toEnd(); return; }
      openG = -1;
      if (d.kid) { sel = sel.length === 1 && sel[0] === d.p ? [] : [d.p]; draw(); return; } // Teil eines geöffneten Summanden
      const hh = handleOf(eq, d.p); if (!hh) return;
      if (hh.gi != null) { openG = hh.gi; sel = hh.src.slice(); draw(); toEnd(); return; }
      if (!d.grip && d.p !== hh.key && sel.length === 1 && (sel[0] === hh.key || sel[0].startsWith(hh.key + '.')) && sel[0] !== d.p) { sel = [d.p]; draw(); return; } // schon gewählt: noch einmal tippen wählt das Einzelne darin
      sel = sel.length === 1 && sel[0] === hh.key ? [] : [hh.key]; draw(); return;
    }
    if (d.cplTo) { const from = gripPos([d.h.key, d.cplTo]); const gi = couple(eq, [d.h.key, d.cplTo]); say(''); draw(); if (gi !== false) mergeAnim(from, 'g' + gi); return; }
    if (!d.over) return;
    if (!d.info) { say(d.msg || 'Das lässt sich so nicht auf die andere Seite bringen.'); return; }
    const gi0 = d.h && d.h.gi != null ? d.h.gi : null;
    if (d.multi) { // mehrere gekoppelte Summanden/Faktoren nacheinander hinüber (von hinten, damit die Pfade gültig bleiben)
      let e2 = eq; const notes = []; for (const p of d.multi.slice().sort((a, b) => b[b.length - 1] - a[a.length - 1])) { const r = K.moveAcross(e2, d.s, p); if (r.err !== undefined) { say(r.err || 'Das geht so nicht.'); return; } e2 = r.eq; if (r.note) notes.push(r.note); }
      sel = []; lastMove = gi0 != null ? { gi: gi0, to: d.s === 'l' ? 'r' : 'l' } : null; derived(e2, notes.reverse().join(' ')); ev('term-gezogen'); return; }
    const r = K.moveAcross(eq, d.s, d.path); if (r.err !== undefined) { say(r.err || 'Das geht so nicht.'); return; } sel = []; lastMove = gi0 != null ? { gi: gi0, to: d.s === 'l' ? 'r' : 'l' } : null; derived(r.eq, r.note); ev('term-gezogen');
  };
  body.addEventListener('pointerup', endDrag); body.addEventListener('pointercancel', e => { if (drag) { drag.over = false; endDrag(e); } });

  tools.addEventListener('pointerdown', e => { const c = e.target.closest('[data-chip]'); if (c && fop && chip) freiDown(e, { chip: true }); });
  body.addEventListener('pointerdown', e => { const c = e.target.closest('.rw-ltools [data-chip]'); if (c && fop && chip) { e.stopPropagation(); freiDown(e, { chip: true }); } }, true);
  el.addEventListener('click', e => {
    const spb = e.target.closest('[data-spd]'); if (spb) { pref.speed = spb.dataset.spd; savePref(); applySpeed(); return; }
    if (facAnim && !e.target.closest('.rw-pop, .rw-dd') && Date.now() - (facAnim.t0 || 0) > 300) facAnim.finish(); // jeder Klick beendet eine laufende Animation sofort
    const t = e.target, k = t.closest('[data-key]'); if (k) { kbKey(k.dataset.key); return; }
    if (t.closest('.rw-pop')) return;
    const ts = t.closest('[data-tslot]'); if (ts && kb) { kb.car = +ts.dataset.tslot; kbDraw(); return; }
    const ti = t.closest('[data-ti]'); if (ti && kb) { const b = ti.getBoundingClientRect(); kb.car = +ti.dataset.ti + (e.clientX > b.left + b.width / 2 ? 1 : 0); kbDraw(); return; }
    if (t.closest('[data-in]') && kb) { kb.car = kb.tokens.length; kbDraw(); return; }
    const z = t.closest('[data-z]'); if (z) { const k = z.dataset.z, i = ZOOMS.indexOf(pref.zoom);
      if (k === 'sticks') pref.sticks = !pref.sticks; else pref.zoom = ZOOMS[clamp(i + (k === '+' ? 1 : -1), 0, ZOOMS.length - 1)];
      savePref(); draw(); return; }
    const a = t.closest('[data-a]'); if (a) { act(a.dataset.a, a); return; }
    const op = t.closest('[data-op]'); if (op && !readonly) { doOp(op.dataset.op); return; }
    const fo = t.closest('[data-fop]'); if (fo && !readonly) { const k = fo.dataset.fop; if (fop === k) fReset(); else { const keepDraft = draft && (k !== 'sq' && k !== 'sqrt') && (fop !== 'sq' && fop !== 'sqrt'); const d0 = draft; fReset(); fop = k; if (keepDraft) draft = d0; } sel = []; draw(); toEnd(); return; }
    if (readonly) { const ln = t.closest('[data-line]'); if (ln) { S.act = ln.dataset.line; draw(); } return; }
    const gd = t.closest('[data-gdel]'); if (gd) { snap(); S.geg.splice(+gd.dataset.gdel, 1); changed(); draw(); return; }
    const gpd = t.closest('[data-gpenddel]'); if (gpd) { snap(); S.gp.splice(+gpd.dataset.gpenddel, 1); changed(); draw(); return; }
    const gpp = t.closest('[data-gpend]'); if (gpp && !kb) { const i = +gpp.dataset.gpend, g = S.gp[i]; if (!g) return; // offene Angabe: erst Größe, dann Wert
      if (!g.s) return pickSym(gpp, `Welche Größe ist ${g.v} ${g.u}?`, g.u, sy => { const d = symDim(sy), dv = dimOf(g.u); if (feedback && d && dv && d !== dv) { say(`${g.v} ${g.u} passt nicht zu ${sy} (${d[2]}).`, 'warn'); return; } snap(); S.gp.splice(i, 1); setGeg({ s: sy, v: g.v, u: g.u }); changed(); draw(); ev('gegeben-notiert'); });
      return pickVal(gpp, i); }
    const sd = t.closest('[data-sdel]'); if (sd) { snap(); S.ges.splice(+sd.dataset.sdel, 1); changed(); draw(); return; }
    const sg = t.closest('[data-sug]'); if (sg) { const [v, u] = sg.dataset.sug.split('|'); kbOpen({ mode: 'geg', q: 'Welche Größe ist das? Größe = Wert Einheit', units: true, tokens: [{ k: 'o', v: '=' }, { k: 'n', v }, { k: 'U', f: K.parseUnit(u).f }], ok(q) { snap(); const i = S.geg.findIndex(g => g.s === q.s); if (i >= 0) S.geg[i] = q; else S.geg.push(q); changed(); draw(); ev('gegeben-notiert'); } }); kb.car = 0; kb.abc = 1; kbDraw(); return; }
    const gg = t.closest('[data-geg]'); if (gg) { const g = S.geg[+gg.dataset.geg]; if (kb) { if (kb.mode === 'eq' || kb.mode === 'expr') { const T = [{ k: 'n', v: g.v.replace('-', '') }, ...(g.u ? [{ k: 'U', f: K.parseUnit(g.u).f }] : [])]; if (g.v.startsWith('-')) T.unshift({ k: 'o', v: '-' }); kb.tokens.splice(kb.car, 0, ...T); kb.car += T.length; kbDraw(); } return; }
      if (!manip) return; const gi = +gg.dataset.geg, A = actLine(), eq = eqOf(A), canIns = !FREI && eq && [...K.varsOf(eq.l), ...K.varsOf(eq.r)].includes(g.s);
      const ins = () => { derived(K.EQ(K.substitute(eq.l, g.s, qNode(g)), K.substitute(eq.r, g.s, qNode(g))), 'Wert eingesetzt', true); ev('werte-eingesetzt'); };
      let U = []; try { const pu = g.u ? K.parseUnit(g.u) : null; U = pu ? K.unitsLike(pu.f).filter(x => x !== K.unitText(pu.f)) : []; } catch (er) { U = []; }
      const M = [...(canIns ? [{ k: 'ins', h: 'In die Gleichung einsetzen' }] : []), ...U.map(u => ({ k: 'u', u, h: `In ${u} umrechnen` })), { k: 'd', h: g.s.startsWith('Δ') ? 'Delta entfernen' : 'Delta setzen (Δ)' }];
      return dropdown(gg, g.s, M.map(x => esc(x.h)), j => { const x = M[j]; if (!x) return; closePop(); if (x.k === 'ins') ins(); else if (x.k === 'u') convPill(gi, x.u); else { snap(); S.geg[gi] = { ...g, s: g.s.startsWith('Δ') ? g.s.slice(1) : 'Δ' + g.s }; changed(); draw(); } }); }
    const fpd = t.closest('[data-fpdel]'); if (fpd && !readonly) { snap(); S.fpins = S.fpins.filter(x => x.f !== fpd.dataset.fpdel); changed(); draw(); return; }
    const ldel = t.closest('[data-ldel]'); if (ldel && !readonly && !kb) { const i = S.lines.findIndex(x => x.id === ldel.dataset.ldel); if (i < 0) return; snap(); S.lines.splice(i, 1); const nb = S.lines[Math.min(i, S.lines.length - 1)] || null; S.act = nb ? nb.id : null; sel = []; fReset(); loadG(); changed(); draw(); say('Zeile gelöscht – mit ↶ holst du sie zurück.'); ev('zeile-geloescht'); return; }
    const tf = t.closest('[data-tf]'); if (tf) { const f = allFormeln()[+tf.dataset.tf]; if (kb && kb.mode === 'eq' && kb.tokens.every(x => x.k === 'o' && x.v === '=')) { kb.tokens = [...K.toTokens(f.eq.l), { k: 'o', v: '=' }, ...K.toTokens(f.eq.r)]; kb.car = kb.tokens.length; kbDraw(); return; } if (kb) return; snap(); addLine(f.eq, f.name || 'Formel', 'formel'); ev('formel-gewaehlt'); return; }
    const ln = t.closest('[data-line]'); if (ln && !kb && ln.dataset.line !== (actLine() || {}).id) { S.act = ln.dataset.line; sel = []; fReset(); loadG(); changed(); draw(); return; }
    if (!t.closest('.rw-line.act') && !t.closest('.rw-tools') && sel.length && !kb) { sel = []; draw(); }
  });

  loadG(); applySpeed(); applyStil(); place(); draw(); toEnd();
  return { el, close, waage: () => WAAGE, prefs: () => ({ ...pref }), setPrefs(p) { const w0 = WAAGE; pref = { ...pref, ...(p || {}) }; if (typeof pref.waage === 'boolean' && pref.waage !== w0) { WAAGE = pref.waage; setTimeout(() => setWaage(WAAGE), 0); } pref.speed = { lang: 'schritt', normal: 'schnell' }[pref.speed] || (['schritt', 'schnell', 'aus'].includes(pref.speed) ? pref.speed : 'schnell'); savePref(); applySpeed(); draw(); }, state: () => JSON.parse(JSON.stringify(S)), setView(v) { if (view === 'voll') return; view = 'geteilt'; if (pill) setMini(false); else place(); }, show() { setMini(false); }, summary: () => summaryOf(S) };
}

/** Kurzfassung eines gespeicherten Rechenwegs (für Übersichten): Zeilen als Text mit Vermerk */
/** Term (Werkstatt) als Kette „12/18 = 2·2·3/(2·3·3) = 2/3“ – durchgestrichene Faktoren sichtbar (Lehrersicht, Heft) */
function termChainStatic(T) {
  return (T.steps || []).map((st, i) => { let h = '?'; try { const x = K.termOf(st.src), v = K.fracView(x), xn = st.xn || [], xd = st.xd || [];
      if (v && (xn.length || xd.length)) { const ch = (L, X) => (L.length ? L.map((f, k) => (k ? '<span class="rw-o">·</span>' : '') + `<span class="rw-tf${X.includes(k) ? ' x' : ''}">${f.t === '+' ? '(' + K.toHtml(f) + ')' : K.toHtml(f)}${X.includes(k) ? '<i class="rw-tx"></i>' : ''}</span>`).join('') : '1');
        h = (v.sg < 0 ? '−' : '') + `<span class="rw-f"><span class="rw-fn">${ch(v.n, xn)}</span><span class="rw-fd">${ch(v.d, xd)}</span></span>`; } else h = K.toHtml(x); } catch (e) { }
    const nt = st.note && !/^(Aufgabe|Term)$/.test(st.note) ? st.note : '';
    return `${i ? '<span class="rw-o"> = </span>' : ''}<span class="rw-tst${st.st === 'falsch' ? ' bad' : ''}"><span class="rw-tm">${h}</span>${nt ? `<span class="nt">${esc(nt)}</span>` : ''}</span>`; }).join('');
}
export function summaryOf(S) {
  if (!S || !Array.isArray(S.lines)) return { lines: [], n: 0 };
  const lines = S.lines.map(L => { let t = '?'; try { const r = K.fromSrc(L.src); t = r.eq ? K.eqText(r.eq) : '?'; } catch (e) { } return { text: t, note: L.note || '', st: L.st || '' }; });
  const terms = (S.terms || []).map(T => K.termChainText(T.steps || []));
  return { n: lines.length + terms.length, lines, terms, geg: (S.geg || []).map(g => `${g.s.replace('_', '')} = ${g.v}${g.u ? ' ' + g.u : ''}`), ges: (S.ges || []).map(g => g.s.replace('_', '') + (g.u ? ' in ' + g.u : '')) };
}
/** Rechenweg als HTML (nur lesen, z. B. für die Korrektur) */
export function staticHtml(S) {
  if (!S || !Array.isArray(S.lines) || (!S.lines.length && !(S.terms || []).length)) return '';
  const trows = (S.terms || []).map(T => `<div class="rw-tcard" style="cursor:default"><div class="rw-tchain">${termChainStatic(T)}</div></div>`).join('');
  const rows = S.lines.map((L, i) => { let h = '?'; try { const r = K.fromSrc(L.src); if (r.eq) h = K.eqHtml(r.eq); } catch (e) { } return `<div class="rw-line" style="cursor:default"><span class="no">${i + 1}</span><div class="rw-eqn">${h}</div><span class="side">${esc(L.note || '')}</span></div>`; }).join('');
  const s = summaryOf(S);
  return `<div class="rw rw-static" style="position:static;display:block;background:transparent;overflow:visible">${s.geg.length || s.ges.length ? `<div class="rw-empty" style="padding:2px 4px">${s.geg.length ? 'Gegeben: ' + esc(s.geg.join(' · ')) : ''}${s.geg.length && s.ges.length ? ' — ' : ''}${s.ges.length ? 'Gesucht: ' + esc(s.ges.join(', ')) : ''}</div>` : ''}<div class="rw-lines">${rows}</div>${trows}</div>`;
}

/* ---------- Rechenwege fürs Heft: A4-PDF mit Aufgabenstellung und sauber gesetztem Rechenweg (alles lokal, keine Bibliothek) ---------- */
const PDF_PW = 794, PDF_S = 595.28 / PDF_PW, PDF_PH = 841.89 / PDF_S, PDF_M = 76; // Seite in CSS-Pixeln, Rand 20 mm
const WINX = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, '−': -1 };
const SYMX = { '−': 0x2D, '√': 0xD6, '⋅': 0xD7, '≈': 0xBB, '≠': 0xB9, '≤': 0xA3, '≥': 0xB3, '∞': 0xA5, '→': 0xAE, '⇒': 0xDE, '⇔': 0xDB, '∆': 0x44, 'Ω': 0x57, '∑': 0xE5, '∫': 0xF2, '∂': 0xB6, '∈': 0xCE, '⊥': 0x5E, '∠': 0xD0, '′': 0xA2, '″': 0xB2, '∼': 0x7E, '∣': 0x7C, '⟂': 0x5E };
'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.split('').forEach((c, i) => { SYMX[c] = 'ABGDEZHQIKLMNXOPRSTUFCYW'.charCodeAt(i); });
'αβγδεζηθικλμνξοπρστυφχψω'.split('').forEach((c, i) => { SYMX[c] = 'abgdezhqiklmnxoprstufcyw'.charCodeAt(i); }); SYMX['ς'] = 0x56; SYMX['ϕ'] = 0x6A; SYMX['ϑ'] = 0x4A;
const ZAPX = { '✓': 0x33, '✔': 0x34, '✗': 0x37, '✘': 0x38 };
const SKIPX = /[​-‏⁠-⁤﻿­]/;
/** Zeichen → [Schriftart: 'm' (Text), 's' (Symbol), 'z' (ZapfDingbats)] und Byte */
function pdfChar(ch) {
  if (SKIPX.test(ch)) return null; const c = ch.codePointAt(0);
  if (ch === '−') return ['v', 0]; if (ch === '√') return ['r', 0]; // Minus als Strich zeichnen: sieht in jedem PDF-Betrachter gleich aus
  if ((c >= 32 && c < 127) || (c >= 160 && c < 256)) return ['m', c === 160 ? 32 : c];
  if (WINX[ch] > 0) return ['m', WINX[ch]]; if (SYMX[ch]) return ['s', SYMX[ch]]; if (ZAPX[ch]) return ['z', ZAPX[ch]];
  if (ch === ' ' || ch === ' ' || ch === ' ' || ch === ' ') return ['m', 32];
  return ['m', 63];
}
const pdfNum = v => (Math.round(v * 100) / 100).toString();
/* Handschrift für die Aufgabenstellung (eingebettete TrueType-Schrift, z. B. Caveat): Glyphen über cmap, Breiten aus hmtx */
let HAND = null; // während heftPdf: { cmap, adv, upm, asc, desc, cap, bbox, bytes, used: Set }
function ttfInfo(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), T = {};
  const n = dv.getUint16(4); for (let i = 0; i < n; i++) { const o = 12 + 16 * i, tag = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]); T[tag] = dv.getUint32(o + 8); }
  if (!T.cmap || !T.hmtx || !T.head || !T.hhea) throw new Error('Schrift unvollständig');
  const upm = dv.getUint16(T.head + 18), bbox = [dv.getInt16(T.head + 36), dv.getInt16(T.head + 38), dv.getInt16(T.head + 40), dv.getInt16(T.head + 42)], nh = dv.getUint16(T.hhea + 34);
  const asc = dv.getInt16(T.hhea + 4), desc = dv.getInt16(T.hhea + 6), cap = T['OS/2'] && dv.getUint16(T['OS/2']) >= 2 ? dv.getInt16(T['OS/2'] + 88) : asc * .7;
  const ng = T.maxp ? dv.getUint16(T.maxp + 4) : nh, adv = []; let last = 0; for (let g = 0; g < ng; g++) { if (g < nh) last = dv.getUint16(T.hmtx + 4 * g); adv.push(last); }
  const cmap = new Map(), nt = dv.getUint16(T.cmap + 2); let best = null;
  for (let i = 0; i < nt; i++) { const pl = dv.getUint16(T.cmap + 4 + 8 * i), en = dv.getUint16(T.cmap + 6 + 8 * i), off = T.cmap + dv.getUint32(T.cmap + 8 + 8 * i), fmt = dv.getUint16(off); if (pl === 3 && (en === 10 || en === 1) && (fmt === 12 || fmt === 4) && (!best || fmt === 12)) best = off; }
  if (best == null) throw new Error('Schrift ohne Unicode-Tabelle');
  if (dv.getUint16(best) === 4) { const sc = dv.getUint16(best + 6) / 2, ends = best + 14, starts = ends + 2 * sc + 2, dl = starts + 2 * sc, ro = dl + 2 * sc;
    for (let k = 0; k < sc; k++) { const e = dv.getUint16(ends + 2 * k), st = dv.getUint16(starts + 2 * k), d = dv.getInt16(dl + 2 * k), r = dv.getUint16(ro + 2 * k); if (st === 0xFFFF) continue;
      for (let c = st; c <= e; c++) { let g; if (!r) g = (c + d) & 0xFFFF; else { const gi = ro + 2 * k + r + 2 * (c - st); g = dv.getUint16(gi); if (g) g = (g + d) & 0xFFFF; } if (g) cmap.set(c, g); } } }
  else { const ng2 = dv.getUint32(best + 12); for (let k = 0; k < ng2; k++) { const o = best + 16 + 12 * k, st = dv.getUint32(o), e = dv.getUint32(o + 4), g0 = dv.getUint32(o + 8); for (let c = st; c <= e; c++) cmap.set(c, g0 + c - st); } }
  return { cmap, adv, upm, asc, desc, cap, bbox, bytes: u8 };
}
async function deflate(u8) { if (typeof CompressionStream !== 'function') return null; try { const cs = new CompressionStream('deflate'); const w = cs.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); } catch (e) { return null; } }
const cssCol = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); if (p.length > 3 && p[3] === 0) return null; return p.slice(0, 3).map(v => pdfNum(v / 255)).join(' '); };
/** Grundlinie: Abstand vom oberen Rand des Textrechtecks (je Schrift gemessen) */
const ascCache = new Map();
function ascentOf(cs) {
  const key = cs.fontFamily + '|' + cs.fontStyle + '|' + cs.fontWeight; if (ascCache.has(key)) return ascCache.get(key) * parseFloat(cs.fontSize);
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-30000px;top:0;white-space:nowrap;line-height:normal';
  const sp = document.createElement('span'); sp.style.cssText = `font-family:${cs.fontFamily};font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:100px`; const t = document.createTextNode('Hxg'); const mk = document.createElement('span'); mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  sp.append(t, mk); box.appendChild(sp); document.body.appendChild(box);
  const r = document.createRange(); r.selectNodeContents(t); const a = (mk.getBoundingClientRect().bottom - r.getBoundingClientRect().top) / 100; box.remove();
  const v = a > .3 && a < 1.5 ? a : .9; ascCache.set(key, v); return v * parseFloat(cs.fontSize);
}
/** ein Stück DOM (schon gesetzt) in PDF-Zeichenbefehle übersetzen; dy verschiebt auf die Seite */
function drawDom(root, ox, oy, ops, used) {
  const X = x => pdfNum((x - ox) * PDF_S), Y = y => pdfNum((PDF_PH - (y - oy)) * PDF_S);
  const fillRect = (x, y, w, h, col) => { if (!col || w <= 0 || h <= 0) return; ops.push(`${col} rg ${X(x)} ${Y(y + h)} ${pdfNum(w * PDF_S)} ${pdfNum(h * PDF_S)} re f`); };
  const stroke = (pts, col, lw) => { ops.push(`${col} RG ${pdfNum(lw * PDF_S)} w 1 J 1 j ${pts.map((p, i) => `${X(p[0])} ${Y(p[1])} ${i ? 'l' : 'm'}`).join(' ')} S`); };
  const fontOf = (cs, el, kind) => {
    if (kind === 's') return 'F9'; if (kind === 'z') return 'F10';
    const inMath = !!el.closest('math'), fam = (cs.fontFamily || '').toLowerCase(), serif = inMath || /times|georgia|serif|cambria|garamond|book/.test(fam.replace('sans-serif', ''));
    const bold = +cs.fontWeight >= 600 || cs.fontWeight === 'bold';
    let ital = cs.fontStyle === 'italic' || cs.fontStyle === 'oblique';
    if (inMath && el.localName === 'mi' && el.textContent.trim().length === 1 && !el.getAttribute('mathvariant') && /[A-Za-z]/.test(el.textContent)) ital = true;
    return 'F' + ((serif ? 1 : 5) + (bold ? 1 : 0) + (ital ? 2 : 0));
  };
  const text = (node, el, cs) => {
    const col = cssCol(cs.color) || '0 0 0', fs = parseFloat(cs.fontSize), asc = ascentOf(cs), s = node.data, r = document.createRange();
    const hand = HAND && /RWHand/.test(cs.fontFamily || '') && !el.closest('math'); // Aufgabenstellung in Handschrift
    const pc = ch => { if (hand && !SKIPX.test(ch)) { const g = HAND.cmap.get(ch.codePointAt(0)); if (g) { HAND.used.add(g); return ['h', g]; } } return pdfChar(ch); };
    const re = /\S+/g; let m;
    while ((m = re.exec(s))) {
      let i = m.index; const end = i + m[0].length;
      while (i < end) { // Läufe gleicher Schrift
        const ch0 = String.fromCodePoint(s.codePointAt(i)); const c0 = pc(ch0); const kind = c0 ? c0[0] : null; let j = i, bytes = '';
        while (j < end) { const ch = String.fromCodePoint(s.codePointAt(j)); const c = pc(ch); if ((c ? c[0] : null) !== kind) break; if (c) bytes += c[1].toString(16).padStart(kind === 'h' ? 4 : 2, '0'); j += ch.length; }
        if (kind === 'v') { r.setStart(node, i); r.setEnd(node, j); const rc = r.getClientRects()[0] || r.getBoundingClientRect(); const n = j - i;
          if (rc && rc.width > 0) for (let q = 0; q < n; q++) { const w = rc.width / n, x = rc.left + q * w; fillRect(x + w * .07, rc.top + asc - fs * .29, w * .86, Math.max(.7, fs * .052), col); } i = j; continue; }
        if (kind === 'r') { r.setStart(node, i); r.setEnd(node, j); const rc = r.getClientRects()[0] || r.getBoundingClientRect(); const qi = el.querySelector(':scope > .rw-qi');
          if (rc && rc.width > 0) { const qb = qi && qi.getBoundingClientRect(), lw = Math.max(.8, fs * .06), yt = qb ? qb.top + parseFloat(getComputedStyle(qi).borderTopWidth || 1) / 2 : rc.top + rc.height * .12, yb = qb ? qb.bottom - 1 : rc.bottom - rc.height * .12, x0 = rc.left + rc.width * .05, xe = qb ? qb.left : rc.right;
            stroke([[x0, yb - (yb - yt) * .42], [x0 + rc.width * .2, yb - (yb - yt) * .5], [x0 + rc.width * .5, yb], [xe, yt]], col, lw); } i = j; continue; }
        if (kind && bytes) { r.setStart(node, i); r.setEnd(node, j); const rc = r.getClientRects()[0] || r.getBoundingClientRect();
          if (rc && rc.width + rc.height > 0) { const f = kind === 'h' ? 'FH' : fontOf(cs, el, kind); used.add(f); let x0 = rc.left; if (kind === 's') { const gw = bytes.length / 2 * fs * (bytes === '2d' ? .549 : bytes === 'd7' ? .25 : .58); x0 += Math.max(0, (rc.width - gw) / 2); }
            ops.push(`BT ${col} rg /${f} ${pdfNum(fs * PDF_S)} Tf ${X(x0)} ${Y(rc.top + asc)} Td <${bytes}> Tj ET`); } }
        i = j;
      }
    }
  };
  const walk = el => {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (el.localName === 'img' || el.localName === 'svg' || el.localName === 'video' || el.localName === 'iframe' || el.localName === 'button') return;
    const b = el.getBoundingClientRect();
    if (el !== root) { const bg = cssCol(cs.backgroundColor); if (bg) fillRect(b.left, b.top, b.width, b.height, bg); }
    for (const [side, w, st, c] of [['t', cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor], ['b', cs.borderBottomWidth, cs.borderBottomStyle, cs.borderBottomColor], ['l', cs.borderLeftWidth, cs.borderLeftStyle, cs.borderLeftColor], ['r', cs.borderRightWidth, cs.borderRightStyle, cs.borderRightColor]]) {
      const lw = parseFloat(w); if (!lw || st === 'none' || st === 'hidden') continue; const col = cssCol(c); if (!col) continue;
      const seg = (o, t) => side === 't' ? fillRect(b.left, b.top + o, b.width, t, col) : side === 'b' ? fillRect(b.left, b.bottom - o - t, b.width, t, col) : side === 'l' ? fillRect(b.left + o, b.top, t, b.height, col) : fillRect(b.right - o - t, b.top, t, b.height, col);
      if (st === 'double' && lw >= 3) { seg(0, lw / 3); seg(lw * 2 / 3, lw / 3); } else seg(0, lw);
    }
    const col = cssCol(cs.color) || '0 0 0', fs = parseFloat(cs.fontSize) || 16;
    if (el.localName === 'mfrac' && el.children.length >= 2 && el.getAttribute('linethickness') !== '0') { const n = el.children[0].getBoundingClientRect(), d = el.children[1].getBoundingClientRect(); fillRect(b.left + 1, (n.bottom + d.top) / 2 - fs * .03, b.width - 2, Math.max(.8, fs * .06), col); }
    if ((el.localName === 'msqrt' || el.localName === 'mroot') && el.children.length) { const inner = el.localName === 'mroot' ? el.children[0] : el; const ib = inner.getBoundingClientRect(), l = el.localName === 'mroot' ? ib.left - fs * .5 : b.left, top = b.top + 1;
      stroke([[l, b.top + b.height * .62], [l + fs * .12, b.top + b.height * .55], [l + fs * .3, b.bottom - 1], [l + fs * .5, top], [b.right, top]], col, Math.max(.8, fs * .06)); }
    for (const k of el.childNodes) { if (k.nodeType === 3) { if (k.data.trim()) text(k, el, cs); } else if (k.nodeType === 1) walk(k); }
  };
  walk(root);
}
function pdfBytes(pages, used, hand) {
  const FONTS = { F1: 'Times-Roman', F2: 'Times-Bold', F3: 'Times-Italic', F4: 'Times-BoldItalic', F5: 'Helvetica', F6: 'Helvetica-Bold', F7: 'Helvetica-Oblique', F8: 'Helvetica-BoldOblique', F9: 'Symbol', F10: 'ZapfDingbats' };
  const objs = [], fk = Object.keys(FONTS), base = 3 + fk.length, hn = base + 2 * pages.length, useH = !!(hand && used.has('FH'));
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  objs.push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${base + 2 * i} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  fk.forEach(k => objs.push(`<< /Type /Font /Subtype /Type1 /BaseFont /${FONTS[k]}${k === 'F9' || k === 'F10' ? '' : ' /Encoding /WinAnsiEncoding'} >>`));
  const fres = fk.map((k, i) => `/${k} ${3 + i} 0 R`).join(' ') + (useH ? ` /FH ${hn} 0 R` : '');
  pages.forEach((ops, i) => { objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << ${fres} >> >> /Contents ${base + 2 * i + 1} 0 R >>`); const cs = ops.join('\n'); objs.push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`); });
  if (useH) { // Type0 + CIDFontType2 (Identity), eingebettete TrueType-Schrift, ToUnicode für Suchen/Kopieren
    const k = 1000 / hand.upm, gl = [...hand.used].sort((a, b) => a - b), rev = new Map(); for (const [c, g] of hand.cmap) if (!rev.has(g)) rev.set(g, c);
    const W = gl.map(g => `${g} [${Math.round(hand.adv[g] * k)}]`).join(' '), hex = v => v.toString(16).toUpperCase().padStart(4, '0');
    const u16 = c => c > 0xFFFF ? hex(0xD800 + ((c - 0x10000) >> 10)) + hex(0xDC00 + ((c - 0x10000) & 0x3FF)) : hex(c);
    const bf = gl.filter(g => rev.has(g)), chunks = []; for (let i = 0; i < bf.length; i += 100) chunks.push(`${Math.min(100, bf.length - i)} beginbfchar\n${bf.slice(i, i + 100).map(g => `<${hex(g)}> <${u16(rev.get(g))}>`).join('\n')}\nendbfchar`);
    const tu = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${chunks.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
    const ff = hand.z || hand.bytes, toS = u => { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return t; };
    objs.push(`<< /Type /Font /Subtype /Type0 /BaseFont /Caveat /Encoding /Identity-H /DescendantFonts [${hn + 1} 0 R] /ToUnicode ${hn + 4} 0 R >>`);
    objs.push(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Caveat /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${hn + 2} 0 R /CIDToGIDMap /Identity /DW ${Math.round((hand.adv[0] || 500) * k)} /W [${W}] >>`);
    objs.push(`<< /Type /FontDescriptor /FontName /Caveat /Flags 32 /FontBBox [${hand.bbox.map(v => Math.round(v * k)).join(' ')}] /ItalicAngle 0 /Ascent ${Math.round(hand.asc * k)} /Descent ${Math.round(hand.desc * k)} /CapHeight ${Math.round(hand.cap * k)} /StemV 80 /FontFile2 ${hn + 3} 0 R >>`);
    objs.push(`<< /Length ${ff.length} /Length1 ${hand.bytes.length}${hand.z ? ' /Filter /FlateDecode' : ''} >>\nstream\n${toS(ff)}\nendstream`);
    objs.push(`<< /Length ${tu.length} >>\nstream\n${tu}\nendstream`);
  }
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info << /Producer (pathfinder Rechenweg) >> >>\nstartxref\n${xref}\n%%EOF`;
  const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u;
}
const pdfLatin = t => { let o = ''; for (const ch of String(t)) { const c = pdfChar(ch); if (c && c[0] === 'm') o += c[1].toString(16).padStart(2, '0'); } return '<' + o + '>'; };
/**
 * Rechenwege fürs Heft als A4-PDF.
 * o = { title, sub, items: [{ title, station, html (Aufgabenstellung), state (gespeicherter Rechenweg), solved }] } → Uint8Array
 */
export async function heftPdf(o = {}) {
  // o.hand: TrueType-Schrift (Uint8Array/ArrayBuffer) – Aufgabenstellung dann blau in Handschrift; ohne o.hand wie bisher
  HAND = null; if (o.hand) { try { const hi = ttfInfo(o.hand); if (typeof FontFace === 'function') { const ff = new FontFace('RWHand', hi.bytes.slice().buffer); await ff.load(); document.fonts.add(ff); } HAND = { ...hi, used: new Set(), z: await deflate(hi.bytes) }; } catch (e) { HAND = null; } }
  try { return await heftPdfIn(o); } finally { HAND = null; }
}
async function heftPdfIn(o) {
  if (!document.getElementById('pf-rw-css')) { const st = document.createElement('style'); st.id = 'pf-rw-css'; st.textContent = RW_CSS; document.head.appendChild(st); }
  const CW = PDF_PW - 2 * PDF_M, SANS = "'Times New Roman', Times, serif"; // Text wie in LaTeX-Papern (Serifen, passend zu den Formeln)
  const F = document.createElement('div'); F.className = 'rw-heft'; F.style.cssText = `position:absolute;left:-40000px;top:0;width:${CW}px;background:#fff;color:#111;font:15px/1.45 ${SANS};text-align:left`;
  const units = [], add = (html, keepPrev) => { const d = document.createElement('div'); d.innerHTML = html; F.appendChild(d); units.push({ el: d, keep: !!keepPrev }); return d; };
  const dateTxt = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  add(`<div style="font:700 25px ${SANS};color:#1f2233">Rechenwege</div><div style="font:15px ${SANS};color:#555;margin-top:2px">${esc(o.title || '')}${o.sub ? ' · ' + esc(o.sub) : ''} · ${esc(dateTxt)}</div><div style="border-bottom:1.5px solid #1f2233;margin-top:10px"></div>`);
  const items = o.items || []; let nr = 0;
  const rows = [];
  for (const it of items) {
    nr++; const S = it.state || {}, lines = Array.isArray(S.lines) ? S.lines : [];
    // Gegeben/Gesucht über dem Rechenweg: Wörter blau in Handschrift, Größen gesetzt wie Formeln (blau)
    const BL = '#1d4ed8', lbl = t => `<span style="${HAND ? `font:400 22px/1 RWHand, cursive;color:${BL}` : `font-weight:700;color:${BL}`};display:inline-block;min-width:${HAND ? 92 : 78}px">${t}</span>`, mth = h => `<span class="rw-eqn" style="font-size:18px;padding:0;overflow:visible;color:${BL}">${h}</span>`;
    const gg = []; if ((S.geg || []).length) gg.push(`<div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">${lbl('Gegeben:')} ${S.geg.map(g => mth(gegHtml(g))).join(`<span style="color:${BL}">;&nbsp;</span>`)}</div>`);
    if ((S.ges || []).length) gg.push(`<div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-top:2px">${lbl('Gesucht:')} ${S.ges.map(g => mth(symHtml(g.s)) + (g.u ? `<span style="color:${BL}">&nbsp;in&nbsp;</span>${mth(esc(g.u))}` : '')).join(`<span style="color:${BL}">,&nbsp;</span>`)}</div>`);
    const task = String(it.html || '').replace(/<img[^>]*>/gi, '').replace(/<(button|input|textarea|select)[^>]*>.*?<\/\1>/gis, '');
    const head = `<div style="margin-top:24px;font:700 17px ${SANS};color:#1f2233">Aufgabe ${nr}${it.title ? ': ' + esc(it.title) : ''}${it.station ? ` <span style="font-weight:400;color:#777;font-size:13px">· ${esc(it.station)}</span>` : ''}${it.solved ? '' : ` <span style="font-weight:600;color:#b45309;font-size:12px">· noch nicht gelöst</span>`}</div>`
      + (task.trim() ? `<div class="hx-task" style="margin-top:4px;${HAND ? 'color:#1d4ed8;font-family:RWHand, cursive;font-size:21px;line-height:1.3' : 'color:#333'}">${task}</div>` : '') + (gg.length ? `<div style="margin-top:8px">${gg.join('')}</div>` : '');
    // Zeilen
    const L = lines.map(Ln => { let eq = null, h = ''; try { const r = K.fromSrc(Ln.src); eq = r.eq || null; if (!eq) h = r.x ? K.toHtml(r.x, '', {}) : ''; } catch (e) { } return { Ln, eq, h }; });
    let resI = -1; for (let i = L.length - 1; i >= 0; i--) { if (L[i].Ln.st === 'falsch') continue; if (L[i].eq && K.resultOf(L[i].eq)) resI = i; break; }
    const rowHtml = (x, i) => {
      const ul = i === resI ? `border-bottom:3px double ${BL};padding-bottom:1px` : '', dec = (S.geg || []).some(g => g.u) || /\[/.test(x.Ln.src) || undefined;
      // Kommandostrich („| · Δt“) wie im Heft hinter die Zeile, auf die er angewendet wird – also die Zeile davor
      const own = x.Ln.note && !/^(Aufgabe|Ansatz)$/.test(x.Ln.note) && !/^\|/.test(x.Ln.note) ? x.Ln.note : '', nx = L[i + 1]?.Ln.note, cmd = nx && /^\|/.test(nx) ? nx : '', bad = x.Ln.st === 'falsch';
      const eqH = x.eq ? `<span class="hx-l" style="display:inline-block;text-align:right"><span style="display:inline-block;${ul}">${K.toHtml(x.eq.l, 'l', { dec })}</span></span><span style="display:inline-block;${ul}">&nbsp;=&nbsp;</span><span style="display:inline-block;${ul}">${K.toHtml(x.eq.r, 'r', { dec })}</span>` : `<span style="display:inline-block">${x.h || '?'}</span>`;
      return `<div class="hx-row" style="display:flex;align-items:center;gap:16px;min-height:34px;padding:2px 0"><span class="rw-eqn hx-eq" style="font-size:20px;display:inline-flex;align-items:center;overflow:visible;padding:0;flex:none;color:${BL}">${eqH}</span><span style="margin-left:auto;white-space:nowrap">${own ? `<span style="font:italic 13.5px ${SANS};color:#888">${esc(own)}</span>` : ''}${own && cmd ? '&ensp;' : ''}${cmd ? `<span style="font:16px ${SANS};color:${BL}">${esc(cmd)}</span>` : ''}${bad ? ` <span style="color:#b91c1c;font:italic 600 13.5px ${SANS}">falsch</span>` : ''}</span></div>`;
    };
    const lab = `<div style="margin-top:10px;font:700 11.5px ${SANS};letter-spacing:.08em;color:#777">RECHENWEG</div>`;
    const TR = (S.terms || []).map(T => `<div class="hx-row" style="padding:4px 0"><div class="rw-tchain" style="font-size:20px;color:${BL}">${termChainStatic(T)}</div></div>`);
    if (!L.length && TR.length) { const first = add(head + lab + TR[0]); for (let i = 1; i < TR.length; i++) add(TR[i], true); void first; continue; }
    if (!L.length) { add(head + lab + `<div style="font:italic 14px ${SANS};color:#888;padding:4px 0">Noch kein Rechenweg notiert.</div>`); continue; }
    const first = add(head + lab + rowHtml(L[0], 0)); const mine = [first];
    for (let i = 1; i < L.length; i++) mine.push(add(rowHtml(L[i], i), true));
    for (const t of TR) add(t, true);
    rows.push(mine);
  }
  document.body.appendChild(F);
  try {
    // „=“ untereinander ausrichten und zu breite Zeilen verkleinern
    for (const grp of rows) { const ls = grp.flatMap(u => [...u.querySelectorAll('.hx-l')]); const w = Math.max(0, ...ls.map(x => x.getBoundingClientRect().width)); if (w && w < CW * .55) ls.forEach(x => { x.style.width = Math.ceil(w) + 'px'; }); }
    F.querySelectorAll('.hx-eq').forEach(e => { const w = e.getBoundingClientRect().width, max = CW - 110; if (w > max) e.style.fontSize = Math.max(11, 20 * max / w) + 'px'; });
    // Seiten aufteilen: Einheiten bleiben ganz; eine Aufgabe beginnt nicht ganz unten
    const top0 = F.getBoundingClientRect().top, avail = PDF_PH - 2 * PDF_M - 20, pages = []; let cur = null;
    units.forEach((u, i) => { const r = u.el.getBoundingClientRect(), t = r.top - top0, bt = r.bottom - top0;
      if (!cur || bt - cur.start > avail) { cur = { start: t, units: [] }; pages.push(cur); } cur.units.push(u); });
    const F0 = F.getBoundingClientRect(), out = [], used = new Set(['F1']);
    pages.forEach((p, pi) => { const ops = []; for (const u of p.units) drawDom(u.el, F0.left - PDF_M, top0 + p.start - PDF_M, ops, used);
      const fy = pdfNum(30), col = '0.45 0.45 0.45 rg';
      ops.push(`BT ${col} /F1 8 Tf ${pdfNum(PDF_M * PDF_S)} ${fy} Td ${pdfLatin((o.title || '') + ' – Rechenwege')} Tj ET`);
      const pg = `Seite ${pi + 1} von ${pages.length}`; ops.push(`BT ${col} /F1 8 Tf ${pdfNum(595.28 - PDF_M * PDF_S - pg.length * 3.7)} ${fy} Td ${pdfLatin(pg)} Tj ET`);
      out.push(ops); });
    return pdfBytes(out, used, HAND);
  } finally { F.remove(); }
}
