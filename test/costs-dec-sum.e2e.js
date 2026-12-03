/* v2.9.9 — ملخص القرار (معطيات ثم نتيجة) أعلى تقرير التكاليف، أرقامه من المحرّك، التقرير صفحة واحدة.
   شغّل: python3 -m http.server 8765 ثم node test/costs-dec-sum.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require('./helpers/pw');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const fmt=(x,d)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
function pdfMix(C){const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':11.1};S.sm=Object.assign(JSON.parse(JSON.stringify(S.sm||{})),{p:0.055});S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;S.nC=1;S.bank=0.4;S.date='2026-12-02';return S}
async function seed(pg,S){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(S=>{localStorage.clear();localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},S)}
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await seed(pg,pdfMix(CDEF));
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#bReport');
 await pg.evaluate(()=>CCAPP.setMode('full'));
 await pg.click('#bReport');
 await pg.waitForFunction(()=>document.querySelector('#decSum')&&document.querySelectorAll('#pages .page').length===1,{timeout:8000});
 const st=await pg.evaluate(()=>{
  const r=CCAPP.calc(),S=CCAPP.state(),box=document.querySelector('#decSum');
  const pages=document.querySelectorAll('#pages .page');
  const first=pages[0];
  const cs=box?getComputedStyle(box):null;
  const top=first?first.querySelector('.ph').getBoundingClientRect().bottom:0;
  const boxTop=box?box.getBoundingClientRect().top:0;
  const midTop=first&&first.querySelector('.repCols')?first.querySelector('.repCols').getBoundingClientRect().top:0;
  return {r,txt:box?box.innerText:'',html:box?box.innerHTML:'',cls:box?box.className:'',
   font:cs?parseFloat(cs.fontSize):0,pages:pages.length,inBoxInDec:box?box.querySelectorAll('.inBox').length:0,
   inSheets:first?['.in-sum','.in-sup','.in-pk'].every(s=>first.querySelector(s)):false,hasDet:/\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644/.test(first.innerText),
   hasHow:/\u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u062d\u0633\u0627\u0628/.test(first.innerText),
   hasMoj:/\u0627\u0644\u0645\u062c\u0645\u0644/.test(first.innerText),
   orderOk:boxTop>top&&midTop>boxTop,u:S.usd};
 });
 assert.strictEqual(st.pages,1,'dom pages '+st.pages);
 assert.ok(st.txt.includes('ملخص القرار'),st.txt.slice(0,80));
 assert.ok(st.txt.includes('المعطيات')&&st.txt.includes('النتيجة'),'parts');
 assert.ok(st.txt.includes('تكلفة الأصناف المختارة'),'result line');
 assert.ok(!/\binBox\b/.test(st.cls),'decBox must not use inBox');
 assert.strictEqual(st.inBoxInDec,0,'no inBox inside decSum');
 assert.ok(st.inSheets,'compact input tables still present');
 assert.ok(st.txt.includes('صافي الحاوية')&&st.txt.includes('سعر الخام')&&st.txt.includes('نسبة الفرزة'),'facts');
 assert.ok(st.txt.includes('التعبئة')||st.txt.includes('ج/طن'),'pack table');
 assert.ok(st.orderOk,'summary is under the header and above details');
 assert.ok(st.hasDet&&st.hasHow&&st.hasMoj,'full report keeps details/method/totals');
 const r=st.r,u=st.u,t=st.txt;
 assert.ok(t.includes(fmt(11.1)),'خام 11.10');
 assert.ok(t.includes(fmt(49,1)+'%')||t.includes('49.0%'),'فرزة 49%');
 assert.ok(t.includes(fmt(8)),'سعر الفرزة 8');
 assert.ok(t.includes(fmt(3.5,1)+'%')||t.includes('3.5%'),'هالك 3.5%');
 assert.ok(t.includes(fmt(53.5)),'دولار 53.50');
 assert.ok(t.includes(fmt(0.4,2)+'%')||t.includes('0.40%'),'رسوم 0.40%');
 assert.ok(/10/.test(t)&&/11/.test(t),'pallet counts');
 /* أرقام المحرّك حرفياً — التكلفة بعد الخصم قبل الرسوم، والدولار = ج÷سعر الدولار */
 assert.ok(Math.abs(r.ton-23050.85)<0.02,'engine ton '+r.ton);
 const open=r.mix.rows.find(x=>/أوبن|اوبن|توب/.test(x.name));
 const closed=r.mix.rows.find(x=>/مقفول/.test(x.name));
 assert.ok(open&&closed,'pack names '+r.mix.rows.map(x=>x.name).join(','));
 assert.ok(Math.abs(open.ton-23804.68)<0.02,'open ton '+open.ton);
 assert.ok(Math.abs(closed.ton-22427.85)<0.02,'closed ton '+closed.ton);
 assert.ok(t.includes(fmt(open.ton)),'open in box '+fmt(open.ton));
 assert.ok(t.includes(fmt(closed.ton)),'closed in box');
 assert.ok(t.includes(fmt(r.ton)),'weighted ton '+fmt(r.ton));
 assert.ok(t.includes('$'+fmt(r.ton/u)),'weighted usd $'+fmt(r.ton/u));
 assert.ok(t.includes(fmt(r.cont)),'container '+fmt(r.cont));
 assert.ok(t.includes('$'+fmt(r.cont/u)),'container usd');
 assert.ok(r.tonAll!=null&&t.includes(fmt(r.tonAll)),'all-in '+fmt(r.tonAll));
 assert.ok(Math.abs(r.tonAll-23143.06)<0.02,'engine all-in '+r.tonAll);

 /* لا عنصر يعدّي الفوتر أو قاع الصفحة — على الشاشة وفي الطباعة */
 const measureFit=()=>pg.evaluate(()=>{
   if(typeof CCAPP.shrink==='function')CCAPP.shrink(document.querySelector('#pages'));
   const pc=document.querySelector('#pages .pc');const m=/scale\(([^)]+)\)/.exec((pc&&pc.style.transform)||'');
   return {bad:CCAPP.reportFit(document.querySelector('#pages')),scale:m?+m[1]:1};
 });
 const screenFit=await measureFit();
 assert.deepStrictEqual(screenFit.bad,[],'screen overflow '+JSON.stringify(screenFit.bad));
 await pg.emulateMedia({media:'print'});
 const printFit=await measureFit();
 await pg.emulateMedia({media:'screen'});
 assert.deepStrictEqual(printFit.bad,[],'print overflow '+JSON.stringify(printFit.bad)+' scale '+printFit.scale);
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));
 await b.close();console.log('✓ costs-dec-sum',bt.name(),'ton',fmt(r.ton),'usd',fmt(r.ton/u),'all-in',fmt(r.tonAll))}
 console.log('costs-dec-sum passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
