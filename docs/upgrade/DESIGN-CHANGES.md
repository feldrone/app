# FEL DRONE — V14 design pass: complete modification record

Every change made by the "upgrade FEL DRONE using specialized GitHub skills"
mission, with its reason and its rollback path. Plan and self-critique:
[`DESIGN.md`](./DESIGN.md) · skill provenance and security review:
[`SKILLS.md`](./SKILLS.md) · test results: [`QA.md`](./QA.md) §6.

**Scope discipline.** 26 files changed, **+959 / −564 lines**, all of them
presentation: `src/index.css`, 19 components, 6 pages. **Zero** new files,
**zero** new dependencies, **zero** changed routes, **zero** changed dictionary
strings, **zero** changed API payloads, **zero** changed brand assets.
`package.json` and `package-lock.json` are byte-identical to their committed
state. No page lost a feature, a string, an image, a link or a claim.

---

## 1 · Rollback path (three independent ways)

| # | Method | What it restores |
| --- | --- | --- |
| 1 | `git stash list` → the entry **"V14 snapshot (design pass complete)"**, and the earlier **"V13 snapshot (pre-design pass)"** = commit `c3e4ff9622cbe26dc8ec4778ec2d08fe710d7690` | the whole worktree at either point |
| 2 | `.upgrade-verify/snapshot-v13/src-and-css.tgz` (112 kB, 61 entries: `src/`, `template.html`, both `sitemap.xml`, `scripts/check-i18n.mjs`) | `src` + CSS exactly as they were **before** this design pass |
| 3 | `git checkout -- <path>` per file | any single file, since every modified file was clean at the branch point `dad4e4de` |

Nothing is committed or pushed: the work lives in the working tree of
`arena/01a0b0ac-app`, `main` is untouched, and no deploy was triggered.

## 2 · Tell audit, measured — before and after

Counts are `grep` over `src/` **and** confirmed on the rendered page
(`.upgrade-verify/route-report.mjs`, all 12 routes, three languages).

| Generic-design tell | V13 (before) | V14 (after) | Where it went |
| --- | --- | --- | --- |
| Tracked-out ALL-CAPS labels (`uppercase tracking-[…]`) | **22** | **0** | Sentence case at 12–13.5 px with the tick rule |
| `→` appended to link and button text (`ArrowRight`) | **35** | **0** | Labels already name the action; affordance moved to fill, border and underline |
| Decorative soft shadows (`shadow-[0_…]`) | **16** | **2** | The two survivors are real elevation: the header's floating services panel and a 1 px hairline under the language control |
| Round bullet dots (`rounded-full`) | **2** | **0** | Square `datum` markers — the brand has no radius at all |
| Staggered per-item entrance delays (`delay={…}`) | **31** | **0** | One orchestrated hero moment; every other block reveals as one |
| Scroll-reveal wrappers (`<Reveal>`) | **43** | **32** | Removed where they only created a cascade (hero, 7 service cards, 8 method steps, 10 FAQ rows, 4 specimens, 3 principles, 3 members ×2, 6 catalogue cells, 3 related links) |
| Numbering that is not a sequence | **5 blocks** | **0** | Principles, poles, specimens, after-mission items and the sector rail de-numbered; the eight method steps and the `S.1–S.3` clauses keep theirs because those *are* ordered / citable |
| Meta strings joined with ` · ` or `WORD — fragment` | hero phone line, card badges | **0** | Two-field readouts instead of punctuation-joined chrome |
| Decorative gradient washes over imagery | **2** (hero, safety) | **0** | Captions moved below the frame, so no scrim is needed |
| Identical card kit | 7 service cards + 4 specimen cards | **0** | Editorial index rows + a specimen sheet of unexposed plates |

## 3 · The three devices that replaced the chrome

All three are drawn from the subject and from the approved v12 mark, and all
three are CSS-only (no dependency, no image, no JavaScript):

| Device | Class | What it is | Why it is not decoration |
| --- | --- | --- | --- |
| **Survey plate** | `.survey-plate`, `.survey-plate--inverse` | 1 px ink frame with two opposing registration corners, plus a datum strip | It frames *real* imagery and carries the company's real Plus Code and seat. The dark variant keeps the system coherent on the navy band |
| **Tick rule** | `.tick-rule` | One long tick and four short ones, drawn in `currentColor` | A survey scale bar: it replaces the anonymous dash before every label and inherits the tone of whatever band it sits on. Mirrored in RTL |
| **Sheared bar** | `.hero-shear` | A 45° parallelogram in signal colour, used as the headline's line break | The C2 "STADIUM-D" mark ends in a 45° sheared tail (`docs/BRAND.md`); the headline borrows the brand's own geometry. Mirrored in RTL |

