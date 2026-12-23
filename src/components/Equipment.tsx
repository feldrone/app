import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useDict } from "../i18n";

/**
 * Equipment / Capabilities — truthful, no invented specs.
 * Unknown specifications stay clearly marked (FR "À compléter" / EN "To be
 * completed" / AR "قيد الاستكمال"); no drone model, sensor, flight time,
 * accuracy, payload or certification is ever invented.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). Two changes. First, the
 * layout: this section used to repeat the heading-left / content-right column
 * stack that eleven other sections already use, so it now opens on a horizontal
 * header band — title on the left, the two honesty statements on the right —
 * and sets the three capability categories side by side as a specification
 * sheet, which is what verified-capability data actually is. Second, the
 * labels: `AÉRONEFS` / `AUTONOMIE` in tracked-out capitals at 11px was the same
 * chrome as every other label on the page; categories now carry the tick rule
 * and item labels are set as ordinary sentence-case terms, so the eye lands on
 * the values — including the ones that honestly say "to be completed".
 */
export default function Equipment() {
  const dict = useDict();
  const t = dict.equipment;

  return (
    <section id="equipement" aria-labelledby="equipement-heading" className="bg-white py-28 lg:py-36">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        {/* Header band — deliberately not the column stack used elsewhere */}
        <div className="grid grid-cols-1 gap-x-12 gap-y-8 border-b border-line pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="equipement-heading" eyebrow={t.eyebrow} title={t.title} />
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
            <Reveal>
              <p className="max-w-xl text-[15px] leading-[1.62] text-ink-soft">{t.lede}</p>
              <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-mute">{t.note}</p>
            </Reveal>
          </div>
        </div>

        {/* The specification sheet */}
        <Reveal>
          <div className="grid grid-cols-1 gap-x-10 gap-y-12 py-12 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-12">
            {t.groups.map((group) => (
              <div key={group.category}>
                <h3 className="flex items-center gap-3 font-display text-[15px] font-semibold tracking-[-0.01em] text-navy-900">
                  <span className="tick-rule text-signal-600" aria-hidden="true" />
                  {group.category}
                </h3>
                <dl className="mt-6 border-t border-line">
                  {group.items.map((item) => (
                    <div key={item.label} className="border-b border-line py-4">
                      <dt className="text-[12.5px] font-semibold text-navy-900">{item.label}</dt>
                      <dd className="mt-1.5 text-[13px] leading-snug text-ink-soft">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="border border-line bg-paper p-7 lg:flex lg:items-start lg:gap-10">
            <p className="font-display text-[14px] font-semibold text-navy-900 lg:w-52 lg:shrink-0">
              {t.mediaPending}
            </p>
            <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-soft lg:mt-0">
              {t.mediaNote}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
