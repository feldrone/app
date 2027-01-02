# ما يجب ملؤه — FEL DRONE

هذا الملف يشرح بلغة بسيطة ما ينقص الموقع ليعمل كاملًا. كل اسم متغيّر أو ملف أو حقل مذكور هنا موجود فعلًا في الشيفرة (تم التحقق منه في الفرع `arena/01a0b0ac-app`).

القاعدة: الموقع لا يخترع شيئًا. إذا كان الحقل فارغًا (`null` أو `[]`) فالقسم لا يظهر أصلًا. عندما تملأ الحقل، يظهر القسم وحده دون تعديل أي مكوّن.

---

## 1. متغيّرات Vercel (خطوة بخطوة)

### كيف تضيف متغيّرًا

1. ادخل إلى vercel.com ← افتح المشروع.
2. Settings ← Environment Variables.
3. اكتب الاسم (Key) والقيمة (Value)، واختر البيئة **Production** (ويمكن أيضًا Preview).
4. اضغط Save.
5. بعد إضافة كل المتغيّرات: Deployments ← آخر نشر ← ⋯ ← **Redeploy**. المتغيّرات لا تُطبَّق إلا بعد إعادة النشر.

النموذج الكامل موجود في الملف `.env.example`.

### المتغيّرات المطلوبة

| المتغيّر | ما فائدته | ماذا يحدث بدونه | مثال |
|---|---|---|---|
| `UPSTASH_REDIS_REST_URL` | عنوان قاعدة Upstash Redis التي تُحفظ فيها الطلبات | **الاستمارات تُرفض** (الخادم يجيب 503) لأن الموقع يرفض أن يقبل طلبًا لا يستطيع حفظه (`lib/quote-core.mjs`) | `https://eu1-xxxx.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | مفتاح القاعدة نفسها | نفس الشيء: 503 | سلسلة طويلة من Upstash |
| `RESEND_API_KEY` | مفتاح خدمة Resend لإرسال بريد عند كل طلب جديد | الطلب يُحفظ لكن لا يصلك بريد (يُكتب تحذير في السجلّ) | `re_xxxxxxxx` |
| `EMAIL_FROM` | عنوان المُرسِل | لا بريد | `FEL DRONE <onboarding@resend.dev>` |
| `NOTIFY_TO` | العنوان الذي تصله الإشعارات | لا بريد | `contact.feldrone@gmail.com` |
| `ADMIN_TOKEN` | كلمة سرّ صفحة `/admin` | `/admin` مغلقة دائمًا (401) | 32 حرفًا عشوائيًا **على الأقل** |
| `SITE_ORIGIN` | عناوين الموقع المسموح لها باستدعاء الـ API (مفصولة بفاصلة) | الطلبات من نفس النطاق تعمل، لكن رابط «معالجة الطلب» في البريد يكون ناقصًا | `https://feldrone.vercel.app` |

متغيّران اختياريان: `RATE_LIMIT_PER_MINUTE` (الافتراضي 3) و `RATE_LIMIT_PER_DAY` (الافتراضي 10) لعدد الطلبات المسموح بها لكل زائر.

### Upstash (حفظ الطلبات)

1. أنشئ حسابًا مجانيًا على upstash.com ← Create Database ← Redis.
2. في صفحة القاعدة، قسم **REST API**: انسخ `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN` كما هما إلى Vercel.

### Resend (البريد)

1. **أنشئ حساب Resend بالعنوان `contact.feldrone@gmail.com`.** مهمّ: مع المُرسِل التجريبي `onboarding@resend.dev` لا تصل الرسائل إلا إلى عنوان صاحب حساب Resend فقط.
2. API Keys ← Create API Key ← انسخه إلى `RESEND_API_KEY`.
3. ضع `EMAIL_FROM` = `FEL DRONE <onboarding@resend.dev>` و `NOTIFY_TO` = `contact.feldrone@gmail.com`.
4. لاحقًا، عندما يكون لديكم اسم نطاق: أضِفه في Resend ← Domains، ثم غيّر `EMAIL_FROM` إلى عنوان على النطاق (مثلًا `FEL DRONE <notification@feldrone.dz>`).

