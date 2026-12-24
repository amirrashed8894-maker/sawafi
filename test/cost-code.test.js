/* v2.9.12 — اختبارات وحدة نظام الكود الفريد غير المتكرر + التطابق الحسابي (0.00 فرق) بين التكاليف والصوافي والقرار */
const assert=require('assert');
const CC=require('../costs-calc.js');
const SA=require('../safi-autocost.js');
const BE=require('../be-core.js');
const SH=require('../be-ship.js');
const SAW=require('../safi-fresh.js');
const Code=require('../cost-code.js');
const SRC=require('../safi-cost-src.js');

const J=o=>JSON.parse(JSON.stringify(o));
const close=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=(e||1e-9),(m||'')+' got='+a+' want='+b);
let n=0;const t=(m,f)=>{f();n++};

function memStore(){const m={};return {getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}}
function wrap(S){return JSON.stringify({ver:2,t:Date.now(),S})}
function mkCosts(opts){
 const S=J(CC.DEF);CC.ensureCostsCatalog(S);
 Object.assign(S,opts||{});
 return S;
}

t('1) تسلسل الأكواد فريد وتصاعدي ولا يتكرر أبدًا حتى بعد حذف تقرير',()=>{
 const st=memStore();
 assert.strictEqual(Code.nextCode([],st),'C-001');
 assert.strictEqual(Code.nextCode([],st),'C-002');
 assert.strictEqual(Code.nextCode([],st),'C-003');
 /* محاكاة حذف C-002 و C-003 من القائمة: العداد sawafi_cost_seq لا يقل */
 const remaining=[{id:'r1',code:'C-001',data:{'citrusCosts.v2':wrap(mkCosts())}}];
 assert.strictEqual(Code.nextCode(remaining,st),'C-004');
 assert.strictEqual(Code.getSeq(st),4);
 /* setSeq لا يقبل قيمة أصغر */
 assert.strictEqual(Code.setSeq(1,st),4);
 assert.strictEqual(Code.getSeq(st),4);
});

t('2) استكمال الأكواد للتقارير القديمة بالترتيب الزمني (الأقدم = أصغر كود)',()=>{
 const st=memStore();
 const reps=[
  {id:'r-new',name:'أحدث',t:3000,u:3000,data:{'citrusCosts.v2':wrap(mkCosts({raw:15}))},sum:{variety:'يوسفي'}},
  {id:'r-old',name:'أقدم',t:1000,u:1000,data:{'citrusCosts.v2':wrap(mkCosts({raw:11}))},sum:{variety:'برتقال أبوسرة تلوين'}},
  {id:'r-mid',name:'أوسط',t:2000,u:2000,data:{'citrusCosts.v2':wrap(mkCosts({raw:13}))},sum:{variety:'برتقال بلدي'}},
 ];
 const res=Code.ensureCodes(reps,st);
 assert.strictEqual(res.changed.length,3);
 assert.strictEqual(reps.find(r=>r.id==='r-old').code,'C-001');
 assert.strictEqual(reps.find(r=>r.id==='r-mid').code,'C-002');
 assert.strictEqual(reps.find(r=>r.id==='r-new').code,'C-003');
 assert.strictEqual(reps.find(r=>r.id==='r-old').sum.costCode,'C-001');
 assert.strictEqual(Code.nextCode(reps,st),'C-004');
});

t('3) فك تصادم الأكواد لو جهازين أوفلاين عملوا نفس الكود قبل المزامنة',()=>{
 const st=memStore();
 const reps=[
  {id:'devA',code:'C-002',costCode:'C-002',t:1000,u:1000,data:{'citrusCosts.v2':wrap(mkCosts({raw:11}))},sum:{costCode:'C-002'}},
  {id:'devB',code:'C-002',costCode:'C-002',t:2000,u:2000,data:{'citrusCosts.v2':wrap(mkCosts({raw:14}))},sum:{costCode:'C-002'}},
  {id:'devC',code:'C-001',costCode:'C-001',t:500,u:500,data:{'citrusCosts.v2':wrap(mkCosts({raw:10}))},sum:{costCode:'C-001'}},
 ];
 const res=Code.ensureCodes(reps,st);
 assert.strictEqual(reps.find(r=>r.id==='devA').code,'C-002','الأقدم يحتفظ بالكود');
 assert.strictEqual(reps.find(r=>r.id==='devB').code,'C-003','الأحدث ياخد كود جديد فريد');
 assert.strictEqual(reps.find(r=>r.id==='devC').code,'C-001');
 const codes=new Set(reps.map(r=>r.code));
 assert.strictEqual(codes.size,3,'ولا كود مكرر');
 assert.strictEqual(res.changed.length,1);
});

t('4) عزل لقطة كود التكلفة يمنع تسرب rawBy القديم لأصناف تانية',()=>{
 const S=mkCosts({variety:'يوسفي',raw:14,rawBy:{'برتقال أبوسرة تلوين':11.1,'يوسفي':14}});
 const iso=Code.isolateCostSnapshot(S);
 assert.deepStrictEqual(iso.rawBy,{'يوسفي':14});
 /* أي صنف يُسأل على اللقطة ياخد خام اللقطة (14) مش 11.10 القديم */
 assert.strictEqual(SA.rawOf(iso,'يوسفي'),14);
 assert.strictEqual(SA.rawOf(iso,'برتقال أبوسرة تلوين'),14);
});

