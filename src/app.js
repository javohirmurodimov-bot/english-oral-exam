/* ================= Yordamchi ================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = $('#app'), rnd = n => Math.floor(Math.random() * n), clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h14v-4"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', ok: '<path d="M4 12.5l5.5 5.5L20 7"/>', no: '<path d="M6 6l12 12M18 6L6 18"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>', text: '<path d="M4 6h16M4 12h16M4 18h10"/>', q: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>', share: '<path d="M21 4L3 11l6 2.5L11.500 20 21 4zM9 13.500L21 4"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', redo: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v5h5"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>', key: '<path d="M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8"/>', cards: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'
};
const I = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ================= Xotira ================= */
const KEY = 'oral-exam-v1', DEF = { set: { theme: 'auto', vo: '', rate: 0.9, speak: true, sound: true, readAns: false, uzMode: '', nq: 2, nw: 4, nx: 1, timer: 0, fb: 'now', weak: true, showUz: true }, known: {}, stat: {}, hist: [], sess: null };
let mem = null;
function load() { try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) { mem = null; } mem = Object.assign({}, DEF, mem || {}); mem.set = Object.assign({}, DEF.set, mem.set); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } }
load(); const S = mem.set;
const theme = () => { const d = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; const m = $('meta[name=theme-color]'); if (m) m.content = d ? '#0c1518' : '#eff3f5'; };
theme(); try { matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); } catch (e) { }

/* ================= Ma'lumot ================= */
const T = { q: { n: 'Savollar', one: 'Savol', ic: 'q', L: DATA.Q }, w: { n: 'Iboralar', one: 'Ibora', ic: 'key', L: DATA.W }, x: { n: 'Matnlar', one: 'Matn', ic: 'text', L: DATA.X } };
const TOP = {
  q: [[0, 'Xalqaro savdo'], [5, 'Biznes'], [10, 'Valyuta'], [15, 'Moliya'], [25, 'Foyda va xarajat'], [30, 'Karyera'], [35, 'Tadbirkorlik'], [40, 'Korporativ madaniyat'], [45, 'Franshiza'], [50, 'Yig‘ilish'], [55, 'Marketing'], [60, 'Taqdimot'], [65, 'Biznes etikasi'], [70, 'Telefon va muloqot'], [75, 'Ijtimoiy mas’uliyat'], [80, 'Mijozlarga xizmat'], [85, 'Logistika'], [90, 'Qadoqlash']],
  w: [[0, 'Xalqaro savdo'], [10, 'Biznes'], [20, 'Valyuta'], [30, 'Aktiv va passiv'], [40, 'Kredit va risk'], [49, 'Ta’minot'], [58, 'Foyda va xarajat'], [67, 'Karyera'], [77, 'Tadbirkorlik'], [87, 'Korporativ madaniyat'], [97, 'Franshiza'], [107, 'Yig‘ilish'], [117, 'Marketing'], [126, 'Taqdimot'], [136, 'Muloqot'], [146, 'Ijtimoiy mas’uliyat'], [156, 'Mijozlarga xizmat'], [166, 'Logistika'], [176, 'Qadoqlash']], x: [] };
const topicOf = (t, id) => { let r = ''; for (const [a, n] of TOP[t]) if (id >= a) r = n; return r; };
const it = (t, id) => T[t].L[id], uid = (t, id) => t + id;
const knownN = t => T[t].L.filter(x => mem.known[uid(t, x.id)]).length;
const isWeak = (t, id) => { const s = mem.stat[uid(t, id)]; return !!s && s.last < 70; };

/* ================= Qurilma ================= */
const UA = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), isAnd = /Android/.test(UA), isMob = isIOS || isAnd;
const inApp = !!window.TelegramWebviewProxy || /Telegram|Instagram|FBAN|FBAV/i.test(UA) || (isAnd && /; wv\)/.test(UA)) || (isIOS && !/Safari\//.test(UA) && !navigator.standalone);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), canTTS = 'speechSynthesis' in window;
const isWeb = /^https?:$/.test(location.protocol);

/* ================= Tovush ================= */
let AC; function beep(kind) {
  if (!S.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const seq = { start: [[660, 0]], stop: [[440, 0]], good: [[523, 0], [659, .11], [784, .22]], bad: [[330, 0], [262, .16]], low: [[880, 0]] }[kind];
    for (const [f, d] of seq) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + d; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .2); } } catch (e) { } }

/* ================= O'qib berish (inglizcha) =================
   Tayyor MP3 (docs/a/<ovoz>/) o'qiladi. Fayl topilmasa yoki internet bo'lmasa, qurilmaning o'z ovozi ishlaydi. */
const voiceNow = () => VOICES.find(v => v.id === S.vo) || VOICES[0];
const SPEED = r => r < .8 ? .8 : r > 1 ? 1.15 : 1;
const Clip = { a: null, m: new Map(),
  el() { if (!this.a) { this.a = new Audio(); this.a.preload = 'auto'; } return this.a; },
  async load(k) { if (!isWeb) throw Error('file'); const c = new AbortController(), T = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(`a/${k}.mp3`, { signal: c.signal }); if (!r.ok || !/audio|octet/.test(r.headers.get('content-type') || '')) throw Error('audio ' + r.status);
      return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })); } finally { clearTimeout(T); } },
  get(v, t) { const k = v + '/' + clipId(t); let p = this.m.get(k); if (p) { this.m.delete(k); this.m.set(k, p); return p; }
    p = this.load(k); this.m.set(k, p); p.catch(() => this.m.delete(k));
    if (this.m.size > 60) { const [o, q] = this.m.entries().next().value; this.m.delete(o); q.then(u => URL.revokeObjectURL(u), () => { }); } return p; } };
const TTS = { on: false, tok: 0, keep: [],
  pick() { const v = canTTS ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; return v.find(x => /Google UK English Female|Google US English|Samantha|Daniel|Aria|Jenny|Sonia/i.test(x.name)) || v.find(x => /en[-_](GB|US)/i.test(x.lang)) || v[0]; },
  stop() { this.tok++; this.on = false; if (Clip.a) { Clip.a.onended = Clip.a.onerror = null; Clip.a.pause(); } if (canTTS) speechSynthesis.cancel(); $$('.say').forEach(e => e.classList.remove('say')); $$('[data-speaking]').forEach(b => { b.removeAttribute('data-speaking'); }); },
  play(list, onI, done, vo) { this.stop(); const my = this.tok, v = vo || voiceNow().id; this.on = true; this.keep = []; let i = 0;
    const end = () => { this.on = false; onI && onI(-1); done && done(); };
    const next = async () => { if (my !== this.tok) return; if (i >= list.length) return end();
      let ended = false; const fin = () => { if (!ended && my === this.tok) { ended = true; i++; next(); } };
      let url = null; try { url = await Clip.get(v, list[i]); } catch (e) { } if (my !== this.tok) return; onI && onI(i);
      if (!url) return this.device(list[i], fin, end);
      if (i + 1 < list.length) Clip.get(v, list[i + 1]).catch(() => { });
      const A = Clip.el(); A.onended = fin; A.onerror = () => { if (my === this.tok && !ended) { A.onerror = null; this.device(list[i], fin, end); } };
      A.src = url; A.defaultPlaybackRate = A.playbackRate = SPEED(S.rate); A.preservesPitch = A.webkitPreservesPitch = true;
      const p = A.play(); if (p) p.catch(e => { if (my === this.tok && e.name === 'NotAllowedError') { this.stop(); onI && onI(-1); } }); };
    next(); },
  device(t, fin, end) { if (!canTTS) { toast('Audio yuklanmadi. Internetni tekshiring.'); return end(); }
    const v = this.pick(), u = new SpeechSynthesisUtterance(t.replace(/[“”]/g, '')); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = S.rate; this.keep.push(u); u.onend = u.onerror = fin; speechSynthesis.speak(u); } };
if (canTTS) speechSynthesis.getVoices();

/* ================= Ovozni tanish va yozib olish ================= */
const ERR = {
  mic: 'Mikrofonga ruxsat berilmadi. Brauzer sozlamasidan mikrofonga ruxsat bering yoki javobni yozib kiriting.',
  lang: 'Bu brauzer o‘zbekcha nutqni avtomatik tanimaydi. Ovozingizni yozib olib, o‘zingiz tekshiring yoki yozib kiriting.',
  net: 'Ovozni tanish uchun internet kerak. Aloqani tekshiring yoki javobni yozib kiriting.',
  none: 'Ovoz eshitilmadi. Telefonga yaqinroq gapirib, qayta urinib ko‘ring.', other: 'Ovozni tanish ishlamadi. Boshqa usulni tanlang yoki sahifani Chrome / Safari’da oching.' };
