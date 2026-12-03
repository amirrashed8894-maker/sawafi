/* حارس المزامنة لاختبارات المتصفح: أي سياق Playwright بياخد SAWAFI_SYNC={url:'',key:''}
   وملف sync-config.js بيتبدّل بنسخة فاضية، عشان الاختبار ما يكتبش في مشروع Supabase الحقيقي (v2.9.8 حط رابط حي).
   اختبار بيعمل mock صريح (addInitScript بعد newContext، أو route على sync-config.js) يفضل شغّال:
   الـ init اللاحق بيتكتب فوق الفاضي، ونسخة الملف الفاضية بتستخدم || فما تمسحهوش.
   الاستخدام: const {chromium,webkit}=require('./helpers/pw'); بدل require(process.env.PW||'playwright') */
const pw=require(process.env.PW||'playwright');
const EMPTY="window.SAWAFI_SYNC=window.SAWAFI_SYNC||{url:'',key:''};\n";
const ROUTE=/sync-config\.js(\?|$)/;
async function silence(ctx){
  await ctx.addInitScript(()=>{window.SAWAFI_SYNC={url:'',key:''}});
  await ctx.route(ROUTE,r=>r.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:EMPTY}));
}
function guardBrowser(b){
  if(b.__sawafiSyncGuard)return b;
  const origCtx=b.newContext.bind(b);
  b.newContext=async function(opts){
    const ctx=await origCtx(opts||{});
    await silence(ctx);
    return ctx;
  };
  const origPage=b.newPage.bind(b);
  b.newPage=async function(opts){
    const p=await origPage(opts);
    if(!p.context().__sawafiSilenced){await silence(p.context());p.context().__sawafiSilenced=1}
    return p;
  };
  b.__sawafiSyncGuard=1;
  return b;
}
function guardLauncher(bt){
  if(!bt||bt.__sawafiSyncGuard)return bt;
  const orig=bt.launch.bind(bt);
  bt.launch=async function(opts){return guardBrowser(await orig(opts))};
  if(typeof bt.connect==='function'){
    const oc=bt.connect.bind(bt);
    bt.connect=async function(opts){return guardBrowser(await oc(opts))};
  }
  bt.__sawafiSyncGuard=1;
  return bt;
}
for(const n of ['chromium','webkit','firefox']){if(pw[n])guardLauncher(pw[n])}
module.exports=pw;
module.exports.silence=silence;
module.exports.guardBrowser=guardBrowser;
