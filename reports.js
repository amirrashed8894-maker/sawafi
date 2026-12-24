/* v2.9.5 (+ v2.9.6 تخزين أمتن) — صفحة «التقارير المحفوظة» (أمير t35u: «اعمل صفحة فيها تقارير محفوظة احفظ فيها عدد لا نهائي من التقارير واسترجعها في اي وقت واعدل عليها واخد عليها قرار»).
   التقرير = نسخة كاملة من بيانات الأقسام التلاتة (التكاليف + الصوافي + القرار + الدولار) زي ما هي على الجهاز + ملخص الأرقام وقت الحفظ.
   التخزين: IndexedDB «sawafi-reports» على الجهاز ده (مفيش سيرفر). نقل لجهاز تاني = تصدير/استيراد ملف JSON.
   الصفحة دي مش بتحمّل كود الأقسام (app.js / costs-app.js / decision.js) فمفيش حاجة بتكتب فوق البيانات وإنت بتسترجع.
   «افتح» = نسخة احتياطية من الحالي (reports.backup) ← نكتب بيانات التقرير ← نروح للقسم. الملخص محسوب بنفس كود القرار والتكاليف. */
(function(){'use strict';
const VER='2.9.13';
const KEYS=['citrusCosts.v2','safiNetback.v2','decision.v1','decision.ext.v1','fx.v1'];
const MIRROR={'safiNetback.v2':'safiNetback.v2.mirror','decision.v1':'decision.v1.mirror'};
const PENDING=['citrusCosts.v2.pending','safiNetback.v2.pending'];
const ACT='reports.active',BK='reports.backup';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function unwrap(raw){try{if(!raw)return null;const p=JSON.parse(raw);return p&&p.S?{S:p.S,t:p.t||0}:{S:p,t:0}}catch(e){return null}}
function cairo(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(e){return new Date(t).toLocaleString()}}
/* ---------- التخزين (v2.9.6) ----------
   أمير (آيفون، جوجل كروم، مش تصفح خاص) داس «احفظ» وطلعله رسالة إن التخزين ممنوع والقايمة فاضية.
   السبب: أي فشل في IndexedDB (فتح القاعدة، أو المعاملة) كان بيتحوّل لرسالة واحدة ثابتة ومفيش بديل ولا إعادة محاولة.
   على iOS (WebKit — كروم الآيفون نفس محرك سفاري) IndexedDB ساعات بيفشل مؤقتًا: «Connection to Indexed Database server lost»
   بعد ما التطبيق يروح الخلفية، أو فتح القاعدة ما يردّش خالص (عيب سفاري 14+)، أو المساحة مليانة.
   دلوقتي: (1) مهلة للفتح + «تنبيه» السيرفر (indexedDB.databases) + إعادة فتح ومحاولة تانية لو الاتصال وقع،
   (2) لو IndexedDB مش شغال فعلاً → نحفظ في localStorage (مفتاح لكل تقرير، JSON) ونقول السبب الحقيقي،
   (3) التقرير بيتنسخ JSON نظيف قبل الحفظ، (4) لما IndexedDB يرجع يشتغل التقارير اللي في localStorage بتتنقل له. */
const LSP='sawafiReports.r.';
let dbP=null,IDB_WHY='',MODE='idb',IDB_DEAD=null;
function why(e){if(!e)return 'غير معروف';const n=e.name&&e.name!=='Error'?e.name:'';const m=e.message||String(e);return (n?n+': ':'')+m}
function idbOpen(){return new Promise((res,rej)=>{let done=false;const fin=(f,v)=>{if(done)return false;done=true;clearTimeout(to);f(v);return true};
 const to=setTimeout(()=>{const x=new Error('IndexedDB ما ردّش في 4 ثواني');x.name='TimeoutError';fin(rej,x)},4000);
 try{if(!window.indexedDB)throw new Error('IndexedDB مش موجود في المتصفح ده');
  try{indexedDB.databases&&indexedDB.databases().catch(()=>{})}catch(e){}/* عيب سفاري: الفتح بيعلّق لحد ما السيرفر يتنبّه */
  const op=indexedDB.open('sawafi-reports',1);
  op.onupgradeneeded=()=>{const d=op.result;if(!d.objectStoreNames.contains('r'))d.createObjectStore('r',{keyPath:'id'})};
  op.onsuccess=()=>{const d=op.result;if(!fin(res,d)){try{d.close()}catch(e){}return}d.onversionchange=()=>{try{d.close()}catch(e){}dbP=null};d.onclose=()=>{dbP=null}};
  op.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fin(rej,op.error||new Error('فتح القاعدة فشل'))};
  op.onblocked=()=>{/* تبويب تاني ماسك نسخة أقدم — نستنى المهلة */};
 }catch(e){fin(rej,e)}})}
function db(){if(!dbP){dbP=idbOpen();dbP.catch(()=>{dbP=null})}return dbP}
function txOnce(mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction('r',mode);const out=fn(t.objectStore('r'));
 t.oncomplete=()=>res(out&&out.result!==undefined?out.result:true);
 t.onerror=e=>{if(e&&e.preventDefault)e.preventDefault()};
 t.onabort=()=>rej(t.error||(out&&out.error)||new Error('المعاملة اتلغت (AbortError)'))}))}
