import { useDict, type Dictionary } from "../i18n";
import { Link } from "../router";
import { routeForLegacyService } from "../router/routes";
import { openWizard } from "../utils/wizard";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { cn } from "../utils/cn";
import { IllustrationTag } from "./IllustrationTag";
import { publishedServices } from "../data/sections";

/**
 * Services — the published poles as cards (owner, 2027-01-01).
 *
 * The V14 "index" (one ruled row per pole, no photograph on the landing page)
 * read on a phone as a list of text. The cards of `main` come back — photograph,
 * number, « Priorité » label, actions aligned at the bottom of every card — with
 * the branch's copy and rules kept as they are:
 *
 *  · strings: the same dictionary fields the index used (`index`, `tag`,
 *    `title`, `intro`, `cta.label`, `priorityBadge`, `detailCta`); the point
 *    list and the method stay on `/services` and on each service page, so the
 *    card does not grow the phone's home page;
 *  · numbering: `publishedServices()` renumbers by published position, so the
 *    withdrawn poles never leave a gap (01 · 02 · 03 · 04 · 05);
 *  · photographs: the existing ones only, each with its localised alt text and
 *    the « Photo d'illustration » tag (C7) — never presented as our own work;
 *  · no « à compléter », no certification, no price;
 *  · `openWizard(apiValue)` hands the canonical French value to the API.
 *
 * Priority poles come first in a three-up row from xl, the supporting poles
 * follow; on a phone it is one column, photograph 16:9.
 */
export default function Services() {
  const dict = useDict();
  const t = dict.services;
  const list = publishedServices(dict);
  const primary = list.filter((service) => service.priority === "primary");
  const secondary = list.filter((service) => service.priority !== "primary");

  return (
    <section id="services" aria-labelledby="services-heading" className="bg-paper pt-9 pb-10 lg:py-20">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <SectionHeading
          id="services-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          lede={t.lede}
          className="mb-6 lg:mb-12"
        />

        <Reveal>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3 xl:gap-7" role="list">
            {primary.map((service) => (
              <li key={service.slug} className="flex">
                <ServiceCard service={service} primary />
              </li>
            ))}
          </ul>
          {/* The other services: a short list, not more cards. */}
          {secondary.length > 0 ? (
            <div className="mt-6 border-t border-line pt-5 md:mt-8">
              <h3 className="text-[13px] font-semibold text-navy-700">{t.othersTitle}</h3>
              <ul className="mt-2 divide-y divide-line" role="list">
                {secondary.map((service) => {
                  const detailRoute = routeForLegacyService(service.slug);
                  return (
                    <li key={service.slug} className="flex min-h-12 items-center justify-between gap-4 py-2">
                      {detailRoute ? (
                        <Link
                          to={detailRoute as string}
                          className="text-[15px] font-medium text-navy-900 underline-offset-4 hover:underline"
                        >
                          {service.title}
                        </Link>
                      ) : (
                        <span className="text-[15px] font-medium text-navy-900">{service.title}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => openWizard(service.apiValue)}
                        className="inline-flex min-h-11 shrink-0 items-center text-[12.5px] font-semibold text-signal-700 hover:text-navy-900"
                      >
                        {service.cta.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  primary = false,
}: {
  service: Dictionary["services"]["list"][number];
  primary?: boolean;
}) {
  const dict = useDict();
  const t = dict.services;
  const detailRoute = routeForLegacyService(service.slug);

  return (
    <article
      className={cn(
        "group flex w-full flex-col overflow-hidden border bg-white transition-[border-color,box-shadow] duration-300 ease-out",
        primary
          ? "border-line hover:border-line-strong hover:shadow-[0_24px_48px_-28px_rgba(14,31,48,0.35)]"
          : "border-line/80 hover:border-line-strong",
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-navy-900 md:aspect-[16/10]",
          /* Supporting poles get a lower plate on a phone. */
          primary ? "aspect-[2/1]" : "aspect-[5/2]",
        )}
      >
        <img
          src={service.image.src}
          srcSet={service.image.srcSet}
          sizes="(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw"
          width={service.image.width}
          height={service.image.height}
          alt={dict.media.services[service.slug] ?? service.image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full scale-[1.001] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {/* Number + category, top start; « Priorité », top end. */}
        <span className="absolute top-3 start-3 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy-900">
          <span dir="ltr" className="tabular-nums">{service.index}</span>
          <span aria-hidden="true"> — </span>
          {service.tag}
        </span>
        {primary ? (
          <span className="absolute top-3 end-3 bg-signal-600 px-2 py-1 text-[11px] font-bold text-white">
            {t.priorityBadge}
          </span>
        ) : null}
        {/* C7 — the photograph illustrates the discipline, never a mission we
            flew or equipment we own. */}
        <IllustrationTag label={dict.media.caption} />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <h3
          className={cn(
            "font-display leading-tight font-semibold tracking-[-0.015em] text-navy-900",
            primary ? "text-[1.2rem] sm:text-[1.28rem]" : "text-[1.1rem] sm:text-[1.15rem]",
          )}
        >
          {service.title}
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft sm:mt-2">{service.intro}</p>

        {/* Actions pinned to the bottom so they line up across a row. On a
            phone they are two equal columns: « Demander une prestation » no
            longer drops to a second line under « Voir la prestation ». */}
        <div className="mt-auto grid grid-cols-2 items-stretch gap-2 pt-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-3 sm:pt-5">
          {detailRoute ? (
            <Link
              to={detailRoute as string}
              className="inline-flex min-h-11 items-center justify-center border border-line-strong px-3 text-center text-[12.5px] leading-tight font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700 sm:justify-start sm:border-0 sm:border-b sm:px-0"
            >
              {dict.routes.common.detailCta}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => openWizard(service.apiValue)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center px-3 text-center text-[12.5px] leading-tight font-medium transition-colors duration-200 active:translate-y-px sm:ms-auto sm:px-5",
              !detailRoute && "col-span-2",
              primary
                ? "bg-navy-900 text-white hover:bg-navy-800"
                : "border border-line-strong bg-white text-navy-900 hover:border-navy-900 hover:bg-paper",
            )}
          >
            {service.cta.label}
          </button>
        </div>
      </div>
    </article>
  );
}
