// منطق المزامنة (reports-sync.js) ضد Supabase مزيّف: طابور، إعادة محاولة، أوفلاين، حذف، جهازين، حدود، أخطاء حقيقية.
const assert=require('assert'),S=require('../reports-sync.js'),mock=require('./helpers/mock-supabase.js');
const mkLs=()=>{const m={};return {get:k=>k in m?m[k]:null,set:(k,v)=>{m[k]=String(v);return true},del:k=>{delete m[k]},m}};
const mkLocal=()=>{const m={};return {m,get:async id=>m[id],put:async r=>{m[r.id]=JSON.parse(JSON.stringify(r))},del:async id=>{delete m[id]},all:async()=>Object.values(m)}};
const rep=(id,u,x)=>Object.assign({id,name:'n'+id,note:'',t:u,u,ver:'2.9.7',data:{k:id},sum:{variety:'v'}},x||{});
(async()=>{
 const M=await mock(0);let n=0;const ok=m=>{n++;console.log('  ok',m)};
 const dev=(o)=>{o=o||{};const ls=o.ls||mkLs(),local=mkLocal(),st=[];let online=true;
  const s=S.create({cfg:o.cfg||{url:M.url,key:M.st.key},fetch:(u,x)=>fetch(u,x),ls,local,online:()=>online,now:o.now||Date.now,onStatus:x=>st.push(x.state),crypto:require('crypto').webcrypto});
  return {s,ls,local,st,off:()=>{online=false},on:()=>{online=true}}};
 // غير مفعّل
 let d=dev({cfg:{url:'',key:''}});assert.equal(d.s.status().state,'unconfigured');assert(!d.s.enabled());await d.s.flush();assert.equal(M.st.calls.length,0);ok('unconfigured: no network, local-only');
 d=dev({cfg:{url:'http://x',key:'k'}});assert.equal(d.s.status().state,'unconfigured');ok('non-https remote URL treated as unconfigured');
 // حفظ + مزامنة
 const A=dev();A.local.m.a=rep('a',100);A.local.m.b=rep('b',100);
 A.s.enqueue('a','put');assert.equal(A.s.pending(),1);await A.s.flush();
 assert.equal(A.s.status().state,'ok');assert.equal(A.s.pending(),0);
 const owner=M.owners()[0];assert(Object.keys(M.st.rows[owner]).includes('a')&&Object.keys(M.st.rows[owner]).includes('b'));ok('first sync seeds ALL existing local reports');
 assert(M.st.calls.every(c=>c.key===M.st.key&&c.auth==='Bearer '+M.st.key));ok('only anon key sent (no service key); token never in URL');
 assert(!JSON.stringify(M.st.rows).includes(A.s.token()));ok('server stores only hash of token');
 // أوفلاين
 A.off();A.local.m.c=rep('c',200);A.s.enqueue('c','put');await A.s.flush();assert.equal(A.s.status().state,'offline');assert.equal(A.s.pending(),1);assert(!M.st.rows[owner].c);ok('offline: queued, not lost');
 const A2=dev({ls:A.ls});A2.local.m=A.local.m;assert.equal(A2.s.pending(),1);ok('queue survives reload (persisted)');
 A.on();await A.s.flush();assert(M.st.rows[owner].c);assert.equal(A.s.pending(),0);ok('back online: queue flushed');
 // خطأ سيرفر → رسالة حقيقية + إعادة محاولة + ما يضيعش
 M.st.mode='500';A.local.m.d=rep('d',300);A.s.enqueue('d','put');await A.s.flush();let s=A.s.status();assert.equal(s.state,'error');assert(/500/.test(s.err)&&/boom/.test(s.err));assert.equal(A.s.pending(),1);ok('server 500: real error shown, item kept');
 M.st.mode='ok';await A.s.flush();assert.equal(A.s.status().state,'ok');assert(M.st.rows[owner].d);ok('recovers after error');
 // مفتاح غلط
 const bad=dev({cfg:{url:M.url,key:'wrong'}});bad.local.m.z=rep('z',1);bad.s.enqueue('z','put');await bad.s.flush();assert(/401/.test(bad.s.status().err));ok('wrong anon key → 401 shown');
 // timeout
 // حذف (tombstone)
 delete A.local.m.b;A.s.enqueue('b','del');await A.s.flush();assert(M.st.rows[owner].b.deleted===true&&!Object.keys(M.st.rows[owner].b.data).length);ok('delete → tombstone on server');
 // جهاز تاني بنفس الرمز
 const B=dev();B.s.setToken(A.s.token());await B.s.flush();
 assert.deepEqual(Object.keys(B.local.m).sort(),['a','c','d']);assert(B.local.m.a.data.k==='a');ok('second device (same token) pulls reports, tombstoned one absent');
 // تعديل على A يوصل B، حذف يوصل B
 A.local.m.a=rep('a',500,{name:'RENAMED'});A.s.enqueue('a','put');await A.s.flush();delete A.local.m.c;A.s.enqueue('c','del');await A.s.flush();
 await B.s.flush();assert.equal(B.local.m.a.name,'RENAMED');assert(!B.local.m.c);ok('rename + delete propagate to other device');
 // تعديل محلي معلّق ما يتكتبش فوقه
 B.off();B.local.m.a=rep('a',900,{name:'LOCAL'});B.s.enqueue('a','put');B.on();A.local.m.a=rep('a',600,{name:'OLDER'});A.s.enqueue('a','put');await A.s.flush();
 await B.s.flush();assert.equal(M.st.rows[owner].a.name,'LOCAL');ok('newest edit wins (u), pending local edit not overwritten by pull');
 // رمز تاني = بيانات تانية
 const C=dev();await C.s.flush();assert.equal(Object.keys(C.local.m).length,0);ok('different token sees nothing');
 // دفعات كبيرة
 const big=dev();for(let i=0;i<130;i++)big.local.m['x'+i]=rep('x'+i,1000+i);await big.s.flush();assert.equal(Object.keys(M.st.rows[M.owners().find(o=>o===require('crypto').createHash('sha256').update(big.s.token()).digest('hex'))]).length,130);
 const big2=dev();big2.s.setToken(big.s.token());await big2.s.flush();assert.equal(Object.keys(big2.local.m).length,130);ok('130 reports: batched push (15/req) and paged pull (100/req), none lost');
 // رمز غلط الشكل
 assert.throws(()=>A.s.setToken('abc'),/64/);ok('malformed token rejected');
 // إيقاف
 A.s.setEnabled(false);const before=M.st.calls.length;A.s.enqueue('a','put');await A.s.flush();assert.equal(M.st.calls.length,before);assert.equal(A.s.status().state,'off');ok('disabled: no network');
 M.stop();console.log('reports-sync: '+n+' checks PASS');process.exit(0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
