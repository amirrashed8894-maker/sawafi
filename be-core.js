/* الصوافي والتكاليف v2.2.0 (محلي سوبرماركت مقاسات 100-113: مخرج مستقل من الخام) — v2.0.0: محرك «قرار شراء الخام» (بحوث العمليات). دوال حسابية بحتة، من غير DOM ولا نت.
   بيقرا مباشرة من بيانات قسم الصوافي (safiNetback.v2) وقسم التكاليف (citrusCosts.v2) على نفس الموقع، ومن إعدادات القرار (decision.v1).
   ما بيلمسش calc() بتاعة الصوافي ولا بتاعة التكاليف — بيطابقهم بالظبط (test/be.test.js).
   تكلفة الطن الصافي (calc التكاليف): خام×k − فرزة مباعة محلي + عبوات + مستلزمات + غسيل،  k = 1000 ÷ ((1−هالك)×(1−فرزة))
   صافي الطن (calc الصوافي): سعر الكرتونة×(1−عمولة)×(1000÷وزن الكرتونة)÷ريال/$×ج/$ − نصيب الطن من مصروفات ونولون الشحنة
   سعر التعادل للخام R* = أعلى سعر خام ج/كجم يخلّي الربح = صفر. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.BE=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SC=typeof SHIPC!=='undefined'?SHIPC:(typeof require==='function'?(()=>{try{return require('./ship-cont.js')}catch(e){return null}})():null);
const MODES=['حاوية','براد'];            // الحاوية الأساسي، البراد فرعي
const KEYS={safi:'safiNetback.v2',safiM:'safiNetback.v2.mirror',costs:'citrusCosts.v2',costsOld:'citrusCosts',dec:'decision.v1',decM:'decision.v1.mirror'};
/* نسخة من DEF برنامج تكاليف الموالح v2.0.4 (القيم اللي أكدها صاحب البرنامج) — الاختبار بيتأكد إنها زي costs-core.js بالظبط */
const COSTS_DEF={net:22638,usd:52,raw:10,cullP:8,loss:0.035,cull:0.15,pw:0.005,pkg:0,variety:'برتقال أبوسرة تلوين',date:'2026-10-11',sar:3.7567,nC:1,pal1:21,
pk:[['كرتون مقفول 7 ك',23,7],['كرتون أوبن توب 7 ك',32,7],['كرتون مقفول 14 ك',56,14],['كرتون مقفول 15 ك',61,15],['صندوق بلاستيك جامبو 15 ك',18,15],['صندوق بلاستيك 8 ك',13.5,7.5]],
sup:[['باليت',520],['مناديل وبصمة',170],['كود',300],['شنمبر',85],['فحص وعينة وتخليص',293],['زوايا',100],['ستيكر فحص',30],['كمسيونجي',0],['أخرى',0]],
var:[['برتقال أبوسرة تلوين',2500],['برتقال بلدي',1800],['برتقال صيفي',1800],['ليمون',1800],['يوسفي',1800],['جريب فروت',1800]]};
/* إعدادات القرار — أرقام أمير (23/11/2026): نولون الحاوية 2,800$، الحاوية 21 باليت، الدولار 53.5 ج، من غير مصاريف إضافية */
const DEC_DEF={v:1,base:'حاوية',cmpOth:false,cap:{'حاوية':21,'براد':23},rawToday:null,
 items:[{v:'أبو سرة',sz:'',pk:'كرتون أوبن توب 7 ك',cpp:140,p:22,pal:13,max:'',share:''},
        {v:'أبو سرة',sz:'',pk:'كرتون مقفول 7 ك',cpp:154,p:18,pal:8,max:'',share:''}]};
const ASSUME={fC:2800,egp:53.5};
/* v2.6.0: تكلفة العبوات ج/طن من كود التكاليف نفسه (BESHIP.pkgHook) لو متوصّل — فتكلفة الطن هنا = التكاليف = الصوافي لنفس الصنف والعبوة */
let PKG=null,SUP=null,DISC=null;function usePkg(fn){PKG=typeof fn==='function'?fn:null}
/* v2.9.5 (أمير t35u «احسب بالخصم ان وجد»): خصم الخام من التكاليف جوه planBE نفسها — فالكارت الكبير و①② والسريع والصوافي والتقرير رقم واحد.
   DISC(items, tons) → {extra: إجمالي الخصم المطبّق ج، per: ج/طن لكل سطر} (BESHIP.discHook = CC.discApplied بالظبط). */
