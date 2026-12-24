/* v2.9.12 — اختبار شامل لنظام الكود الفريد غير المتكرر للتكاليف وربط الصفحات بالكود (التكاليف ↔ الصوافي ↔ القرار ↔ التقارير)
   شغّل: URL=http://127.0.0.1:8765/ PW=... SHOTS=/workspace/alola_cost_audit/v2912/previews node test/cost-code-link.e2e.js */
const {chromium,webkit}=require('./helpers/pw');
const assert=require('assert');
const fs=require('fs');
const URL=(process.env.URL||'http://127.0.0.1:8765/').replace(/\/$/,'')+'/';
const SHOTS=process.env.SHOTS||'';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const VPS=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],['desk',{viewport:{width:1280,height:900}}]];
const num=s=>parseFloat(String(s||'').replace(/[^\d.\-]/g,''));
let pass=0;
const ok=(c,m)=>{assert.ok(c,m);pass++};
const close=(a,b,m,tol)=>ok(a!=null&&b!=null&&isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=(tol!=null?tol:0.011),m+' (got='+a+', want='+b+')');

async function clearAll(pg){
 await pg.goto(URL+'icon-192.png');
 await pg.evaluate(async()=>{
  localStorage.clear();
  await new Promise(res=>{
   const req=indexedDB.deleteDatabase('sawafi-reports');
   req.onsuccess=req.onerror=req.onblocked=()=>res();
  });
  await new Promise(res=>{
   const req=indexedDB.deleteDatabase('sawafi-store');
   req.onsuccess=req.onerror=req.onblocked=()=>res();
  });
 });
}

async function seedCosts(pg,opts){
 await pg.goto(URL+'icon-192.png');
 await pg.evaluate(([C,o])=>{
  const S=JSON.parse(JSON.stringify(C));
  Object.assign(S,o);
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
 },[CDEF,opts]);
}

async function saveShot(pg,name,fullPage){
 if(!SHOTS)return;
 fs.mkdirSync(SHOTS,{recursive:true});
 const path=SHOTS+'/'+name;
 await pg.screenshot({path,type:'jpeg',quality:88,fullPage:!!fullPage});
}

