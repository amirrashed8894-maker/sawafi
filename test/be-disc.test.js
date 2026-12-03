/* v2.9.0 — خصم الخام في الشحنة: الإجمالي مرة واحدة، ومن غير خصم الأرقام = v2.8.3 */
const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const SHIPC=require('../ship-cont.js'),CC=require('../costs-calc.js'),E=require('../costs-core.js'),SA=require('../safi-autocost.js'),BE=require('../be-core.js'),SH=require('../be-ship.js');
/* v2.9.3: الأرقام الأساسية بقت فرزة 8 وهالك 3.5%. الاختبار ده أرقامه المرجعية محسوبة على القديمة (7 / 0.5%) فبنثبتها هنا؛ الجديدة في test/costs/cull8-loss35.test.js */
{const LEG={cullP:7,loss:0.005,migCull8:1};Object.assign(BE.COSTS_DEF,LEG);Object.assign(E.DEF,LEG);Object.assign(CC.DEF,LEG);}
/* v2.9.6: اختبارات الحساب القديمة بنموذجها المستقل من غير رسوم التحويل (bank=0)؛ رسوم التحويل نفسها في test/bank-fee.test.js */{[typeof BE!=='undefined'&&BE.COSTS_DEF,typeof CC!=='undefined'&&CC.DEF,typeof E!=='undefined'&&E.DEF,typeof CIT!=='undefined'&&CIT.DEF].forEach(d=>{if(d)d.bank=0})}
const SAW=(()=>{const c={module:{exports:{}},console,JSON,Math};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../core.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../pinned.js'),'utf8')+';module.exports={calc,DEF,PINNED};',c);return c.module.exports})();
const J=o=>JSON.parse(JSON.stringify(o));const wrap=S=>JSON.stringify({ver:2,t:1,S});
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),(m||'')+' '+a+' vs '+b);
const EXTRA=[['صندوق بلاستيك 5 ك ملوّن',5,200],['صندوق بلاستيك 2.5 ك ملوّن',2.5,400]];
function setup(disc){
  const S0=J(E.DEF);E.ensureCostsCatalog(S0);S0.usd=53.5;S0.variety='برتقال أبوسرة تلوين';S0.raw=11.75;S0.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};S0.cull=0.25;S0.cullP=5;
  if(disc)S0.discBy=disc;
  S0.cover={on:false};
  const costs=SA.loadCosts(wrap(S0),null,CC);
  if(typeof BE.useSup==='function'&&SH.supHook)BE.useSup(SH.supHook(costs,CC));
  const safi=J(SAW.PINNED);EXTRA.forEach(p=>{if(!safi.pk.some(x=>x[0]===p[0]))safi.pk.push(p.slice())});
  safi.lines=[SH.newLine({v:'يوسفي',pk:'صندوق بلاستيك 5 ك ملوّن',pal:17,cpp:200,p:15}),SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:11,cpp:154,p:18})];
  SH.autoCost(safi.lines,costs,CC,SA);BE.usePkg(SH.pkgHook(costs,CC,SA));
  const dec=BE.decFrom(null);const its=SH.items(safi,null,costs,SA);
  const A=SH.analyze(BE,BE.ctx(safi,costs,dec,'حاوية'),its,[17,11]);
  return {costs,safi,its,A};
}
let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
/* v2.9.5 (أمير t35u): وزن الكرتونة من التكاليف بس (مقفول 7 = 7 ك مش 7.15 من الصوافي) — أطنان أبوسرة أقل (11.858 بدل 12.112) والمصروفات المشتركة بتتوزع على الوزن،
   فالأرقام اتغيرت من 13.04 / 7.19 / 18,024.50 لـ 12.92 / 7.60 / 23,418.60 (نفس الإيراد بالكرتونة، تكلفة أطنان أقل). */
t('من غير خصم (غطاء واقف، مناديل اتشالت): شحنة أمير بأوزان التكاليف 12.92 / 7.60 / 23,418.60',()=>{
  const {A}=setup(null);
  close(A.rows[0].Rrow,12.921,0.0005,'يوسفي');close(A.rows[1].Rrow,7.6024,0.0005,'أبوسرة');close(A.own,23418.60,0.02,'شحنة');
  assert.strictEqual(A.plan.nC,2);
});
/* v2.9.5: أثر الطن = 60,000 ÷ صافي الحاوية المحسوب (21 باليت × 154 × 7 = 22,638 كجم) = 2,650.41 (كان ÷ 24 طن = 2,500) */
t('شحنة أمير المختلطة: أبوسرة أقل من حاوية → الخصم بنسبة أثر الطن 60,000 ÷ 22.638 طن، ويوسفي من غير',()=>{
  const off=setup(null),on=setup({'برتقال أبوسرة تلوين':{typ:'kg',val:10,qty:6,n:1}});
  const perT=60000/(E.netInfo(on.costs).net/1000);close(perT,2650.4108,1e-6,'أثر الطن');
  const tAbo=on.A.rows[1].t;close(on.A.own-off.A.own,perT*tAbo,0.05,'profit +perT×طن أبوسرة '+tAbo+' → '+(on.A.own-off.A.own));
  assert.ok(on.A.rows[1].discPerTon>0,'أبوسرة عليه خصم');
  assert.ok(!on.A.rows[0].discPerTon,'يوسفي من غير خصم');
  close(on.A.rows[0].cost,off.A.rows[0].cost,1e-9,'يوسفي cost');
  assert.ok(on.A.rows[1].cost<off.A.rows[1].cost-1,'أبوسرة cost down');
});
t('شحنة أبوسرة أكبر من حاوية (2 حاوية شحن) و N=1: الخصم المطبق 60,000 مرة واحدة مش ×2',()=>{
  const S0=J(E.DEF);E.ensureCostsCatalog(S0);S0.usd=53.5;S0.variety='برتقال أبوسرة تلوين';S0.raw=11.75;S0.rawBy={'برتقال أبوسرة تلوين':11.75};S0.cull=0.25;S0.cullP=5;
  S0.cover={on:false};
  const costsOff=SA.loadCosts(wrap(S0),null,CC);
  S0.discBy={'برتقال أبوسرة تلوين':{typ:'kg',val:10,qty:6,n:1}};
  const costsOn=SA.loadCosts(wrap(S0),null,CC);
  if(typeof BE.useSup==='function'&&SH.supHook)BE.useSup(SH.supHook(costsOn,CC));
  const mk=costs=>{const safi=J(SAW.PINNED);EXTRA.forEach(p=>{if(!safi.pk.some(x=>x[0]===p[0]))safi.pk.push(p.slice())});
    safi.lines=[SH.newLine({v:'برتقال ابوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:28,cpp:154,p:18})];
    SH.autoCost(safi.lines,costs,CC,SA);BE.usePkg(SH.pkgHook(costs,CC,SA));
    const dec=BE.decFrom(null),its=SH.items(safi,null,costs,SA);
    return SH.analyze(BE,BE.ctx(safi,costs,dec,'حاوية'),its,[28]);};
  const off=mk(costsOff),on=mk(costsOn);
  assert.ok(on.plan.nC>=2,'nC '+on.plan.nC+' T='+on.T);
  close(on.own-off.own,60000,0.05,'+60000 once, got '+(on.own-off.own)+' T='+on.T+' nC='+on.plan.nC);
});
BE.usePkg(null);
console.log(n+' اختبار خصم الشحنة عدّوا');
