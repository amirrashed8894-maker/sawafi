/* v2.9.6 — «التقارير المحفوظة» على آيفون (أمير، كروم iOS = WebKit، مش تصفح خاص): «احفظ كتقرير جديد» كان بيطلّع «ما اتحفظش — المتصفح مانع التخزين».
   السبب: أي فشل في IndexedDB كان بيتحوّل لنفس الرسالة، ومفيش إعادة محاولة ولا بديل. هنا بنعمل نفس أعطال iOS المعروفة بالظبط
   (الفتح بيرمي، «Connection to Indexed Database server lost»، الفتح معلّق، IndexedDB مش موجود، الاتصال بيقع مرة) ونتأكد إن:
   الحفظ بيتم (IndexedDB بعد إعادة المحاولة، أو localStorage كبديل) + السبب الحقيقي ظاهر + القايمة/فتح/تحديث/تسمية/نسخة/حذف/تصدير/استيراد شغالين،
   ولما IndexedDB يرجع التقارير بتتنقل له. Chromium + WebKit، 390. شغّل: URL=… PW=… node test/reports-store.e2e.js (SHOTS=فولدر) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');const fs=require('fs');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
/* الأعطال (بتتحط قبل أي سكريبت في الصفحة) */
const FAIL=(mode)=>{
 if(mode==='throw')IDBFactory.prototype.open=function(){throw new DOMException('The operation failed for reasons unrelated to the database itself and not covered by any other error code.','UnknownError')};
 if(mode==='lost')IDBFactory.prototype.open=function(){const rq={};setTimeout(()=>{rq.error=new DOMException('Connection to Indexed Database server lost. Refresh the page to try again','UnknownError');rq.onerror&&rq.onerror({target:rq,preventDefault(){}})},5);return rq};
 if(mode==='hang')IDBFactory.prototype.open=function(){return {}};
 if(mode==='none')Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true});
 if(mode==='flaky'){const T=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(){if(!window.__fl){window.__fl=1;throw new DOMException('The database connection is closing.','InvalidStateError')}return T.apply(this,arguments)}}
 if(mode==='full'){IDBFactory.prototype.open=function(){throw new DOMException('Connection to Indexed Database server lost. Refresh the page to try again','UnknownError')};
  const S=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).indexOf('sawafiReports.r.')===0)throw new DOMException('The quota has been exceeded.','QuotaExceededError');return S.apply(this,arguments)}}
};
async function seed(pg){await pg.goto(URL+'icon-192.png');await pg.evaluate(C=>{localStorage.clear();
 /* حالة قديمة على الجهاز (زي أمير): أبوسرة تلوين، خام 11.1، 21 باليت */
 const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':11.1};
 S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;S.date='2026-12-02';localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},CDEF)}
