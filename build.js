// node build.js  -> docs/index.html
const fs = require('fs'), P = __dirname + '/';
const rd = f => fs.readFileSync(P + f, 'utf8').replace(/\r/g, '');
const uz = s => s.replace(/"([^"]*)"/g, '“$1”').replace(/([oOgG])'/g, '$1‘').replace(/'/g, '’').trim();
const en = s => s.replace(/'/g, '’').replace(/"([^"]*)"/g, '“$1”').trim();
const keys = s => s.split(';').map(g => g.split('/').map(x => x.trim()).filter(Boolean)).filter(g => g.length);
const raw = JSON.parse(rd('data/raw.json')), errs = [];
const QF = { 2: 'What difficulties can exporters face?', 10: 'What is an exchange rate?', 12: 'How can exchange rate fluctuations affect international companies?', 45: 'Why do entrepreneurs choose franchising instead of a start-up?', 54: 'Is collective decision-making always more effective than individual decision-making?' };
const WF = { 118: 'Brand awareness' };
const Q = [];
for (const b of (rd('data/q1.txt') + '\n' + rd('data/q2.txt')).split(/^@/m).slice(1)) {
  const L = b.split('\n'), id = +L[0], g = c => (L.find(l => l.startsWith(c + ' ')) || '').slice(2);
  const a = g('A').split('|').map(en), t = g('T').split('|').map(uz), k = keys(g('K'));
  if (a.length !== t.length) errs.push(`Q${id}: gaplar soni ${a.length}/${t.length}`);
  if (!g('S') || !g('U') || k.length < 4) errs.push(`Q${id}: to'liq emas`);
  Q.push({ id, q: en(QF[id] || raw.q[id]), o: QF[id] ? en(raw.q[id]) : undefined, u: uz(g('U')), a, t, k, s: uz(g('S')) });
}
const W = [];
for (const l of (rd('data/t1.txt') + '\n' + rd('data/t2.txt')).split('\n').filter(x => x.trim())) {
  const p = l.split('|'); if (p.length !== 6) { errs.push('Ibora ustunlari: ' + p.length + ' ' + l.slice(0, 50)); continue; }
  const [d, ex] = p[2].split('~'), [ud, ux] = p[3].split('~'), id = +p[0];
  if (!ex || !ux) errs.push('Misol yo‘q ' + id);
  W.push({ id, q: en(WF[id] || raw.t[id]), u: uz(p[1]), d: en(d), x: en(ex || ''), ud: uz(ud), ux: uz(ux || ''), k: keys(p[4]), s: uz(p[5]) });
}
const T0 = ['Economy is a science and system of activities that studies how people create, distribute, exchange, and consume resources and wealth.', 'Simply put, the economy determines how money, goods, and services circulate in society, and how limited resources (money, time, raw materials) are utilized.', 'Main Types of Economy.', 'Market Economy: Prices, production, and distribution are regulated through supply and demand based on free-market principles.', 'Command Economy: All economic decisions and resource allocations are determined by the state or central government.', 'Mixed Economy: A system combining market freedom with state control or social guarantees (most modern countries operate under this system).', 'Main Branches.', 'Microeconomics: Studies the decisions of individual consumers, households, and firms, as well as their interactions in the market.', 'Macroeconomics: Analyzes economy-wide or global phenomena (inflation, unemployment, Gross Domestic Product - GDP, economic growth, and tax policy).'];
const X = [];
rd('data/x.txt').split(/^## /m).slice(1).forEach((b, id) => {
  const L = b.split('\n').filter(x => x.trim()), [ids, te, tu] = L[0].split(' | ');
  let S = ids.trim() === '0' ? T0 : ids.split(',').flatMap(i => raw.x[+i]);
  S = S.map(s => s.replace(/^-?AT CHICAGO-BASED EISENHART GAME /, 'AT CHICAGO-BASED EISENHART GAMES. ').replace(/^Next\. the/, 'Next, the')
    .replace(/^These rules are 'Like.*?rules! /, 'These rules are ').replace(/\s+([,.])/g, '$1').trim()).map(s => /[.!?)]$/.test(s) ? s : s + '.');
  const U = L.slice(1).map(l => l.split('||'));
  if (S.length !== U.length) errs.push(`Matn ${id + 1}: inglizcha ${S.length}, o‘zbekcha ${U.length}`);
  X.push({ id, q: te.trim(), u: uz(tu), s: S.map((e, i) => ({ e: en(e), u: uz((U[i] || [''])[0]), k: keys((U[i] || ['', ''])[1] || '').map(g => g.map(uz)) })) });
});
if (Q.length !== 95 || W.length !== 185 || X.length !== 15) errs.push(`Soni: ${Q.length} ${W.length} ${X.length}`);
Q.forEach((q, i) => q.id !== i && errs.push('Q tartib ' + i)); W.forEach((q, i) => q.id !== i && errs.push('W tartib ' + i));
// Kalit vazni: boshqa javoblarda ham ko'p uchraydigan umumiy so'z kamroq ball beradi
const E0 = require('./src/engine.js');
const weigh = (L, txt) => { const T = L.map(i => E0.tokensEn(txt(i)).toks);
  L.forEach((it, n) => { it.kw = it.k.map(alts => { let c = 0; T.forEach((t, m) => { if (m !== n && alts.some(a => E0.findEn(a, t))) c++; });
    const f = (c + 0.5) / L.length; return +Math.min(3, Math.max(0.35, -Math.log(f) * 0.75)).toFixed(2); }); }); };
weigh(Q, q => q.a.join(' ')); weigh(W, w => w.d);
const DATA = { Q, W, X };
if (require.main === module) {
  if (errs.length) { console.log(errs.join('\n')); process.exitCode = 1; }
  const eng = rd('src/engine.js').replace(/if \(typeof module.*\n?$/, '');
  if (fs.existsSync(P + 'src/app.js')) {
    const vo = rd('src/voice.js').replace(/if \(typeof module.*\n?$/, '');
    const js = `const DATA=${JSON.stringify(DATA).replace(/</g, '\\u003c')};\n${eng}\n${vo}\n${rd('src/ui.js')}\n${rd('src/app.js')}`;
    const html = rd('src/template.html').replace('/*CSS*/', () => rd('src/style.css')).replace('/*JS*/', () => js);
    fs.writeFileSync(P + 'docs/index.html', html); console.log('docs/index.html', (html.length / 1024 | 0) + ' KB');
  }
}
module.exports = { DATA, errs };
