import { ArrowRight, Quote } from "lucide-react";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import RentalForm from "../components/RentalForm";
import DroneCard from "../components/DroneCard";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import {
  COMPARISON_ROWS,
  RENTAL_ADVANTAGES,
  RENTAL_STEPS,
  RENTAL_TESTIMONIAL,
  bestRentals,
  featuredRental,
  lowestPrice,
  publishedFleet,
} from "../data/fleet";
import { cn } from "../utils/cn";

/**
 * `/location` (phase 6).
 *
 * The page is assembled band by band, and every band is derived from
 * `src/data/fleet.ts`: the fleet is empty today, so what remains is the process —
 * the legal note, "Comment ça marche", and the request form. No card, no price,
 * no advantage, no comparison row and no testimonial is drawn, because none of
 * them has data behind it. Filling the fleet brings each band back on its own.
 *
 * The legal note is on every rental page, word for word as the owner wrote it,
 * and the rental is always presented as supervised: that is a fact about how the
 * company works, not a marketing line.
 */
export default function RentalPage() {
  const dict = useDict();
  const t = dict.rental;
  const c = dict.routes.common;
  const fleet = publishedFleet();
  const best = bestRentals();
  const featured = featuredRental();
  const price = lowestPrice();
  const locale = dict.locale.tag;

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.location,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.eyebrow },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} crumbs={[{ label: t.eyebrow }]}>
        <p className="mt-6 border-s-2 border-signal-600 ps-4 text-[13px] leading-relaxed text-mute">{t.legalNote}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          {fleet.length > 0 ? (
            <Link
              to={`${PATHS.location}/drones`}
              className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.chooseDrone}
              <ArrowRight size={15} aria-hidden="true" className="rtl:rotate-180" />
            </Link>
          ) : (
            <a
              href="#location-form"
              className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.chooseDrone}
              <ArrowRight size={15} aria-hidden="true" className="rtl:rotate-180" />
            </a>
          )}
          {/* "À partir de … DA" — printed only when a real price exists. */}
          {price !== null ? (
            <p className="font-display text-[15px] font-semibold text-navy-900 tabular-nums">
              <span dir="ltr" className="inline-block">
                {t.fromPrice(new Intl.NumberFormat(locale).format(price), dict.routes.prestations.currency)}
              </span>
            </p>
          ) : null}
        </div>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      {/* The highlighted offer — only when the owner named one and it exists. */}
      {featured ? (
        <section aria-labelledby="featured-rental-heading" className="border-b border-line bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="featured-rental-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.featuredTitle}
            </h2>
            <div className="mt-6 border border-line">
              <DroneCard drone={featured} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Advantages — only those present in the data. */}
      {RENTAL_ADVANTAGES.length > 0 ? (
        <section aria-labelledby="advantages-heading" className="border-b border-line bg-paper py-12 lg:py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="advantages-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.advantagesTitle}
            </h2>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3" role="list">
              {RENTAL_ADVANTAGES.map((id) => (
                <li key={id} className="flex items-baseline gap-2.5 text-[13.5px] text-ink">
                  <span className="datum mt-[7px]" aria-hidden="true" />
                  {t.advantages[id]}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* The best rentals — three cards at most, and no band without a drone. */}
      {best.length > 0 ? (
        <section aria-labelledby="best-rentals-heading" className="border-b border-line bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="best-rentals-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                {t.bestTitle}
              </h2>
              <Link
                to={`${PATHS.location}/drones`}
                className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
              >
                {t.seeAll}
              </Link>
            </div>
            <Reveal>
              <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
                {best.map((drone) => (
                  <li key={drone.id}>
                    <DroneCard drone={drone} />
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* "Comment ça marche" — the four steps named by the owner. Always shown:
          this is the process, and it does not depend on the fleet. */}
      <section aria-labelledby="how-rental-heading" className="border-b border-line bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="how-rental-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {t.howTitle}
          </h2>
          <Reveal>
            <ol className="mt-7 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4" role="list">
              {RENTAL_STEPS.map((id, index) => (
                <li key={id} className="bg-white p-6 lg:p-7">
                  <p className="index-row__n font-display text-[13px] font-semibold">{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-4 font-display text-[1.05rem] leading-snug font-medium tracking-tight text-navy-900">
                    {t.steps[id].title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">{t.steps[id].body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <p className="mt-6 text-[12.5px] leading-relaxed text-mute">{t.supervision}</p>
        </div>
      </section>

      {/* Testimonial — only the one the owner supplied. */}
      {RENTAL_TESTIMONIAL ? (
        <section aria-labelledby="testimonial-heading" className="border-b border-line bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="testimonial-heading" className="sr-only">
              {t.testimonialTitle}
            </h2>
            <figure className="max-w-3xl">
              <Quote size={20} className="text-signal-600" aria-hidden="true" />
              <blockquote className="mt-4 font-display text-[1.15rem] leading-relaxed text-navy-900">
                {RENTAL_TESTIMONIAL.text}
              </blockquote>
              <figcaption className="mt-4 text-[12.5px] text-mute">{RENTAL_TESTIMONIAL.author}</figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      {/* "Louer ou acheter" — one row only when it is true for us. */}
      {COMPARISON_ROWS.length > 0 ? (
        <section aria-labelledby="compare-heading" className="border-b border-line bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="compare-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.compareTitle}
            </h2>
            <div className="mt-7 overflow-x-auto border border-line bg-white">
              <table className="w-full min-w-[36rem] border-collapse text-start">
                <caption className="sr-only">{t.compareTitle}</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="px-5 py-3 text-start text-[12px] font-semibold text-mute">
                      {t.compareTitle}
                    </th>
                    <th scope="col" className="px-5 py-3 text-start text-[12px] font-semibold text-navy-900">
                      {t.compareRent}
                    </th>
                    <th scope="col" className="px-5 py-3 text-start text-[12px] font-semibold text-navy-900">
                      {t.compareBuy}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((id) => (
                    <tr key={id} className="border-b border-line last:border-b-0">
                      <th scope="row" className="px-5 py-3.5 text-start text-[13px] font-medium text-ink">
                        {t.comparison[id].label}
                      </th>
                      <td className="px-5 py-3.5 text-[13px] text-ink-soft">{t.comparison[id].rent}</td>
                      <td className="px-5 py-3.5 text-[13px] text-ink-soft">{t.comparison[id].buy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {/* The request form — always present. With an empty fleet this is the
          whole offer: the process above, and a way to ask. */}
      <section aria-label={t.booking.title} className={cn("bg-white py-14 lg:py-20")}>
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              {fleet.length === 0 ? (
                <div className="mb-7 border border-line bg-paper p-6">
                  <h2 className="font-display text-[1.15rem] font-medium tracking-tight text-navy-900">
                    {t.emptyFleetTitle}
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{t.emptyFleetBody}</p>
                </div>
              ) : null}
              <RentalForm />
            </div>
            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className="border border-line bg-paper p-7">
                  <h2 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {c.ctaTitle}
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{c.ctaBody}</p>
                  <Link
                    to={PATHS.contact}
                    className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                  >
                    {c.contactCta}
                  </Link>
                  <p className="mt-6 border-t border-line pt-5 text-[12.5px] leading-relaxed text-mute">
                    {t.legalNote}
                  </p>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
