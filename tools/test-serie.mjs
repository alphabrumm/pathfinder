// Serien-Auftrag und Zerlegen der Teilantworten: node tools/test-serie.mjs
const S=await import('../core/pfserie.js'); const T=await import('../core/pftext.js');
import assert from 'assert';
const env={palettes:[{n:'Blau'},{n:'Grün'}],plugins:[],figures:{},appName:'probe'};
const lz=(i,art)=>({id:'bqx'+i,kind:'lz',nr:i,art,t:'Thema '+i,min:90,z:'Ziel',k:'Kern',a:'A'});
const o={fach:'Physik',jg:9,lbTitel:'1.1 Mechanische Energie',lehrplan:'LehrplanPLUS Physik 9',inhalte:['x'],kompetenzen:['y'],kbereiche:['Bewerten'],std:15,faden:['1. a','2. b'],teile:[lz(1,'lernpfad'),lz(2,'challenge'),lz(3,'lernpfad'),lz(4,'challenge'),lz(5,'lernpfad'),lz(6,'challenge'),{id:'bpr1',kind:'pr',art:'Kurzarbeit',min:30,stoff:['a'],lb:['k']}],presiFmt:'16:9'};
const p=S.serienPrompt(o,env); console.log('7 Teile',p.length,p.split(/\s+/).length);
for(const t of [[o.teile[0]],[o.teile[1]],[o.teile[6]]]) console.log('1 Teil',S.serienPrompt({...o,teile:t},env).length);
assert(!/undefined|\[object/.test(p));
const F='````';
const a=S.splitSerie(`Hier:\n${F}text\n=== LERNZEIT bqx1 ===\n# A\n\`\`\`java\nx\n\`\`\`\n=== CHALLENGE ===\n# C\n=== PRESI ===\n<!DOCTYPE html><html></html>\n=== ENDE bqx1 ===\n${F}\nWeiter?\n**=== LERNZEIT BQX2 ===**\n${F}text\n# B\n${F}\n=== ENDE bqx2 ===\n=== PRÜFUNG bpr1 ===\n# P abgeschn`);
assert.equal(a.length,3); assert(a[0].ganz&&a[1].ganz&&!a[2].ganz); assert.equal(a[1].text,'# B'); const e=T.splitExtras(a[0].text); assert(e.presi&&e.challenge==='# C'&&/java/.test(e.main));
const b=S.splitSerie('=== LERNZEIT ab1 ===\n# gut\n=== ENDE ab1 ===\n=== LERNZEIT ab1 ===\n# halb'); assert.equal(b[0].text,'# gut');
console.log('✓ Serie');