t('5) مراجعة حسابية (0.00 فرق): عبوة واحدة (يوسفي، خام 14، مقفول 15 ك) — التكاليف = الصوافي = القرار',()=>{
 const S=mkCosts({usd:50,variety:'يوسفي',raw:14,cull:0.35,loss:0.035,cullP:7,mix:null,pkg:2,nC:1,bank:0});
 const pkIdx=S.pk.findIndex(p=>p[0]==='كرتون مقفول 15 ك');
 assert.ok(pkIdx>=0,'عبوة مقفول 15 ك موجودة');
 S.pkg=pkIdx;S.pk[pkIdx][3]=70; /* 70 كرتونة/باليت */
 const cr=CC.calcDisc(S);
 assert.ok(!cr.netMiss&&cr.ton>0);
 const costsTon=Math.round(cr.ton*100)/100;

 /* الصوافي على نفس كود التكلفة */
 const iso=Code.isolateCostSnapshot(SA.loadCosts(wrap(S),null,CC));
 const sf=J(SAW.PINNED);sf.egp=50;
 sf.lines=[SH.newLine({v:'يوسفي',pk:'كرتون مقفول 15 ك',pal:21,cpp:70,p:45})];
 SA.applyAuto(sf.lines,iso,CC);
 const safiTon=sf.lines[0][6];
 close(safiTon,costsTon,0,'الصوافي = التكاليف بالقرش (0.00 فرق)');

 /* القرار على نفس كود التكلفة */
 const dec=BE.decFrom(null);
 BE.usePkg(SH.pkgHook(iso,CC,SA));BE.useSup(SH.supHook(iso,CC));BE.useDisc(SH.discHook(iso,CC,SA));
 dec.items=SH.items(sf,null,iso,SA);
 const decTon=dec.items[0].cost;
 close(decTon,costsTon,0,'القرار = التكاليف بالقرش (0.00 فرق)');
 close(decTon,safiTon,0,'القرار = الصوافي بالقرش (0.00 فرق)');
});

t('6) مراجعة حسابية (0.00 فرق): خلطة عبوات (برتقال أبوسرة تلوين، أوبن توب 7 ك + مقفول 7 ك + خصم) — التكاليف = الصوافي = القرار',()=>{
 const S=mkCosts({usd:53.5,variety:'برتقال أبوسرة تلوين',raw:11.1,cull:0.49,loss:0.035,cullP:8,mix:[{i:1,pal:10},{i:0,pal:11}],pkg:1,nC:1,bank:0});
 S.sm=Object.assign(J(S.sm||{}),{p:0.055});
 S.discBy={'برتقال أبوسرة تلوين':{typ:'kg',val:0.5,qty:30,n:1}};
 const cr=CC.calcDisc(S);
 const otRow=cr.mix.rows.find(x=>x.i===1),clRow=cr.mix.rows.find(x=>x.i===0);
 const expOT=Math.round(otRow.ton*100)/100;
 const expCL=Math.round(clRow.ton*100)/100;

 const iso=Code.isolateCostSnapshot(SA.loadCosts(wrap(S),null,CC));
 const sf=J(SAW.PINNED);sf.egp=53.5;
 sf.lines=[
  SH.newLine({v:'برتقال أبوسرة تلوين',pk:'كرتون أوبن توب 7 ك',pal:10,cpp:140,p:22}),
  SH.newLine({v:'برتقال أبوسرة تلوين',pk:'كرتون مقفول 7 ك',pal:11,cpp:154,p:18})
 ];
 SA.applyAuto(sf.lines,iso,CC);
 close(sf.lines[0][6],expOT,0,'أوبن توب الصوافي = التكاليف بعد الخصم (0.00 فرق)');
 close(sf.lines[1][6],expCL,0,'مقفول الصوافي = التكاليف بعد الخصم (0.00 فرق)');

 /* المتوسط المرجّح في الصوافي = cr.ton في التكاليف */
 const w0=10*140*7,w1=11*154*7;
 const avgSafi=(sf.lines[0][6]*w0+sf.lines[1][6]*w1)/(w0+w1);
 close(avgSafi,cr.ton,0.01,'المتوسط المرجّح في الصوافي = إجمالي الخلطة في التكاليف');

 /* القرار */
 const dec=BE.decFrom(null);
 BE.usePkg(SH.pkgHook(iso,CC,SA));BE.useSup(SH.supHook(iso,CC));BE.useDisc(SH.discHook(iso,CC,SA));
 dec.items=SH.items(sf,null,iso,SA);
 close(dec.items[0].cost,sf.lines[0][6],0,'القرار سطر 0 = الصوافي');
 close(dec.items[1].cost,sf.lines[1][6],0,'القرار سطر 1 = الصوافي');
});

t('7) البحث والتسمية في SafiCostSrc بالكود (C-001)',()=>{
 const S=mkCosts({variety:'يوسفي',raw:14});
 const r={id:'r1',code:'C-007',name:'شحنة جدة',t:1700000000000,u:1700000000000,data:{'citrusCosts.v2':wrap(S)},sum:{costCode:'C-007',variety:'يوسفي',raw:14,costTon:24221.82}};
 const it=SRC.itemFrom(r);
 assert.strictEqual(it.code,'C-007');
 assert.strictEqual(it.costTon,24221.82);
 assert.ok(it.label.includes('C-007'));
 assert.ok(SRC.matches(it,'C-007'));
 assert.ok(SRC.matches(it,'c-007'));
 assert.ok(SRC.matches(it,'007'));
 assert.strictEqual(SRC.findByCode([it],'c-7'),it);
});

console.log('cost-code.test.js:',n,'PASS');
