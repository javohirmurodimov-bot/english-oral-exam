/* Baholash mexanizmi: brauzerda ham, node testida ham ishlaydi */
const Engine = (() => {
  const LX = typeof Lex !== 'undefined' ? Lex : require('./lex.js'), GR = typeof Gram !== 'undefined' ? Gram : require('./gram.js');
  const apos = s => s.replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4\u2032]/g, "'");
  const IRR = {man:'person',woman:'person',somebody:'someone',sold:'sell',bought:'buy',paid:'pay',made:'make',kept:'keep',lost:'lose',loss:'lose',losses:'lose',gave:'give',given:'give',grew:'grow',grown:'grow',growth:'grow',took:'take',taken:'take',got:'get',gotten:'get',sent:'send',spent:'spend',left:'leave',chose:'choose',chosen:'choose',brought:'bring',thought:'think',knew:'know',known:'know',held:'hold',met:'meet',said:'say',told:'tell',went:'go',gone:'go',wrote:'write',written:'write',spoke:'speak',spoken:'speak',fell:'fall',fallen:'fall',rose:'rise',risen:'rise',became:'become',ran:'run',running:'run',saw:'see',seen:'see',led:'lead',built:'build',men:'person',women:'person',businessmen:'businessman',businesswomen:'businesswoman',people:'people',children:'child',better:'better',centre:'center',programme:'program',programmes:'program',licence:'license',licences:'license',goods:'goods',customs:'customs',less:'less',business:'business',various:'various',analysis:'analyse',analyses:'analyse',lorries:'truck',lorry:'truck',apartment:'flat',apartments:'flat',
    used:'use',using:'use',owed:'owe',owing:'owe',goes:'go',does:'do',did:'do',done:'do',doing:'do',has:'have',had:'have',having:'have',began:'begin',begun:'begin',broke:'break',broken:'break',taught:'teach',felt:'feel',heard:'hear',won:'win',understood:'understand',lent:'lend',dealt:'deal',wore:'wear',worn:'wear',shown:'show',hid:'hide',hidden:'hide',forgot:'forget',forgotten:'forget',stole:'steal',stolen:'steal',meant:'mean',came:'come',lives:'life',threw:'throw',thrown:'throw',drew:'draw',drawn:'draw',drove:'drive',driven:'drive',stood:'stand',withdrew:'withdraw',withdrawn:'withdraw',sought:'seek',caught:'catch',ate:'eat',eaten:'eat',slept:'sleep',tried:'try',tries:'try',supplies:'supply',supplied:'supply',supplying:'supply'};
  // qiyosiy darajalar: cheaper, cheapest -> cheap
  'cheap high low large great small fast quick easy hard strong weak old new rich poor long short safe clean clear young happy busy healthy simple smart tall wide deep dark light fair kind nice rude loud slow bright calm cool lazy tough large fresh'
    .split(' ').forEach(b => { const s = /y$/.test(b) ? b.slice(0, -1) + 'i' : b.replace(/e$/, ''); IRR[s + 'er'] = b; IRR[s + 'est'] = b; });
  IRR.bigger = IRR.biggest = 'big';
  // umumiy qoida to'g'ri ajratolmaydigan shakllar: controlled, agreed, lowers, added (ad = reklama bilan chalkashmasin)
  Object.entries({ low: 'lowers lowering lowered', control: 'controlling controlled', agree: 'agreed agreeing', disagree: 'disagreed disagreeing', travel: 'travelling travelled traveling traveled', cancel: 'cancelling cancelled canceling canceled',
    label: 'labelling labelled', guarantee: 'guaranteed guaranteeing', fight: 'fought', notez: 'noted noting', succeed: 'succeeded succeeding succeeds', speed: 'speeding speeded sped', add: 'added adding', go: 'going', exceed: 'exceeded exceeding exceeds',
    proceed: 'proceeded proceeding proceeds', fulfil: 'fulfill fulfilled fulfilling fulfills', quarrel: 'quarrelling quarrelled', model: 'modelling modelled', signal: 'signalling signalled' }).forEach(([k, v]) => v.split(' ').forEach(x => { IRR[x] = k; }));
  // o'zagi boshqa so'z bilan bir xil chiqib qoladiganlar: note/not, news/new, plane/plan, care/car, interesting/interest, here/her, known/know, friendly/friend, likely/like
  Object.assign(IRR, { note: 'notez', notes: 'notez', news: 'newz', plane: 'airplane', planes: 'airplane', care: 'carez', cares: 'carez', caring: 'carez', interesting: 'interestingz', here: 'herez', known: 'known', friendly: 'friendlyz', likely: 'likelyz', lately: 'latelyz', hardly: 'hardlyz', nearly: 'nearlyz' });
  const DIG = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', '1st': 'first', '2nd': 'second', '3rd': 'third' };
  const cache = new Map();
  function stem(w) {
    if (cache.has(w)) return cache.get(w);
    let s = IRR[w] || w;
    if (s !== 'goods' && s !== 'customs' && s !== 'business' && s !== 'various' && s !== 'less') {
      s = s.replace(/(behavi|col|lab|fav|hum|hon|neighb)our/, '$1or')
           .replace(/(organ|real|special|recogn|minim|maxim|emphas|apolog|summar|critic|priorit|util|social|modern|liberal)is/, '$1iz');
      if (/ied$|ies$/.test(s) && s.length > 4) s = s.slice(0, -3) + 'y';
      else if (/(ss|x|z|ch|sh)es$/.test(s)) s = s.slice(0, -2);
      else if (/[^sui]s$/.test(s) && s.length > 3) s = s.slice(0, -1);
      if (/ily$/.test(s) && s.length > 5) s = s.slice(0, -3) + 'y';                                   // easily -> easy
      else if (/ly$/.test(s) && s.length > 5) s = s.slice(0, -2);
      const m = s.match(/^(.*[aeiouy].*?)(ing|ed)$/);
      if (m && m[1].length >= 3) { s = m[1]; if (/([^aeiouls])\1$/.test(s)) s = s.slice(0, -1); }
      if (s.length > 3) s = s.replace(/e$/, '');
    }
    cache.set(w, s); return s;
  }
  const STOP = new Set('the a an of to for in on at is are be been was were by with and or that this it its their his her your our my they you we i he she from as so very can will would which who when if'.split(' '));
  function expand(s) {
    return apos(s.toLowerCase()).replace(/\b(do|does|did|is|are|was|were|has|have|had|should|could|would|must|need|ca|wo)nt\b/g, "$1n't").replace(/\b(that|there|he|she|what)s\b(?= (?:a|an|the|not|very|why|when|how|good|important)\b)/g, "$1's").replace(/\bcan't\b|\bcan not\b/g, 'cannot').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
      .replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/\bi'm\b/g, 'i am').replace(/'d\b/g, ' would')
      .replace(/\b(it|he|she|that|there|what|who|let)'s\b/g, '$1 is').replace(/%/g, ' percent').replace(/\$/g, ' dollar ').replace(/&/g, ' and ')
      .replace(/\bper cent\b/g, 'percent').replace(/(\w)'s?\b/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function lev1(a, b) {
    if (a === b) return true; const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return true;   // ikki harf o'rni almashgan
    let x = la - 1, y = lb - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
    return x - i <= 0 && y - i <= 0;
  }
  const push = (M, k, v) => { const a = M.get(k); if (!a) M.set(k, [v]); else if (!a.includes(v)) a.push(v); };
  const NE = new Set(), CLS = new Map(), SETS = {}, ALIAS = {};
  LX.NEQ.forEach(([a, b]) => { NE.add(stem(a) + '|' + stem(b)); NE.add(stem(b) + '|' + stem(a)); });
  [...LX.SYN, ...LX.DER].forEach((ws, i) => ws.forEach(w => push(CLS, stem(w), i)));
  Object.keys(LX.SET).forEach(k => { SETS[k] = new Set(LX.SET[k].split(' ').map(stem)); });
  [LX.ASR, LX.AGT].forEach(O => Object.keys(O).forEach(k => { ALIAS[k] = stem(O[k]); }));
  const near = (a, b) => Math.min(a.length, b.length) >= 6 && lev1(a, b) && !NE.has(a + '|' + b);
  const eq = (a, b) => a === b || near(a, b);
  const NEG = new Set('not no never cannot without nobody none nothing nor neither'.split(' '));

  /* matn -> [{s: o'zak, r: so'zning o'zi, w: asl so'z indeksi, c: sinonim guruhlari, a: nutqni tanish xatosi bo'lsa asl so'z}] */
  function tok(r, w) {
    const s = stem(r), a = ALIAS[r], c = CLS.get(s) || null;
    return { s, r, w, a, c: a && CLS.get(a) ? [...(c || []), ...CLS.get(a)] : c };
  }
  function tokensEn(text) {
    const words = text.trim().split(/\s+/).filter(Boolean), out = [];
    words.forEach((w, wi) => expand(w).split(' ').forEach(t => { t = DIG[t] || t; if (t) out.push(tok(t, wi)); }));
    for (let i = 0; i < out.length - 1; i++) if (out[i].r === 'per' && out[i + 1].r === 'cent') { out[i] = tok('percent', out[i].w); out.splice(i + 1, 1); }
    for (let i = 0; i < out.length - 1; i++) if (out[i].r === 'can' && out[i + 1].r === 'not') { out[i] = tok('cannot', out[i].w); out.splice(i + 1, 1); }
    return { words, toks: out };
  }

  /* Kalit yozuvi: "buy more" – so'zlar yaqin atrofda, tartibi erkin; "buy>more>sell" – shu tartibda (orasida boshqa so'zlar bo'lishi mumkin);
     "revenue>^profit>left" – orasida "profit" bo'lmasligi kerak; "^less>stress" – oldidagi uch so'z ichida "less" bo'lmasligi kerak; "on_time" – aynan ketma-ket; "=employer" – sinonimsiz; "~owns" – aynan shu shaklda; "*more" – so'z to'plami; "{cheap}" – tayyor iboralar guruhi (lex.js) */
  const altCache = new Map(), grpCache = new WeakMap(), OPN = new Set(LX.PH.opinion.split('/'));
  function comp(a) {
    if (altCache.has(a)) return altCache.get(a);
    const ord = /[>_]/.test(a), P = a.trim().split(/([\s>_]+)/), ks = [], raw = []; let no = [], hold = 0;
    for (let i = 0; i < P.length; i += 2) {
      const t = P[i], sep = P[i - 1] || '', gap = Math.max(hold, sep.includes('>') ? 8 : sep.includes('_') ? 1 : 3), glued = sep.includes('_') || (P[i + 1] || '').includes('_');
      if (t[0] === '*') { if (!SETS[t.slice(1)]) throw new Error('To‘plam yo‘q: ' + t); ks.push({ s: '', set: SETS[t.slice(1)], gap }); raw.push(t); continue; }
      if (t[0] === '^') { no.push(stem(t.slice(1))); hold = Math.max(hold, gap); continue; }
      if (t[0] === '~') { ks.push({ s: '', raw: t.slice(1), r: t.slice(1), gap }); raw.push(t); continue; }
      const x = t[0] === '=';
      expand(x ? t.slice(1) : t).split(' ').filter(Boolean).forEach((w, z) => { w = DIG[w] || w; const s = stem(w); raw.push(w); ks.push({ s, r: w, c: x ? null : CLS.get(s) || null, gap: z ? 1 : gap, no: z || !no.length ? null : no, stop: !glued && !x && STOP.has(w) }); });
      no = []; hold = 0;
    }
    let k = ks.filter(t => !t.stop); if (!k.length) k = ks;
    const r = { k, ord, op: OPN.has(a), neg: k.some(t => NEG.has(t.r)), j: raw.length > 1 ? stem(raw.join('')) : '' };
    altCache.set(a, r); return r;
  }
  const flat = alts => alts.flatMap(a => { if (a[0] !== '{') return [a]; const p = LX.PH[a.slice(1, -1)]; if (!p) throw new Error('Ibora guruhi yo‘q: ' + a); return p.split('/'); });
  function group(alts) {
    let g = grpCache.get(alts); if (!g) grpCache.set(alts, g = flat(alts).map(comp));
    return g;
  }
  const label = a => a[0] === '{' ? LX.PH[a.slice(1, -1)].split('/')[0].replace(/_/g, ' ') : a.replace(/[>_]/g, ' ').replace(/[=*~]/g, '');
  const same = (t, k) => k.set ? k.set.has(t.s) : k.raw ? t.r === k.raw : t.s === k.s || t.a === k.s || (k.c !== null && t.c !== null && t.c.some(i => k.c.includes(i))) || near(t.s, k.s);
  /* Kalit matnning qayerlarida uchraydi: [[token indekslari], …] ; m – hisobga olinmaydigan tokenlar */
  function find(alt, T, m, lim = 4) {
    const { k, ord, j } = alt, n = T.length, L = k.length, out = [], pre = k[0].no, free = i => !m || !m[i], head = i => !pre || !T.slice(Math.max(0, i - 3), i).some(t => pre.includes(t.s));
    if (L === 1) {
      for (let i = 0; i < n && out.length < lim; i++) {
        if (!free(i)) continue;
        if (same(T[i], k[0])) { if (head(i)) out.push([i]); }
        else if (k[0].s.length > 6 && i + 1 < n && free(i + 1)) { const z = T[i].r + T[i + 1].r, y = stem(z); if (y === k[0].s || ALIAS[z] === k[0].s) out.push([i, i + 1]); }
      }
      return out;
    }
    for (let i = 0; i < n && out.length < lim; i++) {
      if (!free(i)) continue;
      if (ord) {
        if (!same(T[i], k[0]) || !head(i)) continue;
        const u = [i]; let p = i, ok = true;
        for (let q = 1; q < L && ok; q++) { let z = p + 1; const e = Math.min(n, p + 1 + k[q].gap), no = k[q].no; while (z < e && !(free(z) && same(T[z], k[q])) && !(no && no.includes(T[z].s))) z++; if (z < e && same(T[z], k[q])) { u.push(z); p = z; } else ok = false; }
        if (ok) out.push(u);
      } else {
        if (!k.some(x => same(T[i], x))) continue;
        const u = [], e = Math.min(n, i + L + 4);
        const ok = k.every(x => { for (let p = i; p < e; p++) if (free(p) && !u.includes(p) && same(T[p], x)) { u.push(p); return true; } return false; });
        if (ok) out.push(u);
      }
    }
    if (!out.length && j.length > 5) for (let i = 0; i < n; i++) if (free(i) && T[i].s === j) { out.push([i]); break; }
    return out;
  }
  const findEn = (alt, T) => find(comp(alt), T, null, 1)[0] || null;
  const hasEn = (alts, T) => group(alts).some(a => find(a, T, null, 1).length > 0);

  /* Savolni yoki iboraning o'zini takrorlash ball bermaydi */
  const qMemo = new WeakMap();
  function echo(item, T) {
    const m = new Uint8Array(T.length); if (!item.q) return m;
    let Q = qMemo.get(item.k); if (!Q) { Q = tokensEn(item.q).toks; qMemo.set(item.k, Q); }
    if (item.t === 'w') {
      const skip = /^(a|an|the|to|your|my|his|her|their|our|some)$/, q = Q.filter(t => !skip.test(t.r)); if (!q.length) return m;
      for (let i = 0; i < T.length; i++) {
        const at = []; let p = i;
        for (let j = 0; j < q.length; j++) { while (j && p < T.length && skip.test(T[p].r)) p++; if (p < T.length && T[p].s === q[j].s) at.push(p++); else break; }
        if (at.length === q.length) at.forEach(z => { m[z] = 1; });
      }
      return m;
    }
    for (let i = 0; i < T.length; i++) for (let j = 0; j < Q.length; j++) {
      let l = 0, c = 0; while (i + l < T.length && j + l < Q.length && T[i + l].s === Q[j + l].s) { if (!STOP.has(T[i + l].r)) c++; l++; }
      if (l >= 3 && c >= 2) for (let z = 0; z < l; z++) m[i + z] = 1;
    }
    return m;
  }
  /* "In my opinion", "I think" – shunchaki fikr bildirish iborasi: "mijoz fikri" yoki "yaxshi obro'" kabi kalitlarga hisoblanmaydi */
  function stance(T, m) {
    const z = m.slice(), r = i => T[i] ? T[i].r : '', mark = (a, b) => { for (let i = a; i <= b; i++) z[i] = 1; };
    for (let i = 0; i < T.length; i++) {
      if (r(i) === 'my' && /^(opinion|view|mind)$/.test(r(i + 1)) && /^(in|on|by|to|from|for|according)$/.test(r(i - 1))) mark(i - 1, i + 1);
      if (r(i) === 'my' && r(i + 1) === 'point' && r(i + 3) === 'view') mark(i, i + 3);
      if (r(i) === 'i' && /^(think|believe|guess|suppose)$/.test(r(i + 1))) mark(i, i + 1);
    }
    return z;
  }
  /* Kalitdan oldin inkor turibdimi: "does not buy again" */
  function denied(T, p) {
    for (let i = p - 1, c = 0; i >= 0 && c < 3; i--, c++) {
      if (/^(but|because|so|and|who|which|that|if|when)$/.test(T[i].r)) return false;
      if (NEG.has(T[i].r)) return i + 1 === p || !/^(only|just|always|necessarily)$/.test(T[i + 1].r);
      if (i + 1 === p && /^stop(s|ped|ping)?$/.test(T[i].r) && /ing$/.test(T[p].r)) return true;
    }
    return false;
  }
  /* Teskari maslahat: "they should NOT send invoices quickly", namunaviy javobda esa "they should send invoices quickly".
     "should not / must not / do not need to / cannot" dan keyingi fe'l va uning to'ldiruvchisi namunada inkorsiz aytilgan bo'lsa – ma'no teskari.
     "should not keep too much stock" (namunada "avoid keeping…") yoki "should not lie" (namunada yo'q) – xato emas */
  const REVC = new WeakMap(), STOPQ = /^(but|because|so|who|which|that|if|when|than|unless|until|and|or|while|although|then|also)$/, LESS = /^(not|no|never|avoid|without|stop|instead|cannot|less|nobody|prevent|difficult|hard|unless|if|refuse)$/;
  const body = (T, i, n) => { const L = []; for (let k = i; k < T.length && k < i + 9 && L.length < n; k++) { if (STOPQ.test(T[k].r)) break; if (!FW.has(T[k].r) && !/^(really|usually|always|quickly|carefully|clearly|well|often|very|all|every)$/.test(T[k].r)) L.push(k); } return L; };
  const SALB = /\b(not|no|never|without|cannot|avoid|less|lack|lose|loss|risk|bad|poor|problem|late|damage|mistake|conflict|debt|too|reduce|cut|waste|unnecessary|empty|stress|difficult|expensive|fear|afraid|nervous|lie|lying|brib|pollut|corrupt|harm|hidden|fail|wrong|delay|weak|disadvantage|rude|interrupt|argu|hide|cheat|steal|fake|crisis|unfair|only|long|many|much|all|lazy|ignore|forget|slow|boring|same|one|everything|just|depend)\w*/;
  function reversed(item, T, low, ideas) {
    if (!item.a || !/\b(not|never|cannot|no need)\b/.test(low) || !/^(how|what|which|why|describe)\b/i.test(item.q)) return [];
    let M = REVC.get(item.k); if (!M) REVC.set(item.k, M = item.a.map(x => tokensEn(x).toks));
    const can = /^(how|what)\b.*\bcan\b/i.test(item.q), r = i => T[i] ? T[i].r : '', out = [];
    for (let i = 0; i < T.length; i++) {
      let a = -1, k = i + 1;
      if (/^(not|never)$/.test(r(i)) && /^(should|must|ought)$/.test(r(i - 1))) a = i - 1;
      else if (r(i) === 'not' && /^(need|necessary|important|useful|required)$/.test(r(i + 1))) { a = i; k = i + 2; }
      else if (r(i) === 'not' && r(i + 1) === 'have' && r(i + 2) === 'to') { a = i; k = i + 3; }
      else if (r(i) === 'no' && r(i + 1) === 'need') { a = i; k = i + 2; }
      else if (r(i) === 'cannot' && can && ![1, 2, 3, 4, 5].some(z => /^(if|when|because|who|which|that|without|so)$/.test(r(i - z)))) a = i;
      if (a < 0 || /^(only|just|always|necessarily)$/.test(r(k))) continue;
      // inkordan keyingi bo'lak: fe'l va uning to'ldiruvchisi. Namunada yo'q aniqlovchi so'z bo'lsa ("should not use OLD trucks", "…WITHOUT analysis") – bu teskari maslahat emas
      let end = k - 1; while (end + 1 < T.length && end < k + 6 && !STOPQ.test(r(end + 1)) && !(end >= k && /^(i|you|he|she|it|we|they)$/.test(r(end + 1)))) end++;
      const span = T.slice(k, end + 1).map(t => t.r).join(' ');
      if (/^(if|when|unless|until|that|which|who|than)$/.test(r(end + 1)) || /\b(without|only|too|just|all|every|everything|same|one|alone|never|not|no|longer|forget|ignore|stop|before|after|until)\b/.test(span)) continue;
      const C = body(T, k, 6).filter(z => z <= end); if (!C.length) continue;
      const fits = L => { const un = C.slice(1).filter(z => !L.some(y => same(y, T[z]))).length; return C.length === 1 || (un < C.length - 1 && un <= (C.length > 3 ? 1 : 0)); };
      const model = M.some(m => m.some((t, x) => same(t, T[C[0]]) && C.length > 1 && !m.slice(Math.max(0, x - 4), x).some(y => LESS.test(y.r)) && fits(m.slice(x + 1, x + 9))));
      const idea = !model && r(i) !== 'cannot' && !SALB.test(span) && ideas.some(x => !SALB.test(x.label.toLowerCase()) && x.hits.some(h => h.p.includes(C[0]) && !h.a.neg && !SALB.test(h.a.k.map(t => t.r || '').join(' ')) && C.every(z => h.p.includes(z))));
      if (model || idea) out.push([a, C[C.length - 1], end]);
    }
    return out;
  }
  /* Topilgan so'zlar orasida inkor bormi: "makes a decision together, NOT one person" */
  const between = (T, h) => { const a = Math.min(...h), b = Math.max(...h); for (let i = a + 1; i < b; i++) if (!h.includes(i) && NEG.has(T[i].r) && !/^(only|just)$/.test(T[i + 1].r)) return true; return false; };
  const FW = new Set([...STOP, ...'not but because more some also then than about into do does did have has had many much other out up no if there these those what how why where could should may might must am all any only such through between'.split(' ')]);
  /* Ta'rif nimadan boshlanadi: "it is a person who…" – A, "the money that…" – M (turkumlar: lex.js, KIND). Aniq bo'lmasa – null */
  const KINDS = {}, KN = { A: 'odam yoki kompaniya', M: 'pul', P: 'joy', D: 'hujjat', F: 'his-tuyg‘u', T: 'narsa yoki buyum', N: 'miqdor, qiymat yoki foiz' }, KW = {}, wset = s => new Set(s.split(' '));
  Object.entries(LX.KIND).forEach(([k, v]) => v.split('|').forEach(x => { KINDS[x] = k; }));
  Object.entries({ A: 'person people someone somebody man woman businessman businesswoman company companies firm firms organisation organization organisations organizations worker workers employee employees student customer customers client clients buyer buyers seller manager boss leader director owner trader',
    M: 'money sum payment payments fee fees cash', P: 'place building office room', D: 'document documents contract paper papers certificate', F: 'feeling emotion', T: 'goods products materials items', AP: 'shop shops store stores', N: 'percentage percent proportion maximum' }).forEach(([k, v]) => v.split(' ').forEach(x => { KW[x] = k; }));
  const KSKIP = wset("well so ok yes i think believe that in my opinion for me as know we can say to it this these those they he she is are means mean was it's that's they're be a an the some all any every each another one other your our kind type sort of only just such big large small main central special official legal extra strong bad negative good young rich famous certain regular monthly total whole new old same different best real unpleasant angry slightly little very natural written important first last final top highest high chief head external outside foreign specific particular huge great private long short simple formal normal ordinary usual additional"), KREL = /^(who|that|which|whose|with|responsible)$/;
  function kind(T, me) {
    let i = 0; while (i < T.length && (me[i] || KSKIP.has(T[i].r))) i++;
    const r = z => T[z] ? T[z].r : '', w = r(i), x = r(i + 1), k = KW[w];
    if (w === 'how' && (/^(many|big|large)$/.test(x) || x === 'much' && /^(work|space|goods|time|stock)$/.test(r(i + 2)))) return ['N', i];
    if (/^(amount|sum|quantity)$/.test(w) && x === 'of' && r(i + 2) === 'money') return ['M', i];
    const ok = !k ? false : /A/.test(k) ? KREL.test(x) || (x === 'or' && /A/.test(KW[r(i + 2)] || '') && KREL.test(r(i + 3))) : k === 'M' ? x && !/^(is|are|was|will|can|goes|go|comes|become|becomes|loses|lose|gets|get|of|has|have|changes|rises|falls|and)$/.test(x) : k === 'P' ? /^(where|which|that|for|to|in|of|on)$/.test(x) : k === 'T' ? /^(that|which|you|we|a|the|company|companies)$/.test(x) : true;
    return ok ? [k, i] : null;
  }
  /* Gapmi yoki quruq so'zlar ro'yxatimi. "one company buys another company" da yordamchi so'z yo'q, lekin fe'l bor – bu gap.
     Fe'l bo'lishi va fe'lsiz-yordamchisiz bo'lak olti so'zdan oshmasligi kerak. Ot ham bo'la oladigan so'z (work, cost) faqat egadan keyin yoki gap boshida fe'l */
  const DET = /^(the|a|an|of|this|that|its|their|your|my|our|his|her)$/;
  function clause(T) {
    const n = T.length; let v = 0, run = 0, max = 0;
    T.forEach((t, i) => {
      const z = GR.verb(t.r), p = i ? T[i - 1].r : '', is = z === 2 || (z === 1 && i < n - 1 && (!i || GR.agent(p) || (FW.has(p) && !DET.test(p))));
      if (is) v++; if (is || FW.has(t.r)) run = 0; else max = Math.max(max, ++run);
    });
    return v >= Math.max(1, n / 8) && max <= 6;
  }
  /* Kalit iboralar ketma-ket sanalgan, gap tuzilmagan. Savolda: ega-kesimli gap yo'q yoki uzuq bo'laklar ko'p ("set goals prepare budget ...");
     bitta ega va bir necha fe'l ("companies should cut costs, send invoices ...") – bu gap. Iborada qisqa ta'rif ham to'g'ri, shuning uchun
     uzuqlik bir necha belgi bo'yicha baholanadi (Gram.frag): yordamchi so'zlar ulushi, artiklsiz otlar, takror, bog'lanmagan joylar.
     FRAG vaznlari 1124 ta to'g'ri ta'rif va 370 ta ro'yxatda logistik regressiya bilan topilgan. Chegaralar test/ dagi javoblarda tanlangan */
  /* Saytdagi kalit iboralar o'qib berilganmi: javobning necha qismi shu iboralardan iborat (v). Tartib, tushib qolgan iboralar va bitta-ikkita
     noto'g'ri eshitilgan so'z farq qilmaydi, chunki ketma-ket ikki so'z iboradagidek kelishi tekshiriladi. f – iboralardan tashqaridagi
     gap tuzuvchi so'zlar ulushi ("they", "can", "because"): iboralarni gap ichida ishlatgan javobda ular bor, o'qib berilganda yo'q */
  const THIN = /^(the|a|an|and|or|also|of|to|in|on|at|for|with|is|are|its|their|your|my)$/;
  const FRAME = /^(i|we|you|they|he|she|it|there|this|that|who|which|can|could|should|must|may|will|would|because|but|so|if|when|then|while|have|has|does|do|need|needs|is|are|companies|company|people|businesses)$/;
  const plain = t => t.toLowerCase().replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'").replace(/[.,!?;:]/g, ' ').split(/\s+/).filter(Boolean);
  function reciting(text, item) {
    const all = plain(text).filter((x, i, A) => x !== A[i - 1]), at = [], w = all.filter((x, i) => !THIN.test(x) && at.push(i)), on = new Uint8Array(w.length), one = new Set(), two = new Set(), gap = new Set();
    item.k.flatMap(k => label(k[0]).split(',')).map(l => plain(l).filter(x => !THIN.test(x))).forEach(l => { if (l.length === 1) one.add(l[0]); l.forEach((x, i) => { if (i + 1 < l.length) two.add(x + ' ' + l[i + 1]); if (i + 2 < l.length) gap.add(x + ' ' + l[i + 2]); }); });
    w.forEach((x, i) => { if (one.has(x)) on[i] = 1; if (two.has(x + ' ' + w[i + 1])) on[i] = on[i + 1] = 1; });
    w.forEach((x, i) => { if (i && !on[i] && gap.has(w[i - 1] + ' ' + w[i + 1])) on[i - 1] = on[i] = on[i + 1] = 1; });
    // "is", "are" faqat yonidagi so'zlar iboradan bo'lmasa gap tuzuvchi hisoblanadi
    const cov = new Set(at.filter((_, i) => on[i])), f = all.filter((x, i) => FRAME.test(x) && !cov.has(i) && !(THIN.test(x) && cov.has(i - 1) && cov.has(i + 1))).length
      + (!on[0] && on[1] && !FRAME.test(w[0]) && GR.verb(w[1]) === 2 ? 1 : 0);     // boshidagi iboraga ega qo'shilgan: "transport connects ..."
    return { n: w.length, v: on.reduce((a, b) => a + b, 0) / (w.length || 1), f: f / (all.length || 1) };
  }
  const recited = (text, item) => { const r = reciting(text, item); return r.n > 4 && (r.v >= 0.93 || (r.v >= 0.6 && r.f < 0.03)); };
  const ENUM = /^(what (types|information|skills|problems|difficulties|financial risks|challenges|factors|triggers|are (the )?(most common|essential|current|risks|stages))|which|if your income|can you think)/i;     // javobi sanab beriladigan savollar
  const FRAG = [-3.63, -0.83, 0.65, 1.17, 4.52, 1.49, -2.76, -2.29, -1.37, -0.62], FRAG0 = 4.16;
  // true – ro'yxat, 0 – aniq gap, false – aniqlanmadi
  function bare(text, few, isQ, item) {
    const term = item.q;
    const z = GR.shape(text), v = z.s + z.b; if (isQ && recited(text, item)) return true; if (isQ && z.open && ENUM.test(term)) return 0; if (z.n < (isQ ? 4 : 3)) return false;
    if (!isQ) { const r = GR.frag(text, term); if (r.enu) return 0; return r.no || !r.ok && r.f.reduce((a, x, i) => a + x * FRAG[i], FRAG0) > 1.2; }
    const seg = text.split(/[,;.]+/).filter(x => /[a-z]/i.test(x)); if (seg.length > 4 && z.n / seg.length <= 4 && !seg.some(x => { const y = GR.shape(x); return y.s && y.n > 4; })) return true;     // vergul bilan sanalgan qisqa bo'laklar; "I can spend less on clothes, taxis, travel" – gap
    return !z.s || few + (2 * z.s - z.k) / z.n < 0.44 && !(z.lead && (z.s > 1 || v >= 3 && v / z.n >= (z.open ? 0.12 : 0.15)));
  }
  const gramMemo = new Map();
  function grammar(text) {
    if (gramMemo.has(text)) return gramMemo.get(text);
    const r = GR.check(text); if (gramMemo.size > 300) gramMemo.clear(); gramMemo.set(text, r); return r;
  }

  /* item: {t:'q'|'w', q, k:[[variantlar]], kw:[vazn], cr:['987…'], f:'!.+' belgilar, c:[[fikr, qat'iymi, [variantlar], izoh]]}
     f: '!' – asosiy fikr, '+' – javobda yo'q, lekin to'g'ri qo'shimcha fikr, '.' – oddiy
     cr: har bir variantning aniqligi (9 – faqat shu savolga xos so'z, 3 – deyarli har javobda uchraydigan umumiy so'z) */
  function evalEn(item, text, raw) {
    const { words, toks: T } = tokensEn(text), n = T.length, isQ = item.t === 'q', me = echo(item, T), m = stance(T, me), f = item.f || '';
    const low = ' ' + expand(text) + ' ', blank = n < 14 && /\b(do not know|no idea|cannot remember|do not remember)\b/.test(low);
    const ideas = item.k.map((alts, i) => {
      const x = { label: label(alts[0]), alts, wt: item.kw ? item.kw[i] : 1, cr: 1, must: f[i] === '!', ex: f[i] === '+', ok: false, at: [], hits: [] }, cr = item.cr && item.cr[i];
      if (!blank) group(alts).some((a, z) => {
        for (const p of find(a, T, a.op ? me : m)) if (!(x.must && !isQ && !a.neg && denied(T, Math.min(...p)))) x.hits.push({ p, a, c: cr ? cr[z] / 9 : 1 });
        return !cr && x.hits.length > 7;
      });
      if (cr) x.hits.sort((a, b) => b.c - a.c);
      return x;
    });
    const warn = !isQ || blank ? [] : reversed(item, T, low, ideas).map(([a, b, e]) => {
      ideas.forEach(x => { x.hits = x.hits.filter(h => !h.p.some(z => z > a && z <= e)); });
      return { t: words.slice(T[a].w, T[b].w + 1).join(' ').replace(/[.,;:!?]+$/, ''), a: T[a].w, b: T[b].w };
    });
    // Har bir fikrning o'z so'zi bo'lishi kerak: bitta so'z ikki fikrga hisoblanmaydi
    const assign = () => {
      const own = new Map();
      const take = (i, seen) => { for (const h of ideas[i].hits) for (const p of h.p) { if (seen.has(p)) continue; seen.add(p); if (!own.has(p) || take(own.get(p), seen)) { own.set(p, i); ideas[i].h = h; return true; } } return false; };
      ideas.forEach(x => { x.ok = false; x.top = x.hits.length ? x.hits[0].c : 0; });
      ideas.map((x, i) => i).sort((a, b) => ideas[b].must - ideas[a].must || ideas[b].wt * ideas[b].top - ideas[a].wt * ideas[a].top).forEach(i => { if (take(i, new Set())) ideas[i].ok = true; });
    };
    assign();
    /* Ma'no teskari aytilgan joylar. O'sha joydagi so'zlar to'g'ri fikrga hisoblanmaydi.
       Asosiy fikr boshqa joyda aniq (kamida ikki so'zli kalit bilan) to'g'ri aytilgan bo'lsa, bu xato emas – shunchaki taqqoslash */
    const traps = [], bad = [], wrong = new Set(), inside = (p, C) => p.filter(z => C.has(z)).length >= p.length * 0.6;
    if (!blank) (item.c || []).forEach(([i, hard, alts, msg]) => {
      if (!hard && i >= 0 && ideas[i].ok) return;
      const R = group(alts).flatMap(a => find(a, T, m).filter(h => a.neg || !denied(T, Math.min(...h)) && !between(T, h)).map(h => [Math.min(...h), Math.max(...h)]).filter(([a, b], _, L) => !L.some(([x, y]) => y === b && x > a))); if (!R.length) return;
      const C = new Set(); R.forEach(([a, b]) => { for (let z = a; z <= b; z++) C.add(z); });
      if (hard && i >= 0 && ideas[i].hits.some(h => h.p.length > 1 && !h.p.some(z => C.has(z)))) return;
      C.forEach(z => wrong.add(z)); bad.push(...R.map(([a, b]) => [T[a].w, T[b].w]));
      const t = msg || `Diqqat: “${label(alts[0])}” – ma’noni teskari qiladi.` + (i >= 0 ? ` Asosiy fikr: “${ideas[i].label}”.` : ''); if (!traps.includes(t)) traps.push(t);
    });
    if (!isQ && !blank && KINDS[item.q]) { const z = kind(T, me), K = KINDS[item.q]; if (z && ![...z[0]].some(c => K.includes(c))) { traps.push(`Diqqat: siz ${KN[z[0][0]]}ni ta’rifladingiz, bu ibora esa ${KN[K[0]]}ni bildiradi.`); bad.push([T[z[1]].w, T[z[1]].w]); } }
    // bitta teskari maslahat – fikr hisoblanmaydi va eslatma chiqadi; ikkita va undan ko'p bo'lsa – javobning ma'nosi teskari
    warn.forEach(w => { bad.push([w.a, w.b]); w.m = `Diqqat: “${w.t}” – maslahat teskari aytildi, shuning uchun bu fikr hisoblanmadi.`; });
    if (warn.length > 1) traps.push(...warn.splice(0).map(w => w.m));
    if (wrong.size) { ideas.forEach(x => { x.hits = x.hits.filter(h => !inside(h.p, wrong)); }); assign(); }
    const phrase = ideas.some(x => x.ok && x.h.p.length > 1);
    ideas.forEach(x => { if (x.ok) { x.at = [...new Set(x.h.p.map(p => T[p].w))].sort((a, b) => a - b); x.cr = x.h.c; } delete x.hits; delete x.h; delete x.top; });
    // uch so'zli bo'laklar takrorlansa, uzunlik oshmaydi
    const tri = new Set(); for (let i = 0; i + 2 < n; i++) tri.add(T[i].r + ' ' + T[i + 1].r + ' ' + T[i + 2].r);
    const nx = n < 3 ? n : Math.min(n, tri.size + 2), few = T.filter(t => FW.has(t.r)).length / n, row = blank ? 0 : bare(text, few, isQ, item), list = row !== 0 && ((nx >= 5 ? few < (nx >= 8 ? 0.2 : 0.1) : !isQ && n > 2 && !few && !phrase && !/[’'`]s\b/.test(text)) && !clause(T) || row);
    const r = finish({ item, ideas, errs: raw === 2 ? [] : grammar(text).slice(), traps, warn: warn.map(w => w.m), bad, list, words, n, nx, isQ, text });
    if (!raw && !blank && n > 3 && ((r.other = another(item, text, r.score)) || (r.vague = r.score >= 60 && !(r.score >= 90 && feats(text).size < 2) && vague(item, text)))) finish(r);
    return r;
  }
  /* Savolda 4 ta aniq fikr to'liq ball beradi (fikri kam savolda – 70 foizi) va har bir fikrga kamida 5 ta so'z kerak; iborada ta'rif fikrlarining 75 foizi */
  const sum = L => L.reduce((a, x) => a + x.wt * (x.ok ? x.cr : 1), 0), GOAL = 4.2;
  function finish(r) {
    // "Aytgandim" deb belgilangan fikr (x.said) – mikrofon eshitmagan gap, uning so'zlari ham hajmga qo'shiladi
    const nx = r.nx + 5 * r.ideas.filter(x => x.said).length, core = r.ideas.filter(x => !x.ex), on = r.ideas.filter(x => x.ok);
    const all = core.reduce((a, x) => a + x.wt, 0), need = r.isQ ? Math.min(all * 0.7, GOAL) : all * 0.75, got = r.isQ ? Math.min(sum(on), nx / 5) : sum(on);
    const idea = need ? Math.min(1, got / need) : 0, full = Math.min(1, nx / (r.isQ ? 35 : 7));
    const lang = Math.max(0, 1 - 6 * r.errs.reduce((a, e) => a + (e.w || 1), 0) / Math.max(8, r.n));
    const w = r.isQ ? [65, 20, 15] : [80, 10, 10], damp = Math.min(1, Math.max(idea, r.traps.length ? 0.4 : 0) * 1.25);
    const P = r.n ? [w[0] * idea, w[1] * full * damp, w[2] * lang * damp] : [0, 0, 0]; let score = P[0] + P[1] + P[2];
    r.miss = core.filter(x => x.must && !x.ok);
    const cap = r.traps.length ? (r.isQ ? 45 : 40) : r.other ? 45 : r.miss.length || r.list || r.vague ? 55 : 100; r.cap = cap < Math.round(score) ? cap : 0;
    // chegara mazmun ballidan olinadi; uchala qism yig'indisi doim umumiy ballga teng
    let cut = Math.max(0, score - cap); score -= cut; P.forEach((v, i) => { const d = Math.min(v, cut); P[i] -= d; cut -= d; });
    score = Math.round(score); const F = P.map(v => Math.floor(v + 1e-9)); let left = score - F[0] - F[1] - F[2];
    [0, 1, 2].sort((a, b) => P[b] - F[b] - P[a] + F[a]).forEach(i => { if (left > 0) { F[i]++; left--; } });
    // yana nechta fikr aytilsa, mazmun balli 90 foizga yetadi
    const more = r.cap || idea >= 0.88 ? 0 : Math.max(1, Math.ceil((0.88 * need - got) / (r.isQ ? 0.9 : all / Math.max(1, core.length))));
    return Object.assign(r, { score, hits: on.length, total: core.length, need, got: sum(on) - 2 * r.traps.length, more, parts: F.map((v, i) => [v, w[i]]) });
  }
  /* O'zini o'zi tekshirganda: belgilangan fikrlar bo'yicha ball */
  function self(item, on) {
    const wt = i => item.kw ? item.kw[i] : 1, core = item.k.map((_, i) => i).filter(i => item.f[i] !== '+'), S = L => L.reduce((a, i) => a + wt(i), 0), all = S(core);
    const s = Math.round(100 * Math.min(1, S(core.filter(on)) / (item.t === 'q' ? Math.min(all * 0.7, GOAL) : all * 0.75))); return core.some(i => item.f[i] === '!' && !on(i)) ? Math.min(s, 55) : s;
  }
  /* Mikrofon bir bo'lakni bir necha xil eshitishi mumkin: fikr ko'proq topiladigan varianti olinadi, teng bo'lsa – birinchisi.
     segs: [[1-variant, 2-variant, …], …] ; ev(matn, 2) – tez baho (grammatikasiz), ev(matn) – to'liq baho */
  function pick(segs, ev) {
    const cur = segs.map(s => s[0]), val = e => e.got === undefined ? e.score : e.got; let top = -1, n = 0;
    segs.forEach((s, i) => s.slice(1, 5).forEach(a => {
      if (!a || a.toLowerCase() === cur[i].toLowerCase() || ++n > 24) return; if (top < 0) top = val(ev(cur.join(' '), 2));
      const v = val(ev(cur.map((t, j) => j === i ? a : t).join(' '), 2)); if (v > top + 0.05) { top = v; cur[i] = a; } }));
    return ev(cur.join(' '));
  }
  /* Javob boshqa savol yoki iboraga ancha ko'proq o'xshasa, o'shani topadi. Har bir savol va ibora uchun so'zlar vazni
     (namunaviy javob + kalitlar) tuziladi va javob hammasi bilan solishtiriladi */
  const WEAK = new Set([...FW, ...'how what when where why one another other others more some get make do have need want use such example something someone thing way good think people'.split(' ')]);
  const BANK = {}, setBank = (W, Q) => { BANK.w = { L: W, th: 0.6, min: 80 }; BANK.q = Q && { L: Q, th: 0.5, min: 70 }; };
  const feats = t => { const m = new Set(); tokensEn(t).toks.forEach(x => { if (!WEAK.has(x.r)) m.add(x.c && x.c.length ? '#' + x.c[0] : x.s); }); return m; };
  function build(B, q) {
    B.P = B.L.map(w => {
      const m = new Map(), add = (t, v) => feats(t).forEach(k => { if ((m.get(k) || 0) < v) m.set(k, v); });
      add(q ? w.a.join(' ') : w.d, 1); add(w.q, q ? 1 : 0.5);
      w.k.forEach((g, i) => { const v = w.f[i] === '!' ? 0.8 : q && w.f[i] === '+' ? 0.35 : 0.48; g.forEach((a, j) => { if (a[0] !== '{') add(a.replace(/[>_=~*]/g, ' '), j ? v * (q ? 1 : 0.6) : q ? v * 1.25 : 0.8); }); });
      return m;
    });
    const df = new Map(); B.P.forEach(m => m.forEach((v, k) => df.set(k, (df.get(k) || 0) + v)));
    B.idf = k => Math.log(1 + B.L.length / (0.5 + (df.get(k) || 0)));
    B.len = B.P.map(m => { let z = 0; m.forEach((v, k) => { z += (v * B.idf(k)) ** 2; }); return Math.pow(z, 0.25); });
  }
  function sims(B, q, text) {
    if (B.last && B.last.text === text) return B.last;
    if (!B.P) build(B, q);
    const f = feats(text), s = B.P.map((m, i) => { let z = 0; f.forEach(k => { if (m.has(k)) z += m.get(k) * B.idf(k) ** 2; }); return z / B.len[i]; });
    return B.last = { text, s, raw: new Map(), top: s.map((v, i) => i).sort((a, b) => s[b] - s[a]).slice(0, 4) };
  }
  /* Ma'nosi deyarli bir xil iboralar: biriga berilgan ta'rif ikkinchisiga "begona" hisoblanmaydi */
  const KIN = ['Costs|Expenses|Operating expenditure', 'USP|Unique selling proposition', 'Debt|Outstanding debts|Outstanding balance|Liabilities|Financial liability', 'Propose|Suggestion', 'Repeat business|Returning customers', 'Revenue|Turnover', 'Company profits|Net income', 'Business loans|Obtain a loan', 'Debt|Business loans'].map(x => x.split('|'));
  const kin = (a, b) => KIN.some(L => L.includes(a) && L.includes(b));
  /* "it is the opposite of…", "not the same as…" – taqqoslash uchun aytilgan ibora o'xshashlikka hisoblanmaydi */
  const ASIDE = /\b(?:(?:it|this|which) is )?(?:the )?opposite (?:of|is|to) (?:a |an |the )?\w+(?: \w+)?|\b(?:(?:it|this) is )?not (?:the )?same (?:as|thing as) (?:a |an |the )?\w+(?: \w+)?|\bunlike (?:a |an |the )?\w+(?: \w+)?|\b(?:it|this) is not (?:a|an|the) \w+/gi;
  function another(item, text, own) {
    const B = BANK[item.t]; if (!B || B.L[item.id] === undefined) return null; text = text.replace(ASIDE, ' ');
    const S = sims(B, item.t === 'q', text), me = S.s[item.id]; if (own >= 90 && feats(text).size < 2) return null;   // "checking how good something is"
    for (const i of S.top) {
      if (i === item.id || me >= S.s[i] * B.th || kin(item.q, B.L[i].q)) continue;
      if (!S.raw.has(i)) S.raw.set(i, evalEn({ ...B.L[i], t: item.t }, text, true).score);
      if (S.raw.get(i) >= Math.max(B.min, own - 5)) return B.L[i];
    }
    return null;
  }
  /* Hamma savolga yaraydigan umumiy gaplar: javob kamida 8 ta boshqa savolga (15 ta iboraga) shu savoldan ko'ra ko'proq o'xshaydi */
  function vague(item, text) {
    const q = item.t === 'q', B = BANK[item.t]; if (!B || B.L[item.id] === undefined) return false;
    const S = sims(B, q, text), me = S.s[item.id]; return (q || me < S.s[S.top[0]] * 0.5) && S.s.filter(v => v > me).length >= (q ? 8 : 15);
  }

  /* ---- O'zbekcha tarjima ---- */
  const CY = { а:'a',б:'b',в:'v',г:'g',ғ:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',қ:'q',л:'l',м:'m',н:'n',о:'o',ў:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ҳ:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya' };
  const NUM = { 1: 'bir', 2: 'ikki', 3: 'uch', 4: 'tort', 5: 'besh' };
  function normUz(s) {
    return apos(s.toLowerCase()).replace(/[а-яёўқғҳ]/g, c => CY[c] ?? c).replace(/'/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/x/g, 'h').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\b[1-5]\b/g, d => NUM[d]);
  }
  function uzHit(key, w) {
    if (key.length <= 2 || /^\d+$/.test(key)) return w === key || (/^\d+$/.test(key) && w.startsWith(key) && !/^\d/.test(w.slice(key.length)));
    if (w.startsWith(key)) return true;
    if (key.length > 7) { let i = 0; while (i < key.length && w[i] === key[i]) i++; if (i >= Math.ceil(key.length * 0.75)) return true; }
    return key.length >= 6 && w.length >= key.length - 1 && (lev1(key, w.slice(0, key.length)) || lev1(key, w.slice(0, key.length + 1)));
  }
  const uzAlt = new Map();
  function findUz(alt, W, from = 0, to = W.length) {
    let k = uzAlt.get(alt); if (!k) { k = normUz(alt).split(' ').filter(Boolean); uzAlt.set(alt, k); }
    for (let i = from; i < to; i++) {
      if (!uzHit(k[0], W[i].s)) { if (k.length > 1 && W[i].s.startsWith(k.join(''))) return [i]; continue; }
      if (k.length === 1) return [i];
      const got = [i]; let p = i + 1;
      if (k.slice(1).every(x => { while (p < Math.min(to, i + k.length + 2)) { if (uzHit(x, W[p].s)) { got.push(p++); return true; } p++; } return false; })) return got;
    }
    return null;
  }
  /* Fe'l teskari aytilganmi: namunada "o'sadi", talabada "o'smaydi" (yoki aksincha). R, S – normUz so'zlari. Qaytaradi: [S dagi o'rni, R dagi o'rni] */
  const UNEG = /^(.{2,}?)ma(?:y|ydi|ydilar|yman|ymiz|ysiz|ydigan|di|dilar|dim|gan|ganlar|s|sa|salar|sin|slik|sligi|sligini|sdan|yapti|yaptilar|yapman|yapsiz|yotgan)$/, UPOS = /^(?:a|ay|y|adi|ydi|adilar|ydilar|aman|yman|amiz|ymiz|asiz|ysiz|adigan|ydigan|di|dilar|dim|gan|ganlar|sa|salar|sin|ib|b|yapti|yaptilar|yapman|yapsiz|ayotgan|yotgan|moqda|moqdalar)$/;
  function flipUz(R, S) {
    const P = L => L.map((w, i) => { const m = w.match(UNEG); return m && !/^(ka|qara)$/.test(m[1]) ? [m[1], 1, i] : /^(emas|yoq)/.test(L[i + 1] || '') ? [w, 2, i] : [w === 'ishlab' && /^chiq/.test(L[i + 1] || '') ? '' : w, 0, i]; });
    const a = P(R), b = P(S), pos = (L, st) => L.find(x => !x[1] && x[0].startsWith(st) && UPOS.test(x[0].slice(st.length))), neg = (L, st) => L.some(x => x[1] === 1 && x[0] === st);
    for (const [st, n, i] of b) if (n === 1 && !neg(a, st) && !pos(b, st)) { const x = pos(a, st); if (x) return [i, x[2]]; }
    for (const [st, n, i] of a) if (n === 1 && !neg(b, st) && !pos(a, st)) { const x = pos(b, st); if (x) return [x[2], i]; }
    const is = (L, w) => L.findIndex(x => x.startsWith(w)), B = [is(R, 'bor'), is(R, 'yoq'), is(S, 'bor'), is(S, 'yoq')]; if (B[0] >= 0 && B[1] < 0 && B[2] < 0 && B[3] >= 0) return [B[3], B[0]]; if (B[1] >= 0 && B[0] < 0 && B[3] < 0 && B[2] >= 0) return [B[2], B[1]];
    for (const w of ['mumkin', 'kerak', 'shart', 'bor', 'muhim', 'oson', 'togri']) {
      const z = L => { const M = L.filter(x => x[0] === w); return M.length ? [M.every(x => x[1] === 2) ? 1 : M.some(x => x[1]) ? 2 : 0, M[0][2]] : null; }, x = z(a), y = z(b); if (x && y && x[0] + y[0] === 1) return [y[1], x[1]]; }
    return null;
  }
  /* sents: [{e,u,k}] ; matnni gaplar bo'yicha sirpanuvchi oyna bilan tekshiradi */
  function evalUz(sents, text) {
    const words = text.trim().split(/\s+/).filter(Boolean), W = [];
    words.forEach((w, wi) => normUz(w).split(' ').forEach(t => { if (t) W.push({ s: t, w: wi }); }));
    // Har bir aytilgan so'z faqat bitta gapga hisoblanadi: avval eng to'liq mos kelgan gaplar o'z so'zlarini oladi
    const scan = (s, w) => {
      const refLen = normUz(s.u).split(' ').length, size = sents.length === 1 ? w.length : Math.max(12, Math.round(refLen * 1.7));
      let best = null; const step = Math.max(1, Math.floor(size / 6));
      for (let st = 0; st === 0 || st < w.length; st += step) {
        const hits = s.k.map(alts => { for (const a of alts) { const h = findUz(a, w, st, Math.min(w.length, st + size)); if (h) return h; } return null; });
        const c = hits.filter(Boolean).length;
        if (!best || c > best.c) best = { c, hits };
        if (sents.length === 1 || st + size >= w.length) break;
      }
      return best;
    };
    const first = sents.map(s => scan(s, W)), left = W.map(t => ({ ...t })), res = [];
    sents.map((s, i) => i).sort((x, y) => first[y].c / sents[y].k.length - first[x].c / sents[x].k.length || x - y).forEach(i => {
      const s = sents[i], best = sents.length === 1 ? first[i] : scan(s, left);
      best.hits.forEach(h => h && h.forEach(p => { if (best.c / s.k.length >= 0.36) left[p].s = '~'; }));
      let flip = null;
      if (best.c / s.k.length >= 0.45) {
        const at = best.hits.flatMap(h => h || []), lo = sents.length === 1 ? 0 : Math.max(0, Math.min(...at) - 2), hi = sents.length === 1 ? W.length : Math.min(W.length, Math.max(...at) + 4), U = s.u.split(/\s+/), R = [], RW = [];
        U.forEach((w, z) => normUz(w).split(' ').forEach(t => { if (t) { R.push(t); RW.push(z); } })); const f = flipUz(R, W.slice(lo, hi).map(t => t.s)), cl = t => t.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
        if (f) { const more = (L, z) => cl(L[z]) + (/^(emas|yo.q)/.test(L[z + 1] || '') ? ' ' + cl(L[z + 1]) : ''); flip = { said: more(words, W[lo + f[0]].w), right: more(U, RW[f[1]]), at: W[lo + f[0]].w }; }
      }
      res[i] = { e: s.e, u: s.u, val: 0, n: s.k.length, flip, ideas: s.k.map((alts, j) => ({ label: alts[0], ok: !!best.hits[j], at: best.hits[j] ? best.hits[j].map(p => W[p].w) : [] })) };
    });
    return finishUz({ sents: res, words, text, n: W.length });
  }
  function finishUz(r) {
    let a = 0, b = 0; r.sents.forEach(s => {
      const c = s.ideas.filter(x => x.ok).length; s.val = Math.min(s.flip ? 0.5 : 1, c / Math.max(1, s.n * 0.8)); s.state = s.val >= .85 ? 'ok' : s.val >= .45 ? 'mid' : 'no'; a += (s.state === 'no' ? 0 : s.val) * s.n; b += s.n; });
    r.score = r.n ? Math.round(100 * a / b) : 0; r.uz = true; return r;
  }
  /* Ovoz chiqarib o'qish: qaysi so'zlar eshitildi */
  function evalRead(ref, text) {
    const A = tokensEn(ref), B = tokensEn(text), a = A.toks, b = B.toks, n = a.length, m = b.length, eqT = (x, y) => eq(x.s, y.s) || y.a === x.s;      // y.a – mikrofon adashtiradigan so'z (sail -> sale)
    const d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = eqT(a[i], b[j]) ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    const ok = new Set(); let i = 0, j = 0;
    while (i < n && j < m) { if (eqT(a[i], b[j])) { ok.add(a[i].w); i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    const real = A.words.map((w, k) => ({ w, ok: ok.has(k) || !/[a-z0-9]/i.test(w) }));
    return { score: n ? Math.round(100 * d[0][0] / n) : 0, words: real };
  }
  const grade = s => s >= 90 ? { g: 5, t: 'a’lo' } : s >= 70 ? { g: 4, t: 'yaxshi' } : s >= 60 ? { g: 3, t: 'qoniqarli' } : { g: 2, t: 'qoniqarsiz' };
  return { reciting, evalEn, evalUz, evalRead, self, pick, finish, finishUz, grade, normUz, tokensEn, findEn, hasEn, grammar, setBank, label, flat, seen: (a, T) => find(comp(a), T, null, 1).length > 0, kept: a => ({ left: comp(a).k.map(t => t.r || '*').join(' '), dropped: a.split(/[\s>_]+/).length > comp(a).k.length }) };
})();
if (typeof module !== 'undefined') module.exports = Engine;
