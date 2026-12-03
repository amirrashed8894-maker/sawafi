/* يتأكد إن حارس المزامنة بيفضّي SAWAFI_SYNC على صفحة التقارير، فما فيش كتابة لسيرفر حي. */
const {chromium,webkit}=require('./helpers/pw');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
(async()=>{for(const bt of [chromium,webkit]){const b=await launch(bt);const ctx=await b.newContext();const pg=await ctx.newPage();
 await pg.goto(URL+'reports.html');await pg.waitForSelector('body');
 const cfg=await pg.evaluate(()=>window.SAWAFI_SYNC||null);
 assert.ok(cfg,'SAWAFI_SYNC missing');
 assert.strictEqual(cfg.url,'','live url leaked: '+cfg.url);
 assert.strictEqual(cfg.key,'','live key leaked');
 await b.close();console.log('✓ sync-guard',bt.name())}
 console.log('sync-guard passed')})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
