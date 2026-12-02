/* v2.9.3: خلطة الباليتات — كرتون/باليت ظاهر وقابل للتعديل، والصافي = باليت × كرتون × كجم.
   مقفول 7 ك default 154 (مصدر موجود في القرار/PINNED). رقم باليت محفوظ مع صافي قديم غلط بيتصلح. */
const assert=require('assert');
const E=require('../../costs-core.js');
let n=0;const t=(m,fn)=>{fn();n++;console.log('✓',m)};
const J=x=>JSON.parse(JSON.stringify(x));
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=(tol||1e-9),(m||'')+': '+a+' vs '+b);

t('FILL_CPP: مقفول 7 ك = 154، وأوبن توب 7 = 140؛ fill-if-empty بس',()=>{
  assert.strictEqual(E.FILL_CPP['كرتون مقفول 7 ك'],154);
  assert.strictEqual(E.FILL_CPP['كرتون أوبن توب 7 ك'],140);
  assert.strictEqual(E.FILL_CPP['كرتون مقفول 14 ك'],undefined);
  assert.strictEqual(E.FILL_CPP['كرتون مقفول 15 ك'],undefined);
  const s=J(E.DEF);delete s.migCull8;s.pk[0][3]=undefined;s.pk[1][3]='';
  E.migrateCosts(s);
  assert.strictEqual(s.pk[0][3],154);assert.strictEqual(s.pk[1][3],140);
  const kept=J(E.DEF);kept.pk[0][3]=10;E.migrateCosts(kept);
  assert.strictEqual(kept.pk[0][3],10,'ما نكتبش فوق رقم المستخدم');
});

t('ensureCostsCatalog بيملأ مقفول 7 الفاضي بـ 154 من غير ما يلمس الوزن والسعر',()=>{
  const s=J(E.DEF);s.pk[0]=['كرتون مقفول 7 ك',23,7.5];E.ensureCostsCatalog(s);
  assert.strictEqual(s.pk[0][3],154);assert.strictEqual(s.pk[0][1],23);assert.strictEqual(s.pk[0][2],7.5);
});

t('حاسبة الشاشة الغلط: 10 باليت مقفول من غير cpp × 7.5 كجم = 0.075، وf بتقربها 0.08 طن؛ أوبن 11×140×7.5 = 11.55 طن',()=>{
  /* لقطة الآيفون: من غير صناديق/باليت، 10 باليت × وزن 7.5 كجم فقط = 75 كجم. f(.,2) = 0.08 طن (toFixed تعطي 0.07). */
  close(10*7.5/1000,0.075,1e-12);assert.strictEqual(E.f(10*7.5/1000,2),'0.08');
  assert.strictEqual(E.f(11*140*7.5/1000,2),'11.55');
  assert.strictEqual(E.f((10*7.5+11*140*7.5)/1000,2),'11.63');
});

t('بعد 154: صافي الصف = باليت × كرتون × كجم، والصافي القديم الغلط بيتصلح',()=>{
  const s=J(E.DEF);E.ensureCostsCatalog(s);
  s.pk[0][2]=7.5;s.pk[1][2]=7.5; /* وزن لقطة أمير / الـ PDF */
  /* حالة محفوظة زي الشاشة: 10 باليت وصافي 75 كجم غلط */
  s.mix=[{i:0,pal:10,net:75},{i:1,pal:11,net:11*140*7.5}];
  const m=E.mixList(s);
  close(m[0].net,10*154*7.5,1e-9,'مقفول يتصلح');
  close(m[1].net,11*140*7.5,1e-9,'أوبن زي ما هو');
  close(m.reduce((a,r)=>a+r.net,0),23100,1e-9,'21 باليت = 23.10 طن');
  const r=E.calcMix(s);
  close(r.mix.totNet,23100,1e-9);
  close(r.mix.totPal,21,1e-9);
  close(r.mix.rows[0].pct,50,1e-9);
  close(r.mix.rows[1].pct,50,1e-9);
});

t('وزن الـ DEF 7 كجم: 10×154×7 + 11×140×7',()=>{
  const s=J(E.DEF);E.ensureCostsCatalog(s);
  s.mix=[{i:0,pal:10,net:0},{i:1,pal:11,net:0}];
  const m=E.mixList(s);
  close(m[0].net,10*154*7,1e-9);
  close(m[1].net,11*140*7,1e-9);
  close(m[0].net+m[1].net,21560,1e-9); /* 21.56 طن من 24 */
});

t('v2.9.5: خلطة محفوظة بالطن من غير باليتات (pal=0) = صافيها صفر ومطلوب عدد الباليتات (مفيش تخمين ولا 24 طن)',()=>{
  const s=J(E.DEF);E.ensureCostsCatalog(s);
  s.mix=[{i:0,pal:0,net:12000},{i:1,pal:0,net:12000}];
  const m=E.mixList(s);
  assert.strictEqual(m[0].net,0);assert.strictEqual(m[1].net,0);
  const ni=E.netInfo(s);assert.strictEqual(ni.net,0);assert.strictEqual(ni.ok,false);assert.strictEqual(E.calcCost(s).netMiss,true);
  s.mix[0].pal=11;s.mix[1].pal=10;const n2=E.netInfo(s);assert.strictEqual(n2.net,11*154*7+10*140*7);assert.strictEqual(n2.ok,true);assert.strictEqual(E.calcCost(s).net,n2.net);
});

t('palNetKg وعدد الكرتون: 154×7=1078، 140×7=980، 154×7.5=1155',()=>{
  close(E.palNetKg(['كرتون مقفول 7 ك',23,7,154]),1078,1e-12);
  close(E.palNetKg(['كرتون أوبن توب 7 ك',32,7,140]),980,1e-12);
  close(E.palNetKg(['كرتون مقفول 7 ك',23,7.5,154]),1155,1e-12);
  assert.strictEqual(E.palNetKg(['كرتون مقفول 7 ك',23,7]),0);
  assert.strictEqual(E.palNetKg(['كرتون مقفول 7 ك',23,7,0]),0);
});

console.log(n+' اختبار خلطة الباليتات عدّوا');
