/* v2.9.0 — خصم الخام في الصفحة والتقرير وتدفقه للصوافي/القرار. شغّل مع URL و PW. */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
async function seed(pg,extra){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(({C,extra})=>{
  const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.raw=11.75;S.variety='برتقال أبوسرة تلوين';S.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};S.cull=0.25;S.cullP=5;S.loss=0.005;S.net=24000;S.pkg=0;S.date='2026-11-29';
  if(extra)Object.assign(S,extra);
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
},{C:CDEF,extra:extra||null})}
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await seed(pg);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.match(await pg.textContent('#ver'),/v2\.9\.8/);
 const box=await pg.$('#advDisc');assert.ok(box,'قسم خصم الخام موجود');
 const open=await pg.$eval('#advDisc',e=>e.open);assert.strictEqual(open,false,'مطوي افتراضي');
 const before=num(await pg.textContent('#sum .egp'));
 /* ملء مثال أمير */
 await pg.click('#advDisc summary');
 await pg.waitForSelector('#discCard input[data-disc="val"]');
 await pg.click('[data-disctyp="kg"]');
 await pg.fill('input[data-disc="val"]','10');
 await pg.fill('input[data-disc="qty"]','6');
 await pg.fill('input[data-disc="n"]','1');
 await pg.locator('input[data-disc="qty"]').blur();
 await pg.waitForTimeout(200);
 const live=await pg.textContent('#discLive');
 assert.ok(/60,000/.test(live)||/60000/.test(live),'إجمالي 60,000 '+live);
 /* v2.9.5: ÷ صافي الحاوية المحسوب 22.638 طن (مش 24) */assert.ok(/2,650\.41/.test(live),'أثر 2,650.41 '+live);
 const after=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((before-after)-60000/22.638)<0.05,'قبل−بعد = 2650.41 '+before+' → '+after);
 assert.match(await pg.textContent('#sum'),/قبل الخصم/);
 /* التقرير */
 await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');
 await pg.waitForFunction(()=>document.querySelector('#pages .pagewrap:last-child .page .in-sum'),null,{timeout:8000});
 const discBox=await pg.$('#pages .pagewrap:last-child .page .in-disc');
 assert.ok(discBox,'مربع خصم الخام مستقل');
 const boxTxt=await discBox.textContent();
 assert.match(boxTxt,/خصم الخام/);assert.ok(/60,000|60000/.test(boxTxt),'تقرير إجمالي '+boxTxt);
 assert.ok(/2,650\.41/.test(boxTxt),'تقرير أثر '+boxTxt);
 const sumTxt=await pg.textContent('#pages .pagewrap:last-child .page .in-sum');
 assert.ok(!/أثر الخصم/.test(sumTxt),'الخصم متشافش جوه ملخص المدخلات');
 await pg.click('#rClose');
 /* الصوافي: تكلفة الطن التلقائية قلت 2500 (شحنة صغيرة تأخذ سعر الحاوية المخصصة لما نفتح من غير باليتات كثيرة — نزرع سطر واحد صغير) */
 const st=await pg.evaluate(()=>{const S=CCAPP.state(),r=CCAPP.calc();return {ton:r.ton,ton0:r.ton0,perTon:r.disc.perTon}});
 assert.ok(Math.abs(st.perTon-60000/22.638)<1e-6,JSON.stringify(st));
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-disc',bt.name())}
 console.log('costs-disc passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
