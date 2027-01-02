# FEL DRONE — premium design pass: plan, self-critique, record (V14)

Method: the two passes required by the adopted **frontend-design** skill
(anthropics/skills, Apache-2.0) — plan a compact token system, review it against
the brief, revise what reads as a generic default, then build. Audit checklist:
**Vercel Web Interface Guidelines** (MIT). See [`SKILLS.md`](./SKILLS.md) for the
discovery and security review.

---

## 1 · Grounding: what the subject actually is

Aerial survey and photogrammetry out of Aïn El Assel (El Tarf, Algeria), run with
aviation discipline: a plan before every flight, a check-list before every
take-off, and a **georeferenced deliverable** as the product. The most
characteristic object in that world is not a drone in the sky — it is *the
surveyed frame*: an image that knows where it is.

Real material available (nothing invented): Plus Code `Q9JM+542`, the commune and
wilaya, the eight-step method, seven poles, three priority poles, the C2
"STADIUM-D" mark with its **45° sheared tail**, ink `#0e1f30` on paper `#fbfaf8`
with signal `#b4823c`, IBM Plex Sans as the single UI superfamily and Lexend 700
reserved for the wordmark.

## 2 · Tell audit — the current site scored against the skill's own list

The skill names five clusters that make a page read as generated. Measured on the
source before this pass:

| Tell (verbatim from the skill) | Evidence found | Verdict |
| --- | --- | --- |
| "a tracked-out ALL-CAPS eyebrow label above every heading" | `SectionHeading` renders `uppercase tracking-[0.24em]` and is reused by **11 files**; **22** tracked-uppercase labels in `src/` | **Guilty — fix** |
| "a '→' appended to link and button text" | **35** `ArrowRight` instances, including on the primary submit action | **Guilty — reduce** |
| "fade-and-slide-up entrances on each section … read as AI-generated" | **43** `<Reveal>` wrappers, each `opacity + translateY(14px)` | **Guilty — reduce to one orchestrated moment** |
| "numbered markers (01/02/03) … only appropriate if the content really is a sequence" | 01–03 on *principles*, 01–07 on *poles*, 01–04 on *specimens*, 01–03 on my own V13 after-mission list — none are sequences. Only the eight method steps are | **Guilty — de-number everything but the method** |
| "the SaaS-card kit: content chopped into identical rounded cards" | Seven identical service cards, four identical demonstration cards, hard shadows on hover | **Guilty — replace with an editorial index** |
| "broadsheet layout with hairline rules, zero border-radius, dense columns" | **89** `border-line` hairlines, **4** radius utilities, **15** files using the same `lg:grid-cols-12` heading-left/content-right grid | **Kept deliberately — see §4** |

## 3 · Token system (compact, per the skill)

**Colour — unchanged, because the brand is frozen.** `docs/BRAND.md` fixes ink
`#0e1f30`, paper `#fbfaf8`, signal `#b4722c`/`#b4823c` and states "no new brand
colour was introduced". Hierarchy therefore comes from **ink density and scale**,
not from new hues: `navy-950 → navy-900 → ink → ink-soft → mute`, on
`white → paper`.

**Type — one superfamily, as the brand requires** ("the rest of the site's
typography … stays on the frozen IBM Plex superfamily, and Lexend is used *only*
for the wordmark"). The personality comes from scale contrast and tracking, not
from a second face:

| Role | Size | Weight | Tracking | Line |
| --- | --- | --- | --- | --- |
| Hero display | `clamp(2.6rem, 6.2vw, 5rem)` | 600 | `-0.035em` | 0.98 |
| Section display | `clamp(1.85rem, 3.1vw, 2.9rem)` | 500 | `-0.02em` | 1.08 |
| Card / sub display | `1.15–1.35rem` | 500–600 | `-0.01em` | 1.25 |
| Body | `15.5–16.5px` | 400 | `0` | 1.62 |
| Meta / captions | `12.5–13.5px` | 400 | `0` | 1.5 |
| Eyebrow | `12.5px` | 500 | `0.01em` — **sentence case** | 1.4 |
| Data | `11–12px` + `tabular-nums` | 500 | `0.02em` | 1.3 |

Line length kept under 80 characters (`max-w-2xl`/`max-w-3xl`), `text-wrap:
balance` on headings, `text-pretty` on paragraphs.

**Layout concept.** One **signature device** carries the identity, and one
**secondary device** replaces the generic chrome:

```
 THE SURVEY PLATE                    THE TICK RULE
 ┌───────────────────────┐           ▮▮▮▮▮  L'expertise      (was: ─── L'EXPERTISE)
 │                       │
 │      photograph       │           five ticks, one long — a scale bar, not a dash.
 │                       │           Encodes "measured", which is the subject.
 ├──────────┬────────────┤
 │ Q9JM+542 │ ▮▮▮▮▮▮▮▮▮▮ │           THE EDITORIAL INDEX (services)
 └──────────┴────────────┘           ┌──────────────────────────────┬─────────┐
  coordinate plate + scale ticks     │ 01  Topographie & photogramm.│         │
  = real data, not decoration        │ 02  Suivi & inspection …     │  sticky │
                                     │ 03  Maintenance & diagnostic │  preview│
                                     └──────────────────────────────┴─────────┘
```

**Principles**
1. The plate carries *real* coordinates, so structure stays information.
2. Numbering only where the content is a sequence (the eight method steps).
3. One orchestrated motion moment (the hero); everything else moves only in
   answer to a person.
4. Boldness spent in one place — the hero. The rest stays quiet and disciplined.
5. Nothing new is claimed, priced, rated or certified. Design cannot invent data.

## 4 · Self-critique, and what I changed because of it

The skill requires reviewing the plan against the brief *before* building and
revising anything that reads as a default. Three revisions:

1. **"Keep the hairlines" was nearly a mistake.** Broadsheet hairlines are a named
   tell — but here they are *brand geometry*: the C2 mark is a hard-edged plate
   with a 45° shear, zero radius, one flat ink, and `docs/BRAND.md` forbids
   shadows and gradients on it. The skill is explicit that "the brief's own words
   always win, including when it asks for one of these looks". **Revision:** keep
   the hairline/zero-radius language, but stop using it *uniformly* — the tell is
   the sameness, not the device. Hence the index replaces the card kit and the
   grid rhythm is varied section by section.
2. **The survey plate could have become decoration.** A frame plus a fake
   coordinate would be exactly the "template chrome that appears whatever the
   subject". **Revision:** the plate only ever carries the company's real Plus
   Code and a scale bar; where there is no real datum to show, the plate is not
   used.
3. **Tick rules everywhere would be a new uniformity.** **Revision:** the tick
   rule replaces the eyebrow dash and appears on the instrument rail only — never
   as a general divider.

Also rejected on review: a large animated hero (no real footage exists, and stock
motion would be the generic choice); gradient washes (forbidden by the brand and
named as a tell); scroll-jacking/parallax (costs INP and CLS for no information);
counter animations (would manufacture statistics — forbidden).

## 5 · Change record

Every modification, its reason and its rollback path, is logged in
[`IMPLEMENTATION.md`](./IMPLEMENTATION.md) (V13) and [`DESIGN-CHANGES.md`](./DESIGN-CHANGES.md)
(V14). Test results: [`QA.md`](./QA.md).

**This pass adds no dictionary strings** — it is CSS and markup art direction —
so the trilingual parity invariants cannot drift, and no claim can change.
