/* مولّد تلقائي من costs-core.js (tools/gen-costs-calc.js) — متعدلوش باليد */
var COSTS_CALC=(function(module){
/* تكاليف الموالح — محرك الحساب.
   calc و _ld و f منسوخين حرفيًا من البرنامج الأصلي (citrus-costs، 31 أكتوبر 2026) — ممنوع تعديل طريقة الحساب.
   أسعار DEF الافتراضية اتحدثت في v2.0.4 من القيم اللي أكدها صاحب البرنامج؛ الحقول اللي ما ظهرتش في اللقطات فضلت زي ما هي.
   الإضافات تحت (parseNum / checkVal / toStore) بتخص قراءة المدخلات بس، ومش بتلمس طريقة الحساب. */
/*ORIG-BEGIN*/
const DEF={net:22638,usd:52,raw:10,cullP:8,loss:0.035,cull:0.15,pw:0.005,pkg:0,variety:'برتقال أبوسرة تلوين',date:'2026-10-11',sar:3.7567,nC:1,pal1:21,
pk:[['كرتون مقفول 7 ك',23,7],['كرتون أوبن توب 7 ك',32,7],['كرتون مقفول 14 ك',56,14],['كرتون مقفول 15 ك',61,15],['صندوق بلاستيك جامبو 15 ك',18,15],['صندوق بلاستيك 8 ك',13.5,7.5]],
sup:[['باليت',520],['مناديل وبصمة',170],['كود',300],['شنمبر',85],['فحص وعينة وتخليص',293],['زوايا',100],['ستيكر فحص',30],['كمسيونجي',0],['أخرى',0]],
var:[['برتقال أبوسرة تلوين',2500],['برتقال بلدي',1800],['برتقال صيفي',1800],['ليمون',1800],['يوسفي',1800],['جريب فروت',1800]]};
function calc(s){const T=s.net/1000,r={};
r.rawNeed=s.net/((1-s.loss)*(1-s.cull));r.lossKg=r.rawNeed*s.loss;r.cullKg=(r.rawNeed-r.lossKg)*s.cull;r.cullSale=r.cullKg*s.cullP;
r.buy=1000*s.raw;r.lossC=r.lossKg*s.raw/T;r.cullC=r.cullKg*(s.raw-s.cullP)/T;r.rawT=r.buy+r.lossC+r.cullC;
r.supT=s.sup.reduce((a,x)=>a+(+x[1]||0),0);const v=s.var.find(x=>x[0]===s.variety);r.wash=v?+v[1]:0;
const pc=p=>{const packed=Math.ceil(s.net/p[2]),bought=Math.ceil(packed*(1+s.pw));return{packed,bought,cost:bought*p[1]/T}};
const p=s.pk[s.pkg];const q=pc(p);r.packed=q.packed;r.bought=q.bought;r.pkgC=q.cost;r.pkgW=p[2];r.pkgName=p[0];
r.ton=r.rawT+r.pkgC+r.supT+r.wash;r.kg=r.ton/1000;r.perPkg=r.kg*p[2];r.cont=r.ton*T;
r.cmp=s.pk.map(x=>({n:x[0],v:r.rawT+r.supT+r.wash+pc(x).cost}));const mn=Math.min(...r.cmp.map(x=>x.v/s.usd));r.cmp.forEach(x=>x.d=x.v/s.usd-mn);return r}
function _ld(K,OLD){let o=null;try{const raw=localStorage.getItem(K);if(raw){const p=JSON.parse(raw);o=p&&p.S?p.S:p}else if(OLD){const r2=localStorage.getItem(OLD);if(r2)o=JSON.parse(r2)}}catch(e){o=null}
 const d=JSON.parse(JSON.stringify(DEF));if(!o||typeof o!=='object')return d;for(const k in d){if(o[k]!==undefined&&o[k]!==null&&(Array.isArray(d[k])===Array.isArray(o[k])))d[k]=o[k]}for(const k in o)if(!(k in d))d[k]=o[k];return d}
const f=(x,d=2)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
/*ORIG-END*/
/* تحويل المدخل لرقم: يقبل الأرقام العربية (٠-٩ و ۰-۹) والفاصلة العشرية العربية «٫» وفاصل الآلاف «٬»؛
   الفاصلة «,» فاصل آلاف لو بعدها مجموعات من 3 أرقام (24,000)، وغير كده علامة عشرية (10,5 = 10.5). يرجّع NaN لو المدخل مش رقم. */
function parseNum(x){if(typeof x==='number')return isFinite(x)?x:NaN;
  var s=String(x==null?'':x).trim().replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x660}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x6F0})
    .replace(/\u066B/g,'.').replace(/[\u066C\s\u00A0\u202F]/g,'').replace(/[\u2212\u2013]/g,'-');
  if(s==='')return NaN;
  if(/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');
  else if(/^[-+]?\d*,\d+$/.test(s))s=s.replace(',','.');
  if(!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s))return NaN;
  return parseFloat(s)}
