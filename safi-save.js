/* v2.9.13 — حفظ مباشر للصافي من صفحة الصوافي (أمير t69u: «حفظ مباشر في كل صافي»).
   «حفظ الصافي» = لقطة كاملة (التكاليف + الصوافي + القرار + الدولار) في التقارير المحفوظة (sawafi-reports) زي زرار الحفظ في صفحة التقارير،
   وتتقيّد في طابور المزامنة (Supabase ← جوجل درايف).
   لو فيه كود تكلفة مختار، التقرير بيتسجّل «مربوط بـ C-00x» ومن غير ما ياخد كود جديد (kind:'safi' + sum.safiSave) ومش بيظهر في قايمة أكواد التكلفة.
   لو مختار «التكلفة الحالية»: بياخد كود جديد زي زرار «احفظ كتقرير جديد» في صفحة التقارير (نفس السلوك). */
(function(){'use strict';
const VER='2.9.13';
const KEYS=['citrusCosts.v2','safiNetback.v2','decision.v1','decision.ext.v1','fx.v1'];
const MIRROR={'safiNetback.v2':'safiNetback.v2.mirror','decision.v1':'decision.v1.mirror'};
const host=document.getElementById('safiSaveBar');
if(!host||typeof CostCode==='undefined')return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let MSG='',ERR=false,BUSY=false,SY=null;

function activeCode(){
 try{
  if(typeof SRC!=='undefined'&&SRC&&SRC.kind==='report'){const c=CostCode.normCode(SRC.code||(SRC.item&&SRC.item.code));if(c)return c}
  const sel=String(ls('safiCostSrc.v1')||'').trim();if(!sel||sel==='current')return '';
  const sn=JSON.parse(ls('safiCostSrc.snap.v1')||'null');
  if(sn&&sn.id===sel&&sn.code)return CostCode.normCode(sn.code);
 }catch(e){}
 return '';
}
function cairoDay(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t))}catch(e){return new Date(t).toISOString().slice(0,10)}}
function unwrap(raw){try{if(!raw)return null;const p=JSON.parse(raw);return p&&p.S?{S:p.S,t:p.t||0}:{S:p,t:0}}catch(e){return null}}
function snapNow(){const d={};KEYS.forEach(k=>{let v=ls(k);if(v==null&&MIRROR[k])v=ls(MIRROR[k]);if(v!=null)d[k]=v});return d}
/* نفس summarize في reports.js (صفحة التقارير) — نفس الأرقام في الكارت */
function summarize(d){try{
 const sU=unwrap(d['safiNetback.v2']),T=window.SAFI_FRESH;let sf=BETwo.fromObj(T.DEF,JSON.parse(JSON.stringify(sU&&sU.S&&Array.isArray(sU.S.lines)?sU.S:T.PINNED)));try{ExpMig.migrateExp(sf)}catch(e){}
 if(!sf.mig295){sf.mode='حاوية';sf.mig295=1}
 const costs=SafiAuto.loadCosts(d['citrusCosts.v2']||null,null,COSTS_CALC);
 const dU=unwrap(d['decision.v1']),dec=BE.decFrom(dU?dU.S:null);let ext=null;try{ext=JSON.parse(d['decision.ext.v1']||'null')}catch(e){}
 const cs=JSON.parse(JSON.stringify(BE.costsFrom(costs)));COSTS_CALC.ensureCostsCatalog(cs);
 BE.usePkg(BESHIP.pkgHook(cs,COSTS_CALC,SafiAuto));BE.useSup(BESHIP.supHook(cs,COSTS_CALC));BE.useDisc(BESHIP.discHook(cs,COSTS_CALC,SafiAuto));
 try{BESHIP.autoCost(sf.lines,costs,COSTS_CALC,SafiAuto)}catch(e){}
 dec.items=BESHIP.items(sf,ext,cs,SafiAuto);
 const C=BE.ctx(sf,cs,dec,dec.base),n=BE.planN(dec,dec.base),p=BE.planBE(C,dec.items,n);
 const cr=COSTS_CALC.calcDisc(costs),D=cr.disc&&cr.disc.on?cr.disc:null;
 const lines=(sf.lines||[]).filter(l=>Array.isArray(l)&&(+l[4]||+l[2])).map(l=>({v:SafiAuto.lineVar(l),pk:l[1],pal:+l[4]||0,cpp:+l[5]||0,p:+l[3]||0,cost:l[6]==null||l[6]===''?null:+l[6]}));
 return {variety:costs.variety,raw:+costs.raw,cull:+costs.cull,loss:+costs.loss,cullP:+costs.cullP,usd:+costs.usd,egp:+sf.egp,sar:+sf.sar,client:sf.client,base:dec.base,
  costTon:cr.netMiss?null:cr.ton,costTon0:cr.ton0!=null?cr.ton0:cr.ton,net:cr.net,nC:cr.nC,disc:D?{typ:D.typ,val:D.val,qty:D.qty,n:D.n,tot:D.tot,perTon:D.perTon}:null,
  R:p.R,profit:p.profitOwn,T:p.T,pal:n.reduce((a,b)=>a+(+b||0),0),nCont:p.nC,discExtra:p.discExtra||0,lines}}
 catch(e){return {err:String(e&&e.message||e)}}}