Supporting pieces: `.index-row` / `.index-row__n` / `.index-row--lead` (the
editorial index), `.datum` / `.datum--void` (filled = published, hollow =
deliberately not claimed), `.hero-stage [data-i]` (the orchestrated entrance),
`.sheet-scroll` (drawer scroll containment).

## 4 · File-by-file record

| File | +/− | What changed, and why |
| --- | --- | --- |
| `src/index.css` | +248 / −6 | The V14 craft layer (§3) plus: `color-scheme: light`; `touch-action: manipulation` and an intentional tap-highlight on controls; `text-wrap: pretty` on body copy; **focus ring in paper white on the dark register** (the global `navy-800` ring measured ≈1.2:1 against a `navy-900` button — every primary CTA had an effectively invisible keyboard focus indicator); refined `.reveal` easing (expo-out, 10 px travel); hero animation excluded from print; reduced-motion off-switch. The existing `@theme` tokens, the RTL block, the footer link rules and the V13 footer-clearance media query are untouched |
| `src/components/SectionHeading.tsx` | +19 / −11 | Highest leverage: 11 sections reuse it. ALL-CAPS tracked eyebrow + dash → tick rule + sentence case; headline from `1.9/2.4rem` medium to `clamp(1.8rem→2.75rem)` at `−0.022em`; lede measure capped at `max-w-xl` and `1.62` leading |
| `src/components/Hero.tsx` | +120 / −79 | Rebuilt as the survey plate (§3): five stacked `Reveal`s → one CSS-orchestrated load moment with `backwards` fill (content is visible even if animations never run); arrow removed from the primary CTA; gradient wash removed; button shadow removed; `PHONE — ligne directe` em-dash meta → two-part readout; sector rail de-capitalised, aligned on a 54 px indent; plate foot carries the real Plus Code + locality. **Also fixed a defect this pass introduced**: JSX drops newline-only whitespace, which glued the headline into "aériensexploités" for assistive tech and text extractors — the two lines are now explicit blocks with a kept whitespace node, and the harness asserts it |
| `src/components/Services.tsx` | +146 / −130 | Seven identical cards → an **editorial index**: one ruled row per pole with its catalogue reference, thumbnail, tag, title, intro, coverage, method accordion and two actions; the three priorities sit on white with a square datum stating a real fact. Layout changed from "heading above a grid" to a **heading band over a full-width index** — the first attempt kept the heading beside an 8-of-12 column, and the arithmetic failed: at 1024 px a four-column row left ~130 px for the title and intro. Now the heading band spans the container, the row's text column keeps ~480 px at the breakpoint and ~860 px at 1440, and the honesty note sits beside the heading instead of trailing the list. On a phone the photograph leads and the reference then labels the text (explicit `order-*`, so the reference number still sits directly above what it numbers). Every string, image, alt, link, `aria-expanded`/`aria-controls` pair and `requestQuote(apiValue)` call is preserved |
| `src/components/Demonstration.tsx` | +48 / −30 | Four identical cards with `01`-badges, ALL-CAPS badges and dashed placeholder boxes → a **specimen sheet**: each deliverable gets an *unexposed* survey plate (the frame is ready, the media is not), which turns the honesty device into the design. The 12-word disclaimer is stated once for the sheet instead of four times — each `desc` still carries its own demonstration statement in all three languages |
| `src/components/Method.tsx` | +27 / −18 | The one honest sequence keeps its numbers, now set as **waypoints on a flight path**: a continuous hairline on the inline-start edge with each reference in a square sitting on the line. Eight staggered reveals → one |
| `src/components/Expertise.tsx` | +41 / −27 | Three principles are not a sequence: `01/02/03` removed (the dictionary values are untouched), replaced by a ruled definition list — term left, statement right. Field photograph framed in the survey plate. Three staggered reveals → one |
| `src/components/Equipment.tsx` | +52 / −46 | Was the fifteenth repetition of heading-left / content-right. Now a horizontal header band (title left, the two honesty statements right) over a **three-column specification sheet**. `AÉRONEFS`-style tracked capitals → sentence case with the tick rule, so the eye reaches the values, including the ones that honestly say "à compléter" |
| `src/components/Safety.tsx` | +30 / −23 | Gradient scrim removed and the caption moved below the frame; the plate's inverse variant keeps the device language on the only dark band; `S.1–S.3` clause references deliberately **kept** (citable designations, not an invented order); list closes with a bottom rule; three staggered reveals → one |
| `src/components/Leadership.tsx` | +13 / −5 | Role no longer a tracked ALL-CAPS label; monogram tiles take the brand ink (three people read as one mark instead of three placeholders); per-member stagger removed |
| `src/components/Credentials.tsx` | +68 / −58 | The V13 band was carrying five tells at once. Labels to sentence case, `BadgeCheck` icon dropped (the tick rule does the work), round dots and the dash bullet → one marker system where **filled = published** and **hollow = refused**, the invented `01/02/03` on the after-mission list removed, the arrow on the legal-notice link replaced by an underline affordance, four staggered reveals → two column reveals. The three `ul`s keep exactly 5 / 5 / 3 rows and the RC number still appears nowhere in the marketing flow |
| `src/components/PageHeader.tsx` | +8 / −3 | Shared masthead for every route: tick-rule eyebrow, and the H1 joins the one type scale (`clamp(2rem→3.1rem)`, semibold, `−0.03em`) so a route page opens with the same voice as the landing hero |
| `src/components/Header.tsx` | +8 / −12 | Three arrows and the CTA shadow removed; the ALL-CAPS "all services" entry in the sheet → sentence case; the mobile sheet gets `overscroll-behavior: contain` and slides off the inline-end edge in **both** directions (an RTL visitor no longer gets a mirror-image slide); the floating services panel keeps its elevation shadow on purpose |
| `src/components/Footer.tsx` | +14 / −2 | The two column headings carry the tick rule, so the device language runs to the last line of the page; tracked capitals → sentence case. The `ArrowUp` on "back to top" **stays** — that arrow encodes a direction instead of decorating a label |
| `src/components/Contact.tsx` | +4 / −4 | Section H2 aligned to the shared display scale; eyebrow device; last stagger delay removed |
| `src/components/Faq.tsx` | +18 / −14 | Ten staggered reveals → one for the list; comment corrected (the plus rotates into a **cross**, not a minus). The accordion mechanics, ids and single-open behaviour are untouched |
| `src/components/QuoteForm.tsx` | +5 / −7 | Panel shadow and submit-button shadow removed (flat ink), two arrows removed, one ALL-CAPS micro-label to sentence case. **No change to the payload, validation, honeypot, rate-limit handling, success/offline states, `id="quote-form"`, or the uncontrolled-by-design fields** |
| `src/components/ServiceFinder.tsx` | +6 / −16 | Three ALL-CAPS labels to sentence case, two arrows and one button shadow removed. The assisted-selection logic, its seven needs, four contexts and the "indicative orientation" wording are untouched |
| `src/components/MobileActionDock.tsx` | +2 / −7 | Arrow and shadow removed from the dock CTA. Safe-area inset, `min-h-12` targets, reduced-motion-aware scrolling, `no-print`, `z-30` and the `tel:` link are unchanged |
| `src/components/LegalNotice.tsx` | +3 / −3 | Three tracked ALL-CAPS labels → sentence case. The RC number's single authorised rendering is unchanged |
| `src/pages/ServicesIndexPage.tsx` | +35 / −16 | The only content page with **no imagery at all** now shows its six photographs (already-validated entries, so no new asset and no new claim), each with alt text, intrinsic dimensions and `loading="lazy"`; six staggered reveals → one; reference numerals set as data; the detail link gains an underline affordance now that its arrow is gone; cells respond to the pointer |
| `src/pages/ServiceDetailPage.tsx` | +16 / −14 | The service photograph joins the survey plate with the seat line as its datum strip; coverage ticks → the square datum, so the same data carries the same marker on every route; three arrows, one shadow, one ALL-CAPS label removed; three staggered reveals → one. The V13 sticky conversion column and at-a-glance sheet are untouched |
| `src/pages/AboutPage.tsx` | +16 / −16 | Section H2 aligned to the shared scale; service reference numerals set as data; monogram tiles match `Leadership`; per-member stagger removed; arrow, shadow and two ALL-CAPS labels removed |
| `src/pages/DevisPage.tsx` | +4 / −5 | Arrow and one ALL-CAPS label removed; last stagger delay removed |
| `src/pages/ContactPage.tsx` | +3 / −4 | Arrow and shadow removed; last stagger delay removed |
| `src/pages/NotFoundPage.tsx` | +5 / −8 | H1 aligned to the shared display scale; arrow and shadow removed; the empty `{link.primary && ()}` left behind by the arrow removal was deleted (it was a syntax error caught by `tsc` before it could ship) |

