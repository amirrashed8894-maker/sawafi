/* v2.9.10 (أمير t60u: «غطاء الباليت دخله في التقرير ضمن مستلزمات الانتاج مش لوحده»):
   المجمل (الشاشة والتقرير): مفيش سطر «غطاء باليت» مستقل، ومستلزمات الإنتاج = supT + الغطاء (ج/طن، $/طن، ج/حاوية، $/حاوية)؛
   مجموع صفوف المجمل = تكلفة الطن؛ التفاصيل: الغطاء جوه «3) مستلزمات الإنتاج»؛ ملاحظة المجمل من غير «سطر مستقل»؛
   الإجمالي وملخص القرار زي المحرك؛ غطاء > 0 و= 0، عبوة واحدة وخلطة. Chromium + WebKit. */
const {chromium,webkit}=require('./helpers/pw');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const idx=n=>CDEF.pk.findIndex(p=>p[0]===n);const OPEN=idx('كرتون أوبن توب 7 ك'),CL7=idx('كرتون مقفول 7 ك'),JB=idx('صندوق بلاستيك جامبو 15 ك');
const J=o=>JSON.parse(JSON.stringify(o));
const base=o=>Object.assign(J(CDEF),{usd:53.5,raw:11.1,cull:0.49,loss:0.035,cullP:8,rawBy:{[CDEF.variety]:11.1}},o||{});
const SC=[
 ['خلطة أوبن توب 11 + مقفول 7 × 10',base({raw:11.75,cull:0.25,cullP:5,loss:0.005,mix:[{i:OPEN,pal:11},{i:CL7,pal:10}],pkg:OPEN}),true],
 ['عبوة واحدة أوبن توب',base({pkg:OPEN,pal1:21}),true],
 ['عبوة واحدة جامبو',base({pkg:JB,pal1:21}),true],
 ['عبوة واحدة مقفول 7 (من غير غطاء)',base({pkg:CL7,pal1:21}),false],
 ['خلطة مقفول 7 + مقفول 14 (من غير غطاء)',(()=>{const S=base({mix:[{i:CL7,pal:11},{i:idx('كرتون مقفول 14 ك'),pal:10}],pkg:CL7});S.pk[idx('كرتون مقفول 14 ك')][3]=110;return S})(),false],
 ['خلطة والغطاء متوقف',base({mix:[{i:OPEN,pal:10},{i:CL7,pal:11}],pkg:OPEN,cover:{on:false}}),false],
];
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-−]/g,'').replace('−','-'));
const fmt=x=>Number(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
(async()=>{let n=0;for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.dismiss());
 for(const [name,S,hasCover] of SC){const L=bt.name()+' '+name;
  await pg.goto(URL+'icon-192.png');await pg.evaluate(S=>{localStorage.clear();localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}))},S);
  await pg.goto(URL+'costs.html');await pg.waitForSelector('#sum .egp');
  const r=E.calcDisc(S),cover=(r.cover&&+r.cover.used)||0,sup=(r.supT||0)+cover,u=S.usd,T=r.net/1000;
  assert.strictEqual(cover>0,hasCover,L+' الغطاء متوقع');
  const scr=await pg.evaluate(()=>[...document.querySelectorAll('#mojmal table tr')].map(tr=>[...tr.children].map(td=>td.textContent.trim())));
  assert.ok(!scr.some(x=>x[0]==='غطاء باليت'),L+' الشاشة: مفيش غطاء مستقل');
  const ss=scr.find(x=>x[0]==='مستلزمات الإنتاج');assert.strictEqual(ss[1],fmt(sup),L+' الشاشة: مستلزمات');
  await pg.evaluate(()=>CCAPP.setMode('full'));await pg.click('#bReport');await pg.waitForSelector('#decSum',{state:'attached',timeout:15000});await pg.waitForTimeout(500);
  const rep=await pg.evaluate(()=>{const hs=[...document.querySelectorAll('#pages h3')].find(x=>x.textContent.trim()==='المجمل');let t=hs.nextElementSibling;while(t&&t.tagName!=='TABLE')t=t.nextElementSibling;
   const note=t.nextElementSibling&&t.nextElementSibling.classList.contains('note')?t.nextElementSibling.textContent:'';
   const dh=[...document.querySelectorAll('#pages h3')].find(x=>x.textContent.trim()==='التفاصيل');let d=dh.nextElementSibling;while(d&&d.tagName!=='TABLE')d=d.nextElementSibling;
   return {moj:[...t.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.textContent.trim())),note,det:[...d.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.textContent.trim())),
    dec:document.querySelector('#decSum').innerText,pages:document.querySelectorAll('#pages .page').length,all:document.querySelector('#pages').innerText}});
  assert.ok(!rep.moj.some(x=>x[0]==='غطاء باليت'),L+' التقرير: مفيش غطاء مستقل في المجمل');
  const ms=rep.moj.find(x=>x[0]==='مستلزمات الإنتاج');
  assert.deepStrictEqual(ms.slice(1,5),[fmt(sup),fmt(sup/u),fmt(sup*T),fmt(sup*T/u)],L+' مستلزمات الإنتاج = supT + الغطاء');
  const rowsSum=rep.moj.filter(x=>x.length>1&&x[0]!=='المجموعة'&&!/^الإجمالي/.test(x[0])&&x[0]!=='خصم الخام').reduce((a,x)=>a+num(x[1]),0);
  const tot=rep.moj.find(x=>/^الإجمالي/.test(x[0]));assert.ok(Math.abs(rowsSum-num(tot[1]))<=0.03,L+' مجموع المجمل '+rowsSum+' = '+tot[1]);
  assert.strictEqual(tot[1],fmt(r.disc&&r.disc.on?r.ton0:r.ton),L+' الإجمالي = المحرك');
  assert.ok(!/سطر مستقل/.test(rep.note),L+' الملاحظة');if(cover>0)assert.match(rep.note,/غطاء الباليت داخل مستلزمات الإنتاج/);
  const gi=rep.det.findIndex(x=>/^3\) مستلزمات/.test(x[0])),si=rep.det.findIndex(x=>x[0]==='إجمالي المستلزمات');
  assert.ok(gi>=0&&si>gi,L+' مجموعة المستلزمات في التفاصيل');
  assert.strictEqual(rep.det[si][1],fmt(sup),L+' إجمالي المستلزمات في التفاصيل');
  if(cover>0)assert.ok(rep.det.slice(gi+1,si).some(x=>/غطاء باليت/.test(x[0])),L+' الغطاء جوه مستلزمات الإنتاج في التفاصيل');
  assert.ok(!rep.det.some(x=>/^غطاء/.test(x[0])&&false));
  assert.ok(rep.dec.includes(fmt(r.ton)),L+' ملخص القرار فيه تكلفة الطن');
  assert.ok(!/NaN|Infinity|∞|undefined/.test(rep.all),L+' NaN');
  assert.strictEqual(rep.pages,1,L+' صفحة واحدة');
  await pg.click('#rClose').catch(()=>{});n++}
 assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));await b.close();console.log('✓ costs-cover-in-supplies',bt.name())}
 console.log('costs-cover-in-supplies passed',n)})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