function flush(){try{if(typeof flushSave==='function')flushSave()}catch(e){}}
function autoName(sum,code,now,srcV){
 const parts=['صافي'];
 if(sum&&sum.client)parts.push(String(sum.client));
 const v=srcV||(sum&&!sum.err&&sum.variety)||'';if(v)parts.push(String(v));
 parts.push(cairoDay(now));
 if(code)parts.push(code);
 return parts.join(' · ');
}
/* مزامنة فورية لو متاحة (من غير ما نعطّل الحفظ لو فشلت) */
function syncNow(){
 try{
  if(!window.RSYNC||!window.SAWAFI_SYNC)return;
  if(!SY)SY=RSYNC.create({cfg:window.SAWAFI_SYNC||{},fetch:(u,o)=>fetch(u,o),online:()=>navigator.onLine!==false,crypto:window.crypto,
   ls:{get:ls,set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}},
   local:{get:id=>CostCode.allReports().then(a=>a.find(r=>r.id===id)),put:r=>CostCode.putReport(r,{skipSync:true}),
    del:id=>new Promise(res=>{try{localStorage.removeItem('sawafiReports.r.'+id)}catch(e){}
     try{const op=indexedDB.open('sawafi-reports',1);op.onsuccess=()=>{try{const t=op.result.transaction('r','readwrite');t.objectStore('r').delete(id);t.oncomplete=()=>{op.result.close();res(true)}}catch(e){res(false)}};op.onerror=()=>res(false)}catch(e){res(false)}}),
    all:()=>CostCode.allReports()}});
  if(SY.enabled())SY.flush();
 }catch(e){}
}

function render(){
 const code=activeCode();
 const old=document.getElementById('ssName'),val=old?old.value:'',foc=old&&document.activeElement===old;
 host.innerHTML='<div class="cc-info">حفظ الصافي في التقارير: '+(code?'<span class="cc-chip sub">مربوط بـ '+esc(code)+'</span>':'<small>التكلفة الحالية</small>')+'</div>'+
  '<div class="cc-act"><input id="ssName" type="text" placeholder="اسم التقرير (اختياري)" autocomplete="off" aria-label="اسم التقرير" value="'+esc(val)+'">'+
  '<button type="button" class="btn pri" id="bSaveSafi"'+(BUSY?' disabled':'')+'>'+(BUSY?'بيحفظ…':'💾 حفظ الصافي')+'</button>'+
  '<a class="btn" id="bGoDec" href="index.html">الانتقال للقرار ←</a></div>'+
  (MSG?'<div class="cc-msg'+(ERR?' err':'')+'" id="ssMsg" role="status" aria-live="polite">'+MSG+'</div>':'');
 if(foc){const n=document.getElementById('ssName');try{n.focus({preventScroll:true})}catch(e){}}
}
function saveSafi(){
 if(BUSY)return Promise.resolve(null);
 if(typeof blocked==='function'&&blocked())return Promise.resolve(null);
 BUSY=true;MSG='';ERR=false;render();
 flush();
 const typed=String((document.getElementById('ssName')||{}).value||'').trim();
 const code=activeCode();
 return CostCode.ensureAndPersist().then(existing=>{
  const data=snapNow();
  if(!Object.keys(data).length)throw new Error('مفيش بيانات');
  /* لو كود تكلفة محفوظ مختار: لقطة التكاليف في التقرير = تكاليف الكود ده (اللي الصوافي والقرار حاسبين بيها)، مش صفحة التكاليف الحالية */
  let srcVar='';
  if(code&&typeof SRC!=='undefined'&&SRC&&SRC.kind==='report'&&SRC.item&&typeof SRC.item.costsRaw==='string'){data['citrusCosts.v2']=SRC.item.costsRaw;srcVar=SRC.item.variety||''}
  const sum=summarize(data),now=Date.now();
  const name=typed||autoName(sum,code,now,srcVar);
  const r={id:CostCode.newId(),name,note:'',t:now,u:now,ver:VER,data,sum:sum&&typeof sum==='object'?sum:{}};
  if(code){
   r.kind='safi';r.code='';r.costCode='';r.linkedCostCode=code;
   r.sum.safiSave=true;delete r.sum.costCode;r.sum.linkedCostCode=code;
  }else{
   const nc=CostCode.nextCode(existing);r.code=nc;r.costCode=nc;r.sum.costCode=nc;
  }
  return CostCode.putReport(r).then(()=>r);
 }).then(r=>{
  BUSY=false;
  const lk=r.linkedCostCode||'';
  MSG='✓ تم الحفظ في التقارير'+(lk?' — مربوط بكود '+esc(lk):' — بكود '+esc(r.code||''))+' <a class="lnk" href="reports.html">افتح التقارير</a>';
  const n=document.getElementById('ssName');if(n)n.value='';
  render();syncNow();
  return r;
 }).catch(e=>{BUSY=false;ERR=true;MSG='ما اتحفظش — '+esc((e&&e.message)||e);render();return null});
}
host.addEventListener('click',e=>{
 const t=e.target.closest&&e.target.closest('button,a');if(!t)return;
 if(t.id==='bSaveSafi'){e.preventDefault();saveSafi()}
 else if(t.id==='bGoDec'){flush()}
});
host.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='ssName'){e.preventDefault();saveSafi()}});
/* لو اتغير كود التكلفة المختار، نحدّث الشارة (من غير ما نمسح رسالة الحفظ) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cs]');if(b)setTimeout(()=>{MSG='';render()},0)});
window.addEventListener('pageshow',()=>render());
window.addEventListener('focus',()=>{const n=document.getElementById('ssName');if(!(n&&document.activeElement===n))render()});
render();
window.SAFI_SAVE={saveSafi,activeCode,autoName};
})();
