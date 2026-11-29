/* v2.8.3 — تقرير التكاليف: صفحة أخيرة بثلاثة مربعات (ملخص المدخلات + المستلزمات + تكلفة الكرتون والصندوق)،
   أرقامها = المدخلات الحالية (صنف واحد + خلطة، كامل + مجمل). بند في كل سطر.
   شغّل: python3 -m http.server 8765 ثم node test/costs-report-inputs.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const fmt=(x,d)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
async function seed(pg,extra){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(({C,extra})=>{
  const S=JSON.parse(JSON.stringify(C));S.usd=53.5;S.raw=11.75;S.variety='برتقال أبوسرة تلوين';S.rawBy={'برتقال أبوسرة تلوين':11.75,'يوسفي':9};S.cull=0.25;S.cullP=5;S.loss=0.005;S.pw=0.005;S.net=24000;S.pkg=0;S.date='2026-11-28';
  if(extra)Object.assign(S,extra);
  localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
},{C:CDEF,extra:extra||null})}
async function openRep(pg,mode,pagesWanted){
  await pg.evaluate(mode=>CCAPP.setMode(mode),mode);
  const open=await pg.$eval('#rep',e=>!e.hidden).catch(()=>false);
  if(open){await pg.evaluate(mode=>{CCAPP.setMode(mode);const sel=document.getElementById('rMode');if(sel)sel.value=mode;const ev=document.getElementById('rMode');if(ev)ev.dispatchEvent(new Event('change',{bubbles:true}))},mode);
    /* buildPages runs on change; also force */}
  else await pg.click('#bReport');
  await pg.waitForFunction(n=>{
    const last=document.querySelector('#pages .pagewrap:last-child .page');
    return last&&last.querySelectorAll('.inBox').length===3&&document.querySelectorAll('#pages .page').length===n;
  },pagesWanted,{timeout:8000});
}
async function checkBoxes(pg,pagesWanted){
  const n=await pg.$$eval('#pages .page',L=>L.length);assert.strictEqual(n,pagesWanted,'pages '+n);
  /* المربعات في الصفحة الأخيرة فقط */
  const per=await pg.$$eval('#pages .page',L=>L.map(p=>p.querySelectorAll('.inBox').length));
  per.slice(0,-1).forEach((c,i)=>assert.strictEqual(c,0,'no boxes on content page '+(i+1)));
  assert.strictEqual(per[per.length-1],3,'three boxes on last page');
  const st=await pg.evaluate(()=>{
    const S=CCAPP.state(),r=CCAPP.calc();
    const last=document.querySelector('#pages .pagewrap:last-child .page');
    const box=sel=>{const e=last.querySelector(sel);if(!e)return null;const cs=getComputedStyle(e);const title=e.querySelector('b');
      const rows=[...e.querySelectorAll('.row')].map(row=>({k:row.querySelector('span')?row.querySelector('span').innerText.trim():'',v:[...row.querySelectorAll('em')].map(e=>e.innerText.trim()).filter(Boolean).join(' '),cls:row.className}));
      return {txt:e.innerText,font:parseFloat(cs.fontSize),titleFont:title?parseFloat(getComputedStyle(title).fontSize):0,border:parseFloat(cs.borderTopWidth)||0,rows,left:e.getBoundingClientRect().left,width:e.getBoundingClientRect().width};
    };
    return {S,r,sum:box('.in-sum'),sup:box('.in-sup'),pk:box('.in-pk'),
      row:last.querySelector('.inBoxes')?last.querySelector('.inBoxes').getBoundingClientRect():null,
      page:last.getBoundingClientRect()};
  });
  const S=st.S,r=st.r;
  /* وضوح: خط كبير، إطار ظاهر، بند في كل سطر */
  for(const [name,b] of [['sum',st.sum],['sup',st.sup],['pk',st.pk]]){
    assert.ok(b,name+' missing');
    assert.ok(b.font>=14,'font '+name+' '+b.font+'px (want ≥14px ~11pt)');
    assert.ok(b.titleFont>=b.font,'title '+name+' '+b.titleFont);
    assert.ok(b.border>=1.5,'border '+name+' '+b.border);
    assert.ok(b.rows.length>=1,'rows '+name);
    b.rows.forEach(row=>{if(/\bhd\b/.test(row.cls)){assert.ok(row.k,'hd row label '+JSON.stringify(row));return}assert.ok(row.k&&row.v,'row needs label+value '+JSON.stringify(row))});
  }
  /* ملخص المدخلات = القيم الحالية */
  const sum=st.sum.txt;
  assert.match(sum,/ملخص المدخلات/);
  assert.ok(sum.includes(fmt(S.raw)),'خام '+S.raw+' '+sum);
  assert.ok(sum.includes(fmt(S.loss*100,1)+'%'),'هالك');
  assert.ok(sum.includes(fmt(S.cull*100,1)+'%'),'فرزة');
  assert.ok(sum.includes(fmt(S.cullP)),'سعر الفرزة');
  assert.ok(sum.includes(fmt(S.net,0)),'صافي');
  assert.ok(sum.includes(fmt(r.supT)),'مستلزمات إجمالي');
  assert.ok(sum.includes(S.variety)||sum.includes('سعر الخام'),'صنف');
  /* المستلزمات: كل بند + الإجمالي زي المدخلات */
  assert.match(st.sup.txt,/المستلزمات/);
  (S.sup||[]).forEach(x=>{
    assert.ok(st.sup.txt.includes(x[0]),'sup name '+x[0]);
    assert.ok(st.sup.rows.some(row=>row.k===x[0]&&row.v.includes(fmt(+x[1]||0))&&row.v.includes('ج/طن')),'sup value '+x[0]+' '+JSON.stringify(st.sup.rows));
  });
  const tot=st.sup.rows.find(row=>row.cls.includes('tot')||row.k==='الإجمالي');
  const used=(r.cover&&+r.cover.used)||0;
  assert.ok(tot&&tot.v.includes(fmt(r.supT+used)),'sup total '+JSON.stringify(tot)+' want '+fmt(r.supT+used)+' (supT '+r.supT+' + cover '+used+')');
  if(used>0)assert.ok(st.sup.txt.includes('غطاء باليت'),'cover line in sup box');
  /* تكلفة الكرتون والصندوق: كل عبوة بوزنها وسعرها */
  assert.match(st.pk.txt,/تكلفة الكرتون والصندوق/);
  (S.pk||[]).forEach(p=>{
    assert.ok(st.pk.txt.includes(p[0]),'pk name '+p[0]);
    const row=st.pk.rows.find(row=>row.k===p[0]);
    assert.ok(row, 'pk row '+p[0]);
    assert.ok(row.v.includes(fmt(+p[2],1)+' ك'),'pk weight '+p[0]+' '+row.v);
    assert.ok(row.v.includes(fmt(+p[1])+' ج'),'pk price '+p[0]+' '+row.v);
  });
  /* على الصف: المدخلات في اليسار ثم المستلزمات ثم العبوات */
  assert.ok(st.sum.left<st.sup.left&&st.sup.left<st.pk.left,'order LTR inputs, supplies, packs '+[st.sum.left,st.sup.left,st.pk.left]);
  return {S,r,sum:st.sum.txt,sup:st.sup.txt,pk:st.pk.txt};
}
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext(IPH);const errs=[];
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});pg.on('dialog',d=>d.accept());
 /* 1) صنف واحد — التقرير الكامل (3 صفحات) والمجمل (صفحتين) */
 await seed(pg);await pg.goto(URL+'costs.html');await pg.waitForSelector('#bReport');
 await openRep(pg,'full',3);
 let a=await checkBoxes(pg,3);assert.match(a.sum,/كرتون مقفول/);assert.doesNotMatch(a.sum,/الخلطة/);
 await pg.selectOption('#rMode','m');await pg.waitForFunction(()=>document.querySelectorAll('#pages .page').length===2&&document.querySelectorAll('#pages .pagewrap:last-child .page .inBox').length===3,{timeout:8000});
 await checkBoxes(pg,2);
 /* 2) تغيير مدخل: الخام والفرزة يظهروا في المربع */
 await pg.click('#rClose');await pg.fill('input[data-k="raw"]','12.5');await pg.fill('input[data-k="cull"]','20');await pg.locator('input[data-k="cull"]').blur();await pg.waitForTimeout(150);
 await openRep(pg,'full',3);
 const b1=await pg.textContent('#pages .pagewrap:last-child .page .in-sum');assert.ok(b1.includes('12.50'),'خام 12.50 '+b1);assert.ok(b1.includes('20.0%'),'فرزة 20 '+b1);
 /* 3) خلطة عبوات + تغيير بند مستلزمات وسعرت عبوة */
 await pg.click('#rClose');
 await pg.evaluate(()=>{const S=CCAPP.state();S.mix=CORE.defaultMix(S,[0,1]);S.pkg=0;S.sup[0][1]=620;S.pk[0][1]=25.5;CCAPP.render()});
 await pg.waitForTimeout(150);await openRep(pg,'full',3);
 const c=await checkBoxes(pg,3);assert.match(c.sum,/الخلطة/);assert.match(c.sum,/باليت/);
 assert.ok(c.sup.includes('620.00')||c.sup.includes('620'),'sup pal 620 '+c.sup);
 assert.ok(c.pk.includes('25.50'),'pk price 25.50 '+c.pk);
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-report-inputs',bt.name())}
 console.log('costs-report-inputs passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
