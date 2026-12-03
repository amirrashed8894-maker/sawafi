/* v2.9.5 (أمير t35u): صافي الحاوية تلقائي من الباليتات (مش 24 طن)، عدد الحاويات، الخصم في كل الصفحات بحساب واحد،
   الخصم المبلغ بنسبة الكمية، الصوافي تلقائي دايمًا من التكاليف، الأساس حاوية والبراد بالطلب. */
const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const E=require('../costs-core.js'),CC=require('../costs-calc.js'),SA=require('../safi-autocost.js'),BE=require('../be-core.js'),SH=require('../be-ship.js'),SC=require('../ship-cont.js');
/* v2.9.6: اختبارات الحساب القديمة بنموذجها المستقل من غير رسوم التحويل (bank=0)؛ رسوم التحويل نفسها في test/bank-fee.test.js */{[typeof BE!=='undefined'&&BE.COSTS_DEF,typeof CC!=='undefined'&&CC.DEF,typeof E!=='undefined'&&E.DEF,typeof CIT!=='undefined'&&CIT.DEF].forEach(d=>{if(d)d.bank=0})}
const SAW=(()=>{const c={module:{exports:{}},console,JSON,Math};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../core.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../pinned.js'),'utf8')+';module.exports={calc,DEF,PINNED};',c);return c.module.exports})();
const J=o=>JSON.parse(JSON.stringify(o));let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol,(m||'')+': '+a+' vs '+b);
let seed=29505;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(R()*a.length)];

t('DEF: صافي 22,638 = 21 باليت × 154 × 7 ك، حاوية واحدة، ريال 3.7567 — نفس الرقم في costs-core و costs-calc و be-core',()=>{
 for(const D of [E.DEF,CC.DEF,BE.COSTS_DEF]){assert.strictEqual(D.net,22638);assert.strictEqual(D.nC,1);assert.strictEqual(D.pal1,21);assert.strictEqual(D.sar,3.7567)}
 const s=J(E.DEF);E.ensureCostsCatalog(s);const ni=E.netInfo(s);assert.strictEqual(ni.net,21*154*7);assert.strictEqual(ni.pal,21);assert.ok(ni.ok)});

t('netInfo: عبوة واحدة pal1 × كرتون/باليت × كجم؛ خلطة = مجموع السطور؛ الناقص بيتسمّى (w/b) من غير تخمين',()=>{
 for(let k=0;k<500;k++){const s=J(E.DEF);E.ensureCostsCatalog(s);s.pal1=1+Math.floor(R()*24);s.pk.forEach(p=>{p[2]=pick([5,7,7.5,8,15]);p[3]=pick([0,80,140,154,200])});
  let want=0,miss=0;if(R()<0.5){const a=Math.floor(R()*s.pk.length),b=(a+1)%s.pk.length;s.mix=[{i:a,pal:Math.floor(R()*15)},{i:b,pal:Math.floor(R()*15)}];
   s.mix.forEach(x=>{const p=s.pk[x.i];if(x.pal>0&&!(+p[3]>0))miss++;want+=x.pal>0&&+p[3]>0?x.pal*p[3]*p[2]:0})}
  else{s.mix=null;s.pkg=Math.floor(R()*s.pk.length);const p=s.pk[s.pkg];if(!(+p[3]>0))miss++;want=+p[3]>0?s.pal1*p[3]*p[2]:0}
  const ni=E.netInfo(s);close(ni.net,want,1e-9,'net');assert.strictEqual(ni.miss.length,miss);assert.strictEqual(ni.ok,want>0&&!miss);
  const r=E.calcCost(s);assert.strictEqual(r.netMiss,!ni.ok);if(ni.ok){assert.strictEqual(r.net,want);assert.strictEqual(r.shipNet,want*r.nC)}}});

t('عدد الحاويات: الشحنة = عدد × الحاوية، وتكلفة الطن ما بتتغيرش من غير خصم',()=>{const s=J(E.DEF);E.ensureCostsCatalog(s);const a=E.calcDisc(J(s));
 for(const nC of [2,3,5]){s.nC=nC;const b=E.calcDisc(J(s));assert.strictEqual(b.nC,nC);assert.strictEqual(b.ton,a.ton);assert.strictEqual(b.shipNet,a.net*nC)}});