/* قواعد المدخلات: gt0 = أكبر من صفر، ge0 = صفر أو أكتر، pct = من 0 لأقل من 100 */
var RULES={bank:['رسوم التحويل البنكي','pct'],usd:['سعر الدولار','gt0'],sar:['سعر الدولار بالريال','gt0'],raw:['سعر الخام واصل المحطة','ge0'],cullP:['سعر بيع الفرزة محلي','ge0'],net:['الصافي في الحاوية','gt0'],
  nC:['عدد الحاويات','gt0'],pal1:['باليتات الحاوية','gt0'],loss:['نسبة الهالك من الخام','pct'],cull:['نسبة الفرزة بعد الهالك','pct'],pw:['هالك العبوات','pct']};
/* رسالة الخطأ أو '' — opt: الخانة الفاضية = صفر (زي البرنامج الأصلي في الجداول) */
function checkVal(raw,rule,opt){var t=String(raw==null?'':raw).trim();if(t==='')return opt&&rule!=='gt0'?'':'فاضي — اكتب رقم';
  var x=parseNum(t);if(!isFinite(x))return 'مكتوب غلط';
  if(rule==='gt0'&&!(x>0))return 'لازم يكون أكبر من صفر';
  if(rule==='ge0'&&x<0)return 'مينفعش يكون بالسالب';
  if(rule==='pct'&&(x<0||x>=100))return 'لازم تكون صفر أو أكتر، وأقل من 100';
  return ''}
/* القيمة اللي بتتخزن في S بنفس شكل البرنامج الأصلي: (+قيمة||0) والنسب ÷ 100 */
function toStore(raw,pct){var t=String(raw==null?'':raw).trim();var x=t===''?0:parseNum(t);return pct?(x||0)/100:(x||0)}
/* ---------- محلي سوبرماركت — فرزة مقاسات 100-113 (v2.2.0، طلب أمير 24/11/2026) ----------
   مخرج مستقل من الخام جنب التصدير والفرزة والهالك: نسبته من الفاكهة بعد الهالك (نفس أساس نسبة الفرزة)، والفرزة بتفضل زي ما هي مكتوبة.
   توزيع الخام: هالك = هالك% · فرزة = (1−هالك)×فرزة% · سوبرماركت = (1−هالك)×سوبرماركت% · تصدير = الباقي = (1−هالك)×(1−فرزة−سوبرماركت) → المجموع 100%.
   فالسوبرماركت بيقلل نصيب التصدير من نفس الخام (الخام المطلوب لطن تصدير بيزيد)، وبيتباع بسعره هو شامل وزن الصندوق.
   calc() الأصلية ما اتلمستش: calcX = calc على فرزة+سوبرماركت (نفس الخام المطلوب والهالك بالظبط) وبعدين جزء السوبرماركت بيتسعّر بسعره بدل سعر الفرزة.
   لو النسبة صفر النتيجة هي calc بالظبط. S.sm = {p: نسبة من الفاكهة بعد الهالك (0..1)، price، basis: 'kg' ج/كجم قائم (فاكهة + وزن الصندوق) أو 'box' ج/صندوق،
   box: رقم نوع الصندوق، bx: [[الاسم، سعر الصندوق ج، صافي الفاكهة كجم، وزن الصندوق فاضي كجم]...]، oth: مصاريف تانية ج/صندوق، sizes: نص للعرض}
   نفس الكود حرفيًا في be-core.js — test/sm.test.js بيطابقهم. */
const SM_DEF={p:0,price:12,basis:'kg',box:0,oth:0,sizes:'100-113',bx:[['صندوق جامبو 15 كجم',18,15,0.65],['صندوق بلاستيك 8 كجم',13.5,7.5,0.8]]};
function smState(s){const d=JSON.parse(JSON.stringify(SM_DEF)),o=s&&s.sm;
 if(o&&typeof o==='object'){for(const k in d)if(o[k]!==undefined&&o[k]!==null&&Array.isArray(d[k])===Array.isArray(o[k]))d[k]=o[k]}
 d.bx=(d.bx||[]).filter(b=>Array.isArray(b));if(!d.bx.length)d.bx=JSON.parse(JSON.stringify(SM_DEF.bx));d.box=Math.floor(+d.box)||0;if(d.box<0||d.box>=d.bx.length)d.box=0;
 if(d.basis!=='box')d.basis='kg';return d}
function smOf(s,loss,cull){const n=x=>{const v=+x;return isFinite(v)?v:0};const m=smState(s);loss=n(loss!=null?loss:s.loss);cull=n(cull!=null?cull:s.cull);
 const b=m.bx[m.box],net=n(b[2]),tare=n(b[3]),cost=n(b[1]),oth=n(m.oth),price=n(m.price),share=Math.min(1,Math.max(0,n(m.p))),exp=1-cull-share;
 const over=share>0&&exp<=1e-9;                                  // الفرزة + السوبرماركت ≥ 100% = مفيش تصدير
 const on=share>0&&net>0&&!over&&loss<1;
 const kgT=on?1000*share/exp:0,boxes=on?kgT/net:0,gross=boxes*(net+tare);   // كجم سوبرماركت لكل طن تصدير صافي
 const rev=m.basis==='box'?boxes*price:gross*price,boxC=boxes*(cost+oth),netRev=rev-boxC,asCull=kgT*n(s.cullP);
 const split={loss:loss,cull:(1-loss)*cull,sm:(1-loss)*share,exp:(1-loss)*Math.max(0,exp)};
 return {on,over,m,name:String(b[0]||''),share,net,tare,cost,oth,price,basis:m.basis,kgT,boxes,gross,rev,boxC,netRev,asCull,gain:on?netRev-asCull:0,
  perKg:kgT>0?netRev/kgT:null,perBox:boxes>0?rev/boxes:null,split}}