(async()=>{
 for(const bt of [chromium,webkit])for(const [vn,vp] of VPS){
  const tag=bt.name()+' '+vn;
  const b=await launch(bt);
  const ctx=await b.newContext(vp);
  const errs=[];
  const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(e.message));
  pg.on('dialog',d=>d.accept());

  /* ===== 1) استكمال الأكواد للتقارير القديمة (Legacy Backfill) ===== */
  await clearAll(pg);
  await pg.evaluate(C=>{
   const mk=raw=>{const S=JSON.parse(JSON.stringify(C));S.variety='يوسفي';S.raw=raw;S.usd=50;return JSON.stringify({ver:2,t:1,S})};
   const rOld={id:'leg-old',name:'تقرير قديم أقدم',t:1000,u:1000,ver:'2.9.8',data:{'citrusCosts.v2':mk(10)},sum:{variety:'يوسفي',raw:10}};
   const rNew={id:'leg-new',name:'تقرير قديم أحدث',t:2000,u:2000,ver:'2.9.8',data:{'citrusCosts.v2':mk(12)},sum:{variety:'يوسفي',raw:12}};
   localStorage.setItem('sawafiReports.r.leg-old',JSON.stringify(rOld));
   localStorage.setItem('sawafiReports.r.leg-new',JSON.stringify(rNew));
  },CDEF);
  await pg.goto(URL+'reports.html');
  await pg.waitForSelector('.rp-item');
  await pg.waitForTimeout(400);
  const legCodes=await pg.evaluate(async()=>{
   const a=await REPORTS.all();
   return Object.fromEntries(a.map(r=>[r.id,r.code]));
  });
  ok(legCodes['leg-old']==='C-001',tag+' الأقدم خد C-001 ('+legCodes['leg-old']+')');
  ok(legCodes['leg-new']==='C-002',tag+' الأحدث خد C-002 ('+legCodes['leg-new']+')');

  /* ===== 2) حذف C-002 → الكود الجاي لازم يكون C-003 (لا يتكرر أبدًا) ===== */
  await pg.click('.rp-item[data-id="leg-new"] [data-a="del"]');
  await pg.waitForTimeout(400);
  const afterDel=await pg.evaluate(()=>localStorage.getItem('sawafi_cost_seq'));
  ok(Number(afterDel)>=2,tag+' العداد ما قلّش بعد الحذف ('+afterDel+')');

  /* ===== 3) إنشاء كود تكلفة جديد من صفحة التكاليف (عبوة واحدة: يوسفي خام 14، مقفول 15 ك) ===== */
  const pk15=CDEF.pk.findIndex(p=>p[0]==='كرتون مقفول 15 ك');
  const pkArr=JSON.parse(JSON.stringify(CDEF.pk));pkArr[pk15][3]=70;
  await seedCosts(pg,{
   usd:50,variety:'يوسفي',raw:14,cull:0.35,loss:0.035,cullP:7,
   rawBy:{'برتقال أبوسرة تلوين':11.1,'يوسفي':14},
   pk:pkArr,pkg:pk15,mix:null,nC:1,bank:0
  });
  await pg.goto(URL+'costs.html');
  await pg.waitForSelector('#bSaveCode');
  const costsTon1=await pg.evaluate(()=>Math.round(CCAPP.calc().ton*100)/100);
  await pg.fill('#ccName','يوسفي مقفول 15 ك');
  await pg.click('#bSaveCode');
  await pg.waitForSelector('#ccMsg');
  const c1=await pg.evaluate(()=>CCAPP.activeCostCode());
  ok(c1==='C-003',tag+' الكود بعد حذف C-002 بقى C-003 مش C-002 ('+c1+')');

  /* فحص تقرير التكاليف المطبوع: يظهر C-003 ويفضل صفحة A4 واحدة من غير تداخل */
  await pg.click('#bReport');
  await pg.waitForSelector('#rep:not([hidden]) .decBox');
  const repTxt=await pg.textContent('#pages');
  ok(repTxt.includes('C-003'),tag+' كود C-003 ظاهر في تقرير التكاليف');
  const fitBad=await pg.evaluate(()=>CCAPP.reportFit(document.querySelector('#pages')));
  ok(fitBad.length===0,tag+' تقرير التكاليف بدون تداخل ('+JSON.stringify(fitBad)+')');
  const pgCnt=await pg.$$eval('#pages .page',ps=>ps.length);
  ok(pgCnt===1,tag+' تقرير التكاليف صفحة واحدة ('+pgCnt+')');
  await pg.click('#rClose');

  /* ===== 4) إنشاء كود تكلفة تاني (خلطة: برتقال أبوسرة تلوين، أوبن توب 7 + مقفول 7، خام 11.10) ===== */
  await seedCosts(pg,{
   usd:53.5,variety:'برتقال أبوسرة تلوين',raw:11.1,cull:0.49,loss:0.035,cullP:8,
   rawBy:{'برتقال أبوسرة تلوين':11.1,'يوسفي':14},
   sm:Object.assign(JSON.parse(JSON.stringify(CDEF.sm||{})),{p:0.055}),
   mix:[{i:1,pal:10},{i:0,pal:11}],pkg:1,nC:1,bank:0
  });
  await pg.goto(URL+'costs.html');
  await pg.waitForSelector('#bSaveCode');
  const costsMix=await pg.evaluate(()=>{const r=CCAPP.calc();return {ton:Math.round(r.ton*100)/100,ot:Math.round(r.mix.rows.find(x=>x.i===1).ton*100)/100,cl:Math.round(r.mix.rows.find(x=>x.i===0).ton*100)/100}});
  await pg.fill('#ccName','خلطة أبوسرة 21 باليت');
  await pg.click('#bSaveCode');
  await pg.waitForSelector('#ccMsg');
  const c2=await pg.evaluate(()=>CCAPP.activeCostCode());
  ok(c2==='C-004',tag+' الكود التاني بقى C-004 ('+c2+')');

  if(bt===chromium&&vn==='desk'){
   await pg.evaluate(()=>{document.querySelector('#gOut').scrollIntoView({block:'start'})});
   await pg.waitForTimeout(250);
   await saveShot(pg,'costs_code.jpg',false);
  }

  /* ===== 5) الصوافي: اختيار كود C-003 (يوسفي) مع إن الصوافي كانت على أبو سرة → تسحب يوسفي و24,xxx بالقرش (0.00 فرق) من غير rawBy القديم ===== */
  await pg.goto(URL+'safi.html');
  await pg.waitForSelector('#costSrc:not([hidden]) #csBtn');
  await pg.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady());
  await pg.click('#csBtn');
  await pg.waitForSelector('#csDrop:not([hidden])');
  const optC3=await pg.evaluate(()=>{const it=SFAPP.costSrcItems().find(x=>x.code==='C-003');return it?it.id:null});
  ok(!!optC3,tag+' كود C-003 موجود في قايمة الصوافي');
  await pg.click('[data-cs="'+optC3+'"]');
  await pg.waitForFunction(id=>SFAPP.costSrc().id===id,optC3,{timeout:8000});
  await pg.waitForTimeout(300);

  const safiC3=await pg.evaluate(()=>({
   code:SFAPP.costSrc().code,
   egp:SFAPP.state().egp,
   line0:SFAPP.state().lines[0],
   badge:document.querySelector('[data-achost="0"]').innerText,
   active:document.querySelector('#csActive').innerText,
   plShip:SFAPP.result().plShip
  }));
  ok(safiC3.code==='C-003',tag+' الصوافي على C-003');
  close(safiC3.egp,50,tag+' دولار الصوافي اتسحب من C-003');
  ok(safiC3.line0[0]==='يوسفي'&&safiC3.line0[1]==='كرتون مقفول 15 ك',tag+' الصوافي سحبت الصنف والعبوة من C-003 ('+safiC3.line0[0]+' / '+safiC3.line0[1]+')');
  close(safiC3.line0[6],costsTon1,tag+' تكلفة الصوافي = تكلفة التكاليف لـ C-003 (0.00 فرق)',0);
  ok(safiC3.badge.includes('C-003'),tag+' شارة كود C-003 ظاهرة على السطر');
  ok(safiC3.active.includes('C-003'),tag+' شارة كود C-003 ظاهرة في الشريط النشط');

  if(bt===chromium&&vn==='desk'){
   await pg.evaluate(()=>scrollTo(0,0));
   await pg.waitForTimeout(250);
   await saveShot(pg,'safi_code.jpg',false);
  }

  /* ===== 6) القرار: يفتح يلاقي C-003 مربوط مع الصوافي، وبعدها نختار C-004 (خلطة) في القرار → يسحب الخلطة ويسمّع في الصوافي ===== */
  await pg.goto(URL+'index.html');
  await pg.waitForSelector('#costSrc:not([hidden]) #csBtn');
  await pg.waitForFunction(()=>window.DECAPP&&DECAPP.costSrcReady&&DECAPP.costSrcReady());
  await pg.waitForTimeout(300);

  const decC3=await pg.evaluate(()=>{
   const st=DECAPP.state();
   const A=BESHIP.analyze(BE,BE.ctx(st.safi,st.costs,st.dec,st.dec.base),st.dec.items,st.dec.items.map(x=>x.pal));
   return {code:DECAPP.costSrc().code,item0:st.dec.items[0],own:A.own,active:document.querySelector('#csActive').innerText};
  });
  ok(decC3.code==='C-003',tag+' القرار سحب نفس الكود C-003 من الصوافي');
  close(decC3.item0.cost,costsTon1,tag+' تكلفة القرار = التكاليف لـ C-003 (0.00 فرق)',0);
  close(decC3.own,safiC3.plShip,tag+' ربح الشحنة في القرار = الصوافي لـ C-003',0.1);
  ok(decC3.active.includes('C-003')&&decC3.active.includes('مربوط مع الصوافي'),tag+' شارة الربط ظاهرة في القرار');

  /* افتح تاب الصوافي بالتوازي، وغيّر الكود في القرار لـ C-004 → تاب الصوافي يسمّع تلقائيًا */
  const safiTab=await ctx.newPage();
  safiTab.on('pageerror',e=>errs.push(e.message));
  await safiTab.goto(URL+'safi.html');
  await safiTab.waitForSelector('#costSrc:not([hidden]) #csBtn');
  await safiTab.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady());

  await pg.click('#csBtn');
  await pg.waitForSelector('#csDrop:not([hidden])');
  const optC4=await pg.evaluate(()=>{const it=DECAPP.costSrcItems().find(x=>x.code==='C-004');return it?it.id:null});
  ok(!!optC4,tag+' كود C-004 موجود في قايمة القرار');
  await pg.click('[data-cs="'+optC4+'"]');
  await pg.waitForFunction(id=>DECAPP.costSrc().id===id,optC4,{timeout:8000});
  await pg.waitForTimeout(400);

  const decC4=await pg.evaluate(()=>({
   code:DECAPP.costSrc().code,
   items:DECAPP.state().dec.items.map(x=>({v:x.v,pk:x.pk,cost:x.cost})),
   egp:DECAPP.state().safi.egp
  }));
  ok(decC4.code==='C-004',tag+' القرار اتحول لـ C-004');
  close(decC4.egp,53.5,tag+' دولار C-004 اتسحب في القرار');
  ok(decC4.items.length===2,tag+' القرار سحب سطرين خلطة C-004');
  close(decC4.items[0].cost,costsMix.ot,tag+' القرار أوبن توب C-004 = التكاليف (0.00 فرق)',0);
  close(decC4.items[1].cost,costsMix.cl,tag+' القرار مقفول C-004 = التكاليف (0.00 فرق)',0);

  if(bt===chromium&&vn==='desk'){
   await pg.evaluate(()=>scrollTo(0,0));
   await pg.waitForTimeout(250);
   await saveShot(pg,'decision_code.jpg',false);
  }

  /* تحقق من تاب الصوافي المتوازي (storage event) */
  await safiTab.waitForFunction(id=>SFAPP.costSrc().id===id,optC4,{timeout:8000});
  await safiTab.waitForTimeout(300);
  const tabSafiC4=await safiTab.evaluate(()=>({code:SFAPP.costSrc().code,c0:SFAPP.state().lines[0][6],c1:SFAPP.state().lines[1][6]}));
  ok(tabSafiC4.code==='C-004',tag+' تاب الصوافي المتوازي اتحول لـ C-004 تلقائيًا');
  close(tabSafiC4.c0,costsMix.ot,tag+' تاب الصوافي سطر 0 = التكاليف (0.00 فرق)',0);
  close(tabSafiC4.c1,costsMix.cl,tag+' تاب الصوافي سطر 1 = التكاليف (0.00 فرق)',0);
  await safiTab.close();

  /* ===== 7) صفحة التقارير: عرض الأكواد + البحث بالكود + حفظ تقرير مربوط بـ C-004 ===== */
  await pg.goto(URL+'reports.html');
  await pg.waitForSelector('.rp-item');
  await pg.waitForTimeout(300);
  await pg.fill('#nm','قرار خلطة أبوسرة');
  await pg.click('#bSave');
  await pg.waitForTimeout(500);
  const repListTxt=await pg.textContent('#list');
  ok(repListTxt.includes('C-005')&&repListTxt.includes('مربوط بـ C-004'),tag+' التقرير الجديد خد C-005 ومربوط بـ C-004');

  if(bt===chromium&&vn==='desk'){
   await pg.evaluate(()=>scrollTo(0,0));
   await pg.waitForTimeout(250);
   await saveShot(pg,'reports_code.jpg',false);
  }

  /* البحث بالكود C-003 يظهر C-003 بس */
  await pg.fill('#q','C-003');
  await pg.waitForTimeout(200);
  const f3=await pg.$$eval('.rp-item',els=>els.map(e=>e.innerText));
  ok(f3.length===1&&f3[0].includes('C-003'),tag+' البحث بـ C-003 رجّع تقرير C-003 فقط');

  /* البحث بالكود C-004 يرجّع تقرير التكلفة C-004 والتقرير المربوط بيه C-005 مع بعض */
  await pg.fill('#q','C-004');
  await pg.waitForTimeout(200);
  const f4=await pg.$$eval('.rp-item',els=>els.map(e=>e.innerText));
  ok(f4.length===2,tag+' البحث بـ C-004 جمع تقرير التكلفة والتقرير المربوط بيه ('+f4.length+')');

  ok(errs.length===0,tag+' صفر أخطاء JS ('+errs.join('; ')+')');
  await b.close();
 }
 console.log('cost-code-link.e2e.js: PASS ('+pass+' checks across Chromium+WebKit phone+desktop)');
})().catch(e=>{console.error(e);process.exit(1)});
