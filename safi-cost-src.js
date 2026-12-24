/* الصوافي v2.9.8 — قايمة مصدر التكلفة (أمير t45u: «خلي برنامج الصوافي اختار من قايمة منسدلة التكلفة اللي محتاج اطلع صوافيها من برنامج التكاليف»).
   «التكلفة الحالية» = حالة صفحة التكاليف دلوقتي (citrusCosts.v2 عبر SafiAuto.loadCosts، زي ما هي).
   غير كده: لقطة التكاليف جوّه تقرير محفوظ (نفس شكل reports.js: data['citrusCosts.v2']) من IndexedDB «sawafi-reports» أو البديل localStorage «sawafiReports.r.*».
   قراءة فقط — مش بنكتب في citrusCosts.v2 ولا بنعدّل التقارير. الاختيار بيتحفظ في safiCostSrc.v1. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.SafiCostSrc=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VER='2.9.8';
const CUR='current';
const SELK='safiCostSrc.v1';
const LSP='sawafiReports.r.';
const DB='sawafi-reports';
const COSTK='citrusCosts.v2';
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function cairo(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(t))}catch(e){return t?new Date(t).toLocaleString():''}}
function cairoDay(t){try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t))}catch(e){return ''}}
function qn(s){return String(s==null?'':s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim()}
function costsRaw(r){if(!r||!r.data||typeof r.data!=='object')return null;const v=r.data[COSTK];if(typeof v!=='string'||!v.trim())return null;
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
function itemFrom(r){if(!r||!r.id)return null;const raw=costsRaw(r);const packs=packsOf(r,raw);const variety=varietyOf(r,raw);
 const t=r.u||r.t||0,date=t?cairo(t):'',day=t?cairoDay(t):'';
 const packStr=packs.join(' / ');
 const label=[r.name||'بدون اسم',date,variety,packStr].filter(Boolean).join(' · ');
 return {id:r.id,name:r.name||'بدون اسم',note:r.note||'',t:r.t||0,u:r.u||0,date,day,variety,packs,packStr,label,costsRaw:raw,corrupt:!raw}}
function byU(a){return a.slice().sort((x,y)=>(y.u||y.t||0)-(x.u||x.t||0))}
function itemsOf(reports){return byU(reports||[]).map(itemFrom).filter(x=>x&&!x.corrupt)}
function matches(it,q){if(!q||!String(q).trim())return true;const n=qn(q);return qn([it.name,it.note,it.date,it.variety,it.packStr,it.label].join(' ')).indexOf(n)>=0}
function filterItems(items,q){return (items||[]).filter(it=>matches(it,q))}
function groups(items,now){const out=[],map={};const today=cairoDay(now||Date.now());
 (items||[]).forEach(it=>{const k=it.day||'من غير تاريخ';if(!map[k]){map[k]=[];out.push({title:k===today?'اليوم':k,day:k,items:map[k]})}map[k].push(it)});
 return out}
function loadSel(){const v=(typeof localStorage!=='undefined'?ls(SELK):null);return v&&String(v).trim()?String(v).trim():CUR}
function saveSel(id){if(typeof localStorage==='undefined')return false;return lsSet(SELK,id||CUR)}
/* v2.9.11 (أمير t61u «لما اغير التكلفة الصوافي تتغير والقرار نفسه يتغير»): التقرير المحفوظ المختار بيتسجّل مع «بصمة» حالة التكاليف وقت اختياره.
   أول ما التكاليف تتغير بعد كده، الاختيار بيرجع تلقائي لـ«التكلفة الحالية» — في الصوافي والقرار مع بعض (snapSel/snapCosts). */
const LVK='safiCostSrc.live.v1',SNK='safiCostSrc.snap.v1';
/* البصمة = بيانات التكاليف نفسها من غير وقت الحفظ t (فتح صفحة التكاليف والخروج منها بيعيد الحفظ بوقت جديد من غير تغيير) */
function liveKey(){const a=ls(COSTK)||ls('citrusCosts')||'';try{const p=JSON.parse(a);if(p&&typeof p==='object'&&p.S&&typeof p.S==='object'){const c=Object.assign({},p);delete c.t;return JSON.stringify(c)}}catch(e){}return a}
function snapSel(){try{const o=JSON.parse(ls(LVK)||'null');return o&&typeof o==='object'?o:null}catch(e){return null}}
function markSnap(id,costsRaw){if(!id||id===CUR){try{localStorage.removeItem(LVK);localStorage.removeItem(SNK)}catch(e){}return}
 lsSet(LVK,JSON.stringify({id,live:liveKey()}));if(costsRaw)lsSet(SNK,JSON.stringify({id,raw:costsRaw}))}
function snapStale(id){if(!id||id===CUR)return false;const o=snapSel();if(!o||o.id!==id)return true;return String(o.live||'')!==String(liveKey())}
function snapCosts(id){try{const o=JSON.parse(ls(SNK)||'null');return o&&o.id===id&&typeof o.raw==='string'?o.raw:null}catch(e){return null}}
function resolve(sel,items){const id=!sel||sel===CUR?CUR:sel;
 if(id===CUR)return {kind:CUR,id:CUR};
 const it=(items||[]).find(x=>x.id===id);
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
/* قراءة فقط: نضمّ التقارير من IndexedDB والبديل من غير ما ننقل أو نمسح حاجة (صفحة التقارير هي اللي بتنقل). */
function all(){const L=lsAll();return idbAll().then(a=>itemsOf(merge(a,L)),()=>itemsOf(L))}
function get(id){if(!id||id===CUR)return Promise.resolve(null);
 return idbGet(id).then(r=>{if(r)return r;return lsGet(id)},()=>lsGet(id))}
return {VER,CUR,SELK,LVK,SNK,liveKey,snapSel,markSnap,snapStale,snapCosts,LSP,DB,COSTK,cairo,cairoDay,costsRaw,packsOf,varietyOf,itemFrom,itemsOf,matches,filterItems,groups,loadSel,saveSel,resolve,lsAll,lsGet,all,get,merge,qn}})
