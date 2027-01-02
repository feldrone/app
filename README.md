# FEL DRONE — corporate website

SARL FEL DRONE (El Tarf, Algérie): vente, location, maintenance et prestations
de services par drone professionnel.

## Stack

- Vite 7 + React 19 + TypeScript (strict)
- Tailwind CSS 4 — design tokens in `src/index.css` (`@theme`)
- No UI framework, no animation library: interactions are ~50 lines of
  hand-rolled IntersectionObserver (`src/components/Reveal.tsx`)
- Single-file production build (`vite-plugin-singlefile`)

## Commands

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # serve dist/ (host allowlist: *.e2b.app, see vite.config.ts)
npm run pages:sync # after build: write the single-file bundle to ./index.html
                   # (the entry GitHub Pages' branch source serves under /app/)

npm run typecheck   # TypeScript, strict
npm run brand:check # brand assets are in sync with the generator
npm run check:i18n  # FR/EN/AR completeness, RTL, no placeholders, RC number
npm run check:seo   # sitemap == router, titles/descriptions ×3, noindex, JSON-LD
npm run test:api    # request API end-to-end suite (simulated Upstash/Supabase/Resend)
npm run dev:api     # the API handlers over node:http on :8787
```

Owner checklist (Vercel variables, Supabase, data files to fill, texts for a
lawyer) — in Arabic, step by step: **[`docs/A_REMPLIR.md`](docs/A_REMPLIR.md)**.

## GitHub Pages deployment

- `base: "/app/"` in `vite.config.ts` matches the Pages project path.
- Pages currently deploys **branch `main` / root**. The repo-root `index.html`
  is therefore the *built* single-file bundle (generated — never edited by
  hand); the Vite source template lives in `template.html` (`npm run dev`
  opens `/template.html`).
- `.github/workflows/deploy.yml` builds on every push to `main`, refreshes
  the generated root `index.html` + `favicon.svg` (commit `[skip ci]`), and
  additionally uploads `dist/` as a Pages artifact — so the site also works
  out of the box if the Pages source is ever switched to "GitHub Actions".
```

## Content & imagery — how to change them

| What to change                  | Where                          |
| ------------------------------- | ------------------------------ |
| Legal identity, contacts, RC number | `src/data/company.ts`       |
| Page copy — French (reference)  | `src/data/content.fr.ts`       |
| Page copy — English             | `src/data/content.en.ts`       |
| Page copy — Arabic (العربية)    | `src/data/content.ar.ts`       |
| Leadership entries (1..N)       | every dictionary → `leadership.members` (names also in `data/company.ts → teamMembers`) |
| Services (cards, workflows, CTAs) | every dictionary → `services.list` |
| FAQ entries                       | every dictionary → `faq.items`    |
| Quote API (backend)               | `api/` + `lib/quote-core.mjs` (see `docs/BACKEND.md`) |
| Photography (source & crops)    | `src/lib/images.ts`            |
| Logo mark & wordmark            | `scripts/brand-gen.mjs` (generator) → `src/brand/brandmark.ts` + `public/brand/*.svg` + `public/favicon.svg` |
| Identity rules, lockups, palette  | `docs/BRAND.md` + `public/brand/`    |
| Image licensing inventory       | `docs/IMAGES.md`               |

The current identity is **v11 "QUAD FD"**: one emblem that combines a
simplified front-view quadcopter (two rotor blades over two motor hubs on a
central body) with a heavy geometric F+D monogram, plus the "FEL DRONE"
wordmark typeset in the project typeface. Geometry, usage rules and the full
asset manifest live in **[`docs/BRAND.md`](docs/BRAND.md)**; ready-to-use SVGs
in `public/brand/`. Nothing is hand-drawn: `scripts/brand-gen.mjs` is the one
geometry source — it emits every brand SVG, `src/brand/brandmark.ts` (which
`src/components/Logo.tsx` renders) and the favicon chip. Change geometry
there, then run `npm run brand:gen`. `npm run brand:check` (CI + the Vercel
build command) fails if the committed assets drift from the generator.


Factual rules for this site:

- **Only company-supplied data is published.** No testimonials, no client
  logos, no statistics, no awards unless the company provides them.
