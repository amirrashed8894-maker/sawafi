/* v2.9.3 (أمير t1u): سعر بيع الفرزة 8 ج/كجم وهالك الخام 3.5%.
   (1) DEF في costs-core / costs-calc / be-core = 8 و 0.035  (2) ترحيل مرة واحدة للمحفوظ  (3) حالة تقرير 28/11 (الخلطة 12+12 طن + سوبرماركت 5.5%):
   بالقيم القديمة (8.5 / 0.5%) لازم نطلّع أرقام الـ PDF بالظبط، وبالقيم الجديدة نطابق حساب يدوي مستقل (من غير calc). */
const assert=require('assert');
const C=require('../../costs-core.js'),CC=require('../../costs-calc.js'),BE=require('../../be-core.js');
let n=0;const t=(m,fn)=>{fn();n++;console.log('✓',m)};
const J=x=>JSON.parse(JSON.stringify(x));
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol,m+': '+a+' vs '+b);
const r2=x=>Math.round(x*100)/100;

t('DEF: سعر بيع الفرزة 8 والهالك 3.5% في costs-core و costs-calc و be-core',()=>{
  for(const D of [C.DEF,CC.DEF,BE.COSTS_DEF]){assert.strictEqual(D.cullP,8);assert.strictEqual(D.loss,0.035)}
  assert.deepStrictEqual(J(CC.DEF),J(C.DEF));assert.deepStrictEqual(J(BE.COSTS_DEF),J(C.DEF))});

t('ترحيل مرة واحدة: المحفوظ (فرزة 8.5 / هالك 0.5%) بيتحوّل 8 / 3.5% ويتعلّم migCull8، والباقي ما يتلمسش',()=>{
  const s=J(C.DEF);s.cullP=8.5;s.loss=0.005;s.cull=0.49;s.raw=11.1;s.net=24000;delete s.migCull8;
  const before=J(s);assert.strictEqual(C.migrateCosts(s),true);
  assert.strictEqual(s.cullP,8);assert.strictEqual(s.loss,0.035);assert.strictEqual(s.migCull8,1);
  for(const k of ['raw','net','cull','pw','usd','sar','pkg'])assert.strictEqual(s[k],before[k],k);
  assert.deepStrictEqual(s.pk.map(p=>p.slice(0,3)),before.pk.map(p=>p.slice(0,3)));/* أسعار وأوزان العبوات زي ما هي */
  /* المرة التانية: لو أمير غيّر الأرقام بعد كده تفضل زي ما كتبها */
  s.cullP=9;s.loss=0.02;C.migrateCosts(s);assert.strictEqual(s.cullP,9);assert.strictEqual(s.loss,0.02);
  assert.strictEqual(CC.migrateCosts(J(before)),true)});

t('ensureCostsCatalog (اللي بيتشغّل عند فتح التكاليف والقرار والصوافي) بيرحّل المحفوظ القديم',()=>{
  const s=J(C.DEF);s.cullP=8.5;s.loss=0.005;delete s.migCull8;C.ensureCostsCatalog(s);
  assert.strictEqual(s.cullP,8);assert.strictEqual(s.loss,0.035)});

t('_ld: بيانات محفوظة قديمة ما بتتكتبش فوقها بـ DEF، والترحيل هو اللي بيغيّرها مرة واحدة',()=>{
  const store={'citrusCosts.v2':JSON.stringify({ver:2,t:1,S:Object.assign(J(C.DEF),{cullP:8.5,loss:0.005})})};
  global.localStorage={getItem:k=>store[k]||null,setItem(){},removeItem(){}};
  const l=C._ld('citrusCosts.v2','citrusCosts');assert.strictEqual(l.cullP,8.5);assert.strictEqual(l.loss,0.005);
  C.ensureCostsCatalog(l);assert.strictEqual(l.cullP,8);assert.strictEqual(l.loss,0.035);delete global.localStorage});

