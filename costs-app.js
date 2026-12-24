/* تكاليف الموالح — الواجهة والتقرير (v2.2.0: + محلي سوبرماركت بدل جزء من الفرزة، calcX في costs-core.js). الحساب كله من calc() الأصلية في core.js */
const VER='2.9.12';
/* calcX = calc الأصلية + فرق السوبرماركت (لو النسبة صفر = calc بالظبط). لو ملف قديم في الكاش من غير calcX، نرجع لـ calc */
const CALC=typeof calcDisc==='function'?calcDisc:(typeof calcMix==='function'?calcMix:(typeof calcX==='function'?calcX:calc));const SMON=()=>typeof smState==='function';
/* تحميل البيانات المحفوظة — نفس مفتاح وشكل وتحويل البرنامج الأصلي (منسوخ حرفيًا) */
const SK='citrusCosts.v2';let S=_ld(SK,'citrusCosts');applyFreshDate();if(S.sar==null)S.sar=3.7567;if(S.var&&S.var.some(v=>v[0]=='برتقال')){S.var=S.var.flatMap(v=>v[0]=='برتقال'?[['برتقال أبوسرة',v[1]],['برتقال بلدي',v[1]],['برتقال صيفي',v[1]]]:[v]);}if(S.variety=='برتقال')S.variety='برتقال أبوسرة';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=x=>'<span class="num">'+x+'</span>';
const P=x=>'<span class="num">'+f(x,1)+'%</span>';
function cairoISO(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date())}
function D(x){const m=String(x||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+m[1]:x}
function today(){return D(cairoISO())}
function parseDateInput(x){var s=String(x==null?'':x).trim().replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-0x6F0)).replace(/[\u066B\u066C\u2013\u2014.\-]/g,'/').replace(/\s+/g,'');
 var y,mo,d,m;if((m=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/))){y=+m[1];mo=+m[2];d=+m[3]}else if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){d=+m[1];mo=+m[2];y=+m[3]}else return '';
 if(mo<1||mo>12||d<1||d>31||y<1990||y>2100)return '';const dt=new Date(Date.UTC(y,mo-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '';
 return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
function dateShown(){return 'date' in DR?DR.date:D(S.date)}
function applyFreshDate(){try{if(!localStorage.getItem(SK)&&!localStorage.getItem('citrusCosts'))S.date=cairoISO()}catch(e){}if(!parseDateInput(S.date)&&!parseDateInput(D(S.date)))S.date=cairoISO()}
let ERR={},DR={};            // أخطاء المدخلات والنص المكتوب غلط — بيتحفظوا في مفتاح منفصل عشان الغلط يفضل ظاهر بعد إعادة الفتح (S نفسها فيها آخر قيمة صحيحة)
const UK='citrusCosts.v2.pending';try{const u=JSON.parse(localStorage.getItem(UK)||'null');if(u&&u.ERR&&u.DR){ERR=u.ERR;DR=u.DR}}catch(e){}
let lastT=null;
/* v2.4.0: كل صنف بيفتكر آخر سعر خام اتكتب له (S.rawBy) — الصوافي بتاخد منه تكلفة الطن تلقائي لكل صنف (safi-autocost.js) */
function noteRaw(){if(!S||!S.variety||!(isFinite(+S.raw)))return;if(!S.rawBy||typeof S.rawBy!=='object'||Array.isArray(S.rawBy))S.rawBy={};S.rawBy[S.variety]=+S.raw}
function save(){try{noteRaw();if(typeof syncNet==='function')syncNet();lastT=Date.now();localStorage.setItem(SK,JSON.stringify({ver:2,t:lastT,S}));if(Object.keys(ERR).length)localStorage.setItem(UK,JSON.stringify({ERR,DR}));else localStorage.removeItem(UK);showSaved()}catch(e){const n=$('#ls');if(n)n.textContent='تعذّر الحفظ على الجهاز (وضع التصفح الخاص؟)'}}
function showSaved(){const n=$('#ls');if(!n||!lastT)return;const d=new Date(lastT);n.textContent='آخر حفظ '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
/* v2.9.12 — كود التكلفة الفريد غير المتكرر (أمير t66u) */
const HAS_CC=typeof CostCode!=='undefined';
let CC_SAVED_FP=(HAS_CC&&S.costCode)?CostCode.costsFingerprint(S):'';
let CC_MSG='',CC_ERR=false,CC_BUSY=false;
function activeCostCode(){if(!HAS_CC||!S.costCode)return '';return CostCode.normCode(S.costCode)}
function isCostCodeClean(){const c=activeCostCode();if(!c)return false;return !!CC_SAVED_FP&&CC_SAVED_FP===CostCode.costsFingerprint(S)}
function renderCostCodeBar(){
 const host=$('#costCodeBar');if(!host||!HAS_CC)return;
 const code=activeCostCode(),clean=isCostCodeClean();
 const info=code?(clean?'كود التكلفة: <span class="cc-chip">'+esc(code)+'</span> <small>محفوظ — جاهز للاختيار في الصوافي والقرار</small>':
  'آخر كود: <span class="cc-chip dirty">'+esc(code)+'</span> <small>فيه تعديلات جديدة — احفظ بكود جديد</small>'):
  'كود التكلفة: <small>اضغط «حفظ بكود جديد» عشان تاخد رقم فريد وتختاره في الصوافي والقرار</small>';
 const oldIn=$('#ccName'),oldVal=oldIn?oldIn.value:'';
 host.innerHTML='<div class="cc-info">'+info+'</div>'+
  '<div class="cc-act"><input id="ccName" type="text" placeholder="اسم اختياري (مثلاً: شحنة جدة)" autocomplete="off" value="'+esc(oldVal)+'" aria-label="اسم تقرير التكلفة">'+
  '<button type="button" class="btn pri" id="bSaveCode"'+(CC_BUSY?' disabled':'')+'>'+(CC_BUSY?'بيحفظ…':'حفظ بكود جديد')+'</button></div>'+
  (CC_MSG?'<div class="cc-msg'+(CC_ERR?' err':'')+'" id="ccMsg">'+esc(CC_MSG)+'</div>':'');
}
function saveCostCode(customName,customNote){
 if(!HAS_CC)return Promise.resolve(null);
 if(blocked())return Promise.resolve(null);
 CC_BUSY=true;CC_MSG='';CC_ERR=false;renderCostCodeBar();
 save();
 return CostCode.ensureAndPersist().then(existing=>{
  const code=CostCode.nextCode(existing);
  const now=Date.now();
  const cr=CALC(S),D=cr.disc&&cr.disc.on?cr.disc:null;
  const mix=cr.mix&&cr.mix.rows;
  const packLines=mix&&mix.length?mix.map(x=>({v:S.variety,pk:x.name,pal:x.pal,cost:Math.round(x.ton*100)/100})):[{v:S.variety,pk:cr.pkgName||'',cost:cr.netMiss?null:Math.round(cr.ton*100)/100}];
  const nmIn=$('#ccName');
  const name=String(customName!=null?customName:(nmIn?nmIn.value:'')).trim()||(String(S.variety||'تكلفة')+' · خام '+f(S.raw));
  const note=String(customNote||'').trim();
  const Ssnap=JSON.parse(JSON.stringify(S));Ssnap.costCode=code;
  const data={'citrusCosts.v2':JSON.stringify({ver:2,t:now,S:Ssnap})};
  ['safiNetback.v2','decision.v1','decision.ext.v1','fx.v1'].forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null)data[k]=v}catch(e){}});
  const sum={costCode:code,variety:S.variety,raw:+S.raw,cull:+S.cull,loss:+S.loss,cullP:+S.cullP,usd:+S.usd,
   costTon:cr.netMiss?null:Math.round(cr.ton*100)/100,costTon0:cr.ton0!=null?Math.round(cr.ton0*100)/100:(cr.netMiss?null:Math.round(cr.ton*100)/100),
   net:cr.net,nC:cr.nC,disc:D?{typ:D.typ,val:D.val,qty:D.qty,n:D.n,tot:D.tot,perTon:D.perTon}:null,lines:packLines};
  const r={id:CostCode.newId(),code,costCode:code,kind:'cost',name,note,t:now,u:now,ver:VER,data,sum};
  return CostCode.putReport(r).then(()=>{
   S.costCode=code;
   CC_SAVED_FP=CostCode.costsFingerprint(S);
   save();
   if(nmIn)nmIn.value='';
   CC_BUSY=false;CC_ERR=false;CC_MSG='تم الحفظ بكود '+code+' ✓ — تقدر تختاره دلوقتي في الصوافي والقرار';
   renderCostCodeBar();
   return r;
  });
 }).catch(e=>{
  CC_BUSY=false;CC_ERR=true;CC_MSG='تعذّر الحفظ: '+(e&&e.message||e);
  renderCostCodeBar();
  return null;
 });
}

try{const p=JSON.parse(localStorage.getItem(SK)||'null');if(p&&p.t)lastT=p.t}catch(e){}
if(typeof ensureCostsCatalog==='function'&&ensureCostsCatalog(S)){try{localStorage.setItem(SK,JSON.stringify({ver:2,t:lastT||Date.now(),S}))}catch(e){}}
window.addEventListener('pagehide',()=>save());
window.addEventListener('beforeunload',()=>save());
window.addEventListener('freeze',()=>save());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}

/* ---------- المدخلات ---------- */
const FIELDS=[['sec','الأسعار'],['usd','سعر الدولار','ج'],['sar','سعر الدولار بالريال','ريال'],['raw','سعر الخام واصل المحطة','ج / كجم'],['cullP','سعر بيع الفرزة محلي','ج / كجم'],
 ['sec','الكمية والنسب'],['nC','عدد الحاويات','حاوية'],['bank','رسوم التحويل البنكي (% من التكلفة الأساسية)','%'],['loss','نسبة الهالك من الخام','%',1],['cull','نسبة الفرزة بعد الهالك','%',1],['pw','هالك العبوات','%',1]];
