/* v2.9.3 — كل الخانات المطلوبة قابلة للتعديل وبتتحفظ بعد إعادة التحميل:
   باليتات وكرتون/باليت في صف الخلطة، صندوق/باليت لكل عبوة (ومقفول 14 و15 فاضيين ويتكتبوا)،
   سعر الفرزة، الهالك، سعر/عدد غطاء الباليت، وخصم الخام. الحساب ما بيتغيرش.
   شغّل: python3 -m http.server 8765 ثم node test/costs-edit-persist.e2e.js (URL=… PW=…) */
const {chromium,webkit}=require(process.env.PW||'playwright');const assert=require('assert');
const URL=(process.env.URL||'http://localhost:8765/').replace(/\/$/,'')+'/';
const E=require('../costs-core.js');
const CDEF=(()=>{const d=JSON.parse(JSON.stringify(E.DEF));E.ensureCostsCatalog(d);return d})();
const IPH={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const launch=bt=>bt.launch(bt===chromium?{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}:{});
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''));

async function seed(pg){
  await pg.goto(URL+'manifest.webmanifest');
  await pg.evaluate(C=>{
    const S=JSON.parse(JSON.stringify(C));
    S.usd=54;S.raw=11.1;S.variety='برتقال أبوسرة تلوين';S.cull=0.49;S.cullP=8;S.loss=0.035;
    S.net=24000;S.pkg=0;S.pw=0;S.date='2026-12-02';S.migCull8=1;S.migNapkin=1;
    S.cover={price:42,n:2};S.mix=[{i:0,pal:9,net:0},{i:1,pal:9,net:0}];
    localStorage.setItem('citrusCosts.v2',JSON.stringify({ver:2,t:Date.now(),S}));
  },CDEF);
}

async function typeAndKeep(pg, sel, text){
  const el=pg.locator(sel).first();
  await el.click();
  await el.fill('');
  await el.pressSequentially(text,{delay:40});
  assert.strictEqual(await el.inputValue(),text,'كتابة '+sel+' لازم تفضل "'+text+'"');
  assert.ok(await el.evaluate(e=>e===document.activeElement),'الفوكس ما يضيعش في '+sel);
  await el.blur();
  await pg.waitForTimeout(120);
}

