/* v2.9.1 — غطاء باليت في الصفحة والتقرير (مناديل اتشالت؛ جامبو 80 وبلاستيك 8ك 120). */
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
 await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});
 const live=await pg.textContent('#coverRow .coverlive');
 assert.ok(/980/.test(live),'صافي 980 '+live);
 /* مناديل اتشالت؛ جامبو 80 → غطاء 70؛ بلاستيك 8 ك 120 → 93.33؛ الخانات قابلة للتعديل */
 await seed(pg,{cover:{on:false}});await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});
 const supNames=await pg.textContent('#supt');
 assert.doesNotMatch(supNames,/مناديل/);
 const supTot=num(await pg.textContent('#supTot'));
 assert.ok(Math.abs(supTot-1328)<0.05,'مستلزمات 1328 '+supTot);
 await pg.evaluate(()=>{const d=document.querySelector('#advVar');if(d&&!d.open)d.open=true});
 assert.strictEqual(await pg.$('#vart [data-napkin]'),null,'مفيش علم مناديل');

 const Jb=JSON.parse(JSON.stringify(CDEF));const ij=Jb.pk.findIndex(p=>p[0]==='صندوق بلاستيك جامبو 15 ك');Jb.pkg=ij;Jb.cover={price:42,n:2};
 await seed(pg,Jb);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tJ=num(await pg.textContent('#sum .egp'));
 await seed(pg,Object.assign({},Jb,{cover:{on:false}}));await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const tJoff=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((tJ-tJoff)-70)<0.05,'جامبو +70 '+tJoff+' → '+tJ);
 await seed(pg,Jb);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.click('#advPk summary');
 const cppSel='input[data-t="pk:'+ij+':3"]';
 assert.strictEqual(num(await pg.inputValue(cppSel)),80,'جامبو 80');
 await pg.fill(cppSel,'100');await pg.locator(cppSel).blur();await pg.waitForTimeout(150);
 const tJ2=num(await pg.textContent('#sum .egp'));
 /* v2.9.5: صندوق/باليت بيغيّر صافي الحاوية كمان (21 × 100 × 15 = 31.5 طن) — الغطاء 84/1.5 = 56 ج/طن، والرقم = المحرك بالظبط */
 {const X=JSON.parse(JSON.stringify(Jb));X.pk[ij][3]=100;const rX=E.calcDisc(X),rOff=E.calcDisc(Object.assign(JSON.parse(JSON.stringify(X)),{cover:{on:false}}));
  assert.strictEqual(rX.net,31500);assert.ok(Math.abs(rX.cover.used-56)<1e-9,'غطاء 56');assert.ok(Math.abs(rX.ton-rOff.ton-56)<1e-9);
  assert.ok(Math.abs(tJ2-rX.ton)<0.006,'تعديل صندوق/باليت 100 → '+tJ2+' vs '+rX.ton);
  assert.match(await pg.textContent('#netAuto'),/31,500 كجم/)}

 const P8=JSON.parse(JSON.stringify(CDEF));const i8=P8.pk.findIndex(p=>p[0]==='صندوق بلاستيك 8 ك');P8.pkg=i8;P8.cover={price:42,n:2};
 await seed(pg,P8);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const t8=num(await pg.textContent('#sum .egp'));
 await seed(pg,Object.assign({},P8,{cover:{on:false}}));await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const t8off=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((t8-t8off)-(84/0.9))<0.05,'8ك +93.33 '+t8off+' → '+t8);
 await seed(pg,P8);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});
 const priceSel='input[data-cover="price"]';
 await pg.fill(priceSel,'21');await pg.locator(priceSel).blur();await pg.waitForTimeout(150);
 const t8p=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs((t8p-t8off)-(42/0.9))<0.05,'تعديل سعر الغطاء 21 → 46.67 '+t8p);
 await pg.click('#advPk summary');
 const chk=pg.locator('input[data-coverpk="'+i8+'"]');
 assert.ok(await chk.isChecked(),'علم الغطاء على 8ك');
 await chk.uncheck();await pg.waitForTimeout(150);
 const t8flag=num(await pg.textContent('#sum .egp'));
 assert.ok(Math.abs(t8flag-t8off)<0.05,'قفّل العلم → نفس المتوقف '+t8flag);
 /* التقرير: غطاء في المستلزمات */
 await seed(pg,S);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');
 await pg.waitForFunction(()=>document.querySelector('#pages .pagewrap:last-child .page .in-sup'),null,{timeout:8000});
 const supTxt=await pg.textContent('#pages .pagewrap:last-child .page .in-sup');
 assert.match(supTxt,/غطاء باليت/);assert.ok(/85\.71|85,71/.test(supTxt)||/85\.7/.test(supTxt),'تقرير غطاء '+supTxt);
 await pg.click('#rClose');
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-cover',bt.name())}
 console.log('costs-cover passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
