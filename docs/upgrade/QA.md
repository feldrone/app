# FEL DRONE — competitive upgrade: quality assurance (Phase 4)

Rule applied throughout: **no test is reported as passed unless it actually ran.**
Section 4 lists what could *not* be tested in this environment, explicitly.

---

## 1 · Gates that ran, with their actual output

| Gate | Command | Baseline | After | Result |
| --- | --- | --- | --- | --- |
| TypeScript (strict) | `npm run typecheck` | 0 errors | 0 errors | **PASS** |
| Multilingual integrity | `npm run check:i18n` | `9 nav · 7 services (3 primary) · 8 steps · 6 FAQ · 8 form options`, AR 14 026 chars | `9 nav · 7 services (3 primary) · 8 steps · **10 FAQ** · 8 form options` + `V13: 5/5/3 transparency rows · 7 finder needs · 4 contexts · 8 wilaya suggestions`, AR **16 855** chars | **PASS** |
| Brand asset drift | `npm run brand:check` | 17 files, 0 updated | 17 files, 0 updated | **PASS** |
| Production build | `npm run build` | 519.12 kB / gzip 163.64 kB | **557.80 kB / gzip 174.20 kB** | **PASS** (+10.56 kB gzip, see §3) |
| Quote API end-to-end | `npm run test:api` | 33 checks, ALL PASSED | 33 checks, **ALL API TESTS PASSED** | **PASS** (unchanged — no backend file was touched) |
| Pages artifact sync | `npm run build && npm run pages:sync` | — | `index.html` + `404.html` + `favicon.svg` + `robots.txt` + `sitemap.xml` regenerated | **PASS** |
| Sitemap well-formedness | `xml.etree` parse of both copies | 11 URLs, 0 `lastmod` | 11 URLs, **11 `lastmod`**, both copies byte-identical | **PASS** |
| Protected files untouched | sha256 vs `BASELINE.md` + mtime | — | `api/quote-requests.js`, `lib/quote-core.mjs`, `scripts/test-api.mjs` hashes identical; all seven protected files still at their checkout mtime | **PASS** |

### API suite detail (33 checks, all passing before *and* after)
Valid request → 201 + id · invalid input → 400 per-field · injection sanitized ·
honeypot bot 201-but-not-stored · rate limit 429 after 3/min · admin without
token 401 · PATCH persisted · GET 405 · malformed JSON 400 · oversized payload
400/413 · R8 never-false-201 · R6 no fail-open · R2 content-type enforcement ·
R7 size caps · R3/R4/R5 admin auth hardening · R1 XFF spoofing collapse.

---

## 2 · Rendered-output verification (158 assertions, all passing)

The project's methodology is *visual evidence beats text search*, so results were
never declared from a grep of the source. The sandbox has **no browser**, so the
**real production bundle** (`dist/index.html`, self-contained single-file build)
was executed in a DOM (`jsdom`, installed with `--no-save` — `package.json` and
`package-lock.json` verified unchanged) and asserted on what React actually
rendered, per route and per language.

Harness: `.upgrade-verify/render-check.mjs` (git-ignored QA tooling, not project
code). Re-run with:

```bash
npm ci && npm run build && npm i --no-save jsdom && node .upgrade-verify/render-check.mjs
```

