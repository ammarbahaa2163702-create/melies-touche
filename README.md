# متجر Mélie's Touche — دليل التشغيل والإعداد

متجر إلكتروني لمستحضرات الشفاه (ليب جلوس، ليب أويل، ليب بالم) مع دعم كامل للغة العربية (RTL) والإنجليزية (LTR)، ولوحة تحكم عربية لإدارة المنتجات والشيدز والأحجام والطلبات، مع إتمام الطلب والدفع عبر واتساب.

---

## 1. التشغيل المحلي (Local Development)

1. تأكد من تثبيت Node.js (الإصدار 18 أو أحدث).
2. ثبّت الحزم المطلوبة:
   ```bash
   npm install
   ```
3. أنشئ ملف `.env` انطلاقاً من `.env.example` (اختياري للمعاينة المحلية؛ فالموقع يعمل تلقائياً بوضع المعاينة المحلي إذا لم يتم ضبط مفاتيح Supabase):
   ```bash
   cp .env.example .env
   ```
4. شغّل الخادم المحلي:
   ```bash
   npm run dev
   ```
5. للبناء النهائي (Production Build):
   ```bash
   npm run build
   ```

---

## 2. إعداد Supabase (قاعدة البيانات، الصور، والحماية)

1. أنشئ مشروعاً جديداً على [Supabase](https://supabase.com).
2. افتح **SQL Editor** داخل لوحة Supabase، وانسخ محتوى الملف `supabase/schema.sql` ونفّذه بالكامل.
   - يقوم السكربت بإنشاء الجداول (`categories`, `products`, `product_images`, `product_sizes`, `product_shades`, `orders`, `site_settings`).
   - يفعّل سياسات الأمان **RLS** بحيث يقرأ الزوار المنتجات النشطة فقط، ويُسمح لهم بإرسال الطلبات (`orders`)، بينما التعديل والحذف وقراءة الطلبات متاحة لحساب المالكة المسجل فقط.
   - ينشئ حاوية التخزين `media` لرفع الصور بصيغة WebP.
3. *(اختياري)* لإضافة بيانات تجريبية أولية في قاعدة البيانات، نفّذ محتوى `supabase/seed.sql` من الـ SQL Editor. يمكنكِ حذف جميع البيانات التجريبية لاحقاً بضغطة واحدة من لوحة التحكم.

---

## 3. إنشاء حساب المالكة وحماية لوحة التحكم

1. من لوحة Supabase، اذهب إلى **Authentication → Providers → Email**.
2. تأكد من تعطيل خيار **Allow new users to sign up** (أو إغلاق التسجيل العام) حتى لا يتمكن أي زائر من إنشاء حساب إداري.
3. اذهب إلى **Authentication → Users → Add user** وأنشئ حساباً ببريد المالكة وكلمة مرور قوية.
4. يمكنكِ إضافة أي مديرة أخرى لاحقاً بنفس الطريقة من قائمة Users.

---

## 4. متغيرات البيئة (Environment Variables)

أضف القيم التالية في ملف `.env` محلياً وفي إعدادات الاستضافة (Vercel / Netlify):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

---

## 5. النشر على Vercel أو Netlify

### Vercel
- اربط المستودع أو ارفع المشروع.
- أمر البناء: `npm run build`، مجلد الإخراج: `dist`.
- أضف متغيرات البيئة `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY`.
- ملف `vercel.json` غير مطلوب أو يمكن إضافة إعادة توجيه SPA إلى `/index.html` عند الحاجة (مرفق `public/robots.txt` و`public/sitemap.xml`).

### Netlify
- أمر البناء: `npm run build`، مجلد النشر: `dist`.
- أضف قاعدة إعادة توجيه `/* /index.html 200` لدعم روابط React Router.
- أضف متغيرات البيئة المذكورة أعلاه.

---

## 6. دليل صاحبة المتجر

راجعي ملف [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) لشرح مبسّط خطوة بخطوة لإدارة المتجر من الموبايل.