function useDisc(fn){DISC=typeof fn==='function'?fn:null}
function discFor(items,tons){if(!DISC)return null;try{const d=DISC(items,tons);return d&&isFinite(+d.extra)?d:null}catch(e){return null}}
function useSup(fn){SUP=typeof fn==='function'?fn:null}
const num=x=>{const v=+x;return isFinite(v)?v:0};
const isSet=x=>x!==''&&x!=null&&isFinite(+x);
const clone=o=>JSON.parse(JSON.stringify(o));
function norm(s){return String(s==null?'':s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,'')}
function unwrap(raw){if(!raw)return null;try{const p=typeof raw==='string'?JSON.parse(raw):raw;const o=p&&p.S?p.S:p;return o&&typeof o==='object'?{S:o,t:p&&p.t||0}:null}catch(e){return null}}
/* تحميل التكاليف بنفس طريقة costs-app.js (_ld + نفس التحويلات) */
function costsFrom(o){const d=clone(COSTS_DEF);if(o&&typeof o==='object'){for(const k in d)if(o[k]!==undefined&&o[k]!==null&&Array.isArray(d[k])===Array.isArray(o[k]))d[k]=o[k];for(const k in o)if(!(k in d))d[k]=o[k]}
 if(d.sar==null)d.sar=3.7567;if(d.var&&d.var.some(v=>v[0]=='برتقال'))d.var=d.var.flatMap(v=>v[0]=='برتقال'?[['برتقال أبوسرة',v[1]],['برتقال بلدي',v[1]],['برتقال صيفي',v[1]]]:[v]);return d}
function decFrom(o){const d=clone(DEC_DEF);if(o&&typeof o==='object'){for(const k in d)if(o[k]!==undefined&&o[k]!==null&&Array.isArray(d[k])===Array.isArray(o[k]))d[k]=o[k];d.cap=Object.assign({},DEC_DEF.cap,o.cap||{})}return d}
function washOf(C,v){const n=norm(v),W=C.var||[];const hit=t=>W.find(w=>norm(w[0]).indexOf(norm(t))>=0);
 let w=W.find(x=>norm(x[0])===n)||(/سره/.test(n)?hit('ابوسره'):/صيفي/.test(n)?hit('صيفي'):/بلدي/.test(n)?hit('بلدي'):/ليمون/.test(n)?hit('ليمون'):/جريب/.test(n)?hit('جريب'):/(يوسفي|افندي|كلمنتين|فريمونت|موركيت)/.test(n)?hit('يوسفي'):null)||W.find(x=>n&&norm(x[0]).indexOf(n)>=0);
 return w?num(w[1]):null}
function pkRow(C,name){return (C.pk||[]).find(x=>x[0]===name)||(C.pk||[]).find(x=>norm(x[0])===norm(name))||null}
/* v2.9.5 (أمير t35u): الوزن الصافي للعبوة من التكاليف بس (المرجع الوحيد) — مفيش وزن من الصوافي ولا تخمين من الاسم؛ لو مش متسجل = 0 والسطر بيطلب الوزن */
function pkW(safi,costs,name){const c=pkRow(costs,name);return c&&+c[2]>0?+c[2]:0}
/* محلي سوبرماركت (فرزة مقاسات 100-113) v2.2.0 — مخرج مستقل نسبته من الفاكهة بعد الهالك؛ k = 1000 ÷ ((1−هالك)×(1−فرزة−سوبرماركت))، والخصم = الفرزة بسعرها + السوبرماركت بصافي بيعه بعد الصندوق. نسخة حرفية من costs-core.js (test/sm.test.js بيتأكد إنها نفس الكود ونفس النتيجة) */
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
/* سياق الحساب لوسيلة نقل — safi = بيانات الصوافي، costs = بيانات التكاليف، dec = إعدادات القرار */
function ctx(safi,costs,dec,mode,over){over=over||{};const u=num(over.sar!=null?over.sar:safi.sar),E=num(over.egp!=null?over.egp:safi.egp);
 const c=(safi.clients||[]).find(x=>x[0]===safi.client);const comm=over.comm!=null?over.comm:(c?num(c[1]):0);
 const br=mode==='براد',fr=num(over.frMul!=null?over.frMul:1);
 const expSar=(safi.exp||[]).reduce((a,x)=>a+num(br?x[1]:x[2]),0);
 const sp=SC?SC.split(safi.exp,mode):{per:expSar,once:0};   // v2.8.0: لكل حاوية / مرة للشحنة
 const frSar=(br?num(safi.fB):num(safi.fC)*u)*fr;
 const loss=num(over.loss!=null?over.loss:costs.loss),cull=num(over.cull!=null?over.cull:costs.cull);
 const sm=smOf(costs,loss,cull),smS=sm.on?sm.share:0;const k=1000/((1-loss)*(1-cull-smS));const cullCredit=num(costs.cullP)*k*(1-loss)*cull;const smCredit=sm.on?sm.netRev:0,smGain=sm.on?sm.gain:0;const credit=cullCredit+smCredit;
 const sup=(costs.sup||[]).reduce((a,x)=>a+num(x[1]),0);
 const bank=bankOf(costs);   // v2.9.6: رسوم التحويل البنكي = نسبة من قيمة البيع (افتراضي 0.4%)
 return {bank,safi,costs,dec,mode,u,E,comm,expSar,frSar,sharedSar:expSar+frSar,sharedE:u?(expSar+frSar)/u*E:0,expPer:sp.per,expOnce:sp.once,perE:u?(sp.per+frSar)/u*E:0,onceE:u?sp.once/u*E:0,loss,cull,k,credit,cullCredit,smCredit,smGain,sm,sup,pw:num(costs.pw),cap:num(dec.cap[mode]),
  pAdd:num(over.pAdd||0),noClient:!c,frMissing:frSar===0}}
