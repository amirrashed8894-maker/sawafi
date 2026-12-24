/* v2.4.0 — تكلفة الطن في الصوافي تلقائي من التكاليف حسب الصنف والعبوة، وقابلة للتعديل. */
const assert=require('assert');const CC=require('../costs-calc.js'),E=require('../costs-core.js'),A=require('../safi-autocost.js'),BE=require('../be-core.js');
const J=o=>JSON.parse(JSON.stringify(o));let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
let seed=99;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(R()*a.length)];
const base=J(E.DEF);E.ensureCostsCatalog(base);
const wrap=S=>JSON.stringify({ver:2,t:1,S});
/* اللي قسم التكاليف بيعرضه لصنف+عبوة: نختار الصنف (بسعر خامه) والعبوة في الصفحة → الرقم الكبير (calcMix = CALC في costs-app.js) */
/* v2.9.5: صافي الحاوية محسوب = باليتات × كرتون/باليت × وزن؛ العبوة اللي مالهاش كرتون/باليت في التكاليف بتاخد رقم سطر الصوافي (cpp) */
function shown(S,varName,i,cpp){const s=J(S);s.variety=varName;s.raw=varName===S.variety?S.raw:S.rawBy[varName];s.pkg=i;s.mix=null;if(!(+s.pk[i][3]>0)&&cpp)s.pk[i][3]=cpp;return (E.calcCost||E.calcDisc||E.calcMix)(s).ton}
t('costs-calc.js = costs-core.js حرفيًا (نفس الكود ونفس النتيجة على 300 حالة عشوائية)',()=>{
 const fs=require('fs');assert.ok(fs.readFileSync(__dirname+'/../costs-calc.js','utf8').includes(fs.readFileSync(__dirname+'/../costs-core.js','utf8')),'generated from current costs-core.js — run python3 build.py');
 for(let k=0;k<300;k++){const s=J(base);s.raw=5+R()*12;s.cull=R()*0.3;s.loss=R()*0.04;s.pkg=Math.floor(R()*s.pk.length);s.variety=pick(s.var)[0];if(k%3==0)s.sm.p=R()*0.2;
  if(k%4==1)s.mix=E.defaultMix(s,[s.pkg,(s.pkg+1)%s.pk.length]);assert.strictEqual(CC.calcMix(J(s)).ton,E.calcMix(J(s)).ton)}});
t('مطابقة الصنف = نفس قاعدة القرار (BE.washOf) لكل الأصناف',()=>{const names=['أبو سرة','برتقال ابوسرة تلوين','صيفي','بلدي','ليمون','كلمنتينا','فريمونت','موركيت كيني','موركيت إسباني','يوسفي','أفندي','جريب فروت','مانجو','',' برتقال صيفي '];
 names.forEach(v=>{const r=A.varRow(base,v);assert.strictEqual(r?+r[1]:null,BE.washOf(base,v),v)})});
t('التكلفة التلقائية = الرقم اللي بيظهر في التكاليف لنفس الصنف والعبوة (500 حالة، صنف التكاليف وأصناف تانية بسعر خامها)',()=>{
 for(let k=0;k<500;k++){const S=J(base);S.raw=+(5+R()*12).toFixed(2);S.cull=+(R()*0.3).toFixed(3);S.loss=+(R()*0.04).toFixed(4);S.pw=pick([0,0.005,0.01]);S.pal1=pick([21,20,11]);
  S.sup.forEach(x=>x[1]=Math.round(R()*600));S.var.forEach(v=>v[1]=Math.round(1000+R()*2000));if(k%3==0){S.sm.p=+(R()*0.2).toFixed(3);S.sm.price=+(6+R()*8).toFixed(2)}
  S.variety=pick(S.var)[0];S.rawBy={};S.var.forEach(v=>{if(R()<0.6)S.rawBy[v[0]]=+(4+R()*14).toFixed(2)});S.rawBy[S.variety]=S.raw;S.pkg=Math.floor(R()*S.pk.length);
  const C=A.loadCosts(wrap(S),null,CC);const v=pick(S.var)[0],i=Math.floor(R()*S.pk.length),cpp=pick([0,60,64]),x=A.costFor(C,v,S.pk[i][0],CC,{cpp});
  if(v!==S.variety&&S.rawBy[v]==null){/* v2.9.11 (أمير t61u): صنف من غير خام خاص = خام التكاليف الحالي (زي ما التكاليف بتعرضه لما تختاره)، مش «مفيش تكلفة» */
   const s2=J(S);s2.variety=v;s2.raw=S.raw;s2.pkg=i;s2.mix=null;if(!(+s2.pk[i][3]>0)&&cpp)s2.pk[i][3]=cpp;
   if(!(+S.pk[i][3]>0)&&!cpp){assert.strictEqual(x.miss,'cpp');continue}
   assert.strictEqual(x.raw,+S.raw);assert.strictEqual(x.exact,(E.calcCost||E.calcDisc||E.calcMix)(s2).ton,'k'+k+' fallback raw');continue}
  if(!(+S.pk[i][3]>0)&&!cpp){assert.strictEqual(x.miss,'cpp','كرتون/باليت ناقص = مطلوب، مش تخمين');continue}
  const want=shown(S,v,i,cpp);assert.strictEqual(x.exact,want,'k'+k);assert.strictEqual(x.ton,Math.round(want*100)/100);assert.strictEqual(x.ton.toFixed(2),E.f(want).replace(/,/g,''))}});
