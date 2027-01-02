# FEL DRONE — competitive upgrade: BASELINE (BEFORE)
captured: 2026-12-23T18:41:25Z
branch: arena/01a0b0ac-app
HEAD: dad4e4de810e5ae7c277bb482c6a41cac29ce4c0

## Protected dirty tracked files (NOT touched by this work)
- .github/workflows/deploy.yml
- api/quote-requests.js
- docs/BACKEND.md
- lib/quote-core.mjs
- scripts/test-api.mjs
- vercel.json
- vite.config.ts

## QA baseline
- typecheck: PASS (tsc --noEmit, 0 errors)
- check:i18n: PASS (9 nav / 7 services / 3 primary / 8 steps / 6 FAQ / 8 form options)
- build: PASS -> dist/index.html 519121 bytes
- test:api: PASS (33 checks, ALL API TESTS PASSED)

## Bundle baseline (npm run build)
- dist/index.html  519.12 kB │ gzip: 163.64 kB

## File inventory + sha256 (src, api, lib, template, crawler files)
d9c297e70b71f14b  api/quote-requests.js
94de49fdd90f3a29  api/quote.js
25f8dc4f0be93d4d  lib/quote-core.mjs
d3ac82b5a4da3847  public/robots.txt
625667f846ff7327  public/sitemap.xml
d3ac82b5a4da3847  robots.txt
044a58dc679bdc3e  scripts/brand-board.mjs
ccc76b0dcd9b81df  scripts/brand-gen.mjs
91743a0471e8287b  scripts/check-i18n.mjs
d100c9bfb6fbcc07  scripts/dev-api.mjs
4aedfe73c48b0cd8  scripts/identity-stamp.mjs
d2369d7ef30eb57f  scripts/sync-pages.mjs
3bb963745de1f084  scripts/test-api.mjs
625667f846ff7327  sitemap.xml
f1427ca32645b840  src/App.tsx
8f2e7af20e471ba2  src/brand/brandmark.ts
615c2d9351c6bddf  src/components/Contact.tsx
1423159ed448c4a2  src/components/Demonstration.tsx
c51594c149892671  src/components/Equipment.tsx
8fbd8c5642d3d003  src/components/Expertise.tsx
7401d3ddc0ec0c6c  src/components/Faq.tsx
1ee9d42fae49ad63  src/components/Footer.tsx
e0dffc8bb4f8f8fe  src/components/Header.tsx
a894839ba5357e79  src/components/Hero.tsx
76d85b4cc7ea5751  src/components/LanguageSwitcher.tsx
2cd5e569590fdaed  src/components/Leadership.tsx
9583024bec843c36  src/components/LegalNotice.tsx
e09f1640fdc1f6b9  src/components/Logo.tsx
bea35be83ba67bdc  src/components/Method.tsx
c64d8d827b6cfd2e  src/components/PageHeader.tsx
0c0427441cf49ed4  src/components/QuoteForm.tsx
f9a9425a1e4095e6  src/components/Reveal.tsx
63e2f9ccd9d3851e  src/components/Safety.tsx
9a08b7a779254746  src/components/SectionHeading.tsx
d50c5de6626c4ce2  src/components/Services.tsx
f3a31eedf0476977  src/data/company.ts
c04fa5863dcc5655  src/data/content.ar.ts
a66d74b4c12ba787  src/data/content.en.ts
7231ca21675ec6fb  src/data/content.fr.ts
2ae7508898bb6ef8  src/i18n/index.tsx
f75dd32b73d50e74  src/i18n/types.ts
369339a1b7856725  src/index.css
d94debbcf68ce3cc  src/lib/images.ts
602df83c36216560  src/main.tsx
6ad3402443281f51  src/pages/AboutPage.tsx
1b613b17fee05552  src/pages/ContactPage.tsx
d12bdc1886f28cc9  src/pages/DevisPage.tsx
0b1fc365190ae1a3  src/pages/HomePage.tsx
52fe582338e07fc1  src/pages/NotFoundPage.tsx
98f145cbf91b49b7  src/pages/ServiceDetailPage.tsx
caced94c4fabc84a  src/pages/ServicesIndexPage.tsx
c37639fe7ddb01fd  src/router/index.tsx
46e07bed4f5cc288  src/router/routes.ts
fe30efc865a45a84  src/router/seo.ts
d1f1e0d62cb8d8d1  src/utils/cn.ts
a4d3df8f6d747470  src/utils/quote.ts
65996936fbb04291  src/vite-env.d.ts
44883fb318a94b27  template.html