/* v2.9.6 (أمير: رسوم التحويل البنكي — الطريقة الأولى): نسبة % من قيمة البيع (افتراضي 0.4% = 80$ على تحويل 20,000$). بتتحسب على قيمة البيع كلها (قبل العمولة) زي ما اتحوّلت. */
function bankOf(costs){const b=costs&&costs.bank!=null&&costs.bank!==''&&isFinite(+costs.bank)&&+costs.bank>=0&&+costs.bank<100?+costs.bank:0;return b/100}   /* v2.9.10: الافتراضي صفر */
function item(C,it){const w=pkW(C.safi,C.costs,it.pk),cpp=num(it.cpp),p=num(it.p)+C.pAdd,pr=pkRow(C.costs,it.pk),pk=pr?num(pr[1]):null,wash=washOf(C.costs,it.v),hk=PKG?PKG(it.v,it.pk,it.cpp):null;
 const ok=w>0&&cpp>0&&C.u>0;const tPal=ok?cpp*w/1000:0;
 const rev=ok?p*(1-C.comm)*(1000/w)/C.u*C.E:0;            // ج لكل طن صافي بعد العمولة
 const bank=ok?C.bank*p*(1000/w)/C.u*C.E:0;               // v2.9.6: رسوم التحويل ج/طن على قيمة البيع
 const pkg=!ok?0:hk!=null?hk:(1000/w)*(1+C.pw)*(pk||0);   // عبوات ج/طن (من التكاليف لو متوصّل، وإلا من غير التقريب لأعلى)
 const sup=SUP?SUP(it.v,it.pk):C.sup;
 const a=rev-bank-pkg-sup-(wash||0)+C.credit;                // المتاح للخام والمصروفات المشتركة ج/طن
 return {w,cpp,p,tPal,rev,bank,pkg,wash,sup:sup,credit:C.credit,a,ok,missPk:pk==null&&hk==null,missW:!(w>0),missWash:wash==null}}
