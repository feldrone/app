import { EyeOff, LifeBuoy, Phone } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { company } from "../data/company";
import { useDict } from "../i18n";
import { absentProof, hasAnyProof, type AbsentProof } from "../data/site";

/**
 * Transparency band (V13 — competitive upgrade; V14 — art direction).
 *
 * WHAT THIS REPLACES, AND WHY IT IS NOT A COPY
 * The competitor's strongest commercial device is a dated review wall (Google
 * 5/5 · 716, Trustpilot 4,9/5 · 153, Facebook 5/5 · 101, each rating linked to
 * its live source) plus a 36-logo client wall. FEL DRONE has none of that data,
 * and the project's own factual rules forbid inventing it:
 *   "Only company-supplied data is published. No testimonials, no client logos,
 *    no statistics, no awards unless the company provides them."
 * Reproducing the *layout* with fabricated content would have been the single
 * most damaging change available here, so the equivalent is built the other way
 * round: publish what can be checked, and state plainly what is deliberately
 * absent and why. For a buyer with no prior reference, an explicit refusal to
 * invent proof is itself a credibility signal — and it is one the competitor
 * cannot make, because its whole pitch rests on volume of proof.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). This band was carrying four
 * tracked-out uppercase labels, round bullet dots, a dash bullet, an arrow
 * after the legal-notice link, an invented `01 / 02 / 03` order on the
 * after-mission list, and four staggered reveals — five of the tells the adopted
 * skill names, in one component. Labels are now sentence case with the tick
 * rule; the two lists share one marker system where a **filled** square means
 * "we publish this" and a **hollow** square means "we refuse to claim this", so
 * the marker carries the distinction the copy is making; the after-mission items
 * are no longer numbered because they are not a sequence; and the two columns
 * arrive together instead of one after another.
 *
 * HARD CONSTRAINTS RESPECTED
 *  · NO administrative or financial data in the marketing flow (README rule):
 *    the Registre de Commerce number, the share capital and the registry date
 *    are NOT rendered here. The band links to `#mentions-legales` instead, so
 *    the number stays in the one discreet place the rules allow.
 *  · no value is duplicated: identity facts are read from `data/company.ts` and
 *    from the existing `legal` / `place` dictionary fields;
 *  · every string comes from the dictionary (FR / EN / AR), so nothing is
 *    hard-coded and RTL works through the same logical utilities as the rest;
 *  · light register (`bg-paper`) on purpose — `Safety` is documented as *the
 *    single intentional dark band* on the page, and that stays true.
 *
 * Placement: between Leadership (who we are) and the FAQ (what you ask), which
 * keeps the page's paper/white alternation intact and puts the credibility
 * statement immediately before the conversion zone.
 */
/* Phase 3 — the refusal list is derived, not static: each line stands only
 * while the corresponding data is absent (`src/data/site.ts`). The day the
 * owner supplies reviews, logos, a price list, a fleet or a certification, that
 * line disappears on its own and the lede switches to `ledePartial`, so the
 * band can never claim an absence that the site no longer shows. */
const REFUSE_ORDER: (keyof AbsentProof)[] = ["reviews", "logos", "stats", "prices", "fleet", "certifications"];

