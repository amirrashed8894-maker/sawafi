/* v2.9.9 — مراجعة الحسبة: المحرّك (calcDisc) = نموذج يدوي مستقل (helpers/hand-cost.js) على سيناريوهات حقيقية + 1500 عشوائي،
   ومنطقيات الواقع: أوزان الخلطة = صافي الحاوية، تكلفة كل عبوة تحيط المتوسط المرجّح، الحاوية = الطن × الصافي، الشامل = الأساسي + الرسوم بالظبط، مفيش NaN/Infinity/سالب. */
const assert=require('assert');const E=require('../costs-core.js');const hand=require('./helpers/hand-cost.js');
const J=o=>JSON.parse(JSON.stringify(o));const base=J(E.DEF);E.ensureCostsCatalog(base);
let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
const close=(a,b,m,e)=>assert.ok(Math.abs(a-b)<=(e||1e-6),m+': '+a+' vs '+b);
const idx=nm=>base.pk.findIndex(p=>p[0]===nm);
function mk(o){const S=J(base);Object.assign(S,o);return S}
function check(S,label){const r=E.calcDisc(S),h=hand(S);
 close(r.ton,h.ton,label+' ton');close(r.cont,h.cont,label+' cont');close(r.tonAll,h.tonAll,label+' tonAll');close(r.contAll,h.contAll,label+' contAll');
 close(r.tonAll-r.ton,h.bankPerTon,label+' fee');close(r.net,h.net,label+' net');
 if(r.mix){assert.strictEqual(r.mix.rows.length,h.packs.length,label+' rows');r.mix.rows.forEach((x,i)=>{close(x.ton,h.packs[i].ton,label+' pack'+i);close(x.net,h.packs[i].net,label+' net'+i)});
  close(r.mix.totNet,r.net,label+' Σnet = net');
  const w=r.mix.rows.reduce((a,x)=>a+x.ton*x.net,0)/r.mix.totNet;close(w,r.ton,label+' mix avg = ton',1e-6);
  const mn=Math.min(...r.mix.rows.map(x=>x.ton)),mx=Math.max(...r.mix.rows.map(x=>x.ton));assert.ok(r.ton>=mn-1e-9&&r.ton<=mx+1e-9,label+' ton بين الأرخص والأغلى')}
 close(r.cont,r.ton*r.net/1000,label+' cont = ton × net');
 [r.ton,r.cont,r.tonAll,r.contAll].forEach(x=>assert.ok(isFinite(x),label+' finite'));
 assert.ok(r.tonAll>=r.ton-1e-9,label+' all-in ≥ base');return {r,h}}
const OPEN=idx('كرتون أوبن توب 7 ك'),CL7=idx('كرتون مقفول 7 ك'),CL14=idx('كرتون مقفول 14 ك'),CL15=idx('كرتون مقفول 15 ك'),PL8=idx('صندوق بلاستيك 8 ك'),JUM=idx('صندوق بلاستيك جامبو 15 ك');
const EX={usd:53.5,raw:11.1,cull:0.49,loss:0.035,cullP:8,sm:Object.assign(J(E.SM_DEF),{p:0.055})};
t('مثال PDF-mix: 23,050.85 / 430.86 / شامل 23,143.06 / الحاوية 499,235.38 — محرّك = يدوي',()=>{
 const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:10},{i:CL7,pal:11}],pkg:CL7,nC:1,bank:0.4}));const {r,h}=check(S,'pdfmix');
 close(r.ton,23050.85,'ton',0.006);close(r.ton/S.usd,430.86,'usd',0.006);close(r.tonAll,23143.06,'all',0.006);close(r.cont,499235.38,'cont',0.5);close(r.cont/S.usd,9331.50,'cont$',0.01);
 close(r.mix.rows[0].ton,23804.68,'open',0.006);close(r.mix.rows[1].ton,22427.85,'closed',0.006);close(r.net,21658,'net');
 /* تقدير مستقل بالورقة: متوسط مرجّح = (23804.6828×9800+22427.8537×11858)/21658 */
 close((r.mix.rows[0].ton*9800+r.mix.rows[1].ton*11858)/21658,23050.85,'ورقة',0.006);
 close(r.ton/S.usd*S.usd,r.ton,'USD×rate = EGP')});
t('عبوة واحدة (مقفول 7 افتراضي 21×154×7 = 22,638 كجم) بدون خصم وبدون سوبرماركت',()=>{const S=mk({usd:53.5,raw:11.1,cull:0.15,loss:0.035,pkg:CL7});const {r}=check(S,'single');close(r.net,22638,'net');assert.ok(!r.mix);assert.ok(!r.disc.on)});
t('عبوة واحدة أوبن توب (فيها غطاء باليت 84 ج) pal1=20',()=>{const S=mk({usd:53.5,raw:11.1,pkg:OPEN,pal1:20});const {r}=check(S,'open');close(r.net,20*140*7,'net')});
t('خلطة 4 عبوات + حاويتين (nC=2): الصافي = مجموع الباليتات × كرتون × وزن',()=>{const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:6},{i:CL7,pal:5},{i:CL14,pal:5},{i:PL8,pal:5}],pkg:CL7,nC:2}));const {r}=check(S,'mix4');
 close(r.net,6*140*7+5*154*7+5*E.palNetKg(base.pk[CL14])+5*E.palNetKg(base.pk[PL8]),'net');assert.strictEqual(r.nC,2);close(r.shipNet,2*r.net,'shipNet');close(r.shipCont,2*r.cont,'shipCont')});