const rawOfIt=(it,costs)=>isSet(it&&it.raw)?+it.raw:num(costs&&costs.raw);  // v2.6.0: خام الصنف نفسه لو متحدد (وإلا خام النهارده)
/* v2.8.0: عدد الحاويات = ceil(باليتات الخطة ÷ السعة)، والنولون + المصروفات (لكل حاوية) × العدد + الثابت مرة واحدة */
function contOf(C,pal){return SC?SC.contN(pal,C.cap):1}
function sharedFor(C,nC){return nC===1||C.perE==null?C.sharedE*nC:C.onceE+nC*C.perE}   // حاوية واحدة = نفس رقم v2.7.0 بالظبط
function planBE(C,items,n){let T=0,A=0,Q=0,sales=0,P=0;const rows=items.map((it,i)=>{const x=item(C,it),pal=num(n[i]),t=pal*x.tPal;T+=t;A+=t*x.a;Q+=pal*x.cpp;sales+=pal*x.cpp*x.p;P+=pal;return Object.assign(x,{pal,t})});
 const nC=contOf(C,P),sh=sharedFor(C,nC);
 const dd=T>0?discFor(items,rows.map(x=>x.t)):null,ext=dd&&dd.extra>0?dd.extra:0;A+=ext;   // الخصم مرة واحدة للشحنة
 const R=T>0?(A-sh)/(C.k*T):null;
 let KR=0;rows.forEach((x,i)=>{KR+=x.t*rawOfIt(items[i],C.costs)});
 return {R,Rton:R==null?null:R*1000,T,Q,sales,rows,pal:P,nC,shared:sh,sharedSar:nC===1||C.expOnce==null?C.sharedSar*nC:C.expOnce+nC*(C.expPer+C.frSar),sharedTon:T>0?sh/T:null,profitAt:raw=>T>0?(A-sh)-raw*C.k*T:null,profitOwn:T>0?(A-sh)-C.k*KR:null,disc:dd,discExtra:ext}}
function itemBE(C,it){return planBE(C,[it],[C.cap])}
function discTon(it,T){const d=T>0?discFor([it],[T]):null;return d&&d.extra>0?d.extra/T:0}   // ج/طن خصم لو الصنف مالي الشحنة (T طن)
function priceForRaw(C,it,raw){const x=item(C,Object.assign({},it,{p:0}));if(!x.ok)return null;const T=C.cap*x.tPal;if(!(T>0))return null;
 return (raw*C.k+C.sharedE/T-x.a-discTon(it,T))/(((1-C.comm)-C.bank)*(1000/x.w)/C.u*C.E)}
/* خطة الباليتات لوسيلة النقل: الأساسي زي ما هو، والتاني نفس نسب الأصناف على سعته */
function planN(dec,mode){const n=(dec.items||[]).map(it=>num(it.pal));if(mode===dec.base)return n;const tot=n.reduce((a,b)=>a+b,0),cap=num(dec.cap[mode]);return tot?n.map(v=>v*cap/tot):n}
/* ③ التكاليف وسيناريوهات سعر البيع لصنف/عبوة: كل ريال فوق وتحت سعر الكرتونة الحالي لحد span ريال (الصنف مالي الشحنة، نفس itemBE و priceForRaw).
   لكل سطر: سعر البيع، سعر الخام للتعادل ج/كجم، الربح/الخسارة على خام النهارده للطن وللشحنة. */
function scenario(safi,costs,dec,mode,i,over,span){span=span==null?7:span;const C=ctx(safi,costs,dec,mode,over),it=(dec.items||[])[i];if(!it)return null;
 const raw=rawOfIt(it,costs),x=item(C,it),p0=num(it.p);const base={ok:false,m:mode,i,v:it.v||'',sz:it.sz||'',pk:it.pk||'',p:p0,raw,span};if(!x.ok||!(C.cap>0))return base;
 const T=C.cap*x.tPal,dT=discTon(it,T),egy=raw*C.k-C.credit+x.pkg+(x.sup!=null?x.sup:C.sup)+(x.wash||0)+x.bank-dT,share=T>0?C.sharedE/T:0;
 const rows=[];for(let d=-span;d<=span;d++){const p=p0+d;if(!(p>0))continue;const q=planBE(C,[Object.assign({},it,{p})],[C.cap]);const pr=q.profitAt(raw);rows.push({d,p,R:q.R,perTon:T>0?pr/T:null,perShip:pr})}
 return Object.assign(base,{ok:true,disc:dT,k:C.k,rawTon:raw*C.k,credit:C.credit,cullCredit:C.cullCredit,smCredit:C.smCredit,smGain:C.smGain,sm:C.sm,pkg:x.pkg,bank:x.bank,bankPct:C.bank*100,sup:C.sup,wash:x.wash||0,egy,share,expSar:C.expSar,frSar:C.frSar,comm:C.comm,
  total:egy+share,rev:x.rev,T,cap:C.cap,cartons:C.cap*x.cpp,minP:priceForRaw(C,it,raw),rows})}
