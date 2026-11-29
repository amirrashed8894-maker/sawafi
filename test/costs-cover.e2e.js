/* v2.9.0 — غطاء باليت ومناديل في الصفحة والتقرير. */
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
 /* مقفول 7: الغطاء شغّال افتراضيًا بس العبوة مستثناة — الرقم زي من غير غطاء */
 await seed(pg,{cover:{price:42,n:2}});await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tClosed=num(await pg.textContent('#sum .egp'));
 await seed(pg,{cover:{on:false}});await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tOff=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs(tClosed-tOff)<0.05,'مقفول 7 زي المتوقف '+tClosed+' vs '+tOff);
 /* أوبن توب + 140 صندوق: +85.71 ج/طن */
 const S=JSON.parse(JSON.stringify(CDEF));const i=S.pk.findIndex(p=>p[0]==='كرتون أوبن توب 7 ك');S.pk[i][3]=140;S.pkg=i;S.cover={price:42,n:2};S.usd=53.5;S.raw=11.75;S.variety='برتقال أبوسرة تلوين';S.cull=0.25;S.cullP=5;S.net=24000;
 await seed(pg,S);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tOn=num(await pg.textContent('#sum .egp'));
 await seed(pg,Object.assign({},S,{cover:{on:false}}));await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tOpenOff=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((tOn-tOpenOff)-84/(980/1000))<0.05,'أوبن توب +85.71 '+tOpenOff+' → '+tOn);
 await seed(pg,S);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.click('#advSup summary');
 const live=await pg.textContent('#coverRow .coverlive');
 assert.ok(/980/.test(live),'صافي 980 '+live);
 /* يوسفي: المستلزمات −170 */
 await seed(pg,{variety:'يوسفي',raw:9,cover:{on:false},rawBy:{'يوسفي':9}});
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const yOn=num(await pg.textContent('#sum .egp'));
 await seed(pg,{variety:'يوسفي',raw:9,cover:{on:false},rawBy:{'يوسفي':9},napkinBy:{'يوسفي':true}});
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const yOff=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((yOff-yOn)-170)<0.05,'يوسفي −170 '+yOff+' → '+yOn);
 /* التقرير: غطاء في المستلزمات */
 await seed(pg,S);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');
 await pg.waitForFunction(()=>document.querySelector('#pages .pagewrap:last-child .page .in-sup'),null,{timeout:8000});
 const supTxt=await pg.textContent('#pages .pagewrap:last-child .page .in-sup');
 assert.match(supTxt,/غطاء باليت/);assert.ok(/85\.71|85,71/.test(supTxt)||/85\.7/.test(supTxt),'تقرير غطاء '+supTxt);
 await pg.click('#rClose');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-cover',bt.name())}
 console.log('costs-cover passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
