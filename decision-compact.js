/* v2.9.13 — صفحة القرار مختصرة (أمير t70u: «وقلل صفحة القرار شوية وخليه مختصرة بالمعلومات المفيدة مباشر»).
   المعلومات الأساسية فوق زي ما هي: كود التكلفة، قرار الشراء السريع (مكسب/خسارة الشحنة وأعلى خام لكل صنف)، المدخلات الرئيسية،
   سعر تعادل البيع وسعر التعادل لشراء الخام، ونتيجة «اشتري الخام لحد».
   الشرح الطويل والتفاصيل الثانوية بتتجمع في أقسام <details> مقفولة. العناصر بتتنقل زي ما هي (نفس الـ IDs ونفس الأحداث) ومفيش أي تغيير في الحساب. */
(function(){'use strict';
const app=document.getElementById('app');if(!app||!app.classList.contains('home'))return;
let busy=false;
const OPEN={};
function mkDetails(key,title,cls){
 const d=document.createElement('details');d.className='dc-more'+(cls?' '+cls:'');d.dataset.dc=key;
 const s=document.createElement('summary');s.textContent=title;d.appendChild(s);
 if(OPEN[key])d.open=true;
 d.addEventListener('toggle',()=>{OPEN[key]=d.open});
 return d;
}
/* لفّ عنصر (أو مجموعة عناصر متتالية) في details */
function wrapOne(el,key,title){
 if(!el||el.parentElement&&el.parentElement.tagName==='DETAILS'&&el.parentElement.dataset.dc)return;
 const d=mkDetails(key,title);el.parentNode.insertBefore(d,el);d.appendChild(el);
}
function wrapRange(first,last,key,title){
 if(!first)return;
 if(first.parentElement&&first.parentElement.tagName==='DETAILS'&&first.parentElement.dataset.dc)return;
 const d=mkDetails(key,title);first.parentNode.insertBefore(d,first);
 let n=first;while(n){const nx=n.nextSibling;d.appendChild(n);if(n===last||!nx)break;n=nx}
}
function compact(){
 if(busy)return;busy=true;
 try{
  /* قرار الشراء السريع: الشرح الطويل */
  const q=document.getElementById('quick');
  if(q){const h=[...q.children].find(c=>c.classList&&c.classList.contains('hint')&&c.parentElement===q);if(h)wrapOne(h,'qkHint','شرح القرار السريع')}
  /* ③ السيناريوهات جوّه «القرار» */
  /* ⑤ الاحتمالات: العنوان والنتايج بس — مدخلات التذبذب والثقة (mx-pick) بتفضل ظاهرة */
  const mx=document.getElementById('mx');
  if(mx){const risk=document.getElementById('mxRisk');
   if(risk&&risk.parentElement===mx){let h=risk.previousElementSibling;while(h&&!(h.tagName==='H2'&&h.classList.contains('mx-h2')))h=h.previousElementSibling;wrapRange(risk,risk,'mxRisk','⑤ الاحتمالات (سعر البيع مش مضمون)')}
   const sen=document.getElementById('mxSens');
   if(sen&&sen.parentElement===mx){let h=sen.previousElementSibling;if(!(h&&h.tagName==='H2'))h=null;wrapRange(h||sen,sen,'mxSens','⑥ الحساسية')}}
  /* ⑦ كل الأصناف × كل العبوات */
  /* الحساب التفصيلي: أحسن توزيع، الحساسية، الأرقام جاية منين، وشرح الحساب — الأصناف والمدخلات بتفضل ظاهرة */
  const be=document.getElementById('be');
  if(be){[['beSen','الحساسية'],['beSrc','الأرقام جاية منين']].forEach(([id,t])=>{const el=document.getElementById(id);
    if(el&&el.parentElement===be){let h=el.previousElementSibling;if(!(h&&h.classList.contains('be-sub')))h=null;wrapRange(h||el,el,'be_'+id,t)}});
   const how=[...be.children].find(c=>c.classList&&c.classList.contains('be-how'));if(how)wrapOne(how,'beHow','طريقة الحساب');
   const sy=document.getElementById('beSync');if(sy&&sy.parentElement===be)wrapOne(sy,'beSync','ملاحظة الربط مع الصوافي')}
  /* ترتيب مختصر: النتيجة (اشتري الخام لحد) وأزرار التقرير تطلع فوق تحت «القرار»، والمدخلات الرئيسية تنزل تحتهم — #two يفضل فوق #be */
  const two=document.getElementById('two'),beS=document.getElementById('be'),hin=document.getElementById('hin'),mxS=document.getElementById('mx');
  const acts=app.querySelector(':scope > .actions');
  if(two&&beS&&mxS&&acts){
   if(two.nextElementSibling!==acts)two.after(acts);
   if(acts.nextElementSibling!==beS)acts.after(beS);
   if(hin&&beS.nextElementSibling!==hin)beS.after(hin);
   if(hin&&hin.nextElementSibling!==mxS)hin.after(mxS);
  }
 }catch(e){}
 busy=false;
}
compact();
const mo=new MutationObserver(()=>{if(!busy)compact()});
mo.observe(app,{childList:true,subtree:true});
})();
