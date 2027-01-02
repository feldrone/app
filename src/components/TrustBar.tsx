import { BadgeCheck, Star } from "lucide-react";
import { publishedCertification, publishedRating } from "../data/site";
import { useDict } from "../i18n";

/**
 * The trust bar (phase 3) — a ruled strip of facts the site already publishes
 * elsewhere, so nothing here can drift from the legal notice, the method or the
 * transparency band: the registered company, a quote before the mission and
 * what happens after it. Contact details are not repeated here: the phone line
 * and "write to us" sit just above, under the intent tiles.
 *
 * Deliberately absent, because the opening already carries them: the seat in El
 * Tarf, the supervised flights and the eight-step method.
 *
 * The two reserved slots — the Google rating and the certification — render only
 * when the owner has supplied them (`dict.site.googleRating`,
 * `dict.site.certification`). Empty means no slot at all: no empty frame, no
 * "coming soon", no invented score.
 */
export default function TrustBar() {
  const dict = useDict();
  const t = dict.trust;
  const rating = publishedRating(dict);
  const certification = publishedCertification(dict);
  /* Phones: two columns. With an odd number of cells the first one spans the
     full row, so no cell is left alone on the last line. */
  const count = t.items.length + (rating ? 1 : 0) + (certification ? 1 : 0);
  const odd = count % 2 === 1;
  const lang = typeof document !== "undefined" ? document.documentElement.lang || "fr" : "fr";

  return (
    <section aria-label={t.aria} className="border-b border-line bg-paper">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <ul className={`grid grid-cols-2 gap-x-5 sm:gap-x-8 ${count >= 4 ? "lg:grid-cols-4" : "sm:grid-cols-3"}`} role="list">
          {t.items.map((item, i) => (
            <li
              key={item.term}
              className={`py-3 sm:border-b-0 sm:py-4 lg:py-5 ${i < count - 2 ? "border-b border-line" : ""} ${
                odd && i === 0 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <p className="text-[11.5px] font-medium text-mute">{item.term}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-ink sm:mt-1.5 sm:text-[13px] sm:leading-relaxed">{item.value}</p>
            </li>
          ))}

          {rating ? (
            <li className="border-b border-line py-4 sm:border-b-0 lg:py-5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-mute">
                <Star size={12} className="text-signal-600" aria-hidden="true" />
                {t.ratingLabel}
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink">
                <a
                  href={rating.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-navy-900"
                >
                  <span dir="ltr" className="inline-block">
                    {new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rating.value)}
                    /5
                  </span>{" "}
                  · {t.ratingCount(rating.count)}
                </a>
              </p>
            </li>
          ) : null}

          {certification ? (
            <li className="py-4 lg:py-5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-mute">
                <BadgeCheck size={12} className="text-signal-600" aria-hidden="true" />
                {t.certificationLabel}
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink">
                {certification.url ? (
                  <a
                    href={certification.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4 transition-colors hover:text-navy-900"
                  >
                    {certification.name}
                  </a>
                ) : (
                  certification.name
                )}{" "}
                — {certification.issuer}
              </p>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
