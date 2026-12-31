# Klear — منصة سداد الديون والتكافل المالي المباشر (v20 Production)

منصة عربية RTL بهوية سوداء نقية، تعمل على GitHub Pages مع قاعدة بيانات وخادم **Supabase**.
لا توجد حالات أو حسابات وهمية، ولا تُحفظ بيانات المستخدمين أو الحالات أو التبرعات في المتصفح.

## الربط بالإنتاج (مرة واحدة)

1. أنشئ مشروعًا في Supabase.
2. افتح **SQL Editor** وشغّل ملف `supabase_schema.sql` كاملًا (جداول، RLS، دوال، وحاويتا تخزين `avatars` العامة و`receipts` الخاصة).
3. في **Project Settings ← API** انسخ رابط المشروع والمفتاح العام `anon`.
4. ضعهما في أعلى `supabase-client.js` مكان `[YOUR_SUPABASE_URL]` و`[YOUR_SUPABASE_ANON_KEY]`. لا تضع مفتاح `service_role` في المتصفح أبدًا.
5. في **Authentication** فعّل البريد الإلكتروني، واضبط رابط الموقع في URL Configuration.

قبل الربط تعرض المنصة بطاقة إعداد واضحة بدل أي بيانات وهمية.

## ما يعمل بعد الربط

- حسابات حقيقية: إنشاء حساب، تسجيل دخول، استعادة كلمة مرور، وجلسة محفوظة بين الصفحات.
- حالات حقيقية من قاعدة البيانات مع تعليقات وإعجاب ومشاركة وبطاقة ستوري 9:16 وبلاغات.
- تبرع مباشر صفر حيازة عبر 6 منصات رسمية بسيطة فقط: PayPal.Me بالمبلغ، Binance Pay (ID دائم + QR أو رابط)، Stripe، Wise، Revolut، IBAN/SWIFT — مع قائمة نطاقات صارمة. أُزيل الدفع التلقائي/Webhook من الواجهة في v30.
- تجربة تبرع هادئة: شكر فقط للمتبرع بلا إيصالات أو أكواد، وصاحب الحالة يسجّل المبالغ التي وصلته فعليًا من «لوحتي» عبر `record_received_donation` فيتحدث الشريط.
- ملف شخصي كامل بصورة تُرفع إلى Storage، واسم مستخدم فريد، ورابط تبرع عام نظيف `u.html?u=<username>` يعمل دون تسجيل دخول.
- باركود بشعار Klear وتصحيح أخطاء H، تحسين صياغة Kora AI بنبرتين، حائط حالات مكتملة مع رسائل شكر، وقسم رمضان مقفل تلقائيًا حتى 7 فبراير 2027 (معاينة: `?preview_ramadan=1`).
- لوحة إدارة لمن دوره `admin` في جدول `profiles`: بلاغات وتوثيق حالات.

## الصفحات

- `index.html` — الحسابات والحالات ولوحتي وتم سدادها ورمضان والإدارة.
- `profile.html` — الملف الشخصي وتفعيل رابط التبرع.
- `u.html?u=<username>` — صفحة التبرع العامة.
- `legal.html` — مركز الخصوصية والسياسات.
- `supabase_schema.sql` — مخطط قاعدة البيانات والأمان الكامل.
- `supabase-client.js` — رابط المشروع والمفتاح العام فقط.

- v25: payment return success/cancelled cards, external_tx_id idempotency, reference webhook (not deployed).
- v26: Binance Pay Merchant + NOWPayments auto-pay options in receiving methods (official-link allowlist, one-time merchant linking guide, paid/cancelled return), webhook ready for NOWPayments IPN (HMAC-SHA512) and Binance Pay (RSA cert verify) — reference only, not deployed, no secrets in browser.
- v27: real NOWPayments per owner — secure connect screen (API key + IPN secret sent only to Edge Function, AES-256-GCM encrypted in `payment_provider_secrets`, service_role-only RLS, never in browser/localStorage), `connect-nowpayments` + `create-nowpayments-payment` Edge Functions (one invoice per donation, `order_id=case/profile:<uuid>:<nonce>`, success/cancel URLs), `payment-webhook` verifies IPN with the owner's own secret and credits only on `finished`, idempotently. NOT live until: schema v27 section is run in SQL Editor, Edge secrets are set (`KLEAR_ENCRYPTION_KEY` base64-32, optional `KLEAR_PUBLIC_URL`), the three functions are deployed (`payment-webhook --no-verify-jwt`), and each owner connects their own NOWPayments account.
- v28: prominent one-time NOWPayments link card in dashboard (لوحتي) and personal profile — connected/not-connected status, quick connect, test, disconnect/relink. The link is saved encrypted on the owner's account once and applies automatically to all current and future posts and the public donation page (owner `nowpayments_connected` injects the auto-pay method at render/donate time; disconnect removes it). Edge Functions unchanged (deployed from commit 9b10b15).

- v29: unmissable NOWPayments start card at the top of dashboard (لوحتي) and personal profile, always visible even before linking or creating cases, with official “إنشاء حساب NOWPayments” link to https://nowpayments.io/, “ربط حسابي الآن” key form, and short 1-2-3 steps.

- v30: simplified payments (removed Binance Pay Merchant/NOWPayments auto-pay, webhook notes and paid/cancelled return from UI; 6 direct platforms, calm thanks card, owner records received amounts) + luxury 6-digit Email OTP in auth card (signup verifyOtp/resend 60s, recovery reset + verifyOtp + optional new password or direct entry, paste/backspace/shake). Requires Supabase Auth email templates to include {{ .Token }} and Confirm email enabled for signup OTP.
