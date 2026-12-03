/* v2.8.1 — صفحة التكاليف للتكاليف بس: مفيش صندوق قرار، الخانات قابلة للتعديل زي الأول،
   تعديل مستلزمات الإنتاج وغسيل/تشغيل المحطة بيغيّر النتيجة وبيتحفظ، والتكلفة بتروح للصوافي والقرار.
   شغّل: python3 -m http.server 8765 ثم node test/costs-page.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
async function seed(pg){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(C=>{
  C.usd=53.5;C.raw=11.75;C.variety='برتقال أبوسرة تلوين';C.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};C.cull=0.25;C.cullP=5;C.date='2026-11-28';
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S:C}));
},CDEF)}
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await seed(pg);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.strictEqual(await pg.$('#costsDec'),null,'مفيش صندوق قرار');
 assert.doesNotMatch(await pg.textContent('#app'),/سعر تعادل البيع|نولون|مصروفات السعودية|قرار الشراء السريع/);
 assert.match(await pg.textContent('#ver'),/v2\.9\.7/);
 /* الخانات موجودة وبتتفتح وتتعدل زي الأول */
 const before=num(await pg.textContent('#sum .egp'));
 await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});await pg.waitForSelector('#supt input[data-t="sup:0:1"]');
 const palSel='input[data-t="sup:0:1"]';const pal0=num(await pg.inputValue(palSel));
 await pg.fill(palSel,String(pal0+100));await pg.locator(palSel).blur();await pg.waitForTimeout(150);
 const mid=num(await pg.textContent('#sum .egp'));assert.ok(Math.abs(mid-(before+100))<0.02,'مستلزمات +100 => النتيجة +100 '+before+' → '+mid);
 await pg.evaluate(()=>{const d=document.querySelector('#advVar');if(d&&!d.open)d.open=true});await pg.waitForSelector('#vart input[data-t="var:0:1"]');
 const washSel='input[data-t="var:0:1"]';const w0=num(await pg.inputValue(washSel));
 await pg.fill(washSel,String(w0+200));await pg.locator(washSel).blur();await pg.waitForTimeout(150);
 const after=num(await pg.textContent('#sum .egp'));assert.ok(Math.abs(after-(mid+200))<0.02,'غسيل +200 => النتيجة +200 '+mid+' → '+after);
 /* الحفظ بعد إعادة التحميل */
 await pg.reload();await pg.waitForSelector('#sum .egp');
 assert.ok(Math.abs(num(await pg.textContent('#sum .egp'))-after)<0.02,'اتحفظت النتيجة');
 await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});assert.strictEqual(num(await pg.inputValue(palSel)),pal0+100);
 await pg.evaluate(()=>{const d=document.querySelector('#advVar');if(d&&!d.open)d.open=true});assert.strictEqual(num(await pg.inputValue(washSel)),w0+200);
 /* التكلفة بتظهر في القرار بعد تغيير الخام */
 const home=await ctx.newPage();home.on('pageerror',e=>errs.push('home '+e.message));
 await home.goto(URL+'index.html');await home.waitForSelector('#twoBody, #beKpi, #quick',{timeout:8000});
 await pg.bringToFront();await pg.fill('input[data-k="raw"]','13');await pg.locator('input[data-k="raw"]').blur();await pg.waitForTimeout(200);
 const ton=num(await pg.textContent('#sum .egp'));
 await home.bringToFront();await home.waitForTimeout(400);
 const txt=await home.evaluate(()=>document.body.innerText);
 assert.ok(txt.includes('13')||txt.includes('13.00'),'القرار شايف الخام الجديد');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-page',bt.name(),'ton',ton)}
 console.log('costs-page passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
