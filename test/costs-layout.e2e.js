/* v2.9.4 — ترتيب صفحة التكاليف للإدخال (الشكل بس): كل المدخلات فوق بالترتيب
   (① الخام والفرزة: سعر الخام، نسبة الفرزة، سعر الفرزة، الهالك — ② التعبية اختيار من متعدد — ③ المستلزمات — ④ المحطة — ⑤ باقي المدخلات)
   والنتيجة وإصدار التقرير في آخر الصفحة. الأرقام ما بتتغيرش، وكل خانة قابلة للتعديل وبتتحفظ بعد إعادة التحميل.
   شغّل: python3 -m http.server 8765 ثم node test/costs-layout.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const DEV={phone:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},desk:{viewport:{width:1280,height:900}}};
async function seed(pg){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(C=>{
  const S=JSON.parse(JSON.stringify(C));
  S.net=24000;S.usd=54;S.sar=3.75;S.raw=11.1;S.cullP=8;S.loss=0.035;S.cull=0.49;S.pw=0;S.pkg=0;
  S.variety='برتقال أبوسرة تلوين';S.var[0][1]=2800;S.pk[0][2]=7.5;S.pk[1][2]=7.5;
  S.mix=[{i:0,pal:11,net:0},{i:1,pal:10,net:0}];/* v2.9.5: الخلطة بالباليتات (11 مقفول + 10 أوبن توب = 21) والصافي محسوب */
  const bi=S.sm.bx.findIndex(b=>b[0].indexOf('صندوق بلاستيك 5 ك')===0);
  S.sm.p=0.055;S.sm.price=12;S.sm.basis='kg';S.sm.box=bi;S.sm.oth=0;
  S.migCull8=1;S.migNapkin=1;S.date='2026-12-02';S.cover={price:42,n:2};
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
},CDEF)}
const fill=async(pg,sel,v)=>{await pg.fill(sel,String(v));await pg.locator(sel).blur();await pg.waitForTimeout(120)};
(async()=>{for(const bt of [chromium,webkit])for(const dn of ['phone','desk']){
 const b=await launch(bt);const ctx=await b.newContext(DEV[dn]);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await seed(pg);await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.match(await pg.textContent('#ver'),/v2\.9\.7/);
 /* 1) الأرقام زي ما هي: خلطة أبوسرة تلوين (مقفول 7 + أوبن توب 7) */
 /* v2.9.5: 11 مقفول (12.705 طن) + 10 أوبن توب (10.5 طن) = 23,205 كجم محسوب — كانت 23,363.44 على 12+12 طن ثابت */
 assert.strictEqual(num(await pg.textContent('#sum .egp')),23302.62,'الطن');assert.match(await pg.textContent('#netAuto'),/23,205 كجم · 21 باليت/);
 assert.strictEqual(num(await pg.textContent('#sum .usd')),431.53,'الدولار');
 assert.match(await pg.textContent('#sum'),/540,737\.36/,'الحاوية');
 /* 2) الترتيب: كل الخانات فوق، والنتيجة والتقرير في الآخر */
 const ord=await pg.evaluate(()=>{const y=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect().top+scrollY:null};
  const k=n=>y('input[data-k="'+n+'"]');
  return {raw:k('raw'),cull:k('cull'),cullP:k('cullP'),loss:k('loss'),pk:y('#pkgs'),mix:y('#mix'),sup:y('#advSup'),supIn:y('#supt input'),var:y('#advVar'),usd:k('usd'),net:k('nC'),date:y('input[data-date]'),disc:y('#advDisc'),out:y('#gOut'),rep:y('#bReport'),
   lastInput:Math.max(...[...document.querySelectorAll('#app input,#app select')].filter(e=>e.offsetParent&&!e.closest('details:not([open])')).map(e=>e.getBoundingClientRect().top+scrollY)),
   lastBtnId:(()=>{const L=[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent&&!e.closest('details:not([open])'));L.sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top);return L.slice(0,2).map(e=>e.id).join()})(),lastBtn:Math.max(...[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent&&!e.closest('details:not([open])')).map(e=>e.getBoundingClientRect().top+scrollY)),
   cards:[...document.querySelectorAll('#app>section,#app>details')].map(e=>e.id)}});
 const seq=['raw','cull','cullP','loss','pk','mix','sup','var','usd','out'];
 for(let i=1;i<seq.length;i++)assert.ok(ord[seq[i]]>ord[seq[i-1]],'الترتيب '+seq[i-1]+' ثم '+seq[i]+' '+JSON.stringify(ord));
 assert.ok(ord.supIn>ord.sup&&ord.var>ord.supIn,'المستلزمات ثم المحطة');
 assert.ok(ord.rep>ord.lastInput,'إصدار التقرير بعد كل الخانات '+ord.rep+' '+ord.lastInput);
 assert.ok(/^(bShare,bPrint|bPrint,bShare)$/.test(ord.lastBtnId),'آخر أزرار الصفحة PDF/طباعة تحت إصدار التقرير '+ord.lastBtnId);
 assert.ok(ord.net>ord.var&&ord.date>ord.net&&ord.disc>ord.date,'باقي المدخلات تحت المحطة');
 assert.deepStrictEqual(ord.cards,['gRaw','gPack','advSup','advVar','gMore','gOut']);
 /* اختيار التعبية متعدد: العبوتين المعلّمتين + تغيير */
 assert.strictEqual(await pg.$$eval('#pkgs .chip.on',L=>L.length),2);
 /* 3) كل خانة قابلة للتعديل (والنتيجة بتتحرك) وبتتحفظ بعد إعادة التحميل */
 const t0=num(await pg.textContent('#sum .egp'));
 await fill(pg,'#inputs2 input[data-k="raw"]',12);
 const t1=num(await pg.textContent('#sum .egp'));assert.ok(t1>t0,'سعر الخام بيحرّك النتيجة');
 await fill(pg,'#inputs2 input[data-k="cull"]',45);await fill(pg,'#inputs2 input[data-k="cullP"]',9);await fill(pg,'#inputs2 input[data-k="loss"]',4);
 await fill(pg,'#inputs input[data-k="usd"]',55);await fill(pg,'#inputs input[data-k="nC"]',2);
 await fill(pg,'input[data-mixpal="0"]',10);await fill(pg,'input[data-mixbpp="0"]',150);
 await fill(pg,'input[data-t="sup:0:1"]',600);await fill(pg,'input[data-t="var:0:1"]',2900);
 const t2=num(await pg.textContent('#sum .egp'));
 await pg.reload();await pg.waitForSelector('#sum .egp');
 assert.strictEqual(num(await pg.textContent('#sum .egp')),t2,'نفس النتيجة بعد إعادة التحميل');
 for(const [s,v] of [['#inputs2 input[data-k="raw"]',12],['#inputs2 input[data-k="cull"]',45],['#inputs2 input[data-k="cullP"]',9],['#inputs2 input[data-k="loss"]',4],['#inputs input[data-k="usd"]',55],['#inputs input[data-k="nC"]',2],['input[data-mixpal="0"]',10],['input[data-mixbpp="0"]',150],['input[data-t="sup:0:1"]',600],['input[data-t="var:0:1"]',2900]])
  assert.strictEqual(num(await pg.inputValue(s)),v,'اتحفظت '+s);
 /* 4) مفيش تمرير أفقي ولا خانة طالعة برا الشاشة */
 const ov=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(ov<=1,'تمرير أفقي '+ov);
 /* 5) التقرير بيطلع والأرقام فيه */
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.textContent('#pages');assert.match(rt,/ج\s*\/\s*طن|طن/);assert.strictEqual(errs.length,0,errs.join('|'));
 console.log('✓ costs-layout',bt===chromium?'chromium':'webkit',dn,'pass',t0,t1,t2);await b.close()}})().catch(e=>{console.error('FAIL',e);process.exit(1)});
