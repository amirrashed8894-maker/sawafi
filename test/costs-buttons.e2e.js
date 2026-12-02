/* v2.9.5 — صفحة التكاليف زرار زرار (أمير 2/12): إصدار التقرير، اختيار العبوات من متعدد، إضافة/شيل عبوة، الباليتات، كرتون/باليت، كجم/كرتونة،
   الشريط اللي تحت، PDF/طباعة. كل خطوة بتتطابق مع المحرك (costs-core.js). Chromium + WebKit، 390 وديسكتوب. شغّل: URL=… PW=… node test/costs-buttons.e2e.js */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));const f2=x=>Number(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const DEV={phone:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},desk:{viewport:{width:1280,height:900}}};
const RES=[];const ok=(tag,name,cond,info)=>{RES.push((cond?'PASS ':'FAIL ')+tag+' · '+name+(info?' · '+info:''));assert.ok(cond,tag+' '+name+' '+(info||''))};
(async()=>{for(const bt of [chromium,webkit])for(const dn of ['phone','desk']){const tag=bt.name()+'/'+dn;const b=await launch(bt);
 const ctx=await b.newContext(DEV[dn]);await ctx.addInitScript(()=>{window.__share=0;window.__print=0;try{Object.defineProperty(navigator,'share',{value:()=>{window.__share++;return Promise.resolve()},configurable:true});Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true})}catch(e){}window.print=()=>{window.__print++}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
 const eng=()=>pg.evaluate(()=>{const r=CCAPP.calc();return {ton:r.ton,net:r.net,pal:r.netInfo&&r.netInfo.pal,miss:r.netMiss}});
 const shown=async()=>num(await pg.textContent('#sum .egp'));const same=async n=>{const e=await eng();ok(tag,n+' = المحرك',Math.abs(await shown()-Math.round(e.ton*100)/100)<0.006,f2(e.ton));return e};
 const on=()=>pg.$$eval('#pkgs .chip.on[data-p]',L=>L.map(x=>x.textContent.trim()));
 const chip=n=>pg.click('#pkgs [data-p] >> text="'+n+'"').then(()=>pg.waitForTimeout(150));
 /* اختيار من متعدد */
 ok(tag,'افتراضي عبوة واحدة',JSON.stringify(await on())===JSON.stringify(['كرتون مقفول 7 ك']));
 await chip('كرتون مقفول 7 ك');ok(tag,'آخر عبوة ما تتشالش',(await on()).length===1);
 await chip('كرتون أوبن توب 7 ك');let e=await same('ضغط أوبن توب → خلطة');ok(tag,'عبوتين معلّمين',(await on()).length===2);ok(tag,'21 باليت = 11 + 10',e.pal===21&&e.net===11*154*7+10*140*7,e.net);
 ok(tag,'صفين في الخلطة',(await pg.$$('#mix .mixr')).length===2);
 /* الباليتات / كرتون/باليت / كجم/كرتونة */
 const fill=async(sel,v)=>{await pg.fill(sel,String(v));await pg.locator(sel).blur();await pg.waitForTimeout(150)};
 await fill('#mix input[data-mixpal="1"]',12);e=await same('باليتات أوبن توب 12');ok(tag,'صافي = 11×154×7 + 12×140×7',e.net===11*154*7+12*140*7,e.net);
 await fill('#mix input[data-mixbpp="1"]',150);e=await same('كرتون/باليت 150');ok(tag,'صافي = … + 12×150×7',e.net===11*154*7+12*150*7,e.net);
 await fill('#mix input[data-mixkg="1"]',7.5);e=await same('كجم/كرتونة 7.5');ok(tag,'صافي = … + 12×150×7.5',e.net===11*154*7+12*150*7.5,e.net);
 await fill('#mix input[data-mixpal="1"]','abc');ok(tag,'باليتات غلط = أحمر',await pg.$eval('#mix input[data-mixpal="1"]',x=>x.classList.contains('bad')));await fill('#mix input[data-mixpal="1"]',10);
 /* + عبوة كمان / شيل */
 await pg.click('#bMixAdd');await pg.waitForSelector('#mixPick [data-mixadd]');await pg.click('#mixPick [data-mixadd] >> text="صندوق بلاستيك 5 ك ملوّن"');await pg.waitForTimeout(150);
 e=await same('+ عبوة كمان (5 ك)');ok(tag,'3 عبوات وكلها 21 باليت',(await on()).length===3&&e.pal===21,String(e.pal));
 await pg.click('#mix [data-mixdel] >> nth=2');await pg.waitForTimeout(150);ok(tag,'× شيل من الخلطة',(await on()).length===2);await same('بعد الشيل');
 await chip('كرتون أوبن توب 7 ك');ok(tag,'ضغط عبوة معلّمة بيشيلها',JSON.stringify(await on())===JSON.stringify(['كرتون مقفول 7 ك']));e=await same('رجوع لعبوة واحدة');ok(tag,'22,638 كجم',e.net===22638);
 /* + عبوة جديدة */
 await pg.click('#addPk');await pg.waitForSelector('#pkAdd:not([hidden])');await pg.fill('#pkAdd [data-npk="n"]','كرتون تجربة 10 ك');await pg.fill('#pkAdd [data-npk="w"]','10');await pg.fill('#pkAdd [data-npk="b"]','100');await pg.fill('#pkAdd [data-npk="p"]','40');await pg.click('#bPkOk');await pg.waitForTimeout(200);
 ok(tag,'+ عبوة جديدة ظهرت',(await pg.textContent('#pkgs')).includes('كرتون تجربة 10 ك'));
 /* الشريط اللي تحت: ظاهر وإنت فوق، نفس الرقم، ويختفي عند النتيجة */
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(300);const bar=await pg.$eval('#liveBar',x=>({h:x.hidden,t:x.querySelector('#lbEgp').textContent}));
 ok(tag,'الشريط ظاهر فوق',!bar.h);ok(tag,'الشريط = النتيجة',num(bar.t)===await shown(),bar.t);
 await pg.click('#lbGo');await pg.waitForTimeout(700);ok(tag,'«النتيجة ↓» بتنزل والشريط بيختفي',await pg.$eval('#liveBar',x=>x.hidden));
 /* إصدار التقرير + PDF + طباعة */
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.$eval('#pages',x=>x.innerText);{const e2=await eng();ok(tag,"إصدار التقرير",rt.includes(f2(await shown()))&&rt.includes(f2(e2.net/1000)+" طن صافي (تلقائي)"),f2(e2.net/1000))}
 for(const [id,nm] of [['#rShare','PDF من التقرير'],['#rPrint','طباعة من التقرير']]){const s0=await pg.evaluate(()=>window.__share+':'+window.__print);await pg.click(id);await pg.waitForTimeout(1500);
  const s1=await pg.evaluate(()=>window.__share+':'+window.__print);ok(tag,nm,s1!==s0||!!(await pg.$('.psx')),s0+'→'+s1);await pg.evaluate(()=>{try{PdfShare.close()}catch(e){}});await pg.waitForTimeout(200)}
 await pg.click('#rClose');await pg.waitForTimeout(200);
 for(const [id,nm] of [['#bShare','PDF (تحت)'],['#bPrint','طباعة (تحت)']]){const s0=await pg.evaluate(()=>window.__share+':'+window.__print);await pg.click(id);await pg.waitForTimeout(1500);
  const s1=await pg.evaluate(()=>window.__share+':'+window.__print);ok(tag,nm,s1!==s0||!!(await pg.$('.psx')),s0+'→'+s1);await pg.evaluate(()=>{try{PdfShare.close()}catch(e){}const c=document.querySelector('#rClose');if(c&&c.offsetParent)c.click()});await pg.waitForTimeout(300)}
 ok(tag,'مفيش أخطاء JS',errs.length===0,errs.join('|'));ok(tag,'مفيش تمرير أفقي',await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await b.close();console.log('✓ costs-buttons',tag)}
 require('fs').writeFileSync(process.env.RES||'/tmp/costs-buttons.txt',RES.join('\n'));console.log('costs-buttons passed ('+RES.length+' checks)')})().catch(e=>{console.error('FAIL',e.stack);require('fs').writeFileSync(process.env.RES||'/tmp/costs-buttons.txt',RES.join('\n'));process.exit(1)});
