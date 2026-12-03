/* v2.9.8 — قايمة مصدر التكلفة في الصوافي: لقطات التقارير، البحث في 520، المحذوف/التالف، وأرقام مثال الـ PDF. */
const assert=require('assert');
const CC=require('../costs-calc.js'),SA=require('../safi-autocost.js'),SH=require('../be-ship.js'),SAW=require('../safi-fresh.js'),SRC=require('../safi-cost-src.js');
const J=o=>JSON.parse(JSON.stringify(o));
let n=0;const t=(m,f)=>{f();n++};const close=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,(m||'')+' '+a+' vs '+b);

function pdfMix(raw,bank){const C=J(CC.DEF);CC.ensureCostsCatalog(C);
 C.usd=53.5;C.variety='برتقال أبوسرة تلوين';C.raw=raw;C.cull=0.49;C.loss=0.035;C.cullP=8;
 C.sm=Object.assign(J(C.sm||{}),{p:0.055});C.rawBy={'برتقال أبوسرة تلوين':raw};
 C.mix=[{i:1,pal:10},{i:0,pal:11}];C.pkg=1;C.nC=1;if(bank!=null)C.bank=bank;return C}
function wrap(S){return JSON.stringify({ver:2,t:1,S})}
function report(id,name,S,extra){const r=Object.assign({id,name,t:1,u:1,ver:'2.9.6',data:{'citrusCosts.v2':wrap(S)},sum:{variety:S.variety}},extra||{});return r}
function lineCosts(S0){const costs=SA.loadCosts(wrap(S0),null,CC),S=J(SAW.PINNED);
 S.lines=[SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون أوبن توب 7 ك',pal:10,cpp:140,p:22}),SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:11,cpp:154,p:18})];
 SA.applyAuto(S.lines,costs,CC);return {costs,S,tonOT:S.lines[0][6],tonCL:S.lines[1][6],r:CC.calcDisc(S0)}}

t('مثال PDF: صافي 21,658 كجم = 10×140×7 + 11×154×7، والمتوسط المرجّح 23,050.85',()=>{
 const C=pdfMix(11.1,0.4),r=CC.calcDisc(C);
 assert.strictEqual(r.net,10*140*7+11*154*7);
 close(r.net,21658,0,'صافي');
 const ot=r.mix.rows.find(x=>x.i===1),cl=r.mix.rows.find(x=>x.i===0);
 const hand=(ot.ton*ot.net+cl.ton*cl.net)/r.net;
 close(hand,r.ton,1e-9,'متوسط مرجّح = المحرك');
 close(r.ton,23050.85,0.005,'الأساسي المعروض');
 close(r.bank.perTon,92.20,0.005,'رسوم/طن');
 close(r.bank.perCont,1996.94,0.005,'رسوم/حاوية');
 close(r.tonAll,23143.06,0.005,'شامل الرسوم');
 const L=lineCosts(C);assert.strictEqual(L.tonOT,23804.68);assert.strictEqual(L.tonCL,22427.85)});

t('اللقطة المحفوظة ترجع نفس تكلفة الطن بعد ما التكلفة الحالية تتغيّر',()=>{
 const orig=pdfMix(11.1,0.4),cur=pdfMix(15,0);
 const saved=report('r-pdf','مثال PDF خلطة 21 باليت',orig);
 assert.ok(SRC.costsRaw(saved));
 const fromSnap=lineCosts(SA.loadCosts(SRC.costsRaw(saved),null,CC));
 const fromOrig=lineCosts(orig),fromCur=lineCosts(cur);
 assert.strictEqual(fromSnap.tonOT,fromOrig.tonOT);assert.strictEqual(fromSnap.tonCL,fromOrig.tonCL);
 assert.strictEqual(fromSnap.tonOT,23804.68);assert.strictEqual(fromSnap.tonCL,22427.85);
 close(fromOrig.r.ton,23050.85,0.005);
 assert.ok(Math.abs(fromCur.r.ton-fromOrig.r.ton)>1000,'التكلفة الحالية اتغيّرت فعلاً '+fromCur.r.ton);
 assert.notStrictEqual(fromCur.tonOT,fromOrig.tonOT);
 /* bank % من اللقطة مش من الحالي */
 assert.strictEqual(CC.bankState(fromSnap.costs).pct,0.4);
 assert.strictEqual(CC.bankState(fromCur.costs).pct,0)});

t('التسمية: الاسم + التاريخ + الصنف + التعبية، والتقارير من غير لقطة تكاليف بتتشال',()=>{
 const orig=pdfMix(11.1,0.4);
 const r=report('r1','أبوسرة 21 باليت',orig,{u:Date.parse('2026-12-03T05:19:00Z'),sum:{variety:'برتقال أبوسرة تلوين',lines:[{pk:'كرتون أوبن توب 7 ك'},{pk:'كرتون مقفول 7 ك'}]}});
 const it=SRC.itemFrom(r);
 assert.ok(it.label.indexOf('أبوسرة 21 باليت')>=0);
 assert.ok(it.label.indexOf('برتقال أبوسرة تلوين')>=0);
 assert.ok(it.packStr.indexOf('أوبن توب 7')>=0&&it.packStr.indexOf('مقفول 7')>=0);
 assert.ok(it.date,'تاريخ');
 const skip=report('r0','فاضي',orig);skip.data={};const bad=report('rb','تالف',orig);bad.data={'citrusCosts.v2':'{not json'};
 const items=SRC.itemsOf([r,skip,bad,report('r2','تاني',orig,{u:r.u+1000})]);
 assert.strictEqual(items.length,2);
 assert.strictEqual(items[0].id,'r2','الأحدث أولاً')});

t('resolve: الحالي، تقرير موجود، محذوف، تالف',()=>{
 const orig=pdfMix(11.1,0.4),ok=SRC.itemsOf([report('r1','موجود',orig)]);
 assert.strictEqual(SRC.resolve('current',ok).kind,'current');
 assert.strictEqual(SRC.resolve('r1',ok).kind,'report');
 assert.strictEqual(SRC.resolve('r-gone',ok).kind,'missing');
 const c=report('rx','تالف',orig);c.data={'citrusCosts.v2':'[]'};
 const it=SRC.itemFrom(c);assert.ok(it.corrupt);
 assert.strictEqual(SRC.resolve('rx',[it]).kind,'corrupt')});

t('بحث وتجميع 520 تقرير',()=>{
 const orig=pdfMix(11.1,0.4),all=[];
 for(let i=1;i<=520;i++)all.push(report('r'+i,'تقرير '+i,orig,{u:i,sum:{variety:i===417?'يوسفي':'برتقال أبوسرة تلوين',lines:[{pk:i===200?'صندوق بلاستيك 8 ك':'كرتون مقفول 7 ك'}]}}));
 const items=SRC.itemsOf(all);assert.strictEqual(items.length,520);
 assert.strictEqual(SRC.filterItems(items,'تقرير 417').length,1);
 assert.strictEqual(SRC.filterItems(items,'يوسفي')[0].id,'r417');
 assert.strictEqual(SRC.filterItems(items,'بلاستيك 8')[0].id,'r200');
 assert.strictEqual(SRC.filterItems(items,'أبوسره 21').length,0,'ما يطلعش حاجة غلط');
 assert.ok(SRC.groups(items).length>=1);
 assert.ok(SRC.filterItems(items,'تقرير').length===520)});

console.log(n+' اختبار مصدر التكلفة عدّوا');