/* محاولة تانية بقاعدة مفتوحة من جديد (الاتصال بيقع على iOS بعد الخلفية) */
function idbTx(mode,fn){if(IDB_DEAD)return Promise.reject(IDB_DEAD);return txOnce(mode,fn).catch(e=>{if(e&&(e.name==='DataCloneError'||e.name==='QuotaExceededError'))throw e;if(e&&e.name==='TimeoutError'){IDB_DEAD=e;throw e}/* معلّق: ما نستناش تاني في نفس الصفحة */
 const old=dbP;dbP=null;if(old)old.then(d=>{try{d.close()}catch(x){}},()=>{});return new Promise(r=>setTimeout(r,250)).then(()=>txOnce(mode,fn))})}
const plain=r=>JSON.parse(JSON.stringify(r));
function lsAll(){const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(LSP)===0){try{const r=JSON.parse(localStorage.getItem(k));if(r&&r.id)a.push(r)}catch(e){}}}}catch(e){}return a}
function lsPutR(r){try{localStorage.setItem(LSP+r.id,JSON.stringify(r));return null}catch(e){return e}}
const byU=a=>a.sort((x,y)=>(y.u||0)-(x.u||0));
function idbFail(e){IDB_WHY=why(e);MODE='ls';try{console.warn('sawafi-reports IndexedDB:',IDB_WHY)}catch(x){}}
function all(){const L=lsAll();return idbTx('readonly',o=>o.getAll()).then(a=>{MODE='idb';IDB_WHY='';a=a||[];
  if(!L.length)return byU(a);
  /* تقارير اتحفظت في البديل وقت ما IndexedDB كان واقع: نضمّها (الأحدث يكسب) وننقلها */
  const by={};a.forEach(r=>by[r.id]=r);const mv=L.filter(r=>!by[r.id]||(r.u||0)>(by[r.id].u||0));
  return mv.reduce((pr,r)=>pr.then(()=>idbTx('readwrite',o=>o.put(r)).then(()=>{by[r.id]=r})),Promise.resolve())
   .then(()=>{L.forEach(r=>{if(by[r.id]&&(by[r.id].u||0)>=(r.u||0))lsDel(LSP+r.id)});return byU(Object.keys(by).map(k=>by[k]))},()=>{L.forEach(r=>{if(!by[r.id]||(r.u||0)>(by[r.id].u||0))by[r.id]=r});return byU(Object.keys(by).map(k=>by[k]))})})
 .catch(e=>{idbFail(e);return byU(L)})}
function get(id){return idbTx('readonly',o=>o.get(id)).then(r=>{if(r)return r;const s=ls(LSP+id);return s?JSON.parse(s):r},e=>{idbFail(e);const s=ls(LSP+id);return s?JSON.parse(s):undefined})}
function putRaw(r0){let r;try{r=plain(r0)}catch(e){return Promise.reject(e)}
 return idbTx('readwrite',o=>o.put(r)).then(()=>{MODE='idb';lsDel(LSP+r.id);return 'idb'},e=>{idbFail(e);const le=lsPutR(r);
  if(le){const x=new Error('IndexedDB: '+IDB_WHY+' · localStorage: '+why(le));x.name='StoreError';throw x}return 'ls'})}