### ADMIN_TOKEN (صفحة الإدارة)

- يجب أن يكون **32 حرفًا على الأقل**؛ الرموز الأقصر أو الشائعة (`admin`، `password`، `changeme`…) تُرفض تلقائيًا.
- لتوليده على الحاسوب: `openssl rand -hex 24` (يعطي 48 حرفًا).
- استعماله: افتح `https://<الموقع>/admin` والصق الرمز. لا يوجد أي رابط لهذه الصفحة في الموقع، وهي غير مفهرسة (`noindex`). لا ترسل الرمز لأحد.

---

## 2. حسابات الزبائن (Supabase)

ميزة الحسابات مبنية لكنها **مخفية** حتى تضع المفاتيح: بدونها لا يظهر زر «Se connecter» ولا الصفحات `/connexion` و `/mon-espace` و `/mot-de-passe-oublie` و `/nouveau-mot-de-passe`، وكل الاستمارات تعمل بدون حساب.

### المفاتيح الأربعة (في Vercel)

| المتغيّر | أين تجده في Supabase |
|---|---|
| `VITE_SUPABASE_URL` | Project Settings ← API ← Project URL |
| `VITE_SUPABASE_ANON_KEY` | Project Settings ← API ← مفتاح `anon` `public` |
| `SUPABASE_URL` | نفس قيمة `VITE_SUPABASE_URL` |
| `SUPABASE_ANON_KEY` | نفس قيمة `VITE_SUPABASE_ANON_KEY` |

- المتغيّران اللذان يبدآن بـ `VITE_` يُقرآن **عند البناء**، لذا يجب إعادة النشر بعد إضافتهما.
- **لا تضع أبدًا `SUPABASE_SERVICE_ROLE_KEY`** في Vercel: المشروع لا يحتاجه، وإذا وُجد يكتب الخادم تحذيرًا ولا يقرؤه.

### إعدادات داخل Supabase

1. Authentication ← Providers ← Email: فعّل الدخول بالبريد وكلمة السر. الحدّ الأدنى لكلمة السر في الموقع 8 أحرف (`MIN_PASSWORD_LENGTH`)، ضع نفس الرقم في Supabase.
2. Authentication ← URL Configuration:
   - **Site URL** = عنوان الموقع، مثلًا `https://feldrone.vercel.app`.
   - **Redirect URLs**: أضف `https://feldrone.vercel.app/nouveau-mot-de-passe` (وعنوان النطاق النهائي لاحقًا). بدون ذلك يعود رابط «نسيت كلمة السر» إلى الصفحة الرئيسية ولا يمكن تغيير كلمة السر.
3. **SMTP خاص (ضروري):** بريد Supabase الافتراضي لا يصل إلا إلى أعضاء فريق المشروع، أي أن الزبائن لن تصلهم رسائل التأكيد أو إعادة كلمة السر. الحل: Project Settings ← Authentication ← SMTP Settings ← Enable Custom SMTP، واستعمل مثلًا SMTP الخاص بـ Resend (المضيف `smtp.resend.com`، المنفذ 465، المستخدم `resend`، كلمة السر = مفتاح Resend). وهذا يتطلب **اسم نطاق** مُتحقَّق منه في Resend.

### اسم النطاق

عند شراء النطاق النهائي (مثلًا `feldrone.dz`):

- أضِفه في Vercel ← Settings ← Domains.
- غيّر العنوان في `src/data/company.ts` (الحقل `url`)، وفي `index.html` و `template.html` و `public/robots.txt` و `public/sitemap.xml`.
- حدّث `SITE_ORIGIN` و Site URL و Redirect URLs في Supabase.

---

## 3. البيانات التي تُملأ (الملف ← الحقل ← مثال)

بعد أي تعديل: `npm run typecheck && npm run check:i18n && npm run check:seo && npm run build`.

### القدرات (`src/data/features.ts`)