/* حالة PDF بتاع 28/11/2026 (تكلفة طن برتقال أبوسرة تلوين، خلطة مقفول 7 + أوبن توب 7، سوبرماركت 5.5%) */
function pdfState(loss,cullP){
  const S=J(C.DEF);C.ensureCostsCatalog(S);
  S.net=24000;S.usd=54;S.sar=3.75;S.raw=11.1;S.cullP=cullP;S.loss=loss;S.cull=0.49;S.pw=0;S.pkg=0;S.migCull8=1;
  S.variety='برتقال أبوسرة تلوين';S.var[0][1]=2800;S.pk[0][2]=7.5;S.pk[1][2]=7.5;
  S.sup=[['باليت',520],['مناديل وبصمة',170],['كود',300],['شنمبر',85],['فحص وعينة وتخليص',293],['زوايا',100],['ستيكر فحص',30],['كمسيونجي',0],['أخرى',0]];
  /* v2.9.5: سطر الخلطة صافيه من الباليتات بس — 12 طن = 12000/(154×7.5) و 12000/(140×7.5) باليت (نفس 12+12 طن بتاعة الـ PDF بالظبط) */
  S.mix=[{i:0,pal:12000/1155,net:12000},{i:1,pal:12000/1050,net:12000}];
  const bi=S.sm.bx.findIndex(b=>b[0].indexOf('صندوق بلاستيك 5 ك')===0);
  S.sm.p=0.055;S.sm.price=12;S.sm.basis='kg';S.sm.box=bi;S.sm.oth=0;return S}
/* حساب يدوي مستقل (نفس الخطوات اللي في التقرير، من غير استدعاء calc) */
function hand(S){
  const T=S.net/1000,L=S.loss,Cu=S.cull,M=S.sm.p,raw=S.raw,P=S.cullP;
  const rawNeed=S.net/((1-L)*(1-Cu-M)),lossKg=rawNeed*L,after=rawNeed-lossKg,cullKg=after*Cu,smKg=after*M;
  const buy=1000*raw,lossC=lossKg*raw/T,cullC=cullKg*(raw-P)/T;
  const kgT=1000*M/(1-Cu-M),boxes=kgT/5;                       // كجم سوبرماركت وصناديق (5 ك) لكل طن تصدير
  const smNetT=kgT*12-boxes*13;                                // صافي بيعه بعد الصندوق ج/طن
  const smC=(smKg*raw/T)-smNetT*1;                              // (خامه ج/طن) − صافي بيعه
  const rawT=buy+lossC+cullC+(smKg*raw-smNetT*T)/T;
  const pkgC=(1600*23+1600*32)/24, supT=1498, wash=2800;
  const ton=rawT+pkgC+supT+wash;
  return {rawNeed,lossKg,cullKg,smKg,cullSale:cullKg*P,buy,lossC,cullC,smC:(smKg*raw-smNetT*T)/T,rawT,pkgC,supT,wash,ton,cont:ton*T,kgT:kgT*T,boxes:boxes*T,smNet:smNetT*T,gain:smNetT-kgT*P}}
function run(S){return C.applyDisc(S,C.calcMix(S))}

t('القيم القديمة (8.5 / 0.5%) بتطلّع أرقام الـ PDF حرفيًا: 22,192.75 ج/طن، 410.98 $، 532,626.05 ج، 9,863.45 $',()=>{
  const S=pdfState(0.005,8.5),r=run(S);
  close(r.rawNeed,53012.31,0.005,'الخام المطلوب');close(r.lossKg,265.06,0.005,'الهالك كجم');close(r.cullKg,25846.15,0.005,'الفرزة كجم');close(r.cullSale,219692.31,0.005,'بيع الفرزة');
  close(r.lossC,122.59,0.005,'تكلفة الهالك');close(r.cullC,2800,0.005,'تكلفة الفرزة');close(r.smC,205.49,0.005,'سوبرماركت');close(r.rawT,14228.09,0.005,'الخام');
  close(r.pkgC,3666.67,0.005,'العبوة');close(r.ton,22192.75,0.005,'ج/طن');close(r.ton/S.usd,410.98,0.005,'$/طن');close(r.cont,532626.05,0.005,'ج/حاوية');close(r.cont/S.usd,9863.45,0.005,'$/حاوية');
  close(r.kg,22.19,0.005,'ج/كجم');
  const exp={'كرتون مقفول 7 ك':21592.75,'كرتون أوبن توب 7 ك':22792.75,'كرتون مقفول 14 ك':22527.75,'كرتون مقفول 15 ك':22592.75,'صندوق بلاستيك جامبو 15 ك':19726.09,'صندوق بلاستيك 8 ك':20326.09,'صندوق بلاستيك 5 ك ملوّن':21126.09,'صندوق بلاستيك 2.5 ك ملوّن':22926.09};
  r.cmp.forEach(x=>close(x.v,exp[x.n],0.005,'مقارنة '+x.n));
  close(r.sm.perKg,9.40,0.005,'صافي كيلو السوبرماركت');close(r.sm.gain,108.79,0.005,'مقارنة بيعه فرزة');
  close(r.sm.boxes*24,580.2,0.05,'عدد الصناديق');close(r.sm.netRev*24,27270.33,0.005,'صافي بيع السوبرماركت')});

