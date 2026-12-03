/* v2.9.6 — رسوم التحويل البنكي في صفحة التكاليف: الخانة (افتراضي 0.4)، قيمة بيع الحاوية للتقدير (20,000$)، سطر الرسوم، التقرير، الحفظ بعد إعادة التحميل،
   خانة غلط، والأثر في الصوافي والقرار. Chromium + WebKit، 390 و desktop. شغّل: URL=… PW=… node test/bank-fee.e2e.js (SHOTS=فولدر) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const VPS=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],['desk',{viewport:{width:1280,height:900}}]];
async function seed(pg,bank){await pg.goto(URL+'icon-192.png');await pg.evaluate(([C,bank])=>{localStorage.clear();const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':11.1};S.sm=Object.assign(S.sm||{},{p:0.055});S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;if(bank!=null)S.bank=bank;
 localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},[CDEF,bank])}
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const profit=pg=>pg.evaluate(()=>{const st=DECAPP.state();return BESHIP.analyze(BE,BE.ctx(st.safi,st.costs,st.dec,st.dec.base),st.dec.items,st.dec.items.map(x=>x.pal)).own});
(async()=>{let n=0;for(const bt of [chromium,webkit])for(const [vn,vp] of VPS){const b=await launch(bt);const ctx=await b.newContext(vp);const errs=[];const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 const tag=bt.name()+' '+vn;await seed(pg,null);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.strictEqual(await pg.inputValue('input[data-k="bank"]'),'0.4','الافتراضي 0.4');assert.strictEqual(await pg.inputValue('input[data-k="bankVal"]'),'20000');
 let bl=await pg.textContent('#bankLine');assert.match(bl,/0\.40% من قيمة البيع/);assert.match(bl,/4,280\.00 ج\/حاوية/);assert.match(bl,/197\.62 ج\/طن/);assert.match(bl,/23,248\.47/);
 assert.strictEqual((await pg.textContent('#sum .egp')).replace(/[^\d.]/g,''),'23050.85','الأساسي ما اتغيرش');
 /* تعديل لـ 1% */
 await pg.fill('input[data-k="bank"]','1');await pg.locator('input[data-k="bank"]').blur();await pg.waitForTimeout(200);bl=await pg.textContent('#bankLine');assert.match(bl,/1\.00%/);assert.match(bl,/10,700\.00 ج\/حاوية/,bl);
 /* قيمة البيع */
 await pg.fill('input[data-k="bankVal"]','16315.38');await pg.locator('input[data-k="bankVal"]').blur();await pg.waitForTimeout(200);bl=await pg.textContent('#bankLine');assert.match(bl,/8,728\.73 ج\/حاوية/,bl);
 /* غلط */
 await pg.fill('input[data-k="bank"]','150');await pg.locator('input[data-k="bank"]').blur();await pg.waitForTimeout(200);assert.ok(await pg.$('.f-bank .in.bad'),'خانة غلط معلّمة');
 await pg.fill('input[data-k="bank"]','abc');await pg.locator('input[data-k="bank"]').blur();await pg.waitForTimeout(200);assert.ok(await pg.$('.f-bank .in.bad'));
 await pg.fill('input[data-k="bank"]','0.4');await pg.locator('input[data-k="bank"]').blur();await pg.fill('input[data-k="bankVal"]','20000');await pg.locator('input[data-k="bankVal"]').blur();await pg.waitForTimeout(250);assert.ok(!(await pg.$('.f-bank .in.bad')));
 if(SHOTS&&bt===webkit&&vn==='phone'){await pg.evaluate(()=>document.querySelectorAll('.stickybar,.bar-bottom,#bar,.sticky').forEach(x=>x.style.display='none'));await pg.locator('.f-bank').scrollIntoViewIfNeeded();await pg.screenshot({path:SHOTS+'/01_costs_bank_field.png'});await pg.locator('#bankLine').scrollIntoViewIfNeeded();await pg.screenshot({path:SHOTS+'/02_costs_bank_line.png'})}
 /* التقرير */
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.$eval('#pages',x=>x.innerText);assert.ok(rt.includes('رسوم التحويل البنكي')&&rt.includes('4,280.00')&&rt.includes('197.62')&&rt.includes('23,248.47')&&rt.includes('503,515.38'),'التقرير فيه الرسوم والإجمالي');
 if(SHOTS&&bt===webkit&&vn==='phone'){const h=await pg.$$('#pages .page');await pg.evaluate(()=>document.querySelectorAll('.stickybar,.bar-bottom,#bar,.sticky').forEach(x=>x.style.display='none'));const el=pg.locator('#pages .page').first();await el.scrollIntoViewIfNeeded();await el.screenshot({path:SHOTS+'/03_costs_report_bank.png'})}
 /* بعد إعادة التحميل */
 await pg.reload();await pg.waitForSelector('#sum .egp');await pg.fill('input[data-k="bank"]','0.8');await pg.locator('input[data-k="bank"]').blur();await pg.waitForTimeout(300);await pg.reload();await pg.waitForSelector('#sum .egp');assert.strictEqual(await pg.inputValue('input[data-k="bank"]'),'0.8','اتحفظ');
 /* الأثر في القرار والصوافي: نفس الحالة بـ 0 و 0.4 */
 await seed(pg,0);await pg.goto(URL+'index.html');await pg.waitForSelector('#be .be-main b');const P0=await profit(pg);const Rr0=num(await pg.textContent('#be .be-main b'));
 await seed(pg,0.4);await pg.goto(URL+'index.html');await pg.waitForSelector('#be .be-main b');const P1=await profit(pg);const Rr1=num(await pg.textContent('#be .be-main b'));
 assert.ok(P1<P0-100&&Rr1<Rr0,'الرسوم بتنزل الربح وسعر الخام: '+P0+' → '+P1);
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');const sp=await pg.evaluate(()=>SFAPP.result().plShip);assert.ok(Math.abs(sp-P1)<0.5,'الصوافي = القرار '+sp+' '+P1);
 assert.deepStrictEqual(errs,[],errs.join('|'));await b.close();n++;console.log('✓ bank-fee',tag,'ربح',P0.toFixed(2),'→',P1.toFixed(2),'R',Rr0,'→',Rr1)}
 console.log('bank-fee passed',n)})();
