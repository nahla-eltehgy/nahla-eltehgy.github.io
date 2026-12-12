مفتاح توقيع تطبيق نحلة التهجي (أندرويد) — نسخة مشفّرة

ما هذا الملف؟
هذا هو مفتاح التوقيع (keystore) الخاص بتطبيق الأندرويد، محفوظًا مشفّرًا. الملف الأصلي غير موجود في المستودع ولا على أي موقع عام. أي تحديث للتطبيق يجب أن يُوقّع بنفس هذا المفتاح، وإلا رفض أندرويد تثبيته فوق النسخة الموجودة.

الملف: android-signing/nahla-android-pilot.jks.enc
التشفير: AES-256-CBC مع PBKDF2 (200000 دورة). لا يمكن فتحه بدون كلمة السر.
بصمة الملف المشفّر (sha256): 87eae36a20c14735b938f324996d9b1b3ed3eb7f488d06f4600c65efcfab7faa

أين كلمات السر؟
كلها في خزنة الحساب (Vault)، وليست في هذا المستودع:
- كلمة سر فك تشفير الملف: "Nahla Android pilot: keystore recovery passphrase"
- كلمة سر المخزن: "Nahla Android pilot: keystore password"
- كلمة سر المفتاح (alias nahla-pilot): "Nahla Android pilot: key password (alias nahla-pilot)"

اسم التطبيق البرمجي (package) يجب أن يبقى كما هو:
com.nahlaeltehgy.spellingbee.pilot

بصمة الشهادة (SHA-256) يجب أن تطابق تمامًا:
89:DC:2B:A0:BD:86:D7:83:66:B5:C4:CD:9B:2A:0E:97:70:06:89:4B:03:E3:F2:D6:05:2B:8E:94:14:78:3D:D4
لو اختلفت البصمة، لن يُقبل التحديث فوق النسخة المثبتة، وسيُطلب من المستخدم إلغاء التثبيت وإعادة التثبيت.

طريقة فك التشفير (على جهاز فيه openssl):
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in nahla-android-pilot.jks.enc -out nahla-android-pilot.jks
ثم تُدخل كلمة السر من الخزنة عند الطلب.