function delRaw(id){lsDel(LSP+id);return idbTx('readwrite',o=>o.delete(id)).catch(e=>{idbFail(e);return true})}
/* v2.9.8: أي حفظ/حذف محلي بينزل في طابور المزامنة (المزامنة نفسها بتكتب بـ putRaw/delRaw عشان ما تتكررش) */
function put(r0){return putRaw(r0).then(w=>{if(r0&&r0.id)SY.enqueue(r0.id,'put');return w})}
function del(id){return delRaw(id).then(w=>{SY.enqueue(id,'del');return w})}
function storeNote(){const n=$('#store');if(!n)return;n.innerHTML=MODE==='ls'?'⚠ التخزين الأساسي (IndexedDB) مش شغال على المتصفح ده دلوقتي — <b>'+esc(IDB_WHY)+'</b>. التقارير بتتحفظ في تخزين المتصفح البديل (localStorage) على نفس الجهاز، ولما الأساسي يرجع بتتنقل له لوحدها. خد «تصدير» نسخة احتياطية.':'';n.hidden=MODE!=='ls'}
const newId=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* ---------- اللقطة والملخص ---------- */
function snapNow(){const d={};KEYS.forEach(k=>{let v=ls(k);if(v==null&&MIRROR[k])v=ls(MIRROR[k]);if(v!=null)d[k]=v});return d}
/* نفس قراءة الأقسام: الصوافي (BETwo.readSafi بالقالب)، التكاليف (SafiAuto.loadCosts = _ld + الكتالوج + الترحيل)، القرار (BE.decFrom)، والخطافات (عبوة/مستلزمات/خصم) زي decision.js */
function summarize(d){try{
 const sU=unwrap(d['safiNetback.v2']),T=window.SAFI_FRESH;let sf=BETwo.fromObj(T.DEF,JSON.parse(JSON.stringify(sU&&sU.S&&Array.isArray(sU.S.lines)?sU.S:T.PINNED)));try{ExpMig.migrateExp(sf)}catch(e){}
 if(!sf.mig295){sf.mode='حاوية';sf.mig295=1}
 const costs=SafiAuto.loadCosts(d['citrusCosts.v2']||null,null,COSTS_CALC);
 const dU=unwrap(d['decision.v1']),dec=BE.decFrom(dU?dU.S:null);let ext=null;try{ext=JSON.parse(d['decision.ext.v1']||'null')}catch(e){}
 const cs=JSON.parse(JSON.stringify(BE.costsFrom(costs)));COSTS_CALC.ensureCostsCatalog(cs);
 BE.usePkg(BESHIP.pkgHook(cs,COSTS_CALC,SafiAuto));BE.useSup(BESHIP.supHook(cs,COSTS_CALC));BE.useDisc(BESHIP.discHook(cs,COSTS_CALC,SafiAuto));
 try{BESHIP.autoCost(sf.lines,costs,COSTS_CALC,SafiAuto)}catch(e){}
 const fx=unwrap(d['fx.v1']);
 dec.items=BESHIP.items(sf,ext,cs,SafiAuto);
 const C=BE.ctx(sf,cs,dec,dec.base),n=BE.planN(dec,dec.base),p=BE.planBE(C,dec.items,n);
 const cr=COSTS_CALC.calcDisc(costs),D=cr.disc&&cr.disc.on?cr.disc:null;
 const lines=(sf.lines||[]).filter(l=>Array.isArray(l)&&(+l[4]||+l[2])).map(l=>({v:SafiAuto.lineVar(l),pk:l[1],pal:+l[4]||0,cpp:+l[5]||0,p:+l[3]||0,cost:l[6]==null||l[6]===''?null:+l[6]}));
 return {variety:costs.variety,raw:+costs.raw,cull:+costs.cull,loss:+costs.loss,cullP:+costs.cullP,usd:+costs.usd,egp:+sf.egp,sar:+sf.sar,client:sf.client,base:dec.base,
  costTon:cr.netMiss?null:cr.ton,costTon0:cr.ton0!=null?cr.ton0:cr.ton,net:cr.net,nC:cr.nC,disc:D?{typ:D.typ,val:D.val,qty:D.qty,n:D.n,tot:D.tot,perTon:D.perTon}:null,
  R:p.R,profit:p.profitOwn,T:p.T,pal:n.reduce((a,b)=>a+(+b||0),0),nCont:p.nC,discExtra:p.discExtra||0,lines}}
 catch(e){return {err:String(e&&e.message||e)}}}