const PCT={loss:1,cull:1,pw:1};
function shown(k){const key='k:'+k;if(key in DR)return DR[key];if(k==='bank')return bankState(S).pct;return PCT[k]?+(S[k]*100).toFixed(4):S[k]}
/* v2.9.6 (أمير: رسوم التحويل البنكي): سطر الرسوم لكل طن وللحاوية (تقدير على قيمة بيع الحاوية) + الإجمالي شامل التحويل. التكلفة الأساسية r.ton ما اتغيرتش (الصوافي والقرار بيحسبوها على قيمة البيع الفعلية). */
function bankLine(r){const b=r&&r.bank;if(!b)return '';const n=nCnt();return 'رسوم التحويل البنكي '+f(b.pct,2)+'% من التكلفة الأساسية قبل الرسوم = '+f(b.perTon)+' ج/طن · '+f(b.perCont)+' ج/حاوية'+(n>1?' · الشحنة ('+n+' حاوية) '+f(b.perShip)+' ج':'')+' · الإجمالي شامل التحويل '+f(r.tonAll)+' ج/طن'}
function bankRep(r,u,T){const b=r&&r.bank;if(!b)return '';const n=nCnt();const row=(lab,a,c,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+lab+'</td><td class="n">'+f(a)+'</td><td class="n">'+f(a/u)+'</td><td class="n">'+f(c)+'</td><td class="n">'+f(c/u)+'</td></tr>';
 let body='';
 if(b.rows&&b.rows.length){body+=b.rows.map(x=>row(esc(x.name)+' <small>'+f(x.net/1000,3)+' طن × '+f(x.ton)+' ج/طن × '+f(b.pct,2)+'%</small>',x.feeTon,x.feeCont)).join('')}
 body+=row('رسوم التحويل (مجموع الخلطة · '+f(b.pct,2)+'% من التكلفة الأساسية قبل الرسوم)',b.perTon,b.perCont);
 body+=row('تكلفة الطن الأساسية (قبل الرسوم)',r.ton,r.cont);
 body+=row('الإجمالي شامل رسوم التحويل',r.tonAll,r.contAll,'gt');
 if(n>1)body+=row('الشحنة ('+n+' حاوية)',r.tonAll,b.perShip+r.cont*n);
 return '<h3>رسوم التحويل البنكي</h3><table class="rt"><thead><tr><th>البند</th><th>ج / طن</th><th>$ / طن</th><th>ج / حاوية</th><th>$ / حاوية</th></tr></thead><tbody>'+body+'</tbody></table><div class="note">الرسوم = '+f(b.pct,2)+'% من التكلفة الأساسية لكل عبوة قبل الرسوم (تكلفة طن العبوة × صافي طنها في الحاوية)، من غير ما تدخل الرسوم في الأساس (مش ÷ (1 − النسبة)). في صفحات البيع والقرار بتتحسب على قيمة البيع الفعلية لكل صنف، مش على التكلفة.</div>'}
function renderInputs(){
 /* v2.9.4 (الشكل بس): خانات الخام والفرزة بالترتيب (سعر الخام، نسبة الفرزة، سعر الفرزة، الهالك) في #inputs2 فوق؛ الدولار والريال والصافي وهالك العبوات والتاريخ في #inputs تحت. نفس data-k ونفس الحفظ. */
 const fld=x=>'<div class="f f-'+x[0]+'"><label>'+x[1]+'</label><div class="in'+(ERR['k:'+x[0]]?' bad':'')+'"><input inputmode="decimal" data-k="'+x[0]+'" value="'+esc(shown(x[0]))+'"><span class="u">'+x[2]+'</span></div>'+(ERR['k:'+x[0]]?'<div class="emsg" data-for="k:'+x[0]+'">'+ERR['k:'+x[0]]+'</div>':'')+(x[0]=='raw'?'<div class="hint rawhint">سعر خام «'+esc(S.variety)+'» — كل صنف بيفتكر سعر خامه، والصوافي بتاخد تكلفة الطن منه تلقائي</div>':x[0]=='bank'?'<div class="hint">من التكلفة الأساسية قبل الرسوم، لكل عبوة حسب صافيها في الحاوية × عدد الحاويات. في صفحات البيع والقرار على قيمة البيع الفعلية.</div>':'')+'</div>';
 const by={};FIELDS.forEach(x=>{if(x[0]!='sec')by[x[0]]=x});
 const CORE=['raw','cull','cullP','loss'],MORE=['usd','sar','nC','bank','pw'];
 /* v2.9.5 (أمير t35u): «الصافي في الحاوية 24 طن» اتشال — صافي الحاوية تلقائي من العبوات (باليت × كرتون/باليت × كجم/كرتونة) وجنبه عدد الحاويات */
 const netH='<div class="f f-netc"><label>صافي الحاوية (تلقائي)</label><div class="in ro"><output id="netAuto" class="num">'+netAutoTxt()+'</output></div><div class="hint">= باليتات × كرتون/باليت × كجم/كرتونة لكل عبوة — بيتغير من خانات العبوة</div></div>';
 const dateH='<div class="f f-date"><label>تاريخ الحساب</label><div class="in'+(ERR.date?' bad':'')+'"><input data-date="1" dir="ltr" inputmode="numeric" autocomplete="off" placeholder="يوم/شهر/سنة" aria-label="تاريخ الحساب يوم/شهر/سنة" value="'+esc(dateShown())+'"></div>'+(ERR.date?'<div class="emsg" data-for="date">'+esc(ERR.date)+'</div>':'')+'<div class="hint">ميلادي — يوم/شهر/سنة</div></div>';
 const hMore=MORE.map(k=>fld(by[k])+(k==='nC'?netH:'')).join('')+dateH;
 const c2=document.getElementById('inputs2');
 if(c2){c2.innerHTML=CORE.map(k=>fld(by[k])).join('');$('#inputs').innerHTML=hMore}
 else $('#inputs').innerHTML=CORE.concat(MORE).map(k=>fld(by[k])+(k==='nC'?netH:'')).join('')+dateH}
/* v2.9.5: صافي الحاوية = netInfo (costs-core) — S.net بقى قيمة محسوبة بس (بتتحدث مع كل تغيير عشان أي مكان بيقرا S.net يلاقي الرقم الحقيقي) */
function syncNet(){if(typeof netInfo!=='function')return null;const ni=netInfo(S);if(ni.net>0)S.net=ni.net;if(!(+S.nC>=1))S.nC=1;if(!(+S.pal1>0))S.pal1=21;return ni}
function nCnt(){return typeof nCof==='function'?nCof(S):Math.max(1,Math.floor(+S.nC||1))}
function netAutoTxt(){const ni=syncNet();if(!ni)return f(S.net,0)+' كجم';if(!ni.ok)return '— ناقص بيانات العبوة';return f(ni.net,0)+' كجم · '+f(ni.pal,0)+' باليت'+(nCnt()>1?' · الشحنة '+f(ni.net*nCnt()/1000,2)+' طن':'')}
function netMissList(){const ni=syncNet();if(!ni)return [];const L=[];ni.miss.forEach(m=>L.push(m.k==='b'?'كرتون/باليت لـ «'+m.name+'»: اكتب عدد الكراتين في الباليت (صافي الحاوية بيتحسب منه)':'الوزن الصافي لـ «'+m.name+'»: اكتب كجم/كرتونة (هو المرجع للصوافي والقرار)'));
 if(!ni.miss.length&&!(ni.net>0))L.push('باليتات الحاوية: اكتب عدد الباليتات للعبوة');return L}

function discState(){if(!S.discBy||typeof S.discBy!=='object'||Array.isArray(S.discBy))S.discBy={};return S.discBy}
function discCur(){const m=discState();if(!m[S.variety]||typeof m[S.variety]!=='object')m[S.variety]={typ:'kg',val:'',qty:'',n:1};const d=m[S.variety];if(!d.typ)d.typ='kg';if(d.n==null||d.n==='')d.n=1;return d}
function renderDisc(){const host=$('#discCard');if(!host)return;
 const d=discCur(),on=typeof discOf==='function'?discOf(S).on:false;
 const typ=d.typ==='pct'||d.typ==='tot'?d.typ:'kg';
 const unit=typ==='pct'?'% من سعر الخام':typ==='tot'?'ج (إجمالي)':'ج/كجم';
 const shownV=('disc:val' in DR)?DR['disc:val']:(d.val===''||d.val==null?'':d.val);
 const shownQ=('disc:qty' in DR)?DR['disc:qty']:(d.qty===''||d.qty==null?'':d.qty);
 const shownN=('disc:n' in DR)?DR['disc:n']:(d.n==null||d.n===''?1:d.n);
 const typBtn=(k,lab)=>'<button type="button" class="chip sm'+(typ===k?' on':'')+'" data-disctyp="'+k+'">'+lab+'</button>';
 const attrs=' inputmode="decimal" autocomplete="off" dir="ltr"';
 host.innerHTML='<div class="hint">خصم من المورد على كمية خام، ويتوزّع على عدد حاويات تختاره. الخانات الفاضية = مفيش خصم، والأرقام تفضل زي الأول. لكل صنف خصمه.</div>'
  +'<div class="lblrow">نوع الخصم</div><div class="disc-typs">'+typBtn('pct','نسبة من سعر الخام')+typBtn('kg','قيمة ج/كجم')+typBtn('tot','مبلغ إجمالي')+'</div>'
  +'<div class="grid disc-grid">'
  +'<div class="f"><label>قيمة الخصم</label><div class="in"><input'+attrs+' data-disc="val" value="'+esc(shownV)+'"><span class="u">'+unit+'</span></div>'+(typ==='kg'&&+d.val>0?'<div class="hint dischint">= '+f(+d.val*1000,0)+' ج/طن</div>':'')+'</div>'
  +'<div class="f"><label>الكمية '+(typ==='tot'?'(اختياري للتحذير)':'اللي عليها الخصم')+'</label><div class="in"><input'+attrs+' data-disc="qty" value="'+esc(shownQ)+'"><span class="u">طن خام</span></div></div>'
  +'<div class="f"><label>يُوزَّع على</label><div class="in"><input inputmode="numeric" autocomplete="off" dir="ltr" data-disc="n" value="'+esc(shownN)+'"><span class="u">حاوية</span></div></div>'
  +'</div><div id="discLive" class="disclive"></div>';
 const sm=$('#discSum');if(sm)sm.textContent=on?'شغّال':'';
 const box=$('#advDisc');if(box&&on)box.open=true}
/* v2.9.5 (مراجعة): نسبة الخصم من سعر الخام لازم 100% أو أقل */
function discPctMsg(raw,typ){if(typ!=='pct')return '';const x=parseNum(raw);return isFinite(x)&&x>100?'النسبة لازم تكون 100% أو أقل':''}
function discTyping(raw){const t=String(raw==null?'':raw).trim();if(t===''||t==='-'||t==='+')return true;return /[.,\u066B\u066C]$/.test(t)}
function applyDiscField(el,commit){const d=discCur(),k=el.dataset.disc,raw=el.value;
 if(!commit&&discTyping(raw)){setErr('disc:'+k,'',raw);if(String(raw).trim()===''){if(k==='n')d.n='';else d[k]=''}markBad(el,'disc:'+k);return}
 const msg=checkVal(raw,k==='n'?'gt0':'ge0',true)||(k==='val'?discPctMsg(raw,d.typ):'');setErr('disc:'+k,msg,raw);
 if(!msg){if(k==='n')d.n=String(raw).trim()===''?'':Math.max(1,Math.floor(+toStore(raw)||1));else if(String(raw).trim()==='')d[k]='';else d[k]=toStore(raw)}
 markBad(el,'disc:'+k)}
function commitDiscField(el){applyDiscField(el,true);const d=discCur(),k=el.dataset.disc;
 if(k==='n'){if(el.value.trim()===''||ERR['disc:n']){d.n=1;delete ERR['disc:n'];delete DR['disc:n'];el.value='1';markBad(el,'disc:n')}else el.value=String(d.n)}
 else if(!ERR['disc:'+k]&&el.value.trim()!==''){const x=parseNum(el.value);if(isFinite(x))el.value=String(x)}}
function paintDiscHint(){const d=discCur(),typ=d.typ==='pct'||d.typ==='tot'?d.typ:'kg';
 const inp=document.querySelector('input[data-disc="val"]');const wrap=inp&&inp.closest('.f');
 if(wrap){wrap.querySelectorAll(':scope > .hint.dischint, :scope > .dischint').forEach(function(h){h.remove()});
  if(typ==='kg'&&+d.val>0){const h=document.createElement('div');h.className='hint dischint';h.textContent='= '+f(+d.val*1000,0)+' ج/طن';wrap.appendChild(h)}}
 const on=typeof discOf==='function'&&discOf(S).on;const sm=$('#discSum');if(sm)sm.textContent=on?'شغّال':'';
 const box=$('#advDisc');if(box&&on)box.open=true}
function paintDiscLive(r){const el=$('#discLive');if(!el)return;const D=r&&r.disc;
 if(!D||!D.on){el.innerHTML='<div class="hint">مفيش خصم على الصنف ده.</div>';const sm=$('#discSum');if(sm)sm.textContent='';return}
 /* v2.9.5 (مراجعة): تنبيه (من غير ما يوقف الحساب) لو الخصم أكبر من تمن الخام نفسه */
 const rawP=+S.raw||0,big=(D.typ==='kg'&&D.val>rawP)?'خصم الكيلو ('+f(D.val)+' ج) أكبر من سعر الخام ('+f(rawP)+' ج/كجم) — راجع القيمة أو نوع الخصم.':(D.tot>(D.rawNeedN||0)*1000*rawP+1e-6)?'إجمالي الخصم ('+f(D.tot)+' ج) أكبر من تمن خام '+D.n+' حاوية ('+f((D.rawNeedN||0)*1000*rawP)+' ج) — راجع القيمة أو نوع الخصم.':'';
 const w=(big?'<div class="discwarn">⚠ '+big+'</div>':'')+(D.warn?'<div class="discwarn">الكمية أكبر من الخام المطلوب لـ '+D.n+' حاوية ('+f(D.rawNeedN,2)+' طن خام).'+(D.capped?' الخصم محسوب على '+f(D.qtyEff,2)+' طن بس.':'')+'</div>':'');
 const pack=r.pkgW?f(D.perKg*r.pkgW)+' ج / عبوة ('+f(r.pkgW,1)+' ك)':'—';
 el.innerHTML=w
  +'<div class="discnums">'
  +'<div><span>إجمالي الخصم</span><b class="num">'+f(D.tot)+' ج</b></div>'
  +'<div><span>للحاوية (÷ '+D.n+')</span><b class="num">'+f(D.perC)+' ج</b></div>'
  +'<div><span>أثر الطن الصافي</span><b class="num">'+f(D.perTon)+' ج/طن</b></div>'
  +'<div><span>أثر العبوة</span><b class="num">'+pack+'</b></div>'
  +'<div><span>تكلفة الطن قبل</span><b class="num">'+f(r.ton0)+' ج</b></div>'
  +'<div><span>تكلفة الطن بعد</span><b class="num">'+f(r.ton)+' ج</b></div>'
  +'</div>'
  +'<div class="hint">الحاوية بعد الخصم: '+f(r.cont)+' ج (كانت '+f(r.cont0)+' ج). الخصم بيتحسب للصنف «'+esc(S.variety)+'» وبيروح لتكلفة الطن في الصوافي والقرار على الحاويات المخصصة بس (الإجمالي مرة واحدة، مش × عدد حاويات الشحنة).</div>';
 const sm=$('#discSum');if(sm)sm.textContent=f(D.perTon)+' ج/طن'}
function cell(key,val,cls){const bad=ERR[key];return '<input class="'+(cls||'')+(bad?' bad':'')+'" '+(cls=='v'?'inputmode="decimal" ':'')+'data-t="'+key+'" value="'+esc(key in DR?DR[key]:val)+'">'}
function paintCoverLive(r){const live=document.querySelector('#coverRow .coverlive');if(!live||typeof coverState!=='function')return;
 const st=coverState(S),p=S.pk&&S.pk[S.pkg],x=(r&&r.cover&&r.cover.sel)||(typeof coverPerTon==='function'?coverPerTon(S,p):null);
 let h='= <span class="num">'+f(st.perPal)+'</span> ج/باليت';
 if(!st.on)h+=' · متوقف';
 else if(!x||!x.takes)h+=' · العبوة دي من غير غطاء';
 else if(x.miss)h+=' · ناقص صندوق/باليت للعبوة «'+esc(p&&p[0]||'')+'» — اكتب العدد في أسعار العبوات (مش هنحسب رقم من غير بيانات)';
 else h+=' · صافي الباليت <span class="num">'+f(x.palNet,0)+'</span> كجم = <span class="num">'+f(x.perTon)+'</span> ج/طن';
 live.innerHTML=h}
function coverRowHtml(){if(typeof coverState!=='function')return '';
 const st=coverState(S),p=S.pk&&S.pk[S.pkg],x=typeof coverPerTon==='function'?coverPerTon(S,p):null;
 const miss=x&&x.miss,add=x&&x.perTon||0;
 let live='= <span class="num">'+f(st.perPal)+'</span> ج/باليت';
 if(!st.on)live+=' · متوقف';
 else if(!x||!x.takes)live+=' · العبوة دي من غير غطاء';
 else if(miss)live+=' · ناقص صندوق/باليت للعبوة «'+esc(p&&p[0]||'')+'» — اكتب العدد في أسعار العبوات (مش هنحسب رقم من غير بيانات)';
 else live+=' · صافي الباليت <span class="num">'+f(x.palNet,0)+'</span> كجم = <span class="num">'+f(add)+'</span> ج/طن';
 return '<div class="coverrow" id="coverRow"><div class="coverh">غطاء باليت <small>على الباليت النهائي، لكل العبوات ما عدا المقفول 7 و14 و15 ك (العلم قابل للتعديل)</small></div><div class="coverin"><label>سعر القطعة ج<input class="v" inputmode="decimal" data-cover="price" value="'+esc(st.price)+'" dir="ltr"></label><label>عدد / باليت<input class="v" inputmode="decimal" data-cover="n" value="'+esc(st.n)+'" dir="ltr"></label></div><div class="coverlive">'+live+'</div></div>'}
function renderTables(){
 $('#pkt').innerHTML='<div class="trow th pk5"><span>العبوة</span><span>السعر ج</span><span>الصافي كجم</span><span>صندوق/باليت</span><span>غطاء</span></div>'+S.pk.map((p,i)=>'<div class="trow pk5">'+cell('pk:'+i+':0',p[0])+cell('pk:'+i+':1',p[1],'v')+cell('pk:'+i+':2',p[2],'v')+cell('pk:'+i+':3',p[3]||'','v')+'<label class="covchk"><input type="checkbox" data-coverpk="'+i+'"'+(typeof coverTakes==='function'&&coverTakes(S,p)?' checked':'')+' aria-label="غطاء باليت">غطاء</label></div>').join('');
 $('#supt').innerHTML=S.sup.map((p,i)=>'<div class="sup">'+cell('sup:'+i+':0',p[0])+cell('sup:'+i+':1',p[1],'v')+'</div>').join('')+coverRowHtml()+'<div class="suptot"><span>إجمالي المستلزمات</span><span class="num" id="supTot"></span></div>';
 $('#vart').innerHTML=S.var.map((p,i)=>'<div class="sup">'+cell('var:'+i+':0',p[0])+cell('var:'+i+':1',p[1],'v')+'<button class="x" data-dv="'+i+'" aria-label="حذف">×</button></div>').join('');
 Object.keys(ERR).filter(k=>!k.startsWith('k:')).forEach(k=>{const el=document.querySelector('[data-t="'+k+'"]');if(el)markBad(el,k)})}
function mixIdx(){const m=typeof mixList==='function'?mixList(S):null;return m?m.map(x=>x.i):(S.pkg!=null?[S.pkg]:[])}
function isMix(){return !!(typeof mixList==='function'&&mixList(S))}
function renderChips(){
 $('#vars').innerHTML=S.var.map((v,i)=>'<button class="chip'+(v[0]===S.variety?' on':'')+'" data-v="'+i+'">'+esc(v[0])+'</button>').join('')+'<button class="chip add" id="addVar">+ صنف جديد</button>';
 const on=mixIdx();
 $('#pkgs').innerHTML=S.pk.map((p,i)=>'<button class="chip sm'+(on.indexOf(i)>=0?' on':'')+'" data-p="'+i+'">'+esc(p[0])+'</button>').join('')+'<button class="chip add sm" id="addPk">+ عبوة جديدة</button>';
 renderMix()}
/* v2.9.4: الوزن الصافي للكرتونة (S.pk[i][2]) ظاهر وقابل للتعديل في منطقة التعبية نفسها (نفس الخانة بتاعت جدول أسعار العبوات). */
function wShown(i){const k='pk:'+i+':2';return k in DR?DR[k]:((S.pk[i]||[])[2]??'')}
function wField(i){const k='pk:'+i+':2';return '<label>كجم/كرتونة (صافي)<input class="v'+(ERR[k]?' bad':'')+'" inputmode="decimal" data-mixkg="'+i+'" placeholder="كجم" value="'+esc(wShown(i))+'"></label>'+(ERR[k]?'<div class="emsg" data-for="'+k+'">'+esc(ERR[k])+'</div>':'')}
function renderMix(){let host=$('#mix');if(!host){host=document.createElement('section');host.id='mix';host.className='card mixcard';const pkgs=$('#pkgs');if(pkgs&&pkgs.parentNode)pkgs.parentNode.insertBefore(host,pkgs.nextSibling);else return}
 const selected=mixIdx(),mixOn=isMix();
 const others=S.pk.map((p,i)=>({i,p})).filter(x=>selected.indexOf(x.i)<0);
 let h='<div class="mixbar"><span class="mixhint">'+(mixOn?'خلطة عبوات لنفس الصنف — الحصّة بعدد باليتات الحاوية':'عبوة واحدة. تقدر تضيف عبوة كمان لنفس الصنف في الحاوية.')+'</span>';
 if(others.length)h+='<button class="btn ghost" id="bMixAdd" type="button">+ عبوة كمان في نفس الحاوية</button>';
 h+='</div>';
 if($('#mixPick')){}
 if(mixOn){const r=CALC(S),u=S.usd,rows=(r.mix&&r.mix.rows)||[];
  h+='<div class="mixt"><div class="mixh"><span>العبوة</span><span>باليت</span><span>كرتون/باليت</span><span>صافي</span><span>%</span></div>';
  rows.forEach(x=>{const p=S.pk[x.i]||[],cpp=+p[3]>0?p[3]:'',need=+x.pal>0&&!(+p[3]>0);
   h+='<div class="mixr"><div class="mixn">'+esc(x.name)+'</div><div class="mixf">';
   h+='<label>باليتات<input class="v" inputmode="decimal" data-mixpal="'+x.i+'" value="'+esc(x.pal||'')+'"></label>';
   h+='<label>كرتون/باليت<input class="v'+(need?' bad need':'')+'" inputmode="decimal" data-mixbpp="'+x.i+'" placeholder="مطلوب" value="'+esc(cpp)+'"></label>'+(need?'<div class="emsg need">اكتب كرتون/باليت — من غيره الباليتات مش محسوبة</div>':'');
   h+=wField(x.i);
   h+='</div><div class="mixq"><span class="mixqty"><span class="ltr">'+f(x.net/1000,2)+'</span> طن</span><span class="mixqty"><span class="ltr">'+f(x.pct,1)+'</span>%</span></div><button class="x" data-mixdel="'+x.i+'" aria-label="شيل من الخلطة">×</button></div>'});
  h+='<div class="mixsum">'+mixSumTxt(r)+'</div></div>'}
 else if(S.pk[S.pkg]){const i=S.pkg,p=S.pk[i],cpp=+p[3]>0?p[3]:'';
  const need=!(+p[3]>0),pk1=('pal1' in DR)?DR.pal1:(S.pal1==null?21:S.pal1);
  h+='<div class="mixr one"><div class="mixn">'+esc(p[0])+'</div><div class="mixf"><label>باليتات في الحاوية<input class="v'+(ERR.pal1?' bad':'')+'" inputmode="decimal" data-pal1="1" value="'+esc(pk1)+'"></label>'+wField(i)+'<label>كرتون/باليت<input class="v'+(need?' bad need':'')+'" inputmode="decimal" data-mixbpp="'+i+'" placeholder="مطلوب" value="'+esc(cpp)+'"></label>'+(need?'<div class="emsg need">اكتب كرتون/باليت — صافي الحاوية بيتحسب منه</div>':'')+'</div></div><div class="mixsum">'+mixSumTxt(null)+'</div>'}
 host.innerHTML=h;
 const pick=$('#mixPick');if(pick)pick.hidden=true}
function mixSumTxt(r){const ni=syncNet();if(!ni)return '';return 'صافي الحاوية (تلقائي) '+N(f(ni.net/1000,2))+' طن = '+N(f(ni.pal,0))+' باليت × كرتون/باليت × كجم/كرتونة'+(ni.miss.length?' <em>ناقص كرتون/باليت أو وزن</em>':'')+(nCnt()>1?' · × '+N(nCnt())+' حاوية = '+N(f(ni.net*nCnt()/1000,2))+' طن':'')}
function errList(all){const L=[];Object.keys(ERR).forEach(k=>{if(!all&&k==='date')return;const a=k.split(':');let nm;
  if(k==='date')nm='تاريخ الحساب';else if(a[0]=='k')nm=RULES[a[1]][0];else if(a[0]=='pk')nm=(a[2]=='1'?'سعر ':a[2]=='3'?'صناديق الباليت لـ ':'وزن ')+'«'+(S.pk[a[1]]||[''])[0]+'»';else if(a[0]=='sup')nm='بند «'+(S.sup[a[1]]||[''])[0]+'»';else if(a[0]=='sm')nm={p:'نسبة السوبرماركت من الفرزة',price:'سعر بيع السوبرماركت',oth:'مصاريف تانية للصندوق'}[a[1]]||'السوبرماركت';else if(a[0]=='smb'){const b=(SMON()?smState(S).bx[a[1]]:null)||[''];nm=(a[2]=='1'?'سعر ':a[2]=='2'?'صافي فاكهة ':'وزن ')+'«'+b[0]+'»'}else if(a[0]=='disc')nm={val:'قيمة الخصم',qty:'كمية الخصم',n:'عدد حاويات الخصم'}[a[1]]||'خصم الخام';else if(a[0]=='cover')nm='غطاء الباليت';else if(a[0]=='mixpal'||a[0]=='mixnet')nm='باليتات «'+((S.pk[a[1]]||[''])[0])+'» في الخلطة';else if(a[0]=='pal1')nm='باليتات «'+((S.pk[S.pkg]||[''])[0])+'» في الحاوية';else if(a[0]=='mixbpp')nm='كرتون/باليت لـ «'+((S.pk[a[1]]||[''])[0])+'»';else nm='غسيل «'+(S.var[a[1]]||[''])[0]+'»';
  L.push(nm+': '+ERR[k])});netMissList().forEach(x=>L.push(x));if(SMON()){const x=smOf(S);if(x.over)L.push('توزيع الخام: الفرزة '+f(S.cull*100,1)+'% + السوبرماركت '+f(x.share*100,1)+'% لازم أقل من 100% (وإلا مفيش تصدير)')}return L}

/* ---------- العرض المباشر ---------- */
function coverAmt(r){return (r&&r.cover&&+r.cover.used)||0}
function groups(r){const G=[[r.smC!=null?'الخام (شامل الهالك والفرزة والسوبرماركت)':'الخام (شامل الهالك والفرزة)',r.rawT],['العبوة',r.pkgC],['مستلزمات الإنتاج',(r.supT||0)+coverAmt(r)],['تكلفة المحطة (غسيل)',r.wash]];return G}   /* v2.9.10 (أمير t60u: «غطاء الباليت دخله في التقرير ضمن مستلزمات الانتاج مش لوحده»): الغطاء جوه مستلزمات الإنتاج في المجمل (الشاشة والتقرير)، والتفاصيل زي ما هي. الحساب نفسه ما اتغيرش */
function rows(r){const L=[['g','1) الخام'],['شراء الخام (1 طن)',r.buy],['تكلفة الهالك (فقد الوزن)',r.lossC],['تكلفة الفرزة (فرق السعر)',r.cullC],...(r.smC!=null?[['محلي سوبرماركت'+(r.sm.m.sizes?' مقاسات '+r.sm.m.sizes:'')+' (خامه − صافي بيعه)',r.smC]]:[]),['s','إجمالي الخام',r.rawT],['g','2) العبوة'],[r.pkgName+' (شاملة هالك العبوات)',r.pkgC],['s','إجمالي العبوة',r.pkgC],['g','3) مستلزمات الإنتاج'],...S.sup.map(x=>[x[0],+x[1]||0]),...(coverAmt(r)>0?[['غطاء باليت ('+f(r.cover.price)+' ج × '+f(r.cover.n,0)+' = '+f(r.cover.perPal)+' ج/باليت'+(r.mix?' · متوسط الخلطة':(r.cover.sel&&r.cover.sel.palNet?(' · صافي '+f(r.cover.sel.palNet,0)+' كجم'):''))+')',coverAmt(r)]]:[]),['s','إجمالي المستلزمات',(r.supT||0)+coverAmt(r)],['g','4) تكلفة المحطة'],['غسيل '+S.variety,r.wash],['s','إجمالي المحطة',r.wash]];if(r.disc&&r.disc.on)L.push(['g','5) خصم الخام'],['خصم الخام'+(typeof discLabel==='function'?' — '+discLabel(r.disc,S.raw):''),-r.disc.perTon],['s','إجمالي بعد الخصم',r.ton]);return L}
function renderLive(){if(typeof renderCostCodeBar==='function')renderCostCodeBar();syncNet();const E=errList(),bad=E.length>0;document.body.classList.toggle('invalid',bad);
 $('#net').innerHTML=N(f(S.net/1000,2))+' طن/حاوية'+(nCnt()>1?' × '+N(nCnt())+' حاوية':'')+' · الدولار '+N(f(S.usd));{const na=$('#netAuto');if(na)na.innerHTML=netAutoTxt()}
 const nv=$('#notice');const vOk=S.var.some(v=>v[0]===S.variety);nv.hidden=vOk;if(!vOk)nv.innerHTML='الصنف «'+esc(S.variety)+'» مش موجود في جدول الغسيل، فالغسيل محسوب صفر. اختار صنف من فوق.';
 if(bad){$('#sum').innerHTML='<div class="lbl">تكلفة الطن الصافي ظهر الحاوية</div><div class="big"><span class="egp num">—</span></div><div class="err"><b>مفيش حساب لحد ما تصحح الخانات المعلّمة:</b><ul>'+E.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul></div>';
  ['#mojmal','#cmp','#detail'].forEach(s=>$(s).innerHTML='<h2>'+{'#mojmal':'المجمل','#cmp':'مقارنة العبوات','#detail':'التفاصيل'}[s]+'</h2><div class="hint">هيظهر بعد تصحيح المدخلات.</div>');const st=$('#supTot');if(st)st.textContent='—';const so=$('#smOut');if(so){const sx=SMON()?smOf(S):null;if(sx&&sx.over)renderSMOut({sm:sx});else so.innerHTML='<div class="hint">هيظهر بعد تصحيح المدخلات.</div>'}return}
 const r=CALC(S),u=S.usd,T=S.net/1000;window.__r=r;renderSMOut(r);if(typeof paintDiscLive==='function')paintDiscLive(r);if(typeof paintCoverLive==='function')paintCoverLive(r);
 const mix=r.mix&&r.mix.rows;
 const lbl='تكلفة الطن الصافي ظهر الحاوية — '+esc(S.variety)+' · '+(mix?'خلطة: '+esc(mix.map(x=>x.name+' ('+f(x.pct,0)+'%)').join(' + ')):esc(r.pkgName));
 let kpis='<div class="kpi"><span>الكيلو</span><b class="num">'+f(r.kg)+' ج</b><em class="num">$'+f(r.kg/u,3)+'</em></div>';
 if(!mix)kpis+='<div class="kpi"><span>العبوة معبأة ('+f(r.pkgW,1)+' ك)</span><b class="num">'+f(r.perPkg)+' ج</b><em class="num">$'+f(r.perPkg/u,3)+'</em></div>';
 kpis+='<div class="kpi"><span>الحاوية ('+f(T,2)+' طن)</span><b class="num">'+f(r.cont)+' ج</b><em class="num">$'+f(r.cont/u)+'</em></div>';
 if(nCnt()>1)kpis+='<div class="kpi"><span>الشحنة ('+nCnt()+' حاوية · '+f(T*nCnt(),2)+' طن)</span><b class="num">'+f(r.cont*nCnt())+' ج</b><em class="num">$'+f(r.cont*nCnt()/u)+'</em></div>';
 if(!mix)kpis+='<div class="kpi"><span>الكرتونة بالريال أرض المحطة</span><b class="num">'+f(r.perPkg/u*S.sar)+' ريال</b><em class="num">'+f(r.ton/u*S.sar)+' ريال / طن</em></div>';
 else kpis+='<div class="kpi"><span>المتوسط المرجّح بالريال / طن</span><b class="num">'+f(r.ton/u*S.sar)+' ريال</b><em>حسب حصص الباليت</em></div>';
 let packRows='';
 if(mix)packRows='<div class="mixcosts"><div class="mixcosts-h">تكلفة كل عبوة في الخلطة <small>ج / طن صافي</small></div>'+mix.map(x=>'<div class="mixc"><b>'+esc(x.name)+'</b><span>'+f(x.pct,1)+'% · '+f(x.net/1000,2)+' طن'+(x.pal?' · '+f(x.pal,0)+' باليت':'')+'</span><strong class="num">'+f(x.ton)+' ج</strong><em class="num">$'+f(x.ton/u)+'</em></div>').join('')+'<div class="mixc tot"><b>الإجمالي المرجّح</b><span>للحاوية كلها</span><strong class="num">'+f(r.ton)+' ج</strong><em class="num">$'+f(r.ton/u)+'</em></div></div>';
 $('#sum').innerHTML='<div class="lbl">'+lbl+'</div><div class="big"><span class="egp num">'+f(r.ton)+'<i>ج</i></span><span class="usd num">$'+f(r.ton/u)+'</span></div>'+'<div class="bankline" id="bankLine">'+esc(bankLine(r))+'</div>'+(r.disc&&r.disc.on?'<div class="discbefore">قبل الخصم '+f(r.ton0)+' ج · الخصم '+f(r.disc.perTon)+' ج/طن · الحاوية −'+f(r.disc.perC)+' ج</div>':'')+
  '<div class="kpis">'+kpis+'</div>'+packRows;
 const G=groups(r);
 $('#mojmal').innerHTML='<h2>المجمل <small>ج / طن صافي</small></h2><div class="bar">'+G.map(g=>'<i style="width:'+((r.ton0||r.ton)?g[1]/(r.ton0||r.ton)*100:0)+'%"></i>').join('')+'</div><div class="bk"><table>'+
  G.map((g,i)=>'<tr><td><span class="sw s'+i+'"></span>'+g[0]+'</td><td class="v">'+f(g[1])+'</td><td class="v">'+P((r.ton0||r.ton)?g[1]/(r.ton0||r.ton)*100:0)+'</td></tr>').join('')+
  (r.disc&&r.disc.on?('<tr><td>الإجمالي قبل الخصم</td><td class="v">'+f(r.ton0)+'</td><td class="v">$'+f(r.ton0/u)+'</td></tr><tr><td>خصم الخام</td><td class="v">−'+f(r.disc.perTon)+'</td><td class="v">−$'+f(r.disc.perTon/u)+'</td></tr><tr class="t"><td>الإجمالي بعد الخصم</td><td class="v">'+f(r.ton)+'</td><td class="v">$'+f(r.ton/u)+'</td></tr>'):('<tr class="t"><td>الإجمالي</td><td class="v">'+f(r.ton)+'</td><td class="v">$'+f(r.ton/u)+'</td></tr>'))+'</table></div>';
 $('#cmp').innerHTML='<h2>مقارنة العبوات <small>تكلفة الطن الصافي</small></h2><div class="bk"><table><tr class="h"><td>العبوة</td><td class="vh">ج / طن</td><td class="vh">$ / طن</td><td class="vh">الفرق $</td></tr>'+
  r.cmp.map((x,i)=>'<tr'+((mix?mix.some(m=>m.name===x.n):x.n==r.pkgName)?' class="sel"':'')+'><td>'+esc(x.n)+'</td><td class="v">'+f(x.v)+'</td><td class="v">'+f(x.v/u)+'</td><td class="v">'+(x.d<1e-9?'الأرخص':'+'+f(x.d))+'</td></tr>').join('')+'</table></div>';
 let b='<h2>التفاصيل <small>لكل طن صافي</small></h2><div class="bk"><table><tr class="h"><td>البند</td><td class="vh">ج / طن</td><td class="vh">$ / طن</td><td class="vh">%</td></tr>';
 rows(r).forEach(x=>{if(x[0]=='g')b+='<tr class="g"><td colspan="4">'+esc(x[1])+'</td></tr>';else{const s=x[0]=='s',n=s?x[1]:x[0],v=s?x[2]:x[1];b+='<tr'+(s?' class="s"':'')+'><td>'+esc(n)+'</td><td class="v">'+f(v)+'</td><td class="v">'+f(v/u)+'</td><td class="v">'+P(v/(r.ton0||r.ton)*100)+'</td></tr>'}});
 b+='<tr class="t"><td>إجمالي تكلفة الطن الصافي</td><td class="v">'+f(r.ton)+'</td><td class="v">'+f(r.ton/u)+'</td><td class="v">100%</td></tr></table>'+
  '<div class="hint">الخام المطلوب للحاوية '+N(f(r.rawNeed))+' كجم · هالك '+N(f(r.lossKg))+' كجم · فرزة '+N(f(r.cullKg))+' كجم'+(r.smC!=null?' · سوبرماركت '+N(f(r.smKg))+' كجم ≈ '+N(f(Math.ceil(r.smBoxes-1e-9),0))+' صندوق':'')+' · عبوات معبأة '+N(f(r.packed,0))+' · مشتراة '+N(f(r.bought,0))+'</div></div>';
 $('#detail').innerHTML=b;const st=$('#supTot');if(st)st.textContent=f((r.supT||0)+coverAmt(r))+' ج';
 refreshMixNums(r);renderDecBlend(r)}
function refreshMixNums(r){const host=$('#mix');if(!host||!r||!r.mix)return;
 host.querySelectorAll('.mixr').forEach(row=>{const inp=row.querySelector('[data-mixpal],[data-mixnet]');if(!inp)return;const i=+(inp.dataset.mixpal||inp.dataset.mixnet);const x=r.mix.rows.find(z=>z.i===i);if(!x)return;
  const q=row.querySelector('.mixq');if(q)q.innerHTML='<span class="mixqty"><span class="ltr">'+f(x.net/1000,2)+'</span> طن</span><span class="mixqty"><span class="ltr">'+f(x.pct,1)+'</span>%</span>'});
 const s=host.querySelector('.mixsum');if(s)s.innerHTML=mixSumTxt(r)}
function renderDecBlend(r){const n=$('#decBlend');if(n)n.remove();  /* v2.8.1: صندوق القرار اتشال من صفحة التكاليف — التكلفة المرجّحة ظاهرة في #sum */}
function renderAll(){renderChips();renderInputs();renderTables();renderSM();renderDisc();renderLive();renderCostCodeBar();showSaved();$('#ver').textContent='· v'+VER}

/* ---------- محلي سوبرماركت (v2.2.0) — فرزة مقاسات 100-113: مخرج لوحده من الخام، في صندوق بلاستيك، بسعر شامل وزن الصندوق ---------- */
const SMB=v=>v==='box'?'ج / صندوق':'ج / كجم قائم';
const BD=x=>'<bdi dir="ltr">'+x+'</bdi>';
function smShown(k,v){const key='sm:'+k;return key in DR?DR[key]:v}
function renderSM(){const host=$('#smCard');if(!host)return;if(!SMON()){host.hidden=true;return}const m=smState(S);
 const fld=(k,lab,val,u,cls,hint)=>'<div class="f'+(cls||'')+'"><label>'+lab+'</label><div class="in'+(ERR['sm:'+k]?' bad':'')+'"><input '+(k==='sizes'?'class="txt" ':'inputmode="decimal" ')+'data-sm="'+k+'" value="'+esc(smShown(k,val))+'">'+(u?'<span class="u">'+u+'</span>':'')+'</div>'+(ERR['sm:'+k]?'<div class="emsg" data-for="sm:'+k+'">'+esc(ERR['sm:'+k])+'</div>':'')+(hint?'<div class="hint">'+hint+'</div>':'')+'</div>';
 let h='<h2>محلي سوبرماركت <small>فرزة مقاسات صغيرة في صندوق</small></h2><div class="grid">'+
  fld('p','نسبة السوبرماركت',+(m.p*100).toFixed(4),'%','','من الفاكهة بعد الهالك — زي الفرزة · صفر = مقفول')+fld('sizes','المقاسات',m.sizes,'','','للعرض في التقرير')+
  '<div class="f full"><label>نوع الصندوق</label><div class="in"><select class="smsel" data-sm="box">'+m.bx.map((b,i)=>'<option value="'+i+'"'+(i===m.box?' selected':'')+'>'+esc(b[0])+'</option>').join('')+'</select></div></div>'+
  fld('price','سعر البيع للسوبرماركت (شامل الصندوق)',m.price,'<select class="smu" data-sm="basis" aria-label="وحدة السعر"><option value="kg"'+(m.basis!=='box'?' selected':'')+'>ج / كجم قائم</option><option value="box"'+(m.basis==='box'?' selected':'')+'>ج / صندوق</option></select>',' full',m.basis==='box'?'سعر الصندوق كله بالفاكهة':'الكيلو القائم = فاكهة + وزن الصندوق الفاضي')+
  fld('oth','مصاريف تانية للصندوق',m.oth,'ج / صندوق',' full','نقل للسوبرماركت أو تعبئة أو ستيكر — لو مفيش سيبها صفر')+'</div>'+
  '<div id="smOut" class="smout"></div>'+
  '<h3 class="smh">أنواع الصناديق</h3><div class="trow sm4 th"><span>السعر ج</span><span>صافي فاكهة كجم</span><span>وزن الصندوق كجم</span><span></span></div>'+
  m.bx.map((b,i)=>'<div class="smrow"><input class="nm'+(ERR['smb:'+i+':0']?' bad':'')+'" data-smb="'+i+':0" value="'+esc('smb:'+i+':0' in DR?DR['smb:'+i+':0']:b[0])+'"><div class="trow sm4">'+[1,2,3].map(j=>{const k='smb:'+i+':'+j;return '<input class="v'+(ERR[k]?' bad':'')+'" inputmode="decimal" data-smb="'+i+':'+j+'" value="'+esc(k in DR?DR[k]:b[j])+'">'}).join('')+'<button class="x" data-smd="'+i+'" aria-label="حذف"'+(m.bx.length<2?' disabled':'')+'>×</button></div></div>').join('')+
  '<button class="btn ghost wide" id="smAdd">+ نوع صندوق</button>';
 host.hidden=false;host.innerHTML=h;Object.keys(ERR).filter(k=>k.startsWith('smb:')).forEach(k=>{const el=host.querySelector('[data-smb="'+k.slice(4)+'"]');if(el)markBad(el,k)});
 if(window.__r)renderSMOut(window.__r)}
function smSplit(x){const P=v=>BD(f(v*100,1)+'%');return '<div class="smsplit"><span>توزيع الخام:</span> تصدير '+P(x.split.exp)+' · فرزة '+P(x.split.cull)+' · سوبرماركت '+P(x.split.sm)+' · هالك '+P(x.split.loss)+' = '+BD('100%')+'</div>'}
function renderSMOut(r){const o=$('#smOut');if(!o||!SMON())return;const x=r.sm||smOf(S),T=S.net/1000;
 if(x.over){o.innerHTML='<div class="emsg">الفرزة '+BD(f(S.cull*100,1)+'%')+' + السوبرماركت '+BD(f(x.share*100,1)+'%')+' لازم أقل من 100% — وإلا مفيش تصدير.</div>';return}
 if(!x.on){o.innerHTML='<div class="hint">مقفول — النسبة صفر: الخام بيتوزع تصدير وفرزة وهالك بس. اكتب النسبة عشان تشغّله.</div>';return}
 const low=x.perKg!=null&&x.perKg<+S.cullP;
 o.innerHTML=smSplit(x)+'<div class="smk"><span>صافي كيلو السوبرماركت بعد الصندوق</span><b>'+BD(f(x.perKg))+' ج / كجم</b><em>الفرزة '+BD(f(S.cullP))+' ج · الخام '+BD(f(S.raw))+' ج</em></div>'+
  '<table class="smt"><tr><td>كمية السوبرماركت للحاوية</td><td class="sv">'+BD(f(r.smKg))+' كجم</td></tr><tr><td>عدد الصناديق «'+esc(x.name)+'»</td><td class="sv">'+BD(f(r.smBoxes,1))+'</td></tr>'+
  '<tr><td>الوزن القائم (فاكهة + صندوق '+BD(f(x.tare,2))+' كجم)</td><td class="sv">'+BD(f(r.smGross))+' كجم</td></tr><tr><td>إيراد السوبرماركت</td><td class="sv">'+BD(f(r.smRev))+' ج</td></tr>'+
  '<tr><td>الصناديق والمصاريف</td><td class="sv">'+BD('−'+f(r.smBoxC))+' ج</td></tr><tr class="s"><td>صافي بيع السوبرماركت</td><td class="sv">'+BD(f(r.smNet))+' ج</td></tr>'+
  '<tr><td>تكلفة السوبرماركت في الطن <small>خامه − صافي بيعه</small></td><td class="sv">'+BD(f(r.smC))+' ج / طن</td></tr>'+
  '<tr><td>الفرق عن بيعه فرزة</td><td class="sv">'+BD((x.gain>=0?'+':'−')+f(Math.abs(x.gain)))+' ج / طن <small>'+(x.gain>=0?'السوبرماركت أحسن':'الفرزة أحسن')+'</small></td></tr></table>'+
  (low?'<div class="emsg">صافي الكيلو بعد الصندوق أقل من سعر الفرزة — بيعه فرزة أحسن.</div>':'')}
function smRep(r,T){if(r.smC==null)return '';const x=r.sm;const L=v=>'<span class="ltr">'+v+'</span>';
 return '<h3>محلي سوبرماركت'+(x.m.sizes?' — مقاسات '+esc(x.m.sizes):'')+'</h3><table class="rt q"><tbody>'+
  '<tr><td>النسبة من الفاكهة بعد الهالك</td><td class="q2">'+L(f(x.share*100,1)+'%')+'</td><td>توزيع الخام</td><td class="q2">تصدير '+L(f(x.split.exp*100,1)+'%')+' · فرزة '+L(f(x.split.cull*100,1)+'%')+' · سوبرماركت '+L(f(x.split.sm*100,1)+'%')+' · هالك '+L(f(x.split.loss*100,1)+'%')+'</td></tr>'+
  '<tr><td>الكمية</td><td class="q2">'+L(f(r.smKg))+' كجم</td><td>الصندوق</td><td class="q2">'+esc(x.name)+' — '+L(f(x.cost))+' ج</td></tr>'+
  '<tr><td>عدد الصناديق</td><td class="q2">'+L(f(r.smBoxes,1))+'</td><td>صافي / وزن الصندوق</td><td class="q2">'+L(f(x.net,1))+' / '+L(f(x.tare,2))+' كجم</td></tr>'+
  '<tr><td>الوزن القائم</td><td class="q2">'+L(f(r.smGross))+' كجم</td><td>سعر البيع</td><td class="q2">'+L(f(x.price))+' '+SMB(x.basis)+'</td></tr>'+
  '<tr><td>إيراد السوبرماركت</td><td class="q2">'+L(f(r.smRev))+' ج</td><td>الصناديق والمصاريف</td><td class="q2">'+L(f(r.smBoxC))+' ج</td></tr>'+
  '<tr><td>صافي بيع السوبرماركت</td><td class="q2">'+L(f(r.smNet))+' ج — '+L(f(x.perKg))+' ج/كجم</td><td>تكلفته في الطن</td><td class="q2">'+L(f(r.smC))+' ج/طن</td></tr>'+
  '<tr><td>مقارنة ببيعه فرزة</td><td class="q2" colspan="3">'+L((x.gain>=0?'+':'−')+f(Math.abs(x.gain)))+' ج/طن — '+L((x.gain>=0?'+':'−')+f(Math.abs(x.gain*T)))+' ج/حاوية '+(x.gain>=0?'لصالح السوبرماركت':'لصالح الفرزة')+'</td></tr></tbody></table>'}
function smSet(fn){if(!SMON())return;const m=smState(S);fn(m);S.sm=m}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!SMON())return;
 if(t.dataset.sm&&t.tagName==='INPUT'){const k=t.dataset.sm,key='sm:'+k;
  if(k==='sizes'){smSet(m=>m.sizes=t.value);save();renderLive();return}
  let msg=checkVal(t.value,'ge0');if(!msg&&k==='p'&&parseNum(t.value)>100)msg='لازم تكون من 0 لـ 100';
  setErr(key,msg,t.value);if(!msg)smSet(m=>m[k]=toStore(t.value,k==='p'));markBad(t,key);save();renderLive();return}
 if(t.dataset.smb){const [i,j]=t.dataset.smb.split(':').map(Number),key='smb:'+i+':'+j;
  if(j===0){smSet(m=>{if(m.bx[i])m.bx[i][0]=t.value});save();renderLive();return}
  const msg=checkVal(t.value,j===2?'gt0':'ge0',true);setErr(key,msg,t.value);if(!msg)smSet(m=>{if(m.bx[i])m.bx[i][j]=toStore(t.value)});markBad(t,key);save();renderLive()}});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!SMON())return;
 if(t.dataset.sm==='box'){smSet(m=>m.box=+t.value);save();renderLive();return}
 if(t.dataset.sm==='basis'){smSet(m=>m.basis=t.value==='box'?'box':'kg');save();renderSM();renderLive();return}
 if(t.dataset.smb&&t.dataset.smb.endsWith(':0')){renderSM();return}
 const key=t.dataset.sm?'sm:'+t.dataset.sm:t.dataset.smb?'smb:'+t.dataset.smb:null;if(!key||t.dataset.sm==='sizes'||ERR[key]||String(t.value).trim()==='')return;const x=parseNum(t.value);if(isFinite(x)&&String(x)!==t.value.trim())t.value=String(x)});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!SMON())return;
 if(t.id==='smAdd'){smSet(m=>m.bx.push(['صندوق جديد',0,15,1]));save();renderSM();renderLive()}
 else if(t.dataset.smd!=null){const i=+t.dataset.smd,m0=smState(S);if(m0.bx.length<2)return;if(!confirm('حذف «'+m0.bx[i][0]+'» من أنواع الصناديق؟'))return;
  smSet(m=>{m.bx.splice(i,1);if(m.box===i)m.box=0;else if(m.box>i)m.box--});Object.keys(ERR).filter(k=>k.startsWith('smb:')).forEach(k=>{delete ERR[k];delete DR[k]});save();renderSM();renderLive()}});