function calcX(s){const x=smOf(s);if(!x.on){const r=calc(s);r.sm=x;return r}
 const s2=JSON.parse(JSON.stringify(s));s2.cull=(+s.cull||0)+x.share;const r=calc(s2),T=s.net/1000,raw2=r.rawT;r.sm=x;
 const after=r.rawNeed-r.lossKg;r.cullKg=after*(+s.cull||0);r.smKg=after*x.share;r.cullSale=r.cullKg*s.cullP;r.cullC=r.cullKg*(s.raw-s.cullP)/T;
 r.smBoxes=x.boxes*T;r.smGross=x.gross*T;r.smRev=x.rev*T;r.smBoxC=x.boxC*T;r.smNet=x.netRev*T;r.smC=(r.smKg*s.raw-r.smNet)/T;   // تكلفة السوبرماركت ج/طن = خامه − صافي بيعه بعد الصندوق
 r.smGain=x.gain;r.rawT=r.buy+r.lossC+r.cullC+r.smC;r.ton=r.rawT+r.pkgC+r.supT+r.wash;r.kg=r.ton/1000;r.perPkg=r.kg*r.pkgW;r.cont=r.ton*T;
 const dl=r.rawT-raw2;r.cmp.forEach(c=>c.v+=dl);return r}
/* عبوات وأصناف مضافة في التحديثات من غير تعديل DEF/calc الأصليين.
  ensureCostsCatalog بيلزّقهم في القايمة المحفوظة لو الاسم مش موجود، من غير ما يغيّر أسعار أو أوزان العبوات القديمة. */
var EXTRA_PK=[['صندوق بلاستيك 5 ك ملوّن',13,5,200],['صندوق بلاستيك 2.5 ك ملوّن',11,2.5,400]];
var EXTRA_VAR=[['أفندي',1800]];
/* وزن الصندوق الفاضي لأنواع السوبرماركت الجديدة مش معروف — بيتسجل 0 وقابل للتعديل، من غير اختراع رقم. */
function ensureSmBoxes(s){if(!s||typeof s!=='object')return false;var ch=false;
 if(!s.sm||typeof s.sm!=='object'){s.sm=JSON.parse(JSON.stringify(SM_DEF));ch=true}
 if(!Array.isArray(s.sm.bx)||!s.sm.bx.length){s.sm.bx=JSON.parse(JSON.stringify(SM_DEF.bx));ch=true}
 function has(nm){return s.sm.bx.some(function(b){return b&&b[0]===nm})}
 EXTRA_PK.forEach(function(p){if(!has(p[0])){s.sm.bx.push([p[0],p[1],p[2],0]);ch=true}});
 if(Array.isArray(s.pk))s.pk.forEach(function(p){if(p&&p[0]&&String(p[0]).indexOf('صندوق')>=0&&!has(p[0])&&!DEF.pk.some(function(o){return o[0]===p[0]})){s.sm.bx.push([p[0],+p[1]||0,+p[2]||0,0]);ch=true}});
 return ch}
/* v2.9.1 (t24u/t25u): شيل بند «مناديل وبصمة» مرة واحدة من المستلزمات المحفوظة؛
   عبوات صندوق/باليت الناقصة (من غير ما نكتب فوق رقم المستخدم): جامبو 15 ك = 80، بلاستيك 8 ك = 120، أوبن توب 7 ك = 140.
   v2.9.3: كرتون مقفول 7 ك = 154 (نفس المصدر الموجود في القرار/PINNED: 11 باليت × 154، وDEC_DEF). مقفول 14 و15 مفيش مصدر — مش هنخترع رقم. */