/* ---------- الواجهة ---------- */
let LIST=[],OPEN={},EDIT=null;
const HAS_CC=typeof CostCode!=='undefined';
function repCode(r){return HAS_CC?CostCode.codeOf(r):((r&&(r.code||r.costCode||(r.sum&&r.sum.costCode)))||'')}
function repLinked(r){return HAS_CC?CostCode.linkedCodeOf(r):((r&&(r.linkedCostCode||(r.sum&&r.sum.linkedCostCode)))||'')}
function activeLinkedCode(){
 try{
  const sel=ls('safiCostSrc.v1');if(!sel||sel==='current')return '';
  const sn=JSON.parse(ls('safiCostSrc.snap.v1')||'null');
  if(sn&&sn.id===sel&&sn.code)return HAS_CC?CostCode.normCode(sn.code):sn.code;
  const hit=LIST.find(x=>x.id===sel);return hit?repCode(hit):'';
 }catch(e){return ''}
}

function msg(t,err){const m=$('#msg');m.innerHTML=t?'<div class="rp-msg'+(err?' err':'')+'">'+t+'</div>':'';if(t)setTimeout(()=>{if(m.innerHTML.indexOf(t)>=0)m.innerHTML=''},6000)}
function kpis(s){if(!s||s.err)return '<div class="hint">مش قادر أحسب الملخص'+(s&&s.err?' ('+esc(s.err)+')':'')+'</div>';
 const pc=s.profit==null?'':s.profit>=0?'pos':'neg';
 return '<div class="rp-k"><div><span>اشتري الخام لحد</span><b>'+nf(s.R)+'</b></div><div><span>خام '+esc(s.variety||'')+'</span><b>'+nf(s.raw)+'</b></div><div><span>ربح/خسارة الشحنة</span><b class="'+pc+'">'+(s.profit==null?'—':(s.profit>=0?'+':'−')+nf(Math.abs(s.profit),0))+'</b></div>'+
  '<div><span>تكلفة الطن الصافي</span><b>'+nf(s.costTon,0)+'</b></div><div><span>صافي الحاوية</span><b>'+nf((s.net||0)/1000,2)+' ط</b></div><div><span>الشحنة</span><b>'+nf(s.pal,0)+' باليت · '+nf(s.nCont||0,0)+' '+(s.base==='براد'?'براد':'حاوية')+'</b></div></div>'}
function detail(s){if(!s||s.err)return '';const R=(a,b)=>'<tr><td>'+a+'</td><td class="v">'+b+'</td></tr>',G=a=>'<tr class="g"><td colspan="2">'+a+'</td></tr>';
 return '<div class="rp-d"><table>'+G('التكاليف')+(s.costCode?R('كود التكلفة','<span class="cc-chip">'+esc(s.costCode)+'</span>'):'')+(s.linkedCostCode&&s.linkedCostCode!==s.costCode?R('مربوط بكود التكلفة','<span class="cc-chip sub">'+esc(s.linkedCostCode)+'</span>'):'')+R('الصنف',esc(s.variety))+R('سعر الخام',nf(s.raw)+' ج/كجم')+R('الفرزة · الهالك',nf(s.cull*100,1)+'% · '+nf(s.loss*100,1)+'%')+R('سعر الفرزة',nf(s.cullP)+' ج/كجم')+
  R('صافي الحاوية (تلقائي)',nf(s.net,0)+' كجم × '+nf(s.nC,0)+' حاوية')+(s.disc?R('خصم الخام',nf(s.disc.tot,0)+' ج على '+s.disc.n+' حاوية = '+nf(s.disc.perTon)+' ج/طن'):'')+
  R('تكلفة الطن الصافي'+(s.disc?' بعد الخصم':''),nf(s.costTon)+' ج')+G('الصوافي')+R('العميل',esc(s.client))+R('الدولار · الريال',nf(s.egp)+' ج · '+nf(s.sar,4))+
  (s.lines||[]).map(l=>R(esc(l.v)+' <small>'+esc(l.pk)+'</small>',nf(l.pal,0)+' باليت × '+nf(l.cpp,0)+' · '+nf(l.p)+' ريال · تكلفة '+nf(l.cost,0))).join('')+
  G('القرار — '+(s.base==='براد'?'البراد':'الحاوية'))+R('اشتري الخام لحد',nf(s.R)+' ج/كجم')+R('الصافي',nf(s.T,3)+' طن')+(s.discExtra?R('منه خصم الخام',nf(s.discExtra,0)+' ج'):'')+R('ربح/خسارة الشحنة على خام كل صنف',nf(s.profit,0)+' ج')+'</table></div>'}
