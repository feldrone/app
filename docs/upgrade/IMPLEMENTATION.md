# FEL DRONE — competitive upgrade: implementation log (Phase 3)

Every change below follows the mandated sequence: identify the existing
component → read it completely → identify dependencies, affected routes and side
effects → implement the smallest possible change → preserve behaviour → test →
document.

Companion files: [`ANALYSIS.md`](./ANALYSIS.md) (forensics + gap table),
[`BASELINE.md`](./BASELINE.md) (before-state), [`QA.md`](./QA.md) (test results).

---

## Files created (5)

| File | Purpose |
| --- | --- |
| `src/router/jsonld.ts` | Per-route structured-data builders (`FAQPage`, `ItemList`, `Service`, `BreadcrumbList`) + one idempotent head injector |
| `src/components/Credentials.tsx` | Transparency band — verified facts, and the claims the site refuses to make |
| `src/components/ServiceFinder.tsx` | Assisted selection: 2 questions → orientation among the 7 existing poles → pre-filled quote request |
| `src/components/MobileActionDock.tsx` | Persistent small-screen action dock (quote + call) |
| `src/data/finder.ts` | Language-independent need → service mapping (typed, checked against the dictionaries) |

Documentation: `docs/upgrade/{ANALYSIS,BASELINE,IMPLEMENTATION,QA}.md`.

## Files modified (14 source + 2 crawler + 1 generated)

| File | +/− | What changed, and why it is safe |
| --- | --- | --- |
| `src/i18n/types.ts` | +88 | Contract extended with `CredentialsCopy`, `FinderNeed`, `FinderContext`, `ServiceFinderCopy`, `WilayaQuick`, `nav.dockAria`, six `routes.common` labels, `form.wilayaQuick`, `form.reassure`, `PageMeta`-adjacent types. **Additive only** — no existing field renamed or removed, so no component could silently change meaning. TypeScript then *proves* all three dictionaries match. |
| `src/data/content.fr.ts` | +138 | New blocks + FAQ 6 → 10. Copy is recomposed from already-validated content (coverage points, the eight method steps, the form fields). No price, client, rating, certification, delay or coverage claim added. |
| `src/data/content.en.ts` | +136 | Same, in English; verified free of French leftovers by the checker's phrase list. |
| `src/data/content.ar.ts` | +132 | Same, in real Arabic (`قيد الاستكمال`, `حسب عرض سعر` conventions kept). Arabic characters 14 026 → 16 855. |
| `src/router/seo.ts` | +24/−4 | `usePageMeta` gained one optional field, `jsonLd`. The hook remains the **single owner of the document head**; injection is idempotent and keyed on a serialized hash so a page's fresh array literal cannot retrigger the effect every render. Non-indexable views (404) emit nothing. |
| `src/pages/HomePage.tsx` | +16/−1 | Mounts `<Credentials />` between Leadership and FAQ, and emits `FAQPage`. Section order and every anchor id unchanged. |
| `src/pages/ServicesIndexPage.tsx` | +31/−3 | Mounts `<ServiceFinder />` between the catalogue and the closing action band; emits `ItemList` + `BreadcrumbList`; now passes its own crumb to `PageHeader` (the only route page that did not), so the visible trail and the structured data agree. |
| `src/pages/ServiceDetailPage.tsx` | +70/−5 | Emits `Service` + `BreadcrumbList`; adds an at-a-glance sheet (pole, priority badge, coverage-point count, step count — all recomputed from existing data); makes the conversion card `lg:sticky`; adds a real `tel:` CTA and a link to the FAQ. Existing intro/coverage/steps/related blocks untouched. |
| `src/pages/DevisPage.tsx` `ContactPage.tsx` `AboutPage.tsx` | +14/−1 each | `BreadcrumbList` only. Layouts untouched. |
| `src/components/QuoteForm.tsx` | +55/−1 | Two additive blocks (wilaya quick-fill chips, one reassurance line) + one `value` binding. **Payload, field names, validation rules, honeypot, timeout, 429/offline handling and the success state are byte-identical** — proven by asserting the posted JSON keys in the render harness. |
| `src/App.tsx` | +6 | Mounts `<MobileActionDock />` in the shell, after the footer. |
| `src/index.css` | +16 | One scoped rule: footer bottom clearance for the fixed dock, `@media screen and (max-width: 1023.98px)` only. Unlayered (same technique the existing footer-link rules use), so it beats the `pb-10` utility. No global selector touched, print sheet unaffected. |
| `scripts/check-i18n.mjs` | +49/−2 | Guardrail updated, not relaxed: `faq` 6 → 10 **and** seven new invariants (transparency rows 5/5/3, 7 finder needs, 4 contexts, one note per context, 8 wilaya suggestions), cross-language parity for all of them, finder need ids must equal `src/data/finder.ts`, and wilaya values must be identical in all three languages. |
| `template.html` | +6/−1 | Added `"@id": "https://www.feldrone.dz/#organization"` to the existing `Organization` node so route nodes can *reference* it instead of declaring a second, conflicting entity. Nothing else in the static head changed. |
| `sitemap.xml` + `public/sitemap.xml` | +18 each | `<lastmod>2026-09-17</lastmod>` on all 11 URLs, byte-identical copies, plus a comment stating the update rule (a lastmod that always reads "today" is worse than none). |
| `.gitignore` | +4 | `.upgrade-verify/` excluded, following the existing `image-search/` / `.dev-data` convention. |
| `index.html` (root, **generated**) | — | Regenerated by the project's own `npm run build && npm run pages:sync` (GitHub Pages serves this file). Never hand-edited. |

