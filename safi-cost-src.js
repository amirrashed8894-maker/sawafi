/* الصوافي v2.9.12 — قايمة كود التكلفة / مصدر التكلفة (أمير t45u + t66u: «اعمل لكل تكلفة رقم كودي لا يكرر وخليني اختاره في صفحة القرار والصوافي ويسحبو البيانات من بعض»).
   «التكلفة الحالية» = حالة صفحة التكاليف دلوقتي (citrusCosts.v2 عبر SafiAuto.loadCosts).
   غير كده: لقطة التكاليف جوّه تقرير محفوظ بكود فريد (C-001, C-002...) من IndexedDB «sawafi-reports» أو البديل localStorage «sawafiReports.r.*».
   الاختيار المشترك بين الصوافي والقرار بيتحفظ في safiCostSrc.v1 + safiCostSrc.snap.v1. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;root.SafiCostSrc=api})(typeof globalThis!=='undefined'?globalThis:this,function(root){
'use strict';
const VER='2.9.12';
const CUR='current';
const SELK='safiCostSrc.v1';
const LSP='sawafiReports.r.';
const DB='sawafi-reports';
const COSTK='citrusCosts.v2';
const SAFIK='safiNetback.v2';
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function cairo(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(e){return t?new Date(t).toLocaleString():''}}
function cairoDay(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t))}catch(e){return ''}}
function qn(s){return String(s==null?'':s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/s+/g,' ').trim()}
function fmtNum(x,d){if(x==null||!isFinite(+x))return '';return Number(x).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})}
function getCC(){return root&&root.CostCode?root.CostCode:null}
function codeOf(r){
 if(r&&(r.kind==='safi'||(r.sum&&r.sum.safiSave)))return '';
 const cc=getCC();if(cc&&typeof cc.codeOf==='function')return cc.codeOf(r);
 const c=r&&(r.code||r.costCode||(r.sum&&r.sum.costCode));
 const m=String(c||'').trim().match(/^C-(\d+)$/i);
 return m?'C-'+String(parseInt(m[1],10)).padStart(3,'0'):'';
}
function costsRaw(r){if(!r||!r.data||typeof r.data!=='object')return null;const v=r.data[COSTK];if(typeof v!=='string'||!v.trim())return null;
 try{const p=JSON.parse(v);if(!p||typeof p!=='object'||Array.isArray(p))return null;return v}catch(e){return null}}
function safiRawOf(r){if(!r||!r.data||typeof r.data!=='object')return null;const v=r.data[SAFIK];if(typeof v!=='string'||!v.trim())return null;
 try{const p=JSON.parse(v);if(!p||typeof p!=='object'||Array.isArray(p))return null;return v}catch(e){return null}}
function costsS(raw){try{const p=JSON.parse(raw);return p&&p.S&&typeof p.S==='object'?p.S:p}catch(e){return null}}
function packsOf(r,raw){const ps=[];
 if(r&&r.sum&&Array.isArray(r.sum.lines))r.sum.lines.forEach(l=>{const n=l&&l.pk;if(n&&ps.indexOf(n)<0)ps.push(n)});
 if(ps.length)return ps;
 const S=costsS(raw||costsRaw(r));if(!S||!Array.isArray(S.pk))return ps;
 if(Array.isArray(S.mix)&&S.mix.length)S.mix.forEach(m=>{const n=S.pk[m.i]&&S.pk[m.i][0];if(n&&ps.indexOf(n)<0)ps.push(n)});
 else if(S.pkg!=null&&S.pk[S.pkg]&&S.pk[S.pkg][0])ps.push(S.pk[S.pkg][0]);
 return ps}
function varietyOf(r,raw){if(r&&r.sum&&r.sum.variety)return String(r.sum.variety);
 const S=costsS(raw||costsRaw(r));return S&&S.variety?String(S.variety):''}
function costTonOf(r,raw){
 if(r&&r.sum&&r.sum.costTon!=null&&isFinite(+r.sum.costTon))return +r.sum.costTon;
 try{
  const CC=root&&root.COSTS_CALC,SA=root&&root.SafiAuto;
  if(CC&&SA&&raw){const C=SA.loadCosts(raw,null,CC);const cr=CC.calcDisc(C);if(cr&&!cr.netMiss&&isFinite(cr.ton))return Math.round(cr.ton*100)/100}
 }catch(e){}
 return null;
}
function itemFrom(r){if(!r||!r.id)return null;const raw=costsRaw(r);const safiRaw=safiRawOf(r);const packs=packsOf(r,raw);const variety=varietyOf(r,raw);
 const S=costsS(raw);const rawPrice=r&&r.sum&&r.sum.raw!=null&&isFinite(+r.sum.raw)?+r.sum.raw:(S&&S.raw!=null&&isFinite(+S.raw)?+S.raw:null);
 const usd=r&&r.sum&&r.sum.usd!=null&&isFinite(+r.sum.usd)?+r.sum.usd:(S&&S.usd!=null&&isFinite(+S.usd)?+S.usd:null);
 const costTon=costTonOf(r,raw);
 const code=codeOf(r);
 const t=r.u||r.t||0,date=t?cairo(t):'',day=t?cairoDay(t):'';
 const packStr=packs.join(' / ');
 const rawStr=rawPrice!=null?'خام '+fmtNum(rawPrice,2):'';
 const tonStr=costTon!=null?fmtNum(costTon,2)+' ج/طن':'';
 const label=[code,r.name||'بدون اسم',date,variety,rawStr,tonStr,packStr].filter(Boolean).join(' · ');
 return {id:r.id,code,name:r.name||'بدون اسم',note:r.note||'',t:r.t||0,u:r.u||0,date,day,variety,rawPrice,usd,costTon,packs,packStr,label,costsRaw:raw,safiRaw,corrupt:!raw}}
function byU(a){return a.slice().sort((x,y)=>(y.u||y.t||0)-(x.u||x.t||0))}
function itemsOf(reports){return byU(reports||[]).filter(r=>!(r&&(r.kind==='safi'||(r.sum&&r.sum.safiSave)))).map(itemFrom).filter(x=>x&&!x.corrupt)}
function matches(it,q){if(!q||!String(q).trim())return true;const n=qn(q);return qn([it.code,it.name,it.note,it.date,it.variety,it.packStr,it.label].join(' ')).indexOf(n)>=0}
function filterItems(items,q){return (items||[]).filter(it=>matches(it,q))}
function findByCode(items,code){const cc=getCC();const nc=cc?cc.normCode(code):String(code||'').trim().toUpperCase();if(!nc)return null;return (items||[]).find(it=>it.code===nc)||null}
function groups(items,now){const out=[],map={};const today=cairoDay(now||Date.now());
 (items||[]).forEach(it=>{const k=it.day||'من غير تاريخ';if(!map[k]){map[k]=[];out.push({title:k===today?'اليوم':k,day:k,items:map[k]})}map[k].push(it)});
 return out}
function loadSel(){const v=(typeof localStorage!=='undefined'?ls(SELK):null);return v&&String(v).trim()?String(v).trim():CUR}
function saveSel(id){if(typeof localStorage==='undefined')return false;return lsSet(SELK,id||CUR)}
/* v2.9.11+v2.9.12: التقرير/الكود المختار بيتسجّل مع «بصمة» حالة التكاليف وقت اختياره ومعلومات الكود، عشان الصوافي والقرار يفضلوا مربوطين على نفس الكود. */
const LVK='safiCostSrc.live.v1',SNK='safiCostSrc.snap.v1';
function liveKey(){const a=ls(COSTK)||ls('citrusCosts')||'';try{const p=JSON.parse(a);if(p&&typeof p==='object'&&p.S&&typeof p.S==='object'){const c=Object.assign({},p);delete c.t;return JSON.stringify(c)}}catch(e){}return a}
function snapSel(){try{const o=JSON.parse(ls(LVK)||'null');return o&&typeof o==='object'?o:null}catch(e){return null}}
function markSnap(id,costsRaw,meta){if(!id||id===CUR){try{localStorage.removeItem(LVK);localStorage.removeItem(SNK)}catch(e){}return}
 lsSet(LVK,JSON.stringify({id,live:liveKey()}));
 if(costsRaw){const m=meta||{};lsSet(SNK,JSON.stringify({id,raw:costsRaw,code:m.code||'',name:m.name||'',variety:m.variety||'',costTon:m.costTon!=null?m.costTon:null}))}}