function render(){const q=($('#q').value||'').trim().toLowerCase(),act=ls(ACT);
 const L=LIST.filter(r=>!q||[repCode(r),repLinked(r),r.name,r.note,r.sum&&r.sum.variety,r.sum&&r.sum.client].join(' ').toLowerCase().indexOf(q)>=0);
 $('#cnt').textContent=LIST.length+' تقرير';$('#cnt2').textContent=LIST.length?('('+LIST.length+')'):'';
 const ar=LIST.find(r=>r.id===act);$('#bUpd').hidden=!ar;$('#bUpd').textContent=ar?'↻ حدّث «'+ar.name+'» بالحالة الحالية':'';
 $('#list').innerHTML=L.length?L.map(r=>'<div class="rp-item'+(r.id===act?' active':'')+'" data-id="'+esc(r.id)+'"><div class="rp-h"><div>'+(repCode(r)?'<span class="cc-chip">'+esc(repCode(r))+'</span>':'')+'<b>'+esc(r.name)+'</b>'+(repLinked(r)&&repLinked(r)!==repCode(r)?' <span class="cc-chip sub">مربوط بـ '+esc(repLinked(r))+'</span>':'')+(r.id===act?' <small>· مفتوح دلوقتي</small>':'')+(r.note?'<div class="rp-note">'+esc(r.note)+'</div>':'')+'</div><small>'+esc(cairo(r.u||r.t))+'</small></div>'+kpis(r.sum)+
  (EDIT===r.id?'<div class="rp-ed"><input data-ed="name" value="'+esc(r.name)+'" aria-label="اسم التقرير"><input data-ed="note" value="'+esc(r.note||'')+'" placeholder="ملاحظة" aria-label="ملاحظة"><div class="rp-b"><button class="btn pri" data-a="edok">حفظ الاسم</button><button class="btn ghost" data-a="edx">إلغاء</button></div></div>':'')+
  (OPEN[r.id]?detail(r.sum):'')+
  '<div class="rp-b" style="margin-top:8px"><button class="btn pri" data-a="dec">خد قرار ←</button><button class="btn" data-a="costs">عدّل في التكاليف</button><button class="btn" data-a="safi">عدّل في الصوافي</button><button class="btn ghost" data-a="show">'+(OPEN[r.id]?'اقفل التفاصيل':'التفاصيل')+'</button><button class="btn ghost" data-a="ren">إعادة تسمية</button><button class="btn ghost" data-a="dup">نسخة</button><button class="btn ghost" data-a="del">حذف</button></div></div>').join(''):'<div class="rp-empty">'+(LIST.length?'مفيش نتايج للبحث ده.':'لسه مفيش تقارير محفوظة — اكتب اسم واضغط «احفظ كتقرير جديد».')+'</div>'}
