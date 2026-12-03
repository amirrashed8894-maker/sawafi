// يشغّل migration على Postgres حقيقي في الذاكرة (PGlite) ويتأكد: RLS مقفول، الرمز بيعزل، الأحدث يكسب، الحذف بيوصل، الصلاحيات.
// بيتخطّى لو PGlite مش موجود (PGLITE=/path/to/node_modules/@electric-sql/pglite أو npm i @electric-sql/pglite).
const fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
  let mod;
  try{mod=await import(process.env.PGLITE?require('path').join(process.env.PGLITE,'dist/index.js'):'@electric-sql/pglite');}
  catch(e){console.log('SKIP sync-sql (no PGlite)');return;}
  const db=new mod.PGlite();
  await db.exec("create role anon nologin; create role authenticated nologin; create role service_role nologin;");
  await db.exec(fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261203000000_sawafi_reports_sync.sql'),'utf8'));
  const T1='a'.repeat(64),T2='b'.repeat(64);
  const rep=(id,u,x={})=>Object.assign({id,name:'n'+id,note:'',t:1,u,ver:'2.9.7',data:{k:'v'},sum:{variety:'x',profit:5}},x);
  const call=async(role,sql,p)=>{await db.exec('set role '+role);try{return (await db.query(sql,p)).rows[0];}finally{await db.exec('reset role');}};
  let n=0;const ok=m=>{n++;console.log('  ok',m);};
  // 1 رمز غلط
  await assert.rejects(call('anon',"select public.sawafi_put('short','[]'::jsonb)"),/bad_token/);ok('bad token rejected');
  // 2 حفظ + قراءة
  let r=await call('anon',"select public.sawafi_put($1,$2::jsonb) r",[T1,JSON.stringify([rep('a',100),rep('b',100)])]);
  assert.equal(r.r.ok,2);
  let l=(await call('anon',"select public.sawafi_list($1) r",[T1])).r;assert.equal(l.length,2);ok('put+list');
  // 3 عزل بين الرموز
  l=(await call('anon',"select public.sawafi_list($1) r",[T2])).r;assert.equal(l.length,0);ok('token isolation');
  // 4 الأحدث يكسب
  await call('anon',"select public.sawafi_put($1,$2::jsonb)",[T1,JSON.stringify([rep('a',50,{name:'OLD'})])]);
  l=(await call('anon',"select public.sawafi_list($1) r",[T1])).r;assert.equal(l.find(x=>x.id==='a').name,'na');
  await call('anon',"select public.sawafi_put($1,$2::jsonb)",[T1,JSON.stringify([rep('a',200,{name:'NEW'})])]);
  l=(await call('anon',"select public.sawafi_list($1) r",[T1])).r;assert.equal(l.find(x=>x.id==='a').name,'NEW');ok('newest wins');
  // 5 حذف = tombstone
  await call('anon',"select public.sawafi_put($1,$2::jsonb)",[T1,JSON.stringify([{id:'b',u:300,t:1,deleted:true}])]);
  l=(await call('anon',"select public.sawafi_list($1) r",[T1])).r;const b=l.find(x=>x.id==='b');assert(b.deleted&&Object.keys(b.data).length===0);ok('tombstone');
  // 6 ترقيم الصفحات بالـ cursor
  const many=[];for(let i=0;i<30;i++)many.push(rep('m'+i,1000+i));
  await call('anon',"select public.sawafi_put($1,$2::jsonb)",[T2,JSON.stringify(many)]);
  let seen=new Set(),cur={at:null,id:''};
  for(let g=0;g<20;g++){const p=(await call('anon',"select public.sawafi_list($1,$2,$3,7) r",[T2,cur.at,cur.id])).r;if(!p.length)break;p.forEach(x=>seen.add(x.id));const e=p[p.length-1];cur={at:e.server_at,id:e.id};}
  assert.equal(seen.size,30);ok('cursor paging, no skipped rows (ties)');
  // 7 anon ما يقدرش يقرا الجدول مباشرة ولا يشغّل دوال service_role
  await assert.rejects(call('anon',"select * from sawafi.reports"),/permission denied/);ok('direct table access denied');
  await assert.rejects(call('anon',"select public.sawafi_weekly(0)"),/permission denied/);ok('anon cannot call weekly');
  // 8 weekly + mail claim
  let w=(await call('service_role',"select public.sawafi_weekly(150) r")).r;assert.equal(w.length,1+30);ok('weekly (excludes deleted)');
  assert.equal((await call('service_role',"select public.sawafi_mail_claim('2026-12-03') r")).r,true);
  assert.equal((await call('service_role',"select public.sawafi_mail_claim('2026-12-03') r")).r,false);ok('mail claim once per week');
  await call('service_role',"select public.sawafi_mail_release('2026-12-03')");
  assert.equal((await call('service_role',"select public.sawafi_mail_claim('2026-12-03') r")).r,true);ok('release after failure');
  // 9 purge
  assert.equal((await call('anon',"select public.sawafi_purge($1) r",[T2])).r.deleted,30);ok('purge');
  console.log('sync-sql: '+n+' checks PASS');
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