/* القرار في الاتجاهين (حساب واحد لكل الصفحات والتقرير):
   ① أقل سعر بيع للكرتونة بالريال لكل صنف/عبوة على سعر الخام النهارده (الصنف مالي الشحنة، نفس priceForRaw)
   ② أعلى سعر لشراء الخام ج/كجم على أسعار البيع (خطة الباليتات، نفس planBE) — الحاوية أساسي والبراد فرعي */
function twoWay(safi,costs,dec,over){const raw=num(costs.raw);
 const b0=MODES.indexOf(dec.base)>=0?dec.base:MODES[0];const modes=[b0].concat(MODES.filter(m=>m!==b0)).map(m=>{const C=ctx(safi,costs,dec,m,over),n=planN(dec,m),p=planBE(C,dec.items||[],n);
  const items=(dec.items||[]).map((it,i)=>{const x=item(C,it),ri=rawOfIt(it,costs);const minP=x.ok?priceForRaw(C,it,ri):null;const Ra=x.ok?itemBE(C,it).R:null;
   return {i,v:it.v||'',sz:it.sz||'',pk:it.pk||'',p:num(it.p),raw:ri,ok:x.ok&&minP!=null&&isFinite(minP),minP:minP!=null&&isFinite(minP)?minP:null,gap:minP!=null&&isFinite(minP)?num(it.p)-minP:null,Ralone:Ra!=null&&isFinite(Ra)?Ra:null}});
  const scen=(dec.items||[]).map((_,i)=>scenario(safi,costs,dec,m,i,over,7));
  return {m,C,n,p,R:p.R!=null&&isFinite(p.R)?p.R:null,Rton:p.Rton,T:p.T,profit:p.R==null?null:p.profitOwn,items,scen}});
 return {raw,modes,base:modes[0],sec:modes[1]}}
/* سيمبلكس: أكبر c·x بشرط A·x ≤ b و x ≥ 0 و b ≥ 0 — قاعدة بلاند */
function simplex(c,A,b){const m=A.length,n=c.length,EPS=1e-9;
 const T=A.map((r,i)=>r.concat(A.map((_,j)=>i===j?1:0),[b[i]]));const z=c.map(v=>-v).concat(new Array(m).fill(0),[0]);const basis=A.map((_,i)=>n+i);
 for(let it=0;it<500;it++){let e=-1;for(let j=0;j<n+m;j++)if(z[j]<-EPS){e=j;break}
  if(e<0)break;let l=-1,best=Infinity;for(let i=0;i<m;i++)if(T[i][e]>EPS){const q=T[i][n+m]/T[i][e];if(q<best-EPS||(Math.abs(q-best)<=EPS&&basis[i]<basis[l])){best=q;l=i}}
  if(l<0)return {status:'unbounded'};const pv=T[l][e];T[l]=T[l].map(v=>v/pv);
  for(let i=0;i<m;i++)if(i!==l&&Math.abs(T[i][e])>EPS){const f=T[i][e];T[i]=T[i].map((v,j)=>v-f*T[l][j])}
  const fz=z[e];for(let j=0;j<=n+m;j++)z[j]-=fz*T[l][j];basis[l]=e}
 const x=new Array(n).fill(0);basis.forEach((bv,i)=>{if(bv<n)x[bv]=T[i][n+m]});return {status:'ok',x,z:z[n+m]}}
/* أحسن توزيع باليتات يعلّي سعر التعادل للخام: برمجة كسرية خطية (Dinkelbach + سيمبلكس)
   أكبر (Σ nᵢtᵢaᵢ − مصروفات الشحنة) ÷ (k·Σ nᵢtᵢ) بشرط Σ nᵢ = السعة، nᵢ ≤ الحد الأقصى، وزن المقاس ≤ نسبته من الفرز */