function curBox(){const s=summarize(snapNow());$('#cur').innerHTML='الحالي على الجهاز: <b>'+esc(s.variety||'—')+'</b> · خام <b>'+nf(s.raw)+'</b> · '+nf(s.pal,0)+' باليت · اشتري لحد <b>'+nf(s.R)+'</b> ج/كجم · تكلفة الطن <b>'+nf(s.costTon,0)+'</b>'+(s.err?' <small>('+esc(s.err)+')</small>':'');return s}
function load(){return all().then(a=>{if(HAS_CC){const res=CostCode.ensureCodes(a);LIST=res.reports;if(res.changed.length){return res.changed.reduce((pr,r)=>pr.then(()=>put(r).catch(()=>{})),Promise.resolve()).then(()=>{render();storeNote()})}}else{LIST=a}render();storeNote()}).catch(e=>{LIST=[];render();msg('مش قادر أقرا التقارير — '+esc(why(e)),true)})}
function restore(r,to){const cur=snapNow();lsSet(BK,JSON.stringify({t:Date.now(),d:cur}));const now=Date.now();
 KEYS.forEach(k=>{const v=r.data[k];if(v==null)return;let out=v;try{const p=JSON.parse(v);if(p&&p.S&&typeof p.S==='object'){p.t=now;out=JSON.stringify(p)}}catch(e){}
  lsSet(k,out);if(MIRROR[k])lsSet(MIRROR[k],out)});
 /* الأقسام اللي مش في التقرير: نسيبها زي ما هي. الأخطاء المعلّقة القديمة بتتمسح علشان ما تبانش على بيانات التقرير */
 PENDING.forEach(lsDel);
 /* نفس النسخة في IndexedDB بتاع الصوافي/القرار (sawafi-store) علشان الاسترجاع من هناك ما يرجّعش القديم */
 const idbKv={S:'safiNetback.v2',dec:'decision.v1',ext:'decision.ext.v1'};
 let gone=false;const done=()=>{if(gone)return;gone=true;lsSet(ACT,r.id);location.href=to};
 setTimeout(done,1500);/* v2.9.6: لو IndexedDB معلّق (iOS) ما نقفش هنا — localStorage اتكتب خلاص */
 if(IDB_DEAD||!window.indexedDB)return done();
 try{const op=indexedDB.open('sawafi-store',1);op.onupgradeneeded=()=>{if(!op.result.objectStoreNames.contains('kv'))op.result.createObjectStore('kv')};
  op.onsuccess=()=>{try{const t=op.result.transaction('kv','readwrite'),o=t.objectStore('kv');Object.keys(idbKv).forEach(k=>{const v=ls(idbKv[k]);if(v!=null&&r.data[idbKv[k]]!=null)o.put(v,k)});t.oncomplete=t.onerror=t.onabort=()=>{try{op.result.close()}catch(e){}done()}}catch(e){done()}};op.onerror=op.onblocked=done}catch(e){done()}}
function save(asNew){const name=($('#nm').value||'').trim(),note=($('#nt').value||'').trim();const data=snapNow();
 if(!Object.keys(data).length){msg('مفيش بيانات محفوظة على الجهاز لسه — افتح التكاليف أو الصوافي الأول.',true);return}
 const sum=summarize(data),now=Date.now();
 if(asNew){if(!name){msg('اكتب اسم للتقرير',true);$('#nm').focus();return}
  const code=HAS_CC?CostCode.nextCode(LIST):'';const linked=activeLinkedCode();if(code&&sum&&typeof sum==='object')sum.costCode=code;if(linked&&sum&&typeof sum==='object')sum.linkedCostCode=linked;const r={id:newId(),code,costCode:code,linkedCostCode:linked||'',name,note,t:now,u:now,ver:VER,data,sum};put(r).then(w=>{lsSet(ACT,r.id);$('#nm').value='';$('#nt').value='';msg('اتحفظ «'+esc(name)+'» ✓'+(code?' · كود <b>'+esc(code)+'</b>':'')+(w==='ls'?' <small>(في التخزين البديل — IndexedDB: '+esc(IDB_WHY)+')</small>':''));load()}).catch(e=>msg('ما اتحفظش — '+esc(why(e)),true));return}
 const id=ls(ACT);get(id).then(r=>{if(!r){msg('التقرير المفتوح مش موجود',true);return}if(!confirm('تكتب الحالة الحالية فوق «'+r.name+'»؟'))return;const oldCode=repCode(r);if(oldCode){r.code=oldCode;r.costCode=oldCode;if(sum&&typeof sum==='object')sum.costCode=oldCode}const linked=activeLinkedCode();if(linked){r.linkedCostCode=linked;if(sum&&typeof sum==='object')sum.linkedCostCode=linked}const wasSafi=HAS_CC&&CostCode.isSafiSave&&CostCode.isSafiSave(r);const oldLinked=wasSafi?repLinked(r):'';r.data=data;r.sum=sum;if(wasSafi&&sum&&typeof sum==='object'){sum.safiSave=true;delete sum.costCode;if(oldLinked&&!sum.linkedCostCode){sum.linkedCostCode=oldLinked;r.linkedCostCode=oldLinked}}r.u=now;r.ver=VER;if(name)r.name=name;if(note)r.note=note;return put(r).then(()=>{msg('اتحدّث «'+esc(r.name)+'» ✓');load()})}).catch(e=>msg('ما اتحدّثش — '+esc(why(e)),true))}
