/* v2.9.7 — قايمة مصدر التكلفة في الصوافي (أمير t45u): التكلفة الحالية + التقارير المحفوظة اللي فيها لقطة تكاليف،
   الاختيار بيحمّل أرقام اللقطة من غير ما يعدّل صفحة التكاليف، المصدر ظاهر، آخر اختيار بيتحفظ،
   المحذوف/التالف بيرجع للحالي، والبحث يشتغل مع 520 تقرير. Chromium + WebKit، 390 و desktop.
   شغّل: URL=… PW=… node test/safi-cost-picker.e2e.js (SHOTS=فولدر للصور) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const SHOTS=process.env.SHOTS||'';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const VPS=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],['desk',{viewport:{width:1280,height:900}}]];
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const costIn=i=>'input[data-t="lines:'+i+':6"]';
const OT=23804.68,CL=22427.85,BASE=23050.85;
function mix(C,raw,bank){const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.variety='برتقال أبوسرة تلوين';S.raw=raw;S.cull=0.49;S.loss=0.035;S.cullP=8;S.rawBy={'برتقال أبوسرة تلوين':raw};S.sm=Object.assign(S.sm||{},{p:0.055});S.mix=[{i:1,pal:10},{i:0,pal:11}];S.pkg=1;S.nC=1;if(bank!=null)S.bank=bank;S.date='2026-12-02';return S}
function wrap(S){return JSON.stringify({ver:2,t:Date.now(),S})}
function mkReport(id,name,S,u){return {id,name,t:u||Date.now(),u:u||Date.now(),ver:'2.9.6',data:{'citrusCosts.v2':wrap(S)},sum:{variety:S.variety,raw:S.raw,lines:[{pk:'كرتون أوبن توب 7 ك'},{pk:'كرتون مقفول 7 ك'}]}}}
async function putReports(pg,list){await pg.evaluate(async a=>{await new Promise((res,rej)=>{const op=indexedDB.open('sawafi-reports',1);
 op.onupgradeneeded=()=>{if(!op.result.objectStoreNames.contains('r'))op.result.createObjectStore('r',{keyPath:'id'})};
 op.onsuccess=()=>{const t=op.result.transaction('r','readwrite');a.forEach(r=>t.objectStore('r').put(r));t.oncomplete=()=>res();t.onerror=()=>rej(t.error)};
 op.onerror=()=>rej(op.error)})},list)}
async function delReport(pg,id){await pg.evaluate(id=>new Promise((res,rej)=>{const op=indexedDB.open('sawafi-reports',1);op.onsuccess=()=>{const t=op.result.transaction('r','readwrite');t.objectStore('r').delete(id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)};op.onerror=()=>rej(op.error)}),id)}
async function seed(pg,opts){const o=opts||{};await pg.goto(URL+'icon-192.png');
 await pg.evaluate(([C,raw,bank,sel])=>{localStorage.clear();const S=JSON.parse(JSON.stringify(C));
  /* mix helper inlined via passed state */ localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S:Object.assign(S,{usd:53.5,variety:'برتقال أبوسرة تلوين',raw,cull:0.49,loss:0.035,cullP:8,rawBy:{'برتقال أبوسرة تلوين':raw},sm:Object.assign(S.sm||{},{p:0.055}),mix:[{i:1,pal:10},{i:0,pal:11}],pkg:1,nC:1,bank:bank==null?0.4:bank,date:'2026-12-02'})}));
  if(sel)localStorage.setItem('safiCostSrc.v1',sel);
 },[CDEF,o.raw==null?11.1:o.raw,o.bank,o.sel||null]);
 if(o.reports&&o.reports.length)await putReports(pg,o.reports)}
