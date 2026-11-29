/* v2.9.0 — غطاء باليت + مناديل وبصمة: المستثنى والصفر = calcMix؛ العبوات اللي عندها صندوق/باليت بتتأثر */
const assert=require('assert'),E=require('../../costs-core.js');
const J=o=>JSON.parse(JSON.stringify(o));
const close=(a,b,tol,m)=>assert.ok(Math.abs(a-b)<=(tol||1e-9)*Math.max(1,Math.abs(b)),(m||'')+' '+a+' vs '+b);
function base(){const S=J(E.DEF);E.ensureCostsCatalog(S);S.usd=53.5;S.raw=11.75;S.cull=0.25;S.cullP=5;S.loss=0.005;S.net=24000;S.variety='برتقال أبوسرة تلوين';return S}
function sameCore(a,b,msg){['ton','kg','rawT','pkgC','supT','wash','buy','lossC','cullC','cont','rawNeed','perPkg'].forEach(k=>assert.strictEqual(a[k],b[k],(msg||'')+' '+k+' '+a[k]+' vs '+b[k]))}
let n=0;const t=(m,f)=>{f();n++;console.log('✓',m)};

t('غطاء متوقف: calcCost = calcMix حرفياً (أبوسرة)',()=>{
  const S=base();S.cover={on:false};const a=E.calcMix(S),b=E.calcCost(S);
  sameCore(a,b);a.cmp.forEach((x,i)=>{assert.strictEqual(x.v,b.cmp[i].v,x.n);assert.strictEqual(x.d,b.cmp[i].d,x.n+' d')});
});

t('مقفول 7/14/15 ك مستثناة: تكلفة الطن زي calcMix حتى والغطاء شغّال',()=>{
  const S=base();
  ['كرتون مقفول 7 ك','كرتون مقفول 14 ك','كرتون مقفول 15 ك'].forEach(name=>{
    const i=S.pk.findIndex(p=>p[0]===name);S.pkg=i;S.mix=null;
    const a=E.calcMix(S),b=E.calcCost(S);
    close(b.ton,a.ton,1e-12,name+' ton');
    close(b.cmp[i].v,a.cmp[i].v,1e-12,name+' cmp');
  });
});

t('صندوق بلاستيك 5 ك ملوّن: 200×5 ك = 1000 كجم/باليت، 84 ج/باليت = 84 ج/طن',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='صندوق بلاستيك 5 ك ملوّن');assert.ok(i>=0);
  S.pkg=i;const a=E.calcMix(S),b=E.calcCost(S),x=E.coverPerTon(S,S.pk[i]);
  close(x.palNet,1000,1e-12,'palNet');close(x.perTon,84,1e-12,'perTon');
  close(b.ton,a.ton+84,1e-12,'ton');close(b.cmp[i].v,a.cmp[i].v+84,1e-12,'cmp');
});

t('صندوق بلاستيك 2.5 ك ملوّن: 400×2.5 = 1000 كجم، برضو 84 ج/طن',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='صندوق بلاستيك 2.5 ك ملوّن');S.pkg=i;
  const a=E.calcMix(S),b=E.calcCost(S);
  close(b.ton,a.ton+84,1e-12,'ton');
});

t('أوبن توب 7 ك من غير صندوق/باليت: الخصم صفر + تحذير miss، والطن زي calcMix',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='كرتون أوبن توب 7 ك');S.pkg=i;
  const x=E.coverPerTon(S,S.pk[i]);assert.strictEqual(x.miss,true);assert.strictEqual(x.perTon,0);
  close(E.calcCost(S).ton,E.calcMix(S).ton,1e-12,'ton');
});

t('أوبن توب 7 ك بصناديق/باليت 140 (من القرار/الصوافي): صافي 980 كجم → 84/0.98 = 85.714 ج/طن',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='كرتون أوبن توب 7 ك');S.pk[i][3]=140;S.pkg=i;
  const x=E.coverPerTon(S,S.pk[i]),a=E.calcMix(S),b=E.calcCost(S);
  close(x.palNet,980,1e-12,'palNet');close(x.perTon,84/(980/1000),1e-12,'perTon');
  close(b.ton,a.ton+x.perTon,1e-12,'ton');
});

t('جامبو 15 ك من غير صندوق/باليت في الجدول: miss، مفيش رقم مخترع',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='صندوق بلاستيك جامبو 15 ك');S.pkg=i;
  const x=E.coverPerTon(S,S.pk[i]);assert.ok(x.takes);assert.strictEqual(x.miss,true);assert.strictEqual(x.perTon,0);
});

