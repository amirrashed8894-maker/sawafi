/* v2.9.5 (مراجعة شاملة) — نسبة خصم أكتر من 100% = مدخل غلط (مفيش خصم)؛ 100% وأقل زي ما هي بالظبط. */
const assert=require('assert'),E=require('../../costs-core.js'),CC=require('../../costs-calc.js');
const J=o=>JSON.parse(JSON.stringify(o));
function base(){const S=J(E.DEF);E.ensureCostsCatalog(S);S.usd=53.5;S.raw=11.75;S.cull=0.25;S.variety='برتقال أبوسرة تلوين';return S}
let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};
t('pct 150% → مفيش خصم (bad=pct) والتكلفة = من غير خصم',()=>{
 const S=base();S.discBy={[S.variety]:{typ:'pct',val:150,qty:6,n:1}};const r=E.calcDisc(S),r0=E.calcDisc(base());
 assert.strictEqual(E.discOf(S).on,false);assert.strictEqual(E.discOf(S).bad,'pct');assert.strictEqual(r.ton,r0.ton);assert.strictEqual(r.disc.on,false)});
/* v2.9.5: الصافي محسوب = 21 باليت × 154 × 7 ك = 22,638 كجم (مش 24 طن) */
t('pct 100% بالظبط: 6 طن × 11.75 ج × 100% = 70,500 ج ÷ 22.638 طن = 3,114.23 ج/طن',()=>{
 const S=base();S.discBy={[S.variety]:{typ:'pct',val:100,qty:6,n:1}};const D=E.calcDisc(S).disc;
 assert.ok(D.on);assert.ok(Math.abs(D.tot-70500)<1e-9,D.tot);assert.ok(Math.abs(D.perTon-70500/22.638)<1e-9,D.perTon)});
t('pct 10%: 7,050 ج ÷ 22.638 = 311.42',()=>{
 const S=base();S.discBy={[S.variety]:{typ:'pct',val:10,qty:6,n:1}};const D=E.calcDisc(S).disc;assert.ok(Math.abs(D.perTon-7050/22.638)<1e-9)});
t('kg و tot مش متأثرين بحد الـ 100',()=>{
 const S=base();S.discBy={[S.variety]:{typ:'tot',val:150000,qty:0,n:1}};assert.ok(Math.abs(E.calcDisc(S).disc.perTon-150000/22.638)<1e-9);
 S.discBy[S.variety]={typ:'kg',val:150,qty:1,n:1};assert.ok(E.calcDisc(S).disc.on)});
t('costs-calc.js (الصوافي/القرار) = costs-core.js في الحالة دي',()=>{
 const S=base();S.discBy={[S.variety]:{typ:'pct',val:101,qty:6,n:1}};assert.strictEqual(CC.discOf(S).on,false);assert.strictEqual(CC.calcDisc(J(S)).ton,E.calcDisc(J(S)).ton)});
console.log(n+' اختبار ✓');