| الحقل | القيمة الحالية | المعنى |
|---|---|---|
| `LOCATION` | `true` | صفحات الكراء |
| `BOUTIQUE` | `true` | صفحة البيع (بدون دفع إلكتروني) |
| `FORMATION` | `false` | صفحة التكوين مخفية |
| `PHOTO_VIDEO` | `false` | خدمات التصوير مخفية |
| `INSPECTION_INDUSTRIELLE` | `false` | التفتيش الصناعي مخفي |
| `CAMERA_THERMIQUE` | `false` | التصوير الحراري مخفي |
| `CAPTEUR_MULTISPECTRAL` | `false` | الاستشعار متعدد الأطياف مخفي |
| `COMPTES_CLIENTS` | `true` | الحسابات (تعمل فقط بعد مفاتيح Supabase) |
| `WILAYAS` | `["El Tarf"]` | الولايات المخدومة، مثال: `["El Tarf", "Annaba"]` |
| `BUDGETS` / `BUDGET_LABELS_FR` | 5 خيارات | قائمة الميزانيات في المساعد |

### الأسعار (`src/data/prices.ts`)

المصفوفة `PRICES`: عشرة أسطر، كلّها `value: null`. السطر يظهر فقط إذا كان فيه مبلغ **و** كانت قدرته مفعّلة.
مثال: `{ id: "calcul-volume", requires: "T", prices: [{ audience: null, value: 25000 }] }` ← يظهر «à partir de 25 000 DA».

### أسطول الكراء (`src/data/fleet.ts`)

- `FLEET` (فارغة): كل طائرة لها `id` (رابط الصفحة)، `label`، `example: false`، `category`، `badge` (`"new"` | `"popular"` | `"unavailable"` | `"preorder"` | `null`)، `pricePerDay`، `deposit`، `insurance`، `image`، `pack`، `advantages`، `plans`، `specs`، `damage`، `accessories`، `faq`، `related`.
- مثال: `{ id: "mavic-3-enterprise", label: "DJI Mavic 3 Enterprise", example: false, category: "polyvalent", badge: null, pricePerDay: 15000, deposit: 100000, insurance: true, image: null, pack: ["drone", "batteries"], advantages: [], plans: [], specs: {}, damage: { covered: [], notCovered: [], cost: null }, accessories: [], faq: [], related: [] }`
- أيضًا: `RENTAL_ADVANTAGES`، `COMPARISON_ROWS`، `RENTAL_ACCESSORIES`، `RENTAL_CONDITIONS_URL`، `RENTAL_TESTIMONIAL`، `FEATURED_RENTAL_ID`.
- الملف `src/data/fleet.example.ts` للتجربة فقط (يظهر في وضع التطوير، لا يُنشر أبدًا). لا تنسخ قيمه.

### المتجر (`src/data/products.ts`)

`PRODUCTS` (فارغة). الحقول: `id`، `label`، `category` (`"drones"` | `"accessoires"` | `"pieces"`)، `price` (أو `null`)، `availability` (`"in_stock"` | `"on_request"` | `"unavailable"` | `null`)، `image`، `specs`، `featured`.
مثال: `{ id: "batterie-mavic-3", label: "Batterie Mavic 3", category: "pieces", price: null, availability: "on_request", image: null, specs: {} }`

### التكوين (`src/data/training.ts`) — يظهر فقط إذا `FORMATION: true`

`TRAININGS` (فارغة، ومثال معلّق داخل الملف). الحقول: `id`، `label`، `remoteHours`، `onsiteHours`، `seats`، `prerequisites`، `price`، `programPdf`، `extras`. وأيضًا `TRAINING_FUNDING`، `TRAINING_CITIES`، `TRAINING_FAQ`، `TRAINING_REVIEWS`، `TRAINING_LOGOS`، `AUTHORISATION_HELP_CONFIRMED` (اتركه `false` ما دمتم لا ترافقون الزبائن في طلب التراخيص).

### التوظيف (`src/data/jobs.ts`)

`JOBS` (فارغة، مثال معلّق). الحقول: `id`، `label`، `contract` (`"cdi"` | `"cdd"` | `"stage"` | `"freelance"` | `null`)، `city`، `closingDate` (مثل `"2027-02-28"`)، `tasks`، `requirements`، `email`. `SPONTANEOUS_APPLICATION_OPEN = true` (الترشّح التلقائي مفتوح).

