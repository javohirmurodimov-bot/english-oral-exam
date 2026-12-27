/* Baholash lug'ati: sinonimlar, tayyor iboralar va nutqni tanish xatolari. Brauzerda ham, node'da ham ishlaydi */
const Lex = (() => {
  /* Bir qatordagi so'zlar baholashda teng hisoblanadi (so'z bir nechta qatorda turishi mumkin) */
  const SYN = `company firm business corporation enterprise organisation
customer client buyer consumer shopper purchaser
employee worker staff personnel workforce
buy purchase acquire
sell sale
goods product item merchandise commodity
cost expense spending expenditure
income revenue earnings turnover
profit profitable profitability
money cash funds
big large huge great major enormous giant
small little tiny
amount quantity number volume
fast quick rapid speedy speed
help support assist assistance aid
important essential crucial vital necessary significant
main key principal primary central chief
difficult hard tough challenging complicated complex
easy simple
good great excellent nice fine positive wonderful perfect better best
bad poor negative terrible awful worse worst
start begin launch open found
stop finish end quit cease
keep maintain retain preserve hold
protect defend safeguard secure protection
improve develop enhance upgrade improvement development better
increase rise grow raise boost growth
expand expansion grow growth
decrease fall drop decline reduce cut reduction minimise
change vary alter modify shift fluctuate fluctuation
job work employment occupation vacancy
boss manager leader head chief director supervisor executive
country state nation
foreign international overseas abroad
global worldwide international world
government state authority
law legal legislation
rule regulation norm law
honest honesty truthful transparent transparency sincere truth
fair equal just equality fairness
trust confidence reliable reliability trustworthy believe
polite courteous respectful politeness respect
friendly kind welcoming pleasant nice
talk speak communicate chat communication conversation
discuss discussion debate talk
agreement contract deal treaty
meeting conference
satisfy happy pleased content satisfaction
angry anger annoyed annoying annoyance irritated irritate mad furious upset
feeling emotion feel emotional
calm relaxed relax
quiet silent silence
rest relax holiday vacation
learn study
teach train educate training education coach instruct
skill ability competence talent capability
expert specialist professional
problem difficulty trouble issue obstacle challenge
solve resolve fix settle solution repair
risk danger threat hazard risky dangerous
plan strategy planning
goal aim objective target purpose
idea concept thought
opinion view viewpoint
information data detail
document paper file
email mail letter
choose select pick choice selection
divide separate split
join combine unite merge integrate union
send deliver ship dispatch delivery
transport transportation shipping delivery carry
storage store keep stock
shop store supermarket outlet
factory plant
place location site
build construct
produce manufacture production
environment nature planet ecology environmental ecological
pollute pollution contaminate
waste rubbish garbage trash litter
clear understandable
short brief concise
strong powerful
listen hear
see look watch notice observe
person people someone somebody anybody anyone individual human
group team
together jointly collectively
different various diverse difference variety differ
same equal identical similar
new modern latest
famous popular known recognisable
rich wealthy
culture cultural tradition traditional custom
travel trip journey
cheap inexpensive affordable
tax duty tariff levy
limit restrict restriction limitation
reason cause
result outcome consequence
effect impact influence affect
late delay overdue
allow permit let permission
use utilise apply usage
need require requirement necessity
want wish desire
try attempt strive effort
own possess belong
loan credit
invest investment
save economise
get receive obtain gain earn
give provide offer supply
advertise advertising advertisement ad ads advert promote promotion promotional commercial
loyal loyalty faithful
competitor rival competition compete competitive
advantage benefit plus pros
disadvantage drawback minus cons downside
safe safety secure security
comfortable comfort convenient cosy
stress pressure stressful
independent independence freedom
responsible responsibility accountable obligation duty
promise guarantee commitment
decide decision
lead leadership leader
creative creativity imagination innovative innovation
confident confidence
flexible flexibility adapt adaptable
motivate motivation inspire encourage
salary wage
punish punishment fine penalty sanction
check control audit inspect monitor examine test verify
report inform
explain clarify
bribe bribery corruption corrupt
charity donate donation charitable
society community public social
energy electricity power
robot machine automation automatic machinery
mistake error fault
damage break destroy harm hurt injure injury
sick ill illness disease
picture image photo chart graph diagram illustration visual
audience listener public viewer
nervous afraid fear scared anxious worry
introduce introduction greet
conclusion conclude summary summarise
remember memorise recall memorable
understand understanding comprehend realise
phone telephone call
interrupt disturb
apologise sorry apology
complain complaint
recommend advise suggest recommendation suggestion advice
review feedback comment opinion
fee payment royalty charge
right licence permission
system model method
success successful succeed
fail failure bankrupt bankruptcy collapse
value belief principle
behave behaviour act conduct manner attitude
clothes clothing dress wear uniform suit
stay remain
equipment machine tool device machinery
total whole entire all overall
part piece section portion share
percentage percent share proportion
regular monthly constant
predict forecast expect estimate prediction expectation
economy economic economical economics
remove eliminate cancel abolish delete
often frequent regular usual
truck van vehicle car
find discover
not no never cannot without nobody none nothing nor`.split('\n').map(l => l.split(' '));

  /* Kalitda *nom deb yoziladigan so'z to'plamlari */
  const SET = {
    more: 'more big high great large exceed over above many',
    less: 'less few low small below under little',
    up: 'rise increase grow raise high strong big more expensive up',
    down: 'fall decrease drop decline reduce low weak small less down lose cheap'
  };

  /* Kalitlarda {nom} deb yoziladigan tayyor iboralar guruhi (birinchisi ekranda ko'rinadi) */
  const PH = {
    cheap: 'cheaper/low prices/less expensive/not expensive/=cost>less/prices go down/low =cost/good price/prices fall/reasonable price/pay less/cheap',
    dear: 'expensive/high prices/high cost/=cost a_lot/prices go up/pay more/costs more/prices rise',
    save: 'save money/spend less/reduce costs/cut costs/low costs/less costs/pay less/costs go down/not waste money/costs less',
    earn: 'earn more money/make money/more profit/high income/get>lot_of_money/get more money/get much money/get good money/good income/bring money/money comes/more income',
    jobs: 'create jobs/new =jobs/workplaces/more =jobs/=employment/give people jobs/provide jobs/less unemployment/reduce unemployment/hire people/job places/working places/people_can_work/find work/find a job',
    choice: 'more choice/variety/wide range/different products/many products/choose/more products/new products/different goods',
    newcust: 'new customers/more_customers/find customers/attract customers/bring customers/get customers/more people buy/customers come',
    tech: 'new technology/technologies/modern equipment/innovation/new machines/robots/computers/software/automation/new equipment',
    qual: 'quality/better products/high standard/best products',
    service: 'good service/excellent service/customer service/service/help customers/polite staff/friendly staff',
    loyal: 'loyal customers/come back/return/regular customers/buy again/keep customers/stay_with us/stay_with the company/customers stay/come again',
    trust: 'trust/reliable/confidence',
    image: 'reputation/image/good name/good impression/famous/well_known/good_opinion',
    brand: 'known brand/famous name/well_known/famous brand/popular brand/known name/famous company/strong brand',
    advert: 'advertising/marketing/promotion/commercials',
    risk: '^less>^no>^not>^without>^reduce>^low>risk/lose money/can fail/go bankrupt/go wrong/lose everything/not guarantee',
    lessrisk: 'less>risk/low>risk/=reduce>risk/=decrease>risk/=minimise>risk/safer/not so risky/small>risk/risk>*down/avoid risk/no>risk/protect>risk',
    lose: 'lose money/losses/less profit/lose profit/profit falls/lose part',
    boss: 'own boss/independent/freedom/no boss/not have a boss/are_free/be_free/am_free/nobody gives order/own decisions/nobody tells/work for myself/work for yourself/decide myself/do what i like/do what you like/do what i want',
    stress: '^less>^no>^not>^without>^reduce>^low>stress/long hours/hard work/work a lot/no free time/tired/till_night/until_night/on_sunday/on_weekend/a lot of responsibility/less time for family/day and night/responsible for everything',
    stable: 'stable/regular salary/job security/steady/every month/fixed salary/paid holidays/guaranteed/salary every month',
    team: 'team/teamwork/good employees/good staff/good workers/colleagues/professional staff/skilled workers',
    opinion: 'i_think/my_opinion/i_believe/personally/as_for_me/i_agree/not agree/point_of_view/i_would_say/my_view/to_my_mind/i_do_not_think/i_do_not_believe/i_disagree',
    depends: 'it depends/not always/both/on_the_other_hand/in some cases/sometimes',
    eg: 'for example/for instance/such_as/=example',
    train: 'training/teach/courses/seminars/educate',
    ontime: 'on_time/punctual/without>delay/not>late/in_time',
    envi: 'environment/ecology/pollution',
    soc: 'society/community',
    rel: 'good relationship/relations/partnership/friendship'
  };

  /* Nutqni tanish dasturi ko'p adashtiradigan so'zlar: eshitilgani -> aytilgani bo'lishi mumkin */
  const ASR = {
    sheep: 'ship', cheep: 'cheap', chip: 'cheap', prize: 'price', prizes: 'price', prise: 'price', lawn: 'loan', lone: 'loan', stuff: 'staff', stuffs: 'staff', bye: 'buy', cell: 'sell', cells: 'sell', sail: 'sale', sails: 'sale', cellar: 'seller',
    coast: 'cost', coasts: 'cost', loose: 'lose', prophet: 'profit', prophets: 'profit', dead: 'debt', death: 'debt', dept: 'debt', depth: 'debt', depths: 'debt', acid: 'asset', acids: 'asset', brent: 'brand', retailor: 'retailer', terrific: 'tariff', sheriff: 'tariff', terrif: 'tariff', kota: 'quota', soul: 'sole',
    chef: 'chief', waist: 'waste', costume: 'customer', costumes: 'customer', costumer: 'customer', costumers: 'customer', root: 'route', roots: 'route', rout: 'route', ethnic: 'ethics', ethnics: 'ethics', athletics: 'ethics', bride: 'bribe', brides: 'bribe', bravery: 'bribery', royal: 'loyal', cloths: 'clothes', currant: 'currency', currants: 'currency', trait: 'trade', tread: 'trade', fright: 'freight',
    bang: 'bank', gold: 'goal', golds: 'goal', murder: 'merger', murders: 'merger', lunch: 'launch', brunch: 'branch', brunches: 'branch', expert: 'export', experts: 'export', steakholder: 'stakeholder', steakholders: 'stakeholder', stickholder: 'stakeholder', holesaler: 'wholesaler', wholeseller: 'wholesaler', wholesailor: 'wholesaler', wearhouse: 'warehouse', wherehouse: 'warehouse',
    franchiser: 'franchisor', franchisers: 'franchisor', enterpreneur: 'entrepreneur', enterpreneurs: 'entrepreneur', entrepeneur: 'entrepreneur', enterprenuer: 'entrepreneur', intrapreneur: 'entrepreneur', cheque: 'check', gods: 'goods', wether: 'whether', stationary: 'stationery', principal: 'principle'
  };
  /* Bir harf farq qilsa ham teng emas */
  const NEQ = 'employer/employee contract/contact contract/contrast leader/lender lender/tender loyalty/royalty formal/normal expand/expend reader/leader producer/product produce/product franchisor/franchisee franchise/franchisee franchise/franchisor inventor/inventory customer/customs private/primate nation/notion content/contest invest/invent insure/ensure export/expert expert/expect except/expect effect/defect retail/detail weather/whether relation/rotation cooperation/corporation cooperate/corporate compete/complete quality/equality broker/broken letter/better matter/better resign/design importance/important mother/brother mother/bother rather/father holder/folder further/father'.split(' ').map(p => p.split('/'));
  /* Ibora nimani bildiradi: A – odam yoki kompaniya, M – pul, P – joy, D – hujjat, F – his, T – narsa yoki buyum, N – miqdor, qiymat yoki foiz.
     Ta'rif boshqa turkumdan boshlansa ("it is a person who…" – to'lov haqida), javob noto'g'ri */
  const KIND = {
    A: 'Entrepreneur|Shareholder|Multinational business|Credit agency|Supplier|Wholesaler|Manufacturer|Sole trader|CEO|Collaborator|Intern|Franchisor|Franchisee|Target market|End-user|Shortlisted candidates|Predecessor|Returning customers|Focus groups',
    AP: 'Retailer|Subsidiary', P: 'Headquarters|Warehouse|Foreign exchange market', D: 'Franchise agreement|Invoice|Agenda|Appendix|Professional qualifications|Official paperwork', DT: 'Mailshot', DN: 'Credit rating',
    M: 'Outstanding debts|Revenue|Debt|Company profits|Financial losses|Operating expenditure|Costs|Expenses|Venture capital|Business loans|Liabilities|Operating profit|Gross profit|Net income',
    MN: 'Financial exposure|Taxes|Franchise fees|Management fee|Outstanding balance|Retained profit|Turnover', NM: 'Market share|Gross profit margin|Return on investment|Exchange rate|Consumer purchasing power', MD: 'Mortgage', MT: 'Liquid assets', TM: 'Assets',
    N: 'Warehouse capacity|Workload', T: 'Raw materials|Peelings|Effluent', TND: 'Inventory', FA: 'Annoyance|Frustration|Gratitude|Rage'
  };
  // Bir o'zakdan yasalgan, ma'nosi bir xil so'zlar: "late payment" = "pay late". Ma'nosi boshqalari (expense/expensive, use/useful) atayin yo'q
  const DER = `pay payment|argue argument|agree agreement|negotiate negotiation|prepare preparation|compare comparison|explain explanation|connect connection|cooperate cooperation|collaborate collaboration|create creation|creative creativity
innovate innovation innovative|stable stability|analyse analysis analyze|able ability|efficient efficiency|insure insurance|patient patience|calculate calculation|measure measurement|enjoy enjoyable enjoyment|distribute distribution|react reaction
respond response|diverse diversity diversify|strong strength strengthen|health healthy|apply application|dismiss dismissal|appreciate appreciation|depreciate depreciation|politics political|partner partnership|recruit recruitment|retain retention
sign signature|free freedom|encourage encouragement|wealth wealthy|high height|wide width|deep depth|long length|sad sadness|happy happiness|attract attractive attraction|persuade persuasion persuasive|support supportive|popular popularity
similar similarity|manage management|employ employment|value valuable|relation relationship relate|technology technological|flexible flexibility|responsible responsibility|loyal loyalty|honest honesty|safe safety|motivate motivation
communicate communication|invest investment|improve improvement|develop development|expand expansion|reduce reduction|protect protection|produce production|satisfy satisfaction|recommend recommendation|transparent transparency|secure security
reliable reliability|require requirement|fail failure|choose choice|decide decision|discuss discussion|solve solution|deliver delivery|educate education|qualify qualification|promote promotion|resign resignation|finance financial`.split(/[|\n]/).map(x => x.trim().split(' '));
  // Bir tomonlama: "a seller of goods" = "sells goods", lekin "sell" degani "seller" degani emas
  const AGT = { found: 'find', lives: 'live', owner: 'own', owners: 'own', knowledge: 'know' };
  'seller:sell buyer:buy maker:make producer:produce provider:provide manager:manage leader:lead borrower:borrow lender:lend exporter:export importer:import distributor:distribute investor:invest competitor:compete speaker:speak listener:listen trainer:train employer:employ user:use'
    .split(' ').forEach(x => { const [a, b] = x.split(':'); AGT[a] = AGT[a + 's'] = b; });
  return { SYN, SET, PH, ASR, NEQ, KIND, DER, AGT };
})();
if (typeof module !== 'undefined') module.exports = Lex;
