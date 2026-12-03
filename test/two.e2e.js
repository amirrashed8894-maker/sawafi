/* v2.6.0: الأصناف = سطور الصوافي (المثبّتة 12/11 باليت) والعبوات بكود التكاليف (كراتين صحيحة بوزن 7 ك).
   v2.9.3: الأرقام على DEF الجديد (فرزة 8 ج/كجم، هالك 3.5%) — اتحسبت من التطبيق بعد التغيير.
   v2.1.0 القرار في الاتجاهين (Playwright): نفس الأرقام في الرئيسية وتقرير القرار. v2.8.1: صفحة التكاليف للتكاليف بس (مفيش صندوق قرار)، وتغيير الخام هناك بيظهر في الرئيسية. Chromium ديسكتوب وموبايل + WebKit آيفون. */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');const fs=require('fs');
const URL=process.env.URL||'http://localhost:8765/';const OUT=process.env.OUT||'';
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
/* v2.9.5 (أمير t35u): المثبّت 10 + 11 = 21 باليت = حاوية واحدة، وزن 7 ك من التكاليف، والبراد مخفي لحد ما يطلب «＋ قارن بالبراد» */
const cells=(pg,host)=>pg.$$eval(host+' #twoSell tr[data-two]',L=>L.map(r=>[r.querySelector('.two-a').innerText.trim()].concat(r.querySelector('.two-b')?[r.querySelector('.two-b').innerText.trim()]:[])));
const bigs=(pg,host)=>pg.$$eval(host+' #twoBuy .two-k b',L=>L.map(b=>b.innerText.replace(/[^\d.,-]/g,'')));
const curRow=(pg,host)=>pg.$eval(host+' .sc-p.on tr.cur',r=>[...r.cells].map(c=>c.innerText.replace(/◀\s*/,'').trim()));
const nRows=(pg,host)=>pg.$$eval(host+' .sc-p.on .sc-t tr:not(.h)',L=>L.length);
const fits=(pg,host)=>pg.$eval(host+' .scen',e=>[...e.querySelectorAll('.sc-p.on table')].every(t=>t.scrollWidth<=t.parentElement.clientWidth+1)&&e.scrollWidth<=e.clientWidth+1);
async function scenCheck(pg,host,cmp){assert.strictEqual(await pg.$$eval(host+' .sc-p.on',L=>L.length),1);assert.strictEqual(await nRows(pg,host),15,'15 rows');
 assert.deepStrictEqual(await curRow(pg,host),['22.00','17.89','+9,624','+198,055'],'container open-top current');assert.ok(await fits(pg,host),'scen fits width');
 if(!cmp)assert.strictEqual(await pg.$(host+' [data-sc-m]'),null,'مفيش اختيار براد من غير مقارنة');
 else{await pg.click(host+' [data-sc-m="براد"]');assert.deepStrictEqual(await curRow(pg,host),['22.00','17.55','+9,200','+207,377'],'براد open-top');
  await pg.click(host+' [data-sc-i="1"]');assert.deepStrictEqual(await curRow(pg,host),['18.00','13.41','+4,163','+103,223'],'براد closed');await pg.click(host+' [data-sc-m="حاوية"]')}
 await pg.click(host+' [data-sc-i="1"]');assert.deepStrictEqual(await curRow(pg,host),['18.00','13.73','+4,548','+102,958'],'container closed');
 const first=await pg.$eval(host+' .sc-p.on .sc-t tr:nth-child(2)',r=>r.cells[0].innerText);assert.ok(first.startsWith('11.00'),'−7 row '+first);
 assert.ok(await fits(pg,host),'fits after toggle');await pg.click(host+' [data-sc-i="0"]')}