## 5 · Deliberately **not** changed

| Not changed | Reason |
| --- | --- |
| The hairline / zero-radius / dense-column language | `docs/BRAND.md` pins it: a hard-edged plate, one flat ink, no strokes, gradients, 3D or shadows. The adopted skill lists that look as a tell *and* states that a pinned direction overrides a default. What was fixed is the uniformity, not the device |
| The palette, the IBM Plex superfamily, the Lexend wordmark, the v12 symbol, every brand SVG | Frozen identity; `npm run brand:check` still reports 17 files, 0 drift |
| All three dictionaries, `i18n/types.ts`, `scripts/check-i18n.mjs` | A CSS-and-markup pass needs no new string, so the 16 parity invariants cannot drift and no claim can change. Copy redundancy in `demonstration.items[].desc` was **identified and left alone**: rewriting trilingual copy is a separate decision, and the repetition is a disclosure, not a mistake |
| Routing, `App.tsx`, `router/*`, `utils/*`, `lib/images.ts`, `data/company.ts`, `main.tsx`, `brand/brandmark.ts`, `Logo.tsx`, `Reveal.tsx`, `LanguageSwitcher.tsx` | Untouched: architecture, contracts and identity are out of scope for an art-direction pass |
| `api/`, `lib/quote-core.mjs`, `vercel.json`, `vite.config.ts`, `.github/workflows/deploy.yml`, `docs/BACKEND.md`, `scripts/test-api.mjs` | Protected: hash- and mtime-verified unchanged (§6) |
| New photography, video, illustration, testimonials, ratings, client logos, prices, statistics, certifications | Forbidden by the project's factual rules and by this mission's rule 4. The four media slots stay honest placeholders — now expressed as unexposed plates |
| A second typeface, gradients, glassmorphism, parallax, scroll-jacking, counters that animate numbers | Named as generated-design tells; animated counters would also manufacture statistics |