t('ترحيل مرة واحدة (mig295): nC=1، pal1=21، الريال 3.75 → 3.7567، ومش بيكرّر',()=>{const s=J(E.DEF);delete s.nC;delete s.pal1;delete s.mig295;s.sar=3.75;
 assert.strictEqual(E.migrateCosts(s),true);assert.strictEqual(s.nC,1);assert.strictEqual(s.pal1,21);assert.strictEqual(s.sar,3.7567);assert.strictEqual(s.mig295,1);
 s.sar=3.75;s.nC=3;E.migrateCosts(s);assert.strictEqual(s.sar,3.75,'أمير كتبها بعد الترحيل');assert.strictEqual(s.nC,3)});

t('الخصم المبلغ: بنسبة الكمية الفعلية، عمره ما يعدّي الإجمالي، ومن غير 24 طن (3000 حالة)',()=>{
 for(let k=0;k<3000;k++){const s=J(E.DEF);E.ensureCostsCatalog(s);s.raw=+(6+R()*8).toFixed(2);s.cull=pick([0.15,0.25,0.49]);s.pal1=pick([21,20,10]);const val=pick([20000,60000,150000]),qty=pick(['',6,50,120,300]),N=pick([1,2,3]);
  s.discBy={[s.variety]:{typ:'tot',val,qty,n:N}};const r=E.calcDisc(J(s)),D=r.disc;assert.ok(D.on);assert.ok(D.tot<=val+1e-9,'≤ الإجمالي');
  const rawNeedN=r.rawNeed/1000*N;if(+qty>0){const q=Math.min(+qty,rawNeedN);close(D.tot,val*q/qty,1e-6,'نسبة')}else close(D.tot,val,1e-9,'من غير كمية');
  close(D.perTon,D.tot/N/(r.net/1000),1e-9,'÷ صافي الحاوية الحقيقي')}});

t('مثال: 60,000 ج على 120 طن خام وحاويتين (98.65 طن مطلوبين) → 49,326.42 بس',()=>{const s=J(E.DEF);E.ensureCostsCatalog(s);
 s.usd=53.5;s.variety='برتقال أبوسرة تلوين';s.raw=11.1;s.cull=0.49;s.loss=0.035;s.cullP=8;s.sm=Object.assign(J(s.sm||{}),{p:0.055});s.mix=[{i:1,pal:10},{i:0,pal:11}];s.pkg=1;s.nC=2;
 s.discBy={[s.variety]:{typ:'tot',val:60000,qty:120,n:2}};const D=E.calcDisc(J(s)).disc;assert.ok(D.capped);close(D.qtyEff,98.6528,0.0005,'خام مطلوب');close(D.tot,49326.42,0.01,'المستخدم')});