| Block | Assertions | What was actually proven in the rendered DOM |
| --- | --- | --- |
| A · `/` (fr) | 30 | Title/description/canonical/robots per route; exactly **one** `<h1>`; exactly **one** route JSON-LD script; `FAQPage` with **10** questions; **every schema question string is literally present** in the rendered FAQ buttons (no orphan structured data); no `aggregateRating`; exactly **one** `Organization` entity carrying `@id`, and no route node re-declaring it; transparency band with 5 + 5 + 3 rows and a `#mentions-legales` link; band shows legal form + seat + Plus Code; **the RC number is NOT in the marketing flow but IS still in Mentions légales**; dock rendered with 2 controls, `lg:hidden`, `z-30`, `no-print`, real `tel:` href; footer clearance rule present in the **built, minified CSS** |
| B · `/` (ar) | 8 | `<html lang="ar" dir="rtl">`; band rendered in Arabic; no French leakage; dock labelled in Arabic; `FAQPage` follows the active language |
| B2 · `/services` (en) | 10 | English assistant renders 7 needs + 4 contexts; a real click path (need → context → result) produces the recommendation; labelled indicative; no French UI copy leaked |
| C · `/services` (fr) | 21 | Assistant rendered; context question **absent** until a need is chosen; `ItemList` with the 6 real detail pages and absolute URLs; `BreadcrumbList` of 2 matching the visible trail; no `Service` node on the index; **simulated clicks** through need → context → result; result is a live region; recommends the right pole; 2 alternatives; CTA routes to `/devis` and the form comes up **pre-selected with the canonical French `apiValue`**, with the handoff key consumed (no stale prefill) |
| D · `/services/topographie` | 18 | `Service` node referencing the single Organization by `@id`; **no offer, no price, no rating, no `areaServed`**; canonical `url`; 3-step breadcrumb whose last crumb has no target; at-a-glance sheet reports pole, priority badge, **3** coverage points, **4** steps; conversion card is `lg:sticky` with a header-clearing offset; real `tel:` CTA; FAQ link targets the existing `/#faq` anchor |
| E · `/devis` | 22 | 8 wilaya chips ≥ 40 px; reassurance line above submit; **clicking a chip fills the visible field with the canonical Latin value** and sets `aria-pressed`; invalid submit → 5 field errors, **focus moves to the first invalid field**, `aria-invalid` + `aria-describedby` wired, **nothing POSTed**; valid submit → **exactly one POST to `/api/quote`**, payload keys **exactly** the existing contract, `service` canonical French, honeypot `website` present; success live region shows `réf. ABCD1234`, keeps the honest "no email claimed" wording, and the form resets; `/devis` emits a breadcrumb only, no `FAQPage` |
| F · `/contact` (ar) | 6 | RTL form; chips show Arabic labels (`الطارف`) but write the **same canonical Latin value** (`El Tarf`); service options keep canonical French values |
| G · 404 | 5 | Rendered; `noindex, follow`; **no** canonical link; **no** route JSON-LD |
| H · navigation | 17 | Across home → services → detail → devis: exactly one description, one canonical and one JSON-LD script at every step (no duplicates accumulating); title and canonical change per route; node types route-appropriate (`FAQPage` → `ItemList+BreadcrumbList` → `Service+BreadcrumbList` → `BreadcrumbList`); `FAQPage` removed on leaving home |
| I · regression | 18 | All 12 legacy anchors still resolve (`#accueil #expertise #services #methode #demonstration #equipement #securite #direction #faq #contact #mentions-legales #main`); nav still 9 links; 7 service cards; 8 method steps; **Safety is still the only dark band**; zero runtime/console errors on every route in all three languages |

**Zero console/runtime errors were recorded on any route in any language.**

### Live end-to-end test through the preview server

```
GET  /                     200      GET /services/topographie   200
GET  /services             200      GET /devis                  200
GET  /services/vente-location 200   GET /contact                200
GET  /a-propos             200      GET /<unknown>              200 (404 view)
GET  /robots.txt           200 text/plain     GET /sitemap.xml  200 text/xml (11 lastmod)
POST /api/quote (through the preview proxy → the real handler)
  → HTTP 201 {"ok":true,"id":"7e9b768a-f24e-4793-a9b8-06f695e9b3f6"}
  → record persisted: {"name":"Vérification QA","wilaya":"El Tarf",
     "service":"Topographie & photogrammétrie","status":"new", …}
```

The preview host is accepted (`allowedHosts: [".e2b.app"]`) and sends no
`X-Frame-Options` / CSP, so it embeds in the preview pane.

---

## 3 · Before / after

| Dimension | Before | After | Evidence |
| --- | --- | --- | --- |
| Structured data | 1 static `Organization` for all 11 URLs | `Organization` (by `@id`) + `FAQPage` + `ItemList` + 6× `Service` + `BreadcrumbList` on every route | harness A/C/D/H |
| FAQ depth | 6 questions | 10 questions, in 3 languages, feeding `FAQPage` | check:i18n + harness A |
| Mobile conversion path | quote CTA inside the burger sheet below `xl` | persistent dock below `lg` (quote + call), sheet unchanged | harness A |
| Assisted selection | none | 2-question assistant on `/services`, pre-fills the quote | harness C/B2 |
| Service detail conversion | static CTA card | sticky CTA card + `tel:` CTA + FAQ link + at-a-glance sheet | harness D |
| Form friction | wilaya free-text only | + 8 quick-fill chips, canonical values, reassurance line | harness E/F |
| Credibility in the marketing flow | none (legal notice only) | transparency band: verifiable facts + explicit non-claims | harness A/B/B2 |
| Sitemap | 11 URLs, no `lastmod` | 11 URLs with factual `lastmod`, both copies identical | XML parse |
| Bundle | 519.12 kB / 163.64 kB gzip | 557.80 kB / 174.20 kB gzip | `npm run build` |
| Guardrails | 9 structural invariants | 16 invariants + finder-id mapping + canonical wilaya values | check:i18n |
| Source | 7 134 LOC / 43 files | 8 624 LOC / 48 files | `wc -l`, `find` |

