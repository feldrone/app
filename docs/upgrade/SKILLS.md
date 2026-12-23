# FEL DRONE — GitHub skills: discovery, evaluation and security review

Phases 1 and 2 of the "upgrade FEL DRONE using specialized GitHub skills"
mission. Nothing in this file was executed: skills were **read**, judged against
this project, and applied as development guidelines. No skill was installed, no
installer was run, no dependency was added.

Date of review: 2026-12-23 · reviewer tooling: authenticated `gh api` (read-only)
· local copies: `.upgrade-verify/skills/` (git-ignored).

---

## 1 · How candidates were found

Two searches, both against the GitHub API rather than a web search, so that
ownership, licence and maintenance dates could be read from the source of truth:

1. **Repository enumeration** of the two organisations most likely to publish
   reusable frontend craft instructions: `anthropics/skills` and
   `JetBrains/skills`.
2. **Code search** for the instruction format itself:
   `filename:SKILL.md "frontend design"` → 17,248 hits. The first pages were
   read for relevance; most were product-specific prompt packs, single-author
   experiment repositories, or wrappers around someone else's guidelines.

Selection criteria, applied in this order:

| Criterion | Why it matters here |
| --- | --- |
| **Origin** — organisation-owned, not anonymous | Accountability for the instructions |
| **Maintenance** — pushed within the last ~2 months | Stale design guidance encodes stale defaults |
| **Licence** — present and permissive | The guidance ends up described in this repository's own docs |
| **Specificity** — general craft, not one product's design system | FEL DRONE's identity is frozen by `docs/BRAND.md`; a borrowed design system would violate it |
| **Safety** — prose only, no installer, no credential handling | The brief forbids executing untrusted scripts |

## 2 · What was evaluated

| Skill | Origin | Stars / last push | Licence | Verdict |
| --- | --- | --- | --- | --- |
| `skills/frontend-design` | `anthropics/skills` (org) | 211,256 / 2026-12-22 | Apache-2.0 (per-skill `LICENSE.txt`; repo-level field empty) | **APPLIED — primary** |
| `command.md` (Web Interface Guidelines) | `vercel-labs/web-interface-guidelines` (org), referenced by the JetBrains wrapper | 1,523 / 2026-10-05 | MIT | **APPLIED — audit checklist** |
| `skills/theme-factory` | `anthropics/skills` | as above | Apache-2.0 | **Not applied** — generates *new* colour/type themes; FEL DRONE's palette and superfamily are frozen, so a theme generator has nothing legitimate to do here |
| `skills/canvas-design` | `anthropics/skills` | as above | Apache-2.0 | **Not applied** — poster/canvas composition; no such artefact in this project |
| `skills/brand-guidelines` | `anthropics/skills` | as above | Apache-2.0 | **REJECTED** — hard-codes Anthropic's own identity (cream `#faf9f5`, terracotta `#d97757`, Poppins/Lora). Applying it would replace FEL DRONE's approved v12 identity and reproduce, exactly, the first "AI-generated design tell" the frontend-design skill itself lists |
| `ui-website-style` | `JetBrains/skills` (org), author Runkids | 412 / 2026-10-21 | none declared | **REJECTED** — a Skillshare-product design system (DM Sans / IBM Plex / JetBrains Mono, `255px 15px 225px 15px` radii, hard `4px 4px 0 0 #2d2d2d` shadows). Its radii and shadows contradict `docs/BRAND.md` ("no strokes, no gradients, no 3D, no shadows") and its tokens belong to another company's product |
| `antfu-web-design-guidelines` | `JetBrains/skills`, author Vercel | as above | none declared | **Used only as a pointer** — a 1.4 kB wrapper whose whole content is "fetch `command.md` from `vercel-labs/web-interface-guidelines` first". The upstream was fetched and reviewed directly instead of trusting the wrapper |
| `google/capsem`, `ceilf6/FrontAgent`, `GeminiLight/MindOS`, `QinghongLin/data2story-skill`, `adamholter/hive-mind-landing-page` | various, surfaced by code search | — | — | **Not adopted** — single-author or framework-bound prompt packs; none carried a design-craft checklist that the two adopted sources do not already cover better |