/* شحنة واحدة في كل الصفحات */
function ship(o){const C=J(CC.DEF);CC.ensureCostsCatalog(C);C.usd=53.5;C.variety='برتقال أبوسرة تلوين';C.raw=o.raw;C.cull=o.cull;C.loss=0.035;C.cullP=8;C.sm=Object.assign(J(C.sm||{}),{p:0.055});
 C.rawBy={'برتقال أبوسرة تلوين':C.raw};C.mix=[{i:1,pal:10},{i:0,pal:11}];C.pkg=1;C.nC=o.nC;if(o.disc)C.discBy={'برتقال أبوسرة تلوين':o.disc};
 const costs=SA.loadCosts(JSON.stringify({ver:2,t:1,S:C}),null,CC);const S=J(SAW.PINNED);
 S.lines=[SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون أوبن توب 7 ك',pal:10*o.k,cpp:140,p:22}),SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:11*o.k,cpp:154,p:18})];
 S.pk.forEach(p=>{const i=SA.pkIdx(costs,p[0]);if(i>=0&&+costs.pk[i][2]>0)p[1]=+costs.pk[i][2]});SH.autoCost(S.lines,costs,CC,SA);
 BE.usePkg(SH.pkgHook(costs,CC,SA));BE.useSup(SH.supHook(costs,CC));BE.useDisc(SH.discHook(costs,CC,SA));
 const dec=BE.decFrom(null);dec.base='حاوية';const its=SH.items(S,null,costs,SA);dec.items=its;const Cx=BE.ctx(S,costs,dec,'حاوية'),nn=its.map(x=>x.pal);
 const pb=BE.planBE(Cx,its,nn),A=SH.analyze(BE,Cx,its,nn),tw=BE.twoWay(S,costs,dec);const nC=SC.contN(SC.palOf(S),21),r=SAW.calc(SC.scale(S,nC));
 const src=S.lines.filter(l=>+l[2]);let pl=0;r.lines.forEach((x,i)=>{pl+=(x.nt*S.egp-src[i][6])*x.t});return {costs,S,pb,A,tw,pl,its,Cx}}
t('نفس الربح والتعادل في الصوافي و KPI القرار والكارت السريع و② (600 شحنة، بخصم ومن غيره)',()=>{
 for(let k=0;k<600;k++){const o={k:pick([1,1,2,3]),nC:pick([1,2,3]),raw:pick([7.19,9,11.1,12.98]),cull:pick([0.15,0.25,0.49]),disc:R()<0.6?{typ:pick(['tot','kg','pct']),val:pick([60000,0.5,5,20000]),qty:pick(['',6,50,120]),n:pick([1,2,3])}:null};
  const x=ship(o);const tol=0.35*o.k;   // الصوافي بتقرّب تكلفة السطر لقرشين
  close(x.pb.profitOwn,x.A.own,1e-6,'KPI = الكارت');close(x.pl,x.A.own,tol,'الصوافي = القرار');close(x.pb.R,x.A.R,1e-9,'R');
  if(o.k===1){close(x.tw.base.R,x.pb.R,1e-9,'② = KPI')}}
 BE.usePkg(null);BE.useSup(null);BE.useDisc(null)});
t('الخصم داخل priceForRaw (①): البيع بأقل سعر ← ربح الخطة صفر عند خام النهارده',()=>{
 const x=ship({k:1,nC:1,raw:11.1,cull:0.49,disc:{typ:'tot',val:60000,qty:'',n:1}});const raw=x.costs.raw;
 x.its.forEach(it=>{const p=BE.priceForRaw(x.Cx,it,raw);const q=BE.planBE(x.Cx,[Object.assign({},it,{p})],[x.Cx.cap]);close(q.profitAt(raw),0,1e-6,'صفر')});
 const y=ship({k:1,nC:1,raw:11.1,cull:0.49,disc:null});assert.ok(x.tw.base.items[0].minP<y.tw.base.items[0].minP,'الخصم بيقلل أقل سعر بيع');
 BE.usePkg(null);BE.useSup(null);BE.useDisc(null)});
t('مثال الـ PDF (خام 11.1، فرزة 49%، سوبرماركت 5.5%): حاوية 50,414.85، حاويتين 100,829.70، + 60,000 خصم = 110,414.85',()=>{
 const a=ship({k:1,nC:1,raw:11.1,cull:0.49}),b=ship({k:2,nC:2,raw:11.1,cull:0.49}),c=ship({k:1,nC:1,raw:11.1,cull:0.49,disc:{typ:'tot',val:60000,qty:'',n:1}});
 close(a.A.own,50414.85,0.01,'1');close(b.A.own,100829.70,0.02,'2');close(c.A.own,110414.85,0.01,'خصم');close(c.A.own-a.A.own,60000,0.01,'الخصم كله مرة واحدة');
 BE.usePkg(null);BE.useSup(null);BE.useDisc(null)});

t('الصوافي: كل السطور تلقائي، ووزن الكرتونة من التكاليف (pkW)، وجهاز جديد = DEF',()=>{
 const F=SA.loadCosts(null,null,CC);assert.strictEqual(F.net,22638);assert.strictEqual(F.raw,CC.DEF.raw);
 const L=[['برتقال ابوسرة تلوين','كرتون مقفول 7 ك',1694,18,11,154,99999,null,{m:'x'}]];SA.applyAuto(L,F,CC);assert.ok(SA.isAuto(L[0]));assert.notStrictEqual(L[0][6],99999);
 const C=J(F);C.pk[0][2]=7.4;const sf={pk:[['كرتون مقفول 7 ك',7.15]]};assert.strictEqual(BE.pkW(sf,C,'كرتون مقفول 7 ك'),7.4);assert.strictEqual(BE.pkW(sf,C,'مش موجودة'),0,'مفيش وزن من الصوافي')});

t('PINNED: 10 + 11 = 21 باليت (حاوية واحدة)، تكلفة تلقائية، ومفيش 7.15',()=>{const P=SAW.PINNED;assert.strictEqual(P.lines.reduce((a,l)=>a+(+l[4]||0),0),21);
 P.lines.forEach(l=>{assert.strictEqual(l[6],null);assert.deepStrictEqual(J(l[8]),{a:1})});assert.ok(!P.pk.some(p=>p[1]===7.15));assert.strictEqual(SC.contN(SC.palOf(P),21),1)});

t('decision: الأساس حاوية والمقارنة بالبراد مقفولة افتراضيًا',()=>{const d=BE.decFrom(null);assert.strictEqual(d.base,'حاوية');assert.strictEqual(d.cmpOth,false)});
console.log(n+' اختبار v2.9.5 عدّوا');
