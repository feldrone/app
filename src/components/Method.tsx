import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { Link } from "../router";
import { useDict } from "../i18n";

/**
 * Method — "Eight steps, zero improvisation".
 * Truthful process description, no guarantees, no invented timelines.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). This is the one block whose
 * numbering is honest — eight steps really are a sequence — so the numbers
 * stay, and they are now set as **waypoints on a flight path**: one continuous
 * hairline down the inline-start edge with each step's reference in a square
 * sitting on that line. A mission plan reads like a mission plan, and the
 * section no longer looks like the ruled definition list next door. The eight
 * per-item scroll-reveals collapse into one for the list.
 *
 * V11: the eight steps and every caption come from the active dictionary.
 *
 * A4: this band also carries the landing page's compact safety note — three short
 * lines and a link to the full band on `/a-propos`, in existing wording only. It
 * sits here rather than in a band of its own because steps 04 and 05 are the two
 * standards in practice; see the comment at the strip.
 */
export default function Method() {
  const dict = useDict();
  const t = dict.method;
  /* A4 — the compact safety note that closes this band reuses the safety band's
     own wording and the navigation's own label for it, so nothing below is new
     copy: `safety.eyebrow`, the two standard labels, and the nav entry that
     already points at `/a-propos#securite`. */
  const safety = dict.safety;
  const safetyLink = dict.nav.links.find((link) => link.href === "/a-propos#securite");

  return (
    <section
      id="methode"
      aria-labelledby="methode-heading"
      className="bg-white py-14 md:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionHeading
              id="methode-heading"
              eyebrow={t.eyebrow}
              title={t.title}
              lede={t.lede}
            />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal>
              <ol className="border-s border-line ps-8 lg:ps-10" aria-label={t.aria}>
                {t.steps.map((step) => (
                  <li key={step.n} className="relative pb-5 last:pb-0 md:pb-9">
                    {/* Waypoint: the reference square sits on the path itself. */}
                    <span
                      className="absolute top-0 start-0 -ms-12 flex h-8 w-8 items-center justify-center border border-line-strong bg-white font-display text-[13px] font-semibold text-navy-900 lg:-ms-14"
                      aria-hidden="true"
                    >
                      <span dir="ltr" className="tabular-nums">{step.n}</span>
                    </span>
                    <h3 className="pt-0.5 text-[16px] leading-snug font-semibold tracking-[-0.01em] text-navy-900 md:pt-1.5">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-[14.5px] leading-[1.62] text-ink-soft md:mt-2">{step.desc}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>

        {/* A4 — the compact safety note, back on the landing page at the owner's
            request: at most three short lines and a link to the full band. It
            closes this band instead of opening one of its own, because the two
            standards that remain are exactly what steps 04 and 05 above implement
            — the formalised flight plan and the pre-flight check — so the note
            points at the register rather than repeating it.

            Every word is existing dictionary copy: `safety.eyebrow`, the two
            standard labels, and the navigation's own label for
            `/a-propos#securite`. No new sentence, and no claim of a certified or
            licensed pilot — `scripts/check-i18n.mjs` and harness section Y both
            fail on one, in the dictionaries and in what a visitor can read.

            Deliberately no `id`: `#securite` belongs to the band on `/a-propos`
            alone, so an older `/#securite` link must keep resolving to nothing
            here rather than to a summary of the thing it asked for. */}
        <div className="mt-10 border-t border-line pt-6 md:mt-14 md:pt-8">
          <p className="flex flex-wrap items-center gap-3 text-[13px] leading-snug font-medium text-navy-700">
            <span className="tick-rule text-signal-600" aria-hidden="true" />
            {safety.eyebrow}
          </p>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-3">
            {safety.standards.map((item) => (
              <p key={item.n} className="flex items-baseline gap-2.5 text-[14px] leading-snug text-ink">
                {/* Clause designation, held LTR in Arabic exactly as the dark band does. */}
                <span dir="ltr" className="font-display text-[13px] font-medium tracking-wide text-signal-700">
                  {item.n}
                </span>
                {item.label}
              </p>
            ))}
            {safetyLink ? (
              <Link
                to={safetyLink.href}
                className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:border-signal-600 hover:text-signal-700"
              >
                {safetyLink.label}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
