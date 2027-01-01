import { useDict, type Dictionary } from "../i18n";
import { Link } from "../router";
import { routeForLegacyService } from "../router/routes";
import { openWizard } from "../utils/wizard";
import Reveal from "./Reveal";
import { cn } from "../utils/cn";
import { company } from "../data/company";
import { publishedServices } from "../data/sections";

/**
 * Services — home page (owner, 2027-01-01: « comme minutedrone.com »).
 *
 * The section follows the presentation the owner pointed to: a centred
 * question headline, one line, two actions (quote + call), then plain white
 * cards — a coloured label naming the service, a headline that lists what is
 * delivered (« A + B + C »), two lines of text, centred. No photograph on the
 * home cards; the photographs stay on `/services` and on each service page.
 *
 * Kept from the brand: navy / signal palette, square corners, the tick rule,
 * Lexend + IBM Plex. Strings come from the dictionary only (`askTitle`,
 * `ctaQuote`, `ctaCall`, `formula`, `intro`): no price, no client, no figure.
 * The whole card opens the service page; the quote button above hands no
 * service so the visitor picks it in the wizard.
 */
const LABEL_TONES = [
  "bg-navy-900 text-white",
  "bg-signal-100 text-navy-900",
  "bg-signal-700 text-white",
] as const;

export default function Services() {
  const dict = useDict();
  const t = dict.services;
  const list = publishedServices(dict);
  const primary = list.filter((service) => service.priority === "primary");
  const secondary = list.filter((service) => service.priority !== "primary");

  return (
    <section id="services" aria-labelledby="services-heading" className="bg-paper pt-10 pb-10 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-4 flex items-center justify-center gap-3 text-[13px] leading-snug font-medium text-navy-700">
            <span className="tick-rule text-signal-600" aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h2
            id="services-heading"
            className="font-display text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.022em] text-navy-900"
          >
            {t.askTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.6] text-ink-soft">{t.lede}</p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => openWizard()}
              className="inline-flex min-h-12 items-center justify-center bg-navy-900 px-7 text-[14px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.ctaQuote}
            </button>
            <a
              href={`tel:${company.phoneHref}`}
              className="inline-flex min-h-12 items-center justify-center border border-navy-900 bg-white px-7 text-[14px] font-medium text-navy-900 transition-colors hover:bg-paper active:translate-y-px"
            >
              {t.ctaCall}
            </a>
          </div>
        </Reveal>

        <Reveal>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-14 lg:gap-6 xl:grid-cols-3" role="list">
            {primary.map((service, i) => (
              <li key={service.slug} className="flex">
                <ServiceCard service={service} tone={LABEL_TONES[i % LABEL_TONES.length]} />
              </li>
            ))}
          </ul>
          {secondary.length > 0 ? (
            <div className="mx-auto mt-8 max-w-3xl border-t border-line pt-5 lg:mt-12">
              <h3 className="text-center text-[13px] font-semibold text-navy-700">{t.othersTitle}</h3>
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

function ServiceCard({ service, tone }: { service: Dictionary["services"]["list"][number]; tone: string }) {
  const dict = useDict();
  const detailRoute = routeForLegacyService(service.slug);
  const body = (
    <>
      <span className={cn("inline-block px-3 py-1 text-[11.5px] font-semibold tracking-[0.02em]", tone)}>
        {service.title}
      </span>
      <h3 className="mt-5 font-display text-[1.35rem] leading-snug font-semibold tracking-[-0.015em] text-navy-900 sm:text-[1.5rem]">
        {service.formula ?? service.title}
      </h3>
      <p className="mx-auto mt-3 max-w-sm text-[14px] leading-relaxed text-ink-soft">{service.intro}</p>
      {detailRoute ? (
        <span className="mt-auto inline-flex min-h-11 items-end justify-center pt-4 text-[12.5px] font-semibold text-signal-700 transition-colors group-hover:text-navy-900">
          <span className="border-b border-current pb-0.5">{dict.routes.common.detailCta}</span>
        </span>
      ) : null}
    </>
  );
  const cls =
    "group flex w-full flex-col items-center border border-line bg-white px-6 py-8 text-center shadow-[0_1px_2px_rgba(14,31,48,0.05),0_12px_28px_-18px_rgba(14,31,48,0.25)] transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_1px_2px_rgba(14,31,48,0.06),0_22px_44px_-24px_rgba(14,31,48,0.38)] sm:px-8 sm:py-10";
  return detailRoute ? (
    <Link to={detailRoute as string} className={cls}>
      {body}
    </Link>
  ) : (
    <article className={cls}>{body}</article>
  );
}