/* ---------- الأحداث ---------- */
function setErr(key,msg,raw){if(msg){ERR[key]=msg;DR[key]=raw}else{delete ERR[key];delete DR[key]}}
function markBad(el,key){const isK=!!(el.dataset.k||el.dataset.date||el.dataset.sm),box=isK?el.parentNode:el,anchor=isK?box:el.parentNode,scope=isK?box.parentNode:anchor.parentNode;
 box.classList.toggle('bad',!!ERR[key]);scope.querySelectorAll('.emsg[data-for="'+key+'"]').forEach(m=>m.remove());
 if(ERR[key]){const m=document.createElement('div');m.className='emsg';m.dataset.for=key;m.textContent=ERR[key];anchor.insertAdjacentElement('afterend',m)}}
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.date){const raw=t.value,iso=parseDateInput(raw);if(!String(raw).trim())setErr('date','فاضي — اكتب التاريخ يوم/شهر/سنة',raw);else if(!iso)setErr('date','اكتبه يوم/شهر/سنة ميلادي، زي 11/11/2026',raw);else{setErr('date','');S.date=iso}markBad(t,'date');save();return}
 if(t.dataset.cover){if(!S.cover||typeof S.cover!=='object')S.cover={price:typeof COVER_DEF!=='undefined'?COVER_DEF.price:42,n:typeof COVER_DEF!=='undefined'?COVER_DEF.n:2};
  const k=t.dataset.cover,msg=checkVal(t.value,'ge0',true);setErr('cover:'+k,msg,t.value);if(!msg)S.cover[k]=t.value.trim()===''?0:toStore(t.value);
  markBad(t,'cover:'+k);save();renderLive();return}
 if(t.dataset.disc){applyDiscField(t,false);save();paintDiscHint();renderLive();return}
 if(t.dataset.pal1){const msg=checkVal(t.value,'gt0');setErr('pal1',msg,t.value);if(!msg)S.pal1=toStore(t.value);markBad(t,'pal1');save();renderLive();return}
 if(t.dataset.k){const k=t.dataset.k,key='k:'+k;let msg=checkVal(t.value,RULES[k][1]);if(!msg&&k==='nC'&&!Number.isInteger(parseNum(t.value)))msg='اكتب عدد حاويات صحيح (1، 2، 3…)';setErr(key,msg,t.value);if(!msg)S[k]=toStore(t.value,PCT[k]);markBad(t,key);save();renderLive();return}
 if(t.dataset.mixpal!=null||t.dataset.mixnet!=null){const i=+(t.dataset.mixpal!=null?t.dataset.mixpal:t.dataset.mixnet);const key=t.dataset.mixpal!=null?'mixpal:'+i:'mixnet:'+i;
  const msg=checkVal(t.value,'ge0',true);setErr(key,msg,t.value);if(!msg && Array.isArray(S.mix)){S.mix=S.mix.map(r=>{if(+r.i!==i)return r;const p=S.pk[i],pn=typeof palNetKg==='function'?palNetKg(p):0;
   if(t.dataset.mixpal!=null){const pal=toStore(t.value);return {i:i,pal:pal,net:pn>0?pal*pn:0}}
   const net=toStore(t.value)*1000;return {i:i,pal:+r.pal||0,net:net}});}markBad(t,key);save();renderLive();return}
 if(t.dataset.mixkg!=null){const i=+t.dataset.mixkg,key='pk:'+i+':2',msg=checkVal(t.value,'gt0',true);setErr(key,msg,t.value);
  if(!msg&&S.pk[i]){S.pk[i][2]=toStore(t.value);const tb=document.querySelector('input[data-t="'+key+'"]');if(tb&&tb!==t)tb.value=String(S.pk[i][2]);if(Array.isArray(S.mix))S.mix=S.mix.map(r=>{if(+r.i!==i)return r;const pn=typeof palNetKg==='function'?palNetKg(S.pk[i]):0,pal=+r.pal||0;return {i:i,pal:pal,net:pn>0&&pal>0?pal*pn:0}})}
  markBad(t,key);save();renderLive();return}
 if(t.dataset.mixbpp!=null){const i=+t.dataset.mixbpp,key='mixbpp:'+i,msg=checkVal(t.value,'gt0',true);setErr(key,msg,t.value);
  if(!msg&&S.pk[i]){S.pk[i][3]=toStore(t.value);if(Array.isArray(S.mix))S.mix=S.mix.map(r=>{if(+r.i!==i)return r;const pn=typeof palNetKg==='function'?palNetKg(S.pk[i]):0,pal=+r.pal||0;return {i:i,pal:pal,net:pn>0&&pal>0?pal*pn:0}})}
  markBad(t,key);save();renderLive();return}
 if(t.dataset.t){const [a,i,j]=t.dataset.t.split(':'),row=S[a][+i];if(!row)return;
  if(j=='0'){const old=row[0];row[0]=t.value;if(a=='var'&&S.variety==old)S.variety=t.value;if(a=='var'&&S.rawBy&&S.rawBy[old]!=null&&!S.var.some(v=>v[0]===old)){if(S.rawBy[t.value]==null)S.rawBy[t.value]=S.rawBy[old];delete S.rawBy[old]}if(a=='var'&&S.discBy&&S.discBy[old]!=null&&!S.var.some(v=>v[0]===old)){if(S.discBy[t.value]==null)S.discBy[t.value]=S.discBy[old];delete S.discBy[old]}if(a=='pk'&&S.coverBy&&S.coverBy[old]!=null&&!S.pk.some(v=>v[0]===old)){if(S.coverBy[t.value]==null)S.coverBy[t.value]=S.coverBy[old];delete S.coverBy[old]}save();renderLive();return}
  const rule=(a=='pk'&&j=='2')?'gt0':'ge0',msg=checkVal(t.value,rule,true);setErr(t.dataset.t,msg,t.value);if(!msg)row[+j]=toStore(t.value);if(a=='pk'&&j=='3'&&Array.isArray(S.mix)){S.mix=S.mix.map(r=>{if(+r.i!==+i)return r;const pn=typeof palNetKg==='function'?palNetKg(row):0;const pal=+r.pal||0;return {i:+i,pal:pal,net:pn>0?pal*pn:0}})}markBad(t,t.dataset.t);save();if(a=='pk'&&(j=='2'||j=='3'))renderChips();renderLive()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.disc){commitDiscField(t);save();paintDiscHint();renderLive();return}
 if(t.dataset.coverpk!=null){const i=+t.dataset.coverpk,p=S.pk[i];if(!p)return;if(!S.coverBy||typeof S.coverBy!=='object')S.coverBy={};S.coverBy[p[0]]=!!t.checked;save();renderLive();return}
 if(t.dataset.date){const iso=parseDateInput(t.value);if(iso){S.date=iso;t.value=D(iso);setErr('date','');markBad(t,'date');save()}return}
 if(t.dataset.t&&t.dataset.t.endsWith(':0')){renderChips();return}
 const key=t.dataset.k?'k:'+t.dataset.k:t.dataset.mixkg!=null?'pk:'+t.dataset.mixkg+':2':t.dataset.t;if(!key||ERR[key])return;if(String(t.value).trim()==='')return;const x=parseNum(t.value);if(isFinite(x)&&String(x)!==t.value.trim())t.value=String(x)});
