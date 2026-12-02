/* v2.9.5 (مراجعة شاملة) — صفحة التكاليف:
   1) نسبة خصم > 100% بتتعلّم غلط (وكمان لما تبدّل النوع لنسبة والقيمة 60,000)، والرجوع لـ «مبلغ إجمالي» بيشيل الغلط.
   2) «+ صنف جديد» باسم موجود ما بيعملش صنف مكرر.
   3) غلط خانة الخصم في صنف ما بيظهرش في صنف تاني.
   Chromium + WebKit، موبايل. شغّل: python3 -m http.server 8765 ثم node test/costs-audit-v295.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const pg=await ctx.newPage();const errs=[],dialogs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{dialogs.push(d.message());d.type()==='prompt'?d.accept('يوسفي'):d.accept()});
 await pg.goto(URL+'manifest.webmanifest');
 await pg.evaluate(C=>{const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.raw=11.75;S.cull=0.25;S.variety='برتقال أبوسرة تلوين';S.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};
  S.discBy={'برتقال أبوسرة تلوين':{typ:'tot',val:60000,qty:6,n:1}};localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},CDEF);
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const withDisc=num(await pg.textContent('#sum .egp'));
 const box=await pg.$('#advDisc');if(box&&!(await box.evaluate(e=>e.open)))await pg.click('#advDisc > summary');
 await pg.waitForSelector('[data-disctyp="pct"]');
 /* 60,000 ج إجمالي ← نسبة = 60,000% غلط */
 await pg.click('[data-disctyp="pct"]');await pg.waitForTimeout(200);
 assert.match(await pg.textContent('#sum'),/النسبة لازم تكون 100% أو أقل/,bt.name()+' تبديل لنسبة والقيمة 60000');
 assert.strictEqual((await pg.textContent('#sum .egp')).trim(),'—');
 /* رجوع لمبلغ إجمالي: الغلط يتشال والرقم يرجع زي الأول */
 await pg.click('[data-disctyp="tot"]');await pg.waitForTimeout(200);
 assert.doesNotMatch(await pg.textContent('#sum'),/النسبة لازم/);assert.strictEqual(num(await pg.textContent('#sum .egp')),withDisc);
 /* نسبة 150 مكتوبة ← غلط، 10 ← تمام: 6 طن × 11.75 × 10% = 7,050 ÷ 22.638 (الصافي المحسوب v2.9.5) = 311.42 ج/طن */
 await pg.click('[data-disctyp="pct"]');await pg.waitForTimeout(150);
 const v=pg.locator('input[data-disc="val"]');await v.fill('150');await v.blur();await pg.waitForTimeout(200);
 assert.match(await pg.textContent('#sum'),/النسبة لازم تكون 100% أو أقل/,bt.name()+' 150%');
 await v.fill('10');await v.blur();await pg.waitForTimeout(200);
 const T=22.638,noDisc=withDisc+60000/T;assert.ok(Math.abs(num(await pg.textContent('#sum .egp'))-(noDisc-7050/T))<0.011,bt.name()+' 10% → '+(noDisc-7050/T));
 /* قيمة ج/كجم: 10 أقل من الخام 11.75 = من غير تنبيه؛ 15 أكبر = تنبيه والحساب شغال */
 await pg.click('[data-disctyp="kg"]');await pg.waitForTimeout(150);assert.doesNotMatch(await pg.textContent('#discLive'),/أكبر من سعر الخام/);
 await v.fill('15');await v.blur();await pg.waitForTimeout(200);assert.match(await pg.textContent('#discLive'),/أكبر من سعر الخام/,bt.name()+' تنبيه 15 > 11.75');assert.notStrictEqual((await pg.textContent('#sum .egp')).trim(),'—');
 /* غلط في الخصم + تبديل الصنف: الغلط ما ينتقلش */
 await v.fill('abc');await v.blur();await pg.waitForTimeout(150);assert.match(await pg.textContent('#sum'),/قيمة الخصم/);
 await pg.click('#vars .chip:has-text("يوسفي")');await pg.waitForTimeout(250);
 assert.doesNotMatch(await pg.textContent('#sum'),/قيمة الخصم/,bt.name()+' غلط أبوسرة ظهر في يوسفي');
 assert.strictEqual(await pg.locator('input[data-disc="val"]').inputValue(),'',bt.name()+' خانة يوسفي فاضية');
 /* + صنف جديد باسم موجود */
 const nVar=await pg.locator('#vars .chip[data-v]').count();
 await pg.click('#addVar');await pg.waitForTimeout(250);
 assert.strictEqual(await pg.locator('#vars .chip[data-v]').count(),nVar,bt.name()+' صنف مكرر');
 assert.ok(dialogs.some(m=>/موجود/.test(m)),'رسالة موجود');
 const saved=await pg.evaluate(()=>JSON.parse(localStorage.getItem('citrusCosts.v2')).S.var.filter(v=>v[0]==='يوسفي').length);assert.strictEqual(saved,1);
 assert.deepStrictEqual(errs,[],bt.name()+' أخطاء JS');console.log('✓',bt.name());await b.close()}
 console.log('costs-audit-v295 ✓')})().catch(e=>{console.error(e);process.exit(1)});
