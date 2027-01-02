# FEL DRONE — competitive upgrade: assessment (Phase 0 · 1 · 2)

Written **before** any implementation, per the mandatory protection workflow.
Companion files: [`BASELINE.md`](./BASELINE.md) (machine-readable before-state),
[`IMPLEMENTATION.md`](./IMPLEMENTATION.md) (change log), [`QA.md`](./QA.md) (test results).

Competitor studied: <https://minutedrone.com/formation> (fetched 2026-09-19, 5 chunks,
desktop content model + linked pages). FEL DRONE project: this repository at
`dad4e4de810e5ae7c277bb482c6a41cac29ce4c0`.

---

## 0 · Project protection — what was found and what is therefore off-limits

### 0.1 Stack and architecture (verified by inspection, not assumed)

| Layer | Reality in this repo |
| --- | --- |
| Build | Vite 7.3.2 + `@vitejs/plugin-react` 5.1.1 + `vite-plugin-singlefile` 2.3.0 |
| UI | React 19.2.6, TypeScript 5.9.3 **strict**, Tailwind CSS 4.1.17 (`@theme` tokens in `src/index.css`) |
| Routing | **Hand-rolled**, dependency-free (`src/router/`) — History API + `404.html` hand-off for deep links on GitHub Pages |
| i18n | **Hand-rolled** context (`src/i18n/`) + 3 typed dictionaries (`src/data/content.{fr,en,ar}.ts`), contract in `src/i18n/types.ts` |
| Backend | Vercel serverless `api/quote.js` + `api/quote-requests.js` over one dependency-free core `lib/quote-core.mjs` |
| Icons | `lucide-react`; typeface `@fontsource/lexend` (wordmark) + IBM Plex Sans/Arabic (Google Fonts) |
| Deployment | GitHub Pages (root = **built** bundle, `base: /app/`) **and** Vercel (`VITE_BASE=/`) |
| Size | 43 source files, 7 134 LOC in `src/`, 19 components, 7 pages |

**No dependency was added and none may be added** (explicit project rule + brief).
Every improvement below is therefore hand-rolled in the existing idiom.

### 0.2 Routes (all preserved, none renamed)

`/` · `/services` · `/services/{topographie,inspection,maintenance,thermographie,agriculture,vente-location}` · `/devis` · `/contact` · `/a-propos` · 404 view.
Home-page anchors `#expertise #services #methode #demonstration #equipement #securite #direction #faq #contact #mentions-legales` still resolve (V11 compatibility contract).

### 0.3 Hard project rules discovered in `README.md` — these overrule the brief

1. **"Only company-supplied data is published. No testimonials, no client logos, no statistics, no awards unless the company provides them."**
2. **"No administrative or financial data in the marketing UI. Share capital, registry dates and similar fields live in `src/data/company.ts` as internal records and are never rendered; the Registre de Commerce number appears solely in the discreet 'Mentions légales' block, outside the marketing flow."**
3. **"Drone imagery only"** — no manned aviation, no renders, no toy drones.
4. Dictionary parity is enforced by `npm run check:i18n`, which fails the build on: empty strings, placeholder markers, **French leakage into EN/AR**, RC drift, and fixed structural counts (`nav=9, services=7, primary=3, steps=8, faq=6, options=8, sectors=4, demo=4, equipment rows=9, team=3`).
5. The API contract is locale-independent: `service` is **always the canonical French identifier**, honeypot field stays `website`.

> Consequence: the competitor's two strongest commercial weapons — a **dated multi-platform review wall** (Google 5/5 · 716, Trustpilot 4,9/5 · 153, Facebook 5/5 · 101) and a **36-logo client wall** (Vinci, EDF, SNCF, Nestlé, Ministère des Armées…) — **cannot be replicated**, because FEL DRONE has no such verified data and the project forbids inventing it. Copying the *layout* with fabricated content would be the single most destructive thing this upgrade could do. A superior **honest** equivalent is specified in §2 instead.

### 0.4 Protected files (pre-existing dirty state — untouched by this work)

`.github/workflows/deploy.yml` · `api/quote-requests.js` · `docs/BACKEND.md` · `lib/quote-core.mjs` · `scripts/test-api.mjs` · `vercel.json` · `vite.config.ts`