function blocked(){const E=errList(true);if(!E.length)return false;alert('صحّح الخانات دي الأول:\n• '+E.join('\n• '));return true}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.disctyp){const d=discCur();d.typ=t.dataset.disctyp;{const raw=('disc:val' in DR)?DR['disc:val']:d.val,m=(String(raw==null?'':raw).trim()===''?'':checkVal(raw,'ge0',true))||discPctMsg(raw,d.typ);setErr('disc:val',m,String(raw==null?'':raw))}save();renderDisc();renderLive();return}
 if(t.dataset.v!=null){noteRaw();S.variety=S.var[+t.dataset.v][0];['disc:val','disc:qty','disc:n'].forEach(k=>{delete ERR[k];delete DR[k]});/* v2.9.5: خانات الخصم لكل صنف — غلط صنف ما يظهرش في صنف تاني */const rb=S.rawBy&&S.rawBy[S.variety];if(rb!=null&&isFinite(+rb)&&+rb!==S.raw){S.raw=+rb;delete ERR['k:raw'];delete DR['k:raw']}save();renderChips();renderInputs();renderDisc();renderLive()}
 else if(t.dataset.p!=null){/* v2.9.5: اختيار من متعدد فعلاً — الضغط على عبوة بيضيفها للحاوية (خلطة بالباليتات) أو بيشيلها لو معلّمة، وآخر عبوة ما تتشالش */
  const i=+t.dataset.p,cur=mixIdx().length>=2?mixIdx().slice():[S.pkg];
  if(cur.indexOf(i)>=0){if(cur.length<2)return;const left=cur.filter(x=>x!==i);if(left.length<2){S.mix=null;S.pkg=left[0]}else{S.mix=(S.mix||[]).filter(r=>+r.i!==i);S.pkg=left[0]}}
  else{cur.push(i);S.mix=defaultMix(S,cur);S.pkg=cur[0]}
  save();renderChips();renderLive()}
 else if(t.id=='bMixAdd'){const host=$('#mix');if(!host)return;const selected=mixIdx();const opts=S.pk.map((p,i)=>selected.indexOf(i)<0?'<button class="chip sm" type="button" data-mixadd="'+i+'">'+esc(p[0])+'</button>':'').join('');
  let box=$('#mixPick');if(!box){box=document.createElement('div');box.id='mixPick';box.className='mixpick';host.appendChild(box)}
  box.hidden=false;box.innerHTML='<div class="mixpick-h">اختار عبوة تتضاف للحاوية</div><div class="mixpick-l">'+opts+'</div>'}
 else if(t.dataset.mixadd!=null){const i=+t.dataset.mixadd,cur=mixIdx().slice();if(cur.indexOf(i)<0)cur.push(i);if(cur.indexOf(S.pkg)<0)cur.unshift(S.pkg);
  S.mix=typeof defaultMix==='function'?defaultMix(S,cur):cur.map(ix=>({i:ix,pal:0,net:S.net/cur.length}));S.pkg=cur[0];save();renderChips();renderLive()}
 else if(t.dataset.mixdel!=null){const i=+t.dataset.mixdel;let cur=mixIdx().filter(x=>x!==i);if(cur.length<2){S.mix=null;if(cur.length)S.pkg=cur[0];save();renderChips();renderLive();return}
  const keep=(S.mix||[]).filter(r=>+r.i!==i);S.mix=keep;S.pkg=cur[0];save();renderChips();renderLive()}
 else if(t.id=='addVar'||t.id=='bAddVar'){const nm=(prompt('اسم الصنف الجديد:','صنف جديد')||'').trim();if(!nm)return;if(S.var.some(v=>v[0]===nm)){alert('الصنف «'+nm+'» موجود — اختاره من فوق');return}S.var.push([nm,1800]);S.variety=nm;save();renderAll()}
 else if(t.id=='addPk'||t.id=='bAddPk'){const box=$('#pkAdd');if(box){box.hidden=false;const i=box.querySelector('[data-npk=\'n\']');if(i){i.focus();box.scrollIntoView({block:'center'})}}return}
 else if(t.id=='bPkCancel'){const box=$('#pkAdd');if(box){box.hidden=true;box.querySelectorAll('input').forEach(i=>i.value='')}return}
 else if(t.id=='bPkOk'){const box=$('#pkAdd');if(!box)return;const g=k=>(box.querySelector('[data-npk=\''+k+'\']')||{}).value||'';
  const nm=g('n').trim(),kg=parseNum(g('w')),pr=parseNum(g('p')),pal=parseNum(g('b'));
  if(!nm){alert('اكتب اسم العبوة');return}
  if(!(kg>0)){alert('الصافي لازم يكون أكبر من صفر');return}
  if(S.pk.some(x=>x[0]===nm)){alert('العبوة «'+nm+'» موجودة');return}
  if(g('p').trim()&&!(pr>=0)){alert('سعر العبوة مكتوب غلط');return}
  if(g('b').trim()&&!(pal>=0)){alert('عدد الصناديق في الباليت مكتوب غلط');return}
  S.pk.push([nm,g('p').trim()?pr:0,kg,g('b').trim()?pal:0]);S.pkg=S.pk.length-1;if(typeof ensureCostsCatalog==='function')ensureCostsCatalog(S);box.hidden=true;box.querySelectorAll('input').forEach(i=>i.value='');save();renderAll()}
 else if(t.dataset.dv!=null){const i=+t.dataset.dv,nm=S.var[i][0];if(!confirm('حذف صنف «'+nm+'» من جدول الغسيل؟'))return;S.var.splice(i,1);
  Object.keys(ERR).filter(k=>k.startsWith('var:')).forEach(k=>{delete ERR[k];delete DR[k]});if(S.variety==nm&&S.var.length)S.variety=S.var[0][0];save();renderAll()}
 else if(t.id=='bReset'){if(!confirm('ترجع للأرقام الأصلية؟ كل أرقامك هتتمسح.'))return;S=JSON.parse(JSON.stringify(DEF));if(typeof ensureCostsCatalog==='function')ensureCostsCatalog(S);ERR={};DR={};save();renderAll()}
 else if(t.id=='bSaveCode'){saveCostCode()}
 else if(t.id=='bReport'){if(blocked())return;openRep()}
 else if(t.id=='bPrint'||t.id=='rPrint'){if(blocked())return;buildPages();$('#rep').hidden=false;fit();setTimeout(()=>window.print(),350)}
 else if(t.id=='bShare'||t.id=='rShare'){if(blocked())return;sharePdf()}
 else if(t.id=='rClose'){$('#rep').hidden=true;document.body.style.overflow=''}});
