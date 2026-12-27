/* Baholash sifatini o'lchash: node test/eval.js [dev|held|all] [-v] [-sN,NB,W,WB,CR,Q,QB,CQ,O,L,V,X,XF,CX,G]
   dev  – sozlashda ko'rilgan yarmi, held – ikkinchi yarmi. 2026-12-27 dagi birinchi held o'lchovi ko'rmasdan qilingan, keyin undagi xatolar ham
          tuzatildi: endi halol natija uchun yangi javoblar yozish kerak. N – keyin yozilgan javoblar (q3, w3, w4), q5 va w5 – yordamchi so'zsiz qisqa javoblar, q6 va w6 – kalitlarga qaramay yozilgan oddiy talaba javoblari (birinchi o'lchov: 100% va 97.8%)
          w14–w18 – kalitlarga sinonim qo'shishdan oldin yozilgan qisqa ta'riflar. Ko'rmasdan o'lchov (>=70, eski -> yangi): w15 173 -> 174 / 185,
          w16 146 -> 153 / 185, w17 162 -> 162 / 185, w18 73 -> 80 / 93; keyin undagi xatolar ham tuzatildi. w14_bad, w16_bad – yaqin iboralar bilan adashtirilgani
   -v   – yiqilgan misollarni ko'rsatadi, -s – faqat shu bo'limlar, RANGE=0-46 – faqat shu raqamlar */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..') + '/';