function exportAll(){all().then(a=>{const j=JSON.stringify({app:'sawafi-reports',ver:VER,t:Date.now(),reports:a},null,1);const b=new Blob([j],{type:'application/json'});const u=URL.createObjectURL(b);const x=document.createElement('a');x.href=u;x.download='sawafi-reports-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(u);x.remove()},500);msg('اتصدّر '+a.length+' تقرير ✓')})}
function importFile(file){const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch(e){msg('الملف مش JSON صحيح',true);return}
 const arr=o&&Array.isArray(o.reports)?o.reports:Array.isArray(o)?o:null;if(!arr){msg('الملف مش ملف تقارير',true);return}
 const ok=arr.filter(r=>r&&typeof r==='object'&&r.data&&typeof r.data==='object'&&String(r.name||'').trim());
 all().then(cur=>{const by={};cur.forEach(r=>by[r.id]=r);let add=0,upd=0,skip=0;
  return ok.reduce((pr,r)=>pr.then(()=>{const x=Object.assign({},r);x.data={};KEYS.forEach(k=>{if(typeof r.data[k]==='string')x.data[k]=r.data[k]});if(!x.id)x.id=newId();if(!x.sum)x.sum=summarize(x.data);
   const e=by[x.id];if(e){if((x.u||0)>(e.u||0)){upd++;return put(x)}skip++;return}add++;return put(x)}),Promise.resolve()).then(()=>{msg('الاستيراد: '+add+' جديد'+(upd?' · '+upd+' اتحدّث':'')+(skip?' · '+skip+' موجود قبل كده':'')+(arr.length-ok.length?' · '+(arr.length-ok.length)+' مش صالح':''));load()})})};rd.readAsText(file)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;
 if(b.id==='bSave')return save(true);if(b.id==='bUpd')return save(false);if(b.id==='bExp')return exportAll();if(b.id==='bImp')return $('#fImp').click();
 const it=b.closest('.rp-item');if(!it||!b.dataset.a)return;const id=it.dataset.id,r=LIST.find(x=>x.id===id);if(!r)return;const a=b.dataset.a;
 if(a==='dec')return restore(r,'index.html');if(a==='costs')return restore(r,'costs.html');if(a==='safi')return restore(r,'safi.html');
 if(a==='show'){OPEN[id]=!OPEN[id];return render()}
 if(a==='ren'){EDIT=id;render();const n=document.querySelector('.rp-item[data-id="'+CSS.escape(id)+'"] [data-ed="name"]');if(n)n.focus();return}
 if(a==='edx'){EDIT=null;return render()}
 if(a==='edok'){const n=it.querySelector('[data-ed="name"]').value.trim(),t=it.querySelector('[data-ed="note"]').value.trim();if(!n){msg('الاسم فاضي',true);return}r.name=n;r.note=t;r.u=Date.now();EDIT=null;put(r).then(load,e=>msg('ما اتحفظش — '+esc(why(e)),true));return}
 if(a==='dup'){const c=JSON.parse(JSON.stringify(r));c.id=newId();c.name=r.name+' (نسخة)';c.t=c.u=Date.now();if(HAS_CC&&CostCode.isSafiSave&&CostCode.isSafiSave(c)){delete c.kind;if(c.sum)delete c.sum.safiSave}if(HAS_CC){const nc=CostCode.nextCode(LIST);CostCode.applyCodeToReport(c,nc)}put(c).then(()=>{msg('اتعملت نسخة'+(c.code?' بكود <b>'+esc(c.code)+'</b>':'')+' ✓');load()},e=>msg('ما اتعملتش نسخة — '+esc(why(e)),true));return}
 if(a==='del'){if(!confirm('تحذف التقرير «'+r.name+'»؟ مش هينفع ترجّعه (إلا لو مصدّره في ملف).'))return;del(id).then(()=>{if(ls(ACT)===id)lsDel(ACT);delete OPEN[id];msg('اتحذف «'+esc(r.name)+'»');load()});return}});
$('#fImp').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)importFile(f);e.target.value=''});
$('#q').addEventListener('input',render);
$('#ver').textContent='· v'+VER;
/* ---------- المزامنة (v2.9.8) ---------- */
const SY=RSYNC.create({cfg:window.SAWAFI_SYNC||{},fetch:(u,o)=>fetch(u,o),online:()=>navigator.onLine!==false,crypto:window.crypto,
 ls:{get:ls,set:lsSet,del:lsDel},local:{get:id=>get(id),put:r=>putRaw(r),del:id=>delRaw(id),all:()=>all()},
 onStatus:syUi,onChanged:()=>{load()}});
