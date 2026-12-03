/* v2.9.8 — مزامنة التقارير المحفوظة مع Supabase (في الخلفية). التخزين المحلي (IndexedDB/localStorage) هو الأساس دايمًا.
   - كل حفظ/تعديل/اسم/نسخة/استيراد/حذف ← طابور محلي (يفضل محفوظ لو قفلت الصفحة) ← يتبعت لما النت يكون موجود، وبيعيد المحاولة بتأخير متزايد.
   - الحذف بيتبعت كـ «شاهد حذف» عشان يوصل للأجهزة التانية. الأحدث (u) يكسب.
   - الأمان: المفتاح العام + «رمز المزامنة» (256 بت عشوائي متولّد على الجهاز). السيرفر بيخزّن hash منه بس، والجداول مقفولة.
   - الدوال نقية ومعتمدة على env محقون علشان تتختبر من غير متصفح. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.RSYNC=f()})(this,function(){'use strict';
const K={tok:'reports.sync.token',on:'reports.sync.on',q:'reports.sync.q',cur:'reports.sync.cursor',last:'reports.sync.last',seed:'reports.sync.seeded'};
const TOK=/^[0-9a-f]{64}$/;
function genToken(c){const b=new Uint8Array(32);(c||crypto).getRandomValues(b);return Array.from(b,x=>('0'+x.toString(16)).slice(-2)).join('')}
function create(env){
 const ls=env.ls,cfg=env.cfg||{},F=env.fetch,now=env.now||Date.now,BATCH=15,BACKOFF=[2000,5000,15000,45000,120000,300000];
 let running=null,again=false,timer=null,fails=0,lastErr='',busy=false,changed=0;
 const J=(k,d)=>{try{const v=ls.get(k);return v?JSON.parse(v):d}catch(e){return d}};
 const configured=()=>!!(cfg.url&&cfg.key&&/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)[:/])/.test(cfg.url));
 const enabled=()=>configured()&&ls.get(K.on)!=='0';
 const token=()=>{let t=ls.get(K.tok);if(!t||!TOK.test(t)){t=genToken(env.crypto);ls.set(K.tok,t)}return t};
 const queue=()=>J(K.q,{});
 const saveQ=q=>ls.set(K.q,JSON.stringify(q));
 let seq=0;
 function enqueue(id,op){if(!id)return;const q=queue();q[id]={op,s:now()*1000+(++seq%1000)};saveQ(q);emit();if(enabled())schedule(400)}
 function pending(){return Object.keys(queue()).length}
 function status(){
  if(!configured())return {state:'unconfigured',pending:pending()};
  if(ls.get(K.on)==='0')return {state:'off',pending:pending()};
  if(busy)return {state:'syncing',pending:pending()};
  const p=pending(),last=+ls.get(K.last)||0;
  if(env.online&&!env.online())return {state:'offline',pending:p,last};
  if(lastErr)return {state:'error',pending:p,err:lastErr,last,retryIn:fails};
  if(p)return {state:'pending',pending:p,last};
  return {state:'ok',pending:0,last};
 }
 function emit(){try{env.onStatus&&env.onStatus(status())}catch(e){}}
 async function rpc(name,args){
  let ctl=null,to=null;if(typeof AbortController!=='undefined'){ctl=new AbortController();to=setTimeout(()=>ctl.abort(),20000)}
  try{
   const res=await F(cfg.url.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{method:'POST',headers:{'apikey':cfg.key,'Authorization':'Bearer '+cfg.key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:ctl?ctl.signal:undefined});
   if(!res.ok){let m='';try{const j=await res.json();m=j.message||j.hint||j.error||''}catch(e){}const x=new Error('السيرفر رجّع '+res.status+(m?' — '+m:''));x.http=res.status;throw x}
   return await res.json();
  }catch(e){if(e&&e.name==='AbortError'){const x=new Error('السيرفر ما ردّش في 20 ثانية');x.name='Timeout';throw x}throw e}
  finally{if(to)clearTimeout(to)}
 }
 async function push(){
  const t=token();
  for(;;){
   const q=queue(),ids=Object.keys(q).sort((a,b)=>q[a].s-q[b].s).slice(0,BATCH);if(!ids.length)return;
   const items=[];
   for(const id of ids){
    if(q[id].op==='del'){items.push({id,deleted:true,name:'',note:'',t:q[id].s/1000|0,u:now(),data:{}});continue}
    const r=await env.local.get(id);
    if(!r){items.push({id,deleted:true,name:'',note:'',t:0,u:now(),data:{}});continue}
    items.push({id:r.id,name:r.name||'',note:r.note||'',t:r.t||0,u:r.u||0,ver:r.ver||'',data:r.data||{},sum:r.sum||null,deleted:false});
   }
   await rpc('sawafi_put',{p_token:t,p_reports:items});
   const q2=queue();ids.forEach(id=>{if(q2[id]&&q2[id].s===q[id].s)delete q2[id]});saveQ(q2);
  }
 }
 async function pull(){
  const t=token();let cur=J(K.cur,{at:null,id:''});
  for(let g=0;g<200;g++){
   const rows=await rpc('sawafi_list',{p_token:t,p_since_at:cur.at,p_since_id:cur.id,p_limit:100});
   if(!rows.length)break;
   const q=queue();
   for(const r of rows){
    if(q[r.id])continue;/* عندنا تعديل محلي لسه ما اتبعتش: بنكسب */
    const l=await env.local.get(r.id);
    if(r.deleted){if(l&&(l.u||0)<=r.u){await env.local.del(r.id);changed++}}
    else if(!l||r.u>(l.u||0)){await env.local.put({id:r.id,name:r.name,note:r.note,t:r.t,u:r.u,ver:r.ver,data:r.data,sum:r.sum});changed++}
   }
   const e=rows[rows.length-1];cur={at:e.server_at,id:e.id};ls.set(K.cur,JSON.stringify(cur));
   if(rows.length<100)break;
  }
 }
 async function seedAll(){const a=await env.local.all(),q=queue();a.forEach(r=>{if(!q[r.id])q[r.id]={op:'put',s:now()*1000+(++seq%1000)}});saveQ(q);ls.set(K.seed,'1')}
 async function run(){
  if(!enabled())return emit();
  if(env.online&&!env.online()){emit();return}
  busy=true;lastErr='';changed=0;emit();
  try{
   if(ls.get(K.seed)!=='1')await seedAll();
   await push();await pull();
   fails=0;ls.set(K.last,String(now()));
  }catch(e){fails++;lastErr=(e&&e.message)||String(e);schedule(BACKOFF[Math.min(fails-1,BACKOFF.length-1)])}
  finally{busy=false;emit();if(changed&&env.onChanged){try{env.onChanged(changed)}catch(e){}}}
 }
 function flush(){if(running){again=true;return running}running=run().finally(()=>{running=null;if(again){again=false;schedule(300)}});return running}
 function schedule(ms){if(timer)clearTimeout(timer);timer=setTimeout(()=>{timer=null;flush()},ms)}
 return {configured,enabled,token,status,enqueue,flush,pending,
  setEnabled(v){ls.set(K.on,v?'1':'0');lastErr='';fails=0;emit();if(v)schedule(50)},
  setToken(t){t=String(t||'').trim().toLowerCase();if(!TOK.test(t))throw new Error('الرمز لازم يكون 64 حرف وأرقام (0-9 و a-f)');ls.set(K.tok,t);ls.set(K.cur,'');ls.set(K.seed,'0');lastErr='';fails=0;emit();schedule(50)},
  genToken:()=>genToken(env.crypto),K};
}
return {create,genToken,TOK};
});
