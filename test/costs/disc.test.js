/* v2.9.0 — خصم الخام: مثال أمير + الأنواع + التحذير + من غير خصم النتائج = calcMix */
const assert=require('assert'),E=require('../../costs-core.js');
const J=o=>JSON.parse(JSON.stringify(o));
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=(tol||1e-9)*Math.max(1,Math.abs(b)),(m||'')+' '+a+' vs '+b);
function base(){const S=J(E.DEF);E.ensureCostsCatalog(S);S.usd=53.5;S.raw=11.75;S.cull=0.25;S.cullP=5;S.loss=0.005;S.variety='برتقال أبوسرة تلوين';S.cover={on:false};S.net=E.netInfo(S).net;return S}
/* v2.9.5: صافي الحاوية محسوب = 21 باليت × 154 × 7 ك = 22,638 كجم (كان 24 طن ثابت) */
const T=22.638;
let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};

t('من غير خصم: calcDisc = calcMix في كل الحقول الأصلية',()=>{
  const S=base();const a=E.calcMix(S),b=E.calcDisc(S);
  ['ton','kg','rawT','pkgC','supT','wash','buy','lossC','cullC','cont','rawNeed','perPkg','packed','bought'].forEach(k=>assert.strictEqual(a[k],b[k],k));
  a.cmp.forEach((x,i)=>{assert.strictEqual(x.v,b.cmp[i].v);assert.strictEqual(x.d,b.cmp[i].d)});
  assert.strictEqual(b.disc.on,false);
});

t('مثال أمير: 6 طن × 10 ج/كجم = 60,000 ج على 1 حاوية 22.638 طن صافي → 2,650.41 ج/طن',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'kg',val:10,qty:6,n:1}};
  const r=E.calcDisc(S),D=r.disc;
  close(D.tot,60000,1e-12,'tot');close(D.perC,60000,1e-12,'perC');assert.strictEqual(S.net,22638);close(D.perTon,60000/T,1e-12,'perTon');
  close(r.ton,r.ton0-60000/T,1e-12,'ton');close(r.cont,r.cont0-60000,1e-12,'cont');
  close(r.perPkg,r.perPkg0-60000/T/1000*7,1e-12,'pack 18.55');
  assert.strictEqual(D.warn,false);
});

t('نسبة: 6 طن × 11.75 ج/كجم × 10% = 7,050 ج → 311.42 ج/طن',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'pct',val:10,qty:6,n:1}};
  const D=E.calcDisc(S).disc;close(D.tot,6*1000*11.75*0.10,1e-12,'tot');close(D.perTon,7050/T,1e-12,'perTon');
});

t('مبلغ إجمالي 60,000 ج على حاوية (من غير كمية) = نفس أثر 60,000 ÷ 22.638',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'tot',val:60000,n:1}};
  const D=E.calcDisc(S).disc;close(D.tot,60000,1e-12);close(D.perTon,60000/T,1e-12);
});

t('على حاويتين: نفس الـ 60,000 تتوزع → 30,000 ÷ 22.638',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'kg',val:10,qty:6,n:2}};
  const D=E.calcDisc(S).disc;close(D.tot,60000,1e-12);close(D.perC,30000,1e-12);close(D.perTon,30000/T,1e-12);
});

t('تحذير وقصّ الكمية لو أكبر من خام N حاوية (نوع ج/كجم)',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'kg',val:10,qty:100,n:1}};
  const r=E.calcMix(S),D=E.discTotal(S,r);
  assert.ok(D.warn&&D.capped,'warn+cap');
  assert.ok(D.qtyEff<=D.rawNeedN+1e-9,D.qtyEff+' '+D.rawNeedN);
  close(D.tot,D.qtyEff*1000*10,1e-9,'capped tot');
});

t('الخصم لكل صنف: أبوسرة فيه خصم، يوسفي من غير',()=>{
  const S=base();S.discBy={'برتقال أبوسرة تلوين':{typ:'kg',val:10,qty:6,n:1}};
  const a=E.calcDisc(S);assert.ok(a.disc.on&&Math.abs(a.disc.perTon-60000/T)<1e-9);
  S.variety='يوسفي';S.raw=9;const b=E.calcDisc(S);assert.strictEqual(b.disc.on,false);assert.strictEqual(b.ton,E.calcMix(S).ton);
});

t('discApplied: شحنة حاويتين (2 × 22.638 طن) و N=1 → الخصم المطبق 60,000 مش 120,000',()=>{
  const S=base();S.discBy={[S.variety]:{typ:'kg',val:10,qty:6,n:1}};
  const one=E.discApplied(S,S.variety,T),two=E.discApplied(S,S.variety,2*T);
  close(one.applied,60000,1e-9,'1 cont');close(two.applied,60000,1e-9,'2 cont still 60k');
  close(two.perTonUsed,60000/(2*T),1e-9,'avg');
  close(one.perTonUsed,60000/T,1e-9,'alloc rate');
});

t('2000 حالة عشوائية: من غير خصم الحقول الأصلية = calcMix حرفياً',()=>{
  let seed=290290;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(R()*a.length)];
  for(let i=0;i<2000;i++){
    const S=J(E.DEF);E.ensureCostsCatalog(S);
    S.raw=+(6+R()*10).toFixed(2);S.cull=+(R()*0.3).toFixed(3);S.loss=+(R()*0.03).toFixed(4);S.pw=pick([0,0.005,0.01]);
    const net0=pick([24000,23520,21000]);S.cullP=+(3+R()*6).toFixed(2);S.usd=+(48+R()*10).toFixed(2);
    S.sup.forEach(x=>x[1]=Math.round(R()*600));S.var.forEach(v=>v[1]=Math.round(1000+R()*2000));
    S.variety=pick(S.var)[0];S.rawBy={};S.var.forEach(v=>{S.rawBy[v[0]]=+(4+R()*14).toFixed(2)});S.rawBy[S.variety]=S.raw;
    S.pkg=Math.floor(R()*S.pk.length);
    if(R()<0.3){const a=Math.floor(R()*S.pk.length);S.mix=E.defaultMix(S,[a,(a+1)%S.pk.length])}
    S.net=E.netInfo(S).net||net0;/* v2.9.5: calcMix بتاخد s.net، calcDisc بتحسبه من الباليتات */
    if(R()<0.2)S.discBy={}; // explicitly empty
    S.cover={on:false};
    const a=E.calcMix(S),b=E.calcDisc(S);
    ['ton','kg','rawT','pkgC','supT','wash','buy','cont','rawNeed'].forEach(k=>{
      if(a[k]!==b[k]){assert.strictEqual(a[k],b[k],'i='+i+' '+k)}
    });
    assert.strictEqual(b.disc.on,false);
  }
});

console.log(n+' اختبار خصم الخام عدّوا');
