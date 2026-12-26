/* Baholash mexanizmi: brauzerda ham, node testida ham ishlaydi */
const Engine = (() => {
  const apos = s => s.replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4\u2032]/g, "'");
  const IRR = {man:'person',woman:'person',somebody:'someone',sold:'sell',bought:'buy',paid:'pay',made:'make',kept:'keep',lost:'lose',loss:'lose',losses:'lose',gave:'give',given:'give',grew:'grow',grown:'grow',growth:'grow',took:'take',taken:'take',got:'get',gotten:'get',sent:'send',spent:'spend',left:'leave',chose:'choose',chosen:'choose',brought:'bring',thought:'think',knew:'know',known:'know',held:'hold',met:'meet',said:'say',told:'tell',went:'go',gone:'go',wrote:'write',written:'write',spoke:'speak',spoken:'speak',fell:'fall',fallen:'fall',rose:'rise',risen:'rise',became:'become',ran:'run',running:'run',saw:'see',seen:'see',led:'lead',built:'build',men:'man',people:'people',children:'child',better:'better',centre:'center',programme:'program',programmes:'program',licence:'license',licences:'license',goods:'goods',customs:'customs',less:'less',business:'business',various:'various',analysis:'analyse',analyses:'analyse',lorries:'truck',lorry:'truck',apartment:'flat',apartments:'flat'};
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
      if (/ly$/.test(s) && s.length > 5) s = s.slice(0, -2);
      const m = s.match(/^(.*[aeiouy].*?)(ing|ed)$/);
      if (m && m[1].length >= 3) { s = m[1]; if (/([^aeiouls])\1$/.test(s)) s = s.slice(0, -1); }
      if (s.length > 3) s = s.replace(/e$/, '');
    }
    cache.set(w, s); return s;
  }
  const STOP = new Set('the a an of to for in on at is are be been was were by with and or that this it its their his her your our my they you we i he she from as so very can will would which who when if'.split(' '));
  function expand(s) {
    return apos(s.toLowerCase()).replace(/\bcan't\b|\bcan not\b/g, 'cannot').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
      .replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/\bi'm\b/g, 'i am').replace(/'d\b/g, ' would')
      .replace(/\b(it|he|she|that|there|what|who|let)'s\b/g, '$1 is').replace(/%/g, ' percent').replace(/\$/g, ' dollar ').replace(/&/g, ' and ')
      .replace(/\bper cent\b/g, 'percent').replace(/(\w)'s?\b/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function lev1(a, b) {
    if (a === b) return true; const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
    let x = la - 1, y = lb - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
    return x - i <= 0 && y - i <= 0;
  }
  const eq = (a, b) => a === b || (Math.min(a.length, b.length) >= 6 && lev1(a, b));
  /* matn -> [{s: stem, r: raw, w: asl so'z indeksi}] */
  function tokensEn(text) {
    const words = text.trim().split(/\s+/).filter(Boolean), out = [];
    words.forEach((w, wi) => expand(w).split(' ').forEach(t => { t = DIG[t] || t; if (t) out.push({ s: stem(t), r: t, w: wi }); }));
    for (let i = 0; i < out.length - 1; i++) if (out[i].r === 'per' && out[i + 1].r === 'cent') { out[i] = { s: 'percent', r: 'percent', w: out[i].w }; out.splice(i + 1, 1); }
    for (let i = 0; i < out.length - 1; i++) if (out[i].r === 'can' && out[i + 1].r === 'not') { out[i] = { s: 'cannot', r: 'cannot', w: out[i].w }; out.splice(i + 1, 1); }
    return { words, toks: out };
  }
  const altCache = new Map();
  function altTok(a) {
    if (altCache.has(a)) return altCache.get(a);
    const raw = expand(a).split(' ').filter(Boolean);
    let k = raw.filter(t => !STOP.has(t)); if (!k.length) k = raw;
    const r = { k: k.map(stem), j: stem(raw.join('')), multi: raw.length > 1 }; altCache.set(a, r); return r;
  }
  function findEn(alt, toks) {
    const { k, j, multi } = altTok(alt);
    if (k.length === 1) {
      for (let i = 0; i < toks.length; i++) {
        if (eq(toks[i].s, k[0])) return [i];
        if (i + 1 < toks.length && k[0].length > 6 && stem(toks[i].r + toks[i + 1].r) === k[0]) return [i, i + 1];
      }
    } else {
      const span = k.length + 4;
      for (let i = 0; i < toks.length; i++) {
        if (!k.some(x => eq(toks[i].s, x))) continue;
        const used = [];
        const ok = k.every(x => { for (let p = i; p < Math.min(toks.length, i + span); p++) if (!used.includes(p) && eq(toks[p].s, x)) { used.push(p); return true; } return false; });
        if (ok) return used;
      }
    }
    if (multi) for (let i = 0; i < toks.length; i++) if (j.length > 5 && toks[i].s === j) return [i];
    return null;
  }

  const GRAM = [
    [/\bi am (dis)?agree\b/, '“I am agree” emas, “I agree” deyiladi.'],
    [/\b(he|she|it|company|business|manager|customer|government) (do not|don't|have not|have)\b(?! to be)/, 'He/she/it va birlikdagi otlardan keyin “does not / has” ishlatiladi.'],
    [/\b(he|she|it) (need|want|help|make|give|show|mean|work|sell|buy)\b/, 'He/she/it bilan fe’lga -s qo‘shiladi: it helps, it means, she works.'],
    [/\bpeople (is|was|has|wants|needs|buys)\b/, '“People” – ko‘plik: people are, people have, people want.'],
    [/\bpeoples\b/, 'Odatda “people” deyiladi, “peoples” emas.'],
    [/\bmore (better|cheaper|easier|faster|bigger|higher|lower)\b/, 'Ikki marta qiyoslamang: “better”, “cheaper” (oldida “more” kerak emas).'],
    [/\b(informations|advices|equipments|knowledges|moneys|softwares|researches)\b/, 'Bu ot sanalmaydi: information, advice, equipment, knowledge, money (-s qo‘shilmaydi).'],
    [/\b(can|must|should|will|may|might|could) to\b/, 'Can, must, should, will dan keyin “to” ishlatilmaydi: “can help”.'],
    [/\b(can|must|should|will|may|might|could) (helps|makes|gives|has|is|sells|buys|works|gets|does)\b/, 'Modal fe’ldan keyin fe’lning asosiy shakli keladi: “can help”, “should be”.'],
    [/\bdepends? (from|of)\b/, '“Depend on” deyiladi: “It depends on the situation”.'],
    [/\bdiscuss(es|ed)? about\b/, '“Discuss” dan keyin “about” kerak emas: “discuss the problem”.'],
    [/\bexplain me\b/, '“Explain to me” deyiladi.'],
    [/\b(a|an) (money|information|advice|equipment|goods|people)\b/, 'Bu otlar oldida “a/an” ishlatilmaydi.'],
    [/\bmuch (customers|people|companies|products|countries|jobs|problems|employees)\b/, 'Sanaladigan otlar bilan “many” ishlatiladi: many customers.'],
    [/\bmany (money|information|time|advice|work)\b/, 'Sanalmaydigan otlar bilan “much / a lot of” ishlatiladi.'],
    [/\bfor (to )?(make|get|buy|sell|earn|improve|increase|reduce) (a |the )?/, 'Maqsad uchun “to + fe’l” ishlating: “to make a profit”.'],
    [/\b(goods|products|costs|companies|customers|employees|prices|profits|businesses|countries) (is|was|has|helps|makes|needs)\b/, 'Ko‘plikdagi otdan keyin are / were / have ishlatiladi.'],
    [/\bone of the (most \w+|\w+est|main|best) (factor|reason|advantage|problem|company|way|thing)\b/, '“One of the …” dan keyin ot ko‘plikda keladi: one of the main reasons.'],
    [/\binterested (about|with)\b/, '“Interested in” deyiladi.'],
    [/\bresponsible (of|about)\b/, '“Responsible for” deyiladi.'],
    [/\bin the other hand\b/, '“On the other hand” deyiladi.'],
    [/\b(a) (advantage|employee|important|idea|entrepreneur|agreement|exporter|invoice|agenda|organisation|organization|asset)\b/, 'Unli tovush oldidan “an” ishlatiladi: an employee, an important….'],
    [/\bmake (a )?business\b/, '“Do business” yoki “run a business” deyiladi.'],
    [/\blet (us |them |him |her |it |people |companies )?to\b/, '“Let” dan keyin “to” kerak emas: “let people buy”.']
  ];
  /* Ma'noni teskari qilib yuboradigan xatolar */
  // [qoida, izoh, n]: n berilsa, tuzoq faqat n-fikr to'g'ri aytilmaganda ishlaydi
  const TRAPS = {
    w6: [[/exports? (is |are |goods )?(more|bigger|higher|greater)|more exports?\b|imports? (is |are )?(less|lower|smaller)|\bsells? more\b/, 'Diqqat: savdo taqchilligida IMPORT eksportdan ko‘p bo‘ladi. Eksport ko‘p bo‘lsa, bu trade surplus.']],
    w20: [[/\b(rises?|increases?|goes up|stronger|higher)\b/, 'Diqqat: depreciation – valyuta qiymatining PASAYISHI (fall). Oshishi – appreciation.', 0]],
    w26: [[/\b(falls?|decreases?|goes down|weaker|lower|loses)\b/, 'Diqqat: appreciation – valyuta qiymatining OSHISHI (rise). Pasayishi – depreciation.', 0]],
    w29: [[/\b(more|bigger|larger|higher|increase)\b/, 'Diqqat: decrease – kamayish. Ko‘payish – increase.', 1]],
    w12: [[/\bworks? (in|for) (a|the) company/, 'Diqqat: shareholder – kompaniyada ishlovchi emas, aksiya egasi (owns shares).', 1]],
    w16: [[/manufacturer|large quantities|to shops/, 'Diqqat: retailer yakuniy xaridorga sotadi. Do‘konlarga ko‘plab sotadigan – wholesaler.', 3]],
    w98: [[/\b(buys|pays)\b/, 'Diqqat: franchisor huquqni BERADI. Uni sotib oladigan – franchisee.', 1]],
    w100: [[/^(?!.*franchis[oe]r).*\bgives\b.*\b(right|licen[cs]e|permission)/, 'Diqqat: franchisee huquqni SOTIB OLADI. Beradigan – franchisor.', 1]],
    w34: [[/things of value|\bowns\b/, 'Diqqat: liabilities – kompaniyaning qarzlari (owes). Egalik qiladigan narsalari – assets.', 1]],
    w30: [[/\bdebts?\b|\bowes\b/, 'Diqqat: assets – kompaniyaga tegishli narsalar (owns). Qarzlari – liabilities.', 1]],
    q25: [[/profit is (all )?the money (that )?(a |the )?(company |business )?(receives|gets) from (selling|sales)/, 'Diqqat: savdodan tushgan barcha pul – revenue. Profit – xarajatlardan keyin qolgan pul.']]
  };

  function evalEn(item, text) {
    const { words, toks } = tokensEn(text), n = toks.length, isQ = item.t === 'q';
    const ideas = item.k.map((alts, i) => {
      let hit = null; for (const a of alts) { hit = findEn(a, toks); if (hit) break; }
      return { label: alts[0], alts, wt: item.kw ? item.kw[i] : 1, ok: !!hit, at: hit ? [...new Set(hit.map(i => toks[i].w))].sort((a, b) => a - b) : [] };
    });
    const low = ' ' + expand(text) + ' ';
    const tips = []; for (const [re, msg] of GRAM) if (re.test(low)) tips.push(msg);
    const traps = (TRAPS[item.t + item.id] || []).filter(([re, , g]) => re.test(low) && (g == null || !ideas[g].ok)).map(x => x[1]);
    if (n < 14 && /\b(do not know|no idea|cannot remember|do not remember)\b/.test(low)) ideas.forEach(x => { x.ok = false; x.at = []; });
    return finish({ item, ideas, tips, traps, words, n, isQ, text });
  }
  function finish(r) {
    const total = r.ideas.length, hits = r.ideas.filter(x => x.ok).length;
    const sumW = r.ideas.reduce((a, x) => a + x.wt, 0), hitW = r.ideas.reduce((a, x) => a + (x.ok ? x.wt : 0), 0);
    const need = sumW * (r.isQ ? 0.7 : 0.78);
    const idea = Math.min(1, hitW / need), full = Math.min(1, r.n / (r.isQ ? 35 : 8));
    const lang = Math.max(0, 1 - r.tips.length * 0.25);
    const w = r.isQ ? [65, 20, 15] : [80, 10, 10], damp = Math.min(1, idea * 1.25);
    let score = r.n ? w[0] * idea + (w[1] * full + w[2] * lang) * damp : 0;
    if (r.traps.length) score = Math.min(score, 55);
    return Object.assign(r, { score: Math.round(score), hits, total, need, parts: { idea: Math.round(idea * 100), full: Math.round(full * 100), lang: Math.round(lang * 100) } });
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
      res[i] = { e: s.e, u: s.u, val: 0, n: s.k.length, ideas: s.k.map((alts, j) => ({ label: alts[0], ok: !!best.hits[j], at: best.hits[j] ? best.hits[j].map(p => W[p].w) : [] })) };
    });
    return finishUz({ sents: res, words, text, n: W.length });
  }
  function finishUz(r) {
    let a = 0, b = 0; r.sents.forEach(s => {
      const c = s.ideas.filter(x => x.ok).length; s.val = Math.min(1, c / Math.max(1, s.n * 0.8)); s.state = s.val >= .85 ? 'ok' : s.val >= .45 ? 'mid' : 'no'; a += (s.state === 'no' ? 0 : s.val) * s.n; b += s.n; });
    r.score = r.n ? Math.round(100 * a / b) : 0; r.uz = true; return r;
  }
  /* Ovoz chiqarib o'qish: qaysi so'zlar eshitildi */
  function evalRead(ref, text) {
    const A = tokensEn(ref), B = tokensEn(text), a = A.toks, b = B.toks, n = a.length, m = b.length;
    const d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = eq(a[i].s, b[j].s) ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    const ok = new Set(); let i = 0, j = 0;
    while (i < n && j < m) { if (eq(a[i].s, b[j].s)) { ok.add(a[i].w); i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    const real = A.words.map((w, k) => ({ w, ok: ok.has(k) || !/[a-z0-9]/i.test(w) }));
    return { score: n ? Math.round(100 * d[0][0] / n) : 0, words: real };
  }
  const grade = s => s >= 90 ? { g: 5, t: 'a’lo' } : s >= 70 ? { g: 4, t: 'yaxshi' } : s >= 60 ? { g: 3, t: 'qoniqarli' } : { g: 2, t: 'qoniqarsiz' };
  return { evalEn, evalUz, evalRead, finish, finishUz, grade, normUz, tokensEn, findEn };
})();
if (typeof module !== 'undefined') module.exports = Engine;
