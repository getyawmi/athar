# إشعارات أثر اليومية

المواعيد الخمسة (بتوقيت القاهرة) في `worker.js` وفي `reminders.js` في التطبيق،
وبيوصلوا كإشعارات على التليفون حتى لو التطبيق مقفول.

- المرسِل: `worker.js` على Cloudflare Workers، بكرون كل دقيقة، مجاني
  (١٤٤٠ طلب في اليوم من حد ١٠٠ ألف). مش على جيت هاب أكشنز: جدولتهم اتأخرت
  ساعتين في التجربة الحقيقية، فالمواعيد كانت هتضيع.
- الاشتراك في سرّ الـ worker اسمه `SUBSCRIPTION`، ومعه `VAPID_PRIVATE_KEY`
  و`TEST_KEY`. مفيش أي بيانات جهاز في المستودع ولا في اللوج ولا في أرتيفاكت.
- كل دقيقة الـ worker بيبص على وقت القاهرة، وبيبعت لو دخل في أول ١٠ دقايق من
  موعد، عند الدقيقة ٠ و٥ بس. التكرار مش بيزعج: نفس الإشعار بيتحدّث في الشاشة.

## النشر

```
cd push && CLOUDFLARE_API_TOKEN=... npx wrangler deploy
```

## تفعيل جهاز

الكود اللي بيطلع من التطبيق (زرار «انسخ الكود») هو base64url لجيسون فيه
`{endpoint, keys:{p256dh, auth}}`. بيتحط زي ما هو، من غير فكّ:

```
printf '%s' '<code>' | npx wrangler secret put SUBSCRIPTION
```

للتصفير: خلّي السرّ `[]`. الكود خاص بجهاز صاحبه، ومايتنشرش في أي مكان عام.

## فحص

```
curl https://athar-push.<account>.workers.dev/health
curl "https://athar-push.<account>.workers.dev/test?key=<TEST_KEY>&slot=morning"
```

## ملاحظة

مفيش اشتراك ولا مفاتيح في أسرار المستودع على جيت هاب، ومفيش أي أثر لإرسال من
GitHub Actions. لو لقيت سرّ قديم اسمه `SUBSCRIPTION_JSON` أو
`VAPID_PRIVATE_KEY` في Settings ← Secrets and variables ← Actions، فهو بقايا
من نسخة قديمة ومالوش لازمة: الإرسال بقى من الـ worker، والاشتراك في سرّ
الـ worker اسمه `SUBSCRIPTION`. مايتحطش اشتراك جهاز في المستودع.
