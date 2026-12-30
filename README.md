# وِرْد — Wird

منصة عربية لإنشاء مقاطع تلاوة قرآنية قصيرة (حتى ١٥٠ ثانية) بأبعاد 9:16 و1:1 و16:9، وتصديرها بصيغة MP4 داخل المتصفح دون حساب. مبنيّة بـ Next.js 16 وReact 19 وNeon Postgres.

## المتطلبات

- Node.js 24+
- pnpm
- قاعدة بيانات Neon Postgres (`DATABASE_URL`)
- متغيرات Quran Foundation (`QF_CLIENT_ID`, `QF_CLIENT_SECRET`, ...)

## التشغيل المحلي

```bash
pnpm install
cp .env.example .env.local   # ثم املأ القيم
pnpm db:migrate              # تشغيل ترحيلات قاعدة البيانات
pnpm db:seed-media           # استيراد مكتبة الوسائط الأساسية إلى القاعدة
pnpm dev
```

## لوحة التحكم (`/admin`)

لوحة تحكم محمية لإدارة:

- **زاد الانتظار**: إضافة وتعديل وحذف الأحاديث والموضوعات وإظهارها/إخفاءها.
- **مكتبة الوسائط**: رفع صور وفيديوهات من الجهاز (على أجزاء آمنة)، إضافة روابط خارجية، تعديل البيانات، إخفاء أو حذف الوسائط، وإدارة التصنيفات.
- **إعدادات الموقع**: البريد والهاتف وواتساب وحسابات التواصل الاجتماعي والإعلان العلوي، وتنعكس مباشرة في التذييل وصفحة التواصل.

### إعداد بيانات الدخول

أضف إلى متغيرات البيئة (محليًا في `.env.local` وعلى منصة الاستضافة):

```bash
# Generate a strong password + scrypt hash (copy the printed hash)
pnpm admin:password
# Or choose the password yourself
pnpm admin:password -- "كلمة-مرور-قوية"

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=scrypt$...
ADMIN_SESSION_SECRET=<32+ random bytes, base64url>
```

يمكن توليد `ADMIN_SESSION_SECRET` بـ:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### الحماية المطبقة

- جلسة إدارية موقّعة بـ HMAC-SHA256 في كوكي `HttpOnly` و`SameSite=Lax` و`Secure` في الإنتاج، تنتهي بعد ٨ ساعات.
- كلمة المرور مخزّنة كبصمة `scrypt` بملح عشوائي ومقارنة بزمن ثابت.
- حد لمحاولات الدخول: ٥ محاولات فاشلة لكل IP ثم إيقاف ١٥ دقيقة (محفوظ في قاعدة البيانات).
- التحقق من الجلسة في تخطيط لوحة التحكم، وفي كل Server Action، وفي كل مسار `/api/admin/*` (مع فحص Origin/Same-Site للطلبات المعدّلة).
- منع فهرسة لوحة التحكم في محركات البحث (`noindex` + `robots`).
- رفع الوسائط يتحقق من النوع والحجم وبصمة الملف (magic bytes) ويخزّن الملفات على أجزاء داخل القاعدة، وتُقدَّم عبر `/api/media/file/[id]` مع دعم Range.
- رؤوس أمان في `next.config.ts`: CSP محدودة (`frame-ancestors`, `base-uri`, `form-action`)، `X-Frame-Options: DENY`، `nosniff`، `Referrer-Policy`، `Permissions-Policy`، وHSTS في الإنتاج، مع إخفاء `X-Powered-By`.

## الأوامر

```bash
pnpm dev          # تشغيل التطوير
pnpm build        # بناء الإنتاج
pnpm start        # تشغيل الإنتاج
pnpm typecheck    # فحص الأنواع
pnpm test         # اختبارات Vitest
pnpm lint         # ESLint
pnpm db:migrate   # تشغيل ترحيلات SQL
pnpm db:seed-media # استيراد الوسائط الأساسية
pnpm admin:password # توليد بصمة كلمة مرور الأدمن
```

## البنية

- `app/` — الصفحات العامة، مساحة الإنشاء `(workspace)/create`، لوحة التحكم `admin`، ومسارات API.
- `components/` — مكونات الواجهة (عامة، إنشاء، إدارة).
- `lib/` — الاستعلامات والإعدادات والمصادقة وبيانات القرآن.
- `db/migrations/` — ترحيلات SQL (تشغيلها عبر `scripts/run-migrations.mjs`).
- `scripts/` — سكربتات الترحيل والبذور وتوليد كلمات المرور.
- `docs/quran-data-infrastructure.md` — توثيق تكامل بيانات القرآن ومتطلبات الإسناد.

## إسناد بيانات القرآن

نصوص الآيات والتلاوات والتفسير تُجلب عبر خدمات **Quran Foundation** وتعرض دون تعديل على نص المصحف، مع إسناد ظاهر في تذييل الموقع والواجهات.