function optimize(C,items){const X=items.map(it=>item(C,it));const idx=X.map((x,i)=>x.ok?i:-1).filter(i=>i>=0);
 if(!idx.length||!(C.cap>0))return {status:'empty'};
 const A=[],b=[];A.push(idx.map(()=>1));b.push(C.cap);
 idx.forEach((i,j)=>{if(isSet(items[i].max)){const r=idx.map(()=>0);r[j]=1;A.push(r);b.push(Math.max(0,+items[i].max))}});
 const groups={};idx.forEach((i,j)=>{const it=items[i];if(isSet(it.share)){const g=norm(it.v)+'|'+String(it.sz||'');(groups[g]=groups[g]||{s:+it.share/100,js:[]}).js.push(j)}});
 Object.values(groups).forEach(g=>{A.push(idx.map((i,j)=>X[i].tPal*((g.js.indexOf(j)>=0?1:0)-g.s)));b.push(0)});
 let lam=0,x=null;const tP=idx.map(i=>X[i].tPal),aa=idx.map(i=>X[i].a+discTon(items[i],C.cap*X[i].tPal));   // الخصم ج/طن تقريبي للتوزيع، والرقم النهائي Rint من planBE بالظبط
 for(let it=0;it<60;it++){const cc=idx.map((i,j)=>tP[j]*(aa[j]-C.k*lam));const M=2*Math.max(1,...cc.map(Math.abs))+1;
  const res=simplex(cc.map(v=>v+M),A,b);if(res.status!=='ok')return {status:res.status};x=res.x;
  const T=x.reduce((s,v,j)=>s+v*tP[j],0);if(!(T>0))return {status:'empty'};
  const Nn=x.reduce((s,v,j)=>s+v*tP[j]*aa[j],0)-C.sharedE,Dd=C.k*T,F=Nn-lam*Dd,nl=Nn/Dd;
  if(Math.abs(F)<1e-7*Math.max(1,Math.abs(Nn))||Math.abs(nl-lam)<1e-9){lam=nl;break}lam=nl}
 const filled=x.reduce((s,v)=>s+v,0);const n=new Array(items.length).fill(0);idx.forEach((i,j)=>n[i]=x[j]);
 const ni=n.map(v=>Math.floor(v+1e-6));let left=Math.round(filled)-ni.reduce((s,v)=>s+v,0);
 const order=idx.slice().sort((p,q)=>(n[q]-ni[q])-(n[p]-ni[p])||X[q].a-X[p].a);
 for(const i of order){if(left<=0)break;if(n[i]-ni[i]>1e-6&&(!isSet(items[i].max)||ni[i]+1<=+items[i].max)){ni[i]++;left--}}
 return {status:'ok',n,ni,R:lam,Rint:planBE(C,items,ni).R,filled,full:filled>=C.cap-1e-6}}
function sensitivity(safi,costs,dec,mode,items,n){const C0=ctx(safi,costs,dec,mode);const base=planBE(C0,items,n).R;
 const cases=[['سعر الدولار −1 ج',{egp:C0.E-1}],['سعر الدولار +1 ج',{egp:C0.E+1}],['سعر البيع −1 ريال للكرتونة',{pAdd:-1}],['سعر البيع +1 ريال للكرتونة',{pAdd:1}],
  ['النولون +10%',{frMul:1.1}],['النولون −10%',{frMul:0.9}],['الفرزة +5 نقط',{cull:C0.cull+0.05}],['الفرزة −5 نقط',{cull:Math.max(0,C0.cull-0.05)}],['العمولة +1 نقطة',{comm:C0.comm+0.01}]];
 return {base,rows:cases.map(c=>{const R=planBE(ctx(safi,costs,dec,mode,c[1]),items,n).R;return {n:c[0],R,d:R==null||base==null?null:R-base}})}}
/* الاستيراد مرة واحدة من برنامج التكاليف القديم (موقع تاني): JSON التصدير أو نص «COSTS1:» */
function parseCostsImport(txt){const s=String(txt||'').trim();const m=s.match(/COSTS1:([A-Za-z0-9+/=_-]+)/);let o=null;
 try{if(m){const b=m[1].replace(/-/g,'+').replace(/_/g,'/');const bin=typeof atob==='function'?atob(b):Buffer.from(b,'base64').toString('binary');o=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,ch=>ch.charCodeAt(0))))}else o=JSON.parse(s)}catch(e){return null}
 if(o&&o.app&&o.app!=='citrus-costs')return null;if(o&&o.S)o=o.S;if(!o||typeof o!=='object'||!Array.isArray(o.pk)||!Array.isArray(o.sup))return null;return costsFrom(o)}
return {VER:'2.9.13',usePkg,useSup,useDisc,discFor,discTon,contOf,sharedFor,rawOfIt,SM_DEF,smState,smOf,MODES,KEYS,COSTS_DEF,DEC_DEF,ASSUME,unwrap,costsFrom,decFrom,ctx,item,planBE,itemBE,priceForRaw,planN,twoWay,scenario,simplex,optimize,sensitivity,washOf,pkW,parseCostsImport,norm}});