export default function Credentials() {
  const dict = useDict();
  const t = dict.credentials;
  const legal = dict.legal;
  const absent = absentProof(dict);
  const refused = REFUSE_ORDER.filter((key) => absent[key]).map((key) => t.refuse[key]);

  const activities =
    legal.activitiesList.length > 1
      ? `${legal.activitiesList.slice(0, -1).join(", ")} ${legal.activitiesJoin} ${
          legal.activitiesList[legal.activitiesList.length - 1]
        }`
      : legal.activitiesList[0];

  /** Verifiable facts only — labels already exist in the dictionary, values
   *  come from the registry record and from `place`. No RC number here.
   *
   *  C4 dropped the registered-seat row: the same string was on this page three
   *  times — here, in the contact band and in the footer of every route — and
   *  the brief allows no repeated paragraph. The seat is still published in the
   *  contact band, in the footer, on /a-propos and in the legal notice, and the
   *  link below reaches the full record. `place.seatLine` is untouched, so
   *  putting the row back is one line. */
  const facts: { term: string; value: React.ReactNode }[] = [
    { term: legal.legalForm, value: legal.legalFormValue },
    { term: "Plus Code", value: <span dir="ltr">{company.plusCode}</span> },
    { term: legal.activities, value: activities },
    {
      term: legal.contact,
      value: (
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <a href={`tel:${company.phoneHref}`} className="transition-colors hover:text-navy-900">
            <span dir="ltr" className="inline-block">
              {company.phone}
            </span>
          </a>
          <a
            href={`mailto:${company.email}`}
            className="break-all transition-colors hover:text-navy-900"
          >
            {company.email}
          </a>
        </span>
      ),
    },
  ];

  return (
    <section
      id="transparence"
      aria-labelledby="credentials-heading"
      className="bg-paper py-14 md:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <SectionHeading
          id="credentials-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          lede={hasAnyProof(dict) ? t.ledePartial : t.lede}
          className="mb-10 md:mb-14 lg:mb-20"
        />

        <div className="grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Verifiable facts — the registry-backed column */}
          <div className="lg:col-span-5">
            <Reveal>
              <h3 className="flex items-center gap-3 font-display text-[14px] font-semibold tracking-[-0.01em] text-navy-900">
                <span className="tick-rule text-signal-600" aria-hidden="true" />
                {t.factsTitle}
              </h3>
              <dl className="mt-6 border-t border-line">
                {facts.map((fact) => (
                  <div key={fact.term} className="border-b border-line py-3.5 md:py-5">
                    <dt className="text-[12px] font-medium text-mute">{fact.term}</dt>
                    <dd className="mt-1.5 text-[14px] leading-relaxed text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#mentions-legales"
                className="mt-7 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
              >
                {t.legalCta}
              </a>
            </Reveal>
          </div>

          {/* What we publish / what we refuse to claim */}
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 md:gap-10">
                <div>
                  <h3 className="font-display text-[14px] font-semibold tracking-[-0.01em] text-navy-900">
                    {t.publishTitle}
                  </h3>
                  <ul className="mt-4 space-y-2.5 md:mt-5 md:space-y-3.5" role="list">
                    {t.publish.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-3 text-[13.5px] leading-relaxed text-ink-soft"
                      >
                        <span className="datum mt-[8px]" aria-hidden="true" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                <div hidden={refused.length === 0}>
                  <h3 className="flex items-center gap-2.5 font-display text-[14px] font-semibold tracking-[-0.01em] text-navy-900">
                    <EyeOff size={15} className="text-mute" aria-hidden="true" />
                    {t.refuseTitle}
                  </h3>
                  <ul className="mt-4 space-y-2.5 md:mt-5 md:space-y-3.5" role="list">
                    {refused.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-3 text-[13.5px] leading-relaxed text-mute"
                      >
                        <span className="datum datum--void mt-[8px]" aria-hidden="true" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* After the mission — retention, stated only as far as the method
                already states it (step 08: delivery + archiving). */}
              <div className="mt-8 border border-line bg-white p-6 md:mt-12 md:p-7">
                <h3 className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                  <LifeBuoy size={17} className="text-signal-600" aria-hidden="true" />
                  {t.afterTitle}
                </h3>
                <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3" role="list">
                  {t.after.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-3 text-[13px] leading-relaxed text-ink-soft"
                    >
                      <span className="datum mt-[8px]" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
                <a
                  href={`tel:${company.phoneHref}`}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 border border-line-strong px-5 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                >
                  <Phone size={14} className="text-signal-600" aria-hidden="true" />
                  <span dir="ltr" className="inline-block">
                    {company.phone}
                  </span>
                </a>
              </div>

              <p className="mt-6 max-w-2xl text-[12.5px] leading-relaxed text-mute">{t.note}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