t('خلطة عبوات في التكاليف: العبوة اللي في الخلطة = سطرها في «تكلفة كل عبوة في الخلطة»، والعبوة اللي برّه = حاويتها لوحدها (v2.9.5: صافيها هي)',()=>{
 const S=J(base);S.variety='يوسفي';S.raw=8;const i5=S.pk.findIndex(p=>/5 ك ملوّن/.test(p[0]));S.mix=E.defaultMix(S,[0,i5]);const r=(E.calcCost||E.calcMix)(S);
 assert.deepStrictEqual(S.mix.map(x=>x.pal),[11,10]);assert.strictEqual(r.net,11*154*7+10*200*5);
 const C=A.loadCosts(wrap(S),null,CC);const a=A.costFor(C,'يوسفي','صندوق بلاستيك 5 ك ملوّن',CC),i14=S.pk.findIndex(p=>p[0]==='كرتون مقفول 14 ك'),io=S.pk.findIndex(p=>p[0]==='كرتون أوبن توب 7 ك');
 assert.strictEqual(a.src,'mix');assert.strictEqual(a.exact,r.mix.rows.find(x=>x.i===i5).ton);
 const b=A.costFor(C,'يوسفي','كرتون أوبن توب 7 ك',CC);assert.strictEqual(b.src,'cmp');assert.strictEqual(b.exact,shown(S,'يوسفي',io));
 assert.strictEqual(A.costFor(C,'يوسفي','كرتون مقفول 14 ك',CC).miss,'cpp');const b14=A.costFor(C,'يوسفي','كرتون مقفول 14 ك',CC,{cpp:60});assert.strictEqual(b14.exact,shown(S,'يوسفي',i14,60))});
t('مفيش تكاليف محفوظة = أرقام التكاليف الأصلية (v2.9.5، زي القرار)، صنف/عبوة مش في الجدول = مفيش تلقائي',()=>{const F=A.loadCosts(null,null,CC);assert.strictEqual(F.raw,E.DEF.raw);const f=A.costFor(F,E.DEF.variety,'كرتون مقفول 7 ك',CC);assert.ok(f.ton>0);assert.strictEqual(f.exact,shown(Object.assign(J(base),{rawBy:{}}),E.DEF.variety,0));
 const C=A.loadCosts(wrap(base),null,CC);assert.strictEqual(A.costFor(C,'مانجو','كرتون مقفول 7 ك',CC).miss,'var');assert.strictEqual(A.costFor(C,'أبو سرة','صندوق بلاستيك 7 ك',CC).miss,'pk');
 {const y=A.costFor(C,'يوسفي','كرتون مقفول 7 ك',CC);assert.strictEqual(y.miss,undefined);assert.strictEqual(y.raw,+C.raw)/* v2.9.11: خام التكاليف الحالي */}});