## 6 · Protected-file verification (after the pass)

`sha256` on disk, and modification times that all predate the design pass
(18:37, from the earlier V13 session):

```
eab9a9fe9575cdac  .github/workflows/deploy.yml      d9c297e70b71f14b  api/quote-requests.js
58e6279bbfe2fe6c  docs/BACKEND.md                   25f8dc4f0be93d4d  lib/quote-core.mjs
3bb963745de1f084  scripts/test-api.mjs              93dde8ee9899303a  vercel.json
252bfeac0a3e9067  vite.config.ts                    e062ec53734c92fe  package.json
8f3b37628c2d0e0d  package-lock.json
```

All nine match the values recorded in [`BASELINE.md`](./BASELINE.md). Note that
`BASELINE.md`'s 58-file inventory is the **pre-V13** state, so the files that V13
and V14 legitimately modified show as changed against it; the protected list
above is the contract that matters, and it holds.

## 7 · Built artefacts

`index.html`, `404.html`, `favicon.svg`, `robots.txt` and `sitemap.xml` at the
repository root are generated. They were regenerated only through the sanctioned
path, never by hand:

```bash
npm run build && npm run pages:sync          # root artefact, base /app/  -> 553.54 kB (gzip 174.61)
VITE_BASE=/ npm run build                    # dist/ for Vercel + preview -> 553.45 kB (gzip 174.60)
```

Root artefacts after the pass: `index.html` 534,731 B, `404.html` 3,055 B, plus
`favicon.svg`, `robots.txt`, `sitemap.xml` (the two sitemaps byte-identical, 11
`<lastmod>` entries each).

One finding worth recording: **Tailwind's automatic source scan reads the tracked
root `index.html`**, so utilities used by a previous build keep regenerating
themselves until the artefact is refreshed. Building and syncing twice dropped
six dead shadow utilities and 7.2 kB of raw bundle (559.26 → 552.03 kB) with no
source change at all.