document.addEventListener('change',e=>{if(e.target.id=='rMode'){REPMODE=e.target.value;buildPages();fit()}});

/* ---------- التقرير ---------- */
let REPMODE='full';
/* v2.8.3: صفحة أخيرة بمربعات أوضح: ملخص المدخلات + المستلزمات + تكلفة الكرتون والصندوق. بند في كل سطر. الحساب ما بيتغيرش. */
function boxRow(k,v,cls){return '<div class="'+(cls||'row')+'"><span>'+esc(k)+'</span><em>'+v+'</em></div>'}
function tRow(k,v,cls){return '<tr'+(cls?' class="'+cls+'"':'')+'><td>'+esc(k)+'</td><td class="q2">'+v+'</td></tr>'}
function inputsBox(r){const wash=(S.var||[]).find(v=>v[0]===S.variety),pk=S.pk&&S.pk[S.pkg],mix=r&&r.mix&&r.mix.rows;
 const L=[];const add=(k,v,cls)=>L.push(tRow(k,v,cls));
 add('سعر الخام'+(S.variety?' ('+S.variety+')':''),f(S.raw)+' ج/كجم');
 add('الهالك',f(S.loss*100,1)+'%');
 add('الفرزة',f(S.cull*100,1)+'%');
 add('سعر الفرزة',f(S.cullP)+' ج/كجم');
 add('صافي الحاوية (تلقائي)',f(S.net,0)+' كجم');
 add('عدد الحاويات',f(nCnt(),0));
 add('رسوم التحويل البنكي',f(bankState(S).pct,2)+'% من التكلفة الأساسية قبل الرسوم');
 add('هالك العبوات',f(S.pw*100,1)+'%');
 if(mix&&mix.length){add('الخلطة','','row hd');mix.forEach(x=>add(x.name,f(x.pal,0)+' باليت ('+f(x.pct,0)+'%)','row sub'));}
 else{add('العبوة',(r.pkgName||'')+(r.pkgW?' · '+f(r.pkgW,1)+' ك':'')+(pk&&pk[1]!=null&&pk[1]!==''?' · '+f(pk[1])+' ج':''));}
 add('مستلزمات',f(r.supT)+' ج/طن');
 add('غسيل المحطة',f(wash?+wash[1]:(r.wash||0))+' ج/طن');
 if(r.smC!=null&&r.sm&&+r.sm.share>0)add('سوبرماركت',f(r.sm.share*100,1)+'% · '+f(r.sm.price)+' '+(r.sm.basis==='box'?'ج/صندوق':'ج/كجم قائم'));
 return '<table class="rt q in-sum" aria-label="ملخص المدخلات"><thead><tr><th colspan="2">ملخص المدخلات</th></tr></thead><tbody>'+L.join('')+'</tbody></table>'}
