// Supabase مزيّف في الذاكرة بنفس سلوك دوال الـ SQL (sawafi_put / sawafi_list) — للاختبار بس.
const http=require('http'),crypto=require('crypto');
module.exports=function start(port){
 const st={rows:{},mode:'ok',calls:[],tick:0,key:'anon-test-key'};
 const h=t=>crypto.createHash('sha256').update(t).digest('hex');
 const srv=http.createServer((req,res)=>{
  const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST,OPTIONS'};
  if(req.method==='OPTIONS'){res.writeHead(204,cors);return res.end()}
  let b='';req.on('data',c=>b+=c);req.on('end',()=>{
   const send=(c,o)=>{res.writeHead(c,Object.assign({'Content-Type':'application/json'},cors));res.end(JSON.stringify(o))};
   const fn=(req.url.match(/\/rest\/v1\/rpc\/(\w+)/)||[])[1];st.calls.push({fn,key:req.headers.apikey,auth:req.headers.authorization});
   if(st.mode==='500')return send(500,{message:'boom'});
   if(st.mode==='hang')return;
   if(req.headers.apikey!==st.key)return send(401,{message:'Invalid API key'});
   let a={};try{a=JSON.parse(b||'{}')}catch(e){return send(400,{message:'bad json'})}
   if(!/^[0-9a-f]{64}$/.test(a.p_token||''))return send(400,{message:'bad_token'});
   const o=h(a.p_token);st.rows[o]=st.rows[o]||{};
   if(fn==='sawafi_put'){let n=0;for(const r of a.p_reports){const x=st.rows[o][r.id];if(!x||r.u>=x.u){st.rows[o][r.id]=Object.assign({},r,{deleted:!!r.deleted,server_at:new Date(1.8e12+(++st.tick)*1000).toISOString()});}n++}return send(200,{ok:n})}
   if(fn==='sawafi_list'){let L=Object.values(st.rows[o]).sort((x,y)=>x.server_at<y.server_at?-1:x.server_at>y.server_at?1:x.id<y.id?-1:1);
    if(a.p_since_at)L=L.filter(r=>r.server_at>a.p_since_at||(r.server_at===a.p_since_at&&r.id>(a.p_since_id||'')));return send(200,L.slice(0,a.p_limit||100))}
   send(404,{message:'no fn'})});});
 return new Promise(r=>srv.listen(port||0,'127.0.0.1',()=>r({st,url:'http://127.0.0.1:'+srv.address().port,stop:()=>srv.close(),owners:()=>Object.keys(st.rows)})));
};