## 3 · Security review (Phase 2)

Every downloaded instruction file was read in full before use, and scanned for
executable content:

```
grep -E 'curl|wget|npm i|npm install|pip install|bash|sh -c|eval|sudo|base64 -d|
         token|api[_-]?key|secret|password|credential'  .upgrade-verify/skills/*
```

**Findings**

- The five `SKILL.md` files are **prose and markdown tables only**. No install
  step, no shell command, no package to add, no network call, no credential or
  key handling, no obfuscated payload, no "ignore previous instructions" style
  content. They are safe to read and to follow as guidelines.
- `vercel-labs/web-interface-guidelines` **does** ship an `install.sh` (4,680 B).
  It was **read, not executed** — it writes prompt/command files into a user's
  home or project directory. Nothing from it was run, and nothing was installed;
  only `command.md` (the guidelines themselves, MIT) was taken.
- Fetched content was treated as **untrusted data**: it was read for information
  and never allowed to widen the scope of this mission. Where an instruction
  would have conflicted with the project's own rules (borrow another brand's
  palette, install a package, fetch further remote instructions at run time),
  the project's rules won and the conflict is recorded above.
- No secret, token or private value was placed into any URL, query or command.
  The only outbound calls were read-only `gh api` requests to `github.com`
  using the sandbox's existing authentication.

**Dependency impact of the whole pass: zero.** `package.json` and
`package-lock.json` are byte-identical to their committed state
(`sha256 e062ec53…` / `8f3b3762…`), and the design layer is plain CSS plus
markup in files that already existed.

## 4 · What was actually taken from each skill

**From `anthropics/skills → frontend-design` (primary):**

1. *Ground the design in the subject.* The most characteristic object in aerial
   survey is not a drone in the sky but **the surveyed frame** — an image that
   knows where it is. That produced the survey plate, the registration corners
   and the Plus-Code datum strip.
2. *The tell list, used as an audit.* Its five clusters were turned into
   measurable checks against this codebase (see `DESIGN-CHANGES.md` §2): the
   tracked-out ALL-CAPS eyebrow, the `→` after every CTA, per-section
   fade-and-slide, numbering that is not a sequence, the identical-card kit, and
   meta strings joined by middle dots or spaced em dashes.
3. *Structural devices must encode information.* Numbering survives only where
   the content really is ordered (the eight method steps) or where it is a
   reference a person can cite (the catalogue numbers, the `S.1`-style safety
   clauses).
4. *One orchestrated motion moment* instead of a cascade of entrances; motion
   that answers a user action stays.
5. *Spend boldness in one place* — the hero — and hold a silent quality floor:
   responsive, visible keyboard focus, reduced motion respected, accessible
   contrast, harmonious palette.
6. *Plan, then self-critique, then build*: `DESIGN.md` is the token plan and the
   recorded revisions, written before any code.

**From `vercel-labs/web-interface-guidelines` (checklist):** the audit that found
real defects rather than taste differences — the invisible focus ring on every
navy CTA (`outline: navy-800` on a `navy-900` background, ≈1.2:1), the missing
`touch-action: manipulation`, the absent `overscroll-behavior: contain` on the
mobile sheet, `color-scheme`, `text-wrap: balance/pretty`, explicit
`width`/`height` on images, `prefers-reduced-motion` coverage for new animation,
and "never `transition: all`" (verified: the codebase lists properties
explicitly).

**Where the two disagree, the brief wins.** The frontend-design skill names
"broadsheet hairline rules, zero border-radius, dense columns" as a tell — but
that *is* FEL DRONE's approved identity (a hard-edged plate, one flat ink, no
shadows or gradients, `docs/BRAND.md`), and the skill is explicit that a pinned
direction overrides a default. So the hairline language stays; what changed is
the **uniformity** that made it read as a template.