function supBox(r){
 const L=(S.sup||[]).map(x=>tRow(x[0],f(+x[1]||0)+' ج/طن'));
 const used=coverAmt(r),mix=r&&r.mix&&r.mix.rows,sel=(r&&r.cover&&r.cover.sel)||{};
 if(r&&r.cover&&r.cover.on){
  const mixMiss=mix&&mix.some(row=>r.cover.per&&r.cover.per[row.i]&&r.cover.per[row.i].miss);
  if(mix&&used>0)L.push(tRow('غطاء باليت (متوسط الخلطة: '+f(r.cover.price)+' ج × '+f(r.cover.n,0)+' = '+f(r.cover.perPal)+' ج/باليت)',f(used)+' ج/طن'));
  else if(mixMiss)L.push(tRow('غطاء باليت','ناقص صندوق/باليت في عبوة من الخلطة'));
  else if(!mix&&sel.miss)L.push(tRow('غطاء باليت','ناقص صندوق/باليت'));
  else if(!mix&&sel.takes&&sel.perTon>0)L.push(tRow('غطاء باليت ('+f(r.cover.price)+' ج × '+f(r.cover.n,0)+' = '+f(r.cover.perPal)+' ج/باليت · صافي '+f(sel.palNet,0)+' كجم)',f(sel.perTon)+' ج/طن'));
  else if(!mix&&sel.takes===false)L.push(tRow('غطاء باليت','لا ينطبق على العبوة'));
 }
 const tot=(r&&r.supT!=null?r.supT:(S.sup||[]).reduce((a,x)=>a+(+x[1]||0),0))+used;
 L.push(tRow('الإجمالي',f(tot)+' ج/طن','gt'));
 return '<table class="rt q in-sup" aria-label="المستلزمات"><thead><tr><th colspan="2">المستلزمات</th></tr></thead><tbody>'+L.join('')+'</tbody></table>'}