`vite.config.ts` was read but not modified: it contains the dev-only `/` → `/brand-review/stamp/` redirect from a separate, frozen task. Previewing the app in dev therefore uses `/template.html` or any real route; `npm run preview` (dist) is unaffected.

### 0.5 Checkpoint

Git history is the checkpoint: every file this upgrade modifies was **clean** at `dad4e4de` (verified with `git diff --name-only`), so each one is restorable with `git checkout -- <path>`; new files are simply removable. SHA-256 prefixes of the whole source inventory are recorded in [`BASELINE.md`](./BASELINE.md).

**Branch:** the brief asks for `feature/competitive-upgrade`. This Arena session is pinned to `arena/01a0b0ac-app` and creating/pushing another branch is not permitted here, so all work stays on `arena/01a0b0ac-app`. `main` is never touched, nothing is pushed, merged or deployed.

---

## 1 · Phase 1 — competitor forensic analysis

### 1.1 Page anatomy (`/formation`, in DOM order)

| # | Block | Mechanism |
| --- | --- | --- |
| 1 | Hero + photo | Single primary CTA "Demander un devis" opening an **on-page modal** (`#modal20`), secondary anchor CTA "En savoir plus" → `#formations` |
| 2 | **"Prêt à décoller ?" rating strip** | 3 platform ratings, each **linked to its live source** (Google Maps, Trustpilot, Facebook) + a **date stamp**: "Notes relevées le 10/10/2026" |
| 3 | **Course catalogue** | 4 cards, each: audience badge (Loisir/Pro), format badge (En ligne, Certification RS6691, Format court), title, 1–3 sentence honest description, **explicit price** ("2 480 € finançable"), CTA to a dedicated page |
| 4 | "Déjà télépilote ? Spécialisez-vous" | 3 upsell rows (Thermographie / Photogrammétrie / Cadreur, each 2 360 €) — cross-sell from an existing purchase intent |
| 5 | **Client logo wall** | 36 real logos, monochrome, "Ils nous font confiance" |
| 6 | **"Comment ça se passe ?"** | 6 numbered steps, each with its own pictogram + micro-copy, ending in a CTA and a **funding-dossier CTA** (Google Form) |
| 7 | Post-training community | 3 retention benefits (Facebook group, pilot database, mission follow-up) + a real photo with **photographer credit** |
| 8 | **Review carousel** | 6 verbatim Google reviews: text, first name + initial, **city**, "Avis Google · octobre 2026", and a **"Voir l'avis" deep link to the individual review**; plus "Comment sont publiés nos avis" (methodology link) |
| 9 | **Financing / certification** | Qualiopi + Bureau Veritas logos, link to the actual certificate PDF, "Financement possible" with CPF/OPCO/France Travail |
| 10 | **Local SEO map + city list** | Mapbox map, then ~120 city links (`/formation/telepilote-drone-{ville}`) → programmatic local landing pages |
| 11 | Cross-sell footer block | "Après la formation : s'équiper et louer" → shop + rental |
| 12 | Long-form SEO text | H2/H3 keyword-targeted copy ("Formation télépilote de drone professionnel, l'école de télépilotage"), price anchoring ("débutent à 1480 €"), DGAC declaration claim, funding list |

### 1.2 Why each mechanism works

| Mechanism | Commercial function |
| --- | --- |
| Dated, **source-linked** ratings | Converts "trust me" into "verify me". The date stamp pre-empts the "are these current?" objection; the deep links make fabrication impossible. This is the single highest-leverage element on the page. |
| Individual review deep links + city | Specificity (city, month, first name) is what makes reviews believable; the link removes all doubt. |
| "Comment sont publiés nos avis" | A review-*methodology* page turns social proof into a governance statement. |
| Explicit prices + "finançable" | Removes the biggest B2B friction (budget uncertainty) and reframes cost as reimbursable. |
| 6-step "Comment ça se passe" | Sells the *process*, not the product — lowers perceived risk of an unfamiliar purchase. |
| Logo wall | Borrowed authority from names the buyer already trusts. |
| City pages | Captures "{service} + {city}" long-tail queries at scale; each page is a local landing page with its own CTA. |
| Certification (Qualiopi) with certificate PDF | In a regulated market, the certificate *is* the product licence. |
| On-page modal CTA | Zero navigation cost: the conversion action never leaves the page. |
| Cross-sell (shop/rental) after the main pitch | Monetises a visitor who is not ready to buy the primary offer. |

