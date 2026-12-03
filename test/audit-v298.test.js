/* v2.9.8 (مراجعة أمير 3/12): جدول ⑦ «اسأل القرار» لازم يحسب الخصم زي ①②③ — كان بيتجاهله فسعر التعادل في ⑦ يختلف عن ① لو في خصم على الخام. */
const assert=require('assert');
const CC=require('../costs-calc.js'),SA=require('../safi-autocost.js'),BE=require('../be-core.js'),SH=require('../be-ship.js'),SF=require('../safi-fresh.js'),MX=require('../be-mx.js');
const J=o=>JSON.parse(JSON.stringify(o));let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),(m||'')+' '+a+' vs '+b);
const V='برتقال أبوسرة تلوين';
function setup(disc){const C=J(CC.DEF);CC.ensureCostsCatalog(C);Object.assign(C,{usd:53.5,raw:11.1,variety:V,sm:{p:0}});if(disc)C.discBy={[V]:disc};
 const costs=SA.loadCosts(JSON.stringify({ver:2,t:1,S:C}),null,CC);const S=J(SF.PINNED);
 S.lines=[SH.newLine({v:V,pk:'كرتون أوبن توب 7 ك',pal:10,cpp:140,p:22}),SH.newLine({v:V,pk:'كرتون مقفول 7 ك',pal:11,cpp:154,p:18})];
 S.pk.forEach(p=>{const i=SA.pkIdx(costs,p[0]);if(i>=0&&+costs.pk[i][2]>0)p[1]=+costs.pk[i][2]});SH.autoCost(S.lines,costs,CC,SA);
 BE.usePkg(SH.pkgHook(costs,CC,SA));BE.useSup(SH.supHook(costs,CC));BE.useDisc(SH.discHook(costs,CC,SA));
 const dec=BE.decFrom(null);dec.base='حاوية';dec.items=SH.items(S,null,costs,SA);return {costs,S,dec};}
const DISCS=[null,{typ:'kg',val:0.5,qty:22,n:1},{typ:'pct',val:3,qty:50,n:2},{typ:'tot',val:5000,qty:0,n:1}];
t('⑦ = ① = ② لصنف مالي الشحنة، بخصم (كل أنواع الخصم) وبدون — أقل سعر وأعلى خام لكل عبوة',()=>{
 DISCS.forEach(d=>{const {costs,S,dec}=setup(d);const g=MX.grid(BE,SA,S,costs,dec,{},null);
  BE.MODES.forEach(m=>{const C=BE.ctx(S,costs,dec,m);g.vars.find(v=>v.v===V).cells.filter(c=>c.price.v>0).forEach(c=>{
   close(c.m[m].minP,BE.priceForRaw(C,c.it,c.raw.v),1e-9,'minP '+JSON.stringify(d)+m+c.pk);close(c.m[m].R,BE.itemBE(C,c.it).R,1e-9,'R '+JSON.stringify(d)+m+c.pk)})})})});
t('بالخصم الربح/طن في ⑦ عند خام النهارده = ربح BE.planBE للصنف لوحده مقسوم على الأطنان',()=>{
 const {costs,S,dec}=setup({typ:'kg',val:0.5,qty:22,n:1});const C=BE.ctx(S,costs,dec,'حاوية');const g=MX.grid(BE,SA,S,costs,dec,{},null);
 g.vars.find(v=>v.v===V).cells.filter(c=>c.price.v>0).forEach(c=>{const p=BE.planBE(C,[c.it],[C.cap]);close(c.m['حاوية'].profit,p.profitAt(c.raw.v)/p.T,1e-9,'profit '+c.pk)})});
t('الخصم بيرفع «أعلى خام» ويخفّض «أقل سعر» (قبل الإصلاح كان ⑦ بيتجاهله)',()=>{
 const cell=x=>MX.grid(BE,SA,x.S,x.costs,x.dec,{},null).vars.find(v=>v.v===V).cells.find(c=>c.pk==='كرتون مقفول 7 ك');
 const c0=cell(setup(null)),c1=cell(setup({typ:'kg',val:0.5,qty:22,n:1}));   /* الـ hooks عامة: كل حالة تتحسب بعد تجهيزها مباشرة */
 assert.ok(c1.m['حاوية'].R>c0.m['حاوية'].R+0.3);assert.ok(c1.m['حاوية'].minP<c0.m['حاوية'].minP-0.2)});
console.log(n+' اختبار عدّوا');
