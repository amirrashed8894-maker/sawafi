/* v2.9.12 — نظام الكود الفريد غير المتكرر للتكاليف (أمير t66u: «اعمل لكل تكلفة رقم كودي لا يكرر وخليني اختاره في صفحة القرار والصوافي ويسحبو البيانات من بعض»).
   - كل تقرير تكلفة بياخد كود فريد متسلسل: C-001, C-002, C-003...
   - العداد التصاعدي في localStorage (sawafi_cost_seq) بيزيد بس ومابيقلش أبدًا، حتى لو تقرير اتحذف.
   - التقارير القديمة اللي من غير كود بتتكمّل تلقائيًا بترتيب التاريخ (الأقدم = أصغر كود).
   - لو المزامنة جابت كود مكرر من جهازين أوفلاين، الأقدم بيحتفظ بالكود والأحدث بياخد كود جديد فريد.
   - الكود بيتحفظ جوّه r.code و r.costCode و r.sum.costCode علشان يتزامن مع Supabase من غير تغيير جدول. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.CostCode=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VER='2.9.12';
const SEQ_KEY='sawafi_cost_seq';
const LSP='sawafiReports.r.';
const DB='sawafi-reports';
const COSTK='citrusCosts.v2';
const SYNC_Q='reports.sync.q';
const CODE_RE=/^C-(\d+)$/i;

function getStore(st){if(st)return st;try{return typeof localStorage!=='undefined'?localStorage:null}catch(e){return null}}
function parseCode(c){const m=String(c==null?'':c).trim().match(CODE_RE);if(!m)return 0;const n=parseInt(m[1],10);return isFinite(n)&&n>0?n:0}
function formatCode(n){const k=Math.max(1,Math.floor(+n||1));return 'C-'+String(k).padStart(3,'0')}
function normCode(c){const n=parseCode(c);return n?formatCode(n):''}

function hasCosts(r){
 if(!r||!r.data||typeof r.data!=='object')return false;
 const v=r.data[COSTK];if(typeof v!=='string'||!v.trim())return false;
 try{const p=JSON.parse(v);return !!(p&&typeof p==='object'&&!Array.isArray(p))}catch(e){return false}
}

function codeFromCostsRaw(raw){
 if(typeof raw!=='string'||!raw.trim())return '';
 try{const p=JSON.parse(raw);const S=p&&p.S&&typeof p.S==='object'?p.S:p;return normCode(S&&S.costCode)}catch(e){return ''}
}

/* v2.9.13: تقرير «حفظ الصافي» المربوط بكود تكلفة ما بياخدش كود خاص بيه (حتى لو لقطة التكاليف جوّاه فيها كود) */
function isSafiSave(r){return !!(r&&typeof r==='object'&&(r.kind==='safi'||(r.sum&&r.sum.safiSave)))}
function codeOf(r){
 if(!r||typeof r!=='object')return '';
 if(isSafiSave(r))return '';
 return normCode(r.code)||normCode(r.costCode)||normCode(r.sum&&r.sum.costCode)||codeFromCostsRaw(r.data&&r.data[COSTK])||'';
}

function linkedCodeOf(r){
 if(!r||typeof r!=='object')return '';
 return normCode(r.linkedCostCode)||normCode(r.sum&&r.sum.linkedCostCode)||'';
}

function getSeq(st){
 const s=getStore(st);if(!s)return 0;
 try{const n=parseInt(s.getItem(SEQ_KEY)||'0',10);return isFinite(n)&&n>0?n:0}catch(e){return 0}
}

function setSeq(n,st){
 const v=Math.floor(+n||0);if(!(v>0))return getSeq(st);
 const cur=getSeq(st);if(v<=cur)return cur;
 const s=getStore(st);
 if(s){try{s.setItem(SEQ_KEY,String(v))}catch(e){}}
 return v;
}

function syncSeq(reports,st){
 let mx=getSeq(st);
 (reports||[]).forEach(r=>{
  const n1=parseCode(codeOf(r));if(n1>mx)mx=n1;
  const n2=parseCode(linkedCodeOf(r));if(n2>mx)mx=n2;
 });
 return setSeq(mx,st);
}