function typName(typ){return typ==='pct'?'نسبة % من سعر الخام':typ==='tot'?'مبلغ إجمالي (ج)':'قيمة ج/كجم'}
function discBox(r){if(!(r&&r.disc&&r.disc.on))return '';
 const D=r.disc,pack=r.perPkg0!=null&&r.perPkg!=null?f(r.perPkg0-r.perPkg)+' ج':'—';
 const rate=D.typ==='pct'?f(D.val,1)+' %':D.typ==='tot'?'—':f(D.val)+' ج/كجم (= '+f(D.val*1000,0)+' ج/طن)';
 const L=[];const add=(k,v)=>L.push(tRow(k,v));
 add('النوع',typName(D.typ));
 if(D.typ!=='tot'||(D.qty>0))add('الكمية',f(D.qty,2)+' طن'+(D.capped?' (اتقفّت على خام الحاويات)':''));
 if(D.typ!=='tot')add('السعر / النسبة',rate);
 add('إجمالي الخصم',f(D.tot)+' ج');
 add('عدد الحاويات',f(D.n,0));
 add('الخصم للحاوية',f(D.perC)+' ج');
 add('الأثر للطن',f(D.perTon)+' ج/طن');
 add('الأثر للعبوة',pack);
 add('تكلفة الطن قبل',f(r.ton0)+' ج/طن');
 add('تكلفة الطن بعد',f(r.ton)+' ج/طن');
 return '<table class="rt q in-disc" aria-label="خصم الخام"><thead><tr><th colspan="2">خصم الخام</th></tr></thead><tbody>'+L.join('')+'</tbody></table>'}
function pkRow(name,w,pr,cls){return '<div class="row pk'+(cls?' '+cls:'')+'"><span>'+esc(name)+'</span><em class="w">'+w+'</em><em class="p">'+pr+'</em></div>'}
function pkBox(){const L=(S.pk||[]).map(p=>'<tr><td>'+esc(p[0])+'</td><td class="n">'+((p[2]!=null&&p[2]!=='')?f(+p[2],1)+' ك':'')+'</td><td class="n">'+((p[1]!=null&&p[1]!=='')?f(+p[1])+' ج':'')+'</td></tr>');
 return '<table class="rt in-pk" aria-label="تكلفة الكرتون والصندوق"><thead><tr><th colspan="3">تكلفة الكرتون والصندوق</th></tr><tr><th>العبوة</th><th>الوزن</th><th>السعر</th></tr></thead><tbody>'+L.join('')+'</tbody></table>'}