async function waitPicker(pg){await pg.waitForSelector('#costSrc:not([hidden]) #csBtn',{timeout:10000});await pg.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady(),null,{timeout:10000})}
async function lineTons(pg){return [num(await pg.inputValue(costIn(0))),num(await pg.inputValue(costIn(1)))]}
async function shot(pg,bt,vn,name){if(!SHOTS||bt!==webkit||vn!=='phone')return;await pg.evaluate(()=>{document.querySelectorAll('body *').forEach(x=>{const s=getComputedStyle(x);if(s.position==='fixed'&&x.offsetHeight<140&&!x.classList.contains('appnav'))x.style.display='none'})});
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(200);
 const box=await pg.$('#costSrc');const clip=box?await box.boundingBox():null;
 const path=SHOTS+'/'+name;if(clip){const pad=12;await pg.screenshot({path,clip:{x:Math.max(0,clip.x-pad),y:Math.max(0,clip.y-pad),width:Math.min(1800,clip.width+pad*2),height:Math.min(1800,clip.height+pad*2+8)}})}else await pg.screenshot({path,fullPage:false})}

(async()=>{let n=0;for(const bt of [chromium,webkit])for(const [vn,vp] of VPS){const tag=bt.name()+' '+vn;const b=await launch(bt);const ctx=await b.newContext(vp);const errs=[];const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 const orig=mix(CDEF,11.1,0.4),cur=mix(CDEF,15,0);
 const rep=mkReport('r-pdf','مثال PDF خلطة 21 باليت',orig,Date.parse('2026-12-03T05:19:00Z'));
 /* 1) التكلفة الحالية من غير تقارير = سلوك النهاردة، وأرقام الخلطة */
 await seed(pg,{raw:11.1,bank:0.4});await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.strictEqual((await pg.textContent('#sum .egp')).replace(/[^\d.]/g,''),'23050.85','أساسي التكاليف');
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');await waitPicker(pg);
 let tons=await lineTons(pg);assert.strictEqual(tons[0],OT,'أوبن توب من الحالي');assert.strictEqual(tons[1],CL,'مقفول من الحالي');
 assert.match(await pg.textContent('#csActive'),/التكلفة الحالية/);
 assert.match(await pg.textContent('#csBtn'),/التكلفة الحالية/);
 assert.strictEqual(await pg.evaluate(()=>SFAPP.costSrc().kind),'current');

 /* 2) احفظ اللقطة (زي صفحة التقارير)، غيّر التكلفة الحالية، اختار التقرير — الأرقام ترجع للأصل، والتكاليف ما تتغيرش */
 await seed(pg,{raw:15,bank:0,reports:[rep]});
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const curTon=num(await pg.textContent('#sum .egp'));assert.ok(Math.abs(curTon-BASE)>1000,'الحالي اتغيّر '+curTon);
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');await waitPicker(pg);
 tons=await lineTons(pg);assert.notStrictEqual(tons[0],OT,'الحالي مختلف عن اللقطة');
 assert.ok((await pg.textContent('#csBtn')).indexOf('مثال PDF')<0);
 await shot(pg,bt,vn,'01_safi_picker_closed.jpg');
 await pg.click('#csBtn');await pg.waitForSelector('#csDrop:not([hidden])');
 assert.match(await pg.textContent('#csList'),/مثال PDF خلطة 21 باليت/);
 assert.match(await pg.textContent('#csList'),/برتقال أبوسرة تلوين/);
 assert.match(await pg.textContent('#csList'),/أوبن توب 7/);
 await shot(pg,bt,vn,'02_safi_picker_open.jpg');
 await pg.click('[data-cs="r-pdf"]');
 await pg.waitForFunction(()=>SFAPP.costSrc().kind==='report'&&SFAPP.costSrc().id==='r-pdf',null,{timeout:8000});
 tons=await lineTons(pg);assert.strictEqual(tons[0],OT,'أوبن توب من التقرير');assert.strictEqual(tons[1],CL,'مقفول من التقرير');
 assert.match(await pg.textContent('#csActive'),/مثال PDF خلطة 21 باليت/);
 assert.match(await pg.textContent('[data-achost="0"]'),/من تقرير «مثال PDF خلطة 21 باليت»/);
 const live=await pg.evaluate(()=>JSON.parse(localStorage.getItem('citrusCosts.v2')).S.raw);
 assert.strictEqual(live,15,'صفحة التكاليف ما اتعدلتش');
 /* نتأكد من صفحة التكاليف بعد الاختيار */
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 assert.ok(Math.abs(num(await pg.textContent('#sum .egp'))-curTon)<0.02,'التكاليف فضلت على الحالي');
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');await waitPicker(pg);
 tons=await lineTons(pg);assert.strictEqual(tons[0],OT);assert.strictEqual(tons[1],CL);
 assert.strictEqual(await pg.evaluate(()=>localStorage.getItem('safiCostSrc.v1')),'r-pdf','اتحفظ الاختيار');
 await shot(pg,bt,vn,'03_safi_picker_selected.jpg');

 /* 3) تقرير محذوف → رجوع للحالي مع رسالة */
 await delReport(pg,'r-pdf');await pg.reload();await pg.waitForSelector('#lt');await waitPicker(pg);
 assert.strictEqual(await pg.evaluate(()=>SFAPP.costSrc().kind),'current');
 assert.match(await pg.textContent('#csNote'),/اتحذف|مش موجود/);
 tons=await lineTons(pg);assert.notStrictEqual(tons[0],OT,'رجّع لأرقام الحالي المتغيّر');

 /* 4) تقرير تالف + بحث في 520 */
 const bad=mkReport('r-bad','تقرير تالف',orig);bad.data={'citrusCosts.v2':'{not json'};
 const many=[];for(let i=1;i<=520;i++)many.push(mkReport('r'+i,'تقرير '+i,i===417?Object.assign(mix(CDEF,11.1,0.4),{variety:'يوسفي'}):orig,i));
 many.push(bad);
 await seed(pg,{raw:15,bank:0,reports:many,sel:'r-bad'});
 await pg.goto(URL+'safi.html');await pg.waitForSelector('#lt');await waitPicker(pg);
 assert.strictEqual(await pg.evaluate(()=>SFAPP.costSrc().kind),'current','التالف ما يتختارش');
 assert.match(await pg.textContent('#csNote'),/صالحة|تالف|لقطة|اتحذف|مش موجود/);
 await pg.click('#csBtn');await pg.waitForSelector('#csDrop:not([hidden]) #csQ');
 const listed=await pg.$$eval('#csList [data-cs]',L=>L.filter(x=>x.getAttribute('data-cs')!=='current').length);
 assert.ok(listed>=500,'القايمة تستوعب العدد '+listed);
 assert.strictEqual(await pg.$('[data-cs="r-bad"]'),null,'التالف مش في القايمة');
 await pg.fill('#csQ','تقرير 417');
 await pg.waitForFunction(()=>document.querySelectorAll('#csList [data-cs]').length===2,null,{timeout:5000});/* الحالي + نتيجة */
 const names=await pg.$$eval('#csList [data-cs]',L=>L.map(x=>x.getAttribute('data-cs')));
 assert.deepStrictEqual(names,['current','r417']);
 await pg.fill('#csQ','يوسفي');
 await pg.waitForFunction(()=>[...document.querySelectorAll('#csList [data-cs]')].some(x=>x.getAttribute('data-cs')==='r417'),null,{timeout:5000});
 await pg.click('[data-cs="r417"]');
 await pg.waitForFunction(()=>SFAPP.costSrc().id==='r417',null,{timeout:8000});
 assert.match(await pg.textContent('#csActive'),/تقرير 417/);

 assert.deepStrictEqual(errs,[],errs.join(' | '));await b.close();n++;console.log('✓ safi-cost-picker',tag)}
 console.log('safi-cost-picker passed',n)})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