const NAME='ابوسرة تلوين ارض الحج';
async function run(bt,mode){const name=bt.name();const b=await launch(bt);const ctx=await b.newContext(Object.assign({acceptDownloads:true},IPH));
 if(mode)await ctx.addInitScript(FAIL,mode);
 const errs=[],dlg=[];const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{dlg.push(d.message());d.accept()});
 await seed(pg);await pg.goto(URL+'reports.html');await pg.waitForSelector('#cur b');
 const fb=mode&&mode!=='flaky';
 await pg.waitForFunction(()=>/تقرير/.test(document.querySelector('#cnt').textContent),null,{timeout:12000});
 assert.strictEqual((await pg.textContent('#cnt')).trim(),'0 تقرير','الشارة مش فاضية');
 await pg.fill('#nm',NAME);await pg.click('#bSave');
 await pg.waitForFunction(()=>/اتحفظ|ما اتحفظش/.test(document.querySelector('#msg').textContent),null,{timeout:15000});
 const m=(await pg.textContent('#msg')).trim();
 if(mode==='full'){assert.match(m,/ما اتحفظش — .*UnknownError.*Connection to Indexed Database server lost.*QuotaExceededError/,m);assert.doesNotMatch(m,/مانع/);await b.close();return {mode,msg:m}}
 assert.match(m,new RegExp('اتحفظ «'+NAME+'» ✓'),m);
 const RE={throw:/UnknownError/,lost:/Connection to Indexed Database server lost/,hang:/TimeoutError/,none:/IndexedDB مش موجود/};
 if(fb){assert.match(m,/التخزين البديل/);assert.match(m,RE[mode]);await pg.waitForSelector('#store:not([hidden])');assert.match(await pg.textContent('#store'),RE[mode])}
 else assert.strictEqual(await pg.isVisible('#store'),false,'مفيش تنبيه بديل');
 await pg.waitForSelector('.rp-item');assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),1);assert.strictEqual((await pg.textContent('#cnt')).trim(),'1 تقرير');
 assert.match(await pg.textContent('.rp-item .rp-k'),/\d/,'ملخص الأرقام');
 if(SHOTS&&name==='webkit'&&!mode){await pg.evaluate(()=>scrollTo(0,0));await pg.screenshot({path:SHOTS+'/15_reports_saved_phone.png',fullPage:false})}
 if(SHOTS&&name==='webkit'&&mode==='lost'){await pg.evaluate(()=>scrollTo(0,0));await pg.screenshot({path:SHOTS+'/16_reports_saved_fallback_phone.png',fullPage:false})}
 const where=await pg.evaluate(()=>Object.keys(localStorage).filter(k=>k.indexOf('sawafiReports.r.')===0).length);assert.strictEqual(where,fb?1:0,'مكان الحفظ');
 /* بعد إعادة التحميل لسه موجود */
 await pg.reload();await pg.waitForSelector('.rp-item',{timeout:12000});
 /* تحديث المفتوح */
 await pg.click('#bUpd');await pg.waitForFunction(()=>/اتحدّث/.test(document.querySelector('#msg').textContent),null,{timeout:12000});
 /* إعادة تسمية + نسخة */
 await pg.click('.rp-item [data-a="ren"]');await pg.fill('.rp-item [data-ed="name"]',NAME+' 2');await pg.click('.rp-item [data-a="edok"]');await pg.waitForSelector('.rp-item >> text='+NAME+' 2',{timeout:12000});
 await pg.click('.rp-item [data-a="dup"]');await pg.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2,null,{timeout:12000});
 /* تصدير */
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#bExp')]);const fp='/tmp/rs-'+name+'-'+(mode||'ok')+'.json';await dl.saveAs(fp);const J=JSON.parse(fs.readFileSync(fp,'utf8'));assert.strictEqual(J.reports.length,2);
 /* حذف النسخة */
 await pg.locator('.rp-item',{hasText:'(نسخة)'}).locator('[data-a="del"]').click();await pg.waitForFunction(()=>document.querySelectorAll('.rp-item').length===1,null,{timeout:12000});
 /* فتح (خد قرار) */
 await pg.click('.rp-item [data-a="dec"]');await pg.waitForURL(/index\.html/,{timeout:8000});await pg.waitForSelector('#be .be-main b');
 /* استيراد على جهاز تاني بنفس العطل */
 const c2=await b.newContext(IPH);if(mode)await c2.addInitScript(FAIL,mode);const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('2 '+e.message));
 await p2.goto(URL+'reports.html');await p2.waitForSelector('#list');await p2.waitForFunction(()=>/لسه مفيش/.test(document.querySelector('#list').textContent),null,{timeout:12000});
 await p2.setInputFiles('#fImp',fp);await p2.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2,null,{timeout:15000});await c2.close();
 /* IndexedDB رجع يشتغل: نفس الجهاز من غير العطل ← التقارير اتنقلت لـ IndexedDB واتشالت من localStorage */
 if(fb){const c3=await b.newContext(Object.assign({storageState:await ctx.storageState()},IPH));const p3=await c3.newPage();await p3.goto(URL+'reports.html');await p3.waitForSelector('.rp-item');
  await p3.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.indexOf('sawafiReports.r.')===0).length===0,null,{timeout:8000});
  const n=await p3.evaluate(()=>new Promise(r=>{const o=indexedDB.open('sawafi-reports',1);o.onsuccess=()=>{const q=o.result.transaction('r').objectStore('r').count();q.onsuccess=()=>r(q.result)}}));assert.strictEqual(n,1,'اتنقل لـ IndexedDB');
  assert.strictEqual(await p3.isVisible('#store'),false);await c3.close()}
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();return {mode:mode||'ok',msg:m}}
(async()=>{let n=0;for(const bt of [chromium,webkit])for(const mode of ['', 'flaky','throw','lost','hang','none','full']){try{const r=await run(bt,mode);n++;console.log('✓',bt.name(),r.mode,'—',r.msg.slice(0,140))}catch(e){console.error('FAIL',bt.name(),mode||'ok',e.message);process.exit(1)}}
 console.log('reports-store passed',n)})();