var FILL_CPP={'صندوق بلاستيك جامبو 15 ك':80,'صندوق بلاستيك 8 ك':120,'كرتون أوبن توب 7 ك':140,'كرتون مقفول 7 ك':154};
function migrateCosts(s){if(!s||typeof s!=='object')return false;var ch=false;
 if(!s.migNapkin){
  if(Array.isArray(s.sup)){var n=s.sup.length;s.sup=s.sup.filter(function(x){return !(x&&/مناديل/.test(String(x[0]||'')))});if(s.sup.length!==n)ch=true}
  if(s.napkinBy){delete s.napkinBy;ch=true}
  s.migNapkin=1;ch=true}
 /* v2.9.3 (أمير t1u): سعر بيع الفرزة 8 ج/كجم وهالك الخام 3.5% — مرة واحدة على البيانات المحفوظة (migCull8)؛ بعدها أي تعديل منه بيفضل زي ما كتبه.
    نفس الأرقام بقت في DEF (جهاز جديد أو «رجوع للأرقام الأصلية»). calc ما اتلمستش. */
 if(!s.migCull8){s.cullP=8;s.loss=0.035;s.migCull8=1;ch=true}
 if(Array.isArray(s.pk))s.pk.forEach(function(p){if(!p||FILL_CPP[p[0]]==null)return;var c=p[3];if(c==null||c===''||!(+c>0)){p[3]=FILL_CPP[p[0]];ch=true}});
 /* v2.9.5 (أمير t35u): صافي الحاوية تلقائي من الباليتات × كرتون/باليت × صافي الكرتونة (مش 24 طن)، وعدد الحاويات بدل الصافي الثابت.
    عبوة واحدة: باليتات الحاوية pal1 (افتراضي 21). الريال 3.7567 زي الصوافي (نفس السعر). مرة واحدة (mig295)، والخلطة بالباليتات زي ما هي. */
 if(!s.mig295){if(!(+s.nC>=1))s.nC=1;if(!(+s.pal1>0))s.pal1=PAL_DEF;if(+s.sar===3.75)s.sar=3.7567;s.mig295=1;ch=true}
 return ch}
function ensureCostsCatalog(s){if(!s||typeof s!=='object')return false;var ch=false;
 if(Array.isArray(s.pk))EXTRA_PK.forEach(function(p){if(!s.pk.some(function(x){return x&&x[0]===p[0]})){s.pk.push(p.slice());ch=true}});
 if(Array.isArray(s.var)&&!s.var.some(function(v){return v&&v[0]==='أفندي'})){s.var.push(['أفندي',1800]);ch=true}
 if(ensureSmBoxes(s))ch=true;
 if(migrateCosts(s))ch=true;
 return ch}
/* v2.9.5 — صافي الحاوية تلقائي (أمير t35u): مجموع (باليتات × كرتون/باليت × صافي الكرتونة كجم) لكل عبوة في الحاوية.
   خلطة = سطور s.mix بالباليتات؛ عبوة واحدة = s.pal1 باليت (افتراضي 21). عبوة فيها باليتات ومن غير كرتون/باليت أو وزن = ناقص (الواجهة بتطلبه، مش بنخمّن).
   withNet بيحط الصافي المحسوب في net قبل calc() الأصلية (اللي ما اتلمستش). لو مفيش صافي محسوب بنسيب net زي ما هو ونعلّم netMiss. */
var PAL_DEF=21;
function nCof(s){var n=Math.floor(+(s&&s.nC));return n>=1?n:1}
function netInfo(s){var o={net:0,pal:0,miss:[],rows:[],ok:false};if(!s||!Array.isArray(s.pk))return o;
 var list=[];if(Array.isArray(s.mix)&&s.mix.length>=2)s.mix.forEach(function(row){var i=Math.floor(+row.i);if(i>=0&&i<s.pk.length&&s.pk[i])list.push({i:i,pal:+row.pal})});
 if(list.length<2){var i0=Math.floor(+s.pkg);if(!(i0>=0&&i0<s.pk.length))i0=0;list=[{i:i0,pal:(+s.pal1>0?+s.pal1:PAL_DEF)}]}
 list.forEach(function(x){var p=s.pk[x.i]||[],w=+p[2],b=+p[3],pal=x.pal>0?x.pal:0;
  if(pal>0&&!(w>0))o.miss.push({i:x.i,k:'w',name:String(p[0]||'')});if(pal>0&&!(b>0))o.miss.push({i:x.i,k:'b',name:String(p[0]||'')});
  var net=pal>0&&w>0&&b>0?pal*b*w:0;o.net+=net;o.pal+=pal;o.rows.push({i:x.i,pal:pal,net:net})});
 o.ok=o.net>0&&!o.miss.length;return o}
function withNet(s){var c=JSON.parse(JSON.stringify(s)),ni=netInfo(c);if(ni.net>0)c.net=ni.net;c._ni=ni;return c}
/* صافي كجم في الباليت = وزن العبوة × عدد الصناديق في الباليت (لو الاتنين موجودين). */
function palNetKg(p){var w=+p[2]||0,b=+p[3]||0;return w>0&&b>0?w*b:0}
/* حصص الخلطة: [{i, pal, net}] صافي كجم. لو عبوة واحدة أو مفيش mix نرجّع null — الحساب يبقى calc/calcX حرفياً. */
function mixList(s){if(!s||!Array.isArray(s.pk))return null;var m=s.mix;if(!Array.isArray(m)||m.length<2)return null;
 var out=[];m.forEach(function(row){var i=Math.floor(+row.i);if(!(i>=0&&i<s.pk.length))return;var p=s.pk[i];if(!p||!(+p[2]>0))return;
  var pn=palNetKg(p),pal=+row.pal,net=0;if(!(pal>=0))pal=0;if(pn>0&&pal>0)net=pal*pn;/* v2.9.5: الصافي من الباليتات بس */out.push({i:i,pal:pal,net:net,p:p})});
 return out.length>=2?out:null}
