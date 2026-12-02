/* v2.9.4 (أمير t33u) — الوزن الصافي للكرتونة (كجم) ظاهر وقابل للتعديل لكل عبوة في التعبية: صف كل عبوة في الخلطة وصف العبوة الواحدة،
   نفس خانة جدول أسعار العبوات (بتتزامن)، بيتحفظ، وبيغيّر الأطنان (باليت × كرتون × كجم) وتكلفة العبوة وغطاء الباليت للطن والتقرير.
   التحقق بمعادلة مستقلة. شغّل: URL=… PW=… node test/costs-packweight.e2e.js */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const mkf=({C,kind})=>{const S=JSON.parse(JSON.stringify(C));Object.assign(S,{net:24000,usd:54,sar:3.75,raw:11.1,cullP:8,loss:0.035,cull:0.49,pw:0,pkg:0,variety:'برتقال أبوسرة تلوين',migCull8:1,migNapkin:1,date:'2026-12-02',cover:{price:42,n:2}});S.var[0][1]=2800;
 S.pk[0][2]=7.5;S.pk[1][2]=7.5;S.rawBy={'برتقال أبوسرة تلوين':11.1};
 if(kind==='live'){const bi=S.sm.bx.findIndex(b=>b[0].indexOf('صندوق بلاستيك 5 ك')===0);S.sm.p=0.055;S.sm.price=12;S.sm.basis='kg';S.sm.box=bi;S.sm.oth=0;S.mix=[{i:0,pal:11,net:0},{i:1,pal:10,net:0}]}/* v2.9.5: الخلطة بالباليتات */
 else if(kind==='pal'){S.mix=[{i:0,pal:12,net:0},{i:1,pal:11,net:0}]}
 else{S.pkg=1;delete S.mix}
 localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))};
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 const go=async kind=>{await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(mkf,{C:CDEF,kind});await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp')};
 const egp=async()=>num(await pg.textContent('#sum .egp'));
 const vis=async sel=>pg.$eval(sel,e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('details:not([open])')});
 /* 1) الخلطة (11 + 10 باليت = 23,205 كجم محسوب، v2.9.5): والوزن ظاهر في كل صف وفي خانات التعبية (مش جوه جدول مطوي) */
 await go('live');assert.strictEqual(await egp(),23302.62);
 for(const i of [0,1]){assert.ok(await vis('#gPack input[data-mixkg="'+i+'"]'),'خانة الوزن ظاهرة '+i);assert.strictEqual(num(await pg.inputValue('#gPack input[data-mixkg="'+i+'"]')),7.5)}
 /* 2) تعديل الوزن من صف الخلطة بيتزامن مع جدول الأسعار وبيتحفظ */
 await pg.click('#gPack input[data-mixkg="0"]');await pg.keyboard.press('Control+a');await pg.keyboard.type('8');await pg.waitForTimeout(150);
 assert.strictEqual(await pg.inputValue('#gPack input[data-mixkg="0"]'),'8','الكتابة ما بتقفلش');
 await pg.click('#advPk summary');assert.strictEqual(num(await pg.inputValue('input[data-t="pk:0:2"]')),8,'اتزامن مع الجدول');
 await pg.fill('input[data-t="pk:1:2"]','7');await pg.locator('input[data-t="pk:1:2"]').blur();await pg.waitForTimeout(150);
 assert.strictEqual(num(await pg.inputValue('#gPack input[data-mixkg="1"]')),7,'تعديل الجدول ظهر في صف الخلطة');
 await pg.reload();await pg.waitForSelector('#sum .egp');assert.strictEqual(num(await pg.inputValue('#gPack input[data-mixkg="0"]')),8);assert.strictEqual(num(await pg.inputValue('#gPack input[data-mixkg="1"]')),7);
 /* 3) خلطة بالباليتات: الطن = باليت × كرتون/باليت × كجم */
 await go('pal');const e0=await egp();
 const t0=await pg.$$eval('#gPack .mixr .mixqty .ltr',L=>L.map(x=>parseFloat(x.textContent)));// [طن1,%1,طن2,%2]
 assert.ok(Math.abs(t0[0]-12*154*7.5/1000)<0.006&&Math.abs(t0[2]-11*140*7.5/1000)<0.006,'أطنان قبل التعديل '+t0);
 await pg.fill('#gPack input[data-mixkg="0"]','8');await pg.locator('#gPack input[data-mixkg="0"]').blur();await pg.waitForTimeout(150);
 const t1=await pg.$$eval('#gPack .mixr .mixqty .ltr',L=>L.map(x=>parseFloat(x.textContent)));
 assert.ok(Math.abs(t1[0]-12*154*8/1000)<0.006,'12 باليت × 154 × 8 = 14.78 طن '+t1);assert.ok(Math.abs(t1[2]-t0[2])<1e-9);
 assert.ok(await egp()!==e0,'التكلفة اتغيرت');
 /* 4) عبوة واحدة (أوبن توب 7: 140 كرتونة، 32 ج): تكلفة العبوة وغطاء الباليت للطن — معادلة مستقلة */
 await go('one');const base=await egp();assert.ok(await vis('#gPack .mixr.one input[data-mixkg="1"]'),'العبوة الواحدة: الوزن ظاهر');
 await pg.fill('#gPack input[data-mixkg="1"]','8');await pg.locator('#gPack input[data-mixkg="1"]').blur();await pg.waitForTimeout(150);
 const after=await egp();const pk=(w)=>{const N=21*140*w;return Math.ceil(N/w)*32/(N/1000)},/* v2.9.5: الصافي = 21 × 140 × كجم */cv=(w)=>84/(140*w/1000);
 const exp=(pk(8)+cv(8))-(pk(7.5)+cv(7.5));assert.ok(Math.abs((after-base)-exp)<0.011,'الفرق '+(after-base)+' المتوقع '+exp);
 const r1=await pg.evaluate(()=>({w:__r.pkgW,c:__r.pkgC,cov:__r.cover&&__r.cover.used}));assert.strictEqual(r1.w,8);
 /* التقرير بيعرض 8.0 ك والأرقام نفسها */
 await pg.click('#bReport');await pg.waitForSelector('#pages .page');const rt=await pg.evaluate(()=>[...document.querySelectorAll('#pages .page')].map(p=>p.innerText).join('\n'));
 assert.ok(rt.includes(after.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})),'تكلفة الطن في التقرير');assert.match(rt,/8\.0\s*ك/);await pg.click('#rClose');
 /* 5) خطأ: صفر أو فاضي = مفيش حساب، ورجوع الرقم يرجّع الحساب */
 await pg.fill('#gPack input[data-mixkg="1"]','0');await pg.waitForTimeout(120);assert.ok(await pg.$('#sum .err'),'صفر');assert.match(await pg.textContent('#sum .err'),/وزن/);
 await pg.fill('#gPack input[data-mixkg="1"]','');await pg.waitForTimeout(120);assert.ok(await pg.$('#sum .err'),'فاضي');
 await pg.fill('#gPack input[data-mixkg="1"]','7.5');await pg.waitForTimeout(150);assert.strictEqual(await egp(),base,'رجوع 7.5 = الأرقام الأصلية');
 assert.strictEqual(errs.length,0,errs.join('|'));
 console.log('✓ costs-packweight',bt===chromium?'chromium':'webkit','single base',base,'→ 8kg',after);await b.close()}})().catch(e=>{console.error('FAIL',e);process.exit(1)});