for(const [nm,d] of [['kg',{typ:'kg',val:0.5,qty:21,n:1}],['pct',{typ:'pct',val:3,qty:21,n:2}],['tot',{typ:'tot',val:60000,qty:0,n:1}],['tot+qty cap',{typ:'tot',val:60000,qty:50,n:1}],['kg cap n=2',{typ:'kg',val:0.4,qty:80,n:2}]])
 t('خصم '+nm+' على خلطة: المحرّك = يدوي، الخصم بيتوزع على صافي حاوية التكاليف',()=>{const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:10},{i:CL7,pal:11}],pkg:CL7,nC:2,discBy:{[base.variety]:d}}));const {r,h}=check(S,'disc '+nm);
  assert.ok(r.disc.on);close(r.ton0-r.ton,h.discPerTon,'خصم/طن');close(r.disc.perTon*(r.net/1000),r.disc.perC,'perC');close(h.discPerTon,h.disc.tot/h.disc.n/(h.net/1000),'tot/n/T')});
t('خصم نسبة > 100% أو kg من غير كمية = مفيش خصم والملخص يخفي سطر الخصم',()=>{for(const d of [{typ:'pct',val:150,qty:10,n:1},{typ:'kg',val:0.5,qty:0,n:1}]){const S=mk({usd:53.5,discBy:{[base.variety]:d}});const {r}=check(S,'bad');assert.ok(!r.disc.on)}});
t('رسوم تحويل صفر: الشامل = الأساسي بالظبط',()=>{const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:10},{i:CL7,pal:11}],bank:0}));const {r}=check(S,'bank0');assert.strictEqual(r.bank.pct,0);close(r.tonAll,r.ton,'all=base',1e-12)});
t('رسوم 0.4% ثم 1.5%: الفرق بالظبط = النسبة × الأساسي',()=>{for(const b of [0.4,1.5]){const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:10},{i:CL7,pal:11}],bank:b}));const {r}=check(S,'bank'+b);close(r.tonAll-r.ton,r.ton*b/100,'fee '+b);close(r.contAll-r.cont,r.cont*b/100,'fee cont')}});
t('حدود: هالك 0 / فرزة 0 / سوبرماركت 0 / خام 0 — مفيش NaN ولا Infinity ولا سالب',()=>{for(const o of [{loss:0,cull:0},{loss:0,cull:0.49},{raw:0},{sm:Object.assign(J(E.SM_DEF),{p:0})},{pw:0}]){const S=mk(Object.assign({usd:53.5,raw:11.1,pkg:OPEN,mix:[{i:OPEN,pal:10},{i:CL7,pal:11}]},o));const {r}=check(S,'edge '+JSON.stringify(Object.keys(o)));assert.ok(r.ton>0)}});
t('واقعية: خام 11.10 / دولار 53.50 / فرزة 49% → التكلفة 15–35 ألف ج/طن (≈ 280–650 $/طن)',()=>{const S=mk(Object.assign({},EX,{mix:[{i:OPEN,pal:10},{i:CL7,pal:11}]}));const r=E.calcDisc(S);assert.ok(r.ton>15000&&r.ton<35000,'ton '+r.ton);const u=r.ton/S.usd;assert.ok(u>280&&u<650,'usd '+u);
 /* الخام لازم يكون أقل من نص التكلفة تقريبًا؟ لا — بس الخام + الهالك أقل من الإجمالي والعبوة موجبة */
 assert.ok(r.rawT>0&&r.rawT<r.ton&&r.pkgC>0)});
t('1500 سيناريو عشوائي: كل الأرقام = النموذج اليدوي، الشامل = الأساسي + الرسوم، والدولار = ج÷السعر',()=>{let seed=11,cnt=0;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const pkis=[OPEN,CL7,CL14,CL15,PL8,JUM];
 for(let k=0;k<1500;k++){const a=pkis[Math.floor(R()*6)],b=pkis[(pkis.indexOf(a)+1+Math.floor(R()*5))%6];
  const o={usd:45+R()*15,raw:6+R()*10,cull:R()*0.5,loss:R()*0.06,cullP:R()*10,pw:R()*0.02,nC:1+Math.floor(R()*3),bank:k%5===0?0:R()*2,pkg:a};
  if(k%2)o.mix=[{i:a,pal:1+Math.floor(R()*20)},{i:b,pal:1+Math.floor(R()*20)}];else o.pal1=10+Math.floor(R()*14);
  if(k%3===0)o.sm=Object.assign(J(E.SM_DEF),{p:R()*0.15,price:8+R()*8,basis:k%6?'kg':'box',box:k%2});
  if(k%4===0)o.discBy={[base.variety]:{typ:['kg','pct','tot'][k%3],val:k%3===1?1+R()*10:(k%3===0?0.1+R()*0.8:20000+R()*60000),qty:k%3===2&&k%8===0?0:5+R()*60,n:1+Math.floor(R()*3)}};
  if(k%7===0)o.cover={price:30+R()*30,n:2};
  const S=mk(o);if(!E.netInfo(S).ok)continue;cnt++;const {r}=check(S,'rnd'+k);const u=S.usd;close(r.ton/u*u,r.ton,'usd');
  if(r.bank){close(r.bank.perTon,r.tonAll-r.ton,'perTon');close(r.bank.pct/100*r.ton,r.tonAll-r.ton,'p×ton',1e-6)}}assert.ok(cnt>600,'عدد السيناريوهات الصالحة '+cnt);console.log('  صالح:',cnt)});
console.log(n,'اختبار عدّوا');
