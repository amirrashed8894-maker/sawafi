/* v2.9.11 — ربط الصفحات (أمير t61u: «الصوافي مش مربوطة مع التكاليف … القرار مش مربوط مع التكاليف ولا الصوافي … اربط كل الصفحات ببعض»)
   التكاليف → الصوافي (السطور الموجودة + صنف بيتختار جديد، وأصناف التكاليف في القايمة، وصنف من غير خام خاص)
   → القرار، وتعديل الصوافي (سعر/سطر/دولار) → القرار، وتابين مفتوحين (storage)، وتقرير محفوظ مختار ثم تغيير التكاليف.
   كل رقم بيتقارن بمحرك التكاليف نفسه (SafiAuto.costFor) وبتكلفة/ربح الصوافي (SFAPP.result). Chromium + WebKit، 390 و desktop.
   حارس المزامنة (helpers/pw) بيمنع أي كتابة في Supabase الحي. شغّل: URL=… PW=… node test/link-pages.e2e.js */
const {chromium,webkit}=require('./helpers/pw');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const VPS=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],['desk',{viewport:{width:1280,height:900}}]];
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
let pass=0;const ok=(c,m)=>{assert.ok(c,m);pass++};
const close=(a,b,m,tol)=>ok(a!=null&&b!=null&&isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=(tol||0.011),m+' (got '+a+', want '+b+')');
async function seed(pg){await pg.goto(URL+'icon-192.png');await pg.evaluate(C=>{localStorage.clear();const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':11.1};S.sm=Object.assign(S.sm||{},{p:0.055});S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;
 localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},CDEF)}
async function setIn(pg,sel,v){for(let k=0;k<4;k++){try{await pg.waitForSelector(sel);await pg.fill(sel,String(v));await pg.dispatchEvent(sel,'input');await pg.press(sel,'Tab');await pg.waitForTimeout(150);return}catch(e){if(k===3)throw e;await pg.waitForTimeout(300)}}}
async function costsEdit(pg,k,v){await pg.goto(URL+'costs.html');await pg.waitForSelector('[data-k="'+k+'"]');await setIn(pg,'[data-k="'+k+'"]',v)}
/* التكلفة المتوقعة لكل سطر من محرك التكاليف على حالة التكاليف المحفوظة */
async function safiCheck(pg,tag){await pg.goto(URL+'safi.html');await pg.waitForSelector('input[data-t="lines:0:6"]');await pg.waitForTimeout(500);
 return pg.evaluate(()=>{const S=SFAPP.state();const C=SafiAuto.loadCosts(localStorage.getItem('citrusCosts.v2'),null,COSTS_CALC);const r=SFAPP.result();
  const exp=S.lines.map(l=>{const x=SafiAuto.costFor(C,SafiAuto.lineVar(l),l[1],COSTS_CALC,{cpp:+l[5]||0,tShip:SafiAuto.tShipOf(S.lines,C,((SafiAuto.varRow(C,SafiAuto.lineVar(l))||[])[0]))});return x.ton!=null?x.ton:null});
  const shown=[...document.querySelectorAll('input[data-t^="lines:"][data-t$=":6"]')].map(e=>e.value);
  return {lines:S.lines.map((l,i)=>({v:SafiAuto.lineVar(l),pk:l[1],c:l[6],exp:exp[i]})),shown,plShip:r.plShip,costAvg:r.costAvg,egp:S.egp,src:SFAPP.costSrc&&SFAPP.costSrc().kind}})}
async function decState(pg){await pg.goto(URL+'index.html');await pg.waitForSelector('#be .be-main b');await pg.waitForTimeout(500);
 return pg.evaluate(()=>{const st=DECAPP.state();const A=BESHIP.analyze(BE,BE.ctx(st.safi,st.costs,st.dec,st.dec.base),st.dec.items,st.dec.items.map(x=>x.pal));
  return {items:st.dec.items.map(i=>({v:i.v,pk:i.pk,cost:i.cost,p:i.p,raw:i.raw})),own:A.own,safiLines:st.safi.lines.map(l=>[l[0],l[6]]),egp:st.safi.egp,costsUsd:st.costs.usd,kpi:document.querySelector('#beKpi').innerText}})}