const split = process.argv[2] || 'dev', verbose = process.argv.includes('-v'), sec = (process.argv.find(a => /^-s/.test(a)) || '').slice(2).split(',').filter(Boolean);
const on = n => !sec.length || sec.includes(n);
const { DATA } = require(process.env.BUILD || R + 'build.js'), E = require(process.env.ENGINE || R + 'src/engine.js');
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim()).map(l => l.split('|'));
const inD = i => split === 'all' || (split === 'dev') === (i % 2 === 0);
const cols = (id, a, b) => split === 'all' ? [a, b] : [(split === 'dev') === (id % 2 === 0) ? a : b];
const q = (id, t) => E.evalEn({ ...DATA.Q[id], t: 'q' }, t), w = (id, t) => E.evalEn({ ...DATA.W[id], t: 'w' }, t);
const avg = L => L.length ? (L.reduce((a, b) => a + b.s, 0) / L.length).toFixed(1) : '-', pc = (L, f) => L.length ? (100 * L.filter(f).length / L.length).toFixed(1) + '%' : '-';
const rng = (process.env.RANGE || '').split('-').map(Number), inR = r => !process.env.RANGE || typeof r.id !== 'number' || (r.id >= rng[0] && r.id <= rng[1]);
const show = (n, L, f) => { if (verbose) L.filter(r => f(r) && inR(r)).forEach(r => console.log('   ', n, r.id, r.s, '|', r.t, '|', r.r && r.r.ideas ? 'yo‘q: ' + r.r.ideas.filter(z => !z.ok && !z.ex).map(z => z.label).join(', ') + (r.r.traps && r.r.traps.length ? ' TUZOQ' : '') + (r.r.other ? ' BOSHQA:' + r.r.other.q : '') + (r.r.list ? ' RO‘YXAT' : '') : '')); };
const out = (name, L, ...x) => console.log(`[${split}] ${name} (${L.length}): o'rtacha ${avg(L)}` + x.map(z => ', ' + z).join(''));
const ge = (L, n) => `>=${n}: ${pc(L, r => r.s >= n)}`;
const goodW = () => rd('w.txt').flatMap(([id, a, b]) => cols(+id, a, b).map(t => ({ id: +id, t })));
const goodQ = () => rd('q.txt').flatMap(([id, a, b]) => cols(+id, a, b).map(t => ({ id: +id, t })));
const S = {
  NB() { if (split === 'held') return; const L = [['q6_bad.txt', q], ['w6_bad.txt', w], ['w14_bad.txt', w], ['w16_bad.txt', w]].flatMap(([f, ev]) => rd(f).map(([id, t]) => { const r = ev(+id, t); return { id: +id, t, s: r.score, r }; })); out('Qo‘shimcha noto‘g‘ri javoblar', L, ge(L, 60)); show('NB', L, r => r.s >= 60);
    const base = new Map(rd('q6.txt').map(([id, t]) => [+id, t])), M = rd('q_not.txt').map(([id, t]) => { const r = q(+id, base.get(+id) + ' also ' + t); return { id: +id, t, s: r.warn.length + r.traps.length, r }; }); console.log(`"should not …" bilan aytilgan to'g'ri maslahatlarda behuda ogohlantirish: ${M.filter(r => r.s).length} / ${M.length}`); show('NOT', M, r => r.s); },
  N() { const L = [['q3.txt', q], ['w3.txt', w], ['w4.txt', w], ['w5.txt', w], ['q5.txt', q], ['q6.txt', q], ['w6.txt', w], ['q7.txt', q], ['w7.txt', w], ['w8.txt', w], ['w9.txt', w], ['w10.txt', w], ['q11.txt', q], ['q12.txt', q], ['q13.txt', q], ['w11.txt', w], ['w12.txt', w], ['w13.txt', w], ['w14.txt', w], ['w15.txt', w], ['w16.txt', w], ['w17.txt', w], ['w18.txt', w]].flatMap(([f, ev]) => rd(f).map(([id, t]) => { const r = ev(+id, t); return { id: +id, t, s: r.score, r }; })); if (split !== 'held') { out('Qo‘shimcha to‘g‘ri javoblar', L, ge(L, 70), ge(L, 90)); show('N', L, r => r.s < 70); } },
  W() { const L = goodW().map(x => { const r = w(x.id, x.t); return { ...x, s: r.score, r }; }); out('Ibora, to‘g‘ri javob', L, ge(L, 70), ge(L, 90)); show('W', L, r => r.s < 70); },
  WB() { const L = rd('w_bad.txt').flatMap(([id, a, b]) => cols(+id, a, b).map(t => { const r = w(+id, t); return { id: +id, t, s: r.score, r }; })); out('Ibora, noto‘g‘ri javob', L, ge(L, 60) + ' (adashib o‘tkazgan)', ge(L, 70)); show('WB', L, r => r.s >= 60); },
  CR() { const L = goodW().flatMap(a => DATA.W.filter(b => b.id !== a.id).map(b => ({ id: DATA.W[a.id].q + ' -> ' + b.q, s: w(b.id, a.t).score, t: a.t }))); out('Ibora, begona javob', L, ge(L, 60), ge(L, 70) + ` (${L.filter(r => r.s >= 70).length} ta)`); show('CR', L, r => r.s >= 70); },
  Q() { const L = goodQ().map(x => { const r = q(x.id, x.t); return { ...x, s: r.score, r }; }); out('Savol, to‘g‘ri javob', L, ge(L, 70), ge(L, 90)); show('Q', L, r => r.s < 70); },
  QB() {
    const L = rd('q_bad.txt').map((l, i) => [i, ...l]).filter(l => inD(l[0])).map(([, id, k, t]) => { const r = q(+id, t); return { id: +id, k, t, s: r.score, r }; }), P = L.filter(r => r.k === 'part'), Z = L.filter(r => r.k === 'wrong');
    out('Savol, chala javob', P, '0 ball: ' + pc(P, r => r.s < 8), ge(P, 60)); show('P', P, r => r.s >= 60 || r.s < 8); out('Savol, xato/begona', Z, ge(Z, 45)); show('Z', Z, r => r.s >= 45);
  },
  CQ() { const L = goodQ().flatMap(a => DATA.Q.filter(b => b.id !== a.id).map(b => ({ id: a.id + ' -> ' + b.id, s: q(b.id, a.t).score, t: a.t }))); out('Savol, boshqa savolga javob', L, ge(L, 60), ge(L, 70) + ` (${L.filter(r => r.s >= 70).length} ta)`); show('CQ', L, r => r.s >= 70); },
  O() {
    const list = (x, f) => { const t = x.k.filter((k, i) => x.f[i] !== '+').map(k => E.label(k[0]).split(' ').filter(z => !/^(the|a|an|of|to|and|or|in|for|with|is|are|that|its|by|on|at|from)$/.test(z)).join(' ')).join(' '); return { id: x.id, t, s: f(x.id, t).score }; };
    const sq = DATA.Q.map(x => list(x, q)), sw = DATA.W.map(x => list(x, w));
    const eq = DATA.Q.map(x => ({ id: x.id, t: x.q, s: q(x.id, (x.q + ' ').repeat(3)).score })), ew = DATA.W.map(x => ({ id: x.id, t: x.q, s: w(x.id, (x.q + ' is ' + x.q + ' ').repeat(2)).score }));
    const rp = DATA.Q.map(x => ({ id: x.id, t: x.a[0], s: q(x.id, (x.a[0] + ' ').repeat(4).replace(/[.,]/g, '')).score }));
    console.log(`Quruq kalit so'zlar: savol ${avg(sq)}, ibora ${avg(sw)} | savolni takrorlash: ${avg(eq)}, ${ge(eq, 30)} | iborani takrorlash: ${avg(ew)}, ${ge(ew, 30)} | bitta gapni 4 marta: ${avg(rp)}`);
    show('EQ', eq, r => r.s >= 30); show('EW', ew, r => r.s >= 30); show('SQ', sq, r => r.s >= 60); show('SW', sw, r => r.s >= 60);
  },
  L() { // gap tuzmasdan sanalgan kalit so'zlar: 55 dan oshmasligi kerak (q7_list, w7_list – kalitlarga qaramay yozilgan; LAB – saytdagi kalit iboralar)
    if (split === 'held') return; const lab = (x, f) => { const t = x.k.filter((k, i) => x.f[i] !== '+').map(k => E.label(k[0])).join(', '); return { id: x.id, t, s: f(x.id, t).score }; };
    [['Savol, ro‘yxat', 'q7_list.txt', q], ['Savol, ro‘yxat 2', 'q11_list.txt', q], ['Ibora, ro‘yxat', 'w7_list.txt', w], ['Ibora, ro‘yxat 2', 'w8_list.txt', w], ['Ibora, ro‘yxat 3', 'w9_list.txt', w], ['Ibora, ro‘yxat 4', 'w10_list.txt', w], ['Ibora, ro‘yxat 5', 'w11_list.txt', w], ['Ibora, ro‘yxat 6', 'w14_list.txt', w], ['Ibora, bog‘lovchisiz so‘zlar', 'w5_list.txt', w]].forEach(([n, f, ev]) => { const L = rd(f).map(([id, t]) => { const r = ev(+id, t); return { id: +id, t, s: r.score, r }; }); out(n, L, ge(L, 60)); show('L', L, r => r.s >= 60); });
    { const L = [...rd('w6.txt'), ...rd('w4.txt')].filter(([, t]) => t.split(' ').length > 4).map(([id, t]) => { const x = t.split(' '), k = (+id * 7) % x.length; x.splice(k, 0, x[k]); const r = w(+id, x.join(' ')); return { id: +id, t: x.join(' '), s: r.score, r }; }); console.log(`Bitta so'z ikki marta aytilgan to'g'ri ta'rif, ro'yxat deb topilgani: ${L.filter(r => r.r.list).length} / ${L.length}`); }
    { const L = rd('enum.txt').map(([t, id, x]) => { const r = (t === 'q' ? q : w)(+id, x); return { id: t + id, t: x, s: r.score, r }; }); console.log(`Sanab berilgan to'g'ri gap, ro'yxat deb topilgani: ${L.filter(r => r.r.list).length} / ${L.length}`); }
    { // saytdagi kalit iboralar boshqacha tartibda, yarmi yoki har 12-so'zi noto'g'ri eshitilgan holda o'qib berilganda
      const K = DATA.Q.map(x => [x.id, x.k.filter((k, i) => x.f[i] !== '+').map(k => E.label(k[0])).join(', ').split(', ')]), T = { teskari: L => L.slice().reverse().join(' '), yarmi: L => L.filter((_, i) => i % 2 === 0).join(' '), 'har 12-so‘z xato': L => L.join(' ').split(' ').map((y, i) => i % 12 === 7 ? 'hello' : y).join(' ') };
      console.log('Savol, saytdagi iboralar >=60: ' + Object.entries(T).map(([n, f]) => `${n} ${K.filter(([id, L]) => q(id, f(L)).score >= 60).length}`).join(', ') + ` / ${K.length}`); }
    [['Savol, saytdagi kalit iboralar', DATA.Q, q], ['Ibora, saytdagi kalit iboralar', DATA.W, w]].forEach(([n, D, ev]) => { const L = D.map(x => lab(x, ev)); out(n, L, ge(L, 60)); show('LAB', L, r => r.s >= 60); }); },
  V() { // hamma savolga yaraydigan umumiy gaplar
    const T = rd('vague.txt').map(l => l[0]), f = (B, g) => T.flatMap(t => B.map(x => ({ id: x.q, t: t.slice(0, 40), s: g(x.id, t).score }))), A = f(DATA.Q, q), B = f(DATA.W, w); out('Umumiy gaplar, savolga', A, ge(A, 60), ge(A, 70)); out('Umumiy gaplar, iboraga', B, ge(B, 60), ge(B, 70)); show('V', A, r => r.s >= 70); show('VW', B, r => r.s >= 60); },
  X() { const L = xs(); out('Tarjima, to‘g‘ri gap', L, 'to‘liq deb topgani: ' + pc(L, r => r.st === 'ok'), 'rad etgani: ' + pc(L, r => r.st === 'no'), 'behuda “teskari” degani: ' + L.filter(r => r.fl).length); show('X', L, r => r.st !== 'ok'); },
  XF() { // namunaviy tarjimaning oxirgi fe'li teskarisiga aylantiriladi: "o'sadi" -> "o'smaydi"
    const inv = u => { const t = u.replace(/[.]+$/, ''), z = [[/maydi$/, 'adi'], [/mas edi$/, 'ar edi'], [/ mumkin$/, ' mumkin emas'], [/ kerak$/, ' kerak emas'], [/ bor$/, ' yo‘q'], [/laydi$/, 'lamaydi'], [/iydi$/, 'imaydi'], [/adi$/, 'maydi'], [/ydi$/, 'maydi'], [/moqda$/, 'mayapti'], [/di$/, 'madi']].find(r => r[0].test(t)); return z && t.replace(z[0], z[1]); };
    const all = DATA.X.flatMap(x => x.s), L = all.map(s => [s, inv(s.u)]).filter(z => z[1]), hit = L.filter(([s, t]) => E.evalUz([s], t).sents[0].flip).length, fa = all.filter(s => E.evalUz([s], s.u).sents[0].flip).length + DATA.X.reduce((a, x) => a + E.evalUz(x.s, x.s.map(s => s.u).join(' ')).sents.filter(s => s.flip).length, 0);
    console.log(`Tarjima, fe'li teskari aytilgan gap: sezdi ${hit} / ${L.length}, namunaviy tarjimada behuda ${fa} / ${2 * all.length}`); },
  CX() { const L = xs().flatMap(a => DATA.X.flatMap(x => x.s.map((s, j) => (x.id === a.a && j === a.b) || s.k.length <= 2 ? null : { id: a.id + ' -> ' + x.id + '.' + j, s: E.evalUz([s], a.t).score, t: a.t }).filter(Boolean))); out('Tarjima, begona gap', L, ge(L, 70) + ` (${L.filter(r => r.s >= 70).length} ta)`); show('CX', L, r => r.s >= 70); },
  G() {
    const fx = e => e.map(z => (z.from || '') + ' → ' + (z.to || z.msg)).join(' ; '), low = s => s.toLowerCase().replace(/[‘’]/g, "'");
    const L = rd('g.txt').map((l, i) => [i, ...l]).filter(l => inD(l[0])).map(([, t, fix]) => { const e = E.grammar(t); return { t, fix, s: e.length, e, hit: e.some(z => z.to && low(z.to).includes(low(fix))) }; });
    console.log(`[${split}] Grammatika, xato gap (${L.length}): topildi ${pc(L, r => r.s > 0)}, to'g'ri tuzatdi ${pc(L, r => r.hit)}`); if (verbose) L.filter(r => !r.hit).forEach(r => console.log('    G', r.t, '=>', r.fix, '|', fx(r.e)));
    const K = rd('g_ok.txt').map((l, i) => [i, ...l]).filter(l => inD(l[0])).map(([, t]) => ({ t, e: E.grammar(t) }));
    console.log(`[${split}] Grammatika, to'g'ri gap (${K.length}): behuda ayblagan ${pc(K, r => r.e.length > 0)}`); if (verbose) K.filter(r => r.e.length).forEach(r => console.log('    K', r.t, '|', fx(r.e)));
    // To'g'ri inglizcha matnlarda (darslik uslubidagi 1000 ga yaqin gap) behuda ogohlantirish
    const T = [...DATA.Q.flatMap(x => x.a), ...DATA.W.flatMap(x => [x.d, x.x]), ...DATA.X.flatMap(x => x.s.map(s => s.e))].map(t => ({ t, e: E.grammar(t) })), F = T.filter(r => r.e.length);
    console.log(`Darslik gaplarida behuda ogohlantirish: ${F.length} / ${T.length}`); if (verbose) F.forEach(r => console.log('    FP', r.t, '|', fx(r.e)));
    // Ovozdan kelgan matnda tinish belgisi bo'lmaydi: butun javob va matnlar bitta oqim bo'lib tekshiriladi
    const dig = t => t.replace(/[.,!?:;“”"()–]/g, ' '), U = [...DATA.Q.map(x => x.a.join(' ')), ...DATA.W.flatMap(x => [x.d, x.d + ' ' + x.x]), ...DATA.X.map(x => x.s.map(s => s.e).join(' ')), ...DATA.Q.slice(1).map((x, i) => x.a.slice(0, 2).join(' ') + ' ' + DATA.Q[i].a.slice(-2).join(' '))].map(t => ({ t: dig(t), e: E.grammar(dig(t)) }));
    console.log(`Tinish belgisiz to'g'ri matnlar: ${U.reduce((a, r) => a + r.e.length, 0)} ta behuda ogohlantirish, ${U.length} matn, ${U.reduce((a, r) => a + r.t.split(/\s+/).length, 0)} so'z`); if (verbose) U.filter(r => r.e.length).forEach(r => console.log('    FU', r.t.slice(0, 60), '|', fx(r.e)));
    // Talaba uslubidagi to'g'ri javoblar (q.txt, w.txt) – ularda ham xato topilmasligi kerak
    const A = [...goodQ(), ...goodW()].map(x => ({ ...x, e: E.grammar(x.t) })), B = A.filter(r => r.e.length);
    console.log(`[${split}] Talaba uslubidagi to'g'ri javoblarda ogohlantirish: ${B.length} / ${A.length}`); if (verbose) B.forEach(r => console.log('    A', r.id, r.t, '|', fx(r.e)));
  }
};
function xs() { return rd('x.txt').map((l, i) => [i, ...l]).filter(l => inD(l[0])).map(([, k, t]) => { const [a, b] = k.split('.').map(Number), r = E.evalUz([DATA.X[a].s[b]], t); return { id: k, a, b, t, s: r.score, st: r.sents[0].state, fl: !!r.sents[0].flip, r: { ideas: r.sents[0].ideas } }; }); }
Object.keys(S).forEach(n => { if (on(n)) S[n](); });
