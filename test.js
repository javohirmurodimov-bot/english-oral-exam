const { DATA, errs } = require('./build.js'), E = require('./src/engine.js');
const say = [...errs]; let bad = 0;
const dig = s => s.replace(/[.,!?:;“”"()]/g, ' ');           // nutqni tanishda tinish belgisi bo'lmaydi
for (const q of DATA.Q) { const r = E.evalEn({ t: 'q', id: q.id, k: q.k, kw: q.kw }, dig(q.a.join(' '))); const m = r.ideas.filter(x => !x.ok).map(x => x.label);
  if (m.length || r.score < 100 || r.traps.length) say.push(`Q${q.id} ${r.score} yo'q:[${m}] ${r.tips} ${r.traps}`); }
for (const w of DATA.W) { const r = E.evalEn({ t: 'w', id: w.id, k: w.k, kw: w.kw }, dig(w.d)); const m = r.ideas.filter(x => !x.ok).map(x => x.label);
  if (m.length || r.score < 98 || r.traps.length) say.push(`W${w.id} ${w.q} ${r.score} yo'q:[${m}] ${r.tips} ${r.traps}`); }
for (const x of DATA.X) { x.s.forEach((s, i) => { const r = E.evalUz([s], dig(s.u)); const m = r.sents[0].ideas.filter(k => !k.ok).map(k => k.label); if (m.length) say.push(`X${x.id}.${i} yo'q:[${m}]`); });
  const r = E.evalUz(x.s, dig(x.s.map(s => s.u).join(' '))); if (r.score < 97) say.push(`X${x.id} butun ${r.score} ` + r.sents.map(s => s.val.toFixed(2)));
  const rd = E.evalRead(x.s.map(s => s.e).join(' '), dig(x.s.map(s => s.e).join(' '))); if (rd.score < 99) say.push(`X${x.id} o'qish ${rd.score}`); }
// Aralash javoblar past ball olishi kerak
let hiQ = [], sum = 0, c = 0; for (const a of DATA.Q) for (const b of DATA.Q) if (a !== b) { const s = E.evalEn({ t: 'q', id: b.id, k: b.k, kw: b.kw }, dig(a.a.join(' '))).score; sum += s; c++; if (s >= 70) hiQ.push(`${a.id}->${b.id}:${s}`); }
let hiW = [], sw = 0, cw = 0; for (const a of DATA.W) for (const b of DATA.W) if (a !== b) { const s = E.evalEn({ t: 'w', id: b.id, k: b.k, kw: b.kw }, dig(a.d)).score; sw += s; cw++; if (s >= 70) hiW.push(`${a.q}->${b.q}:${s}`); }
let hiX = [], sx = 0, cx = 0; for (const a of DATA.X) for (const b of DATA.X) if (a !== b) { const s = E.evalUz(b.s, a.s.map(s => s.u).join(' ')).score; sx += s; cx++; if (s >= 40) hiX.push(`${a.id}->${b.id}:${s}`); }
console.log(say.join('\n') || 'Hamma namunaviy javoblar 100%');
console.log(`Begona javob o'rtachasi: Q ${(sum / c).toFixed(1)} (>=70: ${hiQ.length}/${c}) W ${(sw / cw).toFixed(1)} (>=70: ${hiW.length}/${cw}) X ${(sx / cx).toFixed(1)}`);
console.log(hiQ.slice(0, 40).join(' ')); console.log(hiW.slice(0, 60).join(' | ')); console.log(hiX.join(' '));