---

## Important modifications explained

### 1 · One Organization entity, referenced by `@id`
Before: a single static `Organization` node described all eleven URLs. Adding
per-route nodes the naive way would have emitted a second `Organization` on every
page — duplicate, conflicting entities, which the brief explicitly forbids. The
existing node therefore got a stable `@id`, and `serviceNode()` emits
`provider: { "@id": "…/#organization" }`. Verified in the rendered DOM: exactly
one `Organization` in the document, and no route node re-declares one.

### 2 · Structured data is only emitted where the content is visible
`FAQPage` is emitted **only** on `/`, because that is the only route rendering the
accordion; the harness asserts every schema question string is literally present
in the rendered FAQ buttons, so no orphan structured data can appear. Leaving the
route removes the node (asserted across a four-route client-side navigation).

### 3 · Stacking order instead of shared state for the mobile dock
The dock needed to disappear when the burger sheet opens (which already carries a
big quote CTA). Sharing that state would have meant prop drilling or a new
context across `App`/`Header`. Instead the dock sits at `z-30`, the sheet at
`z-40`, the header at `z-50`: the sheet paints over the dock and takes the
pointer events. `Header.tsx` is untouched.

### 4 · Canonical values across languages
Two data paths are locale-independent by existing design: `Service.apiValue`
(always French) and now `wilayaQuick.suggestions[].value` (always the Latin
registry spelling, while the *label* is translated — `الطارف` inserts `El Tarf`).
The checker enforces that all three languages send identical values, so the
request register never has to be normalised by hand.

### 5 · One controlled field in a deliberately uncontrolled form
The existing form tracks state via `onChange` but does not bind `value` on its
text inputs. A quick-fill chip that only wrote state would have filled a field
the visitor sees as empty — so the wilaya input alone is now value-bound. It is
the smallest change that makes the feature truthful; the other fields are exactly
as they were.

### 6 · The transparency band instead of a review wall
The competitor's highest-leverage device is a dated, source-linked review wall
plus 36 client logos. FEL DRONE has neither the data nor the permission to invent
it (README: *"No testimonials, no client logos, no statistics, no awards unless
the company provides them"*). Copying the layout with fabricated content was
therefore rejected, and the band does the opposite: it publishes the verifiable
facts and states plainly what is absent and why. It also respects the rule that
**no administrative data appears in the marketing flow** — the Registre de
Commerce number is *not* rendered there (asserted in the DOM); the band links to
`#mentions-legales`, where the number already lives.

---

## Intentionally NOT implemented

| Feature | Reason |
| --- | --- |
| Review wall / ratings (Google, Trustpilot) | No verified reviews exist; forbidden by README and by the brief. `Credentials.tsx` is structured so real reviews can be added later without a redesign. |
| Client / partner logo wall | No client list, no usage agreements. |
| Testimonials, statistics, case studies | No genuine project material; the site already says so explicitly (`demonstration.projectsText`). |
| Displayed prices / financing schemes | Contradicts the frozen editorial policy ("Aucun prix affiché"); no Algerian funding scheme is documented for this company. |
| Training catalogue | FEL DRONE does not provide training; none appears in its declared activities. The brief forbids advertising it. |
| ~120 city landing pages | Would assert coverage the company does not claim, and thin duplicates risk a helpful-content penalty. Revisit only with real per-wilaya missions. |
| `hreflang` alternates | Requires one URL per language; the brief forbids changing existing routing. **Top future SEO lever** — see QA.md. |
| Analytics / conversion tracking | Nothing exists to be compatible with; a tag manager is a new third-party dependency plus a privacy and CSP decision for the owner. Needs approval. |
| Any new runtime dependency | Forbidden; every feature above is hand-rolled in the existing idiom. |
| Any change to `api/`, `lib/quote-core.mjs`, `vercel.json`, `vite.config.ts`, `deploy.yml`, `docs/BACKEND.md`, `scripts/test-api.mjs` | Pre-existing modified state from another task — protected, verified bit-identical to the baseline hashes. |