function nextCode(reports,st){
 const cur=syncSeq(reports,st);
 const nxt=cur+1;
 setSeq(nxt,st);
 return formatCode(nxt);
}

function applyCodeToReport(r,code){
 r.code=code;
 r.costCode=code;
 if(!r.sum||typeof r.sum!=='object')r.sum={};
 r.sum.costCode=code;
}

function ensureCodes(reports,st){
 const list=(reports||[]).slice();
 syncSeq(list,st);
 const changed=[];
 const changedIds={};
 const mark=r=>{if(r&&r.id&&!changedIds[r.id]){changedIds[r.id]=1;changed.push(r)}};

 /* 1) توحيد حقل الكود لو جاي من المزامنة جوّه r.sum.costCode بس */
 list.forEach(r=>{
  const c=codeOf(r);
  if(c&&(r.code!==c||r.costCode!==c||!r.sum||r.sum.costCode!==c)){
   applyCodeToReport(r,c);
   mark(r);
  }
 });

 /* 2) فك أي تصادم كود (مثلاً جهازين أوفلاين أنشأوا نفس الكود قبل المزامنة): الأقدم يحتفظ بالكود والأحدث ياخد كود جديد */
 const byCode={};
 list.forEach(r=>{const c=codeOf(r);if(!c)return;if(!byCode[c])byCode[c]=[];byCode[c].push(r)});
 Object.keys(byCode).forEach(c=>{
  const g=byCode[c];if(g.length<2)return;
  g.sort((a,b)=>((a.t||a.u||0)-(b.t||b.u||0))||String(a.id||'').localeCompare(String(b.id||'')));
  for(let i=1;i<g.length;i++){
   const nc=nextCode(list,st);
   applyCodeToReport(g[i],nc);
   g[i].u=Math.max(g[i].u||0,Date.now());
   mark(g[i]);
  }
 });

 /* 3) ترقيم التقارير القديمة اللي فيها لقطة تكاليف ومن غير كود (بالترتيب الزمني: الأقدم = أصغر كود) */
 const missing=list.filter(r=>r&&r.id&&hasCosts(r)&&!codeOf(r)&&!isSafiSave(r));
 missing.sort((a,b)=>((a.t||a.u||0)-(b.t||b.u||0))||String(a.id||'').localeCompare(String(b.id||'')));
 missing.forEach(r=>{
  const nc=nextCode(list,st);
  applyCodeToReport(r,nc);
  mark(r);
 });

 syncSeq(list,st);
 return {reports:list,changed};
}

function costsFingerprint(S){
 if(!S||typeof S!=='object')return '';
 try{
  const c=JSON.parse(JSON.stringify(S));
  delete c.costCode;delete c.t;
  return JSON.stringify(c);
 }catch(e){return ''}
}

/* عند اختيار كود تكلفة محفوظ: نشيل أي rawBy قديم لأصناف تانية عشان الصوافي والقرار يسحبوا سعر الخام والبيانات الفعلية بتاعة الكود ده بس */
function isolateCostSnapshot(C){
 if(!C||typeof C!=='object')return C;
 const o=JSON.parse(JSON.stringify(C));
 if(o.variety){
  const rb={};
  if(o.raw!=null&&o.raw!==''&&isFinite(+o.raw))rb[o.variety]=+o.raw;
  o.rawBy=rb;
 }
 return o;
}

/* ---------- قراءة وحفظ التقارير في sawafi-reports (IDB + LS بديل) ---------- */
function lsAll(){
 const a=[];const s=getStore();if(!s)return a;
 try{for(let i=0;i<s.length;i++){const k=s.key(i);if(k&&k.indexOf(LSP)===0){try{const r=JSON.parse(s.getItem(k));if(r&&r.id)a.push(r)}catch(e){}}}}catch(e){}
 return a;
}

