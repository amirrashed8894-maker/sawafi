/* v2.9.5 (أمير t35u) — صفحة «التقارير المحفوظة»: حفظ عدد غير محدود، بحث، فتح (خد قرار / عدّل) = نفس الأرقام بالظبط، تحديث المفتوح، نسخة، إعادة تسمية،
   حذف بتأكيد، تصدير/استيراد JSON لجهاز تاني. Chromium + WebKit آيفون (390). شغّل: URL=… PW=… node test/saved-reports.e2e.js (SHOTS=فولدر للصور) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');const fs=require('fs');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
async function seed(pg){await pg.goto(URL+'icon-192.png');await pg.evaluate(C=>{localStorage.clear();
 const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.sm=Object.assign(S.sm||{},{p:0.055});S.rawBy={'برتقال أبوسرة تلوين':11.1};
 S.bank=0;/* رسوم التحويل مختبرة في bank-fee.e2e — هنا صفر عشان أرقام المثال (110,414.85 / 13.34) */S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;S.discBy={'برتقال أبوسرة تلوين':{typ:'tot',val:60000,qty:'',n:1}};S.date='2026-12-02';
 localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},CDEF)}
const kpiR=async pg=>num(await pg.textContent('#be .be-main b'));
const decProfit=pg=>pg.evaluate(()=>{const st=DECAPP.state();const A=BESHIP.analyze(BE,BE.ctx(st.safi,st.costs,st.dec,st.dec.base),st.dec.items,st.dec.items.map(x=>x.pal));return A.own});
(async()=>{for(const bt of [chromium,webkit]){const name=bt.name();const b=await launch(bt);const ctx=await b.newContext(Object.assign({acceptDownloads:true},IPH));const errs=[];const dlg=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});
 let dialogAns=true;pg.on('dialog',d=>{dlg.push(d.message());dialogAns?d.accept():d.dismiss()});
 await seed(pg);
 /* القرار على الحالة دي */
 await pg.goto(URL+'index.html');await pg.waitForSelector('#be .be-main b');const R0=await kpiR(pg),P0=await decProfit(pg);
 assert.ok(Math.abs(R0-13.34)<0.006,'R الأساس '+R0);assert.ok(Math.abs(P0-110414.85)<0.02,'ربح الشحنة '+P0);
 /* صفحة التقارير: في الـ nav، والملخص الحالي = القرار */
 await pg.click('.appnav a[href="reports.html"]');await pg.waitForSelector('#cur b');assert.match(await pg.textContent('.appnav a.on'),/التقارير/);
 assert.match(await pg.textContent('#cur'),new RegExp(R0.toFixed(2).replace('.','\\.')));assert.match(await pg.textContent('.rp-note'),/الجهاز ده/);
 await pg.waitForFunction(()=>document.querySelector('#list').textContent.trim(),null,{timeout:8000});assert.match(await pg.textContent('#list'),/لسه مفيش تقارير/);
 /* حفظ من غير اسم = رسالة */
 await pg.click('#bSave');assert.match(await pg.textContent('#msg'),/اكتب اسم/);
 await pg.fill('#nm','أبوسرة 21 باليت — خام 11.1');await pg.fill('#nt','خصم 60 ألف');await pg.click('#bSave');await pg.waitForSelector('.rp-item');
 assert.match(await pg.textContent('#cnt'),/1 تقرير/);const k1=await pg.textContent('.rp-item .rp-k');assert.match(k1,new RegExp(R0.toFixed(2).replace('.','\\.')));assert.match(k1,/110,415/);assert.match(k1,/21 باليت · 1 حاوية/);
 await pg.click('.rp-item [data-a="show"]');const det=await pg.textContent('.rp-item .rp-d');assert.match(det,/صافي الحاوية \(تلقائي\)21,658 كجم × 1 حاوية/);assert.match(det,/خصم الخام60,000 ج على 1 حاوية/);
 if(SHOTS)await pg.screenshot({path:SHOTS+'/reports_'+name+'_list.png',fullPage:true});
 /* غيّر التكاليف (خام 13) ← القرار اتغير ← احفظ تقرير تاني */
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');await pg.fill('#inputs2 input[data-k="raw"]','13');await pg.locator('#inputs2 input[data-k="raw"]').blur();await pg.waitForTimeout(250);
 await pg.goto(URL+'index.html');await pg.waitForSelector('#be .be-main b');const P1=await decProfit(pg);assert.ok(P1<P0-1000,'الخام 13 أقل ربح '+P1);
 await pg.goto(URL+'reports.html');await pg.waitForSelector('.rp-item');assert.strictEqual(await pg.isVisible('#bUpd'),true,'تحديث المفتوح ظاهر');
 await pg.fill('#nm','أبوسرة — خام 13');await pg.click('#bSave');await pg.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2);
 /* بحث */
 await pg.fill('#q','11.1');await pg.waitForTimeout(100);assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),1);await pg.fill('#q','مش موجود');await pg.waitForTimeout(100);assert.match(await pg.textContent('#list'),/مفيش نتايج/);await pg.fill('#q','');await pg.waitForTimeout(100);
 /* خد قرار على التقرير الأول ← القرار بنفس الأرقام بالظبط، والتكاليف والصوافي كمان */
 const it1=pg.locator('.rp-item',{hasText:'خام 11.1'});await it1.locator('[data-a="dec"]').click();await pg.waitForURL(/index\.html/);await pg.waitForSelector('#be .be-main b');
 assert.strictEqual(await kpiR(pg),R0,'R بعد الاسترجاع');assert.ok(Math.abs(await decProfit(pg)-P0)<1e-6,'ربح بعد الاسترجاع');
 const bk=await pg.evaluate(()=>JSON.parse(localStorage.getItem('reports.backup')));assert.ok(bk&&bk.d&&bk.d['citrusCosts.v2'],'نسخة احتياطية من الحالي');
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');assert.strictEqual(await pg.inputValue('#inputs2 input[data-k="raw"]'),'11.1');
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');const sp=await pg.evaluate(()=>SFAPP.result().plShip);assert.ok(Math.abs(sp-P0)<0.5,'الصوافي = القرار '+sp+' '+P0);
 /* تحديث التقرير المفتوح بعد تعديل (خام 12) — بتأكيد */
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');await pg.fill('#inputs2 input[data-k="raw"]','12');await pg.locator('#inputs2 input[data-k="raw"]').blur();await pg.waitForTimeout(250);
 await pg.goto(URL+'reports.html');await pg.waitForSelector('.rp-item.active');assert.match(await pg.textContent('#bUpd'),/خام 11\.1/);
 dialogAns=false;await pg.click('#bUpd');await pg.waitForTimeout(200);assert.match(await pg.textContent('.rp-item.active .rp-k'),/110,415/,'إلغاء التأكيد = مفيش تغيير');
 dialogAns=true;await pg.click('#bUpd');await pg.waitForFunction(()=>!/110,415/.test(document.querySelector('.rp-item.active .rp-k').textContent));
 await pg.click('.rp-item.active [data-a="show"]');assert.match(await pg.textContent('.rp-item.active .rp-d'),/سعر الخام12\.00/);
 /* إعادة تسمية + نسخة + حذف بتأكيد */
 await pg.click('.rp-item.active [data-a="ren"]');await pg.fill('.rp-item.active [data-ed="name"]','أبوسرة — خام 12');await pg.click('.rp-item.active [data-a="edok"]');await pg.waitForSelector('.rp-item.active >> text=أبوسرة — خام 12');
 await pg.click('.rp-item.active [data-a="dup"]');await pg.waitForFunction(()=>document.querySelectorAll('.rp-item').length===3);assert.ok((await pg.textContent('#list')).includes('أبوسرة — خام 12 (نسخة)'));
 const cp=pg.locator('.rp-item',{hasText:'(نسخة)'});dialogAns=false;await cp.locator('[data-a="del"]').click();await pg.waitForTimeout(200);assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),3,'إلغاء الحذف');
 dialogAns=true;await cp.locator('[data-a="del"]').click();await pg.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2);assert.ok(dlg.some(m=>/تحذف التقرير/.test(m)));
 /* بعد إعادة التحميل: لسه موجودين (IndexedDB) */
 await pg.reload();await pg.waitForSelector('.rp-item');assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),2);
 /* تصدير ← استيراد على «جهاز تاني» (context جديد) */
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#bExp')]);const fp='/tmp/sawafi-reports-'+name+'.json';await dl.saveAs(fp);const J=JSON.parse(fs.readFileSync(fp,'utf8'));
 assert.strictEqual(J.app,'sawafi-reports');assert.strictEqual(J.reports.length,2);
 const ctx2=await b.newContext(IPH);const p2=await ctx2.newPage();p2.on('pageerror',e=>errs.push('2 '+e.message));await p2.goto(URL+'reports.html');await p2.waitForSelector('#list');assert.match(await p2.textContent('#list'),/لسه مفيش تقارير/);
 await p2.setInputFiles('#fImp',fp);await p2.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2);assert.match(await p2.textContent('#msg'),/2 جديد/);
 await p2.setInputFiles('#fImp',fp);await p2.waitForTimeout(300);assert.match(await p2.textContent('#msg'),/2 موجود قبل كده/);assert.strictEqual(await p2.$$eval('.rp-item',L=>L.length),2,'مفيش تكرار');
 const it13=p2.locator('.rp-item',{hasText:'خام 13'});await it13.locator('[data-a="dec"]').click();await p2.waitForURL(/index\.html/);await p2.waitForSelector('#be .be-main b');
 assert.ok(Math.abs(await decProfit(p2)-P1)<1e-6,'الجهاز التاني = نفس الربح');await ctx2.close();
 /* مفيش تمرير أفقي */
 await pg.goto(URL+'reports.html');await pg.waitForSelector('.rp-item');assert.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'تمرير أفقي');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ saved-reports',name,'R',R0,'profit',P0.toFixed(2),'→ خام 13',P1.toFixed(2))}
 console.log('saved-reports passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