const Rec = { live: false, text: '', url: null, t0: 0,
  async start(o) { this.kill(); Object.assign(this, { live: true, base: '', part: '', o, err: null, url: null, blobs: [], done: false, fails: 0 }); TTS.stop();
    const id = this.id = (this.id || 0) + 1;
    if (o.mode === 'audio' || (!isMob && canRec)) { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); if (id !== this.id || !this.live) { st.getTracks().forEach(t => t.stop()); return; }
        this.st = st; this.mr = new MediaRecorder(st); this.mr.ondataavailable = e => e.data.size && this.blobs.push(e.data); this.mr.start(500); }
      catch (e) { if (o.mode === 'audio') return this.fail('mic'); } }
    this.t0 = Date.now(); if (!isIOS) beep('start'); if (o.mode === 'auto') this.launch(); o.onstart && o.onstart(); },
  get full() { return (this.base + ' ' + this.part).replace(/\s+/g, ' ').trim(); },
  launch() { const r = this.sr = new SR(), id = this.id; r.lang = this.o.lang; r.interimResults = true; r.continuous = !isAnd; r.maxAlternatives = 1;
    r.onresult = e => { if (id !== this.id) return; const R = [...e.results].map(x => x[0].transcript.trim()); this.part = R.reduce((a, b) => { const x = a.toLowerCase(), y = b.toLowerCase(); return y.startsWith(x) ? b : x.endsWith(y) ? a : a + ' ' + b; }, ''); this.fails = 0; this.o.ontext && this.o.ontext(this.full); };
    r.onerror = e => { if (id !== this.id) return; const m = { 'not-allowed': 'mic', 'service-not-allowed': this.o.lang.startsWith('uz') ? 'lang' : 'mic', 'language-not-supported': 'lang', network: 'net', 'audio-capture': 'mic' }[e.error]; if (m) this.err = m; };
    r.onend = () => { if (id !== this.id) return; this.base = this.full; this.part = ''; if (this.live && !this.err && ++this.fails < 25) setTimeout(() => { if (id === this.id && this.live) try { this.launch(); } catch (e) { this.err = 'other'; this.finish(); } }, 120); else this.finish(); };
    try { r.start(); } catch (e) { this.err = 'other'; this.finish(); } },
  stop() { if (!this.live) return; this.live = false; beep('stop'); if (this.o.mode === 'auto' && this.sr) { try { this.sr.stop(); } catch (e) { } const id = this.id; setTimeout(() => { if (id === this.id) this.finish(); }, 1600); } else this.finish(); },
  finish() { if (this.done) return; this.done = true; this.live = false; const text = this.full, dur = (Date.now() - this.t0) / 1000, o = this.o, id = this.id;
    const go = url => { if (id !== this.id) return; if (o.mode === 'auto' && !text) o.onerr(this.err || 'none', url); else o.ondone({ text, url, dur }); };
    if (this.mr && this.mr.state !== 'inactive') { this.mr.onstop = () => { this.off(); go(this.blobs.length ? URL.createObjectURL(new Blob(this.blobs, { type: this.mr.mimeType })) : null); }; this.mr.stop(); } else { this.off(); go(null); } },
  fail(c) { this.live = false; this.done = true; this.off(); this.o.onerr(c); },
  off() { if (this.st) this.st.getTracks().forEach(t => t.stop()); this.st = null; },
  kill() { this.id = (this.id || 0) + 1; this.live = false; if (this.sr) { try { this.sr.onend = null; this.sr.abort(); } catch (e) { } this.sr = null; } if (this.mr && this.mr.state !== 'inactive') { try { this.mr.onstop = null; this.mr.stop(); } catch (e) { } } this.mr = null; this.off(); } };

