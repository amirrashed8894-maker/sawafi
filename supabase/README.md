# مزامنة التقارير + الإيميل الأسبوعي (v2.9.7) — مجهّز، **لسه ما اتطبّقش على أي مشروع**

## الملفات
- `migrations/20261203000000_sawafi_reports_sync.sql` — schema `sawafi` (جدول reports + mail_log، RLS مقفول من غير policies) + دوال RPC.
- `functions/sawafi-weekly-report/` — Edge Function (`core.mjs` منطق نقي متختبر، `index.ts` غلاف Deno).
- `cron.sql.template` — جدولة pg_cron (الخميس 20:00 القاهرة) بسر من Vault. استبدل `<PROJECT_REF>` بس.
- في التطبيق: `sync-config.js` (رابط المشروع + المفتاح العام)، `reports-sync.js` (الطابور/المزامنة).

## نموذج الأمان
المفتاح العام (anon/publishable) في التطبيق **مش بيفتح أي جدول** (RLS من غير policies). الوصول الوحيد دوال `sawafi_put/list/purge` وكل واحدة بتطلب «رمز المزامنة»
(64 hex = 256 بت، بيتولّد على الجهاز، بيتنقل لجهاز تاني يدويًا) والسيرفر بيخزّن sha256 منه بس. دوال الأسبوعي (`sawafi_weekly`, `sawafi_mail_*`) service_role بس.
مفيش service key في التطبيق ولا في الريبو؛ الأسرار (RESEND_API_KEY, CRON_SECRET) في Supabase Secrets / Vault.

## ترتيب التطبيق (بعد الموافقة)
1. مشروع Supabase (انظر تقرير T-9 للاختيار) ← تطبيق الـ migration.
2. أسرار الـ Function: `CRON_SECRET`, `RESEND_API_KEY`, `FROM_EMAIL`, `REPORT_TO=Info@amir-rashed.com` (+ اختياري `SEND_DOW=4`, `SEND_HOUR=20`, `APP_URL`).
3. نشر الـ Function (verify_jwt=false لأنها بتتحقق من `x-cron-secret`).
4. `cron.sql.template` (يتخزّن سر الـ cron في Vault).
5. تجربة: استدعاء الـ Function بـ `{"force":true,"dry":true}` يرجّع HTML من غير إرسال، ثم `{"force":true}` يبعت فعلاً.
6. وضع الرابط والمفتاح العام في `sync-config.js` ← نشر التطبيق.

## التوقيت
pg_cron بيشتغل UTC والقاهرة بتتغير (UTC+2 شتا، UTC+3 صيف). الجدول `0 17,18 * * 4` والـ Function بتبعت بس لما الساعة في القاهرة 20 والخميس، ومرة واحدة في الأسبوع (mail_log).