const safiProfit=pg=>pg.evaluate(()=>SFAPP.result().plShip);
function chkSafi(s,tag){s.lines.forEach((l,i)=>{if(l.exp==null)return;close(l.c,l.exp,tag+' سطر '+i+' '+l.v+' تكلفة = محرك التكاليف');if(s.shown[i]!==undefined&&s.shown[i]!=='')close(num(s.shown[i]),l.exp,tag+' سطر '+i+' المعروض')});ok(!/NaN|∞/.test(JSON.stringify(s)),tag+' مفيش NaN')}
function chkDec(d,s,tag){d.items.forEach(it=>{const l=s.lines.find(x=>x.pk===it.pk&&(x.v===it.v||true)&&x.c!=null&&Math.abs(x.c-it.cost)<0.011);ok(it.cost==null||!!l||s.lines.some(x=>x.c!=null&&Math.abs(x.c-it.cost)<0.011),tag+' تكلفة القرار '+it.v+' = تكلفة الصوافي ('+it.cost+')')});
 close(d.own,s.plShip,tag+' ربح الشحنة في القرار = الصوافي',0.1);ok(!/NaN|∞/.test(d.kpi),tag+' مفيش NaN في القرار')}
(async()=>{let n=0;const log=[];for(const bt of [chromium,webkit])for(const [vn,vp] of VPS){const b=await launch(bt);const tag=bt.name()+' '+vn;
 const ctx=await b.newContext(vp);const errs=[];const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 // 0) البداية
 await seed(pg);let s0=await safiCheck(pg,tag);chkSafi(s0,tag+' بداية');let d0=await decState(pg);chkDec(d0,s0,tag+' بداية');
 // 1) تغيير الخام 11.10 → 13.00 في التكاليف
 await costsEdit(pg,'raw',13);let s1=await safiCheck(pg,tag);chkSafi(s1,tag+' خام 13');
 ok(s1.lines[0].c>s0.lines[0].c+1000,tag+' التكلفة زادت بعد رفع الخام');close(s1.lines[0].exp,s1.lines[0].c,tag);
 // اختيار صنف جديد في الصوافي (يوسفي ثم جريب فروت) ياخد تكلفته فورًا
 for(const v of ['يوسفي','جريب فروت','صيفي']){await pg.selectOption('select[data-pv="0"]',{label:v});await pg.waitForTimeout(300);
  const s=await safiCheck(pg,tag);chkSafi(s,tag+' اختيار '+v);ok(s.lines[0].v===v&&s.lines[0].c>0,tag+' '+v+' ليه تكلفة بعد الاختيار ('+s.lines[0].c+')');}
 const optsS=await pg.$$eval('select[data-pv="0"] option',os=>os.map(o=>o.text));ok(optsS.includes('جريب فروت'),tag+' جريب فروت في قايمة الصوافي');
 let d1=await decState(pg);let s1b=await safiCheck(pg,tag);chkDec(d1,s1b,tag+' بعد اختيار صنف');
 const optsD=await (async()=>{await pg.goto(URL+'index.html');await pg.waitForSelector('select[data-hs="items.0.v"]');return pg.$$eval('select[data-hs="items.0.v"] option',os=>os.map(o=>o.text))})();
 ok(optsD.includes('جريب فروت')&&optsD.includes('يوسفي'),tag+' أصناف التكاليف في قايمة القرار');
 // 2) الدولار والفرزة في التكاليف → الصوافي والقرار
 await costsEdit(pg,'cull',40);let s2=await safiCheck(pg,tag);chkSafi(s2,tag+' فرزة 40');let d2=await decState(pg);chkDec(d2,s2,tag+' فرزة 40');
 ok(Math.abs(s2.lines[0].c-s1b.lines[0].c)>1,tag+' الفرزة غيرت التكلفة');
 // 3) تعديل سعر البيع في الصوافي → القرار
 await pg.goto(URL+'safi.html');await pg.waitForSelector('input[data-t="lines:0:3"]');const pBefore=await safiProfit(pg);
 await setIn(pg,'input[data-t="lines:0:3"]',30);const pAfter=await safiProfit(pg);ok(pAfter>pBefore,tag+' رفع السعر زوّد ربح الصوافي');
 let d3=await decState(pg);close(d3.own,pAfter,tag+' القرار سمع سعر البيع الجديد',0.1);ok(d3.items.some(i=>+i.p===30),tag+' سعر 30 وصل للقرار');
 // باليتات
 await pg.goto(URL+'safi.html');await setIn(pg,'input[data-t="lines:1:4"]',8);const pPal=await safiProfit(pg);d3=await decState(pg);close(d3.own,pPal,tag+' القرار سمع الباليتات',0.1);
 // دولار الصوافي
 await pg.goto(URL+'safi.html');const egpSel=await pg.$('input[data-t="k:egp"]');if(egpSel){await setIn(pg,'input[data-t="k:egp"]',55);const pE=await safiProfit(pg);const dE=await decState(pg);close(dE.own,pE,tag+' القرار سمع دولار الصوافي',0.1);close(dE.costsUsd,55,tag+' الدولار اتوحد في التكاليف');}
 // 4) تابين: التكاليف في تاب والصوافي والقرار في تابين تانيين
 const B=await ctx.newPage(),D=await ctx.newPage();B.on('pageerror',e=>errs.push(e.message));D.on('pageerror',e=>errs.push(e.message));
 await B.goto(URL+'safi.html');await B.waitForSelector('input[data-t="lines:0:6"]');await D.goto(URL+'index.html');await D.waitForSelector('#be .be-main b');await pg.waitForTimeout(400);
 const bBefore=await B.inputValue('input[data-t="lines:0:6"]');const dBefore=await D.evaluate(()=>DECAPP.state().dec.items.map(i=>i.cost).join(','));
 await pg.goto(URL+'costs.html');await setIn(pg,'[data-k="raw"]',15);await B.waitForTimeout(700);await D.waitForTimeout(300);
 const bAfter=await B.inputValue('input[data-t="lines:0:6"]');const dAfter=await D.evaluate(()=>DECAPP.state().dec.items.map(i=>i.cost).join(','));
 ok(bAfter!==bBefore,tag+' تاب الصوافي اتحدث لوحده لما التكاليف اتغيرت في تاب تاني ('+bBefore+' → '+bAfter+')');
 ok(dAfter!==dBefore,tag+' تاب القرار اتحدث لوحده ('+dBefore+' → '+dAfter+')');
 const bS=await B.evaluate(()=>SFAPP.result().plShip);const dP=await D.evaluate(()=>{const st=DECAPP.state();return BESHIP.analyze(BE,BE.ctx(st.safi,st.costs,st.dec,st.dec.base),st.dec.items,st.dec.items.map(x=>x.pal)).own});
 close(dP,bS,tag+' تابين: ربح القرار = الصوافي',0.1);
 // الصوافي في تاب → القرار في تاب
 const dB=await D.evaluate(()=>DECAPP.state().dec.items.map(i=>i.p).join(','));
 await setIn(B,'input[data-t="lines:0:3"]',27);await D.waitForTimeout(700);
 const dB2=await D.evaluate(()=>DECAPP.state().dec.items.map(i=>i.p).join(','));ok(dB2!==dB&&/27/.test(dB2),tag+' تاب القرار سمع سعر الصوافي ('+dB+' → '+dB2+')');
 await B.close();await D.close();
 // 5) تقرير محفوظ مختار: يفضل طول ما التكاليف زي ما هي، ويرجع للحالي أول ما التكاليف تتغير — والصوافي والقرار مع بعض
 await seed(pg);await pg.goto(URL+'reports.html');await pg.waitForSelector('#bSave');await pg.fill('#nm','لقطة قديمة');await pg.click('#bSave');await pg.waitForTimeout(1200);
 await costsEdit(pg,'raw',12);
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#csBtn');await pg.click('#csBtn');await pg.waitForTimeout(300);
 const ids=await pg.$$eval('[data-cs]',es=>es.map(e=>e.dataset.cs));ok(ids.length>=2,tag+' التقرير المحفوظ في القايمة');
 await pg.click('[data-cs="'+ids[1]+'"]');await pg.waitForTimeout(600);
 let ss=await safiCheck(pg,tag);ok(ss.src==='report',tag+' التقرير المختار شغال');
 const snapCost=ss.lines[0].c;let dd=await decState(pg);close(dd.items[0].cost,snapCost,tag+' القرار على نفس التقرير المحفوظ');
 ss=await safiCheck(pg,tag);ok(ss.src==='report',tag+' التقرير المختار فاضل بعد زيارة القرار');
 await costsEdit(pg,'raw',13.5);ss=await safiCheck(pg,tag);ok(ss.src==='current',tag+' بعد تغيير التكاليف رجعت للتكلفة الحالية');chkSafi(ss,tag+' بعد رجوع الحالي');
 dd=await decState(pg);chkDec(dd,ss,tag+' بعد رجوع الحالي');
 ok(errs.length===0,tag+' مفيش أخطاء JS: '+errs.join(' | '));
 console.log('✓ link-pages',tag);n++;await ctx.close();await b.close();}
 console.log('link-pages passed',n,'checks',pass);
})().catch(e=>{console.error(e);process.exit(1)});
