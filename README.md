# ZAWQ — For Finishing and Decoration

موقع **زوق (ZAWQ)** لخدمات التشطيبات والتنظيف في الساحل الشمالي (العلمين الجديدة وسيدي عبدالرحمن) — بمواعيد وبحجز مسبق.

## التشغيل المحلي

```bash
npm start
```

افتح `http://localhost:3000` على الجهاز أو رابط الشبكة المحلية على الموبايل.

## تعديل رقم واتساب والباقات والصور

كل البيانات الأساسية موجودة في [`data/content.json`](./data/content.json):
- `contact.whatsappNumber`: رقم واتساب بصيغة دولية بدون `+` (مثال: `2010XXXXXXXX`).
- `packages`: الباقات الثلاثة (الاسم، الوصف، 3 نقط، السعر).
- `beforeAfter`: مسارات صور قبل وبعد داخل `assets/images/`.

## الهيكل

```text
zouq/
├── index.html
├── data/content.json
├── assets/
│   ├── css/styles.css
│   ├── js/app.js
│   ├── icons/favicon.svg
│   └── images/
│       ├── zawq-logo.png
│       ├── zawq-logo-motif.png
│       └── zawq-logo-white.png
├── server.mjs
└── scripts/check-budget.mjs
```