function syUi(s){const b=$('#sync');if(!b)return;
 if(!SY.configured()){b.hidden=true;$('#syD').hidden=true;return}
 b.hidden=false;$('#syD').hidden=false;b.className='rp-sy '+s.state;const p=s.pending?(' · '+s.pending+' في الانتظار'):'',l=s.last?('آخر مزامنة '+cairo(s.last)):'لسه ما اتزامنتش';
 const T={ok:['☁ متزامن مع السيرفر',l],pending:['⏳ في انتظار المزامنة'+p,l],syncing:['🔄 بيزامن…',''],offline:['📴 أوفلاين — التقارير محفوظة على الجهاز وهتتبعت لما النت يرجع'+p,l],
  error:['⚠ المزامنة فشلت — '+(s.err||''),'التقارير محفوظة على الجهاز كالمعتاد، وبنعيد المحاولة تلقائي'+p],off:['⏸ المزامنة موقوفة','التقارير على الجهاز ده بس'+p]}[s.state]||['',''];
 $('#syT').innerHTML=esc(T[0])+(T[1]?'<small>'+esc(T[1])+'</small>':'');$('#bSyOn').textContent=s.state==='off'?'شغّل المزامنة':'وقّف المزامنة';$('#bSy').disabled=s.state==='off'||s.state==='syncing';
 const tk=$('#syTok');if(tk&&document.activeElement!==tk)tk.value=SY.token()}
$('#bSy').addEventListener('click',()=>SY.flush());
$('#bSyOn').addEventListener('click',()=>SY.setEnabled(SY.status().state==='off'));
$('#bCopy').addEventListener('click',()=>{const t=SY.token();const ok=()=>msg('اتنسخ الرمز ✓'),no=()=>{$('#syTok').select();msg('انسخ الرمز يدوي (ضغطة طويلة على الخانة)')};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}});
$('#bLink').addEventListener('click',()=>{const v=$('#syNew').value;try{SY.setToken(v);$('#syNew').value='';$('#syTok').value=SY.token();msg('اتربط بالرمز الجديد ✓ — بنجيب تقاريره دلوقتي')}catch(e){msg(esc(e.message),true)}});
window.addEventListener('online',()=>{if(SY.enabled())SY.flush()});
curBox();load();
if(SY.enabled())setTimeout(()=>SY.flush(),600);else syUi(SY.status());
window.addEventListener('pageshow',e=>{if(e.persisted){curBox();load()}});
window.REPORTS={summarize,snapNow,all,get,put,del,restore,KEYS,sync:SY};
})();