/* سطور الصوافي */
const C0=(()=>{const S=J(base);S.variety='برتقال أبوسرة تلوين';S.raw=10;S.rawBy={'برتقال أبوسرة تلوين':10,'يوسفي':9};return A.loadCosts(wrap(S),null,CC)})();
const get=l=>A.costFor(C0,A.lineVar(l),l[1],CC);
t('v2.9.5 (أمير t35u «الصوافي تاخد من نفس التكاليف»): كل السطور تلقائي دايمًا — التكلفة المكتوبة باليد بتتبدل برقم التكاليف',()=>{
 const L=[['يوسفي','صندوق بلاستيك 5 ك ملوّن',3400,15,17,200,20886,{v:'يوسفي',s:''}],['برتقال ابوسرة تلوين','كرتون مقفول 7 ك',1694,18,11,154,19628,null,{m:'x'}],['أبو سرة مقاس 88','كرتون أوبن توب 7 ك',0,0,0,140,null,{v:'أبو سرة',s:''}]];
 assert.strictEqual(A.apply(L,get),true);assert.deepStrictEqual(L.map(l=>l[6]),[get(L[0]).ton,get(L[1]).ton,get(L[2]).ton]);assert.deepStrictEqual(L.map(l=>A.isAuto(l)),[true,true,true]);
 assert.strictEqual(A.apply(L,get),false,'مفيش تغيير تاني');
 L[1][6]=21000;A.setManual(L[1]);A.apply(L,get);assert.strictEqual(L[1][6],get(L[1]).ton,'مفيش يدوي');assert.ok(A.isAuto(L[1]));
 const L2=J(L);assert.strictEqual(A.apply(L2,get),false,'بعد الحفظ والفتح نفس الأرقام');
 L[1][1]='كرتون أوبن توب 7 ك';A.apply(L,get);assert.strictEqual(L[1][6],get(L[1]).ton);
 const S2=J(base);S2.variety='يوسفي';S2.raw=11;S2.rawBy={'برتقال أبوسرة تلوين':10,'يوسفي':11};const C2=A.loadCosts(wrap(S2),null,CC);const get2=l=>A.costFor(C2,A.lineVar(l),l[1],CC);
 const before=L[0][6];assert.strictEqual(A.apply(L,get2),true);assert.ok(L[0][6]>before,'خام يوسفي 9→11');assert.strictEqual(L[0][6],get2(L[0]).ton)});
t('صنف مالوش تكلفة في التكاليف: الخانة فاضية (مش رقم قديم أو رقم صنف تاني)',()=>{
 const L=[['مانجو','كرتون مقفول 7 ك',100,10,1,100,15000,{v:'مانجو',s:''},{m:'x'}]];A.apply(L,get);assert.strictEqual(L[0][6],null);assert.strictEqual(A.isAuto(L[0]),true);
 const L4=[['أبو سرة','كرتون مقفول 7 ك',100,10,1,100,null,{v:'أبو سرة',s:''}]];A.apply(L4,get);assert.ok(L4[0][6]>0);L4[0][7]={v:'مانجو',s:''};L4[0][0]='مانجو';A.apply(L4,get);assert.strictEqual(L4[0][6],null)});
t('applyAuto: العبوة اللي مالهاش كرتون/باليت في التكاليف بتاخد رقم السطر، ومن غيره = ناقص',()=>{
 const S=J(base);S.variety='يوسفي';S.raw=9;const C=A.loadCosts(wrap(S),null,CC);const i14=S.pk.findIndex(p=>p[0]==='كرتون مقفول 14 ك');
 const L=[['يوسفي','كرتون مقفول 14 ك',600,10,10,60,null],['يوسفي','كرتون مقفول 14 ك',0,10,10,0,null]];A.applyAuto(L,C,CC);
 assert.strictEqual(L[0][6],Math.round(shown(S,'يوسفي',i14,60)*100)/100);assert.strictEqual(L[1][6],null)});