- **No administrative or financial data in the marketing UI.** Share
  capital, registry dates and similar fields live in `src/data/company.ts`
  as internal records and are never rendered; the Registre de Commerce
  number appears solely in the discreet "Mentions légales" block (footer
  link), outside the marketing flow, and is stated exactly as registered.
- **Drone imagery only.** Every aviation visual must show real professional
  UAVs, operators or workshops — never manned aircraft, cockpits, airports
  or military hardware (see `docs/IMAGES.md`).

## Launch blockers — owner inputs

Phase 2 of the upgrade (C6) is driven by six owner inputs. **Two were answered on
2026-09-17 and four are still empty.** The rule in this repository is that an
empty input is never filled in by guesswork — an answer is applied, an absence is
not. Each row says what the site does today and what changes the moment a value
arrives.

| Input | Status | What the site does now | What supplying it changes |
| --- | --- | --- | --- |
| `AGREMENT_CNSAPB` | **empty — launch blocker** | No accreditation claim anywhere. The transparency band states that certifications and approvals *not issued* to the company are not published. | The accreditation appears in the hero and in “Mentions légales”, worded exactly as granted. |
| `PILOT_CERTIFICATE` | **empty — launch blocker** | The certified-pilot claim is removed: `safety.standards` carries two standards (systematic flight plan, aeronautical supervision) instead of three. | The row returns with the certificate’s exact reference and the band renumbers to three. |
| `THERMAL_SENSOR` | **answered “no” on 2026-09-17 — applied** | Thermography is withdrawn the way the table said it would be: no card on the landing page, no tile in the catalogue, no question in the assistant, no option in the quote form, no sitemap entry and no structured data. `/services/thermographie` answers with the catalogue and replaces the address, so an older link resolves instead of failing. The service’s copy stays in all three dictionaries behind the gate. | Set `CAMERA_THERMIQUE: true` in `FEATURES` (`src/data/features.ts`) — the one place the answer lives; `OWNER_SENSOR_INPUTS.thermal` in `src/data/sections.ts` is derived from it and is not edited by hand. The service, its route, its card, its assistant question and its quote option all return together, with no dictionary or component edit. |
| `MULTISPECTRAL_SENSOR` | **answered “no” on 2026-09-17 — applied** | Agriculture is withdrawn the same way, and the NDVI wording went with it: the hero’s sector row (“NDVI & suivi de parcelles”), the catalogue lede, the meta and Open Graph descriptions. The two sensor rows of the withheld equipment band were deleted rather than left null — they can never be filled now, so keeping them would imply a payload the company does not fly. | Set `CAPTEUR_MULTISPECTRAL: true` in the same `FEATURES` object (it drives `OWNER_SENSOR_INPUTS.multispectral`). The deleted rows are the one part that needs copy: they are in the git history at `bcc7eac`. |
| `DOMAIN_EMAIL` | empty | The published address stays `contact.feldrone@gmail.com`. | The dictionaries, the mailto links and the API’s `NOTIFY_TO` move to the domain address. |
| `TECH_LEAD_BIO` | empty | The technical lead’s existing note is kept exactly as written. | The supplied biography replaces it in all three languages. |

Four of these rows are still values only the company can supply; two are answers
that have been applied. Until the rest arrive the site says less, never more — and
the equipment and demonstration bands stay withheld for the same reason
(`docs/MEDIA-SLOTS.md`). The quote API keeps accepting `Thermographie` and
`Agriculture` as service values (`lib/quote-core.mjs`): the backend whitelist is a
vocabulary, and rejecting a request that arrives by e-mail would lose a lead. The
site simply no longer offers them.

## Notes

- Photography is hotlinked from the Pexels CDN with server-side crops
  (`auto=compress`, `fit=crop`, explicit `w`/`h`) — to move to self-hosted
  optimized files, change the URL builders in `src/lib/images.ts` only.
- Every form posts to the request API (`POST /api/quote`, see below): the
  project wizard and the call-back dialog (opened from any « Demander un
  devis »), `/contact`, `/support`, `/location`, `/boutique`, `/rejoindre`,
  `/recrutement`, « Me prévenir » on `/location/drones` and the withdrawal
  form (published only once its legal text exists). A 400 shows the field errors, a 429 says « trop d'envois
  récents », and a missing API (404/405), a 503 or no network shows the direct
  contacts (prefilled e-mail, WhatsApp, phone) — never a fake success.
