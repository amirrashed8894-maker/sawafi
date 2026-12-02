/* v2.9.4 (t33u) — صافي الكرتونة كجم (S.pk[i][2]) بيمشي في الأطنان وتكلفة العبوة وغطاء الباليت للطن، ونفس المحرك اللي بتستعمله الصوافي (calcCost لكل صنف). */
const assert=require('assert');const CC=require('../../costs-core.js');
const J=o=>JSON.parse(JSON.stringify(o));let n=0;const t=(name,fn)=>{fn();n++;console.log('✓',name)};const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=tol,m+': '+a+' vs '+b);
const base=()=>{const S=J(CC.DEF);CC.ensureCostsCatalog(S);Object.assign(S,{net:24000,usd:54,raw:11.1,cullP:8,loss:0.035,cull:0.49,pw:0,pkg:1,variety:'برتقال أبوسرة تلوين',migCull8:1,migNapkin:1,cover:{price:42,n:2}});S.var[0][1]=2800;S.pk[0][2]=7.5;S.pk[1][2]=7.5;delete S.mix;return S};
t('عبوة واحدة: تكلفة العبوة وغطاء الباليت للطن بمعادلة مستقلة',()=>{for(const w of [7,7.5,8,9.25]){const S=base();S.pk[1][2]=w;const r=CC.calcCost(S);
 const N=21*140*w;/* v2.9.5: الصافي = 21 باليت × 140 × كجم */close(r.net,N,1e-9,'net '+w);close(r.pkgC,Math.ceil(N/w)*32/(N/1000),1e-9,'pkgC '+w);close(r.cover.used,84/(140*w/1000),1e-9,'cover '+w)}});
t('بدون تعديل (7.5): 23,342.49 زي hand_cost.py',()=>close(CC.calcDisc(base()).ton,23342.49,0.006,'ton'));
t('8 كجم: 23,070.82',()=>{const S=base();S.pk[1][2]=8;close(CC.calcDisc(S).ton,23070.82,0.006,'ton')});
t('خلطة بالباليتات: الطن = باليت × كرتون/باليت × كجم',()=>{const S=base();S.pk[0][3]=154;S.pk[1][3]=140;S.mix=[{i:0,pal:12,net:0},{i:1,pal:11,net:0}];S.pk[0][2]=8;const r=CC.calcCost(S);
 const rows=r.mix.rows;close(rows[0].net,12*154*8,1e-9,'net1');close(rows[1].net,11*140*7.5,1e-9,'net2')});
t('الصوافي: calcCost لصنف تاني بياخد وزن العبوة المعدّل',()=>{const S=base();S.pk[1][2]=8;S.variety='يوسفي';const a=base();a.variety='يوسفي';const x=CC.calcCost(S),y=CC.calcCost(a);close(x.pkgC,Math.ceil(21*140*8/8)*32/(21*140*8/1000),1e-9,'pkgC');assert.ok(x.ton<y.ton)});
console.log(n+' اختبار وزن الكرتونة عدّوا');
