/* v2.9.2 — كتابة أرقام الخصم حرف بحرف (فواصل عشرية، أرقام عربية، 60,000)
   من غير ما الفوكس يضيع أو القيمة تترجع لأول رقم. Chromium + WebKit، ديسكتوب وموبايل.
   شغّل: python3 -m http.server 8765 ثم node test/costs-disc-type.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const DESK={viewport:{width:1280,height:800}};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
async function seed(pg){await pg.goto(URL+'style.css',{waitUntil:'domcontentloaded'});
 await pg.evaluate(C=>{
  const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.raw=11.75;S.variety='برتقال أبوسرة تلوين';
  S.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};S.cull=0.25;S.cullP=5;S.loss=0.005;S.pw=0.005;S.net=24000;S.date='2026-11-29';
  S.cover={price:42,n:2};localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
 },CDEF);
 await pg.goto(URL+'costs.html');
 await pg.waitForSelector('#sum .egp');
 const box=await pg.$('#advDisc');if(box&&!(await box.evaluate(e=>e.open)))await pg.click('#advDisc > summary');
 await pg.waitForSelector('input[data-disc="val"]')}
async function typeChars(pg,sel,chars){
 const loc=pg.locator(sel);await loc.click();await loc.fill('');
 const steps=[];
 for(const ch of [...chars]){
  const before=await loc.inputValue();
  const focused=await loc.evaluate(el=>document.activeElement===el);
  await pg.keyboard.type(ch,{delay:15});
  const after=await loc.inputValue();
  const focused2=await loc.evaluate(el=>document.activeElement===el);
  steps.push({ch,before,after,lost:!focused2,hadFocus:focused});
  assert.ok(focused2,'الفوكس ضاع بعد «'+ch+'» في '+sel+' (قبل='+before+' بعد='+after+')');
  assert.strictEqual(after,(before||'')+ch,'القيمة ما اكتملتش بعد «'+ch+'»: '+before+' → '+after+' في '+sel);
 }
 return steps}
async function typ(pg,k){await pg.click('button[data-disctyp="'+k+'"]');await pg.waitForTimeout(50)}
async function run(bt,name,opts){
 const b=await launch(bt);const ctx=await b.newContext(opts);const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await seed(pg);
 assert.match(await pg.textContent('#ver'),/v2\.9\.7/);
 /* قيمة ج/كجم: 10.5 حرف بحرف، والنقطة تفضل */
 await typ(pg,'kg');
 await typeChars(pg,'input[data-disc="val"]','10.5');
 await pg.locator('input[data-disc="val"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="val"]').inputValue(),'10.5');
 /* صفر ثم نقطة: 0.5 */
 await typeChars(pg,'input[data-disc="val"]','0.5');
 await pg.locator('input[data-disc="val"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="val"]').inputValue(),'0.5');
 /* أرقام عربية + فاصلة عشرية: ١٠.٥ → 10.5 بعد الخروج */
 await typeChars(pg,'input[data-disc="val"]','١٠.٥');
 await pg.locator('input[data-disc="val"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="val"]').inputValue(),'10.5');
 /* الكمية ٦٫٥ (فاصل عربي) → 6.5 بعد الخروج */
 await typeChars(pg,'input[data-disc="qty"]','٦٫٥');
 await pg.locator('input[data-disc="qty"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="qty"]').inputValue(),'6.5');
 /* الكمية 6.25 */
 await typ(pg,'kg');
 await typeChars(pg,'input[data-disc="val"]','10');
 await typeChars(pg,'input[data-disc="qty"]','6.25');
 await pg.locator('input[data-disc="qty"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="qty"]').inputValue(),'6.25');
 /* عدد الحاويات: مسح وكتابة 2 (ما يرجعش لـ 1 وهو بيكتب) */
 await typeChars(pg,'input[data-disc="n"]','2');
 await pg.locator('input[data-disc="n"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="n"]').inputValue(),'2');
 /* مبلغ إجمالي 60,000 — الفاصلة تتكتب وتتحوّل 60000 بعد الخروج، والأثر 60,000 ÷ 22.638 = 2,650.41 ج/طن (v2.9.5: صافي محسوب) */
 await typ(pg,'tot');
 await typeChars(pg,'input[data-disc="val"]','60,000');
 await typeChars(pg,'input[data-disc="qty"]','6');
 await typeChars(pg,'input[data-disc="n"]','1');
 await pg.locator('input[data-disc="n"]').blur();
 assert.strictEqual(await pg.locator('input[data-disc="val"]').inputValue(),'60000');
 await pg.waitForTimeout(150);
 const live=await pg.textContent('#discLive');
 assert.ok(/60,000|60000/.test(live),'إجمالي 60,000 '+live);
 assert.ok(/2,650\.41/.test(live),'أثر 2,650.41 '+live);
 const stN=await pg.evaluate(()=>{const r=CCAPP.calc();return {ton:r.ton,ton0:r.ton0,perTon:r.disc&&r.disc.perTon,tot:r.disc&&r.disc.tot}});
 assert.ok(Math.abs(stN.perTon-60000/22.638)<1e-6,'perTon '+JSON.stringify(stN));
 assert.ok(Math.abs(stN.ton-(21209.713097690947-60000/22.638))<0.02,'ton after disc '+stN.ton);
 assert.ok(Math.abs((stN.ton0-stN.ton)-60000/22.638)<0.02,'ton0-ton '+JSON.stringify(stN));
 const st=await pg.evaluate(()=>{const S=CCAPP.state(),d=S.discBy[S.variety];return {val:d.val,qty:d.qty,n:d.n,typ:d.typ}});
 assert.strictEqual(+st.val,60000,'stored val '+JSON.stringify(st));
 assert.strictEqual(+st.qty,6,'stored qty');
 assert.strictEqual(+st.n,1,'stored n');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));
 await b.close();console.log('✓ costs-disc-type',name)}
(async()=>{
 for(const bt of [chromium,webkit]){
  await run(bt,bt.name()+'-desktop',DESK);
  await run(bt,bt.name()+'-mobile',IPH);
 }
 console.log('costs-disc-type passed');
})().catch(e=>{console.error('FAIL',e.stack||e);process.exit(1)});