/* v2.9.5: توزيع باليتات الحاوية (اللي فيها دلوقتي، أو pal1/21) بالتساوي على العبوات، والباقي للأولى. الصافي = باليت × كرتون/باليت × وزن. */
function defaultMix(s,idxs){var n=idxs.length,cur=netInfo(s).pal,P=Math.round(cur>0?cur:(+s.pal1>0?+s.pal1:PAL_DEF)),base=n?Math.floor(P/n):0,extra=n?P-base*n:0;
 return idxs.map(function(i,k){var pal=base+(k<extra?1:0);return {i:i,pal:pal,net:pal*palNetKg(s.pk[i])}})}
function packSlice(s,p,netKg){var T=netKg/1000,packed=Math.ceil(netKg/p[2]),bought=Math.ceil(packed*(1+s.pw));return{packed:packed,bought:bought,pkgC:T>0?bought*p[1]/T:0,pkgW:p[2],pkgName:p[0]}}
/* خلطة عبوات على نفس الصنف: تكلفة كل عبوة لصافي حصتها، والإجمالي مرجّح. عبوة واحدة = calcX بالظبط. calc() نفسها ما اتلمستش. */
function calcMix(s){var r=(typeof calcX==='function'?calcX:calc)(s),mix=mixList(s);
 if(!mix){r.mix=null;return r}
 var T=s.net/1000,rows=[],totNet=0,totCost=0,totPacked=0,totBought=0;
 mix.forEach(function(row){var q=packSlice(s,row.p,row.net),ton=r.rawT+q.pkgC+r.supT+r.wash;
  totNet+=row.net;totCost+=q.pkgC*(row.net/1000);totPacked+=q.packed;totBought+=q.bought;
  rows.push({i:row.i,name:row.p[0],w:row.p[2],price:row.p[1],pal:row.pal,net:row.net,pct:0,packed:q.packed,bought:q.bought,pkgC:q.pkgC,ton:ton,kg:ton/1000,perPkg:ton/1000*row.p[2],cont:ton*(row.net/1000)})});
 var wsum=totNet>0?totNet:1;rows.forEach(function(x){x.pct=x.net/wsum*100});
 /* v2.3.1 (مراجعة t198): «الإجمالي المرجّح» = تكلفة العبوات ÷ الصافي الموزّع فعلاً، فبيساوي متوسط سطور الخلطة المرجّح بالصافي
    حتى لو الموزّع مختلف عن صافي الحاوية (قبل كده كان بيقسم على صافي الحاوية فالإجمالي يطلع غير متوسط السطور). */
 var pkgC=totNet>0?totCost/(totNet/1000):0;
 r.pkgC=pkgC;r.packed=totPacked;r.bought=totBought;r.pkgW=null;
 r.pkgName=rows.map(function(x){return x.name}).join(' + ');
 r.ton=r.rawT+r.pkgC+r.supT+r.wash;r.kg=r.ton/1000;r.perPkg=null;r.cont=r.ton*T;
 r.mix={rows:rows,totNet:totNet,totPal:rows.reduce(function(a,x){return a+(+x.pal||0)},0),pkgC:pkgC};
 return r}
/* v2.9.0 — خصم الخام من المورد (أمير t20u). الحساب الأصلي calc/calcX/calcMix ما بيتلمسش.
   الخصم لكل صنف (discBy زي rawBy). فاضي أو صفر = مفيش خصم، والنتائج زي ما هي حرفياً في الحقول الأصلية.
   أنواع: kg = قيمة ج/كجم، pct = نسبة من سعر الخام، tot = مبلغ إجمالي ج.
   لـ kg/pct: الإجمالي = الكمية (طن) × (القيمة أو سعر الخام×النسبة)، والكمية الفعّالة متتقيدش بأكتر من خام عدد الحاويات المخصصة (مع تحذير).
   لـ tot: المبلغ زي ما هو لو مفيش كمية؛ لو في كمية خام والحاويات المخصصة محتاجة أقل منها، المبلغ يتحسب بنسبة الكمية المستخدمة (v2.9.5).
   توزيع على N حاوية (افتراضي 1): أثر الحاوية = الإجمالي÷N، أثر الطن الصافي = (الإجمالي÷N)÷صافي الحاوية بالطن.
   في الشحنة: الخصم الإجمالي مرة واحدة (مش × عدد حاويات الشحنة). لو الشحنة أكبر من N، يتطبق على ما يعادل N حاوية بس. */
function discOf(s){const m=s&&s.discBy,v=s&&s.variety,d=m&&typeof m==='object'&&!Array.isArray(m)&&v?m[v]:null;
 if(!d||typeof d!=='object')return {on:false};
 const typ=(d.typ==='pct'||d.typ==='tot'||d.typ==='kg')?d.typ:'kg';
 const val=+d.val,qty=+d.qty,n=Math.max(1,Math.floor(+d.n||1));
 if(!isFinite(val)||!(val>0))return {on:false,typ:typ,val:isFinite(val)?val:0,qty:isFinite(qty)?qty:0,n:n};
 /* v2.9.5 (مراجعة): نسبة الخصم أكتر من 100% من سعر الخام مدخل غلط — مفيش خصم لحد ما تتصحح (الواجهة بتعلّم الخانة) */
 if(typ==='pct'&&val>100)return {on:false,typ:typ,val:val,qty:isFinite(qty)?qty:0,n:n,bad:'pct'};
 if(typ!=='tot'&&(!isFinite(qty)||!(qty>0)))return {on:false,typ:typ,val:val,qty:isFinite(qty)?qty:0,n:n};
 return {on:true,typ:typ,val:val,qty:typ==='tot'?(isFinite(qty)&&qty>0?qty:0):qty,n:n}}
