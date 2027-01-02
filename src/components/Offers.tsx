import { publishedServiceApiValues } from "../data/sections";
import { useDict } from "../i18n";
import { openCallback, openWizard } from "../utils/wizard";
import Reveal from "./Reveal";

/**
 * The two packaged offers (phase 3).
 *
 * Each card states a mission and its deliverables — nothing else. No price,
 * because the price depends on the mission studied (method, step 03); no delay,
 * no result promise. « Devis express » opens the project wizard with the offer's
 * canonical service pre-selected on step 1, where the visitor can still change
 * it; « Être rappelé » opens the callback modal with the same service, so the
 * register receives a `type: "callback"` record carrying the slot.
 *
 * An offer whose service is not published (a withdrawn sensor, for example) is
 * not rendered: the card list is derived from the catalogue, never hardcoded.
 */
export default function Offers() {
  const dict = useDict();
  const t = dict.offers;
  const orderable = publishedServiceApiValues(dict);
  const items = t.items.filter((item) => orderable.includes(item.service));

  if (items.length === 0) return null;

  return (
    <section id="offres" aria-labelledby="offers-heading" className="border-b border-line bg-white py-8 lg:py-16">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <h2
          id="offers-heading"
          className="font-display text-[1.45rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[1.75rem]"
        >
          {t.title}
        </h2>

        <Reveal>
          <ul className="mt-5 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 lg:mt-7" role="list">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col bg-paper p-4 sm:p-5 lg:p-8">
                <h3 className="font-display text-[1.2rem] leading-snug font-medium tracking-tight text-navy-900">
                  {item.title}
                </h3>
                {/* Deliverables on one wrapping line on a phone (same strings,
                    a list for assistive tech), stacked from lg. */}
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 lg:mt-4 lg:block lg:space-y-2" role="list" aria-label={item.title}>
                  {item.deliverables.map((line) => (
                    <li key={line} className="flex items-baseline gap-2 text-[13px] leading-snug text-ink lg:gap-2.5">
                      <span className="datum mt-[7px]" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-4 lg:pt-7">
                  <button
                    type="button"
                    onClick={() => openWizard(item.service)}
                    className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-5 py-2.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-navy-800 active:translate-y-px"
                  >
                    {t.expressCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => openCallback(item.service)}
                    className="inline-flex min-h-11 items-center justify-center border border-line-strong px-5 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-white"
                  >
                    {t.callbackCta}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