t('v2.9.9: خصم إجمالي على شحنة مخلطة — توزيع الصوافي = القرار (صافي حاوية التكاليف) + مراجعة يدوية للربح',()=>{
  const S=J(base);
  Object.assign(S,{usd:53.5,variety:'برتقال أبوسرة تلوين',raw:11.1,cull:0.49,cullP:8,loss:0.035,pkg:1,nC:1,bank:0});
  S.rawBy={'برتقال أبوسرة تلوين':11.1};S.sm=Object.assign(J(S.sm||{}),{p:0});S.cover={on:false};
  S.mix=[{i:1,pal:10},{i:0,pal:11}]; /* 10 أوبن توب 7ك (140 ص) + 11 مقفول 7ك (154 ص) */
  const netKg=10*140*7+11*154*7;assert.strictEqual(E.withNet(S).net,netKg,'صافي الخلطة 21,658 كجم');
  const Tpage=netKg/1000,discVal=60000,wantPer=discVal/Tpage; /* 60,000 ÷ 21.658 = 2,770.3389 ج/طن */
  const S0=J(S);S.discBy={[S.variety]:{typ:'tot',val:discVal,qty:0,n:1}};
  const C=A.loadCosts(wrap(S),null,CC),C0=A.loadCosts(wrap(S0),null,CC);
  const pkIn=S.pk[1][0],iOut=S.pk.findIndex((p,i)=>i!==0&&i!==1&&+p[2]>0&&+p[3]>0);assert.ok(iOut>=0);const pkOut=S.pk[iOut][0];
  const tShip=Tpage; /* شحنة بحجم حاوية التكاليف */
  const Ddec=E.discApplied(S,S.variety,tShip);
  const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),(m||'')+' '+a+' vs '+b);
  close(Ddec.T,Tpage,1e-9,'قرار T');close(Ddec.perTonUsed,wantPer,1e-9,'قرار أثر الطن 60000/21.658');
  const sell=30000; /* سعر بيع مفترض للمراجعة اليدوية: الربح بعد = الربح قبل + أثر الطن */
  const SH=require('../be-ship.js');
  const hook=SH.discHook(C,CC,A);
  const items=[{v:S.variety,pk:pkIn},{v:S.variety,pk:pkOut}],tons=[10*140*7/1000,11*154*7/1000];
  /* إجمالي طن الشحنة = صافي الخلطة، والعبوة اللي برّه الخلطة تتقاسم نفس أثر الطن */
  const tAll=tons[0]+tons[1];close(tAll,Tpage,1e-9,'طن الشحنة');
  const H=hook(items,[tons[0],tShip-tons[0]]); /* نفس tShip، العبوة برّه بجزء رمزي 0 هنا — نقارن بالسطور تحت */
  /* مقارنة صريحة: عبوة في الخلطة + عبوة برّاها، نفس tShip */
  [pkIn,pkOut,S.pk[0][0]].forEach(pk=>{
    const off=A.costFor(C0,S.variety,pk,CC,{tShip}),on=A.costFor(C,S.variety,pk,CC,{tShip});
    assert.ok(on.disc&&on.disc.on,pk+' disc on');
    close(on.disc.T,Tpage,1e-6,pk+' T=صافي صفحة التكاليف مش صافي العبوة');
    close(on.disc.perTonUsed,wantPer,1e-6,pk+' perTonUsed');
    close(off.exact-on.exact,wantPer,1e-6,pk+' انخفاض التكلفة');
    const p0=sell-off.exact,p1=sell-on.exact;
    close(p1-p0,wantPer,1e-6,pk+' الربح بعد = الربح قبل + 2,770.3389');
    /* قبل التصحيح: العبوة برّه الخلطة كانت تتوزع على صافي حاويتها (مثل 21 باليت × صناديقها × وزنها) */
    if(pk===pkOut){const ownT=E.withNet(Object.assign(J(S0),{mix:null,pkg:iOut})).net/1000;
      assert.ok(Math.abs(ownT-Tpage)>0.5,'صافي العبوة برّه مختلف عن صافي الخلطة: '+ownT+' vs '+Tpage);
      assert.ok(Math.abs(discVal/ownT-wantPer)>1,'أثر الطن لو اتحسب على صافي العبوة يختلف')}
  });
  const perHook=SH.discHook(C,CC,A)([{v:S.variety,pk:pkIn},{v:S.variety,pk:pkOut}],[tShip/2,tShip/2]);
  close(perHook.per[0],wantPer,1e-6,'قرار hook عبوة الخلطة');
  close(perHook.per[1],wantPer,1e-6,'قرار hook عبوة برّه');
  close(perHook.extra,discVal,1e-6,'الإجمالي مرة واحدة 60,000');
  const safiIn=A.costFor(C,S.variety,pkIn,CC,{tShip}),safiOut=A.costFor(C,S.variety,pkOut,CC,{tShip});
  close(safiIn.disc.perTonUsed,perHook.per[0],1e-9,'صوافي = قرار (خلطة)');
  close(safiOut.disc.perTonUsed,perHook.per[1],1e-9,'صوافي = قرار (برّه الخلطة)');
  /* ربح الشحنة: قبل وبعد */
  const profit0=sell*tShip-(A.costFor(C0,S.variety,pkIn,CC,{tShip}).exact*(tShip/2)+A.costFor(C0,S.variety,pkOut,CC,{tShip}).exact*(tShip/2));
  const profit1=sell*tShip-(safiIn.exact*(tShip/2)+safiOut.exact*(tShip/2));
  close(profit1-profit0,discVal,1e-4,'زيادة ربح الشحنة = مبلغ الخصم 60,000 (قبل '+profit0.toFixed(2)+' بعد '+profit1.toFixed(2)+')');
});