function snapStale(id){if(!id||id===CUR)return false;const o=snapSel();if(!o||o.id!==id)return true;return String(o.live||'')!==String(liveKey())}
function snapMeta(id){try{const o=JSON.parse(ls(SNK)||'null');return o&&o.id===id?o:null}catch(e){return null}}
function snapCosts(id){const o=snapMeta(id);return o&&typeof o.raw==='string'?o.raw:null}
function resolve(sel,items){const id=!sel||sel===CUR?CUR:sel;
 if(id===CUR)return {kind:CUR,id:CUR};
 const it=(items||[]).find(x=>x.id===id)||(items||[]).find(x=>x.code&&x.code===id);
 if(!it)return {kind:'missing',id,message:'التقرير المحفوظ اتحذف أو مش موجود — رجّعت للتكلفة الحالية'};
 if(!it.costsRaw)return {kind:'corrupt',id,name:it.name,message:'التقرير «'+(it.name||'')+'» مفيهوش لقطة تكاليف صالحة — رجّعت للتكلفة الحالية'};
 return {kind:'report',id:it.id,item:it}}
function lsAll(){const a=[];if(typeof localStorage==='undefined')return a;
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(LSP)===0){try{const r=JSON.parse(localStorage.getItem(k));if(r&&r.id)a.push(r)}catch(e){}}}}catch(e){}
 return a}