function discTotal(s,r){const d=discOf(s);if(!d.on)return {on:false};
 const T=(s&&+s.net>0)?s.net/1000:0;
 const rawNeedKg=(r&&isFinite(+r.rawNeed)&&+r.rawNeed>0)?+r.rawNeed:(s?s.net/((1-(+s.loss||0))*(1-(+s.cull||0))):0);
 const rawNeedN=rawNeedKg*d.n/1000;
 let qtyEff=d.qty,capped=false,warn=false;
 /* v2.9.5 (أمير t35u «احسب الخصم لو حددته مبلغ يناسب الكمية»): المبلغ الإجمالي على كمية = يتوزع بنسبة الكمية الفعلية (خام الحاويات المخصصة) وعمره ما يزيد عن المبلغ */
 if(qtyEff>0&&qtyEff>rawNeedN+1e-9){capped=true;warn=true;qtyEff=rawNeedN}
 let tot=0;
 if(d.typ==='kg')tot=qtyEff*1000*d.val;
 else if(d.typ==='pct')tot=qtyEff*1000*(+s.raw||0)*(d.val/100);
 else tot=d.qty>0?d.val*(qtyEff/d.qty):d.val;
 if(!isFinite(tot)||!(tot>0))return {on:false,typ:d.typ,val:d.val,qty:d.qty,n:d.n};
 const perC=tot/d.n,perTon=T>0?perC/T:0;
 return {on:true,typ:d.typ,val:d.val,qty:d.qty,qtyEff:qtyEff,n:d.n,tot:tot,perC:perC,perTon:perTon,perKg:perTon/1000,rawNeedN:rawNeedN,warn:warn,capped:capped,T:T}}
function applyDisc(s,r){if(!r)return r;const D=discTotal(s,r);r.disc=D;r.ton0=r.ton;r.cont0=r.cont;r.kg0=r.kg;if(r.perPkg!=null)r.perPkg0=r.perPkg;
 if(!D.on)return r;
 r.ton=r.ton0-D.perTon;r.kg=r.ton/1000;r.cont=r.cont0-D.perC;
 if(r.perPkg0!=null&&r.pkgW)r.perPkg=r.kg*r.pkgW;
 if(r.mix&&r.mix.rows)r.mix.rows.forEach(function(x){x.ton0=x.ton;x.ton=x.ton-D.perTon;x.kg=x.ton/1000;if(x.w)x.perPkg=x.kg*x.w;x.cont=x.ton*(x.net/1000)});
 if(r.cmp){r.cmp.forEach(function(x){x.v0=x.v;x.v=x.v-D.perTon});const mn=Math.min.apply(null,r.cmp.map(function(x){return x.v/s.usd}));r.cmp.forEach(function(x){x.d=x.v/s.usd-mn})}
 return r}
/* v2.9.6 (أمير: رسوم التحويل البنكي — الطريقة الأولى): % من قيمة البيع (افتراضي 0.4% = 80$ على 20,000$). في التكاليف مفيش سعر بيع، فالتقدير على «قيمة بيع الحاوية» (افتراضي 20,000$)؛
   الصوافي والقرار بيحسبوها على قيمة البيع الفعلية لكل سطر (be-core.bankOf). r.ton ما بيتغيرش (التكلفة الأساسية اللي الصوافي بتاخدها)؛ شامل التحويل = tonAll / contAll. */
/* v2.9.6 (أمير 3/12: «اعتمد سعر البيع هو التكلفة»): مفيش خانة سعر بيع في التكاليف.
   الرسوم = النسبة (افتراضي 0.4%) × التكلفة الأساسية قبل الرسوم، لكل عبوة: (تكلفة الطن × صافي طن العبوة في الحاوية).
   اخترنا الأساس قبل الرسوم عشان ما ندخلش في حلقة (مش base/(1−p)). في التقرير مكتوب «من التكلفة الأساسية قبل الرسوم».
   r.ton نفسه ما بيتغيرش (الصوافي والقرار بيحسبوا الرسوم على قيمة البيع الفعلية). الشامل = tonAll / contAll. × عدد الحاويات للشحنة. */