t('v2.9.9 (مراجعة 10:40): صوافي = قرار لكل أنواع الخصم على خلطة (400 حالة، شحنات أصغر/أكبر من الحد، حاويات 1–3) — أثر الطن واحد وخصم الشحنة مرة واحدة',()=>{
 const SH=require('../be-ship.js');let cnt=0;
 for(let k=0;k<400;k++){const S=J(base);Object.assign(S,{usd:50+R()*8,variety:'برتقال أبوسرة تلوين',raw:+(8+R()*6).toFixed(2),cull:+(R()*0.3).toFixed(3),loss:0.035,cullP:8,pkg:1,nC:1,bank:0});
  S.rawBy={'برتقال أبوسرة تلوين':S.raw};S.cover={on:k%2===0};
  const a=1,b=pick([0,4,5]);S.mix=[{i:a,pal:3+Math.floor(R()*15)},{i:b,pal:3+Math.floor(R()*15)}];if(!E.netInfo(S).ok)continue;
  const typ=pick(['kg','pct','tot']),n=1+Math.floor(R()*3);
  S.discBy={[S.variety]:{typ,val:typ==='kg'?+(0.1+R()*0.6).toFixed(2):typ==='pct'?+(1+R()*8).toFixed(1):Math.round(20000+R()*60000),qty:typ==='tot'&&k%3?0:+(10+R()*60).toFixed(1),n}};
  const C=A.loadCosts(wrap(S),null,CC),Tp=E.withNet(S).net/1000,tShip=Tp*pick([0.5,1,1.5,n,n+1]);
  const D=E.discApplied(S,S.variety,tShip);if(!D.on)continue;cnt++;
  const S0=J(S);delete S0.discBy;const C0=A.loadCosts(wrap(S0),null,CC);
  const names=[S.pk[a][0],S.pk[b][0],S.pk[0][0],S.pk[5][0]];
  const hook=SH.discHook(C,CC,A)(names.map(pk=>({v:S.variety,pk})),names.map(()=>tShip/names.length));
  names.forEach((pk,i)=>{const on=A.costFor(C,S.variety,pk,CC,{tShip}),off=A.costFor(C0,S.variety,pk,CC,{tShip});
   assert.ok(Math.abs(on.disc.perTonUsed-D.perTonUsed)<=1e-6*Math.max(1,D.perTonUsed),'k'+k+' '+typ+' perTonUsed صوافي '+on.disc.perTonUsed+' قرار '+D.perTonUsed);
   assert.ok(Math.abs(off.exact-on.exact-D.perTonUsed)<=1e-6*Math.max(1,D.perTonUsed),'k'+k+' انخفاض التكلفة');
   assert.ok(Math.abs(hook.per[i]-D.perTonUsed)<=1e-6*Math.max(1,D.perTonUsed),'k'+k+' hook');
   assert.ok(Math.abs(on.disc.T-Tp)<1e-9,'T = صافي صفحة التكاليف')});
  /* الإجمالي مرة واحدة: applied ≤ إجمالي الخصم، وأثر الشحنة = applied */
  assert.ok(D.applied<=D.tot+1e-6&&D.applied>=0,'k'+k+' applied ≤ tot')}
 assert.ok(cnt>200,'حالات صالحة '+cnt)});

console.log(n+' اختبار عدّوا');
