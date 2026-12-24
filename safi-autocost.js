/* الصوافي v2.4.0 — «تكلفة الطن هنا» بتتسجل تلقائي من قسم التكاليف حسب الصنف والعبوة، وتفضل قابلة للتعديل (طلب أمير 27/11/2026).
   المصدر: نفس بيانات قسم التكاليف (citrusCosts.v2) ونفس كود الحساب حرفيًا (costs-calc.js = costs-core.js جوه دالة مقفولة)،
   فالرقم = «تكلفة الطن الصافي ظهر الحاوية» اللي بتظهر في التكاليف لنفس الصنف والعبوة (ج/طن صافي — نفس أساس «ربح/خسارة للطن» في الصوافي).
   - الصنف: بيتطابق مع جدول الغسيل في التكاليف بنفس قاعدة القرار (BE.washOf) — مثلاً «أبو سرة» = «برتقال أبوسرة تلوين»، «كلمنتينا» = «يوسفي».
   - سعر الخام: الصنف المختار في التكاليف = سعر الخام المكتوب هناك؛ أي صنف تاني = آخر سعر خام اتكتب له في التكاليف (rawBy). لو الصنف عمره ما اتحسب هناك = مفيش تلقائي.
   - العبوة: من جدول عبوات التكاليف بالاسم. لو العبوة داخلة في خلطة الصنف المختار هناك، الرقم = سطرها في «تكلفة كل عبوة في الخلطة»، وإلا = «مقارنة العبوات».
   سطر البيع: l[6] = التكلفة (زي ما هي، كل الحسابات والتقارير بتقراها)، l[8] = {a:1} تلقائي أو {m:مفتاح} يدوي للصنف|العبوة اللي اتكتبت لهم.
   التعديل باليد بيكسب ويتحفظ؛ لو الصنف أو العبوة اتغيروا والتلقائي موجود يرجع تلقائي؛ «↺ تلقائي» أو مسح الخانة بيرجّعه تلقائي. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.SafiAuto=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clone=o=>JSON.parse(JSON.stringify(o));
const num=x=>{const v=+x;return isFinite(v)?v:0};
function norm(s){return String(s==null?'':s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,'')}
/* تحميل بيانات التكاليف بنفس طريقة costs-app.js (_ld + نفس التحويلات + ensureCostsCatalog). null = التكاليف عمرها ما اتحفظت على الجهاز. */
function loadCosts(rawV2,rawOld,CC){let o=null;try{if(rawV2){const p=JSON.parse(rawV2);o=p&&p.S?p.S:p}else if(rawOld)o=JSON.parse(rawOld)}catch(e){o=null}
 /* v2.9.5: جهاز جديد (التكاليف عمرها ما اتحفظت) = الأرقام الأصلية للتكاليف (زي القرار BE.costsFrom(null)) — عشان الصوافي والقرار نفس الرقم من أول مرة */
 if(!o||typeof o!=='object')o={};const d=clone(CC.DEF);
 for(const k in d){if(o[k]!==undefined&&o[k]!==null&&(Array.isArray(d[k])===Array.isArray(o[k])))d[k]=o[k]}for(const k in o)if(!(k in d))d[k]=o[k];
 if(d.sar==null)d.sar=3.7567;if(d.var&&d.var.some(v=>v[0]=='برتقال'))d.var=d.var.flatMap(v=>v[0]=='برتقال'?[['برتقال أبوسرة',v[1]],['برتقال بلدي',v[1]],['برتقال صيفي',v[1]]]:[v]);if(d.variety=='برتقال')d.variety='برتقال أبوسرة';
 if(typeof CC.ensureCostsCatalog==='function')CC.ensureCostsCatalog(d);return d}
/* صف جدول الغسيل للصنف — نفس قاعدة BE.washOf في be-core.js بالظبط (test/safi-autocost.test.js بيطابقهم) */
function varRow(C,v){const n=norm(v),W=C.var||[];const hit=t=>W.find(w=>norm(w[0]).indexOf(norm(t))>=0);
 return W.find(x=>norm(x[0])===n)||(/سره/.test(n)?hit('ابوسره'):/صيفي/.test(n)?hit('صيفي'):/بلدي/.test(n)?hit('بلدي'):/ليمون/.test(n)?hit('ليمون'):/جريب/.test(n)?hit('جريب'):/(يوسفي|افندي|كلمنتين|فريمونت|موركيت)/.test(n)?hit('يوسفي'):null)||W.find(x=>n&&norm(x[0]).indexOf(n)>=0)||null}
function pkIdx(C,name){const P=C.pk||[];let i=P.findIndex(x=>x&&x[0]===name);if(i<0)i=P.findIndex(x=>x&&norm(x[0])===norm(name));return i}
function rawOf(C,name){if(name===C.variety)return isFinite(+C.raw)?+C.raw:null;const m=C.rawBy;if(m&&typeof m==='object'&&m[name]!=null&&m[name]!==''&&isFinite(+m[name])&&+m[name]>=0)return +m[name];
 /* v2.9.11 (أمير t61u «اعمل التكلفة لصنف يسمع في صفحة الصوافي عند اختيار الصنف مباشرة»): صنف في جدول التكاليف لسه ما اتكتبش له خام لوحده = خام التكاليف المكتوب دلوقتي، زي ما صفحة التكاليف نفسها بتعرضه لما تختاره (قبل كده: مفيش تكلفة) */
 return isFinite(+C.raw)&&C.raw!==''&&C.raw!=null&&+C.raw>=0?+C.raw:null}
