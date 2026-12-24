/* نموذج يدوي مستقل لتكلفة الطن (من الصيغ المكتوبة في تعليقات المحرّك، مش بيستدعي costs-core).
   in: S (نفس حقول صفحة التكاليف) → {ton, packs:[{name,ton,net}], net, tonAll, cont, bankPerTon, disc} */
module.exports=function hand(S){
 const pk=S.pk,sup=S.sup.reduce((a,x)=>a+(+x[1]||0),0),wv=S.var.find(x=>x[0]===S.variety),wash=wv?+wv[1]:0;
 /* حصص الحاوية */
 let slices;
 if(Array.isArray(S.mix)&&S.mix.length>=2){slices=S.mix.map(m=>({i:m.i,pal:m.pal}))}
 else slices=[{i:S.pkg,pal:+S.pal1>0?+S.pal1:21}];
 slices.forEach(s=>{const p=pk[s.i];s.p=p;s.net=(s.pal>0&&p[2]>0&&p[3]>0)?s.pal*p[3]*p[2]:0});
 let net=slices.reduce((a,s)=>a+s.net,0);if(!(net>0))net=S.net;
 const T=net/1000,sm=S.sm||{},share=+sm.p||0;
 const loss=S.loss,cull=S.cull,raw=S.raw,cullP=S.cullP;
 /* سوبرماركت */
 let smOn=false,kgT=0,boxes=0,gross=0,rev=0,boxC=0,netRevT=0;
 if(share>0){const b=(sm.bx||[['',18,15,0.65],['',13.5,7.5,0.8]])[sm.box||0],bn=b[2],tare=b[3],exp=1-cull-share;
  if(bn>0&&exp>1e-9&&loss<1){smOn=true;kgT=1000*share/exp;boxes=kgT/bn;gross=boxes*(bn+tare);rev=(sm.basis==='box')?boxes*sm.price:gross*sm.price;boxC=boxes*(b[1]+(+sm.oth||0));netRevT=rev-boxC}}
 const cullEff=cull+(smOn?share:0);
 const rawNeed=net/((1-loss)*(1-cullEff)),lossKg=rawNeed*loss,after=rawNeed-lossKg;
 const cullKg=after*cull,smKg=smOn?after*share:0;
 const buy=1000*raw,lossC=lossKg*raw/T,cullC=cullKg*(raw-cullP)/T,smC=smOn?(smKg*raw-netRevT*T)/T:0;
 const rawT=buy+lossC+cullC+smC;
 /* عبوات + غطاء باليت */
 const takes=p=>{const m=S.coverBy;if(m&&Object.prototype.hasOwnProperty.call(m,p[0])&&m[p[0]]!=null&&m[p[0]]!=='')return !!m[p[0]];return !['كرتون مقفول 7 ك','كرتون مقفول 14 ك','كرتون مقفول 15 ك'].includes(p[0])};
 const cv=S.cover||{},cvPrice=cv.price!=null?+cv.price:42,cvN=cv.n!=null?+cv.n:2,cvOn=!(cv.on===false)&&cvPrice>0&&cvN>0;
 let discPerTon=0,D={on:false};
 slices.forEach(s=>{const packed=Math.ceil(s.net/s.p[2]),bought=Math.ceil(packed*(1+S.pw));s.pkgC=s.net>0?bought*s.p[1]/(s.net/1000):0;
  const pn=s.p[2]*s.p[3];s.cover=(cvOn&&takes(s.p)&&pn>0)?cvPrice*cvN/(pn/1000):0;
  s.ton=rawT+s.pkgC+sup+wash+s.cover});
 const tn=slices.reduce((a,s)=>a+s.net,0);
 let ton=slices.reduce((a,s)=>a+s.ton*s.net/1000,0)/(tn/1000);
 /* خصم الخام */
 const d=S.discBy&&S.discBy[S.variety];
 if(d&&+d.val>0){const typ=d.typ||'kg',val=+d.val,qty=+d.qty||0,n=Math.max(1,Math.floor(+d.n||1));
  const okq=typ==='tot'||qty>0;let bad=(typ==='pct'&&val>100)||!okq;
  if(!bad){const rawNeedN=rawNeed*n/1000;let q=qty;if(q>0&&q>rawNeedN+1e-9)q=rawNeedN;
   let tot=typ==='kg'?q*1000*val:typ==='pct'?q*1000*raw*val/100:(qty>0?val*(q/qty):val);
   if(tot>0){discPerTon=tot/n/T;D={on:true,typ,val,qty,n,tot}}}}
 ton-=discPerTon;slices.forEach(s=>s.ton-=discPerTon);
 const p=(S.bank!=null&&S.bank!==''&&isFinite(+S.bank)&&+S.bank>=0&&+S.bank<100?+S.bank:0)/100;   /* v2.9.10: الافتراضي صفر */
 const bankPerTon=ton*p;
 return {ton,tonAll:ton+bankPerTon,bankPerTon,cont:ton*T,contAll:(ton+bankPerTon)*T,net,T,rawT,
  packs:slices.map(s=>({name:s.p[0],ton:s.ton,net:s.net,pal:s.pal})),disc:D,discPerTon,nC:Math.max(1,Math.floor(+S.nC)||1)};
};
