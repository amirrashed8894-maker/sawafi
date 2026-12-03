// منطق التقرير الأسبوعي: توقيت القاهرة (شتا/صيف)، اختيار تقارير الأسبوع، الإيميل RTL، الإرسال مرة واحدة، الأخطاء.
const assert=require('assert');
(async()=>{
const C=await import('../supabase/functions/sawafi-weekly-report/core.mjs');let n=0;const ok=m=>{n++;console.log('  ok',m)};
// ---- التوقيت
assert(C.isSendTime(new Date('2026-12-03T18:00:00Z')));assert(!C.isSendTime(new Date('2026-12-03T17:00:00Z')));ok('winter Thu 18:00Z = 20:00 Cairo');
const sm=new Date('2026-07-02T17:00:00Z');assert.equal(C.cairo(sm).hh,20);assert(C.isSendTime(sm));assert(!C.isSendTime(new Date('2026-07-02T18:00:00Z')));ok('summer (UTC+3) Thu 17:00Z = 20:00 Cairo, 18:00Z not');
assert(!C.isSendTime(new Date('2026-12-04T18:00:00Z')));ok('Friday never');
// ---- التقارير
const NOW=new Date('2026-12-03T18:00:00Z'),D=86400e3,t0=NOW.getTime();
const sum=(o={})=>Object.assign({variety:'نافل',client:'عميل',base:'حاوية',R:11.5,profit:125000,costTon:9800,nCont:3,pal:60,T:72,lines:[{v:'نافل',pk:'كرتونة 15',pal:20,cpp:48,p:2.1,cost:9000}]},o);
const R=[{id:'1',name:'نافل A',note:'ملاحظة <b>',t:t0-2*D,u:t0-D,sum:sum()},{id:'2',name:'قديم',t:t0-20*D,u:t0-9*D,sum:sum()},{id:'3',name:'محذوف',t:t0-D,u:t0-D,deleted:true,sum:sum()},
 {id:'4',name:'خسارة',t:t0-D,u:t0-3*D,sum:sum({profit:-5000,costTon:12000,variety:'فالنسيا'})},{id:'5',name:'عطلان',t:t0-D,u:t0-1000,sum:{err:'x'}}];
const rows=C.pickWeek(R,C.windowOf(NOW).since);assert.deepEqual(rows.map(r=>r.id),['5','1','4']);ok('picks last 7 days only, no deleted, newest first');
const m=C.buildEmail({reports:R,now:NOW});
assert(/dir="rtl"/.test(m.html)&&/lang="ar"/.test(m.html));assert(m.html.includes('نافل A')&&m.html.includes('9,800')&&m.html.includes('+125,000')&&m.html.includes('−5,000')&&m.html.includes('اشتري الخام لحد 11.50'));
assert(m.html.includes('&lt;b&gt;')&&!m.html.includes('<b>ملاحظة'));assert(!/السعداء/.test(m.html+m.text));assert.equal(m.count,3);assert(m.subject.includes('3 تقرير'));ok('email: RTL, numbers, escaping, no forbidden word');
assert(C.buildEmail({reports:[],now:NOW}).subject.includes('مفيش'));ok('empty week email');
// ---- handle
const mk=(over={})=>{const calls=[],sent=[];const env=Object.assign({CRON_SECRET:'s3cret',RESEND_API_KEY:'k',FROM_EMAIL:'a@b.c',REPORT_TO:'Info@amir-rashed.com'},over.env||{});
 const deps={env,now:()=>over.now||NOW,rpc:async(nm,a)=>{calls.push(nm);if(nm==='sawafi_weekly')return R;if(nm==='sawafi_mail_claim')return over.claim!==false;return null},
  fetch:async(u,o)=>{sent.push({u,o:JSON.parse(o.body),auth:o.headers.Authorization});return over.fail?{ok:false,status:422,json:async()=>({message:'domain not verified'})}:{ok:true,status:200,json:async()=>({id:'re_1'})}}};return{deps,calls,sent}};
let x=mk();assert.equal((await C.handle({headers:{'x-cron-secret':'bad'},body:{}},x.deps)).status,401);assert.equal(x.sent.length,0);ok('wrong secret → 401, nothing sent');
x=mk();assert.equal((await C.handle({headers:{},body:{}},x.deps)).status,401);ok('no secret → 401');
x=mk({now:new Date('2026-12-03T17:00:00Z')});let o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{}},x.deps);assert(o.body.skipped&&!x.sent.length&&!x.calls.length);ok('17:00Z in winter → skipped');
x=mk();o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{}},x.deps);assert.equal(o.status,200);assert.equal(x.sent.length,1);assert.deepEqual(x.sent[0].o.to,['Info@amir-rashed.com']);assert.equal(x.sent[0].auth,'Bearer k');assert.deepEqual(x.calls,['sawafi_weekly','sawafi_mail_claim','sawafi_mail_done']);ok('sends once to Info@amir-rashed.com via Resend');
x=mk({claim:false});o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{}},x.deps);assert(o.body.skipped&&!x.sent.length);ok('already sent this week → no duplicate');
x=mk({fail:true});o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{}},x.deps);assert.equal(o.status,502);assert(/domain not verified/.test(o.body.error));assert(x.calls.includes('sawafi_mail_release'));ok('provider failure → 502 + claim released (retry next hour)');
x=mk({env:{RESEND_API_KEY:''}});o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{}},x.deps);assert.equal(o.status,500);assert(!x.calls.includes('sawafi_mail_claim'));ok('missing config → 500 before claiming');
x=mk({now:new Date('2026-12-02T10:00:00Z')});o=await C.handle({headers:{'x-cron-secret':'s3cret'},body:{force:true,dry:true}},x.deps);assert(o.body.dry&&o.body.html&&!x.sent.length);ok('dry-run (force) returns HTML without sending');
console.log('weekly-email: '+n+' checks PASS');
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