async function run(bt,name,opts){const b=await launch(bt);const ctx=await b.newContext(opts);const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await pg.goto((URL.endsWith('/')?URL:URL+'/')+'icon-192.png');await pg.evaluate(()=>{const k='citrusCosts.v2';let S={};try{const p=JSON.parse(localStorage.getItem(k)||'null');S=(p&&p.S)||p||{}}catch(e){}S.bank=0;localStorage.setItem(k,JSON.stringify({ver:2,t:Date.now(),S}))});await pg.goto(URL);await pg.waitForSelector('#twoBody #twoSell');
 /* v2.9.5: خطة 10+11 = 21 باليت = حاوية واحدة؛ الحاوية بس (البراد مخفي) */
 assert.deepStrictEqual(await cells(pg,'#twoBody'),[['16.97'],['15.62']],'home ①');assert.deepStrictEqual(await bigs(pg,'#twoBody'),['15.61'],'home ②');assert.match(await pg.textContent('#twoBody'),/النولون 2,800\$ × 1 حاوية/,'home ×1');
 assert.doesNotMatch(await pg.textContent('#twoBody'),/البراد/);assert.match(await pg.textContent('#be .be-modes'),/الحاوية/);
 // بارز: فوق الأزرار والتفاصيل، وظاهر في أول شاشة على الديسكتوب
 const y=await pg.$eval('#two',e=>e.getBoundingClientRect().top),yb=await pg.$eval('#be',e=>e.getBoundingClientRect().top);assert.ok(y<yb,'two above details');
 if(OUT&&name==='chromium-desktop'){await pg.screenshot({path:OUT+'two-home-top.png'});}
 if(OUT&&name==='webkit-iphone'){await pg.screenshot({path:OUT+'two-home-iphone.png',fullPage:false});await pg.locator('#two').screenshot({path:OUT+'two-home-iphone-box.png'})}
 // نفس الأرقام = KPI الرئيسية
 assert.ok((await pg.textContent('#beKpi')).includes('15.61'));assert.doesNotMatch(await pg.textContent('#beKpi'),/البراد/);
 await scenCheck(pg,'#twoBody',false);
 if(OUT&&name==='webkit-iphone'){await pg.locator('#scen').screenshot({path:OUT+'scen-home-iphone.png'})}
 if(OUT&&name==='chromium-desktop'){await pg.locator('#scen').screenshot({path:OUT+'scen-home.png'})}
 // تقرير القرار
 await pg.click('#bDecReport');await pg.waitForSelector('#pages .page');const p1=await pg.$eval('#pages .page',e=>e.innerText);
 const all=await pg.$eval('#pages',e=>e.innerText);['③ التكاليف وأسعار البيع','③ سيناريوهات سعر البيع','198,055','102,958'].forEach(s=>assert.ok(all.includes(s),'report ③ '+s));
 ['① سعر تعادل البيع','② سعر التعادل لشراء الخام','16.97','15.62','15.61'].forEach(s=>assert.ok(p1.includes(s),'report p1 '+s));['207,377','17.19','البراد'].forEach(s=>assert.ok(!all.includes(s),'براد في التقرير من غير طلب '+s));
 const over=await pg.$$eval('#pages .page',L=>L.filter(p=>{const pc=p.querySelector('.pc');const r=pc.getBoundingClientRect(),q=p.getBoundingClientRect();return (r.bottom-q.top)*(1123/q.height)>1123-50}).length);assert.strictEqual(over,0,'report overflow');
 if(OUT&&name==='chromium-desktop'){const L=await pg.$$('#pages .page');await L[0].evaluate(e=>e.style.transform='none');await L[0].screenshot({path:OUT+'two-report-p1.png'})}
 await pg.click('#rClose');
 /* «＋ قارن بالبراد» بيظهر عمود البراد في ① و② والسيناريوهات والتقرير، ويتحفظ */
 await pg.click('[data-ha="cmp"]');await pg.waitForTimeout(250);
 assert.deepStrictEqual(await cells(pg,'#twoBody'),[['16.97','17.19'],['15.62','15.82']],'① + براد');assert.deepStrictEqual(await bigs(pg,'#twoBody'),['15.61','15.28'],'② + براد');
 await scenCheck(pg,'#twoBody',true);
 await pg.click('#bDecReport');await pg.waitForSelector('#pages .page');{const all2=await pg.$eval('#pages',e=>e.innerText);['207,377','17.19','15.28'].forEach(s=>assert.ok(all2.includes(s),'تقرير + براد '+s))}await pg.click('#rClose');
 await pg.reload();await pg.waitForSelector('#twoBody #twoSell');assert.strictEqual((await cells(pg,'#twoBody'))[0].length,2,'المقارنة اتحفظت');
 await pg.click('[data-ha="cmp"]');await pg.waitForTimeout(250);assert.strictEqual((await cells(pg,'#twoBody'))[0].length,1,'قفل المقارنة');
 // v2.8.1: صفحة التكاليف بقت للتكاليف بس — صندوق القرار اتشال، والأرقام لسة بتروح للرئيسية
 await pg.click('.appnav a[data-nav="costs"]');await pg.waitForSelector('#sum .egp');
 assert.strictEqual(await pg.$('#costsDec'),null,'مفيش صندوق قرار في التكاليف');
 assert.doesNotMatch(await pg.textContent('#app'),/سعر تعادل البيع|سعر التعادل لشراء الخام|قرار الشراء/);
 await pg.fill('input[data-k="raw"]','12');await pg.waitForTimeout(250);
 const ton12=await pg.textContent('#sum .egp');
 await pg.click('.appnav a[data-nav="home"]');await pg.waitForSelector('#twoBody #twoSell');await pg.waitForTimeout(200);
 const c12=await cells(pg,'#twoBody');assert.ok(+c12[0][0]>16.97&&+c12[1][0]>15.62,'home ① اتحدث بعد تغيير الخام في التكاليف '+c12);
 assert.ok((await pg.textContent('#twoBody #twoSell')).includes('12.00'));
 await pg.fill('input[data-h="raw"]','10');await pg.waitForTimeout(150);assert.deepStrictEqual((await cells(pg,'#twoBody'))[0],['16.97']);
 await pg.fill('input[data-h="items.0.p"]','23');await pg.waitForTimeout(150);const b23=await bigs(pg,'#twoBody');assert.ok(+b23[0]>15.61);
 // تقرير التكاليف من غير أرقام القرار
 await pg.click('.appnav a[data-nav="costs"]');await pg.waitForSelector('#bReport');
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.$eval('#pages',e=>e.innerText);['سعر تعادل البيع','سعر التعادل لشراء الخام','قرار الشراء','سيناريوهات'].forEach(s=>assert.ok(!rt.includes(s),'costs report has «'+s+'»'));
 await pg.click('#rClose');
 // أول فتح من غير بيانات صوافي: صفحة التكاليف لسة بتحسب
 await pg.evaluate(()=>{['safiNetback.v2','safiNetback.v2.mirror','decision.v1','decision.v1.mirror'].forEach(k=>localStorage.removeItem(k))});await pg.reload();await pg.waitForSelector('#sum .egp');
 assert.ok(/[\d,]+\.\d{2}/.test(await pg.textContent('#sum .egp')),'costs result '+await pg.textContent('#sum .egp'));
 assert.strictEqual(await pg.$('#costsDec'),null);
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ two',name)}
(async()=>{await run(chromium,'chromium-desktop',{viewport:{width:1100,height:900}});await run(chromium,'chromium-mobile',Object.assign({},IPH,{userAgent:undefined}));await run(webkit,'webkit-iphone',IPH);console.log('two passed')})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