### 1.3 Mobile experience

Sticky header with burger; the quote modal is reachable from every section (repeated `#modal20` anchors); cards stack to one column; the city list becomes a long scroll (a genuine weakness — ~120 links with no search/filter); rating strip collapses to 3 stacked rows; touch targets are large. **Weaknesses to beat:** the city list is unusable on mobile, and the page is extremely long with no in-page navigation.

---

## 2 · Phase 2 — gap analysis

Scoring: quality of what FEL DRONE already has (0–5) · complexity (S/M/L) · business impact (1–5).

| # | Feature | Competitor | FEL DRONE today | Q | Missing | Proposed improvement | Files | Cx | Impact | P |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Structured data** | Basic | `Organization` only, static in `template.html` | 2 | No `FAQPage`, no `Service`, no `BreadcrumbList`, no `ItemList` — 6 real routes share one head | Per-route JSON-LD hook: `FAQPage` (real FAQ copy), `ItemList` (`/services`), `Service` + `BreadcrumbList` (detail pages), `BreadcrumbList` elsewhere. **No** `Organization` duplication, **no** `aggregateRating` | `src/router/jsonld.ts` (new), `src/router/seo.ts`, pages | M | 5 | **P0** |
| 2 | **Persistent mobile CTA** | Modal trigger repeated in every section | Header CTA disappears on scroll; on `<xl` it is **inside the burger sheet** | 2 | A phone visitor must open a menu to request a quote | Fixed bottom action dock (`<lg`): "Demander un devis" + "Appeler", safe-area aware, hidden while the sheet is open and in print | `src/components/MobileActionDock.tsx` (new), `src/App.tsx`, dictionaries | M | 5 | **P0** |
| 3 | **Credibility / verifiable facts** | Review wall + logo wall + certificate | Legal facts only in `Mentions légales` and `/a-propos` | 2 | No trust signal in the marketing flow — and inventing one is forbidden | **Transparency band**: legal form, seat + wilaya, Plus Code, declared activities, direct line, and an explicit "what we publish / what we refuse to claim without evidence" statement linking to `Mentions légales`. RC number **stays out** of the marketing flow (README rule 2) | `src/components/Credentials.tsx` (new), `src/pages/HomePage.tsx`, dictionaries | M | 4 | **P0** |
| 4 | **Guided chooser** | "Aide pour choisir ma formation" | 7 services listed; visitor must self-diagnose | 2 | No assisted selection; wrong-service enquiries cost triage time | **Service finder**: 2 questions (need type + context) → ranked recommendation among the 7 *existing* poles → CTA that pre-fills the quote form with the canonical `apiValue`. Indicative, never a promise | `src/components/ServiceFinder.tsx` (new), `src/pages/ServicesIndexPage.tsx`, dictionaries | M | 4 | **P1** |
| 5 | **FAQ depth** | Long-form + per-page FAQs | 6 items, home page only | 3 | No question about deliverables, site access/authorisations, quote accuracy, post-delivery | +4 genuine items recomposed from already-validated content (method steps 01–08, service points); parity checker count updated 6 → 10 | dictionaries ×3, `scripts/check-i18n.mjs` | S | 4 | **P1** |
| 6 | **Service detail conversion** | Dedicated pages with price, financing, programme | Detail pages: intro, coverage, steps, one CTA card, related | 3 | CTA scrolls away; no at-a-glance summary; no per-service questions | Sticky conversion column (`lg`), "fiche" summary built from existing `tag`/`priority`/`points`/`steps`, link to the related FAQ, second CTA (phone) | `src/pages/ServiceDetailPage.tsx`, dictionaries | M | 4 | **P1** |
| 7 | **Form friction** | Modal form, short | Excellent already: `aria-invalid`/`aria-describedby`, focus-first-error, honeypot, 12 s timeout, 429 + offline + `mailto` fallback, reference number, char counter | 4 | `wilaya` is free text (highest-abandonment field for a mobile visitor); no reassurance line at the decision point | **Additive only**: quick-fill chips for real neighbouring wilayas + a one-line reassurance above submit. Payload, field names, validation and honeypot **byte-identical** | `src/components/QuoteForm.tsx`, dictionaries | S | 4 | **P1** |
| 8 | **Sitemap freshness** | n/a | 11 URLs, `changefreq` + `priority`, no `lastmod` | 3 | No `lastmod`; two copies (root + `public/`) can drift | Add factual `lastmod` (date of the last content change) to both copies, kept byte-identical | `sitemap.xml`, `public/sitemap.xml` | S | 2 | **P2** |
| 9 | **Post-service retention** | Community + pilot database + follow-up | Method step 08 mentions "livraison & archivage" only | 2 | Nothing tells the buyer what happens *after* delivery | Fold "après la mission" into the transparency band (archiving, follow-up on request) — using only what the method already states | `src/components/Credentials.tsx`, dictionaries | S | 3 | **P2** |
| 10 | **Performance** | Heavy page, many images | 519 kB single-file (163 kB gzip), remote Pexels images with pinned crops + `srcSet` + explicit `width/height` (zero CLS), `fetchpriority=high` LCP preload, lazy iframe | 4 | Single-file build inlines everything by design | Measure, don't guess: re-measure bundle + verify no new eager image, no layout shift, no extra request. No config change (protected file) | — | S | 2 | **P2** |
| 11 | **Review wall / ratings** | Google 5/5·716, Trustpilot 4,9/5·153, Facebook 5/5·101, dated + deep-linked | None | — | Would be the biggest win **if the data existed** | **NOT IMPLEMENTED** — forbidden by README rule 1 and by the brief itself ("never invent customer reviews"). The `Credentials` component is data-driven so real reviews can be dropped in later without a redesign | — | — | — | **blocked** |
| 12 | **Client logo wall** | 36 real logos | None | — | — | **NOT IMPLEMENTED** — no verified client list exists | — | — | — | **blocked** |
| 13 | **Prices / financing** | Explicit € prices, CPF/OPCO | Deliberate policy: no price displayed, "sur devis" | — | — | **NOT IMPLEMENTED** — contradicts the frozen editorial policy ("Aucun prix affiché") and Algerian financing schemes are not documented for this company | — | — | — | **blocked** |
| 14 | **City landing pages** | ~120 programmatic pages | 1 seat (Aïn El Assel, El Tarf) | — | Long-tail local capture | **NOT IMPLEMENTED** — would assert coverage the company does not claim ("nous étudions la logistique et répondons sur la faisabilité"). Thin duplicate pages would also risk a helpful-content penalty. Revisit only with real missions per wilaya | — | — | — | **blocked** |
| 15 | **Training catalogue** | 4 courses + 3 specialisations, RS6691, Qualiopi | FEL DRONE does not offer training | — | — | **NOT IMPLEMENTED** — the brief forbids advertising training the company does not provide; declared activities (RC) contain none | — | — | — | **blocked** |
| 16 | **hreflang** | n/a (single language) | 3 languages on **one URL** each, chosen client-side | 3 | `hreflang` needs distinct URLs per language | **NOT IMPLEMENTED** — requires URL restructuring, which the brief forbids ("existing routing"). Documented as the top future SEO lever | — | — | — | **blocked** |
| 17 | **Conversion tracking / analytics** | n/a | None in the repo | — | No funnel measurement | **NOT IMPLEMENTED** — no analytics exists to be compatible with; adding a tag manager is a new third-party dependency + a privacy/CSP decision for the owner. Recommended next step, needs approval | — | — | — | **blocked** |

### Priority summary

- **P0 (implemented):** #1 structured data · #2 mobile action dock · #3 transparency band
- **P1 (implemented):** #4 service finder · #5 FAQ depth · #6 service-detail conversion · #7 form friction
- **P2 (implemented):** #8 sitemap `lastmod` · #9 post-mission retention · #10 performance measurement
- **Blocked / intentionally not implemented:** #11–#17 (each with the reason above)