/* v2.9.10 (أمير: «بخصوص مصاريف التحويلات خليها صفر قابلة للتغير»): الافتراضي صفر؛ لو المستخدم كتب نسبة بتتحفظ وتتحسب زي ما هي. */
var BANK_DEF=0;
function bankState(s){var p=s&&s.bank!=null&&s.bank!==''&&isFinite(+s.bank)&&+s.bank>=0&&+s.bank<100?+s.bank:BANK_DEF;return {pct:p}}
function applyBank(c,r){if(!r)return r;var b=bankState(c),p=b.pct/100,T=(+c.net||0)/1000,usd=+c.usd||0,nC=typeof nCof==='function'?nCof(c):1,rows=[],perC=0;
 if(r.mix&&r.mix.rows&&r.mix.rows.length){r.mix.rows.forEach(function(row){var t=+row.ton||0,netT=(+row.net||0)/1000,feeC=t*netT*p,feeT=t*p;
  rows.push({i:row.i,name:row.name,ton:t,net:+row.net||0,feeTon:feeT,feeCont:feeC});perC+=feeC;row.feeTon=feeT;row.feeCont=feeC;row.tonAll=t+feeT;row.contAll=(t*netT)+feeC})}
 else perC=(+r.ton||0)*T*p;
 var perTon=T>0?perC/T:0;
 r.bank={pct:b.pct,onBase:true,perCont:perC,perTon:perTon,usd:usd>0?perC/usd:0,rows:rows,nC:nC,perShip:perC*nC,shipAll:(+r.cont||0)*nC+perC*nC};
 r.tonAll=(+r.ton||0)+perTon;r.contAll=(+r.cont||0)+perC;return r}
function calcCost(s){const c=withNet(s),r=(typeof calcMix==='function'?calcMix:typeof calcX==='function'?calcX:calc)(c);applyCover(c,r);applyBank(c,r);
 r.net=c.net;r.netInfo=c._ni;r.netMiss=!c._ni.ok;r.nC=nCof(s);r.shipNet=c.net*r.nC;return r}
function calcDisc(s){const c=withNet(s),r=applyDisc(c,calcCost(c));applyBank(c,r);r.nC=nCof(s);r.shipNet=r.net*r.nC;r.shipCont=r.cont*r.nC;if(r.cont0!=null)r.shipCont0=r.cont0*r.nC;return r}
/* v2.9.0 — غطاء باليت (t21u): 42 ج/قطعة × 2 /باليت = 84 ج/باليت، ج/طن = المبلغ ÷ صافي طن الباليت (صندوق/باليت × وزن العبوة من بيانات التكاليف، نفس خانة cppOf).
   العبوات المستثناة افتراضيًا: كرتون مقفول 7/14/15 ك (العلم قابل للتعديل). من غير سعر/عدد أو العبوة مستثناة أو ناقص صندوق/باليت = صفر، والأرقام زي ما هي. */
var COVER_DEF={price:42,n:2};
var COVER_OFF_NAMES=['كرتون مقفول 7 ك','كرتون مقفول 14 ك','كرتون مقفول 15 ك'];
function coverState(s){const c=s&&s.cover&&typeof s.cover==='object'&&!Array.isArray(s.cover)?s.cover:null;
 const price=c&&c.price!=null&&isFinite(+c.price)?+c.price:COVER_DEF.price;
 const n=c&&c.n!=null&&isFinite(+c.n)?+c.n:COVER_DEF.n;
 const on=!(c&&(c.on===false||c.on===0))&&price>0&&n>0;
 return {on:!!on,price:price,n:n,perPal:price*n}}
function coverTakes(s,p){const name=p&&p[0];
 const map=s&&s.coverBy;if(map&&name!=null&&Object.prototype.hasOwnProperty.call(map,name)&&map[name]!=null&&map[name]!=='')return !!map[name];
 return COVER_OFF_NAMES.indexOf(name)<0}
function coverPerTon(s,p){const st=coverState(s),takes=coverTakes(s,p),w=p?+p[2]||0:0,b=p?+p[3]||0:0,palNet=w>0&&b>0?w*b:0;
 if(!st.on||!takes)return {on:st.on,takes:takes,perTon:0,miss:false,w:w,b:b,palNet:palNet,perPal:st.perPal};
 if(!(palNet>0))return {on:true,takes:true,perTon:0,miss:true,w:w,b:b,palNet:0,perPal:st.perPal};
 return {on:true,takes:true,perTon:st.perPal/(palNet/1000),miss:false,w:w,b:b,palNet:palNet,perPal:st.perPal}}
function coverUsedOf(s,r){if(!r||!r.cover||!r.cover.on)return 0;
 if(r.mix&&r.mix.rows&&r.mix.rows.length){let totNet=0,w=0;
  r.mix.rows.forEach(function(row){const add=r.cover.per&&r.cover.per[row.i]&&r.cover.per[row.i].perTon||0;w+=add*(+row.net||0);totNet+=+row.net||0});
  return totNet>0?w/totNet:0}
 return (r.cover.sel&&r.cover.sel.perTon)||0}