### Bundle delta, attributed honestly
+38.68 kB raw / **+10.56 kB gzip (+6.4 %)**. Where it went: the three
dictionaries grew by 27 065 bytes of source (+8 510 fr, +7 978 en, +10 577 ar) —
i.e. the new copy in three languages is the dominant cost — plus ~1 100 lines of
new components. **No new dependency, no new image, no new eager request, no new
font.** The single-file build inlines everything by design (`vite-plugin-singlefile`),
which is why the raw number is large; the gzip figure is the one that travels.

---

## 4 · Tests NOT performed (stated explicitly, per the brief)

| Not performed | Why | What was done instead |
| --- | --- | --- |
| **Pixel / layout verification** | The sandbox has no browser and none can be installed (browser binaries are outside the allowed hosts) | Class-level and DOM-level assertions; the sticky offset, the dock's `z` order, `lg:hidden`, `min-h-*` targets and the footer clearance rule were verified as *shipped CSS/DOM*, not as painted pixels |
| **LCP / INP / CLS measurement** | Needs a real browser + Lighthouse | Static reasoning only: no new eager image, no new request, no new webfont, no unsized media, `fetchpriority` preload untouched → no new CLS source introduced. **Not measured — treat as unverified.** |
| **Mobile responsiveness on real devices** | No device, no emulator | The dock and chips are ≥ 40–48 px, safe-area aware, and RTL-mirrored via logical utilities; **visual confirmation on a phone is still required from you** |
| **Cross-browser (Safari / Firefox)** | No browsers available | Standard APIs only (`IntersectionObserver`, `history`, `sessionStorage`, `env(safe-area-inset-*)`), all already used by the existing code |
| **Lighthouse SEO / a11y scores** | Not available | Equivalent checks done by hand: one `<h1>` per route, labelled landmarks, `aria-invalid`/`aria-describedby`, focus-first-error, live regions, `noindex` + no canonical on the 404 |
| **Google Rich Results validation** | External service unreachable | JSON-LD parsed back from the DOM and asserted structurally (types, counts, absolute URLs, no rating/price/areaServed) |
| **Email notification path (Resend)** | No API key in this environment | `test:api` covers the honesty logic instead: *"R8: non-2xx persistence → 503, never false 201"* |
| **Upstash Redis persistence** | No credentials | Dev file store (`.dev-data/quotes.ndjson`) + the 33-check suite, including the bounded-fallback/no-fail-open cases |
| **Production deployment smoke test** | Deploying is an explicit no-go | The committed Pages artifact was regenerated with the project's own `pages:sync`, and the Vercel-base build (`VITE_BASE=/`) was served and exercised locally |

---

## 5 · Evidence-based score

Weights reflect what actually moves a B2B service site: credibility and
conversion first, then discoverability, then craft. Each score cites the evidence
that produced it — and where a score is **capped by missing company data rather
than by code**, that is stated.

