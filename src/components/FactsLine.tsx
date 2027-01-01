import { company } from "../data/company";
import { useDict } from "../i18n";

/**
 * One short line of facts a visitor can check: the trade-register number, the
 * seat address and the phone line. It replaces the former transparency band on
 * the home page. Every value comes from `data/company.ts` or the dictionary's
 * existing `legal` / `place` fields — nothing is written here by hand.
 */
export default function FactsLine() {
  const dict = useDict();
  const t = dict.legal;

  return (
    <div className="border-t border-line bg-paper">
      <p className="mx-auto max-w-[1400px] px-6 py-5 text-[12.5px] leading-relaxed text-ink-soft lg:px-12">
        <span className="text-mute">{t.rc}</span>{" "}
        <span dir="ltr" className="inline-block">
          <bdi>{company.rc}</bdi>
        </span>
        <span className="px-2 text-mute" aria-hidden="true">
          ·
        </span>
        {dict.place.seatLine}
        <span className="px-2 text-mute" aria-hidden="true">
          ·
        </span>
        <a href={`tel:${company.phoneHref}`} className="underline-offset-4 transition-colors hover:text-navy-900 hover:underline">
          <span dir="ltr" className="inline-block">
            {company.phone}
          </span>
        </a>
      </p>
    </div>
  );
}
