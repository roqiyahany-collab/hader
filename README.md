# منصة حاضر (Hader)

منصة إلكترونية لإدارة وعرض الفعاليات (الورش، المحاضرات، واللقاءات)، تتيح للزوار استعراض الفعاليات المتاحة والتسجيل فيها أونلاين، مع لوحة تحكم للمنظم (Admin Dashboard) لإدارة الفعاليات ومتابعة المسجلين.

---

## المتطلبات الأساسية

- **Node.js** (الإصدار 18 أو أحدث)
- **MongoDB** (محلي أو MongoDB Atlas)

---

## هيكل المشروع

- `server.js`: نقطة تشغيل السيرفر، ربط MongoDB، وتقديم ملفات الواجهة ومسارات الـ API.
- `seed.js`: سكربت لإضافة 3 فعاليات تجريبية إلى قاعدة البيانات.
- `models/`: نماذج Mongoose (`Event.js` و `Registration.js`).
- `middleware/`: التحقق من جلسة دخول الأدمن عبر signed `httpOnly` cookie (`auth.js`).
- `routes/`: مسارات الـ API للزوار (`events.js`) وللأدمن (`admin.js`).
- `utils/`: دوال التحقق من المدخلات وحساب الأماكن المتاحة (`eventHelpers.js`).
- `public/`: صفحات الموقع الخمس بواجهة عربية (RTL) متجاوبة مع الموبايل والكمبيوتر.

---

## خطوات التشغيل المحلي

1. **تثبيت الاعتماديات:**

   ```bash
   npm install
   ```

2. **إعداد متغيرات البيئة:**

   انسخ ملف `.env.example` إلى ملف جديد باسم `.env` وأضف القيم المناسبة:

   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/hader
   ADMIN_PASSWORD=your_strong_admin_password
   SESSION_SECRET=your_long_random_session_secret
   ```

3. **إضافة البيانات التجريبية (3 فعاليات):**

   ```bash
   npm run seed
   ```

4. **تشغيل السيرفر:**

   ```bash
   npm start
   ```

5. افتح المتصفح على الرابط:

   - الموقع للزوار: `http://localhost:3000`
   - تسجيل دخول الأدمن: `http://localhost:3000/admin-login.html`

---

## النشر على Railway

1. ارفع المشروع إلى مستودع Git (ملف `.gitignore` يستبعد `node_modules` و `.env` تلقائياً).
2. أنشئ مشروعاً جديداً على Railway واربطه بالمستودع.
3. أضف متغيرات البيئة التالية في إعدادات Railway:
   - `MONGODB_URI`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
   - (يتم تعيين `PORT` تلقائياً بواسطة Railway).
4. أمر التشغيل الافتراضي هو `npm start` (`node server.js`).
5. بعد النشر يمكنك تشغيل `npm run seed` لمرة واحدة لإضافة الفعاليات التجريبية.
