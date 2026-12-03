# حالة التطبيق (2026-12-03، القاهرة)

اتطبّق الـ migration على مشروع **strawberry-erp** (`tbajxvopdpprnwlsilkh`، نفس منظمة أمير، خطة free) في schema **`sawafi`** فقط، بعد ما حد المشروعين المجانيين منع إنشاء مشروع جديد.
- Schemas/الجداول/الدوال/الـ policies/الـ extensions/الـ cron الموجودة (serp/public و`serp-backup`) **ما اتعدّلتش**. إثبات البصمة قبل/بعد: `e025913cec8c6304f871ec487acfaccb`.
- الـ Edge Function `sawafi-weekly-report` **ما اتنشرتش**. الـ cron **ما اتجدولش** (بستنى حساب Resend).
- التطبيق: `sync-config.js` فيه رابط المشروع + المفتاح العام (publishable). مفيش service key في الريبو.

# مزامنة التقارير + الإيميل الأسبوعي — الـ schema اتطبّق؛ الإيميل لسه مستني Resend

## الملفات
- `migrations/20261203000000_sawafi_reports_sync.sql` — schema `sawafi` (جدول reports + mail_log، RLS مقفول من غير policies) + دوال RPC.
- `functions/sawafi-weekly-report/` — Edge Function (`core.mjs` منطق نقي متختبر، `index.ts` غلاف Deno).
- `cron.sql.template` — جدولة pg_cron (الخميس 20:00 القاهرة) بسر من Vault. استبدل `<PROJECT_REF>` بس.
- في التطبيق: `sync-config.js` (رابط المشروع + المفتاح العام)، `reports-sync.js` (الطابور/المزامنة).

## نموذج الأمان
المفتاح العام (anon/publishable) في التطبيق **مش بيفتح أي جدول** (RLS من غير policies). الوصول الوحيد دوال `sawafi_put/list/purge` وكل واحدة بتطلب «رمز المزامنة»
(64 hex = 256 بت، بيتولّد على الجهاز، بيتنقل لجهاز تاني يدويًا) والسيرفر بيخزّن sha256 منه بس. دوال الأسبوعي (`sawafi_weekly`, `sawafi_mail_*`) service_role بس.
مفيش service key في التطبيق ولا في الريبو؛ الأسرار (RESEND_API_KEY, CRON_SECRET) في Supabase Secrets / Vault.

## المتبقي (Resend ثم نشر الموقع)
1. حساب Resend + توثيق النطاق `amir-rashed.com` (سجلات SPF/DKIM) + مفتاح API يتخزّن بس كسر `RESEND_API_KEY` في أسرار الـ Function (مش في الريبو).
2. أسرار الـ Function: `CRON_SECRET` (ونفس القيمة في Vault باسم `sawafi_cron_secret`)، `FROM_EMAIL`، `REPORT_TO=Info@amir-rashed.com` (+ اختياري `SEND_DOW=4`, `SEND_HOUR=20`, `APP_URL`).
3. نشر الـ Function `sawafi-weekly-report` (verify_jwt=false؛ بتتحقق من `x-cron-secret`). من غير مفاتيح Resend مش هتبعت.
4. تجربة: `{"force":true,"dry":true}` يرجّع HTML من غير إرسال، ثم `{"force":true}` يبعت فعلاً.
5. بعد نجاح الإرسال: تطبيق `cron.sql.template` (استبدل `<PROJECT_REF>` بـ `tbajxvopdpprnwlsilkh`).
6. نشر الموقع (لما أمير يقول) بعد ما `sync-config.js` يبقى في النسخة المنشورة.

## التوقيت
pg_cron بيشتغل UTC والقاهرة بتتغير (UTC+2 شتا، UTC+3 صيف). الجدول `0 17,18 * * 4` والـ Function بتبعت بس لما الساعة في القاهرة 20 والخميس، ومرة واحدة في الأسبوع (mail_log).