t('علم الغطاء قابل للتعديل: مقفول 7 لو اتفعّل وكتبنا 154 صندوق، بيتضاف 84/(154*7/1000)',()=>{
  const S=base();const i=S.pk.findIndex(p=>p[0]==='كرتون مقفول 7 ك');S.pk[i][3]=154;S.coverBy={'كرتون مقفول 7 ك':true};S.pkg=i;
  const x=E.coverPerTon(S,S.pk[i]);close(x.perTon,84/(154*7/1000),1e-12);
  close(E.calcCost(S).ton,E.calcMix(S).ton+x.perTon,1e-12);
});

t('أبوسرة بياخد مناديل: calcCost (غطاء واقف) = calcMix، البند 170 زي ما هو',()=>{
  const S=base();S.cover={on:false};const a=E.calcMix(S),b=E.calcCost(S);
  sameCore(a,b);assert.strictEqual(b.napkin.takes,true);assert.strictEqual(b.napkin.on,false);assert.strictEqual(a.supT,1498);
});

t('يوسفي وأفندي افتراضيًا من غير مناديل وبصمة: المستلزمات −170',()=>{
  const S=base();S.cover={on:false};
  S.variety='يوسفي';const a=E.calcMix(S),b=E.calcCost(S);
  close(b.supT,a.supT-170,1e-12,'يوسفي supT');close(b.ton,a.ton-170,1e-12,'يوسفي ton');assert.strictEqual(b.napkin.takes,false);
  S.variety='أفندي';const c=E.calcCost(S);close(c.ton,E.calcMix(S).ton-170,1e-12,'أفندي');
});

t('كلمنتين / فريمونت / موركوت / موركيت / افندي: نفس الاستثناء الافتراضي (تصنيف القرار)',()=>{
  const S=base();S.cover={on:false};
  ['كلمنتين','فريمونت','موركوت','موركيت','افندي يوسفي'].forEach(v=>{
    assert.strictEqual(E.napkinTakes(S,v),false,v);
  });
  ['برتقال أبوسرة تلوين','برتقال بلدي','ليمون','جريب فروت'].forEach(v=>{
    assert.strictEqual(E.napkinTakes(S,v),true,v);
  });
});

t('علم مناديل قابل للتعديل: يوسفي لو اتفعّل، الرقم يرجع زي calcMix',()=>{
  const S=base();S.cover={on:false};S.variety='يوسفي';S.napkinBy={يوسفي:true};
  close(E.calcCost(S).ton,E.calcMix(S).ton,1e-12);
});

t('البند موحّد «مناديل وبصمة» = 170، من غير تقسيم',()=>{
  const S=base();const L=E.napkinLine(S);assert.strictEqual(L[0],'مناديل وبصمة');assert.strictEqual(+L[1],170);
});

t('cover.used على 5 ك = 84، وعلى مقفول 7 = 0',()=>{
  const S=base();
  const i5=S.pk.findIndex(p=>p[0]==='صندوق بلاستيك 5 ك ملوّن');S.pkg=i5;
  close(E.calcCost(S).cover.used,84,1e-12,'5k used');
  S.pkg=S.pk.findIndex(p=>p[0]==='كرتون مقفول 7 ك');
  close(E.calcCost(S).cover.used,0,1e-12,'closed7 used');
});

t('خلطة مقفول 7 + أوبن توب 140: cover.used = المتوسط المرجّح، مش غطاء العبوة المختارة لوحدها',()=>{
  const S=base();
  const i0=S.pk.findIndex(p=>p[0]==='كرتون مقفول 7 ك');
  const i1=S.pk.findIndex(p=>p[0]==='كرتون أوبن توب 7 ك');
  S.pk[i1][3]=140;S.pkg=i0;S.mix=[{i:i0,pal:11,net:11*154*7},{i:i1,pal:12,net:12*140*7}];
  const r=E.calcCost(S),add=84/(0.98);
  const tot=S.mix[0].net+S.mix[1].net,exp=(0*S.mix[0].net+add*S.mix[1].net)/tot;
  close(r.cover.used,exp,1e-9,'mix used');
  assert.ok(Math.abs(r.cover.used-(r.cover.sel&&r.cover.sel.perTon||0))>1,'used != sel of مقفول');
  close(r.ton,E.calcMix(S).ton+exp,1e-9,'ton has weighted cover');
});

console.log(n+' اختبار غطاء/مناديل عدّوا');
