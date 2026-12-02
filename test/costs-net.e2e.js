/* v2.9.5 (أمير t35u) — صافي الحاوية تلقائي من الباليتات (مش 24 طن) + «عدد الحاويات» + طلب الناقص (كرتون/باليت) بدل التخمين.
   Chromium + WebKit (390 وديسكتوب). شغّل: URL=… PW=… node test/costs-net.e2e.js (SHOTS=فولدر) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const DEV={phone:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},desk:{viewport:{width:1280,height:900}}};
const fill=async(pg,sel,v)=>{await pg.fill(sel,String(v));await pg.locator(sel).blur();await pg.waitForTimeout(150)};
(async()=>{for(const bt of [chromium,webkit])for(const dn of ['phone','desk']){const b=await launch(bt);const ctx=await b.newContext(DEV[dn]);const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 /* جهاز جديد: مقفول 7 ك، 21 باليت × 154 × 7 = 22,638 كجم، حاوية واحدة، ومفيش خانة 24 طن */
 assert.match(await pg.textContent('#netAuto'),/22,638 كجم · 21 باليت/);assert.strictEqual(await pg.$('input[data-k="net"]'),null,'خانة الصافي اليدوي اتشالت');
 assert.strictEqual(await pg.inputValue('input[data-k="nC"]'),'1');assert.strictEqual(await pg.inputValue('input[data-pal1]'),'21');
 assert.doesNotMatch(await pg.textContent('#app'),/24\.00 طن|24,000 كجم/);
 const t0=num(await pg.textContent('#sum .egp'));const r0=await pg.evaluate(()=>CCAPP.calc());assert.strictEqual(r0.net,22638);
 if(SHOTS&&dn==='phone'&&bt===chromium){await pg.locator('#gMore').scrollIntoViewIfNeeded();await pg.screenshot({path:SHOTS+'/costs_net_phone.png'})}
 /* باليتات الحاوية 20 ← 21,560 كجم، وتكلفة الطن محسوبة على الصافي الجديد */
 await fill(pg,'input[data-pal1]',20);assert.match(await pg.textContent('#netAuto'),/21,560 كجم · 20 باليت/);assert.strictEqual((await pg.evaluate(()=>CCAPP.calc())).net,21560);
 await fill(pg,'input[data-pal1]',21);assert.strictEqual(num(await pg.textContent('#sum .egp')),t0);
 /* عدد الحاويات 2: الطن زي ما هو، والشحنة = 2 × الحاوية */
 await fill(pg,'input[data-k="nC"]',2);assert.strictEqual(num(await pg.textContent('#sum .egp')),t0,'تكلفة الطن ما بتتغيرش');
 const sum=await pg.textContent('#sum');assert.match(sum,/الشحنة \(2 حاوية · 45\.28 طن\)/);const r2=await pg.evaluate(()=>CCAPP.calc());assert.strictEqual(r2.shipNet,45276);
 assert.match(await pg.textContent('#netAuto'),/الشحنة 45\.28 طن/);
 if(SHOTS&&dn==='desk'&&bt===chromium){await pg.locator('#gMore').scrollIntoViewIfNeeded();await pg.screenshot({path:SHOTS+'/costs_net_desk.png'})}
 /* عدد حاويات غلط (1.5 / 0) = خانة حمرا ومش بيتحفظ */
 await fill(pg,'input[data-k="nC"]','1.5');assert.ok(await pg.$eval('input[data-k="nC"]',e=>e.classList.contains('bad')||!!e.closest('.bad')),'1.5 غلط');
 assert.strictEqual(await pg.evaluate(()=>JSON.parse(localStorage.getItem('citrusCosts.v2')).S.nC),2,'المحفوظ 2 مش 1.5');assert.strictEqual(await pg.evaluate(()=>CCAPP.state().nC),2);
 await fill(pg,'input[data-k="nC"]',2);await pg.reload();await pg.waitForSelector('#sum .egp');assert.strictEqual(await pg.inputValue('input[data-k="nC"]'),'2');
 /* عبوة مالهاش كرتون/باليت (مقفول 14 ك) ← مطلوب، مفيش رقم */
 await pg.click('#pkgs [data-p] >> text="كرتون مقفول 14 ك"');await pg.waitForTimeout(200);
 const chips=await pg.$$eval('#pkgs .chip.on',L=>L.map(x=>x.textContent));if(chips.length>1){for(const c of chips)if(!/14 ك/.test(c))await pg.click('#pkgs [data-p] >> text="'+c.trim()+'"');await pg.waitForTimeout(200)}
 assert.match(await pg.textContent('#sum'),/كرتون\/باليت لـ «كرتون مقفول 14 ك»/);assert.strictEqual((await pg.textContent('#sum .egp').catch(()=>'—')).trim().replace(/ج/,''),'—');
 const bpp=await pg.$('input[data-mixbpp]');assert.ok(bpp,'خانة كرتون/باليت');assert.ok(await bpp.evaluate(e=>e.classList.contains('need')));
 await fill(pg,'input[data-mixbpp]',60);assert.match(await pg.textContent('#netAuto'),/17,640 كجم · 21 باليت/);assert.ok(num(await pg.textContent('#sum .egp'))>0);
 /* التقرير: الصافي التلقائي وعدد الحاويات */
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.$eval('#pages',e=>e.innerText);assert.match(rt,/17\.64 طن صافي \(تلقائي\) × 2 حاوية/);assert.match(rt,/الشحنة \(2 حاوية\)/);await pg.click('#rClose');
 assert.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'تمرير أفقي');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-net',bt.name(),dn)}
 console.log('costs-net passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
