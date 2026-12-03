/* v2.9.6 — «عدد لا نهائي من التقارير»: نحفظ 520 تقرير بالزرار الحقيقي (احفظ كتقرير جديد) على 390px، نعيد التحميل، كلهم يظهروا،
   وبعدين إعادة تسمية/فتح/نسخة/حذف/تصدير/استيراد على الكمية دي. Chromium + WebKit. شغّل: URL=… PW=… node test/reports-500.e2e.js */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');const fs=require('fs');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';const N=+(process.env.N||520);
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
(async()=>{for(const bt of [chromium,webkit]){const name=bt.name();const b=await launch(bt);const ctx=await b.newContext(Object.assign({acceptDownloads:true},IPH));
 const errs=[];const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.goto(URL+'reports.html');await pg.waitForSelector('#cur b');
 const t0=Date.now();
 for(let i=1;i<=N;i++){await pg.fill('#nm','تقرير '+i);await pg.fill('#nt','ملاحظة '+i);
  await pg.evaluate(()=>document.querySelector('#bSave').click());
  await pg.waitForFunction(k=>new RegExp('اتحفظ «تقرير '+k+'»').test(document.querySelector('#msg').textContent),i,{timeout:15000})}
 console.log(name,'saved',N,'in',((Date.now()-t0)/1000).toFixed(0)+'s');
 await pg.reload();await pg.waitForSelector('.rp-item',{timeout:20000});
 assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),N,'كلهم ظاهرين');assert.strictEqual((await pg.textContent('#cnt')).trim(),N+' تقرير');
 const names=await pg.$$eval('.rp-item .rp-h b',L=>L.map(x=>x.textContent));assert.strictEqual(new Set(names).size,N,'من غير تكرار');
 assert.strictEqual(names[0],'تقرير '+N,'الأحدث فوق');
 const inIdb=await pg.evaluate(()=>new Promise(r=>{const o=indexedDB.open('sawafi-reports',1);o.onsuccess=()=>{const q=o.result.transaction('r').objectStore('r').count();q.onsuccess=()=>r(q.result)}}));assert.strictEqual(inIdb,N,'في IndexedDB');
 /* بحث */
 await pg.fill('#q','تقرير 417');assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),1);await pg.fill('#q','');
 /* إعادة تسمية */
 const it=pg.locator('.rp-item',{hasText:'ملاحظة 250'}).first();await it.locator('[data-a="ren"]').click();await pg.fill('.rp-item [data-ed="name"]','اسم جديد 250');await pg.click('.rp-item [data-a="edok"]');
 await pg.waitForSelector('.rp-item >> text=اسم جديد 250');assert.strictEqual(await pg.$$eval('.rp-item',L=>L.length),N);
 /* نسخة + حذف */
 await pg.locator('.rp-item',{hasText:'اسم جديد 250'}).locator('[data-a="dup"]').click();await pg.waitForFunction(n=>document.querySelectorAll('.rp-item').length===n,N+1,{timeout:15000});
 await pg.locator('.rp-item',{hasText:'(نسخة)'}).locator('[data-a="del"]').click();await pg.waitForFunction(n=>document.querySelectorAll('.rp-item').length===n,N,{timeout:15000});
 await pg.locator('.rp-item',{hasText:'تقرير 1 '}).first().locator('[data-a="del"]').click().catch(()=>{});
 /* تصدير */
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#bExp')]);const fp='/tmp/r500-'+name+'.json';await dl.saveAs(fp);const J=JSON.parse(fs.readFileSync(fp,'utf8'));
 const cnt=await pg.$$eval('.rp-item',L=>L.length);assert.strictEqual(J.reports.length,cnt);assert.ok(cnt>=N-1);
 /* استيراد على جهاز جديد */
 const c2=await b.newContext(IPH);const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('2 '+e.message));await p2.goto(URL+'reports.html');await p2.waitForSelector('#list');
 await p2.setInputFiles('#fImp',fp);await p2.waitForFunction(n=>document.querySelectorAll('.rp-item').length===n,cnt,{timeout:60000});assert.match(await p2.textContent('#msg'),new RegExp(cnt+' جديد'));
 await p2.setInputFiles('#fImp',fp);await p2.waitForFunction(()=>/موجود قبل كده/.test(document.querySelector('#msg').textContent),null,{timeout:60000});assert.strictEqual(await p2.$$eval('.rp-item',L=>L.length),cnt,'مفيش تكرار');
 /* فتح واحد منهم (خد قرار) */
 await p2.locator('.rp-item',{hasText:'تقرير 333'}).first().locator('[data-a="dec"]').click();await p2.waitForURL(/index\.html/);await p2.waitForSelector('#be .be-main b');await c2.close();
 assert.deepStrictEqual(errs,[],errs.join('|'));await b.close();console.log('✓ reports-500',name,N,'saved/reloaded/renamed/dup/deleted/exported('+J.reports.length+')/imported')}})();