function inputBoxes(r){const disc=r&&r.disc&&r.disc.on?discBox(r):'';return '<div class="inBoxes inSheet'+(disc?' has-disc':'')+'">'+inputsBox(r)+supBox(r)+pkBox()+disc+'</div>'}
function decSumBox(r){const u=+S.usd,n=nCnt(),T=(r.net||S.net)/1000,mix=r.mix&&r.mix.rows;
 /* v2.9.9 (أمير 10:49): كشف محاسبي — البند يمين، الوحدة، والمبلغ شمال في عمود واحد بأرقام متراصّة؛ المعطيات قسم والنتيجة قسم. الأرقام من المحرّك (CALC) من غير إعادة حساب. */
 const nf=(x,mn,mx)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:mn,maximumFractionDigits:mx});/* المدخلات كما كُتبت: 2 للمبالغ و1 للنسب، وأكتر بس لو اتكتب أكتر */
 const dl=x=>u>0&&isFinite(x/u)?f(x/u):'—';
 const row=(k,un,v,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><th>'+k+'</th><td class="u">'+(un||'')+'</td><td class="a">'+v+'</td></tr>';
 const inR=[row('الصنف','',esc(S.variety||''),'txt'),
  row('سعر الخام','ج/كجم',nf(S.raw,2,4)),row('نسبة الفرزة','%',nf(S.cull*100,1,3)),row('سعر الفرزة','ج/كجم',nf(S.cullP,2,4)),row('الهالك','%',nf(S.loss*100,1,3)),row('سعر الدولار','ج',nf(S.usd,2,4))];
 if(r.disc&&r.disc.on){const D=r.disc;
  inR.push(D.typ==='pct'?row('الخصم (من سعر الخام)','%',nf(D.val,1,3)):D.typ==='tot'?row('الخصم (مبلغ إجمالي)','ج',nf(D.val,2,2)):row('الخصم','ج/كجم',nf(D.val,2,4)));
  if(D.typ!=='tot'||D.qty>0)inR.push(row('كمية الخصم','طن',nf(D.qty,2,3)));
  if(D.n>1)inR.push(row('موزّع على','حاوية',f(D.n,0)))}
 if(r.bank)inR.push(row('رسوم التحويل','%',nf(r.bank.pct,2,3)));
 if(mix&&mix.length)mix.forEach(x=>inR.push(row('التعبية: '+esc(x.name),'باليت',f(x.pal,0))));else inR.push(row('التعبية','',esc(r.pkgName||''),'txt'));
 inR.push(row('عدد الحاويات','',f(n,0)),row('صافي الحاوية','طن',f(T,2)));
 const inT=rs=>'<table class="decT decI">'+rs.join('')+'</table>';
 const packs=mix&&mix.length>1?mix:null,E3=(k,a,b,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><th>'+k+'</th><td class="a">'+a+'</td><td class="a">'+b+'</td></tr>';
 let res='<table class="decT decR"><thead><tr><th>التعبية</th><td class="a">ج/طن</td><td class="a">$/طن</td></tr></thead><tbody>';
 if(packs)packs.forEach(x=>{res+=E3(esc(x.name),f(x.ton),dl(x.ton))});
 res+=E3('تكلفة الأصناف المختارة',f(r.ton),dl(r.ton),'tot');
 if(r.disc&&r.disc.on&&r.ton0!=null)res+=E3('قبل الخصم (للمقارنة)',f(r.ton0),dl(r.ton0),'memo');
 if(r.bank&&r.bank.pct>0&&r.tonAll!=null){res+=E3('رسوم التحويل '+nf(r.bank.pct,2,3)+'%',f(r.tonAll-r.ton),dl(r.tonAll-r.ton),'memo');res+=E3('شامل رسوم التحويل',f(r.tonAll),dl(r.tonAll),'sub')}
 res+='<tr class="gap"><th colspan="3"></th></tr><tr class="hd"><th>للحاوية ('+f(T,2)+' طن)</th><td class="a">ج</td><td class="a">$</td></tr>';
 res+=E3('تكلفة الحاوية',f(r.cont),dl(r.cont));
 if(r.bank&&r.bank.pct>0&&r.contAll!=null)res+=E3('شامل رسوم التحويل',f(r.contAll),dl(r.contAll),'memo');
 if(n>1)res+=E3('تكلفة الشحنة ('+f(n,0)+' حاوية)',f(r.cont*n),dl(r.cont*n),'sub');
 res+='</tbody></table>';
 const ccTag=activeCostCode();return '<section class="decBox" id="decSum"><h2 class="decH">ملخص القرار'+(ccTag?' <span class="cc-rep-tag">كود '+esc(ccTag)+'</span>':'')+'</h2><div class="decBody"><div class="decCols"><div class="decCol"><h3 class="decSub">المعطيات</h3>'+inT(inR)+'</div><div class="decCol"><h3 class="decSub">النتيجة</h3>'+res+'</div></div></div></section>'}
function reportHtml(split){const r=CALC(S),u=S.usd,T=S.net/1000,G=groups(r),pages=split?2:1;
 const mix=r.mix&&r.mix.rows, packLbl=mix?('خلطة: '+mix.map(x=>x.name+' ('+f(x.pct,0)+'%)').join(' + ')):r.pkgName;
 const ccActive=activeCostCode();const head=t=>'<div class="ph"><div><h1>'+t+'</h1><div class="meta">'+(ccActive?'<b class="cc-meta">كود التكلفة <span class="ltr">'+esc(ccActive)+'</span></b> — ':'')+'تاريخ الحساب <span class="ltr">'+esc(D(S.date))+'</span> — '+esc(S.variety)+' — '+esc(packLbl)+' — الحاوية <span class="ltr">'+f(T,2)+'</span> طن صافي (تلقائي)'+(nCnt()>1?' × <span class="ltr">'+nCnt()+'</span> حاوية':'')+' — الدولار <span class="ltr">'+f(S.usd)+'</span> ج — <span class="ltr">'+f(S.sar)+'</span> ريال</div></div><span class="tag">تكاليف الموالح</span></div>';
 const code=REPMODE=='full'?'RT-20261028-010':'RT-20261028-011';const foot=p=>'<div class="pf"><span class="ltr">'+code+'</span><span>التكلفة للمنتج محمّلًا على الحاوية في المحطة، بدون نقل للميناء أو شحن. طُبع <span class="ltr">'+today()+'</span></span><span>صفحة '+p+' من '+pages+'</span></div>';
 const R6=(n,v,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+esc(n)+'</td><td class="n">'+f(v)+'</td><td class="n">'+f(v/u)+'</td><td class="n">'+f(v*T)+'</td><td class="n">'+f(v*T/u)+'</td><td class="n">'+f(v/r.ton*100,1)+'%</td></tr>';
 const mixOrSar=mix?('<h3>خلطة العبوات في الحاوية</h3><table class="rt"><thead><tr><th>العبوة</th><th>باليت</th><th>صافي طن</th><th>%</th><th>ج / طن</th><th>$ / طن</th></tr></thead><tbody>'+
  mix.map(x=>'<tr><td>'+esc(x.name)+'</td><td class="n">'+f(x.pal,0)+'</td><td class="n">'+f(x.net/1000,2)+'</td><td class="n">'+f(x.pct,1)+'%</td><td class="n">'+f(x.ton)+'</td><td class="n">'+f(x.ton/u)+'</td></tr>').join('')+
  '<tr class="gt"><td>الإجمالي المرجّح</td><td class="n">'+f(r.mix.totPal,0)+'</td><td class="n">'+f(r.mix.totNet/1000,2)+'</td><td class="n">100%</td><td class="n">'+f(r.ton)+'</td><td class="n">'+f(r.ton/u)+'</td></tr></tbody></table><div class="note">الحصّة بعدد باليتات كل عبوة (صناديق الباليت × وزن العبوة). الإجمالي مرجّح حسب الصافي، وده الرقم المستخدم في الملخص والقرار.</div>'):
  ('<div class="rsar"><span>تكلفة الكرتونة بالريال أرض المحطة</span><b>'+f(r.perPkg/u*S.sar)+' ريال</b><span class="sep">|</span><b>'+f(r.ton/u*S.sar)+' ريال / طن</b><em>= تكلفة العبوة ($'+f(r.perPkg/u,3)+') × '+f(S.sar)+' ريال للدولار</em></div>');
 const moj='<h3>المجمل</h3><table class="rt"><thead><tr><th>المجموعة</th><th>ج / طن</th><th>$ / طن</th><th>ج / حاوية</th><th>$ / حاوية</th><th>%</th></tr></thead><tbody>'+
  G.map(g=>R6(g[0],g[1])).join('')+(r.disc&&r.disc.on?(R6('الإجمالي قبل الخصم',r.ton0,'st')+R6('خصم الخام',-r.disc.perTon)+R6('الإجمالي بعد الخصم',r.ton,'gt')):R6('الإجمالي',r.ton,'gt'))+'</tbody></table><div class="note">مجموع المجموعات = تكلفة الطن الصافي ظهر الحاوية'+(r.disc&&r.disc.on?' قبل الخصم. '+esc(typeof discLabel==='function'?discLabel(r.disc,S.raw):'')+' — أثر الحاوية −'+f(r.disc.perC)+' ج (÷ '+f(T,1)+' طن = '+f(r.disc.perTon)+' ج/طن).':'')+(coverAmt(r)>0?'، وغطاء الباليت داخل مستلزمات الإنتاج':'')+'.</div>'+bankRep(r,u,T);
 const cmp='<h3>مقارنة العبوات — تكلفة الطن الصافي</h3><table class="rt"><thead><tr><th>العبوة</th><th>ج / طن</th><th>$ / طن</th><th>ريال / عبوة</th><th>الفرق عن الأرخص $</th></tr></thead><tbody>'+
  r.cmp.map((x,i)=>'<tr'+((mix?mix.some(z=>z.name===x.n):x.n==r.pkgName)?' class="sel"':'')+'><td>'+esc(x.n)+'</td><td class="n">'+f(x.v)+'</td><td class="n">'+f(x.v/u)+'</td><td class="n">'+f(x.v/1000*S.pk[i][2]/u*S.sar)+'</td><td class="n">'+(x.d<1e-9?'الأرخص':'+'+f(x.d))+'</td></tr>').join('')+
  '</tbody></table><div class="note">الفرق محسوب بالدولار للطن مقارنة بأرخص عبوة؛ الخام والغسيل نفسهم؛ غطاء الباليت محسوب لكل عبوة حسب صندوق/باليت (المقفول 7 و14 و15 ك من غير غطاء).</div>'+(r.smC!=null?'<div class="note">يشمل محلي سوبرماركت'+(r.sm.m.sizes?' مقاسات '+esc(r.sm.m.sizes):'')+': '+f(r.sm.share*100,1)+'% من الفاكهة بعد الهالك في «'+esc(r.sm.name)+'» بسعر '+f(r.sm.price)+' '+SMB(r.sm.basis)+' — التصدير '+f(r.sm.split.exp*100,1)+'% من الخام.</div>':'');
 let d='';rows(r).forEach(x=>{if(x[0]=='g')d+='<tr class="gh"><td colspan="6">'+esc(x[1])+'</td></tr>';else{const s=x[0]=='s';d+=R6(s?x[1]:x[0],s?x[2]:x[1],s?'st':'')}});
 const det='<h3>التفاصيل</h3><table class="rt"><thead><tr><th>البند</th><th>ج / طن</th><th>$ / طن</th><th>ج / حاوية</th><th>$ / حاوية</th><th>%</th></tr></thead><tbody>'+d+
  '<tr class="gt"><td>إجمالي تكلفة الطن الصافي</td><td class="n">'+f(r.ton)+'</td><td class="n">'+f(r.ton/u)+'</td><td class="n">'+f(r.cont)+'</td><td class="n">'+f(r.cont/u)+'</td><td class="n">100%</td></tr></tbody></table>'+
  '<div class="note">الإجمالي = الخام + العبوة + المستلزمات + غسيل المحطة، لكل طن صافي داخل العبوات؛ الحاوية = الطن × '+f(T,1)+' طن.</div>';
 const qty='<h3>الكميات للحاوية</h3><table class="rt q"><tbody><tr><td>الصافي في العبوات</td><td class="q2"><span class="ltr">'+f(S.net,0)+'</span> كجم</td><td>الخام المطلوب</td><td class="q2"><span class="ltr">'+f(r.rawNeed)+'</span> كجم</td></tr><tr><td>الهالك</td><td class="q2"><span class="ltr">'+f(r.lossKg)+'</span> كجم</td><td>الفرزة للمحلي</td><td class="q2"><span class="ltr">'+f(r.cullKg)+'</span> كجم</td></tr><tr><td>قيمة بيع الفرزة</td><td class="q2"><span class="ltr">'+f(r.cullSale)+'</span> ج</td><td>'+(mix?'صافي الخلطة':'وزن العبوة')+'</td><td class="q2"><span class="ltr">'+(mix?f(r.mix.totNet/1000,2)+'</span> طن':f(r.pkgW,1)+'</span> كجم')+'</td></tr><tr><td>العبوات المعبأة</td><td class="q2"><span class="ltr">'+f(r.packed,0)+'</span></td><td>العبوات المطلوب شراؤها</td><td class="q2"><span class="ltr">'+f(r.bought,0)+'</span></td></tr></tbody></table>'+
  smRep(r,T)+'<div class="note">العبوات المعبأة = الصافي ÷ وزن العبوة مقرّب لأعلى؛ المشتراة = المعبأة × (1 + <span class="ltr">'+f(S.pw*100,1)+'%</span>) مقرّب لأعلى.</div>';
 const how='<h3>طريقة الحساب</h3><ul><li>الخام المطلوب = الصافي ÷ ((1 − الهالك <span class="ltr">'+f(S.loss*100,1)+'%</span>) × (1 − الفرزة <span class="ltr">'+f(S.cull*100,1)+'%</span>'+(r.smC!=null?' − السوبرماركت <span class="ltr">'+f(r.sm.share*100,1)+'%</span>':'')+')).</li><li>تكلفة الفرزة = وزنها × (سعر الخام '+f(S.raw)+' − سعر بيعها '+f(S.cullP)+').</li>'+(r.smC!=null?'<li>محلي سوبرماركت = '+f(r.sm.share*100,1)+'% من الفاكهة بعد الهالك (مخرج لوحده، الفرزة زي ما هي)؛ إيراده = '+(r.sm.basis==='box'?'عدد الصناديق × سعر الصندوق':'الوزن القائم (فاكهة + وزن الصندوق) × السعر')+'؛ تكلفته = خامه بسعر الخام − (إيراده − الصناديق والمصاريف).</li>':'')+'<li>سعر الخام واصل المحطة، فلا يوجد بند نقل خام.</li><li>التكلفة للمنتج محمّلًا على الحاوية في المحطة، بدون نقل للميناء أو شحن.</li></ul>';
 const mid='<div class="repCols"><div class="repC">'+mixOrSar+moj+'</div><div class="repC">'+cmp+'</div></div>';
 /* v2.9.9 (مراجعة 10:40): صفحة A4 واحدة. لو التفاصيل محتاجة تصغير أقل من 50% (خصم + حاويات + سوبرماركت…) تتقسم: صفحة 1 = الملخص والتفاصيل، صفحة 2 = طريقة الحساب والمدخلات — بدل ما الخط يبقى مش مقروء أو يتداخل مع الفوتر. */
 const T1=head('تكلفة طن '+esc(S.variety)+' الصافي ظهر الحاوية');
 if(split){return ['<div class="page one">'+T1+decSumBox(r)+'<div class="pc p1">'+mid+'<div class="repCols"><div class="repC">'+det+'</div><div class="repC">'+qty+'</div></div></div>'+foot(1)+'</div>',
  '<div class="page one">'+head('تكلفة طن '+esc(S.variety)+' — تابع: طريقة الحساب والمدخلات')+'<div class="pc p1">'+how+inputBoxes(r)+'</div>'+foot(2)+'</div>']}
 const p1='<div class="page one">'+T1+decSumBox(r)+'<div class="pc p1">'+mid+'<div class="repCols"><div class="repC">'+det+'</div><div class="repC">'+qty+how+'</div></div>'+inputBoxes(r)+'</div>'+foot(1)+'</div>';
 return [p1]}
function shrink(root){root.querySelectorAll('.page').forEach(pg=>{const pc=pg.querySelector('.pc');if(!pc)return;pc.style.transform='';pc.style.width='';const cs=getComputedStyle(pg),padT=parseFloat(cs.paddingTop)||0;const foot=pg.querySelector('.pf');const boxH=pg.clientHeight||1123,footTop=foot?foot.offsetTop:boxH;const start=pc.offsetTop;const avail=Math.max(160,Math.min(footTop-4,boxH-52)-start);const baseW=pc.offsetWidth||706;let s=1,need=1;for(let k=0;k<5;k++){pc.style.transform='';pc.style.width=(baseW/s)+'px';const h=pc.offsetHeight;need=avail/h;if(h<=avail+0.5)break;const s2=Math.max(0.50,need);if(Math.abs(s2-s)<1e-4){s=s2;break}s=s2}pc.dataset.need=need;if(s<0.999){pc.style.width=(baseW/s)+'px';pc.style.transformOrigin='top right';pc.style.transform='scale('+s+')'}else{pc.style.width='';pc.style.transform=''}})}
function reportFit(root){const bad=[];(root||document).querySelectorAll('.page').forEach((pg,i)=>{const foot=pg.querySelector('.pf'),pr=pg.getBoundingClientRect(),limit=foot?Math.min(foot.getBoundingClientRect().top,pr.bottom):pr.bottom,pc=pg.querySelector('.pc');const check=(el,name)=>{if(!el)return;const r=el.getBoundingClientRect();if(r.width<0.5||r.height<0.5)return;if(r.bottom>limit+0.75)bad.push({page:i+1,name:name||el.className||el.tagName,bottom:r.bottom,limit})};
  check(pg.querySelector('.ph'),'header');check(pg.querySelector('.decBox'),'decBox');if(pc){check(pc,'pc');pc.querySelectorAll('*').forEach(el=>{if(foot&&foot.contains(el))return;check(el,el.className||el.tagName)})}});return bad}
function buildPages(){$('#rep').hidden=false;const root=$('#pages'),draw=sp=>{root.innerHTML=reportHtml(sp).map(p=>'<div class="pagewrap">'+p+'</div>').join('');shrink(root)};draw(false);if([...root.querySelectorAll('.pc')].some(pc=>+pc.dataset.need<0.5))draw(true)}
if(!window.__sawafiBeforePrint){window.__sawafiBeforePrint=1;window.addEventListener('beforeprint',()=>{const p=$('#pages');if(p&&!p.closest('#rep[hidden]'))shrink(p)})}
function fit(){document.querySelectorAll('.pagewrap').forEach(w=>{const pg=w.firstChild,s=Math.min(1,w.clientWidth/794);pg.style.transform='scale('+s+')';w.style.height=(1123*s)+'px'})}
window.addEventListener('resize',()=>{if(!$('#rep').hidden)fit()});
function openRep(){buildPages();$('#rep').hidden=false;$('#rep').scrollTop=0;document.body.style.overflow='hidden';fit()}
let libs=null;function loadLibs(){if(libs)return libs;libs=Promise.all(['html2canvas.min.js','jspdf.umd.min.js'].map(s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.appendChild(e)})));return libs}
function makePdf(){const wasHidden=$('#rep').hidden;
 const holder=document.createElement('div');holder.style.cssText='position:fixed;left:-10000px;top:0;width:794px';holder.innerHTML=reportHtml().join('');document.body.appendChild(holder);shrink(holder);if([...holder.querySelectorAll('.pc')].some(pc=>+pc.dataset.need<0.5)){holder.innerHTML=reportHtml(true).join('');shrink(holder)}
 return loadLibs().then(()=>document.fonts?document.fonts.ready:null).then(()=>{const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),pgs=holder.querySelectorAll('.page');let ch=Promise.resolve();
  pgs.forEach((p,i)=>{ch=ch.then(()=>html2canvas(p,{scale:2,backgroundColor:'#fff',useCORS:true,logging:false}).then(c=>{if(i)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297)}))});
  return ch.then(()=>{holder.remove();if(wasHidden)$('#rep').hidden=true;return pdf})}).catch(e=>{holder.remove();throw e})}
function fname(){const cc=activeCostCode();return 'تكاليف_الموالح_'+(cc?cc+'_':'')+String(S.variety).replace(/\s+/g,'_')+'_'+String(D(S.date)||today()).replace(/\//g,'-')+'.pdf'}
function sharePdf(){/* in-app preview; «إرسال واتساب» inside it shares the file — nothing is downloaded automatically */
 $('#busy').hidden=false;makePdf().then(pdf=>{const blob=pdf.output('blob'),name=fname();window.__lastPdf={size:blob.size,name:name};$('#busy').hidden=true;
  PdfShare.open(blob,name,{title:name.replace('.pdf','').replace(/_/g,' ')})})
 .catch(e=>{$('#busy').hidden=true;alert('ماقدرتش أجهز الـ PDF: '+e)})}
window.CCAPP={setMode:m=>{REPMODE=m},makePdf,state:()=>S,render:renderAll,calc:()=>CALC(S),calc0:()=>calc(S),reportHtml,decSumBox,inputsBox,supBox,pkBox,inputBoxes,shrink,reportFit,D,today,cairoISO,parseDateInput,discCur,saveCostCode,activeCostCode,renderCostCodeBar};
renderAll();