### المدوّنة (`src/data/blog.ts`)

`POSTS` (فارغة): `id`، `category` (`"technique"` | `"reglementation"` | `"chantier"` | `"societe"`)، `publishedAt`، `readingMinutes`، `image`، `featured`. نص المقال يُكتب في القواميس الثلاثة تحت `blog.posts[id]`. الصفحة `/blog` لا تُنشر ما دام لا يوجد مقال.

### نماذج من أعمالنا (`src/data/portfolio.ts`)

القسم « نماذج من أعمالنا » يظهر في الصفحة الرئيسية قبل قسم الاتصال، **فقط** إذا كانت القائمة `PORTFOLIO` تحتوي على عنصر واحد على الأقل. ما دامت فارغة (`[]`) لا يظهر أي عنوان ولا أي مكان فارغ.

ضع هنا صور مهامّكم الحقيقية فقط، لا صور مخزون (Pexels أو غيرها). إذا كان الموقع أو الزبون أو شخص ما يمكن التعرّف عليه في الصورة، خذ موافقة الزبون قبل النشر. لا تذكر اسم زبون أو رقمًا غير مؤكَّد.

**المقاسات المطلوبة للصورة**

| الخاصية | القيمة |
|---|---|
| النسبة | 16:10 (أفقية) — الإطار يقصّ ما زاد عنها |
| المقاس المنصوح به | 1600 × 1000 بكسل (الأدنى 1200 × 750) |
| الصيغة | WebP (أو JPEG) |
| الحجم | أقل من 300 كيلوبايت |
| اسم الملف | حروف لاتينية صغيرة وأرقام وشرطات، بلا مسافات: `releve-ain-el-assel-2027.webp` |

**الخطوات**

1. ضع ملف الصورة في المجلد `public/portfolio/`.
2. افتح `src/data/portfolio.ts` وأضف عنصرًا داخل القائمة `PORTFOLIO` (مثال؛ القيم بين علامات التنصيص تُستبدل بمعلوماتكم الحقيقية):

```ts
export const PORTFOLIO: PortfolioItem[] = [
  {
    id: "releve-ain-el-assel-2027",
    image: {
      src: "portfolio/releve-ain-el-assel-2027.webp", // بدون / في البداية
      width: 1600,   // العرض الحقيقي للملف بالبكسل
      height: 1000,  // الارتفاع الحقيقي للملف بالبكسل
      alt: {          // ما تُظهره الصورة، لقارئات الشاشة
        fr: "…",
        en: "…",
        ar: "…",
      },
    },
    title: { fr: "…", en: "…", ar: "…" },          // عنوان قصير للعمل
    description: { fr: "…", en: "…", ar: "…" },    // جملة أو جملتان: ماذا أُنجز وأين
    place: { fr: "Aïn El Assel", en: "Aïn El Assel", ar: "عين العسل" }, // اختياري
    year: "2027",                                   // اختياري
  },
];
```

3. الحقول `alt` و `title` و `description` إلزامية باللغات الثلاث (fr و en و ar). `place` و `year` اختياريان.
4. شغّل `npm run typecheck` ثم `npm run build`، ثم افتح الصفحة الرئيسية بالعربية والفرنسية على عرض هاتف للتأكد.
5. لإخفاء القسم مجددًا: احذف العناصر حتى تصبح القائمة `[]`.

### الثقة والآراء (في القواميس `src/data/content.fr.ts` و `content.en.ts` و `content.ar.ts`، الكتلة `site`)

| الحقل | مثال |
|---|---|
| `announcement` | `{ text: "Nouveau : …", href: null }` |
| `logos` | `[{ name: "…", src: "/brand/client.svg", alt: "…", url: null }]` (بإذن الزبون فقط) |
| `reviews` | `[{ author: "…", source: "Google", rating: 5, text: "…", date: "2027-01-10" }]` (آراء حقيقية فقط) |
| `googleRating` | `{ value: 4.8, count: 12, url: "https://g.page/…" }` |
| `certification` | `{ name: "…", issuer: "…", url: null }` |

