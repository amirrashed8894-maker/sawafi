/* قرار شراء الخام: مطابقة calc() الأصلية للصوافي (core.js) وللتكاليف (costs-core.js) بالظبط + بحوث العمليات + الحالات الحدية */
const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const BE=require('../be-core.js');
/* v2.9.6: اختبارات الحساب القديمة من غير رسوم التحويل (bank=0)؛ الرسوم في test/bank-fee.test.js */
const load=(file,extra)=>{const c={module:{exports:{}},console,localStorage:{getItem:()=>null},JSON};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8')+(extra||''),c);return c.module.exports};
const SAW=load('../core.js');const PINNED=load('../core.js',fs.readFileSync(path.join(__dirname,'../pinned.js'),'utf8'));
const CIT=load('../costs-core.js');const CDEF=load('../costs-core.js',';module.exports=JSON.parse(JSON.stringify(DEF))');
const close=(a,b,tol,msg)=>assert.ok(Math.abs(a-b)<=tol,msg+': '+a+' vs '+b);
let n=0;const t=(name,fn)=>{fn();n++;console.log('✓',name)};
const J=o=>JSON.parse(JSON.stringify(o));
function safi(){const S=J(PINNED);S.pk.forEach(p=>{if(/ 7 ك/.test(p[0]))p[1]=7});return S}
function costs(){const c=BE.costsFrom(null);c.pw=0;return c}
const dec=()=>BE.decFrom(null);
t('نسخة DEF التكاليف في be-core = costs-core.js بالظبط',()=>assert.deepStrictEqual(J(BE.COSTS_DEF),J(CDEF)));
/* v2.9.3: الأرقام الأساسية بقت فرزة 8 وهالك 3.5%. الاختبار ده أرقامه المرجعية محسوبة على القديمة (7 / 0.5%) فبنثبتها هنا؛ الجديدة في test/costs/cull8-loss35.test.js */
{const LEG={cullP:7,loss:0.005,migCull8:1};Object.assign(BE.COSTS_DEF,LEG);Object.assign(CIT.DEF,LEG);CIT.DEF.bank=0;BE.COSTS_DEF.bank=0;}
t('أرقام أمير: حاوية أساسي، 21 باليت، الدولار 53.5، النولون 2,800$',()=>{assert.strictEqual(PINNED.mode,'حاوية');assert.strictEqual(PINNED.egp,53.5);assert.strictEqual(PINNED.fC,2800);assert.strictEqual(BE.DEC_DEF.cap['حاوية'],21);assert.strictEqual(BE.DEC_DEF.base,'حاوية')});
for(const mode of BE.MODES){
 t('صافي الطن = calc() الصوافي ('+mode+')',()=>{const S=safi();S.mode=mode;const C=BE.ctx(S,costs(),dec(),mode);const it=dec().items[0];const q=C.cap*it.cpp;S.lines=[[it.v,it.pk,q,it.p]];
  const nbSaw=SAW.calc(S).lines[0].nt*S.egp;const x=BE.item(C,it);close(x.rev-C.sharedE/(q*x.w/1000),nbSaw,1e-6,'صافي/طن')});
 t('R* داخل calc() التكاليف = صافي الطن ('+mode+')',()=>{const S=safi();const cs=costs();const C=BE.ctx(S,cs,dec(),mode);
  for(const it of dec().items){const p=BE.itemBE(C,it);S.mode=mode;S.lines=[[it.v,it.pk,C.cap*it.cpp,it.p]];const nb=SAW.calc(S).lines[0].nt*S.egp;
   const c2=J(CIT.DEF);c2.net=p.T*1000;c2.raw=p.R;c2.pw=0;c2.pkg=c2.pk.findIndex(z=>z[0]===it.pk);c2.variety='برتقال أبوسرة تلوين';close(CIT.calc(c2).ton,nb,1e-6,'تكلفة الطن عند R*')}});
}
t('مزيج أصناف = مطابق لمجموع السطور في calc() الصوافي',()=>{const S=safi();const cs=costs();const D=dec();const C=BE.ctx(S,cs,D,'حاوية');const n=[13,8];const p=BE.planBE(C,D.items,n);
 S.mode='حاوية';S.lines=D.items.map((it,i)=>[it.v,it.pk,n[i]*it.cpp,it.p]);const r=SAW.calc(S);const netE=r.netEgp;
 const costAtR=p.rows.reduce((a,x)=>a+x.t*(p.R*C.k-C.credit+x.pkg+C.sup+x.wash),0);close(costAtR,netE,1e-5,'تكلفة الشحنة عند R* = صافي الشحنة')});
t('سعر البيع العكسي',()=>{const C=BE.ctx(safi(),costs(),dec(),'حاوية');const it=dec().items[1];close(BE.priceForRaw(C,it,BE.itemBE(C,it).R),it.p,1e-9,'السعر')});
t('سيمبلكس',()=>{const r=BE.simplex([3,5],[[1,0],[0,2],[3,2]],[4,12,18]);close(r.z,36,1e-9,'z')});
t('الأمثل = أحسن توزيع صحيح (فحص بالقوة)',()=>{const C=BE.ctx(safi(),costs(),dec(),'حاوية');
 const items=[{v:'أبو سرة',pk:'كرتون أوبن توب 7 ك',cpp:140,p:22},{v:'أبو سرة',pk:'كرتون مقفول 7 ك',cpp:154,p:18},{v:'أبو سرة',pk:'كرتون مقفول 15 ك',cpp:72,p:42,max:6}];
 const o=BE.optimize(C,items);let best=-1e9;for(let a=0;a<=21;a++)for(let c=0;c<=6&&a+c<=21;c++)best=Math.max(best,BE.planBE(C,items,[a,21-a-c,c]).R);
 assert.ok(o.R>=best-1e-9);close(o.Rint,best,1e-9,'صحيح');assert.strictEqual(o.ni.reduce((s,v)=>s+v,0),21)});
t('قيد نسبة المقاس',()=>{const C=BE.ctx(safi(),costs(),dec(),'حاوية');const items=[{v:'أبو سرة',sz:'24',pk:'كرتون أوبن توب 7 ك',cpp:140,p:22,share:40},{v:'أبو سرة',pk:'كرتون مقفول 7 ك',cpp:154,p:18}];
 const o=BE.optimize(C,items);const a=o.n[0]*0.98,b=o.n[1]*1.078;assert.ok(a<=0.4*(a+b)+1e-6)});
t('حالات حدية: فاضي/صفر/سالب',()=>{const C=BE.ctx(safi(),costs(),dec(),'حاوية');
 assert.strictEqual(BE.planBE(C,[],[]).R,null);assert.strictEqual(BE.item(C,{v:'أبو سرة',pk:'كرتون مقفول 7 ك',cpp:0,p:18}).ok,false);
 assert.strictEqual(BE.optimize(C,[{v:'x',pk:'كرتون مقفول 7 ك',cpp:'',p:''}]).status,'empty');
 const neg=BE.itemBE(C,{v:'أبو سرة',pk:'كرتون مقفول 7 ك',cpp:154,p:2});assert.ok(neg.R<0,'R سالب '+neg.R);
 const S0=safi();S0.sar=0;assert.strictEqual(BE.itemBE(BE.ctx(S0,costs(),dec(),'حاوية'),dec().items[0]).R,null);
 const o=BE.optimize(C,[{v:'أبو سرة',pk:'كرتون مقفول 7 ك',cpp:154,p:2}]);assert.strictEqual(o.status,'ok');assert.ok(o.R<0)});
t('تحميل التكاليف زي costs-app (برتقال ← 3 أصناف، sar افتراضي)',()=>{const c=BE.costsFrom({var:[['برتقال',2000],['ليمون',1500]],raw:12});assert.strictEqual(c.var.length,4);assert.strictEqual(c.var[0][0],'برتقال أبوسرة');assert.strictEqual(c.raw,12);assert.strictEqual(c.sar,3.7567);/* v2.9.5: الريال موحّد 3.7567 */assert.strictEqual(c.pk.length,6)});
t('استيراد التكاليف القديمة: JSON و COSTS1 ورفض الغلط',()=>{const S={raw:11,cullP:6,loss:0.01,cull:0.2,pw:0.005,pk:[['كرتون مقفول 7 ك',25,7]],sup:[['باليت',500]],var:[['ليمون',1700]]};
 assert.strictEqual(BE.parseCostsImport(JSON.stringify({app:'citrus-costs',S})).raw,11);
 assert.strictEqual(BE.parseCostsImport('COSTS1:'+Buffer.from(JSON.stringify({app:'citrus-costs',S}),'utf8').toString('base64')).cull,0.2);
 assert.strictEqual(BE.parseCostsImport(JSON.stringify({app:'sawafi',S})),null);assert.strictEqual(BE.parseCostsImport('كلام'),null)});
t('الغسيل حسب الصنف',()=>{const c=BE.costsFrom(null);assert.strictEqual(BE.washOf(c,'أبو سرة'),2500);assert.strictEqual(BE.washOf(c,'صيفي'),1800);assert.strictEqual(BE.washOf(c,'كلمنتينا'),1800);assert.strictEqual(BE.washOf(c,''),null)});
t('decFrom يقبل حفظ ناقص',()=>{const d=BE.decFrom({cap:{'حاوية':20},items:[]});assert.strictEqual(d.cap['براد'],23);assert.strictEqual(d.cap['حاوية'],20);assert.strictEqual(d.base,'حاوية')});

const MIG=require('../exp-migrate.js');
const sumC=e=>e.reduce((a,x)=>a+(+x[2]||0),0),sumB=e=>e.reduce((a,x)=>a+(+x[1]||0),0);
t('مصروفات الحاوية الجديدة في الإدخالات الجديدة: 6,500 + 2,000 = 8,500 والبراد 6,500 + 15,000',()=>{const C=BE.ctx(PINNED,BE.costsFrom(null),dec(),'حاوية');assert.strictEqual(C.expSar,8500);assert.strictEqual(PINNED.fC,2800);
 assert.deepStrictEqual(J(PINNED.exp.filter(r=>+r[2])),[['تخليص ونقل من الميناء',0,6500],['دخولية',0,2000]]);const B=BE.ctx(PINNED,BE.costsFrom(null),dec(),'براد');assert.strictEqual(B.expSar,6500);assert.strictEqual(PINNED.fB,15000);assert.strictEqual(PINNED.expV,2)});
function oldPinnedExp(){return [['مصروفات البراد في السعودية (إجمالي)',6500,0]].concat(J(SAW.DEF.exp).map(e=>[e[0],0,e[2]]))}
t('ترحيل: البنود القديمة بالظبط (نسخة 17/11) ← البندين الجداد، والبراد زي ما هو',()=>{const s={exp:oldPinnedExp()};assert.strictEqual(sumC(s.exp),13886);const b0=sumB(s.exp);
 assert.strictEqual(MIG.migrateExp(s),true);assert.strictEqual(sumC(s.exp),8500);assert.strictEqual(sumB(s.exp),b0);assert.strictEqual(s.expV,2);
 assert.deepStrictEqual(J(s.exp),[['مصروفات البراد في السعودية (إجمالي)',6500,0],['تخليص ونقل من الميناء',0,6500],['دخولية',0,2000],['مصاريف أخرى',0,0]]);
 assert.strictEqual(MIG.migrateExp(s),false,'مرة واحدة');assert.strictEqual(sumC(s.exp),8500)});
t('ترحيل: DEF الأصلي (بنود ليها قيم براد) — البراد مايتلمسش',()=>{const s={exp:J(SAW.DEF.exp)};const b0=J(s.exp).map(r=>[r[0],r[1]]).filter(r=>+r[1]);
 assert.strictEqual(MIG.migrateExp(s),true);assert.strictEqual(sumC(s.exp),8500);assert.deepStrictEqual(J(s.exp).filter(r=>+r[1]).map(r=>[r[0],r[1]]),b0);assert.strictEqual(sumB(s.exp),sumB(SAW.DEF.exp))});
t('ترحيل: أي رقم معدّل أو بند زيادة ← مايتغيرش حاجة',()=>{for(const mod of [e=>{e[7][2]=5000},e=>{e.push(['بند جديد',0,100])},e=>{e[1][0]='موقف'},e=>{e.splice(3,1)},e=>{e.push(['تخليص',0,5076])}]){const e=oldPinnedExp();mod(e);const s={exp:J(e)};
  assert.strictEqual(MIG.migrateExp(s),false);assert.deepStrictEqual(J(s.exp),J(e));assert.strictEqual(s.expV,2)}});
t('ترحيل: التقرير القديم اللي بيتفتح (يوم محفوظ/ملف) بيتعلّم من غير تغيير',()=>{const s={exp:oldPinnedExp()};MIG.keepExp(s);assert.strictEqual(MIG.migrateExp(s),false);assert.strictEqual(sumC(s.exp),13886)});
t('calc() الأصلية بعد الترحيل: الصافي بيزيد بفرق المصروفات بالظبط (5,386 ريال)',()=>{const a=J(PINNED);a.exp=oldPinnedExp();a.expV=undefined;const b=J(a);MIG.migrateExp(b);a.mode=b.mode='حاوية';
 close(SAW.calc(b).net-SAW.calc(a).net,5386,1e-6,'فرق الصافي')});
t('المثال: 13 أوبن توب × 22 + 8 مقفول × 18، 21 باليت، 53.5 ج',()=>{const S=J(PINNED);const cs=BE.costsFrom(null);const D=dec();const C=BE.ctx(S,cs,D,'حاوية');const p=BE.planBE(C,D.items,[13,8]);
 assert.strictEqual(C.E,53.5);assert.strictEqual(C.cap,21);assert.ok(p.R>13.1,'أعلى من 13.10 القديم: '+p.R)});
/* v2.1.0 — القرار في الاتجاهين (BE.twoWay): مثال أمير + الاتساق */
const r2=x=>Math.round(x*100)/100;
/* v2.9.5: المدخلات المثبّتة بقت 10 + 11 = 21 باليت (حاوية واحدة) ووزن الكرتونة 7 ك من التكاليف (مش 7.15) — كانت 17.08 / 15.77 / 16.07 (على أرقام الفرزة 7 والهالك 0.5% المثبتة في الاختبار) */
t('مثال أمير (v2.9.5): خام 10 ج ← أقل سعر بيع 16.91 أوبن توب و 15.61 مقفول (حاوية)، وتعادل الخام 16.47 ج/كجم',()=>{const tw=BE.twoWay(J(PINNED),BE.costsFrom(null),dec());
 assert.strictEqual(tw.raw,10);assert.strictEqual(tw.base.m,'حاوية');assert.strictEqual(tw.sec.m,'براد');
 assert.deepStrictEqual(tw.base.items.map(x=>r2(x.minP)),[16.91,15.61]);assert.strictEqual(r2(tw.base.R),16.47);
 assert.deepStrictEqual(tw.sec.items.map(x=>r2(x.minP)),[17.13,15.81]);assert.strictEqual(r2(tw.sec.R),16.12);
 assert.deepStrictEqual(tw.base.items.map(x=>r2(x.gap)),[5.09,2.39])});
t('twoWay = نفس priceForRaw و planBE(planN) و itemBE (حساب واحد)',()=>{const S=J(PINNED),cs=BE.costsFrom(null),D=dec();const tw=BE.twoWay(S,cs,D);
 for(const M of tw.modes){const C=BE.ctx(S,cs,D,M.m);close(M.R,BE.planBE(C,D.items,BE.planN(D,M.m)).R,1e-12,'R '+M.m);
  M.items.forEach((x,i)=>{close(x.minP,BE.priceForRaw(C,D.items[i],cs.raw),1e-12,'minP');close(x.Ralone,BE.itemBE(C,D.items[i]).R,1e-12,'Ralone')})}});
t('الاتجاهين بيرجعوا لبعض: البيع بأقل سعر ← تعادل الخام = سعر الخام النهارده',()=>{const S=J(PINNED),cs=BE.costsFrom(null),D=dec();
 for(const m of BE.MODES){const C=BE.ctx(S,cs,D,m);for(const raw of [6,10,14.5]){D.items.forEach(it=>{const p=BE.priceForRaw(C,it,raw);close(BE.itemBE(C,Object.assign({},it,{p})).R,raw,1e-9,'رجوع '+m)})}}});
t('twoWay: الأساسي براد لو اتغيّر، وصنف ناقص = — من غير NaN',()=>{const D=dec();D.base='براد';D.items.push({v:'',pk:'',p:'',cpp:'',pal:''});const tw=BE.twoWay(J(PINNED),BE.costsFrom(null),D);
 assert.strictEqual(tw.base.m,'براد');assert.strictEqual(tw.base.items[2].ok,false);assert.strictEqual(tw.base.items[2].minP,null);assert.ok(isFinite(tw.base.R))});
t('safi-fresh.js = DEF و PINNED من core.js و pinned.js بالظبط',()=>{const SF=require('../safi-fresh.js');const D0=load('../core.js',';module.exports=JSON.parse(JSON.stringify(DEF))');
 assert.deepStrictEqual(J(SF.DEF),J(D0));assert.deepStrictEqual(J(SF.PINNED),J(PINNED))});
t('BETwo.html: نفس الأرقام في الرئيسية وصندوق التكاليف',()=>{const TW=require('../be-two.js');const tw=BE.twoWay(J(PINNED),BE.costsFrom(null),dec());
 for(const o of [{showSec:true},{compact:true,showSec:true}]){const h=TW.html(tw,o);['16.91','15.61','16.47','17.13','15.81','16.12'].forEach(s=>assert.ok(h.includes(s),s+' '+JSON.stringify(o)));assert.ok(!/NaN|undefined/.test(h))}
 /* v2.9.5 (أمير t35u): من غير طلب المقارنة البراد مش ظاهر */
 for(const o of [{},{compact:true}]){const h=TW.html(tw,o);['16.91','15.61','16.47'].forEach(s=>assert.ok(h.includes(s),s));['17.13','15.81','البراد'].forEach(s=>assert.ok(!h.includes(s),'مخفي '+s+' '+JSON.stringify(o)));assert.ok(!/NaN|undefined/.test(h))}});
t('③ السيناريوهات: 15 سطر من −7 لـ +7، والحالي = itemBE، والربح صفر عند أقل سعر',()=>{const S=J(PINNED),cs=BE.costsFrom(null),D=dec();const tw=BE.twoWay(S,cs,D);
 for(const M of tw.modes)M.scen.forEach((s,i)=>{assert.strictEqual(s.rows.length,15);assert.deepStrictEqual(s.rows.map(r=>r.d),[-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7]);
  const C=BE.ctx(S,cs,D,M.m);const cur=s.rows[7];close(cur.R,BE.itemBE(C,D.items[i]).R,1e-12,'R الحالي');close(cur.perTon,s.rev-s.total,1e-6,'ربح الطن = الإيراد − التكلفة');
  close(cur.perShip,cur.perTon*s.T,1e-6,'ربح الشحنة');close(s.egy,cs.raw*C.k-C.credit+s.pkg+s.sup+s.wash,1e-9,'تكاليف مصر');close(s.share*s.T,C.sharedE,1e-6,'نصيب المصروفات');
  const q=BE.planBE(C,[Object.assign({},D.items[i],{p:s.minP})],[C.cap]);close(q.profitAt(cs.raw),0,1e-6,'صفر عند أقل سعر');
  for(let k=1;k<15;k++)assert.ok(s.rows[k].perShip>s.rows[k-1].perShip&&s.rows[k].R>s.rows[k-1].R,'متزايد')});
 const A=tw.base.scen[0];assert.deepStrictEqual([Math.round(A.rows[7].R*100)/100,Math.round(A.rows[7].perTon),Math.round(A.rows[7].perShip)],[18.23,9731,200263]);/* v2.9.5: الحاوية = 21 باليت × 140 × 7 ك = 20.58 طن من التكاليف (كانت 17.8/9221/193831 على 7.15) */
 const B=tw.sec.scen[1];assert.deepStrictEqual([Math.round(B.rows[7].R*100)/100,Math.round(B.rows[7].perShip)],[13.54,103768]);assert.strictEqual(tw.sec.scen[0].cap,23)});
t('③ سعر بيع أقل من 7 ريال: السطور اللي سعرها صفر أو سالب بتتشال من غير NaN',()=>{const D=dec();D.items[0].p=4;const s=BE.twoWay(J(PINNED),BE.costsFrom(null),D).base.scen[0];
 assert.deepStrictEqual(s.rows.map(r=>r.p),[1,2,3,4,5,6,7,8,9,10,11]);assert.ok(s.rows.every(r=>isFinite(r.R)&&isFinite(r.perShip)))});
console.log(n+' اختبار عدّوا');
