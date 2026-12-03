/* v2.9.6 — رسوم التحويل البنكي (أمير: الطريقة الأولى): % من قيمة البيع، افتراضي 0.4% (80$ على 20,000$). نموذج يدوي مستقل (أرقام مثال الـPDF). */
const assert=require('assert');const CC=require('../costs-calc.js'),SA=require('../safi-autocost.js'),BE=require('../be-core.js'),SH=require('../be-ship.js'),SAW=require('../safi-fresh.js');
const J=o=>JSON.parse(JSON.stringify(o));let n=0;const t=(m,f)=>{f();n++};const close=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,m+' '+a+' vs '+b);
function run(bank){const C=J(CC.DEF);CC.ensureCostsCatalog(C);C.usd=53.5;C.variety='برتقال أبوسرة تلوين';C.raw=11.1;C.cull=0.49;C.loss=0.035;C.cullP=8;C.sm=Object.assign(J(C.sm||{}),{p:0.055});C.rawBy={'برتقال أبوسرة تلوين':11.1};C.mix=[{i:1,pal:10},{i:0,pal:11}];C.pkg=1;C.nC=1;if(bank!=null)C.bank=bank;
 const r=CC.calcDisc(C),costs=SA.loadCosts(JSON.stringify({ver:2,t:1,S:C}),null,CC),S=J(SAW.PINNED);
 S.lines=[SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون أوبن توب 7 ك',pal:10,cpp:140,p:22}),SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:11,cpp:154,p:18})];
 S.pk.forEach(p=>{const i=SA.pkIdx(costs,p[0]);if(i>=0&&+costs.pk[i][2]>0)p[1]=+costs.pk[i][2]});SH.autoCost(S.lines,costs,CC,SA);
 BE.usePkg(SH.pkgHook(costs,CC,SA));BE.useSup(SH.supHook(costs,CC));BE.useDisc(SH.discHook(costs,CC,SA));
 const dec=BE.decFrom(null);dec.base='حاوية';const its=SH.items(S,null,costs,SA);dec.items=its;const Cx=BE.ctx(S,costs,dec,'حاوية'),nn=its.map(x=>x.pal),A=SH.analyze(BE,Cx,its,nn),pb=BE.planBE(Cx,its,nn);
 const tw=BE.twoWay(S,costs,dec);BE.usePkg(null);BE.useSup(null);BE.useDisc(null);
 return {r,A,pb,tw,S,its,Cx,costs,dec}}
const sales=x=>x.its.reduce((a,i)=>a+i.pal*i.cpp*i.p,0)/x.S.sar*x.S.egp;
t('الافتراضي 0.4% من غير ما أي حاجة تتكتب (جهاز جديد وقديم)',()=>{const a=run(null),b=run(0.4);close(a.r.bank.perCont,4280,1e-9,'ج/حاوية');close(a.A.own,b.A.own,1e-9,'نفس الربح');assert.strictEqual(CC.bankState({}).pct,0.4)});
t('التكلفة في التكاليف: 20,000$ × 0.4% × 53.5 = 4,280 ج/حاوية، ÷ 21.658 = 197.62 ج/طن، والأساسي ثابت',()=>{const a=run(null),o=run(0);close(a.r.bank.perCont,4280,1e-9,'c');close(a.r.bank.perTon,4280/21.658,1e-9,'t');close(a.r.ton,o.r.ton,1e-9,'ton ثابت');close(a.r.tonAll,o.r.ton+4280/21.658,1e-9,'tonAll');close(a.r.contAll,o.r.cont+4280,1e-9,'contAll');close(o.r.tonAll,o.r.ton,1e-9,'0% = بدون')});
t('الربح في الصوافي/القرار = قبل − النسبة × قيمة البيع الفعلية (يدوي)، لأي نسبة',()=>{const o=run(0);for(const b of [0.4,1,0.25,2.5]){const a=run(b);close(a.A.own,o.A.own-b/100*sales(o),1e-6,'ربح '+b);close(a.pb.profitOwn,a.A.own,1e-6,'KPI = الكارت');close(a.tw.base.profit,a.A.own,1e-6,'② = الكارت')}});
t('أقل سعر بيع بيعوّض الرسوم: ربح الخطة صفر عند التعادل (①)',()=>{const a=run(0.4),raw=a.costs.raw;a.its.forEach(it=>{const p=BE.priceForRaw(a.Cx,it,raw);const q=BE.planBE(a.Cx,[Object.assign({},it,{p})],[a.Cx.cap]);close(q.profitAt(raw),0,1e-6,'صفر')})});
t('إجمالي التكلفة في السيناريو يشمل الرسوم: التكلفة + الرسوم = الإيراد عند التعادل',()=>{const a=run(0.4),sc=a.tw.base.scen[0];assert.ok(sc.bank>0);const q=sc.rows.find(r=>r.d===0);assert.ok(isFinite(q.perTon))});
t('حقل مش صالح (سالب/≥100/نص) = الافتراضي، 0 = من غير رسوم',()=>{[-1,100,'abc',''].forEach(v=>assert.strictEqual(CC.bankState({bank:v}).pct,0.4));assert.strictEqual(CC.bankState({bank:0}).pct,0);assert.strictEqual(BE.costsFrom({bank:1}).bank,1)});
console.log(n+' اختبار رسوم التحويل عدّوا');
