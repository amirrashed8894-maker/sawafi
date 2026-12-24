/* v2.9.13 — اختبار «حفظ مباشر في كل صافي» (أمير t69u): زرار «حفظ الصافي» جوّه صفحة الصوافي + «الانتقال للقرار ←»
   شغّل: URL=http://127.0.0.1:8803/ PW=... node test/safi-direct-save.e2e.js */
const {chromium,webkit}=require('./helpers/pw');
const assert=require('assert');
const URL=(process.env.URL||'http://127.0.0.1:8803/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const VPS=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],['desk',{viewport:{width:1280,height:900}}]];
let pass=0;
const ok=(c,m)=>{assert.ok(c,m);pass++};
const close=(a,b,m,tol)=>ok(a!=null&&b!=null&&isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=(tol!=null?tol:0.011),m+' (got='+a+', want='+b+')');

async function clearAll(pg){
 await pg.goto(URL+'icon-192.png');
 await pg.evaluate(async()=>{localStorage.clear();
  for(const n of ['sawafi-reports','sawafi-store'])await new Promise(res=>{const q=indexedDB.deleteDatabase(n);q.onsuccess=q.onerror=q.onblocked=()=>res()})});
}
async function seedCosts(pg,opts){
 await pg.goto(URL+'icon-192.png');
 await pg.evaluate(([C,o])=>{const S=JSON.parse(JSON.stringify(C));Object.assign(S,o);localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},[CDEF,opts]);
}
const reports=pg=>pg.evaluate(()=>REPORTS.all());
const noNaN=async(pg,tag)=>{const txt=await pg.evaluate(()=>document.body.innerText);ok(!/NaN|Infinity|∞/.test(txt),tag+' مفيش NaN/∞ في الصفحة')};

(async()=>{
 for(const bt of [chromium,webkit])for(const [vn,vp] of VPS){
  const tag=bt.name()+' '+vn;
  const b=await launch(bt);
  const ctx=await b.newContext(vp);
  const errs=[];
  const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(e.message));
  pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
  pg.on('dialog',d=>d.accept());

  await clearAll(pg);
  /* كود C-001: يوسفي */
  const pk15=CDEF.pk.findIndex(p=>p[0]==='كرتون مقفول 15 ك');
  const pkArr=JSON.parse(JSON.stringify(CDEF.pk));pkArr[pk15][3]=70;
  await seedCosts(pg,{usd:50,variety:'يوسفي',raw:14,cull:0.35,loss:0.035,cullP:7,rawBy:{'برتقال أبوسرة تلوين':11.1,'يوسفي':14},pk:pkArr,pkg:pk15,mix:null,nC:1,bank:0});
  await pg.goto(URL+'costs.html');await pg.waitForSelector('#bSaveCode');
  const tonY=await pg.evaluate(()=>Math.round(CCAPP.calc().ton*100)/100);
  await pg.fill('#ccName','يوسفي مقفول');await pg.click('#bSaveCode');await pg.waitForSelector('#ccMsg');
  /* كود C-002: خلطة أبوسرة — والتكلفة الحالية بعدها */
  await seedCosts(pg,{usd:53.5,variety:'برتقال أبوسرة تلوين',raw:11.1,cull:0.49,loss:0.035,cullP:8,rawBy:{'برتقال أبوسرة تلوين':11.1,'يوسفي':14},mix:[{i:1,pal:10},{i:0,pal:11}],pkg:1,nC:1,bank:0});
  await pg.goto(URL+'costs.html');await pg.waitForSelector('#bSaveCode');
  await pg.fill('#ccName','خلطة أبوسرة');await pg.click('#bSaveCode');await pg.waitForSelector('#ccMsg');
  const seqBefore=await pg.evaluate(()=>localStorage.getItem('sawafi_cost_seq'));

  /* الصوافي: الشريط موجود وقريب من الأزرار */
  await pg.goto(URL+'safi.html');
  await pg.waitForSelector('#safiSaveBar #bSaveSafi');
  await pg.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady());
  ok(await pg.$eval('#ver',e=>e.textContent.includes('v2.9.13')),tag+' الفوتر v2.9.13');
  const pos=await pg.evaluate(()=>{const a=document.querySelector('.actions').getBoundingClientRect(),s=document.querySelector('#safiSaveBar').getBoundingClientRect();return {gap:s.top-a.bottom,go:document.querySelector('#bGoDec').getAttribute('href'),ph:document.querySelector('#ssName').placeholder}});
  ok(pos.gap>=0&&pos.gap<40,tag+' شريط الحفظ تحت أزرار الإجراءات مباشرة (gap='+pos.gap+')');
  ok(pos.go==='index.html',tag+' زرار الانتقال للقرار بيروح index.html');
  ok(pos.ph==='اسم التقرير (اختياري)',tag+' خانة الاسم الاختياري');
  await noNaN(pg,tag+' الصوافي');

  /* اختيار C-001 */
  await pg.click('#csBtn');await pg.waitForSelector('#csDrop:not([hidden])');
  const idC1=await pg.evaluate(()=>{const it=SFAPP.costSrcItems().find(x=>x.code==='C-001');return it?it.id:null});
  ok(!!idC1,tag+' C-001 في القايمة');
  await pg.click('[data-cs="'+idC1+'"]');
  await pg.waitForFunction(id=>SFAPP.costSrc().id===id,idC1,{timeout:8000});
  await pg.waitForTimeout(300);
  ok((await pg.textContent('#safiSaveBar .cc-info')).includes('مربوط بـ C-001'),tag+' شريط الحفظ بيقول مربوط بـ C-001');
  const safiBefore=await pg.evaluate(()=>({pl:SFAPP.result().plShip,c0:SFAPP.state().lines[0][6],client:SFAPP.state().client,lines:JSON.stringify(SFAPP.state().lines)}));
  close(safiBefore.c0,tonY,tag+' تكلفة الصوافي = التكاليف C-001',0);

  /* حفظ باسم مكتوب */
  await pg.fill('#ssName','صافي يوسفي تجربة');
  await pg.click('#bSaveSafi');
  await pg.waitForSelector('#ssMsg');
  const msg1=await pg.textContent('#ssMsg');
  ok(msg1.includes('✓ تم الحفظ في التقارير')&&msg1.includes('مربوط بكود C-001'),tag+' رسالة التأكيد: '+msg1);
  ok((await pg.inputValue('#ssName'))==='',tag+' خانة الاسم اتفضّت بعد الحفظ');

  /* حفظ تاني باسم تلقائي */
  await pg.click('#bSaveSafi');
  await pg.waitForTimeout(600);
  const saved=await pg.evaluate(()=>CostCode.allReports());
  const ss=saved.filter(r=>r.kind==='safi');
  ok(ss.length===2,tag+' اتسجل تقريرين حفظ صافي ('+ss.length+')');
  ok(ss.every(r=>r.linkedCostCode==='C-001'&&r.sum.linkedCostCode==='C-001'&&!r.code&&!r.costCode&&!r.sum.costCode),tag+' تقارير الصافي مربوطة بـ C-001 ومن غير كود خاص');
  const auto=ss.find(r=>r.name!=='صافي يوسفي تجربة');
  ok(auto&&/^صافي · /.test(auto.name)&&auto.name.includes(safiBefore.client)&&auto.name.includes('يوسفي')&&auto.name.includes('C-001')&&/\d{2}\D{1,2}\d{2}\D{1,2}\d{4}/.test(auto.name),tag+' الاسم التلقائي: '+(auto&&auto.name));
  ok(ss.every(r=>r.sum&&!r.sum.err&&isFinite(r.sum.R)),tag+' ملخص التقرير محسوب');
  ok(ss.every(r=>['citrusCosts.v2','safiNetback.v2'].every(k=>typeof r.data[k]==='string')),tag+' اللقطة كاملة (تكاليف + صوافي)');
  const q=await pg.evaluate(()=>JSON.parse(localStorage.getItem('reports.sync.q')||'{}'));
  ok(ss.every(r=>q[r.id]&&q[r.id].op==='put'),tag+' التقريرين في طابور المزامنة');
  ok((await pg.evaluate(()=>localStorage.getItem('sawafi_cost_seq')))===seqBefore,tag+' عداد الأكواد ما اتغيّرش (مفيش كود جديد)');

  /* التقارير: ظاهر ومربوط ويتفلتر بالكود */
  await pg.goto(URL+'reports.html');await pg.waitForSelector('.rp-item');await pg.waitForTimeout(400);
  const items=await pg.$$eval('.rp-item',els=>els.map(e=>({t:e.innerText,chip:[...e.querySelectorAll('.rp-h .cc-chip')].map(c=>c.textContent)})));
  const mine=items.filter(x=>x.t.includes('صافي يوسفي تجربة'));
  ok(mine.length===1&&mine[0].t.includes('مربوط بـ C-001'),tag+' التقرير ظاهر في التقارير «مربوط بـ C-001»');
  ok(mine.length===1&&!mine[0].chip.some(c=>/^C-\d+$/.test(c.trim())),tag+' تقرير الصافي من غير شارة كود خاصة');
  const all=await reports(pg);
  ok(all.filter(r=>r.kind==='safi').length===2,tag+' بعد فتح التقارير لسه تقريرين صافي');
  const codes=all.filter(r=>r.kind!=='safi').map(r=>r.code).sort();
  ok(JSON.stringify(codes)==='["C-001","C-002"]',tag+' أكواد التكلفة زي ما هي C-001, C-002 ('+codes+')');
  await pg.fill('#q','C-001');await pg.waitForTimeout(250);
  const f1=await pg.$$eval('.rp-item',els=>els.map(e=>e.innerText));
  ok(f1.length===3&&f1.filter(t=>t.includes('مربوط بـ C-001')).length===2,tag+' البحث بـ C-001: تقرير التكلفة + تقريرين الصافي ('+f1.length+')');
  await pg.fill('#q','');await noNaN(pg,tag+' التقارير');

  /* قايمة الأكواد في الصوافي: تقارير الصافي مش ظاهرة */
  await pg.goto(URL+'safi.html');
  await pg.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady());
  const opts=await pg.evaluate(()=>SFAPP.costSrcItems().map(x=>x.code));
  ok(opts.length===2&&opts.includes('C-001')&&opts.includes('C-002'),tag+' قايمة الأكواد فيها C-001 و C-002 بس ('+opts+')');
  ok((await pg.evaluate(()=>SFAPP.costSrc().code))==='C-001',tag+' الصوافي لسه على C-001 بعد الحفظ');

  /* الانتقال للقرار */
  await Promise.all([pg.waitForURL(/index\.html/),pg.click('#bGoDec')]);
  await pg.waitForSelector('#costSrc:not([hidden]) #csBtn');
  await pg.waitForFunction(()=>window.DECAPP&&DECAPP.costSrcReady&&DECAPP.costSrcReady());
  await pg.waitForTimeout(300);
  const dec=await pg.evaluate(()=>{const st=DECAPP.state();return {code:DECAPP.costSrc().code,cost:st.dec.items[0].cost,lines:JSON.stringify(st.safi.lines),n:DECAPP.costSrcItems().length}});
  ok(dec.code==='C-001',tag+' القرار فتح على نفس الكود C-001');
  close(dec.cost,safiBefore.c0,tag+' تكلفة القرار = الصوافي (0.00 فرق)',0);
  ok(dec.lines===safiBefore.lines,tag+' سطور الصوافي زي ما هي في القرار');
  ok(dec.n===2,tag+' قايمة الأكواد في القرار من غير تقارير الصافي');
  await noNaN(pg,tag+' القرار');

  /* التكلفة الحالية (من غير كود مختار): بياخد كود جديد زي صفحة التقارير */
  await pg.goto(URL+'safi.html');
  await pg.waitForFunction(()=>window.SFAPP&&SFAPP.costSrcReady&&SFAPP.costSrcReady());
  await pg.click('#csBtn');await pg.waitForSelector('#csDrop:not([hidden])');
  await pg.click('[data-cs="current"]');
  await pg.waitForFunction(()=>SFAPP.costSrc().kind==='current',null,{timeout:8000});
  await pg.waitForTimeout(300);
  await pg.click('#bSaveSafi');await pg.waitForSelector('#ssMsg');
  const msg3=await pg.textContent('#ssMsg');
  ok(msg3.includes('✓ تم الحفظ في التقارير'),tag+' حفظ على التكلفة الحالية: '+msg3);
  const after=await pg.evaluate(()=>CostCode.allReports());
  const cur=after.find(r=>r.kind!=='safi'&&r.kind!=='cost'&&r.code==='C-003');
  ok(!!cur&&after.length===5,tag+' الحفظ على التكلفة الحالية خد الكود الجديد C-003 ('+after.map(r=>r.code||'safi').sort()+')');

  ok(errs.length===0,tag+' صفر أخطاء JS ('+errs.join('; ')+')');
  await b.close();
 }
 console.log('safi-direct-save.e2e.js: PASS ('+pass+' checks across Chromium+WebKit phone+desktop)');
})().catch(e=>{console.error(e);process.exit(1)});
