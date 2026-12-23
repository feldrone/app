import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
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
 */
export default function Method() {
  const dict = useDict();
  const t = dict.method;

  return (
    <section
      id="methode"
      aria-labelledby="methode-heading"
      className="bg-white py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionHeading
              id="methode-heading"
              eyebrow={t.eyebrow}
              title={t.title}
              lede={t.lede}
            />
            <Reveal>
              <p className="mt-8 max-w-md text-[13.5px] leading-relaxed text-mute">{t.note}</p>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal>
              <ol className="border-s border-line ps-8 lg:ps-10" aria-label={t.aria}>
                {t.steps.map((step) => (
                  <li key={step.n} className="relative pb-9 last:pb-0">
                    {/* Waypoint: the reference square sits on the path itself. */}
                    <span
                      className="absolute top-0 start-0 -ms-12 flex h-8 w-8 items-center justify-center border border-line-strong bg-white font-display text-[13px] font-semibold text-navy-900 tabular-nums lg:-ms-14"
                      aria-hidden="true"
                    >
                      <span dir="ltr">{step.n}</span>
                    </span>
                    <h3 className="pt-1.5 text-[16px] leading-snug font-semibold tracking-[-0.01em] text-navy-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-[14.5px] leading-[1.62] text-ink-soft">{step.desc}</p>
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
