/* التكاليف v2.8.1 — الشكل بس، مفيش أي حساب هنا.
   ملخص المستلزمات والغسيل على عنوان الجداول المطوية (نفس الخانات ونفس التعديل).
   الجداول المطوية بتتفتح لو فيها خانة غلط أو لما تضغط «+ عبوة جديدة». */
(function(){'use strict';
const $=s=>document.querySelector(s);
function sync(){
 const a=$('#supSum'),t=$('#supTot');if(a&&t&&a.textContent!==t.textContent)a.textContent=t.textContent;
 const w=$('#washSum');if(w&&typeof S!=='undefined'&&S&&Array.isArray(S.var)){const r=S.var.find(x=>x[0]===S.variety);const tx=r?(S.variety+' '+Number(r[1]).toLocaleString('en-US')+' ج'):'';if(w.textContent!==tx)w.textContent=tx}
 const ss=$('#smSum');if(ss&&typeof S!=='undefined'&&S){const p=S.sm&&+S.sm.p>0?+S.sm.p:0;const tx=p?'شغّال '+(Math.round(p*1000)/10)+'%':'مقفول';if(ss.textContent!==tx)ss.textContent=tx}
 document.querySelectorAll('details.adv').forEach(d=>{if(!d.open&&d.querySelector('.bad'))d.open=true})}
const host=$('#sum');if(host&&window.MutationObserver)new MutationObserver(sync).observe(host,{childList:true,subtree:true,characterData:true});
document.addEventListener('input',()=>setTimeout(sync,0));
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#addPk,#bAddPk');if(t){const d=$('#advPk');if(d)d.open=true}},true);
sync();
/* v2.9.4: شريط التكلفة الحية (قراءة بس من #sum — مفيش أي حساب هنا). بيختفي لما النتيجة تبقى قدامك. */
const bar=$('#liveBar'),out=$('#gOut');
function bsync(){if(!bar)return;const e=document.querySelector('#sum .egp'),u=document.querySelector('#sum .usd');
 if(!e){bar.hidden=true;return}
 const a=$('#lbEgp'),b=$('#lbUsd');const t=e.textContent.replace(/\s+/g,' ').trim().replace(/\s*ج$/,' ج'),us=u?u.textContent.trim():'';
 if(a.textContent!==t)a.textContent=t;if(b.textContent!==us)b.textContent=us;
 bar.hidden=!!bar.dataset.seen;document.body.classList.toggle('hasbar',!bar.hidden)}
if(bar&&out&&'IntersectionObserver' in window){new IntersectionObserver(es=>{bar.dataset.seen=es[0].isIntersecting?'1':'';bsync()},{threshold:0.05}).observe(out)}
if(host&&window.MutationObserver)new MutationObserver(bsync).observe(host,{childList:true,subtree:true,characterData:true});
bsync();
})();
