/* v2.9.8 — مزامنة التقارير المحفوظة (Supabase مزيّف): الحفظ/الاسم/النسخة/الحذف بالواجهة الحقيقية بتوصل للسيرفر، أوفلاين بيتطابّر وبيتبعت لما النت يرجع،
   جهاز تاني بيربط بالرمز ويشوف التقارير، خطأ السيرفر ظاهر بنصه، من غير إعداد = الشريط مخفي والصفحة شغالة. Chromium + WebKit، 390.
   شغّل: URL=… PW=… node test/reports-sync.e2e.js (SHOTS=فولدر) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const mock=require('./helpers/mock-supabase.js');
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
async function seed(pg){await pg.goto(URL+'icon-192.png');await pg.evaluate(C=>{localStorage.clear();const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=11.1;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':11.1};S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;S.bank=0;S.date='2026-12-02';localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},CDEF)}
const st=pg=>pg.evaluate(()=>document.querySelector('#sync').className);
const stateIs=(pg,re,t)=>pg.waitForFunction(r=>new RegExp(r).test(document.querySelector('#sync').className),re.source,{timeout:t||15000});
async function ctxOf(b,M,cfg){const c=await b.newContext(Object.assign({acceptDownloads:true},IPH));
 await c.addInitScript(x=>{window.SAWAFI_SYNC=x},cfg===null?{url:'',key:''}:{url:M.url,key:cfg||M.st.key});return c}
async function run(bt){const name=bt.name();const M=await mock(0);const b=await launch(bt);let n=0;const ok=m=>{n++;console.log('  ok',name,m)};
 const errs=[];const open=async(c,seedIt)=>{const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());if(seedIt)await seed(pg);await pg.goto(URL+'reports.html');await pg.waitForSelector('#cur b');return pg};
 /* A: حفظ بالواجهة */
 const cA=await ctxOf(b,M);const A=await open(cA,true);
 await stateIs(A,/ok/);assert.match(await A.textContent('#syT'),/متزامن/);ok('empty account: status متزامن');
 await A.fill('#nm','تقرير أ');await A.click('#bSave');await A.waitForSelector('.rp-item');await stateIs(A,/ok/);
 await A.waitForFunction(()=>/متزامن/.test(document.querySelector('#syT').textContent));
 let rows=Object.values(M.st.rows[M.owners()[0]]);assert.equal(rows.length,1);assert.equal(rows[0].name,'تقرير أ');assert(rows[0].sum&&rows[0].sum.variety&&rows[0].data['citrusCosts.v2']);ok('save → uploaded with data + summary');
 /* تسمية */
 await A.click('.rp-item [data-a="ren"]');await A.fill('.rp-item [data-ed="name"]','تقرير أ (معدّل)');await A.click('.rp-item [data-a="edok"]');
 await A.waitForFunction(()=>/معدّل/.test(document.querySelector('.rp-item b').textContent));await A.waitForFunction(()=>/متزامن/.test(document.querySelector('#syT').textContent));await new Promise(r=>setTimeout(r,500));
 rows=Object.values(M.st.rows[M.owners()[0]]);assert.equal(rows[0].name,'تقرير أ (معدّل)');ok('rename → synced');
 /* نسخة */
 await A.click('.rp-item [data-a="dup"]');await A.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2);await A.waitForFunction(()=>/متزامن/.test(document.querySelector('#syT').textContent));await new Promise(r=>setTimeout(r,500));
 assert.equal(Object.keys(M.st.rows[M.owners()[0]]).length,2);ok('duplicate → synced');
 /* أوفلاين */
 await cA.setOffline(true);await A.evaluate(()=>window.dispatchEvent(new Event('offline')));
 await A.fill('#nm','تقرير أوفلاين');await A.click('#bSave');await A.waitForFunction(()=>document.querySelectorAll('.rp-item').length===3);
 await A.click('#bSy').catch(()=>{});await stateIs(A,/offline|error|pending/);const tOff=await A.textContent('#syT');assert.match(tOff,/أوفلاين|فشلت|انتظار/);assert.equal(Object.keys(M.st.rows[M.owners()[0]]).length,2);ok('offline: saved locally, queued ('+tOff.trim().slice(0,40)+'…)');
 if(SHOTS&&name==='webkit'){await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:SHOTS+'/sync_offline_raw.png'})}
 await cA.setOffline(false);await A.evaluate(()=>window.dispatchEvent(new Event('online')));await stateIs(A,/ok/,20000);
 assert.equal(Object.keys(M.st.rows[M.owners()[0]]).length,3);ok('back online: queue flushed automatically');
 if(SHOTS&&name==='webkit'){await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:SHOTS+'/sync_ok_raw.png'});await A.click('#syD summary');await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:SHOTS+'/sync_token_raw.png'})}
 /* B: جهاز تاني */
 const tok=await A.evaluate(()=>localStorage.getItem('reports.sync.token'));assert.match(tok,/^[0-9a-f]{64}$/);
 const cB=await ctxOf(b,M);const B=await open(cB,true);await stateIs(B,/ok/);assert.equal(await B.$$eval('.rp-item',L=>L.length),0);
 await B.click('#syD summary');await B.fill('#syNew',tok);await B.click('#bLink');await B.waitForFunction(()=>document.querySelectorAll('.rp-item').length===3,null,{timeout:15000});ok('device B links token → sees all 3 reports');
 /* حذف من A يوصل B */
 await A.click('.rp-item:first-child [data-a="del"]');await A.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2);await stateIs(A,/ok/);await new Promise(r=>setTimeout(r,700));
 await B.click('#bSy');await B.waitForFunction(()=>document.querySelectorAll('.rp-item').length===2,null,{timeout:15000});ok('delete on A → disappears on B');
 /* خطأ سيرفر */
 M.st.mode='500';await A.fill('#nm','x');await A.click('#bSave');await A.waitForFunction(()=>document.querySelectorAll('.rp-item').length===3);await stateIs(A,/error/);const te=await A.textContent('#syT');assert.match(te,/500.*boom/);assert.equal(await A.$$eval('.rp-item',L=>L.length),3);ok('server 500: real error text, local report kept');
 if(SHOTS&&name==='webkit'){await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:SHOTS+'/sync_error_raw.png'})}
 M.st.mode='ok';await A.click('#bSy');await stateIs(A,/ok/);ok('recovers after server returns');
 /* إيقاف */
 await A.click('#bSyOn');await stateIs(A,/off/);const c0=M.st.calls.length;await A.fill('#nm','y');await A.click('#bSave');await A.waitForFunction(()=>document.querySelectorAll('.rp-item').length===4);await new Promise(r=>setTimeout(r,1500));assert.equal(M.st.calls.length,c0);ok('disabled: no requests, save still works');
 /* من غير إعداد */
 const cC=await ctxOf(b,M,null);const C=await open(cC,true);await C.fill('#nm','محلي');await C.click('#bSave');await C.waitForSelector('.rp-item');assert.equal(await C.isVisible('#sync'),false);assert.equal(await C.isVisible('#syD'),false);ok('unconfigured: no sync UI, saving works');
 assert.deepEqual(errs,[],'JS errors: '+errs.join('|'));
 await b.close();M.stop();return n}
(async()=>{let t=0;for(const bt of [chromium,webkit])t+=await run(bt);console.log('reports-sync e2e: '+t+' checks PASS');process.exit(0)})().catch(e=>{console.error('FAIL',e);process.exit(1)});
