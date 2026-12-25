import Reveal from "./Reveal";
import { useDict } from "../i18n";
import { publishedEquipmentGroups } from "../data/sections";

/**
 * Equipment / Capabilities — the specification sheet, and nothing else.
 *
 * C1: this section used to open on a band of three statements about how the
 * site was built ("verified capabilities, no invented catalogue", "only
 * verified capabilities are listed, everything else carries a marker", "no
 * model, sensor, flight time or certification is invented") and to close on a
 * fourth about media still to be supplied. Those are notes to a reviewer, not
 * copy for a visitor, so they are gone. The section keeps the accessible name
 * it needs — an `sr-only` heading, the pattern /devis already uses — and the
 * specification sheet, which is the only part that answers a visitor.
 *
 * The rule those paragraphs described still holds, it just lives in the data
 * now instead of in prose about the data: no drone model, sensor, flight time,
 * accuracy, payload or certification is invented, and a row without a verified
 * value is not rendered at all (C2).
 */
export default function Equipment() {
  const dict = useDict();
  const t = dict.equipment;
  const groups = publishedEquipmentGroups(dict);

  /* C2 — not one specification has been verified yet, so there is nothing to
     publish: no rows, no sheet, no heading, and `visibleNavLinks()` drops the
     navigation entry that used to point here. Fill a value in the three
     dictionaries and the section, its nav entry and its footer entry all come
     back on their own — the component and the data keep their shape. */
  if (groups.length === 0) return null;

  return (
    <section id="equipement" aria-labelledby="equipement-heading" className="bg-white py-14 md:py-28 lg:py-36">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        {/* C1: the heading band was three statements about the site's own
            honesty policy. The label stays, for aria-labelledby, out of sight. */}
        <h2 id="equipement-heading" className="sr-only">
          {t.eyebrow}
        </h2>

        {/* The specification sheet */}
        <Reveal>
          <div className="grid grid-cols-1 gap-x-10 gap-y-12 py-12 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-12">
            {groups.map((group) => (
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
      </div>
    </section>
  );
}