(async()=>{
  const i14=CDEF.pk.findIndex(p=>p[0]==='كرتون مقفول 14 ك');
  const i15=CDEF.pk.findIndex(p=>p[0]==='كرتون مقفول 15 ك');
  assert.ok(i14>=0&&i15>=0,'مقفول 14/15 موجودين');
  assert.ok(!(+CDEF.pk[i14][3]>0)&&!(+CDEF.pk[i15][3]>0),'14 و15 فاضيين في الكتالوج');

  for(const bt of [chromium,webkit]){
    const b=await launch(bt);
    const ctx=await b.newContext(IPH);
    const errs=[];
    const pg=await ctx.newPage();
    pg.on('pageerror',e=>errs.push(e.message));
    pg.on('console',m=>{if(m.type()==='error'&&!/webmanifest|404|favicon/i.test(m.text()))errs.push(m.text())});
    pg.on('dialog',d=>d.accept());

    await seed(pg);
    await pg.goto(URL+'costs.html');
    await pg.waitForSelector('#mix .mixr');
    assert.match(await pg.textContent('#ver'),/v2\.9\.5/);

    /* الحقول ظاهرة ومش مقفولة */
    const sels={
      cullP:'#inputs2 input[data-k="cullP"]',
      loss:'#inputs2 input[data-k="loss"]',
      mixpal0:'input[data-mixpal="0"]',
      mixbpp0:'input[data-mixbpp="0"]',
      mixpal1:'input[data-mixpal="1"]',
      mixbpp1:'input[data-mixbpp="1"]',
      pk14:'input[data-t="pk:'+i14+':3"]',
      pk15:'input[data-t="pk:'+i15+':3"]',
      coverP:'input[data-cover="price"]',
      coverN:'input[data-cover="n"]',
      discVal:'input[data-disc="val"]',
      discQty:'input[data-disc="qty"]',
      discN:'input[data-disc="n"]'
    };
    await pg.click('#advPk summary');
    await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});
    await pg.click('#advDisc summary');
    for(const [k,sel] of Object.entries(sels)){
      const loc=pg.locator(sel).first();
      assert.strictEqual(await loc.count(),1,k+' موجود '+sel);
      assert.ok(await loc.isEditable(),k+' قابل للتعديل');
    }
    assert.strictEqual(await pg.inputValue(sels.pk14),'','مقفول 14 فاضي');
    assert.strictEqual(await pg.inputValue(sels.pk15),'','مقفول 15 فاضي');

    /* كتابة (منها قيمة بنقطة) والفوكس ما يضيعش */
    await typeAndKeep(pg,sels.cullP,'8.5');
    await typeAndKeep(pg,sels.loss,'2.5');
    await typeAndKeep(pg,sels.mixpal0,'10');
    await typeAndKeep(pg,sels.mixbpp0,'150');
    await typeAndKeep(pg,sels.mixpal1,'11');
    await typeAndKeep(pg,sels.mixbpp1,'142');
    await typeAndKeep(pg,sels.pk14,'90');
    await typeAndKeep(pg,sels.pk15,'80');
    await typeAndKeep(pg,sels.coverP,'40');
    await typeAndKeep(pg,sels.coverN,'3');
    await typeAndKeep(pg,sels.discVal,'10');
    await typeAndKeep(pg,sels.discQty,'6');
    await typeAndKeep(pg,sels.discN,'2');

    /* إعادة التحميل — القيم تفضل */
    await pg.reload();
    await pg.waitForSelector('#mix .mixr');
    await pg.click('#advPk summary');
    await pg.evaluate(()=>{const d=document.querySelector('#advSup');if(d&&!d.open)d.open=true});
    await pg.click('#advDisc summary');

    assert.strictEqual(num(await pg.inputValue(sels.cullP)),8.5,'فرزة بعد التحميل');
    assert.strictEqual(num(await pg.inputValue(sels.loss)),2.5,'هالك بعد التحميل');
    assert.strictEqual(num(await pg.inputValue(sels.mixpal0)),10,'باليت مقفول 7');
    assert.strictEqual(num(await pg.inputValue(sels.mixbpp0)),150,'كرتون/باليت الخلطة مقفول 7');
    assert.strictEqual(num(await pg.inputValue(sels.mixpal1)),11,'باليت أوبن توب');
    assert.strictEqual(num(await pg.inputValue(sels.mixbpp1)),142,'كرتون/باليت أوبن توب');
    assert.strictEqual(num(await pg.inputValue('input[data-t="pk:0:3"]')),150,'جدول العبوات مقفول 7 = خانة الخلطة');
    assert.strictEqual(num(await pg.inputValue('input[data-t="pk:1:3"]')),142,'جدول العبوات أوبن توب = خانة الخلطة');
    assert.strictEqual(num(await pg.inputValue(sels.pk14)),90,'مقفول 14 بعد التحميل');
    assert.strictEqual(num(await pg.inputValue(sels.pk15)),80,'مقفول 15 بعد التحميل');
    assert.strictEqual(num(await pg.inputValue(sels.coverP)),40,'سعر الغطاء');
    assert.strictEqual(num(await pg.inputValue(sels.coverN)),3,'عدد الغطاء');
    assert.strictEqual(num(await pg.inputValue(sels.discVal)),10,'قيمة الخصم');
    assert.strictEqual(num(await pg.inputValue(sels.discQty)),6,'كمية الخصم');
    assert.strictEqual(num(await pg.inputValue(sels.discN)),2,'عدد حاويات الخصم');

    const saved=await pg.evaluate(()=>{
      const S=JSON.parse(localStorage.getItem('citrusCosts.v2')).S;
      const i14=S.pk.findIndex(p=>p[0]==='كرتون مقفول 14 ك');
      const i15=S.pk.findIndex(p=>p[0]==='كرتون مقفول 15 ك');
      const d=(S.discBy&&S.discBy[S.variety])||{};
      return {cullP:S.cullP,loss:S.loss,mix:S.mix,pk0:S.pk[0][3],pk1:S.pk[1][3],pk14:S.pk[i14][3],pk15:S.pk[i15][3],cover:S.cover,disc:d,migCull8:S.migCull8};
    });
    assert.strictEqual(saved.cullP,8.5);
    assert.strictEqual(saved.loss,0.025);
    assert.strictEqual(+saved.mix[0].pal,10);
    assert.strictEqual(+saved.mix[1].pal,11);
    assert.strictEqual(+saved.pk0,150);
    assert.strictEqual(+saved.pk1,142);
    assert.strictEqual(+saved.pk14,90);
    assert.strictEqual(+saved.pk15,80);
    assert.strictEqual(+saved.cover.price,40);
    assert.strictEqual(+saved.cover.n,3);
    assert.strictEqual(+saved.disc.val,10);
    assert.strictEqual(+saved.disc.qty,6);
    assert.strictEqual(+saved.disc.n,2);
    assert.strictEqual(saved.migCull8,1);

    assert.deepStrictEqual(errs,[],'errors: '+errs.join(' | '));
    await b.close();
    console.log('✓ costs-edit-persist',bt.name());
  }
  console.log('costs-edit-persist passed');
})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
