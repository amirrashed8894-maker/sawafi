/* v2.8.2 — تقرير التكاليف: مربع ملخص المدخلات أسفل اليسار، أرقامه = المدخلات الحالية (صنف واحد + خلطة، كامل + مجمل).
   شغّل: python3 -m http.server 8765 ثم node test/costs-report-inputs.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
async function seed(pg,extra){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(({C,extra})=>{
  const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.raw=11.75;S.variety='برتقال أبوسرة تلوين';S.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};S.cull=0.25;S.cullP=5;S.loss=0.005;S.pw=0.005;S.net=24000;S.pkg=0;S.date='2026-11-28';
  if(extra)Object.assign(S,extra);
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
},{C:CDEF,extra:extra||null})}
function expectFrom(S,r){return {
  raw:S.raw, loss:S.loss, cull:S.cull, cullP:S.cullP, net:S.net, pw:S.pw,
  pkg:r.pkgName, pkgW:r.pkgW, sup:r.supT, wash:r.wash, variety:S.variety
}}
async function checkBox(pg,pagesWanted){
  const n=await pg.$$eval('#pages .page',L=>L.length);assert.strictEqual(n,pagesWanted,'pages '+n);
  const boxes=await pg.$$eval('#pages .page .inBox',L=>L.map(e=>({txt:e.innerText,left:e.getBoundingClientRect().left,pageLeft:e.closest('.page').getBoundingClientRect().left,pageWidth:e.closest('.page').getBoundingClientRect().width,bottom:e.getBoundingClientRect().bottom,pageBottom:e.closest('.page').getBoundingClientRect().bottom})));
  assert.strictEqual(boxes.length,n,'box on every page');
  const st=await pg.evaluate(()=>{const S=CCAPP.state(),r=CCAPP.calc();return {S,r,box:CCAPP.inputsBox(r)}});
  const S=st.S,r=st.r,fmt=(x,d)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
  boxes.forEach((b,i)=>{
    assert.match(b.txt,/ملخص المدخلات/);
    assert.ok(b.txt.includes(fmt(S.raw)),'خام '+S.raw+' in p'+(i+1)+' '+b.txt);
    assert.ok(b.txt.includes(fmt(S.loss*100,1)+'%'),'هالك');
    assert.ok(b.txt.includes(fmt(S.cull*100,1)+'%'),'فرزة');
    assert.ok(b.txt.includes(fmt(S.cullP)),'سعر الفرزة');
    assert.ok(b.txt.includes(fmt(S.net,0)),'صافي');
    assert.ok(b.txt.includes(fmt(r.supT)),'مستلزمات');
    assert.ok(b.txt.includes(S.variety)||b.txt.includes('سعر الخام'),'صنف');
    /* في إحداثيات الصفحة (بعد أي scale للمعاينة): الصندوق في النصف الأيسر وأسفل الصفحة */
    const mid=b.pageLeft+b.pageWidth/2;assert.ok(b.left<mid,'box on physical left p'+(i+1)+' '+b.left+' mid '+mid);
    assert.ok(b.bottom<=b.pageBottom+1&&(b.pageBottom-b.bottom)<b.pageWidth*0.25,'box near bottom');
  });
  return {S,r,txt:boxes[0].txt}
}
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 /* 1) صنف واحد — التقرير الكامل (صفحتين) والمجمل (صفحة) */
 await seed(pg);await pg.goto(URL+'costs.html');await pg.waitForSelector('#bReport');
 await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');await pg.waitForFunction(()=>document.querySelectorAll('#pages .page .inBox').length>=2,{timeout:8000});
 let a=await checkBox(pg,2);assert.match(a.txt,/كرتون مقفول/);assert.doesNotMatch(a.txt,/الخلطة/);
 await pg.selectOption('#rMode','m');await pg.waitForTimeout(200);await checkBox(pg,1);
 /* 2) تغيير مدخل: الخام والفرزة يظهروا في المربع */
 await pg.click('#rClose');await pg.fill('input[data-k="raw"]','12.5');await pg.fill('input[data-k="cull"]','20');await pg.locator('input[data-k="cull"]').blur();await pg.waitForTimeout(150);
 await pg.click('#bReport');await pg.waitForSelector('#pages .page .inBox');
 const b1=await pg.textContent('#pages .page .inBox');assert.ok(b1.includes('12.50'),'خام 12.50 '+b1);assert.ok(b1.includes('20.0%'),'فرزة 20 '+b1);
 /* 3) خلطة عبوات */
 await pg.click('#rClose');
 await pg.evaluate(()=>{const S=CCAPP.state();S.mix=CORE.defaultMix(S,[0,1]);S.pkg=0;CCAPP.render()});
 await pg.waitForTimeout(150);await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');await pg.waitForFunction(()=>document.querySelectorAll('#pages .page .inBox').length>=2,{timeout:8000});
 const c=await checkBox(pg,2);assert.match(c.txt,/الخلطة/);assert.match(c.txt,/باليت/);
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-report-inputs',bt.name())}
 console.log('costs-report-inputs passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