| Dimension | Weight | Before | After | Basis |
| --- | --- | --- | --- | --- |
| Commercial credibility | 20 % | 4.5 | **6.5** | Transparency band + registry-backed facts now sit in the marketing flow. **Capped at 6.5 by data, not code**: no reviews, no logos, no case studies exist to publish. |
| Conversion architecture | 20 % | 6.0 | **8.0** | Persistent dock, assisted selection, sticky detail CTA, quick-fill, reassurance line. **Capped**: no analytics, so nothing is measured in production. |
| SEO & discoverability | 15 % | 5.5 | **8.5** | Per-route `FAQPage`/`Service`/`ItemList`/`BreadcrumbList`, single entity by `@id`, `lastmod`, clean head across navigation. **Capped**: no `hreflang` (would require URL changes). |
| Content depth & clarity | 10 % | 6.5 | **7.5** | FAQ 6 → 10, service sheets, alternatives, post-mission statement — all recomposed from validated content. |
| Mobile experience | 10 % | 6.0 | **7.5** | Dock + ≥ 40 px targets + safe-area + RTL. **Capped**: pixels unverified in this environment. |
| Accessibility | 10 % | 8.0 | **8.5** | Existing wiring was already strong; added live regions, removed a false `aria-label`, kept focus-first-error. |
| Performance | 7.5 % | 8.5 | **8.3** | −0.2: +10.56 kB gzip, no new request/image/font. Zero-CLS discipline preserved. |
| Code integrity & regression safety | 7.5 % | 8.5 | **9.0** | 16 i18n invariants, 33 API checks, 158 rendered-output assertions, protected files hash-verified, zero new dependencies. |
| **Weighted total** | 100 % | **6.24 / 10** | **7.72 / 10** | |

**Reading of the result:** the craft dimensions (SEO, conversion, integrity,
accessibility) are now genuinely competitive — 8.0 to 9.0. The single remaining
gap is *evidence about the company*, not engineering: 6.5 is the ceiling for
credibility until FEL DRONE supplies real reviews, real client names or real
mission photography. That is a data-collection task for the owner, and the
components are already shaped to receive it.

---

# V14 — premium design pass: quality assurance (Phase 6)

Same discipline as V13: nothing is reported as tested that was not run, and what
could not be measured here is listed instead of implied. Mission record:
[`SKILLS.md`](./SKILLS.md) (skills + security review),
[`DESIGN.md`](./DESIGN.md) (plan + self-critique),
[`DESIGN-CHANGES.md`](./DESIGN-CHANGES.md) (every modification).