/* ================= Marshrut ================= */
const route = () => (location.hash.replace(/^#\/?/, '') || 'home').split('/');
const go = h => { if (h === 'voices') voBack = route()[0] === 'settings' ? 'settings' : 'home'; if (location.hash === '#/' + h) render(); else location.hash = '#/' + h; };
const V = {}; let act = {};
function render(keep) { const y = scrollY, r = route(); act = {}; const f = V[r[0]] || V.home; const html = f(...r.slice(1)); if (html != null) app.innerHTML = html; scrollTo(0, keep ? y : 0); }
addEventListener('hashchange', () => { TTS.stop(); clearInterval(RUN.tick); Rec.kill(); render(); });
let unlocked = false; // telefon ovozga faqat birinchi bosishdan keyin ruxsat beradi: shu bosishda jim fayl chalinadi
const SILENT = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
document.addEventListener('click', e => { if (!unlocked) { unlocked = true; const A = Clip.el(); A.src = SILENT; const p = A.play(); if (p) p.catch(() => { });
    if (isIOS && canTTS) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }
  const b = e.target.closest('[data-a]'); if (!b) return; const f = act[b.dataset.a] || ACT[b.dataset.a]; if (f) { e.preventDefault(); f(b.dataset.v, b); } });
document.addEventListener('change', e => { const b = e.target.closest('[data-c]'); if (b) { S[b.dataset.c] = b.type === 'range' || b.dataset.n ? +b.value : b.value; save(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { TTS.stop(); if (Rec.live) Rec.stop(); } });
const ACT = {
  go: v => go(v), back: () => { const r = route(); if (r[0] === 'item') go('learn/' + r[1]); else if (r[0] === 'cards' || r[0] === 'quiz') go('learn/w'); else go('home'); },
  tog: v => { S[v] = !S[v]; save(); render(1); }, set: v => { const [k, x] = v.split('='); S[k] = isNaN(x) || x === '' ? x : +x; save(); if (k === 'theme') theme(); render(1); },
  inc: v => { const [k, d, a, b] = v.split(','); S[k] = clampN(S[k] + +d, +a, +b); save(); render(1); },
  know: v => { if (mem.known[v]) delete mem.known[v]; else { mem.known[v] = 1; toast('Yodlanganlarga qo‘shildi'); } save(); render(1); },
  say: (v, b) => { if (TTS.on && b.dataset.speaking) return TTS.stop(); const l = SAY[v]; if (!l) return; const S1 = $$(`[data-sent="${v}"]`); TTS.play(l, i => { S1.forEach((e, k) => e.classList.toggle('say', k === i)); if (i < 0) b.removeAttribute('data-speaking'); }); b.dataset.speaking = 1; },
  say1: v => { const [k, i] = v.split(':'), S1 = $$(`[data-sent="${k}"]`); TTS.play([SAY[k][+i]], j => S1.forEach((e, n) => e.classList.toggle('say', j === 0 && n === +i))); },
  chrome: () => { location.href = isAnd ? `intent://${location.host}${location.pathname}${location.hash}#Intent;scheme=https;package=com.android.chrome;end` : 'x-safari-' + location.href; }, link: () => copy(location.href.split('#')[0], 'Havola nusxalandi'),
  share: v => { const u = 'https://t.me/share/url?url=' + encodeURIComponent(location.href.split('#')[0]) + '&text=' + encodeURIComponent(v); window.open(u, '_blank'); }
};
let SAY = {};
async function copy(t, m) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(m || 'Nusxalandi'); }
const tabs = on => `<nav class="tabs" aria-label="Asosiy menyu">${[['home', 'home', 'Bosh sahifa'], ['learn', 'book', 'O‘rganish'], ['exam', 'mic', 'Nazorat'], ['stats', 'chart', 'Natijalar']].map(([r, i, n]) => `<a href="#/${r}" class="${on === r ? 'on' : ''}" ${on === r ? 'aria-current="page"' : ''}>${I(i)}${n}</a>`).join('')}</nav>`;
const bar = (t, x = '') => `<div class="top"><button class="ic" data-a="back" aria-label="Orqaga">${I('back')}</button><div class="t">${t}</div>${x}</div>`;
const plain = (t, x = '') => `<div class="row between"><h1>${t}</h1><div class="row" style="gap:0">${x}<button class="ic" data-a="go" data-v="settings" aria-label="Sozlamalar">${I('gear')}</button></div></div>`;
const sw = (k, n, d) => `<div class="set"><div><div class="b">${n}</div>${d ? `<div class="mut sm">${d}</div>` : ''}</div><button class="sw" role="switch" aria-checked="${!!S[k]}" aria-label="${n}" data-a="tog" data-v="${k}"></button></div>`;
const seg = (k, opts, lab) => `<div class="seg" role="group" aria-label="${lab || ''}">${opts.map(([v, n]) => `<button aria-pressed="${S[k] === v}" data-a="set" data-v="${k}=${v}">${n}</button>`).join('')}</div>`;
const envNote = () => inApp ? `<div class="note"><b>Siz Telegram ichidagi oynadasiz.</b> Bu yerda mikrofon ishlamasligi mumkin. ${isIOS ? 'Pastdagi yoki yuqoridagi menyudan “Safari’da ochish”ni tanlang.' : 'Sahifani Chrome’da oching.'}<div class="row wrapf"><button class="btn small" data-a="chrome">${isIOS ? 'Safari’da ochish' : 'Chrome’da ochish'}</button><button class="btn small" data-a="link">${I('copy')}Havolani nusxalash</button></div></div>` : (!SR && !canRec) ? `<div class="note">Bu brauzerda ovoz yozib bo‘lmaydi. Android’da Chrome, iPhone’da Safari’dan foydalaning. Javoblarni yozib kiritsangiz ham bo‘ladi.</div>` : '';

/* ================= Bosh sahifa ================= */
V.home = () => { const weak = Object.keys(mem.stat).filter(k => mem.stat[k].last < 70).length, s = mem.sess;
  return `<div class="wrap stack">${plain('Og‘zaki nazorat', `<button class="ic" data-a="go" data-v="help" aria-label="Yordam">${I('help')}</button>`)}${envNote()}
  <section class="ticket"><h1>${s ? 'Boshlangan bilet bor' : 'Bilet oling va gapiring'}</h1><p>${s ? `${s.i + 1}-topshiriqda to‘xtagansiz, jami ${s.items.length} ta.` : 'Savolni eshitasiz, ovozda javob berasiz, ball va izoh olasiz.'}</p><div class="cut"></div>
  <div class="cnt">${[['nq', 'savol', 'q'], ['nw', 'ibora', 'w'], ['nx', 'matn', 'x']].map(([k, n, t]) => `<div><b class="num">${s ? s.items.filter(z => z.t === t).length : S[k]}</b><span>${n}</span></div>`).join('')}</div><div class="stack" style="margin-top:16px;gap:10px">
  <button class="btn" data-a="${s ? 'resume' : 'start'}">${I('mic')}${s ? 'Davom ettirish' : 'Biletni boshlash'}</button>${s ? '<button style="min-height:44px;font-weight:600;color:inherit" data-a="start">Yangi bilet olish</button>' : ''}</div></section>
  ${VOICES.some(v => v.id === S.vo) ? '' : `<button class="card row" style="text-align:left;width:100%" data-a="go" data-v="voices"><span class="im tag q" style="width:44px;height:44px;padding:0;border-radius:12px;justify-content:center">${I('vol')}</span><span class="grow"><span class="b">O‘zingizga yoqqan ovozni tanlang</span><span class="mut sm" style="display:block">${VOICES.length} ta ovoz bor, avval eshitib ko‘ring</span></span>${I('next')}</button>`}
  <section class="card"><h2 style="margin-bottom:4px">Yodlash</h2>${['q', 'w', 'x'].map(t => { const n = knownN(t), a = T[t].L.length; return `<button class="prow" data-a="go" data-v="learn/${t}"><span class="im tag ${t}" style="padding:0;border-radius:12px">${I(T[t].ic)}</span><span><span class="row between"><span class="b">${T[t].n}</span><span class="mut sm num">${n} / ${a}</span></span><span class="bar" style="display:block;margin-top:7px;--c:var(--${t})"><i style="width:${100 * n / a}%"></i></span></span><span class="mut">${I('next')}</span></button>`; }).join('')}</section>
  ${weak ? `<button class="card row" style="text-align:left;width:100%" data-a="weak"><span class="grow"><span class="b">Xatolar ustida ishlash</span><span class="mut sm" style="display:block">${weak} ta topshiriqda ball 70 dan past</span></span>${I('next')}</button>` : ''}
  </div>${tabs('home')}`; };
ACT.start = () => startRun(makeTicket(), 'exam'); ACT.resume = () => { Object.assign(RUN, mem.sess, { st: 'ask' }); go('run'); };
ACT.weak = () => { const L = Object.entries(mem.stat).filter(([, s]) => s.last < 70).sort((a, b) => a[1].last - b[1].last).slice(0, 10).map(([k]) => ({ t: k[0], id: +k.slice(1) })); if (!L.length) return toast('Hozircha xato yo‘q'); startRun(L, 'weak'); };

/* ================= O'rganish ================= */
const LF = { q: { s: '', f: 'all', top: '' }, w: { s: '', f: 'all', top: '' }, x: { s: '', f: 'all', top: '' } };
function listHtml(t) { const F = LF[t], s = F.s.toLowerCase().replace(/[‘’]/g, "'"), nrm = z => z.toLowerCase().replace(/[‘’]/g, "'");
  const L = T[t].L.filter(x => { const k = uid(t, x.id); if (F.f === 'new' && mem.known[k]) return false; if (F.f === 'known' && !mem.known[k]) return false; if (F.f === 'weak' && !isWeak(t, x.id)) return false; if (F.top && topicOf(t, x.id) !== F.top) return false; return !s || nrm(x.q + ' ' + x.u).includes(s); });
  return L.length ? `<div class="list">${L.map(x => { const st = mem.stat[uid(t, x.id)]; return `<button class="li" data-a="go" data-v="item/${t}/${x.id}"><span class="n">${x.id + 1}</span><span class="grow"><span class="b">${esc(x.q)}</span><small>${esc(x.u)}</small></span>${st ? `<span class="tag num">${st.last}</span>` : ''}${mem.known[uid(t, x.id)] ? `<span class="st" role="img" aria-label="Yodlangan">${I('ok')}</span>` : ''}</button>`; }).join('')}</div>` : `<div class="card mut">Bu shartga mos narsa topilmadi. Filtrni o‘zgartiring.</div>`; }
V.learn = (t = 'q') => { if (!T[t]) t = 'q'; const F = LF[t];
  act.f = v => { F.f = v; render(1); }; act.top = v => { F.top = F.top === v ? '' : v; render(1); };
  setTimeout(() => { const i = $('#srch'); if (i) i.oninput = () => { F.s = i.value; $('#lst').innerHTML = listHtml(t); }; });
  return `<div class="wrap stack">${plain('O‘rganish')}<div class="seg" role="group" aria-label="Bo‘lim">${['q', 'w', 'x'].map(k => `<button aria-pressed="${k === t}" data-a="go" data-v="learn/${k}">${T[k].n}</button>`).join('')}</div>
  ${t === 'w' ? `<div class="two"><button class="btn line" data-a="go" data-v="cards">${I('cards')}Kartochkalar</button><button class="btn line" data-a="go" data-v="quiz">${I('ok')}Tezkor test</button></div>` : ''}
  <input id="srch" class="field" type="search" placeholder="Inglizcha yoki o‘zbekcha qidiring" aria-label="Qidirish" value="${esc(F.s)}">
  <div class="scroll">${[['all', 'Hammasi'], ['new', 'Yodlanmagan'], ['known', 'Yodlangan'], ['weak', 'Xato qilingan']].map(([v, n]) => `<button class="pill" aria-pressed="${F.f === v}" data-a="f" data-v="${v}">${n}</button>`).join('')}</div>
  ${TOP[t].length ? `<div class="scroll">${TOP[t].map(([, n]) => `<button class="pill" aria-pressed="${F.top === n}" data-a="top" data-v="${n}">${n}</button>`).join('')}</div>` : ''}<div id="lst">${listHtml(t)}</div></div>${tabs('learn')}`; };

const sents = (k, E, U) => { SAY[k] = E; return E.map((e, i) => `<button class="sent" data-sent="${k}" data-a="say1" data-v="${k}:${i}"><div class="e" lang="en">${esc(e)}</div><div class="u">${esc(U[i])}</div></button>`).join(''); };
const sayBtn = (k, n = 'Tinglash', c = 'line') => `<button class="btn ${c}" data-a="say" data-v="${k}">${I('vol')}${n}</button>`;
let hideEn = false;
V.item = (t, id) => { id = +id; if (!T[t] || !it(t, id)) return V.learn(); const x = it(t, id), k = uid(t, id), kn = mem.known[k], L = T[t].L; SAY = {};
  act.uz = () => { S.showUz = !S.showUz; save(); render(1); }; act.hide = () => { hideEn = !hideEn; render(1); }; act.prac = v => startRun([{ t, id, s: v == null ? undefined : +v }], 'one');
  const cls = `${S.showUz ? '' : 'hideuz'} ${hideEn ? 'hideen' : ''}`; let body;
  if (t === 'q') { SAY.ask = [x.q]; body = `<section class="card ${cls}"><div class="row between" style="margin-bottom:6px"><h2>Tayyor javob</h2></div>${sents('ans', x.a, x.t)}</section>
    <section class="card"><h2 style="margin-bottom:10px">Aytilishi kerak bo‘lgan fikrlar</h2><div class="keys" lang="en">${x.k.map(a => `<span class="key">${esc(a[0])}</span>`).join('')}</div><p class="mut sm" style="margin-top:12px">Hammasini aytish shart emas: og‘irligi bo‘yicha 70 foizi yetarli. O‘z so‘zingiz bilan aytsangiz ham bo‘ladi.</p></section><p class="mut sm">Manba: ${esc(srcName(x.s))}${x.o ? `<br>Fayldagi asl yozilishi: “${esc(x.o)}”` : ''}</p>`; }
  else if (t === 'w') { SAY.ask = [x.q]; body = `<section class="card ${cls}"><h2 style="margin-bottom:6px">Ma’nosi</h2>${sents('ans', [x.d], [x.ud])}<h2 style="margin:14px 0 6px">Misol</h2>${sents('ex', [x.x], [x.ux])}</section><section class="card"><h2 style="margin-bottom:10px">Kalit so‘zlar</h2><div class="keys" lang="en">${x.k.map(a => `<span class="key">${esc(a[0])}</span>`).join('')}</div></section><p class="mut sm">Manba: ${esc(srcName(x.s))}</p>`; }
  else body = `<section class="card ${cls}"><h2 style="margin-bottom:6px">Matn va tarjimasi</h2>${sents('ans', x.s.map(s => s.e), x.s.map(s => s.u))}</section><section class="card"><details><summary>Gapma-gap mashq qilish ${I('down')}</summary>${x.s.map((s, i) => `<button class="li" style="padding:10px 0" data-a="prac" data-v="${i}"><span class="n">${i + 1}</span><span class="grow sm" lang="en">${esc(s.e.length > 90 ? s.e.slice(0, 88) + '…' : s.e)}</span>${I('mic')}</button>`).join('')}</details></section>`;
  return `<div class="wrap stack">${bar(`${T[t].one} ${id + 1} / ${L.length}`, `<button class="ic" ${id ? '' : 'disabled style="opacity:.3"'} data-a="go" data-v="item/${t}/${Math.max(0, id - 1)}" aria-label="Oldingisi">${I('back')}</button><button class="ic" ${id < L.length - 1 ? '' : 'disabled style="opacity:.3"'} data-a="go" data-v="item/${t}/${Math.min(L.length - 1, id + 1)}" aria-label="Keyingisi">${I('next')}</button>`)}
  <div>${topicOf(t, id) ? `<span class="tag ${t}">${topicOf(t, id)}</span>` : ''}<div class="row" style="align-items:flex-start;margin-top:8px"><div class="grow"><h1 lang="en">${esc(x.q)}</h1><p class="mut" style="margin-top:6px">${esc(x.u)}</p></div>${t !== 'x' ? `<button class="ic" data-a="say" data-v="ask" aria-label="Tinglash">${I('vol')}</button>` : ''}</div></div>
  <div class="scroll"><button class="pill" aria-pressed="${S.showUz}" data-a="uz">Tarjima</button><button class="pill" aria-pressed="${hideEn}" data-a="hide">Inglizchasini yashirish</button>${[[.7, 'Sekin'], [.9, 'O‘rtacha'], [1.05, 'Tez']].map(([r, n]) => `<button class="pill" aria-pressed="${S.rate === r}" data-a="set" data-v="rate=${r}">${n}</button>`).join('')}</div>
  <div class="two">${sayBtn('ans')}<button class="btn ${kn ? 'done' : 'line'}" data-a="know" data-v="${k}">${I('ok')}${kn ? 'Yodlangan' : 'Yodladim'}</button></div>${body}
  <button class="btn pri" data-a="prac">${I('mic')}${t === 'x' ? 'Butun matnni tarjima qilish' : 'Ovozda javob berish'}</button></div>${tabs('learn')}`; };
const BK = { NEB: 'New English for Business and Economics', BVU: 'Business Vocabulary in Use', TB: 'The Business 2.0 B1 Teacher’s Book', SB: 'The Business Pre-Intermediate' };
const srcName = s => s.replace(/\b(NEB|BVU|TB|SB)\b( \d+(?:-\d+)?(?:, \d+(?:-\d+)?)*)?/g, (m, b, p) => BK[b] + (p ? `,${p}-bet` : ''));

/* ================= Kartochka va test ================= */
let CD = null;
V.cards = () => { if (!CD) { const L = shuffle(DATA.W.filter(x => !mem.known['w' + x.id])); CD = { L: L.length ? L : shuffle(DATA.W), i: 0, back: false }; }
  const c = CD, x = c.L[c.i]; if (!x) { act.again = () => { CD = null; render(); }; return `<div class="wrap stack">${bar('Kartochkalar')}<div class="card stack"><h2>Hamma kartochka ko‘rildi</h2><button class="btn pri" data-a="again">Qaytadan boshlash</button></div></div>`; }
  SAY = { c: [x.q, x.d] }; act.flip = () => { c.back = !c.back; render(1); }; act.yes = () => { mem.known['w' + x.id] = 1; save(); c.i++; c.back = false; render(); }; act.nope = () => { c.L.push(x); c.i++; c.back = false; render(); };
  return `<div class="wrap run stack">${bar(`Kartochka ${c.i + 1} / ${c.L.length}`)}<button class="card flash" data-a="flip">${c.back ? `<span class="tag w">${esc(x.q)}</span><span class="b" style="font-size:20px">${esc(x.u)}</span><span lang="en" style="font-size:17px">${esc(x.d)}</span><span class="mut sm">${esc(x.ud)}</span>` : `<span class="big" lang="en">${esc(x.q)}</span><span class="mut sm">Ma’nosini ayting, keyin bosib tekshiring</span>`}</button>
  ${sayBtn('c')}${c.back ? `<div class="two"><button class="btn line" data-a="nope">${I('redo')}Yana takrorlayman</button><button class="btn pri" data-a="yes">${I('ok')}Bilaman</button></div>` : `<button class="btn pri" data-a="flip">${I('eye')}Javobni ko‘rish</button>`}</div>`; };
let QZ = null;
const maskDef = x => { let d = x.d; const base = x.q.toLowerCase().replace(/^to /, ''), forms = new Set([base, base + 's', base + 'es', base.replace(/s$/, ''), base.replace(/ (the|a|an|your) /g, ' '), base.replace(/^(find|obtain|place) /, m => m), 'apply for a job', 'interface with someone', 'interface', 'dispose of something', 'ship products', 'decrease']);
  if (!/^(Interface|Decrease)/.test(x.q)) { forms.delete('interface'); forms.delete('decrease'); }
  [...forms].filter(f => f.length > 2).sort((a, b) => b.length - a.length).forEach(f => { d = d.replace(new RegExp('\\b' + f.replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '\\b', 'gi'), '_____'); }); return d; };
V.quiz = () => { if (!QZ) { const weak = DATA.W.filter(x => !mem.known['w' + x.id]), src = shuffle(weak.length >= 10 ? weak : DATA.W).slice(0, 10); QZ = { i: 0, ok: 0, L: src.map(x => { const near = shuffle(DATA.W.filter(y => y.u !== x.u && y.q.toLowerCase() !== x.q.toLowerCase() && Math.abs(y.id - x.id) < 14)).slice(0, 3); return { x, o: shuffle([x, ...near]), dir: rnd(2) }; }), pick: null }; }
  const z = QZ, c = z.L[z.i]; if (!c) { act.again = () => { QZ = null; render(); }; return `<div class="wrap run stack">${bar('Tezkor test')}<div class="card stack"><h1>${z.ok} / ${z.L.length} to‘g‘ri</h1><p class="mut">${z.ok >= 9 ? 'Ajoyib natija.' : 'Xato qilgan iboralaringizni kartochkalarda takrorlang.'}</p><button class="btn pri" data-a="again">Yangi test</button><button class="btn" data-a="go" data-v="learn/w">Iboralarga qaytish</button></div></div>`; }
  act.o = v => { if (z.pick != null) return; z.pick = +v; const ok = +v === c.x.id; if (ok) z.ok++; beep(ok ? 'good' : 'bad'); render(1); }; act.nx = () => { z.i++; z.pick = null; render(); }; const f = y => c.dir ? y.q : y.u;
  return `<div class="wrap run stack">${bar(`Test ${z.i + 1} / ${z.L.length}`)}<p class="mut">${c.dir ? 'Bu ta’rif qaysi iboraniki?' : 'Bu ibora nimani anglatadi?'}</p><div class="ask" lang="en">${esc(c.dir ? maskDef(c.x) : c.x.q)}</div><div class="stack" style="gap:10px">${c.o.map(y => `<button class="opt ${z.pick == null ? '' : y.id === c.x.id ? 'r' : y.id === z.pick ? 'f' : ''}" data-a="o" data-v="${y.id}">${esc(f(y))}</button>`).join('')}</div>
  ${z.pick != null ? `<div class="card"><p class="b" lang="en">${esc(c.x.q)} – ${esc(c.x.u)}</p><p lang="en" style="margin-top:6px">${esc(c.x.d)}</p></div><button class="btn pri" data-a="nx">Keyingisi</button>` : ''}</div>`; };

/* ================= Nazorat sozlamasi ================= */
const stepper = (k, n, a, b) => `<div class="set"><div class="b">${n}</div><div class="step"><button data-a="inc" data-v="${k},-1,${a},${b}" aria-label="Kamaytirish">−</button><b>${S[k]}</b><button data-a="inc" data-v="${k},1,${a},${b}" aria-label="Ko‘paytirish">+</button></div></div>`;
V.exam = () => `<div class="wrap stack">${plain('Nazorat')}${envNote()}<section class="card"><h2>Bilet tarkibi</h2>${stepper('nq', 'Savollar', 0, 20)}${stepper('nw', 'Iboralar', 0, 30)}${stepper('nx', 'Matnlar', 0, 5)}</section>
  <section class="card stack"><h2>Taymer</h2>${seg('timer', [[0, 'Yo‘q'], [60, '1 daq'], [120, '2 daq'], [180, '3 daq']], 'Taymer')}<p class="mut sm">Vaqt har bir savol uchun. Iboraga yarmi, matnga uch barobari beriladi.</p><h2>Natija qachon chiqsin</h2>${seg('fb', [['now', 'Har javobdan keyin'], ['end', 'Oxirida']], 'Natija')}</section>
  <section class="card">${sw('speak', 'Savolni ovozda o‘qish', 'Imtihondagidek savol eshittiriladi')}${sw('weak', 'Qiyinlarini ko‘proq berish', 'Yodlanmagan va xato qilinganlar tez-tez tushadi')}${sw('readAns', 'To‘g‘ri javobni o‘zi o‘qisin', 'Natijadan keyin namunaviy javob eshittiriladi')}</section>
  <button class="btn pri" data-a="start">${I('mic')}Biletni boshlash</button></div>${tabs('exam')}`;
function makeTicket() { const pick = (t, n) => { const L = T[t].L.map(x => { const k = uid(t, x.id), w = !S.weak ? 1 : isWeak(t, x.id) ? 4 : mem.known[k] ? 1 : 2; return { id: x.id, r: Math.pow(Math.random(), 1 / w) }; }); return L.sort((a, b) => b.r - a.r).slice(0, n).map(x => ({ t, id: x.id })); };
  return [...pick('q', S.nq), ...pick('w', S.nw), ...pick('x', S.nx)]; }

/* ================= Javob berish jarayoni ================= */
const RUN = { items: [], i: 0, res: [], mode: 'exam', st: 'ask', tick: 0 };
function startRun(items, mode) { if (!items.length) return toast('Kamida bitta topshiriq tanlang'); Object.assign(RUN, { items, i: 0, res: [], mode, st: 'ask', from: location.hash, t0: Date.now() }); keep(); go('run'); }
function keep() { if (RUN.mode === 'exam') { mem.sess = { items: RUN.items, i: RUN.i, res: RUN.res.map(slim), mode: 'exam', t0: RUN.t0 }; save(); } }
const slim = r => r && ({ score: r.score, text: r.text, self: r.self, skip: r.skip });
const cur = () => { const c = RUN.items[RUN.i], x = it(c.t, c.id); return { c, x, S: c.t === 'x' ? (c.s == null ? x.s : [x.s[c.s]]) : null }; };
const limit = t => S.timer * (t === 'q' ? 1 : t === 'w' ? .5 : 3);
const defMode = t => { const uz = t === 'x'; if (uz && S.uzMode) return S.uzMode; if (!SR) return canRec ? 'audio' : 'text'; if (uz && isIOS) return canRec ? 'audio' : 'text'; return 'auto'; };
let ANS = { mode: 'auto', err: '' }, lastKey = '';
V.run = () => { if (!RUN.items.length) { if (mem.sess) Object.assign(RUN, mem.sess, { st: 'ask' }); else { setTimeout(() => go('home')); return ''; } }
  const { c, x, S: SS } = cur(), key = RUN.i + ':' + c.t + c.id + ':' + (c.s ?? ''), fresh = lastKey !== key + RUN.st; lastKey = key + RUN.st; SAY = {};
  act.quit = () => { Rec.kill(); TTS.stop(); clearInterval(RUN.tick); keep(); const f = RUN.from; if (RUN.mode !== 'exam' && f && !/run/.test(f)) location.hash = f; else go('home'); }; act.back = act.quit;
  const head = `<div class="top"><button class="ic" data-a="quit" aria-label="Chiqish">${I('no')}</button>${RUN.items.length > 1 ? `<div class="dots" role="img" aria-label="${RUN.i + 1}-topshiriq, jami ${RUN.items.length}">${RUN.items.map((_, i) => { const r = RUN.res[i]; return `<i class="${i === RUN.i ? 'a' : r ? (S.fb === 'end' && RUN.mode === 'exam' ? 'a' : 'c' + Engine.grade(r.score).g) : ''}"></i>`; }).join('')}</div><span class="sm b num">${RUN.i + 1}/${RUN.items.length}</span>` : '<div class="t">Mashq</div>'}<button class="ic" data-a="go" data-v="settings" aria-label="Sozlamalar">${I('gear')}</button></div>`;
  if (RUN.st === 'res') return head.replace('class="top"', 'class="top"').replace(/^/, '<div class="wrap run stack">') + resultHtml(RUN.res[RUN.i], c, x, SS, false) + '</div>';
  if (RUN.st === 'self') return '<div class="wrap run stack">' + head + selfHtml(c, x, SS) + '</div>';
  if (fresh) { ANS = { mode: defMode(c.t), err: '', left: limit(c.t) }; clearInterval(RUN.tick); }
  SAY.ask = c.t === 'q' ? [x.q] : c.t === 'w' ? [`Explain the expression: ${x.q}`] : SS.map(s => s.e);
  if (fresh && S.speak && c.t !== 'x') { const q = SAY.ask, k = lastKey; setTimeout(() => { if (route()[0] === 'run' && lastKey === k && !Rec.live) TTS.play(q); }, 250); }
  act.mode = v => { ANS.mode = v; ANS.err = ''; if (c.t === 'x') { S.uzMode = v; save(); } Rec.kill(); clearInterval(RUN.tick); render(1); };
  act.rec = () => Rec.live ? Rec.stop() : record(c, x, SS); act.sub = () => { const v = $('#ta').value.trim(); if (!v) return toast('Avval javobingizni yozing'); judge({ text: v }); };
  act.skip = () => { judge({ text: '', skip: true }); }; act.read = () => readAloud(SS);
  const m = ANS.mode, task = { q: 'Savolga inglizcha javob bering', w: 'Ma’nosini inglizcha tushuntiring', x: 'Matnni o‘zbekchaga tarjima qiling' }[c.t];
  const modes = [['auto', 'Avtomatik', !!SR], ['audio', 'Ovoz yozish', canRec], ['text', 'Yozib kiritish', true]].filter(z => z[2]);
  return `<div class="wrap run stack">${head}<div class="row between"><span class="tag ${c.t}">${T[c.t].one}</span>${S.timer ? `<span class="timer" id="tm">${mmss(ANS.left)}</span>` : ''}</div>
  <section class="card stack"><p class="mut sm">${task}</p>${c.t === 'x' ? `<h2 lang="en">${esc(x.q)}</h2><div class="passage" lang="en">${SS.map(s => `<span data-sent="ask">${esc(s.e)}</span>`).join(' ')}</div>` : `<div class="ask" lang="en">${esc(x.q)}</div>`}
  <div class="row wrapf"><button class="btn small" data-a="say" data-v="ask">${I('vol')}${c.t === 'x' ? 'Matnni tinglash' : 'Qayta eshitish'}</button>${c.t === 'x' && SR ? `<button class="btn small" data-a="read">${I('mic')}Inglizcha o‘qib tekshirish</button>` : ''}${c.t !== 'x' ? `<button class="btn small" data-a="hint">Savol tarjimasi</button>` : ''}</div><p id="hint" class="mut" hidden>${esc(x.u)}</p><div id="rd"></div></section>
  ${ANS.err ? `<div class="note bad">${ERR[ANS.err]}</div>` : ''}
  ${m === 'text' ? `<textarea id="ta" class="field" placeholder="${c.t === 'x' ? 'O‘zbekcha tarjimani yozing' : 'Javobni inglizcha yozing'}" aria-label="Javob">${esc(ANS.draft || '')}</textarea><button class="btn pri" data-a="sub">Tekshirish</button>` :
      `<div class="micbox"><button class="mic" id="mic" data-a="rec" aria-label="Gapirishni boshlash">${I('mic')}</button><p class="b" id="ml">${m === 'auto' ? 'Bosing va gapiring' : 'Bosing, ovozingiz yoziladi'}</p><div class="live" id="lv" hidden></div>${m === 'audio' ? `<p class="mut sm">${c.t === 'x' && isIOS ? 'iPhone o‘zbekcha nutqni avtomatik tanimasligi mumkin. ' : ''}Yozib bo‘lgach, o‘zingizni eshitib, fikrlar ro‘yxati bo‘yicha belgilaysiz.</p>` : ''}</div>`}
  <div class="seg" role="group" aria-label="Javob usuli">${modes.map(([v, n]) => `<button aria-pressed="${m === v}" data-a="mode" data-v="${v}">${n}</button>`).join('')}</div>
  <button class="btn line" data-a="skip">Bilmayman, javobni ko‘rsat</button></div>`; };
ACT.hint = () => { const h = $('#hint'); h.hidden = !h.hidden; };
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function micUi(on, label) { const b = $('#mic'); if (!b) return; b.classList.toggle('on', on); b.innerHTML = I(on ? 'stop' : 'mic'); b.setAttribute('aria-label', on ? 'To‘xtatish' : 'Gapirishni boshlash'); $('#ml').textContent = label; const l = $('#lv'); l.hidden = !on; if (on) l.innerHTML = `<span class="mut">${ANS.mode === 'auto' ? 'Tinglayapman…' : 'Yozilyapti…'}</span>`; }
function record(c, x, SS) { const uz = c.t === 'x'; ANS.err = ''; $$('.note.bad').forEach(n => n.remove());
  Rec.start({ mode: ANS.mode, lang: uz ? 'uz-UZ' : 'en-US', onstart() { micUi(true, 'Tugatgach, bosing'); clearInterval(RUN.tick); const t0 = Date.now(), L = limit(c.t); RUN.tick = setInterval(() => { const s = (Date.now() - t0) / 1000; if (S.timer) { const el = $('#tm'), left = L - s; if (el) { el.textContent = mmss(left); el.classList.toggle('low', left <= 10); } if (left <= 0) { clearInterval(RUN.tick); Rec.stop(); } } else { const m = $('#ml'); if (m && Rec.live) m.textContent = `Tugatgach, bosing · ${mmss(s)}`; } }, 500); },
    ontext(t) { const l = $('#lv'); if (l) { l.textContent = t; l.scrollTop = 1e6; } },
    onerr(code) { clearInterval(RUN.tick); ANS.err = code; if (code === 'lang') { ANS.mode = canRec ? 'audio' : 'text'; if (uz) { S.uzMode = ANS.mode; save(); } } else if (code === 'other') ANS.mode = canRec ? 'audio' : 'text'; render(1); },
    ondone(r) { clearInterval(RUN.tick); if (ANS.mode === 'audio') { RUN.audio = r.url; RUN.st = 'self'; render(); } else judge(r); } }); }
function readAloud(SS) { if (Rec.live) return Rec.stop(); const box = $('#rd'); box.innerHTML = '<div class="live" id="rl"><span class="mut">Matnni inglizcha ovoz chiqarib o‘qing…</span></div><button class="btn small" style="margin-top:10px" data-a="read">O‘qib bo‘ldim</button>'; const ref = SS.map(s => s.e).join(' ');
  Rec.start({ mode: 'auto', lang: 'en-US', ontext(t) { const l = $('#rl'); if (l) { l.textContent = t; l.scrollTop = 1e6; } }, onerr(c) { box.innerHTML = `<div class="note bad">${ERR[c]}</div>`; }, ondone(r) { const e = Engine.evalRead(ref, r.text); box.innerHTML = `<div class="note info"><b>O‘qish: ${e.score}%.</b> Belgilangan so‘zlar eshitilmadi yoki boshqacha eshitildi:<div class="passage" lang="en" style="margin-top:8px">${e.words.map(w => w.ok ? esc(w.w) : `<span class="miss">${esc(w.w)}</span>`).join(' ')}</div></div>`; } }); }

/* o'zi tekshirish */
function selfHtml(c, x, SS) { const R = RUN.selfR = RUN.selfR && RUN.selfR.key === RUN.i + c.t + c.id ? RUN.selfR : { key: RUN.i + c.t + c.id, on: {} };
  const L = c.t === 'x' ? SS.map((s, i) => [i, s.e, s.u]) : x.k.map((k, i) => [i, k[0], '']); SAY.ans = c.t === 'q' ? x.a : c.t === 'w' ? [x.d] : SS.map(s => s.e);
  act.t = v => { R.on[v] = ((R.on[v] || 0) + 1) % (c.t === 'x' ? 3 : 2); render(1); }; act.all = () => { L.forEach(([i]) => R.on[i] = 1); render(1); };
  act.done = () => { const val = i => R.on[i] === 1 ? 1 : R.on[i] === 2 ? .5 : 0; let sc; if (c.t === 'x') { const n = SS.reduce((a, s) => a + s.k.length, 0); sc = Math.round(100 * SS.reduce((a, s, i) => a + val(i) * s.k.length, 0) / n); } else { const w = x.kw, tot = w.reduce((a, b) => a + b, 0) * (c.t === 'q' ? .7 : .78); sc = Math.round(100 * Math.min(1, w.reduce((a, b, i) => a + val(i) * b, 0) / tot)); } setRes({ self: true, score: sc, text: '', audio: RUN.audio }); };
  return `<h1>O‘zingizni tekshiring</h1>${RUN.audio ? `<section class="card stack"><h2>Sizning ovozingiz</h2><audio controls src="${RUN.audio}"></audio></section>` : ''}<section class="card"><div class="row between"><h2>${c.t === 'x' ? 'Qaysi gaplarni to‘g‘ri tarjima qildingiz?' : 'Qaysi fikrlarni aytdingiz?'}</h2></div><p class="mut sm" style="margin:4px 0 8px">${c.t === 'x' ? 'Bir marta bosing – to‘liq, ikki marta – qisman.' : 'Aytganlaringizni belgilang.'}</p>
  ${L.map(([i, a, b]) => `<button class="li" style="padding:11px 0" data-a="t" data-v="${i}" aria-pressed="${!!R.on[i]}"><span class="grow"><span lang="en">${esc(a)}</span>${b ? `<small>${esc(b)}</small>` : ''}</span><span class="tag" style="${R.on[i] === 1 ? 'background:var(--ok-bg);color:var(--ok)' : R.on[i] === 2 ? 'background:var(--mid-bg);color:var(--mid)' : ''}">${R.on[i] === 1 ? (c.t === 'x' ? 'To‘liq' : 'Aytdim') : R.on[i] === 2 ? 'Qisman' : 'Yo‘q'}</span></button>`).join('')}</section>
  <button class="btn line" data-a="all">Hammasini belgilash</button><button class="btn pri" data-a="done">Ballni hisoblash</button>`; }

function judge(r) { TTS.stop(); clearInterval(RUN.tick); const { c, x, S: SS } = cur(); const e = c.t === 'x' ? Engine.evalUz(SS, r.text) : Engine.evalEn({ t: c.t, id: c.id, k: x.k, kw: x.kw }, r.text); e.audio = r.url; e.dur = r.dur; e.skip = r.skip; setRes(e); }
function setRes(e) { RUN.res[RUN.i] = e; RUN.selfR = null; const c = RUN.items[RUN.i]; if (c.s == null) { const k = uid(c.t, c.id), s = mem.stat[k] || { n: 0, best: 0 }; mem.stat[k] = { n: s.n + 1, last: e.score, best: Math.max(s.best, e.score) }; } keep(); save();
  if (RUN.mode === 'exam' && S.fb === 'end') return nextItem(); beep(e.score >= 70 ? 'good' : 'bad'); RUN.st = 'res'; render(); if (S.readAns) setTimeout(() => RUN.st === 'res' && SAY.ans && TTS.play(SAY.ans, i => $$('[data-sent="ans"]').forEach((n, k) => n.classList.toggle('say', k === i))), 700); }
function nextItem() { TTS.stop(); Rec.kill(); if (RUN.i + 1 >= RUN.items.length) return finishRun(); RUN.i++; RUN.st = 'ask'; keep(); render(); }
ACT.next = nextItem; ACT.retry = () => { TTS.stop(); Rec.kill(); RUN.st = 'ask'; lastKey = ''; render(); };
ACT.exit = () => { TTS.stop(); const f = RUN.from; RUN.items = []; if (f && !/run/.test(f)) location.hash = f; else go('home'); };
function hl(e) { if (!e.text) return ''; const on = new Set(); (e.uz ? e.sents.flatMap(s => s.ideas) : e.ideas).forEach(i => i.ok && i.at.forEach(a => on.add(a))); return e.words.map((w, i) => on.has(i) ? `<mark>${esc(w)}</mark>` : esc(w)).join(' '); }
function hydrate(e, c, x, SS) { if (!e || e.self || e.ideas || e.sents) return e; const f = c.t === 'x' ? Engine.evalUz(SS, e.text || '') : Engine.evalEn({ t: c.t, id: c.id, k: x.k, kw: x.kw }, e.text || ''); f.score = e.score; f.skip = e.skip; return f; }

function resultHtml(e, c, x, SS, ro) { e = hydrate(e, c, x, SS); const g = Engine.grade(e.score), t = c.t; SAY.ans = t === 'q' ? x.a : t === 'w' ? [x.d, x.x] : SS.map(s => s.e);
  act.said = v => { if (t === 'x') { const [a, b] = v.split('.'); e.sents[a].ideas[b].ok = true; Engine.finishUz(e); } else { e.ideas[v].ok = true; Engine.finish(e); } RUN.res[RUN.i] = e; const k = uid(c.t, c.id); if (c.s == null && mem.stat[k]) { mem.stat[k].last = e.score; mem.stat[k].best = Math.max(mem.stat[k].best, e.score); } keep(); save(); render(1); };
  act.ai = () => copy(aiPrompt(e, c, x, SS), 'Nusxalandi. ChatGPT yoki Claude’ga joylang');
  const head = `<section class="card c${g.g}"><div class="score"><div class="ring" style="--v:${e.score}">${e.score}</div><div><h1>${e.skip ? 'Javob berilmadi' : `Baho: ${g.g}, ${g.t}`}</h1><p class="mut">${e.self ? 'O‘zingiz belgilagan natija' : t === 'x' ? `${e.sents.filter(s => s.state === 'ok').length} / ${e.sents.length} gap mazmuni to‘liq` : `${e.hits} / ${e.total} asosiy fikr aytildi`}</p></div></div></section>`;
  const q = `<div><span class="tag ${t}">${T[t].one}</span><p class="b" lang="en" style="font-size:18px;margin-top:8px">${esc(x.q)}</p></div>`;
  const heard = e.text || e.audio ? `<section class="card stack" style="gap:10px"><h2>Siz aytdingiz</h2>${e.text ? `<p ${t === 'x' ? '' : 'lang="en"'}>${hl(e)}</p>` : ''}${e.audio ? `<audio controls src="${e.audio}"></audio>` : ''}</section>` : '';
  const trap = e.traps && e.traps.length ? `<div class="note bad">${e.traps.map(esc).join('<br>')}</div>` : '';
  let body = '';
  if (!e.self && t !== 'x' && !e.skip) { const ok = e.ideas.map((z, i) => [z, i]).filter(z => z[0].ok), no = e.ideas.map((z, i) => [z, i]).filter(z => !z[0].ok);
    body = `${ok.length ? `<section class="card"><h2 style="margin-bottom:10px">To‘g‘ri aytganlaringiz</h2><div class="keys" lang="en">${ok.map(([z]) => `<span class="key okk">${I('ok')}${esc(z.at && z.at.length ? z.at.map(i => e.words[i].replace(/[.,!?;:]+$/, '')).join(' ').toLowerCase() : z.label)}</span>`).join('')}</div></section>` : ''}
    ${no.length ? `<section class="card"><h2>${e.score >= 100 ? 'Yana qo‘shish mumkin edi' : 'Tushib qolgan fikrlar'}</h2>${no.map(([z, i]) => `<div class="idea no">${I('no')}<span class="grow" lang="en">${esc(z.label)}${z.alts.length > 1 ? `<span class="mut sm"> (${esc(z.alts.slice(1, 3).join(', '))})</span>` : ''}</span>${ro ? '' : `<button data-a="said" data-v="${i}">Aytgandim</button>`}</div>`).join('')}</section>` : ''}
    ${e.tips.length ? `<section class="card"><h2 style="margin-bottom:6px">Grammatika</h2>${e.tips.map(z => `<p style="padding:5px 0">${esc(z)}</p>`).join('')}</section>` : ''}`; }
  if (!e.self && t === 'x' && !e.skip) body = `<section class="card stack"><h2>Gaplar bo‘yicha</h2>${e.sents.map((s, i) => { const no = s.ideas.map((z, j) => [z, j]).filter(z => !z[0].ok); return `<div class="sres ${s.state}"><p lang="en" class="sm">${esc(s.e)}</p><p style="margin-top:4px">${esc(s.u)}</p>${s.state !== 'ok' ? `<p class="sm" style="margin-top:6px;color:var(--no)">Yetishmadi: ${no.map(([z, j]) => ro ? esc(z.label) : `<button class="key" style="min-height:36px" data-a="said" data-v="${i}.${j}" aria-label="${esc(z.label)} – aytgandim">${esc(z.label)}</button>`).join(' ')}</p>` : ''}</div>`; }).join('')}${ro || e.sents.every(s => s.state === 'ok') ? '' : '<p class="mut sm">Aytgan bo‘lsangiz-u, sayt eshitmagan bo‘lsa, o‘sha so‘zni bosing.</p>'}</section>`;
  const model = t === 'x' && !e.self && !e.skip ? '' : `<section class="card"><h2 style="margin-bottom:6px">To‘g‘ri javob</h2>${t === 'q' ? sents('ans', x.a, x.t) : t === 'w' ? sents('ans', [x.d, x.x], [x.ud, x.ux]) : sents('ans', SS.map(s => s.e), SS.map(s => s.u))}<div style="margin-top:12px">${sayBtn('ans', 'To‘g‘ri javobni eshitish')}</div></section>`;
  const last = RUN.i + 1 >= RUN.items.length;
  return head + q + trap + heard + body + model + (ro ? '' : `<div class="two"><button class="btn" data-a="retry">${I('redo')}Qayta urinish</button>${RUN.items.length === 1 ? '<button class="btn pri" data-a="exit">Tugatish</button>' : `<button class="btn pri" data-a="next">${last ? 'Yakunlash' : 'Keyingisi'}</button>`}</div>${e.text ? `<button class="btn line" data-a="ai">${I('copy')}AI’ga tekshirtirish uchun nusxalash</button>` : ''}`); }
function aiPrompt(e, c, x, SS) { const m = c.t === 'q' ? x.a.join(' ') : c.t === 'w' ? x.d : SS.map(s => s.e).join(' ');
  return c.t === 'x' ? `Men ingliz tilidan og‘zaki imtihonga tayyorlanyapman. Quyidagi inglizcha matnni og‘zaki o‘zbekchaga tarjima qildim. Tarjimam mazmunni to‘liq yetkazganini tekshir, xato va tushib qolgan joylarni ko‘rsat, 100 ballik tizimda bahola. Javobni o‘zbekcha yoz.\n\nMATN: ${m}\n\nMENING TARJIMAM (nutqdan yozib olingan): ${e.text}` : `Men ingliz tilidan og‘zaki imtihonga tayyorlanyapman. Javobimni mazmun, grammatika va lug‘at bo‘yicha tekshir, xatolarni tushuntir, yaxshiroq variant ber va 100 ballik tizimda bahola. Izohlarni o‘zbekcha yoz.\n\n${c.t === 'q' ? 'SAVOL' : 'TUSHUNTIRILADIGAN IBORA'}: ${x.q}\n\nMENING JAVOBIM (nutqdan yozib olingan, tinish belgilari yo‘q): ${e.text}\n\nNAMUNAVIY JAVOB: ${m}`; }

/* ================= Yakun ================= */
let FIN = null;
function finishRun() { const R = RUN.res, n = RUN.items.length, avg = Math.round(R.reduce((a, r) => a + (r ? r.score : 0), 0) / n); FIN = { items: RUN.items, res: R, avg, mode: RUN.mode };
  if (RUN.mode === 'exam') { mem.hist.push({ d: Date.now(), s: avg, n }); mem.hist = mem.hist.slice(-60); mem.sess = null; save(); } beep(avg >= 70 ? 'good' : 'bad'); RUN.items = []; go('final'); }
V.final = () => { if (!FIN) { setTimeout(() => go('home')); return ''; } const g = Engine.grade(FIN.avg), bad = FIN.items.filter((_, i) => FIN.res[i].score < 70); SAY = {};
  act.redo = () => startRun(bad.map(z => ({ ...z })), 'weak'); act.see = v => go('review/' + v);
  const by = ['q', 'w', 'x'].map(t => { const L = FIN.items.map((z, i) => z.t === t ? FIN.res[i].score : null).filter(z => z != null); return L.length ? [t, Math.round(L.reduce((a, b) => a + b) / L.length)] : null; }).filter(Boolean);
  return `<div class="wrap stack"><h1>Bilet yakunlandi</h1><section class="card c${g.g}"><div class="score"><div class="ring" style="--v:${FIN.avg}">${FIN.avg}</div><div><h1>Baho: ${g.g}, ${g.t}</h1><p class="mut">${by.map(([t, s]) => `${T[t].n}: ${s}`).join(' · ')}</p></div></div></section>
  <div class="list">${FIN.items.map((z, i) => { const r = FIN.res[i], gg = Engine.grade(r.score).g; return `<button class="li" data-a="see" data-v="${i}"><span class="grow"><span class="b" lang="en">${esc(it(z.t, z.id).q)}</span><small>${T[z.t].one}</small></span><span class="b num c${gg}" style="color:var(--c)">${r.score}</span>${I('next')}</button>`; }).join('')}</div>
  ${bad.length ? `<button class="btn pri" data-a="redo">${I('redo')}Xatolarni qayta ishlash (${bad.length})</button>` : ''}<button class="btn ${bad.length ? '' : 'pri'}" data-a="start">Yangi bilet</button><button class="btn line" data-a="share" data-v="Ingliz tilidan og‘zaki nazorat mashqida ${FIN.avg} ball oldim. Siz ham sinab ko‘ring!">${I('share')}Telegramda ulashish</button></div>${tabs('exam')}`; };
V.review = i => { i = +i; if (!FIN || !FIN.items[i]) { setTimeout(() => go('home')); return ''; } SAY = {}; const c = FIN.items[i], x = it(c.t, c.id); act.back = () => go('final'); return `<div class="wrap run stack">${bar('Javob tahlili')}${resultHtml(FIN.res[i], c, x, c.t === 'x' ? (c.s == null ? x.s : [x.s[c.s]]) : null, true)}<button class="btn" data-a="go" data-v="final">Natijalarga qaytish</button></div>`; };

/* ================= Natijalar ================= */
V.stats = () => { const H = mem.hist, L = Object.entries(mem.stat), avg = L.length ? Math.round(L.reduce((a, [, s]) => a + s.last, 0) / L.length) : 0, weak = L.filter(([, s]) => s.last < 70).sort((a, b) => a[1].last - b[1].last);
  return `<div class="wrap stack">${plain('Natijalar')}${L.length ? `<section class="card two"><div><p class="mut sm">Oxirgi ballar o‘rtachasi</p><p style="font-size:30px;font-weight:750" class="num">${avg}</p></div><div><p class="mut sm">Javob berilgan topshiriq</p><p style="font-size:30px;font-weight:750" class="num">${L.length} / 295</p></div></section>` : `<div class="card stack"><h2>Hali natija yo‘q</h2><p class="mut">Birinchi biletni topshiring, ballaringiz shu yerda ko‘rinadi.</p><button class="btn pri" data-a="start">Biletni boshlash</button></div>`}
  ${H.length ? `<section class="card"><h2>So‘nggi biletlar</h2><div class="hist" style="margin-top:14px" role="img" aria-label="Biletlar bali: ${H.slice(-14).map(h => h.s).join(', ')}">${H.slice(-14).map(h => `<i class="c${Engine.grade(h.s).g}" style="height:${Math.max(4, h.s)}%"></i>`).join('')}</div>${H.slice(-5).reverse().map(h => { const d = new Date(h.d), z = n => String(n).padStart(2, '0'); return `<div class="set" style="min-height:44px"><span class="mut num">${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}, ${z(d.getHours())}:${z(d.getMinutes())}</span><span class="b num">${h.s}</span></div>`; }).join('')}</section>` : ''}
  ${weak.length ? `<section class="stack" style="gap:10px"><div class="row between"><h2>Ustida ishlash kerak</h2><button class="btn small" data-a="weak">Mashq qilish</button></div><div class="list">${weak.slice(0, 20).map(([k, s]) => { const x = it(k[0], +k.slice(1)); return `<button class="li" data-a="go" data-v="item/${k[0]}/${x.id}"><span class="grow"><span class="b" lang="en">${esc(x.q)}</span><small>${T[k[0]].one}</small></span><span class="b num" style="color:var(--no)">${s.last}</span></button>`; }).join('')}</div></section>` : ''}</div>${tabs('stats')}`; };

/* ================= Sozlama va yordam ================= */
V.settings = () => { let sure = false; act.reset = (_, b) => { if (!sure) { sure = true; b.textContent = 'Aniqmi? Yana bir marta bosing'; return; } mem = JSON.parse(JSON.stringify(DEF)); mem.set = S; save(); toast('Natijalar o‘chirildi'); render(); };
  act.back = () => RUN.items.length ? go('run') : go('home'); act.test = () => TTS.play([introOf(voiceNow())]);
  return `<div class="wrap stack">${bar('Sozlamalar')}<section class="card stack"><h2>Ko‘rinish</h2>${seg('theme', [['auto', 'Avto'], ['light', 'Yorug‘'], ['dark', 'Tungi']], 'Ko‘rinish')}</section>
  <section class="card"><h2>Ovoz</h2>${sw('speak', 'Savolni ovozda o‘qish')}${sw('readAns', 'To‘g‘ri javobni o‘zi o‘qisin')}${sw('sound', 'Tugma va natija tovushlari')}<button class="set" style="width:100%;text-align:left" data-a="go" data-v="voices"><span><span class="b">O‘qiydigan ovoz</span><span class="mut sm" style="display:block">${voiceNow().n}, ${voiceNow().a.toLowerCase()}</span></span><span class="mut">${I('next')}</span></button><div class="stack" style="margin-top:10px">${seg('rate', [[.7, 'Sekin'], [.9, 'O‘rtacha'], [1.05, 'Tez']], 'Tezlik')}<button class="btn line" data-a="test">${I('vol')}Ovozni sinash</button></div></section>
  <button class="btn line" data-a="go" data-v="help">${I('help')}Yordam</button><button class="btn line" style="color:var(--no)" data-a="reset">Natijalarni o‘chirish</button></div>`; };
let voBack = 'home';
V.voices = () => { act.back = () => go(voBack); const cur = voiceNow().id;
  act.hear = (id, b) => { if (b.dataset.speaking) return TTS.stop(); TTS.play([introOf(VOICES.find(z => z.id === id))], i => { if (i < 0) b.removeAttribute('data-speaking'); }, null, id); b.dataset.speaking = 1; };
  act.pickv = id => { S.vo = id; save(); TTS.stop(); render(1); toast(`${voiceNow().n} tanlandi`); };
  const row = v => `<div class="set vo"><button class="ic hear" data-a="hear" data-v="${v.id}" aria-label="${v.n} ovozini eshitish"><span class="p">${I('vol')}</span><span class="s">${I('stop')}</span></button><div class="grow"><div class="b">${v.n}</div><div class="mut sm">${v.a}</div></div>${v.id === cur ? `<span class="btn small done">${I('ok')}Tanlangan</span>` : `<button class="btn small" data-a="pickv" data-v="${v.id}" aria-label="${v.n} ovozini tanlash">Tanlash</button>`}</div>`;
  return `<div class="wrap stack">${bar('O‘qiydigan ovoz')}<p class="mut">Karnay belgisini bosing, ovoz o‘zini tanishtiradi. Yoqqanini tanlang, butun saytni shu ovoz o‘qiydi.</p>
  <section class="card">${VOICES.map(row).join('')}</section></div>`; };
V.help = () => { const d = (t, b) => `<details class="card"><summary>${t}${I('down')}</summary><div class="stack" style="gap:8px;padding-top:6px">${b}</div></details>`;
  return `<div class="wrap stack">${bar('Yordam')}${envNote()}${d('Qanday tayyorlanaman?', '<p>1. O‘rganish bo‘limida javobni tinglang va tarjimasi bilan o‘qing.</p><p>2. “Inglizchasini yashirish”ni yoqib, o‘zbekchasiga qarab ayting.</p><p>3. “Ovozda javob berish” orqali tekshiring.</p><p>4. Nazorat bo‘limida to‘liq bilet yeching.</p>')}
  ${d('Mikrofon ishlamayapti', '<p>Android’da Chrome, iPhone’da Safari’dan oching. Telegram ichidagi oynada mikrofon ishlamasligi mumkin.</p><p>Brauzer ruxsat so‘raganda “Ruxsat berish”ni bosing. Avval rad etgan bo‘lsangiz, manzil satri yonidagi sayt sozlamalaridan mikrofonni yoqing.</p><p>“Avtomatik” usulda gapingiz matnga aylantirilib tekshiriladi. “Ovoz yozish”da ovozingiz yoziladi, uni qayta eshitib, o‘zingiz belgilaysiz. Ikkalasi ham ishlamasa, “Yozib kiritish”ni tanlang.</p>')}
  ${d('Ovoz chiqmayapti', '<p>Telefon ovozini balandlating va iPhone’da ovozsiz rejimni o‘chiring. Sozlamalarda boshqa inglizcha ovozni tanlab ko‘ring.</p>')}
  ${d('Ball qanday qo‘yiladi?', '<p>Savolda: 65 ball asosiy fikrlar, 20 ball javobning to‘liqligi, 15 ball tipik grammatik xatolar yo‘qligi uchun.</p><p>Iborada: 80 ball ma’no, 10 ball to‘liqlik, 10 ball grammatika.</p><p>Matnda: har bir gapning asosiy fikrlari yetkazilgani tekshiriladi.</p><p>90 dan 5, 70 dan 4, 60 dan 3. Bu taxminiy baho: sayt so‘z va iboralarni solishtiradi, talaffuzni baholamaydi. Imtihonda bahoni o‘qituvchi qo‘yadi.</p>')}
  ${d('Ma’lumotlarim qayerda saqlanadi?', '<p>Natijalar faqat shu brauzerning o‘zida saqlanadi, saytning serveri yo‘q. Avtomatik tanishda ovozingizni brauzer ishlab chiqaruvchisi (Google yoki Apple) xizmati matnga aylantiradi.</p>')}
  ${d('Javoblar qayerdan olingan?', '<p>Business Vocabulary in Use (Cambridge), The Business (Macmillan) va New English for Business and Economics darsliklari hamda umumiy biznes bilimlari asosida tuzilgan. Har bir javob tagida manbasi yozilgan. Fikr so‘raladigan savollarda bu namuna, o‘z fikringizni aytishingiz mumkin.</p>')}</div>`; };

render();
if (isWeb && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