يجب ملء نفس القيمة في **الملفات الثلاثة** (الفرنسية والإنجليزية والعربية)، وإلا يظهر القسم بلغة ويغيب في أخرى. نوع الحقول محدّد في `src/i18n/types.ts` ويتحقق منه `npm run typecheck`.

### روابط التواصل (`src/data/site.ts`)

- `SOCIAL_LINKS` (فارغة): مثال `{ id: "facebook", label: "Facebook", href: "https://facebook.com/…" }`.
- `REVIEW_LINK` (`null`): رابط صفحة الآراء على Google.

### النصوص القانونية (`src/data/legal/documents.ts`)

`TERMS` (`/cgu`)، `SALE_TERMS` (`/cgv`)، `RENTAL_TERMS` (`/conditions-location`)، `WITHDRAWAL` (`/renonciation`): كلّها `text: null, pdf: null, updatedAt: null`. الوثيقة تظهر عندما تضع نصّها (`text`) أو ملف PDF (`pdf`) مع تاريخ النسخة (`updatedAt`).

### معلومات الشركة (`src/data/company.ts`)

مملوءة: `legalName`، `rc`، العنوان، `email`، `phone`، `url`، `gerant`. لا تغيّر `rc` (رقم السجل التجاري) إلا حرفًا بحرف كما هو في الوثيقة.

---

## 4. ما ينتظره الـ README منّا (`README.md`، قسم « Launch blockers »)

| المُدخل | الحالة | ما يجب تقديمه |
|---|---|---|
| `AGREMENT_CNSAPB` | فارغ — **يمنع الإطلاق** | اعتماد الشركة من المركز الوطني لأنظمة الطائرات بدون طيار، بالصيغة الحرفية والمرجع |
| `PILOT_CERTIFICATE` | فارغ — **يمنع الإطلاق** | مرجع شهادة الطيار بالضبط (لن يُكتب «طيار معتمد» قبل ذلك) |
| `DOMAIN_EMAIL` | فارغ | بريد على اسم النطاق ليحلّ محلّ `contact.feldrone@gmail.com` |
| `TECH_LEAD_BIO` | فارغ | سيرة قصيرة للمسؤول التقني (Amine Fellah) بالفرنسية، وتُترجم إلى الإنجليزية والعربية؛ النص الحالي في `leadership.members` بالقواميس |

---

## 5. نصوص يجب أن يراجعها محامٍ قبل النشر

- شروط الاستخدام (CGU) وشروط البيع (CGV) وشروط الكراء واستمارة التراجع: **لم يُكتب منها أي بند**؛ يكتبها أو يراجعها محامٍ ثم توضع في `src/data/legal/documents.ts`.
- صفحة « Données personnelles » (`/donnees-personnelles`): تذكر القانون 18-07 المعدّل بالقانون 25-11؛ يجب التأكد من صحة الصياغة ومن واجب التصريح لدى السلطة الوطنية لحماية المعطيات الشخصية.
- صفحة « Cookies » (`/cookies`) وقسم « Mentions légales » (الرابط `#mentions-legales`).
- صفحة « Réglementation » (`/reglementation`): ثلاث وقائع عن الجريدة الرسمية رقم 72 بتاريخ 30 أكتوبر 2025؛ يجب التحقق من الأرقام والتواريخ.
- عبارة «الكراء/البيع خاضع للتراخيص المنصوص عليها في التنظيم المعمول به» في صفحات الكراء والمتجر.

---

## 6. الاستضافة

- خطة Vercel المجانية **« Hobby » مخصّصة للاستعمال غير التجاري فقط**. موقع شركة يبيع خدمات هو استعمال تجاري، لذا يجب الانتقال إلى خطة **Pro** (مدفوعة) قبل الإطلاق الرسمي، أو اختيار مستضيف آخر.
- Upstash و Resend و Supabase لديها خطط مجانية محدودة؛ راقبوا الحدود عند ازدياد الطلبات.
