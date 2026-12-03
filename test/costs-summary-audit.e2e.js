/* v2.9.9 — مراجعة 10:40: كل رقم في «ملخص القرار» = نموذج يدوي مستقل (helpers/hand-cost.js) = المحرّك، والمدخلات متكرّرة بالظبط كما كُتبت.
   سيناريوهات: عبوة واحدة، خلطة، حاويتين، كل أنواع الخصم، رسوم صفر، حدود (دولار 0). */
const {chromium,webkit}=require('./helpers/pw');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js'),hand=require('./helpers/hand-cost.js');
const J=o=>JSON.parse(JSON.stringify(o));const base=J(E.DEF);E.ensureCostsCatalog(base);
const idx=nm=>base.pk.findIndex(p=>p[0]===nm);const OPEN=idx('كرتون أوبن توب 7 ك'),CL7=idx('كرتون مقفول 7 ك'),PL8=idx('صندوق بلاستيك 8 ك'),CL14=idx('كرتون مقفول 14 ك');
const VAR=base.variety;const mk=o=>Object.assign(J(base),o);
const EX={usd:53.5,raw:11.1,cull:0.49,loss:0.035,cullP:8,rawBy:{[VAR]:11.1},sm:Object.assign(J(E.SM_DEF),{p:0.055})};
const MIX2=[{i:OPEN,pal:10},{i:CL7,pal:11}];
const SC=[
 ['عبوة واحدة مقفول 7',mk({usd:53.5,raw:11.1,cull:0.15,pkg:CL7,rawBy:{[VAR]:11.1}})],
 ['عبوة واحدة أوبن توب بمدخلات بكسور',mk({usd:53.25,raw:11.125,cull:0.1234,loss:0.0355,cullP:7.5,pkg:OPEN,pal1:20,bank:0.35,rawBy:{[VAR]:11.125}})],
 ['PDF-mix',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,nC:1,bank:0.4}))],
 ['خلطة 3 عبوات + 2 حاوية',mk(Object.assign({},EX,{mix:[{i:OPEN,pal:6},{i:CL7,pal:8},{i:PL8,pal:7}],pkg:CL7,nC:2}))],
 ['خصم كيلو على حاويتين',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,nC:2,discBy:{[VAR]:{typ:'kg',val:0.5,qty:21,n:2}}}))],
 ['خصم نسبة',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,discBy:{[VAR]:{typ:'pct',val:3,qty:21,n:1}}}))],
 ['خصم مبلغ إجمالي 60,000',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,discBy:{[VAR]:{typ:'tot',val:60000,qty:0,n:1}}}))],
 ['رسوم تحويل صفر',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,bank:0}))],
 ['رسوم 1.5%',mk(Object.assign({},EX,{mix:MIX2,pkg:CL7,bank:1.5}))],
];
const fmt=(x,d)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});
 for(const [name,S] of SC){await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(S=>{localStorage.clear();localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},S);
  await pg.goto(URL+'costs.html');await pg.waitForSelector('#bReport');
  const d=await pg.evaluate(()=>{const r=CCAPP.calc();const doc=new DOMParser().parseFromString(CCAPP.decSumBox(r),'text/html');
   const tx=e=>e.textContent.replace(/\s+/g,' ').trim();
   const facts=[...doc.querySelectorAll('.decI tr')].map(tr=>({k:tx(tr.children[0]),u:tx(tr.children[1]),v:tx(tr.children[2])}));
   const res=[...doc.querySelectorAll('.decR tbody tr')].map(tr=>({cls:tr.className,k:tx(tr.children[0]),a:tr.children[1]?tx(tr.children[1]):'',b:tr.children[2]?tx(tr.children[2]):''}));
   return {r:{ton:r.ton,tonAll:r.tonAll,cont:r.cont,contAll:r.contAll,net:r.net,nC:r.nC,bank:r.bank.pct},facts,res,text:tx(doc.body),title:tx(doc.querySelector('.decH')),
    secs:[...doc.querySelectorAll('.decSub')].map(tx),cards:doc.querySelectorAll('.decBox .card, .decBox .kpi, .decBox .inBox').length,
    thead:[...doc.querySelectorAll('.decR thead td')].map(tx)}});
  const h=hand(S),u=S.usd,L=name+' '+bt.name(),fk=k=>d.facts.filter(x=>x.k===k||x.k.startsWith(k));
  assert.ok(Math.abs(d.r.ton-h.ton)<1e-6&&Math.abs(d.r.tonAll-h.tonAll)<1e-6&&Math.abs(d.r.cont-h.cont)<1e-4,L+' engine≠hand');
  assert.strictEqual(d.title,'ملخص القرار');assert.deepStrictEqual(d.secs,['المعطيات','النتيجة'],L+' أقسام');assert.strictEqual(d.cards,0,'no cards');
  assert.deepStrictEqual(d.thead,['ج/طن','$/طن'],L+' رؤوس الأعمدة');
  const R=lbl=>d.res.find(x=>x.k.startsWith(lbl)),tot=d.res.find(x=>x.cls==='tot');
  /* السطر الإجمالي */
  assert.ok(tot&&tot.k==='تكلفة الأصناف المختارة',L+' صف الإجمالي');assert.strictEqual(tot.a,fmt(h.ton),L+' الإجمالي ج');assert.strictEqual(tot.b,fmt(h.ton/u),L+' الإجمالي $');
  /* الشامل والرسوم */
  const all=R('شامل رسوم التحويل'),fee=R('رسوم التحويل');
  if(h.bankPerTon>0){assert.ok(all&&fee,L+' شامل+رسوم');assert.strictEqual(all.a,fmt(h.tonAll),L+' شامل ج');assert.strictEqual(all.b,fmt(h.tonAll/u),L+' شامل $');
   assert.strictEqual(fee.a,fmt(h.bankPerTon),L+' الرسوم ج/طن');assert.ok(Math.abs((h.tonAll-h.ton)-h.ton*(d.r.bank/100))<1e-9,L+' الفرق = الرسوم بالظبط')}
  else{assert.ok(!fee,L+' رسوم صفر: مفيش سطر رسوم');assert.ok(!d.res.some(x=>x.k==='شامل رسوم التحويل'&&x.cls==='sub'&&/\d/.test(x.a)&&x.a!==fmt(h.ton)),L+' مفيش شامل')}
  /* خصم */
  const was=R('قبل الخصم');
  if(h.disc.on){assert.ok(was,L+' قبل الخصم');assert.strictEqual(was.a,fmt(h.ton+h.discPerTon),L+' قبل = بعد + أثر الطن');assert.ok(fk('الخصم').length,L+' الخصم ظاهر في المعطيات')}
  else{assert.ok(!was,L+' من غير خصم: مفيش قبل الخصم');assert.strictEqual(fk('الخصم').length,0,L+' من غير خصم: سطر الخصم مخفي');assert.strictEqual(fk('كمية الخصم').length,0)}
  /* جدول العبوات */
  const pk=d.res.slice(0,d.res.indexOf(tot));
  if(h.packs.length>1){assert.strictEqual(pk.length,h.packs.length,L+' rows');
   h.packs.forEach((p,i)=>{assert.strictEqual(pk[i].k,p.name);assert.strictEqual(pk[i].a,fmt(p.ton),L+' pack '+p.name);assert.strictEqual(pk[i].b,fmt(p.ton/u),L+' pack$ '+p.name)});
   const mn=Math.min(...h.packs.map(p=>p.ton)),mx=Math.max(...h.packs.map(p=>p.ton));assert.ok(h.ton>=mn&&h.ton<=mx,L+' المتوسط بين الأرخص والأغلى');
   const w=h.packs.reduce((a,p)=>a+p.ton*p.net,0)/h.packs.reduce((a,p)=>a+p.net,0);assert.ok(Math.abs(w-h.ton)<1e-6,L+' مرجّح')}
  /* الحاوية والشحنة */
  const c1=R('تكلفة الحاوية'),sh=R('تكلفة الشحنة');assert.strictEqual(c1.a,fmt(h.cont),L+' حاوية ج');assert.strictEqual(c1.b,fmt(h.cont/u),L+' حاوية $');
  if(h.bankPerTon>0){const ca=d.res.filter(x=>x.k==='شامل رسوم التحويل').pop();assert.strictEqual(ca.a,fmt(h.contAll),L+' حاوية شامل')}
  if(h.nC>1){assert.ok(sh,L+' شحنة');assert.strictEqual(sh.a,fmt(h.cont*h.nC),L+' شحنة ج')}else assert.ok(!sh,L+' مفيش شحنة لحاوية واحدة');
  /* المدخلات كما كُتبت (2 للمبالغ، 1 للنسب، وأكتر بس لو اتكتب أكتر) */
  const val=k=>{const x=d.facts.find(f=>f.k===k);assert.ok(x,L+' '+k);return x.v};
  const dec=(x,mn,mx)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:mn,maximumFractionDigits:mx});
  assert.strictEqual(val('سعر الخام'),dec(S.raw,2,4),L+' خام');assert.strictEqual(val('نسبة الفرزة'),dec(S.cull*100,1,3),L+' فرزة');
  assert.strictEqual(val('سعر الفرزة'),dec(S.cullP,2,4));assert.strictEqual(val('الهالك'),dec(S.loss*100,1,3),L+' هالك');assert.strictEqual(val('سعر الدولار'),dec(S.usd,2,4));
  assert.strictEqual(val('رسوم التحويل'),dec(S.bank!=null?+S.bank:0.4,2,3),L+' رسوم');assert.strictEqual(val('عدد الحاويات'),String(h.nC));assert.strictEqual(val('صافي الحاوية'),fmt(h.net/1000,2));
  assert.strictEqual(val('الصنف'),VAR);
  if(h.packs.length>1)h.packs.forEach(p=>{const x=d.facts.find(f=>f.k==='التعبية: '+p.name);assert.ok(x,L+' صف تعبية '+p.name);assert.strictEqual(x.u,'باليت');assert.strictEqual(x.v,String(p.pal))});
  else assert.ok(d.facts.some(f=>f.k==='التعبية'&&f.v===h.packs[0].name),L+' التعبية الواحدة');
  assert.ok(!/NaN|Infinity|∞|undefined/.test(d.text),L+' NaN/Infinity في الملخص: '+d.text.slice(0,200));

  /* التقرير المطبوع: ولا عنصر يعدّي الفوتر (شاشة وطباعة)، وعدد الصفحات 1 أو 2 (2 بس لو التفاصيل محتاجة تصغير تحت 50%) وترقيم الفوتر صح */
  await pg.click('#bReport');await pg.waitForSelector('#rep:not([hidden]) #pages .page #decSum');
  for(const m of ['screen','print']){await pg.emulateMedia({media:m});
   const o=await pg.evaluate(()=>{CCAPP.shrink(document.querySelector('#pages'));return {bad:CCAPP.reportFit(document.querySelector('#pages')).map(x=>x.name+'@'+x.page),n:document.querySelectorAll('#pages .page').length,foot:[...document.querySelectorAll('#pages .pf')].map(f=>f.lastElementChild.textContent.trim()),dec:document.querySelectorAll('#pages #decSum').length}});
   assert.deepStrictEqual(o.bad,[],L+' '+m+' يعدّي الفوتر: '+o.bad.slice(0,3));assert.ok(o.n>=1&&o.n<=2,L+' pages '+o.n);assert.strictEqual(o.dec,1,L+' ملخص مرة واحدة');
   assert.deepStrictEqual(o.foot,o.foot.map((_,i)=>'صفحة '+(i+1)+' من '+o.n),L+' ترقيم الفوتر '+o.foot)}
  await pg.emulateMedia({media:'screen'});await pg.click('#rClose').catch(()=>{});
 }
 /* حدود: دولار صفر → شرطة بدل ∞ */
 {const S=mk({usd:0,pkg:CL7});await pg.goto(URL+'manifest.webmanifest');await pg.evaluate(S=>{localStorage.clear();localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},S);await pg.goto(URL+'costs.html');await pg.waitForSelector('#bReport');
  const tx=await pg.evaluate(()=>new DOMParser().parseFromString(CCAPP.decSumBox(CCAPP.calc()),'text/html').body.textContent);assert.ok(!/NaN|Infinity|∞/.test(tx),'usd0: '+tx);assert.ok(tx.includes('—'),'usd0: شرطة بدل ∞')}
 assert.deepStrictEqual(errs,[],bt.name()+' errors '+errs);
 console.log('✓ costs-summary-audit',bt.name(),SC.length,'سيناريو');await b.close()}
console.log('costs-summary-audit passed')})().catch(e=>{console.error(e);process.exit(1)});
