/* Kalitlarda yordamchi so'z tushib qolib, ma'nosi o'zgargan variantlarni ko'rsatadi: node test/lint.js w|q [0-184] */
const { DATA } = require('../build.js'), E = require('../src/engine.js');
const L = process.argv[2] === 'q' ? DATA.Q : DATA.W, [a, b] = (process.argv[3] || '0-999').split('-').map(Number);
L.filter(x => x.id >= a && x.id <= b).forEach(x => {
  const f = (alts, i) => alts.filter(s => s[0] !== '{' && /[\s>]/.test(s)).map(s => [s, E.kept(s)]).filter(([, k]) => k.dropped).map(([s, k]) => s + '→' + k.left);
  const o = x.k.map(f).flat(), c = (x.c || []).map(z => f(z[2])).flat();
  if (o.length || c.length) console.log(x.id + '|' + o.join(', ') + (c.length ? ' ## ' + c.join(', ') : ''));
});