/* تكلفة الطن ج لصنف + عبوة من بيانات التكاليف، أو {miss: السبب} */
function costFor(C,v,pack,CC,opt){if(!C)return {miss:'costs'};if(!String(v||'').trim())return {miss:'var'};
 const vr=varRow(C,v);if(!vr)return {miss:'var'};const name=vr[0],raw=rawOf(C,name);if(raw==null)return {miss:'raw',var:name};
 const i=pkIdx(C,pack);if(i<0||!(+C.pk[i][2]>0))return {miss:'pk',var:name};
 const s=clone(C);s.variety=name;s.raw=raw;
 /* v2.9.5: صافي الحاوية = باليتات × كرتون/باليت × وزن — لو العبوة مالهاش كرتون/باليت في التكاليف ناخد كراتين الباليت من سطر الصوافي (رقمه هو، مش تخمين) */
 if(!(+s.pk[i][3]>0)&&opt&&+opt.cpp>0)s.pk[i][3]=+opt.cpp;
 if(typeof CC.smOf==='function'){const x=CC.smOf(s);if(x.over)return {miss:'sm',var:name}}
 let ton=null,src='cmp',baseR=null;
 const run=CC.calcCost||CC.calcMix||CC.calcX||CC.calc;
 if(name===C.variety&&typeof CC.mixList==='function'){const m=CC.mixList(C);if(m&&m.some(r=>r.i===i)){const r=run(s);const row=r.mix&&r.mix.rows.find(x=>x.i===i);if(row){ton=row.ton;src='mix';baseR=r}}}
 if(ton==null){s.pkg=i;s.mix=null;baseR=run(s);ton=baseR.ton}
 if(baseR&&baseR.netMiss===true)return {miss:'cpp',var:name};
 if(!isFinite(ton)||!(ton>0))return {miss:'calc',var:name};
 const ton0=ton;let disc=null;
 if(CC&&typeof CC.discApplied==='function'){
  const tShip=opt&&opt.tShip!=null&&isFinite(+opt.tShip)?+opt.tShip:null;
  /* v2.9.9 (أمير): الخصم الإجمالي يتوزع على صافي حاوية صفحة التكاليف (زي القرار)، مش صافي حاوية العبوة لوحدها */
  const sPage=clone(C);sPage.variety=name;sPage.raw=raw;
  if(tShip!=null&&tShip>0){disc=CC.discApplied(sPage,name,tShip);if(disc&&disc.on)ton=ton0-disc.perTonUsed}
  else if(typeof CC.discTotal==='function'){const rPage=(CC.calcCost||CC.calcMix||CC.calcX||CC.calc)(sPage);disc=CC.discTotal(sPage,rPage);if(disc&&disc.on)ton=ton0-disc.perTon}
 }
 return {ton:Math.round(ton*100)/100,exact:ton,ton0:ton0,disc:disc,var:name,raw,pk:C.pk[i][0],src,cur:name===C.variety}}
function lineVar(l){const m=l&&l[7];if(m&&typeof m==='object'&&m.v!=null)return String(m.v);return String(l&&l[0]||'').replace(/\s*مقاس\s*\S*\s*$/,'').trim()}
function lineKey(l){return norm(lineVar(l))+'|'+String(l&&l[1]||'')}
function hasCost(l){return l&&l[6]!=null&&l[6]!==''}
function isAuto(l){return !!(l&&l[8]&&typeof l[8]==='object'&&l[8].a)}
/* يطبّق التلقائي على كل السطور. get(l) = costFor للسطر. يرجّع true لو حاجة اتغيرت (عشان الحفظ). */
/* v2.9.5 (أمير t35u «الصوافي تاخد من نفس التكاليف»): كل السطور تلقائي دايمًا — مفيش تكلفة يدوي. لو التلقائي مش متاح التكلفة فاضية والسطر بيقول ناقص إيه في التكاليف. */
function apply(lines,get){let ch=false;(lines||[]).forEach(l=>{if(!Array.isArray(l))return;
 if(!isAuto(l)){l[8]={a:1};ch=true}
 const info=get(l)||{miss:'x'},v=info.ton!=null?info.ton:null;if(l[6]!==v){l[6]=v;ch=true}});
 return ch}
function tShipOf(lines,C,name){let t=0;(lines||[]).forEach(function(l){if(!Array.isArray(l))return;const vr=varRow(C,lineVar(l));if(!vr||vr[0]!==name)return;const i=pkIdx(C,l[1]);if(i<0||!(+C.pk[i][2]>0))return;t+=((+l[4]||0)*(+l[5]||0)*(+C.pk[i][2]))/1000});return t}
function applyAuto(lines,C,CC){if(!C||!CC)return false;const cache={};
 const get=l=>{const vr=varRow(C,lineVar(l)),name=vr?vr[0]:null;if(name&&!(name in cache))cache[name]=tShipOf(lines,C,name);return costFor(C,lineVar(l),l[1],CC,{tShip:name?cache[name]:0,cpp:+l[5]||0})};
 return apply(lines,get)}
function setManual(l){l[8]={a:1}}   // v2.9.5: مفيش يدوي
function setAuto(l){l[8]={a:1}}
return {VER:'2.9.9',norm,loadCosts,varRow,pkIdx,rawOf,costFor,lineVar,lineKey,apply,tShipOf,applyAuto,setManual,setAuto,isAuto}});