function applyCover(s,r){if(!r)return r;
 const st=coverState(s),packs=s&&Array.isArray(s.pk)?s.pk:[],per=[];
 let any=false,anyMiss=false;
 packs.forEach(function(p,i){const x=coverPerTon(s,p);per[i]=x;if(x.on&&x.takes&&x.perTon>0)any=true;if(x.on&&x.takes&&x.miss)anyMiss=true});
 r.cover={on:st.on,price:st.price,n:st.n,perPal:st.perPal,per:per,any:any,miss:anyMiss,sel:(s&&s.pkg!=null)?per[s.pkg]:null,used:0};
 if(!st.on||!any){r.cover.used=0;return r;}
 if(r.cmp){r.cmp.forEach(function(x,i){const add=per[i]&&per[i].perTon||0;if(add){x.v0c=x.v;x.v=x.v+add}});
  const mn=Math.min.apply(null,r.cmp.map(function(x){return x.v/s.usd}));r.cmp.forEach(function(x){x.d=x.v/s.usd-mn})}
 if(r.mix&&r.mix.rows){let totCost=0,totNet=0;
  r.mix.rows.forEach(function(row){const add=per[row.i]&&per[row.i].perTon||0;if(add){row.ton0c=row.ton;row.ton=row.ton+add;row.kg=row.ton/1000;if(row.w)row.perPkg=row.kg*row.w;row.cont=row.ton*(row.net/1000)}
   totCost+=row.ton*(row.net/1000);totNet+=row.net});
  if(totNet>0){r.ton=totCost/(totNet/1000);r.kg=r.ton/1000;r.cont=r.ton*((+s.net||0)/1000);if(r.perPkg!=null&&r.pkgW)r.perPkg=r.kg*r.pkgW}}
 else{const add=(s&&s.pkg!=null&&per[s.pkg]&&per[s.pkg].perTon)||0;
  if(add){r.ton=r.ton+add;r.kg=r.ton/1000;r.cont=r.ton*((+s.net||0)/1000);if(r.perPkg!=null&&r.pkgW)r.perPkg=r.kg*r.pkgW}}
 r.cover.used=coverUsedOf(s,r);return r}
/* خصم الشحنة لصنف: الإجمالي مرة واحدة، وعلى الأكثر N حاوية (صافي التكاليف). applied = perTon × min(طن الشحنة، N×صافي الحاوية). */
function discApplied(s,varName,tShip){if(!s)return {on:false,applied:0,perTonUsed:0};
 const c=JSON.parse(JSON.stringify(s));if(varName)c.variety=varName;
 if(c.variety&&c.rawBy&&typeof c.rawBy==='object'&&c.rawBy[c.variety]!=null&&isFinite(+c.rawBy[c.variety]))c.raw=+c.rawBy[c.variety];
 const c2=withNet(c),r=(typeof calcMix==='function'?calcMix:typeof calcX==='function'?calcX:calc)(c2);
 const D=discTotal(c2,r);if(!D.on)return Object.assign({applied:0,perTonUsed:0,tShip:+tShip||0},D);
 const t=+tShip||0,tCap=D.n*D.T,applied=t<=0?0:D.perTon*Math.min(t,tCap);
 return Object.assign({},D,{tShip:t,tCap:tCap,applied:applied,perTonUsed:t>0?applied/t:0})}
function discLabel(D,raw){if(!D||!D.on)return '';
 const f=(x,d)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
 if(D.typ==='kg')return f(D.qty,2)+' طن × '+f(D.val)+' ج/كجم (= '+f(D.val*1000,0)+' ج/طن) = '+f(D.tot)+' ج على '+D.n+' حاوية';
 if(D.typ==='pct')return f(D.qty,2)+' طن × '+f(raw)+' ج/كجم × '+f(D.val,1)+'% = '+f(D.tot)+' ج على '+D.n+' حاوية';
 return (D.qty>0?f(D.val)+' ج على '+f(D.qty,2)+' طن خام'+(D.capped?' (المستخدم '+f(D.qtyEff,2)+' طن = '+f(D.tot)+' ج)':''):f(D.tot)+' ج (مبلغ إجمالي)')+' على '+D.n+' حاوية'}
var CORE={bankState:bankState,applyBank:applyBank,BANK_DEF:BANK_DEF,DEF:DEF,calc:calc,calcX:calcX,calcMix:calcMix,calcCost:calcCost,calcDisc:calcDisc,discOf:discOf,discTotal:discTotal,applyDisc:applyDisc,discApplied:discApplied,discLabel:discLabel,coverState:coverState,coverTakes:coverTakes,coverPerTon:coverPerTon,applyCover:applyCover,coverUsedOf:coverUsedOf,COVER_DEF:COVER_DEF,COVER_OFF_NAMES:COVER_OFF_NAMES,migrateCosts:migrateCosts,netInfo:netInfo,withNet:withNet,nCof:nCof,PAL_DEF:PAL_DEF,FILL_CPP:FILL_CPP,mixList:mixList,defaultMix:defaultMix,palNetKg:palNetKg,packSlice:packSlice,smOf:smOf,smState:smState,SM_DEF:SM_DEF,_ld:_ld,f:f,parseNum:parseNum,RULES:RULES,checkVal:checkVal,toStore:toStore,ensureCostsCatalog:ensureCostsCatalog,ensureSmBoxes:ensureSmBoxes,EXTRA_PK:EXTRA_PK,EXTRA_VAR:EXTRA_VAR};
if(typeof module!=='undefined')module.exports=CORE;

return CORE})(undefined);
if(typeof module!=='undefined')module.exports=COSTS_CALC;