function lsGet(id){const s=ls(LSP+id);if(!s)return null;try{return JSON.parse(s)}catch(e){return null}}
function idbAll(){return new Promise(res=>{if(typeof indexedDB==='undefined')return res([]);
 let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(to);res(v)};
 const to=setTimeout(()=>fin([]),4000);
 try{const op=indexedDB.open(DB,1);
  op.onupgradeneeded=()=>{try{const d=op.result;if(!d.objectStoreNames.contains('r'))d.createObjectStore('r',{keyPath:'id'})}catch(e){}};
  op.onsuccess=()=>{const d=op.result;try{const t=d.transaction('r','readonly'),q=t.objectStore('r').getAll();
   q.onsuccess=()=>{try{d.close()}catch(e){}fin(q.result||[])};
   q.onerror=t.onabort=()=>{try{d.close()}catch(e){}fin([])}}catch(e){try{d.close()}catch(x){}fin([])}};
  op.onerror=op.onblocked=()=>fin([])}catch(e){fin([])}})}
function idbGet(id){return new Promise(res=>{if(typeof indexedDB==='undefined'||!id)return res(undefined);
 let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(to);res(v)};
 const to=setTimeout(()=>fin(undefined),4000);
 try{const op=indexedDB.open(DB,1);
  op.onupgradeneeded=()=>{try{const d=op.result;if(!d.objectStoreNames.contains('r'))d.createObjectStore('r',{keyPath:'id'})}catch(e){}};
  op.onsuccess=()=>{const d=op.result;try{const t=d.transaction('r','readonly'),q=t.objectStore('r').get(id);
   q.onsuccess=()=>{try{d.close()}catch(e){}fin(q.result)};q.onerror=t.onabort=()=>{try{d.close()}catch(e){}fin(undefined)}}catch(e){try{d.close()}catch(x){}fin(undefined)}};
  op.onerror=op.onblocked=()=>fin(undefined)}catch(e){fin(undefined)}})}
function merge(a,L){const by={};(a||[]).forEach(r=>{if(r&&r.id)by[r.id]=r});(L||[]).forEach(r=>{if(r&&r.id&&(!by[r.id]||(r.u||0)>(by[r.id].u||0)))by[r.id]=r});return byU(Object.keys(by).map(k=>by[k]))}
function all(){
 const cc=getCC();
 if(cc&&typeof cc.ensureAndPersist==='function'){
  return cc.ensureAndPersist().then(a=>itemsOf(a),()=>{const L=lsAll();return idbAll().then(a=>itemsOf(merge(a,L)),()=>itemsOf(L))});
 }
 const L=lsAll();return idbAll().then(a=>itemsOf(merge(a,L)),()=>itemsOf(L));
}
function get(id){if(!id||id===CUR)return Promise.resolve(null);
 return idbGet(id).then(r=>{if(r)return r;return lsGet(id)},()=>lsGet(id))}
return {VER,CUR,SELK,LVK,SNK,liveKey,snapSel,markSnap,snapStale,snapMeta,snapCosts,LSP,DB,COSTK,cairo,cairoDay,codeOf,costsRaw,safiRawOf,packsOf,varietyOf,costTonOf,itemFrom,itemsOf,matches,filterItems,findByCode,groups,loadSel,saveSel,resolve,lsAll,lsGet,all,get,merge,qn}})