t('القيم الجديدة (فرزة 8 / هالك 3.5%): calc = الحساب اليدوي المستقل في كل البنود',()=>{
  const S=pdfState(0.035,8),r=run(S),h=hand(S);
  for(const k of ['rawNeed','lossKg','cullKg','smKg','cullSale','buy','lossC','cullC','smC','rawT','pkgC','supT','wash','ton','cont'])close(r[k],h[k],1e-6,k);
  close(r.sm.kgT*24,h.kgT,1e-6,'كجم سوبرماركت');close(r.sm.boxes*24,h.boxes,1e-6,'صناديق');close(r.sm.netRev*24,h.smNet,1e-6,'صافي بيع السوبرماركت');close(r.sm.gain,h.gain,1e-6,'gain');
  /* أرقام مقرّبة اتحسبت بالإيد (انظر التقرير): */
  assert.strictEqual(r2(r.rawNeed),54660.37);assert.strictEqual(r2(r.lossKg),1913.11);assert.strictEqual(r2(r.cullKg),25846.15);assert.strictEqual(r2(r.cullSale),206769.23);
  assert.strictEqual(r2(r.lossC),884.81);assert.strictEqual(r2(r.cullC),3338.46);assert.strictEqual(r2(r.smC),205.49);assert.strictEqual(r2(r.rawT),15528.77);
  assert.strictEqual(r2(r.ton),23493.44);assert.strictEqual(r2(r.ton/S.usd),435.06);assert.strictEqual(r2(r.cont),563842.5);assert.strictEqual(r2(r.cont/S.usd),10441.53)});

t('التغيير بيمشي في كل البنود المشتقة: الهالك والفرزة والسوبرماركت بس بيتغيّروا؛ العبوة والمستلزمات والغسيل والشراء ثابتين',()=>{
  const a=run(pdfState(0.005,8.5)),b=run(pdfState(0.035,8));
  for(const k of ['buy','pkgC','supT','wash'])close(a[k],b[k],1e-9,k+' ثابت');
  for(const k of ['rawNeed','lossKg','lossC','cullC','rawT','ton','cont','cullSale'])assert.ok(Math.abs(a[k]-b[k])>1,k+' لازم يتغيّر');
  /* الفرق بين أي عبوتين في المقارنة ما يتغيّرش لأن الهالك/الفرزة بيدخلوا في الخام بس */
  for(let i=1;i<a.cmp.length;i++)close(a.cmp[i].v-a.cmp[0].v,b.cmp[i].v-b.cmp[0].v,1e-9,'فرق العبوات '+i)});

t('الخلطة: مرجّح سطري الخلطة = الإجمالي بعد التغيير',()=>{
  const S=pdfState(0.035,8),r=run(S);const w=r.mix.rows.reduce((a,x)=>a+x.ton*x.net,0)/r.mix.totNet;close(w,r.ton,1e-6,'متوسط مرجّح')});

t('التقرير (calcDisc): غطاء أوبن توب تلقائي على الخلطة 12+12 = +40 ج/طن (وزن 7.5 × 140)',()=>{
  const S=pdfState(0.035,8), r=C.calcDisc(S), bare=C.applyDisc(S,C.calcMix(S));
  close(r.cover.used,40,1e-9,'غطاء مرجّح');
  close(bare.ton,23493.44,0.005,'من غير غطاء');
  close(r.ton,23533.44,0.005,'مع الغطاء');
  close(r.ton/S.usd,435.80,0.005,'$/طن مع الغطاء');
  close(r.cont,564802.5,0.005,'ج/حاوية مع الغطاء');
  /* ملخص المدخلات: 3.5% و 8.00 ج/كجم بنفس f المستخدمة في التقرير */
  assert.strictEqual(C.f(S.loss*100,1)+'%','3.5%');
  assert.strictEqual(C.f(S.cullP)+' ج/كجم','8.00 ج/كجم')});

t('الأرقام الجديدة لا تتجاوز حدود الإدخال: 3.5% و 8 ج بيعدّوا checkVal',()=>{
  assert.strictEqual(C.checkVal('3.5',C.RULES.loss[1]),'');assert.strictEqual(C.checkVal('8',C.RULES.cullP[1]),'');
  assert.strictEqual(C.toStore('3.5',true),0.035);assert.strictEqual(C.toStore('8',false),8)});
console.log(n+' اختبار فرزة 8 / هالك 3.5% عدّوا');