- Print: the whole page prints as a clean document — chrome, photos and
  interactive UI are hidden and page-break rules keep headings with their
  content (see `src/index.css` under `@media print`).
- SEO: each route sets its title, description, canonical and Open Graph in
  the active language through `usePageMeta` (`src/router/seo.ts`); JSON-LD
  lives in `src/router/jsonld.ts`. The production domain is `company.url`
  (`src/data/company.ts`); change it there and in `public/robots.txt` +
  `public/sitemap.xml` when the final hostname is decided — `npm run
  check:seo` fails if the sitemap and the router disagree. `/admin`,
  `/mon-espace`, the account pages and the 404 are `noindex`.

## Languages — Français · English · العربية

The site is trilingual, with no framework migration and no i18n dependency:
three typed dictionaries (`src/data/content.{fr,en,ar}.ts`) share one contract
(`src/i18n/types.ts`), and a small React context (`src/i18n/index.tsx`) applies
the choice to `<html lang>` / `<html dir>` and remembers it in localStorage.
The header (and the mobile sheet) carries the FR · EN · AR selector.

- French stays the default and the reference language; the static `<title>`,
  meta and structured data in `template.html` remain French for SEO.
- Arabic ships a real RTL layout: the shell carries `dir="rtl"` and the
  components use logical properties (`ps-*`, `me-*`, `start-*`, `text-start`),
  so navigation, cards, forms and the footer mirror by themselves. Latin locks
  (the brand lockup, the Registre de Commerce number, phone numbers) stay
  left-to-right inside Arabic text.
- The quote form posts the same payload in every language: the service value
  handed to `POST /api/quote` is always the canonical French identifier, so the
  API contract, validation, honeypot, rate limiting and email flow are
  untouched.
- `npm run check:i18n` fails the build if a language is incomplete, if a
  placeholder string appears, if French leaks into another language, or if the
  Registre de Commerce number drifts.

Details, conventions and the reviewer checklist: **[`docs/I18N.md`](docs/I18N.md)**.

## Quote-request API (backend)

Every form posts to `POST /api/quote` — one endpoint, ten request types
(`quote`, `callback`, `support`, `rental`, `purchase`, `training`, `pilot`,
`job`, `notify`, `withdrawal`) — served by Vercel serverless functions in
`api/` sharing one dependency-free core (`lib/quote-core.mjs`): server-side
validation + sanitisation, per-IP rate limiting, a honeypot, persistent
records (Upstash Redis when configured, in-memory for dev) and best-effort
email notification to the company via Resend. A private, token-guarded
`GET/PATCH /api/quote-requests` powers the private register at **`/admin`**
(no link, `noindex`; the `ADMIN_TOKEN` is typed once and kept in the tab's
session storage — filters by type and status, status changes, CSV export), and `GET /api/my-requests` (phase 9) lets a signed-in client
read their own requests — the token is verified by Supabase and the answer is
filtered on the user id it carries.

**Client accounts** run on Supabase Auth over its REST API and need four
variables: `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (site) and
`SUPABASE_URL` + `SUPABASE_ANON_KEY` (API). While they are missing there is no
« Se connecter », none of `/connexion`, `/mot-de-passe-oublie`,
`/nouveau-mot-de-passe` or `/mon-espace` is published, the wizard's account step
is hidden — and every assistant still works without an account.
`SUPABASE_SERVICE_ROLE_KEY` is never read and must never be set.

```bash
npm run dev      # site — vite proxies /api to the local API
npm run dev:api  # same handlers over node:http (:8787)
npm run test:api # end-to-end + security-regression suite
```

Required environment variables are documented in `.env.example` and
`docs/BACKEND.md` (deployment, security notes, request schema). No secrets
are committed and the frontend never imports backend code. Without an API
(e.g. the GitHub Pages deployment) the forms detect it and offer the direct
contacts — they never pretend a message was sent. In production without
Upstash the API answers 503 instead of keeping requests in memory (B2).

For Vercel hosting, `vercel.json` builds with `VITE_BASE=/` so the bundle
serves at the domain root (GitHub Pages keeps the `/app/` base).