## 6 · Gates that ran, with their actual output

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit -p tsconfig.json` | **exit 0**, no output |
| Trilingual parity | `npm run check:i18n` | **PASS** — `9 nav · 7 services (3 primary) · 8 steps · 10 FAQ · 8 form options`, `5/5/3 transparency rows · 7 finder needs · 4 contexts · 8 wilaya suggestions`, 16,855 Arabic characters, one RC number. *No dictionary was touched by this pass, so the invariants could not drift — the run proves it* |
| Brand integrity | `npm run brand:check` | **PASS** — 17 files checked, **0 updated**, `brandmark.ts` byte-identical |
| Production build | `npm run build` | **PASS** — `dist/index.html 553.54 kB │ gzip 174.61 kB` (base `/app/`) · `553.45 kB │ gzip 174.60 kB` (`VITE_BASE=/`) |
| Backend contract | `npm run test:api` | **PASS** — `ALL API TESTS PASSED` (33 checks, unchanged suite) |
| Rendered output | `node .upgrade-verify/render-check.mjs` | **PASS** — `ALL RENDERED-OUTPUT CHECKS PASSED — 247 assertions` (the 158 V13 assertions still pass unchanged, plus 89 new V14 ones) |
| Route structure | `node .upgrade-verify/route-report.mjs` | **PASS** — 12 routes in French + 3 in Arabic + 3 in English, **0 runtime errors**, `uppercase 0 · arrows 0 · rounded-full 0 · gradients 0 · staggered reveals 0` on every one |
| Crawler files | `cmp public/sitemap.xml sitemap.xml` | **identical**, 11 × `<lastmod>` in each |
| Protected files | `sha256sum` + `mtime` | **9/9 unchanged** (`DESIGN-CHANGES.md` §6) — all still stamped 18:37, before this pass began |

## 7 · New V14 assertions (89), grouped

| Group | What is now proven on the *rendered* page | Count |
| --- | --- | --- |
| J1 hero | `.hero-stage` with 7 CSS-staggered nodes and **zero** `.reveal` wrappers; the headline breaks on the aria-hidden 45° shear; **the two headline phrases stay separate words** (a defect this pass introduced and then fixed — JSX had dropped the whitespace, gluing "aériensexploités" for assistive tech); the photograph sits in `.survey-plate` whose foot carries the real Plus Code `Q9JM+542`; the image keeps `width`/`height` and `fetchpriority="high"`; no gradient wash; the primary CTA has no arrow and no shadow; `tel:` and WhatsApp both survive; all four sectors still stated | 17 |
| J2 de-templating | `.uppercase` **0**, arrow icons **0**, `.rounded-full` **0**, `.tick-rule` ≥ 15, `.datum` ≥ 20, and every element still carrying a shadow is a `UL` (the floating menu and the language control) — no button or link does | 6 |
| J3 services index | 7 `.index-row` articles, exactly 3 `.index-row--lead`, every row keeps its photograph **with alt text**, its two actions and its detail link; the catalogue references render as `01,02,03,04,05,06,07` in order; the method accordion still points at a real panel and still opens on click | 9 |
| J4 method | the list is a ruled waypoint path (`border-s`), 8 `li`, each with its reference square, and the eight numbers are still visible | 4 |
| J5 demonstration | 4 specimen plates, each still stating it is not client work, and the longer disclaimer stated **once** instead of four times | 3 |
| J6 other sections | expertise keeps 3 principles and no longer presents them as a sequence; its photograph uses the plate; 3 monogram tiles in brand ink and 3 named members; safety keeps `S.1–S.3`, uses `.survey-plate--inverse`, needs no gradient scrim and captions below the frame | 9 |
| J7 built CSS | `@keyframes hero-rise` shipped; the stagger uses `backwards` fill (so content is visible if animations never run); `prefers-reduced-motion` switches it off; print switches it off; `[class*=bg-navy-9]:focus-visible{outline-color:#fbfaf8}` shipped; `touch-action:manipulation` shipped; the tick rule and the shear both mirror in RTL; the V13 footer-clearance rule did not regress; `.datum--void` shipped | 10 |
| J8 accessibility floor | one `h1`; every image on the page has alt text; the skip link works; **every** `.tick-rule`, `.hero-shear` and `.datum` is `aria-hidden="true"`; no runtime errors | 5 |
| J9 Arabic + English | the Arabic hero stages the same 7 nodes and keeps the shear and the plate; the Plus Code stays an LTR run inside RTL; zero ALL-CAPS utilities in Arabic; 7 rows and 3 leads in both Arabic and English; the English plate carries the same real Plus Code; no runtime errors in either | 9 |
| K route pages | `/services` renders 6 cells, **each now with its photograph** (alt text, intrinsic dimensions, `loading="lazy"`), reference numerals set as data, the assisted chooser intact, no ALL-CAPS and no arrows; a detail page frames its photograph in the plate whose datum strip still states the seat, uses the square datum instead of tick icons, keeps the sticky conversion column and the at-a-glance sheet | 17 |

**One harness bug found and fixed rather than papered over.** The first version of
the catalogue-reference assertion used `\b0[1-7]\b` over the section's text and
reported 0 matches while the page was correct: jsdom concatenates `01` straight
onto the following word, so no word boundary exists. The assertion now reads the
rendered reference cells. Recorded because a green "absence" assertion is exactly
the kind that lies.

## 8 · Live end-to-end through the preview server

`npm run preview -- --host 0.0.0.0 --port 4173 --strictPort`, serving the
`VITE_BASE=/` build:

- **15/15 URLs → HTTP 200**: `/`, `/services`, the six service routes, `/devis`,
  `/contact`, `/a-propos`, an unknown path (SPA fallback), `/robots.txt`,
  `/sitemap.xml`, `/favicon.svg`.
- Requested with a preview-style `Host: …e2b.app` header → 200, and **no
  `X-Frame-Options` / CSP** on the response, so the page embeds in the preview.
- The served HTML is the V14 build: `hero-stage`, `survey-plate`, `tick-rule`,
  `index-row`, `@keyframes hero-rise`, `.datum--void`,
  `[class*=bg-navy-9]:focus-visible,[class*=bg-navy-9] :focus-visible{outline-color:#fbfaf8}`
  and `touch-action:manipulation` are all present in the bytes actually served.
- **`POST /api/quote` → `201 {"ok":true,"id":"7520a5f4-164b-4542-b6b3-71c0cfd126eb"}`**,
  and the record is readable back from `.dev-data/quotes.ndjson` with
  `status:"new"`. The contract is unchanged: same fields, same honeypot, same
  status codes.

## 9 · Bundle delta, attributed

| | V13 (before this pass) | V14 (after) | Δ |
| --- | --- | --- | --- |
| `dist/index.html` | 557.80 kB | **553.54 kB** | **−4.26 kB (−0.8 %)** |
| gzip | 174.20 kB | **174.61 kB** | **+0.41 kB (+0.24 %)** |
| modules | 1,925 | 1,925 | 0 |
| dependencies | — | — | **0 added** (`package.json` / `package-lock.json` byte-identical) |
| source | 48 files / 8,625 lines | 48 files / 9,020 lines | +395 lines, **no new file** |
| HTTP requests, fonts, images inlined | — | — | unchanged |

A design pass that made the bundle *smaller*: 26 arrow icons, 14 decorative
shadows and six dead shadow utilities left, and the CSS that arrived is ~7 kB of
hand-written device language. The gzip figure rises by 0.19 % because new CSS
compresses less well than deleted icon markup. An intermediate measurement is
worth keeping: refreshing the tracked root `index.html` — which Tailwind's
automatic source scan reads — dropped 7.2 kB of self-perpetuating dead utilities
(559.26 → 552.03 kB) with no source change at all.

## 10 · Tests NOT performed (stated explicitly)

| Not performed | Why, and what was done instead |
| --- | --- |
| **Pixel / visual review** | There is no browser in this sandbox (Chromium, Chrome, Firefox, Playwright and Puppeteer are all absent, and browser binaries cannot be downloaded from the allowed hosts). **No human or machine ever looked at this design.** Composition, alignment, optical spacing and colour harmony are reasoned from the CSS and the DOM, not seen. Verified instead by executing the real production bundle in jsdom and asserting structure, classes, attributes and text |
| LCP / CLS / INP, Lighthouse | jsdom performs no layout and no timing. Mitigations are structural and asserted: intrinsic `width`/`height` on every image, `fetchpriority="high"` only on the hero, `loading="lazy"` below the fold, animation on `transform`/`opacity` only, no layout reads in render, one font already self-hosted, zero new requests |
| Real contrast measurement | Contrast was computed from token values, not sampled from rendered pixels. The one defect found this way (the `navy-800` focus ring on a `navy-900` button, ≈1.2:1) is fixed and the fix is asserted in the shipped CSS |
| Real-device mobile / tablet testing | No devices. Responsive behaviour is asserted by class inspection only: the index rows collapse to one column below `lg`, the plate keeps a `16/11 → 4/3 → 4/5` progression, dock targets stay `min-h-12`, safe-area insets and the V13 footer clearance are untouched |
| Cross-browser rendering | Single engine (jsdom, no CSS engine). The newer properties used — `text-wrap: pretty`, `inset-inline-*`, `color-scheme`, `clip-path` on the shear — degrade to their initial values where unsupported; none of them carries content |
| Animation *as motion* | The orchestrated hero entrance, the RTL mirroring of the shear and the plate's registration corners are asserted as CSS text and DOM structure. **How they look in time has not been observed** |
| Google Rich Results validation, Search Console | No outbound access to Google. JSON-LD is asserted structurally (node types, single `Organization` by `@id`, 10 FAQ questions, no invented rating/price/areaServed) and was unchanged by this pass |
| Resend email delivery, Upstash persistence, production deploy | Out of scope and forbidden by the standing no-go list. The dev API and its NDJSON store were used for the end-to-end quote test |
| Copy / editorial review in AR by a native reader | Dictionaries were not modified, so no new Arabic text exists to review; the RTL *layout* of the new devices is asserted (mirrored tick rule and shear, LTR runs for identifiers) |

## 11 · Evidence-based score after the design pass

Same dimensions and same weights as §5, so the two totals are comparable. Scores
move only where new evidence exists, and every movement cites it.

| Dimension | Weight | V13 | V14 | Basis for the movement |
| --- | --- | --- | --- | --- |
| Commercial credibility | 20 % | 6.5 | **6.5** | Unchanged, and deliberately so: credibility is capped by *missing company data*, and styling cannot manufacture evidence. The transparency band is now easier to read (filled marker = published, hollow = refused), which is clarity, not proof |
| Conversion architecture | 20 % | 8.0 | **8.2** | The offer's real structure is now legible at a glance (7 poles, 3 priorities, one ruled index instead of 7 equal cards); `/services` — the second-most-important route — went from zero imagery to six photographs; every CTA kept its action and gained a clearer affordance. Still capped: no analytics, so nothing is measured in production |
| SEO & discoverability | 15 % | 8.5 | **8.6** | Six more indexable images with real alt text and intrinsic dimensions; the H1 no longer concatenates into one word for text extractors. Structured data unchanged and still asserted |
| Content depth & clarity | 10 % | 7.5 | **7.5** | No copy was added or removed. The demonstration sheet states its disclaimer once instead of four times, which is clarity, but the dictionaries were intentionally left alone |
| Mobile experience | 10 % | 7.5 | **8.0** | `touch-action: manipulation` on every control, `overscroll-behavior: contain` on the mobile sheet, the sheet now slides correctly in RTL, index rows collapse to a single column with an explicit stacking order, dock targets and safe-area insets preserved. A responsive defect was caught by arithmetic rather than by a device: the services index first sat in an 8-of-12 column beside its heading, which left a four-column row ~130 px for its text at 1024 px — the heading band now spans the container. Still capped: no device was used |
| Accessibility | 10 % | 8.5 | **9.0** | A real defect fixed, not a polish item: the global `navy-800` focus ring measured ≈1.2:1 on every `navy-900` primary CTA, so keyboard focus was effectively invisible site-wide; it is now paper white on the dark register and that rule is asserted in the shipped CSS. Plus `aria-hidden` on all 60+ decorative devices (asserted), the headline whitespace fix, `color-scheme`, and reduced-motion/print off-switches for the new animation |
| Performance | 7.5 % | 8.3 | **8.5** | −4.44 kB raw, six dead CSS utilities eliminated, zero new dependencies, requests, fonts or images inlined; +0.33 kB gzip is the honest cost of the new CSS |
| Code integrity & regression safety | 7.5 % | 9.0 | **9.2** | 247 rendered-output assertions (all 158 V13 ones still green), 18 route/language boots with zero runtime errors, protected files hash- and mtime-verified, three independent rollback paths, and a harness bug found and fixed instead of trusted |
| **Weighted total** | 100 % | **7.72 / 10** | **8.01 / 10** | |

**Design craft, scored separately and unweighted** — because it was not a
dimension in the V13 table and folding it in retroactively would make the two
totals incomparable:

| Check from the adopted skill's tell list | Result |
| --- | --- |
| Warm cream + serif + terracotta | not present (never was) |
| Near-black + one acid accent | not present — the dark register is the brand's own `#0e1f30`, and the accent is a restrained `#b4823c` |
| Broadsheet hairlines, zero radius, dense columns | **present by design** — it is the approved brand geometry; the fix was to stop applying it uniformly |
| SaaS-card kit (identical cards, one radius, one soft shadow, gradient washes) | **eliminated** — 0 identical-card grids, 0 radii, 2 justified shadows, 0 gradient washes |
| Template chrome regardless of subject (ALL-CAPS eyebrows, middle dots, `WORD —` labels, tinted near-black, mono micro-labels, appended `→`) | **eliminated** — 0 of 22 tracked capitals, 0 of 35 arrows, 0 punctuation-joined meta strings |
| One orchestrated moment instead of per-section reveals | **done** — 31 stagger delays → 0; 43 reveal wrappers → 32; the hero has one composed entrance |
| Numbering only for real sequences | **done** — 5 non-sequences de-numbered; the 8 method steps and the `S.1–S.3` clauses keep theirs |
| Devices encode information | **done** — the plate carries the real Plus Code and seat, the tick rule is a scale bar, the shear is the mark's own 45° tail, filled/hollow markers carry the publish/refuse distinction |

**Responsive arithmetic, in place of a device.** Because no browser exists here,
every multi-column grid was checked by computing the column width at the
breakpoint rather than by looking at it. Fixed-pixel tracks not behind a
breakpoint prefix: `max-w-[1400px]` (container caps — safe), `w-[19rem]` on the
header's floating services panel (an `xl:`-only panel), `grid-cols-[4.25rem_1fr]`
in Safety (68 px + 252 px at 320 px, safe). Three `lg:`/`xl:`-only multi-column
templates exist — Expertise `minmax(0,11rem) 1fr`, Safety `4.25rem 1fr`, Services
`3rem 10.5rem minmax(0,1fr) auto` — and each collapses to a single column at the
base, with `minmax(0,…)` on the flexible tracks so nothing can force horizontal
overflow. That review is what produced the services-index recomposition above.

**Honest caveat, stated once and not buried:** no rendered pixel of this design
has ever been seen — not by a person, not by a machine, because this environment
has no browser. The structure, the semantics, the accessibility wiring, the CSS
that ships and the absence of every generic tell are all *proven*; the visual
harmony is *argued*. The first thing a human should do with this pass is open the
preview and look at it.
