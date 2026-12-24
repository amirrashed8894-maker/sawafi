/* v2.9.6 — رسوم التحويل البنكي: % من قيمة البيع في الصوافي/القرار (فعلي)، وفي التكاليف = % من التكلفة الأساسية قبل الرسوم (أمير: «اعتمد سعر البيع هو التكلفة»). افتراضي 0.4%. نموذج يدوي مستقل (مثال الـPDF). */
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
t('v2.9.10: الافتراضي صفر من غير ما أي حاجة تتكتب (جهاز جديد وقديم)، و0.4% لو اتكتبت = زي الأول',()=>{const a=run(null),z=run(0),b=run(0.4);assert.strictEqual(a.r.bank.pct,0);close(a.r.bank.perTon,0,1e-12,'رسوم صفر');close(a.r.tonAll,a.r.ton,1e-12,'الشامل = الأساسي');close(a.A.own,z.A.own,1e-9,'نفس ربح 0');close(b.r.bank.perTon,b.r.ton*0.004,1e-9,'ج/طن = التكلفة × 0.4%');assert.ok(b.A.own<a.A.own-100,'0.4% بتنزل الربح');assert.strictEqual(CC.bankState({}).pct,0);assert.strictEqual(CC.BANK_DEF,0);assert.ok(!('val' in CC.bankState({})))});
t('التكاليف: الرسوم = التكلفة الأساسية قبل الرسوم × 0.4%، لكل عبوة، والأساسي ثابت (مش base/(1-p))',()=>{const a=run(0.4),o=run(0);
 close(a.r.ton,o.r.ton,1e-9,'ton ثابت');
 close(a.r.bank.perTon,o.r.ton*0.004,1e-9,'perTon');
 close(a.r.bank.perCont,o.r.cont*0.004,1e-9,'perCont');
 close(a.r.tonAll,o.r.ton*(1.004),1e-9,'tonAll');
 close(a.r.contAll,o.r.cont*(1.004),1e-9,'contAll');
 close(o.r.tonAll,o.r.ton,1e-9,'0% = بدون');
 /* لكل عبوة: تكلفة الطن × صافي طنها × النسبة */
 const rows=a.r.bank.rows;assert.strictEqual(rows.length,2);
 close(rows[0].feeCont,rows[0].ton*(rows[0].net/1000)*0.004,1e-9,'أوبن توب');
 close(rows[1].feeCont,rows[1].ton*(rows[1].net/1000)*0.004,1e-9,'مقفول');
 close(rows[0].feeCont+rows[1].feeCont,a.r.bank.perCont,1e-9,'مجموع السطور');
 /* مش الحل الدائري base/(1-p) */
 assert.ok(Math.abs(a.r.tonAll-o.r.ton/0.996)>0.2,'مش ÷ (1-p)')});
t('عدد الحاويات يضرب الرسوم في الشحنة',()=>{const C=J(CC.DEF);CC.ensureCostsCatalog(C);C.usd=53.5;C.variety='برتقال أبوسرة تلوين';C.raw=11.1;C.cull=0.49;C.loss=0.035;C.cullP=8;C.sm=Object.assign(J(C.sm||{}),{p:0.055});C.mix=[{i:1,pal:10},{i:0,pal:11}];C.pkg=1;C.nC=2;C.bank=0.4;
 const r=CC.calcDisc(C);close(r.bank.nC,2,0,'nC');close(r.bank.perShip,r.bank.perCont*2,1e-9,'الشحنة')});
t('الربح في الصوافي/القرار = قبل − النسبة × قيمة البيع الفعلية (يدوي)، لأي نسبة — مش التكلفة',()=>{const o=run(0);for(const b of [0.4,1,0.25,2.5]){const a=run(b);close(a.A.own,o.A.own-b/100*sales(o),1e-6,'ربح '+b);close(a.pb.profitOwn,a.A.own,1e-6,'KPI = الكارت');close(a.tw.base.profit,a.A.own,1e-6,'② = الكارت')}});
t('أقل سعر بيع بيعوّض الرسوم: ربح الخطة صفر عند التعادل (①)',()=>{const a=run(0.4),raw=a.costs.raw;a.its.forEach(it=>{const p=BE.priceForRaw(a.Cx,it,raw);const q=BE.planBE(a.Cx,[Object.assign({},it,{p})],[a.Cx.cap]);close(q.profitAt(raw),0,1e-6,'صفر')})});
t('حقل مش صالح (سالب/≥100/نص) = الافتراضي، 0 = من غير رسوم',()=>{[-1,100,'abc',''].forEach(v=>assert.strictEqual(CC.bankState({bank:v}).pct,0));
t('v2.9.10: صفر محفوظ مايرجعش 0.4، والقيم المكتوبة (0.4، 1، «0.4»، ٠٫٤) بتتحسب زي ما هي',()=>{[0,'0','0.0',0.4,'0.4',1,'1',2.5].forEach(v=>{const e=+String(v);assert.strictEqual(CC.bankState({bank:v}).pct,e,'bank='+v)});assert.strictEqual(CC.bankState(null).pct,0);assert.strictEqual(CC.bankState(undefined).pct,0);assert.strictEqual(BE.ctx===undefined,false);const c04=BE.costsFrom({bank:0.4});assert.strictEqual(c04.bank,0.4);assert.strictEqual(BE.costsFrom({bank:0}).bank,0);assert.ok(!('bank' in BE.costsFrom(null)),'جهاز جديد: bank مش متسجل = الافتراضي')});assert.strictEqual(CC.bankState({bank:0}).pct,0);assert.strictEqual(BE.costsFrom({bank:1}).bank,1)});
console.log(n+' اختبار رسوم التحويل عدّوا');