function idbAll(){
 return new Promise(res=>{
  if(typeof indexedDB==='undefined')return res([]);
  let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(to);res(v)};
  const to=setTimeout(()=>fin([]),4000);
  try{
   const op=indexedDB.open(DB,1);
   op.onupgradeneeded=()=>{try{const d=op.result;if(!d.objectStoreNames.contains('r'))d.createObjectStore('r',{keyPath:'id'})}catch(e){}};
   op.onsuccess=()=>{const d=op.result;try{const t=d.transaction('r','readonly'),q=t.objectStore('r').getAll();
    q.onsuccess=()=>{try{d.close()}catch(e){}fin(q.result||[])};
    q.onerror=()=>{try{d.close()}catch(e){}fin([])};
    t.onabort=()=>{try{d.close()}catch(e){}fin([])}}catch(e){try{d.close()}catch(x){}fin([])}};
   op.onerror=op.onblocked=()=>fin([]);
  }catch(e){fin([])}
 });
}

function mergeReports(a,b){
 const by={};
 (a||[]).forEach(r=>{if(r&&r.id)by[r.id]=r});
 (b||[]).forEach(r=>{if(r&&r.id&&(!by[r.id]||(r.u||0)>(by[r.id].u||0)))by[r.id]=r});
 return Object.keys(by).map(k=>by[k]).sort((x,y)=>(y.u||y.t||0)-(x.u||x.t||0));
}

function allReports(){
 return idbAll().then(a=>mergeReports(a,lsAll())).catch(()=>mergeReports([],lsAll()));
}

function enqueueSync(id){
 const s=getStore();if(!s||!id)return;
 try{
  if(s.getItem('reports.sync.on')==='0')return;
  const q=JSON.parse(s.getItem(SYNC_Q)||'{}')||{};
  q[id]={op:'put',s:Date.now()*1000+(Math.floor(Math.random()*900))};
  s.setItem(SYNC_Q,JSON.stringify(q));
 }catch(e){}
}

function putReport(r0,opts){
 const r=JSON.parse(JSON.stringify(r0));
 const skipSync=!!(opts&&opts.skipSync);
 const s=getStore();
 return new Promise((res,rej)=>{
  const fallback=()=>{
   if(!s)return rej(new Error('التخزين غير متاح'));
   try{s.setItem(LSP+r.id,JSON.stringify(r));if(!skipSync)enqueueSync(r.id);res('ls')}catch(e){rej(e)}
  };
  if(typeof indexedDB==='undefined')return fallback();
  let done=false;const fin=(fn,v)=>{if(done)return;done=true;clearTimeout(to);fn(v)};
  const to=setTimeout(()=>fallback(),4000);
  try{
   const op=indexedDB.open(DB,1);
   op.onupgradeneeded=()=>{try{const d=op.result;if(!d.objectStoreNames.contains('r'))d.createObjectStore('r',{keyPath:'id'})}catch(e){}};
   op.onsuccess=()=>{const d=op.result;try{const t=d.transaction('r','readwrite');t.objectStore('r').put(r);
    t.oncomplete=()=>{try{d.close()}catch(e){}if(s){try{s.removeItem(LSP+r.id)}catch(e){}}if(!skipSync)enqueueSync(r.id);fin(res,'idb')};
    t.onerror=t.onabort=()=>{try{d.close()}catch(e){}fallback()}}catch(e){try{d.close()}catch(x){}fallback()}};
   op.onerror=op.onblocked=()=>fallback();
  }catch(e){fallback()}
 });
}

function ensureAndPersist(){
 return allReports().then(list=>{
  const {reports,changed}=ensureCodes(list);
  if(!changed.length)return reports;
  return changed.reduce((pr,r)=>pr.then(()=>putReport(r).catch(()=>{})),Promise.resolve()).then(()=>reports);
 });
}

const newId=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

return {VER,SEQ_KEY,isSafiSave,parseCode,formatCode,normCode,hasCosts,codeOf,linkedCodeOf,getSeq,setSeq,syncSeq,nextCode,applyCodeToReport,ensureCodes,costsFingerprint,isolateCostSnapshot,allReports,putReport,ensureAndPersist,newId};
});
