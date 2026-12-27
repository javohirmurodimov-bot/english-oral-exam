/* Grammatika tekshiruvi: og'zaki javobdagi (tinish belgisiz) matndan ko'p uchraydigan xatolarni topadi.
   check(matn) -> [{from, to, msg, w, at}] : aytilgan bo'lak, to'g'ri shakli, sababi, og'irligi, so'zlar o'rni. Shubhali joyda jim turadi. */
const Gram = (() => {
  const L = s => s.trim().split(/\s+/), S = s => new Set(L(s)), has = (set, w) => w !== undefined && set.has(w);

  /* ---------- Lug'at ---------- */
  const IRR = {}; // fe'l -> [o'tgan zamon, 3-shakl]
  L(`be:was:been become:became:become begin:began:begun break:broke:broken bring:brought build:built buy:bought catch:caught choose:chose:chosen come:came:come cost:cost cut:cut deal:dealt do:did:done
    draw:drew:drawn drink:drank:drunk drive:drove:driven eat:ate:eaten fall:fell:fallen feel:felt fight:fought find:found forget:forgot:forgotten get:got give:gave:given go:went:gone grow:grew:grown have:had hear:heard
    hide:hid:hidden hit:hit hold:held hurt:hurt keep:kept know:knew:known lead:led learn:learned leave:left lend:lent let:let lose:lost make:made mean:meant meet:met pay:paid put:put read:read rise:rose:risen run:ran:run
    say:said see:saw:seen seek:sought sell:sold send:sent set:set shut:shut sit:sat sleep:slept speak:spoke:spoken spend:spent spread:spread stand:stood steal:stole:stolen take:took:taken teach:taught tell:told
    think:thought lay:laid fly:flew:flown sing:sang:sung throw:threw:thrown understand:understood wake:woke:woken wear:wore:worn win:won withdraw:withdrew:withdrawn write:wrote:written`)
    .forEach(x => { const [b, p, q] = x.split(':'); IRR[b] = [p, q || p]; });
  // VU – deyarli faqat fe'l; VA – ot ham bo'la oladi (ehtiyot bo'linadi)
  const VU = S(`accept achieve add adapt advertise afford agree allow analyse apologise appear apply arrive ask attend attract avoid become begin believe belong borrow bring build buy calculate carry choose collect come communicate
    compare compete complain connect consider consist contain continue convince create decide deliver depend describe develop discuss divide earn employ encourage enjoy enter exist expand expect explain find finish follow forget get give go
    grow happen have hear hire improve include inform introduce invest invite keep know learn leave lend listen live lose make maintain manage mean meet motivate negotiate obey occur operate organise organize owe own pay persuade predict
    prefer prepare prevent promote protect prove provide publish realise receive recognise recommend reduce refuse remember remove repeat replace require rise say see seem sell send serve solve speak spend steal succeed suggest survive
    take teach tell think throw translate understand want wear write attract satisfy produce cooperate criticise react relax respond appreciate check choose cancel obtain raise save lead eat participate educate define determine distribute`);
  const VA = S(`work need use plan offer help cost order change control increase decrease support start stop share show sign stay trade export import market supply demand return repair rent risk result promise profit visit open close test
    train travel trust love like look talk turn try hope hold call move study answer cause cover damage design drive drink fight hurt influence guarantee interest limit list measure name note place play point post practise practice print
    process progress push rate reach reply report request research respect rest review run search set ship shop sleep smile speed step store target tax track transfer transport treat value vote walk watch waste wish wait win worry pack label
    fill pass phone email contact balance benefit charge experience function schedule focus lower deal lay fly sing exchange`);
  Object.keys(IRR).forEach(v => { if (v !== 'be' && v !== 'do' && !VU.has(v)) VA.add(v); });
  const DBL = S('get put run stop plan cut set sit let win begin forget prefer shop swim drop hit travel cancel control refer transfer rob bet dig chat label');
  const ES = /(s|x|z|ch|sh)$/, CY = /[^aeiou]y$/;
  const s3 = v => v === 'have' ? 'has' : v === 'do' ? 'does' : v === 'go' ? 'goes' : v === 'be' ? 'is' : ES.test(v) ? v + 'es' : CY.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
  const ing = v => v === 'be' ? 'being' : /ie$/.test(v) ? v.slice(0, -2) + 'ying' : /[^eoy]e$/.test(v) ? v.slice(0, -1) + 'ing' : (DBL.has(v) ? v + v.slice(-1) : v) + 'ing';
  const past = v => IRR[v] ? IRR[v][0] : /e$/.test(v) ? v + 'd' : CY.test(v) ? v.slice(0, -1) + 'ied' : (DBL.has(v) ? v + v.slice(-1) : v) + 'ed';
  const pp = v => IRR[v] ? IRR[v][1] : past(v);
  const V = new Map(), put = (k, b, f) => { if (!V.has(k)) V.set(k, {}); const o = V.get(k); if (!o[f]) o[f] = b; };
  [...VU, ...VA, 'do'].forEach(v => { put(v, v, 'b'); put(s3(v), v, 's'); put(ing(v), v, 'g'); put(past(v), v, 'd'); put(pp(v), v, 'n'); });
  const form = (w, f) => { const o = V.get(w); return o && o[f]; };              // so'z shu shakldagi fe'lmi: asosini qaytaradi
  const vb = w => form(w, 'b'), vs = w => form(w, 's'), vg = w => form(w, 'g'), vd = w => form(w, 'd'), vn = w => form(w, 'n');
  const pure = v => VU.has(v);

  const UNC = S(`money information equipment advice knowledge furniture homework research software feedback traffic competition experience work food water time energy electricity technology trade marketing advertising logistics news trust honesty quality
    unemployment inflation communication teamwork progress luck health education help support pollution waste packaging training transport transportation insurance growth demand supply profit revenue income cash business ethics stock staff
    production interest safety success happiness freedom stress plastic paper respect loyalty management leadership security clothing behaviour behavior`);
  const NC = S(`advantage disadvantage problem reason company country customer client consumer product worker employee employer manager leader boss job skill idea question answer mistake rule law price cost shop store market factory firm bank student
    teacher candidate interview meeting document contract report plan goal result project partner supplier competitor investor entrepreneur businessman owner machine computer car house flat building office city place thing way method type kind form
    example factor risk tax loan debt payment bill invoice order package box bottle bag phone call letter email message website advertisement advert brand logo slogan campaign discount service tool language culture tradition word book course
    lesson exam test year month week day hour minute dollar team group department branch organisation organization industry sector field area region exchange level step stage point topic subject item unit number decision choice opportunity possibility ability
    feature function need benefit rate currency resource material investment salary wage bonus career profession position relationship conflict disagreement argument agreement deal negotiation complaint suggestion recommendation proposal solution
    failure challenge difficulty difference similarity change improvement effect impact source channel network survey questionnaire review comment opinion view feeling emotion friend colleague neighbour parent expert specialist lawyer accountant
    engineer doctor driver passenger tourist visitor user member listener speaker presenter presentation slide picture chart graph table story joke fact robot warehouse truck ship plane train lorry route road economy government person man woman
    child seller buyer producer exporter importer chairperson director purpose aim law restaurant cafe business hotel farm school university hospital village town world process system strategy habit hobby gift chance task duty responsibility
    barrier border tariff quota fee percentage sum period date deadline page sentence paragraph line label container economist programmer designer founder assistant secretary farmer translator analyst trader writer blogger influencer trainer winner reputation trend style size colour aspect detail dream certificate event conference trip ticket passport consequence requirement standard instruction incentive habit belief norm`);
  const PLU = S('ethics politics economics logistics statistics physics mathematics media police');
  const PL = { person: 'people', man: 'men', woman: 'women', child: 'children', businessman: 'businessmen' };
  const plural = n => PL[n] || (ES.test(n) ? n + 'es' : CY.test(n) ? n.slice(0, -1) + 'ies' : n + 's');
  const NP = new Map(); NC.forEach(n => NP.set(plural(n), n)); ['goods', 'clothes', 'sales', 'savings', 'customs', 'earnings'].forEach(n => NP.set(n, n)); NP.set('persons', 'person');
  const HUM = S('person man woman manager leader boss employee employer worker customer client consumer producer seller buyer exporter importer entrepreneur businessman owner partner investor supplier student teacher candidate speaker presenter chairperson director friend colleague expert specialist lawyer accountant engineer doctor driver tourist visitor user member listener competitor child economist programmer designer founder assistant secretary farmer translator analyst trader writer blogger influencer trainer winner');
  // artiklsiz aytib bo'lmaydigan aniq otlar
  const ART = new Set([...HUM].concat(L('company country firm shop store factory place document type way system group list organisation organization building agreement contract letter machine idea problem situation bank tool method skill job product kind sum period fee amount restaurant cafe hotel school university number city reason question mistake advantage disadvantage decision discount car house website phone computer meeting')));
  const UK = S('company country city shop market world office school university region area village town');
  const ADJB = L('cheap high low large great small fast quick easy hard strong weak old new rich poor long short safe clean young happy busy healthy simple smart tall wide deep dark light nice rude loud slow bright calm cool lazy tough big hot cold early late near close fresh clear fair kind risky lucky funny noisy wealthy heavy tidy');
  const er = a => a === 'big' ? 'bigger' : a === 'hot' ? 'hotter' : /y$/.test(a) ? a.slice(0, -1) + 'ier' : /e$/.test(a) ? a + 'r' : a + 'er', est = a => er(a).slice(0, -1) + 'st';
  const CMP = new Map(ADJB.map(a => [er(a), a])), SUP = new Map(ADJB.map(a => [est(a), a])); CMP.set('better', 'good'); CMP.set('worse', 'bad'); SUP.set('best', 'good'); SUP.set('worst', 'bad');
  const ADJL = S(`important difficult expensive useful useless necessary possible impossible dangerous popular famous successful profitable beautiful friendly polite honest responsible interesting interested boring bored different similar special
    unique comfortable convenient effective efficient productive creative flexible reliable loyal satisfied motivated qualified experienced professional confident nervous careful patient serious hungry modern available able unable afraid proud
    aware independent legal illegal local foreign international global national private public sad angry tired ready ill sick bad good sure attractive competitive essential valuable powerful risky stable unstable economic financial main common
    real right wrong own free full whole hard-working skilled talented natural human social digital online medium extra additional personal several formal clever intelligent annoyed frustrated upset`);
  const ADJ = new Set([...ADJB, ...ADJL]), isA = w => has(ADJ, w) || CMP.has(w) || SUP.has(w);
  // fe'l bo'lmagan, "to be" talab qiladigan sifatlar
  const ADJP = new Set([...ADJ].filter(a => (!V.has(a) || /^(interested|satisfied|motivated|qualified|experienced|annoyed|tired|bored|skilled|talented)$/.test(a)) && !/^(clean|clear|slow|calm|cool|warm|free|own|right|long|fast|hard|early|late|near|close|main|whole|several|medium|extra|online|high|low|deep|wide|light|kind|human|real)$/.test(a)));
  const DET = S('a an the this that these those my your his her its our their every each some any no another one'), POSS = S('my your his her its our their the');
  const NUM = S('two three four five six seven eight nine ten twenty thirty fifty hundred'), BE = S('is are am was were'), BEN = S("isn't aren't wasn't weren't");
  const MOD = S('can could will would should must may might cannot shall'), MODN = S("can't won't couldn't wouldn't shouldn't mustn't"), isM = w => has(MOD, w) || has(MODN, w);
  const AUX = new Set([...MOD, ...MODN, ...L("do does did don't doesn't didn't")]);
  const ADV = S('always usually often also never sometimes really just only still then now even already quickly easily probably definitely generally normally mostly mainly actually regularly');
  const PREP = S('of in on at to for with from by about between without into through during under over against among near inside around like than per after before behind across along upon toward towards within');
  const CONJ = S('because but so if when while that which who whom as although though unless until since where what how why whether and or whose');
  const DISC = S("example instance opinion think thinks believe believes say says said know knows means mean show shows sometimes generally moreover besides addition conclusion fact course hand also then therefore however usually today now nowadays first secondly second third firstly finally thus often maybe actually all yes no well sure that's");
  const NV = S('form conflict impact group bill book brand survey network comment view house date line border');      // ot ham, fe'l ham: they form a team, this conflicts with
  const CAUS = S('let lets letting make makes made making help helps helped helping see watch have hear');
  const SUBJP = S('i you we they'), SUBJS = S('he she it'), OBJ = { they: 'them', he: 'him', she: 'her', we: 'us', i: 'me' };
  const WH = S('what where when why how who which');
  const beOf = p => p === 'i' ? 'am' : has(SUBJS, p) ? 'is' : 'are';
  const cap = w => w === 'i' ? 'I' : w;

  /* ---------- Sabablar (o'zbekcha) ---------- */
  const M = {
    s3: 'he, she, it yoki birlikdagi ot bilan fe’lga -s qo‘shiladi', pl: 'ko‘plikdagi ot va I, you, we, they bilan fe’l -s olmaydi', bepl: 'ko‘plikdagi ot bilan are (were, have) ishlatiladi', besg: 'birlikdagi yoki sanalmaydigan ot bilan is (was, has) ishlatiladi',
    there: 'birlik oldidan there is, ko‘plik oldidan there are', evb: 'everybody, nobody, each birlik hisoblanadi: fe’l -s oladi', dont: 'he, she, it bilan doesn’t, qolganlari bilan don’t', aft: 'do, does, did dan keyin fe’lning o‘zi turadi',
    bev: 'am, is, are dan keyin oddiy fe’l kelmaydi', nobe: 'sifat yoki ot oldidan am, is, are kerak', mod: 'can, must, should, will dan keyin fe’lning o‘zi turadi, to ham, -s ham qo‘yilmaydi', mod2: 'ikkita modal fe’l yonma-yon kelmaydi', forto: 'maqsad “to + fe’l” bilan aytiladi',
    neg: 'inkor uchun do not yoki does not kerak', to: 'bu so‘zdan keyin “to + fe’l” keladi', tob: 'to dan keyin fe’lning o‘zi turadi', ing: 'predlogdan keyin fe’l -ing oladi', ing2: 'bu fe’ldan keyin -ing shakli keladi', prep: 'to‘g‘ri predlog bilan ayting', noprep: 'bu yerda predlog kerak emas',
    of: 'because of dan keyin ot keladi, gap oldidan esa because', but: 'although bor gapda but ishlatilmaydi', ifw: 'if va when dan keyin will emas, hozirgi zamon ishlatiladi', cmp: 'qisqa sifatga -er, uzuniga more qo‘shiladi, ikkalasi birga kelmaydi', very: 'qiyosiy sifat oldidan much ishlatiladi',
    oneof: 'one of the dan keyin ot ko‘plikda bo‘ladi', qpl: 'bu so‘zdan keyin ot ko‘plikda bo‘ladi', qsg: 'every, each, another dan keyin ot birlikda bo‘ladi', these: 'ko‘plik oldidan these yoki those, birlik oldidan this yoki that', much: 'sanaladigan ot bilan many, sanalmaydigan bilan much ishlatiladi', unc: 'bu ot sanalmaydi: -s ham, a ham olmaydi',
    most: '“most people” yoki “most of the people” deyiladi', who: 'odamlar haqida who ishlatiladi', a: 'birlikdagi sanaladigan ot oldidan a yoki an kerak', an: 'unli tovush oldidan an, undosh oldidan a', apl: 'ko‘plikdagi ot oldidan a yoki an qo‘yilmaydi', the: 'bu yerda the kerak',
    dneg: 'ingliz tilida bitta gapda ikkita inkor bo‘lmaydi', ind: 'gap ichidagi savolda oddiy so‘z tartibi bo‘ladi', caus: 'make va let dan keyin to qo‘yilmaydi', want: '“want somebody to do” deyiladi', coll: 'ingliz tilida bu so‘zlar shunday birikadi', pst: 'o‘tgan vaqt aytilganda fe’l ham o‘tgan zamonda bo‘ladi', pp: 'have, has dan keyin fe’lning 3-shakli keladi',
    pas: 'majhul gapda be dan keyin fe’lning 3-shakli keladi', intr: 'bu fe’l oldidan is yoki was qo‘yilmaydi', adv: 'fe’lni ravish izohlaydi: good emas, well', obj: 'bu yerda him, her, them, us shakli kerak', poss: 'egalik uchun his, her, our, their ishlatiladi', word: 'bu yerda boshqa so‘z shakli kerak', lot: 'to‘g‘ri shakli: a lot of', much2: 'really like yoki like very much deyiladi', art2: 'birlikdagi sanaladigan ot artiklsiz aytilmaydi: a yoki the kerak', it: 'ega tushib qolgan: it is deyiladi', less: 'sanaladigan ot bilan fewer ishlatiladi'
  };

  /* ---------- Iboralar (tayyor naqshlar) ---------- */
  const PP_ = '(customers|people|them|him|her|us|me|you|others|clients|employees|workers|each other|everyone|everybody)';
  const PAT = [
    [/\b(depend|depends|depended|depending) (of|from|to)\b/, '$1 on', 'prep'], [/\b(depend|depends|depended|depending) (in|at|with|for)(?= (?:(?:the|a|each|every|your|their|our|his|her|this|many|different|what|how|which) )?(?:\w+ )?(situation|situations|person|people|character|type|kind|size|quality|price|product|circumstances|conditions|condition|factors|things|manager|boss|economy|weather|you|him|her|them)\b)/, '$1 on', 'prep'],
    [/\b(consist|consists|consisted|consisting) (from|on|in|with)\b/, '$1 of', 'prep'],
    [/\b(?:interested (?:on|about|with|for|at)|(?<=\b(?:am|are|be|get|was|were|become|people|customers|very) )interesting (?:on|about|with))\b/, 'interested in', 'prep'], [/\b(am|is|are|was|were|be|become|get) interesting in\b/, '$1 interested in', 'word'],
    [new RegExp('\\b(listen|listens|listened|listening) ' + PP_ + '\\b'), '$1 to $2', 'prep'], [/\b(listen|listens|listened|listening) (the|their|your|his|our|my|music|what|feedback)\b/, '$1 to $2', 'prep'],
    [/\b(discuss|discusses|discussed|discussing) about\b/, '$1', 'noprep'],
    [/\b(explain|explains|explained|explaining) (me|him|her|us|them|you) (the|a|an|this|that|these|those|my|your|his|her|our|their|its|some|all)? ?([a-z]+)\b/, (m, a, p, d, n) => `${a} ${d ? d + ' ' : ''}${n} to ${p}`, 'prep'],
    [/\b(explain|explains|explained|explaining) (me|him|her|us|them|you|people|customers|employees|workers|clients)\b/, '$1 to $2', 'prep'],
    [/\b(say|says|said) (me|him|us|them|(?:you|her)(?= (?:that|about|what|how|why|hello|everything|something|the truth|to)\b))(?! that is)(?=\s|$)/, (m, v, p) => ({ say: 'tell', says: 'tells', said: 'told' })[v] + ' ' + p, 'word'],
    [new RegExp('\\b(tell|tells|told|telling|ask|asks|asked|asking|thank|help|helps|helped|helping) to ' + PP_ + '\\b'), '$1 $2', 'noprep'], [/\b(help|helps|helped|thank|ask|asks) to the (customer|customers|company|companies|people|client|clients|country|poor|worker|workers|manager)\b/, '$1 the $2', 'noprep'],
    [/(?<!\b(?:a|an|the|big|negative|positive|good|bad|great|strong|direct|no|its|their|any|some|this|have|has) )\b(affect|affects|affected|affecting) (?:to|on)\b/, '$1', 'noprep'], [/\b(influences|influenced|influencing) to\b/, '$1', 'noprep'],
    [/\b(afraid|scared) from\b/, '$1 of', 'prep'], [/\bresponsible of\b/, 'responsible for', 'prep'], [/\b(pay|pays|paid|paying) (more |much |special |great )?attention (on|for|at|in|about)\b/, '$1 $2attention to', 'prep'],
    [/\b(on|by|to|for|at|from) my opinion\b/, 'in my opinion', 'prep'], [/\baccording to (me|my opinion)\b/, 'in my opinion', 'prep'],
    [/\b(in|by|at) (the )?internet\b(?! (connection|speed|shop|shops|marketing|advertising|banking|sales|company|companies|user|users))/, 'on the internet', 'prep'], [/\bon internet\b/, 'on the internet', 'the'],
    [/\b(in|at) (social media|instagram|telegram|facebook|youtube|tiktok|tv|television)\b(?! (marketing|advertising|platform|platforms|posts|company|companies))/, 'on $2', 'prep'],
    [/\b(go|goes|went|going|travel|travels|move|moves|sell|sells|send|sends|export|exports|sold|sent|work|works|live|lives|study|studies|buy|buys|in|be|is|are) (?:to |in |at )abroad\b/, '$1 abroad', 'noprep'], [/\b(?:to|in|at) abroad\b/, 'abroad', 'noprep'], [/\b(?:in|at) nowadays\b/, 'nowadays', 'noprep'], [/\b(?:in|at) (yesterday|tomorrow|today|last year|last week|last month|next year|next week|next month)\b(?!')/, '$1', 'noprep'],
    [/\b(in|from|by|at) (the )?other hand\b/, 'on the other hand', 'prep'], [/\bon other hand\b/, 'on the other hand', 'the'], [/\b(from|on|in) (the )?(other|another) side\b(?= (it|they|we|people|there|the|he|she|you|i))/, 'on the other hand', 'prep'], [/\b(from|in) (the )?one (side|hand)\b/, 'on the one hand', 'prep'],
    [/\b(in|on) (the )?same time\b/, 'at the same time', 'prep'], [/\bat same time\b/, 'at the same time', 'the'], [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/, 'on $1', 'prep'], [/\bmarried with\b/, 'married to', 'prep'],
    [/\bgood in (english|russian|math|languages|speaking|selling|teaching|working|cooking|writing|making|managing|communicating)\b/, 'good at $1', 'prep'],
    [/\b(invest|invests|invested|investing) (?:to|on|at) (?!the (?:beginning|end|same|moment|start|right)\b)(the|a|an|our|their|new|this|it|them|people|education|business|technology|advertising|employees|projects|real|gold|property|shares|myself|yourself|themselves|marketing|training)\b/, '$1 in $2', 'prep'],
    [/\b(spend|spends|spent|spending) (a lot of |more |much |their |your |his |her |our |too much |less |some )?(money|time) (?:for|to)(?= (the|a|an|food|clothes|advertising|marketing|new|education|things|it|them|this|unnecessary|products|goods|travel|entertainment|restaurants|taxis)\b)/, '$1 $2$3 on', 'prep'],
    [/\b(arrive|arrives|arrived|arriving) to\b/, '$1 at', 'prep'], [new RegExp('\\b(wait|waits|waited|waiting) (the|' + PP_.slice(1) + '\\b'), '$1 for $2', 'prep'],
    [/\b(look|looks|looking|looked) (?:to|on) (the audience|the listeners|the people|people|the screen|the customer|them|him|her|me|us)\b/, '$1 at $2', 'prep'],
    [/\b(enter|enters|entered|entering) (?:to|in|into) (the market|new markets|new market|a new market|foreign markets|foreign market|the university|university|the room|the country|the world market|international market|international markets)\b/, '$1 $2', 'noprep'],
    [/\b(join|joins|joined|joining) (?:to|with) (the|a|an|our|their|this|us|them)\b/, '$1 $2', 'noprep'], [/\b(attend|attends|attended|attending) to (the |a |an )?(meeting|meetings|course|courses|university|school|class|classes|lesson|lessons|conference|interview)\b/, '$1 $2$3', 'noprep'],
    [/\b(to|can|should|must|will|we|they|you|i|people|customers) contact (?:with|to)\b/, '$1 contact', 'noprep'], [/\b(compete|competes|competing|competed) (other|them|big|foreign|international|companies|large|local|competitors|each)\b/, '$1 with $2', 'prep'],
    [new RegExp('\\b(communicate|communicates|communicating) ' + PP_ + '\\b'), '$1 with $2', 'prep'], [/\b(belong|belongs|belonged) (the|a|an|him|her|them|one|people|us|me|company)\b/, '$1 to $2', 'prep'],
    [/\b(include|includes|included|contain|contains) of\b/, '$1', 'noprep'], [/\b(participate|participates|participated|participating) (at|on|to)\b/, '$1 in', 'prep'], [/\b(take|takes|took|taking) part (at|on|to|of)\b(?! (?:the (?:beginning|end|same|moment|start)|first|find|get|make|learn|help|see|show|discuss|solve|improve|share|become|earn|save)\b)/, '$1 part in', 'prep'],
    [/\b(?:by|with) (?:the )?help of\b/, m => m === 'with the help of' ? m : 'with the help of', 'coll'], [/\b(?:for|by) (?:an |the )example\b(?! (?:of|see|look))/, 'for example', 'coll'], [/\baccording (the|my|our|their|this|a)\b/, 'according to $1', 'prep'], [/\b(as|like) example\b/, 'for example', 'coll'],
    [/\b(go|goes|went|going|come|comes|came|return|returns|returned) to home\b/, '$1 home', 'noprep'], [/\bthanks for (the|a|new|modern|this|technology)\b(?= (?:\w+ )?(we|people|companies|they|it))/, 'thanks to $1', 'prep'],
    [/\b(different|difference) (?:than|of) (others|other|the other)\b/, '$1 from $2', 'prep'], [/(?<!\b(?:the|a|big|no|main|this|any|important|only|biggest|great|is|of) )\bdifference (companies|products|countries|people|types|goods|cultures|languages|prices|customers|things|ways|kinds|currencies|needs)\b/, 'different $1', 'word'],
    [/\b(deal|deals|dealing) (problems|complaints|customers|people|conflicts|difficult|them)\b/, '$1 with $2', 'prep'],
    // birikmalar
    [/\b(say|says|said) (the truth|truth|lies|a lie)\b/, (m, v, o) => ({ say: 'tell', says: 'tells', said: 'told' })[v] + ' ' + o.replace(/^truth$/, 'the truth'), 'coll'],
    [/\b(make|makes|made|making) (a |the |some |big |good )*(discount|discounts)\b/, (m, v) => ({ make: 'give', makes: 'gives', made: 'gave', making: 'giving' })[v] + m.slice(v.length), 'coll'],
    [/\b(make|makes|made|making) (a |the |some |market )?(homework|housework|research|exercise|exercises|sport|shopping)\b(?! (fun|easy|easier|more|comfortable|convenient|faster|better|simple|interesting|quick))/, (m, v) => ({ make: 'do', makes: 'does', made: 'did', making: 'doing' })[v] + m.slice(v.length), 'coll'],
    [/\b(make|makes|made|making) (?:a )?(business)\b(?= (with|in|and|because|abroad|online|together|for)|$)/, (m, v) => ({ make: 'do', makes: 'does', made: 'did', making: 'doing' })[v] + ' business', 'coll'],
    [/\b(win|wins|won|winning) (a lot of |more |much |a lot |some |big |good )?money\b/, (m, v) => ({ win: 'earn', wins: 'earns', won: 'earned', winning: 'earning' })[v] + m.slice(v.length), 'coll'],
    [/\b(make|makes|made|making) a question\b(?! (for|in) (the|a|our|their|your) (survey|questionnaire|test|exam))/, (m, v) => ({ make: 'ask', makes: 'asks', made: 'asked', making: 'asking' })[v] + ' a question', 'coll'],
    [/\b(give|gives|gave|giving) (a |some |many |the |more |different )?(question|questions)\b/, (m, v) => ({ give: 'ask', gives: 'asks', gave: 'asked', giving: 'asking' })[v] + m.slice(v.length), 'coll'], [/\b(make|makes|give|gives|do|does) attention\b/, 'pay attention', 'coll'],
    [/\b(learn|learns|learned|learnt|learning) (them|him|her|us|me|employees|workers|staff|children|their employees|their workers|new employees)\b(?= (to|how|new|about|the)|$)/, (m, v, o) => ({ learn: 'teach', learns: 'teaches', learned: 'taught', learnt: 'taught', learning: 'teaching' })[v] + ' ' + o, 'coll'],
    [/\b(company|companies|price|prices|profit|profits|sales|economy|business|demand|market|income|costs|salary) (will |can |may |must |should |quickly )?(grow|grows|grew|growing|rise|rises|increase|increases) up\b/, '$1 $2$3', 'coll'],
    [/\b(borrow|borrows|borrowed) (money|some money|a lot of money) to (people|him|them|her|us|me|customers|companies|businesses|others|a|an|the|other|small|clients|friends)\b/, (m, v, a, b) => ({ borrow: 'lend', borrows: 'lends', borrowed: 'lent' })[v] + ` ${a} to ${b}`, 'coll'],
    [/\b(borrow|borrows|borrowed) (me|him|them|us|people|customers) (money|some|a)\b/, (m, v, a, b) => ({ borrow: 'lend', borrows: 'lends', borrowed: 'lent' })[v] + ` ${a} ${b}`, 'coll'], [/\b(lend|lends|lent) (money|some money|a lot of money) from\b/, (m, v, a) => ({ lend: 'borrow', lends: 'borrows', lent: 'borrowed' })[v] + ` ${a} from`, 'coll'],
    [/\b(price|prices|demand|sales|costs|unemployment|inflation|rate|rates|temperature) (will |can |may |always |usually |often )?(raise|raises|raised)\b(?! (the|their|his|a|an|money|funds|prices|salaries|our|its|questions|problems))/, (m, n, x, v) => `${n} ${x || ''}${({ raise: 'rise', raises: 'rises', raised: 'rose' })[v]}`, 'coll'],
    [/\b(company|companies|we|they|he|she|shops|manager|managers|boss|sellers|seller|government|shop|you|can|will|must|should|to) (rise|rises|rose) (the price|the prices|prices|price|salaries|the salary|salary|taxes|their prices|our prices|its prices|money)\b/, (m, n, v, o) => `${n} ${({ rise: 'raise', rises: 'raises', rose: 'raised' })[v]} ${o}`, 'coll'],
    [/\beconomy (crisis|growth|development|situation|problems|problem|system|stability|activity)\b/, 'economic $1', 'word'], [/\b(be|become|becomes|became|very|more) success\b/, '$1 successful', 'word'], [/\bsuccess (company|companies|person|people|business|businessman|manager|career|entrepreneur)\b/, 'successful $1', 'word'], [/\b(is|are|very|so|more|most) importance\b/, '$1 important', 'word'],
    [/\b(expensive|big) (price|prices)\b/, 'high $2', 'coll'], [/\bbig (quality|speed|temperature)\b/, 'high $1', 'coll'],
    [/\b(work|works|worked|working|study|studies|studied|try|tries|tried) (very )?hardly\b/, '$1 $2hard', 'word'], [/\bvery (like|likes|love|loves|enjoy|enjoys|want|wants|need|needs|help|helps)\b/, 'really $1', 'much2'],
    [/\bpeoples\b/, 'people', 'unc'], [/\b(childrens|mens|womens)\b(?! )/, m => m.slice(0, -1), 'unc'], [/\bthe most of (people|the|them|customers|companies|us)\b/, (m, a) => a === 'people' || a === 'customers' || a === 'companies' ? 'most ' + a : 'most of ' + a, 'most'],
    [/\b(everything|something|anything|nothing) what\b/, '$1 that', 'word'], [/\ball what\b/, 'everything that', 'word'], [/\bone of (reasons|problems|advantages|disadvantages|companies|products|customers|ways|countries)\b/, 'one of the $1', 'the'],
    [/\bcan able to\b/, 'can / are able to', 'mod2'], [/\b(will|must|should|may) can\b/, '$1 be able to', 'mod2'], [/\b(can|must) will\b/, 'will', 'mod2'],
    [/\b(is|are|was|were) (?:consist|consists|consisted) (?:of|from)\b/, (m, b) => b === 'are' ? 'consist of' : b === 'is' ? 'consists of' : 'consisted of', 'intr'], [/\b(?:is|are) (?:belong|belongs) to\b/, m => m.startsWith('are') ? 'belong to' : 'belongs to', 'intr'], [/\b(?:is|are) (?:include|includes)\b/, m => m.startsWith('are') ? 'include' : 'includes', 'intr'],
    [/\b(is|are|was|were|be) (happened|happen|occurred|appeared|existed|disappeared|arrived|died)\b/, (m, b, v) => b === 'was' || b === 'were' ? past(vd(v) || v) : b === 'are' ? vd(v) || v : s3(vd(v) || v), 'intr'],
    [/\blook(ing)? forward to (meet|see|hear|work|get|receive|visit)\b/, (m, a, v) => `look${a || ''} forward to ${ing(v)}`, 'ing'], [/\binterested to ([a-z]+ing)\b/, 'interested in $1', 'prep'], [/\b(complain|complains|complained|complaining) (?:to|on|for) (the )?(quality|price|prices|product|products|service|problem|delivery|goods)\b/, '$1 about $2$3', 'prep'], [/\b(we|they|i|you|should|must|not|managers|companies) care of\b/, '$1 care about', 'prep'],
    [/\b(price|prices|demand|sales|costs|unemployment|inflation|rate|rates) (is|are|was|were) raising\b(?! (the|their|money|funds))/, '$1 $2 rising', 'coll'], [/\b(increase|increases|increased|decrease|decreases|decreased|reduce|reduces|reduced) (?:up|down)\b/, '$1', 'noprep'],
    [/\b(i|we|they) (am|are|was|were|feel) boring\b(?= (at|with|because|when|of))/, '$1 $2 bored', 'word'], [/\b(it|this|work|job|book|film|lesson|topic|presentation|movie|story|idea|business) (is|was) (very |so |really |more )?interested\b(?! in)/, '$1 $2 $3interesting', 'word'], [/\beconomic of\b/, 'economy of', 'word'],
    [/\b(give|gives|gave|have|has|get|gets) (a |the |us |you |them |people |me |good |more )?possibility to\b/, '$1 $2opportunity to', 'word', .5], [/\b(am|is|are) (working|living|studying|learning) ((?:\w+ ){0,3})since\b/, (m, b, v, r) => `${b === 'is' ? 'has' : 'have'} been ${v} ${r}since`, 'pp'], [/\b(people|they|we|customers|i|companies) more (buy|sell|like|want|need|use|work|trust|think|pay|spend|earn)\b/, '$1 $2 more', 'word'],
    [/\bthink so that\b/, 'think that', 'coll'], [/\bas i think\b(?! about)/, 'I think', 'coll'], [/\b(i|he|she) (have|has) (\w+) years(?: old)?\b(?! (of|experience|to|in|working|ago|left))/, (m, p, h, k) => `${p} ${p === 'i' ? 'am' : 'is'} ${k} years old`, 'coll'], [/\bno any\b/, 'no', 'dneg'], [/\benough of (money|time|people|information|experience|workers|customers|food|goods|products)\b/, 'enough $1', 'noprep'],
    [/\b(cost|costs) (very |too |so |more )?(expensive|cheap)\b/, (m, v, a, b) => `${v === 'costs' ? 'is' : 'are'} ${a || ''}${b}`, 'coll'], [/\b(price|prices) (is|are|was|were) (very |too |so |more )?expensive\b/, (m, a, b, c) => `${a} ${b} ${c === 'more ' ? 'higher' : (c || '') + 'high'}`, 'coll', .5],
    [/\b(feel|feels|felt) (myself|himself|herself|themselves|yourself|ourselves)\b/, '$1', 'coll'], [/\blet's to\b/, "let's", 'caus'], [/\b(make|makes|made|making) (a |some |many )?(photo|photos|picture|pictures)\b/, (m, v, a, o) => ({ make: 'take', makes: 'takes', made: 'took', making: 'taking' })[v] + ` ${a || ''}${o}`, 'coll'], [/\b(is|was|are|be) (very |so |too )?hardly to\b/, '$1 $2hard to', 'word'], [/\b(?:for|at|on) (?:the )?conclusion\b/, 'in conclusion', 'prep'],
    [/\binstead to ([a-z]+)\b/, (m, v) => vb(v) ? 'instead of ' + ing(v) : m, 'ing'], [/\bdespite of\b/, 'despite', 'noprep'], [/\bin order (?:for |of )?(?!to\b|that\b|for\b)([a-z]+)\b/, (m, v) => vb(v) && !UNC.has(v) ? 'in order to ' + v : m, 'to'], [/\bso that to\b/, 'in order to', 'coll'], [/\b(?:the )?same like\b/, 'the same as', 'coll'], [/(?<=\b(?:is|are|was|were|very|so|be|completely|totally|quite|really|little) )different with\b/, 'different from', 'prep', .5], [/\bsimilar with\b/, 'similar to', 'prep'], [/\bfull with\b/, 'full of', 'prep'],
    [/\bsatisfied (?:from|of|for|on)\b/, 'satisfied with', 'prep'], [/\bproud (?:for|on|with|from)\b/, 'proud of', 'prep'], [/\bfamous (?:with|by|about|of)\b/, 'famous for', 'prep'], [/\brich (?:with|of)\b/, 'rich in', 'prep'], [/\b(effect|impact) to\b/, '$1 on', 'prep'], [/\bdemand (?:to|on) (the|this|our|these|a|new|cheap|goods|products|product)\b/, 'demand for $1', 'prep'], [/\bkey (?:of|for) success\b/, 'key to success', 'prep'],
    [new RegExp('\\b(ask|asks|asked|asking) from ' + PP_ + '\\b'), '$1 $2', 'noprep'], [/\b(pay|pays|paid|paying) (the |their )?(goods|products|product|services|service|delivery|order)\b/, '$1 for $2$3', 'prep'], [/\b(search|searches|searched|searching) (information|a job|job|work|products|new|customers|partners|goods)\b/, '$1 for $2', 'prep'], [/\b(rely|relies|relied|relying|focus|focuses|focused|focusing|concentrate|concentrates) (?:to|in|at|from)\b/, '$1 on', 'prep'], [/\b(speciali[sz]e[sd]?|speciali[sz]ing) (?:on|at|to)\b/, '$1 in', 'prep'],
    [/\b(succeed|succeeds|succeeded) to ([a-z]+)\b/, (m, a, v) => vb(v) ? `${a} in ${ing(v)}` : m, 'ing'], [/\b(speak|speaks|speaking|talk|talks) on (english|russian|uzbek)\b/, '$1 $2', 'noprep'], [/\bby cash\b/, 'in cash', 'prep'], [/\bin (?:the )?weekends?\b/, 'at the weekend', 'prep'], [/\bon the future\b/, 'in the future', 'prep'], [/\bon (nowadays|today|tomorrow|yesterday)\b/, '$1', 'noprep'],
    [/(?<!\b(?:focus|focuses|focused|based|depend|depends|depended|concentrate|effect|effects|impact|influence|information|feedback|decide|agree|work|working|spend|spent|comment|comments|report|money|time|act|carry|go|goes|pressure|tax|taxes|relies|rely|opinion|limits|restrictions|data) )\bon (the |our |my |this |other |foreign |a )?(country|countries|city|world|meeting|interview|lesson|university)\b/, (m, a, b) => `${/^(meeting|interview|lesson|university)$/.test(b) ? 'at' : 'in'} ${a || ''}${b}`, 'prep'],
    [/(?<!\bthere )\b(?:exist|exists) (many|different|several|a lot of|some|two|three|four)\b/, 'there are $1', 'there'], [/\b(because|if|although) (is|was|are) (very |not |more |too |so )?([a-z]+)\b/, (m, a, b, c, d) => ADJP.has(d) || CMP.has(d) || /^(a|an|the)$/.test(d) ? `${a} ${b === 'are' ? 'they' : 'it'} ${b} ${c || ''}${d}` : m, 'it']
  ];

  /* ---------- Asosiy tekshiruv ---------- */
  function check(text) {
    const all = text.trim().replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'").split(/\s+/), pos = all.map((t, i) => i).filter(i => /[a-z0-9]/i.test(all[i])), src = pos.map(i => all[i]);
    const raw = src.map(t => t.replace(/^[^a-z0-9]+|[^a-z0-9%]+$/gi, '')), w = raw.map(t => t.toLowerCase()), brk = src.map((t, i) => /[.,;:!?)”"]+$/.test(t) || /^[“"(]/.test(src[i + 1] || '')), n = w.length, out = [], used = new Uint8Array(n);
    if (n < 2) return out;
    const add = (i, j, to, k, wt) => { if (i < 0 || j >= n) return; for (let z = i; z <= j; z++) if (used[z]) return; for (let z = i; z <= j; z++) used[z] = 1; const from = w.slice(i, j + 1).join(' '); if (from !== to.toLowerCase()) out.push({ i, at: [pos[i], pos[j]], from: raw.slice(i, j + 1).join(' '), to: to.replace(/\bi\b/g, 'I'), msg: M[k], w: wt || 1 }); };
    const inner = (i, j) => { for (let z = i; z < j; z++) if (brk[z]) return true; return false; };     // orada tinish belgisi bor
    const isN = x => x !== undefined && (NC.has(x) || NP.has(x) || UNC.has(x) || x === 'people'), isPl = x => NP.has(x) || x === 'people';
    const start = i => { if (i === 0 || brk[i - 1]) return true; const p = w[i - 1]; if (p === 'and' || p === 'or') return i > 1 && (has(DET, w[i]) || has(SUBJP, w[i]) || has(SUBJS, w[i]) || w[i] === 'people') && !isN(w[i - 2]) && !isA(w[i - 2]) && !/^(he|she|it|they|we|you|i)$/.test(w[i - 2]); if (p === 'that' || p === 'as') return true; if (i > 1 && /^(no|first|second|third|all)$/.test(p) && !brk[i - 2] && !CONJ.has(w[i - 2]) && !DISC.has(w[i - 2])) return false; return CONJ.has(p) || DISC.has(p); };
    const subjunctive = i => { for (let z = Math.max(0, i - 4); z < i; z++) if (/^(suggest|suggests|suggested|recommend|recommends|insist|insists|demand|demands|essential|necessary|important)$/.test(w[z]) && w.slice(z, i).includes('that')) return true; return false; };
    const objIt = i => i > 0 && !brk[i - 1] && (!start(i) && !/^(and|or)$/.test(w[i - 1]) || /^(show|shows|mean|like)$/.test(w[i - 1]));                                                // "it" to'ldiruvchimi
    const whBefore = i => { for (let z = Math.max(0, i - 9); z < i; z++) if (/^(what|how|who|where|whether)$/.test(w[z])) return true; return false; };
    // so'z birikmasi shu yerda tugaganmi (keyingi so'z – yordamchi so'z, olmosh yoki aniq fe'l)
    const fin = k => k >= n || brk[k - 1] || CONJ.has(w[k]) || PREP.has(w[k]) || BE.has(w[k]) || isM(w[k]) || AUX.has(w[k]) || has(SUBJP, w[k]) || has(SUBJS, w[k]) || has(DET, w[k]) || ADV.has(w[k]) || /^(to|not|there|here|then|people|them|him|has|have|had|today|now|too|very|more)$/.test(w[k]) || (V.has(w[k]) && VU.has(vb(w[k]) || vs(w[k]) || vd(w[k]) || '') && !isN(w[k]));
    // ot birikmasi: [oxiri, son, bosh ot]
    const np = i => {
      let j = i, det = null; if (has(DET, w[j]) || has(NUM, w[j]) || /^(many|several|few|most|all|both|other|some|various|different)$/.test(w[j] || '')) { det = w[j]; j++; if (w[j] === 'the' || w[j] === 'other' || has(NUM, w[j])) j++; }
      while (j < n && !brk[j] && (isA(w[j]) || /^(very|most|more|other|such)$/.test(w[j])) && !(isN(w[j]) && !isA(w[j + 1] || '') && !isN(w[j + 1] || ''))) j++;
      let h = -1; while (j < n && isN(w[j]) && !(h >= 0 && (vs(w[j]) || VA.has(w[j])) && !(/^rates?$/.test(w[j]) && /^(exchange|interest|tax|growth|inflation)$/.test(w[j - 1])))) { h = j; if (brk[j]) break; j++; }
      if (h < 0) return null; const x = w[h]; return { end: h, det, head: x, num: isPl(x) ? 'p' : NC.has(x) && !(UNC.has(x) && !/^(a|an|every|each|this|that|one|another)$/.test(det || '')) ? 's' : 'u' };
    };
    // k-so'z kesimmi; i-so'zdan yangi gap (ega + kesim) boshlanadimi: "they produce a lot | managers should ..."
    const pred = k => { while (has(ADV, w[k]) || /^(also|already|often)$/.test(w[k] || '')) k++; const x = w[k]; return x !== undefined && (has(BE, x) || has(BEN, x) || isM(x) || AUX.has(x) || /^(has|have|had)$/.test(x) || ((vb(x) || vs(x) || vd(x)) && (!isN(x) || evid(k + 1)))); };
    const clause = i => { if (brk[i - 1]) return true; if (has(SUBJP, w[i]) || has(SUBJS, w[i]) || /^(everybody|everyone|nobody|somebody|someone|others)$/.test(w[i] || '')) return pred(i + 1); const N = np(i); if (N) return !brk[N.end] && pred(N.end + 1); return has(DET, w[i]) && [i + 2, i + 3].some(z => has(BE, w[z]) || isM(w[z])); };
    const verbal = i => i >= 0 && V.has(w[i]) && !has(BE, w[i]) && !/^(have|has|had|think|believe|know|say|mean|means|show|shows)$/.test(w[i]);
    // fe'ldan keyin to'ldiruvchi turibdimi (ot bilan bir xil yoziladigan fe'llar uchun)
    const evid = i => i >= n || /^(a|an|the|to|with|in|for|more|good|new|hard|well|money|goods|their|his|her|our|my|your|its|them|him|us|me|it|this|these|many|much|less|some|every|different|very|together|online|from|high|modern|fast|better|every|very|quickly|because|when)$/.test(w[i]) || isPl(w[i]) || UNC.has(w[i]) || /^(here|there)$/.test(w[i]) || (isA(w[i]) && isN(w[i + 1]));

    // 1) tayyor naqshlar
    const joined = w.join(' '), at = []; { let p = 0; w.forEach((x, i) => { at[p] = i; p += x.length + 1; }); }
    PAT.forEach(([re, to, k, wt]) => { const g = new RegExp(re.source, 'g'); let m; while ((m = g.exec(joined))) { const i = at[m.index], len = m[0].trim().split(' ').length; const miss = typeof to === 'string' && /^\$1 (to|for|with|on|at|in|about|of) \$2$/.test(to) && !/ (to|for|with|on|at|in|about|of|from|by) /.test(m[0]); if (i !== undefined && !inner(i, i + len - 1) && !(miss && clause(i + 1))) { const fix = typeof to === 'function' ? to(...m) : to.replace(/\$(\d)/g, (_, q) => m[q] || ''); if (fix !== m[0]) add(i, i + len - 1, fix.trim().replace(/ {2,}/g, ' '), k, wt); } if (!m[0].length) g.lastIndex++; } });

    for (let i = 0; i < n; i++) {
      const a = w[i], b = w[i + 1], c = w[i + 2], d = w[i + 3], cut = brk[i];
      const UP = /^(informations|equipments|advices|knowledges|softwares|feedbacks|furnitures|homeworks|moneys)$/;
      if (b === undefined || cut) { if (UP.test(a)) add(i, i, a.slice(0, -1), 'unc'); continue; }
      const pv = w[i - 1], sub = has(SUBJP, a) || has(SUBJS, a), third = has(SUBJS, a), subj = sub && ((a !== 'it' && a !== 'you') || !objIt(i));

      // sanalmaydigan otlar
      if (UP.test(a) && !/^(many|these|those|new|some|several|different)$/.test(w[i - 1] || '')) add(i, i, a.slice(0, -1), 'unc');
      if ((a === 'a' || a === 'an') && /^(information|advice|equipment|money|news|furniture|feedback|software|homework)$/.test(b) && !isN(c)) add(i, i + 1, b, 'unc');
      if ((a === 'many' || a === 'few') && /^(money|information|equipment|advice|knowledge|competition|experience|traffic)$/.test(b)) { const q = i && /^(too|so|how|very)$/.test(pv); add(i, i + 1, (q ? 'much ' : 'a lot of ') + b, 'much'); }
      if (/^(informations|equipments|advices|knowledges|softwares|feedbacks|furnitures)$/.test(b) && /^(many|these|those|new|some|several|different)$/.test(a)) add(i, i + 1, ({ many: 'a lot of', these: 'this', those: 'that', several: 'some' }[a] || a) + ' ' + b.slice(0, -1), 'unc');

      // there is / there are
      if (a === 'there' && (b === 'have' || b === 'has') && c !== 'been' && c !== 'to') { const N = np(i + 2); add(i, i + 1 + (c === 'many' || c === 'a' ? 1 : 0), 'there ' + (N && N.num !== 'p' && c !== 'many' ? 'is' : 'are') + (c === 'many' || c === 'a' ? ' ' + c : ''), 'there'); }
      if (a === 'there' && (b === 'is' || b === 'was')) {
        const are = b === 'is' ? 'are' : 'were';
        if (/^(many|several|two|three|four|five|few|various)$/.test(c || '')) add(i, i + 2, `there ${are} ${c}`, 'there');
        else if (c === 'a' && d === 'lot' && w[i + 4] === 'of') { const N = np(i + 5); if (N && N.num === 'p') add(i, i + 4, `there ${are} a lot of`, 'there'); }
        else if (c && c !== 'no' && c !== 'a' && c !== 'an') { const N = np(i + 2); if (N && N.num === 'p' && !isN(w[N.end + 1]) && !(UNC.has(d) && NP.has(N.head) && clause(i + 4))) add(i, i + 2, `there ${are} ${c}`, 'there'); }
      }
      if (a === 'there' && (b === 'are' || b === 'were') && (c === 'much' || ((c === 'a' || c === 'an' || c === 'one') && !/^(few|lot|number|variety|couple|range|hundred|thousand|million|great|large|wide|huge|big|good|whole|of|small)$/.test(d || '')))) { const N = c === 'much' ? { num: 'u' } : np(i + 2); if (N && N.num !== 'p') add(i, i + 2, `there ${b === 'are' ? 'is' : 'was'} ${c}`, 'there'); }
      if (a === 'in' && start(i) && /^(my|our|this|the|every|some|many|other)$/.test(b) && has(UK, c) && (d === 'have' || d === 'has') && /^(many|a|some|different|big|good|several|lot|few|two|three|very)$/.test(w[i + 4] || '')) add(i + 3, i + 3, 'there are', 'there');

      // everybody, nobody, each...
      if (/^(everybody|everyone|nobody|somebody|someone|anybody|anyone|everything|nothing|something)$/.test(a) && !(b === 'like' && /thing$/.test(a)) && !(i && (AUX.has(pv) || CAUS.has(pv) || PREP.has(pv) || /^(give|gives|tell|ask|allow|want|wants)$/.test(pv) || verbal(i - 1) || (/thing$/.test(a) && /^(say|know|have|has|had|mean|means|show|shows)$/.test(pv))))) {
        if (/^(nobody|nothing)$/.test(a) && (b === "don't" || b === "doesn't") && vb(c)) add(i, i + 2, `${a} ${s3(c)}`, 'dneg');
        else if (b === 'are' || b === 'were' || b === 'have') add(i, i + 1, a + ' ' + ({ are: 'is', were: 'was', have: 'has' })[b], 'evb');
        else if (b === "don't") add(i, i + 1, a === 'nobody' ? 'nobody' : a + " doesn't", a === 'nobody' ? 'dneg' : 'evb');
        else { const k = has(ADV, b) ? i + 2 : i + 1, v = vb(w[k]); if (v && !vd(w[k]) && (pure(v) || evid(k + 1)) && !brk[i]) add(i, k, w.slice(i, k).join(' ') + ' ' + s3(v), 'evb'); }
      }

      if ((a === 'this' || a === 'that') && b === 'very' && start(i) && !(i && !brk[i - 1] && (VA.has(pv) || PREP.has(pv) || CONJ.has(pv) && /^(that|than|as)$/.test(pv))) && has(ADJP, c) && (!d || /^(for|to|because|when|if|and|but|in|at)$/.test(d))) add(i, i + 2, `${a} is very ${c}`, 'nobe');
      if (a === 'this' && start(i) && /^(help|make|give|bring|mean|show|allow|increase|reduce|improve|create|attract|lead|let|get|take|include|become|affect|protect|save)$/.test(b) && evid(i + 2) && !(i && AUX.has(pv))) add(i, i + 1, 'this ' + s3(b), 's3');
      { const q = a.match(/^(i|he|she|it|we|they|you)'(m|s|re)$/); if (q && !whBefore(i) && b !== 'like') { const v = vb(b), z = vs(b); if (v && pure(v) && !vn(b) && !isN(b) && !isA(b)) add(i, i + 1, `${q[1]} ${q[2] === 's' ? s3(v) : v}`, 'bev'); else if ((z || v) && (z && !vb(b) && pure(z) && !isPl(b) || /^(helps|means|depends|lets)$/.test(b) || /^(needs?|costs?)$/.test(b) && /^(to|a|more|less|much|many)$/.test(c || ''))) add(i, i + 1, `${q[1]} ${q[2] === 's' ? s3(z || v) : z || v}`, 'bev'); } }
      if (has(BEN, a) && vb(b) && pure(vb(b)) && !vn(b) && !isN(b) && !isA(b)) add(i, i + 1, `${({ "isn't": "doesn't", "aren't": "don't" })[a] || "didn't"} ${b}`, 'neg');

      // do / does / did
      if (sub && subj) {
        if (third && (b === "don't" || (b === 'do' && c === 'not')) && !AUX.has(pv)) { const k = b === "don't" ? i + 1 : i + 2, v = vb(w[k + 1]); add(i, v ? k + 1 : k, `${a} ${b === "don't" ? "doesn't" : 'does not'}${v ? ' ' + v : ''}`, 'dont'); }
        if (!third && (b === "doesn't" || (b === 'does' && c === 'not'))) { const k = b === "doesn't" ? i + 1 : i + 2, v = vs(w[k + 1]) || vb(w[k + 1]); add(i, v ? k + 1 : k, `${a} ${b === "doesn't" ? "don't" : 'do not'}${v ? ' ' + v : ''}`, 'dont'); }
      }
      const neg = /^(don't|doesn't|didn't)$/.test(a) ? i : /^(do|does|did)$/.test(a) && b === 'not' ? i + 1 : -1;
      if (neg >= 0 && !brk[neg]) { let k = neg + 1; if (has(ADV, w[k])) k++; const x = w[k], v = x && (vs(x) || (vd(x) !== undefined && !vb(x) ? vd(x) : undefined) || (vg(x) && !vb(x) ? vg(x) : undefined)); if (v && !vb(x)) add(i, k, w.slice(i, k).join(' ') + ' ' + v, 'aft'); }
      if (/^(does|did|do)$/.test(a) && sub === false && (start(i) || has(WH, pv) || /^(much|many)$/.test(pv || '')) && (has(SUBJP, b) || has(SUBJS, b)) && c && (vs(c) || (vd(c) && !vb(c))) && !vb(c)) add(i, i + 2, `${a} ${b} ${vs(c) || vd(c)}`, 'aft');

      // no have / not need
      if ((sub || a === 'people' || (isPl(a) && start(i))) && (b === 'no' || b === 'not') && !(i && AUX.has(pv)) && c) {
        const v = vb(c) || vs(c), t3 = third; if (v && (pure(v) || v === 'need' || v === 'like' || v === 'work' || v === 'help' || (VA.has(v) && evid(i + 3))) && (a !== 'it' && a !== 'you' || !objIt(i) || b === 'no')) add(i, i + 2, `${a} ${t3 ? "doesn't" : "don't"} ${v}`, 'neg');
        else if (b === 'not' && has(ADJP, c) && subj) add(i, i + 2, `${a} ${sub ? beOf(a) : 'are'} not ${c}`, 'nobe');
      }

      // he work -> he works ; we needs -> we need
      if (sub && subj && !(i && AUX.has(pv)) && !(pv === 'not' && AUX.has(w[i - 2]))) {
        const k = has(ADV, b) && !brk[i + 1] ? i + 2 : i + 1, x = w[k], pre = w.slice(i, k).join(' ');
        if (x && third) { const v = vb(x); if (v && !vd(x) && !(i && CAUS.has(pv)) && !subjunctive(i) && !(v === 'like' && a === 'it') && !(v === 'support' && a === 'it' && !/^(us|them|me|him|her|you|the|our|their|your|my|his|local|people|small|new)$/.test(w[k + 1] || '')) && !(ADJ.has(x) && !/^(open|own|close)$/.test(x))) add(i, k, `${pre} ${s3(v)}`, 's3'); }
        else if (x) { const v = vs(x); if (v && !vb(x) && !(a === 'you' && (VA.has(v) || objIt(i)))) add(i, k, `${pre} ${v}`, 'pl'); }
        // be shakllari
        if (x && a === 'i' && (x === 'is' || x === 'are')) add(i, k, pre + ' am', 'bepl'); else if (x && a !== 'i' && !third && (x === 'is' || x === 'was' || x === 'has')) add(i, k, `${pre} ${({ is: 'are', was: 'were', has: 'have' })[x]}`, 'bepl');
        else if (x && third && (x === 'are' || x === 'have' || x === 'am') && !(i && CAUS.has(pv))) add(i, k, `${pre} ${x === 'have' ? 'has' : 'is'}`, 'besg'); else if (x === 'were' && third && !/^(if|though|wish)$/.test(pv || '')) add(i, k, pre + ' was', 'besg');
      }

      // be + fe'l : i am agree, it is depends, they are sell, is call
      if (has(BE, a) && b !== 'like' && !/^(open|own|close|cost|cut|set|put|read|hurt|run|stock|work|market|risk|trust|help|profit|cash|demand|supply|support|control|research|respect|rest|plan|trade|transport|experience|balance|focus|test|result)$/.test(b)) {
        const v = vb(b), z = vs(b), p = pv || '', PRO = has(SUBJP, p) || has(SUBJS, p), inv = i === 0 || b === 'save' || (p === 'that' ? !isN(w[i - 2]) : p !== 'which' && p !== 'who' && (has(WH, p) || CONJ.has(p)));
        const PASS = /^(call|use|sell|make|produce|buy|give|pay|need|write|choose|create|build|send|take|divide|deliver|keep|protect|organise|know|find|solve)$/;
        if (v && !vn(b) && !inv && !isN(b) && (pure(v) || PASS.test(v)) || (v && PRO && /^(need|use|cost|offer|call|change|order|name|produce)$/.test(v))) {
          const act = c && (isPl(c) || UNC.has(c) || /^(a|an|the|their|its|our|new|good|many|different|high|more)$/.test(c)) && v !== 'call' && !cut;
          if (PASS.test(v) && !act && !/^(i|he|she|we|you)$/.test(p) && !(p === 'they' && /^(sell|buy|make|give|pay|need|take|know|find|create)$/.test(v)) && !(v === 'need')) add(i, i + 1, `${a} ${pp(v)}`, 'pas');
          else if (PRO) add(i - 1, i + 1, `${p} ${a === 'was' || a === 'were' ? past(v) : has(SUBJS, p) ? s3(v) : v}`, 'bev');
          else add(i, i + 1, a === 'is' ? s3(v) : a === 'are' ? v : past(v), 'bev');
        } else if (z && !vb(b) && (pure(z) || (PRO && /^(need|help|work|cost|show|like|start|use|offer)$/.test(z))) && !whBefore(i) && !isPl(b)) { if (PRO) add(i - 1, i + 1, `${p} ${has(SUBJS, p) ? b : z}`, 'bev'); else if (!inv) add(i, i + 1, a === 'are' ? z : b, 'bev'); }
        else if (vd(b) && !vn(b) && !vb(b) && b !== 'was') add(i, i + 1, /^(is|are|am)$/.test(a) ? `${a} ${pp(vd(b))}` : b, 'pas');
      }
      if (a === 'be' && vb(b) && !vn(b) && !isN(b) && !isA(b) && !/^(like|open|work|help|start|present)$/.test(b) || (a === 'be' && b === 'use')) add(i, i + 1, `be ${pp(b)}`, 'pas');
      if (has(BE, a) && b === 'not' && vb(c) && pure(vb(c)) && !vn(c) && !isN(c) && !isA(c) && i) add(i, i + 2, `${a === 'is' ? 'does not' : a === 'was' || a === 'were' ? 'did not' : 'do not'} ${c}`, 'neg');

      // modal fe'llar
      if (isM(a) && !(a === 'will' && /^(the|a|his|her|free|own|good)$/.test(pv || '')) && !(a === 'can' && /^(a|the|tin|of)$/.test(pv || '')) && !(a === 'may' && /^(in|of)$/.test(pv || '')) && !(a === 'must' && pv === 'a')) {
        const k = b === 'not' || has(ADV, b) ? i + 2 : i + 1, x = w[k], pre = w.slice(i, k).join(' ');
        if (x === 'to' && vb(w[k + 1])) add(i, k + 1, `${pre} ${w[k + 1]}`, 'mod');
        else if (x && vg(x) && !vb(x) && /^(than|as|what|how|all|everything|whatever|if|when)$/.test(w[i - 2] || '')) ;
        else if (x && !vb(x) && (vs(x) || vd(x) || (vg(x) && !isN(x))) && x !== 'left') { const v = vs(x) || vd(x) || vg(x); add(i, k, `${pre} ${v}` + (vn(x) && !vs(x) && /^(goods|products|product|it|money|this|they)$/.test(pv || '') ? ` / ${pre} be ${x}` : ''), 'mod'); }
        else if (x && (has(SUBJP, x) || has(SUBJS, x) || x === 'people') && !has(SUBJP, pv) && !has(SUBJS, pv) && !isN(pv) && w[k + 1] && !vb(w[k + 1]) && vs(w[k + 1])) add(i, k + 1, `${pre} ${x} ${vs(w[k + 1])}`, 'mod');
        else if (x && (has(ADJP, x) || CMP.has(x) && !/^(better|faster|harder|longer|further|later|earlier)$/.test(x)) && !vb(x) && a !== 'would' && !isPl(w[k + 1] || '')) add(i, k, `${pre} be ${x}`, 'nobe');
      }

      // tushib qolgan be: it cheaper, he good leader, they selling
      if (sub && subj && !(i && (AUX.has(pv) || CAUS.has(pv) || has(BE, pv)))) {
        const k = /^(very|so|too|not|also|always|more|really)$/.test(b) && !brk[i + 1] ? i + 2 : i + 1, x = w[k], pre = w.slice(i + 1, k).join(' '), P = pre ? pre + ' ' : '';
        if (x && (has(ADJP, x) || (CMP.has(x) && !/^(better|faster|harder|longer|later|earlier)$/.test(x)) || (CMP.has(x) && w[k + 1] === 'than')) && !vb(x)) { const N = w[k + 1]; const art = NC.has(N) && !isN(w[k + 2]) && !P; add(i, art ? k + 1 : k, `${a} ${beOf(a)} ${P}${art ? (third || a === 'i' ? an(x) + ' ' + x + ' ' + N : x + ' ' + N) : x}`, 'nobe'); }
        else if (x && k === i + 1 && /^(a|an|the)$/.test(x) && a !== 'you' && np(k) && !(np(k).end + 1 < n && isM(w[np(k).end + 1]))) add(i, k, `${a} ${beOf(a)} ${x}`, 'nobe');
        else if (x && vg(x) && !vb(x) && !isN(x) && !P) add(i, k, `${a} ${beOf(a)} ${x}`, 'nobe');
        else if (x && k === i + 1 && a !== 'you' && a !== 'it' && (a !== 'i' || HUM.has(x)) && isN(x) && !V.has(x) && !NV.has(x) && x !== 'people' && !(a === 'i' && isPl(x))) { if ((third || a === 'i') && HUM.has(x)) add(i, k, `${a} ${beOf(a)} ${an(x)} ${x}`, 'nobe'); else if (!has(BE, w[k - 2])) add(i, k, `${({ he: 'his', she: 'her', we: 'our', they: 'their' })[a]} ${x}`, 'poss'); }
      }

      if (sub && b === 'from' && a !== 'it' && a !== 'you' && start(i)) add(i, i + 1, `${a} ${beOf(a)} from`, 'nobe');
      if (a === 'in' && (i === 0 || brk[i - 1])) for (let k = i + 2; k < Math.min(n - 1, i + 5); k++) if (/^(is|are|was|were)$/.test(w[k]) && (k === i + 2 || (np(i + 1) && np(i + 1).end === k - 1))) { if (/^(many|several|few|some|different|a|no|two|three)$/.test(w[k + 1]) && !w.slice(i, k).includes('there')) add(k, k + 1, `there ${/^(many|several|few|different|two|three)$/.test(w[k + 1]) || w[k + 2] === 'lot' ? (/^w/.test(w[k]) ? 'were' : 'are') : w[k]} ${w[k + 1]}`, 'there'); break; }
      if (i === 0 && (a === 'is' || a === 'was') && (has(ADJP, b) || /^(very|a|an|the|not|more)$/.test(b))) add(0, 1, `it ${a} ${b}`, 'it');
      // for buy -> to buy
      if (a === 'for' && vb(b) && !vn(b) && ((pure(vb(b)) && !isN(b)) || (/^(help|use|increase|decrease|control|change|support|open|start|show|visit)$/.test(b) && c && (/^(the|a|an|their|our|your|his|it|them|us|me|him|her|you|new|more)$/.test(c) || isPl(c) || c === 'money')))) { const th = /^(thank|thanks|sorry)$/.test(pv || '') || /^(thank|thanks)$/.test(w[i - 2] || ''); add(i, i + 1, th ? 'for ' + ing(b) : 'to ' + b, th ? 'ing' : 'forto'); }
      if (a === 'for' && b === 'to' && vb(c)) add(i, i + 2, 'to ' + c, 'forto');

      // want buy -> want to buy
      if (/^(want|wants|wanted|need|needs|needed|decide|decides|decided|hope|hopes|hoped|refuse|refuses|prefer|prefers|plan|plans|like|likes|love|loves|try|tries|tried|learn|able|agreed|promise|promised|forget|forgot|has|have|started|start|begin|began)$/.test(a)) {
        const wl = a === 'like' && (pv === 'would' || pv === "i'd" || pv === "we'd" || pv === "they'd"), v = vb(b);
        const opn = /^(open|start|work|help|visit|change|study|travel|use|check|show|improve)$/.test(b) && evid(i + 2) && !/^(need|needs|needed|like|likes|love|loves|have|has|start|started|starts|begin|began|begins)$/.test(a);
        if (opn && !has(BE, pv) && !(/^(plan|plans|hope|try|promise)$/.test(a) && (/^(a|an|the|of|in|their|his|its|our|my)$/.test(pv || '') || PREP.has(pv)))) add(i, i + 1, `${a} to ${b}`, 'to');
        if (v && (!vn(b) || b === 'become') && !(b === 'like') && (pure(v) || (wl && !isN(b)) || (wl && /^(open|start|work|help|visit|change|study|travel)$/.test(b) && evid(i + 2))) && (!isN(b) || wl) && !(has(BE, pv)) && !(/^(has|have)$/.test(a) && !/^(go|buy|sell|pay|find|learn|send|take|give|make|get|ask|keep|choose)$/.test(b)) && !(/^(like|love|start|plan|hope|need|try|needs|plans)$/.test(a) && !wl && (/^(a|an|the|of|in|things|something|their|his|its|our|my)$/.test(pv || '') || (a === 'like' && pv === 'companies') || PREP.has(pv)))) add(wl ? i - 1 : i, i + 1, `${wl ? pv + ' ' : ''}${a} to ${b}`, 'to');
      }
      if (/^(easy|difficult|important|necessary|possible|impossible|hard|better|cheaper|useful)$/.test(a) && (has(BE, pv) || (/^(very|more|not|so|too)$/.test(pv || '') && has(BE, w[i - 2]))) && vb(b) && pure(vb(b)) && !isN(b) && !vn(b)) add(i, i + 1, `${a} to ${b}`, 'to');
      if (a === 'how' && /^(know|knows|learn|learns|teach|teaches|understand|show|shows|explain|explains|about)$/.test(pv || '') && vb(b) && !vn(b) && (pure(vb(b)) || b === 'use') && !isN(b)) add(i, i + 1, 'how to ' + b, 'to');

      // to + -ing / -s / o'tgan zamon
      if (a === 'to' && b && !vb(b)) {
        const inf = /^(want|wants|wanted|need|needs|needed|have|has|had|like|likes|decide|decided|decides|plan|plans|try|tries|tried|hope|hopes|going|able|ready|easy|difficult|hard|important|necessary|possible|impossible|start|started|starts|begin|began|begins|learn|learned|order|how|time|money|prefer|prefers|chance|opportunity|ability|people|them|him|you|us|used|helps|help)$/.test(pv || '') && pv !== 'used';
        if (vs(b) && (pure(vs(b)) && !isPl(b) || (inf && !/^(them|him|us|you|people|time|money|help|helps|order|start|started)$/.test(pv)))) add(i, i + 1, 'to ' + vs(b), 'tob');
        else if (vd(b) && ((IRR[vd(b)] && !/^(left|lost|found|known|used|felt|spread|learned)$/.test(b)) || inf) && !isA(b)) add(i, i + 1, 'to ' + vd(b), 'tob');
        else if (vg(b) && inf && !isN(b)) add(i, i + 1, 'to ' + vg(b), 'tob');
        else if (has(ADJP, b) && /^(want|wants|wanted|need|needs|have|has|order|like|try|how|must|should)$/.test(pv || '') && !isN(c)) add(i, i + 1, 'to be ' + b, 'nobe');
      }

      // predlog + fe'l -> -ing
      if (/^(by|without|before|after|about|of|from|in)$/.test(a) && vb(b) && !vn(b) && !(a === 'in' && b === 'need') && b !== 'do' && !/^(own|lead|raise|check|rise|save|produce)$/.test(b)) {
        const v = vb(b), objN = c && (/^(the|a|an|their|our|your|his|it|them|us|new|more|good|this|money|goods|less|modern|some|something|special|different|high)$/.test(c) || isPl(c)) && !brk[i + 1];
        if ((pure(v) && !isN(b)) || (/^(by|without|before|after)$/.test(a) && objN && /^(use|offer|increase|decrease|help|control|plan|change|open|start|show|support|study|train|answer|visit|order|share|reduce|cost|call|contact|order)$/.test(v))) add(a === 'of' && pv === 'instead' ? i - 1 : i, i + 1, `${a === 'of' && pv === 'instead' ? 'instead ' : ''}${a} ${ing(v)}`, 'ing');
      }
      if (/^(enjoy|enjoys|enjoyed|avoid|avoids|avoided|finish|finished|suggest|suggests|recommend|recommends|consider|considers)$/.test(a)) { if (b === 'to' && vb(c)) add(i, i + 2, `${a} ${ing(c)}`, 'ing2'); else if (/^(enjoy|enjoys|avoid|avoids)$/.test(a) && vb(b) && pure(vb(b)) && !isN(b) && !vn(b)) add(i, i + 1, `${a} ${ing(b)}`, 'ing2'); }

      // because of + gap ; although ... but ; if ... will
      if (a === 'because' && b === 'of' && (has(SUBJP, c) || has(SUBJS, c) || c === 'there' || c === 'people' || c === 'customers') && d && (has(BE, d) || AUX.has(d) || d === 'has' || d === 'have' || (V.has(d) && !isN(d)) || vs(d))) add(i, i + 3, `because ${c} ${d}`, 'of');
      if (/^(although|though)$/.test(a)) for (let z = i + 3; z < Math.min(n - 1, i + 11); z++) { if (/[.;!?]$/.test(src[z - 1])) break; if (w[z] === 'but' && w[z + 1] !== 'not') { add(z, z + 1, w[z + 1], 'but'); if (out.length && out[out.length - 1].i === z) { const e = out[out.length - 1]; e.from = raw.slice(i, z + 2).join(' '); e.to = raw.slice(i, z).concat(raw[z + 1]).join(' ').replace(/\bi\b/g, 'I'); } break; } }
      if ((a === 'if' || a === 'when' || a === 'unless') && !/^(know|knows|ask|wonder|see|check|decide|sure|clear|tell|understand|not|even|day|days|time|times|date|moment|period|year|month|week|place|future)$/.test(pv || '') && !(/^(and|or)$/.test(pv || '') && whBefore(i))) {
        const N = np(i + 1), e = has(SUBJP, b) || has(SUBJS, b) || b === 'people' ? i + 1 : N ? N.end : -1;
        if (e > 0 && w[e + 1] === 'will' && vb(w[e + 2]) && w[e + 2] !== 'excuse' && !w.slice(e + 3, e + 5).some(x => has(BE, x))) { const v = vb(w[e + 2]), t3 = has(SUBJS, w[e]) || (N && b !== 'people' && !has(SUBJP, b) && N.num !== 'p'); add(i, e + 2, `${w.slice(i, e + 1).join(' ')} ${t3 ? s3(v) : v}`, 'ifw'); }
        else if (e > 0 && w[e + 1] === 'will' && w[e + 2] === 'be') add(i, e + 2, `${w.slice(i, e + 1).join(' ')} ${has(SUBJS, w[e]) || (N && !has(SUBJP, b) && N.num !== 'p') ? 'is' : b === 'i' ? 'am' : 'are'}`, 'ifw');
      }

      // qiyosiy darajalar
      if (a === 'more' && CMP.has(b)) add(i, i + 1, b, 'cmp'); else if (a === 'most' && SUP.has(b)) add(i, i + 1, b, 'cmp');
      else if (a === 'more' && ADJB.includes(b) && !/^(clear|fair|kind|light|near|close|early|late)$/.test(b) && !isN(c) && !isA(c || '')) add(i, i + 1, er(b), 'cmp'); else if (a === 'more' && (b === 'good' || b === 'bad') && !isN(c) && !isA(c || '')) add(i, i + 1, b === 'good' ? 'better' : 'worse', 'cmp');
      else if (a === 'most' && pv === 'the' && ADJB.includes(b) && !/^(clear|fair|kind|light)$/.test(b)) add(i, i + 1, est(b), 'cmp'); else if (a === 'very' && CMP.has(b)) add(i, i + 1, 'much ' + b, 'very');
      if (b === 'than' && ADJ.has(a) && !CMP.has(a) && !/^(more|less|as|not|most|much|no|bit)$/.test(pv || '') && !/^(more|less)$/.test(w[i - 2] || '') && a !== 'different') add(i, i + 1, `${a === 'good' ? 'better' : a === 'bad' ? 'worse' : ADJB.includes(a) ? er(a) : 'more ' + a} than`, 'cmp');

      // son va miqdor
      if (a === 'one' && b === 'of' && has(POSS, c) || (a === 'one' && b === 'of' && /^(these|those)$/.test(c || ''))) { let k = i + 3; while (k < n && (isA(w[k]) || /^(most|main|very)$/.test(w[k])) && !brk[k]) k++; if (NC.has(w[k]) && !isN(w[k + 1]) && !isPl(w[k])) add(i, k, w.slice(i, k).join(' ') + ' ' + plural(w[k]), 'oneof'); }
      if (/^(many|several|few|both|these|those|various|different|two|three|four|five|six|seven|eight|nine|ten|all|numerous|others|much|every|each|another|this|some)$/.test(a) || ((a === 'lot' || a === 'lots') && b === 'of')) {
        let k = a === 'lot' || a === 'lots' ? i + 2 : i + 1; const k0 = k; while (k < n && isA(w[k]) && !NC.has(w[k]) && !brk[k]) k++;
        const x = w[k], nx = w[k + 1], pre = w.slice(i, k).join(' '), alone = !isN(nx) || brk[k] || (V.has(nx) && evid(k + 2)) || /^(work|need|help)$/.test(nx || '') && k + 2 >= n;
        if (x && alone) {
          if (NC.has(x) && !isPl(x) && !UNC.has(x) && (!/^lots?$/.test(a) || ART.has(x) || /^(thing|way|goal|result|partner|difficulty|opportunity)$/.test(x)) && /^(many|several|few|both|various|two|three|four|five|six|seven|eight|nine|ten|numerous|lot|lots|different|all|these|those)$/.test(a) && !(a === 'different' && /^(a|an|the|one|this|that|every|each|any|no|very|my|our|its|his|her|their|completely|totally|same|is|are)$/.test(pv || '')) && !(has(NUM, a) && /^(day|week|month|year|hour|minute|page|person|level|step)$/.test(x) && !brk[k] && (isN(nx) || /^(long|old|new)$/.test(nx || ''))) && !(a === 'all' && /^(day|week|month|year|hour|world|way|market)$/.test(x)) && !(VA.has(x) && /^(all|both|many|few|these|those)$/.test(a) && k === k0) && !(a === 'few' && pv === 'very') && !(/^(both|all)$/.test(a) && (PREP.has(pv) || verbal(i - 1)) && clause(k0)) && (nx === undefined || brk[k] || fin(k + 1) || V.has(nx) || isA(nx))) { if (a === 'these' || a === 'those') add(i, k, `${pre} ${plural(x)}`, 'these'); else add(i, k, `${pre} ${plural(x)}`, 'qpl'); }
          if (/^(every|each)$/.test(a) && x === 'people') add(i, k, `${pre} person`, 'qsg');
          if (/^(every|each|another)$/.test(a) && NP.has(x) && !vs(x) && x !== 'goods') add(i, k, a === 'another' ? `other ${w.slice(k0, k + 1).join(' ')}` : `${pre} ${NP.get(x)}`, 'qsg');
          if (a === 'others' && isPl(x) && !(!start(i) && clause(i + 1))) add(i, k, `other ${w.slice(k0, k + 1).join(' ')}`, 'qpl');
          if (a === 'much' && (isPl(x)) && !vs(x) && pv !== 'very' && !CMP.has(b) && b !== 'more' && !((verbal(i - 1) || verbal(i - 2)) && clause(k0)) && (pv !== 'how' || /^(do|does|did)$/.test(nx || ''))) add(pv === 'too' || pv === 'so' ? i - 1 : i, k, `${pv === 'too' || pv === 'so' ? pv + ' ' : ''}many ${w.slice(k0, k + 1).join(' ')}`, 'much');
          if (a === 'this' && isPl(x) && !(k === k0 && NV.has(NP.get(x))) && !(i && (V.has(pv) || PREP.has(pv)) && nx && (V.has(nx) || isM(nx) || has(BE, nx))) && (!vs(x) || has(BE, nx)) && !(vs(x) && !/^(are|were)$/.test(nx || ''))) { add(i, k, `these ${w.slice(k0, k + 1).join(' ')}`, 'these'); }
        }
      }
      if (/^(some|many|most|several|few|both|two|three|all)$/.test(a) && b === 'of' && /^(the|my|our|their|your|his|her|its|these|those)$/.test(c || '')) { let k = i + 3; while (k < n && isA(w[k]) && !brk[k]) k++; if (HUM.has(w[k]) && !isPl(w[k]) && !UNC.has(w[k]) && !isN(w[k + 1]) && w[k + 1] !== 'and') add(i, k, w.slice(i, k).join(' ') + ' ' + plural(w[k]), 'qpl'); }
      if (a === 'other' && NC.has(b) && !isPl(b) && !isN(c) && !/^(the|my|his|her|each|every|any|some|no|one|our|their|its|an|this|that|your)$/.test(pv || '') && !VA.has(b)) add(i, i + 1, vb(c) ? 'other ' + plural(b) : 'another ' + b, vb(c) ? 'qpl' : 'qsg');
      if (/^(most|some|many|all)$/.test(a) && b === 'of' && (isPl(c)) && !(a === 'some' && c === 'goods')) add(i, i + 2, `${a} ${c}`, 'most'); if (a === 'almost' && isPl(b)) add(i, i + 1, 'most ' + b, 'most');
      if (a === 'less' && NP.has(b) && !vs(b) && b !== 'goods' && b !== 'sales' && !(verbal(i - 1) && clause(i + 1))) add(i, i + 1, 'fewer ' + b, 'less', .5);
      if ((a === 'too' || a === 'very') && b === 'much' && has(ADJP, c) && !isN(d) && !isA(d || '')) add(i, i + 2, `${a} ${c}`, 'coll');
      if (a === 'a' && b === 'lot' && c && (isN(c) || c === 'money') && !vs(c) && !(verbal(i - 1) && clause(i + 2)) && !/^(work|help|support|change|need|cost|time)$/.test(c)) add(i, i + 2, 'a lot of ' + c, 'lot'); if (a === 'lot' && b === 'of' && !/^(a|the|whole|quite|this|that|big)$/.test(pv || '')) add(i, i + 1, 'a lot of', 'lot');

      // nisbiy gaplar: a person who sell ; people who works ; people which
      if (/^(who|that|which)$/.test(b) && c) {
        const pers = HUM.has(a) || a === 'people' || (NP.has(a) && HUM.has(NP.get(a))), sg = NC.has(a) && !isPl(a), k = has(ADV, c) ? i + 3 : i + 2, x = w[k], ofBefore = /^(of|in|for|from|with|at|around|across|on|between|near|by)$/.test(w[i - 2] || '') || /^(of|in|for|from|with|at|around|across|on|between|near|by)$/.test(w[i - 3] || '');
        if (b === 'which' && pers) { const pl = !sg, fix = x && pl && vs(x) && !vb(x) ? vs(x) : null; add(i, i + 1, a + ' who', 'who'); if (fix) add(k, k, fix, 'pl'); }
        if (sg && x && (b !== 'who' || pers) && !ofBefore) { const v = vb(x); if (v && !vd(x) && (pure(v) || (VA.has(v) && evid(k + 1))) && !(b === 'that' && isN(x))) add(i, k, `${w.slice(i, k).join(' ')} ${s3(v)}`, 's3'); else if (x === 'are' || x === "don't") add(i, k, `${w.slice(i, k).join(' ')} ${x === 'are' ? 'is' : "doesn't"}`, x === 'are' ? 'besg' : 'dont'); }
        const ofHead = w.slice(Math.max(0, i - 8), i).some((y, z, A) => (y === 'of' && NC.has(A[z - 1]) || PREP.has(y) && isN(A[z - 1]) && !(NC.has(A[z - 1]) && y === 'of')) && !isPl(A[z - 1]));
        if (isPl(a) && x && !(b === 'that' && /^(why|what|how|because|good|important|true|the)$/.test(w[k + 1] || '')) && !ofHead && !(w.slice(Math.max(0, i - 4), i).includes('one')) && (b !== 'who' || pers)) { const v = vs(x); if (v && !vb(x) && (pure(v) || evid(k + 1)) && !isPl(x) || (v && /^(works|needs|helps|uses|wants)$/.test(x) && evid(k + 1))) add(i, k, `${w.slice(i, k).join(' ')} ${v}`, 'pl'); else if (x === 'is' || x === 'was' || x === 'has' || x === "doesn't") add(i, k, `${w.slice(i, k).join(' ')} ${({ is: 'are', was: 'were', has: 'have', "doesn't": "don't" })[x]}`, 'bepl'); }
      }

      // artikllar
      if (a === 'a' && /^[aeio]|^(un(?!i|e)|umbrella|under|up|ugly|hour|honest)/.test(b) && !/^(one|once|euro|european)/.test(b)) add(i, i + 1, 'an ' + b, 'an', .5);
      else if (a === 'an' && (/^[bcdfgjklmnpqrstvwyz]|^h(?!our|onest|onor|onour|eir)/.test(b) || /^(uni(?!n|m)|use|usual|euro|one\b)/.test(b)) && !/^(mba|sms|fbi|hr|x|ngo|mp|lcd|led)$/.test(b)) add(i, i + 1, 'a ' + b, 'an', .5);
      if ((a === 'a' || a === 'an') && (isPl(b) || (isA(b) && !NC.has(b) && isPl(c))) && !(b === 'few' || b === 'sales' || b === 'savings' || b === 'customs' || b === 'goods' && isN(c))) { const k = isPl(b) ? i + 1 : i + 2, x = w[k]; if (!isN(w[k + 1]) && !(vs(x) && k === i + 1)) add(i, k, w.slice(i + 1, k + 1).join(' '), 'apl'); }
      if ((has(BE, a) || a === 'become' || a === 'becomes' || a === 'be') && !brk[i]) {
        let k = i + 1; if (b === 'very' || b === 'also') k++; const j0 = k; while (k < n && isA(w[k]) && !NC.has(w[k]) && !SUP.has(w[k]) && !brk[k]) k++;
        const x = w[k], sgS = a !== 'are' && a !== 'were'; if (x && ART.has(x) && sgS && fin(k + 1) && x !== 'kind' && !isPl(x) && w[j0] !== 'main' && !(i === 0) && !has(WH, pv) && !(VA.has(x) && vb(x) && !isA(w[j0])) && !/^(there)$/.test(pv || '') && !/^(own|same|online)$/.test(w[j0])) add(i, k, `${w.slice(i, j0).join(' ')} ${an(w[j0])} ${w.slice(j0, k + 1).join(' ')}`, 'a', .5);
      }
      if (start(i) && NC.has(a) && ART.has(a) && !isPl(a) && /^(who|that|which)$/.test(b) && (i === 0 || brk[i - 1])) add(i, i + 1, `${an(a)} ${a} ${b}`, 'a', .5);
      const bare = x => ART.has(x) && NC.has(x) && !isPl(x) && !/^(place|way|bank|school|university|hospital|phone|number|kind|type|system|form|amount|question|list|group|method|tool|reason|bank)$/.test(x);
      if (/^(have|has|had|need|needs|needed|want|wants|wanted|buy|buys|bought|get|gets|got|make|makes|made|open|opens|opened|create|creates|created|sign|signs|signed|find|finds|found|choose|chooses|chose|run|runs|start|starts|started|write|writes|wrote|send|sends|sent|use|uses|solve|solves|solved|manage|manages|build|builds|built|hire|hires|become|becomes|became|satisfy|satisfies|visit|visits|leave|leaves|left|change|changes)$/.test(a) && !(i && /^(a|an|the|of|in|their|his|its|our|my|this|that|price|market)$/.test(pv)) && !(VA.has(vb(a) || '') && isN(a) && !(has(SUBJP, pv) || has(SUBJS, pv) || pv === 'to' || isM(pv || '') || isPl(pv) || pv === undefined))) {
        let k = i + 1; while (k < n && isA(w[k]) && !NC.has(w[k]) && !SUP.has(w[k]) && !/^(own|same|online|free|full|whole)$/.test(w[k]) && !brk[k]) k++;
        const x = w[k], become = /^become/.test(vb(a) || a) || a === 'became'; if (bare(x) && k - i < 4 && fin(k + 1) && !(become && !HUM.has(x)) && !(x === 'job' && w[k + 1] === 'satisfaction') && !(VA.has(x) && vb(x))) add(i, k, `${a} ${an(b)} ${w.slice(i + 1, k + 1).join(' ')}`, 'art2', .5);
      }
      if (/^(for|of|in|to|with|by|from|about|on|at|between)$/.test(a) && bare(b) && fin(i + 2) && !(a === 'to' && vb(b)) && !(a === 'by' && /^(car|email|letter|website|computer|person|contract)$/.test(b)) && !(a === 'in' && /^(person|contract)$/.test(b)) && !(a === 'of' && /^(type|types|kind|kinds|sort|form|forms|number|level|job|role|position|profession|work|title)$/.test(pv || '')) && !(vg(b) && /^(you|them|him|her|us|me|the|a|new)$/.test(c || '')) && !(/^(from|to)$/.test(a) && (w[i + 2] === 'to' || w[i - 2] === 'from')) && !(a === 'between' && c === 'and')) add(i, i + 1, `${a} the ${b}`, 'art2', .5);
      if (a === 'same' && !/^(the|this|that|these|those|very|exactly)$/.test(pv || '') && i) add(i, i, 'the same', 'the', .5);

      // ikki inkor
      if ((/^(don't|doesn't|didn't|can't|cannot|won't)$/.test(a) || (AUX.has(a) && b === 'not'))) { const k = b === 'not' ? i + 2 : i + 1, x = w[k + 1]; if (vb(w[k]) && (x === 'nothing' || x === 'nobody' || (x === 'no' && isN(w[k + 2]))) && !brk[k]) add(i, k + 1, `${w.slice(i, k + 1).join(' ')} ${x === 'no' ? 'any' : x === 'nothing' ? 'anything' : 'anybody'}`, 'dneg'); }
      if (/^(nobody|nothing|never)$/.test(a) && (/^(don't|doesn't|didn't|can't|cannot)$/.test(b) || (/^(do|does|did)$/.test(b) && c === 'not'))) { const k = c === 'not' ? i + 3 : i + 2, v = vb(w[k]); if (v) add(i, k, `${a} ${/^(can't|cannot)$/.test(b) ? 'can ' + v : a === 'never' ? v : s3(v)}`, 'dneg'); }

      // gap ichidagi savol: know what do customers want
      if ((/^(know|knows|understand|understands|ask|asks|see|explain|explains|tell|tells|decide|decides|learn|learns|about|on|me|us|them|show|shows|out|remember)$/.test(a) || ((isPl(a) || HUM.has(a)) && /^(ask|asks|asked|tell|tells|told|show|shows|teach|explain)$/.test(pv || '')) || (isPl(a) && /^(your|our|their|the)$/.test(pv || '') && /^(ask|asks|tell|tells|show)$/.test(w[i - 2] || ''))) && has(WH, b)) {
        let k = i + 2; if ((b === 'what' || b === 'which' || b === 'how') && w[k] && (isN(w[k]) || /^(much|many|kind|type)$/.test(w[k])) && AUX.has(w[k + 1])) k++;
        const x = w[k], y = w[k + 1], N = np(k + 1), e = has(SUBJP, y) || has(SUBJS, y) || y === 'people' ? k + 1 : N ? N.end : -1, v = w[e + 1];
        if (e > 0 && /^(do|does|did)$/.test(x) && vb(v)) add(i, e + 1, `${w.slice(i, k).join(' ')} ${w.slice(k + 1, e + 1).join(' ')} ${x === 'do' ? v : x === 'does' ? s3(v) : past(v)}`, 'ind');
        else if (e > 0 && /^(can|will|should|could|must)$/.test(x) && vb(v)) add(i, e + 1, `${w.slice(i, k).join(' ')} ${w.slice(k + 1, e + 1).join(' ')} ${x} ${v}`, 'ind');
        else if (/^(is|are)$/.test(x) && (has(SUBJS, y) || has(SUBJP, y))) add(i, k + 1, `${w.slice(i, k).join(' ')} ${y} ${x}`, 'ind');
      }

      // make people to buy ; let them to go ; want that people buy
      const person = x => x && (/^(people|them|him|her|us|you|me|everyone|everybody|others|somebody|someone)$/.test(x) || (NP.has(x) && HUM.has(NP.get(x))) || HUM.has(x));
      if (/^(make|makes|made|making|let|lets|letting)$/.test(a)) { const k = /^(the|a|their|our|your|his|her)$/.test(b) && person(c) ? i + 2 : person(b) || (/^let/.test(a) && b === 'it') ? i + 1 : -1; if (k > 0 && w[k + 1] === 'to' && vb(w[k + 2])) add(i, k + 2, `${w.slice(i, k + 1).join(' ')} ${w[k + 2]}`, 'caus'); }
      if (/^(want|wants|wanted)$/.test(a) && !(b !== 'that' && whBefore(i))) {
        const t = b === 'that' ? i + 2 : i + 1, x = w[t], sbj = has(SUBJP, x) || has(SUBJS, x), o = sbj ? OBJ[x] || x : x, v = w[t + 1] && (vb(w[t + 1]) || vs(w[t + 1]));
        if (b === 'that' && !sbj && !isPl(x)) { const N = np(t), z = N && w[N.end + 1], u = z && (vb(z) || vs(z)); if (N && N.det && u && !isN(z)) add(i, N.end + 1, `${a} ${w.slice(t, N.end + 1).join(' ')} to ${u}`, 'want'); }
        if (x && v && ((b === 'that' && (sbj || isPl(x))) || (b !== 'that' && (OBJ[x] || (person(x) && vb(w[t + 1]) && pure(v) && !isN(w[t + 1])))))) add(i, t + 1, `${a} ${o} to ${v}`, 'want');
      }

      // do decisions -> make decisions
      if (/^(do|does|did|doing|done)$/.test(a) && (isPl(pv) || has(SUBJP, pv) || has(SUBJS, pv) || isM(pv) || i === 0 || /^(to|not|and|people|manager|company|boss|by|from|for|of|without|are|is|was)$/.test(pv || ''))) { let k = i + 1; while (/^(a|some|many|any|bad|good|quick|right|wrong|big|small|more|important|the|no|this|such|same|their|my|best|lot|of|much)$/.test(w[k] || '')) k++; if (/^(mistake|mistakes|decision|decisions|money|profit|choice|choices|offer|offers|progress|difference|agreement|agreements|complaint|complaints|plan|plans)$/.test(w[k] || '')) add(i, k, `${({ do: 'make', does: 'makes', did: 'made', doing: 'making', done: 'made' })[a]} ${w.slice(i + 1, k + 1).join(' ')}`, 'coll'); }

      // o'tgan zamon
      const mark = a === 'yesterday' ? i : a === 'last' && /^(year|week|month|summer|winter|night|time)$/.test(b) ? i + 1 : b === 'ago' ? i + 1 : -1;
      // vaqt oldingi, o'tgan zamondagi gapga tegishli bo'lishi mumkin: "the dollar changed yesterday | they get ..."
      if (mark >= 0 && !/^(since|the|from|until|for|than|of|with|to|in|and)$/.test(pv || '') && !w.slice(Math.max(0, i - 8), i).some(y => vd(y) && !vb(y) || /^(was|were|did|had)$/.test(y))) {
        const p = w[mark + 1], v = w[mark + 2]; if ((has(SUBJP, p) || has(SUBJS, p) || p === 'people') && v && (vb(v) || vs(v)) && !vd(v)) add(a === 'yesterday' || a === 'last' ? i : mark + 1, mark + 2, `${a === 'yesterday' || a === 'last' ? w.slice(i, mark + 1).join(' ') + ' ' : ''}${p} ${past(vb(v) || vs(v))}`, 'pst');
        else if (!clause(mark + 1)) for (let z = i - 1; z >= Math.max(1, i - 8); z--) { if (CONJ.has(w[z]) || brk[z] || AUX.has(w[z]) || w[z] === 'to') break; const q = w[z - 1]; if ((has(SUBJP, q) || has(SUBJS, q)) && !AUX.has(w[z - 2]) && (vb(w[z]) || vs(w[z])) && !vd(w[z])) { add(z - 1, z, `${q} ${past(vb(w[z]) || vs(w[z]))}`, 'pst'); break; } if (vd(w[z]) || has(BE, w[z])) break; }
      }
      if (/^(have|has|had)$/.test(a)) { const k = /^(already|just|never|also|not|always)$/.test(b) ? i + 2 : i + 1, x = w[k]; if (x && vd(x) && !vn(x) && !vb(x) && x !== 'was' && x !== 'had') add(i, k, `${w.slice(i, k).join(' ')} ${pp(vd(x))}`, 'pp'); }

      // well / good
      if (b === 'good' || (b === 'very' && c === 'good')) { const g = b === 'good' ? i + 1 : i + 2, q = w[g + 1], stop = g + 1 >= n || brk[g] || /^(and|but|because|so|in|with|at|when|if|or|then|too|also|together)$/.test(q), V1 = x => x && /^(speak|speaks|speaking|spoke|work|works|working|worked|know|knows|sell|sells|communicate|communicates|understand|understands|write|cook|manage|manages|prepare|prepared|play|plays|speak)$/.test(x); if (stop && (V1(a) || (/^(english|russian|it|them|languages|people|customers|business|team|company|job|everything)$/.test(a) && (V1(pv) || V1(w[i - 2]))))) add(i, g, `${a} ${b === 'very' ? 'very ' : ''}well`, 'adv'); }
      if (a === 'enough' && ADJP.has(b) && !isN(c) && !isA(c || '')) add(i, i + 1, b + ' enough', 'word');
      // for they, with he
      if (/^(for|with|give|gives|help|helps|tell|tells|ask|asks|about|from)$/.test(a) && OBJ[b] && b !== 'i' && !(c && (V.has(c) || /ed$/.test(c) || has(BE, c) || isM(c) || AUX.has(c) || has(ADV, c) || c === 'not' || isA(c)))) add(i, i + 1, isN(c) ? `${a} ${({ he: 'his', she: 'her', we: 'our', they: 'their' })[b]}` : `${a} ${OBJ[b]}`, isN(c) ? 'poss' : 'obj');

      // "... and prices is lower": ko'plikdagi ot + is/has/sells. Oldinda predlog, "who/that", "-ing" bo'lsa, ega boshqa so'z bo'lishi mumkin – jim turiladi
      if (isPl(a) && b && !start(i) && !brk[i] && !PLU.has(a) && !UNC.has(a) && !/^(days|dollars|years|hours|minutes|weeks|months|soums)$/.test(a) && (/^(is|was|has)$/.test(b) || /^(earns|buys|sells|gets|becomes|gives|makes|brings|pays|loses|wants|goes|comes|takes|finds|thinks|knows|spends|learns|creates|produces|provides|reduces|improves|chooses|prefers|grows|feels|uses|works|needs)$/.test(b))) {
        let z = i - 1; while (z > 0 && !brk[z] && (isA(w[z]) || has(DET, w[z]) || has(ADV, w[z]) || /^(more|other|most|many|some|all)$/.test(w[z]))) z--;
        let ok = z >= 0 && !brk[z] && /^(and|or)$/.test(w[z]); for (let y = z - 1; ok && y >= 0 && !brk[y]; y--) { if (CONJ.has(w[y]) && !/^(and|or|that|which|who)$/.test(w[y])) break; if (PREP.has(w[y]) || /^(to|who|that|which|what|how|where|whose|each|every)$/.test(w[y]) || /ing$/.test(w[y])) ok = false; }
        if (ok) add(i, i + 1, `${a} ${({ is: 'are', was: 'were', has: 'have' })[b] || vs(b)}`, /^(is|was|has)$/.test(b) ? 'bepl' : 'pl');
      }
      // ot + fe'l moslashuvi (faqat gap boshida turgan ega)
      if (start(i) && !sub && !(i && (AUX.has(pv) || PREP.has(pv))) && !subjunctive(i) && !(/^(who|which|that)$/.test(pv || '') && vs(a))) {
        const N = np(i); if (N && N.head !== 'example' && !(w[N.end + 1] === 'like' && /^(some|any|no|every)?things?$/.test(N.head)) && !inner(i, N.end + 1) && w[N.end + 1] !== 'then') {
          let k = N.end + 1; if (has(ADV, w[k])) k++; const x = w[k], pre = w.slice(i, k).join(' '), cnt = has(NUM, N.det) || /^(days|dollars|years|hours|minutes|weeks|months)$/.test(N.head);
          if (x && w[N.end + 1] === 'of' && !/^(number|lot|range|variety|group|kind|type|sum|series|percentage|team)s?$/.test(N.head)) { const Q = np(N.end + 2); if (Q) { const y = w[Q.end + 1]; if (N.num === 's' && Q.num === 'p' && (y === 'are' || y === 'were')) add(Q.end, Q.end + 1, `${Q.head} ${y === 'are' ? 'is' : 'was'}`, 'besg'); else if (N.num === 'p' && Q.num !== 'p' && (y === 'is' || y === 'was')) add(Q.end, Q.end + 1, `${Q.head} ${y === 'is' ? 'are' : 'were'}`, 'bepl'); } }
          else if (x && N.num === 'p' && !cnt && !PLU.has(N.head)) { const v = vs(x); if (x === 'is' || x === 'was' || x === 'has') { if (!(N.head === 'sales' && false)) add(i, k, `${pre} ${({ is: 'are', was: 'were', has: 'have' })[x]}`, 'bepl'); } else if (x === "doesn't" || (x === 'does' && w[k + 1] === 'not')) { const e = x === 'does' ? k + 1 : k, y = vb(w[e + 1]) || vs(w[e + 1]); add(i, y ? e + 1 : e, `${pre} ${x === 'does' ? 'do not' : "don't"}${y ? ' ' + y : ''}`, 'dont'); } else if (v && !vb(x) && !isN(x) && (pure(v) || evid(k + 1))) add(i, k, `${pre} ${v}`, 'pl'); else if (v && /^(works|needs|helps|costs|uses|wants|offers)$/.test(x) && evid(k + 1)) add(i, k, `${pre} ${v}`, 'pl'); }
          else if (x && N.num !== 'p' && !/^(all|both|many|several|few|most|some|other|two|three)$/.test(N.det || '')) {
            const v = vb(x), coll = PLU.has(N.head) || /^(team|staff|government|group|family)$/.test(N.head); if ((x === 'are' || x === 'were') && !coll) add(i, k, `${pre} ${x === 'are' ? 'is' : 'was'}`, 'besg'); else if (x === 'have' && !coll) add(i, k, pre + ' has', 'besg'); else if (!coll && (x === "don't" || (x === 'do' && w[k + 1] === 'not'))) { const e = x === 'do' ? k + 1 : k, y = vb(w[e + 1]); add(i, y ? e + 1 : e, `${pre} ${x === 'do' ? 'does not' : "doesn't"}${y ? ' ' + y : ''}`, 'dont'); }
            else if (v && !vd(x) && !coll && !isA(x) && ((pure(v) && !isN(x)) || (/^(need|help|work|use|start|offer|show|support|open|change|increase|cost|import|export)$/.test(v) && evid(k + 1) && (N.det || HUM.has(N.head) || N.head === 'company' || N.head === 'money' || (v === 'change' && /^(rate|price)$/.test(N.head))) && !(isN(x) && isN(w[k + 1]) && !isPl(w[k + 1]) && w[k + 1] !== 'money')))) add(i, k, `${pre} ${s3(v)}`, 's3');
          }
        }
      }
    }
    return out.sort((x, y) => x.i - y.i).map(({ i, ...e }) => e);
  }
  const an = x => /^(?:[aeio]|un(?!i)|umb|up|ug|hour|honest)/.test(x) && !/^(one|euro)/.test(x) ? 'an' : 'a';
  /* Fe'lmi: 2 – aniq fe'l, 1 – ot ham bo'lishi mumkin (cost, work), 0 – fe'l emas. Ro'yxatni gapdan ajratish uchun (engine.js) */
  const MORE = S('join merge combine unite split fire cut set run hold reject gain launch register manufacture assemble deliver assess evaluate estimate handle guide fix swap merge replace grow stay try let put win bring look');
  const verb = x => { const o = V.get(x); if (MORE.has(x)) return 2; if (!o) return /^(?:join|merg|combin|unit|fir|reject|gain|launch|register|manufactur|assembl|assess|evaluat|estimat|handl|guid|fix|swap)(?:s|es|ed|ing)$/.test(x) ? 2 : 0; const n = NC.has(x) || NP.has(x) || UNC.has(x); if (n && /ing$/.test(x)) return 1; return Object.values(o).some(pure) ? 2 : n || o.b ? 1 : 2; };
  const agent = x => HUM.has(x) || HUM.has(NP.get(x)) || /^(people|company|companies|firm|firms|business|businesses|organi[sz]ations?|shops?|stores?|banks?|governments?|country|countries|staff|team|teams|someone|somebody|one)$/.test(x);
  const OBJP = /^(them|him|her|us|me|it)$/;
  /* Matnda nechta gap bor (tinish belgisiz ham): s – ega + kesim, b – egasiz fe'l ("reduce costs"), k – bog'lanmagan joylar ("goods other countries"),
     g – bog'lovchi va yordamchi so'zlar soni, lead – boshida "companies should ..." bormi.
     Kalit so'zlar ro'yxatini gaplardan ajratish uchun (engine.js) */
  const SUBJ = S('i you we they he she it this that these those there who which what everyone everybody someone somebody nobody others people one'), CONT = /^(i|you|we|they|he|she|it|that|there|who|what|here)'(s|re|m|ll|ve|d)$/;
  const LINK = S('and or but because so if when while as than then also not very more most less too for example first second finally just only');
  // duduqlanish: ketma-ket takrorlangan 1–3 so'z bir marta hisoblanadi ("the company the company")
  const once = w => { const o = []; for (const x of w) { o.push(x); for (let k = 1; k < 4; k++) if (o.length >= 2 * k && o.slice(-k).join(' ') === o.slice(-2 * k, -k).join(' ')) { o.length -= k; break; } } return o; };
  function shape(text) {
    const w = once(text.toLowerCase().replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'").split(/\s+/).map(t => t.replace(/^[^a-z0-9]+|[^a-z0-9%]+$/g, '')).filter(Boolean)), n = w.length;
    const N = x => x !== undefined && (NC.has(x) || NP.has(x) || UNC.has(x) || x === 'people'), pl = x => NP.has(x) || x === 'people';
    const known = x => N(x) || V.has(x) || isA(x) || ADV.has(x) || PREP.has(x) || CONJ.has(x) || DET.has(x) || NUM.has(x) || BE.has(x) || AUX.has(x) || SUBJ.has(x) || LINK.has(x) || x === 'to' || MORE.has(x);
    const nounish = x => x !== undefined && (N(x) || !known(x)), helper = x => BE.has(x) || BEN.has(x) || isM(x) || AUX.has(x) || /^(has|have|had|dont|doesnt|cant|isnt|arent|wont)$/.test(x || '');
    const follow = x => x === undefined || DET.has(x) || PREP.has(x) || isA(x) || ADV.has(x) || SUBJ.has(x) || OBJP.test(x) || x === 'to' || pl(x) || UNC.has(x) || /^(more|less|many|much|up|down|well|better|not|together)$/.test(x);
    let s = 0, b = 0, k = 0; const g = w.filter(x => LINK.has(x) || PREP.has(x) || CONJ.has(x) || DET.has(x) || SUBJ.has(x) || helper(x)).length;
    // boshida "companies should / we need to / you can": bir ega va undan keyin sanalgan fe'llar
    const lead = w.slice(1, 7).some((x, i) => (isM(x) && x !== 'would' || /^needs?$/.test(x)) && (/^(i|we|they|you|he|she|it)$/.test(w[i]) || agent(w[i])));
    for (let i = 0; i < n; i++) {
      const x = w[i]; let j = i - 1; while (j >= 0 && (ADV.has(w[j]) || w[j] === 'not')) j--; const p = w[j], q = w[i + 1];
      if (CONT.test(x)) { s++; continue; }
      if (helper(x)) { if (p !== undefined && !helper(p) && p !== 'to' && (SUBJ.has(p) || nounish(p) || vg(p) || p === 'life')) s++; continue; }
      const base = vb(x) || MORE.has(x), third = vs(x), past = vd(x); if (!base && !third && !past) { if (/^(i|we|they|you|he|she)$/.test(p) && !known(x)) s++; else if (i && isA(x) && !N(x) && N(p) && j === i - 1 && (nounish(q) || isA(q))) k++; continue; }
      if (SUBJ.has(p)) { if (!(N(x) && /^(this|that|these|those|what|which|one)$/.test(p) && !follow(q))) s++; continue; }
      if (p === 'to' || helper(p) || DET.has(p)) continue;
      if (third && p && vg(p) && (!N(x) || follow(q))) { s++; continue; }     // "planning helps ..."
      if (nounish(p) && !(N(x) && !follow(q))) {
        let h = j; while (h > 0 && (nounish(w[h - 1]) && !V.has(w[h - 1]) || N(w[h - 1]) || isA(w[h - 1]) || DET.has(w[h - 1]))) h--;
        const o = w[h - 1], obj = o !== undefined && (V.has(o) || MORE.has(o)) && !helper(o);
        if (third && !(obj && CAUS.has(o))) { s++; continue; }
        if (base && !obj && !PREP.has(o) && (pl(p) || agent(p))) { s++; continue; }
      }
      if (base && !(N(x) && !follow(q)) && !PREP.has(p) && !isA(p)) b++;
    }
    // sanab beriladigan javob to'liq gap bilan boshlangan: "a CV should contain your name, education ...", "the main problems are ..."
    const open = w.slice(1, 7).some((x, i) => /^(is|are|have|has|need|needs|know|see|seen|use|used|contain|contains|include|includes|face|can|should|must)$/.test(x) && (/^(i|we|you|they|he|she|it|there)$/.test(w[i]) || (i && nounish(w[i])) || agent(w[i]))) && (DET.has(w[0]) || SUBJ.has(w[0]) || agent(w[0]) || isA(w[0]));
    return { s, b, k, n, g, lead, open };
  }
  /* Ibora ta'rifi: bog'langan ("a person who owns shares") yoki uzuq so'zlar qatori ("person company shares owner").
     f – belgilar (vaznlari engine.js, FRAG), ok – aniq bog'langan yoki juda qisqa, no – aniq uzuq so'zlar qatori */
  const GLUE = /^(out|off|up|down|many|much|several|some|any|and|or|not|to|minus|plus|again|using|used|paying|can|must|have|has|you|we|they|it)$/, HEAD = /^(it|this|a|an|the|to|when|these|they|if|how)$/, SMALL = /^(a|an|the|this|its|their|your|his|her|our|my|it|is|are|you|we|he|she|they|i|someone|something|when|to|if|these|how|all)$/;
  const REL = /^(amount|cost|price|value|number|percentage|part|list|group|lack|kind|type)$/;     // "of" talab qiladigan otlar: "cost goods", "list topics"
  const NEWN = /^(another|other|a|an|the|one|new|bigger|their|its|your)$/;
  function frag(text, term) {
    const W = t => t.toLowerCase().replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'").split(/\s+/).map(x => x.replace(/^[^a-z0-9]+|[^a-z0-9%]+$/g, '')).filter(Boolean), w = once(W(text)), tm = W(term), n = w.length, z = shape(w.join(' '));
    const N = x => NC.has(x) || NP.has(x) || UNC.has(x) || x === 'people', pl = x => NP.has(x) || x === 'people', seen = new Set(); let bare = 0, dup = 0, jun = 0, run = 0, max = 0;
    w.forEach((y, i) => { const p = w[i - 1], q = w[i + 1];
      if (N(y) || (V.has(y) && !BE.has(y))) { if (seen.has(y) && !NEWN.test(p || '') && w[i - 2] !== 'another') dup++; seen.add(y); }
      if (NC.has(y) && !vb(y) && !pl(y) && !N(q)) { let j = i - 1; while (j >= 0 && (N(w[j]) || isA(w[j]))) j--; if (!DET.has(w[j]) && !NUM.has(w[j])) bare++; }                      // artiklsiz birlikdagi ot
      if (p && (pl(p) && p !== 'sales' && (N(y) || isA(y) && !(PREP.has(q) && q !== 'of')) && !vb(y) || UNC.has(p) && isA(y) || REL.test(p) && (pl(y) || UNC.has(y))) && !/^(and|or)$/.test(q || '') && !/^(what|which|how|many|whose)$/.test(w[i - 2] || '')) jun++;       // "goods other countries"
      run = DET.has(y) || PREP.has(y) || CONJ.has(y) || BE.has(y) || GLUE.test(y) ? 0 : run + 1; max = Math.max(max, run); });
    const g = (z.g + w.filter(x => /^(minus|plus|again|using|used)$/.test(x)).length) / n, f = [g, z.s ? 1 : 0, z.k, 5 * bare / n, 5 * dup / n, jun, HEAD.test(w[0]) ? 1 : 0, Math.min(n, 12) / 12, w.filter(y => SMALL.test(y)).length / n, /ing$/.test(w[0]) ? 1 : 0];
    const named = tm.every((y, i) => w[i] === y) && /^(is|are|mean|means|was|shows|happens)$/.test(w[tm.length] || '');
    // haqiqiy bog'lovchi so'zlar ulushi ("people", "another", "not" gapni bog'lamaydi). Beshtadan bittasi ham bo'lmasa – so'zlar qatori
    const tie = (w.filter((x, i, L) => (LINK.has(x) && x !== 'not') || PREP.has(x) || CONJ.has(x) || (DET.has(x) && x !== 'one' && (x !== 'another' || z.s)) || (SUBJ.has(x) && !/^some(one|body)$/.test(x) && !(x === 'you' && L[i - 1] === 'thank') && !/^(people|one|others)$/.test(x)) || BE.has(x) || isM(x) || /^(to|has|have|had|minus|plus|using|used)$|\w's$/.test(x)).length) / n;
    const whole = z.s > 0 && /^(when|if|how|where)$/.test(w[0]) && n <= 7;     // "when two companies become one company"
    // yozib kiritilganda vergul bilan sanalgan bo'laklar: "loan, from a bank, to buy a house"
    const seg = text.split(/[,;]+/).filter(x => /[a-z]/i.test(x)), sums = / (and|or) /.test(seg[seg.length - 1] || '') && seg.slice(1, -1).every(x => x.trim().split(/\s+/).length < 3), cut = !sums && seg.length > 2 && n / seg.length <= 4 && !HEAD.test(w[0]) && !w.some(x => /^(is|are|means|mean|such|like|example)$/.test(x));
    // "borrow money bank", "find place office": fe'l + ikki ot, orasida "from / for / to" yo'q. "increase company value" – qo'shma ot
    const back = /^(again|back|away|together|abroad|alone|well|later|\w+ly)$/.test(w[n - 1]) && w[n - 1] !== 'friendly', noun = x => N(x) || !(/\w\wly$/.test(x) || DET.has(x) || NUM.has(x) || V.has(x) || isA(x) || ADV.has(x) || LINK.has(x) || PREP.has(x) || SUBJ.has(x) || MORE.has(x) || /thing$/.test(x));
    const vnn = n < 5 && !tie && !back && verb(w[0]) > 0 && !/ing$/.test(w[0]) && w.slice(1).filter(noun).length > 1 && !/^(company|waste|market|sales|customer|product|business|bank)$/.test(w[1]);
    const act = back && !jun && (n === 4 && verb(w[0]) > 0 || n === 3 && /ing$/.test(w[0]));     // "use waste materials again", "sending products back"
    const ger = !cut && n < 9 && /ing$/.test(w[0]) && (w[1] === 'to' || (DET.has(w[1]) && w[1] !== 'one' && w[1] !== 'another')) && !z.k;     // "trying to make risks smaller", "getting a higher position step by step"
    const doing = !cut && n < 8 && tie > 0 && !jun && !dup && w.some((x, i) => i > 1 && i < n - 1 && /\w\wing$/.test(x) && pl(w[i - 1]) && PREP.has(w[i - 2]));     // "different kinds of people working together"
    // xatosiz qisqa bo'lak: artiklsiz ot ham, takror ham, uzuq joy ham yo'q. "two companies join and make one company", "money for a new business", "profit divided by sales"
    const that = !cut && n > 4 && n < 9 && !dup && !jun && bare < 3 && /^(that|which|who)$/.test(w[1]) && /^(do|does|did|is|are|can|will|has|have)$/.test(w[2]);     // "progress that does not destroy nature"
    const neat = that || !cut && !bare && !dup && !jun && !z.k && ((n < 9 && z.s > 0 && (NUM.has(w[0]) || /^(several|many|some|different)$/.test(w[0]) || isA(w[0])) && pl(w[1]) && verb(w[2]) > 0)
      || (n < 9 && z.s > 0 && w.includes('like') && pl(w[0]) && verb(w[1]) > 0)     // "countries work like one big economy"
      || (tie >= 0.2 && ((g >= 0.25 && w.some(x => /^(a|an|the|your|their|its)$/.test(x))) || w.some((x, i) => (PREP.has(x) && /\w\wing$/.test(w[i + 1] || '')) || (/\w\w(ed|en)$/.test(x) && w[i + 1] === 'by')))));
    const no = !named && !act && !doing && !neat && (vnn || (n === 4 && jun && tie <= 0.25) || cut || (n < 4 ? n === 3 && !tie && (jun > 0 || w.filter((x, i) => noun(x) && (i || !/ing$/.test(x))).length > 1) && (jun > 0 || (!z.s && !(z.b && verb(w[0]) === 2))) : tie < 0.2 && !(z.s && n <= 6 && (NUM.has(w[0]) || whole)) && !(tie && /ing$/.test(w[0]))));
    const enu = !no && (/\b(such as|like|for example|including|and other)\b/.test(w.join(' ')) || (sums && seg.length > 2));     // misollar sanalgan ta'rif
    const ok = enu || !no && (act || ger || doing || neat || n < 4 || named || whole || (tie && !dup && !jun && !z.k && /ing$/.test(w[0])) || (n === 4 && tie >= 0.25 && !jun)
      || (!dup && !jun && !z.k && max <= 2 && g >= 0.2 && (f[3] <= 0.9 || g >= 0.4)) || (z.s > 0 && g >= 0.22 && !jun && !z.k) || (z.s > 0 && !dup && !z.k && n <= 7 && n / (z.s + z.b) <= 6));
    return { f, ok, no, enu: enu || (n === 3 && !no) };
  }
  return { check, verb, agent, shape, frag };
})();
if (typeof module !== 'undefined') module.exports = Gram;
