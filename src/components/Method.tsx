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
 * The full list lives on `/a-propos#methode`, right before the safety band; the
 * home page shows the four-phase summary below (`variant="summary"`).
 */
export default function Method({ variant = "full" }: { variant?: "full" | "summary" }) {
  const dict = useDict();
  const t = dict.method;
  if (variant === "summary") return <MethodSummary />;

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

      </div>
    </section>
  );
}

/**
 * Home page — the eight steps grouped in four phases, then a link to the full
 * list on `/a-propos#methode`. Keeps `id="methode"`, so `/#methode` still lands
 * on the method.
 */
function MethodSummary() {
  const dict = useDict();
  const t = dict.method;
  return (
    <section id="methode" aria-labelledby="methode-heading" className="bg-white py-10 md:py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <SectionHeading id="methode-heading" eyebrow={t.eyebrow} title={t.summary.title} className="mb-6 lg:mb-10" />
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5" aria-label={t.aria}>
          {t.summary.phases.map((phase, index) => (
            <li key={phase.steps} className="border border-line bg-paper p-4 sm:p-5">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-signal-700">
                <span dir="ltr" className="tabular-nums">{index + 1}</span>
                <span className="text-mute font-normal" dir="ltr">({phase.steps})</span>
              </p>
              <h3 className="mt-1 text-[15.5px] leading-snug font-semibold text-navy-900">{phase.title}</h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{phase.desc}</p>
            </li>
          ))}
        </ol>
        <Link
          to="/a-propos#methode"
          className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong text-[13px] font-semibold text-navy-900 transition-colors hover:border-signal-600 hover:text-signal-700"
        >
          {t.summary.detailLink}
        </Link>
      </div>
    </section>
  );
}
